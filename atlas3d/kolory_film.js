// FILM „Rybia Nauka #03 – czy ryby widzą kolory?” (ciągłe ujęcie w tym samym jeziorze co odcinki 1–2).
// Lektor i źródła: data/nauka/kolory.json, scenariusz: nauka/scenariusze/kolory.md.
// Ujęcie: start dokładnie tam, gdzie skończył się odc. 2 (okoń pod pomostem przy trzech kolorowych twisterach)
// → zbliżenie na oko okonia i budowa oka → ławica płoci i karaś → szczupak w roślinach → sandacz przy dnie → toń nad spadem (woda zjada kolory)
// → z powrotem do okonia przy twisterach (badania, kontrast, „policjant”) → pomost: okoń bierze → wędkarz na pomoście (zapowiedź).
import { THREE, add, kam, postaw, wedkarz3d, okon3d, sandacz, szczupak, plotka3d, karas3d, atak, uruchom, TEREN, anim, sm, lerp, ujecie, nowaScena, swiatJezioro,
  pomost, LATO, etykieta, babelki, mul, promienie, kregi, wazka, ustawObszar, NOINK, PRZYNETY } from './silnik.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- czasy scen (s) – do makiety ok. 3,2 słowa/s; po lektorze dopasowane do plan.json ----------
const D = [7.3333, 7.1667, 15.9167, 8.6667, 12.5417, 12.6667, 13.125, 10.5, 16.7083, 9.5833, 6.7917];   /* dopasowane do lektora (narzedzia/lektor_kolory.py → audio/kolory/plan.json) */
const S0 = [0]; for (const d of D) S0.push(S0[S0.length - 1] + d);
const T = (n, t) => S0[n - 1] + t;

