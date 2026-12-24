import { useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { site } from '../content/site'
import { instagramUrl, telUrl, whatsappNumber, whatsappUrl } from '../lib/links'
import { useSectionReveal } from '../lib/motion'
import { PhotoSlot } from './Picture'
import styles from './Visit.module.css'

export function Visit() {
  const root = useRef<HTMLElement>(null)
  useSectionReveal(root)
  const { address, hours, phone, whatsapp, instagram, mapsUrl } = site.contact

  // Nothing to visit yet: WhatsApp, phone and Instagram are in the closing section right after
  if (!address.length && !hours.length && !site.storePhoto) return null

  // Only details that are filled in appear; an empty one is left out rather than marked as missing
  const rows = [
    { label: 'Address', show: address.length > 0, value: address.map((line) => <span key={line}>{line}</span>) },
    { label: 'Hours', show: hours.length > 0, value: hours.map((line) => <span key={line}>{line}</span>) },
    { label: 'Phone', show: !!phone, value: <a href={telUrl(phone)}>{phone}</a> },
    {
      label: 'WhatsApp',
      show: true,
      value: (
        <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
          {whatsapp ? whatsappNumber() : 'Message us'}
        </a>
      ),
    },
    {
      label: 'Instagram',
      show: !!instagram,
      value: (
        <a href={instagramUrl(instagram)} target="_blank" rel="noopener noreferrer">
          @{instagram}
        </a>
      ),
    },
  ].filter((row) => row.show)

  return (
    <section ref={root} id="visit" className={styles.section} aria-labelledby="visit-title">
      <div className={`frame grid ${site.storePhoto ? '' : styles.noPhoto}`}>
        {site.storePhoto && (
          <div className={styles.photo} data-mask>
            <PhotoSlot src={site.storePhoto} alt="The SEYON boutique" ratio="4 / 5" placeholder="" />
          </div>
        )}

        <div className={styles.text}>
          <h2 id="visit-title" className={styles.title} data-reveal>
            Visit the boutique
          </h2>
          <p className={styles.intro} data-reveal>
            {address.length > 0
              ? 'Come in to see the collection in person, feel the fabrics, and find the piece that is yours. We are always happy to help.'
              : 'Message us on WhatsApp to plan a visit or to ask about any piece. We are always happy to help.'}
          </p>

          <dl className={styles.details}>
            {rows.map((row) => (
              <div key={row.label} data-reveal>
                <dt className="label">{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>

          {mapsUrl && (
            <a className="button" href={mapsUrl} target="_blank" rel="noopener noreferrer" data-reveal>
              Get directions
              <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
