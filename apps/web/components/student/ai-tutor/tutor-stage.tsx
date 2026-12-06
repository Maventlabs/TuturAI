'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, History, Loader2, LogOut, Mic, Plus, Settings2, Square } from 'lucide-react'
import {
  CONVERSATION_STARTERS,
  type ConversationLevel,
  type ConversationMode,
} from '@tuturai/domain'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { HistorySheet } from '@/components/student/conversation/history-sheet'
import { LevelControl } from '@/components/student/conversation/level-control'
import { SessionSummaryPanel } from '@/components/student/conversation/session-summary-panel'
import { useConversation } from '@/components/student/conversation/use-conversation'
import { cn } from '@/lib/utils'
import { FeedbackSheet } from './feedback-sheet'
import { TutorCaptions } from './tutor-captions'
import { VoiceOrb } from './voice-orb'

interface TutorStageProps {
  initialLevel: ConversationLevel
  studentName: string | null
}

const LEVEL_LABEL: Record<ConversationLevel, string> = {
  beginner: 'Dasar',
  intermediate: 'Menengah',
  advanced: 'Lanjut',
}

const MODES: Array<{ value: ConversationMode; label: string }> = [
  { value: 'push-to-talk', label: 'Push-to-talk' },
  { value: 'hands-free', label: 'Hands-free' },
]

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:ring-offset-2 focus-visible:ring-offset-stage'

