import { CAM, VIEW, bbox, type Pt, type SurfaceLayer } from './geometry'

// Perspective-correct texture mapping on a canvas: for every scene pixel inside a surface's bounding box
// we invert the camera projection to find the world point on that plane, then sample the stone slab image
// (bilinear, with mip levels to avoid shimmer in the distance). Slabs are bookmatched across the grid and
// optional grout lines are drawn for tiled surfaces.
//
// Photo scenes are relit from the photograph itself: a masked, heavily blurred copy of the photo gives the
// light falling on the surface (shadows, falloff, window light) and anything brighter than neutral – or any
// fine highlight – is added back as a reflection. Veins and grout of the original material are too fine to
// survive the blur, so they do not ghost through the new stone.
//
// The result is a JPEG data URL placed in the SVG scene, so a preview can be exported to PNG without
// external resources.

interface Mip {
  w: number
  h: number
  data: Uint8ClampedArray
}

interface Shade {
  /** Fine luminance of the photo inside the layer bounding box. */
  fine: Float32Array
  /** Masked, downsampled photo luminance with mask coverage. */
  lowL: Float32Array
  lowA: Float32Array
  lw: number
  lh: number
  scale: number
}

const sourceCache = new Map<string, Promise<Mip[]>>()
const imageCache = new Map<string, Promise<HTMLImageElement>>()
const shadeCache = new Map<string, Promise<Shade>>()
const layerCache = new Map<string, Promise<string>>()
const M_PER_UNIT = 1.6

function loadImage(src: string): Promise<HTMLImageElement> {
  let p = imageCache.get(src)
  if (!p) {
    p = new Promise((resolve, reject) => {
      const img = new Image()
      img.decoding = 'async'
      img.onload = () => resolve(img)
      img.onerror = () => reject(new Error(`Could not load image ${src}`))
      img.src = src
    })
    p.catch(() => imageCache.delete(src))
    imageCache.set(src, p)
  }
  return p
}

function context(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('Canvas unavailable')
  return { c, ctx }
}

function loadSource(src: string): Promise<Mip[]> {
  let p = sourceCache.get(src)
  if (!p) {
    p = loadImage(src).then((img) => {
      const mips: Mip[] = []
      let w = img.naturalWidth
      let h = img.naturalHeight
      for (let level = 0; level < 5 && w >= 32; level++) {
        const { ctx } = context(w, h)
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(img, 0, 0, w, h)
        mips.push({ w, h, data: ctx.getImageData(0, 0, w, h).data })
        w = Math.round(w / 2)
        h = Math.round(h / 2)
      }
      return mips
    })
    p.catch(() => sourceCache.delete(src))
    sourceCache.set(src, p)
  }
  return p
}

function tracePath(ctx: CanvasRenderingContext2D, polys: Pt[][]) {
  for (const poly of polys) {
    poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.closePath()
  }
}

const lum = (d: Uint8ClampedArray, i: number) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]

