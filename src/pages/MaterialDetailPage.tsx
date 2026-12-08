import { Link, useParams } from 'react-router-dom'
import { Check, Minus } from 'lucide-react'
import { getMaterial, materials } from '../data/materials'
import { productBySlug, products } from '../data/products'
import { projects } from '../data/projects'
import { applicationBySlug, finishBySlug } from '../data/taxonomy'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { Breadcrumbs, breadcrumbJsonLd } from '../components/ui/Breadcrumbs'
import { StoneImg } from '../components/ui/Img'
import { Badge, DemoNotice, Eyebrow, HandNote, SectionHeading } from '../components/ui/Misc'
import { ButtonLink } from '../components/ui/Button'
import { ProductCard } from '../components/products/ProductCard'
import { ProjectTile } from '../components/projects/ProjectTile'
import { RevealText } from '../components/animations/RevealText'
import { Reveal } from '../components/animations/Reveal'
import { Draw } from '../components/animations/Draw'
import { Parallax } from '../components/animations/Parallax'
import { MeasureLine, PencilUnderline, StrataSketch } from '../components/illustrations/Sketches'
import { FinishProfile } from '../components/materials/FinishSwatch'
import { GUIDANCE_NOTICE, PropertyScale } from '../components/materials/PropertyScale'
import NotFoundPage from './NotFoundPage'

