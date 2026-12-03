// Build: inline CSS + MCQ bank + app JS into one self-contained public/index.html
const fs = require('fs'), crypto = require('crypto');
const r = f => fs.readFileSync(__dirname + '/src/' + f, 'utf8');
// Offline admin fallback: only a SHA-256 hash ships to the browser (set ADMIN_USER/ADMIN_PASSWORD when building to change it).
const user = (process.env.ADMIN_USER || 'lakhilohia').toLowerCase(), pass = process.env.ADMIN_PASSWORD || 'Lohia@2026';
const hash = crypto.createHash('sha256').update(user + ':' + pass).digest('hex');
let html = r('app.html');
const parts = { CSS: r('app.css'), HG: (r('hinglish.js') + '\n' + r('hinglish-opts.js')).replace(/<\/script/gi, '<\\/script'), BANK: r('bank.js').replace(/<\/script/gi, '<\\/script'), ADMINHASH: 'window.TA_ADMIN_HASH=' + JSON.stringify(hash) + ';', APPJS: r('app.js').replace(/<\/script/gi, '<\\/script') };
for (const k in parts) html = html.split('{{' + k + '}}').join(parts[k]);
fs.writeFileSync(__dirname + '/public/index.html', html);
const ver = crypto.createHash('sha1').update(html).digest('hex').slice(0, 10);
fs.writeFileSync(__dirname + '/public/sw.js', r('sw.js').replace('__VER__', ver));
const TA = require('./src/bank.js');
console.log('built public/index.html', (html.length / 1024).toFixed(0) + ' KB,', TA.count, 'MCQs, sw', ver);
