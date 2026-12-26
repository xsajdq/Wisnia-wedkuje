// FILM „Rybia Nauka #06 – dlaczego zimą na dnie jeziora jest najcieplej?”
// Lektor i źródła: data/nauka/zima.json, scenariusz: nauka/scenariusze/zima.md.
// Ujęcia: zamarznięte jezioro (wędkarz przy przerębli, −20 °C) → nurek do okonia przy dnie → łańcuch termometrów od lodu do dna → tablica „ile waży litr wody”
// → JESIEŃ: zimna woda opada, wiatr miesza, na końcu powierzchnia zamarza → znów zima: przekrój lodu, dno oddaje ciepło → tablica: głębokie i płytkie jezioro
// → tempo organizmu (lin, karaś) → stado karpi 1,5 m pod lodem → tlen przy dnie → okonie w dzień i w nocy → rady → zapowiedź.
import { THREE, kiwanie, POSTACIE, add, kam, postaw, wedkarz3d, okon3d, plotka3d, karp3d, leszcz3d, karas3d, lin3d, uruchom, TEREN, anim, sm, lerp, ujecie, wstaw, nowaScena, swiatJezioro, JESIEN, zylka,
  wskaz, przypnij, etykieta, babelki, mul, promienie, snieg, ustawObszar, ustawSufit, przekrojLodu, przekrojGl, tnijZLodem, toon, otoczka, NOINK, scene, camera, kamien, drobiazgiDna } from './silnik.js';
import { skrzynka, swider, miarka } from './rekwizyty.js';
import { ZIMOWE_JEZIORO, ZIMA_LOD, LOD_D, LOD_G } from './swiat_lod.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (3,35 słowa/s); po nagraniu D i KOTW wpisuje narzedzia/lektor_zima.py ----------
const D = [5.7917, 9.7917, 15.125, 14.4583, 10.2917, 14.8333, 18.1667, 14.0, 10.4167, 18.125, 11.4583, 14.25, 10.625];   // długości z lektorem (narzedzia/lektor_nauka.py)
const S0 = [0]; for (const d of D) S0.push(S0[S0.length - 1] + d);
const DP = [6.0, 12.0, 15.2, 15.6, 12.2, 16.4, 19.0, 14.9, 11.0, 19.0, 12.2, 15.0, 13.0];   // długości w czasie projektu
const KOTW = [[[0.63,0.45],[1.1,0.72],[1.39,0.99],[2.34,1.96],[2.48,2.11],[2.85,2.38],[3.14,2.65],[3.25,2.81],[3.5,3.19],[4.05,3.69],[4.15,3.85],[4.37,4.23],[4.88,4.85],[5.17,5.12]],[[0.37,0.3],[0.55,0.46],[0.88,0.73],[1.1,1.0],[1.24,1.16],[1.53,1.54],[2.19,2.16],[2.33,2.43],[2.51,2.58],[3.01,3.07],[3.13,3.22],[3.82,3.71],[3.93,3.86],[4.19,4.02],[4.44,4.29],[4.66,4.56],[5.1,4.94],[5.46,5.44],[5.75,5.71],[6.11,5.98],[6.48,6.25],[7.16,6.87],[7.42,7.14],[7.82,7.64],[8.04,7.8],[8.73,8.42],[8.95,8.57],[9.06,8.73],[9.17,9.0]],[[0.26,0.3],[0.55,0.57],[0.7,0.73],[1.06,1.0],[1.75,1.62],[1.97,1.78],[2.48,2.26],[2.66,2.53],[2.8,2.8],[3.1,3.07],[3.82,3.56],[4.04,3.83],[4.3,4.1],[4.4,4.25],[4.7,4.52],[5.5,5.14],[5.93,5.51],[6.08,5.67],[6.77,6.27],[6.95,6.42],[7.86,7.04],[8.15,7.2],[8.37,7.47],[8.48,7.62],[8.77,7.89],[9.28,8.28],[9.53,8.55],[9.64,8.7],[10.15,9.2],[10.51,9.47],[10.8,9.74],[11.17,10.12],[11.31,10.28],[11.5,10.43],[12.11,11.05],[12.26,11.32],[12.8,11.58],[12.88,11.73],[13.46,12.22],[13.68,12.49],[14.08,12.87],[14.37,13.14]],[[0.51,0.42],[0.7,0.58],[1.35,1.31],[1.57,1.58],[1.75,1.74],[2.19,2.24],[2.8,2.72],[2.99,2.99],[3.13,3.26],[3.71,3.65],[3.86,3.8],[4.51,4.29],[4.59,4.44],[5.02,4.71],[5.31,5.1],[5.53,5.25],[5.68,5.41],[5.9,5.56],[6.4,6.07],[6.7,6.22],[6.91,6.48],[7.28,6.86],[7.57,7.13],[7.86,7.63],[8.0,7.9],[8.4,8.4],[8.51,8.55],[8.8,8.82],[9.53,9.44],[9.75,9.6],[9.9,9.75],[10.33,10.02],[10.84,10.52],[11.13,10.79],[11.28,10.95],[11.42,11.1],[12.22,11.47],[12.4,11.74],[12.77,12.13],[12.88,12.28],[13.46,12.9],[13.6,13.06],[13.75,13.21]],[[0.26,0.3],[0.59,0.46],[0.88,0.84],[1.02,1.0],[1.68,1.73],[2.08,2.12],[2.36,2.39],[2.44,2.54],[2.91,3.03],[3.06,3.3],[3.42,3.57],[3.59,3.72],[3.68,3.88],[3.79,4.15],[4.44,4.88],[4.59,5.04],[4.84,5.31],[5.2,5.47],[5.53,5.85],[5.87,6.34],[6.11,6.61],[6.44,6.99],[6.66,7.15],[7.28,7.77],[7.68,8.15],[7.79,8.3],[8.22,8.8],[8.59,9.07],[8.84,9.34],[8.95,9.5],[9.17,9.77],[9.39,9.92],[9.75,10.19]],[[0.4,0.42],[0.51,0.58],[0.62,0.85],[0.7,1.0],[1.02,1.27],[1.71,2.12],[1.82,2.27],[2.11,2.54],[2.19,2.7],[2.77,3.08],[2.95,3.24],[3.17,3.51],[3.35,3.66],[3.57,4.05],[3.86,4.32],[4.59,5.06],[4.7,5.21],[4.8,5.37],[5.1,5.64],[5.17,5.79],[5.82,6.06],[6.19,6.33],[6.33,6.49],[6.99,7.22],[7.35,7.6],[7.86,7.99],[8.15,8.26],[8.44,8.53],[8.73,8.91],[8.84,9.07],[9.56,9.69],[9.6,9.84],[10.11,10.34],[10.48,10.84],[10.99,11.22],[11.42,11.72],[11.57,11.88],[11.79,12.15],[12.08,12.53],[12.44,12.92],[13.06,13.4],[13.17,13.56],[13.31,13.71],[13.46,13.87],[13.82,14.14],[13.97,14.29],[14.33,14.68]],[[0.26,0.3],[0.73,0.68],[0.91,0.83],[1.02,0.99],[1.13,1.14],[1.42,1.64],[1.57,1.8],[2.19,2.42],[2.51,2.69],[2.99,3.06],[3.1,3.21],[3.24,3.36],[3.6,3.63],[3.9,4.02],[4.26,4.29],[4.48,4.44],[5.31,5.29],[5.53,5.56],[6.11,6.06],[6.19,6.22],[6.59,6.72],[7.1,7.1],[7.5,7.6],[7.6,7.76],[8.15,8.14],[8.4,8.53],[8.7,8.68],[9.02,8.95],[9.28,9.34],[9.64,9.61],[9.86,9.76],[10.08,10.03],[10.48,10.42],[10.62,10.57],[11.28,11.19],[11.39,11.35],[11.57,11.5],[12.04,11.77],[12.33,12.04],[12.7,12.43],[13.1,12.7],[13.68,13.43],[13.9,13.7],[13.97,13.86],[14.15,14.01],[14.44,14.28],[15.02,14.9],[15.46,15.28],[15.57,15.44],[16.11,15.94],[16.37,16.21],[16.7,16.48],[16.99,16.75],[17.31,17.02],[17.5,17.17]],[[0.22,0.3],[0.55,0.69],[0.88,1.07],[1.13,1.34],[1.39,1.61],[1.5,1.77],[1.93,2.14],[2.05,2.4],[2.2,2.67],[3.06,3.52],[3.46,3.9],[4.0,4.52],[4.11,4.68],[4.33,4.83],[4.66,5.33],[4.84,5.49],[5.2,5.76],[5.53,6.14],[5.9,6.53],[6.0,6.68],[7.02,7.65],[7.39,8.03],[7.75,8.42],[7.87,8.69],[7.97,8.84],[8.33,9.11],[8.7,9.38],[8.99,9.76],[9.35,10.15],[9.64,10.42],[9.79,10.57],[10.3,10.84],[10.44,11.0],[10.8,11.27],[11.13,11.65],[11.24,11.81],[11.75,12.31],[12.22,12.68],[12.4,12.83],[12.77,13.33],[12.99,13.6],[13.42,14.33]],[[0.99,0.89],[1.35,1.27],[1.79,1.66],[2.33,2.27],[2.44,2.42],[2.88,2.68],[3.02,2.95],[3.39,3.22],[3.46,3.37],[3.6,3.53],[3.79,3.8],[3.9,4.07],[4.77,4.92],[5.42,5.63],[5.53,5.79],[5.64,5.94],[5.75,6.1],[6.0,6.37],[6.59,6.98],[7.17,7.6],[7.39,7.76],[7.68,8.03],[8.04,8.41],[8.16,8.68],[8.48,8.95],[8.84,9.22],[8.99,9.38],[9.31,9.65],[9.71,10.26]],[[0.3,0.3],[0.4,0.46],[0.55,0.61],[0.88,0.89],[1.1,1.16],[1.35,1.43],[1.71,1.7],[2.3,2.31],[2.62,2.58],[2.91,2.85],[3.28,3.24],[3.5,3.51],[4.11,3.88],[4.22,4.04],[4.59,4.3],[4.88,4.57],[5.39,5.07],[5.9,5.57],[5.97,5.73],[6.59,6.1],[6.66,6.25],[6.73,6.41],[7.13,6.91],[7.42,7.41],[8.0,7.79],[8.3,8.06],[9.07,8.8],[9.24,9.07],[9.39,9.22],[9.53,9.38],[9.97,9.65],[10.3,9.92],[10.4,10.07],[10.77,10.57],[10.95,10.73],[11.68,11.33],[11.79,11.48],[12.04,11.64],[12.15,11.79],[12.51,12.06],[12.84,12.33],[13.02,12.49],[13.31,12.87],[14.0,13.38],[14.33,13.76],[14.59,13.92],[14.91,14.3],[15.17,14.46],[15.57,14.73],[15.9,15.11],[16.0,15.27],[16.15,15.42],[16.77,15.79],[17.1,16.06],[17.31,16.45],[17.5,16.6]],[[0.26,0.3],[0.51,0.57],[0.59,0.73],[0.99,1.11],[1.6,1.73],[1.71,1.89],[2.15,2.5],[2.66,3.0],[3.24,3.5],[3.53,3.77],[3.97,4.16],[4.37,4.54],[4.62,4.7],[4.84,4.97],[5.28,5.48],[5.42,5.63],[5.86,6.13],[6.22,6.4],[6.44,6.56],[6.66,6.71],[6.95,7.1],[7.64,7.58],[7.82,7.74],[8.11,8.12],[8.91,8.86],[9.02,9.01],[9.1,9.16],[9.42,9.43],[9.93,10.05],[10.37,10.32],[10.66,10.59],[10.8,10.74],[10.88,10.9]],[[0.3,0.3],[0.37,0.46],[0.59,0.73],[0.88,1.11],[1.02,1.27],[1.68,1.77],[1.93,2.04],[2.19,2.31],[2.33,2.58],[2.73,3.08],[3.42,3.58],[3.86,4.09],[4.33,4.25],[4.48,4.4],[4.73,4.67],[5.28,5.04],[5.53,5.31],[5.97,5.7],[6.26,5.96],[6.4,6.12],[7.06,6.74],[7.39,7.01],[7.5,7.17],[7.75,7.44],[8.26,7.92],[8.37,8.08],[8.66,8.35],[8.78,8.62],[9.6,9.35],[9.75,9.5],[10.33,10.0],[10.51,10.16],[10.62,10.31],[11.2,10.93],[11.35,11.09],[11.79,11.47],[12.11,11.74],[12.84,12.0],[13.1,12.38],[13.46,12.88]],[[0.4,0.42],[0.66,0.68],[0.91,0.95],[1.2,1.22],[1.64,1.72],[1.86,1.87],[2.0,2.02],[2.4,2.4],[2.51,2.55],[2.8,2.82],[3.02,3.09],[3.17,3.24],[3.82,3.86],[3.97,4.02],[4.08,4.17],[4.33,4.45],[4.55,4.82],[4.73,5.2],[5.57,6.05],[5.68,6.21],[5.86,6.47],[6.0,6.74],[6.51,7.23],[6.66,7.38],[7.17,7.89],[7.5,8.39],[7.57,8.54],[8.04,8.93],[8.77,9.66],[9.39,10.15],[9.53,10.42],[9.64,10.57],[9.75,10.84]]];
const MAPY = D.map((dl, i) => { const M = [[0, 0]]; for (const [r, p] of (KOTW?.[i] || [])) if (r > M[M.length - 1][0] + .05 && r < dl && p < DP[i]) M.push([r, p]); M.push([dl, DP[i]]); return M; });
const T = (n, t) => { const M = MAPY[n - 1]; if (t > DP[n - 1]) return S0[n - 1] + D[n - 1] + t - DP[n - 1]; let i = 0; while (i < M.length - 2 && t > M[i + 1][1]) i++; const [r0, p0] = M[i], [r1, p1] = M[i + 1]; return S0[n - 1] + r0 + (r1 - r0) * (t - p0) / (p1 - p0); };

