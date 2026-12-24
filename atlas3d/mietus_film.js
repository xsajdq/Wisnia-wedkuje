// FILM „Rybia Nauka #08 – która ryba ma gody pod lodem?” (miętus)
// Lektor i źródła: data/nauka/mietus.json, scenariusz: nauka/scenariusze/mietus.md.
// Światy: zamarznięte jezioro nocą (sc. 1–3, 6–10, 12), jesień (sc. 4), lato (sc. 5), jesienna noc na pomoście (sc. 11).
import { THREE, NOINK, POSTACIE, scene, add, kam, postaw, wedkarz3d, mietus3d, karas3d, plotka3d, uruchom, TEREN, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, JESIEN, LATO, NOC, ksiezyc, zylka, pomost,
  babelki, mul, promienie, snieg, ustawObszar, ustawSufit, przekrojLodu, przekrojGl, kamien, drobiazgiDna } from './silnik.js';
import { ZIMOWE_JEZIORO, ZIMA_LOD, LOD_D } from './swiat_lod.js';
import { zegar, herm, chmura, naRybie, podpis, goscie, V3, zr, I, R, ryba2, SYL } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [7.6, 11.2, 11.8, 12.4, 12.4, 11.8, 13.3, 13.0, 10.3, 13.0, 12.7, 11.5];
const DP = [7.6, 11.2, 11.8, 12.4, 12.4, 11.8, 13.3, 13.0, 10.3, 13.0, 12.7, 11.5];
const KOTW = null;
const { S0, T } = zegar(D, DP, KOTW);
let KL = null; const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;
const M = (w = .22) => mietus3d(w);
const drobiazgi = (x, z, ziarno, promien = 2.4) => drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien, ziarno });

// =====================================================================================================
// ZIMA, NOC: płycizna pod lodem (ok. 1,5 m), granatowa woda
// =====================================================================================================
const PORA = { ...ZIMA_LOD, niebo: ['#0d1430', '#22315f', '#4a5f92'], mgla: '#3a4c7c', hemiG: '#a9bdf0', hemiD: '#4a5674', hemiI: 1.0, slonceI: .9, slonceK: '#cfdcff', wodaC: '#4b7ea6', wodaG: '#1d4468', wodaK: .085, przyciemnij: { jasnosc: .93, kolor: '#aebdf0' } };
const Q = () => { const x = -20.2, z = -2.2; return [x, TEREN(x, z), z]; };
function kluczeZima() { const [x, b, z] = Q(), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]], W = b + .85;
  return [
    K(T(1, 0), -.1, -.12, 2.3, 0, -.75), K(T(1, 2.4), 0, b + .85, 1.95, 0, b + .5), K(T(1, 7.2), .12, b + .8, 1.8, 0, b + .5), K(T(2, 1.4), 0, b + .7, 1.7, 0, b + .44), K(T(2, 5.4), .1, b + .62, 1.35, .1, b + .4),
    K(T(2, 8.0), .1, b + .7, 1.6, .04, b + .42), K(T(3, 1.4), 0, W, 2.1, 0, b + .12), K(T(3, 11.8), .1, W, 2.05, 0, b + .12),
    K(T(6, 0), -.1, W, 2.1, 0, b + .12), K(T(6, 11.8), .08, W, 2.05, 0, b + .12), K(T(7, 1), 0, W, 2.1, 0, b + .12), K(T(7, 13.3), .1, W, 2.05, 0, b + .12),
    K(T(8, 1), 0, W, 2.1, 0, b + .12), K(T(8, 13), -.08, W, 2.05, 0, b + .12), K(T(9, 1.4), 0, b + .85, 1.95, 0, b + .42), K(T(9, 10), .12, b + .8, 1.8, 0, b + .42), K(T(10, 1.4), 0, W, 2.1, 0, b + .12), K(T(10, 13), .08, W, 2.05, 0, b + .12),
    K(T(12, 0), -.1, b + .75, 1.75, 0, b + .46), K(T(12, 11.5), .12, b + .75, 1.75, .02, b + .46)];
}
// kula tarłowa: miętusy krążą w kłębie, każdy po własnym pochylonym kole, cały kłąb powoli toczy się nad dnem
function KULA(q, N, { y = .5, z = 0, w = .118, od = -99, doT = 1e9, skad = 0 } = {}) { const F = [];
  const srodek = g => { const u = g - S0[0]; return [q[0] + .07 * Math.sin(.31 * u), q[1] + y + .02 * Math.sin(.7 * u), q[2] + z]; };
  for (let i = 0; i < N; i++) { const f = i * 2.399, r = .1 + .15 * (((i * 7) % N) / N), v = .17 + .035 * (i % 4), zn = i % 5 === 3 ? -1 : 1, nach = .35 + .5 * ((i * 3) % 5) / 4, kn = i * 1.1, h = .2 * (((i * 5) % N) / (N - 1) - .5);
    const poz = g => { const c = srodek(g), a = f + zn * v / r * .62 * (g - S0[0]) + .25 * Math.sin(.5 * g + f), roz = skad ? 1 + skad * (1 - sm((g - od - .25 * (i % 5)) / 2.6)) : 1, uc = 1 + 6 * sm((g - doT - .12 * i) / 3);
      return [c[0] + r * 1.15 * roz * uc * Math.cos(a), Math.max(q[1] + .13, c[1] + h + r * nach * .95 * Math.sin(a + kn)), c[2] + r * .95 * roz * uc * Math.sin(a)]; };
    const m = postaw(M(w * (.86 + .3 * ((i * 4) % 7) / 6)), ...poz(S0[0])); m.userData.bezKolizji = true;
    m.userData.ruch = g => { const p = poz(g), a = poz(g - .12), c = poz(g + .12); return { x: p[0], y: p[1], z: p[2], patrzNa: [p[0] + 60 * (c[0] - a[0]), p[2] + 60 * (c[2] - a[2])] }; }; F.push(m); }
  return F; }
