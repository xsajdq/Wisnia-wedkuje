// Mewa srebrzysta 3D v2 (12.2026): następczyni mewy z rekwizyty.js (tamta zostaje tylko dla opublikowanych filmów).
// Głowa klinem przechodzi w dziób z czerwoną plamką, popielaty płaszcz, złożone skrzydła z czarnymi lotkami i białymi „lusterkami”, długie skrzydła do lotu.
// Oś +x = dziób, y = 0 = linia wody. anim(t, { plyn, lot, szyb, bok }): plyn = droga (m) – wiosłowanie; lot 0..1; szyb 0..1 = szybowanie zamiast machania.
import { THREE, toon, POSTACIE } from './silnik.js';
import { sm, lerp, V, tex, probka, siatka, domknij, pioro, dachowki, gladka, tusz, tuszP } from './ptaki.js';
const BIEL = '#f4f6f7', POP = '#a9b6c3', POPJ = '#b7c3ce', KRES = '#93a2b1', CZ = '#22262d';
const texCialo = () => tex(512, 512, (x, W, H) => { x.fillStyle = BIEL; x.fillRect(0, 0, W, H);
  for (const s of [0, 1]) { const Y = v => H * (s ? 1 - v : v); x.fillStyle = POP; x.beginPath(); x.moveTo(W * .2, Y(0)); x.quadraticCurveTo(W * .3, Y(.2), W * .55, Y(.21)); x.quadraticCurveTo(W * .78, Y(.18), W * .84, Y(0)); x.fill(); }
  const g = x.createLinearGradient(0, H * .25, 0, H * .75); for (const [k, a] of [[0, 0], [.5, .3], [1, 0]]) g.addColorStop(k, `rgba(140,158,176,${a})`); x.fillStyle = g; x.fillRect(0, H * .25, W, H * .5); });
