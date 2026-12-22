// Wspólne narzędzia filmów Rybiej Nauki (od RN07): zegar scen dopasowany do lektora, klucze kamery, goście (ryby wpływające przy swoim słowie),
// chmury cząstek, podpisy na rybie, wykresy/tablice SVG. Wzór użycia: atlas3d/karas_film.js.
import { THREE, NOINK, add, anim, postaw, wskaz, przypnij, TEREN } from './silnik.js';
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// zegar: D = długości scen (po nagraniu z lektora), DP = długości w czasie projektu, KOTW = kotwice słów [[rzeczywisty, projektu]…] albo null
export function zegar(D, DP = D, KOTW = null) {
  const S0 = [0]; for (const d of D) S0.push(S0[S0.length - 1] + d);
  const MAPY = D.map((dl, i) => { const M = [[0, 0]]; for (const [r, p] of (KOTW?.[i] || [])) if (r > M[M.length - 1][0] + .05 && r < dl && p < DP[i]) M.push([r, p]); M.push([dl, DP[i]]); return M; });
  const T = (n, t) => { const M = MAPY[n - 1]; if (t > DP[n - 1]) return S0[n - 1] + D[n - 1] + t - DP[n - 1]; let i = 0; while (i < M.length - 2 && t > M[i + 1][1]) i++; const [r0, p0] = M[i], [r1, p1] = M[i + 1]; return S0[n - 1] + r0 + (r1 - r0) * (t - p0) / (p1 - p0); };
  return { S0, T };
}
// kamera: klucze Hermite'a [czas, pozycja, cel] → funkcja sciezka dla kam()
export const herm = (K, g, j) => {
  let i = 0; while (i < K.length - 2 && g > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], h = b[0] - a[0], u = Math.max(0, Math.min(1, (g - a[0]) / h));
  const nach = (p, q, k) => (q[j][k] - p[j][k]) / (q[0] - p[0]);
  const styczna = (m, k) => { if (m <= 0 || m >= K.length - 1) return 0; const d0 = nach(K[m - 1], K[m], k), d1 = nach(K[m], K[m + 1], k); return d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1); };
  const u2 = u * u, u3 = u2 * u;
  return a[j].map((v, k) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * styczna(i, k) + (-2 * u3 + 3 * u2) * b[j][k] + (u3 - u2) * h * styczna(i + 1, k));
};
// kierunek ryby z ograniczoną prędkością obrotu (kąt toru uśredniony w oknie czasu)
export function gladkiKat(kier, od, doT, okno = .75) { const F = 30, N = Math.ceil((doT - od) * F), A = []; let p = null;
  for (let i = 0; i <= N; i++) { const [dx, dz] = kier(od + i / F); let a = Math.atan2(dz, dx); if (p !== null) a = p + Math.atan2(Math.sin(a - p), Math.cos(a - p)); A.push(p = a); }
  const W = Math.round(okno * F), sr = X => X.map((_, i) => { let q = 0; for (let j = -W; j <= W; j++) q += X[Math.max(0, Math.min(N, i + j))]; return q / (2 * W + 1); }), B = sr(sr(A));
  return g => { const u = Math.max(0, Math.min(N - 1e-6, (g - od) * F)), i = Math.floor(u); return B[i] + (B[i + 1] - B[i]) * (u - i); }; }
// drobne cząstki – InstancedMesh bez tuszu; poz(g, i, [4 losowe]) → [x, y, z, skala?, rozciągnięcie x?, y?] albo null
export function chmura(N, poz, { kolor = '#9fe0ff', r = .02, op = .8 } = {}) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshBasicMaterial({ color: kolor, transparent: true, opacity: op, depthWrite: false, fog: false }), N); m.layers.set(NOINK); m.frustumCulled = false; m.renderOrder = 6; add(m, 0, 0, 0);
  const los = Array.from({ length: N }, () => [window.losuj(), window.losuj(), window.losuj(), window.losuj()]), M = new THREE.Matrix4(), q = new THREE.Quaternion(), S = V3(1, 1, 1), p3 = V3();
  anim.push(g => { for (let i = 0; i < N; i++) { const p = poz(g, i, los[i]); if (!p) M.makeScale(0, 0, 0); else { p3.set(p[0], p[1], p[2]); S.setScalar(p[3] ?? 1); if (p[4]) S.x *= p[4]; if (p[5]) S.y *= p[5]; M.compose(p3, q, S); } m.setMatrixAt(i, M); } m.instanceMatrix.needsUpdate = true; });
  return m; }
