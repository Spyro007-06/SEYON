import { useRef } from 'react'
import { site } from '../content/site'
import { useSectionReveal } from '../lib/motion'
import styles from './Statement.module.css'

export function Statement() {
  const root = useRef<HTMLElement>(null)
  useSectionReveal(root)

  return (
    <section ref={root} id="story" className={styles.section} aria-labelledby="story-title">
      <div className="frame grid">
        <h2 id="story-title" className={styles.title} data-reveal>
          Style is personal.{' '}
          <br />
          <em>Elegance is timeless.</em>
        </h2>
        <div className={styles.copy}>
          <span className="divider" aria-hidden="true" data-reveal>
            {/* the lotus point from the logo's divider */}
            <svg width="22" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="1">
              <path d="M11 1c2.2 2.4 2.2 7.6 0 12-2.2-4.4-2.2-9.6 0-12Z" />
              <path d="M11 13C9.5 9 6 6.5 2.5 6.2 3.4 10 6.8 12.8 11 13Zm0 0c1.5-4 5-6.5 8.5-6.8-.9 3.8-4.3 6.6-8.5 6.8Z" />
            </svg>
          </span>
          {(site.story.length
            ? site.story
            : [
                'At SEYON, every collection celebrates the beauty of thoughtful dressing, timeless elegance, and the little details that make every look your own.',
              ]
          ).map((paragraph) => (
            <p key={paragraph} data-reveal>
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </section>
  )
}
