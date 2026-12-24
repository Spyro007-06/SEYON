import { useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { boutique } from '../content/imagery'
import { products } from '../content/products'
import { site } from '../content/site'
import { drawThread, gsap, MOTION_OK, useGSAP } from '../lib/motion'
import { WorldPicture } from './Picture'
import styles from './Hero.module.css'

/** The category most pieces are in, so the first screen says what SEYON sells; it follows changes made in the admin */
function mainCategory() {
  const counts = new Map<string, number>()
  for (const p of products) counts.set(p.category, (counts.get(p.category) ?? 0) + 1)
  const top = [...counts].sort((a, b) => b[1] - a[1])[0]
  return top ? top[0].toLowerCase() : 'styles'
}

export function Hero() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.1 })
        tl.from('[data-hero-frame]', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.6, ease: 'power3.inOut' })
          .from('[data-hero-frame] [data-img]', { scale: 1.14, duration: 2.8, ease: 'power2.out' }, 0)
          .from('[data-line]', { yPercent: 110, duration: 1.3, stagger: 0.12 }, 0.35)
          .from('[data-hero-fade]', { y: 18, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.08 }, 0.85)
        // The thread is pulled through the word, then on under the photograph, where most of its length is out of sight
        drawThread(tl, '[data-thread-in]', { duration: 1, ease: 'power1.in' }, 0.9)
        drawThread(tl, '[data-thread-out]', { duration: 4, ease: 'none' }, 1.9)
        // The photograph settles a little closer as the hero scrolls away
        gsap.to('[data-hero-frame] > div', {
          scale: 1.06,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} className={styles.hero} aria-labelledby="hero-title">
      <figure className={styles.figure}>
        <div className={styles.photo} data-hero-frame>
          <WorldPicture
            image={boutique.mintBack}
            ratio="auto"
            focus="50% 42%"
            sizes="(max-width: 860px) 92vw, 56vw" // just under full width: most phones then take the 1100px file. Same in index.html
            eager
          />
        </div>
        <figcaption className={`caption ${styles.caption}`} data-hero-fade>
          {boutique.mintBack.caption}
        </figcaption>
      </figure>

      <div className={styles.text}>
        <p className={`label ${styles.brand}`} data-hero-fade>
          {site.name} · {site.tagline}
        </p>

        {/* A gold thread enters from the page edge, runs through the word "thread" and on under the photograph */}
        <h1 id="hero-title" className={styles.title}>
          <span className={styles.mask}>
            <span className={styles.line1} data-line>
              Where every
            </span>
          </span>{' '}
          <span className={styles.strung}>
            <svg className={`thread ${styles.threadIn}`} viewBox="0 0 1400 100" aria-hidden="true">
              <path pathLength={1} data-thread-in d="M0 70C300 20 520 96 820 66S1230 30 1404 41" />
            </svg>
            <span className={styles.mask}>
              <span className={styles.line2} data-line>
                thread
              </span>
            </span>
            <svg className={`thread ${styles.threadOut}`} viewBox="0 0 900 100" aria-hidden="true">
              <path
                pathLength={1}
                data-thread-out
                d="M-4 87C34 91 72 82 92 56 108 34 98 8 80 12 58 18 70 72 122 72 178 72 214 40 300 44 440 50 640 66 900 40"
              />
            </svg>
          </span>{' '}
          <span className={styles.mask}>
            <span className={styles.line3} data-line>
              tells a story.
            </span>
          </span>
        </h1>

        <p className={styles.copy} data-hero-fade>
          Discover {mainCategory()}, ready to wear or made to your request.
        </p>
        <div className={styles.actions} data-hero-fade>
          <a href="#collections" className="button button--gold">
            Explore the Collection
            <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
          </a>
          <a href="#custom" className="text-link">
            Have one made for you
          </a>
        </div>
      </div>
    </section>
  )
}
