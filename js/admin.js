/* RailLaw Arena – Admin Console (admin.html). Login-gated. API keys & tokens live only in this browser's IndexedDB. */
(function(){
"use strict";
const C=window.CLA,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],esc=C.esc,ic=C.ic;
const HASH="73e7ca3dadece28faf820c564817bfe89c44e4b187a11fea6f94d5c88c7a395d"; // sha256("USERNAME|PASSWORD")
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,"0")).join("");
const SUBJ=window.CLA_SUBJECTS;
const DTF=new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeStyle:"short"});const fmtD=d=>{const t=new Date(d);return d&&!isNaN(t)?DTF.format(t):"";};
const INR=n=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n);
let DIRTY=false;

/* ---------- storage ---------- */
const DEF_SECRETS={aiBase:"",aiKey:"",aiModel:"",batch:10,ghOwner:"lakhilohia",ghRepo:"upscapp",ghBranch:"main",ghToken:"",sheetKey:"",vault:[]};
const secrets=async()=>Object.assign({},DEF_SECRETS,(await C.kvGet("adminSecrets"))||{});
const saveSecrets=s=>C.kvSet("adminSecrets",s);
const draft=async()=>(await C.kvGet("adminDraft"))||{};
async function saveDraft(patch){const d=C.deepMerge(await draft(),patch);await C.kvSet("adminDraft",d);C.cfg=C.deepMerge(C.cfg,patch);DIRTY=false;C.toast("Saved. Open Publish to make it live for all visitors.",3200);}
const loadScript=src=>new Promise((res,rej)=>{if($(`script[src="${src}"]`))return res();const s=document.createElement("script");s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});
const loadCss=href=>{if(!$(`link[href="${href}"]`)){const l=document.createElement("link");l.rel="stylesheet";l.href=href;document.head.appendChild(l);}};
function download(name,data,type){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}
const setStatus=(el,msg,kind="")=>{el.className="status "+kind;el.textContent=msg;};

/* ---------- code editor (CodeMirror 5, textarea fallback) ---------- */
const CM="https://cdnjs.cloudflare.com/ajax/libs/codemirror/5.65.16/";
let cmReady=null;
function loadCM(){return cmReady||(cmReady=(async()=>{loadCss(CM+"codemirror.min.css");loadCss(CM+"theme/material-darker.min.css");
  await loadScript(CM+"codemirror.min.js");for(const m of ["xml","javascript","css","htmlmixed"])await loadScript(CM+"mode/"+m+"/"+m+".min.js");return true;})().catch(()=>false));}
const modeFor=p=>/\.html?$/.test(p)?"htmlmixed":/\.css$/.test(p)?"css":/\.json$/.test(p)?{name:"javascript",json:true}:/\.js$/.test(p)?"javascript":null;
async function makeEditor(host,value,mode,{short=false,label="Code editor"}={}){
  host.className="editor-wrap"+(short?" short":"");host.innerHTML=`<textarea spellcheck="false" aria-label="${esc(label)}"></textarea>`;const ta=$("textarea",host);ta.value=value||"";
  const ok=await loadCM();
  if(ok&&window.CodeMirror){const cm=CodeMirror.fromTextArea(ta,{mode,theme:"material-darker",lineNumbers:true,lineWrapping:true,tabSize:2,indentUnit:2,viewportMargin:50});
    cm.on("change",()=>{DIRTY=true;host.dispatchEvent(new Event("edit"));});return {get:()=>cm.getValue(),set:v=>cm.setValue(v),cm};}
  ta.addEventListener("input",()=>{DIRTY=true;host.dispatchEvent(new Event("edit"));});return {get:()=>ta.value,set:v=>{ta.value=v;},cm:null};}

/* ---------- GitHub ---------- */
const b64e=t=>btoa(unescape(encodeURIComponent(t))),b64d=b=>decodeURIComponent(escape(atob(b.replace(/\n/g,""))));
async function gh(path,opts={}){const s=await secrets();if(!s.ghToken)throw new Error("Add a GitHub token in API Keys first.");
  const url=`https://api.github.com/repos/${encodeURIComponent(s.ghOwner)}/${encodeURIComponent(s.ghRepo)}/contents/${path.split("/").map(encodeURIComponent).join("/")}`;
  return {url,s,H:{Authorization:"Bearer "+s.ghToken,Accept:"application/vnd.github+json"}};}
async function ghGet(path){const {url,s,H}=await gh(path);const r=await fetch(url+"?ref="+encodeURIComponent(s.ghBranch),{headers:H});if(r.status===404)return {text:"",sha:null};if(!r.ok)throw new Error("GitHub HTTP "+r.status+" – check token, owner, repo and branch in API Keys.");const j=await r.json();return {text:b64d(j.content||""),sha:j.sha};}
async function ghPut(path,text,msg){const {url,s,H}=await gh(path);let sha=null;try{sha=(await ghGet(path)).sha;}catch(e){}
  const r=await fetch(url,{method:"PUT",headers:H,body:JSON.stringify({message:msg,content:b64e(text),branch:s.ghBranch,...(sha?{sha}:{})})});if(!r.ok)throw new Error("GitHub HTTP "+r.status+": "+(await r.text()).slice(0,160));return true;}

/* ---------- shell ---------- */
const NAV=[["Overview",[["dash","Dashboard","dash"],["users","Users & leads","users"]]],
 ["Website",[["theme","Theme HTML editor","code"],["custom","Custom code","file"],["seo","SEO & GEO","search"],["ads","Ad slots","mega"],["links","Backlinks","link"]]],
 ["Content",[["mcq","All MCQs (practice)","book"],["questions","Questions (CSV & AI)","table"]]],
 ["Business",[["pay","Payment & VIP","pay"],["keys","API keys","key"],["publish","Publish","rocket"]]]];
const ALL=NAV.flatMap(g=>g[1]);
function shell(){const cur=(location.hash.slice(1)||"dash").split("?")[0];
  $("#adminRoot").innerHTML=`<div class="adm-shell"><aside class="side" aria-label="Admin sections"><a class="logo" href="index.html" translate="no">${ic("signal","mark")}<span>Rail<b>Law</b></span><span class="lg-full">Admin</span></a>
   ${NAV.map(([g,items])=>`<p class="grp">${g}</p>`+items.map(([k,l,i])=>`<a href="#${k}" ${k===cur?'aria-current="page"':""}>${ic(i)}${l}</a>`).join("")).join("")}
   <div class="foot"><a href="index.html" target="_blank" rel="noopener">${ic("eye")}View site</a><a href="#" id="logout">${ic("logout")}Log out</a></div></aside>
   <div><nav class="mob-nav" aria-label="Admin sections">${ALL.map(([k,l,i])=>`<a href="#${k}" ${k===cur?'aria-current="page"':""}>${ic(i)}${l}</a>`).join("")}<a href="#" id="logout2">${ic("logout")}Log out</a></nav>
   <main class="main" id="pane" tabindex="-1"></main></div></div>`;
  const lo=e=>{e.preventDefault();sessionStorage.removeItem("claAdmin");try{localStorage.removeItem("claAdminUnlock");}catch(e){}location.reload();};$("#logout").onclick=lo;$("#logout2").onclick=lo;
  const f=PAGES[cur]||PAGES.dash;f();}
