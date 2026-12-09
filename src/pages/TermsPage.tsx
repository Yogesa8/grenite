import { Link } from 'react-router-dom'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { breadcrumbJsonLd, type Crumb } from '../components/ui/Breadcrumbs'
import { LegalPage, type LegalSection } from '../components/legal/LegalPage'
import { photoCredits } from '../data/photos'
import { siteConfig } from '../config/site'

const crumbs: Crumb[] = [{ label: 'Terms & Conditions', to: '/terms' }]

export default function TermsPage() {
  useDocumentMeta({
    title: 'Terms & Conditions',
    description: 'Terms for using this website, the nature of natural stone, illustrative previews and image credits.',
    jsonLd: breadcrumbJsonLd(crumbs),
  })
  const credits = [...photoCredits].sort((a, b) => a.title.localeCompare(b.title))

  const sections: LegalSection[] = [
    {
      id: 'about-site',
      title: 'About this website',
      body: (
        <p>
          This website is operated as {siteConfig.legal.companyName}. Product names, slab inventory, project stories and testimonials shown here are illustrative content for a demonstration and are labelled as such where they appear. They are not
          offers, and no stone can be bought or reserved through the site.
        </p>
      ),
    },
    {
      id: 'natural-stone',
      title: 'Natural stone varies',
      body: (
        <>
          <p>
            Marble, granite, quartzite, onyx, travertine and other natural stones are formed over geological time. Colour, veining, crystal size, pitting and fissures vary from block to block and from slab to slab — that variation is part of the
            material.
          </p>
          <ul>
            <li>Images, swatches and the Material Studio show the character of a stone, not the exact piece you will receive.</li>
            <li>Screen colour depends on your display and lighting. Always approve physical samples, and where it matters, the actual slab.</li>
            <li>Technical figures and material ratings are general guidance. Confirm suitability for your application with a qualified fabricator or specifier.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'previews',
      title: 'Material Studio and downloads',
      body: (
        <p>
          The <Link to="/visualizer">Material Studio</Link>, bookmatch previews and downloadable specification sheets are visual and planning aids. They are illustrative: they are not drawings, measurements or quotations, and do not form part of
          any contract.
        </p>
      ),
    },
    {
      id: 'enquiries',
      title: 'Enquiries and quotations',
      body: (
        <p>
          {siteConfig.demoMode
            ? 'In demonstration mode, enquiries are stored in your browser only and are not received by anyone. '
            : 'Sending an enquiry does not create an order. '}
          Any real quotation, sample dispatch or slab reservation would be confirmed separately in writing with its own terms.
        </p>
      ),
    },
    {
      id: 'use',
      title: 'Using the content',
      body: (
        <p>
          You are welcome to share links, save shortlists and download preview images for your own project planning. Photographs remain the property of their creators and are used under the licences listed below; please do not republish them
          from this site.
        </p>
      ),
    },
    {
      id: 'image-credits',
      title: 'Image credits',
      body: (
        <>
          <p>
            Photographs are used under the licences shown. Product stone textures, slab images and bookmatched pairs are generated for this website from procedural stone recipes and represent the character of each stone, not a specific
            slab. Illustrations are original drawings made for this site.
          </p>
          <ul className="!list-none !pl-0 divide-y divide-ink/10 border-y border-ink/10 text-sm">
            {credits.map((c) => (
              <li key={c.key} className="grid gap-1 py-3 !pl-0 sm:grid-cols-[1fr_auto] sm:gap-6">
                <span className="text-ink">{c.title}</span>
                <span>
                  {c.pageUrl ? (
                    <a href={c.pageUrl} target="_blank" rel="noopener noreferrer">
                      {c.author}, {c.source}
                    </a>
                  ) : (
                    <>
                      {c.author}
                      {c.source ? `, ${c.source}` : ''}
                    </>
                  )}{' '}
                  · {c.license}
                </span>
              </li>
            ))}
          </ul>
        </>
      ),
    },
  ]

  return <LegalPage crumbs={crumbs} eyebrow="Terms" title={['Terms', '& conditions.']} intro="The ground rules for using this site — and an honest note on what natural stone, and a screen, can and cannot show." sections={sections} />
}
