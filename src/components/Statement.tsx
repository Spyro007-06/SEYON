import { useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { boutique } from '../content/imagery'
import { site } from '../content/site'
import { useSectionReveal } from '../lib/motion'
import { WorldPicture } from './Picture'
import styles from './Statement.module.css'

/** The two ways to buy, straight after the opening */
const ways = [
  {
    title: 'Ready to wear',
    text: 'Pieces already stitched. Ask us what is available now.',
    action: 'See the pieces',
    href: '#collections',
    image: boutique.pinkFront,
    ratio: '4 / 3',
    focus: '50% 60%',
    sizes: '(max-width: 860px) 100vw, 55vw',
  },
  {
    title: 'Made for you',
    text: 'Designed and stitched to your request.',
    action: 'Start a custom order',
    href: '#custom',
    image: boutique.turquoiseSaree,
    ratio: '4 / 5',
    focus: '50% 50%',
    sizes: '(max-width: 860px) 86vw, 32vw',
  },
]

export function Statement() {
  const root = useRef<HTMLElement>(null)
  useSectionReveal(root)

  return (
    <section ref={root} id="story" className={styles.section} aria-labelledby="story-title">
      <div className="frame">
        <div className={`grid ${styles.head}`}>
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

        <div className={`grid ${styles.ways}`}>
          {/* The hero's thread again: it passes under both photographs like a running stitch */}
          <svg className={`thread ${styles.thread}`} viewBox="0 0 1440 200" aria-hidden="true">
            <path pathLength={1} data-thread d="M0 120C180 40 420 60 700 130S1060 190 1220 110 1380 60 1440 90" />
          </svg>
          {ways.map((way, i) => (
            <div key={way.href} className={styles.way}>
              <div data-mask>
                <WorldPicture image={way.image} ratio={way.ratio} focus={way.focus} sizes={way.sizes} />
              </div>
              {/* On phones it leads from the first way down to the second, and under its photograph */}
              {i === 1 && (
                <svg className={`thread ${styles.threadPhone}`} viewBox="0 0 390 200" aria-hidden="true">
                  <path
                    pathLength={1}
                    data-thread
                    d="M394 10C340 34 292 52 244 50 206 48 190 22 210 12 232 2 244 34 214 54 168 84 84 52 44 96 12 132 36 186 110 190"
                  />
                </svg>
              )}
              <h3 className={styles.wayTitle} data-reveal>
                {way.title}
              </h3>
              <p data-reveal>{way.text}</p>
              <a className={`text-link ${styles.wayLink}`} href={way.href} data-reveal>
                {way.action}
                <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
