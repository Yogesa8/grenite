import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Link2, Plus, X } from 'lucide-react'
import type { Product } from '../types'
import { productBySlug, products } from '../data/products'
import { getMaterial, comparisonProperties } from '../data/materials'
import { applicationBySlug, availabilityLabels, colourBySlug, finishBySlug, materialNames } from '../data/taxonomy'
import { useShortlist, MAX_COMPARE } from '../context/ShortlistContext'
import { useEnquiry } from '../context/EnquiryContext'
import { useToast } from '../context/ToastContext'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { PageHeader } from '../components/ui/PageHeader'
import { breadcrumbJsonLd } from '../components/ui/Breadcrumbs'
import { Button, ButtonLink } from '../components/ui/Button'
import { DemoNotice, RatingTicks } from '../components/ui/Misc'
import { ShortlistButton } from '../components/ui/ShortlistButton'
import { StoneImg } from '../components/ui/Img'
import { EmptyResults } from '../components/products/EmptyResults'
import { shareLink } from '../utils/format'

function Row({ label, sub, items, children }: { label: string; sub?: string; items: Product[]; children: (p: Product) => ReactNode }) {
  return (
    <tr className="border-b border-ink/10 align-top">
      <th scope="row" className="sticky left-0 z-[1] w-28 bg-ivory py-4 pr-3 sm:w-48 sm:pr-4 text-left align-top">
        <span className="eyebrow block !text-ink">{label}</span>
        {sub && <span className="mt-1 block text-xs font-normal text-graphite">{sub}</span>}
      </th>
      {items.map((p) => (
        <td key={p.slug} className="min-w-[13rem] px-4 py-4 text-sm leading-relaxed">
          {children(p)}
        </td>
      ))}
    </tr>
  )
}

