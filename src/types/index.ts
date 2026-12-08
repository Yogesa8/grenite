// Core domain types for the TerraStone frontend.
// Data lives in src/data; presentation components only consume these shapes.

export type MaterialSlug =
  | 'marble'
  | 'granite'
  | 'quartz'
  | 'quartzite'
  | 'travertine'
  | 'onyx'
  | 'limestone'
  | 'sandstone'

export type ColourSlug = 'white' | 'black' | 'grey' | 'beige' | 'brown' | 'green' | 'gold' | 'multicolour'

export type FinishSlug = 'polished' | 'honed' | 'leathered' | 'brushed' | 'flamed' | 'tumbled' | 'filled' | 'sandblasted'

export type ApplicationSlug =
  | 'kitchen-countertops'
  | 'bathroom-vanities'
  | 'flooring'
  | 'feature-walls'
  | 'staircases'
  | 'hospitality'
  | 'commercial'
  | 'exterior'

export type Availability = 'in-stock' | 'limited' | 'on-request'

export type CollectionSlug = 'signature' | 'classic' | 'premium' | 'essentials'

/** Home-page / mega-menu grouping; quartzite, limestone & sandstone sit under "natural stone". */
export type CollectionGroup = 'marble' | 'granite' | 'quartz' | 'travertine' | 'onyx' | 'natural-stone'

export interface SurfaceFinish {
  slug: FinishSlug
  name: string
  description: string
  /** Short handwritten-style note used in annotations. */
  note: string
}

export interface Colour {
  slug: ColourSlug
  name: string
  description: string
  /** Product whose texture represents this colour family. */
  swatchProduct: string
  /** Representative hex used for placeholders and fallbacks. */
  tone: string
}

export interface Application {
  slug: ApplicationSlug
  name: string
  description: string
  note: string
  photo: PhotoKey
  /** Project category opened when the application is chosen. */
  projectCategory: ProjectCategory
}

export interface StoneImages {
  slab: string
  slabSmall: string
  closeup: string
  closeupSmall: string
}

export interface Product {
  slug: string
  name: string
  material: MaterialSlug
  colours: ColourSlug[]
  primaryColour: ColourSlug
  finishes: FinishSlug[]
  thicknesses: number[]
  applications: ApplicationSlug[]
  /** Typical country of origin for the stone type (demonstration data). */
  origin: string
  availability: Availability
  collection: CollectionSlug
  isNew: boolean
  /** Lower ranks appear first under "Featured" sorting; undefined = not featured. */
  featuredRank?: number
  addedOn: string
  summary: string
  description: string
  veining: string
  character: string[]
  care: string[]
  /** Representative tone for loading placeholders. */
  tone: string
  images: StoneImages
  applicationPhotos: PhotoKey[]
}

export type Rating = 1 | 2 | 3 | 4 | 5

export interface MaterialProperty {
  rating: Rating
  label: string
  note: string
}

export interface Material {
  slug: MaterialSlug
  name: string
  family: 'natural' | 'engineered'
  group: CollectionGroup
  tagline: string
  overview: string
  formation: string
  appearance: string
  characteristics: string[]
  applications: ApplicationSlug[]
  maintenance: string[]
  advantages: string[]
  limitations: string[]
  finishes: FinishSlug[]
  properties: {
    durability: MaterialProperty
    porosity: MaterialProperty
    heatResistance: MaterialProperty
    scratchResistance: MaterialProperty
    maintenance: MaterialProperty
  }
  heroProduct: string
}

export type SlabStatus = 'available' | 'reserved' | 'incoming'

export interface Slab {
  /** Human-facing identification number, e.g. TS-CG-2417 */
  id: string
  slug: string
  productSlug: string
  lengthMm: number
  heightMm: number
  thicknessMm: number
  finish: FinishSlug
  status: SlabStatus
  collection: CollectionSlug
  bookmatched: boolean
  /** Slab id of the bookmatched partner (mirror image). */
  pairSlug?: string
  lot: string
  arrivedOn: string
  /** Used by the asset pipeline to render a unique vein pattern. */
  seed: number
  /** Second slab of a bookmatched pair: rendered as the mirror image of its partner. */
  mirrored?: boolean
  image: string
  imageSmall: string
  /** 2800px render for zooming / the Slab Explorer loupe */
  imageLarge: string
}

export type ProjectCategory =
  | 'residential'
  | 'commercial'
  | 'kitchen'
  | 'bathroom'
  | 'flooring'
  | 'wall-cladding'
  | 'hospitality'
  | 'luxury-interiors'

export interface Project {
  slug: string
  title: string
  categories: ProjectCategory[]
  location: string
  year: number
  summary: string
  overview: string
  approach: string
  scope: string[]
  materials: string[]
  cover: PhotoKey
  gallery: PhotoKey[]
  /** Layout hint for masonry compositions */
  orientation: 'portrait' | 'landscape' | 'square'
}

export interface Photo {
  key: PhotoKey
  alt: string
  width: number
  height: number
  /** Base path without size suffix, e.g. /images/photos/kitchen-marble-island */
  base: string
  sizes: number[]
  tone: string
}

export type PhotoKey = string

export type CustomerType = 'homeowner' | 'architect' | 'interior-designer' | 'builder' | 'contractor' | 'dealer'

export type RequestType = 'general' | 'quote' | 'sample' | 'slab' | 'consultation'

export interface EnquiryItem {
  kind: 'product' | 'slab'
  slug: string
  name: string
  finish?: FinishSlug
  thicknessMm?: number
}

export interface Enquiry {
  requestType: RequestType
  fullName: string
  email: string
  phone: string
  company?: string
  city: string
  customerType: CustomerType
  projectType: string
  material: string
  items: EnquiryItem[]
  quantity: string
  finish: string
  message: string
  consent: boolean
}

export interface StoredEnquiry extends Enquiry {
  reference: string
  createdAt: string
  /** Always true in the frontend-only build: nothing was sent to the company. */
  demonstration: true
}

export interface ShortlistItem {
  kind: 'product' | 'slab'
  slug: string
  addedAt: string
  finish?: FinishSlug
  thicknessMm?: number
}

export type VisualizerRoom = 'kitchen' | 'bathroom' | 'living' | 'lobby'
export type VisualizerSurface = 'floor' | 'countertop' | 'wall'

export interface VisualizerSelection {
  room: VisualizerRoom
  surface: VisualizerSurface
  /** Product slug applied per surface. */
  applied: Partial<Record<VisualizerSurface, string>>
}

export interface Testimonial {
  quote: string
  name: string
  role: string
  project: string
}

export interface SearchResult {
  type: 'product' | 'material' | 'project' | 'slab' | 'page'
  title: string
  subtitle: string
  href: string
  image?: string
  tone?: string
}
