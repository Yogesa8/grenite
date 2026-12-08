import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { photos } from '../../data/photos'
import { useMotion } from '../../context/MotionContext'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import { BeforeAfter } from '../ui/BeforeAfter'
import { Photo } from '../ui/Img'
import { Eyebrow } from '../ui/Misc'
import { ButtonLink } from '../ui/Button'
import { RevealText } from '../animations/RevealText'
import { Draw } from '../animations/Draw'
import { SketchArrow } from '../illustrations/Sketches'

gsap.registerPlugin(ScrollTrigger)

const GOLD = '#b8955a'
const DUST_COLOURS = ['var(--color-sand)', 'var(--color-terracotta)', GOLD, GOLD, 'var(--color-sand)']

/** Deterministic pseudo-random so the specks are identical on every render. */
const rand = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453
  return x - Math.floor(x)
}

// Specks avoid the vertical middle, where the slider handle sits.
const SPECKS = Array.from({ length: 34 }, (_, i) => {
  const side = rand(i, 1) < 0.35 ? -1 : 1 // left of the line = graphite dust, right = mineral gold
  const band = rand(i, 2) < 0.5 ? rand(i, 3) * 40 : 60 + rand(i, 3) * 38
  return {
    top: band + 1,
    x: side * (1.5 + rand(i, 4) * 11),
    size: 1.4 + rand(i, 5) * 1.8,
    colour: side < 0 ? 'var(--color-graphite)' : DUST_COLOURS[Math.floor(rand(i, 6) * DUST_COLOURS.length)],
    duration: 3.2 + rand(i, 7) * 3.4,
    delay: -rand(i, 8) * 6,
    drift: (rand(i, 9) - 0.5) * 8,
  }
})

/** A thin band of drifting mineral specks that travels with the comparison line. Decorative only. */
function DustEdge({ pos, still }: { pos: number; still: boolean }) {
  const fade = Math.min(1, Math.min(pos, 100 - pos) / 6)
  return (
    <div className="pointer-events-none absolute inset-y-0 z-[1] w-8 -translate-x-1/2" style={{ left: `${pos}%`, opacity: fade }} aria-hidden>
      <div className="absolute inset-y-0 left-1/2 w-[5px] -translate-x-1/2 bg-[linear-gradient(to_bottom,transparent,rgba(104,104,98,0.4)_18%,rgba(184,149,90,0.7)_70%,transparent)] blur-[2px]" />
      {SPECKS.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            top: `${s.top}%`,
            left: `calc(50% + ${s.x}px)`,
            width: s.size,
            height: s.size,
            background: s.colour,
            animation: still ? 'none' : `ts-dust ${s.duration}s ease-in-out ${s.delay}s infinite`,
            opacity: still ? 0.5 : undefined,
            ['--ts-drift' as string]: `${s.drift}px`,
          }}
        />
      ))}
    </div>
  )
}

const DUST_KEYFRAMES = `@keyframes ts-dust{0%{transform:translate(0,6px);opacity:0}25%{opacity:.95}70%{opacity:.7}100%{transform:translate(var(--ts-drift),-26px);opacity:0}}`

/**
 * The comparison stage. Scroll drives the slider from all-sketch (100) to all-photo (0):
 * desktop pins the stage for ~120vh, touch devices scrub without pinning, reduced motion stays 50/50.
 * The first drag or key press hands control to the visitor and scroll stops syncing.
 */
