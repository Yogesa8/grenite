import { Suspense, useEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Header } from './Header'
import { Footer } from './Footer'
import { PageTransition } from '../animations/PageTransition'
import { useMotion } from '../../context/MotionContext'
import { LogoMark } from '../illustrations/Sketches'

export function PageLoader() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center pt-[var(--header-h)]" role="status" aria-label="Loading page">
      <LogoMark className="h-12 w-12 animate-pulse text-graphite" />
    </div>
  )
}

export function Layout() {
  const location = useLocation()
  const { lenis } = useMotion()

  // Keep Lenis & ScrollTrigger in sync after each navigation; honour #hash targets once content renders.
  useEffect(() => {
    let frame = 0
    let tries = 0
    const settle = () => {
      lenis?.resize()
      ScrollTrigger.refresh()
    }
    const t = window.setTimeout(settle, 120)
    if (location.hash) {
      const id = decodeURIComponent(location.hash.slice(1))
      const seek = () => {
        const el = document.getElementById(id)
        if (el) {
          if (lenis) lenis.scrollTo(el, { offset: -90, immediate: true })
          else el.scrollIntoView()
        } else if (tries++ < 60) frame = requestAnimationFrame(seek)
      }
      frame = requestAnimationFrame(seek)
    }
    return () => {
      window.clearTimeout(t)
      cancelAnimationFrame(frame)
    }
  }, [location.pathname, location.hash, lenis])

  return (
    <>
      <Header />
      <main id="main" tabIndex={-1} className="min-h-[60vh] outline-none">
        <Suspense fallback={<PageLoader />}>
          <PageTransition key={location.pathname}>
            <Outlet />
          </PageTransition>
        </Suspense>
      </main>
      <Footer />
      {/* Restore per-path scroll positions on back/forward; filter changes (search params) keep position. */}
      <ScrollRestoration getKey={(loc) => loc.pathname} />
    </>
  )
}
