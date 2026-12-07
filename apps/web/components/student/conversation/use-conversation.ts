'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  conversationOpening,
  type ConversationCorrection,
  type ConversationLevel,
  type ConversationMode,
  type ConversationSummary,
  type ConversationVocabularyNote,
} from '@tuturai/domain'
import { useMicrophone } from '@/hooks/use-microphone'
import { useSpeechRecognition } from '@/hooks/use-speech-recognition'
import type { OrbState } from '@/components/student/ai-tutor/voice-orb'
import { useAudioPlayback } from './use-audio-playback'
import { useHandsFree } from './use-hands-free'

export type ConversationPhase = 'idle' | 'listening' | 'processing' | 'speaking' | 'error'

export interface ConversationTurnView {
  id: string
  speaker: 'student' | 'tutor'
  transcript: string
  corrections: ConversationCorrection[]
  vocabularyNotes: ConversationVocabularyNote[]
  createdAt: number
}

export interface ConversationSessionView {
  id: string
  level: ConversationLevel
  mode: ConversationMode
  topicId: string | null
  topicLabel: string | null
  status: 'active' | 'ended'
  startedAt: number
  turnCount: number
  summary: ConversationSummary | null
}

export interface ConversationHistoryItem {
  id: string
  level: ConversationLevel
  topicLabel: string | null
  status: 'active' | 'ended'
  startedAt: number
  turnCount: number
}

