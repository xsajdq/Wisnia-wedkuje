// FILM „Rybia Nauka #04 – czy ryby słyszą, jak rozmawiasz na brzegu?” (ciągłe ujęcie w tym samym jeziorze co odcinki 1–3).
// Lektor i źródła: data/nauka/sluch.json, scenariusz: nauka/scenariusze/sluch.md.
// Ujęcie: start tam, gdzie skończył się odc. 3 (wędkarz na pomoście) – pół na pół: fale głosu odbijają się od tafli, okoń pod pomostem
// → zbliżenie na głowę okonia (ucho wewnętrzne, otolity) → płocie i karp (aparat Webera) → szczupak i okoń w roślinach (słabszy słuch)
// → okoń z boku (linia boczna) → pale pomostu i łódka przy pomoście: drgania idą prosto do wody
// → łódka z silnikiem odpływa od pomostu (płocie uciekają, okonie chwilę niespokojne, szczupak bez zmian) → łódka staje, wędkarz rzuca
// → pomost: rady → zapowiedź.
import { THREE, add, kam, postaw, wedkarz3d, okon3d, szczupak, plotka3d, karp3d, leszcz3d, karas3d, lin3d, klen3d, wzdrega3d, ukleja3d, uruchom, TEREN, anim, sm, lerp, ujecie, wstaw, nowaScena, swiatJezioro,
  pomost, LATO, etykieta, wskaz, przypnij, babelki, mul, promienie, kregi, wazka, ustawObszar, toon, otoczka, NOINK, NAKLADKA, camera, scene, bezRoslin, drobiazgiDna } from './silnik.js';
import { REKWIZYTY } from './rekwizyty.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- czasy scen (s) – do makiety ok. 3 słowa/s; po lektorze dopasowane do plan.json ----------
const D = [7.5833, 12.9583, 33.0, 24.875, 9.5833, 20.4583, 13.7083, 5.875, 10.9167, 8.4583];   /* dopasowane do lektora (narzedzia/lektor_sluch.py → audio/sluch/plan.json) */
const S0 = [0]; for (const d of D) S0.push(S0[S0.length - 1] + d);
const T = (n, t) => S0[n - 1] + t;

// ---------- świat (ten sam co w odc. 1–3, słoneczne lato) ----------
const PM = [-20, 11.4], PMY = .65;   // pomost: oś x, koniec (z), wierzch desek
window.RYBY_SWIAT = true;   // ryby zwrócone tam, dokąd płyną, każda w swoim rytmie (plywanie3d)
const WODA5 = { wodaC: '#4cc3d2', wodaG: '#1f7fa6', wodaK: .07 };   // jaśniejsza woda jak w RN05
function JEZIORO() { nowaScena({ ...LATO, ...WODA5, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); pomost(PM[0], 21.5, PM[1]); }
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
const LODZ_Y = g => .2 + .02 * Math.sin(g * 1.7) + .02 * (silnikPracuje(g) ? 1 : 0) * Math.sin(g * 23);
const LODZ_PRZECHYL = g => { const v = silnikPracuje(g) ? Math.min(1, (drogaLodzi(g + .05) - drogaLodzi(g)) * 20) : 0; return .012 * Math.sin(g * 1.3) + .05 * Math.min(1, v / 1.7); };
// ---------- wędkarz: z pomostu do łódki (sc. 6) – płynne obroty, chód z trapezowym profilem prędkości, krok nad burtą, klęknięcie ----------
const T_WS = () => T(6, D[5] - 6.1);                                   // start: odwraca się od wody
const SIEDZ = [-.9, -.12, 0];                                    // miejsce w łódce (układ łódki: +x = dziób); kolana na dnie
const PB = () => [WED[0] + .4, PMY, WED[2] + 1.6];              // koniec przejścia po pomoście, naprzeciw miejsca w łódce
const trap = (u, f = .25) => { u = Math.max(0, Math.min(1, u)); const v = 1 / (1 - f);   // droga przy trapezowym profilu prędkości (rozpęd i hamowanie f)
  return u < f ? v * u * u / (2 * f) : u > 1 - f ? 1 - v * (1 - u) ** 2 / (2 * f) : v * (u - f / 2); };
const obrot = (a, b, u) => a + (b - a) * sm(Math.max(0, Math.min(1, u)));
const T_WEJ = () => T_WS() + .7 + 2.0 + .5;
window.LODZ_TEST = g => [LODZ(g)[0], LODZ_Y(g), LODZ(g)[1]];   // pozycja łódki (kamera testowa)
const R7 = { x: px + 3.1, z: 2.6 };   // sc. 7: ryby obok trasy łódki (płocie → okonie → szczupak, kamera płynie za nimi w stronę −z)
const T_ODL = () => T_WS() + 5.4, T_POD = () => T_STOP() + .3;   // odłożenie wędki na dno łódki (po uklęknięciu) i podniesienie jej (po zatrzymaniu łódki)
const WED_LOZ = new THREE.Vector3(-.5, .085, -.32), WED_LOZQ = (() => { const Y = new THREE.Vector3(1, .065, 0).normalize(), Z = new THREE.Vector3(.065, -1, 0).normalize();   // leży NA ławkach (środkowa x −0,07, góra 0,10; dziobowa x 0,94, góra 0,17),
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(Y, Z), Y, Z)); })();   // szczytówką do dziobu, kołowrotek zwisa między ławkami nad dnem
function BOHATER(g) {
  const t0 = T_WS(), A = WED, B = PB(), kAB = Math.atan2(B[0] - A[0], B[2] - A[2]);
  const t1 = t0 + .7, t2 = t1 + 2.0, t3 = t2 + .5, t4 = t3 + 1.0, t5 = t4 + 1.2;
  const LAB = Math.hypot(B[0] - A[0], B[2] - A[2]), chodW = (a, b) => Math.max(0, Math.min(1, (g - a) / .3, (b - g) / .3)), nic = { chod: 0, krok: 0, kl: 0, korba: false };
  if (g < t1) return { ...nic, p: A, kier: obrot(Math.PI, kAB, (g - t0) / .7) };                       // odwraca się od wody
  if (g < t2) { const s = trap((g - t1) / 2.0); return { ...nic, p: [lerp(A[0], B[0], s), PMY, lerp(A[2], B[2], s)], kier: kAB, chod: chodW(t1, t2), krok: 2 * Math.PI * s * LAB / 1.1 }; }
  if (g < t3) return { ...nic, p: B, kier: obrot(kAB, Math.PI / 2, (g - t2) / .5) };                 // obraca się ku łódce
  if (g < t4) { const s = trap((g - t3) / 1.0, .35);                                                  // krok nad burtą (łukiem) – już w układzie łódki
    return { ...nic, p: B, mix: s, luk: .22 * Math.sin(Math.PI * s), kier: Math.PI / 2, chod: chodW(t3, t4) * .7, krok: Math.PI * s }; }
  const u = (g - t4) / 1.2;                                                                            // obrót ku dziobowi i klęknięcie
  return { ...nic, lokal: SIEDZ, kier: obrot(Math.PI / 2, Math.PI, u), kl: sm(Math.max(0, Math.min(1, (u - .2) / .8))), korba: g > T_POD() + 1.6 };   // kręci dopiero z wędką podniesioną po zatrzymaniu łódki (w czasie płynięcia wędka leży)
}

