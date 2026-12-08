import { useEnquiry } from '../../context/EnquiryContext'
import { stoneImages } from '../../data/products'
import { Photo } from '../ui/Img'
import { Eyebrow } from '../ui/Misc'
import { Button } from '../ui/Button'
import { RevealText } from '../animations/RevealText'
import { Reveal } from '../animations/Reveal'
import { Draw } from '../animations/Draw'
import { Parallax } from '../animations/Parallax'
import { CompassMark, PencilSketch, SampleTileSketch, SketchArrow } from '../illustrations/Sketches'

const samples = [
  { slug: 'calacatta-gold', label: 'A — polished', rotate: -8, pos: 'left-[4%] top-[58%]' },
  { slug: 'nero-marquina', label: 'B — honed', rotate: 6, pos: 'left-[30%] top-[70%]' },
  { slug: 'taj-mahal', label: 'C — leathered', rotate: -3, pos: 'left-[56%] top-[62%]' },
]

export function CtaDesk() {
  const { openEnquiry } = useEnquiry()
  return (
    <section aria-labelledby="cta-title" className="bg-grid relative overflow-hidden border-t border-ink/10 bg-limestone/60 py-24 sm:py-32">
      <div className="container-x grid items-center gap-16 lg:grid-cols-12">
        {/* The drawing desk */}
        <div className="relative lg:col-span-7">
          <div className="relative pb-[28%] sm:pb-[22%]">
            <Reveal variant="mask-left" zoom duration={1.5} className="relative w-[86%] overflow-hidden">
              <Parallax amount={8}>
                <Photo photoKey="architect-desk" ratio="4/3" sizes="(min-width: 1024px) 50vw, 86vw" className="scale-[1.06]" />
              </Parallax>
            </Reveal>
            {samples.map((s, i) => (
              <Reveal key={s.slug} variant="tilt" delay={0.25 + i * 0.12} className={`absolute w-[26%] ${s.pos}`}>
                <div className="bg-marble p-1.5 shadow-[0_18px_30px_-18px_rgba(40,40,36,0.6)]" style={{ transform: `rotate(${s.rotate}deg)` }}>
                  <img src={stoneImages(s.slug).closeupSmall} alt="" width={450} height={450} loading="lazy" className="aspect-square w-full object-cover" />
                </div>
                <span className="hand mt-2 block text-center text-lg text-ink/80" style={{ transform: `rotate(${s.rotate / 2}deg)` }} aria-hidden>
                  {s.label}
                </span>
              </Reveal>
            ))}
            <Draw className="pointer-events-none absolute right-0 top-[8%] w-[22%] text-ink/80" duration={1.4}>
              <SampleTileSketch className="w-full" />
            </Draw>
            <Draw className="pointer-events-none absolute bottom-[2%] right-[2%] w-[34%] rotate-[-14deg] text-ink/70" duration={1.2}>
              <PencilSketch className="w-full" />
            </Draw>
            <Draw className="pointer-events-none absolute right-[10%] top-[44%] hidden w-14 text-graphite sm:block" duration={1}>
              <CompassMark className="w-full" />
            </Draw>
            <div className="pointer-events-none absolute right-[4%] top-[30%] hidden flex-col items-end text-terracotta-ink md:flex" aria-hidden>
              <span className="hand rotate-3 text-2xl">see it in your own light</span>
              <Draw className="w-24" duration={0.9}>
                <SketchArrow variant="loop" className="h-12 w-24 -scale-x-100 rotate-[20deg]" />
              </Draw>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <Eyebrow>Request a sample or quote</Eyebrow>
          <RevealText id="cta-title" lines={["Let's create", 'something timeless.']} italicLine={1} className="display-lg mt-6" />
          <p className="mt-6 max-w-md leading-relaxed text-ink/80">Send us a drawing, a photo or just a feeling. We will help with stone selection, finishes, quantities and samples for your space.</p>
          <div className="mt-10 flex flex-col gap-3 sm:max-w-sm">
            <Button size="lg" onClick={() => openEnquiry({ requestType: 'quote' })} className="w-full">
              Request a Quote
            </Button>
            <Button size="lg" variant="outline" onClick={() => openEnquiry({ requestType: 'sample' })} className="w-full">
              Order a Sample
            </Button>
            <Button size="lg" variant="ghost" onClick={() => openEnquiry({ requestType: 'consultation' })} className="w-full">
              Speak to Our Team
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
