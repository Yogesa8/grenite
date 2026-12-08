/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL for a future backend, e.g. https://api.example.com */
  readonly VITE_API_BASE_URL?: string
  /** When set, enquiries are POSTed here instead of the local demonstration service. */
  readonly VITE_ENQUIRY_API_URL?: string
  /** When set, newsletter sign-ups are POSTed here. */
  readonly VITE_NEWSLETTER_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
