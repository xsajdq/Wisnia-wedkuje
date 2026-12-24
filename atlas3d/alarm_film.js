// FILM „Rybia Nauka #13 – zapach, który ostrzega”
// Lektor i źródła: data/nauka/alarm.json, scenariusz: nauka/scenariusze/alarm.md.
// Światy: pomost pół na pół (sc. 11), pod wodą w dzień (pozostałe).
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [6.1, 8.8, 10.7, 7.8, 9.1, 11.1, 8.0, 12.2, 9.3, 11.5, 14.0, 9.1];
const DP = [6.1, 8.8, 10.7, 7.8, 9.1, 11.1, 8.0, 12.2, 9.3, 11.5, 14.0, 9.1];
const KOTW = null;
const { S0, T } = zegar(D, DP, KOTW);
let KL = null; const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
const ploc = w => ryba3d('ploc', w), SA = w => sandacz(w, { mina: 'spokojny' }), SZ = w => szczupak(w, { mina: 'spokojny' }), OK = w => okon3d(w, { mina: 'spokojny' });
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;
const drobiazgi = (x, z, ziarno, promien = 2.4) => drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien, ziarno });
const prosto = r => { const f = r.userData.ruch; r.userData.ruch = g => { const p = f(g); return { ...p, patrzNa: [p.x + 20, p.z] }; }; return r; };
const DZIEN = { ...LATO, wodaC: '#86d2c4', wodaG: '#43998f', wodaK: .06 };

