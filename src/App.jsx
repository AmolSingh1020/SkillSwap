import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeftRight, ArrowUpRight, ArrowRight, ArrowDown, Menu, X, Sparkles,
  BookOpen, Clock3, Wallet, CalendarDays, History, LogOut, Search,
  SlidersHorizontal, Star, Plus, CheckCircle2, AlertCircle, BrainCircuit,
  Send, Coins, ChevronDown, GraduationCap, Download, RotateCcw,
} from 'lucide-react'
import NeuralHero from './NeuralHero'
import { supabase } from './lib/supabaseClient'

const PUBLIC_NAV = [
  { id: 'home', label: 'Home' },
  { id: 'marketplace', label: 'Marketplace', icon: BookOpen },
  { id: 'mentor', label: 'Mentor Desk', icon: GraduationCap },
  { id: 'credits', label: 'My credits', icon: Wallet },
  { id: 'sessions', label: 'Sessions', icon: CalendarDays },
  { id: 'history', label: 'Credit history', icon: History },
  { id: 'how', label: 'How it works' },
  { id: 'about', label: 'Our idea' },
]
const CATEGORIES = ['Design', 'Development', 'Languages', 'Creative', 'Business', 'Music', 'Academics', 'Other']
const LEVELS = ['Beginner', 'Intermediate', 'Advanced']
const initials = (name = 'SkillSwap Member') => name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase()).join('') || 'SS'
const formatDate = value => new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const errorMessage = error => error?.message || 'Something went wrong. Please try again.'
const isConfirmationPending = message => /confirm your email|confirmation link/i.test(message)

function AuthDialog({ onClose, onSuccess }) {
  const [mode, setMode] = useState('signup')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('')
    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: name.trim() },
            emailRedirectTo: window.location.origin,
          },
        })
        if (signUpError) throw signUpError
        if (data.session) onSuccess(data.session)
        else setMessage('Account created. Confirm your email to unlock your 10 welcome credits, then sign in.')
      } else {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (signInError) throw signInError
        onSuccess(data.session)
      }
    } catch (err) {
      const text = errorMessage(err)
      setError(text.toLowerCase().includes('email not confirmed')
        ? 'Please confirm your email first. Check your inbox or resend the confirmation link below.'
        : text)
    } finally { setBusy(false) }
  }

  async function resendConfirmation() {
    if (!email.trim()) { setError('Enter your email address first.'); return }
    setBusy(true); setError('')
    try {
      const { error: resendError } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
        options: { emailRedirectTo: window.location.origin },
      })
      if (resendError) throw resendError
      setMessage('A new confirmation link has been sent. Check your inbox and spam folder.')
    } catch (err) { setError(errorMessage(err)) }
    finally { setBusy(false) }
  }

  return <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <motion.div className="auth-dialog" initial={{ opacity: 0, y: 18, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 18, scale: .98 }}>
      <button className="modal-close" onClick={onClose} aria-label="Close"><X size={18}/></button>
      <div className="auth-mark"><ArrowLeftRight size={21}/></div>
      <div className="eyebrow"><span/> YOUR NEXT SKILL IS WAITING</div>
      <h2>{mode === 'signup' ? 'Make room to grow.' : 'Welcome back.'}</h2>
      <p className="auth-intro">{mode === 'signup' ? 'Create your SkillSwap account. Your first 10 credits are on us.' : 'Pick up where you left off.'}</p>
      <div className="auth-tabs"><button className={mode === 'signup' ? 'selected' : ''} onClick={() => { setMode('signup'); setError(''); setMessage('') }}>Create account</button><button className={mode === 'login' ? 'selected' : ''} onClick={() => { setMode('login'); setError(''); setMessage('') }}>Sign in</button></div>
      <form onSubmit={submit} className="auth-form">
        {mode === 'signup' && <label>Your name<input value={name} onChange={event => setName(event.target.value)} placeholder="How should we call you?" required minLength={2}/></label>}
        <label>Email address<input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" required autoComplete="email"/></label>
        <label>Password<input type="password" value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 8 characters" required minLength={8} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}/></label>
        {error && <div className="form-alert error"><AlertCircle size={15}/>{error}</div>}
        {message && <div className="form-alert success"><CheckCircle2 size={15}/>{message}</div>}
        {(isConfirmationPending(message) || error.toLowerCase().includes('resend the confirmation link below')) && <button type="button" className="auth-resend" disabled={busy} onClick={resendConfirmation}>Resend confirmation email <ArrowUpRight size={14}/></button>}
        <button className="button-primary auth-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create my account' : 'Sign in'} <ArrowUpRight size={16}/></button>
      </form>
      <div className="auth-footnote"><span className="lock-icon">⌑</span> Your account and credits are private to you.</div>
    </motion.div>
  </div>
}

function OfferCard({ offer, onBook }) {
  const mentor = offer.profiles?.display_name || 'Community mentor'
  const freeSlots = offer.available_slots || []
  return <motion.article className="offer-card" initial={{opacity:0,y:14}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.14}} transition={{duration:.48}} whileHover={{y:-5}}>
    <div className="offer-top"><span className="offer-category">{offer.category}</span><span className="offer-level">{offer.level}</span></div>
    <span className="offer-subject">{offer.subject || offer.category}</span>
    <div className="offer-mentor-row">
      <span className="offer-avatar">{initials(mentor)}</span>
      <span className="offer-mentor">{mentor}<small>PEER MENTOR</small></span>
      <span className="offer-rating"><Star size={12} fill="currentColor"/> {Number(offer.average_rating||0).toFixed(1)} <small>({offer.rating_count||0})</small></span>
    </div>
    <h3>{offer.title}</h3>
    <p className="offer-description">{offer.description || 'A focused peer-learning session. Bring your curiosity and leave with something new.'}</p>
    <div className="offer-meta"><span><Clock3 size={13}/> {offer.duration_minutes} min</span><span><Coins size={13}/> {offer.credit_cost} credits</span></div>
    <div className="offer-bottom"><span className="slot-label">{freeSlots.length ? freeSlots.length+' open '+(freeSlots.length===1?'slot':'slots') : 'Fully Booked'}</span><button className="offer-book" disabled={!freeSlots.length} onClick={()=>onBook(offer)}>{freeSlots.length?'Book a slot':'Fully Booked'} <ArrowUpRight size={14}/></button></div>
  </motion.article>
}

