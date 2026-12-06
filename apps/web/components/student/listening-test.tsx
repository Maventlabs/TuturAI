'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Check, Lock, Play, X } from 'lucide-react'
import type { QuestionBankItem } from '@tuturai/domain'
import { Button } from '@/components/ui/button'
import { useAudioPeaks } from '@/hooks/use-audio-peaks'
import { cn } from '@/lib/utils'
import {
  EmptyState,
  MonoLabel,
  Panel,
  PanelHeader,
  type LevelOption,
} from '@/components/student/practice/practice-ui'
import { LevelCardGrid } from '@/components/student/practice/level-cards'
import { ScoreDialog } from '@/components/student/score-dialog'
import { groupListeningSets } from '@/lib/listening-sets'

type LevelId = 'beginner' | 'intermediate' | 'advanced'
type Phase = 'levels' | 'briefing' | 'unavailable' | 'listening' | 'deck' | 'result'

const LEVELS: Array<{ id: LevelId; name: string; english: string; topic: string }> = [
  { id: 'beginner', name: 'Mudah', english: 'Beginner', topic: 'Percakapan harian pendek' },
  { id: 'intermediate', name: 'Sedang', english: 'Intermediate', topic: 'Pengumuman dan instruksi' },
  { id: 'advanced', name: 'Sulit', english: 'Advanced', topic: 'Diskusi dan argumen' },
]

type AudioItem = QuestionBankItem & { audioUrl?: string }

