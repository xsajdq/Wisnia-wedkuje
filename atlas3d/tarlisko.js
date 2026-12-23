// Rekwizyty tarliska wielokrotnego użytku: wstęga ikry okonia, gniazdo z ikrą, łodygi z przyklejoną ikrą.
import { THREE, scene, anim, toon, otoczka, POSTACIE, TEREN } from './silnik.js';
import { chmura } from './pomoc_film.js';
// ---------- rekwizyty tarliska ----------
const rura = (P, r, mat, seg = 40) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p))), seg, r, 8), mat);
const doSceny = g => { g.traverse(o => o.layers?.set(POSTACIE)); scene.add(g); return g; };
// wstęga ikry okonia na zatopionej gałęzi
export function WSTEGA(x, b, z) { const br = '#6b4a30', G = new THREE.Group();
  G.add(rura([[-.75, .16, -.1], [-.35, .34, 0], [.1, .46, .02], [.7, .62, -.06]], .022, toon(br)), rura([[-.1, .42, .01], [.05, .62, .03], [.12, .82, 0]], .013, toon(br)), rura([[.3, .5, 0], [.45, .4, .05], [.62, .33, .06]], .011, toon(br)), rura([[-.45, .3, 0], [-.5, .5, .04], [-.42, .66, .05]], .012, toon(br)));
  // ikra: ażurowa, galaretowata wstęga zarzucona girlandami na gałąź (nie gładka rurka – wyglądała jak biały wąż)
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 128; const c = cv.getContext('2d'); let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  c.fillStyle = 'rgba(226,232,206,.96)'; c.fillRect(0, 8, 1024, 112); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000';
  for (let i = 0; i < 26; i++) for (let j = 0; j < 3; j++) { c.beginPath(); c.ellipse(20 + i * 40 + (j % 2) * 20, 32 + j * 32, 11 + 4 * r(), 8 + 2 * r(), .6 * (r() - .5), 0, 7); c.fill(); }
  for (let i = 0; i <= 26; i++) for (const y of [0, 128]) { c.beginPath(); c.ellipse(i * 40, y, 13, 13, 0, 0, 7); c.fill(); }
  c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 1500; i++) { const X = 1024 * r(), Y = 128 * r(); c.fillStyle = i % 3 ? '#fffbe6' : '#f3dc9a'; c.beginPath(); c.arc(X, Y, 3.6, 0, 7); c.fill(); if (i % 2) { c.fillStyle = '#5b5338'; c.beginPath(); c.arc(X + .6, Y + .4, 1.1, 0, 7); c.fill(); } }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = THREE.RepeatWrapping; tx.repeat.x = 2; tx.anisotropy = 4;
  const N = 220, po = [], uv = [], ix = [], gb = [.075, .12, .09, .13, .08], os = u => { const q = u * 5, k = Math.min(4, Math.floor(q)), f = q - k; return [-.46 + 1.0 * u, .33 + .262 * u - gb[k] * Math.pow(Math.sin(Math.PI * f), .8), .034 + .05 * Math.sin(Math.PI * f)]; };
  for (let i = 0; i <= N; i++) { const u = i / N, p = os(u), a = os(Math.max(0, u - .012)), d = os(Math.min(1, u + .012)), dx = d[0] - a[0], dy = d[1] - a[1], l = Math.hypot(dx, dy) || 1, w = .034 * Math.sqrt(Math.min(1, .15 + 14 * Math.min(u, 1 - u))); let nx = -dy / l * .55, ny = Math.max(.75, dx / l);
    for (const e of [1, 0, -1]) po.push(p[0] + nx * w * e, p[1] + ny * w * e, p[2] + (e ? .011 * Math.sin(u * 95 + e * 1.3) : .006)); for (const v of [1, .5, 0]) uv.push(u, v); if (i) for (const k of [0, 1]) { const b0 = 3 * i + k; ix.push(b0 - 3, b0 - 2, b0, b0, b0 - 2, b0 + 1); } }
  const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(po, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(ix); ge.computeVertexNormals();
  otoczka(G, .006); const w = new THREE.Mesh(ge, toon('#ffffff', { map: tx, side: THREE.DoubleSide, alphaTest: .45 })); const cien = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ color: '#3b3628', map: tx, side: THREE.DoubleSide, alphaTest: .3 })); cien.position.set(.004, -.006, -.006); w.add(cien); w.frustumCulled = cien.frustumCulled = false; G.add(w);
  const P = ge.attributes.position, P0 = Float32Array.from(P.array); G.position.set(x, b, z); doSceny(G);
  anim.push(g => { for (let i = 0; i < P.count; i++) { const y0 = P0[3 * i + 1] - (.33 + .262 * (P0[3 * i] + .46)), k = Math.min(1, Math.max(0, -y0 / .12)); P.array[3 * i] = P0[3 * i] + .007 * k * Math.sin(1.1 * g + P0[3 * i] * 6); P.array[3 * i + 2] = P0[3 * i + 2] + .012 * k * Math.sin(.9 * g + P0[3 * i] * 9); } P.needsUpdate = true; }); }
