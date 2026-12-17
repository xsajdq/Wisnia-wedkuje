// FILM „Rybia Nauka #04 – czy ryby słyszą, jak rozmawiasz na brzegu?” (ciągłe ujęcie w tym samym jeziorze co odcinki 1–3).
// Lektor i źródła: data/nauka/sluch.json, scenariusz: nauka/scenariusze/sluch.md.
// Ujęcie: start tam, gdzie skończył się odc. 3 (wędkarz na pomoście) – pół na pół: fale głosu odbijają się od tafli, okoń pod pomostem
// → zbliżenie na głowę okonia (ucho wewnętrzne, otolity) → płocie i karp (aparat Webera) → szczupak i okoń w roślinach (słabszy słuch)
// → okoń z boku (linia boczna) → pale pomostu i łódka przy pomoście: drgania idą prosto do wody
// → łódka z silnikiem odpływa od pomostu (płocie uciekają, okonie chwilę niespokojne, szczupak bez zmian) → łódka staje, wędkarz rzuca
// → pomost: rady → zapowiedź.
import { THREE, add, kam, postaw, wedkarz3d, okon3d, szczupak, plotka3d, karp3d, uruchom, TEREN, anim, sm, lerp, ujecie, wstaw, nowaScena, swiatJezioro,
  pomost, LATO, etykieta, wskaz, przypnij, babelki, mul, promienie, kregi, wazka, ustawObszar, toon, NOINK, camera } from './silnik.js';
import { REKWIZYTY } from './rekwizyty.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- czasy scen (s) – do makiety ok. 3 słowa/s; po lektorze dopasowane do plan.json ----------
const D = [6.5, 8.5, 10, 11, 10.5, 14, 11.5, 6.5, 10.5, 8];
const S0 = [0]; for (const d of D) S0.push(S0[S0.length - 1] + d);
const T = (n, t) => S0[n - 1] + t;

