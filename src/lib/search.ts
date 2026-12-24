import { site } from '../content/site'
import { instagramUrl, whatsappNumber } from './links'

/**
 * Who SEYON is, in the form search engines read (schema.org JSON).
 * It follows the details saved in the admin; a detail that is not filled in is left out.
 */
export function searchDetails(): string {
  const url = import.meta.env.VITE_SITE_URL as string
  const { whatsapp, phone, instagram, address, mapsUrl } = site.contact
  const names = { name: site.name, alternateName: `${site.name} ${site.subline}`, url: `${url}/` }
  const id = `${url}/#business`

  const business = {
    // Search engines only accept a shop that has an address
    '@type': address.length ? 'ClothingStore' : 'Organization',
    '@id': id,
    ...names,
    description: 'Designer blouses, ready to wear or designed and stitched to your request.',
    logo: `${url}/images/seyon-logo-720.webp`,
    image: new URL(site.storePhoto || '/images/og-image.jpg', url).href,
    telephone: phone || (whatsapp && whatsappNumber()) || undefined,
    sameAs: instagram ? [instagramUrl(instagram)] : undefined,
    address: address.length ? { '@type': 'PostalAddress', streetAddress: address.join(', ') } : undefined,
    hasMap: mapsUrl || undefined,
  }
  const website = { '@type': 'WebSite', ...names, publisher: { '@id': id } }

  // "<" is escaped so that no saved text can close the script tag it sits in
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [website, business] }).replace(/</g, '\\u003c')
}
