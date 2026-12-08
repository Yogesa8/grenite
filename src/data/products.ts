import type { ApplicationSlug, Availability, CollectionSlug, ColourSlug, FinishSlug, MaterialSlug, PhotoKey, Product } from '../types/index.ts'

// Demonstration catalogue. Specifications, origins and availability are illustrative
// and must be replaced with verified supplier data before going live.

export const stoneImages = (slug: string) => ({
  slab: `/images/stones/${slug}-slab-1400.webp`,
  slabSmall: `/images/stones/${slug}-slab-700.webp`,
  closeup: `/images/stones/${slug}-close-900.webp`,
  closeupSmall: `/images/stones/${slug}-close-450.webp`,
})

interface Seed {
  slug: string
  name: string
  material: MaterialSlug
  colours: ColourSlug[]
  finishes: FinishSlug[]
  thicknesses?: number[]
  applications: ApplicationSlug[]
  origin: string
  availability: Availability
  collection: CollectionSlug
  isNew?: boolean
  featuredRank?: number
  addedOn: string
  summary: string
  description: string
  veining: string
  character: string[]
  tone: string
  photos: PhotoKey[]
}

const careBy: Record<MaterialSlug, string[]> = {
  marble: [
    'Wipe spills promptly — especially acidic liquids such as citrus, wine and vinegar, which can etch the surface.',
    'Clean with a pH-neutral stone cleaner and a soft cloth; avoid abrasive pads and bleach.',
    'Apply a penetrating sealer as advised by your installer, typically every 6–12 months for kitchens.',
    'Use trivets and chopping boards to protect the surface.',
  ],
  granite: [
    'Clean daily with warm water and a mild, pH-neutral detergent.',
    'Lighter granites may benefit from periodic sealing; check with your installer.',
    'Avoid harsh chemicals and abrasive pads that can dull the finish over time.',
    'Although heat tolerant, use trivets to avoid thermal shock near edges and seams.',
  ],
  quartz: [
    'Clean with warm soapy water or a non-abrasive surface cleaner.',
    'No sealing is typically required thanks to the non-porous resin-bound surface.',
    'Always use trivets — resins can be damaged by direct heat from pans.',
    'Avoid strong solvents, oven cleaners and high-alkaline products.',
  ],
  quartzite: [
    'Clean with a pH-neutral stone cleaner and a soft cloth.',
    'Seal according to the specific stone and installer guidance — porosity varies between quarries.',
    'Test a hidden area before using any new cleaning product.',
    'Use trivets and boards to protect edges and the finish.',
  ],
  travertine: [
    'Use a pH-neutral cleaner; avoid acidic products that can etch calcite.',
    'Filled travertine should be inspected periodically and re-filled where needed.',
    'Seal regularly, particularly in wet areas and kitchens.',
    'Use mats at entrances to reduce abrasive grit on floors.',
  ],
  onyx: [
    'Best suited to low-traffic, decorative applications such as feature walls and backlit panels.',
    'Clean gently with a soft cloth and pH-neutral cleaner.',
    'Seal as advised; onyx is softer and more delicate than most stones.',
    'Avoid impact and abrasive cleaning.',
  ],
  limestone: [
    'Clean with a pH-neutral stone soap; avoid acidic or ammonia-based products.',
    'Seal to reduce staining, especially on floors and in bathrooms.',
    'Blot spills rather than wiping to prevent spreading.',
    'Expect a gentle patina to develop over time.',
  ],
  sandstone: [
    'Sweep or vacuum regularly to remove grit.',
    'Clean with a dedicated stone cleaner; avoid acid-based products.',
    'Apply an impregnating sealer, especially for exterior paving.',
    'Treat algae or moss outdoors with a stone-safe product.',
  ],
}