// ---------- kamera: klucze Hermite'a [czas, pozycja, cel] ----------
const herm = (K, g, j) => {
  let i = 0; while (i < K.length - 2 && g > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], h = b[0] - a[0], u = Math.max(0, Math.min(1, (g - a[0]) / h));
  const nach = (p, q, k) => (q[j][k] - p[j][k]) / (q[0] - p[0]);
  const styczna = (m, k) => { if (m <= 0 || m >= K.length - 1) return 0; const d0 = nach(K[m - 1], K[m], k), d1 = nach(K[m], K[m + 1], k); return d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1); };
  const u2 = u * u, u3 = u2 * u;
  return a[j].map((v, k) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * styczna(i, k) + (-2 * u3 + 3 * u2) * b[j][k] + (u3 - u2) * h * styczna(i + 1, k));
};
let KL = null;
const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];

window.RYBY_SWIAT = true;
const PORA = { ...ZIMA_LOD, wodaC: '#7cc6d6', wodaG: '#4a93ad', wodaK: .055 };
const P = [-7, -1], TH = [P[0] - 1.35, P[1] - .1];         // przerębel wędkarza i przerębel z łańcuchem termometrów (nad głęboką wodą, dno ok. 6,5 m)
const YB = () => TEREN(P[0], P[1]);
const KH = [P[0] + 1.2, -1.6, P[1] - .9];                  // środek stada karpi (sc. 8)
const Q = () => [P[0] - .6, YB(), P[1]];                   // miejsce akcji przy dnie
const QT = () => [P[0] + .1, YB(), P[1] - .1];

// kierunek ryby z ograniczoną prędkością obrotu (kąt toru uśredniony w oknie czasu)
function gladkiKat(kier, od, doT, okno = .75) { const F = 30, N = Math.ceil((doT - od) * F), A = []; let p = null;
  for (let i = 0; i <= N; i++) { const [dx, dz] = kier(od + i / F); let a = Math.atan2(dz, dx); if (p !== null) a = p + Math.atan2(Math.sin(a - p), Math.cos(a - p)); A.push(p = a); }
  const W = Math.round(okno * F), sr = X => X.map((_, i) => { let q = 0; for (let j = -W; j <= W; j++) q += X[Math.max(0, Math.min(N, i + j))]; return q / (2 * W + 1); }), B = sr(sr(A));
  return g => { const u = Math.max(0, Math.min(N - 1e-6, (g - od) * F)), i = Math.floor(u); return B[i] + (B[i + 1] - B[i]) * (u - i); }; }

// drobne cząstki (woda zimna / ciepła, tlen, śnieg) – InstancedMesh bez tuszu
function chmura(N, poz, { kolor = '#9fe0ff', r = .02, op = .8 } = {}) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshBasicMaterial({ color: kolor, transparent: true, opacity: op, depthWrite: false, fog: false }), N); m.layers.set(NOINK); m.frustumCulled = false; m.renderOrder = 6; add(m, 0, 0, 0);
  const los = Array.from({ length: N }, () => [window.losuj(), window.losuj(), window.losuj(), window.losuj()]), M = new THREE.Matrix4(), q = new THREE.Quaternion(), S = V3(1, 1, 1), p3 = V3();
  anim.push(g => { for (let i = 0; i < N; i++) { const p = poz(g, i, los[i]); if (!p) M.makeScale(0, 0, 0); else { p3.set(p[0], p[1], p[2]); S.setScalar(p[3] ?? 1); if (p[4]) S.x *= p[4]; if (p[5]) S.y *= p[5]; M.compose(p3, q, S); } m.setMatrixAt(i, M); } m.instanceMatrix.needsUpdate = true; });
  return m; }

