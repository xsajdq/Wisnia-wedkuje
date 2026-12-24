// FILM „Rybia Nauka #07 – która ryba przeżyje zimę bez tlenu?”
// Lektor i źródła: data/nauka/karas.json, scenariusz: nauka/scenariusze/karas.md.
// Światy: zamarznięty płytki staw (sc. 1–6, 8, 9, 12), jesień (sc. 7: karaś odkłada cukier), lato (sc. 10: staw bez drapieżnika → jezioro ze szczupakiem, sc. 11: pomost).
import { THREE, POSTACIE, NOINK, scene, add, kam, postaw, wedkarz3d, szczupak, karp3d, karas3d, uruchom, TEREN, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, JESIEN, LATO, zylka, pomost,
  etykieta, babelki, mul, promienie, snieg, ustawObszar, ustawSufit, przekrojLodu, przekrojGl, kamien, drobiazgiDna } from './silnik.js';
import { ZIMOWE_JEZIORO, ZIMA_LOD, LOD_D } from './swiat_lod.js';
import { zegar, herm, chmura, naRybie, podpis, goscie, V3, zr, I, R, ryba2, SYL } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [6.8, 9.8, 12.4, 13.5, 13.0, 14.6, 15.4, 17.4, 13.0, 15.8, 14.6, 12.4];
const DP = [6.8, 9.8, 12.4, 13.5, 13.0, 14.6, 15.4, 17.4, 13.0, 15.8, 14.6, 12.4];
const KOTW = null;
const { S0, T } = zegar(D, DP, KOTW);
let KL = null; const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;

// =====================================================================================================
// ZIMA: płytki staw pod lodem (ok. 1,5 m), woda zielonkawa
// =====================================================================================================
const PORA = { ...ZIMA_LOD, wodaC: '#8fbfae', wodaG: '#4d8272', wodaK: .085 };
const Q = () => { const x = -20.2, z = -2.2; return [x, TEREN(x, z), z]; };
function kluczeZima() { const [x, b, z] = Q(), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]];
  return [
    K(T(1, 0), -.1, -.08, 2.35, 0, -.42), K(T(1, 1.4), -.05, -.16, 2.2, 0, -.5), K(T(1, 3.2), .05, b + .82, 1.8, 0, b + .36), K(T(2, 1.0), .02, b + .82, 1.85, 0, b + .43),
    K(T(2, 9.6), .1, b + .85, 2.0, 0, b + .43), K(T(3, 1.6), 0, b + .85, 2.2, 0, b + .12), K(T(4, 13.4), .08, b + .85, 2.1, .03, b + .12),
    K(T(5, 1.2), .02, b + .82, 1.75, .02, b + .4), K(T(5, 12.6), -.08, b + .82, 1.65, 0, b + .4), K(T(6, 1.4), 0, b + .85, 2.3, 0, b + .1), K(T(6, 14.6), .1, b + .85, 2.2, 0, b + .1),
    K(T(8, 0), -.2, b + .8, 1.8, 0, b + .42), K(T(8, 17.4), .15, b + .8, 1.55, .02, b + .42), K(T(9, 1.6), 0, b + .85, 2.2, 0, b + .12), K(T(9, 13), .1, b + .85, 2.1, 0, b + .12),
    K(T(12, 0), -.1, b + .82, 1.8, 0, b + .48), K(T(12, 12.4), .15, b + .85, 2.3, .05, b + .5)];
}
function ZIMOWY(n) {
  ZIMOWE_JEZIORO(PORA); ujecie(S0[n - 1]); KL = kluczeZima(); kamera(n); ustawSufit(LOD_D);
  const [x, b, z] = Q(), przy = [x, z]; ustawObszar(x, z); mul(140); snieg(); void babelki;
  anim.push(g => przekrojLodu(g < T(1, 3) ? { x: przy[0], z: przy[1], kier: 0, gl: przekrojGl(g, -1, 0, T(1, 1.5), T(1, 2.6)) } : null));
  drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien: 2.4, ziarno: 17 }); kamien(x + 1.5, z - 1.3, .4); kamien(x - 1.7, z - 1.1, .3);
  const G = goscie(n, S0, [x, b, z]), KA = o => karas3d(o ?? .25);
  // karaś – bohater: jest od pierwszej klatki, powoli dryfuje nad dnem
  const kar = (od, doT, o) => G(() => KA(o?.w), od, doT, { x: 0, y: .5, z: .05, dryf: .012, ...o });
  let k = null;
  if (n <= 2) k = kar(-1, T(3, .2), { x: -.04, y: .5, stoi: true, dryf: .007 });
  if (n === 1 || n === 2) podpis(k, 'karaś', 20, -190, S0[1] + .4 - S0[n - 1] + (n === 1 ? 99 : 0), 1.7);
  const kp = G(() => karp3d(.27), T(2, 1.6), T(3, 10.8), { x: -.3, y: g => lerp(.68, .36, sm((g - T(2, 9.4)) / 4)), z: -.6, f: 2, dryf: .012 }); if (n === 2) podpis(kp, 'karp', 260, -110, 2.1, 4.8, -.12, .03);
  if (n === 4 || n === 3) { const k4 = kar(T(4, .6), T(5, .1), { x: -.05, y: .46, z: .1 }); if (k4) alkohol(k4, T(4, 9.2), T(4, 13.4)); }
  if (n === 5 || n === 4 || n === 6) kar(T(5, 1.4), T(6, .1), { x: .03, y: .6, z: .1, kier: -1, w: .24 });
  if (n === 6 || n === 5) { kar(T(6, 1.2), T(6, 14.4), { x: .24, y: .46, z: .1, kier: -1, w: .2 }); G(() => karp3d(.2), T(6, 2.2), T(6, 14.2), { x: -.3, y: .44, z: -.25, f: 3, dryf: .006 }); }
  if (n === 8 || n === 9) { kar(T(8, .4), T(9, .3), { x: -.04, y: .56, z: .15, w: .25, stoi: n === 8, dryf: .006 }); kar(T(9, 1.6), T(9, 12.8), { x: 0, y: .48, z: .1, kier: -1 }); }
  if (n === 12) kar(S0[11] - 1, S0[12] + 1, { x: -.06, y: .56, z: .1, stoi: true, dryf: .008 });
}
// alkohol uciekający przez skrzela do wody: złote krople od pokrywy skrzelowej
function alkohol(r, od, doT) { const s = [naRybie(r, -.26, -.03, .09), naRybie(r, -.24, .02, .09)];
  chmura(46, (g, i, l) => { const per = 1.9, t = ((g + l[0] * per) % per) / per, on = sm((g - od) / .8) * (1 - sm((g - doT) / .8)); if (on <= 0) return null; const p = s[i % 2].position; return [p.x - .16 * t - .1 * l[1] * t, p.y + (.02 + .24 * l[2]) * t, p.z + .02 + .1 * (l[3] - .3) * t, on * Math.sin(Math.PI * Math.min(1, t * 1.05)) * (.6 + .6 * l[1])]; }, { kolor: '#ffe066', r: .0085, op: 1 }); }

