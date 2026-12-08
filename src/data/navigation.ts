import type { ColourSlug } from '../types/index.ts'
import { stoneImages } from './products.ts'
import { colours } from './taxonomy.ts'

export interface NavLink {
  label: string
  to: string
  description?: string
  image?: string
}

export interface NavItem {
  id: string
  label: string
  to: string
  /** Route prefix used for active highlighting */
  match?: string
  kind?: 'link' | 'dropdown' | 'mega' | 'colours'
  links?: NavLink[]
  feature?: { title: string; text: string; to: string; image: string; note: string }
}

export const mainNav: NavItem[] = [
  { id: 'home', label: 'Home', to: '/', kind: 'link' },
  {
    id: 'products',
    label: 'Products',
    to: '/products',
    match: '/products',
    kind: 'mega',
    links: [
      { label: 'Marble', to: '/products?material=marble', description: 'Veined, luminous, singular', image: stoneImages('calacatta-gold').closeupSmall },
      { label: 'Granite', to: '/products?material=granite', description: 'Crystalline and hard-wearing', image: stoneImages('black-galaxy').closeupSmall },
      { label: 'Quartz', to: '/products?material=quartz', description: 'Consistent, low-maintenance', image: stoneImages('calacatta-venus-quartz').closeupSmall },
      { label: 'Travertine', to: '/products?material=travertine', description: 'Porous, warm, Mediterranean', image: stoneImages('ivory-travertine').closeupSmall },
      { label: 'Onyx', to: '/products?material=onyx', description: 'Translucent and theatrical', image: stoneImages('honey-onyx').closeupSmall },
      { label: 'Natural Stone', to: '/products?material=quartzite,limestone,sandstone', description: 'Quartzite, limestone, sandstone', image: stoneImages('taj-mahal').closeupSmall },
    ],
    feature: {
      title: 'View all products',
      text: 'Browse the complete demonstration catalogue with filters for colour, finish and application.',
      to: '/products',
      image: stoneImages('statuario-venato').closeupSmall,
      note: '37 stones · 8 materials',
    },
  },
  {
    id: 'materials',
    label: 'Materials',
    to: '/materials',
    match: '/materials',
    kind: 'dropdown',
    links: [
      { label: 'Natural Marble', to: '/materials/marble' },
      { label: 'Natural Granite', to: '/materials/granite' },
      { label: 'Engineered Quartz', to: '/materials/quartz' },
      { label: 'Limestone', to: '/materials/limestone' },
      { label: 'Sandstone', to: '/materials/sandstone' },
      { label: 'Material Comparison', to: '/materials/compare' },
      { label: 'Surface Finishes', to: '/materials#finishes' },
    ],
  },
  {
    id: 'slabs',
    label: 'Slabs',
    to: '/slabs',
    match: '/slabs',
    kind: 'dropdown',
    links: [
      { label: 'All Slabs', to: '/slabs' },
      { label: 'Available Slabs', to: '/slabs?status=available' },
      { label: 'New Arrivals', to: '/slabs?sort=newest' },
      { label: 'Premium Collection', to: '/slabs?collection=premium' },
      { label: 'Bookmatched Slabs', to: '/slabs?bookmatched=1' },
    ],
  },
  {
    id: 'colours',
    label: 'Colours',
    to: '/colours',
    match: '/colours',
    kind: 'colours',
    links: colours.map((c) => ({
      label: c.name,
      to: `/colours?colour=${c.slug}`,
      image: stoneImages(c.swatchProduct).closeupSmall,
      description: c.tone,
    })),
  },
  {
    id: 'projects',
    label: 'Project Gallery',
    to: '/projects',
    match: '/projects',
    kind: 'dropdown',
    links: [
      { label: 'Residential', to: '/projects?category=residential' },
      { label: 'Commercial', to: '/projects?category=commercial' },
      { label: 'Kitchen', to: '/projects?category=kitchen' },
      { label: 'Bathroom', to: '/projects?category=bathroom' },
      { label: 'Flooring', to: '/projects?category=flooring' },
      { label: 'Wall Cladding', to: '/projects?category=wall-cladding' },
      { label: 'Luxury Interiors', to: '/projects?category=luxury-interiors' },
    ],
  },
  { id: 'about', label: 'About Us', to: '/about', match: '/about', kind: 'link' },
  { id: 'contact', label: 'Contact', to: '/contact', match: '/contact', kind: 'link' },
]

export const colourHref = (slug: ColourSlug) => `/colours?colour=${slug}`

export const footerNav = {
  products: [
    { label: 'Marble', to: '/products?material=marble' },
    { label: 'Granite', to: '/products?material=granite' },
    { label: 'Quartz', to: '/products?material=quartz' },
    { label: 'Travertine', to: '/products?material=travertine' },
    { label: 'Onyx', to: '/products?material=onyx' },
    { label: 'Slab inventory', to: '/slabs' },
    { label: 'The Material Studio', to: '/visualizer' },
  ],
  materials: [
    { label: 'Natural Marble', to: '/materials/marble' },
    { label: 'Natural Granite', to: '/materials/granite' },
    { label: 'Quartzite', to: '/materials/quartzite' },
    { label: 'Limestone', to: '/materials/limestone' },
    { label: 'Compare materials', to: '/materials/compare' },
    { label: 'Colour explorer', to: '/colours' },
  ],
  projects: [
    { label: 'Residential', to: '/projects?category=residential' },
    { label: 'Commercial', to: '/projects?category=commercial' },
    { label: 'Hospitality', to: '/projects?category=hospitality' },
    { label: 'Kitchens', to: '/projects?category=kitchen' },
    { label: 'Bathrooms', to: '/projects?category=bathroom' },
    { label: 'All projects', to: '/projects' },
  ],
}
