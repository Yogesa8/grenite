import { useEffect } from 'react'
import { useMotion } from '../context/MotionContext'

let locks = 0

/** Locks page scrolling (and pauses Lenis) while `active`. Supports nested locks. */
export function useScrollLock(active: boolean) {
  const { lenis } = useMotion()
  useEffect(() => {
    if (!active) return
    locks++
    const html = document.documentElement
    const scrollbar = window.innerWidth - html.clientWidth
    html.style.overflow = 'hidden'
    if (scrollbar > 0) html.style.paddingRight = `${scrollbar}px`
    lenis?.stop()
    return () => {
      locks--
      if (locks === 0) {
        html.style.overflow = ''
        html.style.paddingRight = ''
        lenis?.start()
      }
    }
  }, [active, lenis])
}
