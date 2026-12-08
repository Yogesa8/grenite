import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import type { FinishSlug, ShortlistItem } from '../types'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useToast } from './ToastContext'
import { productBySlug } from '../data/products'
import { slabBySlug } from '../data/slabs'

export const SHORTLIST_KEY = 'terrastone:shortlist'
export const COMPARE_KEY = 'terrastone:compare'
export const MAX_COMPARE = 3

type Kind = ShortlistItem['kind']

interface ShortlistApi {
  items: ShortlistItem[]
  count: number
  has: (kind: Kind, slug: string) => boolean
  add: (kind: Kind, slug: string, opts?: { finish?: FinishSlug; thicknessMm?: number; silent?: boolean }) => void
  remove: (kind: Kind, slug: string) => void
  toggle: (kind: Kind, slug: string, opts?: { finish?: FinishSlug; thicknessMm?: number }) => void
  update: (kind: Kind, slug: string, patch: Partial<Pick<ShortlistItem, 'finish' | 'thicknessMm'>>) => void
  clear: () => void
  importItems: (items: Pick<ShortlistItem, 'kind' | 'slug'>[]) => number
  compare: string[]
  toggleCompare: (slug: string) => boolean
  setCompare: (slugs: string[]) => void
}

const ShortlistContext = createContext<ShortlistApi | null>(null)

const exists = (kind: Kind, slug: string) => (kind === 'product' ? productBySlug.has(slug) : slabBySlug.has(slug))
const nameOf = (kind: Kind, slug: string) => (kind === 'product' ? productBySlug.get(slug)?.name : `Slab ${slabBySlug.get(slug)?.id}`) ?? slug

export function ShortlistProvider({ children }: { children: ReactNode }) {
  const [rawItems, setItems] = useLocalStorage<ShortlistItem[]>(SHORTLIST_KEY, [])
  const [rawCompare, setCompareState] = useLocalStorage<string[]>(COMPARE_KEY, [])
  const { notify } = useToast()

  // Ignore stale entries that no longer exist in the catalogue.
  const items = useMemo(() => (Array.isArray(rawItems) ? rawItems.filter((i) => exists(i.kind, i.slug)) : []), [rawItems])
  const compare = useMemo(() => (Array.isArray(rawCompare) ? rawCompare.filter((s) => productBySlug.has(s)).slice(0, MAX_COMPARE) : []), [rawCompare])

  const has = useCallback((kind: Kind, slug: string) => items.some((i) => i.kind === kind && i.slug === slug), [items])

  const add = useCallback<ShortlistApi['add']>(
    (kind, slug, opts = {}) => {
      if (!exists(kind, slug)) return
      setItems((prev) => {
        const list = Array.isArray(prev) ? prev : []
        const idx = list.findIndex((i) => i.kind === kind && i.slug === slug)
        if (idx >= 0) {
          const next = [...list]
          next[idx] = { ...next[idx], finish: opts.finish ?? next[idx].finish, thicknessMm: opts.thicknessMm ?? next[idx].thicknessMm }
          return next
        }
        return [...list, { kind, slug, addedAt: new Date().toISOString(), finish: opts.finish, thicknessMm: opts.thicknessMm }]
      })
      if (!opts.silent) notify(`${nameOf(kind, slug)} saved to your shortlist`, { action: { label: 'View', to: '/shortlist' } })
    },
    [setItems, notify],
  )

  const remove = useCallback<ShortlistApi['remove']>(
    (kind, slug) => {
      setItems((prev) => (Array.isArray(prev) ? prev : []).filter((i) => !(i.kind === kind && i.slug === slug)))
      if (kind === 'product') setCompareState((c) => (Array.isArray(c) ? c : []).filter((s) => s !== slug))
      notify(`${nameOf(kind, slug)} removed from your shortlist`, { tone: 'info' })
    },
    [setItems, setCompareState, notify],
  )

  const toggle = useCallback<ShortlistApi['toggle']>((kind, slug, opts) => (has(kind, slug) ? remove(kind, slug) : add(kind, slug, opts)), [has, add, remove])

  const update = useCallback<ShortlistApi['update']>(
    (kind, slug, patch) => setItems((prev) => (Array.isArray(prev) ? prev : []).map((i) => (i.kind === kind && i.slug === slug ? { ...i, ...patch } : i))),
    [setItems],
  )

  const clear = useCallback(() => {
    setItems([])
    setCompareState([])
    notify('Shortlist cleared', { tone: 'info' })
  }, [setItems, setCompareState, notify])

  const importItems = useCallback<ShortlistApi['importItems']>(
    (incoming) => {
      const fresh = incoming.filter((i, idx) => exists(i.kind, i.slug) && !items.some((x) => x.kind === i.kind && x.slug === i.slug) && incoming.findIndex((y) => y.kind === i.kind && y.slug === i.slug) === idx)
      if (fresh.length) {
        setItems((prev) => {
          const list = Array.isArray(prev) ? [...prev] : []
          for (const i of fresh) if (!list.some((x) => x.kind === i.kind && x.slug === i.slug)) list.push({ kind: i.kind, slug: i.slug, addedAt: new Date().toISOString() })
          return list
        })
      }
      return fresh.length
    },
    [items, setItems],
  )

  const toggleCompare = useCallback(
    (slug: string) => {
      if (compare.includes(slug)) {
        setCompareState(compare.filter((s) => s !== slug))
        return true
      }
      if (compare.length >= MAX_COMPARE) {
        notify(`You can compare up to ${MAX_COMPARE} products — remove one first.`, { tone: 'info' })
        return false
      }
      setCompareState([...compare, slug])
      return true
    },
    [compare, setCompareState, notify],
  )

  const setCompare = useCallback((slugs: string[]) => setCompareState(slugs.filter((s) => productBySlug.has(s)).slice(0, MAX_COMPARE)), [setCompareState])

  const value = useMemo<ShortlistApi>(
    () => ({ items, count: items.length, has, add, remove, toggle, update, clear, importItems, compare, toggleCompare, setCompare }),
    [items, has, add, remove, toggle, update, clear, importItems, compare, toggleCompare, setCompare],
  )

  return <ShortlistContext.Provider value={value}>{children}</ShortlistContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useShortlist(): ShortlistApi {
  const ctx = useContext(ShortlistContext)
  if (!ctx) throw new Error('useShortlist must be used inside ShortlistProvider')
  return ctx
}
