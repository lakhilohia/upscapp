/* RailLaw Arena – hidden admin panel (CRM, settings, SEO/GEO, ads, code editor, AI generator, publish) */
(function(){
"use strict";
const C=window.CLA,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],esc=C.esc;
const HASH="73e7ca3dadece28faf820c564817bfe89c44e4b187a11fea6f94d5c88c7a395d"; // sha256("USERNAME|PASSWORD")
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,"0")).join("");
const V=h=>{$("#view").innerHTML=h;};
let TAB="crm",ROWS=[];
const secrets=async()=>(await C.kvGet("adminSecrets"))||{aiBase:"",aiKey:"",aiModel:"",batch:10,ghOwner:"lakhilohia",ghRepo:"upscapp",ghBranch:"main",ghPath:"site-config.json",ghToken:"",sheetKey:""};
const saveSecrets=s=>C.kvSet("adminSecrets",s);
async function draft(){return (await C.kvGet("adminDraft"))||{};}
async function saveDraft(patch){const d=C.deepMerge(await draft(),patch);await C.kvSet("adminDraft",d);C.cfg=C.deepMerge(C.cfg,patch);C.applyConfig();C.toast("✅ Saved & applied (this browser). Publish to make it live for all users.",3200);}
const loadScript=src=>new Promise((res,rej)=>{if($(`script[src="${src}"]`))return res();const s=document.createElement("script");s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});
function download(name,data,type){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}

async function render(){
  const qt=new URLSearchParams(location.hash.split("?")[1]||"").get("tab");if(qt)TAB=qt;
  if(!sessionStorage.getItem("claAdmin"))return login();
  const tabs=[["crm","📊 CRM"],["pay","💳 Payment/VIP"],["seo","🔎 SEO/GEO"],["ads","📢 Ads"],["code","🧩 Code"],["links","🔗 Backlinks"],["ai","🤖 Questions"],["pub","🚀 Publish"]];
  V(`<section class="card" style="margin-top:16px"><div class="q-head"><h1 style="margin:0;font-size:20px">Admin Console</h1><button class="btn ghost" id="lo" style="min-height:40px;padding:6px 12px">Log Out</button></div>
   <div class="tabs" role="tablist">${tabs.map(([k,l])=>`<button role="tab" aria-selected="${k===TAB}" data-k="${k}" class="${k===TAB?"on":""}">${l}</button>`).join("")}</div><div id="pane"></div></section>`);
  $("#lo").onclick=()=>{sessionStorage.removeItem("claAdmin");location.hash="#/home";location.reload();};
  $$(".tabs button").forEach(b=>b.onclick=()=>{TAB=b.dataset.k;history.replaceState(null,"","#/admin?tab="+TAB);render();});
  await PANES[TAB]();
}
function login(){
  V(`<section class="card" style="margin-top:16px;max-width:420px;margin-left:auto;margin-right:auto"><h1 style="font-size:20px">🔐 Admin Login</h1>
   <form id="lf"><label for="a-u">Username</label><input id="a-u" name="u" autocomplete="username" spellcheck="false" autocapitalize="none" required><label for="a-p">Password</label><input id="a-p" name="p" type="password" autocomplete="current-password" required><div class="err" id="a-err" role="alert"></div>
   <button class="btn block" style="margin-top:14px">Login</button></form></section>`);
  $("#lf").onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
    const n=+(sessionStorage.getItem("claTry")||0);if(n>=5){$("#a-err").textContent="Too many attempts. Close this tab and try again later.";return;}
    if(await sha(f.u.trim()+"|"+f.p)===HASH){sessionStorage.setItem("claAdmin","1");await C.loadConfig();await C.buildPool();C.applyConfig();render();}
    else{sessionStorage.setItem("claTry",n+1);$("#a-err").textContent="Wrong username or password. Check Caps Lock and try again.";$("#a-u").focus();}};
}

