# Connecting real company data & a backend

This frontend ships in **demonstration mode**. Everything below marks where real information or services plug in. None of it needs UI changes.

## 1. Brand, contact details & social links: `src/config/site.ts`

| Key | Purpose | Behaviour when empty |
|---|---|---|
| `brand.name`, `brand.tagline`, `brand.shortDescription` | Logo wordmark, titles, footer, PDF headers | — |
| `brand.siteUrl` | Canonical URLs, Open Graph, JSON-LD | Uses `https://www.example.com` |
| `contact.phone` / `phoneDisplay` | `tel:` buttons (contact page, footer) | Phone actions hidden |
| `contact.email` | `mailto:` buttons | Email actions hidden |
| `contact.whatsapp` | `https://wa.me/<number>` button | WhatsApp hidden |
| `contact.showroomAddress`, `openingHours` | Contact page & footer | Sections hidden |
| `social` | Footer social links (`{ label, href }[]`) | Not rendered |
| `legal.companyName`, `lastUpdated` | Footer copyright, legal pages | — |

The demonstration notices on forms switch off automatically when `VITE_ENQUIRY_API_URL` is set (`siteConfig.demoMode`).

## 2. Enquiries, quotes & samples: `src/services/enquiryService.ts`

All forms (contact page, the global enquiry modal, product, slab, shortlist and visualizer actions) call one `EnquiryService` interface:

```ts
interface EnquiryService {
  submit(enquiry: Enquiry, signal?: AbortSignal): Promise<SubmissionResult>
}
```

- **Demo (default):** `demoEnquiryService` stores enquiries in `localStorage` (`terrastone:demo-enquiries`). The UI states that nothing was sent.
- **Live:** set `VITE_ENQUIRY_API_URL` in `.env`. The form then POSTs the `Enquiry` JSON (see `src/types/index.ts`) to that URL and expects `200` with `{ "reference": "…" }` (or `{ "id": "…" }`). Non-2xx responses with `{ "message": "…" }` are shown to the user as a failure.
- To use a different transport (CRM SDK, form service), implement `EnquiryService` and export it as `enquiryService`.

Example payload:

```json
{
  "requestType": "quote",
  "fullName": "…", "email": "…", "phone": "…", "company": "…", "city": "…",
  "customerType": "architect", "projectType": "Kitchen", "material": "Marble",
  "items": [{ "kind": "product", "slug": "calacatta-gold", "name": "Calacatta Gold", "finish": "honed", "thicknessMm": 30 }],
  "quantity": "2 slabs", "finish": "Honed", "message": "…", "consent": true
}
```

The server must validate everything again. Client-side validation (`src/components/forms/enquirySchema.ts`) is for usability only. Add spam protection (rate limiting, a CAPTCHA or a honeypot) on the backend.

## 3. Newsletter: `src/services/newsletterService.ts`

Set `VITE_NEWSLETTER_API_URL`. It receives `POST { "email": "…" }`. Without it, sign-ups are kept in `localStorage` and labelled as a demonstration.

## 4. Catalogue, slabs, projects: `src/data/*`

The UI only consumes the typed shapes in `src/types/index.ts`:

| File | Replace with |
|---|---|
| `products.ts` | PIM / CMS product feed (`Product[]`) |
| `slabs.ts` | Live slab inventory (`Slab[]`): ID, dimensions, thickness, finish, status, bookmatch pair |
| `projects.ts` | Real case studies (`Project[]`) |
| `materials.ts` | Reviewed material guidance (keep the wording qualified) |
| `content.ts` | Testimonials (**currently samples, clearly labelled**), about chapters, process copy |
| `taxonomy.ts` | Finishes, colours, applications, request types |

To fetch the data at runtime, replace the module exports with loaders (for example React Router `loader`s or a data-fetching hook) that return the same shapes. The pure helpers in `src/utils/catalogue.ts` (filtering, sorting, URL state) and `src/utils/search.ts` can stay as they are, or move to the server for large catalogues.

**Images:** product images are resolved by `stoneImages(slug)` in `products.ts`, slab images by the `image` and `imageSmall` fields. Point them at real photography (CDN URLs work) and remove the procedural assets.

## 5. Specification PDFs: `src/utils/spec.ts`

PDFs are generated in the browser from catalogue data, with a "DEMONSTRATION SPECIFICATION" banner (`DEMO_DISCLAIMER`). Once verified technical data exists, extend `Product` with the verified fields, render them in `buildProductSpec`, and remove or adjust the disclaimer. You can also serve supplier datasheets instead of generating them.

## 6. Analytics & consent

No analytics or cookies are included. If you add them, update `PrivacyPage.tsx` and add a consent mechanism where required.

## 7. Legal pages

`/privacy-policy` and `/terms` contain template text marked for legal review.

## 8. Environment variables

Create `.env` (see `.env.example`):

```
VITE_API_BASE_URL=https://api.example.com
VITE_ENQUIRY_API_URL=https://api.example.com/enquiries
VITE_NEWSLETTER_API_URL=https://api.example.com/newsletter
```
