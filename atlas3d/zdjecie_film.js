// FILM „Rybia Nauka #22 – zdjęcie z rybą: ile masz czasu?”
// Lektor i źródła: data/nauka/zdjecie.json, scenariusz: nauka/scenariusze/zdjecie.md.
// Światy: pomost pół na pół (sc. 1, 10, 11), pod wodą w dzień (pozostałe).
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, PRZYNETY, zylka, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, toon, otoczka, mietus3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [6.8, 7.0, 9.9, 7.7, 9.3, 10.2, 8.3, 9.3, 9.6, 8.8, 10.4, 6.5];
const DP = [6.8, 7.0, 9.9, 7.7, 9.3, 10.2, 8.3, 9.3, 9.6, 8.8, 10.4, 6.5];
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
const TE = w => ryba3d('teczowy', w), ZD = w => ryba3d('zrodlany', w), KP = w => ryba3d('karp', w);
// ryba wpływa z prawej, zawisa i kołysze się lekko w miejscu; po `odplywa` rusza w lewo
const STOI = (r, x, y, z, { wejdzie = null, odplywa = null, f = 0 } = {}) => { r.userData.bezKolizji = true; postaw(r, x, y, z);
  r.userData.ruch = g => { let X = x + .012 * Math.sin(.55 * g + f); if (wejdzie !== null) { const u = g - wejdzie + .1; X += 1.5 * Math.exp(-.5 * (u + Math.sqrt(u * u + .5)) / .85); } if (odplywa !== null) { const u = Math.max(0, g - odplywa); X -= .75 * (Math.sqrt(u * u + .16) - .4); }
    return { x: X, y: y + .008 * Math.sin(.9 * g + 2 * f), z, patrzNa: [X - 20, z] }; }; return r; };
const PM = [-20, 11.4], PMY = .65;
// ryba, która nie staje: równy tor w lewo po łagodnej fali
const PLYNIE = (r, x0, y, z, t0, v, f = 0) => { r.userData.bezKolizji = true; postaw(r, x0, y, z); r.userData.ruch = g => { const X = x0 - v * (g - t0), Y = y + .03 * Math.sin(.8 * g + f); return { x: X, y: Y, z: z + .05 * Math.sin(.5 * g + f), patrzNa: [X - 20, z] }; }; return r; };

