import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import { categories, products, type Category, type Product } from '../content/products'
import { productEnquiryUrl } from '../lib/links'
import { gsap, MOTION_OK, ScrollTrigger, useGSAP, useSectionReveal } from '../lib/motion'
import { PhotoSlot } from './Picture'
import styles from './Collection.module.css'

type Filter = Category | 'All'

const photosOf = (p: Product) => (p.image ? [p.image, ...(p.moreImages ?? [])] : [])

export function Collection() {
  const root = useRef<HTMLElement>(null)
  const gallery = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState<Filter>('All')
  const [viewing, setViewing] = useState<number | null>(null) // place in `shots`
  useSectionReveal(root)

  const filters = useMemo<Filter[]>(
    () => ['All', ...categories.filter((c) => products.some((p) => p.category === c))],
    [],
  )
  const shown = active === 'All' ? products : products.filter((p) => p.category === active)

  // Every photo of the pieces shown, in order: the larger view steps through a piece's photos, then on to the next piece
  const shots = shown.flatMap((product) => photosOf(product).map((src, i) => ({ product, src, i })))

  // First pass: pieces rise in as they scroll in. After a filter change: the new set fades up in place.
  // Compared with the filter of the previous run, so a repeated run (StrictMode) is not mistaken for a filter change
  const lastFilter = useRef(active)
  useGSAP(
    () => {
      const filterChanged = lastFilter.current !== active
      lastFilter.current = active
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const items = gsap.utils.toArray<HTMLElement>('[data-piece]', gallery.current)
        if (!filterChanged) {
          gsap.set(items, { y: 40, opacity: 0 })
          ScrollTrigger.batch(items, {
            start: 'top 90%',
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out', stagger: 0.09 }),
          })
        } else {
          gsap.fromTo(
            items,
            { y: 24, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.06 },
          )
          ScrollTrigger.refresh()
        }
      })
      return () => mm.revert()
    },
    { scope: gallery, dependencies: [active] },
  )

  return (
    <section ref={root} id="collections" className={styles.section} aria-labelledby="collections-title">
      <div className="frame">
        <div className={`grid ${styles.head}`}>
          <h2 id="collections-title" className={styles.title} data-reveal>
            The Collections
          </h2>
          <p className={styles.intro} data-reveal>
            See something you love? Ask about it on WhatsApp and we will reply with details.
          </p>
          <div className={styles.filters} role="group" aria-label="Filter by category" data-reveal>
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                className={styles.filter}
                aria-pressed={active === f}
                onClick={() => setActive(f)}
              >
                {f}
                <span className={styles.count} aria-hidden="true">
                  {f === 'All' ? products.length : products.filter((p) => p.category === f).length}
                </span>
              </button>
            ))}
          </div>
        </div>

        <p className="visually-hidden" aria-live="polite">
          Showing {shown.length} {shown.length === 1 ? 'piece' : 'pieces'}
          {active === 'All' ? '' : ` in ${active}`}
        </p>

        <ul ref={gallery} className={styles.gallery}>
          {shown.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onView={() => setViewing(shots.findIndex((shot) => shot.product === product))}
            />
          ))}
        </ul>
      </div>
      <PhotoViewer shots={shots} at={viewing} onStep={setViewing} onClose={() => setViewing(null)} />
    </section>
  )
}

