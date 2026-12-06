import { describe, expect, it } from 'vitest'
import {
  GROUP_MAX_PARTICIPANTS,
  LEVEL_WIDEN_AFTER_MS,
  planLeave,
  planMatch,
  pruneState,
  ROOM_TTL_MS,
  type ChallengeRoom,
  type ChallengeState,
  type QueueEntry,
} from './challenge-speaking-match'

const NOW = 1_700_000_000_000

function entry(overrides: Partial<QueueEntry> & { uid: string }): QueueEntry {
  return {
    name: overrides.uid,
    level: 3,
    mode: '1v1',
    gameModel: 'instruction',
    mediaPreference: 'video',
    joinedAt: NOW,
    ...overrides,
  }
}

function stateWithQueue(...entries: QueueEntry[]): ChallengeState {
  return {
    queue: Object.fromEntries(entries.map((item) => [item.uid, item])),
    rooms: {},
    matches: {},
    codes: {},
  }
}

const roomId = () => 'room-test-1'

describe('planMatch', () => {
  it('pairs two compatible students and writes both match pointers', () => {
    const state = stateWithQueue(entry({ uid: 'a', level: 3 }), entry({ uid: 'b', level: 4 }))

    const plan = planMatch(state, 'a', NOW, roomId)

    expect(plan).not.toBeNull()
    expect(plan!.roomId).toBe('room-test-1')
    expect(plan!.state.queue).toEqual({})
    expect(plan!.state.matches?.a.roomId).toBe('room-test-1')
    expect(plan!.state.matches?.b.roomId).toBe('room-test-1')

    const room = plan!.state.rooms?.['room-test-1']
    expect(room?.participants.a.uid).toBe('a')
    expect(room?.participants.b.uid).toBe('b')
    expect(room?.maxParticipants).toBe(2)
    expect(room?.status).toBe('active')
  })

  it('refuses a partner outside the level window while the search is fresh', () => {
    const state = stateWithQueue(entry({ uid: 'a', level: 1 }), entry({ uid: 'b', level: 5 }))

    expect(planMatch(state, 'a', NOW, roomId)).toBeNull()
  })

  it('widens the level window once the search has waited long enough', () => {
    const state = stateWithQueue(
      entry({ uid: 'a', level: 1, joinedAt: NOW - LEVEL_WIDEN_AFTER_MS - 1 }),
      entry({ uid: 'b', level: 5 }),
    )

    expect(planMatch(state, 'a', NOW, roomId)).not.toBeNull()
  })

  it('never pairs a student with themselves', () => {
    const state = stateWithQueue(entry({ uid: 'a' }))

    expect(planMatch(state, 'a', NOW, roomId)).toBeNull()
  })

  it('does not pair students searching in different modes', () => {
    const state = stateWithQueue(
      entry({ uid: 'a', mode: '1v1' }),
      entry({ uid: 'b', mode: 'group' }),
    )

    expect(planMatch(state, 'a', NOW, roomId)).toBeNull()
  })

  it('pairs the oldest waiting partner first', () => {
    const state = stateWithQueue(
      entry({ uid: 'a', joinedAt: NOW }),
      entry({ uid: 'newer', joinedAt: NOW - 1000 }),
      entry({ uid: 'oldest', joinedAt: NOW - 5000 }),
    )

    const plan = planMatch(state, 'a', NOW, roomId)

    expect(plan!.state.rooms?.['room-test-1'].participants.oldest).toBeDefined()
    expect(plan!.state.queue?.newer).toBeDefined()
  })

  it('fills an existing waiting group room before creating a new one', () => {
    const groupRoom: ChallengeRoom = {
      id: 'group-1',
      mode: 'group',
      gameModel: 'instruction',
      mediaPreference: 'video',
      hostId: 'x',
      code: null,
      status: 'waiting',
      maxParticipants: GROUP_MAX_PARTICIPANTS,
      createdAt: NOW - 1000,
      participants: {
        x: { uid: 'x', name: 'x', level: 3, joinedAt: NOW - 1000 },
        y: { uid: 'y', name: 'y', level: 3, joinedAt: NOW - 900 },
      },
    }
    const state: ChallengeState = {
      queue: { a: entry({ uid: 'a', mode: 'group' }) },
      rooms: { 'group-1': groupRoom },
      matches: {},
      codes: {},
    }

    const plan = planMatch(state, 'a', NOW, roomId)

    expect(plan!.roomId).toBe('group-1')
    expect(Object.keys(plan!.state.rooms!['group-1'].participants)).toHaveLength(3)
    expect(plan!.state.rooms!['group-1'].status).toBe('waiting')
    expect(plan!.state.matches?.a.roomId).toBe('group-1')
  })

  it('marks a group room active once it is full', () => {
    const participants = Object.fromEntries(
      ['x', 'y', 'z'].map((uid) => [uid, { uid, name: uid, level: 3, joinedAt: NOW - 1000 }]),
    )
    const state: ChallengeState = {
      queue: { a: entry({ uid: 'a', mode: 'group' }) },
      rooms: {
        'group-1': {
          id: 'group-1',
          mode: 'group',
          gameModel: 'instruction',
          mediaPreference: 'video',
          hostId: 'x',
          code: null,
          status: 'waiting',
          maxParticipants: GROUP_MAX_PARTICIPANTS,
          createdAt: NOW - 1000,
          participants,
        },
      },
      matches: {},
      codes: {},
    }

    const plan = planMatch(state, 'a', NOW, roomId)

    expect(plan!.state.rooms!['group-1'].status).toBe('active')
  })
})

