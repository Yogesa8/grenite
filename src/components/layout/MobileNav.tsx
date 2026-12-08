import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Bookmark, ChevronDown, Search } from 'lucide-react'
import { mainNav } from '../../data/navigation'
import { useShortlist } from '../../context/ShortlistContext'
import { useEnquiry } from '../../context/EnquiryContext'
import { Dialog } from '../ui/Dialog'
import { Button } from '../ui/Button'
import { cn } from '../../utils/format'

export function MobileNav({ open, onClose, onSearch }: { open: boolean; onClose: () => void; onSearch: () => void }) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const { pathname } = useLocation()
  const { count } = useShortlist()
  const { openEnquiry } = useEnquiry()

  return (
    <Dialog open={open} onClose={onClose} title="Menu" variant="right" closeLabel="Close menu" className="bg-grid">
      <nav aria-label="Mobile" className="flex min-h-full flex-col px-5 pb-8 pt-2">
        <ul className="divide-y divide-ink/10">
          {mainNav.map((item) => {
            const active = item.to === '/' ? pathname === '/' : pathname.startsWith(item.match ?? item.to)
            if (!item.links) {
              return (
                <li key={item.id}>
                  <Link to={item.to} onClick={onClose} aria-current={active ? 'page' : undefined} className={cn('flex min-h-14 items-center font-serif text-[1.7rem]', active && 'italic text-terracotta-ink')}>
                    {item.label}
                  </Link>
                </li>
              )
            }
            const isOpen = expanded === item.id
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className={cn('flex min-h-14 w-full items-center justify-between font-serif text-[1.7rem]', active && 'italic text-terracotta-ink')}
                  aria-expanded={isOpen}
                  aria-controls={`m-${item.id}`}
                  onClick={() => setExpanded(isOpen ? null : item.id)}
                >
                  {item.label}
                  <ChevronDown size={20} className={cn('transition-transform', isOpen && 'rotate-180')} aria-hidden />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div id={`m-${item.id}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <ul className={cn('pb-4', item.kind === 'colours' ? 'grid grid-cols-4 gap-3' : 'space-y-0.5')}>
                        <li className={item.kind === 'colours' ? 'col-span-4' : undefined}>
                          <Link to={item.to} onClick={onClose} className="flex min-h-11 items-center text-sm font-semibold uppercase tracking-[0.14em]">
                            All {item.label.toLowerCase()} →
                          </Link>
                        </li>
                        {item.links.map((l) => (
                          <li key={l.to}>
                            {item.kind === 'colours' ? (
                              <Link to={l.to} onClick={onClose} className="block text-center text-xs">
                                <img src={l.image} alt="" className="mx-auto aspect-square w-full rounded-full object-cover" loading="lazy" />
                                <span className="mt-1 block">{l.label}</span>
                              </Link>
                            ) : (
                              <Link to={l.to} onClick={onClose} className="flex min-h-11 items-center gap-3 text-base text-ink/85">
                                {l.image && <img src={l.image} alt="" className="h-9 w-9 object-cover" loading="lazy" />}
                                {l.label}
                              </Link>
                            )}
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            )
          })}
        </ul>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button type="button" onClick={() => { onClose(); onSearch() }} className="flex h-12 items-center justify-center gap-2 border border-ink/30 text-sm">
            <Search size={17} aria-hidden /> Search
          </button>
          <Link to="/shortlist" onClick={onClose} className="flex h-12 items-center justify-center gap-2 border border-ink/30 text-sm">
            <Bookmark size={17} aria-hidden /> Shortlist ({count})
          </Link>
          <Link to="/visualizer" onClick={onClose} className="col-span-2 flex h-12 items-center justify-center gap-2 border border-ink/30 text-sm">
            The Material Studio
          </Link>
        </div>
        <Button className="mt-3 w-full" onClick={() => { onClose(); openEnquiry({ requestType: 'quote' }) }}>
          Request a Quote
        </Button>
        <p className="hand mt-auto pt-10 text-center text-2xl text-terracotta-ink">Nature creates. We refine.</p>
      </nav>
    </Dialog>
  )
}
