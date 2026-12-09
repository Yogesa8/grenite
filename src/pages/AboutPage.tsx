import { useEffect, useState, type ComponentType, type SVGProps } from 'react'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { breadcrumbJsonLd, type Crumb } from '../components/ui/Breadcrumbs'
import { PageHeader } from '../components/ui/PageHeader'
import { ButtonLink } from '../components/ui/Button'
import { DemoNotice, HandNote } from '../components/ui/Misc'
import { Photo } from '../components/ui/Img'
import { Reveal } from '../components/animations/Reveal'
import { RevealText } from '../components/animations/RevealText'
import { Draw } from '../components/animations/Draw'
import { Parallax } from '../components/animations/Parallax'
import {
  CompassMark,
  ElevationSketch,
  OrganicDivider,
  PencilSketch,
  QuarrySketch,
  SampleTileSketch,
  SlabsSketch,
  StoneBlockSketch,
  StrataSketch,
} from '../components/illustrations/Sketches'
import { useMotion } from '../context/MotionContext'
import { aboutChapters } from '../data/content'
import { siteConfig } from '../config/site'
import { cn } from '../utils/format'

const crumbs: Crumb[] = [{ label: 'About', to: '/about' }]

type Sketch = ComponentType<SVGProps<SVGSVGElement> & { className?: string }>
// A margin drawing for each chapter, in the order of the chapters.
const marginSketches: Sketch[] = [StrataSketch, PencilSketch, SlabsSketch, StoneBlockSketch, ElevationSketch, SampleTileSketch, QuarrySketch]
const marginNotes = ['the drawing is already in the stone', 'edges, resin, finish', 'two slabs, two characters', 'cut in sequence', 'plan first, then stone', 'strengths & limits', 'specify for decades']

