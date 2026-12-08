// Hand-written generation prompts for every photograph used on the site.
// Consumed by scripts/build-image-prompts.mjs → docs/IMAGE-PROMPTS.md

export const STYLE = `Photorealistic architectural interior photography, natural soft daylight, warm neutral palette (ivory #F6F3EB, limestone beige #E5DCCB, warm sand #C7B69E, charcoal #282824, muted olive and terracotta accents), calm luxury editorial mood, high dynamic range, realistic materials, natural stone surfaces rendered with accurate veining and reflections, shot on a full-frame camera with a 24–35mm tilt-shift lens, verticals corrected, no people, no text, no logos, no watermarks.`

export const NEGATIVE = `people, faces, hands (unless requested), text, letters, logos, brand names, watermarks, signage, cartoon, illustration, CGI look, plastic surfaces, oversaturated colours, neon, fisheye distortion, converging verticals, clutter, blur, noise, low resolution, duplicated objects, warped lines, fake-looking marble with repeating tiles`

/** key → { title, prompt, enhance?, notes? } */
export const PHOTO_PROMPTS = {
  'kitchen-marble-island': {
    title: 'Hero kitchen with white marble island (also the "Sketch to Space" finished image)',
    prompt:
      'A bright, minimal luxury kitchen photographed straight-on in one-point perspective at counter height. A large rectangular island in the foreground clad in Calacatta Gold marble with bold grey-gold veins, 30mm eased edge, three slim bar stools. Behind it, handleless ivory cabinetry, a full-height marble splashback continuing the same veining, two sculptural pendant lights centred above the island, a tall window on the right letting in soft morning light, pale oak floor. Symmetrical, uncluttered, editorial.',
    enhance: 'Enhance this kitchen photo: keep the exact composition, camera angle and layout unchanged. Upgrade the island and splashback to luxurious Calacatta Gold marble with crisp natural veins, refine cabinetry to handleless ivory joinery, improve lighting to soft natural daylight with gentle shadows, correct verticals, remove clutter, increase resolution and detail.',
    notes: 'If you replace this image, the pencil-sketch version (kitchen-marble-island-sketch) is regenerated automatically from it so the before/after slider stays perfectly aligned.',
  },
  'kitchen-marble-island-sketch': {
    title: 'Pencil sketch of the hero kitchen ("Sketch to Space" before image)',
    prompt:
      'Architect\'s hand-drawn pencil and fine-liner perspective sketch of a luxury kitchen in one-point perspective: marble island in the foreground with three bar stools, cabinetry behind, two pendant lights, window on the right. Graphite lines on warm ivory paper (#F6F3EB), light construction lines that overshoot corners, subtle hatching for shadows, faint marble vein strokes on the island, small handwritten dimension annotations. Monochrome graphite only, no colour.',
    enhance: 'Turn this photo into an architect\'s pencil sketch with EXACTLY the same composition and perspective: graphite line drawing on warm ivory paper, light construction lines, soft hatching, faint vein strokes on the marble, small handwritten annotations. Do not move, add or remove any object.',
    notes: 'Normally auto-generated from kitchen-marble-island. Only supply your own if it matches that photo exactly (same framing), otherwise the slider will not line up. Place it at assets-src/photos/kitchen-marble-island-sketch.jpg.',
  },
  'kitchen-dark-stone': {
    title: 'Dark kitchen with black veined stone waterfall island',
    prompt: 'A moody contemporary kitchen with a monolithic waterfall island in Nero Marquina black marble with white lightning veins, mitred edges so veins continue down the sides, smoked oak cabinetry, bronze fittings, warm under-cabinet light, evening ambience, dark charcoal walls.',
    enhance: 'Enhance this kitchen photo keeping composition: make the island a polished black marble with crisp white veins continuing over mitred waterfall edges, refine reflections, warm evening lighting, remove clutter, higher detail.',
  },
  'kitchen-warm': {
    title: 'Warm timber kitchen with dark stone worktops',
    prompt: 'A warm farmhouse-modern kitchen with honey oak shaker cabinets, leathered Absolute Black granite worktops with a soft matte sheen, a deep ceramic sink, linen blinds, afternoon sunlight raking across the stone, a few ceramic pieces, calm and lived-in but tidy.',
    enhance: 'Enhance keeping composition: richer honey oak, leathered black granite worktops with subtle texture, warm afternoon light, tidy styling, higher resolution.',
  },
  'bathroom-marble': {
    title: 'Bathroom with bold grey-veined marble walls',
    prompt: 'A principal bathroom wrapped floor-to-ceiling in bookmatched Statuario marble with bold charcoal veins, a marble-clad bathtub, brushed brass fittings, a large window with diffused daylight, spa-like serenity, symmetrical composition.',
    enhance: 'Enhance keeping composition: crisp bookmatched white marble with bold grey veins, refined brass fittings, soft daylight, clean reflections, higher detail.',
  },
  'bathroom-2': {
    title: 'Marble bathroom with vanity and freestanding tub',
    prompt: 'A calm hotel-suite bathroom with a floating vanity topped in honed Carrara marble, a freestanding white stone bath, marble wet walls with soft grey veining, warm indirect lighting, linen towels, minimal styling.',
    enhance: 'Enhance keeping composition: honed Carrara marble surfaces with soft feathery veins, warm indirect lighting, clean styling, higher detail.',
  },
  'living-stone-floor': {
    title: 'Living room with large-format polished marble floor',
    prompt: 'A minimal gallery-like living room with large-format polished cream marble floor tiles reflecting daylight, a stacked natural-stone fireplace column, low linen sofa, oak coffee table, floor-to-ceiling windows, very calm and spacious.',
    enhance: 'Enhance keeping composition: polished large-format marble floor with subtle veining and realistic reflections, refined fireplace stone, soft daylight, higher detail.',
  },
  'feature-wall': {
    title: 'Bookmatched onyx/marble feature wall with fireplace',
    prompt: 'A double-height living room feature wall in bookmatched honey onyx, the bands mirrored around a linear contemporary fireplace at the centre, warm backlit glow through the stone, dark timber floor, low furniture, evening light.',
    enhance: 'Enhance keeping composition: make the wall a perfectly bookmatched translucent honey onyx with mirrored bands and a warm backlit glow, refined fireplace, higher detail.',
  },
  'staircase-stone': {
    title: 'Grand curved marble staircase',
    prompt: 'A grand curved cantilevered staircase with solid Crema Marfil marble treads and bullnose edges, slender bronze balustrade, double-height hall with soft skylight, polished marble landing floor.',
    enhance: 'Enhance keeping composition: crisp cream marble treads with bullnose edges, refined bronze balustrade, soft skylight, higher detail.',
  },
  'hotel-lobby': {
    title: 'Hotel lobby with marble columns and inlaid floor',
    prompt: 'A luxury hotel lobby with marble-clad columns, a large inlaid marble floor medallion combining white, black and brown marbles, a stone reception desk, warm ambient lighting, symmetrical grand composition, empty of people.',
    enhance: 'Enhance keeping composition: crisp marble columns and inlaid floor with accurate veining, warm ambient light, remove people and signage, higher detail.',
  },
  'commercial-interior': {
    title: 'Reception lounge with brown marble desk',
    prompt: 'A boutique office reception lounge with a sculpted Emperador Dark brown marble reception desk, checkerboard cream and brown marble floor, bronze details, lounge chairs, soft daylight, no signage.',
    enhance: 'Enhance keeping composition: refined brown marble desk with cream veins, crisp checkerboard floor, remove any logos/signage, higher detail.',
  },
  'exterior-stone': {
    title: 'Modern house exterior with stone cladding and stepping path',
    prompt: 'A modern villa exterior at golden hour with pale travertine-clad pillars, warm timber screens, a flamed-stone stepping path through a gravel garden, olive trees, clear sky.',
    enhance: 'Enhance keeping composition: natural travertine cladding texture, flamed stone path, golden-hour light, higher detail.',
  },
  'dining-interior': {
    title: 'Luxury dining room with marble table',
    prompt: 'A formal dining room with a long Taj Mahal quartzite table, upholstered chairs, brass pendant, a marble staircase visible behind, symmetrical classic composition, soft daylight.',
    enhance: 'Enhance keeping composition: refine the marble/quartzite table veining, brass accents, soft daylight, higher detail.',
  },
  'luxury-interior-2': {
    title: 'Open-plan apartment with polished marble floor and inlay',
    prompt: 'An open-plan luxury apartment with polished white marble floor and a dark marble inlay band, floor-to-ceiling windows, low neutral furniture, calm afternoon light.',
    enhance: 'Enhance keeping composition: crisp polished marble floor with dark inlay band, realistic reflections, higher detail.',
  },
  'restaurant-stone': {
    title: 'Hotel bar with long white marble counter',
    prompt: 'An elegant hotel bar with a long bookmatched Calacatta marble counter lit from above, fluted timber bar front, brass foot rail, backlit shelving, warm evening mood, no people, no bottles labels visible.',
    enhance: 'Enhance keeping composition: refine the marble counter veining and reflections, warm evening light, remove labels/logos, higher detail.',
  },
  'stone-wall-cladding': {
    title: 'Split-face natural stone wall cladding',
    prompt: 'Close architectural view of a split-face grey limestone and slate wall cladding with grazing light from above revealing deep texture and shadow, minimal interior context.',
    enhance: 'Enhance keeping composition: sharper split-face stone texture, dramatic grazing light, higher detail.',
  },
  'marble-floor-detail': {
    title: 'Hallway with polished dark marble floor and inlay',
    prompt: 'A hallway with polished dark marble floor, a honey onyx inlay strip, marble stairs, reflections of soft light, quiet luxury.',
    enhance: 'Enhance keeping composition: crisp polished floor with realistic reflections and veining, higher detail.',
  },
  quarry: {
    title: 'Marble quarry (Quarry to Masterpiece — step 2)',
    prompt: 'A dramatic white marble quarry in the Apuan Alps: stepped benches of cut marble walls, huge rectangular blocks, a small excavator for scale, blue sky, crisp sunlight, documentary realism, no branding.',
    enhance: 'Enhance keeping composition: crisper marble benches and blocks, natural sunlight, remove any logos, higher detail.',
  },
  'stone-blocks': {
    title: 'Raw marble blocks (block selection)',
    prompt: 'Raw quarried white marble blocks stacked at the quarry yard, saw marks visible on their faces, chalk markings for block numbers (no readable text), soft daylight.',
    enhance: 'Enhance keeping composition: sharper block texture and saw marks, natural light, higher detail.',
  },
  'stone-cutting': {
    title: 'Bridge saw cutting slabs (cutting & slabbing)',
    prompt: 'A stone workshop with a bridge saw cutting a marble slab, water spray, fine mist, slabs leaning in the background, industrial but clean, no people faces.',
    enhance: 'Enhance keeping composition: crisper machinery and stone, natural workshop light, higher detail.',
  },
  'stone-polishing': {
    title: 'Hand polishing / finishing stone (polishing & finishing)',
    prompt: 'Close-up of a craftsman\'s hands polishing a white marble slab with a handheld polisher, soft reflections appearing on the surface, fine dust, workshop light.',
    enhance: 'Enhance keeping composition: sharper hands and tool, polished reflections on marble, higher detail.',
  },
  'slab-yard': {
    title: 'Slabs stored upright in a warehouse / showroom',
    prompt: 'A premium slab showroom: tall polished marble and granite slabs standing upright on A-frames, a bookmatched Calacatta pair in the foreground, concrete floor, soft overhead light.',
    enhance: 'Enhance keeping composition: crisp slab surfaces and veining, clean floor, remove signage, higher detail.',
  },
  'stone-samples': {
    title: 'Flat-lay moodboard of stone samples',
    prompt: 'Top-down flat-lay of natural stone samples (marble, travertine, granite, terrazzo) arranged on warm ivory paper with architectural drawings, a pencil and a brass ruler, soft daylight, editorial styling.',
    enhance: 'Enhance keeping composition: sharper samples and textures, warm soft light, higher detail.',
  },
  'architect-desk': {
    title: 'Architect\'s drawing desk with samples (CTA section)',
    prompt: 'An architect\'s desk from a 45° angle: hand-drawn interior sketches and floor plans, marble and travertine sample tiles, timber veneer samples, a brass pencil, rolled drawings, warm natural light, editorial moodboard style.',
    enhance: 'Enhance keeping composition: crisper drawings and stone samples, warm daylight, higher detail, remove any text.',
  },
  'texture-white-marble': { title: 'White marble texture (close-up)', prompt: 'Full-frame flat macro photograph of polished white Carrara marble with fine grey veins, perfectly even lighting, no objects, no reflections.', enhance: 'Enhance: sharper veining, even lighting, higher resolution, keep pattern.' },
  'texture-gold-marble': { title: 'Gold-veined marble texture', prompt: 'Full-frame flat macro photograph of polished Calacatta Gold marble with warm gold and taupe veins on an ivory ground, even lighting, no objects.', enhance: 'Enhance: crisper gold veins, even lighting, higher resolution, keep pattern.' },
  'texture-black-marble': { title: 'Black marble texture', prompt: 'Full-frame flat macro photograph of polished Nero Marquina black marble with crisp white veins, even lighting, no reflections.', enhance: 'Enhance: deeper blacks, crisp white veins, higher resolution.' },
  'texture-granite': { title: 'Granite texture', prompt: 'Full-frame flat macro photograph of polished speckled granite with visible crystals of quartz, feldspar and mica, even lighting.', enhance: 'Enhance: sharper crystals, even lighting, higher resolution.' },
  'texture-travertine': { title: 'Travertine texture', prompt: 'Full-frame flat photograph of honed ivory travertine with natural pores and soft horizontal banding, even lighting.', enhance: 'Enhance: sharper pores and banding, even lighting, higher resolution.' },
  'texture-onyx': { title: 'Onyx texture', prompt: 'Full-frame flat photograph of polished honey onyx with flowing amber, cream and caramel bands, subtly backlit glow, no objects.', enhance: 'Enhance: richer translucent bands and glow, higher resolution.' },
  'texture-green-marble': { title: 'Green marble texture', prompt: 'Full-frame flat macro photograph of polished Verde Guatemala green marble with a web of fine white veins, even lighting.', enhance: 'Enhance: crisper white veins, richer green, higher resolution.' },
  'texture-brown-stone': { title: 'Brown marble texture', prompt: 'Full-frame flat macro photograph of polished Emperador Dark brown marble with a dense web of cream veins, even lighting.', enhance: 'Enhance: crisper cream veins, richer brown, higher resolution.' },
}

