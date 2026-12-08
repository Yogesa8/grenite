import { useId } from 'react'
import { cn } from '../../utils/format'

interface OptionGroupProps<T extends string | number> {
  legend: string
  name: string
  options: { value: T; label: string; hint?: string }[]
  value: T
  onChange: (v: T) => void
  className?: string
}

/** Native radio group styled as hand-cut chips — keeps arrow-key navigation and screen-reader semantics. */
export function OptionGroup<T extends string | number>({ legend, name, options, value, onChange, className }: OptionGroupProps<T>) {
  const uid = useId()
  return (
    <fieldset className={className}>
      <legend className="eyebrow !text-ink">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => {
          const checked = o.value === value
          return (
            <label
              key={String(o.value)}
              title={o.hint}
              className={cn(
                'relative inline-flex min-h-11 cursor-pointer items-center border px-4 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-terracotta-ink',
                checked ? 'border-ink bg-ink text-ivory' : 'border-ink/30 bg-marble hover:border-ink',
              )}
            >
              <input type="radio" name={`${name}-${uid}`} value={String(o.value)} checked={checked} onChange={() => onChange(o.value)} className="sr-only" />
              {o.label}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