export default function MaterialDetailPage() {
  const { slug } = useParams()
  const material = getMaterial(slug)
  const hero = material ? productBySlug.get(material.heroProduct) : undefined

  useDocumentMeta({
    title: material ? `${material.name} — characteristics, uses & care` : 'Material not found',
    description: material ? `${material.tagline} ${material.overview.slice(0, 110)}…` : 'This material could not be found.',
    image: hero?.images.slabSmall,
    type: 'article',
    jsonLd: material
      ? breadcrumbJsonLd([
          { label: 'Materials', to: '/materials' },
          { label: material.name, to: `/materials/${material.slug}` },
        ])
      : undefined,
  })

  if (!material) return <NotFoundPage />

  const related = products.filter((p) => p.material === material.slug)
  const relatedSlugs = new Set(related.map((p) => p.slug))
  const relatedProjects = projects.filter((p) => p.materials.some((s) => relatedSlugs.has(s))).slice(0, 3)
  const index = materials.findIndex((m) => m.slug === material.slug)
  const next = materials[(index + 1) % materials.length]

  return (
    <>
      <header className="bg-grid relative overflow-hidden border-b border-ink/10 pt-[calc(var(--header-h)+2.5rem)] lg:pt-[calc(var(--header-h)+3.5rem)]">
        <div className="container-x grid gap-12 pb-16 lg:grid-cols-12 lg:items-end lg:pb-20">
          <div className="lg:col-span-6">
            <Breadcrumbs items={[{ label: 'Materials', to: '/materials' }, { label: material.name }]} />
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Badge tone={material.family === 'engineered' ? 'warn' : 'olive'}>{material.family === 'engineered' ? 'Engineered surface' : 'Natural stone'}</Badge>
              <span className="text-xs uppercase tracking-[0.16em] text-graphite">{material.formation}</span>
            </div>
            <RevealText as="h1" lines={[material.name]} trigger="mount" className="display-xl mt-5" />
            <Draw trigger="mount" delay={0.4} className="mt-2 w-56 text-terracotta">
              <PencilUnderline className="h-3 w-full" />
            </Draw>
            <p className="mt-6 font-serif text-2xl italic leading-snug text-ink/85">{material.tagline}</p>
            <p className="lead mt-5 max-w-xl">{material.overview}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to={`/products?material=${material.slug}`}>View {related.length} stones</ButtonLink>
              <ButtonLink to={`/materials/compare?m=${material.slug}`} variant="outline">
                Compare
              </ButtonLink>
            </div>
          </div>
          <div className="relative lg:col-span-6">
            {hero && (
              <Reveal variant="mask-up" zoom className="relative">
                <Parallax amount={8}>
                  <StoneImg large={hero.images.closeup} small={hero.images.closeupSmall} largeWidth={900} smallWidth={450} alt={`${hero.name} — a typical ${material.name.toLowerCase()}`} tone={hero.tone} ratio="5/4" priority sizes="(min-width: 1024px) 45vw, 100vw" />
                </Parallax>
              </Reveal>
            )}
            <div className="mt-3 hidden sm:block">
              <MeasureLine label={`${hero?.name ?? material.name} · close-up`} />
            </div>
            <HandNote className="absolute -top-8 right-2 hidden sm:inline-flex" arrow="down" rotate={4}>
              {material.family === 'engineered' ? 'made, not quarried' : 'formed over millennia'}
            </HandNote>
          </div>
        </div>
      </header>

      <section className="container-x grid gap-14 py-20 lg:grid-cols-12 lg:py-28" aria-labelledby="appearance">
        <div className="lg:col-span-5">
          <Eyebrow>Appearance</Eyebrow>
          <h2 id="appearance" className="display-md mt-4">
            How it looks
          </h2>
          <p className="lead mt-5">{material.appearance}</p>
          <Draw className="mt-10 w-60 text-graphite" duration={2}>
            <StrataSketch className="w-full" />
          </Draw>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <Eyebrow>Characteristics</Eyebrow>
          <Reveal as="ul" stagger={0.08} className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
            {material.characteristics.map((c, i) => (
              <li key={c} className="flex gap-5 py-4">
                <span className="font-serif text-2xl text-sand" aria-hidden>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="pt-1">{c}</span>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="border-y border-ink/10 bg-limestone/45 py-20 lg:py-24" aria-labelledby="pros-cons">
        <div className="container-x">
          <SectionHeading id="pros-cons" eyebrow="Considered honestly" title="Advantages & limitations" />
          <div className="mt-12 grid gap-12 md:grid-cols-2">
            <Reveal variant="tilt">
              <h3 className="font-serif text-3xl">Advantages</h3>
              <ul className="mt-5 space-y-3">
                {material.advantages.map((a) => (
                  <li key={a} className="flex gap-3">
                    <Check size={18} className="mt-1 shrink-0 text-olive-ink" aria-hidden />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal variant="tilt" delay={0.1}>
              <h3 className="font-serif text-3xl">Limitations</h3>
              <ul className="mt-5 space-y-3">
                {material.limitations.map((a) => (
                  <li key={a} className="flex gap-3">
                    <Minus size={18} className="mt-1 shrink-0 text-terracotta-ink" aria-hidden />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="container-x py-20 lg:py-28" aria-labelledby="properties">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Typical performance</Eyebrow>
            <h2 id="properties" className="display-md mt-4">
              On a scale of one to five
            </h2>
            <DemoNotice className="mt-6">{GUIDANCE_NOTICE}</DemoNotice>
            <ButtonLink to={`/materials/compare?m=${material.slug}`} variant="text" className="mt-6">
              Compare with other materials
            </ButtonLink>
          </div>
          <div className="lg:col-span-8">
            <PropertyScale material={material} />
          </div>
        </div>
      </section>

      <section className="bg-grid border-y border-ink/10 py-20 lg:py-24" aria-labelledby="use-care">
        <div className="container-x grid gap-14 lg:grid-cols-3">
          <div>
            <Eyebrow>Typical applications</Eyebrow>
            <h2 id="use-care" className="sr-only">
              Applications, finishes and maintenance
            </h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {material.applications.map((a) => (
                <li key={a}>
                  <Link to={`/products?material=${material.slug}&application=${a}`} className="chip">
                    {applicationBySlug[a].name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <Eyebrow>Common finishes</Eyebrow>
            <ul className="mt-5 space-y-4">
              {material.finishes.map((f) => (
                <li key={f} className="grid grid-cols-[5rem_1fr] items-center gap-4">
                  <FinishProfile finish={f} className="h-8 text-graphite" />
                  <span>
                    <span className="font-serif text-xl">{finishBySlug[f].name}</span>
                    <span className="block text-xs text-graphite">{finishBySlug[f].note}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <Eyebrow>Maintenance</Eyebrow>
            <ul className="mt-5 list-disc space-y-2 pl-5 marker:text-sand">
              {material.maintenance.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="container-x py-20 lg:py-28" aria-labelledby="related-products">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading id="related-products" eyebrow="In the collection" title={`${material.name} stones`} />
            <ButtonLink to={`/products?material=${material.slug}`} variant="outline">
              View all {related.length}
            </ButtonLink>
          </div>
          <Reveal stagger={0.08} className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {related.slice(0, 6).map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </Reveal>
        </section>
      )}

      {relatedProjects.length > 0 && (
        <section className="border-t border-ink/10 py-20 lg:py-24" aria-labelledby="related-projects">
          <div className="container-x">
            <SectionHeading id="related-projects" eyebrow="In use" title="Related projects" />
            <DemoNotice className="mt-4">Demonstration case studies showing how the stones can be used.</DemoNotice>
            <Reveal stagger={0.1} className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProjects.map((p) => (
                <ProjectTile key={p.slug} project={p} ratio="4/3" />
              ))}
            </Reveal>
          </div>
        </section>
      )}

      <nav aria-label="Next material" className="on-dark bg-charcoal text-limestone">
        <Link to={`/materials/${next.slug}`} className="container-x group flex items-center justify-between gap-6 py-14">
          <span>
            <span className="eyebrow !text-sand">Next material</span>
            <span className="mt-2 block font-serif text-4xl text-ivory sm:text-6xl">{next.name} →</span>
          </span>
          <span className="hand hidden text-2xl text-sand sm:block">{next.tagline.split(' ').slice(0, 5).join(' ')}…</span>
        </Link>
      </nav>
    </>
  )
}