// punkt na rybie (ułamki długości od pyska) śledzony w świecie – dla przypnij()
function naRybie(r, fx, fy) { const o = new THREE.Object3D(), A = r.userData.ryba.anat;
  anim.push(() => { r.updateMatrixWorld(true); o.position.copy(r.userData.wnetrze.localToWorld(V3(A.pysk[0] + fx * A.Lb, A.pysk[1] + fy * A.Lb, 0))); }); return o; }
const podpis = (r, t, dx, dy, od, doT, fx = -.45, fy = .06) => { if (!r) return; wskaz(t, 0, 0, 0, dx, dy, 'z', od, doT); przypnij(naRybie(r, fx, fy), [0, 0, 0]); };

// termometr na lince (3D): biała tabliczka, szklana rurka, czerwony słupek o wysokości zależnej od temperatury
function termometr(t) { const g = new THREE.Group(), M = (geo, k, x, y, z) => { const m = new THREE.Mesh(geo, toon(k)); m.position.set(x, y, z); g.add(m); return m; };
  M(new THREE.CapsuleGeometry(.062, .2, 6, 16).scale(1, 1, .35), '#fffdf4', 0, 0, 0); const h = .035 + .17 * t / 4;
  M(new THREE.CylinderGeometry(.013, .013, h, 10), '#e0263b', 0, -.09 + h / 2, .026); M(new THREE.SphereGeometry(.027, 14, 10), '#e0263b', 0, -.1, .022);
  for (let i = 0; i <= 4; i++) M(new THREE.BoxGeometry(.022, .005, .004), '#241726', .036, -.055 + .17 * i / 4, .024);
  otoczka(g, .007); return g; }
const TERM = () => { const b = YB(); return [[-.42, 0, '0 °C'], [-1.7, 2, '2 °C'], [-3.2, 3, '3 °C'], [-4.7, 3.5, '3,5 °C'], [b + .42, 3.9, 'prawie 4 °C']]; };

// =====================================================================================================
// ZIMA
// =====================================================================================================
const KIER = -Math.PI / 2 + .62;   // wędkarz siedzi ZA linią przekroju lodu (skos do kamery), żeby krawędź lodu nie przechodziła przez skrzynkę ani buty
const stado = g => { const w = Math.max(0, g - T(9, 0)); return [KH[0] - .3 * w * w / (w + 3), KH[1] + .05 * Math.sin(.5 * g), KH[2] + .25 * Math.sin(.21 * g)]; };
function kluczeZima() {
  const b = YB(), [px, pz] = P, [tx, tz] = TH, [cx, , cz] = stado(T(8, 9)), e9 = stado(T(9, 11)), q = QT();
  return [
    [T(1, 0), [px - 1.2, 1.35, pz + 3.5], [px + .75, .62, pz]],                       // 1: wędkarz przy przerębli
    [T(1, 1.1), [px - 1.05, 1.2, pz + 3.2], [px + .65, .5, pz]],
    [T(1, 2.0), [px - .5, -1.3, pz + 2.6], [px - .05, -1.7, pz]],                      //    nurek za żyłką
    [T(1, 3.2), [px - .55, b + .95, pz + 1.75], [px - .2, b + .62, pz]],
    [T(2, .3), [px - .5, b + .93, pz + 1.65], [px - .2, b + .62, pz]],                //  2: okoń, potem pod sam lód i w dół wzdłuż termometrów
    [T(2, 1.6), [tx - .2, -1.05, tz + 2.5], [tx - .22, -.85, tz]],
    [T(2, 2.9), [tx - .2, -1.1, tz + 2.45], [tx - .22, -.9, tz]],
    [T(2, 6.4), [tx - .2, b + 1.0, tz + 2.3], [tx - .24, b + .5, tz]],
    [T(2, 12), [tx - .15, b + .95, tz + 2.25], [tx - .22, b + .24, tz]],
    [T(3, 1.5), [q[0], b + .95, q[2] + 2.5], [q[0], b + .3, q[2]]],                    // 3: tablica – ryby nad nią
    [T(3, 15.2), [q[0] + .3, b + .95, q[2] + 2.4], [q[0] + .25, b + .3, q[2]]],
    [T(5, 0), [px - .75, .1, pz + 2.3], [px - .35, .05, pz]],                          // 5: przekrój lodu (pół na pół)
    [T(5, 4.6), [px - .65, .02, pz + 2.1], [px - .3, -.02, pz]],
    [T(5, 7.4), [q[0] - .2, b + .75, q[2] + 2.3], [q[0], b + .42, q[2]]],
    [T(5, 12.2), [q[0], b + .8, q[2] + 2.2], [q[0] + .1, b + .42, q[2]]],
    [T(6, 1.5), [q[0], b + .95, q[2] + 2.5], [q[0], b + .3, q[2]]],                    // 6: tablica
    [T(6, 16.4), [q[0] + .35, b + 1.0, q[2] + 2.4], [q[0] + .3, b + .32, q[2]]],
    [T(7, 1.6), [q[0] + .2, b + .95, q[2] + 2.05], [q[0], b + .5, q[2]]],              // 7: tempo organizmu
    [T(7, 19), [q[0] - .1, b + .92, q[2] + 1.9], [q[0], b + .48, q[2]]],
    [T(8, 1.0), [q[0] + .3, b + .8, q[2] + 2.6], [q[0] + .5, b + .45, q[2]]],           // 8: puste dno → w górę do stada
    [T(8, 3.6), [q[0] + .8, b + .8, q[2] + 2.6], [q[0] + 1.0, b + .5, q[2]]],
    [T(8, 5.9), [cx, KH[1] - .55, cz + 3.5], [cx, KH[1] - .12, cz]],
    [T(8, 14.9), [cx + .1, KH[1] - .35, cz + 3.2], [cx, KH[1] - .15, cz]],
    [T(9, 11), [e9[0] + .2, KH[1] - .35, e9[2] + 3.2], [e9[0], KH[1] - .15, e9[2]]],    // 9: za stadem
    [T(10, 2.6), [q[0] - .2, b + .9, q[2] + 2.4], [q[0], b + .55, q[2]]],              // 10: dno i tlen
    [T(10, 19), [q[0] + .2, b + .85, q[2] + 2.25], [q[0] + .1, b + .5, q[2]]],
    [T(11, 2), [q[0] + .1, b + 1.35, q[2] + 2.7], [q[0], b + .95, q[2]]],              // 11: okonie
    [T(11, 12.2), [q[0] - .2, b + 1.3, q[2] + 2.6], [q[0], b + .9, q[2]]],
    [T(12, 2.4), [px - .4, b + .75, pz + 2.1], [px - .1, b + .4, pz]],                 // 12: przynęta przy dnie → 1,5 m pod lodem → nad lód → grubość lodu
    [T(12, 5.8), [px - .4, -1.6, pz + 2.2], [px - .1, -1.95, pz]],
    [T(12, 6.8), [px - .5, -1.35, pz + 2.3], [px - .1, -1.5, pz]],
    [T(12, 8.3), [px - 2.2, 3.0, pz + 5.0], [px + .15, -.35, pz]],
    [T(12, 11.4), [px - 2.5, 3.1, pz + 5.2], [px + .1, -.4, pz]],
    [T(12, 13.0), [tx + .1, .28, tz + 1.05], [tx + .03, -.12, tz]],
    [T(12, 15.0), [tx + .1, .27, tz + 1.0], [tx + .03, -.12, tz]],
    [T(13, 2.2), [q[0] - .2, b + .95, q[2] + 2.3], [q[0], b + .3, q[2]]],              // 13: zapowiedź
    [T(13, 14.4), [q[0] + .1, b + .85, q[2] + 2.05], [q[0], b + .22, q[2]]],
  ];
}
// przekroje lodu, gdy kamera przez niego przechodzi
const ciecie = g => { for (const [[x, z], a, b, c, d] of [[P, -1, 0, T(1, 2.1), T(1, 2.9)], [TH, T(2, .5), T(2, 1.2), T(2, 3.8), T(2, 4.8)], [P, T(4, 14), T(5, 0) - .2, T(5, 5.6), T(5, 6.6)], [P, T(12, 5.9), T(12, 6.6), T(12, 7.6), T(12, 8.2)], [TH, T(12, 11.7), T(12, 12.4), T(13, .6), T(13, 1.4)]])
  if (g >= a && g <= d) return { x, z, kier: 0, gl: przekrojGl(g, a, b, c, d) }; return null; };

