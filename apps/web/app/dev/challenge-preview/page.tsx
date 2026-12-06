import { notFound } from 'next/navigation'
import { ChallengePreviewClient } from './preview-client'

export const metadata = {
  title: 'Pratinjau Challenge Speaking · TuturAI',
  robots: { index: false, follow: false },
}

export default function ChallengePreviewPage() {
  // Layout QA only. The real room needs a signed-in student, so this route
  // renders the same components with sample data and never ships to production.
  if (process.env.NODE_ENV === 'production') notFound()

  return <ChallengePreviewClient />
}
