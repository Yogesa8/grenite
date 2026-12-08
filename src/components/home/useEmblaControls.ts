import { useCallback, useEffect, useState } from 'react'
import type { UseEmblaCarouselType } from 'embla-carousel-react'

type EmblaCarouselType = NonNullable<UseEmblaCarouselType[1]>

/** Tracks Embla's selected index and prev/next availability. */
export function useEmblaControls(api: EmblaCarouselType | undefined) {
  const [state, setState] = useState({ index: 0, canPrev: false, canNext: false, snaps: 0 })

  const sync = useCallback((a: EmblaCarouselType) => {
    setState({ index: a.selectedScrollSnap(), canPrev: a.canScrollPrev(), canNext: a.canScrollNext(), snaps: a.scrollSnapList().length })
  }, [])

  useEffect(() => {
    if (!api) return
    sync(api)
    api.on('select', sync).on('reInit', sync)
    return () => {
      api.off('select', sync).off('reInit', sync)
    }
  }, [api, sync])

  return {
    ...state,
    prev: useCallback(() => api?.scrollPrev(), [api]),
    next: useCallback(() => api?.scrollNext(), [api]),
    goTo: useCallback((i: number) => api?.scrollTo(i), [api]),
  }
}
