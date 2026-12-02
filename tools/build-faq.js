// Injects the 25 FAQs as static HTML + FAQPage JSON-LD into index.html (crawlable without JS).
const fs=require('fs'),p=__dirname+'/../index.html';const faq=require('./faq-data');
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
let h=fs.readFileSync(p,'utf8');
const html=faq.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n');
h=h.replace(/<div id="faqList">[\s\S]*?<\/div>\s*<\/article>/,`<div id="faqList">\n${html}\n</div>\n    </article>`);
const ld=JSON.stringify(faq.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}})));
h=h.replace(/\{"@type":"FAQPage","mainEntity":\[[\s\S]*?\]\}\]\}\n<\/script>/,`{"@type":"FAQPage","mainEntity":${ld}}]}\n</script>`);
fs.writeFileSync(p,h);console.log('FAQ injected:',faq.length);
