// Stone "shaders": each returns a function (x, y, out) => void writing RGB (0..255) into out.
// Coordinates are in slab units: a full 2:1 slab spans x ∈ [0, 2], y ∈ [0, 1].

export const hex = (h) => {
  const v = h.replace('#', '')
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)]
}
const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t)
const smooth = (e0, e1, x) => {
  const t = clamp01((x - e0) / (e1 - e0))
  return t * t * (3 - 2 * t)
}
function mixInto(out, c, t) {
  out[0] += (c[0] - out[0]) * t
  out[1] += (c[1] - out[1]) * t
  out[2] += (c[2] - out[2]) * t
}
function palette(stops, t, out) {
  // stops: [[pos, rgb], ...] sorted by pos
  t = clamp01(t)
  for (let i = 0; i < stops.length - 1; i++) {
    const [p0, c0] = stops[i]
    const [p1, c1] = stops[i + 1]
    if (t <= p1) {
      const k = smooth(0, 1, (t - p0) / (p1 - p0 || 1))
      out[0] = c0[0] + (c1[0] - c0[0]) * k
      out[1] = c0[1] + (c1[1] - c0[1]) * k
      out[2] = c0[2] + (c1[2] - c0[2]) * k
      return
    }
  }
  const last = stops[stops.length - 1][1]
  out[0] = last[0]
  out[1] = last[1]
  out[2] = last[2]
}
const prepStops = (stops) => stops.map(([p, c]) => [p, hex(c)])

function applyVeins(N, veins, x, y, out) {
  for (let i = 0; i < veins.length; i++) {
    const v = veins[i]
    const wx = N.fbm(x * v.warpScale + 3.1 + i, y * v.warpScale + 1.7, 4) * v.warp
    const wy = N.fbm(x * v.warpScale + 8.4, y * v.warpScale + 2.9 - i, 4) * v.warp
    const sx = x + wx
    const sy = y + wy
    let d
    if (v.kind === 'band') {
      const t =
        (sx * v.cos + sy * v.sin) * v.freq +
        N.fbm(sx * v.turbScale + v.o, sy * v.turbScale - v.o, 6) * v.turb
      d = Math.abs(Math.sin(t * Math.PI))
    } else {
      d = Math.abs(N.fbm(sx * v.scale + v.o, sy * v.scale + v.o * 0.7, 6))
    }
    const mod = v.fade ? smooth(-0.25, 0.25, N.fbm(sx * v.fadeScale + v.o * 2, sy * v.fadeScale, 3)) : 1
    if (v.halo) {
      const h = 1 - smooth(0, v.width * v.haloWidth, d)
      mixInto(out, v.haloRgb, h * v.halo * mod)
    }
    const line = 1 - smooth(v.width * 0.35, v.width, d)
    mixInto(out, v.rgb, line * v.strength * mod)
  }
}

function prepVeins(veins = []) {
  return veins.map((v, i) => ({
    kind: 'band',
    freq: 1,
    angle: 30,
    turb: 2.5,
    turbScale: 1.2,
    scale: 1.5,
    width: 0.05,
    strength: 0.85,
    warp: 0.25,
    warpScale: 1.2,
    fade: true,
    fadeScale: 1.6,
    halo: 0,
    haloWidth: 4,
    o: 13.7 * (i + 1),
    ...v,
    rgb: hex(v.color),
    haloRgb: hex(v.haloColor ?? v.color),
    cos: Math.cos(((v.angle ?? 30) * Math.PI) / 180),
    sin: Math.sin(((v.angle ?? 30) * Math.PI) / 180),
  }))
}

function grain(N, x, y, amount, out) {
  if (!amount) return
  const g = (N.hash2((x * 4093) | 0, (y * 4093) | 0) - 0.5) * amount
  out[0] += g
  out[1] += g
  out[2] += g
}

function cloudBase(N, r, x, y, out) {
  const c = N.fbm(x * r.cloudScale + 11.3, y * r.cloudScale + 7.1, 5) * r.cloudContrast + 0.5
  const b0 = r.baseRgb[0]
  const b1 = r.baseRgb[1]
  const t = clamp01(c)
  out[0] = b0[0] + (b1[0] - b0[0]) * t
  out[1] = b0[1] + (b1[1] - b0[1]) * t
  out[2] = b0[2] + (b1[2] - b0[2]) * t
  if (r.baseRgb[2]) {
    const p = smooth(r.patchThreshold, r.patchThreshold + 0.18, N.fbm(x * r.patchScale - 4.2, y * r.patchScale + 9.9, 4))
    mixInto(out, r.baseRgb[2], p * r.patchStrength)
  }
}