// ---------- tory ryb (czas rzeczywisty, płynnie) ----------
const OK = g => { const [qx, qy, qz] = Q(); return [qx - .26 + .05 * Math.sin(g * .21), qy - .05 + .02 * Math.sin(g * 1.3), qz + .03 * Math.sin(g * .17)]; };
// ławica płoci przed pomostem: spokojnie (0,08 m/s), po odpaleniu silnika przyspiesza do ok. 0,6 m/s (Jacobsen i in. 2014)
const T_PL = () => T_SIL() + .6;
const drogaPloci = g => { const u = g - T_PL(), e = u <= 0 ? 0 : u <= 1.2 ? u * u / 2.4 : u <= 5 ? u - .6 : u <= 7 ? 4.4 + (u - 5) - (u - 5) ** 2 / 4 : 5.4;   // zryw ok. 5 s, potem płynnie zwalnia
  return .08 * g + .52 * e; };
const PL0 = () => { const q = Q(); return [q[0] + .5, q[1] - .1, q[2] - 1.9]; };   // za kamerą ze sceny 3 (nie wpada w obiektyw)
const PL = g => { const p = PL0(), s = drogaPloci(g) - .08 * T(4, 3); return [p[0] + s, p[1] + .03 * Math.sin(g * .7), p[2] - .25 * Math.sin(s * .25)]; };
const KA = g => { const p = PL0(), x = p[0] + .08 * (g - T(4, 3)) + .45 - 2.4 * (1 - sm((g - T(4, 1.2)) / 4.4)); return [x, Math.max(TEREN(x, p[2] - .45) + .2, p[1] - .14), p[2] - .45]; };   // karp tuż za płociami – wpływa w kadr z lewej przy słowie „Karp”, płynie z ławicą (+x), płynnie zwalnia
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
    [0, [px + 3.4, .06, pz - 5.6], [px + .55, .42, pz]],                                   // 1: pół na pół – wędkarz na pomoście, okoń pod spodem
    [T(1, D[0]), [px + 3.2, .06, pz - 5.3], [px + .6, .45, pz]],
    [T(2, 2.4), [px + 2.75, .05, pz - 4.7], [px + .75, .5, pz]],                          // 2: fale odbite od tafli
    [T(2, D[1]), [px + 2.65, .05, pz - 4.5], [px + .75, .5, pz]],
    [T(3, 2.6), ...glowa(T(3, 2.6), .95), [px + 1.6, .2, pz - 5]],                         // 3: pod wodę – głowa okonia (ucho)
    ...[8, 14, 20, 26].map(t => [T(3, t), ...glowa(T(3, t), .95)]),
    [T(3, D[2]), ...glowa(T(3, D[2]), 1.2)],
    [T(4, 2.2), ...ze(PL, T(4, 2.2), [.3, .1, 1.95], [.2, -.24, 0])],                   // 4: płocie i karp
    ...[9, 16].map(t => [T(4, t), ...ze(PL, T(4, t), [.25, .1, 1.95], [.15, -.24, 0])]),
    [T(4, D[3]), ...ze(PL, T(4, D[3]), [.2, .1, 1.9], [.1, -.24, 0])],
    [T(5, 1.5), ...ze(SZCZ, T(5, 1.5), [.4, .42, 1.8], [0, -.25, 0])],    // 5: przelot do roślin – szczupak (i okoń w tle)
    [T(5, D[4] - .5), ...ze(SZCZ, T(5, D[4] - .5), [.3, .45, 1.7], [0, -.25, 0])],
    [T(6, 1.5), ...QQ([.1, .02, -1.05], [-.2, -.05, 0]), [-20.6, -.75, 5.7]],                    // 6: okoń z boku – linia boczna
    [T(6, 4.4), ...QQ([.05, .03, -1.0], [-.22, -.05, 0])],
    [T(6, 6.4), [px + 7.4, .06, pz - 6.6], [px + .5, .2, pz + 1.0]],                    //   pale pomostu i łódka – pół na pół, drgania schodzą do wody, a z przodu okoń
    [T(6, D[5] - 8.5), [px + 7.6, .06, pz - 6.4], [px + .8, .2, pz + 1.6]],
    [T(6, D[5] - 1.4), [px + 7.5, .06, pz - 6.2], [px + .9, .2, pz + 1.8]],
    [T(7, 1.0), ...lodz(T(7, 1.0), [7.4, .06, .9], [0, .12, .35])],                       // 7: łódka z silnikiem i wędkarzem odpływa – pół na pół
    [T(7, 3.9), ...lodz(T(7, 3.9), [7.0, .06, .3], [0, .1, .3])],
    [T(7, 5.8), [R7.x + 1.95, -.6, R7.z + .45], [R7.x, -.78, R7.z + .35]],                  //   nurkujemy: płocie uciekają, nad nimi przepływa łódka
    [T(7, 8.2), [R7.x + 1.95, -.62, R7.z - .6], [R7.x, -.8, R7.z - .75]],
    [T(7, 9.4), [R7.x + 2.0, -.62, R7.z - 2.7], [R7.x, -.8, R7.z - 2.8]],                  //   okonie
    [T(7, 11.3), [R7.x + 2.0, -.62, R7.z - 2.95], [R7.x, -.8, R7.z - 3.05]],
    [T(7, 12.4), [R7.x + 2.2, -.62, R7.z - 5.2], [R7.x, -.8, R7.z - 5.3]],                 //   szczupak
    [T(7, D[6]), [R7.x + 2.15, -.62, R7.z - 5.35], [R7.x, -.8, R7.z - 5.45]],
    [T(8, 1.5), ...lodz(T(8, 1.5), [4.6, .95, -2.7], [0, .85, .4])],                         // 8: łódka stoi, wędkarz rzuca
    [T(8, D[7]), ...lodz(T(8, D[7]), [4.5, .95, -2.6], [0, .85, .4])],
    [T(9, 3.2), ...lodz(T(9, 3.2), [4.9, 1.3, -3.3], [0, .2, .5])],                   // 9: wędkarz w łódce (silnik wyłączony) – rady
    [T(9, D[8]), ...lodz(T(9, D[8]), [4.7, 1.28, -3.1], [0, .2, .5])],
    [T(10, 1.4), ...lodz(T(10, 1.4), [4.3, 1.2, -2.7], [0, .7, .65])],                  // 10: zapowiedź
    [T(10, D[9]), ...lodz(T(10, D[9]), [4.2, 1.2, -2.6], [0, .7, .65])],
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
// drgania (sc. 6): łuki pod taflą rozchodzą się od pala / burty / brzegu w głąb wody.
function luk(kolor, grub, wierzch = false) {   // wierzch: zawsze na wierzchu (bez testu głębi) – nogi, pomost ani łódka nie zasłaniają łuku
  const N = 72, poz = new Float32Array((N + 1) * 2 * 3), idx = [];
  for (let i = 0; i < N; i++) { const a = 2 * i, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, b, d, c); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(poz, 3)); geo.setIndex(idx);
  const mat = new THREE.MeshBasicMaterial({ color: kolor, transparent: true, opacity: 0, depthWrite: false, depthTest: !wierzch, side: THREE.DoubleSide, fog: false });
  const m = new THREE.Mesh(geo, mat); m.layers.set(wierzch ? NAKLADKA : NOINK); m.frustumCulled = false; m.renderOrder = wierzch ? 50 : 5; add(m, 0, 0, 0);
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
  const gora = luk('#fff4c2', .035, true), odb = luk('#fff4c2', .03, true), pod = luk('#cfeeff', .012, true), c = V3(...UST), cL = V3(UST[0], -UST[1], UST[2]);
  anim.push(g => { const r = (g - t0) * v, op = g < t0 ? 0 : .9 * (1 - sm((r - rMax * .55) / (rMax * .45)));
    const h = UST[1], a0 = Math.asin(Math.max(-1, Math.min(1, -h / Math.max(r, 1e-3))));
    gora.userData.ustaw(c, r, a0, Math.PI - a0, op);                              // łuk nad taflą
    if (r > h) { const b0 = Math.asin(Math.min(1, h / r)); odb.userData.ustaw(cL, r, b0, Math.PI - b0, op * .85); } else odb.userData.ustaw(c, 0, 0, 0, 0);   // odbity w górę
    if (r > h) pod.userData.ustaw(c, r, Math.PI - a0, 2 * Math.PI + a0, op * .18); else pod.userData.ustaw(c, 0, 0, 0, 0); });   // pod wodę – tylko ślad
}
function falaDrgan(x, y, z, t0, { v = .9, rMax = 1.8, n = 3 } = {}) {
  for (let i = 0; i < n; i++) { const k = luk('#fff4c2', .04, true), c = V3(x, y, z), s = t0 + i * .22;
    anim.push(g => { const r = (g - s) * v + .1; k.userData.ustaw(c, r, Math.PI, 2 * Math.PI, g < s ? 0 : .85 * (1 - sm(r / rMax))); }); }
}

