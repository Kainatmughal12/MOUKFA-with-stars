import { useEffect, useRef } from 'react'
import { ScrollTrigger } from '../lib/gsap'

type Star = {
  x: number
  y: number
  z: number
  phase: number
  speed: number
  tinted: boolean
  twinkle: number
}

const STAR_COUNT = 620
const SIGNAL = { r: 94, g: 234, b: 212 }
const PRIMARY = { r: 245, g: 245, b: 247 }
const SOFT = { r: 180, g: 190, b: 255 }

function createStars(width: number, height: number): Star[] {
  return Array.from({ length: STAR_COUNT }, () => {
    const roll = Math.random()
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      z: Math.random(),
      phase: Math.random() * Math.PI * 2,
      speed: 0.12 + Math.random() * 0.4,
      tinted: roll < 0.1,
      twinkle: 0.4 + Math.random() * 0.6,
    }
  })
}

type StarfieldProps = {
  mode?: 'fixed' | 'absolute'
}

export default function Starfield({ mode = 'fixed' }: StarfieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    let width = 0
    let height = 0
    let dpr = 1
    let stars: Star[] = []
    let rafId = 0
    let running = false
    let startTime = performance.now()
    let scrollProgress = 0
    let smoothScroll = 0

    const measure = () => {
      if (mode === 'fixed') {
        return { w: window.innerWidth, h: window.innerHeight }
      }
      const parent = canvas.parentElement
      return {
        w: parent?.clientWidth ?? window.innerWidth,
        h: parent?.clientHeight ?? window.innerHeight,
      }
    }

    const resize = () => {
      const { w, h } = measure()
      width = w
      height = h
      dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      stars = createStars(width, height)
      draw(reducedMotion ? 0 : performance.now() - startTime)
    }

    const wrapY = (value: number, span: number) => {
      const m = ((value % span) + span) % span
      return m
    }

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height)
      const t = time * 0.001

      // Ease scroll progress for buttery parallax (Lenis already smooths wheel)
      smoothScroll += (scrollProgress - smoothScroll) * 0.08

      for (const star of stars) {
        const depth = 0.12 + star.z * 0.88
        const size = 0.35 + depth * 1.85
        const twinkle = reducedMotion
          ? 1
          : 0.65 + 0.35 * Math.sin(t * star.twinkle * 1.4 + star.phase)
        const opacity = (0.18 + depth * 0.78) * twinkle

        const driftX = reducedMotion
          ? 0
          : Math.sin(t * star.speed + star.phase) * (3 + depth * 7)
        const driftY = reducedMotion
          ? 0
          : Math.cos(t * star.speed * 0.85 + star.phase) * (2.5 + depth * 5)

        // Depth-based scroll parallax — near stars race ahead, far ones lag
        const scrollTravel = reducedMotion
          ? 0
          : smoothScroll * height * (0.35 + depth * 1.1)

        let x =
          star.x + driftX + (reducedMotion ? 0 : smoothScroll * depth * 36)
        let y = wrapY(star.y + driftY + scrollTravel, height)

        if (!reducedMotion) {
          const cx = width / 2
          const cy = height / 2
          const angle =
            t * 0.008 * (0.35 + star.z * 0.55) + smoothScroll * 0.1 * depth
          const dx = x - cx
          const dy = y - cy
          const cos = Math.cos(angle)
          const sin = Math.sin(angle)
          x = cx + dx * cos - dy * sin
          y = cy + dx * sin + dy * cos
        }

        const color = star.tinted
          ? SIGNAL
          : star.z > 0.85
            ? SOFT
            : PRIMARY

        if (depth > 0.7 && size > 1.2) {
          const glow = ctx.createRadialGradient(x, y, 0, x, y, size * 3.5)
          glow.addColorStop(
            0,
            `rgba(${color.r}, ${color.g}, ${color.b}, ${opacity * 0.35})`,
          )
          glow.addColorStop(1, `rgba(${color.r}, ${color.g}, ${color.b}, 0)`)
          ctx.fillStyle = glow
          ctx.beginPath()
          ctx.arc(x, y, size * 3.5, 0, Math.PI * 2)
          ctx.fill()
        }

        ctx.beginPath()
        ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${opacity})`
        ctx.arc(x, y, size, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const tick = (now: number) => {
      if (!running) return
      draw(now - startTime)
      rafId = requestAnimationFrame(tick)
    }

    const start = () => {
      if (reducedMotion || running) return
      running = true
      startTime = performance.now()
      rafId = requestAnimationFrame(tick)
    }

    const stop = () => {
      running = false
      cancelAnimationFrame(rafId)
    }

    const onVisibility = () => {
      if (document.hidden) stop()
      else if (!reducedMotion) start()
    }

    // Drive parallax from page scroll (works with Lenis via ScrollTrigger.update)
    const scrollTrigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        scrollProgress = self.progress
        if (reducedMotion) draw(0)
      },
    })

    resize()
    if (reducedMotion) draw(0)
    else start()

    window.addEventListener('resize', resize)
    window.addEventListener('visibilitychange', onVisibility)

    let observer: ResizeObserver | undefined
    if (mode === 'absolute' && canvas.parentElement) {
      observer = new ResizeObserver(resize)
      observer.observe(canvas.parentElement)
    }

    return () => {
      stop()
      scrollTrigger.kill()
      observer?.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('visibilitychange', onVisibility)
    }
  }, [mode])

  return (
    <canvas
      ref={canvasRef}
      className={
        mode === 'fixed'
          ? 'pointer-events-none fixed inset-0 z-0'
          : 'pointer-events-none absolute inset-0 z-0'
      }
      aria-hidden="true"
    />
  )
}
