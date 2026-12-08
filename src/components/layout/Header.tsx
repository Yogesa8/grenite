import { lazy, Suspense, useCallback, useEffect, useId, useRef, useState, type KeyboardEvent as RKeyboardEvent } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Bookmark, ChevronDown, Menu, Search } from 'lucide-react'
import { mainNav, type NavItem } from '../../data/navigation'
import { siteConfig } from '../../config/site'
import { useShortlist } from '../../context/ShortlistContext'
import { useEnquiry } from '../../context/EnquiryContext'
import { Logo } from '../illustrations/Sketches'
import { Button } from '../ui/Button'
import { cn } from '../../utils/format'
import { MobileNav } from './MobileNav'

// Search (and its index of every product, slab and project) loads on first use.
const SearchOverlay = lazy(() => import('./SearchOverlay'))

function isActive(item: NavItem, pathname: string) {
  if (item.to === '/') return pathname === '/'
  return pathname.startsWith(item.match ?? item.to)
}

export function Header() {
  const { pathname, search } = useLocation()
  const { count } = useShortlist()
  const { openEnquiry } = useEnquiry()
  const [scrolled, setScrolled] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const closeTimer = useRef<number | undefined>(undefined)
  const transparent = pathname === '/' && !scrolled && !openId

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close menus on navigation.
  useEffect(() => {
    setOpenId(null)
    setMobileOpen(false)
  }, [pathname, search])

  // Outside click + Escape dismissal for dropdowns.
  useEffect(() => {
    if (!openId) return
    const onDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenId(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const trigger = document.getElementById(`nav-trigger-${openId}`)
        setOpenId(null)
        trigger?.focus()
      }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [openId])

  // Global search shortcut: Ctrl/⌘ + K or "/"
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      const typing = target.closest('input, textarea, select, [contenteditable="true"]')
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const hoverOpen = useCallback((id: string) => {
    window.clearTimeout(closeTimer.current)
    setOpenId(id)
  }, [])
  const hoverClose = useCallback(() => {
    window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => setOpenId(null), 160)
  }, [])

  return (
    <>
      <a href="#main" className="fixed left-4 top-3 z-[95] -translate-y-24 bg-ink px-4 py-3 text-sm text-ivory transition-transform focus:translate-y-0">
        Skip to main content
      </a>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-[60] transition-[background-color,box-shadow,border-color] duration-500',
          transparent ? 'border-b border-transparent bg-transparent' : 'border-b border-ink/10 bg-ivory/95 shadow-[0_1px_0_rgba(40,40,36,0.04)] backdrop-blur-md',
        )}
      >
        <nav ref={navRef} aria-label="Main" className="container-x relative flex h-[var(--header-h)] items-center justify-between gap-6" onMouseLeave={hoverClose}>
          <Link to="/" className="shrink-0" aria-label={`${siteConfig.brand.name} — home`}>
            <Logo name={siteConfig.brand.name} />
          </Link>

          <ul className="hidden items-center gap-0.5 xl:flex">
            {mainNav.map((item) => {
              const active = isActive(item, pathname)
              if (item.kind === 'link' || !item.links) {
                return (
                  <li key={item.id}>
                    <NavLink to={item.to} end={item.to === '/'} className="link-underline mx-2.5 py-2 text-[0.8125rem] font-medium tracking-wide" aria-current={active ? 'page' : undefined} onMouseEnter={hoverClose}>
                      {item.label}
                    </NavLink>
                  </li>
                )
              }
              const open = openId === item.id
              return (
                <li key={item.id} onMouseEnter={() => hoverOpen(item.id)} className={item.kind === 'dropdown' ? 'relative' : 'static'}>
                  <button
                    type="button"
                    id={`nav-trigger-${item.id}`}
                    aria-expanded={open}
                    aria-controls={`nav-panel-${item.id}`}
                    onClick={() => setOpenId(open ? null : item.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowDown') {
                        e.preventDefault()
                        setOpenId(item.id)
                        requestAnimationFrame(() => document.querySelector<HTMLElement>(`#nav-panel-${item.id} a`)?.focus())
                      }
                    }}
                    className={cn('link-underline mx-2.5 inline-flex items-center gap-1 py-2 text-[0.8125rem] font-medium tracking-wide', (active || open) && '[background-size:100%_6px]')}
                    aria-current={active ? 'page' : undefined}
                  >
                    {item.label}
                    <ChevronDown size={13} className={cn('transition-transform duration-300', open && 'rotate-180')} aria-hidden />
                  </button>
                  <AnimatePresence>{open && <DropdownPanel item={item} onNavigate={() => setOpenId(null)} />}</AnimatePresence>
                </li>
              )
            })}
          </ul>

          <div className="flex items-center gap-1 sm:gap-2">
            <button type="button" onClick={() => setSearchOpen(true)} className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-ink/5" aria-label="Search (Ctrl+K)">
              <Search size={19} strokeWidth={1.5} />
            </button>
            <Link to="/shortlist" className="relative inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-ink/5" aria-label={`Shortlist, ${count} ${count === 1 ? 'item' : 'items'}`}>
              <Bookmark size={19} strokeWidth={1.5} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    className="absolute right-0.5 top-0.5 inline-flex h-[1.15rem] min-w-[1.15rem] items-center justify-center rounded-full bg-terracotta-ink px-1 text-[0.65rem] font-bold text-ivory"
                    aria-hidden
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
            {/* Wrapper carries the responsive display: Button's own inline-flex would override `hidden`. */}
            <span className="ml-2 hidden sm:inline-flex">
              <Button size="sm" onClick={() => openEnquiry({ requestType: 'quote' })} icon={false}>
                Request a Quote
              </Button>
            </span>
            <button type="button" onClick={() => setMobileOpen(true)} className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-ink/5 xl:hidden" aria-label="Open menu" aria-expanded={mobileOpen}>
              <Menu size={22} strokeWidth={1.5} />
            </button>
          </div>
        </nav>
      </header>
      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} onSearch={() => setSearchOpen(true)} />
      {searchOpen && (
        <Suspense fallback={null}>
          <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
        </Suspense>
      )}
    </>
  )
}

