import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { MoveHorizontal } from 'lucide-react'
import { cn } from '../../utils/format'

interface BeforeAfterProps {
  before: ReactNode
  after: ReactNode
  beforeLabel: string
  afterLabel: string
  /** Controlled position 0–100 (percentage of the "before" layer revealed from the left). */
  value?: number
  defaultValue?: number
  onValueChange?: (v: number) => void
  className?: string
  /** CSS aspect-ratio of the frame, e.g. "16/10" */
  aspect?: string
  label?: string
}

const clamp = (v: number) => Math.min(100, Math.max(0, v))

/**
 * Draggable before/after comparison. Works with mouse, touch (horizontal drags only, so vertical
 * page scrolling still works) and keyboard (arrows, Page Up/Down, Home/End) via an ARIA slider.
 */
export function BeforeAfter({ before, after, beforeLabel, afterLabel, value, defaultValue = 50, onValueChange, className, aspect = '16/10', label = 'Comparison slider' }: BeforeAfterProps) {
  const [inner, setInner] = useState(defaultValue)
  const pos = value ?? inner
  const ref = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  const set = useCallback(
    (v: number) => {
      const next = clamp(v)
      if (value === undefined) setInner(next)
      onValueChange?.(next)
    },
    [value, onValueChange],
  )

  const fromEvent = (e: PointerEvent) => {
    const r = ref.current?.getBoundingClientRect()
    if (!r) return
    set(((e.clientX - r.left) / r.width) * 100)
  }

  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2
    const map: Record<string, number> = { ArrowLeft: pos - step, ArrowDown: pos - step, ArrowRight: pos + step, ArrowUp: pos + step, PageDown: pos - 20, PageUp: pos + 20, Home: 0, End: 100 }
    if (e.key in map) {
      e.preventDefault()
      set(map[e.key])
    }
  }

  return (
    <div
      ref={ref}
      className={cn('relative select-none overflow-hidden bg-limestone', className)}
      style={{ aspectRatio: aspect, touchAction: 'pan-y' }}
      onPointerDown={(e) => {
        dragging.current = true
        ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
        fromEvent(e)
      }}
      onPointerMove={(e) => dragging.current && fromEvent(e)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      <div className="absolute inset-0">{after}</div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} aria-hidden={pos < 1}>
        {before}
      </div>
      <span className="pointer-events-none absolute left-3 top-3 bg-ivory/90 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-ink" style={{ opacity: pos > 12 ? 1 : 0 }}>
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute right-3 top-3 bg-ink/85 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-ivory" style={{ opacity: pos < 88 ? 1 : 0 }}>
        {afterLabel}
      </span>
      <div className="pointer-events-none absolute inset-y-0 w-px bg-ivory shadow-[0_0_0_1px_rgba(40,40,36,0.25)]" style={{ left: `${pos}%` }} aria-hidden />
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        aria-valuetext={`${Math.round(pos)}% ${beforeLabel.toLowerCase()}, ${100 - Math.round(pos)}% ${afterLabel.toLowerCase()}`}
        onKeyDown={onKey}
        className="absolute top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border border-ink/30 bg-ivory text-ink shadow-lg transition-transform hover:scale-105"
        // Keep the 56px handle fully inside the frame at 0 and 100 while the divider line goes edge to edge.
        style={{ left: `clamp(1.75rem, ${pos}%, calc(100% - 1.75rem))` }}
      >
        <MoveHorizontal size={20} strokeWidth={1.5} aria-hidden />
      </div>
    </div>
  )
}