const head=(t,p,acts="")=>`<div class="page-head"><div><h1>${t}</h1>${p?`<p>${p}</p>`:""}</div><div class="acts">${acts}</div></div>`;
window.addEventListener("hashchange",()=>{if(!sessionStorage.getItem("claAdmin"))return;if(DIRTY&&!confirm("You have unsaved changes. Leave this section?"))return;DIRTY=false;shell();});
window.addEventListener("beforeunload",e=>{if(DIRTY){e.preventDefault();e.returnValue="";}});

function login(){
  $("#adminRoot").innerHTML=`<main class="login-wrap"><form class="panel login-card" id="lf">
   <a class="logo" href="index.html" translate="no" style="margin-bottom:14px">${ic("signal","mark")}<span>Rail<b>Law</b></span><span class="lg-full">Admin</span></a>
   <h1 class="display" style="font-size:26px">Admin login</h1><p class="mut small">Restricted area. Settings, API keys and leads are only visible after login.</p>
   <label for="a-u">Username</label><input id="a-u" name="u" autocomplete="username" spellcheck="false" autocapitalize="none" required>
   <label for="a-p">Password</label><input id="a-p" name="p" type="password" autocomplete="current-password" required>
   <div class="err" id="a-err" role="alert"></div>
   <button class="btn primary block" style="margin-top:16px">Log in</button></form></main>`;
  $("#lf").onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));const n=+(sessionStorage.getItem("claTry")||0);
    if(n>=5){$("#a-err").textContent="Too many attempts. Close this tab and try again later.";return;}
    if(await sha(f.u.trim()+"|"+f.p)===HASH){sessionStorage.setItem("claAdmin","1");try{localStorage.setItem("claAdminUnlock","1");}catch(e){}const d=await draft();C.cfg=C.deepMerge(C.cfg,d);await C.buildPool();shell();}
    else{sessionStorage.setItem("claTry",n+1);$("#a-err").textContent="Wrong username or password. Check Caps Lock and try again.";$("#a-u").focus();}};
  $("#a-u").focus();
}

/* ---------- data ---------- */
const COLS=["S.No","Name","Mobile Number","Email","Address","Registration Date","XP & Rank","Questions Attempted","Payment Clicked","WhatsApp VIP Joined","Order Status","Plan Amount (₹)","Expiry Date"];
function toRow(u,i){return [i+1,u.name,u.mobile,u.email||"",u.city||"",fmtD(u.regDate),`${u.xp||0} · ${C.rankOf(u.xp||0).name}`,u.attempted||0,u.paymentClicked?"Yes":"No",u.waJoined?"Yes":"No",u.status||C.orderStatus(u),(u.vipExpiry?C.cfg.price:0),u.vipExpiry?fmtD(u.vipExpiry):""];}
async function loadRows(){const local=(await C.db.all("users")).map(u=>({...u,status:C.orderStatus(u)}));const map=new Map(local.map(u=>[u.mobile,u]));const s=await secrets();
  if(C.cfg.leadWebhook&&s.sheetKey){try{const r=await fetch(C.cfg.leadWebhook+(C.cfg.leadWebhook.includes("?")?"&":"?")+"key="+encodeURIComponent(s.sheetKey));const arr=await r.json();
    (Array.isArray(arr)?arr:arr.rows||[]).forEach(x=>{const u={name:x.name,mobile:String(x.mobile||""),email:x.email,city:x.city,regDate:x.regDate,xp:+x.xp||0,attempted:+x.attempted||0,paymentClicked:x.paymentClicked==="Yes"||x.paymentClicked===true,waJoined:x.waJoined==="Yes"||x.waJoined===true,vipExpiry:x.expiry?Date.parse(x.expiry):0,paymentClickedAt:x.updated};u.status=C.orderStatus(u);if(u.mobile)map.set(u.mobile,{...map.get(u.mobile),...u});});}catch(e){C.toast("Couldn't fetch cloud leads. Check the Lead Webhook URL in Payment & VIP and the Sheet key in API keys.",4200);}}
  return [...map.values()].sort((a,b)=>String(b.regDate).localeCompare(String(a.regDate)));}
const tagFor=s=>`<span class="tag ${s==="VIP Active"?"vip":s.startsWith("Abandoned")?"ab":s==="VIP Expired"?"ex":""}">${esc(s)}</span>`;
const waLink=u=>`https://wa.me/91${encodeURIComponent(u.mobile)}?text=${encodeURIComponent(`Hi ${u.name}, your Railway CLA VIP Pass (₹${C.cfg.price} for ${C.cfg.validityDays} days) is waiting. Complete it here: ${C.cfg.paymentUrl}`)}`;