// ---------- silnik zaburtowy: zaokrąglona pokrywa (czarna z pomarańczowym pasem i logo), szara kolumna z płytą antykawitacyjną,
// stopa (gondola) ze śrubą trójpłatową i płetwą, uchwyt-imadło na pawęży, rumpel z gumową manetką; obrys tuszem jak reszta świata ----------
function silnikZaburtowy() {
  const g = new THREE.Group(), czarny = toon('#2c343d'), pom = toon('#ef6a1f'), szary = toon('#8d969e'), jasny = toon('#c3cad1'), guma = toon('#151515');
  const zaokr = (w, h, d, r) => { const sh = new THREE.Shape(), x = -w / 2, y = -h / 2;
    sh.moveTo(x + r, y); sh.lineTo(x + w - r, y); sh.quadraticCurveTo(x + w, y, x + w, y + r); sh.lineTo(x + w, y + h - r); sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    sh.lineTo(x + r, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - r); sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: r * .5, bevelThickness: r * .5, bevelSegments: 3, curveSegments: 6 }); geo.translate(0, 0, -d / 2); return geo; };
  const pok = new THREE.Mesh(zaokr(.34, .26, .2, .07), czarny); pok.position.set(-.04, .42, 0); g.add(pok);                 // pokrywa (głowica)
  const pas = new THREE.Mesh(zaokr(.372, .05, .236, .024), pom); pas.position.set(-.04, .37, 0); g.add(pas);                 // pomarańczowy pas
  const dol = new THREE.Mesh(zaokr(.3, .1, .17, .04), szary); dol.position.set(-.03, .26, 0); g.add(dol);                    // dolna obudowa
  const kol = new THREE.Mesh(zaokr(.1, .42, .07, .03), jasny); kol.position.set(-.02, .0, 0); g.add(kol);                     // kolumna (noga)
  const plyta = new THREE.Mesh(new THREE.BoxGeometry(.24, .015, .14), szary); plyta.position.set(-.05, -.2, 0); g.add(plyta);  // płyta antykawitacyjna
  const gond = new THREE.Mesh(new THREE.CapsuleGeometry(.04, .2, 4, 12), jasny); gond.rotation.z = Math.PI / 2; gond.position.set(-.04, -.29, 0); g.add(gond);
  const pletwa = new THREE.Mesh(new THREE.BoxGeometry(.05, .1, .015), jasny); pletwa.position.set(-.02, -.35, 0); g.add(pletwa);
  const sruba = new THREE.Group(); sruba.position.set(-.2, -.29, 0); g.add(sruba);
  const piasta = new THREE.Mesh(new THREE.ConeGeometry(.028, .06, 10), czarny); piasta.rotation.z = Math.PI / 2; piasta.position.x = -.015; sruba.add(piasta);
  for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 6), czarny); l.scale.set(.18, 1, .55); l.position.y = .05; l.rotation.x = .35;
    const o = new THREE.Group(); o.rotation.x = i * 2.094; o.add(l); sruba.add(o); }
  const imadlo = new THREE.Mesh(zaokr(.06, .16, .12, .02), szary); imadlo.position.set(.07, .18, 0); g.add(imadlo);             // uchwyt na pawęży
  for (const z of [-.05, .05]) { const sr = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .1, 6), czarny); sr.rotation.z = Math.PI / 2; sr.position.set(.12, .14, z); g.add(sr); }
  const rum = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .38, 8), czarny); rum.rotation.z = Math.PI / 2 - .22; rum.position.set(.3, .33, 0); g.add(rum);   // rumpel
  const man = new THREE.Mesh(new THREE.CylinderGeometry(.024, .024, .12, 10), guma); man.rotation.z = Math.PI / 2 - .22; man.position.set(.46, .37, 0); g.add(man);
  otoczka(g, .008); g.userData.sruba = sruba; return g;
}

