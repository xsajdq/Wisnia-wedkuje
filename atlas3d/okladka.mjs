// Okładka rolki: czysta klatka filmu (bez napisów) + własny tytuł.
// node atlas3d/okladka.mjs <film> <scena> <czas> <plik.png>   – klatka 1080×1920 bez warstwy napisów
import { przegladarka, serwer } from './przegladarka.mjs';
const [film, sc, t, out] = process.argv.slice(2);
const srv = serwer(), { przegladarka: b } = await przegladarka();
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await pg.goto(`http://localhost:${srv.address().port}/atlas3d/${film}.html`); await pg.waitForFunction(() => window.gotowe);
await pg.evaluate(([s, tt]) => { window.scena(+s, +tt); document.querySelectorAll('#ui, .ui').forEach(e => e.style.display = 'none'); }, [sc, t]);
await pg.waitForTimeout(300);
await pg.screenshot({ path: out });
await b.close(); srv.close();