// OKŁADKA (?okladka=pion | poziom): wędkarz na lodzie, pod nim okoń podpływa do mormyszki (prawdziwe modele w scenie)
const OKL = { pion: { kam: [[P[0] + .25, .75, P[1] + 5.9], [P[0] + .42, .75, P[1]]], przyneta: -.62, okon: [.72, -.45, 1.3, .72] },
  kiwanie: { kam: [[P[0] + .12, .3, P[1] + 1.75], [P[0] + .12, .13, P[1]]], przyneta: -.45 },   // próba prowadzenia mormyszki: kiwok, żyłka i przynęta w jednym kadrze
  poziom: { kam: [[P[0] - .15, .4, P[1] + 5.5], [P[0] - .15, .3, P[1]]], przyneta: -.95, okon: [1.22, -.52, 1.6, .8] } }[new URLSearchParams(location.search).get('okladka')];
function okladkaRyby() { const [px, pz] = P, [x, y, z, h] = OKL.okon, st = (r, x, y, z) => { r.userData.ruch = () => ({ x, y, z, patrzNa: [x - 20, z + .5] }); };
  st(postaw(okon3d(h), px + x, y, pz + z), px + x, y, pz + z);
  [[1.5, -1.3, -.9, .13], [.9, -1.5, -1.2, .12], [-.9, -1.25, -1.1, .12], [-.4, -1.55, -.8, .13]].forEach(([a, b, c, k]) => st(postaw(plotka3d(k), px + a, b, pz + c), px + a, b, pz + c)); }

function ZIMA(n) {
  const [px, pz] = P, [tx, tz] = TH;
  ZIMOWE_JEZIORO(PORA, { przereble: [[px, pz, .075, { czysta: true, kier: .6 }], [tx, tz, .075, { czysta: true, kier: 2.4 }], [px - 2.7, pz - 1.4, .075], [px + 2.3, pz - 2.2, .075], [px - .6, pz - 2.7, .075], [px + 3.6, pz - .3, .075]] });
  ujecie(S0[n - 1]); KL = kluczeZima(); const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: OKL ? () => OKL.kam : CAM });
  anim.push(g => przekrojLodu(OKL ? { x: px, z: pz, kier: 0, gl: 9 } : ciecie(g))); ustawSufit(LOD_D);
  const b = YB(), q = QT();
  ustawObszar(px, pz); babelki(18, LOD_D); mul(150); snieg();
  drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, q[0], q[2] - .3, { promien: 3, ziarno: 41 });
  kamien(px + 1.9, pz - 1.6, .6); kamien(px - 2.6, pz - 1.9, .45); kamien(px + 2.5, pz - 1.1, .35);
  // wędkarz na skrzynce przy przerębli
  const st = { mina: 'skupiony', glowaX: .24, korba: true, obrotyKorby: 0, ulozP: 'gora', ulozL: 'gw', chwytL: .9, chwytP: .95, chwytWedki: [-.04, .43, .24], kierWedki: [-.05, -.16, 1] };
  const w = postaw(wedkarz3d(1.9, { zima: true, siedzi: true, dlWedki: .3, kiwok: true, kierunek: KIER, st }), px + 1.6, LOD_G, pz);
  w.rotation.set(0, KIER, 0); { const po = w.userData.postac; for (let t = 0; t <= 4; t += .05) po.anim(t, po.st); w.updateMatrixWorld(true); const tip = po.czubek(); w.position.x += px - tip.x; w.position.z += pz - tip.z; }
  const sk = skrzynka(); sk.rotation.y = KIER; wstaw(sk, w.position.x + .08, w.position.z, { y: LOD_G, cienie: false });
  const sw = tnijZLodem(swider()); for (const o of [sk, sw]) o.traverse(m => { if (m.isMesh) m.layers.set(POSTACIE); });   // bez tuszu świata – cienkie części nie robią się czarne
  if (OKL?.okon) wstaw(sw, px - 1.05, pz - 1.9, { y: LOD_G, rot: .25, cienie: false });
  // mormyszka: przy dnie; w sc. 12 wędkarz podnosi ją do 1,5 m pod lodem (kręci korbką)
  const yM = g => OKL ? OKL.przyneta : lerp(b + .32, -1.6, sm((g - T(12, 2.6)) / 3.4)) ;
  const kr = g => { st.obrotyKorby = n === 12 && g > T(12, 2.6) && g < T(12, 5.9) ? 1.6 : 0; }; anim.push(kr);
  zylka(w, g => [px, yM(g), pz], false, { typ: 'mormyszka', dl: .1, ochotka: 3, otwor: P, kiw: kiwanie(w.userData.postac, { waga: g => 1 - sm((g - T(12, 1.9)) / .6) * (1 - sm((g - T(12, 6.1)) / .6)) }) });
  // łańcuch termometrów w drugiej przerębli
  if (n < 12 && !OKL) { const linka = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, 1, 6), toon('#33363d')); linka.scale.y = -b - .3; add(linka, tx, (b + .3) / 2, tz - .02);
  TERM().forEach(([y, t, txt], i) => { add(termometr(t), tx, y, tz); if (n === 2) { const od = [2.0, 3.9, 4.7, 5.3, 6.0][i]; wskaz(txt, tx - .07, y, tz, -230, 0, i < 1 ? 'n' : 'z', od, [4.1, 5.5, 6.1, 6.9, 99][i]); } }); }
  if (n === 12 || n === 13) { const mi = miarka({ hak: 'bok' }); mi.traverse(m => { if (m.isMesh) m.layers.set(POSTACIE); }); wstaw(mi, tx + .055, tz + .02, { y: LOD_D - .005, rot: 0, cienie: false }); }
  if (OKL) { if (OKL.okon) okladkaRyby(); } else RYBY(n);
}

