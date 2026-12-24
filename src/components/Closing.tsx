import { useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { navLinks, site } from '../content/site'
import { instagramUrl, telUrl, whatsappNumber, whatsappUrl } from '../lib/links'
import { useSectionReveal } from '../lib/motion'
import { WhatsAppIcon } from './WhatsAppIcon'
import styles from './Closing.module.css'

export function Closing() {
  const root = useRef<HTMLElement>(null)
  useSectionReveal(root)
  const { instagram, whatsapp, phone, address, mapsUrl } = site.contact
  const year = new Date().getFullYear()

  return (
    <footer ref={root} id="contact" className={styles.closing} aria-labelledby="contact-title">
      <div className={`frame grid ${styles.top}`}>
        <div className={styles.lead}>
          <h2 id="contact-title" className={styles.title} data-reveal>
            Your next favourite{' '}
            <br />
            <em>look awaits.</em>
          </h2>
          <p className={styles.sub} data-reveal>
            Explore our collections. Find your style. Connect with us.
          </p>
          <a className="button button--gold" href={whatsappUrl()} target="_blank" rel="noopener noreferrer" data-reveal>
            <WhatsAppIcon size={18} />
            Chat on WhatsApp
          </a>
        </div>

        {/* The logo sits on its own ivory plate, exactly as supplied */}
        <div className={styles.plate} data-mask>
          <img
            src="/images/seyon-logo-720.webp"
            width={720}
            height={720}
            loading="lazy"
            decoding="async"
            alt="SEYON — Tailored Elegance, Threadline Designs"
          />
        </div>
      </div>

      <div className={`frame grid ${styles.info}`}>
        {instagram && (
          <div data-reveal>
            <p className={styles.infoLabel}>Instagram</p>
            <a className="text-link" href={instagramUrl(instagram)} target="_blank" rel="noopener noreferrer">
              @{instagram}
              <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
            </a>
          </div>
        )}
        {whatsapp && (
          <div data-reveal>
            <p className={styles.infoLabel}>WhatsApp</p>
            <a className="text-link" href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
              {whatsappNumber()}
            </a>
          </div>
        )}
        {phone && (
          <div data-reveal>
            <p className={styles.infoLabel}>Phone</p>
            <a className="text-link" href={telUrl(phone)}>
              {phone}
            </a>
          </div>
        )}
        {address.length > 0 && (
          <div data-reveal>
            <p className={styles.infoLabel}>Address</p>
            <address className={styles.address}>
              {address.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </address>
            {mapsUrl && (
              <a className="text-link" href={mapsUrl} target="_blank" rel="noopener noreferrer">
                Directions
                <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </a>
            )}
          </div>
        )}
        <nav aria-label="Footer" data-reveal>
          <p className={styles.infoLabel}>Explore</p>
          <ul className={styles.footNav}>
            {navLinks().map((item) => (
              <li key={item.href}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className={`frame ${styles.legal}`}>
        <p>
          © {year} {site.name} · {site.tagline} · {site.subline}
        </p>
      </div>
    </footer>
  )
}
