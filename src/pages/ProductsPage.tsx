import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { LayoutGrid, List, Search, SlidersHorizontal, X } from 'lucide-react'
import { products } from '../data/products'
import { materialNames } from '../data/taxonomy'
import { activeFilterCount, emptyFilters, filterProducts, listFilterKeys, parseFilters, serializeFilters, sortOptions, sortProducts, type ListFilterKey, type ProductFilters, type SortKey } from '../utils/catalogue'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useMotion } from '../context/MotionContext'
import { PageHeader } from '../components/ui/PageHeader'
import { breadcrumbJsonLd } from '../components/ui/Breadcrumbs'
import { Dialog } from '../components/ui/Dialog'
import { Button } from '../components/ui/Button'
import { DemoNotice } from '../components/ui/Misc'
import { ProductCard } from '../components/products/ProductCard'
import { FilterPanel } from '../components/products/FilterPanel'
import { EmptyResults } from '../components/products/EmptyResults'
import { optionLabel, toggleFacet } from '../components/products/filterOptions'
import { cn, pluralize } from '../utils/format'

const PAGE_SIZE = 12

function headerFor(f: ProductFilters): { title: string[]; italic?: number; meta: string } {
  if (f.material.length === 1) {
    const name = materialNames[f.material[0]] ?? 'Stone'
    return { title: [name, 'collection'], italic: 1, meta: `${name} collection` }
  }
  if (f.material.length === 3 && ['quartzite', 'limestone', 'sandstone'].every((m) => f.material.includes(m as never))) {
    return { title: ['Natural', 'stone'], italic: 1, meta: 'Natural stone collection' }
  }
  return { title: ['The stone', 'collection'], italic: 1, meta: 'Products' }
}

