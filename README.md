# SkillSwap

**Knowledge grows when it's shared.**

SkillSwap is a student-to-student skill exchange. Members teach what they know, earn time credits, and spend those credits learning from other students. No cash changes hands.

## Public experience

- Home, How it works, and Our idea pages are open to everyone.
- Sign up and sign in with email and password.
- The brand includes the project roll number: **by 2601040002**.

## Member workspace

- **Marketplace** — search and filter skill offers, see ratings and open slots, publish offers, and book sessions.
- **My credits** — wallet balance, teaching earnings, learning spend, and AI question challenges.
- **Sessions** — learner and mentor bookings, cancellations, completion, and one-time ratings.
- **Credit history** — the full ledger of welcome credits, bookings, refunds, teaching earnings, and quiz rewards.

New accounts receive 10 welcome credits. Booking, refunds, mentor earnings, and quiz rewards are recorded in the database ledger.

## AI learning tools

- Generate a multiple-choice question about a topic.
- Earn 1 credit for a correct answer, capped at 5 quiz credits per UTC day.
- Ask the built-in SkillSwap Study Buddy for explanations and examples.
- AI tutor usage is limited to 15 requests per member per UTC day.

AI-generated questions are signed server-side before being stored. Correct answers are not exposed to the browser.

## Stack

- React 18 + Vite
- Supabase Auth + Postgres + Row Level Security
- Vercel Functions + Vercel AI Gateway
- Framer Motion + Lucide icons

## Local development

1. Install dependencies with `npm install`.
2. Create a local `.env` file with the public Supabase settings:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
   ```

3. Run `npm run dev`.

The AI question and tutor endpoint also requires server-only `AI_GATEWAY_MODEL` and `SKILLSWAP_QUIZ_SIGNING_SECRET` variables. On Vercel, the function uses the `x-vercel-oidc-token` header. For local development, use `vercel env pull` for the linked project or provide an `AI_GATEWAY_API_KEY`. Never put the signing secret, AI Gateway key, OIDC token, or any service-role key in a `VITE_*` variable or browser code.

## Deployment

The GitHub `main` branch is connected to Vercel. Pushes to `main` trigger a production deployment. The deployed project already has its Supabase and AI environment variables configured.

## Data safety

The database uses RLS on public tables. Wallet and booking mutations are handled by authenticated Postgres functions so balances are derived from the ledger rather than client-side values. The AI reward answer is validated by a signed server-created quiz attempt; the browser cannot award itself credits.

Built at PW IOI Pune.
