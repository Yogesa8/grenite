import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { useMotion } from '../../context/MotionContext'

/** Subtle entry transition for each route (no exit animation, so scroll restoration stays exact). */
export function PageTransition({ children }: { children: ReactNode }) {
  const { reducedMotion } = useMotion()
  if (reducedMotion) return <>{children}</>
  return (
    // Opacity only: a transform here would break position:sticky / GSAP pinning in descendants.
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  )
}
