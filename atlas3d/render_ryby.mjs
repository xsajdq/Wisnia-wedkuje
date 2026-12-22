// Karty wielu gatunków w jednej przeglądarce (szybciej niż render_karta po kolei): node atlas3d/render_ryby.mjs [gat gat ...] [--par "paszcza=1"] → atlas3d/out/karta_karta_ryba_<gat>.png
import { przegladarka } from './przegladarka.mjs'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname((await import('node:url')).fileURLToPath(import.meta.url)), '..'), arg = process.argv.slice(2), ip = arg.indexOf('--par'), par = ip >= 0 ? arg.splice(ip, 2)[1] : '';
const typy = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': typy[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); }).listen(0);
const G = arg.length ? arg : ['okon', 'szczupak', 'ploc', 'ukleja', 'leszcz', 'karp', 'lin', 'karas', 'klen', 'wzdrega', 'bolen', 'brzana', 'sum', 'pstrag', 'losos', 'sandacz'];
const b = (await przegladarka()).przegladarka, page = await b.newPage({ viewport: { width: 1920, height: 1080 } }); page.on('pageerror', e => { console.error('błąd strony:', e.message, (e.stack || '').split('\n')[1]); process.exit(1); });
for (const g of G) { await page.goto(`http://localhost:${srv.address().port}/atlas3d/karta_ryba.html?gat=${g}&${par}`); await page.waitForFunction(() => window.gotowe, null, { timeout: 60000 }); await page.evaluate(() => document.fonts.ready);
  const o = path.join(ROOT, `atlas3d/out/karta_karta_ryba_${g}${par ? '_' + par.replace(/\W/g, '') : ''}.png`); await page.screenshot({ path: o }); console.log(o); }
await b.close(); srv.close();
