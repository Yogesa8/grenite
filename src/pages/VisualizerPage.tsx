import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Download, Heart, RotateCcw, Send, X } from 'lucide-react'
import type { VisualizerRoom, VisualizerSurface } from '../types'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { Breadcrumbs, breadcrumbJsonLd, type Crumb } from '../components/ui/Breadcrumbs'
import { Button } from '../components/ui/Button'
import { HandNote, Spinner } from '../components/ui/Misc'
import { Reveal } from '../components/animations/Reveal'
import { Draw } from '../components/animations/Draw'
import { PencilUnderline, RoomMiniSketch } from '../components/illustrations/Sketches'
import { useShortlist } from '../context/ShortlistContext'
import { useEnquiry } from '../context/EnquiryContext'
import { useToast } from '../context/ToastContext'
import { getProduct, products } from '../data/products'
import { applicationBySlug, finishBySlug, materialNames } from '../data/taxonomy'
import { siteConfig } from '../config/site'
import { cn, downloadBlob } from '../utils/format'
import { isRoom, roomById, rooms, surfaceOrder, type RoomDef } from '../components/visualizer/rooms'
import { SceneStage, type CompareMode } from '../components/visualizer/SceneStage'
import { StonePanel, suits } from '../components/visualizer/StonePanel'
import { previewFinish, useSurfaceTextures, type Applied } from '../components/visualizer/useSurfaceTextures'
import { exportScenePng } from '../components/visualizer/exportScene'

const crumbs: Crumb[] = [{ label: 'Material Studio', to: '/visualizer' }]
const ORIGINAL = 'original'
const DISCLAIMER = 'Illustrative preview — not an exact representation of the installed stone. Colour, scale and veining will vary.'

const supported = (room: RoomDef) => surfaceOrder.filter((s) => room.surfaces[s])

/** Stones from the URL. A room with no surface in the URL shows its suggested stones; "original" keeps the as-built finish. */
function readApplied(params: URLSearchParams, room: RoomDef): Applied {
  const keys = supported(room)
  if (!keys.some((s) => params.has(s))) return { ...room.defaults }
  const out: Applied = {}
  for (const s of keys) {
    const slug = params.get(s)
    if (slug && getProduct(slug)) out[s] = slug
  }
  return out
}

function describe(room: RoomDef, applied: Applied) {
  const parts = supported(room).map((s) => `${room.surfaces[s]!.label}: ${getProduct(applied[s])?.name ?? 'original finish'}`)
  return `${room.label} preview — ${parts.join('; ')}`
}