// ---------- jedno ujęcie: cały świat i wszystkie postacie w każdej scenie ----------
function UJECIE(n) {
  JEZIORO(); ujecie(S0[n - 1]);
  const m = miejsca(), q = Q();
  KL = klucze(); const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM });
  const ob = [[px, pz - 2], [px, pz - 2], [q[0], q[2]], [q[0] + 2, q[2] - 1], m.WE, [q[0], q[2]], [LB0[0], LB0[1] - 8], [LB0[0], LB0[1] - 16], [LB0[0], LB0[1] - 20], [LB0[0], LB0[1] - 20]][n - 1];
  ustawObszar(...ob); babelki(); mul(); promienie(6, .3); kregi();
  { const P = PL0(); bezRoslin(P[0] - .6, P[0] + 3.2, P[2] + .3, P[2] + 2.4); }   // tor kamery w sc. 4 (płocie z przodu) – bez liści przy obiektywie; we wszystkich scenach, żeby nic nie znikało

  bezRoslin(R7.x - .9, R7.x + 2.6, R7.z - 6.6, R7.z + .8);   // korytarz ryb i kamery w sc. 7
  { const P = PL0(), D0 = m => { m.layers.set(NOINK); scene.add(m); }; for (const [x, z, k] of [[q[0], q[2] + .6, 41], [P[0] + .8, P[2] - .9, 42], [m.WE[0], m.WE[1] - .4, 43], [R7.x - .3, R7.z - 1, 44], [R7.x - .3, R7.z - 4.6, 45]]) drobiazgiDna(TEREN, D0, x, z, { promien: 2.2, ziarno: k }); }   // kamyki i muszle w miejscach akcji

  // wędkarz na pomoście (koniec odc. 3): wędka w prawej, lewa przy korbce; w sc. 1–2 mówi (fale głosu)
  // (wędkarz: patrz niżej, przy łódce – ta sama postać przez cały film, w sc. 6 przechodzi z pomostu do łódki)
  if (n <= 2) for (let t = .4; t < D[0] + D[1]; t += .75) falaGlosu(t);

  // okoń-bohater przed pomostem
  const oK = postaw(okon3d(.24, { mina: n === 1 ? 'zdziwiony' : 'spokojny' }), ...OK(S0[n - 1])); oK.userData.ruch = g => { const p = OK(g); return { x: p[0], y: p[1], z: p[2], patrzNa: [q[0] + 2, q[2]] }; };
  if (n === 3) { const A = oK.userData.ryba.anat;
    wskaz('ucho wewnętrzne', 0, 0, 0, -160, 150, 'z', 4.9, 12.4); przypnij(oK, [A.oko[0] - .09 * A.Lb, A.oko[1] - .02 * A.Lb, 0]); }
  if (n === 6) { const A = oK.userData.ryba.anat;
    wskaz('linia boczna', 0, 0, 0, 60, -210, 'z', 1.6, 4.4); przypnij(oK, [A.oko[0] - .45 * A.Lb, A.oko[1] - .02 * A.Lb, 0]); }
  // kilka okoni w tle (sc. 7: przez pierwsze chwile po odpaleniu silnika krążą żywiej)
  const okTla = [[-1.4, .1, -1.6, 0], [1.1, -.05, -2.2, 1.7], [-.6, .2, -2.8, 3.1]];

  // ławica płoci i karp (sc. 4); w sc. 7 płocie przyspieszają po odpaleniu silnika
  for (const [dx, dy, dz, f] of [[0, 0, 0, 0], [.32, .1, .12, 1.1], [-.3, -.08, .2, 2.3], [.6, -.05, -.1, .7], [-.55, .12, -.05, 1.8], [.15, -.18, .35, 2.9], [.9, .08, .25, 3.6]]) {
    const r = postaw(plotka3d(.11), ...PL(S0[n - 1])); r.userData.ruch = g => { const p = PL(g); return { x: p[0] + dx + .05 * Math.sin(g * .9 + f), y: p[1] + dy + .03 * Math.sin(g * 1.3 + f), z: p[2] + dz, patrzNa: [p[0] + 3, p[2] + dz] }; }; }
  if (n >= 4) { const k = postaw(karp3d(.2), ...KA(S0[n - 1])); k.userData.ruch = g => { const p = KA(g); return { x: p[0], y: p[1] + .02 * Math.sin(g), z: p[2], patrzNa: [p[0] + 2, p[2]] }; }; }


  // ---------- inne gatunki (decyzja użytkownika: nie tylko okoń i szczupak; ryba nazwana w lektorze wpływa w kadr przy swoim słowie) ----------
  // plyw: tor fn(g) → pozycja; ryba zawsze w wodzie (nad dnem, pod taflą), głową w kierunku ruchu (kierunek z toru 0,4 s naprzód)
  const plyw = (r, fn, h = .18) => { r.userData.ruch = g => { const k = p => { const yb = TEREN(p[0], p[2]); return [p[0], Math.min(-.28, Math.max(yb + h, p[1])), p[2]]; };
    const a = k(fn(g)), b = fn(g + .4), dx = b[0] - a[0], dz = b[2] - a[2], d = Math.hypot(dx, dz) || 1e-6; return { x: a[0], y: a[1], z: a[2], patrzNa: [a[0] + 3 * dx / d, a[2] + 3 * dz / d] }; }; return r; };
  const elipsa = (c, rx, rz, w, f, dy = 0) => g => [c[0] + rx * Math.cos(w * g + f), c[1] + dy * Math.sin(1.3 * g + f), c[2] + rz * Math.sin(w * g + f)];
  okTla.forEach(([dx, dy, dz, f], i) => plyw(postaw(okon3d(.18 + .015 * i), ...Q()), elipsa([q[0] + dx, q[1] + dy, q[2] + dz], .55 + .08 * i, .34, (i % 2 ? -1 : 1) * (.2 + .03 * i), f, .03), .25));
  // sc. 1: okoń przepływa tuż przed obiektywem pod powierzchnią (hook ma od razu rybę); tor w poprzek kadru, płynnie zwalnia
  if (n <= 2) { const s0 = [px + 3.25, pz - 5.35], d = [-.44, .9], r = [-.9, -.44];
    plyw(postaw(okon3d(.2), ...Q()), g => { const s = .66 - .16 * g + .25 * Math.sin(.45 * g), o = 2.25; return [s0[0] + d[0] * o + r[0] * s, -.33 + .015 * Math.sin(1.1 * g), s0[1] + d[1] * o + r[1] * s]; }, .3); }
  // sc. 6 („ryba ma czym je poczuć”): przed obiektywem pod taflą okoń, a za nim dwie płocie – płyną spokojnie, przy drganiach nic nie udają (nikt tego nie zmierzył)
  if (n === 6) { const c = [px + 7.55, pz - 6.4], d = [-.63, .77], r = [-.77, -.63], w = (o, s, y) => [c[0] + d[0] * o + r[0] * s, y, c[1] + d[1] * o + r[1] * s];
    plyw(postaw(okon3d(.21), ...Q()), g => w(3.6, 1.1 - .1 * (g - T(6, 6.4)) + .15 * Math.sin(.4 * g), -.3 + .012 * Math.sin(g)), .3);
    for (const [o, s, y, v, f] of [[4.3, -1.3, -.4, .12, 0], [4.6, -1.75, -.33, .13, 1.3]]) plyw(postaw(plotka3d(.11), ...Q()), g => w(o, s + v * (g - T(6, 6.4)) + .1 * Math.sin(.6 * g + f), y + .01 * Math.sin(1.2 * g + f)), .3); }
  // pod pomostem (sc. 1–3, 6, 9–10): ławica ukleji pod taflą, wzdręgi przy roślinach, kleń
  if (n !== 7 && n !== 8) {   // tło pod pomostem – poza trasą łódki (sc. 7–8 mają własne ryby na trasie)
  for (let i = 0; i < 6; i++) plyw(postaw(ukleja3d(.075), ...Q()), elipsa([q[0] + 1.4 + .25 * Math.sin(i * 2.1), -.34 - .05 * (i % 3), q[2] - 2.6 + .2 * Math.cos(i * 1.7)], 1.3, .55, .16, i * .09, .02), .3);
  for (const [dx, dz, f] of [[-2.9, .2, 0], [-2.6, -.15, .5], [-3.2, .5, 1.1]]) plyw(postaw(wzdrega3d(.1), ...Q()), elipsa([q[0] + dx, -.5, q[2] + dz], .45, .25, .12, f, .03), .25);
  plyw(postaw(klen3d(.17), ...Q()), elipsa([q[0] + 2.2, q[1] - .1, q[2] - 3.6], 1.6, .7, .07, 2.0, .04), .3); }
  // sc. 4 – inne karpiowate (też mają aparat Webera) przy dnie za płociami: leszcze, karaś, lin; dryfują razem z kadrem
  if (n === 4) { const P0 = PL0(), dr = g => .07 * (g - T(4, 0));
    for (const [dx, dz, f] of [[-.4, -1.6, 0], [.5, -2.1, 1.4]]) plyw(postaw(leszcz3d(.2), ...Q()), g => [P0[0] + dx + dr(g) + .15 * Math.sin(.2 * g + f), P0[1] - .05, P0[2] + dz + .04 * Math.sin(.3 * g + f)], .28);
    plyw(postaw(karas3d(.13), ...Q()), g => [P0[0] - 1.0 + dr(g) + .12 * Math.sin(.25 * g), P0[1] - .1, P0[2] - 1.3], .22);
    plyw(postaw(lin3d(.14), ...Q()), g => [P0[0] + 1.2 + .8 * dr(g), P0[1] - .12, P0[2] - 1.5 + .06 * Math.sin(.2 * g)], .2); }
  // sc. 5 – przy słowie „Okoń” obok szczupaka w roślinach przepływa okoń
  { const { WE, yWE } = miejsca(); plyw(postaw(okon3d(.19), ...Q()), g => [WE[0] - 2.0 + 1.45 * sm((g - T(5, .6)) / 4.5) + .03 * (g - T(5, 0)), yWE + .4 + .03 * Math.sin(g), WE[1] + .45], .3); }
  // sc. 7 – kamera nurkuje przy trasie łódki: płocie uciekają w głąb (−z), potem okonie krążą żywiej, na końcu szczupak stoi bez zmian
  if (n === 7 || n === 8) { const { x, z } = R7, T0 = T(7, 6.5);
    const dr = g => { const u = g - T_PL(); return u <= 0 ? .1 * u : .1 * u + .42 * (u - 1.5 * (1 - Math.exp(-u / 1.5))); }, d0 = dr(T0);   // 0,1 → ok. 0,5 m/s, prędkość ciągła
    [[0, 0, 0, 0], [.32, .09, .2, 1.1], [-.3, -.07, .26, 2.3], [.12, -.13, -.32, .7], [-.4, .12, -.2, 1.8], [.42, -.05, .5, 2.9], [-.12, .02, .6, 4.1]].forEach(([dx, dy, dz, f], i) => { const k = .94 + .035 * i;
      plyw(postaw(plotka3d(.098 + .004 * (i % 4)), x, -.7, z), g => [x + dx + .05 * Math.sin((.7 + .1 * i) * g + f), -.72 + dy + .015 * Math.sin(1.1 * g + f), z + dz - k * (dr(g) - d0) + .05 * Math.sin((.5 + .07 * i) * g + 2 * f)], .3); });
    [[0, .02, -2.75, 0, .5], [.35, -.12, -3.0, 2.1, -.43], [-.45, .1, -3.2, 4.2, .56]].forEach(([dx, dy, dz, f, w], i) => plyw(postaw(okon3d(.175 + .012 * i), x + dx, -.7, z + dz), elipsa([x + dx, -.72 + dy, z + dz], .26, .42, w, f, .04), .3));
    plyw(postaw(szczupak(.15, { mina: 'spokojny' }), x, -.7, z - 5.3), g => [x + .02 * Math.sin(.3 * g), -.78, z - 5.3 - .025 * (g - T(7, 12.4))], .3); }

  // szczupak w roślinach (sc. 5; w sc. 7 bez zmian – stoi w tym samym miejscu)
  const sz = postaw(szczupak(.16, { mina: 'spokojny' }), ...SZCZ(S0[n - 1])); sz.userData.ruch = g => { const p = SZCZ(g); return { x: p[0], y: p[1], z: p[2], patrzNa: [p[0] + 3, p[2]] }; };

  // łódka przy pomoście z silnikiem zaburtowym; w sc. 7 odpływa, w sc. 8 stoi, a wędkarz w niej rzuca
  { const lb = wstaw(REKWIZYTY.lodz({ wiosla: false }), LB0[0], LB0[1], { y: .2, rot: Math.PI / 2, cienie: false }); lb.rotation.order = 'YXZ';   // dziób w stronę −z (jezioro)
    const sil = silnikZaburtowy(); sil.position.set(-1.86, .12, 0); lb.add(sil);
    const ruchLodzi = g => { const [x, z] = LODZ(g);
      lb.position.set(x, LODZ_Y(g), z); lb.rotation.z = LODZ_PRZECHYL(g); sil.userData.sruba.rotation.x = silnikPracuje(g) ? g * 60 : 0; };
    ruchLodzi.dwa = true; anim.push(ruchLodzi);   // .dwa: łódka ustawiona PRZED postaciami – wędkarz w łódce bez opóźnienia o klatkę

    // wędkarz: ta sama postać przez cały film (bez teleportów). Do T_WS stoi na końcu pomostu; potem odwraca się, idzie po pomoście,
    // przechodzi do łódki, obraca się ku dziobowi i klęka. Od wejścia do łódki jest jej dzieckiem – kołysze się i przechyla razem z nią.
    const st = { mina: n === 10 ? 'zdziwiony' : 'zadowolony', korba: false, obrotyKorby: n === 8 ? .8 : 0, ulozP: 'gora', ulozL: 'gw', chwytL: .9, chwytP: .95, wzdluzP: true, kleczy: 0, chod: 0, krok: 0 };
    const w = postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), ...WED);
    const stan = g => BOHATER(g), naLodz = (g, p) => V3(...p).applyMatrix4(new THREE.Matrix4().compose(V3(LODZ(g)[0], LODZ_Y(g), LODZ(g)[1]),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, LODZ_PRZECHYL(g), 'YXZ')), V3(1, 1, 1)).invert());
    w.userData.ruch = g => { const b = stan(g), p = b.lokal ? V3(...b.lokal) : b.mix !== undefined ? naLodz(g, b.p).lerp(V3(...SIEDZ), b.mix).add(V3(0, b.luk, 0)) : w.parent === lb ? naLodz(g, b.p) : V3(...b.p); return { x: p.x, y: p.y, z: p.z }; };
    const ustawW = g => { const b = stan(g), wLodzi = g >= T_WEJ();
      if (wLodzi && w.parent !== lb) lb.add(w); else if (!wLodzi && w.parent === lb) w.parent.remove(w), lb.parent.add(w);
      w.userData.kierunek = wLodzi ? b.kier - Math.PI / 2 : b.kier; st.chod = b.chod; st.krok = b.krok; st.kleczy = b.kl; st.korba = b.korba; st.chwytWedki = [-.035, .59 - .172 * b.kl, .14];   // klęczy: biodra niżej o 0,172 wzrostu, więc i kołowrotek (inaczej wędkarz trzyma go przy twarzy)
     
      // wędka w łódce: po uklęknięciu odkłada ją na dno (płynie bez wędki w ręku), po zatrzymaniu łódki sięga po nią i podnosi (płynnie, dłoń prowadzona IK)
      const o = sm((g - T_ODL()) / .6) * (1 - sm((g - T_ODL() - 1.0) / .6)), wN = sm((g - T_ODL() - .35) / .5) * (1 - sm((g - T_POD() - .6) / .7)),
        pd = sm((g - T_POD()) / .6) * (1 - sm((g - T_POD() - .6) / .7)), reka = Math.max(o, pd), wolna = g > T_ODL() - .1 && g < T_POD() + 1.2;
      st.wedkaNa = lb; st.wedkaNaPoz = WED_LOZ; st.wedkaNaQ = WED_LOZQ; st.wedkaNaW = wN;
      st.celP = reka > .001 ? w.userData.postac.wedkaUchwyt(lb, WED_LOZ, WED_LOZQ) : null; st.wP = reka;
      st.chwytP = wN > .99 && reka < .5 ? .35 : .95; st.chwytL = wolna ? .35 : .9; st.ulozL = wolna ? undefined : 'gw'; st.ulozP = reka > .3 || (wN > .99) ? undefined : 'gora'; st.wzdluzP = !(wN > .99 && reka < .5); };
    ustawW.dwa = true; anim.push(ustawW); }

  // drgania (sc. 6): tupnięcie na pomoście → kręgi wokół pali; pudełko upuszczone w łódce → kręgi wokół burty
  if (n === 6) { const zb = (() => { let z = pz + 1; while (z < 21 && TEREN(px + 2.6, z) < -.12) z += .05; return z - .3; })();   // brzeg przy pomoście: kroki i gałąź
    falaDrgan(px + 2.6, -.03, zb, T(6, 6.1), { rMax: 2.4 }); falaDrgan(px + 3.4, -.03, zb, T(6, 7.1), { rMax: 2.4 });
    for (const [x, z] of PAL) falaDrgan(x, -.03, z, T(6, 8.5)); falaDrgan(LB0[0], -.1, LB0[1] - .6, T(6, 9.7), { rMax: 2.2 }); }
  if (n >= 9) { const [bx, bz] = LODZ(T(9, 0)); wazka(bx - 1.6, 1.5, bz - 2.6); }
  return {};
}

