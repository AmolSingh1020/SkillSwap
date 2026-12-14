import { useRef } from 'react'
const brainImage = 'https://framerusercontent.com/images/kGRbiaJNcFMBFpQzv3ZH0Cv4E0.jpeg?height=4080&width=7280'
export default function NeuralHero() {
  const scene = useRef(null)
  const handlePointerMove = (event) => {
    if (!scene.current || event.pointerType === 'touch') return
    const rect = scene.current.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    scene.current.style.setProperty('--pointer-x', String(x * 9) + 'deg')
    scene.current.style.setProperty('--pointer-y', String(y * -7) + 'deg')
  }
  const resetPointer = () => {
    if (!scene.current) return
    scene.current.style.setProperty('--pointer-x', '0deg')
    scene.current.style.setProperty('--pointer-y', '0deg')
  }
  return <div className="neural-scene" ref={scene} onPointerMove={handlePointerMove} onPointerLeave={resetPointer} aria-label="A floating silver brain surrounded by orbiting rings of code">
    <div className="scene-aura" />
    <div className="orbit orbit-back"><span className="orbit-glint" /></div>
    <div className="orbit orbit-middle">
      <span className="code-fragment code-a">const knowledge = shared</span>
      <span className="code-fragment code-b">useState( curiosity )</span>
      <span className="orbit-glint" />
    </div>
    <div className="orbit orbit-front">
      <span className="code-fragment code-c">async / await</span>
      <span className="code-fragment code-d">return &lt;possibility /&gt;</span>\n      <span className="code-fragment code-g">0101 · CREATE · 1010</span>
      <span className="orbit-glint" />
    </div>
    <div className="orbit orbit-outer">
      <span className="code-fragment code-e">if (learn) {'{'} grow++ {'}'}</span>
      <span className="code-fragment code-f">npm run create</span>\n      <span className="code-fragment code-h">ज्ञान · KNOWLEDGE · साझा</span>
    </div>
    <div className="brain-float"><img src={brainImage} alt="Reflective silver anatomical brain" draggable="false" /></div>
    <div className="scene-caption"><span className="scene-live-dot" /> IDEAS IN MOTION <span>01 — 03</span></div>
  </div>
}