/* ---------- CRM ---------- */
const COLS=["S.No","Name","Mobile Number","Email","Address","Registration Date","XP & Rank","Questions Attempted","Payment Clicked","WhatsApp VIP Joined","Order Status","Plan Amount (₹)","Expiry Date"];
const DTF=new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeStyle:"short"});const fmtD=d=>{const t=new Date(d);return d&&!isNaN(t)?DTF.format(t):"";};
function toRow(u,i){return [i+1,u.name,u.mobile,u.email||"",u.city||"",fmtD(u.regDate),`${u.xp||0} · ${C.rankOf(u.xp||0).name}`,u.attempted||0,u.paymentClicked?"Yes":"No",u.waJoined?"Yes":"No",u.status||C.orderStatus(u),(u.vipExpiry?C.cfg.price:0),u.vipExpiry?fmtD(u.vipExpiry):""];}
async function loadRows(){
  const local=(await C.db.all("users")).map(u=>({...u,status:C.orderStatus(u),src:"this device"}));
  const map=new Map(local.map(u=>[u.mobile,u]));
  const s=await secrets();
  if(C.cfg.leadWebhook&&s.sheetKey){try{const r=await fetch(C.cfg.leadWebhook+(C.cfg.leadWebhook.includes("?")?"&":"?")+"key="+encodeURIComponent(s.sheetKey));const arr=await r.json();
    (Array.isArray(arr)?arr:arr.rows||[]).forEach(x=>{const u={name:x.name,mobile:String(x.mobile||""),email:x.email,city:x.city,regDate:x.regDate,xp:+x.xp||0,attempted:+x.attempted||0,paymentClicked:x.paymentClicked==="Yes"||x.paymentClicked===true,waJoined:x.waJoined==="Yes"||x.waJoined===true,vipExpiry:x.expiry?Date.parse(x.expiry):0,src:"cloud sheet"};u.status=C.orderStatus(u);if(u.mobile)map.set(u.mobile,{...map.get(u.mobile),...u});});}catch(e){C.toast("Cloud leads fetch failed – check the Webhook URL & Sheet Read Key in Payment/VIP.");}}
  ROWS=[...map.values()].sort((a,b)=>String(b.regDate).localeCompare(String(a.regDate)));return ROWS;}
const PANES={};
PANES.crm=async()=>{const rows=await loadRows();const vip=rows.filter(u=>u.status==="VIP Active"),ab=rows.filter(u=>u.status==="Abandoned / Pending"),paidEver=rows.filter(u=>u.vipExpiry);
  $("#pane").innerHTML=`<div class="grid2">
   <div class="stat"><b>${rows.length}</b><span>Total registrations</span></div><div class="stat"><b>${rows.filter(u=>u.status==="Free Lead").length}</b><span>Free users</span></div>
   <div class="stat"><b style="color:var(--bad)">${ab.length}</b><span>Abandoned leads (clicked pay)</span></div><div class="stat"><b style="color:var(--gd)">${vip.length}</b><span>VIP active (₹${C.cfg.price})</span></div>
   <div class="stat"><b>${new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(paidEver.length*C.cfg.price)}</b><span>Revenue (≈ activations × price)</span></div><div class="stat"><b>${rows.filter(u=>u.status==="VIP Expired").length}</b><span>Expired – renewal targets</span></div></div>
   <p class="small mut" style="margin-top:8px">ℹ️ Without a Lead Webhook, this list shows only profiles stored in <b>this browser</b>. Configure Payment/VIP → Lead Webhook + Sheet key to see all users. Revenue is an estimate – reconcile with your Cashfree dashboard.</p>
   <h2 style="font-size:16px">🔥 Abandoned leads – follow up</h2>${ab.length?`<div class="tbl"><table><tr><th>Name</th><th>Mobile</th><th>Clicked</th><th>Action</th></tr>${ab.map(u=>`<tr><td>${esc(u.name)}</td><td>${esc(u.mobile)}</td><td>${esc(fmtD(u.paymentClickedAt))}</td><td><a href="https://wa.me/91${esc(u.mobile)}?text=${encodeURIComponent(`Hi ${u.name}, your Railway CLA VIP Pass (₹${C.cfg.price} / ${C.cfg.validityDays} days) is waiting. Complete here: ${C.cfg.paymentUrl}`)}" target="_blank" rel="noopener">WhatsApp</a> · <a href="tel:+91${esc(u.mobile)}">Call</a></td></tr>`).join("")}</table></div>`:"<p class='mut small'>None 🎉</p>"}
   <div class="row" style="margin:14px 0"><button class="btn green" id="xl">⬇ Excel (.xlsx)</button><button class="btn" id="pdf">⬇ PDF</button><button class="btn ghost" id="csv">⬇ CSV</button></div>
   <div class="tbl" tabindex="0" role="region" aria-label="All users table"><table><tr>${COLS.map(c=>`<th>${c}</th>`).join("")}</tr>${rows.map((u,i)=>`<tr>${toRow(u,i).map(v=>`<td>${esc(v)}</td>`).join("")}</tr>`).join("")}</table></div>`;
  $("#csv").onclick=()=>download("raillaw-users.csv","﻿"+[COLS,...rows.map(toRow)].map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n"),"text/csv");
  $("#xl").onclick=async()=>{try{await loadScript("https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js");const ws=XLSX.utils.aoa_to_sheet([COLS,...rows.map(toRow)]);const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,"Users");XLSX.writeFile(wb,"raillaw-users.xlsx");}catch(e){C.toast("Excel library failed to load – check your internet or use CSV.");}};
  $("#pdf").onclick=async()=>{try{await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");await loadScript("https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js");
    const doc=new window.jspdf.jsPDF({orientation:"landscape"});doc.setFontSize(13);doc.text("RailLaw Arena – User CRM Export ("+new Date().toLocaleDateString("en-IN")+")",14,14);
    doc.autoTable({head:[COLS.map(c=>c.replace("₹","Rs"))],body:rows.map(toRow).map(r=>r.map(v=>String(v).replace(/₹/g,"Rs"))),startY:20,styles:{fontSize:7}});doc.save("raillaw-users.pdf");}catch(e){C.toast("PDF library failed to load – check your internet or use CSV.");}};
};

