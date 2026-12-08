import { useId, useMemo, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { Product } from '../../types'
import { activeFilterCount, facetCounts, type ListFilterKey, type ProductFilters } from '../../utils/catalogue'
import { cn } from '../../utils/format'
import { facets } from './filterOptions'

interface FilterPanelProps {
  filters: ProductFilters
  list: Product[]
  onToggle: (key: ListFilterKey, value: string) => void
  onClear: () => void
  className?: string
}

const DEFAULT_OPEN: ListFilterKey[] = ['material', 'colour', 'finish']

/** Faceted filters with live counts. Options with no matching products are disabled unless selected. */
export function FilterPanel({ filters, list, onToggle, onClear, className }: FilterPanelProps) {
  const uid = useId()
  const [open, setOpen] = useState<ListFilterKey[]>(() => {
    const withSelection = facets.filter((f) => (filters[f.key] as unknown[]).length > 0).map((f) => f.key)
    return Array.from(new Set([...DEFAULT_OPEN, ...withSelection]))
  })
  const counts = useMemo(() => Object.fromEntries(facets.map((f) => [f.key, facetCounts(list, filters, f.key)])) as Record<ListFilterKey, Map<string, number>>, [list, filters])
  const active = activeFilterCount(filters) - (filters.q ? 1 : 0)

  return (
    <div className={cn('text-sm', className)}>
      <div className="flex items-baseline justify-between border-b border-ink/15 pb-3">
        <p className="font-serif text-2xl">Refine</p>
        <button type="button" onClick={onClear} disabled={active === 0} className="link-underline text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-graphite enabled:hover:text-ink disabled:opacity-40">
          Clear all
        </button>
      </div>
      {facets.map((facet) => {
        const isOpen = open.includes(facet.key)
        const selected = (filters[facet.key] as (string | number)[]).map(String)
        const panelId = `${uid}-${facet.key}`
        return (
          <fieldset key={facet.key} className="border-b border-ink/10">
            <legend className="sr-only">{facet.label}</legend>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpen(isOpen ? open.filter((k) => k !== facet.key) : [...open, facet.key])}
              className="flex min-h-12 w-full items-center justify-between gap-2 py-3 text-left"
            >
              <span className="eyebrow !text-ink">
                {facet.label}
                {selected.length > 0 && <span className="ml-2 rounded-full bg-ink px-1.5 py-0.5 text-[0.6rem] text-ivory">{selected.length}</span>}
              </span>
              <ChevronDown size={15} className={cn('transition-transform', isOpen && 'rotate-180')} aria-hidden />
            </button>
            <div id={panelId} hidden={!isOpen} className="pb-4">
              <ul className={cn(facet.key === 'colour' ? 'grid grid-cols-2 gap-x-3 gap-y-1' : 'space-y-0.5')}>
                {facet.options.map((o) => {
                  const count = counts[facet.key].get(o.value) ?? 0
                  const checked = selected.includes(o.value)
                  const disabled = count === 0 && !checked
                  return (
                    <li key={o.value}>
                      <label className={cn('group flex min-h-9 cursor-pointer items-center gap-2.5 py-1', disabled && 'cursor-not-allowed opacity-40')}>
                        <input type="checkbox" className="peer sr-only" checked={checked} disabled={disabled} onChange={() => onToggle(facet.key, o.value)} />
                        <span
                          aria-hidden
                          className="flex h-4 w-4 shrink-0 items-center justify-center border border-ink/50 transition-colors peer-checked:border-ink peer-checked:bg-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-terracotta-ink"
                        >
                          <svg viewBox="0 0 12 12" className={cn('h-3 w-3 text-ivory', checked ? 'opacity-100' : 'opacity-0')}>
                            <path d="M2 6.4 4.8 9 10 3" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                        {o.swatch && <span aria-hidden className="h-3.5 w-3.5 shrink-0 rounded-full border border-ink/20" style={{ backgroundColor: o.swatch }} />}
                        <span className="flex-1 group-hover:text-ink">{o.label}</span>
                        <span className="text-xs tabular-nums text-graphite">{count}</span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            </div>
          </fieldset>
        )
      })}
    </div>
  )
}
