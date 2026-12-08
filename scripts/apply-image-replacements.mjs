// Applies replacement images supplied by the site owner (generated, enhanced or photographed).
//
//   assets-src/replace/photos/<photo-key>.(jpg|jpeg|png|webp)   e.g. kitchen-marble-island.png
//   assets-src/replace/stones/<product-slug>-slab.(…)           full slab, any size (cropped to 2:1)
//   assets-src/replace/stones/<product-slug>-close.(…)          close-up texture (cropped to 1:1)
//   assets-src/replace/slabs/<slab-slug>.(…)                    inventory slab, e.g. ts-cg-2417-a.jpg
//   assets-src/replace/other/og-default.(…)                     social share (Open Graph) image
//
// Usage: npm run images:apply      (see docs/IMAGE-PROMPTS.md for prompts and target sizes)
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const R = (...p) => path.join(root, ...p)
const EXT = /\.(jpe?g|png|webp)$/i
const list = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => EXT.test(f)) : [])
const base = (f) => f.replace(EXT, '')

async function webpSet(input, outPattern, width, height, sizes, { flop = false } = {}) {
  for (const w of sizes) {
    const h = Math.round((height * w) / width)
    let img = sharp(input).rotate().resize(w, h, { fit: 'cover', position: 'attention' })
    if (flop) img = img.flop()
    await img.webp({ quality: 80, effort: 5 }).toFile(outPattern.replace('{w}', String(w)))
  }
}

let changed = 0

// ── Photos ──────────────────────────────────────────────────────────────────
const photoDir = R('assets-src/replace/photos')
const photoKeys = []
const replacementsLog = R('assets-src/photos/REPLACEMENTS.json')
const log = existsSync(replacementsLog) ? JSON.parse(readFileSync(replacementsLog, 'utf8')) : {}
for (const f of list(photoDir)) {
  const key = base(f)
  const target = R('assets-src/photos', `${key}.jpg`)
  const backupDir = R('assets-src/photos/_original')
  mkdirSync(backupDir, { recursive: true })
  if (existsSync(target) && !existsSync(path.join(backupDir, `${key}.jpg`))) copyFileSync(target, path.join(backupDir, `${key}.jpg`))
  await sharp(path.join(photoDir, f)).rotate().resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 90 }).toFile(target)
  log[key] = { suppliedFile: f, appliedAt: new Date().toISOString(), source: 'Supplied by site owner', license: 'Owned or licensed by the site owner' }
  photoKeys.push(key)
  console.log('photo  ✓', key)
}
if (photoKeys.length) {
  writeFileSync(replacementsLog, JSON.stringify(log, null, 2) + '\n')
  execFileSync(process.execPath, [R('scripts/process-photos.mjs'), `--only=${photoKeys.join(',')}`], { stdio: 'inherit' })
  changed += photoKeys.length
}

// ── Product stones ──────────────────────────────────────────────────────────
for (const f of list(R('assets-src/replace/stones'))) {
  const name = base(f)
  const src = R('assets-src/replace/stones', f)
  if (name.endsWith('-slab')) await webpSet(src, R('public/images/stones', `${name}-{w}.webp`), 1400, 700, [1400, 700])
  else if (name.endsWith('-close')) await webpSet(src, R('public/images/stones', `${name}-{w}.webp`), 900, 900, [900, 450])
  else {
    console.warn(`stones ✗ ${f}: name must end with -slab or -close`)
    continue
  }
  console.log('stone  ✓', name)
  changed++
}

// ── Inventory slabs (bookmatched partners are mirrored automatically) ──────
const slabFiles = list(R('assets-src/replace/slabs'))
if (slabFiles.length) {
  const { slabs, slabBySlug } = await import(pathToFileURL(R('src/data/slabs.ts')).href)
  const supplied = new Set(slabFiles.map(base))
  for (const f of slabFiles) {
    const s = slabBySlug.get(base(f))
    if (!s) {
      console.warn(`slab   ✗ ${f}: unknown slab slug (expected one of ${slabs.map((x) => x.slug).join(', ')})`)
      continue
    }
    const W = 2800
    const H = Math.round((W * s.heightMm) / s.lengthMm)
    const src = R('assets-src/replace/slabs', f)
    await webpSet(src, R('public/images/slabs', `${s.slug}-{w}.webp`), W, H, [2800, 1400, 700])
    console.log('slab   ✓', s.slug)
    changed++
    if (s.pairSlug && !supplied.has(s.pairSlug)) {
      await webpSet(src, R('public/images/slabs', `${s.pairSlug}-{w}.webp`), W, H, [2800, 1400, 700], { flop: true })
      console.log('slab   ✓', s.pairSlug, '(mirrored bookmatch partner)')
    }
  }
}

// ── Other ───────────────────────────────────────────────────────────────────
for (const f of list(R('assets-src/replace/other'))) {
  const name = base(f)
  const src = R('assets-src/replace/other', f)
  if (name === 'og-default') await sharp(src).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 84 }).toFile(R('public/images/og-default.jpg'))
  else {
    console.warn(`other  ✗ ${f}: expected og-default (other site images are photos: see assets-src/replace/photos)`)
    continue
  }
  console.log('other  ✓', name)
  changed++
}

console.log(changed ? `\nApplied ${changed} replacement(s). Restart "npm run dev" or rebuild to see them.` : 'No replacement images found in assets-src/replace/. See docs/IMAGE-PROMPTS.md.')