export default function ComparePage() {
  const { compare, setCompare, toggleCompare } = useShortlist()
  const { openEnquiry } = useEnquiry()
  const { notify } = useToast()
  const [params, setParams] = useSearchParams()
  const [adding, setAdding] = useState('')
  const applied = useRef(false)
  const selected = compare.map((s) => productBySlug.get(s)).filter((p): p is Product => Boolean(p))

  useDocumentMeta({
    title: 'Compare stones',
    description: 'Compare up to three stones side by side: material, colour, veining, origin, finishes, thicknesses, applications and typical performance.',
    jsonLd: breadcrumbJsonLd([{ label: 'Shortlist', to: '/shortlist' }, { label: 'Compare', to: '/compare' }]),
  })

  // Accept /compare?products=a,b,c (shareable comparisons).
  useEffect(() => {
    const raw = params.get('products')
    if (!raw || applied.current) return
    applied.current = true
    const slugs = raw.split(',').map((s) => s.trim()).filter((s) => productBySlug.has(s))
    if (slugs.length) setCompare(slugs)
    const next = new URLSearchParams(params)
    next.delete('products')
    setParams(next, { replace: true })
  }, [params, setParams, setCompare])

  const onShare = async () => {
    const res = await shareLink({ title: 'Stone comparison', url: `${window.location.origin}/compare?products=${compare.join(',')}` })
    notify(res === 'failed' ? 'Could not share automatically.' : res === 'copied' ? 'Comparison link copied' : 'Comparison shared', res === 'failed' ? { tone: 'info' } : undefined)
  }

  const candidates = products.filter((p) => !compare.includes(p.slug))
  const cols = selected.length

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Shortlist', to: '/shortlist' }, { label: 'Compare' }]}
        eyebrow={`Up to ${MAX_COMPARE} stones · side by side`}
        title={['Compare', 'stones']}
        italicLine={1}
        intro="See how stones differ in character, finish and typical performance before you request samples."
        note="same light, same page, fair test"
      />

      <section className="container-x py-12 lg:py-16" aria-labelledby="compare-heading">
        <h2 id="compare-heading" className="sr-only">
          Comparison table
        </h2>
        <div className="flex flex-col gap-4 border-b border-ink/15 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <p className="text-sm text-graphite" aria-live="polite">
            {cols} of {MAX_COMPARE} stones selected
          </p>
          <div className="flex flex-wrap items-end gap-3">
            {cols < MAX_COMPARE && (
              <form
                className="flex items-end gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (adding) {
                    toggleCompare(adding)
                    setAdding('')
                  }
                }}
              >
                <label className="text-xs">
                  <span className="eyebrow block">Add a stone</span>
                  <select value={adding} onChange={(e) => setAdding(e.target.value)} className="field !w-56 !py-2 text-sm">
                    <option value="">Choose…</option>
                    {Object.entries(materialNames).map(([m, name]) => (
                      <optgroup key={m} label={name}>
                        {candidates
                          .filter((p) => p.material === m)
                          .map((p) => (
                            <option key={p.slug} value={p.slug}>
                              {p.name}
                            </option>
                          ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
                <button type="submit" disabled={!adding} className="inline-flex h-10 items-center gap-1.5 border border-ink/40 px-3 text-xs font-semibold uppercase tracking-[0.14em] disabled:opacity-40">
                  <Plus size={14} aria-hidden /> Add
                </button>
              </form>
            )}
            {cols > 0 && (
              <button type="button" onClick={onShare} className="inline-flex h-10 items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] hover:text-terracotta-ink">
                <Link2 size={14} aria-hidden /> Share
              </button>
            )}
          </div>
        </div>

        {cols === 0 ? (
          <EmptyResults
            title="Nothing to compare yet"
            actions={
              <>
                <ButtonLink to="/products">Browse products</ButtonLink>
                <ButtonLink to="/shortlist" variant="outline" icon={false}>
                  From your shortlist
                </ButtonLink>
              </>
            }
          >
            Add stones with the selector above, from a product page (“Add to comparison”) or by ticking “Compare” in your shortlist.
          </EmptyResults>
        ) : (
          <>
            <div className="-mx-[clamp(1.25rem,4vw,3.5rem)] mt-8 overflow-x-auto px-[clamp(1.25rem,4vw,3.5rem)] pb-4" tabIndex={0} role="region" aria-label="Comparison table, scroll horizontally on small screens" data-lenis-prevent>
              <table className="w-full min-w-max border-collapse">
                <caption className="sr-only">Comparison of {selected.map((p) => p.name).join(', ')}</caption>
                <thead>
                  <tr>
                    <td className="sticky left-0 z-[1] bg-ivory" />
                    {selected.map((p) => (
                      <th key={p.slug} scope="col" className="min-w-[13rem] max-w-[22rem] px-4 pb-6 text-left align-top font-normal">
                        <div className="relative">
                          <Link to={`/products/${p.slug}`} className="block" tabIndex={-1} aria-hidden>
                            <StoneImg large={p.images.closeup} small={p.images.closeupSmall} largeWidth={900} smallWidth={450} alt="" tone={p.tone} ratio="4/3" sizes="22rem" />
                          </Link>
                          <button type="button" onClick={() => toggleCompare(p.slug)} className="absolute right-2 top-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-ivory/90 hover:bg-ivory" aria-label={`Remove ${p.name} from comparison`}>
                            <X size={15} />
                          </button>
                        </div>
                        <p className="eyebrow mt-4">{materialNames[p.material]}</p>
                        <Link to={`/products/${p.slug}`} className="link-underline mt-1 inline-block font-serif text-2xl leading-tight">
                          {p.name}
                        </Link>
                        <div className="mt-3 flex items-center gap-2">
                          <ShortlistButton kind="product" slug={p.slug} name={p.name} />
                          <button
                            type="button"
                            onClick={() => openEnquiry({ requestType: 'sample', items: [{ kind: 'product', slug: p.slug, name: p.name }], material: getMaterial(p.material)?.name })}
                            className="link-underline text-[0.7rem] font-semibold uppercase tracking-[0.14em]"
                          >
                            Request sample
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="border-t border-ink/20">
                  <Row items={selected} label="Summary">{(p) => p.summary}</Row>
                  <Row items={selected} label="Colour">{(p) => p.colours.map((c) => colourBySlug[c].name).join(', ')}</Row>
                  <Row items={selected} label="Veining">{(p) => p.veining}</Row>
                  <Row items={selected} label="Typical origin">{(p) => p.origin}</Row>
                  <Row items={selected} label="Finishes">{(p) => p.finishes.map((f) => finishBySlug[f].name).join(', ')}</Row>
                  <Row items={selected} label="Thicknesses">{(p) => p.thicknesses.map((t) => `${t} mm`).join(', ')}</Row>
                  <Row items={selected} label="Applications">{(p) => p.applications.map((a) => applicationBySlug[a].name).join(', ')}</Row>
                  <Row items={selected} label="Availability">{(p) => availabilityLabels[p.availability]}</Row>
                  {comparisonProperties.map((prop) => (
                    <Row key={prop.key} items={selected} label={prop.label} sub="Typical for the material type">
                      {(p) => {
                        const m = getMaterial(p.material)
                        const v = m?.properties[prop.key]
                        return v ? (
                          <span className="block">
                            <span className="flex items-center gap-2">
                              <RatingTicks value={v.rating} label={prop.label} />
                              <span className="font-semibold">{v.label}</span>
                            </span>
                            <span className="mt-1 block text-graphite">{v.note}</span>
                          </span>
                        ) : (
                          '—'
                        )
                      }}
                    </Row>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <DemoNotice className="max-w-xl">
                Demonstration data. Performance ratings are general, relative indications for each material type — individual stones vary by quarry, block and finish. They are not test results or guarantees.
              </DemoNotice>
              <Button
                onClick={() =>
                  openEnquiry({
                    requestType: 'quote',
                    items: selected.map((p) => ({ kind: 'product' as const, slug: p.slug, name: p.name })),
                    message: `Quotation request comparing ${selected.map((p) => p.name).join(', ')}.`,
                  })
                }
              >
                Request quote for these
              </Button>
            </div>
          </>
        )}
      </section>
    </>
  )
}
