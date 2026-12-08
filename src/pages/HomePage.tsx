import { siteConfig } from '../config/site'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { Hero } from '../components/home/Hero'
import { StorySection } from '../components/home/StorySection'
import { CollectionsSection } from '../components/home/CollectionsSection'
import { ProcessSection } from '../components/home/ProcessSection'
import { FeaturedSlabs } from '../components/home/FeaturedSlabs'
import { SketchToSpace } from '../components/home/SketchToSpace'
import { ColourExplorer } from '../components/home/ColourExplorer'
import { ApplicationsSection } from '../components/home/ApplicationsSection'
import { FeaturedProjects } from '../components/home/FeaturedProjects'
import { WhyUs } from '../components/home/WhyUs'
import { Testimonials } from '../components/home/Testimonials'
import { CtaDesk } from '../components/home/CtaDesk'

export default function HomePage() {
  const { brand } = siteConfig
  useDocumentMeta({
    title: brand.name,
    description: 'Timeless marble, granite, quartzite and natural stone, thoughtfully selected to transform extraordinary spaces. Explore collections, slabs, colours and projects.',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: brand.name,
        url: brand.siteUrl,
        slogan: brand.tagline,
        description: brand.shortDescription,
        logo: `${brand.siteUrl}/favicon.svg`,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: brand.name,
        url: brand.siteUrl,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${brand.siteUrl}/products?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  })

  return (
    <>
      <Hero />
      <StorySection />
      <CollectionsSection />
      <ProcessSection />
      <FeaturedSlabs />
      <SketchToSpace />
      <ColourExplorer />
      <ApplicationsSection />
      <FeaturedProjects />
      <WhyUs />
      <Testimonials />
      <CtaDesk />
    </>
  )
}
