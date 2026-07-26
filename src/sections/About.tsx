import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { createParallax, prefersReducedMotion } from '../lib/parallax'
import { createScrollGatedLoop } from '../lib/loop'
import { clipLinesIn, prepareClipLines, REVEAL } from '../lib/reveal'
import SectionDivider from '../components/SectionDivider'
import TextReveal from '../components/TextReveal'

const stats = [
  { prefix: '', value: 40, suffix: '+', label: 'Projects shipped' },
  { prefix: '<', value: 2, suffix: 'h', label: 'Response time' },
  { prefix: '', value: 98, suffix: '%', label: 'Client satisfaction' },
  { prefix: '', value: 5, suffix: 'yr', label: 'Avg. partnership' },
]

export default function About() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const eyebrow = section.querySelector('[data-about-eyebrow]')
    const rule = section.querySelector('[data-about-rule]')
    const titleLines = section.querySelectorAll<HTMLElement>('[data-reveal-inner]')
    const statEls = section.querySelectorAll('[data-about-stat]')
    const valueEls = gsap.utils.toArray<HTMLElement>(
      '[data-about-value]',
      section,
    )

    if (prefersReducedMotion()) {
      gsap.set([eyebrow, rule, ...statEls], { autoAlpha: 1, y: 0, scaleX: 1 })
      gsap.set(titleLines, { yPercent: 0, autoAlpha: 1 })
      return
    }

    const ctx = gsap.context(() => {
      gsap.set(eyebrow, { autoAlpha: 0, y: 16 })
      gsap.set(rule, { autoAlpha: 0, scaleX: 0 })
      gsap.set(statEls, { autoAlpha: 0, y: REVEAL.y })
      prepareClipLines(titleLines)

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: REVEAL.start,
          toggleActions: 'play none none none',
        },
        defaults: { ease: REVEAL.ease },
      })

      tl.to(eyebrow, { autoAlpha: 1, y: 0, duration: REVEAL.micro }, 0)
      tl.to(rule, { autoAlpha: 1, scaleX: 1, duration: 0.65 }, 0.06)
      clipLinesIn(
        { targets: titleLines, duration: REVEAL.duration, stagger: 0.1 },
        0.12,
        tl,
      )
      tl.to(
        statEls,
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.6,
          stagger: REVEAL.stagger,
        },
        0.28,
      )

      valueEls.forEach((el) => {
        const target = Number(el.dataset.aboutValue ?? '0')
        const counter = { n: 0 }
        el.textContent = '0'

        tl.to(
          counter,
          {
            n: target,
            duration: 1.2,
            ease: 'power2.out',
            onUpdate: () => {
              el.textContent = String(Math.round(counter.n))
            },
          },
          0.4,
        )
      })

      statEls.forEach((stat) => {
        createParallax(stat, { distance: 10, trigger: section })
      })

      if (rule) {
        createScrollGatedLoop(section, (loop) => {
          loop
            .to(rule, {
              opacity: 0.4,
              duration: 1.35,
              ease: 'power1.inOut',
            })
            .to(rule, {
              opacity: 1,
              duration: 1.35,
              ease: 'power1.inOut',
            })
        })
      }
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative overflow-hidden bg-transparent py-28 md:py-36"
    >
      <SectionDivider />
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-[50vmax] w-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(94,234,212,0.06)_0%,transparent_65%)] blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto w-full max-w-[720px] px-6 text-center md:px-8">
        <div className="pointer-events-none absolute -inset-x-8 -top-10 bottom-1/2 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(94,234,212,0.07)_0%,transparent_70%)] blur-2xl" aria-hidden="true" />

        <p
          data-about-eyebrow
          className="mb-4 font-mono text-[11px] tracking-[0.22em] text-signal uppercase md:text-xs"
          style={{ opacity: 0 }}
        >
          Who we are
        </p>
        <div
          data-about-rule
          className="mx-auto mb-8 h-px w-14 origin-center bg-signal"
          style={{ opacity: 0 }}
          aria-hidden="true"
        />

        <TextReveal
          as="p"
          trigger="parent"
          lines={[
            'Moukfa is a small team that builds fast, thinks in systems, and ships things that actually work.',
            'No bloated process, no bureaucracy — just people who care about the details.',
          ]}
          className="font-heading text-2xl leading-[1.3] font-semibold tracking-tight text-text-primary sm:text-3xl md:text-[2.15rem] md:leading-[1.3]"
        />

        <div className="mt-16 grid grid-cols-2 gap-4 sm:mt-20 md:grid-cols-4 md:gap-5">
          {stats.map((stat) => (
            <div
              key={stat.label}
              data-about-stat
              className="panel-glow flex flex-col items-center gap-2 rounded-2xl border border-border bg-panel/60 px-3 py-6 backdrop-blur-sm"
              style={{ opacity: 0 }}
            >
              <span className="stat-inner font-mono text-2xl tracking-tight text-signal tabular-nums sm:text-3xl">
                {stat.prefix}
                <span data-about-value={stat.value}>{stat.value}</span>
                {stat.suffix}
              </span>
              <span className="stat-inner font-body text-xs text-text-muted sm:text-sm">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
