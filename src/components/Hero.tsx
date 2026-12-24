import { useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { boutique } from '../content/imagery'
import { products } from '../content/products'
import { site } from '../content/site'
import { gsap, MOTION_OK, useGSAP } from '../lib/motion'
import { WorldPicture } from './Picture'
import styles from './Hero.module.css'

/*
 * A spread of two pieces: the mint back leads, the pink kolam sleeve stands beside it.
 * The panels are tall and narrow, so their height decides the file size: sizes = panel height × image aspect.
 */
const panels = [
  { image: boutique.mintBack, focus: '47% 52%', sizes: '(max-width: 860px) calc(40vh * 0.96), calc((100vh - 4.75rem) * 0.96)' },
  { image: boutique.pinkSleeve, focus: '40% 50%', sizes: '(max-width: 860px) calc(40vh * 0.53), calc((100vh - 4.75rem) * 0.53)' },
]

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
        tl.from('[data-hero-frame]', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.6, ease: 'power3.inOut', stagger: 0.18 })
          .from('[data-hero-frame] [data-img]', { scale: 1.14, duration: 2.8, ease: 'power2.out', stagger: 0.18 }, 0)
          .from('[data-line]', { yPercent: 110, duration: 1.3, stagger: 0.12 }, 0.35)
          .from('[data-hero-fade]', { y: 18, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.08 }, 0.85)
      })
      // Wide screens only: the photographs settle a little closer as the hero scrolls away
      mm.add(`${MOTION_OK} and (min-width: 861px)`, () => {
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
        <div className={styles.photos}>
          {panels.map(({ image, focus, sizes }, i) => (
            <div key={image.base} className={styles.photo} data-hero-frame>
              <WorldPicture image={image} ratio="auto" focus={focus} sizes={sizes} eager={i === 0} />
            </div>
          ))}
        </div>
        <figcaption className={`caption ${styles.caption}`} data-hero-fade>
          {panels.map((panel) => panel.image.caption).join(' · ')}
        </figcaption>
      </figure>

      <div className={styles.text}>
        <p className={`label ${styles.brand}`} data-hero-fade>
          {site.name} · {site.tagline}
        </p>

        {/* Three stepped lines; "thread" stands alone, the way one thread runs through the logo */}
        <h1 id="hero-title" className={styles.title}>
          <span className={styles.mask}>
            <span className={styles.line1} data-line>
              Where every
            </span>
          </span>{' '}
          <span className={styles.mask}>
            <span className={styles.line2} data-line>
              thread
            </span>
          </span>{' '}
          <span className={styles.mask}>
            <span className={styles.line3} data-line>
              tells a story.
            </span>
          </span>
        </h1>

        <div className={styles.copy}>
          <p data-hero-fade>
            Discover thoughtfully curated {mainCategory()}, ready to wear or designed and stitched to your request.
          </p>
          <a href="#collections" className="button" data-hero-fade>
            Explore the Collection
            <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