// =====================================================================================================
// JESIEŃ (sc. 7) i LATO (sc. 10, 11)
// =====================================================================================================
function JESIENNY(n) {
  nowaScena({ ...JESIEN, wodaC: '#7fc0b2', wodaG: '#3f7f78', wodaK: .07, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = -20.2, z = 1.4, b = TEREN(x, z);
  KL = [[T(7, 0), [x - .1, .32, z + 2.9], [x, .02, z - .6]], [T(7, 1.1), [x - .05, .05, z + 2.5], [x, -.2, z - .4]], [T(7, 2.7), [x, b + .85, z + 2.0], [x, b + .4, z]], [T(7, 4.0), [x, b + .85, z + 2.2], [x, b + .12, z]], [T(7, 15.4), [x + .1, b + .85, z + 2.1], [x + .02, b + .12, z]]];
  kamera(n); ustawObszar(x, z); babelki(10); mul(110); promienie(4, .2); drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien: 2.4, ziarno: 9 });
  const lsh = new THREE.Shape(); lsh.moveTo(-.06, 0); lsh.quadraticCurveTo(0, .05, .07, 0); lsh.quadraticCurveTo(0, -.05, -.06, 0); const lis = new THREE.ShapeGeometry(lsh).rotateX(-Math.PI / 2);
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(lis, new THREE.MeshBasicMaterial({ color: ['#d98a2b', '#c4572a', '#e3b23c'][i % 3], side: THREE.DoubleSide })), x0 = x - 2.4 + 4.8 * window.losuj(), z0 = z - 3 + 4 * window.losuj(), f = 6 * window.losuj(); m.layers.set(NOINK); m.renderOrder = 6; add(m, x0, .03, z0); anim.push(g => { m.position.x = x0 + .08 * (g - S0[6]); m.position.y = .03 + .008 * Math.sin(2 * g + f); m.rotation.y = f + .3 * Math.sin(.5 * g + f); }); }
  const G = goscie(n, S0, [x, b, z]);
  G(() => karas3d(.25), T(7, 2.4), T(7, 40), { x: -.1, y: .45, z: .15, dryf: .015 }); G(() => karas3d(.18), T(7, 4.6), T(7, 40), { x: .5, y: .72, z: -.9, f: 2, kier: -1 }); G(() => karas3d(.16), T(7, 3.2), T(7, 40), { x: -.6, y: .76, z: -1.2, f: 4 });
}
const JA = [-23.4, -1.6], JB = [-19.0, -1.6];
const gladka = (r, sy) => { r.userData.wnetrze.scale.y *= sy; return r; };
function LETNI(n) {
  nowaScena({ ...LATO, wodaC: '#7fd0c8', wodaG: '#3f9a96', wodaK: .06, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  if (n === 11) return POMOST(n);
  const bA = TEREN(...JA), bB = TEREN(...JB);
  KL = [[T(10, 0), [JA[0] - .1, .25, JA[1] + 2.7], [JA[0], -.1, JA[1]]], [T(10, 1.6), [JA[0], -.55, JA[1] + 2.4], [JA[0], bA + .55, JA[1]]], [T(10, 8.4), [JA[0] + .15, bA + .85, JA[1] + 2.2], [JA[0] + .05, bA + .42, JA[1]]],
    [T(10, 10.0), [JB[0] - .1, bB + .9, JB[1] + 2.4], [JB[0], bB + .42, JB[1]]], [T(10, 15.8), [JB[0] + .1, bB + .85, JB[1] + 2.2], [JB[0], bB + .42, JB[1]]]];
  kamera(n); ustawObszar(-21, -1.6); babelki(12); mul(110); promienie(5, .25); for (const P of [JA, JB]) drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, P[0], P[1] - .3, { promien: 2.2, ziarno: 12 });
  // staw bez drapieżnika: gromada drobnych, smukłych karasi (każdy z własnym rytmem i torem)
  for (let i = 0; i < 13; i++) { const f = i * 2.4, v = .22 + .05 * (i % 4), rx = .35 + .09 * (i % 5), rz = .2 + .05 * (i % 3), cx = JA[0] - .5 + .2 * (i % 6), cy = bA + .36 + .115 * ((i * 5) % 9), cz = JA[1] + .35 - .2 * (i % 7), zn = i % 3 ? 1 : -1;
    const poz = g => { const a = zn * v * (g - S0[9]) + f; return [cx + rx * Math.cos(a), cy + .04 * Math.sin(1.1 * a + i), cz + rz * Math.sin(a)]; };
    const r = gladka(postaw(karas3d(.088 + .008 * (i % 4)), ...poz(S0[9])), .8); r.userData.ruch = g => { const p = poz(g), a = poz(g - .15), c = poz(g + .15); return { x: p[0], y: Math.min(-.2, p[1]), z: p[2], patrzNa: [p[0] + 60 * (c[0] - a[0]), p[2] + 60 * (c[2] - a[2])] }; }; }
  // jezioro ze szczupakiem: szczupak wisi przy dnie, trzy duże, wysokie karasie
  const Gb = goscie(n, S0, [JB[0], bB, JB[1]]);
  const sz = Gb(() => szczupak(.17, { mina: 'spokojny' }), T(10, 9.6), T(10, 40), { x: -.3, y: .34, z: -.5, dryf: .02 }); podpis(sz, 'szczupak', 30, -120, 10.2, 12.0, -.3, .06);
  Gb(() => gladka(karas3d(.27), 1.07), T(10, 10.6), T(10, 40), { x: .12, y: .72, z: .2, kier: -1, dryf: .015 }); Gb(() => gladka(karas3d(.23), 1.05), T(10, 11.4), T(10, 40), { x: .42, y: 1.0, z: -.9, kier: -1, f: 2, dryf: .02 });
}
const PM = [-20, 11.4], PMY = .65;
function POMOST(n) {
  pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, b = TEREN(px, pz - 2.6);
  KL = [[T(11, 0), [px - .7, .5, pz - 5.6], [px + .05, .62, pz - .3]], [T(11, 2.4), [px - .65, .16, pz - 5.2], [px, .1, pz - 1.2]], [T(11, 5.8), [px - .5, -.5, pz - 4.9], [px, -.72, pz - 2.4]], [T(11, 11.2), [px - .35, -.6, pz - 4.8], [px + .05, -.78, pz - 2.4]], [T(11, 13.2), [px - .5, .42, pz - 5.4], [px + .05, .5, pz - .4]], [T(11, 14.6), [px - .5, .46, pz - 5.4], [px + .05, .52, pz - .4]]];
  kamera(n); ustawObszar(px, pz - 2.5); babelki(12); mul(110); promienie(4, .22); drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, px, pz - 2.6, { promien: 2.4, ziarno: 21 });
  const st = { mina: 'zadowolony', korba: true, obrotyKorby: 0, ulozP: 'gora', ulozL: 'gw', chwytL: .9, chwytP: .95, wzdluzP: true, chwytWedki: [-.04, .57, .16], kierWedki: [-.1, .12, 1], glowaX: .1 };
  const w = postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + .2, PMY, pz + .45);
  zylka(w, g => [px + .25 + .04 * Math.sin(.5 * g), 0, pz - 2.7 + .04 * Math.sin(.33 * g)], true, null, { smukly: true });
  const G = goscie(n, S0, [px, b, pz - 2.5]), K = (w2, sy, t, d, o) => G(() => gladka(karas3d(w2), sy), T(11, t), T(11, d), o);
  for (let i = 0; i < 6; i++) K(.095 + .008 * (i % 3), .8, 3.2 + .25 * i, 5.8 + .15 * i, { x: -.6 + .24 * i, y: .82 + .1 * ((i * 2) % 5), z: .22 * (i % 3), f: i * 1.9, kier: i % 2 ? 1 : -1, dryf: .04 });
  K(.27, 1.06, 6.4, 40, { x: .12, y: .95, z: .1, dryf: .008 }); K(.23, 1.05, 7.0, 40, { x: -.3, y: 1.3, z: .8, f: 2, dryf: .012 });
  const sz = G(() => szczupak(.16, { mina: 'spokojny' }), T(11, 7.8), T(11, 40), { x: .1, y: .72, z: .35, kier: -1, dryf: .012 }); podpis(sz, 'szczupak', 330, 20, 8.2, 10.4, -.3, -.05);
}

// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const strz = (x0, y0, x1, y1, k = '#241726', gr = 8) => { const a = Math.atan2(y1 - y0, x1 - x0), p = (d, o) => `${(x1 + d * Math.cos(a + o)).toFixed(1)} ${(y1 + d * Math.sin(a + o)).toFixed(1)}`; return `<path d="M${x0} ${y0}L${x1} ${y1}M${p(-24, .5)}L${x1} ${y1}L${p(-24, -.5)}" fill="none" stroke="${k}" stroke-width="${gr}"/>`; };
const pudlo = (x, y, w, h, k, t, kt = '#241726', fs = 40) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${k}" stroke="#241726" stroke-width="6"/><text x="${x + w / 2}" y="${y + h / 2 + fs * .37}" text-anchor="middle" fill="${kt}" style="font-size:${fs}px">${t}</text>`;
// sc. 3: cukier → energia + kwas mlekowy; kwas wypełnia karpia
const T3 = () => RAMKA(`<g data-od="3.6">${pudlo(30, 30, 200, 84, '#fff', 'cukier')}</g><g data-od="2.9">${strz(244, 72, 306, 72)}${pudlo(320, 30, 200, 84, '#cfe8ff', 'mięsień')}</g><g data-od="3.2">${strz(534, 72, 576, 72)}<path d="M640 22 L596 84 H630 L620 128 L676 62 H644 Z" fill="#ffd400" stroke="#241726" stroke-width="6"/><text x="740" y="86" text-anchor="middle" fill="#241726">energia</text></g>
  <g data-od="5.6">${strz(420, 128, 420, 176, '#b3192b')}<text x="446" y="166" fill="#b3192b">kwas mlekowy</text></g>
  <g data-od="5.0"><clipPath id="cK"><path d="${SYL.karp.c}"/></clipPath>${ryba2('karp', 216, 312, 3.7, { wn: `<g clip-path="url(#cK)"><rect id="kwas3" x="-2" y="20" width="104" height="50" fill="#e0263b" opacity=".85"/></g>` })}</g>`, 420);
