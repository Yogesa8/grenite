import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowUpRight, Download } from 'lucide-react'
import type { Slab } from '../types'
import { getSlab, slabBySlug, slabsForProduct } from '../data/slabs'
import { productBySlug } from '../data/products'
import { collectionBySlug, finishBySlug, materialNames, slabStatusLabels } from '../data/taxonomy'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useEnquiry } from '../context/EnquiryContext'
import { useToast } from '../context/ToastContext'
import { Breadcrumbs, breadcrumbJsonLd } from '../components/ui/Breadcrumbs'
import { Badge, DemoNotice, Eyebrow, SectionHeading, Spinner } from '../components/ui/Misc'
import { Button, ButtonLink } from '../components/ui/Button'
import { ShortlistButton } from '../components/ui/ShortlistButton'
import { RevealText } from '../components/animations/RevealText'
import { Reveal } from '../components/animations/Reveal'
import { BookmatchPreview } from '../components/slabs/BookmatchPreview'
import { SlabCard, slabEnquiryItem, statusTone } from '../components/slabs/SlabCard'
import { SlabExplorer } from '../components/slabs/SlabExplorer'
import { SlabExplorerDialog } from '../components/slabs/SlabExplorerDialog'
import { downloadBlob, formatDate, formatDimensions, slabArea } from '../utils/format'
import NotFoundPage from './NotFoundPage'

