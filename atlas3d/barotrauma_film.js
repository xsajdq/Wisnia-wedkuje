// FILM „Rybia Nauka #01 – barotrauma” – nowa wersja (ciągłe ujęcie w jednym letnim jeziorze, postacie 3D).
// Lektor i źródła: data/nauka/barotrauma.json. Skala głębokości umowna (pion ×1/3): 20 m = dno pod bojką na środku jeziora.
// Ujęcie: łódka nad 12 m (okoń holowany z dna rośnie od gazu) → ławica okoni przy dnie (pęcherz pławny „rentgenem”) → bojka z liną
// i znacznikami 0/10/20 m (bańki gazu rosną) → szczupak w roślinach (przewód do przełyku) → sandacz i okoń przy dnie (bez przewodu)
// → wracamy do łódki: okoń przy powierzchni z objawami → strefy głębokości na stoku → pomost: okoń z płytkiej wody → (cięcie) burzowe niebo.
import { THREE, add, kam, postaw, wedkarz3d, okon3d, sandacz, szczupak, atak, uruchom, TEREN, anim, sm, lerp, ujecie, wstaw, nowaScena, swiatJezioro,
  pomost, kamien, LATO, chmura, etykieta, wskaz, przypnij, babelki, mul, promienie, kregi, wazka, ustawObszar, toon, cien, NOINK, POSTACIE } from './silnik.js';
import { REKWIZYTY } from './rekwizyty.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const BURZA = { ...LATO, niebo: ['#4d6380', '#7d93ad', '#b9c6d4'], mgla: '#9aa8b8', slonceI: 1.6 };

// ---------- czasy scen (s) – do podglądu, ok. 3,2 słowa/s (lektor ×1,1) ----------
const D = [7.375, 6.6667, 12.6667, 10.625, 12.125, 16.0417, 13.8333, 13.0, 10.5];   /* dopasowane do lektora (narzedzia/lektor_barotrauma.py → audio/barotrauma/plan.json) */
const S0 = [0]; for (const d of D) S0.push(S0[S0.length - 1] + d);
const T = (n, t) => S0[n - 1] + t;

// ---------- świat ----------
function JEZIORO(pora = LATO) {
  nowaScena({ ...pora, seed: 5 });
  swiatJezioro({ polka: -1.5, bezKonarow: true });
  pomost(PM[0], 21.5, PM[1]);
  if (pora === BURZA) for (const [x, y, z, s] of [[-30, 15, -40, 3.2], [-12, 17, -46, 3.8], [6, 14, -42, 3], [-40, 13, -30, 2.6]]) chmura(x, y, z, s, '#8e9aa9');
}
const PM = [-20, 11.4], PMY = .65;   // pomost: oś x, koniec (z), wierzch desek

// miejsca liczone z terenu (raz, po zbudowaniu świata): bojka nad najgłębszym miejscem (20 m), łódka nad 12 m, ławica na stoku
let M = null;
function miejsca() {
  if (M) return M;
  const a = .3, P = d => [Math.cos(a) * 32 * d, Math.sin(a) * 24 * d];
  const BU = P(.2), yBu = TEREN(...BU), k = -yBu / 20;            // k: jednostek sceny na metr głębokości
  let d = .2; while (d < .9 && TEREN(...P(d)) < -13.5 * k) d += .002;
  const B = P(d);                                                   // łódka nad 12 m
  let d2 = .2; while (d2 < .9 && TEREN(...P(d2)) < -15 * k) d2 += .002;
  const SH = P(d2 - .015);                                          // ławica przy dnie, ok. 15 m (między bojką a łódką)
  const WE = [-15.6, 4.6];                                          // roślinność na płytkiej półce (szczupak)
  return (M = { BU, yBu, k, B, yB: TEREN(...B), SH, ySH: TEREN(...SH), WE, yWE: TEREN(...WE) });
}
const glb = m => -m * miejsca().k;   // głębokość w metrach → y sceny

// hak: okoń holowany z dna przy łódce (tor w czasie projektu)
const RYBA1 = g => { const { B } = miejsca(), u = sm(g / 5.2), y = lerp(glb(9.6), -.42, u) + .015 * Math.sin(g * 2.2) * u;
  return [B[0] + lerp(.35, .18, u) + .02 * Math.sin(g * 1.3), y, B[1] + lerp(2.5, 2.3, u)]; };
// bohater ławicy (scena 2): płynie powoli w prawo przy dnie
const RYBA2 = g => { const { SH, ySH } = miejsca(), u = g - T(2, 0); return [SH[0] - .8 + .14 * u, ySH + .42 + .03 * Math.sin(g * 1.1), SH[1] + .6]; };
const SZCZ = g => { const { WE, yWE } = miejsca(), u = g - T(4, 0); return [WE[0] - .35 + .045 * u, yWE + .55 + .02 * Math.sin(g * .9), WE[1] + .2]; };
const OK5 = g => { const { SH, ySH } = miejsca(), u = g - T(5, 0); return [SH[0] + 1.4 - .04 * u, ySH + .5 + .02 * Math.sin(g * 1.3), SH[1] + 1.15]; };
const SA5 = g => { const { SH, ySH } = miejsca(), u = g - T(5, 0); return [SH[0] + 1.75 - .035 * u, ySH + .36 + .02 * Math.sin(g * .8 + 1), SH[1] + .75]; };

