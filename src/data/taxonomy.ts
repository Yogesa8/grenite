import type {
  Application,
  ApplicationSlug,
  Availability,
  CollectionGroup,
  CollectionSlug,
  Colour,
  ColourSlug,
  CustomerType,
  FinishSlug,
  MaterialSlug,
  ProjectCategory,
  RequestType,
  SlabStatus,
  SurfaceFinish,
} from '../types/index.ts'

export const finishes: SurfaceFinish[] = [
  { slug: 'polished', name: 'Polished', description: 'A high-gloss, mirror-like surface that deepens colour and sharpens veining.', note: 'deepest colour, full reflection' },
  { slug: 'honed', name: 'Honed', description: 'A smooth, satin-matte surface with a softer, more understated character.', note: 'soft matte, calm light' },
  { slug: 'leathered', name: 'Leathered', description: 'A gently textured surface that follows the natural relief of the stone.', note: 'touchable texture' },
  { slug: 'brushed', name: 'Brushed', description: 'A worn, tactile surface created with abrasive brushes for an aged look.', note: 'aged, tactile' },
  { slug: 'flamed', name: 'Flamed', description: 'A rough, slip-conscious texture made by heat-treating the surface — often chosen outdoors.', note: 'grippy, rugged' },
  { slug: 'tumbled', name: 'Tumbled', description: 'Softened edges and an antique surface, created by tumbling the stone.', note: 'old-world edges' },
  { slug: 'filled', name: 'Filled & Honed', description: 'Natural voids filled with resin or cement, then honed to a smooth finish.', note: 'voids filled, smooth' },
  { slug: 'sandblasted', name: 'Sandblasted', description: 'An even, fine-grained texture produced by blasting the surface with abrasive.', note: 'even, fine grain' },
]

export const finishBySlug = Object.fromEntries(finishes.map((f) => [f.slug, f])) as Record<FinishSlug, SurfaceFinish>

export const colours: Colour[] = [
  { slug: 'white', name: 'White', description: 'Luminous grounds from bright statuary whites to soft greys — they open a room and let veining become the drawing.', swatchProduct: 'statuario-venato', tone: '#efeeea' },
  { slug: 'black', name: 'Black', description: 'Deep, quiet and dramatic. Black stones anchor a space, reflect light beautifully when polished and frame brighter materials.', swatchProduct: 'nero-marquina', tone: '#151617' },
  { slug: 'grey', name: 'Grey', description: 'Cool, architectural and versatile — greys bridge warm timbers and crisp metals with an even, modern calm.', swatchProduct: 'carrara-white', tone: '#a7a9a8' },
  { slug: 'beige', name: 'Beige', description: 'Warm sand, cream and ivory tones that bring softness and an enduring Mediterranean warmth.', swatchProduct: 'crema-marfil', tone: '#ddcdb0' },
  { slug: 'brown', name: 'Brown', description: 'Rich chocolate, walnut and coffee tones with a grounded, enveloping character.', swatchProduct: 'emperador-dark', tone: '#5a4130' },
  { slug: 'green', name: 'Green', description: 'Forest-deep and luminous greens — a confident colour that brings nature indoors.', swatchProduct: 'verde-guatemala', tone: '#294b3a' },
  { slug: 'gold', name: 'Gold', description: 'Honeyed veins and warm metallic flecks that catch candlelight and late afternoon sun.', swatchProduct: 'calacatta-gold', tone: '#d1b98f' },
  { slug: 'multicolour', name: 'Multicolour', description: 'Expressive stones where several mineral colours meet — every slab becomes a one-off composition.', swatchProduct: 'fusion', tone: '#a5714e' },
]

export const colourBySlug = Object.fromEntries(colours.map((c) => [c.slug, c])) as Record<ColourSlug, Colour>

export const applications: Application[] = [
  { slug: 'kitchen-countertops', name: 'Kitchen Countertops', description: 'Worktops, islands and splashbacks that become the centre of daily life.', note: 'island · 30mm · eased edge', photo: 'kitchen-marble-island', projectCategory: 'kitchen' },
  { slug: 'bathroom-vanities', name: 'Bathroom Vanities', description: 'Vanities, basins and wet walls with a calm, spa-like presence.', note: 'vanity top · honed', photo: 'bathroom-marble', projectCategory: 'bathroom' },
  { slug: 'flooring', name: 'Living Room Flooring', description: 'Large-format floors that carry light across open-plan rooms.', note: 'large format · 20mm', photo: 'living-stone-floor', projectCategory: 'flooring' },
  { slug: 'feature-walls', name: 'Feature Walls', description: 'Bookmatched walls and fireplace surrounds that read as art.', note: 'bookmatched pair', photo: 'feature-wall', projectCategory: 'wall-cladding' },
  { slug: 'staircases', name: 'Staircases', description: 'Treads, risers and landings detailed with crisp, durable edges.', note: 'tread + riser detail', photo: 'staircase-stone', projectCategory: 'residential' },
  { slug: 'hospitality', name: 'Hotel Interiors', description: 'Lobbies, reception desks and suites designed for lasting impressions.', note: 'reception · lobby floor', photo: 'hotel-lobby', projectCategory: 'hospitality' },
  { slug: 'commercial', name: 'Commercial Spaces', description: 'Retail, office and restaurant surfaces engineered for heavy use.', note: 'high traffic · honed', photo: 'commercial-interior', projectCategory: 'commercial' },
  { slug: 'exterior', name: 'Exterior Applications', description: 'Facades, terraces and paving finished for weather and grip.', note: 'flamed · slip-conscious', photo: 'exterior-stone', projectCategory: 'commercial' },
]

