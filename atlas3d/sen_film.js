// FILM „Rybia Nauka #20 – ryby nie śpią i pamiętają trzy sekundy? Dwa mity”
// Lektor i źródła: data/nauka/sen.json, scenariusz: nauka/scenariusze/sen.md.
// Światy: nocny i dzienny pomost pół na pół (sc. 1, 11), pod wodą nocą (2, 3, 4, 10) i w dzień (pozostałe).
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, PRZYNETY, zylka, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, toon, otoczka, mietus3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [5.8, 8.9, 6.8, 9.6, 9.6, 7.1, 7.0, 7.8, 8.9, 10.5, 9.9, 6.3];
const DP = [5.8, 8.9, 6.8, 9.6, 9.6, 7.1, 7.0, 7.8, 8.9, 10.5, 9.9, 6.3];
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
const NOCNA = { ...LATO, ...NOC, niebo: ['#0f1840', '#26376e', '#56679e'], trawa: '#3f5c3c', wodaC: '#3f76a0', wodaG: '#183f60', wodaK: .08, hemiG: '#a9bdf0', hemiD: '#4a5674', hemiI: 1.0, slonceI: .9, przyciemnij: { jasnosc: 1.3, kolor: '#b9c6f0' } };
const KP = w => ryba3d('karp', w);
// ryba wpływa z prawej, zawisa i kołysze się lekko w miejscu; po `odplywa` rusza w lewo
const STOI = (r, x, y, z, { wejdzie = null, odplywa = null, f = 0 } = {}) => { r.userData.bezKolizji = true; postaw(r, x, y, z);
  r.userData.ruch = g => { let X = x + .012 * Math.sin(.55 * g + f); if (wejdzie !== null) { const u = g - wejdzie + .1; X += 1.5 * Math.exp(-.5 * (u + Math.sqrt(u * u + .5)) / .85); } if (odplywa !== null) { const u = Math.max(0, g - odplywa); X -= .75 * (Math.sqrt(u * u + .16) - .4); }
    return { x: X, y: y + .008 * Math.sin(.9 * g + 2 * f), z, patrzNa: [X - 20, z] }; }; return r; };
