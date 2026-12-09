import { useId, useMemo, useState } from 'react'
import { Check, LayoutGrid, List, Search, X } from 'lucide-react'
import type { ApplicationSlug, MaterialSlug, Product } from '../../types'
import { products } from '../../data/products'
import { finishBySlug, materialNames } from '../../data/taxonomy'
import { cn } from '../../utils/format'
import { previewFinish } from './useSurfaceTextures'

type View = 'grid' | 'list'
type Sort = 'suggested' | 'name'

export const suits = (p: Product, apps: ApplicationSlug[]) => p.applications.some((a) => apps.includes(a))

interface StonePanelProps {
  surfaceLabel: string
  applications: ApplicationSlug[]
  /** Stone currently on the active surface. */
  selected?: string
  /** A/B mode: the second stone, and whether clicks pick it. */
  stoneB?: string
  pickingB: boolean
  onPick: (slug: string) => void
  disabled?: boolean
}

const materialOrder = Object.keys(materialNames) as MaterialSlug[]

export function StonePanel({ surfaceLabel, applications, selected, stoneB, pickingB, onPick, disabled }: StonePanelProps) {
  const [query, setQuery] = useState('')
  const [material, setMaterial] = useState<MaterialSlug | 'all'>('all')
  const [view, setView] = useState<View>('grid')
  const [sort, setSort] = useState<Sort>('suggested')
  const searchId = useId()
  const listId = useId()

  const available = useMemo(() => materialOrder.filter((m) => products.some((p) => p.material === m)), [])

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    const out = products.filter(
      (p) =>
        (material === 'all' || p.material === material) &&
        (!q || p.name.toLowerCase().includes(q) || materialNames[p.material].toLowerCase().includes(q) || p.colours.some((c) => c.includes(q))),
    )
    return out.sort((a, b) => {
      if (sort === 'suggested') {
        const d = Number(suits(b, applications)) - Number(suits(a, applications))
        if (d) return d
      }
      return a.name.localeCompare(b.name)
    })
  }, [query, material, sort, applications])

  const resetFilters = () => {
    setQuery('')
    setMaterial('all')
  }

  return (
    <section aria-labelledby={`${listId}-h`} className={cn('flex min-h-0 flex-col', disabled && 'pointer-events-none opacity-50')} aria-disabled={disabled || undefined}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={`${listId}-h`} className="font-serif text-2xl text-ink">
          Stone library
        </h2>
        <p className="text-xs text-graphite" aria-live="polite">
          {list.length} {list.length === 1 ? 'stone' : 'stones'}
        </p>
      </div>
      <p className="mt-1 text-sm text-graphite">
        {pickingB ? (
          <>
            Choose stone <strong className="font-semibold text-ink">B</strong> for the {surfaceLabel.toLowerCase()}.
          </>
        ) : (
          <>
            Applying to the <strong className="font-semibold text-ink">{surfaceLabel.toLowerCase()}</strong>.
          </>
        )}
      </p>

      <div className="mt-4 flex items-center gap-2">
        <label htmlFor={searchId} className="relative block flex-1">
          <span className="sr-only">Search stones</span>
          <Search size={15} strokeWidth={1.6} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-graphite" aria-hidden />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, stone or colour"
            className="field !pl-9 !py-2.5 text-sm"
            autoComplete="off"
          />
        </label>
        <div className="flex shrink-0 border border-ink/20" role="group" aria-label="Layout">
          {(['grid', 'list'] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              aria-pressed={view === v}
              aria-label={v === 'grid' ? 'Grid view' : 'List view'}
              className={cn('grid h-10 w-10 place-items-center transition-colors', view === v ? 'bg-ink text-ivory' : 'text-graphite hover:text-ink')}
            >
              {v === 'grid' ? <LayoutGrid size={15} strokeWidth={1.6} aria-hidden /> : <List size={16} strokeWidth={1.6} aria-hidden />}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <div className="scrollbar-none -mx-1 flex flex-1 gap-1.5 overflow-x-auto px-1 py-1" role="group" aria-label="Filter by material">
          {(['all', ...available] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMaterial(m)}
              aria-pressed={material === m}
              className={cn('chip shrink-0 whitespace-nowrap !text-xs', material === m && '!border-ink !bg-ink !text-ivory')}
            >
              {m === 'all' ? 'All stone' : materialNames[m]}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between gap-3 text-xs text-graphite">
        <label className="flex items-center gap-2">
          <span>Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="border-b border-ink/25 bg-transparent py-1 pr-1 text-ink focus:border-ink focus:outline-none">
            <option value="suggested">Suited first</option>
            <option value="name">Name A–Z</option>
          </select>
        </label>
        <span className="flex items-center gap-1.5">
          <Check size={12} strokeWidth={2} className="text-olive-ink" aria-hidden /> suited to this surface
        </span>
      </div>

      <div className="mt-3 max-h-[26rem] min-h-0 flex-1 overflow-y-auto overscroll-contain border-t border-ink/10 pt-3 lg:max-h-[max(18rem,calc(100vh-var(--header-h)-21rem))] lg:pr-1" data-lenis-prevent>
        {list.length === 0 ? (
          <div className="py-10 text-center">
            <p className="font-serif text-xl text-ink">No stones match that search.</p>
            <button type="button" onClick={resetFilters} className="link-underline mt-3 text-sm text-terracotta-ink">
              Clear search and filters
            </button>
          </div>
        ) : (
          <ul id={listId} className={cn(view === 'grid' ? 'grid grid-cols-3 gap-x-3 gap-y-4 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-3' : 'divide-y divide-ink/10')}>
            {list.map((p) => {
              const isA = p.slug === selected
              const isB = p.slug === stoneB
              const active = pickingB ? isB : isA
              const finish = previewFinish(p.slug)
              const meta = `${materialNames[p.material]}${finish ? ` · ${finishBySlug[finish].name}` : ''}`
              const ok = suits(p, applications)
              const badge = pickingB ? (isA ? 'A' : isB ? 'B' : null) : null
              return (
                <li key={p.slug}>
                  <button
                    type="button"
                    onClick={() => onPick(p.slug)}
                    aria-pressed={active}
                    aria-label={`${p.name}, ${meta}${ok ? ', suited to this surface' : ''}`}
                    className={cn('group w-full text-left', view === 'list' && 'flex items-center gap-3 py-2.5')}
                  >
                    <span
                      className={cn(
                        'relative block overflow-hidden bg-limestone ring-offset-2 ring-offset-ivory transition-shadow',
                        view === 'grid' ? 'aspect-square' : 'h-14 w-14 shrink-0',
                        active ? 'ring-2 ring-ink' : 'ring-1 ring-ink/10 group-hover:ring-ink/40',
                      )}
                      style={{ backgroundColor: p.tone }}
                    >
                      <img src={p.images.closeupSmall} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      {active && (
                        <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-ink text-ivory" aria-hidden>
                          <Check size={12} strokeWidth={2.4} />
                        </span>
                      )}
                      {badge && (
                        <span className="absolute left-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-ivory text-[11px] font-bold text-ink shadow" aria-hidden>
                          {badge}
                        </span>
                      )}
                    </span>
                    <span className={cn('block min-w-0', view === 'grid' && 'mt-2')}>
                      <span className="flex items-start gap-1 text-sm font-semibold leading-snug text-ink">
                        <span className="min-w-0 flex-1">{p.name}</span>
                        {ok && <Check size={13} strokeWidth={2} className="mt-0.5 shrink-0 text-olive-ink" aria-hidden />}
                      </span>
                      <span className="mt-0.5 block text-xs text-graphite">{meta}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
      {(query || material !== 'all') && list.length > 0 && (
        <button type="button" onClick={resetFilters} className="mt-3 inline-flex items-center gap-1.5 self-start text-xs text-graphite hover:text-ink">
          <X size={12} aria-hidden /> Clear filters
        </button>
      )}
    </section>
  )
}
