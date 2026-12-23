// Wspólne narzędzia do ptaków 3D (kaczka.js, golab.js, mewa.js): siatki z przekrojów, pióra jak dachówki, obrys tuszem wzdłuż normalnych.
import { THREE } from './silnik.js';
export const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k, V = (...a) => new THREE.Vector3(...a);
export const tex = (w, h, rys) => { const c = document.createElement('canvas'); c.width = w; c.height = h; rys(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
export const los = z => () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
export const probka = (T, u, k) => { const n = T.length - 1, q = Math.min(n - 1e-6, Math.max(0, u) * n), i = Math.floor(q), v = m => T[Math.max(0, Math.min(n, m))][k]; return cr(v(i - 1), v(i), v(i + 1), v(i + 2), q - i); };
export const siatka = (nu, nv, f, mat) => { const p = [], uv = [], ix = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { p.push(...f(i / nu, j / nv)); uv.push(i / nu, 1 - j / nv); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j; ix.push(a, a + nv + 1, a + 1, a + 1, a + nv + 1, a + nv + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return new THREE.Mesh(g, mat); };
// normalne wspólne na szwie rurki, zwrócone na zewnątrz (potrzebne do obrysu)
export const domknij = (g, nu, nv) => { const N = g.attributes.normal; for (let i = 0; i <= nu; i++) { const a = i * (nv + 1), b = a + nv, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; for (const k of [a, b]) N.setXYZ(k, x / l, y / l, z / l); } };
// jedno pióro: zaokrąglony koniec w stronę −x (przed obrotem); jasny brzeg, ciemny środek, cienka jasna stosina
export const pioro = (x, a, b, dl, sz, kat, brzeg, srodek, stos) => { x.save(); x.translate(a, b); x.rotate(kat); const ks = (k, d) => { x.beginPath(); x.moveTo(dl, -sz * .5 * k); x.lineTo(sz * .42 + d, -sz * .5 * k); x.quadraticCurveTo(d, -sz * .48 * k, d, 0); x.quadraticCurveTo(d, sz * .48 * k, sz * .42 + d, sz * .5 * k); x.lineTo(dl, sz * .5 * k); x.closePath(); };
  ks(1, 0); x.fillStyle = brzeg; x.fill(); x.strokeStyle = 'rgba(44,28,18,.4)'; x.lineWidth = 2; x.stroke(); ks(.68, sz * .17); x.fillStyle = srodek; x.fill(); if (stos) { x.strokeStyle = stos; x.lineWidth = Math.max(2, sz * .06); x.beginPath(); x.moveTo(sz * .5, 0); x.lineTo(dl * .8, 0); x.stroke(); } x.restore(); };
// rzędy piór jak dachówki: bliższe głowy zachodzą na dalsze
export const dachowki = (x, x0, x1, y0, y1, px, py, z, { stos = '#b98f60', brzeg, srodek }) => { const r = los(z), n = Math.ceil((x1 - x0) / px); for (let i = 0; i <= n; i++) for (let j = -1; j * py < y1 - y0 + py; j++) pioro(x, x0 + i * px, y0 + j * py + (i % 2) * py / 2, px * 2.1, py * 1.06, 0, brzeg[Math.floor(r() * brzeg.length)], srodek[Math.floor(r() * srodek.length)], stos); };

export const gladka = k => tex(16, 16, (x, W, H) => { x.fillStyle = k; x.fillRect(0, 0, W, H); });   // jednolita tekstura: bez niej silnik przemalowuje drobne części pod wodą
// obrys tuszem: ta sama bryła wypchnięta wzdłuż normalnych (złączenia głowa–szyja–tułów bez kresek w środku)
export const tusz = (m, gr) => { const om = new THREE.MeshBasicMaterial({ color: '#241726', side: THREE.BackSide, toneMapped: false }); om.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed += normalize(normal) * ${gr.toFixed(5)};`); }; om.customProgramCacheKey = () => 'tuszKaczki' + gr.toFixed(5);
  const o = new THREE.Mesh(m.geometry, om); o.userData.otoczka = true; o.frustumCulled = m.frustumCulled; m.add(o); return m; };

// płaskie części (ogon, skrzydło w locie): trochę większa czarna kopia tuż za nimi
export const tuszP = (m, k) => { const g = m.geometry.clone(); g.computeBoundingBox(); const c = g.boundingBox.getCenter(V()), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, c.x + (P.getX(i) - c.x) * k[0], P.getY(i), c.z + (P.getZ(i) - c.z) * k[1]); const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#241726', side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: 6, polygonOffsetUnits: 60 })); o.userData.otoczka = true; m.add(o); return m; };
