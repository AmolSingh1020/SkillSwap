import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowDown, ArrowRight, ArrowUpRight, ArrowLeftRight, Sparkles, Menu, X, MoveUpRight } from 'lucide-react'
import NeuralHero from './NeuralHero'

const offers = [
  { initials: 'AK', name: 'Aarav K.', skill: 'Figma to functional UI', category: 'DESIGN', level: 'Intermediate', credits: '3', tone: 'silver' },
  { initials: 'SR', name: 'Sana R.', skill: 'The art of storytelling', category: 'CREATIVE', level: 'Beginner', credits: '2', tone: 'warm' },
  { initials: 'VM', name: 'Vihaan M.', skill: 'Python, without the panic', category: 'TECH', level: 'Beginner', credits: '4', tone: 'blue' },
]

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('Explore')
  const [toast, setToast] = useState(false)
  const jump = (id, label) => {
    setActive(label)
    setMenuOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }
  const showDemo = () => {
    setToast(true)
    window.setTimeout(() => setToast(false), 2600)
  }

  return <div className="site-shell">
    <div className="grain" />
    <header className="topbar">
      <a className="brand" href="#top" onClick={() => setActive('Explore')}><span className="brand-mark"><ArrowLeftRight size={17} strokeWidth={1.7} /></span> skill<span>swap</span><i>®</i></a>
      <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
        {['Explore', 'How it works', 'The exchange'].map((item, i) => <button key={item} className={active === item ? 'nav-link active' : 'nav-link'} onClick={() => jump(['explore','how','exchange'][i], item)}>{item}</button>)}
        <button className="mobile-cta" onClick={showDemo}>Enter SkillSwap <ArrowUpRight size={15}/></button>
      </nav>
      <button className="header-cta" onClick={showDemo}>Enter SkillSwap <ArrowUpRight size={15}/></button>
      <button className="menu-toggle" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
    </header>

    <main id="top">
      <section className="hero">
        <div className="hero-copy">
          <motion.div className="eyebrow" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7 }}><span className="eyebrow-line"/> A NEW CURRENCY FOR CURIOSITY</motion.div>
          <motion.h1 initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, delay: .12 }}>Knowledge grows<br/>when it's <em>shared.</em></motion.h1>
          <motion.p className="hero-description" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, delay: .28 }}>Trade what you know for what you want to learn. A community where every skill has value — and curiosity is the only entry fee.</motion.p>
          <motion.div className="hero-actions" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, delay: .4 }}>
            <button className="button-primary" onClick={() => jump('explore','Explore')}>Explore skills <ArrowUpRight size={16}/></button>
            <button className="button-quiet" onClick={() => jump('how','How it works')}>Discover how <ArrowDown size={15}/></button>
          </motion.div>
          <div className="hero-footnote"><span className="tiny-orbit">✳</span> NO MONEY. JUST KNOW-HOW. <span className="footnote-rule"/> BUILT ON GIVE & TAKE.</div>
        </div>
        <div className="hero-visual"><NeuralHero/><div className="orbit-label orbit-left">SHARE A LITTLE</div><div className="orbit-label orbit-right">LEARN A LOT</div></div>
        <div className="hero-index"><span>01</span><span className="index-line"/><span>03</span></div>
      </section>

      <section className="ticker" aria-label="Skill categories"><div className="ticker-track">{Array.from({length:2}).map((_,i)=><div className="ticker-set" key={i}>{['DESIGN','·','DEVELOPMENT','·','LANGUAGES','·','CREATIVITY','·','STRATEGY','·','MUSIC','·'].map((x,j)=><span className={x==='·'?'ticker-dot':''} key={j}>{x}</span>)}</div>)}</div></section>

      <section className="intro-section" id="how">
        <div className="section-kicker">01 — THE IDEA</div>
        <div className="intro-content"><h2>Your time is worth<br/><span>something.</span></h2><div className="intro-text"><p>What if learning didn't start with a price tag? SkillSwap turns time into a shared currency. Teach for an hour, earn credits. Spend those credits learning something entirely new.</p><div className="principle"><span className="principle-icon"><ArrowLeftRight size={18}/></span><span>One hour given.<br/><strong>One new possibility earned.</strong></span></div></div></div>
      </section>

      <section className="market-section" id="explore">
        <div className="market-heading"><div><div className="section-kicker">02 — THE MARKETPLACE</div><h2>Good at something?<br/><span>Pass it on.</span></h2></div><button className="text-link" onClick={showDemo}>Explore all skills <ArrowUpRight size={16}/></button></div>
        <div className="offer-grid">{offers.map((offer,i)=><motion.article className="offer-card" key={offer.skill} initial={{opacity:0,y:22}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.2}} transition={{duration:.55,delay:i*.1}} whileHover={{y:-6}}>
          <div className="offer-top"><span className="offer-category">{offer.category}</span><span className="offer-arrow"><MoveUpRight size={17}/></span></div>
          <div className="offer-avatar-row"><span className={'avatar '+offer.tone}>{offer.initials}</span><span className="offer-mentor">{offer.name}<small>COMMUNITY MENTOR</small></span></div>
          <h3>{offer.skill}</h3><div className="offer-bottom"><span>{offer.level}</span><span className="credit-price">{offer.credits} <small>CR</small></span></div>
        </motion.article>)}</div>
        <p className="market-note"><Sparkles size={14}/> A glimpse of what's possible. The full skill exchange is coming next.</p>
      </section>

      <section className="exchange-section" id="exchange">
        <div className="exchange-orb"><div className="orb-ring ring-one"/><div className="orb-ring ring-two"/><ArrowLeftRight size={35} strokeWidth={1}/></div>
        <div className="exchange-copy"><div className="section-kicker">03 — A BETTER KIND OF CURRENCY</div><h2>Give a skill.<br/><em>Get one back.</em></h2><p>No payments. No awkward favours. Just a fair exchange of time, talent, and the things we're all still learning.</p><button className="button-primary" onClick={showDemo}>Be part of the exchange <ArrowUpRight size={16}/></button></div>
        <div className="exchange-aside"><span className="aside-number">01 / 01</span><p>THE BEST THING<br/>YOU CAN SHARE<br/><strong>IS WHAT YOU KNOW.</strong></p><span className="aside-line"/></div>
      </section>
    </main>

    <footer className="footer"><div className="footer-top"><a className="brand" href="#top"><span className="brand-mark"><ArrowLeftRight size={17}/></span> skill<span>swap</span><i>®</i></a><span className="footer-thought">A little knowledge goes a long way.</span><button className="back-top" onClick={() => window.scrollTo({top:0,behavior:'smooth'})}>BACK TO TOP <ArrowUpRight size={14}/></button></div><div className="footer-bottom"><span>© 2026 SKILLSWAP. MADE TO BE SHARED.</span><span className="roll-number">BUILT BY <strong>ROLL NUMBER — TO BE ADDED</strong></span><span>PW IOI · PUNE</span></div></footer>
    <AnimatePresence>{toast && <motion.div className="toast" initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} exit={{opacity:0,y:14}}>The SkillSwap experience is taking shape. <Sparkles size={14}/></motion.div>}</AnimatePresence>
  </div>
}
export default App