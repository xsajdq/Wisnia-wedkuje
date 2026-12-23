// FILM „Rybia Nauka #25 – gdzie są ryby latem, a gdzie zimą?”
// Lektor i źródła: data/nauka/pory.json, scenariusz: nauka/scenariusze/pory.md.
// Światy: zimowe jezioro pod lodem (sc. 1, 5–8, 11), lato pod wodą (2–4, 13), jesień (9, 10), pomost jesienią (12).
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, PRZYNETY, zylka, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, toon, otoczka, mietus3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, ustawSufit, snieg, JESIEN, kamien, drobiazgiDna } from './silnik.js';
import { ZIMOWE_JEZIORO, ZIMA_LOD, LOD_D } from './swiat_lod.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [6.4, 7.0, 7.7, 7.9, 10.0, 10.6, 10.1, 10.0, 8.2, 8.0, 7.0, 11.9, 7.0];
const DP = [6.4, 7.0, 7.7, 7.9, 10.0, 10.6, 10.1, 10.0, 8.2, 8.0, 7.0, 11.9, 7.0];
const KOTW = null;
const { S0, T } = zegar(D, DP, KOTW);
let KL = null; const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
const ploc = w => ryba3d('ploc', w), SA = w => sandacz(w, { mina: 'spokojny' }), SZ = w => szczupak(w, { mina: 'spokojny' }), OK = w => okon3d(w, { mina: 'spokojny' });
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;
const drobiazgi = (x, z, ziarno, promien = 2.4) => drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien, ziarno });
const prosto = r => { const f = r.userData.ruch; r.userData.ruch = g => { const p = f(g); return { ...p, patrzNa: [p.x + 20, p.z] }; }; return r; };
const ZIMOWA = { ...ZIMA_LOD, wodaC: '#8ad0dc', wodaG: '#5fa9bf', wodaK: .034 };
const JES = { ...JESIEN, wodaC: '#8cc4b0', wodaG: '#4a8a7c', wodaK: .065 };
const UPAL = { ...LATO, wodaC: '#93d2b4', wodaG: '#5a9a78', wodaK: .06 };
const DZIEN = { ...LATO, wodaC: '#86d2c4', wodaG: '#43998f', wodaK: .06 };
const KWIECIEN = { ...LATO, wodaC: '#7fc0c0', wodaG: '#3a8088', wodaK: .07 };
const SU = w => ryba3d('sum', w), PP = w => ryba3d('pstrag', w), KP = w => ryba3d('karp', w);
// ryba wpływa z prawej, zawisa i kołysze się lekko w miejscu; po `odplywa` rusza w lewo
const STOI = (r, x, y, z, { wejdzie = null, odplywa = null, f = 0 } = {}) => { r.userData.bezKolizji = true; postaw(r, x, y, z);
  r.userData.ruch = g => { let X = x + .012 * Math.sin(.55 * g + f); if (wejdzie !== null) { const u = g - wejdzie + .1; X += 1.5 * Math.exp(-.5 * (u + Math.sqrt(u * u + .5)) / .85); } if (odplywa !== null) { const u = Math.max(0, g - odplywa); X -= .75 * (Math.sqrt(u * u + .16) - .4); }
    return { x: X, y: y + .008 * Math.sin(.9 * g + 2 * f), z, patrzNa: [X - 20, z] }; }; return r; };
const PM = [-20, 11.4], PMY = .65;
// ryba, która nie staje: równy tor w lewo po łagodnej fali
const PLYNIE = (r, x0, y, z, t0, v, f = 0) => { r.userData.bezKolizji = true; postaw(r, x0, y, z); r.userData.ruch = g => { const X = x0 - v * (g - t0), Y = y + .03 * Math.sin(.8 * g + f); return { x: X, y: Y, z: z + .05 * Math.sin(.5 * g + f), patrzNa: [X - 20, z] }; }; return r; };


