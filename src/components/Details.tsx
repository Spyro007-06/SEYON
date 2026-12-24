import { useRef } from 'react'
import { boutique } from '../content/imagery'
import { useSectionReveal } from '../lib/motion'
import { WorldPicture } from './Picture'
import styles from './Details.module.css'

const panels = [
  { image: boutique.turquoiseDetail, focus: '62% 30%' },
  { image: boutique.mintSleeve, focus: '50% 40%' },
  { image: boutique.pinkFront, focus: '50% 62%' },
]

export function Details() {
  const root = useRef<HTMLElement>(null)
  useSectionReveal(root)

  return (
    <section ref={root} className={styles.section} aria-labelledby="details-title">
      <div className="frame grid">
        <h2 id="details-title" className={styles.title} data-reveal>
          The beauty is always{' '}
          <br />
          <em>in the details.</em>
        </h2>
      </div>
      <div className={styles.band} data-mask>
        {panels.map(({ image, focus }) => (
          <div key={image.base} className={styles.panel}>
            <WorldPicture image={image} ratio="auto" focus={focus} sizes="(max-width: 860px) 60vw, 40vw" />
          </div>
        ))}
      </div>
      <p className={`frame caption ${styles.caption}`} data-reveal>
        {panels.map((p) => p.image.caption).join(' · ')}
      </p>
    </section>
  )
}