/* ---------- Payment / VIP / lead settings ---------- */
let FID=0;const field=(k,l,v,type="text",extra="")=>{const id="fd"+(++FID);return `<label for="${id}">${l}</label><input id="${id}" name="${k}" data-k="${k}" type="${type}" value="${esc(v)}" autocomplete="off" spellcheck="false" ${extra}>`;};
PANES.pay=async()=>{const c=C.cfg,s=await secrets();
  $("#pane").innerHTML=`${field("paymentUrl","Cashfree Payment Form URL",c.paymentUrl,"url")}
   <div class="row"><div>${field("price","Plan Price (₹)",c.price,"number","min=1")}</div><div>${field("validityDays","Validity (days)",c.validityDays,"number","min=1")}</div></div>
   ${field("waGroupUrl","VIP WhatsApp Group URL",c.waGroupUrl,"url")}
   <div class="row"><div>${field("freeLimit","Free questions",c.freeLimit,"number","min=0")}</div><div>${field("referralBonus","Share bonus questions",c.referralBonus,"number","min=0")}</div></div>
   ${field("siteUrl","Public site URL (used in share links)",c.siteUrl,"url")}
   ${field("paywallHeadline","Paywall headline",c.paywallHeadline)}${field("paywallValue","Paywall value line",c.paywallValue)}${field("socialProof","Social proof line",c.socialProof)}
   ${field("leadWebhook","Lead Webhook URL (Google Apps Script – see docs/apps-script.gs)",c.leadWebhook,"url")}
   <label for="sk">Sheet Read Key (admin-only, never published)</label><input id="sk" name="sheetKey" autocomplete="off" spellcheck="false" value="${esc(s.sheetKey)}">
   <p class="small mut">Cashfree return URL to set in your Cashfree form: <code>${esc((c.siteUrl||location.origin+location.pathname).replace(/#.*$/,""))}?payment=success</code></p>
   <button class="btn block" id="sv" style="margin-top:12px">💾 Save</button>`;
  $("#sv").onclick=async()=>{const p={};$$("#pane [data-k]").forEach(i=>p[i.dataset.k]=i.type==="number"?+i.value:i.value.trim());s.sheetKey=$("#sk").value.trim();await saveSecrets(s);saveDraft(p);};};

