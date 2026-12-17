// Pomiar etapów renderu klatki filmu (1080p): rysowanie WebGL, zrzut PNG/JPEG przez CDP, kodowanie ffmpeg.
// Użycie: node atlas3d/test_szybkosc.mjs <film> <scena> [klatek=24] [skala=1] [eksp: aa0,msaa0,cien0,cien1k,ub]
// Zapisuje klatkę kontrolną do scratchpadu (porównanie obrazu między wariantami).
import { przegladarka, zrzutnik, serwer } from './przegladarka.mjs';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const [film = 'sluch_film', sc = '4', ile = '24', sk = '1', eksp = ''] = process.argv.slice(2), N = +ile, SK = +sk;
const srv = serwer(), { przegladarka: b, silnik } = await przegladarka(); console.log('silnik:', silnik);
const VP = { width: 1080, height: 1920 }, page = await b.newPage({ viewport: VP, deviceScaleFactor: SK });
await page.goto(`http://localhost:${srv.address().port}/atlas3d/${film}.html?skala=${SK}&prof=1&eksp=${eksp}`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.gotowe); await page.evaluate(n => window.zbuduj(n), +sc);
const zrzut = await zrzutnik(page, { szer: VP.width, wys: VP.height, skala: SK });
const SYNC = `(() => { const c = document.querySelector('canvas'), g = c.getContext('webgl2') || c.getContext('webgl'); const p = new Uint8Array(4); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, p); return 1; })()`;
await page.evaluate(() => window.klatka(2)); await zrzut('png');
const czas = async f => { const t = performance.now(); await f(); return performance.now() - t; };
let tR = 0, tP = 0, tJ = 0, tRaz = 0, png = [];
for (let i = 0; i < N; i++) {
  tR += await czas(() => page.evaluate(([t, s]) => { window.klatka(t); return eval(s); }, [3 + i / 24, SYNC]));
  tP += await czas(async () => { png.push(await zrzut('png')); });
  tJ += await czas(() => zrzut('jpeg', 95));
}
// cała klatka tak jak w render_makieta (rysowanie + zrzut PNG bez osobnej synchronizacji)
for (let i = 0; i < N; i++) tRaz += await czas(async () => { await page.evaluate(t => window.klatka(t), 4 + i / 24); await zrzut('png'); });
fs.writeFileSync(`${process.env.WYJ || '/tmp'}/kl_${eksp || 'baza'}.png`, png[0]);
const pr = await page.evaluate(() => window.profil); console.log('przebiegi [ms]: kolor+cienie', (pr[0] / pr[4]).toFixed(0), '| normalne', (pr[1] / pr[4]).toFixed(0), '| maska', (pr[2] / pr[4]).toFixed(0), '| kompozycja', (pr[3] / pr[4]).toFixed(0));
const f = v => (v / N).toFixed(0).padStart(5) + ' ms';
console.log('rysowanie (z glFinish):', f(tR), '| zrzut PNG:', f(tP), '| zrzut JPEG 95:', f(tJ), '| razem klatka+PNG:', f(tRaz));
if (!process.env.FF) { await b.close(); srv.close(); process.exit(0); }
for (const [nazwa, a] of [['x264 medium crf16', ['-preset', 'medium', '-crf', '16']], ['x264 ultrafast bezstratnie', ['-preset', 'ultrafast', '-qp', '0']], ['x264 veryfast crf12', ['-preset', 'veryfast', '-crf', '12']]]) {
  const t = performance.now();
  await new Promise(r => { const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '24', '-i', '-', '-c:v', 'libx264', ...a, '-pix_fmt', 'yuv420p', '-f', 'null', '-'], { stdio: ['pipe', 'ignore', 'inherit'] });
    ff.on('close', r); for (const k of png) ff.stdin.write(k); ff.stdin.end(); });
  console.log('ffmpeg', nazwa.padEnd(28), f(performance.now() - t), '/klatka (osobno, cały CPU)');
}
await b.close(); srv.close(); process.exit(0);