const PAGES={};
PAGES.dash=async()=>{const rows=await loadRows();const vip=rows.filter(u=>u.status==="VIP Active"),ab=rows.filter(u=>u.status.startsWith("Abandoned")),ex=rows.filter(u=>u.status==="VIP Expired"),paid=rows.filter(u=>u.vipExpiry);const s=await secrets();
  $("#pane").innerHTML=head("Dashboard",`${rows.length} registrations. ${C.cfg.leadWebhook&&s.sheetKey?"Includes all visitors from your lead sheet.":"Only this browser's users are counted until you connect the lead sheet (Payment & VIP)."}`,`<a class="btn ghost" href="#users">${ic("users")}All users</a><a class="btn primary" href="#publish">${ic("rocket")}Publish</a>`)+
  `<div class="kpis"><div class="kpi"><b>${rows.length}</b><span>Registrations</span></div><div class="kpi"><b>${rows.filter(u=>u.status==="Free Lead").length}</b><span>Free users</span></div>
   <div class="kpi warn"><b>${ab.length}</b><span>Abandoned (clicked pay)</span></div><div class="kpi gold"><b>${vip.length}</b><span>VIP active</span></div>
   <div class="kpi ok"><b>${INR(paid.length*C.cfg.price)}</b><span>Revenue estimate</span></div><div class="kpi"><b>${ex.length}</b><span>Expired, renewal targets</span></div></div>
  <section class="panel"><h2>Follow up: abandoned payments</h2>${ab.length?`<div class="tbl"><table><tr><th>Name</th><th>Mobile</th><th>Clicked pay</th><th>Action</th></tr>${ab.map(u=>`<tr><td>${esc(u.name)}</td><td>${esc(u.mobile)}</td><td>${esc(fmtD(u.paymentClickedAt))}</td><td><a href="${waLink(u)}" target="_blank" rel="noopener">WhatsApp</a> · <a href="tel:+91${esc(u.mobile)}">Call</a></td></tr>`).join("")}</table></div>`:`<p class="mut">No abandoned payments right now.</p>`}</section>
  <section class="panel"><h2>Renewal targets</h2>${ex.length?`<div class="tbl"><table><tr><th>Name</th><th>Mobile</th><th>Expired</th><th>Action</th></tr>${ex.map(u=>`<tr><td>${esc(u.name)}</td><td>${esc(u.mobile)}</td><td>${esc(fmtD(u.vipExpiry))}</td><td><a href="${waLink(u)}" target="_blank" rel="noopener">WhatsApp</a></td></tr>`).join("")}</table></div>`:`<p class="mut">No expired VIP users yet.</p>`}</section>
  <section class="panel"><h2>Setup checklist</h2><ul class="hint" style="padding-left:18px;display:grid;gap:6px">
   <li>Cashfree return URL: <code>${esc((C.cfg.siteUrl||location.origin+location.pathname.replace(/admin\.html$/,"")))}?payment=success</code></li>
   <li>${s.ghToken?"✓":"✗"} GitHub token added (API keys) – needed for 1-click publish and the Theme HTML editor.</li>
   <li>${C.cfg.leadWebhook?"✓":"✗"} Lead webhook connected (Payment & VIP) – needed to see every visitor here.</li>
   <li>${s.aiBase?"✓":"✗"} AI endpoint added (API keys) – needed to generate new MCQs.</li></ul></section>`;};

PAGES.users=async()=>{const rows=await loadRows();
  $("#pane").innerHTML=head("Users & leads","Search, filter and export every profile.",`<button class="btn ghost" id="csv">${ic("down")}CSV</button><button class="btn ghost" id="xl">${ic("down")}Excel</button><button class="btn ghost" id="pdf">${ic("down")}PDF</button>`)+
   `<div class="toolbar"><input id="q" type="search" placeholder="Search name, mobile, email, city…" aria-label="Search users" autocomplete="off"><select id="st" aria-label="Filter by status"><option value="">All statuses</option><option>Free Lead</option><option>Abandoned / Pending</option><option>VIP Active</option><option>VIP Expired</option></select></div>
   <div class="tbl" tabindex="0" role="region" aria-label="Users table"><table id="ut"></table></div><p class="hint" id="cnt"></p>`;
  const filt=()=>{const q=$("#q").value.toLowerCase(),st=$("#st").value;return rows.filter(u=>(!st||u.status===st)&&(!q||[u.name,u.mobile,u.email,u.city].join(" ").toLowerCase().includes(q)));};
  const draw=()=>{const f=filt();$("#ut").innerHTML=`<tr>${COLS.map(c=>`<th>${c}</th>`).join("")}<th>Action</th></tr>`+f.map((u,i)=>`<tr>${toRow(u,i).map((v,k)=>`<td>${k===10?tagFor(String(v)):esc(v)}</td>`).join("")}<td><a href="${waLink(u)}" target="_blank" rel="noopener">WhatsApp</a></td></tr>`).join("");$("#cnt").textContent=`${f.length} of ${rows.length} users`;};
  $("#q").oninput=draw;$("#st").onchange=draw;draw();
  $("#csv").onclick=()=>download("raillaw-users.csv","﻿"+[COLS,...filt().map(toRow)].map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n"),"text/csv");
  $("#xl").onclick=async()=>{try{await loadScript("https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js");const ws=XLSX.utils.aoa_to_sheet([COLS,...filt().map(toRow)]);const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,"Users");XLSX.writeFile(wb,"raillaw-users.xlsx");}catch(e){C.toast("Excel library didn't load. Check your connection or use CSV.");}};
  $("#pdf").onclick=async()=>{try{await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");await loadScript("https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js");
    const doc=new window.jspdf.jsPDF({orientation:"landscape"});doc.setFontSize(13);doc.text("RailLaw Arena – Users ("+new Date().toLocaleDateString("en-IN")+")",14,14);
    doc.autoTable({head:[COLS.map(c=>c.replace("₹","Rs"))],body:filt().map(toRow).map(r=>r.map(v=>String(v).replace(/₹/g,"Rs"))),startY:20,styles:{fontSize:7}});doc.save("raillaw-users.pdf");}catch(e){C.toast("PDF library didn't load. Check your connection or use CSV.");}};};