export default function ProductsPage() {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(params), [params])
  const view: 'grid' | 'list' = params.get('view') === 'list' ? 'list' : 'grid'
  const { reducedMotion } = useMotion()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [query, setQuery] = useState(filters.q)
  const inputRef = useRef<HTMLInputElement>(null)

  const results = useMemo(() => sortProducts(filterProducts(products, filters), filters.sort), [filters])
  const filterKey = useMemo(() => serializeFilters({ ...filters, sort: 'featured' }).toString(), [filters])
  const [paging, setPaging] = useState({ key: filterKey, count: PAGE_SIZE })
  if (paging.key !== filterKey) setPaging({ key: filterKey, count: PAGE_SIZE })
  const visible = results.slice(0, paging.count)
  const activeCount = activeFilterCount(filters)

  const head = headerFor(filters)
  useDocumentMeta({
    title: head.meta,
    description: 'Browse marble, granite, quartz, quartzite, travertine, onyx, limestone and sandstone. Filter by colour, finish, application, origin, thickness and availability.',
    jsonLd: breadcrumbJsonLd([{ label: 'Products', to: '/products' }]),
  })

  const update = (next: ProductFilters, replace = false) => setParams(serializeFilters(next, params), { replace, preventScrollReset: true })

  // Latest URL state for deferred callbacks (router updates land after local state updates).
  const latest = useRef({ filters, params })
  latest.current = { filters, params }

  // Debounced search → URL (replace, so typing doesn't flood history).
  useEffect(() => {
    const t = window.setTimeout(() => {
      const { filters: f, params: p } = latest.current
      if (query !== f.q) setParams(serializeFilters({ ...f, q: query }, p), { replace: true, preventScrollReset: true })
    }, 300)
    return () => window.clearTimeout(t)
  }, [query, setParams])

  // Keep the input in sync with external URL changes (back/forward, chip removal) when not typing.
  useEffect(() => {
    if (document.activeElement !== inputRef.current) setQuery(filters.q)
  }, [filters.q])

  const onToggle = (key: ListFilterKey, value: string) => update(toggleFacet(filters, key, value))
  const clearAll = () => {
    setQuery('')
    update({ ...emptyFilters, sort: filters.sort })
  }
  const setView = (v: 'grid' | 'list') => {
    const next = new URLSearchParams(params)
    if (v === 'list') next.set('view', 'list')
    else next.delete('view')
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const chips: { key: ListFilterKey | 'q'; value: string; label: string }[] = [
    ...(filters.q ? [{ key: 'q' as const, value: filters.q, label: `“${filters.q}”` }] : []),
    ...listFilterKeys.flatMap((k) => (filters[k] as (string | number)[]).map((v) => ({ key: k, value: String(v), label: optionLabel(k, v) }))),
  ]

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Products', to: filters.material.length ? '/products' : undefined }, ...(filters.material.length === 1 ? [{ label: materialNames[filters.material[0]] }] : [])]}
        eyebrow="Catalogue · demonstration data"
        title={head.title}
        italicLine={head.italic}
        intro="Thirty-seven stones across eight materials, each rendered as a full slab. Filter by colour, finish or the room you are designing — then shortlist, compare and request samples."
        note="every slab is unique — view it before you specify"
      />

      <section className="container-x py-10 lg:py-14" aria-labelledby="results-heading">
        <h2 id="results-heading" className="sr-only">
          Products
        </h2>
        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-ink/15 pb-5 md:flex-row md:items-end md:justify-between">
          <div className="relative w-full md:max-w-md">
            <label htmlFor="catalogue-search" className="eyebrow">
              Search the collection
            </label>
            <div className="mt-2 flex items-center gap-2 border-b border-ink/40 focus-within:border-terracotta-ink">
              <Search size={17} className="shrink-0 text-graphite" aria-hidden />
              <input
                ref={inputRef}
                id="catalogue-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') update({ ...filters, q: query }, true)
                }}
                placeholder="Name, colour, finish, origin…"
                className="h-11 min-w-0 flex-1 bg-transparent font-serif text-xl outline-none placeholder:text-graphite/60"
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-ink/5" aria-label="Clear search">
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => setDrawerOpen(true)} className="inline-flex h-11 items-center gap-2 border border-ink/40 px-4 text-xs font-semibold uppercase tracking-[0.14em] lg:hidden" aria-haspopup="dialog">
              <SlidersHorizontal size={15} aria-hidden /> Filters
              {activeCount - (filters.q ? 1 : 0) > 0 && <span className="rounded-full bg-ink px-1.5 text-[0.65rem] text-ivory">{activeCount - (filters.q ? 1 : 0)}</span>}
            </button>
            <label className="flex items-center gap-2 text-sm">
              <span className="eyebrow">Sort</span>
              <select value={filters.sort} onChange={(e) => update({ ...filters, sort: e.target.value as SortKey })} className="field !w-auto !py-2 pr-7 text-sm">
                {sortOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex border border-ink/25" role="group" aria-label="Layout">
              <button type="button" aria-pressed={view === 'grid'} onClick={() => setView('grid')} className={cn('inline-flex h-10 w-10 items-center justify-center', view === 'grid' ? 'bg-ink text-ivory' : 'hover:bg-ink/5')} aria-label="Grid view">
                <LayoutGrid size={16} />
              </button>
              <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')} className={cn('inline-flex h-10 w-10 items-center justify-center', view === 'list' ? 'bg-ink text-ivory' : 'hover:bg-ink/5')} aria-label="List view">
                <List size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[16.5rem_1fr] xl:gap-14">
          <aside className="hidden lg:block" aria-label="Filters">
            <div className="sticky top-[calc(var(--header-h)+1.5rem)] max-h-[calc(100dvh-var(--header-h)-3rem)] overflow-y-auto overscroll-contain pr-2" data-lenis-prevent>
              <FilterPanel filters={filters} list={products} onToggle={onToggle} onClear={clearAll} />
            </div>
          </aside>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-graphite" role="status" aria-live="polite">
                Showing <strong className="font-semibold text-ink">{Math.min(visible.length, results.length)}</strong> of {pluralize(results.length, 'stone')}
              </p>
              {chips.length > 0 && (
                <button type="button" onClick={clearAll} className="link-underline text-xs font-semibold uppercase tracking-[0.14em]">
                  Clear all
                </button>
              )}
            </div>
            {chips.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Active filters">
                {chips.map((c) => (
                  <li key={`${c.key}-${c.value}`}>
                    <button
                      type="button"
                      className="chip group"
                      onClick={() => {
                        if (c.key === 'q') {
                          setQuery('')
                          update({ ...filters, q: '' })
                        } else onToggle(c.key, c.value)
                      }}
                      aria-label={`Remove filter ${c.label}`}
                    >
                      {c.label}
                      <X size={12} className="text-graphite group-hover:text-ink" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {results.length === 0 ? (
              <EmptyResults
                title="No stones match these filters"
                actions={
                  <Button variant="outline" onClick={clearAll} icon={false}>
                    Clear all filters
                  </Button>
                }
              >
                Try removing a filter or searching for a broader term — for example “white” or “honed”.
              </EmptyResults>
            ) : (
              <ul className={cn('mt-8', view === 'grid' ? 'grid gap-x-6 gap-y-12 sm:grid-cols-2 2xl:grid-cols-3' : 'border-t border-ink/10')}>
                <AnimatePresence mode="popLayout" initial={!reducedMotion}>
                  {visible.map((p, i) => (
                    <motion.li
                      key={`${view}-${p.slug}`}
                      layout={reducedMotion ? false : 'position'}
                      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, transition: { duration: 0.15 } }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: reducedMotion ? 0 : (i % PAGE_SIZE) * 0.035 }}
                    >
                      <ProductCard product={p} layout={view} priority={i < 3} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}

            {visible.length < results.length && (
              <div className="mt-14 flex flex-col items-center gap-3">
                <p className="hand text-xl text-graphite">{results.length - visible.length} more stones on the rack</p>
                <Button variant="outline" onClick={() => setPaging({ key: filterKey, count: paging.count + PAGE_SIZE })} icon={false}>
                  Load more
                </Button>
              </div>
            )}
            <DemoNotice className="mt-14 max-w-2xl">
              Product data, origins and availability are demonstration content for this website and are not verified supplier data. Stone images are illustrative renderings — natural stone varies from slab to slab.
            </DemoNotice>
          </div>
        </div>
      </section>

      <Dialog open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Filters" variant="left" closeLabel="Close filters">
        <div className="flex min-h-full flex-col">
          <div className="flex-1 px-5 py-4">
            <FilterPanel filters={filters} list={products} onToggle={onToggle} onClear={clearAll} />
          </div>
          <div className="sticky bottom-0 border-t border-ink/10 bg-ivory p-4">
            <Button className="w-full" onClick={() => setDrawerOpen(false)} icon={false}>
              Show {pluralize(results.length, 'stone')}
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  )
}
