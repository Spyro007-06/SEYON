/**
 * Pieces and shop details saved in the admin (/admin/), loaded before anything below the landing screen renders.
 * They replace the bundled `products` and `site.contact` in place, so every section reads them as before.
 * If the database is not configured, fails or takes longer than 2 seconds, the bundled files are used.
 */
import { products, type Category, type Product } from './products'
import { site } from './site'
import { safeUrl } from '../admin/fields'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** A row of the `products` table (see supabase/schema.sql) */
export interface ProductRow {
  id: string
  name: string
  category: string
  image: string | null
  more_images: string[]
  image_alt: string | null
  focus: string | null
  description: string | null
  price: string | null
  whatsapp_message: string | null
  position: number
  hidden: boolean
}

/** The `settings.data` JSON: the contact block, the custom order answers, the store photo and the story */
export type ShopDetails = typeof site.contact & typeof site.customOrder & { storePhoto: string; story: string[] }

export const toProduct = (r: ProductRow): Product => ({
  id: r.id,
  name: r.name,
  category: r.category as Category,
  image: safeUrl(r.image ?? '') || undefined,
  moreImages: r.more_images.map(safeUrl).filter(Boolean),
  imageAlt: r.image_alt || undefined,
  focus: r.focus || undefined,
  description: r.description || undefined,
  price: r.price || undefined,
  whatsappMessage: r.whatsapp_message || undefined,
})

/** Keeps only the known fields, in the right shape, whatever the stored JSON holds */
export function toShopDetails(data: Partial<Record<keyof ShopDetails, unknown>> = {}): ShopDetails {
  const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
  const lines = (v: unknown) => (Array.isArray(v) ? v.map(text).filter(Boolean) : [])
  return {
    whatsapp: text(data.whatsapp),
    phone: text(data.phone),
    instagram: text(data.instagram),
    address: lines(data.address),
    hours: lines(data.hours),
    mapsUrl: safeUrl(text(data.mapsUrl)),
    storePhoto: safeUrl(text(data.storePhoto)),
    story: lines(data.story),
    stitchingTime: text(data.stitchingTime),
    startingPrice: text(data.startingPrice),
    measurements: text(data.measurements),
    delivery: text(data.delivery),
  }
}

export async function loadLiveContent(): Promise<void> {
  if (!url || !key) return
  const get = (path: string) =>
    fetch(`${url}/rest/v1/${path}`, { headers: { apikey: key }, signal: AbortSignal.timeout(2000) }).then((r) =>
      r.ok ? r.json() : Promise.reject(new Error(`${r.status} ${path}`)),
    )
  try {
    const [rows, settings]: [ProductRow[], { data: ShopDetails }[]] = await Promise.all([
      get('products?select=*&hidden=is.false&order=position'),
      get('settings?select=data&id=eq.1'),
    ])
    products.splice(0, products.length, ...rows.map(toProduct))
    if (settings[0]) {
      const { storePhoto, story, stitchingTime, startingPrice, measurements, delivery, ...contact } = toShopDetails(
        settings[0].data,
      )
      Object.assign(site.contact, contact)
      site.customOrder = { stitchingTime, startingPrice, measurements, delivery }
      site.storePhoto = storePhoto
      site.story = story
    }
  } catch (error) {
    console.warn('SEYON: showing the bundled content, the saved content could not be loaded.', error)
  }
}
