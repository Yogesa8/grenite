import { Link } from 'react-router-dom'
import { siteConfig } from '../../config/site'
import { cn } from '../../utils/format'

export interface Crumb {
  label: string
  to?: string
}

export function Breadcrumbs({ items, className, inverted }: { items: Crumb[]; className?: string; inverted?: boolean }) {
  const all: Crumb[] = [{ label: 'Home', to: '/' }, ...items]
  return (
    <nav aria-label="Breadcrumb" className={cn('text-xs', className)}>
      <ol className={cn('flex flex-wrap items-center gap-x-2 gap-y-1 uppercase tracking-[0.16em]', inverted ? 'text-limestone/75' : 'text-graphite')}>
        {all.map((c, i) => {
          const last = i === all.length - 1
          return (
            <li key={`${c.label}-${i}`} className="flex items-center gap-2">
              {c.to && !last ? (
                <Link to={c.to} className={cn('link-underline', inverted ? 'hover:text-ivory' : 'hover:text-ink')}>
                  {c.label}
                </Link>
              ) : (
                <span aria-current={last ? 'page' : undefined} className={inverted ? 'text-ivory' : 'text-ink'}>
                  {c.label}
                </span>
              )}
              {!last && <span aria-hidden>/</span>}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** BreadcrumbList structured data for useDocumentMeta. */
export function breadcrumbJsonLd(items: Crumb[]) {
  const all: Crumb[] = [{ label: 'Home', to: '/' }, ...items]
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: all.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.label,
      ...(c.to ? { item: `${siteConfig.brand.siteUrl}${c.to}` } : {}),
    })),
  }
}
