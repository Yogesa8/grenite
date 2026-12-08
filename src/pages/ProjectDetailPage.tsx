import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Expand } from 'lucide-react'
import type { EnquiryItem } from '../types'
import { getProject, projects } from '../data/projects'
import { photos } from '../data/photos'
import { productBySlug } from '../data/products'
import { materialNames, projectCategoryNames } from '../data/taxonomy'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useEnquiry } from '../context/EnquiryContext'
import { Breadcrumbs, breadcrumbJsonLd } from '../components/ui/Breadcrumbs'
import { Photo } from '../components/ui/Img'
import { DemoNotice, Eyebrow, HandNote, SectionHeading } from '../components/ui/Misc'
import { Button, ButtonLink } from '../components/ui/Button'
import { Lightbox, type LightboxImage } from '../components/ui/Lightbox'
import { ProductCard } from '../components/products/ProductCard'
import { ProjectTile } from '../components/projects/ProjectTile'
import { RevealText } from '../components/animations/RevealText'
import { Reveal } from '../components/animations/Reveal'
import { Parallax } from '../components/animations/Parallax'
import { Draw } from '../components/animations/Draw'
import { CompassMark, PencilUnderline } from '../components/illustrations/Sketches'
import NotFoundPage from './NotFoundPage'

export default function ProjectDetailPage() {
  const { slug } = useParams()
  const project = getProject(slug)
  const { openEnquiry } = useEnquiry()
  const [viewer, setViewer] = useState<number | null>(null)
  const cover = project ? photos[project.cover] : undefined

  useDocumentMeta({
    title: project ? `${project.title} — ${project.location}` : 'Project not found',
    description: project ? `${project.summary} Demonstration case study.` : 'This project could not be found.',
    image: cover ? `${cover.base}-1280.webp` : undefined,
    type: 'article',
    jsonLd: project
      ? breadcrumbJsonLd([
          { label: 'Projects', to: '/projects' },
          { label: project.title, to: `/projects/${project.slug}` },
        ])
      : undefined,
  })

  if (!project || !cover) return <NotFoundPage />

  const idx = projects.findIndex((p) => p.slug === project.slug)
  const prev = projects[(idx - 1 + projects.length) % projects.length]
  const next = projects[(idx + 1) % projects.length]
  const usedProducts = project.materials.map((s) => productBySlug.get(s)).filter((p): p is NonNullable<typeof p> => Boolean(p))
  const related = projects.filter((p) => p.slug !== project.slug && p.categories.some((c) => project.categories.includes(c))).slice(0, 3)
  const gallery = [project.cover, ...project.gallery.filter((g) => g !== project.cover)]
  const images: LightboxImage[] = gallery.map((k) => {
    const ph = photos[k]
    return { src: `${ph.base}-1920.webp`, srcSet: ph.sizes.map((w) => `${ph.base}-${w}.webp ${w}w`).join(', '), alt: ph.alt }
  })
  const enquire = () =>
    openEnquiry({
      requestType: 'consultation',
      message: `Project reference: ${project.title}`,
      items: usedProducts.map((p): EnquiryItem => ({ kind: 'product', slug: p.slug, name: p.name })),
      material: usedProducts[0] ? materialNames[usedProducts[0].material] : undefined,
    })

  return (
    <>
      <header className="relative pt-[calc(var(--header-h)+2rem)] lg:pt-[calc(var(--header-h)+3rem)]">
        <div className="container-x">
          <Breadcrumbs items={[{ label: 'Projects', to: '/projects' }, { label: project.title }]} />
          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="eyebrow">{project.categories.map((c) => projectCategoryNames[c]).join(' · ')}</p>
              <RevealText as="h1" lines={[project.title]} trigger="mount" className="display-lg mt-4" />
              <Draw trigger="mount" delay={0.5} className="mt-2 w-48 text-terracotta">
                <PencilUnderline className="h-3 w-full" />
              </Draw>
            </div>
            <dl className="grid grid-cols-3 gap-4 border-t border-ink/15 pt-4 text-sm lg:col-span-4">
              <div>
                <dt className="eyebrow !text-[0.6rem]">Location</dt>
                <dd className="mt-1">{project.location}</dd>
              </div>
              <div>
                <dt className="eyebrow !text-[0.6rem]">Year</dt>
                <dd className="mt-1">{project.year}</dd>
              </div>
              <div>
                <dt className="eyebrow !text-[0.6rem]">Type</dt>
                <dd className="mt-1">{projectCategoryNames[project.categories[0]]}</dd>
              </div>
            </dl>
          </div>
        </div>
        <Reveal variant="mask-up" className="relative mt-10 overflow-hidden lg:mt-14">
          <button type="button" onClick={() => setViewer(0)} className="group relative block w-full cursor-zoom-in" aria-label={`View ${cover.alt} full screen`}>
            <Parallax amount={10}>
              <Photo photoKey={project.cover} ratio="21/9" priority sizes="100vw" className="max-h-[78vh] min-h-[16rem]" />
            </Parallax>
            <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 bg-ivory/90 px-3 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-ink">
              <Expand size={14} aria-hidden /> View gallery
            </span>
          </button>
        </Reveal>
      </header>

      <section className="container-x grid gap-14 py-20 lg:grid-cols-12 lg:py-28" aria-labelledby="overview">
        <div className="lg:col-span-4">
          <Eyebrow>Overview</Eyebrow>
          <h2 id="overview" className="sr-only">
            Project overview
          </h2>
          <p className="mt-5 font-serif text-3xl leading-snug">{project.summary}</p>
          <Draw className="mt-10 hidden w-16 text-graphite lg:block">
            <CompassMark className="w-full" />
          </Draw>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <p className="lead">{project.overview}</p>
          <h3 className="mt-10 font-serif text-3xl">The approach</h3>
          <p className="mt-3 text-ink/80">{project.approach}</p>
          <h3 className="mt-10 font-serif text-3xl">Scope</h3>
          <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
            {project.scope.map((s, i) => (
              <li key={s} className="flex gap-4 border-b border-ink/10 py-3">
                <span className="font-serif text-xl text-sand" aria-hidden>
                  {String(i + 1).padStart(2, '0')}
                </span>
                {s}
              </li>
            ))}
          </ul>
          <DemoNotice className="mt-8">Demonstration case study — an illustration of how these stones can be specified, not a completed commission.</DemoNotice>
        </div>
      </section>

      <section className="container-x pb-20 lg:pb-28" aria-labelledby="photos">
        <h2 id="photos" className="eyebrow">
          Photographs
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:gap-6">
          {gallery.slice(1).map((k, i) => (
            <Reveal key={k} variant={i % 2 ? 'mask-right' : 'mask-left'} zoom delay={i * 0.08}>
              <button type="button" onClick={() => setViewer(i + 1)} className="group block w-full cursor-zoom-in" aria-label={`View ${photos[k].alt} full screen`}>
                <Photo photoKey={k} ratio="4/3" sizes="(min-width: 640px) 50vw, 100vw" imgClassName="transition-transform duration-[1.4s] group-hover:scale-[1.04]" />
              </button>
            </Reveal>
          ))}
        </div>
        {project.gallery.includes('kitchen-marble-island-sketch') && (
          <HandNote className="mt-4" rotate={-2}>
            from sketch to space — same view, drawn first
          </HandNote>
        )}
      </section>

      {usedProducts.length > 0 && (
        <section className="border-y border-ink/10 bg-limestone/40 py-20 lg:py-24" aria-labelledby="materials-used">
          <div className="container-x">
            <SectionHeading id="materials-used" eyebrow="Materials used" title="The stones in this space" />
            <Reveal stagger={0.08} className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {usedProducts.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </Reveal>
          </div>
        </section>
      )}

      <section className="on-dark bg-grid-dark bg-charcoal py-20 text-limestone" aria-labelledby="project-cta">
        <div className="container-x flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="hand text-2xl text-sand">a similar space in mind?</p>
            <h2 id="project-cta" className="display-md mt-3 max-w-xl text-ivory">
              Let's talk about your project.
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="light" size="lg" onClick={enquire}>
              Enquire about this project
            </Button>
            <ButtonLink to="/visualizer" variant="text" className="!text-limestone">
              Try the Material Studio
            </ButtonLink>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="container-x py-20 lg:py-24" aria-labelledby="related">
          <SectionHeading id="related" eyebrow="Keep exploring" title="Related projects" />
          <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProjectTile key={p.slug} project={p} ratio="4/3" />
            ))}
          </div>
        </section>
      )}

      <nav aria-label="Project navigation" className="border-t border-ink/10">
        <div className="container-x grid grid-cols-2 divide-x divide-ink/10">
          <Link to={`/projects/${prev.slug}`} className="group flex flex-col gap-1 py-10 pr-4">
            <span className="eyebrow inline-flex items-center gap-2">
              <ArrowLeft size={13} className="transition-transform group-hover:-translate-x-1" aria-hidden /> Previous
            </span>
            <span className="font-serif text-xl sm:text-3xl">{prev.title}</span>
          </Link>
          <Link to={`/projects/${next.slug}`} className="group flex flex-col items-end gap-1 py-10 pl-4 text-right">
            <span className="eyebrow inline-flex items-center gap-2">
              Next <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" aria-hidden />
            </span>
            <span className="font-serif text-xl sm:text-3xl">{next.title}</span>
          </Link>
        </div>
      </nav>

      <Lightbox images={images} index={viewer} onClose={() => setViewer(null)} onIndexChange={setViewer} label={`${project.title} gallery`} />
    </>
  )
}
