// FILM „Rybia Nauka #11 – szczupak czy sandacz: kto lepiej widzi po ciemku?”
// Lektor i źródła: data/nauka/wzrok.json, scenariusz: nauka/scenariusze/wzrok.md.
// Światy: pomost o zmierzchu (sc. 1, 12), zmierzch pod wodą (3, 5, 11), noc (4, 10), dzień (2, 6, 9), woda brudna (7), mętna (8).
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [6.6, 10.4, 12.2, 8.2, 10.9, 11.7, 8.8, 12.4, 10.3, 9.4, 15.4, 8.5];
const DP = [6.6, 10.4, 12.2, 8.2, 10.9, 11.7, 8.8, 12.4, 10.3, 9.4, 15.4, 8.5];
const KOTW = null;
const { S0, T } = zegar(D, DP, KOTW);
let KL = null; const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
const ploc = w => ryba3d('ploc', w), SA = w => sandacz(w, { mina: 'spokojny' }), SZ = w => szczupak(w, { mina: 'spokojny' }), OK = w => okon3d(w, { mina: 'spokojny' });
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;
const drobiazgi = (x, z, ziarno, promien = 2.4) => drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien, ziarno });
const prosto = r => { const f = r.userData.ruch; r.userData.ruch = g => { const p = f(g); return { ...p, patrzNa: [p.x + 20, p.z] }; }; return r; };
const ZMROK = { ...LATO, ...NOC, niebo: ['#28305c', '#8a5a78', '#f0a070'], trawa: '#4a5c3c', wodaC: '#4f86a0', wodaG: '#22486a', wodaK: .08, hemiG: '#c0c0f0', hemiD: '#5a5674', hemiI: 1.0, slonceI: .9, przyciemnij: { jasnosc: 1.25, kolor: '#c2c2ee' } };
const NOCNA = { ...LATO, ...NOC, niebo: ['#0f1840', '#26376e', '#56679e'], trawa: '#3f5c3c', wodaC: '#3f76a0', wodaG: '#183f60', wodaK: .08, hemiG: '#a9bdf0', hemiD: '#4a5674', hemiI: 1.0, slonceI: .9, przyciemnij: { jasnosc: 1.3, kolor: '#b9c6f0' } };
const DZIEN = { ...LATO, wodaC: '#86d2c4', wodaG: '#43998f', wodaK: .06 }, BRAZ = { ...LATO, wodaC: '#c79a5c', wodaG: '#7d5526', wodaK: .1 }, METNA = { ...LATO, wodaC: '#b9bd7e', wodaG: '#7f8248', wodaK: .16 };
const BRAZ_NOC = { ...NOCNA, wodaC: '#7d6a58', wodaG: '#4a3a30', wodaK: .1 };

// oko sandacza: blask odbity od lusterka (tapetum) – kula i poświata na nakładce przy oku ryby
const blaskT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,235,1)'); g.addColorStop(.3, 'rgba(255,240,170,.8)'); g.addColorStop(1, 'rgba(255,220,120,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
function swieci(r, sila, k = 1) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: blaskT, transparent: true, depthTest: false, depthWrite: false })); s.layers.set(NAKLADKA); s.renderOrder = 60; scene.add(s); const c = naRybie(r, -.088, .012, 0);
  anim.push(g => { const v = sila(g); s.visible = v > .01; s.position.copy(c.position); s.scale.setScalar(k * (.03 + .05 * v)); s.material.opacity = Math.min(1, v); }); return s; }