// ---------- świat (ten sam co w odc. 1–3, słoneczne lato) ----------
const PM = [-20, 11.4], PMY = .65;   // pomost: oś x, koniec (z), wierzch desek
function JEZIORO() { nowaScena({ ...LATO, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); pomost(PM[0], 21.5, PM[1]); }
const [px, pz] = PM;
const WED = [px + .2, PMY, pz + .45];            // wędkarz na końcu pomostu (tam, gdzie stał na końcu odc. 3)
const UST = [WED[0] - .02, PMY + 1.6, WED[2] - .12];   // usta wędkarza (źródło fal głosu)
const PAL = [[px - .75, pz + .5], [px + .75, pz + .5]];   // ostatnie pale pomostu (z = 11,9)
const NAD = p => [p[0], Math.max(p[1], TEREN(p[0], p[2]) + .45), p[2]];   // kamera nigdy pod dnem
// miejsce przed pomostem z głębszą wodą – tu stał okoń w odc. 2–3
const Q = () => { const x = px + .3, z = pz - 4.2, yb = TEREN(x, z); return [x, Math.min(-.55, yb + .55), z]; };
let M = null;
function miejsca() {
  if (M) return M;
  const WE = [-15.6, 4.6];                                          // rośliny na płytkiej półce (szczupak)
  return (M = { WE, yWE: TEREN(...WE) });
}

// ---------- łódka przy pomoście: w sc. 7 odpala silnik i odpływa w głąb jeziora (−z), w sc. 8 staje ----------
const LB0 = [px + 1.75, pz + 1.2];
const V_LODZ = 1.7, T_SIL = () => T(7, 1.0), T_STOP = () => T(8, .4);
// droga przebyta (m): rozruch 2 s, stała prędkość, hamowanie 3 s (ciągła prędkość – bez szarpnięć)
const drogaLodzi = g => { const a = T_SIL(), b = T_STOP(); if (g <= a) return 0;
  const ruch = u => u <= 2 ? V_LODZ * u * u / 4 : V_LODZ * (u - 1);           // rozruch: v = V·u/2
  if (g <= b) return ruch(g - a);
  const sB = ruch(b - a), u = Math.min(g - b, 3); return sB + V_LODZ * (u - u * u / 6); };   // hamowanie: v = V·(1 − u/3)
const LODZ = g => [LB0[0], LB0[1] - drogaLodzi(g)];
const silnikPracuje = g => g > T_SIL() && g < T_STOP() + 2.5;

// ---------- tory ryb (czas rzeczywisty, płynnie) ----------
const OK = g => { const [qx, qy, qz] = Q(); return [qx - .26 + .05 * Math.sin(g * .21), qy - .05 + .02 * Math.sin(g * 1.3), qz + .03 * Math.sin(g * .17)]; };
// ławica płoci przed pomostem: spokojnie (0,08 m/s), po odpaleniu silnika przyspiesza do ok. 0,6 m/s (Jacobsen i in. 2014)
const T_PL = () => T_SIL() + .6;
const drogaPloci = g => { const u = g - T_PL(), e = u <= 0 ? 0 : u <= 1.2 ? u * u / 2.4 : u <= 5 ? u - .6 : u <= 7 ? 4.4 + (u - 5) - (u - 5) ** 2 / 4 : 5.4;   // zryw ok. 5 s, potem płynnie zwalnia
  return .08 * g + .52 * e; };
const PL0 = () => { const q = Q(); return [q[0] + 2.6, q[1] - .1, q[2] - 1.2]; };
const PL = g => { const p = PL0(), s = drogaPloci(g) - .08 * T(4, 3); return [p[0] - s, p[1] + .03 * Math.sin(g * .7), p[2] - .25 * Math.sin(s * .25)]; };
const KA = g => { const q = Q(); return [q[0] + 3.4 - .04 * (g - T(4, 0)), TEREN(q[0] + 3.4, q[2] - .6) + .35, q[2] - .6]; };   // karp przy dnie
const SZCZ = g => { const { WE, yWE } = miejsca(), u = g - T(5, 0); return [WE[0] - .35 + .03 * u, yWE + .55 + .02 * Math.sin(g * .9), WE[1] + .2]; };

// ---------- kamera ----------
let KL = null;
function klucze() {
  const { WE, yWE } = miejsca(), q = Q(), [lx, lz] = LB0;
  const QQ = (o, c = [0, 0, 0]) => [[q[0] + o[0], q[1] + o[1], q[2] + o[2]], [q[0] + c[0], q[1] + c[1], q[2] + c[2]]];
  const ze = (f, g, o, c) => { const p = f(g); return [NAD([p[0] + o[0], p[1] + o[1], p[2] + o[2]]), [p[0] + c[0], p[1] + c[1], p[2] + c[2]]]; };
  const glowa = (g, dz) => { const p = OK(g); return [[p[0] + .12, p[1] - .02, p[2] - dz], [p[0] + .06, p[1] - .12, p[2]]]; };
  const lodz = (g, o, c) => { const [x, z] = LODZ(g); return [[x + o[0], o[1], z + o[2]], [x + c[0], c[1], z + c[2]]]; };
  return [
    [0, [px + 3.4, .06, pz - 5.6], [px + .5, .75, pz]],                                   // 1: pół na pół – wędkarz na pomoście, okoń pod spodem
    [T(1, D[0]), [px + 3.2, .06, pz - 5.3], [px + .5, .75, pz]],
    [T(2, 2.4), [px + 2.6, .05, pz - 4.3], [px + .4, .55, pz]],                          // 2: fale odbite od tafli
    [T(2, D[1]), [px + 2.5, .05, pz - 4.1], [px + .4, .5, pz]],
    [T(3, 2.6), ...glowa(T(3, 2.6), .95), [px + 1.6, .2, pz - 5]],                         // 3: pod wodę – głowa okonia (ucho)
    [T(3, 6.3), ...glowa(T(3, 6.3), .9)],
    [T(3, D[2]), ...glowa(T(3, D[2]), .86)],
    [T(4, 2.2), ...ze(PL, T(4, 2.2), [.3, .05, 1.9], [.2, -.35, 0])],                   // 4: płocie i karp
    [T(4, D[3]), ...ze(PL, T(4, D[3]), [.2, .05, 1.8], [.1, -.35, 0])],
    [T(5, 2.8), ...ze(SZCZ, T(5, 2.8), [.35, .45, 1.8], [0, -.25, 0]), [-14, 1.2, 7]],    // 5: przelot do roślin – szczupak (i okoń w tle)
    [T(5, D[4]), ...ze(SZCZ, T(5, D[4]), [.3, .45, 1.7], [0, -.25, 0])],
    [T(6, 2.6), ...QQ([.1, .02, -1.05], [-.2, -.05, 0]), [-12, 1, 6]],                    // 6: okoń z boku – linia boczna
    [T(6, 5.6), ...QQ([.05, .03, -1.0], [-.22, -.05, 0])],
    [T(6, 8.0), [px + 5.6, .02, pz - 3.4], [px + .9, -.3, pz + .9]],                     //   pale pomostu i łódka – pół na pół
    [T(6, D[5]), [px + 5.5, .02, pz - 3.2], [px + .9, -.3, pz + 1.0]],
    [T(7, 1.0), ...lodz(T(7, 1.0), [6.4, .12, -2.2], [0, .15, -1.2])],                     // 7: łódka odpływa – kamera z boku, pół na pół
    ...[3.5, 6, 8.5].map(t => [T(7, t), ...lodz(T(7, t), [6.6, .12, -2.4 + .1 * t], [0, .05, -.8])]),
    [T(7, D[6]), ...lodz(T(7, D[6]), [6.8, .12, -1.6], [0, .05, -.6])],
    [T(8, 2.2), ...lodz(T(8, 2.2), [4.2, .9, -3.2], [0, .7, 0])],                         // 8: łódka stoi, wędkarz rzuca
    [T(8, D[7]), ...lodz(T(8, D[7]), [4.0, .9, -3.0], [0, .7, 0])],
    [T(9, 3.2), [px + 4.4, 1.5, pz - 6.4], [px + 1.4, 1.2, pz + .3], [px + 6, 3, pz - 9]],   // 9: z powrotem na pomost – rady
    [T(9, D[8]), [px + 4.2, 1.45, pz - 6.1], [px + 1.4, 1.2, pz + .3]],
    [T(10, 1.4), [px + 4.6, 1.3, pz - 6.2], [px + 1.6, 1.15, pz + .4]],                   // 10: zapowiedź
    [T(10, D[9]), [px + 4.4, 1.3, pz - 6.0], [px + 1.6, 1.15, pz + .4]],
  ];
}
const herm = (K, g, j) => {
  let i = 0; while (i < K.length - 2 && g > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], h = b[0] - a[0], u = Math.max(0, Math.min(1, (g - a[0]) / h));
  const nach = (p, q, k) => (q[j][k] - p[j][k]) / (q[0] - p[0]);
  const styczna = (m, k) => { if (m <= 0 || m >= K.length - 1) return 0; const d0 = nach(K[m - 1], K[m], k), d1 = nach(K[m], K[m + 1], k); return d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1); };
  const u2 = u * u, u3 = u2 * u;
  let p = a[j].map((v, k) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * styczna(i, k) + (-2 * u3 + 3 * u2) * b[j][k] + (u3 - u2) * h * styczna(i + 1, k));
  if (j === 1 && b[3]) { const w = 16 * u * u * (1 - u) * (1 - u); p = p.map((v, k) => v + w * (b[3][k] - (a[1][k] + b[1][k]) / 2)); }
  return p;
};
const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];

