import { useId, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, CheckCircle2, Plus, X } from 'lucide-react'
import type { CustomerType, EnquiryItem, RequestType } from '../../types'
import { customerTypes, finishes, finishBySlug, projectTypes, requestTypes } from '../../data/taxonomy'
import { materials } from '../../data/materials'
import { products } from '../../data/products'
import { enquiryService, type SubmissionResult } from '../../services/enquiryService'
import type { EnquiryPrefill } from '../../context/EnquiryContext'
import { useShortlist } from '../../context/ShortlistContext'
import { productBySlug } from '../../data/products'
import { slabBySlug } from '../../data/slabs'
import { Button } from '../ui/Button'
import { Spinner } from '../ui/Misc'
import { cn } from '../../utils/format'
import { enquirySchema, type EnquiryFormValues } from './enquirySchema'

interface EnquiryFormProps {
  prefill?: EnquiryPrefill
  onDone?: () => void
  /** Compact layout for the modal */
  compact?: boolean
}

const submitLabels: Record<RequestType, string> = {
  general: 'Send enquiry',
  quote: 'Request quote',
  sample: 'Request sample',
  slab: 'Send slab enquiry',
  consultation: 'Request consultation',
}

export function itemLabel(i: EnquiryItem) {
  const extras = [i.finish && finishBySlug[i.finish]?.name, i.thicknessMm && `${i.thicknessMm}mm`].filter(Boolean).join(', ')
  return extras ? `${i.name} (${extras})` : i.name
}

/** Turns shortlist entries into enquiry items. */
export function useShortlistAsItems(): EnquiryItem[] {
  const { items } = useShortlist()
  return items
    .map((i): EnquiryItem | null => {
      if (i.kind === 'product') {
        const p = productBySlug.get(i.slug)
        return p ? { kind: 'product', slug: p.slug, name: p.name, finish: i.finish, thicknessMm: i.thicknessMm } : null
      }
      const s = slabBySlug.get(i.slug)
      const p = s && productBySlug.get(s.productSlug)
      return s && p ? { kind: 'slab', slug: s.slug, name: `Slab ${s.id} — ${p.name}`, finish: s.finish, thicknessMm: s.thicknessMm } : null
    })
    .filter((x): x is EnquiryItem => x !== null)
}

