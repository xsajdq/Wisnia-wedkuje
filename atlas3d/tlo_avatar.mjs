// Tło do avatara: kadr świata 3D bez napisów (1080×1080). node atlas3d/tlo_avatar.mjs <film> <scena> <czas> <plik.png>
import { chromium } from 'playwright'; import { przegladarka } from './przegladarka.mjs'; /* llvmpipe na Xvfb (szybciej), awaryjnie SwiftShader */ import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname((await import('node:url')).fileURLToPath(import.meta.url)), '..'), [film, sc, t, plik] = process.argv.slice(2);
const typy = { '.svg': 'image/svg+xml', '.png': 'image/png', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const srv = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': typy[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); }).listen(0);
const b = (await przegladarka()).przegladarka;
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await pg.goto(`http://localhost:${srv.address().port}/atlas3d/${film}.html`); await pg.waitForFunction(() => window.gotowe);
await pg.evaluate(([s, t]) => { window.zbuduj(+s); window.klatka(+t); document.getElementById('ui').style.display = 'none'; }, [sc, t]);
await pg.screenshot({ path: plik, clip: { x: 0, y: Number(process.env.Y0 || 420), width: 1080, height: 1080 } }); await b.close(); srv.close();
