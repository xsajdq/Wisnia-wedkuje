// Okładka rolki: czysta klatka filmu (bez napisów) + własny tytuł.
// node atlas3d/okladka.mjs <film> <scena> <czas> <plik.png> [poziom]   – klatka 1080×1920 (albo 1920×1080 z „poziom”) bez warstwy napisów
import { przegladarka, serwer } from './przegladarka.mjs';
const [film, sc, t, out, poz, kam] = process.argv.slice(2), P = poz === 'poziom';   // kam: dodatkowy parametr ?okladka=... (stała kamera okładki, jeśli film ją obsługuje)
const srv = serwer(), { przegladarka: b } = await przegladarka();
const SK = Number(process.env.SKALA || 1);   // SKALA=2: tło w podwójnej rozdzielczości (miniatura z przybliżonym kadrem bez rozmycia)
const pg = await b.newPage({ viewport: P ? { width: 1920, height: 1080 } : { width: 1080, height: 1920 }, deviceScaleFactor: SK });
await pg.goto(`http://localhost:${srv.address().port}/atlas3d/${film}.html?skala=${SK}&${P ? 'poziom=1&' : ''}${kam ? 'okladka=' + kam : ''}`); await pg.waitForFunction(() => window.gotowe);
// ZOOM=.65 DX=0 DY=100: ten sam kadr z szerszej perspektywy i przesunięty (px) – ważne rzeczy w środkowym pasie okładki
const Z = +(process.env.ZOOM || 1), DX = +(process.env.DX || 0), DY = +(process.env.DY || 0);
await pg.evaluate(([s, tt]) => { window.scena(+s, +tt); document.querySelectorAll('#ui, .ui').forEach(e => e.style.display = 'none'); }, [sc, t]);
if (Z !== 1 || DX || DY) await pg.evaluate(async ([z, dx, dy, w, h, tt]) => { const { camera: c } = await import('/atlas3d/silnik.js'); c.zoom = z; c.setViewOffset(w, h, dx, dy, w, h); window.klatka(+tt); }, [Z, DX, DY, P ? 1920 : 1080, P ? 1080 : 1920, t]);
await pg.waitForTimeout(300);
await pg.screenshot({ path: out });
await b.close(); srv.close();
