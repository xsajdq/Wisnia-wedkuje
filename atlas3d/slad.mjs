// Ślad obiektu wokół zgłoszenia z kontroli ruchu: pozycja w świecie i na ekranie, 24 kl./s, bez rysowania.
// node atlas3d/slad.mjs <film> <scena:nr:czas ...>   (nr = liczba po # w zgłoszeniu)
import { przegladarka, serwer } from './przegladarka.mjs';
const [film, ...zg] = process.argv.slice(2), s = serwer(), { przegladarka: b } = await przegladarka(), p = await b.newPage({ viewport: { width: 90, height: 160 }, deviceScaleFactor: .2 });
await p.addInitScript(() => { for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[f] = () => {}; });
await p.goto(`http://localhost:${s.address().port}/atlas3d/${film}.html?skala=0.05`); await p.waitForFunction(() => window.gotowe, null, { timeout: 120000 });
for (const z of zg) { const [n, nr, t0] = z.split(':').map(Number);
  const o = await p.evaluate(([n, nr, t0]) => { window.zbuduj(n); const o = [];
    for (let i = Math.max(0, Math.round((t0 - .8) * 24)); i <= (t0 + .35) * 24; i++) { window.klatka(i / 24); let k = 0;
      window.__scene().traverse(q => { const u = q.userData; if (!(u.ryba || u.postac || u.przyneta)) return; if (k++ !== nr || i / 24 < t0 - .3) return;
        const v = q.getWorldPosition(q.position.clone()), w = v.clone().project(window.__cam()); o.push(`${(i / 24).toFixed(2)}: ${v.toArray().map(x => x.toFixed(3)).join(' ')} | ekran ${((w.x + 1) * 540).toFixed(0)},${((1 - w.y) * 960).toFixed(0)}${q.visible ? '' : ' ukryta'} dl ${u.ryba ? u.ryba.dl.toFixed(2) : ''}`); }); }
    return o; }, [n, nr, t0]); console.log(`== scena ${n} #${nr}\n` + o.join('\n')); }
await b.close(); s.close(); process.exit(0);
