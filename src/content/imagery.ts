/**
 * SEYON's own photographs used outside the collection gallery (the hero pair and the details band).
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
  turquoiseDetail: {
    base: '/images/boutique/turquoise-detail',
    widths: [700, 1200],
    width: 1440,
    height: 1440,
    alt: 'A turquoise blouse with silver floral embroidery along the neckline and sleeves',
    caption: 'Silver embroidery, turquoise blouse',
  },
  mintSleeve: {
    base: '/images/boutique/mint-sleeve',
    widths: [500, 740],
    width: 740,
    height: 1300,
    alt: 'Close view of a peach sleeve on a mint blouse, edged with pearl and bead flowers',
    caption: 'Bead work on the sleeve, mint blouse',
  },
  pinkSleeve: {
    base: '/images/boutique/pink-sleeve',
    widths: [480, 860],
    width: 860,
    height: 1638,
    alt: 'A pink blouse folded on grass, its sleeve and neckline worked in cream kolam embroidery',
    caption: 'Kolam work on the sleeve, pink blouse',
  },
} satisfies Record<string, ResponsiveImage>
