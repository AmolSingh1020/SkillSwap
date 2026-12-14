import { Canvas, useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

function Hemisphere({ side = 1 }) {
  const mesh = useRef()
  const geometry = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 96, 72)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
      const fold = Math.sin(y * 22 + Math.sin(z * 9) * 1.5) * 0.018
        + Math.sin(z * 25 + x * 5) * 0.012
        + Math.cos(x * 20 + y * 7) * 0.009
      const n = 1 + fold
      p.setXYZ(i, x * n, y * n, z * n)
    }
    g.computeVertexNormals()
    return g
  }, [])
  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.y = side * (0.12 + Math.sin(state.clock.elapsedTime * .28) * .045)
      mesh.current.rotation.z = Math.sin(state.clock.elapsedTime * .2) * .025
    }
  })
  return <mesh ref={mesh} geometry={geometry} position={[side * .79, 0, 0]} scale={[.78, 1.02, .7]}>
    <meshPhysicalMaterial color="#c8c9c9" metalness={.72} roughness={.27} clearcoat={1} clearcoatRoughness={.18} />
  </mesh>
}

function NeuralLinks() {
  const group = useRef()
  const links = useMemo(() => {
    const items = []
    for (let i = 0; i < 38; i++) {
      const y = -0.82 + (i / 37) * 1.64
      const z = Math.sin(i * 2.17) * .48
      const x1 = -.18 - Math.cos(i * 1.7) * .18
      const x2 = .18 + Math.sin(i * 1.31) * .18
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(x1, y, z),
        new THREE.Vector3(0, y + Math.sin(i) * .17, z + .1),
        new THREE.Vector3(x2, y + Math.cos(i * 1.8) * .08, z)
      )
      items.push(curve.getPoints(18))
    }
    return items
  }, [])
  useFrame((state) => {
    if (group.current) group.current.rotation.y = Math.sin(state.clock.elapsedTime * .22) * .08
  })
  return <group ref={group}>
    {links.map((points, i) => <line key={i}>
      <bufferGeometry><bufferAttribute attach="attributes-position" count={points.length} array={new Float32Array(points.flatMap(p => [p.x,p.y,p.z]))} itemSize={3} /></bufferGeometry>
      <lineBasicMaterial color={i % 4 === 0 ? '#f1f2f2' : '#92999d'} transparent opacity={i % 4 === 0 ? .78 : .3} />
    </line>)}
    {links.filter((_, i) => i % 4 === 0).map((points, i) => <mesh key={i} position={points[9]}>
      <sphereGeometry args={[.018, 12, 12]} />
      <meshBasicMaterial color="#ffffff" />
    </mesh>)}
  </group>
}

function Scene() {
  return <>
    <ambientLight intensity={1.05} />
    <pointLight position={[0, 3, 5]} intensity={65} color="#ffffff" />
    <pointLight position={[-4, -2, 2]} intensity={28} color="#8b9aa6" />
    <pointLight position={[4, 1, -3]} intensity={34} color="#d8dadd" />
    <Float speed={1.15} rotationIntensity={.08} floatIntensity={.18}>
      <group scale={1.03}>
        <Hemisphere side={-1} />
        <Hemisphere side={1} />
        <NeuralLinks />
      </group>
    </Float>
  </>
}

export default function NeuralHero() {
  return <div className="neural-stage" aria-label="Two sculptural neural hemispheres connected by fine silver pathways">
    <Canvas camera={{ position: [0, 0, 4.7], fov: 38 }} dpr={[1, 1.7]} gl={{ antialias: true, alpha: true }}>
      <Scene />
    </Canvas>
    <div className="stage-caption"><span className="live-dot" /> IDEAS IN MOTION <span>—</span> 01 / 01</div>
  </div>
}