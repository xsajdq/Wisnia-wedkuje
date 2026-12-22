// Kontrola podglądu 3D (decyzja użytkownika): (1) podgląd = render piksel w piksel (czcionki, ikony, kod, three z CDN),
// (2) arkusz kadrów każdej sceny do obejrzenia przez Claude PRZED wysłaniem linku. Liczy tylko kilka klatek (tanio).
// node atlas3d/kontrola_podgladu.mjs <film>   (najpierw node atlas3d/podglad_artefakt.mjs <film> ...)
// (3) w tym samym uruchomieniu: ruch (skoki, zwroty), nachodzenie napisów i strefa bezpieczna dla całego filmu (kontrole.mjs; BEZ_KONTROLI=1 pomija)
//   → atlas3d/out/<film>/podglad_kontrola.jpg + wynik porównania w konsoli
import fs from 'fs'; import path from 'path'; import http from 'http'; import { execFileSync } from 'child_process';
import { przegladarka, serwer } from './przegladarka.mjs';
import { przejdzScene, analizaRuchu, unikalne } from './kontrole.mjs';
const film = process.argv[2]; if (!film) { console.error('użycie: node atlas3d/kontrola_podgladu.mjs <film>'); process.exit(1); }
const A3 = path.dirname(new URL(import.meta.url).pathname), PD = path.join(A3, 'out', film, 'podglad');
const CZ = process.env.SCENY ? '_' + process.env.SCENY.replace(/,/g, '-') : '';   // części liczone równolegle (SCENY=1,2,3) nie wchodzą sobie w drogę
const TMP = path.join(A3, 'out', film, 'kontrola_tmp' + CZ); fs.mkdirSync(TMP, { recursive: true });
if (!fs.existsSync(path.join(PD, 'index.html'))) { console.error('brak paczki podglądu – uruchom podglad_artefakt.mjs'); process.exit(1); }
// index.html podglądu to treść strony (szkielet dokłada claude.ai) – lokalnie dokładamy go sami
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const s2 = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html'; const f = path.join(PD, u);
  if (!f.startsWith(PD) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  let b = fs.readFileSync(f); if (u === '/index.html') b = Buffer.from('<!doctype html><html><head></head><body>' + b + '</body></html>');
  r.writeHead(200, { 'content-type': TYP[path.extname(f)] || 'application/octet-stream' }); r.end(b); }).listen(0);
const s1 = serwer(), { przegladarka: b } = await przegladarka();
const dl = JSON.parse(fs.readFileSync(path.join(PD, 'index.html'), 'utf8').match(/window\.PODGLAD = (\{.*?\});/)[1]).dl;

const ORG = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await ORG.goto(`http://localhost:${s1.address().port}/atlas3d/${film}.html?skala=1`); await ORG.waitForFunction(() => window.gotowe, null, { timeout: 120000 });
const POD = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await POD.addInitScript(() => { window.__SKALA = 1; });
const bledy = []; POD.on('pageerror', e => bledy.push('błąd JS: ' + e.message)); POD.on('response', r => { if (r.status() >= 400) bledy.push(r.status() + ' ' + r.url()); });
await POD.goto(`http://localhost:${s2.address().port}/`); await POD.waitForFunction(() => window.gotowe && !document.getElementById('pdl'), null, { timeout: 120000 });
await POD.evaluate(() => { document.getElementById('pd').style.display = 'none'; Object.assign(document.body.style, { transform: 'none' }); });
for (const p of [ORG, POD]) await p.evaluate(() => document.fonts.ready);
// długości scen w paczce (z tablicy D w kodzie filmu) muszą być równe tym z zbuduj(n) – inaczej lektor i obraz się rozjadą
const dlOrg = await ORG.evaluate(() => { const o = []; for (let n = 1; n <= window.liczbaScen; n++) o.push(window.zbuduj(n)); return o; });
const dlOk = dlOrg.length === dl.length && dlOrg.every((x, i) => Math.abs(x - dl[i]) < 1e-3);
await ORG.evaluate(() => { window.zbuduj(1); window.klatka(0); window.klatka(0); });   // ta sama rozgrzewka co w odtwarzaczu (start: zbuduj(1), klatka(0), rysuj())

// ta sama sekwencja wywołań na obu stronach (wygładzanie ruchu zależy od poprzednich klatek)
const kadr = async (p, n, t, plik) => { await p.evaluate(([n, t]) => { window.zbuduj(n); for (const x of [t - .5, t - .25, t]) window.klatka(Math.max(0, x)); }, [n, t]);
  await p.waitForTimeout(80); await p.screenshot({ path: plik, clip: { x: 0, y: 0, width: 1080, height: 1920 } }); };
