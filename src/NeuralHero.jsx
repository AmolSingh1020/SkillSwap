import { useEffect, useRef } from 'react'

// The hero is drawn from geometry at runtime. No image assets or copied screenshots.
function foldAmount(x, y, z, phase) {
  const longitude = Math.atan2(z, x)
  const latitude = Math.asin(Math.max(-1, Math.min(1, y)))
  return 1
    + 0.022 * Math.sin(14 * longitude + 2.8 * Math.sin(6 * latitude + phase)) * Math.cos(10 * latitude)
    + 0.016 * Math.sin(22 * latitude - 2.1 * Math.sin(8 * longitude - phase))
    + 0.009 * Math.cos(29 * longitude - 5 * latitude + phase) * Math.cos(17 * latitude)
}

function surfacePoint(THREE, u, v, phase, lift = 0) {
  const x = Math.cos(v) * Math.cos(u)
  const y = Math.sin(v)
  const z = Math.cos(v) * Math.sin(u)
  const radius = foldAmount(x, y, z, phase) + lift
  return new THREE.Vector3(x * radius * 0.67, y * radius * 0.86, z * radius * 0.68)
}

function addHemisphere(THREE, parent, side) {
  const phase = side * 0.8
  const hemisphere = new THREE.Group()
  hemisphere.position.x = side * 0.69
  hemisphere.rotation.y = side * -0.045
  hemisphere.rotation.z = side * 0.018

  const geometry = new THREE.SphereGeometry(1, 144, 112)
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i)
    const y = position.getY(i)
    const z = position.getZ(i)
    const radius = foldAmount(x, y, z, phase)
    position.setXYZ(i, x * radius * 0.67, y * radius * 0.86, z * radius * 0.68)
  }
  position.needsUpdate = true
  geometry.computeVertexNormals()

  const material = new THREE.MeshPhysicalMaterial({
    color: 0xbcc5c1,
    metalness: 0.66,
    roughness: 0.3,
    clearcoat: 0.9,
    clearcoatRoughness: 0.22,
    flatShading: false,
  })
  const body = new THREE.Mesh(geometry, material)
  hemisphere.add(body)

  // Curved grooves sit directly on the sculpted surface and create the folded cortex.
  for (let row = 0; row < 23; row += 1) {
    const points = []
    const phaseOffset = row * 0.61 + phase
    for (let step = 0; step <= 68; step += 1) {
      const t = step / 68
      const u = side < 0 ? 0.08 + t * 2.92 : Math.PI - 0.08 - t * 2.92
      const v = -0.98 + row * 0.087
        + 0.16 * Math.sin(t * 10.5 + phaseOffset)
        + 0.055 * Math.sin(t * 22 + phaseOffset * 1.7)
      points.push(surfacePoint(THREE, u, v, phase, 0.006))
    }
    const curve = new THREE.CatmullRomCurve3(points)
    const grooveGeometry = new THREE.TubeGeometry(curve, 72, row % 4 === 0 ? 0.006 : 0.0038, 5, false)
    const grooveMaterial = new THREE.MeshStandardMaterial({
      color: row % 4 === 0 ? 0xe2e8e5 : 0x65716b,
      metalness: 0.35,
      roughness: 0.43,
      transparent: true,
      opacity: row % 4 === 0 ? 0.42 : 0.58,
    })
    hemisphere.add(new THREE.Mesh(grooveGeometry, grooveMaterial))
  }

  // A few short secondary folds make the surface read as organic rather than striped.
  for (let line = 0; line < 12; line += 1) {
    const points = []
    const uStart = (side < 0 ? 0.22 : Math.PI - 0.22) + line * 0.19 * (side < 0 ? 1 : -1)
    for (let step = 0; step <= 34; step += 1) {
      const t = step / 34
      const u = uStart + (side < 0 ? 1 : -1) * (0.32 + 0.18 * Math.sin(line)) * t
      const v = -0.58 + line * 0.095 + 0.10 * Math.sin(t * 8 + line)
      points.push(surfacePoint(THREE, u, v, phase, 0.008))
    }
    const curve = new THREE.CatmullRomCurve3(points)
    hemisphere.add(new THREE.Mesh(
      new THREE.TubeGeometry(curve, 38, 0.004, 4, false),
      new THREE.MeshStandardMaterial({ color: 0xe4e9e6, metalness: 0.32, roughness: 0.36, transparent: true, opacity: 0.3 }),
    ))
  }

  parent.add(hemisphere)
  return hemisphere
}

