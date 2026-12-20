// Automatyczna kontrola płynności ruchu (zasada projektu: ruchy WSZYSTKICH postaci płynne, bez przeskoków pozycji, kierunku i pozy).
// node atlas3d/kontrola_ruchu.mjs <film> <scena> [fps=24] – przechodzi scenę klatka po klatce i zgłasza:
//  • skok pozycji (prędkość w jednej klatce > 3× mediany i > 1,5 m/s różnicy), • nagły zwrot (> 220°/s), • skok kamery.
// Cały film naraz (z napisami i strefą bezpieczną): kontrola_podgladu.mjs. Wspólny kod: kontrole.mjs.
import { przegladarka, serwer } from './przegladarka.mjs';
import { przejdzScene, analizaRuchu } from './kontrole.mjs';
const [film, sc, fpsA] = process.argv.slice(2), FPS = Number(fpsA || 24);
const srv = serwer(), { przegladarka: b } = await przegladarka(), pg = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: .3 });
pg.on('pageerror', e => console.log('BŁĄD', e.message));
await pg.goto(`http://localhost:${srv.address().port}/atlas3d/${film}.html?skala=0.3`); await pg.waitForFunction(() => window.gotowe);
const { slady } = await przejdzScene(pg, +sc, FPS, 1, false);
await b.close(); srv.close();
const z = analizaRuchu(slady, FPS); z.forEach(x => console.log(x));
console.log(z.length ? `Zgłoszenia: ${z.length} (sprawdź klatka po klatce)` : 'Ruch płynny: brak skoków pozycji i zwrotów.');
