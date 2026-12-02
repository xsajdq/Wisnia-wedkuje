// FILM „Bezpieczny lód” – wersja testowa (scenariusz v2: atlas3d/scenariusze/lod_bezpieczenstwo.md), bez lektora.
// Jedno ciągłe ujęcie w zimowym świecie z rzeką i dopływami (swiat_lod_bezp.js). Kamera CAM(g) – monotoniczny Hermite przez klucze.
// Postacie nie chodzą (brak animacji chodu): przenoszą się tylko wtedy, gdy ani stare, ani nowe miejsce nie jest w kadrze (przenies()).
import { THREE, add, NOINK, kam, postaw, wedkarz3d, snieg, ustawObszar, ustawSufit, babelki, uruchom, POSTACIE, TEREN, przekrojLodu, przekrojGl, anim, sm, lerp, ujecie, wstaw, wskaz, tnijZLodem } from './silnik.js';
import { pierzchnia, kolce, rzutka, miarka, telefonWoreczek, swider, gwizdek } from './rekwizyty.js';
import { ZIMOWE_JEZIORO_B, MIEJSCA_B as M } from './swiat_lod_bezp.js';
import { LOD_G } from './swiat_lod.js';
import { GRUBOSC_B } from './swiat_lod_bezp.js';
const LOD_D = LOD_G - GRUBOSC_B;   // spód lodu (lód 10 cm)

// ---------- czasy scen (s) – pod tekst lektora v4 (scenariusz użytkownika); wszystkie chwile liczone od początku sceny: T(n, t) ----------
const D = [5.6, 7.8, 17.6, 14, 11.9, 10, 11, 17.7, 12.5, 10];   // lektor ×1,10   // lektor przyspieszony ok. ×1,2 (ok. 3,2 słowa/s) – bez wydłużania na siłę
const S0 = [0]; for (const d of D) S0.push(S0[S0.length - 1] + d);
const T = (n, t) => S0[n - 1] + t;
const YW = LOD_G - GRUBOSC_B * .5;   // lustro wody w otworach (połowa grubości lodu)

