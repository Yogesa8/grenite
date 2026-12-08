import type { Ref } from 'react'
import type { VisualizerSurface } from '../../types'
import { BeforeAfter } from '../ui/BeforeAfter'
import { Spinner } from '../ui/Misc'
import { Draw } from '../animations/Draw'
import { SketchCircle } from '../illustrations/Sketches'
import { cn } from '../../utils/format'
import { RoomScene, sceneSize } from './RoomScene'
import type { RoomDef } from './rooms'

export type CompareMode = 'off' | 'original' | 'ab'

interface SceneStageProps {
  room: RoomDef
  title: string
  textures: Record<string, string>
  compare: CompareMode
  /** Left half in compare mode. */
  before?: { textures: Record<string, string>; label: string; title: string }
  /** Right half in compare mode. */
  after?: { textures: Record<string, string>; label: string; title: string }
  split: number
  onSplit: (v: number) => void
  surface: VisualizerSurface
  onSurface: (s: VisualizerSurface) => void
  pending: boolean
  failed: boolean
  svgRef: Ref<SVGSVGElement>
  /** Which scene the export uses in compare mode. */
  exportSide: 'before' | 'after'
}

export function SceneStage({ room, title, textures, compare, before, after, split, onSplit, surface, onSurface, pending, failed, svgRef, exportSide }: SceneStageProps) {
  const size = sceneSize(room)
  const aspect = `${size.width}/${size.height}`
  const surfaces = Object.entries(room.surfaces) as [VisualizerSurface, { label: string }][]

  return (
    <div className="relative">
      {compare !== 'off' && before && after ? (
        <BeforeAfter
          aspect={aspect}
          value={split}
          onValueChange={onSplit}
          beforeLabel={before.label}
          afterLabel={after.label}
          label={`Compare ${before.label} with ${after.label}`}
          className="sketch-frame"
          before={<RoomScene room={room} textures={before.textures} title={before.title} className="h-full w-full" svgRef={exportSide === 'before' ? svgRef : undefined} />}
          after={<RoomScene room={room} textures={after.textures} title={after.title} className="h-full w-full" svgRef={exportSide === 'after' ? svgRef : undefined} />}
        />
      ) : (
        <div className="sketch-frame relative overflow-hidden bg-limestone" style={{ aspectRatio: aspect }}>
          <RoomScene room={room} textures={textures} title={title} className="absolute inset-0 h-full w-full" svgRef={svgRef} />
          {/* On-scene surface pins — the same choice as the surface selector beside the stone library. */}
          <div className="absolute inset-0">
            {surfaces.map(([key, s]) => {
              const at = room.hotspots[key]
              if (!at) return null
              const active = key === surface
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onSurface(key)}
                  aria-pressed={active}
                  aria-label={`Select the ${s.label.toLowerCase()}`}
                  className={cn(
                    'group absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] shadow-[0_6px_18px_-8px_rgba(40,40,36,0.6)] transition-colors sm:px-3.5 sm:py-1.5 sm:text-[11px]',
                    active ? 'bg-ink text-ivory' : 'bg-ivory/90 text-ink backdrop-blur-sm hover:bg-ivory',
                  )}
                  style={{ left: `${(at[0] / size.width) * 100}%`, top: `${(at[1] / size.height) * 100}%` }}
                >
                  <span className="relative z-[1] inline-flex items-center gap-1.5">
                    <span className={cn('h-1.5 w-1.5 rounded-full', active ? 'bg-sand' : 'bg-terracotta')} aria-hidden />
                    {s.label}
                  </span>
                  {active && (
                    <Draw key={`${room.id}-${key}`} trigger="mount" duration={0.9} className="pointer-events-none absolute -inset-x-4 -inset-y-3 text-terracotta sm:-inset-x-5 sm:-inset-y-3.5">
                      <SketchCircle className="h-full w-full" />
                    </Draw>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}
      {(pending || failed) && (
        <p className={cn('absolute right-3 top-3 z-[3] inline-flex items-center gap-2 bg-ivory/95 px-3 py-1.5 text-xs shadow-sm', failed ? 'text-terracotta-ink' : 'text-graphite')} role="status">
          {failed ? 'A stone image could not be loaded — try again.' : (
            <>
              <Spinner /> Laying the stone…
            </>
          )}
        </p>
      )}
    </div>
  )
}
