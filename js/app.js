/* RailLaw Arena – core app (vanilla JS + IndexedDB) */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const DAY=864e5, XP_BASE=25;
const RANKS=[[0,"Law Cadet"],[250,"Junior Legal Scout"],[750,"Section Commander"],[1500,"Tribunal Warrior"],[3000,"Chief Law Legend (RRB Topper)"]];
const SAFE=new URLSearchParams(location.search).has("safe");

/* ---------- IndexedDB ---------- */
const db={_p:null,
  open(){return this._p||(this._p=new Promise((res,rej)=>{const r=indexedDB.open("raillaw",1);
    r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore("kv");d.createObjectStore("users",{keyPath:"mobile"});d.createObjectStore("questions",{keyPath:"id"});};
    r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);}))},
  async tx(store,mode,fn){const d=await this.open();return new Promise((res,rej)=>{const t=d.transaction(store,mode);const s=t.objectStore(store);const out=fn(s);t.oncomplete=()=>res(out instanceof IDBRequest?out.result:out);t.onerror=()=>rej(t.error);});},
  get(store,k){return this.tx(store,"readonly",s=>s.get(k))},
  put(store,v,k){return this.tx(store,"readwrite",s=>k===undefined?s.put(v):s.put(v,k))},
  del(store,k){return this.tx(store,"readwrite",s=>s.delete(k))},
  all(store){return this.tx(store,"readonly",s=>s.getAll())},
  clear(store){return this.tx(store,"readwrite",s=>s.clear())}
};
const kvGet=k=>db.get("kv",k), kvSet=(k,v)=>db.put("kv",v,k);

/* ---------- Config ---------- */
const deepMerge=(a,b)=>{const o=Array.isArray(a)?[...a]:{...a};for(const k in b||{}){const v=b[k];o[k]=(v&&typeof v==="object"&&!Array.isArray(v)&&a&&typeof a[k]==="object"&&!Array.isArray(a[k]))?deepMerge(a[k],v):v;}return o;};
let CFG=window.CLA_DEFAULTS;
async function loadConfig(){
  let pub={};
  try{const r=await fetch("site-config.json?v="+Date.now(),{cache:"no-store"});if(r.ok)pub=await r.json();}catch(e){}
  try{const c=await kvGet("publishedCache");if(!Object.keys(pub).length&&c)pub=c;else if(Object.keys(pub).length)kvSet("publishedCache",pub);}catch(e){}
  CFG=deepMerge(window.CLA_DEFAULTS,pub);
  if(sessionStorage.getItem("claAdmin")){const draft=await kvGet("adminDraft");if(draft)CFG=deepMerge(CFG,draft);}
  return CFG;
}

/* ---------- i18n (UI labels) ---------- */
const T={en:{arena:"Arena",pyq:"PYQ",rank:"Rank",start:"⚔️ START BATTLE",free:"free questions left",mock:"Mock Test",subjects:"Choose your battlefield",next:"Next Question ➜"},
 hi:{arena:"अखाड़ा",pyq:"पिछले प्रश्न",rank:"रैंक",start:"⚔️ युद्ध शुरू करें",free:"मुफ़्त प्रश्न बाकी",mock:"मॉक टेस्ट",subjects:"अपना विषय चुनें",next:"अगला ➜"}};
let LANG=localStorage.getItem("lang")||((navigator.languages||[navigator.language||""]).some(l=>/^hi/i.test(l))?"hi":"en");
const t=k=>(T[LANG]&&T[LANG][k])||T.en[k]||k;
function applyLang(){document.documentElement.lang=LANG;const bl=$("#btnLang");if(bl){bl.textContent=LANG==="en"?"अ":"A";bl.setAttribute("aria-label",LANG==="en"?"Switch to Hindi":"Switch to English");}$$("[data-t]").forEach(e=>e.textContent=t(e.dataset.t));}

/* ---------- Sound (Web Audio) ---------- */
let AC=null, muted=localStorage.getItem("muted")==="1";
function tone(freq,dur=.12,type="sine",vol=.12,delay=0){if(muted)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=freq;const t0=AC.currentTime+delay;g.gain.setValueAtTime(vol,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g);g.connect(AC.destination);o.start(t0);o.stop(t0+dur+.02);}catch(e){}}
const SFX={tap:()=>tone(660,.05,"square",.05),win:()=>{tone(523,.1,"triangle");tone(659,.1,"triangle",.12,.08);tone(784,.18,"triangle",.12,.16)},
 lose:()=>{tone(180,.25,"sawtooth",.08);tone(140,.3,"sawtooth",.07,.12)},
 level:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.16,"triangle",.12,i*.1))};

/* ---------- Confetti ---------- */
const RM=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
function confetti(n=160){if(RM())return;const c=$("#fx"),x=c.getContext("2d");c.width=innerWidth;c.height=innerHeight;const cols=["#06B6D4","#F59E0B","#10B981","#EF4444","#A78BFA","#fff"];
 const ps=Array.from({length:n},()=>({x:Math.random()*c.width,y:-20-Math.random()*c.height*.4,vx:(Math.random()-.5)*4,vy:2+Math.random()*4,s:4+Math.random()*6,r:Math.random()*6,c:cols[Math.random()*cols.length|0]}));
 let f=0;(function loop(){x.clearRect(0,0,c.width,c.height);ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.05;p.r+=.1;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6);x.restore();});if(++f<200)requestAnimationFrame(loop);else x.clearRect(0,0,c.width,c.height);})();}
