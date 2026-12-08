import type { FinishSlug } from '../../types'
import { cn } from '../../utils/format'

// A small drawn cross-section showing how each finish treats the stone surface.
const profiles: Record<FinishSlug, string> = {
  polished: 'M4 20h112',
  honed: 'M4 20c20-.6 40 .6 56 0s40-.6 56 0',
  leathered: 'M4 20c8-3 12 3 20 0s12-3 20 0 12 3 20 0 12-3 20 0 12 3 20 0 8-2 12 0',
  brushed: 'M4 20c6-2 10 2 16 0s10-2 16 0 10 2 16 0 10-2 16 0 10 2 16 0 10-2 16 0 10 2 16 0',
  flamed: 'M4 20l6-4 5 5 6-6 5 6 7-5 5 4 6-6 6 7 5-5 6 4 5-5 7 6 5-4 6 5 5-6 6 5 5-4 6 4 6-5',
  tumbled: 'M10 24c0-8 2-10 8-10h84c6 0 8 2 8 10',
  filled: 'M4 20h22c2 0 2 3 4 3h6c2 0 2-3 4-3h30c2 0 2 2 4 2h4c2 0 2-2 4-2h34',
  sandblasted: 'M4 20c3-1 5 1 8 0s5-1 8 0 5 1 8 0 5-1 8 0 5 1 8 0 5-1 8 0 5 1 8 0 5-1 8 0 5 1 8 0 5-1 8 0 5 1 8 0 5-1 8 0 5 1 8 0 5-1 8 0',
}

export function FinishProfile({ finish, className }: { finish: FinishSlug; className?: string }) {
  return (
    <svg viewBox="0 0 120 40" className={cn('h-10 w-full', className)} aria-hidden>
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d={profiles[finish]} strokeWidth={1.4} />
        <path d="M4 26v10h112V26" strokeWidth={0.9} opacity={0.5} />
        <path d="M14 30l6 6M30 30l6 6M46 30l6 6M62 30l6 6M78 30l6 6M94 30l6 6" strokeWidth={0.7} opacity={0.35} />
        {finish === 'polished' && <path d="M30 12l8-6M44 12l8-6" strokeWidth={0.9} opacity={0.6} />}
      </g>
    </svg>
  )
}