// ---------- fale dźwięku: łuki w płaszczyźnie prostopadłej do kamery ----------
// głos (sc. 1–2): łuk nad wodą rośnie od ust; po dotarciu do tafli odbity łuk (źródło lustrzane pod taflą) wraca w górę,
// a pod wodę wchodzi tylko blady, cienki łuk (ok. 1/1000 energii – poglądowo).
// drgania (sc. 6): pełne kręgi pod wodą wokół pala / burty (deski i burta stoją w wodzie).
function luk(kolor, grub) {
  const N = 72, poz = new Float32Array((N + 1) * 2 * 3), idx = [];
  for (let i = 0; i < N; i++) { const a = 2 * i, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, b, d, c); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(poz, 3)); geo.setIndex(idx);
  const mat = new THREE.MeshBasicMaterial({ color: kolor, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const m = new THREE.Mesh(geo, mat); m.layers.set(NOINK); m.frustumCulled = false; m.renderOrder = 5; add(m, 0, 0, 0);
  const P = V3(), Rr = V3(), U = V3(0, 1, 0);
  // środek c, promień r, kąty a0..a1 (w płaszczyźnie: oś pozioma prostopadła do kamery i pion); pion = false → płaski krąg w poziomie
  m.userData.ustaw = (c, r, a0, a1, op, pion = true) => {
    if (op <= .002 || r <= .01 || a1 <= a0) { mat.opacity = 0; return; }
    camera.getWorldDirection(Rr); Rr.set(-Rr.z, 0, Rr.x).normalize();
    for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N, ca = Math.cos(a), sa = Math.sin(a);
      for (const [k, rr] of [[0, r - grub / 2], [1, r + grub / 2]]) {
        if (pion) P.copy(c).addScaledVector(Rr, ca * rr).addScaledVector(U, sa * rr);
        else P.set(c.x + ca * rr, c.y, c.z + sa * rr);
        poz.set([P.x, P.y, P.z], (2 * i + k) * 3); } }
    geo.attributes.position.needsUpdate = true; mat.opacity = op; };
  return m;
}
function falaGlosu(t0, { v = 1.25, rMax = 3.6 } = {}) {
  const gora = luk('#fff4c2', .035), odb = luk('#fff4c2', .03), pod = luk('#cfeeff', .012), c = V3(...UST), cL = V3(UST[0], -UST[1], UST[2]);
  anim.push(g => { const r = (g - t0) * v, op = g < t0 ? 0 : .9 * (1 - sm((r - rMax * .55) / (rMax * .45)));
    const h = UST[1], a0 = Math.asin(Math.max(-1, Math.min(1, -h / Math.max(r, 1e-3))));
    gora.userData.ustaw(c, r, a0, Math.PI - a0, op);                              // łuk nad taflą
    if (r > h) { const b0 = Math.asin(Math.min(1, h / r)); odb.userData.ustaw(cL, r, b0, Math.PI - b0, op * .85); } else odb.userData.ustaw(c, 0, 0, 0, 0);   // odbity w górę
    if (r > h) pod.userData.ustaw(c, r, Math.PI - a0, 2 * Math.PI + a0, op * .18); else pod.userData.ustaw(c, 0, 0, 0, 0); });   // pod wodę – tylko ślad
}
function falaDrgan(x, y, z, t0, { v = .9, rMax = 1.8, n = 3 } = {}) {
  for (let i = 0; i < n; i++) { const k = luk('#fff4c2', .045), c = V3(x, y, z), s = t0 + i * .22;
    anim.push(g => { const r = (g - s) * v + .1; k.userData.ustaw(c, r, 0, 2 * Math.PI, g < s ? 0 : .85 * (1 - sm(r / rMax)), false); }); }
}

