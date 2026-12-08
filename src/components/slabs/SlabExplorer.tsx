import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Expand, Minus, Plus, RotateCcw, ScanSearch, StickyNote } from 'lucide-react'
import type { Product, Slab } from '../../types'
import { useMotion } from '../../context/MotionContext'
import { Lightbox, type LightboxImage } from '../ui/Lightbox'
import { MeasureLine, SketchCircle } from '../illustrations/Sketches'
import { cn, formatDimensions } from '../../utils/format'

// ── View model ────────────────────────────────────────────────────────────────
// z = zoom (1–6). x/y = translation as a fraction of the viewport (always ≤ 0).
// Screen point = (x, y) + z · scenePoint, where scenePoint ∈ [0,1]².
interface View {
  z: number
  x: number
  y: number
}
const MAX_Z = 6
const HOME: View = { z: 1, x: 0, y: 0 }
const LOUPE = 220
const LOUPE_FACTOR = 2.6

function clampView(v: View): View {
  const z = Math.min(MAX_Z, Math.max(1, v.z))
  return {
    z,
    x: Math.min(0, Math.max(1 - z, v.x)),
    y: Math.min(0, Math.max(1 - z, v.y)),
  }
}
function zoomAt(v: View, z2: number, u: number, w: number): View {
  const z = Math.min(MAX_Z, Math.max(1, z2))
  const px = (u - v.x) / v.z
  const py = (w - v.y) / v.z
  return clampView({ z, x: u - px * z, y: w - py * z })
}
const centerOn = (px: number, py: number, z: number) => clampView({ z, x: 0.5 - px * z, y: 0.5 - py * z })

export type ExplorerMode = 'single' | 'book' | 'quad'

interface Tile {
  base: string
  hi: string
  small: string
  flipX: boolean
  flipY: boolean
}

interface Spot {
  id: string
  label: string
  u: number
  w: number
}

function seeded(seed: number, i: number) {
  const s = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453
  return s - Math.floor(s)
}

function spotLabels(product: Product): [string, string] {
  switch (product.material) {
    case 'granite':
      return ['crystal cluster', 'mineral flecks']
    case 'travertine':
      return ['natural pores', 'banding']
    case 'onyx':
    case 'sandstone':
      return ['flowing band', 'translucent zone']
    case 'quartz':
    case 'limestone':
      return ['surface grain', 'subtle cloud']
    default:
      return ['primary vein', 'crystal cluster']
  }
}

interface SlabExplorerProps {
  slab: Slab
  product: Product
  /** Bookmatched partner (already mirrored image on disk). */
  partner?: Slab
  className?: string
  /** Limit stage height (CSS length) — e.g. inside dialogs */
  maxHeight?: string
  initialMode?: ExplorerMode
  /** Show the full-screen (Lightbox) control. Disable inside modal dialogs. */
  fullscreen?: boolean
}

/**
 * Interactive Slab Explorer: the complete slab at its true proportion, with hover loupe,
 * wheel/pinch/keyboard zoom up to 6× with drag-to-pan, minimap, vein hotspots and
 * single / bookmatch / four-way bookmatch showroom compositions.
 */
