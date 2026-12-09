import { Link } from 'react-router-dom'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { breadcrumbJsonLd, type Crumb } from '../components/ui/Breadcrumbs'
import { LegalPage, type LegalSection } from '../components/legal/LegalPage'
import { hasEmail, siteConfig } from '../config/site'

const crumbs: Crumb[] = [{ label: 'Privacy Policy', to: '/privacy-policy' }]

const storageKeys: [string, string][] = [
  ['terrastone:shortlist', 'Stones and slabs you save to your shortlist, with the finish and thickness you chose.'],
  ['terrastone:compare', 'Up to three stones selected for side-by-side comparison.'],
  ['terrastone:recent-searches', 'Your last few search terms, so they can be offered again.'],
  ['terrastone:demo-enquiries', 'Enquiries submitted while the site is in demonstration mode (see below).'],
  ['terrastone:demo-newsletter', 'Email addresses entered in the newsletter form in demonstration mode.'],
]

export default function PrivacyPage() {
  useDocumentMeta({
    title: 'Privacy Policy',
    description: 'What this website stores in your browser, what happens to enquiries, and the choices you have.',
    jsonLd: breadcrumbJsonLd(crumbs),
  })
  const demo = siteConfig.demoMode

  const sections: LegalSection[] = [
    {
      id: 'summary',
      title: 'In short',
      body: (
        <>
          <p>
            This website does not use advertising or analytics cookies and does not load tracking scripts. Fonts and images are served from this site itself, so browsing it does not send your activity to third parties.
          </p>
          <p>
            Information you choose to give us — an enquiry, a newsletter sign-up — is handled as described below.{' '}
            {demo ? <strong>The site is currently in demonstration mode: nothing you submit leaves your browser.</strong> : 'Enquiries are sent securely to our enquiry system so we can reply.'}
          </p>
        </>
      ),
    },
    {
      id: 'browser-storage',
      title: 'What is stored in your browser',
      body: (
        <>
          <p>To make the shortlist, comparison and search work without an account, the site keeps a few items in your browser’s local storage. They never leave your device unless you send them to us in an enquiry.</p>
          <ul>
            {storageKeys.map(([k, v]) => (
              <li key={k}>
                <code className="text-ink">{k}</code> — {v}
              </li>
            ))}
          </ul>
          <p>You can remove them at any time by clearing the shortlist, or by clearing this site’s data in your browser settings.</p>
        </>
      ),
    },
    {
      id: 'enquiries',
      title: 'Enquiries and sample requests',
      body: demo ? (
        <>
          <p>
            In demonstration mode the enquiry form validates your details and saves the enquiry <strong>only in your browser</strong>, so you can see how the process works. No email is sent and no one receives it. You can review and delete saved
            demonstration enquiries on the <Link to="/contact">contact page</Link>.
          </p>
          <p>When the site owner connects a real enquiry service, this section will describe who receives your enquiry, why, and how long it is kept.</p>
        </>
      ) : (
        <>
          <p>
            When you send an enquiry we receive the details you enter — name, contact details, city, project information, the stones you attach and your message — and use them only to respond to your request, prepare samples or quotations, and
            arrange consultations.
          </p>
          <p>We do not sell your information. Enquiries are kept only as long as needed to handle your request and any project that follows, and for record-keeping required by law.</p>
        </>
      ),
    },
    {
      id: 'newsletter',
      title: 'Newsletter',
      body: <p>The newsletter form only stores your email address after you submit it{demo ? ', and in demonstration mode it stays in your browser.' : '. Every email includes a link to unsubscribe.'} We will never add you without your action.</p>,
    },
    {
      id: 'rights',
      title: 'Your choices and rights',
      body: (
        <>
          <p>You can ask to see, correct or delete personal information we hold about you, and you can withdraw consent to be contacted at any time.</p>
          <p>
            {hasEmail() ? (
              <>
                Write to <a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a> and we will respond.
              </>
            ) : (
              <>
                Use the <Link to="/contact">contact page</Link> to reach us.
              </>
            )}
          </p>
        </>
      ),
    },
    {
      id: 'changes',
      title: 'Changes to this policy',
      body: <p>If the way this site handles information changes — for example when a live enquiry service is connected — this page will be updated and the date at the top will change.</p>,
    },
  ]

  return <LegalPage crumbs={crumbs} eyebrow="Privacy" title={['Privacy,', 'plainly put.']} intro="What this site keeps, where it lives, and what happens when you get in touch." sections={sections} />
}