function loadShade(layer: SurfaceLayer): Promise<Shade> {
  const shade = layer.shade!
  let p = shadeCache.get(layer.id)
  if (!p) {
    p = loadImage(shade.photo).then((img) => {
      const view = layer.view ?? VIEW
      const box = bbox(layer.clip, view)
      const sx = img.naturalWidth / view.width
      const sy = img.naturalHeight / view.height
      // Fine luminance.
      const fineCtx = context(box.w, box.h).ctx
      fineCtx.drawImage(img, box.x * sx, box.y * sy, box.w * sx, box.h * sy, 0, 0, box.w, box.h)
      const fd = fineCtx.getImageData(0, 0, box.w, box.h).data
      const fine = new Float32Array(box.w * box.h)
      for (let i = 0; i < fine.length; i++) fine[i] = lum(fd, i * 4)
      // Masked copy, halved repeatedly: alpha carries mask coverage so the average ignores other objects.
      let { c, ctx } = context(box.w, box.h)
      ctx.save()
      ctx.translate(-box.x, -box.y)
      ctx.beginPath()
      tracePath(ctx, layer.clip)
      if (layer.holes) tracePath(ctx, layer.holes)
      ctx.clip('evenodd')
      ctx.drawImage(img, 0, 0, view.width, view.height)
      ctx.restore()
      let w = box.w
      let h = box.h
      let scale = 1
      while (scale < shade.blur) {
        const nw = Math.max(1, Math.ceil(w / 2))
        const nh = Math.max(1, Math.ceil(h / 2))
        const next = context(nw, nh)
        next.ctx.imageSmoothingEnabled = true
        next.ctx.imageSmoothingQuality = 'high'
        next.ctx.drawImage(c, 0, 0, w, h, 0, 0, w / 2, h / 2)
        c = next.c
        ctx = next.ctx
        w = nw
        h = nh
        scale *= 2
      }
      const ld = ctx.getImageData(0, 0, w, h).data
      const lowL = new Float32Array(w * h)
      const lowA = new Float32Array(w * h)
      for (let i = 0; i < lowL.length; i++) {
        lowL[i] = lum(ld, i * 4)
        lowA[i] = ld[i * 4 + 3] / 255
      }
      return { fine, lowL, lowA, lw: w, lh: h, scale }
    })
    p.catch(() => shadeCache.delete(layer.id))
    shadeCache.set(layer.id, p)
  }
  return p
}

function sampleShade(s: Shade, x: number, y: number): number {
  const fx = Math.max(0, Math.min(s.lw - 1, x / s.scale - 0.5))
  const fy = Math.max(0, Math.min(s.lh - 1, y / s.scale - 0.5))
  // Coverage-weighted tent filter over a 4×4 neighbourhood: smooth, and never pulls in masked-out pixels.
  const cx = Math.floor(fx)
  const cy = Math.floor(fy)
  let num = 0
  let den = 0
  for (let j = cy - 1; j <= cy + 2; j++) {
    if (j < 0 || j >= s.lh) continue
    const wy = Math.max(0, 1 - Math.abs(fy - j) / 2)
    for (let i = cx - 1; i <= cx + 2; i++) {
      if (i < 0 || i >= s.lw) continue
      const wx = Math.max(0, 1 - Math.abs(fx - i) / 2)
      const k = j * s.lw + i
      const w = wx * wy * s.lowA[k]
      num += w * s.lowL[k]
      den += w
    }
  }
  return den > 1e-4 ? num / den : 0
}

function hexToRgb(hex: string): [number, number, number] {
  const v = hex.replace('#', '')
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)]
}

function sample(m: Mip, u: number, v: number, out: number[]) {
  // u, v in [0, 1)
  const x = u * (m.w - 1)
  const y = v * (m.h - 1)
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const x1 = Math.min(m.w - 1, x0 + 1)
  const y1 = Math.min(m.h - 1, y0 + 1)
  const fx = x - x0
  const fy = y - y0
  const d = m.data
  const i00 = (y0 * m.w + x0) * 4
  const i10 = (y0 * m.w + x1) * 4
  const i01 = (y1 * m.w + x0) * 4
  const i11 = (y1 * m.w + x1) * 4
  for (let c = 0; c < 3; c++) {
    const a = d[i00 + c] + (d[i10 + c] - d[i00 + c]) * fx
    const b = d[i01 + c] + (d[i11 + c] - d[i01 + c]) * fx
    out[c] = a + (b - a) * fy
  }
}

/** Bookmatch: alternate slabs are mirrored so veins flow across joints. */
function wrap(t: number) {
  const i = Math.floor(t)
  const f = t - i
  return (i & 1) === 0 ? f : 1 - f
}

function hash(x: number, y: number) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return (h ^ (h >>> 16)) >>> 0
}

type Mapper = (x: number, y: number, out: number[]) => boolean