export function ListeningTest() {
  const [banks, setBanks] = useState<Record<LevelId, AudioItem[]> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [level, setLevel] = useState<LevelId | null>(null)
  const [phase, setPhase] = useState<Phase>('levels')
  const [played, setPlayed] = useState(false)
  const [playBlocked, setPlayBlocked] = useState(false)
  const [progress, setProgress] = useState(0)
  const [setIndex, setSetIndex] = useState(0)
  const [cursor, setCursor] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [results, setResults] = useState<Record<string, boolean>>({})
  const [correctOptions, setCorrectOptions] = useState<Record<string, number | null>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [scoreOpen, setScoreOpen] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    Promise.all(
      LEVELS.map((entry) =>
        fetch(`/api/student/question-bank?type=listening&level=${entry.id}&limit=20`, { cache: 'no-store' }).then(
          async (response) => {
            if (!response.ok) throw new Error('LOAD_FAILED')
            return (await response.json()) as { data?: AudioItem[] }
          },
        ),
      ),
    )
      .then((payloads) => {
        const next = {} as Record<LevelId, AudioItem[]>
        LEVELS.forEach((entry, index) => {
          next[entry.id] = payloads[index].data ?? []
        })
        setBanks(next)
      })
      .catch(() => setError('Latihan listening belum dapat dimuat. Coba lagi nanti.'))
  }, [])

  const items = useMemo(() => (level && banks ? banks[level] : []), [level, banks])
  const sets = useMemo(() => groupListeningSets(items), [items])
  const currentSet = sets[setIndex] ?? null
  const current = currentSet?.items[cursor] ?? null
  const audioUrl = currentSet?.audioUrl ?? null
  const { peaks } = useAudioPeaks(audioUrl, 64)

  const totalQuestions = items.length
  const answeredCount = Object.keys(answers).length
  const setOffset = sets.slice(0, setIndex).reduce((sum, set) => sum + set.items.length, 0)
  const questionNumber = setOffset + cursor + 1
  const lastInSet = currentSet ? cursor + 1 >= currentSet.items.length : false
  const lastSet = setIndex + 1 >= sets.length

  const levelOptions: LevelOption[] = useMemo(
    () =>
      LEVELS.map((entry) => {
        const levelItems = banks?.[entry.id] ?? []
        const levelSets = groupListeningSets(levelItems)
        const hasAudio = levelSets.length > 0 && levelSets.every((set) => Boolean(set.audioUrl))
        return {
          id: entry.id,
          name: entry.name,
          english: entry.english,
          count: levelItems.length,
          detail: `${entry.topic} · ${levelSets.length} rekaman · ${levelItems.length} pertanyaan`,
          disabled: levelItems.length === 0 || !hasAudio,
          disabledReason:
            levelItems.length === 0
              ? 'Belum ada pertanyaan listening untuk level ini.'
              : 'Belum ada audio untuk level ini. Suara sintetis browser tidak dipakai sebagai pengganti.',
          action: 'Mulai sesi',
        }
      }),
    [banks],
  )

  function selectLevel(id: string) {
    setLevel(id as LevelId)
    setPhase('briefing')
    setPlayed(false)
    setPlayBlocked(false)
    setProgress(0)
    setSetIndex(0)
    setCursor(0)
    setAnswers({})
    setResults({})
    setCorrectOptions({})
    setSubmitError(null)
  }

  function startAudio() {
    if (!audioUrl) {
      setPhase('unavailable')
      return
    }
    setPlayBlocked(false)
    setPhase('listening')
  }

  // One recording answers every question in its set, so the listening phase
  // starts that set's single play. The click that got here is the gesture.
  useEffect(() => {
    if (phase !== 'listening') return
    const element = audioRef.current
    if (!element) return
    element.currentTime = 0
    setPlayed(true)
    void element.play().catch(() => setPlayBlocked(true))
  }, [phase, setIndex])

  function advance() {
    if (!currentSet) return
    if (cursor + 1 < currentSet.items.length) {
      setCursor((value) => value + 1)
      return
    }
    if (setIndex + 1 < sets.length) {
      setSetIndex((value) => value + 1)
      setCursor(0)
      setProgress(0)
      setPlayed(false)
      setPlayBlocked(false)
      setPhase('listening')
      return
    }
    void submitDeck()
  }

  function choose(optionIndex: number) {
    if (!current) return
    setAnswers((state) => ({ ...state, [current.id]: optionIndex }))
  }

  async function submitDeck() {
    const submissions: Array<{ item: AudioItem; selected: number }> = []
    for (const item of items) {
      const selected = answers[item.id]
      if (selected === undefined) {
        setSubmitError('Masih ada pertanyaan yang belum dijawab.')
        return
      }
      submissions.push({ item, selected })
    }

    setSubmitting(true)
    setSubmitError(null)
    try {
      const nextResults: Record<string, boolean> = {}
      const nextCorrect: Record<string, number | null> = {}
      for (const { item, selected } of submissions) {
        const response = await fetch('/api/student/question-bank', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            questionId: item.id,
            selectedOption: selected,
            attemptId: crypto.randomUUID(),
          }),
        })
        if (!response.ok) throw new Error('SUBMIT_FAILED')
        const payload = (await response.json()) as { data?: { isCorrect?: boolean; correctOption?: number } }
        if (!payload.data) throw new Error('SUBMIT_FAILED')
        nextResults[item.id] = payload.data.isCorrect === true
        nextCorrect[item.id] = payload.data.correctOption ?? null
      }
      setResults(nextResults)
      setCorrectOptions(nextCorrect)
      setPhase('result')
      setScoreOpen(true)
    } catch {
      setSubmitError('Jawaban belum tersimpan sepenuhnya. Coba kumpulkan lagi.')
    } finally {
      setSubmitting(false)
    }
  }

  if (error) return <EmptyState title="Listening tidak tersedia" description={error} />

  if (!banks) {
    return (
      <div className="border border-rule bg-card px-4 py-10 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
        Memuat latihan listening
      </div>
    )
  }

  if (phase === 'levels') {
    return (
      <div>
        <div className="flex items-baseline justify-between gap-3 border-b border-rule pb-2">
          <MonoLabel>Pilih level</MonoLabel>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            Sekali putar
          </span>
        </div>
        <LevelCardGrid options={levelOptions} onSelect={selectLevel} className="mt-4" />
        <Panel className="mt-6">
          <PanelHeader label="Aturan sesi" />
          <ul className="divide-y divide-rule">
            {[
              'Dua rekaman per level, masing-masing sekitar satu menit.',
              'Setiap rekaman hanya bisa diputar satu kali. Tidak ada tombol ulang.',
              'Satu rekaman menjawab lima pertanyaan.',
              'Pertanyaan muncul satu per satu setelah rekaman selesai.',
              'Skor akhir dihitung server, bukan di browser.',
            ].map((rule) => (
              <li key={rule} className="px-4 py-3 text-[12px] leading-relaxed text-muted-foreground">
                {rule}
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    )
  }

  if (phase === 'briefing') {
    const entry = LEVELS.find((item) => item.id === level)
    const perSet = sets[0]?.items.length ?? 0
    return (
      <div className="mx-auto w-full max-w-[640px]">
        <Panel>
          <PanelHeader label="Briefing" right={<MonoLabel>{entry?.english}</MonoLabel>} />
          <div className="px-5 py-6">
            <h2 className="font-heading text-[24px] font-extrabold leading-tight tracking-[-0.02em] text-foreground">
              {entry?.name}
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
              {entry?.topic}. {sets.length} rekaman; setiap rekaman diputar sekali, lalu {perSet} pertanyaan
              muncul.
            </p>
            <dl className="mt-5 grid grid-cols-3 divide-x divide-rule border-y border-rule">
              <div className="px-3 py-3">
                <MonoLabel>Durasi</MonoLabel>
                <p className="mt-1.5 font-mono text-[13px] text-foreground">~1 menit</p>
              </div>
              <div className="px-3 py-3">
                <MonoLabel>Putar</MonoLabel>
                <p className="mt-1.5 font-mono text-[13px] text-foreground">1×</p>
              </div>
              <div className="px-3 py-3">
                <MonoLabel>Soal</MonoLabel>
                <p className="mt-1.5 font-mono text-[13px] text-foreground">{items.length}</p>
              </div>
            </dl>
            <ul className="mt-5 divide-y divide-rule border-y border-rule">
              {sets.map((set, index) => (
                <li key={set.id} className="flex items-center justify-between gap-3 px-1 py-2.5">
                  <span className="min-w-0 text-[12px] leading-relaxed text-foreground">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                      Rekaman {index + 1}
                    </span>
                    <span className="mt-0.5 block truncate">{set.title}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                    {set.items.length} soal
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Button onClick={startAudio} className="gap-1.5">
                <Play className="size-3.5" aria-hidden="true" /> Mulai audio
              </Button>
              <Button variant="ghost" onClick={() => setPhase('levels')}>
                Kembali
              </Button>
            </div>
          </div>
        </Panel>
      </div>
    )
  }

  if (phase === 'unavailable') {
    return (
      <div className="mx-auto w-full max-w-[640px]">
        <Panel tone="sunken">
          <PanelHeader label="Audio tidak tersedia" />
          <div className="px-5 py-6">
            <h2 className="font-heading text-[20px] font-bold tracking-[-0.01em] text-foreground">
              Belum ada audio untuk level ini
            </h2>
            <p className="mt-2 max-w-[52ch] text-pretty text-[13px] leading-relaxed text-muted-foreground">
              Pertanyaan listening sudah tersedia, tetapi berkas audionya belum dipublikasikan. Suara sintetis browser
              tidak dipakai sebagai pengganti karena tidak mewakili pelafalan penutur asli.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setPhase('levels')}>
                Pilih level lain
              </Button>
              <Button asChild variant="ghost">
                <Link href="/siswa/pronunciation">Latihan pronunciation</Link>
              </Button>
            </div>
          </div>
        </Panel>
      </div>
    )
  }

  if (phase === 'listening') {
    return (
      <div className="mx-auto w-full max-w-[640px]">
        <Panel>
          <PanelHeader
            label={`Rekaman ${setIndex + 1} dari ${sets.length}`}
            right={
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {played ? 'Sedang diputar' : 'Siap'}
              </span>
            }
          />
          <div className="px-5 py-6">
            <p className="text-[13px] font-semibold leading-relaxed text-foreground">{currentSet?.title}</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              Rekaman ini menjawab {currentSet?.items.length ?? 0} pertanyaan
            </p>
            <div className="mt-4 flex h-20 items-end gap-[2px]" aria-hidden="true">
              {(peaks ?? new Array(64).fill(0)).map((peak, index) => {
                const filled = index / 64 <= progress
                return (
                  <span
                    key={index}
                    className={cn('flex-1 rounded-[1px]', filled ? 'bg-primary' : 'bg-border')}
                    style={{ height: `${Math.max(3, Math.round(peak * 80))}px` }}
                  />
                )
              })}
            </div>
            <div className="mt-3 flex items-center justify-end">
              <span className="font-mono text-[10px] tabular-nums tracking-[0.12em] text-muted-foreground">
                {Math.round(progress * 100)}%
              </span>
            </div>
            <audio
              ref={audioRef}
              src={audioUrl ?? undefined}
              onTimeUpdate={(event) => {
                const element = event.currentTarget
                if (element.duration > 0) setProgress(element.currentTime / element.duration)
              }}
              onEnded={() => {
                setProgress(1)
                setCursor(0)
                setPhase('deck')
              }}
              className="hidden"
            />
            <p className="mt-4 text-[12px] leading-relaxed text-muted-foreground">
              Audio tidak bisa dijeda atau diulang. Dengarkan sampai selesai; pertanyaan muncul otomatis.
            </p>
            {playBlocked ? (
              <Button
                variant="outline"
                className="mt-3 gap-1.5"
                onClick={() => {
                  setPlayBlocked(false)
                  void audioRef.current?.play().catch(() => setPlayBlocked(true))
                }}
              >
                <Play className="size-3.5" aria-hidden="true" /> Putar audio
              </Button>
            ) : null}
          </div>
        </Panel>
      </div>
    )
  }

  if (phase === 'deck' && current && currentSet) {
    const selected = answers[current.id]
    return (
      <div className="mx-auto w-full max-w-[640px]">
        <div className="flex items-center justify-between gap-3 border-b border-rule pb-3">
          <MonoLabel>
            Rekaman {setIndex + 1}/{sets.length} · Soal {cursor + 1}/{currentSet.items.length}
          </MonoLabel>
          <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            <Lock className="size-3" aria-hidden="true" /> Audio sudah diputar
          </span>
        </div>

        <div className="pt-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            {questionNumber} dari {totalQuestions} · {currentSet.title}
          </p>
          <p className="mt-2 text-pretty text-[17px] font-medium leading-[1.55] text-foreground">{current.prompt}</p>
          <div className="mt-4 space-y-2" role="group" aria-label="Pilihan jawaban">
            {current.options.map((option, index) => (
              <button
                key={option}
                type="button"
                onClick={() => choose(index)}
                aria-pressed={selected === index}
                className={cn(
                  'flex w-full items-center gap-3 border px-4 py-3 text-left transition-colors',
                  selected === index
                    ? 'border-primary bg-primary/[0.05]'
                    : 'border-rule bg-card hover:border-foreground/30',
                )}
              >
                <span className="font-mono text-[10px] leading-none text-muted-foreground">{index + 1}</span>
                <span className="flex-1 text-[14px] leading-relaxed text-foreground">{option}</span>
              </button>
            ))}
          </div>
        </div>

        {submitError ? (
          <p role="alert" className="mt-3 text-[12px] text-destructive">
            {submitError}
          </p>
        ) : null}

        <div className="mt-5 flex items-center justify-between border-t border-rule pt-4">
          <MonoLabel>
            {lastInSet
              ? lastSet
                ? 'Pertanyaan terakhir'
                : 'Rekaman berikutnya menyusul'
              : 'Pertanyaan berikutnya'}
          </MonoLabel>
          {lastInSet && lastSet ? (
            <Button size="sm" onClick={submitDeck} disabled={answeredCount < totalQuestions || submitting}>
              {submitting ? 'Menyimpan…' : 'Kumpulkan'}
            </Button>
          ) : (
            <Button size="sm" onClick={advance} disabled={selected === undefined} className="gap-1.5">
              {lastInSet ? 'Rekaman berikutnya' : 'Berikutnya'}
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
    )
  }

  if (phase === 'result') {
    const correct = items.filter((item) => results[item.id] === true).length
    const score = items.length === 0 ? 0 : Math.round((correct / items.length) * 100)
    return (
      <div className="mx-auto w-full max-w-[640px]">
        <div className="flex items-end justify-between gap-4 border-b border-rule pb-5">
          <div>
            <MonoLabel>Skor server</MonoLabel>
            <p className="mt-2 font-mono text-[52px] font-semibold leading-none tabular-nums text-foreground">
              {score}
              <span className="ml-1.5 text-[12px] uppercase tracking-[0.12em] text-muted-foreground">/100</span>
            </p>
          </div>
          <p className="text-right font-mono text-[11px] uppercase leading-relaxed tracking-[0.12em] text-muted-foreground">
            {correct} benar
            <br />
            {items.length - correct} salah
          </p>
        </div>

        <ul className="mt-4 divide-y divide-rule border-y border-rule">
          {items.map((item) => {
            const isCorrect = results[item.id] === true
            const selected = answers[item.id]
            const correctOption = correctOptions[item.id]
            return (
              <li key={item.id} className="px-1 py-3">
                <div className="flex items-start gap-2">
                  {isCorrect ? (
                    <Check className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden="true" />
                  ) : (
                    <X className="mt-0.5 size-3.5 shrink-0 text-destructive" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <p className="text-[13px] leading-relaxed text-foreground">{item.prompt}</p>
                    <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                      Jawabanmu: {selected === undefined ? 'Belum ada' : item.options[selected]}
                      {correctOption !== null && correctOption !== undefined
                        ? ` · Benar: ${item.options[correctOption]}`
                        : ''}
                    </p>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

        <div className="mt-5 flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setPhase('levels')
              setScoreOpen(false)
            }}
          >
            Pilih level lain
          </Button>
        </div>

        <ScoreDialog
          open={scoreOpen}
          eyebrow="Latihan listening selesai"
          score={score}
          detail={`${correct} benar · ${items.length - correct} salah`}
          onClose={() => setScoreOpen(false)}
        />
      </div>
    )
  }

  return null
}
