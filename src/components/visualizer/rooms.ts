import type { ApplicationSlug, VisualizerRoom, VisualizerSurface } from '../../types'
import { P, floorQuad, frontRect, type PhotoCamera, type Pt, type SurfaceLayer } from './geometry'

export interface RoomShell {
  halfWidth: number
  ceilDy: number
  backZ: number
}

export interface RoomDef {
  id: VisualizerRoom
  label: string
  blurb: string
  shell: RoomShell
  surfaces: Partial<Record<VisualizerSurface, { label: string; applications: ApplicationSlug[] }>>
  /** Unsupported surfaces with an explanation shown in the UI. */
  unsupported: Partial<Record<VisualizerSurface, string>>
  defaults: Partial<Record<VisualizerSurface, string>>
  original: Record<VisualizerSurface, string>
  layers: SurfaceLayer[]
  /** Where the on-scene surface pins sit, in scene coordinates. */
  hotspots: Partial<Record<VisualizerSurface, Pt>>
  /** Photo scenes: a real photograph with hand-traced surface masks instead of a drawn room. */
  photo?: { src: string; width: number; height: number; alt: string }
}

/** Polygons of the room envelope (ceiling, side walls, back wall, floor) clipped to the frame edges. */
export function shellPolys({ halfWidth: hw, ceilDy, backZ: Zb }: RoomShell) {
  const Ze = (570 * hw) / 800 // depth at which the side walls meet the frame edges
  const bottom = 1010
  const floorL = P(-hw, 1, Ze)
  const floorR = P(hw, 1, Ze)
  const floor: Pt[] = [P(-hw, 1, Zb), P(hw, 1, Zb), floorR, [1600, Math.max(bottom, floorR[1])], [0, Math.max(bottom, floorL[1])], floorL]
  const ceiling: Pt[] = [[0, -10], [1600, -10], P(hw, ceilDy, Ze), P(hw, ceilDy, Zb), P(-hw, ceilDy, Zb), P(-hw, ceilDy, Ze)]
  const left: Pt[] = [P(-hw, ceilDy, Ze), P(-hw, ceilDy, Zb), P(-hw, 1, Zb), floorL]
  const right: Pt[] = [P(hw, ceilDy, Zb), P(hw, ceilDy, Ze), floorR, P(hw, 1, Zb)]
  const back: Pt[] = frontRect(-hw, hw, ceilDy, 1, Zb)
  return { floor, ceiling, left, right, back, Ze }
}

const kitchenShell: RoomShell = { halfWidth: 1.5, ceilDy: -0.75, backZ: 2.2 }
const bathShell: RoomShell = { halfWidth: 1.5, ceilDy: -0.75, backZ: 2.2 }
const livingShell: RoomShell = { halfWidth: 1.6, ceilDy: -0.8, backZ: 2.3 }
const lobbyShell: RoomShell = { halfWidth: 1.8, ceilDy: -1.25, backZ: 2.6 }

// ── Photo kitchen ──────────────────────────────────────────────────────────────────────────────────────────
// Masks are traced by hand in the photo's own pixels (1920 × 1280). The camera was recovered from the photo:
// both vanishing points sit on a level horizon at y = 631 (island sides → x 838, floor tile joints → x ≈ 7960),
// which gives a focal length of ≈ 924 px and a 7.5° yaw. The counter-to-floor ratio of the worktop on the right
// puts the camera ≈ 1.37 m above the floor and the worktops 0.46 m below it.
const KITCHEN_PHOTO = '/images/photos/kitchen-marble-island-1920.webp'
const kitchenCam: PhotoCamera = { cx: 960, hy: 631, f: 924, yaw: -0.1312 }
const kitchenView = { width: 1920, height: 1280 }
const islandTop: Pt[] = [[122, 940], [512, 772], [1157, 767], [1432, 884]]
const islandEdge: Pt[] = [[122, 940], [1432, 884], [1432, 908], [122, 961]]
const photo = (layer: Omit<SurfaceLayer, 'camera' | 'view'>): SurfaceLayer => ({ ...layer, camera: kitchenCam, view: kitchenView })
const floorShade = { photo: KITCHEN_PHOTO, ref: 192, gloss: 0.25, blur: 16 }
const wallShade = { photo: KITCHEN_PHOTO, ref: 182, gloss: 0.3, blur: 16 }
const floorTiles = { tile: [0.75, 0.375] as [number, number], grout: '#a59d90', slab: [1.5, 0.75] as [number, number] }

