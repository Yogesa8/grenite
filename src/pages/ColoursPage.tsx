import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Check, X } from 'lucide-react'
import type { ColourSlug, FinishSlug, MaterialSlug } from '../types'
import { colours, colourBySlug, finishes, finishBySlug, materialNames } from '../data/taxonomy'
import { productBySlug, products } from '../data/products'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useMotion } from '../context/MotionContext'
import { PageHeader } from '../components/ui/PageHeader'
import { breadcrumbJsonLd } from '../components/ui/Breadcrumbs'
import { StoneImg } from '../components/ui/Img'
import { Eyebrow } from '../components/ui/Misc'
import { ButtonLink } from '../components/ui/Button'
import { ProductCard } from '../components/products/ProductCard'
import { Reveal } from '../components/animations/Reveal'
import { Draw } from '../components/animations/Draw'
import { SketchCircle } from '../components/illustrations/Sketches'
import { cn, pluralize } from '../utils/format'

// Architectural moodboard: varied tile sizes on a 6-column grid (desktop).
const layout = [
  'lg:col-span-2 lg:row-span-2',
  'lg:col-span-2',
  'lg:col-span-2',
  'lg:col-span-1',
  'lg:col-span-1 lg:row-span-2',
  'lg:col-span-2',
  'lg:col-span-3',
  'lg:col-span-2',
]
const radii = ['3px 8px 4px 10px / 9px 3px 8px 4px', '8px 3px 9px 4px / 4px 9px 3px 8px', '4px 10px 3px 7px / 8px 4px 10px 3px']

const list = (v: string | null) => (v ?? '').split(',').filter(Boolean)

