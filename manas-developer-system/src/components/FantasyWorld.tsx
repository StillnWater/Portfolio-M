import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { ArrowUpRight, BookOpen, Flame, Gamepad2, Menu, Shield, X } from 'lucide-react'
import type { Project } from '../data/projects'
import { profile as profileShape } from '../data/profile'
import './FantasyWorld.css'

type Profile = typeof profileShape

type FantasyWorldProps = {
  profile: Profile
  projects: Project[]
}

type Landmark = {
  name: string
  title: string
  detail: string
  position: THREE.Vector3
  color: number
  link?: string
}

const makeMaterial = (color: number, roughness = 0.9, emissive = 0) => new THREE.MeshStandardMaterial({
  color,
  roughness,
  metalness: 0.05,
  emissive,
  emissiveIntensity: emissive ? 0.35 : 0,
})

const createRuin = (scene: THREE.Scene, position: THREE.Vector3, scale: number) => {
  const group = new THREE.Group()
  const stone = makeMaterial(0x45413b)
  const darkStone = makeMaterial(0x211f1c)
  for (let index = 0; index < 5; index += 1) {
    const block = new THREE.Mesh(new THREE.BoxGeometry(1.5 * scale, (1 + (index % 2) * 0.45) * scale, 1.3 * scale), index % 2 ? darkStone : stone)
    block.position.set((index - 2) * 1.05 * scale, (index % 2) * 0.7 * scale, Math.sin(index) * 0.5 * scale)
    block.rotation.y = (index - 2) * 0.09
    group.add(block)
  }
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.1 * scale, 0.22 * scale, 6, 12, Math.PI), stone)
  arch.rotation.z = Math.PI / 2
  arch.position.y = 1.2 * scale
  group.add(arch)
  group.position.copy(position)
  scene.add(group)
  return group
}

const createTree = (scene: THREE.Scene, position: THREE.Vector3, scale: number) => {
  const group = new THREE.Group()
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * scale, 0.24 * scale, 2.8 * scale, 6), makeMaterial(0x2c2925))
  trunk.rotation.z = -0.16
  trunk.position.y = 1.4 * scale
  group.add(trunk)
  for (let index = 0; index < 4; index += 1) {
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.04 * scale, 0.09 * scale, 1.2 * scale, 5), makeMaterial(0x211f1c))
    branch.position.set((index - 1.5) * 0.25 * scale, (1.35 + index * 0.35) * scale, 0)
    branch.rotation.z = (index - 1.5) * 0.36
    group.add(branch)
  }
  group.position.copy(position)
  scene.add(group)
}

