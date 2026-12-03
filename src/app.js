/* Telecom Act 2023 MCQ Arena — client */
(function () {
'use strict';
var $ = function (id) { return document.getElementById(id); };
var INIT_URL = location.href;
var API = '/api/';
var LS = { st: 'ta_state', set: 'ta_settings', posts: 'ta_posts', adm: 'ta_admin' };
var Q = TA.Q;
function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
function save(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
var S = load(LS.st, {});
if (S.trialStart == null) { S.trialStart = Date.now(); S.xp = 0; S.best = {}; S.seen = {}; S.wrong = {}; S.badges = []; S.sid = rand(); save(LS.st, S); }
var DEF_SET = { trialHours: 24, freeCount: 120, price: 1, cfFormUrl: 'https://payments.cashfree.com/forms/REALWEALTH' };
var SET = Object.assign({}, DEF_SET, load(LS.set, {}));
var ADM = load(LS.adm, null); // {token|null, local:true, exp}
if (ADM && ADM.exp < Date.now()) { ADM = null; localStorage.removeItem(LS.adm); }
function persist() { save(LS.st, S); }
function rand() { var a = new Uint8Array(10); crypto.getRandomValues(a); return Array.from(a, function (b) { return b.toString(16).padStart(2, '0'); }).join(''); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function toast(m, ms) { var t = $('toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(t._h); t._h = setTimeout(function () { t.style.display = 'none'; }, ms || 3500); }
function api(path, opt) {
  opt = opt || {}; var h = { 'Content-Type': 'application/json' };
  if (ADM && ADM.token) h.Authorization = 'Bearer ' + ADM.token;
  return fetch(API + path, { method: opt.method || (opt.body ? 'POST' : 'GET'), headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined })
    .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || ('HTTP ' + r.status)); return j; }); });
}
window.copyText = function (t) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('Copied'); }, function () { prompt('Copy:', t); }); };

// ---------------- i18n (UI labels; questions remain in English as per the official text) ----------------
var L = {
  en: { n: 'English' },
  hi: { n: 'हिन्दी', home: 'होम', play: 'खेलें', pass: 'डे पास', updates: 'अपडेट', legal: 'कानूनी व गोपनीयता', admin: 'एडमिन', back: 'वापस', start: 'खेलना शुरू करें', buy: 'डे पास लें', login: 'विज़िटर लॉगिन', name: 'नाम', phone: 'मोबाइल (10 अंक)', address: 'पता / शहर', loginBtn: 'लॉगिन', access: 'आपकी पहुँच', stats: 'आपके आँकड़े', next: 'अगला', quit: 'बंद करें' },
  hng: Object.assign({ n: 'English + Hinglish' }, HG.UI),
  as: { n: 'অসমীয়া', home: 'ঘৰ', play: 'খেলক', pass: 'ডে পাছ', updates: 'আপডেট', legal: 'আইন আৰু গোপনীয়তা', admin: 'এডমিন', back: 'উভতি যাওক', start: 'খেল আৰম্ভ কৰক', buy: 'ডে পাছ লওক', login: 'আগন্তুক লগইন', name: 'নাম', phone: 'মোবাইল (১০ অংক)', address: 'ঠিকনা / চহৰ', loginBtn: 'লগইন', access: 'আপোনাৰ প্ৰৱেশ', stats: 'আপোনাৰ পৰিসংখ্যা', next: 'পৰৱৰ্তী', quit: 'বন্ধ কৰক' },
  rj: { n: 'राजस्थानी', home: 'घर', play: 'खेलो', pass: 'डे पास', updates: 'नुवा समाचार', legal: 'कानूनी', admin: 'एडमिन', back: 'पाछा', start: 'खेलणो सरू करो', buy: 'डे पास लेवो', login: 'लॉगिन', name: 'नाम', phone: 'मोबाइल (10 अंक)', address: 'ठिकाणो / सहर', loginBtn: 'लॉगिन', access: 'थारी पहुँच', stats: 'थारा आँकड़ा', next: 'आगलो', quit: 'बंद करो' },
  ur: { n: 'اردو', home: 'ہوم', play: 'کھیلیں', pass: 'ڈے پاس', updates: 'اپڈیٹس', legal: 'قانونی و رازداری', admin: 'ایڈمن', back: 'واپس', start: 'کھیل شروع کریں', buy: 'ڈے پاس لیں', login: 'وزیٹر لاگ ان', name: 'نام', phone: 'موبائل (10 ہندسے)', address: 'پتہ / شہر', loginBtn: 'لاگ ان', access: 'آپ کی رسائی', stats: 'آپ کے اعداد', next: 'اگلا', quit: 'بند کریں' },
  sa: { n: 'संस्कृतम्', home: 'गृहम्', play: 'क्रीडतु', pass: 'दिनपत्रम्', updates: 'नूतनवार्ताः', legal: 'विधिः गोपनीयता च', admin: 'प्रशासकः', back: 'पृष्ठतः', start: 'क्रीडाम् आरभताम्', buy: 'दिनपत्रं स्वीकरोतु', login: 'आगन्तुक-प्रवेशः', name: 'नाम', phone: 'दूरवाणी (10 अङ्काः)', address: 'सङ्केतः / नगरम्', loginBtn: 'प्रविशतु', access: 'भवतः प्रवेशः', stats: 'भवतः साङ्ख्यिकी', next: 'अग्रिमम्', quit: 'समापयतु' }
};
function applyLang(code) {
  var d = L[code] || L.en; S.lang = code; persist(); document.body.classList.toggle('bi', code === 'hng');
  document.documentElement.lang = code === 'hng' || code === 'rj' ? 'hi' : code; document.documentElement.dir = code === 'ur' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i]').forEach(function (el) { var k = el.getAttribute('data-i'); if (!el.dataset.en) el.dataset.en = el.textContent; el.textContent = d[k] || el.dataset.en; });
}
(function () { var sel = $('lang'); Object.keys(L).forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = L[k].n; sel.appendChild(o); }); sel.value = S.lang || 'hng'; sel.onchange = function () { applyLang(sel.value); }; })();