export default function VisualizerPage() {
  useDocumentMeta({
    title: 'The Material Studio — stone visualiser',
    description: 'Try marble, granite, quartzite and more on the floors, worktops and walls of real and drawn rooms. Compare stones side by side, save them and request a quote.',
    jsonLd: breadcrumbJsonLd(crumbs),
  })

  const [params, setParams] = useSearchParams()
  const roomParam = params.get('room')
  const roomId: VisualizerRoom = isRoom(roomParam) ? roomParam : 'kitchen'
  const room = roomById[roomId]
  const applied = useMemo<Applied>(() => readApplied(params, room), [params, room])

  const surfaces = supported(room)
  const [surfacePick, setSurfacePick] = useState<VisualizerSurface>('countertop')
  const surface = room.surfaces[surfacePick] ? surfacePick : surfaces[0]
  const [compare, setCompare] = useState<CompareMode>('off')
  const [split, setSplit] = useState(50)
  const [stoneB, setStoneB] = useState<string | undefined>()
  const [download, setDownload] = useState<'idle' | 'working' | 'error'>('idle')
  const svgRef = useRef<SVGSVGElement>(null)

  const { add } = useShortlist()
  const { openEnquiry } = useEnquiry()
  const { notify } = useToast()

  const write = useCallback(
    (nextRoom: VisualizerRoom, next: Applied) => {
      const p = new URLSearchParams()
      p.set('room', nextRoom)
      for (const s of supported(roomById[nextRoom])) p.set(s, next[s] ?? ORIGINAL)
      setParams(p, { replace: true, preventScrollReset: true })
    },
    [setParams],
  )

  const surfaceDef = room.surfaces[surface]!
  const stoneA = applied[surface]
  // A/B: default B is the first suited stone that differs from A.
  const effectiveB = useMemo(() => {
    if (stoneB && stoneB !== stoneA) return stoneB
    return products.find((p) => p.slug !== stoneA && suits(p, surfaceDef.applications))?.slug
  }, [stoneB, stoneA, surfaceDef])

  const main = useSurfaceTextures(room, applied)
  const original = useSurfaceTextures(room, {})
  const abApplied = useMemo<Applied>(() => ({ ...applied, [surface]: effectiveB }), [applied, surface, effectiveB])
  const ab = useSurfaceTextures(room, compare === 'ab' ? abApplied : applied)

  const selectRoom = (id: VisualizerRoom) => {
    if (id === roomId) return
    const next = roomById[id]
    // Carry stones across where the new room has the same surface; fill the rest with that room's suggestions.
    const carried: Applied = { ...next.defaults }
    for (const s of supported(next)) if (applied[s]) carried[s] = applied[s]
    write(id, carried)
    setStoneB(undefined)
  }

  const pick = (slug: string) => {
    if (compare === 'ab') {
      setStoneB(slug)
      return
    }
    write(roomId, { ...applied, [surface]: slug })
  }

  const clearSurface = (s: VisualizerSurface) => {
    const next = { ...applied }
    delete next[s]
    write(roomId, next)
  }

  const reset = () => {
    write(roomId, {})
    setCompare('off')
    setStoneB(undefined)
    notify(`${room.label} reset to its original finishes`, { tone: 'info' })
  }

  const appliedList = surfaces.flatMap((s) => {
    const p = getProduct(applied[s])
    return p ? [{ surface: s, product: p }] : []
  })

  const save = () => {
    appliedList.forEach(({ product }) => add('product', product.slug, { finish: previewFinish(product.slug), silent: true }))
    notify(appliedList.length === 1 ? `${appliedList[0].product.name} saved to your shortlist` : `${appliedList.length} stones saved to your shortlist`, {
      action: { label: 'View', to: '/shortlist' },
    })
  }

  const quote = () => {
    const unique = [...new Map(appliedList.map((a) => [a.product.slug, a.product])).values()]
    openEnquiry({
      requestType: 'quote',
      items: unique.map((p) => ({ kind: 'product' as const, slug: p.slug, name: p.name, finish: previewFinish(p.slug) })),
      message: `Material Studio preview: ${room.label} — ${appliedList.map((a) => `${room.surfaces[a.surface]!.label}: ${a.product.name}`).join('; ')}. Preview link: ${window.location.href}`,
    })
  }

  const exportPng = async () => {
    const svg = svgRef.current
    if (!svg || download === 'working') return
    setDownload('working')
    try {
      const lines = surfaces.map((s) => {
        const p = getProduct(applied[s])
        const f = p ? previewFinish(p.slug) : undefined
        return `${room.surfaces[s]!.label} — ${p ? `${p.name} (${materialNames[p.material]}${f ? `, ${finishBySlug[f].name.toLowerCase()}` : ''})` : 'original finish'}`
      })
      const blob = await exportScenePng(svg, { title: `${siteConfig.brand.name} Material Studio · ${room.label}`, lines, note: DISCLAIMER })
      downloadBlob(blob, `${siteConfig.brand.name.toLowerCase()}-${room.id}-preview.png`, 'image/png')
      setDownload('idle')
      notify('Preview downloaded')
    } catch {
      setDownload('error')
    }
  }

  // Keyboard support for the room tabs and the surface radio group (arrow keys move and select).
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const ids = rooms.map((r) => r.id)
    const i = ids.indexOf(roomId)
    const map: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: ids.length - 1 }
    if (!(e.key in map)) return
    e.preventDefault()
    const next = ids[(map[e.key] + ids.length) % ids.length]
    selectRoom(next)
    requestAnimationFrame(() => document.getElementById(`studio-tab-${next}`)?.focus())
  }
  const onRadioKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = surfaces.indexOf(surface)
    const map: Record<string, number> = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1 }
    if (!(e.key in map)) return
    e.preventDefault()
    const next = surfaces[(map[e.key] + surfaces.length) % surfaces.length]
    setSurfacePick(next)
    requestAnimationFrame(() => document.getElementById(`studio-surface-${next}`)?.focus())
  }

  const title = describe(room, applied)
  const nameA = getProduct(stoneA)?.name ?? 'Original'
  const nameB = getProduct(effectiveB)?.name ?? 'Original'
  const compareSides =
    compare === 'original'
      ? {
          before: { textures: original.textures, label: 'Original', title: describe(room, {}) },
          after: { textures: main.textures, label: 'Your selection', title },
          exportSide: 'after' as const,
        }
      : {
          before: { textures: main.textures, label: `A · ${nameA}`, title },
          after: { textures: ab.textures, label: `B · ${nameB}`, title: describe(room, abApplied) },
          exportSide: 'before' as const,
        }
  const pending = main.pending || (compare === 'ab' && ab.pending)
  const unsupported = Object.entries(room.unsupported) as [VisualizerSurface, string][]

  return (
    <>
      <header className="bg-grid border-b border-ink/10 pb-10 pt-[calc(var(--header-h)+2rem)] lg:pb-12 lg:pt-[calc(var(--header-h)+3rem)]">
        <div className="container-x grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Breadcrumbs items={crumbs} />
            <p className="eyebrow mt-6">Visualiser</p>
            <h1 className="display-lg mt-3 text-ink">
              The Material <em className="font-serif italic text-terracotta-ink">Studio</em>
            </h1>
            <Draw trigger="mount" delay={0.4} className="mt-2 w-44 text-terracotta sm:w-60">
              <PencilUnderline className="h-3 w-full" />
            </Draw>
          </div>
          <div className="lg:col-span-5">
            <p className="lead text-graphite">
              Choose a room, tap a surface and lay a stone on it. Compare against the original or set two stones side by side, then save the ones you love.
            </p>
          </div>
        </div>
      </header>

      <section className="container-x py-8 lg:py-12" aria-label="Material Studio">
        {/* Room tabs */}
        <div className="scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Choose a room" onKeyDown={onTabKey}>
          {rooms.map((r) => {
            const active = r.id === roomId
            return (
              <button
                key={r.id}
                id={`studio-tab-${r.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="studio-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => selectRoom(r.id)}
                className={cn(
                  'flex shrink-0 items-center gap-2.5 border px-3.5 py-2.5 text-left transition-colors sm:px-4',
                  active ? 'border-ink bg-ink text-ivory' : 'border-ink/20 bg-marble text-ink hover:border-ink/60',
                )}
              >
                <RoomMiniSketch className={cn('h-6 w-8', active ? 'text-sand' : 'text-graphite')} />
                <span>
                  <span className="block text-sm font-semibold">{r.label}</span>
                  <span className={cn('block text-[11px] uppercase tracking-[0.14em]', active ? 'text-limestone/70' : 'text-graphite')}>{r.photo ? 'Photograph' : 'Drawn scene'}</span>
                </span>
              </button>
            )
          })}
        </div>

        <div id="studio-panel" role="tabpanel" aria-labelledby={`studio-tab-${roomId}`} className="mt-6 grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Scene + actions */}
          <div className="min-w-0 lg:col-span-8 lg:col-start-5 lg:row-start-1">
            <SceneStage
              room={room}
              title={title}
              textures={main.textures}
              compare={compare}
              before={compareSides.before}
              after={compareSides.after}
              split={split}
              onSplit={setSplit}
              surface={surface}
              onSurface={setSurfacePick}
              pending={pending}
              failed={main.failed || (compare === 'ab' && ab.failed)}
              svgRef={svgRef}
              exportSide={compareSides.exportSide}
            />
            <p className="mt-3 text-xs leading-relaxed text-graphite">{DISCLAIMER}</p>
            <p className="mt-1 text-xs text-graphite">{room.blurb}</p>

            {/* Compare + actions */}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4 border-y border-ink/10 py-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-graphite" id="compare-label">
                  Compare
                </span>
                <div className="flex border border-ink/20" role="group" aria-labelledby="compare-label">
                  {(
                    [
                      ['off', 'Off'],
                      ['original', 'Original'],
                      ['ab', 'A / B'],
                    ] as const
                  ).map(([v, label]) => (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={compare === v}
                      onClick={() => {
                        setCompare(v)
                        setSplit(50)
                      }}
                      className={cn('px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors', compare === v ? 'bg-ink text-ivory' : 'text-ink hover:bg-limestone')}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
                <Button variant="ghost" size="sm" onClick={reset} icon={<RotateCcw size={14} strokeWidth={1.7} />}>
                  Reset
                </Button>
                <Button variant="outline" size="sm" onClick={exportPng} disabled={download === 'working'} icon={download === 'working' ? <Spinner /> : <Download size={14} strokeWidth={1.7} />}>
                  {download === 'working' ? 'Preparing…' : 'Download PNG'}
                </Button>
                <Button variant="outline" size="sm" onClick={save} disabled={appliedList.length === 0} icon={<Heart size={14} strokeWidth={1.7} />}>
                  Save
                </Button>
                <Button size="sm" onClick={quote} icon={<Send size={14} strokeWidth={1.7} />}>
                  Request quote
                </Button>
              </div>
            </div>
            {download === 'error' && (
              <p className="mt-3 text-sm text-terracotta-ink" role="alert">
                The preview could not be exported in this browser. Please try again, or take a screenshot instead.
              </p>
            )}
            {compare === 'ab' && (
              <p className="mt-3 text-sm text-graphite">
                Left: <strong className="text-ink">{nameA}</strong> · Right: <strong className="text-ink">{nameB}</strong> on the {surfaceDef.label.toLowerCase()}. Pick any stone in the library to change B; drag the
                handle or use the arrow keys to move the split.
              </p>
            )}
            {compare === 'original' && <p className="mt-3 text-sm text-graphite">Left: the room as photographed or drawn · Right: your selection. Drag the handle or use the arrow keys.</p>}

          </div>

          {/* Surface + stone library */}
          <aside className="min-w-0 lg:col-span-4 lg:col-start-1 lg:row-span-2 lg:row-start-1" aria-label="Surface and stone">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+1rem)]">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-graphite" id="surface-label">
                Surface
              </p>
              <div className="mt-2 grid grid-cols-3 gap-1.5" role="radiogroup" aria-labelledby="surface-label" onKeyDown={onRadioKey}>
                {surfaceOrder.map((s) => {
                  const def = room.surfaces[s]
                  if (!def) return null
                  const active = s === surface
                  return (
                    <button
                      key={s}
                      id={`studio-surface-${s}`}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      tabIndex={active ? 0 : -1}
                      onClick={() => setSurfacePick(s)}
                      className={cn('border px-2 py-2.5 text-center text-xs font-semibold leading-tight transition-colors', active ? 'border-ink bg-ink text-ivory' : 'border-ink/20 bg-marble text-ink hover:border-ink/60')}
                    >
                      {def.label}
                    </button>
                  )
                })}
              </div>
              {unsupported.map(([s, why]) => (
                <p key={s} className="mt-2 text-xs text-graphite">
                  <span className="font-semibold capitalize text-ink">{s === 'countertop' ? 'Worktop' : s}:</span> {why}
                </p>
              ))}
              <HandNote className="mt-3 hidden text-lg lg:inline-flex" rotate={-2} tone="graphite">
                or tap the pins on the picture
              </HandNote>
              <div className="mt-6">
                <StonePanel
                  surfaceLabel={surfaceDef.label}
                  applications={surfaceDef.applications}
                  selected={stoneA}
                  stoneB={compare === 'ab' ? effectiveB : undefined}
                  pickingB={compare === 'ab'}
                  onPick={pick}
                />
              </div>
            </div>
          </aside>

          {/* Current selections */}
          <div className="min-w-0 lg:col-span-8 lg:col-start-5 lg:row-start-2">
          <div>
            <h2 className="font-serif text-2xl text-ink">Your selections</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-3">
              {surfaces.map((s) => {
                const p = getProduct(applied[s])
                const def = room.surfaces[s]!
                const ok = p ? suits(p, def.applications) : true
                const f = p ? previewFinish(p.slug) : undefined
                return (
                  <li key={s} className={cn('relative flex gap-3 border bg-marble p-3', s === surface ? 'border-ink' : 'border-ink/15')}>
                    <button type="button" onClick={() => setSurfacePick(s)} className="flex min-w-0 flex-1 gap-3 text-left" aria-label={`Edit the ${def.label.toLowerCase()}`}>
                      <span className="h-12 w-12 shrink-0 overflow-hidden bg-limestone" style={{ backgroundColor: p?.tone ?? room.original[s] }}>
                        {p && <img src={p.images.closeupSmall} alt="" className="h-full w-full object-cover" loading="lazy" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-graphite">{def.label}</span>
                        <span className="block truncate text-sm font-semibold text-ink">{p ? p.name : 'Original finish'}</span>
                        {p && (
                          <span className="block text-xs text-graphite">
                            {materialNames[p.material]}
                            {f ? ` · ${finishBySlug[f].name}` : ''}
                          </span>
                        )}
                      </span>
                    </button>
                    {p && (
                      <button type="button" onClick={() => clearSurface(s)} className="grid h-7 w-7 shrink-0 place-items-center text-graphite hover:text-ink" aria-label={`Remove ${p.name} from the ${def.label.toLowerCase()}`}>
                        <X size={14} aria-hidden />
                      </button>
                    )}
                    {p && !ok && (
                      <span className="absolute -bottom-2 left-3 bg-ivory px-1 text-[11px] text-terracotta-ink">Not usually specified here — ask us</span>
                    )}
                  </li>
                )
              })}
            </ul>
            <p className="mt-5 text-xs leading-relaxed text-graphite">
              Suitability ticks follow each stone’s typical applications ({surfaceDef.applications.map((x) => applicationBySlug[x].name.toLowerCase()).join(', ')} for the{' '}
              {surfaceDef.label.toLowerCase()}). Every project is different —{' '}
              <Link to="/materials/compare" className="link-underline text-ink">
                compare materials
              </Link>{' '}
              or ask us before you decide.
            </p>
          </div>
          </div>
        </div>
      </section>

      <section className="border-t border-ink/10 bg-limestone/50 py-14 lg:py-20" aria-labelledby="studio-next">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow">After the preview</p>
            <h2 id="studio-next" className="display-md mt-3 text-ink">
              See it in <em className="italic">your</em> light
            </h2>
          </Reveal>
          <ol className="grid gap-8 sm:grid-cols-3 lg:col-span-8">
            {[
              ['01', 'Order samples', 'Hold real stone against your cabinetry, flooring and daylight — the only true test of colour.', () => openEnquiry({ requestType: 'sample', items: appliedList.map((a) => ({ kind: 'product' as const, slug: a.product.slug, name: a.product.name })) }), 'Request samples'],
              ['02', 'Choose your slab', 'Every block is different. Reserve the exact slab — or a bookmatched pair — for a statement surface.', null, 'Browse slabs'],
              ['03', 'Talk it through', 'Share your plans and we will suggest thicknesses, edges and finishes that suit the way you live.', () => openEnquiry({ requestType: 'consultation' }), 'Book a consultation'],
            ].map(([n, h, t, action, cta]) => (
              <li key={n as string} className="border-t border-ink/20 pt-4">
                <span className="hand text-2xl text-terracotta-ink">{n as string}</span>
                <h3 className="mt-1 font-serif text-2xl text-ink">{h as string}</h3>
                <p className="mt-2 text-sm leading-relaxed text-graphite">{t as string}</p>
                {action ? (
                  <button type="button" onClick={action as () => void} className="link-underline mt-3 text-sm font-semibold text-ink">
                    {cta as string}
                  </button>
                ) : (
                  <Link to="/slabs" className="link-underline mt-3 inline-block text-sm font-semibold text-ink">
                    {cta as string}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}