// ---------- napisy (bez emoji: własne ikony SVG z atlas3d/ikony) ----------
const zr = t => `<div class="zrodlo3d" data-od=".3">Źródło: ${t}</div>`;
const I = n => `<img src="/atlas3d/ikony/${n}.svg">`;
const R = (ik, t, s, od) => `<div data-od="${od}">${I(ik)}<div>${t}${s ? `<small>${s}</small>` : ''}</div></div>`;
// ---------- tablice wyjaśniające (sc. 3–4): rysunek + podpis kroku, który zmienia się razem z lektorem ----------
const krok = (od, doT, nr, t) => `<div class="krok" data-od="${od}" data-do="${doT}"><b>${nr}</b><span>${t}</span></div>`;
// sc. 3 – panel A: dźwięk przechodzi przez ciało ryby (gęstość ciała ≈ gęstość wody – DOSITS)
const RYBA_SYL = `<path d="M70 190 Q90 110 230 92 Q420 70 560 120 Q610 138 640 170 L740 110 Q722 190 740 270 L640 210 Q610 244 560 258 Q420 300 230 286 Q90 270 70 190 Z" fill="#e8dcc0" stroke="#241726" stroke-width="7"/>
  <circle cx="125" cy="168" r="12" fill="#241726"/><path d="M190 106 Q172 190 190 276" fill="none" stroke="#241726" stroke-width="5" opacity=".5"/>`;