function ZIMOWY(n) {
  ZIMOWE_JEZIORO(PORA); ujecie(S0[n - 1]); KL = kluczeZima(); kamera(n); ustawSufit(LOD_D);
  const [x, b, z] = Q(); ustawObszar(x, z); mul(120); snieg();
  anim.push(g => przekrojLodu(g < T(1, 1.2) ? { x, z, kier: 0, gl: przekrojGl(g, -2, -1, T(1, .7), T(1, 1.2)) } : null));
  drobiazgi(x, z, 17); kamien(x + 1.5, z - 1.3, .4); kamien(x - 1.7, z - 1.1, .3); kamien(x - .9, z - 1.5, .24);
  const G = goscie(n, S0, [x, b, z]), mt = (od, doT, o) => G(() => M(o?.w), od, doT, { x: 0, y: .46, z: .1, dryf: .01, ...o });
  if (n === 1) KULA([x, b, z], 15, { doT: T(1, 7.0) });
  if (n === 1 || n === 2 || n === 3) { const m = mt(T(2, .9), T(3, .2), { x: -.02, y: .44, z: .1, w: .185, dryf: .004 }); if (n === 2) podpis(m, 'jeden wąs', -330, 118, 5.3, 8.4, -.045, -.055); }
  if (n === 3) mt(T(3, 1.6), T(3, 40), { y: .5 });
  if (n === 6) { mt(T(6, .6), T(6, 40), { y: .47, kier: -1 }); }
  if (n === 7) { mt(T(7, .8), T(7, 40), { y: .5 }); }
  if (n === 8) { mt(T(8, .6), T(8, 40), { x: -.24, y: .4, z: .15, w: .18 }); mt(T(8, 2.8), T(8, 40), { x: .5, y: .36, z: -1.0, w: .18, kier: -1, f: 2 }); }
  if (n === 9) { KULA([x, b, z], 16, { y: .46, od: T(9, 0), skad: 1.6 }); ikra(T(9, 6.8), [x, b + .46, z]); }
  if (n === 10) mt(T(10, .4), T(10, 40), { y: .48, kier: -1 });
  if (n === 12) { // miętus w ciemności, przed nim uciekająca płotka: ruch wody, który czuje bokiem
    const m = mt(S0[11] - 4, T(12, 40), { x: -.24, y: .42, z: .1, w: .19, stoi: true, dryf: .008 }), pl = G(() => plotka3d(.12), T(12, 1.6), T(12, 40), { x: .24, y: .72, z: 0, dryf: .012, f: 1 }); void pl; linia(m, T(12, 4.7), T(12, 9.6)); }
}
// ikra: drobne ziarna opadające z kuli na dno
function ikra(od, [x, y, z]) { const b = TEREN(x, z); chmura(220, (g, i, l) => { const t = g - od - 2.6 * l[3]; if (t < 0) return null; const a = 6.28 * l[0], r = .1 + .32 * l[1], yy = y - .12 - .13 * t; return [x + r * Math.cos(a) + .03 * Math.sin(t + i), Math.max(b + .02, yy), z + .15 + r * .7 * Math.sin(a), Math.min(1, t * 3)]; }, { kolor: '#ffd98a', r: .0075, op: 1 }); }
// świecące punkty wzdłuż boku (zapowiedź: linia boczna)
function linia(r, od, doT) { const P = Array.from({ length: 13 }, (_, i) => naRybie(r, -.24 - .055 * i, .012 - .012 * Math.sin(i / 12 * 3), .1 - .0055 * i)); chmura(13, (g, i) => { const on = sm((g - od - .06 * i) / .4) * (1 - sm((g - doT) / .6)); if (on <= 0) return null; const p = P[i].position; return [p.x, p.y, p.z + .02, on * (.8 + .5 * Math.max(0, Math.sin(4 * g - .7 * i)))]; }, { kolor: '#7df0ff', r: .009, op: 1 }); }

