import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import type { CollectionGroup } from '../../types'
import { collectionGroups } from '../../data/taxonomy'
import { products, stoneImages } from '../../data/products'
import { Photo, StoneImg } from '../ui/Img'
import { SectionHeading } from '../ui/Misc'
import { Reveal } from '../animations/Reveal'
import { cn } from '../../utils/format'

interface Tile {
  group: CollectionGroup
  description: string
  note: string
  /** Real photograph key, or a procedural stone slug prefixed with "slab:" (full-slab render, cropped) */
  image: string
  /** Layout classes for the asymmetric editorial grid (desktop) */
  layout: string
  ratio: string
  sizes: string
}

const tiles: Tile[] = [
  { group: 'marble', description: 'Luminous grounds and sculptural veins — the most expressive of stones.', note: 'every slab a one-off', image: 'texture-black-marble', layout: 'lg:col-span-7 lg:row-span-2', ratio: '5/4', sizes: '(min-width: 1024px) 56vw, 100vw' },
  { group: 'granite', description: 'Slow-cooled crystal, hard-wearing and made for busy kitchens.', note: 'tough · heat tolerant', image: 'texture-granite', layout: 'lg:col-span-5 lg:mt-24', ratio: '4/3', sizes: '(min-width: 1024px) 38vw, 100vw' },
  { group: 'quartz', description: 'Engineered consistency with a calm, low-maintenance surface.', note: 'no sealing needed', image: 'slab:calacatta-venus-quartz', layout: 'lg:col-span-4 lg:col-start-9', ratio: '1/1', sizes: '(min-width: 1024px) 28vw, 100vw' },
  { group: 'travertine', description: 'Porous, warm and sun-washed — Mediterranean architecture in a stone.', note: 'filled & honed', image: 'texture-travertine', layout: 'lg:col-span-4 lg:-mt-10', ratio: '3/4', sizes: '(min-width: 1024px) 30vw, 100vw' },
  { group: 'onyx', description: 'Translucent bands that glow when light passes through them.', note: 'try it backlit', image: 'texture-onyx', layout: 'lg:col-span-5 lg:mt-20', ratio: '4/3', sizes: '(min-width: 1024px) 38vw, 100vw' },
  { group: 'natural-stone', description: 'Quartzite, limestone and sandstone — quiet, tactile and durable.', note: 'quartzite · limestone · sandstone', image: 'slab:taj-mahal', layout: 'lg:col-span-3 lg:mt-40', ratio: '3/4', sizes: '(min-width: 1024px) 24vw, 100vw' },
]

const variants = ['mask-up', 'mask-left', 'mask-right', 'mask-up', 'mask-center', 'mask-left'] as const

export function CollectionsSection() {
  return (
    <section aria-labelledby="collections-title" className="relative bg-marble py-24 sm:py-32">
      <div className="container-x">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading id="collections-title" eyebrow="Explore our collections" title={<>Six families of stone, <em>one standard of selection.</em></>}>
            Start with the material — its character, its strengths and the way it ages — then let the slab choose the space.
          </SectionHeading>
          <p className="hand -rotate-2 text-2xl text-terracotta-ink lg:mb-4">pick a family ↓</p>
        </div>

        <ul className="mt-16 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-12 lg:gap-y-10">
          {tiles.map((t, i) => {
            const group = collectionGroups.find((g) => g.slug === t.group)!
            const count = products.filter((p) => group.materials.includes(p.material)).length
            const href = `/products?material=${group.materials.join(',')}`
            const isStone = t.image.startsWith('slab:')
            const slug = t.image.slice(6)
            return (
              <li key={t.group} className={cn(t.layout, i === 0 && 'sm:col-span-2')}>
                <Link to={href} className="group block" aria-label={`Explore the ${group.name} collection — ${count} stones`}>
                  <Reveal variant={variants[i]} zoom duration={1.4} className="relative">
                    <div className="relative overflow-hidden">
                      {isStone ? (
                        <StoneImg large={stoneImages(slug).slab} small={stoneImages(slug).slabSmall} largeWidth={1400} smallWidth={700} alt="" ratio={t.ratio} sizes={t.sizes} imgClassName="transition-transform duration-[1.6s] ease-[var(--ease-out)] group-hover:scale-110" />
                      ) : (
                        <Photo photoKey={t.image} alt="" ratio={t.ratio} sizes={t.sizes} imgClassName="transition-transform duration-[1.6s] ease-[var(--ease-out)] group-hover:scale-110" />
                      )}
                      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/45 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" aria-hidden />
                    </div>
                    {/* hand-drawn outline drawing itself on hover */}
                    <svg className="pointer-events-none absolute -inset-2.5 h-[calc(100%+1.25rem)] w-[calc(100%+1.25rem)] overflow-visible text-ink" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                      <path
                        d="M1.2 2.8C28 1 72 2.2 98.6 1.6c.8 32 .1 64 .6 96.6C70 99 30 98.2 1.6 98.8 1 66 1.8 34 .9 1.4"
                        pathLength={1}
                        className="fill-none stroke-current [stroke-dasharray:1_1] [stroke-dashoffset:1] transition-[stroke-dashoffset] duration-1000 ease-[var(--ease-out)] group-hover:[stroke-dashoffset:0] group-focus-visible:[stroke-dashoffset:0]"
                        strokeWidth={0.22}
                      />
                    </svg>
                    <span className="hand pointer-events-none absolute -top-5 right-4 rotate-[-4deg] bg-marble px-2 text-xl text-terracotta-ink" aria-hidden>
                      {t.note}
                    </span>
                  </Reveal>
                  <div className="mt-5 flex items-start justify-between gap-6">
                    <div>
                      <p className="eyebrow">
                        {String(i + 1).padStart(2, '0')} — {count} stones
                      </p>
                      <h3 className={cn('mt-2 font-serif leading-none', i === 0 ? 'text-[clamp(2.6rem,5vw,4.5rem)]' : 'text-[clamp(2.1rem,3vw,2.8rem)]')}>{group.name === 'Natural Stone' ? 'Other Natural Stones' : group.name}</h3>
                      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/75">{t.description}</p>
                      <span className="link-underline mt-4 inline-block text-[0.7rem] font-semibold uppercase tracking-[0.18em]">Explore collection</span>
                    </div>
                    <span className="mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink/25 transition-all duration-500 ease-[var(--ease-out)] group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:rotate-45 group-hover:border-ink group-hover:bg-ink group-hover:text-ivory" aria-hidden>
                      <ArrowUpRight size={18} />
                    </span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
