'use client'

import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react'
import { cn } from '@/lib/utils'

export type OrbState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'error'

interface VoiceOrbProps {
  state: OrbState
  /**
   * Reads the live 0..1 energy of whichever audio source is active, the
   * microphone while listening, the spoken reply while speaking. Read inside
   * the animation frame so the orb never re-renders React at 60fps.
   */
  getLevel?: () => number
  /**
   * Optional per-band energy, low to high frequency, for the mouth bars. When
   * omitted the bars fall back to the single overall level.
   */
  getBands?: () => number[]
  className?: string
}

const CX = 120
const CY = 116
const BODY_W = 164
const BODY_H = 132
const BODY_R = 36
const FACE_W = 120
const FACE_H = 90
const FACE_R = 28

const BAR_X = [-20, -10, 0, 10, 20]
const BAR_REST = [9, 17, 24, 17, 9]
const BAR_SHAPE = [0.5, 0.8, 1, 0.8, 0.5]
const BAR_BOTTOM = CY + 34

const BAND_COUNT = BAR_X.length
const SILENT_BANDS = new Array(BAND_COUNT).fill(0)

const EYE_X = [-24, 24]
const EYE_Y = CY - 22
const EYE_W = 12
const EYE_H = 24

/**
 * A solid plate sits behind the mark, offset down, so the orb reads as resting
 * on the stage. It replaces the blurred halo: depth from a hard edge, not glow.
 */
const PLATE_OFFSET = 6
const PLATE_FILL = 'color-mix(in oklab, var(--primary) 30%, black)'

/**
 * A rounded square whose corners and edges breathe independently, so the mark
 * reads as a soft object rather than a rigid icon.
 */
function roundedSquare(
  cx: number,
  cy: number,
  w: number,
  h: number,
  r: number,
  wobble: number[],
  bulge: number,
) {
  const x0 = cx - w / 2
  const x1 = cx + w / 2
  const y0 = cy - h / 2
  const y1 = cy + h / 2
  const [r0, r1, r2, r3] = wobble
  const k = 0.45

  return [
    `M ${x0 + r * r0} ${y0}`,
    `Q ${cx} ${y0 - bulge} ${x1 - r * r1} ${y0}`,
    `C ${x1 - r * r1 * (1 - k)} ${y0} ${x1} ${y0 + r * r1 * (1 - k)} ${x1} ${y0 + r * r1}`,
    `Q ${x1 + bulge} ${cy} ${x1} ${y1 - r * r2}`,
    `C ${x1} ${y1 - r * r2 * (1 - k)} ${x1 - r * r2 * (1 - k)} ${y1} ${x1 - r * r2} ${y1}`,
    `Q ${cx} ${y1 + bulge} ${x0 + r * r3} ${y1}`,
    `C ${x0 + r * r3 * (1 - k)} ${y1} ${x0} ${y1 - r * r3 * (1 - k)} ${x0} ${y1 - r * r3}`,
    `Q ${x0 - bulge} ${cy} ${x0} ${y0 + r * r0}`,
    `C ${x0} ${y0 + r * r0 * (1 - k)} ${x0 + r * r0 * (1 - k)} ${y0} ${x0 + r * r0} ${y0}`,
    'Z',
  ].join(' ')
}

/** The two speech-bubble tails, drawn behind the body so the fills merge. */
function tailPaths() {
  const x0 = CX - BODY_W / 2
  const x1 = CX + BODY_W / 2
  const y0 = CY - BODY_H / 2
  const y1 = CY + BODY_H / 2

  return {
    top: [
      `M ${x1 - 60} ${y0 + 12}`,
      `C ${x1 - 38} ${y0 + 2} ${x1 - 14} ${y0 - 10} ${x1 + 6} ${y0 - 25}`,
      `C ${x1 + 8} ${y0 - 8} ${x1 + 4} ${y0 + 8} ${x1 - 4} ${y0 + 26}`,
      'Z',
    ].join(' '),
    bottom: [
      `M ${x0 + 50} ${y1 - 12}`,
      `C ${x0 + 30} ${y1 - 2} ${x0 + 8} ${y1 + 10} ${x0 - 13} ${y1 + 25}`,
      `C ${x0 - 9} ${y1 + 8} ${x0 - 3} ${y1 - 8} ${x0 + 6} ${y1 - 26}`,
      'Z',
    ].join(' '),
  }
}

const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value)
const clampSigned = (value: number) => (value < -1 ? -1 : value > 1 ? 1 : value)

/**
 * Raw analyser levels sit low for normal speech (mic frequency average ~0.2,
 * playback RMS ~0.3), which barely moved the orb. Gate the noise floor, then
 * lift with a compressive curve so quiet syllables still register and loud
 * ones reach full travel.
 */
const NOISE_FLOOR = 0.04
const shapeLevel = (value: number) => {
  const gated = clamp01((value - NOISE_FLOOR) / (1 - NOISE_FLOOR))
  return clamp01(Math.pow(gated, 0.6) * 1.3)
}

