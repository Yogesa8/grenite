import { useLayoutEffect, useRef, type ComponentType, type SVGProps } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { processSteps } from '../../data/content'
import { useMotion } from '../../context/MotionContext'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import { Photo } from '../ui/Img'
import { Eyebrow } from '../ui/Misc'
import { Draw } from '../animations/Draw'
import { Reveal } from '../animations/Reveal'
import { FinishSketch, QuarrySketch, RoomMiniSketch, SlabsSketch, StoneBlockSketch, StrataSketch } from '../illustrations/Sketches'

gsap.registerPlugin(ScrollTrigger)

const sketches: Record<string, ComponentType<SVGProps<SVGSVGElement> & { className?: string }>> = {
  strata: StrataSketch,
  quarry: QuarrySketch,
  block: StoneBlockSketch,
  slabs: SlabsSketch,
  finish: FinishSketch,
  room: RoomMiniSketch,
}

// Photography per step: veined stone → quarry face → raw blocks → saw (with the slab yard,
// where slabs are racked in cutting sequence) → hand finishing → installed interior.
const stepPhotos: { main: string; inset?: string }[] = [
  { main: 'texture-white-marble' },
  { main: 'quarry' },
  { main: 'stone-blocks' },
  { main: 'stone-cutting', inset: 'slab-yard' },
  { main: 'stone-polishing' },
  { main: 'living-stone-floor' },
]

function Intro({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? '' : 'flex h-full w-[min(34rem,38vw)] shrink-0 flex-col justify-center pr-16'}>
      <Eyebrow inverted>From quarry to masterpiece</Eyebrow>
      <h2 id="craft-title" className="display-lg mt-6 text-ivory">
        Six steps <em className="text-sand">from mountain</em> to room.
      </h2>
      <p className="mt-6 max-w-md leading-relaxed text-limestone/80">
        Every surface we supply has made the same long journey. Understanding it helps you choose — and explains why two slabs of the same stone are never identical.
      </p>
      {!compact && <p className="hand mt-10 -rotate-2 text-2xl text-sand">keep scrolling → the line follows the stone</p>}
    </div>
  )
}

