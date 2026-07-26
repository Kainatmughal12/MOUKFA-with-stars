import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/parallax'
import { REVEAL } from '../lib/reveal'

/** Hairline rule that draws as the section approaches — leads the header beat. */
export default function SectionDivider() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (prefersReducedMotion()) {
      gsap.set(el, { autoAlpha: 1, scaleX: 1 })
      return
    }

    const ctx = gsap.context(() => {
      gsap.set(el, { autoAlpha: 0, scaleX: 0 })
      gsap.to(el, {
        autoAlpha: 1,
        scaleX: 1,
        duration: 0.9,
        ease: REVEAL.ease,
        scrollTrigger: {
          trigger: el,
          start: REVEAL.early,
          toggleActions: 'play none none none',
        },
      })
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-x-0 top-0 h-px origin-center bg-gradient-to-r from-transparent via-border to-transparent"
      aria-hidden="true"
    />
  )
}
