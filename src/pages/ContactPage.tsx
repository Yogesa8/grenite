import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import type { EnquiryItem, RequestType, StoredEnquiry } from '../types'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { breadcrumbJsonLd, type Crumb } from '../components/ui/Breadcrumbs'
import { PageHeader } from '../components/ui/PageHeader'
import { ButtonAnchor } from '../components/ui/Button'
import { DemoNotice, HandNote } from '../components/ui/Misc'
import { Draw } from '../components/animations/Draw'
import { Reveal } from '../components/animations/Reveal'
import { CompassMark, PencilSketch, SampleTileSketch } from '../components/illustrations/Sketches'
import { EnquiryForm } from '../components/forms/EnquiryForm'
import { DEMO_ENQUIRIES_KEY, readDemoEnquiries } from '../services/enquiryService'
import { getProduct } from '../data/products'
import { requestTypes } from '../data/taxonomy'
import { hasEmail, hasPhone, hasShowroom, hasWhatsApp, siteConfig } from '../config/site'
import { formatDate } from '../utils/format'

const crumbs: Crumb[] = [{ label: 'Contact', to: '/contact' }]
const isRequestType = (v: string | null): v is RequestType => requestTypes.some((r) => r.value === v)

/** Demonstration enquiries live in localStorage; re-read them when this tab or another one saves a new one. */
function useDemoEnquiries() {
  const [list, setList] = useState<StoredEnquiry[]>(() => readDemoEnquiries())
  useEffect(() => {
    const refresh = () => setList(readDemoEnquiries())
    const onStorage = (e: StorageEvent) => e.key === DEMO_ENQUIRIES_KEY && refresh()
    window.addEventListener('storage', onStorage)
    window.addEventListener('focus', refresh)
    // The form saves in this tab without a storage event, so check quietly while the page is open.
    const t = window.setInterval(() => {
      const next = readDemoEnquiries()
      setList((prev) => (next.length !== prev.length || next[0]?.reference !== prev[0]?.reference ? next : prev))
    }, 1500)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('focus', refresh)
      window.clearInterval(t)
    }
  }, [])
  const clear = () => {
    localStorage.removeItem(DEMO_ENQUIRIES_KEY)
    setList([])
  }
  return { list, clear }
}

