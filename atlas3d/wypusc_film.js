// FILM „Rybia Nauka #21 – ile ryb przeżywa złów i wypuść?”
// Lektor i źródła: data/nauka/wypusc.json, scenariusz: nauka/scenariusze/wypusc.md.
// Światy: pomost pół na pół (sc. 1, 11), pod wodą w dzień (pozostałe).
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, PRZYNETY, zylka, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, toon, otoczka, mietus3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [7.0, 8.0, 7.6, 5.4, 8.5, 6.5, 8.0, 9.6, 9.9, 7.8, 8.8, 6.6];
const DP = [7.0, 8.0, 7.6, 5.4, 8.5, 6.5, 8.0, 9.6, 9.9, 7.8, 8.8, 6.6];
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
const KP = w => ryba3d('karp', w);
// ryba wpływa z prawej, zawisa i kołysze się lekko w miejscu; po `odplywa` rusza w lewo
const STOI = (r, x, y, z, { wejdzie = null, odplywa = null, f = 0 } = {}) => { r.userData.bezKolizji = true; postaw(r, x, y, z);
  r.userData.ruch = g => { let X = x + .012 * Math.sin(.55 * g + f); if (wejdzie !== null) { const u = g - wejdzie + .1; X += 1.5 * Math.exp(-.5 * (u + Math.sqrt(u * u + .5)) / .85); } if (odplywa !== null) { const u = Math.max(0, g - odplywa); X -= .75 * (Math.sqrt(u * u + .16) - .4); }
    return { x: X, y: y + .008 * Math.sin(.9 * g + 2 * f), z, patrzNa: [X - 20, z] }; }; return r; };
