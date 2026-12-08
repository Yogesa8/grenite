// Converts licensed source photographs (assets-src/photos/*.jpg) into responsive WebP sets,
// writes src/data/photo-manifest.json (dimensions, tone, credits) and derives the pencil-sketch
// version of the kitchen used by the "Sketch to Space" comparison slider.
// Usage: node scripts/process-photos.mjs [--force] [--only=key1,key2]
// Owner-supplied replacements are applied via scripts/apply-image-replacements.mjs (npm run images:apply).
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = path.join(root, 'assets-src/photos')
const outDir = path.join(root, 'public/images/photos')
const manifestPath = path.join(root, 'src/data/photo-manifest.json')
const force = process.argv.includes('--force')
const only = new Set((process.argv.find((a) => a.startsWith('--only='))?.split('=')[1] ?? '').split(',').filter(Boolean))
const forceKey = (key) => force || only.has(key)
const SIZES = [640, 1280, 1920]

mkdirSync(outDir, { recursive: true })
const sources = JSON.parse(readFileSync(path.join(srcDir, 'SOURCES.json'), 'utf8'))
const sourceByFile = new Map(sources.map((s) => [s.file, s]))
const replacementsPath = path.join(srcDir, 'REPLACEMENTS.json')
const replacements = existsSync(replacementsPath) ? JSON.parse(readFileSync(replacementsPath, 'utf8')) : {}

const toHex = (v) => Math.round(v).toString(16).padStart(2, '0')

async function writeSet(input, key, width) {
  for (const size of SIZES) {
    const target = path.join(outDir, `${key}-${size}.webp`)
    if (!forceKey(key) && existsSync(target)) continue
    await sharp(input).resize({ width: Math.min(size, width), withoutEnlargement: true }).webp({ quality: 78, effort: 5 }).toFile(target)
  }
}

const manifest = {}
for (const file of readdirSync(srcDir).filter((f) => f.endsWith('.jpg')).sort()) {
  const key = file.replace(/\.jpg$/, '')
  const input = path.join(srcDir, file)
  const img = sharp(input).rotate()
  const meta = await img.metadata()
  const { dominant } = await sharp(input).resize(64).stats()
  const stats = await sharp(input).resize(32).stats()
  const avg = stats.channels.slice(0, 3).map((c) => c.mean)
  await writeSet(input, key, meta.width)
  const replaced = replacements[key]
  const src = replaced
    ? { title: sourceByFile.get(file)?.title ?? key, author: 'Site owner', source: replaced.source, pageUrl: '', license: replaced.license }
    : (sourceByFile.get(file) ?? {})
  manifest[key] = {
    width: meta.width,
    height: meta.height,
    tone: `#${avg.map(toHex).join('')}`,
    dominant: `#${toHex(dominant.r)}${toHex(dominant.g)}${toHex(dominant.b)}`,
    title: src.title ?? key,
    author: src.author ?? 'unknown',
    source: src.source ?? 'unknown',
    pageUrl: src.pageUrl ?? '',
    license: src.license ?? 'unknown',
  }
  console.log('✓', key)
}

// ── Pencil-sketch derivation (same composition as the photograph) ─────────────
async function pencilSketch(key, outKey) {
  const input = path.join(srcDir, `${key}.jpg`)
  const W = 1920
  const base = sharp(input).rotate().resize({ width: W })
  const { data: gray, info } = await base.clone().grayscale().raw().toBuffer({ resolveWithObject: true })
  const { width, height } = info
  // Colour-dodge of grayscale over its blurred inverse gives a graphite-like line drawing.
  const inv = Buffer.from(gray.map((v) => 255 - v))
  const blurred = await sharp(inv, { raw: { width, height, channels: 1 } }).blur(9).extractChannel(0).raw().toBuffer()
  // Sobel edges reinforce architectural lines.
  const edges = new Float32Array(width * height)
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x
      const gx = -gray[i - width - 1] - 2 * gray[i - 1] - gray[i + width - 1] + gray[i - width + 1] + 2 * gray[i + 1] + gray[i + width + 1]
      const gy = -gray[i - width - 1] - 2 * gray[i - width] - gray[i - width + 1] + gray[i + width - 1] + 2 * gray[i + width] + gray[i + width + 1]
      edges[i] = Math.sqrt(gx * gx + gy * gy)
    }
  }
  const paper = [246, 243, 235]
  const ink = [52, 50, 46]
  const out = Buffer.alloc(width * height * 3)
  for (let i = 0; i < width * height; i++) {
    const b = blurred[i]
    let dodge = b >= 255 ? 255 : Math.min(255, (gray[i] * 255) / (255 - b))
    dodge = Math.pow(dodge / 255, 2.2) // deepen strokes
    const e = Math.min(1, Math.max(0, (edges[i] - 60) / 260))
    let t = Math.min(dodge, 1 - e * 0.85) // 1 = paper, 0 = ink
    // Light hatching noise for a hand-made feel.
    const hatch = ((((i % width) + Math.floor(i / width)) % 7) === 0 ? 0.04 : 0) * (1 - t)
    t = Math.max(0, Math.min(1, t + hatch))
    out[i * 3] = ink[0] + (paper[0] - ink[0]) * t
    out[i * 3 + 1] = ink[1] + (paper[1] - ink[1]) * t
    out[i * 3 + 2] = ink[2] + (paper[2] - ink[2]) * t
  }
  const sketch = await sharp(out, { raw: { width, height, channels: 3 } }).png().toBuffer()
  await writeSet(sketch, outKey, width)
  manifest[outKey] = {
    ...manifest[key],
    width,
    height,
    tone: '#f1ede4',
    dominant: '#f1ede4',
    title: `Pencil-sketch rendering derived from "${manifest[key].title}"`,
  }
  console.log('✓ sketch', outKey)
}

// A supplied sketch (assets-src/photos/kitchen-marble-island-sketch.jpg) wins over the derived one.
if (manifest['kitchen-marble-island-sketch']) {
  console.log('• using supplied kitchen-marble-island-sketch (not derived)')
} else {
  if (only.has('kitchen-marble-island')) only.add('kitchen-marble-island-sketch')
  await pencilSketch('kitchen-marble-island', 'kitchen-marble-island-sketch')
}
// The sketch slider needs both images at identical proportions: re-export the photo at the sketch width too.
manifest['kitchen-marble-island'].width = manifest['kitchen-marble-island-sketch'].width
manifest['kitchen-marble-island'].height = manifest['kitchen-marble-island-sketch'].height

writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n')
console.log(`Wrote ${Object.keys(manifest).length} entries to src/data/photo-manifest.json`)
