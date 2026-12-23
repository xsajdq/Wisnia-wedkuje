// FILM „Rybia Nauka #24 – czy sum poluje na gołębie?”
// Lektor i źródła: data/nauka/golebie.json, scenariusz: nauka/scenariusze/golebie.md.
// Światy: żwirowa wysepka pół na pół (sc. 1, 3, 4, 6, 7) i z brzegu (5), jezioro pół na pół (10), pomost (12), pod wodą (pozostałe).
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, PRZYNETY, zylka, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, toon, otoczka, mietus3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, kamien, drobiazgiDna } from './silnik.js';
import { golab } from './golab.js';
import { REKWIZYTY } from './rekwizyty.js';
import { TEK } from './otoczenie.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [6.3, 6.4, 8.6, 6.1, 8.8, 8.3, 7.6, 11, 11, 9.5, 7.9, 11, 6.8];
const DP = [6.3, 6.4, 8.6, 6.1, 8.8, 8.3, 7.6, 11, 11, 9.5, 7.9, 11, 6.8];
const KOTW = null;
const { S0, T } = zegar(D, DP, KOTW);
let KL = null; const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
const ploc = w => ryba3d('ploc', w), SA = w => sandacz(w, { mina: 'spokojny' }), SZ = w => szczupak(w, { mina: 'spokojny' }), OK = w => okon3d(w, { mina: 'spokojny' });
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;
const drobiazgi = (x, z, ziarno, promien = 2.4) => drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien, ziarno });
const prosto = r => { const f = r.userData.ruch; r.userData.ruch = g => { const p = f(g); return { ...p, patrzNa: [p.x + 20, p.z] }; }; return r; };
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



// ---------- wysepka: brzeg od strony wody w punkcie (X0, ZI); woda po lewej, żwir po prawej ----------
const X0 = -21.6, ZI = .6, WX = X0 + 1.82, NAC = .73;
const wyspaH = (x, z) => { const r = Math.hypot((x - WX) / 2.6, (z - ZI) / 1.5) + .02 * Math.sin(3 * x + 1) * Math.sin(2.3 * z), u = r - .42; return .2 - NAC * .5 * (u + Math.sqrt(u * u + .004)); };
function WYSPA(n, { kam: KK, lat = LATO }) {
  nowaScena({ ...UPAL, ...(lat === LATO ? {} : lat), seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true, teren: H => (x, z) => Math.max(H(x, z), wyspaH(x, z)) }); ujecie(S0[n - 1]);
  bezRoslin(X0 - 2.2, X0 + 5.5, ZI - 2.6, ZI + 5); KL = KK.map(([t, p, c]) => [S0[n - 1] + t, [X0 + p[0], p[1], ZI + p[2]], [X0 + c[0], c[1], ZI + c[2]]]); kamera(n); ustawObszar(X0 - .3, ZI + .8); babelki(3); mul(70); zwir(); }
function zwir() {   // gładka, gęsta siatka brzegu z drobnym żwirem + luźne otoczaki
  const g = new THREE.PlaneGeometry(9, 7, 220, 170).rotateX(-Math.PI / 2), P = g.attributes.position, K = [], a = new THREE.Color('#c9bfa6'), m = new THREE.Color('#8f8468'), d = new THREE.Color('#8d8a68'); g.translate(WX - .6, 0, ZI);
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = wyspaH(x, z); P.setY(i, y + .014 + .006 * Math.sin(9 * x + 4 * z) * Math.sin(7 * z - 3 * x)); const c = y > .05 ? a.clone() : y > -.02 ? a.clone().lerp(m, (.05 - y) / .07) : m.clone().lerp(d, Math.min(1, -y / .8)); K.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.computeVertexNormals(); const t = TEK.dno().clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 4); const q = new THREE.Mesh(g, toon('#ffffff', { vertexColors: true, map: t })); q.receiveShadow = true; scene.add(q);
  const N = 2600, I = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 7), toon('#ffffff'), N), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), k = new THREE.Color(); let zz = 7; const los = () => (zz = (zz * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) { const A = los() * 6.283, r = 1.05 * Math.sqrt(los()), x = WX + 2.6 * r * Math.cos(A), z = ZI + 1.5 * r * Math.sin(A), w = .007 + .02 * los() * los(); p.set(x, wyspaH(x, z) + .014 + w * .15, z); s.set(w * (1 + .6 * los()), w * .5, w); I.setMatrixAt(i, M.compose(p, Q.setFromEuler(E.set(0, los() * 6, 0)), s)); I.setColorAt(i, k.set(['#b9b1a0', '#9c958a', '#d8d1c0', '#857e74', '#c2a98a'][i % 5])); }
  I.layers.set(NOINK); I.receiveShadow = true; I.frustumCulled = false; scene.add(I); }
