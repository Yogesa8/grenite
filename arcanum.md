# ARCANUM SPACE — Complete Premium Aerospace Website Redesign

## 1. Role and objective

Act as an award-winning creative frontend developer, senior UI/UX designer, aerospace brand strategist, 3D web experience developer and motion designer.

Completely redesign the existing Arcanum Space website:

https://arcanumspace.com/

Build a visually exceptional, production-quality, responsive and fully functional frontend experience for an aerospace engineering and drone technology company.

The website should communicate:

- Advanced engineering
- Aerospace innovation
- Precision manufacturing
- Research and development
- Product quality
- Professional expertise
- Responsible drone technology
- Real-world industrial applications

The website must feel like a premium international aerospace technology brand rather than a generic drone catalogue or corporate template.

Combine cinematic product presentation, technical engineering aesthetics, interactive 3D visualisation, blueprint illustrations and advanced scroll-based storytelling.

The homepage must be the strongest part of the website.

Aim for the visual quality of an award-winning creative website while maintaining excellent usability and performance.

## 2. Existing website and source code audit

Before implementing the redesign, inspect the existing website and available source code.

Review:

- Existing page routes
- Navigation structure
- Drone product data
- Product detail pages
- Company information
- Existing photographs
- Product images
- Existing 3D models
- Field gallery
- Company logo
- Contact information
- Career application functionality
- Existing forms
- Existing API integrations
- Mobile responsiveness
- SEO metadata

Use the existing project as the source of truth for verified company information.

Preserve genuine company branding, approved public-facing product information and legitimate business integrations.

Do not invent specifications, certifications, achievements, clients, product capabilities or partnerships.

Where existing specifications conflict, flag them for company verification instead of selecting arbitrary values.

Do not expand sensitive tactical capabilities into interactive targeting, deployment, weapon configuration or operational simulation tools. Keep public-facing visual experiences focused on engineering, general product appearance and civilian applications.

If working within the existing repository:

- Preserve working backend integrations.
- Preserve existing business logic.
- Preserve compatible API contracts.
- Preserve existing public URLs where possible.
- Do not delete genuine company assets.
- Do not break working enquiry or application functionality.
- Do not make destructive database changes.
- Keep a record of major changes.

If no existing source code is available, build a standalone React frontend with a configurable service layer.

## 3. Technology stack

Use:

- React
- Vite
- TypeScript with strict typing
- Tailwind CSS
- React Router DOM
- GSAP
- GSAP ScrollTrigger
- Motion / Framer Motion
- Lenis smooth scrolling
- Three.js
- React Three Fiber
- React Three Drei
- Lucide React
- React Hook Form
- Zod
- Embla Carousel or Swiper
- Custom SVG illustrations
- Vitest
- Playwright

Use additional libraries only when genuinely necessary.

Avoid loading multiple animation libraries to perform the same animation.

Use GSAP for complex scroll-driven experiences and Motion for component-level transitions and micro-interactions.

Lazy-load Three.js and 3D components to reduce initial page load.

## 4. Core design language

Design style:

**Cinematic Aerospace × Hand-Drawn Engineering Blueprint × Premium Industrial Editorial**

Combine:

- Real drone photography
- Technical blueprint illustrations
- Hand-drawn engineering sketches
- CAD-inspired product outlines
- Subtle technical grids
- Fine measurement-style decorative lines
- Aerospace typography
- Graphite backgrounds
- Metallic surface textures
- High-contrast imagery
- Industrial editorial compositions
- Large product typography
- Minimal technical labels
- Asymmetric layouts
- Generous negative space

Hand-drawn elements must resemble an aerospace engineer's design notebook rather than cartoon illustrations.

Use them selectively for:

- Product silhouettes
- Concept sketches
- Engineering annotations
- Product image frames
- Decorative arrows
- Section transitions
- Research storytelling
- Background technical patterns

Illustrative blueprints should remain conceptual and non-operational, not detailed manufacturing or tactical configuration diagrams.

Avoid:

- Generic SaaS cards
- Generic military dashboard interfaces
- Excessive HUD elements
- Fake live telemetry
- Excessive glowing borders
- Neon cyberpunk styling
- Repetitive card layouts
- Overused glassmorphism
- Unnecessary animated counters
- Random particles
- Excessive gradients
- Cartoon graphics
- Unnecessary technical jargon

