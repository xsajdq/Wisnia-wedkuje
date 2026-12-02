// FILM „Bezpieczny lód” – wersja testowa (scenariusz v2: atlas3d/scenariusze/lod_bezpieczenstwo.md), bez lektora.
// Jedno ciągłe ujęcie w zimowym świecie z rzeką i dopływami (swiat_lod_bezp.js). Kamera CAM(g) – monotoniczny Hermite przez klucze.
// Postacie nie chodzą (brak animacji chodu): przenoszą się tylko wtedy, gdy ani stare, ani nowe miejsce nie jest w kadrze (przenies()).
import { THREE, add, NOINK, kam, postaw, wedkarz3d, snieg, ustawObszar, ustawSufit, babelki, uruchom, TEREN, przekrojLodu, anim, sm, lerp, ujecie, wstaw, wskaz, tnijZLodem } from './silnik.js';
import { pierzchnia, kolce, rzutka, miarka, telefonWoreczek, swider } from './rekwizyty.js';
import { ZIMOWE_JEZIORO_B, MIEJSCA_B as M } from './swiat_lod_bezp.js';
import { LOD_G, LOD_D } from './swiat_lod.js';

// ---------- czasy scen (s) ----------
const D = [4.5, 6, 14, 10, 10, 10, 9, 12, 6.5, 4.5];
const S0 = [0]; for (const d of D) S0.push(S0[S0.length - 1] + d);
const YW = LOD_G - .08;   // lustro wody w otworach

// ---------- kamera ----------
let KL = null;
const C1 = [-12, 2], C2 = [-2, 8.5], C3 = [21.6, -3.6];   // przekroje: czarny lód, biały (śnieg zamarznięty na wierzchu), szary nasiąknięty przy ujściu
function klucze() {
  const [lx, lz] = M.lowisko, [bx, bz] = M.brzeg, tb = TEREN(bx, bz), [px, pz] = M.p6, [dx, dz] = M.druga, [ax, az] = M.wypadek;
  return [
    [0, [lx - .5, .03, lz + .06], [lx, -.01, lz]],                          // 1: miarka w przerębli (przekrój), kreska 10 cm
    [3.6, [lx - .62, .05, lz + .08], [lx, -.0, lz]],
    [6.4, [lx - 2.6, 1.3, lz + 2.2], [bx + 2, tb + .6, bz]],                // 2: odjazd – wędkarz na brzegu
    [8.6, [bx + 7.2, tb + 2.1, bz + 2.4], [bx, tb + .9, bz + .6]],
    [10.3, [bx + 6.8, tb + 2, bz + 2.2], [bx, tb + .9, bz + .6]],
    [12.2, [C1[0] - .95, .12, C1[1] + .1], [C1[0], -.03, C1[1]]],           // 3a: czarny lód – przekrój
    [14.8, [C1[0] - .9, .1, C1[1] + .05], [C1[0], -.03, C1[1]]],
    [16.4, [C2[0] - .95, .12, C2[1] + .1], [C2[0], -.03, C2[1]]],           // 3b: biały
    [19.4, [C2[0] - .9, .1, C2[1] + .05], [C2[0], -.03, C2[1]]],
    [21.0, [C3[0] - .95, .12, C3[1] + .1], [C3[0], -.03, C3[1]]],           // 3c: szary
    [24.0, [C3[0] - .9, .14, C3[1] + .05], [C3[0], -.03, C3[1]]],
    [26.6, [34, 7, -2], [45, 0, -15]],                                       // 4: rzeka
    [28.6, [19, 6, 4], [27, 0, -2]],                                         // ujście
    [30.6, [3, 6, -13], [9.5, 0, -22]],                                      // dopływ (strumień)
    [32.6, [-13, 5, 9], [-20, .3, 16.5]],                                    // pomost
    [34.4, [-21.5, 4, 1.5], [-28, .3, -1]],                                  // trzciny
    [36.4, [bx + 7.2, tb + 2.1, bz + 2.6], [bx, tb + .8, bz + .5]],         // 5: sprzęt na brzegu
    [44.0, [bx + 7, tb + 2, bz - .8], [bx, tb + .8, bz + .5]],
    [44.2, [bx + 6.6, tb + 2, bz - 1.6], [bx + 2, tb + .6, bz - 1]],        // idzie z pierzchnią na lód
    [47.6, [px + 1.6, 1.9, pz - 4.6], [px + .4, .55, pz - .5]],              // 6: pierzchnia (kamera od południa – kolega idzie w tle)
    [54.0, [px + 1.2, 1.9, pz - 4.8], [px + .2, .55, pz - .3]],
    [56.2, [dx - 3.8, 1.9, dz + 2.5], [dx + .4, .75, dz]],                  // 7: kolega wierci (kamera od zachodu)
    [60.6, [dx - 3.7, 1.85, dz + 2.4], [dx + .4, .75, dz]],
    [61.8, [dx - .06, .03, dz - .72], [dx, -.02, dz]],                      // przekrój od południa: grubość lodu
    [63.4, [dx - .08, .04, dz - .76], [dx, -.02, dz]],
    [66.0, [ax + 2.4, 1.5, az - 2.6], [ax - .6, .1, az]],                   // 8: wpadłeś
    [75.2, [ax + 2.1, 1.7, az - 2.9], [ax - 1.2, .1, az + .3]],
    [77.8, [-20.6, 4.4, 3.2], [-23.9, .1, 10.4]],                           // 9: kolega czołga się z liną
    [81.8, [-20.9, 4.6, 2.9], [-23.9, .1, 10.4]],
    [86.5, [ax + 8, 20, az - 16], [ax - 4, 0, az + 2]],                     // 10: odjazd w górę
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
  const off = g < b ? -8 * (1 - sm((g - a) / (b - a))) : g > c ? -8 * sm((g - c) / (d - c)) : 0; return { x: x - Math.sin(k) * off, z: z - Math.cos(k) * off, kier: k, typ }; } return null; };

