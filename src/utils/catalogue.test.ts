import { describe, expect, it } from 'vitest'
import { products } from '../data/products'
import { activeFilterCount, emptyFilters, facetCounts, filterProducts, parseFilters, productSearchText, serializeFilters, sortProducts, toggleValue } from './catalogue'

describe('catalogue URL state', () => {
  it('parses comma-separated multi-value filters and ignores invalid values', () => {
    const f = parseFilters(new URLSearchParams('material=marble,granite&colour=white&thickness=20,abc&sort=bogus&q=calacatta'))
    expect(f.material).toEqual(['marble', 'granite'])
    expect(f.colour).toEqual(['white'])
    expect(f.thickness).toEqual([20])
    expect(f.sort).toBe('featured')
    expect(f.q).toBe('calacatta')
  })

  it('round-trips through serializeFilters, omitting defaults', () => {
    const f = { ...emptyFilters, material: ['onyx' as const], finish: ['polished' as const], sort: 'name-desc' as const }
    const params = serializeFilters(f)
    expect(params.toString()).toBe('material=onyx&finish=polished&sort=name-desc')
    expect(parseFilters(params)).toEqual(f)
  })

  it('preserves unrelated params such as view', () => {
    const params = serializeFilters(emptyFilters, new URLSearchParams('view=list&material=marble'))
    expect(params.get('view')).toBe('list')
    expect(params.has('material')).toBe(false)
  })

  it('toggles values in a list', () => {
    expect(toggleValue(['a'], 'b')).toEqual(['a', 'b'])
    expect(toggleValue(['a', 'b'], 'a')).toEqual(['b'])
  })
})

describe('filterProducts', () => {
  it('has at least 32 demonstration products with unique slugs', () => {
    expect(products.length).toBeGreaterThanOrEqual(32)
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length)
  })

  it('filters by material (OR within a facet)', () => {
    const res = filterProducts(products, { ...emptyFilters, material: ['quartzite', 'limestone', 'sandstone'] })
    expect(res.length).toBeGreaterThan(0)
    expect(res.every((p) => ['quartzite', 'limestone', 'sandstone'].includes(p.material))).toBe(true)
  })

  it('combines facets with AND', () => {
    const res = filterProducts(products, { ...emptyFilters, material: ['marble'], colour: ['black'] })
    expect(res.map((p) => p.slug)).toEqual(['nero-marquina'])
  })

  it('searches names and attributes (all terms must match)', () => {
    expect(filterProducts(products, { ...emptyFilters, q: 'calacatta' }).map((p) => p.slug).sort()).toEqual(['calacatta-gold', 'calacatta-venus-quartz'])
    const honedGreen = filterProducts(products, { ...emptyFilters, q: 'green honed' })
    expect(honedGreen.length).toBeGreaterThan(0)
    expect(honedGreen.map((p) => p.slug)).toEqual(expect.arrayContaining(['verde-guatemala', 'sea-pearl']))
    expect(honedGreen.every((p) => /green/.test(productSearchText(p)) && /honed/.test(productSearchText(p)))).toBe(true)
    expect(filterProducts(products, { ...emptyFilters, q: 'no-such-stone-xyz' })).toEqual([])
  })

  it('counts facets excluding the facet itself', () => {
    const f = { ...emptyFilters, material: ['marble' as const] }
    const counts = facetCounts(products, f, 'material')
    expect(counts.get('granite')).toBe(products.filter((p) => p.material === 'granite').length)
    expect(activeFilterCount(f)).toBe(1)
  })
})

describe('sortProducts', () => {
  it('sorts by name both ways', () => {
    const asc = sortProducts(products, 'name-asc').map((p) => p.name)
    expect(asc).toEqual([...asc].sort((a, b) => a.localeCompare(b)))
    expect(sortProducts(products, 'name-desc')[0].name).toBe(asc[asc.length - 1])
  })
  it('puts featured ranks first', () => {
    expect(sortProducts(products, 'featured')[0].featuredRank).toBe(1)
  })
  it('puts new arrivals first', () => {
    const s = sortProducts(products, 'newest')
    expect(s[0].isNew).toBe(true)
  })
})
