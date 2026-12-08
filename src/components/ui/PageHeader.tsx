import type { ReactNode } from 'react'
import { Breadcrumbs, type Crumb } from './Breadcrumbs'
import { RevealText } from '../animations/RevealText'
import { Draw } from '../animations/Draw'
import { PencilUnderline } from '../illustrations/Sketches'
import { cn } from '../../utils/format'

interface PageHeaderProps {
  crumbs: Crumb[]
  eyebrow: string
  title: string[]
  italicLine?: number
  intro?: ReactNode
  note?: string
  aside?: ReactNode
  className?: string
}

/** Editorial page intro shared by inner pages: breadcrumbs, line-revealed serif title and a pencil underline. */
export function PageHeader({ crumbs, eyebrow, title, italicLine, intro, note, aside, className }: PageHeaderProps) {
  return (
    <header className={cn('bg-grid relative border-b border-ink/10 pb-12 pt-[calc(var(--header-h)+2.5rem)] sm:pb-16 lg:pt-[calc(var(--header-h)+4rem)]', className)}>
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <Breadcrumbs items={crumbs} />
          <p className="eyebrow mt-8">{eyebrow}</p>
          <RevealText as="h1" lines={title} italicLine={italicLine} trigger="mount" className="display-lg mt-4 text-ink" />
          <Draw trigger="mount" delay={0.5} className="mt-3 w-48 text-terracotta sm:w-64">
            <PencilUnderline className="h-3 w-full" />
          </Draw>
          {intro && <div className="lead mt-6 max-w-2xl">{intro}</div>}
        </div>
        <div className="lg:col-span-4">
          {note && <p className="hand mb-4 -rotate-2 text-2xl text-terracotta-ink">{note}</p>}
          {aside}
        </div>
      </div>
    </header>
  )
}