// ---------- silnik zaburtowy (prosty model: pokrywa, kolumna, stopa ze śrubą, rumpel) ----------
function silnikZaburtowy() {
  const g = new THREE.Group(), pom = toon('#e8641c'), szary = toon('#b9c0c7'), ciem = toon('#2b2b2b');
  const pok = new THREE.Mesh(new THREE.CapsuleGeometry(.13, .14, 6, 12), pom); pok.scale.set(1.25, 1, .9); pok.position.y = .34; g.add(pok);
  const kol = new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .62, 10), szary); kol.position.y = -.05; g.add(kol);
  const stopa = new THREE.Mesh(new THREE.CapsuleGeometry(.05, .16, 4, 10), szary); stopa.rotation.z = Math.PI / 2; stopa.position.set(.02, -.36, 0); g.add(stopa);
  const sruba = new THREE.Group(); sruba.position.set(-.13, -.36, 0); g.add(sruba);
  for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.012, .13, .05), ciem); l.position.y = .05; const o = new THREE.Group(); o.rotation.x = i * 2.094; o.add(l); sruba.add(o); }
  const rum = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .42, 8), ciem); rum.rotation.z = Math.PI / 2 - .25; rum.position.set(.27, .36, 0); g.add(rum);
  g.userData.sruba = sruba; return g;
}

