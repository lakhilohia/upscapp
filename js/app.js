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
const T={en:{arena:"Arena",pyq:"PYQ",rank:"Rank",start:"Start battle",free:"free questions left",mock:"Mock test",subjects:"Choose your battlefield",next:"Next question"},
 hi:{arena:"अखाड़ा",pyq:"पिछले प्रश्न",rank:"रैंक",start:"युद्ध शुरू करें",free:"मुफ़्त प्रश्न बाकी",mock:"मॉक टेस्ट",subjects:"अपना विषय चुनें",next:"अगला प्रश्न"}};
let LANG=localStorage.getItem("lang")||((navigator.languages||[navigator.language||""]).some(l=>/^hi/i.test(l))?"hi":"en");
const t=k=>(T[LANG]&&T[LANG][k])||T.en[k]||k;
function applyLang(){document.documentElement.lang=LANG;const bl=$("#btnLang");if(bl){bl.textContent=LANG==="en"?"हि":"EN";bl.setAttribute("aria-label",LANG==="en"?"Switch to Hindi":"Switch to English");}$$("[data-t]").forEach(e=>e.textContent=t(e.dataset.t));}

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
function floatXp(el,txt){const r=el.getBoundingClientRect();const d=document.createElement("div");d.className="xp-float";d.setAttribute("aria-hidden","true");d.textContent=txt;d.style.left=(r.right-80)+"px";d.style.top=r.top+"px";document.body.appendChild(d);setTimeout(()=>d.remove(),1000);}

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
/* Admin (logged in once on admin.html on this device) = unlimited free access to every question */
const isAdm=()=>{try{return localStorage.getItem("claAdminUnlock")==="1";}catch(e){return false;}};
const isVip=()=>isAdm()||!!(ME&&ME.vipExpiry&&ME.vipExpiry>Date.now());
const vipLeft=()=>isAdm()?"UNLIMITED":fmtLeft(ME.vipExpiry-Date.now());
const freeLeft=()=>ME?Math.max(0,CFG.freeLimit+(ME.bonusUsed?CFG.referralBonus:0)-(ME.freeUsed||0)):CFG.freeLimit;
function rankOf(xp){let i=0;RANKS.forEach((r,k)=>{if(xp>=r[0])i=k;});return {lvl:i+1,name:RANKS[i][1],min:RANKS[i][0],next:RANKS[i+1]?RANKS[i+1][0]:null};}
function fmtLeft(ms){const d=Math.floor(ms/DAY),h=Math.floor(ms%DAY/36e5),m=Math.floor(ms%36e5/6e4);return d+"D "+h+"H"+(d?"":" "+m+"M");}
const DTF=new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeStyle:"short"}),DF=new Intl.DateTimeFormat("en-IN",{dateStyle:"medium"});
const INR=new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0});
function orderStatus(u){if(u.vipExpiry&&u.vipExpiry>Date.now())return "VIP Active";if(u.vipExpiry)return "VIP Expired";if(u.paymentClicked)return "Abandoned / Pending";return "Free Lead";}

/* Lead sync to admin webhook (e.g. Google Apps Script). Fire-and-forget. */
function syncLead(event){const url=CFG.leadWebhook;if(!url||!ME||isAdm())return;
  const body={event,ts:new Date().toISOString(),name:ME.name,mobile:ME.mobile,email:ME.email,city:ME.city,regDate:ME.regDate,xp:ME.xp,rank:rankOf(ME.xp).name,attempted:ME.attempted,paymentClicked:ME.paymentClicked?"Yes":"No",waJoined:ME.waJoined?"Yes":"No",status:orderStatus(ME),amount:ME.vipExpiry?CFG.price:0,expiry:ME.vipExpiry?new Date(ME.vipExpiry).toISOString():""};
  try{fetch(url,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(body)});}catch(e){}}

function touchStreak(){const d=today();if(ME.lastActive===d)return;const y=new Date(Date.now()-DAY).toISOString().slice(0,10);ME.streak=ME.lastActive===y?(ME.streak||0)+1:1;ME.lastActive=d;}

function renderHud(){const xp=ME?ME.xp:0,r=rankOf(xp);$("#hudXp").textContent=xp;$("#hudLvl").textContent="Lv"+r.lvl;$("#hudLvl").title=r.name;$("#hudStreak").textContent=ME?(ME.streak||0):0;
  const v=$("#hudVip");if(isVip()){v.classList.remove("hide");v.textContent=isAdm()?"ADMIN · UNLIMITED ACCESS":"VIP ACTIVE · "+vipLeft()+" LEFT";$("#navVip").textContent="VIP";}
  else{v.classList.add("hide");$("#navVip").textContent="VIP ₹"+CFG.price;}}

