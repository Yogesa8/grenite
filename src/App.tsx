import { lazy, type ReactNode } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { RouteError } from './components/layout/RouteError'
import { MotionProvider } from './context/MotionContext'
import { ToastProvider } from './context/ToastContext'
import { ShortlistProvider } from './context/ShortlistContext'
import { EnquiryProvider } from './context/EnquiryContext'

// Route-based code splitting: every page is its own chunk.
const HomePage = lazy(() => import('./pages/HomePage'))
const ProductsPage = lazy(() => import('./pages/ProductsPage'))
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'))
const MaterialsPage = lazy(() => import('./pages/MaterialsPage'))
const MaterialDetailPage = lazy(() => import('./pages/MaterialDetailPage'))
const MaterialComparePage = lazy(() => import('./pages/MaterialComparePage'))
const SlabsPage = lazy(() => import('./pages/SlabsPage'))
const SlabDetailPage = lazy(() => import('./pages/SlabDetailPage'))
const ColoursPage = lazy(() => import('./pages/ColoursPage'))
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'))
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'))
const VisualizerPage = lazy(() => import('./pages/VisualizerPage'))
const ShortlistPage = lazy(() => import('./pages/ShortlistPage'))
const ComparePage = lazy(() => import('./pages/ComparePage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'))
const TermsPage = lazy(() => import('./pages/TermsPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionProvider>
      <ToastProvider>
        <ShortlistProvider>
          <EnquiryProvider>{children}</EnquiryProvider>
        </ShortlistProvider>
      </ToastProvider>
    </MotionProvider>
  )
}

export const routes = [
  {
    element: (
      <Providers>
        <Layout />
      </Providers>
    ),
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/products', element: <ProductsPage /> },
      { path: '/products/:slug', element: <ProductDetailPage /> },
      { path: '/materials', element: <MaterialsPage /> },
      { path: '/materials/compare', element: <MaterialComparePage /> },
      { path: '/materials/:slug', element: <MaterialDetailPage /> },
      { path: '/slabs', element: <SlabsPage /> },
      { path: '/slabs/:slug', element: <SlabDetailPage /> },
      { path: '/colours', element: <ColoursPage /> },
      { path: '/projects', element: <ProjectsPage /> },
      { path: '/projects/:slug', element: <ProjectDetailPage /> },
      { path: '/visualizer', element: <VisualizerPage /> },
      { path: '/shortlist', element: <ShortlistPage /> },
      { path: '/compare', element: <ComparePage /> },
      { path: '/about', element: <AboutPage /> },
      { path: '/contact', element: <ContactPage /> },
      { path: '/privacy-policy', element: <PrivacyPage /> },
      { path: '/terms', element: <TermsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

const router = createBrowserRouter(routes)

export default function App() {
  return <RouterProvider router={router} />
}
