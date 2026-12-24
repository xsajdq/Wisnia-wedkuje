// FILM „Rybia Nauka #14 – jedna noc bez tlenu”
// Lektor i źródła: data/nauka/tlen.json, scenariusz: nauka/scenariusze/tlen.md.
// Światy: pomost pół na pół (sc. 1 świt, 7 ulewa, 8 świt, 11 dzień), pod wodą (pozostałe; dzień → zmierzch → noc).
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, DESZCZ, deszcz, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [5.8, 10.0, 6.6, 8.3, 8.6, 9.8, 11.8, 9.4, 7.0, 10.6, 11.8, 7.9];
const DP = [5.8, 10.0, 6.6, 8.3, 8.6, 9.8, 11.8, 9.4, 7.0, 10.6, 11.8, 7.9];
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
const SWIT = { ...ZMROK, niebo: ['#5a78b8', '#e0a08a', '#ffd08a'], trawa: '#5f7a48', wodaC: '#6aa6b0', wodaG: '#2f6678', hemiI: 1.15, slonceI: 1.3, przyciemnij: { jasnosc: 1.1, kolor: '#ead8e0' } };
const ZAKWIT = { ...LATO, wodaC: '#9cc46a', wodaG: '#5a8038', wodaK: .1 }, ULEWA = { ...LATO, ...DESZCZ, wodaC: '#a08a5c', wodaG: '#6a5530', wodaK: .11 };
const KA = (w = .15) => ryba3d('karas', w), KP = (w = .2) => ryba3d('karp', w), LE = (w = .2) => ryba3d('leszcz', w);
// =====================================================================================================
// PRZY TAFLI, PÓŁ NA PÓŁ (sc. 1, 7, 8, 11)
// =====================================================================================================
const PM = [-20, 11.4], PMY = .65, PORA_P = { 1: SWIT, 7: ULEWA, 8: SWIT, 11: DZIEN };
// ryba łykająca powietrze: pysk przy samej tafli, ciało ukośnie w dół; co chwilę mocniej podnosi pysk
const LYKA = (r, x, z, y, f, kier = 1) => { r.userData.bezKolizji = true; r.userData.ruch = g => ({ x: x + .03 * Math.sin(.4 * g + f), y: y + .012 * Math.sin(2.1 * g + f), z: z + .02 * Math.sin(.31 * g + 2 * f), patrzNa: [x + 20 * kier, z] }); anim.push(g => { r.userData.wnetrze.rotation.z = .42 + .05 * Math.sin(2.1 * g + f + 1); }); return r; };
const KREGI = (x, z, okres, f) => { for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 40), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(x, .012, z); m.layers.set(NOINK); m.renderOrder = 7; scene.add(m); anim.push(g => { const q = ((g / okres + f + .5 * i) % 1 + 1) % 1; m.scale.setScalar(.03 + .3 * q); m.material.opacity = .7 * (1 - q); }); } };
function POMOST(n) {
  nowaScena({ ...PORA_P[n], seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[n - 1];
  KL = [[g0, [px - .5, .07, pz - 6.4], [px + .1, .12, pz]], [g0 + 15, [px - .2, .06, pz - 6.1], [px + .1, .1, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
  if (n === 1 || n === 11) postaw(wedkarz3d(1.9, { kierunek: Math.PI, st: { mina: n === 1 ? 'zdziwiony' : 'zadowolony', korba: n === 11, wzdluzP: true, glowaX: .15, kierWedki: [-.1, .5, 1], chwytWedki: [-.035, .59, .14] } }), px + .1, PMY, pz + .45);
  if (n === 7) deszcz(1400, 1.2);
  if (n === 1 || n === 8) [[KP, .17, -.27, -4.1, .3, 1], [LE, .14, .33, -4.05, 1.7, 1], [ploc, .075, .0, -4.6, 3.1, -1], ...(n === 8 ? [[ploc, .07, -.5, -4.6, 5.2, 1], [ploc, .065, .45, -4.6, 4.4, -1]] : [])].forEach(([mk, w, dx, dz, f, k], i) => { const r = postaw(mk(w), px - .25 + dx, -.2, pz + dz); LYKA(r, px - .25 + dx, pz + dz, .01 - .42 * w, f, k); KREGI(px - .25 + dx + .75 * w * k, pz + dz, 1.9 + .2 * i, i * .37); });
}
// =====================================================================================================
// POD WODĄ
// =====================================================================================================
const PORA_W = { 3: ZMROK, 4: NOCNA, 6: ZAKWIT, 9: ZMROK };
function WODA(n) {
  nowaScena({ ...(PORA_W[n] || DZIEN), seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = -23.0, z = -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]], tab = [2, 3, 4, 5].includes(n);
  KL = tab ? [K(S0[n - 1], -.05, b + .85, 2.05, 0, b + .13), K(S0[n], .06, b + .85, 2.05, 0, b + .13)] : [K(S0[n - 1], -.06, b + .85, 2.15, 0, b + .36), K(S0[n], .06, b + .85, 2.05, 0, b + .36)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); if (!PORA_W[n]) promienie(5, .25); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const G = goscie(n, S0, [x, b, z]), stoi = (mk, o) => G(mk, S0[n - 1] - 4, S0[n] + 9, { x: 0, y: .47, z: .1, dryf: .004, stoi: true, ...o });
  if (n >= 2 && n <= 4) { stoi(() => LE(.17), { x: -.2, f: n }); stoi(() => ploc(.11), { x: .26, y: .55, z: -.1, f: n + 2 }); }
  if (n === 2) chmura(110, (g, i, [p, q, r, s]) => { const v = .11 + .07 * q, w = ((g * v + 3 * s) % 1.45), k = [[-.62, -.5], [.7, -.45], [.45, -.9], [-.3, -1]][i % 4]; return [x + k[0] + .12 * (p - .5) + .015 * Math.sin(5 * g + 9 * r), b + .12 + w, z + k[1] + .1 * (r - .5), (.5 + .9 * q) * Math.min(1, w * 8)]; }, { kolor: '#e8fbff', r: .011, op: .85 });
  if (n === 5) stoi(() => KL5(), { f: 2 });
  if (n === 6) { chmura(420, (g, i, [p, q, r, s]) => { const t = T(6, 5.3) + 1.6 * s, u = Math.max(0, g - t), y0 = .15 + 1.25 * q, y = Math.max(.02 + .02 * r, y0 - .16 * u - .05 * (1 - Math.exp(-u))); return [x + 3.0 * (p - .5) + .03 * Math.sin(.6 * g + 9 * r), b + y + .01 * Math.sin(g + 7 * p), z + .5 - 1.7 * r, .5 + s]; }, { kolor: '#3f7a1e', r: .012, op: .85 }); stoi(() => LE(.19), { y: .62, f: 1 }); }
  if (n === 9) { stoi(() => KA(.24), { y: .55, f: 2 }); }
  if (n === 10) { [[LE, .13, -.26, .72], [ploc, .09, .1, .8], [LE, .12, .2, .6], [ploc, .085, -.08, .52], [ploc, .09, -.38, .5]].forEach(([mk, w, dx, y], i) => stoi(() => mk(w), { x: dx, y, z: .09 * i - .25, f: 1.7 * i, dryf: .006 })); }
  if (n === 12) [[() => OK(.13), -.24, .7], [() => SZ(.15), .02, .55], [() => LE(.15), .1, .36]].forEach(([mk, dx, y], i) => stoi(mk, { x: dx, y, z: .1 * i - .15, f: i * 2, dryf: .008 }));
}
const KL5 = () => ryba3d('klen', .16);

// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
// sc. 2–4: ten sam schemat doby (od świtu do następnego ranka), rysowany po kawałku
const FALA = u => { const K = [[0, 268], [.16, 236], [.36, 130], [.5, 92], [.6, 112], [.8, 206], [.93, 268], [1, 232]]; let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; const [a, p] = K[i], [c, q] = K[i + 1], t = (u - a) / (c - a), s = j => j <= 0 || j >= K.length - 1 ? 0 : (K[j + 1][1] - K[j - 1][1]) / (K[j + 1][0] - K[j - 1][0]), m0 = [3, 6].includes(i) ? 0 : s(i), m1 = [3, 6].includes(i + 1) ? 0 : s(i + 1), h = c - a; return (2 * t ** 3 - 3 * t * t + 1) * p + (t ** 3 - 2 * t * t + t) * h * m0 + (3 * t * t - 2 * t ** 3) * q + (t ** 3 - t * t) * h * m1; };
const DOBA = n => { const X = u => 40 + 740 * u, kr = Array.from({ length: 101 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 100).toFixed(1)} ${FALA(i / 100).toFixed(1)}`).join('');
  return RAMKA(`<defs><linearGradient id="nb"><stop offset="0" stop-color="#ffd9a0"/><stop offset=".08" stop-color="#c5e8fa"/><stop offset=".52" stop-color="#c5e8fa"/><stop offset=".6" stop-color="#e8a088"/><stop offset=".68" stop-color="#2a3a70"/><stop offset=".88" stop-color="#2a3a70"/><stop offset=".95" stop-color="#e8a088"/><stop offset="1" stop-color="#ffe0a8"/></linearGradient><clipPath id="od4"><rect id="odk" x="0" y="0" width="0" height="340"/></clipPath></defs><rect width="810" height="340" fill="url(#nb)"/><circle cx="${X(.3)}" cy="54" r="26" fill="#ffd400" stroke="#e8a013" stroke-width="5"/><path d="M${X(.79)} 32 a28 28 0 1 0 22 44 a23 23 0 1 1 -22 -44Z" fill="#f3f0d8" stroke="#8ea0d8" stroke-width="4"/>
  <g clip-path="url(#od4)"><path d="${kr} V340 H${X(0)}Z" fill="#1d8fd0" opacity=".5"/><path d="${kr}" fill="none" stroke="#0b5f94" stroke-width="10"/></g>${Txt(X(.02), 326, 'świt', '#241726', 36)}${Txt(X(.35), 326, 'dzień', '#241726', 36, 'middle')}${Txt(X(.7), 120, 'noc', '#fff', 36, 'middle')}${Txt(46, 56, 'tlen', '#0b5f94', 44)}
  ${n === 4 ? `<g data-od="3.2"><circle cx="${X(.93)}" cy="${FALA(.93)}" r="17" fill="#e0202a" stroke="#fff" stroke-width="5"/>${Txt(X(.885), 306, 'najmniej', '#fff', 46, 'end')}</g>` : ''}`, 340); };
const ODKRYJ = (n, a, c, t0, t1) => anim.push(g => { const u = Math.max(0, Math.min(1, (g - T(n, t0)) / (T(n, t1) - T(n, t0)))); document.getElementById('odk')?.setAttribute('width', (40 + 740 * (a + (c - a) * u) + (a + (c - a) * u > .995 ? 40 : 0)).toFixed(1)); });
// sc. 5: litr wody w 15 i 30 °C; jedna kropka = 0,5 mg (21 i 16 kropek)
const SLOIK = (x, od, tt, w, ile, kol, wod, term) => `<g data-od="${od}"><path d="M${x} 60 h210 v28 q22 10 22 40 v172 q0 26 -26 26 h-202 q-26 0 -26 -26 v-172 q0 -30 22 -40Z" fill="${wod}" stroke="#241726" stroke-width="7"/>${Array.from({ length: ile }, (_, i) => `<circle cx="${x + 14 + 45 * (i % 5) + 8 * ((i * 3) % 3 - 1)}" cy="${120 + 38 * Math.floor(i / 5) + 5 * ((i * 7) % 3 - 1)}" r="12" fill="#fff" stroke="#1d8fd0" stroke-width="5"/>`).join('')}${Txt(x + 105, 50, tt, kol, 48, 'middle')}${Txt(x + 105, 382, w, '#0b5f94', 50, 'middle')}</g>`;
const T5 = () => RAMKA(`<rect width="810" height="400" fill="#fff8e6"/>${SLOIK(95, 3.2, '15 °C', '10,3 mg/l', 21, '#0b5f94', '#a9dcf2')}${SLOIK(505, 5.9, '30 °C', '7,8 mg/l', 16, '#c0301a', '#f5c9a0')}`, 400);

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const SC = {
  1: () => { POMOST(1); return `${H('To nie żer', 'one się duszą', .05, 'top:1230px')}`; },
  2: () => { WODA(2); ODKRYJ(2, 0, .5, 2.9, 8.7); return `${H('W dzień', 'tlenu przybywa')}${tab('Tlen w ciągu doby (schemat)', 850, 1.6, DOBA(2))}${zr('Fish kill (Wikipedia); U.S. EPA, CADDIS: Dissolved Oxygen')}`; },
  3: () => { WODA(3); ODKRYJ(3, .5, .8, .5, 5.6); return `${H('Nocą wszyscy', 'tylko oddychają')}${tab('Tlen w ciągu doby (schemat)', 850, 0, DOBA(3))}${zr('Hypoxia (Wikipedia); U.S. EPA, CADDIS: Dissolved Oxygen')}`; },
  4: () => { WODA(4); ODKRYJ(4, .8, 1, .4, 6.8); return `${H('Najgorzej', 'tuż przed świtem')}${tab('Tlen w ciągu doby (schemat)', 850, 0, DOBA(4))}${zr('U.S. EPA, CADDIS: Dissolved Oxygen')}`; },
  5: () => { WODA(5); return `${H('Ciepła woda', 'mieści mniej tlenu')}${tab('Tlen w litrze wody', 850, 2.4, T5())}${zr('Przyducha (Wikipedia); kropka = 0,5 mg')}`; },
  6: () => { WODA(6); return `${H('Kiedy glony', 'umierają')}<div class="lista" style="top:1010px">${R('slonce', 'Słońce', 'glonów przybywa', 2)}${R('chmura', 'Chmury', 'glony obumierają', 4.7)}${R('mul', 'Bakterie', 'zużywają resztę tlenu', 6.2)}</div>${zr('U.S. EPA, CADDIS: Dissolved Oxygen; Fish kill (Wikipedia)')}`; },
  7: () => { POMOST(7); return `${H('Ulewa', 'po suszy', .3)}<div class="kafle2" style="top:1080px"><div class="sred" data-od="4.1"><span>Dania, 2018</span><b>jezioro Fil</b></div><div class="zle" data-od="6.3"><span>Zero tlenu przez</span><b>4 noce</b></div></div>${zr('Kragh i in. 2020, Science of the Total Environment; Stage Sø i in. 2022')}`; },
  8: () => { POMOST(8); return `${H('Łykają powietrze', 'przy tafli')}<div class="kafle2" style="top:1260px"><div class="zle" data-od="5.6"><span>Duże ryby giną</span><b>pierwsze</b></div><div class="ok" data-od="6.8"><span>Małe ryby mogą</span><b>przeżyć</b></div></div>${zr('U.S. EPA, CADDIS: Dissolved Oxygen')}`; },
  9: () => { WODA(9); return `${H('Karaś', 'wytrzyma')}<div class="chip" style="top:1150px;left:0;right:0;width:max-content;margin:0 auto" data-od="3.8">więcej: odcinek 7</div>${zr('He i in. 2015, Comparative Biochemistry and Physiology A')}`; },
  10: () => { WODA(10); return `${H('Rok później', 'inne jezioro')}<div class="kafle2" style="top:1150px"><div class="ok" data-od="4.1"><span>Płoć i leszcz</span><b>wróciły</b></div><div class="zle" data-od="7.7"><span>Okoń i szczupak</span><b>prawie brak</b></div></div>${zr('Kragh i in. 2020, Science of the Total Environment')}`; },
  11: () => { POMOST(11); return `<div class="lista" style="top:1010px">${R('telefon', 'Dzwonię', 'do gospodarza wody', 2)}${R('nie', 'Bez siatki w upał', 'ryb nie przetrzymuję', 6)}${R('zegar', 'Krótki hol', 'i od razu do wody', 8.4)}</div>${zr('objawy: U.S. EPA; rady: mój wniosek')}`; },
  12: () => { WODA(12); return `${H('Kto pierwszy', 'zacznie gody?', .1)}<div class="opis" style="top:1150px;max-width:620px" data-od="4.7">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void wskaz; void bezRoslin; void naRybie; void podpis; void ryba2;
uruchom({ sceny: SC, liczba: 12, tytul: 'RYBIA NAUKA <b>#14</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
  kadry: [[1, 2], [1, 5], [2, 9], [3, 6], [4, 7.5], [5, 8], [6, 8.5], [7, 10], [8, 8], [9, 5], [10, 9], [11, 10], [12, 6]] });