// =====================================================================================================
// JESIEŃ (sc. 4), LATO (sc. 5), JESIENNA NOC (sc. 11)
// =====================================================================================================
function JESIENNY(n) {
  nowaScena({ ...JESIEN, wodaC: '#7fc0b2', wodaG: '#3f7f78', wodaK: .07, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = -20.2, z = 1.4, b = TEREN(x, z);
  KL = [[T(4, 0), [x - .1, b + .9, z + 2.4], [x, b + .4, z]], [T(4, 1.8), [x, b + .85, z + 2.15], [x, b + .12, z]], [T(4, 12.4), [x + .1, b + .85, z + 2.05], [x + .02, b + .12, z]]];
  kamera(n); ustawObszar(x, z); babelki(8); mul(110); promienie(4, .2); drobiazgi(x, z, 9); kamien(x - 1.5, z - 1.2, .4);
  const G = goscie(n, S0, [x, b, z]); G(() => M(.22), T(4, .3), T(4, 40), { x: -.02, y: .47, z: .1, dryf: .012 }); G(() => plotka3d(.1), T(4, 1.6), T(4, 2.6), { x: .5, y: .75, z: -.5, f: 2 });
}
function LETNI(n) {
  nowaScena({ ...LATO, wodaC: '#7fd0c8', wodaG: '#3f9a96', wodaK: .06, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = -23.0, z = -1.6, b = TEREN(x, z);
  KL = [[T(5, 0), [x - .1, b + 1.0, z + 2.5], [x, b + .4, z]], [T(5, 1.8), [x, b + .75, z + 2.0], [x, b - .13, z]], [T(5, 12.4), [x + .1, b + .75, z + 1.95], [x, b - .13, z]]];
  kamera(n); ustawObszar(x, z); babelki(12); mul(90); promienie(5, .25); drobiazgi(x, z, 12); kamien(x - .62, z - .2, .5); kamien(x + .7, z - .35, .42); kamien(x + .05, z - .55, .5);
  const G = goscie(n, S0, [x, b, z]); G(() => M(.22), S0[4] - 4, T(5, 40), { x: .02, y: .24, z: .12, stoi: true, dryf: 0 });
}
const PM = [-20, 11.4], PMY = .65;
function POMOST(n) {
  nowaScena({ ...JESIEN, ...NOC, trawa: '#5c6242', niebo: ['#101a40', '#27386e', '#5a6aa0'], wodaC: '#3f6f96', wodaG: '#1a3c5e', wodaK: .075, hemiI: .95, slonceI: 1.0, przyciemnij: { jasnosc: .95, kolor: '#a3b3ec' }, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  ksiezyc(-46, 34, 90, 4.5); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, b = TEREN(px, pz - 2.6);
  KL = [[T(11, 0), [px - .7, .5, pz - 5.6], [px + .05, .62, pz - .3]], [T(11, 5.2), [px - .62, .42, pz - 5.4], [px + .02, .5, pz - .5]], [T(11, 7.4), [px - .4, b + .78, pz - 4.6], [px, b - .1, pz - 2.45]], [T(11, 12.7), [px - .3, b + .76, pz - 4.5], [px + .02, b - .1, pz - 2.45]]];
  kamera(n); ustawObszar(px, pz - 2.5); mul(110); drobiazgi(px, pz - 2.6, 21);
  const st = { mina: 'zadowolony', ulozP: 'gora', ulozL: 'gw', chwytL: .9, chwytP: .95, wzdluzP: true, chwytWedki: [-.04, .57, .16], kierWedki: [-.1, .3, 1], glowaX: .08 };
  const w = postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + .2, PMY, pz + .45);
  // zestaw gruntowy: ołów na dnie, krótki przypon i rosówka (dżdżownica) leżąca na dnie
  const PB = [px + .36, TEREN(px + .36, pz - 2.5) + .02, pz - 2.5]; zylka(w, () => PB, false, null, { kulka: .017, kolKulki: '#5a5f68' });
  const kr = new THREE.CatmullRomCurve3([[-.05, .012, .03], [-.085, .014, .05], [-.11, .03, .035], [-.14, .014, .05], [-.165, .012, .03], [-.19, .02, .045]].map(q => V3(...q))), rob = new THREE.Group();
  const jed = k => { const c = new THREE.Color(k).getHex(THREE.SRGBColorSpace), q = new THREE.DataTexture(new Uint8Array([c >> 16, (c >> 8) & 255, c & 255, 255]), 1, 1); q.colorSpace = THREE.SRGBColorSpace; q.needsUpdate = true; return q; }, mr = new THREE.MeshBasicMaterial({ map: jed('#f08a86') }), cz = new THREE.Mesh(new THREE.TubeGeometry(kr, 40, .0085, 8, false), mr), ob = new THREE.Mesh(new THREE.TubeGeometry(kr, 40, .0115, 8, false), new THREE.MeshBasicMaterial({ map: jed('#241726'), side: THREE.BackSide })); rob.add(ob, cz); rob.traverse(o => o.layers.set(POSTACIE)); rob.position.set(...PB); scene.add(rob);
  anim.push(g => { rob.scale.y = 1 + .35 * Math.sin(2.1 * g); });
  const G = goscie(n, S0, [px, b, pz - 2.5]); G(() => M(.19), T(11, 8.2), T(11, 40), { x: -.1, y: .14, z: .06, dryf: .004, dal: 2.2 });
}

// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const MI = { kol: '#a08036', pl: '#7a5e2a', oko: [91, -2.4] };
const mi2 = (x, y, s, o = {}) => ryba2('mietus', x, y, s, { ...MI, ...o, wn: `<path d="M97 3 l-1.6 5" fill="none" stroke="#241726" stroke-width=".9"/><path d="M12 -2 l5 -1 M24 -3 l6 1 M37 -4 l5 1 M48 -4.6 l7 1 M61 -5 l6 1 M31 0 l5 -1 M55 -1.6 l6 1" stroke="#5c4417" stroke-width="1.8" fill="none"/>${o.wn || ''}<path d="M79 2.4 Q70 .4 68.4 5 Q71 8.6 79 5.2Z" fill="#8a6c36" stroke="#241726" stroke-width=".7"/><path d="M80.5 -5.6 Q78.6 0 81 5" fill="none" stroke="#241726" stroke-width=".7"/>` });
// sc. 3: jezioro z góry, teren jednego miętusa rośnie zimą
const JEZ = 'M96 214 C60 120 150 40 286 58 C360 66 400 26 494 40 C640 58 742 120 722 214 C704 306 600 342 480 322 C400 310 350 352 246 334 C160 320 118 282 96 214Z';
const T3 = () => RAMKA(`<path d="${JEZ}" fill="#8fc7e6" stroke="#241726" stroke-width="6"/><path id="lod3" d="${JEZ}" fill="#f2f8fc" opacity="0"/><ellipse id="teren3" cx="410" cy="190" rx="70" ry="34" fill="#ffd400" opacity=".75" stroke="#241726" stroke-width="5" stroke-dasharray="4 13"/><path id="slad3" fill="none" stroke="#b3192b" stroke-width="5" stroke-dasharray="2 11"/><g id="ryb3"></g>
  <text id="mies3" x="405" y="402" text-anchor="middle" fill="#241726" style="font-size:44px"></text>`, 420);
const TOR3 = (g, k) => { const a = 1.5 * g; return [410 + 235 * k * Math.sin(a), 190 + 98 * k * Math.sin(1.62 * a + .6)]; };
function animT3() { anim.push(g => { const e = document.getElementById('teren3'); if (!e) return; const K = q => .34 + .66 * sm((q - T(3, 5.6)) / 3.6) - .78 * sm((q - T(3, 10.1)) / 1.0), k = K(g); e.setAttribute('rx', (265 * k).toFixed(1)); e.setAttribute('ry', (118 * k).toFixed(1));
  document.getElementById('lod3').setAttribute('opacity', (.62 * sm((g - T(3, 5.0)) / .8) * (1 - sm((g - T(3, 10.0)) / .8))).toFixed(3));
  let o = ''; for (let i = 0; i <= 40; i++) { const p = TOR3(g - .07 * (40 - i), K(g)); o += `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`; } document.getElementById('slad3').setAttribute('d', o);
  const p = TOR3(g, k), q = TOR3(g + .05, k), L = q[0] < p[0]; document.getElementById('ryb3').innerHTML = mi2(p[0] - (L ? -50 : 50), p[1], 1, { lustro: L });
  document.getElementById('mies3').textContent = g < T(3, 5.0) ? 'teren jednej ryby' : g < T(3, 7.4) ? 'lód: teren rośnie' : g < T(3, 10.1) ? 'połowa marca: największy' : 'kwiecień: najmniejszy'; }); }
// sc. 4: żołądek pusty w ciepłej wodzie, pełny w zimnej
const ZOL = (k, id) => `<clipPath id="${id}"><path d="M50 1 Q60 -3 70 0 Q74 4 68 6 Q58 8 50 5.6 Q47 3 50 1Z"/></clipPath><path d="M50 1 Q60 -3 70 0 Q74 4 68 6 Q58 8 50 5.6 Q47 3 50 1Z" fill="#fff0e6"/><g clip-path="url(#${id})"><rect id="${id}r" x="46" y="7" width="28" height="12" fill="${k}"/></g><path d="M50 1 Q60 -3 70 0 Q74 4 68 6 Q58 8 50 5.6 Q47 3 50 1Z" fill="none" stroke="#241726" stroke-width=".9"/>`;
const T4 = () => RAMKA(`<rect x="0" y="0" width="810" height="190" fill="#fde3cf"/><rect x="0" y="190" width="810" height="190" fill="#d3e9fa"/><g data-od="6.0">${mi2(110, 120, 5, { wn: ZOL('#c4572a', 'z4a') })}<text x="30" y="46" fill="#b3192b">ciepła woda</text></g><g data-od="7.1"><text x="780" y="46" text-anchor="end" fill="#241726">coraz pustszy żołądek</text></g>
  <g data-od="8.5">${mi2(110, 312, 5, { wn: ZOL('#c4572a', 'z4b') })}<text x="780" y="238" text-anchor="end" fill="#1b6e3c">najpełniejszy żołądek</text></g><g data-od="9.6"><text x="30" y="238" fill="#1d4f86">październik, 4,6 °C</text></g>`, 380);
function animT4() { anim.push(g => { const a = document.getElementById('z4ar'), b = document.getElementById('z4br'); if (!a) return; a.setAttribute('y', (-1.5 + 6 * sm((g - T(4, 6.6)) / 1.4)).toFixed(2)); b.setAttribute('y', (7 - 10 * sm((g - T(4, 8.9)) / 1.4)).toFixed(2)); }); }
// sc. 5: wątroba – zapas maleje latem, odbudowuje się, gdy woda stygnie
const WAT = 'M58 .5 Q68 -2.6 77 0 Q80 3 74 5.4 Q64 7 57 4.6 Q54.6 2.6 58 .5Z';
const T5 = () => RAMKA(`${mi2(110, 106, 5, { wn: `<clipPath id="w5"><path d="${WAT}"/></clipPath><path d="${WAT}" fill="#fff4e0"/><g clip-path="url(#w5)"><rect id="wat5" x="52" y="-3" width="32" height="12" fill="#e88a1a"/></g><path d="${WAT}" fill="none" stroke="#241726" stroke-width=".9"/>` })}<g data-od="5.3"><path d="M452 118 L452 186" stroke="#241726" stroke-width="5"/><text x="452" y="222" text-anchor="middle" fill="#b35a00">wątroba = magazyn energii</text></g>
  <g data-od="1.7">${['lipiec', 'sierpień', 'jesień'].map((t, i) => `<text x="${165 + 240 * i}" y="362" text-anchor="middle" fill="${i < 2 ? '#b3192b' : '#1d4f86'}">${t}</text>`).join('')}<path d="M60 312 H750" stroke="#241726" stroke-width="6"/></g><path id="lin5" fill="none" stroke="#e88a1a" stroke-width="12"/><circle id="kro5" r="13" fill="#e88a1a" stroke="#241726" stroke-width="5"/>`, 380);
function animT5() { const f = u => u < .62 ? 1 - .72 * sm(u / .62) : .28 + .66 * sm((u - .62) / .38); anim.push(g => { const e = document.getElementById('lin5'); if (!e) return; const u = .62 * sm((g - T(5, 3.4)) / 3.0) + .38 * sm((g - T(5, 7.2)) / 1.8); let o = ''; for (let i = 0; i <= 40; i++) { const q = u * i / 40; o += `${i ? 'L' : 'M'}${(70 + 670 * q).toFixed(1)} ${(302 - 58 * f(q)).toFixed(1)}`; }
  e.setAttribute('d', o); const c = document.getElementById('kro5'); c.setAttribute('cx', (70 + 670 * u).toFixed(1)); c.setAttribute('cy', (302 - 58 * f(u)).toFixed(1)); document.getElementById('wat5').setAttribute('y', (6.6 - 9.4 * f(u)).toFixed(2)); }); }
// sc. 6: skala temperatury, młody miętus wybiera 11–14 °C
const XT = t => 60 + t * 34.5;
const T6 = () => RAMKA(`<defs><linearGradient id="g6"><stop offset="0" stop-color="#2f7fd6"/><stop offset=".45" stop-color="#8fd0e8"/><stop offset=".7" stop-color="#ffd27a"/><stop offset="1" stop-color="#e2452a"/></linearGradient></defs><rect x="${XT(0)}" y="190" width="${34.5 * 20}" height="58" rx="16" fill="url(#g6)" stroke="#241726" stroke-width="6"/>${[0, 5, 10, 15, 20].map(t => `<path d="M${XT(t)} 248 v16" stroke="#241726" stroke-width="6"/><text x="${XT(t)}" y="304" text-anchor="middle" fill="#241726">${t}°</text>`).join('')}
  <g data-od="6.8"><rect x="${XT(11.4)}" y="178" width="${34.5 * 2.8}" height="82" rx="12" fill="none" stroke="#1b6e3c" stroke-width="10"/><text x="${XT(12.8)}" y="40" text-anchor="middle" fill="#1b6e3c" style="font-size:42px">11–14 °C</text></g><g id="ryb6"></g>`, 320);
function animT6() { anim.push(g => { const e = document.getElementById('ryb6'); if (!e) return; const q = g - T(6, 0), t = lerp(2.5, 17, sm((q - 1.0) / 2.6)) - 4.2 * sm((q - 4.8) / 2.0) + .12 * Math.sin(1.6 * q), L = q > 4.6; e.innerHTML = `<g transform="translate(0 ${(4 * Math.sin(2 * q)).toFixed(1)})">${mi2(XT(t) - (L ? -80 : 80), 118, 1.6, { lustro: L })}</g>`; }); }
// sc. 7: pięć naczyń z ikrą; wykluwają się larwy (schemat proporcji: „najwięcej” / „dużo mniej”)
const ST7 = [2, 4, 6, 8, 10], OK7 = [2, 8, 8, 2, 1], OD7 = [9.0, 4.4, 4.9, 6.2, 6.6];
const T7 = () => RAMKA(`${ST7.map((t, i) => { const x = 85 + 160 * i, d = OK7[i] > 5; return `<g data-od="${i ? 2.6 : 2.6}"><circle cx="${x}" cy="120" r="70" fill="#e9f6fb" stroke="#241726" stroke-width="6"/><g id="n7${i}"></g><text x="${x}" y="240" text-anchor="middle" fill="#241726" style="font-size:44px">${t} °C</text></g><g data-od="${OD7[i]}"><path d="${d ? `M${x - 22} 276 l16 18 l30 -36` : `M${x - 16} 262 l32 32 M${x + 16} 262 l-32 32`}" fill="none" stroke="${d ? '#1b6e3c' : '#b3192b'}" stroke-width="11"/></g>`; }).join('')}`, 316);
function animT7() { const P = [[-34, -22], [0, -34], [34, -20], [-40, 14], [-10, -2], [22, 6], [-16, 34], [14, 38], [42, 22], [-4, 16]]; anim.push(g => ST7.forEach((_, i) => { const e = document.getElementById('n7' + i); if (!e) return; const x = 85 + 160 * i; let o = '';
  P.forEach(([dx, dy], j) => { const wyl = (j * 7) % 10 < OK7[i], k = sm((g - T(7, 3.2) - .09 * j) / .7), kx = x + dx, ky = 120 + dy; if (wyl && k > 0) { const f = Math.sin(7 * g + j * 2), s = k; o += `<circle cx="${kx}" cy="${ky}" r="${(9 * (1 - k)).toFixed(1)}" fill="#ffb84a"/><path d="M${kx - 14 * s} ${(ky + 4 * f * s).toFixed(1)} Q${kx - 4 * s} ${(ky - 5 * f * s).toFixed(1)} ${kx + 9 * s} ${ky}" fill="none" stroke="#241726" stroke-width="${(6 * s).toFixed(1)}"/><circle cx="${kx + 10 * s}" cy="${ky}" r="${(6 * s).toFixed(1)}" fill="#241726"/>`; }
    else o += `<circle cx="${kx}" cy="${ky}" r="9" fill="${wyl || k < .5 ? '#ffb84a' : '#e8e4dc'}" stroke="#241726" stroke-width="3"/>`; }); e.innerHTML = o; })); }
// sc. 8: pęcherz pławny i mięśnie bębniące; stuknięcia i brzęczenie (schemat)
const PECH = 'M40 -3.4 Q56 -7 70 -3.6 Q74 -1.4 69 .6 Q56 2.6 41 .4 Q36.6 -1.4 40 -3.4Z';
const T8 = () => RAMKA(`<g id="r8">${mi2(110, 104, 5.4, { wn: `<g data-od="4.4"><path id="p8" d="${PECH}" fill="#f4f7fa" stroke="#241726" stroke-width=".9"/></g><g data-od="5.2"><path id="m8" d="M46 -5 Q56 -7.4 66 -5 L64 -2.6 Q56 -4.4 48 -2.8Z" fill="#d6432f" stroke="#241726" stroke-width=".7"/></g>` })}</g>
  <g data-od="4.4" data-do="7.0"><text x="150" y="216" text-anchor="middle" fill="#1d4f86">pęcherz pławny</text><path d="M210 180 L352 110" stroke="#1d4f86" stroke-width="5"/></g><g data-od="5.2" data-do="7.0"><text x="560" y="216" text-anchor="middle" fill="#b3192b">mięśnie, które bębnią</text><path d="M500 180 L436 88" stroke="#b3192b" stroke-width="5"/></g>
  <g data-od="7.4"><text x="205" y="216" text-anchor="middle" fill="#241726">wolne stuknięcia</text></g><g data-od="8.6"><text x="605" y="216" text-anchor="middle" fill="#241726">szybkie brzęczenie</text></g><path data-od="7.4" d="M405 190 V330" stroke="#241726" stroke-width="4" stroke-dasharray="4 12"/><path id="fala8" fill="none" stroke="#2f6fd0" stroke-width="5"/>`, 350);
function animT8() { const amp = x => x < 390 ? [70, 165, 260, 350].reduce((s, c) => s + Math.exp(-(((x - c) / 11) ** 2)), 0) : x > 430 ? .62 * (.55 + .45 * Math.sin(x * .33)) * Math.min(1, (x - 430) / 30, (780 - x) / 40) : 0;
  anim.push(g => { const e = document.getElementById('fala8'); if (!e) return; const kon = g < T(8, 8.4) ? 30 + 365 * sm((g - T(8, 7.4)) / 1.0) : 395 + 385 * sm((g - T(8, 8.5)) / 1.1); let o = 'M30 284'; if (g > T(8, 7.3)) for (let x = 30; x <= kon; x += 2.5) o += `L${x} ${(284 + 44 * amp(x) * Math.sin(x * 1.25)).toFixed(1)}`; e.setAttribute('d', o);
    const p = document.getElementById('m8'), w = sm((g - T(8, 5.4)) / .3) * .5 * Math.abs(Math.sin(12 * g)); if (p) p.setAttribute('transform', `translate(0 ${(w).toFixed(2)})`); }); }
// sc. 10: kalendarz – okres ochronny XII–II
const MC = ['X', 'XI', 'XII', 'I', 'II', 'III', 'IV'];
const T10 = () => RAMKA(`${MC.map((m, i) => { const x = 28 + 108 * i, o = i >= 2 && i <= 4; return `<rect x="${x}" y="24" width="98" height="98" rx="14" fill="#fff" stroke="#241726" stroke-width="6"/>${o ? `<rect data-od="${2.6 + .5 * (i - 2)}" x="${x}" y="24" width="98" height="98" rx="14" fill="#e0263b" stroke="#241726" stroke-width="6"/>` : ''}<text x="${x + 49}" y="90" text-anchor="middle" fill="#241726" style="font-size:46px">${m}</text>${o ? `<text data-od="${2.6 + .5 * (i - 2)}" x="${x + 49}" y="90" text-anchor="middle" fill="#fff" style="font-size:46px">${m}</text>` : ''}`; }).join('')}<g data-od="4.4"><path d="M250 142 V156 H556 V142" fill="none" stroke="#b3192b" stroke-width="7"/><text x="403" y="206" text-anchor="middle" fill="#b3192b">okres ochronny: 1.12 – koniec lutego</text></g>`, 226);
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;

const UJECIE = n => n === 4 ? JESIENNY(n) : n === 5 ? LETNI(n) : n === 11 ? POMOST(n) : ZIMOWY(n);
const SC = {
  1: () => { UJECIE(1); return `<h1 style="top:250px" data-od=".05" data-do="7.4">Gody<br><span>pod lodem</span></h1>
      <div class="kafle2" style="top:1180px"><div class="sred" data-od="3.7"><span>W jednej kuli</span><b>nawet 20 ryb</b><small>po ciemku, na dnie</small></div></div>
      ${zr('FishBase: Lota lota · Wikipedia (en): Burbot')}`; },
  2: () => { UJECIE(2); return `<h1 style="top:250px" data-od=".1" data-do="7.6">Miętus<br><span>krewny dorsza</span></h1><h1 style="top:250px" data-od="7.8">Co robi<br><span>zimą?</span></h1>
      <div class="kafle2" style="top:1180px"><div class="ok" data-od="1.8" data-do="10.9"><span>Jedyny taki</span><b>w słodkiej wodzie</b><small>z rzędu dorszokształtnych</small></div></div>
      ${zr('Wikipedia (en): Burbot')}`; },
  3: () => { UJECIE(3); animT3(); return `<h1 style="top:250px" data-od=".1">Rusza<br><span>w drogę</span></h1>${tab('32 miętusy z nadajnikami', 850, 1.6, T3())}
      ${zr('Robinson i in. 2023, N. Am. J. Fish. Manage. 44: 492 (Minnesota); mapa: schemat')}`; },
  4: () => { UJECIE(4); animT4(); return `<h1 style="top:250px" data-od=".1">Zimna woda<br><span>pełny żołądek</span></h1>${tab('Dolna Odra, prawie 1700 ryb', 850, 5.85, T4())}
      ${zr('Nagel i in. 2011, J. Appl. Ichthyol. 27: 1236 (dolna Odra, V–X 2003)')}`; },
  5: () => { UJECIE(5); animT5(); return `<h1 style="top:250px" data-od=".1" data-do="6.7">Latem<br><span>zaciska pasa</span></h1><h1 style="top:250px" data-od="6.9">Jesienią<br><span>odrabia</span></h1>${tab('Zapas w wątrobie', 850, 1.5, T5())}<div class="chip" style="top:1330px;left:0;right:0;width:max-content;margin:0 auto;font-size:32px" data-od="9.4">dla niego najtrudniejsze jest lato</div>
      ${zr('Nagel i in. 2011, J. Appl. Ichthyol. 27: 1236; wykres: schemat')}`; },
  6: () => { UJECIE(6); animT6(); return `<h1 style="top:250px" data-od=".1">Kocha<br><span>lodowatą?</span></h1>${tab('Co wybiera młody miętus', 880, .8, T6())}<div class="chip" style="top:1310px;left:0;right:0;width:max-content;margin:0 auto;font-size:36px" data-od="8.7">zimno mniej mu przeszkadza</div>
      ${zr('Hofmann i Fischer 2002, Trans. Am. Fish. Soc. 131: 1164')}`; },
  7: () => { UJECIE(7); animT7(); return `<h1 style="top:250px" data-od=".1">Ikra woli<br><span>chłód</span></h1>${tab('Gdzie najwięcej larw', 880, 2.4, T7())}<div class="chip" style="top:1310px;left:0;right:0;width:max-content;margin:0 auto" data-od="10.2">zima w sam raz na gody</div>
      ${zr('Journal of Fish Biology 2026, doi 10.1111/jfb.70508; rysunek: schemat')}`; },
  8: () => { UJECIE(8); animT8(); return `<h1 style="top:250px" data-od=".1" data-do="9.4">Bębni<br><span>pod lodem</span></h1><h1 style="top:250px" data-od="9.6">Po co?<br><span>nie wiadomo</span></h1>${tab('Głos miętusa', 850, 3.4, T8())}
      ${zr('Cott i in. 2014, J. Great Lakes Res. · Grabowski i in. 2019, Freshwater Biology; fala: schemat')}`; },
  9: () => { UJECIE(9); return `<h1 style="top:250px" data-od=".1">Kula<br><span>na dnie</span></h1><div class="kafle2" style="top:1160px"><div class="sred" data-od="2.9"><span>Nawet</span><b>20 ryb</b><small>w jednej kuli</small></div><div class="ok" data-od="7.4"><span>Ponad</span><b>3 mln</b><small>ziaren ikry od samicy</small></div></div>
      ${zr('FishBase: Lota lota · Wikipedia (en): Burbot')}`; },
  10: () => { UJECIE(10); return `<h1 style="top:250px" data-od=".1">Daj mu<br><span>spokój</span></h1>${tab('Miętus: kiedy nie wolno', 860, 2.2, T10())}
      <div class="kafle2" style="top:1190px"><div class="sred" data-od="8.4"><span>Wymiar</span><b>25 cm</b><small>w większości wód</small></div><div class="ok" data-od="5.9"><span>Dolna Odra</span><b><i id="w10" style="font-style:normal">30 cm</i></b><small>bez okresu ochronnego</small></div></div>
      ${zr('Rozporządzenie MRiRW, Dz.U. 2023 poz. 1373')}`; },
  11: () => { UJECIE(11); return `<h1 style="top:1090px;left:340px" data-od=".1" data-do="1.6">Kiedy<br><span>go szukać?</span></h1><div class="lista" style="top:1050px">${R('termometr', 'Późna jesień', 'zanim zacznie się okres ochronny', 1.8)}${R('dziennik', 'Po zmroku', 'miętus poluje nocą', 7.2)}${R('przyneta', 'Przynęta na dnie', 'nie w toni', 8.4)}</div>
      ${zr('Nagel i in. 2011 · FishBase · Dz.U. 2023 poz. 1373; rady: wniosek z tych źródeł')}`; },
  12: () => { UJECIE(12); return `<h1 style="top:250px" data-od=".2">Skąd wie<br><span>gdzie kolacja?</span></h1>
      <div class="opis" style="top:1200px;max-width:740px" data-od="6.8">Następny odcinek · obserwuj<br><span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void THREE; void V3; void I; void SYL; void add;
uruchom({ sceny: SC, liczba: 12, tytul: 'RYBIA NAUKA <b>#08</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: n => ![4, 5, 6, 11, 12].includes(n), dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
  kadry: [[1, 1], [1, 5], [2, 4], [2, 7], [3, 4], [3, 9], [4, 7], [4, 11], [5, 3], [5, 11], [6, 8], [7, 9], [8, 6], [8, 9.5], [9, 5], [9, 9], [10, 9], [11, 3], [11, 10], [12, 8]] });