// wędkarz na pomoście z rybą na obu dłoniach (sc. 1 i 10) albo z wędką (sc. 11: ryba czeka w wodzie)
const RY = [0, 1.06, .46];   // środek ryby w układzie wędkarza (na wysokości piersi)
function POMOST(n) {
  nowaScena({ ...DZIEN, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[n - 1], blisko = n !== 11;
  KL = blisko ? [[g0, [px - .3, 1.55, pz - 2.35], [px + .06, 1.5, pz]], [g0 + 12, [px - .05, 1.55, pz - 2.0], [px + .06, 1.5, pz]]] : [[g0, [px - .5, .07, pz - 6.4], [px + .1, .12, pz]], [g0 + 15, [px - .2, .06, pz - 6.1], [px + .1, .1, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
  const st = blisko ? { mina: 'zadowolony', bezWedki: true, glowaX: .2 } : { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .15, kierWedki: [-.1, .5, 1], chwytWedki: [-.035, .59, .14] };
  const w = postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + .1, PMY, pz + .45);
  if (n === 11) { PLYNIE(TE(.17), px + .3, -.63, pz - 4, S0[10], .035); return; }
  // ryba na dłoniach: głowa w lewo (na ekranie), dłonie pod nią w 1/4 i 3/4 długości
  const r = n === 1 ? TE(.21) : ryba3d('pstrag', .19); r.userData.bezKolizji = true; const dl = r.userData.ryba.dl;
  const poz = g => { const o = .008 * Math.sin(1.5 * g); return [px + .1, PMY + RY[1] + o, pz + .45 - RY[2]]; }; postaw(r, ...poz(g0));
  r.userData.ruch = g => { const [x, y, z] = poz(g); return { x, y, z, patrzNa: [x - 20, z] }; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const dlonie = g => { const [x, y, z] = poz(g), dy = r.userData.ryba.wys * .46; st.podRyba = true; st.podRybaRoll = .25; st.wL = st.wP = 1; st.chwytL = st.chwytP = .3; st.celL = V(x - .2 * dl, y - dy, z + .03); st.celP = V(x + .2 * dl, y - dy, z + .03); };
  anim.push(dlonie); for (let i = 40; i >= 0; i--) { const g = g0 - i * .05; dlonie(g); w.userData.postac.anim(g, st); w.updateMatrixWorld(true); }   // dłonie są pod rybą od pierwszej klatki
  void dl;
}
function WODA(n) {
  nowaScena({ ...DZIEN, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = -23.0, z = -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]];
  KL = [K(S0[n - 1], -.06, b + .85, 2.15, 0, b + .36), K(S0[n], .06, b + .85, 2.05, 0, b + .36)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .25); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const od = t => T(n, t), L = (r, dx, y, dz, o = {}) => STOI(r, x + dx, b + y, z + dz, o);
  if (n === 2) L(TE(.21), -.03, .52, .12);
  if (n === 3) L(TE(.18), -.03, .68, .12, { f: 1 });
  if (n === 4) L(TE(.18), .0, .68, .12, { f: 2 });
  if (n === 5) L(ZD(.21), -.03, .5, .12, { wejdzie: od(.1) });
  if (n === 6) L(SZ(.19), -.04, .52, .1, { wejdzie: od(.1) });
  if (n === 7) L(KP(.26), -.02, .5, .1, { wejdzie: od(-.3) });
  if (n === 8) L(SA(.21), -.03, .52, .12, { wejdzie: od(.1) });
  if (n === 9) { L(ryba3d('klen', .15), -.1, .72, .1); L(ryba3d('karas', .14), .2, .62, 0, { f: 2 }); }
  if (n === 12) { L(OK(.2), -.12, .46, .1, { f: 1 }); L(ryba3d('leszcz', .2), .2, .28, -.05, { wejdzie: od(-.3), f: 2 }); }
}
// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const TLO = '<rect width="810" height="400" fill="#fff8e6"/>';
// rybki policzone jedna po drugiej; `padlo` pierwszych na czerwono z krzyżykiem
const RYBKA = (x, y, s, zle) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0Q14 -13 34 -11Q48 -8 56 -2L70 -12V12L56 2Q48 8 34 11Q14 13 0 0Z" fill="${zle ? '#f08a7a' : '#8fd08a'}" stroke="#241726" stroke-width="4" stroke-linejoin="round"/><circle cx="13" cy="-2" r="3" fill="#241726"/>${zle ? '<path d="M22 -14L50 14M50 -14L22 14" stroke="#c0301a" stroke-width="6" stroke-linecap="round"/>' : ''}</g>`;
const SIATKA = (n, padlo, kol, x0, y0, dx, dy, s) => Array.from({ length: n }, (_, i) => RYBKA(x0 + (i % kol) * dx, y0 + Math.floor(i / kol) * dy, s, i < padlo)).join('');

// słupki poziome: ile ryb na sto żyło po 12 godzinach
const SL = (y, od, nazwa, p, kol) => `<g data-od="${od}">${Txt(28, y + 34, nazwa, '#241726', 36)}<rect x="270" y="${y}" width="${4.1 * p}" height="46" rx="10" fill="${kol}" stroke="#241726" stroke-width="5"/>${Txt(270 + 4.1 * p + 18, y + 40, String(p), kol === '#8fd08a' ? '#1b6e3c' : '#b3192b', 48)}</g>`;
const T3 = () => RAMKA(`${TLO}${SL(28, 1.7, 'bez powietrza', 88, '#8fd08a')}${SL(100, 3.8, '30 sekund', 62, '#f6b48a')}${SL(172, 6.2, '60 sekund', 28, '#f08a7a')}`, 240);
// tlen we krwi: pełny pasek → mniej niż 1/5 (w badaniu spadek o ponad 80%)
const T4 = () => RAMKA(`${TLO}<g data-od=".6">${Txt(28, 62, 'w wodzie', '#241726', 36)}<rect x="270" y="28" width="500" height="50" rx="12" fill="#e0453a" stroke="#241726" stroke-width="5"/></g><g data-od="4.7">${Txt(28, 142, 'po minucie', '#241726', 36)}<rect x="270" y="108" width="500" height="50" rx="12" fill="#efe3c4" stroke="#241726" stroke-width="5"/><rect x="270" y="108" width="98" height="50" rx="12" fill="#e0453a" stroke="#241726" stroke-width="5"/>${Txt(520, 150, 'ponad 80% mniej', '#b3192b', 40, 'middle')}</g>`, 186);
// sc. 9: dwie grupy po 4 minutach (18 ryb w 18°C: 0 padło, 14 ryb w 27°C: 7 padło)
const T9 = () => RAMKA(`${TLO}<g data-od="3.2">${Txt(200, 56, '18°C', '#1b6e3c', 54, 'middle')}${SIATKA(18, 0, 5, 26, 92, 74, 42, .8)}${Txt(200, 300, 'padło 0 z 18', '#1b6e3c', 44, 'middle')}</g><path d="M405 20V310" stroke="#241726" stroke-width="5"/><g data-od="5.6">${Txt(610, 56, '27°C', '#b3192b', 54, 'middle')}${SIATKA(14, 7, 5, 436, 92, 74, 42, .8)}${Txt(610, 300, 'padło 7 z 14', '#b3192b', 44, 'middle')}</g>`, 326);
// sc. 10: oś czasu 0–160 s (4,4 px = 1 s)
const X10 = s => 48 + 4.4 * s, T10 = () => RAMKA(`${TLO}<rect x="48" y="92" width="704" height="42" rx="10" fill="#efe3c4" stroke="#241726" stroke-width="5"/><g data-od="4.0"><rect x="48" y="92" width="${4.4 * 26}" height="42" rx="10" fill="#ffd400" stroke="#241726" stroke-width="5"/>${Txt(48, 72, 'średnio 26 s', '#241726', 46)}</g><g data-od="5.4"><path d="M752 82V146" stroke="#c0301a" stroke-width="12" stroke-linecap="round"/>${Txt(764, 72, 'najdłużej 160 s', '#c0301a', 46, 'end')}</g><g data-od="1.9">${Txt(400, 190, '280 podglądanych wędkarzy', '#241726', 38, 'middle')}</g>`, 214);
// stoper (sc. 1): tarcza zapełnia się co 10 sekund, liczba rośnie do 60
const STOPER = (kroki, top) => kroki.map(([od, dod, s]) => `<div style="position:absolute;left:760px;top:${top}px;width:230px" data-od="${od}"${dod ? ` data-do="${dod}"` : ''}><svg viewBox="0 0 230 250"><path d="M115 14V40M92 14H138" stroke="#241726" stroke-width="16" stroke-linecap="round"/><circle cx="115" cy="140" r="98" fill="#fffdf6" stroke="#241726" stroke-width="10"/>${s ? `<circle cx="115" cy="140" r="78" fill="none" stroke="${s >= 30 ? '#e0263b' : '#ffb400'}" stroke-width="18" stroke-dasharray="${490 * s / 60} 490" transform="rotate(-90 115 140)"/>` : ''}<text x="115" y="166" text-anchor="middle" font-family="Anton" font-size="76" fill="${s >= 30 ? '#b3192b' : '#241726'}">${s}</text></svg></div>`).join('');

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const K2 = (...K) => `<div class="kafle2" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const SC = {
  1: () => { POMOST(1); return `<div data-od=".05" data-do="3.05">${H('Ile trzymasz', 'rybę do zdjęcia?', .05, 'top:1210px')}</div><div data-od="3.15">${H('Minuta', 'na powietrzu', 3.15, 'top:1210px')}</div>${STOPER([[.05, .5, 0], [.5, 1, 10], [1, 1.5, 20], [1.5, 2, 30], [2, 2.5, 40], [2.5, 3, 50], [3, 0, 60]], 250)}`; },
  2: () => { WODA(2); return `${H('Pstrąg', 'tęczowy', .1)}${K2(['sred', 1.5, 'Najpierw', 'zmęczony'], ['zle', 3.6, 'Potem', 'na powietrzu'])}${zr('Ferguson i Tufts 1992')}`; },
  3: () => { WODA(3); return `${H('Ile ryb żyło', 'po 12 godzinach?', .1)}${tab('Ile na sto', 960, 1.7, T3())}${zr('Ferguson i Tufts 1992 (ryby zmęczone jak przy holu)')}`; },
  4: () => { WODA(4); return `${H('Na powietrzu', 'ryba się dusi', .1)}${tab('Tlen we krwi', 960, .6, T4())}${zr('Ferguson i Tufts 1992')}`; },
  5: () => { WODA(5); return `${H('Pstrąg źródlany:', 'ważne 10 sekund', .3)}<div class="chip" style="position:absolute;left:0;right:0;width:max-content;margin:0 auto;top:1025px;font:800 32px Inter;background:#241726;color:#ffd400;border-radius:40px;padding:10px 26px" data-od="3.2">traci równowagę (ryby od 33 cm)</div>${K2(['ok', 4.1, 'Do 10 sekund', 'rzadko'], ['zle', 4.5, 'Dłużej', 'częściej'])}${zr('Brownscombe i in. 2022')}`; },
  6: () => { WODA(6); return `${H('Szczupak', 'jest twardszy', .3)}${K2(['ok', 2.6, '5 minut na powietrzu', 'nie padł żaden'], ['sred', 6.4, 'Pierwsza godzina', 'mniej pływał'])}${zr('Arlinghaus i in. 2009 (obserwacja 3 tygodnie)')}`; },
  7: () => { WODA(7); return `${H('Karp wytrzymał', '10 minut', .1)}${K2(['ok', 1.8, 'Przez 2 miesiące', 'nie padł żaden'], ['sred', 4.6, 'Do 12 godzin', 'pływał mniej'])}${zr('Rapp i in. 2014')}`; },
  8: () => { WODA(8); return `${H('A sandacz?', 'Nie wiadomo', .4)}${K2(['sred', 2.8, 'Różnice', 'za małe'], ['ok', 4.9, 'Najmniej padło', 'niewyjętych'])}${zr('Arlinghaus i Hallermann 2007 (woda ok. 10°C)')}`; },
  9: () => { WODA(9); return `${H('Najgorsza jest', 'ciepła woda', .1)}${tab('4 minuty na powietrzu', 960, 3.05, T9())}${zr('Gingerich i in. 2007 (bass błękitnoskrzeli, 48 godzin)')}`; },
  10: () => { POMOST(10); return `${H('Ile trzymamy', 'naprawdę?', .1, 'top:1000px')}${tab('Pstrąg na powietrzu', 1250, 1.9, T10())}${zr('Lamansky i Meyer 2016')}`; },
  11: () => { POMOST(11); return `<div class="lista" style="top:1010px">${R('telefon', 'Najpierw telefon', 'ryba czeka w wodzie', .4)}${R('zegar', 'Liczę do 10', 'i wypuszczam', 3.4)}${R('termometr', 'Upał', 'zdjęcie tylko w wodzie', 5.6)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 7.8)}</div>${zr('zasada 10 sekund: Brownscombe i in. 2022')}`; },
  12: () => { WODA(12); return `${H('Dlaczego w upał', 'ryby nie biorą?', .1)}<div class="opis" style="top:560px;max-width:620px" data-od="2.6">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void NOC; void wskaz; void bezRoslin; void zylka; void rdestnice; void trzciny; void chmura; void goscie; void ryba2;
uruchom({ sceny: SC, liczba: 12, tytul: 'RYBIA NAUKA <b>#22</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
kadry: [[1, 4], [2, 5], [3, 8], [4, 6], [5, 6], [6, 8], [7, 6], [8, 7], [9, 8], [10, 7], [11, 9], [12, 5]] });
