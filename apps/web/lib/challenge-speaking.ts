import { getFirebaseApp } from '@/lib/firebase/client'
import {
  getDatabase,
  get,
  limitToLast,
  onDisconnect,
  onValue,
  push,
  query,
  ref,
  remove,
  runTransaction,
  set,
  type Database,
} from 'firebase/database'
import {
  planLeave,
  planMatch,
  type ChallengeGameModel,
  type ChallengeMedia,
  type ChallengeRoom,
  type ChallengeState,
  type QueueEntry,
} from './challenge-speaking-match'

let db: Database | null = null

function getDatabaseUrl(): string | undefined {
  const fromEnv = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL?.trim()
  if (fromEnv) return fromEnv
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim()
  // Default region for this project (TuturAI) is asia-southeast1.
  // Prefer setting NEXT_PUBLIC_FIREBASE_DATABASE_URL explicitly (copy from Firebase Console).
  if (projectId) return `https://${projectId}-default-rtdb.asia-southeast1.firebasedatabase.app`
  return undefined
}

export function getChallengeDb(): Database {
  if (!db) {
    const url = getDatabaseUrl()
    const app = getFirebaseApp()
    db = url ? getDatabase(app, url) : getDatabase(app)
  }
  return db
}

export function getChallengeDbDiagnostics() {
  return {
    databaseUrl: getDatabaseUrl() ?? null,
    hasDatabaseUrl: Boolean(getDatabaseUrl()),
  }
}

export function isChallengeRealtimeEnabled(): boolean {
  return Boolean(getDatabaseUrl())
}