export default function SlabDetailPage() {
  const { slug } = useParams()
  const slab = getSlab(slug)
  const product = slab ? productBySlug.get(slab.productSlug) : undefined
  const { openEnquiry } = useEnquiry()
  const { notify } = useToast()
  const [explore, setExplore] = useState<Slab | null>(null)
  const [downloading, setDownloading] = useState(false)

  useDocumentMeta({
    title: slab && product ? `Slab ${slab.id} — ${product.name}` : 'Slab not found',
    description:
      slab && product
        ? `${product.name} slab ${slab.id}: ${formatDimensions(slab.lengthMm, slab.heightMm)}, ${slab.thicknessMm}mm, ${finishBySlug[slab.finish].name.toLowerCase()} finish. Demonstration inventory.`
        : 'This slab could not be found.',
    image: slab?.imageSmall,
    jsonLd:
      slab && product
        ? breadcrumbJsonLd([
            { label: 'Slabs', to: '/slabs' },
            { label: slab.id, to: `/slabs/${slab.slug}` },
          ])
        : undefined,
  })

  if (!slab || !product) return <NotFoundPage />

  const partner = slab.pairSlug ? slabBySlug.get(slab.pairSlug) : undefined
  const siblings = slabsForProduct(product.slug).filter((s) => s.slug !== slab.slug)
  const enquire = () =>
    openEnquiry({
      requestType: 'slab',
      items: [slabEnquiryItem(slab)],
      material: materialNames[product.material],
      finish: finishBySlug[slab.finish].name,
    })

  const download = async () => {
    setDownloading(true)
    try {
      const { buildSlabSpec } = await import('../utils/spec')
      const bytes = await buildSlabSpec(slab, product)
      downloadBlob(bytes as BlobPart, `${slab.id}-specification-demo.pdf`, 'application/pdf')
      notify('Slab specification downloaded (demonstration data)')
    } catch {
      notify('Sorry — the specification could not be generated.', {
        tone: 'info',
      })
    } finally {
      setDownloading(false)
    }
  }

  const specs: [string, string][] = [
    ['Slab ID', slab.id],
    ['Lot', slab.lot],
    ['Stone', product.name],
    ['Material', materialNames[product.material]],
    ['Dimensions', formatDimensions(slab.lengthMm, slab.heightMm)],
    ['Area', `≈ ${slabArea(slab).toFixed(2)} m²`],
    ['Thickness', `${slab.thicknessMm} mm`],
    ['Finish', finishBySlug[slab.finish].name],
    ['Collection', collectionBySlug[slab.collection].name],
    ['Status', slabStatusLabels[slab.status]],
    [slab.status === 'incoming' ? 'Expected' : 'Arrived', formatDate(slab.arrivedOn)],
    ['Bookmatched', partner ? `Yes — pairs with ${partner.id}` : 'No'],
  ]

  return (
    <>
      <section className="bg-grid border-b border-ink/10 pt-[calc(var(--header-h)+2rem)] lg:pt-[calc(var(--header-h)+3rem)]">
        <div className="container-x pb-16">
          <Breadcrumbs items={[{ label: 'Slabs', to: '/slabs' }, { label: slab.id }]} />
          <div className="mt-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <div>
              <p className="font-mono text-sm tracking-wider text-terracotta-ink">{slab.id}</p>
              <RevealText as="h1" lines={[product.name]} trigger="mount" className="display-md mt-2" />
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge tone={statusTone(slab.status)}>{slabStatusLabels[slab.status]}</Badge>
                {slab.bookmatched && <Badge tone="dark">Bookmatched</Badge>}
                <Badge>{collectionBySlug[slab.collection].name}</Badge>
              </div>
            </div>
            <div className="max-w-sm">
              <Eyebrow>Interactive slab explorer</Eyebrow>
              <p className="mt-2 text-sm text-graphite">
                The complete slab at its true proportion. Hover to magnify, zoom up to 6× to study the veining and texture, then preview it bookmatched or as a four-way layout.
              </p>
            </div>
          </div>
          <Reveal variant="mask-center" className="mt-10">
            <SlabExplorer slab={slab} product={product} partner={partner} maxHeight="64vh" />
          </Reveal>
          <p className="hand mt-4 -rotate-1 text-xl text-terracotta-ink" aria-hidden>
            {product.veining.toLowerCase()}
          </p>
        </div>
      </section>

      <section className="container-x py-16 lg:py-20" aria-labelledby="slab-spec">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <h2 id="slab-spec" className="eyebrow">
              Slab specification
            </h2>
            <dl className="mt-5 grid border-t border-ink/10 text-sm sm:grid-cols-2 sm:gap-x-10">
              {specs.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3 border-b border-ink/10 py-2.5">
                  <dt className="text-graphite">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="lg:col-span-5">
            <div className="grid gap-3">
              <Button onClick={enquire} size="lg">
                Request slab enquiry
              </Button>
              <ShortlistButton variant="full" kind="slab" slug={slab.slug} name={`Slab ${slab.id}`} finish={slab.finish} thicknessMm={slab.thicknessMm} />
              <Button variant="ghost" onClick={download} disabled={downloading} icon={downloading ? <Spinner /> : <Download size={15} />}>
                Download slab specification
              </Button>
            </div>
            <DemoNotice className="mt-6">Demonstration inventory — not connected to a live stock system. Dimensions and status are illustrative; confirm before reserving.</DemoNotice>
            <Link to={`/products/${product.slug}`} className="group mt-6 flex items-center justify-between border border-ink/15 p-3 hover:border-ink">
              <span className="flex items-center gap-3">
                <img src={product.images.closeupSmall} alt="" className="h-12 w-12 object-cover" />
                <span>
                  <span className="eyebrow block !text-[0.6rem]">Product</span>
                  <span className="font-serif text-xl">{product.name}</span>
                </span>
              </span>
              <ArrowUpRight size={18} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {partner && (
        <section className="container-x py-20 lg:py-24" aria-labelledby="pair">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <Eyebrow>Bookmatched pair</Eyebrow>
              <h2 id="pair" className="display-md mt-4">
                Mirrored across the seam
              </h2>
              <p className="lead mt-5">
                {slab.id} and {partner.id} were cut consecutively from the same block. Opened like a book, their veins meet in a symmetrical composition.
              </p>
              <ButtonLink to={`/slabs/${partner.slug}`} variant="outline" className="mt-6">
                View partner {partner.id}
              </ButtonLink>
            </div>
            <Reveal variant="mask-center" className="pt-8 lg:col-span-8">
              <BookmatchPreview a={slab} b={partner} />
            </Reveal>
          </div>
        </section>
      )}

      {siblings.length > 0 && (
        <section className="border-t border-ink/10 bg-limestone/35 py-20 lg:py-24" aria-labelledby="siblings">
          <div className="container-x">
            <SectionHeading id="siblings" eyebrow="Same stone" title={`Other ${product.name} slabs`} />
            <div className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
              {siblings.map((s) => (
                <SlabCard key={s.slug} slab={s} onExplore={() => setExplore(s)} />
              ))}
            </div>
          </div>
        </section>
      )}

      <SlabExplorerDialog target={explore ? { slab: explore } : null} onClose={() => setExplore(null)} />
    </>
  )
}
