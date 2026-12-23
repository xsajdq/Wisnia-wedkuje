// FILM „Rybia Nauka #15 – termometr godów”
// Lektor i źródła: data/nauka/tarlo.json, scenariusz: nauka/scenariusze/tarlo.md.
// Światy: pomost pół na pół (sc. 1, 10), zimowe jezioro (sc. 2), pod wodą wiosną i latem (pozostałe).
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, toon, otoczka, mietus3d, POSTACIE, rdestnice, trzciny, ustawSufit, snieg, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';
import { ZIMOWE_JEZIORO, ZIMA_LOD, LOD_D } from './swiat_lod.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [7.0, 7.5, 9.4, 6.9, 6.3, 9.4, 7.2, 9.7, 8.7, 11.3, 8.5];
const DP = [7.0, 7.5, 9.4, 6.9, 6.3, 9.4, 7.2, 9.7, 8.7, 11.3, 8.5];
const KOTW = null;
const { S0, T } = zegar(D, DP, KOTW);
let KL = null; const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
const ploc = w => ryba3d('ploc', w), SA = w => sandacz(w, { mina: 'spokojny' }), SZ = w => szczupak(w, { mina: 'spokojny' }), OK = w => okon3d(w, { mina: 'spokojny' });
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;
const drobiazgi = (x, z, ziarno, promien = 2.4) => drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien, ziarno });
const prosto = r => { const f = r.userData.ruch; r.userData.ruch = g => { const p = f(g); return { ...p, patrzNa: [p.x + 20, p.z] }; }; return r; };
const DZIEN = { ...LATO, wodaC: '#86d2c4', wodaG: '#43998f', wodaK: .06 };
const ZMROK = { ...LATO, ...NOC, niebo: ['#28305c', '#8a5a78', '#f0a070'], trawa: '#4a5c3c', wodaC: '#4f86a0', wodaG: '#22486a', wodaK: .08, hemiG: '#c0c0f0', hemiD: '#5a5674', hemiI: 1.0, slonceI: .9, przyciemnij: { jasnosc: 1.25, kolor: '#c2c2ee' } };
const NOCNA = { ...LATO, ...NOC, niebo: ['#0f1840', '#26376e', '#56679e'], trawa: '#3f5c3c', wodaC: '#3f76a0', wodaG: '#183f60', wodaK: .08, hemiG: '#a9bdf0', hemiD: '#4a5674', hemiI: 1.0, slonceI: .9, przyciemnij: { jasnosc: 1.3, kolor: '#b9c6f0' } };
const KWIECIEN = { ...LATO, wodaC: '#7fc0c0', wodaG: '#3a8088', wodaK: .07 };
const QZ = [-20.2, -2.2], M = (w = .22) => mietus3d(w), KP = w => ryba3d('karp', w), LE = w => ryba3d('leszcz', w), LI = w => ryba3d('lin', w), SU = w => ryba3d('sum', w);
// kula tarłowa: miętusy krążą w kłębie, każdy po własnym pochylonym kole, cały kłąb powoli toczy się nad dnem
function KULA(q, N, { y = .5, z = 0, w = .118, od = -99, doT = 1e9, skad = 0 } = {}) { const F = [];
  const srodek = g => { const u = g - S0[0]; return [q[0] + .07 * Math.sin(.31 * u), q[1] + y + .02 * Math.sin(.7 * u), q[2] + z]; };
  for (let i = 0; i < N; i++) { const f = i * 2.399, r = .1 + .15 * (((i * 7) % N) / N), v = .17 + .035 * (i % 4), zn = i % 5 === 3 ? -1 : 1, nach = .35 + .5 * ((i * 3) % 5) / 4, kn = i * 1.1, h = .2 * (((i * 5) % N) / (N - 1) - .5);
    const poz = g => { const c = srodek(g), a = f + zn * v / r * .62 * (g - S0[0]) + .25 * Math.sin(.5 * g + f), roz = skad ? 1 + skad * (1 - sm((g - od - .25 * (i % 5)) / 2.6)) : 1, uc = 1 + 6 * sm((g - doT - .12 * i) / 3);
      return [c[0] + r * 1.15 * roz * uc * Math.cos(a), Math.max(q[1] + .13, c[1] + h + r * nach * .95 * Math.sin(a + kn)), c[2] + r * .95 * roz * uc * Math.sin(a)]; };
    const m = postaw(M(w * (.86 + .3 * ((i * 4) % 7) / 6)), ...poz(S0[0])); m.userData.bezKolizji = true;
    m.userData.ruch = g => { const p = poz(g), a = poz(g - .12), c = poz(g + .12); return { x: p[0], y: p[1], z: p[2], patrzNa: [p[0] + 60 * (c[0] - a[0]), p[2] + 60 * (c[2] - a[2])] }; }; F.push(m); }
  return F; }