const wejscie = t => { const v = Math.max(0, t / 3.3); return 1 - Math.pow(1 - Math.min(1, v - .13 * (1 - Math.exp(-v / .13))), 2.2); };
// ---------- ryby: każda wpływa przy swoim słowie; stan zależy tylko od czasu filmu ----------
function RYBY(n) {
  const b = YB(), QB = QT(), wSc = (od, doT) => S0[n - 1] < doT && S0[n] > od;
  const gosc = (mk, od, doT, { q = QB, x = 0, y = .4, z = 0, kier = 1, f = 0, dryf = .03, dal = 2.6 } = {}) => { od -= 2.1; if (!wSc(od, doT + 3.5)) return null;
    const wej = g => wejscie(g - od);   // wejście: łagodny start, długie dopłynięcie
    const fn = g => { const w = Math.max(0, g - doT), u2 = wej(g);
      return [q[0] + kier * (-dal + (dal + x * kier) * u2 + dryf * (g - od) + .75 * w * w / (w + .8)), q[1] + y + .025 * Math.sin(.9 * g + f), q[2] + z + .05 * Math.sin(.35 * g + f)]; };
    const r = postaw(mk(), ...fn(S0[n - 1]));
    r.userData.ruch = g => { const a = fn(g), c = fn(g + .35), dx = c[0] - a[0], dz = c[2] - a[2]; return { x: a[0], y: Math.min(-.35, Math.max(TEREN(a[0], a[2]) + .16, a[1])), z: a[2], patrzNa: [a[0] + 20 * (dx + .03 * kier), a[2] + 20 * dz] }; };
    return r; };
  // 1–2: okoń podpływa do mormyszki przy dnie i przy niej zostaje
  const ok1 = gosc(() => okon3d(.23), T(1, 2.0), T(2, 10.5), { q: [P[0], b, P[1]], x: -.42, y: .5, z: .02, dryf: .012 });
  gosc(() => okon3d(.17), T(1, 4.2), T(2, 9), { q: [P[0], b, P[1]], x: .62, y: .92, z: -.7, kier: -1, f: 2, dryf: .03 });
  // 2: płocie w połowie głębokości (mijane przez kamerę)
  for (let i = 0; i < 4; i++) gosc(() => plotka3d(.1 + .012 * i), T(2, 3.4) + .35 * i, T(2, 9), { q: [TH[0], -3.4, TH[1]], x: .75 + .3 * (i % 2), y: .3 * i - .4, z: -.6 - .25 * i, kier: i % 2 ? 1 : -1, f: i * 1.7, dryf: .05 });
  gosc(() => okon3d(.22), T(2, 7.4), T(2, 11.6), { q: [TH[0], b, TH[1]], x: -.55, y: .72, z: .1, f: 1, dryf: .01 });
  // 3: leszcze i płoć nad tablicą
  gosc(() => leszcz3d(.21), T(3, 1.2), T(3, 13), { x: -.12, y: .7, z: .4, f: 1, dryf: .02 });
  // 5: lin przy dnie w ciepłej wodzie
  const lin5 = gosc(() => lin3d(.19), T(5, 7.2), T(6, 1), { x: -.1, y: .42, z: .4, dryf: .02 }); void lin5;
  if (n === 5) { chmura(230, (g, i, r) => { const per = 4.5, t = ((g + r[3] * per * 3) % per) / per, on = sm((g - T(5, 5.8)) / 1); if (on <= 0) return null; const x = QB[0] + (r[0] - .5) * 3.6, z = QB[2] + (r[1] - .65) * 2.4; return [x + .04 * Math.sin(3 * t * 6 + i), TEREN(x, z) + .02 + .55 * t, z, on * Math.sin(Math.PI * t)]; }, { kolor: '#ffb648', r: .015, op: .85 });
    chmura(150, (g, i, r) => { const x = P[0] - 2.6 + ((r[0] * 5.4 + g * (2.6 + r[1])) % 5.4); return [x, .16 + r[2] * 1.1, P[1] - .3 - 1.6 * r[3], 1, 6]; }, { kolor: '#ffffff', r: .008, op: .9 }); }   // zawieja nad lodem
  // 6: płocie i leszcz nad tablicą
  for (let i = 0; i < 4; i++) gosc(() => plotka3d(.11 + .01 * i), T(6, 1.6) + .4 * i, T(6, 15) + .2 * i, { x: -.6 + .36 * i, y: .7 + .07 * ((i * 2) % 3), z: -.25 - .2 * i, f: i * 2.1, dryf: .025 });
  // 7: lin (temperatura ciała = woda), potem karaś
  const li7 = gosc(() => lin3d(.21), T(7, 2.2), T(7, 10.6), { x: -.02, y: .62, z: .4, dryf: .018 }); if (n === 7) podpis(li7, 'ciało ma temperaturę wody', 40, -210, 3.8, 6.0, -.4, .05);
  const ka7 = gosc(() => karas3d(.25), T(7, 12.0), T(8, .4), { x: .02, y: .62, z: .4, kier: -1, dryf: .015 }); if (n === 7) podpis(ka7, 'karaś', -40, -210, 12.2, 15.0);
  // 8–9: stado karpi pod lodem
  if (n === 8 || n === 9 || n === 10) { const U = [[0, 0, 0], [-.85, .22, -.5], [.8, -.14, -.35], [-.3, .4, -1.0], [.35, -.42, .15], [-1.1, -.3, .1], [1.15, .3, -.9], [-.6, -.5, -.8], [.2, .16, -1.5], [1.5, -.2, -1.4], [-1.6, .1, -1.2]];
    U.forEach(([dx, dy, dz], i) => { const v = .19 + .02 * (i % 4), f = i * 2.39, poz = g => { const c = stado(g); return [c[0] + dx + .26 * Math.sin(v * g + f), c[1] + dy + .04 * Math.sin(.7 * g + f), c[2] + dz + .2 * Math.cos(v * g + f)]; };
      const kt = gladkiKat(g => { const a = poz(g - .3), c = poz(g + .3); return [c[0] - a[0] - .1, c[2] - a[2]]; }, S0[7] - 1, S0[10] + 1, 1.1), r = postaw(karp3d(.26 + .02 * (i % 4)), ...poz(S0[n - 1]));
      r.userData.ruch = g => { const p = poz(g), a = kt(g); return { x: p[0], y: p[1], z: p[2], patrzNa: [p[0] + 20 * Math.cos(a), p[2] + 20 * Math.sin(a)] }; }; }); }
  if (n === 8 || n === 9) { const xL = KH[0] - .28, zL = KH[2] + .75, y1 = LOD_D - 1.5, mm = new THREE.MeshBasicMaterial({ color: '#ffd400', fog: false, transparent: true }), gg = new THREE.Group();   // miarka: od spodu lodu 1,5 m w dół
    const li = new THREE.Mesh(new THREE.BoxGeometry(.018, 1.5, .018), mm); li.position.set(xL, LOD_D - .75, zL); gg.add(li); for (const y of [LOD_D - .02, y1]) { const k = new THREE.Mesh(new THREE.BoxGeometry(.2, .018, .018), mm); k.position.set(xL, y, zL); gg.add(k); }
    add(gg, 0, 0, 0); anim.push(g => { const k = sm((g - T(8, 9.3)) / .7) * (1 - sm((g - S0[8] - .15) / .7)); gg.visible = k > .01; gg.scale.y = Math.max(.001, k); gg.position.y = LOD_D * (1 - k); }); if (n === 8) etykieta('1,5 m', xL + .24, LOD_D - .8, zL, 'z', 9.6, 99); }
  // 10: leszcz przy dnie; gdy tlenu ubywa, podnosi się wyżej
  { const od = T(10, 2.2) - 2.1, doT = T(11, .6); if (wSc(od, doT + 3) && n >= 10) { const fn = g => { const u = wejscie(g - od), w = Math.max(0, g - doT), h = sm((g - T(10, 14.6)) / 3.2); return [QB[0] - 3 + 2.75 * u + .035 * (g - od) + .75 * w * w / (w + .8), QB[1] + .6 + .28 * h + .02 * Math.sin(g), QB[2] + .4 + .1 * Math.sin(.3 * g)]; };
    const r = postaw(leszcz3d(.24), ...fn(S0[n - 1])); r.userData.ruch = g => { const a = fn(g), c = fn(g + .35); return { x: a[0], y: a[1], z: a[2], patrzNa: [a[0] + 20 * (c[0] - a[0] + .03), a[2] + 20 * (c[2] - a[2])] }; }; } }
  if (n === 10) chmura(420, (g, i, r) => { const y = .06 + 1.9 * r[1], zn = sm((g - T(10, 11.8) - 3.4 * y) / 1.8), on = sm((g - T(10, 3.0) - 1.2 * r[3]) / .6); if (on * (1 - zn) <= .01) return null; const x = QB[0] + (r[0] - .5) * 3.8, z = QB[2] + (r[2] - .85) * 2.8; return [x + .05 * Math.sin(.6 * g + i), QB[1] + y + .04 * Math.sin(.8 * g + 2 * i), z, on * (1 - .96 * zn)]; }, { kolor: '#e4fbff', r: .017, op: .95 });
  // 11: okonie – pływają żwawiej, gdy jaśniej; nocą zwalniają (faza ruchu całkowana z jasności)
  if (n >= 10 && n <= 12) { const fz = g => { const t = g - T(11, 0), a = T(11, 9.7) - T(11, 0); return .5 * t - (t > a ? .38 * (t - a) * (t - a) / (t - a + 1) : 0); };
    [[-.05, .92, .5, .5, .28, 0], [.05, 1.1, .35, .55, .25, 1.7], [0, .72, .55, .45, .25, 3.2], [0, 1.08, -.7, .8, .35, 4.7]].forEach(([x, y, z, rx, rz, f], i) => { const krag = g => { const a = fz(g) * (1 - .06 * i) + f; return [QB[0] + x + rx * Math.cos(a) - 3.4 * (i < 2 ? -1 : 1) * (1 - wejscie(g - T(11, 0) + 1.7 - .3 * i)), QB[1] + y + .14 + .05 * Math.sin(a * 1.7), QB[2] + z + rz * Math.sin(a)]; };
      // na początku sc. 12 okonie rozpływają się: z toru po stycznej, łagodnym łukiem w bliższą stronę
      const tE = T(12, .1), kE = krag(tE), kF = krag(tE + .05), h0 = Math.atan2(kF[2] - kE[2], kF[0] - kE[0]), v0 = Math.hypot(kF[0] - kE[0], kF[2] - kE[2]) / .05, h1 = Math.cos(h0) > 0 ? -.15 : (h0 > 0 ? Math.PI + .15 : -Math.PI + .15);
      const poz = g => { if (g <= tE) return krag(g); const p = [...kE], N = Math.round(Math.min(16, g - tE) * 60); for (let q = 0; q < N; q++) { const t = q / 60, h = lerp(h0, h1, sm(t / 1.6)), v = v0 + .55 * sm(t / 1.8); p[0] += Math.cos(h) * v / 60; p[2] += Math.sin(h) * v / 60; } return p; };
      const r = postaw(okon3d(.2 + .015 * i), ...poz(S0[n - 1])); r.userData.ruch = g => { const p = poz(g), a = poz(g - .15), c = poz(g + .15); return { x: p[0], y: p[1], z: p[2], patrzNa: [p[0] + 60 * (c[0] - a[0]), p[2] + 60 * (c[2] - a[2])] }; }; }); }
  // 12: karpie wyżej w toni przy podniesionej przynęcie; 13: karp (zapowiedź RN07)
  gosc(() => karp3d(.26), T(12, 4.6), T(12, 11), { q: [P[0], -1.6, P[1]], x: -.5, y: .28, z: -.35, dryf: .02 }); gosc(() => karp3d(.22), T(12, 5.2), T(12, 11), { q: [P[0], -1.6, P[1]], x: .55, y: .06, z: -.9, kier: -1, dryf: .03, f: 2 });
  const lz13 = gosc(() => plotka3d(.13), S0[12] + .2, T(13, 3.6), { x: .25, y: .75, z: -.2 }); void lz13;
  const ka13 = gosc(() => karp3d(.27), T(13, 4.4), T(13, 40), { x: -.02, y: .5, z: .05, kier: 1, dryf: .008 }); void ka13;
}