const kitchenPhotoLayers: SurfaceLayer[] = [
  photo({
    id: 'kp-floor-left',
    surface: 'floor',
    plane: { kind: 'photo-floor', below: 1.373 },
    clip: [
      [[0, 918], [111, 918], [111, 914], [152, 914], [212, 853], [261, 853], [261, 849], [340, 846], [122, 940], [122, 961], [189, 958], [189, 1280], [0, 1280]],
      [[315, 953], [346, 952], [346, 1280], [315, 1280]],
    ],
    ...floorTiles,
    shade: floorShade,
  }),
  photo({
    id: 'kp-floor-right',
    surface: 'floor',
    plane: { kind: 'photo-floor', below: 1.373 },
    clip: [
      [[1396, 909], [1396, 935], [1511, 994], [1632, 989], [1861, 1087], [1863, 1144], [1882, 1146], [1882, 1140], [1920, 1137], [1920, 1280], [1396, 1280]],
      [[1281, 914], [1307, 913], [1307, 1280], [1295, 1280], [1280, 1100]],
    ],
    ...floorTiles,
    shade: floorShade,
  }),
  photo({
    id: 'kp-splash-back',
    surface: 'wall',
    plane: { kind: 'photo-front', z: 4.87 },
    clip: [[[1036, 629], [1375, 629], [1375, 718], [1036, 713]]],
    holes: [
      // range cooker, cookbook and socket stay in front of the new splashback
      [[1094, 662], [1100, 659], [1230, 659], [1236, 663], [1236, 702], [1290, 711], [1292, 722], [1094, 722]],
      [[1331, 670], [1377, 670], [1377, 722], [1331, 722]],
      [[1042, 663], [1058, 663], [1058, 689], [1042, 689]],
    ],
    slab: [1.6, 0.8],
    offset: [0.35, -0.1],
    shade: wallShade,
  }),
  photo({
    id: 'kp-splash-side',
    surface: 'wall',
    plane: { kind: 'photo-side', x: 3.0 },
    clip: [[[1375, 629], [1657, 624], [1656, 751], [1375, 718]]],
    holes: [[[1483, 666], [1498, 666], [1498, 696], [1483, 696]]],
    slab: [1.6, 0.8],
    offset: [-3.3, -0.1],
    shade: wallShade,
  }),
  photo({
    id: 'kp-island-top',
    surface: 'countertop',
    plane: { kind: 'photo-floor', below: 0.463 },
    clip: [islandTop],
    slab: [2, 1],
    offset: [-1, 0.95],
    shade: { photo: KITCHEN_PHOTO, ref: 205, gloss: 0.55, blur: 32 },
  }),
  photo({
    id: 'kp-island-edge',
    surface: 'countertop',
    plane: { kind: 'photo-front', z: 1.55 },
    clip: [islandEdge],
    slab: [2, 1],
    offset: [-1, 0.27],
    shade: { photo: KITCHEN_PHOTO, ref: 205, gloss: 0.3, blur: 8 },
  }),
]