The website should look sophisticated, powerful, modern and engineered.

## 5. Colour system

Create a reusable design token system using CSS variables.

Primary colours:

- Deep black: #080B0E
- Aerospace dark: #111820
- Graphite: #26323B
- Titanium grey: #89969F
- Off-white: #F0F2F4
- Signal orange: #FF7133
- Blueprint blue: #76B9D0

Use signal orange selectively for calls to action, active navigation and important interactive elements.

Use blueprint blue for decorative engineering illustrations.

Use light engineering-paper sections to create contrast with dark cinematic sections.

Maintain accessible text contrast.

Do not use orange or blue glow effects everywhere.

## 6. Typography system

Recommended typography:

- Large display headings: Space Grotesk or similar premium geometric font
- Body text: Manrope or Inter
- Technical labels: IBM Plex Mono or JetBrains Mono
- Handwritten engineering annotations: Caveat, used sparingly

Create strong typography hierarchy.

Use:

- Oversized cinematic headlines
- Compact technical labels
- Large section numbers
- Editorial typography compositions
- Uppercase navigational accents
- Generous line spacing

Use responsive fluid typography with CSS clamp.

Do not use tiny technical text that becomes unreadable on mobile.

## 7. Header and navigation

Build a premium responsive navigation system.

Desktop navigation:

**Home**

**Drone Fleet — Mega Menu**

- Explore All Products
- Training Platforms
- Industrial UAVs
- Approved Product Collections
- Product Comparison
- Interactive Showroom

Use existing approved product categories and product data where available.

**Solutions — Mega Menu**

- Survey and Mapping
- Industrial Inspection
- Agriculture
- Infrastructure Monitoring
- Disaster Assessment
- Search and Rescue
- Training and Education

**Technology — Dropdown**

- Engineering Philosophy
- Research and Development
- Product Design
- Quality and Testing
- Interactive Showroom

**Gallery — Dropdown**

- Product Photography
- Research Laboratory
- Field Operations
- Training Gallery
- Videos

**Company — Dropdown**

- About Us
- Careers
- Contact Us
- FAQs

Right-side actions:

- Search
- Explore Fleet
- Request Consultation

Header functionality:

- Sticky header
- Transparent hero overlay
- Solid background after scrolling
- Smooth mega menu transitions
- Product preview imagery
- Animated active-link indicator
- Outside-click dismissal
- Escape key dismissal
- Keyboard navigation
- Responsive mobile menu
- Expandable mobile submenus
- Active route highlighting

All navigation elements must work.

Do not use placeholder links.

## 8. Homepage structure

Create the homepage as a cinematic journey through the Arcanum Space brand.

Each section should have a distinct visual composition and animation style.

Avoid building the homepage as a repetitive stack of identical sections.

### Section 01 — Cinematic hero

Build a full-screen hero section.

Suggested headline:

"Engineered Beyond
the Ordinary."

Alternative supporting heading:

"Precision in Every Perspective."

Supporting text:

"Discover advanced aerial platforms, intelligent engineering and technology designed for real-world challenges."

Primary CTA: Explore Drone Fleet

Secondary CTA: Discover Our Technology

Hero visual:

- Large high-resolution drone product image or approved 3D product model
- Dark cinematic studio environment
- Technical blueprint outlines
- Subtle background grid
- Oversized background typography
- Minimal engineering annotations
- Atmospheric lighting
- Small scroll indicator

Hero entrance sequence:

1. Reveal the background.
2. Draw conceptual technical outlines.
3. Reveal the main drone silhouette.
4. Transition the outline into realistic product imagery.
5. Animate headline typography line by line.
6. Reveal supporting text and CTAs.
7. Add subtle mouse-based depth on supported desktop devices.

Allow users to interact immediately.

Do not introduce a long loading screen.

Do not display fake operational telemetry.

### Section 02 — Signature Experience 01: Blueprint to Reality

Create a visually exceptional scroll-driven product transformation.

The section should demonstrate the evolution from an engineering concept to a finished aerial platform.

Visual stages:

- Hand-drawn concept sketch
- Conceptual engineering outline
- Wireframe-inspired illustration
- Realistic finished product
- Premium product photography

Use approved imagery or visual models.

