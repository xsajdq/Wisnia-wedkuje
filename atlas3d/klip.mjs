// Krótki klip z ujęcia filmu (bez napisów): node atlas3d/klip.mjs <film> <scena> <od> <do> <?okladka=...> <wyj.mp4>   (24 kl./s, 1080×1920)
import { przegladarka, serwer } from './przegladarka.mjs'; import { spawn } from 'node:child_process';
const [film, sc, od, doT, okl, wyj] = process.argv.slice(2), srv = serwer(), { przegladarka: b } = await przegladarka(), pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('pageerror', e => console.log('BŁĄD', e.message));
await pg.goto(`http://localhost:${srv.address().port}/atlas3d/${film}.html?okladka=${okl}`); await pg.waitForFunction(() => window.gotowe);
await pg.evaluate(s => { window.zbuduj(+s); document.querySelectorAll('#ui, .ui').forEach(e => e.style.display = 'none'); }, sc);
const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '24', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', wyj]);
for (let t = +od; t < +doT - 1e-6; t += 1 / 24) { await pg.evaluate(t => window.klatka(t), t); ff.stdin.write(await pg.screenshot({ type: 'jpeg', quality: 95 })); }
ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); srv.close(); console.log(wyj);