function toast(msg,ms=2600){$("#live").textContent="";setTimeout(()=>$("#live").textContent=msg,50);const d=document.createElement("div");d.className="toast";d.setAttribute("aria-hidden","true");d.textContent=msg;document.body.appendChild(d);setTimeout(()=>d.remove(),ms);}
function popText(txt){$("#live").textContent=txt;const d=document.createElement("div");d.className="combo-pop";d.textContent=txt;document.body.appendChild(d);setTimeout(()=>d.remove(),1150);}
function floatXp(el,txt){const r=el.getBoundingClientRect();const d=document.createElement("div");d.className="xp-float";d.textContent=txt;d.style.left=(r.right-80)+"px";d.style.top=r.top+"px";document.body.appendChild(d);setTimeout(()=>d.remove(),1000);}

/* ---------- Modal ---------- */
let MLOCK=false,LASTFOCUS=null;
function modal(html,{lock=false}={}){MLOCK=lock;const m=$("#modal"),sh=$("#sheet");LASTFOCUS=document.activeElement;sh.innerHTML=html;m.classList.add("on");
  const h=sh.querySelector("h2");m.setAttribute("aria-label",h?h.textContent:"Dialog");
  m.onclick=e=>{if(!lock&&e.target===m)closeModal();};$$("a[href^='#']",sh).forEach(a=>a.addEventListener("click",()=>{MLOCK=false;closeModal();}));
  const f=sh.querySelector("button,a[href],input");if(f)setTimeout(()=>f.focus({preventScroll:true}),60);}
document.addEventListener("keydown",e=>{const m=$("#modal");if(!m.classList.contains("on"))return;if(e.key==="Escape"&&!MLOCK)closeModal();
  if(e.key==="Tab"){const fs=$$("button:not([disabled]),a[href],input,select,textarea",$("#sheet"));if(!fs.length)return;const a=fs[0],z=fs[fs.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}});
function closeModal(){const was=$("#modal").classList.contains("on");MLOCK=false;$("#modal").classList.remove("on");if(was&&LASTFOCUS&&document.contains(LASTFOCUS))LASTFOCUS.focus({preventScroll:true});}

/* ---------- User / profile ---------- */
let ME=null;
const today=()=>new Date().toISOString().slice(0,10);
async function loadMe(){const m=await kvGet("current");ME=m?await db.get("users",m):null;return ME;}
async function saveMe(){if(ME)await db.put("users",ME);}
const isVip=()=>!!(ME&&ME.vipExpiry&&ME.vipExpiry>Date.now());
const freeLeft=()=>ME?Math.max(0,CFG.freeLimit+(ME.bonusUsed?CFG.referralBonus:0)-(ME.freeUsed||0)):CFG.freeLimit;
function rankOf(xp){let i=0;RANKS.forEach((r,k)=>{if(xp>=r[0])i=k;});return {lvl:i+1,name:RANKS[i][1],min:RANKS[i][0],next:RANKS[i+1]?RANKS[i+1][0]:null};}
function fmtLeft(ms){const d=Math.floor(ms/DAY),h=Math.floor(ms%DAY/36e5),m=Math.floor(ms%36e5/6e4);return d+"D "+h+"H"+(d?"":" "+m+"M");}
const DTF=new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeStyle:"short"}),DF=new Intl.DateTimeFormat("en-IN",{dateStyle:"medium"});
const INR=new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0});
function orderStatus(u){if(u.vipExpiry&&u.vipExpiry>Date.now())return "VIP Active";if(u.vipExpiry)return "VIP Expired";if(u.paymentClicked)return "Abandoned / Pending";return "Free Lead";}

/* Lead sync to admin webhook (e.g. Google Apps Script). Fire-and-forget. */
function syncLead(event){const url=CFG.leadWebhook;if(!url||!ME)return;
  const body={event,ts:new Date().toISOString(),name:ME.name,mobile:ME.mobile,email:ME.email,city:ME.city,regDate:ME.regDate,xp:ME.xp,rank:rankOf(ME.xp).name,attempted:ME.attempted,paymentClicked:ME.paymentClicked?"Yes":"No",waJoined:ME.waJoined?"Yes":"No",status:orderStatus(ME),amount:ME.vipExpiry?CFG.price:0,expiry:ME.vipExpiry?new Date(ME.vipExpiry).toISOString():""};
  try{fetch(url,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(body)});}catch(e){}}

function touchStreak(){const d=today();if(ME.lastActive===d)return;const y=new Date(Date.now()-DAY).toISOString().slice(0,10);ME.streak=ME.lastActive===y?(ME.streak||0)+1:1;ME.lastActive=d;}

function renderHud(){const xp=ME?ME.xp:0,r=rankOf(xp);$("#hudXp").textContent=xp;$("#hudLvl").textContent="Lv"+r.lvl;$("#hudLvl").title=r.name;$("#hudStreak").textContent=ME?(ME.streak||0):0;
  const v=$("#hudVip");if(isVip()){v.classList.remove("hide");v.textContent="👑 VIP ACTIVE: "+fmtLeft(ME.vipExpiry-Date.now())+" LEFT";$("#navVip").textContent="VIP ✓";}
  else{v.classList.add("hide");$("#navVip").textContent="VIP ₹"+CFG.price;}}

