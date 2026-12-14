import { useEffect, useRef } from 'react'

// The hero is drawn from geometry at runtime. No image assets or copied screenshots.
// Small deterministic 3D value-noise field. The cortex is displaced as one
// continuous surface; no pasted image, separate blobs, or decorative tube pile.
const fract = value => value - Math.floor(value)
const mix = (a,b,t) => a + (b-a)*t
const smooth = value => value*value*(3-2*value)

function hash3(x,y,z) {
  return fract(Math.sin(x*127.1 + y*311.7 + z*74.7) * 43758.5453123)
}

function noise3(x,y,z) {
  const ix=Math.floor(x), iy=Math.floor(y), iz=Math.floor(z)
  const fx=smooth(fract(x)), fy=smooth(fract(y)), fz=smooth(fract(z))
  const a=mix(hash3(ix,iy,iz),hash3(ix+1,iy,iz),fx)
  const b=mix(hash3(ix,iy+1,iz),hash3(ix+1,iy+1,iz),fx)
  const c=mix(hash3(ix,iy,iz+1),hash3(ix+1,iy,iz+1),fx)
  const d=mix(hash3(ix,iy+1,iz+1),hash3(ix+1,iy+1,iz+1),fx)
  return mix(mix(a,b,fy),mix(c,d,fy),fz)
}

function fbm3(x,y,z) {
  let value=0
  let amplitude=0.5
  let total=0
  for(let octave=0;octave<4;octave+=1) {
    value += noise3(x,y,z)*amplitude
    total += amplitude
    x=x*2.03+17.1
    y=y*2.03-9.2
    z=z*2.03+4.7
    amplitude*=0.5
  }
  return value/total
}

const SULCI = [
  [[0.13,0.76],[0.25,0.59],[0.32,0.37],[0.29,0.15],[0.38,-0.05],[0.51,-0.23],[0.61,-0.44]],
  [[0.10,0.12],[0.24,0.09],[0.39,0.01],[0.53,-0.12],[0.69,-0.25]],
  [[0.17,-0.36],[0.31,-0.45],[0.47,-0.54],[0.61,-0.52],[0.72,-0.43]],
  [[0.37,0.73],[0.48,0.55],[0.53,0.36],[0.49,0.19],[0.58,0.02],[0.72,-0.12]],
]

function sulcusDistance(x,y) {
  const ax=Math.abs(x)
  let nearest=10
  for(const path of SULCI) {
    for(let index=0;index<path.length-1;index+=1) {
      const [x1,y1]=path[index]
      const [x2,y2]=path[index+1]
      const dx=x2-x1, dy=y2-y1
      const length=dx*dx+dy*dy || 1
      const t=Math.max(0,Math.min(1,((ax-x1)*dx+(y-y1)*dy)/length))
      const px=x1+t*dx, py=y1+t*dy
      const distance=Math.hypot(ax-px,y-py)
      if(distance<nearest) nearest=distance
    }
  }
  return nearest
}

function brainVertex(x0,y0,z0) {
  const longitude=Math.atan2(z0,x0)
  const latitude=Math.asin(Math.max(-1,Math.min(1,y0)))
  const side=x0<0?-1:1

  // Human cerebrum proportions: wide at the parietal crown, fuller at the
  // rear, gently tapered toward the frontal poles and lower temporal lobes.
  const crown=1+0.075*Math.exp(-(((y0-0.25)/0.43)**2))
  const frontalTaper=1-0.11*Math.max(0,z0)*Math.max(0,0.3-y0)
  const temporalTaper=1-0.13*Math.max(0,-y0-0.05)
  const occipitalFullness=1+0.045*Math.max(0,-z0)

  let x=x0*1.08*crown*temporalTaper
  let y=y0*0.84
  let z=z0*0.76*frontalTaper*occipitalFullness

  // Warped multi-scale folds imitate gyri and sulci as surface relief, not
  // evenly spaced rings. The two sides are subtly different, as real brains are.
  const warp=fbm3(x*3.8+side*2.1,y*4.1-1.7,z*4.0+0.8)
  const nx=x*5.2+warp*1.45+side*0.7
  const ny=y*6.1-warp*1.1
  const nz=z*5.4+warp*1.3
  const broad=fbm3(nx*0.72,ny*0.72,nz*0.72)
  const middle=fbm3(nx*1.45+4.2,ny*1.45-2.3,nz*1.45+1.1)
  const fine=noise3(nx*2.2+8.1,ny*2.2+3.7,nz*2.2-5.4)
  const ridge=1-Math.abs(2*noise3(nx*1.1+2.4,ny*1.1-4.8,nz*1.1+6.2)-1)

  const front=Math.max(0,Math.min(1,(z0+0.05)/0.72))
  const mainSulcus=sulcusDistance(x0,y0)
  const sulcus=Math.exp(-(mainSulcus*mainSulcus)/0.00072)*front
  const fineSulci=Math.pow(Math.max(0,1-Math.abs(2*middle-1)),5)*front

  let relief=(broad-0.5)*0.075+(ridge-0.48)*0.092+(middle-0.5)*0.027+(fine-0.5)*0.012
  relief-=0.066*sulcus
  relief-=0.018*fineSulci
  const radius=1+relief

  // A deep interhemispheric fissure, recessed into the same continuous shell.
  const cleft=Math.exp(-((x/0.058)**2))*front
  z-=0.145*cleft
  x*=1-0.035*cleft

  const shade=Math.max(0.33,Math.min(0.98,
    0.56+ridge*0.26+broad*0.13+middle*0.055-0.24*sulcus-0.08*fineSulci
  ))
  return {x:x*radius,y:y*radius,z:z*radius,shade}
}

