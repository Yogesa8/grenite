import type { ReactNode } from 'react'
import type { Crumb } from '../ui/Breadcrumbs'
import { PageHeader } from '../ui/PageHeader'
import { DemoNotice } from '../ui/Misc'
import { siteConfig } from '../../config/site'
import { formatDate } from '../../utils/format'

export interface LegalSection {
  id: string
  title: string
  body: ReactNode
}

/** Shared layout for the privacy and terms pages: sticky contents list beside numbered sections. */
export function LegalPage({ crumbs, eyebrow, title, intro, sections }: { crumbs: Crumb[]; eyebrow: string; title: string[]; intro: ReactNode; sections: LegalSection[] }) {
  return (
    <>
      <PageHeader crumbs={crumbs} eyebrow={eyebrow} title={title} italicLine={1} intro={intro} note={`last updated ${formatDate(siteConfig.legal.lastUpdated)}`} />
      <div className="container-x grid gap-12 py-16 lg:grid-cols-12 lg:py-24">
        <nav aria-label="On this page" className="min-w-0 lg:col-span-3">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <p className="eyebrow">On this page</p>
            <ol className="mt-4 space-y-2 text-sm">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="group flex gap-3 text-graphite hover:text-ink">
                    <span className="hand w-6 shrink-0 text-lg leading-5 text-terracotta-ink">{String(i + 1).padStart(2, '0')}</span>
                    <span className="link-underline">{s.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>
        <div className="min-w-0 lg:col-span-8 lg:col-start-5">
          <DemoNotice>
            {siteConfig.legal.companyName} is a demonstration website. These terms describe how this site actually behaves; replace them with text reviewed by your legal adviser before the site is used for a real business.
          </DemoNotice>
          <div className="mt-12 space-y-14">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-[calc(var(--header-h)+1.5rem)] border-t border-ink/15 pt-6">
                <h2 id={`${s.id}-title`} className="flex items-baseline gap-4 font-serif text-3xl text-ink">
                  <span className="hand text-2xl text-terracotta-ink">{String(i + 1).padStart(2, '0')}</span>
                  {s.title}
                </h2>
                <div className="legal-prose mt-5 max-w-[68ch] space-y-4 leading-relaxed text-graphite [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4 [&_li]:pl-1 [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                  {s.body}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
