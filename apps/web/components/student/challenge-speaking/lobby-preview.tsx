'use client'

import { Camera, CameraOff, MessageSquare, Settings2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { MediaPreference } from './types'
import type { LocalMedia } from './use-local-media'
import { VideoTile } from './video-tile'

interface LobbyPreviewProps {
  student: { name: string; level: number }
  media: LocalMedia
  mediaPreference: MediaPreference
  onOpenDevices: () => void
}

/**
 * The two camera boxes from the session, shown before matching so the student
 * can check their own frame and see where the partner will appear. Stacked on
 * phones, side by side from `sm` up, matching the session stage exactly.
 */
export function LobbyPreview({ student, media, mediaPreference, onOpenDevices }: LobbyPreviewProps) {
  if (mediaPreference === 'text') {
    return (
      <div className="flex items-center gap-2 rounded-2xl bg-card px-3.5 py-3 ring-1 ring-foreground/10">
        <MessageSquare className="h-4 w-4 shrink-0 text-primary" aria-hidden />
        <p className="text-[12px] leading-relaxed text-foreground">
          Mode teks aktif. Kamera dan mikrofon tidak dipakai, obrolan tersedia setelah partner
          bergabung.
        </p>
      </div>
    )
  }

  const cameraOn = media.cameraOn
  const cameraBusy = media.cameraPending

  return (
    <section aria-label="Pratinjau kamera" className="space-y-2">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
        <VideoTile
          role="local"
          name={student.name}
          level={student.level}
          videoTrack={null}
          mediaStream={media.cameraStream}
          micOn={media.micOn}
          cameraOn={cameraOn}
          status={cameraOn ? 'live' : 'waiting'}
          statusLabel={cameraOn ? undefined : cameraBusy ? 'Menyalakan kamera' : 'Kamera mati'}
          statusDetail={
            cameraOn
              ? undefined
              : media.cameraError ?? 'Nyalakan kamera supaya partner melihatmu'
          }
        />

        <VideoTile
          role="remote"
          name="Partner"
          level={student.level}
          videoTrack={null}
          micOn={false}
          cameraOn={false}
          status="waiting"
          statusLabel="Menunggu partner"
          statusDetail="Partner muncul di kotak ini setelah cocok"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-card px-3.5 py-2.5 ring-1 ring-foreground/10">
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
          Perangkat
        </span>
        <span className="font-mono text-[10px] text-foreground">
          {cameraOn ? 'Kamera siap' : 'Kamera mati'} · {media.micOn ? 'Mikrofon siap' : 'Mikrofon mati'}
        </span>

        <div className="ml-auto flex items-center gap-1.5">
          <Button
            variant={cameraOn ? 'outline' : 'default'}
            size="sm"
            onClick={() => void media.toggleCamera()}
            disabled={cameraBusy}
            className="h-8 gap-1.5"
          >
            {cameraOn ? (
              <CameraOff className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <Camera className="h-3.5 w-3.5" aria-hidden />
            )}
            {cameraBusy ? 'Menyiapkan' : cameraOn ? 'Matikan kamera' : 'Nyalakan kamera'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onOpenDevices}
            aria-label="Uji perangkat"
            className="h-8 gap-1.5"
          >
            <Settings2 className="h-3.5 w-3.5" aria-hidden />
            <span className="hidden sm:inline">Uji perangkat</span>
          </Button>
        </div>
      </div>
    </section>
  )
}
