import type { Testimonial } from '../types/index.ts'

export const processSteps = [
  {
    n: '01',
    title: 'Nature & formation',
    text: 'Over millions of years, heat, pressure and mineral-rich water slowly draw the veins, clouds and crystals that no two slabs share.',
    note: 'pressure + time',
    photo: 'texture-white-marble',
    illustration: 'strata',
  },
  {
    n: '02',
    title: 'Quarry extraction',
    text: 'Blocks are released from the quarry face with diamond wire saws, following the natural bedding of the stone to protect its integrity.',
    note: 'diamond wire · bench cut',
    photo: 'quarry',
    illustration: 'quarry',
  },
  {
    n: '03',
    title: 'Block selection',
    text: 'Each block is studied for colour, vein direction and soundness. Only blocks that meet our selection criteria move forward.',
    note: '≈ 3m × 2m × 1.8m block',
    photo: 'stone-blocks',
    illustration: 'block',
  },
  {
    n: '04',
    title: 'Cutting & slabbing',
    text: 'Gang saws and bridge saws slice the block into slabs, keeping consecutive slabs in sequence so they can be bookmatched later.',
    note: 'sequence kept for bookmatch',
    photo: 'stone-cutting',
    illustration: 'slabs',
  },
  {
    n: '05',
    title: 'Polishing & finishing',
    text: 'Surfaces are honed, polished, leathered or flamed. Edges and details are refined by hand where the design calls for it.',
    note: 'polished · honed · leathered',
    photo: 'stone-polishing',
    illustration: 'finish',
  },
  {
    n: '06',
    title: 'Architectural installation',
    text: 'Templated and fabricated to the drawing, the stone is installed — finally becoming the kitchen, floor or wall it was chosen for.',
    note: 'templated to the drawing',
    photo: 'living-stone-floor',
    illustration: 'room',
  },
] as const

export const reasons = [
  {
    title: 'Carefully selected natural stone',
    text: 'We look at blocks and slabs individually — colour, vein direction and soundness — rather than buying by catalogue code alone.',
    note: 'slab by slab',
  },
  {
    title: 'Premium material quality',
    text: 'We prioritise well-processed slabs with consistent thickness, clean resin work and finishes suited to their intended use.',
    note: 'checked on the rack',
  },
  {
    title: 'Multiple surface finishes',
    text: 'Polished, honed, leathered, brushed, flamed or tumbled — the finish changes how a stone feels and performs, so we help you choose.',
    note: 'six+ finishes',
  },
  {
    title: 'Unique natural patterns',
    text: 'Bookmatched pairs, dramatic veins or quiet clouding — we help you find and reserve the slabs that match your drawing.',
    note: 'no two alike',
  },
  {
    title: 'Professional project assistance',
    text: 'Share drawings and we will help translate them into slab layouts, quantities and finish recommendations.',
    note: 'drawing → slab layout',
  },
  {
    title: 'Custom stone requirements',
    text: 'Unusual sizes, thicknesses or edge details? Tell us what you are designing and we will explore what is possible.',
    note: 'ask us anything',
  },
] as const

// SAMPLE CONTENT: these testimonials are illustrative placeholders, not real customer reviews.
// Replace with genuine, attributable reviews before launch.
export const testimonials: Testimonial[] = [
  {
    quote: 'Being able to walk the slabs and mark exactly where the vein should fall on the island changed how we design kitchens. The layout matched our drawing to the centimetre.',
    name: 'Sample Architect',
    role: 'Architect',
    project: 'Residential kitchen',
  },
  {
    quote: 'We were guided towards a honed finish for the hotel corridors and a polished one for reception. Two years on, the floors still look calm and considered.',
    name: 'Sample Interior Designer',
    role: 'Interior Designer',
    project: 'Boutique hotel',
  },
  {
    quote: 'I arrived with a photo and a budget and left with a bookmatched pair for our fireplace wall. It is the first thing everyone notices.',
    name: 'Sample Homeowner',
    role: 'Homeowner',
    project: 'Living room feature wall',
  },
  {
    quote: 'Clear specifications, consistent slab thickness and samples that matched the delivered stone. That is what matters on site.',
    name: 'Sample Contractor',
    role: 'Contractor',
    project: 'Commercial fit-out',
  },
]

export const aboutChapters = [
  {
    id: 'philosophy',
    label: 'Philosophy',
    title: 'Nature creates. We refine.',
    text: 'Stone arrives with its own drawing already inside it. Our role is to understand that drawing — its veins, its colour, its character — and help it meet the right space. We believe the most beautiful projects begin when the material is chosen with the same care as the plan.',
    photo: 'texture-white-marble',
  },
  {
    id: 'craftsmanship',
    label: 'Craftsmanship',
    title: 'A material that rewards patience.',
    text: 'Natural stone is unforgiving of shortcuts. Thickness tolerances, resin work, edge profiles and finishing all influence how a slab performs for decades. We value processing partners who treat each slab as a finished surface, not a commodity.',
    photo: 'stone-polishing',
  },
  {
    id: 'selection',
    label: 'Material selection',
    title: 'Chosen slab by slab.',
    text: 'Catalogue names only tell part of the story — two slabs of the same stone can look entirely different. That is why we encourage clients to view slabs, reserve specific lots and plan layouts before fabrication.',
    photo: 'slab-yard',
  },
  {
    id: 'processing',
    label: 'Stone processing',
    title: 'From block to slab to surface.',
    text: 'Blocks are cut in sequence so that consecutive slabs can be bookmatched; surfaces are honed, polished or textured to suit their use. Understanding this journey helps designers specify with confidence.',
    photo: 'stone-cutting',
  },
  {
    id: 'design',
    label: 'Design approach',
    title: 'We start with the drawing.',
    text: 'Share a sketch, a plan or a single photograph. We help translate design intent into practical decisions: which stone, which finish, which thickness, and where each vein should fall.',
    photo: 'architect-desk',
  },
  {
    id: 'quality',
    label: 'Quality principles',
    title: 'Honest about every stone.',
    text: 'Every natural stone has strengths and limitations. We explain both — porosity, etching, maintenance — so the material you choose is the right one for how you will live with it.',
    photo: 'stone-samples',
  },
  {
    id: 'sustainability',
    label: 'Sustainability considerations',
    title: 'Building for the long term.',
    text: 'Natural stone can last for generations when specified and cared for properly. We encourage durable choices, sensible slab yields and the reuse of offcuts for smaller elements. We will share documented sourcing information when it is available from our suppliers, and we do not make claims we cannot verify.',
    photo: 'quarry',
  },
] as const
