import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/parallax'
import { clipLinesIn, prepareClipLines, REVEAL } from '../lib/reveal'

type SectionHeaderProps = {
  eyebrow: string
  title: string
  titleLine2?: string
  align?: 'center' | 'left'
  className?: string
}

/**
 * Canonical section entrance: eyebrow → rule → clip title.
 * Used by every major section so headings share one rhythm.
 */
export default function SectionHeader({
  eyebrow,
  title,
  titleLine2,
  align = 'center',
  className = '',
}: SectionHeaderProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const played = useRef(false)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const eyebrowEl = root.querySelector('[data-section-eyebrow]')
    const rule = root.querySelector('[data-section-rule]')
    const inners = root.querySelectorAll<HTMLElement>('[data-reveal-inner]')

    if (prefersReducedMotion()) {
      gsap.set([eyebrowEl, rule], { autoAlpha: 1, y: 0, scaleX: 1 })
      gsap.set(inners, { yPercent: 0, autoAlpha: 1 })
      played.current = true
      return
    }

    if (played.current) {
      gsap.set([eyebrowEl, rule], { autoAlpha: 1, y: 0, scaleX: 1 })
      gsap.set(inners, { yPercent: 0, autoAlpha: 1 })
      return
    }

    const ctx = gsap.context(() => {
      gsap.set(eyebrowEl, { autoAlpha: 0, y: 16 })
      gsap.set(rule, { autoAlpha: 0, scaleX: 0 })
      prepareClipLines(inners)

      const play = () => {
        if (played.current) return
        played.current = true

        const tl = gsap.timeline({ defaults: { ease: REVEAL.ease } })
        tl.to(
          eyebrowEl,
          { autoAlpha: 1, y: 0, duration: REVEAL.micro },
          0,
        )
        tl.to(
          rule,
          { autoAlpha: 1, scaleX: 1, duration: 0.65 },
          0.06,
        )
        clipLinesIn(
          { targets: inners, duration: REVEAL.duration, stagger: 0.1 },
          0.12,
          tl,
        )
      }

      const st = ScrollTrigger.create({
        trigger: root,
        start: REVEAL.start,
        once: true,
        onEnter: play,
      })

      if (st.isActive || st.progress > 0) play()
    }, root)

    return () => ctx.revert()
  }, [eyebrow, title, titleLine2])

  const lines = titleLine2 ? [title, titleLine2] : [title]
  const centered = align === 'center'

  return (
    <div
      ref={rootRef}
      className={`relative ${centered ? 'text-center' : 'text-left'} ${className}`}
    >
      <div
        className="pointer-events-none absolute -inset-x-8 -top-10 -bottom-6 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(94,234,212,0.07)_0%,transparent_70%)] blur-2xl"
        aria-hidden="true"
      />

      <p
        data-section-eyebrow
        className="mb-4 font-mono text-[11px] tracking-[0.22em] text-signal uppercase md:text-xs"
        style={{ opacity: 0 }}
      >
        {eyebrow}
      </p>

      <div
        data-section-rule
        className={`mb-6 h-px w-14 bg-signal ${
          centered ? 'mx-auto origin-center' : 'origin-left'
        }`}
        style={{ opacity: 0 }}
        aria-hidden="true"
      />

      <h2 className="font-heading text-3xl leading-[1.15] font-semibold tracking-tight text-text-primary sm:text-4xl md:text-5xl lg:text-[3.25rem]">
        {lines.map((line) => (
          <span key={line} className="block overflow-hidden py-[0.06em]">
            <span
              data-reveal-inner
              className="block will-change-transform"
              style={{ opacity: 0 }}
            >
              {line}
            </span>
          </span>
        ))}
      </h2>
    </div>
  )
}