function addBrainSurface(THREE,parent) {
  const geometry=new THREE.SphereGeometry(1,256,192)
  const positions=geometry.attributes.position
  const colors=[]
  const base=new THREE.Color(0xffffff)
  const shadeColor=new THREE.Color()

  for(let index=0;index<positions.count;index+=1) {
    const point=brainVertex(positions.getX(index),positions.getY(index),positions.getZ(index))
    positions.setXYZ(index,point.x,point.y,point.z)
    shadeColor.copy(base).multiplyScalar(point.shade)
    colors.push(shadeColor.r,shadeColor.g,shadeColor.b)
  }

  positions.needsUpdate=true
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()

  const material=new THREE.MeshPhysicalMaterial({
    color:0xffffff,
    vertexColors:true,
    metalness:0.32,
    roughness:0.43,
    clearcoat:0.72,
    clearcoatRoughness:0.3,
    sheen:0.18,
    sheenColor:0xbac8c0,
  })
  parent.add(new THREE.Mesh(geometry,material))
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
  addBrainSurface(THREE, brain)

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
  for (let index = 0; index <= 32; index += 1) {
    const t = index / 32
    const y = -0.81 + t * 1.62
    fissurePoints.push(new THREE.Vector3(0, y, 0.66 - 0.095 * (1 - (y / 0.81) ** 2)))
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
    <div className="neural-scene" aria-label="An animated brain surrounded by orbiting SkillSwap themes: code, languages, creativity and music">
      <canvas ref={canvasRef} className="neural-canvas" aria-hidden="true" />

      <div className="skill-orbit-system" aria-hidden="true">
        <div className="skill-orbit skill-orbit--code"><i /></div>
        <div className="skill-orbit skill-orbit--language"><i /></div>
        <div className="skill-orbit skill-orbit--creative"><i /></div>

        <div className="skill-orbit-label skill-orbit-label--code">
          <span>01 / BUILD</span><strong>React · Python · JS</strong>
        </div>
        <div className="skill-orbit-label skill-orbit-label--language">
          <span>02 / COMMUNICATE</span><strong>English · Languages</strong>
        </div>
        <div className="skill-orbit-label skill-orbit-label--creative">
          <span>03 / CREATE</span><strong>Music · Design · Ideas</strong>
        </div>
        <div className="skill-orbit-note skill-orbit-note--one">const knowledge = shared;</div>
        <div className="skill-orbit-note skill-orbit-note--two">♪ ♫ ♩ &nbsp; keep creating</div>
        <div className="skill-orbit-categories">
          <span>DESIGN</span><b>·</b><span>DEVELOPMENT</span><b>·</b><span>LANGUAGES</span><b>·</b><span>CREATIVE</span><b>·</b><span>BUSINESS</span><b>·</b><span>MUSIC</span><b>·</b><span>ACADEMICS</span>
        </div>
      </div>

      <div className="scene-caption">
        <span className="scene-live-dot" />
        KNOWLEDGE IN MOTION
        <span>01 — 02</span>
      </div>
    </div>
  )
}
