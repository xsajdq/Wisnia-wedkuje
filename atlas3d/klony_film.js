// FILM „Rybia Nauka #18 – ryba, która robi swoje kopie”
// Lektor i źródła: data/nauka/klony.json, scenariusz: nauka/scenariusze/klony.md.
// Światy: pomost pół na pół (sc. 1, 11), pod wodą (pozostałe). Karaś srebrzysty = gatunek „srebrzysty” w postacie.js.
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, toon, otoczka, mietus3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [8.8, 6.1, 7.3, 8.6, 6.1, 7.0, 10.5, 11.9, 7.6, 5.8, 11.6, 7.1];
const DP = [8.8, 6.1, 7.3, 8.6, 6.1, 7.0, 10.5, 11.9, 7.6, 5.8, 11.6, 7.1];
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
const SR = w => ryba3d('srebrzysty', w), KA = w => ryba3d('karas', w);
// ryba wpływa z prawej, zawisa i kołysze się lekko w miejscu; po `odplywa` rusza w lewo
const STOI = (r, x, y, z, { wejdzie = null, odplywa = null, f = 0 } = {}) => { r.userData.bezKolizji = true; postaw(r, x, y, z);
  r.userData.ruch = g => { let X = x + .012 * Math.sin(.55 * g + f); if (wejdzie !== null) { const u = g - wejdzie + .1; X += 1.5 * Math.exp(-.5 * (u + Math.sqrt(u * u + .5)) / .85); } if (odplywa !== null) { const u = Math.max(0, g - odplywa); X -= .75 * (Math.sqrt(u * u + .16) - .4); }
    return { x: X, y: y + .008 * Math.sin(.9 * g + 2 * f), z, patrzNa: [X - 20, z] }; }; return r; };
