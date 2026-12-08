import { Link } from 'react-router-dom'
import { ArrowUpRight, Expand } from 'lucide-react'
import type { Project } from '../../types'
import { productBySlug } from '../../data/products'
import { projectCategoryNames } from '../../data/taxonomy'
import { Photo } from '../ui/Img'
import { cn } from '../../utils/format'

const ratios = { portrait: '4/5', landscape: '4/3', square: '1/1' } as const

interface ProjectTileProps {
  project: Project
  className?: string
  /** Opens the full-screen viewer for the cover image. */
  onView?: () => void
  ratio?: string
  sizes?: string
}

/** Editorial project tile: masked image with slow zoom, category, location and materials used. */
export function ProjectTile({ project: p, className, onView, ratio, sizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw' }: ProjectTileProps) {
  const materials = p.materials.map((s) => productBySlug.get(s)?.name).filter(Boolean) as string[]
  return (
    <article className={cn('group relative', className)}>
      <div className="relative overflow-hidden">
        <Link to={`/projects/${p.slug}`} tabIndex={-1} aria-hidden className="block">
          <Photo photoKey={p.cover} ratio={ratio ?? ratios[p.orientation]} sizes={sizes} imgClassName="transition-transform duration-[1.6s] ease-[var(--ease-out)] group-hover:scale-[1.06]" />
        </Link>
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/45 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" aria-hidden />
        {onView && (
          <button
            type="button"
            onClick={onView}
            className="absolute right-3 top-3 z-[2] inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 bg-marble/85 text-ink opacity-100 backdrop-blur-sm transition-opacity hover:border-ink sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            aria-label={`View ${p.title} full screen`}
          >
            <Expand size={16} aria-hidden />
          </button>
        )}
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow !tracking-[0.16em]">{p.categories.map((c) => projectCategoryNames[c]).join(' · ')}</p>
          <h3 className="mt-1.5 font-serif text-[1.65rem] leading-[1.05]">
            <Link to={`/projects/${p.slug}`} className="link-underline">
              {p.title}
            </Link>
          </h3>
          <p className="mt-1 text-sm text-graphite">{p.location}</p>
          {materials.length > 0 && <p className="hand mt-2 text-lg text-terracotta-ink">{materials.join(' + ')}</p>}
        </div>
        <Link
          to={`/projects/${p.slug}`}
          className="mt-2 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/25 transition-all duration-500 group-hover:rotate-45 group-hover:border-ink group-hover:bg-ink group-hover:text-ivory"
          aria-label={`View project ${p.title}`}
        >
          <ArrowUpRight size={16} aria-hidden />
        </Link>
      </div>
    </article>
  )
}
