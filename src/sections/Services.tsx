import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { createParallax, prefersReducedMotion } from '../lib/parallax'
import { createScrollGatedLoop } from '../lib/loop'
import { REVEAL, clipLinesIn, prepareClipLines } from '../lib/reveal'
import TextReveal from '../components/TextReveal'
import SectionHeader from '../components/SectionHeader'
import SectionDivider from '../components/SectionDivider'

const BORDER_RGB = 'rgb(34, 37, 47)'
const SIGNAL_ACTIVE = 'rgba(94, 234, 212, 0.5)'

function WebDevVisual() {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const bars = gsap.utils.toArray<HTMLElement>('[data-web-bar]', root)
    const sweep = root.querySelector<HTMLElement>('[data-web-sweep]')

    if (prefersReducedMotion()) {
      gsap.set(bars, { autoAlpha: 1, scaleX: 1 })
      return
    }

    const ctx = gsap.context(() => {
      gsap.set(bars, {
        autoAlpha: 0,
        scaleX: 0,
        transformOrigin: 'left center',
      })

      gsap.to(bars, {
        autoAlpha: 1,
        scaleX: 1,
        duration: 0.5,
        stagger: 0.055,
        ease: REVEAL.ease,
        scrollTrigger: {
          trigger: root,
          start: REVEAL.start,
          toggleActions: 'play none none none',
        },
      })

      if (sweep) {
        createScrollGatedLoop(root, (tl) => {
          tl.set(sweep, { xPercent: -130, autoAlpha: 0 })
            .to(sweep, { autoAlpha: 1, duration: 0.5 }, 0)
            .to(sweep, { xPercent: 260, duration: 2.2, ease: 'none' }, 0)
            .to(sweep, { autoAlpha: 0, duration: 0.5 }, 1.7)
            .to({}, { duration: 2.6 })
        })
      }
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={rootRef}
      className="panel-glow relative w-full overflow-hidden rounded-2xl border border-border bg-panel shadow-[0_24px_80px_rgba(0,0,0,0.35)]"
    >
      <div
        data-web-sweep
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-2/5 bg-gradient-to-r from-transparent via-signal/[0.07] to-transparent opacity-0"
      />

      <div className="flex items-center gap-3 border-b border-border px-3 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-[#c45c5c]/70" />
          <span className="size-2 rounded-full bg-[#c4a35c]/70" />
          <span className="size-2 rounded-full bg-[#5cc48a]/70" />
        </div>
        <div className="flex-1 rounded-md border border-border bg-bg/50 px-3 py-1">
          <span className="font-mono text-[10px] text-text-muted sm:text-[11px]">
            yourbrand.com
          </span>
        </div>
      </div>

      <div className="bg-bg/40 p-4 sm:p-5">
        <div className="mb-5 flex items-center justify-between">
          <div data-web-bar className="h-2.5 w-16 rounded-sm bg-text-primary/80" />
          <div className="flex items-center gap-2">
            <div data-web-bar className="h-1.5 w-8 rounded-sm bg-text-muted/40" />
            <div data-web-bar className="h-1.5 w-8 rounded-sm bg-text-muted/40" />
            <div data-web-bar className="h-1.5 w-8 rounded-sm bg-text-muted/40" />
            <div data-web-bar className="h-5 w-12 rounded-md bg-signal/90" />
          </div>
        </div>

        <div className="rounded-lg border border-border bg-panel/80 p-5">
          <div
            data-web-bar
            className="mb-3 h-3.5 w-4/5 max-w-[240px] rounded-sm bg-text-primary/70"
          />
          <div
            data-web-bar
            className="mb-2 h-2 w-full max-w-[280px] rounded-sm bg-text-muted/30"
          />
          <div
            data-web-bar
            className="mb-5 h-2 w-3/5 max-w-[180px] rounded-sm bg-text-muted/20"
          />
          <div className="flex items-center gap-2">
            <div data-web-bar className="h-7 w-24 rounded-md bg-signal/90" />
            <div data-web-bar className="h-7 w-24 rounded-md border border-border" />
          </div>
        </div>
      </div>
    </div>
  )
}

function AutomationVisual() {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const nodes = gsap.utils.toArray<HTMLElement>('[data-auto-node]', root)
    const packet = root.querySelector<HTMLElement>('[data-auto-packet]')
    const wire = root.querySelector<HTMLElement>('[data-auto-wire]')

    if (prefersReducedMotion()) {
      gsap.set(nodes, { autoAlpha: 1, y: 0 })
      if (packet) gsap.set(packet, { autoAlpha: 0 })
      return
    }

    if (nodes.length < 2 || !packet || !wire) return

    const ctx = gsap.context(() => {
      gsap.set(nodes, { autoAlpha: 0, y: 14 })
      gsap.set(packet, { xPercent: -50, autoAlpha: 0 })

      gsap.to(nodes, {
        autoAlpha: 1,
        y: 0,
        duration: REVEAL.micro,
        stagger: 0.12,
        ease: REVEAL.ease,
        scrollTrigger: {
          trigger: root,
          start: REVEAL.start,
          toggleActions: 'play none none none',
        },
      })

      createScrollGatedLoop(root, (tl) => {
        tl.to(nodes[0], { borderColor: SIGNAL_ACTIVE, duration: 0.3 })
          .to(packet, { autoAlpha: 1, duration: 0.15 })
          .fromTo(
            packet,
            { y: 0 },
            { y: () => wire.offsetHeight, duration: 0.7, ease: 'power1.inOut' },
            '<',
          )
          .to(packet, { autoAlpha: 0, duration: 0.15 }, '-=0.12')
          .to(nodes[0], { borderColor: BORDER_RGB, duration: 0.35 }, '<')
          .to(nodes[1], { borderColor: SIGNAL_ACTIVE, duration: 0.35 }, '<')
          .to(nodes[1], { borderColor: BORDER_RGB, duration: 0.45 }, '+=0.7')
          .to({}, { duration: 0.9 })
      })
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={rootRef}
      className="panel-glow w-full overflow-hidden rounded-2xl border border-border bg-panel shadow-[0_24px_80px_rgba(0,0,0,0.35)]"
    >
      <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
        <span className="signal-pulse size-2 rounded-full bg-signal" />
        <span className="font-mono text-[11px] text-text-muted">
          workflow.active
        </span>
      </div>

      <div className="flex flex-col items-center gap-0 bg-bg/40 p-5 sm:p-6">
        <div
          data-auto-node
          className="w-full max-w-[280px] rounded-lg border border-border bg-panel/80 p-3"
        >
          <p className="mb-1 font-mono text-[10px] tracking-[0.12em] text-text-muted uppercase">
            Trigger
          </p>
          <div className="flex items-center gap-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-signal/15 text-signal">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6" />
              </svg>
            </span>
            <span className="font-body text-xs text-text-primary">
              New form submission
            </span>
          </div>
        </div>

        <div
          data-auto-wire
          className="relative h-8 w-px bg-border"
          aria-hidden="true"
        >
          <span
            data-auto-packet
            className="absolute top-0 left-1/2 size-1.5 rounded-full bg-signal opacity-0 shadow-[0_0_8px_rgba(94,234,212,0.9)]"
          />
        </div>

        <div
          data-auto-node
          className="w-full max-w-[280px] rounded-lg border border-border bg-panel/80 p-3"
        >
          <p className="mb-1 font-mono text-[10px] tracking-[0.12em] text-text-muted uppercase">
            Action
          </p>
          <div className="flex items-center gap-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-signal/15 text-signal">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
            </span>
            <span className="font-body text-xs text-text-primary">
              Send welcome email
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function SupportVisual() {
  const rootRef = useRef<HTMLDivElement>(null)

  const logRows = [
    { label: 'Dependency updates applied', status: 'Done' },
    { label: 'Performance audit', status: 'Passed' },
    { label: 'Uptime (30d)', status: '99.98%' },
    { label: 'Content iteration', status: 'Shipped' },
  ]

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const rows = gsap.utils.toArray<HTMLElement>('[data-support-row]', root)
    const dots = gsap.utils.toArray<HTMLElement>('[data-support-dot]', root)

    if (prefersReducedMotion()) {
      gsap.set(rows, { autoAlpha: 1, x: 0 })
      return
    }

    const ctx = gsap.context(() => {
      gsap.set(rows, { autoAlpha: 0, x: -12 })

      gsap.to(rows, {
        autoAlpha: 1,
        x: 0,
        duration: 0.5,
        stagger: 0.09,
        ease: REVEAL.ease,
        scrollTrigger: {
          trigger: root,
          start: REVEAL.start,
          toggleActions: 'play none none none',
        },
      })

      createScrollGatedLoop(root, (tl) => {
        dots.forEach((dot, i) => {
          tl.to(
            dot,
            {
              scale: 1.9,
              duration: 0.24,
              yoyo: true,
              repeat: 1,
              ease: 'power2.inOut',
            },
            i * 0.2,
          )
        })
        tl.to({}, { duration: 2 })
      })
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={rootRef}
      className="panel-glow w-full overflow-hidden rounded-2xl border border-border bg-panel shadow-[0_24px_80px_rgba(0,0,0,0.35)]"
    >
      <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className="signal-pulse size-2 rounded-full bg-signal" />
          <span className="font-mono text-[11px] text-text-muted">
            status.dashboard
          </span>
        </div>
        <span className="font-mono text-[10px] text-signal">All systems operational</span>
      </div>

      <div className="flex flex-col gap-2 bg-bg/40 p-4 sm:p-5">
        {logRows.map((row) => (
          <div
            key={row.label}
            data-support-row
            className="flex items-center justify-between rounded-lg border border-border bg-panel/80 px-3 py-2.5"
          >
            <div className="flex items-center gap-2.5">
              <span data-support-dot className="size-1.5 rounded-full bg-signal" />
              <span className="font-body text-xs text-text-primary">
                {row.label}
              </span>
            </div>
            <span className="font-mono text-[10px] text-text-muted">
              {row.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

const rows = [
  {
    tag: 'WEB DEVELOPMENT',
    titleLines: ['Sites built to convert,', 'not just look nice'],
    body: 'Fast, modern, responsive builds that load in a blink and feel effortless on every screen. Clean code, real accessibility, and layouts designed around the action you want visitors to take.',
    visual: <WebDevVisual />,
  },
  {
    tag: 'AI AUTOMATION',
    titleLines: ['Let AI handle', 'the repetitive work'],
    body: 'We wire up automations for the busywork — data entry, lead routing, customer replies, and the hand-offs between tools. Your team stays focused on the work that actually needs a human.',
    visual: <AutomationVisual />,
  },
  {
    tag: 'ONGOING SUPPORT',
    titleLines: ["We don't disappear", 'after launch'],
    body: "Launch is the starting line. We handle maintenance, monitoring, and steady iteration so your site keeps improving — and there's always someone to call when you need a change.",
    visual: <SupportVisual />,
  },
]

export default function Services() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const rowEls = gsap.utils.toArray<HTMLElement>(
      section.querySelectorAll('[data-service-row]'),
    )

    if (prefersReducedMotion()) {
      rowEls.forEach((row) => {
        const tag = row.querySelector('[data-service-tag]')
        const body = row.querySelector('[data-service-body]')
        const visual = row.querySelector('[data-service-visual]')
        const titleLines = row.querySelectorAll('[data-reveal-inner]')
        gsap.set([tag, body, visual], { autoAlpha: 1, y: 0 })
        gsap.set(titleLines, { yPercent: 0, autoAlpha: 1 })
      })
      return
    }

    const ctx = gsap.context(() => {
      rowEls.forEach((row, index) => {
        const tag = row.querySelector('[data-service-tag]')
        const body = row.querySelector('[data-service-body]')
        const visual = row.querySelector('[data-service-visual]')
        const titleLines = row.querySelectorAll<HTMLElement>('[data-reveal-inner]')
        if (!tag || !body || !visual) return

        gsap.set([tag, body, visual], { autoAlpha: 0, y: REVEAL.y })
        prepareClipLines(titleLines)

        const fromLeft = index % 2 === 0
        gsap.set(visual, { x: fromLeft ? 24 : -24 })

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: row,
            start: REVEAL.start,
            toggleActions: 'play none none none',
          },
          defaults: { ease: REVEAL.ease },
        })

        tl.to(tag, {
          autoAlpha: 1,
          y: 0,
          duration: REVEAL.micro,
        })
        clipLinesIn(
          { targets: titleLines, duration: REVEAL.duration, stagger: 0.1 },
          0.06,
          tl,
        )
        tl.to(
          body,
          {
            autoAlpha: 1,
            y: 0,
            duration: REVEAL.duration,
          },
          0.14,
        )
        tl.to(
          visual,
          {
            autoAlpha: 1,
            y: 0,
            x: 0,
            duration: 0.85,
          },
          0.12,
        )

        const panel = visual.firstElementChild
        if (panel) {
          createParallax(panel, { distance: 14, trigger: row })
        }
      })
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="services"
      className="relative overflow-hidden bg-transparent py-28 md:py-36"
    >
      <SectionDivider />
      <div
        className="pointer-events-none absolute top-24 left-1/2 h-[40vmax] w-[60vmax] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(94,234,212,0.05)_0%,transparent_70%)] blur-3xl"
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-6xl px-6 md:px-8">
        <SectionHeader
          eyebrow="What we do"
          title="Two disciplines."
          titleLine2="One team."
          className="mb-20 md:mb-28"
        />

        <div className="flex flex-col gap-24 md:gap-32">
          {rows.map((row, i) => {
            const visualFirst = i % 2 === 1
            return (
              <div
                key={row.tag}
                data-service-row
                className="grid grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-16"
              >
                <div className={visualFirst ? 'md:order-2' : 'md:order-1'}>
                  <p
                    data-service-tag
                    className="mb-5 font-mono text-[11px] tracking-[0.18em] text-signal uppercase md:text-xs"
                  >
                    {row.tag}
                  </p>
                  <TextReveal
                    as="h3"
                    trigger="parent"
                    lines={row.titleLines}
                    className="mb-5 font-heading text-2xl leading-snug font-semibold tracking-tight text-text-primary sm:text-3xl md:text-[2.15rem]"
                  />
                  <p
                    data-service-body
                    className="max-w-md font-body text-base leading-relaxed text-text-muted md:text-[1.05rem] md:leading-relaxed"
                  >
                    {row.body}
                  </p>
                </div>

                <div
                  data-service-visual
                  className={visualFirst ? 'md:order-1' : 'md:order-2'}
                >
                  {row.visual}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