/* ---------- Questions pool ---------- */
let POOL=[];
async function buildPool(){
  const HH=window.CLA_HI_HAND||{};const seed=window.CLA_SEED.map((q,i)=>({id:"s"+i,s:q[0],q:q[1],o:q[2],a:q[3],e:q[4],qh:HH[q[1]]||"",src:"pyq"}));
  const gen=(window.CLA_GEN||[]).map((q,i)=>({id:"g"+i,s:q[0],q:q[1],o:q[2],a:q[3],e:q[4],qh:q[5]||"",eh:q[6]||"",src:"bank"}));
  const pub=(CFG.questions||[]).map((q,i)=>({id:q.id||"p"+i,s:q.s,q:q.q,o:q.o,a:q.a,e:q.e,qh:q.qh||"",eh:q.eh||"",src:q.src||"fresh"}));
  let local=[];if(sessionStorage.getItem("claAdmin")){try{local=await db.all("questions");}catch(e){}}
  const seen=new Set();POOL=[...seed,...gen,...pub,...local].filter(q=>q&&q.q&&Array.isArray(q.o)&&q.o.length===4&&q.a>=0&&q.a<4&&!seen.has(q.id)&&seen.add(q.id));
}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
function pickQs(filter,n){const list=POOL.filter(filter);const done=new Set(ME?.done||[]);
  const order=[...shuffle(list.filter(q=>!done.has(q.id))),...shuffle(list.filter(q=>done.has(q.id)))];
  const by={};for(const q of order)(by[q.s]=by[q.s]||[]).push(q); /* balance subjects so one big subject never floods a battle */
  const keys=shuffle(Object.keys(by)),out=[];while(out.length<n&&keys.some(k=>by[k].length))for(const k of keys){if(by[k].length&&out.length<n)out.push(by[k].shift());}
  return shuffle(out);}