// ---------- jedno ujęcie: cały świat i wszystkie postacie w każdej scenie ----------
function UJECIE(n) {
  JEZIORO(); ujecie(S0[n - 1]);
  const m = miejsca(), q = Q();
  KL = klucze(); const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM });
  const ob = [[px, pz - 2], [px, pz - 2], [q[0], q[2]], [q[0] + 2, q[2] - 1], m.WE, [q[0], q[2]], [LB0[0], LB0[1] - 8], [LB0[0], LB0[1] - 16], [px, pz - 1], [px, pz - 1]][n - 1];
  ustawObszar(...ob); babelki(); mul(); promienie(6, .3); kregi();

  // wędkarz na pomoście (koniec odc. 3): wędka w prawej, lewa przy korbce; w sc. 1–2 mówi (fale głosu)
  { const st = { mina: n === 10 ? 'zdziwiony' : 'zadowolony', korba: true, obrotyKorby: 0, ulozP: 'gora', ulozL: 'gw', chwytL: .9, chwytP: .95, wzdluzP: true };
    postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), ...WED); }
  if (n <= 2) for (let t = .4; t < D[0] + D[1]; t += .75) falaGlosu(t);

  // okoń-bohater przed pomostem
  const oK = postaw(okon3d(.24, { mina: n === 1 ? 'zdziwiony' : 'spokojny' }), ...OK(S0[n - 1])); oK.userData.ruch = g => { const p = OK(g); return { x: p[0], y: p[1], z: p[2], patrzNa: [q[0] + 2, q[2]] }; };
  if (n === 3) { const A = oK.userData.ryba.anat;
    wskaz('ucho wewnętrzne', 0, 0, 0, -160, 150, 'z', 3.4); przypnij(oK, [A.oko[0] - .09 * A.Lb, A.oko[1] - .02 * A.Lb, 0]); }
  if (n === 6) { const A = oK.userData.ryba.anat;
    wskaz('linia boczna', 0, 0, 0, 60, -210, 'z', .8, 6.6); przypnij(oK, [A.oko[0] - .45 * A.Lb, A.oko[1] - .02 * A.Lb, 0]); }
  // kilka okoni w tle (sc. 7: przez pierwsze chwile po odpaleniu silnika krążą żywiej)
  for (const [dx, dy, dz, f] of [[-1.4, .1, -1.6, 0], [1.1, -.05, -2.2, 1.7], [-.6, .2, -2.8, 3.1]]) {
    const r = postaw(okon3d(.2), q[0] + dx, q[1] + dy, q[2] + dz);
    r.userData.ruch = g => { const x = (g - T_PL()) / 1.5, I = x <= 0 ? 0 : x < 1 ? 1.5 * (x ** 3 - x ** 4 / 2) : 1.5 * (x - .5); const u = .18 * (g + 1.5 * I) + f;   /* po starcie silnika płynnie 2,5× żwawiej (faza = całka prędkości) */ return { x: q[0] + dx + .5 * Math.sin(u), y: q[1] + dy + .03 * Math.sin(g + f), z: q[2] + dz + .3 * Math.sin(u * .7) }; }; }

  // ławica płoci i karp (sc. 4); w sc. 7 płocie przyspieszają po odpaleniu silnika
  for (const [dx, dy, dz, f] of [[0, 0, 0, 0], [.32, .1, .12, 1.1], [-.3, -.08, .2, 2.3], [.6, -.05, -.1, .7], [-.55, .12, -.05, 1.8], [.15, -.18, .35, 2.9], [.9, .08, .25, 3.6]]) {
    const r = postaw(plotka3d(.11), ...PL(S0[n - 1])); r.userData.ruch = g => { const p = PL(g); return { x: p[0] + dx + .05 * Math.sin(g * .9 + f), y: p[1] + dy + .03 * Math.sin(g * 1.3 + f), z: p[2] + dz, patrzNa: [p[0] - 3, p[2] + dz] }; }; }
  { const k = postaw(karp3d(.2), ...KA(S0[n - 1])); k.userData.ruch = g => { const p = KA(g); return { x: p[0], y: p[1] + .02 * Math.sin(g), z: p[2], patrzNa: [p[0] - 2, p[2]] }; }; }

  // szczupak w roślinach (sc. 5; w sc. 7 bez zmian – stoi w tym samym miejscu)
  const sz = postaw(szczupak(.16, { mina: 'spokojny' }), ...SZCZ(S0[n - 1])); sz.userData.ruch = g => { const p = SZCZ(g); return { x: p[0], y: p[1], z: p[2] }; };

  // łódka przy pomoście z silnikiem zaburtowym; w sc. 7 odpływa, w sc. 8 stoi, a wędkarz w niej rzuca
  { const lb = wstaw(REKWIZYTY.lodz({ wiosla: false }), LB0[0], LB0[1], { y: .2, rot: Math.PI / 2, cienie: false }); lb.rotation.order = 'YXZ';   // dziób w stronę −z (jezioro)
    const sil = silnikZaburtowy(); sil.position.set(-1.86, .12, 0); lb.add(sil);
    anim.push(g => { const [x, z] = LODZ(g), pr = silnikPracuje(g) ? 1 : 0, v = pr ? Math.min(1, drogaLodzi(g + .05) - drogaLodzi(g)) * 20 : 0;
      lb.position.x = x; lb.position.z = z; lb.position.y = .2 + .02 * Math.sin(g * 1.7) + .02 * pr * Math.sin(g * 23);
      lb.rotation.z = .012 * Math.sin(g * 1.3) + .05 * Math.min(1, v / 1.7); sil.userData.sruba.rotation.x = pr ? g * 60 : 0; });
    if (n >= 7 && n <= 8) { const st = { mina: 'skupiony', korba: true, obrotyKorby: n === 8 ? .8 : 0, ulozP: 'gora', ulozL: 'gw', chwytL: .9, chwytP: .95, wzdluzP: true };
      const w = postaw(wedkarz3d(1.9, { siedzi: true, kierunek: Math.PI, st }), LB0[0], 0, LB0[1] + .9);
      w.userData.ruch = g => { const [x, z] = LODZ(g); return { x, y: .02 * Math.sin(g * 1.7), z: z + .9 }; }; } }

  // drgania (sc. 6): tupnięcie na pomoście → kręgi wokół pali; pudełko upuszczone w łódce → kręgi wokół burty
  if (n === 6) { for (const [x, z] of PAL) falaDrgan(x, -.45, z, T(6, 7.1)); falaDrgan(LB0[0], -.3, LB0[1], T(6, 8.9), { rMax: 2.2 }); }
  if (n >= 9) wazka(px + 1.5, 1.3, pz - 2.5);
  return {};
}

