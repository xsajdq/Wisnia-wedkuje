// Biblioteka przynęt 3D (Wiśnia Wędkuje), wersja 2: prawdziwe bryły z obrysem tuszem i rysunkową teksturą, w stylu postaci z postacie.js.
// Każda przynęta: widok z boku w płaszczyźnie xy, „nos” (miejsce wiązania żyłki) w prawo (+x), grzbiet w górę (+y), bok do widza (+z).
// stworzX({ dl, ... }) zwraca THREE.Group, a grupa.userData.przyneta = { anim(t, st), dl, nos }:
//   dl – długość przynęty w jednostkach świata, nos – punkt wiązania żyłki (lokalnie). Punkt `nos` NIE rusza się w trakcie pracy przynęty.
// Praca jest liczona wprost z czasu t (bez stanu), częstotliwość jest stała, a st.predkosc (0..1,3) zmienia tylko zamach – płynna zmiana
// prędkości nigdy nie daje przeskoku fazy. Guma naprawdę się wygina (fala biegnie po ogonku), blachy i woblery obracają się w 3D.
// Poprzednia, płaska wersja: atlas3d/wzory/przynety_v1/przynety.js.
import * as THREE from 'three';
import { INK, POSTACIE, narzedzia } from './postacie.js';
const { obrys, wypelnij, lg, nowyNumer, bryla3 } = narzedzia;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, sin = Math.sin, cos = Math.cos;
const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = t => { t = kl(t); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
const STAL = '#c3cbd3', TUSZ = .0062;   // grubość konturu w ułamku długości przynęty
const zamach = st => kl(st.predkosc ?? 1, 0, 1.3);
const faza = () => (globalThis.losuj ?? Math.random)() * 6;
const los = z => () => (z = (z * 16807) % 2147483647) / 2147483647;   // własna losowość tekstur (nie zużywa losuj())

// ---------- tekstury ----------
// widok z boku: x = 0 nos … W ogon, y = 0 grzbiet … H brzuch (na bryle odbija się symetrycznie na oba boki)
function tekstura(rys, W = 512, H = 192) { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.lineJoin = g.lineCap = 'round'; rys(g, W, H);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const wypelnijCala = (g, W, H, stopy) => { g.fillStyle = lg(g, 0, 0, 0, H, stopy); g.fillRect(0, 0, W, H); };
const kol = (k, d) => { const c = new THREE.Color(k), h = {}; c.getHSL(h, THREE.SRGBColorSpace); return '#' + c.setHSL(h.h, h.s, kl(h.l + d), THREE.SRGBColorSpace).getHexString(THREE.SRGBColorSpace); };   // jaśniej / ciemniej
const pasek = (g, x0, y0, x1, y1, w, k) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); obrys(g, w, k); };
function brokat(g, W, H, n, k, z = 7) { const r = los(z); g.fillStyle = k; for (let i = 0; i < n; i++) { const x = r() * W, y = H * (.12 + .7 * r()), a = 1.6 + 2.6 * r(); g.beginPath(); g.moveTo(x - a, y); g.lineTo(x, y - a); g.lineTo(x + a, y); g.lineTo(x, y + a); g.fill(); } }
const metal = (a, b, c) => tekstura((g, W, H) => { wypelnijCala(g, W, H, [[0, b], [.2, a], [.42, b], [.6, a], [.8, b], [1, c]]); }, 64, 128);
const METALE = {}; const tekMetal = n => METALE[n] ??= n === 'zloto' ? metal('#fff0b0', '#dfaa3c', '#8a5e18') : n === 'miedz' ? metal('#ffd9b8', '#c9764a', '#7a3a20') : n === 'olow' ? metal('#c4ccd4', '#7d8790', '#454c55') : metal('#ffffff', '#b9c3cc', '#68727d');

// ---------- bryły ----------
// CIAŁO z przekrojów: prof(f) → [x, y, góra, dół, bok] (ułamki długości; f 0 = nos, 1 = ogon). Zwraca siatkę, którą można wygiąć:
// gnij(th, psi): th(f) – kąt osi w pionie (w górę dodatni), psi(f) – kąt w bok; zwraca { p, d, u, w } końca (do doczepienia ogonka, kotwicy).
function cialo(s, prof, tex, { NU = 34, NV = 20, gr = TUSZ, kap = [.12, .12], tusz = true } = {}) {
  const P = []; for (let i = 0; i <= NU; i++) { const f = .5 - .5 * cos(PI * i / NU), q = prof(f).slice(); const z0 = kap[0] ? sm(1) * Math.sqrt(1 - (1 - kl(f / kap[0])) ** 2) : 1, z1 = kap[1] ? Math.sqrt(1 - (1 - kl((1 - f) / kap[1])) ** 2) : 1; for (let k = 2; k < 5; k++) q[k] *= Math.max(.02, z0 * z1); P.push([f, ...q]); }
  const n = (NU + 1) * (NV + 1), poz = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [];
  for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { const k = i * (NV + 1) + j, a = j / NV * 2; uv[k * 2] = P[i][0]; uv[k * 2 + 1] = 1 - (a <= 1 ? a : 2 - a); }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(poz, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const ZERO = () => 0, d = V(), u = V(), w = V(), p = V();
  const gnij = (th = ZERO, psi = ZERO) => { p.set(P[0][1], P[0][2], 0);
    for (let i = 0; i <= NU; i++) { const [f, x, y, hg, hd, hz] = P[i], a = th(f), b = psi(f); d.set(-cos(a) * cos(b), sin(a), cos(a) * sin(b)); u.set(sin(a) * cos(b), cos(a), -sin(a) * sin(b)); w.set(sin(b), 0, cos(b));
      if (i) { p.addScaledVector(d, P[i - 1][1] - x); p.addScaledVector(u, y - P[i - 1][2]); }
      for (let j = 0; j <= NV; j++) { const al = j / NV * 2 * PI, c = cos(al), v = c * (c > 0 ? hg : hd), z = sin(al) * hz, k = (i * (NV + 1) + j) * 3; poz[k] = (p.x + u.x * v + w.x * z) * s; poz[k + 1] = (p.y + u.y * v + w.y * z) * s; poz[k + 2] = (p.z + u.z * v + w.z * z) * s; } }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    const N = geo.attributes.normal; for (let i = 0; i <= NU; i++) { const a = i * (NV + 1), b = a + NV, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
    return { p: p.clone().multiplyScalar(s), d: d.clone(), u: u.clone(), w: w.clone() }; };
  gnij(); const m = bryla3(geo, '#ffffff', gr * s, { map: typeof tex === 'string' ? tekstura((g, W, H) => { g.fillStyle = tex; g.fillRect(0, 0, W, H); }, 8, 8) : tex, tusz });
  m.frustumCulled = false; m.children.forEach(c => { c.frustumCulled = false; }); m.gnij = gnij; return m;
}
// profil z tabeli [[f, x, y, góra, dół, bok]…], gładko między wierszami
const tab = T => f => { let i = 0; while (i < T.length - 2 && f > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], u = kl((f - a[0]) / (b[0] - a[0])), pr = T[i - 1] || a, na = T[i + 2] || b;
  return a.slice(1).map((v, k) => { const A = v, B = b[k + 1], h = b[0] - a[0], ma = pr === a ? (B - A) / h : (B - pr[k + 1]) / (b[0] - pr[0]), mb = na === b ? (B - A) / h : (na[k + 1] - A) / (na[0] - a[0]), u2 = u * u, u3 = u2 * u; return A * (2 * u3 - 3 * u2 + 1) + ma * h * (u3 - 2 * u2 + u) + B * (3 * u2 - 2 * u3) + mb * h * (u3 - u2); }); };
function scal(gs) { const p = [], n = [], uv = [], ix = []; let o = 0;   // jedna siatka z kilku (mniej rysowań)
  for (const g0 of gs) { const g = g0; p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array); for (const i of g.index.array) ix.push(i + o); o += g.attributes.position.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g; }
// drut wzdłuż punktów (ułamki), z ostrym grotem i zadziorem na końcu (grot = true)
function drut(s, pts, r, grot = false) { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p).multiplyScalar(s)), false, 'centripetal'), g = [new THREE.TubeGeometry(c, pts.length * 6, r * s, 8)];
  if (grot) { const e = c.getPoint(1), d = c.getTangent(1).normalize(), st = new THREE.ConeGeometry(r * 1.05 * s, r * 6 * s, 8), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d); st.applyQuaternion(q); st.translate(...e.clone().addScaledVector(d, r * 2.9 * s).toArray()); g.push(st);
    const w = V(...pts[Math.max(0, pts.length - 3)]).multiplyScalar(s).sub(e); w.addScaledVector(d, -w.dot(d)).normalize(); const z = new THREE.ConeGeometry(r * .7 * s, r * 5 * s, 6), dz = d.clone().multiplyScalar(-1).addScaledVector(w, .75).normalize(); z.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dz)); z.translate(...e.clone().addScaledVector(dz, r * 2 * s).toArray()); g.push(z); }
  return scal(g); }
