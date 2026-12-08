import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { BookOpen, Search, SlidersHorizontal, X } from 'lucide-react'
import type { Slab } from '../types'
import { slabs, slabBySlug } from '../data/slabs'
import { productBySlug, stoneImages } from '../data/products'
import { collections, colours, materialNames, slabStatusLabels } from '../data/taxonomy'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useMotion } from '../context/MotionContext'
import { PageHeader } from '../components/ui/PageHeader'
import { breadcrumbJsonLd } from '../components/ui/Breadcrumbs'
import { DemoNotice } from '../components/ui/Misc'
import { Dialog } from '../components/ui/Dialog'
import { SlabCard } from '../components/slabs/SlabCard'
import { SlabExplorerDialog } from '../components/slabs/SlabExplorerDialog'
import type { ExplorerMode } from '../components/slabs/SlabExplorer'
import { BookmatchPreview } from '../components/slabs/BookmatchPreview'
import { FilterGroup, type FilterOption } from '../components/slabs/FilterGroup'
import { filterSlabs, parseSlabFilters, serializeSlabFilters, slabFilterCount, type SlabFilters, type SlabSort } from '../components/slabs/slabFilters'
import { cn, pluralize } from '../utils/format'

const sortLabels: Record<SlabSort, string> = {
  default: 'Inventory order',
  newest: 'Newest arrivals',
  largest: 'Largest first',
  id: 'Slab ID',
}

function countBy(list: Slab[], key: (s: Slab) => string[]) {
  const m = new Map<string, number>()
  for (const s of list) for (const k of key(s)) m.set(k, (m.get(k) ?? 0) + 1)
  return m
}