// ---------- rekwizyty tarliska ----------
const rura = (P, r, mat, seg = 40) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p))), seg, r, 8), mat);
const doSceny = g => { g.traverse(o => o.layers?.set(POSTACIE)); scene.add(g); return g; };
// wstęga ikry okonia na zatopionej gałęzi
function WSTEGA(x, b, z) { const br = '#6b4a30', G = new THREE.Group();
  G.add(rura([[-.75, .16, -.1], [-.35, .34, 0], [.1, .46, .02], [.7, .62, -.06]], .022, toon(br)), rura([[-.1, .42, .01], [.05, .62, .03], [.12, .82, 0]], .013, toon(br)), rura([[.3, .5, 0], [.45, .4, .05], [.62, .33, .06]], .011, toon(br)), rura([[-.45, .3, 0], [-.5, .5, .04], [-.42, .66, .05]], .012, toon(br)));
  const W = []; for (let i = 0; i <= 60; i++) { const u = i / 60; W.push([-.42 + .95 * u, .315 + .27 * u - .07 - .05 * Math.cos(u * 32), .045 + .035 * Math.sin(u * 32)]); }
  const w = rura(W, .02, toon('#f6f3e4'), 260); G.add(w); otoczka(G, .006); G.position.set(x, b, z); doSceny(G); anim.push(g => { w.position.y = .006 * Math.sin(1.1 * g); w.position.z = .008 * Math.sin(.8 * g); }); }
// gniazdo: niecka z drobnych kamyków i korzonków, w środku ikra
function GNIAZDO(x, b, z, r = .3) { const G = new THREE.Group();
  for (let i = 0; i < 34; i++) { const a = i * 2.399, k = new THREE.Mesh(new THREE.IcosahedronGeometry(.028 + .016 * ((i * 7) % 5) / 4, 1), toon(['#8a8272', '#a39a84', '#6f6a60'][i % 3])); k.position.set((r + .03 * Math.sin(5 * a)) * Math.cos(a), .012 + .012 * (i % 2), .62 * (r + .03 * Math.sin(5 * a)) * Math.sin(a)); k.scale.y = .65; G.add(k); }
  for (let i = 0; i < 9; i++) { const a = i * .7 + .3; G.add(rura([[r * .95 * Math.cos(a), .02, .6 * r * Math.sin(a)], [r * .6 * Math.cos(a + .5), .03, .4 * r * Math.sin(a + .5)], [r * .25 * Math.cos(a + 1), .018, .2 * r * Math.sin(a + 1)]], .006, toon('#7a5a3a'), 12)); }
  otoczka(G, .004); G.position.set(x, TEREN(x, z), z); doSceny(G);
  chmura(130, (g, i, [p, q, s]) => { const a = 6.28 * p, k = r * .75 * Math.sqrt(q); return [x + k * Math.cos(a), TEREN(x, z) + .03 + .025 * s, z + .6 * k * Math.sin(a), 1]; }, { kolor: '#ffe08a', r: .0085, op: 1 }); }
