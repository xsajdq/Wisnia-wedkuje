// FILM „Rybia Nauka #16 – największa to zwykle ona”
// Lektor i źródła: data/nauka/samice.json, scenariusz: nauka/scenariusze/samice.md.
// Światy: pomost pół na pół (sc. 1, 10), pod wodą (pozostałe).
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, toon, otoczka, mietus3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';
import { WSTEGA, GNIAZDO, LODYGI } from './tarlisko.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [7.2, 6.5, 10.0, 8.1, 8.2, 7.3, 8.8, 11.5, 9.4, 11.5, 7.6];
const DP = [7.2, 6.5, 10.0, 8.1, 8.2, 7.3, 8.8, 11.5, 9.4, 11.5, 7.6];
const KOTW = null;
const { S0, T } = zegar(D, DP, KOTW);
let KL = null; const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
const ploc = w => ryba3d('ploc', w), SA = w => sandacz(w, { mina: 'spokojny' }), SZ = w => szczupak(w, { mina: 'spokojny' }), OK = w => okon3d(w, { mina: 'spokojny' });
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;
const drobiazgi = (x, z, ziarno, promien = 2.4) => drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien, ziarno });
const prosto = r => { const f = r.userData.ruch; r.userData.ruch = g => { const p = f(g); return { ...p, patrzNa: [p.x + 20, p.z] }; }; return r; };
const DZIEN = { ...LATO, wodaC: '#86d2c4', wodaG: '#43998f', wodaK: .06 };
const KWIECIEN = { ...LATO, wodaC: '#7fc0c0', wodaG: '#3a8088', wodaK: .07 };
const PM = [-20, 11.4], PMY = .65;
function POMOST(n) {
  nowaScena({ ...(n === 1 ? KWIECIEN : DZIEN), seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[n - 1];
  KL = [[g0, [px - .5, .07, pz - 6.4], [px + .1, .12, pz]], [g0 + 15, [px - .2, .06, pz - 6.1], [px + .1, .1, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3); const G = goscie(n, S0, [px - .3, -.55, pz - 4.1]);
  postaw(wedkarz3d(1.9, { kierunek: Math.PI, st: { mina: n === 1 ? 'zdziwiony' : 'zadowolony', korba: true, wzdluzP: true, glowaX: .15, kierWedki: [-.1, .5, 1], chwytWedki: [-.035, .59, .14] } }), px + .1, PMY, pz + .45);
  if (n === 1) { const s = postaw(SZ(.22), px - 1, -.15, pz - 4); s.userData.bezKolizji = true;   // wpływa z prawej i zawisa tuż pod taflą, nad tytułem
    s.userData.ruch = g => { const u = g - g0, x = px - .22 - .95 * Math.exp(-u / 1.1) + .008 * u; return { x, y: -.17 + .008 * Math.sin(.9 * g), z: pz - 4, patrzNa: [x + 20, pz - 4] }; }; }
}
function WODA(n) {
  nowaScena({ ...([4, 9].includes(n) ? KWIECIEN : DZIEN), seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = -23.0, z = -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]];
  KL = [K(S0[n - 1], -.06, b + .85, 2.15, 0, b + .36), K(S0[n], .06, b + .85, 2.05, 0, b + .36)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .25); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const G = goscie(n, S0, [x, b, z]), stoi = (mk, o) => G(mk, S0[n - 1] - 4, S0[n] + 9, { x: 0, y: .6, z: .1, dryf: .004, stoi: true, ...o }), W = (mk, t, o) => G(mk, T(n, t), S0[n] + 9, { x: 0, y: .6, z: .1, dryf: .006, ...o });
  const GAJ = [[-.75, -.3, .8], [-.55, -.5, 1.0], [-.35, -.45, .7], [.5, -.45, .95], [.72, -.3, .75], [.32, -.6, 1.05], [0, -.7, .9]];
  if (n === 2) { const a = stoi(() => SZ(.25), { x: .02, y: .68, z: .12 }), c = stoi(() => SZ(.13), { x: -.04, y: .4, z: .1, f: 3 }); podpis(a, 'ona', -60, -150, .6, 90, -.5, .06); podpis(c, 'on', 0, 130, 2.6, 90, -.5, -.05); }
  if (n === 3) stoi(() => SZ(.25), { x: 0, y: .66, z: .1, f: 1 });
  if (n === 4) { WSTEGA(x, b + .05, z - .05); W(() => OK(.2), .2, { x: .08, y: .68, z: .2, f: 1 }); stoi(() => OK(.09), { x: -.36, y: .74, z: -.2, f: 3 }); }
  if (n === 5) [[.2, .02, .7, .1], [.13, -.24, .54, -.1], [.085, .28, .5, .1], [.08, -.02, .42, .2]].forEach(([w, dx, y, dz], i) => stoi(() => SZ(w), { x: dx, y, z: dz, f: 1.7 * i }));
  if (n === 6) { [[.21, .03, .73, .1], [.19, -.06, .6, -.12]].forEach(([w, dx, y, dz], i) => G(() => SZ(w), S0[5] - 5, T(6, 4.4 + .35 * i), { x: dx, y, z: dz, f: 2 * i, dryf: .006 })); [[.085, -.28, .5, .1], [.08, .26, .46, .15], [.09, .02, .42, .05]].forEach(([w, dx, y, dz], i) => stoi(() => SZ(w), { x: dx, y, z: dz, f: 1 + i })); }
  if (n === 7) [[.23, 0, .72, .1], [.12, -.24, .5, .05], [.085, .25, .48, .12]].forEach(([w, dx, y, dz], i) => stoi(() => SZ(w), { x: dx, y, z: dz, f: 1.3 * i }));
  if (n === 8) [[.13, -.18, .72, .05], [.12, .2, .6, .1], [.11, -.14, .47, .15]].forEach(([w, dx, y, dz], i) => stoi(() => SZ(w), { x: dx, y, z: dz, f: 2.1 * i }));
  if (n === 9) { LODYGI(x, b, z, GAJ); W(() => SZ(.24), 0, { x: .02, y: .64, z: .12, dryf: .005 }); stoi(() => SZ(.11), { x: -.26, y: .46, z: -.1, f: 2 }); }
  if (n === 11) { GNIAZDO(x - .02, b, z + .02, .34); W(() => SA(.21), .3, { x: 0, y: .38, z: .02, dryf: .004 }); }
}
// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
// sc. 3: ikra – jedna kropka = 1 kg ryby (10–24 tys. jaj)
const JAJA = (x, y, n) => Array.from({ length: n * 9 }, (_, i) => `<circle cx="${x + 26 * (i % 12) + (Math.floor(i / 12) % 2 ? 13 : 0)}" cy="${y + 23 * Math.floor(i / 12)}" r="10.5" fill="#ffd45e" stroke="#c98a1a" stroke-width="3.5"/>`).join('');
const PIKE = { kol: '#8fae55', pl: '#c98a3e', oko: [88, -5] };
const T3 = () => RAMKA(`<rect width="810" height="420" fill="#fff8e6"/><g data-od="1.9">${ryba2('szczupak', 40, 84, 1.35, PIKE)}${Txt(40, 160, '1 kg', '#241726', 46)}${JAJA(330, 56, 1)}${Txt(785, 90, '10–24 tys.', '#c0301a', 44, 'end')}</g><path d="M30 186H780" stroke="#e8d8b0" stroke-width="5"/><g data-od="5.6">${ryba2('szczupak', 30, 268, 2.7, PIKE)}${Txt(40, 374, '8 kg', '#241726', 46)}${JAJA(330, 214, 8)}</g><g data-od="7.4">${Txt(330, 406, '80–192 tys. jaj', '#c0301a', 46)}</g>`, 420);
// sc. 6, 7: miarka 0–100 cm; strefa „wolno zabrać”
const MX = c => 45 + 7.2 * c, MIARKA = (a, c, W) => RAMKA(`<rect width="810" height="250" fill="#fff8e6"/><rect x="45" y="96" width="720" height="62" rx="8" fill="#8fd08a" stroke="#241726" stroke-width="6"/><rect x="${MX(a)}" y="96" width="${MX(c) - MX(a)}" height="62" fill="#f0795a" stroke="#241726" stroke-width="6"/>${W.map(([od, m, t, k]) => `<g data-od="${od}">${Txt(MX(m), 72, t, k, 44, 'middle')}</g>`).join('')}
  ${Array.from({ length: 11 }, (_, i) => `<path d="M${MX(10 * i)} 158v${i % 5 ? 14 : 24}" stroke="#241726" stroke-width="5"/>`).join('')}${[0, a, c < 100 ? c : 65, 100].map((k, i) => Txt(MX(k), 224, k, '#241726', 44, i === 3 ? 'end' : i ? 'middle' : 'start')).join('')}`, 250);

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const SC = {
  1: () => { POMOST(1); return `${H('Największy?', 'to zwykle samica', .05, 'top:1250px')}`; },
  2: () => { WODA(2); return `${H('Ona rośnie', 'szybciej i większa', 1.1)}${zr('Kennedy i Rennie 2024; Mosindy 1980')}`; },
  3: () => { WODA(3); return `${H('Policzmy', 'ikrę')}${tab('Ile jaj składa samica', 960, 1.9, T3())}${zr('UK Environment Agency: 10–24 tys. jaj na kg masy')}`; },
  4: () => { WODA(4); return `${H('Nie tylko ilość', 'także jakość')}<div class="kafle2" style="top:1120px"><div class="ok" data-od="4.4"><span>Ikra dużych samic</span><b>lepszy wylęg</b></div><div class="ok" data-od="5.6"><span>Różne temperatury</span><b>znosi lepiej</b></div></div>${zr('Hall i in. 2023 (okoń, Bałtyk)')}`; },
  5: () => { WODA(5); return `${H('Zwykły wymiar', 'chroni tylko małe')}<div class="kafle2" style="top:1120px"><div class="sred" data-od="4.7"><span>Finlandia</span><b>4 jeziora</b></div><div class="sred" data-od="5.9"><span>Badanie trwało</span><b>2006–2013</b></div></div>${zr('Tiainen i in. 2017')}`; },
  6: () => { WODA(6); return `${H('Duże zniknęły', 'w cztery lata', 4.6)}${tab('Wymiar od 40 cm', 1040, .7, MIARKA(40, 100, [[1.3, 70, 'wolno zabrać', '#c0301a'], [1.3, 19, 'wraca', '#1f7a3a']]))}${zr('Tiainen i in. 2017')}`; },
  7: () => { WODA(7); return `${H('Widełki', 'duże zostały', 2.4)}${tab('Widełki 40–65 cm', 1040, 3.2, MIARKA(40, 65, [[4.7, 52.5, 'bierzesz', '#c0301a'], [5.6, 19, 'wraca', '#1f7a3a'], [5.9, 84, 'wraca', '#1f7a3a']]))}${zr('Tiainen i in. 2017')}`; },
  8: () => { WODA(8); return `${H('Czy to działa', 'zawsze? Nie')}<div class="kafle2" style="top:1120px"><div class="sred" data-od="2.6"><span>Wolny wzrost, dużo wędkarzy</span><b>nie starczą</b></div><div class="sred" data-od="7.2"><span>Liczą się tylko kilogramy</span><b>zwykły wymiar</b></div></div>${zr('Tiainen i in. 2017; Ahrens i in. 2020 (model)')}`; },
  9: () => { WODA(9); return `${H('Wypuszczona', 'i tak się wytarła', 1)}<div class="kafle2" style="top:1120px"><div class="ok" data-od="5"><span>Na tarło dotarły</span><b>o czasie</b></div><div class="ok" data-od="6.5"><span>Ikra po wypuszczeniu</span><b>tak samo dobra</b></div></div>${zr('Flink i in. 2021, Fisheries Research')}`; },
  10: () => { POMOST(10); return `<div class="lista" style="top:1010px">${R('zabierz', 'Górny wymiar', 'np. karp: Kraków, Radom', 2)}${R('serce', 'Największa wraca', 'miara, zdjęcie, woda', 5.9)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 8.9)}</div>${zr('regulaminy okręgów PZW; rady: mój wniosek')}`; },
  11: () => { WODA(11); return `${H('Ojciec', 'na straży', 2.9)}<div class="opis" style="top:560px;max-width:620px" data-od="3.2">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void wskaz; void bezRoslin; void naRybie; void ryba2; void rdestnice; void trzciny; void chmura;
uruchom({ sceny: SC, liczba: 11, tytul: 'RYBIA NAUKA <b>#16</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
  kadry: [[1, 5], [2, 5], [3, 9], [4, 7], [5, 7], [6, 4], [7, 7], [8, 9], [9, 8], [10, 10], [11, 6]] });