// ---------- świat (ten sam co w odc. 1–2, słoneczne lato) ----------
const PM = [-20, 11.4], PMY = .65;   // pomost: oś x, koniec (z), wierzch desek
function JEZIORO() { nowaScena({ ...LATO, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); pomost(PM[0], 21.5, PM[1]); }
let M = null;
function miejsca() {
  if (M) return M;
  const a = .3, P = d => [Math.cos(a) * 32 * d, Math.sin(a) * 24 * d];
  const BU = P(.2), yBu = TEREN(...BU), k = -yBu / 20;
  let d = .2; while (d < .9 && TEREN(...P(d)) < -13.5 * k) d += .002;
  const B = P(d);                                                   // toń nad spadem (sc. 5)
  let d2 = .2; while (d2 < .9 && TEREN(...P(d2)) < -15 * k) d2 += .002;
  const SH = P(d2 - .015);                                          // sandacz przy dnie
  const WE = [-15.6, 4.6];                                          // rośliny na płytkiej półce (szczupak)
  return (M = { B, SH, ySH: TEREN(...SH), WE, yWE: TEREN(...WE) });
}
// oko okonia-bohatera (głowa w stronę +x; przesunięcie od środka ryby) i przynęta „policjant” (sc. 9)
const OKO = [.135, .028, -.02];
const POL = () => { const q = Q(); return [q[0] + .02, q[1] + .04, q[2] - .42]; };
// sc. 6: dwie kolumny przynęt na żyłce nad spadem – czysta woda (lewa) i brudna, mętna (prawa); rzędy na 1, 3, 6 i 10 m
// (skala głębokości ściśnięta). Kolor każdej gumy = kolor prawdziwy zmieszany z barwą wody wg exp(−k·głębokość):
// k dla czystej wody z absorpcji wody (Pope i Fry 1997: czerwień ok. 0,35/m … niebieski ok. 0,02/m), dla brudnej poglądowo
// Kolor liczony względem rzędu 1 m (tuż pod powierzchnią guma ma pełny kolor), żeby różnica była czytelna.
// (zawiesina i substancje humusowe pochłaniają głównie niebieski; Jokela-Määttä i in. 2019: najdalej dociera ok. 630 nm).
const GLEB = [1, 3, 6, 10];
const KOLORY = [['czer', '#e0263b'], ['pom', '#ff8a1a'], ['zolty', '#ffd400'], ['ziel', '#2fb35a'], ['nieb', '#2f6fd0']];
const KW = { czysta: { tlo: '#2d5f6e', k: { czer: .35, pom: .2, zolty: .08, ziel: .05, nieb: .025 } },
             brudna: { tlo: '#4a3f22', k: { czer: .42, pom: .48, zolty: .8, ziel: 1.2, nieb: 2.2 } } };
const KOLUMNY = () => { const { B } = miejsca(), yB = TEREN(B[0], B[1]), sk = Math.min(.068, (-yB - 1.9) / 10);
  return { x0: B[0], z0: B[1], sk, y: d => -1.5 - d * sk }; };   // od −1,5: w kadrze tylko toń, bez brzegu nad taflą
const NAD = p => [p[0], Math.max(p[1], TEREN(p[0], p[2]) + .45), p[2]];   // kamera nigdy pod dnem
// miejsce przed pomostem z głębszą wodą – tu kończył się odc. 2 (okoń i trzy twistery)
const Q = () => { const x = PM[0] + .3, z = PM[1] - 4.2, yb = TEREN(x, z); return [x, Math.min(-.55, yb + .55), z]; };

// ---------- tory bohaterów (czas rzeczywisty, płynnie) ----------
const OK = g => { const [qx, qy, qz] = Q(); return [qx - .26 + .05 * Math.sin(g * .21), qy - .05 + .02 * Math.sin(g * 1.3), qz + .03 * Math.sin(g * .17)]; };
const PL = g => { const [qx, qy, qz] = Q(), u = g - T(4, 0) + 5.9; return [qx + 1.9 - .085 * u, qy - .12 + .03 * Math.sin(g * .7), qz + .55 + .05 * Math.sin(g * .4)]; };   // środek ławicy płoci (płynie w lewo)
const SZCZ = g => { const { WE, yWE } = miejsca(), u = g - T(5, 0); return [WE[0] - .35 + .04 * u, yWE + .55 + .02 * Math.sin(g * .9), WE[1] + .2]; };
const SA = g => { const { SH, ySH } = miejsca(), u = g - T(5, 0); return [SH[0] + 1.75 - .05 * u, ySH + .36 + .02 * Math.sin(g * .8 + 1), SH[1] + .75]; };

// ---------- kamera ----------
let KL = null;
function klucze() {
  const { B, SH } = miejsca(), [bx, bz] = B, [px, pz] = PM, q = Q();
  const QQ = (o, c = [0, 0, 0]) => [[q[0] + o[0], q[1] + o[1], q[2] + o[2]], [q[0] + c[0], q[1] + c[1], q[2] + c[2]]];
  const ze = (f, g, o, c) => { const p = f(g); return [NAD([p[0] + o[0], p[1] + o[1], p[2] + o[2]]), [p[0] + c[0], p[1] + c[1], p[2] + c[2]]]; };
  const oko = (g, dz, dy = -.15 * dz) =>   /* oko zawsze ok. 1/3 wysokości kadru, nad kartą przekroju */ { const p = OK(g); return [[p[0] + OKO[0], p[1] + OKO[1] + .01, p[2] + OKO[2] - dz], [p[0] + OKO[0], p[1] + OKO[1] + dy, p[2] + OKO[2]]]; };
  const pol = POL(), kol = KOLUMNY();
  return [
    [0, ...QQ([-.12, .15, -1.75], [-.12, -.3, 0])],                                   // 1: okoń przy twisterach (koniec odc. 2)
    [T(1, D[0]), ...QQ([-.04, .16, -1.65], [-.12, -.3, 0])],
    [T(2, D[1]), ...QQ([-.1, .1, -1.25], [-.15, -.2, 0])],                            // 2: bliżej okonia
    [T(3, 1.8), ...oko(T(3, 1.8), .46)],                                              // 3: zbliżenie na oko okonia → budowa oka
    ...[3.8, 5.8, 7.8, 9.8, 11.8, 13.8].map(t => [T(3, t), ...oko(T(3, t), .46 - .12 * (t - 1.8) / 15)]),   // kamera śledzi oko co 2 s (okoń dryfuje)
    [T(3, D[2]), ...oko(T(3, D[2]), .34)],
    [T(4, 1.4), ...ze(PL, T(4, 1.4), [.1, .12, -1.25], [0, -.05, 0])],                // 4: płocie i karaś z bliska
    [T(4, D[3]), ...ze(PL, T(4, D[3]), [.05, .1, -1.15], [0, -.05, 0])],
    [T(5, 1.6), ...ze(SZCZ, T(5, 1.6), [.35, .5, 1.75], [0, -.3, 0]), [-12, 2.4, 8]],  // 5: przelot do roślin – szczupak
    [T(5, 5.6), ...ze(SZCZ, T(5, 5.6), [.3, .5, 1.7], [0, -.3, 0])],
    [T(5, 8.0), ...ze(SA, T(5, 8.0), [.1, .32, 1.5], [0, .08, -.2]), [-4, 1.5, 6]],    //   w głąb – sandacz przy dnie
    [T(5, D[4]), ...ze(SA, T(5, D[4]), [.1, .32, 1.45], [0, .08, -.2])],
    ...[[1.4, -.7], [6.2, -.7], [7.4, .7], [D[5], .7]].map(([t, dx]) => { const x = kol.x0 + dx - .06, yc = (kol.y(1) + kol.y(10)) / 2 - .06;   // 6: czysta kolumna → przelot do brązowej
      return [T(6, t), [x, yc + .02, kol.z0 - 2.0], [x, yc, kol.z0]]; }),   /* patrzymy od brzegu w głąb jeziora – w tle tylko toń */
    [T(7, 1.8), ...QQ([-.1, .15, -1.8], [-.12, -.3, 0]), [-6, 1.2, 9]],               // 7: z powrotem do okonia przy twisterach
    [T(7, D[6]), ...QQ([0, .18, -1.7], [-.12, -.3, 0])],
    [T(8, 1.2), ...QQ([.45, .1, -2.0], [-.12, -.25, 0])],                             // 8: kontrast – ten sam okoń z boku
    [T(8, D[7]), ...QQ([.38, .12, -1.9], [-.12, -.25, 0])],
    [T(9, 1.4), [pol[0] - .05, pol[1] + .06, pol[2] - .62], [pol[0] - .12, pol[1] - .1, pol[2] + .3]],   // 9: „policjant” przed okoniem
    [T(9, D[8]), [pol[0] - .1, pol[1] + .07, pol[2] - .7], [pol[0] - .14, pol[1] - .1, pol[2] + .3]],
    [T(10, 1.8), [px + .9, .03, pz - 6.6], [px + .1, .95, pz - 1]],                   // 10: pół na pół przy pomoście – okoń bierze
    [T(10, D[9]), [px + .8, .03, pz - 6.3], [px + .1, .95, pz - 1]],
    [T(11, 1.4), [px + 4.6, 1.3, pz - 6.2], [px + 1.6, 1.15, pz + .4]],               // 11: wędkarz na pomoście – zapowiedź
    [T(11, D[10]), [px + 4.4, 1.3, pz - 6.0], [px + 1.6, 1.15, pz + .4]],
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

// ---------- jedno ujęcie: cały świat i wszystkie postacie w każdej scenie ----------
function UJECIE(n) {
  JEZIORO(); ujecie(S0[n - 1]);
  const m = miejsca(), { B, SH, ySH } = m, [px, pz] = PM, q = Q();
  KL = klucze(); const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM });
  const ob = [[q[0], q[2]], [q[0], q[2]], [q[0], q[2]], [q[0] + 1, q[2]], m.WE, B, [q[0], q[2]], [q[0], q[2]], [q[0], q[2]], [px, pz - 1], [px, pz - 1]][n - 1];
  ustawObszar(...ob); babelki(); mul(); promienie(6, .3); kregi();

  // okoń-bohater przy trzech kolorowych twisterach (koniec odc. 2); twistery wiszą na cienkich żyłkach od oczka do tafli
  const oK = postaw(okon3d(.24, { mina: n === 1 ? 'zdziwiony' : 'spokojny' }), ...OK(S0[n - 1])); oK.userData.ruch = g => { const p = OK(g); return { x: p[0], y: p[1], z: p[2], patrzNa: [q[0] + 2, q[2]] }; };
  // twister na cienkiej żyłce: żyłka zaczyna się w oczku (nos) i biegnie pionowo do tafli
  const wisi = (kolor, glowka, x, y, z, i, dl = .11) => {
    const tw = PRZYNETY.twister({ dl, kolor, glowka }); add(tw, x, y, z); tw.rotation.y = Math.PI;
    const zg = new THREE.BufferGeometry().setFromPoints([V3(), V3()]), zy = new THREE.Line(zg, new THREE.LineBasicMaterial({ color: '#2a2a2a', transparent: true, opacity: .8 })); zy.layers.set(NOINK); zy.frustumCulled = false; add(zy, 0, 0, 0);
    const nos = tw.userData.przyneta.nos, w = V3();
    anim.push(t => { const d = .015 * Math.sin(t * 1.5 + i * 2); tw.position.y = y + d; tw.rotation.z = .15 * Math.sin(t * 1.1 + i); tw.updateMatrixWorld(true);
      tw.localToWorld(w.copy(nos)); const pz2 = zg.attributes.position; pz2.setXYZ(0, w.x, w.y, w.z); pz2.setXYZ(1, w.x, 0, w.z); pz2.needsUpdate = true; }); };
  if (n <= 8 && n !== 3) [['#c8e03c', '#e2452a'], ['#ff5ab4', '#f4efe2'], ['#2f6fd0', '#ffd400']].forEach(([kolor, glowka], i) => wisi(kolor, glowka, q[0] + .1 + i * .07, q[1] + .14 - i * .12, q[2] - .1 + i * .08, i));
  if (n === 9) wisi('#2f6fd0', '#e0263b', ...POL(), 4, .13);   // „policjant”: niebieska guma, czerwona główka

  // sc. 6: kolumny kolorowych gum na żyłce (widoczne też w przelotach 5→6→7)
  if (n >= 5 && n <= 7) { const K = KOLUMNY(), mat = new THREE.MeshBasicMaterial({ color: '#2a2a2a' });
    for (const [woda, dx] of [['czysta', -.7], ['brudna', .7]]) {
      const x = K.x0 + dx, z = K.z0, { tlo, k } = KW[woda];
      const lina = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, -K.y(10) + .2, 6), mat); add(lina, x, K.y(10) / 2 - .1, z);
      GLEB.forEach(d => { const y = K.y(d);
        const pr = new THREE.Mesh(new THREE.CylinderGeometry(.005, .005, .72, 6), mat); pr.rotation.z = Math.PI / 2; add(pr, x, y + .055, z);
        KOLORY.forEach(([id, hex], i) => { const f = Math.exp(-k[id] * (d - 1)), cc = new THREE.Color(hex).lerp(new THREE.Color(tlo), 1 - f);
          cc.r = Math.min(1, cc.r / .8);   // kompozycja pod wodą ścina czerwień o ok. 22% (col *= .78, .95, 1.02) – oddajemy ją, żeby guma przy powierzchni miała prawdziwy kolor
          const c = '#' + cc.getHexString();
          const tw = PRZYNETY.twister({ dl: .15, kolor: c, glowka: c }); add(tw, x + .28 - i * .14, y, z - .02);
          anim.push(t => { tw.rotation.z = .08 * Math.sin(t * 1.3 + i + d); tw.position.y = y + .006 * Math.sin(t * 1.7 + i); }); });
        if (n === 6) etykieta(`${d} m`, x + .44, y + .03, z, 'z', woda === 'czysta' ? 1.5 : 7.6, woda === 'czysta' ? 6.9 : 99);   /* wejście dopiero, gdy kamera stoi – w przelocie etykiety nie nadążały */ }); } }

  // ławica płoci (sc. 4) i karaś przy dnie
  for (const [dx, dy, dz, f] of [[0, 0, 0, 0], [.32, .1, .12, 1.1], [-.3, -.08, .2, 2.3], [.6, -.05, -.1, .7], [-.55, .12, -.05, 1.8], [.15, -.18, .35, 2.9], [.9, .08, .25, 3.6]]) {
    const r = postaw(plotka3d(.11), ...PL(S0[n - 1])); r.userData.ruch = g => { const p = PL(g); return { x: p[0] + dx + .05 * Math.sin(g * .9 + f), y: p[1] + dy + .03 * Math.sin(g * 1.3 + f), z: p[2] + dz, patrzNa: [p[0] - 3, p[2] + dz] }; }; }
  { const x0 = q[0] + 1.3, z0 = q[2] + .9, y0 = TEREN(x0, z0) + .22, ka = postaw(karas3d(.13), x0, y0, z0);
    ka.userData.ruch = g => { const x = x0 - .03 * (g - T(4, 0) + 5.9); return { x, y: TEREN(x, z0) + .22 + .02 * Math.sin(g), z: z0, patrzNa: [x - 2, z0] }; }; }

  // szczupak w roślinach i sandacz przy dnie (sc. 5)
  const sz = postaw(szczupak(.16, { mina: 'spokojny' }), ...SZCZ(S0[n - 1])); sz.userData.ruch = g => { const p = SZCZ(g); return { x: p[0], y: p[1], z: p[2] }; };
  const sa = postaw(sandacz(.13, { mina: 'spokojny' }), ...SA(S0[n - 1])); sa.userData.ruch = g => { const p = SA(g); return { x: p[0], y: p[1], z: p[2] }; };
  for (const [dx, dz, f] of [[-1.2, -.8, 0], [.8, -1.3, 1.7]]) { const r = postaw(sandacz(.11), SH[0] + dx, ySH + .4, SH[1] + dz); r.userData.ruch = g => ({ x: SH[0] + dx + .6 * Math.sin(g * .1 + f), y: ySH + .4 + .03 * Math.sin(g + f), z: SH[1] + dz }); }

  // pomost: wędkarz (wędka w prawej, lewa na korbce); w sc. 10 okoń bierze na twistera
  { const st = { mina: n === 11 ? 'zdziwiony' : 'zadowolony', korba: true, obrotyKorby: n === 10 ? 1.1 : 0, ulozP: 'gora', ulozL: 'gw', chwytL: .9, chwytP: .95, wzdluzP: true };
    const w = postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + .2, PMY, pz + .45);
    if (n === 10) {
      const t0 = T(10, 0), ts = T(10, 3.0), tor = g => { const u = g - t0; return [px + .1 + .1 * Math.sin(u * .7), -.72 + .16 * Math.max(0, Math.sin(u * 2.4)) ** 2, pz - 4.3 + .5 * u]; };
      const o8 = postaw(okon3d(.22, { mina: 'czujny' }), px + .8, -.85, pz - 2.4);
      atak(w, o8, tor, { ts, typ: 'twister', dl: .07, zasadzka: [px + .8, -.85, pz - 2.4], od: t0 + .3, dojscie: 1.3, potem: g => [px + .12 + .06 * Math.sin(g * 3), -.42, pz - 1.15 + .12 * Math.sin(g * 1.4)], walkaDo: 3.5 });
      anim.push(g => { const k = sm((g - ts) / .5); st.chwytWedki = [-.04, .57, .16]; st.kierWedki = [lerp(-.1, -.15, k), lerp(.1, .7, k), lerp(1, .7, k)]; });
    } }
  if (n >= 10) wazka(px + 1.5, 1.3, pz - 2.5);
  return {};
}