// ---------- kamera: klucze [czas projektu, pozycja, cel] ----------
let KL = null;
function klucze() {
  const { B, BU, yBu, SH, ySH, WE, yWE } = miejsca(), [bx, bz] = B, r1 = RYBA1, f = (g, o) => { const p = r1(g); return [p[0] + o[0], p[1] + o[1], p[2] + o[2]]; };
  const r2 = RYBA2, sz = SZCZ, p5 = OK5(T(5, 3.0)), q5 = OK5(T(5, D[4])), [px, pz] = [PM[0], PM[1]];
  return [
    [0, f(0, [.95, .12, .95]), r1(0)],                                              // 1: tuż przy rybie holowanej z głębi
    [2.6, f(2.6, [1.0, .14, 1.0]), r1(2.6)],
    [4.5, [bx + 2.7, .0, bz + 5.0], [bx + .2, -.05, bz + 1.6]],                     //   pół na pół: wędkarz w łódce i ryba pod taflą
    [T(1, D[0]), [bx + 2.6, .0, bz + 4.8], [bx + .2, -.05, bz + 1.6]],
    [T(2, 1.4), (p => [p[0] + .25, p[1] + .42, p[2] + 1.2])(r2(T(2, 1.4))), r2(T(2, 1.4))],   // 2: w dół do ławicy – pęcherz pławny
    [T(2, D[1]), (p => [p[0] + .2, p[1] + .42, p[2] + 1.15])(r2(T(2, D[1]))), r2(T(2, D[1]))],
    [T(3, 1.6), [BU[0] + 1.3, glb(9.6), BU[1] + 10.2], [BU[0] + 1.1, glb(9.6), BU[1]]],    // 3: bojka – lina z podziałką 0/10/20 m
    [T(3, D[2]), [BU[0] + 1.25, glb(9.4), BU[1] + 9.9], [BU[0] + 1.1, glb(9.5), BU[1]]],
    [T(4, 1.5), [0, 3.2, 9], [-8, 0, 2], [ (BU[0] + WE[0]) / 2, 3.5, 8]],             // 4: przelot nad wodą do roślin
    [T(4, 3.0), (p => [p[0] + .35, p[1] + .5, p[2] + 1.75])(sz(T(4, 3))), sz(T(4, 3))],
    [T(4, D[3]), (p => [p[0] + .3, p[1] + .5, p[2] + 1.7])(sz(T(4, D[3]))), sz(T(4, D[3]))],
    [T(5, 1.2), [0, 2.6, 9], [6, -1, 3]],                                             // 5: z powrotem w głąb – sandacz i okoń
    [T(5, 3.0), [p5[0] + .05, p5[1] + .3, p5[2] + 1.45], [p5[0] + .05, p5[1] + .12, p5[2] - .2]],
    [T(5, D[4]), [q5[0] + .05, q5[1] + .3, q5[2] + 1.42], [q5[0] + .05, q5[1] + .12, q5[2] - .2]],
    [T(6, 1.5), f(T(6, 1.5), [.55, .34, .78]), f(T(6, 1.5), [0, -.02, 0])],           // 6: objawy – okoń przy powierzchni (pół na pół, blisko)
    [T(6, D[5]), f(T(6, D[5]), [.5, .34, .72]), f(T(6, D[5]), [0, -.02, 0])],
    [T(7, 1.4), [bx - 3.6, glb(7.5), bz + 8.6], [bx - 5, glb(8), bz - 1]],          // 7: strefy głębokości – stok od łódki w głąb
    [T(7, D[6]), [bx - 3.9, glb(7.5), bz + 8.3], [bx - 5, glb(8), bz - 1]],
    [T(8, 2.0), [px + .9, .03, pz - 5.6], [px + .1, .45, pz - 1], [-4, 3.5, 12]],    // 8: przelot na pomost – łów płycej
    [T(8, D[7]), [px + .8, .03, pz - 5.3], [px + .1, .45, pz - 1]],
    [T(9, .05), [px + 2.6, 1.1, pz - 2.4], [px + .2, 1.75, pz + .4]],                         // 9: (cięcie) burzowe niebo nad pomostem
    [T(9, D[8]), [px + 2.4, 1.05, pz - 2.2], [px + .2, 1.9, pz + .4]],
  ];
}
const herm = (K, g, j) => {
  let i = 0; while (i < K.length - 2 && g > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], h = b[0] - a[0], u = Math.max(0, Math.min(1, (g - a[0]) / h));
  const nach = (p, q, k) => (q[j][k] - p[j][k]) / (q[0] - p[0]);
  const styczna = (m, k) => { if (m <= 0 || m >= K.length - 1) return 0; const d0 = nach(K[m - 1], K[m], k), d1 = nach(K[m], K[m + 1], k); return d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1); };
  const u2 = u * u, u3 = u2 * u;
  let p = a[j].map((v, k) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * styczna(i, k) + (-2 * u3 + 3 * u2) * b[j][k] + (u3 - u2) * h * styczna(i + 1, k));
  if (j === 1 && b[3]) { const w = 16 * u * u * (1 - u) * (1 - u);   /* łuk z zerową prędkością na końcach – bez szarpnięcia na kluczach */ p = p.map((v, k) => v + w * (b[3][k] - (a[1][k] + b[1][k]) / 2)); }   // łuk przelotu przez punkt b[3] (nad wodą)
  return p;
};
const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];