// ---------------- Access model ----------------
function bi() { return (S.lang || 'hng') === 'hng'; }
function isAdmin() { return !!ADM; }
function passActive() { return (S.passUntil || 0) > Date.now() || (S.vipSim === true); }
function trialLeft() { return Math.max(0, S.trialStart + (Number(SET.trialHours) || 0) * 3600e3 - Date.now()); }
function fullAccess() { return isAdmin() || passActive() || trialLeft() > 0; }
function freePool() { var n = Number(SET.freeCount) || 0; return Q.filter(function (q) { return q.id % 19 === 1; }).slice(0, n); }
function fmtDur(ms) { var h = Math.floor(ms / 3600e3), m = Math.floor(ms % 3600e3 / 60e3); return h >= 48 ? Math.floor(h / 24) + ' days ' + (h % 24) + ' h' : h + ' h ' + m + ' m'; }
function renderAccess() {
  var p = $('accessPill'), box = $('accessBox'), bar = $('trialBar');
  if (isAdmin()) { p.className = 'pill adm'; p.textContent = 'ADMIN'; box.innerHTML = 'Admin — all locks bypassed permanently.<span class="hx">Admin — saare lock hamesha ke liye khule.</span>'; bar.style.width = '100%'; }
  else if (passActive()) { p.className = 'pill vip'; p.textContent = 'VIP'; box.innerHTML = S.vipSim ? 'VIP simulation ON (test only)<span class="hx">VIP simulation chalu (sirf test)</span>' : 'Day Pass active — <b>' + fmtDur(S.passUntil - Date.now()) + '</b> left (till ' + new Date(S.passUntil).toLocaleString() + ').<span class="hx">Day Pass chalu hai — ' + fmtDur(S.passUntil - Date.now()) + ' baaki.</span>'; bar.style.width = '100%'; }
  else if (trialLeft() > 0) { var t = trialLeft(); p.className = 'pill'; p.textContent = 'Trial ' + fmtDur(t); box.innerHTML = 'Free trial: <b>' + fmtDur(t) + '</b> left — all modes unlocked.<span class="hx">Free trial ' + fmtDur(t) + ' baaki — saare modes khule hain.</span>'; bar.style.width = (100 * t / ((Number(SET.trialHours) || 1) * 3600e3)) + '%'; }
  else { p.className = 'pill off'; p.textContent = 'FREE'; box.innerHTML = 'Trial over. Free set: ' + freePool().length + ' questions (Quick mode). Get a Day Pass for all ' + Q.length + ' MCQs and all game modes.<span class="hx">Trial khatam. Free me ' + freePool().length + ' sawal (Quick mode). Saare ' + Q.length + ' MCQs aur saare modes ke liye Day Pass lo — ₹' + (SET.price || 1) + ' roz.</span>'; bar.style.width = '0'; }
  $('adminTab').style.display = isAdmin() ? '' : 'none';
  document.querySelectorAll('.price').forEach(function (e) { e.textContent = SET.price || 1; });
  renderModes();
}
function grant(until, token, source) {
  var was = passActive();
  if (until && until > (S.passUntil || 0)) { S.passUntil = until; if (token) S.passToken = token; S.pending = 0; persist(); }
  renderAccess();
  if (!was && passActive()) { toast('✅ Payment synced — VIP unlocked (' + (source || 'auto') + ')', 5000); closeM('mPass'); try { bc && bc.postMessage({ type: 'synced', until: S.passUntil, token: S.passToken }); } catch (e) {} }
}

