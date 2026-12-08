import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { applications } from '../../data/taxonomy'
import { photos } from '../../data/photos'
import { useMotion } from '../../context/MotionContext'
import { Photo } from '../ui/Img'
import { SectionHeading } from '../ui/Misc'
import { Reveal } from '../animations/Reveal'
import { Draw } from '../animations/Draw'
import { RoomMiniSketch, SketchArrow } from '../illustrations/Sketches'
import { cn } from '../../utils/format'

export function ApplicationsSection() {
  const [active, setActive] = useState(0)
  const { reducedMotion } = useMotion()
  const app = applications[active]
  const photo = photos[app.photo]

  return (
    <section aria-labelledby="apps-title" className="relative py-24 sm:py-32">
      <div className="container-x">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading id="apps-title" eyebrow="Explore by application" title={<>Where stone <em>changes the room.</em></>}>
            From a kitchen island to a hotel lobby, each application asks something different of a stone — finish, thickness, porosity, grip.
          </SectionHeading>
          <p className="hand -rotate-2 text-2xl text-terracotta-ink">hover a room to preview →</p>
        </div>

        {/* Desktop: index list + sticky, crossfading photograph */}
        <div className="mt-16 hidden gap-12 lg:grid lg:grid-cols-12">
          <ol className="lg:col-span-5">
            {applications.map((a, i) => (
              <li key={a.slug} className="border-t border-ink/15 last:border-b">
                <div className={cn('group flex items-center gap-5 py-5 transition-colors', i === active ? 'text-ink' : 'text-ink/55 hover:text-ink')} onMouseEnter={() => setActive(i)}>
                  <span className="w-8 font-serif text-lg tabular-nums text-graphite">{String(i + 1).padStart(2, '0')}</span>
                  <Link to={`/projects?category=${a.projectCategory}`} onFocus={() => setActive(i)} className="flex-1 font-serif text-[2.1rem] leading-none transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-2" aria-describedby={`app-desc-${a.slug}`}>
                    {a.name}
                  </Link>
                  <Link
                    to={`/products?application=${a.slug}`}
                    onFocus={() => setActive(i)}
                    className={cn('text-[0.66rem] font-semibold uppercase tracking-[0.16em] transition-opacity', i === active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100')}
                    aria-label={`Stones suited to ${a.name.toLowerCase()}`}
                  >
                    <span className="link-underline">Stones</span> →
                  </Link>
                </div>
                <p id={`app-desc-${a.slug}`} className="sr-only">
                  {a.description} Opens related projects.
                </p>
              </li>
            ))}
          </ol>
          <div className="lg:col-span-7">
            <div className="sticky top-[calc(var(--header-h)+2rem)]">
              <div className="relative aspect-[4/3] overflow-hidden bg-limestone">
                <AnimatePresence initial={false}>
                  <motion.div key={app.slug} className="absolute inset-0" initial={reducedMotion ? false : { opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
                    <Photo photoKey={app.photo} className="h-full w-full" sizes="56vw" />
                  </motion.div>
                </AnimatePresence>
                <div className="pointer-events-none absolute bottom-0 left-0 right-0 bg-gradient-to-t from-charcoal/75 to-transparent p-6 pt-20 text-ivory">
                  <p className="hand text-2xl text-limestone">{app.note}</p>
                  <p className="mt-1 max-w-md text-sm text-limestone/90">{app.description}</p>
                </div>
              </div>
              <div className="mt-5 flex items-start justify-between gap-6">
                <Draw key={app.slug} trigger="mount" duration={1.2} className="w-28 text-graphite">
                  <RoomMiniSketch className="w-full" />
                </Draw>
                <div className="flex flex-wrap justify-end gap-3">
                  <Link to={`/projects?category=${app.projectCategory}`} className="inline-flex h-11 items-center gap-2 bg-ink px-5 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-charcoal">
                    Related projects <ArrowUpRight size={14} aria-hidden />
                  </Link>
                  <Link to={`/products?application=${app.slug}`} className="inline-flex h-11 items-center gap-2 border border-ink/60 px-5 text-[0.7rem] font-semibold uppercase tracking-[0.16em] hover:border-ink">
                    Compatible stones <ArrowUpRight size={14} aria-hidden />
                  </Link>
                </div>
              </div>
              <p className="sr-only">Photograph: {photo?.alt}</p>
            </div>
          </div>
        </div>

        {/* Mobile & tablet: varied editorial stack */}
        <ul className="mt-14 grid gap-12 sm:grid-cols-2 lg:hidden">
          {applications.map((a, i) => (
            <li key={a.slug} className={cn(i % 3 === 0 && 'sm:col-span-2')}>
              <Reveal variant={i % 2 ? 'mask-right' : 'mask-left'} zoom className="relative overflow-hidden">
                <Link to={`/projects?category=${a.projectCategory}`} className="block" aria-label={`${a.name} — related projects`}>
                  <Photo photoKey={a.photo} ratio={i % 3 === 0 ? '16/10' : '4/5'} sizes="(min-width: 640px) 50vw, 100vw" />
                </Link>
                <span className="hand pointer-events-none absolute bottom-3 left-3 bg-ivory/90 px-2 text-lg text-terracotta-ink" aria-hidden>
                  {a.note}
                </span>
              </Reveal>
              <div className="mt-4 flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-serif text-3xl leading-tight">
                    <Link to={`/projects?category=${a.projectCategory}`}>{a.name}</Link>
                  </h3>
                  <p className="mt-1 text-sm text-ink/70">{a.description}</p>
                </div>
                <Draw className="hidden w-14 shrink-0 text-graphite sm:block" duration={0.8}>
                  <SketchArrow variant="down" className="h-12 w-8" />
                </Draw>
              </div>
              <div className="mt-3 flex gap-5 text-[0.68rem] font-semibold uppercase tracking-[0.16em]">
                <Link to={`/projects?category=${a.projectCategory}`} className="link-underline">
                  Projects
                </Link>
                <Link to={`/products?application=${a.slug}`} className="link-underline">
                  Compatible stones
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
