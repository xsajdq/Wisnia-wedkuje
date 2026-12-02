// FILM „Bezpieczny lód” – wersja testowa (scenariusz v2: atlas3d/scenariusze/lod_bezpieczenstwo.md), bez lektora.
// Jedno ciągłe ujęcie w zimowym świecie z rzeką i dopływami (swiat_lod_bezp.js). Kamera CAM(g) – monotoniczny Hermite przez klucze.
// Postacie nie chodzą (brak animacji chodu): przenoszą się tylko wtedy, gdy ani stare, ani nowe miejsce nie jest w kadrze (przenies()).
import { THREE, add, NOINK, kam, postaw, wedkarz3d, snieg, ustawObszar, ustawSufit, babelki, uruchom, TEREN, przekrojLodu, anim, sm, lerp, ujecie, wstaw, wskaz, tnijZLodem } from './silnik.js';
import { pierzchnia, kolce, rzutka, miarka, telefonWoreczek, swider } from './rekwizyty.js';
import { ZIMOWE_JEZIORO_B, MIEJSCA_B as M } from './swiat_lod_bezp.js';
import { LOD_G, LOD_D } from './swiat_lod.js';

// ---------- czasy scen (s) ----------
const D = [4.5, 6, 14, 10, 10, 8, 8, 12, 6.5, 4.5];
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
    [46.0, [px + 4.4, 1.9, pz + 3.6], [px + .3, .6, pz - .5]],              // 6: pierzchnia
    [52.0, [px + 4.6, 1.9, pz + 3.3], [px + .3, .6, pz - .5]],
    [54.0, [dx + 4.2, 1.9, dz + 3.1], [dx - .3, .7, dz]],                     // 7: świder
    [57.4, [dx + 4.1, 1.85, dz + 3], [dx - .3, .7, dz]],
    [58.6, [dx + .35, .02, dz + .72], [dx, -.02, dz]],                      // przekrój: grubość lodu
    [60.3, [dx + .38, .03, dz + .75], [dx, -.02, dz]],
    [62.6, [ax + 2.4, 1.5, az - 2.6], [ax - .6, .1, az]],                   // 8: wpadłeś
    [72.3, [ax + 2.1, 1.7, az - 2.9], [ax - 1.2, .1, az + .3]],
    [74.6, [ax + 1.2, 4.4, az - 7], [ax - 3.2, .1, az + .3]],             // 9: ratowanie
    [78.8, [ax + .9, 4.6, az - 7.3], [ax - 3.2, .1, az + .3]],
    [83.5, [ax + 8, 20, az - 16], [ax - 4, 0, az + 2]],                     // 10: odjazd w górę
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
  CIECIA = [[M.lowisko, -1, 0, 4.4, 5.4], [C1, 11.2, 12.0, 14.9, 15.6], [C2, 15.6, 16.3, 19.5, 20.2, 'bialy'], [C3, 20.2, 20.9, 24.3, 25.2, 'szary'], [M.druga, 57.4, 58.3, 60.5, 61.4]];
  const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 54, sciezka: CAM });
  anim.push(g => przekrojLodu(ciecie(g)));
  ustawSufit(LOD_D); ustawObszar(lx, lz); babelki(20, LOD_D); ustawObszar(bx + 6, bz); snieg();

  // miarka w przerębli (hook): hak pod spodem lodu, kreska 10 cm
  wstaw(miarka(), lx + .012, lz, { y: LOD_D - .004, rot: KIER + Math.PI / 2, cienie: false });

  // ---- postacie: wędkarz (czerwona kurtka) i kolega ----
  const st = { mina: 'skupiony', bezWedki: true, chwytL: .35, chwytP: .35 }, st2 = { mina: 'spokojny', bezWedki: true };
  const w = postaw(wedkarz3d(1.9, { zima: true, kierunek: 0, st }), bx, tb, bz), w2 = postaw(wedkarz3d(1.9, { zima: true, kierunek: 0, st: st2 }), bx, tb, bz + 1.3);
  const wn = w.userData.wnetrze, wn2 = w2.userData.wnetrze; wn.rotation.order = wn2.rotation.order = 'XYZ';
  // miejsca wędkarza w czasie: [od, [x, y, z], kierunek]
  const aB = Math.PI / 2, [p6x, p6z] = M.p6, a6 = katDo(M.p6, [-25.6, -11.4]), a7 = katDo([dx - .55, dz], [dx, dz]), aW = katDo(M.wypadek, M.brzegW);
  const miejsca = [[-1, [bx, tb, bz], aB], [44.0, [p6x, LOD_G, p6z], a6], [52.0, [dx - .55, LOD_G, dz], a7], [59.0, [ax, YW, az], aW]];
  for (let i = 1; i < miejsca.length; i++) miejsca[i][0] = przenies(miejsca[i][0], miejsca[i - 1][1], miejsca[i][1]);
  const PS = [ax + fwd(aW)[0] * 11 + prawo(aW)[0] * .9, LOD_G, az + fwd(aW)[1] * 11 + prawo(aW)[1] * .9];   // kolega zaczyna czołgać się z daleka (od brzegu)
  const tP2 = przenies(55, [bx, tb, bz + 1.3], PS);
  const [fx, fz] = fwd(aW), [sx, sz] = prawo(aW), tS8 = S0[7], tS9 = S0[8];

  // rekwizyty: pierzchnia (w rękach), kolce na szyi, rzutka i telefon na brzegu, świder, kolce w dłoniach (w wodzie)
  const pz = pierzchnia(); add(pz, bx, tb, bz);
  const ks = kolce({ uklad: 'szyja' }); add(ks, bx, tb + 1.2, bz);
  const rz = rzutka(); wstaw(rz, bx + .45, bz - .75, { y: TEREN(bx + .45, bz - .75), rot: .4 });
  const tel = telefonWoreczek(); wstaw(tel, bx + .5, bz + 1.85, { y: TEREN(bx + .5, bz + 1.85) + .01, rot: 1.2 }); tel.rotation.x = -Math.PI / 2;
  const sw = swider({ lezy: false }); add(sw, dx, LOD_G, dz);
  const rKol = () => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(.015, .014, .1, 10), new THREE.MeshToonMaterial({ color: '#ff7a1a' })), k = new THREE.Mesh(new THREE.ConeGeometry(.005, .03, 6), new THREE.MeshToonMaterial({ color: '#d5dde3' }));
    m.position.y = .05; k.position.y = -.015; k.rotation.x = Math.PI; g.add(m, k); g.visible = false; add(g, 0, 1, 0); return g; };
  const kolL = rKol(), kolP = rKol();
  // woda wychodząca po przebiciu lodu pierzchnią (scena 6)
  const plama = new THREE.Mesh(new THREE.CircleGeometry(.14, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#3b6878', transparent: true, opacity: 0, depthWrite: false })); plama.layers.set(NOINK);
  const [g6x, g6z] = [p6x + fwd(a6)[0] * .95, p6z + fwd(a6)[1] * .95]; add(plama, g6x, LOD_G + .014, g6z);
  // lina od kolegi do wędkarza (scena 9)
  const lina = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshToonMaterial({ color: '#f2d021' })); scene_add(lina);
  function scene_add(o) { add(o, 0, 0, 0); }
  const rz2 = rzutka(); rz2.visible = false; add(rz2, 0, 1, 0);

  const ust = (wk, [x, y, z], kier, pitch = 0, roll = 0) => { wk.userData.ruch = () => ({ x, y, z }); wk.userData.kierunek = kier; wk.userData.wnetrze.rotation.set(pitch, roll, 0); };
  const H = 1.9, YP = .46 * H;   // wysokość bioder nad stopami
  const poza = g => {
    // gdzie jest wędkarz
    let mi = miejsca[0]; for (const m of miejsca) if (g >= m[0]) mi = m;
    st.celL = st.celP = null; st.wL = st.wP = 1; st.chwytL = st.chwytP = .35; st.schyl = 0;
    let kier = mi[2]; const [ffx, ffz] = fwd(kier), [rrx, rrz] = prawo(kier), [x0, y0, z0] = mi[1];
    kolL.visible = kolP.visible = false; ks.visible = true; pz.visible = true;
    if (mi === miejsca[0]) {   // brzeg: pierzchnia pionowo w prawej dłoni (scena 2 i 5)
      ust(w, mi[1], kier); const gx = x0 + rrx * .32 + ffx * .22, gz = z0 + rrz * .32 + ffz * .22, gy = TEREN(gx, gz);
      pz.position.set(gx, gy, gz); pz.rotation.set(0, 0, 0); st.celP = V3(gx, gy + 1.02, gz); st.chwytP = .95;
    } else if (mi === miejsca[1]) {   // scena 6: uderzenia pierzchnią przed sobą, przebicie, obrót i powrót po śladach
      const u = g - S0[5], obrot = sm((u - 5.2) / 1.6); kier = mi[2] + Math.PI * obrot; ust(w, mi[1], kier);
      const cyk = Math.max(0, u - .8) % 1.3, nr = Math.floor(Math.max(0, u - .8) / 1.3), uder = u > .8 && nr < 3;
      const podn = uder ? (cyk < .75 ? sm(cyk / .75) : 1 - sm((cyk - .75) / .2)) : 0, wbity = nr === 2 && cyk > .95 ? .06 : 0;
      const [f0x, f0z] = fwd(mi[2]), dalej = .95 * (1 - obrot) + .2 * obrot;
      const grx = x0 + f0x * dalej + prawo(mi[2])[0] * .12 * obrot, grz = z0 + f0z * dalej + prawo(mi[2])[1] * .12 * obrot, gry = LOD_G + .35 * podn - wbity;
      const nach = new THREE.Vector3(-f0x * (.45 - .3 * podn) * (1 - obrot), 1, -f0z * (.45 - .3 * podn) * (1 - obrot)).normalize();
      pz.position.set(grx, gry, grz); pz.quaternion.setFromUnitVectors(V3(0, 1, 0), nach);
      st.celP = V3(grx, gry, grz).addScaledVector(nach, 1.1); st.celL = V3(grx, gry, grz).addScaledVector(nach, .78); st.chwytP = st.chwytL = .95; st.schyl = .25 * (1 - obrot);
      const wo = sm((u - 3.75) / .6); plama.material.opacity = .85 * wo; plama.scale.setScalar(.4 + .9 * wo);
    } else if (mi === miejsca[2]) {   // scena 7: wiercenie świdrem
      ust(w, mi[1], kier); const u = g - S0[6], kat = Math.max(0, Math.min(u, 4.6) - .4) * 6.5, wsun = .3 * sm((u - .4) / 4.2) - .45 * sm((u - 4.7) / .8), bok = .38 * sm((u - 5.3) / .7);
      sw.position.set(dx + rrx * bok, LOD_G - wsun, dz + rrz * bok); sw.rotation.y = kat;
      const yk = LOD_G - wsun, sx0 = dx + rrx * bok, sz0 = dz + rrz * bok; st.celL = V3(sx0, yk + 1.53, sz0); st.celP = V3(sx0 + Math.cos(-kat) * .17, yk + 1.34, sz0 + Math.sin(-kat) * .17); st.chwytL = st.chwytP = .95;
      pz.position.set(dx - .55 + rrx * .5, LOD_G + .02, dz + rrz * .5); pz.rotation.set(0, kier, Math.PI / 2);   // pierzchnia leży obok
    } else {   // scena 8: w wodzie – ręce szeroko, kolce, wysunięcie na brzuchu, turlanie (od tS8); potem leży (scena 9)
      const u = g - tS8, wys = sm((u - 4.2) / 4.6), turl = sm((u - 9.2) / 2.4);
      const pitch = lerp(.28, Math.PI / 2, wys), naprz = lerp(-.15, 1.35, wys), boki = 1.3 * turl;
      const Wx = ax + fx * naprz + sx * boki, Wz = az + fz * naprz + sz * boki, Wy = lerp(YW - .06, LOD_G + .13 + YP, wys) - lerp(0, YP, wys);   // biodra przy lustrze wody → ciało na lodzie
      const stopy = [Wx - fx * YP * Math.sin(pitch), lerp(YW - .06 - YP * Math.cos(.28), LOD_G + .13, wys), Wz - fz * YP * Math.sin(pitch)];
      ust(w, stopy, kier, pitch, -Math.PI * 2 * turl);
      ks.visible = false;
      if (turl < .02) {   // dłonie z kolcami na lodzie przed sobą; przy wysuwaniu na zmianę wbijają się dalej
        const krok = u > 4.2 && u < 8.8 ? Math.sin((u - 4.2) * 4.5) : 0, przod = .5 + .3 * wys;
        const hx = Wx + fx * (YP * Math.sin(pitch) * 0 + .2) , hz = Wz + fz * .2;
        st.celL = V3(hx + fx * (przod + .12 * krok) - sx * .32, LOD_G + .04, hz + fz * (przod + .12 * krok) - sz * .32);
        st.celP = V3(hx + fx * (przod - .12 * krok) + sx * .32, LOD_G + .04, hz + fz * (przod - .12 * krok) + sz * .32);
        st.chwytL = st.chwytP = .95; kolL.visible = kolP.visible = true; kolL.position.copy(st.celL).y += .01; kolP.position.copy(st.celP).y += .01;
        kolL.rotation.set(Math.PI / 2 - .5, kier, 0); kolP.rotation.set(Math.PI / 2 - .5, kier, 0);
      } else { st.wL = st.wP = 0; }
      if (u > 12) { st.celP = V3(Wx + fx * .9 + sx * .1, LOD_G + .04, Wz + fz * .9 + sz * .1); st.wP = sm((u - 12.3) / .6); }   // wyciąga rękę po linę
      pz.visible = false;
    }
    // kolce na szyi: przy klatce piersiowej
    if (ks.visible) { w.updateMatrixWorld(true); const k = wn.localToWorld(V3(0, .66 * H, .13 * H)); ks.position.copy(k).y -= .05; ks.rotation.set(0, kier, 0); }
    // kolega: brzeg (scena 2 i 5), potem leży na lodzie z liną (scena 9)
    if (g < tP2) { ust(w2, [bx, tb, bz + 1.3], aB + .5); st2.celP = null; st2.celL = null; rz2.visible = false; lina.visible = false; }
    else { const k2 = aW + Math.PI, f2 = fwd(k2), cz = Math.max(0, Math.min(g, 73.4) - 62) , dl = 11 - 6.4 * sm(cz / 11.4), kr = cz > 0 && cz < 11.4 ? Math.sin(cz * 4) : 0;   // czołga się (ok. 0,55 m/s), leży głową do wędkarza
      const px = ax + fx * dl + sx * .9, pzz = az + fz * dl + sz * .9;
      ust(w2, [px, LOD_G + .13, pzz], k2, Math.PI / 2, .06 * kr);
      const ruka = V3(px + f2[0] * (2.25 + .15 * kr) + sx * .25, LOD_G + .05, pzz + f2[1] * (2.25 + .15 * kr) + sz * .25); st2.celP = ruka; st2.wP = 1; st2.chwytP = .95;
      st2.celL = V3(px + f2[0] * (2.25 - .15 * kr) - sx * .25, LOD_G + .05, pzz + f2[1] * (2.25 - .15 * kr) - sz * .25); st2.wL = 1;
      rz2.visible = true; rz2.position.set(px + sx * .5 + f2[0] * .9, LOD_G, pzz + sz * .5 + f2[1] * .9);
      const u9 = sm((g - tS9 - .4) / 1.6), cel = V3(ax + fx * 1.35 + sx * 1.3 + fx * .9, LOD_G + .03, az + fz * 1.35 + sz * 1.3 + fz * .9);
      const koniec = ruka.clone().lerp(cel, u9), sr = ruka.clone().lerp(koniec, .5); sr.y += .05 * u9;
      lina.visible = g > tS9; if (lina.visible) { lina.geometry.dispose(); lina.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([ruka, sr, koniec]), 16, .006, 5); } }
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
  6: () => { UJECIE(6); return K('uderzaj pierzchnią przed sobą', '', .8, 99, '', 1180) + K('przebija albo woda?', 'wracaj po własnych śladach', 4.2, 99, 'c', 1330); },
  7: () => { UJECIE(7); return K('wywierć i zmierz', '', .6, 99, '', 1180) + K('sprawdzaj co kawałek', 'dalej od brzegu bywa cieniej', 4.4, 99, 'z', 1330); },
  8: () => { UJECIE(8); return K('1 min – opanuj oddech', '~10 min sił', .6, 4.2, 'z', 1180) + K('w stronę, skąd przyszedłeś', 'wbijaj kolce, pracuj nogami', 4.3, 9.1, '', 1180) + K('nie wstawaj – turlaj się', '', 9.2, 99, 'c', 1180); },
  9: () => { UJECIE(9); return IK([['nie_sam', 'połóż się'], ['lina', 'podaj linę'], ['telefon', 'dzwoń 112']], 330, .4); },
  10: () => { UJECIE(10); return `<div class="cta" data-od=".4">ZAPISZ<br><span>wyślij temu, z kim jeździsz na ryby</span></div>`; },
};
uruchom({ sceny: SC, liczba: 10, tytul: 'BEZPIECZNY <b>LÓD</b>', ruchRzeczywisty: true, ciagla: n => n > 1, dlugosc: n => D[n - 1],
  kadry: [[1, 3], [2, 4], [3, 2.5], [3, 7], [3, 12], [4, 2], [4, 6], [4, 9], [5, 5], [6, 2.3], [6, 4.5], [6, 7], [7, 2.5], [7, 6.5], [8, 2], [8, 6.5], [8, 10.5], [9, 3.5], [10, 3]] });
