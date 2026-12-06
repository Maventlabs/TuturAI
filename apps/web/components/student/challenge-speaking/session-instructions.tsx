'use client'

import { Compass, Target } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  GAME_MODEL_LABEL,
  MATCH_MODE_LABEL,
  MEDIA_LABEL,
  type GameModel,
  type MatchMode,
  type MediaPreference,
  type Mission,
} from './types'

interface SessionInstructionsProps {
  matchMode: MatchMode
  gameModel: GameModel
  mediaPreference: MediaPreference
  mission: Mission | null
  className?: string
}

const FREE_PLAY_PROMPTS = [
  'Perkenalkan diri: nama, kelas, dan satu hal yang kamu suka.',
  'Tanyakan hobi partner dan alasannya.',
  'Ceritakan rencana akhir pekanmu.',
  'Tutup dengan satu hal baru yang kamu pelajari dari partner.',
]

export function SessionInstructions({
  matchMode,
  gameModel,
  mediaPreference,
  mission,
  className,
}: SessionInstructionsProps) {
  return (
    <section
      aria-label="Instruksi sesi"
      className={cn(
        'flex min-h-0 flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10',
        className,
      )}
    >
      <header className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-rule px-3.5 py-2.5">
        <h2 className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          <Compass className="h-3 w-3" aria-hidden />
          Instruksi
        </h2>
        <span className="ml-auto flex flex-wrap items-center gap-1">
          <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
            {MATCH_MODE_LABEL[matchMode]}
          </span>
          <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
            {GAME_MODEL_LABEL[gameModel]}
          </span>
          <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
            {MEDIA_LABEL[mediaPreference]}
          </span>
        </span>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-3.5 py-3">
        {mission ? (
          <div className="space-y-3">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary-deep">
                {mission.type}
              </p>
              <h3 className="mt-0.5 font-heading text-[14px] font-bold tracking-tight text-foreground">
                {mission.title}
              </h3>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
                {mission.topic}
              </p>
            </div>

            <div className="flex items-start gap-2 rounded-xl bg-primary/5 px-2.5 py-2 ring-1 ring-primary/15">
              <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-deep" aria-hidden />
              <p className="text-[11.5px] leading-relaxed text-foreground">{mission.objective}</p>
            </div>

            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                Langkah
              </p>
              <ol className="mt-1.5 space-y-1.5">
                {mission.instructions.map((step, index) => (
                  <li key={step} className="flex gap-2 text-[11.5px] leading-relaxed text-foreground">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-[9px] text-muted-foreground">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                Frasa bantu
              </p>
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {mission.talkingPoints.map((point) => (
                  <li
                    key={point}
                    className="rounded-full bg-secondary px-2 py-1 text-[10.5px] leading-none text-foreground"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary-deep">
                Free Play
              </p>
              <h3 className="mt-0.5 font-heading text-[14px] font-bold tracking-tight text-foreground">
                Bicara bebas, tetap sopan
              </h3>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
                Tidak ada misi khusus. Gunakan pertanyaan di bawah supaya percakapan tetap berjalan.
              </p>
            </div>
            <ol className="space-y-1.5">
              {FREE_PLAY_PROMPTS.map((prompt, index) => (
                <li key={prompt} className="flex gap-2 text-[11.5px] leading-relaxed text-foreground">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-[9px] text-muted-foreground">
                    {index + 1}
                  </span>
                  <span>{prompt}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  )
}
