import { RevealText } from '../animations/RevealText'
import { Reveal } from '../animations/Reveal'
import { Draw } from '../animations/Draw'
import { Parallax } from '../animations/Parallax'
import { Photo } from '../ui/Img'
import { Eyebrow } from '../ui/Misc'
import { ButtonLink } from '../ui/Button'
import { PencilUnderline, SketchArrow, StrataSketch } from '../illustrations/Sketches'

const mineralNotes = [
  { mineral: 'Calcite', effect: 'gives marble its glow and softness' },
  { mineral: 'Iron oxides', effect: 'draw warm gold and rust veins' },
  { mineral: 'Serpentine', effect: 'turns a stone forest-green' },
  { mineral: 'Feldspar & quartz', effect: 'build granite’s crystal grain' },
]

export function StorySection() {
  return (
    <section aria-labelledby="story-title" className="relative overflow-hidden py-24 sm:py-32 lg:py-40">
      <div className="container-x grid gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5 lg:pt-10">
          <Eyebrow>The art of natural stone</Eyebrow>
          <RevealText id="story-title" lines={['Millions of years', 'in the making.']} italicLine={1} className="display-lg mt-6" />
          <Draw className="mt-3 w-56 text-terracotta" duration={1.2}>
            <PencilUnderline className="h-3 w-full" />
          </Draw>
          <Reveal variant="fade" delay={0.15} className="mt-8 max-w-xl space-y-5 text-[1.05rem] leading-relaxed text-ink/80">
            <p>
              Long before a slab reaches a kitchen or a hotel lobby, it spends millions of years underground. Heat, pressure and mineral-rich water slowly recrystallise sediment, folding colour through the stone and drawing veins no designer could plan.
            </p>
            <p>
              That is why no two slabs are alike — and why we choose them one at a time. Each surface carries its own geological character: the direction of its veins, the depth of its ground, the play of crystals under light.
            </p>
          </Reveal>

          <ul className="mt-10 max-w-md border-t border-ink/15" aria-label="What minerals do to stone">
            {mineralNotes.map((n, i) => (
              <Reveal as="li" key={n.mineral} variant="tilt" delay={i * 0.08} className="flex items-baseline justify-between gap-4 border-b border-ink/15 py-3">
                <span className="font-serif text-xl">{n.mineral}</span>
                <span className="hand text-right text-lg text-terracotta-ink">{n.effect}</span>
              </Reveal>
            ))}
          </ul>
          <div className="mt-10">
            <ButtonLink to="/materials" variant="outline">
              Understand the materials
            </ButtonLink>
          </div>
        </div>

        <div className="relative lg:col-span-6 lg:col-start-7">
          <Reveal variant="mask-up" zoom duration={1.5} className="relative ml-auto w-[88%] overflow-hidden">
            <Parallax amount={10}>
              <Photo photoKey="stone-blocks" ratio="4/5" sizes="(min-width: 1024px) 45vw, 90vw" className="scale-[1.08]" />
            </Parallax>
          </Reveal>
          {/* Sketch overlay on the photograph */}
          <Draw className="pointer-events-none absolute left-[18%] top-[10%] w-[52%] text-ivory drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]" duration={2}>
            <svg viewBox="0 0 300 220" className="w-full" aria-hidden>
              <g fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 70 150 20l130 48-2 110-128 40L22 176z" />
                <path d="M20 70l130 50 128-52M150 120v98" />
                <path d="M6 54l8 12M292 54l-8 12" opacity={0.7} />
              </g>
            </svg>
          </Draw>
          <span className="hand pointer-events-none absolute left-[22%] top-[4%] text-2xl text-ivory drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]" aria-hidden>
            block, as quarried
          </span>

          <Reveal variant="tilt" delay={0.3} className="sketch-frame absolute -bottom-10 left-0 w-[46%] sm:-bottom-14 sm:w-[40%]">
            <Photo photoKey="texture-white-marble" ratio="1/1" sizes="(min-width: 1024px) 20vw, 45vw" />
          </Reveal>
          <div className="pointer-events-none absolute -bottom-24 left-[44%] hidden items-start gap-1 text-graphite sm:flex" aria-hidden>
            <Draw className="w-16" duration={0.9}>
              <SketchArrow variant="loop" className="h-10 w-16 -scale-x-100" />
            </Draw>
            <span className="hand mt-4 text-xl leading-tight">
              …and the surface
              <br /> it becomes
            </span>
          </div>
          <Draw className="pointer-events-none absolute -right-6 -top-14 hidden w-40 text-graphite/70 lg:block" duration={1.6}>
            <StrataSketch className="w-full" />
          </Draw>
        </div>
      </div>
    </section>
  )
}
