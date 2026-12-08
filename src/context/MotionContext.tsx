import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useFinePointer, usePrefersReducedMotion } from '../hooks/useMediaQuery'

gsap.registerPlugin(ScrollTrigger)

interface MotionState {
  lenis: Lenis | null
  /** User asked for reduced motion: skip decorative animation, show final states. */
  reducedMotion: boolean
  /** Desktop-class pointer — enables parallax-on-cursor and magnetic effects. */
  finePointer: boolean
}

const MotionContext = createContext<MotionState>({ lenis: null, reducedMotion: false, finePointer: false })

export function MotionProvider({ children }: { children: ReactNode }) {
  const reducedMotion = usePrefersReducedMotion()
  const finePointer = useFinePointer()
  const [lenis, setLenis] = useState<Lenis | null>(null)

  useEffect(() => {
    document.documentElement.dataset.motion = reducedMotion ? 'reduced' : 'full'
    // Smooth scrolling only for desktop pointers without a reduced-motion preference.
    if (reducedMotion || !finePointer) return
    const instance = new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), autoRaf: false })
    instance.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    setLenis(instance)
    return () => {
      gsap.ticker.remove(tick)
      instance.destroy()
      setLenis(null)
    }
  }, [reducedMotion, finePointer])

  return <MotionContext.Provider value={{ lenis, reducedMotion, finePointer }}>{children}</MotionContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useMotion = () => useContext(MotionContext)
