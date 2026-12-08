import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent as RKeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Clock, Search, X } from 'lucide-react'
import type { SearchResult } from '../../types'
import { search, searchSuggestions } from '../../utils/search'
import { useFocusTrap } from '../../hooks/useFocusTrap'
import { useScrollLock } from '../../hooks/useScrollLock'
import { readStorage } from '../../hooks/useLocalStorage'
import { cn } from '../../utils/format'

const RECENT_KEY = 'terrastone:recent-searches'
const typeLabels: Record<SearchResult['type'], string> = { product: 'Products', material: 'Materials', slab: 'Slabs', project: 'Projects', page: 'Pages' }

export default function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  return createPortal(<AnimatePresence>{open && <SearchPanel onClose={onClose} />}</AnimatePresence>, document.body)
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listId = useId()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [recent, setRecent] = useState<string[]>(() => readStorage<string[]>(RECENT_KEY, []))
  useFocusTrap(ref, true, onClose)
  useScrollLock(true)

  const results = useMemo(() => search(query), [query])
  useEffect(() => setActive(0), [query])

  const rememberQuery = (q: string) => {
    const t = q.trim()
    if (!t) return
    const next = [t, ...recent.filter((r) => r.toLowerCase() !== t.toLowerCase())].slice(0, 6)
    setRecent(next)
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next))
    } catch {
      /* ignore */
    }
  }

  const go = (r: SearchResult) => {
    rememberQuery(query)
    onClose()
    navigate(r.href)
  }

  const onKeyDown = (e: RKeyboardEvent) => {
    if (!results.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => (a + 1) % results.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => (a - 1 + results.length) % results.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const r = results[active]
      if (r) go(r)
    }
  }

  useEffect(() => {
    document.getElementById(`${listId}-opt-${active}`)?.scrollIntoView({ block: 'nearest' })
  }, [active, listId])

  let lastType = ''
  return (
    <motion.div ref={ref} role="dialog" aria-modal="true" aria-label="Search" className="fixed inset-0 z-[85] flex flex-col bg-ivory/[0.985] backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} data-lenis-prevent>
      <div className="bg-grid border-b border-ink/10">
        <div className="container-x flex items-center gap-4 py-6 sm:py-10">
          <Search size={26} strokeWidth={1.3} className="shrink-0 text-graphite" aria-hidden />
          <label htmlFor="global-search" className="sr-only">
            Search stones, materials, slabs and projects
          </label>
          <input
            ref={inputRef}
            id="global-search"
            data-autofocus
            type="search"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls={listId}
            aria-activedescendant={results.length ? `${listId}-opt-${active}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search marble, granite, slabs, projects…"
            className="min-w-0 flex-1 bg-transparent font-serif text-3xl outline-none placeholder:text-graphite/60 sm:text-5xl"
          />
          <button type="button" onClick={onClose} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-ink/5" aria-label="Close search">
            <X size={22} />
          </button>
        </div>
      </div>
      <div className="container-x flex-1 overflow-y-auto py-8">
        {!query.trim() && (
          <div className="grid gap-10 md:grid-cols-2">
            <div>
              <p className="eyebrow">Recent searches</p>
              {recent.length ? (
                <ul className="mt-4 space-y-1">
                  {recent.map((r) => (
                    <li key={r}>
                      <button type="button" onClick={() => setQuery(r)} className="flex min-h-10 items-center gap-3 text-lg hover:text-terracotta-ink">
                        <Clock size={15} className="text-graphite" aria-hidden /> {r}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-graphite">Your recent searches will appear here.</p>
              )}
              {recent.length > 0 && (
                <button
                  type="button"
                  className="link-underline mt-3 text-xs uppercase tracking-[0.16em] text-graphite"
                  onClick={() => {
                    setRecent([])
                    localStorage.removeItem(RECENT_KEY)
                  }}
                >
                  Clear recent
                </button>
              )}
            </div>
            <div>
              <p className="eyebrow">Suggestions</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {searchSuggestions.map((s) => (
                  <li key={s}>
                    <button type="button" className="chip" onClick={() => setQuery(s)}>
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
              <p className="hand mt-8 -rotate-1 text-xl text-terracotta-ink">tip: press ↑ ↓ then Enter</p>
            </div>
          </div>
        )}
        {query.trim() && results.length === 0 && (
          <div className="py-16 text-center" role="status">
            <p className="font-serif text-3xl">Nothing found for “{query}”</p>
            <p className="mt-3 text-graphite">Try a stone name, colour, finish or room — e.g. “honed white” or “kitchen”.</p>
          </div>
        )}
        <ul id={listId} role="listbox" aria-label="Search results" className={cn(!results.length && 'hidden')}>
          {results.map((r, i) => {
            const showHeading = r.type !== lastType
            lastType = r.type
            return (
              <li key={r.href} role="presentation">
                {showHeading && (
                  <p className="eyebrow mb-2 mt-6 first:mt-0" aria-hidden>
                    {typeLabels[r.type]}
                  </p>
                )}
                <div
                  id={`${listId}-opt-${i}`}
                  role="option"
                  aria-selected={i === active}
                  tabIndex={-1}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(r)}
                  className={cn('flex cursor-pointer items-center gap-4 border-b border-ink/10 px-2 py-3 transition-colors', i === active && 'bg-limestone/60')}
                >
                  <span className="h-12 w-12 shrink-0 overflow-hidden bg-limestone" style={{ backgroundColor: r.tone }}>
                    {r.image && <img src={r.image} alt="" className="h-full w-full object-cover" loading="lazy" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-serif text-xl">{r.title}</span>
                    <span className="block truncate text-sm text-graphite">{r.subtitle}</span>
                  </span>
                  <ArrowUpRight size={18} className="shrink-0 text-graphite" aria-hidden />
                </div>
              </li>
            )
          })}
        </ul>
        <p className="sr-only" role="status" aria-live="polite">
          {query.trim() ? `${results.length} results` : ''}
        </p>
      </div>
    </motion.div>
  )
}
