import {
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactElement,
} from 'react'
import { gsap } from '../lib/gsap'

type MagneticButtonProps = {
  children: ReactElement
  /** Max translate in px toward the cursor */
  strength?: number
  className?: string
} & Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'className'>

export default function MagneticButton({
  children,
  strength = 10,
  className,
  ...rest
}: MagneticButtonProps) {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const finePointer = window.matchMedia('(pointer: fine)').matches
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (!finePointer || reducedMotion) return

    const target = (root.firstElementChild as HTMLElement | null) ?? root
    let active = false

    const reset = () => {
      gsap.to(target, {
        x: 0,
        y: 0,
        duration: 0.55,
        ease: 'back.out(1.6)',
        overwrite: 'auto',
      })
    }

    const onMove = (e: MouseEvent) => {
      const rect = target.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const hitW = rect.width * 1.5
      const hitH = rect.height * 1.5

      const inside =
        e.clientX >= cx - hitW / 2 &&
        e.clientX <= cx + hitW / 2 &&
        e.clientY >= cy - hitH / 2 &&
        e.clientY <= cy + hitH / 2

      if (!inside) {
        if (active) {
          active = false
          reset()
        }
        return
      }

      active = true
      const x = ((e.clientX - cx) / (hitW / 2)) * strength
      const y = ((e.clientY - cy) / (hitH / 2)) * strength

      gsap.to(target, {
        x: Math.max(-strength, Math.min(strength, x)),
        y: Math.max(-strength, Math.min(strength, y)),
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    }

    const onLeaveWindow = () => {
      if (!active) return
      active = false
      reset()
    }

    const onDown = () => {
      gsap.to(target, {
        scale: 0.96,
        duration: 0.12,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    }

    const onUp = () => {
      gsap.to(target, {
        scale: 1,
        duration: 0.35,
        ease: 'back.out(2)',
        overwrite: 'auto',
      })
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeaveWindow)
    target.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)

    return () => {
      window.removeEventListener('mousemove', onMove)
      document.documentElement.removeEventListener('mouseleave', onLeaveWindow)
      target.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      gsap.killTweensOf(target)
      gsap.set(target, { x: 0, y: 0, scale: 1 })
    }
  }, [strength])

  return (
    <div ref={rootRef} className={className ?? 'inline-flex'} {...rest}>
      {children}
    </div>
  )
}
