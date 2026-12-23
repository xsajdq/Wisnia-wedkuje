// Rekwizyty tarliska wielokrotnego użytku: wstęga ikry okonia, gniazdo z ikrą, łodygi z przyklejoną ikrą.
import { THREE, scene, anim, toon, otoczka, POSTACIE, TEREN } from './silnik.js';
import { chmura } from './pomoc_film.js';
// ---------- rekwizyty tarliska ----------
const rura = (P, r, mat, seg = 40) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p))), seg, r, 8), mat);
const doSceny = g => { g.traverse(o => o.layers?.set(POSTACIE)); scene.add(g); return g; };
// wstęga ikry okonia na zatopionej gałęzi
export function WSTEGA(x, b, z) { const br = '#6b4a30', G = new THREE.Group();
  G.add(rura([[-.75, .16, -.1], [-.35, .34, 0], [.1, .46, .02], [.7, .62, -.06]], .022, toon(br)), rura([[-.1, .42, .01], [.05, .62, .03], [.12, .82, 0]], .013, toon(br)), rura([[.3, .5, 0], [.45, .4, .05], [.62, .33, .06]], .011, toon(br)), rura([[-.45, .3, 0], [-.5, .5, .04], [-.42, .66, .05]], .012, toon(br)));
  const W = []; for (let i = 0; i <= 60; i++) { const u = i / 60; W.push([-.42 + .95 * u, .315 + .27 * u - .07 - .05 * Math.cos(u * 32), .045 + .035 * Math.sin(u * 32)]); }
  const w = rura(W, .02, toon('#f6f3e4'), 260); G.add(w); otoczka(G, .006); G.position.set(x, b, z); doSceny(G); anim.push(g => { w.position.y = .006 * Math.sin(1.1 * g); w.position.z = .008 * Math.sin(.8 * g); }); }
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