/* ---------- Theme HTML editor (Blogger-style Edit HTML) ---------- */
const FILES=["index.html","css/style.css","js/app.js","js/config.js","js/questions.js","site-config.json","manifest.json","robots.txt","admin.html","css/admin.css","js/admin.js"];
PAGES.theme=async()=>{const s=await secrets();
  $("#pane").innerHTML=head("Theme HTML editor","Edit any file of the website, like Blogger's Edit HTML. Drafts autosave in this browser. Publish commits the file to GitHub; Netlify or GitHub Pages redeploys in about a minute.",
   `<button class="btn ghost" id="pv">${ic("eye")}Preview</button><button class="btn ghost" id="dl">${ic("down")}Download</button><button class="btn primary" id="pub">${ic("rocket")}Publish file</button>`)+
   `<div class="toolbar"><select id="fsel" aria-label="File">${FILES.map(f=>`<option>${f}</option>`).join("")}</select>
    <button class="btn ghost" id="fromLive">Load live file</button><button class="btn ghost" id="fromGh" ${s.ghToken?"":"disabled title='Add a GitHub token in API keys'"}>Load from GitHub</button><button class="btn red" id="revert">Discard draft</button></div>
   <p class="status" id="fst"></p><div id="ed"></div><iframe class="preview hide" id="pframe" title="Preview" sandbox="allow-scripts allow-same-origin"></iframe>
   <p class="hint">Broke something? Open the site with <code>?safe=1</code> to skip custom code, or use Discard draft and Load live file. Editing <code>js/admin.js</code> or <code>admin.html</code> can lock you out of this panel – keep a downloaded copy first.</p>`;
  let ed=null,cur=null;const st=$("#fst");
  const open=async(path,src)=>{cur=path;let text="",from="";const d=await C.kvGet("fileDraft:"+path);
    try{if(src==="gh"){text=(await ghGet(path)).text;from="GitHub";}else if(src==="live"||!d){const r=await fetch(path+"?v="+Date.now(),{cache:"no-store"});if(!r.ok)throw new Error("HTTP "+r.status);text=await r.text();from="live site";}else{text=d;from="your unpublished draft";}}
    catch(e){setStatus(st,"Couldn't load "+path+": "+e.message,"bad");return;}
    if(ed){ed.set(text);if(ed.cm)ed.cm.setOption("mode",modeFor(path));}else{ed=await makeEditor($("#ed"),text,modeFor(path),{label:"Editing "+path});let t;$("#ed").addEventListener("edit",()=>{clearTimeout(t);t=setTimeout(()=>{C.kvSet("fileDraft:"+cur,ed.get());setStatus(st,"Draft saved in this browser · "+new Date().toLocaleTimeString("en-IN"));},600);});}
    DIRTY=false;setStatus(st,`${path} loaded from ${from}. ${text.length.toLocaleString("en-IN")} characters.`);$("#pframe").classList.add("hide");};
  $("#fsel").onchange=e=>open(e.target.value);$("#fromLive").onclick=()=>open(cur,"live");$("#fromGh").onclick=()=>open(cur,"gh");
  $("#revert").onclick=async()=>{if(confirm("Discard your draft of "+cur+" and reload the live file?")){await C.db.del("kv","fileDraft:"+cur);open(cur,"live");}};
  $("#dl").onclick=()=>download(cur.split("/").pop(),ed.get(),"text/plain");
  $("#pv").onclick=async()=>{const f=$("#pframe");const base=location.href.replace(/admin\.html.*$/,"");let html;
    if(cur.endsWith(".html"))html=ed.get();else if(cur.endsWith(".css")&&cur!=="css/admin.css"){html=await (await fetch("index.html",{cache:"no-store"})).text();html=html.replace('<link rel="stylesheet" href="css/style.css">',`<style>${ed.get().replace(/<\/style/gi,"<\\/style")}</style>`);}
    else return C.toast("Preview works for HTML and CSS files. Download or publish to test JS files.");
    f.srcdoc=html.replace(/<head>/i,`<head><base href="${base}">`);f.classList.remove("hide");f.scrollIntoView({behavior:"smooth"});};
  $("#pub").onclick=async()=>{if(cur.endsWith(".json")){try{JSON.parse(ed.get());}catch(e){return setStatus(st,"Invalid JSON: "+e.message+". Fix it before publishing.","bad");}}
    if(!confirm(`Publish ${cur} to GitHub (${s.ghOwner}/${s.ghRepo}@${s.ghBranch})? This replaces the live file.`))return;setStatus(st,"Publishing…");
    try{await ghPut(cur,ed.get(),"Admin edit: "+cur);await C.db.del("kv","fileDraft:"+cur);DIRTY=false;setStatus(st,"Published "+cur+". Live after the host redeploys (about 1–2 minutes).","ok");C.confetti(80);}catch(e){setStatus(st,e.message,"bad");}};
  open(FILES[0]);};

/* ---------- Custom code (injected, no file edits) ---------- */
PAGES.custom=async()=>{const c=C.cfg.custom;
  $("#pane").innerHTML=head("Custom code","Inject CSS, HTML or JavaScript into every page without touching the theme files. Good for analytics tags, banners and style tweaks.",`<button class="btn red" id="rs">Reset to default</button><button class="btn primary" id="sv">Save</button>`)+
   `<section class="panel"><h2>Custom CSS</h2><div id="e1"></div></section>
   <section class="panel"><h2>Custom HTML</h2><label for="cpos">Position</label><select id="cpos" style="max-width:260px"><option value="footer" ${c.htmlPos!=="top"?"selected":""}>Before footer</option><option value="top" ${c.htmlPos==="top"?"selected":""}>Top of page</option></select><div id="e2" style="margin-top:10px"></div></section>
   <section class="panel"><h2>Custom JavaScript</h2><p class="hint" style="margin:0 0 10px">Runs once on page load. If it breaks the site, open <code>?safe=1</code>.</p><div id="e3"></div></section>`;
  const a=await makeEditor($("#e1"),c.css,"css",{short:true,label:"Custom CSS"}),b=await makeEditor($("#e2"),c.html,"htmlmixed",{short:true,label:"Custom HTML"}),j=await makeEditor($("#e3"),c.js,"javascript",{short:true,label:"Custom JavaScript"});
  $("#sv").onclick=()=>saveDraft({custom:{css:a.get(),html:b.get(),htmlPos:$("#cpos").value,js:j.get()}});
  $("#rs").onclick=()=>{if(confirm("Remove all custom CSS, HTML and JavaScript?")){a.set("");b.set("");j.set("");saveDraft({custom:{css:"",html:"",htmlPos:"footer",js:""}});}};};

/* ---------- Simple form pages ---------- */
let FID=0;const field=(k,l,v,type="text",extra="",hint="")=>{const id="fd"+(++FID);return `<div><label for="${id}">${l}</label><input id="${id}" name="${k}" data-k="${k}" type="${type}" value="${esc(v??"")}" autocomplete="off" spellcheck="false" ${extra}>${hint?`<p class="hint">${hint}</p>`:""}</div>`;};
const watch=()=>$$("#pane input,#pane textarea,#pane select").forEach(i=>i.addEventListener("input",()=>DIRTY=true));
PAGES.pay=async()=>{const c=C.cfg;
  $("#pane").innerHTML=head("Payment & VIP","Price, validity, payment link, WhatsApp group and paywall text.",`<button class="btn primary" id="sv">Save</button>`)+
   `<section class="panel"><h2>Payment</h2><div class="grid2">${field("paymentUrl","Cashfree payment form URL",c.paymentUrl,"url")}${field("waGroupUrl","VIP WhatsApp group URL",c.waGroupUrl,"url")}${field("price","Plan price (₹)",c.price,"number","min=1")}${field("validityDays","Validity (days)",c.validityDays,"number","min=1")}</div>
    <p class="hint">Set the Cashfree form's return URL to <code>${esc((c.siteUrl||location.origin+location.pathname.replace(/admin\.html$/,"")))}?payment=success</code></p></section>
   <section class="panel"><h2>Free tier & sharing</h2><div class="grid2">${field("freeLimit","Free questions",c.freeLimit,"number","min=0")}${field("referralBonus","Bonus questions for sharing",c.referralBonus,"number","min=0")}${field("siteUrl","Public site URL (share links)",c.siteUrl,"url","placeholder='Empty = current domain'")}</div></section>
   <section class="panel"><h2>Paywall text</h2><div class="grid2">${field("paywallHeadline","Headline",c.paywallHeadline)}${field("paywallValue","Value line",c.paywallValue)}${field("socialProof","Social proof line",c.socialProof)}</div></section>
   <section class="panel"><h2>Lead collection</h2>${field("leadWebhook","Lead webhook URL (Google Apps Script)",c.leadWebhook,"url","","Deploy <code>docs/apps-script.gs</code> from the GitHub repo as a web app and paste its /exec URL. Put the same ADMIN_KEY in API keys → Sheet read key.")}</section>`;
  watch();$("#sv").onclick=()=>{const p={};$$("#pane [data-k]").forEach(i=>p[i.dataset.k]=i.type==="number"?+i.value:i.value.trim());saveDraft(p);};};
