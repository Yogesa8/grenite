import { useEffect, useId, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import { testimonials } from '../../data/content'
import { useMotion } from '../../context/MotionContext'
import { DemoNotice, Eyebrow } from '../ui/Misc'
import { cn } from '../../utils/format'
import { useEmblaControls } from './useEmblaControls'

const AUTOPLAY_MS = 7000

export function Testimonials() {
  const [viewportRef, api] = useEmblaCarousel({ loop: true, align: 'center' })
  const c = useEmblaControls(api)
  const { reducedMotion } = useMotion()
  const id = useId()
  const [userPaused, setUserPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const playing = !reducedMotion && !userPaused && !hovered && !focused

  useEffect(() => {
    if (!api || !playing) return
    const t = window.setInterval(() => {
      if (document.visibilityState === 'visible') api.scrollNext()
    }, AUTOPLAY_MS)
    // Any drag interaction pauses autoplay until the user resumes it.
    const onPointerDown = () => setUserPaused(true)
    api.on('pointerDown', onPointerDown)
    return () => {
      window.clearInterval(t)
      api.off('pointerDown', onPointerDown)
    }
  }, [api, playing])

  return (
    <section
      aria-labelledby={`${id}-title`}
      aria-roledescription="carousel"
      className="relative overflow-hidden bg-limestone/50 py-24 sm:py-32"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false)
      }}
    >
      <div className="container-x">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow>In their words</Eyebrow>
            <h2 id={`${id}-title`} className="display-md mt-5">
              Notes from the <em>drawing table.</em>
            </h2>
          </div>
          <DemoNotice className="max-w-xs border-l-2 border-terracotta pl-3">Sample testimonials — illustrative content until replaced with genuine customer reviews.</DemoNotice>
        </div>

        <div ref={viewportRef} className="mt-14 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_14%,#000_86%,transparent)]" aria-live={playing ? 'off' : 'polite'}>
          <ul className="flex touch-pan-y">
            {testimonials.map((t, i) => (
              <li key={t.name} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${testimonials.length}`} className="min-w-0 shrink-0 grow-0 basis-full px-1 lg:basis-[78%] lg:px-10">
                <figure className={cn('mx-auto max-w-4xl text-center transition-opacity duration-700', i === c.index ? 'opacity-100' : 'opacity-30')}>
                  <span className="block font-serif text-7xl leading-none text-terracotta" aria-hidden>
                    “
                  </span>
                  <blockquote className="mt-2 font-serif text-[clamp(1.6rem,3.4vw,2.9rem)] italic leading-[1.2] text-ink">{t.quote}</blockquote>
                  <figcaption className="mt-8 text-sm">
                    <span className="font-semibold">{t.name}</span>
                    <span className="text-graphite">
                      {' '}
                      — {t.role}, {t.project}
                    </span>
                    <span className="hand ml-2 text-lg text-terracotta-ink">(sample)</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
          <button type="button" onClick={c.prev} aria-label="Previous testimonial" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/30 hover:border-ink hover:bg-ink hover:text-ivory">
            <ArrowLeft size={17} />
          </button>
          <div className="flex items-center gap-2" role="group" aria-label="Choose testimonial">
            {testimonials.map((t, i) => (
              <button key={t.name} type="button" onClick={() => c.goTo(i)} aria-label={`Show testimonial ${i + 1}`} aria-current={i === c.index ? 'true' : undefined} className="group inline-flex h-11 w-7 items-center justify-center">
                <span className={cn('block h-[3px] rounded-full transition-all duration-500', i === c.index ? 'w-7 bg-ink' : 'w-3 bg-ink/30 group-hover:bg-ink/60')} />
              </button>
            ))}
          </div>
          <button type="button" onClick={c.next} aria-label="Next testimonial" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/30 hover:border-ink hover:bg-ink hover:text-ivory">
            <ArrowRight size={17} />
          </button>
          {!reducedMotion && (
            <button type="button" onClick={() => setUserPaused((p) => !p)} aria-pressed={userPaused} className="ml-2 inline-flex h-11 items-center gap-2 px-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-graphite hover:text-ink">
              {userPaused ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}
              {userPaused ? 'Play' : 'Pause'}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
