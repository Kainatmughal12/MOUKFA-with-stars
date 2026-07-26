import { useEffect, useRef, type ReactElement, type RefObject } from 'react'
import { gsap } from '../lib/gsap'
import { createScrollGatedLoop } from '../lib/loop'
import { prefersReducedMotion } from '../lib/parallax'
import { REVEAL } from '../lib/reveal'

export type ProjectKind = 'saas' | 'pipeline' | 'booking' | 'inbox' | 'cms'

type ShotProps = {
  active: boolean
}

function useShotReveal(rootRef: RefObject<HTMLElement | null>, active: boolean) {
  const played = useRef(false)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const bits = root.querySelectorAll<HTMLElement>('[data-shot-bit]')
    if (!bits.length) return

    if (prefersReducedMotion()) {
      gsap.set(bits, { autoAlpha: 1, y: 0, scale: 1 })
      played.current = true
      return
    }

    if (!played.current) {
      gsap.set(bits, { autoAlpha: 0, y: 10 })
    }

    if (!active) return

    if (played.current) {
      gsap.fromTo(
        bits,
        { autoAlpha: 0.85 },
        {
          autoAlpha: 1,
          duration: 0.35,
          stagger: 0.03,
          ease: REVEAL.ease,
          overwrite: 'auto',
        },
      )
      return
    }

    played.current = true
    gsap.to(bits, {
      autoAlpha: 1,
      y: 0,
      duration: 0.45,
      stagger: 0.05,
      ease: REVEAL.ease,
      overwrite: 'auto',
    })
  }, [active, rootRef])
}

/** Ambient loop that only runs while the card is focused AND on screen */
function useShotLoop(
  rootRef: RefObject<HTMLElement | null>,
  active: boolean,
  build: (tl: gsap.core.Timeline) => void,
  deps: unknown[] = [],
) {
  const handleRef = useRef<ReturnType<typeof createScrollGatedLoop>>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      handleRef.current = createScrollGatedLoop(root, build)
      handleRef.current?.setEnabled(active)
    }, root)

    return () => {
      ctx.revert()
      handleRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => {
    handleRef.current?.setEnabled(active)
  }, [active])
}

