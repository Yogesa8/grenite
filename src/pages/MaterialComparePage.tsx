import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, X } from 'lucide-react'
import type { Material, MaterialSlug } from '../types'
import { comparisonProperties, materialBySlug, materials } from '../data/materials'
import { productBySlug } from '../data/products'
import { applicationBySlug, applications } from '../data/taxonomy'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { PageHeader } from '../components/ui/PageHeader'
import { breadcrumbJsonLd } from '../components/ui/Breadcrumbs'
import { StoneImg } from '../components/ui/Img'
import { DemoNotice, RatingTicks } from '../components/ui/Misc'
import { Reveal } from '../components/animations/Reveal'
import { GUIDANCE_NOTICE } from '../components/materials/PropertyScale'
import { cn } from '../utils/format'

const MAX = 3
const DEFAULT: MaterialSlug[] = ['marble', 'granite', 'quartzite']

export default function MaterialComparePage() {
  const [params, setParams] = useSearchParams()
  const raw = params.get('m')
  const selected = useMemo<MaterialSlug[]>(() => {
    if (raw === null) return DEFAULT
    const list = raw.split(',').filter((s): s is MaterialSlug => materialBySlug.has(s as MaterialSlug))
    return Array.from(new Set(list)).slice(0, MAX)
  }, [raw])
  const chosen = selected.map((s) => materialBySlug.get(s)).filter(Boolean) as Material[]

  useDocumentMeta({
    title: 'Material comparison',
    description: 'Compare up to three stone materials side by side: typical durability, porosity, heat and scratch resistance, maintenance, applications and appearance.',
    jsonLd: breadcrumbJsonLd([
      { label: 'Materials', to: '/materials' },
      { label: 'Compare', to: '/materials/compare' },
    ]),
  })

  const update = (next: MaterialSlug[]) => {
    const p = new URLSearchParams(params)
    p.set('m', next.join(','))
    setParams(p, { replace: true, preventScrollReset: true })
  }
  const toggle = (slug: MaterialSlug) => {
    if (selected.includes(slug)) update(selected.filter((s) => s !== slug))
    else if (selected.length < MAX) update([...selected, slug])
  }
  const full = selected.length >= MAX

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Materials', to: '/materials' }, { label: 'Compare' }]}
        eyebrow="Material comparison"
        title={['Side by side,', 'stone by stone.']}
        italicLine={1}
        intro="Choose up to three materials to compare how they typically perform, where they are usually specified and how they look."
        note="pick up to three ↓"
      />

      <section className="container-x py-12" aria-labelledby="choose">
        <h2 id="choose" className="eyebrow">
          Choose materials ({selected.length}/{MAX})
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {materials.map((m) => {
            const on = selected.includes(m.slug)
            const disabled = !on && full
            return (
              <li key={m.slug}>
                <button
                  type="button"
                  aria-pressed={on}
                  disabled={disabled}
                  onClick={() => toggle(m.slug)}
                  className={cn('chip min-h-10 !px-4', on && '!border-ink !bg-ink !text-ivory', disabled && 'cursor-not-allowed opacity-45')}
                >
                  {on ? <Check size={14} aria-hidden /> : null}
                  {m.name}
                </button>
              </li>
            )
          })}
        </ul>
        <p className="mt-3 min-h-5 text-sm text-graphite" role="status" aria-live="polite">
          {full ? 'Maximum of three reached — deselect one to choose another.' : selected.length === 0 ? 'Select at least one material to start comparing.' : ''}
        </p>
      </section>

      <section className="container-x pb-24" aria-label="Comparison">
        {chosen.length === 0 ? (
          <div className="border border-dashed border-ink/25 px-6 py-20 text-center">
            <p className="font-serif text-3xl">Nothing to compare yet</p>
            <p className="mt-2 text-graphite">Choose materials above — for example marble, granite and quartzite.</p>
            <button type="button" className="chip mt-6" onClick={() => update(DEFAULT)}>
              Use a suggested set
            </button>
          </div>
        ) : (
          <Reveal variant="fade">
            <div className="relative -mx-[clamp(1.25rem,4vw,3.5rem)] overflow-x-auto px-[clamp(1.25rem,4vw,3.5rem)] pb-4" tabIndex={0} role="region" aria-label="Comparison table — scroll horizontally on small screens">
              <table className="w-full min-w-[40rem] border-collapse text-left">
                <caption className="sr-only">Comparison of {chosen.map((m) => m.name).join(', ')}</caption>
                <thead>
                  <tr>
                    <th scope="col" className="sticky left-0 z-[1] w-44 bg-ivory align-bottom">
                      <span className="sr-only">Property</span>
                    </th>
                    {chosen.map((m) => {
                      const hero = productBySlug.get(m.heroProduct)
                      return (
                        <th key={m.slug} scope="col" className="min-w-[12rem] px-4 pb-6 align-bottom font-normal">
                          <div className="relative">
                            {hero && <StoneImg large={hero.images.closeup} small={hero.images.closeupSmall} largeWidth={900} smallWidth={450} alt="" tone={hero.tone} ratio="3/2" sizes="25vw" />}
                            <button
                              type="button"
                              onClick={() => toggle(m.slug)}
                              className="absolute right-2 top-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-marble/90 text-ink hover:bg-marble"
                              aria-label={`Remove ${m.name} from comparison`}
                            >
                              <X size={15} />
                            </button>
                          </div>
                          <Link to={`/materials/${m.slug}`} className="link-underline mt-3 inline-block font-serif text-3xl">
                            {m.name}
                          </Link>
                          <p className="mt-1 text-xs uppercase tracking-[0.14em] text-graphite">{m.family === 'engineered' ? 'Engineered' : 'Natural stone'}</p>
                        </th>
                      )
                    })}
                  </tr>
                </thead>
                <tbody className="align-top">
                  {comparisonProperties.map(({ key, label }) => (
                    <tr key={key} className="border-t border-ink/10">
                      <th scope="row" className="sticky left-0 z-[1] bg-ivory py-5 pr-4 text-sm font-semibold">
                        {label}
                      </th>
                      {chosen.map((m) => {
                        const p = m.properties[key]
                        return (
                          <td key={m.slug} className="px-4 py-5">
                            <div className="flex items-center gap-3">
                              <RatingTicks value={p.rating} label={`${m.name} ${label}`} />
                              <span className="text-xs uppercase tracking-[0.14em] text-graphite">{p.label}</span>
                            </div>
                            <p className="mt-2 text-sm text-ink/75">{p.note}</p>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                  <tr className="border-t border-ink/10">
                    <th scope="row" className="sticky left-0 z-[1] bg-ivory py-5 pr-4 text-sm font-semibold">
                      Suitable applications
                    </th>
                    {chosen.map((m) => (
                      <td key={m.slug} className="px-4 py-5">
                        <ul className="space-y-1.5 text-sm">
                          {applications.map((a) => {
                            const ok = m.applications.includes(a.slug)
                            return (
                              <li key={a.slug} className={cn('flex items-center gap-2', !ok && 'text-graphite/70')}>
                                {ok ? <Check size={14} className="text-olive-ink" aria-hidden /> : <span className="inline-block w-3.5 text-center" aria-hidden>–</span>}
                                <span>
                                  {applicationBySlug[a.slug].name}
                                  <span className="sr-only">{ok ? ': typically suitable' : ': not typically recommended'}</span>
                                </span>
                              </li>
                            )
                          })}
                        </ul>
                      </td>
                    ))}
                  </tr>
                  <tr className="border-t border-ink/10">
                    <th scope="row" className="sticky left-0 z-[1] bg-ivory py-5 pr-4 text-sm font-semibold">
                      Appearance
                    </th>
                    {chosen.map((m) => (
                      <td key={m.slug} className="px-4 py-5 text-sm text-ink/80">
                        {m.appearance}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-t border-ink/10">
                    <th scope="row" className="sticky left-0 z-[1] bg-ivory py-5 pr-4 text-sm font-semibold">
                      Formation
                    </th>
                    {chosen.map((m) => (
                      <td key={m.slug} className="px-4 py-5 text-sm text-ink/80">
                        {m.formation}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-t border-ink/10">
                    <th scope="row" className="sticky left-0 z-[1] bg-ivory py-5 pr-4 text-sm font-semibold">
                      Browse
                    </th>
                    {chosen.map((m) => (
                      <td key={m.slug} className="px-4 py-5">
                        <Link to={`/products?material=${m.slug}`} className="link-underline text-xs font-semibold uppercase tracking-[0.16em]">
                          {m.name} stones →
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </Reveal>
        )}
        <DemoNotice className="mt-8 max-w-3xl">{GUIDANCE_NOTICE}</DemoNotice>
      </section>
    </>
  )
}
