// Otoczenie nad wodą (drzewa, krzewy, trawa, brzeg, drewno) w tym samym rysunkowym stylu co postacie:
// kształt robi mało dużych brył, a gałęzie, liście, korę i słoje rysuje tekstura (drobna geometria dawałaby siatkę tuszu).
// Losowość WŁASNA (los(ziarno)), niezależna od R() świata – nowe detale nie przesuwają drzew, kamieni ani ryb w scenach.
import * as THREE from 'three';
const grad = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
const los = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const sz = v => { v = Math.max(0, Math.min(255, Math.round(v))); return `rgb(${v},${v},${v})`; };

// ---------- tekstury (odcienie szarości, mnożone przez kolor) ----------
// rys(g, r, n, poz): poz(x, y, fn) powtarza kształt po drugiej stronie krawędzi – kafelek bez szwu
function kafel(n, rep, rys, ziarno) {
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round';
  const w = (x, y, m, fn) => { for (const dx of [0, -n, n]) for (const dy of [0, -n, n]) { if (x + dx < -m || x + dx > n + m || y + dy < -m || y + dy > n + m) continue; g.save(); g.translate(x + dx, y + dy); fn(); g.restore(); } };
  rys(g, los(ziarno), n, w);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// uwaga: silnik przy zmianie sceny zwalnia tekstury z pamięci karty (dispose) – obiekt zostaje i sam wgra się ponownie
const pamiec = {}; const raz = (k, fn) => pamiec[k] || (pamiec[k] = fn());
const plamy = (g, r, n, w, ile, a, b, pr) => { for (let i = 0; i < ile; i++) { const v = a + r() * (b - a), R = pr * (.5 + r()); w(r() * n, r() * n, R, () => { const q = g.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, `rgba(${v | 0},${v | 0},${v | 0},.55)`); q.addColorStop(1, `rgba(${v | 0},${v | 0},${v | 0},0)`); g.fillStyle = q; g.fillRect(-R, -R, 2 * R, 2 * R); }); } };