// ---------- napisy (bez emoji: własne ikony SVG z atlas3d/ikony) ----------
const zr = t => `<div class="zrodlo3d" data-od=".3">Źródło: ${t}</div>`;
const I = n => `<img src="/atlas3d/ikony/${n}.svg">`;
const R = (ik, t, s, od) => `<div data-od="${od}">${I(ik)}<div>${t}${s ? `<small>${s}</small>` : ''}</div></div>`;
// ucho ryby: woreczek z płynem, otolit (kamyczek) na komórkach rzęsatych; dźwięk porusza kamyczkiem
const UCHO_SVG = top => `<div class="przekroj" style="top:${top}px" data-od="5.0"><svg viewBox="0 0 760 330" font-family="Anton" font-size="30" stroke-linecap="round" stroke-linejoin="round">
  <ellipse cx="250" cy="170" rx="210" ry="120" fill="#cfe9f7" stroke="#241726" stroke-width="8"/>
  <g stroke="#e46a7e" stroke-width="6">${Array.from({ length: 9 }, (_, i) => `<path d="M${130 + i * 30} 262 L${130 + i * 30} 218"/>`).join('')}</g>
  <path d="M110 268 Q250 290 390 268" fill="none" stroke="#c0563a" stroke-width="12"/>
  <g id="otolit"><path d="M140 205 Q170 150 250 152 Q340 150 360 205 Q300 222 250 220 Q180 222 140 205 Z" fill="#f4efe2" stroke="#241726" stroke-width="7"/>
    <path d="M190 190 Q250 172 320 190" fill="none" stroke="#9aa3ad" stroke-width="5"/></g>
  <g stroke="#ffd400" stroke-width="6" fill="none" data-od="7.0"><path d="M520 120 q14 14 0 28"/><path d="M545 105 q26 29 0 58"/><path d="M570 90 q38 44 0 88"/></g>
  <g fill="#241726" stroke="#fff" stroke-width="8" paint-order="stroke">
    <text x="440" y="60" data-od="5.0">OTOLIT – KAMYCZEK</text><text x="440" y="250" data-od="7.6" fill="#b3192b">CZUŁE KOMÓRKI</text>
    <text x="440" y="290" font-size="22" data-od="7.6">wyczuwają ruch kamyczka</text></g></svg></div>`;
