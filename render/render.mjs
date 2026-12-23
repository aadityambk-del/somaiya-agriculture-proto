// node render/render.mjs out.png scene '{"opts":1}' [out2.png scene2 '{}' ...]
import http from 'http'; import fs from 'fs'; import path from 'path'; import { build } from 'esbuild'; import { chromium } from 'playwright-core';
const root = path.resolve(import.meta.dirname, '..');
await build({ entryPoints: [root + '/render/lab.js'], bundle: true, format: 'esm', outfile: root + '/render/.lab.js', target: 'esnext', logLevel: 'error' });
const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { s.setHeader('content-type', 'text/html'); return s.end('<body style="margin:0"><script type=module src="/render/.lab.js"></script>'); } const f = path.join(root, path.normalize(u)); if (!f.startsWith(root) || !fs.existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream'); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1'); await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-webgpu', '--use-angle=metal', '--enable-gpu'] }), p = await b.newPage();
let nl = 0; const log = s => { if (!/oidn|404/.test(s) && nl++ < 6) console.log(s.slice(0, 500)); }; p.on('pageerror', e => log('PAGE ' + e.message)); p.on('console', m => { if (['error', 'warning'].includes(m.type())) log(m.text()); });
await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction('window.ready', null, { timeout: 20000 });
const a = process.argv.slice(2);
for (let i = 0; i < a.length; i += 3) { const r = await p.evaluate(([n, o]) => window.shot(n, o), [a[i + 1], JSON.parse(a[i + 2] || '{}')]); fs.writeFileSync(a[i], Buffer.from(r.png, 'base64')); if (r.meta) fs.writeFileSync(a[i].replace(/\.png$/, '.json'), JSON.stringify(r.meta)); console.log(a[i].split('/').pop(), r.ms + 'ms', r.err || ''); }
await b.close(); srv.close();
