import type { ReactNode } from 'react'
import { Info } from 'lucide-react'
import { cn } from '../../utils/format'
import { SketchArrow } from '../illustrations/Sketches'
import { Draw } from '../animations/Draw'

/** Small uppercase label with a pencil tick. */
export function Eyebrow({ children, className, inverted }: { children: ReactNode; className?: string; inverted?: boolean }) {
  return (
    <p className={cn('eyebrow flex items-center gap-3', inverted && '!text-sand', className)}>
      <span className={cn('h-px w-8', inverted ? 'bg-sand' : 'bg-ink/50')} aria-hidden />
      {children}
    </p>
  )
}

/** Handwritten annotation with an optional drawn arrow. Decorative unless `describe` is set. */
export function HandNote({
  children,
  className,
  arrow,
  arrowClassName,
  rotate = -3,
  describe = false,
  tone = 'terracotta',
}: {
  children: ReactNode
  className?: string
  arrow?: 'curve' | 'loop' | 'straight' | 'down'
  arrowClassName?: string
  rotate?: number
  describe?: boolean
  tone?: 'terracotta' | 'ink' | 'sand' | 'graphite'
}) {
  const color = { terracotta: 'text-terracotta-ink', ink: 'text-ink', sand: 'text-sand', graphite: 'text-graphite' }[tone]
  return (
    <span className={cn('hand pointer-events-none inline-flex select-none items-end gap-1 text-[1.35rem]', color, className)} style={{ transform: `rotate(${rotate}deg)` }} aria-hidden={!describe || undefined}>
      <span>{children}</span>
      {arrow && (
        <Draw as="span" className={cn('inline-block', arrowClassName)} duration={1}>
          <SketchArrow variant={arrow} className="h-10 w-20" />
        </Draw>
      )}
    </span>
  )
}

/** Clearly labels demonstration content (sample data, testimonials, inventory…). */
export function DemoNotice({ children, className, inverted }: { children: ReactNode; className?: string; inverted?: boolean }) {
  return (
    <p className={cn('flex items-start gap-2 text-xs leading-relaxed', inverted ? 'text-limestone/80' : 'text-graphite', className)}>
      <Info size={14} className="mt-0.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  )
}

export function Badge({ children, className, tone = 'default' }: { children: ReactNode; className?: string; tone?: 'default' | 'new' | 'dark' | 'olive' | 'warn' }) {
  const tones = {
    default: 'border-ink/25 bg-marble/90 text-ink',
    new: 'border-terracotta-ink/40 bg-[#f4e7dd] text-terracotta-ink',
    dark: 'border-transparent bg-ink text-ivory',
    olive: 'border-olive/40 bg-[#ecede4] text-olive-ink',
    warn: 'border-sand bg-limestone text-ink',
  }
  return <span className={cn('inline-flex items-center gap-1 border px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.14em]', tones[tone], className)}>{children}</span>
}

export function SectionHeading({
  eyebrow,
  title,
  children,
  className,
  inverted,
  id,
  align = 'left',
}: {
  eyebrow?: string
  title: ReactNode
  children?: ReactNode
  className?: string
  inverted?: boolean
  id?: string
  align?: 'left' | 'center'
}) {
  return (
    <div className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && (
        <Eyebrow inverted={inverted} className={align === 'center' ? 'justify-center' : undefined}>
          {eyebrow}
        </Eyebrow>
      )}
      <h2 id={id} className={cn('display-md mt-4', inverted ? 'text-ivory' : 'text-ink')}>
        {title}
      </h2>
      {children && <div className={cn('lead mt-5', inverted && '!text-limestone/85')}>{children}</div>}
    </div>
  )
}

export function Spinner({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn('h-4 w-4 animate-spin', className)} aria-hidden>
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity={0.25} strokeWidth={2} />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
    </svg>
  )
}

/** A scale of 1–5 drawn as pencil ticks. */
export function RatingTicks({ value, max = 5, label, className }: { value: number; max?: number; label: string; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1', className)} role="img" aria-label={`${label}: ${value} of ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <svg key={i} viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
          <path d="M2.5 13.5 13.6 2.4" stroke="currentColor" strokeWidth={i < value ? 2 : 1} strokeLinecap="round" opacity={i < value ? 1 : 0.25} />
        </svg>
      ))}
    </span>
  )
}
