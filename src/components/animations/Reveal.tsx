import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useMotion } from '../../context/MotionContext'
import { cn } from '../../utils/format'

gsap.registerPlugin(ScrollTrigger)

type Variant = 'mask-up' | 'mask-left' | 'mask-right' | 'mask-center' | 'rise' | 'fade' | 'tilt'

interface RevealProps {
  children: ReactNode
  className?: string
  variant?: Variant
  delay?: number
  duration?: number
  /** Animate direct children one after another instead of the wrapper. */
  stagger?: number
  start?: string
  /** Scale the first <img> inside from 1.18 → 1 while revealing (for photography). */
  zoom?: boolean
  as?: 'div' | 'section' | 'ul' | 'li' | 'figure' | 'article'
}

const FROM: Record<Variant, gsap.TweenVars> = {
  'mask-up': { clipPath: 'inset(100% 0% 0% 0%)' },
  'mask-left': { clipPath: 'inset(0% 100% 0% 0%)' },
  'mask-right': { clipPath: 'inset(0% 0% 0% 100%)' },
  'mask-center': { clipPath: 'inset(18% 18% 18% 18%)', opacity: 0 },
  rise: { y: 48, opacity: 0 },
  fade: { opacity: 0 },
  tilt: { y: 40, rotate: -1.5, opacity: 0 },
}
const TO: Record<Variant, gsap.TweenVars> = {
  'mask-up': { clipPath: 'inset(0% 0% 0% 0%)' },
  'mask-left': { clipPath: 'inset(0% 0% 0% 0%)' },
  'mask-right': { clipPath: 'inset(0% 0% 0% 0%)' },
  'mask-center': { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 },
  rise: { y: 0, opacity: 1 },
  fade: { opacity: 1 },
  tilt: { y: 0, rotate: 0, opacity: 1 },
}

/** Scroll-triggered reveal with several distinct variants, so sections don't all share one fade-up. */
export function Reveal({ children, className, variant = 'rise', delay = 0, duration = 1.2, stagger, start = 'top 85%', zoom = false, as: Tag = 'div' }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { reducedMotion } = useMotion()

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || reducedMotion) return
    const ctx = gsap.context(() => {
      const targets = stagger ? Array.from(el.children) : [el]
      gsap.fromTo(targets, FROM[variant], {
        ...TO[variant],
        duration,
        delay,
        ease: variant.startsWith('mask') ? 'expo.inOut' : 'expo.out',
        stagger: stagger ?? 0,
        scrollTrigger: { trigger: el, start, once: true },
        clearProps: 'clipPath,transform',
      })
      const img = zoom ? el.querySelector('img') : null
      if (img) gsap.fromTo(img, { scale: 1.18 }, { scale: 1, duration: duration + 0.6, ease: 'expo.out', delay, scrollTrigger: { trigger: el, start, once: true } })
    }, el)
    return () => ctx.revert()
  }, [reducedMotion, variant, delay, duration, stagger, start, zoom])

  return (
    <Tag ref={ref as never} className={cn(className)}>
      {children}
    </Tag>
  )
}
