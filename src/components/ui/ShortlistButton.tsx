import { motion } from 'motion/react'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import type { FinishSlug } from '../../types'
import { useShortlist } from '../../context/ShortlistContext'
import { cn } from '../../utils/format'

interface Props {
  kind: 'product' | 'slab'
  slug: string
  name: string
  finish?: FinishSlug
  thicknessMm?: number
  variant?: 'icon' | 'full'
  className?: string
  inverted?: boolean
}

/** Toggle an item in the shortlist with clear pressed state and a small pencil "tick" feedback. */
export function ShortlistButton({ kind, slug, name, finish, thicknessMm, variant = 'icon', className, inverted }: Props) {
  const { has, toggle } = useShortlist()
  const saved = has(kind, slug)
  const label = saved ? `Remove ${name} from shortlist` : `Add ${name} to shortlist`

  if (variant === 'full') {
    return (
      <button
        type="button"
        aria-pressed={saved}
        onClick={() => toggle(kind, slug, { finish, thicknessMm })}
        className={cn(
          'group relative inline-flex h-12 items-center justify-center gap-2.5 border px-6 text-[0.75rem] font-semibold uppercase tracking-[0.16em] transition-colors',
          saved ? 'border-ink bg-ink text-ivory' : inverted ? 'border-limestone/60 text-ivory hover:border-ivory' : 'border-ink/70 text-ink hover:border-ink',
          className,
        )}
      >
        <motion.span key={String(saved)} initial={{ scale: 0.6, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 16 }} aria-hidden>
          {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
        </motion.span>
        {saved ? 'Shortlisted' : 'Add to Shortlist'}
      </button>
    )
  }

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggle(kind, slug, { finish, thicknessMm })
      }}
      className={cn(
        'relative inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-sm transition-colors',
        saved ? 'border-ink bg-ink text-ivory' : 'border-ink/20 bg-marble/85 text-ink hover:border-ink',
        className,
      )}
    >
      <motion.span key={String(saved)} initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 15 }} aria-hidden>
        {saved ? <BookmarkCheck size={17} strokeWidth={1.7} /> : <Bookmark size={17} strokeWidth={1.5} />}
      </motion.span>
    </button>
  )
}
