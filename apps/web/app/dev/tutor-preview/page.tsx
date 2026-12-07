import { notFound } from 'next/navigation'
import { StudentDock } from '@/components/dashboard/student-dock'
import { TutorStage } from '@/components/student/ai-tutor/tutor-stage'

export const metadata = {
  title: 'Pratinjau AI Tutor · TuturAI',
  robots: { index: false, follow: false },
}

export default function TutorPreviewPage() {
  if (process.env.NODE_ENV === 'production') notFound()

  // Mirrors the dashboard chrome (topbar + dock padding) so the stage is
  // measured against the same space it gets inside /siswa.
  return (
    <main className="min-h-dvh bg-stage px-4 pt-16 pb-28">
      <TutorStage initialLevel="intermediate" studentName="Nina Wijaya" />
      <StudentDock />
    </main>
  )
}