const UCHO_A = `<svg class="pan" viewBox="0 0 810 380" data-od="6.7" data-do="12.4" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">
  ${RYBA_SYL}<g id="faleA" stroke="#2f6fd0" stroke-width="6" fill="none" opacity=".85">${[0, 1, 2, 3].map(i => `<path id="fA${i}" d="M0 60 Q20 190 0 320"/>`).join('')}</g>
  <g data-od="6.7"><circle cx="232" cy="170" r="26" fill="#cfe9f7" stroke="#241726" stroke-width="5"/><ellipse cx="232" cy="174" rx="11" ry="7" fill="#f4efe2" stroke="#241726" stroke-width="3"/></g>
  <g fill="#241726" stroke="#fffdf6" stroke-width="8" paint-order="stroke" font-size="30">
    <text x="290" y="70" text-anchor="middle" font-size="36">UCHO W CZASZCE</text>
    <text x="420" y="350" text-anchor="middle" font-size="36" data-od="8.0">CIAŁO ≈ GĘSTOŚĆ WODY</text></g></svg>`;
// panel B: ucho wewnętrzne – woreczek z płynem, komórki rzęsate, otolit (Otolith, Hair cell – Wikipedia; DOSITS)
const RZESKI = Array.from({ length: 9 }, (_, i) => 150 + i * 38);
const UCHO_B = `<svg class="pan" viewBox="0 0 810 380" data-od="12.4" data-do="27.8" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">
  <defs><radialGradient id="plyn" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="#e6f5fd"/><stop offset="1" stop-color="#a9d6ef"/></radialGradient>
    <linearGradient id="kam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#d9cdb4"/></linearGradient></defs>
  <g id="ucho-ruch">
    <path d="M70 70 Q70 30 140 30 H440 Q510 30 510 100 V250 Q510 300 450 300 H130 Q70 300 70 250 Z" fill="url(#plyn)" stroke="#241726" stroke-width="7"/>
    <rect x="110" y="238" width="360" height="40" rx="12" fill="#f2a9b6" stroke="#241726" stroke-width="5"/>
    ${RZESKI.map(x => `<path d="M${x - 8} 238 Q${x - 8} 222 ${x} 222 Q${x + 8} 222 ${x + 8} 238" fill="#e46a7e" stroke="#241726" stroke-width="4"/>`).join('')}
    <path id="nerw" d="M290 278 Q300 330 380 350 H500" fill="none" stroke="#c0563a" stroke-width="9" data-od="25.6"/>
  </g>
  <g id="rzeski" stroke="#241726" stroke-width="4" fill="none">${RZESKI.map((x, i) => `<path id="rz${i}" d="M${x} 222 L${x} 172"/>`).join('')}</g>
  <g id="otolit"><path d="M118 168 Q150 92 290 88 Q430 92 462 168 Q380 186 290 184 Q200 186 118 168 Z" fill="url(#kam)" stroke="#241726" stroke-width="7"/>
    <path d="M170 150 Q290 118 410 150" fill="none" stroke="#b9ad93" stroke-width="5"/><path d="M200 166 Q290 146 380 166" fill="none" stroke="#b9ad93" stroke-width="4"/></g>
  <g data-od="16.2"><path d="M560 70 H780" stroke="#2f6fd0" stroke-width="7"/><path d="M560 70 l20 -14 v28 Z M780 70 l-20 -14 v28 Z" fill="#2f6fd0" stroke="#2f6fd0" stroke-width="5"/></g>
  <g fill="#241726" stroke="#fffdf6" stroke-width="8" paint-order="stroke" font-size="30">
    <text x="290" y="72" text-anchor="middle" font-size="38" data-od="13.7">OTOLIT</text>
    <text x="668" y="112" text-anchor="middle" font-size="34" fill="#2f6fd0" data-od="16.2">fala kołysze rybą</text>
    <text x="668" y="168" text-anchor="middle" font-size="34" data-od="17.4">kamyczek<tspan x="668" dy="36">się spóźnia</tspan></text>
    <text x="668" y="262" text-anchor="middle" font-size="34" fill="#b3192b" data-od="20.6">komórki<tspan x="668" dy="36">z rzęskami</tspan></text>
    <text x="520" y="362" font-size="38" fill="#c0563a" data-od="25.6">→ MÓZG</text></g></svg>`;
// panel C: słoje przyrostu na otolicie – po nich liczy się wiek ryby (Otolith, Wikipedia)
const UCHO_C = `<svg class="pan" viewBox="0 0 810 380" data-od="27.8" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">
  <ellipse cx="300" cy="190" rx="230" ry="150" fill="#f4ead2" stroke="#241726" stroke-width="7"/>
  ${[1, 2, 3, 4, 5, 6].map(i => `<ellipse cx="300" cy="190" rx="${22 + i * 33}" ry="${15 + i * 22}" fill="none" stroke="#a88f62" stroke-width="${i % 2 ? 6 : 3}" data-od="${(28.9 + i * .25).toFixed(2)}"/>`).join('')}
  <ellipse cx="300" cy="190" rx="13" ry="9" fill="#7d6e4e"/>
  <g fill="#241726" stroke="#fffdf6" stroke-width="8" paint-order="stroke">
    <text x="560" y="150" font-size="54" data-od="29.8">SŁOJE</text><text x="560" y="194" font-size="36" data-od="29.8">jak w drzewie</text>
    <text x="560" y="262" font-size="44" fill="#b3192b" data-od="32.2">= WIEK RYBY</text></g></svg>`;
const UCHO_SVG = top => `<div class="tablica" style="top:${top}px" data-od="6.7"><div class="nag">Jak ryba słyszy?</div><div class="pany">${UCHO_A}${UCHO_B}${UCHO_C}</div>
  <div class="kroki">${krok(6.6, 9.6, '1', 'ciało ryby ma prawie gęstość wody')}${krok(9.6, 13.0, '2', 'dźwięk przechodzi przez nie na wylot')}${krok(13.0, 16.3, '3', 'otolity – kamyczki dużo gęstsze od ciała')}
    ${krok(16.3, 19.6, '4', 'ryba drga, cięższy kamyczek się spóźnia')}${krok(19.6, 23.6, '5', 'pod kamyczkiem komórki z rzęskami')}${krok(23.6, 27.8, '6', 'rzęski się wyginają → sygnał dla mózgu')}
    ${krok(27.8, 99, '★', 'ciekawostka: słoje na otolicie = wiek ryby')}</div></div>`;
