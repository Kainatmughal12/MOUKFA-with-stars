import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/parallax'
import { REVEAL } from '../lib/reveal'
import ProductShowcase from '../components/ProductShowcase'
import MagneticButton from '../components/MagneticButton'
import TextReveal from '../components/TextReveal'

type HeroProps = {
  ready?: boolean
}

export default function Hero({ ready = false }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null)
  const played = useRef(false)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const eyebrow = root.querySelector<HTMLElement>('[data-hero-eyebrow]')
    const sub = root.querySelector<HTMLElement>('[data-hero-sub]')
    const ctas = gsap.utils.toArray<HTMLElement>('[data-hero-cta]', root)
    const showcase = root.querySelector<HTMLElement>('[data-hero-showcase]')
    const cue = root.querySelector<HTMLElement>('[data-hero-cue]')

    const lifted = [eyebrow, sub, ...ctas, cue].filter(
      (el): el is HTMLElement => Boolean(el),
    )

    if (prefersReducedMotion()) {
      gsap.set(lifted, { autoAlpha: 1, y: 0 })
      if (showcase) gsap.set(showcase, { autoAlpha: 1 })
      return
    }

    gsap.set(lifted, { autoAlpha: 0, y: REVEAL.y })
    // Opacity only — transform would become the containing block for the
    // showcase's pinned ScrollTrigger.
    if (showcase) gsap.set(showcase, { autoAlpha: 0 })

    const ctx = gsap.context(() => {
      // Fade the scroll cue as the user commits to scrolling into the demo
      if (cue) {
        gsap.to(cue, {
          autoAlpha: 0,
          y: -12,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: '+=35%',
            scrub: true,
          },
        })
      }
    }, root)

    if (!ready || played.current) {
      return () => ctx.revert()
    }
    played.current = true

    const tl = gsap.timeline({ defaults: { ease: REVEAL.ease } })

    if (eyebrow) {
      tl.to(eyebrow, { autoAlpha: 1, y: 0, duration: REVEAL.micro }, 0)
    }
    if (sub) {
      tl.to(sub, { autoAlpha: 1, y: 0, duration: REVEAL.duration }, 0.32)
    }
    if (ctas.length) {
      tl.to(
        ctas,
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.65,
          stagger: REVEAL.stagger,
        },
        0.44,
      )
    }
    if (showcase) {
      tl.to(showcase, { autoAlpha: 1, duration: 0.9 }, 0.55)
    }
    if (cue) {
      tl.to(cue, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.95)
    }

    return () => {
      tl.kill()
      ctx.revert()
    }
  }, [ready])

  return (
    <section ref={rootRef} className="relative min-h-screen overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        aria-hidden="true"
      >
        <div className="absolute top-[-10%] left-1/2 h-[55vmax] w-[55vmax] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(94,234,212,0.08)_0%,transparent_65%)] blur-2xl" />
        <div className="absolute right-[-8%] bottom-[10%] h-[40vmax] w-[40vmax] rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.12)_0%,transparent_70%)] blur-3xl" />
        <div className="absolute bottom-0 left-0 h-40 w-full bg-gradient-to-t from-[var(--color-hero-bg)] to-transparent" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col items-center justify-center px-6 pt-24 pb-16 text-center md:px-8 md:pt-28 md:pb-20">
        <p
          data-hero-eyebrow
          className="mb-5 font-mono text-[11px] tracking-[0.18em] text-signal uppercase md:text-xs"
        >
          Web development + AI automation
        </p>

        <TextReveal
          as="h1"
          trigger="immediate"
          play={ready}
          lines={['We build the systems', 'your business runs on.']}
          className="max-w-3xl font-heading text-4xl leading-[1.1] font-semibold tracking-tight text-text-primary [text-shadow:0_0_40px_rgba(10,12,24,0.55)] sm:text-5xl md:text-6xl lg:text-[4.25rem]"
        />

        <p
          data-hero-sub
          className="mt-5 max-w-xl font-body text-base leading-relaxed text-text-muted md:text-lg"
        >
          Websites and AI automations for teams who'd rather ship than wait.
        </p>

        <div className="mt-8 flex w-full max-w-sm flex-col items-stretch gap-3 sm:max-w-none sm:flex-row sm:items-center sm:justify-center sm:gap-4">
          <MagneticButton data-hero-cta className="w-full sm:w-auto">
            <a
              href="#contact"
              className="btn-surface inline-flex w-full items-center justify-center rounded-md bg-signal px-5 py-3 font-body text-sm font-medium text-bg shadow-[0_0_32px_rgba(94,234,212,0.25)]"
            >
              Start a project
            </a>
          </MagneticButton>
          <MagneticButton data-hero-cta className="w-full sm:w-auto">
            <a
              href="#work"
              className="btn-surface inline-flex w-full items-center justify-center rounded-md border border-border bg-panel/30 px-5 py-3 font-body text-sm font-medium text-text-primary backdrop-blur-sm"
            >
              See our work
            </a>
          </MagneticButton>
        </div>

        <div data-hero-showcase className="mt-14 w-full max-w-[900px]">
          <ProductShowcase />
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-6 left-1/2 z-10 -translate-x-1/2">
        <div data-hero-cue className="flex flex-col items-center gap-2">
          <span className="font-mono text-[10px] tracking-[0.2em] text-text-muted/70 uppercase">
            Scroll
          </span>
          <span className="flex h-9 w-5 justify-center rounded-full border border-border/80 pt-1.5">
            <span className="hero-scroll-dot h-1.5 w-1 rounded-full bg-signal" />
          </span>
        </div>
      </div>
    </section>
  )
}