// ---------- „rentgen” 3D: pęcherz pławny jako świecąca bryła w rybie (widoczna przez ciało), przewód, naczynia ----------
const cieniuj = (geo, jasny, ciemny) => { const n = geo.attributes.normal, c = [], A = C(jasny), B = C(ciemny), L = V3(-.4, .75, .55).normalize();
  for (let i = 0; i < n.count; i++) { const d = Math.max(0, n.getX(i) * L.x + n.getY(i) * L.y + n.getZ(i) * L.z), k = sm(d * 1.2); const m = B.clone().lerp(A, k); c.push(m.r, m.g, m.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return geo; };
const C = k => new THREE.Color(k);
const RTG = { depthTest: false, depthWrite: false, transparent: true, toneMapped: false, fog: false };
function bryla(geo, jasny, ciemny, kontur = .012, kol = 1000) {   // bryła „rentgenowska”: cieniowanie w wierzchołkach + czarny kontur (odwrócona powłoka)
  const g = new THREE.Group(), m = new THREE.Mesh(cieniuj(geo, jasny, ciemny), new THREE.MeshBasicMaterial({ vertexColors: true, ...RTG }));
  const o = new THREE.Mesh(geo.clone(), new THREE.MeshBasicMaterial({ color: '#241726', side: THREE.BackSide, ...RTG }));
  o.geometry.scale(1 + kontur, 1 + kontur * 2, 1 + kontur * 2);
  m.renderOrder = kol + 1; o.renderOrder = kol; g.add(o, m); g.traverse(x => { x.layers.set(NOINK); x.userData.nakladka = true; }); return g;
}
const rura = (pts, r, jasny, ciemny, kol) => bryla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 8), jasny, ciemny, .25, kol);
function rentgen(ryba, p, o = {}) {
  const w = ryba.userData.wnetrze, g = new THREE.Group(), L = ryba.userData.ryba.dl;
  const pe = bryla(new THREE.SphereGeometry(1, 36, 22), '#fff3a0', '#e39400', .05);
  pe.scale.set(p.w * .5, p.h * .55, p.h * .5); g.add(pe);
  const bl = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshBasicMaterial({ color: '#ffffff', ...RTG, opacity: .75 })); bl.renderOrder = 1003; bl.layers.set(NOINK);
  bl.scale.set(p.w * .16, p.h * .1, p.h * .1); bl.position.set(-p.w * .12, p.h * .26, p.h * .3); g.add(bl);   // odblask
  const pyskX = o.pyskX ?? p.x + .48 * L * .84;
  if (o.przewod) {   // przewód pneumatyczny: z przodu pęcherza łukiem w dół do przełyku
    const pts = [V3(p.w * .42, -p.h * .15, 0), V3(p.w * .62, -p.h * .7, 0), V3(pyskX - p.x - .1 * L, -p.h * .9, 0), V3(pyskX - p.x - .05 * L, -p.h * .35, 0)];
    if (o.przewod === 'ok') g.add(rura(pts, .012 * L, '#8cf5b4', '#16a55a', 1004));
    else { const cr = new THREE.CatmullRomCurve3(pts); for (let i = 0; i < 4; i++) { const a = i / 4, b = a + .14; g.add(rura([0, .5, 1].map(s => cr.getPoint(a + (b - a) * s)), .011 * L, '#ff8a8a', '#c41d2e', 1004)); }
      const x = bryla(new THREE.SphereGeometry(1, 20, 14), '#ff6b6b', '#c41d2e', .12, 1010); x.scale.setScalar(.035 * L); const xp = cr.getPoint(.55); x.position.copy(xp).setZ(.02 * L);
      const kr = (r) => { const b = new THREE.Mesh(new THREE.BoxGeometry(.05 * L, .011 * L, .004 * L), new THREE.MeshBasicMaterial({ color: '#ffffff', ...RTG })); b.rotation.z = r; b.position.copy(xp).setZ(.06 * L); b.renderOrder = 1013; b.layers.set(NOINK); return b; };
      g.add(x, kr(.8), kr(-.8)); }
  }
  if (o.siec) for (let i = 0; i < 7; i++) {   // sieć naczyń pod pęcherzem: gaz wchodzi i wychodzi przez krew
    const x0 = -p.w * .3 + i * p.w * .09; g.add(rura([V3(x0, -p.h * .4, 0), V3(x0 + .01 * L, -p.h * .9, .01), V3(x0 + .02 * L, -p.h * 1.5, 0)], .004 * L, i % 2 ? '#ff9aa6' : '#a8c2ff', i % 2 ? '#d02a3e' : '#3f62d8', 1006)); }
  g.position.set(p.x, p.y, 0); w.add(g);
  const od = o.od ?? -99;
  anim.push(t => { const k = Math.max(.001, sm((t - od) / .4) * (1 - sm((t - (o.do ?? 1e9)) / .5))), s = o.skala ? o.skala(t) : 1; g.scale.setScalar(k); const sp = 1 + .3 * (s - 1); pe.scale.set(p.w * .5 * s, p.h * .55 * sp, p.h * .5 * sp); bl.scale.set(p.w * .16 * s, p.h * .1, p.h * .1);   /* rośnie głównie wzdłuż ciała – w pionie najwyżej o 30 %, żeby nie wychodził przez grzbiet */ });
  return g;
}
const PE = o => o.userData.ryba.anat.pecherz;
function przyciemnij(ryba, od = -99, ile = .4, doT = 1e9) {   // ciało ciemnieje jak na zdjęciu rentgenowskim (pęcherz widać przez nie)
  const mats = []; ryba.traverse(o => { if (o.isMesh && o.material && o.material.userData && !o.userData.nakladka) mats.push([o.material, o.material.userData.jasnosc ?? 1]); });
  anim.push(t => { const k = 1 - ile * sm((t - od) / .4) * (1 - sm((t - doT) / .5)); for (const [mt, j] of mats) mt.userData.jasnosc = j * k; });
}
// objawy: żołądek wypchnięty przez pysk (bryła 3D), wyłupiaste oczy, wzdęty brzuch
function objawy(ryba, sila) {
  const A = ryba.userData.ryba.anat, w = ryba.userData.wnetrze, L = A.Lb;
  const geo = new THREE.SphereGeometry(1, 28, 18); { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setY(i, y * (1 + .12 * Math.sin(x * 5))); p.setX(i, x * (x > 0 ? 1 : .8)); } geo.computeVertexNormals(); }
  cieniuj(geo, '#ffb3bf', '#c4465c'); const mt = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), zol = new THREE.Mesh(geo, mt), kont = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#241726', side: THREE.BackSide }));
  kont.scale.setScalar(1.08); zol.add(kont); zol.layers.set(POSTACIE); kont.layers.set(POSTACIE);
  const fald = new THREE.Mesh(new THREE.TorusGeometry(.55, .05, 6, 24, Math.PI), new THREE.MeshBasicMaterial({ color: '#b04a5e' })); fald.rotation.set(0, Math.PI / 2, .3); fald.position.x = .35; zol.add(fald);
  w.add(zol);
  anim.push(t => { const k = sila(t), r = .075 * L * k; zol.visible = k > .02; zol.scale.set(r * 1.25, r * .95, r);
    zol.position.set(A.pysk[0] + r * .9, A.pysk[1] - .005 * L, 0);
    for (const { o } of A.oczy) o.scale.setScalar(1 + .5 * k);
    w.scale.set(1, 1 + .07 * k, 1 + .1 * k); });
}