// ---------- napisy (bez emoji: własne ikony SVG z atlas3d/ikony) ----------
const zr = t => `<div class="zrodlo3d" data-od=".3">Źródło: ${t}</div>`;
const I = n => `<img src="/atlas3d/ikony/${n}.svg">`;
const R = (ik, t, s, od) => `<div data-od="${od}">${I(ik)}<div>${t}${s ? `<small>${s}</small>` : ''}</div></div>`;
const IKO = (i, t, s, od) => `<div data-od="${od}"><img src="/atlas3d/ikony/${i}.svg"><div>${t}<small>${s}</small></div></div>`;
const KOL = { uv: '#8a4dff', nieb: '#2f6fd0', ziel: '#2fb35a', czer: '#e0263b', pom: '#ff8a1a' };
const kropki = ks => `<span class="k">${ks.map(k => `<b style="background:${KOL[k]}">${k === 'uv' ? 'UV' : ''}</b>`).join('')}</span>`;
// słupki: jak daleko w głąb dociera kolor (długość = zasięg; wartości poglądowe, kolejność ze źródeł)
const WODA = (top, od) => { const sl = (id, k, h, o) => `<div id="${id}" data-h="${h}" data-o="${o}" style="background:${KOL[k]}"></div>`;
  return `<div class="woda2" style="top:${top}px" data-od="${od}">
    <div style="background:#3f88b8"><div class="n">Czysta</div><div class="sl">${sl('w1', 'czer', 25, 2.4)}${sl('w2', 'pom', 45, 2.6)}${sl('w3', 'ziel', 80, 2.8)}${sl('w4', 'nieb', 100, 3.0)}</div><small>czerwień znika pierwsza</small></div>
    <div style="background:#7a5a32"><div class="n">Brązowa</div><div class="sl">${sl('w5', 'czer', 100, 6.6)}${sl('w6', 'pom', 90, 6.8)}${sl('w7', 'ziel', 55, 7.0)}${sl('w8', 'nieb', 25, 7.4)}</div><small>niebieski ginie pierwszy</small></div></div>`; };