const arkusz = [], por = [];
const SC = process.env.SCENY ? process.env.SCENY.split(',').map(Number) : dl.map((_, i) => i + 1);
for (const n of SC) for (const u of [.3, .8]) {
  const t = +(dl[n - 1] * u).toFixed(2), fp = path.join(TMP, `p_${n}_${u}.png`), fo = path.join(TMP, `o_${n}_${u}.png`);
  await kadr(POD, n, t, fp); arkusz.push(fp); await kadr(ORG, n, t, fo); por.push([n, t, fo, fp]);   // obie strony dostają identyczną sekwencję klatek
}
const fontyPod = await POD.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight).sort().join(', '));
const fontyOrg = await ORG.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight).sort().join(', '));
// automatyczne kontrole całego filmu w jednym przejściu (mała rozdzielczość, 12 kl./s): ruch, napisy, strefa bezpieczna
const zgl = [];
if (!process.env.BEZ_KONTROLI) {
  const L = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: .3 });
  await L.goto(`http://localhost:${s1.address().port}/atlas3d/${film}.html?skala=0.3`); await L.waitForFunction(() => window.gotowe, null, { timeout: 120000 }); await L.evaluate(() => document.fonts.ready);
  for (const n of SC) { const { slady, nap } = await przejdzScene(L, n, 12, 6, true);
    for (const x of analizaRuchu(slady, 12)) zgl.push(`scena ${n}, ruch – ${x}`);
    for (const x of unikalne(nap)) zgl.push(`scena ${n}, napisy – ${x}`); }
}
await b.close(); s1.close(); s2.close();

// porównanie pikseli: średnia i największa różnica (0–255) oraz odsetek pikseli różniących się o > 8
const py = `import sys,json,numpy as np;from PIL import Image
o=[]
for a,b in json.loads(sys.argv[1]):
  A=np.asarray(Image.open(a).convert('RGB'),dtype=np.int16);B=np.asarray(Image.open(b).convert('RGB'),dtype=np.int16);d=np.abs(A-B)
  o.append([float(d.mean()),int(d.max()),float((d.max(2)>8).mean()*100)])
print(json.dumps(o))`;
const wyn = JSON.parse(execFileSync('python3', ['-c', py, JSON.stringify(por.map(x => [x[2], x[3]]))]).toString());
let ok = true;
por.forEach(([n, t], i) => { const [sr, mx, pr] = wyn[i], dobry = pr < .05; ok &&= dobry;
  console.log(`scena ${String(n).padStart(2)} t=${t}s: średnia różnica ${sr.toFixed(3)}, maks. ${mx}, inne piksele ${pr.toFixed(3)}% ${dobry ? 'OK' : '<-- RÓŻNICA'}`); });
const fOk = fontyOrg.split(', ').every(f => fontyPod.includes(f));   // podgląd może mieć dodatkowo Inter 500 z paska odtwarzacza
console.log(fOk ? 'czcionki filmu: te same (' + fontyOrg + ')' : 'CZCIONKI RÓŻNE!\n podgląd: ' + fontyPod + '\n render:  ' + fontyOrg);
console.log(bledy.length ? 'błędy wczytywania:\n ' + bledy.join('\n ') : 'wczytywanie: bez błędów');
console.log(dlOk ? 'długości scen: zgodne z filmem' : 'DŁUGOŚCI SCEN RÓŻNE! paczka: ' + dl.join(', ') + ' | film: ' + dlOrg.map(x => x.toFixed(4)).join(', '));
if (!process.env.BEZ_KONTROLI) console.log(zgl.length ? `kontrole (ruch, napisy, strefa) – ${zgl.length} zgłoszeń do wyjaśnienia:\n ` + zgl.join('\n ') : 'kontrole: ruch płynny, napisy bez nachodzenia, strefa bezpieczna zachowana');
console.log(ok && fOk && dlOk && !bledy.length ? 'WYNIK: podgląd identyczny z renderem' : 'WYNIK: SĄ RÓŻNICE – sprawdź');

// arkusz kadrów (2 na scenę: 30% i 80% sceny) do obejrzenia
const wy = path.join(A3, 'out', film, `podglad_kontrola${CZ}.jpg`), kol = Math.min(6, arkusz.length), wier = Math.ceil(arkusz.length / kol);
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...arkusz.flatMap(f => ['-i', f]), '-filter_complex',
  arkusz.map((_, i) => `[${i}]scale=270:480[s${i}]`).join(';') + ';' + arkusz.map((_, i) => `[s${i}]`).join('') + `xstack=inputs=${arkusz.length}:layout=` +
  arkusz.map((_, i) => `${(i % kol) * 270}_${Math.floor(i / kol) * 480}`).join('|') + `:fill=black`, '-frames:v', '1', '-q:v', '4', wy]);
if (!process.env.ZOSTAW) fs.rmSync(TMP, { recursive: true, force: true });
console.log('arkusz kadrów:', path.relative(path.join(A3, '..'), wy), `(${kol}×${wier}, kolejno sceny 1–${dl.length}, po 2 kadry)`);
