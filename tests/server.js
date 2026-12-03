// Local dev server: serves public/ and routes /api/* to the Netlify function (or 404 when NO_API=1)
const http = require('http'), fs = require('fs'), path = require('path');
process.env.ADMIN_USER = process.env.ADMIN_USER || 'lakhilohia'; process.env.ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Lohia@2026';
const { handler } = require('../netlify/functions/api.js');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };
module.exports = (port, noApi) => new Promise(ok => {
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    if (u.pathname.startsWith('/api/')) {
      if (noApi) { res.writeHead(404); return res.end('no backend'); }
      let b = ''; req.on('data', c => b += c); req.on('end', async () => {
        const r = await handler({ httpMethod: req.method, path: u.pathname, body: b, headers: req.headers, queryStringParameters: Object.fromEntries(u.searchParams) });
        res.writeHead(r.statusCode, r.headers); res.end(r.body);
      }); return;
    }
    let f = path.join(__dirname, '../public', u.pathname === '/' ? 'index.html' : u.pathname);
    if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  }); srv.listen(port, () => ok(srv));
});
if (require.main === module) module.exports(Number(process.env.PORT || 8888), process.env.NO_API === '1').then(() => console.log('http://localhost:' + (process.env.PORT || 8888)));