/** Screen point → plane coordinates (U, V) in texture units. */
function mapperFor(layer: SurfaceLayer): Mapper {
  const plane = layer.plane
  if (plane.kind === 'horizontal') {
    const { vx, vy, f } = CAM
    return (x, y, out) => {
      const d = y - vy
      if (d <= 0.5) return false
      const Z = (f * plane.dy) / d
      out[0] = ((x - vx) * Z) / f
      out[1] = Z
      return true
    }
  }
  if (plane.kind === 'frontal') {
    const { vx, vy, f } = CAM
    return (x, y, out) => {
      out[0] = ((x - vx) * plane.z) / f
      out[1] = ((y - vy) * plane.z) / f
      return true
    }
  }
  const cam = layer.camera
  if (!cam) throw new Error(`Layer ${layer.id} needs a photo camera`)
  const s = Math.sin(cam.yaw)
  const c = Math.cos(cam.yaw)
  return (x, y, out) => {
    const dcx = x - cam.cx
    const dX = dcx * c - cam.f * s
    const dZ = dcx * s + cam.f * c
    const dY = y - cam.hy
    if (plane.kind === 'photo-floor') {
      if (dY <= 0.5) return false
      const t = plane.below / dY
      out[0] = (t * dX) / M_PER_UNIT
      out[1] = (t * dZ) / M_PER_UNIT
    } else if (plane.kind === 'photo-front') {
      if (dZ <= 0) return false
      const t = plane.z / dZ
      out[0] = (t * dX) / M_PER_UNIT
      out[1] = (t * dY) / M_PER_UNIT
    } else {
      if (dX * plane.x <= 0) return false
      const t = plane.x / dX
      out[0] = (-t * dZ) / M_PER_UNIT
      out[1] = (t * dY) / M_PER_UNIT
    }
    return true
  }
}

/**
 * Render one stone onto one surface layer. `glossScale` scales the photo's reflections for the chosen finish
 * (a honed or leathered stone keeps the light but loses most of the mirror-like highlights).
 */
export function renderLayer(layer: SurfaceLayer, src: string, glossScale = 1): Promise<string> {
  const key = `${layer.id}|${src}|${glossScale}`
  let p = layerCache.get(key)
  if (!p) {
    p = Promise.all([loadSource(src), layer.shade ? loadShade(layer) : Promise.resolve(null)]).then(([mips, shade]) =>
      draw(layer, mips, shade, glossScale),
    )
    p.catch(() => layerCache.delete(key))
    layerCache.set(key, p)
  }
  return p
}

