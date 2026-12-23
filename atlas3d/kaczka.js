// Kaczka krzyżówka 3D (Rybia Nauka 34): kaczor i samica. Ciało z przekrojów z rysowaną teksturą, giętka szyja liczona co klatkę, płaski dziób,
// złożone skrzydła z niebieskim lusterkiem, skrzydła do lotu, pomarańczowe łapy z błoną. Oś +x = dziób, y = 0 = linia wody.
// anim(t, { plyn, zer, lot, bok }): plyn = droga (m) – z niej wiosłowanie; zer 0..1 = głowa pod wodą (żerowanie); lot 0..1; bok = obrót głowy.
import { THREE, toon, otoczka, POSTACIE } from './silnik.js';
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k, V = (...a) => new THREE.Vector3(...a);
const tex = (w, h, rys) => { const c = document.createElement('canvas'); c.width = w; c.height = h; rys(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const los = z => () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
const probka = (T, u, k) => { const n = T.length - 1, q = Math.min(n - 1e-6, Math.max(0, u) * n), i = Math.floor(q), v = m => T[Math.max(0, Math.min(n, m))][k]; return cr(v(i - 1), v(i), v(i + 1), v(i + 2), q - i); };
const siatka = (nu, nv, f, mat) => { const p = [], uv = [], ix = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { p.push(...f(i / nu, j / nv)); uv.push(i / nu, 1 - j / nv); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j; ix.push(a, a + nv + 1, a + 1, a + 1, a + nv + 1, a + nv + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return new THREE.Mesh(g, mat); };
// łuskowate pióra samicy: jasny brzeg, ciemny środek
const piora = (x, W, H, z, kx = 30, ky = 24) => { const r = los(z); for (let j = -1; j * ky * .8 < H + ky; j++) for (let i = -1; i * kx < W + kx; i++) { const a = i * kx + (j % 2) * kx / 2, b = j * ky * .8; x.fillStyle = r() < .5 ? '#6d4f35' : '#7b5a3d'; x.beginPath(); x.ellipse(a, b, kx * .3, ky * .38, 0, 0, 7); x.fill(); } };
// u: 0 = ogon, 1 = pierś; v: 0 = grzbiet, .5 = brzuch
const texCialo = kaczor => tex(1024, 512, (x, W, H) => {
  if (!kaczor) { x.fillStyle = '#c39a6b'; x.fillRect(0, 0, W, H); piora(x, W, H, 5, 40, 34); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(70,46,28,.35)'); g.addColorStop(.3, 'rgba(70,46,28,0)'); g.addColorStop(.7, 'rgba(70,46,28,0)'); g.addColorStop(1, 'rgba(70,46,28,.35)'); x.fillStyle = g; x.fillRect(0, 0, W, H); return; }
  x.fillStyle = '#d3d2ca'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(110,112,112,.4)'; x.lineWidth = 2.5; for (let i = 0; i < 46; i++) { x.beginPath(); for (let j = 0; j <= 24; j++) x.lineTo(W * (.24 + i * .011) + 5 * Math.sin(j * 1.7 + i), H * j / 24); x.stroke(); }
  for (const y of [0, H]) { const g = x.createLinearGradient(0, y, 0, y ? H * .82 : H * .18); g.addColorStop(0, '#8b8378'); g.addColorStop(1, 'rgba(139,131,120,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  x.fillStyle = '#23272c'; x.beginPath(); x.moveTo(0, 0); x.lineTo(W * .27, 0); x.quadraticCurveTo(W * .17, H * .5, W * .27, H); x.lineTo(0, H); x.fill();   // czarny kuper
  x.fillStyle = '#f2f0ea'; x.fillRect(0, 0, W * .1, H); x.fillRect(W * .245, H * .22, W * .022, H * .56);   // biały ogon i pasek na boku
  x.fillStyle = '#7a4630'; x.beginPath(); x.moveTo(W, 0); x.lineTo(W * .72, 0); x.quadraticCurveTo(W * .76, H * .25, W * .7, H * .5); x.quadraticCurveTo(W * .76, H * .75, W * .72, H); x.lineTo(W, H); x.fill(); });
const texSzyja = kaczor => tex(256, 256, (x, W, H) => {   // u: 0 = nasada, 1 = głowa
  if (kaczor) { x.fillStyle = '#7a4630'; x.fillRect(0, 0, W, H); x.fillStyle = '#1f7a55'; x.fillRect(W * .3, 0, W, H); const g = x.createLinearGradient(W * .3, 0, W, 0); g.addColorStop(0, 'rgba(18,70,60,.7)'); g.addColorStop(.6, 'rgba(18,70,60,0)'); x.fillStyle = g; x.fillRect(W * .3, 0, W, H); x.fillStyle = '#f6f4ee'; x.fillRect(W * .2, 0, W * .1, H); return; }
  x.fillStyle = '#c8a273'; x.fillRect(0, 0, W, H); piora(x, W, H, 9, 26, 26); });
const texGlowa = kaczor => tex(512, 256, (x, W, H) => {   // kula: przód (dziób) w u = .5
  if (kaczor) { x.fillStyle = '#1f7a55'; x.fillRect(0, 0, W, H); for (const k of [.3, .7]) { const g = x.createRadialGradient(W * k, H * .42, 4, W * k, H * .42, W * .15); g.addColorStop(0, 'rgba(70,190,130,.75)'); g.addColorStop(1, 'rgba(70,190,130,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); } return; }
  x.fillStyle = '#d2ae80'; x.fillRect(0, 0, W, H); x.fillStyle = '#6b4c33'; x.fillRect(0, 0, W, H * .27); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(W * (.5 + s * .25), H * .46, W * .2, H * .035, 0, 0, 7); x.fill(); } });
const texSkrz = kaczor => tex(512, 192, (x, W, H) => { x.fillStyle = kaczor ? '#a79c8d' : '#b48a5e'; x.fillRect(0, 0, W, H); if (!kaczor) piora(x, W, H, 21, 44, 36);
  x.strokeStyle = 'rgba(62,50,42,.5)'; x.lineWidth = 4; for (let k = 1; k < 5; k++) { x.beginPath(); x.moveTo(W * .1, H * k / 5); x.quadraticCurveTo(W * .5, H * (k / 5 + .05), W * .95, H * (.3 + k * .09)); x.stroke(); }
  x.fillStyle = '#f6f4ee'; x.fillRect(W * .5, H * .56, W * .24, H * .44); x.fillStyle = '#2f62c4'; x.fillRect(W * .525, H * .6, W * .19, H * .4);
  x.fillStyle = '#5a4b42'; x.beginPath(); x.moveTo(W * .76, 0); x.quadraticCurveTo(W * .72, H * .6, W * .78, H); x.lineTo(W, H); x.lineTo(W, 0); x.fill(); });
const texLot = kaczor => tex(512, 256, (x, W, H) => { x.fillStyle = kaczor ? '#9d958b' : '#a57f58'; x.fillRect(0, 0, W, H); x.fillStyle = '#f6f4ee'; x.fillRect(W * .08, H * .5, W * .42, H * .5); x.fillStyle = '#2f62c4'; x.fillRect(W * .1, H * .57, W * .38, H * .34);
  x.fillStyle = '#6b5b50'; x.fillRect(W * .5, H * .4, W * .5, H * .6); x.strokeStyle = 'rgba(40,32,30,.55)'; x.lineWidth = 3; for (let i = 1; i < 17; i++) { x.beginPath(); x.moveTo(i * W / 17, H); x.lineTo(i * W / 17 - 8, H * .45); x.stroke(); } });

const gladka = k => tex(16, 16, (x, W, H) => { x.fillStyle = k; x.fillRect(0, 0, W, H); });   // jednolita tekstura: bez niej silnik przemalowuje drobne części pod wodą

const T = [[-.285, .088, .005, .018], [-.235, .078, .02, .042], [-.16, .058, .056, .072], [-.07, .04, .08, .096], [.02, .034, .086, .103], [.1, .04, .078, .09], [.155, .055, .052, .058], [.18, .066, .008, .01]];
export function kaczka({ dl = .56, kaczor = true } = {}) {
  const g = new THREE.Group(), w = new THREE.Group(); g.add(w); w.scale.setScalar(dl / .56);
  const cialo = siatka(56, 36, (u, v) => { const a = -v * Math.PI * 2, x = probka(T, u, 0), y = probka(T, u, 1), ry = Math.max(.002, probka(T, u, 2)), rz = Math.max(.002, probka(T, u, 3)); return [x, y + Math.cos(a) * ry * (Math.cos(a) < 0 ? 1.05 : .92), Math.sin(a) * rz]; }, toon('#ffffff', { map: texCialo(kaczor), side: THREE.DoubleSide })); w.add(cialo);
  // ---- szyja (giętka) i głowa ----
  const NU = 22, NT = 18, szg = siatka(NU, NT, () => [0, 0, 0], toon('#ffffff', { map: texSzyja(kaczor), side: THREE.DoubleSide })); szg.frustumCulled = false; w.add(szg);
  const szyja = (gx, gy, kat) => { const P = szg.geometry.attributes.position, A = V(.115, .075, 0), B = V(.16, .15, 0), D = V(gx - .014 * Math.cos(kat), gy + .014 * Math.sin(kat) - .012, 0), C = V(lerp(B.x, D.x, .55) - .02, lerp(B.y, D.y, .6), 0), c = new THREE.CubicBezierCurve3(A, B, C, D);
    for (let i = 0; i <= NU; i++) { const u = i / NU, p = c.getPoint(u), t = c.getTangent(u), r = lerp(.05, .0265, sm(u * 1.25)); for (let j = 0; j <= NT; j++) { const a = j / NT * Math.PI * 2; P.setXYZ(i * (NT + 1) + j, p.x - t.y * Math.cos(a) * r, p.y + t.x * Math.cos(a) * r, Math.sin(a) * r); } } P.needsUpdate = true; szg.geometry.computeVertexNormals(); };
  const gl = new THREE.Group(); w.add(gl); const gk = new THREE.Mesh(new THREE.SphereGeometry(.037, 32, 22), toon('#ffffff', { map: texGlowa(kaczor) })); gk.scale.set(1.18, .98, .86); gl.add(gk);
  const kula = (r, m, x, y, z, s = [1, 1, 1]) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m); o.position.set(x, y, z); o.scale.set(...s); gl.add(o); return o; }, bialy = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (const s of [-1, 1]) { kula(.0068, toon('#15121a'), .0145, .0085, s * .0286, [1, 1, .45]); kula(.002, bialy, .0165, .0112, s * .0315); }
  const DZ = [[.028, -.002, .0145, .0155], [.045, -.006, .0105, .0135], [.064, -.0125, .0062, .0145], [.082, -.0155, .0042, .0158], [.092, -.0165, .001, .008]], dziob = siatka(20, 16, (u, v) => { const a = -v * Math.PI * 2; return [probka(DZ, u, 0), probka(DZ, u, 1) + Math.cos(a) * Math.max(.0008, probka(DZ, u, 2)), Math.sin(a) * Math.max(.001, probka(DZ, u, 3))]; }, toon('#ffffff', { map: gladka(kaczor ? '#f0c62c' : '#e8883a'), side: THREE.DoubleSide })); gl.add(dziob);
  for (const s of [-1, 1]) kula(.0022, toon('#4a3a22'), .05, .0015, s * .0075, [1.6, .8, .6]); kula(.0042, toon('#3a3230'), .0905, -.0145, 0, [.8, .7, 1]);
  // ---- skrzydła złożone, zakręcone piórka na kuprze kaczora, skrzydła do lotu ----
  const rzC = x => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (probka(T, m, 0) < x) a = m; else b = m; } return a; }, zloz = [-1, 1].map(s => { const m = siatka(26, 10, (u, v) => { const x = .1 - .3 * u, U = rzC(x), h = .056 * Math.pow(Math.sin(Math.PI * Math.min(1, .12 + .88 * Math.pow(u, .75))), .6) + .002, yy = probka(T, U, 1) + .034 + .022 * sm((u - .55) / .45) - (v - .5) * 2 * h, q = (yy - probka(T, U, 1)) / Math.max(.01, probka(T, U, 2) * .92); return [x, yy, s * (Math.max(.02 * (1 - .5 * u), probka(T, U, 3) * Math.sqrt(Math.max(0, 1 - Math.min(1, q * q)))) + .006)]; }, toon('#ffffff', { map: texSkrz(kaczor), side: THREE.DoubleSide })); w.add(m); return m; });
  if (kaczor) for (const z of [-.008, .008]) { const l = new THREE.Mesh(new THREE.TorusGeometry(.017, .0045, 8, 18, 4.2), toon('#1c1f24')); l.position.set(-.2, .118, z); l.rotation.z = -.5; w.add(l); }
  const lot = [-1, 1].map(s => { const b = new THREE.Group(); b.position.set(.05, .105, s * .06); b.add(siatka(24, 8, (u, v) => { const ch = (.125 * (1 - .35 * u)) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 5))) + .002, x0 = .03 + .045 * Math.sin(u * 2.2) - .13 * u * u; return [x0 - ch * v, .012 * Math.sin(Math.PI * v) - .03 * u * u, s * .4 * u]; }, toon('#ffffff', { map: texLot(kaczor), side: THREE.DoubleSide }))); w.add(b); return b; });
  // ---- łapy z błoną ----
  const pom = toon('#ffffff', { map: gladka('#ff8a2a'), side: THREE.DoubleSide }), nogi = [-1, 1].map(s => { const b = new THREE.Group(); b.position.set(-.03, -.035, s * .045); const sk = new THREE.Mesh(new THREE.CylinderGeometry(.0055, .0065, .06, 10).translate(0, -.03, 0), pom), st = new THREE.Group(); st.position.y = -.06; const sh = new THREE.Shape(); sh.moveTo(-.008, 0); sh.lineTo(.055, -.034); sh.quadraticCurveTo(.05, -.017, .064, 0); sh.quadraticCurveTo(.05, .017, .055, .034); sh.closePath(); st.add(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .004, bevelEnabled: false }).rotateX(-Math.PI / 2), pom)); b.add(sk, st); w.add(b); return { b, st }; });
  w.traverse(o => { if (o.isMesh) o.castShadow = true; }); for (const m of [cialo, gk]) otoczka(m, .004); otoczka(dziob, .0016);
  for (const o of [dziob, ...nogi.map(n => n.b)]) o.traverse(m => m.layers.set(POSTACIE));   // cienkie części na warstwie postaci: kontur świata zakrywał cały kolor
  const f0 = (globalThis.losuj ?? Math.random)() * 6;
  const anim = (t, { plyn = 0, zer = 0, lot: L = 0, bok = null } = {}) => {
    const p = sm(zer), rozgl = .45 * Math.sin(.7 * t + f0) * Math.sin(.31 * t + 2 * f0), kiw = .004 * Math.sin(plyn * 26), sk = p * .012 * Math.sin(9 * t);   // sk: drobne ruchy dzioba przy żerowaniu
    const gx = lerp(lerp(.2 + kiw, .36, L), .27 + sk, p), gy = lerp(lerp(.235 + .002 * Math.sin(1.3 * t + f0), .13, L), -.105 + .6 * sk, p), kat = lerp(lerp(.08, .02, L), 1.15, p);
    szyja(gx, gy, kat); gl.position.set(gx, gy, 0); gl.rotation.set(0, (bok ?? rozgl) * (1 - p) * (1 - L), -kat, 'YZX');
    w.rotation.z = -.2 * p + .05 * L; w.position.y = -.012 * p;
    const f = t * 2 * Math.PI * 4.6 + f0, m = Math.sin(f); lot.forEach((b, k) => { const s = k ? 1 : -1; b.visible = L > .02; b.rotation.x = -s * lerp(1, .2 + .75 * m, sm(L * 1.6)); b.rotation.y = s * lerp(1.1, .1 - .15 * Math.cos(f), sm(L * 1.6)); b.scale.setScalar(Math.max(.05, sm(L * 1.8))); });
    zloz.forEach(b => { b.visible = L < .5; });
    nogi.forEach(({ b, st }, k) => { const a = .5 * Math.sin(plyn * 26 + k * Math.PI); b.rotation.z = lerp(a - .25, -1.75, sm(L)); st.rotation.z = lerp(-.5 - .5 * Math.cos(plyn * 26 + k * Math.PI), -.9, sm(L)); });
  };
  anim(0); g.userData = { anim, kolysz: [], kolizja: [], dziob: gl }; return g;
}