describe('planLeave', () => {
  it('removes the participant and keeps the room for the remaining student', () => {
    const state: ChallengeState = {
      rooms: {
        r1: {
          id: 'r1',
          mode: '1v1',
          gameModel: 'instruction',
          mediaPreference: 'video',
          hostId: 'a',
          code: null,
          status: 'active',
          maxParticipants: 2,
          createdAt: NOW,
          participants: {
            a: { uid: 'a', name: 'a', level: 3, joinedAt: NOW },
            b: { uid: 'b', name: 'b', level: 3, joinedAt: NOW },
          },
        },
      },
    }

    const next = planLeave(state, 'r1', 'a')

    expect(next.rooms?.r1.participants.a).toBeUndefined()
    expect(next.rooms?.r1.participants.b).toBeDefined()
  })

  it('deletes the room and its code when the last participant leaves', () => {
    const state: ChallengeState = {
      rooms: {
        r1: {
          id: 'r1',
          mode: 'private',
          gameModel: 'instruction',
          mediaPreference: 'video',
          hostId: 'a',
          code: 'ABC123',
          status: 'waiting',
          maxParticipants: 2,
          createdAt: NOW,
          participants: { a: { uid: 'a', name: 'a', level: 3, joinedAt: NOW } },
        },
      },
      codes: { ABC123: 'r1' },
    }

    const next = planLeave(state, 'r1', 'a')

    expect(next.rooms?.r1).toBeUndefined()
    expect(next.codes?.ABC123).toBeUndefined()
  })
})

describe('pruneState', () => {
  it('drops rooms older than the TTL together with their codes', () => {
    const state: ChallengeState = {
      rooms: {
        old: {
          id: 'old',
          mode: 'private',
          gameModel: 'instruction',
          mediaPreference: 'video',
          hostId: 'a',
          code: 'OLD123',
          status: 'waiting',
          maxParticipants: 2,
          createdAt: NOW - ROOM_TTL_MS - 1,
          participants: { a: { uid: 'a', name: 'a', level: 3, joinedAt: NOW } },
        },
        fresh: {
          id: 'fresh',
          mode: 'private',
          gameModel: 'instruction',
          mediaPreference: 'video',
          hostId: 'b',
          code: 'NEW123',
          status: 'waiting',
          maxParticipants: 2,
          createdAt: NOW,
          participants: { b: { uid: 'b', name: 'b', level: 3, joinedAt: NOW } },
        },
      },
      codes: { OLD123: 'old', NEW123: 'fresh' },
    }

    const next = pruneState(state, NOW)

    expect(next.rooms?.old).toBeUndefined()
    expect(next.rooms?.fresh).toBeDefined()
    expect(next.codes?.OLD123).toBeUndefined()
    expect(next.codes?.NEW123).toBe('fresh')
  })
})
