import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { materials } from '../data/materials'
import { productBySlug, products } from '../data/products'
import { finishes } from '../data/taxonomy'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { PageHeader } from '../components/ui/PageHeader'
import { breadcrumbJsonLd } from '../components/ui/Breadcrumbs'
import { StoneImg } from '../components/ui/Img'
import { Badge, Eyebrow, SectionHeading } from '../components/ui/Misc'
import { ButtonLink } from '../components/ui/Button'
import { Reveal } from '../components/animations/Reveal'
import { Draw } from '../components/animations/Draw'
import { RevealText } from '../components/animations/RevealText'
import { OrganicDivider, SketchArrow, StoneBlockSketch } from '../components/illustrations/Sketches'
import { FinishProfile } from '../components/materials/FinishSwatch'
import { cn } from '../utils/format'

const crumbs = [{ label: 'Materials' }]

export default function MaterialsPage() {
  useDocumentMeta({
    title: 'Materials',
    description: 'Understand marble, granite, quartz, quartzite, travertine, onyx, limestone and sandstone — how they form, how they look, where they work best and how to care for them.',
    jsonLd: breadcrumbJsonLd([{ label: 'Materials', to: '/materials' }]),
  })

  return (
    <>
      <PageHeader
        crumbs={crumbs}
        eyebrow="Material library"
        title={['Know the stone', 'before you draw it.']}
        italicLine={1}
        intro="Eight materials, each with its own geology, character and care. Start here to understand how they behave — then compare them side by side."
        note="formation → appearance → use"
        aside={
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/materials/compare" variant="outline">
              Compare materials
            </ButtonLink>
            <ButtonLink to="/materials#finishes" variant="text" icon={false}>
              Surface finishes ↓
            </ButtonLink>
          </div>
        }
      />

      <section aria-labelledby="materials-list" className="container-x py-16 sm:py-24">
        <h2 id="materials-list" className="sr-only">
          All materials
        </h2>
        <ol className="space-y-16 sm:space-y-24">
          {materials.map((m, i) => {
            const hero = productBySlug.get(m.heroProduct)
            const count = products.filter((p) => p.material === m.slug).length
            const flip = i % 2 === 1
            return (
              <li key={m.slug} className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
                <Reveal variant={flip ? 'mask-right' : 'mask-left'} zoom className={cn('relative lg:col-span-6', flip && 'lg:order-2 lg:col-start-7')}>
                  <Link to={`/materials/${m.slug}`} className="group block" tabIndex={-1} aria-hidden>
                    {hero && (
                      <StoneImg
                        large={hero.images.slab}
                        small={hero.images.slabSmall}
                        largeWidth={1400}
                        smallWidth={700}
                        alt=""
                        tone={hero.tone}
                        ratio="16/10"
                        sizes="(min-width: 1024px) 50vw, 100vw"
                        imgClassName="transition-transform duration-[1.4s] ease-[var(--ease-out)] group-hover:scale-[1.05]"
                      />
                    )}
                  </Link>
                  <span className="hand pointer-events-none absolute -bottom-6 right-4 rotate-[-3deg] text-2xl text-terracotta-ink" aria-hidden>
                    {hero?.name}
                  </span>
                </Reveal>
                <div className={cn('lg:col-span-5', flip ? 'lg:order-1 lg:col-start-1' : 'lg:col-start-8')}>
                  <p className="font-serif text-6xl leading-none text-sand" aria-hidden>
                    {String(i + 1).padStart(2, '0')}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Badge tone={m.family === 'engineered' ? 'warn' : 'olive'}>{m.family === 'engineered' ? 'Engineered' : 'Natural stone'}</Badge>
                    <span className="text-xs uppercase tracking-[0.16em] text-graphite">{count} stones in the collection</span>
                  </div>
                  <h3 className="display-md mt-4">
                    <Link to={`/materials/${m.slug}`} className="link-underline">
                      {m.name}
                    </Link>
                  </h3>
                  <p className="mt-3 font-serif text-xl italic text-ink/80">{m.tagline}</p>
                  <p className="mt-4 text-ink/75">{m.overview}</p>
                  <p className="mt-4 text-sm text-graphite">
                    <span className="font-semibold text-ink">Formation:</span> {m.formation}
                  </p>
                  <Link to={`/materials/${m.slug}`} className="group mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em]">
                    <span className="link-underline">Explore {m.name.toLowerCase()}</span>
                    <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                </div>
              </li>
            )
          })}
        </ol>
      </section>

      <Draw className="container-x text-sand" duration={2}>
        <OrganicDivider className="h-8" />
      </Draw>

      <section id="finishes" aria-labelledby="finishes-title" className="bg-grid relative py-20 sm:py-28">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Eyebrow>Surface finishes</Eyebrow>
              <RevealText id="finishes-title" lines={['The same stone,', 'eight different surfaces.']} italicLine={1} className="display-md mt-4" />
              <p className="lead mt-5">A finish changes colour depth, light, grip and maintenance. Polished deepens veining; honed softens it; textured finishes add grip for wet and exterior areas.</p>
              <Draw className="mt-10 hidden w-64 text-graphite lg:block" duration={2.2}>
                <StoneBlockSketch className="w-full" />
              </Draw>
            </div>
            <Reveal as="ul" stagger={0.07} variant="rise" className="grid gap-px border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:col-span-7">
              {finishes.map((f) => (
                <li key={f.slug} className="bg-ivory p-6">
                  <div className="text-ink">
                    <FinishProfile finish={f.slug} />
                  </div>
                  <h3 className="mt-3 font-serif text-2xl">{f.name}</h3>
                  <p className="mt-2 text-sm text-ink/75">{f.description}</p>
                  <p className="hand mt-3 text-lg text-terracotta-ink" aria-hidden>
                    {f.note}
                  </p>
                  <Link to={`/products?finish=${f.slug}`} className="link-underline mt-3 inline-block text-xs font-semibold uppercase tracking-[0.16em]">
                    Stones available {f.name.toLowerCase()}
                  </Link>
                </li>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      <section className="on-dark bg-grid-dark bg-charcoal py-20 text-limestone sm:py-24" aria-labelledby="compare-cta">
        <div className="container-x flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading id="compare-cta" eyebrow="Material comparison" title="Weigh up to three materials side by side." inverted>
            Durability, porosity, heat and scratch resistance, maintenance and suitable applications — in one considered view.
          </SectionHeading>
          <div className="flex items-center gap-4">
            <Draw className="hidden w-28 text-sand sm:block">
              <SketchArrow variant="curve" className="w-full" />
            </Draw>
            <ButtonLink to="/materials/compare" variant="light" size="lg">
              Open comparison
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}
