import { gsap } from './gsap'

type ParallaxOptions = {
  /** Max offset in px; element travels from +distance to -distance */
  distance?: number
  /** Defaults to the element itself */
  trigger?: Element
  start?: string
  end?: string
}

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Subtle scroll-tied vertical offset. Scoped windows (start/end) let callers
 * keep parallax outside the range of an existing pin on the same element.
 */
export function createParallax(
  target: gsap.TweenTarget,
  {
    distance = 16,
    trigger,
    start = 'top bottom',
    end = 'bottom top',
  }: ParallaxOptions = {},
) {
  return gsap.fromTo(
    target,
    { y: distance },
    {
      y: -distance,
      ease: 'none',
      scrollTrigger: {
        trigger: trigger ?? (target as Element),
        start,
        end,
        scrub: true,
        invalidateOnRefresh: true,
      },
    },
  )
}
