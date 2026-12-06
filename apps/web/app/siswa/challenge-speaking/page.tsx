import type { Metadata } from 'next'
import { ChallengeSpeakingRoom } from '@/components/student/challenge-speaking/challenge-speaking-room'
import { getSessionProfile } from '@/lib/auth'
import { getAdminDb } from '@/lib/firebase/admin'
import {
  CHALLENGE_CONSENT_DOC,
  CHALLENGE_CONSENT_VERSION,
  EMPTY_CONSENT,
  type ChallengeConsentState,
} from '@/lib/challenge-speaking-consent'

export const metadata: Metadata = {
  title: 'Matchmaking · TuturAI',
  description:
    'Berlatih berbicara Bahasa Inggris dengan sesama siswa TuturAI secara real-time. Pilih mode percakapan, temukan partner dengan level seimbang, lalu mulai sesi 3–5 menit.',
}

async function readConsent(uid: string): Promise<ChallengeConsentState> {
  if (!uid) return EMPTY_CONSENT

  try {
    const snapshot = await getAdminDb()
      .collection('users')
      .doc(uid)
      .collection('consents')
      .doc(CHALLENGE_CONSENT_DOC)
      .get()
    const data = snapshot.data()
    const acceptedAt = data?.acceptedAt

    return {
      accepted: Boolean(data) && data?.version === CHALLENGE_CONSENT_VERSION,
      acceptedAt:
        acceptedAt && typeof acceptedAt.toDate === 'function'
          ? acceptedAt.toDate().toISOString()
          : null,
      version: typeof data?.version === 'string' ? data.version : null,
    }
  } catch (error) {
    // A missing admin credential must not lock the page; the client gate still
    // asks for consent and the POST route records it once the server is ready.
    console.error('[challenge-speaking] consent read failed', error)
    return EMPTY_CONSENT
  }
}

export default async function ChallengeSpeakingPage() {
  const { user, profile } = await getSessionProfile()
  const consent = user ? await readConsent(user.uid) : EMPTY_CONSENT

  return (
    <ChallengeSpeakingRoom
      student={{
        uid: user?.uid ?? '',
        name: profile?.full_name ?? 'Siswa',
        level: profile?.level ?? 1,
      }}
      initialConsent={consent}
    />
  )
}