const torus = (s, R, r, poz = [0, 0, 0], os = 'z') => { const g = new THREE.TorusGeometry(R * s, r * s, 8, 22); if (os === 'x') g.rotateY(PI / 2); if (os === 'y') g.rotateX(PI / 2); g.translate(...poz.map(v => v * s)); return g; };
const stal = (s, g, gr = TUSZ * .7) => bryla3(g, STAL, gr * s, { map: tekMetal('srebro') });
const kulka = (s, r, k, gr = TUSZ) => bryla3(new THREE.SphereGeometry(r * s, 22, 16), k, gr * s, { map: tekstura((g, W, H) => { wypelnijCala(g, W, H, [[0, kol(k, .12)], [.45, k], [1, kol(k, -.2)]]); g.fillStyle = 'rgba(255,255,255,.8)'; for (const x of [.25, .75]) { g.beginPath(); g.ellipse(W * x, H * .28, W * .05, H * .07, 0, 0, 7); g.fill(); } }, 128, 64) });
// kotwiczka: oczko w (0, 0, 0), trzonek w dół (−y), trzy groty co 120°; R – rozstaw, L – długość trzonka
function kotwica(s, R = .05, L = .1, r = .0065) { const g = [torus(s, .014, r * .8, [0, 0, 0]), drut(s, [[0, -.012, 0], [0, -L * .6, 0], [0, -L, 0]], r)];
  for (let k = 0; k < 3; k++) { const a = k * PI * 2 / 3 + .5, c = cos(a), z = sin(a); g.push(drut(s, [[0, -L * .8, 0], [c * R * .12, -L * 1.03, z * R * .12], [c * R * .55, -L * 1.2, z * R * .55], [c * R * .98, -L * 1.06, z * R * .98], [c * R * .96, -L * .72, z * R * .96]], r, true)); }
  const o = new THREE.Group(); o.add(stal(s, scal(g))); return o; }
const kolkoL = (s, poz, R = .02, os = 'z') => stal(s, torus(s, R, .0055, poz, os), TUSZ * .6);   // kółko łącznikowe
let TEK_OKO = {}; const tekOko = k => TEK_OKO[k] ??= tekstura((g, W) => { const c = W / 2; g.fillStyle = INK; g.fillRect(0, 0, W, W); g.beginPath(); g.arc(c, c, W * .43, 0, 7); wypelnij(g, k); g.beginPath(); g.arc(c, c * 1.12, W * .3, 0, 7); wypelnij(g, kol(k, .14)); g.beginPath(); g.arc(c, c, W * .22, 0, 7); wypelnij(g, INK); g.beginPath(); g.arc(c - W * .1, c - W * .12, W * .085, 0, 7); wypelnij(g, '#ffffff'); }, 128, 128);
function oczy(s, rodzic, x, y, z, r, k = '#ffd84a', kat = .25) { for (const sz of [1, -1]) { const g = new THREE.SphereGeometry(r * s, 20, 14), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, .5 + p.getX(i) / (2 * r * s), .5 + p.getY(i) / (2 * r * s));
    const m = bryla3(g, '#fff', 0, { map: tekOko(k), tusz: false }); m.scale.z = .42; m.position.set(x * s, y * s, sz * z * s); m.rotation.y = sz * kat; m.rotation.x = -sz * .12; rodzic.add(m); } }
function gotowe(grupa, dl, nos, anim) { const kb = nowyNumer(); grupa.traverse(o => { if (o.isMesh) { o.renderOrder = kb; o.layers.set(POSTACIE); } }); grupa.userData.przyneta = { dl, nos: V(nos[0] * dl, nos[1] * dl, (nos[2] ?? 0) * dl), anim }; anim(0, { predkosc: 0 }); return grupa; }
// obrót całej przynęty WOKÓŁ punktu wiązania żyłki – oczko nigdy nie odjeżdża od żyłki
function przegub(grupa, nos, s) { const os = new THREE.Group(), w = new THREE.Group(); os.position.set(nos[0] * s, nos[1] * s, 0); w.position.set(-nos[0] * s, -nos[1] * s, 0); os.add(w); grupa.add(os); os.rotation.order = 'YZX'; return [os, w]; }
const mocBlysku = (m, k) => { m.material.emissiveIntensity = 1 + k; };   // błysk metalu, gdy powierzchnia łapie światło

// ---------- GUMY NA GŁÓWCE JIGOWEJ ----------
// główka: ołowiana kulka lekko spłaszczona, oko, oczko na żyłkę u góry, hak wychodzi grzbietem i celuje w stronę główki
const NOS_JIG = [.4, .093];
function glowkaJig(s, w, kolor, hak = [-.03, .085]) {
  const gl = bryla3(new THREE.SphereGeometry(.066 * s, 28, 20), kolor, TUSZ * s, { map: tekstura((g, W, H) => { wypelnijCala(g, W, H, [[0, kol(kolor, .1)], [.38, kolor], [.72, kol(kolor, -.08)], [1, kol(kolor, -.2)]]); g.fillStyle = 'rgba(255,255,255,.75)'; for (const x of [.3, .8]) { g.beginPath(); g.ellipse(W * x, H * .22, W * .055, H * .06, -.3, 0, 7); g.fill(); } }, 256, 128) });
  gl.scale.set(1.06, 1, .92); gl.position.set(.355 * s, 0, 0); w.add(gl);
  oczy(s, w, .372, .008, .056, .023, '#ffd23c', .3);
  w.add(stal(s, scal([torus(s, .0185, .0062, [NOS_JIG[0] - .004, NOS_JIG[1] - .004, 0]), drut(s, [[.372, .052, 0], [.385, .066, 0], [.392, .074, 0]], .0062)])));
  const [hx, hy] = hak; w.add(stal(s, drut(s, [[hx + .09, hy - .07, 0], [hx + .02, hy - .035, 0], [hx - .035, hy + .012, 0], [hx - .045, hy + .055, 0], [hx - .01, hy + .088, 0], [hx + .05, hy + .084, 0]], .0068, true))); }
// tekstura gumy: tony grzbiet/bok/brzuch, karby (pierścienie) z cieniem i światłem, brokat, podłużny połysk
const tekGuma = (k, { grz = kol(k, -.13), brz = kol(k, .14), karby = 13, od = .04, dok = .5, brok = 60, kb = 'rgba(255,255,255,.75)' } = {}) => tekstura((g, W, H) => {
  wypelnijCala(g, W, H, [[0, grz], [.22, grz], [.42, k], [.68, k], [1, brz]]);
  if (karby) for (let i = 0; i < karby; i++) { const x = W * lerp(od, dok, i / karby); pasek(g, x, -5, x, H + 5, 5, kol(k, -.24)); pasek(g, x + 6, -5, x + 6, H + 5, 4, kol(k, .16)); }
  brokat(g, W, H, brok, kb); g.fillStyle = 'rgba(255,255,255,.34)'; g.beginPath(); g.ellipse(W * .3, H * .27, W * .27, H * .035, 0, 0, 7); g.fill(); }, 768, 192);