Implementation:

- GSAP ScrollTrigger
- Scroll-synchronised SVG path drawing
- Image masking
- Layered opacity transitions
- Smooth scale changes
- Scroll-driven typography
- Controlled parallax
- Pinned presentation where appropriate

Ensure the concept and finished product share a consistent visual composition.

On desktop, use a pinned visual storytelling sequence.

On mobile, use a simplified vertical transformation without scroll trapping.

Keep this experience conceptual and decorative.

Do not expose sensitive internal systems or provide detailed construction instructions.

### Section 03 — Explore the drone fleet

Create a visually immersive product showcase using existing approved Arcanum Space product data.

Use original product names, imagery and suitable verified public-facing descriptions.

Create an editorial product layout featuring:

- Large product photography
- Product name
- Product category
- Short description
- General civilian application
- View Details
- View in Showroom
- Add to Comparison

Instead of generic small cards, showcase selected products using large cinematic presentations.

Include:

- Horizontal product carousel
- Desktop drag support
- Mobile swipe support
- Previous and next controls
- Product pagination indicators
- Hover image transitions

Clicking a product must navigate to its actual product page.

Provide a View All Products CTA.

### Section 04 — Signature Experience 02: Interactive 360° Drone Showroom

Create an interactive product showroom.

Use Three.js and React Three Fiber when genuine approved 3D models are available.

Features:

- Product rotation
- Zoom in and out
- Reset camera view
- Automatic turntable rotation toggle
- Full-screen viewing
- Product selection
- Different viewing angles
- Product information panel
- Enquiry button

Environment options:

- Dark studio
- Light engineering studio
- Neutral background

Use tasteful studio lighting and realistic material presentation.

Product inspection must focus on external appearance.

Do not introduce sensitive technical configurations or operational simulations.

If no genuine 3D models are available:

- Use existing multi-angle product photographs.
- Build an interactive image-based viewer.
- Clearly distinguish image-based viewing from actual 3D.
- Do not fabricate a product model and present it as an accurate company asset.

Lazy-load the interactive viewer.

Ensure touch controls and keyboard-accessible alternatives are available.

### Section 05 — Signature Experience 03: Immersive Application Explorer

Create an interactive section showing real-world civilian UAV applications.

Applications:

- Agriculture
- Survey and Mapping
- Industrial Inspection
- Infrastructure Monitoring
- Disaster Assessment
- Search and Rescue
- Training and Education

Design:

- Large cinematic background imagery
- Application navigation panel
- Animated section labels
- Relevant product imagery
- Editorial application description
- Learn More CTA

When users select an application:

- Change the background photograph.
- Update the heading.
- Update the description.
- Update supporting imagery.
- Display relevant approved products where appropriate.
- Update the active application indicator.

Use smooth image crossfades, mask transitions and subtle parallax.

Allow keyboard navigation and mobile swipe or tab selection.

This feature must be an educational application showcase, not an operational mission simulator.

Each application must link to a dedicated solution page.

### Section 06 — Engineering philosophy

Create a light engineering-paper-inspired section.

Headline:

"Precision is not an accident."

Combine:

- Hand-drawn conceptual illustrations
- Research photographs
- Large editorial typography
- Engineering notebook annotations
- Fine blueprint lines
- Company philosophy

Cover:

- Research-led development
- Design thinking
- Product reliability
- Quality assurance
- Continuous improvement
- Responsible innovation

Animate illustrations using SVG stroke drawing.

Reveal photography through controlled image masks.

Avoid generic corporate icon cards.

### Section 07 — Signature Experience 04: Engineering Journey

Create a horizontal scroll-based storytelling section.

The journey should cover:

1. Research and discovery
2. Concept development
3. Product design
4. Prototyping
5. Quality evaluation
6. Customer training and support

Use each stage as a large editorial composition featuring:

- Real company photography where available
- Conceptual engineering drawings
- Stage number
- Title
- Short description
- Animated connecting line

As the visitor scrolls vertically, the desktop section progresses horizontally.

Include:

- Scroll progress indicator
- Animated stage numbers
- Progressive image reveals
- Hand-drawn connecting path
- Subtle typography transitions

On mobile, convert the experience into a vertical timeline.

Keep the presentation high-level and brand-oriented.