const PM = [-20, 11.4], PMY = .65;
function POMOST(n) {
  nowaScena({ ...(n === 1 ? NOCNA : DZIEN), seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[n - 1];
  KL = [[g0, [px - .5, .07, pz - 6.4], [px + .1, .12, pz]], [g0 + 15, [px - .2, .06, pz - 6.1], [px + .1, .1, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
  const w = postaw(wedkarz3d(1.9, { kierunek: Math.PI, st: { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .15, kierWedki: [-.1, .5, 1], chwytWedki: [-.035, .59, .14] } }), px + .1, PMY, pz + .45);
  if (n === 1) { const bx = px + .44, bz = pz - 4; PRZ((g) => [bx + .012 * Math.sin(.6 * g), -.15 + .01 * Math.sin(1.1 * g), bz], () => w.userData.postac.czubek());
    STOI(OK(.115), px + .02, -.2, bz, { f: 1 }); STOI(OK(.095), px - .3, -.13, bz + .1, { f: 3 }); }
}
// twister na żyłce od szczytówki; poz(g) = środek przynęty
function PRZ(poz, szczyt) { const k = PRZYNETY.twister({ dl: .11 }); k.traverse(o => o.layers.set(POSTACIE)); scene.add(k); const nos = k.userData.przyneta.nos.clone(), v = new THREE.Vector3();
  const lin = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 16 }, () => new THREE.Vector3())), new THREE.LineBasicMaterial({ color: '#e8f4f2' })); lin.frustumCulled = false; lin.layers.set(NOINK); scene.add(lin);
  anim.push(g => { const p = poz(g), c = szczyt(); k.position.set(...p); k.userData.przyneta.anim(g, { predkosc: .35 }); k.updateMatrixWorld(true); k.localToWorld(v.copy(nos)); const a = lin.geometry.attributes.position; for (let i = 0; i < 16; i++) { const u = i / 15; a.setXYZ(i, lerp(v.x, c.x, u), lerp(v.y, c.y, u) - .1 * Math.sin(Math.PI * u), lerp(v.z, c.z, u)); } a.needsUpdate = true; }); }
// ryba, która nie staje: równy tor w lewo po łagodnej fali
const PLYNIE = (r, x0, y, z, t0, v, f = 0) => { r.userData.bezKolizji = true; postaw(r, x0, y, z); r.userData.ruch = g => { const X = x0 - v * (g - t0), Y = y + .03 * Math.sin(.8 * g + f); return { x: X, y: Y, z: z + .05 * Math.sin(.5 * g + f), patrzNa: [X - 20, z] }; }; return r; };
function WODA(n) {
  const noc = [2, 3, 4, 10].includes(n);
  nowaScena({ ...(noc ? NOCNA : DZIEN), seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = -23.0, z = -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]];
  KL = [K(S0[n - 1], -.06, b + .85, 2.15, 0, b + .36), K(S0[n], .06, b + .85, 2.05, 0, b + .36)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); if (!noc) promienie(5, .25); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const od = t => T(n, t), L = (mk, w, dx, y, dz, o) => STOI(mk(w), x + dx, b + y, z + dz, o), LI = w => ryba3d('lin', w), WZ = w => ryba3d('wzdrega', w);
  if (n === 2) { L(OK, .2, -.05, .62, .12, {}); L(OK, .15, .16, .42, 0, { f: 2 }); }
  if (n === 3) { const a = L(OK, .27, .08, .55, .15, { f: 1 }); podpis(a, 'oko bez powieki', -10, 190, 2.4, 90, -.09, .02); }
  if (n === 4) L(OK, .19, -.03, .69, .12, { f: 1 });
  if (n === 5) { L(LI, .2, -.03, .68, .12, {}); }
  if (n === 6) { const w = PLYNIE(WZ(.17), x + .42, b + .7, z + .1, od(0), .09); podpis(w, 'wzdręga', 0, 120, .8, 90, -.5, -.1); }
  if (n === 7) [[.13, .5, .72, .1, .24], [.12, .95, .62, 0, .25], [.13, 1.35, .74, .05, .24], [.12, 1.75, .64, .12, .25], [.13, .1, .62, .0, .24]].forEach(([w, dx, y, dz, v], i) => PLYNIE(ryba3d('ukleja', w * .62), x + dx, b + y, z + dz, od(0), v, i * 1.7));
  if (n === 8) { L(KP, .24, -.02, .62, .1, { wejdzie: od(2.6) }); }
  if (n === 10) { L(OK, .16, -.15, .72, .1, { f: 1 }); L(OK, .13, .2, .66, 0, { f: 3 }); }
  if (n === 12) L(KP, .23, -.02, .36, .1, { wejdzie: od(.1) });
}
// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const TLO = '<rect width="810" height="400" fill="#fff8e6"/>', LIN = y => `<path d="M30 ${y}H780" stroke="#e8d8b0" stroke-width="5"/>`;
const SLON = (x, y, r = 30) => `<g stroke="#241726" stroke-width="5"><circle cx="${x}" cy="${y}" r="${r}" fill="#ffcf33"/></g>`, KSIE = (x, y, r = 30) => `<path d="M${x + r * .5} ${y - r * .86}A${r} ${r} 0 1 0 ${x + r * .5} ${y + r * .86}A${r * .8} ${r * .8} 0 1 1 ${x + r * .5} ${y - r * .86}Z" fill="#cfd9f0" stroke="#241726" stroke-width="5"/>`;
const PAS = (x, y, w, c, k) => `<rect x="${x}" y="${y}" width="${c}" height="60" rx="10" fill="#efe3c4" stroke="#241726" stroke-width="6"/><rect x="${x}" y="${y}" width="${w}" height="60" rx="10" fill="${k}" stroke="#241726" stroke-width="6"/>`;
// sc. 5: 80% dnia (9,6 h) i 40% nocy (4,8 h) przy cyklu 12/12 h
const T5 = () => RAMKA(`${TLO}<g data-od="2.6">${SLON(70, 84)}${PAS(124, 54, 440 * .8, 440, '#8fd08a')}${Txt(594, 104, '80% dnia', '#241726', 50)}</g><g data-od="4.3">${KSIE(70, 190)}${PAS(124, 160, 440 * .4, 440, '#8fb2c4')}${Txt(594, 210, '40% nocy', '#241726', 50)}</g>${LIN(256)}<g data-od="6.4">${Txt(405, 322, 'drzemki po 10–20 minut', '#c0301a', 50, 'middle')}</g>`, 350);
const WI = (y, od, n, h, i) => `<g data-od="${od}">${Txt(36, y, n, '#241726', 50)}${i}${Txt(774, y, h, '#c0301a', 54, 'end')}</g>`;
const T6 = () => RAMKA(`${TLO}${WI(76, .5, 'lin', 'ok. 14 h', SLON(330, 58, 25))}${LIN(108)}${WI(180, .5, 'okoń', '5–10 h', KSIE(330, 162, 25))}${LIN(212)}${WI(284, 1.4, 'wzdręga', '1–3 h', KSIE(330, 266, 25))}`, 320);
// tuńczyk i makrela (sylwetki rysunkowe, głowa w lewo)
const TUN = (x, y, s, kg, kb, pas = '') => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#241726" stroke-width="3.4" stroke-linejoin="round"><path d="M196 0L226 -34Q214 0 226 34Z" fill="${kg}"/><path d="M84 -28L98 -50L108 -26Z M112 -24L134 -44L132 -18Z M112 24L134 44L132 18Z" fill="${kg}"/><path d="M0 4Q30 -30 92 -30Q160 -26 200 -3L200 3Q160 26 92 30Q30 32 0 4Z" fill="${kb}"/><path d="M0 4Q30 -30 92 -30Q160 -26 200 -3Q150 -8 92 -6Q40 -6 0 4Z" fill="${kg}"/>${pas}<path d="M56 4Q78 2 92 12Q74 16 56 4Z" fill="${kg}"/><circle cx="26" cy="-3" r="6.5" fill="#fff6d8"/><circle cx="25" cy="-3" r="2.8" fill="#241726" stroke="none"/></g>`;
const PASKI = Array.from({ length: 11 }, (_, i) => `<path d="M${60 + i * 12} ${-26 + Math.abs(i - 3) * .9}q6 8 0 16" fill="none" stroke="#1d3a44" stroke-width="4"/>`).join('');
const T7 = () => RAMKA(`${TLO}<g data-od="2.3">${TUN(50, 92, 1.35, '#2f4f78', '#d5dfe6')}${Txt(196, 200, 'tuńczyk', '#241726', 50, 'middle')}</g><g data-od="2.9">${TUN(455, 92, 1.3, '#3f8a86', '#e4ecec', PASKI)}${Txt(600, 200, 'makrela', '#241726', 50, 'middle')}</g>${LIN(228)}<g data-od="3.9">${Txt(405, 292, 'nie stają nigdy', '#c0301a', 54, 'middle')}</g>`, 320);
// sc. 9: 50% ryb chowało się przed siatką, 11 miesięcy po złapaniu
const SIAT = (x, y, w, h) => `<g stroke="#5c6870" stroke-width="4" fill="none"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" stroke="#241726" stroke-width="6" fill="#dfeef2"/>${Array.from({ length: 6 }, (_, i) => `<path d="M${x + (i + 1) * w / 7} ${y}V${y + h}"/>`).join('')}${Array.from({ length: 4 }, (_, i) => `<path d="M${x} ${y + (i + 1) * h / 5}H${x + w}"/>`).join('')}</g>`;
const CZY = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#241726" stroke-width="3.4" stroke-linejoin="round"><path d="M112 -8L140 -20V20L112 8Z" fill="#8fd0f0"/><path d="M0 2Q20 -17 62 -17Q98 -15 118 -7V7Q98 15 62 17Q20 17 0 2Z" fill="#9fdcf6"/><path d="M4 1Q40 -8 70 -7L138 -14V14L70 6Q40 4 4 3Z" fill="#241726" stroke="none"/><circle cx="19" cy="-3" r="5" fill="#fff6d8"/><circle cx="18" cy="-3" r="2.2" fill="#241726" stroke="none"/></g>`;
const T9 = () => RAMKA(`${TLO}${CZY(480, 92, 1.9)}${Txt(612, 176, 'z rafy koralowej', '#241726', 40, 'middle')}<g data-od="3.9">${SIAT(50, 40, 300, 130)}</g>${LIN(206)}<g data-od="2.7">${Txt(36, 278, 'po 11 miesiącach', '#241726', 50)}</g><g data-od="4.6">${Txt(774, 278, 'połowa się chowa', '#c0301a', 50, 'end')}</g>`, 310);
// sc. 10: średnia liczba błędów pierwszego dnia (11,0 i 3,x; 40 px = 1 błąd)
const T10 = () => RAMKA(`${TLO}<g data-od="5.6">${Txt(36, 56, 'budzone światłem', '#241726', 46)}<rect x="36" y="72" width="440" height="62" rx="10" fill="#f08a5a" stroke="#241726" stroke-width="6"/>${Txt(500, 122, '11 błędów', '#c0301a', 54)}</g>${LIN(164)}<g data-od="7.6">${Txt(36, 222, 'wyspane', '#241726', 46)}<rect x="36" y="238" width="${(3.2 * 40).toFixed(0)}" height="62" rx="10" fill="#8fd08a" stroke="#241726" stroke-width="6"/>${Txt(214, 288, 'ok. 3 błędy', '#241726', 54)}</g>`, 330);

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const K2 = (...K) => `<div class="kafle2" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const SC = {
  1: () => { POMOST(1); return `<div data-od=".05" data-do="2.6">${H('Nie czekaj', 'na nią w nocy', .05, 'top:1290px')}</div><div data-od="2.7">${H('Ona wtedy śpi', 'nawet 10 godzin', 2.7, 'top:1290px')}</div>`; },
  2: () => { WODA(2); return `${H('Okoń odpoczywa', 'tylko w nocy', .1)}${K2(['sred', 1.1, 'W akwarium', '10 okoni'], ['ok', 5.8, 'Na dobę', '5–10 godzin'])}${zr('Siegmund, za: Campbell i Tobler 1984')}`; },
  3: () => { WODA(3); return `${H('Skąd wiadomo,', 'że śpi?', .1)}${zr('Wikipedia: Sleep in fish')}`; },
  4: () => { WODA(4); return `${H('Po czym poznać', 'sen ryby', .1)}<div class="lista" style="top:1000px">${R('stopa', 'Nieruchomieje', 'o swojej porze', 1.7)}${R('miejsce', 'Swoje miejsce', 'albo swoja pozycja', 3.2)}${R('dymek', 'Słabiej reaguje', 'na otoczenie', 4.1)}${R('ok', 'Szybko się budzi', 'to nie odrętwienie', 5.9)}</div>${zr('Norman i in. 2024; Campbell i Tobler 1984')}`; },
  5: () => { WODA(5); return `${H('Lin robi', 'odwrotnie', .1)}${tab('Kiedy lin odpoczywa', 960, 2.45, T5())}${zr('Peyrethon, za: Campbell i Tobler 1984')}`; },
  6: () => { WODA(6); return `${H('Wzdręga', 'prawie nie śpi', .3)}${tab('Odpoczynek na dobę', 960, .4, T6())}${zr('Campbell i Tobler 1984 (przegląd)')}`; },
  7: () => { WODA(7); return `${H('Są ryby,', 'które nie stają', .1)}${tab('Ciągle w ruchu', 960, 2, T7())}${zr('Norman i in. 2024; Wikipedia')}`; },
  8: () => { WODA(8); return `${H('Trzy sekundy', 'pamięci? Bajka', .8)}${K2(['ok', 3.5, 'Karp ostrożny wobec haczyka', 'po 7 miesiącach'])}${zr('Czapla i in. 2023')}`; },
  9: () => { WODA(9); return `${H('Pamięta', '11 miesięcy', 1.5)}${tab('Wargatek czyściciel', 640, .3, T9())}${zr('Triki i Bshary 2019, Ethology')}`; },
  10: () => { WODA(10); return `${H('Niewyspana', 'gorzej się uczy', 2.2)}${tab('Pierwszy dzień nauki', 960, 5, T10())}${zr('Sowersby i in. 2025 (12 wargatków)')}`; },
  11: () => { POMOST(11); return `<div class="lista" style="top:1010px">${R('slonce', 'Okoń', 'szukam w dzień', 2)}${R('swit', 'Lin', 'od wieczora do rana', 3.5)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 7.1)}</div>${zr('rady: mój wniosek z badań')}`; },
  12: () => { WODA(12); return `${H('Ile ryb', 'przeżywa?', .1)}<div class="opis" style="top:560px;max-width:620px" data-od="2.6">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void wskaz; void bezRoslin; void zylka; void rdestnice; void trzciny; void chmura; void goscie; void ryba2;
uruchom({ sceny: SC, liczba: 12, tytul: 'RYBIA NAUKA <b>#20</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
  kadry: [[1, 4], [2, 7], [3, 4], [4, 7], [5, 8], [6, 5], [7, 5], [8, 6], [9, 7], [10, 9], [11, 8], [12, 5]] });