function animT3() { anim.push(g => { const r = document.getElementById('kwas3'); if (r) r.setAttribute('y', (17 - 37 * sm((g - T(3, 5.9)) / 4.6) + .5 * Math.sin(3 * g)).toFixed(2)); }); }
// sc. 4: karaś – w mięśniach kwas zamienia się w alkohol, alkohol wychodzi skrzelami
const T4 = () => RAMKA(`<path d="M0 0 H810 V340 H0 Z" fill="#d7f0f2"/>${ryba2('karas', 150, 196, 4.6, { wn: `<g clip-path="url(#cA)"><path data-od="2.4" d="M4 -30 H68 V30 H4 Z" fill="#f2a08c" opacity=".9"/><path data-od="2.4" d="M4 0 H68 M14 -12 L20 0 L14 12 M26 -18 L32 0 L26 15 M38 -20 L44 0 L38 16 M50 -20 L56 0 L50 16" fill="none" stroke="#c0523f" stroke-width=".9"/></g><path d="M76 -13 Q70 -1 76 11" fill="none" stroke="#7a2230" stroke-width="2"/><g data-od="9.3"><path d="M79 -11 Q74 -1 79 9 M82 -10 Q77 -1 82 8" fill="none" stroke="#e0263b" stroke-width="1.6"/></g>` })}<clipPath id="cA"><path d="${SYL.karas.c}"/></clipPath>
  <g id="cz4"></g><g data-od="2.4"><text x="40" y="52" fill="#b3192b">mięśnie</text><path d="M120 66 L236 150" stroke="#b3192b" stroke-width="5"/></g><g data-od="9.8"><text x="690" y="64" text-anchor="middle" fill="#8a5a00">skrzela</text></g>`, 340) + `<div class="kroki"><div class="krok" data-od=".9" data-do="6.0"><b>1</b><span>W mięśniach kwas mlekowy zmienia się w alkohol</span></div><div class="krok" data-od="6.2" data-do="9.0"><b>2</b><span>Pomaga enzym podobny do drożdżowego</span></div><div class="krok" data-od="9.3"><b>3</b><span>Alkohol ucieka przez skrzela, kwas się nie zbiera</span></div></div>`;