// =====================================================================================================
// JESIEŃ (sc. 4): stygnąca woda opada, wiatr miesza, potem najzimniejsza zostaje na górze i zamarza
// =====================================================================================================
const AK = [-9, 1];
function JESIENNE(n) {
  nowaScena({ ...JESIEN, wodaC: '#5fb7c4', wodaG: '#246a82', wodaK: .075, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const [ax, az] = AK, b = TEREN(ax, az);
  KL = [[T(4, 0), [ax, .5, az + 3.2], [ax, .25, az - 3]], [T(4, 1.4), [ax, .1, az + 3], [ax, -.05, az - 1]], [T(4, 3.4), [ax + .1, -1.2, az + 3.1], [ax, -1.35, az - .5]], [T(4, 6.4), [ax + .2, b + 1.5, az + 3.1], [ax, b + 1.1, az - .5]],
    [T(4, 9.4), [ax, -2.2, az + 3.4], [ax, -2.1, az - .5]], [T(4, 12.4), [ax - .1, -.35, az + 2.9], [ax, -.42, az - .5]], [T(4, 14.0), [ax - .1, .55, az + 2.9], [ax, -.1, az - 1]], [T(4, 15.6), [ax - .1, .8, az + 2.9], [ax, -.15, az - 1]]];
  const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); ustawObszar(ax, az); babelki(14); mul(120); promienie(5, .22);
  // zimne porcje wody: smugi opadające od powierzchni do dna, potem krążenie w całej toni (wiatr); po ostygnięciu – cienka zimna warstwa u góry
  const t0 = T(4, 2.0), tG = T(4, 10.6), H0 = -b - .2;
  chmura(1000, (g, i, r) => { const kol = i % 9, x0 = ax - 2.6 + .65 * kol, per = 6.5 + 2 * r[3], u = ((g - t0) / per + r[0]) % 1, on = sm((g - t0 - 1.5 * r[0]) / .8), konc = sm((g - tG + .8 - 1.2 * r[1]) / 1.6); if (on <= 0) return null;
    const dol = u < .62 ? u / .62 : 1 - (u - .62) / .38, x = x0 + .22 * (r[1] - .5) + (u < .62 ? .12 : .34) * Math.sin(5 * u + kol) + .3 * Math.sin(.4 * g + kol), z = az - .9 + 1.6 * (r[2] - .5), y = -.12 - H0 * dol * (.75 + .25 * r[2]);
    return [x, Math.max(y, TEREN(x, z) + .08), z, on * (1 - konc) * Math.min(1, 8 * u) * Math.min(1, 8 * (1 - u)), u < .62 ? 1 : 3.5, u < .62 ? 5 : 1]; }, { kolor: '#d8f6ff', r: .0125, op: .85 });
  chmura(700, (g, i, r) => { const on = sm((g - tG - 1.5 * r[3]) / 1); if (on <= 0) return null; return [ax - 3 + 6 * r[0] + .1 * Math.sin(.5 * g + i), -.05 - .42 * r[1] * r[1], az - 2.6 + 3.6 * r[2], on, 3]; }, { kolor: '#e8fbff', r: .013, op: .9 });
  // lód: rośnie od brzegów pola widzenia (kry łączą się w taflę)
  const lod = new THREE.Group(), mL = new THREE.MeshBasicMaterial({ color: '#f4fbff', fog: false });
  const kry = []; for (let i = 0; i < 46; i++) { const N = 7, sh = new THREE.Shape(), rr = .42 + .3 * window.losuj(); for (let k = 0; k <= N; k++) { const a = k / N * 6.2832, q = rr * (.85 + .3 * Math.abs(Math.sin(k % N * 2.3 + i))); k ? sh.lineTo(q * Math.cos(a), q * Math.sin(a)) : sh.moveTo(q * Math.cos(a), q * Math.sin(a)); } const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .035, bevelEnabled: false }).rotateX(-Math.PI / 2), mL); m.position.set(ax - 3.4 + 6.8 * window.losuj(), -.004 + .0007 * (i % 9), az - 5.2 + 6.6 * window.losuj()); m.renderOrder = 4; m.layers.set(NOINK); const kr = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 30), new THREE.LineBasicMaterial({ color: '#7fb4d2', fog: false })); kr.renderOrder = 5; kr.layers.set(NOINK); m.add(kr); lod.add(m); kry.push([m, window.losuj()]); }
  add(lod, 0, 0, 0); anim.push(g => kry.forEach(([m, r]) => { const k = sm((g - T(4, 13.4) - .7 * r) / .9); m.visible = k > .01; m.scale.set(Math.max(.01, k), 1, Math.max(.01, k)); }));
  // liście na wodzie, pchane wiatrem
  const lsh = new THREE.Shape(); lsh.moveTo(-.06, 0); lsh.quadraticCurveTo(0, .05, .07, 0); lsh.quadraticCurveTo(0, -.05, -.06, 0); const lis = new THREE.ShapeGeometry(lsh).rotateX(-Math.PI / 2); for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(lis, new THREE.MeshBasicMaterial({ color: ['#d98a2b', '#c4572a', '#e3b23c'][i % 3], side: THREE.DoubleSide })); const x0 = 7 * window.losuj(), z0 = az - 4 + 5.4 * window.losuj(), f = 6 * window.losuj(); add(m, 0, 0, 0); m.layers.set(NOINK); m.renderOrder = 6; anim.push(g => { m.position.set(ax - 3.5 + (x0 + .35 * (g - S0[3]) * (1 - .9 * sm((g - T(4, 13)) / 1))) % 7, .045 + .008 * Math.sin(2 * g + f), z0 + .1 * Math.sin(.7 * g + f)); m.rotation.y = f + .3 * Math.sin(.5 * g + f); }); }
  // ryby: płocie i okoń w toni, leszcz przy dnie
  const plynie = (r, f) => { r.userData.ruch = g => { const a = f(g), c = f(g + .3); return { x: a[0], y: a[1], z: a[2], patrzNa: [a[0] + 20 * (c[0] - a[0]), a[2] + 20 * (c[2] - a[2])] }; }; };
  const s0 = S0[3];
  for (let i = 0; i < 5; i++) { const f = g => [ax - 2.4 + .3 * i + (.3 + .02 * i) * (g - s0 - 1), -1.5 - .16 * (i % 3) + .04 * Math.sin(g + i), az + .7 - .32 * i + .15 * Math.sin(.5 * g + i)]; plynie(postaw(plotka3d(.15 + .01 * (i % 3)), ...f(s0)), f); }
  { const f = g => [ax + 2.6 - .34 * (g - s0 - 3), b + .75 + .04 * Math.sin(.8 * g), az + .5 + .1 * Math.sin(.4 * g)]; plynie(postaw(leszcz3d(.26), ...f(s0)), f); }
  { const f = g => [ax - 2.8 + .36 * (g - s0 - 6.5), -2.0 + .05 * Math.sin(g), az + .6 + .12 * Math.sin(.5 * g)]; plynie(postaw(okon3d(.24), ...f(s0)), f); }
}

const UJECIE = n => n === 4 ? JESIENNE(n) : ZIMA(n);

// ---------- napisy i tablice (własne ikony SVG) ----------
const zr = t => `<div class="zrodlo3d" data-od=".3">Źródło: ${t}</div>`;
const I = n => `<img src="/atlas3d/ikony/${n}.svg">`;
const R = (ik, t, s, od) => `<div data-od="${od}">${I(ik)}<div>${t}${s ? `<small>${s}</small>` : ''}</div></div>`;

