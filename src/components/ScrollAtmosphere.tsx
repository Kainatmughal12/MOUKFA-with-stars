import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/parallax'

/**
 * Soft scroll-scrubbed atmosphere behind page content.
 * Orbs drift and crossfade as the user moves down the page.
 */
export default function ScrollAtmosphere() {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return

    const orbA = root.querySelector('[data-orb="a"]')
    const orbB = root.querySelector('[data-orb="b"]')
    const orbC = root.querySelector('[data-orb="c"]')
    const veil = root.querySelector('[data-veil]')

    const ctx = gsap.context(() => {
      gsap.set([orbA, orbB, orbC], { force3D: true })

      // Full-page scrub — calm vertical journey through color/depth
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: document.documentElement,
          start: 0,
          end: 'max',
          scrub: true,
          invalidateOnRefresh: true,
        },
      })

      tl.fromTo(
        orbA,
        { yPercent: -10, xPercent: 0, opacity: 0.55, scale: 1 },
        { yPercent: 55, xPercent: -18, opacity: 0.25, scale: 1.15, ease: 'none' },
        0,
      )
      tl.fromTo(
        orbB,
        { yPercent: 10, xPercent: 5, opacity: 0.35, scale: 1 },
        { yPercent: -30, xPercent: 20, opacity: 0.55, scale: 1.2, ease: 'none' },
        0,
      )
      tl.fromTo(
        orbC,
        { yPercent: 40, xPercent: -5, opacity: 0.2, scale: 0.9 },
        { yPercent: -15, xPercent: 10, opacity: 0.4, scale: 1.1, ease: 'none' },
        0,
      )
      tl.fromTo(
        veil,
        { opacity: 0.15 },
        { opacity: 0.45, ease: 'none' },
        0,
      )
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={rootRef}
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
      aria-hidden="true"
    >
      {/* Teal signal wash — starts near hero, drifts down */}
      <div
        data-orb="a"
        className="absolute top-[-15%] left-[20%] h-[70vmax] w-[70vmax] rounded-full bg-[radial-gradient(circle,rgba(94,234,212,0.14)_0%,transparent_68%)] blur-3xl will-change-transform"
      />
      {/* Deep indigo — opposite drift for depth */}
      <div
        data-orb="b"
        className="absolute top-[25%] right-[-20%] h-[65vmax] w-[65vmax] rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.16)_0%,transparent_70%)] blur-3xl will-change-transform"
      />
      {/* Soft violet near contact */}
      <div
        data-orb="c"
        className="absolute bottom-[-10%] left-[30%] h-[55vmax] w-[55vmax] rounded-full bg-[radial-gradient(circle,rgba(167,139,250,0.12)_0%,transparent_70%)] blur-3xl will-change-transform"
      />
      {/* Gradual darkening veil as you go deeper */}
      <div
        data-veil
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(5,6,13,0.55)_100%)] opacity-20"
      />
    </div>
  )
}