// ---------- kamera ----------
let KL = null;
const C1 = [-12, 2], C2 = [-2, 8.5], C3 = [21.6, -3.6];   // przekroje: czarny lód, biały (śnieg zamarznięty na wierzchu), szary nasiąknięty przy ujściu
function klucze() {
  const [lx, lz] = M.lowisko, [bx, bz] = M.brzeg, tb = stoj(bx, bz), [px, pz] = M.p6, [dx, dz] = M.druga, [ax, az] = M.wypadek;
  const aWk = Math.atan2(M.brzegW[0] - ax, M.brzegW[1] - az), wF = [Math.sin(aWk), Math.cos(aWk)], wS = [-Math.cos(aWk), Math.sin(aWk)];
  const [mx, mz] = M.most, a6 = Math.atan2(-25.6 - px, -11.4 - pz), f6 = [Math.sin(a6), Math.cos(a6)], r6 = [-Math.cos(a6), Math.sin(a6)];
  return [
    [0, [lx - .72, .085, lz + .06], [lx, -.015, lz + .02]],   // tuż nad lodem (nie w jego grubości) – przekrój może się zamknąć bez wejścia kamery w lód   // dalej od przekroju – mniej zniekształceń perspektywy (taśma i ścianka lodu w tej samej skali)                         // 1: mocne zbliżenie – miarka w przerębli, kreska 10 cm
    [4.4, [lx - .76, .09, lz + .07], [lx, -.015, lz + .02]],
    [T(2, .7), [lx - .75, .5, lz + .35], [lx + .4, .2, lz]],                // najpierw w górę nad lód (przekrój jeszcze otwarty), dopiero potem odjazd
    [T(2, 1.9), [lx - 2.6, 1.3, lz + 2.2], [bx + 2, tb + .6, bz]],          // 2: odjazd – dwaj wędkarze na brzegu
    [T(2, 4.1), [bx + 7.6, tb + 2.7, bz + 2.5], [bx, tb + .2, bz + .6]],   // postacie wyżej w kadrze – stopy nad kartami
    [T(2, 7.3), [bx + 7.2, tb + 2.6, bz + 2.2], [bx, tb + .2, bz + .6]],
    [T(3, .3), [C1[0] - 4, 1.6, C1[1] + .6], [C1[0] + 8, .2, C1[1]]],         // przelot nad lodem, nie tuż przy śniegu
    [T(3, 1.3), [C1[0] - .95, .12, C1[1] + .1], [C1[0], -.03, C1[1]]],     // 3a: czarny lód
    [T(3, 3.8), [C1[0] - .9, .1, C1[1] + .05], [C1[0], -.03, C1[1]]],
    [T(3, 4.35), [(C1[0] + C2[0]) / 2 - .6, .7, (C1[1] + C2[1]) / 2 + .2], [C2[0], -.03, C2[1]]],
    [T(3, 4.9), [C2[0] - .95, .12, C2[1] + .1], [C2[0], -.03, C2[1]]],     // 3b: biały
    [T(3, 13.0), [C2[0] - .9, .1, C2[1] + .05], [C2[0], -.03, C2[1]]],
    [T(3, 13.7), [(C2[0] + C3[0]) / 2 - .8, 1.6, (C2[1] + C3[1]) / 2 + .2], [C3[0], -.03, C3[1]]],   // przelot nad lodem, nie tuż przy powierzchni
    [T(3, 14.4), [C3[0] - .95, .12, C3[1] + .1], [C3[0], -.03, C3[1]]],    // 3c: szary
    [T(3, 17.3), [C3[0] - .9, .14, C3[1] + .05], [C3[0], -.03, C3[1]]],
    [T(4, 2.0), [34, 7, -2], [45, 0, -15]],                                  // 4: rzeka – pauza
    [T(4, 4.2), [33.3, 6.7, -1.3], [45, 0, -15]],
    [T(4, 5.6), [19, 6, 4], [27, 0, -2]],                                    // ujście
    [T(4, 7.0), [18.5, 5.8, 4.5], [27, 0, -2]],
    [T(4, 7.8), [1.5, 7.5, -12], [10, 0, -25]],                              // dopływ i kładka nad nim (mosty)
    [T(4, 10.6), [1, 7.3, -11.5], [10, 0, -25]],
    [T(4, 11.3), [-13, 5, 9], [-20, .3, 16.5]],                              // pomost
    [T(4, 12.3), [-13.5, 4.8, 9.5], [-20, .3, 16.5]],
    [T(4, 12.8), [-21.5, 4, 1.5], [-28, .3, -1]],                            // trzciny
    [T(4, 14.0), [-21.9, 3.9, 1.9], [-28, .3, -1]],
    [T(5, 2.0), [bx + 7.6, tb + 2.6, bz + 2.7], [bx, tb + .25, bz + .5]],   // postacie wyżej w kadrze – stopy nad kartami    // 5: sprzęt na brzegu
    [T(5, 7.6), [bx + 7.2, tb + 2.5, bz + 1.3], [bx, tb + .25, bz + .3]],
    [T(5, 10.9), [px + 1.4, 2.1, pz - 5.2], [px - 1.6, .7, pz + .6]],        // 6: idzie z pierzchnią (od południa)
    [T(6, .2), [px - f6[0] * 2.6 + r6[0] * 2.8, 2.9, pz - f6[1] * 2.6 + r6[1] * 2.8], [px + f6[0] * .5, .5, pz + f6[1] * .5]],   // łukiem z boku za plecy (nie przy głowie wędkarza)
    [T(6, 1.4), [px - f6[0] * 1.6 + r6[0] * 1.5, 2.7, pz - f6[1] * 1.6 + r6[1] * 1.5], [px + f6[0] * .9 + r6[0] * .2, .1, pz + f6[1] * .9 + r6[1] * .2]],   // POV zza ramienia: uderzenia przed sobą
    [T(6, 6.2), [px - f6[0] * 1.5 + r6[0] * 1.5, 2.65, pz - f6[1] * 1.5 + r6[1] * 1.5], [px + f6[0] * .9 + r6[0] * .2, .1, pz + f6[1] * .9 + r6[1] * .2]],
    [T(6, 7.6), [px + 1.6, 1.9, pz - 4.6], [px + .2, .55, pz - .3]],        // z boku: zawraca po śladach
    [T(6, 9.9), [px + 1.3, 1.9, pz - 4.8], [px + .1, .55, pz]],
    [T(7, 1.8), [dx - 3.8, 1.9, dz + 2.5], [dx + .4, .75, dz]],             // 7: kolega wierci (od zachodu)
    [T(7, 6.0), [dx - 3.0, 1.6, dz + 2.0], [dx + .3, .6, dz]],             // bliżej: wiercenie i pomiar
    [T(7, 8.2), [dx - 2.7, 1.45, dz + 1.7], [dx + .25, .45, dz]],
    [T(7, 9.0), [dx - 1.3, .6, dz - 1.5], [dx, 0, dz]],                    // dojazd do przekroju od południowego zachodu (nie przez nogi kolegi)
    [T(7, 9.7), [dx - .06, .085, dz - .72], [dx, -.015, dz]],                 // przekrój od południa: miarka w otworze
    [T(7, 10.9), [dx - .08, .09, dz - .76], [dx, -.015, dz]],
    [T(8, .5), [dx - .9, 3.6, dz - 2.6], [dx, .3, dz]],                      // odjazd do tyłu i wysoko w górę – nad kolegą i świdrem, nie obok nich
    [T(8, 2.5), [ax + 2.4, 1.5, az - 2.6], [ax - .6, .1, az]],              // 8: wpadłeś
    [T(8, 17.3), [ax + 2.6, 2.2, az - 3.6], [ax + wF[0] * 1.4 + wS[0] * 1.1, .1, az + wF[1] * 1.4 + wS[1] * 1.1]],
    [T(9, 2.2), [ax + 9, 6.5, az - 13], [ax + 1.5, 0, az - 3.5]],           // 9: kolega dzwoni, kładzie się i czołga z liną
    [T(9, 12.2), [ax + 8.4, 6.3, az - 12.4], [ax + 1, 0, az - 3]],
    [T(10, 10), [ax + 10, 22, az - 18], [ax - 3, 0, az + 1]],             // 10: odjazd w górę
  ];
}
const herm = (K, g, j) => {
  let i = 0; while (i < K.length - 2 && g > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], h = b[0] - a[0], u = Math.max(0, Math.min(1, (g - a[0]) / h));
  const nach = (p, q, k) => (q[j][k] - p[j][k]) / (q[0] - p[0]);
  const styczna = (m, k) => { if (m <= 0 || m >= K.length - 1) return 0; const d0 = nach(K[m - 1], K[m], k), d1 = nach(K[m], K[m + 1], k); return d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1); };
  const u2 = u * u, u3 = u2 * u;
  return a[j].map((v, k) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * styczna(i, k) + (-2 * u3 + 3 * u2) * b[j][k] + (u3 - u2) * h * styczna(i + 1, k));
};
const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 54];

