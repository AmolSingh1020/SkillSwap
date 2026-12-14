export default function NeuralHero() {
  return (
    <div className="neural-scene" aria-label="A detailed brain surrounded by revolving rings and floating learning conversations">
      <div className="ss-simple-aura" aria-hidden="true" />
      <div className="ss-simple-brain" aria-hidden="true">
        <img src="/skillswap-brain.avif" alt="" decoding="async" fetchPriority="high" draggable="false" />
      </div>

      <div className="ss-simple-orbits" aria-hidden="true">
        <div className="ss-simple-orbit ss-simple-orbit--one" />
        <div className="ss-simple-orbit ss-simple-orbit--two" />
        <div className="ss-simple-orbit ss-simple-orbit--three" />
      </div>

      <div className="ss-chat-floats" aria-hidden="true">
        <div className="ss-chat-bubble ss-chat-bubble--left">
          <span className="ss-chat-avatar">?</span>
          <span><strong>Need help with Python?</strong><small>Can someone explain loops?</small></span>
        </div>
        <div className="ss-chat-bubble ss-chat-bubble--right">
          <span className="ss-chat-avatar ss-chat-avatar--mentor">✦</span>
          <span><strong>Absolutely!</strong><small>Let's solve it together.</small></span>
        </div>
        <div className="ss-chat-bubble ss-chat-bubble--lower">
          <span className="ss-chat-avatar">↗</span>
          <span><strong>That finally makes sense.</strong><small>Thanks for sharing your time!</small></span>
        </div>
      </div>
    </div>
  )
}
