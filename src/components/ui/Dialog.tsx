import { useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { useFocusTrap } from '../../hooks/useFocusTrap'
import { useScrollLock } from '../../hooks/useScrollLock'
import { cn } from '../../utils/format'

interface DialogProps {
  open: boolean
  onClose: () => void
  title: string
  /** Visually hide the title (still read by screen readers). */
  hideTitle?: boolean
  description?: string
  children: ReactNode
  variant?: 'center' | 'right' | 'left' | 'full'
  className?: string
  closeLabel?: string
}

const panel = {
  center: { initial: { opacity: 0, y: 24, scale: 0.98 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: 12 } },
  right: { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' } },
  left: { initial: { x: '-100%' }, animate: { x: 0 }, exit: { x: '-100%' } },
  full: { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } },
}

/** Accessible modal dialog: portal, focus trap + restore, Escape/overlay dismissal and scroll lock. */
export function Dialog({ open, onClose, title, hideTitle, description, children, variant = 'center', className, closeLabel = 'Close dialog' }: DialogProps) {
  return createPortal(
    <AnimatePresence>{open && <DialogInner {...{ onClose, title, hideTitle, description, variant, className, closeLabel }}>{children}</DialogInner>}</AnimatePresence>,
    document.body,
  )
}

function DialogInner({ onClose, title, hideTitle, description, children, variant = 'center', className, closeLabel }: Omit<DialogProps, 'open'>) {
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const descId = useId()
  useFocusTrap(ref, true, onClose)
  useScrollLock(true)
  const v = panel[variant]

  return (
    <div className={cn('fixed inset-0 z-[80] flex', variant === 'center' && 'items-end justify-center sm:items-center sm:p-6', variant === 'right' && 'justify-end', variant === 'left' && 'justify-start')}>
      <motion.div className="absolute inset-0 bg-charcoal/55 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} aria-hidden />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        {...v}
        transition={{ type: 'tween', duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        data-lenis-prevent
        className={cn(
          'relative z-[1] flex max-h-full flex-col overflow-hidden bg-ivory text-ink shadow-2xl outline-none',
          variant === 'center' && 'max-h-[92dvh] w-full max-w-3xl sm:max-h-[88dvh]',
          (variant === 'right' || variant === 'left') && 'h-full w-full max-w-md',
          variant === 'full' && 'h-full w-full',
          className,
        )}
      >
        <div className={cn('flex items-start justify-between gap-4 border-b border-ink/10 px-5 py-4 sm:px-7', hideTitle && 'sr-only')}>
          <div>
            <h2 id={titleId} className="font-serif text-2xl leading-tight sm:text-3xl">
              {title}
            </h2>
            {description && (
              <p id={descId} className="mt-1 text-sm text-graphite">
                {description}
              </p>
            )}
          </div>
          {!hideTitle && (
            <button type="button" onClick={onClose} className="-mr-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full hover:bg-ink/5" aria-label={closeLabel}>
              <X size={20} strokeWidth={1.5} />
            </button>
          )}
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
        {hideTitle && (
          <button type="button" onClick={onClose} className="absolute right-3 top-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-ivory/90 text-ink hover:bg-ivory" aria-label={closeLabel}>
            <X size={20} strokeWidth={1.5} />
          </button>
        )}
      </motion.div>
    </div>
  )
}
