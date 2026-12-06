'use client'

import { useEffect, useMemo, useState } from 'react'
import { cn } from '@/lib/utils'

interface SpokenCaptionProps {
  text: string
  speaking: boolean
  /** 0..1 position of the audio being spoken, read inside the animation frame. */
  progressRef: { current: number }
  className?: string
}

/**
 * Reveals the tutor's line word by word in step with the voice, so the text
 * under the orb reads as the tutor speaking it rather than a chat bubble that
 * appeared all at once. The full line is announced once to screen readers.
 */
export function SpokenCaption({ text, speaking, progressRef, className }: SpokenCaptionProps) {
  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text])
  const [revealed, setRevealed] = useState(0)
  const [wasSpeaking, setWasSpeaking] = useState(speaking)

  // Reset the reveal on the speaking edge during render, so the first painted
  // frame of a new line never flashes the whole sentence.
  if (wasSpeaking !== speaking) {
    setWasSpeaking(speaking)
    setRevealed(speaking ? 0 : words.length)
  }

  useEffect(() => {
    if (!speaking) return

    let frame = 0
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      frame = requestAnimationFrame(() => setRevealed(words.length))
      return () => cancelAnimationFrame(frame)
    }

    const tick = () => {
      const progress = Math.min(1, Math.max(0, progressRef.current))
      const next = Math.min(words.length, Math.floor(progress * words.length) + 1)
      setRevealed((previous) => (previous === next ? previous : next))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [speaking, words.length, progressRef])

  const visibleCount = speaking ? revealed : words.length

  return (
    <>
      <p className="sr-only" aria-live="polite">
        {text}
      </p>
      <p
        aria-hidden="true"
        className={cn(
          'font-display text-[19px] leading-[1.5] text-pretty text-stage-foreground sm:text-[22px]',
          className,
        )}
      >
        {words.map((word, index) => {
          const visible = index < visibleCount
          return (
            <span
              key={`${word}-${index}`}
              className={cn('transition-opacity duration-150', visible ? 'opacity-100' : 'opacity-0')}
            >
              {word}
              {index < words.length - 1 ? ' ' : ''}
            </span>
          )
        })}
      </p>
    </>
  )
}