// łodygi z przyklejoną ikrą
function LODYGI(x, b, z, L, ikry = true) { const E = [];
  L.forEach(([dx, dz, h], i) => { const P = [[0, 0, 0], [.03 * Math.sin(i), h * .35, 0], [.07 * Math.cos(2 * i), h * .7, .02], [.1 * Math.sin(i + 1), h, .03]], m = rura(P, .009, toon(i % 2 ? '#4f8a3a' : '#5f9a3e'), 24), G = new THREE.Group(); G.add(m); const cur = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p)));
    for (let k = 1; k < 8; k++) { const q = cur.getPoint(k / 8), s = k % 2 ? 1 : -1; G.add(rura([[q.x, q.y, q.z], [q.x + s * .05, q.y + .035, q.z + .01], [q.x + s * .1, q.y + .03, q.z + .02]], .006, toon('#6fae48'), 8)); }
    otoczka(G, .004); G.position.set(x + dx, TEREN(x + dx, z + dz) - .01, z + dz); doSceny(G); for (let k = 0; k < 26; k++) { const q = cur.getPoint(.15 + .75 * k / 26), a = k * 2.4; E.push([G.position.x + q.x + .013 * Math.cos(a), G.position.y + q.y, G.position.z + q.z + .013 * Math.sin(a)]); } });
  if (ikry) chmura(E.length, (g, i) => [...E[i], 1], { kolor: '#ffe9a0', r: .008, op: 1 }); }
