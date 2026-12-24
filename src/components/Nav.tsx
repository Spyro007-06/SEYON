import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { navLinks, site } from '../content/site'
import { instagramUrl, whatsappUrl } from '../lib/links'
import { WhatsAppIcon } from './WhatsAppIcon'
import styles from './Nav.module.css'

export function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [showChat, setShowChat] = useState(false)
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24)
      // The floating button waits for the hero to pass, and steps aside where a section has its own WhatsApp button
      const y = window.innerHeight - 48
      const covered = ['custom', 'contact'].some((id) => {
        const box = document.getElementById(id)?.getBoundingClientRect()
        return box && box.top < y && box.bottom > y
      })
      setShowChat(window.scrollY > window.innerHeight * 0.7 && !covered)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <>
      <header className={`${styles.header} ${scrolled || open ? styles.solid : ''} ${open ? styles.menuOpen : ''}`}>
        <div className={`frame ${styles.bar}`}>
          <a href="#top" className={styles.logo} aria-label="SEYON, back to top">
            <img src="/images/seyon-logo-nav.webp" width={608} height={365} alt="SEYON" />
          </a>

          <nav aria-label="Main" className={styles.desktop}>
            <ul className={styles.links}>
              {navLinks().map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className={item.href === '#contact' ? `button ${styles.cta}` : styles.link}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <button
            ref={toggleRef}
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className={styles.burger} aria-hidden="true">
              <span />
              <span />
            </span>
            <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
          </button>
        </div>
      </header>

      {/* Threadline: a gold thread draws under the bar, then the panel unfolds from it (styles in Nav.module.css) */}
      <div id="mobile-menu" className={`${styles.sheet} ${open ? styles.sheetOpen : ''}`} inert={!open}>
        <nav aria-label="Mobile" className={`frame ${styles.sheetInner}`}>
          <ul className={styles.sheetLinks}>
            {navLinks().map((item, i) => (
              <li key={item.href} style={{ '--i': i } as CSSProperties}>
                <a href={item.href} onClick={() => setOpen(false)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className={styles.sheetContact}>
            <a className="button button--gold" href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon size={18} />
              Chat on WhatsApp
            </a>
            {site.contact.instagram && (
              <a
                className="text-link"
                href={instagramUrl(site.contact.instagram)}
                target="_blank"
                rel="noopener noreferrer"
              >
                @{site.contact.instagram}
              </a>
            )}
          </div>
        </nav>
      </div>

      <a
        className={`${styles.fab} ${showChat && !open ? styles.fabShow : ''}`}
        href={whatsappUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with SEYON on WhatsApp"
        tabIndex={showChat ? 0 : -1}
      >
        <WhatsAppIcon size={28} />
      </a>
    </>
  )
}
