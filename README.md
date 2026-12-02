# RailLaw Arena – Railway Chief Law Assistant (CLA) MCQ PWA

Gamified, mobile-first, offline-ready MCQ platform (HTML + CSS + vanilla JS + IndexedDB). Static hosting only.

## Deploy (GitHub Pages)
1. Repo → Settings → Pages → Source: branch `main`, folder `/ (root)`.
2. Netlify: drag `raillaw-arena-netlify.zip` contents to app.netlify.com/drop – see NETLIFY-HOSTING-GUIDE.md.
3. **Cashfree form** (`payments.cashfree.com/forms/railway`) → Settings → Return/Redirect URL: `https://lakhilohia.github.io/upscapp/?payment=success`

## Flow
Register (name, mobile, email, city) → 10 free MCQs (+2 for WhatsApp share) → paywall ₹200/9 days → Cashfree → returns with `?payment=success` → "Join VIP WhatsApp Group" → user returns to tab → VIP auto-activates for 9 days (HUD countdown) → auto-locks on expiry → renew.

## Admin console (`admin.html`, footer link)
Sections: Dashboard · Users & leads (Excel/PDF/CSV) · Theme HTML editor (edit any site file with CodeMirror, preview, commit to GitHub) · Custom code · SEO & GEO · Ad slots · Backlinks · Questions (CSV editor, AI generator, bank) · Payment & VIP · API keys (local-only vault) · Publish.

Design: railway-signal system (Russo One + Chakra Petch, SVG icons), built following pbakaus/impeccable, Leonxlnx/taste-skill, nextlevelbuilder/ui-ux-pro-max-skill and anthropics/skills frontend-design guidance; axe-core clean in dark & light.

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