const seeds: Seed[] = [
  // ── Marble ──
  {
    slug: 'calacatta-gold', name: 'Calacatta Gold', material: 'marble', colours: ['white', 'gold'], finishes: ['polished', 'honed'], thicknesses: [20, 30],
    applications: ['kitchen-countertops', 'bathroom-vanities', 'feature-walls', 'hospitality'], origin: 'Italy', availability: 'limited', collection: 'signature', featuredRank: 1, addedOn: '2026-09-14',
    summary: 'Warm ivory ground with sweeping grey-gold veins.',
    description: 'Calacatta Gold is prized for its luminous, warm-white background crossed by bold, sculptural veins in taupe and honeyed gold. Each slab is a singular composition, making it a natural choice for statement islands, bookmatched walls and refined vanities.',
    veining: 'Bold, wide veins in grey and soft gold with fine secondary tracery.', character: ['Luminous', 'Dramatic', 'Warm'], tone: '#efe7d8', photos: ['kitchen-marble-island', 'feature-wall', 'bathroom-marble'],
  },
  {
    slug: 'carrara-white', name: 'Carrara White', material: 'marble', colours: ['white', 'grey'], finishes: ['polished', 'honed', 'brushed'], thicknesses: [18, 20, 30],
    applications: ['kitchen-countertops', 'bathroom-vanities', 'flooring', 'feature-walls'], origin: 'Italy', availability: 'in-stock', collection: 'classic', featuredRank: 2, addedOn: '2026-03-02',
    summary: 'Soft grey-white with fine, feathery grey veining.',
    description: 'Carrara White is the archetypal Italian marble: a soft, blue-grey white ground with delicate, feathery veins. Understated and versatile, it suits classic and contemporary interiors alike.',
    veining: 'Fine, diffuse grey veins evenly distributed across the slab.', character: ['Classic', 'Soft', 'Versatile'], tone: '#e1e3e1', photos: ['bathroom-2', 'kitchen-warm', 'marble-floor-detail'],
  },
  {
    slug: 'statuario-venato', name: 'Statuario Venato', material: 'marble', colours: ['white', 'grey'], finishes: ['polished', 'honed'], thicknesses: [20, 30],
    applications: ['feature-walls', 'bathroom-vanities', 'hospitality', 'kitchen-countertops'], origin: 'Italy', availability: 'limited', collection: 'premium', isNew: true, featuredRank: 5, addedOn: '2026-11-18',
    summary: 'Bright statuary white with confident charcoal veins.',
    description: 'Statuario Venato pairs one of the brightest white grounds in natural marble with dramatic charcoal veins. It is the stone of sculpture and grand interiors, and comes into its own as a bookmatched feature.',
    veining: 'Strong charcoal veins with soft grey halos, high contrast.', character: ['Bright', 'Sculptural', 'High contrast'], tone: '#f2f2f0', photos: ['feature-wall', 'hotel-lobby', 'bathroom-marble'],
  },
  {
    slug: 'nero-marquina', name: 'Nero Marquina', material: 'marble', colours: ['black'], finishes: ['polished', 'honed'], thicknesses: [18, 20, 30],
    applications: ['bathroom-vanities', 'feature-walls', 'flooring', 'hospitality'], origin: 'Spain', availability: 'in-stock', collection: 'classic', featuredRank: 3, addedOn: '2026-04-21',
    summary: 'Deep black marble with crisp white lightning veins.',
    description: 'Nero Marquina is a fine-grained black marble traced with striking white veins. Polished, it reads almost like lacquer; honed, it becomes velvety and calm. Ideal for powder rooms, fireplaces and graphic floors.',
    veining: 'Sharp white veins, irregular and lightning-like.', character: ['Dramatic', 'Graphic', 'Elegant'], tone: '#161718', photos: ['bathroom-2', 'restaurant-stone', 'feature-wall'],
  },
  {
    slug: 'emperador-dark', name: 'Emperador Dark', material: 'marble', colours: ['brown'], finishes: ['polished', 'honed', 'tumbled'],
    applications: ['flooring', 'feature-walls', 'bathroom-vanities', 'hospitality'], origin: 'Spain', availability: 'in-stock', collection: 'classic', addedOn: '2026-02-11',
    summary: 'Rich chocolate brown with a web of cream veins.',
    description: 'Emperador Dark brings warmth and depth with its coffee-brown body and dense network of fine, cream-coloured veins. A characterful stone for floors, bars and moody bathrooms.',
    veining: 'Dense web of fine cream and caramel veins.', character: ['Warm', 'Rich', 'Enveloping'], tone: '#513a2b', photos: ['restaurant-stone', 'bathroom-2'],
  },
  {
    slug: 'crema-marfil', name: 'Crema Marfil', material: 'marble', colours: ['beige'], finishes: ['polished', 'honed', 'tumbled'],
    applications: ['flooring', 'bathroom-vanities', 'staircases', 'hospitality'], origin: 'Spain', availability: 'in-stock', collection: 'essentials', addedOn: '2025-12-05',
    summary: 'Soft cream-beige marble with gentle, sparse veining.',
    description: 'Crema Marfil is a warm, even beige marble with soft clouding and occasional fine veins. Its calm character makes it a favourite for large floors, staircases and timeless bathrooms.',
    veining: 'Subtle clouding with occasional light veins.', character: ['Calm', 'Warm', 'Timeless'], tone: '#dccbad', photos: ['staircase-stone', 'living-stone-floor', 'hotel-lobby'],
  },
  {
    slug: 'verde-guatemala', name: 'Verde Guatemala', material: 'marble', colours: ['green'], finishes: ['polished', 'honed'],
    applications: ['feature-walls', 'bathroom-vanities', 'kitchen-countertops', 'hospitality'], origin: 'India', availability: 'limited', collection: 'premium', isNew: true, addedOn: '2026-10-30',
    summary: 'Forest green with a lively network of white veins.',
    description: 'Verde Guatemala is a deep forest-green serpentine marble threaded with fine white and pale-green veins. It brings a confident, botanical richness to bars, vanities and feature walls.',
    veining: 'Interlaced white and soft-green veins across a deep green body.', character: ['Botanical', 'Bold', 'Jewel-toned'], tone: '#23412f', photos: ['bathroom-2', 'restaurant-stone'],
  },
  {
    slug: 'arabescato-corchia', name: 'Arabescato Corchia', material: 'marble', colours: ['white', 'grey'], finishes: ['polished', 'honed'], thicknesses: [20, 30],
    applications: ['kitchen-countertops', 'feature-walls', 'bathroom-vanities'], origin: 'Italy', availability: 'on-request', collection: 'premium', addedOn: '2026-06-09',
    summary: 'White breccia-style marble with graphic grey veining.',
    description: 'Arabescato Corchia is defined by its arabesque pattern: islands of white marble enclosed by flowing grey veins. The effect is graphic and architectural — superb as a waterfall island or a full-height wall.',
    veining: 'Interlocking grey veins forming irregular white clasts.', character: ['Graphic', 'Architectural', 'Expressive'], tone: '#ecebe7', photos: ['kitchen-marble-island', 'feature-wall'],
  },
  {
    slug: 'rosso-levanto', name: 'Rosso Levanto', material: 'marble', colours: ['multicolour', 'brown'], finishes: ['polished', 'honed'],
    applications: ['feature-walls', 'hospitality', 'bathroom-vanities'], origin: 'Turkey', availability: 'on-request', collection: 'premium', addedOn: '2026-05-17',
    summary: 'Burgundy breccia with green and white veins.',
    description: 'Rosso Levanto combines deep burgundy fragments with dark green inclusions and bright white veins. A dramatic, collectable stone for bars, fireplaces and hospitality interiors.',
    veining: 'Breccia pattern of red and green fragments framed by white veins.', character: ['Collectable', 'Theatrical', 'Rich'], tone: '#5f2420', photos: ['restaurant-stone', 'hotel-lobby'],
  },
  // ── Granite ──
  {
    slug: 'black-galaxy', name: 'Black Galaxy', material: 'granite', colours: ['black', 'gold'], finishes: ['polished', 'leathered'], thicknesses: [20, 30],
    applications: ['kitchen-countertops', 'flooring', 'commercial', 'staircases'], origin: 'India', availability: 'in-stock', collection: 'classic', featuredRank: 4, addedOn: '2026-01-19',
    summary: 'Jet black granite scattered with golden flecks.',
    description: 'Black Galaxy is a dense black granite sprinkled with bronze and golden flecks that shimmer under light. Hard-wearing and highly polishable, it is a favourite for kitchens and busy commercial surfaces.',
    veining: 'No veins; fine, even black ground with metallic bronze flecks.', character: ['Durable', 'Shimmering', 'Classic'], tone: '#111112', photos: ['kitchen-dark-stone', 'commercial-interior'],
  },
  {
    slug: 'alaska-white', name: 'Alaska White', material: 'granite', colours: ['white', 'grey'], finishes: ['polished', 'leathered', 'honed'], thicknesses: [20, 30],
    applications: ['kitchen-countertops', 'bathroom-vanities', 'commercial'], origin: 'Brazil', availability: 'in-stock', collection: 'essentials', featuredRank: 6, addedOn: '2026-03-28',
    summary: 'Silver-white granite with charcoal and garnet speckles.',
    description: 'Alaska White features a white-to-silver ground with flowing grey movement and charcoal, black and burgundy mineral speckles. A practical, characterful worktop stone with natural granite resilience.',
    veining: 'Grey movement with dense dark mineral speckling.', character: ['Practical', 'Textured', 'Bright'], tone: '#c9c4be', photos: ['kitchen-warm', 'kitchen-marble-island'],
  },
  {
    slug: 'absolute-black', name: 'Absolute Black', material: 'granite', colours: ['black'], finishes: ['polished', 'honed', 'leathered', 'flamed'], thicknesses: [20, 30],
    applications: ['kitchen-countertops', 'exterior', 'commercial', 'flooring', 'staircases'], origin: 'India', availability: 'in-stock', collection: 'essentials', addedOn: '2025-11-02',
    summary: 'Uniform, deep black granite — minimal and precise.',
    description: 'Absolute Black is an exceptionally uniform black granite. Its quiet consistency suits minimal architecture, from leathered worktops to flamed exterior steps and paving.',
    veining: 'Virtually uniform; very fine crystalline grain.', character: ['Minimal', 'Uniform', 'Tough'], tone: '#121213', photos: ['kitchen-dark-stone', 'exterior-stone', 'commercial-interior'],
  },
  {
    slug: 'kashmir-white', name: 'Kashmir White', material: 'granite', colours: ['white', 'beige'], finishes: ['polished', 'honed', 'flamed'],
    applications: ['kitchen-countertops', 'flooring', 'exterior'], origin: 'India', availability: 'limited', collection: 'essentials', addedOn: '2026-02-26',
    summary: 'Soft white granite with garnet and grey flecks.',
    description: 'Kashmir White offers a soft, off-white ground punctuated by small burgundy garnets and grey crystals. Lighter than most granites, it brings brightness with granite practicality.',
    veining: 'Gentle movement with garnet and grey mineral flecks.', character: ['Soft', 'Bright', 'Practical'], tone: '#ddd8d1', photos: ['kitchen-warm', 'exterior-stone'],
  },
  {
    slug: 'tan-brown', name: 'Tan Brown', material: 'granite', colours: ['brown', 'black'], finishes: ['polished', 'leathered'],
    applications: ['kitchen-countertops', 'commercial', 'staircases'], origin: 'India', availability: 'in-stock', collection: 'essentials', addedOn: '2025-10-14',
    summary: 'Mahogany and black crystals in a dense, durable granite.',
    description: 'Tan Brown combines rounded mahogany-brown feldspar with black crystals for a rich, even pattern. Robust and easy to live with, it suits busy kitchens and commercial counters.',
    veining: 'Even crystalline pattern of brown and black grains.', character: ['Robust', 'Warm', 'Even'], tone: '#3a2822', photos: ['kitchen-dark-stone', 'restaurant-stone'],
  },
  {
    slug: 'blue-pearl', name: 'Blue Pearl', material: 'granite', colours: ['grey', 'multicolour'], finishes: ['polished'], thicknesses: [20, 30],
    applications: ['kitchen-countertops', 'commercial', 'exterior', 'feature-walls'], origin: 'Norway', availability: 'limited', collection: 'premium', addedOn: '2026-07-03',
    summary: 'Blue-grey larvikite with iridescent feldspar crystals.',
    description: 'Blue Pearl is a larvikite whose large feldspar crystals flash blue and silver as you move around them. Polished, it has an almost pearlescent depth — striking on facades and counters.',
    veining: 'Large crystals with a blue-silver iridescent play of light.', character: ['Iridescent', 'Cool', 'Distinctive'], tone: '#39424a', photos: ['commercial-interior', 'stone-wall-cladding'],
  },
  {
    slug: 'ubatuba', name: 'Ubatuba', material: 'granite', colours: ['green', 'black'], finishes: ['polished', 'leathered'],
    applications: ['kitchen-countertops', 'commercial'], origin: 'Brazil', availability: 'in-stock', collection: 'essentials', addedOn: '2025-09-30',
    summary: 'Deep green-black granite with gold and olive flecks.',
    description: 'Ubatuba is a dense, dark granite with an olive-green cast and occasional golden flecks. It brings depth to kitchens while remaining highly practical.',
    veining: 'Dark green-black crystals with scattered gold and olive grains.', character: ['Dark', 'Practical', 'Subtle'], tone: '#1e2620', photos: ['kitchen-dark-stone'],
  },
  {
    slug: 'colonial-gold', name: 'Colonial Gold', material: 'granite', colours: ['gold', 'beige'], finishes: ['polished', 'leathered'],
    applications: ['kitchen-countertops', 'flooring', 'staircases'], origin: 'Brazil', availability: 'in-stock', collection: 'classic', addedOn: '2026-01-07',
    summary: 'Golden-cream granite with burgundy and charcoal flecks.',
    description: 'Colonial Gold has a warm cream-to-gold ground with soft movement, burgundy garnets and charcoal crystals. A warm, welcoming granite for traditional kitchens and staircases.',
    veining: 'Soft golden movement with garnet and charcoal speckles.', character: ['Warm', 'Welcoming', 'Traditional'], tone: '#d3bc95', photos: ['kitchen-warm', 'staircase-stone'],
  },
  // ── Quartz ──
  {
    slug: 'arctic-white-quartz', name: 'Arctic White Quartz', material: 'quartz', colours: ['white'], finishes: ['polished', 'honed'], thicknesses: [12, 20, 30],
    applications: ['kitchen-countertops', 'bathroom-vanities', 'commercial'], origin: 'Engineered (manufactured)', availability: 'in-stock', collection: 'essentials', addedOn: '2026-04-02',
    summary: 'Clean, consistent white engineered quartz.',
    description: 'Arctic White Quartz is a bright, consistent engineered surface with a subtle fine-grain texture. Non-porous and low-maintenance, it is ideal for hard-working kitchens and commercial washrooms.',
    veining: 'No veining; very fine, uniform pale speckle.', character: ['Consistent', 'Clean', 'Low-maintenance'], tone: '#f3f3f1', photos: ['kitchen-warm', 'commercial-interior'],
  },
  {
    slug: 'calacatta-venus-quartz', name: 'Calacatta Venus Quartz', material: 'quartz', colours: ['white', 'grey'], finishes: ['polished', 'honed'], thicknesses: [12, 20, 30],
    applications: ['kitchen-countertops', 'bathroom-vanities', 'feature-walls'], origin: 'Engineered (manufactured)', availability: 'in-stock', collection: 'signature', isNew: true, featuredRank: 8, addedOn: '2026-11-04',
    summary: 'Marble-inspired quartz with soft, flowing grey veins.',
    description: 'Calacatta Venus Quartz interprets classic Calacatta veining in an engineered surface. Expect a crisp white ground and flowing grey veins with the practicality of quartz.',
    veining: 'Printed-through flowing grey veins with soft halos.', character: ['Practical', 'Elegant', 'Consistent'], tone: '#f4f3f0', photos: ['kitchen-marble-island', 'bathroom-marble'],
  },
  {
    slug: 'concrete-grey-quartz', name: 'Concrete Grey Quartz', material: 'quartz', colours: ['grey'], finishes: ['honed', 'polished'], thicknesses: [12, 20, 30],
    applications: ['kitchen-countertops', 'commercial', 'bathroom-vanities'], origin: 'Engineered (manufactured)', availability: 'in-stock', collection: 'essentials', addedOn: '2026-08-12',
    summary: 'Industrial concrete-look quartz with a soft cloud.',
    description: 'Concrete Grey Quartz offers the honest, industrial look of polished concrete with the stain resistance of an engineered surface. Particularly effective with timber and blackened steel.',
    veining: 'Soft clouding and fine light-and-dark aggregate.', character: ['Industrial', 'Calm', 'Hard-wearing'], tone: '#959491', photos: ['commercial-interior', 'kitchen-dark-stone'],
  },
  {
    slug: 'sahara-beige-quartz', name: 'Sahara Beige Quartz', material: 'quartz', colours: ['beige'], finishes: ['polished', 'honed'],
    applications: ['kitchen-countertops', 'bathroom-vanities'], origin: 'Engineered (manufactured)', availability: 'limited', collection: 'essentials', addedOn: '2026-05-25',
    summary: 'Warm sand-toned quartz with fine natural-look grain.',
    description: 'Sahara Beige Quartz brings warm sand tones and a fine, sandstone-like aggregate. A calm, practical surface for kitchens and family bathrooms.',
    veining: 'Fine sand-coloured aggregate, no veins.', character: ['Warm', 'Practical', 'Soft'], tone: '#d3c1a4', photos: ['kitchen-warm', 'bathroom-marble'],
  },
  {
    slug: 'midnight-sparkle-quartz', name: 'Midnight Sparkle Quartz', material: 'quartz', colours: ['black'], finishes: ['polished'],
    applications: ['kitchen-countertops', 'commercial', 'bathroom-vanities'], origin: 'Engineered (manufactured)', availability: 'in-stock', collection: 'essentials', addedOn: '2026-06-30',
    summary: 'Black quartz with a fine reflective fleck.',
    description: 'Midnight Sparkle Quartz is a deep black engineered surface with a subtle reflective fleck that catches light. Bold and practical for kitchens and bars.',
    veining: 'No veining; black ground with fine reflective particles.', character: ['Bold', 'Reflective', 'Practical'], tone: '#141518', photos: ['kitchen-dark-stone', 'restaurant-stone'],
  },
  // ── Quartzite ──
  {
    slug: 'taj-mahal', name: 'Taj Mahal Quartzite', material: 'quartzite', colours: ['beige', 'white', 'gold'], finishes: ['polished', 'honed', 'leathered'], thicknesses: [20, 30],
    applications: ['kitchen-countertops', 'bathroom-vanities', 'feature-walls', 'flooring'], origin: 'Brazil', availability: 'in-stock', collection: 'signature', featuredRank: 7, addedOn: '2026-08-21',
    summary: 'Creamy quartzite with soft golden-taupe veining.',
    description: 'Taj Mahal Quartzite has the soft, creamy warmth of marble with the hardness of quartzite. Gentle golden-taupe veins drift across a luminous ground — elegant, durable and endlessly liveable.',
    veining: 'Soft, diagonal golden-taupe veins with crystalline highlights.', character: ['Luminous', 'Durable', 'Warm'], tone: '#e3d6c2', photos: ['kitchen-marble-island', 'dining-interior', 'kitchen-warm'],
  },
  {
    slug: 'patagonia', name: 'Patagonia Quartzite', material: 'quartzite', colours: ['multicolour', 'beige'], finishes: ['polished', 'leathered'], thicknesses: [20, 30],
    applications: ['feature-walls', 'kitchen-countertops', 'hospitality'], origin: 'Brazil', availability: 'limited', collection: 'premium', featuredRank: 9, addedOn: '2026-07-19',
    summary: 'Translucent crystal fragments with gold and charcoal.',
    description: 'Patagonia Quartzite is a breathtaking breccia of translucent cream crystals, golden patches and charcoal fragments. Many slabs are translucent enough to be backlit — a true centrepiece stone.',
    veining: 'Fragmented crystalline pattern with dark and golden inclusions.', character: ['Exotic', 'Translucent', 'Statement'], tone: '#e6dccb', photos: ['hotel-lobby', 'feature-wall'],
  },
  {
    slug: 'fusion', name: 'Fusion Quartzite', material: 'quartzite', colours: ['multicolour', 'brown'], finishes: ['polished', 'leathered'],
    applications: ['feature-walls', 'kitchen-countertops', 'hospitality'], origin: 'Brazil', availability: 'on-request', collection: 'premium', isNew: true, addedOn: '2026-10-11',
    summary: 'Swirling blue, rust and cream — painterly quartzite.',
    description: 'Fusion Quartzite moves like a painting: waves of oceanic blue, rust and cream flow across each slab. An expressive stone for islands and feature walls where colour is the point.',
    veining: 'Broad swirling bands of blue, rust, cream and charcoal.', character: ['Painterly', 'Expressive', 'Colourful'], tone: '#7d6a5a', photos: ['kitchen-marble-island', 'luxury-interior-2'],
  },
  {
    slug: 'sea-pearl', name: 'Sea Pearl Quartzite', material: 'quartzite', colours: ['grey', 'green'], finishes: ['polished', 'leathered', 'honed'],
    applications: ['kitchen-countertops', 'bathroom-vanities', 'feature-walls'], origin: 'Brazil', availability: 'in-stock', collection: 'classic', addedOn: '2026-02-03',
    summary: 'Soft sea-grey quartzite with silvery veins.',
    description: 'Sea Pearl Quartzite has a soft grey-green ground with silvery-white veins and quiet movement. A refined, cool-toned quartzite for kitchens and bathrooms.',
    veining: 'Linear silvery veins and soft grey clouding.', character: ['Cool', 'Refined', 'Durable'], tone: '#a2a6a2', photos: ['bathroom-2', 'kitchen-warm'],
  },
  // ── Travertine ──
  {
    slug: 'ivory-travertine', name: 'Ivory Travertine', material: 'travertine', colours: ['beige', 'white'], finishes: ['honed', 'filled', 'tumbled', 'brushed'], thicknesses: [12, 20, 30],
    applications: ['flooring', 'exterior', 'bathroom-vanities', 'feature-walls'], origin: 'Turkey', availability: 'in-stock', collection: 'classic', featuredRank: 10, addedOn: '2026-05-08',
    summary: 'Pale ivory travertine with soft horizontal banding.',
    description: 'Ivory Travertine is a light, warm limestone-family stone with characteristic pores and gentle banding. Filled and honed it is smooth and serene; tumbled it brings a Mediterranean, sun-washed feel.',
    veining: 'Fine horizontal banding with natural pores.', character: ['Serene', 'Mediterranean', 'Textural'], tone: '#e9dfcd', photos: ['living-stone-floor', 'exterior-stone', 'bathroom-marble'],
  },
  {
    slug: 'classic-roman-travertine', name: 'Classic Roman Travertine', material: 'travertine', colours: ['beige', 'brown'], finishes: ['honed', 'filled', 'tumbled'],
    applications: ['flooring', 'exterior', 'feature-walls', 'staircases'], origin: 'Italy', availability: 'in-stock', collection: 'classic', addedOn: '2025-12-19',
    summary: 'Warm beige travertine with classic vein-cut texture.',
    description: 'Classic Roman Travertine shows the warm honey-beige tones and linear pores found in historic Roman architecture. A versatile stone for floors, facades and stairs.',
    veining: 'Linear vein-cut banding with open pores.', character: ['Historic', 'Warm', 'Linear'], tone: '#d4bd98', photos: ['staircase-stone', 'exterior-stone'],
  },
  {
    slug: 'silver-travertine', name: 'Silver Travertine', material: 'travertine', colours: ['grey'], finishes: ['honed', 'filled', 'brushed'],
    applications: ['flooring', 'feature-walls', 'bathroom-vanities', 'exterior'], origin: 'Turkey', availability: 'limited', collection: 'premium', addedOn: '2026-09-02',
    summary: 'Cool silver-grey travertine with linear banding.',
    description: 'Silver Travertine combines the textural pores of travertine with cool grey and silver bands. A contemporary choice for bathrooms and linear feature walls.',
    veining: 'Grey and silver horizontal bands with fine pores.', character: ['Contemporary', 'Cool', 'Linear'], tone: '#b7b3ab', photos: ['bathroom-2', 'stone-wall-cladding'],
  },
  {
    slug: 'noce-travertine', name: 'Noce Travertine', material: 'travertine', colours: ['brown'], finishes: ['tumbled', 'honed', 'filled'],
    applications: ['flooring', 'exterior', 'feature-walls'], origin: 'Turkey', availability: 'in-stock', collection: 'essentials', addedOn: '2026-03-15',
    summary: 'Walnut-brown travertine with layered tones.',
    description: 'Noce Travertine brings walnut and chestnut tones in layered bands. Tumbled, it has a rustic charm well-suited to terraces, courtyards and warm interiors.',
    veining: 'Layered brown and caramel bands with natural pores.', character: ['Rustic', 'Earthy', 'Layered'], tone: '#8e6d51', photos: ['exterior-stone', 'living-stone-floor'],
  },
  // ── Onyx ──
  {
    slug: 'honey-onyx', name: 'Honey Onyx', material: 'onyx', colours: ['gold', 'multicolour'], finishes: ['polished'], thicknesses: [20],
    applications: ['feature-walls', 'hospitality', 'commercial'], origin: 'Iran', availability: 'limited', collection: 'premium', featuredRank: 11, addedOn: '2026-06-22',
    summary: 'Translucent amber onyx — luminous when backlit.',
    description: 'Honey Onyx glows with amber, caramel and cream bands. Its translucency makes it a natural choice for backlit bars, reception desks and feature panels.',
    veining: 'Flowing amber and cream bands with a translucent depth.', character: ['Luminous', 'Translucent', 'Warm'], tone: '#e2b067', photos: ['hotel-lobby', 'restaurant-stone'],
  },
  {
    slug: 'green-onyx', name: 'Green Onyx', material: 'onyx', colours: ['green'], finishes: ['polished'], thicknesses: [20],
    applications: ['feature-walls', 'hospitality', 'bathroom-vanities'], origin: 'Pakistan', availability: 'on-request', collection: 'premium', addedOn: '2026-08-02',
    summary: 'Pale-to-deep green onyx with luminous banding.',
    description: 'Green Onyx moves from pale celadon to deep moss in soft, translucent bands. Spectacular as a backlit panel, vanity or bar front.',
    veining: 'Soft translucent bands in green tones.', character: ['Translucent', 'Botanical', 'Rare'], tone: '#8fb06d', photos: ['bathroom-2', 'hotel-lobby'],
  },
  {
    slug: 'white-onyx', name: 'White Onyx', material: 'onyx', colours: ['white', 'beige'], finishes: ['polished', 'honed'], thicknesses: [20],
    applications: ['feature-walls', 'bathroom-vanities', 'hospitality'], origin: 'Iran', availability: 'limited', collection: 'signature', isNew: true, addedOn: '2026-11-25',
    summary: 'Soft white onyx with cream waves and gentle glow.',
    description: 'White Onyx pairs creamy waves with a soft, almost pearlescent glow. Subtle in daylight and spectacular when backlit, it lends quiet luxury to bathrooms and suites.',
    veining: 'Cream and ivory waves with translucent highlights.', character: ['Quiet luxury', 'Soft', 'Glowing'], tone: '#eee6d9', photos: ['bathroom-marble', 'luxury-interior-2'],
  },
  // ── Limestone ──
  {
    slug: 'jura-grey-limestone', name: 'Jura Grey Limestone', material: 'limestone', colours: ['grey', 'beige'], finishes: ['honed', 'brushed', 'sandblasted'], thicknesses: [20, 30],
    applications: ['flooring', 'exterior', 'feature-walls', 'staircases'], origin: 'Germany', availability: 'in-stock', collection: 'classic', addedOn: '2026-04-11',
    summary: 'Blue-grey limestone with fossil inclusions.',
    description: 'Jura Grey Limestone is a dense, blue-grey limestone with fine fossil inclusions that reveal its marine origins. Honed or brushed, it is quietly architectural indoors and out.',
    veining: 'Fine fossil inclusions and subtle mottling.', character: ['Architectural', 'Fossil-rich', 'Quiet'], tone: '#a19d93', photos: ['stone-wall-cladding', 'living-stone-floor', 'exterior-stone'],
  },
  {
    slug: 'french-vanilla-limestone', name: 'French Vanilla Limestone', material: 'limestone', colours: ['beige', 'white'], finishes: ['honed', 'brushed', 'tumbled'],
    applications: ['flooring', 'bathroom-vanities', 'feature-walls'], origin: 'France', availability: 'limited', collection: 'classic', addedOn: '2026-01-28',
    summary: 'Soft vanilla limestone with an even, chalky texture.',
    description: 'French Vanilla Limestone is a soft, warm-white limestone with a fine, even texture. It ages gracefully into a gentle patina and suits calm, tactile interiors.',
    veining: 'Even fine grain with faint mottling.', character: ['Tactile', 'Soft', 'Graceful'], tone: '#e2d6bf', photos: ['living-stone-floor', 'bathroom-marble'],
  },
  // ── Sandstone ──
  {
    slug: 'rainbow-sandstone', name: 'Rainbow Sandstone', material: 'sandstone', colours: ['multicolour', 'beige'], finishes: ['honed', 'sandblasted', 'tumbled'], thicknesses: [20, 30],
    applications: ['exterior', 'feature-walls', 'flooring'], origin: 'India', availability: 'in-stock', collection: 'essentials', addedOn: '2026-07-27',
    summary: 'Sandstone with flowing ochre, rust and cream bands.',
    description: 'Rainbow Sandstone carries vivid ochre, rust, plum and cream bands formed by mineral-rich water through ancient sediment. A characterful stone for walls, cladding and terraces.',
    veining: 'Flowing wavy bands in warm earth colours.', character: ['Earthy', 'Expressive', 'Warm'], tone: '#c9955f', photos: ['exterior-stone', 'stone-wall-cladding'],
  },
  {
    slug: 'teakwood-sandstone', name: 'Teakwood Sandstone', material: 'sandstone', colours: ['brown', 'beige'], finishes: ['honed', 'sandblasted', 'tumbled'],
    applications: ['exterior', 'feature-walls', 'flooring'], origin: 'India', availability: 'in-stock', collection: 'essentials', addedOn: '2026-02-17',
    summary: 'Timber-like sandstone with linear brown striations.',
    description: 'Teakwood Sandstone has linear brown and cream striations reminiscent of timber grain. Durable and slip-conscious when textured, it is ideal for terraces and garden walls.',
    veining: 'Linear wood-like striations in brown and cream.', character: ['Natural', 'Linear', 'Outdoor-ready'], tone: '#c7a77c', photos: ['exterior-stone', 'stone-wall-cladding'],
  },
]

export const products: Product[] = seeds.map((s) => ({
  slug: s.slug,
  name: s.name,
  material: s.material,
  colours: s.colours,
  primaryColour: s.colours[0],
  finishes: s.finishes,
  thicknesses: s.thicknesses ?? [20, 30],
  applications: s.applications,
  origin: s.origin,
  availability: s.availability,
  collection: s.collection,
  isNew: s.isNew ?? false,
  featuredRank: s.featuredRank,
  addedOn: s.addedOn,
  summary: s.summary,
  description: s.description,
  veining: s.veining,
  character: s.character,
  care: careBy[s.material],
  tone: s.tone,
  images: stoneImages(s.slug),
  applicationPhotos: s.photos,
}))

export const productBySlug = new Map(products.map((p) => [p.slug, p]))

export function getProduct(slug: string | undefined): Product | undefined {
  return slug ? productBySlug.get(slug) : undefined
}