// ---------- jedno ujęcie: cały świat i wszystkie postacie w każdej scenie ----------
function UJECIE(n) {
  JEZIORO(n === 9 ? BURZA : LATO); ujecie(S0[n - 1]);
  const m = miejsca(), { B, BU, yBu, SH, ySH, k } = m, [bx, bz] = B;
  KL = klucze(); const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM });
  const ob = [[bx, bz + 2], [SH[0], SH[1]], [BU[0], BU[1]], m.WE, [SH[0] + 1.5, SH[1] + 1], [bx, bz + 2.3], [bx - 5, bz + 1], [PM[0], PM[1] - 1], [PM[0], PM[1]]][n - 1];
  ustawObszar(...ob); babelki(); mul(); promienie(6, .24); kregi();

  // łódka nad 12 m: dziób w stronę +z, wędkarz siedzi na ławce i holuje okonia z dna (wędka w prawej, lewa kręci korbką)
  const lb = wstaw(REKWIZYTY.lodz({ wiosla: false }), bx, bz, { y: .2, rot: -Math.PI / 2, cienie: false }); lb.rotation.order = 'YXZ';
  anim.push(t => { lb.position.y = .2 + .02 * Math.sin(t * 1.7); lb.rotation.z = .012 * Math.sin(t * 1.3); });
  const st1 = { mina: n >= 6 ? 'zdziwiony' : 'skupiony', korba: true, obrotyKorby: 1.2, ulozP: 'gora', ulozL: 'gw', chwytL: .9, chwytP: .95, wzdluzP: true };
  const w1 = postaw(wedkarz3d(1.9, { siedzi: true, kierunek: 0, st: st1 }), bx, -.2, bz - .25);
  w1.userData.ruch = t => ({ x: bx, y: -.2 + .02 * Math.sin(t * 1.7), z: bz - .25 });
  anim.push(g => { st1.obrotyKorby = 1.2 * (1 - sm((g - 4.4) / .8)); });   // kręci, aż ryba dojdzie pod taflę, potem trzyma ją przy łódce
  const WYS = .24, o1 = postaw(okon3d(WYS, { mina: 'zdziwiony' }), ...RYBA1(0));
  o1.userData.ryba.patrzNa = [bx, bz];
  atak(w1, o1, g => [B[0] + .4, glb(11.6), B[1] + 2.5], { ts: -9, typ: 'twister', dl: .07, potem: g => RYBA1(g), walkaDo: 6 });
  // rentgen ryby w jej scenie; w następnej scenie płynnie gaśnie (kamera jeszcze ją widzi przy odlocie)
  const RTG_W = (scen, ryba, opc, od = -99) => { const i = scen.indexOf(n); if (i < 0) return; const doT = i > 0 && i === scen.length - 1 ? S0[n - 1] + .3 : 1e9;
    przyciemnij(ryba, od, .38, doT); rentgen(ryba, opc(), { ...opc.o, od: od + .05, do: doT }); };
  objawy(o1, g => sm((g - 3.4) / 1.2));   // objawy zostają do końca (ryba przy łódce)
  { const op = () => PE(o1); op.o = { skala: g => 1 + .55 * sm(g / 5.2) }; for (const sc of [[1, 2], [6, 7]]) RTG_W(sc, o1, op, n === 1 ? .25 : -99); }
  if (n === 1 || n === 6) {
    if (n === 1) etykieta('12 m', RYBA1(0)[0] - .3, RYBA1(0)[1] + .2, RYBA1(0)[2], 'n', .1, 2.2);
    if (n === 6) {
      const A = o1.userData.ryba.anat, L = A.Lb;
      wskaz('1 żołądek w pysku', 0, 0, 0, 150, -170, 'z', 3.7); przypnij(o1, [A.pysk[0] + .1 * L, A.pysk[1], 0]);
      wskaz('2 oczy na wierzchu', 0, 0, 0, 40, -300, 'z', 5.0); przypnij(o1, [A.oko[0], A.oko[1], 0]);
      wskaz('3 wzdęty brzuch', 0, 0, 0, 80, 170, 'z', 6.2); przypnij(o1, [0, -.16 * L, 0]);
      wskaz('4 krwotoki – niewidoczne', 0, 0, 0, -60, 300, 'c', 11.1); przypnij(o1, [PE(o1).x - .06 * L, PE(o1).y, 0]);
    }
  }

  // ławica okoni przy dnie (ok. 15 m) – bohater sceny 2 z pęcherzem; w scenie 5 obok sandacz
  const o2 = postaw(okon3d(.2, { mina: 'spokojny' }), ...RYBA2(S0[n - 1])); o2.userData.ruch = g => { const p = RYBA2(g); return { x: p[0], y: p[1], z: p[2] }; };
  for (const [dx, dy, dz, f, s] of [[-1.3, .25, -.9, 0, .17], [.9, .4, -1.4, 1.3, .19], [-2.1, .15, .2, 2.2, .16], [1.8, .2, -.4, 3.1, .18]]) {
    const r = postaw(okon3d(s), SH[0] + dx, ySH + .4 + dy, SH[1] + dz); r.userData.ruch = g => { const u = g * .16 + f; return { x: SH[0] + dx + .9 * Math.sin(u * .6), y: ySH + .45 + dy + .04 * Math.sin(g * 1.2 + f), z: SH[1] + dz + .25 * Math.sin(u * .9) }; }; }
  { const op = () => PE(o2); op.o = {}; RTG_W([2, 3], o2, op, n === 2 ? T(2, 1.9) : -99); }
  if (n === 2) { wskaz('pęcherz pławny', 0, 0, 0, -40, -250, 'z', 2.1); przypnij(o2, [PE(o2).x, PE(o2).y + PE(o2).h * .5, 0]); }
  const o5 = postaw(okon3d(.2, { mina: 'czujny' }), ...OK5(S0[n - 1])); o5.userData.ruch = g => { const p = OK5(g); return { x: p[0], y: p[1], z: p[2] }; };
  const s5 = postaw(sandacz(.13, { mina: 'spokojny' }), ...SA5(S0[n - 1])); s5.userData.ruch = g => { const p = SA5(g); return { x: p[0], y: p[1], z: p[2] }; };
  for (const r of [o5, s5]) { const op = () => PE(r); op.o = { przewod: 'brak', siec: r === o5 }; RTG_W([5, 6], r, op, n === 5 ? T(5, 2.4) : -99); }

  // bojka nad najgłębszym miejscem: lina do kotwicy na dnie, znaczniki 10 m i 20 m
  { const [ux, uz] = BU, lin = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, -yBu, 6), toon('#e9e1c8')); add(lin, ux, yBu / 2, uz);
    const boja = new THREE.Mesh(new THREE.SphereGeometry(.28, 24, 16), toon('#ff6a1a')); cien(add(boja, ux, .02, uz));
    const pas = new THREE.Mesh(new THREE.CylinderGeometry(.285, .285, .07, 24), toon('#f4f0e6')); add(pas, ux, .1, uz);
    anim.push(t => { const y = .02 * Math.sin(t * 1.6); boja.position.y = .02 + y; pas.position.y = .1 + y; });
    const kot = new THREE.Mesh(new THREE.BoxGeometry(.4, .25, .4), toon('#8b8f93')); cien(add(kot, ux, yBu + .1, uz));
    for (const [mm, kol] of [[10, '#ffd400'], [20, '#e0263b']]) { const zn = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .16, 10), toon(kol)); add(zn, ux, Math.max(glb(mm), yBu + .3), uz); }
    if (n === 3) {
      for (const [mm, opis, kl] of [[0, '0 m · 1 atm', 'n'], [10, '10 m · 2 atm', 'z'], [20, '20 m · 3 atm', 'c']]) etykieta(opis, ux - .3, Math.max(glb(mm), yBu + .3) - .05, uz, kl, [2.5, 2.8, 4.4][mm / 10]);
      // bańki gazu: z 10 m rośnie 2×, z 20 m prawie 3× (objętość; promień ~ pierwiastek 3. stopnia)
      const banka = (x, mm, od, opis, odE) => { const r0 = .38, y0 = Math.max(glb(mm), miejsca().yBu + .5), yk = glb(4.8), g = new THREE.Group();
        const kula = bryla(new THREE.SphereGeometry(1, 32, 20), '#fff3a0', '#e39400', .04, 900); kula.traverse(x => { if (x.material) Object.assign(x.material, { depthTest: true, depthWrite: true, transparent: false }); x.layers.set(POSTACIE); });   /* bryła w warstwie postaci: tusz świata (kamienie) nie rysuje się na niej */ g.add(kula);
        const bl = new THREE.Mesh(new THREE.SphereGeometry(.28, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8 })); bl.position.set(-.35, .4, .55); bl.layers.set(POSTACIE); g.add(bl);
        add(g, x, y0, uz); const duch = new THREE.Mesh(new THREE.RingGeometry(r0 * .93, r0, 40), new THREE.MeshBasicMaterial({ color: '#ffd400', transparent: true, opacity: .8, side: THREE.DoubleSide })); duch.layers.set(NOINK); add(duch, x, y0, uz);
        anim.push(t => { const q = sm((t - T(3, od)) / 3.2), y = lerp(y0, yk, q), p = 1 + (-y / k) / 10; g.position.y = y; g.scale.setScalar(r0 * Math.cbrt((1 + mm / 10) / p)); duch.visible = q > .05; });
        etykieta(opis, x + .72, yk - .05, uz, 'z', odE); etykieta(`z ${mm} m`, x + .5, y0 + .05, uz, '', od - .2, od + .5); };
      banka(ux + 1.1, 10, 5.0, '×2', 7.8); banka(ux + 2.3, 20, 8.0, 'prawie ×3', 9.5);
    }
  }

  // szczupak w roślinach na płytkiej półce: pęcherz z przewodem do przełyku, nadmiar gazu uchodzi pyskiem
  { const sz = postaw(szczupak(.16, { mina: 'spokojny' }), ...SZCZ(S0[n - 1])); sz.userData.ruch = g => { const p = SZCZ(g); return { x: p[0], y: p[1], z: p[2] }; };
    { const L = .16 * 3.3, op = () => ({ x: -.03 * L, y: .035 * L, w: .38 * L, h: .07 * L }); op.o = { przewod: 'ok', pyskX: .42 * L }; RTG_W([4, 5], sz, op, n === 4 ? T(4, 3.3) : -99); }
    if (n === 4) { const L = .16 * 3.3;
      for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.012 + .008 * (i % 3), 12, 8), new THREE.MeshBasicMaterial({ color: '#eefcff', transparent: true, opacity: .85 })); b.layers.set(NOINK); add(b, 0, 0, 0);
        anim.push(t => { sz.updateMatrixWorld(true); const p = sz.userData.ryba.pysk(), f = (t * .5 + i / 8) % 1; b.visible = t > T(4, 5.8); b.position.set(p.x + .03 * Math.sin(i * 2 + t * 3), p.y + .02 + f * 1.1, p.z + .02 * Math.cos(i)); b.scale.setScalar(1 + f * .8); }); }
      wskaz('przewód do przełyku', 0, 0, 0, 60, 190, 'n', 4.2); przypnij(sz, [.22 * L, -.03 * L, 0]); } }

  // pomost: wędkarz łowi okonie w płytkiej wodzie (twister), okoń atakuje i jest holowany – zdrowy
  { const [px, pz] = PM, st8 = { mina: 'zadowolony', korba: true, obrotyKorby: 1.1, ulozP: 'gora', ulozL: 'gw', chwytL: .9, chwytP: .95, wzdluzP: true };
    const w8 = postaw(wedkarz3d(1.9, { kierunek: Math.PI, st: st8 }), px + .2, PMY, pz + .45);
    if (n === 9) { st8.korba = false; st8.mina = 'zdziwiony'; etykieta('Ciśnienie leci…<br>będą brania?', px + .3, 2.75, pz + .45, 'dymek', .8); }
    if (n === 8) {
      const t0 = T(8, 0), ts = T(8, 2.7), tor = g => { const u = g - t0; return [px + .1 + .1 * Math.sin(u * .7), -.72 + .16 * Math.max(0, Math.sin(u * 2.4)) ** 2, pz - 4.3 + .5 * u]; };
      const o8 = postaw(okon3d(.22, { mina: 'czujny' }), px + .8, -.85, pz - 2.4);
      atak(w8, o8, tor, { ts, typ: 'twister', dl: .07, zasadzka: [px + .8, -.85, pz - 2.4], od: t0 + .3, dojscie: 1.3, potem: g => [px + .12 + .06 * Math.sin(g * 3), -.42, pz - 1.15 + .12 * Math.sin(g * 1.4)], walkaDo: 3.5 });
      anim.push(g => { const w = sm((g - ts) / .5);   /* prowadzenie: szczytówka nisko ku wodzie; hol: wyżej */
        st8.chwytWedki = [-.04, .57, .16]; st8.kierWedki = [lerp(-.1, -.15, w), lerp(.1, .7, w), lerp(1, .7, w)]; });
      etykieta('Tu płytko –<br>ryba zdrowa!', px + .3, 2.75, pz + .45, 'dymek', 4.4, 9.5);
      wazka(px + 1.5, 1.3, pz - 2.5);
    } }
  return {};
}