// =====================================================================================================
// POMOST O ZMIERZCHU (sc. 1: nurkujemy do sandacza, który bierze przynętę; sc. 12: ujęcie pół na pół)
// =====================================================================================================
const PM = [-20, 11.4], PMY = .65;
function POMOST(n) {
  nowaScena(n === 1 ? { ...ZMROK, seed: 5 } : { ...DZIEN, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, b = TEREN(px, pz - 2.6), g0 = S0[n - 1];
  KL = n === 1 ? [[g0, [px - .75, .75, pz - 4.4], [px + .1, 1.0, pz + .2]], [g0 + 1.5, [px - .6, .55, pz - 4.7], [px + .1, .75, pz]], [g0 + 2.9, [px - .1, b + .9, pz - 5.1], [px + .1, b + .5, pz - 2.9]], [g0 + 6.2, [px + .08, b + .88, pz - 4.95], [px + .16, b + .48, pz - 2.9]]]
    : [[g0, [px - .5, .07, pz - 5.0], [px + .1, .32, pz]], [g0 + 9, [px - .3, .06, pz - 4.8], [px + .1, .3, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
  const st = { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .1 }, w = postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + .2, PMY, pz + .45);
  if (n === 12) { anim.push(() => { st.kierWedki = [-.1, .5, 1]; }); const G = goscie(12, S0, [px, 0, pz - 3.1]); [[.32, -.42, 0], [-.2, -.55, 1.7], [.1, -.7, 3.1]].forEach(([dx, y, f], i) => { G(() => ploc(.1 + .02 * i), T(12, .4 + .5 * i), T(12, 40), { x: dx, y, z: .1 * i, kier: i % 2 ? -1 : 1, f, dryf: .01 }); }); return; }
  const ts = g0 + 4.7, v = .15, xU = px + .14, tor = g => [xU + v * (g - ts), b + .55 + .03 * Math.sin(2.1 * (g - ts)), pz - 2.95], s = postaw(SA(.19), xU - 1, b + .5, pz - 2.95);
  atak(w, s, tor, { ts, typ: 'ripper', dl: .11, zryw: .2, odleglosc: .22, sledz: .8, gladko: .3, od: ts - 30, potem: g => { const u = g - ts; return [xU - .1 + .05 * Math.sin(1.7 * u), b + .5 + .05 * Math.sin(2.3 * u), pz - 2.95]; }, walkaDo: 1.4 }); prosto(s); swieci(s, g => .75 * sm((g - g0 - 2.8) / .8));
  anim.push(g => { const k = sm((g - ts - .23) / .5); st.kierWedki = [lerp(-.1, -.15, k), lerp(.42, .85, k), lerp(1, .7, k)]; });
}

// =====================================================================================================
// POD WODĄ
// =====================================================================================================
const PORA = { 2: DZIEN, 3: ZMROK, 4: NOCNA, 5: ZMROK, 6: DZIEN, 7: BRAZ, 8: METNA, 9: DZIEN, 10: BRAZ_NOC, 11: ZMROK };
function WODA(n) {
  nowaScena({ ...PORA[n], seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = -23.0, z = -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]], tab = [3, 5, 6, 7, 8].includes(n);
  KL = tab ? [K(S0[n - 1], -.05, b + .85, 2.05, 0, b + .13), K(S0[n], .06, b + .85, 2.05, 0, b + .13)] : n === 4 ? [K(S0[3], -.1, b + .7, 1.75, 0, b + .46), K(S0[4], .08, b + .72, 1.5, .1, b + .44)] : [K(S0[n - 1], -.06, b + .85, 2.15, 0, b + .36), K(S0[n], .06, b + .85, 2.05, 0, b + .36)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(n === 8 ? 260 : 100); if ([2, 6, 9].includes(n)) promienie(5, .25); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const G = goscie(n, S0, [x, b, z]), stoi = (mk, o) => G(mk, S0[n - 1] - 4, S0[n] + 9, { x: 0, y: .47, z: .1, dryf: .004, stoi: true, ...o });
  if (n === 2) { const a = stoi(() => SA(.16), { x: -.06, y: .65, z: 0 }); podpis(a, 'sandacz', 0, -110, .3, 6.2, 0, .05);
    [[() => SZ(.12), 3.4, .1, .4, -1, 'szczupak'], [() => OK(.15), 3.9, -.3, .22, 1, 'okoń'], [() => ploc(.13), 4.5, .3, .23, -1, 'płoć']].forEach(([mk, t, dx, y, k, nap], i) => { const r = G(mk, T(2, t) - .9, T(2, 40), { x: dx, y, z: .05 * i, kier: k, f: i, dryf: .004 }); podpis(r, nap, 0, 95, t + .35, 6.2, 0, -.04); }); }
  if (n === 3 || n === 5) { const s = stoi(() => SA(.17), { x: n === 5 ? -.08 : 0, y: n === 5 ? .39 : .47, f: n }); swieci(s, g => .55 * sm((g - T(n, n === 3 ? 2.4 : .6)) / .8), .9); }
  if (n === 5) G(() => SZ(.11), T(5, 5.4), T(5, 40), { x: .25, y: .6, z: -.3, kier: -1, f: 2, dryf: .004 });
  if (n === 6 || n === 7) stoi(() => SZ(.17), { f: n });
  if (n === 4) LATARKA(x, b, z, G);
  if (n === 8) { stoi(() => SZ(.135), { x: -.17, y: .47 }); G(() => ploc(.1), T(8, 4.6), T(8, 40), { x: .31, y: .5, z: .1, kier: 1, dryf: .004, dal: .9 }); }
  if (n === 9) DZIEN_SA(x, b, z, G);
  if (n === 10) NOC_SA(x, b, z, G);
  if (n === 11) { G(() => SZ(.15), T(11, 3.2), T(11, 40), { x: -.12, y: .69, z: -.25, kier: 1, f: 1, dryf: .004 }); const s = G(() => SA(.17), T(11, 6.4), T(11, 40), { x: .08, y: .5, z: .15, kier: -1, f: 3, dryf: .004 }); swieci(s, g => .6 * sm((g - T(11, 6)) / .8)); }
}
// sc. 4: snop latarki przesuwa się po rybach, a oczy sandaczy rozbłyskują tylko w świetle
function LATARKA(x, b, z, G) { const t0 = S0[3], cel = g => x - .62 + .95 * sm((g - t0 - .3) / 3.2) + .06 * Math.sin(.9 * g), S = [[-.12, .69, -.15, .13, 1], [.08, .44, .1, .155, 1], [-.36, .8, -.7, .1, -1]];
  S.forEach(([dx, y, dz, w, k], i) => { const r = G(() => SA(w), S0[3] - 4, S0[4] + 9, { x: dx * k, y, z: dz, kier: k, f: i * 2, dryf: .004, stoi: true }), o = naRybie(r, -.088, .012, 0); swieci(r, g => 1.25 * Math.exp(-(((o.position.x - cel(g)) / .3) ** 2)), 1.25); });
  const gm = new THREE.ConeGeometry(.9, 4.5, 40, 12, true).translate(0, -2.25, 0), kol = gm.attributes.position, c = new Float32Array(kol.count * 4); for (let i = 0; i < kol.count; i++) { const v = 1 + kol.getY(i) / 4.5; c.set([1, .96, .75, .6 * Math.max(0, v) ** 1.6], i * 4); } gm.setAttribute('color', new THREE.BufferAttribute(c, 4));
  const m = new THREE.Mesh(gm, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); m.layers.set(NOINK); m.renderOrder = 7; scene.add(m);
  anim.push(g => { m.position.set(x - .75, b + 2.0, z - .2); const dx = cel(g) - m.position.x, dy = -1.45; m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(dx, dy, .1).normalize()); }); }
// sc. 9: okoń stoi w miejscu, płoć ucieka, zanim sandacz podpłynie
function DZIEN_SA(x, b, z, G) { G(() => SA(.17), T(9, .1) + .3, T(9, 40), { x: -.2, y: .48, z: .1, dryf: .02 }); G(() => OK(.13), T(9, 1.9), T(9, 40), { x: .33, y: .34, z: .15, kier: -1, dryf: .002, f: 2 });
  const p = postaw(ploc(.12), x + 2, b + .78, z - .25), tu = T(9, 7.6), t0 = T(9, 5.6); p.userData.ruch = g => { const w = sm((g - t0) / 1.8), u = Math.max(0, g - tu), q = x + .32 + 1.6 * (1 - w) * (1 - w) * (w < 1 ? 1 : 0) + 1.5 * u * u / (u + .35); const k = sm((g - tu + 1.0) / 1.35), a = Math.PI * (1 - k); return { x: q, y: b + .78 + .02 * Math.sin(g), z: z - .25, patrzNa: [q + 20 * Math.cos(a), z - .25 - 20 * Math.sin(a)] }; }; }
// sc. 10: ciasne stadko płoci rozchodzi się po ciemku
function NOC_SA(x, b, z, G) { const s = G(() => SA(.15), T(10, .5), T(10, 40), { x: -.16, y: .42, z: .15, dryf: .012 }); swieci(s, g => .6);
  [[0, 0], [.13, .05], [-.12, .06], [.05, -.08], [.2, -.05]].forEach(([dx, dy], i) => { const roz = g => sm((g - T(10, 4.2)) / 2.8), D2 = [[-.1, .1], [.28, .14], [-.42, .16], [.02, -.2], [.3, -.22]][i]; G(() => ploc(.09 + .006 * i), T(10, 1.6 + .12 * i), T(10, 40), { x: .02 + dx, y: g => .72 + dy + .55 * D2[1] * roz(g), z: g => -.2 + .06 * i + .5 * D2[0] * roz(g), dryf: .012 + .006 * (i - 2), f: i * 1.9 }); }); }

// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
// sc. 3: przekrój oka – promień wpada przez źrenicę, przechodzi przez siatkówkę, odbija się od lusterka i wraca
const T3 = () => RAMKA(`<rect width="810" height="400" fill="#dff0f2"/><defs><radialGradient id="g3" cx=".4" cy=".4"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#bcd9e4"/></radialGradient></defs>
  <g data-od="2.0"><path d="M426 74 A150 150 0 0 1 426 326" fill="none" stroke="#241726" stroke-width="40"/><path d="M426 74 A150 150 0 0 1 426 326" fill="none" stroke="#9fe3ea" stroke-width="28"/><path d="M440 88 A138 138 0 0 1 440 312" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="16 14"/></g>
  <circle cx="350" cy="200" r="142" fill="#eef7f8" stroke="#241726" stroke-width="7"/><path d="M414 82 A134 134 0 0 1 414 318" fill="none" stroke="#e8743b" stroke-width="22"/><path d="M226 128 Q172 200 226 272" fill="#f5fcff" stroke="#241726" stroke-width="7"/><path d="M234 122 L246 160 M234 278 L246 240" stroke="#8a6a20" stroke-width="18"/><circle cx="270" cy="200" r="44" fill="url(#g3)" stroke="#241726" stroke-width="6"/>
  ${Txt(30, 60, 'źrenica')}<path d="M130 74 L226 178" stroke="#241726" stroke-width="5"/>${Txt(520, 52, 'siatkówka', '#b3481a')}<path d="M514 46 L452 92" stroke="#b3481a" stroke-width="5"/><g data-od="2.4">${Txt(588, 214, 'lusterko', '#0f7f8c', 44)}<path d="M580 200 L520 200" stroke="#0f7f8c" stroke-width="6"/></g>
  <path id="r3a" d="M20 200 L488 200" stroke="#ffc400" stroke-width="13" fill="none"/><path id="r3b" d="M488 200 L330 262" stroke="#ff8a00" stroke-width="11" fill="none" stroke-dasharray="4 18"/><g id="r3c"><circle cx="482" cy="200" r="22" fill="#ffd400" stroke="#241726" stroke-width="5"/></g>
  <g data-od="9.4">${Txt(30, 372, 'druga szansa', '#b35a00', 44)}</g>`, 400);
const dl = (id, q) => { const e = document.getElementById(id); if (!e) return; const L = e._L ??= e.getTotalLength(); if (id === 'r3b') { e.style.opacity = q > 0 ? 1 : 0; const k = q; e.setAttribute('d', `M488 200 L${488 - 158 * k} ${200 + 62 * k}`); } else { e.style.strokeDasharray = L; e.style.strokeDashoffset = L * (1 - q); } };
const animT3 = () => anim.push(g => { const u = g - T(3, 5.6); dl('r3a', sm(u / 1.8)); dl('r3b', sm((u - 2.0) / 1.4)); const c = document.getElementById('r3c'); if (c) c.style.opacity = u > 1.6 ? .35 + .65 * Math.exp(-3 * Math.max(0, u - 1.7)) : 0; });
// oko z przodu: tęczówka i źrenica (r = promień źrenicy)
const OKO = (x, y, r, kol, id = '') => `<g ${id ? `id="${id}"` : ''} transform="translate(${x} ${y})"><circle r="84" fill="#f4f0e4" stroke="#241726" stroke-width="7"/><circle r="70" fill="${kol}" stroke="#241726" stroke-width="5"/><circle r="${r}" fill="#16121f"/><circle cx="-18" cy="-20" r="11" fill="#fff"/></g>`;
const T5 = () => RAMKA(`<rect width="810" height="320" fill="#fff"/>${OKO(210, 128, 56, '#c9dfe0')}${OKO(600, 128, 36, '#e2b93c')}${Txt(210, 268, 'sandacz', '#0f7f8c', 46, 'middle')}${Txt(600, 268, 'szczupak', '#5a7a1e', 46, 'middle')}<path d="M405 24 V296" stroke="#d5d0c4" stroke-width="5"/>${Txt(210, 306, 'duża źrenica i lusterko', '#6a6070', 28, 'middle')}`, 320);
// sc. 6: pręciki – światłoczuła część (pomarańczowa) u szczupaka 1,5–2,8 raza dłuższa
const PRET = (y, l, kol) => `<circle cx="330" cy="${y}" r="17" fill="#f6e3c6" stroke="#241726" stroke-width="5"/><path d="M347 ${y} H380" stroke="#241726" stroke-width="8"/><rect x="380" y="${y - 15}" width="${l}" height="30" rx="14" fill="${kol}" stroke="#241726" stroke-width="5"/>${Array.from({ length: Math.floor(l / 18) - 1 }, (_, i) => `<path d="M${398 + 18 * i} ${y - 11} V${y + 11}" stroke="#241726" stroke-width="2" opacity=".5"/>`).join('')}`;
const T6 = () => RAMKA(`<rect width="810" height="330" fill="#fdf6e8"/><g data-od="2.4">${Txt(30, 78, 'sandacz')}${PRET(64, 146, '#f2b67c')}${Txt(30, 148, 'okoń i płoć')}${PRET(134, 146, '#f2b67c')}</g><g data-od="5.8">${Txt(30, 234, 'szczupak', '#5a7a1e', 44)}${PRET(220, 380, '#e8743b')}</g><g data-od="7.2">${Txt(380, 300, '1,5 do 2,8 raza dłuższe', '#b3481a', 40)}</g>`, 330);
// sc. 7: jaśniejszy obiektyw
const OB = (x, r, sw) => `<g transform="translate(${x} 122)"><circle r="96" fill="#3a3440" stroke="#241726" stroke-width="7"/><circle r="78" fill="#6d6676" stroke="#241726" stroke-width="4"/>${Array.from({ length: 6 }, (_, i) => `<path transform="rotate(${60 * i})" d="M0 ${-r} L70 -34" stroke="#241726" stroke-width="4"/>`).join('')}<circle r="${r}" fill="${sw}" stroke="#241726" stroke-width="5"/><circle cx="${-r * .35}" cy="${-r * .35}" r="${r * .2}" fill="#fff"/></g>`;
const T7 = () => RAMKA(`<rect width="810" height="290" fill="#fff"/>${OB(210, 32, '#c9d7c0')}<g data-od="2.4">${OB(600, 56, '#ffe27a')}</g>${Txt(210, 268, 'przejrzyste jezioro', '#2f6f66', 38, 'middle')}<g data-od="2.4">${Txt(600, 268, 'brudne jezioro', '#7d5526', 38, 'middle')}</g>`, 290);
// sc. 8: odległość, z której szczupak reaguje (rysunek, bez skali)
const T8 = () => RAMKA(`<rect width="810" height="300" fill="#fff"/>${[['przejrzysta', 470, '#5fb8ad', 6.0], ['brudna', 330, '#a8733a', 7.0], ['zamulona', 200, '#9aa04a', 9.2]].map(([t, l, k, od], i) => `<g data-od="${od}">${Txt(28, 74 + 92 * i, t, '#241726', 38)}<path d="M270 ${60 + 92 * i} H${270 + l}" stroke="${k}" stroke-width="30"/><path d="M${258 + l} ${32 + 92 * i} L${304 + l} ${60 + 92 * i} L${258 + l} ${88 + 92 * i}Z" fill="${k}" stroke="${k}" stroke-width="6"/></g>`).join('')}`, 300);

const UJECIE = n => n === 1 || n === 12 ? POMOST(n) : WODA(n), JOK = 'Jokela-Määttä i in. 2019, J. Fish Biol. 95: 200';
const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const SC = {
  1: () => { UJECIE(1); return `${H('Kto lepiej widzi', 'o zmierzchu?', .05, 'top:1060px')}<div class="kafle2" style="top:1290px"><div class="ok" data-od="3.95"><span>Wzrok czulszy</span><b>co najmniej 2 razy</b></div></div>${zr(JOK)}`; },
  2: () => { UJECIE(2); return `${H('Wygrywa', 'sandacz')}<div class="kafle2" style="top:1200px"><div class="ok" data-od="6.4"><span>Jezioro 1</span><b>przejrzyste</b></div><div class="sred" data-od="7.8"><span>Jezioro 2</span><b>brudne</b></div></div>${zr(JOK + ' (Finlandia)')}`; },
  3: () => { UJECIE(3); animT3(); return `${H('Lusterko', 'w oku')}${tab('Oko sandacza w przekroju', 850, 1.6, T3())}${zr(JOK + ' · Tapetum lucidum (Wikipedia); schemat: rysunek')}`; },
  4: () => { UJECIE(4); return `${H('Oczy', 'jak u kota')}<div class="kafle2" style="top:1150px"><div class="ok" data-od="2.0"><span>Zysk</span><b>więcej światła</b></div><div class="sred" data-od="6.0"><span>Cena</span><b>mniej ostro</b></div></div>${zr('Tapetum lucidum (Wikipedia)')}`; },
  5: () => { UJECIE(5); return `${H('Kto wygrywa', 'po ciemku?')}${tab('Dwa oczy', 850, .9, T5())}<div class="kafle2" style="top:1230px"><div class="ok" data-od="5.2"><span>Sandacz: wzrok czulszy</span><b>co najmniej 2 razy</b></div></div>${zr(JOK + ' (szacunek; ryby podobnej wielkości, rysunek oczu bez skali)')}`; },
  6: () => { UJECIE(6); return `${H('Patent', 'szczupaka')}${tab('Pręciki w oku', 850, 2.2, T6())}${zr(JOK + ' (rysunek, bez skali)')}`; },
  7: () => { UJECIE(7); return `${H('Jaśniejszy', 'obiektyw')}${tab('Oczy szczupaków', 850, .8, T7())}<div class="kafle2" style="top:1200px"><div class="ok" data-od="5.6"><span>Więcej</span><b>światła</b></div><div class="sred" data-od="6.8"><span>Mniej</span><b>ostrości</b></div></div>${zr(JOK + '; obiektywy: porównanie')}`; },
  8: () => { UJECIE(8); return `${H('Mętna woda', 'przeszkadza')}${tab('Z jak daleka zauważa płoć?', 850, 4.2, T8())}${zr('Ranåker i in. 2012, Freshwater Biology (słupki: rysunek, bez skali)')}`; },
  9: () => { UJECIE(9); return `${H('Sandacz', 'w dzień')}<div class="kafle2" style="top:1130px"><div class="ok" data-od="5.2"><span>Okoń</span><b>każdy atak udany</b></div><div class="zle" data-od="6.5"><span>Płoć</span><b>żaden</b></div></div>${zr('Ranåker i in. 2014, PLoS ONE 9(7): e102002 (akwarium, widoczność 2 m)')}`; },
  10: () => { UJECIE(10); return `${H('Sandacz', 'w nocy')}<div class="kafle2" style="top:1130px"><div class="ok" data-od="2.2"><span>Brudne jezioro, noc</span><b>chętniej płoć</b></div></div><div class="chip" style="top:1310px;left:0;right:0;width:max-content;margin:0 auto;font-size:36px" data-od="6.9">dlaczego? to przypuszczenie</div>${zr('Ranåker i in. 2014, PLoS ONE 9(7): e102002')}`; },
  11: () => { UJECIE(11); return `${H('Co z tego', 'dla nas?')}<div class="lista" style="top:1010px">${R('slonce', 'Dzień, czysta woda', 'szczupak przy roślinach', 2.3)}${R('swit', 'Zmierzch, mętna woda', 'postaw na sandacza', 5.6)}${R('zegar', 'Łowienie po zmroku', 'sprawdź w swoim zezwoleniu', 12)}</div>${zr('mój wniosek; brań w tych badaniach nikt nie liczył')}`; },
  12: () => { UJECIE(12); return `${H('Ryba też', 'widzi Ciebie', .1, 'top:1010px')}<div class="opis" style="top:1260px;max-width:620px" data-od="5.8">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void wskaz; void bezRoslin;
uruchom({ sceny: SC, liczba: 12, tytul: 'RYBIA NAUKA <b>#11</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
  kadry: [[1, 1], [1, 5], [2, 6], [3, 8], [4, 4], [5, 9], [6, 9], [7, 7], [8, 10], [9, 7], [10, 6], [11, 9], [12, 6]] });
