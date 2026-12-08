import type { FinishSlug, Product, Slab } from '../types'
import { siteConfig } from '../config/site'
import { applicationBySlug, availabilityLabels, collectionBySlug, colourBySlug, finishBySlug, materialNames, slabStatusLabels } from '../data/taxonomy'
import { getMaterial } from '../data/materials'
import { PdfDocument, loadJpeg } from './pdf'
import { formatDate, formatDimensions, slabArea } from './format'

const INK: [number, number, number] = [40, 40, 36]
const GRAPHITE: [number, number, number] = [104, 104, 98]
const TERRA: [number, number, number] = [167, 111, 81]
const SAND: [number, number, number] = [199, 182, 158]

export const DEMO_DISCLAIMER =
  'DEMONSTRATION SPECIFICATION — generated from illustrative catalogue data. Not verified manufacturer or supplier data. Confirm all values with a sample, the physical slab and your fabricator before specifying.'

function header(doc: PdfDocument, title: string, subtitle: string) {
  doc.rect(0, 0, doc.width, 841.89, { fill: [252, 251, 248] })
  doc.text(48, 56, siteConfig.brand.name.toUpperCase(), { font: 'bold', size: 10, color: INK })
  doc.text(48, 70, siteConfig.brand.tagline, { font: 'serifItalic', size: 10, color: GRAPHITE })
  doc.text(doc.width - 200, 56, 'MATERIAL SPECIFICATION', { font: 'bold', size: 8, color: TERRA })
  doc.text(doc.width - 200, 70, `Generated ${formatDate(new Date().toISOString())}`, { size: 8, color: GRAPHITE })
  doc.line(48, 84, doc.width - 48, 84, { width: 0.8, color: INK })
  doc.text(48, 128, title, { font: 'serif', size: 30, color: INK })
  doc.text(48, 148, subtitle, { font: 'serifItalic', size: 12, color: GRAPHITE })
  doc.rect(48, 162, doc.width - 96, 34, { fill: [246, 236, 226], stroke: TERRA, width: 0.6 })
  doc.paragraph(58, 175, DEMO_DISCLAIMER, doc.width - 116, { size: 7.5, color: [120, 70, 45], leading: 10 })
}

function table(doc: PdfDocument, x: number, y: number, w: number, rows: [string, string][]) {
  let cy = y
  for (const [k, v] of rows) {
    doc.text(x, cy, k.toUpperCase(), { font: 'bold', size: 7, color: GRAPHITE })
    const end = doc.paragraph(x + 120, cy, v, w - 120, { size: 9.5, color: INK, leading: 13 })
    cy = Math.max(cy + 16, end + 3)
    doc.line(x, cy - 9, x + w, cy - 9, { width: 0.3, color: SAND, dash: [2, 2] })
  }
  return cy
}

function footer(doc: PdfDocument) {
  doc.line(48, 800, doc.width - 48, 800, { width: 0.5, color: SAND })
  doc.text(48, 814, `${siteConfig.brand.name} · ${siteConfig.brand.siteUrl.replace(/^https?:\/\//, '')}`, { size: 7.5, color: GRAPHITE })
  doc.text(doc.width - 230, 814, 'Natural stone varies. Images are illustrative.', { font: 'italic', size: 7.5, color: GRAPHITE })
}

export async function buildProductSpec(product: Product, opts: { finish?: FinishSlug; thicknessMm?: number } = {}): Promise<Uint8Array> {
  const doc = new PdfDocument().addPage()
  const material = getMaterial(product.material)
  header(doc, product.name, `${materialNames[product.material]} · ${collectionBySlug[product.collection].name} collection`)

  const img = await loadJpeg(product.images.slabSmall, 700)
  let y = 214
  if (img) {
    const w = doc.width - 96
    const h = (w * img.height) / img.width
    doc.image(img, 48, y, w, h)
    doc.rect(48, y, w, h, { stroke: INK, width: 0.6 })
    doc.text(52, y + h + 12, 'Illustrative rendering of the stone character — every natural slab is unique.', { font: 'italic', size: 7.5, color: GRAPHITE })
    y += h + 34
  }

  y = doc.paragraph(48, y, product.description, doc.width - 96, { font: 'serif', size: 11, leading: 15 }) + 8

  const rows: [string, string][] = [
    ['Material', `${materialNames[product.material]}${material ? ` (${material.family === 'engineered' ? 'engineered' : 'natural stone'})` : ''}`],
    ['Colour family', product.colours.map((c) => colourBySlug[c].name).join(', ')],
    ['Veining', product.veining],
    ['Typical origin', product.origin],
    ['Selected finish', opts.finish ? finishBySlug[opts.finish].name : 'Not selected'],
    ['Available finishes', product.finishes.map((f) => finishBySlug[f].name).join(', ')],
    ['Selected thickness', opts.thicknessMm ? `${opts.thicknessMm} mm` : 'Not selected'],
    ['Available thicknesses', product.thicknesses.map((t) => `${t} mm`).join(', ')],
    ['Applications', product.applications.map((a) => applicationBySlug[a].name).join(', ')],
    ['Availability', `${availabilityLabels[product.availability]} (demonstration status)`],
  ]
  y = table(doc, 48, y + 6, doc.width - 96, rows)

  if (y > 690) {
    footer(doc)
    doc.addPage()
    y = 60
  }
  doc.text(48, y + 8, 'Care & maintenance', { font: 'serif', size: 14 })
  y += 26
  for (const c of product.care) y = doc.paragraph(58, y, `• ${c}`, doc.width - 116, { size: 9, leading: 12.5 }) + 2
  if (material) {
    y += 6
    doc.text(48, y + 6, 'General material notes', { font: 'serif', size: 14 })
    y += 24
    for (const l of material.limitations.slice(0, 3)) y = doc.paragraph(58, y, `• ${l}`, doc.width - 116, { size: 9, leading: 12.5 }) + 2
  }
  footer(doc)
  return doc.build({ title: `${product.name} — specification (demonstration)`, author: siteConfig.brand.name })
}

export async function buildSlabSpec(slab: Slab, product: Product): Promise<Uint8Array> {
  const doc = new PdfDocument().addPage()
  header(doc, `Slab ${slab.id}`, `${product.name} · ${materialNames[product.material]}`)
  const img = await loadJpeg(slab.imageSmall, 700)
  let y = 214
  if (img) {
    const w = doc.width - 96
    const h = (w * img.height) / img.width
    doc.image(img, 48, y, w, h)
    doc.rect(48, y, w, h, { stroke: INK, width: 0.6 })
    y += h + 30
  }
  table(doc, 48, y, doc.width - 96, [
    ['Slab ID', slab.id],
    ['Lot', slab.lot],
    ['Stone', product.name],
    ['Dimensions', `${formatDimensions(slab.lengthMm, slab.heightMm)} (approx. ${slabArea(slab).toFixed(2)} m²)`],
    ['Thickness', `${slab.thicknessMm} mm`],
    ['Finish', finishBySlug[slab.finish].name],
    ['Status', `${slabStatusLabels[slab.status]} (demonstration inventory)`],
    ['Bookmatched', slab.bookmatched ? `Yes — pair with ${slab.pairSlug?.toUpperCase()}` : 'No'],
    ['Arrival', formatDate(slab.arrivedOn)],
  ])
  footer(doc)
  return doc.build({ title: `Slab ${slab.id} (demonstration)`, author: siteConfig.brand.name })
}
