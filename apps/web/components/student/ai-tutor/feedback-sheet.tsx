'use client'

import type { ConversationCorrection, ConversationVocabularyNote } from '@tuturai/domain'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { CorrectionCard } from '@/components/student/conversation/correction-card'

interface FeedbackSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  corrections: ConversationCorrection[]
  vocabularyNotes: ConversationVocabularyNote[]
}

/**
 * The stage keeps only the spoken line in view; corrections and vocabulary
 * live here so the voice assistant never turns into a wall of text.
 */
export function FeedbackSheet({ open, onOpenChange, corrections, vocabularyNotes }: FeedbackSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[85dvh] rounded-t-2xl">
        <SheetHeader>
          <SheetTitle className="font-heading text-base font-bold">Catatan tutor</SheetTitle>
          <SheetDescription>Koreksi dan kosakata dari balasan terakhir.</SheetDescription>
        </SheetHeader>

        <div className="overflow-y-auto px-4 pb-6">
          <CorrectionCard corrections={corrections} />

          {vocabularyNotes.length > 0 && (
            <div className="mt-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Kosakata</p>
              <dl className="mt-2.5 space-y-2.5">
                {vocabularyNotes.map((note) => (
                  <div key={note.phrase}>
                    <dt className="text-sm font-semibold text-foreground">{note.phrase}</dt>
                    <dd className="text-xs leading-relaxed text-muted-foreground">
                      {note.meaning}
                      {note.example ? <span className="text-muted-foreground/80"> — {note.example}</span> : null}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