/** Desktop: vertical scrolling drives a pinned horizontal journey with a pencil path drawn by progress. */
function HorizontalJourney() {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const path = useRef<SVGPathElement>(null)

  useLayoutEffect(() => {
    const el = section.current
    const tr = track.current
    if (!el || !tr) return
    const ctx = gsap.context(() => {
      const distance = () => Math.max(0, tr.scrollWidth - window.innerWidth)
      const len = path.current?.getTotalLength() ?? 0
      if (path.current) gsap.set(path.current, { strokeDasharray: len, strokeDashoffset: len })
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.9,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      })
      tl.to(tr, { x: () => -distance() }, 0)
      if (path.current) tl.to(path.current, { strokeDashoffset: 0 }, 0)
      // Photos drift inside their frames for depth.
      gsap.utils.toArray<HTMLElement>('[data-drift]').forEach((img) => {
        tl.fromTo(img, { xPercent: -6 }, { xPercent: 6 }, 0)
      })
    }, el)
    return () => ctx.revert()
  }, [])

  // The wrapper div is owned by React; GSAP's pin-spacer is inserted inside it, never around a React-managed parent.
  return (
    <div>
    <section ref={section} id="craft" aria-labelledby="craft-title" className="on-dark bg-grid-dark relative h-[100svh] overflow-hidden bg-charcoal text-limestone">
      <div ref={track} className="relative flex h-full w-max items-center pl-[clamp(1.25rem,4vw,3.5rem)] pr-[12vw] pt-[var(--header-h)]">
        {/* connecting pencil path across the whole track */}
        <svg className="pointer-events-none absolute left-0 top-[47%] h-40 w-full -translate-y-1/2 text-sand/60" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden>
          <path
            ref={path}
            d="M0 60 C 60 20, 110 90, 170 55 S 280 15, 340 60 S 450 95, 510 50 S 620 10, 680 58 S 790 95, 850 50 S 950 25, 1000 55"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.4}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <Intro />
        {processSteps.map((s, i) => {
          const Sketch = sketches[s.illustration]
          const up = i % 2 === 0
          return (
            <article key={s.n} className={`relative flex w-[min(30rem,34vw)] shrink-0 flex-col gap-6 px-8 ${up ? '-translate-y-10' : 'translate-y-12'}`} aria-label={`Step ${s.n}: ${s.title}`}>
              <div className="relative">
                <div className="relative overflow-hidden">
                  <div data-drift className="scale-[1.15]">
                    <Photo photoKey={stepPhotos[i].main} sizes="34vw" className="h-[30svh] w-full" />
                  </div>
                  <span className="absolute left-3 top-3 bg-charcoal/80 px-2 py-1 font-serif text-lg text-ivory">{s.n}</span>
                </div>
                {stepPhotos[i].inset && (
                  <div className="absolute -bottom-8 -right-6 w-[42%] border-4 border-charcoal shadow-2xl">
                    <Photo photoKey={stepPhotos[i].inset!} ratio="4/3" sizes="14vw" />
                    <span className="hand absolute inset-x-0 bottom-0 whitespace-nowrap bg-charcoal/85 px-2 pt-0.5 text-base text-sand">slab yard</span>
                  </div>
                )}
              </div>
              <div className="flex items-start gap-5">
                <Sketch className="h-20 w-24 shrink-0 text-sand" />
                <div>
                  <h3 className="font-serif text-3xl leading-tight text-ivory">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-limestone/80">{s.text}</p>
                  <p className="hand mt-3 -rotate-1 text-xl text-sand">{s.note}</p>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
    </div>
  )
}

/** Mobile / reduced motion: a natural vertical timeline, the line drawn as you scroll. */
function VerticalJourney() {
  return (
    <section id="craft" aria-labelledby="craft-title" className="on-dark bg-grid-dark relative overflow-hidden bg-charcoal py-24 text-limestone sm:py-32">
      <div className="container-x">
        <Intro compact />
        <ol className="relative mt-16 space-y-16 pl-10 sm:pl-16">
          <Draw trigger="scrub" start="top 70%" end="bottom 70%" className="pointer-events-none absolute bottom-0 left-2 top-0 w-6 text-sand/70 sm:left-5">
            <svg viewBox="0 0 20 1000" preserveAspectRatio="none" className="h-full w-full">
              <path d="M10 0 C 2 120, 18 220, 10 330 S 2 560, 10 680 S 18 880, 10 1000" fill="none" stroke="currentColor" strokeWidth={1.3} vectorEffect="non-scaling-stroke" />
            </svg>
          </Draw>
          {processSteps.map((s, i) => {
            const Sketch = sketches[s.illustration]
            return (
              <li key={s.n} className="relative">
                <span className="absolute -left-10 top-1 flex h-5 w-5 items-center justify-center rounded-full border border-sand bg-charcoal sm:-left-[3.4rem]" aria-hidden>
                  <span className="h-1.5 w-1.5 rounded-full bg-sand" />
                </span>
                <p className="font-serif text-xl text-sand">{s.n}</p>
                <h3 className="mt-1 font-serif text-3xl text-ivory">{s.title}</h3>
                <div className="mt-5 grid gap-5 sm:grid-cols-[1fr_8rem] sm:items-end">
                  <div className="relative">
                    <Reveal variant="mask-left" zoom className="overflow-hidden">
                      <Photo photoKey={stepPhotos[i].main} ratio="16/10" sizes="(min-width: 640px) 70vw, 90vw" />
                    </Reveal>
                    {stepPhotos[i].inset && (
                      <div className="absolute -bottom-6 right-3 w-[38%] border-4 border-charcoal">
                        <Photo photoKey={stepPhotos[i].inset!} ratio="4/3" sizes="35vw" />
                        <span className="hand absolute inset-x-0 bottom-0 bg-charcoal/85 px-1.5 pt-0.5 text-sm text-sand">slab yard</span>
                      </div>
                    )}
                  </div>
                  <Draw className="hidden text-sand sm:block">
                    <Sketch className="w-full" />
                  </Draw>
                </div>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-limestone/80">{s.text}</p>
                <p className="hand mt-2 text-xl text-sand">{s.note}</p>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

export function ProcessSection() {
  const isDesktop = useIsDesktop()
  const { reducedMotion } = useMotion()
  return isDesktop && !reducedMotion ? <HorizontalJourney /> : <VerticalJourney />
}