// przekrój oka ryby: rogówka (prawie nie łamie światła pod wodą), kulista soczewka przesuwana mięśniem, stała źrenica, siatkówka z pręcikami i czopkami
const OKO_SVG = top => `<div class="przekroj" style="top:${top}px" data-od="1.4"><svg viewBox="0 0 760 520" font-family="Anton" font-size="30" stroke-linecap="round" stroke-linejoin="round">
  <g data-od="2.0"><path d="M150 108 Q96 260 150 412" fill="#cfe9f7" stroke="#241726" stroke-width="7"/></g>
  <circle cx="330" cy="260" r="190" fill="#f4efe2" stroke="#241726" stroke-width="8"/>
  <path d="M400 83 A190 190 0 0 1 400 437" fill="none" stroke="#e46a7e" stroke-width="22"/>
  <g stroke="#ffd400" stroke-width="5" opacity=".9" data-od="4.6"><path d="M30 200 L215 232 L505 268"/><path d="M30 320 L215 288 L505 252"/></g>
  <path d="M152 150 L196 160 M152 370 L196 360" stroke="#241726" stroke-width="16"/>
  <g id="soczewka"><circle cx="215" cy="260" r="62" fill="#ffd98a" stroke="#241726" stroke-width="7"/><circle cx="196" cy="240" r="16" fill="#fff6d8"/>
    <path d="M232 318 Q290 400 380 418" fill="none" stroke="#c0563a" stroke-width="12" data-od="7.6"/></g>
  <g data-od="12.75"><circle cx="640" cy="130" r="98" fill="#fff" stroke="#241726" stroke-width="7"/><path d="M510 200 L560 196" stroke="#241726" stroke-width="5"/>
    <g data-od="13.55" fill="#9aa3ad" stroke="#241726" stroke-width="4"><rect x="582" y="70" width="14" height="110" rx="7"/><rect x="606" y="70" width="14" height="110" rx="7"/><rect x="682" y="70" width="14" height="110" rx="7"/></g>
    <g data-od="14.8" stroke="#241726" stroke-width="4"><path d="M630 180 L644 92 L658 180 Z" fill="#2fb35a"/><path d="M660 180 L668 112 L676 180 Z" fill="#e0263b"/><path d="M700 180 L708 112 L716 180 Z" fill="#2f6fd0"/></g></g>
  <g fill="#241726" stroke="#fff" stroke-width="8" paint-order="stroke">
    <text x="18" y="80" data-od="2.1">ROGÓWKA</text><text x="160" y="490" data-od="4.8">KULISTA SOCZEWKA</text>
    <text x="400" y="470" data-od="7.6" fill="#c0563a">MIĘSIEŃ</text><text x="250" y="60" data-od="10.2">ŹRENICA STAŁA</text>
    <text x="430" y="300" data-od="12.75" fill="#b3192b">SIATKÓWKA</text>
    <text x="560" y="262" font-size="24" data-od="13.55">PRĘCIKI – PÓŁMROK</text><text x="560" y="292" font-size="24" data-od="14.8">CZOPKI – KOLORY</text></g></svg></div>`;