function animUcha() {
  anim.push(g => {   // panel A: pionowe fale płyną przez rybę na wylot (bez odbicia – ciało ma gęstość wody)
    for (let i = 0; i < 4; i++) { const e = document.getElementById('fA' + i); if (!e) continue; const x = ((g * 140 + i * 210) % 840) - 20;
      e.setAttribute('d', `M${x.toFixed(0)} 40 Q${(x + 22).toFixed(0)} 190 ${x.toFixed(0)} 340`); }
    // panel B (od „Gdy fala kołysze rybą”): woreczek i komórki kołyszą się z rybą, cięższy otolit spóźnia się (faza), rzęski wyginają się między nimi
    const k = sm((g - T(3, 16.2)) / .6), w = 2 * Math.PI * .9, A = 18 * k, xs = A * Math.sin(w * g), xo = A * .5 * Math.sin(w * g - 1.3);
    const e1 = document.getElementById('ucho-ruch'), e2 = document.getElementById('otolit'); if (!e1 || !e2) return;
    e1.setAttribute('transform', `translate(${xs.toFixed(1)} 0)`); e2.setAttribute('transform', `translate(${xo.toFixed(1)} 0)`);
    const kol = g > T(3, 20.6) ? '#b3192b' : '#241726';
    RZESKI.forEach((x, i) => { const r = document.getElementById('rz' + i); if (!r) return; r.setAttribute('stroke', kol);
      r.setAttribute('d', `M${(x + xs).toFixed(1)} 222 Q${(x + xs).toFixed(1)} 196 ${(x + (xs + xo) / 2).toFixed(1)} 186 T${(x + xo).toFixed(1)} 172`); });
    const n = document.getElementById('nerw'); if (n) n.setAttribute('stroke', g > T(3, 25.6) && Math.sin(g * 9) > 0 ? '#ffb000' : '#c0563a'); });
}
// sc. 4 – aparat Webera u karpia: pęcherz pławny (2 komory, gaz) → 4 kosteczki z pierwszych kręgów → ucho (Weberian apparatus, Swim bladder – Wikipedia; DOSITS)
const KOST = [[262, 172, 11, 'claustrum'], [292, 176, 10, 'scaphium'], [320, 181, 10, 'intercalarium'], [350, 187, 13, 'tripus']];
const WEBER_SVG = top => `<div class="tablica" style="top:${top}px" data-od="2.3"><div class="nag">Karp i płoć: aparat Webera</div>
  <div class="pany"><svg class="pan" viewBox="0 0 810 380" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">
  <defs><linearGradient id="cialo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9c79a"/><stop offset=".55" stop-color="#f3e7c6"/><stop offset="1" stop-color="#fbf6e8"/></linearGradient>
    <radialGradient id="pech" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#fff6dc"/><stop offset="1" stop-color="#f2c96a"/></radialGradient></defs>
  <path d="M60 185 Q70 116 170 96 Q330 58 520 84 Q620 98 680 158 L760 100 Q742 170 760 246 L680 200 Q620 262 520 272 Q330 296 170 272 Q70 254 60 185 Z" fill="url(#cialo)" stroke="#241726" stroke-width="7"/>
  <path d="M160 102 Q140 185 160 268" fill="none" stroke="#241726" stroke-width="5" opacity=".55"/><circle cx="102" cy="158" r="11" fill="#241726"/>
  <path d="M240 166 Q450 156 680 176" fill="none" stroke="#9a8a66" stroke-width="10"/>
  ${Array.from({ length: 14 }, (_, i) => `<path d="M${380 + i * 21} ${158 + i * .7} v16" stroke="#7d6e4e" stroke-width="5"/>`).join('')}
  <g id="ucho4"><circle cx="205" cy="166" r="30" fill="#cfe9f7" stroke="#241726" stroke-width="6"/><circle id="ucho4b" cx="205" cy="166" r="30" fill="none" stroke="#2f6fd0" stroke-width="6" opacity="0"/>
    <ellipse cx="205" cy="170" rx="13" ry="8" fill="#f4efe2" stroke="#241726" stroke-width="4"/></g>
  <g id="pecherz" data-od="3.6"><ellipse cx="412" cy="218" rx="50" ry="38" fill="url(#pech)" stroke="#241726" stroke-width="6"/>
    <ellipse cx="545" cy="222" rx="92" ry="42" fill="url(#pech)" stroke="#241726" stroke-width="6"/><path d="M462 220 h-4" stroke="#241726" stroke-width="8"/>
    <g fill="#fff" opacity=".8"><circle cx="520" cy="210" r="6"/><circle cx="560" cy="226" r="4"/><circle cx="400" cy="214" r="5"/></g></g>
  <g data-od="13.0">${KOST.map(([x, y, r], i) => `<circle id="ko${i}" cx="${x}" cy="${y}" r="${r}" fill="#fffaf0" stroke="#241726" stroke-width="5"/>`).join('')}
    <path d="M233 169 L251 171 M273 174 L282 175 M302 178 L310 179 M332 183 L337 184 M363 190 L374 198" stroke="#241726" stroke-width="6"/>
    <g font-size="28" fill="#241726" text-anchor="middle">${KOST.map(([x, y], i) => `<text x="${x}" y="${y - 20}">${i + 1}</text>`).join('')}</g></g>
  <g id="fale4" stroke="#2f6fd0" stroke-width="6" fill="none" data-od="8.0"><path d="M612 316 q14 -16 28 0"/><path d="M600 332 q26 -30 52 0"/><path d="M588 348 q38 -44 76 0"/></g>
  <g fill="#241726" stroke="#fffdf6" stroke-width="8" paint-order="stroke" font-size="30">
    <text x="205" y="238" text-anchor="middle" font-size="36">UCHO</text>
    <text x="320" y="122" text-anchor="middle" font-size="34" data-od="16.1">APARAT WEBERA</text>
    <text x="440" y="322" text-anchor="middle" font-size="36" data-od="3.6">PĘCHERZ PŁAWNY</text>
    <text x="545" y="233" text-anchor="middle" font-size="31" fill="#2f6fd0" data-od="20.4">WZMACNIACZ</text></g></svg></div>
  <div class="kroki">${krok(3.0, 5.6, '1', 'karp i płoć: pęcherz pławny w brzuchu')}${krok(5.6, 7.0, '1', 'pęcherz pławny = worek z gazem')}${krok(7.0, 9.0, '2', 'gaz łatwo się ściska')}
    ${krok(9.0, 12.3, '3', 'fala dźwięku: pęcherz kurczy się i rozszerza')}${krok(12.3, 14.3, '3', 'trochę jak membrana głośnika')}
    ${krok(14.3, 18.0, '4', '4 kosteczki z pierwszych kręgów łączą pęcherz z uchem')}${krok(18.0, 20.3, '5', 'kosteczki przenoszą drgania prosto do ucha')}
    ${krok(20.3, 99, '★', 'wzmacniacz: bardzo ciche dźwięki, do kilku tysięcy Hz')}</div></div>`;
function animWebera() {   // od „Gdy przychodzi fala” pęcherz pulsuje; od „Kosteczki przenoszą” impuls biegnie kosteczkami → ucho świeci
  anim.push(g => { const u = g - T(4, 8.4); if (u < 0) return; const f = 1.2, faza = (u * f) % 1;
    const p = document.getElementById('pecherz'); if (p) { const s = 1 + .07 * Math.sin(2 * Math.PI * faza); p.setAttribute('transform', `translate(${480 * (1 - s)} ${220 * (1 - s)}) scale(${s})`); }
    const v = g - T(4, 17.2); if (v < 0) return;
    KOST.forEach((_, i) => { const e = document.getElementById('ko' + i); if (!e) return; const d = faza - .3 - (3 - i) * .09; e.setAttribute('fill', d > 0 && d < .16 ? '#ffd400' : '#fffaf0'); });
    const b = document.getElementById('ucho4b'); if (b) { const d = faza - .72; b.setAttribute('opacity', d > 0 ? (1 - d / .28).toFixed(2) : '0'); b.setAttribute('r', (30 + 40 * Math.max(0, d)).toFixed(1)); } });
}

