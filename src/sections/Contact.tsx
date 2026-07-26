import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { gsap } from '../lib/gsap'
import { createParallax, prefersReducedMotion } from '../lib/parallax'
import { fadeUpReveal, REVEAL } from '../lib/reveal'
import MagneticButton from '../components/MagneticButton'
import SectionHeader from '../components/SectionHeader'
import SectionDivider from '../components/SectionDivider'

const contactLinks = [
  {
    label: 'Email',
    value: 'hello@moukfa.com',
    href: 'mailto:hello@moukfa.com',
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect width="20" height="16" x="2" y="4" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </svg>
    ),
  },
  {
    label: 'Upwork',
    value: 'Hire us on Upwork',
    href: '#',
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M8 12h.01" />
        <path d="M12 8v8" />
        <path d="M16 12h.01" />
      </svg>
    ),
  },
  {
    label: 'Twitter / X',
    value: '@moukfa',
    href: '#',
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.227-8.26L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    value: 'Moukfa',
    href: '#',
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
]

const inputClassName =
  'field-lift w-full rounded-lg border border-border bg-panel px-4 py-3 font-body text-sm text-text-primary outline-none placeholder:text-text-muted/60'

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null)
  const footerRef = useRef<HTMLElement>(null)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const intro = section.querySelector('[data-contact-intro]')
    const fields = gsap.utils.toArray<HTMLElement>(
      '[data-contact-field]',
      section,
    )
    const panel = section.querySelector('[data-contact-panel]')
    const rows = gsap.utils.toArray<HTMLElement>('[data-contact-row]', section)

    if (prefersReducedMotion()) {
      gsap.set([intro, panel, ...fields, ...rows], { autoAlpha: 1, y: 0, x: 0 })
      return
    }

    const ctx = gsap.context(() => {
      gsap.set(intro, { autoAlpha: 0, y: REVEAL.y })
      gsap.set(fields, { autoAlpha: 0, y: 18 })
      gsap.set(panel, { autoAlpha: 0, y: REVEAL.y, x: 20 })
      gsap.set(rows, { autoAlpha: 0, x: -14 })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: REVEAL.start,
          toggleActions: 'play none none none',
        },
        defaults: { ease: REVEAL.ease },
      })

      // SectionHeader handles its own reveal; intro = subcopy under header
      tl.to(intro, { autoAlpha: 1, y: 0, duration: REVEAL.duration }, 0.15)
      tl.to(
        fields,
        {
          autoAlpha: 1,
          y: 0,
          duration: REVEAL.micro,
          stagger: 0.08,
        },
        0.28,
      )
      tl.to(
        panel,
        { autoAlpha: 1, y: 0, x: 0, duration: 0.85 },
        0.2,
      )
      tl.to(
        rows,
        {
          autoAlpha: 1,
          x: 0,
          duration: REVEAL.micro,
          stagger: 0.08,
        },
        0.4,
      )

      if (panel) {
        createParallax(panel, { distance: 12, trigger: section })
      }
    }, section)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    const footer = footerRef.current
    if (!footer) return

    const items = footer.querySelectorAll('[data-footer-item]')
    if (!items.length) return

    const ctx = gsap.context(() => {
      fadeUpReveal({
        trigger: footer,
        targets: items,
        start: REVEAL.early,
        y: 16,
        stagger: REVEAL.stagger,
      })
    }, footer)

    return () => ctx.revert()
  }, [])

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <>
      <section
        ref={sectionRef}
        id="contact"
        className="relative overflow-hidden bg-transparent py-28 md:py-36"
      >
        <SectionDivider />
        <div
          className="pointer-events-none absolute bottom-0 left-1/4 h-[40vmax] w-[50vmax] rounded-full bg-[radial-gradient(ellipse,rgba(167,139,250,0.07)_0%,transparent_70%)] blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-14 px-6 md:grid-cols-2 md:gap-16 md:px-8 lg:gap-24">
          <div>
            <SectionHeader
              align="left"
              eyebrow="Get in touch"
              title="Let's build"
              titleLine2="something."
              className="mb-5"
            />

            <p
              data-contact-intro
              className="mb-10 max-w-md font-body text-base leading-relaxed text-text-muted md:text-[1.05rem]"
              style={{ opacity: 0 }}
            >
              Tell us about your project — we'll get back within a business day.
            </p>

            <div className="min-h-[320px]">
              <AnimatePresence mode="wait" initial={false}>
                {!submitted ? (
                  <motion.form
                    key="contact-form"
                    className="flex flex-col gap-4"
                    onSubmit={handleSubmit}
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0, y: -8, transition: { duration: 0.25 } }}
                  >
                    <div data-contact-field className="field-group">
                      <label
                        htmlFor="contact-name"
                        className="label-lift mb-2 block font-body text-xs text-text-muted"
                      >
                        Name
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Your name"
                        className={inputClassName}
                      />
                    </div>

                    <div data-contact-field className="field-group">
                      <label
                        htmlFor="contact-email"
                        className="label-lift mb-2 block font-body text-xs text-text-muted"
                      >
                        Email
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="you@company.com"
                        className={inputClassName}
                      />
                    </div>

                    <div data-contact-field className="field-group">
                      <label
                        htmlFor="contact-message"
                        className="label-lift mb-2 block font-body text-xs text-text-muted"
                      >
                        Message
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        rows={5}
                        required
                        placeholder="What are you looking to build?"
                        className={`${inputClassName} resize-y min-h-[120px]`}
                      />
                    </div>

                    <MagneticButton
                      data-contact-field
                      className="mt-1 w-full sm:w-auto sm:self-start"
                    >
                      <button
                        type="submit"
                        className="btn-surface w-full rounded-md bg-signal px-5 py-3 font-body text-sm font-medium text-bg shadow-[0_0_28px_rgba(94,234,212,0.2)]"
                      >
                        Send message
                      </button>
                    </MagneticButton>
                  </motion.form>
                ) : (
                  <motion.div
                    key="contact-success"
                    role="status"
                    aria-live="polite"
                    className="flex min-h-[280px] flex-col justify-center rounded-2xl border border-border bg-panel px-6 py-8"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <p className="mb-2 font-mono text-[11px] tracking-[0.14em] text-signal uppercase">
                      Message sent
                    </p>
                    <p className="font-heading text-xl font-semibold tracking-tight text-text-primary sm:text-2xl">
                      Thanks — we'll get back to you soon.
                    </p>
                    <p className="mt-3 max-w-sm font-body text-sm leading-relaxed text-text-muted">
                      We've received your note and will reply within a business
                      day.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="md:pt-8">
            <div
              data-contact-panel
              className="panel-glow overflow-hidden rounded-2xl border border-border bg-panel shadow-[0_24px_80px_rgba(0,0,0,0.4)]"
              style={{ opacity: 0 }}
            >
              <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
                <span className="signal-pulse size-2 rounded-full bg-signal" />
                <span className="font-mono text-[11px] text-text-muted">
                  direct.channels
                </span>
              </div>

              <ul className="divide-y divide-border">
                {contactLinks.map((link) => (
                  <li key={link.label} data-contact-row>
                    <a
                      href={link.href}
                      className="group flex items-center gap-3 px-5 py-4 text-text-muted transition-colors hover:bg-bg/30 hover:text-text-primary"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-bg/50 text-current transition-[transform,border-color,color] duration-300 ease-out group-hover:translate-x-1 group-hover:border-signal/40 group-hover:text-signal">
                        {link.icon}
                      </span>
                      <span className="flex min-w-0 flex-col gap-0.5 text-left">
                        <span className="font-mono text-[10px] tracking-[0.12em] uppercase">
                          {link.label}
                        </span>
                        <span className="truncate font-body text-sm text-text-primary">
                          {link.value}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <footer
        ref={footerRef}
        className="relative border-t border-border/60 bg-transparent py-10"
      >
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-2 px-6 text-center md:px-8">
          <p
            data-footer-item
            className="font-heading text-sm font-medium tracking-tight text-text-muted"
          >
            Moukfa © 2026
          </p>
          <p data-footer-item className="font-body text-xs text-text-muted/70">
            Web development + AI automation
          </p>
        </div>
      </footer>
    </>
  )
}
