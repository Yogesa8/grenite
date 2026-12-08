import { useEffect, useMemo, useState } from 'react'
import type { FinishSlug, VisualizerSurface } from '../../types'
import { getProduct } from '../../data/products'
import type { RoomDef } from './rooms'
import { renderLayer } from './textureRenderer'

export type Applied = Partial<Record<VisualizerSurface, string>>

/** How much of the photo's reflections a finish keeps. */
export function glossFor(finish: FinishSlug | undefined) {
  if (finish === 'polished') return 1
  if (finish === 'honed' || finish === 'filled') return 0.4
  return 0.22
}

/** Default finish for a stone in the preview: polished where offered, otherwise its first finish. */
export function previewFinish(slug: string): FinishSlug | undefined {
  const p = getProduct(slug)
  if (!p) return undefined
  return p.finishes.includes('polished') ? 'polished' : p.finishes[0]
}

interface State {
  textures: Record<string, string>
  failed: string[]
}

/**
 * Renders the stone textures for every layer of a room that has a stone applied. Results are cached by the
 * renderer, so switching back to a stone is instant. `pending` is true while any layer is still rendering.
 */
export function useSurfaceTextures(room: RoomDef, applied: Applied) {
  const jobs = useMemo(
    () =>
      room.layers.flatMap((layer) => {
        const slug = applied[layer.surface]
        const product = getProduct(slug)
        if (!slug || !product) return []
        const gloss = glossFor(previewFinish(slug))
        return [{ key: `${layer.id}|${slug}`, layer, src: product.images.slab, gloss }]
      }),
    [room, applied],
  )
  const signature = jobs.map((j) => j.key).join(',')
  const [state, setState] = useState<State>({ textures: {}, failed: [] })

  useEffect(() => {
    let live = true
    for (const job of jobs) {
      if (state.textures[job.key]) continue
      renderLayer(job.layer, job.src, job.gloss).then(
        (url) => live && setState((s) => ({ ...s, textures: { ...s.textures, [job.key]: url }, failed: s.failed.filter((k) => k !== job.key) })),
        () => live && setState((s) => (s.failed.includes(job.key) ? s : { ...s, failed: [...s.failed, job.key] })),
      )
    }
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-run only when the set of jobs changes
  }, [signature])

  const textures: Record<string, string> = {}
  let pending = false
  let failed = false
  for (const job of jobs) {
    const url = state.textures[job.key]
    if (url) textures[job.layer.id] = url
    else if (state.failed.includes(job.key)) failed = true
    else pending = true
  }
  return { textures, pending, failed }
}
