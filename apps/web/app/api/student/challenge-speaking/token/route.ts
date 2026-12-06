import { NextRequest, NextResponse } from 'next/server'
import { apiError } from '@tuturai/validation'
import { requireRole } from '@/lib/api/auth-guard'
import { consumeApiRateLimit, rateLimitResponse } from '@/lib/api/rate-limit'
import { getAdminDatabase } from '@/lib/firebase/admin'
import { AccessToken } from 'livekit-server-sdk'

export const runtime = 'nodejs'

const ROOM_NAME_PATTERN = /^[a-z0-9][a-z0-9-]{2,63}$/

function readLiveKitConfig() {
  const apiKey = process.env.LIVEKIT_API_KEY?.trim()
  const apiSecret = process.env.LIVEKIT_API_SECRET?.trim()
  const url = (process.env.NEXT_PUBLIC_LIVEKIT_URL ?? process.env.LIVEKIT_URL)?.trim()
  if (!apiKey || !apiSecret || !url) return null
  return { apiKey, apiSecret, url }
}

/**
 * Returns true when the student is listed in the room, false when the room is
 * missing or the student is not a member, and null when the check itself could
 * not run (no admin database configured). A null result must not block the
 * call, otherwise a missing admin database would take the whole feature down.
 */
async function checkRoomMembership(roomName: string, uid: string): Promise<boolean | null> {
  try {
    const snapshot = await getAdminDatabase().ref(`challenge/rooms/${roomName}`).get()
    if (!snapshot.exists()) return false
    const room = snapshot.val() as { participants?: Record<string, unknown> } | null
    return Boolean(room?.participants?.[uid])
  } catch (error) {
    console.error('[challenge-speaking] room membership check unavailable', error)
    return null
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireRole('student')
  if (!auth.ok) return auth.response

  try {
    await consumeApiRateLimit({
      scope: 'challenge-speaking-token',
      subject: auth.user.uid,
      limit: 20,
      windowMs: 60_000,
    })
  } catch (error) {
    const limited = rateLimitResponse(error)
    if (limited) return limited
    throw error
  }

  const config = readLiveKitConfig()
  if (!config) {
    // Never hand out a placeholder token: a fake token makes the UI look
    // connected while no media can ever flow.
    return NextResponse.json(
      apiError(
        'EXTERNAL_SERVICE_ERROR',
        'Layanan video belum dikonfigurasi di server. Hubungi guru atau admin sekolah.',
      ),
      { status: 503 },
    )
  }

  try {
    const body = await request.json().catch(() => ({}))
    const requestedRoom = typeof body?.roomName === 'string' ? body.roomName.trim() : ''

    if (!requestedRoom || !ROOM_NAME_PATTERN.test(requestedRoom)) {
      return NextResponse.json(apiError('VALIDATION_ERROR', 'Nama room tidak valid.'), {
        status: 400,
      })
    }

    const membership = await checkRoomMembership(requestedRoom, auth.user.uid)
    if (membership === false) {
      return NextResponse.json(
        apiError('FORBIDDEN', 'Kamu bukan peserta room ini.'),
        { status: 403 },
      )
    }

    // The participant identity always comes from the verified session. Accepting a
    // client-supplied name would let one student mint a token that joins a room as
    // another participant.
    const identity = auth.user.uid
    const displayName = auth.profile.full_name ?? identity

    const token = new AccessToken(config.apiKey, config.apiSecret, {
      identity,
      ttl: '1h',
      name: displayName,
    })
    token.addGrant({
      roomJoin: true,
      room: requestedRoom,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    })

    const jwt = await token.toJwt()

    return NextResponse.json(
      {
        data: {
          token: jwt,
          url: config.url,
          roomName: requestedRoom,
        },
      },
      { status: 200 },
    )
  } catch (error) {
    console.error('[challenge-speaking] LiveKit token error', error)
    return NextResponse.json(
      apiError('INTERNAL_ERROR', 'Gagal membuat token room. Coba lagi.'),
      { status: 500 },
    )
  }
}
