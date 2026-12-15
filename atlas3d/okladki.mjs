// Okładka 9:16 i miniatura YouTube 16:9 z plików atlas3d/okladka_<nazwa>.html i okladka_<nazwa>_yt.html
// node atlas3d/okladki.mjs <nazwa> [plik_wyjściowy_bez_rozszerzenia]   → wideo/<wyj>_okladka.jpg, wideo/<wyj>_miniatura_yt.jpg
import { przegladarka, serwer } from './przegladarka.mjs';
const [nazwa, wyj = nazwa] = process.argv.slice(2);
const srv = serwer(), { przegladarka: b } = await przegladarka();
for (const [f, w, h, out] of [[`okladka_${nazwa}`, 1080, 1920, `${wyj}_okladka.jpg`], [`okladka_${nazwa}_yt`, 1920, 1080, `${wyj}_miniatura_yt.jpg`]]) {
  const pg = await b.newPage({ viewport: { width: w, height: h } });
  await pg.goto(`http://localhost:${srv.address().port}/atlas3d/${f}.html`, { waitUntil: 'networkidle' });
  await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(300);
  await pg.screenshot({ path: new URL(`../wideo/${out}`, import.meta.url).pathname, type: 'jpeg', quality: 92 }); console.log('wideo/' + out);
}
await b.close(); srv.close();
