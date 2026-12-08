import { useLayoutEffect, useRef, type ElementType } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useMotion } from '../../context/MotionContext'
import { cn } from '../../utils/format'

gsap.registerPlugin(ScrollTrigger)

interface RevealTextProps {
  /** Each entry is rendered as its own masked line. */
  lines: string[]
  as?: ElementType
  className?: string
  lineClassName?: string
  trigger?: 'mount' | 'scroll'
  delay?: number
  stagger?: number
  /** Optional index of a line to set in italic */
  italicLine?: number
  id?: string
}

/** Staggered line-by-line reveal: each line rises from behind a mask. Text stays real & accessible. */
export function RevealText({ lines, as: Tag = 'h2', className, lineClassName, trigger = 'scroll', delay = 0, stagger = 0.12, italicLine, id }: RevealTextProps) {
  const ref = useRef<HTMLElement>(null)
  const { reducedMotion } = useMotion()

  useLayoutEffect(() => {
    const el = ref.current
    if (!el || reducedMotion) return
    const ctx = gsap.context(() => {
      const inner = el.querySelectorAll('[data-line]')
      gsap.fromTo(
        inner,
        { yPercent: 110, rotate: 2 },
        {
          yPercent: 0,
          rotate: 0,
          duration: 1.15,
          ease: 'expo.out',
          stagger,
          delay,
          scrollTrigger: trigger === 'scroll' ? { trigger: el, start: 'top 85%', once: true } : undefined,
        },
      )
    }, el)
    return () => ctx.revert()
  }, [reducedMotion, trigger, delay, stagger])

  return (
    <Tag ref={ref} className={className} id={id}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <span data-line className={cn('block origin-bottom-left will-transform', italicLine === i && 'italic', lineClassName)}>
            {line}
          </span>
        </span>
      ))}
    </Tag>
  )
}
