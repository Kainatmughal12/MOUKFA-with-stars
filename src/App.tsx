import { useCallback, useEffect, useRef, useState } from 'react'
import type Lenis from 'lenis'
import { createLenis } from './lib/lenis'
import { gsap, ScrollTrigger } from './lib/gsap'
import Preloader from './components/Preloader'
import CustomCursor from './components/CustomCursor'
import GrainOverlay from './components/GrainOverlay'
import Starfield from './components/Starfield'
import ScrollAtmosphere from './components/ScrollAtmosphere'
import SectionBridge from './components/SectionBridge'
import Nav from './components/Nav'
import Hero from './sections/Hero'
import Services from './sections/Services'
import Portfolio from './sections/Portfolio'
import About from './sections/About'
import Contact from './sections/Contact'

function App() {
  const [isLoading, setIsLoading] = useState(true)
  const [contentReady, setContentReady] = useState(false)
  const progressRef = useRef<HTMLDivElement>(null)
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)

    const lenis = createLenis()
    lenisRef.current = lenis
    lenis.stop()

    const progressEl = progressRef.current

    const onScroll = () => {
      ScrollTrigger.update()
      if (progressEl) {
        progressEl.style.transform = `scaleX(${lenis.progress})`
      }
    }

    lenis.on('scroll', onScroll)

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(tickerCallback)
    gsap.ticker.lagSmoothing(0)

    onScroll()

    return () => {
      lenis.off('scroll', onScroll)
      gsap.ticker.remove(tickerCallback)
      gsap.ticker.lagSmoothing(500, 33)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  const handleRevealStart = useCallback(() => {
    setContentReady(true)
  }, [])

  const handlePreloaderComplete = useCallback(() => {
    setIsLoading(false)
    setContentReady(true)
    lenisRef.current?.start()
    requestAnimationFrame(() => {
      ScrollTrigger.refresh()
      requestAnimationFrame(() => {
        ScrollTrigger.refresh()
        window.setTimeout(() => ScrollTrigger.refresh(), 400)
      })
    })
  }, [])

  return (
    <>
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_50%_0%,_#14182e_0%,_var(--color-hero-bg)_42%,_#05060d_100%)]"
        aria-hidden="true"
      />
      <Starfield mode="fixed" />
      <ScrollAtmosphere />
      <Preloader
        onRevealStart={handleRevealStart}
        onComplete={handlePreloaderComplete}
      />
      <CustomCursor />
      <GrainOverlay />
      <Nav ready={contentReady} />
      <div
        ref={progressRef}
        className="pointer-events-none fixed top-0 left-0 z-[100] h-[2px] w-full origin-left scale-x-0 bg-signal will-change-transform"
        aria-hidden="true"
      />
      <main
        inert={isLoading ? true : undefined}
        aria-hidden={isLoading ? true : undefined}
        className={`relative z-10 ${isLoading ? 'pointer-events-none select-none' : ''}`}
      >
        <Hero ready={contentReady} />
        <SectionBridge accent="teal" />
        <Services />
        <SectionBridge accent="indigo" />
        <Portfolio />
        <SectionBridge accent="violet" />
        <About />
        <SectionBridge accent="pink" />
        <Contact />
      </main>
    </>
  )
}

export default App
