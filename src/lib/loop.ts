import { gsap, ScrollTrigger } from './gsap'
import { prefersReducedMotion } from './parallax'

type LoopHandle = {
  tl: gsap.core.Timeline
  /** When false, loop pauses even if the trigger is on screen */
  setEnabled: (enabled: boolean) => void
}

/**
 * Endless ambient motion that only runs while `trigger` is on screen.
 * Optional `setEnabled(false)` pauses focused-off cards so only the active
 * showcase stays alive.
 */
export function createScrollGatedLoop(
  trigger: Element,
  build: (tl: gsap.core.Timeline) => void,
): LoopHandle | null {
  if (prefersReducedMotion()) return null

  let enabled = true
  let inView = false

  const tl = gsap.timeline({ repeat: -1, paused: true })
  build(tl)

  const sync = () => {
    if (enabled && inView) tl.play()
    else tl.pause()
  }

  const st = ScrollTrigger.create({
    trigger,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => {
      inView = self.isActive
      sync()
    },
    onRefresh: (self) => {
      inView = self.isActive
      sync()
    },
  })

  inView = st.isActive
  sync()

  return {
    tl,
    setEnabled: (next) => {
      enabled = next
      if (!next) tl.pause(0)
      else sync()
    },
  }
}