function draw(layer: SurfaceLayer, mips: Mip[], shade: Shade | null, glossScale: number): string {
  const box = bbox(layer.clip, layer.view ?? VIEW)
  const { c: canvas, ctx } = context(box.w, box.h)
  const out = ctx.createImageData(box.w, box.h)
  const o = out.data
  const [sw, sd] = layer.slab ?? [2, 1]
  const [ox, oz] = layer.offset ?? [0, 0]
  const grout = layer.grout ? hexToRgb(layer.grout) : null
  const [tw, td] = layer.tile ?? [0, 0]
  const gw = 0.0028
  const px = [0, 0, 0]
  const W0 = mips[0].w
  const map = mapperFor(layer)
  const ref = layer.shade?.ref ?? 1
  const gloss = (layer.shade?.gloss ?? 0) * glossScale

  // Plane coordinates of the current and previous row give each pixel's footprint (mip level, grout softness).
  let prevU = new Float32Array(box.w + 1)
  let prevV = new Float32Array(box.w + 1)
  let prevOk = new Uint8Array(box.w + 1)
  let curU = new Float32Array(box.w + 1)
  let curV = new Float32Array(box.w + 1)
  let curOk = new Uint8Array(box.w + 1)
  const uv = [0, 0]
  const fill = (row: number, U: Float32Array, V: Float32Array, ok: Uint8Array) => {
    const y = box.y + row + 0.5
    for (let i = 0; i <= box.w; i++) {
      ok[i] = map(box.x + i + 0.5, y, uv) ? 1 : 0
      U[i] = uv[0]
      V[i] = uv[1]
    }
  }
  fill(-1, prevU, prevV, prevOk)

  for (let j = 0; j < box.h; j++) {
    fill(j, curU, curV, curOk)
    for (let i = 0; i < box.w; i++) {
      if (!curOk[i]) continue
      const X = curU[i]
      const V = curV[i]
      const okX = curOk[i + 1]
      const okY = prevOk[i]
      const dUx = okX ? curU[i + 1] - X : 0
      const dVx = okX ? curV[i + 1] - V : 0
      const dUy = okY ? X - prevU[i] : 0
      const dVy = okY ? V - prevV[i] : 0
      const footprintX = Math.max(1e-5, Math.abs(dUx), Math.abs(dUy))
      const footprintV = Math.max(1e-5, Math.abs(dVx), Math.abs(dVy))
      // Choose a mip level so one screen pixel covers roughly one texel.
      const texelsPerPx = (Math.max(Math.hypot(dUx, dVx), Math.hypot(dUy, dVy)) / sw) * W0
      const level = Math.min(mips.length - 1, Math.max(0, Math.floor(Math.log2(Math.max(1, texelsPerPx)))))

      if (tw > 0) {
        // Tiles: each tile is cut from its own part of the slab (and sometimes turned), rectangular tiles are
        // laid in a half bond – like a real floor rather than one image repeated.
        const tz = (V - oz) / td
        const iz = Math.floor(tz)
        const tx = (X - ox) / tw + (tw !== td && iz & 1 ? 0.5 : 0)
        const ix = Math.floor(tx)
        const fx = tx - ix
        const fz = tz - iz
        const h = hash(ix, iz)
        const ru = Math.min(1, tw / sw)
        const rv = Math.min(1, td / sd)
        const su = ((h & 1023) / 1023) * (1 - ru) + (h & 1024 ? 1 - fx : fx) * ru
        const sv = (((h >>> 11) & 1023) / 1023) * (1 - rv) + (h & 2097152 ? 1 - fz : fz) * rv
        sample(mips[level], su, sv, px)
        if (grout) {
          const dX = Math.min(fx, 1 - fx) * tw
          const dZ = Math.min(fz, 1 - fz) * td
          const aX = Math.max(0, Math.min(1, 1 - (dX - gw) / footprintX))
          const aZ = Math.max(0, Math.min(1, 1 - (dZ - gw) / footprintV))
          const a = Math.max(aX, aZ) * 0.8
          if (a > 0) {
            px[0] += (grout[0] - px[0]) * a
            px[1] += (grout[1] - px[1]) * a
            px[2] += (grout[2] - px[2]) * a
          }
        }
      } else {
        sample(mips[level], wrap((X - ox) / sw), wrap((V - oz) / sd), px)
      }

      if (shade) {
        const Lb = sampleShade(shade, i + 0.5, j + 0.5)
        const Lf = shade.fine[j * box.w + i]
        const diffuse = Math.min(1.04, Lb / ref)
        const reflection = gloss * (Math.max(0, Lb - ref) * 0.9 + Math.max(0, Lf - Lb - 7) * 0.8)
        px[0] = px[0] * diffuse + reflection
        px[1] = px[1] * diffuse + reflection
        px[2] = px[2] * diffuse + reflection
      }

      const k = (j * box.w + i) * 4
      o[k] = px[0]
      o[k + 1] = px[1]
      o[k + 2] = px[2]
      o[k + 3] = 255
    }
    ;[prevU, curU] = [curU, prevU]
    ;[prevV, curV] = [curV, prevV]
    ;[prevOk, curOk] = [curOk, prevOk]
  }
  ctx.putImageData(out, 0, 0)
  return canvas.toDataURL('image/jpeg', 0.9)
}

/** Fetch any same-origin URL as a data URL (used when exporting). */
export async function toDataUrl(src: string): Promise<string> {
  if (src.startsWith('data:')) return src
  const res = await fetch(src)
  if (!res.ok) throw new Error(`Could not load ${src}`)
  const blob = await res.blob()
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result))
    r.onerror = () => reject(r.error)
    r.readAsDataURL(blob)
  })
}