/* ---------- SEO / GEO ---------- */
PANES.seo=async()=>{const s=C.cfg.seo;
  $("#pane").innerHTML=`${field("title","Meta Title",s.title)}<label>Meta Description</label><textarea data-k="description" aria-label="Meta Description" style="min-height:80px;font-family:inherit">${esc(s.description)}</textarea>
   <label>Trending Keywords (comma separated)</label><textarea data-k="keywords" aria-label="Trending Keywords" style="min-height:80px;font-family:inherit">${esc(s.keywords)}</textarea>
   ${field("canonical","Canonical URL",s.canonical,"url")}${field("ogImage","OpenGraph image URL",s.ogImage,"url")}
   <label>Extra JSON-LD Schema (valid JSON)</label><textarea data-k="extraJsonLd" aria-label="Extra JSON-LD" spellcheck="false">${esc(s.extraJsonLd)}</textarea>
   <p class="small mut">Static FAQ + JSON-LD in index.html are what non-JS AI crawlers read. Edit <code>tools/faq-data.js</code> and run <code>node tools/build-faq.js</code> to change them.</p>
   <button class="btn block" id="sv" style="margin-top:12px">💾 Save SEO</button>`;
  $("#sv").onclick=()=>{const p={};$$("#pane [data-k]").forEach(i=>p[i.dataset.k]=i.value.trim());if(p.extraJsonLd){try{JSON.parse(p.extraJsonLd);}catch(e){return C.toast("Extra JSON-LD is not valid JSON – fix the syntax or clear the box.");}}saveDraft({seo:p});};};

/* ---------- Ads ---------- */
PANES.ads=async()=>{const a=C.cfg.ads;
  $("#pane").innerHTML=["header","infeed","sidebar","footer"].map(k=>`<details open><summary>${k.toUpperCase()} slot</summary>
   <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-on="${k}" ${a[k]?.on?"checked":""} style="width:auto;min-height:auto"> Enabled</label>
   <textarea data-ad="${k}" aria-label="${k} ad code" spellcheck="false" placeholder="Paste AdSense / affiliate banner HTML/JS">${esc(a[k]?.html||"")}</textarea></details>`).join("")+`<button class="btn block" id="sv" style="margin-top:12px">💾 Save Ads</button>`;
  $("#sv").onclick=()=>{const ads={};["header","infeed","sidebar","footer"].forEach(k=>ads[k]={on:$(`[data-on="${k}"]`).checked,html:$(`[data-ad="${k}"]`).value});saveDraft({ads});};};

/* ---------- Code editor ---------- */
PANES.code=async()=>{const c=C.cfg.custom;
  $("#pane").innerHTML=`<label>Custom CSS</label><textarea id="ccss" aria-label="Custom CSS" spellcheck="false" style="min-height:160px">${esc(c.css)}</textarea>
   <label>Custom HTML</label><select id="cpos" aria-label="Custom HTML Position"><option value="footer" ${c.htmlPos!=="top"?"selected":""}>Before footer</option><option value="top" ${c.htmlPos==="top"?"selected":""}>Top of page</option></select>
   <textarea id="chtml" aria-label="Custom HTML" spellcheck="false" style="min-height:160px;margin-top:6px">${esc(c.html)}</textarea>
   <label>Custom JavaScript (runs on page load)</label><textarea id="cjs" aria-label="Custom JavaScript" spellcheck="false" style="min-height:160px">${esc(c.js)}</textarea>
   <p class="small mut">If custom code breaks the site, open <code>?safe=1</code> to load without custom CSS/JS, then fix here.</p>
   <div class="row" style="margin-top:12px"><button class="btn" id="sv">💾 Save &amp; Apply</button><button class="btn red" id="rs">↺ Reset to Default</button></div>`;
  $("#sv").onclick=()=>saveDraft({custom:{css:$("#ccss").value,html:$("#chtml").value,htmlPos:$("#cpos").value,js:$("#cjs").value}});
  $("#rs").onclick=()=>{if(confirm("Remove all custom HTML/CSS/JS?")){saveDraft({custom:{css:"",html:"",htmlPos:"footer",js:""}});setTimeout(()=>location.reload(),800);}};};

