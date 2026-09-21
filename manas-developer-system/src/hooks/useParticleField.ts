import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

export type ParticleFieldOptions = {
  coreRef?: RefObject<HTMLElement | null>
  scrollProgressRef?: { current: number }
}

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  alpha: number
  phase: number
  twinkle: number
  depth: 1 | 2 | 3
  hue: 'dim' | 'gold' | 'bright' | 'white' | 'earth'
  orbit: number
  orbitSpeed: number
  signal: number
}

type Point = {
  x: number
  y: number
}

export const particleFieldConfig = {
  particleCount: { min: 42, max: 164 },
  connectionDistance: 132,
  maxConnections: 3,
  minSpeed: 0.018,
  maxSpeed: 0.065,
  mouseRadius: 125,
  coreRadius: 250,
  particleOpacity: { min: 0.08, max: 0.35 },
  goldIntensity: 0.8,
  trailOpacity: 0.08,
  depthLayers: 3,
  enableMouseInteraction: true,
  enableCoreAttraction: true,
  enableConnections: true,
} as const

const random = (min: number, max: number) => min + Math.random() * (max - min)

const getParticleCount = (width: number, height: number) => {
  const area = width * height
  const base = Math.round(Math.sqrt(area) * 0.105)
  const capabilityScale = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4 ? 0.78 : 1
  return Math.max(
    particleFieldConfig.particleCount.min,
    Math.min(particleFieldConfig.particleCount.max, Math.round(base * capabilityScale)),
  )
}

const createParticle = (width: number, height: number): Particle => {
  const depthRoll = Math.random()
  const depth: Particle['depth'] = depthRoll < 0.58 ? 1 : depthRoll < 0.9 ? 2 : 3
  const hueRoll = Math.random()
  const hue: Particle['hue'] = hueRoll < 0.58 ? 'gold' : hueRoll < 0.82 ? 'dim' : hueRoll < 0.94 ? 'bright' : hueRoll < 0.975 ? 'white' : 'earth'
  const speed = random(particleFieldConfig.minSpeed, particleFieldConfig.maxSpeed) * (depth === 1 ? 0.42 : depth === 3 ? 1.4 : 0.8)

  return {
    x: random(0, width),
    y: random(0, height),
    vx: random(-speed, speed),
    vy: random(-speed, speed),
    radius: depth === 1 ? random(0.35, 0.85) : depth === 2 ? random(0.65, 1.35) : random(1, 1.9),
    alpha: random(particleFieldConfig.particleOpacity.min, particleFieldConfig.particleOpacity.max) * (depth === 1 ? 0.48 : depth === 3 ? 0.9 : 0.7),
    phase: random(0, Math.PI * 2),
    twinkle: Math.random() < 0.18 ? random(0.00035, 0.0011) : 0,
    depth,
    hue,
    orbit: Math.random() < 0.12 ? random(0.00015, 0.00045) : 0,
    orbitSpeed: random(-1, 1),
    signal: Math.random() < 0.07 ? random(0, Math.PI * 2) : -1,
  }
}

const colors: Record<Particle['hue'], string> = {
  dim: '#8C6635',
  gold: '#A88A4A',
  bright: '#C57A3A',
  white: '#C8C1B5',
  earth: '#514236',
}

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