// TWISTER: jedna bryła – karbowany korpus przechodzi w płaski ogonek-sierp; w wodzie sierp się prostuje i biegnie po nim fala na boki
export function stworzTwister({ dl = .12, kolor = '#c8e03c', glowka = '#e2452a' } = {}) {
  const s = dl, g = new THREE.Group(), [os, w] = przegub(g, NOS_JIG, s), f0 = faza();
  const c = cialo(s, tab([[0, .335, 0, .05, .05, .046], [.1, .25, 0, .052, .052, .047], [.32, .03, 0, .046, .046, .038], [.4, -.06, 0, .034, .034, .021], [.5, -.19, 0, .036, .036, .0125], [.68, -.42, 0, .052, .046, .0095], [.86, -.64, 0, .046, .036, .0075], [1, -.8, 0, .008, .008, .004]]), tekGuma(kolor, { dok: .34, brok: 90 }), { NU: 46, NV: 18, kap: [0, .1] });
  w.add(c); glowkaJig(s, w, glowka);
  return gotowe(g, dl, NOS_JIG, (t, st = {}) => { const A = zamach(st), o = 21 * t + f0, op = st.opad ?? 0, a1 = Math.min(1, A);
    // zgięcie sierpa: w spoczynku mocny zawój w górę, w ruchu woda go rozciąga
    const zw = lerp(5.2, 4.5, a1) * (1 - .1 * op); c.gnij(f => zw * Math.pow(kl((f - .4) / .6), 1.15) + .1 * A * sin(o * .5 - 5 * f) * kl((f - .4) * 2), f => { const q = kl((f - .36) / .64); return A * (.7 * Math.pow(q, .75) * sin(o - 6.2 * q)) + A * .05 * sin(o) * f; });
    os.rotation.x = .09 * A * sin(o + 2.4); os.rotation.y = .035 * A * sin(o + 1.2); os.rotation.z = -.2 * op; });
}
// RIPPER (kopyto): łopatka bije z boku na bok, trzon się wygina, a cały korpus przechyla się w przeciwną stronę
export function stworzRipper({ dl = .12, kolor = '#f2f0e6', glowka = '#3b3f48', grzbiet = '#4f7aa6' } = {}) {
  const s = dl, g = new THREE.Group(), [os, w] = przegub(g, NOS_JIG, s), f0 = faza();
  const tex = tekstura((q, W, H) => { wypelnijCala(q, W, H, [[0, kol(grzbiet, -.1)], [.24, grzbiet], [.4, kol(kolor, -.04)], [.72, kolor], [1, kol(kolor, .05)]]);
    for (let i = 0; i < 9; i++) { const x = W * (.1 + i * .066); pasek(q, x, H * .05, x - 10, H * .95, 5, 'rgba(60,70,90,.28)'); pasek(q, x + 6, H * .05, x - 4, H * .95, 3, 'rgba(255,255,255,.5)'); }
    q.beginPath(); q.moveTo(0, H * .46); q.lineTo(W, H * .46); obrys(q, 5, kol(grzbiet, .12)); brokat(q, W, H, 70, 'rgba(255,255,255,.9)'); }, 768, 192);
  const c = cialo(s, tab([[0, .335, 0, .058, .062, .044], [.16, .2, 0, .068, .072, .05], [.42, -.02, 0, .056, .06, .04], [.64, -.2, 0, .032, .034, .022], [.82, -.33, 0, .02, .02, .013], [1, -.43, 0, .019, .019, .013]]), tex, { NU: 34, kap: [0, .05] }); w.add(c); glowkaJig(s, w, glowka, [-.01, .1]);
  const lop = new THREE.Group(), pl = bryla3(new THREE.SphereGeometry(.078 * s, 24, 18), kolor, TUSZ * s, { map: tekstura((q, W, H) => { wypelnijCala(q, W, H, [[0, grzbiet], [.34, kol(kolor, -.03)], [1, kolor]]); brokat(q, W, H, 26, 'rgba(255,255,255,.95)', 3); }, 128, 128) }); pl.scale.set(.2, 1, .8); pl.position.set(-.008 * s, -.018 * s, 0); pl.rotation.z = -.3; lop.add(pl); w.add(lop);
  const m4 = new THREE.Matrix4();
  return gotowe(g, dl, NOS_JIG, (t, st = {}) => { const A = zamach(st), o = 24 * t + f0, sz = sin(o) + .12 * sin(3 * o);   // lekko „kanciaste” bicie: łopatka zatrzymuje się na chwilę w skrajnym położeniu
    const e = c.gnij(() => 0, f => A * (.1 * sin(o + 2.6) * f + .85 * sm((f - .45) / .55) * sz)); lop.position.copy(e.p); lop.quaternion.setFromRotationMatrix(m4.makeBasis(e.d.clone().negate(), e.u, e.w)); lop.rotateY(-A * .55 * cos(o)); lop.rotateX(.1 * A * sz);
    os.rotation.x = -.2 * A * sin(o - .3); os.rotation.y = .04 * A * sin(o + 2.8); os.rotation.z = -.15 * (st.opad ?? 0); });
}
// TANTA: larwa z gęstymi pierścieniami i cienkim ogonkiem, który drga drobno i szybko
export function stworzTante({ dl = .1, kolor = '#6b5a2e', glowka = '#3b3f48' } = {}) {
  const s = dl, g = new THREE.Group(), [os, w] = przegub(g, NOS_JIG, s), f0 = faza();
  const c = cialo(s, f => { const [x, y, a, b, z] = tab([[0, .335, 0, .044, .044, .042], [.2, .2, 0, .046, .046, .043], [.5, -.03, 0, .036, .036, .033], [.62, -.13, 0, .017, .017, .015], [1, -.46, 0, .006, .006, .006]])(f), r = f < .56 ? 1 + .09 * cos(f * 2 * PI / .037) : 1; return [x, y, a * r, b * r, z * r]; }, tekGuma(kolor, { karby: 15, dok: .56, brok: 40, kb: 'rgba(255,225,130,.8)' }), { NU: 90, NV: 16, kap: [0, .04], gr: TUSZ * .8 }); w.add(c); glowkaJig(s, w, glowka, [-.02, .07]);
  return gotowe(g, dl, NOS_JIG, (t, st = {}) => { const A = zamach(st), o = 31 * t + f0; c.gnij(f => .16 * kl((f - .5) * 2) + A * .16 * sin(2.3 * t + f0) * kl((f - .5) * 2), f => { const q = kl((f - .45) / .55); return A * (.42 * q * sin(o - 5 * q) + .25 * q * sin(3.1 * t + f0)); }); os.rotation.x = .04 * A * sin(o); os.rotation.z = .03 * A * sin(2.3 * t); });
}
// JASKÓŁKA: rozdwojony ogonek – dwa listki drgają na przemian
export function stworzJaskolke({ dl = .13, kolor = '#e9ece6', glowka = '#3b3f48', grzbiet = '#55708a' } = {}) {
  const s = dl, g = new THREE.Group(), [os, w] = przegub(g, NOS_JIG, s), f0 = faza(), tex = tekGuma(kolor, { grz: grzbiet, karby: 0, brok: 70, kb: 'rgba(120,150,190,.8)' });
  const c = cialo(s, tab([[0, .335, 0, .05, .055, .042], [.25, .18, 0, .056, .062, .044], [.7, -.1, 0, .034, .036, .024], [1, -.24, 0, .022, .022, .014]]), tex, { kap: [0, .06] }); w.add(c); glowkaJig(s, w, glowka, [-.02, .085]);
  const li = [1, -1].map(k => { const o = new THREE.Group(), m = cialo(s, tab([[0, .02, 0, .013, .013, .008], [.4, -.08, 0, .016, .016, .006], [1, -.24, 0, .004, .004, .003]]), tex, { NU: 18, NV: 12, gr: TUSZ * .8 }); o.add(m); w.add(o); return [o, m, k]; }), m4 = new THREE.Matrix4();
  return gotowe(g, dl, NOS_JIG, (t, st = {}) => { const A = zamach(st), o = 22 * t + f0, e = c.gnij(() => 0, f => A * .22 * f * f * sin(o * .5));
    for (const [gr, m, k] of li) { gr.position.copy(e.p); gr.quaternion.setFromRotationMatrix(m4.makeBasis(e.d.clone().negate(), e.u, e.w)); m.gnij(f => k * (.36 + .1 * f) + A * .16 * f * sin(o + k), f => A * .75 * f * sin(o - 3 * f + (k > 0 ? 0 : 1.5))); }
    os.rotation.y = .1 * A * sin(o * .25); os.rotation.x = .1 * A * sin(o * .5 + 1); });
}

