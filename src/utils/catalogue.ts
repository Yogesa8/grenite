import type { ApplicationSlug, Availability, CollectionSlug, ColourSlug, FinishSlug, MaterialSlug, Product } from '../types'
import { applicationBySlug, colourBySlug, finishBySlug, materialNames } from '../data/taxonomy'

export type SortKey = 'featured' | 'name-asc' | 'name-desc' | 'newest'

export const sortOptions: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'name-asc', label: 'Name A–Z' },
  { value: 'name-desc', label: 'Name Z–A' },
  { value: 'newest', label: 'New Arrivals' },
]

export interface ProductFilters {
  q: string
  material: MaterialSlug[]
  colour: ColourSlug[]
  finish: FinishSlug[]
  application: ApplicationSlug[]
  origin: string[]
  thickness: number[]
  availability: Availability[]
  collection: CollectionSlug[]
  sort: SortKey
}

export type ListFilterKey = Exclude<keyof ProductFilters, 'q' | 'sort'>

export const listFilterKeys: ListFilterKey[] = ['material', 'colour', 'finish', 'application', 'origin', 'thickness', 'availability', 'collection']

export const emptyFilters: ProductFilters = {
  q: '',
  material: [],
  colour: [],
  finish: [],
  application: [],
  origin: [],
  thickness: [],
  availability: [],
  collection: [],
  sort: 'featured',
}

const splitList = (v: string | null) =>
  (v ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

export function parseFilters(params: URLSearchParams): ProductFilters {
  const sort = params.get('sort') as SortKey | null
  return {
    q: params.get('q') ?? '',
    material: splitList(params.get('material')) as MaterialSlug[],
    colour: splitList(params.get('colour')) as ColourSlug[],
    finish: splitList(params.get('finish')) as FinishSlug[],
    application: splitList(params.get('application')) as ApplicationSlug[],
    origin: splitList(params.get('origin')),
    thickness: splitList(params.get('thickness'))
      .map(Number)
      .filter((n) => Number.isFinite(n) && n > 0),
    availability: splitList(params.get('availability')) as Availability[],
    collection: splitList(params.get('collection')) as CollectionSlug[],
    sort: sort && sortOptions.some((o) => o.value === sort) ? sort : 'featured',
  }
}

export function serializeFilters(f: ProductFilters, base?: URLSearchParams): URLSearchParams {
  const p = new URLSearchParams(base)
  const set = (k: string, v: string) => (v ? p.set(k, v) : p.delete(k))
  set('q', f.q.trim())
  for (const key of listFilterKeys) set(key, (f[key] as (string | number)[]).join(','))
  set('sort', f.sort === 'featured' ? '' : f.sort)
  return p
}

export function toggleValue<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
}

/** Text used by the catalogue search — names plus relevant attributes. */
export function productSearchText(p: Product): string {
  return [
    p.name,
    materialNames[p.material],
    p.material,
    p.origin,
    p.summary,
    p.veining,
    p.collection,
    ...p.character,
    ...p.colours.map((c) => colourBySlug[c]?.name ?? c),
    ...p.finishes.map((f) => finishBySlug[f]?.name ?? f),
    ...p.applications.map((a) => applicationBySlug[a]?.name ?? a),
  ]
    .join(' ')
    .toLowerCase()
}

export function matchesQuery(text: string, q: string): boolean {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
  return terms.every((t) => text.includes(t))
}

export function filterProducts(list: Product[], f: ProductFilters): Product[] {
  return list.filter((p) => {
    if (f.q && !matchesQuery(productSearchText(p), f.q)) return false
    if (f.material.length && !f.material.includes(p.material)) return false
    if (f.colour.length && !p.colours.some((c) => f.colour.includes(c))) return false
    if (f.finish.length && !p.finishes.some((x) => f.finish.includes(x))) return false
    if (f.application.length && !p.applications.some((a) => f.application.includes(a))) return false
    if (f.origin.length && !f.origin.includes(p.origin)) return false
    if (f.thickness.length && !p.thicknesses.some((t) => f.thickness.includes(t))) return false
    if (f.availability.length && !f.availability.includes(p.availability)) return false
    if (f.collection.length && !f.collection.includes(p.collection)) return false
    return true
  })
}

export function sortProducts(list: Product[], sort: SortKey): Product[] {
  const out = [...list]
  switch (sort) {
    case 'name-asc':
      return out.sort((a, b) => a.name.localeCompare(b.name))
    case 'name-desc':
      return out.sort((a, b) => b.name.localeCompare(a.name))
    case 'newest':
      return out.sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.addedOn.localeCompare(a.addedOn))
    case 'featured':
    default:
      return out.sort((a, b) => (a.featuredRank ?? 999) - (b.featuredRank ?? 999) || a.name.localeCompare(b.name))
  }
}

export function activeFilterCount(f: ProductFilters): number {
  return listFilterKeys.reduce((n, k) => n + (f[k] as unknown[]).length, 0) + (f.q ? 1 : 0)
}

/** Counts how many products in `list` match each option of a facet, ignoring that facet's own selection. */
export function facetCounts(list: Product[], f: ProductFilters, key: ListFilterKey): Map<string, number> {
  const others = filterProducts(list, { ...f, [key]: [] })
  const counts = new Map<string, number>()
  for (const p of others) {
    const values: (string | number)[] =
      key === 'material' ? [p.material]
      : key === 'colour' ? p.colours
      : key === 'finish' ? p.finishes
      : key === 'application' ? p.applications
      : key === 'origin' ? [p.origin]
      : key === 'thickness' ? p.thicknesses
      : key === 'availability' ? [p.availability]
      : [p.collection]
    for (const v of values) counts.set(String(v), (counts.get(String(v)) ?? 0) + 1)
  }
  return counts
}
