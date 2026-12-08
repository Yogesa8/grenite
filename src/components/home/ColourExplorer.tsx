import { useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import type { ColourSlug } from '../../types'
import { colours, colourBySlug, materialNames } from '../../data/taxonomy'
import { products, productBySlug, stoneImages } from '../../data/products'
import { useMotion } from '../../context/MotionContext'
import { Eyebrow } from '../ui/Misc'
import { ButtonLink } from '../ui/Button'
import { RevealText } from '../animations/RevealText'
import { cn } from '../../utils/format'

// Irregular "cut sample" shapes so the swatches feel hand-trimmed rather than perfect circles.
const shapes = [
  '52% 48% 46% 54% / 50% 54% 46% 50%',
  '47% 53% 55% 45% / 52% 46% 54% 48%',
  '55% 45% 48% 52% / 46% 52% 48% 54%',
  '45% 55% 52% 48% / 55% 47% 53% 45%',
]
const rings = [
  'M52 3C24 2 4 22 4 50s20 47 47 46 46-20 45-47S78 4 44 6',
  'M48 4C20 6 3 26 5 52c2 25 22 44 48 43 26-1 43-22 42-48C94 20 74 2 40 8',
  'M55 5C27 1 6 20 4 47c-2 28 19 49 46 49 28 0 46-21 46-47 0-25-18-45-52-42',
]

export function ColourExplorer() {
  const [active, setActive] = useState<ColourSlug>('white')
  const { reducedMotion } = useMotion()
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const colour = colourBySlug[active]
  const swatch = productBySlug.get(colour.swatchProduct)!
  const matching = products.filter((p) => p.colours.includes(active))
  const materialsMatching = Array.from(new Set(matching.map((p) => materialNames[p.material])))

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!dir) return
    e.preventDefault()
    const next = (i + dir + colours.length) % colours.length
    setActive(colours[next].slug)
    buttons.current[next]?.focus()
  }

  return (
    <section aria-labelledby="colour-title" className="relative overflow-hidden bg-limestone/45 py-24 sm:py-32">
      <div className="container-x grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Eyebrow>Find your perfect colour</Eyebrow>
          <RevealText id="colour-title" lines={['Choose a colour,', 'meet its stones.']} italicLine={1} className="display-lg mt-6" />
          <p className="mt-6 max-w-md leading-relaxed text-ink/75">Pick a colour family to see a representative stone, how it behaves in a room and which materials come in that palette.</p>

          <div role="radiogroup" aria-label="Colour family" className="mt-12 grid grid-cols-4 gap-x-4 gap-y-7 sm:gap-x-6">
            {colours.map((c, i) => {
              const selected = c.slug === active
              const img = stoneImages(c.swatchProduct).closeupSmall
              return (
                <button
                  key={c.slug}
                  ref={(el) => {
                    buttons.current[i] = el
                  }}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(c.slug)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  className="group flex flex-col items-center text-center focus-visible:outline-none"
                >
                  <span className="relative block aspect-square w-full max-w-[5.5rem]">
                    <img src={img} alt="" width={88} height={88} loading="lazy" className={cn('h-full w-full object-cover transition-transform duration-500', selected ? 'scale-100' : 'scale-[0.86] group-hover:scale-95')} style={{ borderRadius: shapes[i % shapes.length] }} />
                    <svg viewBox="0 0 100 100" className="pointer-events-none absolute -inset-2 h-[calc(100%+1rem)] w-[calc(100%+1rem)] overflow-visible text-ink" aria-hidden>
                      <path
                        d={rings[i % rings.length]}
                        pathLength={1}
                        className={cn('fill-none stroke-current [stroke-dasharray:1] transition-[stroke-dashoffset] duration-700 ease-[var(--ease-out)]', selected ? '[stroke-dashoffset:0]' : '[stroke-dashoffset:1] group-focus-visible:[stroke-dashoffset:0]')}
                        strokeWidth={1.3}
                      />
                    </svg>
                  </span>
                  <span className={cn('mt-2.5 text-sm transition-colors', selected ? 'font-semibold text-ink' : 'text-graphite group-hover:text-ink')}>{c.name}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <p className="sr-only" role="status">
            {colour.name}: {matching.length} matching stones
          </p>
          <div className="relative">
            <div className="relative aspect-[4/3] overflow-hidden bg-limestone" style={{ backgroundColor: colour.tone }}>
              <AnimatePresence initial={false}>
                <motion.img
                  key={swatch.slug}
                  src={swatch.images.slab}
                  srcSet={`${swatch.images.slabSmall} 700w, ${swatch.images.slab} 1400w`}
                  sizes="(min-width: 1024px) 46vw, 92vw"
                  alt={`${swatch.name} — a representative ${colour.name.toLowerCase()} stone`}
                  initial={reducedMotion ? false : { opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </AnimatePresence>
              <span className="absolute bottom-3 left-3 bg-ivory/90 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em]">{swatch.name}</span>
            </div>
            <span className="hand pointer-events-none absolute -top-8 right-2 rotate-3 text-2xl text-terracotta-ink" aria-hidden>
              {colour.name.toLowerCase()} — {matching.length} stones
            </span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={active} initial={reducedMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35 }} className="mt-8">
              <h3 className="font-serif text-4xl">{colour.name}</h3>
              <p className="mt-3 max-w-xl leading-relaxed text-ink/80">{colour.description}</p>
              <p className="mt-5 text-sm text-graphite">
                <span className="eyebrow mr-2">Materials</span>
                {materialsMatching.join(' · ')}
              </p>
              <ul className="mt-5 flex flex-wrap gap-2" aria-label={`Matching ${colour.name.toLowerCase()} stones`}>
                {matching.slice(0, 6).map((p) => (
                  <li key={p.slug}>
                    <Link to={`/products/${p.slug}`} className="chip">
                      <img src={p.images.closeupSmall} alt="" className="h-5 w-5 rounded-full object-cover" loading="lazy" />
                      {p.name}
                    </Link>
                  </li>
                ))}
                {matching.length > 6 && <li className="self-center text-sm text-graphite">+{matching.length - 6} more</li>}
              </ul>
              <div className="mt-8">
                <ButtonLink to={`/colours?colour=${active}`}>View all matching stones</ButtonLink>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
