// Generates procedural stone imagery into public/images/stones and public/images/slabs.
// Usage: node scripts/stones/generate.mjs [--force] [--only=products|slabs|hero]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { availableParallelism } from 'node:os'
import { existsSync, mkdirSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'
import sharp from 'sharp'
import { createNoise } from './noise.mjs'
import { SHADERS } from './shaders.mjs'
import { RECIPES } from './recipes.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const outStones = path.join(root, 'public/images/stones')
const outSlabs = path.join(root, 'public/images/slabs')

function seedFrom(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619)
  return h >>> 0
}

async function render(job) {
  const recipe = RECIPES[job.recipe]
  if (!recipe) throw new Error(`No recipe for ${job.recipe}`)
  const N = createNoise(seedFrom(job.recipe))
  const shade = SHADERS[recipe.shader](recipe, N)
  const ss = job.ss ?? 1.5
  const W = Math.round(job.width * ss)
  const H = Math.round(job.height * ss)
  const buf = Buffer.alloc(W * H * 3)
  const out = [0, 0, 0]
  const [x0, y0, x1, y1] = job.region
  for (let j = 0; j < H; j++) {
    const y = y0 + ((j + 0.5) / H) * (y1 - y0)
    for (let i = 0; i < W; i++) {
      const x = x0 + ((i + 0.5) / W) * (x1 - x0)
      shade(x, y, out)
      const o = (j * W + i) * 3
      buf[o] = out[0] < 0 ? 0 : out[0] > 255 ? 255 : out[0]
      buf[o + 1] = out[1] < 0 ? 0 : out[1] > 255 ? 255 : out[1]
      buf[o + 2] = out[2] < 0 ? 0 : out[2] > 255 ? 255 : out[2]
    }
  }
  const img = sharp(buf, { raw: { width: W, height: H, channels: 3 } })
  const full = await img.resize(job.width, job.height, { kernel: 'lanczos3' }).toBuffer()
  for (const size of job.sizes) {
    const h = Math.round((job.height * size) / job.width)
    await sharp(full, { raw: { width: job.width, height: job.height, channels: 3 } })
      .resize(size, h, { kernel: 'lanczos3' })
      .webp({ quality: 80, effort: 5 })
      .toFile(job.out.replace('{w}', String(size)))
  }
  return job.out
}

if (!isMainThread) {
  parentPort.on('message', async (job) => {
    try {
      await render(job)
      parentPort.postMessage({ ok: true, out: job.out })
    } catch (e) {
      parentPort.postMessage({ ok: false, out: job.out, error: String(e?.stack ?? e) })
    }
  })
} else {
  const args = process.argv.slice(2)
  const force = args.includes('--force')
  const only = args.find((a) => a.startsWith('--only='))?.split('=')[1]
  mkdirSync(outStones, { recursive: true })
  mkdirSync(outSlabs, { recursive: true })
  const jobs = []

  if (!only || only === 'products') {
    for (const slug of Object.keys(RECIPES)) {
      jobs.push({ recipe: slug, region: [0, 0, 2, 1], width: 1400, height: 700, sizes: [1400, 700], out: path.join(outStones, `${slug}-slab-{w}.webp`) })
      jobs.push({ recipe: slug, region: [0.82, 0.32, 1.17, 0.67], width: 900, height: 900, sizes: [900, 450], ss: 1.25, out: path.join(outStones, `${slug}-close-{w}.webp`) })
    }
  }
  if (!only || only === 'hero') {
    jobs.push({ recipe: 'calacatta-gold', region: [0.55, 0, 1.15, 1], width: 1080, height: 1800, sizes: [1080, 720], ss: 1.25, out: path.join(outStones, `hero-calacatta-{w}.webp`) })
    jobs.push({ recipe: 'nero-marquina', region: [0.2, 0.1, 0.8, 0.9], width: 1200, height: 1600, sizes: [1200, 600], ss: 1.25, out: path.join(outStones, `story-nero-{w}.webp`) })
  }
  if (!only || only === 'slabs') {
    const { slabs } = await import(pathToFileURL(path.join(root, 'src/data/slabs.ts')).href)
    for (const s of slabs) {
      const width = 1400
      const height = Math.round((width * s.heightMm) / s.lengthMm)
      const span = 2.2
      const ox = (s.seed % 7) * 0.9 + 0.3
      const oy = ((s.seed * 3) % 5) * 0.6
      jobs.push({ recipe: s.productSlug, region: [ox, oy, ox + span, oy + (span * height) / width], width, height, sizes: [1400, 700], out: path.join(outSlabs, `${s.slug}-{w}.webp`) })
    }
  }

  const pending = jobs.filter((j) => force || !existsSync(j.out.replace('{w}', String(j.sizes[0]))))
  console.log(`Rendering ${pending.length} of ${jobs.length} stone images…`)
  const n = Math.max(1, Math.min(availableParallelism() - 1, pending.length))
  let next = 0
  let done = 0
  let failed = 0
  const t0 = Date.now()
  await Promise.all(
    Array.from({ length: n }, () =>
      new Promise((resolve) => {
        const w = new Worker(new URL(import.meta.url))
        const feed = () => {
          if (next >= pending.length) {
            w.terminate().then(resolve)
            return
          }
          w.postMessage(pending[next++])
        }
        w.on('message', (m) => {
          done++
          if (!m.ok) {
            failed++
            console.error('FAILED', m.out, m.error)
          } else console.log(`[${done}/${pending.length}] ${path.basename(m.out)}`)
          feed()
        })
        feed()
      }),
    ),
  )
  console.log(`Done in ${((Date.now() - t0) / 1000).toFixed(1)}s, ${failed} failed.`)
  if (failed) process.exitCode = 1
}
