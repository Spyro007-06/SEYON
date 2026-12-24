/**
 * Collection data. The gallery is built entirely from this file.
 *
 * Categories: rename, remove or reorder freely. Only categories that have at least one
 * product appear as filters.
 *
 * Products: photographs come from SEYON's Instagram (@seyon.threadline.designs). Names were
 * written from what each photo shows; rename them to the boutique's own names, and add a
 * description or price where wanted. To add a piece: put its photograph in
 * /public/images/products/ (portrait, about 1200 × 1500, .webp or .jpg) and add an entry.
 * A product without `image` shows a marked placeholder frame.
 *
 * Pieces marked "reel cover" are 360 px wide (the largest size Instagram serves for reels);
 * replace them with the original photos for sharper images.
 */

export const categories = [
  'Designer Blouses',
  'Kidswear',
  'New Arrivals',
  'Sarees',
  'Ethnic Wear',
  'Contemporary Wear',
  'Occasion Wear',
] as const

export type Category = (typeof categories)[number]

export interface Product {
  id: string
  name: string
  category: Category
  /** Path under /public, e.g. '/images/products/p01.webp' */
  image?: string
  /** More photos of the same piece (back, sleeve, worn), shown after `image` in the larger view */
  moreImages?: string[]
  /** Describe what the photograph shows, for screen readers */
  imageAlt?: string
  /** object-position for the crop, e.g. '50% 30%' */
  focus?: string
  description?: string
  /** Shown exactly as written, e.g. '₹ 12,500'. Leave out to hide the price. */
  price?: string
  /** Custom WhatsApp message. Leave out to use the default enquiry message. */
  whatsappMessage?: string
}

export const products: Product[] = [
  {
    id: 'mint-pearl',
    name: 'Mint blouse with pearl and bead work',
    category: 'Designer Blouses',
    image: '/images/products/mint-pearl-blouse.webp',
    moreImages: ['/images/boutique/mint-back-1440.webp', '/images/boutique/mint-sleeve-740.webp'],
    imageAlt: 'Mint green blouse with pearl, bead and gold embroidery around the neckline, peach brocade sleeves',
  },
  {
    id: 'navy-bead-sleeve',
    name: 'Navy blouse with gold bead-work sleeves',
    category: 'Designer Blouses',
    image: '/images/products/navy-bead-sleeve-blouse.webp', // reel cover
    imageAlt: 'Navy blouse held up outdoors, with gold bead embroidery on the sleeves and back',
    focus: '50% 40%',
  },
  {
    id: 'grey-pink-patchwork',
    name: 'Patchwork blouse in grey and pink',
    category: 'Designer Blouses',
    image: '/images/products/grey-pink-patchwork-blouse.webp', // reel cover
    imageAlt: 'Blouse in grey and pink patterned panels, held up beside a stream',
    focus: '40% 45%',
  },
  {
    id: 'pink-kolam',
    name: 'Pink blouse with kolam embroidery',
    category: 'Designer Blouses',
    image: '/images/products/pink-kolam-blouse.webp',
    moreImages: ['/images/boutique/pink-front-1440.webp'],
    imageAlt: 'Pink blouse with cream kolam-pattern embroidery on the sleeves and borders, laid on grass',
  },
  {
    id: 'turquoise-silver',
    name: 'Turquoise blouse with silver embroidery',
    category: 'Designer Blouses',
    image: '/images/products/turquoise-silver-blouse.webp',
    moreImages: ['/images/boutique/turquoise-detail-1200.webp'],
    imageAlt: 'Turquoise blouse with silver floral embroidery and a pink border, laid on a pink and turquoise saree',
    focus: '60% 50%',
  },
  {
    id: 'slate-gold-motif',
    name: 'Slate blouse with gold motifs',
    category: 'Designer Blouses',
    image: '/images/products/slate-gold-motif-blouse.webp', // reel cover
    imageAlt: 'Slate grey-blue blouse with small gold floral motifs',
  },
  {
    id: 'navy-lime-check',
    name: 'Navy and lime checked blouse',
    category: 'Designer Blouses',
    image: '/images/products/navy-lime-check-blouse.webp', // reel cover
    imageAlt: 'Navy checked blouse with a lime yoke cut in a zigzag, on a hanger outdoors',
  },
  {
    id: 'navy-check-frock',
    name: 'Navy checked frock with red bow',
    category: 'Kidswear',
    image: '/images/products/navy-check-frock.webp', // reel cover
    imageAlt: "Child's navy checked frock with puff sleeves and a red bow at the back, on a hanger",
  },
  {
    id: 'mustard-open-back',
    name: 'Mustard blouse with open back',
    category: 'Designer Blouses',
    image: '/images/products/mustard-open-back-blouse.webp', // reel cover
    imageAlt: 'Mustard blouse with a deep open back, laid on white fabric',
    focus: '50% 38%',
  },
]
