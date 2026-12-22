// Wiele kadrów w jednej przeglądarce: node atlas3d/kadry_scen.mjs <film> <katalog> <scena:czas,czas> [<scena:czas> ...] → <katalog>/<film>_s<scena>_t<czas>.jpg (1080×1920)
import { przegladarka } from './przegladarka.mjs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname((await import('node:url')).fileURLToPath(import.meta.url)), '..'), [film, kat, ...L] = process.argv.slice(2);
const typy = { '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': typy[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(0);
const b = (await przegladarka()).przegladarka, pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); pg.on('pageerror', e => console.log('BŁĄD', e.message));
await pg.goto(`http://localhost:${srv.address().port}/atlas3d/${film}.html`); await pg.waitForFunction(() => window.gotowe); await pg.evaluate(() => document.fonts.ready);
for (const x of L) { const [s, c] = x.split(':'); await pg.evaluate(s => window.zbuduj(+s), s); for (const t of c.split(',')) { await pg.evaluate(t => window.klatka(+t), t); await pg.screenshot({ path: `${kat}/${film}_s${s}_t${t}.jpg`, type: 'jpeg', quality: 90 }); } }
await b.close(); srv.close();