function animT4() { const los = Array.from({ length: 26 }, () => [window.losuj(), window.losuj(), window.losuj()]); anim.push(g => { const e = document.getElementById('cz4'); if (!e) return; let o = '';
  los.forEach(([a, b, c], i) => { const per = 3.4, u = ((g + a * per) % per) / per, on = sm((g - T(4, 2.8) - .5 * a) / .6); if (on <= 0) return; const alk = sm((g - T(4, 4.0) - .6 * b) / .6), wyj = sm((g - T(4, 9.2)) / 1.0);
    const xm = 196 + 230 * b + 10 * Math.sin(2 * g + i), ym = 190 + (c - .5) * 110 + 8 * Math.cos(1.7 * g + i); let x = xm, y = ym, q = 1;
    if (wyj > 0) { const v = u < .5 ? u / .5 : (u - .5) / .5; if (u < .5) { x = lerp(xm, lerp(xm, 505, v), wyj); y = lerp(ym, lerp(ym, 194, v), wyj); } else { x = lerp(xm, 515 + 230 * v, wyj); y = lerp(ym, 194 + (c - .5) * 210 * v, wyj); q = 1 - .9 * v * wyj; } }
    const k = alk > .5 && (wyj > 0 || i % 4) ? '#ffc21a' : '#c4142c'; o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(11 * on * q).toFixed(1)}" fill="${k}" stroke="#241726" stroke-width="3.5"/>`; }); e.innerHTML = o; }); }
// sc. 5: miernik promili
const XP = p => 70 + p * 440;
const T5 = () => RAMKA(`<path d="M${XP(0)} 170 H${XP(.5)} V214 H${XP(0)} Z" fill="#bfe8c9"/><path d="M${XP(.5)} 170 H${XP(1.5)} V214 H${XP(.5)} Z" fill="#f6b7ab"/><path d="M${XP(0)} 170 H${XP(1.5)} V214 H${XP(0)} Z" fill="none" stroke="#241726" stroke-width="6"/>${[0, .5, 1, 1.5].map(p => `<path d="M${XP(p)} 160 V224" stroke="#241726" stroke-width="6"/><text x="${XP(p)}" y="268" text-anchor="middle" fill="#241726">${String(p).replace('.', ',')}</text>`).join('')}
  <g data-od="5.2"><path d="M${XP(.5)} 170 V96" stroke="#b3192b" stroke-width="6" stroke-dasharray="4 12"/><text x="${XP(.5) + 4}" y="82" text-anchor="middle" fill="#b3192b" style="font-size:34px">kierowca nietrzeźwy</text></g>
  <g id="wsk5"><path d="M0 0 L-26 -44 H26 Z" transform="translate(0 164)" fill="#ffd400" stroke="#241726" stroke-width="6"/><text id="l5" x="0" y="106" text-anchor="middle" fill="#241726" style="font-size:54px">0</text></g>`, 290);
function animT5() { anim.push(g => { const e = document.getElementById('wsk5'); if (!e) return; const p = 1.0 * sm((g - T(5, 2.6)) / 1.9); e.setAttribute('transform', `translate(${XP(p).toFixed(1)} 0)`); document.getElementById('l5').textContent = p > .97 ? 'ok. 1' : p.toFixed(1).replace('.', ','); }); }
// sc. 6: podwojone geny – jedna kopia robi swoje, druga robi alkohol; u karpia druga prawie wyłączona
const gen = (x, y, k, id = '') => `<g ${id ? `id="${id}"` : ''} transform="translate(${x} ${y})"><rect x="-84" y="-22" width="168" height="44" rx="22" fill="${k}" stroke="#241726" stroke-width="6"/><path d="M-60 -20 q14 20 0 40 M-30 -20 q14 20 0 40 M0 -20 q14 20 0 40 M30 -20 q14 20 0 40 M60 -20 q14 20 0 40" fill="none" stroke="#241726" stroke-width="3.5" opacity=".55"/></g>`;
const T6 = () => RAMKA(`<g data-od="2.3"><text x="405" y="42" text-anchor="middle" fill="#241726">wspólny przodek, ok. 8 mln lat temu</text>${gen(405, 82, '#9fc8f0')}</g><g data-od="5.3">${strz(330, 112, 236, 146)}${strz(480, 112, 574, 146)}${gen(220, 178, '#9fc8f0')}${gen(590, 178, '#ffd06a')}</g>
  <text data-od="6.6" x="220" y="238" text-anchor="middle" fill="#1d4f86" style="font-size:34px">kopia 1: robi swoje</text><text data-od="7.9" x="590" y="238" text-anchor="middle" fill="#8a5a00" style="font-size:34px">kopia 2: robi alkohol</text>
  <path data-od="7.9" d="M30 262 H780" stroke="#241726" stroke-width="4" stroke-dasharray="4 12"/>
  <g data-od="8.9">${ryba2('karas', 70, 332, 1.7)}<text x="300" y="348" fill="#241726">karaś</text>${gen(590, 334, '#ffd06a')}<path d="M700 322 l16 20 l30 -34" fill="none" stroke="#1b6e3c" stroke-width="11"/></g>
  <g data-od="10.5">${ryba2('karp', 70, 420, 1.7, { kol: '#c99a50', pl: '#8a6a3c' })}<text x="300" y="436" fill="#241726">karp</text><g opacity=".45">${gen(590, 422, '#c9c4bb')}</g><text x="590" y="478" text-anchor="middle" fill="#b3192b" style="font-size:30px">prawie nieużywana</text></g>`, 500);
// sc. 7: zapas cukru w wątrobie i mięśniach; w pierwszym tygodniu bez tlenu wątroba oddaje prawie 80%
const T7 = () => RAMKA(`${ryba2('karas', 150, 176, 4.4, { wn: `<g clip-path="url(#c7)"><path data-od="6.2" d="M6 -30 H64 V1 H6 Z" fill="#ffd06a" opacity=".85"/></g><clipPath id="w7"><path d="M52 4 Q60 1 71 4 Q74 9 66 13 Q56 15 50 10 Z"/></clipPath><g data-od="5.6"><path d="M52 4 Q60 1 71 4 Q74 9 66 13 Q56 15 50 10 Z" fill="#fff4e0"/><g clip-path="url(#w7)"><rect id="wat7" x="48" y="0" width="30" height="20" fill="#e88a1a"/></g><path d="M52 4 Q60 1 71 4 Q74 9 66 13 Q56 15 50 10 Z" fill="none" stroke="#241726" stroke-width="1"/></g>` })}<clipPath id="c7"><path d="${SYL.karas.c}"/></clipPath>
  <g data-od="5.6"><path d="M412 226 L520 320" stroke="#241726" stroke-width="5"/><text x="528" y="342" fill="#b35a00">wątroba</text></g><g data-od="6.2"><text x="250" y="342" text-anchor="middle" fill="#8a5a00">mięśnie</text><path d="M250 306 V176" stroke="#241726" stroke-width="5"/></g>
  <g data-od="4.1"><rect x="700" y="40" width="64" height="236" rx="14" fill="#fff" stroke="#241726" stroke-width="6"/><rect id="bak7" x="706" y="46" width="52" height="224" fill="#e88a1a"/><path d="M700 100 h20 M700 158 h20 M700 216 h20" stroke="#241726" stroke-width="5"/></g>`, 360);
function animT7() { anim.push(g => { const e = document.getElementById('bak7'); if (!e) return; const k = sm((g - T(7, 4.1)) / 2.2) * (1 - .795 * sm((g - T(7, 8.6)) / 2.0)); e.setAttribute('y', (270 - 224 * k).toFixed(1)); e.setAttribute('height', (224 * k).toFixed(1)); document.getElementById('wat7').setAttribute('y', (16 - 15 * k).toFixed(2)); }); }
// sc. 9: skrzela gładkie → z blaszkami (powierzchnia ok. 7,5×)
const T9 = () => RAMKA(`<path d="M0 0 H810 V400 H0 Z" fill="#d7f0f2"/><g id="skrz9"></g><g data-od="4.1" data-do="7.0"><text x="60" y="66" fill="#1d4f86">dużo tlenu</text></g><g data-od="7.2"><text x="60" y="66" fill="#b3192b">mało tlenu</text></g>
  <g data-od="9.8"><rect x="566" y="120" width="214" height="170" rx="22" fill="#fff" stroke="#241726" stroke-width="6"/><text x="673" y="172" text-anchor="middle" fill="#241726" style="font-size:32px">powierzchnia</text><text id="l9" x="673" y="258" text-anchor="middle" fill="#1b6e3c" style="font-size:78px">1×</text></g>`, 400);
function animT9() { anim.push(g => { const e = document.getElementById('skrz9'); if (!e) return; const k = sm((g - T(9, 7.6)) / 2.2); let o = '';
  for (let j = 0; j < 3; j++) { const x = 150 + 150 * j, y0 = 100, y1 = 372; for (let i = 0; i < 13; i++) { const y = y0 + 14 + i * 20.5, kk = sm(k * 1.5 - .035 * i), L = 5 + 50 * kk, w = 1.6 * Math.sin(2.2 * g + i * .5 + j); o += `<path d="M${x - 15} ${y} q${-L * .6} ${-7 + w} ${-L} ${w} q${L * .4} 9 ${L} 7 Z M${x + 15} ${y} q${L * .6} ${-7 - w} ${L} ${-w} q${-L * .4} 9 ${-L} 7 Z" fill="#f0586a" stroke="#241726" stroke-width="3"/>`; }
    o += `<rect x="${x - 17}" y="${y0}" width="34" height="${y1 - y0}" rx="17" fill="#d43a50" stroke="#241726" stroke-width="5"/><path d="M${x} ${y0 + 20} V${y1 - 20}" stroke="#ff9aa6" stroke-width="7"/>`; } e.innerHTML = o;
  const s = 1 + 6.5 * sm((g - T(9, 9.9)) / 1.4); document.getElementById('l9').textContent = (s > 7.45 ? '7,5' : s < 1.05 ? '1' : s.toFixed(1).replace('.', ',')) + '×'; }); }
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;

const UJECIE = n => n === 7 ? JESIENNY(n) : n >= 10 && n <= 11 ? LETNI(n) : ZIMOWY(n);
// sc. 8: serce bije coraz wolniej (10 → 4 na minutę: na ekranie przyspieszone 6×), wzrok przygasa
function animT8() { let faza = 0, pop = null; anim.push(g => { const e = document.getElementById('serce8')?.querySelector('img'); const cz = g2 => { const t = g2 - S0[7], a = T(8, 5.0) - S0[7]; const f = u => u; return f(t) - .6 * (t > a ? (t - a) - .75 * (1 - Math.exp(-(t - a) / .75)) : 0); }; faza = cz(g); void pop; if (e) { const u = faza % 1, b = Math.exp(-((u - .12) ** 2) / .004) + .6 * Math.exp(-((u - .34) ** 2) / .005); e.style.transform = `scale(${(1 + .2 * b).toFixed(3)})`; }
  const l = document.getElementById('bpm8'); if (l) l.textContent = '10 → ' + (g < T(8, 6.2) ? '…' : '4'); const c = document.getElementById('noc'); if (c) c.style.opacity = (.75 * sm((g - T(8, 12.6)) / 1.2) * (1 - .55 * sm((g - T(8, 14.6)) / 1.2))).toFixed(3); }); }

const SC = {
  1: () => { UJECIE(1); return `<h1 style="top:250px" data-od=".05" data-do="6.6">Zero tlenu<br><span>pod lodem</span></h1>
      <div class="kafle2" style="top:1130px"><div class="ok" data-od="1.0"><span>Karaś wytrzyma</span><b>140 dni</b><small>dzięki alkoholowi, który robi sam</small></div></div>
      ${zr('Comp. Biochem. Physiol. A 1986 (karaś, do 140 dni bez tlenu) · Fagernes i in. 2017, Sci. Rep. 7: 7884')}`; },
  2: () => { UJECIE(2); return `<h1 style="top:250px" data-od=".2">Ile wytrzyma<br><span>bez tlenu?</span></h1>
      <div class="kafle2" style="top:1130px"><div class="zle" data-od="2.45"><span>Karp</span><b>kilka godzin</b><small>bez tlenu ginie</small></div><div class="ok" data-od="5.5"><span>Karaś</span><b>140 dni</b><small>w laboratorium, w zimnej wodzie</small></div></div>
      ${zr('Fagernes i in. 2017, Sci. Rep. 7: 7884 · Comp. Biochem. Physiol. A 1986')}`; },
  3: () => { UJECIE(3); animT3(); return `<h1 style="top:250px" data-od=".3">Co zabija<br><span>inne ryby?</span></h1>${tab('Ryba bez tlenu', 850, 2.0, T3())}
      ${zr('Fagernes i in. 2017, Sci. Rep. 7: 7884 (karp: nagromadzenie kwasu mlekowego)')}`; },
  4: () => { UJECIE(4); animT4(); return `<h1 style="top:250px" data-od=".3">Kwas zmienia<br><span>w alkohol</span></h1>${tab('Karaś bez tlenu', 850, .7, T4())}
      ${zr('Fagernes i in. 2017, Sci. Rep. 7: 7884')}`; },
  5: () => { UJECIE(5); animT5(); return `<h1 style="top:250px" data-od=".3" data-do="8.9">Karaś<br><span>na promilach?</span></h1><h1 style="top:250px" data-od="9.1">Szumi mu<br><span>w głowie?</span></h1>
      ${tab('Alkohol we krwi (promile)', 960, 2.2, T5())}<div class="chip" style="top:1350px;left:0;right:0;width:max-content;margin:0 auto" data-od="7.6" data-do="10.6">karaś dalej się rusza</div><div class="chip" style="top:1350px;left:0;right:0;width:max-content;margin:0 auto;font-size:36px" data-od="10.9">nie znalazłem takiego badania</div>
      ${zr('Comp. Biochem. Physiol. A 1986 (maks. ok. 0,1%) · Nilsson 2001 · kodeks karny, art. 115 § 16')}`; },
  6: () => { UJECIE(6); return `<h1 style="top:250px" data-od=".3">Skąd ta<br><span>sztuczka?</span></h1>${tab('Podwojone geny', 830, 2.1, T6())}
      ${zr('Fagernes i in. 2017, Sci. Rep. 7: 7884')}`; },
  7: () => { UJECIE(7); animT7(); return `<h1 style="top:250px" data-od=".4" data-do="7.0">Jesienią<br><span>robi zapas</span></h1><h1 style="top:250px" data-od="7.2">Tydzień<br><span>bez tlenu</span></h1>${tab('Zapas cukru', 850, 3.8, T7())}
      <div class="kafle2" style="top:1290px"><div class="zle" data-od="9.0"><span>Wątroba oddaje</span><b>prawie 80%</b></div><div class="ok" data-od="11.6"><span>Wystarcza na</span><b>ponad 6 tyg.</b></div></div>
      ${zr('Zoological Science 2016 (zapas jesienią) · J. Comp. Physiol. B 2016 (zużycie, 2 °C)')}`; },
  8: () => { UJECIE(8); animT8(); return `<div class="noc" id="noc"></div><h1 style="top:250px" data-od=".4">Oszczędza<br><span>na czym się da</span></h1>
      <div class="kafle2 trzy" style="top:1080px"><div class="sred" id="serce8" data-od="3.8">${I('serce')}<span>Serce</span><b id="bpm8">10 → 4</b><small>uderzenia na minutę</small></div><div class="ok" data-od="7.1">${I('energia')}<span>Energia</span><b>−45%</b><small>zimą, bez tlenu jeszcze mniej</small></div><div class="zle" data-od="12.6">${I('oko')}<span>Wzrok</span><b>przygasa</b></div></div>
      ${zr('J. Exp. Biol. 2017 (serce) · Comp. Biochem. Physiol. A 2023, 111537 i 2022, 111244 · Nilsson 2001')}`; },
  9: () => { UJECIE(9); animT9(); return `<h1 style="top:250px" data-od=".4">Skrzela<br><span>na zawołanie</span></h1>${tab('Skrzela karasia (schemat)', 850, 3.4, T9())}
      ${zr('Sollid i in. 2005, J. Exp. Biol. 208: 1109')}`; },
  10: () => { UJECIE(10); return `<h1 style="top:250px" data-od=".4" data-do="8.8">Zostaje<br><span>tylko on</span></h1><h1 style="top:250px" data-od="9.4">Tam, gdzie<br><span>jest szczupak</span></h1>
      <div class="kafle2" style="top:1150px"><div class="sred" data-od="5.8" data-do="9.2"><span>Bez drapieżników</span><b>dużo i drobne</b><small>smukłe</small></div></div>
      <div class="kafle2" style="top:1150px"><div class="ok" data-od="10.6"><span>Ze szczupakiem</span><b>mniej, ale większe</b><small>i wyższe: trudniej je połknąć</small></div></div>
      ${zr('Ecology and Evolution 2021 (12 jezior w Norwegii)')}`; },
  11: () => { UJECIE(11); return `<h1 style="top:1090px;left:340px" data-od=".3" data-do="2.2">Co z tego<br><span>dla nas?</span></h1><div class="lista" style="top:1060px">${R('stado', 'Staw bez szczupaka', 'dużo drobnych karasi', 2.6)}${R('szczupak', 'Na duże karasie', 'woda, w której jest szczupak', 5.9)}${R('termometr', 'Zimą: spokój', 'pości; wróć, gdy się ogrzeje', 9.3)}</div>
      ${zr('Ecology and Evolution 2021 · Zoological Science 2016; rady: wniosek z tych badań')}`; },
  12: () => { UJECIE(12); return `<div class="chip" style="top:250px" data-od=".3" data-do="2.2">karaś zimą zwalnia</div><h1 style="top:250px" data-od="2.6">A kto zimą<br><span>się ożywia?</span></h1>
      <div class="opis" style="top:1200px;max-width:740px" data-od="8.4">Następny odcinek · obserwuj<br><span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void etykieta; void POSTACIE; void V3;
uruchom({ sceny: SC, liczba: 12, tytul: 'RYBIA NAUKA <b>#07</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: n => ![1, 7, 8, 10, 11, 12].includes(n), dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
  kadry: [[1, 1], [1, 5], [2, 4], [2, 8], [3, 9], [4, 5], [4, 12], [5, 8], [6, 12], [7, 6], [7, 13], [8, 12], [9, 6], [9, 12], [10, 6], [10, 14], [11, 1], [11, 9], [11, 14], [12, 9]] });
