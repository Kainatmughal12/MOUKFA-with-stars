import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/parallax'
import { REVEAL } from '../lib/reveal'
import SectionHeader from '../components/SectionHeader'
import SectionDivider from '../components/SectionDivider'
import { ProjectShot, type ProjectKind } from '../components/ProjectShots'

type Project = {
  id: string
  name: string
  description: string
  tag: 'WEB' | 'AUTOMATION'
  year: string
  kind: ProjectKind
}

const projects: Project[] = [
  {
    id: 'northline',
    name: 'Northline',
    description: 'Conversion-focused marketing site for a B2B SaaS team.',
    tag: 'WEB',
    year: '2025',
    kind: 'saas',
  },
  {
    id: 'relay',
    name: 'Relay',
    description: 'Lead scoring and CRM routing — form to pipeline, zero drop-off.',
    tag: 'AUTOMATION',
    year: '2025',
    kind: 'pipeline',
  },
  {
    id: 'booked',
    name: 'Booked',
    description: 'Product landing page with a live booking flow built in.',
    tag: 'WEB',
    year: '2024',
    kind: 'booking',
  },
  {
    id: 'inbox-ai',
    name: 'Inbox AI',
    description: 'Support triage with AI reply drafts that land in your tone.',
    tag: 'AUTOMATION',
    year: '2024',
    kind: 'inbox',
  },
  {
    id: 'atelier',
    name: 'Atelier',
    description: 'Brand site rebuild with a CMS handoff the team can own.',
    tag: 'WEB',
    year: '2024',
    kind: 'cms',
  },
]