// masa 1 litra czystej wody (g) co 1 °C, 0–10 °C (gęstość: Wikipedia, Properties of water / wzór Kella)
const RO = [999.843, 999.902, 999.943, 999.967, 999.975, 999.967, 999.943, 999.905, 999.851, 999.784, 999.703];
const XW = t => 120 + t * 63, YW = r => 330 - (r - 999.68) / .3 * 262, roT = t => { const i = Math.min(9, Math.max(0, Math.floor(t))); const u = t - i, a = RO[Math.max(0, i - 1)], p = RO[i], q = RO[i + 1], c = RO[Math.min(10, i + 2)]; return p + .5 * u * (q - a + u * (2 * a - 5 * p + 4 * q - c + u * (3 * (p - q) + c - a))); };
const WYKRES = () => { let d = ''; for (let t = 0; t <= 10.001; t += .2) d += (d ? 'L' : 'M') + XW(t).toFixed(1) + ' ' + YW(roT(Math.min(9.999, t))).toFixed(1);
  return `<svg class="pan" viewBox="0 0 810 430" data-od=".9" data-do="7.5" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">
  <rect x="${XW(0)}" y="40" width="${XW(4) - XW(0)}" height="300" fill="#dff3ff"/><rect x="${XW(4)}" y="40" width="${XW(10) - XW(4)}" height="300" fill="#fff0cf"/>
  <path d="M${XW(0)} 40 V340 H770" fill="none" stroke="#241726" stroke-width="6"/><path d="${d}" fill="none" stroke="#2f6fd0" stroke-width="11"/>
  <path d="M${XW(4)} ${YW(RO[4])} V340" stroke="#241726" stroke-width="4" stroke-dasharray="4 12"/>
  ${[0, 2, 4, 6, 8, 10].map(t => `<text x="${XW(t)}" y="384" text-anchor="middle" fill="#241726">${t}°</text>`).join('')}
  <text x="50" y="196" text-anchor="middle" fill="#241726" transform="rotate(-90 50 196)">waga litra</text>
  <g id="kropla3"><circle r="22" fill="#ffd400" stroke="#241726" stroke-width="6"/></g></svg>`; };
const WAGA = `<svg class="pan" viewBox="0 0 810 430" data-od="7.6" font-family="Anton" stroke-linecap="round" stroke-linejoin="round" stroke="#241726" stroke-width="6">
  <path d="M405 120 L350 380 H460 Z" fill="#8d969e"/><path d="M290 392 H520" stroke-width="14"/>
  <g id="belka3"><path d="M150 120 H660" stroke-width="16" stroke="#241726"/><circle cx="405" cy="120" r="17" fill="#ffd400"/></g>
  ${[[150, '#ffd27a', '4 °C', '999,97 g', 'szalaL'], [660, '#bfe8ff', '0 °C', '999,84 g', 'szalaP']].map(([x, k, a, m, id]) => `<g id="${id}"><path d="M${x} 120 L${x - 74} 262 M${x} 120 L${x + 74} 262" stroke-width="4"/><path d="M${x - 98} 262 H${x + 98} L${x + 70} 288 H${x - 70} Z" fill="#c4cbd2"/>
    <path d="M${x - 48} 158 H${x + 48} V262 H${x - 48} Z" fill="#fff"/><path d="M${x - 45} 176 H${x + 45} V259 H${x - 45} Z" fill="${k}" stroke="none"/><text x="${x}" y="232" text-anchor="middle" fill="#241726" stroke="none">${a}</text><text x="${x}" y="336" text-anchor="middle" fill="#241726" stroke="none">${m}</text></g>`).join('')}
  <text x="405" y="70" text-anchor="middle" fill="#b3192b" stroke="none" font-size="50" style="font-size:50px">różnica 0,13 g</text></svg>`;
function animTablicy3() { anim.push(g => { const k = document.getElementById('kropla3'); if (!k) return; const t = g - S0[2];
  const tw = g < T(3, 5.4) ? lerp(10, 4, sm((g - T(3, 1.9)) / 3.3)) : lerp(4, 0, sm((g - T(3, 5.6)) / 1.5)); void t; k.setAttribute('transform', `translate(${XW(tw)} ${YW(roT(Math.min(9.99, tw)))})`);
  const a = 9 * sm((g - T(3, 9.0)) / 1.3) * (1 + .12 * Math.sin(5 * (g - T(3, 10.3))) * Math.exp(-1.6 * Math.max(0, g - T(3, 10.3)))), q = a * Math.PI / 180, dy = 255 * Math.sin(q), dx = 255 * (1 - Math.cos(q));
  document.getElementById('belka3').setAttribute('transform', `rotate(${-a} 405 120)`); document.getElementById('szalaL').setAttribute('transform', `translate(${dx} ${dy})`); document.getElementById('szalaP').setAttribute('transform', `translate(${-dx} ${-dy})`); }); }

// dwa jeziora w przekroju: małe i głębokie (0 → prawie 4 °C), duże i płytkie (wszędzie blisko 0 °C)
const JEZIORA = `<svg viewBox="0 0 810 640" font-family="Anton" stroke-linejoin="round" stroke-linecap="round">
  <defs><linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4f0ff"/><stop offset=".22" stop-color="#a9dbe6"/><stop offset=".5" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffb648"/></linearGradient><linearGradient id="gB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4f0ff"/><stop offset="1" stop-color="#b4e2f4"/></linearGradient></defs>
  <path d="M0 60 H810 V400 H0 Z M0 456 H810 V640 H0 Z" fill="#b8905c"/><g data-od="2.3"><path d="M50 60 Q86 90 96 220 Q104 380 235 380 Q366 380 374 220 Q384 90 420 60 Z" fill="url(#gA)" stroke="#241726" stroke-width="6"/><path d="M46 48 H424 V68 H46 Z" fill="#fff" stroke="#241726" stroke-width="5"/>
    <text x="235" y="116" text-anchor="middle" fill="#1d4f86">0 °C</text><text x="235" y="340" text-anchor="middle" fill="#7a3a00">prawie 4 °C</text>
    <text x="612" y="190" text-anchor="middle" fill="#fff" stroke="#241726" stroke-width="7" paint-order="stroke" style="font-size:52px">małe</text><text x="612" y="250" text-anchor="middle" fill="#fff" stroke="#241726" stroke-width="7" paint-order="stroke" style="font-size:52px">i głębokie</text></g>
  <g data-od="5.8"><path d="M30 456 Q90 470 130 520 Q170 552 405 552 Q640 552 680 520 Q720 470 780 456 Z" fill="url(#gB)" stroke="#241726" stroke-width="6"/><path d="M26 444 H784 V464 H26 Z" fill="#fff" stroke="#241726" stroke-width="5"/>
    <text x="405" y="522" text-anchor="middle" fill="#1d4f86" style="font-size:42px">prawie 0 °C</text><text x="405" y="614" text-anchor="middle" fill="#fff" stroke="#241726" stroke-width="7" paint-order="stroke" style="font-size:46px">duże i płytkie</text></g></svg>`;

const noc = () => anim.push(g => { const e = document.getElementById('noc'); if (e) e.style.opacity = (.85 * sm((g - T(11, 9.8)) / 1.2) * (1 - sm((g - S0[11]) / .9))).toFixed(3); });