export function SlabExplorer({ slab, product, partner, className, maxHeight = '72vh', initialMode = 'single', fullscreen = true }: SlabExplorerProps) {
  const { reducedMotion, finePointer } = useMotion()
  const [mode, setMode] = useState<ExplorerMode>(initialMode)
  const [view, setViewState] = useState<View>(HOME)
  const viewRef = useRef<View>(HOME)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [loupeOn, setLoupeOn] = useState(true)
  const [notesOn, setNotesOn] = useState(true)
  const [loupe, setLoupe] = useState<{
    u: number
    w: number
    cx: number
    cy: number
  } | null>(null)
  const [dragging, setDragging] = useState(false)
  const [hint, setHint] = useState<string | null>(null)
  const [hiReady, setHiReady] = useState(false)
  const [viewer, setViewer] = useState<number | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef<{ dist: number; mx: number; my: number } | null>(null)
  const hintTimer = useRef<number | undefined>(undefined)
  const hintShown = useRef(false)

  const setView = useCallback((v: View) => {
    viewRef.current = v
    setViewState(v)
  }, [])

  // In a pair, the non-mirrored slab is the "left page".
  const [left, right] = partner ? (slab.mirrored ? [partner, slab] : [slab, partner]) : [slab, slab]
  const L = left.lengthMm
  const H = left.heightMm

  const tiles: Tile[] = useMemo(() => {
    const t = (s: Slab, flipX = false, flipY = false): Tile => ({
      base: s.image,
      hi: s.imageLarge,
      small: s.imageSmall,
      flipX,
      flipY,
    })
    if (mode === 'single') return [t(slab)]
    if (mode === 'book') return partner ? [t(left), t(right)] : [t(slab), t(slab, true)]
    return [t(left), t(left, true), t(left, false, true), t(left, true, true)]
  }, [mode, slab, partner, left, right])

  const cols = mode === 'single' ? 1 : 2
  const rows = mode === 'quad' ? 2 : 1
  const aspect = (L * cols) / (H * rows)

  // Hotspots in single-tile coordinates, mapped into the current scene.
  const spots: Spot[] = useMemo(() => {
    const [a, b] = spotLabels(product)
    const base = [
      {
        id: 'a',
        label: a,
        u: 0.22 + seeded(slab.seed, 1) * 0.22,
        w: 0.28 + seeded(slab.seed, 2) * 0.3,
      },
      {
        id: 'b',
        label: b,
        u: 0.58 + seeded(slab.seed, 3) * 0.22,
        w: 0.45 + seeded(slab.seed, 4) * 0.3,
      },
    ]
    if (mode === 'single') return base
    const mapped = base.map((s) => ({
      ...s,
      u: s.u / 2,
      w: mode === 'quad' ? s.w / 2 : s.w,
    }))
    return [...mapped, { id: 'seam', label: 'seam point', u: 0.5, w: 0.5 }]
  }, [product, slab.seed, mode])

  // Reset view when the composition changes.
  useEffect(() => setView(HOME), [mode, slab.slug, setView])

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Load high-res sources once the user starts exploring.
  useEffect(() => {
    if (view.z > 1.2 || loupe) setHiReady(true)
  }, [view.z, loupe])

  const flash = (text: string) => {
    setHint(text)
    window.clearTimeout(hintTimer.current)
    hintTimer.current = window.setTimeout(() => setHint(null), 1800)
  }

  // Native wheel listener (non-passive) — zooms with Ctrl/⌘ or trackpad pinch, or when already zoomed.
  // At 1× a plain wheel scrolls the page, so the explorer never traps scrolling.
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      const v = viewRef.current
      const wantsZoom = e.ctrlKey || e.metaKey || v.z > 1
      if (!wantsZoom) {
        // Page scrolling passes through; explain zoom once rather than on every wheel tick.
        if (!hintShown.current) {
          hintShown.current = true
          flash('Ctrl + scroll, pinch or + / − to zoom')
        }
        return
      }
      e.preventDefault()
      const r = el.getBoundingClientRect()
      const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022))
      setView(zoomAt(v, v.z * factor, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [setView])

  const rel = (clientX: number, clientY: number) => {
    const r = stageRef.current!.getBoundingClientRect()
    return {
      u: (clientX - r.left) / r.width,
      w: (clientY - r.top) / r.height,
      cx: clientX - r.left,
      cy: clientY - r.top,
    }
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2) {
      const [a, b] = Array.from(pointers.current.values())
      gesture.current = {
        dist: Math.hypot(a.x - b.x, a.y - b.y),
        mx: (a.x + b.x) / 2,
        my: (a.y + b.y) / 2,
      }
    }
    setDragging(true)
    setLoupe(null)
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const prev = pointers.current.get(e.pointerId)
    if (!prev) {
      if (e.pointerType === 'mouse' && finePointer && loupeOn && viewRef.current.z < 2.5) setLoupe(rel(e.clientX, e.clientY))
      return
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const r = stageRef.current!.getBoundingClientRect()
    if (pointers.current.size === 2 && gesture.current) {
      const [a, b] = Array.from(pointers.current.values())
      const dist = Math.hypot(a.x - b.x, a.y - b.y)
      const mx = (a.x + b.x) / 2
      const my = (a.y + b.y) / 2
      const g = gesture.current
      let v = zoomAt(viewRef.current, viewRef.current.z * (dist / (g.dist || dist)), (mx - r.left) / r.width, (my - r.top) / r.height)
      v = clampView({
        ...v,
        x: v.x + (mx - g.mx) / r.width,
        y: v.y + (my - g.my) / r.height,
      })
      gesture.current = { dist, mx, my }
      setView(v)
      return
    }
    const v = viewRef.current
    setView(
      clampView({
        ...v,
        x: v.x + (e.clientX - prev.x) / r.width,
        y: v.y + (e.clientY - prev.y) / r.height,
      }),
    )
  }

  const endPointer = (e: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) gesture.current = null
    if (pointers.current.size === 0) setDragging(false)
  }

  const zoomBy = (f: number) => setView(zoomAt(viewRef.current, viewRef.current.z * f, 0.5, 0.5))

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const v = viewRef.current
    const step = 0.08
    const map: Record<string, () => View> = {
      ArrowLeft: () => clampView({ ...v, x: v.x + step }),
      ArrowRight: () => clampView({ ...v, x: v.x - step }),
      ArrowUp: () => clampView({ ...v, y: v.y + step }),
      ArrowDown: () => clampView({ ...v, y: v.y - step }),
      '+': () => zoomAt(v, v.z * 1.35, 0.5, 0.5),
      '=': () => zoomAt(v, v.z * 1.35, 0.5, 0.5),
      '-': () => zoomAt(v, v.z / 1.35, 0.5, 0.5),
      '0': () => HOME,
    }
    const fn = map[e.key]
    if (fn) {
      e.preventDefault()
      setView(fn())
    }
  }

  const transition = dragging || reducedMotion ? 'none' : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)'
  const transform = `translate(${view.x * 100}%, ${view.y * 100}%) scale(${view.z})`

  const lightboxImages: LightboxImage[] =
    mode === 'single' || !partner
      ? [
          {
            src: slab.imageLarge,
            srcSet: `${slab.image} 1400w, ${slab.imageLarge} 2800w`,
            alt: `Slab ${slab.id}: ${product.name}`,
            caption: `${slab.id} · ${product.name} · ${formatDimensions(slab.lengthMm, slab.heightMm)}`,
          },
        ]
      : [left, right].map((s) => ({
          src: s.imageLarge,
          srcSet: `${s.image} 1400w, ${s.imageLarge} 2800w`,
          alt: `Slab ${s.id}: ${product.name}`,
          caption: `${s.id} · bookmatched half`,
        }))

  const modes: { value: ExplorerMode; label: string }[] = [
    { value: 'single', label: 'Single slab' },
    { value: 'book', label: partner ? 'Bookmatch' : 'Bookmatch preview' },
    { value: 'quad', label: partner ? 'Quad · 4-way' : '4-way preview' },
  ]

  const instructionsId = `explorer-help-${slab.slug}`

  return (
    <div className={cn('relative', className)}>
      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Composition">
          {modes.map((m) => (
            <button
              key={m.value}
              type="button"
              aria-pressed={mode === m.value}
              onClick={() => setMode(m.value)}
              className={cn('chip min-h-10 !px-3.5 text-xs', mode === m.value && '!border-ink !bg-ink !text-ivory')}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1" role="group" aria-label="Zoom controls">
          <ToolButton label="Zoom out" onClick={() => zoomBy(1 / 1.5)} disabled={view.z <= 1}>
            <Minus size={16} />
          </ToolButton>
          <span className="w-12 text-center text-xs tabular-nums" aria-live="polite" aria-label={`Zoom ${Math.round(view.z * 100)} percent`}>
            {view.z.toFixed(1)}×
          </span>
          <ToolButton label="Zoom in" onClick={() => zoomBy(1.5)} disabled={view.z >= MAX_Z}>
            <Plus size={16} />
          </ToolButton>
          <ToolButton label="Reset view" onClick={() => setView(HOME)} disabled={view.z === 1}>
            <RotateCcw size={15} />
          </ToolButton>
          {finePointer && (
            <ToolButton label={loupeOn ? 'Turn magnifier off' : 'Turn magnifier on'} pressed={loupeOn} onClick={() => setLoupeOn(!loupeOn)}>
              <ScanSearch size={16} />
            </ToolButton>
          )}
          <ToolButton label={notesOn ? 'Hide vein notes' : 'Show vein notes'} pressed={notesOn} onClick={() => setNotesOn(!notesOn)}>
            <StickyNote size={15} />
          </ToolButton>
          {fullscreen && (
            <ToolButton label="Full screen" onClick={() => setViewer(0)}>
              <Expand size={15} />
            </ToolButton>
          )}
        </div>
      </div>

      {/* Showroom stage */}
      <div className="relative bg-gradient-to-b from-limestone/70 to-limestone/30 px-4 pb-10 pt-6 sm:px-10 sm:pb-14 sm:pt-10">
        <div className="relative mx-auto" style={{ maxWidth: `calc(${maxHeight} * ${aspect})` }}>
          <div
            ref={stageRef}
            tabIndex={0}
            role="group"
            aria-roledescription="slab explorer"
            aria-label={`${product.name} slab ${slab.id}, ${mode === 'single' ? 'single slab' : mode === 'book' ? 'bookmatched pair' : 'four-way bookmatch'}`}
            aria-describedby={instructionsId}
            onKeyDown={onKeyDown}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endPointer}
            onPointerCancel={endPointer}
            onPointerLeave={() => setLoupe(null)}
            onDoubleClick={(e) => {
              const p = rel(e.clientX, e.clientY)
              setView(viewRef.current.z > 1.5 ? HOME : zoomAt(viewRef.current, 3, p.u, p.w))
            }}
            data-lenis-prevent-wheel={view.z > 1 ? '' : undefined}
            className={cn(
              'relative overflow-hidden bg-ink/10 shadow-[0_40px_50px_-38px_rgba(40,40,36,0.85),0_2px_0_rgba(40,40,36,0.08)] outline-none focus-visible:ring-2 focus-visible:ring-terracotta-ink focus-visible:ring-offset-4',
              view.z > 1 ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : loupeOn && finePointer ? 'cursor-none' : 'cursor-zoom-in',
            )}
            style={{ aspectRatio: `${aspect}`, touchAction: 'none' }}
          >
            <div className="absolute inset-0 origin-top-left will-transform" style={{ transform, transition }}>
              <SceneTiles tiles={tiles} cols={cols} rows={rows} hi={hiReady} alt={`${product.name} slab ${slab.id}`} />
            </div>

            {/* Hotspots — overlay so they keep a constant size while zooming */}
            {notesOn &&
              // Small stages: fewer notes keep the mirrored composition legible.
              (size.w > 0 && size.w < 520 && mode !== 'single' ? spots.filter((s) => s.id !== 'b') : spots).map((s) => {
                const sx = view.x + s.u * view.z
                const sy = view.y + s.w * view.z
                if (sx < 0.03 || sx > 0.97 || sy < 0.05 || sy > 0.95) return null
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setView(centerOn(s.u, s.w, s.id === 'seam' ? 2.5 : 3.2))}
                    className="group absolute z-[2] -translate-x-1/2 -translate-y-1/2"
                    style={{
                      left: `${sx * 100}%`,
                      top: `${sy * 100}%`,
                      transition: dragging || reducedMotion ? 'none' : 'left .45s cubic-bezier(.22,1,.36,1), top .45s cubic-bezier(.22,1,.36,1)',
                    }}
                    aria-label={`Zoom to ${s.label}`}
                  >
                    <SketchCircle className="h-12 w-16 text-ivory drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] transition-transform group-hover:scale-110 sm:h-14 sm:w-20" />
                    <span className="hand pointer-events-none absolute left-1/2 top-full mt-0.5 -translate-x-1/2 whitespace-nowrap rounded-sm bg-ivory/85 px-1.5 text-base leading-tight text-terracotta-ink sm:text-lg">
                      {s.label}
                    </span>
                  </button>
                )
              })}

            {/* Seam lines */}
            {mode !== 'single' && view.z === 1 && (
              <>
                <span className="pointer-events-none absolute inset-y-0 left-1/2 z-[1] w-px bg-ivory/80" aria-hidden />
                {mode === 'quad' && <span className="pointer-events-none absolute inset-x-0 top-1/2 z-[1] h-px bg-ivory/80" aria-hidden />}
              </>
            )}

            {/* Magnifier loupe */}
            {loupe && size.w > 0 && !dragging && <Loupe loupe={loupe} view={view} size={size} tiles={tiles} cols={cols} rows={rows} />}

            {/* Minimap */}
            {view.z > 1.05 && (
              <div className="absolute bottom-3 right-3 z-[3] w-28 border border-ivory/80 bg-ink/30 shadow-lg sm:w-36" style={{ aspectRatio: `${aspect}` }} aria-hidden>
                <SceneTiles tiles={tiles} cols={cols} rows={rows} hi={false} small alt="" />
                <span
                  className="absolute border-2 border-terracotta bg-ivory/15"
                  style={{
                    left: `${(-view.x / view.z) * 100}%`,
                    top: `${(-view.y / view.z) * 100}%`,
                    width: `${100 / view.z}%`,
                    height: `${100 / view.z}%`,
                  }}
                />
              </div>
            )}

            {hint && (
              <p className="pointer-events-none absolute left-1/2 top-1/2 z-[4] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink/80 px-4 py-2 text-xs text-ivory" role="status">
                {hint}
              </p>
            )}
          </div>

          {/* Floor line & annotations */}
          <span className="pointer-events-none absolute -bottom-3 left-[-6%] right-[-6%] h-px bg-ink/25" aria-hidden />
          <div className="mt-6">
            <MeasureLine label={`${(L * cols).toLocaleString('en-GB')} mm${mode !== 'single' ? ' combined' : ''}`} />
          </div>
          <div className="absolute -right-7 top-0 hidden h-full sm:block">
            <MeasureLine vertical label={`${(H * rows).toLocaleString('en-GB')} mm`} />
          </div>
          {mode !== 'single' && (
            <p className="hand pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 -rotate-2 whitespace-nowrap text-xl text-terracotta-ink" aria-hidden>
              veins mirror at the seam
            </p>
          )}
        </div>
      </div>

      <p id={instructionsId} className="mt-3 text-xs text-graphite">
        Drag to pan · double-click, pinch, Ctrl + scroll or + / − to zoom (up to 6×) · arrow keys pan · 0 resets.
        {mode !== 'single' && !partner && ' Bookmatch modes for this slab are a visual preview only — it is not part of a reserved pair.'}
        {mode === 'quad' && partner && ' Four-way layouts need four consecutive slabs; the quad view is a mirrored preview.'}
      </p>

      {fullscreen && <Lightbox images={lightboxImages} index={viewer} onClose={() => setViewer(null)} onIndexChange={setViewer} label="Full-screen slab viewer" />}
    </div>
  )
}

