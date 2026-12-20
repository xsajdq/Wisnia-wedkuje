// Podgląd 3D na żywo przed renderem (decyzja użytkownika): film odtwarzany w przeglądarce telefonu z lektorem
// i uwagami przypiętymi do sekundy, publikowany jako artefakt claude.ai.
// node atlas3d/podglad_artefakt.mjs <film> [--lektor audio/<g>/lektor.wav] [--skala 0.5]
//   → atlas3d/out/<film>/podglad/ (index.html + pliki) i pliki.json (mapa plików do publikacji artefaktu)
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
import { przegladarka, serwer } from './przegladarka.mjs';
const A = process.argv.slice(2), film = A[0], opt = k => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : null; };
if (!film) { console.error('użycie: node atlas3d/podglad_artefakt.mjs <film> [--lektor plik] [--skala 0.5]'); process.exit(1); }
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), A3 = path.join(ROOT, 'atlas3d');
const OUT = path.join(A3, 'out', film, 'podglad'); fs.mkdirSync(OUT, { recursive: true });
const SKALA = Number(opt('--skala') || .5);

// 1. długości scen (tak jak liczy je render: zbuduj(n) zwraca długość sceny)
const srv = serwer(), { przegladarka: b } = await przegladarka();
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await pg.goto(`http://localhost:${srv.address().port}/atlas3d/${film}.html?skala=.25`); await pg.waitForFunction(() => window.gotowe, null, { timeout: 120000 });
const dl = await pg.evaluate(() => { const o = []; for (let n = 1; n <= window.liczbaScen; n++) o.push(+window.zbuduj(n).toFixed(4)); return o; });
await b.close(); srv.close();
console.log('sceny:', dl.length, 'długość:', dl.reduce((a, x) => a + x, 0).toFixed(1), 's');

// 2. pliki: moduły JS (graf importów), css, czcionki, ikony i inne grafiki wskazane w kodzie
const pliki = new Set(['odtwarzacz.js', 'styl3d.css']);
const kolej = [`${film}.js`];
while (kolej.length) { const f = kolej.pop(); if (pliki.has(f) && f !== 'odtwarzacz.js') continue; pliki.add(f);
  for (const m of fs.readFileSync(path.join(A3, f), 'utf8').matchAll(/from\s+'\.\/([\w.-]+\.js)'/g)) if (!pliki.has(m[1])) kolej.push(m[1]); }
for (const f of fs.readdirSync(path.join(A3, 'fonty'))) pliki.add('fonty/' + f);
for (const f of fs.readdirSync(path.join(A3, 'ikony'))) if (f.endsWith('.svg')) pliki.add('ikony/' + f);   // ikony bywają wskazane nazwą w zmiennej (`ikony/${n}.svg`) – bierzemy wszystkie (małe pliki)
const html0 = fs.readFileSync(path.join(A3, `${film}.html`), 'utf8');
for (const f of [...pliki].filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(A3, f), 'utf8')).concat(html0))
  for (const m of f.matchAll(/['"(`](?:\/atlas3d\/)?((?:ikony|tekstury|obrazy|assets)\/[\w./-]+\.(?:svg|png|jpg|jpeg|webp))/g)) if (fs.existsSync(path.join(A3, m[1]))) pliki.add(m[1]);
for (const f of pliki) { const d = path.join(OUT, f); fs.mkdirSync(path.dirname(d), { recursive: true });
  if (/\.(js|css)$/.test(f)) fs.writeFileSync(d, fs.readFileSync(path.join(A3, f), 'utf8').replaceAll('/atlas3d/', ''));   // ścieżki absolutne serwera → względne w artefakcie
  else fs.copyFileSync(path.join(A3, f), d); }

// 3. lektor (mp3, mniejszy niż wav)
let audio = null; const L = opt('--lektor');
if (L) { execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.resolve(ROOT, L), '-c:a', 'libmp3lame', '-b:a', '96k', path.join(OUT, 'lektor.mp3')]); audio = 'lektor.mp3'; pliki.add('lektor.mp3'); }

// 4. strona: three z CDN (ta sama wersja co lokalnie), ustawienia podglądu, odtwarzacz
const wer = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/three/package.json'), 'utf8')).version;
const tytul = (html0.match(/<title>([^<]*)<\/title>/) || [, film])[1].replace(/\s*\(.*\)\s*$/, '');
const P = { skala: SKALA, dl, audio, tytul, wersja: new Date().toISOString().slice(0, 16) };
let html = html0.replace(/<script type="importmap">[\s\S]*?<\/script>/, `<script>window.PODGLAD = ${JSON.stringify(P).replace(/</g, '\\u003c')}; try { if (localStorage.getItem('podglad_hd') === '1') PODGLAD.skala = 1; } catch (e) {} if (window.__SKALA) PODGLAD.skala = window.__SKALA;</script>\n<script type="importmap">{ "imports": { "three": "https://cdn.jsdelivr.net/npm/three@${wer}/build/three.module.js" } }</script>`)
  .replace(/<title>[^<]*<\/title>/, `<title>Podgląd: ${tytul.replace(/[<&]/g, '')}</title>`)
  .replaceAll('/atlas3d/', '');
html = html.replace(/<meta charset="utf-8">/, '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">');
const nazwa = opt('--tytul') || 'Podgląd ' + tytul.split(/\s+[–-]\s+/)[0];   // krótka nazwa artefaktu (2–4 słowa)
html = html.replace(/<title>[^<]*<\/title>/, `<title>${nazwa.replace(/[<&]/g, '')}</title>\n<meta name="claude:search" content="Podgląd animowanego filmu 3D na żywo, przed renderem: świat, postacie, napisy i lektor odtwarzane w przeglądarce. Oś czasu, przewijanie, pełny ekran i uwagi przypięte do sekundy filmu. Inne nazwy: odtwarzacz, animatik, podgląd rolki.">\n<meta name="claude:viewport-fit-sides" content="cover">`)
  .replace(/<!doctype html>\s*/i, '').replace(/<html[^>]*>\s*/, '').replace(/<\/?head>\s*/g, '').replace(/<\/?body>\s*/g, '').replace(/<\/html>\s*/, '')
  .replace('<script type="module" src="odtwarzacz.js"></script>', '').concat('\n<script type="module" src="odtwarzacz.js"></script>\n');
fs.writeFileSync(path.join(OUT, 'index.html'), html);
const mapa = Object.fromEntries([...pliki].sort().map(f => [f, path.relative(ROOT, path.join(OUT, f))]));
fs.writeFileSync(path.join(OUT, '..', 'podglad_pliki.json'), JSON.stringify(mapa, null, 1));
console.log('gotowe:', path.relative(ROOT, OUT), '–', pliki.size, 'plików; mapa:', path.relative(ROOT, path.join(OUT, '..', 'podglad_pliki.json')));
