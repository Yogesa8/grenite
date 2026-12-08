import { Link } from 'react-router-dom'
import type { Slab } from '../../types'
import { productBySlug } from '../../data/products'
import { Img } from '../ui/Img'
import { MeasureLine } from '../illustrations/Sketches'
import { cn, formatDimensions } from '../../utils/format'

/**
 * Two consecutive slabs opened like a book: the second file is already the mirror image of the first,
 * so placing them side by side forms a symmetrical composition around the centre seam.
 */
export function BookmatchPreview({ a, b, className, linkSlabs = true }: { a: Slab; b: Slab; className?: string; linkSlabs?: boolean }) {
  const [left, right] = a.mirrored ? [b, a] : [a, b]
  const product = productBySlug.get(left.productSlug)
  const ratio = `${left.lengthMm * 2}/${left.heightMm}`
  return (
    <figure className={cn('relative', className)}>
      <div className="relative grid grid-cols-2 shadow-[0_30px_60px_-40px_rgba(40,40,36,0.6)]" style={{ aspectRatio: ratio }}>
        {[left, right].map((s) => {
          const img = (
            <Img
              src={s.imageSmall}
              srcSet={`${s.imageSmall} 700w, ${s.image} 1400w`}
              sizes="(min-width: 1024px) 40vw, 50vw"
              alt={`Slab ${s.id}${s.mirrored ? ' (mirrored half)' : ''}`}
              tone={product?.tone}
              className="h-full"
            />
          )
          return linkSlabs ? (
            <Link key={s.slug} to={`/slabs/${s.slug}`} className="relative block h-full focus-visible:z-[1]" aria-label={`Open slab ${s.id}`}>
              {img}
            </Link>
          ) : (
            <div key={s.slug} className="h-full">
              {img}
            </div>
          )
        })}
        <span className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-ivory/70" aria-hidden />
        <span className="hand pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap text-xl text-terracotta-ink" aria-hidden>
          seam · mirror axis
        </span>
      </div>
      <div className="mt-3">
        <MeasureLine label={`${formatDimensions(left.lengthMm * 2, left.heightMm)} combined`} />
      </div>
      <figcaption className="mt-2 text-sm text-graphite">
        Bookmatched pair {left.id} + {right.id}
        {product ? ` — ${product.name}` : ''}. Illustrative rendering; seam position and veining depend on the actual slabs.
      </figcaption>
    </figure>
  )
}