// czy punkt jest w kadrze kamery w chwili g (do przenoszenia postaci poza kadrem)
const kamTest = new THREE.PerspectiveCamera(54, 1080 / 1920, .1, 600);
const wKadrze = (g, pkt) => { const [p, l] = CAM(g); kamTest.position.set(...p); kamTest.lookAt(...l); kamTest.updateMatrixWorld(true);
  return pkt.some(([x, y, z]) => { const v = new THREE.Vector3(x, y, z).project(kamTest); return v.z < 1 && Math.abs(v.x) < 1.15 && Math.abs(v.y) < 1.15; }); };
const ciala = ([x, y, z]) => [[x, y, z], [x, y + 1, z], [x, y + 1.9, z], [x + .6, y + .3, z], [x - .6, y + .3, z], [x, y + .3, z + .6], [x, y + .3, z - .6]];
// pierwsza chwila >= T, gdy ani stare, ani nowe miejsce nie są w kadrze
const przenies = (T, stare, nowe) => { for (let g = T; g < T + 4; g += 1 / 24) if (!wKadrze(g, [...ciala(stare), ...ciala(nowe)])) return g; console.warn('przeniesienie w kadrze', T); return T; };

// ---------- przekroje lodu ----------
const KIER = -Math.PI / 2;
let CIECIA = [];
const ciecie = g => { for (const [[x, z], a, b, c, d, typ = 'czarny', k = KIER] of CIECIA) if (g >= a && g <= d) {
  return { x, z, kier: k, typ, gl: przekrojGl(g, a, b, c, d) }; } return null; };

const fwd = a => [Math.sin(a), Math.cos(a)], prawo = a => [-Math.cos(a), Math.sin(a)];
const katDo = ([x0, z0], [x1, z1]) => Math.atan2(x1 - x0, z1 - z0);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
// wysokość stóp: na wierzchu śniegu (lód ze śniegiem jest wyżej niż teren przy samym brzegu; siatka terenu bywa wyżej niż TEREN między wierzchołkami)
const stoj = (x, z) => Math.max(LOD_G + .014, TEREN(x, z) + .035);

