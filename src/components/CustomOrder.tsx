import { useRef, useState, type ChangeEvent } from 'react'
import { boutique } from '../content/imagery'
import { site } from '../content/site'
import { customOrderUrl } from '../lib/links'
import { useSectionReveal } from '../lib/motion'
import { WorldPicture } from './Picture'
import { WhatsAppIcon } from './WhatsAppIcon'
import styles from './CustomOrder.module.css'

/** Custom orders: whatever the visitor fills in becomes the WhatsApp message. Nothing is required and nothing is stored. */
export function CustomOrder() {
  const root = useRef<HTMLElement>(null)
  const [order, setOrder] = useState({ piece: '', date: '', details: '' })
  useSectionReveal(root)

  // Only the answers the boutique has filled in appear
  const answers = [
    { label: 'Stitching time', value: site.customOrder.stitchingTime },
    { label: 'Starting price', value: site.customOrder.startingPrice },
    { label: 'Measurements', value: site.customOrder.measurements },
    { label: 'Delivery', value: site.customOrder.delivery },
  ].filter((answer) => answer.value)

  const set = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setOrder((o) => ({ ...o, [e.target.name]: e.target.value }))

  return (
    <section ref={root} id="custom" className={styles.section} aria-labelledby="custom-title">
      <div className="frame grid">
        <div className={styles.photo} data-mask>
          <WorldPicture image={boutique.mintSleeve} ratio="4 / 5" mobileRatio="5 / 4" focus="50% 42%" sizes="(max-width: 860px) 100vw, 42vw" />
        </div>

        <div className={styles.text}>
          <h2 id="custom-title" className={styles.title} data-reveal>
            Have it made{' '}
            <br />
            <em>just for you.</em>
          </h2>
          <p className={styles.intro} data-reveal>
            We also design and stitch to your request. Tell us what you have in mind and send it to us on WhatsApp.
          </p>
          {answers.length > 0 && (
            <dl className={styles.answers}>
              {answers.map(({ label, value }) => (
                <div key={label} data-reveal>
                  <dt className="label">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className={styles.form} role="group" aria-labelledby="custom-title">
          <label className={styles.field} data-reveal>
            <span>What would you like made?</span>
            <input
              name="piece"
              value={order.piece}
              onChange={set}
              maxLength={120}
              autoComplete="off"
              placeholder="A blouse to match my saree"
            />
          </label>
          <label className={styles.field} data-reveal>
            <span>
              When do you need it? <em>optional</em>
            </span>
            <input
              name="date"
              type="date"
              value={order.date}
              onChange={set}
              min={new Date().toLocaleDateString('en-CA')} // today as YYYY-MM-DD, in the visitor's time zone
            />
          </label>
          <label className={styles.field} data-reveal>
            <span>
              Colour, fabric and other details <em>optional</em>
            </span>
            <textarea name="details" rows={3} value={order.details} onChange={set} maxLength={600} />
          </label>
          <div className={styles.send} data-reveal>
            <a className="button" href={customOrderUrl(order)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon size={18} />
              Send on WhatsApp
            </a>
            <p className="caption">You can add reference photos in the chat.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
