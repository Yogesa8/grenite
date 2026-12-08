import type { SVGProps } from 'react'
import { cn } from '../../utils/format'

// Hand-drafted SVG vocabulary. Strokes use currentColor so they inherit ink/sand per section.
// Lines deliberately overshoot their corners, like an architect's construction lines.

type P = SVGProps<SVGSVGElement> & { className?: string }
const base = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

export function LogoMark({ className, ...rest }: P) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden {...rest}>
      <g {...base} strokeWidth={1.4}>
        <path d="M7.5 15.2 24.3 6.8l16.4 8.1-.2 18.9-16.5 8.4-16.6-8.6z" />
        <path d="M7.7 15.4 24 23.9l16.6-8.8" />
        <path d="M24 24.1v18" />
        <path d="M11 20.5c3.2 1.3 4.6 4.2 8.1 5.4M27.4 33.6c2.6-2.4 5.9-2.9 9.4-6.3" strokeWidth={1} />
        <path d="M14.2 11.8 30.9 20" strokeWidth={0.7} opacity={0.55} />
      </g>
    </svg>
  )
}

export function Logo({ className, name = 'TerraStone', inverted = false }: { className?: string; name?: string; inverted?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', inverted ? 'text-limestone' : 'text-ink', className)}>
      <LogoMark className="h-8 w-8 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="font-serif text-[1.55rem] font-medium tracking-[-0.01em]">{name}</span>
        <span className="mt-0.5 text-[0.55rem] font-semibold uppercase tracking-[0.34em] opacity-70">Natural stone</span>
      </span>
    </span>
  )
}

export function SketchArrow({ className, variant = 'curve', ...rest }: P & { variant?: 'curve' | 'loop' | 'straight' | 'down' }) {
  const paths: Record<string, { d: string; head: string; vb: string }> = {
    curve: { vb: '0 0 120 60', d: 'M4 50C24 18 62 8 108 20', head: 'M96 11.5l12.4 8.6-13.4 5.7' },
    loop: { vb: '0 0 140 80', d: 'M6 66c20-6 34-22 28-36-5-12-21-6-15 7 8 17 42 26 110 6', head: 'M116 34.6l13.6 8.4-14.8 5.1' },
    straight: { vb: '0 0 120 24', d: 'M3 13.5c30-1.6 70-2.4 110-1.5', head: 'M103 5.5l10.5 6.4-10.8 6' },
    down: { vb: '0 0 60 120', d: 'M30 4c-6 30 8 62 0 104', head: 'M21 97l9 12 8.6-12.6' },
  }
  const p = paths[variant]
  return (
    <svg viewBox={p.vb} className={className} aria-hidden {...rest}>
      <g {...base} strokeWidth={1.3}>
        <path d={p.d} />
        <path d={p.head} />
      </g>
    </svg>
  )
}

export function SketchCircle({ className, ...rest }: P) {
  return (
    <svg viewBox="0 0 200 100" preserveAspectRatio="none" className={className} aria-hidden {...rest}>
      <path {...base} strokeWidth={1.2} vectorEffect="non-scaling-stroke" d="M112 6C58 2 9 16 6 46c-3 31 52 48 104 47 50-1 88-18 84-46C190 18 140 4 86 9" />
    </svg>
  )
}

export function PencilUnderline({ className, ...rest }: P) {
  return (
    <svg viewBox="0 0 300 14" preserveAspectRatio="none" className={className} aria-hidden {...rest}>
      <g {...base} vectorEffect="non-scaling-stroke">
        <path strokeWidth={1.6} d="M3 9.5C60 5.8 128 7.4 180 6.2s82-1.8 116 .6" />
        <path strokeWidth={0.9} opacity={0.6} d="M40 12c50-2.4 120-3.4 210-2.2" />
      </g>
    </svg>
  )
}

