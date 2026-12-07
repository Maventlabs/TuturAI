'use client'

import { useState } from 'react'
import { ConsentGate } from '@/components/student/challenge-speaking/consent-gate'
import { LobbyPreview } from '@/components/student/challenge-speaking/lobby-preview'
import { MatchmakingSettings, PrimaryAction } from '@/components/student/challenge-speaking/matchmaking-settings'
import { useLocalMedia } from '@/components/student/challenge-speaking/use-local-media'
import { pickMissionForRoom } from '@/components/student/challenge-speaking/missions'
import { SessionStage } from '@/components/student/challenge-speaking/session-stage'
import {
  GAME_MODEL_LABEL,
  MATCH_MODE_LABEL,
  type GameModel,
  type MatchMode,
  type MediaPreference,
} from '@/components/student/challenge-speaking/types'
import type { RoomMessage } from '@/lib/challenge-speaking'

const MESSAGES: RoomMessage[] = [
  {
    id: 'm1',
    uid: 'partner-1',
    name: 'Rani Kusuma',
    body: 'Hi! Are you ready for the mission?',
    at: 1_765_000_000_000,
  },
  {
    id: 'm2',
    uid: 'self',
    name: 'Kamu',
    body: 'Yes! I will start with the first question.',
    at: 1_765_000_020_000,
  },
  {
    id: 'm3',
    uid: 'partner-1',
    name: 'Rani Kusuma',
    body: 'Great. Let us talk about smartphones in the classroom.',
    at: 1_765_000_040_000,
  },
]

type View = 'consent' | 'lobby' | 'stage'

export function ChallengePreviewClient() {
  const [view, setView] = useState<View>('consent')
  const [gameModel, setGameModel] = useState<GameModel>('instruction')
  const [matchMode, setMatchMode] = useState<MatchMode>('1v1')
  const [mediaPreference, setMediaPreference] = useState<MediaPreference>('video')
  const [joinCode, setJoinCode] = useState('')
  const media = useLocalMedia()
  const mission = pickMissionForRoom('preview-room')

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6">
      <div className="mb-4 flex flex-wrap gap-2">
        {(['consent', 'lobby', 'stage'] as View[]).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setView(option)}
            className="rounded-md bg-secondary px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em]"
          >
            {option}
          </button>
        ))}
      </div>

      <ConsentGate
        open={view === 'consent'}
        onAccept={async () => {
          setView('lobby')
        }}
      />

      {view === 'lobby' && (
        <div className="space-y-3">
          <LobbyPreview
            student={{ name: 'Nina Wijaya', level: 4 }}
            media={media}
            mediaPreference={mediaPreference}
            onOpenDevices={() => {}}
          />
          <MatchmakingSettings
            gameModel={gameModel}
            matchMode={matchMode}
            mediaPreference={mediaPreference}
            level={4}
            locked={false}
            roomCode={null}
            joinCode={joinCode}
            copied={false}
            onGameModelChange={setGameModel}
            onMatchModeChange={setMatchMode}
            onMediaPreferenceChange={setMediaPreference}
            onJoinCodeChange={setJoinCode}
            onJoin={() => {}}
            onCopyCode={() => {}}
          />
          <PrimaryAction
            searching={false}
            label={matchMode === 'private' ? 'Buat room privat' : 'Cari partner bicara'}
            meta={`${MATCH_MODE_LABEL[matchMode]} · ${GAME_MODEL_LABEL[gameModel]} · 3–5 mnt`}
            searchSeconds={0}
            onStart={() => setView('stage')}
            onCancel={() => {}}
          />
        </div>
      )}

      {view === 'stage' && (
        <SessionStage
          student={{ name: 'Nina Wijaya', level: 4 }}
          selfUid="self"
          localVideoTrack={null}
          micEnabled
          cameraEnabled={false}
          peers={[
            {
              identity: 'partner-1',
              name: 'Rani Kusuma',
              videoTrack: null,
              audioTrack: null,
              micEnabled: true,
              cameraEnabled: false,
              speaking: true,
            },
          ]}
          partners={[{ name: 'Rani Kusuma', level: 5 }]}
          phase="active"
          mediaPreference="video"
          matchMode="1v1"
          gameModel="instruction"
          mission={mission}
          messages={MESSAGES}
          videoUnavailable={false}
          videoNotice={null}
          controlHint="Kamera mati — partner hanya mendengar suaramu"
          onToggleMic={() => {}}
          onToggleCamera={() => {}}
          onOpenDevices={() => {}}
          onOpenReport={() => {}}
          onNext={() => {}}
          onLeave={() => {}}
          onSendMessage={() => {}}
          onReturnToLobby={() => setView('lobby')}
          onNextPartner={() => {}}
        />
      )}
    </div>
  )
}
