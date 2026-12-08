import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useMotion } from '../../context/MotionContext'
import { RevealText } from '../animations/RevealText'
import { Draw } from '../animations/Draw'
import { ButtonLink, Button } from '../ui/Button'
import { MeasureLine, RoomSketch, SketchArrow, SketchCircle, PencilUnderline } from '../illustrations/Sketches'
import { ArrowDown } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

// Geometry of RoomSketch's back wall (viewBox 1200×800): x 36%–64.3%, y 23%–74.25%.
// The sketch is scaled so that its back wall frames the slab: the slab sits in the room like a drawing pinned to the wall.
const SKETCH_STYLE = { width: '420.7%', left: '-160.35%', top: '-62.9%', aspectRatio: '3 / 2' } as const

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const slabRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const sketchRef = useRef<HTMLDivElement>(null)
  const { reducedMotion, finePointer, lenis } = useMotion()

  useLayoutEffect(() => {
    const el = root.current
    if (!el || reducedMotion) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.fromTo('[data-hero-bg]', { opacity: 0 }, { opacity: 1, duration: 0.8, ease: 'power1.out' }, 0)
        .fromTo(slabRef.current, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' }, 0.25)
        .fromTo(imgRef.current, { scale: 1.28 }, { scale: 1, duration: 2, ease: 'expo.out' }, 0.25)
        .fromTo('[data-hero-fade]', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 }, 0.8)
        .fromTo('[data-hero-cta]', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 }, 1)

      // Scroll: the slab drifts slower than the page, the sketch a little faster.
      gsap.to('[data-hero-slab-wrap]', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
      gsap.to('[data-hero-copy]', { yPercent: -18, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
    }, el)
    return () => ctx.revert()
  }, [reducedMotion])

  // Cursor parallax for desktop pointers: slab and sketch move in opposite directions.
  useLayoutEffect(() => {
    const el = root.current
    if (!el || reducedMotion || !finePointer) return
    const ix = gsap.quickTo(imgRef.current, 'x', { duration: 1.2, ease: 'power3.out' })
    const iy = gsap.quickTo(imgRef.current, 'y', { duration: 1.2, ease: 'power3.out' })
    const sx = gsap.quickTo(sketchRef.current, 'x', { duration: 1.6, ease: 'power3.out' })
    const sy = gsap.quickTo(sketchRef.current, 'y', { duration: 1.6, ease: 'power3.out' })
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const nx = (e.clientX - r.left) / r.width - 0.5
      const ny = (e.clientY - r.top) / r.height - 0.5
      ix(nx * -14)
      iy(ny * -14)
      sx(nx * 10)
      sy(ny * 8)
    }
    el.addEventListener('pointermove', onMove)
    return () => {
      el.removeEventListener('pointermove', onMove)
      gsap.set([imgRef.current, sketchRef.current], { x: 0, y: 0 })
    }
  }, [reducedMotion, finePointer])

  const toCraft = () => {
    const target = document.getElementById('craft')
    if (!target) return
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.6 })
    else target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
  }

  return (
    <section ref={root} aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-ivory pt-[var(--header-h)] lg:min-h-[100svh]">
      <div data-hero-bg className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden />
      <div className="container-x relative grid items-center gap-y-14 [clip-path:inset(0_-100vw)] pb-24 pt-10 sm:pt-14 lg:min-h-[calc(100svh-var(--header-h))] lg:grid-cols-12 lg:gap-x-10 lg:pb-20 lg:pt-6">
        {/* Copy */}
        <div data-hero-copy className="relative z-[2] lg:col-span-6 xl:col-span-6">
          <div className="pointer-events-none absolute -inset-x-10 -inset-y-14 -z-10 rounded-[50%] bg-ivory/80 blur-2xl" aria-hidden />
          <p data-hero-fade className="eyebrow flex items-center gap-3">
            <span className="h-px w-8 bg-ink/50" aria-hidden />
            Marble · Granite · Natural stone
          </p>
          <RevealText
            as="h1"
            id="hero-title"
            lines={['Nature creates.', 'We refine.']}
            italicLine={1}
            trigger="mount"
            delay={0.35}
            stagger={0.14}
            className="mt-6 font-serif text-[clamp(3.1rem,8.2vw,7.6rem)] font-normal leading-[0.88] tracking-[-0.03em] text-ink"
          />
          <Draw trigger="mount" delay={1.05} duration={1.1} className="mt-3 w-[min(70%,22rem)] text-terracotta">
            <PencilUnderline className="h-3.5 w-full" />
          </Draw>
          <p data-hero-fade className="lead mt-7 max-w-[34rem]">
            Discover timeless marble, granite and natural stone, thoughtfully selected to transform extraordinary spaces.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
            <span data-hero-cta>
              <ButtonLink to="/products" size="lg" magnetic>
                Explore Collection
              </ButtonLink>
            </span>
            <span data-hero-cta>
              <Button variant="text" size="lg" onClick={toCraft} icon={<ArrowDown size={15} strokeWidth={1.6} />}>
                Discover Our Craft
              </Button>
            </span>
          </div>
        </div>

        {/* Studio: room sketch framing the slab */}
        <div className="relative z-[1] mx-auto w-[min(72vw,22rem)] sm:w-[min(52vw,24rem)] lg:col-span-6 lg:mr-[6%] lg:w-[min(30vw,30rem)] xl:col-span-5 xl:col-start-8">
          <div data-hero-slab-wrap className="relative" style={{ aspectRatio: '0.828' }}>
            <div ref={sketchRef} className="pointer-events-none absolute text-graphite/70" style={SKETCH_STYLE} aria-hidden>
              <Draw trigger="mount" delay={0.1} duration={1.8} stagger={0.035} className="h-full w-full">
                <RoomSketch className="h-full w-full" preserveAspectRatio="none" />
              </Draw>
            </div>

            <div ref={slabRef} className="absolute inset-0 overflow-hidden bg-limestone shadow-[0_40px_80px_-40px_rgba(40,40,36,0.55)]">
              <img
                ref={imgRef}
                src="/images/photos/texture-gold-marble-640.webp"
                srcSet="/images/photos/texture-gold-marble-640.webp 640w, /images/photos/texture-gold-marble-1280.webp 1280w"
                sizes="(min-width: 1024px) 34vw, 70vw"
                width={1333}
                height={2000}
                alt="Polished white marble with fine gold and rust veins, framed by a pencil-drawn room"
                fetchPriority="high"
                decoding="async"
                className="h-[112%] w-[112%] max-w-none -translate-x-[6%] -translate-y-[6%] object-cover will-transform"
              />
            </div>

            {/* Circle around a vein + annotations */}
            <Draw trigger="mount" delay={1.5} duration={1} className="pointer-events-none absolute left-[18%] top-[30%] h-[22%] w-[46%] text-ink">
              <SketchCircle className="h-full w-full" />
            </Draw>

            <div className="pointer-events-none absolute -top-12 left-0 right-0" aria-hidden>
              <Draw trigger="mount" delay={1.2} duration={0.9}>
                <MeasureLine label="1 200 mm" />
              </Draw>
            </div>
            <div className="pointer-events-none absolute -right-12 bottom-0 top-0 hidden sm:block" aria-hidden>
              <Draw trigger="mount" delay={1.3} duration={0.9} className="h-full">
                <MeasureLine label="1 450 mm" vertical />
              </Draw>
            </div>

            <div data-hero-fade className="pointer-events-none absolute -left-[46%] top-[18%] hidden flex-col items-end text-terracotta-ink md:flex" aria-hidden>
              <span className="hand -rotate-6 text-[1.7rem]">Crafted by nature</span>
              <Draw trigger="mount" delay={1.6} duration={0.9} className="-mt-1 mr-[-1.5rem] w-28">
                <SketchArrow variant="curve" className="h-12 w-28 rotate-[8deg]" />
              </Draw>
            </div>
            <div data-hero-fade className="pointer-events-none absolute -bottom-20 left-[8%] flex items-start gap-1 text-graphite sm:-bottom-16" aria-hidden>
              <Draw trigger="mount" delay={1.8} duration={0.8} className="w-10">
                <SketchArrow variant="down" className="h-14 w-8 rotate-[200deg]" />
              </Draw>
              <span className="hand mt-6 -rotate-2 text-xl leading-tight">
                gold-veined marble
                <br />
                polished · 20 mm
              </span>
            </div>
            <div data-hero-fade className="pointer-events-none absolute -right-4 -top-24 hidden text-graphite lg:block" aria-hidden>
              <span className="hand rotate-3 text-lg">iron oxide → gold veins</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <div className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 lg:flex" aria-hidden>
        <span className="text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-graphite">Scroll</span>
        <span className="relative h-12 w-px overflow-hidden bg-ink/15">
          <span className="animate-scroll-cue absolute inset-x-0 top-0 h-1/2 bg-ink" />
        </span>
      </div>
    </section>
  )
}