function DropdownPanel({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  const headingId = useId()
  const isWide = item.kind === 'mega' || item.kind === 'colours'
  const links = item.links ?? []

  const onKeyDown = (e: RKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLAnchorElement>('a'))
    const idx = items.indexOf(document.activeElement as HTMLAnchorElement)
    if (idx < 0) return
    e.preventDefault()
    const dir = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1
    items[(idx + dir + items.length) % items.length]?.focus()
  }

  return (
    <motion.div
      id={`nav-panel-${item.id}`}
      role="region"
      aria-labelledby={headingId}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      onKeyDown={onKeyDown}
      className={cn('absolute top-full border border-ink/10 bg-ivory shadow-[0_24px_60px_-30px_rgba(40,40,36,0.35)]', isWide ? 'inset-x-[clamp(1.25rem,4vw,3.5rem)] p-8' : 'w-64 p-3')}
    >
      <p id={headingId} className="sr-only">
        {item.label}
      </p>
      {item.kind === 'mega' && (
        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-3 border-r border-ink/10 pr-8">
            <p className="eyebrow">Products</p>
            <p className="mt-3 font-serif text-3xl leading-tight">Stone, by its nature.</p>
            <p className="hand mt-4 -rotate-2 text-xl text-terracotta-ink">choose the material first →</p>
          </div>
          <ul className="col-span-6 grid grid-cols-2 gap-x-6 gap-y-3">
            {links.map((l) => (
              <li key={l.to}>
                <Link to={l.to} onClick={onNavigate} className="group flex items-center gap-4 p-1.5 hover:bg-limestone/50 focus-visible:bg-limestone/50">
                  <img src={l.image} alt="" width={56} height={56} className="h-14 w-14 shrink-0 object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                  <span>
                    <span className="block font-serif text-xl leading-tight">{l.label}</span>
                    <span className="block text-xs text-graphite">{l.description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {item.feature && (
            <Link to={item.feature.to} onClick={onNavigate} className="group relative col-span-3 block overflow-hidden">
              <img src={item.feature.image} alt="" className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/80 to-transparent p-4 text-ivory">
                <span className="hand block text-lg text-limestone">{item.feature.note}</span>
                <span className="block font-serif text-2xl">{item.feature.title} →</span>
              </span>
            </Link>
          )}
        </div>
      )}
      {item.kind === 'colours' && (
        <div>
          <div className="mb-5 flex items-end justify-between">
            <p className="font-serif text-3xl">Find stone by colour</p>
            <Link to="/colours" onClick={onNavigate} className="link-underline text-xs font-semibold uppercase tracking-[0.16em]">
              Colour explorer →
            </Link>
          </div>
          <ul className="grid grid-cols-8 gap-4">
            {links.map((l, i) => (
              <li key={l.to}>
                <Link to={l.to} onClick={onNavigate} className="group block text-center">
                  <span className="relative mx-auto block aspect-square w-full max-w-[7.5rem]">
                    <img
                      src={l.image}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      style={{ borderRadius: ['52% 48% 46% 54% / 50% 54% 46% 50%', '47% 53% 55% 45% / 52% 46% 54% 48%', '55% 45% 48% 52% / 46% 52% 48% 54%'][i % 3] }}
                    />
                    <svg viewBox="0 0 100 100" className="pointer-events-none absolute -inset-1.5 h-[calc(100%+0.75rem)] w-[calc(100%+0.75rem)] text-ink opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden>
                      <path d="M52 3C24 2 4 22 4 50s20 47 47 46 46-20 45-47S78 4 44 6" fill="none" stroke="currentColor" strokeWidth={1.2} />
                    </svg>
                  </span>
                  <span className="mt-2 block text-sm font-medium">{l.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {item.kind === 'dropdown' && (
        <ul>
          <li>
            <Link to={item.to} onClick={onNavigate} className="block px-3 py-2 font-serif text-xl hover:bg-limestone/50">
              {item.label} overview
            </Link>
          </li>
          {links.map((l) => (
            <li key={l.to}>
              <Link to={l.to} onClick={onNavigate} className="block px-3 py-2 text-sm hover:bg-limestone/50 focus-visible:bg-limestone/50">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  )
}
