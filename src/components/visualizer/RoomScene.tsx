import { useId, type ReactNode, type Ref, type SVGProps } from 'react'
import { P, bbox, floorQuad, frontRect, pathData, pts, sideQuad, type Pt } from './geometry'
import { shellPolys, type RoomDef } from './rooms'

// Art-directed room scenes. Layers, back to front: envelope → stone surfaces (perspective textures rendered
// on canvas, clipped to their exact polygons) → lighting & shadow overlays → furniture → pencil linework.

const INK = '#2a2925'

interface SceneProps {
  room: RoomDef
  /** Rendered texture data URLs per layer id; missing = original material. */
  textures: Partial<Record<string, string>>
  className?: string
  title: string
  svgRef?: Ref<SVGSVGElement>
}

function Q({ p, ...rest }: { p: Pt[] } & SVGProps<SVGPolygonElement>) {
  return <polygon points={pts(p)} {...rest} />
}

/** An ink line that overshoots its end points slightly, like a drafted construction line. */
function Over({ a, b, o = 14, w = 1.25, op = 0.8 }: { a: Pt; b: Pt; o?: number; w?: number; op?: number }) {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const len = Math.hypot(dx, dy) || 1
  const ux = (dx / len) * o
  const uy = (dy / len) * o
  return (
    <g stroke={INK} strokeLinecap="round" fill="none">
      <line x1={a[0] - ux} y1={a[1] - uy} x2={b[0] + ux} y2={b[1] + uy} strokeWidth={0.6} opacity={op * 0.4} />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} strokeWidth={w} opacity={op} />
    </g>
  )
}

function Outline({ p, w = 1.2, op = 0.75, close = true }: { p: Pt[]; w?: number; op?: number; close?: boolean }) {
  const segs: ReactNode[] = []
  for (let i = 0; i < p.length - (close ? 0 : 1); i++) segs.push(<Over key={i} a={p[i]} b={p[(i + 1) % p.length]} w={w} op={op} o={10} />)
  return <>{segs}</>
}

/** Size of a room's scene in its own coordinates (photo pixels for photo rooms). */
export function sceneSize(room: RoomDef) {
  return room.photo ? { width: room.photo.width, height: room.photo.height } : { width: 1600, height: 1000 }
}

export function RoomScene(props: SceneProps) {
  const pid = `rs${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  return props.room.photo ? <PhotoScene {...props} pid={pid} /> : <DrawnScene {...props} pid={pid} />
}

/**
 * A real photograph with hand-traced surface masks. Each stone layer is rendered in the photo's own pixel
 * space (perspective from the recovered camera, light and reflections taken from the photo) and clipped to
 * its mask; cut-outs keep objects such as the range cooker in front of the new surface.
 */
function PhotoScene({ room, textures, className, title, svgRef, pid }: SceneProps & { pid: string }) {
  const photo = room.photo!
  const view = { width: photo.width, height: photo.height }
  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${view.width} ${view.height}`} className={className} role="img" aria-label={title} preserveAspectRatio="xMidYMid slice">
      <defs>
        {room.layers.map((l) => (
          <clipPath key={l.id} id={`${pid}-c-${l.id}`} clipPathUnits="userSpaceOnUse">
            <path d={pathData([...l.clip, ...(l.holes ?? [])])} clipRule="evenodd" />
          </clipPath>
        ))}
      </defs>
      <image href={photo.src} x={0} y={0} width={view.width} height={view.height} preserveAspectRatio="none" />
      {room.layers.map((l) => {
        const tex = textures[l.id]
        const b = bbox(l.clip, view)
        return (
          <g key={l.id} data-surface={l.surface} data-layer={l.id} data-applied={tex ? 'true' : 'false'}>
            {tex && (
              <g clipPath={`url(#${pid}-c-${l.id})`}>
                <image href={tex} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="none" />
              </g>
            )}
          </g>
        )
      })}
    </svg>
  )
}