// ---------------- Navigation + Back (phone back button stays in-app) ----------------
var curTab = 'home';
function go(tab, noPush) {
  if (tab === 'admin' && !isAdmin()) tab = 'home';
  curTab = tab;
  document.querySelectorAll('.pane').forEach(function (p) { p.classList.toggle('on', p.id === 'p-' + tab); });
  document.querySelectorAll('#nav button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === tab); });
  $('backbar').classList.toggle('show', tab !== 'home');
  if (!noPush) history.pushState({ tab: tab }, '', location.pathname + (tab === 'home' ? '' : '#' + tab));
  if (tab === 'updates') loadPosts();
  if (tab === 'legal') renderLegal();
  if (tab === 'admin') admOpen();
  hit(false, tab);
  window.scrollTo(0, 0);
}
window.go = go;
document.querySelectorAll('#nav button').forEach(function (b) { b.onclick = function () { go(b.dataset.tab); }; });
window.addEventListener('popstate', function (e) {
  var open = document.querySelector('.modal.on'); if (open) { open.classList.remove('on'); return; }
  if ($('game').style.display !== 'none' && curTab === 'play') { endGame(true); }
  go((e.state && e.state.tab) || 'home', true);
});
window.closeM = function (id) { $(id).classList.remove('on'); };
function openM(id) { $(id).classList.add('on'); history.pushState({ tab: curTab, modal: id }, ''); }

// ---------------- Visitor login (consent-gated) ----------------
function renderLogin() {
  var u = S.user; $('loginForm').style.display = u ? 'none' : ''; $('loggedIn').style.display = u ? '' : 'none';
  if (u) { $('whoName').textContent = u.name; $('whoPhone').textContent = u.phone; }
}
window.visitorLogin = function () {
  var name = $('lgName').value.trim(), phone = $('lgPhone').value.trim(), addr = $('lgAddr').value.trim();
  if (!name) return toast('Enter your name');
  if (!/^[6-9]\d{9}$/.test(phone)) return toast('Enter a valid 10-digit Indian mobile');
  if (!$('lgConsent').checked) return toast('Please tick consent to continue (DPDP Act, 2023)');
  S.user = { name: name, phone: phone, address: addr, consentAt: Date.now() }; persist(); renderLogin(); toast('Welcome ' + name);
  api('visitor', { body: { name: name, phone: phone, address: addr, consent: true, vid: S.vid } }).then(function (j) { S.vid = j.vid; persist(); }).catch(function () { S.vidPending = true; persist(); });
  syncNow();
};
window.logout = function () { S.user = null; persist(); renderLogin(); };
window.eraseMe = function () {
  if (!confirm('Delete your name, mobile and address from this app and our server? (Your pass on this device stays.)')) return;
  var vid = S.vid; S.user = null; S.vid = null; persist(); renderLogin();
  if (vid) api('visitor/delete', { body: { vid: vid } }).then(function () { toast('Deleted from server'); }, function () { toast('Offline — deleted locally. Contact the Grievance Officer to confirm server deletion.'); });
  else toast('Deleted locally');
};

// ---------------- Analytics ----------------
function hit(view, path) { if (!navigator.onLine) return; api('hit', { body: { sid: S.sid, view: !!view, path: path || curTab } }).catch(function () {}); }
setInterval(function () { if (document.visibilityState === 'visible') hit(false); }, 45000);

// ---------------- Game ----------------
var MODES = [
  { id: 'quick', name: '⚡ Quick 10', d: '10 random questions', h: '10 random sawal', free: true },
  { id: 'survival', name: '❤️ Survival', d: '3 lives, endless, streak bonus', h: '3 jaan, galti tak chalta rahe, streak bonus' },
  { id: 'blitz', name: '⏱️ Blitz 60s', d: 'Answer as many as you can in 60 seconds', h: '60 second me jitne ho sake utne jawab do' },
  { id: 'upsc', name: '🎓 UPSC Statements', d: 'How-many / codes / Statement I–II', h: 'Kitne sahi / codes / Statement I–II wale sawal' },
  { id: 'mistakes', name: '🔁 Review mistakes', d: 'Re-play the ones you got wrong', h: 'Jo galat hue unhe dobara khelo' },
  { id: 'daily', name: '📅 Daily 20', d: 'Same 20 for everyone today', h: 'Aaj sabke liye same 20 sawal' }
];
function renderModes() {
  var full = fullAccess();
  $('modes').innerHTML = MODES.map(function (m) { var lk = !full && !m.free; return '<div class="card mode" onclick="startMode(\'' + m.id + '\')"><span class="lock">' + (lk ? '🔒' : '') + '</span><h3>' + m.name + '</h3><div class="mut small">' + m.d + '<span class="hx">' + m.h + '</span></div></div>'; }).join('');
}
(function () {
  $('grpSel').innerHTML = TA.GROUPS.map(function (g) { return '<option value="' + g.id + '">' + g.name + ' (ss.' + g.from + '–' + g.to + ')</option>'; }).join('');
  var types = {}; Q.forEach(function (q) { types[q.t] = (types[q.t] || 0) + 1; });
  $('typeSel').innerHTML = Object.keys(types).map(function (t) { return '<option>' + esc(t) + '</option>'; }).join('');
  $('bankCount').textContent = Q.length;
})();
function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function seeded(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }
var G = null, timer = null;
window.startMode = function (mode) {
  var full = fullAccess(), pool = full ? Q : freePool();
  if (!full && mode !== 'quick') { toast('🔒 Trial over — get a Day Pass (₹' + (SET.price || 1) + '/day) to unlock'); return openPass(); }
  var list;
  if (mode === 'sprint') list = shuffled(pool.filter(function (q) { return q.g === $('grpSel').value; })).slice(0, 15);
  else if (mode === 'type') list = shuffled(pool.filter(function (q) { return q.t === $('typeSel').value; })).slice(0, 15);
  else if (mode === 'upsc') list = shuffled(pool.filter(function (q) { return /How many|Codes|Statements I/.test(q.t); })).slice(0, 15);
  else if (mode === 'mistakes') { list = shuffled(pool.filter(function (q) { return S.wrong[q.id]; })).slice(0, 20); if (!list.length) return toast('No mistakes yet 🎉'); }
  else if (mode === 'daily') { var d = new Date(); var r = seeded(d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate()); list = pool.slice().sort(function () { return r() - 0.5; }).slice(0, 20); }
  else if (mode === 'quick') list = shuffled(pool).slice(0, 10);
  else list = shuffled(pool);
  if (!list.length) return toast('No questions in this set');
  G = { mode: mode, list: list, i: 0, score: 0, streak: 0, maxStreak: 0, right: 0, lives: mode === 'survival' ? 3 : null, end: mode === 'blitz' ? Date.now() + 60000 : null };
  $('modePick').style.display = 'none'; $('result').style.display = 'none'; $('game').style.display = '';
  $('hMode').textContent = (MODES.find(function (m) { return m.id === mode; }) || { name: mode === 'sprint' ? '📚 Sprint' : '🎯 Practice' }).name;
  clearInterval(timer); if (G.end) timer = setInterval(tick, 250);
  if (curTab !== 'play') go('play');
  showQ();
};
function tick() { if (!G || !G.end) return; var l = Math.max(0, G.end - Date.now()); $('hTime').textContent = '⏱ ' + Math.ceil(l / 1000) + 's'; if (l <= 0) endGame(); }
function showQ() {
  var q = G.list[G.i]; G.answered = false;
  $('qMeta').textContent = '#' + q.id + ' · ' + q.t + ' · Section ' + q.s + ' — ' + (TA.SEC[q.s] || '');
  $('qText').innerHTML = esc(q.q) + (bi() && q.hq ? '<span class="hq">' + esc(q.hq) + '</span>' : '');
  $('opts').innerHTML = q.o.map(function (o, i) { return '<button class="opt" data-i="' + i + '">' + String.fromCharCode(65 + i) + '. ' + esc(o) + (bi() && q.ho && q.ho[i] && q.ho[i] !== o ? '<span class="oh">' + esc(q.ho[i]) + '</span>' : '') + '</button>'; }).join('');
  $('opts').querySelectorAll('.opt').forEach(function (b) { b.onclick = function () { answer(Number(b.getAttribute('data-i'))); }; });
  $('exp').style.display = 'none'; $('nextBtn').style.display = 'none'; $('aiBtn').style.display = 'none';
  hud();
}
function hud() {
  $('hScore').textContent = G.score; $('hStreak').textContent = G.streak;
  $('hLives').textContent = G.lives != null ? '❤️'.repeat(G.lives) + '🖤'.repeat(3 - G.lives) : '';
  $('hLives').style.display = G.lives != null ? '' : 'none'; $('hTime').style.display = G.end ? '' : 'none';
  $('hProg').textContent = (G.i + 1) + (G.mode === 'survival' || G.mode === 'blitz' ? '' : '/' + G.list.length);
  $('hBar').style.width = (G.mode === 'survival' || G.mode === 'blitz' ? Math.min(100, G.streak * 10) : 100 * G.i / G.list.length) + '%';
}
function answer(i) {
  if (G.answered) return; G.answered = true;
  var q = G.list[G.i], ok = i === q.a, btns = $('opts').querySelectorAll('.opt');
  btns[q.a].classList.add('good'); if (!ok) btns[i].classList.add('wrong');
  S.seen[q.id] = 1;
  if (ok) { G.streak++; G.right++; G.maxStreak = Math.max(G.maxStreak, G.streak); G.score += 10 + Math.min(20, 2 * (G.streak - 1)); delete S.wrong[q.id]; if (navigator.vibrate) navigator.vibrate(15); }
  else { G.streak = 0; S.wrong[q.id] = 1; if (G.lives != null) G.lives--; if (navigator.vibrate) navigator.vibrate([40, 40, 40]); }
  $('exp').innerHTML = (ok ? '<b class="ok">✔ Correct' + (bi() ? ' / Sahi jawab' : '') + '</b>' : '<b class="bad">✘ Wrong' + (bi() ? ' / Galat' : '') + '</b> — answer' + (bi() ? ' / sahi jawab' : '') + ': <b>' + esc(q.o[q.a]) + '</b>') + '<br><span class="small">📖 ' + esc(q.n) + '</span>';
  $('exp').style.display = ''; $('aiBtn').style.display = (isAdmin() || (passActive() && S.passToken)) && navigator.onLine ? '' : 'none';
  persist(); hud();
  if (G.mode === 'blitz') return setTimeout(nextQ, ok ? 350 : 900);
  if (G.lives === 0) return setTimeout(endGame, 900);
  $('nextBtn').style.display = '';
}
window.nextQ = function () { G.i++; if (G.i >= G.list.length) { if (G.mode === 'survival' || G.mode === 'blitz') { G.list = G.list.concat(shuffled(fullAccess() ? Q : freePool())); } else return endGame(); } showQ(); };
window.endGame = function (silent) {
  clearInterval(timer); if (!G) return;
  var g = G; G = null; S.xp = (S.xp || 0) + g.score; S.best[g.mode] = Math.max(S.best[g.mode] || 0, g.score);
  var newB = []; function badge(id, n, cond) { if (cond && S.badges.indexOf(id) < 0) { S.badges.push(id); newB.push(n); } }
  badge('first', '🎖 First game', true); badge('s10', '🔥 Streak 10', g.maxStreak >= 10); badge('s25', '🌋 Streak 25', g.maxStreak >= 25);
  badge('x1k', '💎 1000 XP', S.xp >= 1000); badge('seen500', '📘 500 seen', Object.keys(S.seen).length >= 500); badge('seen2k', '🏛 2000 seen', Object.keys(S.seen).length >= 2000);
  persist(); renderStats();
  $('game').style.display = 'none'; $('modePick').style.display = '';
  if (silent === true) return;
  var answered = g.i + (g.answered ? 1 : 0);
  $('result').style.display = ''; $('result').innerHTML = '<h2>Game over</h2><div class="hud"><span>⭐ ' + g.score + '</span><span>✔ ' + g.right + '/' + answered + '</span><span>🔥 best streak ' + g.maxStreak + '</span><span>XP ' + S.xp + '</span></div>' + (newB.length ? '<p>New badges: ' + newB.join(' ') + '</p>' : '') + '<div class="row" style="margin-top:10px"><button class="btn" onclick="startMode(\'' + g.mode + '\')">Play again</button><button class="btn alt" onclick="this.closest(\'.card\').style.display=\'none\'">Close</button></div>';
};
function renderStats() {
  var seen = Object.keys(S.seen || {}).length;
  $('myStats').innerHTML = 'XP <b>' + (S.xp || 0) + '</b> · Level <b>' + (Math.floor((S.xp || 0) / 200) + 1) + '</b><br>Seen ' + seen + '/' + Q.length + ' · Mistakes to review ' + Object.keys(S.wrong || {}).length + '<br>Best: ' + Object.keys(S.best || {}).map(function (k) { return k + ' ' + S.best[k]; }).join(', ');
  $('badges').innerHTML = (S.badges || []).map(function (b) { return '<span class="badge">' + b + '</span>'; }).join('');
}
window.aiExplain = function () {
  var q = G && G.list[G.i]; if (!q) return;
  $('aiBtn').disabled = true; $('exp').insertAdjacentHTML('beforeend', '<div id="aiAns" class="small mut">🤖 thinking…</div>');
  api('ai', { body: { passToken: S.passToken, prompt: 'Explain briefly why the answer is correct, citing the section of the Telecommunications Act, 2023.\nQ: ' + q.q + '\nOptions: ' + q.o.join(' | ') + '\nAnswer: ' + q.o[q.a] + '\nSource note: ' + q.n } })
    .then(function (j) { $('aiAns').textContent = '🤖 ' + j.text + ' (' + j.provider + ')'; }, function (e) { $('aiAns').textContent = '🤖 ' + e.message; })
    .then(function () { $('aiBtn').disabled = false; });
};

// ---------------- Payments & auto-sync ----------------
var bc = null; try { bc = new BroadcastChannel('ta_pay'); bc.onmessage = function (e) { onPayMsg(e.data); }; } catch (e) {}
window.addEventListener('storage', function (e) { if (e.key === LS.st) { var n = load(LS.st, {}); if ((n.passUntil || 0) > (S.passUntil || 0)) grant(n.passUntil, n.passToken, 'other tab'); } });
window.addEventListener('message', function (e) { if (e.origin === location.origin) onPayMsg(e.data); });
function onPayMsg(d) {
  if (!d || typeof d !== 'object') return;
  if (d.type === 'synced' && d.until) grant(d.until, d.token, 'other tab');
  if (d.type === 'hermes-sim' && isAdmin()) grant(Math.max(Date.now(), S.passUntil || 0) + (d.days || 1) * 86400e3, null, 'Hermes simulation');
}
function phone() { return S.user && S.user.phone; }
function payStatus(m) { $('payStatus').innerHTML = m; }
window.openPass = function () {
  $('cfFormRow').style.display = SET.cfFormUrl ? '' : 'none'; if (SET.cfFormUrl) { $('cfFormLink').href = SET.cfFormUrl; $('cfFormLink').onclick = function () { if (!phone()) { toast('Pehle Home par mobile se login karein / Login first'); } S.pending = Date.now(); persist(); payStatus('Cashfree form naye tab me khula. Payment ke baad yahan wapas aayein — auto-check chal raha hai. Unlock na ho to UTR neeche submit karein.'); syncLoop(); }; }
  $('upiRow').style.display = SET.upiId ? '' : 'none'; $('upiId').textContent = SET.upiId || '';
  $('waLink').href = SET.waGroup || '#'; $('waLink').style.display = SET.waGroup ? '' : 'none';
  calcAmt();
  payStatus(phone() ? 'Paying for <b>' + esc(phone()) + '</b>. After payment this page unlocks automatically.' : '⚠ Login with your mobile on Home first, so the payment can sync to you.');
  openM('mPass'); syncLoop();
};
function calcAmt() { var d = Math.max(1, Math.min(365, parseInt($('pDays').value, 10) || 1)); $('pAmt').textContent = d * (SET.price || 1); return d; }
$('pDays').oninput = calcAmt;
function loadScript(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { no(new Error('Could not load Cashfree SDK')); }; document.head.appendChild(s); }); }
window.payCashfree = function () {
  if (!phone()) { closeM('mPass'); go('home'); return toast('Login with name + mobile first'); }
  if (!navigator.onLine) return payStatus('📴 You are offline. Payment needs internet; the rest of the app works offline.');
  var days = calcAmt(); payStatus('Creating secure order…');
  api('pay/create', { body: { phone: phone(), days: days } })
    .then(function (j) {
      S.pending = Date.now(); S.lastOrder = j.order_id; persist();
      return loadScript('https://sdk.cashfree.com/js/v3/cashfree.js').then(function () { return Cashfree({ mode: j.mode }).checkout({ paymentSessionId: j.payment_session_id, redirectTarget: '_self' }); });
    })
    .catch(function (e) { payStatus('⚠ ' + esc(e.message) + '<br>Gateway unavailable here (preview / no backend). Use the Payment Form, UTR + WhatsApp, or a VIP code below — the app keeps checking automatically.'); });
};
window.syncNow = function (manual) {
  if (!phone() || !navigator.onLine) { if (manual) toast(phone() ? 'Offline' : 'Login first'); return Promise.resolve(); }
  var jobs = [api('pay/sync?phone=' + phone()).then(function (j) { if (j.paid) grant(j.until, j.token, 'server'); else if (manual) toast('No payment found yet'); }).catch(function () { if (manual) toast('Server not reachable'); })];
  if (SET.hermesPollUrl && /^https:\/\//.test(SET.hermesPollUrl)) jobs.push(fetch(SET.hermesPollUrl + (SET.hermesPollUrl.indexOf('?') < 0 ? '?' : '&') + 'phone=' + phone()).then(function (r) { return r.json(); }).then(function (j) { if (j && (j.paid === true || j.status === 'PAID')) { var until = j.until || (Date.now() + (Number(j.days) || 1) * 86400e3); grant(until, null, 'Hermes'); } }).catch(function () {}));
  return Promise.all(jobs);
};
var syncT = null;
function syncLoop() {
  clearTimeout(syncT);
  var fast = $('mPass').classList.contains('on') || (S.pending && Date.now() - S.pending < 30 * 60e3);
  syncT = setTimeout(function () { if (!passActive() || fast) syncNow(); syncLoop(); }, fast ? 5000 : 60000);
}
function handleReturn() {
  var u = new URL(INIT_URL), oid = u.searchParams.get('order_id');
  if (oid) {
    var tries = 0;
    (function v() {
      api('pay/verify?order_id=' + encodeURIComponent(oid)).then(function (j) {
        if (j.paid) { grant(j.until, j.token, 'Cashfree verified'); cleanUrl(); }
        else if (++tries < 8) setTimeout(v, 3000); else { toast('Payment not confirmed yet (' + (j.status || '…') + '). We will keep checking.'); cleanUrl(); }
      }).catch(function (e) { if (++tries < 8) setTimeout(v, 3000); else toast(e.message); });
    })();
  }
  var st = (u.searchParams.get('payment_status') || u.searchParams.get('cf_status') || '').toLowerCase();
  if ((st === 'success' || st === 'paid' || new URL(INIT_URL).hash === '#paid') && SET.autoApproveReturn === true) {
    var days = Math.max(1, Math.min(365, parseInt(u.searchParams.get('days'), 10) || 1));
    grant(Math.max(Date.now(), S.passUntil || 0) + days * 86400e3, null, 'return URL (auto-approve)'); cleanUrl();
  }
}
function cleanUrl() { history.replaceState({ tab: curTab }, '', location.pathname); }
window.submitUtr = function () {
  if (!phone()) return toast('Login first');
  var utr = $('pUtr').value.trim(), amt = Number($('pPaid').value);
  if (!/^[A-Za-z0-9]{6,22}$/.test(utr)) return toast('Enter UTR / Reference ID (6–22 letters/digits)');
  if (!(amt >= 1)) return toast('Enter amount paid');
  api('claim', { body: { phone: phone(), name: S.user.name, utr: utr, amount: amt } })
    .then(function (j) { S.pending = Date.now(); persist(); payStatus('✅ ' + esc(j.message)); syncLoop(); }, function (e) { payStatus('⚠ ' + esc(e.message) + (SET.waGroup ? ' — please send the screenshot + UTR on WhatsApp.' : '')); });
  if (SET.waGroup) $('waLink').href = SET.waGroup;
};
window.redeemVip = function () {
  if (!phone()) return toast('Login first');
  api('vip/redeem', { body: { phone: phone(), code: $('pVip').value } }).then(function (j) { grant(j.until, j.token, 'VIP code'); }, function (e) { toast(e.message); });
};

// ---------------- Settings / site (Blogger-style live editing) ----------------
function applySettings() {
  document.documentElement.style.setProperty('--ac', SET.accent || '#0ea5e9');
  if (SET.heroTitle) $('heroTitle').textContent = SET.heroTitle;
  $('notice').style.display = SET.notice ? '' : 'none'; $('notice').innerHTML = SET.notice || '';
  $('customCss').textContent = SET.customCss || '';
  var cb = $('customBlock'); cb.style.display = SET.customHtml ? '' : 'none'; setHtmlRun(cb, SET.customHtml || '');
  var ad = $('adSlot'); ad.style.display = SET.adsOn && SET.adHtml ? '' : 'none'; if (SET.adsOn && SET.adHtml && ad.dataset.v !== SET.adHtml) { ad.dataset.v = SET.adHtml; setHtmlRun(ad, SET.adHtml); }
  if (SET.customJs && !applySettings.ran) { applySettings.ran = true; try { new Function(SET.customJs)(); } catch (e) { console.warn('custom JS', e); } }
  renderAccess();
}
function setHtmlRun(el, html) { el.innerHTML = html; el.querySelectorAll('script').forEach(function (o) { var s = document.createElement('script'); Array.from(o.attributes).forEach(function (a) { s.setAttribute(a.name, a.value); }); s.textContent = o.textContent; o.replaceWith(s); }); }
function fetchSettings() { return api('settings').then(function (j) { SET = Object.assign({}, DEF_SET, j); if (!SET.cfFormUrl) SET.cfFormUrl = DEF_SET.cfFormUrl; save(LS.set, SET); applySettings(); }).catch(function () { applySettings(); }); }

// ---------------- Updates (CMS posts) ----------------
function md(s) { s = esc(s); return s.replace(/^### (.*)$/gm, '<h4>$1</h4>').replace(/^## (.*)$/gm, '<h3>$1</h3>').replace(/^# (.*)$/gm, '<h2>$1</h2>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').replace(/\[(.+?)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\n/g, '<br>'); }
function media(u) { if (!u) return ''; var y = /(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/.exec(u); if (y) return '<iframe width="560" height="315" src="https://www.youtube-nocookie.com/embed/' + y[1] + '" allowfullscreen loading="lazy"></iframe>'; if (/^https:\/\//.test(u)) return '<img src="' + esc(u) + '" alt="" loading="lazy">'; return ''; }
function renderPosts(list) {
  $('posts').innerHTML = list.length ? list.map(function (p) { return '<div class="post"><h3>' + esc(p.title) + '</h3><div class="small mut">' + new Date(p.updated).toLocaleDateString() + '</div>' + media(p.media) + '<div class="pb" data-id="' + esc(p.id) + '"></div></div>'; }).join('') : 'No posts yet.';
  list.forEach(function (p) { var el = $('posts').querySelector('.pb[data-id="' + CSS.escape(p.id) + '"]'); if (!el) return; if (p.mode === 'markdown') el.innerHTML = md(p.body); else if (p.mode === 'code') el.innerHTML = '<pre>' + esc(p.body) + '</pre>'; else setHtmlRun(el, p.body); });
}
function loadPosts() { renderPosts(load(LS.posts, [])); api('posts').then(function (j) { save(LS.posts, j); renderPosts(j); }).catch(function () {}); }

// ---------------- Legal ----------------
function renderLegal() {
  var g = esc(SET.grievanceName || 'Grievance Officer, StudyMadeEase'), m = esc(SET.grievanceEmail || '(set in Admin → Site Editor)');
  $('legalBody').innerHTML = '<h2>Legal &amp; Privacy <span class="hx" style="display:inline">/ Kanooni aur Gopniyata</span></h2><p class="small mut">Last updated: ' + new Date().toISOString().slice(0, 10) + '. General information, not legal advice.</p>' +
  '<h3>1. Privacy Policy (Digital Personal Data Protection Act, 2023)</h3><ul><li><b>Data we collect:</b> name, mobile number, address/city — only when you log in and tick consent; payment reference (UTR/order id) if you pay; anonymous usage counts (page views, session id).</li><li><b>Purpose:</b> login, delivering your Day Pass, payment reconciliation, support. Nothing else. No sale of data.</li><li><b>Consent &amp; withdrawal:</b> consent is taken by an unticked checkbox. You can withdraw any time using <i>Delete my data</i> on Home, which erases your record from our server.</li><li><b>Processors:</b> Cashfree Payments (payment processing; we never see card/UPI PIN), Netlify (hosting), Supabase (database, if enabled).</li><li><b>Security:</b> HTTPS only; personal data readable only by the admin after server-side authentication; API keys held only on the server; data minimisation.</li><li><b>Retention:</b> visitor records kept while your account is active or until you ask for deletion; payment records as required by law.</li><li><b>Your rights:</b> access, correction, erasure, grievance redressal, nomination (DPDP Act ss.11–14).</li><li><b>Grievance Officer:</b> ' + g + ' — ' + m + '. Response within 30 days. You may also approach the Data Protection Board of India.</li><li><b>Children:</b> users under 18 should use the app with a parent/guardian\'s verifiable consent.</li></ul>' +
  '<div class="hx"><b>Hinglish:</b> Hum sirf aapka naam, mobile aur pata lete hain — woh bhi tabhi jab aap login karte waqt consent tick karein. Payment ka UTR/order id aur gumnaam page-view count bhi rakhte hain. Maksad sirf login, Day Pass dena, payment milana aur support hai; data becha nahi jata. Consent kabhi bhi wapas le sakte hain — Home par <i>Delete my data</i> dabayein. Payment Cashfree karta hai (card/UPI PIN hum kabhi nahi dekhte), hosting Netlify, database Supabase. Sab HTTPS par; personal data sirf admin server login ke baad dekh sakta hai. Aapke rights: data dekhna, sudhaarna, mitana, shikayat aur nominee banana (DPDP Act ss.11–14). Grievance Officer 30 din me jawab dega; aap Data Protection Board of India bhi ja sakte hain. 18 saal se kam umar wale parents ki sahmati se use karein.</div><h3>2. Refund &amp; Cancellation Policy</h3><ul><li>Day Pass is a digital service that starts immediately (₹' + (SET.price || 1) + ' per day).</li><li>If money was debited but the pass did not unlock, or you were charged twice, write to the Grievance Officer with the UTR within 7 days — we will unlock or refund to the original payment method within 7 working days of verification.</li><li>Used pass days are not refundable.</li></ul>' +
  '<div class="hx"><b>Hinglish:</b> Day Pass digital service hai jo turant shuru hoti hai (₹' + (SET.price || 1) + ' roz). Paise kat gaye par pass unlock nahi hua, ya do baar kat gaye — to 7 din ke andar UTR ke saath Grievance Officer ko likhein; jaanch ke baad 7 working days me unlock ya original payment method me refund. Jo din use ho gaye unka refund nahi.</div><h3>3. Terms of Use</h3><ul><li>For personal exam preparation. Do not copy the question bank in bulk or attempt to bypass payment.</li><li>Questions are generated from the bare text of the Telecommunications Act, 2023 (India Code). Laws change — always verify with the official text at indiacode.nic.in before relying on any answer.</li><li>References to IPC, CrPC and Evidence Act are as written in the 2023 Act; these are now replaced by BNS, BNSS and BSA respectively.</li></ul>' +
  '<div class="hx"><b>Hinglish:</b> Yeh app apni exam taiyari ke liye hai. Question bank copy karna ya payment bypass karna mana hai. Sawal Telecommunications Act, 2023 ke original text (India Code) se bane hain; kanoon badalte hain, isliye kisi jawab par bharosa karne se pehle indiacode.nic.in par official text check karein. Act me likhe IPC, CrPC aur Evidence Act ab BNS, BNSS aur BSA se badal chuke hain.</div><h3>4. Disclaimer</h3><p>Educational content only; not legal advice and not affiliated with the Government of India, DoT or TRAI.</p>' +
  '<div class="hx"><b>Hinglish:</b> Sirf padhai ke liye; yeh legal advice nahi hai, aur iska Government of India, DoT ya TRAI se koi sambandh nahi.</div><h3>5. Contact</h3><p>' + g + ' — ' + m + '</p>' + '<div class="hx"><b>Hinglish:</b> Sampark / shikayat: ' + g + ' — ' + m + '</div>';
}

// ---------------- Admin ----------------
window.openAdminLogin = function () { $('aMsg').textContent = ''; openM('mAdmin'); };
function sha256(t) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)).then(function (b) { return Array.from(new Uint8Array(b), function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }); }
window.adminLogin = function () {
  var u = $('aUser').value.trim().toLowerCase(), p = $('aPass').value;
  $('aMsg').textContent = 'Checking…';
  api('login', { body: { user: u, pass: p } }).then(function (j) {
    ADM = { token: j.token, exp: Date.now() + 12 * 3600e3 }; done('server');
  }).catch(function (e) {
    if (!crypto.subtle) { $('aMsg').textContent = e.message; return; }
    sha256(u + ':' + p).then(function (h) {
      if (h === window.TA_ADMIN_HASH) { ADM = { token: null, local: true, exp: Date.now() + 12 * 3600e3 }; done('offline (server features unavailable: ' + e.message + ')'); }
      else $('aMsg').textContent = e.message === 'Invalid credentials' || /401/.test(e.message) ? 'Invalid credentials' : 'Invalid credentials (server: ' + e.message + ')';
    });
  });
  function done(how) { save(LS.adm, ADM); closeM('mAdmin'); $('aPass').value = ''; renderAccess(); toast('Admin login — ' + how, 5000); go('admin'); }
};
var admTimer = null;
function admOpen() {
  $('admMode').textContent = ADM && ADM.token ? 'server session' : 'offline admin (local only)';
  ['stHero', 'stAccent', 'stTrial', 'stFree', 'stNotice', 'stAds', 'stAdHtml', 'stHtml', 'stCss', 'stJs', 'stGName', 'stGMail', 'stCfForm', 'stUpi', 'stWa', 'stHermes', 'stAuto'].forEach(function (id) {
    var k = { stHero: 'heroTitle', stAccent: 'accent', stTrial: 'trialHours', stFree: 'freeCount', stNotice: 'notice', stAds: 'adsOn', stAdHtml: 'adHtml', stHtml: 'customHtml', stCss: 'customCss', stJs: 'customJs', stGName: 'grievanceName', stGMail: 'grievanceEmail', stCfForm: 'cfFormUrl', stUpi: 'upiId', stWa: 'waGroup', stHermes: 'hermesPollUrl', stAuto: 'autoApproveReturn' }[id];
    var el = $(id); if (el.type === 'checkbox') el.checked = SET[k] === true; else if (SET[k] != null) el.value = SET[k];
  });
  livePreview(); loadStats(); clearInterval(admTimer); admTimer = setInterval(function () { if (curTab === 'admin') loadStats(); }, 10000);
  api('health').then(function (j) { $('health').textContent = 'Server: DB ' + j.db + ' · Cashfree ' + (j.cashfree ? j.env : 'not configured') + ' · ₹' + j.price + '/day'; }, function (e) { $('health').textContent = 'Server not reachable: ' + e.message; });
}
document.querySelectorAll('#admTabs button').forEach(function (b) { b.onclick = function () {
  document.querySelectorAll('#admTabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
  document.querySelectorAll('#p-admin .sub').forEach(function (s) { s.classList.toggle('on', s.id === 's-' + b.dataset.s); });
  ({ vis: loadVisitors, pay: loadClaims, posts: loadPostList, prov: loadProviders })[b.dataset.s] && ({ vis: loadVisitors, pay: loadClaims, posts: loadPostList, prov: loadProviders })[b.dataset.s]();
}; });
function needServer() { if (!ADM || !ADM.token) { toast('Needs server admin session (online + ADMIN_USER/ADMIN_PASSWORD set on Netlify)'); return true; } return false; }
function loadStats() {
  if (!ADM || !ADM.token) { $('kpis').innerHTML = '<div class="card">Offline admin — live analytics need the server.</div>'; return; }
  api('stats').then(function (s) {
    var k = [['Online now', s.online], ['Views today', s.today], ['Total views', s.total], ['Logins', s.logins], ['Paid orders', s.paid], ['Revenue ₹', s.revenue]];
    $('kpis').innerHTML = k.map(function (x) { return '<div class="card"><div class="mut small">' + x[0] + '</div><div class="kpi">' + x[1] + '</div></div>'; }).join('');
    $('daysTbl').innerHTML = '<b>Live pages:</b> ' + Object.keys(s.pages).map(function (p) { return esc(p) + ' ' + s.pages[p]; }).join(' · ') + '<br><b>Last days:</b> ' + Object.keys(s.days).sort().slice(-14).map(function (d) { return d.slice(5) + ': ' + s.days[d]; }).join(' · ');
  }, function (e) { $('kpis').innerHTML = '<div class="card bad">' + esc(e.message) + '</div>'; });
}
var VIS = [];
window.loadVisitors = function () { if (needServer()) return; api('visitors').then(function (v) { VIS = v; $('visTbl').innerHTML = '<table><tr><th>When</th><th>Name</th><th>Mobile</th><th>Address</th><th></th></tr>' + v.map(function (x) { return '<tr><td>' + new Date(x.at).toLocaleString() + '</td><td>' + esc(x.name) + '</td><td>' + esc(x.phone) + '</td><td>' + esc(x.address) + '</td><td><button class="btn bad sm" onclick="delVisitor(\'' + esc(x.vid) + '\')">Delete</button></td></tr>'; }).join('') + '</table>'; }, function (e) { toast(e.message); }); };
window.delVisitor = function (vid) { if (confirm('Delete this visitor record?')) api('visitors?delete=' + encodeURIComponent(vid)).then(loadVisitors); };
window.exportVisitors = function () { var csv = 'when,name,phone,address\n' + VIS.map(function (x) { return [new Date(x.at).toISOString(), x.name, x.phone, x.address].map(function (c) { return '"' + String(c || '').replace(/"/g, '""') + '"'; }).join(','); }).join('\n'); var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'visitors.csv'; a.click(); };
window.loadClaims = function () { if (!ADM || !ADM.token) return; api('claims').then(function (c) { $('claimTbl').innerHTML = '<table><tr><th>When</th><th>UTR</th><th>Mobile</th><th>₹</th><th>Status</th><th></th></tr>' + c.map(function (x) { return '<tr><td>' + new Date(x.at).toLocaleString() + '</td><td>' + esc(x.utr) + '</td><td>' + esc(x.phone) + '</td><td>' + x.amount + '</td><td>' + x.status + '</td><td>' + (x.status === 'PENDING' ? '<button class="btn sm" onclick="decide(\'' + esc(x.utr) + '\',1,' + (x.days || 1) + ')">Approve ' + (x.days || 1) + 'd</button> <button class="btn bad sm" onclick="decide(\'' + esc(x.utr) + '\',0)">Reject</button>' : '') + '</td></tr>'; }).join('') + '</table>'; }, function (e) { toast(e.message); }); };
window.decide = function (utr, ok, days) { if (ok) days = parseInt(prompt('Days to grant (verify amount in your bank/Cashfree first):', days), 10); if (ok && !days) return; api('claim/decide', { body: { utr: utr, approve: !!ok, days: days } }).then(function () { toast(ok ? 'Approved — user unlocks automatically' : 'Rejected'); loadClaims(); }, function (e) { toast(e.message); }); };
window.makeVip = function () { if (needServer()) return; api('vip/create', { body: { days: $('vipDays').value, uses: $('vipUses').value } }).then(function (j) { $('vipOut').innerHTML = 'Code: <b>' + esc(j.code) + '</b> (' + j.days + ' days) <button class="btn alt sm" onclick="copyText(\'' + esc(j.code) + '\')">Copy</button>'; }, function (e) { toast(e.message); }); };
function collectSettings() {
  return { heroTitle: $('stHero').value, accent: $('stAccent').value, trialHours: Number($('stTrial').value) || 0, freeCount: Number($('stFree').value) || 0, notice: $('stNotice').value, adsOn: $('stAds').checked, adHtml: $('stAdHtml').value, customHtml: $('stHtml').value, customCss: $('stCss').value, customJs: $('stJs').value, grievanceName: $('stGName').value, grievanceEmail: $('stGMail').value, cfFormUrl: $('stCfForm').value.trim(), upiId: $('stUpi').value.trim(), waGroup: $('stWa').value.trim(), hermesPollUrl: $('stHermes').value.trim(), autoApproveReturn: $('stAuto').checked };
}
window.saveSettings = function () {
  var s = collectSettings(); SET = Object.assign(SET, s); save(LS.set, SET); applySettings();
  if (!ADM || !ADM.token) return toast('Saved on this device only (offline admin). Log in online to publish to all visitors.');
  api('settings', { body: s }).then(function () { toast('✅ Published live to all visitors'); }, function (e) { toast('Server: ' + e.message); });
};
window.livePreview = function () { var s = collectSettings(); $('prev').srcdoc = '<style>body{font-family:system-ui;margin:12px}' + (s.customCss || '') + '</style><h2 style="color:' + s.accent + '">' + esc(s.heroTitle) + '</h2>' + (s.notice || '') + (s.customHtml || '') + '<script>' + (s.customJs || '').replace(/<\/script/gi, '<\\/script') + '<\/script>'; };
['stHero', 'stAccent', 'stNotice', 'stHtml', 'stCss', 'stJs'].forEach(function (id) { $(id).addEventListener('input', function () { clearTimeout(livePreview._t); livePreview._t = setTimeout(livePreview, 400); }); });
// posts
var POSTS = [];
function loadPostList() { if (!ADM || !ADM.token) return; api('posts?all=1').then(function (p) { POSTS = p; $('poList').innerHTML = p.map(function (x) { return '<div class="post row"><span>' + esc(x.title) + ' <span class="pill">' + x.status + '</span></span><button class="btn alt sm" onclick="editPost(\'' + esc(x.id) + '\')">Edit</button><button class="btn bad sm" onclick="delPost(\'' + esc(x.id) + '\')">Delete</button></div>'; }).join(''); }); }
window.newPost = function () { ['poId', 'poTitle', 'poMedia', 'poBody'].forEach(function (i) { $(i).value = ''; }); };
window.editPost = function (id) { var p = POSTS.find(function (x) { return x.id === id; }); if (!p) return; $('poId').value = p.id; $('poTitle').value = p.title; $('poMode').value = p.mode; $('poStatus').value = p.status; $('poMedia').value = p.media || ''; $('poBody').value = p.body; };
window.savePost = function () { if (needServer()) return; api('posts', { body: { id: $('poId').value, title: $('poTitle').value, mode: $('poMode').value, status: $('poStatus').value, media: $('poMedia').value, body: $('poBody').value } }).then(function (j) { $('poId').value = j.post.id; toast('Saved'); loadPostList(); }, function (e) { toast(e.message); }); };
window.delPost = function (id) { if (confirm('Delete post?')) api('posts', { body: { delete: true, id: id } }).then(loadPostList); };
// providers
var PROV = null;
function loadProviders() {
  $('mcpJson').textContent = JSON.stringify({ mcpServers: { omnirouter: { type: 'http', url: 'https://YOUR-OMNIROUTER-MCP-URL/mcp', headers: { Authorization: 'Bearer ${OMNIROUTER_API_KEY}' } } } }, null, 2);
  if (!ADM || !ADM.token) { $('provList').innerHTML = '<p class="bad">Needs server admin session.</p>'; return; }
  api('providers').then(function (p) {
    PROV = p;
    $('provList').innerHTML = '<table><tr><th>Name</th><th>Mode</th><th>Model</th><th>Key</th><th></th></tr>' + p.list.map(function (x) { return '<tr><td>' + (p.active === x.id ? '✅ ' : '') + esc(x.name) + '<div class="small mut">' + esc(x.url || '(no URL)') + '</div></td><td>' + esc(x.mode) + '</td><td>' + esc(x.model) + '</td><td>' + (x.secretSet ? '🔑' : '<span class="bad">missing</span>') + '<div class="small mut">' + esc(x.secret) + '</div></td><td><button class="btn sm" onclick="provAct(\'use\',\'' + esc(x.id) + '\')">Use</button> <button class="btn alt sm" onclick="provEdit(\'' + esc(x.id) + '\')">Edit</button> <button class="btn alt sm" onclick="provAct(\'test\',\'' + esc(x.id) + '\')">Test</button> <button class="btn alt sm" onclick="provAct(\'discover\',\'' + esc(x.id) + '\')">Discover</button> <button class="btn bad sm" onclick="provAct(\'delete\',\'' + esc(x.id) + '\')">Delete</button></td></tr>'; }).join('') + '</table>';
  }, function (e) { $('provList').innerHTML = '<p class="bad">' + esc(e.message) + '</p>'; });
}
window.provEdit = function (id) { var x = PROV.list.find(function (p) { return p.id === id; }); $('pvName').value = x.name; $('pvId').value = x.id; $('pvUrl').value = x.url; $('pvMode').value = x.mode; $('pvModel').value = x.model; $('pvSecret').value = x.secret; $('pvCtx').value = x.context || ''; };
window.saveProvider = function () { if (needServer()) return; api('providers', { body: { name: $('pvName').value, id: $('pvId').value, url: $('pvUrl').value, mode: $('pvMode').value, model: $('pvModel').value, secret: $('pvSecret').value, context: $('pvCtx').value } }).then(function () { toast('Saved'); loadProviders(); }, function (e) { toast(e.message, 6000); }); };
function provOut(h) { $('provOut').style.display = ''; $('provOut').innerHTML = h; }
window.provAct = function (act, id) {
  if (act === 'delete' && !confirm('Delete endpoint ' + id + '?')) return;
  provOut('Working…');
  var p = act === 'test' ? api('providers/test', { body: { id: id } }) : act === 'discover' ? api('providers/discover', { body: { id: id } }) : api('providers', { body: act === 'use' ? { use: id } : { delete: id } });
  p.then(function (j) {
    if (act === 'test') provOut('✅ ' + j.ms + ' ms — ' + esc(j.reply));
    else if (act === 'discover') provOut('<b>' + j.kind + '</b>: ' + j.items.map(function (i) { return j.kind === 'tools' ? '<button class="btn alt sm" onclick="mcpRun(\'' + esc(id) + '\',\'' + esc(i.name) + '\')">' + esc(i.name) + '</button>' : '<code>' + esc(i.name) + '</code>'; }).join(' '));
    else { provOut('Done'); loadProviders(); }
  }, function (e) { provOut('<span class="bad">' + esc(e.message) + '</span>'); });
};
window.mcpRun = function (id, tool) { var a = prompt('Arguments JSON for ' + tool, '{}'); if (a == null) return; var args; try { args = JSON.parse(a); } catch (e) { return toast('Bad JSON'); } api('mcp/call', { body: { id: id, tool: tool, args: args } }).then(function (j) { provOut('<pre>' + esc(JSON.stringify(j, null, 2).slice(0, 4000)) + '</pre>'); }, function (e) { provOut(esc(e.message)); }); };
window.aiRun = function () {
  if (needServer()) return;
  var t = $('aiTask').value, p = $('aiPrompt').value;
  var pre = { mcq: 'Write 5 MCQs (4 options, answer, section number) strictly from the bare text of the Telecommunications Act, 2023 on: ', explain: 'Explain in simple words, with section numbers, this part of the Telecommunications Act, 2023: ', post: 'Draft a short blog post (HTML) for law aspirants on: ', free: '' }[t];
  $('aiOut').textContent = 'Running…';
  api('ai', { body: { prompt: pre + p } }).then(function (j) { $('aiOut').textContent = j.text + '\n\n— ' + j.provider + ', ' + j.ms + ' ms. Verify against the bare Act before publishing.'; }, function (e) { $('aiOut').textContent = e.message; });
};
// test tools
window.simulateHermes = function () { if (!isAdmin()) return; var m = { type: 'hermes-sim', days: 1 }; onPayMsg(m); try { bc && bc.postMessage(m); } catch (e) {} toast('Simulated Hermes push: +1 day on this device'); };
window.toggleVipSim = function () { S.vipSim = !S.vipSim; persist(); renderAccess(); toast('VIP simulation ' + (S.vipSim ? 'ON' : 'OFF')); };
window.resetTrial = function () { S.trialStart = Date.now(); persist(); renderAccess(); toast('Trial reset'); };

// ---------------- Online/offline + SW ----------------
function net() { var on = navigator.onLine; $('netPill').textContent = on ? 'online' : 'offline'; $('netPill').className = 'pill' + (on ? '' : ' off'); if (on) { syncNow(); if (S.vidPending && S.user) { S.vidPending = false; persist(); api('visitor', { body: Object.assign({ consent: true }, S.user) }).then(function (j) { S.vid = j.vid; persist(); }).catch(function () {}); } } }
window.addEventListener('online', net); window.addEventListener('offline', net);
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () {});

// ---------------- Boot ----------------
applyLang(S.lang || 'hng'); renderLogin(); renderStats(); applySettings();
if (S.user) { $('lgName').value = S.user.name; $('lgPhone').value = S.user.phone; }
var start = (location.hash || '').replace('#', '');
history.replaceState({ tab: 'home' }, '', location.pathname + location.search);
if (start && start !== 'paid' && document.getElementById('p-' + start)) go(start); else go('home', true);
fetchSettings().then(handleReturn);
hit(true, 'home'); net(); syncLoop();
setInterval(renderAccess, 30000);
})();
