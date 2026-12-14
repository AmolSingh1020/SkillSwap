import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowDown, ArrowLeftRight, ArrowUpRight, ArrowRight, Menu, X, Sparkles, Clock3, CircleArrowUpRight } from 'lucide-react'

const offers = [
  { initials: 'AK', name: 'Aarav K.', skill: 'Figma to functional UI', category: 'DESIGN', level: 'Intermediate', credits: '3', color: 'stone' },
  { initials: 'SR', name: 'Sana R.', skill: 'The art of storytelling', category: 'CREATIVE', level: 'Beginner', credits: '2', color: 'sand' },
  { initials: 'VM', name: 'Vihaan M.', skill: 'Python, without the panic', category: 'TECH', level: 'Beginner', credits: '4', color: 'blue' },
]
const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState(false)
  const notify = () => { setToast(true); window.setTimeout(() => setToast(false), 2400) }
  const nav = (id) => { setMenuOpen(false); jump(id) }

  return <div className="site-shell">
    <header className="topbar">
      <a className="brand" href="#top"><span className="brand-mark"><ArrowLeftRight size={16}/></span><span>skill<span className="brand-light">swap</span></span><sup>®</sup></a>
      <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
        <button onClick={() => nav('explore')}>Explore skills</button>
        <button onClick={() => nav('how')}>How it works</button>
        <button onClick={() => nav('exchange')}>Our idea</button>
        <button className="mobile-cta" onClick={notify}>Get started <ArrowUpRight size={15}/></button>
      </nav>
      <button className="header-cta" onClick={notify}>Get started <ArrowUpRight size={15}/></button>
      <button className="menu-toggle" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
    </header>

    <main id="top">
      <section className="hero">
        <div className="hero-art">
          <img src="https://framerusercontent.com/images/kGRbiaJNcFMBFpQzv3ZH0Cv4E0.jpeg?height=4080&width=7280" alt="Sculptural silver brain with intricate reflective folds against a charcoal background"/>
          <div className="art-topline"><span>THE CURRENCY OF CURIOSITY</span><span>EST. 2026</span></div>
          <div className="art-bottomline"><span className="art-dot"/> IDEAS IN CIRCULATION <span className="art-count">01 — 03</span></div>
        </div>
        <div className="hero-side">
          <div className="hero-intro">
            <div className="eyebrow"><span/> A COMMUNITY BUILT ON SHARING</div>
            <h1>Knowledge grows when it's <em>shared.</em></h1>
            <p>Trade what you know for what you want to learn. Every skill has value. Every hour opens a new possibility.</p>
            <div className="hero-actions">
              <button className="button-primary" onClick={() => nav('explore')}>Explore skills <ArrowUpRight size={16}/></button>
              <button className="button-quiet" onClick={() => nav('how')}>How it works <ArrowDown size={14}/></button>
            </div>
          </div>
          <div className="hero-note">
            <div className="note-mark"><ArrowLeftRight size={19}/></div>
            <div><span>THE SKILLSWAP PRINCIPLE</span><strong>Give an hour. Gain a skill.</strong><small>No money. Just know-how.</small></div>
            <span className="note-index">01 / 01</span>
          </div>
        </div>
      </section>

      <section className="ticker"><div className="ticker-track">{Array.from({length:2}).map((_,i)=><div className="ticker-set" key={i}>{['DESIGN','DEVELOPMENT','LANGUAGES','CREATIVITY','STRATEGY','MUSIC','COMMUNICATION'].map((x,j)=><span key={j}>{x}<i>✳</i></span>)}</div>)}</div></section>

      <section className="intro-section" id="how">
        <div className="section-kicker">01 <span>—</span> THE IDEA</div>
        <div className="intro-content"><h2>Your time is<br/>worth <em>something.</em></h2><div className="intro-text"><p>What if learning didn't start with a price tag? SkillSwap turns time into a shared currency. Teach for an hour, earn credits. Spend those credits learning something entirely new.</p><div className="principle"><span className="principle-icon"><Clock3 size={18}/></span><span>One hour given.<br/><strong>One new possibility earned.</strong></span></div></div></div>
      </section>

      <section className="market-section" id="explore">
        <div className="section-kicker">02 <span>—</span> THE MARKETPLACE</div>
        <div className="market-heading"><div><h2>Something to teach.<br/><em>Something to learn.</em></h2><p>A few things your community knows a thing or two about.</p></div><button className="text-link" onClick={notify}>Explore all skills <ArrowUpRight size={16}/></button></div>
        <div className="offer-grid">{offers.map((offer,i)=><motion.article className="offer-card" key={offer.skill} initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.2}} transition={{duration:.5,delay:i*.09}} whileHover={{y:-5}}>
          <div className="offer-top"><span className="offer-category">{offer.category}</span><ArrowUpRight size={17}/></div>
          <div className="offer-avatar-row"><span className={'avatar '+offer.color}>{offer.initials}</span><span className="offer-mentor">{offer.name}<small>COMMUNITY MENTOR</small></span></div>
          <h3>{offer.skill}</h3><div className="offer-bottom"><span>{offer.level}</span><span className="credit-price">{offer.credits} <small>CR</small></span></div>
        </motion.article>)}</div>
        <div className="market-foot"><span><Sparkles size={14}/> A preview of the skills waiting to be shared.</span><button onClick={notify}>See the full marketplace <ArrowRight size={15}/></button></div>
      </section>

      <section className="exchange-section" id="exchange">
        <div className="exchange-visual"><div className="chrome-shape shape-a"/><div className="chrome-shape shape-b"/><div className="exchange-symbol"><ArrowLeftRight size={34}/></div><span>GIVE ↔ GAIN</span></div>
        <div className="exchange-copy"><div className="section-kicker">03 <span>—</span> A BETTER KIND OF CURRENCY</div><h2>Give a skill.<br/><em>Get one back.</em></h2><p>No payments. No awkward favours. Just a fair exchange of time, talent, and the things we're all still learning.</p><button className="button-primary" onClick={notify}>Be part of the exchange <ArrowUpRight size={16}/></button></div>
      </section>
    </main>

    <footer className="footer"><div className="footer-top"><a className="brand" href="#top"><span className="brand-mark"><ArrowLeftRight size={16}/></span><span>skill<span className="brand-light">swap</span></span><sup>®</sup></a><span className="footer-thought">A little knowledge goes a long way.</span><button className="back-top" onClick={() => window.scrollTo({top:0,behavior:'smooth'})}>BACK TO TOP <ArrowUpRight size={14}/></button></div><div className="footer-bottom"><span>© 2026 SKILLSWAP. MADE TO BE SHARED.</span><span className="roll-number">BUILT BY <strong>ROLL NUMBER — TO BE ADDED</strong></span><span>PW IOI · PUNE</span></div></footer>
    <AnimatePresence>{toast && <motion.div className="toast" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:12}}>The SkillSwap experience is taking shape. <Sparkles size={14}/></motion.div>}</AnimatePresence>
  </div>
}