Do not present it as a detailed technical manufacturing tutorial.

### Section 08 — Technology and innovation

Create a premium technology section showcasing verified company strengths.

Possible categories:

- Aerospace research
- Product design
- Imaging technologies
- Industrial applications
- Quality engineering
- User training
- Technical support

Use large visual panels rather than identical small cards.

Provide individual technology information overlays or dedicated detail pages.

Do not make unsupported technological claims.

### Section 09 — Signature Experience 05: Cinematic Field Archive

Completely redesign the existing field operations gallery.

Create an immersive photographic archive.

Use existing approved company images from:

- Product demonstrations
- Research facilities
- Engineering workshops
- Training programmes
- Industrial applications
- Civilian field projects

Desktop experience:

- Oversized horizontal image track
- Vertical-scroll-driven movement
- Image masks
- Subtle image parallax
- Animated image captions
- Section progress indicator
- Editorial image numbering

Gallery functionality:

- Drag to browse
- Previous and next controls
- Full-screen lightbox
- Zoom where supported
- Image captions
- Gallery category filters
- Keyboard navigation
- Mobile swipe support

Include a View Complete Gallery CTA.

Do not invent field operations or project outcomes.

### Section 10 — Performance and quality

Create a clean, premium section presenting approved company performance information.

Use:

- Oversized numbers when verified
- Technical typography
- Subtle number reveal animations
- Fine separator lines
- Supporting explanations

Only display validated metrics.

Avoid fake counters, invented achievements or inconsistent product specifications.

If verified company-wide metrics are unavailable, use qualitative engineering principles instead.

### Section 11 — Research and training

Create a section highlighting:

- Research and development
- Engineering workspace
- Training opportunities
- Professional learning
- Career development
- Technical support

Use real company imagery where available.

Create appropriate links to the technology and careers pages.

### Section 12 — Frequently asked questions

Build a functional FAQ accordion.

Use existing relevant FAQs and improve their presentation.

Include topics such as:

- Available product categories
- Industrial applications
- Product demonstrations
- Training availability
- Product enquiries
- Technical support
- After-sales assistance

Functional requirements:

- Expand and collapse
- Smooth height animation
- Keyboard accessibility
- Clear expanded states
- Search or category filtering if necessary

Ensure answers are accurate and approved.

### Section 13 — Final call to action

Create a powerful cinematic closing section.

Suggested headline:

"The Next Perspective
Starts Here."

Supporting text:

"Explore our technology, discuss your requirements and discover new possibilities with Arcanum Space."

Buttons:

- Explore Our Fleet
- Request Consultation
- Contact Our Team

Use oversized typography, a conceptual drone silhouette and a minimal engineering background.

### Section 14 — Footer

Create a premium, spacious footer.

Include:

- Arcanum Space logo
- Company overview
- Drone fleet links
- Solutions links
- Technology links
- Careers
- Contact information
- Social media links
- Privacy Policy
- Terms and Conditions
- Back to Top button

Include a large decorative ARCANUM SPACE wordmark.

Use verified business information.

Hide social or contact links that have not been configured.

## 9. Drone fleet catalogue page

Create a complete product discovery experience.

Features:

- Search input
- Product count
- Category filters
- Application filters
- Sorting
- Grid and list view
- Active filter chips
- Clear All button
- Responsive filter drawer
- Product comparison selection
- Empty states

Use existing approved product data.

Sorting options:

- Featured
- Name A–Z
- Name Z–A
- Latest, when reliable dates are available

Synchronise filters with URL search parameters.

Product cards should include:

- Product image
- Product name
- Category
- Approved description
- View Details
- Add to Comparison
- Request Information

Make all functionality operational.

Do not create misleading inventory or availability indicators.

## 10. Product detail page

Redesign existing individual drone product pages.

Preserve existing compatible product routes.

Design the detail page as a premium product presentation.

Include:

- Large cinematic product hero
- Product name
- Verified public-facing description
- Multi-angle photography
- Interactive image gallery
- Image zoom
- Full-screen image viewer
- Approved 3D model viewer where available
- General product information
- Civilian application descriptions
- Related products
- Product enquiry section

Functional actions:

- View in Showroom
- View Product Images
- Add to Comparison
- Share Product
- Request Product Information
- Request Consultation
- Download approved product brochure, when available

