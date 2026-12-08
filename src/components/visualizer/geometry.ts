// Simple one-point perspective camera shared by every Material Studio scene.
// World units: 1 unit ≈ 1.6 m (the eye height). X is horizontal, Z is depth, "dy" is distance below the eye.

export type Pt = [number, number]

export const VIEW = { width: 1600, height: 1000 }
export const CAM = { vx: 800, vy: 430, f: 570 }

/** Project a world point to scene coordinates. */
export function P(X: number, dy: number, Z: number): Pt {
  return [CAM.vx + (CAM.f * X) / Z, CAM.vy + (CAM.f * dy) / Z]
}

export const pts = (list: Pt[]) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

/** Axis-aligned rectangle on a frontal (constant Z) plane, as a polygon. */
export function frontRect(x0: number, x1: number, dy0: number, dy1: number, Z: number): Pt[] {
  return [P(x0, dy0, Z), P(x1, dy0, Z), P(x1, dy1, Z), P(x0, dy1, Z)]
}

/** Quad on a horizontal plane at height dy between depths z0 (near) and z1 (far). */
export function floorQuad(x0: number, x1: number, dy: number, z0: number, z1: number): Pt[] {
  return [P(x0, dy, z1), P(x1, dy, z1), P(x1, dy, z0), P(x0, dy, z0)]
}

/** Quad on a vertical side-wall plane (constant X) between depths and heights. */
export function sideQuad(X: number, dy0: number, dy1: number, z0: number, z1: number): Pt[] {
  return [P(X, dy0, z0), P(X, dy0, z1), P(X, dy1, z1), P(X, dy1, z0)]
}

/**
 * Camera recovered from a real photograph (pixels). The horizon is at y = hy, the principal point at x = cx,
 * f is the focal length in pixels and yaw the rotation (radians) between the camera and the room axes.
 * Distances on photo planes are in metres; they are converted to texture units (1 unit = 1.6 m) when sampling.
 */
export interface PhotoCamera {
  cx: number
  hy: number
  f: number
  yaw: number
}

export type Plane =
  | { kind: 'horizontal'; dy: number }
  | { kind: 'frontal'; z: number }
  /** Horizontal plane in a photo, `below` metres under the camera. */
  | { kind: 'photo-floor'; below: number }
  /** Vertical plane facing the camera at room depth z (metres). */
  | { kind: 'photo-front'; z: number }
  /** Vertical plane along the room depth at room offset x (metres). */
  | { kind: 'photo-side'; x: number }

export interface SurfaceLayer {
  id: string
  surface: 'floor' | 'countertop' | 'wall'
  plane: Plane
  clip: Pt[][]
  /** Tile size in world units (draws grout lines). Omit for seamless slabs. */
  tile?: [number, number]
  grout?: string
  /** World size of one slab image (default 2 × 1 units ≈ 3.2 × 1.6 m). */
  slab?: [number, number]
  /** World offset of the slab grid. */
  offset?: [number, number]
  /** Polygons cut out of the clip (objects in front of the surface). */
  holes?: Pt[][]
  /** Photo scenes: the recovered camera, the scene size and how to relight the stone from the photo. */
  camera?: PhotoCamera
  view?: { width: number; height: number }
  shade?: {
    photo: string
    /** Photo luminance (0–255) that counts as neutral light; brighter areas are treated as reflections. */
    ref: number
    /** 0–1 strength of reflections carried over from the photo. */
    gloss: number
    /** Blur radius of the lighting estimate in pixels (power of two). */
    blur: number
  }
}

export function bbox(polys: Pt[][], view: { width: number; height: number } = VIEW) {
  let x0 = Infinity
  let y0 = Infinity
  let x1 = -Infinity
  let y1 = -Infinity
  for (const poly of polys)
    for (const [x, y] of poly) {
      x0 = Math.min(x0, x)
      y0 = Math.min(y0, y)
      x1 = Math.max(x1, x)
      y1 = Math.max(y1, y)
    }
  x0 = Math.max(0, Math.floor(x0))
  y0 = Math.max(0, Math.floor(y0))
  x1 = Math.min(view.width, Math.ceil(x1))
  y1 = Math.min(view.height, Math.ceil(y1))
  return { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) }
}

/** SVG path data for a set of polygons (use with clip-rule="evenodd" when holes are included). */
export function pathData(polys: Pt[][]) {
  return polys.map((p) => 'M' + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z').join('')
}
