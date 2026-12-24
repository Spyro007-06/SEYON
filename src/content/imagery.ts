/**
 * SEYON's own photographs used outside the collection gallery (the hero, the two ways to buy, custom orders and the details band).
 * Files exist at several widths: `${base}-${width}.webp`.
 */
export interface ResponsiveImage {
  /** Base path; files exist as `${base}-${width}.webp` */
  base: string
  widths: number[]
  width: number
  height: number
  alt: string
  caption: string
}

/** From SEYON's Instagram; the details are close crops of the same photographs */
export const boutique = {
  mintBack: {
    base: '/images/boutique/mint-back',
    widths: [700, 1100, 1440],
    width: 1440,
    height: 1496,
    alt: 'The back of a mint green blouse on a branch, its keyhole neckline framed in pearl and bead embroidery',
    caption: 'Pearl and bead work, mint blouse',
  },
  pinkFront: {
    base: '/images/boutique/pink-front',
    widths: [600, 1200, 1440],
    width: 1440,
    height: 1081,
    alt: 'A pink blouse with cream kolam embroidery laid flat on grass',
    caption: 'Kolam embroidery, pink blouse',
  },
  mintSleeve: {
    base: '/images/boutique/mint-sleeve',
    widths: [500, 740],
    width: 740,
    height: 1300,
    alt: 'A peach sleeve on a mint blouse, edged with pearl and bead flowers',
    caption: 'Bead work on the sleeve, mint blouse',
  },
  turquoiseSaree: {
    base: '/images/boutique/turquoise-saree',
    widths: [640, 1152],
    width: 1152,
    height: 1440,
    alt: 'A turquoise blouse with silver embroidery laid on a pink and turquoise saree',
    caption: 'Silver embroidery, turquoise blouse',
  },
  detailTurquoise: {
    base: '/images/boutique/detail-turquoise',
    widths: [420, 660],
    width: 660,
    height: 660,
    alt: 'Close view of silver bead flowers and lines of pink and silver beads on a sheer turquoise sleeve',
    caption: 'Silver and pink beads, turquoise sleeve',
  },
  detailMint: {
    base: '/images/boutique/detail-mint',
    widths: [400, 580],
    width: 580,
    height: 750,
    alt: 'Close view of pearl and bead flowers along the neckline of a mint silk blouse',
    caption: 'Pearl and bead flowers, mint neckline',
  },
  detailPink: {
    base: '/images/boutique/detail-pink',
    widths: [480, 720],
    width: 720,
    height: 930,
    alt: 'Close view of cream kolam embroidery on a folded pink sleeve',
    caption: 'Kolam embroidery, pink sleeve',
  },
} satisfies Record<string, ResponsiveImage>