export const TEK = {
  igly: () => raz('igly', () => kafel(256, [1, 1], (g, r, n, w) => {   // gałązki świerka: krótkie, grube pociągnięcia w dół i na boki
    g.fillStyle = sz(222); g.fillRect(0, 0, n, n);
    for (let i = 0; i < 190; i++) { const x = r() * n, y = r() * n, L = 18 + r() * 20, k = (r() - .5) * 12, d = r() < .55; w(x, y, 45, () => { g.strokeStyle = sz(d ? 158 + r() * 18 : 252); g.lineWidth = d ? 4 : 3; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(k * .2, L * .5, k, L); g.stroke(); }); } }, 5)),
  liscie: () => raz('liscie', () => kafel(256, [1, 1], (g, r, n, w) => {   // liście: łuskowate kępki – ciemny spód, jasny wierzch
    g.fillStyle = sz(214); g.fillRect(0, 0, n, n);
    const lisc = (x, y, R, k, v) => w(x, y, R * 2, () => { g.rotate(k); g.fillStyle = v; g.beginPath(); g.moveTo(-R, 0); g.quadraticCurveTo(0, -R * .85, R, 0); g.quadraticCurveTo(0, R * .85, -R, 0); g.fill(); });
    for (let i = 0; i < 150; i++) { const x = r() * n, y = r() * n, R = 10 + r() * 6, k = r() * 6.28; lisc(x + 2, y + 4, R, k, sz(160)); lisc(x, y, R, k, sz(r() < .4 ? 253 : 226)); } }, 9)),
  kora: () => raz('kora', () => kafel(256, [1, 1], (g, r, n, w) => {   // kora: pionowe spękania i sęki
    g.fillStyle = sz(225); g.fillRect(0, 0, n, n);
    for (let i = 0; i < 46; i++) { const x = r() * n, y = r() * n, L = 50 + r() * 90, j = i % 3 === 0; w(x, y, 145, () => { g.strokeStyle = sz(j ? 252 : 128 + r() * 30); g.lineWidth = j ? 5 : 4 + r() * 4; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(9, L * .3, -9, L * .6, 3, L); g.stroke(); }); }
    for (let i = 0; i < 3; i++) w(r() * n, r() * n, 24, () => { g.fillStyle = sz(120); g.beginPath(); g.ellipse(0, 0, 9, 14, 0, 0, 7); g.fill(); g.strokeStyle = sz(240); g.lineWidth = 4; g.stroke(); }); }, 12)),
  brzoza: () => raz('brzoza', () => kafel(256, [1, 1], (g, r, n, w) => {   // brzoza: biała kora, czarne poziome kreski i trójkątne spękania
    g.fillStyle = sz(246); g.fillRect(0, 0, n, n);
    for (let i = 0; i < 30; i++) { const L = 14 + r() * 42; w(r() * n, r() * n, 60, () => { g.strokeStyle = sz(i % 4 ? 62 : 190); g.lineWidth = 3 + r() * 5; g.beginPath(); g.moveTo(-L / 2, 0); g.quadraticCurveTo(0, 5, L / 2, 0); g.stroke(); }); } }, 21)),
  trawa: () => raz('trawa', () => kafel(512, [80, 80], (g, r, n, w) => {   // murawa: miękkie plamy tonu i kępki po 3–4 źdźbła (bez ciemnych kropek)
    g.fillStyle = sz(238); g.fillRect(0, 0, n, n); plamy(g, r, n, w, 18, 205, 255, 90);
    for (let i = 0; i < 95; i++) { const d = i % 3 ? 1 : 0, m = 3 + (r() * 2 | 0), s = .8 + r() * .7; w(r() * n, r() * n, 30, () => { g.strokeStyle = sz(d ? 188 + r() * 14 : 255); g.lineWidth = 3.4; for (let k = 0; k < m; k++) { const b = (k - (m - 1) / 2) * 6 * s; g.beginPath(); g.moveTo(b * .5, 0); g.quadraticCurveTo(b * .7, -9 * s, b * 1.7, -(13 + 5 * (k % 2)) * s); g.stroke(); } }); } }, 3)),
  dno: () => raz('dno', () => kafel(1024, [100, 100], (g, r, n, w) => {   // piasek i dno z bliska: drobne ziarno, faliste zmarszczki, małe kamyki z jasnym wierzchem (kafelek 2,6 m)
    g.fillStyle = sz(240); g.fillRect(0, 0, n, n); plamy(g, r, n, w, 14, 212, 255, 200);
    for (let i = 0; i < 5200; i++) { g.fillStyle = sz(208 + r() * 47); const q = 2 + r() * 2; g.fillRect(r() * n, r() * n, q, q); }
    for (let i = 0; i < 26; i++) { const L = 120 + r() * 170; w(r() * n, r() * n, 300, () => { g.strokeStyle = sz(i % 2 ? 224 : 254); g.lineWidth = 6; g.beginPath(); g.moveTo(-L / 2, 0); g.bezierCurveTo(-L / 4, -16, L / 4, 16, L / 2, 0); g.stroke(); }); }
    for (let i = 0; i < 120; i++) { const R = 3 + r() * r() * 8, k = r() * 3; w(r() * n, r() * n, 16, () => { g.rotate(k); g.fillStyle = sz(182); g.beginPath(); g.ellipse(0, 1.5, R * 1.2, R, 0, 0, 7); g.fill(); g.fillStyle = sz(r() < .5 ? 218 : 244); g.beginPath(); g.ellipse(0, 0, R * 1.05, R * .8, 0, 0, 7); g.fill(); }); } }, 7)),
  drewno: () => raz('drewno', () => kafel(256, [1, 1], (g, r, n, w) => {   // deska: słoje wzdłuż osi u, kilka sęków
    g.fillStyle = sz(236); g.fillRect(0, 0, n, n);
    for (let i = 0; i < 17; i++) { const y = (i + .5) * n / 17, a = 2 + r() * 4, f = r() * 6.28; g.strokeStyle = sz(i % 4 === 0 ? 176 : i % 4 === 2 ? 254 : 206); g.lineWidth = 2 + r() * 3; g.beginPath(); for (let x = 0; x <= n; x += 8) g.lineTo(x, y + a * Math.sin(x / n * 6.2832 + f)); g.stroke(); }
    for (let i = 0; i < 1; i++) w(r() * n, r() * n, 26, () => { for (const [R, v] of [[9, 212], [6, 232], [3, 176]]) { g.fillStyle = sz(v); g.beginPath(); g.ellipse(0, 0, R * 1.5, R * .8, 0, 0, 7); g.fill(); } }); }, 33)),
  skala: () => raz('skala', () => kafel(256, [2, 1], (g, r, n, w) => {   // kamień: plamy tonu, drobne pory, kilka jasnych żyłek i rys
    g.fillStyle = sz(232); g.fillRect(0, 0, n, n); plamy(g, r, n, w, 16, 178, 255, 46);
    for (let i = 0; i < 70; i++) { const R = 1.5 + r() * 2.5; g.fillStyle = sz(i % 3 ? 168 : 255); g.beginPath(); g.ellipse(r() * n, r() * n, R * 1.3, R, r() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 9; i++) { const L = 40 + r() * 60, k = r() * 3; w(r() * n, r() * n, 105, () => { g.rotate(k); g.strokeStyle = sz(i % 3 ? 150 : 255); g.lineWidth = 2 + r() * 2; g.beginPath(); g.moveTo(-L / 2, 0); g.bezierCurveTo(-L / 5, -9, L / 6, 10, L / 2, -3); g.stroke(); }); } }, 51)),
  zdzblo: () => raz('zdzblo', () => kafel(128, [1, 1], (g, r, n) => {   // liść trzciny i pałki (v wzdłuż liścia): jasny nerw środkowy, delikatne żyłki, ciemniejszy brzeg
    g.fillStyle = sz(232); g.fillRect(0, 0, n, n); for (let x = 8; x < n; x += 13) { g.fillStyle = sz(204); g.fillRect(x, 0, 4, n); }
    g.fillStyle = sz(165); g.fillRect(0, 0, 9, n); g.fillRect(n - 9, 0, 9, n); g.fillStyle = sz(255); g.fillRect(n / 2 - 7, 0, 14, n); }, 61)),
  kolba: () => raz('kolba', () => kafel(128, [3, 2], (g, r, n, w) => {   // aksamitna kolba pałki: gęste drobne włoski
    g.fillStyle = sz(222); g.fillRect(0, 0, n, n); for (let i = 0; i < 170; i++) { const L = 7 + r() * 7; w(r() * n, r() * n, 16, () => { g.strokeStyle = sz(i % 2 ? 165 : 255); g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.lineTo((r() - .5) * 3, L); g.stroke(); }); } }, 71)),
  poszycie: () => raz('poszycie', () => kafel(256, [1, 1], (g, r, n, w) => {   // malowana burta: łączenia klepek i delikatne ślady pędzla
    g.fillStyle = sz(246); g.fillRect(0, 0, n, n);
    for (let i = 0; i < 40; i++) { const L = 40 + r() * 90; w(r() * n, r() * n, 130, () => { g.strokeStyle = sz(i % 2 ? 234 : 255); g.lineWidth = 2 + r() * 3; g.beginPath(); g.moveTo(-L / 2, 0); g.lineTo(L / 2, 0); g.stroke(); }); }
    for (let i = 0; i < 4; i++) { const y = (i + .5) * n / 4; g.fillStyle = sz(150); g.fillRect(0, y, n, 5); g.fillStyle = sz(255); g.fillRect(0, y + 5, n, 4); } }, 41)),
};

// ---------- bryły ----------
class Bryla {   // zbiera trójkąty: pozycja, normalna, uv, odcień (kolor wierzchołka jako mnożnik)
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  w(p, n, u, c) { this.p.push(...p); this.n.push(...n); this.u.push(...u); this.c.push(c, c, c); }
  dodaj(geo, odcien, m) { const g = (geo.index ? geo.toNonIndexed() : geo); if (m) g.applyMatrix4(m); const a = g.attributes; for (let i = 0; i < a.position.count; i++) { const p = [a.position.getX(i), a.position.getY(i), a.position.getZ(i)]; this.w(p, [a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i)], [a.uv.getX(i), a.uv.getY(i)], odcien(p)); } return this; }
  geo() { const g = new THREE.BufferGeometry(), A = (k, n) => new THREE.Float32BufferAttribute(k, n); g.setAttribute('position', A(this.p, 3)); g.setAttribute('normal', A(this.n, 3)); g.setAttribute('uv', A(this.u, 2)); g.setAttribute('color', A(this.c, 3)); return g; }
}
// świerk: 5 pięter gałęzi, każde to opadająca „spódnica” z ząbkowanym brzegiem; y od -2,2 do 3,4 względem środka, promień ok. 1,7
function swierk(ziarno, snieg) {
  const r = los(ziarno), b = new Bryla(), P = 6;
  for (let t = 0; t < P; t++) { const q = t / (P - 1), yD = -2.15 + 4.15 * Math.pow(q, .95), R = 1.78 * (1 - q * .78), h = 1.75 - .45 * q, N = Math.round(11 - 4 * q), f = r() * 6.28;
    const rim = []; for (let i = 0; i < 2 * N; i++) { const cz = i % 2 === 0; rim.push({ a: f + (i + (r() - .5) * .35) / (2 * N) * Math.PI * 2, r: R * (cz ? 1 + (r() - .5) * .16 : .76), y: yD + (cz ? -.1 - r() * .1 : .12) }); }
    const pier = [[0, h], [.34, h * .52], [.72, h * .18]];   // profil wklęsły: gałęzie odchodzą w bok i opadają
    const pt = (i, k) => { const e = rim[(i + 2 * N) % (2 * N)], a = e.a + (i >= 2 * N ? Math.PI * 2 : 0); return k < 3 ? { p: [Math.cos(a) * e.r * pier[k][0], yD + pier[k][1], Math.sin(a) * e.r * pier[k][0]], a, k } : { p: [Math.cos(a) * e.r, e.y, Math.sin(a) * e.r], a, k }; };
    const odc = snieg ? [.98, 1.02, 1, .5] : [.62, .8, 1, 1.22], uv = (i, k) => [i / (2 * N) * Math.max(2, Math.round(R * 3)), 1 - [0, .4, .75, 1.05][k] * 1.1];
    const W = (i, k) => { const e = pt(i, k); b.w(e.p, new THREE.Vector3(Math.cos(e.a), .62, Math.sin(e.a)).normalize().toArray(), uv(i, k), odc[k]); };
    for (let i = 0; i < 2 * N; i++) for (let k = 0; k < 3; k++) { W(i, k); W(i + 1, k); W(i, k + 1); W(i + 1, k); W(i + 1, k + 1); W(i, k + 1); } }
  return b.geo();
}
// korona liściasta: kilka zachodzących kęp o nierównym brzegu; jaśniejsza u góry, ciemna od spodu; promień ok. 1,6
function korona(ziarno, { n = 8, wys = 1, szer = 1 } = {}) {
  const r = los(ziarno), b = new Bryla(), kepy = [[0, .1, 0, 1.12]];
  for (let i = 0; i < n; i++) { const g = i < n * .68, a = i * 2.4 + r() * .5, d = g ? .82 + r() * .16 : .38 + r() * .12; kepy.push([Math.cos(a) * d * szer, (g ? -.35 + r() * .5 : .78 + r() * .25) * wys, Math.sin(a) * d * szer, g ? .72 + r() * .2 : .7 + r() * .15]); }
  const v = new THREE.Vector3(), c = new THREE.Vector3(), N = new THREE.Vector3();
  for (const [x, y, z, R] of kepy) { const g = new THREE.IcosahedronGeometry(1, 2), a = g.attributes, ob = r() * 5; c.set(x, y, z);
    for (let i = 0; i < a.position.count; i++) { v.set(a.position.getX(i), a.position.getY(i), a.position.getZ(i)); const s = Math.sin(v.x * 9.1 + ob) * Math.sin(v.y * 8.3 + ob * 2) * Math.sin(v.z * 8.7 + 1), k = R * (1 + .17 * s);
      N.copy(v).multiplyScalar(.75).add(new THREE.Vector3(x, y * .8 + .15, z).multiplyScalar(.5)).normalize(); const p = v.clone().multiplyScalar(k).add(c);
      b.w([p.x, p.y, p.z], N.toArray(), [a.uv.getX(i) * 4 * Math.max(1, Math.round(R)), a.uv.getY(i) * 2], .72 + .42 * Math.max(0, Math.min(1, (p.y / wys + 1.1) / 2.4)) + .19 * v.y); } }
  return b.geo();
}
// pień z nabiegami korzeniowymi (y od -1,1 do 1,1); gal: konary wchodzące w koronę
function pien(ziarno, { r0 = .25, r1 = .15, gal = 0 } = {}) {
  const r = los(ziarno), b = new Bryla(), g = new THREE.CylinderGeometry(r1, r0, 2.5, 10, 5), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), d = Math.max(0, (-.55 - y) / .7), k = 1 + d * d * (.55 + .4 * Math.cos(a * 4 + ziarno)); p.setX(i, p.getX(i) * k + .04 * Math.sin(y * 2 + ziarno)); p.setZ(i, p.getZ(i) * k); p.setY(i, y - .1); }
  g.computeVertexNormals(); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * 1.6);
  b.dodaj(g, q => .82 + .16 * (q[1] + 1.3) / 2.4);
  for (let i = 0; i < gal; i++) { const L = 1.25, m = new THREE.Matrix4().makeRotationY(i * 2.3 + r()).multiply(new THREE.Matrix4().makeTranslation(.05, .55 + i * .16, 0)).multiply(new THREE.Matrix4().makeRotationZ(-.72)).multiply(new THREE.Matrix4().makeTranslation(0, L / 2, 0)); b.dodaj(new THREE.CylinderGeometry(.045, .085, L, 6), () => .85, m); }
  return b.geo();
}

