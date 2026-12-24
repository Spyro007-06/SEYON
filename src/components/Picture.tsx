import type { CSSProperties } from 'react'
import type { ResponsiveImage } from '../content/imagery'
import styles from './Picture.module.css'

interface WorldPictureProps {
  image: ResponsiveImage
  sizes: string
  /** CSS aspect-ratio for the frame, e.g. '4 / 5'. The photo is cropped to fill it. */
  ratio?: string
  /** Different frame ratio on phones (≤ 860px), e.g. '4 / 5' */
  mobileRatio?: string
  /** object-position for the crop */
  focus?: string
  eager?: boolean
  className?: string
}

/** A responsive, lazily loaded photograph in a fixed-ratio frame (no layout shift). */
export function WorldPicture({ image, sizes, ratio, mobileRatio, focus, eager, className }: WorldPictureProps) {
  const srcSet = image.widths.map((w) => `${image.base}-${w}.webp ${w}w`).join(', ')
  const largest = image.widths[image.widths.length - 1]
  return (
    <div
      className={`${styles.frame} ${className ?? ''}`}
      style={
        {
          '--ratio': ratio ?? `${image.width} / ${image.height}`,
          ...(mobileRatio && { '--ratio-mobile': mobileRatio }),
        } as CSSProperties
      }
    >
      <img
        src={`${image.base}-${largest}.webp`}
        srcSet={srcSet}
        sizes={sizes}
        width={image.width}
        height={image.height}
        alt={image.alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
        style={focus ? { objectPosition: focus } : undefined}
        data-img
      />
    </div>
  )
}

interface PhotoSlotProps {
  src?: string
  alt: string
  ratio: string
  /** Shown inside the placeholder frame when no photograph is set yet */
  placeholder: string
  /** Large title on the placeholder card, e.g. the category */
  placeholderTitle?: string
  /** object-position for the crop */
  focus?: string
  sizes?: string
  className?: string
}

/** A photograph from the boutique, or a clearly marked placeholder frame until one is supplied. */
export function PhotoSlot({ src, alt, ratio, placeholder, placeholderTitle, focus, sizes, className }: PhotoSlotProps) {
  return (
    <div className={`${styles.frame} ${className ?? ''}`} style={{ '--ratio': ratio } as CSSProperties}>
      {src ? (
        <img
          src={src}
          alt={alt}
          sizes={sizes}
          loading="lazy"
          decoding="async"
          style={focus ? { objectPosition: focus } : undefined}
          data-img
        />
      ) : (
        <div className={styles.placeholder} role="img" aria-label={`${alt} (photograph to be added)`} data-img>
          {placeholderTitle && <span className={styles.placeholderTitle}>{placeholderTitle}</span>}
          <span className={styles.placeholderText}>{placeholder}</span>
        </div>
      )}
    </div>
  )
}