/* ---------- Router ---------- */
const routes={};
function go(h){location.hash=h;}
async function router(){const [path,qs]=(location.hash.slice(1)||"/home").split("?");const p=new URLSearchParams(qs||"");
  const name=path.replace(/^\//,"")||"home";if(!MLOCK)closeModal();
  $$(".nav a").forEach(a=>a.classList.toggle("on",a.dataset.r===name||(name==="play"&&a.dataset.r==="home")));
  $("#seo").classList.toggle("hide",name!=="home");
  const fn=routes[name]||routes.home;window.scrollTo(0,0);await fn(p);applyLang();
  const TITLES={play:"Battle Arena",mock:"Mock test",vip:"VIP Pass",rank:"Practice League",admin:"Admin Console",register:"Create Profile",home:"Railway CLA MCQ Arena"};
  if(!$("#view h1")&&$("#seo").classList.contains("hide")){const h=document.createElement("h1");h.className="sr";h.textContent=TITLES[name]||"RailLaw Arena";$("#view").prepend(h);}if(ROUTED&&!$("#modal").classList.contains("on"))$("#app").focus({preventScroll:true});ROUTED=true;}
let ROUTED=false;
window.addEventListener("hashchange",()=>{if(!window.CLA_ADMIN_PAGE)router();});

/* ---------- Views ---------- */
const V=html=>{$("#view").innerHTML=html;};
const ic=(n,c="")=>`<svg class="ic ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const CODES=["LC","JLS","SC","TW","CLL"];
function routePos(xp){const r=rankOf(xp);const i=r.lvl-1;if(!r.next)return 100;return Math.min(100,((i+(xp-r.min)/(r.next-r.min))/(RANKS.length-1))*100);}
function routeMap(xp){const r=rankOf(xp),pos=routePos(xp);
  return `<div class="route" role="img" aria-label="Rank route: ${esc(r.name)}, ${xp} XP">
   <div class="track"><i style="width:${pos}%"></i><span class="loco" style="left:${pos}%">${ic("train")}</span></div>
   <ol>${RANKS.map((k,i)=>`<li class="${i<r.lvl?"past":""} ${i===r.lvl-1?"now":""}"><b>${CODES[i]}</b><span>${esc(k[1].replace(" (RRB Topper)",""))}</span></li>`).join("")}</ol></div>`;}
routes.home=async()=>{
  if(!ME)return routes.register();
  const r=rankOf(ME.xp),nextName=r.next?RANKS[r.lvl][1].replace(" (RRB Topper)",""):null;
  const rows=Object.entries(window.CLA_SUBJECTS).map(([k,v],i)=>{const n=POOL.filter(q=>q.s===k).length;return `<li><button class="line" data-s="${k}"><span class="ln">${String(i+1).padStart(2,"0")}</span><span class="lt">${esc(v)}</span><span class="lc">${n}</span>${ic("chev")}</button></li>`;}).join("");
  const left=isVip()?`<span class="tkt vip">${ic("crown")} ${isAdm()?"Admin · unlimited":"VIP · "+vipLeft()+" left"}</span>`:`<span class="tkt">${ic("ticket")} ${freeLeft()} free ${freeLeft()===1?"question":"questions"} left</span>`;
  V(`<section class="hero" aria-labelledby="hh">
    <p class="hello">Welcome back, ${esc(ME.name.split(" ")[0])}</p>
    <h1 id="hh" class="display">${nextName?`Next stop: ${esc(nextName)}`:"Terminus reached. Chief Law Legend."}</h1>
    <p class="sub">${r.next?`${r.next-ME.xp} XP to go. Every correct answer is +25, combos pay up to +75.`:`${ME.xp} XP. Keep your crown with daily battles.`}</p>
    ${routeMap(ME.xp)}
    <div class="cta-row"><button class="btn primary xl" id="go">${ic("swords")}<span>${t("start")}</span></button>${left}</div>
  </section>
  <div class="ad-slot" data-slot="infeed"></div>
  <section class="panel" aria-labelledby="lines"><div class="panel-head"><h2 id="lines">${t("subjects")}</h2><span class="mut small">${POOL.length} MCQs</span></div><ol class="lines">${rows}</ol></section>
  <section class="split">
    <button class="tile-lg" id="mockBtn">${ic("target")}<span><b>${t("mock")}</b><small>100 questions, 90 minutes, −1/3 negative marking</small></span>${isVip()?"":ic("lock","lk")}</button>
    <a class="tile-lg" href="#/pyq">${ic("book")}<span><b>PYQ-Pattern Bank</b><small>Topics repeated in 2015–2025 papers</small></span></a>
  </section>`);
  $("#go").onclick=()=>startBattle();
  $$(".line").forEach(b=>b.onclick=()=>startBattle(b.dataset.s));
  $("#mockBtn").onclick=()=>isVip()?startMock():paywall();
  renderAds();
};
routes.register=async()=>{
  V(`<section class="board-in">
   <div class="intro">
    <h1 class="display">Board the Railway Law Arena</h1>
    <p class="sub">Railways Act, D&amp;A Rules, Constitution, Labour Law and 6 more lines. ${CFG.freeLimit} free questions, instant section-wise answers, ranks from Law Cadet to Chief Law Legend.</p>
    ${routeMap(0)}
   </div>
   <form id="reg" class="panel form" autocomplete="on" novalidate>
    <h2>Create your profile</h2>
    <label for="f-name">Full name</label><input id="f-name" name="name" required minlength="2" maxlength="60" autocomplete="name" placeholder="e.g. Rahul Sharma…"><div class="err" id="e-name"></div>
    <label for="f-mobile">Mobile number</label><input id="f-mobile" name="mobile" type="tel" required pattern="[6-9][0-9]{9}" inputmode="numeric" maxlength="10" autocomplete="tel-national" spellcheck="false" placeholder="10 digits, e.g. 98XXXXXXXX…"><div class="err" id="e-mobile"></div>
    <label for="f-email">Email</label><input id="f-email" name="email" type="email" required autocomplete="email" spellcheck="false" autocapitalize="none" placeholder="e.g. you@gmail.com…"><div class="err" id="e-email"></div>
    <label for="f-city">City</label><input id="f-city" name="city" required maxlength="120" autocomplete="address-level2" placeholder="e.g. Guwahati, Assam…"><div class="err" id="e-city"></div>
    <label class="check"><input name="agree" type="checkbox" required><span>I agree to the <a href="#/terms">Terms</a> and <a href="#/privacy">Privacy Policy</a>, and to be contacted on WhatsApp or phone about my account.</span></label><div class="err" id="e-agree"></div>
    <button class="btn primary xl block">${ic("swords")}<span>Create profile and play free</span></button>
   </form></section>`);
  $("#reg").onsubmit=async e=>{e.preventDefault();const fm=e.target;
    const msgs={name:"Enter your full name (at least 2 letters).",mobile:"Enter a valid 10-digit mobile starting with 6–9.",email:"Enter a valid email, e.g. you@gmail.com.",city:"Enter your city so we can reach you.",agree:"Tick the box to accept the Terms & Privacy Policy."};let first=null;
    for(const k in msgs){const el=fm.elements[k],bad=!el.checkValidity();el.setAttribute("aria-invalid",bad);$("#e-"+k).textContent=bad?msgs[k]:"";if(bad){el.setAttribute("aria-describedby","e-"+k);first=first||el;}}
    if(first){first.focus();return;}const btn=fm.querySelector("button");btn.disabled=true;btn.querySelector("span").textContent="Creating profile…";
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
  B={qs,i:0,score:0,combo:0,best:0,xp:0,subject,res:[]};go("#/play");
}
routes.play=async()=>{if(!B)return go("#/home");renderQ();};
routes.pyq=async()=>{if(!ME)return routes.register();
  const rows=Object.entries(window.CLA_SUBJECTS).map(([k,v],i)=>`<li><button class="line" data-s="${k}"><span class="ln">${String(i+1).padStart(2,"0")}</span><span class="lt">${esc(v)}</span><span class="lc">${POOL.filter(q=>q.s===k).length}</span>${ic("chev")}</button></li>`).join("");
  V(`<section class="hero slim"><h1 class="display">PYQ-pattern bank, 2015–2025</h1><p class="sub">Questions built on the topics RRB and RRC have asked again and again. These are practice questions, not copies of official papers.</p></section>
  <section class="panel"><ol class="lines">${rows}</ol></section>`);
  $$(".line").forEach(b=>b.onclick=()=>startBattle(b.dataset.s));};

function lamps(c){const n=Math.min(c,3);return `<div class="lamps ${c>=3?"hot":""}" aria-label="Combo ${c}">${[0,1,2].map(i=>`<i class="${i<n?"on":""}"></i>`).join("")}<b>${c>=5?"3×":c>=3?"2×":"1×"}</b></div>`;}
function renderQ(){
  const q=B.qs[B.i];const order=shuffle([0,1,2,3]);B.order=order;
  V(`<section class="arena" id="arena" aria-labelledby="qt">
   <div class="q-top"><a class="back" href="#/home" aria-label="Leave battle">${ic("back")}</a><span class="line-name">${esc(window.CLA_SUBJECTS[q.s]||q.s)}</span><span class="qnum"><b>${String(B.i+1).padStart(2,"0")}</b>/${String(B.qs.length).padStart(2,"0")}</span></div>
   <div class="ticks" aria-hidden="true">${B.qs.map((_,k)=>`<i class="${k<B.i?(B.res[k]?"ok":"bad"):k===B.i?"cur":""}"></i>`).join("")}</div>
   <div class="q-meta">${lamps(B.combo)}<span class="mut small">+${XP_BASE*(B.combo+1>=5?3:B.combo+1>=3?2:1)} XP if correct</span></div>
   <h1 class="q-text" id="qt">${esc(q.q)}</h1>${q.qh?`<p class="q-hi" lang="hi-Latn">${esc(q.qh)}</p>`:""}
   <div id="opts" role="group" aria-label="Options">${order.map((oi,k)=>`<button class="opt" data-oi="${oi}" aria-keyshortcuts="${k+1}"><span class="k">${"ABCD"[k]}</span><span class="ot">${esc(q.o[oi])}</span><span class="res" aria-hidden="true"></span></button>`).join("")}</div>
   <div class="expl" id="expl"><div class="in"><h2>Why</h2><p>${esc(q.e||"")}</p>${q.eh?`<p class="e-hi" lang="hi-Latn">${esc(q.eh)}</p>`:""}</div></div>
   <div id="nextWrap" class="hide"><button class="btn primary xl block" id="next">${B.i+1<B.qs.length?t("next"):"Finish battle"}</button></div>
   <p class="keys mut small" aria-hidden="true">Keys: 1–4 or A–D to answer, Enter for next</p>
  </section><div class="ad-slot" data-slot="infeed"></div>`);
  $$(".opt").forEach(b=>b.onclick=()=>answer(b));
  renderAds();
}
document.addEventListener("keydown",e=>{if(!B||!$("#arena")||$("#modal").classList.contains("on")||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  const k=e.key.toLowerCase(),idx="1234".indexOf(k)>=0?"1234".indexOf(k):"abcd".indexOf(k);
  const opts=$$(".opt:not([disabled])");if(idx>=0&&opts.length===4){e.preventDefault();answer(opts[idx]);}
  else if(e.key==="Enter"&&$("#next")&&!$("#nextWrap").classList.contains("hide")&&document.activeElement!==$("#next")){e.preventDefault();$("#next").click();}});
async function answer(btn){
  if(!isVip()&&freeLeft()<=0){return paywall();}
  SFX.tap();const q=B.qs[B.i],oi=+btn.dataset.oi,ok=oi===q.a;
  $$(".opt").forEach(b=>{b.disabled=true;if(+b.dataset.oi===q.a){b.classList.add("ok");b.querySelector(".res").innerHTML=ic("check");b.setAttribute("aria-label","Correct answer: "+b.querySelector(".ot").textContent);}});
  const before=rankOf(ME.xp).lvl;const ar=$("#arena");
  if(ok){B.combo++;B.best=Math.max(B.best,B.combo);B.score++;const mult=B.combo>=5?3:B.combo>=3?2:1;const gain=XP_BASE*mult;B.xp+=gain;ME.xp+=gain;ME.correct++;
    SFX.win();floatXp(btn,"+"+gain+" XP");ar.classList.add("flash-ok");
    if(B.combo===3)popText("3× COMBO · UNSTOPPABLE");else if(mult===2)popText("CRITICAL HIT +50 XP");else if(B.combo===5)popText("5 STREAK · 3× XP MODE");else if(mult===3)popText("LEGENDARY +75 XP");
  }else{btn.classList.add("bad");btn.querySelector(".res").innerHTML=ic("x");B.combo=0;SFX.lose();ar.classList.add("flash-bad");if(navigator.vibrate)navigator.vibrate(120);}
  B.res[B.i]=ok;$(".q-meta .lamps").outerHTML=lamps(B.combo);
  ME.attempted++;if(!isVip())ME.freeUsed=(ME.freeUsed||0)+1;
  ME.done=[...new Set([...(ME.done||[]),q.id])];if(ME.done.length>=POOL.length)ME.done=[q.id]; /* repeat only after every question is seen */touchStreak();await saveMe();renderHud();
  $("#live").textContent=ok?"Correct! Explanation shown below.":"Wrong answer. Correct option highlighted; explanation shown below.";$("#expl").classList.add("open");$("#nextWrap").classList.remove("hide");setTimeout(()=>$("#next")?.focus({preventScroll:true}),80);
  $("#next").onclick=()=>{B.i++;if(B.i>=B.qs.length)return finishBattle();if(!isVip()&&freeLeft()<=0)return paywall();renderQ();window.scrollTo(0,0);};
  const after=rankOf(ME.xp);if(after.lvl>before){setTimeout(()=>{SFX.level();confetti();modal(`<div class="center"><div class="medal">${ic("trophy")}</div><h2 class="display">Level up</h2><p class="big-gold">Lv${after.lvl} ${esc(after.name)}</p>${routeMap(ME.xp)}<button class="btn primary xl block" id="keepB">Keep battling</button></div>`);$("#keepB").onclick=closeModal;},500);}
}
function finishBattle(){
  const r=rankOf(ME.xp);if(B.score>=7)confetti();SFX.level();
  const pct=Math.round(B.score/B.qs.length*100);
  V(`<section class="report" aria-labelledby="rp">
   <h1 class="display" id="rp">${B.score>=8?"Signal green. Brilliant run.":B.score>=5?"Solid run. Push for 8+.":"Rough line. Read the explanations, then go again."}</h1>
   <div class="scorecard" id="card">
    <div class="sc-score"><b>${B.score}</b><span>/${B.qs.length}</span></div>
    <dl><div><dt>Accuracy</dt><dd>${pct}%</dd></div><div><dt>Best combo</dt><dd>${B.best}×</dd></div><div><dt>XP earned</dt><dd>+${B.xp}</dd></div><div><dt>Rank</dt><dd>Lv${r.lvl}</dd></div></dl>
    <div class="ticks big" aria-hidden="true">${B.res.map(x=>`<i class="${x?"ok":"bad"}"></i>`).join("")}</div>
   </div>
   <div class="cta-row"><button class="btn wa xl" id="share">${ic("chat")}<span>Challenge friends on WhatsApp</span></button><button class="btn primary xl" id="again">${ic("swords")}<span>Next battle</span></button></div>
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
function renderMock(){const q=M.qs[M.i];const done=Object.keys(M.ans).length;
  V(`<section class="arena" aria-labelledby="mq"><div class="q-top"><span class="line-name">Mock · ${esc(window.CLA_SUBJECTS[q.s]||"")}</span><span class="timer" id="mt" role="timer"></span></div>
  <div class="q-meta"><span class="qnum"><b>${M.i+1}</b>/${M.qs.length}</span><span class="mut small">${done} answered · +1 correct, −1/3 wrong</span></div>
  <h1 class="q-text" id="mq">${esc(q.q)}</h1>${q.qh?`<p class="q-hi" lang="hi-Latn">${esc(q.qh)}</p>`:""}
  ${q.o.map((o,k)=>`<button class="opt ${M.ans[M.i]===k?"sel":""}" data-k="${k}" aria-pressed="${M.ans[M.i]===k}"><span class="k">${"ABCD"[k]}</span><span class="ot">${esc(o)}</span></button>`).join("")}
  <div class="row2"><button class="btn ghost" id="prev" ${M.i?"":"disabled"}>${ic("back")}<span>Previous</span></button><button class="btn ghost" id="nx" ${M.i+1<M.qs.length?"":"disabled"}><span>Next</span>${ic("chev")}</button></div>
  <button class="btn gold block" id="sub">Submit mock</button></section>`);
  $$(".opt").forEach(b=>b.onclick=()=>{SFX.tap();M.ans[M.i]=+b.dataset.k;$$(".opt").forEach(x=>{x.classList.toggle("sel",x===b);x.setAttribute("aria-pressed",x===b);});});
  $("#prev").onclick=()=>{M.i--;renderMock();};$("#nx").onclick=()=>{if(M.i+1<M.qs.length){M.i++;renderMock();}};$("#sub").onclick=()=>{if(confirm(`Submit now? ${M.qs.length-Object.keys(M.ans).length} unanswered.`))submitMock();};
  tickMock();}
function tickMock(){const el=$("#mt");if(!el||!M)return;const l=M.end-Date.now();if(l<=0)return submitMock();el.innerHTML=ic("clock")+" "+Math.floor(l/6e4)+":"+String(Math.floor(l%6e4/1e3)).padStart(2,"0");setTimeout(tickMock,1000);}
async function submitMock(){if(!M)return;let c=0,w=0;const wrong=[];M.qs.forEach((q,i)=>{if(M.ans[i]===undefined)return;if(M.ans[i]===q.a)c++;else{w++;wrong.push(q);}});
  const score=(c-w/3).toFixed(2);ME.xp+=c*10;ME.attempted+=c+w;ME.mockBest=Math.max(ME.mockBest||0,+score);await saveMe();renderHud();const mq=M;M=null;confetti();
  V(`<section class="report"><h1 class="display">Mock result</h1><div class="scorecard"><div class="sc-score"><b>${score}</b><span>/${mq.qs.length}</span></div>
  <dl><div><dt>Correct</dt><dd>${c}</dd></div><div><dt>Wrong</dt><dd>${w}</dd></div><div><dt>Skipped</dt><dd>${mq.qs.length-c-w}</dd></div><div><dt>XP</dt><dd>+${c*10}</dd></div></dl></div>
  <section class="panel"><h2>Review wrong answers</h2>${wrong.map(q=>`<details><summary>${esc(q.q)}</summary><p><b class="pill-ok">${ic("check")} ${esc(q.o[q.a])}</b><br>${esc(q.e)}</p></details>`).join("")||"<p class='mut'>No wrong answers. Outstanding.</p>"}</section></section>`);}

/* ---------- Leaderboard (simulated practice league) ---------- */
const RIVALS=[["Aarav S.","Lucknow",4120],["Priya M.","Jaipur",3650],["Rohit K.","Patna",3190],["Sneha R.","Guwahati",2740],["Vikram T.","Bhopal",2310],["Ananya D.","Kolkata",1980],["Imran A.","Prayagraj",1620],["Kavya N.","Hubballi",1240],["Deepak Y.","Delhi",910],["Megha P.","Nagpur",560],["Arjun B.","Bilaspur",320],["Ritu G.","Jabalpur",140]];
routes.rank=async()=>{if(!ME)return routes.register();
  const day=Math.floor(Date.now()/DAY);const list=RIVALS.map(([n,c,x],i)=>({n,c,x:x+((day*37+i*13)%90)}));list.push({n:ME.name+" (you)",c:ME.city,x:ME.xp,me:true});list.sort((a,b)=>b.x-a.x);
  const pos=list.findIndex(x=>x.me)+1;const top=list.slice(0,10);if(pos>10)top.push(list[pos-1]);
  V(`<section class="hero slim"><h1 class="display">You're #${pos} on the board</h1><p class="sub">${pos>1?`${list[pos-2].x-ME.xp+1} XP to pass ${esc(list[pos-2].n)}.`:"Top of the board. Defend it."} Practice league with simulated rivals.</p></section>
   <section class="panel"><ol class="board">${top.map(u=>{const i=list.indexOf(u)+1;return `<li class="${u.me?"me":""} ${i<=3?"p"+i:""}"><span class="pos">${i}</span><span class="nm">${esc(u.n)}<small>${esc(u.c)}</small></span><span class="x">${u.x}<small>XP</small></span></li>`;}).join("")}</ol></section>
   <section class="panel"><h2>The route</h2>${routeMap(ME.xp)}<ul class="ladder">${RANKS.map((r,i)=>`<li class="${rankOf(ME.xp).lvl-1===i?"now":""}"><b>${CODES[i]}</b><span>${esc(r[1])}</span><em>${r[0]} XP</em></li>`).join("")}</ul></section>`);};

/* ---------- VIP / Paywall / Payment flow ---------- */
function vipTicket(){return `<div class="ticket">
  <div class="t-main"><p class="t-k">VIP PASS</p><p class="t-price"><b>₹${CFG.price}</b><span>for ${CFG.validityDays} days</span></p>
   <p class="t-v">${esc(CFG.paywallValue)}</p>
   <ul class="t-list"><li>${ic("check")} All ${POOL.length}+ MCQs, new ones added regularly</li><li>${ic("check")} Unlimited battles, combos and XP</li><li>${ic("check")} Full mock tests with −1/3 marking</li><li>${ic("check")} Official VIP aspirants WhatsApp group</li></ul></div>
  <div class="t-stub" aria-hidden="true"><span>${CFG.validityDays}</span><small>DAYS</small></div></div>
  <p class="ticker">${ic("live")} ${esc(CFG.socialProof)}</p>
  <button class="btn gold xl block" id="payNow">${ic("card")}<span>Pay ₹${CFG.price} and unlock VIP</span></button>
  <p class="small mut center">Secure payment by Cashfree. You'll return here automatically.</p>`;}
function paywall(){
  if(!ME)return go("#/register");
  const canBonus=!ME.bonusUsed&&CFG.referralBonus>0;
  modal(`<h2 class="display center">Your ${CFG.freeLimit} free questions are done</h2>${vipTicket()}
   ${canBonus?`<button class="btn ghost block" id="bonus">${ic("gift")}<span>Share on WhatsApp for ${CFG.referralBonus} bonus questions</span></button>`:""}
   <a class="btn ghost block" href="#/home">Maybe later</a>`);
  $("#payNow").onclick=payNow;
  if(canBonus)$("#bonus").onclick=async()=>{const url=CFG.siteUrl||location.href;window.open("https://wa.me/?text="+encodeURIComponent("🚆 Free Railway Chief Law Assistant MCQ Arena – Railways Act, D&A Rules, Constitution with explanations. Play 10 free: "+url),"_blank","noopener");ME.bonusUsed=true;await saveMe();closeModal();toast(`+${CFG.referralBonus} bonus questions unlocked`);};
}
async function payNow(){ME.paymentClicked=true;ME.paymentClickedAt=new Date().toISOString();await saveMe();await kvSet("payIntent",{mobile:ME.mobile,ts:Date.now()});syncLead("payment_click");
  location.href=CFG.paymentUrl;}
routes.vip=async()=>{if(!ME)return routes.register();
  if(isVip())V(`<section class="hero slim center"><div class="medal">${ic("crown")}</div><h1 class="display">VIP active</h1><p class="big-gold">${vipLeft()}${isAdm()?"":" left"}</p><p class="sub">${isAdm()?"Admin access on this device – all "+POOL.length+" questions free":"Valid till "+DTF.format(ME.vipExpiry)}</p>
    <div class="cta-row"><a class="btn primary xl" href="#/home">${ic("swords")}<span>Battle</span></a><a class="btn wa xl" href="${esc(CFG.waGroupUrl)}" target="_blank" rel="noopener">${ic("chat")}<span>VIP WhatsApp group</span></a></div></section>`);
  else{V(`<section class="paywall-page"><h1 class="display center">${ME.vipExpiry?"Renew your VIP pass":"Unlock the full arena"}</h1>${ME.vipExpiry?`<p class="pill-bad center">Your VIP expired on ${DF.format(ME.vipExpiry)}. Renew ₹${CFG.price} for the next ${CFG.validityDays} days.</p>`:""}${vipTicket()}</section>`);$("#payNow").onclick=payNow;}};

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
  modal(`<div class="center"><div class="medal ok">${ic("check")}</div><h2 class="display">₹${CFG.price} payment received</h2>
   <ol class="steps"><li class="on"><b>Step 1</b> Join the official VIP aspirants WhatsApp group</li><li><b>Step 2</b> Come back to this tab. Your ${CFG.validityDays}-day VIP unlocks automatically.</li></ol>
   <a class="btn wa xl block" id="waJoin" href="${esc(CFG.waGroupUrl)}" target="_blank" rel="noopener">${ic("chat")}<span>Join VIP WhatsApp group and activate</span></a>
   <button class="btn ghost block hide" id="actNow">${ic("check")}<span>I've joined. Activate VIP now</span></button></div>`,{lock:true});
  $("#waJoin").onclick=async()=>{ME.waJoined=true;await saveMe();await kvSet("waPending",true);setTimeout(()=>$("#actNow")&&$("#actNow").classList.remove("hide"),1500);};
  $("#actNow").onclick=activateVip;}
