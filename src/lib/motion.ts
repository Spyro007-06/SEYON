import type { RefObject } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export { gsap, ScrollTrigger, useGSAP }

export const MOTION_OK = '(prefers-reduced-motion: no-preference)'

/**
 * Draws a thread (a path with pathLength 1) from its start to its end; without motion it is simply there.
 * Any length left of the screen counts as drawn already, so the visible part never pops in at the last moment.
 */
export const drawThread = (tl: gsap.core.Timeline, path: gsap.TweenTarget, vars: gsap.TweenVars, at = 0) => {
  const undrawn = (_: number, el: Element) => {
    const { left, width } = el.getBoundingClientRect()
    return 1 - Math.max(0, -left) / (width || 1) // no width: the thread for another screen size, not shown
  }
  // autoRound off: the offset runs from 1 to 0, and GSAP would round it to one or the other
  tl.fromTo(path, { strokeDasharray: '1 1', strokeDashoffset: undrawn }, { strokeDashoffset: 0, autoRound: false, ...vars }, at)
}

/**
 * Entrances for one section, each triggered once as its element enters:
 * [data-reveal] elements rise and fade, staggered when several enter together;
 * [data-mask] frames open from the bottom while their image settles from a slight zoom;
 * [data-thread] paths are drawn.
 * Fades use opacity alone, not visibility, so the keyboard can reach a link that has not appeared yet.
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
          gsap.set(items, { y: 28, opacity: 0 })
          ScrollTrigger.batch(items, {
            start: 'top 90%',
            once: true,
            onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out', stagger: 0.08 }),
          })
        }
        gsap.utils.toArray<HTMLElement>('[data-mask]', root).forEach((frame) => {
          const img = frame.querySelector('[data-img]')
          const tl = gsap.timeline({ scrollTrigger: { trigger: frame, start: 'top 88%', once: true } })
          tl.from(frame, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.4, ease: 'power3.inOut' })
          // The photo's own CSS transition (for hover and touch) waits until the entrance is over, then takes over again
          if (img)
            tl.fromTo(
              img,
              { scale: 1.15, transition: 'none' },
              { scale: 1, duration: 1.8, ease: 'power3.out', clearProps: 'transform,transition' },
              0,
            )
        })
        gsap.utils.toArray<SVGPathElement>('[data-thread]', root).forEach((path) =>
          drawThread(gsap.timeline({ scrollTrigger: { trigger: path, start: 'top 80%', once: true } }), path, {
            duration: 2.6,
            ease: 'power2.inOut',
          }),
        )
      })
      return () => mm.revert()
    },
    { scope },
  )
}