const texGl = () => tex(256, 256, (x, W, H) => { x.fillStyle = BIEL; x.fillRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, H); for (const [k, a] of [[0, 0], [.5, .28], [1, 0]]) g.addColorStop(k, `rgba(140,158,176,${a})`); x.fillStyle = g; x.fillRect(0, 0, W, H); });
const texDz = () => tex(256, 128, (x, W, H) => { x.fillStyle = '#f2bd2e'; x.fillRect(0, 0, W, H); x.fillStyle = '#e0402a'; x.beginPath(); x.ellipse(W * .62, H * .5, W * .1, H * .16, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(70,44,20,.75)'; x.lineWidth = 3; for (const k of [.3, .7]) { x.beginPath(); x.moveTo(0, H * k); x.lineTo(W * .8, H * k); x.stroke(); } });
const kon = (x, a, b, dl, sz, kat) => { pioro(x, a, b, dl, sz, kat, '#4a515c', CZ, null); x.save(); x.translate(a, b); x.rotate(kat); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(sz * .3, 0, sz * .32, sz * .36, 0, 0, 7); x.fill(); x.restore(); };
const texSkrz = () => tex(1024, 384, (x, W, H) => { x.fillStyle = POP; x.fillRect(0, 0, W, H); x.fillStyle = CZ; x.fillRect(W * .74, 0, W * .26, H);
  for (let k = 4; k >= 0; k--) kon(x, W * (.995 - .055 * k), H * (.42 + .06 * k), W * .5, H * .17, Math.PI + .02 * k);
  for (let k = 5; k >= 0; k--) pioro(x, W * (.74 - .045 * k), H * (.3 + .13 * k), W * .5, H * .2, Math.PI + .03 * k, '#f6f8fa', POP, KRES);
  x.save(); x.translate(W * .56, 0); x.scale(-1, 1); dachowki(x, -20, W * .56, 0, H, 66, H / 4.5, 5, { brzeg: ['#c3ced8', '#becad5'], srodek: [POP, '#adbac6'], stos: null }); x.restore(); });
// u = rozpiętość, v = 0 krawędź natarcia
const texLot = () => tex(1024, 384, (x, W, H) => { x.fillStyle = POP; x.fillRect(0, 0, W, H); x.fillStyle = CZ; x.beginPath(); x.moveTo(W * .84, 0); x.lineTo(W * .74, H); x.lineTo(W, H); x.lineTo(W, 0); x.fill();
  for (let i = 9; i >= 0; i--) (i > 3 ? kon : (q, a, b, d, s, k) => pioro(q, a, b, d, s, k, '#f6f8fa', POPJ, null))(x, W * (.55 + i * .047), H, H * .9, W * .06, -Math.PI / 2 - .06 - .04 * i);
  for (let i = 11; i >= 0; i--) pioro(x, W * (.02 + i * .047), H * .995, H * .7, W * .055, -Math.PI / 2 - .03, '#f6f8fa', POPJ, null);
  for (let j = 1; j >= 0; j--) for (let i = -1; i < 14; i++) pioro(x, i * W / 17 + (j % 2) * W / 34, H * (.3 + j * .2), H * .34, W / 16, -Math.PI / 2, '#c3ced8', POP, null); });
const texOgon = () => tex(256, 256, (x, W, H) => { x.fillStyle = BIEL; x.fillRect(0, 0, W, H); for (const k of [-3, 3, -2, 2, -1, 1, 0]) pioro(x, W * (.02 + .04 * Math.abs(k)), H * (.5 + k * .125), W, H * .19, -k * .04, '#ffffff', '#eef2f5', null); });

const T = [[-.215, .07, .006, .026], [-.175, .066, .024, .042], [-.12, .056, .045, .062], [-.05, .045, .063, .076], [.02, .042, .071, .081], [.085, .049, .067, .073], [.13, .06, .052, .057], [.158, .068, .031, .035], [.1665, .071, .0006, .0006]];
const HD = [[-.04, .002, .002, .002], [-.033, .003, .018, .016], [-.018, .005, .0275, .0245], [0, .006, .031, .0275], [.016, .004, .028, .0255], [.03, 0, .0215, .02], [.042, -.004, .0165, .0145]];
const DZ = [[.034, -.0025, .0155, .0125], [.05, -.0045, .0118, .0088], [.068, -.0055, .0104, .0064], [.082, -.0075, .0112, .0052], [.093, -.0105, .0092, .004], [.0995, -.0155, .0048, .0026], [.1005, -.019, .0006, .0008]];
export function mewa({ dl = .5 } = {}) {
  const g = new THREE.Group(), w = new THREE.Group(); g.add(w); w.scale.setScalar(dl / .5);
  const mt = m => toon('#ffffff', { map: m, side: THREE.DoubleSide }), rura = (nu, nv, Q, m, gr) => { const o = siatka(nu, nv, (u, v) => { const a = -v * Math.PI * 2; return [probka(Q, u, 0), probka(Q, u, 1) + Math.cos(a) * Math.max(.0005, probka(Q, u, 2)), Math.sin(a) * Math.max(.0005, probka(Q, u, 3))]; }, mt(m)); domknij(o.geometry, nu, nv); return tusz(o, gr); };
  w.add(rura(56, 36, T, texCialo(), .003));
  const og = siatka(12, 12, (u, v) => { const z = (v - .5) * 2, x0 = -.17 - .115 * u * (1 - .18 * z * z); return [x0, .072 + .012 * u - .005 * z * z, z * (.026 + .02 * Math.sin(u * 1.7))]; }, mt(texOgon())); { const U = og.geometry.attributes.uv; for (let i = 0; i < U.count; i++) U.setX(i, 1 - U.getX(i)); } w.add(tuszP(og, [1.05, 1.08]));
  const NU = 24, NT = 20, szg = siatka(NU, NT, () => [0, 0, 0], mt(texGl())); szg.frustumCulled = false; w.add(tusz(szg, .0028));
  const A = V(.09, .07, 0), szyja = (gx, gy, kat, L) => { const c0 = Math.cos(kat), s0 = Math.sin(kat), D = V(gx - .006 * c0 - .006 * s0, gy + .006 * s0 - .006 * c0, 0), B = V(lerp(.158, .16, L), lerp(.118, .088, L), 0), C = V(lerp(gx - .034, gx - .08, L), lerp(gy - .06, gy - .008, L), 0), c = new THREE.CubicBezierCurve3(A, B, C, D), P = szg.geometry.attributes.position;
    for (let i = 0; i <= NU; i++) { const u = i / NU, q = c.getPoint(u), t = c.getTangent(u), r = lerp(.053, .0255, sm(u * 1.1)); for (let j = 0; j <= NT; j++) { const a = -j / NT * Math.PI * 2; P.setXYZ(i * (NT + 1) + j, q.x - t.y * Math.cos(a) * r, q.y + t.x * Math.cos(a) * r, Math.sin(a) * r * .94); } } P.needsUpdate = true; szg.geometry.computeVertexNormals(); domknij(szg.geometry, NU, NT); };
  const gl = new THREE.Group(); w.add(gl); gl.add(rura(28, 26, HD, texGl(), .0028), rura(26, 18, DZ, texDz(), .0018));
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(.0125, .0125, s * .0242); e.rotation.set(-s * .3, s * .12, 0); gl.add(e); const k = (r, kol, x, y, z, S, bl) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), bl ? new THREE.MeshBasicMaterial({ color: kol }) : toon('#ffffff', { map: gladka(kol) })); o.position.set(x, y, z); o.scale.set(...S); e.add(o); }; k(.0084, '#d9622e', 0, 0, -s * .0004, [1, .95, .34]); k(.0069, '#f5e07a', 0, 0, s * .0008, [1, 1, .4]); k(.004, '#15121a', .0004, 0, s * .0024, [1, 1, .42]); k(.0015, '#ffffff', .0018, .002, s * .004, [1, 1, .4], true); }
  const rzC = x => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (probka(T, m, 0) < x) a = m; else b = m; } return a; };
  const zloz = [-1, 1].map(s => { const m = siatka(40, 14, (u, v0) => { const v = s < 0 ? v0 : 1 - v0, x = .1 - .43 * u, U = rzC(Math.max(-.2, x)), h = .049 * Math.sqrt(Math.min(1, .08 + u * 5.5)) * Math.pow(Math.max(0, 1 - Math.pow(u, 1.7)), .85) + .0015, yc = probka(T, U, 1), yy = yc + lerp(.034, .03, u) - (v - .5) * 2 * h + .008 * u * u, q = (yy - yc) / Math.max(.01, probka(T, U, 2)); return [x, yy, s * (Math.max(.02 * (1 - .8 * u) + .001, probka(T, U, 3) * Math.sqrt(Math.max(0, 1 - Math.min(1, q * q)))) + .005)]; }, mt(texSkrz())); if (s > 0) { const U = m.geometry.attributes.uv; for (let i = 0; i < U.count; i++) U.setY(i, 1 - U.getY(i)); } w.add(tusz(m, .0021)); return m; });
  // skrzydło w locie: ramię w górę, dłoń w dół (płytkie „M”), wąskie i ostre
  const lot = [-1, 1].map(s => { const b = new THREE.Group(); b.position.set(.045, .1, s * .05); const m = siatka(48, 12, (u, v0) => { const v = s > 0 ? v0 : 1 - v0, ch = .118 * (1 - .3 * u) * Math.pow(Math.max(0, 1 - Math.pow(u, 3)), .7) + .002, x0 = .02 + .055 * Math.sin(Math.min(1, u / .42) * Math.PI / 2) - .2 * Math.pow(Math.max(0, u - .38), 1.35), y = .055 * Math.sin(Math.min(1, u / .42) * Math.PI / 2) - .16 * Math.pow(Math.max(0, u - .38), 1.6); return [x0 - ch * v, y + .012 * Math.sin(Math.PI * v) * (1 - u), s * .56 * u]; }, mt(texLot())); if (s < 0) { const U = m.geometry.attributes.uv; for (let i = 0; i < U.count; i++) U.setY(i, 1 - U.getY(i)); } b.add(tuszP(m, [1.045, 1.012])); w.add(b); return b; });
  const roz = mt(gladka('#e79a86')), nogi = [-1, 1].map(s => { const b = new THREE.Group(); b.position.set(-.02, -.015, s * .036); const sk = new THREE.Mesh(new THREE.CylinderGeometry(.005, .0062, .05, 12).translate(0, -.025, 0), roz), st = new THREE.Group(); st.position.y = -.05; const sh = new THREE.Shape(); sh.moveTo(-.008, -.004); sh.lineTo(.046, -.028); sh.quadraticCurveTo(.043, -.014, .053, 0); sh.quadraticCurveTo(.043, .014, .046, .028); sh.lineTo(-.008, .004); sh.closePath(); st.add(tusz(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .004, bevelEnabled: false }).rotateX(-Math.PI / 2), roz), .0014)); b.add(tusz(sk, .0014), st); w.add(b); return { b, st }; });
  w.traverse(o => { if (o.isMesh) { o.castShadow = !o.userData.otoczka; o.layers.set(POSTACIE); } });
  const f0 = (globalThis.losuj ?? Math.random)() * 6;
  const anim = (t, { plyn = 0, lot: L = 0, szyb = 0, bok = null } = {}) => {
    const rozgl = .5 * Math.sin(.8 * t + f0) * Math.sin(.29 * t + 2 * f0), gx = lerp(.172 + .003 * Math.sin(plyn * 26), .235, L), gy = lerp(.176 + .002 * Math.sin(1.3 * t + f0), .1, L), kat = lerp(.06, .04, L);
    szyja(gx, gy, kat, L); gl.position.set(gx, gy, 0); gl.rotation.set(0, (bok ?? rozgl) * (1 - .7 * L), -kat, 'YZX');
    const f = t * 2 * Math.PI * 2.6 + f0, a = lerp(.12 + .55 * Math.sin(f), .1 + .03 * Math.sin(1.7 * t), szyb), c = lerp(.08 - .12 * Math.cos(f), .05, szyb);
    lot.forEach((b, k) => { const s = k ? 1 : -1; b.visible = L > .02; b.rotation.x = -s * lerp(.9, a, sm(L * 1.6)); b.rotation.y = s * lerp(1.1, c, sm(L * 1.6)); b.scale.setScalar(Math.max(.05, sm(L * 1.8))); });
    zloz.forEach(b => { b.visible = L < .5; });
    nogi.forEach(({ b, st }, k) => { const q = plyn * 26 + k * Math.PI; b.rotation.z = lerp(.5 * Math.sin(q) - .2, -1.75, sm(L)); st.rotation.z = lerp(-.5 - .5 * Math.cos(q), -.9, sm(L)); });
  };
  anim(0); g.userData = { anim, kolysz: [], kolizja: [], dziob: gl }; return g;
}