PAGES.seo=async()=>{const s=C.cfg.seo;
  $("#pane").innerHTML=head("SEO & GEO","Meta tags and schema for Google, AI Overviews, ChatGPT and Perplexity.",`<button class="btn primary" id="sv">Save</button>`)+
   `<section class="panel">${field("title","Meta title",s.title,"text","maxlength=70")}<label for="sd">Meta description</label><textarea id="sd" data-k="description" style="min-height:90px;font-family:var(--fb)">${esc(s.description)}</textarea>
   <label for="sk">Keywords (comma separated)</label><textarea id="sk" data-k="keywords" style="min-height:90px;font-family:var(--fb)">${esc(s.keywords)}</textarea>
   <div class="grid2">${field("canonical","Canonical URL",s.canonical,"url","placeholder='Empty = current domain'")}${field("ogImage","Share image URL",s.ogImage,"url")}</div></section>
   <section class="panel"><h2>Extra JSON-LD schema</h2><div id="je"></div><p class="hint">The 25 FAQs and the main schema are written directly in index.html so AI crawlers that don't run JavaScript can read them. Edit them in Theme HTML editor → index.html.</p></section>`;
  watch();const je=await makeEditor($("#je"),s.extraJsonLd,{name:"javascript",json:true},{short:true,label:"Extra JSON-LD"});
  $("#sv").onclick=()=>{const p={};$$("#pane [data-k]").forEach(i=>p[i.dataset.k]=i.value.trim());p.extraJsonLd=je.get().trim();if(p.extraJsonLd){try{JSON.parse(p.extraJsonLd);}catch(e){return C.toast("Extra JSON-LD isn't valid JSON. Fix the syntax or clear it.");}}saveDraft({seo:p});};};
PAGES.ads=async()=>{const a=C.cfg.ads,K=["header","infeed","sidebar","footer"],N={header:"Header banner",infeed:"Between questions",sidebar:"Below content",footer:"Footer"};
  $("#pane").innerHTML=head("Ad slots","Paste AdSense, AdMob web or affiliate banner code into any slot and switch it on.",`<button class="btn primary" id="sv">Save</button>`)+K.map(k=>`<section class="panel"><div class="toolbar" style="justify-content:space-between"><h2 style="margin:0">${N[k]}</h2><label class="check" style="margin:0"><input type="checkbox" data-on="${k}" ${a[k]?.on?"checked":""}><span>Enabled</span></label></div><div id="ad-${k}"></div></section>`).join("");
  const eds={};for(const k of K)eds[k]=await makeEditor($("#ad-"+k),a[k]?.html||"","htmlmixed",{short:true,label:N[k]+" ad code"});
  $("#sv").onclick=()=>{const ads={};K.forEach(k=>ads[k]={on:$(`[data-on="${k}"]`).checked,html:eds[k].get()});saveDraft({ads});};};
PAGES.mcq=()=>{const SUB=window.CLA_SUBJECTS,PER=25;let f="",sub="",pg=0,show=false;
  $("#pane").innerHTML=head("All MCQs",`All ${C.pool.length.toLocaleString("en-IN")} questions, free for you. Read them here with answers, or play them in the Arena – on this device the paywall is off for you.`,
   `<a class="btn gold" href="index.html#/home" target="_blank" rel="noopener">${ic("rocket")}Play in Arena</a>`)+
   `<section class="panel"><div class="toolbar"><label class="sr-only" for="qs">Search questions</label><input id="qs" type="search" placeholder="Search e.g. Section 124A, Article 21, train…" autocomplete="off">
    <label class="sr-only" for="qf">Subject</label><select id="qf"><option value="">All subjects</option>${Object.entries(SUB).map(([k,v])=>`<option value="${k}">${esc(v)} (${C.pool.filter(q=>q.s===k).length})</option>`).join("")}</select>
    <label class="chk"><input type="checkbox" id="qa"> Show answers</label></div><p class="hint" id="qc" aria-live="polite"></p><ol class="mcq-list" id="ql"></ol>
    <div class="toolbar"><button class="btn ghost" id="qp">Previous</button><button class="btn ghost" id="qn">Next</button></div></section>`;
  const draw=()=>{const t=f.toLowerCase();const L=C.pool.filter(q=>(!sub||q.s===sub)&&(!t||(q.q+" "+q.o.join(" ")).toLowerCase().includes(t)));
    const max=Math.max(0,Math.ceil(L.length/PER)-1);pg=Math.min(pg,max);const P=L.slice(pg*PER,pg*PER+PER);
    $("#qc").textContent=`${L.length.toLocaleString("en-IN")} questions · page ${pg+1} of ${max+1}`;$("#qp").disabled=pg===0;$("#qn").disabled=pg>=max;
    $("#ql").start=pg*PER+1;$("#ql").innerHTML=P.map(q=>`<li><p class="mq"><span class="tag">${esc(SUB[q.s]||q.s)}</span> ${esc(q.q)}</p>${q.qh?`<p class="q-hi" lang="hi-Latn">${esc(q.qh)}</p>`:""}<ol class="mo" type="A">${q.o.map((o,i)=>`<li class="${show&&i===q.a?"ok":""}">${esc(o)}${show&&i===q.a?" ✓":""}</li>`).join("")}</ol>
      <details ${show?"open":""}><summary>Answer &amp; explanation</summary><p><b>${"ABCD"[q.a]}. ${esc(q.o[q.a])}</b></p><p class="pre">${esc(q.e||"")}</p>${q.eh?`<p class="pre e-hi" lang="hi-Latn">${esc(q.eh)}</p>`:""}</details></li>`).join("");};
  let tm;$("#qs").oninput=e=>{clearTimeout(tm);tm=setTimeout(()=>{f=e.target.value.trim();pg=0;draw();},200);};
  $("#qf").onchange=e=>{sub=e.target.value;pg=0;draw();};$("#qa").onchange=e=>{show=e.target.checked;draw();};
  $("#qp").onclick=()=>{pg--;draw();$("#pane").scrollTo?.(0,0);window.scrollTo(0,0);};$("#qn").onclick=()=>{pg++;draw();window.scrollTo(0,0);};draw();};
