// FILM „Rybia Nauka #10 – jak szybko atakuje szczupak?”
// Lektor i źródła: data/nauka/atak.json, scenariusz: nauka/scenariusze/atak.md.
// Światy: pomost (sc. 1, 3, 11), letni dzień przy trzcinach (sc. 2, 4–10), zmierzch (sc. 12).
import { THREE, NOINK, scene, kam, postaw, wedkarz3d, ryba3d, szczupak, sandacz, uruchom, TEREN, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, zylka, atak, pomost, przypnij, wskaz,
  babelki, mul, promienie, ustawObszar, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, chmura, naRybie, podpis, goscie, V3, zr, R, ryba2, SYL } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [5.4, 10, 11.6, 9.7, 12, 11.2, 10.9, 15.1, 13.3, 7.1, 15.4, 9.4];
const DP = [5.4, 10, 11.6, 9.7, 12, 11.2, 10.9, 15.1, 13.3, 7.1, 15.4, 9.4];
const KOTW = null;
const { S0, T } = zegar(D, DP, KOTW);
let KL = null; const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
const plotka3d = (w, o) => ryba3d('ploc', w, o);
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;
const drobiazgi = (x, z, ziarno, promien = 2.4) => drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien, ziarno });
const prosto = (r, k = 1) => { const f = r.userData.ruch; r.userData.ruch = g => { const p = f(g); return { ...p, patrzNa: [p.x + 20 * k, p.z] }; }; return r; };   // głowa zawsze wzdłuż +x

