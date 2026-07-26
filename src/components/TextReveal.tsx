import { useEffect, useRef, type ElementType } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/parallax'
import { clipLinesIn, prepareClipLines, REVEAL } from '../lib/reveal'

type TextRevealProps = {
  lines: string[]
  as?: ElementType
  className?: string
  /**
   * 'scroll' — own ScrollTrigger
   * 'immediate' — wait for `play`
   * 'parent' — prepare clip state only; parent timeline owns the reveal
   */
  trigger?: 'scroll' | 'immediate' | 'parent'
  play?: boolean
  start?: string
}

/**
 * Line-clip text reveal. Guards against React re-renders that recreate the
 * `lines` array — those used to re-hide text while skipping the animation.
 */
export default function TextReveal({
  lines,
  as: Tag = 'p',
  className,
  trigger = 'scroll',
  play = false,
  start = REVEAL.start,
}: TextRevealProps) {
  const rootRef = useRef<HTMLElement | null>(null)
  const played = useRef(false)
  const linesKey = lines.join('\n')

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const inners = root.querySelectorAll<HTMLElement>('[data-reveal-inner]')
    if (!inners.length) return

    if (prefersReducedMotion()) {
      gsap.set(inners, { yPercent: 0, autoAlpha: 1 })
      played.current = true
      return
    }

    if (played.current) {
      gsap.set(inners, { yPercent: 0, autoAlpha: 1 })
      return
    }

    // Parent timeline owns playback — leave clip state alone after first paint
    if (trigger === 'parent') {
      return
    }

    prepareClipLines(inners)

    const animate = () => {
      if (played.current) return
      played.current = true
      clipLinesIn({ targets: inners })
    }

    if (trigger === 'immediate') {
      if (play) animate()
      return () => {
        gsap.killTweensOf(inners)
      }
    }

    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: root,
        start,
        once: true,
        onEnter: animate,
      })

      if (st.isActive || st.progress > 0) animate()
    }, root)

    return () => ctx.revert()
  }, [trigger, play, start, linesKey])

  return (
    <Tag ref={rootRef} className={className}>
      {lines.map((line) => (
        <span key={line} className="block overflow-hidden py-[0.08em]">
          <span
            data-reveal-inner
            className="block will-change-transform"
            style={{ opacity: 0 }}
          >
            {line}
          </span>
        </span>
      ))}
    </Tag>
  )
}