export const rooms: RoomDef[] = [
  {
    id: 'kitchen',
    label: 'Kitchen',
    blurb: 'A real open-plan kitchen: marble island, tiled splashback and a large-format floor.',
    shell: kitchenShell,
    surfaces: {
      countertop: { label: 'Island top', applications: ['kitchen-countertops'] },
      wall: { label: 'Splashback', applications: ['feature-walls', 'kitchen-countertops'] },
      floor: { label: 'Floor', applications: ['flooring'] },
    },
    unsupported: {},
    defaults: { countertop: 'calacatta-gold', wall: 'calacatta-gold', floor: 'jura-grey-limestone' },
    original: { floor: '#d3c8b5', countertop: '#ece8e0', wall: '#e3dccf' },
    photo: {
      src: KITCHEN_PHOTO,
      width: 1920,
      height: 1280,
      alt: 'Open-plan kitchen with a large island, white cabinetry and pendant lights',
    },
    hotspots: { countertop: [700, 850], wall: [1530, 604], floor: [1660, 1190] },
    layers: kitchenPhotoLayers,
  },
  {
    id: 'bathroom',
    label: 'Bathroom',
    blurb: 'A calm bathroom with a floating vanity, stone-clad wall and freestanding bath.',
    shell: bathShell,
    surfaces: {
      wall: { label: 'Feature wall', applications: ['feature-walls', 'bathroom-vanities'] },
      countertop: { label: 'Vanity top', applications: ['bathroom-vanities'] },
      floor: { label: 'Floor', applications: ['flooring'] },
    },
    unsupported: {},
    hotspots: { wall: [1040, 300], countertop: [640, 560], floor: [1090, 880] },
    defaults: { wall: 'statuario-venato', countertop: 'nero-marquina', floor: 'silver-travertine' },
    original: { floor: '#cfcac1', countertop: '#ebe7df', wall: '#e5ded2' },
    layers: [
      { id: 'b-floor', surface: 'floor', plane: { kind: 'horizontal', dy: 1 }, clip: [shellPolys(bathShell).floor], tile: [0.5, 0.5], grout: '#a8a296', offset: [0.25, 0], slab: [1.6, 0.8] },
      { id: 'b-wall', surface: 'wall', plane: { kind: 'frontal', z: 2.2 }, clip: [frontRect(-1.5, 1.5, -0.75, 1, 2.2)], tile: [1.5, 1.75], grout: '#9b968d', offset: [0, -0.75], slab: [1.5, 1.75] },
      { id: 'b-vanity-top', surface: 'countertop', plane: { kind: 'horizontal', dy: 0.47 }, clip: [floorQuad(-1.0, 0.2, 0.47, 1.8, 2.2)], offset: [-0.4, 1.8], slab: [1.4, 0.7] },
      { id: 'b-vanity-edge', surface: 'countertop', plane: { kind: 'frontal', z: 1.8 }, clip: [frontRect(-1.0, 0.2, 0.47, 0.5, 1.8)], offset: [-0.4, 0.4], slab: [1.4, 0.7] },
    ],
  },
  {
    id: 'living',
    label: 'Living Room',
    blurb: 'A generous living room with a fireplace wall and large-format floor.',
    shell: livingShell,
    surfaces: {
      wall: { label: 'Fireplace wall', applications: ['feature-walls'] },
      floor: { label: 'Floor', applications: ['flooring'] },
    },
    hotspots: { wall: [800, 330], floor: [560, 900] },
    unsupported: { countertop: 'This living room has no worktop — choose the floor or the fireplace wall.' },
    defaults: { wall: 'patagonia', floor: 'crema-marfil' },
    original: { floor: '#c9b597', countertop: '#ebe7df', wall: '#e2dacd' },
    layers: [
      { id: 'l-floor', surface: 'floor', plane: { kind: 'horizontal', dy: 1 }, clip: [shellPolys(livingShell).floor], tile: [0.5, 0.5], grout: '#b3aa9b', offset: [0.25, 0], slab: [1.6, 0.8] },
      { id: 'l-wall', surface: 'wall', plane: { kind: 'frontal', z: 2.18 }, clip: [frontRect(-0.85, 0.85, -0.8, 1, 2.18)], offset: [0, -0.8], slab: [1.7, 0.9] },
    ],
  },
  {
    id: 'lobby',
    label: 'Hotel Lobby',
    blurb: 'A double-height hotel lobby with a reception desk and a statement wall.',
    shell: lobbyShell,
    surfaces: {
      wall: { label: 'Feature wall', applications: ['feature-walls', 'hospitality'] },
      countertop: { label: 'Reception desk', applications: ['hospitality', 'commercial'] },
      floor: { label: 'Floor', applications: ['flooring', 'hospitality', 'commercial'] },
    },
    unsupported: {},
    hotspots: { wall: [800, 280], countertop: [800, 600], floor: [400, 900] },
    defaults: { wall: 'honey-onyx', countertop: 'nero-marquina', floor: 'statuario-venato' },
    original: { floor: '#d6d0c4', countertop: '#d9d2c4', wall: '#e1d9cb' },
    layers: [
      { id: 'h-floor', surface: 'floor', plane: { kind: 'horizontal', dy: 1 }, clip: [shellPolys(lobbyShell).floor], tile: [0.6, 0.6], grout: '#a9a397', offset: [0.3, 0], slab: [1.8, 0.9] },
      { id: 'h-wall', surface: 'wall', plane: { kind: 'frontal', z: 2.6 }, clip: [frontRect(-0.95, 0.95, -1.25, 1, 2.6)], tile: [0.95, 1.125], grout: '#8f8a80', offset: [0, -1.25], slab: [0.95, 1.125] },
      { id: 'h-desk-top', surface: 'countertop', plane: { kind: 'horizontal', dy: 0.33 }, clip: [floorQuad(-0.85, 0.85, 0.33, 1.75, 1.95)], offset: [0, 1.75] },
      { id: 'h-desk-front', surface: 'countertop', plane: { kind: 'frontal', z: 1.75 }, clip: [frontRect(-0.85, 0.85, 0.33, 0.97, 1.75)], offset: [0, 0.33], slab: [1.7, 0.85] },
    ],
  },
]

export const roomById = Object.fromEntries(rooms.map((r) => [r.id, r])) as Record<VisualizerRoom, RoomDef>

export const surfaceOrder: VisualizerSurface[] = ['countertop', 'wall', 'floor']

export function isRoom(v: string | null): v is VisualizerRoom {
  return v === 'kitchen' || v === 'bathroom' || v === 'living' || v === 'lobby'
}
