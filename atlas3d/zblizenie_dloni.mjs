// Zbliżenie dłoni klatka po klatce (kamera śledzi środek między dłońmi postaci): sprawdzenie, czy ruch rąk wygląda naturalnie.
// node atlas3d/zblizenie_dloni.mjs <film> <scena> <od> <do> <kl./s> <wyj.jpg> [przod|bok|gora|skos] [odległość w wys. postaci, domyślnie .55] [0 = pierwsza postać] [czesc: srodek|L|P|glowa]
import { przegladarka, zrzutnik, serwer } from './przegladarka.mjs';
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const [film, sc, od, dok, kl, wyj, skad = 'przod', odl = '.55', nr = '0', co = 'srodek'] = process.argv.slice(2), SK = .5;
const srv = serwer(), { przegladarka: b } = await przegladarka(), page = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: SK });
page.on('pageerror', e => console.log('BŁĄD', e.message));
await page.goto(`http://localhost:${srv.address().port}/atlas3d/${film}.html?skala=${SK}`, { waitUntil: 'networkidle' }); await page.waitForFunction(() => window.gotowe);
await page.evaluate(n => window.zbuduj(n), +sc); const z = await zrzutnik(page, { szer: 1080, wys: 1920, skala: SK }), pliki = [];
await page.evaluate(async ([skad, odl, nr, co]) => {
  const M = await import('/atlas3d/silnik.js'), P = []; M.scene.traverse(o => { if (o.userData?.postac?.lewa?.dl) P.push(o); }); const p = P[nr], V = M.THREE.Vector3; if (!p) throw new Error('brak postaci');
  window.KAM_TEST = () => { p.updateMatrixWorld(true); const W = p.userData.postac, l = W.lewa.dl.getWorldPosition(new V()), r = W.prawa.dl.getWorldPosition(new V()), g = W.glowa.getWorldPosition(new V());
    const c = co === 'L' ? l : co === 'P' ? r : co === 'glowa' ? g : l.clone().add(r).multiplyScalar(.5);
    const q = p.getWorldQuaternion(new M.THREE.Quaternion()), k = p.userData.kierunek ?? 0, F = new V(Math.sin(k), 0, Math.cos(k)).applyQuaternion(p.parent.getWorldQuaternion(new M.THREE.Quaternion())), B = new V(F.z, 0, -F.x);
    const d = { przod: F.clone().add(new V(0, .25, 0)), tyl: F.clone().negate().add(new V(0, .25, 0)), bok: B.clone().add(new V(0, .15, 0)), bok2: B.clone().negate().add(new V(0, .15, 0)), gora: F.clone().multiplyScalar(.35).add(new V(0, 1, 0)), skos: F.clone().add(B).add(new V(0, .6, 0)) }[skad].normalize().multiplyScalar(odl * 1.9 * 2);
    const e = c.clone().add(d); return [e.toArray(), c.toArray()]; };
}, [skad, +odl, +nr, co]);
for (let t = +od, i = 0; t <= +dok + 1e-6; t += 1 / +kl, i++) { await page.evaluate(t => { window.klatka(t); window.klatka(t); }, t); const f = `${wyj}_${String(i).padStart(3, '0')}.jpg`; fs.writeFileSync(f, await z('jpeg', 90)); pliki.push(f); }
const k = Math.min(8, pliki.length), w = Math.ceil(pliki.length / k);
execFileSync('ffmpeg', ['-y', '-v', 'error', '-start_number', '0', '-i', `${wyj}_%03d.jpg`, '-vf', `crop=iw:iw*1:0:(ih-iw)/2,scale=250:-1,tile=${k}x${w}`, '-frames:v', '1', wyj]);
pliki.forEach(f => fs.unlinkSync(f)); await b.close(); srv.close(); process.exit(0);