export default function AboutPage() {
  useDocumentMeta({
    title: 'About — how we think about stone',
    description: `${siteConfig.brand.name}: our philosophy of natural stone — careful selection slab by slab, honest advice and design-led specification for architects, designers and homeowners.`,
    jsonLd: breadcrumbJsonLd(crumbs),
  })
  const { lenis } = useMotion()
  const [active, setActive] = useState<string>(aboutChapters[0].id)

  // Highlight the chapter nearest the upper third of the viewport.
  useEffect(() => {
    const els = aboutChapters.map((c) => document.getElementById(c.id)).filter((e): e is HTMLElement => !!e)
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-30% 0px -55% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const goTo = (id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    const offset = -(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 76) - 24
    if (lenis) lenis.scrollTo(el, { offset })
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: 'smooth' })
    history.replaceState(null, '', `#${id}`)
  }

  return (
    <>
      <PageHeader
        crumbs={crumbs}
        eyebrow={`About ${siteConfig.brand.name}`}
        title={['Nature creates.', 'We refine.']}
        italicLine={1}
        intro={siteConfig.brand.shortDescription}
        aside={
          <div className="relative hidden lg:block">
            <Draw trigger="mount" delay={0.3} duration={2.2} className="text-ink/70">
              <QuarrySketch className="h-auto w-full" />
            </Draw>
            <HandNote className="absolute -bottom-4 right-4" rotate={-4}>
              where every slab begins
            </HandNote>
          </div>
        }
      />

      <section className="container-x py-16 lg:py-24" aria-label="Our story in chapters">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Sticky chapter index */}
          <nav aria-label="Chapters" className="min-w-0 lg:col-span-3">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <p className="eyebrow">Chapters</p>
              <ol className="scrollbar-none -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:block lg:space-y-1 lg:overflow-visible lg:px-0">
                {aboutChapters.map((c, i) => {
                  const on = c.id === active
                  return (
                    <li key={c.id} className="shrink-0">
                      <a
                        href={`#${c.id}`}
                        onClick={(e) => {
                          e.preventDefault()
                          goTo(c.id)
                        }}
                        aria-current={on ? 'location' : undefined}
                        className={cn(
                          'group flex items-baseline gap-3 border px-3 py-2 text-sm transition-colors lg:border-0 lg:px-0 lg:py-1.5',
                          on ? 'border-ink text-ink' : 'border-ink/15 text-graphite hover:text-ink',
                        )}
                      >
                        <span className="hand text-lg text-terracotta-ink">{String(i + 1).padStart(2, '0')}</span>
                        <span className="relative whitespace-nowrap">
                          {c.label}
                          <span className={cn('absolute -bottom-0.5 left-0 hidden h-px bg-ink transition-all duration-500 lg:block', on ? 'w-full' : 'w-0 group-hover:w-1/2')} aria-hidden />
                        </span>
                      </a>
                    </li>
                  )
                })}
              </ol>
              <Draw className="mt-10 hidden w-28 text-ink/50 lg:block">
                <CompassMark className="h-auto w-full" />
              </Draw>
            </div>
          </nav>

          <div className="lg:col-span-9">
            {aboutChapters.map((c, i) => {
              const Sketch = marginSketches[i % marginSketches.length]
              const flip = i % 2 === 1
              return (
                <article key={c.id} id={c.id} className={cn('scroll-mt-28 border-t border-ink/15 py-14 first:border-t-0 first:pt-0 lg:py-20')} aria-labelledby={`${c.id}-title`}>
                  <div className="grid items-start gap-10 md:grid-cols-2 lg:gap-14">
                    <div className={cn(flip && 'md:order-2')}>
                      <p className="eyebrow flex items-center gap-3">
                        <span className="hand text-2xl normal-case tracking-normal text-terracotta-ink">{String(i + 1).padStart(2, '0')}</span>
                        {c.label}
                      </p>
                      <RevealText as="h2" id={`${c.id}-title`} lines={[c.title]} className="display-md mt-4 text-ink" />
                      <Reveal delay={0.1}>
                        <p className="mt-6 text-base leading-relaxed text-graphite lg:text-lg">{c.text}</p>
                      </Reveal>
                      <div className="mt-8 flex items-end gap-4">
                        <Draw className="w-36 shrink-0 text-ink/60 sm:w-44">
                          <Sketch className="h-auto w-full" />
                        </Draw>
                        <HandNote className="mb-2 text-lg" rotate={-3} tone="graphite">
                          {marginNotes[i % marginNotes.length]}
                        </HandNote>
                      </div>
                    </div>
                    <Reveal variant={flip ? 'mask-left' : 'mask-right'} zoom className={cn('relative', flip && 'md:order-1')}>
                      <Parallax amount={8}>
                        <Photo photoKey={c.photo} ratio="4/5" className="sketch-frame" sizes="(min-width: 1024px) 36vw, (min-width: 768px) 50vw, 100vw" />
                      </Parallax>
                    </Reveal>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <Draw className="container-x text-ink/30">
        <OrganicDivider className="h-8 w-full" />
      </Draw>

      <section className="container-x py-16 lg:py-24" aria-labelledby="about-cta">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow">Begin with a drawing</p>
            <RevealText as="h2" id="about-cta" lines={['Bring us a plan,', 'a sketch or a single photo.']} italicLine={1} className="display-lg mt-4 text-ink" />
          </div>
          <div className="lg:col-span-5">
            <p className="lead text-graphite">We will help you choose the stone, the finish and the thickness — and show you where each vein should fall.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to="/contact">Start a conversation</ButtonLink>
              <ButtonLink to="/visualizer" variant="outline">
                Try the Material Studio
              </ButtonLink>
              <ButtonLink to="/products" variant="text">
                Browse the stone library
              </ButtonLink>
            </div>
            <DemoNotice className="mt-8">
              {siteConfig.legal.companyName} is a demonstration brand: this website shows how a stone company could present itself. It makes no claims about a real company’s history, certifications or
              sourcing.
            </DemoNotice>
          </div>
        </div>
      </section>
    </>
  )
}
