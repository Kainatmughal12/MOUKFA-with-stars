import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'

const HOVER_SELECTOR =
  'a, button, [role="button"], [data-cursor-hover], label[for]'
const TEXT_SELECTOR = 'input, textarea, select, [contenteditable="true"]'

const DOT_LERP = 0.18
const RING_LERP = 0.09

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false)
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const mouse = useRef({ x: 0, y: 0 })
  const dotPos = useRef({ x: 0, y: 0 })
  const ringPos = useRef({ x: 0, y: 0 })
  const visible = useRef(false)
  const hovering = useRef(false)
  const typing = useRef(false)
  const pressed = useRef(false)

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)')
    const updateEnabled = () => setEnabled(finePointer.matches)
    updateEnabled()
    finePointer.addEventListener('change', updateEnabled)
    return () => finePointer.removeEventListener('change', updateEnabled)
  }, [])

  useEffect(() => {
    if (!enabled) return

    const dot = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return

    document.body.classList.add('has-custom-cursor')

    gsap.set([dot, ring], {
      xPercent: -50,
      yPercent: -50,
      opacity: 0,
    })

    const applyState = () => {
      if (typing.current) {
        gsap.to([dot, ring], { opacity: 0, duration: 0.15, overwrite: 'auto' })
        return
      }

      if (!visible.current) return

      gsap.to([dot, ring], { opacity: 1, duration: 0.15, overwrite: 'auto' })

      if (pressed.current) {
        gsap.to(ring, {
          width: 28,
          height: 28,
          backgroundColor: 'rgba(94, 234, 212, 0.2)',
          duration: 0.12,
          ease: 'power2.out',
          overwrite: 'auto',
        })
        gsap.to(dot, {
          scale: 0.45,
          duration: 0.12,
          ease: 'power2.out',
          overwrite: 'auto',
        })
        return
      }

      if (hovering.current) {
        gsap.to(ring, {
          width: 64,
          height: 64,
          backgroundColor: 'rgba(94, 234, 212, 0.12)',
          duration: 0.25,
          ease: 'power2.out',
          overwrite: 'auto',
        })
        gsap.to(dot, {
          scale: 0.55,
          duration: 0.25,
          ease: 'power2.out',
          overwrite: 'auto',
        })
      } else {
        gsap.to(ring, {
          width: 40,
          height: 40,
          backgroundColor: 'rgba(94, 234, 212, 0)',
          duration: 0.25,
          ease: 'power2.out',
          overwrite: 'auto',
        })
        gsap.to(dot, {
          scale: 1,
          duration: 0.25,
          ease: 'power2.out',
          overwrite: 'auto',
        })
      }
    }

    const onMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX
      mouse.current.y = e.clientY

      if (!visible.current) {
        visible.current = true
        dotPos.current.x = e.clientX
        dotPos.current.y = e.clientY
        ringPos.current.x = e.clientX
        ringPos.current.y = e.clientY
        if (!typing.current) {
          gsap.to([dot, ring], { opacity: 1, duration: 0.2, overwrite: true })
        }
      }
    }

    const onLeave = () => {
      visible.current = false
      pressed.current = false
      gsap.to([dot, ring], { opacity: 0, duration: 0.2, overwrite: true })
    }

    const onOver = (e: MouseEvent) => {
      const target = e.target as Element | null
      if (!target?.closest) return

      const nextTyping = Boolean(target.closest(TEXT_SELECTOR))
      const nextHover = Boolean(target.closest(HOVER_SELECTOR)) && !nextTyping

      if (nextTyping !== typing.current || nextHover !== hovering.current) {
        typing.current = nextTyping
        hovering.current = nextHover
        applyState()
      }
    }

    const onDown = () => {
      pressed.current = true
      applyState()
    }

    const onUp = () => {
      pressed.current = false
      applyState()
    }

    const tick = () => {
      dotPos.current.x += (mouse.current.x - dotPos.current.x) * DOT_LERP
      dotPos.current.y += (mouse.current.y - dotPos.current.y) * DOT_LERP
      ringPos.current.x += (mouse.current.x - ringPos.current.x) * RING_LERP
      ringPos.current.y += (mouse.current.y - ringPos.current.y) * RING_LERP

      gsap.set(dot, { x: dotPos.current.x, y: dotPos.current.y })
      gsap.set(ring, { x: ringPos.current.x, y: ringPos.current.y })
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    document.addEventListener('mouseover', onOver)
    window.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)
    gsap.ticker.add(tick)

    return () => {
      document.body.classList.remove('has-custom-cursor')
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseleave', onLeave)
      document.removeEventListener('mouseover', onOver)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
      gsap.ticker.remove(tick)
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-[200]" aria-hidden="true">
      <div
        ref={ringRef}
        className="fixed top-0 left-0 size-10 rounded-full border border-signal will-change-transform"
        style={{ backgroundColor: 'rgba(94, 234, 212, 0)' }}
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 size-2 rounded-full bg-signal will-change-transform"
      />
    </div>
  )
}