export default function ColoursPage() {
  const [params, setParams] = useSearchParams()
  const { reducedMotion } = useMotion()
  const colourParam = params.get('colour') as ColourSlug | null
  const selected = colourParam && colourBySlug[colourParam] ? colourBySlug[colourParam] : null
  const materialFilter = list(params.get('material')) as MaterialSlug[]
  const finishFilter = list(params.get('finish')) as FinishSlug[]

  useDocumentMeta({
    title: selected ? `${selected.name} stone — colour explorer` : 'Colour explorer',
    description: selected ? `${selected.description} Browse ${selected.name.toLowerCase()} marble, granite and natural stone.` : 'Discover marble, granite and natural stone by colour family: white, black, grey, beige, brown, green, gold and multicolour.',
    jsonLd: breadcrumbJsonLd([{ label: 'Colours', to: '/colours' }]),
  })

  const set = (key: string, values: string[] | string | null) => {
    const p = new URLSearchParams(params)
    const v = Array.isArray(values) ? values.join(',') : values
    if (v) p.set(key, v)
    else p.delete(key)
    setParams(p, { replace: true, preventScrollReset: true })
  }
  const toggleIn = (key: 'material' | 'finish', current: string[], value: string) => set(key, current.includes(value) ? current.filter((x) => x !== value) : [...current, value])

  const inColour = useMemo(() => (selected ? products.filter((p) => p.colours.includes(selected.slug)) : products), [selected])
  const matching = inColour.filter((p) => (!materialFilter.length || materialFilter.includes(p.material)) && (!finishFilter.length || p.finishes.some((f) => finishFilter.includes(f))))
  const availableMaterials = Array.from(new Set(inColour.map((p) => p.material)))
  const availableFinishes = finishes.filter((f) => inColour.some((p) => p.finishes.includes(f.slug)))
  const feature = selected ? productBySlug.get(selected.swatchProduct) : undefined

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Colours' }]}
        eyebrow="Colour explorer"
        title={['Begin with', 'a colour.']}
        italicLine={1}
        intro="Pin a colour family to the board and we will gather every stone that carries it — then narrow by material and finish."
        note="pick a swatch ↓"
      />

      <section className="container-x py-14 lg:py-20" aria-labelledby="moodboard-title">
        <h2 id="moodboard-title" className="sr-only">
          Colour families
        </h2>
        <ul className="grid auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[11rem] sm:grid-cols-4 lg:auto-rows-[10.5rem] lg:grid-cols-6 lg:gap-4">
          {colours.map((c, i) => {
            const p = productBySlug.get(c.swatchProduct)!
            const on = selected?.slug === c.slug
            const count = products.filter((x) => x.colours.includes(c.slug)).length
            return (
              <li key={c.slug} className={cn('relative', layout[i])}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => set('colour', on ? null : c.slug)}
                  className="group relative block h-full w-full overflow-hidden text-left"
                  style={{ borderRadius: radii[i % radii.length] }}
                >
                  <StoneImg large={p.images.closeup} small={p.images.closeupSmall} largeWidth={900} smallWidth={450} alt="" tone={c.tone} className="absolute inset-0 h-full" sizes="(min-width: 1024px) 33vw, 50vw" imgClassName="transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-[1.07]" />
                  <span className={cn('absolute inset-0 transition-colors duration-500', on ? 'bg-charcoal/10' : 'bg-transparent group-hover:bg-charcoal/10')} aria-hidden />
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-charcoal/70 via-charcoal/20 to-transparent p-3 pt-10 text-ivory sm:p-4">
                    <span className="font-serif text-2xl leading-none sm:text-3xl">{c.name}</span>
                    <span className="text-[0.65rem] uppercase tracking-[0.16em] text-limestone/90">{pluralize(count, 'stone')}</span>
                  </span>
                  {on && (
                    <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-ivory text-ink" aria-hidden>
                      <Check size={16} />
                    </span>
                  )}
                </button>
                {on && (
                  <Draw trigger="mount" className="pointer-events-none absolute -inset-3 text-terracotta" duration={0.9}>
                    <SketchCircle className="h-full w-full" />
                  </Draw>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <section className="border-y border-ink/10 bg-limestone/40" aria-live="polite" aria-labelledby="colour-title">
        <div className="container-x grid gap-10 py-14 lg:grid-cols-12 lg:items-center lg:py-20">
          <div className="relative lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden">
              <AnimatePresence initial={false}>
                <motion.div
                  key={feature?.slug ?? 'all'}
                  className="absolute inset-0"
                  initial={reducedMotion ? false : { opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                >
                  {feature ? (
                    <StoneImg large={feature.images.slab} small={feature.images.slabSmall} largeWidth={1400} smallWidth={700} alt={`${feature.name} — representative ${selected?.name.toLowerCase()} stone`} tone={feature.tone} className="h-full" sizes="(min-width: 1024px) 40vw, 100vw" />
                  ) : (
                    <div className="grid h-full grid-cols-4 grid-rows-2">
                      {colours.map((c) => (
                        <img key={c.slug} src={productBySlug.get(c.swatchProduct)!.images.closeupSmall} alt="" className="h-full w-full object-cover" loading="lazy" />
                      ))}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
            {feature && (
              <p className="hand mt-3 -rotate-1 text-xl text-terracotta-ink" aria-hidden>
                shown: {feature.name}
              </p>
            )}
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Eyebrow>{selected ? 'Colour family' : 'All colour families'}</Eyebrow>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={selected?.slug ?? 'all'} initial={reducedMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35 }}>
                <h2 id="colour-title" className="display-lg mt-4">
                  {selected ? selected.name : 'Every colour'}
                </h2>
                <p className="lead mt-5">{selected ? selected.description : 'Select a swatch on the board to focus on one colour family. Until then, every stone in the collection is shown below.'}</p>
                {selected && (
                  <p className="mt-4 text-sm text-graphite">
                    Found in {Array.from(new Set(inColour.map((p) => materialNames[p.material]))).join(', ')}.
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink to={selected ? `/products?colour=${selected.slug}` : '/products'}>{selected ? `All ${selected.name.toLowerCase()} stones in the catalogue` : 'Open the catalogue'}</ButtonLink>
              {selected && (
                <button type="button" onClick={() => setParams(new URLSearchParams(), { replace: true, preventScrollReset: true })} className="link-underline text-xs font-semibold uppercase tracking-[0.16em]">
                  Clear colour
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-16 lg:py-24" aria-labelledby="matching-title">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow>Matching stones</Eyebrow>
            <h2 id="matching-title" className="display-md mt-4">
              {selected ? `${selected.name} stones` : 'All stones'}
            </h2>
            <p className="mt-2 text-sm text-graphite" role="status">
              {pluralize(matching.length, 'stone')} shown
            </p>
          </div>
          <div className="space-y-4">
            <div>
              <p id="mat-label" className="eyebrow">
                Material
              </p>
              <ul className="mt-2 flex flex-wrap gap-2" aria-labelledby="mat-label">
                {availableMaterials.map((m) => {
                  const on = materialFilter.includes(m)
                  return (
                    <li key={m}>
                      <button type="button" aria-pressed={on} onClick={() => toggleIn('material', materialFilter, m)} className={cn('chip', on && '!border-ink !bg-ink !text-ivory')}>
                        {materialNames[m]}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
            <div>
              <p id="fin-label" className="eyebrow">
                Finish
              </p>
              <ul className="mt-2 flex flex-wrap gap-2" aria-labelledby="fin-label">
                {availableFinishes.map((f) => {
                  const on = finishFilter.includes(f.slug)
                  return (
                    <li key={f.slug}>
                      <button type="button" aria-pressed={on} onClick={() => toggleIn('finish', finishFilter, f.slug)} className={cn('chip', on && '!border-ink !bg-ink !text-ivory')}>
                        {finishBySlug[f.slug].name}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
            {(materialFilter.length > 0 || finishFilter.length > 0) && (
              <button
                type="button"
                onClick={() => {
                  const p = new URLSearchParams(params)
                  p.delete('material')
                  p.delete('finish')
                  setParams(p, { replace: true, preventScrollReset: true })
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.16em]"
              >
                <X size={13} aria-hidden /> Clear material & finish
              </button>
            )}
          </div>
        </div>

        {matching.length === 0 ? (
          <div className="mt-12 border border-dashed border-ink/25 px-6 py-16 text-center">
            <p className="font-serif text-3xl">No stones with this combination</p>
            <p className="mt-2 text-graphite">Try another material or finish.</p>
          </div>
        ) : (
          <Reveal key={`${selected?.slug}-${materialFilter.join()}-${finishFilter.join()}`} stagger={0.05} variant="fade" duration={0.7} className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {matching.map((p) => (
              <ProductCard key={p.slug} product={p} closeup />
            ))}
          </Reveal>
        )}
        <p className="mt-14 text-sm text-graphite">
          Looking for something specific? <Link to="/contact" className="underline underline-offset-2">Ask our team</Link> — natural stones vary from slab to slab.
        </p>
      </section>
    </>
  )
}
