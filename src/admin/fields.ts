/** Cleaning and checking what the owner types in the admin. Plain functions, checked by scripts/check-admin.mjs. */
import type { ShopDetails } from '../content/live'

/** Addresses read from the database are used as links and photos only if they are https, or the site's own /images/ */
export const safeUrl = (url: string) => (/^(https:\/\/|\/images\/)/.test(url) ? url : '')

/** A readable, unique id for a new piece, e.g. "mint-silk-blouse-k3f": it appears in WhatsApp enquiries */
export function newPieceId(name: string): string {
  const slug = name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/, '')
  return `${slug || 'piece'}-${Math.random().toString(36).slice(2, 5)}`
}

export const toLines = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

/** Reads the shop details form. Throws an Error whose message tells the owner what to fix. */
export function readShopForm(get: (field: string) => string, storePhoto: string): ShopDetails {
  const whatsapp = get('whatsapp').replace(/\D/g, '')
  if (whatsapp.length === 10) throw new Error('Add the country code in front of the WhatsApp number, e.g. 91 for India.')
  if (whatsapp && (whatsapp.length < 11 || whatsapp.length > 15))
    throw new Error('Enter the full WhatsApp number with its country code, e.g. 91 98765 43210.')

  const mapsUrl = get('mapsUrl').trim()
  if (mapsUrl && !/^https:\/\/\S+$/.test(mapsUrl))
    throw new Error('Paste the whole Google Maps link. It starts with https://')

  const instagram = get('instagram')
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '')
    .replace(/^@/, '')
    .split(/[/?#\s]/)[0]

  return {
    whatsapp,
    phone: get('phone').trim(),
    instagram,
    address: toLines(get('address')),
    hours: toLines(get('hours')),
    mapsUrl,
    storePhoto,
    story: toLines(get('story')),
    stitchingTime: get('stitchingTime').trim(),
    startingPrice: get('startingPrice').trim(),
    measurements: get('measurements').trim(),
    delivery: get('delivery').trim(),
  }
}
