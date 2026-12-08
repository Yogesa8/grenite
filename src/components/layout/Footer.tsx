import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUp, Mail, MessageCircle, Phone } from 'lucide-react'
import { footerNav } from '../../data/navigation'
import { hasEmail, hasPhone, hasShowroom, hasWhatsApp, siteConfig } from '../../config/site'
import { subscribe } from '../../services/newsletterService'
import { useMotion } from '../../context/MotionContext'
import { useEnquiry } from '../../context/EnquiryContext'
import { ElevationSketch, LogoMark } from '../illustrations/Sketches'
import { Draw } from '../animations/Draw'
import { Spinner } from '../ui/Misc'

// Plain validation keeps form libraries out of the main bundle (the footer is on every page).
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
function validateEmail(v: string): string | null {
  if (!v.trim()) return 'Please enter your email address'
  if (!EMAIL.test(v.trim())) return 'Please enter a valid email address'
  return null
}

export function Footer() {
  const { lenis } = useMotion()
  const { openEnquiry } = useEnquiry()
  const year = new Date().getFullYear()
  const toTop = () => {
    if (lenis) lenis.scrollTo(0, { duration: 1.4 })
    else window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    document.getElementById('main')?.focus({ preventScroll: true })
  }

  return (
    <footer className="on-dark bg-grid-dark relative overflow-hidden bg-charcoal text-limestone">
      <Draw className="pointer-events-none absolute -right-16 bottom-16 w-[40rem] max-w-none text-sand/20 sm:bottom-20" duration={2.4} stagger={0.03}>
        <ElevationSketch className="w-full" />
      </Draw>
      <div className="container-x relative pt-20 sm:pt-28">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3 text-ivory">
              <LogoMark className="h-10 w-10" />
              <span className="font-serif text-3xl">{siteConfig.brand.name}</span>
            </div>
            <p className="hand mt-3 text-2xl text-sand">{siteConfig.brand.tagline}</p>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-limestone/80">{siteConfig.brand.shortDescription}</p>
            <NewsletterForm />
          </div>
          <FooterColumn title="Products" links={footerNav.products} />
          <FooterColumn title="Materials" links={footerNav.materials} />
          <FooterColumn title="Projects" links={footerNav.projects} />
          <div className="lg:col-span-2">
            <h2 className="eyebrow !text-sand">Contact</h2>
            <ul className="mt-5 space-y-3 text-sm">
              {hasPhone() && (
                <li>
                  <a href={`tel:${siteConfig.contact.phone}`} className="link-underline inline-flex items-center gap-2">
                    <Phone size={14} aria-hidden /> {siteConfig.contact.phoneDisplay || siteConfig.contact.phone}
                  </a>
                </li>
              )}
              {hasEmail() && (
                <li>
                  <a href={`mailto:${siteConfig.contact.email}`} className="link-underline inline-flex items-center gap-2">
                    <Mail size={14} aria-hidden /> {siteConfig.contact.email}
                  </a>
                </li>
              )}
              {hasWhatsApp() && (
                <li>
                  <a href={`https://wa.me/${siteConfig.contact.whatsapp}`} target="_blank" rel="noreferrer" className="link-underline inline-flex items-center gap-2">
                    <MessageCircle size={14} aria-hidden /> WhatsApp
                  </a>
                </li>
              )}
              {hasShowroom() && <li className="text-limestone/80">{siteConfig.contact.showroomAddress.join(', ')}</li>}
              <li>
                <Link to="/contact" className="link-underline">
                  Contact page
                </Link>
              </li>
              <li>
                <button type="button" onClick={() => openEnquiry({ requestType: 'general' })} className="link-underline text-left">
                  Send an enquiry
                </button>
              </li>
            </ul>
            {siteConfig.social.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm" aria-label="Social media">
                {siteConfig.social.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} target="_blank" rel="noreferrer" className="link-underline">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <p className="pointer-events-none mt-20 select-none whitespace-nowrap font-serif text-[clamp(4.5rem,17vw,16.5rem)] leading-[0.8] tracking-[-0.04em] text-limestone/[0.09]" aria-hidden>
          {siteConfig.brand.name}
        </p>

        <div className="flex flex-col gap-4 border-t border-limestone/15 py-7 text-xs text-limestone/70 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {siteConfig.legal.companyName}. Demonstration website — product data, slabs, projects and testimonials are illustrative.
          </p>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <li>
              <Link to="/privacy-policy" className="link-underline">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className="link-underline">
                Terms & Conditions
              </Link>
            </li>
            <li>
              <Link to="/terms#image-credits" className="link-underline">
                Image credits
              </Link>
            </li>
            <li>
              <button type="button" onClick={toTop} className="group inline-flex items-center gap-2 uppercase tracking-[0.16em] text-limestone hover:text-ivory">
                Back to top
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-limestone/40 transition-transform group-hover:-translate-y-1">
                  <ArrowUp size={14} aria-hidden />
                </span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({ title, links }: { title: string; links: { label: string; to: string }[] }) {
  return (
    <div className="lg:col-span-2">
      <h2 className="eyebrow !text-sand">{title}</h2>
      <ul className="mt-5 space-y-2.5 text-sm">
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="link-underline text-limestone/85 hover:text-ivory">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (submitting) return
    const err = validateEmail(email)
    setError(err)
    setMessage(null)
    if (err) return
    setSubmitting(true)
    try {
      const res = await subscribe(email.trim())
      setMessage(res.mode === 'demo' ? 'Saved in this browser only (demonstration) — no newsletter service is connected yet.' : 'Thank you — you are subscribed.')
      setEmail('')
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mt-8 max-w-sm" aria-label="Newsletter subscription">
      <label htmlFor="newsletter-email" className="eyebrow !text-sand">
        Journal — new stones & projects
      </label>
      <div className="mt-3 flex items-end gap-3 border-b border-limestone/40 focus-within:border-sand">
        <input
          id="newsletter-email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby="newsletter-msg"
          className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-ivory outline-none placeholder:text-limestone/45"
        />
        <button type="submit" disabled={submitting} className="mb-1.5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:text-sand">
          {submitting && <Spinner />}
          Subscribe
        </button>
      </div>
      <p id="newsletter-msg" role="status" aria-live="polite" className="mt-2 min-h-[1.25rem] text-xs text-sand">
        {error ?? message ?? ''}
      </p>
    </form>
  )
}