function DrawnScene({ room, textures, className, title, svgRef, pid }: SceneProps & { pid: string }) {
  const s = shellPolys(room.shell)
  const u = (name: string) => `url(#${pid}-${name})`

  const surface = (layerId: string, extra?: ReactNode) => {
    const layer = room.layers.find((l) => l.id === layerId)
    if (!layer) return null
    const tex = textures[layerId]
    const b = bbox(layer.clip)
    return (
      <g data-surface={layer.surface} data-layer={layer.id} data-applied={tex ? 'true' : 'false'}>
        {tex ? (
          <g clipPath={u(`c-${layer.id}`)}>
            <image href={tex} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="none" />
          </g>
        ) : (
          <>
            {layer.clip.map((p, i) => (
              <Q key={i} p={p} fill={room.original[layer.surface]} />
            ))}
            {layer.surface === 'floor' && <Planks room={room} clip={u(`c-${layer.id}`)} />}
          </>
        )}
        {extra}
      </g>
    )
  }

  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" className={className} role="img" aria-label={title} preserveAspectRatio="xMidYMid slice">
      <defs>
        {room.layers.map((l) => (
          <clipPath key={l.id} id={`${pid}-c-${l.id}`} clipPathUnits="userSpaceOnUse">
            {l.clip.map((p, i) => (
              <polygon key={i} points={pts(p)} />
            ))}
          </clipPath>
        ))}
        <linearGradient id={`${pid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdfbf6" />
          <stop offset="0.7" stopColor="#eef0ec" />
          <stop offset="1" stopColor="#dfe4df" />
        </linearGradient>
        <linearGradient id={`${pid}-wallLight`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#2a2520" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id={`${pid}-floorFade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2520" stopOpacity="0.28" />
          <stop offset="0.12" stopColor="#2a2520" stopOpacity="0.04" />
          <stop offset="0.7" stopColor="#2a2520" stopOpacity="0" />
          <stop offset="1" stopColor="#2a2520" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id={`${pid}-sheen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0.05" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${pid}-edge`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.05" />
          <stop offset="1" stopColor="#000" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id={`${pid}-oak`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b8987a" />
          <stop offset="1" stopColor="#a88868" />
        </linearGradient>
        <linearGradient id={`${pid}-down`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id={`${pid}-porcelain`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fbfaf7" />
          <stop offset="0.65" stopColor="#efede7" />
          <stop offset="1" stopColor="#d9d6ce" />
        </linearGradient>
        <linearGradient id={`${pid}-mirror`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#eef1ef" />
          <stop offset="0.5" stopColor="#d6dcdb" />
          <stop offset="1" stopColor="#c4cbca" />
        </linearGradient>
        <radialGradient id={`${pid}-glow`}>
          <stop offset="0" stopColor="#fff6df" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff6df" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${pid}-fire`} cx="0.5" cy="1" r="0.8">
          <stop offset="0" stopColor="#ffb35c" stopOpacity="0.95" />
          <stop offset="0.4" stopColor="#d86a2a" stopOpacity="0.6" />
          <stop offset="1" stopColor="#1a1715" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${pid}-vignette`} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#1e1b17" stopOpacity="0.22" />
        </radialGradient>
        <filter id={`${pid}-blur`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id={`${pid}-soft`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      <rect width="1600" height="1000" fill="#ebe5d9" />
      <Q p={s.ceiling} fill="#f3efe7" />
      <Q p={s.left} fill="#ddd5c7" />
      <Q p={s.right} fill="#d6cec0" />
      <Q p={s.back} fill="#e6dfd3" />

      {room.id === 'kitchen' && <Kitchen room={room} s={s} u={u} surface={surface} />}
      {room.id === 'bathroom' && <Bathroom room={room} s={s} u={u} surface={surface} />}
      {room.id === 'living' && <Living room={room} s={s} u={u} surface={surface} />}
      {room.id === 'lobby' && <Lobby room={room} s={s} u={u} surface={surface} />}

      {/* Shell linework + perspective construction */}
      <Outline p={s.back} op={0.55} />
      <line x1="0" y1="430" x2="1600" y2="430" stroke={INK} strokeWidth="0.6" strokeDasharray="3 9" opacity="0.25" />
      <circle cx="800" cy="430" r="3" fill="none" stroke={INK} strokeWidth="0.8" opacity="0.35" />
      <rect width="1600" height="1000" fill={u('vignette')} pointerEvents="none" />
    </svg>
  )
}

type Shell = ReturnType<typeof shellPolys>
interface PartProps {
  room: RoomDef
  s: Shell
  u: (n: string) => string
  surface: (layerId: string, extra?: ReactNode) => ReactNode
}

/** Timber boards for the "original" floor, converging to the vanishing point. */
function Planks({ room, clip }: { room: RoomDef; clip: string }) {
  const { halfWidth: hw, backZ: Zb } = room.shell
  const lines: ReactNode[] = []
  for (let X = -hw; X <= hw + 0.001; X += 0.13) {
    const a = P(X, 1, Zb)
    const b = P(X, 1, 0.45)
    lines.push(<line key={X} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#6b5a45" strokeWidth={0.8} opacity={0.35} />)
  }
  return <g clipPath={clip}>{lines}</g>
}

function Window({ quad, u, mullions = 1 }: { quad: Pt[]; u: PartProps['u']; mullions?: number }) {
  const [a, b, c, d] = quad
  const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
  return (
    <g>
      <Q p={quad} fill={u('sky')} />
      <Q p={quad} fill="none" stroke="#f9f6ef" strokeWidth={6} />
      {Array.from({ length: mullions }, (_, i) => {
        const t = (i + 1) / (mullions + 1)
        const top = lerp(a, b, t)
        const bot = lerp(d, c, t)
        return <line key={i} x1={top[0]} y1={top[1]} x2={bot[0]} y2={bot[1]} stroke={INK} strokeWidth={1.4} opacity={0.7} />
      })}
      <Outline p={quad} w={1.3} op={0.8} />
    </g>
  )
}

function Pendant({ X, Z, top, drop, u }: { X: number; Z: number; top: number; drop: number; u: PartProps['u'] }) {
  const t = P(X, top, Z)
  const [cx, cy] = P(X, drop, Z)
  const r = (0.12 * 570) / Z
  return (
    <g>
      <line x1={t[0]} y1={t[1]} x2={cx} y2={cy} stroke={INK} strokeWidth={1} />
      <ellipse cx={cx} cy={cy + r * 0.9} rx={r * 2.2} ry={r * 1.4} fill={u('glow')} opacity={0.75} />
      <path d={`M${cx - r} ${cy + r * 0.62} Q${cx - r} ${cy - r * 0.35} ${cx} ${cy - r * 0.35} Q${cx + r} ${cy - r * 0.35} ${cx + r} ${cy + r * 0.62} Z`} fill="#2d2b27" stroke={INK} strokeWidth={1} />
      <ellipse cx={cx} cy={cy + r * 0.62} rx={r} ry={r * 0.18} fill="#fff3d6" />
    </g>
  )
}

function Plant({ X, Z, size = 1, u }: { X: number; Z: number; size?: number; u: PartProps['u'] }) {
  const base = P(X, 1, Z)
  const sc = (570 / Z) * size
  const potH = 0.28 * sc
  const potW = 0.16 * sc
  const leaves: ReactNode[] = []
  const colors = ['#5f664d', '#727a5d', '#848c6c', '#68704f']
  for (let i = 0; i < 26; i++) {
    const ang = (i / 26) * Math.PI * 2
    const rad = (0.16 + ((i * 37) % 11) / 60) * sc
    const cx = base[0] + Math.cos(ang) * rad * 0.9
    const cy = base[1] - potH - 0.42 * sc + Math.sin(ang) * rad * 0.75
    leaves.push(<ellipse key={i} cx={cx} cy={cy} rx={0.07 * sc} ry={0.035 * sc} transform={`rotate(${(ang * 180) / Math.PI} ${cx} ${cy})`} fill={colors[i % 4]} stroke={INK} strokeWidth={0.6} strokeOpacity={0.5} />)
  }
  return (
    <g>
      <ellipse cx={base[0]} cy={base[1]} rx={potW * 1.3} ry={potW * 0.25} fill="#000" opacity={0.18} filter={u('soft')} />
      <line x1={base[0]} y1={base[1] - potH} x2={base[0] - 0.02 * sc} y2={base[1] - potH - 0.4 * sc} stroke="#5a4a3a" strokeWidth={2.5} />
      {leaves}
      <path d={`M${base[0] - potW} ${base[1] - potH} L${base[0] + potW} ${base[1] - potH} L${base[0] + potW * 0.8} ${base[1]} L${base[0] - potW * 0.8} ${base[1]} Z`} fill="#b7ab98" stroke={INK} strokeWidth={1.1} />
      <path d={`M${base[0] + potW * 0.2} ${base[1] - potH} L${base[0] + potW} ${base[1] - potH} L${base[0] + potW * 0.8} ${base[1]} L${base[0] + potW * 0.1} ${base[1]} Z`} fill="#000" opacity={0.12} />
    </g>
  )
}

function Kitchen({ s, u, surface }: PartProps) {
  const back = frontRect(-1.5, 1.5, -0.75, 1, 2.2)
  const upperL = frontRect(-1.5, -0.42, -0.72, 0.02, 2.19)
  const upperR = frontRect(0.42, 1.5, -0.72, 0.02, 2.19)
  const baseFront = frontRect(-1.5, 1.5, 0.47, 0.94, 1.8)
  const plinth = frontRect(-1.5, 1.5, 0.94, 1, 1.76)
  const islandFront = frontRect(-0.8, 0.8, 0.475, 1, 1.0)
  const islandTop = floorQuad(-0.8, 0.8, 0.44, 1.0, 1.6)
  const backTop = floorQuad(-1.5, 1.5, 0.44, 1.8, 2.2)
  const window = sideQuad(-1.5, -0.55, 0.34, 1.2, 1.95)
  const sink = floorQuad(-1.0, -0.45, 0.44, 1.9, 2.12)
  const sinkIn = floorQuad(-0.96, -0.49, 0.44, 1.93, 2.09)
  const cook = floorQuad(0.55, 1.1, 0.44, 1.88, 2.12)
  const shelf = frontRect(-0.34, 0.34, -0.22, -0.195, 2.17)
  return (
    <g>
      {surface('k-splash', <Q p={back} fill={u('wallLight')} />)}
      {/* Upper cabinets */}
      {[upperL, upperR].map((c, i) => (
        <g key={i}>
          <Q p={c} fill="#efebe3" />
          <Q p={c} fill={u('wallLight')} />
          {[0.33, 0.66].map((t) => {
            const x = c[0][0] + (c[1][0] - c[0][0]) * t
            return <line key={t} x1={x} y1={c[0][1]} x2={x} y2={c[2][1]} stroke={INK} strokeWidth={0.8} opacity={0.5} />
          })}
          <Outline p={c} w={1.1} op={0.7} />
        </g>
      ))}
      {/* Floating shelf with ceramics on the slab splashback */}
      <Q p={shelf} fill="#7c6450" />
      {(() => {
        const [x, y] = P(-0.15, -0.22, 2.17)
        const [x2] = P(0.12, -0.22, 2.17)
        return (
          <g stroke={INK} strokeWidth={1}>
            <path d={`M${x - 14} ${y} q-4 -34 6 -46 h16 q10 12 6 46 z`} fill="#d8cdbb" />
            <path d={`M${x2 - 10} ${y} q-8 -18 4 -24 q12 6 4 24 z`} fill="#5d5a52" />
          </g>
        )
      })()}
      <Window quad={window} u={u} mullions={1} />
      {surface('k-floor', <Q p={s.floor} fill={u('floorFade')} />)}
      {/* Daylight from the window */}
      <Q p={[P(-1.5, 1, 1.2), P(-1.5, 1, 1.95), P(-0.75, 1, 1.75), P(-0.55, 1, 1.05)]} fill="#fffaf0" opacity={0.22} filter={u('blur')} />
      {/* Base cabinets */}
      <Q p={baseFront} fill={u('oak')} />
      {[-1, -0.5, 0, 0.5, 1].map((X) => {
        const a = P(X, 0.47, 1.8)
        const b = P(X, 0.94, 1.8)
        return <line key={X} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={0.9} opacity={0.55} />
      })}
      <Q p={baseFront} fill={u('down')} />
      <Q p={plinth} fill="#4e463d" />
      {surface('k-back-top', <Q p={backTop} fill={u('sheen')} />)}
      {surface('k-back-edge', <Q p={frontRect(-1.5, 1.5, 0.44, 0.47, 1.8)} fill={u('edge')} />)}
      <Q p={sink} fill="#cfccc5" stroke={INK} strokeWidth={1} />
      <Q p={sinkIn} fill="#a9a6a0" />
      {(() => {
        const [x, y] = P(-0.72, 0.44, 2.14)
        return <path d={`M${x} ${y} v-36 q0 -12 12 -12 h10 v8`} fill="none" stroke="#3a3835" strokeWidth={3} strokeLinecap="round" />
      })()}
      <Q p={cook} fill="#1f1f1d" />
      {[0.7, 0.95].map((X) =>
        [1.95, 2.05].map((Z) => {
          const [cx, cy] = P(X, 0.44, Z)
          return <ellipse key={`${X}-${Z}`} cx={cx} cy={cy} rx={20} ry={3.5} fill="none" stroke="#6b6a66" strokeWidth={1} />
        }),
      )}
      {/* Island */}
      <Q p={islandFront} fill="#a2876a" />
      {Array.from({ length: 46 }, (_, i) => {
        const X = -0.8 + (i + 0.5) * (1.6 / 46)
        const a = P(X, 0.49, 1.0)
        const b = P(X, 0.99, 1.0)
        return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#5d4a37" strokeWidth={1} opacity={0.35} />
      })}
      <Q p={frontRect(-0.8, 0.8, 0.475, 0.56, 1.0)} fill="#000" opacity={0.18} />
      <Q p={islandFront} fill={u('down')} />
      {surface('k-island-top', <Q p={islandTop} fill={u('sheen')} />)}
      {surface('k-island-edge', <Q p={frontRect(-0.8, 0.8, 0.44, 0.475, 1.0)} fill={u('edge')} />)}
      <Pendant X={-0.42} Z={1.3} top={-0.75} drop={-0.16} u={u} />
      <Pendant X={0.42} Z={1.3} top={-0.75} drop={-0.16} u={u} />
      <Outline p={islandTop} w={1.3} op={0.85} />
      <Outline p={frontRect(-0.8, 0.8, 0.475, 1.05, 1.0)} w={1.2} op={0.75} close={false} />
      <Outline p={backTop} w={1} op={0.6} />
      <Outline p={baseFront} w={1} op={0.6} />
      <Over a={P(-1.5, -0.75, 2.2)} b={P(-1.5, -0.75, 1.07)} op={0.5} />
      <Over a={P(1.5, -0.75, 2.2)} b={P(1.5, -0.75, 1.07)} op={0.5} />
      <Over a={P(-1.5, 1, 2.2)} b={P(-1.5, 1, 1.07)} op={0.5} />
      <Over a={P(1.5, 1, 2.2)} b={P(1.5, 1, 1.07)} op={0.5} />
    </g>
  )
}

function Bathroom({ s, u, surface }: PartProps) {
  const back = frontRect(-1.5, 1.5, -0.75, 1, 2.2)
  const [mx0, my0] = P(-0.78, -0.48, 2.19)
  const [mx1, my1] = P(-0.02, 0.24, 2.19)
  const mr = (mx1 - mx0) / 2
  const mirror = `M${mx0} ${my1} V${my0 + mr} A${mr} ${mr} 0 0 1 ${mx1} ${my0 + mr} V${my1} Z`
  const niche = frontRect(0.55, 1.25, -0.06, 0.2, 2.2)
  const drawer = frontRect(-1.0, 0.2, 0.5, 0.72, 1.8)
  const vanityTop = floorQuad(-1.0, 0.2, 0.47, 1.8, 2.2)
  const [bx, by] = P(-0.4, 0.47, 2.0)
  const basinR = (0.2 * 570) / 2.0
  // Freestanding bath
  const rim = P(0.92, 0.62, 1.7)
  const rimRx = (0.42 * 570) / 1.7
  const rimRy = 30
  const floorY = P(0.92, 1, 1.7)[1]
  const tub = `M${rim[0] - rimRx} ${rim[1]} C${rim[0] - rimRx} ${rim[1] + 70} ${rim[0] - rimRx * 0.8} ${floorY} ${rim[0] - rimRx * 0.6} ${floorY} L${rim[0] + rimRx * 0.6} ${floorY} C${rim[0] + rimRx * 0.8} ${floorY} ${rim[0] + rimRx} ${rim[1] + 70} ${rim[0] + rimRx} ${rim[1]} Z`
  return (
    <g>
      {surface('b-wall', <Q p={back} fill={u('wallLight')} />)}
      {/* Niche */}
      <Q p={niche} fill="#000" opacity={0.28} />
      <Q p={frontRect(0.55, 1.25, -0.06, -0.02, 2.2)} fill="#000" opacity={0.25} />
      {[0.7, 0.82, 1.05].map((X, i) => {
        const [x, y] = P(X, 0.2, 2.2)
        const h = [42, 30, 36][i]
        return <rect key={X} x={x} y={y - h} width={i === 1 ? 26 : 16} height={h} rx={3} fill={['#e9e4d9', '#9d8f7a', '#f4f1ea'][i]} stroke={INK} strokeWidth={0.9} />
      })}
      <Outline p={niche} w={1} op={0.7} />
      {/* Mirror + sconces */}
      <path d={mirror} transform="translate(6 8)" fill="#000" opacity={0.18} filter={u('soft')} />
      <path d={mirror} fill={u('mirror')} stroke={INK} strokeWidth={1.3} />
      <path d={`M${mx0 + mr * 0.5} ${my1 - 20} L${mx0 + mr * 1.1} ${my0 + mr * 0.6} M${mx0 + mr * 0.9} ${my1 - 14} L${mx0 + mr * 1.5} ${my0 + mr}`} stroke="#fff" strokeWidth={6} opacity={0.5} strokeLinecap="round" />
      {[-0.92, 0.14].map((X) => {
        const [x, y] = P(X, -0.12, 2.19)
        return (
          <g key={X}>
            <ellipse cx={x} cy={y} rx={46} ry={70} fill={u('glow')} opacity={0.7} />
            <rect x={x - 6} y={y - 26} width={12} height={52} rx={6} fill="#f8f2e2" stroke={INK} strokeWidth={1} />
          </g>
        )
      })}
      <Window quad={sideQuad(-1.5, -0.62, 0.15, 1.3, 1.95)} u={u} mullions={2} />
      {surface('b-floor', <Q p={s.floor} fill={u('floorFade')} />)}
      <Q p={[P(-1.5, 1, 1.3), P(-1.5, 1, 1.95), P(-0.8, 1, 1.8), P(-0.6, 1, 1.15)]} fill="#fffaf0" opacity={0.2} filter={u('blur')} />
      {/* Floating vanity */}
      <Q p={frontRect(-1.0, 0.2, 0.74, 0.86, 2.2)} fill="#000" opacity={0.2} filter={u('blur')} />
      <Q p={floorQuad(-1.0, 0.2, 1, 1.8, 2.2)} fill="#000" opacity={0.14} filter={u('blur')} />
      <Q p={drawer} fill={u('oak')} />
      <line x1={P(-0.4, 0.5, 1.8)[0]} y1={P(-0.4, 0.5, 1.8)[1]} x2={P(-0.4, 0.72, 1.8)[0]} y2={P(-0.4, 0.72, 1.8)[1]} stroke={INK} strokeWidth={1} opacity={0.6} />
      <Q p={frontRect(-1.0, 0.2, 0.5, 0.53, 1.8)} fill="#000" opacity={0.25} />
      <Outline p={drawer} w={1.1} op={0.75} />
      {surface('b-vanity-top', <Q p={vanityTop} fill={u('sheen')} />)}
      {surface('b-vanity-edge', <Q p={frontRect(-1.0, 0.2, 0.47, 0.5, 1.8)} fill={u('edge')} />)}
      <Outline p={vanityTop} w={1.2} op={0.8} />
      {/* Basin and spout */}
      <path d={`M${bx - basinR} ${by - 26} Q${bx - basinR} ${by} ${bx} ${by} Q${bx + basinR} ${by} ${bx + basinR} ${by - 26} Z`} fill={u('porcelain')} stroke={INK} strokeWidth={1.1} />
      <ellipse cx={bx} cy={by - 26} rx={basinR} ry={9} fill="#f7f5f0" stroke={INK} strokeWidth={1.1} />
      <ellipse cx={bx} cy={by - 25} rx={basinR * 0.82} ry={6} fill="#dedad2" />
      {(() => {
        const [x, y] = P(-0.4, 0.22, 2.2)
        return <path d={`M${x} ${y} h-2 q-1 10 -1 18`} transform={`translate(0 0)`} stroke="#3a3835" strokeWidth={4} fill="none" strokeLinecap="round" />
      })()}
      {/* Bath */}
      <ellipse cx={rim[0]} cy={floorY} rx={rimRx * 0.9} ry={14} fill="#000" opacity={0.22} filter={u('soft')} />
      <path d={tub} fill={u('porcelain')} stroke={INK} strokeWidth={1.3} />
      <ellipse cx={rim[0]} cy={rim[1]} rx={rimRx} ry={rimRy} fill="#f7f6f2" stroke={INK} strokeWidth={1.3} />
      <ellipse cx={rim[0]} cy={rim[1] + 3} rx={rimRx * 0.9} ry={rimRy * 0.72} fill="#e1ded7" />
      <path d={`M${rim[0] + rimRx + 26} ${floorY} V${rim[1] - 40} q0 -16 -16 -16 h-24`} fill="none" stroke="#3a3835" strokeWidth={4} strokeLinecap="round" />
      <Plant X={-1.22} Z={1.32} size={0.9} u={u} />
    </g>
  )
}

function Living({ room, s, u, surface }: PartProps) {
  const Zb = room.shell.backZ
  const panel = frontRect(-0.85, 0.85, -0.8, 1, 2.18)
  const fire = frontRect(-0.55, 0.55, 0.56, 0.8, 2.17)
  const rug = floorQuad(-0.95, 0.95, 1, 1.15, 1.9)
  const seatTop = floorQuad(-1.6, -1.04, 0.74, 1.25, 2.05)
  const seatFront = sideQuad(-1.04, 0.74, 0.96, 1.25, 2.05)
  const backFront = sideQuad(-1.44, 0.4, 0.74, 1.25, 2.05)
  const backTop = floorQuad(-1.6, -1.44, 0.4, 1.25, 2.05)
  const armEnd = frontRect(-1.6, -1.0, 0.56, 1, 1.25)
  const armTop = floorQuad(-1.6, -1.0, 0.56, 1.15, 1.25)
  const window = sideQuad(1.6, -0.72, 0.98, 1.15, 2.15)
  const [tx, ty] = P(0, 0.76, 1.52)
  const trx = (0.3 * 570) / 1.52
  const floorTy = P(0, 1, 1.52)[1]
  return (
    <g>
      <Q p={frontRect(-1.6, 1.6, -0.8, 1, Zb)} fill={u('wallLight')} />
      <Window quad={window} u={u} mullions={2} />
      {surface('l-floor', <Q p={s.floor} fill={u('floorFade')} />)}
      <Q p={[P(1.6, 1, 1.15), P(1.6, 1, 2.15), P(0.6, 1, 1.9), P(0.3, 1, 1.05)]} fill="#fffaf0" opacity={0.24} filter={u('blur')} />
      {/* Fireplace wall */}
      <Q p={frontRect(-0.85, 0.85, 0.9, 1.02, 2.2)} fill="#000" opacity={0.2} filter={u('soft')} />
      {surface(
        'l-wall',
        <>
          <Q p={panel} fill={u('wallLight')} />
          {[-0.6, 0.6].map((X) => {
            const top = P(X, -0.8, 2.18)
            return <path key={X} d={`M${top[0] - 6} ${top[1]} L${top[0] + 6} ${top[1]} L${top[0] + 60} ${top[1] + 260} L${top[0] - 60} ${top[1] + 260} Z`} fill="#fff8e6" opacity={0.22} filter={u('soft')} />
          })}
        </>,
      )}
      <Q p={fire} fill="#1b1816" />
      <Q p={fire} fill={u('fire')} />
      <Q p={frontRect(-0.55, 0.55, 0.78, 0.8, 2.17)} fill="#3a2e26" />
      <Outline p={fire} w={1.2} op={0.85} />
      <Outline p={panel} w={1.2} op={0.7} />
      {/* Rug */}
      <Q p={rug} fill="#e8e0d1" />
      <Q p={floorQuad(-0.85, 0.85, 1, 1.22, 1.82)} fill="none" stroke="#b9ad99" strokeWidth={1.2} />
      <Outline p={rug} w={1} op={0.6} />
      {/* Sofa along the left wall */}
      <Q p={backTop} fill="#cfc6b6" />
      <Q p={backFront} fill="#d6cebf" />
      <Q p={seatTop} fill="#ddd6c8" />
      <Q p={seatFront} fill="#c7bdab" />
      <Q p={seatFront} fill={u('down')} />
      <line x1={P(-1.32, 0.74, 1.65)[0]} y1={P(-1.32, 0.74, 1.65)[1]} x2={P(-1.04, 0.74, 1.65)[0]} y2={P(-1.04, 0.74, 1.65)[1]} stroke={INK} strokeWidth={0.9} opacity={0.6} />
      <Q p={armTop} fill="#d9d1c3" />
      <Q p={armEnd} fill="#cdc4b3" />
      <Q p={armEnd} fill={u('down')} />
      {[seatTop, seatFront, backFront, armEnd, armTop].map((p, i) => (
        <Outline key={i} p={p} w={1.1} op={0.7} />
      ))}
      {/* Coffee table */}
      <ellipse cx={tx} cy={floorTy} rx={trx * 0.8} ry={16} fill="#000" opacity={0.2} filter={u('soft')} />
      <rect x={tx - trx * 0.35} y={ty} width={trx * 0.7} height={floorTy - ty} fill="#7d6047" stroke={INK} strokeWidth={1.1} />
      <ellipse cx={tx} cy={ty + 6} rx={trx} ry={26} fill="#6f543d" />
      <ellipse cx={tx} cy={ty} rx={trx} ry={26} fill="#8e6e51" stroke={INK} strokeWidth={1.2} />
      <path d={`M${tx - 30} ${ty - 2} q-3 -28 10 -32 q14 4 10 32 z`} fill="#e8e2d6" stroke={INK} strokeWidth={0.9} />
      {/* Arc floor lamp */}
      {(() => {
        const base = P(1.05, 1, 1.45)
        const shade = P(0.25, -0.05, 1.5)
        return (
          <g>
            <ellipse cx={shade[0]} cy={shade[1] + 40} rx={70} ry={60} fill={u('glow')} opacity={0.6} />
            <path d={`M${base[0]} ${base[1]} C${base[0] + 10} ${base[1] - 380} ${shade[0] + 220} ${shade[1] - 160} ${shade[0]} ${shade[1]}`} fill="none" stroke="#2f2d29" strokeWidth={3} />
            <path d={`M${shade[0] - 34} ${shade[1] + 22} Q${shade[0]} ${shade[1] - 18} ${shade[0] + 34} ${shade[1] + 22} Z`} fill="#2f2d29" />
            <ellipse cx={base[0]} cy={base[1]} rx={30} ry={7} fill="#2f2d29" />
          </g>
        )
      })()}
      <Plant X={1.3} Z={2.05} size={1.2} u={u} />
      <Over a={P(-1.6, 1, Zb)} b={P(-1.6, 1, 1.15)} op={0.45} />
      <Over a={P(1.6, 1, Zb)} b={P(1.6, 1, 1.15)} op={0.45} />
    </g>
  )
}

function Lobby({ room, s, u, surface }: PartProps) {
  const Zb = room.shell.backZ
  const feature = frontRect(-0.95, 0.95, -1.25, 1, Zb)
  const deskTop = floorQuad(-0.85, 0.85, 0.33, 1.75, 1.95)
  const deskFront = frontRect(-0.85, 0.85, 0.33, 0.97, 1.75)
  const colL = frontRect(-1.38, -1.12, -1.25, 1, 2.0)
  const colLs = sideQuad(-1.12, -1.25, 1, 2.0, 2.26)
  const colR = frontRect(1.12, 1.38, -1.25, 1, 2.0)
  const colRs = sideQuad(1.12, -1.25, 1, 2.0, 2.26)
  const doorL = sideQuad(-1.8, -0.55, 1, 1.55, 2.2)
  const doorR = sideQuad(1.8, -0.55, 1, 1.55, 2.2)
  return (
    <g>
      {/* Coffered ceiling */}
      {[-1.2, -0.6, 0, 0.6, 1.2].map((X) => {
        const a = P(X, -1.25, Zb)
        const b = P(X, -1.25, 1.2)
        return <line key={X} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={0.7} opacity={0.3} />
      })}
      {[1.5, 1.85, 2.2].map((Z) => {
        const a = P(-1.8, -1.25, Z)
        const b = P(1.8, -1.25, Z)
        return <line key={Z} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={0.7} opacity={0.3} />
      })}
      {/* Fluted plaster either side of the feature wall */}
      <Q p={frontRect(-1.8, 1.8, -1.25, 1, Zb)} fill={u('wallLight')} />
      {Array.from({ length: 18 }, (_, i) => {
        const X = i < 9 ? -1.8 + (i + 0.5) * (0.85 / 9) : 0.95 + (i - 9 + 0.5) * (0.85 / 9)
        const a = P(X, -1.25, Zb)
        const b = P(X, 1, Zb)
        return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={0.6} opacity={0.22} />
      })}
      {surface('h-wall', <Q p={feature} fill={u('wallLight')} />)}
      <Outline p={feature} w={1.2} op={0.7} />
      {[doorL, doorR].map((d, i) => (
        <g key={i}>
          <Q p={d} fill="#bdb3a3" />
          <Q p={d} fill={u('down')} />
          <Outline p={d} w={1.1} op={0.7} />
        </g>
      ))}
      {surface('h-floor', <Q p={s.floor} fill={u('floorFade')} />)}
      {/* Columns */}
      {[
        [colL, colLs],
        [colR, colRs],
      ].map(([f, side], i) => (
        <g key={i}>
          <Q p={floorQuad(i ? 1.1 : -1.4, i ? 1.4 : -1.1, 1, 1.95, 2.3)} fill="#000" opacity={0.16} filter={u('blur')} />
          <Q p={side} fill="#d4ccbe" />
          <Q p={f} fill="#ede7dc" />
          <Q p={f} fill={u('wallLight')} />
          <Outline p={f} w={1.1} op={0.75} />
          <Outline p={side} w={0.9} op={0.5} />
        </g>
      ))}
      {/* Reception desk */}
      <Q p={floorQuad(-0.95, 0.95, 1, 1.68, 2.0)} fill="#000" opacity={0.2} filter={u('blur')} />
      {surface(
        'h-desk-front',
        <>
          <Q p={deskFront} fill={u('down')} />
          <Q p={frontRect(-0.85, 0.85, 0.33, 0.35, 1.75)} fill="#fff" opacity={0.25} />
        </>,
      )}
      <Q p={frontRect(-0.82, 0.82, 0.97, 1, 1.72)} fill="#2e2b27" />
      {surface('h-desk-top', <Q p={deskTop} fill={u('sheen')} />)}
      <Outline p={deskTop} w={1.2} op={0.8} />
      <Outline p={deskFront} w={1.2} op={0.8} />
      {/* Linear chandelier */}
      {(() => {
        const a = P(-0.75, -0.62, 1.85)
        const b = P(0.75, -0.62, 1.85)
        return (
          <g>
            {[-0.6, 0, 0.6].map((X) => {
              const t = P(X, -1.25, 1.85)
              const bt = P(X, -0.62, 1.85)
              return <line key={X} x1={t[0]} y1={t[1]} x2={bt[0]} y2={bt[1]} stroke={INK} strokeWidth={0.9} />
            })}
            <ellipse cx={(a[0] + b[0]) / 2} cy={a[1] + 30} rx={(b[0] - a[0]) / 1.6} ry={70} fill={u('glow')} opacity={0.55} />
            <rect x={a[0]} y={a[1] - 4} width={b[0] - a[0]} height={9} rx={4} fill="#c9a56b" stroke={INK} strokeWidth={1} />
          </g>
        )
      })()}
      <Plant X={-1.45} Z={1.3} size={1.35} u={u} />
      <Plant X={1.45} Z={1.3} size={1.35} u={u} />
    </g>
  )
}