// ---------- las ----------
// lista = [{ x, y, z, sc, rot }]; dodaj(mesh) wstawia do sceny. Kolor sztuki lekko się różni, brzozy wśród liściastych.
export function posadzLas(lista, dodaj, { liscie = false, snieg = false, kolor, jesien } = {}) {
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3(), K = new THREE.Color();
  const grupy = {}; lista.forEach((d, i) => { const w = liscie ? (i % 4 === 1 ? 'brzoza' : 'lisc' + i % 2) : 'swierk' + i % 2; (grupy[w] ||= []).push({ ...d, i }); });
  for (const [w, dr] of Object.entries(grupy)) { const b = w === 'brzoza', l = liscie, nr = +w.at(-1) || 0;
    const gP = b ? pien(5, { r0: .15, r1: .09, gal: 3 }) : pien(3 + nr, l ? { gal: 3 } : { r0: .24, r1: .12 });
    const gK = !l ? swierk(17 + 8 * nr, snieg) : b ? korona(41, { n: 9, wys: 1.35, szer: .72 }) : korona(23 + 6 * nr);
    const mP = new THREE.InstancedMesh(gP, toon(b ? '#f1ede2' : l ? '#7b5638' : '#74492f', { map: b ? TEK.brzoza() : TEK.kora(), vertexColors: true }), dr.length);
    const mK = new THREE.InstancedMesh(gK, toon('#ffffff', { map: snieg ? null : l ? TEK.liscie() : TEK.igly(), vertexColors: true, side: l ? THREE.FrontSide : THREE.DoubleSide }), dr.length);
    dr.forEach((d, k) => { const h = los(d.i * 97 + 13); h(); const a = h() - .5, c = h() - .5;
      q.setFromAxisAngle(Y, d.rot); mP.setMatrixAt(k, M.compose(P.set(d.x, d.y + 1.1 * d.sc, d.z), q, S.set(d.sc, d.sc, d.sc)));
      mK.setMatrixAt(k, M.compose(P.set(d.x, d.y + (l ? b ? 3.6 : 3.4 : 3.6) * d.sc, d.z), q, S.set(d.sc * (1 + a * .14), d.sc * (l ? .92 : 1), d.sc * (1 + a * .14))));
      K.set(snieg ? '#eef4f9' : jesien && l ? jesien[d.i % jesien.length] : kolor || (l ? b ? '#7fb94a' : '#58a53e' : '#368450')); if (!snieg) K.offsetHSL(a * .035, 0, c * .07); mK.setColorAt(k, K); });
    dodaj(mP); dodaj(mK); }
}
// kępa podwodnej trawy: wygięte, zwężające się wstążki (ciemne u dołu, jasne na końcach) zamiast sztywnych stożków
export function kepaDenna() {
  const b = new Bryla(), N = [0, .8, .6];
  for (let i = 0; i < 11; i++) { const a = i * 2.4, h = .17 + .17 * ((i * 5 % 11) / 11), o = .008 + .012 * (i % 3), L = h * (.18 + .5 * ((i * 7 % 11) / 11)), w = .0075, ca = Math.cos(a), sa = Math.sin(a), K = 4, pk = [];
    for (let k = 0; k <= K; k++) { const u = k / K, d = o + L * u * u, y = h * (u - .12 * u * u), ww = w * (1 - u * .92) * (.7 + u * .9); pk.push([[ca * d - sa * ww, y, sa * d + ca * ww], [ca * d + sa * ww, y, sa * d - ca * ww], .62 + .6 * u]); }
    for (let k = 0; k < K; k++) { const [A, B, c] = pk[k], [C, D, c2] = pk[k + 1]; b.w(A, N, [0, 0], c); b.w(B, N, [0, 0], c); b.w(C, N, [0, 0], c2); b.w(B, N, [0, 0], c); b.w(D, N, [0, 0], c2); b.w(C, N, [0, 0], c2); } }
  return b.geo();
}
// drobiazgi na dnie w miejscu akcji (promień R wokół x, z): kamyki i muszle szczeżuj; własna losowość, małe (≤ 8 cm), ryby ich nie omijają
export function drobiazgiDna(H, dodaj, x0, z0, { n = 150, promien = 3.2, muszle = 7, ziarno = 77 } = {}) {
  const r = los(ziarno), ks = new THREE.IcosahedronGeometry(1, 2), p = ks.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .13 * Math.sin(p.getX(i) * 3.1 + 1) * Math.cos(p.getZ(i) * 2.7) + .08 * Math.sin(p.getY(i) * 5); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } ks.computeVertexNormals();
  { const nn = ks.attributes.normal; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)).normalize(); nn.setXYZ(i, v.x, v.y, v.z); } }
  const kam = new THREE.InstancedMesh(ks, toon('#ffffff', { map: TEK.skala() }), n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), K = new THREE.Color();
  const wach = new THREE.SphereGeometry(1, 18, 8, 0, 6.2832, 0, 1.57), wp = wach.attributes.position, kol = []; for (let i = 0; i < wp.count; i++) { const x = wp.getX(i), z = wp.getZ(i); wp.setXYZ(i, x * (1 + .15 * x), wp.getY(i) * .5, z * (.62 + .1 * x)); const d = Math.hypot(x - .45, z), pr = .5 + .5 * Math.sin(d * 24); kol.push(.72 + .28 * pr, .72 + .28 * pr, .72 + .28 * pr); } wach.setAttribute('color', new THREE.Float32BufferAttribute(kol, 3)); wach.computeVertexNormals();
  const mus = new THREE.InstancedMesh(wach, toon('#ffffff', { vertexColors: true, side: THREE.DoubleSide }), muszle);
  const poloz = (m, i, s, wys, kolory) => { const a = r() * 6.28, d = promien * Math.sqrt(r()), x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d, y = H(x, z); if (y > -.3) { m.setMatrixAt(i, M.makeScale(0, 0, 0)); return; }
    const gx = (H(x + .1, z) - H(x - .1, z)) / .2, gz = (H(x, z + .1) - H(x, z - .1)) / .2; Q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-gx, 1, -gz).normalize()).multiply(new THREE.Quaternion().setFromEuler(E.set(0, r() * 6.28, 0)));
    m.setMatrixAt(i, M.compose(new THREE.Vector3(x, y + s * wys * .25, z), Q, new THREE.Vector3(s * (1 + r() * .5), s * wys, s))); m.setColorAt(i, K.set(kolory[i % kolory.length]).offsetHSL(0, 0, (r() - .5) * .1)); };
  for (let i = 0; i < n; i++) poloz(kam, i, .009 + .03 * Math.pow(r(), 3), .55, ['#a9a392', '#8f8a7c', '#b8ad93', '#7f7e79', '#988a76']);
  for (let i = 0; i < muszle; i++) poloz(mus, i, .035 + .02 * r(), .8, ['#8d7a4c', '#a8925c', '#6f6a45']);
  for (const m of [kam, mus]) { m.receiveShadow = true; m.frustumCulled = false; dodaj(m); }
}
// ---------- trawa na brzegu: kępki źdźbeł i kwiaty (bez tuszu), krzewy na skraju lasu ----------
export function murawa(H, dodaj, { kolor = '#79b84a', kwiaty = true, n = 3600 } = {}) {
  const r = los(4711), b = new Bryla();
  for (let i = 0; i < 8; i++) { const a = i * 2.4, h = .17 + .13 * ((i * 5 % 8) / 8), w = .017, o = .05 + .03 * (i % 3), L = .05 + .09 * ((i * 3 % 7) / 7), x = Math.cos(a) * o, z = Math.sin(a) * o, sx = -Math.sin(a) * w, sz2 = Math.cos(a) * w, N = [0, 1, 0];
    const A = [x - sx, -.03, z - sz2], B = [x + sx, -.03, z + sz2], C = [x - sx * .7 + Math.cos(a) * L * .35, h * .6, z - sz2 * .7 + Math.sin(a) * L * .35], D = [x + sx * .7 + Math.cos(a) * L * .35, h * .6, z + sz2 * .7 + Math.sin(a) * L * .35], T = [x + Math.cos(a) * L, h, z + Math.sin(a) * L];
    for (const [p, c] of [[A, .66], [B, .66], [C, .95], [B, .66], [D, .95], [C, .95], [C, .95], [D, .95], [T, 1.2]]) b.w(p, N, [0, 0], c); }
  const tr = new THREE.InstancedMesh(b.geo(), toon('#ffffff', { vertexColors: true, side: THREE.DoubleSide }), n);
  const kw = new Bryla(), srodek = [0, .24, 0]; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, d = .42, R = .062; kw.w(srodek, [0, 1, 0], [0, 0], 1); kw.w([Math.cos(a + d) * R, .25, Math.sin(a + d) * R], [0, 1, 0], [0, 0], 1); kw.w([Math.cos(a - d) * R, .25, Math.sin(a - d) * R], [0, 1, 0], [0, 0], 1); }
  const NK = 420, pl = new THREE.InstancedMesh(kw.geo(), toon('#ffffff', { side: THREE.DoubleSide }), NK), oc = new THREE.InstancedMesh(new THREE.SphereGeometry(.02, 6, 4).translate(0, .253, 0), toon('#f2b51f'), NK);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), P = new THREE.Vector3(), K = new THREE.Color(); let i = 0, j = 0;
  for (let k = 0; k < 60000 && i < n; k++) { const x = (r() - .5) * 130, z = (r() - .5) * 120, y = H(x, z), u = r(), v = r(), w = r(), f = r(); if (y < .5 || y > 7) continue;
    const plat = .5 + .5 * Math.sin(x * .9 + 2 * Math.sin(z * .5)) * Math.cos(z * .8); if (f > .25 + .75 * plat) continue;   // trawa rośnie płatami
    const s = (.8 + .9 * u) * (y < .8 ? .8 : 1); tr.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set((v - .5) * .2, w * 6.28, (u - .5) * .2)), S.set(s, s, s))); tr.setColorAt(i++, K.set(kolor).offsetHSL((v - .5) * .03, .02, -.05 + (w - .5) * .09));
    if (kwiaty && j < NK && plat > .55 && f < .22) { const x2 = x + (u - .5) * .5, z2 = z + (v - .5) * .5; M.compose(P.set(x2, H(x2, z2) - .02, z2), Q, S.set(s, s, s)); pl.setMatrixAt(j, M); oc.setMatrixAt(j, M); pl.setColorAt(j++, K.set(Math.sin(x * .35 + z * .2) > .1 ? '#ffffff' : w < .5 ? '#ffd94a' : '#c58be0')); } }
  tr.count = i; pl.count = oc.count = j; for (const m of [tr, pl, oc]) { m.userData.murawa = true; m.receiveShadow = m === tr; dodaj(m); }
}
export function krzewy(lista, dodaj, { jesien } = {}) {   // niskie krzewy na skraju lasu – te same kępy co korony
  const m = new THREE.InstancedMesh(korona(61, { n: 6, wys: .62, szer: 1.05 }), toon('#ffffff', { map: TEK.liscie(), vertexColors: true }), lista.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), K = new THREE.Color();
  lista.forEach((d, i) => { m.setMatrixAt(i, M.compose(new THREE.Vector3(d.x, d.y + .42 * d.sc, d.z), Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), d.rot), new THREE.Vector3(d.sc, d.sc, d.sc))); m.setColorAt(i, K.set(jesien ? jesien[i % jesien.length] : ['#4b9440', '#6aa845', '#5b9a55'][i % 3])); });
  m.userData.murawa = true; dodaj(m);
}
// teren: trawa nad brzegiem, piasek/dno poniżej – dwie tekstury mieszane płynnie według wysokości
const gradM = grad.clone(); gradM.minFilter = gradM.magFilter = THREE.LinearFilter; gradM.needsUpdate = true;   // miękkie cieniowanie stoków (progi toon dawały kanciaste jasne plamy)
export function materialTerenu(snieg) {
  const m = toon('#ffffff', { vertexColors: true, map: TEK.trawa(), gradientMap: gradM }), dno = { value: TEK.dno() }, prog = { value: new THREE.Vector2(snieg ? .02 : .42, snieg ? .06 : .62) };
  m.onBeforeCompile = sh => { sh.uniforms.uDno = dno; sh.uniforms.uProg = prog;
    sh.vertexShader = 'varying float vWys;\nvarying vec2 vPl;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vWys = position.y; vPl = position.xz;');
    sh.fragmentShader = 'uniform sampler2D uDno;\nuniform vec2 uProg;\nvarying float vWys;\nvarying vec2 vPl;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
      { vec3 tG = texture2D(map, vMapUv).rgb; vec3 tD = texture2D(uDno, vPl / 2.6).rgb; diffuseColor.rgb *= mix(tD, ${snieg ? 'mix(tG, vec3(1.), .8)' : 'tG'}, smoothstep(uProg.x, uProg.y, vWys)); }`); };
  m.customProgramCacheKey = () => 'terenDwaRodzaje' + (snieg ? 1 : 0); return m;
}
// zdejmij kępki i krzewy z prostokąta (pomost, łódka, budowla)
export function skosMurawe(scena, x0, x1, z0, z1) { const M = new THREE.Matrix4(), Z = new THREE.Matrix4().makeScale(0, 0, 0);
  scena.traverse(o => { if (!o.userData?.murawa) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); const x = M.elements[12], z = M.elements[14]; if (x > x0 && x < x1 && z > z0 && z < z1) o.setMatrixAt(i, Z); } o.instanceMatrix.needsUpdate = true; }); }