/* ---------- Questions pool ---------- */
let POOL=[];
async function buildPool(){
  const seed=window.CLA_SEED.map((q,i)=>({id:"s"+i,s:q[0],q:q[1],o:q[2],a:q[3],e:q[4],src:"pyq"}));
  const pub=(CFG.questions||[]).map((q,i)=>({id:q.id||"p"+i,s:q.s,q:q.q,o:q.o,a:q.a,e:q.e,src:q.src||"fresh"}));
  let local=[];if(sessionStorage.getItem("claAdmin")){try{local=await db.all("questions");}catch(e){}}
  const seen=new Set();POOL=[...seed,...pub,...local].filter(q=>q&&q.q&&Array.isArray(q.o)&&q.o.length===4&&q.a>=0&&q.a<4&&!seen.has(q.id)&&seen.add(q.id));
}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
function pickQs(filter,n){let list=POOL.filter(filter);const done=new Set(ME?.done||[]);const fresh=list.filter(q=>!done.has(q.id));if(fresh.length<n)fresh.push(...shuffle(list.filter(q=>done.has(q.id))));return shuffle(fresh.slice(0,Math.max(n,fresh.length))).slice(0,n);}

/* ---------- Router ---------- */
const routes={};
function go(h){location.hash=h;}
async function router(){const [path,qs]=(location.hash.slice(1)||"/home").split("?");const p=new URLSearchParams(qs||"");
  const name=path.replace(/^\//,"")||"home";if(!MLOCK)closeModal();
  $$(".nav a").forEach(a=>a.classList.toggle("on",a.dataset.r===name||(name==="play"&&a.dataset.r==="home")));
  $("#seo").classList.toggle("hide",name!=="home");
  const fn=routes[name]||routes.home;window.scrollTo(0,0);await fn(p);applyLang();
  const TITLES={play:"Battle Arena",mock:"Mock Test",vip:"VIP Pass",rank:"Practice League",admin:"Admin Console",register:"Create Profile",home:"Railway CLA MCQ Arena"};
  if(!$("#view h1")&&$("#seo").classList.contains("hide")){const h=document.createElement("h1");h.className="sr";h.textContent=TITLES[name]||"RailLaw Arena";$("#view").prepend(h);}if(ROUTED&&!$("#modal").classList.contains("on"))$("#app").focus({preventScroll:true});ROUTED=true;}
let ROUTED=false;
window.addEventListener("hashchange",router);

/* ---------- Views ---------- */
const V=html=>{$("#view").innerHTML=html;};
routes.home=async()=>{
  if(!ME)return routes.register();
  const r=rankOf(ME.xp),pct=r.next?Math.round((ME.xp-r.min)/(r.next-r.min)*100):100;
  const subs=Object.entries(window.CLA_SUBJECTS).map(([k,v])=>`<button class="tile" data-s="${k}"><b>${esc(v)}</b><span>${POOL.filter(q=>q.s===k).length} MCQs</span></button>`).join("");
  V(`<section class="card" style="margin-top:16px">
    <div class="q-head"><span>Welcome back, <b>${esc(ME.name.split(" ")[0])}</b></span><span class="tag">Lv${r.lvl} · ${esc(r.name)}</span></div>
    <div style="margin:12px 0 6px" class="bar"><i style="width:${pct}%"></i></div>
    <div class="small mut">${ME.xp} XP${r.next?` · ${r.next-ME.xp} XP to next rank`:" · MAX RANK 👑"}</div>
    <div style="margin-top:14px"><button class="btn block" id="go">${t("start")}</button></div>
    <p class="small mut" style="margin-top:8px;text-align:center">${isVip()?"👑 VIP – unlimited battles":`🎁 <b>${freeLeft()}</b> ${t("free")}`} · ${POOL.length} MCQs in arena</p>
  </section>
  <div class="ad-slot" data-slot="infeed"></div>
  <section class="card"><h2>${t("subjects")}</h2><div class="grid2">${subs}</div></section>
  <section class="card"><div class="row">
    <button class="btn gold" id="mockBtn">⏱️ ${t("mock")} (−1/3)</button>
    <a class="btn ghost" href="#/pyq">📚 PYQ-Pattern Bank</a></div></section>`);
  $("#go").onclick=()=>startBattle();
  $$(".tile").forEach(b=>b.onclick=()=>startBattle(b.dataset.s));
  $("#mockBtn").onclick=()=>isVip()?startMock():paywall();
  renderAds();
};
routes.register=async()=>{
  V(`<section class="card" style="margin-top:18px">
   <h1 style="margin-top:0">🚆 Enter the Railway Law Arena</h1>
   <p class="mut">Create your fighter profile to play <b>${CFG.freeLimit} free MCQs</b>. Earn XP, build combos, climb from <i>Law Cadet</i> to <i>Chief Law Legend</i>.</p>
   <form id="reg" autocomplete="on" novalidate>
    <label for="f-name">Full Name</label><input id="f-name" name="name" required minlength="2" maxlength="60" autocomplete="name" placeholder="e.g. Rahul Sharma…"><div class="err" id="e-name"></div>
    <label for="f-mobile">Mobile Number (10-digit)</label><input id="f-mobile" name="mobile" type="tel" required pattern="[6-9][0-9]{9}" inputmode="numeric" maxlength="10" autocomplete="tel-national" spellcheck="false" placeholder="e.g. 98XXXXXXXX…"><div class="err" id="e-mobile"></div>
    <label for="f-email">Email</label><input id="f-email" name="email" type="email" required autocomplete="email" spellcheck="false" autocapitalize="none" placeholder="e.g. you@gmail.com…"><div class="err" id="e-email"></div>
    <label for="f-city">City / Address</label><input id="f-city" name="city" required maxlength="120" autocomplete="address-level2" placeholder="e.g. Guwahati, Assam…"><div class="err" id="e-city"></div>
    <label style="display:flex;gap:10px;align-items:flex-start;font-weight:500;padding:8px 0;cursor:pointer"><input name="agree" type="checkbox" required style="width:22px;min-height:22px;margin-top:2px;flex:0 0 22px"> <span>I agree to the <a href="#/terms">Terms</a> &amp; <a href="#/privacy">Privacy Policy</a> and consent to be contacted on WhatsApp/phone about my account.</span></label><div class="err" id="e-agree"></div>
    <button class="btn block" style="margin-top:14px">🎮 Create Profile &amp; Play Free</button>
   </form></section>`);
  $("#reg").onsubmit=async e=>{e.preventDefault();const fm=e.target;
    const msgs={name:"Enter your full name (at least 2 letters).",mobile:"Enter a valid 10-digit mobile starting with 6–9.",email:"Enter a valid email, e.g. you@gmail.com.",city:"Enter your city so we can reach you.",agree:"Tick the box to accept the Terms & Privacy Policy."};let first=null;
    for(const k in msgs){const el=fm.elements[k],bad=!el.checkValidity();el.setAttribute("aria-invalid",bad);$("#e-"+k).textContent=bad?msgs[k]:"";if(bad){el.setAttribute("aria-describedby","e-"+k);first=first||el;}}
    if(first){first.focus();return;}const btn=fm.querySelector("button");btn.disabled=true;btn.textContent="Creating Profile…";
    const f=Object.fromEntries(new FormData(fm));
    const mobile=f.mobile.trim();let u=await db.get("users",mobile);
    if(!u)u={mobile,name:f.name.trim(),email:f.email.trim(),city:f.city.trim(),regDate:new Date().toISOString(),xp:0,attempted:0,correct:0,freeUsed:0,done:[],streak:0,paymentClicked:false,waJoined:false,vipExpiry:0,txns:[]};
    else Object.assign(u,{name:f.name.trim(),email:f.email.trim(),city:f.city.trim()});
    ME=u;await saveMe();await kvSet("current",mobile);syncLead("register");renderHud();SFX.level();
    const pend=await kvGet("pendingPayment");if(pend)return paymentReturn(pend);
    go("#/home");};
};

/* ---------- Battle engine ---------- */
let B=null;
function startBattle(subject){
  if(!ME)return go("#/register");
  if(!isVip()&&freeLeft()<=0)return paywall();
  const qs=pickQs(q=>!subject||q.s===subject,10);
  if(!qs.length)return toast("No questions in this subject yet – pick another subject.");
  B={qs,i:0,score:0,combo:0,best:0,xp:0,subject};go("#/play");
}
routes.play=async()=>{if(!B)return go("#/home");renderQ();};
routes.pyq=async()=>{if(!ME)return routes.register();
  const subs=Object.entries(window.CLA_SUBJECTS).map(([k,v])=>`<button class="tile" data-s="${k}"><b>${esc(v)}</b><span>${POOL.filter(q=>q.s===k&&q.src==="pyq").length} pattern MCQs</span></button>`).join("");
  V(`<section class="card" style="margin-top:16px"><h1 style="margin-top:0">📚 10-Year PYQ-Pattern Bank (2015–2025)</h1>
  <p class="mut small">Questions modelled on topics repeatedly asked in RRB/RRC CLA papers. Practice items – not verbatim official papers.</p>
  <div class="grid2" style="margin-top:10px">${subs}</div></section>`);
  $$(".tile").forEach(b=>b.onclick=()=>startBattle(b.dataset.s));};

function renderQ(){
  const q=B.qs[B.i];const order=shuffle([0,1,2,3]);B.order=order;
  V(`<section class="card" style="margin-top:16px">
   <div class="q-head"><span class="tag">${esc(window.CLA_SUBJECTS[q.s]||q.s)}</span><span>Q ${B.i+1}/${B.qs.length} · 🔥 Combo x${B.combo}</span></div>
   <div class="bar" style="margin-top:10px"><i style="width:${(B.i)/B.qs.length*100}%"></i></div>
   <div class="q-text">${esc(q.q)}</div>
   <div id="opts">${order.map((oi,k)=>`<button class="opt" data-oi="${oi}"><span class="k">${"ABCD"[k]}</span><span>${esc(q.o[oi])}</span></button>`).join("")}</div>
   <div class="expl" id="expl"><div class="in"><b>📖 Explanation</b><br>${esc(q.e||"")}</div></div>
   <div id="nextWrap" class="hide" style="margin-top:12px"><button class="btn block" id="next">${B.i+1<B.qs.length?t("next"):"🏁 Finish Battle"}</button></div>
  </section><div class="ad-slot" data-slot="infeed"></div>`);
  $$(".opt").forEach(b=>b.onclick=()=>answer(b));
  renderAds();
}
async function answer(btn){
  if(!isVip()&&freeLeft()<=0){return paywall();}
  SFX.tap();const q=B.qs[B.i],oi=+btn.dataset.oi,ok=oi===q.a;
  $$(".opt").forEach(b=>{b.disabled=true;if(+b.dataset.oi===q.a){b.classList.add("ok");b.setAttribute("aria-label","Correct answer: "+b.textContent);}});
  const before=rankOf(ME.xp).lvl;
  if(ok){B.combo++;B.best=Math.max(B.best,B.combo);B.score++;const mult=B.combo>=5?3:B.combo>=3?2:1;const gain=XP_BASE*mult;B.xp+=gain;ME.xp+=gain;ME.correct++;
    SFX.win();floatXp(btn,"+"+gain+" XP");
    if(B.combo===3)popText("🔥 3x COMBO! UNSTOPPABLE!");else if(mult===2)popText("⚡ CRITICAL HIT! +50 XP");else if(B.combo===5)popText("💥 5 STREAK! 3X XP MODE!");else if(mult===3)popText("👑 LEGENDARY +75 XP");
  }else{btn.classList.add("bad");B.combo=0;SFX.lose();if(navigator.vibrate)navigator.vibrate(120);}
  ME.attempted++;if(!isVip())ME.freeUsed=(ME.freeUsed||0)+1;
  ME.done=[...new Set([...(ME.done||[]),q.id])].slice(-3000);touchStreak();await saveMe();renderHud();
  $("#live").textContent=ok?"Correct! Explanation shown below.":"Wrong answer. Correct option highlighted; explanation shown below.";$("#expl").classList.add("open");$("#nextWrap").classList.remove("hide");setTimeout(()=>$("#next")?.focus({preventScroll:true}),80);
  $("#next").onclick=()=>{B.i++;if(B.i>=B.qs.length)return finishBattle();if(!isVip()&&freeLeft()<=0)return paywall();renderQ();window.scrollTo(0,0);};
  const after=rankOf(ME.xp);if(after.lvl>before){setTimeout(()=>{SFX.level();confetti();modal(`<div style="text-align:center"><div style="font-size:56px" aria-hidden="true">🏅</div><h2>LEVEL UP!</h2><p class="price" style="font-size:26px">Lv${after.lvl} · ${esc(after.name)}</p><button class="btn block" id="keepB">Keep Battling ⚔️</button></div>`);$("#keepB").onclick=closeModal;},500);}
}
function finishBattle(){
  const r=rankOf(ME.xp);if(B.score>=7)confetti();SFX.level();
  const pct=Math.round(B.score/B.qs.length*100);
  V(`<section class="card" style="margin-top:16px">
   <div class="scorecard" id="card"><div class="small">🚆 RAILLAW ARENA · BATTLE REPORT</div><div class="big">${B.score}/${B.qs.length}</div>
   <div>Accuracy ${pct}% · Best combo x${B.best} · +${B.xp} XP</div><div style="margin-top:8px" class="badge">Lv${r.lvl} · ${esc(r.name)}</div></div>
   <div class="row" style="margin-top:14px"><button class="btn green" id="share">📲 Challenge Friends on WhatsApp</button><button class="btn" id="again">⚔️ Next Battle</button></div>
  </section>`);
  $("#share").onclick=()=>shareScore(B.score,B.qs.length,r);
  $("#again").onclick=()=>startBattle(B.subject);
}
function shareScore(s,n,r){const url=CFG.siteUrl||location.origin+location.pathname;
  const msg=`🚆 I scored ${s}/${n} in the Railway Chief Law Assistant MCQ Arena! Rank: ${r.name} (${ME.xp} XP) ⚡\nCan you beat me? Play 10 free Railway Law MCQs 👉 ${url}`;
  window.open("https://wa.me/?text="+encodeURIComponent(msg),"_blank","noopener");}

/* ---------- Mock test (VIP) ---------- */
let M=null;
function startMock(){const n=Math.min(100,POOL.length);M={qs:pickQs(()=>true,n),ans:{},i:0,end:Date.now()+90*6e4};go("#/mock");}
routes.mock=async()=>{if(!M)return go("#/home");if(!isVip())return paywall();renderMock();};
function renderMock(){const q=M.qs[M.i];
  V(`<section class="card" style="margin-top:16px"><div class="q-head"><span class="tag">MOCK · ${esc(window.CLA_SUBJECTS[q.s]||"")}</span><span class="timer" id="mt"></span></div>
  <div class="small mut" style="margin-top:6px">Q ${M.i+1}/${M.qs.length} · +1 correct, −1/3 wrong</div>
  <div class="q-text">${esc(q.q)}</div>
  ${q.o.map((o,k)=>`<button class="opt ${M.ans[M.i]===k?"ok":""}" data-k="${k}"><span class="k">${"ABCD"[k]}</span><span>${esc(o)}</span></button>`).join("")}
  <div class="row" style="margin-top:12px"><button class="btn ghost" id="prev" ${M.i?"":"disabled"}>⟵ Prev</button><button class="btn ghost" id="nx">${M.i+1<M.qs.length?"Next ⟶":"Review"}</button></div>
  <button class="btn gold block" style="margin-top:10px" id="sub">Submit Mock</button></section>`);
  $$(".opt").forEach(b=>b.onclick=()=>{SFX.tap();M.ans[M.i]=+b.dataset.k;$$(".opt").forEach(x=>x.classList.toggle("ok",x===b));});
  $("#prev").onclick=()=>{M.i--;renderMock();};$("#nx").onclick=()=>{if(M.i+1<M.qs.length){M.i++;renderMock();}};$("#sub").onclick=submitMock;
  tickMock();}
function tickMock(){const el=$("#mt");if(!el||!M)return;const l=M.end-Date.now();if(l<=0)return submitMock();el.textContent="⏱ "+Math.floor(l/6e4)+":"+String(Math.floor(l%6e4/1e3)).padStart(2,"0");setTimeout(tickMock,1000);}
async function submitMock(){if(!M)return;let c=0,w=0;const wrong=[];M.qs.forEach((q,i)=>{if(M.ans[i]===undefined)return;if(M.ans[i]===q.a)c++;else{w++;wrong.push(q);}});
  const score=(c-w/3).toFixed(2);ME.xp+=c*10;ME.attempted+=c+w;ME.mockBest=Math.max(ME.mockBest||0,+score);await saveMe();renderHud();const mq=M;M=null;confetti();
  V(`<section class="card" style="margin-top:16px"><div class="scorecard"><div class="small">MOCK RESULT</div><div class="big">${score}/${mq.qs.length}</div><div>✅ ${c} · ❌ ${w} · ⏭ ${mq.qs.length-c-w} skipped · +${c*10} XP</div></div>
  <h3 style="margin-top:14px">Review wrong answers</h3>${wrong.map(q=>`<details><summary>${esc(q.q)}</summary><p><b class="pill-ok">✔ ${esc(q.o[q.a])}</b><br>${esc(q.e)}</p></details>`).join("")||"<p class='mut'>Perfect! 🏆</p>"}</section>`);}

/* ---------- Leaderboard (simulated practice league) ---------- */
const RIVALS=[["Aarav S.","Lucknow",4120],["Priya M.","Jaipur",3650],["Rohit K.","Patna",3190],["Sneha R.","Guwahati",2740],["Vikram T.","Bhopal",2310],["Ananya D.","Kolkata",1980],["Imran A.","Prayagraj",1620],["Kavya N.","Hubballi",1240],["Deepak Y.","Delhi",910],["Megha P.","Nagpur",560],["Arjun B.","Bilaspur",320],["Ritu G.","Jabalpur",140]];
routes.rank=async()=>{if(!ME)return routes.register();
  const day=Math.floor(Date.now()/DAY);const list=RIVALS.map(([n,c,x],i)=>({n,c,x:x+((day*37+i*13)%90)}));list.push({n:ME.name+" (You)",c:ME.city,x:ME.xp,me:true});list.sort((a,b)=>b.x-a.x);
  const pos=list.findIndex(x=>x.me)+1;const top=list.slice(0,10);if(pos>10)top.push(list[pos-1]);
  V(`<section class="card" style="margin-top:16px"><h1 style="margin-top:0">🏆 Practice League</h1><p class="small mut">Your rank: <b>#${pos}</b> · Simulated league for motivation – beat the bots to climb!</p>
   <ul class="lb">${top.map(u=>`<li class="${u.me?"me":""}"><span class="pos">${list.indexOf(u)+1<=3?["🥇","🥈","🥉"][list.indexOf(u)]:list.indexOf(u)+1}</span><span class="nm">${esc(u.n)}<br><span class="small mut">${esc(u.c)}</span></span><span class="x">${u.x} XP</span></li>`).join("")}</ul></section>
   <section class="card"><h2>Rank Ladder</h2>${RANKS.map((r,i)=>`<div class="row" style="align-items:center;margin:6px 0"><span style="flex:0 0 46px" class="badge">Lv${i+1}</span><span style="flex:1">${esc(r[1])}</span><span class="mut small" style="flex:0 0 auto">${r[0]} XP</span></div>`).join("")}</section>`);};

/* ---------- VIP / Paywall / Payment flow ---------- */
function vipPitch(){return `<div style="text-align:center">
  <div class="badge">⚡ ₹${CFG.price} Only • ${CFG.validityDays} Days Full VIP Access</div>
  <h2 style="margin-top:10px">👑 ${esc(CFG.paywallHeadline)} — ₹${CFG.price} for ${CFG.validityDays} Days</h2>
  <p class="mut">${esc(CFG.paywallValue)}</p>
  <div class="price">₹${CFG.price}<small> / ${CFG.validityDays} days</small></div>
  <p class="ticker">🟢 ${esc(CFG.socialProof)}</p>
  <ul style="text-align:left;margin:12px 0 12px 18px" class="small">
   <li>All ${POOL.length}+ MCQs incl. new questions added regularly</li><li>Unlimited battles, combos &amp; XP</li><li>Full Mock Tests with −1/3 negative marking</li><li>Official VIP Aspirants WhatsApp Group</li></ul>
  <button class="btn gold block" id="payNow">💳 Pay ₹${CFG.price} &amp; Unlock VIP Now</button>
  <p class="small mut" style="margin-top:8px">Secure payment via Cashfree. After payment you'll return here automatically.</p></div>`;}
function paywall(){
  if(!ME)return go("#/register");
  const canBonus=!ME.bonusUsed&&CFG.referralBonus>0;
  modal(`<div class="vip-glow" style="border-radius:18px;padding:14px">${vipPitch()}</div>
   ${canBonus?`<button class="btn ghost block" id="bonus" style="margin-top:10px">🎁 Share on WhatsApp → get ${CFG.referralBonus} bonus free questions</button>`:""}
   <a class="btn ghost block" style="margin-top:10px" href="#/home">Maybe Later</a>`);
  $("#payNow").onclick=payNow;
  if(canBonus)$("#bonus").onclick=async()=>{const url=CFG.siteUrl||location.href;window.open("https://wa.me/?text="+encodeURIComponent("🚆 Free Railway Chief Law Assistant MCQ Arena – Railways Act, D&A Rules, Constitution with explanations. Play 10 free: "+url),"_blank","noopener");ME.bonusUsed=true;await saveMe();closeModal();toast(`🎁 +${CFG.referralBonus} bonus questions unlocked!`);};
}
async function payNow(){ME.paymentClicked=true;ME.paymentClickedAt=new Date().toISOString();await saveMe();await kvSet("payIntent",{mobile:ME.mobile,ts:Date.now()});syncLead("payment_click");
  location.href=CFG.paymentUrl;}
routes.vip=async()=>{if(!ME)return routes.register();
  if(isVip())V(`<section class="card vip-glow" style="margin-top:16px;text-align:center"><div style="font-size:54px">👑</div><h1>VIP ACTIVE</h1><p class="price" style="font-size:28px">${fmtLeft(ME.vipExpiry-Date.now())} LEFT</p><p class="mut">Valid till ${DTF.format(ME.vipExpiry)}</p>
    <div class="row" style="margin-top:12px"><a class="btn" href="#/home">⚔️ Battle</a><a class="btn green" href="${esc(CFG.waGroupUrl)}" target="_blank" rel="noopener">💬 VIP WhatsApp Group</a></div></section>`);
  else{V(`<section class="card vip-glow" style="margin-top:16px">${vipPitch()}${ME.vipExpiry?`<p class="pill-bad" style="text-align:center;margin-top:10px">Your VIP expired on ${DF.format(ME.vipExpiry)}. Renew ₹${CFG.price} for the next ${CFG.validityDays} days.</p>`:""}</section>`);$("#payNow").onclick=payNow;}};

/* Return from Cashfree: ?payment=success&txn_id=... */
async function handlePaymentParam(){const p=new URLSearchParams(location.search);if(p.get("payment")!=="success")return false;
  const txn=p.get("txn_id")||p.get("order_id")||p.get("orderId")||p.get("reference_id")||("T"+Date.now());
  history.replaceState(null,"",location.pathname+(location.hash||"#/home"));
  const pend={txn,ts:Date.now()};await kvSet("pendingPayment",pend);
  if(!ME){toast("Payment received – complete your profile to activate VIP");go("#/register");return true;}
  paymentReturn(pend);return true;}
async function paymentReturn(pend){
  if(ME.txns&&ME.txns.includes(pend.txn)&&isVip()){await db.del("kv","pendingPayment");return go("#/vip");}
  confetti(120);SFX.win();
  modal(`<div style="text-align:center"><div style="font-size:52px">🎉</div><h2>₹${CFG.price} VIP PAYMENT RECEIVED!</h2>
   <p class="mut"><b>Step 1 of 2:</b> Join the Official VIP Aspirants WhatsApp Group</p>
   <a class="btn green block" id="waJoin" href="${esc(CFG.waGroupUrl)}" target="_blank" rel="noopener" style="margin-top:10px">💬 Join VIP WhatsApp Group &amp; Activate Account</a>
   <p class="small mut" style="margin-top:10px"><b>Step 2:</b> Come back to this tab – your ${CFG.validityDays}-day VIP unlocks automatically.</p>
   <button class="btn ghost block hide" id="actNow" style="margin-top:8px">✅ I've Joined – Activate VIP Now</button></div>`,{lock:true});
  $("#waJoin").onclick=async()=>{ME.waJoined=true;await saveMe();await kvSet("waPending",true);setTimeout(()=>$("#actNow")&&$("#actNow").classList.remove("hide"),1500);};
  $("#actNow").onclick=activateVip;}
async function activateVip(){const pend=await kvGet("pendingPayment");if(!pend||!ME)return;
  const base=isVip()?ME.vipExpiry:Date.now();ME.vipStart=Date.now();ME.vipExpiry=base+CFG.validityDays*DAY;ME.txns=[...(ME.txns||[]),pend.txn];ME.paid=true;ME.waJoined=true;
  await saveMe();await db.del("kv","pendingPayment");await db.del("kv","waPending");syncLead("vip_activated");renderHud();
  confetti(260);SFX.level();
  modal(`<div style="text-align:center"><div style="font-size:60px">👑</div><h2>VIP UNLOCKED!</h2><p class="price" style="font-size:24px">${CFG.validityDays} DAYS FULL ACCESS</p><p class="mut">All ${POOL.length}+ MCQs, unlimited battles &amp; mock tests are now open.</p><a class="btn gold block" href="#/home">⚔️ Enter VIP Arena</a></div>`);}
async function onReturn(){if(document.visibilityState!=="visible")return;if(await kvGet("waPending")&&await kvGet("pendingPayment"))activateVip();}
document.addEventListener("visibilitychange",onReturn);window.addEventListener("focus",onReturn);

/* ---------- Static pages ---------- */
routes.terms=async()=>V(`<section class="card" style="margin-top:16px"><h1 style="margin-top:0">Terms &amp; Refund</h1><p class="mut">VIP Pass: ₹${CFG.price} for ${CFG.validityDays} days of access on the device/browser where it is activated. Content is for practice; verify with bare acts and official notifications. This platform is not affiliated with RRB, RRC or Indian Railways. For payment issues or refunds contact us via the VIP WhatsApp group with your payment reference.</p></section>`);
routes.privacy=async()=>V(`<section class="card" style="margin-top:16px"><h1 style="margin-top:0">Privacy</h1><p class="mut">Your name, mobile, email, city and progress are stored in your browser (IndexedDB) and shared with the site administrator to manage your account and contact you about it. We do not sell your data. Clearing browser data removes local progress.</p></section>`);
routes.admin=async()=>{if(window.CLA_ADMIN)return window.CLA_ADMIN.render();V(`<p class="card">Loading…</p>`);setTimeout(router,300);};

/* ---------- Site config application: SEO, ads, custom code, backlinks ---------- */
function setMeta(sel,attr,val){let el=$(sel);if(!val)return;if(!el){el=document.createElement(sel.startsWith("link")?"link":"meta");const m=sel.match(/\[(\w+)="([^"]+)"\]/);el.setAttribute(m[1],m[2]);document.head.appendChild(el);}el.setAttribute(attr,val);}
function injectHtml(el,html){el.innerHTML=html||"";if(SAFE)return;$$("script",el).forEach(old=>{const s=document.createElement("script");[...old.attributes].forEach(a=>s.setAttribute(a.name,a.value));s.textContent=old.textContent;old.replaceWith(s);});}
function renderAds(){$$(".ad-slot").forEach(el=>{const a=CFG.ads[el.dataset.slot];if(el.dataset.done===String(!!(a&&a.on)))return;el.dataset.done=String(!!(a&&a.on));if(a&&a.on&&a.html)injectHtml(el,a.html);else el.innerHTML="";});}
function applyConfig(){const s=CFG.seo||{};if(s.title)document.title=s.title;setMeta('meta[name="description"]',"content",s.description);setMeta('meta[name="keywords"]',"content",s.keywords);setMeta('link[rel="canonical"]',"href",s.canonical||location.origin+location.pathname);setMeta('meta[property="og:title"]',"content",s.title);setMeta('meta[property="og:description"]',"content",s.description);setMeta('meta[property="og:image"]',"content",s.ogImage);
  $("#xLd")?.remove();if(s.extraJsonLd){try{JSON.parse(s.extraJsonLd);const j=document.createElement("script");j.type="application/ld+json";j.id="xLd";j.textContent=s.extraJsonLd;document.head.appendChild(j);}catch(e){}}
  $$(".ad-slot").forEach(e=>delete e.dataset.done);renderAds();
  $("#backlinks").innerHTML=(CFG.backlinks||[]).filter(b=>b.url).map(b=>`<a href="${esc(b.url)}" ${b.nofollow?'rel="nofollow noopener"':'rel="noopener"'} target="_blank">${esc(b.text||b.url)}</a>`).join("");
  const c=CFG.custom||{};$("#customCss")?.remove();if(!SAFE&&c.css){const st=document.createElement("style");st.id="customCss";st.textContent=c.css;document.head.appendChild(st);}
  const tgt=c.htmlPos==="top"?$("#view").parentNode:$("#customFooterHtml");$("#customTopHtml")?.remove();$("#customFooterHtml").innerHTML="";
  if(c.html){if(c.htmlPos==="top"){const d=document.createElement("div");d.id="customTopHtml";$("#app").prepend(d);injectHtml(d,c.html);}else injectHtml($("#customFooterHtml"),c.html);}
  if(!SAFE&&c.js&&!window.__customJsRan){window.__customJsRan=true;try{const s=document.createElement("script");s.textContent=c.js;document.body.appendChild(s);}catch(e){console.warn(e);}}
  renderHud();}

/* ---------- Boot ---------- */
async function boot(){
  $("#yr").textContent=new Date().getFullYear();
  const th=localStorage.getItem("theme");if(th)document.documentElement.dataset.theme=th;
  const setTheme=n=>{document.documentElement.dataset.theme=n;document.documentElement.style.colorScheme=n;$('meta[name="theme-color"]').content=n==="light"?"#F1F5F9":"#090D16";$("#btnTheme").setAttribute("aria-label",n==="light"?"Switch to Dark Mode":"Switch to Light Mode");};setTheme(document.documentElement.dataset.theme);
  $("#btnTheme").onclick=()=>{const n=document.documentElement.dataset.theme==="light"?"dark":"light";setTheme(n);localStorage.setItem("theme",n);};
  const setMute=()=>{const b=$("#btnMute");b.textContent=muted?"🔇":"🔊";b.setAttribute("aria-pressed",muted);b.setAttribute("aria-label",muted?"Unmute Sound":"Mute Sound");};setMute();$("#btnMute").onclick=()=>{muted=!muted;localStorage.setItem("muted",muted?"1":"0");setMute();};
  $("#btnLang").onclick=()=>{LANG=LANG==="en"?"hi":"en";localStorage.setItem("lang",LANG);router();};
  await loadConfig();await loadMe();await buildPool();applyConfig();
  const handled=await handlePaymentParam();
  if(!handled&&ME&&await kvGet("pendingPayment")&&!(await kvGet("waPending")))paymentReturn(await kvGet("pendingPayment"));
  await router();
  setInterval(renderHud,30000);
  if("serviceWorker" in navigator&&location.protocol!=="file:")navigator.serviceWorker.register("sw.js").catch(()=>{});
}
window.CLA={db,kvGet,kvSet,esc,toast,modal,closeModal,confetti,router,go,applyConfig,buildPool,loadConfig,rankOf,orderStatus,
  get cfg(){return CFG},set cfg(v){CFG=v},get pool(){return POOL},deepMerge,syncLead};
boot();
})();
