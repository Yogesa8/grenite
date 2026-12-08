import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '../../utils/format'
import { Magnetic } from '../animations/Magnetic'

type Variant = 'solid' | 'outline' | 'light' | 'ghost' | 'text'
type Size = 'sm' | 'md' | 'lg'

interface CommonProps {
  variant?: Variant
  size?: Size
  className?: string
  children: ReactNode
  icon?: ReactNode | false
  magnetic?: boolean
}

type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement> & { to?: undefined; href?: undefined }
type LinkProps = CommonProps & { to: string; href?: undefined; onClick?: () => void; 'aria-label'?: string; state?: unknown }
type AnchorProps = CommonProps & { href: string; to?: undefined; target?: string; rel?: string; onClick?: () => void; 'aria-label'?: string }

const sizes: Record<Size, string> = {
  sm: 'h-10 px-4 text-[0.72rem]',
  md: 'h-12 px-6 text-[0.75rem]',
  lg: 'h-14 px-8 text-[0.8rem]',
}

const variants: Record<Variant, string> = {
  solid: 'bg-ink text-ivory hover:bg-charcoal',
  outline: 'text-ink',
  light: 'bg-ivory text-ink hover:bg-marble',
  ghost: 'text-ink hover:bg-ink/5',
  text: 'text-ink !h-auto !px-0',
}

/** Hand-drawn outline: a slightly irregular rectangle that draws itself on hover. */
function SketchOutline({ always = false }: { always?: boolean }) {
  return (
    <svg className="pointer-events-none absolute -inset-[3px] h-[calc(100%+6px)] w-[calc(100%+6px)] overflow-visible" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
      <path
        d="M2.5 3.2C30 1.6 70 2.6 97.6 2.2c.9 11 .4 23 .8 34.6C70 38.4 32 37.4 2.2 38c-.6-11.6.2-23.4.3-34.8"
        pathLength={1}
        className={cn(
          'fill-none stroke-current [stroke-dasharray:1_1] transition-[stroke-dashoffset] duration-700 ease-[var(--ease-out)]',
          always ? '[stroke-dashoffset:0]' : '[stroke-dashoffset:1] group-hover:[stroke-dashoffset:0] group-focus-visible:[stroke-dashoffset:0]',
        )}
        strokeWidth={0.7}
        strokeLinecap="round"
      />
    </svg>
  )
}

function Inner({ variant, children, icon }: { variant: Variant; children: ReactNode; icon?: ReactNode | false }) {
  const showIcon = icon !== false
  return (
    <>
      {(variant === 'outline' || variant === 'light') && <SketchOutline always={variant === 'outline'} />}
      {variant === 'outline' && (
        <span className="pointer-events-none absolute inset-0 border border-ink/80 transition-opacity duration-300 group-hover:opacity-0" aria-hidden />
      )}
      <span className={cn('relative z-[1] inline-flex items-center gap-2.5', variant === 'text' && 'link-underline')}>{children}</span>
      {showIcon && (
        <span className="relative z-[1] inline-flex transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden>
          {icon ?? <ArrowUpRight size={15} strokeWidth={1.6} />}
        </span>
      )}
    </>
  )
}

const cls = (variant: Variant, size: Size, className?: string) =>
  cn(
    'group relative inline-flex select-none items-center justify-center gap-2.5 font-semibold uppercase tracking-[0.16em] transition-colors duration-300 disabled:opacity-50',
    sizes[size],
    variants[variant],
    className,
  )

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant = 'solid', size = 'md', className, children, icon, magnetic, type = 'button', ...rest }, ref) {
  const el = (
    <button ref={ref} type={type} className={cls(variant, size, className)} {...rest}>
      <Inner variant={variant} icon={icon}>
        {children}
      </Inner>
    </button>
  )
  return magnetic ? <Magnetic>{el}</Magnetic> : el
})

export function ButtonLink({ variant = 'solid', size = 'md', className, children, icon, magnetic, to, onClick, state, ...rest }: LinkProps) {
  const el = (
    <Link to={to} onClick={onClick} state={state} className={cls(variant, size, className)} aria-label={rest['aria-label']}>
      <Inner variant={variant} icon={icon}>
        {children}
      </Inner>
    </Link>
  )
  return magnetic ? <Magnetic>{el}</Magnetic> : el
}

export function ButtonAnchor({ variant = 'solid', size = 'md', className, children, icon, magnetic, href, target, rel, onClick, ...rest }: AnchorProps) {
  const el = (
    <a href={href} target={target} rel={rel} onClick={onClick} className={cls(variant, size, className)} aria-label={rest['aria-label']}>
      <Inner variant={variant} icon={icon}>
        {children}
      </Inner>
    </a>
  )
  return magnetic ? <Magnetic>{el}</Magnetic> : el
}

/** Small square icon button with accessible label. */
export const IconButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { label: string; children: ReactNode }>(function IconButton(
  { label, className, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn('inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-ink/8 disabled:opacity-40', className)}
      {...rest}
    >
      {children}
    </button>
  )
})