Do not fabricate downloadable manufacturer documentation.

If brochures are unavailable, hide the download action or clearly label the generated summary as informational.

Use scroll-based product image reveals and refined page transitions.

## 11. Product comparison page

Create a functional comparison experience for approved civilian products.

Users should be able to:

- Select up to three eligible products.
- Remove individual selections.
- Clear all selections.
- Compare general product categories.
- Compare approved civilian applications.
- Compare physical appearance and verified public-facing product information.
- Open individual product details.
- Request additional information.

Use responsive comparison tables.

Persist selections in localStorage.

Update the navigation comparison count immediately.

Do not create ranking or optimisation tools for tactical or weapon-related capabilities.

## 12. Solutions pages

Create a dedicated Solutions landing page and individual solution pages.

Solutions:

- Survey and Mapping
- Agriculture
- Industrial Inspection
- Infrastructure Monitoring
- Disaster Assessment
- Search and Rescue
- Training and Education

Each solution page should include:

- Cinematic hero
- Application overview
- General industry challenges
- Responsible technology benefits
- Relevant imagery
- Approved related products
- Related gallery content
- Consultation CTA

Use distinct imagery and typography compositions.

Do not simply duplicate the same page layout and replace the heading.

Keep content educational, accurate and commercially appropriate.

## 13. Technology page

Create a visually distinctive technology and engineering page.

Include:

- Engineering philosophy
- Concept development
- Research and development
- Product design principles
- Quality processes
- User experience
- Training and support
- Innovation roadmap, only if supplied by the company

Use:

- Decorative technical illustrations
- Blueprint backgrounds
- Animated SVG paths
- Concept sketches
- Large photography
- Scroll-triggered storytelling

Do not reveal sensitive technical design information.

## 14. Dedicated interactive showroom page

Create a full-page showroom experience.

Layout:

- Large central product viewer
- Product selection rail
- Viewing angle controls
- Product name
- Approved information panel
- Background environment controls
- Full-screen option
- Reset button
- Request Information CTA

The viewer should support:

- Mouse interaction
- Touch interaction
- Zoom
- Rotation
- Automatic rotation toggle
- Keyboard-accessible controls

Use authentic company-approved models or image-based fallback.

Show a loading indicator while assets load.

Handle unsupported WebGL gracefully.

Do not load multiple heavy 3D models simultaneously.

## 15. Gallery page

Create an advanced editorial gallery.

Categories:

- All
- Product Photography
- Engineering
- Research Laboratory
- Training
- Civilian Field Applications
- Videos

Features:

- Masonry or editorial image layout
- Category filtering
- Animated filtering transitions
- Image lightbox
- Video playback for existing approved videos
- Image captions
- Previous and next navigation
- Keyboard support
- Touch gestures
- Lazy loading

Reuse genuine company photography wherever possible.

Avoid generic unrelated stock images.

## 16. About Us page

Create a premium corporate storytelling page.

Include:

- Company introduction
- Vision
- Mission
- Engineering philosophy
- Research focus
- Innovation
- Product development approach
- Company values
- Responsible technology
- Team information where provided
- Facilities where verified

Use hand-drawn illustrations and cinematic photography.

Do not invent founders, employee counts, company history, awards or certifications.

## 17. Careers page

Preserve and redesign the existing careers functionality.

Create a premium recruitment experience.

Include:

- Careers hero
- Company culture
- Research and engineering opportunities
- Learning and development
- Available positions, if supplied
- General application form

Possible career categories:

- Software Engineering
- Aerospace Engineering
- Mechanical Engineering
- Electronics Engineering
- Product Design
- Operations
- Quality Assurance
- Training and Support

Do not represent these categories as actual vacancies unless verified.

Career application fields:

- Full Name
- Email
- Phone
- Location
- Interested Role
- Experience
- Portfolio or LinkedIn URL, optional
- Short introduction
- Resume upload
- Consent checkbox

Implement:

- Required field validation
- File type validation
- File size validation
- Upload progress if supported by the backend
- Submission loading state
- Error handling
- Accessible success state

Preserve an existing genuine application API if available.

If no backend exists, clearly identify the form as a frontend demonstration.

Do not store resumes or sensitive applicant details in localStorage.