export default function ContactPage() {
  useDocumentMeta({
    title: 'Contact — enquiries, samples and quotes',
    description: 'Ask about a stone, request samples or a quotation, enquire about a slab or book a project consultation.',
    jsonLd: breadcrumbJsonLd(crumbs),
  })
  const [params] = useSearchParams()
  const typeParam = params.get('type')
  const productParam = params.get('product')
  const prefill = useMemo(() => {
    const product = getProduct(productParam ?? undefined)
    const items: EnquiryItem[] = product ? [{ kind: 'product', slug: product.slug, name: product.name }] : []
    return { requestType: isRequestType(typeParam) ? typeParam : product ? ('quote' as const) : undefined, items }
  }, [typeParam, productParam])
  const { list, clear } = useDemoEnquiries()
  const direct = hasPhone() || hasEmail() || hasWhatsApp()
  const c = siteConfig.contact

  return (
    <>
      <PageHeader
        crumbs={crumbs}
        eyebrow="Contact"
        title={['Let’s talk', 'about stone.']}
        italicLine={1}
        intro="Questions about a material, a slab you have seen or a project on the drawing board — send it over. Plans, sketches and photographs are welcome."
      />

      {/* The drawing desk: a sheet with the form, instruments around it. */}
      <section className="bg-grid relative overflow-hidden py-14 lg:py-20" aria-label="Enquiry form">
        <Draw className="pointer-events-none absolute -left-10 top-24 hidden w-56 text-ink/25 xl:block">
          <CompassMark className="h-auto w-full" />
        </Draw>
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="relative lg:col-span-7">
            <div className="relative border border-ink/15 bg-marble p-5 shadow-[0_30px_60px_-40px_rgba(40,40,36,0.45)] sm:p-8 lg:-rotate-[0.4deg] lg:p-10">
              <span className="pointer-events-none absolute -top-3 left-10 h-6 w-20 rotate-[-4deg] bg-sand/50" aria-hidden />
              <span className="pointer-events-none absolute -top-3 right-12 h-6 w-16 rotate-[5deg] bg-sand/40" aria-hidden />
              <div className="lg:rotate-[0.4deg]">
                <p className="eyebrow">Enquiry sheet</p>
                <h2 className="mt-3 font-serif text-3xl text-ink sm:text-4xl">Tell us about your project</h2>
                {siteConfig.demoMode && (
                  <DemoNotice className="mt-4">
                    Demonstration mode: submitting this form saves your enquiry in this browser only. Nothing is sent to anyone, and the company will not receive it.
                  </DemoNotice>
                )}
                <div className="mt-8">
                  <EnquiryForm key={`${typeParam}-${productParam}`} prefill={prefill} />
                </div>
              </div>
            </div>
          </div>

          <aside className="relative lg:col-span-5" aria-label="Other ways to reach us">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <Reveal>
                <p className="eyebrow">Direct lines</p>
                {direct ? (
                  <div className="mt-5 flex flex-col items-start gap-3">
                    {hasPhone() && (
                      <ButtonAnchor href={`tel:${c.phone}`} variant="outline" icon={<Phone size={15} strokeWidth={1.6} />}>
                        Call {c.phoneDisplay || c.phone}
                      </ButtonAnchor>
                    )}
                    {hasWhatsApp() && (
                      <ButtonAnchor href={`https://wa.me/${c.whatsapp}`} target="_blank" rel="noreferrer" variant="outline" icon={<MessageCircle size={15} strokeWidth={1.6} />}>
                        WhatsApp
                      </ButtonAnchor>
                    )}
                    {hasEmail() && (
                      <ButtonAnchor href={`mailto:${c.email}`} variant="outline" icon={<Mail size={15} strokeWidth={1.6} />}>
                        {c.email}
                      </ButtonAnchor>
                    )}
                  </div>
                ) : (
                  <p className="mt-4 max-w-md text-sm leading-relaxed text-graphite">
                    Phone, email and WhatsApp details have not been configured for this demonstration website, so the enquiry sheet is the way to reach us. Once the contact details are added, they will
                    appear here.
                  </p>
                )}

                {hasShowroom() && (
                  <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                    <div>
                      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-graphite">
                        <MapPin size={14} aria-hidden /> Showroom
                      </p>
                      <address className="mt-2 not-italic leading-relaxed text-ink">
                        {c.showroomAddress.map((l) => (
                          <span key={l} className="block">
                            {l}
                          </span>
                        ))}
                      </address>
                    </div>
                    {c.openingHours.length > 0 && (
                      <div>
                        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-graphite">
                          <Clock size={14} aria-hidden /> Opening hours
                        </p>
                        <ul className="mt-2 leading-relaxed text-ink">
                          {c.openingHours.map((h) => (
                            <li key={h}>{h}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </Reveal>

              <div className="mt-12 border-t border-ink/15 pt-8">
                <p className="eyebrow">What happens next</p>
                <ol className="mt-5 space-y-5">
                  {[
                    ['We read your brief', 'Including any plans, photographs or stones you have shortlisted.'],
                    ['We suggest materials', 'Stones, finishes and thicknesses that suit the space and the way it will be used.'],
                    ['You see the real thing', 'Samples, or a viewing of the specific slabs for your project.'],
                  ].map(([h, t], i) => (
                    <li key={h} className="flex gap-4">
                      <span className="hand w-8 shrink-0 text-2xl leading-none text-terracotta-ink">{String(i + 1).padStart(2, '0')}</span>
                      <span>
                        <span className="block font-serif text-xl text-ink">{h}</span>
                        <span className="mt-1 block text-sm text-graphite">{t}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="relative mt-12 hidden items-end gap-6 sm:flex" aria-hidden>
                <Draw className="w-32 text-ink/50">
                  <SampleTileSketch className="h-auto w-full" />
                </Draw>
                <Draw className="w-40 text-ink/50" delay={0.3}>
                  <PencilSketch className="h-auto w-full" />
                </Draw>
                <HandNote className="absolute -top-6 right-0" rotate={-5}>
                  sketches welcome
                </HandNote>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="container-x py-14 lg:py-20" aria-labelledby="demo-enquiries">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Saved in this browser</p>
            <h2 id="demo-enquiries" className="display-md mt-3 text-ink">
              Your demonstration enquiries
            </h2>
          </div>
          {list.length > 0 && (
            <button type="button" onClick={clear} className="link-underline text-sm text-graphite hover:text-ink">
              Delete them from this browser
            </button>
          )}
        </div>
        <DemoNotice className="mt-4 max-w-2xl">These enquiries exist only in this browser’s local storage. They were not sent to anyone; clearing your browser data removes them.</DemoNotice>
        {list.length === 0 ? (
          <p className="mt-8 border border-dashed border-ink/20 p-8 text-center font-serif text-xl text-graphite">Nothing saved yet — enquiries you submit here will be listed on this sheet.</p>
        ) : (
          <ul className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-live="polite">
            {list.map((e) => (
              <li key={e.reference} className="border border-ink/15 bg-marble p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono text-xs text-graphite">{e.reference}</span>
                  <span className="text-xs text-graphite">{formatDate(e.createdAt)}</span>
                </div>
                <p className="mt-3 font-serif text-2xl text-ink">{requestTypes.find((r) => r.value === e.requestType)?.label ?? 'Enquiry'}</p>
                <p className="mt-1 text-sm text-graphite">
                  {e.fullName}
                  {e.city ? ` · ${e.city}` : ''}
                </p>
                {e.items.length > 0 && <p className="mt-3 text-sm text-ink">{e.items.map((i) => i.name).join(', ')}</p>}
                {e.message && <p className="mt-3 line-clamp-3 text-sm text-graphite">{e.message}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