// =====================================================================================================
const PM = [-20, 11.4], PMY = .65;
function POMOST(n) {
  nowaScena({ ...KWIECIEN, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[n - 1];
  KL = [[g0, [px - .5, .07, pz - 6.4], [px + .1, .12, pz]], [g0 + 15, [px - .2, .06, pz - 6.1], [px + .1, .1, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3); const G = goscie(n, S0, [px - .3, -.55, pz - 4.1]);
  if (n === 10) postaw(wedkarz3d(1.9, { kierunek: Math.PI, st: { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .15, kierWedki: [-.1, .5, 1], chwytWedki: [-.035, .59, .14] } }), px + .1, PMY, pz + .45);
  if (n === 1) { G(() => SZ(.17), g0 - 1.5, S0[1] + 9, { x: .12, y: .33, z: .5, dryf: .006 }); G(() => SZ(.1), g0 + .6, S0[1] + 9, { x: -.3, y: .12, z: .3, dryf: .01, f: 2 }); G(() => SZ(.1), g0 + 1.2, S0[1] + 9, { x: .45, y: .04, z: .2, dryf: .01, f: 4 }); }
}
function ZIMOWY(n) { ZIMOWE_JEZIORO({ ...ZIMA_LOD, wodaC: '#7fb6c8', wodaG: '#2f6a86', wodaK: .07 }); ujecie(S0[n - 1]); const x = QZ[0], z = QZ[1], b = TEREN(x, z);
  KL = [[S0[n - 1], [x - .06, b + .85, z + 2.15], [x, b + .36, z]], [S0[n], [x + .06, b + .85, z + 2.05], [x, b + .36, z]]]; kamera(n); ustawSufit(LOD_D); ustawObszar(x, z); mul(120); drobiazgi(x, z, 17); kamien(x + 1.5, z - 1.3, .4); kamien(x - 1.7, z - 1.1, .3);
  KULA([x, b, z], 13, { y: .58 }); }
// =====================================================================================================
function WODA(n) {
  nowaScena({ ...(n < 6 ? KWIECIEN : DZIEN), seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = -23.0, z = -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]];
  KL = [K(S0[n - 1], -.06, b + .85, 2.15, 0, b + .36), K(S0[n], .06, b + .85, 2.05, 0, b + .36)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .25); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const G = goscie(n, S0, [x, b, z]), stoi = (mk, o) => G(mk, S0[n - 1] - 4, S0[n] + 9, { x: 0, y: .6, z: .1, dryf: .004, stoi: true, ...o }), W = (mk, t, o) => G(mk, T(n, t), S0[n] + 9, { x: 0, y: .6, z: .1, dryf: .008, ...o });
  const GAJ = [[-.75, -.3, .8], [-.55, -.5, 1.0], [-.35, -.45, .7], [.5, -.45, .95], [.72, -.3, .75], [.32, -.6, 1.05], [0, -.7, .9]];
  if (n === 3) { LODYGI(x, b, z, GAJ, false); stoi(() => SZ(.11), { x: -.28, y: .5, z: -.12, f: 1 }); stoi(() => SZ(.105), { x: .3, y: .78, z: -.2, f: 4 }); W(() => SZ(.2), .4, { x: .02, y: .62, z: .16, dryf: .005 }); }
  if (n === 4) { WSTEGA(x, b + .05, z - .05); W(() => OK(.15), 0, { x: .2, y: .73, z: .14, f: 1 }); stoi(() => OK(.11), { x: -.32, y: .7, z: -.2, f: 3 }); }
  if (n === 5) { GNIAZDO(x - .02, b, z + .02, .34); W(() => SA(.2), .3, { x: 0, y: .33, z: .02, dryf: .004 }); }
  if (n === 6) { LODYGI(x, b, z, GAJ); [[-.2, .74, -.1, .155], [.16, .58, .05, .16]].forEach(([dx, y, dz, w], i) => W(() => LE(w), 1.4 + .3 * i, { x: dx, y, z: dz, f: 2 * i })); [[.3, .75, .1], [-.08, .45, .2], [-.3, .54, .12]].forEach(([dx, y, dz], i) => W(() => ploc(.09), 3.6 + .35 * i, { x: dx, y, z: dz, f: i * 1.7, dryf: .012 })); }
  if (n === 7) { LODYGI(x, b, z, [...GAJ, [-.95, -.2, .7], [.95, -.35, .9]]); W(() => KP(.22), 0, { x: -.05, y: .66, z: .1 }); W(() => KP(.17), .9, { x: .25, y: .45, z: -.18, f: 3 }); }
  if (n === 8) { LODYGI(x, b, z, GAJ, false); GNIAZDO(x + .1, b, z + .1, .3); G(() => LI(.17), T(8, .6), T(8, 5.5), { x: -.05, y: .4, z: .12 }); W(() => SU(.21), 5.2, { x: .05, y: .33, z: .05, dryf: .004 }); }
  if (n === 9) { [[LE, .15, -.2, .7], [ploc, .1, .2, .74], [LE, .13, .2, .56], [ploc, .095, -.14, .5]].forEach(([mk, w, dx, y], i) => stoi(() => mk(w), { x: dx, y, z: .09 * i - .25, f: 1.7 * i, dryf: .006 })); }
  if (n === 11) stoi(() => SZ(.24), { x: 0, y: .55, z: .1, f: 1 }), stoi(() => SZ(.1), { x: -.2, y: .84, z: -.25, f: 3 });
}
// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
// termometr 0–25 °C: słupek rośnie z a do c między t0 a t1; W = [[od, do, nazwa, wartość], …]; kropki = progi, które już były
const TX = c => 100 + 27 * c, PROGI = [[3, 3, '#6d7f8f'], [4, 9, '#5f9a3e'], [6, 12, '#c9a13a'], [7, 15.5, '#d0453a'], [8, 17.5, '#d98a1e'], [9, 20, '#7a5a9a']];
function TERM(n, a, c, t0, t1, W, top = 1010) { anim.push(g => { const v = a + (c - a) * sm((g - T(n, t0)) / (T(n, t1) - T(n, t0))); document.getElementById('slup')?.setAttribute('width', (TX(v) - 60).toFixed(1)); });
  return tab('Temperatura wody', top, W[0][0], RAMKA(`<rect width="810" height="270" fill="#fff8e6"/>${W.map(([od, d, k, w]) => `<g data-od="${od}"${d ? ` data-do="${d}"` : ''}>${Txt(40, 82, k, '#241726', 62)}${Txt(770, 82, w, '#c0301a', 62, 'end')}</g>`).join('')}
  <rect x="40" y="122" width="745" height="50" rx="25" fill="#fff" stroke="#241726" stroke-width="7"/><rect id="slup" x="60" y="136" width="${TX(a) - 60}" height="22" rx="8" fill="#e0402a"/><circle cx="58" cy="147" r="36" fill="#e0402a" stroke="#241726" stroke-width="7"/>
  ${[5, 10, 15, 20, 25].map(k => `<path d="M${TX(k)} 172v20" stroke="#241726" stroke-width="6"/>${Txt(TX(k), 240, k + '°', '#241726', 42, 'middle')}`).join('')}${PROGI.filter(p => p[0] <= n).map(([, k, kol]) => `<circle cx="${TX(k)}" cy="147" r="13" fill="${kol}" stroke="#241726" stroke-width="5"/>`).join('')}`, 270)); }
const T9 = () => RAMKA(`<rect width="810" height="330" fill="#fff8e6"/>${Txt(40, 62, 'Licheńskie (podgrzewane)', '#c0301a', 44)}<g data-od="2.7"><rect x="150" y="84" width="330" height="54" rx="14" fill="#f08a5a" stroke="#241726" stroke-width="6"/></g>${Txt(392, 206, 'Ślesińskie (zwykłe)', '#0b5f94', 44)}<g data-od="6.2"><rect x="390" y="224" width="260" height="54" rx="14" fill="#7cc4e8" stroke="#241726" stroke-width="6"/></g><g data-od="4.9"><path d="M150 142V318M390 224V318M160 300H374M350 284L376 300L350 316" fill="none" stroke="#241726" stroke-width="6"/></g>`, 330);

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const SC = {
  1: () => { POMOST(1); return `${H('Nie kalendarz', 'tylko termometr', .05)}${TERM(1, 2, 9, .4, 3.4, [[0, 3, 'woda', ''], [3, 0, 'kto ma gody?', '9 °C']], 540)}`; },
  2: () => { ZIMOWY(2); return `${H('Miętus', 'gody pod lodem', .7)}${TERM(2, 1, 5, 4.4, 5.6, [[1, 0, 'miętus', '1–5 °C']])}${zr('Burbot (Wikipedia)')}`; },
  3: () => { WODA(3); return `${H('Szczupak', 'na płycizny', 1.6)}${TERM(3, 5, 9, 1.6, 3.8, [[1.6, 0, 'szczupak', 'ok. 9 °C']])}${zr('Northern pike, Szczupak pospolity (Wikipedia)')}`; },
  4: () => { WODA(4); return `${H('Okoń', 'wstęga ikry do 1 m', 1.2)}${TERM(4, 9, 10, .4, 5, [[1.2, 0, 'okoń', 'od marca']])}${zr('European perch, Okoń pospolity (Wikipedia)')}`; },
  5: () => { WODA(5); return `${H('Sandacz', 'pilnuje gniazda', 2.1)}${TERM(5, 10, 12, .2, 1.4, [[.6, 0, 'sandacz', 'ok. 12 °C']], 540)}${zr('Zander, Sandacz pospolity (Wikipedia)')}`; },
  6: () => { WODA(6); return `${H('Leszcz i płoć', 'ikra na roślinach', .7)}${TERM(6, 12, 15.5, 3.6, 5, [[2, 3.8, 'leszcz', 'od 12 °C'], [3.8, 0, 'płoć', '15–16 °C']])}${zr('Leszcz, Płoć (Wikipedia)')}`; },
  7: () => { WODA(7); return `${H('Karp', 'lubi cieplej', .5)}${TERM(7, 15.5, 17.5, 2, 3.6, [[.6, 0, 'karp', '17–18 °C']])}${zr('Common carp, Karp (Wikipedia)')}`; },
  8: () => { WODA(8); return `${H('Lin i sum', 'czekają na lato', .1)}${TERM(8, 17.5, 20, 5.9, 7, [[2, 5.9, 'lin', 'od ok. 18 °C'], [5.9, 0, 'sum', 'od 20 °C']], 540)}${zr('Invasive Species Centre: Tench; Sum pospolity (Wikipedia)')}`; },
  9: () => { WODA(9); return `${H('Cieplejsza woda', 'wcześniejsze gody')}${tab('2–3 tygodnie wcześniej', 960, 2.6, T9())}${zr('Kapusta i Bogacka-Kapusta 2016 (długość pasków: schemat)')}`; },
  10: () => { POMOST(10); return `<div class="lista" style="top:1010px">${R('termometr', 'Mierzę wodę', 'wiosną mam termometr', 1.9)}${R('stopa', 'Nie brodzę po ikrze', 'widzę gody, odchodzę', 4.2)}${R('ok', 'Okresy ochronne', 'zawsze sprawdź swoje zezwolenie', 8)}</div>${zr('rady: mój wniosek')}`; },
  11: () => { WODA(11); return `${H('Dlaczego warto', 'wypuścić dużą?', .1)}<div class="opis" style="top:1150px;max-width:620px" data-od="4.9">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void wskaz; void bezRoslin; void naRybie; void podpis; void ryba2; void rdestnice; void trzciny; void snieg; void NOCNA; void ZMROK;
uruchom({ sceny: SC, liczba: 11, tytul: 'RYBIA NAUKA <b>#15</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
  kadry: [[1, 5], [2, 6], [3, 7], [4, 5], [5, 5], [6, 8], [7, 5], [8, 8], [9, 8], [10, 9], [11, 6]] });