export function FantasyWorld({ profile, projects }: FantasyWorldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [worldReady, setWorldReady] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeLandmark, setActiveLandmark] = useState<Landmark | null>(null)
  const [helpOpen, setHelpOpen] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const scene = new THREE.Scene()
    const atmosphericFog = new THREE.FogExp2(0x080807, 0.026)
    scene.fog = atmosphericFog
    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 180)
    camera.position.set(0, 3.2, 10)
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.shadowMap.enabled = false

    const ambient = new THREE.HemisphereLight(0x5a554d, 0x080807, 0.8)
    scene.add(ambient)
    const moon = new THREE.DirectionalLight(0x777168, 1.15)
    moon.position.set(-8, 14, 5)
    scene.add(moon)
    const fireLight = new THREE.PointLight(0xb56a32, 5.5, 10, 2)
    fireLight.position.set(0, 1.2, -2)
    scene.add(fireLight)

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), makeMaterial(0x080807))
    ground.rotation.x = -Math.PI / 2
    scene.add(ground)
    const path = new THREE.Mesh(new THREE.PlaneGeometry(5, 60), makeMaterial(0x2c2925))
    path.rotation.x = -Math.PI / 2
    path.position.set(0, 0.015, -20)
    scene.add(path)

    createRuin(scene, new THREE.Vector3(-10, 0, -26), 3)
    createRuin(scene, new THREE.Vector3(11, 0, -38), 4)
    createRuin(scene, new THREE.Vector3(-16, 0, -52), 5)
    for (let index = 0; index < 18; index += 1) {
      createTree(scene, new THREE.Vector3((index % 2 ? 1 : -1) * (7 + (index % 4) * 2), 0, -8 - index * 3.1), 0.7 + (index % 3) * 0.15)
    }

    const fire = new THREE.Group()
    const flameMaterial = makeMaterial(0xb56a32, 0.72, 0x642427)
    const flame = new THREE.Mesh(new THREE.IcosahedronGeometry(0.58, 1), flameMaterial)
    flame.scale.set(0.7, 1.45, 0.7)
    flame.position.y = 1.3
    fire.add(flame)
    for (const x of [-0.55, 0.55]) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.45, 7), makeMaterial(0x514236))
      log.rotation.z = Math.PI / 2.8 * (x > 0 ? 1 : -1)
      log.position.y = 0.3
      fire.add(log)
    }
    fire.position.set(0, 0, -2)
    scene.add(fire)

    const embers = new THREE.BufferGeometry()
    const emberPositions = new Float32Array(90 * 3)
    for (let index = 0; index < 90; index += 1) {
      emberPositions[index * 3] = (Math.random() - 0.5) * 7
      emberPositions[index * 3 + 1] = Math.random() * 5
      emberPositions[index * 3 + 2] = -2 + (Math.random() - 0.5) * 5
    }
    embers.setAttribute('position', new THREE.BufferAttribute(emberPositions, 3))
    const emberPoints = new THREE.Points(embers, new THREE.PointsMaterial({ color: 0xa88a4a, size: 0.055, transparent: true, opacity: 0.58 }))
    scene.add(emberPoints)

    const landmarks: Landmark[] = [
      { name: 'ARCHIVE', title: 'THE RUINED ARCHIVE', detail: `${profile.name} // ${profile.role} // ${profile.location}`, position: new THREE.Vector3(-10, 2, -26), color: 0xb56a32 },
      { name: 'FORGE', title: 'THE FORGE OF ABILITIES', detail: 'Frontend systems, core engineering, tools, and design craft.', position: new THREE.Vector3(11, 2, -38), color: 0xa88a4a },
      { name: projects[0]?.name ?? 'PROJECT', title: projects[0]?.name ?? 'PROJECT DOMAIN', detail: projects[0]?.description ?? 'Verified project record.', position: new THREE.Vector3(-16, 2, -52), color: 0xc57a3a, link: projects[0]?.url },
    ]
    landmarks.forEach((landmark) => {
      const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), new THREE.MeshBasicMaterial({ color: landmark.color }))
      beacon.position.copy(landmark.position)
      beacon.userData.landmark = landmark
      scene.add(beacon)
    })

    const keys = new Set<string>()
    const player = new THREE.Vector3(0, 0, 8)
    const targetCamera = new THREE.Vector3()
    const pointer = { x: 0, y: 0 }
    let yaw = 0
    let pitch = -0.08
    let frame = 0
    let last = performance.now()
    let scrollDepth = 0
    let touchStart: { x: number; y: number } | null = null

    const resize = () => {
      const width = canvas.clientWidth || window.innerWidth
      const height = canvas.clientHeight || window.innerHeight
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.type === 'keydown') {
        keys.add(event.key.toLowerCase())
        if (event.key.toLowerCase() === 'e') {
          const nearest = landmarks.find((landmark) => player.distanceTo(landmark.position) < 7)
          if (nearest) setActiveLandmark(nearest)
        }
        if (event.key === 'Escape') setMenuOpen(false)
      } else keys.delete(event.key.toLowerCase())
    }
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') {
        pointer.x = (event.clientX / window.innerWidth - 0.5) * 2
        pointer.y = (event.clientY / window.innerHeight - 0.5) * 2
      }
    }
    const onClick = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      const raycaster = new THREE.Raycaster()
      raycaster.setFromCamera(new THREE.Vector2(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1), camera)
      const hit = raycaster.intersectObjects(scene.children, false).find((entry) => entry.object.userData.landmark) 
      if (hit?.object.userData.landmark) setActiveLandmark(hit.object.userData.landmark as Landmark)
    }
    const onTouchStart = (event: TouchEvent) => { touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY } }
    const onTouchEnd = (event: TouchEvent) => {
      if (!touchStart) return
      const dx = event.changedTouches[0].clientX - touchStart.x
      const dy = event.changedTouches[0].clientY - touchStart.y
      player.x += dx * -0.025
      player.z += Math.abs(dy) > 16 ? dy * 0.035 : 0
      touchStart = null
    }
    const onScroll = () => { scrollDepth = Math.min(1, window.scrollY / Math.max(1, window.innerHeight * 5)) }

    const animate = (time: number) => {
      const delta = Math.min(0.04, (time - last) / 1000)
      last = time
      const direction = new THREE.Vector3()
      if (keys.has('w') || keys.has('arrowup')) direction.z -= 1
      if (keys.has('s') || keys.has('arrowdown')) direction.z += 1
      if (keys.has('a') || keys.has('arrowleft')) direction.x -= 1
      if (keys.has('d') || keys.has('arrowright')) direction.x += 1
      if (direction.lengthSq()) {
        direction.normalize()
        const sprint = keys.has('shift') ? 9 : 4.5
        player.x += direction.x * sprint * delta
        player.z += direction.z * sprint * delta
        player.x = THREE.MathUtils.clamp(player.x, -20, 20)
        player.z = THREE.MathUtils.clamp(player.z, -58, 10)
      }
      yaw += (pointer.x * 0.28 - yaw) * 0.025
      pitch += (-pointer.y * 0.1 - pitch) * 0.025
      targetCamera.set(player.x + Math.sin(yaw) * 0.4, player.y + 3.2, player.z + 10)
      camera.position.lerp(targetCamera, 0.08)
      camera.lookAt(player.x + Math.sin(yaw) * 2, 1.8 + pitch, player.z - 5)
      flame.scale.y = 1.35 + Math.sin(time * 0.008) * 0.16
      fireLight.intensity = 7 + Math.sin(time * 0.01) * 1.4
      emberPoints.rotation.y += delta * 0.08
      emberPoints.position.y = Math.sin(time * 0.0007) * 0.15
      atmosphericFog.density = 0.025 + scrollDepth * 0.01
      scene.rotation.y = scrollDepth * 0.018
      renderer.render(scene, camera)
      frame = requestAnimationFrame(animate)
    }

    resize()
    setWorldReady(true)
    window.addEventListener('resize', resize)
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onKey)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    canvas.addEventListener('click', onClick)
    canvas.addEventListener('touchstart', onTouchStart, { passive: true })
    canvas.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    frame = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKey)
      window.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('click', onClick)
      canvas.removeEventListener('touchstart', onTouchStart)
      canvas.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('scroll', onScroll)
      renderer.dispose()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose())
          else object.material.dispose()
        }
      })
    }
  }, [profile, projects])

  return (
    <section className="fantasy-world" aria-label="Interactive dark fantasy portfolio world">
      <canvas ref={canvasRef} className="fantasy-canvas" />
      <div className="fantasy-fog" aria-hidden="true" />
      <div className="fantasy-memory memory-archive" aria-hidden="true"><span>MEMORY 01 // ARCHIVE</span></div>
      <div className="fantasy-memory memory-forge" aria-hidden="true"><span>MEMORY 02 // FORGE</span></div>
      <div className="fantasy-memory memory-domain" aria-hidden="true"><span>MEMORY 03 // DOMAIN</span></div>
      <div className="fantasy-hud">
        <div className="fantasy-brand"><span>FIRELINK SHRINE</span><small>OF THE TARNISHED DEVELOPER</small></div>
        <div className="fantasy-controls"><span><kbd>WASD</kbd> MOVE</span><span><kbd>SHIFT</kbd> SPRINT</span><span><kbd>E</kbd> INTERACT</span><button type="button" onClick={() => setHelpOpen((open) => !open)} aria-label="Open controls"><Gamepad2 size={16} /></button></div>
        <div className="bonfire-status"><Flame size={15} /> BONFIRE ACTIVE</div>
      </div>
      <div className="fantasy-entry">
        <span className="eyebrow">IN A WORLD BUILT FROM IDEAS</span>
        <h1>ONE DEVELOPER<br /><strong>CHOSE TO BUILD.</strong></h1>
        <p>{profile.name} // {profile.role}</p>
        <div className="entry-actions"><button type="button" className="fantasy-button" onClick={() => setMenuOpen(true)}><BookOpen size={16} /> Enter Archive</button><a href="#status" className="fantasy-link">Quick portfolio <ArrowUpRight size={14} /></a></div>
      </div>
      <div className="fantasy-footer">SCROLL TO DESCEND <span>↓</span><button type="button" onClick={() => setMenuOpen(true)} aria-label="Open archive menu"><Menu size={17} /></button></div>
      {helpOpen && <div className="fantasy-help"><strong>CONTROLS</strong><span>WASD or arrow keys to walk</span><span>Move the mouse to look</span><span>Click a beacon or press E nearby</span><span>Touch and drag on mobile</span></div>}
      {menuOpen && <div className="fantasy-menu-overlay"><div className="fantasy-menu"><button className="fantasy-close" type="button" onClick={() => setMenuOpen(false)} aria-label="Close archive menu"><X size={18} /></button><span className="eyebrow">REST AT THE BONFIRE</span><h2>THE ARCHIVE</h2><a href="#status" onClick={() => setMenuOpen(false)}>About the Developer</a><a href="#tree" onClick={() => setMenuOpen(false)}>Ability Matrix</a><a href="#archive" onClick={() => setMenuOpen(false)}>Project Domains</a><a href={profile.links.github} target="_blank" rel="noreferrer">GitHub Sanctuary <ArrowUpRight size={14} /></a><a href={profile.links.linkedin} target="_blank" rel="noreferrer">Messenger Shrine <ArrowUpRight size={14} /></a></div></div>}
      {activeLandmark && <div className="landmark-panel"><button type="button" onClick={() => setActiveLandmark(null)} aria-label="Close landmark"><X size={18} /></button><span className="eyebrow">INTERACTION COMPLETE</span><h2>{activeLandmark.title}</h2><p>{activeLandmark.detail}</p>{activeLandmark.link && <a className="fantasy-button" href={activeLandmark.link} target="_blank" rel="noreferrer"><Shield size={16} /> Open domain <ArrowUpRight size={14} /></a>}</div>}
      {!worldReady && <div className="world-loading">AWAKENING THE ARCHIVE...</div>}
    </section>
  )
}
