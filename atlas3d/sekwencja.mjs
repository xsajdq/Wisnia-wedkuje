// Klatki po kolei prawdziwą kamerą filmu, wycinek kadru (ataki, chwyty, wyplucia): node atlas3d/sekwencja.mjs <film> <scena> <od> <do> <kl./s> <x,y,w,h w px 1080×1920> <wyj.jpg> [kolumny]
import { przegladarka, zrzutnik, serwer } from './przegladarka.mjs';
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const [film, sc, od, doT, fps, wyc, wyj, kol = '4'] = process.argv.slice(2), [x, y, w, h] = wyc.split(',').map(Number);
const srv = serwer(), { przegladarka: b } = await przegladarka(), page = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(`http://localhost:${srv.address().port}/atlas3d/${film}.html?skala=1`, { waitUntil: 'networkidle' }); await page.waitForFunction(() => window.gotowe);
await page.evaluate(n => window.zbuduj(n), +sc); const z = await zrzutnik(page, { szer: 1080, wys: 1920, skala: 1 }), pliki = [], N = Math.round((doT - od) * fps) + 1;
for (let i = 0; i < N; i++) { await page.evaluate(t => window.klatka(t), +od + i / fps); const f = `${wyj}_${String(i).padStart(3, '0')}.jpg`; fs.writeFileSync(f, await z('jpeg', 92)); pliki.push(f); }
execFileSync('ffmpeg', ['-y', '-v', 'error', '-start_number', '0', '-i', `${wyj}_%03d.jpg`, '-vf', `crop=${w}:${h}:${x}:${y},scale=480:-1,tile=${kol}x${Math.ceil(N / kol)}:padding=4`, '-frames:v', '1', wyj]);
pliki.forEach(f => fs.unlinkSync(f)); await b.close(); srv.close(); process.exit(0);
