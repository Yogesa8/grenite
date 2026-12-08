import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { products, productBySlug } from './products'
import { slabs, slabBySlug } from './slabs'
import { projects } from './projects'
import { materials } from './materials'
import { photos } from './photos'
import { applications, colours } from './taxonomy'
import { mainNav } from './navigation'
import { processSteps, aboutChapters } from './content'

const publicFile = (url: string) => path.resolve(__dirname, '../../public', url.replace(/^\//, ''))

describe('data integrity', () => {
  it('every product image exists on disk', () => {
    for (const p of products) for (const src of Object.values(p.images)) expect(existsSync(publicFile(src)), src).toBe(true)
  })

  it('every slab references a product, has images, and bookmatched pairs are mutual', () => {
    for (const s of slabs) {
      expect(productBySlug.has(s.productSlug), s.id).toBe(true)
      expect(existsSync(publicFile(s.image)), s.image).toBe(true)
      expect(existsSync(publicFile(s.imageSmall)), s.imageSmall).toBe(true)
      if (s.pairSlug) expect(slabBySlug.get(s.pairSlug)?.pairSlug).toBe(s.slug)
    }
  })

  it('every referenced photo key exists in the manifest and on disk', () => {
    const keys = new Set<string>([
      ...products.flatMap((p) => p.applicationPhotos),
      ...projects.flatMap((p) => [p.cover, ...p.gallery]),
      ...applications.map((a) => a.photo),
      ...processSteps.map((s) => s.photo),
      ...aboutChapters.map((c) => c.photo),
    ])
    for (const k of keys) {
      expect(photos[k], k).toBeDefined()
      for (const w of photos[k].sizes) expect(existsSync(publicFile(`${photos[k].base}-${w}.webp`)), k).toBe(true)
    }
  })

  it('projects reference real products and there are at least 12', () => {
    expect(projects.length).toBeGreaterThanOrEqual(12)
    for (const p of projects) for (const m of p.materials) expect(productBySlug.has(m), `${p.slug} → ${m}`).toBe(true)
  })

  it('materials, colours and nav swatches reference real products', () => {
    for (const m of materials) expect(productBySlug.has(m.heroProduct), m.slug).toBe(true)
    for (const c of colours) expect(productBySlug.has(c.swatchProduct), c.slug).toBe(true)
    expect(materials.map((m) => m.slug).sort()).toEqual(['granite', 'limestone', 'marble', 'onyx', 'quartz', 'quartzite', 'sandstone', 'travertine'])
  })

  it('every colour family has matching products', () => {
    for (const c of colours) expect(products.some((p) => p.colours.includes(c.slug)), c.slug).toBe(true)
  })

  it('navigation links are internal and never "#"', () => {
    const links = mainNav.flatMap((n) => [n.to, ...(n.links ?? []).map((l) => l.to)])
    for (const l of links) {
      expect(l.startsWith('/')).toBe(true)
      expect(l).not.toBe('#')
    }
  })
})
