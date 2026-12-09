import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowUpRight, Check, Columns3, Download, FileText, Share2 } from 'lucide-react'
import type { FinishSlug } from '../types'
import { getProduct, products } from '../data/products'
import { slabsForProduct } from '../data/slabs'
import { projectsUsingProduct } from '../data/projects'
import { getMaterial } from '../data/materials'
import { applicationBySlug, availabilityLabels, collectionBySlug, colourBySlug, finishBySlug, materialNames, slabStatusLabels } from '../data/taxonomy'
import { siteConfig } from '../config/site'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useShortlist, MAX_COMPARE } from '../context/ShortlistContext'
import { useEnquiry } from '../context/EnquiryContext'
import { useToast } from '../context/ToastContext'
import { Breadcrumbs, breadcrumbJsonLd } from '../components/ui/Breadcrumbs'
import { Button, ButtonLink } from '../components/ui/Button'
import { Badge, DemoNotice, Eyebrow, HandNote, Spinner } from '../components/ui/Misc'
import { ShortlistButton } from '../components/ui/ShortlistButton'
import { Img, Photo } from '../components/ui/Img'
import { ProductCard } from '../components/products/ProductCard'
import { ProductGallery } from '../components/products/ProductGallery'
import { OptionGroup } from '../components/products/OptionGroup'
import { EmptyResults } from '../components/products/EmptyResults'
import { Reveal } from '../components/animations/Reveal'
import { RevealText } from '../components/animations/RevealText'
import { Draw } from '../components/animations/Draw'
import { PencilUnderline } from '../components/illustrations/Sketches'
import { buildProductSpec } from '../utils/spec'
import { cn, downloadBlob, formatDimensions, shareLink } from '../utils/format'

export default function ProductDetailPage() {
  const { slug } = useParams()
  const product = getProduct(slug)
  if (!product) return <ProductNotFound slug={slug} />
  return <ProductDetail key={product.slug} slug={product.slug} />
}

function ProductNotFound({ slug }: { slug?: string }) {
  useDocumentMeta({ title: 'Stone not found', description: 'This stone is not in the current collection.' })
  return (
    <div className="container-x pb-20 pt-[calc(var(--header-h)+3rem)]">
      <Breadcrumbs items={[{ label: 'Products', to: '/products' }, { label: 'Not found' }]} />
      <EmptyResults
        as="h1"
        title="This stone is not in the collection"
        actions={
          <>
            <ButtonLink to="/products">Browse all products</ButtonLink>
            <ButtonLink to={`/products?q=${encodeURIComponent((slug ?? '').replace(/-/g, ' '))}`} variant="outline" icon={false}>
              Search for “{(slug ?? '').replace(/-/g, ' ')}”
            </ButtonLink>
          </>
        }
      >
        It may have been renamed or removed from the demonstration catalogue.
      </EmptyResults>
    </div>
  )
}