/** Readable section names for source files (fallback: the file name). */
export const SECTION_NAMES = [
  [/components\/home\/.*Hero/i, 'Home — Hero'],
  [/components\/home\/.*(Story|Art|Millions)/i, 'Home — The art of natural stone'],
  [/components\/home\/.*Collection/i, 'Home — Explore our collections'],
  [/components\/home\/.*(Quarry|Process|Craft)/i, 'Home — From quarry to masterpiece'],
  [/components\/home\/.*(Featured|Slab)/i, 'Home — Featured slabs'],
  [/components\/home\/.*Sketch/i, 'Home — Sketch to space'],
  [/components\/home\/.*Colou?r/i, 'Home — Find your perfect colour'],
  [/components\/home\/.*Application/i, 'Home — Explore by application'],
  [/components\/home\/.*Project/i, 'Home — Featured projects'],
  [/components\/home\/.*(Why|Reason)/i, 'Home — Why choose us'],
  [/components\/home\/.*(Cta|CTA|Timeless|Desk)/i, 'Home — Let\'s create something timeless (CTA)'],
  [/components\/visualizer/i, 'The Material Studio (visualizer)'],
  [/AboutPage/, 'About page'],
  [/ContactPage/, 'Contact page'],
  [/NotFoundPage/, '404 page'],
  [/MaterialsPage|components\/materials/i, 'Materials pages'],
  [/ProjectsPage|ProjectDetailPage|components\/projects/i, 'Project gallery pages'],
  [/ProductDetailPage|components\/products/i, 'Product pages'],
  [/ColoursPage/, 'Colours page'],
  [/SlabsPage|SlabDetailPage|components\/slabs/i, 'Slab pages'],
  [/data\/projects/, 'Projects data (project cover / gallery)'],
  [/data\/products/, 'Product data (application photos on product pages)'],
  [/data\/taxonomy/, 'Applications (Home "Explore by application" + product applications)'],
  [/data\/content/, 'Content data (process steps / about chapters)'],
]
