import { site } from '../content/site'
import type { Product } from '../content/products'

const digits = (value: string) => value.replace(/\D/g, '')

export function whatsappUrl(message = site.whatsappGreeting): string {
  const number = digits(site.contact.whatsapp)
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

/** The number as people read it, e.g. +91 98765 43210 */
export const whatsappNumber = () => `+${digits(site.contact.whatsapp)}`.replace(/^\+91(\d{5})(\d{5})$/, '+91 $1 $2')

export function productEnquiryUrl(product: Product): string {
  const message =
    product.whatsappMessage ??
    `Hello SEYON, I'm interested in "${product.name}" (${product.category}, ref. ${product.id}). Is it available, or can you make one for me?`
  return whatsappUrl(message)
}

export function customOrderUrl({ piece, date, details }: { piece: string; date: string; details: string }): string {
  const neededBy =
    date && new Date(`${date}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
  return whatsappUrl(
    [
      'Hello SEYON, I would like to place a custom order.',
      piece.trim() && `What: ${piece.trim()}`,
      neededBy && `Needed by: ${neededBy}`,
      details.trim() && `Details: ${details.trim()}`,
    ]
      .filter(Boolean)
      .join('\n'),
  )
}

export const telUrl = (phone: string) => (phone ? `tel:+${digits(phone)}` : '')

export const instagramUrl = (handle: string) =>
  handle ? `https://www.instagram.com/${handle.replace(/^@/, '')}/` : ''