const PM = [-20, 11.4], PMY = .65;
function POMOST(n) {
  nowaScena({ ...DZIEN, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[n - 1];
  KL = [[g0, [px - .5, .07, pz - 6.4], [px + .1, .12, pz]], [g0 + 15, [px - .2, .06, pz - 6.1], [px + .1, .1, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
  const w = postaw(wedkarz3d(1.9, { kierunek: Math.PI, st: { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .15, kierWedki: [-.1, .5, 1], chwytWedki: [-.035, .59, .14] } }), px + .1, PMY, pz + .45);
  if (n === 1) PLYNIE(SA(.17), px + .34, -.17, pz - 4, S0[0], .05);
}
// ryba, która nie staje: równy tor w lewo po łagodnej fali
const PLYNIE = (r, x0, y, z, t0, v, f = 0) => { r.userData.bezKolizji = true; postaw(r, x0, y, z); r.userData.ruch = g => { const X = x0 - v * (g - t0), Y = y + .03 * Math.sin(.8 * g + f); return { x: X, y: Y, z: z + .05 * Math.sin(.5 * g + f), patrzNa: [X - 20, z] }; }; return r; };
// żyłka od punktu na rybie (haka) w górę, poza kadr
const HAK = (r, fx, fy) => { const o = naRybie(r, fx, fy), v = new THREE.Vector3(), lin = new THREE.Line(new THREE.BufferGeometry().setFromPoints([v.clone(), v.clone()]), new THREE.LineBasicMaterial({ color: '#eef8f6' })); lin.frustumCulled = false; lin.layers.set(NOINK); scene.add(lin);
  anim.push(() => { o.updateWorldMatrix?.(true, false); o.getWorldPosition(v); const a = lin.geometry.attributes.position; a.setXYZ(0, v.x, v.y, v.z); a.setXYZ(1, v.x - .5, v.y + 1.4, v.z + .1); a.needsUpdate = true; }); };
// przynęta wisząca na pionowej żyłce, lekko prowadzona
const WISI = (typ, dl, x, y, z, f) => { const k = PRZYNETY[typ]({ dl }); k.traverse(o => o.layers.set(POSTACIE)); scene.add(k); const nos = k.userData.przyneta.nos.clone(), v = new THREE.Vector3(), lin = new THREE.Line(new THREE.BufferGeometry().setFromPoints([v.clone(), v.clone()]), new THREE.LineBasicMaterial({ color: '#eef8f6' })); lin.frustumCulled = false; lin.layers.set(NOINK); scene.add(lin);
  anim.push(g => { k.position.set(x + .01 * Math.sin(.8 * g + f), y + .012 * Math.sin(1.1 * g + f), z); k.userData.przyneta.anim(g, { predkosc: .6 }); k.updateMatrixWorld(true); k.localToWorld(v.copy(nos)); const a = lin.geometry.attributes.position; a.setXYZ(0, v.x, v.y, v.z); a.setXYZ(1, v.x - .25, v.y + 1.4, v.z); a.needsUpdate = true; }); };
function WODA(n) {
  nowaScena({ ...DZIEN, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = -23.0, z = -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]];
  KL = [K(S0[n - 1], -.06, b + .85, 2.15, 0, b + .36), K(S0[n], .06, b + .85, 2.05, 0, b + .36)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .25); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const od = t => T(n, t), L = (r, dx, y, dz, o = {}) => STOI(r, x + dx, b + y, z + dz, o);
  if (n === 2) { L(SA(.2), -.06, .64, .12); L(SA(.15), .16, .42, 0, { f: 2 }); }
  if (n === 3) { const r = L(SA(.2), -.02, .62, .12); HAK(r, 0, 0); podpis(r, 'hak głęboko, w przełyku', 0, 150, 1.9, 90, -.2, 0); }
  if (n === 4) { const r = L(SA(.2), -.02, .62, .12, { f: 2 }); HAK(r, 0, 0); podpis(r, 'hak w pysku', 0, 150, 1.0, 90, -.01, 0); }
  if (n === 5) { L(SA(.2), -.03, .62, .12, { f: 1 }); }
  if (n === 6) L(SZ(.17), -.04, .68, .1, { wejdzie: od(-.2) });
  if (n === 7) { WISI('ripper', .19, x - .16, b + .76, z + .2, 0); WISI('wahadlowka', .19, x - .16, b + .54, z + .2, 1); WISI('obrotowka', .19, x + .24, b + .76, z + .2, 2); WISI('wobler', .19, x + .24, b + .54, z + .2, 3); }
  if (n === 8) { L(OK(.17), -.17, .7, .15, { f: 1 }); L(KP(.2), .12, .46, 0, { wejdzie: od(-.4), f: 3 }); }
  if (n === 9) { L(ryba3d('klen', .16), -.1, .72, .1); L(ryba3d('lin', .15), .2, .6, 0, { f: 2 }); }
  if (n === 10) L(ryba3d('brzana', .17), -.03, .7, .1);
  if (n === 12) L(OK(.22), -.02, .38, .1, { wejdzie: od(-.3) });
}
// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const TLO = '<rect width="810" height="400" fill="#fff8e6"/>';
// rybki policzone jedna po drugiej; `padlo` pierwszych na czerwono z krzyżykiem
const RYBKA = (x, y, s, zle) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0Q14 -13 34 -11Q48 -8 56 -2L70 -12V12L56 2Q48 8 34 11Q14 13 0 0Z" fill="${zle ? '#f08a7a' : '#8fd08a'}" stroke="#241726" stroke-width="4" stroke-linejoin="round"/><circle cx="13" cy="-2" r="3" fill="#241726"/>${zle ? '<path d="M22 -14L50 14M50 -14L22 14" stroke="#c0301a" stroke-width="6" stroke-linecap="round"/>' : ''}</g>`;
const SIATKA = (n, padlo, kol, x0, y0, dx, dy, s) => Array.from({ length: n }, (_, i) => RYBKA(x0 + (i % kol) * dx, y0 + Math.floor(i / kol) * dy, s, i < padlo)).join('');
const PODP = (y, od, a, b) => `<g data-od="${od}">${Txt(36, y, a, '#241726', 46)}${Txt(774, y, b, '#c0301a', 54, 'end')}</g>`;
const T3 = () => RAMKA(`${TLO}<g data-od="3.2">${SIATKA(25, 0, 9, 34, 42, 85, 62, 1)}</g><g data-od="5.6">${SIATKA(22, 22, 9, 34, 42, 85, 62, 1)}</g>${PODP(260, 5.6, 'padło', '22 z 25')}`, 290);
const T4 = () => RAMKA(`${TLO}<g data-od=".4">${SIATKA(31, 0, 11, 24, 42, 70, 62, .82)}</g><g data-od="3.1">${SIATKA(5, 5, 11, 24, 42, 70, 62, .82)}</g>${PODP(260, 3.1, 'padło', '5 z 31')}`, 290);
const T6 = () => RAMKA(`${TLO}<g data-od="1.7">${SIATKA(100, 0, 20, 22, 26, 38.4, 42, .45)}</g><g data-od="4.1">${SIATKA(2, 2, 20, 22, 26, 38.4, 42, .45)}</g>${PODP(278, 4.1, 'padło średnio', '2 na 100')}`, 308);
// sc. 9: oś 0–100%, 7 px = 1%
const X9 = p => 55 + 7 * p, T9 = () => RAMKA(`${TLO}<rect x="55" y="96" width="700" height="44" rx="10" fill="#efe3c4" stroke="#241726" stroke-width="6"/><g data-od="3.8"><rect x="55" y="96" width="665" height="44" rx="10" fill="#f6b48a" stroke="#241726" stroke-width="6"/>${Txt(58, 76, '0%', '#241726', 44)}${Txt(720, 76, '95%', '#241726', 44, 'end')}</g><g data-od="6.2"><path d="M${X9(11)} 84V152" stroke="#c0301a" stroke-width="12" stroke-linecap="round"/><path d="M${X9(11)} 160V196" stroke="#241726" stroke-width="5"/>${Txt(X9(11) - 40, 240, 'środkowy wynik: 11%', '#c0301a', 54)}</g>`, 270);

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const K2 = (...K) => `<div class="kafle2" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const SC = {
  1: () => { POMOST(1); return `<div data-od=".05" data-do="2.6">${H('Wypuszczasz.', 'Przeżyje?', .05, 'top:1290px')}</div><div data-od="2.7">${H('Połknęła hak?', '9 na 10 padło', 2.7, 'top:1290px')}</div>`; },
  2: () => { WODA(2); return `${H('To sandacz,', 'a właściwie 56', .1)}${K2(['sred', 1.4, 'Złowiono', '56 sandaczy'], ['ok', 5.3, 'Obserwacja', '3 doby'])}${zr('Akça i in. 2025 (Turcja)')}`; },
  3: () => { WODA(3); return `${H('Połknęła hak', 'głęboko', .4)}${tab('25 sandaczy', 960, 2.9, T3())}${zr('Akça i in. 2025 (haki zwykłe i okrągłe razem)')}`; },
  4: () => { WODA(4); return `${H('Zacięta', 'w pysku', .1)}${tab('31 sandaczy', 960, .1, T4())}${zr('Akça i in. 2025 (haki zwykłe i okrągłe razem)')}`; },
  5: () => { WODA(5); return `${H('Ale to była', 'bardzo ciepła woda', .1)}${K2(['zle', 1.6, 'Woda w badaniu', '21–32°C'])}${zr('Akça i in. 2025')}`; },
  6: () => { WODA(6); return `${H('A szczupak?', 'Dużo lepiej', .7)}${tab('Zaraz po złowieniu', 960, 1.7, T6())}${zr('Arlinghaus i in. 2008 (2,4 ± 1,5%)')}`; },
  7: () => { WODA(7); return `${H('Gdzie siedzi', 'hak u szczupaka?', .1)}${K2(['zle', 2.5, 'Częściej', 'głęboko'], ['ok', 5.2, 'Rzadziej', 'głęboko'])}${zr('Arlinghaus i in. 2008')}`; },
  8: () => { WODA(8); return `${H('Okoń i karp', 'przeżywały', .3)}${K2(['ok', 3.2, 'Złowione', 'nie ginęły częściej'], ['sred', 6.5, 'Okoń wraca do siebie', 'ok. 7 dni'])}${zr('Rieble i in. 2026')}`; },
  9: () => { WODA(9); return `${H('Od zera', 'do 95 procent', 3.5)}${tab('Ile wypuszczonych ryb padło', 960, 1.7, T9())}${zr('Bartholomew i Bohnsack 2005 (274 wyniki, wiele gatunków)')}`; },
  10: () => { WODA(10); return `${H('Co szkodzi', 'najbardziej', .1)}<div class="lista" style="top:1000px">${R('miejsce', 'Hak głęboko', 'i wyjmowanie go stamtąd', 1)}${R('termometr', 'Ciepła woda', 'latem ostrożniej', 3.8)}${R('zegar', 'Długi hol', 'ryba się męczy', 4.4)}${R('dlon', 'Trzymanie w ręku', 'im krócej, tym lepiej', 5.3)}</div>${zr('Bartholomew i Bohnsack 2005')}`; },
  11: () => { POMOST(11); return `<div class="lista" style="top:1010px">${R('przyneta', 'Zacinam od razu', 'zanim połknie', .4)}${R('lina', 'Połknęła?', 'przecinam żyłkę przy pysku', 3.5)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 5.9)}</div>${zr('rady: mój wniosek z badań')}`; },
  12: () => { WODA(12); return `${H('Ile masz czasu', 'na zdjęcie?', .1)}<div class="opis" style="top:560px;max-width:620px" data-od="2.9">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void NOC; void wskaz; void bezRoslin; void zylka; void rdestnice; void trzciny; void chmura; void goscie; void ryba2;
uruchom({ sceny: SC, liczba: 12, tytul: 'RYBIA NAUKA <b>#21</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
  kadry: [[1, 4], [2, 7], [3, 7], [4, 4], [5, 5], [6, 5], [7, 6], [8, 8], [9, 8], [10, 7], [11, 7], [12, 5]] });
