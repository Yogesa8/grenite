import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Slab } from '../../types'
import { productBySlug } from '../../data/products'
import { slabBySlug } from '../../data/slabs'
import { finishBySlug } from '../../data/taxonomy'
import { Dialog } from '../ui/Dialog'
import { formatDimensions } from '../../utils/format'
import { SlabExplorer, type ExplorerMode } from './SlabExplorer'

/** Quick "Explore" view used by slab cards: the interactive explorer inside a large dialog. */
export function SlabExplorerDialog({ target, onClose }: { target: { slab: Slab; mode?: ExplorerMode } | null; onClose: () => void }) {
  const slab = target?.slab
  const product = slab ? productBySlug.get(slab.productSlug) : undefined
  const partner = slab?.pairSlug ? slabBySlug.get(slab.pairSlug) : undefined
  return (
    <Dialog
      open={!!slab && !!product}
      onClose={onClose}
      title={slab && product ? `Explore slab ${slab.id} — ${product.name}` : 'Explore slab'}
      description={slab && product ? `${formatDimensions(slab.lengthMm, slab.heightMm)} · ${slab.thicknessMm} mm · ${finishBySlug[slab.finish].name}` : undefined}
      className="sm:max-w-6xl"
    >
      {slab && product && (
        <div className="overflow-y-auto px-4 pb-6 pt-2 sm:px-8" data-lenis-prevent>
          <SlabExplorer key={`${slab.slug}-${target?.mode ?? 'single'}`} slab={slab} product={product} partner={partner} initialMode={target?.mode} maxHeight="52dvh" fullscreen={false} />
          <Link to={`/slabs/${slab.slug}`} onClick={onClose} className="link-underline mt-5 inline-flex items-center gap-1.5 text-sm font-medium">
            Open slab {slab.id} — full details & full screen <ArrowUpRight size={15} aria-hidden />
          </Link>
        </div>
      )}
    </Dialog>
  )
}
