// Karty assetów: node atlas3d/render_karta.mjs [postacie|przynety] [--animacja] → atlas3d/out/karta_<nazwa>.png (+ .mp4: ruch części)
import { chromium } from 'playwright'; import { przegladarka, zrzutStrony } from './przegladarka.mjs'; /* llvmpipe na Xvfb (szybciej), awaryjnie SwiftShader */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname((await import('node:url')).fileURLToPath(import.meta.url)), '..');
const typy = { '.svg': 'image/svg+xml', '.png': 'image/png', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const srv = http.createServer((req, res) => { const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': typy[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); }).listen(0);
const browser = (await przegladarka()).przegladarka;
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } }); const zrzut = await zrzutStrony(page);
page.on('console', m => { if (/ruch/.test(process.argv[2] || '')) console.log(m.text()); }); page.on('pageerror', e => console.error('błąd strony:', e.message, (e.stack || '').split('\n').slice(1, 4).join(' | ')));
const NAZWA = process.argv[2] || 'postacie';   // "karta_ryba?gat=lin" → strona z parametrem, plik karta_karta_ryba_lin.png
await page.goto(`http://localhost:${srv.address().port}/atlas3d/${NAZWA.replace(/^([^?]*)/, '$1.html')}`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.gotowe); await page.evaluate(() => document.fonts.ready);
fs.mkdirSync(path.join(ROOT, 'atlas3d/out'), { recursive: true });
const out = path.join(ROOT, 'atlas3d/out', NAZWA === 'postacie' ? 'karta_postaci.png' : `karta_${NAZWA.replace(/\?.*=/, '_')}.png`); await page.screenshot({ path: out }); console.log(out);
if (process.argv.includes('--animacja')) {   // 4 s ruchu w 30 kl./s – kontrola, czy części pracują i nic się nie odkleja
  const { spawn } = await import('node:child_process');
  const mp4 = out.replace('.png', '.mp4');
  const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', mp4], { stdio: ['pipe', 'ignore', 'ignore'] });
  const SEK = process.argv.includes('--sek') ? Number(process.argv[process.argv.indexOf('--sek') + 1]) : 4;   // --sek N: długość filmu
  for (let i = 0; i < 30 * SEK; i++) { await page.evaluate(t => window.klatka(t), i / 30); ff.stdin.write(await zrzut('jpeg', 90)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log(mp4);
}
await browser.close(); srv.close();