function ProductCard({ product, onView }: { product: Product; onView: () => void }) {
  const photoCount = photosOf(product).length
  const photo = (
    <PhotoSlot
      src={product.image}
      alt={product.imageAlt ?? product.name}
      ratio="var(--piece-ratio)"
      placeholder="Photograph to be added"
      placeholderTitle={product.category}
      focus={product.focus}
    />
  )
  return (
    <li className={styles.piece} data-piece>
      {/* Tapping the photograph opens it larger; enquiring is the separate link below */}
      {product.image ? (
        <button
          type="button"
          className={styles.media}
          onClick={onView}
          aria-label={`View ${photoCount > 1 ? `${photoCount} larger photos` : 'a larger photo'} of ${product.name}`}
        >
          {photo}
        </button>
      ) : (
        <div className={styles.media}>{photo}</div>
      )}
      <div className={styles.meta}>
        <h3 className={styles.name}>{product.name}</h3>
        <p className={styles.category}>
          {product.category}
          {product.price && <span className={styles.price}> · {product.price}</span>}
          {photoCount > 1 && ` · ${photoCount}\u00a0photos`}
        </p>
        {product.description && <p className={styles.description}>{product.description}</p>}
        <a
          className={`text-link ${styles.enquire}`}
          href={productEnquiryUrl(product)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>
            Enquire<span className={styles.onWhatsApp}> on WhatsApp</span>
          </span>
          <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
          <span className="visually-hidden">about {product.name} (opens WhatsApp)</span>
        </a>
      </div>
    </li>
  )
}

interface Shot {
  product: Product
  src: string
  /** Which of the piece's photos this is, from 0 */
  i: number
}

/**
 * The photos, large, in a native modal dialog. Arrows, arrow keys and swipes step through them;
 * Escape, the close button or a tap outside the photo closes it.
 */
function PhotoViewer({
  shots,
  at,
  onStep,
  onClose,
}: {
  shots: Shot[]
  at: number | null
  onStep: (at: number) => void
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const touchX = useRef<number | null>(null)
  const open = at !== null

  useEffect(() => {
    const el = dialog.current
    if (!open || !el) return
    if (!el.open) el.showModal()
    // Stepping to another piece can remove the focused thumbnail: keep the keyboard inside the dialog
    else if (!el.contains(document.activeElement)) el.querySelector('button')?.focus()
  }, [open, at])

  // A sideways swipe must not count as a scroll: browsers ignore the first tap after one, so Close would need two.
  // React's own touchmove listener cannot cancel it, hence addEventListener
  useEffect(() => {
    const el = dialog.current
    const onMove = (e: TouchEvent) => {
      if (touchX.current !== null && e.cancelable && Math.abs(e.touches[0].clientX - touchX.current) > 8) e.preventDefault()
    }
    el?.addEventListener('touchmove', onMove, { passive: false })
    return () => el?.removeEventListener('touchmove', onMove)
  }, [])

  const shot = open ? shots[at] : undefined
  const step = (by: 1 | -1) => open && onStep((at + by + shots.length) % shots.length)
  const photos = shot ? photosOf(shot.product) : []

  return (
    <dialog
      ref={dialog}
      className={styles.viewer}
      aria-label={shot?.product.name}
      onClose={onClose}
      onClick={(e) => !(e.target as Element).closest('img, button, figcaption') && e.currentTarget.close()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1)
        if (e.key === 'ArrowLeft') step(-1)
      }}
      onTouchStart={(e) => {
        // One finger on an unzoomed page is a swipe; anything else is the visitor zooming into the photo
        touchX.current = e.touches.length === 1 && (window.visualViewport?.scale ?? 1) < 1.05 ? e.touches[0].clientX : null
      }}
      onTouchEnd={(e) => {
        const moved = touchX.current === null ? 0 : e.changedTouches[0].clientX - touchX.current
        touchX.current = null
        if (Math.abs(moved) > 50) step(moved < 0 ? 1 : -1)
      }}
    >
      <button type="button" className={styles.viewerClose} onClick={() => dialog.current?.close()} autoFocus>
        <X size={24} strokeWidth={1.5} aria-hidden="true" />
        <span className="visually-hidden">Close</span>
      </button>
      {shot && (
        <figure className={styles.viewerFigure}>
          <div className={styles.viewerStage}>
            <img
              key={shot.src}
              src={shot.src}
              alt={
                shot.i === 0
                  ? (shot.product.imageAlt ?? shot.product.name)
                  : `${shot.product.name}, photo ${shot.i + 1} of ${photos.length}`
              }
            />
          </div>
          <div className={styles.viewerNav} hidden={shots.length === 1}>
            <button type="button" className={styles.viewerStep} onClick={() => step(-1)}>
              <ArrowLeft size={22} strokeWidth={1.5} aria-hidden="true" />
              <span className="visually-hidden">Previous photo</span>
            </button>
            <div className={styles.thumbs}>
              {photos.length > 1 &&
                photos.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    className={styles.thumb}
                    aria-label={`Photo ${i + 1} of ${photos.length}`}
                    aria-current={i === shot.i}
                    onClick={() => onStep(at! - shot.i + i)}
                  >
                    <img src={src} alt="" />
                  </button>
                ))}
            </div>
            <button type="button" className={styles.viewerStep} onClick={() => step(1)}>
              <ArrowRight size={22} strokeWidth={1.5} aria-hidden="true" />
              <span className="visually-hidden">Next photo</span>
            </button>
          </div>
          <figcaption className={styles.viewerCaption} aria-live="polite">
            <span className={styles.category}>
              {shot.product.category}
              {shot.product.price && <span className={styles.price}> · {shot.product.price}</span>}
            </span>
            <span className={styles.viewerName}>{shot.product.name}</span>
            {shot.product.description && <span className={styles.description}>{shot.product.description}</span>}
            <a
              className={`text-link ${styles.enquire}`}
              href={productEnquiryUrl(shot.product)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Enquire on WhatsApp
              <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
              <span className="visually-hidden">about {shot.product.name} (opens WhatsApp)</span>
            </a>
          </figcaption>
        </figure>
      )}
    </dialog>
  )
}