export function useParticleField({ coreRef, scrollProgressRef }: ParticleFieldOptions = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mouseRef = useRef<Point | null>(null)
  const scrollRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const context = canvas.getContext('2d', { alpha: true })
    if (!context) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const particles: Particle[] = []
    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let animationFrame = 0
    let lastTime = performance.now()
    let resizeFrame = 0
    let activeSection = 'top'

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = reducedMotion ? Math.round(getParticleCount(width, height) * 0.72) : getParticleCount(width, height)
      while (particles.length < count) particles.push(createParticle(width, height))
      if (particles.length > count + 8) particles.splice(count)
    }

    const setMouse = (event: PointerEvent) => {
      mouseRef.current = { x: event.clientX, y: event.clientY }
    }

    const clearMouse = () => {
      mouseRef.current = null
    }

    const setScroll = () => {
      scrollRef.current = window.scrollY
    }

    const drawParticle = (particle: Particle, time: number, intensity: number) => {
      const twinkle = particle.twinkle ? Math.sin(time * particle.twinkle + particle.phase) * 0.2 : 0
      const alpha = Math.max(0.025, (particle.alpha + twinkle) * intensity)
      const color = colors[particle.hue]
      const gradient = context.createRadialGradient(particle.x, particle.y, 0, particle.x, particle.y, particle.radius * 5)
      gradient.addColorStop(0, `${color}${Math.floor(Math.min(1, alpha + 0.1) * 255).toString(16).padStart(2, '0')}`)
      gradient.addColorStop(1, `${color}00`)
      context.fillStyle = gradient
      context.beginPath()
      context.arc(particle.x, particle.y, particle.radius * (particle.depth === 3 ? 1.45 : 1), 0, Math.PI * 2)
      context.fill()
    }

    const draw = (time: number) => {
      const elapsed = Math.min(32, time - lastTime)
      lastTime = time
      const delta = reducedMotion ? 0 : elapsed
      const mouse = mouseRef.current
      const coreRect = coreRef?.current?.getBoundingClientRect()
      const core = coreRect
        ? { x: coreRect.left + coreRect.width / 2, y: coreRect.top + coreRect.height / 2 }
        : { x: width / 2, y: Math.min(height * 0.36, 390) }
      const scrollEnergy = scrollProgressRef?.current ?? 0
      const energy = 1 + scrollEnergy * 0.22
      const sectionIntensity = activeSection === 'contact' ? 0.58 : activeSection === 'archive' || activeSection === 'tree' ? 1.12 : activeSection === 'abilities' ? 1.06 : 1
      const scrollOffset = reducedMotion ? 0 : Math.min(scrollRef.current * 0.015, 18)

      context.clearRect(0, 0, width, height)
      context.globalCompositeOperation = 'source-over'

      if (!reducedMotion) {
        context.fillStyle = `rgba(5, 7, 13, ${particleFieldConfig.trailOpacity})`
        context.fillRect(0, 0, width, height)
      }

      for (const particle of particles) {
        if (delta) {
          const noiseX = Math.sin(time * 0.00018 + particle.phase + particle.y * 0.004) * 0.018
          const noiseY = Math.cos(time * 0.00016 + particle.phase + particle.x * 0.003) * 0.018
          particle.vx += noiseX * delta * 0.008
          particle.vy += noiseY * delta * 0.008
          particle.vx *= 0.996
          particle.vy *= 0.996

          if (particle.orbit) {
            const dx = particle.x - core.x
            const dy = particle.y - core.y
            const orbitDistance = Math.max(1, Math.hypot(dx, dy))
            particle.vx += (-dy / orbitDistance) * particle.orbit * particle.orbitSpeed * delta
            particle.vy += (dx / orbitDistance) * particle.orbit * particle.orbitSpeed * delta
          }

          if (particleFieldConfig.enableMouseInteraction && mouse) {
            const dx = particle.x - mouse.x
            const dy = particle.y - mouse.y
            const mouseDistance = Math.max(1, Math.hypot(dx, dy))
            if (mouseDistance < particleFieldConfig.mouseRadius) {
              const force = (1 - mouseDistance / particleFieldConfig.mouseRadius) * 0.012 * delta
              particle.vx += (dx / mouseDistance) * force
              particle.vy += (dy / mouseDistance) * force
            }
          }

          if (particleFieldConfig.enableCoreAttraction) {
            const dx = core.x - particle.x
            const dy = core.y - particle.y
            const coreDistance = Math.max(1, Math.hypot(dx, dy))
            if (coreDistance < particleFieldConfig.coreRadius && coreDistance > 70) {
              const force = (1 - coreDistance / particleFieldConfig.coreRadius) * 0.0018 * energy * delta
              particle.vx += (dx / coreDistance) * force
              particle.vy += (dy / coreDistance) * force
            }
          }

          particle.x += particle.vx * delta * (particle.depth === 3 ? 1.18 : particle.depth === 1 ? 0.55 : 0.82)
          particle.y += particle.vy * delta * (particle.depth === 3 ? 1.18 : particle.depth === 1 ? 0.55 : 0.82) - scrollOffset * 0.0003 * particle.depth

          if (particle.x < -12) particle.x = width + 8
          if (particle.x > width + 12) particle.x = -8
          if (particle.y < -12) particle.y = height + 8
          if (particle.y > height + 12) particle.y = -8
        }

        drawParticle(particle, time, sectionIntensity)
      }

      if (particleFieldConfig.enableConnections) {
        const connectionDistance = particleFieldConfig.connectionDistance * (sectionIntensity > 1 ? 1.04 : 0.96)
        context.lineWidth = 0.45
        for (let index = 0; index < particles.length; index += 1) {
          let connections = 0
          const current = particles[index]
          for (let nextIndex = index + 1; nextIndex < particles.length && connections < particleFieldConfig.maxConnections; nextIndex += 1) {
            const next = particles[nextIndex]
            const gap = distance(current, next)
            if (gap > connectionDistance) continue
            const proximity = 1 - gap / connectionDistance
            const signalActive = current.signal >= 0 && (Math.floor(time * 0.0003 + current.signal) % 9 === 0)
            context.strokeStyle = signalActive
              ? `rgba(197, 122, 58, ${proximity * 0.16 * energy})`
              : `rgba(140, 102, 53, ${proximity * 0.1 * energy})`
            context.beginPath()
            context.moveTo(current.x, current.y)
            context.lineTo(next.x, next.y)
            context.stroke()
            connections += 1
          }
        }
      }

      context.globalCompositeOperation = 'lighter'
      const haze = context.createRadialGradient(core.x, core.y, 0, core.x, core.y, 270)
      haze.addColorStop(0, 'rgba(181, 106, 50, 0.022)')
      haze.addColorStop(0.48, 'rgba(168, 138, 74, 0.011)')
      haze.addColorStop(1, 'rgba(168, 138, 74, 0)')
      context.fillStyle = haze
      context.fillRect(core.x - 270, core.y - 270, 540, 540)
      context.globalCompositeOperation = 'source-over'

      animationFrame = window.requestAnimationFrame(draw)
    }

    const handleResize = () => {
      window.cancelAnimationFrame(resizeFrame)
      resizeFrame = window.requestAnimationFrame(resize)
    }

    const sectionObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0]
      if (visible?.target.id) activeSection = visible.target.id
    }, { rootMargin: '-18% 0px -55% 0px', threshold: [0.05, 0.2, 0.5] })

    resize()
    document.querySelectorAll('main section[id]').forEach((section) => sectionObserver.observe(section))
    window.addEventListener('resize', handleResize)
    window.addEventListener('pointermove', setMouse, { passive: true })
    window.addEventListener('pointerleave', clearMouse, { passive: true })
    window.addEventListener('scroll', setScroll, { passive: true })
    animationFrame = window.requestAnimationFrame(draw)

    return () => {
      window.cancelAnimationFrame(animationFrame)
      window.cancelAnimationFrame(resizeFrame)
      sectionObserver.disconnect()
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('pointermove', setMouse)
      window.removeEventListener('pointerleave', clearMouse)
      window.removeEventListener('scroll', setScroll)
    }
  }, [coreRef, scrollProgressRef])

  return canvasRef
}
