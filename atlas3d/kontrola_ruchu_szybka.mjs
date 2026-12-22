// Szybka kontrola samego ruchu (skoki, zwroty) w miniaturowym obrazie – wiele scen naraz, wynik po każdej scenie.
// node atlas3d/kontrola_ruchu_szybka.mjs <film> 4,6,7     (napisy i strefę sprawdza kontrola_podgladu.mjs)
import { przegladarka, serwer } from './przegladarka.mjs'; import { przejdzScene, analizaRuchu } from './kontrole.mjs';
const [film, sc] = process.argv.slice(2), s = serwer(), { przegladarka: b } = await przegladarka(), p = await b.newPage({ viewport: { width: 90, height: 160 }, deviceScaleFactor: .2 });
// ruch liczy się bez rysowania: polecenia rysowania GL są wyłączone (kilkanaście razy szybciej)
await p.addInitScript(() => { for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[f] = () => {}; });
await p.goto(`http://localhost:${s.address().port}/atlas3d/${film}.html?skala=0.05`); await p.waitForFunction(() => window.gotowe, null, { timeout: 120000 }); let t0 = Date.now();
for (const n of sc.split(',').map(Number)) { const { slady, dl } = await przejdzScene(p, n, 12, 6, false), z = analizaRuchu(slady, 12); console.log(`scena ${n} (${dl.toFixed(1)} s filmu, liczone ${((Date.now() - t0) / 1000).toFixed(0)} s): ${z.length ? '\n  ' + z.join('\n  ') : 'ruch płynny'}`); t0 = Date.now(); }
await b.close(); s.close(); process.exit(0);
