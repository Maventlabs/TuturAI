import { NextRequest, NextResponse } from 'next/server'
import { FieldValue } from 'firebase-admin/firestore'
import { apiError } from '@tuturai/validation'
import { requireRole } from '@/lib/api/auth-guard'
import { getAdminDb } from '@/lib/firebase/admin'
import {
  CHALLENGE_CONSENT_DOC,
  CHALLENGE_CONSENT_VERSION,
  type ChallengeConsentState,
} from '@/lib/challenge-speaking-consent'

export const runtime = 'nodejs'

function consentRef(uid: string) {
  return getAdminDb()
    .collection('users')
    .doc(uid)
    .collection('consents')
    .doc(CHALLENGE_CONSENT_DOC)
}

export async function GET() {
  const auth = await requireRole('student')
  if (!auth.ok) return auth.response

  try {
    const snapshot = await consentRef(auth.user.uid).get()
    const data = snapshot.data()
    const acceptedAt = data?.acceptedAt

    const state: ChallengeConsentState = {
      accepted: Boolean(data) && data?.version === CHALLENGE_CONSENT_VERSION,
      acceptedAt:
        acceptedAt && typeof acceptedAt.toDate === 'function'
          ? acceptedAt.toDate().toISOString()
          : null,
      version: typeof data?.version === 'string' ? data.version : null,
    }

    return NextResponse.json({ data: state })
  } catch (error) {
    console.error('[challenge-speaking] consent read failed', error)
    return NextResponse.json(
      apiError('INTERNAL_ERROR', 'Gagal memuat status persetujuan. Coba lagi.'),
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireRole('student')
  if (!auth.ok) return auth.response

  const body = await request.json().catch(() => ({}))
  if (body?.ageConfirmed !== true) {
    return NextResponse.json(
      apiError('VALIDATION_ERROR', 'Kamu harus mengonfirmasi usia minimal 12 tahun.'),
      { status: 400 },
    )
  }

  try {
    await consentRef(auth.user.uid).set({
      type: CHALLENGE_CONSENT_DOC,
      version: CHALLENGE_CONSENT_VERSION,
      ageConfirmed: true,
      acceptedAt: FieldValue.serverTimestamp(),
      userAgent: request.headers.get('user-agent')?.slice(0, 200) ?? null,
    })

    return NextResponse.json({
      data: {
        accepted: true,
        acceptedAt: new Date().toISOString(),
        version: CHALLENGE_CONSENT_VERSION,
      } satisfies ChallengeConsentState,
    })
  } catch (error) {
    console.error('[challenge-speaking] consent write failed', error)
    return NextResponse.json(
      apiError('INTERNAL_ERROR', 'Gagal menyimpan persetujuan. Coba lagi.'),
      { status: 500 },
    )
  }
}
