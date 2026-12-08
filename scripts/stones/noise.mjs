// Seeded gradient noise, fBm and Voronoi helpers for procedural stone generation.
// Pure JS so the asset pipeline has no native dependencies besides `sharp`.

export function mulberry32(a) {
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10)
const lerp = (a, b, t) => a + (b - a) * t
const GX = [1, -1, 1, -1, 1.41, -1.41, 0, 0]
const GY = [1, 1, -1, -1, 0, 0, 1.41, -1.41]

export function createNoise(seed) {
  const rnd = mulberry32(seed)
  const p = new Uint8Array(256)
  for (let i = 0; i < 256; i++) p[i] = i
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    const t = p[i]
    p[i] = p[j]
    p[j] = t
  }
  const perm = new Uint8Array(512)
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255]

  function noise(x, y) {
    const X = Math.floor(x)
    const Y = Math.floor(y)
    const xf = x - X
    const yf = y - Y
    const xi = X & 255
    const yi = Y & 255
    const u = fade(xf)
    const v = fade(yf)
    const aa = perm[perm[xi] + yi] & 7
    const ab = perm[perm[xi] + yi + 1] & 7
    const ba = perm[perm[xi + 1] + yi] & 7
    const bb = perm[perm[xi + 1] + yi + 1] & 7
    const x1 = lerp(GX[aa] * xf + GY[aa] * yf, GX[ba] * (xf - 1) + GY[ba] * yf, u)
    const x2 = lerp(GX[ab] * xf + GY[ab] * (yf - 1), GX[bb] * (xf - 1) + GY[bb] * (yf - 1), u)
    return lerp(x1, x2, v)
  }

  function fbm(x, y, oct = 5, lac = 2.03, gain = 0.5) {
    let a = 0.5
    let f = 1
    let s = 0
    for (let i = 0; i < oct; i++) {
      s += a * noise(x * f + i * 17.17, y * f - i * 9.31)
      f *= lac
      a *= gain
    }
    return s
  }

  const seedMix = Math.imul(seed, 2654435761) | 0
  function hash2(ix, iy) {
    let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + seedMix) | 0
    h = Math.imul(h ^ (h >>> 13), 1274126177)
    h ^= h >>> 16
    return (h >>> 0) / 4294967296
  }

  // Writes [f1, f2, cellHash, cellHash2] into out.
  function voronoi(x, y, out) {
    const ix = Math.floor(x)
    const iy = Math.floor(y)
    let f1 = 9
    let f2 = 9
    let bx = 0
    let by = 0
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const cx = ix + dx
        const cy = iy + dy
        const px = cx + hash2(cx, cy)
        const py = cy + hash2(cy + 7919, cx - 104729)
        const ddx = px - x
        const ddy = py - y
        const d = ddx * ddx + ddy * ddy
        if (d < f1) {
          f2 = f1
          f1 = d
          bx = cx
          by = cy
        } else if (d < f2) f2 = d
      }
    }
    out[0] = Math.sqrt(f1)
    out[1] = Math.sqrt(f2)
    out[2] = hash2(bx * 3 + 1, by * 7 + 3)
    out[3] = hash2(bx * 11 - 5, by * 13 + 9)
  }

  return { noise, fbm, hash2, voronoi }
}