// gołąb: pl(g) → { x, z, y?, kat (rad: 0 = dziób w prawo), krok, pije, lot }
function PTASZEK(pl, o = {}) { const p = golab(o); scene.add(p); anim.push(g => { const q = pl(g), x = X0 + q.x, z = ZI + q.z; p.position.set(x, Math.max(wyspaH(x, z), -.075) + .016 + (q.y || 0), z); p.rotation.y = q.kat || 0; p.visible = !q.nie; p.userData.anim(g, q); }); return p; }
const krokDo = (g, t0, v, dl) => { const u = Math.max(0, g - t0), T1 = dl / v; return u >= T1 ? dl : v * u; };
// odlot: od chwili tf w górę i w prawo (mieszane płynnie)
const ODLOT = (q, g, tf, vx = 1.5, vy = 1.35, vz = -.3) => { const u = g - tf; if (u <= 0) return q; const w = u * u / (u + .12), k = sm(u / .3), c = q.kat ?? 0; return { ...q, x: q.x + vx * w, y: vy * w, z: q.z + vz * w, kat: c + (Math.sign(c || 1) * (vz < 0 ? .2 : -.2) - c) * k, lot: sm(u / .12), pije: (q.pije || 0) * (1 - sm(u / .1)), nie: u > 3 }; };
// atak suma: podpływa po dnie, w ts wyskakuje na brzeg, chwilę leży i zsuwa się z powrotem; zwraca { r, x(g) }
function ATAK(ts, { w = .25, start = -1.25, v = .16, ile = -.1, lezy = .75, wraca = 1.25, z = 0, lapie = null, dalej = 0 } = {}) {
  const r = SU(w); r.userData.bezKolizji = true; const Lb = r.userData.ryba.anat.Lb, W = r.userData.wnetrze, st = r.userData.ryba.st, x1 = start + v * 1.4, tS = ts - .42;   // x: położenie środka ryby względem linii wody
  const X = g => { const a = g < tS ? x1 + v * (g - tS) : x1, k = g < tS ? 0 : g < ts ? .5 * ((g - tS) / .42) ** 2 * 1 : 1; if (g < tS) return a; if (g < ts + .0) { const u = (g - tS) / .42; return x1 + v * (g - tS) + (ile - x1 - v * .42) * (u * u * u * (u * (6 * u - 15) + 10)); }
    void k; const u2 = Math.min(1, Math.max(0, (g - ts - lezy) / wraca)), s = u2 * u2 * u2 * (u2 * (6 * u2 - 15) + 10); const o = Math.max(0, g - ts - lezy - wraca + .35); return ile + (start - .1 - ile) * s - dalej * o * o / (o + .7); };
  postaw(r, X0 + X(0), -.3, ZI + z); r.userData.ruch = g => ({ x: X0 + X(g), y: 0, z: ZI + z, patrzNa: [X0 + X(g) + 20, ZI + z] });
  anim.push(g => { const x = X0 + X(g), h = q => wyspaH(x + q, ZI + z) + .014, a = Math.atan2(h(.42 * Lb) - h(-.42 * Lb), .84 * Lb), ld = sm((g - tS) / .3) * (1 - sm((g - ts - lezy - .3) / .9)); r.position.set(x, Math.max(h(-.25 * Lb), h(0), h(.25 * Lb) - .02) + lerp(.17, .072, ld) * w / .25, ZI + z); W.rotation.z = a * lerp(.75, 1, ld); W.rotation.x = 0;
    const wije = g > ts && g < ts + lezy + wraca ? sm((g - ts) / .15) * (1 - sm((g - ts - lezy - wraca + .5) / .5)) : 0; st.luk = .9 * wije * Math.sin(8.5 * (g - ts)); st.paszcza = g > tS + .1 && g < ts + (lapie ? .06 : .3) ? 1 : lapie && g < ts + 4 && g >= ts ? .35 : 0; st.paszczaCzas = .1; st.wasyW = .75 * sm((g - tS + 1.2) / .6) * (1 - sm((g - ts - 1) / .6)); });
  // rozbryzg przy wyskoku i zsuwaniu
  for (const [t0, N, V] of [[tS + .16, 90, 1.5], [ts + lezy + .35, 40, .8]]) chmura(N, (g, i, q) => { const u = g - t0 - q[3] * .22; if (u < 0 || u > .9) return null; const y = V * (.5 + q[1]) * u - 4.9 * u * u; return y < -.02 ? null : [X0 - .22 + (q[0] - .35) * .5 + (q[0] - .3) * 1.3 * u, y, ZI + z + (q[2] - .5) * (.4 + 1.6 * u), 1 - .5 * u]; }, { kolor: '#e8fbff', r: .013, op: .9 });
  return { r, X, ts, Lb }; }