export function VoiceOrb({ state, getLevel, getBands, className }: VoiceOrbProps) {
  const bodyRef = useRef<SVGPathElement>(null)
  const plateRef = useRef<SVGPathElement>(null)
  const plateGroupRef = useRef<SVGGElement>(null)
  const faceRef = useRef<SVGPathElement>(null)
  const rootRef = useRef<SVGGElement>(null)
  const eyeRefs = useRef<Array<SVGRectElement | null>>([])
  const barRefs = useRef<Array<SVGRectElement | null>>([])

  const levelRef = useRef(getLevel)
  useEffect(() => {
    levelRef.current = getLevel
  }, [getLevel])
  const smoothRef = useRef(0)

  const bandsRef = useRef(getBands)
  useEffect(() => {
    bandsRef.current = getBands
  }, [getBands])
  const smoothBandsRef = useRef<number[]>(new Array(BAND_COUNT).fill(0))

  // Where the pointer is, -1..1 on each axis, and the eased value the frame
  // loop actually draws. The eyes and the whole mark lean toward it.
  const gazeTargetRef = useRef({ x: 0, y: 0 })
  const gazeRef = useRef({ x: 0, y: 0 })
  const pressTargetRef = useRef(0)
  const pressRef = useRef(0)

  const tails = tailPaths()
  const active = state === 'listening' || state === 'speaking'

  useEffect(() => {
    const release = () => {
      pressTargetRef.current = 0
    }
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
    return () => {
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
    }
  }, [])

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const paint = (energy: number, t: number, blink: number, bands: number[]) => {
      const breath = Math.sin(t * 1.1) * 0.5 + 0.5
      const float = Math.sin(t * 0.8) * 1.6
      const gaze = gazeRef.current
      const press = pressRef.current

      const scale = 1 + breath * 0.008 + energy * 0.055
      const scaleX = scale * (1 + press * 0.035)
      const scaleY = scale * (1 - press * 0.045)
      const tilt = Math.sin(t * 0.5) * 1.1 + Math.sin(t * 2.6) * energy * 0.4 + gaze.x * 2.2

      const amp = 0.03 + energy * 0.11
      const wobble = [
        1 + Math.sin(t * 1.6) * amp,
        1 + Math.sin(t * 1.6 + 1.6) * amp,
        1 + Math.sin(t * 1.6 + 3.1) * amp,
        1 + Math.sin(t * 1.6 + 4.7) * amp,
      ]
      const bulge = 1.1 + energy * 3.2 + Math.sin(t * 1.2) * 0.5

      const body = roundedSquare(CX, CY, BODY_W, BODY_H, BODY_R, wobble, bulge)
      bodyRef.current?.setAttribute('d', body)
      plateRef.current?.setAttribute('d', body)
      faceRef.current?.setAttribute(
        'd',
        roundedSquare(
          CX,
          CY + 2,
          FACE_W,
          FACE_H,
          FACE_R,
          wobble.map((value) => 1 + (value - 1) * 0.5),
          bulge * 0.4,
        ),
      )

      plateGroupRef.current?.setAttribute('transform', `translate(0 ${PLATE_OFFSET + energy * 3})`)

      rootRef.current?.setAttribute(
        'transform',
        `translate(${CX + gaze.x * 3} ${CY + float + gaze.y * 3}) scale(${scaleX} ${scaleY}) rotate(${tilt}) translate(${-CX} ${-CY})`,
      )

      const eyeHeight = EYE_H * (1 - blink * 0.92) * (1 + energy * 0.08)
      eyeRefs.current.forEach((eye, index) => {
        if (!eye) return
        eye.setAttribute('height', String(eyeHeight))
        eye.setAttribute('x', String(CX + EYE_X[index] - EYE_W / 2 + gaze.x * 4))
        eye.setAttribute('y', String(EYE_Y - eyeHeight / 2 + gaze.y * 3))
      })

      barRefs.current.forEach((bar, index) => {
        if (!bar) return
        const phase = Math.sin(t * 3.2 - index * 0.7) * 0.5 + 0.5
        const idle = state === 'idle' ? phase * 1.8 : 0
        const thinking = state === 'thinking' ? phase * 8 : 0
        // Mostly the bar's own band, with a little overall energy so a quiet
        // high band still breathes instead of freezing.
        const band = (bands[index] ?? energy) * 0.88 + energy * 0.12
        const audio = band * 26 * BAR_SHAPE[index] * (0.85 + phase * 0.3)
        const height = BAR_REST[index] + idle + thinking + audio
        bar.setAttribute('height', String(height))
        bar.setAttribute('y', String(BAR_BOTTOM - height))
      })
    }

    if (reduceMotion) {
      paint(0, 0, 0, SILENT_BANDS)
      return
    }

    let raf = 0
    let blinkAt = performance.now() + 2400
    let blinkStart = -1000

    const frame = (now: number) => {
      const t = now / 1000
      const raw = active ? shapeLevel(levelRef.current?.() ?? 0) : 0
      const smooth = smoothRef.current
      smoothRef.current = smooth + (raw - smooth) * (raw > smooth ? 0.5 : 0.1)

      const energy = state === 'thinking' ? 0.3 + Math.sin(t * 2.2) * 0.08 : smoothRef.current

      const rawBands = active ? bandsRef.current?.() : null
      const bands = smoothBandsRef.current
      if (rawBands && rawBands.length > 0) {
        // Raw band magnitudes sit in a narrow 0.6..0.95 window, so comparing
        // each band to the loudest one and expanding around the mean is what
        // makes the bars swing independently instead of all tracking volume.
        let peak = 0
        for (let index = 0; index < BAND_COUNT; index += 1) {
          peak = Math.max(peak, rawBands[index] ?? 0)
        }
        const safePeak = peak > 0.001 ? peak : 1
        let relativeSum = 0
        for (let index = 0; index < BAND_COUNT; index += 1) {
          relativeSum += (rawBands[index] ?? 0) / safePeak
        }
        const mean = relativeSum / BAND_COUNT
        const loudness = clamp01(energy * 1.7)
        for (let index = 0; index < BAND_COUNT; index += 1) {
          const relative = (rawBands[index] ?? 0) / safePeak
          const target = clamp01(0.5 + (relative - mean) * 2.2) * loudness
          const current = bands[index]
          bands[index] = current + (target - current) * (target > current ? 0.6 : 0.16)
        }
      } else {
        bands.fill(energy)
      }

      const gaze = gazeRef.current
      const gazeTarget = gazeTargetRef.current
      gaze.x += (gazeTarget.x - gaze.x) * 0.12
      gaze.y += (gazeTarget.y - gaze.y) * 0.12
      pressRef.current += (pressTargetRef.current - pressRef.current) * 0.22

      if (now > blinkAt) {
        blinkStart = now
        blinkAt = now + 3200 + Math.random() * 2800
      }
      const blinkPhase = (now - blinkStart) / 170
      const blink = blinkPhase >= 0 && blinkPhase <= 1 ? Math.sin(blinkPhase * Math.PI) : 0

      paint(energy, t, blink, bands)
      raf = requestAnimationFrame(frame)
    }

    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [state, active])

  const handlePointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    gazeTargetRef.current = {
      x: clampSigned(((event.clientX - rect.left) / rect.width) * 2 - 1),
      y: clampSigned(((event.clientY - rect.top) / rect.height) * 2 - 1),
    }
  }

  const handlePointerDown = () => {
    pressTargetRef.current = 1
  }

  const handlePointerUp = (event: ReactPointerEvent<SVGSVGElement>) => {
    pressTargetRef.current = 0
    // A lifted finger leaves no pointer to look at, so the gaze returns home.
    if (event.pointerType !== 'mouse') gazeTargetRef.current = { x: 0, y: 0 }
  }

  const handlePointerLeave = () => {
    pressTargetRef.current = 0
    gazeTargetRef.current = { x: 0, y: 0 }
  }

  return (
    <svg
      viewBox="0 0 240 240"
      role="presentation"
      aria-hidden="true"
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      className={cn('h-full w-full overflow-visible', state === 'error' && 'opacity-60 saturate-50', className)}
    >
      <g ref={rootRef}>
        <g ref={plateGroupRef} transform={`translate(0 ${PLATE_OFFSET})`}>
          <path d={tails.top} fill={PLATE_FILL} />
          <path d={tails.bottom} fill={PLATE_FILL} />
          <path ref={plateRef} fill={PLATE_FILL} />
        </g>

        <path d={tails.top} fill="var(--primary)" />
        <path d={tails.bottom} fill="var(--primary)" />
        <path ref={bodyRef} fill="var(--primary)" />

        <path ref={faceRef} fill="var(--card)" />

        {EYE_X.map((x, index) => (
          <rect
            key={x}
            ref={(node) => {
              eyeRefs.current[index] = node
            }}
            x={CX + x - EYE_W / 2}
            y={EYE_Y - EYE_H / 2}
            width={EYE_W}
            height={EYE_H}
            rx={EYE_W / 2}
            fill="var(--primary)"
          />
        ))}

        {BAR_X.map((x, index) => (
          <rect
            key={x}
            ref={(node) => {
              barRefs.current[index] = node
            }}
            x={CX + x - 3.5}
            y={BAR_BOTTOM - BAR_REST[index]}
            width="7"
            height={BAR_REST[index]}
            rx="3.5"
            fill="var(--primary)"
          />
        ))}

        <path
          d={roundedSquare(CX, CY, BODY_W, BODY_H, BODY_R, [1, 1, 1, 1], 0)}
          fill="none"
          stroke="var(--primary-foreground)"
          strokeOpacity="0.16"
          strokeWidth="1.5"
        />
      </g>
    </svg>
  )
}