/** Architectural dimension line with end ticks. Put the label in children via the `label` prop. */
export function MeasureLine({ label, className, vertical = false }: { label: string; className?: string; vertical?: boolean }) {
  return (
    <div className={cn('pointer-events-none flex items-center gap-2 text-graphite', vertical ? 'h-full flex-col' : 'w-full', className)} aria-hidden>
      <svg viewBox={vertical ? '0 0 12 100' : '0 0 100 12'} preserveAspectRatio="none" className={vertical ? 'w-3 flex-1' : 'h-3 flex-1'}>
        <g {...base} strokeWidth={1} vectorEffect="non-scaling-stroke">
          {vertical ? (
            <>
              <path d="M6 0v100" vectorEffect="non-scaling-stroke" />
              <path d="M1 1.5 11 .5M1 99.5l10-1" vectorEffect="non-scaling-stroke" />
            </>
          ) : (
            <>
              <path d="M0 6h100" vectorEffect="non-scaling-stroke" />
              <path d="M1 1l-1 10M99 .5l1 10.5" vectorEffect="non-scaling-stroke" />
            </>
          )}
        </g>
      </svg>
      <span className={cn('hand whitespace-nowrap text-lg', vertical && '[writing-mode:vertical-rl] rotate-180')}>{label}</span>
      <svg viewBox={vertical ? '0 0 12 100' : '0 0 100 12'} preserveAspectRatio="none" className={vertical ? 'w-3 flex-1' : 'h-3 flex-1'}>
        <g {...base} strokeWidth={1}>
          {vertical ? <path d="M6 0v100" vectorEffect="non-scaling-stroke" /> : <path d="M0 6h100" vectorEffect="non-scaling-stroke" />}
        </g>
      </svg>
    </div>
  )
}

/** One-point perspective studio room that frames the hero slab. Back wall opening = 38%–62% × 24%–70%. */
export function RoomSketch({ className, ...rest }: P) {
  return (
    <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden {...rest}>
      <g {...base} strokeWidth={1.15} vectorEffect="non-scaling-stroke">
        {/* back wall with overshooting construction lines */}
        <path d="M432 186 L772 184" />
        <path d="M418 188 L786 186" opacity={0.35} />
        <path d="M434 182 L432 594" />
        <path d="M770 180 L772 598" />
        <path d="M428 590 L780 592" />
        {/* perspective edges toward the corners */}
        <path d="M434 188 L96 -18" />
        <path d="M770 186 L1110 -16" />
        <path d="M432 590 L60 846" />
        <path d="M772 594 L1150 850" />
        {/* floor boards converging to vanishing point (600, 386) */}
        <path d="M512 592 L380 850" opacity={0.6} />
        <path d="M600 594 L600 850" opacity={0.6} />
        <path d="M688 594 L820 850" opacity={0.6} />
        <path d="M300 680 L902 680" opacity={0.45} />
        <path d="M186 760 L1016 760" opacity={0.45} />
        {/* ceiling coffers */}
        <path d="M352 136 L850 136" opacity={0.4} />
        <path d="M240 66 L962 66" opacity={0.4} />
        {/* left window */}
        <path d="M168 210 L330 290 L330 520 L168 586 Z" />
        <path d="M250 250 L250 552" opacity={0.6} />
        <path d="M168 400 L330 405" opacity={0.6} />
        {/* right plinth & bench */}
        <path d="M842 520 L1024 548 L1024 640 L842 600 Z" />
        <path d="M842 520 L888 506 L1060 528 L1024 548" />
        <path d="M1060 528 L1060 618 L1024 640" />
        {/* pendant */}
        <path d="M600 0 L600 120" strokeWidth={0.9} />
        <path d="M574 120 Q600 98 626 120 Z" />
        {/* vanishing point mark */}
        <circle cx="600" cy="386" r="3.2" opacity={0.6} />
        <path d="M586 386h28M600 372v28" strokeWidth={0.8} opacity={0.5} />
        {/* horizon */}
        <path d="M20 386 L420 386 M786 386 L1180 386" strokeDasharray="2 7" opacity={0.45} />
      </g>
    </svg>
  )
}

export function StoneBlockSketch({ className, ...rest }: P) {
  return (
    <svg viewBox="0 0 220 170" className={className} aria-hidden {...rest}>
      <g {...base} strokeWidth={1.2}>
        <path d="M24 58 112 22l86 30-2 78-86 34-88-36z" />
        <path d="M23 58l88 38 87-44" />
        <path d="M111 96l-1 68" />
        {/* saw cut lines */}
        <path d="M40 66l-1 72M58 74l-1 72M76 82l-1 72M94 89v72" opacity={0.5} strokeDasharray="3 4" />
        <path d="M130 96c10-8 24-6 36-18M142 120c14-6 26-14 40-28" strokeWidth={0.9} opacity={0.7} />
      </g>
    </svg>
  )
}