export function TutorStage({ initialLevel, studentName }: TutorStageProps) {
  const conversation = useConversation(initialLevel)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [topicId, setTopicId] = useState<string | null>(null)

  const {
    turns,
    phase,
    mode,
    session,
    starting,
    ending,
    speakingTurnId,
    error,
    micError,
    liveTranscript,
    pendingTranscript,
  } = conversation

  const lastStudent = useMemo(
    () => [...turns].reverse().find((turn) => turn.speaker === 'student') ?? null,
    [turns],
  )
  const lastTutor = useMemo(
    () => [...turns].reverse().find((turn) => turn.speaker === 'tutor') ?? null,
    [turns],
  )

  const tutorSpeaking = phase === 'speaking' && speakingTurnId === lastTutor?.id
  const sessionActive = Boolean(session && session.status === 'active')

  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  const handlePrimary = () => {
    if (starting || ending) return
    if (!sessionActive) {
      void conversation.startSession(topicId)
      return
    }
    if (phase === 'listening') {
      conversation.endTurn()
      return
    }
    if (phase === 'speaking') {
      conversation.interrupt()
      return
    }
    if (phase === 'processing') return
    void conversation.beginTurn()
  }

  const handleEnd = async () => {
    setSettingsOpen(false)
    const next = await conversation.endSession()
    if (next) setSummaryOpen(true)
  }

  const statusLabel =
    phase === 'listening'
      ? mode === 'hands-free'
        ? 'Mendengarkan'
        : 'Merekam'
      : phase === 'processing'
        ? 'Berpikir'
        : phase === 'speaking'
          ? 'Berbicara'
          : phase === 'error'
            ? 'Gangguan'
            : 'Siap'

  const statusDot =
    phase === 'listening'
      ? 'bg-accent-soft'
      : phase === 'processing'
        ? 'bg-brand'
        : phase === 'speaking'
          ? 'bg-primary'
          : phase === 'error'
            ? 'bg-destructive'
            : 'bg-stage-muted'

  const statusHint = starting
    ? 'Menyiapkan tutor'
    : phase === 'listening'
      ? mode === 'hands-free'
        ? 'Bicara, saya dengarkan sampai kamu berhenti'
        : 'Bicara sekarang, ketuk lagi kalau selesai'
      : phase === 'processing'
        ? 'Menyusun jawaban dan koreksi'
        : phase === 'speaking'
          ? 'Tutor sedang berbicara'
          : phase === 'error'
            ? 'Ketuk orb untuk mencoba lagi'
            : sessionActive
              ? 'Ketuk orb untuk bicara'
              : 'Ketuk orb untuk mulai'

  const studentLine =
    phase === 'listening'
      ? liveTranscript
      : phase === 'processing'
        ? pendingTranscript
        : (lastStudent?.transcript ?? '')

  const tutorLine = lastTutor?.transcript ?? ''
  const corrections = lastTutor?.corrections ?? []
  const vocabularyNotes = lastTutor?.vocabularyNotes ?? []
  const feedbackLabel = [
    corrections.length > 0 ? `${corrections.length} koreksi` : null,
    vocabularyNotes.length > 0 ? `${vocabularyNotes.length} kosakata` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  const primaryLabel =
    !sessionActive
      ? 'Mulai percakapan dengan tutor'
      : phase === 'listening'
        ? 'Selesai bicara'
        : phase === 'speaking'
          ? 'Hentikan suara tutor'
          : phase === 'processing'
            ? 'Tutor sedang memproses'
            : 'Mulai bicara'

  const primaryIcon = starting || phase === 'processing' ? (
    <Loader2 className="size-6 animate-spin" aria-hidden="true" />
  ) : phase === 'listening' || phase === 'speaking' ? (
    <Square className="size-5 fill-current" aria-hidden="true" />
  ) : (
    <Mic className="size-6" aria-hidden="true" />
  )

  return (
    <section
      aria-label="TuturAI Tutor"
      className="tutor-stage fixed inset-0 z-[45] flex flex-col overflow-hidden bg-stage text-stage-foreground"
    >
      <header className="mx-auto flex w-full max-w-3xl shrink-0 items-center justify-between gap-2 px-3 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-1">
        <Link
          href="/siswa"
          aria-label="Kembali ke beranda siswa"
          className={cn(
            'flex size-10 items-center justify-center rounded-full text-stage-muted transition-colors hover:bg-stage-raised hover:text-stage-foreground',
            FOCUS_RING,
          )}
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </Link>

        <div className="min-w-0 text-center">
          <p className="truncate font-heading text-sm font-semibold tracking-tight">TuturAI Tutor</p>
          <p
            role="status"
            className="mt-0.5 flex items-center justify-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-stage-muted"
          >
            <span className={cn('size-1.5 rounded-full', statusDot)} aria-hidden="true" />
            {statusLabel}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          aria-label={`Level ${LEVEL_LABEL[conversation.level]}. Buka pengaturan tutor`}
          className={cn(
            'flex h-10 min-w-10 items-center justify-center rounded-full border border-stage-line px-3 font-mono text-[10px] uppercase tracking-[0.12em] text-stage-muted transition-colors hover:bg-stage-raised hover:text-stage-foreground',
            FOCUS_RING,
          )}
        >
          {LEVEL_LABEL[conversation.level]}
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-5">
        <button
          type="button"
          onClick={handlePrimary}
          disabled={starting || ending || phase === 'processing'}
          aria-label={`Orb tutor. ${primaryLabel}`}
          className={cn(
            'tutor-orb tutor-orb-size shrink-0 cursor-pointer rounded-full disabled:cursor-not-allowed',
            FOCUS_RING,
          )}
        >
          <VoiceOrb
            state={conversation.orbState}
            getLevel={conversation.getLevel}
            getBands={conversation.getBands}
          />
        </button>

        <p className="mt-2 text-center font-mono text-[10px] uppercase tracking-[0.18em] text-stage-muted">
          {statusHint}
        </p>

        <div className="mt-4 w-full">
          <TutorCaptions
            phase={phase}
            studentLine={studentLine}
            tutorLine={tutorLine}
            tutorSpeaking={tutorSpeaking}
            progressRef={conversation.playbackProgressRef}
            feedbackLabel={feedbackLabel}
            onOpenFeedback={() => setFeedbackOpen(true)}
            speechSupported={conversation.speechSupported}
            error={error}
            micError={micError}
            onDismissError={conversation.clearError}
          />
        </div>
      </div>

      <div className="shrink-0 px-5 pt-4 pb-[calc(0.9rem+env(safe-area-inset-bottom))]">
        <div className="mx-auto flex w-full max-w-md items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => {
              setHistoryOpen(true)
              void conversation.loadHistory()
            }}
            aria-label="Riwayat percakapan"
            className={cn(
              'flex size-11 items-center justify-center rounded-full border border-stage-line text-stage-muted transition-colors hover:bg-stage-raised hover:text-stage-foreground',
              FOCUS_RING,
            )}
          >
            <History className="size-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handlePrimary}
            disabled={starting || ending || phase === 'processing'}
            aria-label={primaryLabel}
            className={cn(
              'flex size-[4.25rem] cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-200 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-70',
              phase === 'listening' && 'ring-4 ring-accent-soft/30',
              FOCUS_RING,
            )}
          >
            {primaryIcon}
          </button>

          <button
            type="button"
            onClick={() => void handleEnd()}
            disabled={!sessionActive || ending}
            aria-label="Akhiri sesi dan lihat ringkasan"
            className={cn(
              'flex size-11 items-center justify-center rounded-full border border-stage-line text-stage-muted transition-colors hover:bg-stage-raised hover:text-stage-foreground disabled:opacity-40',
              FOCUS_RING,
            )}
          >
            {ending ? (
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="mx-auto mt-4 flex w-full max-w-md items-center gap-2">
          <div
            role="group"
            aria-label="Mode percakapan"
            className="flex flex-1 rounded-full border border-stage-line bg-stage-raised p-1"
          >
            {MODES.map((option) => {
              const active = mode === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => void conversation.changeMode(option.value)}
                  aria-pressed={active}
                  className={cn(
                    'flex-1 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                    active
                      ? 'bg-stage-foreground text-stage'
                      : 'text-stage-muted hover:text-stage-foreground',
                    FOCUS_RING,
                  )}
                >
                  {option.label}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Buka pengaturan tutor"
            className={cn(
              'flex size-11 shrink-0 items-center justify-center rounded-full border border-stage-line text-stage-muted transition-colors hover:bg-stage-raised hover:text-stage-foreground',
              FOCUS_RING,
            )}
          >
            <Settings2 className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <Sheet open={settingsOpen} onOpenChange={setSettingsOpen}>
        <SheetContent side="bottom" className="max-h-[85dvh] rounded-t-2xl">
          <SheetHeader>
            <SheetTitle className="font-heading text-base font-bold">Pengaturan tutor</SheetTitle>
            <SheetDescription>
              {studentName ? `${studentName} · ` : ''}Level bahasa, topik, dan kontrol sesi percakapan.
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-5 overflow-y-auto px-4 pb-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Level bahasa
              </p>
              <div className="mt-2">
                <LevelControl
                  value={conversation.level}
                  onChange={conversation.setLevel}
                  locked={sessionActive}
                />
              </div>
              {sessionActive && (
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  Level terkunci selama sesi berlangsung.
                </p>
              )}
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Topik percakapan
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTopicId(null)}
                  disabled={sessionActive}
                  aria-pressed={topicId === null}
                  className={cn(
                    'rounded-xl border px-3 py-2.5 text-left transition-colors disabled:opacity-50',
                    topicId === null ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40',
                  )}
                >
                  <span className="block text-xs font-semibold text-foreground">Bebas</span>
                  <span className="mt-0.5 block text-[11px] text-muted-foreground">Tutor pilih arah</span>
                </button>
                {CONVERSATION_STARTERS.map((starter) => {
                  const selected = topicId === starter.id
                  return (
                    <button
                      key={starter.id}
                      type="button"
                      onClick={() => setTopicId(starter.id)}
                      disabled={sessionActive}
                      aria-pressed={selected}
                      className={cn(
                        'rounded-xl border px-3 py-2.5 text-left transition-colors disabled:opacity-50',
                        selected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40',
                      )}
                    >
                      <span className="block text-xs font-semibold text-foreground">{starter.label}</span>
                      <span className="mt-0.5 block text-[11px] text-muted-foreground">{starter.blurb}</span>
                    </button>
                  )
                })}
              </div>
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                {sessionActive
                  ? 'Topik terkunci selama sesi berlangsung.'
                  : 'Dipakai saat kamu menekan orb.'}
              </p>
            </div>

            <div className="grid gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setSettingsOpen(false)
                  setHistoryOpen(true)
                  void conversation.loadHistory()
                }}
                className="justify-start gap-2"
              >
                <History className="size-4" aria-hidden="true" />
                Riwayat percakapan
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setSettingsOpen(false)
                  conversation.newSession()
                }}
                className="justify-start gap-2"
              >
                <Plus className="size-4" aria-hidden="true" />
                Sesi baru
              </Button>
              <Button
                variant="destructive"
                onClick={() => void handleEnd()}
                disabled={!sessionActive || ending}
                className="justify-start gap-2"
              >
                <LogOut className="size-4" aria-hidden="true" />
                {ending ? 'Menyiapkan ringkasan…' : 'Akhiri sesi'}
              </Button>
            </div>

            <p className="rounded-xl bg-muted/60 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground text-pretty">
              Menu ini tidak memberi skor speaking. Penilaian formal ada di Speaking Practice. Tutor mengoreksi
              maksimal dua hal penting per giliran supaya percakapan tetap mengalir.
            </p>
          </div>
        </SheetContent>
      </Sheet>

      <HistorySheet
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        items={conversation.history}
        loading={conversation.loadingHistory}
        onSelect={(sessionId) => {
          setHistoryOpen(false)
          void conversation.resumeSession(sessionId).then((next) => {
            if (next) setSummaryOpen(true)
          })
        }}
      />

      <FeedbackSheet
        open={feedbackOpen}
        onOpenChange={setFeedbackOpen}
        corrections={corrections}
        vocabularyNotes={vocabularyNotes}
      />

      <Sheet open={summaryOpen} onOpenChange={setSummaryOpen}>
        <SheetContent side="bottom" className="max-h-[88dvh] rounded-t-2xl">
          <SheetHeader>
            <SheetTitle className="sr-only">Ringkasan belajar</SheetTitle>
          </SheetHeader>
          <div className="overflow-y-auto px-4 pb-6">
            {conversation.summary && (
              <SessionSummaryPanel
                summary={conversation.summary}
                onNewSession={() => {
                  setSummaryOpen(false)
                  conversation.newSession()
                }}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
    </section>
  )
}
