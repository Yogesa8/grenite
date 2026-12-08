import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Braces, Columns3, FileSpreadsheet, Link2, Printer, Trash2, X } from 'lucide-react'
import type { FinishSlug, Product, ShortlistItem, Slab } from '../types'
import { productBySlug } from '../data/products'
import { slabBySlug } from '../data/slabs'
import { finishBySlug, materialNames, slabStatusLabels, availabilityLabels } from '../data/taxonomy'
import { siteConfig } from '../config/site'
import { useShortlist, MAX_COMPARE } from '../context/ShortlistContext'
import { useEnquiry } from '../context/EnquiryContext'
import { useToast } from '../context/ToastContext'
import { useMotion } from '../context/MotionContext'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { PageHeader } from '../components/ui/PageHeader'
import { breadcrumbJsonLd } from '../components/ui/Breadcrumbs'
import { Button, ButtonLink } from '../components/ui/Button'
import { Dialog } from '../components/ui/Dialog'
import { DemoNotice } from '../components/ui/Misc'
import { Img } from '../components/ui/Img'
import { EmptyResults } from '../components/products/EmptyResults'
import { useShortlistAsItems } from '../components/forms/EnquiryForm'
import { cn, downloadBlob, formatDate, formatDimensions, pluralize, shareLink } from '../utils/format'

type Row = { item: ShortlistItem; product: Product; slab?: Slab }

function toRows(items: ShortlistItem[]): Row[] {
  return items
    .map((item): Row | null => {
      if (item.kind === 'product') {
        const product = productBySlug.get(item.slug)
        return product ? { item, product } : null
      }
      const slab = slabBySlug.get(item.slug)
      const product = slab && productBySlug.get(slab.productSlug)
      return slab && product ? { item, product, slab } : null
    })
    .filter((r): r is Row => r !== null)
}

const csvCell = (v: string | number | undefined) => `"${String(v ?? '').replace(/"/g, '""')}"`