function ScrubbedComparison() {
  const { reducedMotion, finePointer } = useMotion()
  const isDesktop = useIsDesktop()
  const pinned = isDesktop && finePointer && !reducedMotion
  const [value, setValue] = useState(reducedMotion ? 50 : 100)
  const [handedOver, setHandedOver] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const touched = useRef(false)
  const photo = photos['kitchen-marble-island']
  const aspect = `${photo.width}/${photo.height}`

  useLayoutEffect(() => {
    const st = stage.current
    const fr = frame.current
    if (!st || !fr) return
    if (reducedMotion) {
      if (!touched.current) setValue(50)
      return
    }
    if (!touched.current) setValue(100)
    const proxy = { v: 100 }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        onUpdate: () => {
          if (!touched.current) setValue(Math.round(proxy.v * 10) / 10)
        },
        scrollTrigger: pinned
          ? { trigger: st, start: 'top 88px', end: '+=120%', pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true }
          : { trigger: fr, start: 'top 75%', end: 'bottom 40%', scrub: 0.6, invalidateOnRefresh: true },
      })
      // Rest briefly on the drawing, build the room, then rest on the finished space.
      tl.to(proxy, { v: 100, duration: 0.14 })
        .to(proxy, { v: 0, duration: 0.72, ease: 'power2.inOut' })
        .to(proxy, { v: 0, duration: 0.14 })
    }, st)
    return () => ctx.revert()
  }, [pinned, reducedMotion])

  const hint = reducedMotion ? 'drag to compare' : handedOver ? 'yours to compare — drag either way' : 'scroll to build · drag to compare'

  return (
    // React owns this wrapper; GSAP's pin-spacer is inserted inside it, around the stage only.
    <div className="mt-14 sm:mt-20">
      <div ref={stage}>
        <div className="relative mx-auto" style={pinned ? { width: 'min(100%, calc((100svh - 76px - 11rem) * 1.5))' } : undefined}>
          <p className="hand mb-5 -rotate-1 text-xl text-graphite sm:text-2xl" aria-hidden>
            {hint}
          </p>
          <div ref={frame} className="relative">
            <div className="sketch-frame">
              <BeforeAfter
                label="Compare the architectural sketch with the finished kitchen"
                aspect={aspect}
                value={value}
                onValueChange={(v) => {
                  if (!touched.current) {
                    touched.current = true
                    setHandedOver(true)
                  }
                  setValue(v)
                }}
                beforeLabel="Architectural sketch"
                afterLabel="Finished space"
                before={<Photo photoKey="kitchen-marble-island-sketch" className="h-full w-full" sizes="(min-width: 1440px) 1340px, 94vw" draggable={false} />}
                after={<Photo photoKey="kitchen-marble-island" className="h-full w-full" sizes="(min-width: 1440px) 1340px, 94vw" draggable={false} />}
              />
              <DustEdge pos={value} still={reducedMotion} />
            </div>
            {/* Annotations around the frame */}
            <div className="pointer-events-none absolute -top-12 left-[40%] hidden items-end gap-1 text-terracotta-ink md:flex" aria-hidden>
              <span className="hand -rotate-3 text-2xl">island — one slab, 30 mm</span>
              <Draw className="w-20" duration={0.9}>
                <SketchArrow variant="down" className="h-16 w-10 -rotate-12" />
              </Draw>
            </div>
            <div className="pointer-events-none absolute -bottom-12 right-[6%] hidden items-start gap-2 text-graphite md:flex" aria-hidden>
              <Draw className="w-16" duration={0.9}>
                <SketchArrow variant="curve" className="h-10 w-16 -scale-y-100" />
              </Draw>
              <span className="hand mt-5 rotate-2 text-xl">vein runs with the long edge</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function SketchToSpace() {
  return (
    <section aria-labelledby="sketch-title" className="relative overflow-hidden py-24 sm:py-32 lg:py-40">
      <style>{DUST_KEYFRAMES}</style>
      <div className="container-x">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>Sketch to space</Eyebrow>
            <RevealText id="sketch-title" lines={['Every extraordinary space', 'begins with a sketch.']} italicLine={1} className="display-lg mt-6" />
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <p className="leading-relaxed text-ink/80">
              Keep scrolling and the pencil concept builds into the finished kitchen — same lines, now with a veined stone island. Drag the divider at any point to compare at your own pace. We help you make that journey slab by slab.
            </p>
            <div className="mt-6">
              <ButtonLink to="/visualizer" variant="outline">
                Try the Material Studio
              </ButtonLink>
            </div>
          </div>
        </div>

        <ScrubbedComparison />

        <p className="mt-16 text-center text-xs text-graphite md:mt-20">
          The architectural drawing is a pencil rendering derived from the photograph, so both views share exactly the same composition.
        </p>
      </div>
    </section>
  )
}
