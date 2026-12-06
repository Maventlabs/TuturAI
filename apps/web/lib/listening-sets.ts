import type { QuestionBankItem } from '@tuturai/domain'

export interface ListeningSet<T extends QuestionBankItem = QuestionBankItem> {
  id: string
  title: string
  audioUrl: string | null
  items: T[]
}

/**
 * Groups listening questions by the recording they belong to. One recording
 * answers every question in its set, so the practice flow plays the audio once
 * and then walks the set's questions in authored order.
 *
 * Items without a set id (legacy bank rows) become their own single-question
 * set, which keeps the old one-audio-per-question behaviour working instead of
 * dropping them.
 */
export function groupListeningSets<T extends QuestionBankItem>(items: T[]): ListeningSet<T>[] {
  const sets = new Map<string, ListeningSet<T>>()

  for (const item of items) {
    const id = item.listeningSetId ?? item.id
    const existing = sets.get(id)
    if (existing) {
      existing.items.push(item)
      continue
    }
    sets.set(id, {
      id,
      title: item.listeningSetTitle ?? item.title ?? 'Rekaman',
      audioUrl: item.audioUrl ?? null,
      items: [item],
    })
  }

  return [...sets.values()].map((set) => ({
    ...set,
    items: [...set.items].sort(
      (left, right) => (left.listeningSetOrder ?? 0) - (right.listeningSetOrder ?? 0),
    ),
  }))
}