Do not claim that an application was received unless confirmed by the backend.

## 18. Contact and consultation page

Build a professional contact and enquiry experience.

Fields:

- Full Name
- Email Address
- Phone Number
- Organisation
- City
- Interested Product
- Application Category
- Request Type
- Message
- Consent checkbox

Request types:

- General Enquiry
- Product Information
- Product Demonstration
- Industrial Consultation
- Training Information
- Technical Support
- Business Partnership

Features:

- Inline validation
- Loading states
- Duplicate submission prevention
- Error feedback
- Genuine backend success feedback
- Automatic product selection when opened from a product page

Use existing verified contact details.

Include functional phone, email and WhatsApp links only if configured.

Use a map only when the verified business address is available.

Preserve existing working API integrations.

If no backend is available, provide a clearly labelled demo submission flow without claiming real message delivery.

## 19. Global search experience

Create a functional full-screen search overlay.

Users should be able to search:

- Products
- Solutions
- Technology pages
- Gallery categories
- Company information
- FAQs
- Careers

Features:

- Live search
- Grouped results
- Search result highlighting
- Recent search history
- Keyboard navigation
- Escape key dismissal
- Empty states

Every result must navigate to a working page.

Avoid unnecessary external search services.

## 20. Advanced animation system

Animation is one of the most important requirements.

Create a deliberate, reusable motion system.

### A. Blueprint drawing animations

Use SVG stroke-dasharray and stroke-dashoffset to progressively reveal:

- Drone silhouettes
- Concept illustrations
- Engineering annotations
- Decorative outlines
- Connecting lines
- Technical grids

### B. Scroll-synchronised product reveals

Use:

- GSAP ScrollTrigger
- Image clipping
- Mask transitions
- Layered opacity
- Controlled scaling
- Smooth parallax

Product transformations must be directly linked to scroll progress.

### C. Horizontal storytelling

Implement horizontal scroll experiences for:

- Engineering Journey
- Selected product showcases
- Cinematic Field Archive

Provide progress indicators.

Do not introduce scroll trapping.

### D. Typography animations

Include:

- Line-by-line text reveals
- Masked text animations
- Staggered word reveals
- Large background typography movement
- Animated section numbers

Do not animate every paragraph.

### E. Micro-interactions

Include:

- Button hover transitions
- Magnetic CTA effects on supported desktop devices
- Animated navigation underline
- Product image hover movement
- Smooth dropdown transitions
- Active tab animations
- Search overlay transitions
- Comparison selection feedback
- Filter chips
- Refined image lightbox transitions

### F. Page transitions

Create subtle transitions between pages.

Requirements:

- Preserve correct browser history.
- Restore scroll position appropriately.
- Scroll to the top on relevant new navigation.
- Do not block interaction.
- Do not show unnecessary loading overlays.

### G. Performance and accessibility

- Respect prefers-reduced-motion.
- Provide static alternatives to heavy animations.
- Disable expensive effects on low-powered devices.
- Clean up GSAP timelines on unmount.
- Correctly integrate Lenis and ScrollTrigger.
- Avoid duplicate animation loops.
- Prefer transform and opacity animations.
- Avoid unnecessary layout recalculations.
- Preserve natural scrolling.
- Maintain keyboard navigation.

Animations must improve storytelling rather than distract users.

## 21. Visual asset requirements

Existing company photography should be prioritised.

Audit existing assets for:

- Resolution
- Relevance
- Transparency
- Aspect ratio
- Product accuracy
- Loading performance
- Duplicate images

Required asset types:

- Transparent drone product images
- Multi-angle product photographs
- Product studio photography
- Conceptual engineering sketches
- Research laboratory photographs
- Training photographs
- Industrial application imagery
- Approved company videos
- Approved 3D models

Create custom decorative SVG assets for:

- Abstract drone silhouettes
- Engineering grid patterns
- Conceptual blueprint illustrations
- Hand-drawn arrows
- Section paths
- Technical decorative labels

If suitable company imagery is unavailable, use appropriately licensed illustrative assets and clearly distinguish them from genuine company photographs.

Do not present generated or stock imagery as evidence of actual company products, facilities or operations.

Use:

- WebP
- AVIF where supported
- Responsive image sources
- Lazy loading
- Meaningful alternative text
- Image fallback states