/* ---------- Backlinks ---------- */
PANES.links=async()=>{let L=[...(C.cfg.backlinks||[])];
  const draw=()=>{$("#pane").innerHTML=L.map((b,i)=>`<div class="row" style="align-items:end"><div><label>Anchor text</label><input aria-label="Anchor text ${i+1}" autocomplete="off" data-i="${i}" data-f="text" value="${esc(b.text)}"></div><div><label>URL</label><input aria-label="URL ${i+1}" type="url" autocomplete="off" spellcheck="false" data-i="${i}" data-f="url" value="${esc(b.url)}"></div>
    <label style="flex:0 0 auto;display:flex;gap:6px;align-items:center"><input type="checkbox" data-i="${i}" data-f="nofollow" ${b.nofollow?"checked":""} style="width:auto;min-height:auto">nofollow</label><button class="btn red" data-del="${i}" style="flex:0 0 auto" aria-label="Remove link ${i+1}">✕</button></div>`).join("")+
    `<div class="row" style="margin-top:12px"><button class="btn ghost" id="add">+ Add link</button><button class="btn" id="sv">💾 Save Links</button></div>`;
    $$("#pane [data-f]").forEach(i=>i.oninput=i.onchange=()=>{L[i.dataset.i][i.dataset.f]=i.type==="checkbox"?i.checked:i.value;});
    $$("#pane [data-del]").forEach(b=>b.onclick=()=>{if(confirm("Remove this link? (Takes effect after Save)")){L.splice(+b.dataset.del,1);draw();}});
    $("#add").onclick=()=>{L.push({text:"",url:"",nofollow:false});draw();};$("#sv").onclick=()=>saveDraft({backlinks:L});};draw();};

