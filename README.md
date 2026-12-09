# TerraStone — Nature, Refined by Design

A production-quality frontend for a premium marble, granite and natural stone company. The art direction is an architect's sketchbook meeting a luxury stone showroom: hand-drafted SVG linework, editorial serif typography, real interior photography and stone imagery rendered per product.

> **Demonstration build.** The brand name, catalogue, slab inventory, projects and testimonials are illustrative. Enquiries and newsletter sign-ups are saved only in the visitor's browser, and the UI says so. See [`docs/INTEGRATION.md`](docs/INTEGRATION.md) for connecting real data and a backend.

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # type-check + production build into dist/
npm run preview      # serve the production build on http://localhost:4173
```

Requires Node.js 20.19+ (developed on Node 26).

## Tests

```bash
npm test             # Vitest unit tests (filters, URL state, search, PDF writer, validation, shortlist, data integrity)
npx playwright install chromium   # once
npm run build && npm run test:e2e # Playwright end-to-end tests against the production build
npm run test:all     # everything
E2E_BASE_URL=http://localhost:5173 npx playwright test   # run e2e against an already-running dev server
```

The e2e suite covers navigation and dropdowns (mouse, keyboard, Escape, outside click), the mobile menu and focus trapping, every route (direct loads, unique titles, broken images, overflow), internal link checking, catalogue search/filters/sorting/URL persistence and back/forward, product and slab detail pages, specification PDF downloads, shortlist persistence and comparison, material comparison, colours, project filters and lightbox, the scroll-scrubbed Sketch-to-Space slider, the pinned Quarry-to-Masterpiece journey, the colour explorer, the Slab Explorer (zoom, keyboard, bookmatch and 4-way modes), the Material Studio (rooms, surfaces, compare, PNG export, save, quote), enquiry validation and demo submission, and `prefers-reduced-motion`. Each test fails on any browser console error.

## Tech stack

React 19 · TypeScript (strict) · Vite 8 · Tailwind CSS 4 · React Router 7 (data router, route-level code splitting, scroll restoration) · GSAP + ScrollTrigger · Motion (Framer Motion) · Lenis · Embla Carousel · React Hook Form + Zod · Lucide icons · Fontsource (self-hosted Cormorant Garamond, Manrope, Caveat).

## Project structure

```
src/
  components/
    animations/     Draw (SVG pencil drawing), RevealText, Reveal (mask/rise/tilt…), Parallax, Magnetic, PageTransition
    illustrations/  Hand-drafted SVG vocabulary: logo, room perspective, arrows, dimension lines, process vignettes
    layout/         Header + mega menus, MobileNav, SearchOverlay, Footer, Layout, RouteError
    ui/             Button, Img/Photo/StoneImg, Dialog, Lightbox, BeforeAfter, Breadcrumbs, PageHeader, ShortlistButton…
    home/ products/ materials/ slabs/ projects/ visualizer/ forms/
  pages/            One lazily-loaded file per route
  context/          Motion (Lenis + ScrollTrigger), Shortlist (localStorage), Enquiry modal, Toasts
  data/             Products (37), slabs (26), materials (8), projects (14), taxonomy, navigation, content, photos
  services/         API client, enquiry + newsletter services (demo / live)
  utils/            Catalogue filtering & URL state, search index, PDF writer, spec sheets, formatting
  config/site.ts    Brand, contact details, social links, legal — one place to configure
  types/            Product, Material, Slab, Project, Colour, SurfaceFinish, Enquiry, ShortlistItem, VisualizerSelection…
scripts/
  stones/           Procedural stone renderer (noise / Voronoi / banding shaders + per-stone recipes)
  process-photos.mjs  Licensed photos → responsive WebP + manifest + pencil-sketch derivative
tests/e2e/          Playwright specs
docs/               INTEGRATION.md, IMAGE-SOURCES.md
```

## Routes

`/` · `/products` · `/products/:slug` · `/materials` · `/materials/:slug` · `/materials/compare` · `/slabs` · `/slabs/:slug` · `/colours` · `/projects` · `/projects/:slug` · `/visualizer` · `/shortlist` · `/compare` · `/about` · `/contact` · `/privacy-policy` · `/terms` · `*` (hand-drawn 404)

Catalogue, slab, colour, project and visualizer state lives in URL search parameters (e.g. `/products?material=marble&colour=white&finish=honed&sort=name-asc`), so views can be shared, bookmarked and navigated with back/forward.

## Images

- **Photography**: 31 licensed photographs (Pexels License / Unsplash License), stored locally as responsive WebP (640/1280/1920). Credits are in [`docs/IMAGE-SOURCES.md`](docs/IMAGE-SOURCES.md) and on `/terms#image-credits`.
- **Stone textures**: every product slab, close-up and inventory slab is rendered by `npm run assets:stones` from seeded recipes, so each product has accurate, consistent imagery with no licensing risk. Bookmatched partners are true mirror images.
- To regenerate: `npm run assets:stones -- --force` and `npm run assets:photos -- --force`.
- **Replacing or enhancing any image**: [docs/IMAGE-PROMPTS.md](docs/IMAGE-PROMPTS.md) lists every image by site section, with a preview, the exact replacement file name, the target size, and a *create* prompt and an *enhance* prompt for AI image tools. Drop new files into `assets-src/replace/{photos,stones,slabs,other}/`, then run `npm run images:apply`. Responsive WebP sizes, backups and credits are handled for you, and supplied images are never overwritten by the generators. Edit prompts in `scripts/image-prompts.data.mjs` and rebuild the doc with `npm run docs:image-prompts`.

## Deployment

The build output in `dist/` is a static single-page app. Configure every unknown path to serve `index.html` so deep links and refreshes on nested routes work:

- **Netlify**: `public/_redirects` is included (`/* /index.html 200`).
- **Vercel**: `vercel.json` is included (rewrites + long-term caching for hashed assets).
- **Nginx**: `location / { try_files $uri /index.html; }`
- **Apache**: `FallbackResource /index.html`
- **Static hosts without rewrites** (e.g. GitHub Pages): copy `dist/index.html` to `dist/404.html` after building.

Set `brand.siteUrl` in `src/config/site.ts` to the production domain for canonical and Open Graph URLs.

## Accessibility & performance notes

- Semantic landmarks, skip link, visible focus styles, labelled controls, ARIA dialogs with focus trap and restoration, a keyboard-operable mega menu, combobox search, slider and carousels.
- `prefers-reduced-motion` disables Lenis, GSAP reveals, parallax and autoplay, and shows final states.
- Smooth scrolling and cursor effects only run on fine-pointer devices.
- Route-level code splitting, separate vendor chunks, lazy-loaded search index and enquiry form, self-hosted fonts, reserved image dimensions, lazy images with tone placeholders and failure fallbacks.