export function StrataSketch({ className, ...rest }: P) {
  return (
    <svg viewBox="0 0 220 170" className={className} aria-hidden {...rest}>
      <g {...base} strokeWidth={1.1}>
        <path d="M8 40c40-10 70 8 104-2s72-12 102 0" />
        <path d="M8 72c36-8 62 10 100 0s76-16 106-4" />
        <path d="M8 104c44-14 74 6 110-6 30-10 66-6 96 4" />
        <path d="M8 136c30-6 70 4 104-4s72-8 102 2" />
        <path d="M60 30c8 30-6 60 4 96M150 34c-10 26 8 58-2 92" opacity={0.5} strokeDasharray="2 5" />
        <path d="M100 150l6-14 6 14M106 136v-24" strokeWidth={0.9} />
      </g>
    </svg>
  )
}

export function QuarrySketch({ className, ...rest }: P) {
  return (
    <svg viewBox="0 0 220 170" className={className} aria-hidden {...rest}>
      <g {...base} strokeWidth={1.1}>
        <path d="M6 150h208" />
        <path d="M20 150V96h40V64h50V34h60v38h34v78" />
        <path d="M60 96h50v54M110 64h60v86" opacity={0.6} />
        <path d="M130 34l-18-22 64-2 18 24" opacity={0.6} />
        <path d="M74 120h22v18H74zM150 104h30v20h-30z" />
        <path d="M30 40c10-8 22-8 30 0" opacity={0.5} />
      </g>
    </svg>
  )
}

export function SlabsSketch({ className, ...rest }: P) {
  return (
    <svg viewBox="0 0 220 170" className={className} aria-hidden {...rest}>
      <g {...base} strokeWidth={1.1}>
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${40 + i * 26} ${30 + i * 4}l60 -10v120l-60 10z`} />
        ))}
        <path d="M30 160h170" />
        <path d="M54 60c10 14 6 30 18 46" strokeWidth={0.9} opacity={0.6} />
      </g>
    </svg>
  )
}

export function FinishSketch({ className, ...rest }: P) {
  return (
    <svg viewBox="0 0 220 170" className={className} aria-hidden {...rest}>
      <g {...base} strokeWidth={1.1}>
        <path d="M16 130l94-34 96 30-94 36z" />
        <path d="M16 130v10l96 34 94-38v-10" />
        <ellipse cx="112" cy="92" rx="30" ry="10" />
        <path d="M82 92v-22h60v22M100 70V30h24v40" />
        <path d="M60 120c20 6 40 8 60 4M130 136c18-2 34-8 48-14" opacity={0.5} strokeDasharray="3 4" />
      </g>
    </svg>
  )
}

export function RoomMiniSketch({ className, ...rest }: P) {
  return (
    <svg viewBox="0 0 220 170" className={className} aria-hidden {...rest}>
      <g {...base} strokeWidth={1.1}>
        <path d="M70 40h80v80H70z" />
        <path d="M70 40 20 10M150 40l50-30M70 120l-50 40M150 120l50 40" />
        <path d="M86 120l-18 40M110 120v40M134 120l18 40" opacity={0.5} />
        <path d="M84 96h52v24H84z" />
        <path d="M80 96h60" />
      </g>
    </svg>
  )
}

export function ElevationSketch({ className, ...rest }: P) {
  return (
    <svg viewBox="0 0 600 220" className={className} aria-hidden {...rest}>
      <g {...base} strokeWidth={1}>
        <path d="M10 200h580" />
        <path d="M40 200V90h150v110M190 200V40h220v160M410 200V110h150v90" />
        <path d="M40 90l75-40 75 40M410 110l75-36 75 36" />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${214 + i * 50} 64h28v44h-28z`} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <path key={`b${i}`} d={`M${214 + i * 50} 126h28v44h-28z`} />
        ))}
        <path d="M70 120h30v40H70zM130 120h30v40h-30zM440 136h30v40h-30zM500 136h30v40h-30z" />
        <path d="M280 200v-24h40v24" />
        <path d="M10 214h580M10 208v12M590 208v12" strokeWidth={0.7} opacity={0.6} />
      </g>
    </svg>
  )
}

