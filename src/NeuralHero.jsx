// Keeps the SkillSwap orbit treatment authored in the latest homepage commits.
// The previous procedural brain canvas has been removed so it cannot conflict
// with the replacement brain visual being added to this project.

export default function NeuralHero() {
  return (
    <div className="neural-scene" aria-label="A luminous silver brain surrounded by animated SkillSwap knowledge orbits">
      <div className="ss-neural-aura" aria-hidden="true" />
      <div className="ss-neural-brain" aria-hidden="true">
        <img
          src="/skillswap-brain.avif"
          alt=""
          decoding="async"
          fetchPriority="high"
          draggable="false"
        />
      </div>

      <div className="skill-orbit-system" aria-hidden="true">
        <div className="skill-orbit skill-orbit--code">
          <span className="skill-orbit-copy skill-orbit-copy--top">CODE · REACT · PYTHON · JAVASCRIPT</span>
          <span className="skill-orbit-copy skill-orbit-copy--bottom">BUILD · SHARE · LEARN · REPEAT</span>
          <i />
        </div>
        <div className="skill-orbit skill-orbit--language">
          <span className="skill-orbit-copy skill-orbit-copy--top">LANGUAGES · ENGLISH · HINDI · SPANISH</span>
          <span className="skill-orbit-copy skill-orbit-copy--bottom">WORDS CONNECT PEOPLE · EXCHANGE IDEAS</span>
          <i />
        </div>
        <div className="skill-orbit skill-orbit--creative">
          <span className="skill-orbit-copy skill-orbit-copy--top">CREATE · MUSIC ♫ · DESIGN · IDEAS</span>
          <span className="skill-orbit-copy skill-orbit-copy--bottom">MAKE SOMETHING WORTH SHARING</span>
          <i />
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