// aparat Webera: pęcherz pławny (dwie komory) → kosteczki → ucho wewnętrzne
const WEBER_SVG = top => `<div class="przekroj" style="top:${top}px" data-od="2.8"><svg viewBox="0 0 760 330" font-family="Anton" font-size="30" stroke-linecap="round" stroke-linejoin="round">
  <g data-od="2.8"><circle cx="110" cy="150" r="48" fill="#cfe9f7" stroke="#241726" stroke-width="7"/><path d="M95 140 q15 -18 30 0" fill="none" stroke="#9aa3ad" stroke-width="5"/></g>
  <g data-od="4.5" fill="#f4efe2" stroke="#241726" stroke-width="6"><circle cx="205" cy="160" r="14"/><circle cx="250" cy="168" r="12"/><circle cx="292" cy="176" r="12"/><circle cx="336" cy="184" r="15"/>
    <path d="M158 152 L192 158 M218 162 L238 166 M262 170 L280 174 M305 178 L322 181" fill="none" stroke-width="7"/></g>
  <g data-od="5.6"><ellipse cx="540" cy="190" rx="170" ry="70" fill="#ffd98a" stroke="#241726" stroke-width="7"/><ellipse cx="410" cy="190" rx="70" ry="56" fill="#ffd98a" stroke="#241726" stroke-width="7"/>
    <path d="M350 190 L340 186" stroke="#241726" stroke-width="7"/></g>
  <g stroke="#2f6fd0" stroke-width="6" fill="none" data-od="8.0"><path d="M640 60 q-14 14 0 28"/><path d="M670 45 q-26 29 0 58"/></g>
  <g fill="#241726" stroke="#fff" stroke-width="8" paint-order="stroke">
    <text x="40" y="60" data-od="6.6">UCHO</text><text x="170" y="250" font-size="26" data-od="4.5">KOSTECZKI</text>
    <text x="420" y="300" data-od="5.6">PĘCHERZ PŁAWNY</text><text x="530" y="40" font-size="26" data-od="8.0" fill="#2f6fd0">WZMACNIACZ</text></g></svg></div>`;
// zakres słuchu: karp (specjalista) a okoń (Amoser i Ladich 2005)
const SLUCH = (top, od) => `<div class="lista" style="top:${top}px" data-od="${od}">
  <div data-od="${od}">Karp<i style="font:700 26px/1.2 Inter;text-transform:none;margin-left:auto">najlepiej 500–1000 Hz,<br>słyszy kilka tysięcy Hz</i></div>
  <div class="zle" data-od="${od + 1.5}">Okoń<i style="font:700 26px/1.2 Inter;text-transform:none;margin-left:auto;color:#241726">najlepiej 100–300 Hz,<br>dużo słabszy słuch</i></div></div>`;