// punkt na rybie (ułamki długości od pyska) śledzony w świecie – dla przypnij()
export function naRybie(r, fx, fy, fz = 0) { const o = new THREE.Object3D(), A = r.userData.ryba.anat;
  anim.push(() => { r.updateMatrixWorld(true); o.position.copy(r.userData.wnetrze.localToWorld(V3(A.pysk[0] + fx * A.Lb, A.pysk[1] + fy * A.Lb, fz * A.Lb))); }); return o; }
export const podpis = (r, t, dx, dy, od, doT, fx = -.45, fy = .06) => { if (!r) return; wskaz(t, 0, 0, 0, dx, dy, 'z', od, doT); przypnij(naRybie(r, fx, fy), [0, 0, 0]); };
// wejście ryby: łagodny start, długie dopłynięcie (0..1)
export const wejscie = t => { const v = Math.max(0, t / 3.3); return 1 - Math.pow(1 - Math.min(1, v - .13 * (1 - Math.exp(-v / .13))), 2.2); };
// gość: ryba widoczna w scenach, których czas zahacza o [od − 2,1 s, doT + 3,5 s]; w kadrze jest ok. chwili `od`, odpływa od `doT`; q = środek (dno), x/y/z = miejsce postoju
export const goscie = (n, S0, QB) => (mk, od, doT, { q = QB, x = 0, y = .4, z = 0, kier = 1, f = 0, dryf = .03, dal = 2.6, stoi = false } = {}) => { od -= 2.1; if (!(S0[n - 1] < doT + 3.5 && S0[n] > (stoi ? -1 : od))) return null;
  const W = (v, g) => typeof v === 'function' ? v(g) : v;   // y i z mogą być funkcją czasu (płynna zmiana wysokości)
  const fn = g => { const w = Math.max(0, g - doT), u = stoi ? 1 : wejscie(g - od); return [q[0] + kier * (-dal + (dal + x * kier) * u + dryf * (g - od) + .75 * w * w / (w + .8)), q[1] + W(y, g) + .025 * Math.sin(.9 * g + f), q[2] + W(z, g) + .05 * Math.sin(.35 * g + f)]; };
  const r = postaw(mk(), ...fn(S0[n - 1]));
  r.userData.ruch = g => { const a = fn(g), c = fn(g + .35), dx = c[0] - a[0], dz = c[2] - a[2]; return { x: a[0], y: Math.min(-.3, Math.max(TEREN(a[0], a[2]) + .16, a[1])), z: a[2], patrzNa: [a[0] + 20 * (dx + .03 * kier), a[2] + 20 * dz] }; };
  return r; };