/* ---------- AI question generator & bank ---------- */
const SUBJ=window.CLA_SUBJECTS;
PANES.ai=async()=>{const s=await secrets();const local=await C.db.all("questions");
  $("#pane").innerHTML=`<p class="small mut">Admin-only. Any OpenAI-compatible endpoint (OmniRoute, OpenRouter, Ollama, etc.). Key stays in this browser; never published.</p>
   <label for="ab">API Base URL</label><input id="ab" name="aiBase" type="url" autocomplete="off" spellcheck="false" value="${esc(s.aiBase)}" placeholder="e.g. https://your-endpoint/v1…">
   <label for="ak">API Key</label><input id="ak" name="aiKey" type="password" autocomplete="off" value="${esc(s.aiKey)}">
   <div class="row"><div><label for="am">Model</label><input id="am" name="aiModel" autocomplete="off" spellcheck="false" value="${esc(s.aiModel)}"></div><div><label for="an">Batch Size</label><input id="an" name="batch" type="number" min="1" max="25" value="${esc(s.batch||10)}"></div></div>
   <label for="as">Subject</label><select id="as" name="subject">${Object.entries(SUBJ).map(([k,v])=>`<option value="${k}">${esc(v)}</option>`).join("")}</select>
   <label for="ax">Extra Instruction (optional)</label><input id="ax" name="extra" autocomplete="off" placeholder="e.g. focus on RCT Act Sec 16–17…">
   <div class="row" style="margin-top:12px"><button class="btn" id="gen">🤖 Generate MCQs</button><button class="btn ghost" id="svk">Save endpoint</button></div>
   <p class="small" id="aist"></p>
   <h2 style="font-size:16px">Question bank (${local.length} generated/imported on this browser)</h2>
   <div class="row"><button class="btn ghost" id="exp">⬇ Export pack (JSON)</button><label class="btn ghost" style="margin:0">⬆ Import pack<input type="file" id="imp" accept=".json" class="hide"></label></div>
   <p class="small mut">⚠️ Review every AI question for legal accuracy before publishing. Delete wrong ones below.</p>
   <div id="ql">${local.slice(-200).reverse().map(q=>`<details><summary>[${esc(SUBJ[q.s]||q.s)}] ${esc(q.q)}</summary><p>${q.o.map((o,i)=>`${"ABCD"[i]}. ${i===q.a?"<b class='pill-ok'>":""}${esc(o)}${i===q.a?" ✔</b>":""}`).join("<br>")}<br><br>${esc(q.e)}</p><button class="btn red" data-del="${esc(q.id)}" style="min-height:36px">Delete</button></details>`).join("")}</div>`;
  const keep=async()=>{Object.assign(s,{aiBase:$("#ab").value.trim().replace(/\/+$/,""),aiKey:$("#ak").value.trim(),aiModel:$("#am").value.trim(),batch:+$("#an").value||10});await saveSecrets(s);};
  $("#svk").onclick=async()=>{await keep();C.toast("Endpoint saved locally");};
  $("#gen").onclick=async()=>{await keep();if(!s.aiBase||!s.aiModel){$("#aist").textContent="❌ Enter the API Base URL and Model name above, then try again.";return;}const st=$("#aist");st.textContent="Generating…";
    const subj=$("#as").value;const now=new Date().toISOString().slice(0,10);
    const sys=`You are an expert examiner for the Indian Railways Chief Law Assistant (RRB/RRC CLA) exam. Produce accurate, verifiable MCQs only. Cite exact section/article/rule numbers or case names in explanations. For maths give step-by-step working. For current affairs use only events from the 12 months before ${now} and include the date. If unsure of a fact, skip it. Respond with ONLY a JSON array.`;
    const usr=`Create ${s.batch} MCQs on "${SUBJ[subj]}" for Railway CLA. ${$("#ax").value} Format: [{"q":"question","o":["A","B","C","D"],"a":0-3 index of correct option,"e":"step-by-step explanation"}]`;
    try{const r=await fetch(s.aiBase+"/chat/completions",{method:"POST",headers:{"Content-Type":"application/json",...(s.aiKey?{Authorization:"Bearer "+s.aiKey}:{})},body:JSON.stringify({model:s.aiModel,temperature:.4,messages:[{role:"system",content:sys},{role:"user",content:usr}]})});
      if(!r.ok)throw new Error("HTTP "+r.status+" "+(await r.text()).slice(0,200));const j=await r.json();const txt=j.choices?.[0]?.message?.content||"";const m=txt.match(/\[[\s\S]*\]/);if(!m)throw new Error("No JSON array in response");
      const arr=JSON.parse(m[0]).filter(q=>q&&q.q&&Array.isArray(q.o)&&q.o.length===4&&Number.isInteger(+q.a)&&+q.a>=0&&+q.a<4);
      const ts=Date.now();for(const [i,q] of arr.entries())await C.db.put("questions",{id:"ai"+ts+"_"+i,s:subj,q:String(q.q),o:q.o.map(String),a:+q.a,e:String(q.e||""),src:subj==="ca"?"ca":"fresh",created:new Date().toISOString()});
      await C.buildPool();C.toast(`✅ ${arr.length} MCQs added`);PANES.ai();}catch(e){st.textContent="❌ "+e.message;}};
  $("#exp").onclick=async()=>download("question-pack.json",JSON.stringify(await C.db.all("questions"),null,1),"application/json");
  $("#imp").onchange=async e=>{try{const arr=JSON.parse(await e.target.files[0].text());let n=0;for(const q of arr)if(q.q&&q.o?.length===4){await C.db.put("questions",{...q,id:q.id||"im"+Date.now()+"_"+n});n++;}await C.buildPool();C.toast(n+" imported");PANES.ai();}catch(err){C.toast("Invalid JSON pack – export a pack from this panel and import that file.");}};
  $$("#ql [data-del]").forEach(b=>b.onclick=async()=>{if(!confirm("Delete this question permanently?"))return;await C.db.del("questions",b.dataset.del);await C.buildPool();PANES.ai();});};

