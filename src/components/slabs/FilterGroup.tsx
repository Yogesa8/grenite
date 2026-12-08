import { useId } from 'react'
import { Check } from 'lucide-react'
import { cn } from '../../utils/format'

export interface FilterOption {
  value: string
  label: string
  count?: number
  swatch?: string
}

/** Accessible multi-select checkbox group with optional counts and stone swatches. */
export function FilterGroup({
  legend,
  options,
  selected,
  onToggle,
  className,
}: {
  legend: string
  options: FilterOption[]
  selected: string[]
  onToggle: (value: string) => void
  className?: string
}) {
  const id = useId()
  return (
    <fieldset className={cn('border-t border-ink/10 py-5', className)}>
      <legend className="eyebrow float-left mb-3 w-full">{legend}</legend>
      <ul className="clear-both space-y-1">
        {options.map((o) => {
          const on = selected.includes(o.value)
          const disabled = !on && o.count === 0
          return (
            <li key={o.value}>
              <label htmlFor={`${id}-${o.value}`} className={cn('flex min-h-9 cursor-pointer items-center gap-3 text-sm', disabled && 'cursor-default opacity-45')}>
                <input id={`${id}-${o.value}`} type="checkbox" className="peer sr-only" checked={on} disabled={disabled} onChange={() => onToggle(o.value)} />
                <span
                  className={cn(
                    'inline-flex h-[1.1rem] w-[1.1rem] shrink-0 items-center justify-center border transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-terracotta-ink',
                    on ? 'border-ink bg-ink text-ivory' : 'border-ink/40 bg-marble',
                  )}
                  aria-hidden
                >
                  {on && <Check size={12} strokeWidth={2.5} />}
                </span>
                {o.swatch && <img src={o.swatch} alt="" className="h-5 w-5 rounded-full object-cover" loading="lazy" />}
                <span className="flex-1">{o.label}</span>
                {o.count !== undefined && <span className="text-xs tabular-nums text-graphite">{o.count}</span>}
              </label>
            </li>
          )
        })}
      </ul>
    </fieldset>
  )
}