// ---------- BLACHY ----------
// blacha: cienka, wygięta łyżka; płaszczyzna w xy, wypukłością do widza (+z); szer(f) – połowa szerokości, giecie(f) – kąt osi w bok
function blacha(s, dlB, szer, giecie, tex, x0 = 0) { const m = cialo(s, f => [x0 - dlB * f, 0, szer(f), szer(f), .006 + .05 * szer(f)], tex, { NU: 30, NV: 22, kap: [.05, .05] }); m.gnij(() => 0, giecie); return m; }
const tekBlacha = (n, rys) => tekstura((g, W, H) => { const k = n === 'zloto' ? ['#fff2bf', '#e0ad42', '#a8741f'] : n === 'miedz' ? ['#ffe0c8', '#cf7d50', '#8a4526'] : ['#f4f8fb', '#aebac5', '#76828e'];
  wypelnijCala(g, W, H, [[0, k[2]], [.18, k[1]], [.36, k[0]], [.5, k[1]], [.8, k[1]], [1, k[2]]]); const r = los(11); for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.arc(x, y, 16 + 10 * r(), .6, 2.4); obrys(g, 3, 'rgba(255,255,255,.35)'); g.beginPath(); g.arc(x, y - 3, 16 + 10 * r(), .6, 2.4); obrys(g, 2, 'rgba(60,70,90,.16)'); }   // drobne młotkowanie
  if (rys) rys(g, W, H); });
// WAHADŁÓWKA: kolebie się na kółku – odchyla w bok i przewraca z boku na bok (dwa ruchy przesunięte o ćwierć okresu), błyska
export function stworzWahadlowke({ dl = .1, wzor = ['#e2452a', '#f4efe2'], metal: mt = 'srebro' } = {}) {
  const s = dl, NOS = [.424, 0], g = new THREE.Group(), [os, w] = przegub(g, NOS, s), f0 = faza(), X1 = .385, DB = .72;
  const b = blacha(s, DB, f => .035 + .115 * Math.pow(sin(PI * Math.pow(kl(f), .72)), .85) * (1 - .1 * f), f => .3 * cos(PI * f * 1.05), tekBlacha(mt, wzor && ((q, W, H) => { q.save(); q.beginPath(); q.moveTo(W * .1, -5); q.lineTo(W * .1, H); q.lineTo(W * .92, H * 1.05); q.bezierCurveTo(W * .6, H * .86, W * .35, H * .62, W * .1, H * .66); q.closePath(); q.clip(); q.fillStyle = wzor[0]; q.fillRect(0, 0, W, H); q.restore(); q.beginPath(); q.moveTo(W * .1, H * .66); q.bezierCurveTo(W * .35, H * .62, W * .6, H * .86, W * .92, H * 1.05); obrys(q, 7, wzor[1]); })), X1); w.add(b);
  w.add(kolkoL(s, [.402, 0, 0], .021, 'y')); const e = b.gnij(() => 0, f => .3 * cos(PI * f * 1.05)), kt = kotwica(s, .052, .1), ko = new THREE.Group(); ko.position.copy(e.p).add(V(-.012 * s, 0, 0)); w.add(ko); ko.add(kolkoL(s, [-.006, 0, 0], .018, 'y')); kt.rotation.z = -PI / 2; kt.position.x = -.026 * s; ko.add(kt);
  return gotowe(g, dl, NOS, (t, st = {}) => { const A = zamach(st), o = 11.5 * t + f0, op = st.opad ?? 0, prz = (1.02 + .35 * op) * A * sin(o) + .12 * A * sin(2 * o + 1);
    os.rotation.x = prz; os.rotation.y = .3 * A * cos(o); os.rotation.z = .09 * A * sin(o + .6) - .5 * op; ko.rotation.y = -.35 * A * cos(o - .7); ko.rotation.x = -.5 * A * sin(o - .8);
    mocBlysku(b, 1.1 * A * Math.pow(Math.max(0, cos(prz + .55)), 14)); });
}
// OBROTÓWKA: paletka na strzemiączku okrąża drut (ok. 5 obr./s, korpus i kotwica nie wirują), odchylona jak listek w nurcie; chwost faluje
export function stworzObrotowke({ dl = .1, paletka = ['#e9c85a', '#3b3f48'], chwost = '#e2452a' } = {}) {
  const s = dl, NOS = [.468, 0], g = new THREE.Group(), [os, w] = przegub(g, NOS, s), f0 = faza();
  w.add(stal(s, scal([torus(s, .02, .006, [.468 - .016, 0, 0]), drut(s, [[.434, 0, 0], [.1, 0, 0], [-.2, 0, 0]], .0062), torus(s, .017, .006, [-.215, 0, 0])])));
  const kor = cialo(s, tab([[0, .2, 0, .02, .02, .02], [.35, .1, 0, .043, .043, .043], [.7, -.02, 0, .036, .036, .036], [1, -.12, 0, .016, .016, .016]]), tekstura((q, W, H) => { wypelnijCala(q, W, H, [[0, '#b98424'], [.25, '#ffeeb0'], [.5, '#dca63a'], [1, '#875a14']]); for (let i = 1; i < 9; i++) pasek(q, W * i / 9, 0, W * i / 9, H, 6, 'rgba(120,76,14,.5)'); }), {}); w.add(kor);
  for (const [x, r, k] of [[.222, .026, '#e2452a'], [.262, .02, '#e0ad42'], [-.145, .02, '#e2452a']]) { const m = kulka(s, r, k); m.position.x = x * s; w.add(m); }
  const wir = new THREE.Group(), ram = new THREE.Group(); wir.position.x = .3 * s; w.add(wir); wir.add(stal(s, scal([drut(s, [[.02, -.018, 0], [.028, .02, 0], [.008, .05, 0], [-.014, .02, 0], [-.01, -.018, 0]], .0058)]))); ram.position.set(.006 * s, .048 * s, 0); wir.add(ram);
  const pal = blacha(s, .27, f => .012 + .064 * Math.pow(sin(PI * Math.pow(kl(f), .8)), .7), f => -.42 + .8 * f, tekBlacha('zloto', (q, W, H) => { for (const [x, r, k] of [[.56, .1, paletka[1]], [.56, .058, '#e2452a'], [.56, .026, paletka[1]]]) { q.beginPath(); q.ellipse(W * x, H * .5, W * r, H * r * 2.1, 0, 0, 7); wypelnij(q, k); } }), 0); pal.rotation.x = -PI / 2; ram.add(pal);
  const ko = new THREE.Group(); ko.position.x = -.232 * s; w.add(ko); const kt = kotwica(s, .05, .1); kt.rotation.z = -PI / 2; ko.add(kt);
  const wl = []; for (let k = 0; k < 9; k++) { const m = cialo(s, tab([[0, -.075, 0, .006, .006, .006], [.5, -.16, 0, .008, .008, .006], [1, -.27, 0, .003, .003, .003]]), k % 3 ? chwost : kol(chwost, .14), { NU: 12, NV: 8, gr: TUSZ * .5 }); ko.add(m); wl.push(m); }
  return gotowe(g, dl, NOS, (t, st = {}) => { const A = zamach(st), a1 = Math.min(1, A), o = 31 * t + f0; wir.rotation.x = o * 1; ram.rotation.z = lerp(1.15, .62, a1);
    const buj = .05 * A * sin(o); os.rotation.y = buj; os.rotation.z = .05 * A * cos(o); mocBlysku(pal, .9 * a1 * Math.pow(Math.max(0, cos(o - .5)), 6)); ko.rotation.y = -.12 * A * sin(9 * t);
    wl.forEach((m, k) => { const a = k * 2.4, r = .1 + .05 * (k % 3); m.gnij(f => r * cos(a) * (1.2 - f) + .16 * A * f * sin(17 * t + k - 3 * f), f => r * sin(a) * (1.2 - f) + .22 * A * f * sin(15 * t + k * 1.7 - 3 * f)); }); });
}

