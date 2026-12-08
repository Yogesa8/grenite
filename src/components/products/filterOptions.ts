import type { ListFilterKey, ProductFilters } from '../../utils/catalogue'
import { products } from '../../data/products'
import { applications, availabilityLabels, collections, colours, finishes, materialNames } from '../../data/taxonomy'

export interface FacetOption {
  value: string
  label: string
  swatch?: string
}

export interface Facet {
  key: ListFilterKey
  label: string
  options: FacetOption[]
}

const origins = Array.from(new Set(products.map((p) => p.origin))).sort((a, b) => a.localeCompare(b))
const thicknesses = Array.from(new Set(products.flatMap((p) => p.thicknesses))).sort((a, b) => a - b)

export const facets: Facet[] = [
  { key: 'material', label: 'Material', options: Object.entries(materialNames).map(([value, label]) => ({ value, label })) },
  { key: 'colour', label: 'Colour', options: colours.map((c) => ({ value: c.slug, label: c.name, swatch: c.tone })) },
  { key: 'finish', label: 'Surface finish', options: finishes.map((f) => ({ value: f.slug, label: f.name })) },
  { key: 'application', label: 'Application', options: applications.map((a) => ({ value: a.slug, label: a.name })) },
  { key: 'origin', label: 'Origin', options: origins.map((o) => ({ value: o, label: o })) },
  { key: 'thickness', label: 'Thickness', options: thicknesses.map((t) => ({ value: String(t), label: `${t} mm` })) },
  { key: 'availability', label: 'Availability', options: Object.entries(availabilityLabels).map(([value, label]) => ({ value, label })) },
  { key: 'collection', label: 'Collection', options: collections.map((c) => ({ value: c.slug, label: c.name })) },
]

export const facetByKey = Object.fromEntries(facets.map((f) => [f.key, f])) as Record<ListFilterKey, Facet>

export function optionLabel(key: ListFilterKey, value: string | number): string {
  return facetByKey[key]?.options.find((o) => o.value === String(value))?.label ?? String(value)
}

/** Toggle a value inside one facet of the filters, returning a new filter object. */
export function toggleFacet(f: ProductFilters, key: ListFilterKey, value: string): ProductFilters {
  if (key === 'thickness') {
    const n = Number(value)
    const list = f.thickness.includes(n) ? f.thickness.filter((v) => v !== n) : [...f.thickness, n]
    return { ...f, thickness: list }
  }
  const list = f[key] as string[]
  return { ...f, [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] }
}