export default function Portfolio() {
  const sectionRef = useRef<HTMLElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const activeIdRef = useRef<string | null>(null)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    const prefersReduced = prefersReducedMotion()
    setReducedMotion(prefersReduced)

    if (prefersReduced) {
      setActiveId(projects[0]?.id ?? null)
      return
    }

    const section = sectionRef.current
    const pin = pinRef.current
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!section || !pin || !viewport || !track) return

    const cards = gsap.utils.toArray<HTMLElement>(
      track.querySelectorAll('[data-project-card]'),
    )

    const getScrollAmount = () =>
      Math.max(0, track.scrollWidth - viewport.clientWidth)

    const updateCardFocus = () => {
      const centerX = window.innerWidth / 2
      let closestId: string | null = null
      let closestDist = Infinity

      cards.forEach((card) => {
        const rect = card.getBoundingClientRect()
        const cardCenter = rect.left + rect.width / 2
        const dist = Math.abs(centerX - cardCenter)
        if (dist < closestDist) {
          closestDist = dist
          closestId = card.dataset.projectId ?? null
        }

        const half = Math.max(rect.width, 1)
        const t = Math.min(1, dist / (half * 1.15))
        const scale = 1 - t * 0.08
        const opacity = 1 - t * 0.4

        gsap.to(card, {
          scale,
          opacity,
          duration: 0.35,
          ease: 'power2.out',
          overwrite: 'auto',
        })
      })

      if (closestId && closestId !== activeIdRef.current) {
        activeIdRef.current = closestId
        setActiveId(closestId)
      }
    }

    const ctx = gsap.context(() => {
      gsap.set(cards, {
        autoAlpha: 0,
        y: 48,
        scale: 0.92,
        transformOrigin: 'center center',
      })

      gsap.to(cards, {
        autoAlpha: 1,
        y: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: REVEAL.ease,
        scrollTrigger: {
          trigger: pin,
          start: REVEAL.start,
          toggleActions: 'play none none none',
        },
        onComplete: () => {
          updateCardFocus()
          if (!activeIdRef.current && cards[0]) {
            const id = cards[0].dataset.projectId ?? null
            activeIdRef.current = id
            setActiveId(id)
          }
        },
      })

      gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: pin,
          start: 'top top',
          end: () => `+=${getScrollAmount() * 1.05}`,
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: updateCardFocus,
          onRefresh: updateCardFocus,
        },
      })

      const shots = track.querySelectorAll('[data-project-shot]')
      gsap.fromTo(
        shots,
        { y: 22 },
        {
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: pin,
            start: 'top bottom',
            end: 'top top',
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      )
    }, section)

    const finePointer = window.matchMedia('(pointer: fine)').matches
    const hoverCleanups: Array<() => void> = []

    if (finePointer) {
      cards.forEach((card) => {
        const enter = () =>
          gsap.to(card, {
            y: -14,
            duration: 0.4,
            ease: 'power3.out',
            overwrite: 'auto',
          })
        const leave = () =>
          gsap.to(card, {
            y: 0,
            duration: 0.5,
            ease: 'power3.out',
            overwrite: 'auto',
          })

        card.addEventListener('mouseenter', enter)
        card.addEventListener('mouseleave', leave)
        hoverCleanups.push(() => {
          card.removeEventListener('mouseenter', enter)
          card.removeEventListener('mouseleave', leave)
        })
      })
    }

    const onResize = () => ScrollTrigger.refresh()
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('resize', onResize)
      hoverCleanups.forEach((fn) => fn())
      ctx.revert()
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      id="work"
      className="relative overflow-hidden bg-transparent py-28 md:py-36"
    >
      <SectionDivider />
      <div
        className="pointer-events-none absolute top-32 right-0 h-[35vmax] w-[45vmax] rounded-full bg-[radial-gradient(ellipse,rgba(99,102,241,0.08)_0%,transparent_70%)] blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto mb-14 w-full max-w-6xl px-6 md:mb-20 md:px-8">
        <SectionHeader eyebrow="Our work" title="Recent builds" />
        <p className="mx-auto mt-5 max-w-lg text-center font-body text-sm leading-relaxed text-text-muted md:text-base">
          Real product surfaces — sites that convert and automations that keep
          running after launch.
        </p>
      </div>

      <div ref={pinRef} className="relative">
        <div
          ref={viewportRef}
          className={
            reducedMotion
              ? 'overflow-x-auto snap-x snap-mandatory py-6'
              : 'overflow-x-hidden py-6'
          }
        >
          <div
            ref={trackRef}
            className="flex w-max items-stretch gap-5 px-6 md:gap-7 md:px-8"
          >
            {projects.map((project) => {
              const isActive = activeId === project.id
              return (
                <article
                  key={project.id}
                  data-project-card
                  data-project-id={project.id}
                  data-cursor-hover
                  className={`panel-glow flex w-[min(440px,86vw)] shrink-0 flex-col overflow-hidden rounded-2xl border bg-panel shadow-[0_24px_80px_rgba(0,0,0,0.45)] transition-[border-color] duration-300 ${
                    isActive ? 'border-signal/35' : 'border-border'
                  }${reducedMotion ? ' snap-center' : ''}`}
                >
                  <div
                    data-project-shot
                    className="relative aspect-[16/11] w-full overflow-hidden"
                  >
                    <ProjectShot kind={project.kind} active={isActive} />

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-panel to-transparent" />

                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="rounded-md border border-border/80 bg-bg/55 px-2 py-1 font-mono text-[10px] tracking-[0.14em] text-signal backdrop-blur-sm uppercase">
                        {project.tag}
                      </span>
                    </div>
                    <span className="absolute top-3 right-3 font-mono text-[10px] text-text-muted/80 backdrop-blur-sm">
                      {project.year}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-border px-4 py-4 sm:px-5 sm:py-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-heading text-lg font-semibold tracking-tight text-text-primary sm:text-xl">
                        {project.name}
                      </h3>
                      <span className="relative h-4 w-14 overflow-hidden">
                        <span
                          className={`absolute inset-0 font-mono text-[10px] tracking-[0.12em] text-signal uppercase transition-all duration-300 ${
                            isActive
                              ? 'translate-y-0 opacity-100'
                              : 'translate-y-3 opacity-0'
                          }`}
                        >
                          Focused
                        </span>
                        <span
                          className={`absolute inset-0 font-mono text-[10px] tracking-[0.12em] text-text-muted uppercase transition-all duration-300 ${
                            isActive
                              ? '-translate-y-3 opacity-0'
                              : 'translate-y-0 opacity-100'
                          }`}
                        >
                          Scroll
                        </span>
                      </span>
                    </div>
                    <p className="font-body text-sm leading-relaxed text-text-muted">
                      {project.description}
                    </p>
                  </div>
                </article>
              )
            })}
          </div>
        </div>

        {/* Progress dots for the scrub */}
        <div
          className="mx-auto mt-8 flex items-center justify-center gap-2"
          aria-hidden="true"
        >
          {projects.map((project) => (
            <span
              key={project.id}
              className={`h-1 rounded-full transition-all duration-300 ${
                activeId === project.id
                  ? 'w-6 bg-signal'
                  : 'w-1.5 bg-border'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