const PM = [-20, 11.4], PMY = .65;
function POMOST(n) {
  nowaScena({ ...(DZIEN), seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[n - 1];
  KL = [[g0, [px - .5, .07, pz - 6.4], [px + .1, .12, pz]], [g0 + 15, [px - .2, .06, pz - 6.1], [px + .1, .1, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
  postaw(wedkarz3d(1.9, { kierunek: Math.PI, st: { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .15, kierWedki: [-.1, .5, 1], chwytWedki: [-.035, .59, .14] } }), px + .1, PMY, pz + .45);
  if (n === 1) [[-.12, 0, .105, -1.2], [.22, .0, .095, 5.4], [-.2, -.085, .09, 5.8], [.1, -.09, .09, 6.2]].forEach(([dx, dy, w, od], i) => STOI(SR(w), px - .32 + dx, -.16 + dy, pz - 4 + .02 * i, { wejdzie: g0 + od, f: 1.9 * i }));
}
function WODA(n) {
  nowaScena({ ...DZIEN, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = -23.0, z = -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]];
  KL = [K(S0[n - 1], -.06, b + .85, 2.15, 0, b + .36), K(S0[n], .06, b + .85, 2.05, 0, b + .36)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .25); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const od = t => T(n, t), L = P => P.map(([mk, w, dx, y, dz, o = {}], i) => STOI(mk(w), x + dx, b + y, z + dz, { f: 1.7 * i, ...o }));
  const lin = w => ryba3d('lin', w), karp = w => ryba3d('karp', w);
  if (n === 2) { const [a, c] = L([[SR, .2, -.02, .7, .1], [KA, .2, .0, .43, .12, { wejdzie: od(2.7) }]]); podpis(a, 'srebrzysty', -20, -150, .4, 90, -.5, .1); podpis(c, 'pospolity', 0, 150, 3.4, 90, -.5, -.1); }
  if (n === 3) L([[KA, .15, -.16, .72, .1], [KA, .13, .17, .66, -.05]]);
  if (n === 4) L([[SR, .19, -.02, .7, .1]]);
  if (n === 5) { const [a, c] = L([[SR, .17, -.06, .7, .1], [karp, .2, .02, .44, .05, { wejdzie: od(3.6) }]]); podpis(c, 'karp', 0, 140, 4.4, 90, -.5, -.1); void a; }
  if (n === 6) L([[SR, .13, -.2, .74, .1], [SR, .13, .14, .74, .05], [SR, .13, -.03, .6, .15], [SR, .13, -.24, .47, .1], [SR, .13, .1, .46, .05]]);
  if (n === 7) L([[SR, .16, -.18, .72, .1], [SR, .16, .16, .68, .0]]);
  if (n === 8) L([[SR, .15, -.18, .72, .1], [SR, .15, .15, .66, .05], [SR, .15, -.08, .48, .15]]);
  if (n === 9) { const [a, , , c] = L([[SR, .14, -.17, .73, .1], [SR, .14, .16, .7, .05], [SR, .115, .17, .5, .1], [SR, .16, -.15, .5, .15]]); podpis(a, 'klon', 0, -120, 4.2, 90, -.5, .08); podpis(c, 'z pary', 0, 125, 4.9, 90, -.5, -.08); }
  if (n === 10) L([[KA, .15, -.2, .7, .1], [lin, .15, -.12, .46, .1], [SR, .16, .13, .6, .15, { wejdzie: od(2.0) }]]);
  if (n === 12) L([[karp, .23, -.02, .36, .1, { wejdzie: od(.3) }]]);
}
// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
// geny jako dwa paski (połowa od każdego rodzica); k, l = kolory połówek
const GEN = (x, y, k, l, w = 44, h = 92) => `<g stroke="#241726" stroke-width="5"><rect x="${x}" y="${y}" width="${w / 2}" height="${h}" rx="9" fill="${k}"/><rect x="${x + w / 2 + 4}" y="${y}" width="${w / 2}" height="${h}" rx="9" fill="${l}"/></g>`;
const RYBKA = (x, y, s, kol, pl) => ryba2('karas', x, y, s, { kol, pl, oko: [88, -5] });
const ZOL = '#dfae48', ZP = '#a87a38', SB = '#b9c3c6', SP = '#5c6870', MA = '#e2683a', MB = '#ffb27a', OA = '#3f7ab5', OB = '#9cc8ec';
const T3 = () => RAMKA(`<rect width="810" height="400" fill="#fff8e6"/>${RYBKA(46, 70, 1.7, ZOL, ZP)}${GEN(262, 26, MA, MB)}${Txt(46, 156, 'matka', '#c0301a', 42)}${RYBKA(470, 70, 1.7, ZOL, ZP)}${GEN(686, 26, OA, OB)}${Txt(470, 156, 'ojciec', '#2a5f95', 42)}<path d="M30 184H780" stroke="#e8d8b0" stroke-width="5"/>
  ${[[MA, OB], [MB, OA], [MB, OB]].map(([k, l], i) => `<g data-od="${(2.2 + .75 * i).toFixed(2)}">${RYBKA(40 + 258 * i, 246, 1.25, ZOL, ZP)}${GEN(200 + 258 * i, 208, k, l, 36, 78)}</g>`).join('')}<g data-od="5">${Txt(405, 366, 'każde dziecko inne', '#241726', 50, 'middle')}</g>`, 400);
const T4 = () => RAMKA(`<rect width="810" height="400" fill="#fff8e6"/>${RYBKA(46, 70, 1.7, SB, SP)}${GEN(262, 26, MA, MB)}${Txt(46, 156, 'matka', '#c0301a', 42)}<g data-od="2"><path d="M560 92q34 -26 62 0t62 0t62 -6" stroke="#2a5f95" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="540" cy="92" rx="26" ry="16" fill="#9cc8ec" stroke="#241726" stroke-width="5"/>${Txt(505, 156, 'plemnik', '#2a5f95', 42)}</g><g data-od="2.6"><circle cx="442" cy="92" r="42" fill="#ffd45e" stroke="#c98a1a" stroke-width="6"/></g><g data-od="4.7"><path d="M508 60L770 122M770 60L508 122" stroke="#c0301a" stroke-width="10" stroke-linecap="round"/></g><path d="M30 184H780" stroke="#e8d8b0" stroke-width="5"/>
  ${[0, 1, 2].map(i => `<g data-od="${(5.7 + .3 * i).toFixed(2)}">${RYBKA(40 + 258 * i, 246, 1.25, SB, SP)}${GEN(200 + 258 * i, 208, MA, MB, 36, 78)}</g>`).join('')}<g data-od="6.4">${Txt(405, 366, 'same kopie matki', '#241726', 50, 'middle')}</g>`, 400);
// sc. 7: średnia liczba jaj (słupki w skali: 4 px = 1 tys.) i średnica jaja (1,29 i 1,14 mm, 40 px = 1 mm)
const T7 = () => RAMKA(`<rect width="810" height="400" fill="#fff8e6"/><g data-od="2.9">${Txt(36, 62, 'klon', '#241726', 48)}<rect x="36" y="82" width="${(93.686 * 4).toFixed(0)}" height="68" rx="10" fill="#8fb2c4" stroke="#241726" stroke-width="6"/></g><g data-od="4.1">${Txt(430, 134, '94 tys. jaj', '#c0301a', 50)}<circle cx="752" cy="116" r="26" fill="#ffd45e" stroke="#c98a1a" stroke-width="5"/></g><path d="M30 184H780" stroke="#e8d8b0" stroke-width="5"/>
  <g data-od="5.6">${Txt(36, 246, 'zwykła samica', '#241726', 48)}<rect x="36" y="266" width="${(138.44 * 4).toFixed(0)}" height="68" rx="10" fill="#8fd08a" stroke="#241726" stroke-width="6"/></g><g data-od="6.5">${Txt(60, 318, '138 tys. jaj', '#241726', 50)}</g><g data-od="8"><circle cx="752" cy="300" r="23" fill="#ffd45e" stroke="#c98a1a" stroke-width="5"/>${Txt(640, 312, 'jajo', '#241726', 42)}${Txt(774, 376, '1,14 mm, u klona 1,29 mm', '#241726', 40, 'end')}</g>`, 400);

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const K2 = (...K) => `<div class="kafle2" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const SC = {
  1: () => { POMOST(1); return `<div data-od=".05" data-do="2.15">${H('Karaś srebrzysty', 'robi swoje kopie', .05, 'top:1290px')}</div><div data-od="2.25">${H('Jedna samica', '90 tys. jaj', 2.25, 'top:1290px')}</div>`; },
  2: () => { WODA(2); return `${H('Japończyk', 'czyli srebrzysty', .4)}<div class="kafle2" style="top:1190px"><div class="sred" data-od="2"><span>Karaś srebrzysty</span><b>srebrne boki</b></div><div class="ok" data-od="3.2"><span>Nasz pospolity</span><b>złote boki</b></div></div>${zr('Wikipedia: Karaś srebrzysty')}`; },
  3: () => { WODA(3); return `${H('Zwykle geny', 'są pół na pół')}${tab('Matka i ojciec', 960, .5, T3())}${zr('Fuad i in. 2021 (przegląd)')}`; },
  4: () => { WODA(4); return `${H('Tu geny ojca', 'idą na bok', 4.1)}${tab('Gynogeneza', 960, .5, T4())}${zr('Zhang i in. 2015, Scientific Reports')}`; },
  5: () => { WODA(5); return `${H('Ojciec może być', 'z innego gatunku', .4)}${K2(['sred', 3.5, 'Doświadczenie: plemnik', 'karpia'], ['ok', 4.4, 'Z jaj powstały', 'kopie matki'])}${zr('Zhang i in. 2015; Wikipedia PL')}`; },
  6: () => { WODA(6); return `${H('Prawie', 'same samice', 1.3)}${K2(['sred', 2.9, 'Tak było w Europie', 'do lat 90.'])}${zr('Przybył i in. 2019')}`; },
  7: () => { WODA(7); return `${H('Policzone', 'na Siemianówce', 1.6)}${tab('Średnio jaj w samicy', 960, 2.7, T7())}${zr('Przybył i in. 2019 (17 samic)')}`; },
  8: () => { WODA(8); return `${H('Cena', 'kopiowania', 1.4)}${K2(['zle', 2.9, 'Najczęstsze klony', 'więcej pasożytów'], ['sred', 7.2, 'Możliwy powód', 'wszystkie takie same'])}${zr('Šimková i in. 2013')}`; },
  9: () => { WODA(9); return `${H('Dziś', 'są i samce', 1.3)}${K2(['sred', 4.4, 'W jednej wodzie', 'klony'], ['ok', 5, 'Obok nich', 'ryby z pary'])}${zr('Przybył i in. 2019 (przegląd w tekście)')}`; },
  10: () => { WODA(10); return `${H('Kłopot', 'dla naszych', .7)}${K2(['zle', 2.2, 'Dla rodzimych gatunków', 'poważne zagrożenie'])}${zr('Fuad i in. 2021')}`; },
  11: () => { POMOST(11); return `<div class="lista" style="top:1010px">${R('nie', 'Nie wpuszczaj', 'do innej wody', 2.3)}${R('kropla_wody', 'Woda po żywcach', 'nie wylewaj do jeziora', 4.1)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 9)}</div>${zr('Fuad i in. 2021; rady: mój wniosek')}`; },
  12: () => { WODA(12); return `${H('Czy karp', 'pamięta haczyk?', .4)}<div class="opis" style="top:560px;max-width:620px" data-od="3.8">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void wskaz; void bezRoslin; void naRybie; void rdestnice; void trzciny; void chmura; void goscie;
uruchom({ sceny: SC, liczba: 12, tytul: 'RYBIA NAUKA <b>#18</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
  kadry: [[1, 7], [2, 5], [3, 6], [4, 8], [5, 5], [6, 5], [7, 9], [8, 9], [9, 6], [10, 5], [11, 10], [12, 6]] });