// =====================================================================================================
// POMOST: wędkarz prowadzi rippera, szczupak uderza (sc. 1 i 11 pod wodą, sc. 3 nad wodą)
// =====================================================================================================
const PM = [-20, 11.4], PMY = .65;
function POMOST(n) {
  nowaScena({ ...LATO, wodaC: '#7fd0c0', wodaG: '#3f9a8c', wodaK: .06, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, b = TEREN(px, pz - 2.6), g0 = S0[n - 1];
  KL = n === 1 ? [[T(1, 0), [px - .1, b + .95, pz - 5.2], [px + .06, b + .56, pz - 2.9]], [T(1, 6.6), [px + .1, b + .9, pz - 5.0], [px + .16, b + .5, pz - 2.9]]]
    : n === 3 ? [[T(3, 0), [px - .75, 1.15, pz - 4.6], [px + .05, .62, pz + .2]], [T(3, 11.6), [px - .45, 1.05, pz - 4.4], [px + .1, .6, pz + .2]]]
    : [[T(11, 0), [px - .7, .5, pz - 5.6], [px + .05, .62, pz - .3]], [T(11, 4.0), [px - .62, .42, pz - 5.4], [px + .02, .5, pz - .5]], [T(11, 6.4), [px - .3, b + .85, pz - 5.2], [px, b + .28, pz - 2.9]], [T(11, 15.4), [px - .05, b + .85, pz - 5.1], [px + .05, b + .26, pz - 2.9]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); if (n !== 3) promienie(4, .2); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
  const st = { mina: n === 3 ? 'zdziwiony' : 'zadowolony', korba: true, wzdluzP: true, glowaX: .1 };
  const w = postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + .2, PMY, pz + .45);
  if (n === 3) { const zac = g => sm((g - T(3, 8.4)) / .45);   // zacięcie: wędka idzie w górę dopiero, gdy ręka „rusza”
    anim.push(g => { const k = zac(g); st.kierWedki = [lerp(-.1, -.2, k), lerp(.42, 1.0, k), lerp(1, .62, k)]; }); zylka(w, g => [px - .5 + .03 * (g - g0), -.25, pz - 3.0], false, { typ: 'ripper', dl: .1, swiat3d: true, predkosc: 1 }); return; }
  // przynęta płynie w lewo kadru (+x), szczupak czai się za nią; uderzenie w czasie rzeczywistym (0,13 s)
  const ts = n === 1 ? g0 + 1.5 : T(11, 10.6), v = .16, xU = px + (n === 1 ? .12 : .1), tor = g => [xU + v * (g - ts), b + .6 + .02 * Math.sin(2.1 * (g - ts)), pz - 2.95];
  const s = postaw(szczupak(.17, { mina: 'spokojny' }), xU - 1, b + .55, pz - 2.95);
  atak(w, s, tor, { ts, typ: 'ripper', dl: .13, zryw: .133, odleglosc: .2, sledz: n === 1 ? .34 : .95, gladko: .3, od: ts - 30, potem: g => { const u = g - ts; return [xU - .1 + .05 * Math.sin(1.7 * u), b + .56 + .05 * Math.sin(2.3 * u), pz - 2.95]; }, walkaDo: 1.4 }); prosto(s);
  anim.push(g => { const k = sm((g - ts - .23) / .5); st.kierWedki = [lerp(-.1, -.15, k), lerp(.42, .85, k), lerp(1, .7, k)]; });
}

// =====================================================================================================
// LETNI DZIEŃ PRZY TRZCINACH / ZMIERZCH
// =====================================================================================================
const ZMROK = { ...LATO, ...NOC, niebo: ['#28305c', '#8a5a78', '#f0a070'], trawa: '#4a5c3c', wodaC: '#4f86a0', wodaG: '#22486a', wodaK: .08, hemiG: '#c0c0f0', hemiD: '#5a5674', hemiI: 1.0, slonceI: .9, przyciemnij: { jasnosc: 1.25, kolor: '#c2c2ee' } };
function WODA(n) {
  nowaScena(n === 12 ? { ...ZMROK, seed: 5 } : { ...LATO, wodaC: '#86d2c4', wodaG: '#43998f', wodaK: .06, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = -23.0, z = -1.6, b = TEREN(x, z), W = b + .85, K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]];
  KL = n === 2 ? [K(T(2, 0), .1, b + .75, 1.7, 0, b + .44), K(T(2, 9.4), -.05, b + .85, 2.05, 0, b + .38)] : n === 4 ? [K(T(4, 0), -.18, b + .85, 2.0, -.14, b + .3), K(T(4, 2.6), -.15, b + 1.4, 1.32, -.14, b + .26), K(T(4, 9.7), -.08, b + 1.4, 1.32, -.08, b + .26)]
    : [5, 6, 8, 9].includes(n) ? [K(S0[n - 1], -.05, W, 2.05, 0, b + .13), K(S0[n], .06, W, 2.05, 0, b + .13)] : [K(S0[n - 1], -.06, b + .85, 2.1, 0, b + .36), K(S0[n], .06, b + .85, 2.0, 0, b + .36)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); if (n < 12) promienie(5, .25); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const G = goscie(n, S0, [x, b, z]), stoi = (w, o) => G(() => szczupak(w, { mina: 'spokojny' }), S0[n - 1] - 4, S0[n] + 9, { x: 0, y: .47, z: .1, dryf: .004, stoi: true, ...o });
  if (n === 2) { const s = stoi(.17, { x: -.02, y: .5 }); podpis(s, 'czujnik pod skórą', 40, -170, 2.6, 6.0, -.42, .045); G(() => szczupak(.13, { mina: 'spokojny' }), T(2, 6.4), T(2, 40), { x: .2, y: .82, z: -.7, kier: -1, f: 2, dryf: .006 }); }
  if (n === 4) ZWOLNIONE(x, b, z);
  if (n === 5 || n === 6 || n === 8 || n === 9) stoi(.17, { x: n === 9 ? -.05 : 0, f: n });
  if (n === 6) G(() => ryba3d('pstrag', .14), T(6, 9), T(6, 40), { x: .3, y: .7, z: -.45, kier: -1, dryf: .006 });
  if (n === 9) G(() => szczupak(.23, { mina: 'spokojny' }), T(9, 9.6), T(9, 40), { x: .42, y: .5, z: -.75, kier: -1, f: 3, dryf: .03 });
  if (n === 7) { const s = stoi(.17, { x: -.26, y: .48, dryf: .012 }), p = G(() => plotka3d(.11), S0[6] - 4, T(7, 9.8), { x: .3, y: .52, z: .1, dryf: .006, stoi: true, f: 2 }); FALE(s, T(7, 2.8)); podpis(p, 'linia boczna', -60, 150, 5.6, 8.1, -.5, .01); }
  if (n === 10) { stoi(.17, { x: -.18, y: .5 }); const m = G(() => plotka3d(.075), T(10, .9), T(10, 40), { x: .27, y: .36, z: .12, kier: -1, dryf: .004, f: 1 }), d = G(() => plotka3d(.2), T(10, .5), T(10, 40), { x: .3, y: .72, z: -.35, kier: -1, dryf: .004, f: 4 }); podpis(m, 'częściej', -10, 130, 1.3, 6.6); podpis(d, 'rzadziej', 60, -150, 2.4, 6.6); }
  if (n === 12) { stoi(.17, { x: -.1, y: .32, z: .2 }); G(() => sandacz(.17, { mina: 'spokojny' }), T(12, 3.6), T(12, 40), { x: .12, y: .66, z: -.55, kier: -1, f: 2, dryf: .006 }); }
}
// sc. 4: atak 20× wolniej – esowanie, zryw (0,133 s × 20 = 2,7 s), rybka chwycona w pół
function ZWOLNIONE(x, b, z) { const t1 = T(4, 1.7), tz = T(4, 4.8), dl = 2.66, tk = tz + dl, s = postaw(szczupak(.17, { mina: 'spokojny' }), x - .26, b + .36, z + .1), pl = postaw(plotka3d(.085), x + .3, b + .37, z + .1), Rs = s.userData.ryba, st = Rs.st;
  const e = g => { const u = Math.max(0, Math.min(1, (g - tz) / dl)); return u * u * (1.35 - .35 * u); }, za = g => { const u = Math.max(0, g - tk); return .22 * (1 - Math.exp(-u / .9)); };
  s.userData.ruch = g => { const xx = x - .27 + .003 * (Math.min(g, tz) - S0[3]) + .18 * e(g) + .5 * za(g); return { x: xx, y: b + .36 + .006 * Math.sin(.8 * g) + .012 * e(g), z: z + .1, patrzNa: [xx + 20, z + .1] }; };
  Rs.esowanie = g => 1.6 * sm((g - t1) / 2.3) * (1 - sm((g - tz) / dl));
  anim.push(g => { st.paszcza = sm((g - tk + .75) / .55) * (1 - .72 * sm((g - tk) / .45)); st.paszczaCzas = .1; });
  const a0 = -.9; pl.userData.bezKolizji = true; pl.userData.ruch = g => { const k = sm((g - tk + .12) / .12), y = b + .37 + .008 * Math.sin(1.1 * g), P = Rs.pysk(), q = [lerp(x + .2, P.x + .0, k), lerp(y, P.y - .004, k), lerp(z + .1, P.z, k)]; const a = a0 - .25 * sm((g - tk + .9) / .9); return { x: q[0], y: q[1], z: q[2], patrzNa: [q[0] + 20 * Math.cos(a), q[2] + 20 * Math.sin(a)] }; }; }
// sc. 7: fale wody pchanej przed pyskiem – łuki biegnące od szczupaka do rybki
function FALE(r, od) { const C = naRybie(r, .03, 0, 0), n = 26; chmura(n * 4, (g, i) => { const k = Math.floor(i / n), t = (g - od) / 1.9 + k / 4, u = t - Math.floor(t), on = sm((g - od) / .6), a = -1.15 + 2.3 * ((i % n) / (n - 1)), Rr = .05 + .3 * u, p = C.position; if (on <= 0) return null; return [p.x - .03 + Rr * Math.cos(a), p.y + .8 * Rr * Math.sin(a), p.z + .14, on * (1.15 - .75 * u) * Math.min(1, u * 8, (1 - u) * 4)]; }, { kolor: '#e8fbff', r: .0068, op: .95 }); }

// ---------- tablice ----------
SYL.ploc = { ...SYL.ploc, p: 'M1 -5Q-5 -9 -14 -16Q-17 -16 -16 -12Q-12 -4 -10 0Q-12 4 -16 12Q-17 16 -14 16Q-5 9 1 5ZM52 -17L46 -31Q43 -31 41 -27Q37 -20 34 -16ZM28 11L25 22Q22 23 20 19L15 8ZM54 15L47 25Q51 26 55 23L60 14Z' };
// sylwetka szczupaka z ogonem, odbytową, brzusznymi i piersiową (wspólna SYL.szczupak ma tylko grzbietową)
SYL.szczupak = { ...SYL.szczupak, p: 'M1 -4Q-5 -8 -12 -13Q-14.5 -13.5 -14 -11Q-12 -4 -10.5 0Q-12 5 -14 11Q-14.5 13.5 -12 13Q-5 8 1 4ZM10 -4.5L10.5 -9Q12 -15 17 -17Q21 -17 22.5 -13L27 -9ZM10.5 2.5L10 7Q11 12.5 15.5 13.5Q19 13 21 9L24.5 4ZM45 6L41.5 11.5Q44 13.5 47 12L51 6ZM71 4.5L66 9.5Q68 12 71.5 10L75.5 4.6Z' };
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const SZ = { kol: '#7d9a45', pl: '#d9923c', oko: [84.5, -4.6] }, PL = { kol: '#cfdde2', pl: '#e0603a', oko: [91, -3] };
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
// sc. 3: dwa paski czasu w tej samej skali
const T3 = () => RAMKA(`<rect width="810" height="330" fill="#fff"/>${[0, .05, .1, .15, .2, .25].map(v => `<path d="M${210 + 2160 * v} 20 V268" stroke="#d5d0c4" stroke-width="4"/><text x="${210 + 2160 * v}" y="312" text-anchor="middle" fill="#6a6070" style="font-size:32px">${String(v).replace('.', ',')}</text>`).join('')}<path d="M210 20 V268" stroke="#241726" stroke-width="6"/>
  ${ryba2('szczupak', 40, 88, 1.45, SZ)}<image href="/atlas3d/ikony/dlon.svg" x="62" y="158" width="104" height="104"/><rect id="p3a" x="210" y="50" width="0" height="70" rx="10" fill="#5fae4a" stroke="#241726" stroke-width="5"/><rect id="p3b" x="210" y="176" width="0" height="70" rx="10" fill="#f0772f" stroke="#241726" stroke-width="5"/>
  <text data-od="2.6" x="${210 + 2160 * .133 + 18}" y="104" fill="#2f7a2a" style="font-size:52px">0,13 s</text><text data-od="5.6" x="226" y="229" fill="#fff" style="font-size:46px">Twoja ręka: 0,23 s</text>`, 330);
function animT3() { anim.push(g => { const a = document.getElementById('p3a'), b = document.getElementById('p3b'); if (!a) return; const l = (od, m) => Math.max(0, Math.min(m, (g - T(3, od)) * .11)); a.setAttribute('width', (2160 * l(1.5, .133)).toFixed(1)); b.setAttribute('width', (2160 * l(4.5, .231)).toFixed(1)); a.style.display = l(1.5, .133) ? '' : 'none'; b.style.display = l(4.5, .231) ? '' : 'none'; }); }
// sc. 5: przyspieszenie w „kamieniach” (9,8 m/s² = 1 klocek)
const T5 = () => RAMKA(`<rect width="810" height="290" fill="#fff"/><path d="M52 60 L78 34 L112 40 L126 74 L104 104 L66 100Z" fill="#a8a4a0" stroke="#241726" stroke-width="6"/>${ryba2('szczupak', 28, 196, 1.45, SZ)}
  <g data-od="2.6"><rect x="206" y="44" width="50" height="56" rx="8" fill="#a8a4a0" stroke="#241726" stroke-width="5"/><text x="278" y="90" fill="#6a6070" style="font-size:42px">spadający kamień: 1</text></g>${Array.from({ length: 10 }, (_, i) => `<g data-od="${(1.0 + .1 * i).toFixed(1)}"><rect x="${206 + 57 * i}" y="164" width="${i === 9 ? 40 : 50}" height="56" rx="8" fill="#5fae4a" stroke="#241726" stroke-width="5"/></g>`).join('')}<text data-od="1.6" x="206" y="270" fill="#2f7a2a" style="font-size:42px">szczupak: prawie 10 razy więcej</text>`, 290);
// sc. 6: płetwy przy ogonie = jedno wiosło; słupki szczupak – pstrąg
const T6 = () => RAMKA(`<rect width="810" height="246" fill="#e7f1ee"/><g data-od="5.6"><ellipse cx="196" cy="118" rx="172" ry="106" fill="#ffd400" opacity=".55" stroke="#c98a00" stroke-width="6" stroke-dasharray="14 12"/></g>${ryba2('szczupak', 120, 122, 6, SZ)}
  <g data-od="2.9"><text x="420" y="42" fill="#8a4a00" style="font-size:38px">grzbietowa</text><path d="M410 30 L280 40" stroke="#8a4a00" stroke-width="6"/></g><g data-od="3.5"><text x="420" y="228" fill="#8a4a00" style="font-size:38px">odbytowa</text><path d="M410 212 L256 196" stroke="#8a4a00" stroke-width="6"/></g>
`, 246);
// sc. 8: środek rybki – cel
const T8 = () => RAMKA(`<rect width="810" height="250" fill="#d9f0f4"/>${ryba2('ploc', 210, 128, 4.1, PL)}<g data-od="1.4"><circle cx="415" cy="126" r="42" fill="none" stroke="#e0263b" stroke-width="9"/><circle cx="415" cy="126" r="9" fill="#e0263b"/><path d="M415 62 V98 M415 154 V190 M351 126 H387 M443 126 H479" stroke="#e0263b" stroke-width="9"/></g>`, 250);
// sc. 9: chwyt w poprzek → obrót → głową do przodu
const T9 = () => { const kol = (i, od, r, x, nap) => `<g data-od="${od}"><clipPath id="k9${i}"><rect x="${270 * i + 8}" y="8" width="254" height="226" rx="14"/></clipPath><rect x="${270 * i + 8}" y="8" width="254" height="226" rx="14" fill="#cdeae6" stroke="#241726" stroke-width="5"/><g clip-path="url(#k9${i})"><g transform="translate(${270 * i + x} 122) rotate(${r})">${ryba2('ploc', -50, 0, 1, PL)}</g>${ryba2('szczupak', 270 * i - 150, 122, 2.9, SZ)}</g><text x="${270 * i + 135}" y="284" text-anchor="middle" fill="#241726" style="font-size:36px">${nap}</text></g>`;
  return RAMKA(`<rect width="810" height="310" fill="#fff"/>${kol(0, 1.0, 90, 142, 'chwyta w pół')}${kol(1, 2.3, 138, 156, 'obraca')}${kol(2, 4.4, 180, 168, 'głową do przodu')}`, 310); };

const UJECIE = n => [1, 3, 11].includes(n) ? POMOST(n) : WODA(n);
const SC = {
  1: () => { UJECIE(1); return `<h1 style="top:250px" data-od=".05">Szybsza<br><span>niż Twoja ręka</span></h1>
      <div class="kafle2" style="top:1130px"><div class="ok" data-od=".3"><span>Cały atak</span><b>0,13 sekundy</b></div></div>${zr('Harper i Blake 1991, J. Exp. Biol. 155: 175 (średnio 0,133 s)')}`; },
  2: () => { UJECIE(2); return `<h1 style="top:250px" data-od=".1">Szczupak<br><span>pod lupą</span></h1>
      <div class="kafle2" style="top:1130px"><div class="ok" data-od="2.1"><span>Czujniki i szybka kamera</span><b>mierzą każdy atak</b></div></div><div class="chip" style="top:1320px;left:0;right:0;width:max-content;margin:0 auto" data-od="4.9">szczupaki: średnio 38 cm</div>${zr('Harper i Blake 1991, J. Exp. Biol. 155: 175')}`; },
  3: () => { UJECIE(3); animT3(); return `${tab('Atak i czas reakcji (s)', 880, 1.0, T3())}<div class="chip" style="top:1290px;left:0;right:0;width:max-content;margin:0 auto" data-od="9.6">jest już po wszystkim</div>
      ${zr('Harper i Blake 1991 · Woods i in. 2015, Front. Hum. Neurosci. 9: 131 (231 ms)')}`; },
  4: () => { UJECIE(4); return `<h1 style="top:250px" data-od=".1" data-do="1.6">Teraz<br><span>zwalniam czas</span></h1><h1 style="top:250px" data-od="1.8" data-do="4.6">Najpierw<br><span>litera S</span></h1><h1 style="top:250px" data-od="4.8">Potem<br><span>zryw</span></h1>
      <div class="chip" style="top:1150px;left:0;right:0;width:max-content;margin:0 auto" data-od=".8">20 razy wolniej</div>${zr('Webb i Skadsen 1980, Can. J. Zool. 58: 1462 · Harper i Blake 1991; animacja: rysunek')}`; },
  5: () => { UJECIE(5); return `<h1 style="top:250px" data-od=".1">Moc<br><span>przyspieszenia</span></h1>${tab('Jak mocno przyspiesza?', 850, .8, T5())}
      <div class="kafle2" style="top:1190px"><div class="sred" data-od="6.2"><span>Prędkość</span><b>11 km/h</b></div><div class="ok" data-od="9.2"><span>Droga ataku</span><b>13–31 cm</b></div></div>${zr('Harper i Blake 1991 (95,9 m/s², 3,09 m/s; kamień 9,8 m/s²)')}`; },
  6: () => { UJECIE(6); return `<h1 style="top:250px" data-od=".1">Zbudowany<br><span>do zrywu</span></h1>${tab('Wiosło na końcu ciała', 850, 1.4, T6())}
      <div class="kafle2" style="top:1150px"><div class="ok" data-od="8.1"><span>Szczupak</span><b>120 m/s²</b><small>przyspieszenie</small></div><div class="sred" data-od="9.0"><span>Pstrąg</span><b>60 m/s²</b><small>2 razy słabiej</small></div></div>
      ${zr('Harper i Blake 1990, J. Exp. Biol. 150: 321 (test ucieczki) · Kogan i in. 2015')}`; },
  7: () => { UJECIE(7); return `<h1 style="top:250px" data-od=".1">Słaby punkt:<br><span>fala</span></h1>
      <div class="chip" style="top:1150px;left:0;right:0;width:max-content;margin:0 auto" data-od="3.2" data-do="8.5">burzy wodę przed sobą</div><div class="kafle2" style="top:1130px"><div class="ok" data-od="8.7"><span>Dlatego końcówka</span><b>musi być błyskawiczna</b></div></div>${zr('Kogan i in. 2015, Biology Open 4: 1715 (model przepływu); fale: rysunek')}`; },
  8: () => { UJECIE(8); return `<h1 style="top:250px" data-od=".1">Celuje<br><span>w środek</span></h1>${tab('Ten punkt najmniej ucieka', 850, 1.1, T8())}
      <div class="kafle2" style="top:1150px"><div class="ok" data-od="7.2"><span>Z bliska, w S</span><b>95 na 100</b><small>trafień</small></div><div class="sred" data-od="11.7"><span>Z dalsza, prosty</span><b>42 na 100</b><small>trafień</small></div></div>${zr('Webb i Skadsen 1980, Can. J. Zool. 58: 1462 (krzyżówka szczupaka, tiger musky)')}`; },
  9: () => { UJECIE(9); return `<h1 style="top:250px" data-od=".1">Trafił.<br><span>I co dalej?</span></h1>${tab('Połykanie', 850, .9, T9())}
      <div class="kafle2" style="top:1210px"><div class="sred" data-od="6.0"><span>Większa zdobycz</span><b>dłużej</b></div><div data-od="8.7"><span>Może podpłynąć</span><b>rywal</b></div></div>${zr('Nilsson i Brönmark 1999, Behav. Ecol. 10: 557')}`; },
  10: () => { UJECIE(10); return `<h1 style="top:250px" data-od=".1">Mniejszy<br><span>kąsek</span></h1><div class="chip" style="top:1180px;left:0;right:0;width:max-content;margin:0 auto" data-od="4.1">ale szybciej w brzuchu</div>
      ${zr('Nilsson i Brönmark 1999, Behav. Ecol. 10: 557')}`; },
  11: () => { UJECIE(11); return `<h1 style="top:1090px;left:340px" data-od=".1" data-do="1.8">Co z tego<br><span>dla nas?</span></h1><div class="lista" style="top:1060px">${R('oko', 'Nie czekaj na widok', 'oczy i ręka są za wolne', 2.3)}${R('dlon', 'Napięta żyłka', 'od razu czujesz uderzenie', 4.7)}${R('miejsce', 'Blisko trzcin i zielska', 'z bliska trafia pewniej', 7.8)}</div>
      ${zr('mój wniosek z badań Harper i Blake 1991 oraz Webb i Skadsen 1980; przynęt w nich nie było')}`; },
  12: () => { UJECIE(12); return `<h1 style="top:250px" data-od=".1">Kto wygrywa<br><span>o zmierzchu?</span></h1>
      <div class="opis" style="top:1180px;max-width:740px" data-od="6.8">Następny odcinek · obserwuj<br><span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void V3; void THREE; void przypnij; void wskaz;
uruchom({ sceny: SC, liczba: 12, tytul: 'RYBIA NAUKA <b>#10</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: n => [6, 9].includes(n), dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
  kadry: [[1, 1], [1, 3], [2, 4], [3, 6], [3, 9], [4, 4], [4, 7], [5, 3], [5, 10], [6, 6], [7, 5], [8, 8], [9, 6], [10, 4], [11, 3], [11, 12], [12, 7]] });
