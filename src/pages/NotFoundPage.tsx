import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, Home } from 'lucide-react'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { ButtonLink } from '../components/ui/Button'
import { Draw } from '../components/animations/Draw'
import { MeasureLine, NotFoundSketch } from '../components/illustrations/Sketches'

const suggestions = [
  { to: '/products', label: 'Browse all stones' },
  { to: '/slabs', label: 'Slab inventory' },
  { to: '/projects', label: 'Project gallery' },
  { to: '/visualizer', label: 'The Material Studio' },
  { to: '/contact', label: 'Contact us' },
]

export default function NotFoundPage() {
  const { pathname } = useLocation()
  useDocumentMeta({ title: 'Page not found', description: 'This page could not be found. Return home or browse the stone collection.' })

  // Unknown URLs should not be indexed.
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])

  return (
    <section className="bg-grid relative overflow-hidden pb-24 pt-[calc(var(--header-h)+3rem)] lg:pb-32 lg:pt-[calc(var(--header-h)+5rem)]" aria-labelledby="nf-title">
      <div className="container-x grid items-center gap-14 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="eyebrow">Error 404</p>
          <h1 id="nf-title" className="display-lg mt-5 text-ink">
            This slab
            <br />
            <em className="text-terracotta-ink">has gone missing.</em>
          </h1>
          <p className="lead mt-6 max-w-lg">
            We looked through the whole yard, but <code className="break-all rounded bg-limestone/70 px-1.5 py-0.5 text-[0.85em] text-ink">{pathname}</code> isn’t here. It may have moved, or the link may be mistyped.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <ButtonLink to="/" icon={<Home size={16} strokeWidth={1.7} />}>
              Return Home
            </ButtonLink>
            <ButtonLink to="/products" variant="text" icon={<ArrowRight size={16} strokeWidth={1.7} />}>
              Explore the collection
            </ButtonLink>
          </div>
          <nav aria-label="Suggested pages" className="mt-12 border-t border-ink/15 pt-6">
            <p className="hand -rotate-1 text-2xl text-terracotta-ink">perhaps you were after…</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <li key={s.to}>
                  <Link to={s.to} className="chip">
                    {s.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="relative lg:col-span-6">
          <Draw trigger="mount" duration={2.2} className="text-graphite">
            <NotFoundSketch className="h-auto w-full" />
          </Draw>
          <MeasureLine label="404 mm — not to scale" className="hand mt-4 text-xl" />
        </div>
      </div>
    </section>
  )
}
