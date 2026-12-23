// FILM „Rybia Nauka #34 – skąd ryby w stawie, którego nikt nie zarybiał?”
// Lektor i źródła: data/nauka/staw.json, scenariusz: nauka/scenariusze/staw.md.
import { przypnij, zatopioneDrzewo, THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, PRZYNETY, zylka, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, ksiezyc, toon, otoczka, mietus3d, wegorz3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, ustawSufit, snieg, JESIEN, kamien, drobiazgiDna } from './silnik.js';
import { kaczka } from './kaczka.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [9.0, 6.5, 6.2, 9.0, 6.6, 9.9, 7.2, 9.6, 6.3, 10.6, 8.9, 10.0, 7.4];
const DP = [9.0, 6.5, 6.2, 9.0, 6.6, 9.9, 7.2, 9.6, 6.3, 10.6, 8.9, 10.0, 7.4];
const KOTW = null;
const { S0, T } = zegar(D, DP, KOTW);
let KL = null; const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
const ploc = w => ryba3d('ploc', w), SA = w => sandacz(w, { mina: 'spokojny' }), SZ = w => szczupak(w, { mina: 'spokojny' }), OK = w => okon3d(w, { mina: 'spokojny' });
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;
const drobiazgi = (x, z, ziarno, promien = 2.4) => drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien, ziarno });
const prosto = r => { const f = r.userData.ruch; r.userData.ruch = g => { const p = f(g); return { ...p, patrzNa: [p.x + 20, p.z] }; }; return r; };
const DZIEN9 = { ...LATO, wodaC: '#8ad0c6', wodaG: '#3f9490', wodaK: .062 };
const NOCNA = { ...LATO, ...NOC, niebo: ['#0f1840', '#26376e', '#56679e'], trawa: '#3f5c3c', wodaC: '#3f76a0', wodaG: '#183f60', wodaK: .08, hemiG: '#a9bdf0', hemiD: '#4a5674', hemiI: 1.0, slonceI: .9, przyciemnij: { jasnosc: 1.3, kolor: '#b9c6f0' } };
const ZMIERZCH = { ...LATO, wodaC: '#6fb0b0', wodaG: '#2f6f7c', wodaK: .07 };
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
  const noc = false; nowaScena({ ...(noc ? NOCNA : LATO), seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); if (noc) { const ks = ksiezyc(-28.5, 29.5, 90, 3.6), oko = new THREE.Vector3(PM[0] - .35, .07, PM[1] - 6.2); anim.push(() => ks.lookAt(oko)); } pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[n - 1];
  KL = [[g0, [px - .5, .07, pz - 6.4], [px + .1, .12, pz]], [g0 + 15, [px - .2, .06, pz - 6.1], [px + .1, .1, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
  const st = { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .15, kierWedki: [-.1, .5, 1], chwytWedki: [-.035, .59, .14] };
  postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + (noc ? .35 : .1), PMY, pz + .45);
  if (n === 1) PLYNIE(SZ(.17), px + .34, -.46, pz - 4, g0, .07); else PLYNIE(ryba3d('srebrzysty', .15), px + .55, -.42, pz - 4, g0, .06);
}

// żyłka od punktu na rybie (haka) w górę, poza kadr
const HAK = (r, fx, fy, kon = () => [-.5, 1.4, .1]) => { const o = naRybie(r, fx, fy), v = new THREE.Vector3(), lin = new THREE.Line(new THREE.BufferGeometry().setFromPoints([v.clone(), v.clone()]), new THREE.LineBasicMaterial({ color: '#eef8f6' })); lin.frustumCulled = false; lin.layers.set(NOINK); scene.add(lin);
  anim.push(g => { o.updateWorldMatrix?.(true, false); o.getWorldPosition(v); const a = lin.geometry.attributes.position; a.setXYZ(0, v.x, v.y, v.z); const c = kon(g); a.setXYZ(1, v.x + c[0], v.y + c[1], v.z + c[2]); a.needsUpdate = true; }); };
// powierzchnia stawu: kamera tuż nad taflą, u góry kaczka, na dole ryby i rośliny
const XT = -23.0, ZT = -1.6;
function TAFLA(n, { swiat = DZIEN9, cy = -.27, dal = 2.3, y0 = .07, jazda = .06 } = {}) {
  nowaScena({ ...swiat, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); const g0 = S0[n - 1], g1 = S0[n], K = (t, dx) => [t, [XT + dx, y0, ZT + dal], [XT + dx * .4, cy, ZT]];
  KL = [K(g0, -jazda), K(g1, jazda)]; kamera(n); ustawObszar(XT, ZT); babelki(4); mul(90); promienie(4, .18); bezRoslin(XT - 1.1, XT + 1.1, ZT - .35, ZT + 2.4); return { g0, g1 }; }
// kaczka na wodzie: tor(g) = { x, z, zer, lot, y, kat, bok } względem środka kadru; dziób w lewo, gdy kat = π
const KACZKA = (tor, o = {}) => { const k = kaczka({ dl: .56, ...o }); k.traverse(m => { if (m.isMesh) { m.renderOrder = 3.5; for (const x of [].concat(m.material)) x.transparent = true; } }); scene.add(k); const f = 7 * (o.f || 0); let sx = null, dr = 0;
  anim.push(g => { const p = tor(g), x = XT + p.x, z = ZT + (p.z || 0); if (sx !== null) dr += Math.abs(x - sx); sx = x; k.position.set(x, (p.y || 0) + (p.lot ? 0 : .006 * Math.sin(1.7 * g + f)), z); k.rotation.y = p.kat ?? Math.PI; k.userData.anim(g + f, { plyn: g * (p.v ?? .22), ...p }); }); return k; };
const ZERUJE = (g, od, doT) => sm((g - od) / .55) * (1 - sm((g - doT) / .6));
// ikra na roślinie: łodygi od dna prawie do tafli z przyklejonymi ziarnami; znika przy dziobie od `od` (kaczka je)
function IKRA(x, z, { od = 1e9, tempo = 14, ile = 70, ziarno = 5, gora = -.1 } = {}) { let s = ziarno; const l = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, G = new THREE.Group(), zi = toon('#5e9a48'), b = TEREN(XT + x, ZT + z), P = [];
  for (let i = 0; i < 7; i++) { const dx = (i - 3) * .045 + .03 * l(), dz = .12 * (l() - .5), w = .07 * (l() - .5), h = gora - .16 * l(), c = new THREE.CatmullRomCurve3([[dx * .4, b, dz], [dx * .8 + w, lerp(b, h, .5), dz], [dx - w, lerp(b, h, .85), dz], [dx + w * .5, h, dz]].map(p => new THREE.Vector3(...p))), m = new THREE.Mesh(new THREE.TubeGeometry(c, 40, .0065, 8), zi); m.layers.set(POSTACIE); G.add(m);
    for (let k = 0; k < 9; k++) { const u = .72 + .28 * k / 9, p = c.getPoint(u), t2 = c.getTangent(u), li = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 6), zi); li.scale.set(1, .16, .3); li.position.copy(p).add(new THREE.Vector3((k % 2 ? 1 : -1) * .024, .006, 0)); li.rotation.z = (k % 2 ? 1 : -1) * .5; li.layers.set(POSTACIE); G.add(li); void t2; }
    for (let k = 0; k < ile / 7; k++) { const p = c.getPoint(.74 + .26 * l()); P.push([p.x + .03 * (l() - .5), p.y + .008, p.z + .02 + .015 * l()]); } }
  P.sort((a, b2) => (b2[0] + .35 * b2[1]) - (a[0] + .35 * a[1])); const ik = new THREE.InstancedMesh(new THREE.SphereGeometry(.0085, 12, 8), toon('#f3cf6e'), P.length), M = new THREE.Matrix4(); ik.layers.set(POSTACIE); ik.frustumCulled = false; G.add(ik); G.position.set(XT + x, 0, ZT + z); scene.add(G);
  anim.push(g => { P.forEach((p, i) => { const k = Math.max(0, 1 - Math.max(0, (g - od) * tempo - i) / 1.5); ik.setMatrixAt(i, M.makeScale(k, k, k).setPosition(...p)); }); ik.instanceMatrix.needsUpdate = true; }); return G; }
// wyskok z wody: parabola, krople przy wyjściu i wpadnięciu
function SKOK(r, x, z, t0, { h = .3, v = .42 } = {}) { r.userData.bezKolizji = true; const vy = Math.sqrt(2 * 9.81 * h) * .62, gr = vy * vy / (2 * h), T2 = 2 * vy / gr; postaw(r, XT + x, -.3, ZT + z); const Y = u => u < 0 ? -.55 * (1 - Math.exp(u * vy / .55)) : u > T2 ? -.55 * (1 - Math.exp(-(u - T2) * vy / .55)) : vy * u - gr * u * u / 2, X = u => x - v * u;
  r.userData.ruch = g => { const u = g - t0; return { x: XT + X(u), y: Y(u), z: ZT + z, patrzNa: [XT + X(u) - 20, ZT + z] }; }; anim.push(g => { const u = g - t0, e = .02, k = Math.atan2(Y(u + e) - Y(u - e), 2 * e * v); r.userData.wnetrze.rotation.z += k; r.userData.wnetrze.rotation.z = Math.max(-1.1, Math.min(1.1, r.userData.wnetrze.rotation.z)); });
  for (const [t1, x1] of [[t0, x], [t0 + T2, x - v * T2]]) chmura(34, (g, i, l) => { const u = g - t1; if (u < 0 || u > .8) return null; const a = 6.28 * l[0], q = .12 + .3 * l[1], w = 1.1 + 1.1 * l[2], y = w * u - 4.9 * u * u; return y < -.01 ? null : [XT + x1 + Math.cos(a) * q * u, y, ZT + z + Math.sin(a) * q * u, .5 + .6 * l[3]]; }, { kolor: '#dff4ff', r: .012, op: .9 }); }
function STAWEK(n) {
  const M = n === 13 || n === 9 ? 1 : 0; nowaScena({ ...(M ? KWIECIEN : DZIEN9), seed: M ? 9 : 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = M ? -19.9 : -23.0, z = M ? -2.0 : -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]], g0 = S0[n - 1], g1 = S0[n], cy = { 7: .12, 9: .12, 10: .12, 11: .2 }[n] ?? .36;
  KL = [K(g0, -.06, b + .85, 2.15, 0, b + cy), K(g1, .06, b + .85, 2.05, 0, b + cy)]; if (M) bezRoslin(x - .75, x + .9, z - .25, z + 2.4);
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .2); drobiazgi(x, z, 12); if (n !== 13) { kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34); }
  const L = (r, dx, y, dz, o = {}) => STOI(r, x + dx, b + y, z + dz, o), G = (g, w) => ryba3d(g, w);
  if (n === 5) { const a = L(G('srebrzysty', .19), -.06, .58, .05, { wejdzie: T(5, .2) - 2.0 }), c = L(G('wzdrega', .15), .1, .34, .12, { wejdzie: T(5, 1.0) - 2.0, f: 2 }), d = L(G('czebaczek', .08), -.1, .14, .3, { wejdzie: T(5, 1.6) - 2.0, f: 4 });
    podpis(a, 'karaś srebrzysty', 190, 95, .4, 6.6, -.1, .12); podpis(c, 'wzdręga', 190, -60, 1.1, 6.6, -.05, .08); podpis(d, 'czebaczek', 220, 40, 1.7, 6.6, 0, .02); }
  if (n === 7) { for (let i = 0; i < 3; i++) L(G('karp', .034), -.2 + .2 * i, .42 + .09 * (i % 2), .3, { wejdzie: T(7, 3.4) - 2.2 + .25 * i, f: 1.7 * i }); L(G('wzdrega', .12), .1, .62, -.4, { wejdzie: g0 - 1, odplywa: T(7, 2.4) }); }
  if (n === 9) { L(G('leszcz', .19), .04, .56, -.05, { wejdzie: g0 - 1 }); }
  if (n === 10) { L(G('karp', .17), .02, .56, .0, { wejdzie: g0 - 1, odplywa: T(10, 4.9) }); L(G('srebrzysty', .14), .1, .54, .05, { wejdzie: T(10, 5.3), f: 2 }); }
  if (n === 11) { L(G('karp', .19), .0, .56, .05, { wejdzie: g0 - 1, odplywa: T(11, 4.4) }); L(G('klen', .14), .06, .56, .05, { wejdzie: T(11, 4.9), f: 2 }); }
  if (n === 13) { zatopioneDrzewo(x + 2.2, z - 2.6, Math.PI * .96, 5); L(OK(.16), .02, .46, .3, { wejdzie: g0 - 1 }); L(OK(.12), .24, .3, .1, { wejdzie: g0 - .6, f: 2 }); L(G('ploc', .1), -.12, .2, .3, { wejdzie: g0 - .3, f: 4 }); L(G('ploc', .09), .12, .12, .2, { wejdzie: g0 - .1, f: 5 }); }
}

