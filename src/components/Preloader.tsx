import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'

type PreloaderProps = {
  /** Fires mid-exit so hero/nav can start while the loader is still fading */
  onRevealStart?: () => void
  onComplete: () => void
}

export default function Preloader({ onRevealStart, onComplete }: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const percentRef = useRef<HTMLSpanElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const [finished, setFinished] = useState(false)
  const completed = useRef(false)
  const revealed = useRef(false)

  useEffect(() => {
    const root = rootRef.current
    const percentEl = percentRef.current
    const barEl = barRef.current
    if (!root || !percentEl || !barEl) return

    document.body.style.overflow = 'hidden'

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const startReveal = () => {
      if (revealed.current) return
      revealed.current = true
      onRevealStart?.()
    }

    const finish = () => {
      if (completed.current) return
      completed.current = true
      document.body.style.overflow = ''
      setFinished(true)
      onComplete()
    }

    const ctx = gsap.context(() => {
      gsap.set(barEl, { scaleX: 0, transformOrigin: 'left center' })

      const tl = gsap.timeline({ onComplete: finish })

      if (reducedMotion) {
        percentEl.textContent = '100'
        gsap.set(barEl, { scaleX: 1 })
        startReveal()
        tl.to({}, { duration: 0.25 })
        tl.to(root, {
          autoAlpha: 0,
          yPercent: -6,
          duration: 0.2,
          ease: 'power2.in',
        })
        return
      }

      const proxy = { value: 0 }

      tl.to(proxy, {
        value: 100,
        duration: 2,
        ease: 'power1.inOut',
        onUpdate: () => {
          percentEl.textContent = String(Math.round(proxy.value))
          gsap.set(barEl, { scaleX: proxy.value / 100 })
          if (proxy.value >= 78) startReveal()
        },
      })
      tl.to({}, { duration: 0.15 })
      tl.add(startReveal)
      tl.to(root, {
        autoAlpha: 0,
        yPercent: -12,
        duration: 0.7,
        ease: 'power2.inOut',
      })
    }, root)

    return () => {
      ctx.revert()
      document.body.style.overflow = ''
    }
  }, [onComplete, onRevealStart])

  if (finished) return null

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[300] flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,_#14182e_0%,_var(--color-hero-bg)_55%,_#05060d_100%)]"
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <p className="mb-6 font-mono text-[11px] tracking-[0.22em] text-text-muted uppercase">
        Moukfa
      </p>

      <span
        ref={percentRef}
        className="font-mono text-6xl font-medium tracking-tight text-text-primary tabular-nums sm:text-7xl"
      >
        0
      </span>

      <div className="mt-8 h-[2px] w-40 overflow-hidden rounded-full bg-border sm:w-52">
        <div
          ref={barRef}
          className="h-full w-full origin-left scale-x-0 bg-signal will-change-transform"
        />
      </div>

      <p className="mt-5 font-mono text-[10px] tracking-[0.2em] text-text-muted uppercase">
        Loading
      </p>
    </div>
  )
}