/* ---------- Publish ---------- */
async function buildPublished(){
  let pub={};try{const r=await fetch("site-config.json?v="+Date.now(),{cache:"no-store"});if(r.ok)pub=await r.json();}catch(e){}
  const out=C.deepMerge(pub,await draft());
  const local=await C.db.all("questions");const ids=new Set();out.questions=[...(pub.questions||[]),...local].filter(q=>q&&!ids.has(q.id)&&ids.add(q.id)).map(({id,s,q,o,a,e,src})=>({id,s,q,o,a,e,src}));
  delete out.aiKey;delete out.ghToken;return out;}
PANES.pub=async()=>{const s=await secrets();
  $("#pane").innerHTML=`<p class="small mut">Your edits are saved in this browser only. Publishing writes <code>site-config.json</code> (settings, SEO, ads, code, backlinks + question pack) to your site so every visitor gets them. API keys and tokens are never included.</p>
   <button class="btn ghost block" id="dl">⬇ Download site-config.json (upload manually to repo root)</button>
   <h2 style="font-size:16px" style="margin-top:16px">1-click publish to GitHub Pages</h2>
   <div class="row"><div><label for="go">Owner</label><input id="go" autocomplete="off" spellcheck="false" value="${esc(s.ghOwner)}"></div><div><label for="gr">Repo</label><input id="gr" autocomplete="off" spellcheck="false" value="${esc(s.ghRepo)}"></div></div>
   <div class="row"><div><label for="gb">Branch</label><input id="gb" autocomplete="off" spellcheck="false" value="${esc(s.ghBranch)}"></div><div><label for="gp">Path</label><input id="gp" autocomplete="off" spellcheck="false" value="${esc(s.ghPath)}"></div></div>
   <label for="gt">GitHub fine-grained token (Contents: read/write on this repo only)</label><input id="gt" type="password" autocomplete="off" value="${esc(s.ghToken)}">
   <button class="btn gold block" id="push" style="margin-top:12px">🚀 Publish Live</button><p class="small" id="pst"></p>
   <button class="btn red block" id="clr" style="margin-top:16px">Discard local draft</button>`;
  $("#dl").onclick=async()=>download("site-config.json",JSON.stringify(await buildPublished(),null,1),"application/json");
  $("#clr").onclick=async()=>{if(confirm("Discard unpublished local edits?")){await C.db.del("kv","adminDraft");location.reload();}};
  $("#push").onclick=async()=>{Object.assign(s,{ghOwner:$("#go").value.trim(),ghRepo:$("#gr").value.trim(),ghBranch:$("#gb").value.trim(),ghPath:$("#gp").value.trim(),ghToken:$("#gt").value.trim()});await saveSecrets(s);
    const st=$("#pst");st.textContent="Publishing…";const api=`https://api.github.com/repos/${encodeURIComponent(s.ghOwner)}/${encodeURIComponent(s.ghRepo)}/contents/${s.ghPath.split("/").map(encodeURIComponent).join("/")}`;
    const H={Authorization:"Bearer "+s.ghToken,Accept:"application/vnd.github+json"};
    try{let sha;const g=await fetch(api+"?ref="+encodeURIComponent(s.ghBranch),{headers:H});if(g.ok)sha=(await g.json()).sha;
      const json=JSON.stringify(await buildPublished(),null,1);const b64=btoa(unescape(encodeURIComponent(json)));
      const p=await fetch(api,{method:"PUT",headers:H,body:JSON.stringify({message:"Admin publish: site-config.json",content:b64,branch:s.ghBranch,...(sha?{sha}:{})})});
      if(!p.ok)throw new Error("HTTP "+p.status+" "+(await p.text()).slice(0,200));st.textContent="✅ Published. Live in ~1–2 minutes after GitHub Pages rebuilds.";C.confetti();}
    catch(e){st.textContent="❌ "+e.message;}};};

let DIRTY=false;document.addEventListener("input",e=>{if(e.target.closest&&e.target.closest("#pane"))DIRTY=true;});document.addEventListener("click",e=>{if(e.target.id==="sv")DIRTY=false;});
window.addEventListener("beforeunload",e=>{if(DIRTY&&sessionStorage.getItem("claAdmin")){e.preventDefault();e.returnValue="";}});
window.CLA_ADMIN={render};
if(location.hash.startsWith("#/admin"))C.router();
})();
