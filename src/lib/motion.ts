import type { RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export { gsap, ScrollTrigger, useGSAP }

export const MOTION_OK = '(prefers-reduced-motion: no-preference)'

/**
 * Entrance for one section, triggered once as it enters:
 * [data-reveal] elements rise and fade in document order, staggered;
 * [data-mask] frames open from the bottom while their image settles from a slight zoom.
 * Starting states are set by script only, so content stays visible if JS or motion is off.
 * useGSAP scopes and reverts everything (including ScrollTriggers) on unmount.
 */
export function useSectionReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const root = scope.current
        if (!root) return
        const items = gsap.utils.toArray<HTMLElement>('[data-reveal]', root)
        if (items.length) {
          gsap.from(items, {
            y: 28,
            autoAlpha: 0,
            duration: 1.1,
            ease: 'power3.out',
            stagger: 0.08,
            scrollTrigger: { trigger: root, start: 'top 78%', once: true },
          })
        }
        gsap.utils.toArray<HTMLElement>('[data-mask]', root).forEach((frame) => {
          const img = frame.querySelector('[data-img]')
          const tl = gsap.timeline({ scrollTrigger: { trigger: frame, start: 'top 88%', once: true } })
          tl.from(frame, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.4, ease: 'power3.inOut' })
          if (img) tl.from(img, { scale: 1.15, duration: 1.8, ease: 'power3.out' }, 0)
        })
      })
      return () => mm.revert()
    },
    { scope },
  )
}
