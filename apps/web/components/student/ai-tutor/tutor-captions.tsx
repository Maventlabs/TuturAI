'use client'

import type { ConversationPhase } from '@/components/student/conversation/use-conversation'
import { cn } from '@/lib/utils'
import { SpokenCaption } from './spoken-caption'

interface TutorCaptionsProps {
  phase: ConversationPhase
  studentLine: string
  tutorLine: string
  tutorSpeaking: boolean
  progressRef: { current: number }
  feedbackLabel: string
  onOpenFeedback: () => void
  speechSupported: boolean
  error: string | null
  micError: string | null
  onDismissError: () => void
}

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-stage'

/**
 * The live transcript under the orb: what the microphone heard, then the
 * tutor's reply revealed in step with its voice. Everything is centred on the
 * orb's axis so the screen reads as one column, not a chat log.
 */
export function TutorCaptions({
  phase,
  studentLine,
  tutorLine,
  tutorSpeaking,
  progressRef,
  feedbackLabel,
  onOpenFeedback,
  speechSupported,
  error,
  micError,
  onDismissError,
}: TutorCaptionsProps) {
  return (
    <div className="mx-auto w-full max-w-xl text-center">
      {error && (
        <div
          role="alert"
          className="mb-3 flex items-start gap-2 rounded-xl bg-destructive/15 px-3.5 py-2.5 text-xs leading-relaxed text-destructive"
        >
          <span className="flex-1 text-pretty">{error}</span>
          <button
            type="button"
            onClick={onDismissError}
            aria-label="Tutup pesan kesalahan"
            className={cn('rounded p-0.5 hover:bg-destructive/10', FOCUS_RING)}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
      )}

      {micError && !error && (
        <p className="mb-3 rounded-xl bg-destructive/15 px-3.5 py-2.5 text-xs leading-relaxed text-destructive">
          {micError}
        </p>
      )}

      <div className="tutor-caption-scroll max-h-[22vh] min-h-[4.5rem] overflow-y-auto">
        {studentLine ? (
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-stage-muted">Kamu</p>
            <p className="mt-1 text-sm leading-relaxed text-stage-muted text-pretty">{studentLine}</p>
          </div>
        ) : phase === 'listening' ? (
          <p className="text-sm leading-relaxed text-stage-muted">
            {speechSupported
              ? 'Bicara sekarang…'
              : 'Mendengarkan… transkrip muncul setelah ucapanmu diproses.'}
          </p>
        ) : null}

        {tutorLine ? (
          <div className={cn(studentLine || phase === 'listening' ? 'mt-4' : '')}>
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary">
              Tutor{tutorSpeaking ? ' · bersuara' : ''}
            </p>
            <SpokenCaption text={tutorLine} speaking={tutorSpeaking} progressRef={progressRef} className="mt-1.5" />
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-stage-muted text-pretty">
            {phase === 'processing'
              ? 'Menyusun jawaban…'
              : 'Bicara dalam Bahasa Inggris. Tutor menjawab, lalu menjelaskan koreksinya dalam Bahasa Indonesia.'}
          </p>
        )}
      </div>

      {feedbackLabel && (
        <div className="mt-3 flex justify-center">
          <button
            type="button"
            onClick={onOpenFeedback}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border border-stage-line bg-stage-raised px-3 py-1.5 text-[11px] font-medium text-stage-foreground transition-colors hover:border-primary/40',
              FOCUS_RING,
            )}
          >
            {feedbackLabel}
            <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
    </div>
  )
}