function createRoomId() {
  return `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}

export function generateRoomCode(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase()
}

// ─── Matchmaking queue ───────────────────────────────────────────────────────

export interface EnqueueInput {
  uid: string
  name: string
  level: number
  mode: '1v1' | 'group'
  gameModel: ChallengeGameModel
  mediaPreference: ChallengeMedia
}

export async function enqueueForMatch(input: EnqueueInput): Promise<void> {
  const database = getChallengeDb()
  await remove(ref(database, `challenge/matches/${input.uid}`))
  const entry: QueueEntry = { ...input, joinedAt: Date.now() }
  await set(ref(database, `challenge/queue/${input.uid}`), entry)
}

/**
 * Runs the pairing transaction. Both students race to claim the same queue
 * node; RTDB serialises the transactions, so exactly one of them creates the
 * room and the loser simply finds an empty queue on its retry.
 */
export async function runMatchTransaction(uid: string): Promise<string | null> {
  const database = getChallengeDb()
  let roomId: string | null = null

  const result = await runTransaction(
    ref(database, 'challenge'),
    (current) => {
      const state = (current ?? {}) as ChallengeState
      const plan = planMatch(state, uid, Date.now(), createRoomId)
      // The callback re-runs on every conflict, so the captured id must be
      // cleared whenever this attempt does not create a room.
      if (!plan) {
        roomId = null
        return state
      }
      roomId = plan.roomId
      return plan.state
    },
    { applyLocally: false },
  )

  return result.committed ? roomId : null
}

export function listenForMatch(
  uid: string,
  callback: (roomId: string | null) => void,
): () => void {
  const database = getChallengeDb()
  return onValue(ref(database, `challenge/matches/${uid}`), (snapshot) => {
    const value = snapshot.val() as { roomId?: string } | null
    callback(value?.roomId ?? null)
  })
}

export async function cancelMatchmaking(uid: string): Promise<void> {
  const database = getChallengeDb()
  await Promise.all([
    remove(ref(database, `challenge/queue/${uid}`)),
    remove(ref(database, `challenge/matches/${uid}`)),
  ])
}

// ─── Rooms ───────────────────────────────────────────────────────────────────

export function listenToRoom(
  roomId: string,
  callback: (room: ChallengeRoom | null) => void,
): () => void {
  const database = getChallengeDb()
  return onValue(ref(database, `challenge/rooms/${roomId}`), (snapshot) => {
    const value = snapshot.val() as ChallengeRoom | null
    callback(value ? { ...value, id: roomId } : null)
  })
}

/**
 * Removes the participant from the room when the browser connection drops, so a
 * closed tab does not leave a ghost partner behind.
 */
export async function watchRoomPresence(roomId: string, uid: string): Promise<void> {
  const database = getChallengeDb()
  await onDisconnect(ref(database, `challenge/rooms/${roomId}/participants/${uid}`)).remove()
}

export async function leaveRoom(roomId: string, uid: string): Promise<void> {
  const database = getChallengeDb()
  await runTransaction(ref(database, 'challenge'), (current) => {
    const state = (current ?? {}) as ChallengeState
    return planLeave(state, roomId, uid)
  })
  await remove(ref(database, `challenge/matches/${uid}`))

  const snapshot = await get(ref(database, `challenge/rooms/${roomId}`))
  if (!snapshot.exists()) {
    await remove(ref(database, `challengeChat/${roomId}`))
  }
}

export async function createPrivateRoom(input: {
  uid: string
  name: string
  level: number
  gameModel: ChallengeGameModel
  mediaPreference: ChallengeMedia
}): Promise<{ roomId: string; code: string }> {
  const database = getChallengeDb()
  const now = Date.now()
  const roomId = createRoomId()
  const code = generateRoomCode()

  const room: ChallengeRoom = {
    id: roomId,
    mode: 'private',
    gameModel: input.gameModel,
    mediaPreference: input.mediaPreference,
    hostId: input.uid,
    code,
    status: 'waiting',
    maxParticipants: 2,
    createdAt: now,
    participants: {
      [input.uid]: { uid: input.uid, name: input.name, level: input.level, joinedAt: now },
    },
  }

  await set(ref(database, `challenge/rooms/${roomId}`), room)
  await set(ref(database, `challenge/codes/${code}`), roomId)
  await set(ref(database, `challenge/matches/${input.uid}`), { roomId, at: now })

  return { roomId, code }
}

export async function joinPrivateRoom(
  code: string,
  me: { uid: string; name: string; level: number },
): Promise<{ roomId: string } | { error: string }> {
  const database = getChallengeDb()
  const normalized = code.trim().toUpperCase()
  if (normalized.length < 4) return { error: 'Kode room minimal 4 karakter.' }

  const codeSnapshot = await get(ref(database, `challenge/codes/${normalized}`))
  const roomId = codeSnapshot.val() as string | null
  if (!roomId) return { error: 'Kode room tidak ditemukan. Periksa lagi kode dari temanmu.' }

  let joined = false
  let full = false

  await runTransaction(ref(database, `challenge/rooms/${roomId}`), (current) => {
    const room = current as ChallengeRoom | null
    if (!room) return room
    if (room.participants[me.uid]) {
      joined = true
      return room
    }
    if (Object.keys(room.participants).length >= room.maxParticipants) {
      full = true
      return room
    }
    const now = Date.now()
    const participants = {
      ...room.participants,
      [me.uid]: { uid: me.uid, name: me.name, level: me.level, joinedAt: now },
    }
    joined = true
    return {
      ...room,
      participants,
      status:
        Object.keys(participants).length >= room.maxParticipants ? 'active' : room.status,
    }
  })

  if (full) return { error: 'Room ini sudah penuh.' }
  if (!joined) return { error: 'Room sudah tidak tersedia.' }

  await set(ref(database, `challenge/matches/${me.uid}`), { roomId, at: Date.now() })
  return { roomId }
}

// ─── Room chat ───────────────────────────────────────────────────────────────

export interface RoomMessage {
  id: string
  uid: string
  name: string
  body: string
  at: number
}

export async function sendRoomMessage(
  roomId: string,
  message: Omit<RoomMessage, 'id'>,
): Promise<void> {
  const database = getChallengeDb()
  await push(ref(database, `challengeChat/${roomId}`), message)
}

export function listenToRoomMessages(
  roomId: string,
  callback: (messages: RoomMessage[]) => void,
): () => void {
  const database = getChallengeDb()
  const messagesQuery = query(ref(database, `challengeChat/${roomId}`), limitToLast(100))
  return onValue(messagesQuery, (snapshot) => {
    const value = snapshot.val() as Record<string, Omit<RoomMessage, 'id'>> | null
    if (!value) {
      callback([])
      return
    }
    callback(
      Object.entries(value)
        .map(([id, message]) => ({ id, ...message }))
        .sort((a, b) => a.at - b.at),
    )
  })
}

// ─── Presence (online users) ─────────────────────────────────────────────────

export interface PresenceEntry {
  uid: string
  name: string
  level: number
  timestamp: number
}

export async function setPresence(uid: string, name: string, level: number): Promise<void> {
  const database = getChallengeDb()
  const presenceRef = ref(database, `presence/${uid}`)
  // Auto-cleanup when user closes tab / disconnects
  await onDisconnect(presenceRef).remove()
  await set(presenceRef, {
    uid,
    name,
    level,
    timestamp: Date.now(),
  })
}

export async function removePresence(uid: string): Promise<void> {
  const database = getChallengeDb()
  await remove(ref(database, `presence/${uid}`))
}

export function listenToPresence(callback: (users: PresenceEntry[]) => void): () => void {
  const database = getChallengeDb()
  return onValue(ref(database, 'presence'), (snapshot) => {
    if (!snapshot.exists()) {
      callback([])
      return
    }
    const value = snapshot.val() as Record<string, PresenceEntry>
    callback(Object.values(value))
  })
}

export function listenToPresenceCount(callback: (count: number) => void): () => void {
  return listenToPresence((users) => callback(users.length))
}
