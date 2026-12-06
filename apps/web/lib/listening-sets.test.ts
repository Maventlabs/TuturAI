import { describe, expect, it } from 'vitest'
import type { QuestionBankItem } from '@tuturai/domain'
import { groupListeningSets } from './listening-sets'

function item(overrides: Partial<QuestionBankItem> & { id: string }): QuestionBankItem {
  return {
    contentType: 'listening',
    skill: 'listening',
    level: 'beginner',
    prompt: `Prompt ${overrides.id}`,
    options: ['a', 'b', 'c', 'd'],
    explanation: '',
    tags: [],
    ...overrides,
  }
}

describe('groupListeningSets', () => {
  it('groups five questions under one recording and keeps authored order', () => {
    const items = [4, 0, 2, 1, 3].map((order) =>
      item({
        id: `q${order}`,
        audioUrl: '/audio/listening/set-01.wav',
        listeningSetId: 'set-01',
        listeningSetTitle: 'Pengumuman perpustakaan',
        listeningSetOrder: order,
        listeningSetSize: 5,
      }),
    )

    const sets = groupListeningSets(items)

    expect(sets).toHaveLength(1)
    expect(sets[0].id).toBe('set-01')
    expect(sets[0].title).toBe('Pengumuman perpustakaan')
    expect(sets[0].audioUrl).toBe('/audio/listening/set-01.wav')
    expect(sets[0].items.map((entry) => entry.id)).toEqual(['q0', 'q1', 'q2', 'q3', 'q4'])
  })

  it('keeps two recordings per level separate', () => {
    const items = [
      item({ id: 'a1', listeningSetId: 'set-a', listeningSetOrder: 0, audioUrl: '/a.wav' }),
      item({ id: 'b1', listeningSetId: 'set-b', listeningSetOrder: 0, audioUrl: '/b.wav' }),
      item({ id: 'a2', listeningSetId: 'set-a', listeningSetOrder: 1, audioUrl: '/a.wav' }),
      item({ id: 'b2', listeningSetId: 'set-b', listeningSetOrder: 1, audioUrl: '/b.wav' }),
    ]

    const sets = groupListeningSets(items)

    expect(sets.map((set) => set.id)).toEqual(['set-a', 'set-b'])
    expect(sets.map((set) => set.items.map((entry) => entry.id))).toEqual([
      ['a1', 'a2'],
      ['b1', 'b2'],
    ])
  })

  it('treats a legacy question without a set id as its own recording', () => {
    const sets = groupListeningSets([
      item({ id: 'legacy-01', audioUrl: '/legacy-01.wav', title: 'Legacy clip' }),
      item({ id: 'legacy-02', audioUrl: '/legacy-02.wav' }),
    ])

    expect(sets).toHaveLength(2)
    expect(sets[0]).toMatchObject({ id: 'legacy-01', title: 'Legacy clip', audioUrl: '/legacy-01.wav' })
    expect(sets[1].items).toHaveLength(1)
  })
})