const fwd = a => [Math.sin(a), Math.cos(a)], prawo = a => [-Math.cos(a), Math.sin(a)];
const katDo = ([x0, z0], [x1, z1]) => Math.atan2(x1 - x0, z1 - z0);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

function UJECIE(n) {
  ZIMOWE_JEZIORO_B(); ujecie(S0[n - 1]);
  KL = klucze();
  const [lx, lz] = M.lowisko, [bx, bz] = M.brzeg, tb = TEREN(bx, bz), [dx, dz] = M.druga, [ax, az] = M.wypadek;
  CIECIA = [[M.lowisko, -1, 0, 4.4, 5.4], [C1, 11.2, 12.0, 14.9, 15.6], [C2, 15.6, 16.3, 19.5, 20.2, 'bialy'], [C3, 20.2, 20.9, 24.3, 25.2, 'szary'], [M.druga, 60.9, 61.7, 63.6, 64.4, 'czarny', Math.PI]];
  const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 54, sciezka: CAM });
  anim.push(g => przekrojLodu(ciecie(g)));
  ustawSufit(LOD_D); ustawObszar(lx, lz); babelki(20, LOD_D); ustawObszar(bx + 6, bz); snieg();

  // miarka w przerębli (hook): hak pod spodem lodu, kreska 10 cm
  wstaw(miarka(), lx + .012, lz, { y: LOD_D - .004, rot: KIER + Math.PI / 2, cienie: false });

  // ---- postacie: wędkarz i kolega – chodzą (st.chod/st.krok), nie znikają; w wodzie wędkarz pojawia się, gdy żadne z miejsc nie jest w kadrze ----
  const st = { mina: 'skupiony', bezWedki: true, chwytL: .35, chwytP: .35 }, st2 = { mina: 'spokojny', bezWedki: true };
  const w = postaw(wedkarz3d(1.9, { zima: true, kierunek: 0, st }), bx, tb, bz), w2 = postaw(wedkarz3d(1.9, { zima: true, kierunek: 0, st: st2 }), bx, tb, bz + 1.3);
  const wn = w.userData.wnetrze; wn.rotation.order = w2.userData.wnetrze.rotation.order = 'XYZ';
  const aB = Math.PI / 2, [p6x, p6z] = M.p6, a6 = katDo(M.p6, [-25.6, -11.4]), aW = katDo(M.wypadek, M.brzegW);
  const P6b = [p6x - Math.sin(a6) * 2.4, p6z - Math.cos(a6) * 2.4], STAN = [dx + .55, dz], aS = -Math.PI / 2;   // kolega wierci od wschodu, twarzą na zachód
  const [fx, fz] = fwd(aW), [sx, sz] = prawo(aW), tS8 = S0[7], tS9 = S0[8];
  const tWoda = przenies(56.6, [P6b[0], LOD_G, P6b[1]], [ax, YW, az]);
  const PS = [ax + 6, az - 8], PE = [-23.2, 8.6], k2 = katDo(PS, PE), tP2 = przenies(62.2, [STAN[0], LOD_G, STAN[1]], [PS[0], LOD_G, PS[1]]);
  const T_IDZ = [[42, [bx, bz], M.p6, 5.5]], T_WRACA = [53.9, M.p6, P6b, 2.5], T_K = [[44, [bx, bz + 1.3], [dx + .3, dz + 1.2], 9.2], [53.2, [dx + .3, dz + 1.2], STAN, 1.4]];
  // chód po odcinku: [t0, [x0,z0], [x1,z1], czas] – płynny start i stop, faza kroków z przebytej drogi (krok ok. 0,72 m)
  const odc = ([t0, A, B, T], g) => { const u = Math.max(0, Math.min(1, (g - t0) / T)), s = sm(u), L = Math.hypot(B[0] - A[0], B[1] - A[1]);
    return { x: lerp(A[0], B[0], s), z: lerp(A[1], B[1], s), kier: katDo(A, B), chod: g > t0 && g < t0 + T ? Math.min(1, (g - t0) / .35, (t0 + T - g) / .35) : 0, krok: L * s / .72 * Math.PI, w: g > t0 && g < t0 + T }; };
  const katMix = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

  // rekwizyty: pierzchnia (w rękach), kolce na szyi, rzutka i telefon na brzegu, świder wbity przy drugiej przerębli, kolce w dłoniach (w wodzie)
  const pz = pierzchnia(); add(pz, bx, tb, bz);
  const ks = kolce({ uklad: 'szyja' }); add(ks, bx, tb + 1.2, bz);
  const rz = rzutka(); wstaw(rz, bx + .45, bz - .75, { y: TEREN(bx + .45, bz - .75), rot: .4 });
  const tel = telefonWoreczek(); wstaw(tel, bx + .5, bz + 1.85, { y: TEREN(bx + .5, bz + 1.85) + .01, rot: 1.2 }); tel.rotation.x = -Math.PI / 2;
  const sw = swider({ lezy: false }); add(sw, dx, LOD_G, dz);
  const rKol = () => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(.015, .014, .1, 10), new THREE.MeshToonMaterial({ color: '#ff7a1a' })), k = new THREE.Mesh(new THREE.ConeGeometry(.005, .03, 6), new THREE.MeshToonMaterial({ color: '#d5dde3' }));
    m.position.y = .05; k.position.y = -.015; k.rotation.x = Math.PI; g.add(m, k); g.visible = false; add(g, 0, 1, 0); return g; };
  const kolL = rKol(), kolP = rKol();
  const plama = new THREE.Mesh(new THREE.CircleGeometry(.14, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#3b6878', transparent: true, opacity: 0, depthWrite: false })); plama.layers.set(NOINK);
  add(plama, p6x + Math.sin(a6) * .95, LOD_G + .014, p6z + Math.cos(a6) * .95);
  const lina = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshToonMaterial({ color: '#f2d021' })); lina.visible = false; add(lina, 0, 0, 0);
  const rz2 = rzutka(); rz2.visible = false; add(rz2, 0, 1, 0);

  const ust = (wk, [x, y, z], kier, pitch = 0, roll = 0) => { wk.userData.ruch = () => ({ x, y, z }); wk.userData.kierunek = kier; wk.userData.wnetrze.rotation.set(pitch, roll, 0); };
  const H = 1.9, YP = .46 * H;
  // pierzchnia trzymana pionowo w prawej dłoni (stoi / idzie)
  const pierzPion = (x, z, kier, y, kr = 0) => { const [ffx, ffz] = fwd(kier), [rrx, rrz] = prawo(kier), gx = x + rrx * .32 + ffx * (.22 + .06 * Math.sin(kr)), gz = z + rrz * .32 + ffz * (.22 + .06 * Math.sin(kr));
    pz.visible = true; pz.position.set(gx, y + .03 + .02 * Math.max(0, Math.sin(kr)), gz); pz.rotation.set(0, 0, 0); st.celP = V3(gx, y + 1.05, gz); st.chwytP = .95; };
  const poza = g => {
    st.celL = st.celP = null; st.wL = st.wP = 1; st.chwytL = st.chwytP = .35; st.schyl = 0; st.chod = 0;
    kolL.visible = kolP.visible = false; ks.visible = true; pz.visible = true;
    let kier = aB;
    if (g < tWoda) {
      const a1 = odc(T_IDZ[0], g), a2 = odc(T_WRACA, g);
      if (g < 47.5) {   // brzeg (sceny 2 i 5), potem idzie z pierzchnią na lód
        kier = katMix(aB, a1.kier, sm((g - 41.6) / .6)) ; kier = katMix(kier, a6, sm((g - 47) / .5));
        const y = g < 42 ? tb : Math.max(LOD_G, TEREN(a1.x, a1.z)); ust(w, [a1.x, y, a1.z], kier); st.chod = a1.chod; st.krok = a1.krok; pierzPion(a1.x, a1.z, kier, y, a1.krok);
      } else if (g < 53.9) {   // scena 6: uderzenia pierzchnią przed sobą, przebicie (woda), obrót
        const u = g - 47.5, obrot = sm((u - 4.9) / 1.4); kier = a6 + Math.PI * obrot; ust(w, [p6x, LOD_G, p6z], kier);
        const cyk = Math.max(0, u - .3) % 1.3, nr = Math.floor(Math.max(0, u - .3) / 1.3), uder = u > .3 && nr < 3;
        const podn = uder ? (cyk < .75 ? sm(cyk / .75) : 1 - sm((cyk - .75) / .2)) : 0, wbity = nr === 2 && cyk > .95 ? .06 : 0, wstep = sm(u / .4);
        const [f0x, f0z] = fwd(a6), dalej = lerp(.22, .95, wstep) * (1 - obrot) + .22 * obrot, [r0x, r0z] = prawo(a6), bokP = lerp(.32, 0, wstep) * (1 - obrot) + .32 * obrot;
        const grx = p6x + f0x * dalej + r0x * bokP, grz = p6z + f0z * dalej + r0z * bokP, gry = LOD_G + .35 * podn - wbity, pochyl = .45 * wstep * (1 - obrot);
        const nach = new THREE.Vector3(-f0x * (pochyl - .3 * podn * wstep), 1, -f0z * (pochyl - .3 * podn * wstep)).normalize();
        pz.position.set(grx, gry, grz); pz.quaternion.setFromUnitVectors(V3(0, 1, 0), nach);
        st.celP = V3(grx, gry, grz).addScaledVector(nach, 1.05); st.celL = V3(grx, gry, grz).addScaledVector(nach, .78); st.wL = wstep * (1 - obrot); st.chwytP = st.chwytL = .95; st.schyl = .25 * wstep * (1 - obrot);
        const wo = sm((u - 3.35) / .6); plama.material.opacity = .85 * wo; plama.scale.setScalar(.4 + .9 * wo);
      } else {   // wraca po własnych śladach
        kier = a6 + Math.PI; ust(w, [a2.x, LOD_G, a2.z], kier); st.chod = a2.chod; st.krok = a2.krok; pierzPion(a2.x, a2.z, kier, LOD_G, a2.krok);
      }
      if (g >= 47.5) { const wo = sm((g - 47.5 - 3.35) / .6); plama.material.opacity = .85 * wo; plama.scale.setScalar(.4 + .9 * wo); }
    } else {   // scena 8: w wodzie – ręce szeroko, kolce, wysunięcie na brzuchu, turlanie; potem leży (scena 9)
      kier = aW; const u = g - tS8, wys = sm((u - 4.2) / 4.6), turl = sm((u - 9.2) / 2.4);
      const pitch = lerp(.28, Math.PI / 2, wys), naprz = lerp(-.15, 1.35, wys), boki = 1.3 * turl;
      const Wx = ax + fx * naprz + sx * boki, Wz = az + fz * naprz + sz * boki;
      const stopy = [Wx - fx * YP * Math.sin(pitch), lerp(YW - .06 - YP * Math.cos(.28), LOD_G + .13, wys), Wz - fz * YP * Math.sin(pitch)];
      ust(w, stopy, kier, pitch, -Math.PI * 2 * turl); ks.visible = false; pz.visible = false;
      if (turl < .02) { const krok = u > 4.2 && u < 8.8 ? Math.sin((u - 4.2) * 4.5) : 0, przod = .5 + .3 * wys, hx = Wx + fx * .2, hz = Wz + fz * .2;
        st.celL = V3(hx + fx * (przod + .12 * krok) - sx * .32, LOD_G + .04, hz + fz * (przod + .12 * krok) - sz * .32);
        st.celP = V3(hx + fx * (przod - .12 * krok) + sx * .32, LOD_G + .04, hz + fz * (przod - .12 * krok) + sz * .32);
        st.chwytL = st.chwytP = .95; kolL.visible = kolP.visible = true; kolL.position.copy(st.celL).y += .01; kolP.position.copy(st.celP).y += .01;
        kolL.rotation.set(Math.PI / 2 - .5, kier, 0); kolP.rotation.set(Math.PI / 2 - .5, kier, 0); }
      else { st.wL = st.wP = 0; }
      if (u > 12) { const kon = V3(Wx + fx * .9 + sx * .1, LOD_G + .04, Wz + fz * .9 + sz * .1); st.celP = kon; st.wP = sm((u - 12.3) / .6); }
    }
    if (ks.visible) { w.updateMatrixWorld(true); const k = wn.localToWorld(V3(0, .66 * H, .13 * H)); ks.position.copy(k).y -= .05; ks.rotation.set(0, kier, 0); }
    // ---- kolega: brzeg → idzie do drugiej przerębli → wierci → (poza kadrem) czołga się do wędkarza z liną ----
    st2.celP = st2.celL = null; st2.wL = st2.wP = 1; st2.chod = 0; st2.chwytL = st2.chwytP = .35; rz2.visible = false; lina.visible = false;
    if (g < tP2) {
      const seg = g < T_K[1][0] ? T_K[0] : T_K[1], a = odc(seg, g); let k = g < 43.6 ? aB + .5 : katMix(aB + .5, a.kier, sm((g - 43.6) / .5));
      if (g > T_K[1][0] + 1) k = katMix(a.kier, aS, sm((g - T_K[1][0] - 1) / .5));
      const y = g < 44 ? tb : Math.max(LOD_G, TEREN(a.x, a.z)); ust(w2, [a.x, y, a.z], k); st2.chod = a.chod; st2.krok = a.krok;
      // wiercenie (od 55 s): obie dłonie na korbie świdra; potem świder wyjęty i odstawiony obok
      const u = g - 55, kat = Math.max(0, Math.min(u, 4.5)) * 6.5, wsun = .3 * sm(u / 4.4) - .45 * sm((u - 4.6) / .8) + .15 * sm((u - 5.6) / .45), bok = .38 * sm((u - 5.2) / .7), [rrx, rrz] = prawo(aS);
      const sx0 = dx, sz0 = dz + bok, yk = LOD_G - wsun; sw.position.set(sx0, yk, sz0); sw.rotation.y = kat;
      if (u > -.6 && u < 6.4) { const wej = sm((u + .6) / .6) * (1 - sm((u - 5.9) / .5)); st2.celL = V3(sx0, yk + 1.53, sz0); st2.celP = V3(sx0 + Math.cos(-kat) * .17, yk + 1.34, sz0 + Math.sin(-kat) * .17); st2.wL = st2.wP = wej; st2.chwytL = st2.chwytP = .95; }
    } else {   // czołga się na brzuchu do wędkarza (ok. 0,6 m/s), podaje linę z rzutki
      const cz = Math.max(0, Math.min(g, 76.4) - 64.4), u = sm(cz / 12), kr = cz > 0 && cz < 12 ? Math.sin(cz * 4) : 0;
      const px = lerp(PS[0], PE[0], u), pzz = lerp(PS[1], PE[1], u), f2 = fwd(k2), [s2x, s2z] = prawo(k2);
      ust(w2, [px - f2[0] * 0, LOD_G + .13, pzz], k2, Math.PI / 2, .06 * kr);
      const reka = d => V3(px + f2[0] * (2.2 + d), LOD_G + .05, pzz + f2[1] * (2.2 + d));
      st2.celP = reka(.15 * kr).add(V3(s2x * .25, 0, s2z * .25)); st2.celL = reka(-.15 * kr).add(V3(-s2x * .25, 0, -s2z * .25)); st2.chwytP = .95;
      rz2.visible = true; rz2.position.set(px + s2x * .45 + f2[0] * .9, LOD_G, pzz + s2z * .45 + f2[1] * .9);
      if (g > tS9) { const cel = V3(ax + fx * 2.25 + sx * 1.4, LOD_G + .03, az + fz * 2.25 + sz * 1.4), u9 = sm((g - tS9 - .3) / 1.4), r0 = st2.celP.clone(), kon = r0.clone().lerp(cel, u9), sr = r0.clone().lerp(kon, .5); sr.y += .04 * u9;
        lina.visible = true; lina.geometry.dispose(); lina.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([r0, sr, kon]), 16, .006, 5); }
    }
  };
  poza.dwa = true; anim.push(poza);
  return { tb };
}