export function EnquiryForm({ prefill = {}, onDone, compact }: EnquiryFormProps) {
  const uid = useId()
  const shortlistItems = useShortlistAsItems()
  const [items, setItems] = useState<EnquiryItem[]>(prefill.items ?? [])
  const [result, setResult] = useState<SubmissionResult | null>(null)
  const [failure, setFailure] = useState<string | null>(null)
  const inFlight = useRef(false)
  const [addSlug, setAddSlug] = useState('')

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquirySchema),
    mode: 'onTouched',
    defaultValues: {
      requestType: prefill.requestType ?? 'general',
      fullName: '',
      email: '',
      phone: '',
      company: '',
      city: '',
      customerType: '' as CustomerType,
      projectType: prefill.projectType ?? '',
      material: prefill.material ?? '',
      quantity: prefill.quantity ?? '',
      finish: prefill.finish ?? '',
      message: prefill.message ?? '',
      consent: false as unknown as true,
    },
  })

  const requestType = watch('requestType') as RequestType
  const intro = requestTypes.find((r) => r.value === requestType)?.intro

  const onSubmit = handleSubmit(async (values) => {
    if (inFlight.current) return // duplicate-submission guard
    inFlight.current = true
    setFailure(null)
    try {
      const res = await enquiryService.submit({
        requestType: values.requestType,
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        company: values.company || undefined,
        city: values.city,
        customerType: values.customerType,
        projectType: values.projectType,
        material: values.material,
        items,
        quantity: values.quantity,
        finish: values.finish,
        message: values.message,
        consent: true,
      })
      setResult(res)
    } catch (e) {
      setFailure(e instanceof Error ? e.message : 'Something went wrong and your enquiry was not submitted. Please try again.')
    } finally {
      inFlight.current = false
    }
  })

  if (result) {
    return (
      <div className="px-1 py-6 text-center" role="status" aria-live="polite">
        <CheckCircle2 className="mx-auto text-olive-ink" size={40} strokeWidth={1.3} aria-hidden />
        {result.mode === 'demo' ? (
          <>
            <h3 className="mt-4 font-serif text-3xl">Saved as a demonstration enquiry</h3>
            <p className="mx-auto mt-3 max-w-md text-sm text-ink/80">
              This website is running in demonstration mode. Your enquiry was saved <strong>only in this browser</strong> — no email was sent and it has <strong>not</strong> reached the company.
            </p>
            <p className="mt-4 font-mono text-sm">Reference: {result.reference}</p>
          </>
        ) : (
          <>
            <h3 className="mt-4 font-serif text-3xl">Thank you — we have received your enquiry</h3>
            {result.reference && <p className="mt-4 font-mono text-sm">Reference: {result.reference}</p>}
          </>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {onDone && (
            <Button variant="outline" onClick={onDone} icon={false}>
              Close
            </Button>
          )}
          <Button
            variant="solid"
            icon={false}
            onClick={() => {
              setResult(null)
            }}
          >
            New enquiry
          </Button>
        </div>
      </div>
    )
  }

  const addable = [...shortlistItems.filter((s) => !items.some((i) => i.kind === s.kind && i.slug === s.slug))]

  return (
    <form onSubmit={onSubmit} noValidate aria-busy={isSubmitting} className="space-y-7">
      <fieldset>
        <legend className="eyebrow">Request type</legend>
        <div className="mt-3 flex flex-wrap gap-2" role="radiogroup">
          {requestTypes.map((r) => (
            <label key={r.value} className={cn('chip cursor-pointer has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-terracotta-ink', requestType === r.value && '!border-ink !bg-ink !text-ivory')}>
              <input type="radio" value={r.value} className="sr-only" {...register('requestType')} />
              {r.label}
            </label>
          ))}
        </div>
        {intro && <p className="mt-3 text-sm text-graphite">{intro}</p>}
      </fieldset>

      <div className={cn('grid gap-x-8 gap-y-6', !compact && 'md:grid-cols-2')}>
        <Field id={`${uid}-name`} label="Full name" error={errors.fullName?.message} required>
          <input id={`${uid}-name`} className="field" autoComplete="name" {...aria(errors.fullName, `${uid}-name`)} {...register('fullName')} />
        </Field>
        <Field id={`${uid}-email`} label="Email address" error={errors.email?.message} required>
          <input id={`${uid}-email`} type="email" className="field" autoComplete="email" {...aria(errors.email, `${uid}-email`)} {...register('email')} />
        </Field>
        <Field id={`${uid}-phone`} label="Phone number" error={errors.phone?.message} required>
          <input id={`${uid}-phone`} type="tel" className="field" autoComplete="tel" placeholder="+44 20 0000 0000" {...aria(errors.phone, `${uid}-phone`)} {...register('phone')} />
        </Field>
        <Field id={`${uid}-company`} label="Company name" hint="Optional">
          <input id={`${uid}-company`} className="field" autoComplete="organization" {...register('company')} />
        </Field>
        <Field id={`${uid}-city`} label="City" error={errors.city?.message} required>
          <input id={`${uid}-city`} className="field" autoComplete="address-level2" {...aria(errors.city, `${uid}-city`)} {...register('city')} />
        </Field>
        <Field id={`${uid}-ctype`} label="I am a…" error={errors.customerType?.message} required>
          <select id={`${uid}-ctype`} className="field" {...aria(errors.customerType, `${uid}-ctype`)} {...register('customerType')}>
            <option value="">Select customer type</option>
            {customerTypes.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
        <Field id={`${uid}-ptype`} label="Project type" error={errors.projectType?.message} required>
          <select id={`${uid}-ptype`} className="field" {...aria(errors.projectType, `${uid}-ptype`)} {...register('projectType')}>
            <option value="">Select project type</option>
            {projectTypes.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </Field>
        <Field id={`${uid}-material`} label="Material of interest">
          <select id={`${uid}-material`} className="field" {...register('material')}>
            <option value="">Not sure yet</option>
            {materials.map((m) => (
              <option key={m.slug} value={m.name}>
                {m.name}
              </option>
            ))}
          </select>
        </Field>
        <Field id={`${uid}-qty`} label="Approximate quantity" hint="e.g. 12 m², 2 slabs or 4 samples">
          <input id={`${uid}-qty`} className="field" {...register('quantity')} />
        </Field>
        <Field id={`${uid}-finish`} label="Preferred finish">
          <select id={`${uid}-finish`} className="field" {...register('finish')}>
            <option value="">No preference</option>
            {finishes.map((f) => (
              <option key={f.slug} value={f.name}>
                {f.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <fieldset>
        <legend className="eyebrow">Selected products</legend>
        {items.length ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {items.map((i) => (
              <li key={`${i.kind}-${i.slug}`} className="chip !pr-1">
                {itemLabel(i)}
                <button type="button" className="inline-flex h-7 w-7 items-center justify-center rounded-full hover:bg-ink/10" onClick={() => setItems(items.filter((x) => x !== i))} aria-label={`Remove ${i.name}`}>
                  <X size={13} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-graphite">No stones attached yet.</p>
        )}
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label htmlFor={`${uid}-add`} className="sr-only">
            Add a stone to this enquiry
          </label>
          <select id={`${uid}-add`} value={addSlug} onChange={(e) => setAddSlug(e.target.value)} className="field max-w-xs !py-2 text-sm">
            <option value="">Add a stone…</option>
            {addable.length > 0 && (
              <optgroup label="From your shortlist">
                {addable.map((s) => (
                  <option key={`s-${s.kind}-${s.slug}`} value={`${s.kind}:${s.slug}`}>
                    {s.name}
                  </option>
                ))}
              </optgroup>
            )}
            <optgroup label="Catalogue">
              {products
                .filter((p) => !items.some((i) => i.kind === 'product' && i.slug === p.slug))
                .map((p) => (
                  <option key={p.slug} value={`product:${p.slug}`}>
                    {p.name}
                  </option>
                ))}
            </optgroup>
          </select>
          <button
            type="button"
            disabled={!addSlug}
            onClick={() => {
              const [kind, slug] = addSlug.split(':') as ['product' | 'slab', string]
              const fromShortlist = shortlistItems.find((s) => s.kind === kind && s.slug === slug)
              const p = productBySlug.get(slug)
              const item = fromShortlist ?? (p ? { kind: 'product' as const, slug, name: p.name } : null)
              if (item) setItems([...items, item])
              setAddSlug('')
            }}
            className="inline-flex h-10 items-center gap-1.5 border border-ink/40 px-3 text-xs font-semibold uppercase tracking-[0.14em] disabled:opacity-40"
          >
            <Plus size={14} aria-hidden /> Add
          </button>
        </div>
      </fieldset>

      <Field id={`${uid}-msg`} label="Message" error={errors.message?.message}>
        <textarea id={`${uid}-msg`} rows={4} className="field resize-y" placeholder="Tell us about your space, timeline or drawings…" {...aria(errors.message, `${uid}-msg`)} {...register('message')} />
      </Field>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[var(--ink)]" {...aria(errors.consent, `${uid}-consent`)} {...register('consent')} />
          <span>
            I agree to be contacted about this enquiry and have read the{' '}
            <Link to="/privacy-policy" className="underline underline-offset-2" target="_blank">
              Privacy Policy
            </Link>
            . <span className="text-terracotta-ink">*</span>
          </span>
        </label>
        {errors.consent && (
          <p id={`${uid}-consent-error`} className="mt-1.5 flex items-center gap-1.5 text-sm text-[#a2402a]">
            <AlertCircle size={14} aria-hidden /> {errors.consent.message}
          </p>
        )}
      </div>

      {failure && (
        <div role="alert" className="flex items-start gap-2 border border-[#a2402a]/40 bg-[#f7e8e2] p-3 text-sm text-[#7d2f1f]">
          <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden />
          <span>{failure}</span>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-graphite">
          <span className="text-terracotta-ink">*</span> Required. Demonstration mode: submissions are stored only in this browser.
        </p>
        <Button type="submit" size="lg" disabled={isSubmitting} icon={isSubmitting ? <Spinner /> : undefined}>
          {isSubmitting ? 'Submitting…' : submitLabels[requestType]}
        </Button>
      </div>
      {Object.keys(errors).length > 0 && (
        <p role="alert" className="sr-only">
          The form has {Object.keys(errors).length} errors. Please review the highlighted fields.
        </p>
      )}
    </form>
  )
}

function aria(error: unknown, id: string) {
  return { 'aria-invalid': error ? ('true' as const) : ('false' as const), 'aria-describedby': error ? `${id}-error` : undefined }
}

function Field({ id, label, error, hint, required, children }: { id: string; label: string; error?: string; hint?: string; required?: boolean; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between gap-2 text-[0.8rem] font-semibold text-ink">
        <span>
          {label}
          {required && <span className="text-terracotta-ink"> *</span>}
        </span>
        {hint && <span className="text-xs font-normal text-graphite">{hint}</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-sm text-[#a2402a]">
          <AlertCircle size={14} aria-hidden /> {error}
        </p>
      )}
    </div>
  )
}
