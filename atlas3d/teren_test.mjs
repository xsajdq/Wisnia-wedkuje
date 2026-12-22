// Głębokości jeziora na siatce (do planowania ujęć): node atlas3d/teren_test.mjs [film-z-zima]
import { przegladarka, serwer } from './przegladarka.mjs';
const srv = serwer(), { przegladarka: b } = await przegladarka(), page = await b.newPage({ viewport: { width: 270, height: 480 } });
await page.goto(`http://localhost:${srv.address().port}/atlas3d/okon_lod_film.html?skala=.2`, { waitUntil: 'networkidle' }); await page.waitForFunction(() => window.gotowe);
console.log(await page.evaluate(async () => { const M = await import('/atlas3d/silnik.js'), Z = await import('/atlas3d/swiat_lod.js'); Z.ZIMOWE_JEZIORO(); const o = [JSON.stringify(Z.MIEJSCA.rzad), '      ' + [-10, -6, -4, -2, 0, 2, 4, 6, 10].map(z => String(z).padStart(6)).join('')];
  for (let x = -24; x <= 20; x += 2) o.push(String(x).padStart(5) + ' ' + [-10, -6, -4, -2, 0, 2, 4, 6, 10].map(z => M.TEREN(x, z).toFixed(1).padStart(6)).join('')); return o.join('\n'); }));
await b.close(); srv.close(); process.exit(0);
