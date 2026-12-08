import { Link } from 'react-router-dom'
import { BookOpen, MessageSquareText, ScanSearch } from 'lucide-react'
import type { Slab } from '../../types'
import { productBySlug } from '../../data/products'
import { collectionBySlug, finishBySlug, materialNames, slabStatusLabels } from '../../data/taxonomy'
import { useEnquiry } from '../../context/EnquiryContext'
import { Img } from '../ui/Img'
import { Badge } from '../ui/Misc'
import { ShortlistButton } from '../ui/ShortlistButton'
import { cn, formatDimensions } from '../../utils/format'

export function slabEnquiryItem(s: Slab) {
  const p = productBySlug.get(s.productSlug)
  return {
    kind: 'slab' as const,
    slug: s.slug,
    name: `Slab ${s.id} — ${p?.name ?? ''}`,
    finish: s.finish,
    thicknessMm: s.thicknessMm,
  }
}

export const statusTone = (s: Slab['status']) => (s === 'available' ? 'olive' : s === 'reserved' ? 'warn' : 'default') as 'olive' | 'warn' | 'default'

interface SlabCardProps {
  slab: Slab
  /** Opens the interactive slab explorer (zoom, loupe, bookmatch modes). */
  onExplore: () => void
  onPreviewPair?: () => void
  className?: string
}

export function SlabCard({ slab: s, onExplore, onPreviewPair, className }: SlabCardProps) {
  const p = productBySlug.get(s.productSlug)
  const { openEnquiry } = useEnquiry()
  if (!p) return null
  return (
    <article className={cn('group relative flex flex-col', className)}>
      <div className="relative bg-limestone/60 p-3 sm:p-4">
        <Link to={`/slabs/${s.slug}`} className="block" aria-label={`Slab ${s.id}, ${p.name}`}>
          <Img
            src={s.imageSmall}
            srcSet={`${s.imageSmall} 700w, ${s.image} 1400w`}
            sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 92vw"
            alt={`Slab ${s.id}: ${p.name}, ${formatDimensions(s.lengthMm, s.heightMm)}`}
            tone={p.tone}
            ratio={`${s.lengthMm}/${s.heightMm}`}
            className="shadow-[0_18px_30px_-22px_rgba(40,40,36,0.7)]"
            imgClassName="transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-[1.04]"
          />
        </Link>
        <span className="pointer-events-none absolute bottom-1 left-4 font-mono text-[0.6rem] tracking-wider text-graphite" aria-hidden>
          {s.lengthMm} × {s.heightMm}
        </span>
        <div className="absolute right-5 top-5 flex gap-1.5 sm:right-6 sm:top-6">
          <button
            type="button"
            onClick={onExplore}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 bg-marble/85 backdrop-blur-sm hover:border-ink"
            aria-label={`Explore slab ${s.id}: zoom into veins and bookmatch`}
          >
            <ScanSearch size={16} aria-hidden />
          </button>
          <ShortlistButton kind="slab" slug={s.slug} name={`Slab ${s.id}`} finish={s.finish} thicknessMm={s.thicknessMm} />
        </div>
      </div>
      <div className="mt-4 flex flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <p className="font-mono text-xs tracking-wider text-terracotta-ink">{s.id}</p>
          <Badge tone={statusTone(s.status)}>{slabStatusLabels[s.status]}</Badge>
          {s.bookmatched && (
            <Badge tone="dark">
              <BookOpen size={11} aria-hidden /> Bookmatched
            </Badge>
          )}
        </div>
        <h3 className="mt-1 font-serif text-[1.65rem] leading-tight">
          <Link to={`/slabs/${s.slug}`} className="link-underline">
            {p.name}
          </Link>
        </h3>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
          <dt className="text-graphite">Material</dt>
          <dd>{materialNames[p.material]}</dd>
          <dt className="text-graphite">Dimensions</dt>
          <dd>{formatDimensions(s.lengthMm, s.heightMm)}</dd>
          <dt className="text-graphite">Thickness</dt>
          <dd>{s.thicknessMm} mm</dd>
          <dt className="text-graphite">Finish</dt>
          <dd>{finishBySlug[s.finish].name}</dd>
          <dt className="text-graphite">Collection</dt>
          <dd>{collectionBySlug[s.collection].name}</dd>
        </dl>
        <div className="mt-5 flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() =>
              openEnquiry({
                requestType: 'slab',
                items: [slabEnquiryItem(s)],
                material: materialNames[p.material],
                finish: finishBySlug[s.finish].name,
              })
            }
            className="inline-flex h-10 items-center gap-2 bg-ink px-4 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-charcoal"
          >
            <MessageSquareText size={14} aria-hidden /> Slab enquiry
          </button>
          <button type="button" onClick={onExplore} className="inline-flex h-10 items-center gap-2 border border-ink/50 px-4 text-[0.68rem] font-semibold uppercase tracking-[0.16em] hover:border-ink">
            <ScanSearch size={14} aria-hidden /> Explore
          </button>
          {onPreviewPair && (
            <button
              type="button"
              onClick={onPreviewPair}
              className="inline-flex h-10 items-center gap-2 border border-ink/50 px-4 text-[0.68rem] font-semibold uppercase tracking-[0.16em] hover:border-ink"
            >
              <BookOpen size={14} aria-hidden /> Preview pair
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
