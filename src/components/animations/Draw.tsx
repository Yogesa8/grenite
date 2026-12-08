import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useMotion } from '../../context/MotionContext'
import { cn } from '../../utils/format'

gsap.registerPlugin(ScrollTrigger)

const SELECTOR = 'path, line, polyline, polygon, circle, ellipse, rect'

interface DrawProps {
  children: ReactNode
  className?: string
  /** 'mount' draws immediately, 'scroll' when the element enters the viewport, 'scrub' ties progress to scroll. */
  trigger?: 'mount' | 'scroll' | 'scrub'
  delay?: number
  duration?: number
  stagger?: number
  /** ScrollTrigger start, e.g. 'top 80%' */
  start?: string
  end?: string
  as?: 'div' | 'span'
  ariaHidden?: boolean
}

/**
 * Progressively draws every stroked SVG shape inside its children, like a pencil line.
 * Shapes marked with data-nodraw are left untouched; data-fill shapes fade in instead.
 */
export function Draw({ children, className, trigger = 'scroll', delay = 0, duration = 1.6, stagger = 0.08, start = 'top 82%', end = 'bottom 40%', as = 'div', ariaHidden = true }: DrawProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { reducedMotion } = useMotion()

  useLayoutEffect(() => {
    const root = ref.current
    if (!root || reducedMotion) return
    const ctx = gsap.context(() => {
      const shapes = Array.from(root.querySelectorAll<SVGGeometryElement>(SELECTOR)).filter((el) => !el.closest('[data-nodraw]') && !el.hasAttribute('data-fill'))
      const fills = root.querySelectorAll<SVGElement>('[data-fill]')
      shapes.forEach((el) => {
        let len = 0
        try {
          len = el.getTotalLength()
        } catch {
          len = 0
        }
        if (!len) return
        el.style.strokeDasharray = `${len} ${len}`
        el.style.strokeDashoffset = `${len}`
      })
      const tl = gsap.timeline({
        delay,
        paused: trigger !== 'mount',
        scrollTrigger:
          trigger === 'scroll'
            ? { trigger: root, start, once: true }
            : trigger === 'scrub'
              ? { trigger: root, start, end, scrub: 0.8 }
              : undefined,
      })
      tl.to(shapes, { strokeDashoffset: 0, duration, ease: 'power2.inOut', stagger })
      if (fills.length) tl.fromTo(fills, { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: 0.05 }, '-=0.6')
      if (trigger === 'mount') tl.play()
    }, root)
    return () => ctx.revert()
  }, [reducedMotion, trigger, delay, duration, stagger, start, end])

  const Tag = as
  return (
    <Tag ref={ref} className={cn(className)} aria-hidden={ariaHidden || undefined}>
      {children}
    </Tag>
  )
}
