import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { RefObject } from 'react'

gsap.registerPlugin(ScrollTrigger)

type ScrollSystemOptions = {
  coreRef: RefObject<HTMLElement | null>
  scrollProgressRef?: { current: number }
}

const states = [
  { id: 'top', code: 'STATE 00', label: 'SYSTEM READY' },
  { id: 'status', code: 'STATE 01', label: 'CORE INITIALIZATION' },
  { id: 'tree', code: 'STATE 02', label: 'NETWORK MATRIX' },
  { id: 'archive', code: 'STATE 03', label: 'PROJECT DATABASE' },
  { id: 'contact', code: 'STATE 04', label: 'COMMUNICATION' },
]

const setSystemState = (scrollY: number, velocity = 0) => {
  const state = states.reduce((current, candidate) => {
    const element = document.getElementById(candidate.id)
    return element && element.getBoundingClientRect().top <= window.innerHeight * 0.46 ? candidate : current
  }, states[0])
  const indicator = document.querySelector<HTMLElement>('[data-scroll-state]')
  if (indicator) {
    indicator.dataset.state = state.id
    const code = indicator.querySelector('[data-state-code]')
    const label = indicator.querySelector('[data-state-label]')
    if (code) code.textContent = state.code
    if (label) label.textContent = state.label
    indicator.style.setProperty('--scroll-velocity', `${Math.min(1, Math.abs(velocity / 1800))}`)
  }
  document.body.dataset.systemState = state.id
  return scrollY
}