// ---------- WOBLERY ----------
const MALOWANIA = {
  plotka: { grz: '#3f6f8f', bok: '#dfe8ec', brz: '#ffffff', luska: 'rgba(70,95,115,.35)', pletwa: '#e2452a' },
  okon: { grz: '#3f5a24', bok: '#c3cf5a', brz: '#fff2c8', pregi: 'rgba(32,46,16,.85)', luska: 'rgba(60,70,20,.25)', pletwa: '#f0701f' },
  ukleja: { grz: '#4f8a5a', bok: '#eaf3f3', brz: '#ffffff', luska: 'rgba(90,120,130,.3)', pletwa: '#f2c24a' },
  szczupak: { grz: '#44561f', bok: '#93a04a', brz: '#f6edc8', plamki: 'rgba(240,240,170,.85)', luska: 'rgba(40,50,10,.2)', pletwa: '#e2762a' },
  czerwony: { grz: '#c92a1c', bok: '#fff6ea', brz: '#ffffff', luska: 'rgba(150,60,50,.22)', pletwa: '#d8301f' },
};
const tekWobler = m => tekstura((g, W, H) => { wypelnijCala(g, W, H, [[0, kol(m.grz, -.06)], [.2, m.grz], [.36, m.bok], [.68, m.bok], [.86, m.brz], [1, m.brz]]);
  for (let y = H * .16, r = 0; y < H * .82; y += 13, r++) for (let x = W * .27 + (r % 2) * 9; x < W * .97; x += 18) { g.beginPath(); g.arc(x, y, 9.5, -1.25, 1.25); obrys(g, 2.4, m.luska); }
  if (m.pregi) for (let i = 0; i < 6; i++) { const x = W * (.31 + i * .112), w = i % 2 ? 15 : 22; g.beginPath(); g.moveTo(x - w, -4); g.quadraticCurveTo(x - w * .7, H * .4, x - 4, H * (.7 - .06 * (i % 2))); g.quadraticCurveTo(x + w * .7, H * .4, x + w, -4); g.closePath(); g.fillStyle = m.pregi; g.fill(); }
  if (m.plamki) { const r = los(5); for (let i = 0; i < 46; i++) { g.beginPath(); g.ellipse(W * (.27 + .68 * r()), H * (.2 + .46 * r()), 8, 5.5, 0, 0, 7); g.fillStyle = m.plamki; g.fill(); } }
  g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(W * .52, H * .3, W * .32, H * .028, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(W * .235, H * .1); g.quadraticCurveTo(W * .29, H * .46, W * .215, H * .86); obrys(g, 7, 'rgba(36,23,38,.75)');   // pokrywa skrzelowa
  g.beginPath(); g.moveTo(W * .245, H * .74); g.quadraticCurveTo(W * .29, H * .72, W * .315, H * .84); g.quadraticCurveTo(W * .27, H * .86, W * .245, H * .74); wypelnij(g, m.pletwa);
  g.beginPath(); g.moveTo(0, H * .62); g.quadraticCurveTo(W * .05, H * .64, W * .1, H * .62); obrys(g, 5, 'rgba(36,23,38,.6)'); }, 1024, 256);
const wiszaca = (s, w, x, y, R = .042, L = .078) => { const o = new THREE.Group(); o.position.set(x * s, y * s, 0); w.add(o); w.add(stal(s, torus(s, .012, .005, [x, y + .008, 0], 'x'), TUSZ * .6)); o.add(kolkoL(s, [0, -.014, 0], .015)); const k = kotwica(s, R, L, .0058); k.position.y = -.034 * s; o.add(k); return o; };
// WOBLER: ster łapie wodę – ryba myszkuje (odchył w bok) i kolebie się wokół osi, ogon wychyla się najmocniej, kotwice nadążają z opóźnieniem
export function stworzWoblera({ dl = .11, malowanie = 'plotka' } = {}) {
  const m = MALOWANIA[malowanie] || MALOWANIA.plotka, s = dl, NOS = [.45, -.081], g = new THREE.Group(), [os, w] = przegub(g, NOS, s), f0 = faza();
  w.add(cialo(s, tab([[0, .36, -.012, .05, .048, .04], [.12, .28, 0, .078, .07, .054], [.4, .07, .006, .094, .082, .06], [.75, -.24, .002, .058, .05, .038], [1, -.47, .004, .02, .018, .014]]), tekWobler(m), { NU: 44, NV: 26, kap: [.13, .05] }));
  oczy(s, w, .276, .016, .05, .027);
  { const st = cialo(s, tab([[0, .02, 0, .03, .03, .007], [.6, -.08, 0, .036, .036, .007], [1, -.13, 0, .03, .03, .006]]), tekstura((q, W, H) => { wypelnijCala(q, W, H, [[0, '#b7cfdb'], [.35, '#eef7fb'], [1, '#c4dae4']]); pasek(q, W * .15, H * .3, W * .9, H * .3, 10, 'rgba(255,255,255,.9)'); }, 128, 64), { NU: 16, NV: 16, kap: [.12, .3] });
    st.rotation.set(PI / 2, 0, 0); const o = new THREE.Group(); o.add(st); o.rotation.z = PI - .62; o.position.set(.33 * s, -.036 * s, 0); w.add(o); }   // ster: płaska łopatka z przezroczystego tworzywa (jasna, lita)
  w.add(stal(s, torus(s, .014, .0055, [NOS[0] - .004, NOS[1] + .008, 0]), TUSZ * .6));
  const kt = [wiszaca(s, w, .13, -.08), wiszaca(s, w, -.26, -.05)];
  return gotowe(g, dl, NOS, (t, st = {}) => { const A = zamach(st), o = 22 * t + f0, z = kl(st.zawis ?? 0), B = A * (1 - z); os.rotation.y = .24 * B * sin(o) + .03 * sin(1.1 * t); os.rotation.x = .34 * B * sin(o + .9) + .05 * z * sin(2.4 * t); os.rotation.z = -.05 * A + .03 * z * sin(1.3 * t + f0);
    kt.forEach((k, i) => { k.rotation.x = -.45 * B * sin(o + .3 - i * .5); k.rotation.z = -.3 * A + .14 * B * sin(o * 2 + i); }); });
}
// JERK: st.bok −1..1 – szeroki, gładki odjazd na boki (kierunek nosa), st.zawis 0..1 – przynęta zawisa i lekko kolebie się w opadzie
export function stworzJerka({ dl = .12, malowanie = 'okon' } = {}) {
  const m = MALOWANIA[malowanie] || MALOWANIA.okon, s = dl, NOS = [.497, .013], g = new THREE.Group(), [os, w] = przegub(g, NOS, s), f0 = faza();
  w.add(cialo(s, tab([[0, .46, 0, .05, .05, .032], [.14, .35, .004, .082, .08, .046], [.45, .06, .004, .1, .098, .053], [.8, -.28, 0, .066, .062, .036], [1, -.47, 0, .03, .028, .016]]), tekWobler(m), { NU: 44, NV: 26, kap: [.13, .06] }));
  oczy(s, w, .345, .022, .043, .026); w.add(stal(s, scal([torus(s, .015, .0058, [NOS[0] - .006, NOS[1], 0]), drut(s, [[.45, .008, 0], [.468, .012, 0], [.476, .013, 0]], .0058)]), TUSZ * .6));
  const og = cialo(s, tab([[0, -.455, 0, .014, .014, .008], [.4, -.52, 0, .036, .036, .006], [1, -.6, 0, .05, .05, .003]]), tekGuma(m.pletwa, { karby: 7, od: .3, dok: 1, brok: 14 }), { NU: 16, NV: 14, kap: [0, .12] }); w.add(og);   // miękki ogonek
  const kt = [wiszaca(s, w, .2, -.092, .046, .085), wiszaca(s, w, -.24, -.066, .046, .085)];
  return gotowe(g, dl, NOS, (t, st = {}) => { const A = zamach(st), z = kl(st.zawis ?? 0), b = (st.bok ?? .7 * sin(3 * t + f0)) * (1 - z) * A; os.rotation.y = .55 * b; os.rotation.x = -.3 * b + .1 * z * sin(3.4 * t + f0); os.rotation.z = -.06 * z + .02 * sin(1.7 * t);
    og.gnij(() => 0, f => -.7 * b * f + (.16 * A + .06) * f * sin(7 * t - 2 * f)); kt.forEach((k, i) => { k.rotation.x = .3 * b + .1 * z * sin(3.4 * t + 1); k.rotation.z = -.2 * A * (1 - z) + .05 * sin(4 * t + i); }); });
}
// POPPER: st.zryw 0..1 – szarpnięcie: wklęsłe czoło pcha wodę, pysk nurkuje, chwost się zbiera, potem przynęta kołysze się na fali
export function stworzPoppera({ dl = .1, kolor = '#f4efe2', grzbiet = '#2f6b2a', czolo = '#e2452a' } = {}) {
  const s = dl, NOS = [.464, .01], g = new THREE.Group(), [os, w] = przegub(g, NOS, s), f0 = faza();
  w.add(cialo(s, tab([[0, .4, 0, .078, .078, .07], [.05, .385, 0, .084, .084, .074], [.3, .2, 0, .07, .072, .06], [.7, -.12, 0, .05, .05, .042], [1, -.33, 0, .02, .02, .018]]), tekWobler({ grz: grzbiet, bok: kolor, brz: '#ffffff', luska: 'rgba(60,80,50,.28)', pletwa: czolo }), { NU: 42, NV: 28, kap: [0, .08] }));
  { const cz = bryla3(new THREE.LatheGeometry([[0, -.045], [.03, -.036], [.055, -.018], [.072, 0], [.08, .004], [.083, -.002]].map(([r, y]) => new THREE.Vector2(r * s, y * s)), 28), czolo, 0, { map: tekstura((q, W, H) => { q.fillStyle = lg(q, 0, H, 0, 0, [[0, kol(czolo, -.22)], [.6, czolo], [1, kol(czolo, .14)]]); q.fillRect(0, 0, W, H); }, 16, 64), tusz: false }); cz.material.side = THREE.DoubleSide; cz.rotation.z = -PI / 2; cz.scale.x = 1; cz.scale.z = .9; cz.position.x = .402 * s; w.add(cz); }   // wklęsłe czoło (miseczka)
  oczy(s, w, .29, .028, .058, .026); w.add(stal(s, scal([torus(s, .015, .0058, [NOS[0] - .006, NOS[1], 0]), drut(s, [[.36, .006, 0], [.41, .008, 0], [.444, .01, 0]], .0058)]), TUSZ * .6));
  const k1 = wiszaca(s, w, .09, -.07), ko = new THREE.Group(); ko.position.set(-.345 * s, 0, 0); w.add(ko); const kt = kotwica(s, .042, .08, .0058); kt.rotation.z = -PI / 2; ko.add(kt);
  const wl = Array.from({ length: 10 }, (_, k) => { const m = cialo(s, tab([[0, -.05, 0, .007, .007, .006], [.4, -.13, 0, .012, .012, .005], [1, -.24, 0, .003, .003, .002]]), k % 2 ? kolor : czolo, { NU: 12, NV: 8, gr: TUSZ * .5 }); ko.add(m); return m; });
  return gotowe(g, dl, NOS, (t, st = {}) => { const z = kl(st.zryw ?? 0), sp = 1 - z; os.rotation.z = .16 * z + (.05 * sin(2.6 * t + f0) + .1) * sp; os.rotation.y = .1 * sp * sin(1.7 * t + f0); os.rotation.x = .08 * sin(2.1 * t + f0);
    k1.rotation.z = -.5 * z + .1 * sin(3 * t); ko.rotation.z = -.1 * sp; wl.forEach((m, k) => { const a = k * 2.4, r = lerp(.42, .1, z); m.gnij(f => r * cos(a) * (.5 + .7 * f) + .12 * sin(5 * t + k - 3 * f) * f, f => r * sin(a) * (.5 + .7 * f) + .14 * sin(4.3 * t + k * 1.7 - 3 * f) * f); }); });
}
// ŻABA (powierzchniowa, miękka): przy pociągnięciu nogi wyciągają się do tyłu, w pauzie rozkładają się na boki; haki leżą na grzbiecie
export function stworzZabe({ dl = .09, kolor = '#4f9a3a', brzuch = '#f2e6a0' } = {}) {
  const s = dl, NOS = [.457, 0], g = new THREE.Group(), [os, w] = przegub(g, NOS, s), f0 = faza();
  const tex = tekstura((q, W, H) => { wypelnijCala(q, W, H, [[0, kol(kolor, -.1)], [.3, kolor], [.52, kol(kolor, .08)], [.62, brzuch], [1, kol(brzuch, .06)]]); const r = los(9); for (let i = 0; i < 20; i++) { q.beginPath(); q.ellipse(W * (.15 + .8 * r()), H * (.06 + .34 * r()), 13 + 8 * r(), 9 + 5 * r(), 0, 0, 7); wypelnij(q, kol(kolor, -.2)); } q.beginPath(); q.moveTo(0, H * .56); q.quadraticCurveTo(W * .14, H * .5, W * .24, H * .56); obrys(q, 7, 'rgba(36,23,38,.8)'); }, 512, 256);
  w.add(cialo(s, tab([[0, .43, 0, .04, .034, .06], [.2, .33, .006, .085, .062, .11], [.55, .1, .004, .095, .072, .13], [.85, -.08, 0, .06, .05, .08], [1, -.17, 0, .03, .028, .04]]), tex, { NU: 36, NV: 28, kap: [.16, .1] }));
  for (const sz of [1, -1]) { const b = kulka(s, .036, kolor); b.position.set(.3 * s, .076 * s, sz * .056 * s); w.add(b); } oczy(s, w, .312, .084, .084, .027, '#ffd23c', .35);
  w.add(stal(s, torus(s, .015, .0058, [NOS[0] - .008, 0, 0]), TUSZ * .6)); for (const sz of [1, -1]) w.add(stal(s, drut(s, [[-.14, .02, sz * .02], [-.2, .05, sz * .045], [-.185, .1, sz * .07], [-.1, .118, sz * .075], [-.03, .11, sz * .072]], .0068, true)));
  const nogi = [1, -1].map(k => { const o = new THREE.Group(), m = cialo(s, f => { const [x, y, a, b, z] = tab([[0, .02, 0, .036, .036, .034], [.3, -.1, 0, .03, .03, .026], [.6, -.24, 0, .016, .016, .014], [.75, -.31, 0, .016, .016, .022], [1, -.42, 0, .01, .01, .05]])(f); return [x, y, a, b, z]; }, tex, { NU: 30, NV: 14, kap: [.08, .04] }); o.position.set(-.13 * s, -.012 * s, k * .045 * s); o.add(m); w.add(o); return [m, k]; });
  return gotowe(g, dl, NOS, (t, st = {}) => { const A = zamach(st), z = st.zryw ?? .5 + .5 * sin(8 * t + f0), kop = kl(z) * Math.min(1, A), r = 1 - kop; os.rotation.z = .05 * sin(4 * t + f0) + .05 * kop; os.rotation.x = .05 * sin(2.3 * t);
    for (const [m, k] of nogi) m.gnij(f => -.08 * r + .05 * sin(5 * t + f), f => k * (1.15 * r * (f < .32 ? 1 : lerp(1, -1.1, sm((f - .32) / .2))) + .08 + (f > .6 ? .5 * r : 0) * k * 0)); });
}

// ---------- PRZYNĘTY PODLODOWE ----------
// OCHOTKA: larwa ochotki, czerwona, segmentowana; nadziana za pierwszy segment, zwisa i wije się (fala biegnie po ciele)
let TEK_LARWA; const tekLarwa = () => TEK_LARWA ??= tekstura((g, W, H) => { wypelnijCala(g, W, H, [[0, '#f05a55'], [.4, '#cf2a32'], [1, '#8f1722']]); for (let i = 1; i < 12; i++) pasek(g, W * i / 12, 0, W * i / 12, H, 4, 'rgba(110,10,25,.6)'); g.fillStyle = '#5a2a1a'; g.fillRect(0, 0, W * .06, H); }, 256, 48);
function ochotki(s, w, p, n, r = .02, dlL = .42) { return Array.from({ length: n }, (_, k) => { const o = new THREE.Group(), m = cialo(s, tab([[0, 0, 0, r * .8, r * .8, r * .8], [.35, -dlL * .35, 0, r, r, r], [1, -dlL * (1 - .1 * (k % 2)), 0, r * .55, r * .55, r * .55]]), tekLarwa(), { NU: 26, NV: 10, gr: TUSZ * .8, kap: [.05, .06] }); o.position.set(p[0] * s, p[1] * s, (k - (n - 1) / 2) * r * 1.3 * s); w.add(o); o.add(m); return [m, k, 1.7 * k]; }); }
const wijOchotki = (L, t, A = 1) => L.forEach(([m, k, f0]) => { const b = (k - (L.length - 1) / 2) * .5; m.gnij(f => -PI / 2 + b * (1 - .5 * f) + A * .55 * sin(3.6 * t + f0 - 4.5 * f) * (.25 + f), f => A * .5 * sin(2.9 * t + f0 * 1.4 - 4 * f) * (.2 + f)); });   // zwisa w dół i wije się
// MORMYSZKA: wolframowa kropla wisi poziomo, hakiem do góry, żyłka przez otwór w główce; drobne, szybkie drżenie (kiwok) z pauzami
const drzenie = (t, f0) => sin(38 * t + f0) * (.35 + .65 * Math.max(0, sin(2 * t + f0)) ** .6);
export function stworzMormyszke({ dl = .025, kolor = '#d9a43a', ochotka = 0 } = {}) {
  const s = dl, NOS = [.28, .1], g = new THREE.Group(), [os, w] = przegub(g, NOS, s), f0 = faza();
  w.add(cialo(s, tab([[0, .43, 0, .13, .13, .12], [.3, .25, 0, .165, .165, .155], [.65, -.02, 0, .1, .1, .092], [1, -.29, 0, .03, .03, .03]]), tekstura((q, W, H) => { wypelnijCala(q, W, H, [[0, kol(kolor, .08)], [.22, kol(kolor, .28)], [.42, kolor], [.75, kol(kolor, -.14)], [1, kol(kolor, -.26)]]); q.fillStyle = 'rgba(255,255,255,.85)'; q.beginPath(); q.ellipse(W * .27, H * .26, W * .1, H * .06, 0, 0, 7); q.fill(); q.fillStyle = 'rgba(60,40,20,.25)'; for (let i = 0; i < 5; i++) q.fillRect(W * (.55 + i * .07), 0, 5, H); }, 256, 128), { NU: 30, NV: 24, gr: TUSZ * 1.8, kap: [.3, .06] }));
  { const o = bryla3(new THREE.CylinderGeometry(.026 * s, .026 * s, .02 * s, 14), '#2a2024', 0, { tusz: false }); o.position.set(NOS[0] * s, .158 * s, 0); w.add(o); }   // otwór na żyłkę
  w.add(stal(s, drut(s, [[-.24, 0, 0], [-.4, 0, 0], [-.52, .02, 0], [-.565, .11, 0], [-.51, .2, 0], [-.36, .205, 0]], .016, true), TUSZ * 1.5)); const kr = kulka(s, .046, '#e2452a', TUSZ * 1.6); kr.position.set(-.3 * s, 0, 0); w.add(kr);
  const L = ochotka ? ochotki(s, w, [-.55, .07], ochotka, .03, .48) : [];
  return gotowe(g, dl, NOS, (t, st = {}) => { if (st.pochyl !== undefined) { os.rotation.z = st.pochyl; os.rotation.y = .1 * sin(1.3 * t + f0); os.rotation.x = 0; wijOchotki(L, t + .05 * st.pochyl, .6); return; }   /* kiwanie(): przechył tylko od szarpnięć żyłki, bez własnego drżenia */
    const A = zamach(st), d = drzenie(t, f0); os.rotation.z = .16 * A * d; os.rotation.y = .1 * A * sin(1.3 * t + f0); os.rotation.x = .08 * A * sin(29 * t + f0) * Math.abs(d); wijOchotki(L, t + .012 * d, Math.max(.35, A)); });
}
// ZESTAW SPŁAWIKOWY: spławik z antenką, żyłka, śruciny, haczyk z ochotkami; dolna część lekko waha się pod spławikiem
export function stworzZestawSplawikowy({ dl = .12, ochotka = 3, kolor = '#ff5a2a' } = {}) {
  const s = dl, NOS = [0, .4375], g = new THREE.Group(), f0 = faza(), pion = (T, tex, o = {}) => { const m = cialo(s, tab(T), tex, o); m.rotation.z = PI / 2; return m; };
  g.add(pion([[0, .435, 0, .008, .008, .008], [1, .33, 0, .009, .009, .009]], tekstura((q, W, H) => { q.fillStyle = kolor; q.fillRect(0, 0, W, H); q.fillStyle = INK; q.fillRect(W * .35, 0, W * .16, H); }, 64, 16), { NU: 10, NV: 12 }));
  g.add(pion([[0, .335, 0, .012, .012, .012], [.35, .28, 0, .04, .04, .04], [.7, .22, 0, .034, .034, .034], [1, .16, 0, .008, .008, .008]], tekstura((q, W, H) => { q.fillStyle = '#ffffff'; q.fillRect(0, 0, W, H); q.fillStyle = kolor; q.fillRect(0, 0, W * .3, H); q.fillStyle = INK; q.fillRect(W * .3, 0, W * .035, H); q.fillStyle = '#d5dde3'; q.fillRect(W * .75, 0, W * .25, H); }, 256, 32)));
  g.add(pion([[0, .16, 0, .005, .005, .005], [1, .1, 0, .005, .005, .005]], '#3a3a3a', { NU: 6, NV: 8, gr: TUSZ * .5 }));
  const d = new THREE.Group(); d.position.y = .1 * s; g.add(d); const zy = bryla3(new THREE.CylinderGeometry(.0016 * s, .0016 * s, .37 * s, 6), '#4a5560', 0, { tusz: false }); zy.position.y = -.185 * s; d.add(zy);
  for (const [y, r] of [[-.13, .02], [-.2, .017], [-.26, .014]]) { const m = kulka(s, r, '#7d8790', TUSZ * .8); m.position.y = y * s; d.add(m); }
  const h = new THREE.Group(); h.position.y = -.37 * s; d.add(h); h.add(stal(s, drut(s, [[0, 0, 0], [0, -.05, 0], [.004, -.085, 0], [.024, -.1, 0], [.042, -.08, 0], [.041, -.052, 0]], .0042, true), TUSZ * .5));
  const L = ochotka ? ochotki(s, h, [.022, -.096], ochotka, .0085, .14) : [];
  return gotowe(g, dl, NOS, (t, st = {}) => { d.rotation.z = .035 * sin(1.7 * t + f0); d.rotation.x = .03 * sin(1.3 * t); h.rotation.z = .12 * sin(1.7 * t + f0 - .9); wijOchotki(L, t); });
}
// KUKURYDZA NA HACZYKU (zestaw z badań nad karpiem): oczko u góry, trzonek pionowo, na łuku ziarna kukurydzy; `haczyk: false` = ten sam zestaw bez grota (pętelka)
export function stworzKukurydze({ dl = .1, ziaren = 2, haczyk = true, luzem = false } = {}) {
  const s = dl, NOS = [0, .5], g = new THREE.Group(), [os, w] = przegub(g, NOS, s), f0 = faza();
  if (!luzem) w.add(stal(s, scal([torus(s, .045, .016, [0, .46, 0]), haczyk ? drut(s, [[0, .42, 0], [0, .1, 0], [.02, -.18, 0], [.14, -.34, 0], [.3, -.28, 0], [.36, -.08, 0], [.34, .06, 0]], .018, true) : drut(s, [[0, .42, 0], [0, .1, 0], [0, -.2, 0]], .012)]), TUSZ * 1.6));
  const tk = tekstura((q, W, H) => { wypelnijCala(q, W, H, [[0, '#ffe680'], [.45, '#ffcf33'], [1, '#e09a14']]); q.fillStyle = 'rgba(255,255,255,.8)'; for (const x of [.28, .74]) { q.beginPath(); q.ellipse(W * x, H * .28, W * .06, H * .06, 0, 0, 7); q.fill(); } }, 128, 64);
  const M = haczyk ? [[.01, -.02, .3], [.09, -.27, -.5], [.27, -.3, .5]] : [[0, -.16, .2], [.02, -.34, -.3], [0, -.5, .1]];
  for (let i = 0; i < ziaren; i++) { const z = cialo(s, tab([[0, .15, 0, .07, .07, .07], [.35, .05, 0, .14, .14, .11], [.75, -.08, 0, .15, .15, .12], [1, -.15, 0, .1, .1, .09]]), tk, { NU: 18, NV: 16, gr: TUSZ * 2.4, kap: [.3, .3] }); z.position.set(M[i][0] * s, M[i][1] * s, 0); z.rotation.z = M[i][2] + 1.2; w.add(z); }
  return gotowe(g, dl, NOS, (t, st = {}) => { const A = .3 + zamach(st); os.rotation.z = .05 * A * sin(1.3 * t + f0); os.rotation.x = .04 * A * sin(1.1 * t + f0); os.rotation.y = .22 * sin(.5 * t + f0); });
}
// DIABEŁEK: wrzeciono ostrzem w dół, wlutowana kotwiczka z koralikami; drży i drobno obraca się wokół osi (fasetki błyskają)
export function stworzDiabelka({ dl = .03, kolor = '#2b2b30', koraliki = ['#e2452a', '#5bd06a', '#e2452a'] } = {}) {
  const s = dl, NOS = [0, .354], g = new THREE.Group(), [os, w] = przegub(g, NOS, s), f0 = faza();
  const kr = cialo(s, tab([[0, .32, 0, .03, .03, .03], [.4, .1, 0, .125, .125, .125], [.7, -.08, 0, .092, .092, .092], [1, -.25, 0, .022, .022, .022]]), tekstura((q, W, H) => { wypelnijCala(q, W, H, [[0, kol(kolor, .1)], [.24, kol(kolor, .42)], [.34, kolor], [.62, kol(kolor, .12)], [.7, kol(kolor, -.06)], [1, kolor]]); for (let i = 1; i < 6; i++) pasek(q, W * i / 6, 0, W * i / 6 + 14, H, 4, 'rgba(255,255,255,.28)'); }, 256, 128), { NU: 28, NV: 24, gr: TUSZ * 1.6 }); kr.rotation.z = PI / 2; w.add(kr);
  w.add(stal(s, torus(s, .032, .012, [0, NOS[1] - .01, 0]), TUSZ * 1.2)); const k = kotwica(s, .15, .27, .0145); k.position.y = -.2 * s; w.add(k); koraliki.forEach((c, i) => { const m = kulka(s, .036 - .004 * i, c, TUSZ * 1.3); m.position.y = -(.265 + .062 * i) * s; w.add(m); });
  return gotowe(g, dl, NOS, (t, st = {}) => { const A = zamach(st), d = drzenie(t, f0); os.rotation.z = .1 * A * d; os.rotation.x = .07 * A * sin(31 * t + f0) * Math.abs(d); w.rotation.y = .9 * A * sin(1.9 * t + f0); mocBlysku(kr, .5 * Math.max(0, cos(1.9 * t)) ** 8); });
}
// POZIOMKA (balanser): st.podbicie 0..1 – statecznik ogonowy wyprowadza przynętę łukiem do przodu, potem zawraca i kołysząc się wraca pod przerębel
export function stworzPoziomke({ dl = .05, grzbiet = '#3f7a3a', bok = '#c9d86a', brzuch = '#f08a3a' } = {}) {
  const s = dl, NOS = [.043, .124], g = new THREE.Group(), [os, w] = przegub(g, NOS, s), f0 = faza();
  w.add(cialo(s, tab([[0, .33, 0, .05, .05, .036], [.18, .24, .004, .1, .09, .056], [.5, .04, .004, .108, .096, .06], [.82, -.16, 0, .05, .046, .03], [1, -.27, 0, .02, .02, .014]]), tekWobler({ grz: grzbiet, bok, brz: brzuch, pregi: 'rgba(28,46,20,.8)', luska: 'rgba(60,70,20,.25)', pletwa: '#e2452a' }), { NU: 40, NV: 26, kap: [.14, .08], gr: TUSZ * 1.2 })); oczy(s, w, .225, .024, .05, .03);
  const og = cialo(s, tab([[0, -.24, 0, .02, .02, .012], [.5, -.33, 0, .07, .07, .009], [1, -.42, 0, .115, .115, .006]]), tekGuma('#f0705a', { karby: 7, od: .25, dok: 1, brok: 0 }), { NU: 18, NV: 16, kap: [0, .1], gr: TUSZ * 1.1 }); w.add(og);
  w.add(stal(s, scal([drut(s, [[.31, 0, 0], [.4, 0, 0], [.455, .012, 0], [.47, .06, 0], [.435, .1, 0], [.385, .092, 0]], .0095, true), drut(s, [[-.25, 0, .012], [-.4, 0, .012], [-.475, .012, .012], [-.49, .062, .012], [-.455, .1, .012], [-.405, .092, .012]], .0095, true), torus(s, .02, .0075, [NOS[0], NOS[1] - .006, 0])])));
  const kt = new THREE.Group(); kt.position.set(.02 * s, -.094 * s, 0); w.add(kt); kt.add(kolkoL(s, [0, -.012, 0], .021)); const k = kotwica(s, .062, .11, .0085); k.position.y = -.036 * s; kt.add(k); const kr = kulka(s, .02, '#e2452a'); kr.position.y = -.085 * s; kt.add(kr);
  return gotowe(g, dl, NOS, (t, st = {}) => { const A = zamach(st), p = st.podbicie ?? Math.max(0, sin(1.5 * t + f0)) ** 1.5, q = st.podbicie === undefined ? sin(1.5 * t + f0) : 0; os.rotation.y = A * (.75 * p * sin(1.5 * t + f0 + .8) + .1 * sin(1.1 * t)); os.rotation.z = A * (.42 * p * sin(5 * t + f0) * .55 + .16 * p) + .03 * sin(2 * t + f0); os.rotation.x = .22 * p * A * sin(4.1 * t);
    og.gnij(() => 0, f => .12 * A * p * f * sin(6 * t)); kt.rotation.z = -os.rotation.z * .9 + .1 * p * sin(5 * t - .8) + .04 * sin(3 * t) + 0 * q; kt.rotation.x = -.7 * os.rotation.x; });
}
// BLASZKA PODLODOWA: st.opad 0..1 – w opadzie trzepocze (obraca się wokół osi pionowej i kiwa na boki), w pauzie uspokaja się
export function stworzBlaszkePodlodowa({ dl = .045, metal: mt = 'srebro', kropla = '#e2452a' } = {}) {
  const s = dl, NOS = [0, .376], g = new THREE.Group(), [os, w] = przegub(g, NOS, s), f0 = faza(), gie = f => .24 * cos(PI * f);
  const b = blacha(s, .72, f => .018 + .078 * Math.pow(sin(PI * Math.pow(kl(f), 1.15)), .75), gie, tekBlacha(mt, (q, W, H) => { pasek(q, W * .06, H * .5, W * .94, H * .5, 5, 'rgba(255,255,255,.7)'); q.beginPath(); q.moveTo(W * .7, H * .5); q.quadraticCurveTo(W * .84, H * .12, W * .9, H * .5); q.quadraticCurveTo(W * .84, H * .88, W * .7, H * .5); wypelnij(q, kropla); }), .335); b.rotation.z = PI / 2; w.add(b); const e = b.gnij(() => 0, gie);
  w.add(kolkoL(s, [0, .352, 0], .026, 'x')); const kt = new THREE.Group(); kt.position.set(0, e.p.x - .008 * s, e.p.z); w.add(kt); kt.add(kolkoL(s, [0, 0, 0], .02, 'x')); const k = kotwica(s, .08, .13, .0095); k.position.y = -.03 * s; kt.add(k);
  return gotowe(g, dl, NOS, (t, st = {}) => { const A = zamach(st), op = st.opad ?? sm(1.4 * sin(1.3 * t + f0)), o = 15 * t + f0; w.rotation.y = A * op * 1.15 * sin(o) + .2 * sin(.8 * t + f0) * (1 - op); os.rotation.z = A * op * .24 * cos(o * .5); os.rotation.x = A * op * .3 * sin(o * .5 + .5); kt.rotation.z = -.8 * os.rotation.z + .12 * A * op * sin(o - 1); kt.rotation.x = -.6 * os.rotation.x;
    mocBlysku(b, 1.1 * A * op * Math.pow(Math.max(0, cos(w.rotation.y - .3)), 12)); });
}
export const PRZYNETY = { twister: stworzTwister, tanta: stworzTante, ripper: stworzRipper, wahadlowka: stworzWahadlowke, obrotowka: stworzObrotowke, wobler: stworzWoblera, jerk: stworzJerka, jaskolka: stworzJaskolke, popper: stworzPoppera, zaba: stworzZabe, kopyto: stworzRipper, mormyszka: stworzMormyszke,
  splawik: stworzZestawSplawikowy, kukurydza: stworzKukurydze, diabelek: stworzDiabelka, poziomka: stworzPoziomke, balanser: stworzPoziomke, blaszka: stworzBlaszkePodlodowa };
