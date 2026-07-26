import { gsap } from './gsap'
import { prefersReducedMotion } from './parallax'

/**
 * Shared motion language — every section entrance should speak this dialect
 * so the page reads as one continuous scroll, not five separate demos.
 */
export const REVEAL = {
  start: 'top 85%',
  /** Soft lead-in for section hairlines / early atmosphere */
  early: 'top 90%',
  y: 28,
  duration: 0.75,
  stagger: 0.09,
  ease: 'power3.out',
  /** Slightly snappier micro-bits (tags, fields, rows) */
  micro: 0.55,
} as const

type FadeUpOptions = {
  trigger: Element
  targets: gsap.TweenTarget
  start?: string
  y?: number
  duration?: number
  stagger?: number
  delay?: number
}

/**
 * Standard fade+slide reveal used across sections for scroll harmony.
 * Returns a timeline (caller should clean up via gsap.context).
 */
export function fadeUpReveal({
  trigger,
  targets,
  start = REVEAL.start,
  y = REVEAL.y,
  duration = REVEAL.duration,
  stagger = 0,
  delay = 0,
}: FadeUpOptions) {
  if (prefersReducedMotion()) {
    gsap.set(targets, { autoAlpha: 1, y: 0 })
    return null
  }

  gsap.set(targets, { autoAlpha: 0, y })

  return gsap
    .timeline({
      scrollTrigger: {
        trigger,
        start,
        toggleActions: 'play none none none',
      },
      delay,
    })
    .to(targets, {
      autoAlpha: 1,
      y: 0,
      duration,
      stagger,
      ease: REVEAL.ease,
    })
}

type ClipRevealOptions = {
  targets: gsap.TweenTarget
  duration?: number
  stagger?: number
}

/** Clip-line settle used by TextReveal / SectionHeader / parent timelines */
export function clipLinesIn(
  { targets, duration = REVEAL.duration, stagger = REVEAL.stagger }: ClipRevealOptions,
  position?: gsap.Position,
  tl?: gsap.core.Timeline,
) {
  const vars = {
    yPercent: 0,
    autoAlpha: 1,
    duration,
    stagger,
    ease: REVEAL.ease,
  }

  if (tl) {
    tl.to(targets, vars, position)
    return tl
  }

  return gsap.to(targets, vars)
}

export function prepareClipLines(targets: gsap.TweenTarget) {
  if (prefersReducedMotion()) {
    gsap.set(targets, { yPercent: 0, autoAlpha: 1 })
    return
  }
  gsap.set(targets, { yPercent: 110, autoAlpha: 0 })
}
