import { useId, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import useEmblaCarousel from 'embla-carousel-react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { products } from '../../data/products'
import { colourBySlug, finishBySlug, materialNames } from '../../data/taxonomy'
import { StoneImg } from '../ui/Img'
import { Eyebrow } from '../ui/Misc'
import { ShortlistButton } from '../ui/ShortlistButton'
import { ButtonLink } from '../ui/Button'
import { RevealText } from '../animations/RevealText'
import { Draw } from '../animations/Draw'
import { SketchArrow } from '../illustrations/Sketches'
import { useEmblaControls } from './useEmblaControls'

const featured = products.filter((p) => p.featuredRank !== undefined).sort((a, b) => (a.featuredRank ?? 0) - (b.featuredRank ?? 0))

export function FeaturedSlabs() {
  const [viewportRef, api] = useEmblaCarousel({ align: 'start', containScroll: 'trimSnaps', dragFree: false })
  const c = useEmblaControls(api)
  const id = useId()

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      c.next()
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      c.prev()
    }
  }

  return (
    <section aria-labelledby={`${id}-title`} aria-roledescription="carousel" className="on-dark bg-grid-dark relative overflow-hidden bg-charcoal py-24 text-limestone sm:py-32">
      <div className="container-x">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Eyebrow inverted>Featured slabs</Eyebrow>
            <RevealText id={`${id}-title`} lines={['Stones worth', 'building around.']} italicLine={1} className="display-lg mt-6 text-ivory" />
            <p className="mt-6 max-w-lg leading-relaxed text-limestone/75">A rotating selection from the demonstration catalogue — full slabs shown so you can read the movement of each stone before you see it in person.</p>
          </div>
          <div className="flex items-center gap-4">
            <p className="font-serif text-2xl tabular-nums text-sand" aria-live="polite">
              {String(c.index + 1).padStart(2, '0')} <span className="text-limestone/40">/ {String(c.snaps || featured.length).padStart(2, '0')}</span>
            </p>
            <button type="button" onClick={c.prev} disabled={!c.canPrev} aria-controls={`${id}-track`} aria-label="Previous slabs" className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-limestone/40 transition-colors hover:border-ivory hover:bg-ivory hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-limestone">
              <ArrowLeft size={18} />
            </button>
            <button type="button" onClick={c.next} disabled={!c.canNext} aria-controls={`${id}-track`} aria-label="Next slabs" className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-limestone/40 transition-colors hover:border-ivory hover:bg-ivory hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-limestone">
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        <div className="relative mt-14">
          <Draw className="pointer-events-none absolute -top-14 right-[8%] hidden items-center gap-2 text-sand md:flex" duration={1}>
            <span className="hand mr-2 text-xl">drag, swipe or use ← →</span>
            <SketchArrow variant="straight" className="h-5 w-20" />
          </Draw>
          <div ref={viewportRef} className="overflow-hidden" tabIndex={0} onKeyDown={onKeyDown} aria-label="Featured slabs — use left and right arrow keys to move">
            <ul id={`${id}-track`} className="-ml-6 flex touch-pan-y sm:-ml-10">
              {featured.map((p, i) => (
                <li key={p.slug} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${featured.length}: ${p.name}`} className="min-w-0 shrink-0 grow-0 basis-[88%] pl-6 sm:basis-[62%] sm:pl-10 lg:basis-[44%] xl:basis-[38%]">
                  <article className="group">
                    <Link to={`/products/${p.slug}`} className="relative block overflow-hidden" tabIndex={-1} aria-hidden>
                      <StoneImg large={p.images.slab} small={p.images.slabSmall} largeWidth={1400} smallWidth={700} alt="" tone={p.tone} ratio="2/1" sizes="(min-width: 1024px) 40vw, 85vw" draggable={false} imgClassName="transition-transform duration-[1.4s] ease-[var(--ease-out)] group-hover:scale-[1.06]" />
                      <span className="hand absolute bottom-2 right-3 text-lg text-ivory/90 drop-shadow" aria-hidden>
                        full slab
                      </span>
                    </Link>
                    <div className="mt-6 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="font-serif text-[2rem] leading-tight text-ivory">
                          <Link to={`/products/${p.slug}`} className="link-underline">
                            {p.name}
                          </Link>
                        </h3>
                        <p className="mt-1 text-sm text-limestone/70">{p.summary}</p>
                      </div>
                      <ShortlistButton kind="product" slug={p.slug} name={p.name} className="shrink-0" />
                    </div>
                    <dl className="mt-5 grid grid-cols-3 gap-4 border-y border-limestone/15 py-4 text-sm">
                      <div>
                        <dt className="eyebrow !text-[0.6rem] !text-sand">Material</dt>
                        <dd className="mt-1 text-ivory">{materialNames[p.material]}</dd>
                      </div>
                      <div>
                        <dt className="eyebrow !text-[0.6rem] !text-sand">Colour</dt>
                        <dd className="mt-1 text-ivory">{p.colours.map((c) => colourBySlug[c].name).join(', ')}</dd>
                      </div>
                      <div>
                        <dt className="eyebrow !text-[0.6rem] !text-sand">Finish</dt>
                        <dd className="mt-1 text-ivory">{p.finishes.map((f) => finishBySlug[f].name).join(', ')}</dd>
                      </div>
                    </dl>
                    <Link to={`/products/${p.slug}`} className="mt-5 inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-ivory">
                      <span className="link-underline">View details</span>
                      <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                    </Link>
                  </article>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-center gap-6">
          <ButtonLink to="/slabs" variant="light">
            Browse slab inventory
          </ButtonLink>
          <Link to="/products" className="link-underline text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-limestone">
            All products
          </Link>
        </div>
      </div>
    </section>
  )
}
