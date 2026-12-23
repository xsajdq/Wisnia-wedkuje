// Kaczka krzyżówka 3D (Rybia Nauka 34): kaczor i samica. Ciało z przekrojów z rysowaną teksturą, giętka szyja liczona co klatkę, płaski dziób,
// złożone skrzydła z niebieskim lusterkiem, skrzydła do lotu, pomarańczowe łapy z błoną. Oś +x = dziób, y = 0 = linia wody.
// v2 (12.2026, uwaga użytkownika „samica słabo wygląda”): głowa klinem przechodząca w dziób, pióra jak dachówki z jasnym brzegiem, płaski wachlarz ogona, małe skośne lusterko; stara wersja: wzory/kaczka_v1.
// anim(t, { plyn, zer, lot, bok }): plyn = droga (m) – z niej wiosłowanie; zer 0..1 = głowa pod wodą (żerowanie); lot 0..1; bok = obrót głowy.
import { THREE, toon, POSTACIE } from './silnik.js';
import { sm, lerp, V, tex, los, probka, siatka, domknij, pioro, dachowki, gladka, tusz, tuszP } from './ptaki.js';
const BR = ['#d9b684', '#cfa977', '#d3b07f'], SR = ['#6a4a31', '#74533a', '#5f422c'];
// u: 0 = ogon, 1 = pierś; v: 0 = grzbiet, .5 = brzuch
const texCialo = kaczor => tex(1024, 1024, (x, W, H) => {
  if (!kaczor) { x.fillStyle = '#c39a6b'; x.fillRect(0, 0, W, H); dachowki(x, -40, W * .74, 0, H, 66, 1024 / 14, 5, { brzeg: BR, srodek: SR }); dachowki(x, W * .74, W + 40, 0, H, 38, 1024 / 18, 11, { brzeg: BR, srodek: SR, stos: null });
    const g = x.createLinearGradient(0, 0, 0, H); for (const [k, a] of [[0, .3], [.22, 0], [.5, 0], [.78, 0], [1, .3]]) g.addColorStop(k, `rgba(60,38,22,${a})`); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const j = x.createLinearGradient(0, H * .3, 0, H * .7); for (const [k, a] of [[0, 0], [.5, .34], [1, 0]]) j.addColorStop(k, `rgba(232,205,165,${a})`); x.fillStyle = j; x.fillRect(0, H * .3, W, H * .4); return; }
  x.fillStyle = '#dcdbd3'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(112,114,114,.38)'; x.lineWidth = 2.5; for (let i = 0; i < 46; i++) { x.beginPath(); for (let j = 0; j <= 48; j++) x.lineTo(W * (.24 + i * .011) + 5 * Math.sin(j * 1.7 + i), H * j / 48); x.stroke(); }
  for (const y of [0, H]) { const g = x.createLinearGradient(0, y, 0, y ? H * .82 : H * .18); g.addColorStop(0, '#8b8378'); g.addColorStop(1, 'rgba(139,131,120,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  x.fillStyle = '#23272c'; x.beginPath(); x.moveTo(0, 0); x.lineTo(W * .25, 0); x.quadraticCurveTo(W * .15, H * .25, W * .2, H * .5); x.quadraticCurveTo(W * .15, H * .75, W * .25, H); x.lineTo(0, H); x.fill();   // czarny kuper
  x.fillStyle = '#f2f0ea'; for (const k of [.3, .7]) { x.beginPath(); x.ellipse(W * .225, H * k, W * .022, H * .1, 0, 0, 7); x.fill(); }   // biała plama przed kuprem
  x.fillStyle = '#7a4630'; x.beginPath(); x.moveTo(W, 0); x.lineTo(W * .74, 0); x.quadraticCurveTo(W * .77, H * .25, W * .7, H * .5); x.quadraticCurveTo(W * .77, H * .75, W * .74, H); x.lineTo(W, H); x.fill();
  const r = los(3); x.fillStyle = 'rgba(70,34,22,.35)'; for (let i = 0; i < 120; i++) { x.beginPath(); x.ellipse(W * (.79 + .2 * r()), H * r(), 13, 7, 0, 0, 7); x.fill(); } });
const texSzyja = kaczor => tex(512, 512, (x, W, H) => {   // u: 0 = nasada, 1 = głowa
  if (kaczor) { x.fillStyle = '#7a4630'; x.fillRect(0, 0, W, H); x.fillStyle = '#1f7a55'; x.fillRect(W * .42, 0, W, H); const g = x.createLinearGradient(W * .42, 0, W, 0); g.addColorStop(0, 'rgba(18,70,60,.7)'); g.addColorStop(.6, 'rgba(18,70,60,0)'); x.fillStyle = g; x.fillRect(W * .42, 0, W, H); x.fillStyle = '#f6f4ee'; x.fillRect(W * .35, 0, W * .07, H); return; }
  x.fillStyle = '#cfa97a'; x.fillRect(0, 0, W, H); dachowki(x, -10, W * .42, 0, H, 44, 512 / 12, 9, { brzeg: BR, srodek: SR, stos: null }); const r = los(9); for (let i = 0; i < 300; i++) { const u = .4 + .6 * r(), k = 1 - .45 * (u - .4) / .6; x.fillStyle = `rgba(100,70,46,${.85 * k})`; x.beginPath(); x.ellipse(W * u, H * r(), 15 * k, 6.5 * k, 0, 0, 7); x.fill(); } });
// głowa: u = 0 potylica, 1 = nasada dzioba; v: 0 = ciemię, .5 = gardło
const texGlowa = kaczor => tex(512, 512, (x, W, H) => {
  if (kaczor) { x.fillStyle = '#1f7a55'; x.fillRect(0, 0, W, H); for (const k of [.27, .73]) { const g = x.createRadialGradient(W * .42, H * k, 4, W * .42, H * k, W * .3); g.addColorStop(0, 'rgba(84,204,142,.6)'); g.addColorStop(1, 'rgba(84,204,142,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); } return; }
  x.fillStyle = '#d3b083'; x.fillRect(0, 0, W, H); const r = los(17); for (let i = 0; i < 230; i++) { x.fillStyle = 'rgba(112,80,54,.55)'; const v = r(); if (Math.abs(v - .5) < .1) continue; x.beginPath(); x.ellipse(W * r(), H * v, 13, 4, 0, 0, 7); x.fill(); }
  x.fillStyle = '#5d4230'; for (const s of [0, 1]) { const Y = v => H * (s ? 1 - v : v); x.beginPath(); x.moveTo(0, Y(0)); x.lineTo(0, Y(.16)); x.quadraticCurveTo(W * .5, Y(.125), W, Y(.07)); x.lineTo(W, Y(0)); x.fill();   // ciemne ciemię
    x.beginPath(); x.moveTo(W * .1, Y(.235)); x.quadraticCurveTo(W * .5, Y(.185), W, Y(.225)); x.lineTo(W, Y(.262)); x.quadraticCurveTo(W * .5, Y(.25), W * .1, Y(.235)); x.fill(); } });   // pasek przez oko
const texDziob = kaczor => tex(256, 128, (x, W, H) => { x.fillStyle = kaczor ? '#e9c335' : '#e88a3c'; x.fillRect(0, 0, W, H); if (!kaczor) { x.fillStyle = '#5b4030'; for (const y of [0, H]) { x.beginPath(); x.ellipse(W * .45, y, W * .3, H * .17, 0, 0, 7); x.fill(); } } x.strokeStyle = 'rgba(50,34,26,.7)'; x.lineWidth = 3; for (const k of [.3, .7]) { x.beginPath(); x.moveTo(0, H * k); x.lineTo(W * .92, H * (k < .5 ? .28 : .72)); x.stroke(); } });
const LUST = (x, P, t = .13) => { const L = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], wiel = (k0, k1, kol) => { const Q = [L(P[0], P[1], k0), L(P[0], P[1], k1), L(P[3], P[2], k1), L(P[3], P[2], k0)]; x.fillStyle = kol; x.beginPath(); x.moveTo(...Q[0]); for (const q of Q.slice(1)) x.lineTo(...q); x.fill(); }; wiel(0, 1, '#f6f4ee'); wiel(t, 1 - t, '#1d2130'); wiel(t * 1.7, 1 - t * 1.7, '#2f58c0'); };   // lusterko: biel, czerń, błękit
// złożone skrzydło: u = 0 przód, 1 = czubek; v = 0 góra
const texSkrz = kaczor => tex(1024, 384, (x, W, H) => { const br = kaczor ? ['#c2b9ab', '#b8aea0'] : BR, sr = kaczor ? ['#9d9284', '#a59a8c'] : SR, r = los(21); x.fillStyle = kaczor ? '#a79c8d' : '#8a6444'; x.fillRect(0, 0, W, H);
  for (let k = 5; k >= 0; k--) pioro(x, W * (.995 - .035 * k), H * (.5 + .045 * k), W * .62, H * .15, Math.PI + .03 * (k - 2), kaczor ? '#b9b0a3' : '#c9a476', kaczor ? '#6d6258' : '#4c3728', null);   // lotki
  LUST(x, [[W * .47, H * .62], [W * .66, H * .56], [W * .7, H * .99], [W * .53, H * .99]]);
  for (let k = 0; k < 4; k++) pioro(x, W * (.83 - .05 * k), H * (.16 + .13 * k), W * .5, H * .2, Math.PI - .05 + .03 * k, br[k % 2], sr[k % 2], kaczor ? null : '#b98f60');   // długie pióra barkowe
  const px = 62, py = H / 5; for (let i = 9; i >= -1; i--) for (let j = -1; j < 7; j++) { const a = W * .02 + i * px, b = j * py + (((i % 2) + 2) % 2) * py / 2; if (a > W * (.56 - .12 * Math.max(0, b / H - .4))) continue; pioro(x, a, b, px * 2, py * 1.05, Math.PI, br[Math.floor(r() * br.length)], sr[Math.floor(r() * sr.length)], kaczor ? null : '#b98f60'); } });
// skrzydło w locie: u = rozpiętość, v = 0 przednia krawędź
const texLot = kaczor => tex(1024, 384, (x, W, H) => { const br = kaczor ? '#b7aea1' : '#d0ab7a', sr = kaczor ? '#958b7f' : '#74533a'; x.fillStyle = kaczor ? '#8d8378' : '#6a4d38'; x.fillRect(0, 0, W, H);
  for (let i = 9; i >= 0; i--) pioro(x, W * (.545 + i * .048), H * 1.0, H * .8, W * .062, -Math.PI / 2 - .1 - .035 * i, kaczor ? '#a89e92' : '#a98560', kaczor ? '#5f554d' : '#4c3728', null);
  LUST(x, [[W * .05, H * .52], [W * .05, H * .99], [W * .52, H * .99], [W * .5, H * .52]], .1); x.strokeStyle = 'rgba(20,24,40,.55)'; x.lineWidth = 4; for (let i = 1; i < 9; i++) { x.beginPath(); x.moveTo(W * (.05 + i * .052), H * .56); x.lineTo(W * (.05 + i * .052), H); x.stroke(); }
  for (let j = 2; j >= 0; j--) for (let i = -1; i < 19; i++) pioro(x, i * W / 17 + (j % 2) * W / 34, H * (.22 + j * .165), H * .3, W / 16, -Math.PI / 2, br, sr, null); });
const texOgon = kaczor => tex(256, 256, (x, W, H) => { x.fillStyle = kaczor ? '#e9e6de' : '#c9a476'; x.fillRect(0, 0, W, H); for (const k of [-3, 3, -2, 2, -1, 1, 0]) pioro(x, W * (.02 + .05 * Math.abs(k)), H * (.5 + k * .125), W, H * .19, -k * .05, kaczor ? '#f6f4ee' : '#e6cda2', kaczor ? '#d3cfc4' : '#6d4d34', kaczor ? null : '#b98f60'); });


const T = [[-.245, .078, .008, .036], [-.2, .071, .029, .056], [-.14, .056, .054, .078], [-.065, .041, .077, .096], [.015, .034, .086, .103], [.085, .038, .081, .093], [.135, .047, .064, .073], [.166, .055, .038, .044], [.178, .059, .003, .004]];
const HD = [[-.043, .001, .002, .002], [-.036, .002, .018, .0155], [-.022, .004, .0285, .0245], [-.004, .0055, .0325, .0282], [.013, .0035, .0295, .0262], [.027, 0, .0225, .0208], [.038, -.0035, .0168, .0168], [.045, -.006, .012, .0148]];   // głowa: potylica → nasada dzioba
const DZ = [[.036, -.0035, .0158, .0152], [.05, -.0072, .0112, .0136], [.067, -.0118, .0066, .0138], [.084, -.0145, .0046, .0152], [.095, -.016, .0026, .0108], [.0985, -.0165, .0006, .002]];
export function kaczka({ dl = .56, kaczor = true } = {}) {
  const g = new THREE.Group(), w = new THREE.Group(); g.add(w); w.scale.setScalar(dl / .56);
  const mt = m => toon('#ffffff', { map: m, side: THREE.DoubleSide }), rura = (nu, nv, Q, m, gr) => { const o = siatka(nu, nv, (u, v) => { const a = -v * Math.PI * 2; return [probka(Q, u, 0), probka(Q, u, 1) + Math.cos(a) * Math.max(.0006, probka(Q, u, 2)), Math.sin(a) * Math.max(.0006, probka(Q, u, 3))]; }, mt(m)); domknij(o.geometry, nu, nv); return tusz(o, gr); };
  w.add(rura(60, 40, T, texCialo(kaczor), .0032));
  // ---- ogon: płaski wachlarz ----
  const og = siatka(14, 12, (u, v) => { const z = (v - .5) * 2, sz = .034 + .016 * Math.sin(u * 2.2), x0 = -.2 - .115 * u * (1 - .32 * z * z); return [x0, .082 + .02 * u - .006 * z * z, z * sz]; }, mt(texOgon(kaczor))); { const U = og.geometry.attributes.uv; for (let i = 0; i < U.count; i++) U.setX(i, 1 - U.getX(i)); } w.add(tuszP(og, [1.05, 1.07]));
  // ---- szyja (giętka) i głowa ----
  const NU = 26, NT = 20, szg = siatka(NU, NT, () => [0, 0, 0], mt(texSzyja(kaczor))); szg.frustumCulled = false; w.add(tusz(szg, .003));
  const A = V(.098, .062, 0), szyja = (gx, gy, kat, p, L) => { const c0 = Math.cos(kat), s0 = Math.sin(kat), D = V(gx - .006 * c0 - .008 * s0, gy + .006 * s0 - .008 * c0, 0), B = V(lerp(lerp(.178, .17, L), .19, p), lerp(lerp(.118, .085, L), .1, p), 0), C = V(lerp(lerp(gx - .052, gx - .09, L), gx - .02, p), lerp(lerp(gy - .068, gy - .012, L), gy + .1, p), 0), c = new THREE.CubicBezierCurve3(A, B, C, D), P = szg.geometry.attributes.position;
    for (let i = 0; i <= NU; i++) { const u = i / NU, q = c.getPoint(u), t = c.getTangent(u), r = lerp(.058, .0245, sm(u * 1.12)); for (let j = 0; j <= NT; j++) { const a = -j / NT * Math.PI * 2; P.setXYZ(i * (NT + 1) + j, q.x - t.y * Math.cos(a) * r, q.y + t.x * Math.cos(a) * r, Math.sin(a) * r * .94); } } P.needsUpdate = true; szg.geometry.computeVertexNormals(); domknij(szg.geometry, NU, NT); };
  const gl = new THREE.Group(); w.add(gl); gl.add(rura(30, 28, HD, texGlowa(kaczor), .003), rura(22, 20, DZ, texDziob(kaczor), .0018));
  const kula = (r, m, x, y, z, s = [1, 1, 1]) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), m); o.position.set(x, y, z); o.scale.set(...s); gl.add(o); return o; }, bialy = new THREE.MeshBasicMaterial({ color: '#ffffff' }), oko = toon('#ffffff', { map: gladka('#15121a') });
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(.0105, .0125, s * .0258); e.rotation.set(-s * .28, s * .1, 0); gl.add(e); const k = (r, m, x, y, z, S) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), m); o.position.set(x, y, z); o.scale.set(...S); e.add(o); }; if (!kaczor) k(.0088, toon('#ffffff', { map: gladka('#e9d0a4') }), 0, 0, -s * .0006, [1, .92, .34]); k(.0066, oko, 0, 0, s * .0012, [1, 1, .42]); k(.0019, bialy, .002, .0026, s * .0038, [1, 1, .4]);
    kula(.0021, toon('#ffffff', { map: gladka('#3a2c22') }), .053, .0008, s * .0072, [1.7, .7, .6]); }
  // ---- skrzydła złożone, zakręcone piórka na kuprze kaczora, skrzydła do lotu ----
  const rzC = x => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (probka(T, m, 0) < x) a = m; else b = m; } return a; };
  const zloz = [-1, 1].map(s => { const m = siatka(34, 14, (u, v0) => { const v = s < 0 ? v0 : 1 - v0, x = .108 - .345 * u, U = rzC(Math.max(-.235, x)), h = .053 * Math.sqrt(Math.min(1, .12 + u * 5.5)) * Math.pow(1 - Math.pow(u, 2.1), .8) + .002, yc = probka(T, U, 1), yy = yc + lerp(.036, .026, u) - (v - .5) * 2 * h - .006 * u, q = (yy - yc) / Math.max(.01, probka(T, U, 2)); return [x, yy, s * (Math.max(.022 * (1 - .45 * u), probka(T, U, 3) * Math.sqrt(Math.max(0, 1 - Math.min(1, q * q)))) + .0055)]; }, mt(texSkrz(kaczor))); if (s > 0) { const U = m.geometry.attributes.uv; for (let i = 0; i < U.count; i++) U.setY(i, 1 - U.getY(i)); } w.add(tusz(m, .0022)); return m; });
  if (kaczor) for (const z of [-.008, .008]) { const l = new THREE.Mesh(new THREE.TorusGeometry(.015, .0042, 8, 18, 4.2), toon('#ffffff', { map: gladka('#1c1f24') })); l.position.set(-.205, .112, z); l.rotation.z = -.5; w.add(l); }
  const lot = [-1, 1].map(s => { const b = new THREE.Group(); b.position.set(.05, .1, s * .06); const m = siatka(40, 12, (u, v0) => { const v = s > 0 ? v0 : 1 - v0, pal = u > .52 ? .012 * Math.abs(Math.sin((u - .52) / .048 * Math.PI)) : 0, ch = (.135 * (1 - .22 * u) - pal) * Math.pow(Math.max(0, 1 - Math.pow(u, 3.4)), .62) + .002, x0 = .035 + .05 * Math.sin(u * 2.4) - .115 * u * u; return [x0 - ch * v, .014 * Math.sin(Math.PI * v) * (1 - u) - .03 * u * u, s * .41 * u]; }, mt(texLot(kaczor))); if (s < 0) { const U = m.geometry.attributes.uv; for (let i = 0; i < U.count; i++) U.setY(i, 1 - U.getY(i)); } b.add(tuszP(m, [1.045, 1.015])); w.add(b); return b; });
  // ---- łapy z błoną ----
  const pom = mt(gladka('#ff8a2a')), nogi = [-1, 1].map(s => { const b = new THREE.Group(); b.position.set(-.03, -.035, s * .045); const sk = new THREE.Mesh(new THREE.CylinderGeometry(.0062, .0078, .06, 12).translate(0, -.03, 0), pom), st = new THREE.Group(); st.position.y = -.06; const sh = new THREE.Shape(); sh.moveTo(-.01, -.005); sh.lineTo(.055, -.034); sh.quadraticCurveTo(.05, -.017, .064, 0); sh.quadraticCurveTo(.05, .017, .055, .034); sh.lineTo(-.01, .005); sh.closePath(); st.add(tusz(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .005, bevelEnabled: false }).rotateX(-Math.PI / 2), pom), .0016)); b.add(tusz(sk, .0016), st); w.add(b); return { b, st }; });
  w.traverse(o => { if (o.isMesh) { o.castShadow = !o.userData.otoczka; o.layers.set(POSTACIE); } });
  const f0 = (globalThis.losuj ?? Math.random)() * 6;
  const anim = (t, { plyn = 0, zer = 0, lot: L = 0, bok = null } = {}) => {
    const p = sm(zer), rozgl = .45 * Math.sin(.7 * t + f0) * Math.sin(.31 * t + 2 * f0), kiw = .004 * Math.sin(plyn * 26), sk = p * .012 * Math.sin(9 * t);   // sk: drobne ruchy dzioba przy żerowaniu
    const gx = lerp(lerp(.178 + kiw, .34, L), .27 + sk, p), gy = lerp(lerp(.222 + .002 * Math.sin(1.3 * t + f0), .13, L), -.105 + .6 * sk, p), kat = lerp(lerp(.08, .02, L), 1.15, p);
    szyja(gx, gy, kat, p, L); gl.position.set(gx, gy, 0); gl.rotation.set(0, (bok ?? rozgl) * (1 - p) * (1 - L), -kat, 'YZX');
    w.rotation.z = -.2 * p + .05 * L; w.position.y = -.012 * p;
    const f = t * 2 * Math.PI * 4.6 + f0, m = Math.sin(f); lot.forEach((b, k) => { const s = k ? 1 : -1; b.visible = L > .02; b.rotation.x = -s * lerp(1, .2 + .75 * m, sm(L * 1.6)); b.rotation.y = s * lerp(1.1, .1 - .15 * Math.cos(f), sm(L * 1.6)); b.scale.setScalar(Math.max(.05, sm(L * 1.8))); });
    zloz.forEach(b => { b.visible = L < .5; });
    nogi.forEach(({ b, st }, k) => { const a = .5 * Math.sin(plyn * 26 + k * Math.PI); b.rotation.z = lerp(a - .25, -1.75, sm(L)); st.rotation.z = lerp(-.5 - .5 * Math.cos(plyn * 26 + k * Math.PI), -.9, sm(L)); });
  };
  anim(0); g.userData = { anim, kolysz: [], kolizja: [], dziob: gl }; return g;
}