export function OrganicDivider({ className, ...rest }: P) {
  return (
    <svg viewBox="0 0 1440 40" preserveAspectRatio="none" className={cn('block w-full', className)} aria-hidden {...rest}>
      <g {...base} vectorEffect="non-scaling-stroke">
        <path strokeWidth={1.2} vectorEffect="non-scaling-stroke" d="M0 22C160 14 300 28 470 20s340-14 520-4 300 12 450 2" />
        <path strokeWidth={0.7} opacity={0.5} vectorEffect="non-scaling-stroke" d="M120 30c200-6 400 4 640-2s420-6 560 0" />
      </g>
    </svg>
  )
}

export function SampleTileSketch({ className, ...rest }: P) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden {...rest}>
      <g {...base} strokeWidth={1.1}>
        <path d="M14 30l60-18 34 26-60 20z" />
        <path d="M14 30v10l34 28v-10M48 68l60-20v-10" />
        <path d="M30 34c10 4 18 2 26 10M60 26c6 8 16 10 24 10" strokeWidth={0.8} opacity={0.6} />
      </g>
    </svg>
  )
}

export function PencilSketch({ className, ...rest }: P) {
  return (
    <svg viewBox="0 0 200 40" className={className} aria-hidden {...rest}>
      <g {...base} strokeWidth={1.1}>
        <path d="M10 26l150-14 14 4-12 8-150 14z" />
        <path d="M160 12l2 12M174 16l20 2-20 6" />
        <path d="M10 26l2 12" />
        <path d="M30 24l2 12" opacity={0.5} />
      </g>
    </svg>
  )
}

export function CompassMark({ className, ...rest }: P) {
  return (
    <svg viewBox="0 0 60 60" className={className} aria-hidden {...rest}>
      <g {...base} strokeWidth={1}>
        <circle cx="30" cy="30" r="22" />
        <path d="M30 4v52M4 30h52" opacity={0.4} />
        <path d="M30 10l6 20-6 20-6-20z" />
        <text x="27" y="8" fontSize="7" fill="currentColor" stroke="none" fontFamily="var(--font-sans)">N</text>
      </g>
    </svg>
  )
}

/** Small hand-drawn illustrations used by the "Why choose us" section. */
export function ReasonIcon({ index, className }: { index: number; className?: string }) {
  const icons = [
    <path key="0" d="M10 40l20-28 20 28zM18 40l12-16 12 16M8 46h44" />, // selection — mountain
    <path key="1" d="M12 14h36v32H12zM12 22h36M22 14v32M18 30l6 6 12-12" />, // quality — checked sheet
    <path key="2" d="M10 44l40-12M10 36l40-12M10 28l40-12M10 20l40-12" />, // finishes — layered strokes
    <path key="3" d="M8 30c8-14 18-14 24 0s16 14 22 0M8 40c8-10 18-10 24 0s16 10 22 0" />, // patterns — veins
    <path key="4" d="M12 46V14l28 0v20H24zM40 14l8 8M18 22h14M18 28h10" />, // assistance — drawing
    <path key="5" d="M30 8v8M30 44v8M8 30h8M44 30h8M14 14l6 6M40 40l6 6M14 46l6-6M40 20l6-6M30 22a8 8 0 1 0 .1 0" />, // custom — compass
  ]
  return (
    <svg viewBox="0 0 60 60" className={className} aria-hidden>
      <g {...base} strokeWidth={1.2}>
        {icons[index % icons.length]}
      </g>
    </svg>
  )
}

export function NotFoundSketch({ className, ...rest }: P) {
  return (
    <svg viewBox="0 0 520 260" className={className} aria-hidden {...rest}>
      <g {...base} strokeWidth={1.3}>
        {/* a broken slab */}
        <path d="M40 200l120-70 120 40-6 34-114 64-120-38z" />
        <path d="M160 130l-6 38-114 34M154 168l120 36" />
        <path d="M300 150l84-52 100 30-8 30-82 54-94-28z" />
        <path d="M384 98l-4 34-80 48M380 132l96 26" />
        <path d="M282 172l10-8 8 10-6 8" opacity={0.7} />
        <path d="M70 180c20-10 42-6 62-18M330 140c24 2 40-10 66-6" strokeWidth={0.9} opacity={0.6} />
        <path d="M282 178c-8 18 6 26-2 44" strokeDasharray="3 5" />
      </g>
    </svg>
  )
}
