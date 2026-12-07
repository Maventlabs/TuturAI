'use client'

import { useEffect, useRef } from 'react'
import type { LocalVideoTrack, RemoteAudioTrack, RemoteVideoTrack } from 'livekit-client'
import { Loader2, Mic, MicOff, UserRound } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatClock, initialsOf } from './format'

export type TileStatus = 'live' | 'connecting' | 'waiting' | 'searching' | 'left' | 'unavailable'

interface VideoTileProps {
  role: 'local' | 'remote'
  name: string
  level: number
  videoTrack: LocalVideoTrack | RemoteVideoTrack | null
  /** Lobby preview: a plain getUserMedia stream, before LiveKit takes over. */
  mediaStream?: MediaStream | null
  micOn: boolean
  cameraOn: boolean
  speaking?: boolean
  status: TileStatus
  statusLabel?: string
  statusDetail?: string
  searchSeconds?: number
  className?: string
}

const BUSY_STATUSES: TileStatus[] = ['connecting', 'searching']

export function VideoTile({
  role,
  name,
  level,
  videoTrack,
  mediaStream = null,
  micOn,
  cameraOn,
  speaking = false,
  status,
  statusLabel,
  statusDetail,
  searchSeconds = 0,
  className,
}: VideoTileProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)

  useEffect(() => {
    const element = videoRef.current
    if (!element || !videoTrack) return
    videoTrack.attach(element)
    return () => {
      videoTrack.detach(element)
    }
  }, [videoTrack])

  useEffect(() => {
    const element = videoRef.current
    if (!element || videoTrack || !mediaStream) return
    element.srcObject = mediaStream
    return () => {
      element.srcObject = null
    }
  }, [mediaStream, videoTrack])

  const showVideo = Boolean(videoTrack || mediaStream) && status === 'live'
  const busy = BUSY_STATUSES.includes(status)

  return (
    <div
      className={cn(
        'relative isolate flex aspect-video flex-col overflow-hidden rounded-2xl bg-ink-deep ring-1 ring-white/10 transition-shadow',
        speaking && 'ring-2 ring-success',
        className,
      )}
    >
      {showVideo ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={role === 'local'}
          className={cn(
            'absolute inset-0 h-full w-full object-cover',
            role === 'local' && 'scale-x-[-1]',
          )}
        />
      ) : (
        <div className="relative flex flex-1 flex-col items-center justify-center gap-2 px-4 text-center">
          <div className="relative">
            {busy && (
              <span
                aria-hidden
                className="absolute -inset-2 rounded-full border border-primary/40 motion-safe:animate-ping"
              />
            )}
            <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white/10 font-heading text-base font-bold text-ink-foreground ring-1 ring-white/15 sm:h-14 sm:w-14 sm:text-lg">
              {role === 'local' || status === 'live' ? (
                initialsOf(name)
              ) : (
                <UserRound className="h-5 w-5" aria-hidden />
              )}
            </span>
          </div>

          <div className="space-y-0.5">
            <p className="flex items-center justify-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-ink-foreground">
              {busy && <Loader2 className="h-3 w-3 animate-spin" aria-hidden />}
              {statusLabel ??
                (status === 'searching'
                  ? `Mencari partner · ${formatClock(searchSeconds)}`
                  : status === 'connecting'
                    ? 'Menghubungkan'
                    : status === 'left'
                      ? 'Partner keluar'
                      : status === 'unavailable'
                        ? 'Video tidak tersedia'
                        : status === 'live'
                          ? 'Kamera mati'
                          : 'Menunggu partner')}
            </p>
            {statusDetail && (
              <p className="font-mono text-[9px] leading-relaxed text-ink-muted">{statusDetail}</p>
            )}
          </div>
        </div>
      )}

      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2.5">
        <span className="rounded-full bg-black/50 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/85">
          {role === 'local' ? 'Kamu' : 'Partner'}
        </span>
      </div>

      <div className="relative mt-auto flex items-end justify-between gap-2 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 pt-6 pb-2.5">
        <div className="min-w-0">
          <p className="truncate font-heading text-[13px] font-bold tracking-tight text-white">
            {name}
          </p>
          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/60">
            Level {level}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <span
            className={cn(
              'flex h-6 w-6 items-center justify-center rounded-full',
              micOn ? 'bg-white/15 text-white' : 'bg-destructive text-white',
            )}
            title={micOn ? 'Mikrofon aktif' : 'Mikrofon mati'}
          >
            {micOn ? <Mic className="h-3 w-3" aria-hidden /> : <MicOff className="h-3 w-3" aria-hidden />}
            <span className="sr-only">{micOn ? 'Mikrofon aktif' : 'Mikrofon mati'}</span>
          </span>
        </div>
      </div>
    </div>
  )
}

export function RemoteAudio({ track }: { track: RemoteAudioTrack | null }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    const element = audioRef.current
    if (!element || !track) return
    track.attach(element)
    return () => {
      track.detach(element)
    }
  }, [track])

  return <audio ref={audioRef} autoPlay playsInline className="hidden" />
}
