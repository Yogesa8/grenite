import { describe, expect, it } from 'vitest'
import { search } from './search'
import { products } from '../data/products'
import { slabs } from '../data/slabs'
import { projects } from '../data/projects'
import { materials } from '../data/materials'

describe('global search', () => {
  it('returns nothing for empty queries', () => {
    expect(search('   ')).toEqual([])
  })

  it('ranks the exact product first and links to its detail page', () => {
    const r = search('Nero Marquina')
    expect(r[0]).toMatchObject({ type: 'product', href: '/products/nero-marquina' })
  })

  it('finds materials, slabs and projects', () => {
    expect(search('granite').some((r) => r.type === 'material' && r.href === '/materials/granite')).toBe(true)
    expect(search('TS-CG-2417').some((r) => r.type === 'slab' && r.href === '/slabs/ts-cg-2417-a')).toBe(true)
    expect(search('kitchen').some((r) => r.type === 'project')).toBe(true)
  })

  it('groups results by type in a stable order', () => {
    const order = ['product', 'material', 'slab', 'project', 'page']
    const types = search('marble').map((r) => order.indexOf(r.type))
    expect(types).toEqual([...types].sort((a, b) => a - b))
  })

  it('only produces hrefs that point at real records', () => {
    const valid = new Set([
      ...products.map((p) => `/products/${p.slug}`),
      ...slabs.map((s) => `/slabs/${s.slug}`),
      ...projects.map((p) => `/projects/${p.slug}`),
      ...materials.map((m) => `/materials/${m.slug}`),
      '/visualizer',
      '/colours',
      '/materials/compare',
      '/contact',
      '/about',
    ])
    for (const q of ['a', 'e', 'stone', 'slab', 'white']) for (const r of search(q, 100)) expect(valid.has(r.href)).toBe(true)
  })
})
