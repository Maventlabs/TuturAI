'use client'

import { useEffect, useRef, useState } from 'react'
import { MessageSquare, Send } from 'lucide-react'
import type { RoomMessage } from '@/lib/challenge-speaking'
import { cn } from '@/lib/utils'

interface SessionChatProps {
  messages: RoomMessage[]
  selfUid: string
  onSend: (body: string) => void
  disabled?: boolean
  className?: string
}

function timeOf(at: number) {
  return new Date(at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

export function SessionChat({ messages, selfUid, onSend, disabled, className }: SessionChatProps) {
  const [draft, setDraft] = useState('')
  const listRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const element = listRef.current
    if (!element) return
    element.scrollTop = element.scrollHeight
  }, [messages.length])

  const submit = () => {
    const text = draft.trim()
    if (!text || disabled) return
    onSend(text)
    setDraft('')
  }

  return (
    <section
      aria-label="Obrolan sesi"
      className={cn(
        'flex min-h-0 flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10',
        className,
      )}
    >
      <header className="flex items-center justify-between gap-2 border-b border-rule px-3.5 py-2.5">
        <h2 className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          <MessageSquare className="h-3 w-3" aria-hidden />
          Obrolan
        </h2>
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
          {messages.length} pesan
        </span>
      </header>

      <div
        ref={listRef}
        className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3.5 py-3"
        aria-live="polite"
        aria-relevant="additions"
      >
        {messages.length === 0 ? (
          <p className="py-6 text-center text-[11.5px] leading-relaxed text-muted-foreground">
            Belum ada pesan. Sapa partner kamu dengan pertanyaan pembuka.
          </p>
        ) : (
          messages.map((message) => {
            const mine = message.uid === selfUid
            return (
              <div key={message.id} className={cn('flex flex-col gap-0.5', mine && 'items-end')}>
                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                  {mine ? 'Kamu' : message.name} · {timeOf(message.at)}
                </span>
                <p
                  className={cn(
                    'max-w-[85%] rounded-xl px-2.5 py-1.5 text-[12px] leading-relaxed break-words',
                    mine
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-foreground',
                  )}
                >
                  {message.body}
                </p>
              </div>
            )
          })
        )}
      </div>

      <form
        className="flex items-center gap-1.5 border-t border-rule px-2.5 py-2"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <label htmlFor="session-chat-input" className="sr-only">
          Tulis pesan
        </label>
        <input
          id="session-chat-input"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return
            if (event.nativeEvent.isComposing || event.keyCode === 229) return
            event.preventDefault()
            submit()
          }}
          disabled={disabled}
          maxLength={400}
          placeholder={disabled ? 'Obrolan tidak tersedia' : 'Tulis pesan…'}
          className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-background px-2.5 text-[12px] text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={disabled || draft.trim().length === 0}
          aria-label="Kirim pesan"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send className="h-3.5 w-3.5" aria-hidden />
        </button>
      </form>
    </section>
  )
}