// „policjant”: niebieski i czerwony na przeciwnych końcach tęczy; w czystej wodzie w głębi czerwień ciemnieje, niebieski zostaje
const TECZA = (top, od) => `<div class="karta" style="top:${top}px;padding:16px 24px" data-od="${od}"><div style="height:34px;border-radius:17px;border:4px solid #241726;background:linear-gradient(90deg,#e0263b,#ff8a1a,#ffd400,#2fb35a,#2f6fd0,#6b3fd1)"></div>
  <div style="display:flex;justify-content:space-between;font:400 34px Anton;text-transform:uppercase;margin-top:8px"><span style="color:#e0263b">czerwony</span><span style="font:700 24px Inter;text-transform:none;align-self:center">przeciwne końce tęczy</span><span style="color:#2f6fd0">niebieski</span></div></div>`;
const LURE = (glowa, cialo) => `<svg viewBox="0 0 220 70" width="220" height="70"><path d="M60 14 H170 Q205 18 212 6 Q214 40 190 50 Q180 56 170 56 H60 Z" fill="${cialo}" stroke="#241726" stroke-width="6"/><circle cx="42" cy="35" r="28" fill="${glowa}" stroke="#241726" stroke-width="6"/></svg>`;
const POLICJANT = (top, od) => `<div class="kafle" style="top:${top}px;left:54px;right:230px" data-od="${od}">
  <div style="background:#5aa9d6" data-od="${od}">Płytko${LURE('#e0263b', '#2f6fd0')}<small>oba kolory</small></div>
  <div style="background:#1f4f78" data-od="${od + 1.6}">W głębi${LURE('#3a1a20', '#2f6fd0')}<small>czerwień ciemnieje</small></div></div>`;