function ProductDetail({ slug }: { slug: string }) {
  const product = getProduct(slug)!
  const material = getMaterial(product.material)
  const { items, has, update, compare, toggleCompare } = useShortlist()
  const { openEnquiry } = useEnquiry()
  const { notify } = useToast()
  const saved = items.find((i) => i.kind === 'product' && i.slug === product.slug)
  const [finish, setFinish] = useState<FinishSlug>(saved?.finish && product.finishes.includes(saved.finish) ? saved.finish : product.finishes[0])
  const [thickness, setThickness] = useState<number>(saved?.thicknessMm && product.thicknesses.includes(saved.thicknessMm) ? saved.thicknessMm : product.thicknesses[0])
  const [downloading, setDownloading] = useState(false)
  const inCompare = compare.includes(product.slug)

  // Keep the shortlisted spec in step with the selection.
  useEffect(() => {
    if (has('product', product.slug)) update('product', product.slug, { finish, thicknessMm: thickness })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finish, thickness])

  const slabs = slabsForProduct(product.slug)
  const projectsUsing = projectsUsingProduct(product.slug)
  const related = useMemo(() => {
    const same = products.filter((p) => p.slug !== product.slug && p.material === product.material)
    const colourMatch = products.filter((p) => p.slug !== product.slug && p.material !== product.material && p.colours.some((c) => product.colours.includes(c)))
    return [...same, ...colourMatch].slice(0, 4)
  }, [product])

  const crumbs = [
    { label: 'Products', to: '/products' },
    { label: materialNames[product.material], to: `/products?material=${product.material}` },
    { label: product.name },
  ]

  useDocumentMeta({
    title: `${product.name} — ${materialNames[product.material]}`,
    description: `${product.name}: ${product.summary} ${materialNames[product.material]} from ${product.origin}, available in ${product.finishes.map((f) => finishBySlug[f].name.toLowerCase()).join(', ')} finishes.`,
    image: product.images.slab,
    type: 'product',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.description,
        image: `${siteConfig.brand.siteUrl}${product.images.slab}`,
        material: materialNames[product.material],
        category: `Natural stone > ${materialNames[product.material]}`,
        color: product.colours.map((c) => colourBySlug[c].name).join(', '),
        brand: { '@type': 'Brand', name: siteConfig.brand.name },
        url: `${siteConfig.brand.siteUrl}/products/${product.slug}`,
      },
      breadcrumbJsonLd(crumbs.map((c) => ({ label: c.label, to: c.to ?? `/products/${product.slug}` }))),
    ],
  })

  const enquiryItem = { kind: 'product' as const, slug: product.slug, name: product.name, finish, thicknessMm: thickness }
  const enquire = (requestType: 'quote' | 'sample') =>
    openEnquiry({ requestType, items: [enquiryItem], material: material?.name ?? materialNames[product.material], finish: finishBySlug[finish].name, quantity: requestType === 'sample' ? '1 sample' : '' })

  const onShare = async () => {
    const res = await shareLink({ title: `${product.name} | ${siteConfig.brand.name}`, text: product.summary, url: window.location.href })
    if (res === 'copied') notify('Link copied to clipboard')
    else if (res === 'shared') notify('Shared')
    else notify('Could not share automatically — copy the address bar link instead.', { tone: 'info' })
  }

  const onDownload = async () => {
    if (downloading) return
    setDownloading(true)
    try {
      const bytes = await buildProductSpec(product, { finish, thicknessMm: thickness })
      downloadBlob(new Uint8Array(bytes), `${product.slug}-specification.pdf`, 'application/pdf')
      notify('Specification downloaded (demonstration data)')
    } catch {
      notify('The specification could not be generated. Please try again.', { tone: 'info' })
    } finally {
      setDownloading(false)
    }
  }

  const onCompare = () => {
    const ok = toggleCompare(product.slug)
    if (ok) notify(inCompare ? `${product.name} removed from comparison` : `${product.name} added to comparison`, inCompare ? { tone: 'info' } : { action: { label: 'Compare', to: '/compare' } })
  }

  return (
    <article>
      <div className="bg-grid border-b border-ink/10 pb-14 pt-[calc(var(--header-h)+2rem)] lg:pb-20">
        <div className="container-x">
          <Breadcrumbs items={crumbs} />
          <div className="mt-8 grid gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="min-w-0 lg:col-span-7 lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
              <ProductGallery product={product} />
            </div>

            <div className="min-w-0 lg:col-span-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="dark">{materialNames[product.material]}</Badge>
                <Badge>{collectionBySlug[product.collection].name} collection</Badge>
                {product.isNew && <Badge tone="new">New arrival</Badge>}
              </div>
              <RevealText as="h1" lines={[product.name]} trigger="mount" className="display-lg mt-5" />
              <Draw trigger="mount" delay={0.4} className="mt-2 w-44 text-terracotta">
                <PencilUnderline className="h-3 w-full" />
              </Draw>
              <p className="mt-5 font-serif text-2xl italic leading-snug text-ink/85">{product.summary}</p>
              <p className="mt-4 text-[0.95rem] leading-relaxed text-ink/80">{product.description}</p>

              <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-ink/15 py-6 text-sm">
                <div>
                  <dt className="eyebrow">Colour</dt>
                  <dd className="mt-1 flex flex-wrap gap-x-2">
                    {product.colours.map((c) => (
                      <Link key={c} to={`/colours?colour=${c}`} className="link-underline inline-flex items-center gap-1.5">
                        <span className="h-3 w-3 rounded-full border border-ink/20" style={{ backgroundColor: colourBySlug[c].tone }} aria-hidden />
                        {colourBySlug[c].name}
                      </Link>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt className="eyebrow">Typical origin</dt>
                  <dd className="mt-1">{product.origin}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="eyebrow">Veining & character</dt>
                  <dd className="mt-1">
                    {product.veining} <span className="text-graphite">— {product.character.join(', ').toLowerCase()}.</span>
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="eyebrow">Availability</dt>
                  <dd className="mt-1 flex items-center gap-2">
                    <span className={cn('h-2 w-2 rounded-full', product.availability === 'in-stock' ? 'bg-olive' : product.availability === 'limited' ? 'bg-terracotta' : 'bg-graphite')} aria-hidden />
                    {availabilityLabels[product.availability]} <span className="text-xs text-graphite">(demonstration status)</span>
                  </dd>
                </div>
              </dl>

              <div className="mt-7 space-y-6">
                <OptionGroup
                  legend="Surface finish"
                  name="finish"
                  value={finish}
                  onChange={setFinish}
                  options={product.finishes.map((f) => ({ value: f, label: finishBySlug[f].name, hint: finishBySlug[f].description }))}
                />
                <p className="-mt-3 text-sm text-graphite">{finishBySlug[finish].description}</p>
                <OptionGroup legend="Thickness" name="thickness" value={thickness} onChange={setThickness} options={product.thicknesses.map((t) => ({ value: t, label: `${t} mm` }))} />
              </div>

              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <Button onClick={() => enquire('quote')} magnetic className="w-full">
                  Request Quote
                </Button>
                <Button variant="outline" onClick={() => enquire('sample')} className="w-full" icon={false}>
                  Request Sample
                </Button>
                <ShortlistButton variant="full" kind="product" slug={product.slug} name={product.name} finish={finish} thicknessMm={thickness} className="w-full sm:col-span-2" />
              </div>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-[0.72rem] font-semibold uppercase tracking-[0.14em]">
                <button type="button" onClick={onDownload} disabled={downloading} className="link-underline inline-flex items-center gap-2 disabled:opacity-60" aria-busy={downloading}>
                  {downloading ? <Spinner /> : <Download size={14} aria-hidden />} {downloading ? 'Preparing PDF…' : 'Download specification'}
                </button>
                <button type="button" onClick={onShare} className="link-underline inline-flex items-center gap-2">
                  <Share2 size={14} aria-hidden /> Share
                </button>
                <button type="button" onClick={onCompare} aria-pressed={inCompare} disabled={!inCompare && compare.length >= MAX_COMPARE} className="link-underline inline-flex items-center gap-2 disabled:opacity-50">
                  {inCompare ? <Check size={14} aria-hidden /> : <Columns3 size={14} aria-hidden />} {inCompare ? 'In comparison' : 'Add to comparison'}
                </button>
                {compare.length > 0 && (
                  <Link to="/compare" className="link-underline inline-flex items-center gap-1 text-terracotta-ink">
                    Compare ({compare.length}/{MAX_COMPARE}) <ArrowUpRight size={13} aria-hidden />
                  </Link>
                )}
              </div>
              <DemoNotice className="mt-7 border-l-2 border-terracotta pl-3">
                Demonstration specification — illustrative catalogue data, not verified manufacturer or supplier data. Confirm details with a physical sample and your fabricator.
              </DemoNotice>
            </div>
          </div>
        </div>
      </div>

      {/* Applications + care */}
      <section className="container-x grid gap-14 py-20 lg:grid-cols-12 lg:py-28" aria-labelledby="use-heading">
        <div className="lg:col-span-5">
          <Eyebrow>Where it works</Eyebrow>
          <h2 id="use-heading" className="display-md mt-4">
            Recommended <em>applications</em>
          </h2>
          <ul className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
            {product.applications.map((a) => (
              <li key={a}>
                <Link to={`/products?application=${a}`} className="group flex items-center justify-between gap-4 py-4">
                  <span>
                    <span className="block font-serif text-2xl">{applicationBySlug[a].name}</span>
                    <span className="block text-sm text-graphite">{applicationBySlug[a].description}</span>
                  </span>
                  <ArrowUpRight size={18} className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
          {material && (
            <p className="mt-6 text-sm text-graphite">
              Learn how {material.name.toLowerCase()} behaves in daily use in our{' '}
              <Link to={`/materials/${material.slug}`} className="link-underline text-ink">
                {material.name} guide
              </Link>{' '}
              or{' '}
              <Link to={`/materials/compare?m=${material.slug}`} className="link-underline text-ink">
                compare material types
              </Link>
              .
            </p>
          )}
        </div>
        <div className="relative lg:col-span-6 lg:col-start-7">
          <HandNote className="absolute -top-6 right-0 hidden sm:inline-flex" rotate={-4}>
            seal, wipe, enjoy
          </HandNote>
          <Eyebrow>Living with it</Eyebrow>
          <h2 className="display-md mt-4">Care & maintenance</h2>
          <ol className="mt-8 space-y-5">
            {product.care.map((c, i) => (
              <li key={c} className="grid grid-cols-[2.5rem_1fr] gap-3">
                <span className="hand text-3xl leading-none text-terracotta-ink" aria-hidden>
                  {i + 1}.
                </span>
                <p className="text-ink/85">{c}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-xs text-graphite">General guidance only — follow your installer’s and sealant manufacturer’s recommendations.</p>
        </div>
      </section>

      {/* Slabs */}
      {slabs.length > 0 && (
        <section className="on-dark bg-grid-dark bg-charcoal py-20 text-limestone lg:py-24" aria-labelledby="slabs-heading">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <Eyebrow inverted>Slab inventory · demonstration</Eyebrow>
                <h2 id="slabs-heading" className="display-md mt-4 text-ivory">
                  Slabs of {product.name} on the rack
                </h2>
              </div>
              <ButtonLink to="/slabs" variant="light">
                All slabs
              </ButtonLink>
            </div>
            <ul className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {slabs.map((s) => (
                <li key={s.slug}>
                  <Link to={`/slabs/${s.slug}`} className="group block">
                    <span className="block overflow-hidden">
                      <Img src={s.imageSmall} alt={`Slab ${s.id}`} tone={product.tone} ratio={`${s.lengthMm}/${s.heightMm}`} imgClassName="transition-transform duration-1000 group-hover:scale-105" />
                    </span>
                    <span className="mt-4 flex items-baseline justify-between gap-3">
                      <span className="font-serif text-2xl text-ivory">{s.id}</span>
                      <span className="text-xs uppercase tracking-[0.14em] text-sand">{slabStatusLabels[s.status]}</span>
                    </span>
                    <span className="mt-1 block text-sm text-limestone/75">
                      {formatDimensions(s.lengthMm, s.heightMm)} · {s.thicknessMm} mm · {finishBySlug[s.finish].name}
                      {s.bookmatched && ' · bookmatched'}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Projects */}
      {projectsUsing.length > 0 && (
        <section className="container-x py-20 lg:py-24" aria-labelledby="projects-heading">
          <Eyebrow>In use</Eyebrow>
          <h2 id="projects-heading" className="display-md mt-4">
            Projects featuring {product.name}
          </h2>
          <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {projectsUsing.map((pr) => (
              <Reveal as="li" key={pr.slug} variant="mask-up" zoom>
                <Link to={`/projects/${pr.slug}`} className="group block">
                  <span className="block overflow-hidden">
                    <Photo photoKey={pr.cover} ratio="4/3" sizes="(min-width: 1024px) 33vw, 100vw" imgClassName="transition-transform duration-1000 group-hover:scale-105" />
                  </span>
                  <span className="mt-3 block font-serif text-2xl">{pr.title}</span>
                  <span className="block text-sm text-graphite">{pr.location}</span>
                </Link>
              </Reveal>
            ))}
          </ul>
          <DemoNotice className="mt-6">Projects are demonstration case studies illustrating possible uses.</DemoNotice>
        </section>
      )}

      {/* Related */}
      {related.length > 0 && (
        <section className="border-t border-ink/10 bg-marble py-20 lg:py-24" aria-labelledby="related-heading">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <Eyebrow>Kindred stones</Eyebrow>
                <h2 id="related-heading" className="display-md mt-4">
                  You may also consider
                </h2>
              </div>
              <ButtonLink to={`/products?material=${product.material}`} variant="text" className="text-xs">
                More {materialNames[product.material].toLowerCase()}
              </ButtonLink>
            </div>
            <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <li key={p.slug}>
                  <ProductCard product={p} closeup sizes="(min-width: 1024px) 25vw, 50vw" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="container-x flex flex-col items-start justify-between gap-6 py-16 sm:flex-row sm:items-center">
        <p className="font-serif text-3xl">
          Need the full technical sheet?
          <span className="block text-base text-graphite">Generated from the selected finish ({finishBySlug[finish].name}) and thickness ({thickness} mm).</span>
        </p>
        <Button variant="outline" onClick={onDownload} disabled={downloading} icon={downloading ? <Spinner /> : <FileText size={15} />}>
          {downloading ? 'Preparing…' : 'Specification PDF'}
        </Button>
      </section>
    </article>
  )
}
