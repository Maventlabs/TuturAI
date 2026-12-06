'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Room,
  RoomEvent,
  Track,
  type LocalVideoTrack,
  type RemoteAudioTrack,
  type RemoteVideoTrack,
} from 'livekit-client'

export type LiveKitStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'disconnected'
  | 'error'

export interface RemotePeer {
  identity: string
  name: string
  videoTrack: RemoteVideoTrack | null
  audioTrack: RemoteAudioTrack | null
  micEnabled: boolean
  cameraEnabled: boolean
  speaking: boolean
}

export interface ConnectOptions {
  url: string
  token: string
  mic: boolean
  camera: boolean
}

const SYNC_EVENTS = [
  RoomEvent.Connected,
  RoomEvent.Disconnected,
  RoomEvent.Reconnecting,
  RoomEvent.Reconnected,
  RoomEvent.ParticipantConnected,
  RoomEvent.ParticipantDisconnected,
  RoomEvent.TrackSubscribed,
  RoomEvent.TrackUnsubscribed,
  RoomEvent.TrackMuted,
  RoomEvent.TrackUnmuted,
  RoomEvent.LocalTrackPublished,
  RoomEvent.LocalTrackUnpublished,
  RoomEvent.ActiveSpeakersChanged,
  RoomEvent.ConnectionStateChanged,
] as const

export function useLiveKit() {
  const [status, setStatus] = useState<LiveKitStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [peers, setPeers] = useState<RemotePeer[]>([])
  const [localVideoTrack, setLocalVideoTrack] = useState<LocalVideoTrack | null>(null)
  const [micEnabled, setMicEnabledState] = useState(false)
  const [cameraEnabled, setCameraEnabledState] = useState(false)

  const roomRef = useRef<Room | null>(null)

  const sync = useCallback(() => {
    const room = roomRef.current
    if (!room) {
      setPeers([])
      setLocalVideoTrack(null)
      return
    }

    const nextPeers: RemotePeer[] = []
    room.remoteParticipants.forEach((participant) => {
      const cameraPublication = participant.getTrackPublication(Track.Source.Camera)
      const micPublication = participant.getTrackPublication(Track.Source.Microphone)
      nextPeers.push({
        identity: participant.identity,
        name: participant.name || participant.identity,
        videoTrack: (cameraPublication?.videoTrack as RemoteVideoTrack | undefined) ?? null,
        audioTrack: (micPublication?.audioTrack as RemoteAudioTrack | undefined) ?? null,
        micEnabled: Boolean(micPublication) && !micPublication?.isMuted,
        cameraEnabled: Boolean(cameraPublication?.videoTrack) && !cameraPublication?.isMuted,
        speaking: participant.isSpeaking,
      })
    })

    setPeers(nextPeers)
    setLocalVideoTrack(room.localParticipant.getTrackPublication(Track.Source.Camera)?.videoTrack ?? null)
    setMicEnabledState(room.localParticipant.isMicrophoneEnabled)
    setCameraEnabledState(room.localParticipant.isCameraEnabled)
  }, [])

  const disconnect = useCallback(async () => {
    const room = roomRef.current
    roomRef.current = null
    if (room) {
      await room.disconnect().catch(() => {})
    }
    setStatus('idle')
    setPeers([])
    setLocalVideoTrack(null)
    setMicEnabledState(false)
    setCameraEnabledState(false)
  }, [])

  const connect = useCallback(
    async ({ url, token, mic, camera }: ConnectOptions) => {
      await disconnect()
      setStatus('connecting')
      setError(null)

      const room = new Room({ adaptiveStream: true, dynacast: true })
      roomRef.current = room

      for (const event of SYNC_EVENTS) {
        room.on(event, sync)
      }

      room.on(RoomEvent.Reconnecting, () => setStatus('reconnecting'))
      room.on(RoomEvent.Reconnected, () => setStatus('connected'))
      room.on(RoomEvent.Disconnected, () => {
        setStatus((current) => (current === 'error' ? current : 'disconnected'))
        sync()
      })
      room.on(RoomEvent.MediaDevicesError, (mediaError: Error) => {
        setError(mediaError.message || 'Perangkat kamera atau mikrofon tidak dapat diakses.')
      })

      try {
        await room.connect(url, token)
        setStatus('connected')

        if (mic) {
          await room.localParticipant.setMicrophoneEnabled(true).catch(() => {})
        }
        if (camera) {
          await room.localParticipant.setCameraEnabled(true).catch(() => {})
        }
        sync()
      } catch (connectError) {
        const message =
          connectError instanceof Error ? connectError.message : 'Gagal terhubung ke room.'
        setError(message)
        setStatus('error')
        roomRef.current = null
        await room.disconnect().catch(() => {})
      }
    },
    [disconnect, sync],
  )

  const setMicEnabled = useCallback(
    async (enabled: boolean) => {
      const room = roomRef.current
      if (!room) return
      await room.localParticipant.setMicrophoneEnabled(enabled).catch(() => {})
      sync()
    },
    [sync],
  )

  const setCameraEnabled = useCallback(
    async (enabled: boolean) => {
      const room = roomRef.current
      if (!room) return
      await room.localParticipant.setCameraEnabled(enabled).catch(() => {})
      sync()
    },
    [sync],
  )

  useEffect(() => {
    return () => {
      const room = roomRef.current
      roomRef.current = null
      if (room) void room.disconnect().catch(() => {})
    }
  }, [])

  return {
    status,
    error,
    peers,
    localVideoTrack,
    micEnabled,
    cameraEnabled,
    connect,
    disconnect,
    setMicEnabled,
    setCameraEnabled,
  }
}