export function useScrollSystem({ coreRef, scrollProgressRef }: ScrollSystemOptions) {
  useEffect(() => {
    const core = coreRef.current
    if (!core) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const simpleMotion = reducedMotion || window.matchMedia('(max-width: 700px)').matches
    const context = gsap.context(() => {
      const rings = gsap.utils.toArray<HTMLElement>('.core-hud .ring')
      const nodes = gsap.utils.toArray<HTMLElement>('.core-node')
      const sections = gsap.utils.toArray<HTMLElement>('.section-block')
      const stateIndicator = document.querySelector<HTMLElement>('[data-scroll-state]')
      const statusPanels = gsap.utils.toArray<HTMLElement>('[data-status-panel]')
      const statusAttributes = gsap.utils.toArray<HTMLElement>('[data-status-attribute]')
      const statusCalculations = gsap.utils.toArray<HTMLElement>('[data-status-calc]')
      const statusBars = gsap.utils.toArray<HTMLElement>('[data-status-bar] span')
      const statusValues = gsap.utils.toArray<HTMLElement>('[data-status-value]')
      const statusScore = document.querySelector<HTMLElement>('[data-status-core-score]')
      const matrixNodes = gsap.utils.toArray<HTMLElement>('[data-matrix-node]')
      const projectCards = gsap.utils.toArray<HTMLElement>('[data-project-card]')

      if (simpleMotion) {
        gsap.set([core, ...rings, ...nodes, ...sections], { clearProps: 'all' })
        const simpleMatrixNodes = gsap.utils.toArray<HTMLElement>('[data-matrix-node]')
        const simpleProjectCards = gsap.utils.toArray<HTMLElement>('[data-project-card]')
        if (!reducedMotion) {
          gsap.fromTo(simpleMatrixNodes, { autoAlpha: 0.5, scale: 0.9 }, {
            autoAlpha: 1,
            scale: 1,
            stagger: 0.04,
            duration: 0.5,
            scrollTrigger: { trigger: '#tree', start: 'top 84%' },
          })
          gsap.fromTo(simpleProjectCards, { autoAlpha: 0.7, y: 12 }, {
            autoAlpha: 1,
            y: 0,
            stagger: 0.08,
            duration: 0.45,
            scrollTrigger: { trigger: '#archive', start: 'top 84%' },
          })
        }
        return
      }

      gsap.set(nodes, { autoAlpha: 0, scale: 0.5, transformOrigin: 'center center' })
      gsap.set(sections, { opacity: 1 })
      gsap.set(statusPanels, { transformPerspective: 900, transformOrigin: 'center bottom' })
      gsap.set(statusBars, { scaleX: 0, transformOrigin: 'left center' })
      gsap.set(statusAttributes, { autoAlpha: 0.55, x: -10 })
      gsap.set(statusCalculations, { autoAlpha: 0.55, x: 10 })
      gsap.set(statusValues, { color: 'rgba(154, 148, 137, 0.7)' })
      if (statusScore) gsap.set(statusScore, { color: 'rgba(154, 148, 137, 0.72)' })
      gsap.set(matrixNodes, { autoAlpha: 0.45, scale: 0.82, transformOrigin: 'center center' })
      gsap.set(projectCards, { y: 18, autoAlpha: 0.78, transformOrigin: 'center bottom' })

      const coreTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (trigger) => {
            if (scrollProgressRef) scrollProgressRef.current = trigger.progress
            setSystemState(window.scrollY, trigger.getVelocity())
          },
        },
      })

      coreTimeline
        .to(core.querySelector('.core-glow'), { opacity: 0.72, scale: 1.16, ease: 'none', duration: 0.2 }, 0.2)
        .to(rings[0], { rotation: 360, scale: 1.08, borderColor: 'rgba(168, 138, 74, 0.52)', ease: 'none', duration: 0.42 }, 0.4)
        .to(rings[1], { rotation: -240, scale: 1.14, borderColor: 'rgba(181, 106, 50, 0.48)', ease: 'none', duration: 0.42 }, 0.52)
        .to(rings[2], { rotation: 180, scale: 1.2, borderColor: 'rgba(197, 122, 58, 0.68)', ease: 'none', duration: 0.3 }, 0.66)
        .to(nodes, { autoAlpha: 1, scale: 1, stagger: 0.06, ease: 'power2.out', duration: 0.2 }, 0.72)

      gsap.fromTo(core, {
        scale: 1,
        xPercent: 0,
        yPercent: 0,
        opacity: 1,
      }, {
        scale: 0.58,
        xPercent: 28,
        yPercent: -8,
        opacity: 0.13,
        ease: 'none',
        scrollTrigger: {
          trigger: '#status',
          start: 'top 75%',
          endTrigger: '#tree',
          end: 'top 28%',
          scrub: 1,
          invalidateOnRefresh: true,
        },
      })

      const statusTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: '#status',
          start: 'top 84%',
          end: 'bottom 28%',
          scrub: 0.9,
          invalidateOnRefresh: true,
        },
      })

      statusTimeline
        .to(statusPanels[0], { y: -8, rotateX: 1.5, boxShadow: '0 16px 34px rgba(0, 0, 0, 0.22), inset 0 0 0 1px rgba(200,193,181,0.03)', ease: 'none', duration: 0.2 }, 0)
        .to(statusPanels[1], { y: 8, rotateX: -1.5, boxShadow: '0 16px 34px rgba(0, 0, 0, 0.22), inset 0 0 0 1px rgba(200,193,181,0.03)', ease: 'none', duration: 0.2 }, 0)
        .to(statusAttributes, { autoAlpha: 1, x: 0, stagger: 0.08, ease: 'power2.out', duration: 0.28 }, 0.08)
        .to(statusBars, { scaleX: 1, stagger: 0.07, ease: 'none', duration: 0.42 }, 0.14)
        .to(statusCalculations, { autoAlpha: 1, x: 0, stagger: 0.1, ease: 'power2.out', duration: 0.26 }, 0.28)
        .to(statusValues, { color: 'var(--text-primary)', stagger: 0.06, ease: 'none', duration: 0.18 }, 0.35)
        .to(statusScore, { color: 'var(--gold-core)', ease: 'none', duration: 0.18 }, 0.42)

      statusPanels.forEach((panel) => {
        gsap.to(panel, {
          '--status-scan': '1',
          ease: 'none',
          scrollTrigger: {
            trigger: '#status',
            start: 'top 90%',
            end: 'bottom 22%',
            scrub: true,
          },
        })
      })

      gsap.to('.matrix-visual', {
        backgroundPosition: '32px 32px',
        ease: 'none',
        scrollTrigger: { trigger: '#tree', start: 'top bottom', end: 'bottom top', scrub: true },
      })

      const matrixTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: '#tree',
          start: 'top 78%',
          end: 'bottom 30%',
          scrub: 0.9,
          invalidateOnRefresh: true,
        },
      })

      matrixTimeline
        .to(matrixNodes, { autoAlpha: 1, scale: 1, stagger: 0.045, ease: 'power2.out', duration: 0.5 }, 0)
        .to('.matrix-visual', { '--matrix-scan': '1', ease: 'none', duration: 0.42 }, 0.18)
        .to('.matrix-search', { borderColor: 'rgba(181, 106, 50, 0.48)', boxShadow: '0 0 22px rgba(181, 106, 50, 0.1)', ease: 'none', duration: 0.25 }, 0.45)

      gsap.fromTo(projectCards, {
        y: 18,
        autoAlpha: 0.78,
        rotateX: 2,
      }, {
        y: 0,
        autoAlpha: 1,
        rotateX: 0,
        stagger: 0.12,
        ease: 'none',
        scrollTrigger: {
          trigger: '#archive',
          start: 'top 82%',
          end: 'bottom 38%',
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      })

      gsap.to('[data-project-grid]', {
        '--archive-scan': '1',
        ease: 'none',
        scrollTrigger: {
          trigger: '#archive',
          start: 'top 88%',
          end: 'bottom 25%',
          scrub: true,
        },
      })

      ScrollTrigger.create({
        trigger: '#archive',
        start: 'top 70%',
        end: 'bottom 30%',
        onUpdate: (trigger) => {
          if (scrollProgressRef) scrollProgressRef.current = Math.max(scrollProgressRef.current, trigger.progress * 0.2)
        },
      })

      if (stateIndicator) {
        gsap.fromTo(stateIndicator, { autoAlpha: 0, x: -12 }, {
          autoAlpha: 1,
          x: 0,
          duration: 0.8,
          delay: 0.5,
          ease: 'power2.out',
        })
      }

    }, document)

    const refresh = () => ScrollTrigger.refresh()
    const handleScroll = () => setSystemState(window.scrollY)
    window.addEventListener('resize', refresh)
    window.addEventListener('load', refresh)
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('resize', refresh)
      window.removeEventListener('load', refresh)
      window.removeEventListener('scroll', handleScroll)
      context.revert()
      ScrollTrigger.refresh()
    }
  }, [coreRef, scrollProgressRef])
}