const SC = {
  1: () => { UJECIE(1); return `<div class="chip" style="top:250px" data-od=".1" data-do="1.6">${I('termometr')}nad lodem −20 °C</div>
      <h1 style="top:250px" data-od="2.0">Pod lodem<br><span>o 24° cieplej?</span></h1>${zr('Yang i in. 2021, Geophys. Res. Lett. 48 · Properties of water (Wikipedia)')}`; },
  2: () => { UJECIE(2); return `<h1 style="top:250px" data-od=".15" data-do="2.2">Pod lodem<br><span>około zera</span></h1>
      <div class="chip" style="top:250px" data-od="2.75" data-do="4.2">im głębiej, tym cieplej</div>
      <div class="kafle2" style="top:1130px">
        <div class="sred" data-od="7.3"><span>Zimą</span><b>ciepło na dole</b><small>pod lodem ok. 0 °C</small></div>
        <div data-od="8.2"><span>Latem</span><b>ciepło u góry</b><small>na dole najchłodniej</small></div></div>
      ${zr('Yang i in. 2021 · Shi i in. 2026, PNAS 123(47) · Aquatic Sciences 2024 (jez. Massawippi); wartości pośrednie – przykład')}`; },
  3: () => { UJECIE(3); animTablicy3(); return `<h1 style="top:250px" data-od=".2" data-do="14.9">Woda ma<br><span>dziwny zwyczaj</span></h1>
      <div class="tablica" style="top:900px" data-od=".8"><div class="nag">Ile waży litr wody?</div><div class="pany">${WYKRES()}${WAGA}</div></div>
      ${zr('Properties of water (Wikipedia) – gęstość czystej wody')}`; },
  4: () => { UJECIE(4); return `<h1 style="top:250px" data-od=".5" data-do="4.0">Jesienią<br><span>woda opada</span></h1>
      <div class="chip" style="top:250px" data-od="4.3" data-do="6.5">${I('wiatr')}wiatr miesza aż do dna</div>
      <div class="chip" style="top:250px" data-od="7.4" data-do="9.9">${I('termometr')}całe jezioro: 4 °C</div>
      <h1 style="top:250px" data-od="10.8" data-do="14.0">Zimniejsza<br><span>zostaje u góry</span></h1>
      <h1 style="top:250px" data-od="14.2">I zamarza</h1>
      ${zr('Lake stratification (Wikipedia) · Shi i in. 2026, PNAS 123(47)')}`; },
  5: () => { UJECIE(5); return `<h1 style="top:250px" data-od=".4" data-do="5.2">Lód to<br><span>pokrywa</span></h1>
      <div class="chip" style="top:520px" data-od="2.2" data-do="5.2">${I('wiatr')}wiatr już nie miesza wody</div>
      <h1 style="top:250px" data-od="6.0">Dno oddaje<br><span>ciepło lata</span></h1>
      <div class="chip" style="top:1200px;left:0;right:0;width:max-content;margin:0 auto;font-size:36px" data-od="8.7">cieplejsza woda leży na dole</div>
      ${zr('Shi i in. 2026, PNAS 123(47) · Aquatic Sciences 2024 (ciepło z osadów: 2–5 W/m²)')}`; },
  6: () => { UJECIE(6); return `<h1 style="top:250px" data-od=".3">Nie w każdym<br><span>jeziorze</span></h1>
      <div class="tablica" style="top:830px" data-od="1.4"><div class="nag">Zimą pod lodem</div>${JEZIORA}</div>
      <div class="chip" style="top:1395px;left:0;right:0;width:max-content;margin:0 auto;font-size:34px" data-od="10.7">jezioro Simcoe: ok. 1 °C aż do dna</div>
      ${zr('Yang i in. 2021, Geophys. Res. Lett. 48 (19 jezior) · Shi i in. 2026, PNAS (Simcoe, zimy 2023 i 2024)')}`; },
  7: () => { UJECIE(7); return `<h1 style="top:250px" data-od=".9" data-do="11.4">Woda ustala<br><span>tempo ryby</span></h1>
      <div class="kafle2" style="top:1130px" data-do="11.5">
        <div class="zle" data-od="6.2" data-do="11.5"><span>Tropiki, 30 °C</span><b>6 × więcej</b><small>tlenu w spoczynku</small></div>
        <div class="ok" data-od="10.2" data-do="11.5"><span>Polarna, 0 °C</span><b>1 ×</b><small>tlenu w spoczynku</small></div></div>
      <h1 style="top:250px" data-od="12.0">Karaś zimą<br><span>zwalnia mocniej</span></h1>
      <div class="kafle2" style="top:1130px"><div class="ok" data-od="15.6"><span>Ta sama woda, 10 °C</span><b>−45% tlenu</b><small>karaś zimowy w porównaniu z letnim</small></div></div>
      ${zr('Clarke i Johnston 1999, J. Anim. Ecol. 68: 893 · Comp. Biochem. Physiol. A 2023, 111537 (karaś)')}`; },
  8: () => { UJECIE(8); return `<h1 style="top:250px" data-od=".5" data-do="3.5">Karpie leżą<br><span>na dnie?</span></h1>
      <h1 style="top:250px" data-od="3.7" data-do="7.0">Właśnie<br><span>nie</span></h1>
      <div class="kafle2" style="top:1130px">
        <div data-od="4.7"><span>Badanie w USA</span><b>3 jeziora</b><small>karpie z nadajnikami</small></div>
        <div class="ok" data-od="9.5"><span>Gęste stada</span><b>1,5 m</b><small>pod lodem, nie na dnie</small></div></div>
      ${zr('Bajer, Chizinski, Sorensen 2011, Fish. Manag. Ecol. 18: 497')}`; },
  9: () => { UJECIE(9); return `<h1 style="top:250px" data-od=".3">Dlaczego<br><span>nie na dnie?</span></h1>
      <div class="kafle2 trzy" style="top:1090px">
        <div class="zle" data-od="1.3">${I('termometr')}<span>Temperatura</span><b>nie wyjaśnia</b></div>
        <div class="zle" data-od="2.0">${I('kropla_wody')}<span>Tlen</span><b>nie wyjaśnia</b></div>
        <div class="sred" data-od="5.2">${I('stado')}<span>Stado</span><b>podejrzany</b><small>blisko brzegu, często zmienia miejsce</small></div></div>
      ${zr('Bajer, Chizinski, Sorensen 2011, Fish. Manag. Ecol. 18: 497')}`; },
  10: () => { UJECIE(10); return `<h1 style="top:250px" data-od=".7" data-do="9.0">Przy dnie<br><span>ubywa tlenu</span></h1>
      <div class="chip" style="top:520px" data-od="3.1" data-do="9.0">jasne kropki = tlen</div>
      <div class="kafle2" style="top:1130px" data-do="9.2">
        <div class="ok" data-od="4.6" data-do="9.2"><span>Woda 0 °C</span><b>14,6 mg/l</b><small>tyle tlenu zmieści</small></div>
        <div class="zle" data-od="7.0" data-do="9.2"><span>Woda 25 °C</span><b>8,3 mg/l</b><small>tyle tlenu zmieści</small></div></div>
      <div class="kafle2 trzy" style="top:1090px">
        <div data-od="9.8">${I('lod')}<span>Lód</span><b>odcina</b><small>dopływ tlenu z powietrza</small></div>
        <div class="zle" data-od="12.0">${I('mul')}<span>Muł</span><b>zużywa</b><small>tlen przez całą zimę</small></div></div>
      <h1 style="top:250px" data-od="14.6">Czasem prawie<br><span>do zera</span></h1>
      ${zr('Escoffier i in. 2023, Limnol. Oceanogr. (14 jezior) · Bertilsson i in. 2013 · MacIntyre i in. 2018 · Engineering ToolBox')}`; },
  11: () => { UJECIE(11); noc(); return `<div class="noc" id="noc"></div><h1 style="top:250px" data-od="1.3">Okoń<br><span>pod lupą</span></h1>
      <div class="kafle2 trzy" style="top:1060px">
        <div data-od="3.0">${I('miejsce')}<span>16 okoni</span><b>cały rok</b><small>jezioro w Niemczech</small></div>
        <div class="ok" data-od="5.5">${I('slonce')}<span>Cieplej i jaśniej</span><b>więcej ruchu</b></div>
        <div class="sred" data-od="8.9">${I('zegar')}<span>Dzień</span><b>dłuższa droga</b><small>niż w nocy</small></div></div>
      ${zr('Nakayama i in. 2018, Ecol. Freshw. Fish (Kleiner Döllnsee)')}`; },
  12: () => { UJECIE(12); noc(); return `<div class="noc" id="noc"></div><h1 style="top:250px" data-od=".3" data-do="4.0">Co z tego<br><span>dla nas?</span></h1><div class="lista" style="top:1000px">${R('plycej', 'Nie tylko dno', 'także 1,5 m pod lodem', 2.5)}${R('miejsce', 'Kilka miejsc', 'stada się przenoszą', 7.7)}${R('slonce', 'Okoń: w dzień', '', 10.4)}${R('lod', 'Lód min. 10 cm', 'zmierz, zanim wejdziesz dalej', 12.2)}</div>
      ${zr('Bajer i in. 2011 · Nakayama i in. 2018 · Wody Polskie (grubość lodu)')}`; },
  13: () => { UJECIE(13); return `<div class="chip" style="top:250px" data-od=".4" data-do="4.2">na dnie najcieplej, ale bywa duszno</div>
      <h1 style="top:1000px" data-od="4.7">Czy ryba ma<br><span>gorączkę?</span></h1>
      <div class="opis" style="top:1270px;max-width:740px" data-od="8.4">Następny odcinek · obserwuj<br><span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
uruchom({ sceny: SC, liczba: 13, tytul: 'RYBIA NAUKA <b>#06</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: n => ![1, 4, 5].includes(n), dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
  kadry: [[1, 1], [1, 4.8], [2, 3], [2, 10], [3, 5], [3, 12], [4, 5], [4, 15], [5, 3], [5, 10], [6, 12], [7, 9], [7, 17], [8, 12], [9, 7], [10, 7], [10, 17], [11, 7], [12, 14], [13, 12]] });
