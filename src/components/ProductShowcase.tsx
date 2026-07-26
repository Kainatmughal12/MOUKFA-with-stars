import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'

const USER_MESSAGE = 'Add a testimonials section to the homepage'
const ASSISTANT_LOADING = 'Adding testimonials section...'
const ASSISTANT_DONE = 'Done — testimonials section added.'

export default function ProductShowcase() {
  const rootRef = useRef<HTMLDivElement>(null)
  const userBubbleRef = useRef<HTMLDivElement>(null)
  const userTextRef = useRef<HTMLParagraphElement>(null)
  const assistantBubbleRef = useRef<HTMLDivElement>(null)
  const assistantLoadingRef = useRef<HTMLParagraphElement>(null)
  const assistantDoneRef = useRef<HTMLParagraphElement>(null)
  const dotsRef = useRef<HTMLDivElement>(null)
  const testimonialsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const userBubble = userBubbleRef.current
    const userText = userTextRef.current
    const assistantBubble = assistantBubbleRef.current
    const assistantLoading = assistantLoadingRef.current
    const assistantDone = assistantDoneRef.current
    const dots = dotsRef.current
    const testimonials = testimonialsRef.current

    if (
      !root ||
      !userBubble ||
      !userText ||
      !assistantBubble ||
      !assistantLoading ||
      !assistantDone ||
      !dots ||
      !testimonials
    ) {
      return
    }

    const cards = gsap.utils.toArray<HTMLElement>(
      root.querySelectorAll('[data-testimonial-card]'),
    )
    const dotEls = gsap.utils.toArray<HTMLElement>(dots.querySelectorAll('span'))
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (reducedMotion) {
      userText.textContent = USER_MESSAGE
      gsap.set([userBubble, assistantBubble, testimonials, ...cards], {
        autoAlpha: 1,
        y: 0,
      })
      gsap.set(assistantLoading, { autoAlpha: 0 })
      gsap.set(assistantDone, { autoAlpha: 1 })
      gsap.set(dots, { autoAlpha: 0 })
      return
    }

    userText.textContent = ''
    gsap.set(userBubble, { autoAlpha: 0 })
    gsap.set(assistantBubble, { autoAlpha: 0 })
    gsap.set(assistantLoading, { autoAlpha: 1 })
    gsap.set(assistantDone, { autoAlpha: 0 })
    gsap.set(dots, { autoAlpha: 1 })
    gsap.set(dotEls, { opacity: 0.25 })
    gsap.set(testimonials, { autoAlpha: 0 })
    gsap.set(cards, { autoAlpha: 0, y: 14 })

    const typeProxy = { n: 0 }
    const pulseProxy = { t: 0 }

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: root,
        start: 'center center',
        end: '+=130%',
        pin: true,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    })

    // Beat 1 — user message types in
    tl.to(userBubble, { autoAlpha: 1, duration: 0.12 })
    tl.to(typeProxy, {
      n: USER_MESSAGE.length,
      duration: 1.35,
      ease: 'none',
      onUpdate: () => {
        userText.textContent = USER_MESSAGE.slice(0, Math.round(typeProxy.n))
      },
    })

    // Short pause
    tl.to({}, { duration: 0.3 })

    // Beat 2 — assistant loading + pulsing dots
    tl.to(assistantBubble, { autoAlpha: 1, duration: 0.22 })
    tl.to(pulseProxy, {
      t: 3,
      duration: 1.15,
      ease: 'none',
      onUpdate: () => {
        const phase = (pulseProxy.t % 1) * 3
        const active = Math.min(2, Math.floor(phase))
        dotEls.forEach((dot, i) => {
          gsap.set(dot, { opacity: i === active ? 1 : 0.25 })
        })
      },
    })

    // Beat 3 — testimonials appear, assistant marks done
    tl.to(dots, { autoAlpha: 0, duration: 0.18 })
    tl.to(assistantLoading, { autoAlpha: 0, duration: 0.18 }, '<')
    tl.to(assistantDone, { autoAlpha: 1, duration: 0.22 }, '<0.04')
    tl.to(testimonials, { autoAlpha: 1, duration: 0.2 }, '<')
    tl.to(
      cards,
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.4,
        stagger: 0.12,
        ease: 'power2.out',
      },
      '<0.06',
    )

    // Settle before unpinning
    tl.to({}, { duration: 0.45 })

    // Drift toward rest as the pin approaches so offsets don't stick during the demo
    const preview = root.querySelector('[data-showcase-preview]')
    const parallax = preview
      ? gsap.fromTo(
          preview,
          { y: 14 },
          {
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top bottom',
              end: 'center center',
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        )
      : null

    return () => {
      tl.scrollTrigger?.kill()
      tl.kill()
      parallax?.scrollTrigger?.kill()
      parallax?.kill()
    }
  }, [])

  return (
    <div
      ref={rootRef}
      data-cursor-hover
      className="w-full max-w-[900px] overflow-hidden rounded-2xl border border-border bg-panel shadow-[0_24px_80px_rgba(0,0,0,0.45)]"
    >
      <div className="flex flex-col md:flex-row md:min-h-[420px]">
        {/* Command panel */}
        <div className="flex w-full flex-col border-b border-border md:w-[35%] md:border-r md:border-b-0">
          <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-text-muted/40" />
              <span className="size-2 rounded-full bg-text-muted/30" />
              <span className="size-2 rounded-full bg-text-muted/20" />
            </div>
            <span className="font-mono text-[11px] text-text-muted">
              moukfa.assistant
            </span>
          </div>

          <div className="flex flex-1 flex-col gap-3 px-3 py-4">
            <div
              ref={userBubbleRef}
              className="ml-auto max-w-[90%] rounded-xl bg-border/60 px-3 py-2 text-left opacity-0"
            >
              <p
                ref={userTextRef}
                className="min-h-[1rem] font-body text-xs leading-relaxed text-text-primary"
              />
            </div>

            <div
              ref={assistantBubbleRef}
              className="mr-auto max-w-[95%] rounded-xl border border-border bg-bg/50 px-3 py-2 text-left opacity-0"
            >
              <div className="flex items-start gap-2">
                <div className="relative min-h-[2.5rem] flex-1">
                  <p
                    ref={assistantLoadingRef}
                    className="font-body text-xs leading-relaxed text-text-muted"
                  >
                    {ASSISTANT_LOADING}
                  </p>
                  <p
                    ref={assistantDoneRef}
                    className="absolute inset-0 font-body text-xs leading-relaxed text-text-primary opacity-0"
                  >
                    {ASSISTANT_DONE}
                  </p>
                </div>
                <div
                  ref={dotsRef}
                  className="mt-1 flex shrink-0 items-center gap-0.5"
                  aria-hidden="true"
                >
                  <span className="size-1 rounded-full bg-signal opacity-25" />
                  <span className="size-1 rounded-full bg-signal opacity-25" />
                  <span className="size-1 rounded-full bg-signal opacity-25" />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-auto border-t border-border p-3">
            <div className="flex items-center gap-2 rounded-lg border border-border bg-bg/60 px-3 py-2">
              <span className="flex-1 truncate text-left font-body text-xs text-text-muted/70">
                Ask Moukfa to build something...
              </span>
              <span
                className="flex size-7 shrink-0 items-center justify-center rounded-md bg-signal text-bg"
                aria-hidden="true"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </span>
            </div>
          </div>
        </div>

        {/* Live preview */}
        <div className="flex w-full flex-col md:w-[65%]">
          <div className="flex items-center gap-3 border-b border-border px-3 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-[#c45c5c]/70" />
              <span className="size-2 rounded-full bg-[#c4a35c]/70" />
              <span className="size-2 rounded-full bg-[#5cc48a]/70" />
            </div>
            <div className="flex-1 rounded-md border border-border bg-bg/50 px-3 py-1">
              <span className="font-mono text-[10px] text-text-muted sm:text-[11px]">
                moukfa-client-site.com
              </span>
            </div>
          </div>

          <div
            data-showcase-preview
            className="flex-1 bg-bg/40 p-4 text-left sm:p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="h-2.5 w-14 rounded-sm bg-text-primary/80" />
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-8 rounded-sm bg-text-muted/40" />
                <div className="h-1.5 w-8 rounded-sm bg-text-muted/40" />
                <div className="h-1.5 w-8 rounded-sm bg-text-muted/40" />
              </div>
            </div>

            <div className="mb-5 rounded-lg border border-border bg-panel/80 p-4">
              <div className="mb-2 h-3 w-3/5 max-w-[180px] rounded-sm bg-text-primary/70" />
              <div className="mb-1 h-1.5 w-full max-w-[220px] rounded-sm bg-text-muted/30" />
              <div className="mb-3 h-1.5 w-4/5 max-w-[160px] rounded-sm bg-text-muted/20" />
              <div className="h-6 w-20 rounded-md bg-signal/90" />
            </div>

            <div ref={testimonialsRef} className="opacity-0">
              <div className="mb-3 h-2 w-24 rounded-sm bg-text-primary/50" />
              <div className="grid grid-cols-3 gap-2">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    data-testimonial-card
                    className="rounded-md border border-border bg-panel/60 p-2.5 opacity-0"
                  >
                    <div className="mb-2 size-5 rounded-full bg-text-muted/30" />
                    <div className="mb-1 h-1 w-full rounded-sm bg-text-muted/35" />
                    <div className="mb-1 h-1 w-4/5 rounded-sm bg-text-muted/25" />
                    <div className="h-1 w-3/5 rounded-sm bg-text-muted/15" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
