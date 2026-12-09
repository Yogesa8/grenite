import type { ReactNode } from 'react'
import { Draw } from '../animations/Draw'
import { SketchCircle } from '../illustrations/Sketches'

/** Hand-drawn empty state: an empty sample tile with a pencil loop around it. */
/** Use `as="h1"` when the empty state is the whole page, e.g. an unknown product. */
export function EmptyResults({ title, children, actions, as: Title = 'p' }: { title: string; children?: ReactNode; actions?: ReactNode; as?: 'p' | 'h1' }) {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-16 text-center" role="status">
      <Draw trigger="mount" className="relative h-36 w-48 text-ink">
        <svg viewBox="0 0 200 150" className="h-full w-full" aria-hidden>
          <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2}>
            <path d="M40 62l70-26 50 30-70 28z" />
            <path d="M40 62v12l50 32v-12M90 106l70-28v-12" />
            <path d="M70 60c10 2 18 8 26 6M112 52c4 6 12 8 20 8" strokeWidth={0.8} opacity={0.5} strokeDasharray="2 4" />
            <path d="M150 24l10-10M162 30l14-4M146 16l2-12" strokeWidth={0.9} />
          </g>
        </svg>
        <SketchCircle className="absolute -inset-x-4 -inset-y-2 h-[calc(100%+1rem)] w-[calc(100%+2rem)] text-terracotta" />
      </Draw>
      <Title className="mt-6 font-serif text-3xl">{title}</Title>
      {children && <div className="mt-3 text-graphite">{children}</div>}
      {actions && <div className="mt-6 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  )
}
