export type ChallengeMode = '1v1' | 'group' | 'private'
export type ChallengeGameModel = 'instruction' | 'freeplay'
export type ChallengeMedia = 'video' | 'audio' | 'text'

export interface QueueEntry {
  uid: string
  name: string
  level: number
  mode: '1v1' | 'group'
  gameModel: ChallengeGameModel
  mediaPreference: ChallengeMedia
  joinedAt: number
}

export interface RoomParticipant {
  uid: string
  name: string
  level: number
  joinedAt: number
}

export interface ChallengeRoom {
  id: string
  mode: ChallengeMode
  gameModel: ChallengeGameModel
  mediaPreference: ChallengeMedia
  hostId: string
  code: string | null
  status: 'waiting' | 'active' | 'ended'
  maxParticipants: number
  createdAt: number
  participants: Record<string, RoomParticipant>
}

export interface ChallengeState {
  queue?: Record<string, QueueEntry>
  rooms?: Record<string, ChallengeRoom>
  matches?: Record<string, { roomId: string; at: number }>
  codes?: Record<string, string>
}

export const LEVEL_WINDOW = 1
export const LEVEL_WIDEN_AFTER_MS = 15_000
export const ROOM_TTL_MS = 2 * 60 * 60 * 1000
export const GROUP_MAX_PARTICIPANTS = 4

export function toParticipant(entry: QueueEntry, now: number): RoomParticipant {
  return { uid: entry.uid, name: entry.name, level: entry.level, joinedAt: now }
}

export function pruneState(state: ChallengeState, now: number): ChallengeState {
  const rooms = state.rooms ?? {}
  const kept: Record<string, ChallengeRoom> = {}
  const removed: string[] = []

  for (const [id, room] of Object.entries(rooms)) {
    if (now - room.createdAt > ROOM_TTL_MS) {
      removed.push(id)
      continue
    }
    kept[id] = room
  }

  if (removed.length === 0) return state

  const codes = { ...(state.codes ?? {}) }
  for (const [code, roomId] of Object.entries(codes)) {
    if (removed.includes(roomId)) delete codes[code]
  }

  return { ...state, rooms: kept, codes }
}

export interface MatchPlan {
  state: ChallengeState
  roomId: string
}

/**
 * Pairs the waiting student with the oldest compatible partner and returns the
 * whole next state so the caller can commit it in a single RTDB transaction.
 * Level tolerance widens to any level after LEVEL_WIDEN_AFTER_MS so a quiet
 * queue still produces a match instead of searching forever.
 */
export function planMatch(
  state: ChallengeState,
  uid: string,
  now: number,
  createRoomId: () => string,
): MatchPlan | null {
  const queue = state.queue ?? {}
  const me = queue[uid]
  if (!me) return null

  const pruned = pruneState(state, now)
  const rooms = pruned.rooms ?? {}
  const matches = pruned.matches ?? {}

  if (me.mode === 'group') {
    const joinable = Object.values(rooms)
      .filter(
        (room) =>
          room.mode === 'group' &&
          room.status === 'waiting' &&
          !room.participants[uid] &&
          Object.keys(room.participants).length < room.maxParticipants,
      )
      .sort((a, b) => a.createdAt - b.createdAt)[0]

    if (joinable) {
      const participants = { ...joinable.participants, [uid]: toParticipant(me, now) }
      const nextQueue = { ...queue }
      delete nextQueue[uid]
      return {
        roomId: joinable.id,
        state: {
          ...pruned,
          queue: nextQueue,
          rooms: {
            ...rooms,
            [joinable.id]: {
              ...joinable,
              participants,
              status:
                Object.keys(participants).length >= joinable.maxParticipants ? 'active' : 'waiting',
            },
          },
          matches: { ...matches, [uid]: { roomId: joinable.id, at: now } },
        },
      }
    }
  }

  const window =
    now - me.joinedAt >= LEVEL_WIDEN_AFTER_MS ? Number.POSITIVE_INFINITY : LEVEL_WINDOW
  const partner = Object.values(queue)
    .filter(
      (entry) =>
        entry.uid !== uid &&
        entry.mode === me.mode &&
        Math.abs(entry.level - me.level) <= window,
    )
    .sort((a, b) => a.joinedAt - b.joinedAt || a.uid.localeCompare(b.uid))[0]

  if (!partner) return null

  const roomId = createRoomId()
  const room: ChallengeRoom = {
    id: roomId,
    mode: me.mode,
    gameModel: me.gameModel,
    mediaPreference: me.mediaPreference,
    hostId: me.uid,
    code: null,
    status: me.mode === 'group' ? 'waiting' : 'active',
    maxParticipants: me.mode === 'group' ? GROUP_MAX_PARTICIPANTS : 2,
    createdAt: now,
    participants: {
      [me.uid]: toParticipant(me, now),
      [partner.uid]: toParticipant(partner, now),
    },
  }

  const nextQueue = { ...queue }
  delete nextQueue[me.uid]
  delete nextQueue[partner.uid]

  return {
    roomId,
    state: {
      ...pruned,
      queue: nextQueue,
      rooms: { ...rooms, [roomId]: room },
      matches: {
        ...matches,
        [me.uid]: { roomId, at: now },
        [partner.uid]: { roomId, at: now },
      },
    },
  }
}

export function planLeave(state: ChallengeState, roomId: string, uid: string): ChallengeState {
  const rooms = { ...(state.rooms ?? {}) }
  const room = rooms[roomId]
  if (!room) return state

  const participants = { ...room.participants }
  delete participants[uid]
  const remaining = Object.keys(participants).length

  if (remaining === 0) {
    delete rooms[roomId]
    const codes = { ...(state.codes ?? {}) }
    for (const [code, id] of Object.entries(codes)) {
      if (id === roomId) delete codes[code]
    }
    return { ...state, rooms, codes }
  }

  rooms[roomId] = {
    ...room,
    participants,
    status:
      room.mode === 'group' && remaining < room.maxParticipants ? 'waiting' : room.status,
  }
  return { ...state, rooms }
}
