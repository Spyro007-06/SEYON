import { useRef } from 'react'
import { boutique } from '../content/imagery'
import { useSectionReveal } from '../lib/motion'
import { WorldPicture } from './Picture'
import styles from './Details.module.css'

const panels = [
  { image: boutique.detailTurquoise, focus: '45% 60%' },
  { image: boutique.detailMint, focus: '25% 60%' },
  { image: boutique.detailPink, focus: '55% 35%' },
]

/** Closes the gallery: the needlework of three of its pieces, seen up close */
export function Details() {
  const root = useRef<HTMLElement>(null)
  useSectionReveal(root)

  return (
    <section ref={root} className={styles.section} aria-labelledby="details-title">
      <div className={styles.words}>
        <h2 id="details-title" className={styles.title} data-reveal>
          The beauty <br />
          is always <br />
          <em>in the details.</em>
        </h2>
        <svg className={`thread ${styles.thread}`} viewBox="0 0 400 80" aria-hidden="true">
          <path pathLength={1} data-thread d="M-4 44C60 22 120 78 200 60 262 46 250 8 228 16 204 26 232 72 290 66 340 60 370 40 440 52" />
        </svg>
      </div>
      <div className={styles.panels} data-mask>
        {panels.map(({ image, focus }) => (
          <figure key={image.base} className={styles.panel}>
            <WorldPicture image={image} ratio="auto" focus={focus} sizes="(max-width: 860px) 60vw, 40vw" />
            <figcaption className={`caption ${styles.caption}`}>{image.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
