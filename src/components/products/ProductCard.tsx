import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import type { Product } from '../../types'
import { availabilityLabels, colourBySlug, finishBySlug, materialNames } from '../../data/taxonomy'
import { StoneImg } from '../ui/Img'
import { Badge } from '../ui/Misc'
import { ShortlistButton } from '../ui/ShortlistButton'
import { cn } from '../../utils/format'

interface ProductCardProps {
  product: Product
  layout?: 'grid' | 'list'
  /** Show the close-up texture (square) instead of the 2:1 slab. */
  closeup?: boolean
  className?: string
  priority?: boolean
  sizes?: string
}

/** Stone product card: texture magnifies on hover, a pencil frame draws around it, arrow nudges. */
export function ProductCard({ product: p, layout = 'grid', closeup = false, className, priority, sizes }: ProductCardProps) {
  const href = `/products/${p.slug}`
  const image = closeup ? (
    <StoneImg large={p.images.closeup} small={p.images.closeupSmall} largeWidth={900} smallWidth={450} alt={`${p.name} close-up texture`} tone={p.tone} ratio="1/1" priority={priority} sizes={sizes ?? '(min-width: 1024px) 25vw, 50vw'} imgClassName="transition-transform duration-[1.4s] ease-[var(--ease-out)] group-hover:scale-[1.08]" />
  ) : (
    <StoneImg large={p.images.slab} small={p.images.slabSmall} largeWidth={1400} smallWidth={700} alt={`${p.name} full slab`} tone={p.tone} ratio="2/1" priority={priority} sizes={sizes ?? '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'} imgClassName="transition-transform duration-[1.4s] ease-[var(--ease-out)] group-hover:scale-[1.08]" />
  )

  if (layout === 'list') {
    return (
      <article className={cn('group relative grid grid-cols-[7.5rem_1fr] gap-4 border-b border-ink/10 py-5 sm:grid-cols-[14rem_1fr_auto] sm:gap-8', className)}>
        <Link to={href} className="relative block self-start" tabIndex={-1} aria-hidden>
          {image}
        </Link>
        <div className="min-w-0">
          <p className="eyebrow">{materialNames[p.material]}</p>
          <h3 className="mt-1 font-serif text-2xl leading-tight sm:text-3xl">
            <Link to={href} className="link-underline after:absolute after:inset-0 sm:after:hidden">
              {p.name}
            </Link>
          </h3>
          <p className="mt-2 line-clamp-2 text-sm text-ink/75">{p.summary}</p>
          <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-graphite">
            <div className="flex gap-1">
              <dt>Colour:</dt>
              <dd className="text-ink">{p.colours.map((c) => colourBySlug[c].name).join(', ')}</dd>
            </div>
            <div className="flex gap-1">
              <dt>Finish:</dt>
              <dd className="text-ink">{p.finishes.map((f) => finishBySlug[f].name).join(', ')}</dd>
            </div>
            <div className="flex gap-1">
              <dt>Origin:</dt>
              <dd className="text-ink">{p.origin}</dd>
            </div>
          </dl>
        </div>
        <div className="relative z-[1] col-span-2 flex items-center gap-3 sm:col-span-1 sm:flex-col sm:items-end sm:justify-between">
          <Badge tone={p.availability === 'in-stock' ? 'olive' : 'default'}>{availabilityLabels[p.availability]}</Badge>
          <div className="flex items-center gap-2">
            <ShortlistButton kind="product" slug={p.slug} name={p.name} />
            <Link to={href} className="inline-flex h-10 items-center gap-2 border border-ink/70 px-4 text-[0.7rem] font-semibold uppercase tracking-[0.16em] hover:bg-ink hover:text-ivory">
              View details <ArrowUpRight size={14} aria-hidden />
            </Link>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className={cn('group relative', className)}>
      <div className="relative">
        {/* Hand-drawn frame that draws itself on hover */}
        <svg className="pointer-events-none absolute -inset-2 z-[1] h-[calc(100%+1rem)] w-[calc(100%+1rem)] overflow-visible text-ink" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <path
            d="M1.6 2.4C30 1.2 70 2 98.2 1.4c.6 30 .2 66 .8 96.8-30 .8-66 .4-97.6.6C1 68 1.8 32 1.4 1.8"
            pathLength={1}
            className="fill-none stroke-current [stroke-dasharray:1_1] [stroke-dashoffset:1] transition-[stroke-dashoffset] duration-[900ms] ease-[var(--ease-out)] group-focus-within:[stroke-dashoffset:0] group-hover:[stroke-dashoffset:0]"
            strokeWidth={0.25}
          />
        </svg>
        <Link to={href} className="block" tabIndex={-1} aria-hidden>
          {image}
        </Link>
        <div className="absolute left-3 top-3 z-[2] flex flex-wrap gap-1.5">
          {p.isNew && <Badge tone="new">New</Badge>}
          {p.availability === 'limited' && <Badge>Limited</Badge>}
        </div>
        <div className="absolute right-3 top-3 z-[2]">
          <ShortlistButton kind="product" slug={p.slug} name={p.name} />
        </div>
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow !tracking-[0.18em]">
            {materialNames[p.material]} · {colourBySlug[p.primaryColour].name}
          </p>
          <h3 className="mt-1.5 font-serif text-[1.7rem] leading-[1.05]">
            <Link to={href} className="after:absolute after:inset-0 focus-visible:outline-none">
              {p.name}
            </Link>
          </h3>
          <p className="mt-1.5 text-sm text-graphite">{p.finishes.map((f) => finishBySlug[f].name).join(' · ')}</p>
        </div>
        <span className="mt-2 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/25 transition-all duration-500 group-hover:rotate-45 group-hover:border-ink group-hover:bg-ink group-hover:text-ivory" aria-hidden>
          <ArrowUpRight size={16} />
        </span>
      </div>
    </article>
  )
}