function UJECIE(n) {
  ZIMOWE_JEZIORO_B(); ujecie(S0[n - 1]);
  KL = klucze();
  const [lx, lz] = M.lowisko, [bx, bz] = M.brzeg, tb = stoj(bx, bz), tb2 = stoj(bx, bz + 1.3), [dx, dz] = M.druga, [ax, az] = M.wypadek;
  CIECIA = [[M.lowisko, -1, 0, 4.5, 5.4], [C1, T(3, 1.1), T(3, 1.5), T(3, 3.8), T(3, 4.3)], [C2, T(3, 4.9), T(3, 5.3), T(3, 13.0), T(3, 13.5), 'bialy'], [C3, T(3, 14.4), T(3, 14.8), T(3, 17.3), T(3, 17.9), 'szary'], [M.druga, T(7, 9.7), T(7, 10.0), T(7, 10.4), T(7, 10.9), 'czarny', Math.PI]];
  const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 54, sciezka: CAM });
  anim.push(g => przekrojLodu(ciecie(g)));
  ustawSufit(LOD_D); ustawObszar(lx, lz); babelki(20, LOD_D); ustawObszar(bx + 6, bz); snieg();

  // miarka w przerębli (hook): hak pod spodem lodu, kreska 10 cm
  const naWierzch = o => { o.traverse(m => { if (m.isMesh) m.layers.set(POSTACIE); }); return o; };   // miarka zasłania linie tuszu świata (łuki przerębli za nią nie przechodzą przez taśmę)
  wstaw(naWierzch(miarka({ hak: 'bok' })), lx + .004, lz + .052, { y: LOD_D - .005, rot: -Math.PI / 2, cienie: false });   // przy prawej ściance (z kamery w przekroju), hak pod spodem lodu – zero miarki na spodzie lodu

  // ---- postacie: wędkarz i kolega – chodzą (st.chod/st.krok), nie znikają; w wodzie wędkarz pojawia się, gdy żadne z miejsc nie jest w kadrze ----
  const st = { mina: 'skupiony', bezWedki: true, chwytL: .35, chwytP: .35 }, st2 = { mina: 'spokojny', bezWedki: true };
  const w = postaw(wedkarz3d(1.9, { zima: true, kierunek: 0, st }), bx, tb, bz), w2 = postaw(wedkarz3d(1.9, { zima: true, kierunek: 0, st: st2 }), bx, tb2, bz + 1.3);
  const wn = w.userData.wnetrze; wn.rotation.order = w2.userData.wnetrze.rotation.order = 'XYZ';
  const aB = Math.PI / 2, [p6x, p6z] = M.p6, a6 = katDo(M.p6, [-25.6, -11.4]), aW = katDo(M.wypadek, M.brzegW);
  const P6b = [p6x - Math.sin(a6) * 2.4, p6z - Math.cos(a6) * 2.4], STAN = [dx + .55, dz], aS = -Math.PI / 2;   // kolega wierci od wschodu, twarzą na zachód
  const [fx, fz] = fwd(aW), [sx, sz] = prawo(aW), tS8 = S0[7], tS9 = S0[8];
  const tWoda = przenies(T(7, 3.0), [P6b[0], LOD_G, P6b[1]], [ax, YW, az]);
  const PS = [ax + 4, az - 6.6], PE = [ax - .2, az - 4.4], k2 = katDo(PS, PE), tP2 = przenies(T(8, .3), [STAN[0], LOD_G, STAN[1]], [PS[0], LOD_G, PS[1]]);
  const T_IDZ = [[T(5, 7.4), [bx, bz], M.p6, 5.5]], tUd = T(6, 1.0), T_WRACA = [T(6, 8.2), M.p6, P6b, 2.5], T_K = [[T(6, .1), [bx, bz + 1.3], [dx + .3, dz + 1.2], 9.2], [T(6, 9.3), [dx + .3, dz + 1.2], STAN, 1.4]], tWier = T(7, 1.0);
  // chód po odcinku: [t0, [x0,z0], [x1,z1], czas] – płynny start i stop, faza kroków z przebytej drogi (krok ok. 0,72 m)
  const odc = ([t0, A, B, Tt], g) => { const u = Math.max(0, Math.min(1, (g - t0) / Tt)), s = sm(u), L = Math.hypot(B[0] - A[0], B[1] - A[1]);
    return { x: lerp(A[0], B[0], s), z: lerp(A[1], B[1], s), kier: katDo(A, B), chod: g > t0 && g < t0 + Tt ? Math.min(1, (g - t0) / .35, (t0 + Tt - g) / .35) : 0, krok: L * s / .72 * Math.PI, w: g > t0 && g < t0 + Tt }; };
  const katMix = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

  // rekwizyty: pierzchnia (w rękach), kolce na szyi, rzutka, gwizdek i telefon na brzegu, świder i miarka przy drugiej przerębli, kolce w dłoniach (w wodzie)
  const pz = pierzchnia(); add(pz, bx, tb, bz);
  const ks = kolce({ uklad: 'szyja' }); add(ks, bx, tb + 1.2, bz);
  const rz = rzutka(); wstaw(rz, bx + .45, bz - .75, { y: TEREN(bx + .45, bz - .75), rot: .4 });
  const gw = gwizdek(); wstaw(gw, bx + .7, bz - .2, { y: TEREN(bx + .7, bz - .2) + .005, rot: .9 });
  const tel = telefonWoreczek(); wstaw(tel, bx + .5, bz + 1.85, { y: TEREN(bx + .5, bz + 1.85) + .01, rot: 1.2 }); tel.rotation.x = -Math.PI / 2;
  const tel2 = telefonWoreczek(); add(tel2, PS[0], LOD_G + .01, PS[1]); tel2.visible = false;
  const sw = swider({ lezy: false }); add(sw, dx, LOD_G, dz);
  const mi2 = naWierzch(miarka({ hak: 'bok' })); add(mi2, dx + .25, LOD_G + .004, dz + .32); mi2.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  const qLezy = mi2.quaternion.clone(), qOtw = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI, 0)), MI2_OTW = V3(dx - .052, LOD_D - .005, dz);   // w otworze: przy prawej ściance (z kamery od południa)   // leży na lodzie obok otworu
  const rKol = () => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(.015, .014, .1, 10), new THREE.MeshToonMaterial({ color: '#ff7a1a' })), k = new THREE.Mesh(new THREE.ConeGeometry(.005, .03, 6), new THREE.MeshToonMaterial({ color: '#d5dde3' }));
    m.position.y = .05; k.position.y = -.015; k.rotation.x = Math.PI; g.add(m, k); g.visible = false; add(g, 0, 1, 0); return g; };
  const kolL = rKol(), kolP = rKol();
  // przebicie lodu pierzchnią: woda wychodzi na lód i promieniste pęknięcia
  const plama = new THREE.Mesh(new THREE.CircleGeometry(.14, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#3b6878', transparent: true, opacity: 0, depthWrite: false })); plama.layers.set(NOINK);
  const pkt6 = [p6x + Math.sin(a6) * .95 - Math.cos(a6) * .26, p6z + Math.cos(a6) * .95 + Math.sin(a6) * .26];   // dokładnie tam, gdzie uderza grot pierzchni add(plama, pkt6[0], LOD_G + .014, pkt6[1]);
  const pekn = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'); q.strokeStyle = 'rgba(30,50,60,.9)'; q.lineCap = 'round';
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 9; i++) { let x = 128, y = 128, a = i / 9 * 6.283 + r() * .4; q.lineWidth = 3; q.beginPath(); q.moveTo(x, y); for (let k = 0; k < 8; k++) { a += (r() - .5) * .6; x += Math.cos(a) * 14; y += Math.sin(a) * 14; q.lineTo(x, y); q.lineWidth = 3 - k * .3; } q.stroke(); }
    const t = new THREE.CanvasTexture(c); return new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false })); })();
  pekn.layers.set(NOINK); add(pekn, pkt6[0], LOD_G + .016, pkt6[1]);
  const lina = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshToonMaterial({ color: '#f2d021' })); lina.visible = false; add(lina, 0, 0, 0);
  const rz2 = rzutka(); rz2.visible = false; add(rz2, 0, 1, 0);

  // przerębel po załamaniu: ciemna, spokojna woda (bez smug nurtu), kry lodu, fale wokół ciała
  const wodaW = new THREE.Mesh(new THREE.CircleGeometry(1.6, 40).rotateX(-Math.PI / 2), tnijZLodem(new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#244e60' }))).material); wodaW.layers.set(NOINK); wodaW.layers.enable(POSTACIE); add(wodaW, ax, YW - .002, az);
  const fale = [0, 1, 2].map(i => { const r = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#cfe8f0', transparent: true, opacity: 0, depthWrite: false })); r.layers.set(NOINK); add(r, ax, YW + .003, az); return r; });
  const kry = []; { const mat = new THREE.MeshToonMaterial({ color: '#dceef4' }), mat2 = new THREE.MeshToonMaterial({ color: '#a9cfdc' });
    for (let i = 0; i < 9; i++) { const sh = new THREE.Shape(), n = 5 + (i % 3), r0 = .07 + (i % 4) * .035; for (let k = 0; k < n; k++) { const a = k / n * 6.283 + Math.sin(i * 7 + k) * .3, r = r0 * (.7 + .5 * Math.abs(Math.sin(i * 3 + k * 1.7))); k ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      const geo = new THREE.ExtrudeGeometry(sh, { depth: .035, bevelEnabled: false }).rotateX(-Math.PI / 2), m = new THREE.Mesh(geo, i % 3 ? mat : mat2);
      const a = aW + Math.PI * (.45 + i / 8 * 1.1), d = .42 + (i % 4) * .1;   // kry z boków i z tyłu (nie przed wędkarzem)
      add(m, ax + Math.sin(a) * d, YW - .012, az + Math.cos(a) * d); m.rotation.set((i % 3 - 1) * .12, i * 1.3, (i % 2 - .5) * .15); kry.push([m, m.position.clone(), i]); } }
  const wodaCialo = (u, Wx, Wz) => { const wody = 1 - sm((u - 11.2) / 2.5);   // fale rozchodzą się od ciała, póki jest w wodzie
    fale.forEach((r, i) => { const f = ((u * .55 + i / 3) % 1); r.position.set(Wx, YW + .003, Wz); r.scale.setScalar(.25 + f * 1.1); r.material.opacity = .45 * (1 - f) * wody; });
    kry.forEach(([m, p0, i]) => { const ruch = 1 + 1.5 * sm((u - 8.9) / 2) * wody; m.position.set(p0.x + .02 * Math.sin(u * 1.1 + i) * ruch, YW - .012 + .006 * Math.sin(u * 2 + i * 1.7) * ruch, p0.z + .02 * Math.cos(u * .9 + i) * ruch); }); };
  const ust = (wk, [x, y, z], kier, pitch = 0, roll = 0) => { wk.userData.ruch = () => ({ x, y, z }); wk.userData.kierunek = kier; wk.userData.wnetrze.rotation.set(pitch, roll, 0); };
  const H = 1.9, YP = .46 * H;
  // pierzchnia trzymana pionowo w prawej dłoni (stoi / idzie)
  const pierzPion = (x, z, kier, y, kr = 0) => { const [ffx, ffz] = fwd(kier), [rrx, rrz] = prawo(kier), gx = x + rrx * .32 + ffx * (.22 + .06 * Math.sin(kr)), gz = z + rrz * .32 + ffz * (.22 + .06 * Math.sin(kr));
    pz.visible = true; pz.position.set(gx, y + .03 + .02 * Math.max(0, Math.sin(kr)), gz); pz.rotation.set(0, 0, 0); st.celP = V3(gx, y + 1.05, gz); st.chwytP = .95; };
  const poza = g => {
    st.celL = st.celP = null; st.wL = st.wP = 1; st.chwytL = st.chwytP = .35; st.schyl = 0; st.chod = 0; st.kopanie = 0; st.nogiRoz = 0;
    kolL.visible = kolP.visible = false; ks.visible = true; pz.visible = true;
    let kier = aB;
    if (g < tWoda) {
      const a1 = odc(T_IDZ[0], g), a2 = odc(T_WRACA, g);
      if (g < tUd) {   // brzeg (sceny 2 i 5), potem idzie z pierzchnią na lód
        kier = katMix(aB, a1.kier, sm((g - T(5, 7.0)) / .6)); kier = katMix(kier, a6, sm((g - tUd + .5) / .5));
        const y = stoj(a1.x, a1.z); ust(w, [a1.x, y, a1.z], kier); st.chod = a1.chod; st.krok = a1.krok; pierzPion(a1.x, a1.z, kier, y, a1.krok);
      } else if (g < T_WRACA[0]) {   // scena 6: uderzenia pierzchnią przed sobą, przebicie (woda, pęknięcia), obrót
        const u = g - tUd, obrot = sm((u - 5.7) / 1.4); kier = a6 + Math.PI * obrot; ust(w, [p6x, stoj(p6x, p6z), p6z], kier);
        const cyk = Math.max(0, u - .5) % 1.2, nr = Math.floor(Math.max(0, u - .5) / 1.2), uder = u > .5 && nr < 3;
        const podn = uder ? (cyk < .7 ? sm(cyk / .7) : 1 - sm((cyk - .7) / .18)) : 0, wbity = nr === 2 && cyk > .88 ? .06 : 0;
        // jedna ręka (prawa) przy boku, na wysokości bioder: ruch w łokciu i lekko w barku – jak przy trzymaniu wędki; lewa wolna
        const m = sm(u / .5) * (1 - sm((u - 5.1) / .6)), [f0x, f0z] = fwd(a6), [r0x, r0z] = prawo(a6), [fkx, fkz] = fwd(kier), [rkx, rkz] = prawo(kier);
        const nosG = V3(p6x + rkx * .32 + fkx * .22, LOD_G + .03, p6z + rkz * .32 + fkz * .22), nosR = nosG.clone().add(V3(0, 1.05, 0));
        const udR = V3(p6x + r0x * .24 + f0x * (.32 - .05 * podn), LOD_G + .98 + .16 * podn, p6z + r0z * .24 + f0z * (.32 - .05 * podn));
        const udG = V3(p6x + r0x * .26 + f0x * (.95 - .04 * podn), LOD_G + .3 * podn - wbity, p6z + r0z * .26 + f0z * (.95 - .04 * podn));
        const grot = nosG.clone().lerp(udG, m), reka = nosR.clone().lerp(udR, m), os = reka.clone().sub(grot).normalize();
        pz.position.copy(grot); pz.quaternion.setFromUnitVectors(V3(0, 1, 0), os);
        st.celP = grot.clone().addScaledVector(os, 1.05); st.chwytP = .95; st.wL = 0; st.schyl = .1 * m;
      } else {   // wraca po własnych śladach
        kier = a6 + Math.PI; ust(w, [a2.x, stoj(a2.x, a2.z), a2.z], kier); st.chod = a2.chod; st.krok = a2.krok; pierzPion(a2.x, a2.z, kier, LOD_G, a2.krok);
      }
      // lód pęka w miejscu uderzeń: po każdym uderzeniu (u ≈ 1,38 / 2,58 / 3,78 s) pęknięcia większe; po trzecim przebicie i woda
      const uu = g - tUd, ud = k => sm((uu - (1.38 + 1.2 * k)) / .08), pk = .32 * ud(0) + .3 * ud(1) + .38 * ud(2);
      pekn.material.opacity = Math.min(.95, 1.6 * pk); pekn.scale.setScalar(Math.max(.05, pk));
      const wo = sm((uu - 3.8) / .5); plama.material.opacity = .85 * wo; plama.scale.setScalar(.4 + .9 * wo);
    } else {   // scena 8: w wodzie – woła o pomoc, ręce szeroko; odwraca się w stronę, z której przyszedł; kolce w krawędź, praca nóg, wysunięcie na brzuchu; nie wstaje – odturlewa się
      const u = g - tS8, zwrot = sm((u - 6.6) / 1.6), wys = sm((u - 8.9) / 4.4), turl = sm((u - 14.6) / 2.3), rozl = sm((u - 13.1) / .8) * (1 - sm((u - 14.2) / .4)) + .6 * sm((u - 17.0) / .7);
      kier = aW + Math.PI * .75 * (1 - zwrot);
      const odd = .02 * Math.sin(u * 2.2) * (1 - wys);   // oddech, lekkie unoszenie w wodzie
      const pitch = lerp(.3, Math.PI / 2, wys), naprz = lerp(0, 1.4, wys), boki = 1.3 * turl;
      const Wx = ax + fx * naprz + sx * boki, Wz = az + fz * naprz + sz * boki, [kfx, kfz] = fwd(kier), [ksx, ksz] = prawo(kier);
      const stopy = [Wx - kfx * YP * Math.sin(pitch), lerp(YW - .04 - YP * Math.cos(.3), LOD_G + .13, wys) + odd, Wz - kfz * YP * Math.sin(pitch)];
      ust(w, stopy, kier, pitch, Math.PI * 2 * turl); ks.visible = false; pz.visible = false;
      st.kopanie = u < 8.9 ? .25 : u < 13.3 ? 1 - sm((u - 12.7) / .6) : 0; st.nogiRoz = rozl;
      if (u < 14.1) { const kol = sm((u - 8.3) / .6), krok = u > 8.9 && u < 13.1 ? Math.sin((u - 8.9) * 3.6) : 0, przod = lerp(.32, .5 + .3 * wys, kol), bok = lerp(.62, .24, kol), hx = Wx + kfx * .2, hz = Wz + kfz * .2;
        st.celL = V3(hx + kfx * (przod + .14 * krok) - ksx * bok, LOD_G + .04, hz + kfz * (przod + .14 * krok) - ksz * bok);
        st.celP = V3(hx + kfx * (przod - .14 * krok) + ksx * bok, LOD_G + .04, hz + kfz * (przod - .14 * krok) + ksz * bok);
        st.wL = st.wP = (1 - sm((u - 13.7) / .4)) * (u > 6.5 && u < 8.3 ? .3 + .7 * Math.abs(Math.cos((u - 6.5) / 1.8 * Math.PI)) : 1); st.chwytL = st.chwytP = .95 * kol + .35 * (1 - kol);
        kolL.visible = kolP.visible = kol > .02; kolL.position.copy(st.celL).y += .01; kolP.position.copy(st.celP).y += .01;
        kolL.rotation.set(Math.PI / 2 - .5, kier, 0); kolP.rotation.set(Math.PI / 2 - .5, kier, 0); }
      else { st.wL = st.wP = 0; }
      if (g > tS9 + 9.8) { st.celP = V3(Wx + fx * .9 + sx * .1, LOD_G + .04, Wz + fz * .9 + sz * .1); st.wP = sm((g - tS9 - 10.1) / .6); }   // sięga po linę
      wodaCialo(u, Wx, Wz);
    }
    if (ks.visible) { w.updateMatrixWorld(true); ks.position.copy(wn.localToWorld(V3(0, .64 * H, .112 * H))); ks.quaternion.copy(wn.getWorldQuaternion(new THREE.Quaternion())); }   // kolce wiszą na piersi, linka wokół szyi
    // ---- kolega: brzeg → idzie do drugiej przerębli → wierci → mierzy miarką → (poza kadrem) dzwoni 112, kładzie się i czołga z liną ----
    st2.celP = st2.celL = null; st2.wL = st2.wP = 1; st2.chod = 0; st2.chwytL = st2.chwytP = .35; st2.schyl = 0; rz2.visible = false; lina.visible = false;
    if (g < tP2) {
      const seg = g < T_K[1][0] ? T_K[0] : T_K[1], a = odc(seg, g); let k = g < T(6, -.3) ? aB + .5 : katMix(aB + .5, a.kier, sm((g - T(6, -.3)) / .5));
      if (g > T_K[1][0] + 1) k = katMix(a.kier, aS, sm((g - T_K[1][0] - 1) / .5));
      const y = stoj(a.x, a.z); ust(w2, [a.x, y, a.z], k); st2.chod = a.chod; st2.krok = a.krok;
      // wiercenie: obie dłonie na korbie świdra; świder wyjęty i odstawiony; potem lewa dłoń bierze miarkę z lodu i wkłada ją do otworu
      const u = g - tWier, kat = Math.max(0, Math.min(u, 4.5)) * 6.5, wsun = .3 * sm(u / 4.4) - .45 * sm((u - 4.6) / .8) + .15 * sm((u - 5.6) / .45), bok = .38 * sm((u - 5.2) / .7);
      const sx0 = dx - .6 * bok, sz0 = dz + bok, yk = LOD_G - wsun; sw.position.set(sx0, yk, sz0); sw.rotation.y = kat;
      if (u > -.6 && u < 6.4) { const wej = sm((u + .6) / .6) * (1 - sm((u - 5.9) / .5)); st2.celL = V3(sx0, yk + 1.53, sz0); st2.celP = V3(sx0 + Math.cos(-kat) * .17, yk + 1.34, sz0 + Math.sin(-kat) * .17); st2.wL = st2.wP = wej; st2.chwytL = st2.chwytP = .95; }
      const sieg = sm((u - 6.3) / .8), wloz = sm((u - 7.1) / .9);   // sięga po miarkę, wkłada do otworu
      if (sieg > 0) { st2.schyl = .9 * sieg * (1 - .4 * wloz); const lezy = V3(dx + .25, LOD_G + .004, dz + .32), wOtw = MI2_OTW, nad = V3(wOtw.x, LOD_G + .12, wOtw.z);
        mi2.position.copy(wloz < .6 ? lezy.clone().lerp(nad, sm(wloz / .6)) : nad.clone().lerp(wOtw, sm((wloz - .6) / .4))); mi2.quaternion.copy(qLezy).slerp(qOtw, sm(wloz / .6));   /* najpierw nad otwór, potem pionowo w dół */
        st2.celL = sieg < 1 && wloz <= 0 ? V3(dx + .25, LOD_G + .03, dz + .32) : mi2.position.clone().add(V3(0, .3 * wloz + .02, 0)); st2.wL = sieg; st2.chwytL = .95; }
    } else if (g < tS9 + 5.4) {   // stoi daleko od przerębli i dzwoni pod 112 (telefon przy uchu)
      const [f2x, f2z] = fwd(k2), [r2x, r2z] = prawo(k2); ust(w2, [PS[0], stoj(PS[0], PS[1]), PS[1]], k2);
      w2.updateMatrixWorld(true); const ucho = w2.userData.wnetrze.localToWorld(V3(-.13, 1.66, .04)); st2.celP = ucho; st2.chwytP = .95; tel2.visible = true; tel2.position.copy(ucho).add(V3(0, -.1, 0)); tel2.rotation.set(0, k2 + Math.PI / 2, .3);
      mi2.position.copy(MI2_OTW); mi2.quaternion.copy(qOtw);
    } else {   // kładzie się i czołga na brzuchu do bezpiecznej odległości, podaje linę z rzutki
      const kl = sm((g - tS9 - 5.4) / 1.0), cz = Math.max(0, Math.min(g, tS9 + 10.4) - tS9 - 6.4), u = sm(cz / 4.0), kr = cz > 0 && cz < 4.0 ? Math.sin(cz * 4) : 0;
      const px = lerp(PS[0], PE[0], u), pzz = lerp(PS[1], PE[1], u), f2 = fwd(k2), [s2x, s2z] = prawo(k2);
      ust(w2, [px, lerp(LOD_G, LOD_G + .13, kl), pzz], k2, Math.PI / 2 * kl, .06 * kr);
      tel2.visible = true; tel2.position.set(PS[0] + s2x * .5, LOD_G + .01, PS[1] + s2z * .5); tel2.rotation.set(-Math.PI / 2, 0, 0);
      if (kl > .95) { const reka = d => V3(px + f2[0] * (2.2 + d), LOD_G + .05, pzz + f2[1] * (2.2 + d));
        st2.celP = reka(.15 * kr).add(V3(s2x * .25, 0, s2z * .25)); st2.celL = reka(-.15 * kr).add(V3(-s2x * .25, 0, -s2z * .25)); st2.chwytP = .95;
        rz2.visible = true; rz2.position.set(px + s2x * .45 + f2[0] * .9, LOD_G, pzz + s2z * .45 + f2[1] * .9); }
      if (g > tS9 + 10.4) { const cel = V3(ax + fx * 2.25 + sx * 1.4, LOD_G + .03, az + fz * 2.25 + sz * 1.4), u9 = sm((g - tS9 - 10.5) / 1.1), r0 = st2.celP.clone(), kon = r0.clone().lerp(cel, u9), sr = r0.clone().lerp(kon, .5); sr.y += .04 * u9;
        lina.visible = true; lina.geometry.dispose(); lina.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([r0, sr, kon]), 16, .006, 5); }
    }
  };
  poza.dwa = true; anim.push(poza);
  return { tb };
}

// ---------- napisy: kolorowe boxy (żółty – informacja, czerwony – uwaga, zielony – najmocniejszy lód); karty pokazywane razem stoją w kolumnie (nie nachodzą) ----------
const IK = (el, top, od) => `<div class="ikony" style="top:${top}px">${el.map(([s, t, odK], k) => `<div data-od="${(odK ?? od + k * .7).toFixed(2)}"><img src="/atlas3d/ikony/${s}.svg">${t}</div>`).join('')}</div>`;
const K = (t, s, od, doT, kl = 'z', top = 1250) => `<div class="karta ${kl}" style="top:${top}px" data-od="${od}" data-do="${doT}">${t}${s ? `<small>${s}</small>` : ''}</div>`;
const KOL = (el, top) => `<div class="kolumna" style="top:${top}px">${el.map(([t, s, od, kl = 'z', doT]) => `<div class="karta ${kl}" data-od="${od}"${doT ? ` data-do="${doT}"` : ''}>${t}${s ? `<small>${s}</small>` : ''}</div>`).join('')}</div>`;
const SC = {
  1: () => { UJECIE(1);
    return `<div class="hookbox" data-od=".2">10 CM</div>`; },
  2: () => { UJECIE(2); return `<div class="tytulowa" data-od=".4"><h2>BEZPIECZNY<br><span>LÓD</span></h2></div>` + KOL([['10 cm = umowne minimum', 'nie gwarancja', .6], ['na lodzie zawsze uważaj', '', 2.4, 'c']], 1150); },
  3: () => { UJECIE(3); return K('CZARNY', 'sama zamarznięta woda – najmocniejszy', 1.3, 4.4, 'g', 1180) + K('BIAŁY', 'nawet o połowę słabszy', 5.1, 13.4, 'z', 1180) + K('2× grubszy ≠ bezpieczny', '', 11.3, 13.4, 'c', 1380) + K('SZARY, NASIĄKNIĘTY', 'zawróć!', 14.6, 99, 'c', 1180); },
  4: () => { UJECIE(4); wskaz('rzeka', 44, 0, -13, 0, -120, 'z', 2.4, 5.2); wskaz('ujście', 26.5, 0, -2, 0, -120, 'z', 5.8, 7.4); wskaz('dopływ', 9.4, 0, -21.5, 0, -120, 'z', 7.6, 10.6); wskaz('most', M.most[0], 1.3, M.most[1], 0, -120, 'z', 9.8, 10.9);
    wskaz('pomost', -20, .6, 16.5, 0, -120, 'z', 11.4, 12.6); wskaz('trzciny', -28.4, 1, -2, 0, -120, 'z', 12.7, 14.2);
    return K('nurt utrudnia zamarzanie', '', 2.4, 5.5, 'c', 1300) + K('ujścia i dopływy', '', 5.6, 7.8, 'c', 1300) + K('mosty, kanały, ujęcia wody', '', 7.9, 11.4, 'c', 1300) + K('pomosty i trzciny', '', 11.5, 99, 'c', 1300); },
  5: () => { UJECIE(5); return IK([['kolce', 'kolce na szyi', 1.1], ['kamizelka', 'kamizelka', 2.6], ['lina', 'lina', 4.8], ['gwizdek', 'gwizdek', 5.7], ['telefon', 'telefon w woreczku', 6.4], ['nie_sam', 'nie sam', 8.4]], 1120, 1); },
  6: () => { UJECIE(6); return KOL([['uderzaj pierzchnią przed sobą', '', .8], ['przebija, pęka albo woda?', 'natychmiast zawróć tą samą drogą', 4.2, 'c']], 1150); },
  7: () => { UJECIE(7); wskaz('10 cm', M.druga[0] - .052, LOD_G, M.druga[1], -230, -60, 'z', 9.8);
    return KOL([['wywierć i zmierz', '', .5], ['lód nie zamarza równo', 'sprawdzaj regularnie', 2.8, 'c'], ['grubość to nie wszystko', '', 5.3]], 1150); },
  8: () => { UJECIE(8); return K('opanuj oddech, wołaj o pomoc', 'ręce szeroko na lodzie', 2.0, 6.5, 'c', 1180) + K('w stronę, z której przyszedłeś', '', 6.6, 8.5, 'z', 1180) + K('kolce w krawędź lodu', 'pomagaj sobie nogami', 8.6, 13.4, 'z', 1180)
      + `<div class="hookbox c" style="top:1100px" data-od="13.5" data-do="15.2">NIE WSTAWAJ</div>` + K('odsuń się: czołgaj lub turlaj', '', 15.2, 99, 'c', 1180); },
  9: () => { UJECIE(9); return K('nie biegnij do niego!', '', .4, 99, 'c', 330) + `<div class="hookbox c" style="top:520px" data-od="2.1" data-do="5.6">112</div>`
      + K('połóż się, podczołgaj', 'do bezpiecznej odległości', 5.9, 99, 'z', 1150) + K('podaj linę, kij albo gałąź', '', 8.8, 99, 'z', 1330) + K('nie wchodź do wody!', '', 10.9, 99, 'c', 1510); },
  10: () => { UJECIE(10); return KOL([['pamiętaj o bezpieczeństwie', '', .3, 'c', 7.6], ['w kolejnych filmach:', 'jak łowić ryby spod lodu', 1.4, 'z', 7.6], ['ZAPISZ i wyślij', 'osobie, z którą jeździsz na ryby', 4.0, 'z', 7.6]], 330)
      + `<div class="koniec" data-od="7.8"><b>NIE MA W 100% BEZPIECZNEGO LODU.</b>Nawet gruba pokrywa może załamać się bez ostrzeżenia.</div>`; },
};
uruchom({ sceny: SC, liczba: 10, tytul: 'BEZPIECZNY <b>LÓD</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: n => n > 1, dlugosc: n => D[n - 1],
  kadry: [[1, 3], [2, 4], [3, 3], [3, 8.8], [3, 13], [4, 2.5], [4, 6], [4, 9.5], [4, 12], [5, 7], [6, 2], [6, 5.6], [6, 9.5], [7, 3], [7, 8], [7, 10.2], [8, 4], [8, 7], [8, 10], [8, 13], [8, 16], [9, 2], [9, 7], [9, 11.5], [10, 3], [10, 9]] });