const SC = {
  1: () => { UJECIE(1); return `<h1 style="top:250px" data-od=".3">Przestań<br><span>szeptać</span></h1>
      <div class="karta" style="top:1180px" data-od="2.0">Do ryby dociera<br>ok. <b style="color:#e0263b">1/1000</b> głosu</div>`; },
  2: () => { UJECIE(2); return `<h1 style="top:250px" data-od=".3">Tafla<br><span>to lustro</span></h1>
      <div class="karta" style="top:1150px" data-od="2.4">Woda: ponad 3000× większy opór dla dźwięku<small data-od="6.0">prawie cały głos się odbija</small></div>${zr('Underwater acoustics, Wikipedia (stosunek impedancji woda/powietrze ok. 3600)')}`; },
  3: () => { UJECIE(3); anim.push(g => { const e = document.getElementById('otolit'); if (e) e.setAttribute('transform', `translate(${(6 * Math.sin(g * 26) * sm((g - T(3, 7.0)) / .3)).toFixed(1)} 0)`); });
    return `<div class="lista" style="top:250px" data-od=".8">${R('nie', 'Ucho zewnętrzne', '', 1.2)}${R('nie', 'Ucho środkowe', '', 1.9)}${R('ok', 'Ucho wewnętrzne', '', 2.8)}</div>${UCHO_SVG(1120)}${zr('Fish anatomy · Sensory systems in fish · Otolith (Wikipedia)')}`; },
  4: () => { UJECIE(4); return `<h1 style="top:250px" data-od=".3">Aparat<br><span>Webera</span></h1>
      <div class="chip" style="top:520px" data-od="1.6">KARP · PŁOĆ</div>${WEBER_SVG(960)}
      <div class="uwaga" style="top:1340px" data-od="9.5">karp: nawet kilka tysięcy Hz</div>${zr('Weberian apparatus, Wikipedia · Amoser i Ladich 2005, J. Exp. Biol. 208: 3533')}`; },
  5: () => { UJECIE(5); return `<h1 style="top:250px" data-od="1.0">Bez<br><span>wzmacniacza</span></h1>
      <div class="chip" style="top:520px" data-od="1.4">OKOŃ · SZCZUPAK</div>${SLUCH(1060, 5.4)}${zr('Amoser i Ladich 2005, J. Exp. Biol. 208: 3533–3542 (Uniwersytet Wiedeński)')}`; },
  6: () => { UJECIE(6); return `<div class="chip" style="top:250px" data-od="3.0">ruch wody · drgania · poniżej 100 Hz</div>
      <div class="lista" style="top:1000px" data-od="6.8">${R('stopa', 'Tupnięcie', 'na pomoście', 6.8)}${R('pudelko', 'Pudełko', 'upuszczone w łódce', 8.6)}</div>
      <div class="uwaga" style="top:1330px" data-od="11.3">deski i burta stoją w wodzie</div>${zr('Lateral line · Fish anatomy (Wikipedia)')}`; },
  7: () => { UJECIE(7); return `<div class="chip" data-od="1.2">DANIA · NADAJNIKI NA RYBACH</div>
      <div class="lista" style="top:930px" data-od="5.8"><div data-od="5.8">Płoć<i style="font:700 26px/1.2 Inter;text-transform:none;margin-left:auto">przyspiesza od razu</i></div>
        <div data-od="8.3">Okoń<i style="font:700 26px/1.2 Inter;text-transform:none;margin-left:auto">tylko 1. godzinę</i></div>
        <div data-od="10.3">Szczupak<i style="font:700 26px/1.2 Inter;text-transform:none;margin-left:auto">bez zmian</i></div></div>
      ${zr('Jacobsen, Baktoft, Jepsen, Aarestrup, Berg, Skov 2014, J. Fish Biol. 84(6): 1768–1780')}`; },
  8: () => { UJECIE(8); return `<div class="lista" style="top:420px" data-od="1.2">${R('silnik', 'Łódka', 'płoszy ryby', 4.0)}${R('ok', 'Wędkowanie', 'nic nie dodało', 1.2)}</div>
      ${zr('Jacobsen i in. 2014, J. Fish Biol. 84(6): 1768–1780')}`; },
  9: () => { UJECIE(9); return `<div class="lista" style="top:870px" data-od="2.2">${R('dymek', 'Rozmawiaj', 'spokojnie', 2.2)}${R('stopa', 'Stąpaj cicho', 'po pomoście', 4.3)}${R('pudelko', 'Nie rzucaj', 'sprzętem w łódce', 5.8)}${R('wioslo', 'Silnik wyłącz', 'z daleka, dopłyń wiosłem', 7.4)}</div>
      ${zr('Jacobsen i in. 2014 · Lateral line (Wikipedia)')}`; },
  10: () => { UJECIE(10); return `<h1 style="top:1040px" data-od="2.4">Czy ryby czują<br><span>zapach rąk?</span></h1>
      <div class="opis" style="top:1290px" data-od="4.4">Następny odcinek · obserwuj<br><span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
uruchom({ sceny: SC, liczba: 10, tytul: 'RYBIA NAUKA <b>#04</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: n => n > 1, dlugosc: n => D[n - 1],
  kadry: [[1, 4], [2, 6], [3, 8], [4, 9], [5, 8], [6, 3], [6, 9.5], [7, 4], [7, 9], [8, 4], [9, 9], [10, 6]] });
