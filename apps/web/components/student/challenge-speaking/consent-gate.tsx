'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AlertTriangle, Loader2, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  CHALLENGE_CONSENT_CONSEQUENCE,
  CHALLENGE_CONSENT_RULES,
  CHALLENGE_MIN_AGE,
} from '@/lib/challenge-speaking-consent'
import { cn } from '@/lib/utils'

interface ConsentGateProps {
  open: boolean
  onAccept: () => Promise<void>
}

export function ConsentGate({ open, onAccept }: ConsentGateProps) {
  const [ageConfirmed, setAgeConfirmed] = useState(false)
  const [rulesAccepted, setRulesAccepted] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canSubmit = ageConfirmed && rulesAccepted && !pending

  const submit = async () => {
    if (!canSubmit) return
    setPending(true)
    setError(null)
    try {
      await onAccept()
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Gagal menyimpan persetujuan. Periksa koneksi lalu coba lagi.',
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[92dvh] gap-0 overflow-hidden p-0 sm:max-w-2xl"
      >
        <DialogHeader className="gap-2 border-b border-rule px-5 py-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary-deep">
            <ShieldCheck className="h-4 w-4" aria-hidden />
          </span>
          <DialogTitle className="font-heading text-lg font-extrabold tracking-tight text-foreground">
            Aturan ruang video
          </DialogTitle>
          <DialogDescription className="text-pretty text-[12px] leading-relaxed text-muted-foreground">
            Challenge Speaking menghubungkanmu langsung dengan siswa lain lewat video dan suara.
            Baca aturan ini sebelum masuk — pelanggaran bisa membuat sesi dihentikan dan akun
            dibatasi.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <ul className="space-y-3">
            {CHALLENGE_CONSENT_RULES.map((rule) => (
              <li key={rule.title} className="flex gap-2.5">
                <span
                  aria-hidden
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                />
                <div className="min-w-0">
                  <p className="font-heading text-[12.5px] font-bold tracking-tight text-foreground">
                    {rule.title}
                  </p>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">
                    {rule.detail}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-warning/10 px-3 py-2.5 ring-1 ring-warning/25">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" aria-hidden />
            <p className="text-[11px] leading-relaxed text-foreground">
              {CHALLENGE_CONSENT_CONSEQUENCE}
            </p>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            Merasa tidak nyaman? Tekan <span className="font-semibold text-foreground">Keluar</span>{' '}
            atau <span className="font-semibold text-foreground">Laporkan</span> kapan saja. Kamu
            tidak wajib melanjutkan percakapan.
          </p>
        </div>

        <div className="space-y-2.5 border-t border-rule px-5 py-4">
          <label className="flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={ageConfirmed}
              onChange={(event) => setAgeConfirmed(event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-border accent-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            />
            <span className="text-[12px] leading-relaxed text-foreground">
              Saya berusia {CHALLENGE_MIN_AGE} tahun atau lebih.
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-2.5">
            <input
              type="checkbox"
              checked={rulesAccepted}
              onChange={(event) => setRulesAccepted(event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-border accent-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            />
            <span className="text-[12px] leading-relaxed text-foreground">
              Saya sudah membaca dan setuju mengikuti semua aturan di atas.
            </span>
          </label>

          {error && (
            <p role="alert" className="text-[11px] leading-relaxed text-destructive">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href="/siswa"
              className={cn(
                'inline-flex h-9 items-center justify-center rounded-md px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
              )}
            >
              Kembali ke beranda
            </Link>
            <Button
              type="button"
              onClick={() => void submit()}
              disabled={!canSubmit}
              className="h-9 gap-1.5 px-4 font-mono text-[10px] uppercase tracking-[0.14em]"
            >
              {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />}
              Setuju &amp; mulai
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