const SC = {
  1: () => { UJECIE(1); return `<h1 style="top:250px" data-od=".3">Przestań<br><span>szeptać</span></h1>
      <div class="karta" style="top:1090px" data-od="2.0">Przez taflę przechodzi<br>najwyżej <b style="color:#e0263b">1/1000</b> głosu</div>`; },
  2: () => { UJECIE(2); return `<h1 style="top:250px" data-od=".3">Tafla<br><span>to lustro</span></h1>
      <div class="kafle2 trzy" style="top:1040px">
        <div data-od="2.8"><span>gęstsza</span><b class="nieb">829×</b><small>woda niż powietrze</small></div>
        <div data-od="5.5"><span>szybciej</span><b class="nieb">4,3×</b><small>biegnie dźwięk w wodzie</small></div>
        <div class="wyn" data-od="8.1"><span>razem: opór</span><b>3580×</b><small>akustyczny większy</small></div></div>
      <div class="uwaga" style="top:1366px;font-size:34px" data-od="11.3">przechodzi ok. 0,1% – reszta się odbija</div>
      ${zr('Speed of sound · Density of air · Water (data page) · Underwater acoustics (Wikipedia); 20 °C')}`; },
  3: () => { UJECIE(3); animUcha();
    return `<div class="ucha" style="top:250px" data-od="2.9" data-do="12.4">
        <div class="zle" data-od="3.0"><img src="/atlas3d/ikony/nie.svg">zewnętrzne</div>
        <div class="zle" data-od="3.9"><img src="/atlas3d/ikony/nie.svg">środkowe</div>
        <div class="ok" data-od="4.8"><img src="/atlas3d/ikony/ok.svg">wewnętrzne</div></div>${UCHO_SVG(960)}${zr('Fish anatomy · Otolith · Hair cell (Wikipedia) · DOSITS: How do fish hear?')}`; },
  4: () => { UJECIE(4); animWebera(); return `<h1 style="top:250px" data-od=".3" data-do="6.6">Nie każda<br><span>słyszy tak samo</span></h1>
      ${WEBER_SVG(900)}${zr('Weberian apparatus · Swim bladder · Ostariophysi (Wikipedia) · DOSITS · Amoser i Ladich 2005, J. Exp. Biol. 208: 3533')}`; },
  5: () => { UJECIE(5); return `<h1 style="top:250px" data-od="2.3">Bez<br><span>wzmacniacza</span></h1>
      <div class="chip" style="top:520px" data-od="1.2">OKOŃ · SZCZUPAK</div>
      <div class="kafle2" style="top:1020px">
        <div class="ok" data-od="6.0"><span>Karp</span><small>najlepiej słyszy</small><b>500–1000 Hz</b><small>bardzo czuły · słyszy do kilku tysięcy Hz</small></div>
        <div class="zle" data-od="6.5"><span>Okoń</span><small>najlepiej słyszy</small><b>100–300 Hz</b><small>tylko niskie tony · dużo mniej czuły</small></div></div>
      ${zr('Amoser i Ladich 2005, J. Exp. Biol. 208: 3533–3542 (Uniwersytet Wiedeński)')}`; },
  6: () => { UJECIE(6); return `<div class="chip" style="top:250px" data-od="2.0">ruch wody · drgania · poniżej 100 Hz</div>
      <div class="kafle2 cztery" style="top:1195px">
        <div data-od="6.1"><img src="/atlas3d/ikony/stopa.svg"><i><span>kroki</span><small>na brzegu</small></i></div>
        <div data-od="7.1"><img src="/atlas3d/ikony/galaz.svg"><i><span>gałąź</span><small>trzask pod butem</small></i></div>
        <div data-od="8.5"><img src="/atlas3d/ikony/pomost.svg"><i><span>tupnięcie</span><small>na pomoście</small></i></div>
        <div data-od="9.7"><img src="/atlas3d/ikony/pudelko.svg"><i><span>pudełko</span><small>w łódce</small></i></div></div>
      <div class="uwaga" style="top:340px" data-od="12.8">drgania idą przez ziemię, pale i burtę prosto do wody</div>
      <div class="uwaga" style="top:470px;font-size:30px;border-left-color:#9aa3ad" data-od="16.4">nikt dokładnie nie zmierzył, jak bardzo płoszą ryby</div>${zr('Lateral line · Fish anatomy (Wikipedia) · Hawkins, Hazelwood, Popper, Macey 2021, JASA 149: 2782')}`; },
  7: () => { UJECIE(7); return `<div class="chip" data-od="1.9">DANIA · NADAJNIKI NA RYBACH</div>
      <div class="kafle2 trzy" style="top:1130px">
        <div class="zle" data-od="6.5"><span>Płoć</span><b>szybciej</b><small>zaraz po starcie silnika</small></div>
        <div class="sred" data-od="9.0"><span>Okoń</span><b>żywiej</b><small>tylko 1. godzinę</small></div>
        <div class="ok" data-od="12.1"><span>Szczupak</span><b>bez zmian</b><small>nawet przy silniku</small></div></div>
      ${zr('Jacobsen, Baktoft, Jepsen, Aarestrup, Berg, Skov 2014, J. Fish Biol. 84(6): 1768–1780')}`; },
  8: () => { UJECIE(8); return `<div class="kafle2" style="top:250px">
        <div class="ok" data-od=".8"><img src="/atlas3d/ikony/przyneta.svg"><span>Rzuty przynętą</span><b>bez różnicy</b><small>między przejazdami nic nie dodały</small></div>
        <div class="zle" data-od="3.6"><img src="/atlas3d/ikony/silnik.svg"><span>Łódka</span><b>płoszy</b><small>to ona niepokoiła ryby</small></div></div>
      ${zr('Jacobsen i in. 2014, J. Fish Biol. 84(6): 1768–1780')}`; },
  9: () => { UJECIE(9); return `<div class="lista" style="top:1000px" data-od="1.4">${R('dymek', 'Rozmawiaj', 'spokojnie', 1.5)}${R('stopa', 'Stąpaj cicho', 'po brzegu i pomoście', 3.0)}${R('pudelko', 'Nie rzucaj', 'sprzętem w łódce', 5.6)}${R('wioslo', 'Silnik wyłącz', 'z daleka, dopłyń wiosłem', 7.3)}</div>
      ${zr('Jacobsen i in. 2014 · Lateral line (Wikipedia)')}`; },
  10: () => { UJECIE(10); return `<h1 style="top:1040px" data-od="2.1">Czy ryby czują<br><span>zapach rąk?</span></h1>
      <div class="opis" style="top:1290px" data-od="4.8">Następny odcinek · obserwuj<br><span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
uruchom({ sceny: SC, liczba: 10, tytul: 'RYBIA NAUKA <b>#04</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: n => n > 1, dlugosc: n => D[n - 1],
  kadry: [[1, 5], [2, 12], [3, 11], [3, 22], [3, 32.5], [4, 11], [4, 20], [4, 24], [5, 8], [6, 3], [6, 12], [6, 18.2], [7, 6], [7, 11.5], [8, 4], [9, 9], [10, 6], [4, 3.6], [5, 2.6], [7, 8.6], [7, 11]] });
