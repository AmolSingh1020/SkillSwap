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
        <div className="skill-orbit skill-orbit--code"><i /></div>
        <div className="skill-orbit skill-orbit--language"><i /></div>
        <div className="skill-orbit skill-orbit--creative"><i /></div>

        <div className="skill-orbit-label skill-orbit-label--code">
          <span>01 / CODE & BUILD</span><strong>React · Python · JavaScript</strong>
        </div>
        <div className="skill-orbit-label skill-orbit-label--language">
          <span>02 / LANGUAGE EXCHANGE</span><strong>English · Hindi · Spanish</strong>
        </div>
        <div className="skill-orbit-label skill-orbit-label--creative">
          <span>03 / MUSIC & CREATE</span><strong>♪ Music · Design · Ideas</strong>
        </div>
        <div className="skill-orbit-note skill-orbit-note--one">const knowledge = shared;</div>
        <div className="skill-orbit-note skill-orbit-note--two">♪ ♫ ♩ &nbsp; keep creating</div>
        <div className="skill-orbit-note skill-orbit-note--three">Teach what you know. Learn what you love.</div>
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
