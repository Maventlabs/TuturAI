'use client'

import { useRef } from 'react'
import { AlertTriangle, MessageSquare } from 'lucide-react'
import type { LocalVideoTrack } from 'livekit-client'
import { Button } from '@/components/ui/button'
import type { RemotePeer } from '@/hooks/use-livekit'
import type { RoomMessage } from '@/lib/challenge-speaking'
import { CallControls } from './call-controls'
import { SessionChat } from './session-chat'
import { SessionInstructions } from './session-instructions'
import { RemoteAudio, VideoTile, type TileStatus } from './video-tile'
import type { GameModel, MatchMode, MediaPreference, Mission, Phase } from './types'

interface SessionStageProps {
  student: { name: string; level: number }
  selfUid: string
  localVideoTrack: LocalVideoTrack | null
  micEnabled: boolean
  cameraEnabled: boolean
  peers: RemotePeer[]
  partners: Array<{ name: string; level: number }>
  phase: Phase
  mediaPreference: MediaPreference
  matchMode: MatchMode
  gameModel: GameModel
  mission: Mission | null
  messages: RoomMessage[]
  videoUnavailable: boolean
  videoNotice: string | null
  controlHint?: string
  onToggleMic: () => void
  onToggleCamera: () => void
  onOpenDevices: () => void
  onOpenReport: () => void
  onNext?: () => void
  onLeave: () => void
  onSendMessage: (body: string) => void
  onReturnToLobby: () => void
  onNextPartner: () => void
}

export function SessionStage({
  student,
  selfUid,
  localVideoTrack,
  micEnabled,
  cameraEnabled,
  peers,
  partners,
  phase,
  mediaPreference,
  matchMode,
  gameModel,
  mission,
  messages,
  videoUnavailable,
  videoNotice,
  controlHint,
  onToggleMic,
  onToggleCamera,
  onOpenDevices,
  onOpenReport,
  onNext,
  onLeave,
  onSendMessage,
  onReturnToLobby,
  onNextPartner,
}: SessionStageProps) {
  const chatRef = useRef<HTMLDivElement | null>(null)

  const focusChat = () => {
    chatRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    chatRef.current?.querySelector<HTMLInputElement>('#session-chat-input')?.focus()
  }

  const localTileStatus: TileStatus = videoUnavailable ? 'unavailable' : 'live'
  const remoteTileStatus: TileStatus = videoUnavailable
    ? 'unavailable'
    : peers.length > 0
      ? 'live'
      : 'connecting'

  return (
    <>
      {videoUnavailable && (
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-warning/10 px-3.5 py-2.5 ring-1 ring-warning/25">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" aria-hidden />
          <p className="flex-1 text-[11px] leading-relaxed text-foreground">
            <span className="font-semibold">Video belum tersedia.</span>{' '}
            {videoNotice ?? 'Server video belum dikonfigurasi.'} Kamu tetap bisa memakai obrolan dan
            instruksi di bawah.
          </p>
        </div>
      )}

      <section aria-label="Peserta sesi" className="mt-3">
        {mediaPreference === 'text' ? (
          <div className="flex items-center gap-2 rounded-2xl bg-card px-3.5 py-3 ring-1 ring-foreground/10">
            <MessageSquare className="h-4 w-4 shrink-0 text-primary" aria-hidden />
            <p className="text-[12px] leading-relaxed text-foreground">
              Sesi berjalan dalam mode teks. Gunakan obrolan di bawah untuk berbicara dengan partner.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
            <VideoTile
              role="local"
              name={student.name}
              level={student.level}
              videoTrack={localVideoTrack}
              micOn={micEnabled}
              cameraOn={cameraEnabled}
              status={localTileStatus}
              statusLabel={cameraEnabled ? undefined : 'Kamera mati'}
              statusDetail={cameraEnabled ? undefined : 'Nyalakan kamera lewat tombol di bawah'}
            />

            {peers.length > 0 ? (
              peers.map((peer) => (
                <VideoTile
                  key={peer.identity}
                  role="remote"
                  name={peer.name}
                  level={student.level}
                  videoTrack={peer.videoTrack}
                  micOn={peer.micEnabled}
                  cameraOn={peer.cameraEnabled}
                  speaking={peer.speaking}
                  status={remoteTileStatus}
                  statusLabel={peer.cameraEnabled ? undefined : 'Kamera partner mati'}
                />
              ))
            ) : (
              <VideoTile
                role="remote"
                name={partners[0]?.name ?? 'Partner'}
                level={partners[0]?.level ?? student.level}
                videoTrack={null}
                micOn={false}
                cameraOn={false}
                status={remoteTileStatus}
                statusLabel={
                  phase === 'partner-left'
                    ? 'Partner keluar'
                    : videoUnavailable
                      ? 'Video tidak tersedia'
                      : 'Menghubungkan video'
                }
                statusDetail={
                  phase === 'partner-left'
                    ? 'Sesi berakhir untuk peserta ini'
                    : 'Menyiapkan kamera dan mikrofon'
                }
              />
            )}
          </div>
        )}

        {peers.map((peer) => (
          <RemoteAudio key={`audio-${peer.identity}`} track={peer.audioTrack} />
        ))}
      </section>

      <div className="mt-3">
        <CallControls
          micOn={micEnabled}
          cameraOn={cameraEnabled}
          onToggleMic={onToggleMic}
          onToggleCamera={onToggleCamera}
          onOpenDevices={onOpenDevices}
          onOpenChat={focusChat}
          onOpenReport={onOpenReport}
          onNext={onNext}
          onLeave={onLeave}
          leaveLabel="Keluar"
          leaveTone="danger"
          disabled={mediaPreference === 'text'}
          hint={controlHint}
        />
      </div>

      {phase === 'partner-left' && (
        <div className="mt-3 flex flex-col gap-2 rounded-2xl bg-warning/10 p-3 ring-1 ring-warning/25 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden />
            <div>
              <p className="font-heading text-[13px] font-bold tracking-tight text-foreground">
                Partner keluar dari sesi
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                Sesi berakhir karena peserta lain meninggalkan room.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={onReturnToLobby} className="h-8">
              Kembali ke lobby
            </Button>
            <Button size="sm" onClick={onNextPartner} className="h-8">
              Cari partner baru
            </Button>
          </div>
        </div>
      )}

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.05fr_1fr]">
        <SessionInstructions
          matchMode={matchMode}
          gameModel={gameModel}
          mediaPreference={mediaPreference}
          mission={mission}
          className="max-h-[22rem] lg:max-h-[26rem]"
        />
        <div ref={chatRef}>
          <SessionChat
            messages={messages}
            selfUid={selfUid}
            onSend={onSendMessage}
            disabled={phase === 'partner-left'}
            className="h-[22rem] lg:h-[26rem]"
          />
        </div>
      </div>
    </>
  )
}
