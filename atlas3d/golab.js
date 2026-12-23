// Gołąb miejski 3D (Rybia Nauka 24): gładkie ciało z szyją i głową w jednej bryle (przekroje wzdłuż łuku, liczone co klatkę, więc szyja pracuje
// bez szwów), złożone skrzydła z dwiema ciemnymi pręgami, rozkładane skrzydła do lotu, ogon z ciemnym pasem, czerwone nogi.
// Oś +x = dziób, y = 0 = podłoże. anim(t, { krok, pije, lot, bok }): krok = droga (m) – z niej nogi i kiwanie głową; pije 0..1; lot 0..1; bok = obrót głowy.
import { THREE, toon, otoczka, NOINK } from './silnik.js';
import { dachowki } from './ptaki.js';
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
const tex = (w, h, rys) => { const c = document.createElement('canvas'); c.width = w; c.height = h; rys(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const SZARY = '#a9b5c4', JASNY = '#c3ccd8', CIEMNY = '#39414f', TUSZ = '#241726';
// u: 0 = bark, 1 = koniec skrzydła; v: 0 = górny brzeg
const texZloz = () => tex(512, 192, (x, W, H) => { x.fillStyle = JASNY; x.fillRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(120,134,154,.55)'); g.addColorStop(.5, 'rgba(120,134,154,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.save(); x.translate(W * .56, 0); x.scale(-1, 1); dachowki(x, -20, W * .56, 0, H, 40, H / 5, 7, { brzeg: ['#d3dbe5', '#ccd5e0'], srodek: ['#b3bfce', '#acb8c8'], stos: null }); x.restore(); { const g2 = x.createLinearGradient(0, 0, 0, H); g2.addColorStop(0, 'rgba(95,108,130,.4)'); g2.addColorStop(.5, 'rgba(95,108,130,0)'); x.fillStyle = g2; x.fillRect(0, 0, W * .56, H); }
  x.fillStyle = CIEMNY; for (const [u, w] of [[.5, 26], [.63, 28]]) { x.beginPath(); x.moveTo(u * W, H); x.quadraticCurveTo((u + .05) * W, H * .55, (u + .02) * W, H * .22); x.lineTo((u + .02) * W + w, H * .26); x.quadraticCurveTo((u + .05) * W + w, H * .55, u * W + w, H); x.fill(); }
  x.beginPath(); x.moveTo(W * .8, 0); x.quadraticCurveTo(W * .74, H * .5, W * .8, H); x.lineTo(W, H); x.lineTo(W, 0); x.fill(); x.strokeStyle = '#6d788b'; x.lineWidth = 4; for (let k = 1; k < 4; k++) { x.beginPath(); x.moveTo(W * .8, H * k / 4); x.lineTo(W, H * (.35 + k * .08)); x.stroke(); } });
// v: 0 = krawędź natarcia
const texLot = () => tex(512, 256, (x, W, H) => { x.fillStyle = JASNY; x.fillRect(0, 0, W, H); x.fillStyle = '#8b97a9'; x.fillRect(0, 0, W, H * .12); x.fillStyle = CIEMNY; x.fillRect(0, H * .52, W * .5, H * .09); x.fillRect(0, H * .72, W * .45, H * .09); x.fillRect(0, H * .93, W, H * .07);
  const g = x.createLinearGradient(W * .62, 0, W, 0); g.addColorStop(0, 'rgba(57,65,79,0)'); g.addColorStop(1, 'rgba(57,65,79,.95)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(40,48,62,.5)'; x.lineWidth = 3; for (let i = 1; i < 17; i++) { x.beginPath(); x.moveTo(i * W / 17, H); x.lineTo(i * W / 17 - 6, H * .45); x.stroke(); } });
const texOgon = () => tex(256, 192, (x, W, H) => { x.fillStyle = '#97a4b6'; x.fillRect(0, 0, W, H); x.fillStyle = CIEMNY; x.fillRect(W * .72, 0, W * .2, H); x.strokeStyle = 'rgba(40,48,62,.55)'; x.lineWidth = 3; for (let k = 1; k < 7; k++) { x.beginPath(); x.moveTo(0, H * (.35 + k * .043)); x.lineTo(W, H * k / 7); x.stroke(); } });
const siatka = (nu, nv, f, map) => { const p = [], uv = [], ix = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { p.push(...f(i / nu, j / nv)); uv.push(i / nu, 1 - j / nv); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j; ix.push(a, a + nv + 1, a + 1, a + 1, a + nv + 1, a + nv + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return new THREE.Mesh(g, toon('#ffffff', { map, side: THREE.DoubleSide })); };

export function golab({ dl = .34, odcien = 0 } = {}) {
  const g = new THREE.Group(), w = new THREE.Group(); g.add(w); w.scale.setScalar(dl / .34);
  // ---- ciało: środki przekrojów i promienie (y, z); ostatnie dwa punkty jadą z głową ----
  const NU = 44, NT = 22, R = [[.012, .014], [.034, .036], [.052, .054], [.062, .062], [.055, .054], [.036, .034], [.0265, .025], [.0275, .0262], [.004, .004]];
  const geo = new THREE.BufferGeometry(), N = (NU + 1) * (NT + 1), P = new Float32Array(N * 3), K = new Float32Array(N * 3), ix = [];
  for (let i = 0; i < NU; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j; ix.push(a, a + 1, a + NT + 1, a + 1, a + NT + 2, a + NT + 1); }
  const kc = h => new THREE.Color(h), CC = [kc('#e6ebf0'), kc(SZARY), kc('#9fabbc'), kc('#8a7fae'), kc('#4a9a82'), kc('#5d6a80'), kc('#626f86')], UU = [.04, .16, .48, .6, .7, .8, 1];
  for (let i = 0; i <= NU; i++) { const u = i / NU; let k = 0; while (k < UU.length - 2 && u > UU[k + 1]) k++; const c = CC[k].clone().lerp(CC[k + 1], sm((u - UU[k]) / (UU[k + 1] - UU[k]))); c.offsetHSL(0, 0, odcien); for (let j = 0; j <= NT; j++) c.toArray(K, (i * (NT + 1) + j) * 3); }
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(K, 3)); geo.setIndex(ix);
  const cialo = new THREE.Mesh(geo, toon('#ffffff', { vertexColors: true, side: THREE.DoubleSide })); cialo.frustumCulled = false; w.add(cialo);
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), A = (T, u, k) => { const n = T.length - 1, q = Math.min(n - 1e-6, u * n), i = Math.floor(q), v = m => T[Math.max(0, Math.min(n, m))][k]; return cr(v(i - 1), v(i), v(i + 1), v(i + 2), q - i); };
  function ksztalt(gx, gy, kat) {   // gx, gy = środek głowy; kat = pochylenie głowy (dziób w dół)
    const cg = Math.cos(kat), sg = Math.sin(kat), C = [[-.145, .128], [-.105, .13], [-.05, .125], [.015, .122], [.07, .14], [lerp(.09, gx - .012 * cg, .62), lerp(.16, gy, .5)], [gx - .012 * cg + .006 * sg, gy - .012 * cg + .004], [gx + .006 * cg, gy + .006 * -sg], [gx + .031 * cg, gy - .031 * sg]];
    for (let i = 0; i <= NU; i++) { const u = i / NU, e = .004, x = A(C, u, 0), y = A(C, u, 1), dx = A(C, Math.min(1, u + e), 0) - A(C, Math.max(0, u - e), 0), dy = A(C, Math.min(1, u + e), 1) - A(C, Math.max(0, u - e), 1), l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, ry = Math.max(.001, A(R, u, 0)), rz = Math.max(.001, A(R, u, 1));
      for (let j = 0; j <= NT; j++) { const a = j / NT * Math.PI * 2, k = (i * (NT + 1) + j) * 3, q = Math.cos(a) * ry; P[k] = x + nx * q; P[k + 1] = y + ny * q; P[k + 2] = Math.sin(a) * rz; } }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); }
  // ---- głowa: oczy, dziób z białą woskówką ----
  const gl = new THREE.Group(); w.add(gl); const kula = (r, kol, x, y, z, s = [1, 1, 1]) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), typeof kol === 'string' ? toon(kol) : kol); o.position.set(x, y, z); o.scale.set(...s); gl.add(o); return o; }, blik = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (const s of [-1, 1]) { kula(.0078, '#e8842c', .009, .005, s * .0225, [1, 1, .45]); kula(.0045, '#15121a', .0098, .005, s * .0252, [1, 1, .4]); kula(.0014, blik, .0116, .0072, s * .0268); }
  const dz = new THREE.Mesh(new THREE.ConeGeometry(.0072, .03, 14).rotateZ(-Math.PI / 2), toon('#4b4650')); dz.position.set(.042, -.004, 0); dz.rotation.z = -.14; dz.scale.z = .75; gl.add(dz); kula(.0062, '#f3efe8', .0335, .0025, 0, [1.15, .75, 1]);
  // ---- ogon ----
  const ogon = siatka(6, 8, (u, v) => { const s = (v - .5) * 2, h = lerp(.016, .036, sm(u * 1.4)); return [-.128 - .082 * u, .131 - .012 * u + .005 * (1 - s * s), s * h]; }, texOgon()); w.add(ogon);
  // ---- skrzydła złożone i do lotu ----
  const zloz = [-1, 1].map(s => { const m = siatka(26, 10, (u, v) => { const q = (v - .5) * 2, h = .043 * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, .1 + .9 * u), .62)), .7) * (1 - .55 * u) * Math.sqrt(Math.min(1, .04 + u * 6.5)) + .002, yc = .143 - .012 * u; const r = lerp(.066, .02, sm((u - .25) / .75)); return [.07 - .265 * u, yc - q * h, s * (r * Math.sqrt(Math.max(.05, 1 - Math.pow(Math.min(1, Math.abs(q * h - .012) / .066), 2))) + .003)]; }, zlTex ??= texZloz()); const b = new THREE.Group(); b.add(m); w.add(b); return b; });
  const lot = [-1, 1].map(s => { const b = new THREE.Group(); b.position.set(.03, .165, s * .035); b.add(siatka(22, 8, (u, v) => { const ch = (.115 * (1 - .25 * u)) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 5))) + .002, x0 = .035 + .035 * Math.sin(u * 2.4) - .1 * u * u; return [x0 - ch * v, .01 * Math.sin(Math.PI * v) - .03 * u * u, s * .3 * u]; }, ltTex ??= texLot())); w.add(b); return b; });
  // ---- nogi: udo w piórach, cienki czerwony skok, 3 palce z przodu i 1 z tyłu ----
  const czer = toon('#e8604a'), nogi = [-1, 1].map(s => { const b = new THREE.Group(); b.position.set(-.004, .085, s * .024); const cyl = (r0, r1, a, c, mat) => { const d = new THREE.Vector3().subVectors(c, a), m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, d.length(), 10), mat); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m; }, V = (...q) => new THREE.Vector3(...q);
    b.add(cyl(.009, .018, V(0, -.032, 0), V(0, .004, 0), toon('#93a0b2')), cyl(.0052, .0056, V(0, -.081, 0), V(0, -.028, 0), czer)); const st = new THREE.Group(); st.position.y = -.081; for (const [a, l] of [[-.5, .028], [0, .033], [.5, .028], [Math.PI, .016]]) st.add(cyl(.0036, .0048, V(l * Math.cos(a), 0, l * Math.sin(a)), V(0, .002, 0), czer)); b.add(st); b.traverse(o => { if (o.isMesh && o.material === czer) o.layers.set(NOINK); }); w.add(b); return { b, st }; });
  w.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const f0 = (globalThis.losuj ?? Math.random)() * 6;
  const anim = (t, { krok = 0, pije = 0, lot: L = 0, bok = null, stoi = 0 } = {}) => {
    const KR = .11, fz = krok / KR * Math.PI * 2, c = fz / Math.PI, i = Math.floor(c), q = c - i, chodzi = stoi ? 0 : 1;   // jeden krok = pół cyklu; głowa: szybki wyrzut w przód, potem stoi w przestrzeni, a ciało ją dogania
    const kiw = krok ? .016 - .032 * (q < .3 ? 1 - sm(q / .3) : (q - .3) / .7) : 0, rozgl = stoi ? 0 : .5 * Math.sin(.9 * t + f0) * Math.sin(.37 * t + 2 * f0), p = sm(pije);
    const gx = lerp(lerp(.108, .15, L) + kiw * chodzi, .158, p), gy = lerp(lerp(.224, .165, L), .046, p) + (1 - p) * (1 - chodzi * 0) * .0015 * Math.sin(1.9 * t + f0), kat = lerp(lerp(.12, 0, L), 1.05, p);
    ksztalt(gx, gy, kat); gl.position.set(gx, gy, 0); gl.rotation.set(0, (bok ?? rozgl) * .6 * (1 - p) * (1 - L), -kat, 'YZX');
    w.rotation.z = -.16 * p + .3 * L; w.position.y = 0;
    const m = Math.sin(t * 2 * Math.PI * 5.5 + f0); lot.forEach((b, k) => { const s = k ? 1 : -1; b.visible = L > .02; b.rotation.x = -s * lerp(1.1, .35 + .95 * m, sm(L * 1.6)); b.rotation.y = s * lerp(1.1, .1 - .15 * Math.cos(t * 2 * Math.PI * 5.5 + f0), sm(L * 1.6)); b.scale.setScalar(Math.max(.05, sm(L * 1.8))); });
    zloz.forEach(b => { b.scale.set(1, 1, Math.max(.02, 1 - .6 * sm(L * 1.8))); b.visible = L < .55; });
    nogi.forEach(({ b, st }, k) => { const a = krok ? .42 * Math.sin(fz + k * Math.PI) * chodzi : 0; b.rotation.z = lerp(a + .16 * p, -1.25, sm(L)); st.rotation.z = lerp(-a, -.5, sm(L)); st.position.y = -.081 + (krok && !L ? .008 * Math.max(0, Math.cos(fz + k * Math.PI)) : 0); });
  };
  anim(0); void otoczka; void TUSZ; g.userData = { anim, kolysz: [], kolizja: [] }; return g;
}
let zlTex, ltTex;