const KAFEL = (t, tlo, kol, s, od) => `<div style="background:${tlo}" data-od="${od}">${t}<i style="background:${kol}"></i><small>${s}</small></div>`;

const SC = {
  1: () => { UJECIE(1); return `<h1 style="top:250px" data-od=".3">Płoć widzi kolory,<br><span>których ty nie</span></h1>
      <div class="karta" style="top:1180px" data-od="2.75">A szczupak – mniej niż ty</div>
      <div class="chip" style="top:1330px" data-od="5.9">${I('przyneta')}40 kolorów gum?</div>`; },
  2: () => { UJECIE(2); return `<h1 style="top:250px" data-od=".3">Widzą kolory –<br><span>każda inaczej</span></h1>
      <div class="karta" style="top:1250px" data-od="3.1">Sam kolor przynęty zmieniał niewiele<small>w badaniach połowów</small></div>${zr('Jokela-Määttä i in. 2019, J. Fish Biol. · Moraga i in. 2015, Fish. Res. · CJFAS 2026')}`; },
  3: () => { UJECIE(3); anim.push(g => { const e = document.getElementById('soczewka'); if (e) e.setAttribute('transform', `translate(${(-26 * Math.sin(Math.PI * sm((g - T(3, 7.0)) / 2.6))).toFixed(1)} 0)`); });
    return `<h1 style="top:250px" data-od=".3">Zajrzyjmy<br><span>rybie w oko</span></h1>${OKO_SVG(880)}${zr('Vision in fish, Wikipedia (soczewka, mięsień retractor lentis, źrenica, pręciki i czopki)')}`; },
  4: () => { UJECIE(4); return `<div class="czopki" style="top:250px" data-od=".3"><div class="tyt">Czopki w oku</div>
      <div class="w" data-od="2.85">${I('oko').replace('<img', '<img style="width:58px;height:58px"')}Człowiek${kropki(['nieb', 'ziel', 'czer'])}</div>
      <div class="w" data-od="4.15">Płoć${kropki(['uv', 'nieb', 'ziel', 'czer'])}</div><small data-od="6.5">karaś złocisty też widzi ultrafiolet</small></div>${zr('Douglas 1986, J. Comp. Physiol. A (płoć) · Neumeyer 1985, 1992 (karaś złocisty)')}`; },
  5: () => { UJECIE(5); return `<div class="czopki" style="top:250px" data-od=".3"><div class="w" style="border:0" data-od="1.15">Okoń · szczupak · sandacz${kropki(['ziel', 'czer'])}</div><small data-od="3.5">tylko 2 rodzaje czopków: zieleń i czerwień</small></div>
      <div class="karta" style="top:1200px" data-od="8.05">Sandacz: lusterko w oku<small data-od="9.85">w półmroku min. 2× lepiej niż szczupak</small></div>${zr('Jokela-Määttä i in. 2019, J. Fish Biol. 95: 200–213 (jeziora fińskie) · Cameron 1982, Vision Res.')}`; },
  6: () => { UJECIE(6);
    return `<div class="brudna" data-od="7.2"></div><h1 style="top:250px" data-od="3.6">Woda<br><span>zjada kolory</span></h1><div class="uwaga" style="top:1300px" data-od="5.35" data-do="7.0">Czysta: czerwień znika pierwsza</div><div class="uwaga" style="top:1300px;border-left-color:#a0662a;background:#3a2414" data-od="7.3">Brudna: niebieski ginie pierwszy</div>${zr('absorpcja światła w wodzie: Pope i Fry 1997 (poglądowo) · Jokela-Määttä i in. 2019 (woda brudna, humusowa: najdalej ok. 630 nm) · Nieman i in. 2020 (mętna woda)')}`; },
  7: () => { UJECIE(7); return `<div class="chip" data-od="1.5">BADANIA NA ŁOWISKACH</div>
      <div class="lista" style="top:880px" data-od="2.35">${R('przyneta', 'Okoń · 331 ryb', 'fluo i zwykłe gumy łowiły tak samo', 2.35)}${R('miejsce', 'Szczupak · Finlandia', 'kolor bez wpływu, liczył się rodzaj przynęty', 6.35)}${R('oko', 'Bass · Kanada', '6 kolorów gum – tyle samo brań', 10.2)}</div>
      ${zr('CJFAS 83 (2026), doi 10.1139/cjfas-2025-0084 · Fish. Manage. Ecol. 2026, doi 10.1111/fme.70090 · Moraga, Wilson, Cooke 2015, Fish. Res. 172')}`; },
  8: () => { UJECIE(8); return `<h1 style="top:250px" data-od="1.8">Kolor działa<br><span>przez kontrast</span></h1>
      <div class="chip" style="top:560px" data-od="3.4">JEZIORO ERIE · SANDACZ AMERYKAŃSKI</div>
      <div class="kafle" style="top:1010px">${KAFEL('Czysta', '#3f88b8', '#ffffff', 'białe', 4.4)}${KAFEL('Muł', '#8a6a3e', '#ffd400', 'żółte', 7.1)}${KAFEL('Glony', '#5f8a2e', '#151515', 'czarne', 8.9)}</div>
      ${zr('Nieman, Bruskotter, Braig, Gray 2020, J. Great Lakes Res. 46: 589–596')}`; },
  9: () => { UJECIE(9); return `<h1 style="top:250px" data-od="3.0">„Policjant”<br><span>niebiesko-czerwony</span></h1>
      ${TECZA(1000, 5.45)}${POLICJANT(1170, 9.4)}<div class="uwaga" style="top:1400px;font-size:30px" data-od="13.3">nikt go osobno nie badał – ale to kontrast</div>${zr('absorpcja światła w wodzie (Wikipedia) · Jokela-Määttä i in. 2019 · nazwa „policjant” – mowa wędkarzy')}`; },
  10: () => { UJECIE(10); return `<h1 style="top:250px" data-od="1.5">Najpierw<br><span>miejsce</span></h1>
      <div class="ikony rzad3" style="top:1130px">${IKO('miejsce', 'Miejsce', '', 1.95)}${IKO('przyneta', 'Przynęta', 'rodzaj', 2.55)}${IKO('kontrast', 'Kontrast', 'odcina się od tła', 6.8)}</div>${zr('Fish. Manage. Ecol. 2026 · Nieman i in. 2020 · Arlinghaus i in. 2017, Fish. Res.')}`; },
  11: () => { UJECIE(11); return `<h1 style="top:1040px" data-od="1.45">Czy ryby słyszą<br><span>rozmowę?</span></h1>
      <div class="opis" style="top:1290px" data-od="3.3">Następny odcinek · obserwuj<br><span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
uruchom({ sceny: SC, liczba: 11, tytul: 'RYBIA NAUKA <b>#03</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: n => n > 1, dlugosc: n => D[n - 1],
  kadry: [[1, 6.5], [2, 4], [3, 2], [3, 8], [3, 16], [4, 6], [5, 3.5], [5, 11.5], [6, 6], [6, 10], [7, 12], [8, 10.5], [9, 8], [9, 15.5], [10, 7.5], [11, 4.5]] });