export default function ShortlistPage() {
  const { items, remove, clear, update, compare, toggleCompare, importItems } = useShortlist()
  const { openEnquiry } = useEnquiry()
  const { notify } = useToast()
  const { reducedMotion } = useMotion()
  const enquiryItems = useShortlistAsItems()
  const [params, setParams] = useSearchParams()
  const [confirmClear, setConfirmClear] = useState(false)
  const imported = useRef(false)
  const rows = useMemo(() => toRows(items), [items])
  const productRows = rows.filter((r) => !r.slab)
  const slabRows = rows.filter((r) => r.slab)

  useDocumentMeta({
    title: 'Your shortlist',
    description: 'Review saved stones and slabs, compare up to three products and request a combined quotation.',
    jsonLd: breadcrumbJsonLd([{ label: 'Shortlist', to: '/shortlist' }]),
  })

  // Import a shared selection: /shortlist?items=product:calacatta-gold,slab:ts-cg-2417-a
  useEffect(() => {
    const raw = params.get('items')
    if (!raw || imported.current) return
    imported.current = true
    const incoming = raw
      .split(',')
      .map((s) => s.trim().split(':'))
      .filter(([kind, slug]) => (kind === 'product' || kind === 'slab') && slug)
      .map(([kind, slug]) => ({ kind: kind as 'product' | 'slab', slug }))
    const added = importItems(incoming)
    notify(added ? `${pluralize(added, 'shared item')} added to your shortlist` : 'Everything in that shared shortlist is already saved here.', { tone: added ? 'success' : 'info' })
    const next = new URLSearchParams(params)
    next.delete('items')
    setParams(next, { replace: true })
  }, [params, setParams, importItems, notify])

  const shareUrl = `${window.location.origin}/shortlist?items=${rows.map((r) => `${r.item.kind}:${r.item.slug}`).join(',')}`

  const exportCsv = () => {
    const header = ['Type', 'Reference', 'Name', 'Material', 'Finish', 'Thickness (mm)', 'Dimensions (mm)', 'Status', 'Link']
    const lines = rows.map((r) =>
      r.slab
        ? ['Slab', r.slab.id, r.product.name, materialNames[r.product.material], finishBySlug[r.slab.finish].name, r.slab.thicknessMm, `${r.slab.lengthMm} x ${r.slab.heightMm}`, slabStatusLabels[r.slab.status], `${siteConfig.brand.siteUrl}/slabs/${r.slab.slug}`]
        : ['Product', r.product.slug, r.product.name, materialNames[r.product.material], r.item.finish ? finishBySlug[r.item.finish].name : '', r.item.thicknessMm ?? '', '', availabilityLabels[r.product.availability], `${siteConfig.brand.siteUrl}/products/${r.product.slug}`],
    )
    const csv = [header, ...lines].map((l) => l.map(csvCell).join(',')).join('\r\n')
    downloadBlob('﻿' + csv, 'terrastone-shortlist.csv', 'text/csv;charset=utf-8')
    notify('Shortlist exported as CSV')
  }

  const exportJson = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      note: 'Demonstration data — not verified supplier specifications.',
      items: rows.map((r) =>
        r.slab
          ? { type: 'slab', id: r.slab.id, slug: r.slab.slug, stone: r.product.name, material: r.product.material, finish: r.slab.finish, thicknessMm: r.slab.thicknessMm, lengthMm: r.slab.lengthMm, heightMm: r.slab.heightMm, status: r.slab.status, bookmatched: r.slab.bookmatched }
          : { type: 'product', slug: r.product.slug, name: r.product.name, material: r.product.material, finish: r.item.finish ?? null, thicknessMm: r.item.thicknessMm ?? null, origin: r.product.origin },
      ),
    }
    downloadBlob(JSON.stringify(data, null, 2), 'terrastone-shortlist.json', 'application/json')
    notify('Shortlist exported as JSON')
  }

  const onShare = async () => {
    const res = await shareLink({ title: `My ${siteConfig.brand.name} shortlist`, text: `${rows.length} stones and slabs`, url: shareUrl })
    if (res === 'copied') notify('Share link copied — anyone opening it can import this selection')
    else if (res === 'shared') notify('Shortlist shared')
    else notify('Could not share automatically. Try again or use the export options.', { tone: 'info' })
  }

  const requestQuote = () =>
    openEnquiry({
      requestType: 'quote',
      items: enquiryItems,
      message: `Combined quotation for ${pluralize(enquiryItems.length, 'shortlisted item')}.`,
    })

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Shortlist' }]}
        eyebrow="Saved in this browser"
        title={['Your', 'shortlist']}
        italicLine={1}
        intro={rows.length ? `${pluralize(productRows.length, 'stone')} and ${pluralize(slabRows.length, 'slab')} saved. Fine-tune finishes and thicknesses, compare up to three stones, then request one combined quotation.` : 'Save stones and individual slabs as you browse — they stay here, in this browser, until you remove them.'}
        note={rows.length ? 'your pin-board of stones' : undefined}
      />

      {rows.length === 0 ? (
        <section className="container-x py-10">
          <EmptyResults
            title="Your shortlist is empty"
            actions={
              <>
                <ButtonLink to="/products">Browse products</ButtonLink>
                <ButtonLink to="/slabs" variant="outline" icon={false}>
                  View slab inventory
                </ButtonLink>
              </>
            }
          >
            Use the bookmark on any stone or slab to save it here. Your selection is stored only on this device.
          </EmptyResults>
        </section>
      ) : (
        <section className="container-x grid gap-12 py-12 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-8">
            {productRows.length > 0 && (
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-ink/15 pb-3">
                  <h2 className="font-serif text-3xl">Stones</h2>
                  <p className="text-sm text-graphite" aria-live="polite">
                    {compare.length}/{MAX_COMPARE} selected for comparison
                  </p>
                </div>
                <ul>
                  <AnimatePresence initial={false}>
                    {productRows.map(({ item, product: p }) => {
                      const comparing = compare.includes(p.slug)
                      return (
                        <motion.li key={`p-${p.slug}`} layout={!reducedMotion} exit={{ opacity: 0, height: 0 }} className="grid grid-cols-[5.5rem_1fr] gap-4 border-b border-ink/10 py-6 sm:grid-cols-[9rem_1fr_auto] sm:gap-6">
                          <Link to={`/products/${p.slug}`} className="block" tabIndex={-1} aria-hidden>
                            <Img src={p.images.closeupSmall} alt="" tone={p.tone} ratio="1/1" />
                          </Link>
                          <div className="min-w-0">
                            <p className="eyebrow">{materialNames[p.material]}</p>
                            <h3 className="mt-1 font-serif text-2xl leading-tight sm:text-3xl">
                              <Link to={`/products/${p.slug}`} className="link-underline">
                                {p.name}
                              </Link>
                            </h3>
                            <p className="mt-1 text-sm text-graphite">{p.summary}</p>
                            <div className="mt-4 flex flex-wrap gap-4">
                              <label className="text-xs">
                                <span className="eyebrow block">Finish</span>
                                <select
                                  value={item.finish ?? ''}
                                  onChange={(e) => update('product', p.slug, { finish: (e.target.value || undefined) as FinishSlug | undefined })}
                                  className="field !w-auto !py-1.5 text-sm"
                                >
                                  <option value="">Not selected</option>
                                  {p.finishes.map((f) => (
                                    <option key={f} value={f}>
                                      {finishBySlug[f].name}
                                    </option>
                                  ))}
                                </select>
                              </label>
                              <label className="text-xs">
                                <span className="eyebrow block">Thickness</span>
                                <select
                                  value={item.thicknessMm ?? ''}
                                  onChange={(e) => update('product', p.slug, { thicknessMm: e.target.value ? Number(e.target.value) : undefined })}
                                  className="field !w-auto !py-1.5 text-sm"
                                >
                                  <option value="">Not selected</option>
                                  {p.thicknesses.map((t) => (
                                    <option key={t} value={t}>
                                      {t} mm
                                    </option>
                                  ))}
                                </select>
                              </label>
                            </div>
                          </div>
                          <div className="col-span-2 flex items-center justify-between gap-3 sm:col-span-1 sm:flex-col sm:items-end sm:justify-start print:hidden">
                            <label className={cn('inline-flex min-h-10 cursor-pointer items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em]', !comparing && compare.length >= MAX_COMPARE && 'cursor-not-allowed opacity-45')}>
                              <input type="checkbox" checked={comparing} disabled={!comparing && compare.length >= MAX_COMPARE} onChange={() => toggleCompare(p.slug)} className="h-4 w-4 accent-[var(--ink)]" />
                              Compare
                            </label>
                            <button type="button" onClick={() => remove('product', p.slug)} className="inline-flex min-h-10 items-center gap-1.5 text-xs uppercase tracking-[0.12em] text-graphite hover:text-ink" aria-label={`Remove ${p.name} from shortlist`}>
                              <X size={14} aria-hidden /> Remove
                            </button>
                          </div>
                        </motion.li>
                      )
                    })}
                  </AnimatePresence>
                </ul>
              </div>
            )}

            {slabRows.length > 0 && (
              <div className={cn(productRows.length > 0 && 'mt-14')}>
                <h2 className="border-b border-ink/15 pb-3 font-serif text-3xl">Slabs</h2>
                <ul>
                  <AnimatePresence initial={false}>
                    {slabRows.map(({ product: p, slab: s }) => (
                      <motion.li key={`s-${s!.slug}`} layout={!reducedMotion} exit={{ opacity: 0, height: 0 }} className="grid grid-cols-[7.5rem_1fr] gap-4 border-b border-ink/10 py-6 sm:grid-cols-[12rem_1fr_auto] sm:gap-6">
                        <Link to={`/slabs/${s!.slug}`} className="block" tabIndex={-1} aria-hidden>
                          <Img src={s!.imageSmall} alt="" tone={p.tone} ratio={`${s!.lengthMm}/${s!.heightMm}`} />
                        </Link>
                        <div className="min-w-0">
                          <p className="eyebrow">
                            {p.name} · {slabStatusLabels[s!.status]}
                          </p>
                          <h3 className="mt-1 font-serif text-2xl sm:text-3xl">
                            <Link to={`/slabs/${s!.slug}`} className="link-underline">
                              Slab {s!.id}
                            </Link>
                          </h3>
                          <p className="mt-1 text-sm text-graphite">
                            {formatDimensions(s!.lengthMm, s!.heightMm)} · {s!.thicknessMm} mm · {finishBySlug[s!.finish].name}
                            {s!.bookmatched && ' · bookmatched'} · arrived {formatDate(s!.arrivedOn)}
                          </p>
                        </div>
                        <div className="col-span-2 flex justify-end sm:col-span-1 print:hidden">
                          <button type="button" onClick={() => remove('slab', s!.slug)} className="inline-flex min-h-10 items-center gap-1.5 text-xs uppercase tracking-[0.12em] text-graphite hover:text-ink" aria-label={`Remove slab ${s!.id} from shortlist`}>
                            <X size={14} aria-hidden /> Remove
                          </button>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 print:hidden" aria-label="Shortlist actions">
            <div className="sticky top-[calc(var(--header-h)+1.5rem)] border border-ink/15 bg-marble p-6 sm:p-8">
              <p className="hand -rotate-2 text-2xl text-terracotta-ink">{pluralize(rows.length, 'item')} pinned</p>
              <h2 className="mt-2 font-serif text-3xl">Next steps</h2>
              <div className="mt-6 grid gap-3">
                <Button onClick={requestQuote} className="w-full">
                  Request combined quotation
                </Button>
                <ButtonLink to="/compare" variant="outline" className="w-full" icon={<Columns3 size={15} />}>
                  {compare.length ? `Compare selected (${compare.length})` : 'Open comparison'}
                </ButtonLink>
              </div>
              <ul className="mt-6 divide-y divide-ink/10 border-y border-ink/10 text-sm">
                <li>
                  <button type="button" onClick={onShare} className="flex min-h-12 w-full items-center gap-3 hover:text-terracotta-ink">
                    <Link2 size={16} aria-hidden /> Share selection link
                  </button>
                </li>
                <li>
                  <button type="button" onClick={exportCsv} className="flex min-h-12 w-full items-center gap-3 hover:text-terracotta-ink">
                    <FileSpreadsheet size={16} aria-hidden /> Export as CSV
                  </button>
                </li>
                <li>
                  <button type="button" onClick={exportJson} className="flex min-h-12 w-full items-center gap-3 hover:text-terracotta-ink">
                    <Braces size={16} aria-hidden /> Export as JSON
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => window.print()} className="flex min-h-12 w-full items-center gap-3 hover:text-terracotta-ink">
                    <Printer size={16} aria-hidden /> Print selection
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setConfirmClear(true)} className="flex min-h-12 w-full items-center gap-3 text-[#a2402a] hover:text-[#7d2f1f]">
                    <Trash2 size={16} aria-hidden /> Clear shortlist
                  </button>
                </li>
              </ul>
              <DemoNotice className="mt-5">Saved in this browser only. Specifications are demonstration data.</DemoNotice>
              <Link to="/products" className="link-underline mt-5 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em]">
                Keep browsing <ArrowUpRight size={13} aria-hidden />
              </Link>
            </div>
          </aside>
        </section>
      )}

      <Dialog open={confirmClear} onClose={() => setConfirmClear(false)} title="Clear your shortlist?" description="This removes every saved stone and slab from this browser." closeLabel="Cancel">
        <div className="flex flex-wrap justify-end gap-3 px-5 py-6 sm:px-7">
          <Button variant="outline" onClick={() => setConfirmClear(false)} icon={false}>
            Keep items
          </Button>
          <Button
            onClick={() => {
              clear()
              setConfirmClear(false)
            }}
            icon={<Trash2 size={15} />}
          >
            Clear all
          </Button>
        </div>
      </Dialog>
    </>
  )
}
