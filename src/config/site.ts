// Central brand & business configuration.
// Replace these values with real company information before launch (see docs/INTEGRATION.md).
// Empty strings mean "not configured": the UI hides the related actions automatically.

export interface SocialLink {
  label: string
  href: string
}

export const siteConfig = {
  brand: {
    name: 'TerraStone',
    tagline: 'Nature, Refined by Design',
    shortDescription:
      'A curated house of marble, granite and natural stone — selected slab by slab for architects, designers and homeowners who build for the long term.',
    /** Used for <title> suffixes and Open Graph */
    siteUrl: 'https://www.example.com',
    locale: 'en_GB',
  },
  contact: {
    /** E.164 format, e.g. +441234567890 */
    phone: '',
    /** Display version of the phone number */
    phoneDisplay: '',
    email: '',
    /** WhatsApp number in international format without + or spaces, e.g. 441234567890 */
    whatsapp: '',
    showroomAddress: [] as string[],
    openingHours: [] as string[],
  },
  social: [] as SocialLink[],
  /**
   * When true the enquiry forms use the local demonstration service (localStorage only).
   * Set VITE_ENQUIRY_API_URL to connect a real backend; see src/services/api.ts.
   */
  demoMode: !import.meta.env.VITE_ENQUIRY_API_URL,
  legal: {
    companyName: 'TerraStone (demonstration brand)',
    lastUpdated: '2026-12-08',
  },
} as const

export const hasPhone = () => siteConfig.contact.phone.trim().length > 0
export const hasEmail = () => siteConfig.contact.email.trim().length > 0
export const hasWhatsApp = () => siteConfig.contact.whatsapp.trim().length > 0
export const hasShowroom = () => siteConfig.contact.showroomAddress.length > 0
