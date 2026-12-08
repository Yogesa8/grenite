import { useEffect } from 'react'
import { siteConfig } from '../config/site'

interface Meta {
  title: string
  description: string
  image?: string
  /** JSON-LD structured data objects */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
  type?: 'website' | 'article' | 'product'
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

/** Sets unique title, meta description, Open Graph tags, canonical URL and optional JSON-LD per page. */
export function useDocumentMeta({ title, description, image, jsonLd, type = 'website' }: Meta) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : ''
  useEffect(() => {
    const full = title === siteConfig.brand.name ? `${title} — ${siteConfig.brand.tagline}` : `${title} | ${siteConfig.brand.name}`
    document.title = full
    const url = `${siteConfig.brand.siteUrl}${window.location.pathname}`
    const img = `${siteConfig.brand.siteUrl}${image ?? '/images/og-default.jpg'}`
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', full)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:type', type)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:image', img)
    setMeta('property', 'og:site_name', siteConfig.brand.name)
    setMeta('name', 'twitter:card', 'summary_large_image')
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = url
    const id = 'page-jsonld'
    document.getElementById(id)?.remove()
    if (ld) {
      const s = document.createElement('script')
      s.type = 'application/ld+json'
      s.id = id
      s.textContent = ld
      document.head.appendChild(s)
    }
  }, [title, description, image, ld, type])
}
