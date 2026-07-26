import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/parallax'
import { REVEAL } from '../lib/reveal'
import MagneticButton from './MagneticButton'

const navLinks = [
  { label: 'Work', href: '#work', id: 'work' },
  { label: 'Services', href: '#services', id: 'services' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Contact', href: '#contact', id: 'contact' },
]

type NavProps = {
  ready?: boolean
}

export default function Nav({ ready = false }: NavProps) {
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const headerRef = useRef<HTMLElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const markerRef = useRef<HTMLSpanElement>(null)
  const played = useRef(false)

  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 80,
      onEnter: () => setScrolled(true),
      onLeaveBack: () => setScrolled(false),
      onRefresh: (self) => {
        setScrolled(self.scroll() > 80)
      },
    })

    return () => {
      st.kill()
    }
  }, [])

  useEffect(() => {
    const triggers = navLinks.map(({ id }) => {
      const el = document.getElementById(id)
      if (!el) return null

      return ScrollTrigger.create({
        trigger: el,
        start: 'top 45%',
        end: 'bottom 45%',
        onToggle: (self) => {
          if (self.isActive) setActive(id)
        },
      })
    })

    return () => {
      triggers.forEach((t) => t?.kill())
    }
  }, [])

  useEffect(() => {
    const list = listRef.current
    const marker = markerRef.current
    if (!list || !marker || prefersReducedMotion()) return

    const activeLink = active
      ? list.querySelector<HTMLElement>(`[data-nav-id="${active}"]`)
      : null

    if (!activeLink) {
      gsap.to(marker, { autoAlpha: 0, duration: 0.2 })
      return
    }

    const listRect = list.getBoundingClientRect()
    const linkRect = activeLink.getBoundingClientRect()

    gsap.to(marker, {
      autoAlpha: 1,
      x: linkRect.left - listRect.left,
      width: linkRect.width,
      duration: 0.4,
      ease: REVEAL.ease,
      overwrite: 'auto',
    })
  }, [active, scrolled])

  useEffect(() => {
    const header = headerRef.current
    if (!header) return

    const items = gsap.utils.toArray<HTMLElement>('[data-nav-item]', header)

    if (prefersReducedMotion()) {
      gsap.set([header, ...items], { autoAlpha: 1, y: 0 })
      return
    }

    gsap.set(header, { autoAlpha: 0, y: -20 })
    gsap.set(items, { autoAlpha: 0, y: -10 })

    if (!ready || played.current) return
    played.current = true

    const tl = gsap.timeline({ defaults: { ease: REVEAL.ease } })
    tl.to(header, { autoAlpha: 1, y: 0, duration: 0.7 }, 0)
    tl.to(
      items,
      { autoAlpha: 1, y: 0, duration: REVEAL.micro, stagger: 0.07 },
      0.12,
    )

    return () => {
      tl.kill()
    }
  }, [ready])

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 right-0 left-0 z-[90] transition-[background-color,border-color,padding,backdrop-filter] duration-300 ease-out ${
        scrolled
          ? 'border-b border-border bg-[rgba(10,12,24,0.82)] py-3 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent py-5 backdrop-blur-0'
      }`}
    >
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 md:px-8">
        <a
          href="/"
          data-nav-item
          className="font-heading text-lg font-semibold tracking-tight text-text-primary transition-[letter-spacing,color] duration-300 hover:tracking-wide hover:text-signal"
        >
          Moukfa
        </a>

        <div className="flex items-center gap-6 md:gap-8">
          <ul ref={listRef} className="relative hidden items-center gap-6 md:flex">
            <span
              ref={markerRef}
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-1 left-0 h-px bg-signal opacity-0"
              style={{ width: 0 }}
            />
            {navLinks.map((link) => {
              const isActive = active === link.id
              return (
                <li key={link.label} data-nav-item>
                  <a
                    href={link.href}
                    data-nav-id={link.id}
                    className={`relative inline-block font-body text-sm transition-colors duration-300 ${
                      isActive
                        ? 'text-text-primary'
                        : 'text-text-muted hover:text-text-primary'
                    }`}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    {link.label}
                  </a>
                </li>
              )
            })}
          </ul>

          <MagneticButton data-nav-item>
            <a
              href="#contact"
              className="btn-surface rounded-md bg-signal px-3.5 py-2 font-body text-sm font-medium text-bg"
            >
              Start a project
            </a>
          </MagneticButton>
        </div>
      </nav>
    </header>
  )
}