Do not leave broken images.

## 22. Responsive design

Support all major screen sizes:

- 320px
- 375px
- 390px
- 768px
- 1024px
- 1280px
- 1440px
- 1920px
- Ultrawide desktop screens

Mobile requirements:

- Responsive header
- Touch-friendly interactions
- Expandable navigation
- Mobile filter drawers
- Swipeable galleries
- Optimised product viewers
- Readable typography
- Simplified scroll effects
- Appropriate image sizes
- No horizontal overflow
- Accessible forms

Do not simply scale down the desktop design.

Create intentional mobile-specific compositions.

## 23. Route structure

Implement the following routes or equivalent existing compatible routes:

- /
- /products
- /drone/:slug
- /compare
- /showroom
- /solutions
- /solutions/:slug
- /technology
- /gallery
- /about
- /careers
- /contact
- /faq
- /privacy-policy
- /terms

Preserve existing indexed URLs where practical.

If a URL changes, provide the appropriate redirect strategy.

Create a custom aerospace-themed 404 page.

Include a functional Return to Home button.

Support direct URL access and nested route refreshes.

## 24. Frontend architecture

Use a clean, scalable project structure:

- src/assets
- src/components/layout
- src/components/ui
- src/components/animations
- src/components/products
- src/components/showroom
- src/components/three
- src/components/gallery
- src/components/solutions
- src/components/forms
- src/pages
- src/hooks
- src/context
- src/data
- src/services
- src/config
- src/types
- src/utils
- src/styles

Create reusable components such as:

- Header
- MegaMenu
- MobileNavigation
- Footer
- CinematicHero
- BlueprintReveal
- AnimatedHeading
- ScrollProgress
- ProductCard
- ProductCarousel
- ProductImageViewer
- ProductShowroom
- ApplicationExplorer
- EngineeringTimeline
- FieldArchive
- GalleryLightbox
- SearchOverlay
- ComparisonDrawer
- EnquiryModal
- CareerApplicationForm
- FAQAccordion
- LoadingState
- EmptyState
- ErrorBoundary

Use strict TypeScript typing.

Keep content and business data separate from visual components.

Maintain central configuration for:

- Company information
- Logo
- Contact information
- Social media links
- Available routes
- API endpoints
- Feature flags
- Animation preferences

## 25. Backend compatibility

The primary scope is frontend redesign.

If a working backend already exists:

- Reuse existing endpoints.
- Preserve API request and response contracts.
- Preserve form integrations.
- Handle real success and error responses.
- Do not replace working APIs with mock responses.

If no backend is available:

- Use a clearly separated service layer.
- Provide typed interfaces.
- Use demonstration data.
- Clearly label simulated submissions.
- Document future backend integration points.

Do not hardcode private API keys or secrets into the frontend.

Use environment variables for configuration.

Do not expose sensitive information in client-side code.

## 26. Accessibility and SEO

Target WCAG 2.2 AA accessibility principles.

Implement:

- Semantic HTML
- Correct heading hierarchy
- Accessible navigation
- Visible focus states
- Accessible dialogs
- Focus trapping
- Focus restoration
- Keyboard controls
- Descriptive image alt text
- Accessible form labels
- Reduced motion support
- Sufficient colour contrast

SEO requirements:

- Unique page titles
- Meta descriptions
- Canonical URLs
- Open Graph metadata
- Social sharing images
- Sitemap
- Robots configuration
- Breadcrumb navigation
- Appropriate structured data using verified information
- Preservation of existing valuable URLs

Do not create misleading metadata or business claims.

## 27. Performance optimisation

Despite the cinematic animations, the website must remain fast.

Implement:

- Route-based code splitting
- Lazy-loaded animation-heavy sections
- Lazy-loaded 3D experiences
- Responsive images
- Optimised textures
- Compressed assets
- Efficient font loading
- Minimal unnecessary dependencies
- Efficient React rendering
- WebGL resource cleanup
- GSAP cleanup
- Reserved image dimensions
- Image loading placeholders
- Static fallbacks for unsupported devices

Target:

- Lighthouse accessibility: 90+
- Lighthouse SEO: 90+
- Lighthouse best practices: 90+
- Strong real-world performance
- Smooth animation on supported devices
- Minimal layout shifts

