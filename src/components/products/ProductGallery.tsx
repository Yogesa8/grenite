import { useState, type MouseEvent } from 'react'
import { Maximize2 } from 'lucide-react'
import type { Product } from '../../types'
import { photos } from '../../data/photos'
import { useMotion } from '../../context/MotionContext'
import { Img } from '../ui/Img'
import { Lightbox, type LightboxImage } from '../ui/Lightbox'
import { cn } from '../../utils/format'

interface GalleryItem extends LightboxImage {
  kind: 'slab' | 'closeup' | 'application'
  label: string
  thumb: string
  tone: string
  ratio: string
}

export function buildGallery(p: Product): GalleryItem[] {
  const items: GalleryItem[] = [
    { kind: 'slab', label: 'Full slab', src: p.images.slab, srcSet: `${p.images.slabSmall} 700w, ${p.images.slab} 1400w`, thumb: p.images.slabSmall, alt: `${p.name} — full slab rendering`, caption: `${p.name} · full slab (illustrative rendering)`, tone: p.tone, ratio: '2/1' },
    { kind: 'closeup', label: 'Close-up texture', src: p.images.closeup, srcSet: `${p.images.closeupSmall} 450w, ${p.images.closeup} 900w`, thumb: p.images.closeupSmall, alt: `${p.name} — close-up of the surface texture`, caption: `${p.name} · close-up texture`, tone: p.tone, ratio: '1/1' },
  ]
  for (const key of p.applicationPhotos) {
    const ph = photos[key]
    if (!ph) continue
    items.push({
      kind: 'application',
      label: 'Application',
      src: `${ph.base}-1920.webp`,
      srcSet: ph.sizes.map((w) => `${ph.base}-${w}.webp ${w}w`).join(', '),
      thumb: `${ph.base}-640.webp`,
      alt: ph.alt,
      caption: `Application inspiration — ${ph.alt}. The photographed stone may differ from ${p.name}.`,
      tone: ph.tone,
      ratio: `${ph.width}/${ph.height}`,
    })
  }
  return items
}

/** Product gallery: main stage with hover magnifier (desktop), thumbnails, and a full-screen lightbox. */
export function ProductGallery({ product }: { product: Product }) {
  const items = buildGallery(product)
  const [index, setIndex] = useState(0)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [lens, setLens] = useState<{ x: number; y: number } | null>(null)
  const { finePointer, reducedMotion } = useMotion()
  const current = items[index]
  const zoomable = finePointer && !reducedMotion

  const onMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (!zoomable) return
    const r = e.currentTarget.getBoundingClientRect()
    setLens({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 })
  }

  return (
    <div>
      <div className="relative">
        <button
          type="button"
          onClick={() => setLightbox(index)}
          onMouseMove={onMove}
          onMouseLeave={() => setLens(null)}
          className={cn('group relative block w-full overflow-hidden bg-limestone', zoomable ? 'cursor-zoom-in' : 'cursor-pointer')}
          style={{ aspectRatio: current.kind === 'slab' ? '2/1' : '4/3' }}
          aria-label={`Open ${current.label.toLowerCase()} full screen`}
        >
          <Img
            key={current.src}
            src={current.src}
            srcSet={current.srcSet}
            sizes="(min-width: 1024px) 60vw, 100vw"
            alt={current.alt}
            tone={current.tone}
            priority={index === 0}
            className="absolute inset-0 h-full w-full"
            imgClassName="object-cover"
          />
          {lens && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-no-repeat"
              style={{ backgroundImage: `url(${current.src})`, backgroundSize: '260%', backgroundPosition: `${lens.x}% ${lens.y}%` }}
            />
          )}
          <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-ivory/90 px-2.5 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-ink opacity-90">
            <Maximize2 size={12} aria-hidden /> {zoomable ? 'Hover to zoom · click for full screen' : 'Tap for full screen'}
          </span>
          <span className="pointer-events-none absolute left-3 top-3 bg-ink/80 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-ivory">{current.label}</span>
        </button>
        {current.kind === 'slab' && (
          <p className="hand pointer-events-none absolute -bottom-9 right-2 -rotate-2 text-xl text-terracotta-ink" aria-hidden>
            illustrative rendering — each slab differs
          </p>
        )}
      </div>

      <ul className="scrollbar-none mt-12 flex gap-3 overflow-x-auto pb-1" aria-label="Gallery images">
        {items.map((it, i) => (
          <li key={it.src} className="shrink-0">
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-pressed={i === index}
              aria-label={`Show ${it.label.toLowerCase()}${it.kind === 'application' ? `: ${it.alt}` : ''}`}
              className={cn('relative block h-16 w-24 overflow-hidden border transition sm:h-20 sm:w-28', i === index ? 'border-ink ring-1 ring-ink' : 'border-transparent opacity-75 hover:opacity-100')}
            >
              <img src={it.thumb} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          </li>
        ))}
      </ul>

      <Lightbox images={items} index={lightbox} onClose={() => setLightbox(null)} onIndexChange={(i) => { setLightbox(i); setIndex(i) }} label={`${product.name} gallery`} />
    </div>
  )
}