function CreateOfferDialog({ onClose, onCreate, busy }) {
  const toLocal = date => new Date(date.getTime() - date.getTimezoneOffset()*60000).toISOString().slice(0,16)
  const tomorrow = new Date(Date.now()+24*60*60*1000); tomorrow.setMinutes(0,0,0)
  const nextDay = new Date(Date.now()+48*60*60*1000); nextDay.setMinutes(0,0,0)
  const [form,setForm] = useState({
    title:'',description:'',subject:'',category:'Development',level:'Beginner',
    duration_minutes:'60',credit_cost:'2',slots:[toLocal(tomorrow),toLocal(nextDay)],
  })
  const set = (key,value) => setForm(prev=>({...prev,[key]:value}))
  const addSlot = () => setForm(prev => {
    if (prev.slots.length>=8) return prev
    const nextSlot = new Date()
    nextSlot.setDate(nextSlot.getDate()+Math.min(prev.slots.length+1,6))
    nextSlot.setHours(10+(prev.slots.length%6),0,0,0)
    return {...prev,slots:[...prev.slots,toLocal(nextSlot)]}
  })
  const updateSlot = (index,value) => setForm(prev=>({...prev,slots:prev.slots.map((slot,i)=>i===index?value:slot)}))
  const removeSlot = index => setForm(prev=>({...prev,slots:prev.slots.filter((_,i)=>i!==index)}))
  const min = toLocal(new Date())
  const max = toLocal(new Date(Date.now()+7*24*60*60*1000))
  return <div className="modal-backdrop" onMouseDown={event=>event.target===event.currentTarget&&onClose()}>
    <motion.div className="content-dialog" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}}>
      <button className="modal-close" onClick={onClose}><X size={18}/></button>
      <div className="eyebrow"><span/> SHARE WHAT YOU KNOW</div>
      <h2>Create a skill offer</h2>
      <p className="dialog-copy">Set your subject, session value and available times across the next seven days.</p>
      <form className="dialog-form" onSubmit={event=>{event.preventDefault();onCreate(form)}}>
        <label>Session title<input value={form.title} onChange={e=>set('title',e.target.value)} required minLength={3} maxLength={80} placeholder="e.g. Build your first React app"/></label>
        <label>Subject<input value={form.subject} onChange={e=>set('subject',e.target.value)} required maxLength={60} placeholder="e.g. React, guitar, calculus, Spanish"/></label>
        <label>What will learners take away?<textarea value={form.description} onChange={e=>set('description',e.target.value)} maxLength={400} placeholder="Describe what you can teach…" rows={3}/></label>
        <div className="form-grid">
          <label>Category<select value={form.category} onChange={e=>set('category',e.target.value)}>{CATEGORIES.map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Level<select value={form.level} onChange={e=>set('level',e.target.value)}>{LEVELS.map(x=><option key={x}>{x}</option>)}</select></label>
        </div>
        <div className="form-grid">
          <label>Duration<select value={form.duration_minutes} onChange={e=>set('duration_minutes',e.target.value)}><option value="30">30 minutes</option><option value="60">60 minutes</option></select></label>
          <label>Credit cost<select value={form.credit_cost} onChange={e=>set('credit_cost',e.target.value)}>{[1,2,3,4,5].map(x=><option key={x} value={x}>{x} credits</option>)}</select></label>
        </div>
        <div className="slot-builder-head"><span>AVAILABLE TIME SLOTS</span><small>Within the next 7 days · one learner per slot</small></div>
        {form.slots.map((slot,index)=><div className="slot-builder-row" key={index}>
          <span>{String(index+1).padStart(2,'0')}</span>
          <input type="datetime-local" value={slot} min={min} max={max} required onChange={e=>updateSlot(index,e.target.value)}/>
          {form.slots.length>1&&<button type="button" className="remove-slot" onClick={()=>removeSlot(index)} aria-label="Remove slot"><X size={15}/></button>}
        </div>)}
        <button type="button" className="add-slot-button" disabled={form.slots.length>=8} onClick={addSlot}><Plus size={15}/> Add another time slot</button>
        <button className="button-primary auth-submit" disabled={busy}>{busy?'Publishing…':'Publish offer'} <ArrowUpRight size={16}/></button>
      </form>
    </motion.div>
  </div>
}
function BookingDialog({ offer, onClose, onBook, busy }) {
  const availableSlots = offer.available_slots || []
  const [slotId, setSlotId] = useState(availableSlots[0]?.id || '')
  return <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <motion.div className="content-dialog compact-dialog booking-dialog" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
      <button className="modal-close" onClick={onClose}><X size={18}/></button><div className="eyebrow"><span/> RESERVE YOUR LEARNING HOUR</div><h2>{offer.title}</h2><p className="dialog-copy">{offer.credit_cost} credits · {offer.duration_minutes} minutes</p>
      <div className="booking-slot-picker">
        <div className="booking-slot-picker-head"><span>AVAILABLE TIMES</span><small>{availableSlots.length} open {availableSlots.length === 1 ? 'slot' : 'slots'}</small></div>
        <div className="booking-slot-grid" role="group" aria-label="Choose an available session time">
          {availableSlots.map(slot => {
            const date = new Date(slot.starts_at)
            const dateLabel = date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
            const timeLabel = date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
            const selected = slotId === slot.id
            return <button
              type="button"
              key={slot.id}
              className={'booking-slot-option' + (selected ? ' selected' : '')}
              aria-pressed={selected}
              onClick={() => setSlotId(slot.id)}
            >
              <span>{dateLabel}</span>
              <strong>{timeLabel}</strong>
            </button>
          })}
        </div>
        {!availableSlots.length && <div className="booking-slots-empty">No open times remain. Choose another mentor.</div>}
      </div>
      <p className="booking-note"><Coins size={15}/> Credits are deducted when you book. The mentor earns them after the session is completed.</p>
      <button className="button-primary auth-submit" disabled={!slotId || busy} onClick={() => onBook(slotId)}>{busy ? 'Booking…' : 'Confirm booking'} <ArrowUpRight size={16}/></button>
    </motion.div>
  </div>
}

function RateDialog({ onClose, onRate, busy }) {
  const [rating, setRating] = useState(5)
  const [review, setReview] = useState('')
  return <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <motion.div className="content-dialog compact-dialog" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
      <button className="modal-close" onClick={onClose}><X size={18}/></button><div className="eyebrow"><span/> CLOSE THE LOOP</div><h2>How was the session?</h2><p className="dialog-copy">Your feedback helps the next learner choose well.</p>
      <div className="rating-picker">{[1,2,3,4,5].map(value => <button key={value} className={value <= rating ? 'active' : ''} onClick={() => setRating(value)} aria-label={value + ' stars'}><Star fill="currentColor" size={27}/></button>)}</div>
      <label className="review-label">A note for the mentor <textarea rows={3} value={review} onChange={e => setReview(e.target.value)} maxLength={400} placeholder="What did you find useful?"/></label>
      <button className="button-primary auth-submit" disabled={busy} onClick={() => onRate(rating, review)}>{busy ? 'Submitting…' : 'Submit rating'} <ArrowUpRight size={16}/></button>
    </motion.div>
  </div>
}

