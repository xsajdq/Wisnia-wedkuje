// Podgląd 3D na żywo przed renderem (decyzja użytkownika): film odtwarzany w przeglądarce telefonu z lektorem
// i uwagami przypiętymi do sekundy, publikowany jako artefakt claude.ai.
// node atlas3d/podglad_artefakt.mjs <film> [--lektor audio/<g>/lektor.wav | --tekst data/nauka/<g>.json] [--skala 0.5]
//   → atlas3d/out/<film>/podglad/ (index.html + pliki) i pliki.json (mapa plików do publikacji artefaktu)
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
import { przegladarka, serwer } from './przegladarka.mjs';
const A = process.argv.slice(2), film = A[0], opt = k => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : null; };
if (!film) { console.error('użycie: node atlas3d/podglad_artefakt.mjs <film> [--lektor plik] [--skala 0.5]'); process.exit(1); }
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), A3 = path.join(ROOT, 'atlas3d');
const OUT = path.join(A3, 'out', film, 'podglad'); fs.mkdirSync(OUT, { recursive: true });
const SKALA = Number(opt('--skala') || .5);

// 1. długości scen: z tablicy D w kodzie filmu (bez uruchamiania przeglądarki – szybciej); kontrola_podgladu.mjs sprawdza je potem z zbuduj(n).
//    Gdy filmu nie da się tak odczytać – pomiar w przeglądarce (zbuduj(n) zwraca długość sceny, tak jak w renderze).
const kodFilmu = fs.readFileSync(path.join(A3, `${film}.js`), 'utf8'), mD = kodFilmu.match(/^const D = \[([\d.,\s]+)\]/m);
let dl = mD ? mD[1].split(',').map(Number).filter(x => x > 0) : null;
const mL = kodFilmu.match(/liczba: (\d+)/); if (dl && mL && +mL[1] !== dl.length) { console.error(`BŁĄD: tablica D ma ${dl.length} scen, a uruchom({ liczba }) = ${mL[1]} – ostatnie sceny by zniknęły`); process.exit(1); }
if (!dl) {
  const srv = serwer(), { przegladarka: b } = await przegladarka();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.goto(`http://localhost:${srv.address().port}/atlas3d/${film}.html?skala=.25`); await pg.waitForFunction(() => window.gotowe, null, { timeout: 120000 });
  dl = await pg.evaluate(() => { const o = []; for (let n = 1; n <= window.liczbaScen; n++) o.push(+window.zbuduj(n).toFixed(4)); return o; });
  await b.close(); srv.close(); }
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
if (L) { execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.resolve(ROOT, L), '-af', 'loudnorm=I=-15:TP=-1.5:LRA=7', '-ar', '48000', '-c:a', 'libmp3lame', '-b:a', '96k', path.join(OUT, 'lektor.mp3')]); audio = 'lektor.mp3'; pliki.add('lektor.mp3'); }

// 3b. przed nagraniem lektora (--tekst data/nauka/<g>.json): szacowane napisy lektora w podglądzie – poprawki scenariusza bez kredytów ElevenLabs.
//     Tempo dopasowane do lektora RN02–RN04 (×1,1): słowo = 0,04 s + 0,115 s na sylabę (samogłoskę), +0,35 s po zdaniu, +0,1 s po przecinku;
//     głos startuje 0,15 s po początku sceny. Błąd długości sceny: średnio ok. 0%, najwyżej ok. 12%.
let napisy = null; const TX = opt('--tekst');
if (TX && !audio) {
  const sc = JSON.parse(fs.readFileSync(path.resolve(ROOT, TX), 'utf8')).sceny;
  if (sc.length !== dl.length) console.log(`UWAGA: tekst ma ${sc.length} scen, film ${dl.length}`);
  napisy = sc.map((s, n) => { let t = .15 + (n ? 0 : .15); return (s.lektor || '').split(/\s+/).filter(Boolean).map(w => { const o = [w, +t.toFixed(2)];
    t += .04 + .115 * Math.max(1, (w.match(/[aeiouyąęó]/gi) || []).length) + (/[.?!…]$/.test(w) ? .35 : /[,:;–]$/.test(w) ? .1 : 0); return o; }); });
  napisy.forEach((s, n) => { if (!s.length) return; const w = s[s.length - 1][0], koniec = s[s.length - 1][1] + .04 + .115 * Math.max(1, (w.match(/[aeiouyąęó]/gi) || []).length);
    console.log(`scena ${n + 1}: lektor ok. ${koniec.toFixed(1)} s (±10%), scena ${dl[n].toFixed(1)} s${koniec + .45 > dl[n] ? '  <-- prawdopodobnie za krótka, wydłuż D' : ''}`); });
}