// ---------- napisy (bez emoji: własne ikony SVG z atlas3d/ikony) ----------
const zr = t => `<div class="zrodlo3d" data-od=".3">Źródło: ${t}</div>`;
const IKO = (i, t, s, od) => `<div data-od="${od}"><img src="/atlas3d/ikony/${i}.svg"><div>${t}<small>${s}</small></div></div>`;
const SC = {
  1: () => { UJECIE(1); return `<h1 style="top:250px" data-od=".3">Z 12 metrów…<br><span>żołądek w pysku?</span></h1>`; },
  2: () => { UJECIE(2); return `<h1 style="top:250px" data-od=".2">Odpowiedź<br><span>siedzi w środku</span></h1>
      <div class="karta" style="top:1250px" data-od="3.2">Worek z gazem<small>dzięki niemu ryba unosi się w toni bez wysiłku</small></div>${zr('ZPE (zpe.gov.pl) · Wikipedia: Swim bladder')}`; },
  3: () => { UJECIE(3); return `<h1 style="top:250px" data-od="2.4">Każde 10 m<br><span>= +1 atm</span></h1>
      <div class="opis" style="top:1330px;font-size:40px" data-od="10.4">Gaz rozpręża się w drodze na górę<small>najmocniej – przy samej powierzchni</small></div>${zr('North Dakota Game & Fish 2021 · prawo Boyle\'a · skala głębokości umowna')}`; },
  4: () => { UJECIE(4); return `<div class="chip" data-od="3.4"><img src="/atlas3d/ikony/ok.svg">Z „WENTYLEM”</div>
      <div class="karta ziel" style="top:1150px" data-od="4.1">Pęcherz → przewód → przełyk<small>nadmiar gazu mogą wypuścić – barotrauma grozi im mniej, ale nie zero</small><div class="rzad"><span>karp</span><span>szczupak</span><span>pstrąg</span></div></div>${zr('ZPE (zpe.gov.pl) · Wikipedia: Physostome · ND Game & Fish 2021')}`; },
  5: () => { UJECIE(5); return `<div class="chip" data-od="2.3"><img src="/atlas3d/ikony/nie.svg">BEZ „WENTYLA”</div>
      <div class="karta czer" style="top:930px" data-od="3.7">Gaz tylko przez krew – powoli<div class="rzad"><span>sandacz</span><span>okoń</span><span>miętus</span></div></div>
      <div class="karta z" style="top:1150px;padding:14px 28px;display:flex;gap:20px" data-od="6.0"><div class="frac" style="flex:1"><b class="ok">1/6</b><span style="font:800 28px/1.2 Inter">spadek ciśnienia, który okoń znosi bez kłopotu</span></div>
        <div class="frac" style="flex:1" data-od="9.1"><b class="zle">1/2</b><span style="font:800 28px/1.2 Inter">spadek, gdy wyciągniesz go z 10 m</span></div></div>${zr('IRŚ 13-RD-2023 · Aquaculture Int. 2013 · Pelster 2015 · Harden Jones 1952, J Exp Biol')}`; },
  6: () => { UJECIE(6); return `<h1 style="top:250px" data-od=".2">Co widać<br><span>i czego nie</span></h1>
      <div class="karta" style="top:1290px;padding:18px 30px;font-size:36px" data-od="7.2">Ryba nie może zejść w dół<small data-od="13.3">krwotoki i gaz we krwi mogą ją zabić później, nawet gdy odpłynie</small></div>${zr('Madden i in. 2024, Can. J. Fish. Aquat. Sci. · ND Game & Fish 2021')}`; },
  7: () => { UJECIE(7); return `<h1 style="top:250px" data-od=".2">Ile metrów<br><span>to za dużo?</span></h1>
      <div class="karta z" style="top:1230px;padding:18px 30px" data-od="10.5"><div class="frac"><b>1/2</b><span style="font:800 32px/1.2 Inter">z ryb unoszących się na powierzchni przeżywa najwyżej co druga</span></div><small>badania na walleye – amerykańskim kuzynie sandacza</small></div>${zr('Madden i in. 2024 · Eberts i in. 2018, J. Fish Wildl. Manage.')}`; },
  8: () => { UJECIE(8); return `<div class="chip" data-od=".3"><img src="/atlas3d/ikony/ok.svg">CO ROBIĆ?</div>
      <div class="ikony rzad3" style="top:1150px">${IKO('plycej', 'Łów płycej', 'okonia i sandacza do wypuszczenia', 1.8)}${IKO('igla', 'Nie przekłuwaj', 'pęcherza na własną rękę', 4.8)}${IKO('zabierz', 'Z objawami zabierz', 'jeśli ma wymiar i jest w limicie', 7.0)}</div>
      <div class="uwaga" style="top:1060px" data-od="10.9">Zawsze sprawdź swoje zezwolenie.</div>`; },
  9: () => { UJECIE(9); return `<h1 style="top:1040px" data-od="2.9">Czy niż<br><span>psuje brania?</span></h1>
      <div class="opis" style="top:1290px" data-od="6.0">Następny odcinek · obserwuj<br><span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
// strefy głębokości (scena 7): pasy na tle stoku + podpisy
const SC7 = SC[7];
SC[7] = () => { const h = SC7(); const { B, k } = miejsca(), [bx, bz] = B, x = bx - 5, z = bz + 3.2;
  const pas = (m0, m1, kol, od) => { const y0 = glb(m0), y1 = glb(m1), p = new THREE.Mesh(new THREE.PlaneGeometry(9, y0 - y1), new THREE.MeshBasicMaterial({ color: kol, transparent: true, opacity: 0, depthWrite: false })); p.layers.set(NOINK); add(p, x, (y0 + y1) / 2, z);
    anim.push(t => { p.material.opacity = .42 * sm((t - T(7, od)) / .4); p.lookAt(V3(bx - 3.2, (y0 + y1) / 2, bz + 9.3)); }); };
  pas(0, 6, '#9fe0ff', 6.3); pas(6, 10, '#ffd400', 4.8); pas(10, 13, '#e0263b', 8.0);
  etykieta('0–6 m: rzadziej – ale notowano już od 3 m', x - .4, glb(4.6), z, 'n', 6.4);
  etykieta('6–10 m: zwykle pierwsze objawy', x - .4, glb(8), z, 'z', 4.9);
  etykieta('10 m i głębiej: ryzyko gwałtownie rośnie', x - .4, glb(11.5), z, 'c', 8.1);
  for (const [m, dx, f, r] of [[4, .1, 0, okon3d(.3)], [8, 1.0, 1.5, sandacz(.2, { lewo: true })], [11.5, .3, 2.6, okon3d(.3)]]) { const y = glb(m); postaw(r, x + dx, y, z + .4).userData.ruch = g => ({ x: x + dx + .35 * Math.sin(g * .12 + f), y: y + .03 * Math.sin(g + f), z: z + .4 }); }
  return h; };
uruchom({ sceny: SC, liczba: 9, tytul: 'RYBIA NAUKA <b>#01</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: n => n > 1 && n < 9, dlugosc: n => D[n - 1],
  kadry: [[1, .8], [1, 3.6], [1, 5.8], [2, 4], [3, 3], [3, 8], [4, 5], [5, 6.5], [6, 7], [7, 7], [8, 3.6], [8, 8], [9, 4]] });