async function activateVip(){const pend=await kvGet("pendingPayment");if(!pend||!ME)return;
  const base=(ME.vipExpiry||0)>Date.now()?ME.vipExpiry:Date.now();ME.vipStart=Date.now();ME.vipExpiry=base+CFG.validityDays*DAY;ME.txns=[...(ME.txns||[]),pend.txn];ME.paid=true;ME.waJoined=true;
  await saveMe();await db.del("kv","pendingPayment");await db.del("kv","waPending");syncLead("vip_activated");renderHud();
  confetti(260);SFX.level();
  modal(`<div class="center"><div class="medal">${ic("crown")}</div><h2 class="display">VIP unlocked</h2><p class="big-gold">${CFG.validityDays} days of full access</p><p class="sub">All ${POOL.length}+ MCQs, unlimited battles and mock tests are open.</p><a class="btn gold xl block" href="#/home">${ic("swords")}<span>Enter the VIP arena</span></a></div>`);}
async function onReturn(){if(document.visibilityState!=="visible")return;if(await kvGet("waPending")&&await kvGet("pendingPayment"))activateVip();}
document.addEventListener("visibilitychange",onReturn);window.addEventListener("focus",onReturn);
/* ---------- Static pages ---------- */
routes.terms=async()=>V(`<section class="panel prose"><h1 class="display">Terms &amp; Refund</h1><p class="mut">VIP Pass: ₹${CFG.price} for ${CFG.validityDays} days of access on the device/browser where it is activated. Content is for practice; verify with bare acts and official notifications. This platform is not affiliated with RRB, RRC or Indian Railways. For payment issues or refunds contact us via the VIP WhatsApp group with your payment reference.</p></section>`);
routes.privacy=async()=>V(`<section class="panel prose"><h1 class="display">Privacy</h1><p class="mut">Your name, mobile, email, city and progress are stored in your browser (IndexedDB) and shared with the site administrator to manage your account and contact you about it. We do not sell your data. Clearing browser data removes local progress.</p></section>`);
routes.admin=async()=>{location.href="admin.html";};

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
  if(window.CLA_ADMIN_PAGE){await loadConfig();await loadMe();await buildPool();window.dispatchEvent(new Event("cla-ready"));return;}
  $("#yr").textContent=new Date().getFullYear();
  const th=localStorage.getItem("theme");if(th)document.documentElement.dataset.theme=th;
  const setTheme=n=>{document.documentElement.dataset.theme=n;document.documentElement.style.colorScheme=n;$('meta[name="theme-color"]').content=n==="light"?"#F1F5F9":"#090D16";$("#btnTheme").setAttribute("aria-label",n==="light"?"Switch to Dark Mode":"Switch to Light Mode");};setTheme(document.documentElement.dataset.theme);
  $("#btnTheme").onclick=()=>{const n=document.documentElement.dataset.theme==="light"?"dark":"light";setTheme(n);localStorage.setItem("theme",n);};
  const setMute=()=>{const b=$("#btnMute");b.innerHTML=ic(muted?"mute":"vol");b.setAttribute("aria-pressed",muted);b.setAttribute("aria-label",muted?"Unmute Sound":"Mute Sound");};setMute();$("#btnMute").onclick=()=>{muted=!muted;localStorage.setItem("muted",muted?"1":"0");setMute();};
  $("#btnLang").onclick=()=>{LANG=LANG==="en"?"hi":"en";localStorage.setItem("lang",LANG);router();};
  await loadConfig();await loadMe();
  if(isAdm()&&!ME){ME={mobile:"admin",name:"Admin",email:"",city:"",regDate:new Date().toISOString(),xp:0,attempted:0,correct:0,freeUsed:0,done:[],streak:0,paymentClicked:false,waJoined:false,vipExpiry:0,txns:[]};await saveMe();await kvSet("current","admin");}
  await buildPool();applyConfig();
  const handled=await handlePaymentParam();
  if(!handled&&ME&&await kvGet("pendingPayment")&&!(await kvGet("waPending")))paymentReturn(await kvGet("pendingPayment"));
  await router();
  setInterval(renderHud,30000);
  if("serviceWorker" in navigator&&location.protocol!=="file:")navigator.serviceWorker.register("sw.js").catch(()=>{});
}
window.CLA={db,kvGet,kvSet,esc,toast,modal,closeModal,confetti,router,go,applyConfig,buildPool,loadConfig,rankOf,orderStatus,
  get cfg(){return CFG},set cfg(v){CFG=v},get pool(){return POOL},deepMerge,syncLead,ic:(n,c)=>`<svg class="ic ${c||""}" aria-hidden="true"><use href="#i-${n}"/></svg>`};
boot();
})();
