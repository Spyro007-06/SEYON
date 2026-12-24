/**
 * Boutique details. Edit this file to update the website.
 * Leave a value as '' until the real detail is known: that line is then left off the page
 * (and its link hidden), so nothing invented or unfinished ever appears.
 */
export const site = {
  name: 'SEYON',
  tagline: 'Tailored Elegance',
  subline: 'Threadline Designs',

  contact: {
    /**
     * WhatsApp number with country code, digits only, e.g. '919876543210'.
     * Until it is set, WhatsApp buttons open WhatsApp with the message but no recipient.
     */
    whatsapp: '919566861116',
    /** Phone number as it should be displayed, e.g. '+91 98765 43210' */
    phone: '',
    /** Instagram handle without the @ */
    instagram: 'seyon.threadline.designs',
    /** Each entry is one line of the address */
    address: [] as string[],
    /** Opening hours, one line per entry, e.g. 'Mon – Sat · 10:30 am – 8:30 pm' */
    hours: [] as string[],
    /** Google Maps link to the store (Share → Copy link in Google Maps) */
    mapsUrl: '',
  },

  /** Photograph of the store for the Visit section, e.g. '/images/store/boutique.webp' (portrait 4:5) */
  storePhoto: '',

  /** Our Story, one paragraph per entry. While empty, a short general line stands in and the menu leaves the link out */
  story: [] as string[],

  /** Answers shown beside the custom order form, as they should be displayed */
  customOrder: {
    stitchingTime: '',
    startingPrice: '',
    measurements: '',
    delivery: '',
  },

  /** Default WhatsApp message for general enquiries */
  whatsappGreeting: 'Hello SEYON, I would like to know more about your collection.',
}

/** The menu. Our Story and Visit Us join it once there is a story or an address to show (a function: the saved details load first) */
export const navLinks = () => [
  { label: 'Collections', href: '#collections' },
  { label: 'Custom Orders', href: '#custom' },
  ...(site.story.length ? [{ label: 'Our Story', href: '#story' }] : []),
  ...(site.contact.address.length ? [{ label: 'Visit Us', href: '#visit' }] : []),
  { label: 'Contact', href: '#contact' },
]