export default function App() {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [demoMembers, setDemoMembers] = useState([])
  const [selectedDemoId, setSelectedDemoId] = useState(() => { try { return localStorage.getItem('skillswap-demo-member') || '' } catch { return '' } })
  const [balance, setBalance] = useState(0)
  const [ledger, setLedger] = useState([])
  const [offers, setOffers] = useState([])
  const [bookings, setBookings] = useState([])
  const [leaderboard, setLeaderboard] = useState([])
  const [page, setPage] = useState('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [bookingOffer, setBookingOffer] = useState(null)
  const [ratingBooking, setRatingBooking] = useState(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [level, setLevel] = useState('All')
  const [sortBy, setSortBy] = useState('rating')
  const [subject, setSubject] = useState('All')
  const [quizTopic, setQuizTopic] = useState('JavaScript')
  const [quiz, setQuiz] = useState(null)
  const [quizAnswer, setQuizAnswer] = useState('')
  const [quizFeedback, setQuizFeedback] = useState(null)
  const [aiPrompt, setAiPrompt] = useState('')
  const [aiReply, setAiReply] = useState('')
  const [aiBusy, setAiBusy] = useState(false)
  const [clockNow, setClockNow] = useState(Date.now())

  const user = session?.user || null
  const memberId = selectedDemoId || user?.id || ''
  const selectedMember = demoMembers.find(member => member.id === memberId) || profile
  const name = selectedMember?.display_name || profile?.display_name || user?.user_metadata?.display_name || user?.email?.split('@')[0] || 'Demo Member'

  useEffect(() => {
    const timer = window.setInterval(() => setClockNow(Date.now()), 30000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    let alive = true
    supabase.auth.getSession().then(({ data }) => { if (alive) setSession(data.session) })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => { if (alive) setSession(nextSession) })
    return () => { alive = false; listener.subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    let alive = true
    supabase.from('profiles').select('id,display_name,avatar_url,is_demo').eq('is_demo',true).order('display_name')
      .then(({data,error}) => {
        if (!alive) return
        if (error) { showNotice(error.message,'error'); return }
        const rows = data || []
        setDemoMembers(rows)
        setSelectedDemoId(current => {
          const next = current && rows.some(row => row.id === current) ? current : (rows[0]?.id || '')
          try { if (next) localStorage.setItem('skillswap-demo-member',next) } catch {}
          return next
        })
      })
    return () => { alive = false }
  }, [])

  useEffect(() => {
    if (!memberId) return
    refreshAccount(memberId)
    loadBookings(memberId)
  }, [memberId])

  useEffect(() => { loadOffers() }, [])
  useEffect(() => { if (page === 'mentor') loadLeaderboard() }, [page])

  const filteredOffers = useMemo(() => offers.filter(offer => {
    const query = search.trim().toLowerCase()
    const mentor = offer.profiles?.display_name || ''
    const matchesQuery = !query || (offer.title + ' ' + (offer.subject || '') + ' ' + (offer.description || '') + ' ' + mentor).toLowerCase().includes(query)
    return matchesQuery && (subject === 'All' || offer.subject === subject) && (category === 'All' || offer.category === category) && (level === 'All' || offer.level === level)
  }).sort((a,b) => sortBy === 'cost' ? a.credit_cost - b.credit_cost : Number(b.average_rating || 0) - Number(a.average_rating || 0)), [offers, search, subject, category, level, sortBy])

  async function refreshAccount(targetId = memberId) {
    if (!targetId) return
    const [{data:profileData},{data:ledgerData,error}] = await Promise.all([
      supabase.from('profiles').select('id,display_name,avatar_url,is_demo').eq('id',targetId).maybeSingle(),
      supabase.from('credit_ledger').select('id,entry_type,amount,description,created_at,booking_id,quiz_attempt_id,booking:bookings!credit_ledger_booking_id_fkey(booking_code,skill_offers!bookings_offer_id_fkey(title)),quiz:quiz_attempts!credit_ledger_quiz_attempt_id_fkey(topic)').eq('user_id',targetId).order('created_at',{ascending:false}),
    ])
    if (error) { showNotice(error.message,'error'); return }
    if (profileData) setProfile(profileData)
    const entries = ledgerData || []
    setLedger(entries)
    setBalance(entries.reduce((sum,entry) => sum + Number(entry.amount || 0),0))
  }

  async function loadOffers() {
    const {data,error} = await supabase.from('skill_offers')
      .select('id,mentor_id,title,subject,description,category,level,duration_minutes,credit_cost,average_rating,rating_count,profiles!skill_offers_mentor_id_fkey(display_name,avatar_url,is_demo)')
      .eq('is_active',true).order('created_at',{ascending:false})
    if (error) { showNotice(error.message,'error'); return }
    const ids = (data || []).map(offer => offer.id)
    let slotRows = []
    if (ids.length) {
      const {data:slots,error:slotError} = await supabase.from('offer_slots')
        .select('id,offer_id,starts_at,is_booked').in('offer_id',ids).eq('is_booked',false)
        .gte('starts_at',new Date().toISOString())
        .lte('starts_at',new Date(Date.now()+7*24*60*60*1000).toISOString()).order('starts_at')
      if (!slotError) slotRows = slots || []
    }
    setOffers((data || []).map(offer => ({...offer,available_slots:slotRows.filter(slot=>slot.offer_id===offer.id)})))
  }

  async function loadLeaderboard() {
    const {data,error}=await supabase.rpc('demo_mentor_leaderboard')
    if (error) { showNotice(error.message,'error'); return }
    setLeaderboard(data||[])
  }

  async function loadBookings(targetId = memberId) {
    if (!targetId) return
    const {data,error} = await supabase.from('bookings')
      .select('id,booking_code,learner_id,mentor_id,offer_id,slot_id,starts_at,credits,status,created_at,completed_at,skill_offers(title,subject,category,duration_minutes),learner:profiles!bookings_learner_id_fkey(display_name),mentor:profiles!bookings_mentor_id_fkey(display_name),reviews!reviews_booking_id_fkey(id)')
      .or('learner_id.eq.'+targetId+',mentor_id.eq.'+targetId).order('starts_at',{ascending:true})
    if (error) { showNotice(error.message,'error'); return }
    setBookings(data || [])
  }

  function showNotice(message, kind = 'success') {
    setNotice({ message, kind })
    window.setTimeout(() => setNotice(null), 3600)
  }
  function navigate(id) {
    setPage(id); setMenuOpen(false); setProfileMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  function guardPage(id) {
    if (!user) { setAuthOpen(true); return }
    navigate(id)
  }

  async function resetDemoData() {
    const confirmed = window.confirm('Reset ALL fictional demo members, bookings, ratings, custom demo offers and wallets to their starting state? This does not delete real user accounts.')
    if (!confirmed) return
    setBusy(true)
    try {
      const {data,error} = await supabase.rpc('reset_demo_data')
      if (error) throw error
      setQuiz(null); setQuizAnswer(''); setQuizFeedback(null); setAiReply('')
      await Promise.all([loadOffers(),refreshAccount(memberId),loadBookings(memberId),loadLeaderboard()])
      showNotice('Demo restored: '+data.demo_members+' members, 10 starting credits each, '+data.available_slots_next_7_days+' available slots.')
    } catch (error) { showNotice(errorMessage(error),'error') }
    finally { setBusy(false) }
  }

  function exportLedgerCsv() {
    const quote = value => '"' + String(value ?? '').replace(/"/g,'""') + '"'
    const rows = [
      ['Date','Transaction type','Amount (credits)','Description','Booking ID','Session','Quiz topic'],
      ...ledger.map(entry => [
        entry.created_at,
        entry.entry_type,
        entry.amount,
        entry.description,
        entry.booking?.booking_code || '',
        entry.booking?.skill_offers?.title || '',
        entry.quiz?.topic || '',
      ]),
    ]
    const csv = rows.map(row=>row.map(quote).join(',')).join('\r\n')
    const blob = new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8;'})
    const url = window.URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'skillswap-credit-history.csv'
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    window.setTimeout(()=>window.URL.revokeObjectURL(url),1000)
    showNotice('Credit history exported as CSV.')
  }

  async function createOffer(form) {
    setBusy(true)
    try {
      const starts = form.slots.map(value => new Date(value))
      if (!form.subject.trim()) throw new Error('Enter a subject for this offer.')
      if (!starts.length || starts.some(value => Number.isNaN(value.getTime()) || value <= new Date() || value > new Date(Date.now() + 7*24*60*60*1000))) {
        throw new Error('Add at least one valid time slot within the next 7 days.')
      }
      const {data:offerId,error} = await supabase.rpc('demo_create_offer', {
        p_member_id:memberId, p_title:form.title.trim(), p_subject:form.subject.trim(),
        p_description:form.description.trim(), p_category:form.category, p_level:form.level,
        p_duration_minutes:Number(form.duration_minutes), p_credit_cost:Number(form.credit_cost),
        p_slots:starts.map(value=>value.toISOString()),
      })
      if (error) throw error
      setCreateOpen(false)
      await Promise.all([loadOffers(),refreshAccount(memberId)])
      showNotice('Your offer is published with '+starts.length+' available slots.')
    } catch (error) { showNotice(errorMessage(error),'error') }
    finally { setBusy(false) }
  }

  async function bookSession(slotId) {
    setBusy(true)
    try {
      const {data,error} = await supabase.rpc('demo_book_session',{p_member_id:memberId,p_slot_id:slotId})
      if (error) throw error
      setBookingOffer(null)
      await Promise.all([refreshAccount(memberId),loadOffers(),loadBookings(memberId)])
      showNotice('Session booked. Booking ID: '+(data?.booking_code||'created')+'.')
    } catch (error) { showNotice(errorMessage(error),'error') }
    finally { setBusy(false) }
  }

  async function cancelBooking(bookingId) {
    setBusy(true)
    try {
      const {data,error} = await supabase.rpc('demo_cancel_session',{p_member_id:memberId,p_booking_id:bookingId})
      if (error) throw error
      await Promise.all([loadBookings(memberId),refreshAccount(memberId),loadOffers()])
      showNotice('Session cancelled. '+(data?.refund_amount??0)+' credits refunded.')
    } catch (error) { showNotice(errorMessage(error),'error') }
    finally { setBusy(false) }
  }

  async function completeBooking(bookingId) {
    setBusy(true)
    try {
      const {error} = await supabase.rpc('demo_complete_session',{p_member_id:memberId,p_booking_id:bookingId})
      if (error) throw error
      await Promise.all([loadBookings(memberId),refreshAccount(memberId),loadLeaderboard()])
      showNotice('Session completed. '+name+' earned the session credits.')
    } catch (error) { showNotice(errorMessage(error),'error') }
    finally { setBusy(false) }
  }

  async function submitRating(rating,review) {
    setBusy(true)
    try {
      const {error} = await supabase.rpc('demo_rate_session',{p_member_id:memberId,p_booking_id:ratingBooking.id,p_rating:rating,p_review:review})
      if (error) throw error
      setRatingBooking(null)
      await Promise.all([loadBookings(memberId),loadOffers()])
      showNotice('Thanks! Your rating has been published.')
    } catch (error) { showNotice(errorMessage(error),'error') }
    finally { setBusy(false) }
  }

  async function generateQuestion() {
    setQuiz(null); setQuizAnswer(''); setQuizFeedback(null); setBusy(true)
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession()
      const response = await fetch('/api/quiz', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (currentSession?.access_token || '') }, body: JSON.stringify({ action: 'generate', topic: quizTopic, demoMemberId:memberId }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Could not generate a question.')
      setQuiz(result)
    } catch (error) { showNotice(errorMessage(error), 'error') }
    finally { setBusy(false) }
  }

  async function submitQuizAnswer() {
    if (!quiz || !quizAnswer) return
    setBusy(true)
    try {
      const { data, error } = await supabase.rpc('submit_demo_quiz_answer', { p_member_id:memberId, p_attempt_id:quiz.attemptId, p_answer:quizAnswer })
      if (error) throw error
      setQuizFeedback(data); await refreshAccount(memberId)
    } catch (error) { showNotice(errorMessage(error), 'error') }
    finally { setBusy(false) }
  }

  async function askAssistant(event) {
    event.preventDefault()
    if (!aiPrompt.trim()) return
    setAiBusy(true); setAiReply('')
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession()
      const response = await fetch('/api/quiz', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (currentSession?.access_token || '') }, body: JSON.stringify({ action: 'ask', message: aiPrompt.trim(), demoMemberId:memberId }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'The AI tutor is unavailable right now.')
      setAiReply(result.answer); setAiPrompt('')
    } catch (error) { showNotice(errorMessage(error), 'error') }
    finally { setAiBusy(false) }
  }

  async function signOut() {
    await supabase.auth.signOut(); setProfileMenuOpen(false); setPage('home'); showNotice('You have signed out.')
  }

  return <div className="site-shell">
    <header className="topbar">
      <button className="brand" onClick={() => navigate('home')} aria-label="SkillSwap home"><span className="brand-mark"><ArrowLeftRight size={16}/></span><span className="brand-word">skill<span className="brand-light">swap</span><sup>®</sup><small>by 2601040002</small></span></button>
      <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>
        {PUBLIC_NAV.map(item => {
          const Icon = item.icon
          return <button key={item.id} className={page===item.id?'active':''} onClick={()=>navigate(item.id)}>
            {Icon && <Icon size={14}/>} {item.label}
          </button>
        })}
        <button className="mobile-cta" onClick={()=>{navigate('mentor')}}>Teach a skill <Plus size={15}/></button>
      </nav>
      <div className="header-actions">
        <label className="demo-member-select"><span>DEMO MEMBER</span>
          <select value={selectedDemoId} onChange={e=>{
            setSelectedDemoId(e.target.value)
            try { localStorage.setItem('skillswap-demo-member',e.target.value) } catch {}
            showNotice('Switched demo member.')
          }}>
            {demoMembers.map(member=><option value={member.id} key={member.id}>{member.display_name}</option>)}
          </select>
        </label>
        <button className="credits-pill" onClick={()=>navigate('credits')}><Coins size={15}/><span>My credits</span><strong>{balance}</strong></button>
      </div>
      <button className="menu-toggle" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
    </header>

    <main>
      {page === 'home' && <HomePage onNavigate={navigate} onGetStarted={() => navigate('marketplace')} offers={offers} onBook={setBookingOffer}/>}
      {page === 'how' && <PublicPage type="how" onGetStarted={() => setAuthOpen(true)}/>}
      {page === 'about' && <PublicPage type="about" onGetStarted={() => setAuthOpen(true)}/>}

      {page === 'marketplace' && <section className="workspace-page">
        <div className="workspace-heading"><div><div className="eyebrow"><span/> LEARN SOMETHING NEW</div><h1>The <em>marketplace.</em></h1><p>Browse any subject, explore student mentors and book a session. No sign-in required.</p></div><button className="button-primary" onClick={() => setCreateOpen(true)}><Plus size={16}/> Teach a skill <ArrowUpRight size={15}/></button></div>
        <div className="filter-bar">
          <label className="search-box"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search title, subject or mentor…"/></label>
          <label><span className="filter-label">SUBJECT</span><select value={subject} onChange={e=>setSubject(e.target.value)}><option>All</option>{[...new Set(offers.map(x=>x.subject).filter(Boolean))].sort().map(x=><option key={x}>{x}</option>)}</select></label>
          <label><span className="filter-label">CATEGORY</span><select value={category} onChange={e=>setCategory(e.target.value)}><option>All</option>{CATEGORIES.map(x=><option key={x}>{x}</option>)}</select></label>
          <label><span className="filter-label">LEVEL</span><select value={level} onChange={e=>setLevel(e.target.value)}><option>All</option>{LEVELS.map(x=><option key={x}>{x}</option>)}</select></label>
          <label><span className="filter-label">SORT BY</span><select value={sortBy} onChange={e=>setSortBy(e.target.value)}><option value="rating">Top rated</option><option value="cost">Lowest credits</option></select></label>
        </div>
        {filteredOffers.length ? <div className="offer-grid">{filteredOffers.map(offer => <OfferCard key={offer.id} offer={offer} onBook={setBookingOffer}/>)}</div> : <div className="empty-state"><div className="empty-icon"><BookOpen size={22}/></div><h3>No skills found yet.</h3><p>Try another filter, or be the first to share what you know.</p><button className="button-primary" onClick={() => setCreateOpen(true)}>Create the first offer <ArrowUpRight size={15}/></button></div>}
      </section>}

      {page === 'mentor' && <section className="workspace-page">
        <div className="workspace-heading">
          <div><div className="eyebrow"><span/> SHARE WHAT YOU KNOW</div><h1>Mentor <em>desk.</em></h1><p>Create your own sessions, manage weekly availability and complete bookings once their scheduled start time arrives.</p></div>
          <div className="mentor-desk-actions">
            <button className="reset-demo-button" onClick={resetDemoData} disabled={busy}><RotateCcw size={14}/> Reset demo</button>
            <button className="button-primary" onClick={()=>setCreateOpen(true)}><Plus size={16}/> Create an offer <ArrowUpRight size={15}/></button>
          </div>
        </div>
        <div className="mentor-desk-grid">
          <div className="mentor-desk-panel">
            <div className="mentor-desk-title"><div><span className="section-kicker">YOUR PUBLISHED OFFERS</span><h2>What you can <em>teach.</em></h2></div><span className="count-chip">{offers.filter(offer=>offer.mentor_id===memberId).length} offers</span></div>
            {offers.filter(offer=>offer.mentor_id===memberId).length ? <div className="mentor-offer-list">
              {offers.filter(offer=>offer.mentor_id===memberId).map(offer=><article className="mentor-offer-row" key={offer.id}>
                <div><span className="offer-category">{offer.subject} · {offer.level}</span><h3>{offer.title}</h3><small>{offer.available_slots?.length||0} open slots · {offer.duration_minutes} min · {offer.credit_cost} credits</small></div>
                <button onClick={()=>setBookingOffer(offer)} disabled={!offer.available_slots?.length}>Preview <ArrowUpRight size={14}/></button>
              </article>)}
            </div> : <div className="empty-inline">You haven't published an offer yet. Add a subject, session details and at least one future slot.</div>}
          </div>
          <div className="mentor-desk-panel">
            <div className="mentor-desk-title"><div><span className="section-kicker">INCOMING BOOKINGS</span><h2>Time to <em>teach.</em></h2></div><span className="count-chip">{bookings.filter(booking=>booking.mentor_id===memberId).length} bookings</span></div>
            {bookings.filter(booking=>booking.mentor_id===memberId).length ? <div className="mentor-booking-list">
              {bookings.filter(booking=>booking.mentor_id===memberId).map(booking=><article className="mentor-booking-row" key={booking.id}>
                <div><span className="section-kicker">{booking.status.toUpperCase()} · {formatDate(booking.starts_at)}</span><h3>{booking.skill_offers?.title}</h3><p>Learner: {booking.learner?.display_name||'Demo learner'} · {booking.credits} credits</p><small>BOOKING ID · {booking.booking_code}</small></div>
                {booking.status==='Booked' && new Date(booking.starts_at)<=new Date() && <button className="session-action" disabled={busy} onClick={()=>completeBooking(booking.id)}>Mark completed</button>}
              </article>)}
            </div> : <div className="empty-inline">No one has booked your offers yet. Add open slots and share your skills from the Marketplace.</div>}
          </div>
        </div>
          <div className="mentor-desk-panel mentor-leaderboard-panel">
            <div className="mentor-desk-title"><div><span className="section-kicker">COMMUNITY SCOREBOARD</span><h2>Mentors who <em>show up.</em></h2></div><span className="count-chip">TOP 10</span></div>
            <div className="mentor-leaderboard-list">
              {leaderboard.map((mentor,index)=><div className="mentor-leaderboard-row" key={mentor.mentor_id}>
                <span className="mentor-rank">{String(index+1).padStart(2,'0')}</span>
                <span className="mentor-leaderboard-name">{mentor.mentor_name}<small>{mentor.completed_sessions} completed {mentor.completed_sessions===1?'session':'sessions'}</small></span>
                <strong>{mentor.credits_earned} <small>CR</small></strong>
              </div>)}
            </div>
            <p className="leaderboard-note">Ranked by completed sessions, then credits earned. Credits count only after a session is completed.</p>
          </div>
      </section>}

      {page === 'credits' && <section className="workspace-page">
        <div className="workspace-heading"><div><div className="eyebrow"><span/> YOUR TIME WALLET</div><h1>Time is your <em>currency.</em></h1><p>Earn credits by teaching, use them to learn, or answer a quick challenge.</p></div></div>
        <div className="wallet-layout">
          <div className="wallet-card"><div className="wallet-card-top"><span>AVAILABLE BALANCE</span><Wallet size={18}/></div><strong className="wallet-balance">{balance}<small>CR</small></strong><p>Credits are earned by sharing skills and completing learning challenges.</p><div className="wallet-foot"><span>NO CASH. JUST SKILLS.</span><span>01 / WALLET</span></div></div>
          <div className="wallet-stats"><div><span>Earned from teaching</span><strong>+{ledger.filter(row => row.entry_type === 'Earning').reduce((s,row) => s + Number(row.amount),0)} <small>CR</small></strong></div><div><span>Earned from challenges</span><strong>+{ledger.filter(row => row.entry_type === 'Quiz').reduce((s,row) => s + Number(row.amount),0)} <small>CR</small></strong></div><div><span>Spent on learning</span><strong>{ledger.filter(row => row.entry_type === 'Booking').reduce((s,row) => s + Math.abs(Number(row.amount)),0)} <small>CR</small></strong></div></div>
        </div>
        <div className="section-heading-row"><div><div className="section-kicker">01 — EARN BY LEARNING</div><h2>Question of the <em>moment.</em></h2><p>Ask the AI to challenge you on a topic. Get one credit for each correct answer, up to five credits per day.</p></div><div className="earned-chip"><Sparkles size={14}/> DAILY CHALLENGE</div></div>
        <div className="quiz-layout">
          <div className="quiz-card"><div className="quiz-card-head"><span><BrainCircuit size={17}/> AI CHALLENGE</span><span>+1 CR / CORRECT</span></div>
            <label className="topic-label">Choose your topic<input value={quizTopic} onChange={e => setQuizTopic(e.target.value)} placeholder="e.g. Python, Figma, calculus…" maxLength={60}/></label>
            <button className="button-primary quiz-generate" onClick={generateQuestion} disabled={busy || !quizTopic.trim()}>{busy ? 'Preparing your question…' : 'Generate a question'} <Sparkles size={15}/></button>
            {quiz && <div className="quiz-question"><span className="quiz-q-label">YOUR CHALLENGE</span><h3>{quiz.question}</h3><div className="quiz-options">{quiz.options.map((option,index) => <label key={index} className={quizAnswer === option ? 'quiz-option chosen' : 'quiz-option'}><input type="radio" name="quiz-answer" value={option} checked={quizAnswer === option} onChange={() => setQuizAnswer(option)}/><span>{String.fromCharCode(65 + index)}</span>{option}</label>)}</div>
              {!quizFeedback ? <button className="button-primary" disabled={!quizAnswer || busy} onClick={submitQuizAnswer}>Check my answer <ArrowRight size={15}/></button> : <div className={quizFeedback.is_correct ? 'quiz-result correct' : 'quiz-result incorrect'}><strong>{quizFeedback.is_correct ? 'Correct — +' + quizFeedback.credits_awarded + ' credit!' : 'Not quite — keep learning.'}</strong><p>{quizFeedback.explanation || quiz.explanation}</p>{quizFeedback.daily_cap_reached && <small>You've reached today's five-credit challenge limit.</small>}<button onClick={() => { setQuiz(null); setQuizAnswer(''); setQuizFeedback(null) }}>Try another question <ArrowRight size={14}/></button></div>}
            </div>}
          </div>
          <div className="ai-side-card"><div className="ai-side-icon"><Sparkles size={18}/></div><span className="section-kicker">YOUR ON-DEMAND STUDY BUDDY</span><h3>Ask anything.<br/><em>Learn in the moment.</em></h3><p>Stuck on a concept? Ask the SkillSwap AI tutor for a simple explanation, examples, or a hint.</p>
            <form className="ai-ask-form" onSubmit={askAssistant}><input value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} placeholder="Ask about a concept…" maxLength={1200}/><button aria-label="Ask AI" disabled={aiBusy || !aiPrompt.trim()}><Send size={15}/></button></form>
            {aiBusy && <div className="ai-thinking"><span/> Thinking through it…</div>}{aiReply && <div className="ai-reply">{aiReply}</div>}
            <div className="ai-disclaimer">AI responses can make mistakes. Use them as a learning aid.</div>
          </div>
        </div>
      </section>}

      {page === 'sessions' && <section className="workspace-page">
        <div className="workspace-heading"><div><div className="eyebrow"><span/> YOUR LEARNING CALENDAR</div><h1>My <em>sessions.</em></h1><p>Keep track of the skills you're learning and the people you're teaching.</p></div><button className="button-primary" onClick={() => navigate('marketplace')}>Find a session <ArrowUpRight size={15}/></button></div>
        {bookings.length ? <div className="session-list">{bookings.map(booking => {
          const learner = booking.learner_id === memberId
          const isMentor = booking.mentor_id === memberId
          const start = new Date(booking.starts_at)
          const cancelUnlockAt = new Date(new Date(booking.created_at).getTime() + 2 * 60 * 60 * 1000)
          const cancelWaitMs = cancelUnlockAt.getTime() - clockNow
          const cancelLocked = cancelWaitMs > 0
          const cancelWaitMinutes = Math.ceil(Math.max(0,cancelWaitMs) / 60000)
          const cancelWaitLabel = cancelWaitMinutes >= 60
            ? Math.floor(cancelWaitMinutes / 60) + 'h ' + (cancelWaitMinutes % 60) + 'm'
            : cancelWaitMinutes + 'm'
          return <article className="session-row" key={booking.id}><div className="session-date"><strong>{start.toLocaleDateString('en-IN',{day:'2-digit'})}</strong><span>{start.toLocaleDateString('en-IN',{month:'short'})}</span></div><div className="session-main"><span className="section-kicker">{learner ? 'YOU ARE LEARNING' : 'YOU ARE TEACHING'}</span><h3>{booking.skill_offers?.title || 'Skill session'}</h3><p>{learner ? 'Mentor: ' + (booking.mentor?.display_name || 'Community mentor') : 'Learner: ' + (booking.learner?.display_name || 'Demo learner')} · {formatDate(booking.starts_at)}</p><small>BOOKING ID · {booking.booking_code}</small></div><div className="session-side"><strong>{learner ? '−' : '+'}{booking.credits} CR</strong><span className={'status-pill ' + booking.status.toLowerCase()}>{booking.status}</span>{booking.status === 'Booked' && learner && <><button className="session-action muted" disabled={busy || cancelLocked} title={cancelLocked ? 'Cancellation opens 2 hours after this booking was created.' : 'Cancel this booking'} onClick={() => cancelBooking(booking.id)}>{cancelLocked ? 'Available in ' + cancelWaitLabel : 'Cancel booking'}</button>{cancelLocked && <small className="cancel-cooldown-note">2-hour post-booking cooldown</small>}</>}{booking.status === 'Booked' && isMentor && start <= new Date() && <button className="session-action" disabled={busy} onClick={() => completeBooking(booking.id)}>Mark complete</button>}{booking.status === 'Completed' && learner && !(booking.reviews?.length) && <button className="session-action" onClick={() => setRatingBooking(booking)}>Rate session</button>}{booking.status === 'Completed' && learner && !!booking.reviews?.length && <span className="rated-note">Rated ✓</span>}</div></article>
        })}</div> : <div className="empty-state"><div className="empty-icon"><CalendarDays size={22}/></div><h3>Your calendar is clear.</h3><p>Book your first learning session from the marketplace.</p><button className="button-primary" onClick={() => navigate('marketplace')}>Explore skills <ArrowUpRight size={15}/></button></div>}
      </section>}

      {page === 'history' && <section className="workspace-page">
        <div className="workspace-heading">
          <div><div className="eyebrow"><span/> EVERY CREDIT HAS A STORY</div><h1>Credit <em>history.</em></h1><p>A transparent record of every credit earned, spent, and refunded, including the session behind each transaction.</p></div>
          <button className="export-ledger-button" onClick={exportLedgerCsv} disabled={!ledger.length}><Download size={15}/> Export CSV</button>
        </div>
        <div className="history-card"><div className="history-head"><span>ACTIVITY / SESSION REFERENCE</span><span>AMOUNT</span></div>{ledger.length ? ledger.map(entry => <div className="history-row" key={entry.id}>
          <div className="history-symbol">{entry.amount > 0 ? <ArrowDown size={15}/> : <ArrowUpRight size={15}/>}</div>
          <div className="history-description"><strong>{entry.description || entry.entry_type}</strong><small>{entry.entry_type} · {formatDate(entry.created_at)}</small>
            {entry.booking?.booking_code && <small className="history-reference">SESSION {entry.booking.booking_code} · {entry.booking.skill_offers?.title || 'Skill session'}</small>}
            {entry.quiz?.topic && <small className="history-reference">AI CHALLENGE · {entry.quiz.topic}</small>}
            {entry.booking_id && !entry.booking && <small className="history-reference">BOOKING REF · {entry.booking_id}</small>}
          </div>
          <strong className={entry.amount > 0 ? 'amount-positive' : 'amount-negative'}>{entry.amount > 0 ? '+' : ''}{entry.amount} CR</strong>
        </div>) : <div className="empty-inline">Your credit activity will appear here.</div>}</div>
      </section>}
    </main>
    <Footer onNavigate={navigate}/>
    <AnimatePresence>{authOpen && <AuthDialog onClose={() => setAuthOpen(false)} onSuccess={() => { setAuthOpen(false); showNotice('Welcome to SkillSwap. Your wallet is ready.') }}/>}</AnimatePresence>
    <AnimatePresence>{createOpen && <CreateOfferDialog onClose={() => setCreateOpen(false)} onCreate={createOffer} busy={busy}/>}</AnimatePresence>
    <AnimatePresence>{bookingOffer && <BookingDialog offer={bookingOffer} onClose={() => setBookingOffer(null)} onBook={bookSession} busy={busy}/>}</AnimatePresence>
    <AnimatePresence>{ratingBooking && <RateDialog onClose={() => setRatingBooking(null)} onRate={submitRating} busy={busy}/>}</AnimatePresence>
    <AnimatePresence>{notice && <motion.div className={'toast ' + notice.kind} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}>{notice.kind === 'error' ? <AlertCircle size={15}/> : <CheckCircle2 size={15}/>} {notice.message}</motion.div>}</AnimatePresence>
  </div>
}

const SAMPLE_MENTORS = [
  { initials: 'AM', name: 'Aarav Mehta', role: 'FRONT-END DEVELOPER', subject: 'Build a clean React interface', category: 'Development', detail: 'React · UI engineering', level: 'Intermediate', duration: '60 min', credits: 3, rating: '4.9', accent: 'mentor-avatar-one' },
  { initials: 'IR', name: 'Isha Rao', role: 'VISUAL DESIGNER', subject: 'Design your first product in Figma', category: 'Design', detail: 'Figma · Design systems', level: 'Beginner', duration: '30 min', credits: 2, rating: '5.0', accent: 'mentor-avatar-two' },
  { initials: 'KS', name: 'Kabir Shah', role: 'COMMUNICATION COACH', subject: 'Speak clearly and present with confidence', category: 'Communication', detail: 'Public speaking · Storytelling', level: 'All levels', duration: '60 min', credits: 2, rating: '4.8', accent: 'mentor-avatar-three' },
  { initials: 'MS', name: 'Mira Sen', role: 'PYTHON ENTHUSIAST', subject: 'Make Python feel less intimidating', category: 'Academics', detail: 'Python · Problem solving', level: 'Beginner', duration: '30 min', credits: 1, rating: '4.9', accent: 'mentor-avatar-four' },
]

function MentorShowcase({ onGetStarted }) {
  return <section className="mentor-showcase">
    <div className="mentor-showcase-head">
      <div>
        <div className="section-kicker">03 — PEOPLE MAKE THE EXCHANGE</div>
        <h2>Good skills.<br/><em>Better together.</em></h2>
        <p>A preview of the people and sessions you’ll find inside SkillSwap.</p>
      </div>
      <div className="mentor-showcase-note"><span className="showcase-dot"/> SAMPLE PROFILES <small>Fictional demo mentors</small></div>
    </div>
    <div className="mentor-grid">
      {SAMPLE_MENTORS.map((mentor, index) => (
        <motion.article
          className="mentor-card"
          key={mentor.initials}
          initial={{ opacity: 0, y: 30, filter: 'blur(7px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.68, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ y: -7, transition: { duration: 0.22 } }}
        >
          <div className="mentor-card-top">
            <span className="mentor-demo-label">DEMO MENTOR</span>
            <span className="mentor-rating"><Star size={12} fill="currentColor"/> {mentor.rating}</span>
          </div>
          <div className="mentor-profile">
            <div className={'mentor-avatar ' + mentor.accent}><span>{mentor.initials}</span></div>
            <div><strong>{mentor.name}</strong><small>{mentor.role}</small></div>
          </div>
          <span className="mentor-category">{mentor.category}</span>
          <h3>{mentor.subject}</h3>
          <p className="mentor-detail">{mentor.detail}</p>
          <div className="mentor-meta"><span>{mentor.level}</span><span>{mentor.duration}</span></div>
          <div className="mentor-card-bottom">
            <span><strong>{mentor.credits}</strong> credits</span>
            <button onClick={onGetStarted}>Explore skills <ArrowUpRight size={14}/></button>
          </div>
        </motion.article>
      ))}
    </div>
    <div className="mentor-showcase-foot">
      <span>THESE ARE EXAMPLE LISTINGS, NOT LIVE MEMBERS.</span>
      <button className="showcase-link" onClick={onGetStarted}>Join the exchange <ArrowRight size={15}/></button>
    </div>
  </section>
}

function HomePage({ onNavigate, onGetStarted, offers = [], onBook }) {
  return <>
    <section className="hero"><NeuralHero/><div className="hero-side"><div className="hero-intro"><div className="eyebrow"><span/> A COMMUNITY BUILT ON SHARING</div><h1>Knowledge grows when it's <em>shared.</em></h1><p>Trade what you know for what you want to learn. Every skill has value. Every hour opens a new possibility.</p><div className="hero-actions"><button className="button-primary" onClick={onGetStarted}>Get started <ArrowUpRight size={16}/></button><button className="button-quiet" onClick={() => onNavigate('how')}>How it works <ArrowDown size={14}/></button></div></div><div className="hero-note"><div className="note-mark"><ArrowLeftRight size={19}/></div><div><span>THE SKILLSWAP PRINCIPLE</span><strong>Give an hour. Gain a skill.</strong><small>No money. Just know-how.</small></div><span className="note-index">01 / 01</span></div></div></section>
    <section className="ticker"><div className="ticker-track">{Array.from({length:2}).map((_,i)=><div className="ticker-set" key={i}>{['DESIGN','DEVELOPMENT','LANGUAGES','CREATIVITY','STRATEGY','MUSIC','COMMUNICATION'].map((x,j)=><span key={j}>{x}<i>✳</i></span>)}</div>)}</div></section>
    <section className="intro-section"><div className="section-kicker">01 <span>—</span> THE IDEA</div><div className="intro-content"><h2>Your time is<br/>worth <em>something.</em></h2><div className="intro-text"><p>What if learning didn't start with a price tag? SkillSwap turns time into a shared currency. Teach for an hour, earn credits. Spend those credits learning something entirely new.</p><div className="principle"><span className="principle-icon"><Clock3 size={18}/></span><span>One hour given.<br/><strong>One new possibility earned.</strong></span></div></div></div></section>
    <section className="home-market-preview">
      <div className="home-market-head">
        <div><div className="section-kicker">02 — THE OPEN MARKETPLACE</div><h2>Curiosity has <em>no category.</em></h2><p>Browse what students are sharing — code, design, languages, music, academics and more.</p></div>
        <button className="button-primary" onClick={()=>onNavigate('marketplace')}>Explore all skills <ArrowUpRight size={16}/></button>
      </div>
      <div className="home-market-grid">
        {offers.slice(0,3).map(offer=><OfferCard key={offer.id} offer={offer} onBook={onBook}/>)}
      </div>
      <div className="home-market-foot"><span>{offers.length} skill offers listed · fictional demo listings</span><button onClick={()=>onNavigate('mentor')}>Have a skill to share? Open Mentor Desk <ArrowRight size={15}/></button></div>
    </section>
    <section className="public-feature"><div className="feature-graphic"><div className="feature-orbit orbit-a"/><div className="feature-orbit orbit-b"/><div className="feature-center"><ArrowLeftRight size={34}/></div><span className="feature-label label-a">SHARE A SKILL</span><span className="feature-label label-b">GAIN A CREDIT</span></div><div className="feature-copy"><div className="section-kicker">02 — THE EXCHANGE</div><h2>No price tags.<br/><em>Just possibilities.</em></h2><p>Teach a skill for an hour. Earn credits. Spend those credits learning from someone else. Knowledge keeps moving, and everyone grows.</p><button className="text-link" onClick={() => onNavigate('how')}>See how it works <ArrowUpRight size={15}/></button></div></section>
    <MentorShowcase onGetStarted={onGetStarted}/>
    <section className="public-bottom-cta"><span className="section-kicker">YOUR NEXT SKILL STARTS HERE</span><h2>Make time for <em>something new.</em></h2><button className="button-primary" onClick={onGetStarted}>Get started — it's free to join <ArrowUpRight size={16}/></button><p>No money. Just time, skills and a few credits.</p></section>
  </>
}

function PublicPage({ type, onGetStarted }) {
  if (type === 'how') return <section className="public-content-page"><div className="eyebrow"><span/> THE SKILLSWAP LOOP</div><h1>Learn by giving.<br/><em>Grow by sharing.</em></h1><p className="public-lead">Every member has something to teach and something left to learn. SkillSwap makes that exchange simple.</p><div className="steps-grid">{[{n:'01',title:'Share what you know',text:'Create a skill offer, pick a level and duration, and open a time slot.'},{n:'02',title:'Earn time credits',text:'When a learner completes a session with you, the credits move into your wallet.'},{n:'03',title:'Spend them learning',text:'Browse the marketplace, book an open slot and learn from another student.'},{n:'04',title:'Keep the circle moving',text:'Rate your session, build trust and pass your knowledge on again.'}].map(step => <article className="step-card" key={step.n}><span>{step.n}</span><h3>{step.title}</h3><p>{step.text}</p></article>)}</div><div className="public-cta-inline"><div><strong>Ready to make your first exchange?</strong><small>Join the community and start with 10 credits.</small></div><button className="button-primary" onClick={onGetStarted}>Get started <ArrowUpRight size={15}/></button></div></section>
  return <section className="public-content-page about-page"><div className="eyebrow"><span/> WHY WE BUILT THIS</div><h1>Knowledge should<br/><em>keep moving.</em></h1><p className="public-lead">SkillSwap is a student-to-student skill exchange built around one simple belief: the best things we learn often come from each other.</p><div className="about-columns"><div><span className="section-kicker">THE CURRENCY</span><h2>Time, not money.</h2><p>Credits make the exchange fair and simple. You teach to earn them, then use them to learn from someone else.</p></div><div><span className="section-kicker">THE COMMUNITY</span><h2>Everyone has value.</h2><p>You don't need to be an expert in everything. Just be willing to share what you know and stay curious about what you don't.</p></div></div><div className="public-cta-inline"><div><strong>Make your knowledge count.</strong><small>PW IOI Pune · Built by 2601040002</small></div><button className="button-primary" onClick={onGetStarted}>Join SkillSwap <ArrowUpRight size={15}/></button></div></section>
}

function Footer({ onNavigate }) {
  return <footer className="footer"><div className="footer-top"><button className="brand" onClick={() => onNavigate('home')}><span className="brand-mark"><ArrowLeftRight size={16}/></span><span className="brand-word">skill<span className="brand-light">swap</span><sup>®</sup><small>by 2601040002</small></span></button><span className="footer-thought">A little knowledge goes a long way.</span><button className="back-top" onClick={() => window.scrollTo({top:0,behavior:'smooth'})}>BACK TO TOP <ArrowUpRight size={14}/></button></div><div className="footer-bottom"><span>© 2026 SKILLSWAP. MADE TO BE SHARED.</span><span>PW IOI · PUNE</span><span>KNOWLEDGE IN CIRCULATION.</span></div></footer>
}