function createScene(THREE, canvas) {
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40)
  camera.position.set(0, 0.05, 5.25)

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.18

  scene.add(new THREE.AmbientLight(0xdfe7e3, 1.35))
  const keyLight = new THREE.DirectionalLight(0xffffff, 3.1)
  keyLight.position.set(-2.8, 2.8, 4.5)
  scene.add(keyLight)
  const rimLight = new THREE.DirectionalLight(0xb8c9c3, 2.2)
  rimLight.position.set(3.6, 0.8, -2.2)
  scene.add(rimLight)
  const lowerLight = new THREE.PointLight(0xf0f4f1, 1.2, 8)
  lowerLight.position.set(0, -2.2, 2.7)
  scene.add(lowerLight)

  const brain = new THREE.Group()
  scene.add(brain)
  addHemisphere(THREE, brain, -1)
  addHemisphere(THREE, brain, 1)

  // Delicate neural filaments meet across the midline, with travelling light points.
  const filaments = []
  const dots = []
  for (let index = 0; index < 18; index += 1) {
    const y = -0.72 + index * 0.085
    const z = 0.48 + 0.13 * Math.cos(index * 0.57)
    const points = [
      new THREE.Vector3(-0.045, y, z),
      new THREE.Vector3(-0.075, y + 0.12 * Math.sin(index), z + 0.12),
      new THREE.Vector3(0.075, y + 0.1 * Math.cos(index * 0.7), z + 0.15),
      new THREE.Vector3(0.045, y + 0.018, z),
    ]
    const curve = new THREE.CatmullRomCurve3(points)
    const thread = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 44, 0.0038, 5, false),
      new THREE.MeshBasicMaterial({ color: 0xe6eee9, transparent: true, opacity: 0.54 }),
    )
    brain.add(thread)
    filaments.push(curve)

    if (index % 2 === 0) {
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.018, 12, 10),
        new THREE.MeshBasicMaterial({ color: 0xf5fbf7 }),
      )
      brain.add(dot)
      dots.push({ mesh: dot, curve, offset: index / 18, speed: 0.07 + (index % 5) * 0.012 })
    }
  }

  // A narrow dark fissure separates the paired hemispheres.
  const fissurePoints = []
  for (let index = 0; index <= 24; index += 1) {
    const t = index / 24
    fissurePoints.push(new THREE.Vector3(0, -0.79 + t * 1.58, 0.67 + 0.025 * Math.sin(t * Math.PI)))
  }
  const fissure = new THREE.CatmullRomCurve3(fissurePoints)
  brain.add(new THREE.Mesh(
    new THREE.TubeGeometry(fissure, 48, 0.008, 5, false),
    new THREE.MeshStandardMaterial({ color: 0x48514d, roughness: 0.8, metalness: 0.15, transparent: true, opacity: 0.7 }),
  ))

  // Thin orbit paths echo the exchange between two minds without framing the brain in a box.
  const orbitMaterial = new THREE.MeshBasicMaterial({ color: 0xbfcac4, transparent: true, opacity: 0.2 })
  const orbitA = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.003, 5, 220), orbitMaterial)
  orbitA.rotation.set(1.04, 0.12, -0.34)
  orbitA.scale.set(1.02, 0.78, 1)
  brain.add(orbitA)
  const orbitB = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.0025, 5, 220), orbitMaterial.clone())
  orbitB.material.opacity = 0.13
  orbitB.rotation.set(0.42, -0.4, 0.82)
  orbitB.scale.set(0.92, 0.7, 1)
  brain.add(orbitB)

  // Sparse metallic dust catches the key light.
  const dust = new THREE.Group()
  const dustMaterial = new THREE.MeshBasicMaterial({ color: 0xdce5e0, transparent: true, opacity: 0.52 })
  for (let index = 0; index < 50; index += 1) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.008 + (index % 4) * 0.002, 7, 6), dustMaterial)
    const angle = index * 2.399
    const radius = 1.65 + (index % 7) * 0.095
    dot.position.set(Math.cos(angle) * radius, Math.sin(angle * 1.41) * 1.05, Math.sin(angle) * 0.72 - 0.12)
    dust.add(dot)
  }
  brain.add(dust)

  let frame = 0
  let width = 1
  let height = 1
  let pointerX = 0
  let pointerY = 0
  let targetX = 0
  let targetY = 0
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  const resize = () => {
    const rect = canvas.parentElement?.getBoundingClientRect()
    if (!rect?.width || !rect?.height) return
    width = rect.width
    height = rect.height
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.position.z = width < 620 ? 6.0 : 5.25
    camera.updateProjectionMatrix()
  }

  const onPointerMove = event => {
    const rect = canvas.getBoundingClientRect()
    targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.5
    targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.28
  }
  const onPointerLeave = () => { targetX = 0; targetY = 0 }
  canvas.parentElement?.addEventListener('pointermove', onPointerMove, { passive: true })
  canvas.parentElement?.addEventListener('pointerleave', onPointerLeave)
  const observer = new ResizeObserver(resize)
  if (canvas.parentElement) observer.observe(canvas.parentElement)
  resize()

  const clock = new THREE.Clock()
  const render = () => {
    frame = window.requestAnimationFrame(render)
    const elapsed = clock.getElapsedTime()
    if (!reducedMotion) {
      pointerX += (targetX - pointerX) * 0.035
      pointerY += (targetY - pointerY) * 0.035
      brain.rotation.y = pointerX + Math.sin(elapsed * 0.22) * 0.045
      brain.rotation.x = pointerY + Math.sin(elapsed * 0.3) * 0.025
      brain.position.y = Math.sin(elapsed * 0.55) * 0.035
      orbitA.rotation.z += 0.0007
      orbitB.rotation.z -= 0.00045
    }
    for (const dot of dots) {
      const progress = (elapsed * dot.speed + dot.offset) % 1
      dot.mesh.position.copy(dot.curve.getPointAt(progress))
      dot.mesh.material.opacity = 0.5 + 0.5 * Math.sin(progress * Math.PI)
    }
    renderer.render(scene, camera)
  }
  render()

  return () => {
    window.cancelAnimationFrame(frame)
    observer.disconnect()
    canvas.parentElement?.removeEventListener('pointermove', onPointerMove)
    canvas.parentElement?.removeEventListener('pointerleave', onPointerLeave)
    scene.traverse(object => {
      object.geometry?.dispose?.()
      if (Array.isArray(object.material)) object.material.forEach(material => material.dispose())
      else object.material?.dispose?.()
    })
    renderer.dispose()
  }
}

export default function NeuralHero() {
  const canvasRef = useRef(null)

  useEffect(() => {
    let dispose = null
    let cancelled = false
    import('three').then(THREE => {
      if (cancelled || !canvasRef.current) return
      try {
        dispose = createScene(THREE, canvasRef.current)
      } catch {
        // Keep the sculptural CSS lighting fallback when WebGL is unavailable.
      }
    }).catch(() => {
      // The hero still has its radial background if the graphics module cannot load.
    })
    return () => {
      cancelled = true
      dispose?.()
    }
  }, [])

  return (
    <div className="neural-scene" aria-label="Two sculpted silver brain hemispheres connected by fine neural filaments">
      <canvas ref={canvasRef} className="neural-canvas" aria-hidden="true" />
      <div className="scene-caption">
        <span className="scene-live-dot" />
        KNOWLEDGE IN MOTION
        <span>01 — 02</span>
      </div>
    </div>
  )
}
