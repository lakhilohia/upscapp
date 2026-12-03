const V="raillaw-v10";
const ASSETS=["./","index.html","css/style.css","js/config.js","js/questions.js","js/current-affairs.js","js/hinglish-hand.js","js/bank.js","js/app.js","js/admin.js","manifest.json","icon.svg","admin.html","css/admin.css"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(ASSETS)));self.skipWaiting();});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
  // Network-first for HTML & published config (fresh content), cache-first for static assets.
  if(e.request.mode==="navigate"||u.pathname.endsWith("site-config.json")||u.pathname.endsWith(".js")||u.pathname.endsWith(".css")){
    e.respondWith(fetch(e.request).then(r=>{if(r.ok&&!u.search.includes("v=")){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));}return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("index.html"))));return;}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));});
