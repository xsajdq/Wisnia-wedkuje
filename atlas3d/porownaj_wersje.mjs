// Które sceny zmieniły się między dwiema kopiami repo: node atlas3d/porownaj_wersje.mjs <film> <katalog repo> <sceny> <plik.json> [krok s]  – zapisuje małe klatki (270×480) jako skróty pikseli
import path from 'node:path'; import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
const [film, repo, sc, wyj, krok = '.5'] = process.argv.slice(2), { przegladarka, serwer } = await import(pathToFileURL(path.join(repo, 'atlas3d/przegladarka.mjs')).href);
const srv = serwer(), { przegladarka: b } = await przegladarka(), pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); fs.mkdirSync(wyj, { recursive: true });
await pg.goto(`http://localhost:${srv.address().port}/atlas3d/${film}.html?skala=0.5`); await pg.waitForFunction(() => window.gotowe, null, { timeout: 60000 });
for (const n of sc.split(',').map(Number)) { const d = await pg.evaluate(n => window.zbuduj(n), n); for (let t = 0; t < d; t += +krok) { await pg.evaluate(t => window.klatka(t), t); fs.writeFileSync(path.join(wyj, `s${String(n).padStart(2, '0')}_${t.toFixed(2)}.png`), await pg.screenshot({ type: 'png' })); } }
await b.close(); srv.close();