// napisy: źródło, ikona, wiersz listy
export const zr = t => `<div class="zrodlo3d" data-od=".3">Źródło: ${t}</div>`;
export const I = n => `<img src="/atlas3d/ikony/${n}.svg">`;
export const R = (ik, t, s, od) => `<div data-od="${od}">${I(ik)}<div>${t}${s ? `<small>${s}</small>` : ''}</div></div>`;
// sylwetki ryb do tablic (głowa w prawo, długość ciała 100 jednostek) – z pomiarów modeli: narzedzia/sylwetki_svg.mjs
export const SYL = {
  karas: { c: 'M0.0 -8.0L5.0 -9.2L10.0 -12.0L15.0 -15.2L20.0 -18.1L25.0 -20.7L30.0 -22.8L35.0 -24.3L40.0 -24.9L45.0 -24.8L50.0 -24.2L55.0 -23.6L60.0 -22.9L65.0 -22.0L70.0 -20.6L75.0 -18.7L80.0 -16.0L85.0 -13.1L90.0 -10.3L93.0 -8.5L96.0 -5.9L98.0 -3.6L100.0 -0.7L100.0 0.7L98.0 3.0L96.0 4.9L93.0 7.2L90.0 8.8L85.0 11.2L80.0 13.1L75.0 14.9L70.0 16.3L65.0 17.3L60.0 18.0L55.0 18.4L50.0 18.6L45.0 18.6L40.0 18.4L35.0 17.8L30.0 17.0L25.0 15.9L20.0 14.5L15.0 12.8L10.0 10.9L5.0 9.1L0.0 8.0Z', p: 'M19.0 15.0L18.5 16.0L17.6 16.7L16.8 17.4L15.9 18.2L15.1 19.1L14.3 19.9L13.4 20.6L12.6 21.4L11.7 22.1L10.7 22.7L9.6 22.8L8.5 23.0L7.4 23.2L6.3 23.0L5.2 22.9L4.3 22.2L4.2 21.1L4.2 20.0L4.2 18.8L4.2 17.6L4.2 16.4L4.2 15.3L4.0 14.2L4.0 13.0L4.2 11.9L4.5 10.8L4.5 9.7ZM-0.7 -8.5L-4.0 -9.2L-7.2 -10.2L-10.4 -11.3L-13.5 -12.5L-16.7 -13.6L-20.1 -14.2L-23.4 -14.8L-26.9 -15.3L-30.2 -14.6L-30.8 -11.5L-29.3 -8.5L-27.5 -5.7L-25.7 -2.8L-25.0 0.4L-27.3 3.1L-29.0 6.0L-29.9 9.1L-29.4 12.3L-27.0 14.5L-23.7 14.0L-20.4 13.2L-17.2 12.0L-14.1 10.9L-10.7 10.2L-7.4 9.4L-4.1 8.7L-0.7 8.2ZM25.0 -18.7L22.0 -27.7L44.5 -35.3L58.0 -36.2L64.0 -20.2Z' },
  karp: { c: 'M0.0 -7.7L5.0 -9.0L10.0 -11.9L15.0 -14.8L20.0 -17.1L25.0 -18.9L30.0 -20.2L35.0 -21.5L40.0 -22.5L45.0 -23.1L50.0 -23.1L55.0 -22.9L60.0 -22.6L65.0 -22.0L70.0 -20.9L75.0 -19.2L80.0 -16.4L85.0 -13.1L90.0 -9.9L93.0 -7.8L96.0 -5.4L98.0 -3.4L100.0 -0.4L100.0 0.4L98.0 2.4L96.0 4.0L93.0 5.8L90.0 6.9L85.0 8.6L80.0 10.5L75.0 12.3L70.0 13.6L65.0 14.5L60.0 15.2L55.0 15.6L50.0 15.8L45.0 15.7L40.0 15.4L35.0 14.9L30.0 14.1L25.0 13.2L20.0 12.1L15.0 10.9L10.0 9.6L5.0 8.4L0.0 7.7Z', p: 'M56.0 -22.4L55.7 -24.2L55.3 -26.0L54.7 -27.8L54.0 -29.4L53.1 -31.0L51.9 -32.4L50.3 -33.1L49.1 -31.8L47.7 -30.6L46.1 -29.7L44.5 -29.0L42.7 -28.4L41.0 -27.9L39.2 -27.4L37.5 -26.9L35.7 -26.4L34.0 -25.9L32.2 -25.4L30.4 -24.9L28.7 -24.4L26.9 -24.0L25.2 -23.4L23.5 -22.6L22.0 -21.6L20.8 -20.2L20.3 -18.5L20.0 -16.7ZM21.6 12.5L21.3 13.3L20.8 14.0L20.2 14.5L19.6 15.0L18.9 15.5L18.2 15.9L17.5 16.3L16.7 16.7L16.0 17.1L15.3 17.5L14.5 17.9L13.8 18.0L13.1 17.9L12.4 17.7L11.6 17.7L11.0 17.3L10.8 16.8L10.6 16.5L10.4 16.0L10.2 15.4L10.2 14.6L10.6 13.9L11.0 13.3L11.3 12.6L11.4 11.8L11.4 11.0L11.3 10.1ZM50.7 15.9L50.2 16.5L49.6 17.1L49.1 17.6L48.5 18.2L48.0 18.7L47.4 19.3L46.8 19.8L46.2 20.3L45.6 20.8L45.0 21.3L44.3 21.7L43.6 22.1L42.9 22.3L42.1 22.3L41.3 22.1L40.8 21.5L40.7 20.8L40.8 20.2L40.9 19.7L41.1 19.1L41.3 18.6L41.5 18.1L41.8 17.6L42.3 17.1L42.7 16.6L43.2 16.2L43.7 15.8ZM-0.7 -7.5L-3.6 -8.4L-6.6 -9.4L-9.6 -10.4L-12.6 -11.4L-15.4 -12.7L-18.3 -13.9L-21.3 -14.1L-22.7 -12.7L-22.6 -11.3L-22.2 -9.4L-21.6 -6.6L-20.1 -3.8L-18.2 -1.5L-17.7 1.0L-19.7 3.3L-20.8 6.2L-21.0 8.9L-21.5 11.0L-22.1 13.3L-21.2 15.5L-18.2 14.7L-15.3 13.5L-12.4 12.3L-9.5 11.1L-6.6 9.9L-3.6 8.8L-0.7 7.7Z' },
  mietus: { c: 'M0.0 -2.4L5.0 -2.8L10.0 -3.3L15.0 -3.8L20.0 -4.3L25.0 -4.8L30.0 -5.3L35.0 -5.8L40.0 -6.2L45.0 -6.6L50.0 -6.9L55.0 -7.2L60.0 -7.4L65.0 -7.5L70.0 -7.5L75.0 -7.3L80.0 -6.9L85.0 -6.2L90.0 -5.1L93.0 -4.3L96.0 -3.1L98.0 -1.9L100.0 -0.4L100.0 0.7L98.0 2.2L96.0 3.2L93.0 4.3L90.0 5.0L85.0 5.9L80.0 6.6L75.0 7.1L70.0 7.4L65.0 7.6L60.0 7.7L55.0 7.7L50.0 7.6L45.0 7.4L40.0 7.1L35.0 6.7L30.0 6.2L25.0 5.6L20.0 4.9L15.0 4.2L10.0 3.5L5.0 2.9L0.0 2.4Z', p: 'M66 -7.4L64.4 -10.4Q61 -12 59 -10.6L58 -7.3ZM56.5 -7.2L54.4 -10.4L42 -10.7L18 -8.9L3 -6.6L.3 -4.6L1.2 -2.5ZM50 7.6L46 10.8L30 10L10 7.4L1.6 5.4L.8 2.4ZM84.5 6L77 11.4L74 12.4L73.6 11L80 6.6ZM-.7 -2.4Q-4 -4.2 -7.5 -4.6Q-13.6 -4.6 -14.3 0Q-13.6 4.6 -7.5 4.6Q-4 4.2 -.7 2.4Z' },
  szczupak: { c: 'M0.0 -3.9L5.0 -4.3L10.0 -5.3L15.0 -6.9L20.0 -8.7L25.0 -9.9L30.0 -10.4L35.0 -10.5L40.0 -10.5L45.0 -10.4L50.0 -10.2L55.0 -10.0L60.0 -9.6L65.0 -9.2L70.0 -8.7L75.0 -8.1L80.0 -7.3L85.0 -6.2L90.0 -4.8L93.0 -3.5L96.0 -2.5L98.0 -2.0L100.0 -1.0L100.0 1.0L98.0 1.8L96.0 2.6L93.0 2.9L90.0 3.3L85.0 4.1L80.0 4.7L75.0 4.9L70.0 4.9L65.0 5.1L60.0 5.5L55.0 6.0L50.0 6.3L45.0 6.2L40.0 5.8L35.0 5.3L30.0 5.1L25.0 4.8L20.0 4.2L15.0 3.5L10.0 3.1L5.0 3.4L0.0 4.1Z', p: 'M10.0 -3.3L7.0 -10.3L19.0 -15.8L22.0 -20.2L28.0 -8.2Z' },
};
export const ryba2 = (g, x, y, s, { kol = '#d9a848', pl = '#a87a38', wn = '', oko = [92, -3], lustro = false, id = '' } = {}) => `<g ${id ? `id="${id}"` : ''} transform="translate(${x} ${y}) scale(${lustro ? -s : s} ${s})"><g stroke="#241726" stroke-width="${3.5 / s}" stroke-linejoin="round"><path d="${SYL[g].p}" fill="${pl}"/><path d="${SYL[g].c}" fill="${kol}"/></g>${wn}<circle cx="${oko[0]}" cy="${oko[1]}" r="2.6" fill="#fff" stroke="#241726" stroke-width="${2.5 / s}"/><circle cx="${oko[0]}" cy="${oko[1]}" r="1.2" fill="#241726"/></g>`;
