# RailLaw Arena – Railway Chief Law Assistant (CLA) MCQ PWA

Gamified, mobile-first, offline-ready MCQ platform (HTML + CSS + vanilla JS + IndexedDB). Static hosting only.

## Deploy (GitHub Pages)
1. Repo → Settings → Pages → Source: branch `main`, folder `/ (root)`.
2. Site URL: `https://lakhilohia.github.io/upscapp/` (update in Admin → Payment/VIP & SEO if different; also `robots.txt`, `sitemap.xml`, canonical in `index.html`).
3. **Cashfree form** (`payments.cashfree.com/forms/railway`) → Settings → Return/Redirect URL: `https://lakhilohia.github.io/upscapp/?payment=success`

## Flow
Register (name, mobile, email, city) → 10 free MCQs (+2 for WhatsApp share) → paywall ₹200/9 days → Cashfree → returns with `?payment=success` → "Join VIP WhatsApp Group" → user returns to tab → VIP auto-activates for 9 days (HUD countdown) → auto-locks on expiry → renew.

## Admin (`#/admin`, footer link)
Tabs: CRM (stats, abandoned leads with WhatsApp/Call, Excel/PDF/CSV export) · Payment/VIP · SEO/GEO · Ads (4 slots) · Code (HTML/CSS/JS + Reset; `?safe=1` recovery) · Backlinks · Questions (OpenAI-compatible AI generator, import/export JSON) · Publish.

**Edits stay in the admin's browser until Publish** (writes `site-config.json` via GitHub API with a fine-grained token, or download & upload manually). API keys/tokens are never published.

## See ALL users in CRM
IndexedDB is per-browser. To collect leads from every visitor: deploy `docs/apps-script.gs` as a Google Apps Script web app → paste URL in Admin → Payment/VIP → Lead Webhook, set same key in "Sheet read key" → Publish.

## Content
- `js/questions.js` – 107 seed MCQs (exam-pattern, not verbatim official papers) across 10 subjects.
- FAQ (static, crawlable): edit `tools/faq-data.js` → `node tools/build-faq.js`.

## Known limits (static site, no backend)
- Payment is NOT server-verified: anyone can open `?payment=success`. For real verification add a Cashfree webhook + backend (e.g. Cloudflare Worker).
- Admin login is client-side (password stored only as SHA-256 hash), not true security; admin data is local.
- VIP is per device/browser.
