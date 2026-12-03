# Telecom Act 2023 MCQ Arena

2,254 MCQs on the **Telecommunications Act, 2023 (Act 44 of 2023)** in game mode — generated only from the bare-Act text (India Code copy in `src/act-source.txt`). Schedule penalty amounts are not in that source, so no question asks for them.

## What's inside
- `public/index.html` — single self-contained file (CSS, JS, question bank inlined; no CDN). Offline PWA via `public/sw.js`.
- Game modes: Quick 10, Survival (3 lives), Blitz 60s, UPSC statements, Section Sprint, Practice by type, Review mistakes, Daily 20. XP, streaks, badges.
- Access: **no free trial**. Each device gets **10 free questions** (Quick 10), then only a paid Day Pass **₹1 = 1 day** (₹9 = 9 days) unlocks. Admin bypasses all locks.
- A pass unlocks only after verified payment (Cashfree verify/webhook, admin-approved UTR, VIP code, Hermes push) and is bound to the device that paid: typing someone else's mobile number does not unlock. Free-question count is kept in the browser, so it is a soft limit (clearing site data resets it).
- Payment auto-sync: Cashfree order verify on return, signed webhook, phone-based polling (5 s while paying), cross-tab sync, Hermes push endpoint, optional Hermes poll URL, optional (insecure, default OFF) return-URL auto-approve.
- Fallback: UTR submit + WhatsApp screenshot link → admin approves → user unlocks automatically. VIP codes.
- Admin Studio: live analytics (online now, views, logins, revenue), visitors (name/phone/address, CSV, delete), payments, Blogger-style site editor (HTML/CSS/JS, live preview, publish), posts CMS, ads toggle + ad code, Providers & Custom Endpoints (OpenAI-compatible / Responses / Anthropic / MCP — test, discover models/tools, run MCP tool), AI Studio, test tools.
- Legal & Privacy tab: DPDP Act 2023 privacy policy, refund policy, terms, disclaimer, grievance officer.
- Default mode **English + Hinglish**: every question shows English + Hinglish (legal terms kept in English); answer options bilingual where meaningful (Act names, dates, section numbers stay English); Home, modes, payment box and Legal page also English + Hinglish. Other UI languages: English, हिन्दी, অসমীয়া, राजस्थानी, اردو, संस्कृतम्.

## Deploy (Netlify — Git/CLI deploy, NOT drag-and-drop, because of the function)
1. Push repo, "Add new site → Import from Git". Build command `node build.js`, publish `public` (already in `netlify.toml`).
2. Environment variables (leave "Contains secret values" unticked on free plan; redeploy after adding):
   - `ADMIN_USER`, `ADMIN_PASSWORD`, `TOKEN_SECRET` (any long random string)
   - `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY`, `CASHFREE_ENV=sandbox` (then `production` after KYC), `SITE_URL=https://your-site`
   - `PRICE_PER_DAY=1`
   - `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` (without these, data is in memory and is lost — demo only)
   - Optional: `HERMES_SECRET`, `OMNIROUTER_API_KEY`, `OMNIROUTER_BASE_URL`, `OMNIROUTER_MCP_URL`, `GEMINI_API_KEY`, `CUSTOM_PROVIDER_API_KEY`
3. Supabase SQL:
   ```sql
   create table docs (col text not null, id text not null, data jsonb, primary key (col, id));
   alter table docs enable row level security; -- service key bypasses RLS; no public policies
   ```
4. Cashfree dashboard: whitelist domain; add webhook `https://your-site/api/webhook/cashfree` (Payment Success). Test paid / failed / cancelled in sandbox.
5. Hermes push (your automation): `POST /api/hermes/push` header `x-hermes-secret: $HERMES_SECRET`, body `{"phone":"98xxxxxxxx","amount":9,"ref":"UTR123"}` → 9 days.

## Local
`npm run dev` → http://localhost:8888 (API runs in memory). `npm test` runs API mock tests + Chromium end-to-end (incl. offline reload).

## Honest limits
- The paywall is a soft gate: content ships to the browser; server verification protects the unlock, not the bytes.
- Offline admin login checks a SHA-256 hash embedded in the page (built from `ADMIN_USER`/`ADMIN_PASSWORD` at build time; defaults to the requested credentials). Set different values in Netlify env and rebuild for production.
- `pay/sync` unlocks by mobile number; anyone who knows a paid number could sync that pass. Fine for ₹1 passes; tie to OTP if prices grow.
- Cashfree Payment *Forms* (no-code links) are not order-verified by this code; they rely on Hermes push / UTR approval.
- AdMob is for native apps; on the web use AdSense code in the Ad code box.