function ToolButton({ label, onClick, disabled, pressed, children }: { label: string; onClick: () => void; disabled?: boolean; pressed?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={cn('inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/20 transition-colors hover:border-ink disabled:opacity-35', pressed && 'bg-ink text-ivory')}
    >
      {children}
    </button>
  )
}

function SceneTiles({ tiles, cols, rows, hi, small, alt }: { tiles: Tile[]; cols: number; rows: number; hi: boolean; small?: boolean; alt: string }) {
  return (
    <div
      className="grid h-full w-full"
      style={{
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`,
      }}
    >
      {tiles.map((t, i) => (
        <TileImage key={`${t.base}-${i}-${t.flipX}-${t.flipY}`} tile={t} hi={hi} small={small} alt={i === 0 ? alt : ''} />
      ))}
    </div>
  )
}

function TileImage({ tile, hi, small, alt }: { tile: Tile; hi: boolean; small?: boolean; alt: string }) {
  const [hiState, setHiState] = useState<'idle' | 'loaded' | 'error'>('idle')
  const style = {
    transform: `scale(${tile.flipX ? -1 : 1}, ${tile.flipY ? -1 : 1})`,
  }
  return (
    <div className="relative h-full w-full overflow-hidden">
      <img src={small ? tile.small : tile.base} alt={alt} draggable={false} className="absolute inset-0 h-full w-full select-none object-cover" style={style} />
      {hi && !small && hiState !== 'error' && (
        <img
          src={tile.hi}
          alt=""
          draggable={false}
          onLoad={() => setHiState('loaded')}
          onError={() => setHiState('error')}
          className={cn('absolute inset-0 h-full w-full select-none object-cover transition-opacity duration-500', hiState === 'loaded' ? 'opacity-100' : 'opacity-0')}
          style={style}
        />
      )}
    </div>
  )
}

function Loupe({
  loupe,
  view,
  size,
  tiles,
  cols,
  rows,
}: {
  loupe: { u: number; w: number; cx: number; cy: number }
  view: View
  size: { w: number; h: number }
  tiles: Tile[]
  cols: number
  rows: number
}) {
  const zl = view.z * LOUPE_FACTOR
  const px = (loupe.u - view.x) / view.z
  const py = (loupe.w - view.y) / view.z
  return (
    <div
      className="pointer-events-none absolute z-[3] overflow-hidden rounded-full border-2 border-ivory shadow-[0_10px_30px_rgba(0,0,0,0.35)]"
      style={{
        width: LOUPE,
        height: LOUPE,
        left: loupe.cx - LOUPE / 2,
        top: loupe.cy - LOUPE / 2,
      }}
      aria-hidden
    >
      <div
        className="absolute"
        style={{
          width: size.w * zl,
          height: size.h * zl,
          left: LOUPE / 2 - px * size.w * zl,
          top: LOUPE / 2 - py * size.h * zl,
        }}
      >
        <SceneTiles tiles={tiles} cols={cols} rows={rows} hi alt="" />
      </div>
      <span className="absolute left-1/2 top-1/2 h-3 w-px -translate-x-1/2 -translate-y-1/2 bg-ivory/80" />
      <span className="absolute left-1/2 top-1/2 h-px w-3 -translate-x-1/2 -translate-y-1/2 bg-ivory/80" />
      <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-ink/70 px-2 text-[0.6rem] font-semibold tracking-wider text-ivory">{(view.z * LOUPE_FACTOR).toFixed(1)}×</span>
    </div>
  )
}
