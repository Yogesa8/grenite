import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import type { ProjectCategory } from '../types'
import { projects, projectsInCategory } from '../data/projects'
import { photos } from '../data/photos'
import { projectCategories, projectCategoryNames } from '../data/taxonomy'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useMotion } from '../context/MotionContext'
import { useEnquiry } from '../context/EnquiryContext'
import { PageHeader } from '../components/ui/PageHeader'
import { breadcrumbJsonLd } from '../components/ui/Breadcrumbs'
import { DemoNotice } from '../components/ui/Misc'
import { Button } from '../components/ui/Button'
import { Lightbox, type LightboxImage } from '../components/ui/Lightbox'
import { ProjectTile } from '../components/projects/ProjectTile'
import { Draw } from '../components/animations/Draw'
import { ElevationSketch } from '../components/illustrations/Sketches'
import { cn, pluralize } from '../utils/format'

type Filter = ProjectCategory | 'all'

export default function ProjectsPage() {
  const [params, setParams] = useSearchParams()
  const { reducedMotion } = useMotion()
  const { openEnquiry } = useEnquiry()
  const raw = params.get('category')
  const category: Filter = raw && raw in projectCategoryNames ? (raw as ProjectCategory) : 'all'
  const list = useMemo(() => projectsInCategory(category), [category])
  const [viewer, setViewer] = useState<number | null>(null)

  useDocumentMeta({
    title: category === 'all' ? 'Project gallery' : `${projectCategoryNames[category]} projects`,
    description: 'Residential, hospitality and commercial interiors showing marble, granite and natural stone in kitchens, bathrooms, floors and feature walls. Demonstration case studies.',
    jsonLd: breadcrumbJsonLd([{ label: 'Projects', to: '/projects' }]),
  })

  const choose = (c: Filter) => {
    const p = new URLSearchParams(params)
    if (c === 'all') p.delete('category')
    else p.set('category', c)
    setParams(p, { preventScrollReset: true })
  }

  const images: LightboxImage[] = list.map((p) => {
    const ph = photos[p.cover]
    return { src: `${ph.base}-1920.webp`, srcSet: ph.sizes.map((w) => `${ph.base}-${w}.webp ${w}w`).join(', '), alt: ph.alt, caption: `${p.title} — ${p.location}` }
  })

  const filters: { value: Filter; label: string; count: number }[] = [
    { value: 'all', label: 'All Projects', count: projects.length },
    ...projectCategories.map((c) => ({ value: c.slug as Filter, label: c.name, count: projectsInCategory(c.slug).length })),
  ]

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Projects' }]}
        eyebrow="Project gallery"
        title={['Stone, at home', 'in architecture.']}
        italicLine={1}
        intro="Kitchens, bathrooms, lobbies and facades — a gallery of spaces where stone carries the design."
        note="filter by space ↓"
        aside={<DemoNotice>These are demonstration case studies that illustrate how our stones can be used — not completed commissions.</DemoNotice>}
      />

      <section className="container-x py-12 lg:py-16" aria-label="Projects">
        <div className="sticky top-[var(--header-h)] z-10 -mx-[clamp(1.25rem,4vw,3.5rem)] bg-ivory/95 px-[clamp(1.25rem,4vw,3.5rem)] py-3 backdrop-blur">
          <ul className="scrollbar-none flex gap-2 overflow-x-auto" aria-label="Filter projects by category">
            {filters.map((f) => {
              const on = category === f.value
              return (
                <li key={f.value} className="shrink-0">
                  <button type="button" aria-pressed={on} onClick={() => choose(f.value)} className={cn('chip min-h-10 whitespace-nowrap !px-4', on && '!border-ink !bg-ink !text-ivory')}>
                    {f.label}
                    <span className={cn('text-[0.7rem] tabular-nums', on ? 'text-limestone' : 'text-graphite')}>{f.count}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
        <p className="mt-6 text-sm text-graphite" role="status" aria-live="polite">
          {pluralize(list.length, 'project')} {category === 'all' ? '' : `in ${projectCategoryNames[category]}`}
        </p>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={category}
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8"
          >
            {list.length === 0 ? (
              <div className="border border-dashed border-ink/25 px-6 py-20 text-center">
                <p className="font-serif text-3xl">No projects in this category yet</p>
                <button type="button" onClick={() => choose('all')} className="chip mt-6">
                  Show all projects
                </button>
              </div>
            ) : (
              <ul className="gap-x-8 sm:columns-2 lg:columns-3 [&>li]:mb-14 [&>li]:break-inside-avoid">
                {list.map((p, i) => (
                  <li key={p.slug} className={cn(i % 3 === 1 && 'lg:pt-16')}>
                    <ProjectTile project={p} onView={() => setViewer(i)} />
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        </AnimatePresence>
      </section>

      <section className="on-dark bg-grid-dark relative overflow-hidden bg-charcoal py-20 text-limestone sm:py-24" aria-labelledby="projects-cta">
        <Draw className="pointer-events-none absolute -bottom-6 right-0 w-[40rem] max-w-[90%] text-sand/25" duration={2.4} stagger={0.03}>
          <ElevationSketch className="w-full" />
        </Draw>
        <div className="container-x relative">
          <p className="hand text-2xl text-sand">your drawing here →</p>
          <h2 id="projects-cta" className="display-md mt-3 max-w-2xl text-ivory">
            Planning a space of your own?
          </h2>
          <p className="mt-4 max-w-xl text-limestone/85">Share a sketch, plan or reference image and we will help with stone selection, finishes and slab layouts.</p>
          <Button variant="light" size="lg" className="mt-8" onClick={() => openEnquiry({ requestType: 'consultation' })}>
            Book a project consultation
          </Button>
        </div>
      </section>

      <Lightbox images={images} index={viewer} onClose={() => setViewer(null)} onIndexChange={setViewer} label="Project gallery viewer" />
    </>
  )
}