// gniazdo: niecka z drobnych kamyków i korzonków, w środku ikra
export function GNIAZDO(x, b, z, r = .3) { const G = new THREE.Group();
  for (let i = 0; i < 34; i++) { const a = i * 2.399, k = new THREE.Mesh(new THREE.IcosahedronGeometry(.028 + .016 * ((i * 7) % 5) / 4, 1), toon(['#8a8272', '#a39a84', '#6f6a60'][i % 3])); k.position.set((r + .03 * Math.sin(5 * a)) * Math.cos(a), .012 + .012 * (i % 2), .62 * (r + .03 * Math.sin(5 * a)) * Math.sin(a)); k.scale.y = .65; G.add(k); }
  for (let i = 0; i < 9; i++) { const a = i * .7 + .3; G.add(rura([[r * .95 * Math.cos(a), .02, .6 * r * Math.sin(a)], [r * .6 * Math.cos(a + .5), .03, .4 * r * Math.sin(a + .5)], [r * .25 * Math.cos(a + 1), .018, .2 * r * Math.sin(a + 1)]], .006, toon('#7a5a3a'), 12)); }
  otoczka(G, .004); G.position.set(x, TEREN(x, z), z); doSceny(G);
  chmura(130, (g, i, [p, q, s]) => { const a = 6.28 * p, k = r * .75 * Math.sqrt(q); return [x + k * Math.cos(a), TEREN(x, z) + .03 + .025 * s, z + .6 * k * Math.sin(a), 1]; }, { kolor: '#ffe08a', r: .0085, op: 1 }); }
// łodygi z przyklejoną ikrą
export function LODYGI(x, b, z, L, ikry = true) { const E = [];
  L.forEach(([dx, dz, h], i) => { const P = [[0, 0, 0], [.03 * Math.sin(i), h * .35, 0], [.07 * Math.cos(2 * i), h * .7, .02], [.1 * Math.sin(i + 1), h, .03]], m = rura(P, .009, toon(i % 2 ? '#4f8a3a' : '#5f9a3e'), 24), G = new THREE.Group(); G.add(m); const cur = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p)));
    for (let k = 1; k < 8; k++) { const q = cur.getPoint(k / 8), s = k % 2 ? 1 : -1; G.add(rura([[q.x, q.y, q.z], [q.x + s * .05, q.y + .035, q.z + .01], [q.x + s * .1, q.y + .03, q.z + .02]], .006, toon('#6fae48'), 8)); }
    otoczka(G, .004); G.position.set(x + dx, TEREN(x + dx, z + dz) - .01, z + dz); doSceny(G); for (let k = 0; k < 26; k++) { const q = cur.getPoint(.15 + .75 * k / 26), a = k * 2.4; E.push([G.position.x + q.x + .013 * Math.cos(a), G.position.y + q.y, G.position.z + q.z + .013 * Math.sin(a)]); } });
  if (ikry) chmura(E.length, (g, i) => [...E[i], 1], { kolor: '#ffe9a0', r: .008, op: 1 }); }
