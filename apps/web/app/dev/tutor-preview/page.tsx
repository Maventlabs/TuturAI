import { notFound } from 'next/navigation'
import { TutorStage } from '@/components/student/ai-tutor/tutor-stage'

export const metadata = {
  title: 'Pratinjau AI Tutor · TuturAI',
  robots: { index: false, follow: false },
}

export default function TutorPreviewPage() {
  if (process.env.NODE_ENV === 'production') notFound()

  return <TutorStage initialLevel="intermediate" studentName="Nina Wijaya" />
}
