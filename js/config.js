/* Default site config. Admin edits are published to site-config.json (overrides these for all users). */
window.CLA_DEFAULTS = {
  brand: "RailLaw Arena",
  tagline: "Railway Chief Law Assistant (CLA) MCQ Battle Arena",
  paymentUrl: "https://payments.cashfree.com/forms/railway",
  price: 200,
  validityDays: 9,
  waGroupUrl: "https://chat.whatsapp.com/L9MCaT4KzDAIV48XjbXtC7?s=cl&p=a&mlu=4&ilr=4&iam=2",
  freeLimit: 10,
  referralBonus: 2,
  siteUrl: "", /* empty = current domain (Netlify/GitHub/custom) */
  paywallHeadline: "UNLOCK VIP PASS",
  paywallValue: "Full question bank + daily new MCQs + unlimited Arena + Mock Tests",
  socialProof: "Law aspirants are battling in the Arena right now",
  leadWebhook: "",
  seo: {
    title: "Railway Chief Law Assistant (CLA) MCQ 2026 | RRB Law Assistant Mock Test & PYQ-Pattern Quiz",
    description: "Free Railway Chief Law Assistant (CLA) MCQ practice: Railways Act 1989, RCT Act 1987, D&A Rules 1968, Constitution, Labour Laws, CPC, BNS/BNSS/BSA, Rajbhasha. Instant answers with section-wise explanations.",
    keywords: "RRB Chief Law Assistant Syllabus 2026, Railway CLA Previous Year Paper, RRC LDCE GDCE Law Officer MCQ, Railways Act 1989 Quiz, D&A Rules 1968 MCQ, RRB Law Assistant Preparation",
    canonical: "", /* empty = current domain */
    ogImage: "",
    extraJsonLd: ""
  },
  ads: {
    header: { on: false, html: "" },
    infeed: { on: false, html: "" },
    sidebar: { on: false, html: "" },
    footer: { on: false, html: "" }
  },
  backlinks: [],
  custom: { css: "", html: "", htmlPos: "footer", js: "" },
  questions: []
};