// lot nad lasem i jeziorem: kamera leci obok kaczki
function LOT8() { nowaScena({ ...LATO, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[7]); const g0 = S0[7], g1 = S0[8], v = 1.5, x = g => -14 - v * (g - g0), y = 4.6, z = 1, P = g => [x(g) + .02 * Math.sin(g), y + .05 * Math.sin(1.1 * g), z];
  KL = []; for (let i = 0; i <= 24; i++) { const g = g0 + (g1 - g0) * i / 24, a = lerp(-.5, .5, i / 24); KL.push([g, [x(g) + a, y + .62, z + 2.6], [x(g), y - .12, z]]); } kamera(8); ustawObszar(-20, 1);
  const L = (o, dx, dy, dz, f) => KACZKA(g => { const p = P(g); return { x: p[0] - XT + dx, y: p[1] + dy, z: p[2] - ZT + dz, lot: 1, f }; }, { ...o, f }); L({ kaczor: false }, 0, 0, 0, 0); L({ kaczor: true }, 1.12, -.1, -2.0, .4); }

// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const TLO = '<rect width="810" height="560" fill="#fff8e6"/>';
const RYBKA = (x, y, s, zle) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0Q14 -13 34 -11Q48 -8 56 -2L70 -12V12L56 2Q48 8 34 11Q14 13 0 0Z" fill="${zle ? '#f08a7a' : '#8fd08a'}" stroke="#241726" stroke-width="4" stroke-linejoin="round"/><circle cx="13" cy="-2" r="3" fill="#241726"/>${zle ? '<path d="M22 -14L50 14M50 -14L22 14" stroke="#c0301a" stroke-width="6" stroke-linecap="round"/>' : ''}</g>`;
const SIATKA = (n, padlo, kol, x0, y0, dx, dy, s) => Array.from({ length: n }, (_, i) => RYBKA(x0 + (i % kol) * dx, y0 + Math.floor(i / kol) * dy, s, i < padlo)).join('');
const TLK = h => `<rect width="810" height="${h}" fill="#fff8e6"/>`;
// 123 nowe stawy: 72 z rybami (Janáč 2025)
const RYBC = (x, y, k, s = 1, o = 2.6) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-15 0Q-2 -11 11 -3L19 -9L17 0L19 9L11 3Q-2 11 -15 0Z" fill="${k}" stroke="#241726" stroke-width="${o}"/></g>`;
const STAWY = od => { let o = ''; for (let i = 0; i < 123; i++) { const x = 46 + 60 * (i % 13), y = 34 + 36 * Math.floor(i / 13), j = (i * 47) % 123, ma = j < 72; o += `<ellipse cx="${x}" cy="${y}" rx="26" ry="14.5" fill="#8fd0e6" stroke="#241726" stroke-width="3"/>`; if (ma && od !== null) o += `<g data-od="${(od + .02 * j).toFixed(2)}">${RYBC(x, y, '#ff6a00', 1.05, 1)}</g>`; } return o; };
const T3 = () => RAMKA(`${TLK(440)}${STAWY(null)}${Txt(405, 424, '123 nowe stawy bez ryb', '#241726', 38, 'middle')}`, 440);
const T4 = () => RAMKA(`${TLK(500)}${STAWY(1.2)}<g data-od="1.3">${Txt(405, 424, 'ryby w 72 ze 123', '#241726', 40, 'middle')}</g><g data-od="5.8">${Txt(405, 476, 'po roku: 4 stawy na 10', '#c2410c', 38, 'middle')}</g>`, 500);
// 8000 podanych jaj, 12 żywych zarodków, 3 wyklute (Lovas-Kiss 2020)
const T7 = () => { const W = (y, od, a, b, k) => `<g data-od="${od}">${Txt(300, y, a, k, 84, 'end')}${Txt(336, y - 8, b, '#241726', 42)}</g>`; return RAMKA(`${TLK(360)}${W(100, 2.2, '8000', 'ziaren ikry (ok.)', '#8a6d2f')}<path d="M40 128H770M40 238H770" stroke="#e4d6b4" stroke-width="4"/>${W(212, 1.0, '12', 'żywych zarodków', '#c2410c')}${W(324, 3.8, '3', 'wyklute ryby', '#2f8f46')}`, 360); };
// 9 gatunków, u 5 przeżyły zarodki (Lovas-Kiss 2024)
const T9 = () => RAMKA(`${TLK(250)}${[...Array(9)].map((_, i) => { const x = 58 + 87 * i; return `<g data-od="${(.9 + .05 * i).toFixed(2)}"><circle cx="${x}" cy="80" r="37" fill="#fff" stroke="#241726" stroke-width="5"/>${RYBC(x - 2, 80, '#d8d2c0', 1.5)}</g>${i < 5 ? `<g data-od="${(3.8 + .1 * i).toFixed(2)}"><circle cx="${x}" cy="80" r="37" fill="#d9f2dc" stroke="#241726" stroke-width="5"/>${RYBC(x - 2, 80, '#6cc466', 1.5)}</g>` : ''}`; }).join('')}<g data-od="3.9">${Txt(405, 200, 'żywe zarodki u 5 z 9 gatunków', '#241726', 42, 'middle')}</g>`, 250);
// schemat: im dalej od domów, tym rzadziej ryby w stawie
const DOM = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#241726" stroke-width="5"><rect x="-34" y="-40" width="68" height="60" fill="#fff"/><path d="M-46 -36L0 -80L46 -36Z" fill="#ee6a4c"/><rect x="-10" y="-12" width="22" height="32" fill="#8a5a34"/></g>`;
const T10 = () => { const ST = (x, n, od) => `<g data-od="${od}"><ellipse cx="${x}" cy="175" rx="98" ry="50" fill="#8fd0e6" stroke="#241726" stroke-width="5"/>${[[-38, -8], [34, 8], [0, 26], [8, -26], [-46, 22]].slice(0, n).map(([a, b]) => RYBC(x + a, 175 + b, '#ff8a2e', 1.3)).join('')}</g>`; return RAMKA(`${TLK(340)}<path d="M0 225H810" stroke="#e4d6b4" stroke-width="4"/>${DOM(75, 190, 1)}${DOM(140, 205, .8)}${ST(290, 5, 6.3)}${ST(500, 2, 7.0)}${ST(705, 0, 7.6)}<g data-od="6.3"><path d="M190 262H770" stroke="#241726" stroke-width="7" fill="none"/><path d="M750 246L776 262L750 278" stroke="#241726" stroke-width="7" fill="none"/>${Txt(190, 318, 'blisko domów', '#c2410c', 36)}${Txt(776, 318, 'daleko', '#241726', 36, 'end')}</g>${Txt(790, 34, 'schemat', '#8a7a5a', 26, 'end')}`, 340); };

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const K2 = (...K) => `<div class="kafle2" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const SC = {
  1: () => { const { g0 } = TAFLA(1); IKRA(-.3, .06, { od: g0 + 1.3, tempo: 13 }); KACZKA(g => ({ x: .17 - .05 * sm((g - g0) / 1.2) - .1 * sm((g - g0 - 2) / 4.5), zer: ZERUJE(g, g0 + .55, g0 + 6.8) }), { kaczor: false }); STOI(ryba3d('srebrzysty', .13), XT + .32, -.62, ZT + .1, { wejdzie: g0 + .8 }); return `<div data-od=".05" data-do="1.6">${H('Tę ikrę zjadła', 'kaczka', .05)}</div><div data-od="1.7" data-do="4.0">${H('3 ryby', 'i tak się wykluły', 1.7)}</div><div data-od="4.1">${H('Tak trafiają', 'do nowego stawu?', 4.1)}</div>${zr('Lovas-Kiss i in. 2020')}`; },
  2: () => { TAFLA(2, { swiat: KWIECIEN, cy: -.16 }); IKRA(-.36, -.1, { ile: 0, gora: -.16, ziarno: 8 }); STOI(ryba3d('wzdrega', .1), XT + .02, -.52, ZT, { wejdzie: S0[1] - 1.5 }); STOI(ryba3d('srebrzysty', .1), XT + .3, -.68, ZT + .1, { wejdzie: S0[1] - 1.2, f: 3 }); SKOK(ryba3d('wzdrega', .13), .16, .1, T(2, 1.0)); SKOK(ryba3d('srebrzysty', .13), .3, -.15, T(2, 3.9), { h: .26 }); return `${H('Nikt nie wpuszczał', 'tu ryb', .1)}`; },
  3: () => { const { g0 } = TAFLA(3); KACZKA(g => ({ x: .36 - .13 * (g - g0), v: .5 }), { kaczor: true }); return `${H('123 nowe stawy', 'bez ryb', .7)}${tab('Czechy, Morawy Południowe', 900, 1.0, T3())}${zr('Janáč i in. 2025')}`; },
  4: () => { const { g0 } = TAFLA(4); KACZKA(g => ({ x: .3 - .05 * (g - g0), zer: ZERUJE(g, T(4, 4.3), T(4, 7)), v: .3 }), { kaczor: false, f: 1 }); return `${H('Ryby były', 'w 72 stawach', .1)}${tab('Kto już tu pływa?', 860, .2, T4())}${zr('Janáč i in. 2025')}`; },
  5: () => { STAWEK(5); return `${H('Ikra trafia', 'na rośliny', 2.6)}<div data-od=".1" data-do="2.5">${H('Najczęściej', 'w nowych stawach', .1)}</div>${zr('Janáč i in. 2025')}`; },
  6: () => { const { g0 } = TAFLA(6); IKRA(-.34, .06, { od: T(6, 1.6), tempo: 8, ziarno: 11 }); KACZKA(g => ({ x: .13 - .1 * sm((g - T(6, 1.8)) / 6), zer: ZERUJE(g, T(6, .8), T(6, 7.6)) }), { kaczor: true }); void g0; return `${H('Kaczka je', 'ikrę z roślin', .2)}${K2(['ok', 2.6, 'W badaniu', '8 kaczek'], ['sred', 6.5, 'Za każdym razem', 'ok. 500 jaj'])}${zr('Lovas-Kiss i in. 2020')}`; },
  7: () => { STAWEK(7); return `${H('Przeżyło mało', 'ale przeżyło', .1)}${tab('Ikra po przejściu przez kaczki', 880, .1, T7())}${zr('Lovas-Kiss i in. 2020')}`; },
  8: () => { LOT8(); return `${H('Godzina lotu', 'do 60 kilometrów', 2.9)}${K2(['sred', 4.7, 'Nawet', 'do 60 km'], ['ok', 5.9, 'Zwykle', 'do 10 km'])}${zr('Lovas-Kiss i in. 2020')}`; },
  9: () => { STAWEK(9); return `${H('5 z 9', 'gatunków', .7)}${tab('Czyja ikra przeszła przez kaczkę?', 930, .3, T9())}${zr('Lovas-Kiss i in. 2024')}`; },
  10: () => { STAWEK(10); return `<div data-od=".1" data-do="5.6">${H('Czy to kaczki?', 'Raczej nie', .1)}</div><div data-od="5.7">${H('Bliżej domów', 'częściej ryby', 5.7)}</div>${tab('Kto zarybił te stawy?', 900, 5.7, T10())}${zr('Janáč i in. 2025')}`; },
  11: () => { STAWEK(11); return `${H('Głównie', 'ludzie', 1.0)}<div class="lista" style="top:1010px">${R('dlon', 'Człowiek', 'karp, żywce po wędkowaniu', 2.6)}${R('kropla_wody', 'Powódź', 'może przynieść ryby z rzeki', 4.7)}</div>${zr('Janáč i in. 2025')}`; },
  12: () => { POMOST(12); return `<div class="lista" style="top:984px">${R('nie', 'Ryby z innej wody', 'nie przenoszę', .4)}${R('oko', 'Gatunki inwazyjne', 'woda mniej przejrzysta', 3.8)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 6.5)}</div>`; },
  13: () => { STAWEK(13); return `${H('Ile ryb', 'pod drzewem?', .1)}<div class="opis" style="top:560px;max-width:620px" data-od="2.9">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void wskaz; void zylka; void rdestnice; void trzciny; void goscie; void ryba2; void chmura; void podpis;
uruchom({ sceny: SC, liczba: 13, tytul: 'RYBIA NAUKA <b>#34</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
kadry: [[1, 3], [2, 1.3], [3, 5], [4, 7], [5, 5], [6, 8], [7, 6], [8, 7], [9, 5], [10, 9], [11, 6], [12, 8], [13, 6]] });
