import type { Material } from '../../types'
import { comparisonProperties } from '../../data/materials'
import { RatingTicks } from '../ui/Misc'
import { cn } from '../../utils/format'

/** Qualified 1–5 property scale for one material, drawn as pencil ticks. */
export function PropertyScale({ material, className }: { material: Material; className?: string }) {
  return (
    <dl className={cn('divide-y divide-ink/10 border-y border-ink/10', className)}>
      {comparisonProperties.map(({ key, label }) => {
        const prop = material.properties[key]
        return (
          <div key={key} className="grid gap-2 py-4 sm:grid-cols-[13rem_9rem_1fr] sm:items-center sm:gap-6">
            <dt className="text-sm font-semibold">{label}</dt>
            <dd className="flex items-center gap-3 text-ink">
              <RatingTicks value={prop.rating} label={label} />
              <span className="text-xs uppercase tracking-[0.14em] text-graphite">{prop.label}</span>
            </dd>
            <dd className="text-sm text-ink/75">{prop.note}</dd>
          </div>
        )
      })}
    </dl>
  )
}

export const GUIDANCE_NOTICE =
  'Ratings are general, relative guidance on a 1–5 scale for the material type. Individual stones vary by quarry, block, finish and installation — they are not test results or guarantees. Always confirm suitability with samples and your fabricator.'