function POMOST(n) {
  nowaScena({ ...JES, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[n - 1];
  KL = [[g0, [px - .5, .07, pz - 6.4], [px + .1, .12, pz]], [g0 + 15, [px - .2, .06, pz - 6.1], [px + .1, .1, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
  const st = { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .15, kierWedki: [-.1, .5, 1], chwytWedki: [-.035, .59, .14] };
  postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + .1, PMY, pz + .45); for (let i = 0; i < 5; i++) PLYNIE(ploc(.085 + .008 * (i % 3)), px + .5 + .26 * i, -.5 - .1 * (i % 3), pz - 4 - .14 * (i % 2), g0, .075 + .004 * i, 1.7 * i);
}
function WODA(n) {
  const J = n === 9 || n === 10; nowaScena({ ...(J ? JES : DZIEN), seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = -23.0, z = -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]];
  KL = [K(S0[n - 1], -.06, b + .85, 2.15, 0, b + .36), K(S0[n], .06, b + .85, 2.05, 0, b + .36)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .25); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const od = t => T(n, t), L = (r, dx, y, dz, o = {}) => STOI(r, x + dx, b + y, z + dz, o);
  if (n === 2) podpis(L(SU(.22), -.02, .52, .1), 'rejestrator', 60, -230, 3.3, undefined, -.42, 0);
  if (n === 3) opada(L(SU(.2), -.02, .72, .1, { f: 1 }), od(2.4), .16);
  if (n === 4) opada(L(SU(.23), -.02, .74, .1, { f: 2 }), od(2.6), .24);
  if (n === 9) for (let i = 0; i < 16; i++) PLYNIE(ploc(.085 + .012 * ((i * 7) % 4)), x - .2 + .16 * i, b + .44 + .1 * ((i * 3) % 4), z + .2 - .16 * ((i * 5) % 4), S0[8], .24 + .012 * ((i * 11) % 5), 1.9 * i);
  if (n === 10) { for (let i = 0; i < 4; i++) PLYNIE(ploc(.09 + .01 * (i % 2)), x + .05 + .2 * i, b + .5 + .1 * (i % 3), z + .1 - .15 * (i % 2), S0[9], .16 + .01 * i, 2.1 * i); L(SZ(.2), -.02, .52, .1, { wejdzie: od(2.7) }); }
  if (n === 13) { L(SZ(.2), .0, .42, .1); L(OK(.12), -.2, .72, -.3, { wejdzie: od(1.0), f: 2 }); }
}
// ryba schodzi płynnie o `ile` w ciągu ok. 3 s, głową lekko w dół
const opada = (r, od, ile) => { const f = r.userData.ruch, k = g => sm((g - od) / 3.2); r.userData.ruch = g => { const p = f(g); return { ...p, y: p.y - ile * k(g) }; }; anim.push(g => { r.userData.wnetrze.rotation.z -= .55 * ile * (k(g + .2) - k(g - .2)) / .4; }); return r; };
// zima: głębia pod lodem (dno ok. 6,5 m; sc. 1, 11), jaśniejsza półka (sc. 5, 6, 8) i karpie tuż pod sufitem z lodu
const LEZY = [[-.16, .20, .35, .125], [.26, .13, .1, .12], [-.1, .06, -.1, .12], [.2, .33, .2, .11], [-.22, .42, -.15, .115], [.27, .52, -.25, .115], [-.12, .60, -.4, .115]];
function ZIMA(n) {
  ZIMOWE_JEZIORO(ZIMOWA); ujecie(S0[n - 1]); ustawSufit(LOD_D);
  const PL = n === 5 || n === 6 || n === 8, x = PL ? -20.2 : -7.6, z = PL ? -2.2 : -1, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]], g0 = S0[n - 1], g1 = S0[n], od = t => T(n, t), P = n === 7;
  if (n === 1) KL = [K(g0, -.1, LOD_D - .95, 2.4, 0, LOD_D - .75), K(od(1.1), -.08, LOD_D - 1.2, 2.4, 0, LOD_D - 1.3), K(od(3.7), 0, b + 1.0, 2.2, 0, b + .42), K(g1, .05, b + .85, 2.0, 0, b + .36)];
  else if (P) KL = [K(g0, -.06, LOD_D - 1.35, 2.3, 0, LOD_D - .95), K(g1, .06, LOD_D - 1.3, 2.2, 0, LOD_D - .95)];
  else KL = [K(g0, -.06, b + .85, 2.15, 0, b + .36), K(g1, .06, b + .85, 2.05, 0, b + .36)];
  kamera(n); ustawObszar(x, z); mul(130); snieg(); drobiazgi(x, z, 17); kamien(x + 1.4, z - 1.2, .4);
  const L = (r, dx, y, dz, o = {}) => STOI(r, x + dx, b + y, z + dz, o);
  if (n === 1) { L(SU(.23), -.02, .42, .1); const by = LOD_D - .75, G = new THREE.Group(), pr = PRZYNETY.twister({ dl: .13 }), nos = pr.userData.przyneta.nos.clone(), lin = new THREE.Mesh(new THREE.CylinderGeometry(.0011, .0011, 1, 6).translate(0, .5, 0), new THREE.MeshBasicMaterial({ color: '#2a2a2a', toneMapped: false }));   // samotna przynęta tuż pod lodem, obok przepływa okoń
    pr.position.set(-nos.x, -nos.y, -nos.z); G.add(pr); scene.add(G, lin); pr.traverse(o => o.layers.set(POSTACIE)); lin.layers.set(POSTACIE); lin.scale.y = 1.2; anim.push(g => { const y = by + .05 * Math.sin(2.4 * g); G.position.set(x + .02, y, z + .2); lin.position.copy(G.position); pr.userData.przyneta.anim(g, { predkosc: .4 }); });
    PLYNIE(OK(.13), x + .12, by - .18, z, g0, .2); }
  if (n === 5) { L(SU(.17), -.02, .72, .1, { odplywa: od(5.0) }); LEZY.forEach(([dx, y, dz, w], i) => L(SU(w), dx, y + .2, dz, { wejdzie: od(4.6 + .42 * i), f: 1.7 * i })); }
  if (n === 6) LEZY.forEach(([dx, y, dz, w], i) => L(SU(w), dx, y + .2, dz, { f: 1.7 * i }));
  if (P) { for (let i = 0; i < 9; i++) STOI(KP(.095 + .012 * (i % 3)), x - .33 + .34 * (i % 3) + .08 * (Math.floor(i / 3) % 2), LOD_D - .52 - .2 * Math.floor(i / 3) - .03 * (i % 2), z + .1 - .1 * (i % 3), { wejdzie: i < 3 ? null : od(.6 + .35 * i), f: 2.3 * i }); }
  if (n === 8) { for (let i = 0; i < 8; i++) { const r = L(KP(.1 + .012 * (i % 3)), 0, 0, 0), a = 2.4 * i, R0 = .1 + .1 * Math.sqrt(i); r.userData.ruch = g => { const s = 1 + .42 * sm((g - od(3.6)) / 3); return { x: x + .92 * R0 * s * Math.cos(a) + .015 * Math.sin(.6 * g + a), y: b + .62 + .6 * R0 * s * Math.sin(a) + .01 * Math.sin(.8 * g + 2 * a), z: z - .1 + .5 * R0 * Math.sin(2.1 * a), patrzNa: [x - 20, z] }; }; } }
  if (n === 11) opada(L(OK(.24), -.03, .74, .1), od(3.2), .26);
}
// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const TLO = '<rect width="810" height="400" fill="#fff8e6"/>';

// sc. 3: trzy głębokości suma – słupki od tafli w dół (5 px = 1 m)
const SLUP = (x, m, kol, od, a, b, y) => `<g data-od="${od}"><rect x="${x}" y="24" width="120" height="${m * 5}" fill="${kol}" stroke="#241726" stroke-width="5"/>${Txt(x + 60, y, a, '#241726', 58, 'middle')}${Txt(x + 60, y + 44, b, '#5a4a5c', 36, 'middle')}</g>`;
const T3 = () => RAMKA(`<rect width="810" height="400" fill="#dff1f5"/>${SLUP(100, 4.1, '#8fd08a', .5, '4 m', 'latem', 106)}${SLUP(345, 13.1, '#5aa9d6', 2.6, '13 m', 'zimą', 150)}${SLUP(590, 65.9, '#1c4f8f', 4.1, '', '', 0)}<g data-od="4.4">${Txt(650, 150, '66 m', '#fff', 50, 'middle')}${Txt(560, 330, 'jeden sum', '#241726', 38, 'end')}</g><path d="M0 24H810" stroke="#2f6fd0" stroke-width="8"/>`, 380);
// sc. 9: jezioro i strumień, strzałka jesienią i z powrotem wiosną
const STRZ = (d, kol) => `<path d="${d}" fill="none" stroke="#241726" stroke-width="22"/><path d="${d}" fill="none" stroke="${kol}" stroke-width="11"/>`;
const T9 = () => RAMKA(`<rect width="810" height="400" fill="#cfe6b4"/><path d="M810 118H470C440 40 330 18 210 26C70 36 24 110 34 178C44 262 160 292 280 280C390 270 452 232 474 178H810Z" fill="#7cc4dc" stroke="#241726" stroke-width="5"/>${Txt(190, 168, 'jezioro', '#12303f', 52, 'middle')}<g data-od="3.6">${STRZ('M330 122H700M672 100L702 122L672 144', '#ff9a3c')}${Txt(620, 82, 'jesień', '#7a3a00', 46, 'middle')}</g><g data-od="5.7">${STRZ('M700 166H330M358 144L328 166L358 188', '#4fbf5b')}${Txt(620, 240, 'wiosna', '#1b5e2a', 46, 'middle')}</g>${Txt(790, 286, 'strumień', '#12303f', 36, 'end')}`, 310);

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const K2 = (...K) => `<div class="kafle2" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const SC = {
  1: () => { ZIMA(1); return `<div data-od=".05" data-do="1.55">${H('Gdzie zimą', 'szukać suma?', .05)}</div><div data-od="1.65">${H('Może być', '9 metrów głębiej', 1.65)}</div>${zr('Ros i in. 2026 (Jezioro Bodeńskie)')}`; },
  2: () => { WODA(2); return `${H('Sumy', 'z rejestratorem', .1)}${K2(['sred', .3, 'Jezioro', 'Bodeńskie'], ['ok', 2.7, 'Zapis', 'głębokości'])}${zr('Ros i in. 2026 (dane z 13 sumów)')}`; },
  3: () => { WODA(3); return `${H('Latem płytko,', 'zimą głęboko', .1)}${tab('Jak głęboko pływał sum', 940, .3, T3())}${zr('Ros i in. 2026 (średnie: 4,1 m i 13,1 m)')}`; },
  4: () => { WODA(4); return `${H('Im chłodniej,', 'tym głębiej', .6)}${K2(['sred', 2.8, '1 stopień', 'chłodniej'], ['ok', 4.9, '65 cm', 'głębiej'])}${zr('Ros i in. 2026')}`; },
  5: () => { ZIMA(5); return `<div data-od=".1" data-do="6.7">${H('Zimą każdy sum', 'osobno?', .1)}</div><div data-od="6.8">${H('Zimą sumy', 'zbierają się', 6.8)}</div>${K2(['sred', 3.4, 'Nadajniki', '47 sumów'], ['zle', 5.9, 'Woda', 'poniżej 9°C'])}${zr('Westrelin i in. 2023 (jezioro we Francji)')}`; },
  6: () => { ZIMA(6); return `${H('Wszystkie', 'w jednym miejscu', .5)}${K2(['sred', 1.7, 'Głębokość', '4 metry'], ['sred', 3.3, 'Stoją tak', '1,5–2 mies.'])}<div data-od="5.4" class="opis" style="top:1290px;max-width:620px">Miejsce całkiem zwyczajne</div>${zr('Westrelin i in. 2023')}`; },
  7: () => { ZIMA(7); return `${H('Karpie', 'tuż pod lodem', .3)}${K2(['ok', 5.4, 'Pod lodem', '1,5 metra'], ['sred', 7.2, 'Głębiej', 'było cieplej'])}${zr('Bajer i in. 2011 (3 jeziora w USA)')}`; },
  8: () => { ZIMA(8); return `${H('Zimą razem,', 'latem luźniej', .5)}${K2(['ok', 1.9, 'Zimą, w dzień', 'duże stado'], ['sred', 4.0, 'Latem', 'małe grupki'])}${zr('Monk i in. 2023 (36 karpi, Niemcy)')}`; },
  9: () => { WODA(9); return `${H('Płoć', 'się wyprowadza', .1)}${tab('Wędrówka płoci', 980, 2.9, T9())}${zr('Brönmark i in. 2008 (Szwecja)')}`; },
  10: () => { WODA(10); return `${H('Ucieczka', 'przed szczupakiem', 3.0)}${K2(['zle', 1.4, 'Zimą w jeziorze', 'mało jedzenia'], ['ok', 4.6, 'W strumieniu', 'mało szczupaków'])}${zr('Brönmark i in. 2008')}`; },
  11: () => { ZIMA(11); return `${H('Okoń zimą', 'schodzi głębiej', .6)}${K2(['sred', 1.3, 'Jezioro Mjøsa', 'Norwegia'], ['ok', 3.4, 'Jesień i zima', 'głębiej'])}${zr('Roset 2026 (praca magisterska, 37 okoni)')}`; },
  12: () => { POMOST(12); return `<div class="lista" style="top:984px">${R('miejsce', 'Jesienią', 'szukam głębiej', 2.3)}${R('kropla_wody', 'Ujścia strumieni', 'tam może iść płoć', 3.5)}${R('stado', 'Nic nie bierze?', 'zmieniam miejsce', 5.9)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 9.0)}</div>${zr('Westrelin i in. 2023; Brönmark i in. 2008')}`; },
  13: () => { WODA(13); return `${H('Czy łowiąc,', 'zmieniamy ryby?', .1)}<div class="opis" style="top:560px;max-width:620px" data-od="2.6">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void NOC; void SA; void PP; void okon3d; void PRZYNETY; void lerp; void prosto; void NAKLADKA; void UPAL; void DZIEN; void KWIECIEN; void ploc; void wskaz; void bezRoslin; void zylka; void rdestnice; void trzciny; void chmura; void goscie; void ryba2;
uruchom({ sceny: SC, liczba: 13, tytul: 'RYBIA NAUKA <b>#25</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
kadry: [[1, 5], [2, 5], [3, 6], [4, 7], [5, 8], [6, 7], [7, 8], [8, 6], [9, 7], [10, 6], [11, 6], [12, 10], [13, 4]] });
