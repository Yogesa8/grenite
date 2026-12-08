import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent, type WheelEvent as RWheelEvent } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, Minus, Plus, X } from 'lucide-react'
import { useFocusTrap } from '../../hooks/useFocusTrap'
import { useScrollLock } from '../../hooks/useScrollLock'
import { cn } from '../../utils/format'

export interface LightboxImage {
  src: string
  srcSet?: string
  alt: string
  caption?: string
  /** Render mirrored (used for bookmatched previews). */
  mirrored?: boolean
}

interface LightboxProps {
  images: LightboxImage[]
  index: number | null
  onClose: () => void
  onIndexChange: (i: number) => void
  label?: string
}

const MAX_ZOOM = 4

/** Full-screen viewer with previous/next, keyboard + swipe navigation, and zoom & pan. */
export function Lightbox({ images, index, onClose, onIndexChange, label = 'Image viewer' }: LightboxProps) {
  return createPortal(<AnimatePresence>{index !== null && images[index] && <LightboxInner {...{ images, index, onClose, onIndexChange, label }} />}</AnimatePresence>, document.body)
}

function LightboxInner({ images, index, onClose, onIndexChange, label }: Omit<LightboxProps, 'index'> & { index: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const drag = useRef<{ x: number; y: number; px: number; py: number; moved: boolean } | null>(null)
  const swipe = useRef<{ x: number; t: number } | null>(null)
  useFocusTrap(ref, true, onClose)
  useScrollLock(true)
  const count = images.length
  const img = images[index]

  const go = useCallback(
    (dir: 1 | -1) => {
      if (count < 2) return
      setZoom(1)
      setPan({ x: 0, y: 0 })
      onIndexChange((index + dir + count) % count)
    },
    [index, count, onIndexChange],
  )

  const setZoomClamped = (z: number) => {
    const next = Math.min(MAX_ZOOM, Math.max(1, z))
    setZoom(next)
    if (next === 1) setPan({ x: 0, y: 0 })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === '+' || e.key === '=') setZoomClamped(zoom + 0.75)
      else if (e.key === '-') setZoomClamped(zoom - 0.75)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const onPointerDown = (e: RPointerEvent) => {
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    if (zoom > 1) drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false }
    else swipe.current = { x: e.clientX, t: Date.now() }
  }
  const onPointerMove = (e: RPointerEvent) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    const dy = e.clientY - drag.current.y
    if (Math.abs(dx) + Math.abs(dy) > 3) drag.current.moved = true
    setPan({ x: drag.current.px + dx / zoom, y: drag.current.py + dy / zoom })
  }
  const onPointerUp = (e: RPointerEvent) => {
    if (drag.current) {
      const moved = drag.current.moved
      drag.current = null
      if (!moved) setZoomClamped(1)
      return
    }
    if (swipe.current) {
      const dx = e.clientX - swipe.current.x
      const fast = Date.now() - swipe.current.t < 600
      swipe.current = null
      if (Math.abs(dx) > 50 && fast) go(dx < 0 ? 1 : -1)
      else if (Math.abs(dx) < 6 && e.pointerType === 'mouse') setZoomClamped(2.2)
    }
  }
  const onWheel = (e: RWheelEvent) => setZoomClamped(zoom - e.deltaY * 0.0025)

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="on-dark fixed inset-0 z-[85] flex flex-col bg-charcoal/97 text-limestone"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      data-lenis-prevent
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <p className="text-xs uppercase tracking-[0.2em] text-sand" aria-live="polite">
          {index + 1} / {count}
        </p>
        <div className="flex items-center gap-1">
          <button type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10 disabled:opacity-40" onClick={() => setZoomClamped(zoom - 0.75)} disabled={zoom <= 1} aria-label="Zoom out">
            <Minus size={18} />
          </button>
          <span className="w-12 text-center text-xs tabular-nums" aria-label="Zoom level">
            {Math.round(zoom * 100)}%
          </span>
          <button type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10 disabled:opacity-40" onClick={() => setZoomClamped(zoom + 0.75)} disabled={zoom >= MAX_ZOOM} aria-label="Zoom in">
            <Plus size={18} />
          </button>
          <button type="button" data-autofocus className="ml-2 inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10" onClick={onClose} aria-label="Close image viewer">
            <X size={20} />
          </button>
        </div>
      </div>

      <div
        className={cn('relative flex-1 touch-none select-none overflow-hidden', zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in')}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          drag.current = null
          swipe.current = null
        }}
        onWheel={onWheel}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.img
            key={img.src}
            src={img.src}
            srcSet={img.srcSet}
            sizes="100vw"
            alt={img.alt}
            draggable={false}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 m-auto max-h-full max-w-full object-contain p-2 sm:p-8"
            style={{ transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)${img.mirrored ? ' scaleX(-1)' : ''}`, transition: drag.current ? 'none' : 'transform 0.3s cubic-bezier(.22,1,.36,1)' }}
          />
        </AnimatePresence>
        {count > 1 && (
          <>
            <button type="button" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onClick={() => go(-1)} className="absolute left-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 hover:bg-black/50 sm:left-5" aria-label="Previous image">
              <ChevronLeft size={22} />
            </button>
            <button type="button" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} onClick={() => go(1)} className="absolute right-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 hover:bg-black/50 sm:right-5" aria-label="Next image">
              <ChevronRight size={22} />
            </button>
          </>
        )}
      </div>
      {(img.caption || img.alt) && <p className="px-4 pb-5 pt-2 text-center font-serif text-lg italic text-limestone/90 sm:text-xl">{img.caption ?? img.alt}</p>}
    </motion.div>
  )
}
