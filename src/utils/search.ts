import type { SearchResult } from '../types'
import { products, productBySlug } from '../data/products'
import { materials } from '../data/materials'
import { projects } from '../data/projects'
import { slabs } from '../data/slabs'
import { photos } from '../data/photos'
import { materialNames, projectCategoryNames, slabStatusLabels } from '../data/taxonomy'
import { productSearchText } from './catalogue'

interface Entry {
  result: SearchResult
  name: string
  text: string
}

const pages: SearchResult[] = [
  { type: 'page', title: 'The Material Studio', subtitle: 'Preview stones in a kitchen, bathroom, living room or lobby', href: '/visualizer' },
  { type: 'page', title: 'Colour explorer', subtitle: 'Find stones by colour family', href: '/colours' },
  { type: 'page', title: 'Material comparison', subtitle: 'Compare up to three materials side by side', href: '/materials/compare' },
  { type: 'page', title: 'Contact & quotations', subtitle: 'Request a quote, sample or consultation', href: '/contact' },
  { type: 'page', title: 'About TerraStone', subtitle: 'Philosophy, craftsmanship and material selection', href: '/about' },
]

let index: Entry[] | null = null

function buildIndex(): Entry[] {
  const entries: Entry[] = []
  for (const p of products)
    entries.push({
      name: p.name.toLowerCase(),
      text: productSearchText(p),
      result: { type: 'product', title: p.name, subtitle: `${materialNames[p.material]} · ${p.summary}`, href: `/products/${p.slug}`, image: p.images.closeupSmall, tone: p.tone },
    })
  for (const m of materials) {
    const hero = productBySlug.get(m.heroProduct)
    entries.push({
      name: m.name.toLowerCase(),
      text: [m.name, m.slug, m.tagline, m.formation, ...m.characteristics].join(' ').toLowerCase(),
      result: { type: 'material', title: m.name, subtitle: m.tagline, href: `/materials/${m.slug}`, image: hero?.images.closeupSmall, tone: hero?.tone },
    })
  }
  for (const pr of projects) {
    const photo = photos[pr.cover]
    entries.push({
      name: pr.title.toLowerCase(),
      text: [pr.title, pr.location, pr.summary, ...pr.categories.map((c) => projectCategoryNames[c]), ...pr.materials.map((s) => productBySlug.get(s)?.name ?? s)].join(' ').toLowerCase(),
      result: { type: 'project', title: pr.title, subtitle: `${pr.location} · ${pr.categories.map((c) => projectCategoryNames[c]).join(', ')}`, href: `/projects/${pr.slug}`, image: photo ? `${photo.base}-640.webp` : undefined, tone: photo?.tone },
    })
  }
  for (const s of slabs) {
    const p = productBySlug.get(s.productSlug)
    entries.push({
      name: s.id.toLowerCase(),
      text: [s.id, s.lot, p?.name, p?.material, s.finish, s.bookmatched ? 'bookmatched bookmatch pair' : '', slabStatusLabels[s.status]].join(' ').toLowerCase(),
      result: { type: 'slab', title: `${s.id} — ${p?.name ?? ''}`, subtitle: `${s.lengthMm} × ${s.heightMm} mm · ${s.thicknessMm}mm · ${slabStatusLabels[s.status]}`, href: `/slabs/${s.slug}`, image: s.imageSmall, tone: p?.tone },
    })
  }
  for (const pg of pages) entries.push({ name: pg.title.toLowerCase(), text: `${pg.title} ${pg.subtitle}`.toLowerCase(), result: pg })
  return entries
}

export function search(query: string, limitPerType = 6): SearchResult[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  index ??= buildIndex()
  const terms = q.split(/\s+/)
  const scored: { r: SearchResult; score: number }[] = []
  for (const e of index) {
    if (!terms.every((t) => e.text.includes(t) || e.name.includes(t))) continue
    let score = 0
    if (e.name === q) score += 100
    if (e.name.startsWith(q)) score += 50
    if (e.name.includes(q)) score += 20
    score += terms.filter((t) => e.name.includes(t)).length * 5
    scored.push({ r: e.result, score })
  }
  scored.sort((a, b) => b.score - a.score)
  const perType = new Map<string, number>()
  const out: SearchResult[] = []
  for (const { r } of scored) {
    const c = perType.get(r.type) ?? 0
    if (c >= limitPerType) continue
    perType.set(r.type, c + 1)
    out.push(r)
  }
  const order = ['product', 'material', 'slab', 'project', 'page']
  return out.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type))
}

export const searchSuggestions = ['Calacatta', 'Black granite', 'Bookmatched', 'Travertine', 'Kitchen', 'Honed', 'Onyx', 'Green']