export default function SlabsPage() {
  const [params, setParams] = useSearchParams()
  const f = useMemo(() => parseSlabFilters(params), [params])
  const results = useMemo(() => filterSlabs(slabs, f), [f])
  const [explore, setExplore] = useState<{
    slab: Slab
    mode?: ExplorerMode
  } | null>(null)
  const [drawer, setDrawer] = useState(false)
  const { reducedMotion } = useMotion()

  useDocumentMeta({
    title: 'Slab inventory',
    description: 'Browse full slabs of marble, granite, quartzite and onyx by ID, dimensions, finish and availability — including bookmatched pairs. Demonstration inventory.',
    jsonLd: breadcrumbJsonLd([{ label: 'Slabs', to: '/slabs' }]),
  })

  const apply = (next: SlabFilters) =>
    setParams(serializeSlabFilters(next), {
      replace: true,
      preventScrollReset: true,
    })
  const toggle = <K extends 'material' | 'colour' | 'status' | 'collection'>(key: K, value: string) => {
    const cur = f[key] as string[]
    apply({
      ...f,
      [key]: cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value],
    })
  }

  const facet = (key: keyof SlabFilters, getter: (s: Slab) => string[]) => countBy(filterSlabs(slabs, { ...f, [key]: key === 'bookmatched' ? false : [] }), getter)
  const prod = (s: Slab) => productBySlug.get(s.productSlug)!
  const materialCounts = facet('material', (s) => [prod(s).material])
  const colourCounts = facet('colour', (s) => prod(s).colours)
  const statusCounts = facet('status', (s) => [s.status])
  const collectionCounts = facet('collection', (s) => [s.collection])
  const presentMaterials = Array.from(new Set(slabs.map((s) => prod(s).material)))

  const openPair = (s: Slab) => setExplore({ slab: s, mode: 'book' })

  // Bookmatched pairs (one entry per pair) for the feature strip.
  const pairs = useMemo(() => results.filter((s) => s.bookmatched && !s.mirrored && s.pairSlug && slabBySlug.get(s.pairSlug)).map((s) => [s, slabBySlug.get(s.pairSlug!)!] as [Slab, Slab]), [results])

  const chips: { label: string; remove: () => void }[] = [
    ...(f.q ? [{ label: `“${f.q}”`, remove: () => apply({ ...f, q: '' }) }] : []),
    ...f.material.map((v) => ({
      label: materialNames[v] ?? v,
      remove: () => toggle('material', v),
    })),
    ...f.colour.map((v) => ({
      label: colours.find((c) => c.slug === v)?.name ?? v,
      remove: () => toggle('colour', v),
    })),
    ...f.status.map((v) => ({
      label: slabStatusLabels[v] ?? v,
      remove: () => toggle('status', v),
    })),
    ...f.collection.map((v) => ({
      label: collections.find((c) => c.slug === v)?.name ?? v,
      remove: () => toggle('collection', v),
    })),
    ...(f.bookmatched
      ? [
          {
            label: 'Bookmatched',
            remove: () => apply({ ...f, bookmatched: false }),
          },
        ]
      : []),
  ]

  const filters = (
    <div>
      <FilterGroup
        legend="Material"
        options={presentMaterials.map((m): FilterOption => ({
          value: m,
          label: materialNames[m],
          count: materialCounts.get(m) ?? 0,
        }))}
        selected={f.material}
        onToggle={(v) => toggle('material', v)}
      />
      <FilterGroup
        legend="Colour"
        options={colours.map((c): FilterOption => ({
          value: c.slug,
          label: c.name,
          count: colourCounts.get(c.slug) ?? 0,
          swatch: stoneImages(c.swatchProduct).closeupSmall,
        }))}
        selected={f.colour}
        onToggle={(v) => toggle('colour', v)}
      />
      <FilterGroup
        legend="Availability"
        options={(['available', 'reserved', 'incoming'] as const).map((s): FilterOption => ({
          value: s,
          label: slabStatusLabels[s],
          count: statusCounts.get(s) ?? 0,
        }))}
        selected={f.status}
        onToggle={(v) => toggle('status', v)}
      />
      <FilterGroup
        legend="Collection"
        options={collections.map((c): FilterOption => ({
          value: c.slug,
          label: c.name,
          count: collectionCounts.get(c.slug) ?? 0,
        }))}
        selected={f.collection}
        onToggle={(v) => toggle('collection', v)}
      />
      <fieldset className="border-t border-ink/10 py-5">
        <legend className="eyebrow mb-3">Bookmatched</legend>
        <label className="flex min-h-9 cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" checked={f.bookmatched} onChange={() => apply({ ...f, bookmatched: !f.bookmatched })} className="h-4 w-4 accent-[#282824]" />
          Show bookmatched slabs only
        </label>
      </fieldset>
    </div>
  )

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Slabs' }]}
        eyebrow="Slab inventory"
        title={['Choose the slab,', 'not just the stone.']}
        italicLine={1}
        intro="Every slab is unique. Browse full slabs at realistic proportions, zoom into their veins and preview them bookmatched, then reserve the exact piece — or bookmatched pair — your drawing needs."
        note="real proportions · real IDs"
        aside={<DemoNotice>Demonstration inventory — not connected to a live stock system. Slab images are illustrative renderings.</DemoNotice>}
      />

      <section className="container-x py-10 lg:py-14" aria-label="Slab inventory">
        <div className="flex flex-col gap-4 border-b border-ink/10 pb-6 md:flex-row md:items-end md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <label htmlFor="slab-search" className="eyebrow">
              Search slabs
            </label>
            <div className="mt-2 flex items-center gap-2 border-b border-ink/35 focus-within:border-terracotta-ink">
              <Search size={16} className="text-graphite" aria-hidden />
              <input
                id="slab-search"
                type="search"
                value={f.q}
                onChange={(e) => apply({ ...f, q: e.target.value })}
                placeholder="Slab ID or stone, e.g. TS-CG or Taj"
                className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none"
              />
            </div>
          </div>
          <div className="flex items-end gap-3">
            <button
              type="button"
              onClick={() => setDrawer(true)}
              className="inline-flex h-11 items-center gap-2 border border-ink/40 px-4 text-xs font-semibold uppercase tracking-[0.14em] lg:hidden"
              aria-haspopup="dialog"
            >
              <SlidersHorizontal size={15} aria-hidden /> Filters {slabFilterCount(f) > 0 && `(${slabFilterCount(f)})`}
            </button>
            <div>
              <label htmlFor="slab-sort" className="eyebrow block">
                Sort
              </label>
              <select id="slab-sort" value={f.sort} onChange={(e) => apply({ ...f, sort: e.target.value as SlabSort })} className="field mt-1 min-w-44 !py-2 text-sm">
                {(Object.keys(sortLabels) as SlabSort[]).map((k) => (
                  <option key={k} value={k}>
                    {sortLabels[k]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <p className="mr-2 text-sm text-graphite" role="status" aria-live="polite">
            {pluralize(results.length, 'slab')} shown
          </p>
          {chips.map((c) => (
            <button key={c.label} type="button" onClick={c.remove} className="chip" aria-label={`Remove filter ${c.label}`}>
              {c.label} <X size={13} aria-hidden />
            </button>
          ))}
          {chips.length > 0 && (
            <button type="button" onClick={() => setParams(new URLSearchParams(), { replace: true })} className="link-underline ml-1 text-xs font-semibold uppercase tracking-[0.14em]">
              Clear all
            </button>
          )}
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[15rem_1fr] xl:gap-14">
          <aside className="hidden lg:block" aria-label="Slab filters">
            <div className="sticky top-[calc(var(--header-h)+1.5rem)]">{filters}</div>
          </aside>

          <div className="min-w-0">
            {f.bookmatched && pairs.length > 0 && (
              <div className="mb-16 space-y-16">
                <p className="hand -rotate-1 text-2xl text-terracotta-ink">opened like a book →</p>
                {pairs.map(([a, b]) => (
                  <BookmatchPreview key={a.slug} a={a} b={b} />
                ))}
              </div>
            )}

            {results.length === 0 ? (
              <div className="border border-dashed border-ink/25 px-6 py-20 text-center">
                <p className="font-serif text-3xl">No slabs match these filters</p>
                <p className="mt-2 text-graphite">Try removing a filter, or search for a different stone.</p>
                <button type="button" onClick={() => setParams(new URLSearchParams(), { replace: true })} className="chip mt-6">
                  Clear all filters
                </button>
              </div>
            ) : (
              <motion.ul layout={!reducedMotion} className="grid gap-x-8 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
                <AnimatePresence initial={false} mode="popLayout">
                  {results.map((s) => (
                    <motion.li
                      key={s.slug}
                      layout={!reducedMotion}
                      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <SlabCard slab={s} onExplore={() => setExplore({ slab: s })} onPreviewPair={s.bookmatched ? () => openPair(s) : undefined} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            )}
          </div>
        </div>
      </section>

      <SlabExplorerDialog target={explore} onClose={() => setExplore(null)} />

      <Dialog open={drawer} onClose={() => setDrawer(false)} title="Filter slabs" variant="left">
        <div className="px-5 pb-28">{filters}</div>
        <div className="sticky bottom-0 flex gap-3 border-t border-ink/10 bg-ivory p-4">
          <button type="button" onClick={() => setParams(new URLSearchParams(), { replace: true })} className="h-12 flex-1 border border-ink/40 text-xs font-semibold uppercase tracking-[0.14em]">
            Clear all
          </button>
          <button type="button" onClick={() => setDrawer(false)} className={cn('h-12 flex-1 bg-ink text-xs font-semibold uppercase tracking-[0.14em] text-ivory')}>
            Show {pluralize(results.length, 'slab')}
          </button>
        </div>
      </Dialog>

      <section className="border-t border-ink/10 bg-limestone/40 py-16" aria-label="About bookmatching">
        <div className="container-x flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <BookOpen size={28} strokeWidth={1.2} className="mt-1 shrink-0 text-terracotta-ink" aria-hidden />
            <p className="max-w-2xl text-ink/80">
              <strong className="font-semibold text-ink">Bookmatching</strong> pairs consecutive slabs from the same block. One is flipped like the facing page of a book, so the veins mirror across
              the joint — ideal for feature walls, islands and fireplaces.
            </p>
          </div>
          <button type="button" onClick={() => apply({ ...f, bookmatched: true })} className="link-underline self-start text-xs font-semibold uppercase tracking-[0.16em] md:self-auto">
            Show bookmatched slabs
          </button>
        </div>
      </section>
    </>
  )
}