function withDefaults(r) {
  return {
    cloudScale: 1.4,
    cloudContrast: 1.2,
    patchScale: 1.8,
    patchThreshold: 0.05,
    patchStrength: 0.55,
    grain: 6,
    ...r,
    baseRgb: (r.base ?? ['#ffffff', '#eeeeee']).map(hex),
  }
}

export function marble(recipe, N) {
  const r = withDefaults(recipe)
  const veins = prepVeins(r.veins)
  return (x, y, out) => {
    cloudBase(N, r, x, y, out)
    applyVeins(N, veins, x, y, out)
    grain(N, x, y, r.grain, out)
  }
}

export function breccia(recipe, N) {
  const r = withDefaults(recipe)
  const cells = r.cells.map((c) => ({ ...c, rgb: hex(c.color) }))
  const total = cells.reduce((s, c) => s + c.weight, 0)
  const veinRgb = hex(r.veinColor)
  const veins = prepVeins(r.veins)
  const vo = new Float64Array(4)
  return (x, y, out) => {
    cloudBase(N, r, x, y, out)
    const dx = N.fbm(x * 2.2 + 5, y * 2.2, 4) * r.distort + N.fbm(x * 9 + 1, y * 9, 3) * r.distort * 0.35
    const dy = N.fbm(x * 2.2 - 3, y * 2.2 + 8, 4) * r.distort + N.fbm(x * 9 - 4, y * 9 + 2, 3) * r.distort * 0.35
    N.voronoi((x + dx) * r.density, (y + dy) * r.density, vo)
    let pick = vo[2] * total
    let cell = cells[0]
    for (const c of cells) {
      pick -= c.weight
      if (pick <= 0) {
        cell = c
        break
      }
    }
    const inner = N.fbm(x * 6 + vo[3] * 50, y * 6, 4) * 0.5 + 0.5
    const k = 0.55 + 0.45 * inner
    out[0] += (cell.rgb[0] * k + out[0] * (1 - k) - out[0]) * cell.mix
    out[1] += (cell.rgb[1] * k + out[1] * (1 - k) - out[1]) * cell.mix
    out[2] += (cell.rgb[2] * k + out[2] * (1 - k) - out[2]) * cell.mix
    const edge = vo[1] - vo[0]
    const wNoise = r.veinWidth * (0.55 + 0.9 * (N.fbm(x * 3.1 + 2, y * 3.1, 3) + 0.5))
    const line = 1 - smooth(wNoise * 0.4, wNoise, edge)
    mixInto(out, veinRgb, line * r.veinStrength * (0.55 + 0.45 * vo[3]))
    if (r.density2) {
      N.voronoi((x - dy) * r.density2 + 17, (y + dx) * r.density2 - 9, vo)
      const e2 = vo[1] - vo[0]
      const w2 = r.veinWidth2 * (0.4 + (N.fbm(x * 5 - 7, y * 5, 3) + 0.5))
      mixInto(out, veinRgb, (1 - smooth(w2 * 0.4, w2, e2)) * r.veinStrength * 0.6 * smooth(0.25, 0.75, vo[2]))
    }
    applyVeins(N, veins, x, y, out)
    grain(N, x, y, r.grain, out)
  }
}

