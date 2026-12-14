export default function NeuralHero() {
  return (
    <div className="neural-scene" aria-label="A brain at the centre with three revolving elliptical orbits">
      <div className="ss-simple-aura" aria-hidden="true" />
      <div className="ss-simple-brain" aria-hidden="true">
        <img src="/skillswap-brain.avif" alt="" decoding="async" fetchPriority="high" draggable="false" />
      </div>
      <div className="ss-simple-orbits" aria-hidden="true">
        <div className="ss-simple-orbit ss-simple-orbit--one" />
        <div className="ss-simple-orbit ss-simple-orbit--two" />
        <div className="ss-simple-orbit ss-simple-orbit--three" />
      </div>
    </div>
  )
}