// ---------- napisy ----------
const IK = (el, top, od) => `<div class="ikony" style="top:${top}px">${el.map(([s, t], k) => `<div data-od="${(od + k * .7).toFixed(2)}"><img src="/atlas3d/ikony/${s}.svg">${t}</div>`).join('')}</div>`;
const K = (t, s, od, doT, kl = '', top = 1250) => `<div class="karta ${kl}" style="top:${top}px" data-od="${od}" data-do="${doT}">${t}${s ? `<small>${s}</small>` : ''}</div>`;
const SC = {
  1: () => { UJECIE(1); return `<div class="pyt" style="top:1100px" data-od=".3">10 CM</div>`; },
  2: () => { UJECIE(2); return `<div class="tytulowa" data-od=".4"><h2>BEZPIECZNY<br><span>LÓD</span></h2></div>` + K('10 cm = umowne minimum', 'nie gwarancja', 2, 99, 'z', 1180) + K('na lodzie zawsze uważaj', '', 3.2, 99, '', 1330); },
  3: () => { UJECIE(3); return K('CZARNY LÓD', 'sama zamarznięta woda – najmocniejszy', 1.2, 4.6, 'g', 1180) + K('BIAŁY LÓD', 'śnieg podtopiony i zamarznięty – ok. 2× słabszy', 5.4, 9.2, 'n', 1180) + K('SZARY, NASIĄKNIĘTY', 'zawróć', 9.9, 99, 'c', 1180); },
  4: () => { UJECIE(4); wskaz('rzeka – nurt', 44, 0, -13, 0, -120, 'z', .6, 2.6); wskaz('ujście', 26.5, 0, -2, 0, -120, 'z', 2.6, 4.6); wskaz('dopływ', 9.4, 0, -21.5, 0, -120, 'z', 4.6, 6.6);
    wskaz('pomost', -20, .6, 16.5, 0, -120, 'z', 6.6, 8.4); wskaz('trzciny', -28.4, 1, -2, 0, -120, 'z', 8.4, 10);
    return K('tu lód jest cieńszy', 'woda płynie albo coś go przebija', .8, 99, 'c', 1300); },
  5: () => { UJECIE(5); return IK([['kolce', 'kolce na szyi'], ['kamizelka', 'kamizelka'], ['lina', 'lina'], ['telefon', 'telefon w woreczku'], ['nie_sam', 'nie sam']], 1180, .6); },
  6: () => { UJECIE(6); return K('uderzaj pierzchnią przed sobą', '', 2.6, 99, '', 1180) + K('przebija albo woda?', 'wracaj po własnych śladach', 6.6, 99, 'c', 1330); },
  7: () => { UJECIE(7); return K('wywierć i zmierz', '', .6, 99, '', 1180) + K('sprawdzaj co kawałek', 'dalej od brzegu bywa cieniej', 5.6, 99, 'z', 1330); },
  8: () => { UJECIE(8); return K('1 min – opanuj oddech', '~10 min sił', .6, 4.2, 'z', 1180) + K('w stronę, skąd przyszedłeś', 'wbijaj kolce, pracuj nogami', 4.3, 9.1, '', 1180) + K('nie wstawaj – turlaj się', '', 9.2, 99, 'c', 1180); },
  9: () => { UJECIE(9); return IK([['nie_sam', 'połóż się'], ['lina', 'podaj linę'], ['telefon', 'dzwoń 112']], 330, .4); },
  10: () => { UJECIE(10); return `<div class="cta" data-od=".4">ZAPISZ<br><span>wyślij temu, z kim jeździsz na ryby</span></div>`; },
};
uruchom({ sceny: SC, liczba: 10, tytul: 'BEZPIECZNY <b>LÓD</b>', ruchRzeczywisty: true, ciagla: n => n > 1, dlugosc: n => D[n - 1],
  kadry: [[1, 3], [2, 4], [3, 2.5], [3, 7], [3, 12], [4, 2], [4, 6], [4, 9], [5, 5], [5, 9], [6, 2], [6, 5.5], [6, 8.5], [7, 2.5], [7, 8], [8, 2], [8, 6.5], [8, 10.5], [9, 3.5], [10, 3]] });
