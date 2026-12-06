'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertTriangle, Loader2, RotateCw, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useLiveKit } from '@/hooks/use-livekit'
import { usePresence } from '@/hooks/use-presence'
import { isChallengeRealtimeEnabled } from '@/lib/challenge-speaking'
import type { ChallengeConsentState } from '@/lib/challenge-speaking-consent'
import { cn } from '@/lib/utils'
import { ConsentGate } from './consent-gate'
import { DeviceSettingsDialog } from './device-settings-dialog'
import { formatClock, initialsOf } from './format'
import { MatchmakingSettings, PrimaryAction } from './matchmaking-settings'
import { ReportDialog } from './report-dialog'
import { SessionStage } from './session-stage'
import { SessionSummary } from './session-summary'
import { useLocalMedia } from './use-local-media'
import { useMatchmaking } from './use-matchmaking'
import { GAME_MODEL_LABEL, MATCH_MODE_LABEL, type Phase } from './types'

interface ChallengeSpeakingRoomProps {
  student: {
    uid: string
    name: string
    level: number
  }
  initialConsent: ChallengeConsentState
}

const PHASE_LABEL: Record<Phase, string> = {
  lobby: 'Siap',
  searching: 'Mencari partner',
  connecting: 'Menunggu partner',
  active: 'Sesi aktif',
  'partner-left': 'Partner keluar',
  ended: 'Sesi selesai',
}

function StatusChip({ phase, sessionSeconds }: { phase: Phase; sessionSeconds: number }) {
  const tone =
    phase === 'active'
      ? 'bg-success/10 text-success ring-success/25'
      : phase === 'searching' || phase === 'connecting'
        ? 'bg-primary/10 text-primary-deep ring-primary/25'
        : phase === 'partner-left'
          ? 'bg-warning/10 text-warning ring-warning/25'
          : 'bg-secondary text-muted-foreground ring-rule'

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] ring-1',
        tone,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
      {PHASE_LABEL[phase]}
      {phase === 'active' && <span className="tabular-nums">· {formatClock(sessionSeconds)}</span>}
    </span>
  )
}

function MetaChip({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-2.5 py-1 ring-1 ring-foreground/10">
      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </span>
      <span className="font-mono text-[10px] tabular-nums text-foreground">{value}</span>
    </span>
  )
}