const KA = (w = .15) => ryba3d('karas', w);
// =====================================================================================================
// POMOST PÓŁ NA PÓŁ (sc. 11)
// =====================================================================================================
const PM = [-20, 11.4], PMY = .65;
function POMOST(n) {
  nowaScena({ ...DZIEN, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[n - 1];
  KL = [[g0, [px - .7, .07, pz - 6.5], [px + .1, .12, pz]], [g0 + 15, [px - .45, .06, pz - 6.2], [px + .1, .1, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
  postaw(wedkarz3d(1.9, { kierunek: Math.PI, st: { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .1, kierWedki: [-.1, .5, 1], chwytWedki: [-.035, .59, .14] } }), px + .1, PMY, pz + .45);
}
// =====================================================================================================
// POD WODĄ
// =====================================================================================================
const STADO = [[-.3, .74, .0], [.1, .84, -.2], [.32, .66, .05], [-.02, .58, .12], [-.44, .56, -.25], [.5, .5, -.3]];
// stado: od chwili t ryby (co ok. 0,08 s jedna po drugiej) ruszają szybko ku dnu, miotają się i zbijają w grupę
function POPLOCH(mk, x, b, z, t, { dol = .3, ku = 0, sila = 1 } = {}) { return STADO.map(([dx, y, dz], i) => { const r = postaw(mk(i), x + dx, b + y, z + dz), t1 = t + .08 * ((i * 5) % 6), kx = ku + .52 * dx, ky = dol + .055 * (i % 4), kz = z + .7 * dz;
  r.userData.ruch = g => { const s = sm((g - t1) / .75), m = sila * sm((g - t1 - .2) / .5) * Math.exp(-Math.max(0, g - t1 - .6) / 1.9);
    return { x: lerp(x + dx, x + kx, s) + .03 * (1 - s) * Math.sin(.8 * g + 2 * i) + .07 * m * Math.sin(5.2 * (g - t1) + 1.7 * i), y: b + lerp(y, ky, s) + .015 * Math.sin(1.1 * g + 2 * i) + .035 * m * Math.sin(6.1 * (g - t1) + i), z: lerp(z + dz, kz, s), patrzNa: [x + 20, z + dz] }; }; return r; }); }
// chmurka zapachu: rozchodzi się powoli od punktu p(g)
const ZAPACH = (p, od, { N = 90, kolor = '#ffb04a', R0 = .5, tempo = .22, zycie = 7 } = {}) => chmura(N, (g, i, [a, b, c, d]) => { const w = g - od - 1.2 * d; if (w < 0 || w > zycie) return null; const q = p(od), R = Math.min(R0, .03 + tempo * w * (.35 + .65 * b)), f = 6.283 * a + .25 * w; return [q[0] + R * Math.cos(f) * 1.3, q[1] + R * .55 * Math.sin(f) + .02 * w, q[2] + .25 * R * (c - .5), Math.min(1, w * 3) * (1 - w / zycie) * (.6 + .8 * c)]; }, { kolor, r: .011, op: .75 });
function WODA(n) {
  nowaScena({ ...DZIEN, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = -23.0, z = -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]], tab = [2, 3, 5, 8, 10].includes(n);
  KL = tab ? [K(S0[n - 1], -.05, b + .85, 2.05, 0, b + .13), K(S0[n], .06, b + .85, 2.05, 0, b + .13)]
    : [K(S0[n - 1], -.06, b + .85, n === 1 || n === 4 ? 2.45 : 2.15, 0, b + .36), K(S0[n], .06, b + .85, n === 1 || n === 4 ? 2.3 : 2.05, 0, b + .36)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .25); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const G = goscie(n, S0, [x, b, z]), stoi = (mk, o) => G(mk, S0[n - 1] - 4, S0[n] + 9, { x: 0, y: .47, z: .1, dryf: .004, stoi: true, ...o });
  if (n === 1) { const t = T(1, 1.2), vx = 3.1, tor = g => x - 2.6 + vx * (g - t + .55), r = postaw(SZ(.24), tor(S0[0]), b + .62, z + .32); r.userData.ruch = g => ({ x: tor(g), y: b + .62 + .05 * Math.sin(1.3 * g), z: z + .32, patrzNa: [tor(g) + 20, z + .32] });
    POPLOCH(i => KA(.13 + .007 * (i % 3)), x, b, z, t + .1, { dol: .27 }); ZAPACH(() => [x + .1, b + .7, z + .15], t + .45, { R0: .6, tempo: .3 }); chmura(9, (g, i, [a, c, d]) => { const w = g - t - .4; if (w < 0) return null; return [x + .1 + .28 * (a - .3) * (1 - Math.exp(-2 * w)) + .03 * Math.sin(3 * w + 6 * d), b + .72 + .12 * (c - .5) - .045 * w, z + .2 + .1 * d, 1, 1.3, .5]; }, { kolor: '#f3e6b8', r: .013, op: 1 }); }
  if (n === 2 || n === 3) stoi(() => ploc(.15), { f: n });
  if (n === 4) { ZAPACH(() => [x - .1, b + .8, z + .1], T(4, 2.2), { R0: .75, tempo: .42 }); POPLOCH(i => KA(.125 + .006 * (i % 3)), x, b, z, T(4, 4), { dol: .33, sila: 1.25 }); }
  if (n === 5) stoi(() => KA(.19), { f: 3 });
  if (n === 6) { stoi(() => SZ(.26), { y: .62, f: 1 }); ZAPACH(() => [x + .1, b + .62, z + .1], T(6, .9), { N: 130, R0: .8, tempo: .16, zycie: 13 }); }
  if (n === 7) { const a = stoi(() => KA(.125), { x: -.27, y: .54, f: 1 }), c = stoi(() => KA(.125), { x: .25, y: .5, f: 4 }); const w0 = a.userData.wnetrze.scale.y; anim.push(() => { a.userData.wnetrze.scale.y = w0 * .76; }); const w1 = c.userData.wnetrze.scale.y; anim.push(g => { c.userData.wnetrze.scale.y = w1 * (.76 + .27 * sm((g - T(7, 3.2)) / 1.8)); }); }
  if (n === 8) stoi(() => SZ(.2), { f: 2 });
  if (n === 9) [[-.28, .72, .13], [.12, .8, .12], [-.02, .54, .14], [.2, .6, .12]].forEach(([dx, y, w], i) => stoi(() => ploc(w * .85), { x: dx, y, z: .08 * i - .15, f: i * 1.7, dryf: .004 })); if (n === 9) ZAPACH(() => [x + .1, b + .72, z + .1], T(9, 2.2), { R0: .8, tempo: .3, zycie: 8 });
  if (n === 10) stoi(() => ryba3d('karp', .19), { f: 3, y: .46 });
  if (n === 12) [[-.24, .68, .16], [.12, .58, .17], [-.1, .38, .15]].forEach(([dx, y, w], i) => stoi(() => ryba3d(['leszcz', 'karas', 'lin'][i], w), { x: dx, y, z: .1 * i - .15, f: i * 2, dryf: .008 }));
}

// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const PLAMKI = Array.from({ length: 11 }, (_, i) => `<ellipse cx="${14 + 7 * i}" cy="${i % 2 ? -1 : 1}" rx="2.6" ry="4.5" fill="#5b4a2c"/>`).join('');
// sc. 2: dwa akwaria – spokojne strzeble, po dodaniu wyciągu popłoch (ruch w animT2)
const STRZ = (id, x, y, l) => `<g id="${id}">${ryba2('klen', x, y, 1.05, { kol: '#c9b27a', pl: '#b07a4a', wn: PLAMKI, lustro: l })}</g>`;
const T2P = [[230, 130, 0], [420, 180, 1], [560, 110, 0], [300, 240, 1], [500, 255, 0]];
const T2 = () => RAMKA(`<rect width="810" height="360" fill="#fff3d6"/><rect x="60" y="50" width="690" height="280" rx="10" fill="#8fd3d6" stroke="#241726" stroke-width="7"/><rect x="64" y="292" width="682" height="34" fill="#c9a870"/><path d="M64 62 H746" stroke="#fff" stroke-width="7"/><g data-od="4.4"><path d="M392 6 h26 v34 l-13 22 l-13 -22z" fill="#fff" stroke="#241726" stroke-width="5"/><circle id="kap2" cx="405" cy="80" r="11" fill="#ff9d00"/><ellipse id="plama2" cx="405" cy="150" rx="10" ry="8" fill="#ff9d00" opacity=".4"/></g>${T2P.map(([x, y, l], i) => STRZ('s2' + i, x, y, l)).join('')}`, 360);
const animT2 = () => anim.push(g => { const t = T(2, 4.6), u = Math.max(0, g - t), k = Math.min(1, u / 2.2), E = (id, a, v) => document.getElementById(id)?.setAttribute(a, v); E('kap2', 'cy', 80 + 60 * Math.min(1, u / .5)); E('kap2', 'opacity', u > .5 ? 0 : 1); E('plama2', 'rx', 10 + 300 * k); E('plama2', 'ry', 8 + 95 * k); E('plama2', 'opacity', u < .4 ? 0 : .42 - .2 * k);
  const p = sm((g - T(2, 6.7)) / .7); T2P.forEach(([x, y, l], i) => { const s = l ? -1 : 1, dx = (1 - p) * 10 * Math.sin(.9 * g + i * 2) + p * 34 * Math.sin(4.3 * g + i * 2.4), dy = (1 - p) * 5 * Math.sin(1.2 * g + i) + p * ((262 - y) * .72 + 9 * Math.sin(5.1 * g + i * 1.8)); E('s2' + i, 'transform', `translate(${(dx * s).toFixed(1)} ${dy.toFixed(1)})`); }); });
// sc. 3: przekrój skóry – komórki alarmowe pękają po uszkodzeniu
const KOM = (x, y, r = 25) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffb04a" stroke="#8a4a00" stroke-width="5"/><circle cx="${x + 4}" cy="${y + 3}" r="${r * .32}" fill="#8a4a00"/>`;
const T3 = () => RAMKA(`<rect width="810" height="370" fill="#8fd3d6"/><path d="M0 150 Q100 138 200 150 T400 150 T600 150 T810 150 V370 H0Z" fill="#f3c6a4" stroke="#241726" stroke-width="6"/><path d="M0 272 Q200 262 400 272 T810 272 V370 H0Z" fill="#d98f73" stroke="#241726" stroke-width="5"/>${[[40, 180], [118, 176], [200, 182], [610, 180], [690, 178], [768, 182], [76, 246], [160, 250], [650, 250], [736, 246]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="27" ry="19" fill="#fbe0cb" stroke="#b98468" stroke-width="3.5"/>`).join('')}
  ${Txt(24, 48, 'woda', '#1d5a5c', 42)}${Txt(24, 344, 'skóra', '#fff', 42)}<g data-od="3.2">${KOM(120, 214)}${KOM(270, 216)}${KOM(545, 216)}${KOM(695, 214)}<g id="cale3">${KOM(360, 214)}${KOM(452, 214)}</g></g><g data-od="3.2">${Txt(786, 344, 'komórki alarmowe', '#fff', 42, 'end')}</g>
  <g data-od="6.6"><path d="M318 140 L352 196 L372 184 L396 244 L424 190 L446 206 L490 140Z" fill="#8fd3d6" stroke="#b3261e" stroke-width="7"/></g><g data-od="7.8">${[[372, 150, 11], [404, 116, 14], [440, 138, 10], [350, 92, 10], [462, 84, 13], [406, 62, 10], [502, 52, 9], [316, 54, 9], [540, 104, 8], [286, 108, 8]].map(([x, y, r], i) => `<circle id="z3${i}" cx="${x}" cy="${y}" r="${r}" fill="#ff9d00" stroke="#8a4a00" stroke-width="3"/>`).join('')}${Txt(786, 48, 'sygnał w wodzie', '#8a4a00', 42, 'end')}</g>`, 370);
const animT3 = () => anim.push(g => { document.getElementById('cale3')?.setAttribute('opacity', 1 - sm((g - T(3, 6.6)) / .3)); for (let i = 0; i < 10; i++) document.getElementById('z3' + i)?.setAttribute('transform', `translate(${(6 * Math.sin(1.3 * g + i * 2)).toFixed(1)} ${(6 * Math.cos(1.1 * g + i)).toFixed(1)})`); });
// sc. 5: głowa karasia, nerw węchowy z trzema wiązkami; jedna przecięta
const T5 = () => RAMKA(`<rect width="810" height="360" fill="#fff3d6"/><path d="M810 40 Q600 34 420 90 Q250 140 120 226 Q104 246 126 262 Q300 330 520 338 H810Z" fill="#d9a848" stroke="#241726" stroke-width="7"/><path d="M640 60 Q560 190 630 336" fill="none" stroke="#a87a38" stroke-width="7"/><circle cx="330" cy="222" r="30" fill="#fff" stroke="#241726" stroke-width="6"/><circle cx="330" cy="222" r="14" fill="#241726"/><ellipse cx="222" cy="186" rx="17" ry="11" fill="#241726"/>
  <g data-od="2.3"><path d="M700 112 Q640 86 570 104 Q556 140 600 154 Q672 164 700 146Z" fill="#f5b7c2" stroke="#8a3a4c" stroke-width="5"/>${Txt(640, 142, 'mózg', '#6a1f30', 34, 'middle')}<path d="M236 180 Q400 104 572 114" stroke="#8a3a4c" stroke-width="9" fill="none"/><path d="M238 186 Q400 122 574 130" stroke="#8a3a4c" stroke-width="9" fill="none"/><path d="M240 192 Q400 142 578 146" stroke="#8a3a4c" stroke-width="9" fill="none"/>${Txt(26, 150, 'nos', '#241726', 42)}<path d="M96 144 L200 180" stroke="#241726" stroke-width="5"/></g>
  <g data-od="3.2"><path d="M392 92 L432 134 M432 92 L392 134" stroke="#e0202a" stroke-width="11"/></g><g data-od="5.3"><rect x="24" y="24" width="310" height="62" rx="12" fill="#b3261e"/>${Txt(179, 70, 'alarm: brak reakcji', '#fff', 36, 'middle')}</g><g data-od="6.8"><rect x="470" y="270" width="316" height="62" rx="12" fill="#2f7a3a"/>${Txt(628, 315, 'jedzenie: reaguje', '#fff', 36, 'middle')}</g>`, 360);
// sc. 8: brania na przynęty z gąbką
const T8 = () => RAMKA(`<rect width="810" height="380" fill="#fff"/>${[['sama woda', 1, '#7fb6d8', 5.6], ['skóra innej ryby', 1, '#b9b3a4', 7.5], ['skóra karpiowatej', 7, '#ff9d00', 10.2]].map(([t, v, k, od], i) => `${Txt(30, 52 + 122 * i, t, '#241726', 42)}<g data-od="${od}"><rect x="30" y="${66 + 122 * i}" width="${92 * v}" height="44" rx="8" fill="${k}" stroke="#241726" stroke-width="5"/>${Txt(92 * v + 52, 104 + 122 * i, v, '#241726', 48)}</g>`).join('')}`, 380);
// sc. 10: karpie patrzą na hol innego karpia, po kilku godzinach omijają hak
const HAK = (x, y) => `<path d="M${x} ${y - 70} V${y} q0 30 -26 30 q-24 0 -24 -24 l-9 14 m9 -14 l12 9" fill="none" stroke="#241726" stroke-width="8"/><circle cx="${x}" cy="${y - 76}" r="7" fill="none" stroke="#241726" stroke-width="6"/>`;
const T10 = () => RAMKA(`<rect width="405" height="360" fill="#9ad6d8"/><rect x="405" width="405" height="360" fill="#bfe3c4"/><path d="M405 0 V360" stroke="#241726" stroke-width="6"/><g data-od="2.4">${Txt(202, 46, 'najpierw: świadek', '#241726', 38, 'middle')}<path d="M276 58 L254 138" stroke="#241726" stroke-width="4"/><g transform="rotate(-32 200 160)">${ryba2('karp', 116, 170, 1.35, { kol: '#d9a848' })}</g>${ryba2('karp', 60, 296, 1.25, { kol: '#c08f3c' })}${Txt(300, 322, 'patrzy', '#241726', 34, 'middle')}</g><g data-od="5.1">${Txt(607, 46, 'kilka godzin później', '#241726', 38, 'middle')}${HAK(730, 160)}<circle cx="682" cy="196" r="17" fill="#ffd84a" stroke="#241726" stroke-width="5"/><g id="k10">${ryba2('karp', 590, 250, 1.35, { kol: '#c08f3c', lustro: true })}</g></g><g data-od="6.1">${Txt(607, 334, 'omija hak', '#b3261e', 42, 'middle')}</g>`, 360);
const animT10 = () => anim.push(g => { document.getElementById('k10')?.setAttribute('transform', `translate(${(26 - 34 * sm((g - T(10, 5.9)) / 1.6)).toFixed(1)} ${(4 * Math.sin(1.4 * g)).toFixed(1)})`); });

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const SC = {
  1: () => { WODA(1); return `${H('Jedna rana', 'całe stado w panice', .05)}`; },
  2: () => { WODA(2); animT2(); return `${H('Karl von Frisch', '1938', .5)}${tab('Wyciąg ze skóry strzebli', 850, 3.4, T2())}${zr('Magurran i in. 1996, Proceedings of the Royal Society B')}`; },
  3: () => { WODA(3); animT3(); return `${H('Alarm', 'siedzi w skórze')}${tab('Skóra karpiowatej ryby', 850, 1.6, T3())}${zr('Wisenden i Thiel 2002, Environmental Biology of Fishes')}`; },
  4: () => { WODA(4); return `${H('Karasie', 'ruszyły na dno')}<div class="kafle2" style="top:1190px"><div class="sred" data-od="4.2"><span>Najpierw</span><b>ku dnu</b></div><div class="sred" data-od="6.2"><span>Potem</span><b>w grupie</b></div></div>${zr('Hamdani i in. 2000, Chemical Senses 25: 103')}`; },
  5: () => { WODA(5); return `${H('To węch', 'nie wzrok')}${tab('Jedna wiązka przecięta', 850, 2.1, T5())}${zr('Hamdani i in. 2000, Chemical Senses 25: 103')}`; },
  6: () => { WODA(6); return `${H('Szczupak', 'zdradza się sam')}<div class="kafle2" style="top:1050px"><div class="zle" data-od="6.0"><span>Zjadł ryby z alarmem</span><b>strach</b></div><div class="ok" data-od="8.7"><span>Zjadł ryby bez alarmu</span><b>spokój</b></div></div>${zr('Mathis i Smith 1993, Journal of Chemical Ecology')}`; },
  7: () => { WODA(7); return `${H('Karaś', 'rośnie wyższy')}<div class="kafle2" style="top:1010px"><div class="sred" data-od="1.7"><span>Bez szczupaka</span><b>smukły</b></div><div class="ok" data-od="2.9"><span>Czuje szczupaka</span><b>wysoki</b></div></div><div class="chip" style="top:1190px;left:0;right:0;width:max-content;margin:0 auto" data-od="5.3">trudniej go połknąć</div>${zr('Brönmark i Pettersson 1994, Oikos; Olsén i Bonow 2022, Ichthyological Research')}`; },
  8: () => { WODA(8); return `${H('Drapieżnik', 'też to czuje')}${tab('Liczba brań na przynętę', 850, 3.2, T8())}${zr('Wisenden i Thiel 2002, Environmental Biology of Fishes')}`; },
  9: () => { WODA(9); return `${H('W naturze', 'bywa różnie')}<div class="kafle2" style="top:1190px"><div class="sred" data-od="4.4"><span>Dzikie strzeble</span><b>nie uciekły</b></div><div class="sred" data-od="5.6"><span>Zachowanie</span><b>bez zmian</b></div></div>${zr('Magurran i in. 1996, Proceedings of the Royal Society B (na filmie: płocie)')}`; },
  10: () => { WODA(10); animT10(); return `${H('Karp', 'uczy się od innych')}${tab('Doświadczenie z karpiami', 850, 1.7, T10())}<div class="chip" style="top:1310px;left:0;right:0;width:max-content;margin:0 auto;font-size:36px" data-od="7.4">zapach czy wzrok? nie wiadomo</div>${zr('Lovén Wallerius i in. 2020, Transactions of the American Fisheries Society')}`; },
  11: () => { POMOST(11); return `<div class="lista" style="top:1010px">${R('kropla_wody', 'Mokre ręce', 'zanim dotknę ryby', 6.3)}${R('ok', 'Mokra mata', 'nie suchy piasek ani deski', 7.8)}${R('miejsce', 'Kawałek dalej', 'tam wypuszczam rybę', 9.4)}</div>${zr('mój wniosek, nie wynik badania')}`; },
  12: () => { WODA(12); return `${H('Tlen znika', 'w jedną noc', .1)}<div class="opis" style="top:1150px;max-width:620px" data-od="6.5">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void wskaz; void bezRoslin; void naRybie; void podpis;
uruchom({ sceny: SC, liczba: 12, tytul: 'RYBIA NAUKA <b>#13</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
  kadry: [[1, 1.5], [1, 4], [2, 8], [3, 9], [4, 6.5], [5, 8], [6, 9.5], [7, 6], [8, 11.7], [9, 6], [10, 9], [11, 11], [12, 7]] });
