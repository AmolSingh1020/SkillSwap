# SkillSwap

**Knowledge grows when it's shared.**

SkillSwap is a student-to-student skill exchange. Members teach what they know, earn time credits, and spend those credits learning from other students. No cash changes hands.

**Live demo:** https://skill-swap-ten-tawny.vercel.app  
**Landing-page roll number:** by 2601040002 · PW IOI Pune

## Public demo — no sign-in required

The five assessment modules are available to visitors immediately. Use the **Demo Member** selector in the top navigation to switch between fictional members. The selected member's wallet, learner sessions, mentor sessions and credit history follow the selection.

The demo environment is seeded with 20 fictional members, 28 skill offers and weekly availability. Each demo member starts with 10 credits. Marketplace slots are shown for the next seven days; the backend maintains a rolling schedule.

## Required modules

- **Marketplace** — search by offer, subject or mentor; filter by subject, category and level; sort by rating or credit cost. Cards show mentor, subject, skill level, rating/count, duration, credit cost and open-slot count. Fully booked offers cannot be booked.
- **Credit wallet** — current balance, teaching earnings, learning spend and quiz rewards. The balance is calculated from the credit ledger.
- **Session booking** — one learner per slot, immediate learner deduction, unique booking ID and server-side checks for insufficient credits, past/taken/out-of-window slots, three active bookings, overlapping bookings and self-booking.
- **My sessions** — learner and mentor views, booking reference, status, date/time, credits, cancellation and one rating after completion.
- **Mentor Desk** — create offers with a subject, category, level, 30/60-minute duration, 1–5 credit cost and one or more slots in the next seven days. Mentors can complete Booked sessions only after their scheduled start time.

### Credit and booking rules

- Every demo member starts with 10 credits.
- Booking deducts credits immediately; the mentor receives credits only when the session is marked Completed.
- Cancellation is unavailable during the first two hours after a booking is created. After that cooldown, cancelling at least two hours before session start returns 100%; cancelling less than two hours before session start returns 50%, rounded down.
- Cancelled slots reopen. A zero-credit refund is still recorded as a Refund ledger event.
- Ratings are 1–5, one per completed booking. Offer averages retain the seeded rating history and are updated using a weighted average.
- A session remains active until it is Completed or Cancelled.

## Assessment helpers and enhancements

- **Reset demo** restores fictional demo members, seeded offers, 10-credit starting balances, booking/quiz history and open availability. It does not delete real user accounts.
- **Credit history CSV** exports transaction dates, types, amounts, booking references, session titles and quiz topics.
- **Mentor leaderboard** ranks demo mentors by completed sessions, then credits earned.
- **AI Study Buddy** answers on-demand learning questions.
- **AI quiz challenges** award 1 credit for a correct answer, capped at 5 quiz credits per UTC day. The Study Buddy is capped at 15 requests per member per UTC day.

## Suggested evaluator walkthrough

1. Open the live link in a private/incognito window. No sign-in is needed.
2. Search the Marketplace, try subject/category/level filters together, and sort by cost and rating.
3. Switch demo members and book a slot. Check the unique booking ID, wallet deduction and linked credit ledger entry.
4. Try the invalid cases: insufficient credits, own offer, already-taken slot, three active bookings and overlapping time.
5. Cancel a session more than two hours before start and another less than two hours before start. Check the refund amount and reopened slot.
6. Switch to the mentor, complete a session after its start time, and verify the mentor earning. Switch back to the learner and rate once; try rating again.
7. Create a new offer with multiple weekly slots, inspect the Mentor Desk leaderboard, export the credit ledger as CSV, then use Reset demo to restore the starting dataset.
8. Refresh the page and confirm the selected member's balances, offers, bookings and ledger persist.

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

## Deployment and data safety

GitHub `main` is connected to Vercel. The deployed project has its Supabase and AI environment variables configured. The public link is intended to open without authentication.

All seven public database tables have Row Level Security enabled. Demo-only booking and reset functions validate that member IDs belong to fictional demo profiles. Wallet balances are derived from ledger entries; booking, cancellation, completion and rating changes are handled inside database functions. AI quiz answers are signed server-side and the correct answer is not returned to the browser.

Built at PW IOI Pune.