PAGES.links=async()=>{let L=[...(C.cfg.backlinks||[])];
  const draw=()=>{$("#pane").innerHTML=head("Backlinks","Links shown in the site footer.",`<button class="btn ghost" id="add">Add link</button><button class="btn primary" id="sv">Save</button>`)+`<section class="panel">${L.length?"":"<p class='mut'>No links yet. Add your first one.</p>"}`+L.map((b,i)=>`<div class="vault-row"><input aria-label="Anchor text ${i+1}" placeholder="Anchor text…" autocomplete="off" data-i="${i}" data-f="text" value="${esc(b.text)}"><input aria-label="URL ${i+1}" type="url" placeholder="https://…" autocomplete="off" data-i="${i}" data-f="url" value="${esc(b.url)}"><label class="check" style="margin:0"><input type="checkbox" data-i="${i}" data-f="nofollow" ${b.nofollow?"checked":""}><span>nofollow</span></label><button class="btn red" data-del="${i}" aria-label="Remove link ${i+1}">${ic("x")}</button></div>`).join("")+`</section>`;
    $$("#pane [data-f]").forEach(i=>i.oninput=i.onchange=()=>{DIRTY=true;L[i.dataset.i][i.dataset.f]=i.type==="checkbox"?i.checked:i.value;});
    $$("#pane [data-del]").forEach(b=>b.onclick=()=>{if(confirm("Remove this link?")){L.splice(+b.dataset.del,1);DIRTY=true;draw();}});
    $("#add").onclick=()=>{L.push({text:"",url:"",nofollow:false});draw();};$("#sv").onclick=()=>saveDraft({backlinks:L.filter(b=>b.url)});};draw();};

/* ---------- API keys (admin-only vault) ---------- */
PAGES.keys=async()=>{const s=await secrets();
  $("#pane").innerHTML=head("API keys","Stored only in this browser (IndexedDB). Never published, never shown to visitors.",`<button class="btn primary" id="sv">Save keys</button>`)+
   `<section class="panel"><h2>AI question generator</h2><p class="hint" style="margin:0 0 6px">Any OpenAI-compatible endpoint: OmniRoute, OpenRouter, Ollama, Groq and others.</p><div class="grid2">${field("aiBase","API base URL",s.aiBase,"url","placeholder='e.g. https://your-endpoint/v1…'")}${field("aiModel","Model name",s.aiModel)}${field("aiKey","API key",s.aiKey,"password")}${field("batch","Questions per batch",s.batch,"number","min=1 max=25")}</div><div class="toolbar" style="margin-top:12px"><button class="btn ghost" id="tai">Test AI connection</button><span class="status" id="tais"></span></div></section>
   <section class="panel"><h2>GitHub (publishing & theme editor)</h2><div class="grid2">${field("ghOwner","Owner",s.ghOwner)}${field("ghRepo","Repository",s.ghRepo)}${field("ghBranch","Branch Netlify/Pages deploys from",s.ghBranch)}${field("ghToken","Fine-grained token (Contents: read & write, this repo only)",s.ghToken,"password")}</div><div class="toolbar" style="margin-top:12px"><button class="btn ghost" id="tgh">Test GitHub</button><span class="status" id="tghs"></span></div></section>
   <section class="panel"><h2>Lead sheet</h2>${field("sheetKey","Sheet read key (same as ADMIN_KEY in Apps Script)",s.sheetKey,"password")}</section>
   <section class="panel"><h2>Other keys</h2><p class="hint" style="margin:0 0 10px">Keep any other API keys here for your reference (analytics, SMS, etc.).</p><div id="vault"></div><button class="btn ghost" id="vadd">Add key</button></section>`;
  watch();let V=[...(s.vault||[])];
  const dv=()=>{$("#vault").innerHTML=V.map((k,i)=>`<div class="vault-row"><input aria-label="Key name ${i+1}" placeholder="Name…" data-v="${i}" data-f="name" value="${esc(k.name)}" autocomplete="off"><input aria-label="Key value ${i+1}" type="password" placeholder="Value…" data-v="${i}" data-f="value" value="${esc(k.value)}" autocomplete="off"><button class="btn ghost" data-show="${i}" aria-label="Show key ${i+1}">${ic("eye")}</button><button class="btn red" data-vdel="${i}" aria-label="Delete key ${i+1}">${ic("x")}</button></div>`).join("");
    $$("[data-v]").forEach(i=>i.oninput=()=>{DIRTY=true;V[i.dataset.v][i.dataset.f]=i.value;});$$("[data-show]").forEach(b=>b.onclick=()=>{const inp=$(`[data-v="${b.dataset.show}"][data-f="value"]`);inp.type=inp.type==="password"?"text":"password";});
    $$("[data-vdel]").forEach(b=>b.onclick=()=>{if(confirm("Delete this key?")){V.splice(+b.dataset.vdel,1);DIRTY=true;dv();}});};dv();
  $("#vadd").onclick=()=>{V.push({name:"",value:""});dv();};
  const collect=()=>{const n={...s};$$("#pane [data-k]").forEach(i=>n[i.dataset.k]=i.type==="number"?+i.value:i.value.trim());n.aiBase=n.aiBase.replace(/\/+$/,"");n.vault=V.filter(k=>k.name||k.value);return n;};
  $("#sv").onclick=async()=>{await saveSecrets(collect());DIRTY=false;C.toast("API keys saved in this browser.");};
  $("#tai").onclick=async()=>{const n=collect();await saveSecrets(n);const el=$("#tais");setStatus(el,"Testing…");try{const r=await fetch(n.aiBase+"/chat/completions",{method:"POST",headers:{"Content-Type":"application/json",...(n.aiKey?{Authorization:"Bearer "+n.aiKey}:{})},body:JSON.stringify({model:n.aiModel,max_tokens:5,messages:[{role:"user",content:"Reply OK"}]})});setStatus(el,r.ok?"Connected.":"HTTP "+r.status+" – check URL, key and model.",r.ok?"ok":"bad");}catch(e){setStatus(el,"Couldn't reach the endpoint: "+e.message,"bad");}};
  $("#tgh").onclick=async()=>{const n=collect();await saveSecrets(n);const el=$("#tghs");setStatus(el,"Testing…");try{const r=await ghGet("index.html");setStatus(el,r.sha?"Connected. index.html found on "+n.ghBranch+".":"Connected, but index.html wasn't found on that branch.",r.sha?"ok":"bad");}catch(e){setStatus(el,e.message,"bad");}};};

