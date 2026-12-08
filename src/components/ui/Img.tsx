import { useState, type CSSProperties } from 'react'
import { ImageOff } from 'lucide-react'
import { photos } from '../../data/photos'
import { cn } from '../../utils/format'

interface BaseProps {
  alt: string
  className?: string
  imgClassName?: string
  /** Aspect ratio reserved before load (avoids layout shift), e.g. "4/3". Omit when the parent sizes the box. */
  ratio?: string
  tone?: string
  priority?: boolean
  sizes?: string
  style?: CSSProperties
  draggable?: boolean
}

interface ImgProps extends BaseProps {
  src: string
  srcSet?: string
  width?: number
  height?: number
}

/**
 * Image with reserved dimensions, tone placeholder + shimmer, lazy loading, fade-in on load
 * and a graceful fallback if the file fails to load.
 */
export function Img({ src, srcSet, alt, className, imgClassName, ratio, tone = '#e5dccb', priority, sizes, width, height, style, draggable }: ImgProps) {
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading')
  return (
    <span className={cn('relative block overflow-hidden', className)} style={{ aspectRatio: ratio, backgroundColor: tone, ...style }}>
      {state === 'loading' && <span className="img-placeholder absolute inset-0" aria-hidden />}
      {state === 'error' ? (
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-xs text-ink/70" role="img" aria-label={alt}>
          <ImageOff size={18} aria-hidden />
          <span className="max-w-[16rem]">Image unavailable</span>
        </span>
      ) : (
        <img
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : undefined}
          draggable={draggable}
          onLoad={() => setState('loaded')}
          onError={() => setState('error')}
          ref={(el) => {
            if (el?.complete && el.naturalWidth > 0 && state === 'loading') setState('loaded')
          }}
          className={cn('block h-full w-full object-cover transition-opacity duration-700', state === 'loaded' ? 'opacity-100' : 'opacity-0', imgClassName)}
        />
      )}
    </span>
  )
}

/** Licensed photograph from the registry, with responsive srcset. */
export function Photo({ photoKey, alt, sizes = '(min-width: 1024px) 50vw, 100vw', ...rest }: Omit<BaseProps, 'alt'> & { photoKey: string; alt?: string }) {
  const p = photos[photoKey]
  if (!p) return <Img src="" alt={alt ?? ''} {...rest} />
  const srcSet = p.sizes.map((w) => `${p.base}-${w}.webp ${w}w`).join(', ')
  return <Img src={`${p.base}-1280.webp`} srcSet={srcSet} sizes={sizes} alt={alt ?? p.alt} width={p.width} height={p.height} tone={rest.tone ?? p.tone} {...rest} />
}

/** Procedurally rendered stone texture (slab 2:1 or close-up 1:1). */
export function StoneImg({ large, small, smallWidth, largeWidth, ...rest }: BaseProps & { large: string; small: string; smallWidth: number; largeWidth: number }) {
  return <Img src={small} srcSet={`${small} ${smallWidth}w, ${large} ${largeWidth}w`} {...rest} />
}

export const photoSrc = (key: string, w: 640 | 1280 | 1920 = 1280) => `${photos[key]?.base ?? ''}-${w}.webp`