function newTurnId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '').slice(0, 24)
  }
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`
}

async function readError(response: Response, fallback: string) {
  const payload = await response.json().catch(() => null)
  const message = payload?.error?.message
  const transcript = payload?.error?.details?.transcript
  return {
    message: typeof message === 'string' && message ? message : fallback,
    transcript: typeof transcript === 'string' ? transcript : null,
  }
}

const SILENT_BANDS = [0, 0, 0, 0, 0]
/** Empty means "no per-band data", so the orb falls back to overall energy. */
const EMPTY_BANDS: number[] = []

export function useConversation(initialLevel: ConversationLevel) {
  const mic = useMicrophone({ liveLevels: false })
  const speech = useSpeechRecognition('en-US')
  const { start: startSpeech, stop: stopSpeech, reset: resetSpeech, finalTranscriptRef } = speech
  const [level, setLevel] = useState<ConversationLevel>(initialLevel)
  const [mode, setMode] = useState<ConversationMode>('push-to-talk')
  const [session, setSession] = useState<ConversationSessionView | null>(null)
  const [turns, setTurns] = useState<ConversationTurnView[]>([])
  const [phase, setPhase] = useState<ConversationPhase>('idle')
  const [error, setError] = useState<string | null>(null)
  const [summary, setSummary] = useState<ConversationSummary | null>(null)
  const [starting, setStarting] = useState(false)
  const [ending, setEnding] = useState(false)
  const [speakingTurnId, setSpeakingTurnId] = useState<string | null>(null)
  const [pendingTranscript, setPendingTranscript] = useState('')
  const [speechErrors, setSpeechErrors] = useState<Record<string, boolean>>({})
  const [history, setHistory] = useState<ConversationHistoryItem[]>([])
  const [loadingHistory, setLoadingHistory] = useState(false)

  const speechUrls = useRef(new Map<string, string>())
  const sentBlobRef = useRef<Blob | null>(null)
  const discardBlobRef = useRef(false)

  const resumeListening = useCallback(async () => {
    if (mic.status === 'recording') return
    mic.reset()
    const started = await mic.start()
    if (started) {
      resetSpeech()
      startSpeech()
    }
    setPhase(started ? 'listening' : 'error')
  }, [mic, resetSpeech, startSpeech])

  const finishSpeaking = useCallback(() => {
    setSpeakingTurnId(null)
    setPhase('idle')
    if (mode === 'hands-free' && session?.status === 'active') void resumeListening()
  }, [mode, resumeListening, session])

  const playback = useAudioPlayback(finishSpeaking)
  const {
    prime,
    play,
    stop: stopPlayback,
    levelRef: playbackLevelRef,
    bandsRef: playbackBandsRef,
    progressRef: playbackProgressRef,
  } = playback

  // speechSynthesis is the zero-config voice: when the server TTS route is not
  // configured (or fails), the browser still reads the line so the orb and the
  // caption stay in step instead of going silent.
  const browserSpeechRef = useRef(false)
  const browserUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  const cancelBrowserSpeech = useCallback(() => {
    browserSpeechRef.current = false
    browserUtteranceRef.current = null
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
  }, [])

  const primeBrowserSpeech = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    const synth = window.speechSynthesis
    synth.getVoices()
    if (synth.speaking || synth.pending) return
    // Safari only starts speech that begins inside a gesture, so warm the
    // engine with a silent utterance while the tap is still active.
    const unlock = new SpeechSynthesisUtterance(' ')
    unlock.volume = 0
    synth.speak(unlock)
  }, [])

  const speakWithBrowser = useCallback(
    (text: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false
      const synth = window.speechSynthesis
      browserUtteranceRef.current = null
      browserSpeechRef.current = false
      synth.cancel()

      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'en-US'
      utterance.rate = 0.98
      utterance.pitch = 1
      const voice = synth.getVoices().find((item) => item.lang?.toLowerCase().startsWith('en'))
      if (voice) utterance.voice = voice

      const total = Math.max(1, text.length)
      utterance.onboundary = (event) => {
        if (event.name && event.name !== 'word') return
        playbackProgressRef.current = Math.min(1, event.charIndex / total)
      }
      // A cancelled utterance still fires end/error in some browsers, so only
      // the utterance that is still current may finish the turn.
      utterance.onend = () => {
        if (browserUtteranceRef.current !== utterance) return
        browserUtteranceRef.current = null
        browserSpeechRef.current = false
        playbackProgressRef.current = 1
        finishSpeaking()
      }
      utterance.onerror = () => {
        if (browserUtteranceRef.current !== utterance) return
        browserUtteranceRef.current = null
        browserSpeechRef.current = false
        finishSpeaking()
      }

      browserUtteranceRef.current = utterance
      browserSpeechRef.current = true
      playbackProgressRef.current = 0
      synth.speak(utterance)
      return true
    },
    [finishSpeaking, playbackProgressRef],
  )

  const stopSpeaking = useCallback(() => {
    stopPlayback()
    cancelBrowserSpeech()
  }, [cancelBrowserSpeech, stopPlayback])

  const ensureSpeechUrl = useCallback(async (turnId: string, text: string) => {
    const cached = speechUrls.current.get(turnId)
    if (cached) return cached

    try {
      const response = await fetch('/api/student/conversation/speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      if (!response.ok) throw new Error('TTS_FAILED')
      const blob = await response.blob()
      if (blob.size === 0) throw new Error('TTS_EMPTY')
      const url = URL.createObjectURL(blob)
      speechUrls.current.set(turnId, url)
      setSpeechErrors((previous) => {
        if (!(turnId in previous)) return previous
        const next = { ...previous }
        delete next[turnId]
        return next
      })
      return url
    } catch {
      setSpeechErrors((previous) => ({ ...previous, [turnId]: true }))
      return null
    }
  }, [])

  const speakTurn = useCallback(
    async (turnId: string, text: string) => {
      setSpeakingTurnId(turnId)
      setPhase('speaking')
      const url = await ensureSpeechUrl(turnId, text)
      if (!url) {
        if (speakWithBrowser(text)) return
        setSpeakingTurnId(null)
        setPhase('idle')
        return
      }
      const started = await play(url)
      if (!started) {
        if (speakWithBrowser(text)) return
        setSpeakingTurnId(null)
        setPhase('idle')
      }
    },
    [ensureSpeechUrl, play, speakWithBrowser],
  )

  const sendAudio = useCallback(
    async (blob: Blob) => {
      if (!session) return

      setPhase('processing')
      setError(null)
      const turnId = newTurnId()
      // The browser transcript is the primary path: it is what the student
      // already sees on screen, and it keeps the turn working when the
      // server-side STT tunnel is not configured. Audio is the fallback for
      // browsers without the Web Speech API.
      const browserTranscript = finalTranscriptRef.current.trim()
      setPendingTranscript(browserTranscript)

      try {
        let response: Response
        if (browserTranscript) {
          response = await fetch('/api/student/conversation/turn', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sessionId: session.id, turnId, transcript: browserTranscript }),
          })
        } else {
          const form = new FormData()
          form.append('sessionId', session.id)
          form.append('turnId', turnId)
          form.append('audio', blob, 'speech.webm')
          response = await fetch('/api/student/conversation/turn', { method: 'POST', body: form })
        }
        if (!response.ok) {
          const failure = await readError(response, 'Ucapanmu belum berhasil diproses. Coba lagi.')
          if (failure.transcript) {
            const keptTranscript = failure.transcript
            setTurns((previous) => [
              ...previous,
              {
                id: `${turnId}:student`,
                speaker: 'student',
                transcript: keptTranscript,
                corrections: [],
                vocabularyNotes: [],
                createdAt: Date.now(),
              },
            ])
          }
          throw new Error(failure.message)
        }

        const payload = await response.json()
        const studentTurn = payload.data.studentTurn as ConversationTurnView
        const tutorTurn = payload.data.tutorTurn as ConversationTurnView
        setTurns((previous) => [...previous, studentTurn, tutorTurn])
        setPendingTranscript('')
        await speakTurn(tutorTurn.id, tutorTurn.transcript)
      } catch (cause) {
        setPhase('error')
        setError(cause instanceof Error ? cause.message : 'Terjadi kesalahan. Coba lagi.')
      }
    },
    [finalTranscriptRef, session, speakTurn],
  )

  useEffect(() => {
    const blob = mic.audioBlob
    if (!blob || mic.status === 'recording') return
    if (sentBlobRef.current === blob) return
    sentBlobRef.current = blob
    if (discardBlobRef.current) {
      discardBlobRef.current = false
      return
    }
    void sendAudio(blob)
  }, [mic.audioBlob, mic.status, sendAudio])

  const startSession = useCallback(
    async (topicId: string | null) => {
      prime()
      primeBrowserSpeech()
      setStarting(true)
      setError(null)
      setSummary(null)
      try {
        const response = await fetch('/api/student/conversation/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ level, mode, topicId }),
        })
        if (!response.ok) {
          const failure = await readError(response, 'Sesi percakapan gagal dimulai.')
          throw new Error(failure.message)
        }
        const payload = await response.json()
        const next = payload.data.session as ConversationSessionView
        setSession(next)
        const opening: ConversationTurnView = {
          id: 'opening',
          speaker: 'tutor',
          transcript: conversationOpening(next.level, next.topicId),
          corrections: [],
          vocabularyNotes: [],
          createdAt: Date.now(),
        }
        setTurns([opening])
        void speakTurn(opening.id, opening.transcript)
      } catch (cause) {
        setPhase('error')
        setError(cause instanceof Error ? cause.message : 'Sesi percakapan gagal dimulai.')
      } finally {
        setStarting(false)
      }
    },
    [level, mode, prime, primeBrowserSpeech, speakTurn],
  )

  const beginTurn = useCallback(async () => {
    if (!session || phase === 'processing') return
    prime()
    primeBrowserSpeech()
    stopSpeaking()
    setSpeakingTurnId(null)
    setError(null)
    setPendingTranscript('')
    mic.reset()
    const started = await mic.start()
    if (started) {
      resetSpeech()
      startSpeech()
    }
    setPhase(started ? 'listening' : 'error')
  }, [mic, phase, prime, primeBrowserSpeech, resetSpeech, session, startSpeech, stopSpeaking])

  const endTurn = useCallback(() => {
    if (mic.status === 'recording') mic.stop()
    stopSpeech()
  }, [mic, stopSpeech])

  const interrupt = useCallback(() => {
    stopSpeaking()
    setSpeakingTurnId(null)
    setPhase('idle')
    if (mode === 'hands-free' && session?.status === 'active') void resumeListening()
  }, [mode, resumeListening, session, stopSpeaking])

  const replay = useCallback(
    async (turnId: string, text: string) => {
      stopSpeaking()
      await speakTurn(turnId, text)
    },
    [speakTurn, stopSpeaking],
  )

  const changeMode = useCallback(
    async (next: ConversationMode) => {
      if (next === mode) return
      setMode(next)

      if (next === 'hands-free') {
        if (session?.status === 'active' && phase !== 'processing' && phase !== 'speaking') {
          await resumeListening()
        }
        return
      }

      if (mic.status === 'recording') {
        discardBlobRef.current = true
        mic.stop()
      }
      stopSpeech()
      setPhase('idle')
    },
    [mic, mode, phase, resumeListening, session, stopSpeech],
  )

  const endSession = useCallback(async (): Promise<ConversationSummary | null> => {
    if (!session) return null

    stopSpeaking()
    setSpeakingTurnId(null)
    if (mic.status === 'recording') {
      discardBlobRef.current = true
      mic.stop()
    }
    stopSpeech()
    resetSpeech()
    setPendingTranscript('')
    setEnding(true)
    setError(null)

    try {
      const response = await fetch(`/api/student/conversation/session/${session.id}/end`, { method: 'POST' })
      if (!response.ok) {
        const failure = await readError(response, 'Ringkasan belajar gagal dibuat.')
        throw new Error(failure.message)
      }
      const payload = await response.json()
      const nextSummary = payload.data.summary as ConversationSummary
      setSummary(nextSummary)
      setSession((previous) => (previous ? { ...previous, status: 'ended', summary: nextSummary } : previous))
      setPhase('idle')
      return nextSummary
    } catch (cause) {
      setPhase('error')
      setError(cause instanceof Error ? cause.message : 'Ringkasan belajar gagal dibuat.')
      return null
    } finally {
      setEnding(false)
    }
  }, [mic, resetSpeech, session, stopSpeaking, stopSpeech])

  const newSession = useCallback(() => {
    stopSpeaking()
    if (mic.status === 'recording') {
      discardBlobRef.current = true
      mic.stop()
    }
    mic.reset()
    stopSpeech()
    resetSpeech()
    for (const url of speechUrls.current.values()) URL.revokeObjectURL(url)
    speechUrls.current.clear()
    setSession(null)
    setTurns([])
    setSummary(null)
    setError(null)
    setSpeechErrors({})
    setSpeakingTurnId(null)
    setPendingTranscript('')
    setPhase('idle')
  }, [mic, resetSpeech, stopSpeaking, stopSpeech])

  const resumeSession = useCallback(
    async (sessionId: string): Promise<ConversationSummary | null> => {
      stopSpeaking()
      setError(null)
      setPendingTranscript('')
      try {
        const response = await fetch(`/api/student/conversation/session/${sessionId}`)
        if (!response.ok) {
          const failure = await readError(response, 'Sesi percakapan tidak ditemukan.')
          throw new Error(failure.message)
        }
        const payload = await response.json()
        const next = payload.data.session as ConversationSessionView
        const nextTurns = (payload.data.turns as ConversationTurnView[]) ?? []
        setSession(next)
        setLevel(next.level)
        setMode(next.mode)
        setSummary(next.summary)
        setTurns(
          nextTurns.length > 0
            ? nextTurns
            : [
                {
                  id: 'opening',
                  speaker: 'tutor',
                  transcript: conversationOpening(next.level, next.topicId),
                  corrections: [],
                  vocabularyNotes: [],
                  createdAt: next.startedAt,
                },
              ],
        )
        setPhase('idle')
        return next.summary
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Sesi percakapan tidak ditemukan.')
        return null
      }
    },
    [stopSpeaking],
  )

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true)
    try {
      const response = await fetch('/api/student/conversation/session')
      if (!response.ok) return
      const payload = await response.json()
      setHistory((payload.data.sessions as ConversationHistoryItem[]) ?? [])
    } finally {
      setLoadingHistory(false)
    }
  }, [])

  const handsFreeActive = mode === 'hands-free' && phase === 'listening' && mic.status === 'recording'
  const { speaking: handsFreeSpeaking } = useHandsFree({
    active: handsFreeActive,
    volumeRef: mic.volumeRef,
    onUtteranceEnd: endTurn,
  })

  const orbState: OrbState =
    phase === 'listening'
      ? 'listening'
      : phase === 'processing'
        ? 'thinking'
        : phase === 'speaking'
          ? 'speaking'
          : phase === 'error'
            ? 'error'
            : 'idle'

  const getLevel = useCallback(() => {
    if (phase === 'listening') return mic.volumeRef.current
    if (phase === 'speaking') {
      // speechSynthesis exposes no analyser, so the orb gets a gentle synthetic
      // breath instead of freezing while the browser voice reads the line.
      if (browserSpeechRef.current) return 0.34 + Math.sin(Date.now() / 110) * 0.1
      return playbackLevelRef.current
    }
    return 0
  }, [mic.volumeRef, phase, playbackLevelRef])

  const getBands = useCallback(() => {
    if (phase === 'listening') return mic.bandsRef.current
    if (phase === 'speaking') {
      if (browserSpeechRef.current) return EMPTY_BANDS
      return playbackBandsRef.current
    }
    return SILENT_BANDS
  }, [mic.bandsRef, phase, playbackBandsRef])

  useEffect(() => {
    const urls = speechUrls.current
    return () => {
      for (const url of urls.values()) URL.revokeObjectURL(url)
      urls.clear()
    }
  }, [])

  return {
    level,
    setLevel,
    mode,
    changeMode,
    session,
    turns,
    phase,
    error,
    summary,
    starting,
    ending,
    speakingTurnId,
    speechErrors,
    history,
    loadingHistory,
    micStatus: mic.status,
    micSeconds: mic.seconds,
    micError: mic.errorMessage,
    handsFreeSpeaking,
    liveTranscript: speech.liveTranscript,
    speechSupported: speech.supported,
    pendingTranscript,
    orbState,
    getLevel,
    getBands,
    playbackProgressRef,
    startSession,
    beginTurn,
    endTurn,
    interrupt,
    replay,
    endSession,
    newSession,
    resumeSession,
    loadHistory,
    clearError: () => setError(null),
  }
}
