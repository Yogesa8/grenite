import { reasons } from '../../data/content'
import { Photo } from '../ui/Img'
import { Eyebrow } from '../ui/Misc'
import { Reveal } from '../animations/Reveal'
import { RevealText } from '../animations/RevealText'
import { Draw } from '../animations/Draw'
import { ReasonIcon, OrganicDivider } from '../illustrations/Sketches'

export function WhyUs() {
  return (
    <section aria-labelledby="why-title" className="relative py-24 sm:py-32">
      <div className="container-x grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)]">
            <Eyebrow>Why choose us</Eyebrow>
            <RevealText id="why-title" lines={['A house of stone,', 'not a warehouse.']} italicLine={1} className="display-md mt-6" />
            <p className="mt-6 max-w-sm leading-relaxed text-ink/75">How we work, in six principles. No slogans or borrowed numbers, just the way we choose and supply stone.</p>
            <Reveal variant="tilt" delay={0.2} className="sketch-frame mt-10 hidden w-[78%] lg:block">
              <Photo photoKey="stone-samples" ratio="4/5" sizes="24vw" />
            </Reveal>
            <p className="hand mt-6 hidden -rotate-2 text-xl text-terracotta-ink lg:block">samples on the desk, always</p>
          </div>
        </div>

        <ol className="lg:col-span-7 lg:col-start-6">
          {reasons.map((r, i) => (
            <li key={r.title} className="group relative grid grid-cols-[3.25rem_1fr] gap-x-5 border-t border-ink/15 py-9 sm:grid-cols-[4.5rem_1fr_11rem] sm:gap-x-8 sm:py-11">
              <Draw className="text-ink" duration={1.3}>
                <ReasonIcon index={i} className="h-12 w-12 sm:h-16 sm:w-16" />
              </Draw>
              <div>
                <p className="font-serif text-lg text-graphite">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-1 font-serif text-[clamp(1.7rem,2.6vw,2.4rem)] leading-tight transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-1.5">{r.title}</h3>
                <p className="mt-3 max-w-lg leading-relaxed text-ink/75">{r.text}</p>
              </div>
              <p className="hand col-start-2 mt-3 -rotate-2 text-xl text-terracotta-ink sm:col-start-3 sm:mt-10 sm:text-right" aria-hidden>
                {r.note}
              </p>
            </li>
          ))}
          <li aria-hidden className="pt-2 text-ink/40">
            <Draw duration={1.6}>
              <OrganicDivider className="h-6" />
            </Draw>
          </li>
        </ol>
      </div>
    </section>
  )
}