// 4. strona: three z CDN (ta sama wersja co lokalnie), ustawienia podglądu, odtwarzacz
const wer = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/three/package.json'), 'utf8')).version;
const tytul = (html0.match(/<title>([^<]*)<\/title>/) || [, film])[1].replace(/\s*\(.*\)\s*$/, '');
// nazwy scen do listy w odtwarzaczu: pole „nazwa” sceny albo początek jej tekstu (z --tekst lub data/nauka/<g>.json, gdzie g = film bez „_film”)
const TS = TX || `data/nauka/${film.replace(/_film$/, '')}.json`, pTS = path.resolve(ROOT, TS);
const sceny = fs.existsSync(pTS) ? JSON.parse(fs.readFileSync(pTS, 'utf8')).sceny.map(s => s.nazwa || (s.lektor || '').split(/\s+/).slice(0, 6).join(' ').replace(/[.,:;]$/, '') + '…') : null;
const P = { skala: SKALA, dl, audio, napisy, sceny, tytul, wersja: new Date().toISOString().slice(0, 16) };
let html = html0.replace(/<script type="importmap">[\s\S]*?<\/script>/, `<script>window.PODGLAD = ${JSON.stringify(P).replace(/</g, '\\u003c')}; try { if (localStorage.getItem('podglad_hd') === '1') PODGLAD.skala = 1; } catch (e) {} if (window.__SKALA) PODGLAD.skala = window.__SKALA;</script>\n<script type="importmap">{ "imports": { "three": "https://cdn.jsdelivr.net/npm/three@${wer}/build/three.module.js" } }</script>`)
  .replace(/<title>[^<]*<\/title>/, `<title>Podgląd: ${tytul.replace(/[<&]/g, '')}</title>`)
  .replaceAll('/atlas3d/', '');
html = html.replace(/<meta charset="utf-8">/, '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">');
const nazwa = opt('--tytul') || 'Podgląd ' + tytul.split(/\s+[–-]\s+/)[0];   // krótka nazwa artefaktu (2–4 słowa)
html = html.replace(/<title>[^<]*<\/title>/, `<title>${nazwa.replace(/[<&]/g, '')}</title>\n<meta name="claude:search" content="Podgląd animowanego filmu 3D na żywo, przed renderem: świat, postacie, napisy i lektor odtwarzane w przeglądarce. Oś czasu, przewijanie, pełny ekran i uwagi przypięte do sekundy filmu. Inne nazwy: odtwarzacz, animatik, podgląd rolki.">\n<meta name="claude:viewport-fit-sides" content="cover">`)
  .replace(/<!doctype html>\s*/i, '').replace(/<html[^>]*>\s*/, '').replace(/<\/?head>\s*/g, '').replace(/<\/?body>\s*/g, '').replace(/<\/html>\s*/, '')
  .replace('<script type="module" src="odtwarzacz.js"></script>', '').concat('\n<script type="module" src="odtwarzacz.js"></script>\n');
// 5. wszystko w jednym index.html (kod przez esbuild, czcionki i użyte ikony jako data:) – artefakt wgrywa się jednym plikiem; obok zostaje tylko lektor.mp3
const { build } = await import('esbuild');
const IK = Object.fromEntries([...pliki].filter(f => /^ikony\/.*\.svg$/.test(f)).map(f => [f.slice(6, -4), 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(A3, f)).toString('base64')]));
const wynik = await build({ stdin: { contents: `import './${film}.js'; import './odtwarzacz.js';`, resolveDir: OUT }, bundle: true, format: 'esm', external: ['three'], minifyWhitespace: true, minifySyntax: false, charset: 'utf8', write: false, legalComments: 'none' });
let kod = wynik.outputFiles[0].text, uzyte = new Set();
const ikony = t => t.replace(/ikony\/\$\{(\w+)\}\.svg/g, (_, n) => '${window.IK[' + n + ']}').replace(/ikony\/([\w-]+)\.svg/g, (c, n) => IK[n] || c);
for (const n of Object.keys(IK)) if (new RegExp(`['"\`/]${n}['"\`.]`).test(kod + html)) uzyte.add(n);
kod = `window.IK = ${JSON.stringify(Object.fromEntries([...uzyte].map(n => [n, IK[n]])))};\n` + ikony(kod);
const fonty = fs.readFileSync(path.join(A3, 'fonty/fonty.css'), 'utf8').replace(/url\(['"]?([^'")]+\.woff2)['"]?\)/g, (_, u) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(A3, 'fonty', path.basename(u))).toString('base64')})`);
const styl = fs.readFileSync(path.join(OUT, 'styl3d.css'), 'utf8').replace(/@import[^;]*fonty[^;]*;/g, '');
html = ikony(html).replace('<link rel="stylesheet" href="styl3d.css">', () => `<style>${fonty}\n${styl}</style>`)
  .replace(`<script type="module" src="${film}.js"></script>`, '').replace('<script type="module" src="odtwarzacz.js"></script>', () => `<script type="module">${kod.replace(/<\/script/gi, '<\\/script')}</script>`);
for (const f of pliki) if (f !== 'lektor.mp3' && !/^(tekstury|obrazy|assets)\//.test(f)) { fs.rmSync(path.join(OUT, f), { force: true }); pliki.delete(f); }   // kopie robocze utworzone wyżej
fs.writeFileSync(path.join(OUT, 'index.html'), html);
const mapa = Object.fromEntries([...pliki, 'index.html'].sort().map(f => [f, path.relative(ROOT, path.join(OUT, f))]));
fs.writeFileSync(path.join(OUT, '..', 'podglad_pliki.json'), JSON.stringify(mapa, null, 1));
console.log('gotowe:', path.relative(ROOT, OUT), '–', pliki.size + 1, 'plików; mapa:', path.relative(ROOT, path.join(OUT, '..', 'podglad_pliki.json')));
