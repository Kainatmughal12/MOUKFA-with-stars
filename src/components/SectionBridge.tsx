import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/parallax'

type SectionBridgeProps = {
  /** Accent color for the approaching section wash */
  accent?: 'teal' | 'indigo' | 'violet' | 'pink'
}

const ACCENTS: Record<NonNullable<SectionBridgeProps['accent']>, string> = {
  teal: 'rgba(94,234,212,0.1)',
  indigo: 'rgba(99,102,241,0.12)',
  violet: 'rgba(167,139,250,0.12)',
  pink: 'rgba(244,114,182,0.1)',
}

/**
 * Scrubbed handoff between sections — outgoing veil lifts while the next
 * accent wash fades in. Absolute overlays only; never touches section pins.
 */
export default function SectionBridge({ accent = 'teal' }: SectionBridgeProps) {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return

    const veil = root.querySelector('[data-bridge-veil]')
    const wash = root.querySelector('[data-bridge-wash]')
    const line = root.querySelector('[data-bridge-line]')

    const ctx = gsap.context(() => {
      gsap.set(veil, { opacity: 0 })
      gsap.set(wash, { opacity: 0, scaleY: 0.6 })
      gsap.set(line, { scaleX: 0, opacity: 0 })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: 'top 90%',
          end: 'bottom 40%',
          scrub: true,
        },
      })

      tl.to(veil, { opacity: 0.55, duration: 0.35, ease: 'none' }, 0)
        .to(line, { scaleX: 1, opacity: 1, duration: 0.4, ease: 'none' }, 0.1)
        .to(wash, { opacity: 1, scaleY: 1, duration: 0.45, ease: 'none' }, 0.15)
        .to(veil, { opacity: 0, duration: 0.35, ease: 'none' }, 0.55)
        .to(wash, { opacity: 0.35, duration: 0.3, ease: 'none' }, 0.65)
    }, root)

    return () => ctx.revert()
  }, [accent])

  return (
    <div
      ref={rootRef}
      className="pointer-events-none relative z-[5] h-24 w-full md:h-32"
      aria-hidden="true"
    >
      <div
        data-bridge-veil
        className="absolute inset-0 bg-gradient-to-b from-transparent via-[rgba(5,6,13,0.65)] to-transparent opacity-0"
      />
      <div
        data-bridge-wash
        className="absolute top-1/2 left-1/2 h-[120%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 blur-3xl"
        style={{
          background: `radial-gradient(ellipse, ${ACCENTS[accent]} 0%, transparent 70%)`,
        }}
      />
      <div
        data-bridge-line
        className="absolute top-1/2 left-1/2 h-px w-24 origin-center -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-transparent via-border to-transparent opacity-0"
      />
    </div>
  )
}