const BOK = (dl, cy = -.02, dx = -.1, dz = 3.25) => [[0, [dx, .055, dz], [dx, cy, 0]], [dl, [dx + .05, .055, dz - .12], [dx + .05, cy, 0]]];
// kręgi drgań od punktu (nakładka na wierzchu)
function KREGI(x, y, z, od, doT, { ile = 3, okres = .75, R = .5, kol = '#ffd400' } = {}) { for (let i = 0; i < ile; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.95, 1, 64), new THREE.MeshBasicMaterial({ color: kol, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); m.layers.set(NAKLADKA); m.renderOrder = 200; m.position.set(x, y, z); scene.add(m);
  anim.push(g => { const f = ((g - od) / (okres * ile) + i / ile) % 1, on = g > od && g < doT; m.visible = on && f > 0; if (!m.visible) return; m.scale.setScalar(.04 + R * f); m.material.opacity = .95 * (1 - f) * Math.min(1, (g - od) / .3) * Math.min(1, (doT - g) / .3); }); } }
// sum wpływa z lewej i zatrzymuje się na płyciźnie, głową do brzegu (xk = położenie środka względem linii wody)
function PRAWO(w, xk, z, t0, f = 0) { const r = SU(w); r.userData.bezKolizji = true; postaw(r, X0 + xk, -.3, ZI + z); r.userData.ruch = g => { const u = g - t0 + 1.2, X = X0 + xk + .012 * Math.sin(.6 * g + f) - 1.5 * Math.exp(-.5 * (u + Math.sqrt(u * u + .5)) / .85); return { x: X, y: wyspaH(X, ZI + z) + .52 * w + .03, z: ZI + z, patrzNa: [X + 20, ZI + z] }; }; anim.push(() => { r.userData.wnetrze.rotation.z = .2; }); return r; }
function BRZEG(n) { const t = q => T(n, q), g0 = S0[n - 1];
  if (n === 1) { WYSPA(1, { kam: BOK(D[0], .2, -.18) }); ATAK(2.1, { start: -.95, v: .1 });
    PTASZEK(g => ODLOT({ x: .2, z: .02, kat: Math.PI, pije: sm((g + .4) / .4) * (.75 + .25 * Math.sin(3 * g)) }, g, 1.86));
    PTASZEK(g => ODLOT({ x: .62 - krokDo(g, -1, .12, .25), z: -.3, kat: Math.PI - .3, krok: krokDo(g, -1, .12, .25) }, g, 1.98, 1.2, 1.5), { odcien: -.06 }); }
  if (n === 3) { WYSPA(3, { kam: BOK(D[2], .12, -.5) });
    PTASZEK(g => ({ x: .14, z: -.05, kat: Math.PI + .15, pije: sm((g - t(2.6)) / .5) * (.7 + .3 * Math.sin(2.6 * g)) })); PTASZEK(g => { const k = krokDo(g, g0 - .5, .13, .62); return { x: .72 - k, z: .22, kat: Math.PI, krok: k }; }, { odcien: .05 });
    PTASZEK(g => ({ x: -.13, z: -.32, kat: Math.PI - .5, pije: .5 + .5 * Math.sin(5 * g), bok: 0 }), { odcien: -.06 }); PTASZEK(g => { const k = krokDo(g, t(1), .1, .5); return { x: .3 + k, z: -.55, kat: .1, krok: k }; });
    PRAWO(.21, -.88, .05, t(5.2)); PRAWO(.17, -1.02, .75, t(6.1), 2); }
  if (n === 4) { WYSPA(4, { kam: BOK(D[3], -.48, -.35) }); PTASZEK(g => { const k = krokDo(g, g0 - 1, .11, .5); return { x: .75 - k, z: 0, kat: Math.PI, krok: k }; }); PTASZEK(g => ({ x: .4, z: -.4, kat: .3, pije: 0 }), { odcien: -.06 }); PRAWO(.21, -.8, .05, g0 - 3); }
  if (n === 5) { WYSPA(5, { kam: [[0, [1.0, .62, 2.35], [-.02, .02, 0]], [D[4], [.75, .55, 2.45], [-.06, .0, 0]]] }); const A = ATAK(t(1.7), { lapie: true, ile: -.12, lezy: .7, dalej: .6 });
    const p = PTASZEK(g => ({ x: .16, z: 0, kat: Math.PI * (1 - sm((g - A.ts + .32) / .26)) + .1, pije: (.6 + .4 * Math.sin(3 * g)) * (1 - sm((g - A.ts + .4) / .15)), lot: .8 * sm((g - A.ts + .15) / .15) })); anim.push(g => { const u = g - A.ts + .06, q = A.r.userData.ryba.pysk(), sx = q.x + .12, d = sx - p.position.x; if (g < A.ts - .4) return;   // pysk dogania ptaka: od zetknięcia ptak jedzie z pyskiem (gładkie maksimum), potem w paszczy do wody
      if (u < 0) { p.position.x += .5 * (d + Math.sqrt(d * d + .0009)) * sm((g - A.ts + .4) / .1); p.position.y = lerp(p.position.y, q.y - .115, sm((d + .02) / .1)); return; }
      p.position.set(sx + .0004, q.y - .115, ZI); p.userData.anim(g, { lot: .8 * (1 - sm((u - 1.0) / .5)), krok: 0 }); p.visible = u < 5; });
    PTASZEK(g => ODLOT({ x: .7, z: -.35, kat: Math.PI - .4, pije: 0 }, g, A.ts - .1, 1.2, 1.5), { odcien: -.06 });
    const B = ATAK(t(5.9), { start: -1.95, v: .5, lezy: .8 }); PTASZEK(g => { const k = krokDo(g, t(2.4), .3, .8); return ODLOT({ x: 1.0 - k, z: .04, kat: Math.PI, krok: k }, g, B.ts - .22, 1.5, 1.4); }, { odcien: .04 }); }
  if (n === 6) { WYSPA(6, { kam: BOK(D[5]) }); const A = ATAK(t(3.3), { v: .1, start: -1.15 }); PTASZEK(g => { const k = krokDo(g, g0 - .5, .1, .34); return ODLOT({ x: .52 - k, z: .06, kat: Math.PI, krok: k }, g, A.ts - .2, 1.5, 1.4); });
    PTASZEK(g => ({ x: .44, z: .36, kat: Math.PI + .1, stoi: 1, bok: 0 }), { odcien: -.06 }); }
  if (n === 7) { WYSPA(7, { kam: [[0, [-.27, .05, 2.15], [-.27, .06, 0]], [D[6], [-.25, .05, 2.0], [-.25, .05, 0]]] }); PTASZEK(g => { const u = g - g0; return { x: .1 - .03 * Math.sin(1.1 * u), z: -.02, kat: Math.PI, krok: .05 * Math.sin(1.1 * u) + 1, pije: 0 }; });
    const r = SU(.2); r.userData.bezKolizji = true; postaw(r, X0 - .85, -.2, ZI + .05); const Lb = r.userData.ryba.anat.Lb; r.userData.ruch = g => { const x = X0 - .64 + .012 * Math.sin(.8 * g); return { x, y: wyspaH(x, ZI) + .13, z: ZI + .05, patrzNa: [x + 20, ZI + .05] }; };
    anim.push(g => { r.userData.wnetrze.rotation.z = .2; r.userData.ryba.st.wasyW = .85 * sm((g - t(1)) / .7) + .08 * Math.sin(5 * g); }); void Lb; KREGI(X0 - .02, -.03, ZI + .1, t(4.6), g0 + D[6], { R: .3 }); }
}
function WODA(n) {
  nowaScena({ ...UPAL, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = -23.0, z = -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]];
  KL = [K(S0[n - 1], -.06, b + .85, 2.15, 0, b + .36), K(S0[n], .06, b + .85, 2.05, 0, b + .36)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .25); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const od = t => T(n, t), L = (r, dx, y, dz, o = {}) => STOI(r, x + dx, b + y, z + dz, o);
  if (n === 2) L(SU(.24), -.02, .5, .1);
  if (n === 8) L(SU(.21), -.02, .66, .1, { f: 1 });
  if (n === 9) L(SU(.24), -.02, .52, .1, { f: 2 });
  if (n === 11) { L(SU(.21), .0, .47, .2, { f: 1 }); for (let i = 0; i < 6; i++) PLYNIE(ryba3d('ploc', .1 + .012 * (i % 3)), x + .45 + (i % 3) * .3, b + .74 + .1 * (i % 2) + .02 * i, z - .1 - .16 * (i % 3), od(.2 + .18 * i), .12 + .012 * i, i * 1.7); }
  if (n === 13) { L(ryba3d('leszcz', .23), .0, .4, .1, { f: 1 }); }
}
// jezioro pół na pół: mewa na wodzie, sum pod nią (sc. 10)
function TAFLA(n) { const g0 = S0[n - 1], x = -21, z = -2.2; nowaScena({ ...UPAL, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(g0); bezRoslin(x - 1.6, x + 1.6, z - 2, z + 4);
  KL = [[g0, [x - .05, .055, z + 3], [x, -.42, z]], [S0[n], [x + .05, .055, z + 2.85], [x, -.42, z]]]; kamera(n); ustawObszar(x, z); babelki(5); mul(90); drobiazgi(x, z, 14);
  PLYNIE(SU(.25), x + .5, -.33, z + .1, g0, .055); return { x, z, g0 }; }
function POMOST(n) {
  nowaScena({ ...UPAL, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[n - 1];
  KL = [[g0, [px - .5, .07, pz - 6.4], [px + .1, .12, pz]], [g0 + 15, [px - .2, .06, pz - 6.1], [px + .1, .1, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
  const st = { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .15, kierWedki: [-.1, .5, 1], chwytWedki: [-.035, .59, .14] };
  postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + .1, PMY, pz + .45); PLYNIE(SU(.17), px + .45, -.72, pz - 4, g0, .035);
}
// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const TLO = '<rect width="810" height="400" fill="#fff8e6"/>';


// ptaszek do tablicy (sc. 4)
const PTAK = (x, y, kol) => `<g transform="translate(${x} ${y})"><path d="M4 26C10 14 24 10 38 14C44 2 60 2 62 12L72 16L62 19C60 34 46 42 30 40L6 46L14 34Z" fill="${kol}" stroke="#241726" stroke-width="4"/><circle cx="55" cy="11" r="3" fill="#241726"/></g>`;
const T4 = () => RAMKA(`${TLO}${Array.from({ length: 54 }, (_, i) => `<g data-od="${(.5 + i * .022).toFixed(2)}">${PTAK(26 + (i % 9) * 85, 16 + Math.floor(i / 9) * 58, '#cdd5df')}</g>`).join('')}${Array.from({ length: 15 }, (_, i) => `<g data-od="${(2.2 + i * .05).toFixed(2)}">${PTAK(26 + (i % 9) * 85, 16 + Math.floor(i / 9) * 58, '#f08a3c')}</g>`).join('')}`, 372);
// sc. 8: przedziały udziału gołębi w diecie dwóch skrajnych sumów (95%)
const PRZ = (y, od, nazwa, a, b, kol, op) => `<g data-od="${od}">${Txt(28, y + 40, nazwa, '#241726', 38)}<rect x="196" y="${y}" width="580" height="50" rx="10" fill="#efe3c4" stroke="#241726" stroke-width="5"/><rect x="${196 + 5.8 * a}" y="${y}" width="${5.8 * (b - a)}" height="50" rx="10" fill="${kol}" stroke="#241726" stroke-width="5"/>${Txt(196 + 2.9 * (a + b), y + 39, op, '#241726', 38, 'middle')}</g>`;
const T8 = () => RAMKA(`${TLO}${PRZ(22, 5.1, 'jeden sum', 12, 78, '#f08a3c', '12–78%')}${PRZ(94, 7.2, 'inny sum', 0, 51, '#ffd98a', '0–51%')}<g data-od="4.9">${[0, 50, 100].map(q => Txt(196 + 5.8 * q, 186, q + '%', '#241726', 32, q === 0 ? 'start' : q === 100 ? 'end' : 'middle')).join('')}</g>`, 200);
// sc. 10: ptaki z żołądków; sc. 11: udział płoci
const T10 = () => RAMKA(`${TLO}${[['łyska', 5.95], ['perkoz', 6.3], ['kormoran', 6.65], ['mewa', 7.5]].map(([a, od], i) => `<g data-od="${od}"><rect x="${28 + (i % 2) * 384}" y="${22 + Math.floor(i / 2) * 94}" width="370" height="80" rx="16" fill="${i === 3 ? '#ffd98a' : '#dfe7ef'}" stroke="#241726" stroke-width="5"/>${Txt(213 + (i % 2) * 384, 80 + Math.floor(i / 2) * 94, a, '#241726', 50, 'middle')}</g>`).join('')}`, 216);
const T11 = () => RAMKA(`${TLO}<g data-od="1.8"><rect x="28" y="26" width="754" height="70" rx="14" fill="#efe3c4" stroke="#241726" stroke-width="5"/></g><g data-od="4.2"><rect x="28" y="26" width="${754 * .88}" height="70" rx="14" fill="#8fd08a" stroke="#241726" stroke-width="5"/>${Txt(28 + 754 * .44, 80, 'płoć 88%', '#1b4d2c', 52, 'middle')}</g><g data-od="5.0">${Txt(28 + 754 * .94, 140, 'reszta', '#241726', 36, 'middle')}</g>`, 160);

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const K2 = (...K) => `<div class="kafle2" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const ZC = zr('Cucherousset i in. 2012, PLoS ONE (rzeka Tarn, Francja)'), ZV = zr('Vejřík i in. 2017, Scientific Reports (jeziora Most i Milada)');
const SC = {
  1: () => { BRZEG(1); return `<div data-od=".05" data-do="2.55">${H('Ryby polują', 'tylko w wodzie?', .05)}</div><div data-od="2.6">${H('Ta łapie', 'gołębie na brzegu', 2.6)}</div>${ZC}`; },
  2: () => { WODA(2); return `${H('To', 'sum', .1)}${K2(['sred', 2.1, 'Rzeka Tarn', 'Francja'], ['sred', 4.2, 'Środek miasta', 'Albi'])}${ZC}`; },
  3: () => { BRZEG(3); return `${H('Gołębie u góry,', 'sumy na dole', 1.8)}${ZC}`; },
  4: () => { BRZEG(4); return `${H('54 ataki,', '15 udanych', .7)}${tab('Każdy gołąb to jeden atak', 860, .3, T4())}${ZC}`; },
  5: () => { BRZEG(5); return `${H('Ponad pół ryby', 'poza wodą', 5.4)}${K2(['sred', .6, 'Cały atak', 'do 4 sekund'], ['zle', 4.1, 'W 4 na 10', 'ponad pół'])}${ZC}`; },
  6: () => { BRZEG(6); return `${H('Atakuje tylko', 'ptaki w ruchu', 2.1)}${K2(['zle', 3.3, 'Rusza się', 'atak'], ['ok', 4.2, 'Stoi', 'spokój'])}${ZC}`; },
  7: () => { BRZEG(7); return `${H('Wąsy w górę', 'i czuje drgania', 1.0)}${ZC}`; },
  8: () => { WODA(8); return `${H('Nie każdy sum', 'je gołębie', .5)}${tab('Ile gołębi w diecie?', 980, 4.8, T8())}${zr('Cucherousset i in. 2012 (14 sumów, przedziały 95%)')}`; },
  9: () => { WODA(9); return `${H('W tej rzece', 'sum jest obcy', 1.1)}${K2(['zle', 3.3, 'Tarn, Francja', 'wpuszczony w 1983'], ['ok', 6.0, 'W ojczyźnie suma', 'nie znano tego'])}${ZC}`; },
  10: () => { const { x, z, g0 } = TAFLA(10); const m = REKWIZYTY.mewa({ dl: .42 }); scene.add(m); anim.push(g => { const u = g - g0; m.position.set(x + 2.2 - .3 * u, .15 + .03 * Math.sin(1.1 * u), z - .35); m.rotation.set(.08 * Math.sin(.9 * u), Math.PI + .25, .04 * Math.sin(1.1 * u + 1)); m.userData.anim(g, { zloz: 0, szyb: .5 + .5 * Math.sin(.8 * u) }); }); return `${H('A w Czechach', 'jadły też ptaki', 3.6)}${tab('Ptaki w żołądkach sumów', 1050, 5.0, T10())}${ZV}`; },
  11: () => { WODA(11); return `${H('Ale głównie', 'je ryby', .5)}${tab('Zdobycz sumów, Most 2015', 1090, 1.7, T11())}${ZV}`; },
  12: () => { POMOST(12); return `<div class="lista" style="top:1010px">${R('miejsce', 'Szukaj też płytko', 'tuż przy brzegu', 2.4)}${R('przyneta', 'Przynęta w ruchu', 'sum czuje drgania', 5.1)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 8.2)}</div>${ZC}`; },
  13: () => { WODA(13); return `${H('Gdzie są ryby', 'latem i zimą?', .1)}<div class="opis" style="top:560px;max-width:620px" data-od="3.0">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void NOC; void DZIEN; void KWIECIEN; void ploc; void SA; void SZ; void OK; void PP; void KP; void wskaz; void zylka; void rdestnice; void trzciny; void goscie; void ryba2; void PRZYNETY; void otoczka; void mietus3d; void atak; void naRybie; void podpis; void POSTACIE;
uruchom({ sceny: SC, liczba: 13, tytul: 'RYBIA NAUKA <b>#24</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
kadry: [[1, 2.2], [2, 5], [3, 6], [4, 5], [5, 2], [6, 5], [7, 5], [8, 8], [9, 7], [10, 8], [11, 6], [12, 9], [13, 4]] });
