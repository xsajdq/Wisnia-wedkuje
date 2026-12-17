// Zbliżenie kamerą testową: node atlas3d/zblizenie.mjs <film> <scena> <t1,t2,...> <dx,dy,dz> <wyj.jpg> [skala]
// Kamera ustawiona względem window.LODZ_TEST(t) (lub punktu 0,0,0), patrzy na ten punkt (+0,4 w górę). Klatki sklejone w rząd.
import { przegladarka, zrzutnik, serwer } from './przegladarka.mjs';
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const [film, sc, ts, off, wyj, sk = '.5'] = process.argv.slice(2), O = off.split(',').map(Number), SK = +sk;
const srv = serwer(), { przegladarka: b } = await przegladarka(), page = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: SK });
await page.goto(`http://localhost:${srv.address().port}/atlas3d/${film}.html?skala=${SK}`, { waitUntil: 'networkidle' }); await page.waitForFunction(() => window.gotowe);
await page.evaluate(n => window.zbuduj(n), +sc); const z = await zrzutnik(page, { szer: 1080, wys: 1920, skala: SK }), pliki = [];
await page.evaluate(O => { window.KAM_TEST = g => { const c = window.LODZ_TEST ? window.LODZ_TEST(g) : [0, 0, 0]; return [[c[0] + O[0], c[1] + O[1], c[2] + O[2]], [c[0], c[1] + .4, c[2]]]; }; }, O);
for (const [i, t] of ts.split(',').map(Number).entries()) { await page.evaluate(t => window.klatka(t), t); const f = `${wyj}_${i}.jpg`; fs.writeFileSync(f, await z('jpeg', 90)); pliki.push(f); }
execFileSync('ffmpeg', ['-y', '-v', 'error', ...pliki.flatMap(f => ['-i', f]), '-filter_complex', `${pliki.map((_, i) => `[${i}]crop=iw:ih*0.5:0:ih*0.25,scale=360:-1[v${i}]`).join(';')};${pliki.map((_, i) => `[v${i}]`).join('')}hstack=inputs=${pliki.length}`, wyj]);
pliki.forEach(f => fs.unlinkSync(f)); await b.close(); srv.close(); process.exit(0);