export const applicationBySlug = Object.fromEntries(applications.map((a) => [a.slug, a])) as Record<ApplicationSlug, Application>

export const materialNames: Record<MaterialSlug, string> = {
  marble: 'Marble',
  granite: 'Granite',
  quartz: 'Quartz',
  quartzite: 'Quartzite',
  travertine: 'Travertine',
  onyx: 'Onyx',
  limestone: 'Limestone',
  sandstone: 'Sandstone',
}

export const collectionGroups: { slug: CollectionGroup; name: string; materials: MaterialSlug[] }[] = [
  { slug: 'marble', name: 'Marble', materials: ['marble'] },
  { slug: 'granite', name: 'Granite', materials: ['granite'] },
  { slug: 'quartz', name: 'Quartz', materials: ['quartz'] },
  { slug: 'travertine', name: 'Travertine', materials: ['travertine'] },
  { slug: 'onyx', name: 'Onyx', materials: ['onyx'] },
  { slug: 'natural-stone', name: 'Natural Stone', materials: ['quartzite', 'limestone', 'sandstone'] },
]

export const collections: { slug: CollectionSlug; name: string; description: string }[] = [
  { slug: 'signature', name: 'Signature', description: 'Statement stones with bold, sculptural veining.' },
  { slug: 'premium', name: 'Premium', description: 'Rare and exotic selections for one-off spaces.' },
  { slug: 'classic', name: 'Classic', description: 'Timeless stones with a long architectural pedigree.' },
  { slug: 'essentials', name: 'Essentials', description: 'Dependable, versatile surfaces for everyday projects.' },
]
export const collectionBySlug = Object.fromEntries(collections.map((c) => [c.slug, c])) as Record<CollectionSlug, (typeof collections)[number]>

export const availabilityLabels: Record<Availability, string> = {
  'in-stock': 'In stock',
  limited: 'Limited availability',
  'on-request': 'Available on request',
}

export const slabStatusLabels: Record<SlabStatus, string> = {
  available: 'Available',
  reserved: 'Reserved',
  incoming: 'Arriving soon',
}

export const projectCategories: { slug: ProjectCategory; name: string }[] = [
  { slug: 'residential', name: 'Residential' },
  { slug: 'commercial', name: 'Commercial' },
  { slug: 'kitchen', name: 'Kitchen' },
  { slug: 'bathroom', name: 'Bathroom' },
  { slug: 'flooring', name: 'Flooring' },
  { slug: 'wall-cladding', name: 'Wall Cladding' },
  { slug: 'hospitality', name: 'Hospitality' },
  { slug: 'luxury-interiors', name: 'Luxury Interiors' },
]
export const projectCategoryNames = Object.fromEntries(projectCategories.map((c) => [c.slug, c.name])) as Record<ProjectCategory, string>

export const customerTypes: { value: CustomerType; label: string }[] = [
  { value: 'homeowner', label: 'Homeowner' },
  { value: 'architect', label: 'Architect' },
  { value: 'interior-designer', label: 'Interior Designer' },
  { value: 'builder', label: 'Builder' },
  { value: 'contractor', label: 'Contractor' },
  { value: 'dealer', label: 'Dealer' },
]

export const requestTypes: { value: RequestType; label: string; intro: string }[] = [
  { value: 'general', label: 'General Enquiry', intro: 'Ask us anything about stone, finishes or your project.' },
  { value: 'quote', label: 'Request Quote', intro: 'Share your project details and selected stones for a tailored quotation.' },
  { value: 'sample', label: 'Request Sample', intro: 'Order physical samples to see colour, finish and veining in your own light.' },
  { value: 'slab', label: 'Slab Enquiry', intro: 'Ask about a specific slab, its dimensions or a bookmatched pair.' },
  { value: 'consultation', label: 'Project Consultation', intro: 'Book time with our team to talk through a design, drawing or specification.' },
]

export const projectTypes = [
  'Kitchen',
  'Bathroom',
  'Flooring',
  'Feature wall / cladding',
  'Staircase',
  'Exterior / landscaping',
  'Hospitality',
  'Commercial / retail',
  'Whole-home renovation',
  'Other',
]

export const thicknessOptions = [12, 18, 20, 30] as const