/* ---------- Questions: CSV editor, AI generator, bank ---------- */
const CSV_HEAD=["subject","question","option_a","option_b","option_c","option_d","answer","explanation"];
const csvCell=v=>{v=String(v??"");return /[",\n\r]/.test(v)?`"${v.replace(/"/g,'""')}"`:v;};
const toCSV=qs=>[CSV_HEAD.join(","),...qs.map(q=>[q.s,q.q,...q.o,"ABCD"[q.a],q.e].map(csvCell).join(","))].join("\n");
function parseCSV(t){const rows=[];let row=[],f="",q=false;for(let i=0;i<t.length;i++){const c=t[i];
  if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++;}else q=false;}else f+=c;}
  else if(c==='"')q=true;else if(c===","){row.push(f);f="";}else if(c==="\n"||c==="\r"){if(c==="\r"&&t[i+1]==="\n")i++;row.push(f);rows.push(row);row=[];f="";}else f+=c;}
  if(f!==""||row.length){row.push(f);rows.push(row);}return rows.filter(r=>r.some(x=>x.trim()!==""));}
const subjOf=v=>{v=String(v||"").trim();if(SUBJ[v])return v;const k=Object.keys(SUBJ).find(k=>SUBJ[k].toLowerCase()===v.toLowerCase());return k||null;};
function csvToQs(text){const rows=parseCSV(text);const errs=[],out=[];if(!rows.length)return {errs:["The CSV is empty."],out};
  let start=0;if(rows[0][0].trim().toLowerCase()==="subject")start=1;
  rows.slice(start).forEach((r,i)=>{const ln=i+start+1;if(r.length<8){errs.push(`Line ${ln}: needs 8 columns, found ${r.length}.`);return;}
    const s=subjOf(r[0]),a="ABCD".indexOf(r[6].trim().toUpperCase());
    if(!s){errs.push(`Line ${ln}: unknown subject "${r[0]}". Use a code like ${Object.keys(SUBJ).join(", ")}.`);return;}
    if(a<0){errs.push(`Line ${ln}: answer must be A, B, C or D.`);return;}
    if(!r[1].trim()||r.slice(2,6).some(x=>!x.trim())){errs.push(`Line ${ln}: question and all 4 options are required.`);return;}
    out.push({s,q:r[1].trim(),o:r.slice(2,6).map(x=>x.trim()),a,e:r[7].trim(),src:s==="ca"?"ca":"fresh"});});return {errs,out};}
let QTAB="csv";
PAGES.questions=async()=>{const local=await C.db.all("questions");
  $("#pane").innerHTML=head("Questions",`${C.pool.length} questions live in the arena: ${window.CLA_SEED.length} hand-written + ${(window.CLA_GEN||[]).length} auto-built from verified tables (js/bank.js) + ${local.length} in your bank. Edit the bank as CSV, generate with AI, then Publish.`)+
   `<div class="subtabs" role="tablist">${[["csv","CSV editor"],["ai","AI generator"],["bank","Bank list"]].map(([k,l])=>`<button role="tab" aria-selected="${k===QTAB}" data-qt="${k}">${l}</button>`).join("")}</div><div id="qpane"></div>`;
  $$("[data-qt]").forEach(b=>b.onclick=()=>{QTAB=b.dataset.qt;PAGES.questions();});
  const qp=$("#qpane");
  if(QTAB==="csv"){qp.innerHTML=`<section class="panel"><p class="hint" style="margin:0 0 10px">Columns: <code>${CSV_HEAD.join(",")}</code>. Subject codes: ${Object.entries(SUBJ).map(([k,v])=>`<code>${k}</code> ${esc(v)}`).join(", ")}. Answer is A–D. Open in Excel/Google Sheets, edit, then paste or import here.</p>
     <div class="toolbar"><button class="btn ghost" id="cBank">Load my bank</button><button class="btn ghost" id="cSeed">Load built-in questions (read-only copy)</button><label class="btn ghost" style="margin:0">${ic("up")}Import .csv<input type="file" id="cImp" accept=".csv,text/csv" class="hide"></label><button class="btn ghost" id="cExp">${ic("down")}Download .csv</button></div>
     <div id="ced"></div><p class="status" id="cst"></p>
     <div class="toolbar" style="margin-top:10px"><button class="btn ghost" id="cVal">Validate</button><button class="btn ghost" id="cApp">Append to bank</button><button class="btn primary" id="cRep">Replace bank with this CSV</button></div></section>`;
    const ed=await makeEditor($("#ced"),toCSV(local),null,{label:"Questions CSV"});const st=$("#cst");
    $("#cBank").onclick=async()=>ed.set(toCSV(await C.db.all("questions")));
    $("#cSeed").onclick=()=>{ed.set(toCSV(window.CLA_SEED.map(q=>({s:q[0],q:q[1],o:q[2],a:q[3],e:q[4]}))));setStatus(st,"Built-in questions loaded. To change them permanently edit js/questions.js in Theme HTML editor; saving here adds copies to your bank.");};
    $("#cImp").onchange=async e=>{ed.set(await e.target.files[0].text());setStatus(st,"CSV imported into the editor. Validate, then save.");};
    $("#cExp").onclick=()=>download("raillaw-questions.csv","﻿"+ed.get(),"text/csv");
    const check=()=>{const r=csvToQs(ed.get());setStatus(st,r.errs.length?`${r.out.length} valid, ${r.errs.length} problems: `+r.errs.slice(0,5).join(" ")+(r.errs.length>5?" …":""):`${r.out.length} questions valid.`,r.errs.length?"bad":"ok");return r;};
    $("#cVal").onclick=check;
    const save=async replace=>{const r=check();if(r.errs.length&&!confirm(`${r.errs.length} rows have problems and will be skipped. Continue?`))return;if(replace&&!confirm(`Replace your whole bank (${(await C.db.all("questions")).length} questions) with ${r.out.length} from this CSV?`))return;
      if(replace)await C.db.clear("questions");const ts=Date.now();for(const [i,q] of r.out.entries())await C.db.put("questions",{...q,id:"csv"+ts+"_"+i,created:new Date().toISOString()});await C.buildPool();DIRTY=false;C.toast(`${r.out.length} questions saved. Publish to make them live.`);PAGES.questions();};
    $("#cApp").onclick=()=>save(false);$("#cRep").onclick=()=>save(true);}
  else if(QTAB==="ai"){const s=await secrets();
    qp.innerHTML=`<section class="panel">${s.aiBase&&s.aiModel?`<p class="hint" style="margin:0 0 6px">Using model <code>${esc(s.aiModel)}</code>. Change it in API keys.</p>`:`<p class="status bad">Add your AI endpoint and model in <a href="#keys">API keys</a> first.</p>`}
     <div class="grid2"><div><label for="as">Subject</label><select id="as">${Object.entries(SUBJ).map(([k,v])=>`<option value="${k}">${esc(v)}</option>`).join("")}</select></div><div><label for="ax">Focus (optional)</label><input id="ax" autocomplete="off" placeholder="e.g. RCT Act Sec 16–17…"></div></div>
     <div class="toolbar" style="margin-top:12px"><button class="btn primary" id="gen">${ic("spark")}Generate ${s.batch||10} MCQs</button><span class="status" id="aist"></span></div>
     <p class="hint">AI can be wrong about section numbers and dates. Check every question in Bank list before publishing.</p></section>`;
    $("#gen").onclick=async()=>{const st=$("#aist");if(!s.aiBase||!s.aiModel)return setStatus(st,"Add the API base URL and model in API keys, then try again.","bad");setStatus(st,"Generating…");
      const subj=$("#as").value,now=new Date().toISOString().slice(0,10);
      const sys=`You are an expert examiner for the Indian Railways Chief Law Assistant (RRB/RRC CLA) exam. Produce accurate, verifiable MCQs only. Cite exact section/article/rule numbers or case names in explanations. For maths give step-by-step working. For current affairs use only events from the 12 months before ${now} and include the date. If unsure of a fact, skip it. Respond with ONLY a JSON array.`;
      const usr=`Create ${s.batch||10} MCQs on "${SUBJ[subj]}" for Railway CLA. ${$("#ax").value} Format: [{"q":"question","o":["A","B","C","D"],"a":0-3 index of correct option,"e":"step-by-step explanation"}]`;
      try{const r=await fetch(s.aiBase+"/chat/completions",{method:"POST",headers:{"Content-Type":"application/json",...(s.aiKey?{Authorization:"Bearer "+s.aiKey}:{})},body:JSON.stringify({model:s.aiModel,temperature:.4,messages:[{role:"system",content:sys},{role:"user",content:usr}]})});
        if(!r.ok)throw new Error("HTTP "+r.status+" "+(await r.text()).slice(0,160));const j=await r.json();const m=(j.choices?.[0]?.message?.content||"").match(/\[[\s\S]*\]/);if(!m)throw new Error("The model didn't return a JSON array. Try again or use another model.");
        const arr=JSON.parse(m[0]).filter(q=>q&&q.q&&Array.isArray(q.o)&&q.o.length===4&&Number.isInteger(+q.a)&&+q.a>=0&&+q.a<4);const ts=Date.now();
        for(const [i,q] of arr.entries())await C.db.put("questions",{id:"ai"+ts+"_"+i,s:subj,q:String(q.q),o:q.o.map(String),a:+q.a,e:String(q.e||""),src:subj==="ca"?"ca":"fresh",created:new Date().toISOString()});
        await C.buildPool();setStatus(st,`${arr.length} MCQs added. Review them in Bank list.`,"ok");}catch(e){setStatus(st,e.message,"bad");}};}
  else{qp.innerHTML=`<section class="panel"><div class="toolbar"><input id="bq" type="search" placeholder="Search questions…" aria-label="Search questions" autocomplete="off"></div><div id="bl"></div></section>`;
    const draw=()=>{const q=$("#bq").value.toLowerCase();const l=local.filter(x=>!q||x.q.toLowerCase().includes(q)).slice(-300).reverse();
      $("#bl").innerHTML=l.length?l.map(x=>`<div class="qitem"><details><summary>[${esc(SUBJ[x.s]||x.s)}] ${esc(x.q)}</summary><p>${x.o.map((o,i)=>`${"ABCD"[i]}. ${i===x.a?`<b class="pill-ok">${esc(o)} ✓</b>`:esc(o)}`).join("<br>")}<br><br>${esc(x.e)}</p><button class="btn red" data-del="${esc(x.id)}">Delete</button></details></div>`).join(""):"<p class='mut'>Your bank is empty. Add questions with the CSV editor or AI generator.</p>";
      $$("#bl [data-del]").forEach(b=>b.onclick=async()=>{if(!confirm("Delete this question permanently?"))return;await C.db.del("questions",b.dataset.del);await C.buildPool();PAGES.questions();});};
    $("#bq").oninput=draw;draw();}};

/* ---------- Publish ---------- */
async function buildPublished(){let pub={};try{const r=await fetch("site-config.json?v="+Date.now(),{cache:"no-store"});if(r.ok)pub=await r.json();}catch(e){}
  const out=C.deepMerge(pub,await draft());const local=await C.db.all("questions");const ids=new Set();
  out.questions=[...(pub.questions||[]),...local].filter(q=>q&&!ids.has(q.id)&&ids.add(q.id)).map(({id,s,q,o,a,e,src})=>({id,s,q,o,a,e,src}));return out;}
PAGES.publish=async()=>{const s=await secrets();const d=await draft();
  $("#pane").innerHTML=head("Publish","Settings, SEO, ads, custom code, backlinks and your question bank go live for every visitor as site-config.json. API keys are never included.")+
   `<section class="panel"><h2>Unpublished changes</h2><p class="mut">${Object.keys(d).length?"Edited: "+Object.keys(d).map(esc).join(", "):"No setting changes since the last publish."} Question bank: ${(await C.db.all("questions")).length} questions.</p></section>
   <section class="panel"><h2>Option 1: Publish to GitHub (recommended)</h2><p class="hint" style="margin:0 0 12px">Commits site-config.json to <code>${esc(s.ghOwner)}/${esc(s.ghRepo)}</code> on <code>${esc(s.ghBranch)}</code>. Netlify (linked to this repo) or GitHub Pages redeploys automatically.</p>
    <button class="btn primary" id="push" ${s.ghToken?"":"disabled"}>${ic("rocket")}Publish live</button> ${s.ghToken?"":`<a href="#keys">Add a GitHub token first</a>`}<p class="status" id="pst"></p></section>
   <section class="panel"><h2>Option 2: Netlify drag and drop</h2><p class="hint" style="margin:0 0 12px">Download site-config.json, replace the file in your website folder, then drag the folder onto Netlify → Deploys.</p><button class="btn ghost" id="dl">${ic("down")}Download site-config.json</button></section>
   <section class="panel"><h2>Discard</h2><button class="btn red" id="clr">Discard unpublished setting changes</button></section>`;
  $("#dl").onclick=async()=>download("site-config.json",JSON.stringify(await buildPublished(),null,1),"application/json");
  $("#clr").onclick=async()=>{if(confirm("Discard all unpublished setting changes? Your question bank is kept.")){await C.db.del("kv","adminDraft");location.reload();}};
  $("#push").onclick=async()=>{const st=$("#pst");setStatus(st,"Publishing…");try{await ghPut("site-config.json",JSON.stringify(await buildPublished(),null,1),"Admin publish: site-config.json");setStatus(st,"Published. Live in about 1–2 minutes after the host redeploys.","ok");C.confetti();}catch(e){setStatus(st,e.message,"bad");}};};

/* ---------- start ---------- */
function start(){if(sessionStorage.getItem("claAdmin")){draft().then(d=>{C.cfg=C.deepMerge(C.cfg,d);shell();});}else login();}
window.addEventListener("cla-ready",start,{once:true});
})();
