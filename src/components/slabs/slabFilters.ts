import type { CollectionSlug, ColourSlug, MaterialSlug, Slab, SlabStatus } from '../../types'
import { productBySlug } from '../../data/products'
import { materialNames } from '../../data/taxonomy'

export type SlabSort = 'default' | 'newest' | 'largest' | 'id'

export interface SlabFilters {
  q: string
  material: MaterialSlug[]
  colour: ColourSlug[]
  status: SlabStatus[]
  collection: CollectionSlug[]
  bookmatched: boolean
  sort: SlabSort
}

const list = (v: string | null) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean)
const SORTS: SlabSort[] = ['default', 'newest', 'largest', 'id']

export function parseSlabFilters(p: URLSearchParams): SlabFilters {
  const sort = p.get('sort') as SlabSort | null
  return {
    q: p.get('q') ?? '',
    material: list(p.get('material')) as MaterialSlug[],
    colour: list(p.get('colour')) as ColourSlug[],
    status: list(p.get('status')) as SlabStatus[],
    collection: list(p.get('collection')) as CollectionSlug[],
    bookmatched: p.get('bookmatched') === '1',
    sort: sort && SORTS.includes(sort) ? sort : 'default',
  }
}

export function serializeSlabFilters(f: SlabFilters): URLSearchParams {
  const p = new URLSearchParams()
  if (f.q.trim()) p.set('q', f.q.trim())
  if (f.material.length) p.set('material', f.material.join(','))
  if (f.colour.length) p.set('colour', f.colour.join(','))
  if (f.status.length) p.set('status', f.status.join(','))
  if (f.collection.length) p.set('collection', f.collection.join(','))
  if (f.bookmatched) p.set('bookmatched', '1')
  if (f.sort !== 'default') p.set('sort', f.sort)
  return p
}

export function filterSlabs(all: Slab[], f: SlabFilters): Slab[] {
  const terms = f.q.toLowerCase().split(/\s+/).filter(Boolean)
  const out = all.filter((s) => {
    const p = productBySlug.get(s.productSlug)
    if (!p) return false
    if (terms.length) {
      const text = [s.id, s.lot, p.name, materialNames[p.material], s.finish, s.bookmatched ? 'bookmatched' : ''].join(' ').toLowerCase()
      if (!terms.every((t) => text.includes(t))) return false
    }
    if (f.material.length && !f.material.includes(p.material)) return false
    if (f.colour.length && !p.colours.some((c) => f.colour.includes(c))) return false
    if (f.status.length && !f.status.includes(s.status)) return false
    if (f.collection.length && !f.collection.includes(s.collection)) return false
    if (f.bookmatched && !s.bookmatched) return false
    return true
  })
  switch (f.sort) {
    case 'newest':
      return out.sort((a, b) => b.arrivedOn.localeCompare(a.arrivedOn) || a.id.localeCompare(b.id))
    case 'largest':
      return out.sort((a, b) => b.lengthMm * b.heightMm - a.lengthMm * a.heightMm)
    case 'id':
      return out.sort((a, b) => a.id.localeCompare(b.id))
    default:
      return out
  }
}

export const slabFilterCount = (f: SlabFilters) => f.material.length + f.colour.length + f.status.length + f.collection.length + (f.bookmatched ? 1 : 0) + (f.q ? 1 : 0)