Do not claim target scores have been achieved unless they have actually been measured.

## 28. Functional testing

Use Vitest and Playwright.

Write and execute tests covering:

- Desktop navigation
- Mobile navigation
- Dropdown menus
- Existing route compatibility
- All new routes
- Product search
- Product filters
- Product sorting
- Product detail pages
- Product image viewer
- Showroom controls
- Image-viewer fallback
- Product comparison
- Application explorer
- Gallery filters
- Gallery lightbox
- Career form validation
- Resume file validation
- Contact form validation
- Enquiry preselection
- Search overlay
- Browser back and forward navigation
- Direct URL refreshing
- Responsive layouts
- Reduced-motion mode
- Broken images
- Broken links
- Console errors

Verify all five signature experiences.

Test animation behaviour with mouse, touch and keyboard interactions.

Fix discovered issues and re-run the tests.

Do not fabricate test results.

## 29. Mandatory signature experiences checklist

The following five experiences are mandatory and must be implemented, not merely described.

1. Blueprint to Reality — scroll-driven conceptual engineering sketch to finished drone product reveal.

2. Interactive 360° Drone Showroom — genuine approved 3D model viewer or clearly labelled multi-angle image fallback.

3. Immersive Application Explorer — interactive civilian application selection with cinematic content transitions.

4. Engineering Journey — horizontal scroll-driven brand storytelling from research to customer support.

5. Cinematic Field Archive — immersive horizontal gallery with scroll animation, drag navigation and full-screen viewing.

Each experience must:

- Be responsive.
- Work on mobile.
- Respect reduced-motion preferences.
- Have usable controls.
- Handle missing assets gracefully.
- Be integrated into the overall brand design.
- Be tested.

These features should define the visual identity of the redesigned website.

## 30. Non-negotiable implementation rules

- Build the actual working frontend.
- Do not only produce wireframes.
- Do not stop after designing the homepage.
- Do not create non-functional buttons.
- Do not leave placeholder navigation links.
- Do not use Lorem Ipsum.
- Do not remove genuine business information unnecessarily.
- Do not break existing integrations.
- Do not fabricate product capabilities.
- Do not invent company achievements.
- Do not create fake form success responses.
- Do not use fake live data.
- Do not overuse visual effects.
- Do not compromise mobile usability.
- Do not sacrifice functionality for animation.
- Do not introduce detailed tactical or weapon-related interactive tools.
- Maintain consistent branding throughout the website.

Every major visual decision should reinforce aerospace innovation, precision, engineering and professional credibility.

## 31. Implementation workflow

Follow this sequence:

Phase 1: Audit existing website and repository.

Phase 2: Identify reusable content, imagery, routes and integrations.

Phase 3: Establish the design system and reusable layout.

Phase 4: Implement the cinematic homepage.

Phase 5: Implement all five signature experiences.

Phase 6: Redesign remaining pages.

Phase 7: Connect existing legitimate frontend and backend functionality.

Phase 8: Implement responsive and accessible alternatives.

Phase 9: Optimise performance.

Phase 10: Execute automated tests and fix issues.

Phase 11: Verify the production build.

Do not stop after delivering a plan.

Complete the implementation.

## 32. Final deliverables

Provide:

1. Complete redesigned React frontend.
2. TypeScript source code.
3. Tailwind CSS design system.
4. All website pages.
5. All five signature interactive experiences.
6. Scroll-based animation system.
7. Responsive navigation and mega menus.
8. Product catalogue and product detail pages.
9. Interactive showroom.
10. Gallery and solutions pages.
11. Careers and contact functionality.
12. Reusable components.
13. Preserved legitimate backend integrations where available.
14. Asset source documentation.
15. Automated tests.
16. Actual executed test results.
17. Production build verification.
18. README.
19. Summary of changes.
20. List of missing assets, unverified content and remaining backend requirements.

The project must run using:

npm install

npm run dev

The production build must succeed using:

npm run build

Provide clear instructions for deployment.

Final objective:

Transform Arcanum Space into a premium, cinematic, engineering-focused aerospace website that feels original, technically sophisticated and visually memorable.

The result should combine authentic product imagery, conceptual engineering blueprints, interactive product experiences, cinematic scroll storytelling and genuinely functional frontend interactions.

Start the actual implementation now.