export function granite(recipe, N) {
  const r = withDefaults(recipe)
  const minerals = r.minerals.map((m) => ({ variance: 18, ...m, rgb: hex(m.color) }))
  const total = minerals.reduce((s, m) => s + m.weight, 0)
  const fine = (r.fine ?? []).map((m) => ({ ...m, rgb: hex(m.color) }))
  const flecks = (r.flecks ?? []).map((f) => ({ ...f, rgb: hex(f.color) }))
  const flowRgb = r.flow ? hex(r.flow.color) : null
  const veins = prepVeins(r.veins)
  const vo = new Float64Array(4)
  return (x, y, out) => {
    cloudBase(N, r, x, y, out)
    if (r.flow) {
      const f = N.fbm(x * r.flow.scale + 2, y * r.flow.scale * 1.8 + N.fbm(x, y, 3) * 2, 5)
      mixInto(out, flowRgb, smooth(r.flow.threshold, r.flow.threshold + 0.2, f) * r.flow.strength)
    }
    const dx = N.noise(x * 30, y * 30) * r.distort
    const dy = N.noise(x * 30 + 9, y * 30 - 4) * r.distort
    N.voronoi((x + dx) * r.density, (y + dy) * r.density, vo)
    let pick = vo[2] * total
    let m = minerals[0]
    for (const mm of minerals) {
      pick -= mm.weight
      if (pick <= 0) {
        m = mm
        break
      }
    }
    const v = (vo[3] - 0.5) * m.variance
    const edgeDark = 1 - smooth(0, 0.08, vo[1] - vo[0]) * 0.0
    out[0] += (m.rgb[0] + v - out[0]) * m.mix * edgeDark
    out[1] += (m.rgb[1] + v - out[1]) * m.mix * edgeDark
    out[2] += (m.rgb[2] + v - out[2]) * m.mix * edgeDark
    for (let i = 0; i < fine.length; i++) {
      const f = fine[i]
      N.voronoi((x + dy) * f.density + i * 31.3, (y + dx) * f.density - i * 7.7, vo)
      if (vo[2] < f.amount && vo[0] < f.size) mixInto(out, f.rgb, f.mix * (1 - smooth(f.size * 0.6, f.size, vo[0])))
    }
    for (let i = 0; i < flecks.length; i++) {
      const f = flecks[i]
      N.voronoi(x * f.density + 101 + i * 13, y * f.density - 57, vo)
      if (vo[2] < f.amount) {
        const s = 1 - smooth(f.size * 0.3, f.size, vo[0])
        mixInto(out, f.rgb, s * (0.6 + 0.4 * vo[3]))
      }
    }
    applyVeins(N, veins, x, y, out)
    grain(N, x, y, r.grain, out)
  }
}

export function banded(recipe, N) {
  const r = withDefaults(recipe)
  const stops = prepStops(r.stops)
  const pitRgb = r.pits ? hex(r.pits.color) : null
  const veins = prepVeins(r.veins)
  const glowRgb = r.glow ? hex(r.glow.color) : null
  const tmp = [0, 0, 0]
  const ca = Math.cos(((r.angle ?? 0) * Math.PI) / 180)
  const sa = Math.sin(((r.angle ?? 0) * Math.PI) / 180)
  return (x, y, out) => {
    const rx = x * ca - y * sa
    const ry = x * sa + y * ca
    const w1 = N.fbm(rx * r.warpScale + 1.3, ry * r.warpScale * 0.6 - 2.1, 6) * r.warp
    const w2 = N.fbm(rx * r.warpScale * 2.7 - 7.3, ry * r.warpScale * 1.4 + 4.4, 4) * r.warp * 0.35
    const t = ry * r.freq + w1 + w2
    let s = 0.5 + 0.38 * Math.sin(t * Math.PI * 2) + 0.12 * Math.sin(t * Math.PI * 5.3 + 1.7)
    s = s * r.bandMix + (N.fbm(rx * 1.3, ry * 1.3, 4) + 0.5) * (1 - r.bandMix)
    palette(stops, s, tmp)
    out[0] = tmp[0]
    out[1] = tmp[1]
    out[2] = tmp[2]
    if (r.glow) {
      const g = N.fbm(x * r.glow.scale + 4, y * r.glow.scale - 6, 3) + 0.5
      mixInto(out, glowRgb, smooth(0.45, 0.9, g) * r.glow.strength)
    }
    if (r.pits) {
      const n = N.noise(rx * r.pits.sx + 50, ry * r.pits.sy + 20) + N.noise(rx * r.pits.sx * 2.1, ry * r.pits.sy * 2.3) * 0.4
      const p = smooth(r.pits.threshold, r.pits.threshold + 0.06, n)
      mixInto(out, pitRgb, p * r.pits.strength)
    }
    applyVeins(N, veins, x, y, out)
    grain(N, x, y, r.grain, out)
  }
}

export function speckle(recipe, N) {
  const r = withDefaults(recipe)
  const specks = r.specks.map((s) => ({ ...s, rgb: hex(s.color) }))
  const veins = prepVeins(r.veins)
  const vo = new Float64Array(4)
  return (x, y, out) => {
    cloudBase(N, r, x, y, out)
    for (let i = 0; i < specks.length; i++) {
      const s = specks[i]
      N.voronoi(x * s.density + i * 41.1, y * s.density - i * 17.9, vo)
      if (vo[2] < s.amount) {
        const k = 1 - smooth(s.size * 0.4, s.size, vo[0])
        mixInto(out, s.rgb, k * s.mix)
      }
    }
    applyVeins(N, veins, x, y, out)
    grain(N, x, y, r.grain, out)
  }
}

export const SHADERS = { marble, breccia, granite, banded, speckle }
