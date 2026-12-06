'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  cancelMatchmaking,
  createPrivateRoom,
  enqueueForMatch,
  joinPrivateRoom,
  leaveRoom,
  listenForMatch,
  listenToRoom,
  listenToRoomMessages,
  runMatchTransaction,
  sendRoomMessage,
  watchRoomPresence,
  type RoomMessage,
} from '@/lib/challenge-speaking'
import type { ChallengeRoom } from '@/lib/challenge-speaking-match'
import { pickMissionForRoom } from './missions'
import {
  SESSION_LIMIT_SECONDS,
  type GameModel,
  type MatchMode,
  type MediaPreference,
  type Phase,
} from './types'

interface UseMatchmakingOptions {
  student: { uid: string; name: string; level: number }
  enabled: boolean
}

const MATCH_POLL_MS = 1200
const MAX_SILENT_FAILURES = 3

export function useMatchmaking({ student, enabled }: UseMatchmakingOptions) {
  const [phase, setPhase] = useState<Phase>('lobby')
  const [gameModel, setGameModel] = useState<GameModel>('instruction')
  const [matchMode, setMatchMode] = useState<MatchMode>('1v1')
  const [mediaPreference, setMediaPreference] = useState<MediaPreference>('video')
  const [roomId, setRoomId] = useState<string | null>(null)
  const [room, setRoom] = useState<ChallengeRoom | null>(null)
  const [messages, setMessages] = useState<RoomMessage[]>([])
  const [privateCode, setPrivateCode] = useState<string | null>(null)
  const [searchSeconds, setSearchSeconds] = useState(0)
  const [sessionSeconds, setSessionSeconds] = useState(SESSION_LIMIT_SECONDS)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const phaseRef = useRef<Phase>('lobby')
  const roomIdRef = useRef<string | null>(null)
  const pollRef = useRef<number | null>(null)
  const matchUnsubRef = useRef<(() => void) | null>(null)
  const roomUnsubRef = useRef<(() => void) | null>(null)
  const chatUnsubRef = useRef<(() => void) | null>(null)
  const failureCountRef = useRef(0)
  const sessionRef = useRef(SESSION_LIMIT_SECONDS)

  const setPhaseSafe = useCallback((next: Phase) => {
    phaseRef.current = next
    setPhase(next)
  }, [])

  const stopPolling = useCallback(() => {
    if (pollRef.current !== null) {
      window.clearInterval(pollRef.current)
      pollRef.current = null
    }
  }, [])

  const stopMatchListener = useCallback(() => {
    matchUnsubRef.current?.()
    matchUnsubRef.current = null
  }, [])

  const stopRoomListeners = useCallback(() => {
    roomUnsubRef.current?.()
    roomUnsubRef.current = null
    chatUnsubRef.current?.()
    chatUnsubRef.current = null
  }, [])

  const resetSession = useCallback(() => {
    roomIdRef.current = null
    failureCountRef.current = 0
    sessionRef.current = SESSION_LIMIT_SECONDS
    setRoomId(null)
    setRoom(null)
    setMessages([])
    setPrivateCode(null)
    setSearchSeconds(0)
    setSessionSeconds(SESSION_LIMIT_SECONDS)
    setError(null)
  }, [])

  const attachRoom = useCallback(
    (id: string) => {
      if (roomIdRef.current === id) return
      roomIdRef.current = id
      sessionRef.current = SESSION_LIMIT_SECONDS
      setSessionSeconds(SESSION_LIMIT_SECONDS)
      setRoomId(id)
      setPhaseSafe('connecting')
      stopPolling()
      stopMatchListener()
      stopRoomListeners()

      void watchRoomPresence(id, student.uid).catch(() => {})

      roomUnsubRef.current = listenToRoom(id, (nextRoom) => {
        if (phaseRef.current === 'ended') return
        setRoom(nextRoom)

        if (!nextRoom) {
          setPhaseSafe('partner-left')
          return
        }

        const participantCount = Object.keys(nextRoom.participants ?? {}).length
        if (participantCount >= 2) {
          setPhaseSafe('active')
          return
        }
        setPhaseSafe(nextRoom.mode === 'private' ? 'connecting' : 'partner-left')
      })

      chatUnsubRef.current = listenToRoomMessages(id, setMessages)
    },
    [setPhaseSafe, stopMatchListener, stopPolling, stopRoomListeners, student.uid],
  )

  const tryMatch = useCallback(async () => {
    if (!student.uid) return
    try {
      const id = await runMatchTransaction(student.uid)
      failureCountRef.current = 0
      if (id) attachRoom(id)
    } catch (transactionError) {
      failureCountRef.current += 1
      if (failureCountRef.current >= MAX_SILENT_FAILURES) {
        stopPolling()
        setError(
          'Tidak bisa menghubungi server matchmaking. Periksa koneksi internet lalu coba lagi.',
        )
        setPhaseSafe('lobby')
        void cancelMatchmaking(student.uid).catch(() => {})
        console.error('[challenge-speaking] matchmaking transaction failed', transactionError)
      }
    }
  }, [attachRoom, setPhaseSafe, stopPolling, student.uid])

  const startSearch = useCallback(async () => {
    if (!enabled) {
      setError('Setujui aturan ruang video terlebih dahulu.')
      return
    }
    if (!student.uid) {
      setError('Sesi login tidak ditemukan. Muat ulang halaman lalu masuk kembali.')
      return
    }

    stopPolling()
    stopMatchListener()
    stopRoomListeners()
    resetSession()
    setBusy(true)
    setPhaseSafe('searching')

    try {
      if (matchMode === 'private') {
        const created = await createPrivateRoom({
          uid: student.uid,
          name: student.name,
          level: student.level,
          gameModel,
          mediaPreference,
        })
        setPrivateCode(created.code)
        attachRoom(created.roomId)
        return
      }

      await enqueueForMatch({
        uid: student.uid,
        name: student.name,
        level: student.level,
        mode: matchMode,
        gameModel,
        mediaPreference,
      })

      matchUnsubRef.current = listenForMatch(student.uid, (id) => {
        if (id) attachRoom(id)
      })
      pollRef.current = window.setInterval(() => {
        void tryMatch()
      }, MATCH_POLL_MS)
      void tryMatch()
    } catch (searchError) {
      console.error('[challenge-speaking] start search failed', searchError)
      setError('Gagal memulai pencarian partner. Periksa koneksi lalu coba lagi.')
      setPhaseSafe('lobby')
    } finally {
      setBusy(false)
    }
  }, [
    attachRoom,
    enabled,
    gameModel,
    matchMode,
    mediaPreference,
    resetSession,
    setPhaseSafe,
    stopMatchListener,
    stopPolling,
    stopRoomListeners,
    student.level,
    student.name,
    student.uid,
    tryMatch,
  ])

  const cancelSearch = useCallback(async () => {
    const id = roomIdRef.current
    stopPolling()
    stopMatchListener()
    stopRoomListeners()
    if (student.uid) {
      if (id) await leaveRoom(id, student.uid).catch(() => {})
      else await cancelMatchmaking(student.uid).catch(() => {})
    }
    resetSession()
    setPhaseSafe('lobby')
  }, [
    resetSession,
    setPhaseSafe,
    stopMatchListener,
    stopPolling,
    stopRoomListeners,
    student.uid,
  ])

  const joinWithCode = useCallback(
    async (code: string) => {
      if (!enabled) {
        setError('Setujui aturan ruang video terlebih dahulu.')
        return
      }
      if (!student.uid) {
        setError('Sesi login tidak ditemukan. Muat ulang halaman lalu masuk kembali.')
        return
      }

      stopPolling()
      stopMatchListener()
      stopRoomListeners()
      resetSession()
      setBusy(true)
      setPhaseSafe('searching')

      try {
        const result = await joinPrivateRoom(code, {
          uid: student.uid,
          name: student.name,
          level: student.level,
        })
        if ('error' in result) {
          setError(result.error)
          setPhaseSafe('lobby')
          return
        }
        setMatchMode('private')
        setPrivateCode(code.trim().toUpperCase())
        attachRoom(result.roomId)
      } catch (joinError) {
        console.error('[challenge-speaking] join private room failed', joinError)
        setError('Gagal bergabung ke room. Periksa kode lalu coba lagi.')
        setPhaseSafe('lobby')
      } finally {
        setBusy(false)
      }
    },
    [
      attachRoom,
      enabled,
      resetSession,
      setPhaseSafe,
      stopMatchListener,
      stopPolling,
      stopRoomListeners,
      student.level,
      student.name,
      student.uid,
    ],
  )

  const leaveSession = useCallback(async () => {
    const id = roomIdRef.current
    stopPolling()
    stopMatchListener()
    stopRoomListeners()

    if (student.uid) {
      if (id) await leaveRoom(id, student.uid).catch(() => {})
      else await cancelMatchmaking(student.uid).catch(() => {})
    }

    roomIdRef.current = null
    setRoomId(null)
    setRoom(null)
    setMessages([])
    setPhaseSafe('ended')
  }, [setPhaseSafe, stopMatchListener, stopPolling, stopRoomListeners, student.uid])

  const returnToLobby = useCallback(async () => {
    const id = roomIdRef.current
    stopPolling()
    stopMatchListener()
    stopRoomListeners()
    if (id && student.uid) await leaveRoom(id, student.uid).catch(() => {})
    resetSession()
    setPhaseSafe('lobby')
  }, [
    resetSession,
    setPhaseSafe,
    stopMatchListener,
    stopPolling,
    stopRoomListeners,
    student.uid,
  ])

  const sendMessage = useCallback(
    async (body: string) => {
      const id = roomIdRef.current
      const text = body.trim()
      if (!id || !text) return
      await sendRoomMessage(id, {
        uid: student.uid,
        name: student.name,
        body: text.slice(0, 400),
        at: Date.now(),
      }).catch((sendError) => {
        console.error('[challenge-speaking] send message failed', sendError)
      })
    },
    [student.name, student.uid],
  )

  useEffect(() => {
    if (phase !== 'searching') return
    const tick = window.setInterval(() => setSearchSeconds((value) => value + 1), 1000)
    return () => window.clearInterval(tick)
  }, [phase])

  useEffect(() => {
    if (phase !== 'active') return
    const tick = window.setInterval(() => {
      const next = Math.max(0, sessionRef.current - 1)
      sessionRef.current = next
      setSessionSeconds(next)
      if (next === 0) void leaveSession()
    }, 1000)
    return () => window.clearInterval(tick)
  }, [leaveSession, phase])

  useEffect(() => {
    return () => {
      stopPolling()
      stopMatchListener()
      stopRoomListeners()
    }
  }, [stopMatchListener, stopPolling, stopRoomListeners])

  const effectiveGameModel = room?.gameModel ?? gameModel
  const effectiveMatchMode = room?.mode ?? matchMode
  const effectiveMedia = room?.mediaPreference ?? mediaPreference

  const mission = useMemo(
    () => (roomId && effectiveGameModel === 'instruction' ? pickMissionForRoom(roomId) : null),
    [effectiveGameModel, roomId],
  )

  const partners = useMemo(() => {
    if (!room) return []
    return Object.values(room.participants ?? {}).filter(
      (participant) => participant.uid !== student.uid,
    )
  }, [room, student.uid])

  return {
    phase,
    gameModel,
    setGameModel,
    matchMode,
    setMatchMode,
    mediaPreference,
    setMediaPreference,
    effectiveGameModel,
    effectiveMatchMode,
    effectiveMedia,
    roomId,
    room,
    partners,
    mission,
    messages,
    privateCode,
    searchSeconds,
    sessionSeconds,
    sessionElapsed: SESSION_LIMIT_SECONDS - sessionSeconds,
    error,
    busy,
    startSearch,
    cancelSearch,
    joinWithCode,
    leaveSession,
    returnToLobby,
    sendMessage,
  }
}

export type Matchmaking = ReturnType<typeof useMatchmaking>
