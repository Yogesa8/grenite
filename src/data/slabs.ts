import type { CollectionSlug, FinishSlug, Slab, SlabStatus } from '../types/index.ts'

// Demonstration slab inventory. Replace with a live inventory feed (see docs/INTEGRATION.md).
// This module is also imported by scripts/stones/generate.mjs, so it must stay dependency-free.

type Row = [
  id: string,
  productSlug: string,
  lengthMm: number,
  heightMm: number,
  thicknessMm: number,
  finish: FinishSlug,
  status: SlabStatus,
  collection: CollectionSlug,
  arrivedOn: string,
  seed: number,
  pairId?: string,
  mirrored?: boolean,
]

const rows: Row[] = [
  ['TS-CG-2417-A', 'calacatta-gold', 3150, 1850, 20, 'polished', 'available', 'signature', '2026-10-02', 11, 'TS-CG-2417-B'],
  ['TS-CG-2417-B', 'calacatta-gold', 3150, 1850, 20, 'polished', 'available', 'signature', '2026-10-02', 11, 'TS-CG-2417-A', true],
  ['TS-CG-2431', 'calacatta-gold', 3080, 1790, 30, 'honed', 'reserved', 'signature', '2026-09-14', 23],
  ['TS-CW-1180', 'carrara-white', 3000, 1800, 20, 'polished', 'available', 'classic', '2026-06-11', 5],
  ['TS-CW-1192', 'carrara-white', 2950, 1750, 30, 'honed', 'available', 'classic', '2026-08-29', 17],
  ['TS-SV-3012-A', 'statuario-venato', 3100, 1900, 20, 'polished', 'incoming', 'premium', '2026-12-20', 8, 'TS-SV-3012-B'],
  ['TS-SV-3012-B', 'statuario-venato', 3100, 1900, 20, 'polished', 'incoming', 'premium', '2026-12-20', 8, 'TS-SV-3012-A', true],
  ['TS-NM-0874', 'nero-marquina', 2900, 1700, 20, 'polished', 'available', 'classic', '2026-05-19', 3],
  ['TS-NM-0881-A', 'nero-marquina', 2950, 1750, 20, 'honed', 'available', 'classic', '2026-07-07', 19, 'TS-NM-0881-B'],
  ['TS-NM-0881-B', 'nero-marquina', 2950, 1750, 20, 'honed', 'available', 'classic', '2026-07-07', 19, 'TS-NM-0881-A', true],
  ['TS-BG-5521', 'black-galaxy', 3100, 1900, 30, 'polished', 'available', 'classic', '2026-03-30', 2],
  ['TS-BG-5530', 'black-galaxy', 3050, 1850, 20, 'leathered', 'available', 'classic', '2026-09-03', 13],
  ['TS-AW-3304', 'alaska-white', 3200, 1950, 30, 'polished', 'available', 'essentials', '2026-04-15', 6],
  ['TS-TM-6610-A', 'taj-mahal', 3200, 1900, 20, 'polished', 'available', 'signature', '2026-10-21', 9, 'TS-TM-6610-B'],
  ['TS-TM-6610-B', 'taj-mahal', 3200, 1900, 20, 'polished', 'available', 'signature', '2026-10-21', 9, 'TS-TM-6610-A', true],
  ['TS-TM-6618', 'taj-mahal', 3150, 1880, 30, 'leathered', 'reserved', 'signature', '2026-08-08', 27],
  ['TS-PG-7702', 'patagonia', 3000, 1850, 20, 'polished', 'reserved', 'premium', '2026-07-24', 4],
  ['TS-AC-2209', 'arabescato-corchia', 2900, 1800, 20, 'polished', 'available', 'premium', '2026-06-27', 15],
  ['TS-VG-4410', 'verde-guatemala', 2800, 1650, 20, 'polished', 'available', 'premium', '2026-11-02', 21],
  ['TS-HO-9001-A', 'honey-onyx', 2700, 1600, 20, 'polished', 'available', 'premium', '2026-09-26', 12, 'TS-HO-9001-B'],
  ['TS-HO-9001-B', 'honey-onyx', 2700, 1600, 20, 'polished', 'available', 'premium', '2026-09-26', 12, 'TS-HO-9001-A', true],
  ['TS-ED-1450', 'emperador-dark', 2850, 1700, 20, 'polished', 'available', 'classic', '2026-02-20', 26],
  ['TS-BP-8120', 'blue-pearl', 3000, 1800, 30, 'polished', 'available', 'premium', '2026-07-12', 14],
  ['TS-FU-7340', 'fusion', 3100, 1850, 20, 'polished', 'incoming', 'premium', '2026-12-28', 18],
  ['TS-IT-3301', 'ivory-travertine', 2900, 1600, 30, 'filled', 'available', 'classic', '2026-05-05', 1],
  ['TS-CV-1001', 'calacatta-venus-quartz', 3200, 1600, 20, 'polished', 'available', 'signature', '2026-11-10', 22],
]

const toSlug = (id: string) => id.toLowerCase()

export const slabs: Slab[] = rows.map(([id, productSlug, lengthMm, heightMm, thicknessMm, finish, status, collection, arrivedOn, seed, pairId, mirrored]) => {
  const slug = toSlug(id)
  // Mirrored halves reuse the partner render, flipped in the asset pipeline.
  return {
    id,
    slug,
    productSlug,
    lengthMm,
    heightMm,
    thicknessMm,
    finish,
    status,
    collection,
    bookmatched: Boolean(pairId),
    pairSlug: pairId ? toSlug(pairId) : undefined,
    mirrored: mirrored ?? false,
    lot: `LOT ${id.split('-')[1]}-${String(seed).padStart(3, '0')}`,
    arrivedOn,
    seed,
    image: `/images/slabs/${slug}-1400.webp`,
    imageSmall: `/images/slabs/${slug}-700.webp`,
    imageLarge: `/images/slabs/${slug}-2800.webp`,
  }
})

export const slabBySlug = new Map(slabs.map((s) => [s.slug, s]))

export function getSlab(slug: string | undefined): Slab | undefined {
  return slug ? slabBySlug.get(slug) : undefined
}

export function slabsForProduct(productSlug: string): Slab[] {
  return slabs.filter((s) => s.productSlug === productSlug)
}
