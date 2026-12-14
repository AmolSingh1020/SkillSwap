import { createHmac, randomUUID } from 'node:crypto'

const SUPABASE_URL = process.env.VITE_SUPABASE_URL
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
const MODEL = process.env.AI_GATEWAY_MODEL || 'google/gemini-3.1-flash-lite'

async function getUser(accessToken) {
  const response = await fetch(SUPABASE_URL + '/auth/v1/user', {
    headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + accessToken },
  })
  if (!response.ok) return null
  return response.json()
}

async function isDemoMember(memberId) {
  if (!memberId) return false
  const url = SUPABASE_URL + '/rest/v1/profiles?id=eq.' + encodeURIComponent(memberId) + '&is_demo=eq.true&select=id'
  const response = await fetch(url, { headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY } })
  if (!response.ok) return false
  const rows = await response.json()
  return Array.isArray(rows) && rows.length === 1
}

async function rpc(name, body, accessToken = '') {
  const response = await fetch(SUPABASE_URL + '/rest/v1/rpc/' + name, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: 'Bearer ' + (accessToken || SUPABASE_KEY),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
  const text = await response.text()
  if (!response.ok) {
    let message = 'The request could not be saved securely.'
    try { message = JSON.parse(text)?.message || message } catch {}
    throw new Error(message)
  }
  try { return JSON.parse(text) } catch { return text }
}

async function askModel(req, messages, responseFormat = null) {
  const gatewayToken = req.headers['x-vercel-oidc-token'] || process.env.AI_GATEWAY_API_KEY || process.env.VERCEL_OIDC_TOKEN
  if (!gatewayToken) throw new Error('The AI service is not configured for this deployment yet.')
  const response = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + gatewayToken, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature: 0.65,
      max_tokens: 850,
      ...(responseFormat ? { response_format: responseFormat } : {}),
    }),
  })
  const payload = await response.json()
  if (!response.ok) throw new Error(payload?.error?.message || 'The AI provider could not complete this request.')
  return payload?.choices?.[0]?.message?.content || ''
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' })
  if (!SUPABASE_URL || !SUPABASE_KEY) return res.status(503).json({ error: 'Supabase is not configured.' })

  const accessToken = String(req.headers.authorization || '').replace(/^Bearer\\s+/i, '')
  const user = accessToken ? await getUser(accessToken) : null
  const requestedDemoId = String(req.body?.demoMemberId || '')
  const demoMode = await isDemoMember(requestedDemoId)
  const actorId = demoMode ? requestedDemoId : user?.id
  if (!actorId) return res.status(401).json({ error: 'Choose a demo member to use the SkillSwap study tools.' })

  try {
    const action = req.body?.action
    if (action === 'ask') {
      const message = String(req.body?.message || '').trim().slice(0, 1200)
      if (!message) return res.status(400).json({ error: 'Enter a question first.' })
      if (demoMode) {
        await rpc('consume_demo_ai_chat_quota', { p_member_id: actorId })
      } else {
        await rpc('consume_ai_chat_quota', {}, accessToken)
      }
      const answer = await askModel(req, [
        { role: 'system', content: 'You are SkillSwap Study Buddy, a concise, encouraging tutor for college students. Explain concepts clearly with short examples. Ask a follow-up only when necessary. Never claim a student earned credits from a chat. Keep answers useful and under 220 words.' },
        { role: 'user', content: message },
      ])
      return res.status(200).json({ answer })
    }

    if (action !== 'generate') return res.status(400).json({ error: 'Unknown AI action.' })
    const topic = String(req.body?.topic || '').trim().slice(0, 60)
    if (!topic) return res.status(400).json({ error: 'Choose a topic for your question.' })
    const secret = process.env.SKILLSWAP_QUIZ_SIGNING_SECRET
    if (!secret) return res.status(503).json({ error: 'The quiz reward service is not configured yet.' })

    const raw = await askModel(req, [
      { role: 'system', content: 'Create one accurate, fair, college-student-level multiple-choice question. Return only a JSON object with keys question (string), options (array of exactly four short strings), correctAnswer (one exact option string), and explanation (string). The correctAnswer must exactly match one of options. Avoid ambiguous wording and make the question independently answerable.' },
      { role: 'user', content: 'Create a fresh question about: ' + topic + '. Do not repeat a generic definition question if a practical question is possible.' },
    ], { type: 'json_object' })

    let parsed
    try { parsed = JSON.parse(raw) } catch { throw new Error('The AI returned an invalid question. Please generate another.') }
    const options = Array.isArray(parsed.options) ? parsed.options.map(x => String(x).trim()).slice(0, 4) : []
    const question = String(parsed.question || '').trim()
    const correctAnswer = String(parsed.correctAnswer || '').trim()
    const explanation = String(parsed.explanation || '').trim()
    if (!question || options.length !== 4 || !options.includes(correctAnswer) || !explanation) {
      throw new Error('The AI question did not pass validation. Please try again.')
    }

    const nonce = randomUUID()
    const signature = createHmac('sha256', secret).update(actorId + '|' + nonce + '|' + correctAnswer).digest('hex')
    const payload = {
      p_nonce: nonce,
      p_topic: topic,
      p_question: question,
      p_options: options,
      p_correct_answer: correctAnswer,
      p_explanation: explanation,
      p_signature: signature,
    }
    const attemptId = demoMode
      ? await rpc('create_demo_quiz_attempt', { p_member_id: actorId, ...payload })
      : await rpc('create_quiz_attempt', payload, accessToken)
    return res.status(200).json({ attemptId, topic, question, options, explanation })
  } catch (error) {
    const message = error?.message || 'The AI service is temporarily unavailable.'
    const status = /daily|limit reached/i.test(message) ? 429 : 500
    return res.status(status).json({ error: message })
  }
}
