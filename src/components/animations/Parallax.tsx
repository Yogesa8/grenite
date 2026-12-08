import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useMotion } from '../../context/MotionContext'
import { cn } from '../../utils/format'

gsap.registerPlugin(ScrollTrigger)

interface ParallaxProps {
  children: ReactNode
  className?: string
  /** Total vertical travel in percent of the element height (positive = moves up while scrolling). */
  amount?: number
  /** Only run on desktop-class pointers (saves battery on touch devices). */
  desktopOnly?: boolean
}

/** Controlled scroll parallax using a scrubbed transform — no layout work. */
export function Parallax({ children, className, amount = 12, desktopOnly = true }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { reducedMotion, finePointer } = useMotion()

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || reducedMotion || (desktopOnly && !finePointer)) return
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { yPercent: amount / 2 }, { yPercent: -amount / 2, ease: 'none', scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true } })
    }, el)
    return () => ctx.revert()
  }, [amount, reducedMotion, finePointer, desktopOnly])

  return (
    <div ref={ref} className={cn('will-transform', className)}>
      {children}
    </div>
  )
}
