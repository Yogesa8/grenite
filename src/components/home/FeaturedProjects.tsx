import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { projects } from '../../data/projects'
import { productBySlug } from '../../data/products'
import { projectCategoryNames } from '../../data/taxonomy'
import { Photo } from '../ui/Img'
import { SectionHeading } from '../ui/Misc'
import { ButtonLink } from '../ui/Button'
import { Reveal } from '../animations/Reveal'
import { Parallax } from '../animations/Parallax'
import { cn } from '../../utils/format'

const picks = ['nocturne-penthouse-kitchen', 'hotel-aurelia-lobby', 'atelier-marble-bath', 'ember-onyx-fireplace', 'salt-and-stone-bar', 'courtyard-villa-exterior']
const featured = picks.map((s) => projects.find((p) => p.slug === s)!).filter(Boolean)

// Two offset columns: an editorial masonry with varied proportions.
const layout = [
  { ratio: '4/3', variant: 'mask-up' as const },
  { ratio: '4/5', variant: 'mask-right' as const },
  { ratio: '3/4', variant: 'mask-left' as const },
  { ratio: '4/3', variant: 'mask-up' as const },
  { ratio: '16/11', variant: 'mask-center' as const },
  { ratio: '4/5', variant: 'mask-right' as const },
]

function ProjectTile({ index }: { index: number }) {
  const p = featured[index]
  const l = layout[index]
  const materials = p.materials.map((s) => productBySlug.get(s)?.name).filter(Boolean)
  return (
    <article className="group relative">
      <Reveal variant={l.variant} zoom duration={1.5} className="relative overflow-hidden">
        <Parallax amount={8}>
          <Photo photoKey={p.cover} ratio={l.ratio} sizes="(min-width: 1024px) 45vw, 100vw" className="scale-[1.06]" imgClassName="transition-transform duration-[1.6s] ease-[var(--ease-out)] group-hover:scale-[1.05]" />
        </Parallax>
        <span className="absolute left-3 top-3 bg-ivory/90 px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.16em]">{p.categories.map((c) => projectCategoryNames[c]).slice(0, 2).join(' · ')}</span>
      </Reveal>
      <div className="mt-5 flex items-start justify-between gap-5">
        <div className="min-w-0">
          <p className="eyebrow">{p.location}</p>
          <h3 className="mt-1.5 font-serif text-[clamp(1.8rem,2.6vw,2.4rem)] leading-tight">
            <Link to={`/projects/${p.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
              {p.title}
            </Link>
          </h3>
          <p className="mt-2 text-sm text-graphite">
            <span className="hand mr-1 text-lg text-terracotta-ink">in</span>
            {materials.join(', ')}
          </p>
        </div>
        <span className="mt-2 inline-flex shrink-0 items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.16em]">
          <span className="link-underline hidden sm:inline">View project</span>
          <ArrowUpRight size={16} className="transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </article>
  )
}

export function FeaturedProjects() {
  return (
    <section aria-labelledby="projects-title" className="relative bg-marble py-24 sm:py-32">
      <div className="container-x">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading id="projects-title" eyebrow="Featured projects" title={<>Spaces drawn, <em>then built in stone.</em></>}>
            Demonstration case studies across homes, hotels and commercial interiors, showing how each stone was specified and detailed.
          </SectionHeading>
          <ButtonLink to="/projects" variant="outline" className="self-start lg:self-auto">
            View All Projects
          </ButtonLink>
        </div>

        <div className="mt-16 grid gap-14 md:grid-cols-2 md:gap-x-10 lg:gap-x-16">
          {[0, 1].map((col) => (
            <div key={col} className={cn('flex flex-col gap-14 lg:gap-20', col === 1 && 'md:pt-28')}>
              {featured.map((_, i) => (i % 2 === col ? <ProjectTile key={i} index={i} /> : null))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