/** SaaS marketing site — browser frame with hero, metrics, CTA */
function SaasShot({ active }: ShotProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  useShotReveal(rootRef, active)

  useShotLoop(
    rootRef,
    active,
    (tl) => {
      const root = rootRef.current
      if (!root) return
      const metric = root.querySelectorAll('[data-saas-metric]')
      const cta = root.querySelector('[data-saas-cta]')
      tl.to(metric, {
        y: -2,
        duration: 0.8,
        stagger: 0.12,
        yoyo: true,
        repeat: 1,
        ease: 'sine.inOut',
      })
        .to(
          cta,
          {
            boxShadow: '0 0 16px rgba(94,234,212,0.35)',
            duration: 0.7,
            yoyo: true,
            repeat: 1,
          },
          0,
        )
        .to({}, { duration: 1.4 })
    },
    [],
  )

  return (
    <div ref={rootRef} className="flex h-full flex-col bg-[#0c1220]">
      <div className="flex items-center gap-2 border-b border-white/10 px-2.5 py-1.5">
        <span className="size-1.5 rounded-full bg-[#c45c5c]/80" />
        <span className="size-1.5 rounded-full bg-[#c4a35c]/80" />
        <span className="size-1.5 rounded-full bg-[#5cc48a]/80" />
        <div className="ml-1 flex-1 rounded bg-white/5 px-2 py-0.5">
          <span className="font-mono text-[8px] text-white/40">northline.app</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-2.5 sm:p-3">
        <div data-shot-bit className="flex items-center justify-between">
          <div className="h-1.5 w-12 rounded-sm bg-teal-300/80" />
          <div className="flex gap-1.5">
            <div className="h-1 w-6 rounded-sm bg-white/20" />
            <div className="h-1 w-6 rounded-sm bg-white/20" />
            <div className="h-4 w-10 rounded bg-teal-300/90" data-saas-cta />
          </div>
        </div>

        <div
          data-shot-bit
          className="rounded-lg border border-white/10 bg-white/[0.04] p-2.5"
        >
          <div className="mb-1.5 h-2.5 w-4/5 max-w-[160px] rounded-sm bg-white/80" />
          <div className="mb-1 h-1 w-full max-w-[180px] rounded-sm bg-white/25" />
          <div className="mb-2.5 h-1 w-3/5 max-w-[120px] rounded-sm bg-white/15" />
          <div className="h-5 w-20 rounded-md bg-teal-300/90" data-saas-cta />
        </div>

        <div data-shot-bit className="mt-auto grid grid-cols-3 gap-1.5">
          {[
            { label: 'MRR', value: '+42%' },
            { label: 'Trials', value: '1.2k' },
            { label: 'NPS', value: '72' },
          ].map((m) => (
            <div
              key={m.label}
              data-saas-metric
              className="rounded-md border border-white/10 bg-white/[0.03] px-1.5 py-1.5 text-center"
            >
              <p className="font-mono text-[9px] text-teal-300/90">{m.value}</p>
              <p className="font-mono text-[7px] tracking-wider text-white/35 uppercase">
                {m.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Lead routing pipeline — nodes + flowing packet */
function PipelineShot({ active }: ShotProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  useShotReveal(rootRef, active)

  useEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return
    const packet = root.querySelector<HTMLElement>('[data-pipe-packet]')
    if (packet) gsap.set(packet, { xPercent: -50, yPercent: -50, autoAlpha: 0 })
  }, [])

  useShotLoop(
    rootRef,
    active,
    (tl) => {
      const root = rootRef.current
      if (!root) return
      const packet = root.querySelector<HTMLElement>('[data-pipe-packet]')
      const nodes = root.querySelectorAll<HTMLElement>('[data-pipe-node]')
      if (!packet || nodes.length < 3) return

      tl.set(packet, { left: '16%', autoAlpha: 0 })
        .to(nodes[0], { borderColor: 'rgba(167,139,250,0.7)', duration: 0.2 })
        .to(packet, { autoAlpha: 1, duration: 0.12 })
        .to(packet, { left: '50%', duration: 0.55, ease: 'power1.inOut' })
        .to(nodes[0], { borderColor: 'rgba(255,255,255,0.1)', duration: 0.2 }, '<')
        .to(nodes[1], { borderColor: 'rgba(167,139,250,0.7)', duration: 0.2 }, '<')
        .to(packet, { left: '84%', duration: 0.55, ease: 'power1.inOut' })
        .to(nodes[1], { borderColor: 'rgba(255,255,255,0.1)', duration: 0.2 }, '<')
        .to(nodes[2], { borderColor: 'rgba(167,139,250,0.7)', duration: 0.2 }, '<')
        .to(packet, { autoAlpha: 0, duration: 0.15 })
        .to(nodes[2], { borderColor: 'rgba(255,255,255,0.1)', duration: 0.35 })
        .to({}, { duration: 0.8 })
    },
    [],
  )

  return (
    <div ref={rootRef} className="flex h-full flex-col bg-[#12101c]">
      <div className="flex items-center gap-2 border-b border-white/10 px-2.5 py-1.5">
        <span className="size-1.5 rounded-full bg-violet-400" />
        <span className="font-mono text-[8px] text-white/40">relay.pipeline</span>
      </div>

      <div className="relative flex flex-1 flex-col justify-center gap-3 px-3 py-3">
        <div data-shot-bit className="flex items-center justify-between gap-2">
          {[
            { label: 'Form', sub: 'Lead in' },
            { label: 'Score', sub: 'AI rank' },
            { label: 'CRM', sub: 'Routed' },
          ].map((n) => (
            <div
              key={n.label}
              data-pipe-node
              className="flex w-[30%] flex-col items-center rounded-lg border border-white/10 bg-white/[0.04] px-1.5 py-2"
            >
              <span className="font-mono text-[9px] text-white/85">{n.label}</span>
              <span className="font-mono text-[7px] text-white/35">{n.sub}</span>
            </div>
          ))}
        </div>

        <div
          data-shot-bit
          data-pipe-wire
          className="relative mx-[15%] h-px bg-gradient-to-r from-violet-400/20 via-violet-300/50 to-violet-400/20"
        >
          <span
            data-pipe-packet
            className="absolute top-1/2 left-[16%] size-2 rounded-full bg-violet-300 opacity-0 shadow-[0_0_10px_rgba(167,139,250,0.9)]"
          />
        </div>

        <div data-shot-bit className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-1.5">
          <p className="font-mono text-[8px] text-violet-300/80">
            12 leads routed · 0 lost
          </p>
        </div>
      </div>
    </div>
  )
}

/** Booking landing — calendar slots lighting up */
function BookingShot({ active }: ShotProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  useShotReveal(rootRef, active)

  useShotLoop(
    rootRef,
    active,
    (tl) => {
      const root = rootRef.current
      if (!root) return
      const slots = root.querySelectorAll<HTMLElement>('[data-book-slot]')
      slots.forEach((slot, i) => {
        tl.to(
          slot,
          {
            backgroundColor: 'rgba(99,102,241,0.45)',
            borderColor: 'rgba(129,140,248,0.7)',
            duration: 0.25,
          },
          i * 0.18,
        )
        tl.to(
          slot,
          {
            backgroundColor: 'rgba(255,255,255,0.04)',
            borderColor: 'rgba(255,255,255,0.1)',
            duration: 0.35,
          },
          i * 0.18 + 0.45,
        )
      })
      tl.to({}, { duration: 1 })
    },
    [],
  )

  const days = ['M', 'T', 'W', 'T', 'F']
  const slots = ['9:00', '11:00', '14:00', '16:00']

  return (
    <div ref={rootRef} className="flex h-full flex-col bg-[#0e1224]">
      <div className="flex items-center gap-2 border-b border-white/10 px-2.5 py-1.5">
        <span className="size-1.5 rounded-full bg-[#c45c5c]/80" />
        <span className="size-1.5 rounded-full bg-[#c4a35c]/80" />
        <span className="size-1.5 rounded-full bg-[#5cc48a]/80" />
        <span className="ml-1 font-mono text-[8px] text-white/40">booked.studio</span>
      </div>

      <div className="flex flex-1 gap-2 p-2.5">
        <div data-shot-bit className="flex w-[42%] flex-col gap-1.5">
          <div className="h-1.5 w-10 rounded-sm bg-white/70" />
          <div className="h-1 w-full rounded-sm bg-white/20" />
          <div className="h-1 w-4/5 rounded-sm bg-white/12" />
          <div className="mt-auto h-5 w-full rounded-md bg-indigo-400/90" />
        </div>

        <div
          data-shot-bit
          className="flex flex-1 flex-col rounded-lg border border-white/10 bg-white/[0.03] p-1.5"
        >
          <div className="mb-1.5 grid grid-cols-5 gap-0.5">
            {days.map((d, i) => (
              <span
                key={`${d}-${i}`}
                className="text-center font-mono text-[7px] text-white/35"
              >
                {d}
              </span>
            ))}
          </div>
          <div className="grid flex-1 grid-cols-2 gap-1">
            {slots.map((s) => (
              <div
                key={s}
                data-book-slot
                className="flex items-center justify-center rounded border border-white/10 bg-white/[0.04] font-mono text-[8px] text-white/70"
              >
                {s}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Support inbox — triage list + AI draft */
function InboxShot({ active }: ShotProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  useShotReveal(rootRef, active)

  useShotLoop(
    rootRef,
    active,
    (tl) => {
      const root = rootRef.current
      if (!root) return
      const draft = root.querySelector<HTMLElement>('[data-inbox-draft]')
      const cursor = root.querySelector<HTMLElement>('[data-inbox-cursor]')
      if (!draft || !cursor) return

      tl.fromTo(
        draft,
        { width: '30%' },
        { width: '92%', duration: 1.4, ease: 'none' },
      )
        .fromTo(
          cursor,
          { autoAlpha: 1 },
          { autoAlpha: 0, duration: 0.3, yoyo: true, repeat: 5 },
          0,
        )
        .to({}, { duration: 1 })
        .set(draft, { width: '30%' })
    },
    [],
  )

  const rows = [
    { from: 'Alex R.', preview: 'Pricing for team plan…', hot: true },
    { from: 'Jamie K.', preview: 'Integration with Slack', hot: false },
    { from: 'Sam T.', preview: 'Billing question', hot: false },
  ]

  return (
    <div ref={rootRef} className="flex h-full flex-col bg-[#0c1412]">
      <div className="flex items-center justify-between border-b border-white/10 px-2.5 py-1.5">
        <div className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-teal-300" />
          <span className="font-mono text-[8px] text-white/40">inbox.triage</span>
        </div>
        <span className="font-mono text-[7px] text-teal-300/80">3 open</span>
      </div>

      <div className="flex flex-1 gap-0">
        <div data-shot-bit className="flex w-[48%] flex-col border-r border-white/10">
          {rows.map((r) => (
            <div
              key={r.from}
              className={`border-b border-white/5 px-2 py-1.5 ${
                r.hot ? 'bg-teal-300/10' : ''
              }`}
            >
              <p className="font-mono text-[8px] text-white/80">{r.from}</p>
              <p className="truncate font-mono text-[7px] text-white/35">
                {r.preview}
              </p>
            </div>
          ))}
        </div>

        <div data-shot-bit className="flex flex-1 flex-col gap-1.5 p-2">
          <p className="font-mono text-[7px] tracking-wider text-teal-300/70 uppercase">
            AI draft
          </p>
          <div className="relative rounded border border-white/10 bg-white/[0.03] p-1.5">
            <div
              data-inbox-draft
              className="h-1 rounded-sm bg-white/40"
              style={{ width: '30%' }}
            />
            <div className="mt-1 h-1 w-4/5 rounded-sm bg-white/15" />
            <div className="mt-1 h-1 w-3/5 rounded-sm bg-white/10" />
            <span
              data-inbox-cursor
              className="absolute top-1.5 ml-0.5 inline-block h-1 w-px bg-teal-300"
            />
          </div>
          <div className="mt-auto h-4 w-14 self-end rounded bg-teal-300/90" />
        </div>
      </div>
    </div>
  )
}

/** Brand site + CMS — split preview / editor */
function CmsShot({ active }: ShotProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  useShotReveal(rootRef, active)

  useShotLoop(
    rootRef,
    active,
    (tl) => {
      const root = rootRef.current
      if (!root) return
      const bars = root.querySelectorAll<HTMLElement>('[data-cms-bar]')
      tl.to(bars, {
        scaleX: 0.55,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power1.inOut',
        transformOrigin: 'left center',
      })
        .to(bars, {
          scaleX: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power1.inOut',
          transformOrigin: 'left center',
        })
        .to({}, { duration: 1.2 })
    },
    [],
  )

  return (
    <div ref={rootRef} className="flex h-full flex-col bg-[#1a1018]">
      <div className="flex items-center gap-2 border-b border-white/10 px-2.5 py-1.5">
        <span className="size-1.5 rounded-full bg-pink-400/80" />
        <span className="font-mono text-[8px] text-white/40">atelier.cms</span>
      </div>

      <div className="flex flex-1">
        <div
          data-shot-bit
          className="flex w-[44%] flex-col gap-1.5 border-r border-white/10 p-2"
        >
          <p className="font-mono text-[7px] tracking-wider text-pink-300/70 uppercase">
            Editor
          </p>
          <div data-cms-bar className="h-1.5 w-full rounded-sm bg-white/50" />
          <div data-cms-bar className="h-1 w-full rounded-sm bg-white/20" />
          <div data-cms-bar className="h-1 w-full rounded-sm bg-white/15" />
          <div data-cms-bar className="h-1 w-4/5 rounded-sm bg-white/10" />
          <div className="mt-1 rounded border border-dashed border-white/15 p-1.5">
            <div className="h-8 rounded bg-gradient-to-br from-pink-400/20 to-transparent" />
          </div>
        </div>

        <div data-shot-bit className="flex flex-1 flex-col gap-1.5 p-2">
          <p className="font-mono text-[7px] tracking-wider text-white/30 uppercase">
            Live preview
          </p>
          <div className="flex flex-1 flex-col rounded-md border border-white/10 bg-white/[0.03] p-2">
            <div className="mb-1.5 h-1.5 w-10 rounded-sm bg-pink-300/70" />
            <div className="mb-1 h-1 w-full rounded-sm bg-white/20" />
            <div className="mb-2 h-1 w-3/5 rounded-sm bg-white/12" />
            <div className="mt-auto h-4 w-12 rounded bg-pink-400/80" />
          </div>
        </div>
      </div>
    </div>
  )
}

const SHOTS: Record<ProjectKind, (props: ShotProps) => ReactElement> = {
  saas: SaasShot,
  pipeline: PipelineShot,
  booking: BookingShot,
  inbox: InboxShot,
  cms: CmsShot,
}

export function ProjectShot({
  kind,
  active,
}: {
  kind: ProjectKind
  active: boolean
}) {
  const Shot = SHOTS[kind]
  return <Shot active={active} />
}