export function ChallengeSpeakingRoom({ student, initialConsent }: ChallengeSpeakingRoomProps) {
  const [consent, setConsent] = useState<ChallengeConsentState>(initialConsent)
  const [devicesOpen, setDevicesOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [leaveOpen, setLeaveOpen] = useState(false)
  const [joinCode, setJoinCode] = useState('')
  const [copied, setCopied] = useState(false)
  const [mediaError, setMediaError] = useState<string | null>(null)

  const media = useLocalMedia()
  const matchmaking = useMatchmaking({ student, enabled: consent.accepted })
  const presenceEnabled = isChallengeRealtimeEnabled()
  const presence = usePresence(
    presenceEnabled && student.uid
      ? { uid: student.uid, name: student.name, level: student.level }
      : null,
  )

  const {
    status: livekitStatus,
    error: livekitError,
    peers,
    localVideoTrack,
    micEnabled,
    cameraEnabled,
    connect: connectLiveKit,
    disconnect: disconnectLiveKit,
    setMicEnabled,
    setCameraEnabled,
  } = useLiveKit()

  const {
    phase,
    gameModel,
    setGameModel,
    matchMode,
    setMatchMode,
    mediaPreference,
    setMediaPreference,
    effectiveGameModel,
    effectiveMatchMode,
    roomId,
    partners,
    mission,
    messages,
    privateCode,
    searchSeconds,
    sessionSeconds,
    sessionElapsed,
    error,
    busy,
    startSearch,
    cancelSearch,
    joinWithCode,
    leaveSession,
    returnToLobby,
    sendMessage,
  } = matchmaking

  const connectedRoomRef = useRef<string | null>(null)
  const stopLocalMedia = media.stopAll

  const acceptConsent = useCallback(async () => {
    const response = await fetch('/api/student/challenge-speaking/consent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ageConfirmed: true }),
    })
    const payload = await response.json().catch(() => null)
    if (!response.ok) {
      throw new Error(payload?.error?.message ?? 'Gagal menyimpan persetujuan. Coba lagi.')
    }
    setConsent({
      accepted: true,
      acceptedAt: payload?.data?.acceptedAt ?? new Date().toISOString(),
      version: payload?.data?.version ?? null,
    })
  }, [])

  useEffect(() => {
    if (!roomId) {
      if (connectedRoomRef.current) {
        connectedRoomRef.current = null
        void disconnectLiveKit()
      }
      return
    }
    if (connectedRoomRef.current === roomId) return
    connectedRoomRef.current = roomId

    if (mediaPreference === 'text') return

    // The lobby preview holds the camera; release it before LiveKit opens it.
    stopLocalMedia()

    const connect = async () => {
      setMediaError(null)
      const response = await fetch('/api/student/challenge-speaking/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomName: roomId }),
      })
      const payload = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(payload?.error?.message ?? 'Gagal menyiapkan koneksi video.')
      }
      await connectLiveKit({
        url: payload.data.url,
        token: payload.data.token,
        mic: true,
        camera: mediaPreference === 'video',
      })
    }

    void connect().catch((connectError: unknown) => {
      setMediaError(
        connectError instanceof Error
          ? connectError.message
          : 'Gagal menyiapkan koneksi video. Kamu tetap bisa memakai obrolan.',
      )
    })
  }, [connectLiveKit, disconnectLiveKit, mediaPreference, roomId, stopLocalMedia])

  useEffect(() => {
    if (phase === 'ended' || phase === 'lobby') {
      stopLocalMedia()
      void disconnectLiveKit()
      connectedRoomRef.current = null
    }
  }, [disconnectLiveKit, phase, stopLocalMedia])

  const handleStart = () => {
    if (mediaPreference !== 'text' && !media.micOn) {
      void media.enableMic(media.micId ?? undefined)
    }
    void startSearch()
  }

  const handleJoin = () => {
    if (joinCode.trim().length < 4) return
    if (mediaPreference !== 'text' && !media.micOn) {
      void media.enableMic(media.micId ?? undefined)
    }
    void joinWithCode(joinCode)
  }

  const handleCopyCode = () => {
    if (!privateCode) return
    void navigator.clipboard?.writeText(privateCode)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const handleLeave = () => {
    if (phase === 'searching') {
      void cancelSearch()
      return
    }
    setLeaveOpen(true)
  }

  const confirmLeave = () => {
    setLeaveOpen(false)
    stopLocalMedia()
    void disconnectLiveKit()
    connectedRoomRef.current = null
    void leaveSession()
  }

  const handleNextPartner = () => {
    stopLocalMedia()
    void disconnectLiveKit()
    connectedRoomRef.current = null
    void leaveSession().then(() => {
      window.setTimeout(() => void startSearch(), 0)
    })
  }

  const inSession = phase === 'active' || phase === 'partner-left'
  const waitingPrivate = phase === 'connecting' && effectiveMatchMode === 'private'
  const showStage = inSession || (phase === 'connecting' && !waitingPrivate)
  const showSettings = phase === 'lobby' || phase === 'ended'
  const locked = phase !== 'lobby' && phase !== 'ended'

  const videoUnavailable = livekitStatus === 'error' || Boolean(mediaError)
  const videoNotice = mediaError ?? livekitError

  const partnerNames = partners.map((partner) => partner.name)
  const onlineLabel =
    presenceEnabled && presence.onlineCount !== null ? String(presence.onlineCount) : '—'
  const controlHint =
    phase === 'searching'
      ? effectiveMatchMode === 'private'
        ? 'Bagikan kode room ke temanmu'
        : 'Mencari partner dengan level sama atau selisih satu'
      : phase === 'active' && mediaPreference === 'video' && !cameraEnabled
        ? 'Kamera mati — partner hanya mendengar suaramu'
        : undefined

  return (
    <div className="mx-auto w-full max-w-5xl">
      <ConsentGate open={!consent.accepted} onAccept={acceptConsent} />

      <header className="flex flex-col gap-2.5 border-b border-rule pb-3 sm:flex-row sm:items-end sm:justify-between sm:gap-3 sm:pb-4">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Matchmaking
          </p>
          <h1 className="mt-1 font-heading text-xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Challenge Speaking
          </h1>
          <p className="mt-1 max-w-xl text-pretty text-[13px] leading-relaxed text-muted-foreground sm:mt-1.5 sm:text-sm">
            Latih kemampuan berbicara Bahasa Inggris dengan siswa lain secara real-time.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusChip phase={phase} sessionSeconds={sessionSeconds} />
          <MetaChip label="Level" value={String(student.level)} />
          <MetaChip label="Online" value={onlineLabel} />
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-xl bg-destructive/10 px-3.5 py-2.5 ring-1 ring-destructive/25"
        >
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-destructive" aria-hidden />
          <p className="flex-1 text-[11px] leading-relaxed text-foreground">{error}</p>
        </div>
      )}

      <p aria-live="polite" className="sr-only">
        {PHASE_LABEL[phase]}
        {phase === 'active' ? `, sisa waktu ${formatClock(sessionSeconds)}` : ''}
      </p>

      {showStage && (
        <SessionStage
          student={{ name: student.name, level: student.level }}
          selfUid={student.uid}
          localVideoTrack={localVideoTrack}
          micEnabled={micEnabled}
          cameraEnabled={cameraEnabled}
          peers={peers}
          partners={partners}
          phase={phase}
          mediaPreference={mediaPreference}
          matchMode={effectiveMatchMode}
          gameModel={effectiveGameModel}
          mission={mission}
          messages={messages}
          videoUnavailable={videoUnavailable}
          videoNotice={videoNotice}
          controlHint={controlHint}
          onToggleMic={() => void setMicEnabled(!micEnabled)}
          onToggleCamera={() => void setCameraEnabled(!cameraEnabled)}
          onOpenDevices={() => setDevicesOpen(true)}
          onOpenReport={() => setReportOpen(true)}
          onNext={phase === 'active' ? handleNextPartner : undefined}
          onLeave={handleLeave}
          onSendMessage={(body) => void sendMessage(body)}
          onReturnToLobby={returnToLobby}
          onNextPartner={handleNextPartner}
        />
      )}

      {waitingPrivate && (
        <div className="mt-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
          <div className="flex items-start gap-2.5">
            <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-primary" aria-hidden />
            <div className="min-w-0">
              <p className="font-heading text-[13px] font-bold tracking-tight text-foreground">
                Menunggu temanmu bergabung
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                Bagikan kode room ini. Sesi dimulai otomatis begitu peserta kedua masuk.
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-secondary px-3 py-2 font-mono text-lg font-bold tracking-[0.3em] text-foreground">
              {privateCode ?? '······'}
            </span>
            <Button variant="outline" size="sm" onClick={handleCopyCode} className="h-9">
              {copied ? 'Tersalin' : 'Salin kode'}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => void cancelSearch()} className="h-9">
              Batalkan
            </Button>
          </div>
        </div>
      )}

      {phase === 'searching' && !waitingPrivate && (
        <div className="mt-3 flex flex-col gap-2 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-primary" aria-hidden />
            <div>
              <p className="font-heading text-[13px] font-bold tracking-tight text-foreground">
                {MATCH_MODE_LABEL[effectiveMatchMode]} · mencari partner ·{' '}
                {formatClock(searchSeconds)}
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                {effectiveMatchMode === 'group'
                  ? 'Mengumpulkan hingga 4 siswa dalam satu room.'
                  : 'Mencocokkan level sama atau selisih satu. Setelah 15 detik, semua level dibuka.'}
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => void cancelSearch()} className="h-8 shrink-0">
            Batalkan
          </Button>
        </div>
      )}

      {showSettings && (
        <div className="mt-3 space-y-3">
          {phase === 'ended' && (
            <SessionSummary
              durationSeconds={sessionElapsed}
              matchMode={effectiveMatchMode}
              gameModel={effectiveGameModel}
              mission={mission}
              participantNames={partnerNames}
              onReturn={() => void returnToLobby()}
              onSearchAgain={() => {
                void returnToLobby().then(() => startSearch())
              }}
            />
          )}

          <MatchmakingSettings
            gameModel={gameModel}
            matchMode={matchMode}
            mediaPreference={mediaPreference}
            level={student.level}
            locked={locked}
            roomCode={privateCode}
            joinCode={joinCode}
            copied={copied}
            onGameModelChange={setGameModel}
            onMatchModeChange={setMatchMode}
            onMediaPreferenceChange={setMediaPreference}
            onJoinCodeChange={setJoinCode}
            onJoin={handleJoin}
            onCopyCode={handleCopyCode}
          />

          <PrimaryAction
            searching={false}
            label={matchMode === 'private' ? 'Buat room privat' : 'Cari partner bicara'}
            meta={`${MATCH_MODE_LABEL[matchMode]} · ${GAME_MODEL_LABEL[gameModel]} · 3–5 mnt`}
            searchSeconds={searchSeconds}
            disabled={busy || !consent.accepted}
            onStart={handleStart}
            onCancel={() => void cancelSearch()}
          />

          <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-card px-3.5 py-2.5 ring-1 ring-foreground/10">
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
              Perangkat
            </span>
            <span className="font-mono text-[10px] text-foreground">
              {media.cameraOn ? 'Kamera siap' : 'Kamera mati'} · {media.micOn ? 'Mikrofon siap' : 'Mikrofon mati'}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDevicesOpen(true)}
              className="ml-auto h-8"
            >
              Uji perangkat
            </Button>
          </div>
        </div>
      )}

      <div className="mt-3 flex items-center gap-3 rounded-2xl bg-card px-3.5 py-2.5 ring-1 ring-foreground/10">
        <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Siswa online
        </span>
        <div className="flex min-w-0 flex-1 items-center gap-1">
          {presence.users.slice(0, 6).map((user) => (
            <span
              key={user.uid}
              title={user.name}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-[9px] uppercase text-muted-foreground"
            >
              {initialsOf(user.name)}
            </span>
          ))}
          {presence.users.length > 6 && (
            <span className="ml-0.5 font-mono text-[10px] text-muted-foreground">
              +{presence.users.length - 6}
            </span>
          )}
          {presence.users.length === 0 && (
            <span className="font-mono text-[10px] text-muted-foreground">
              {presenceEnabled ? 'Belum ada siswa lain' : 'Presence tidak aktif'}
            </span>
          )}
        </div>
        <span className="flex shrink-0 items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
          <Users className="h-3 w-3" aria-hidden />
          {onlineLabel}
        </span>
      </div>

      <DeviceSettingsDialog open={devicesOpen} onOpenChange={setDevicesOpen} media={media} />
      <ReportDialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        partnerName={partnerNames[0] ?? 'Partner'}
      />

      <Dialog open={leaveOpen} onOpenChange={setLeaveOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-heading text-base font-bold">Akhiri sesi?</DialogTitle>
            <DialogDescription className="text-[12px] leading-relaxed">
              Kamera dan mikrofon akan dimatikan, dan partner akan melihat bahwa kamu keluar.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" size="sm" onClick={() => setLeaveOpen(false)}>
              Lanjut bicara
            </Button>
            <Button variant="destructive" size="sm" onClick={confirmLeave}>
              Akhiri sesi
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {phase === 'active' && (
        <p className="mt-3 flex items-center justify-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
          <RotateCw className="h-3 w-3" aria-hidden />
          Sisa {formatClock(sessionSeconds)} · {MATCH_MODE_LABEL[effectiveMatchMode]}
        </p>
      )}
    </div>
  )
}
