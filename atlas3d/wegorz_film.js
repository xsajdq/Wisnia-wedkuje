// FILM „Rybia Nauka #27 – ryba, której tarła nikt nie widział” (węgorz)
// Lektor i źródła: data/nauka/wegorz.json, scenariusz: nauka/scenariusze/wegorz.md.
// Światy: jezioro o zmierzchu (sc. 1, 2, 10–12, 14), otwarta głębia jako ocean (3–9; kamera płynie z rybą), pomost (13).
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, PRZYNETY, zylka, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, toon, otoczka, mietus3d, wegorz3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, ustawSufit, snieg, JESIEN, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [7.2, 9.2, 7.4, 6.8, 7.2, 8.7, 8.3, 8.4, 8.4, 8.0, 6.4, 8.0, 12.2, 8.0];
const DP = [7.2, 9.2, 7.4, 6.8, 7.2, 8.7, 8.3, 8.4, 8.4, 8.0, 6.4, 8.0, 12.2, 8.0];
const KOTW = null;
const { S0, T } = zegar(D, DP, KOTW);
let KL = null; const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
const ploc = w => ryba3d('ploc', w), SA = w => sandacz(w, { mina: 'spokojny' }), SZ = w => szczupak(w, { mina: 'spokojny' }), OK = w => okon3d(w, { mina: 'spokojny' });
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;
const drobiazgi = (x, z, ziarno, promien = 2.4) => drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien, ziarno });
const prosto = r => { const f = r.userData.ruch; r.userData.ruch = g => { const p = f(g); return { ...p, patrzNa: [p.x + 20, p.z] }; }; return r; };
const ZMIERZCH = { ...LATO, wodaC: '#6fb0b0', wodaG: '#2f6f7c', wodaK: .07 };
const OCEAN_K = { ...LATO, wodaC: '#4f9fd0', wodaG: '#1c4f86', wodaK: .09 };
const WG = w => wegorz3d(w);
const JES = { ...JESIEN, wodaC: '#8cc4b0', wodaG: '#4a8a7c', wodaK: .065 };
const UPAL = { ...LATO, wodaC: '#93d2b4', wodaG: '#5a9a78', wodaK: .06 };
const DZIEN = { ...LATO, wodaC: '#86d2c4', wodaG: '#43998f', wodaK: .06 };
const KWIECIEN = { ...LATO, wodaC: '#7fc0c0', wodaG: '#3a8088', wodaK: .07 };
const SU = w => ryba3d('sum', w), PP = w => ryba3d('pstrag', w), KP = w => ryba3d('karp', w);
// ryba wpływa z prawej, zawisa i kołysze się lekko w miejscu; po `odplywa` rusza w lewo
const STOI = (r, x, y, z, { wejdzie = null, odplywa = null, f = 0 } = {}) => { r.userData.bezKolizji = true; postaw(r, x, y, z);
  r.userData.ruch = g => { let X = x + .012 * Math.sin(.55 * g + f); if (wejdzie !== null) { const u = g - wejdzie + .1; X += 1.5 * Math.exp(-.5 * (u + Math.sqrt(u * u + .5)) / .85); } if (odplywa !== null) { const u = Math.max(0, g - odplywa); X -= .75 * (Math.sqrt(u * u + .16) - .4); }
    return { x: X, y: y + .008 * Math.sin(.9 * g + 2 * f), z, patrzNa: [X - 20, z] }; }; return r; };
const PM = [-20, 11.4], PMY = .65;
// ryba, która nie staje: równy tor w lewo po łagodnej fali
const PLYNIE = (r, x0, y, z, t0, v, f = 0) => { r.userData.bezKolizji = true; postaw(r, x0, y, z); r.userData.ruch = g => { const X = x0 - v * (g - t0), Y = y + .03 * Math.sin(.8 * g + f); return { x: X, y: Y, z: z + .05 * Math.sin(.5 * g + f), patrzNa: [X - 20, z] }; }; return r; };


function POMOST(n) {
  nowaScena({ ...LATO, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[n - 1];
  KL = [[g0, [px - .5, .07, pz - 6.4], [px + .1, .12, pz]], [g0 + 15, [px - .2, .06, pz - 6.1], [px + .1, .1, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
  const st = { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .15, kierWedki: [-.1, .5, 1], chwytWedki: [-.035, .59, .14] };
  postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + .1, PMY, pz + .45); PLYNIE(WG(.045), px + .55, -.34, pz - 4, g0, .06);
}

// nadajnik satelitarny na grzbiecie węgorza: pływak z antenką na krótkiej lince (rybę widać w całości)
const NADAJNIK = (r, fx = -.3) => { const G = new THREE.Group(), kol = (k, e = k) => { const m = new THREE.MeshLambertMaterial({ color: k, emissive: e, emissiveIntensity: .45 }); return m; };
  const kap = new THREE.Mesh(new THREE.CapsuleGeometry(.012, .034, 6, 14), kol('#ffb52e')), obr = new THREE.Mesh(new THREE.CapsuleGeometry(.0142, .034, 6, 14), new THREE.MeshBasicMaterial({ color: '#241726', side: THREE.BackSide })), ant = new THREE.Mesh(new THREE.CylinderGeometry(.0014, .0014, .06, 6), new THREE.MeshBasicMaterial({ color: '#241726' })), lin = new THREE.Mesh(new THREE.CylinderGeometry(.0012, .0012, 1, 6), ant.material);
  kap.rotation.z = obr.rotation.z = Math.PI / 2; ant.position.set(.055, .012, 0); ant.rotation.z = -1.1; G.add(kap, obr, ant); G.traverse(o => o.layers.set(POSTACIE)); lin.layers.set(POSTACIE); scene.add(G, lin);
  const p0 = naRybie(r, fx, .024), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  anim.push(g => { r.updateMatrixWorld(true); p0.getWorldPosition(a); G.position.set(a.x + .055, a.y + .034 + .003 * Math.sin(2.1 * g), a.z); G.rotation.z = .12 * Math.sin(1.7 * g); b.set(G.position.x - .027, G.position.y - .003, a.z); d.subVectors(b, a); lin.position.addVectors(a, b).multiplyScalar(.5); lin.scale.y = d.length(); lin.quaternion.setFromUnitVectors(up, d.normalize()); }); return r; };
// larwa węgorza (leptocefal): płaski, przejrzysty listek z maleńką głową; tekstura: segmenty mięśni w kształcie V
const LARWA = (dl, f = 0) => { const N = 40, w = u => .15 * Math.sqrt(Math.min(1, u / .07)) * Math.pow(Math.sin(Math.PI * Math.min(1, u * .93 + .03)), .75) * (u > .9 ? 1 - .55 * (u - .9) / .1 : 1), po = [], uv = [], ix = [];
  for (let i = 0; i <= N; i++) { const u = i / N; po.push((u - .5) * dl, w(u) * dl, 0, (u - .5) * dl, -w(u) * dl, 0); uv.push(u, 1, u, 0); if (i) { const k = 2 * i; ix.push(k - 2, k - 1, k, k, k - 1, k + 1); } }
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const c = cv.getContext('2d'); c.fillStyle = '#dff1ee'; c.fillRect(0, 0, 1024, 256); c.strokeStyle = 'rgba(70,120,130,.5)'; c.lineWidth = 4; for (let i = 2; i < 46; i++) { c.beginPath(); c.moveTo(i * 21 - 16, 0); c.lineTo(i * 21 + 8, 128); c.lineTo(i * 21 - 16, 256); c.stroke(); } c.strokeStyle = '#8fb9ba'; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 128); c.lineTo(1010, 128); c.stroke();
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(po, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(ix); ge.computeVertexNormals();
  const G = new THREE.Group(), m = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide, transparent: true, opacity: .8 })), kr = new THREE.BufferGeometry(), L = [];
  const P = []; for (let i = 0; i <= N; i++) P.push([i / N, 1]); for (let i = N; i >= 0; i--) P.push([i / N, -1]); const nP = P.length, gp = new Float32Array(nP * 6), gi = []; for (let i = 0; i < nP; i++) { const a = 2 * i, b = 2 * ((i + 1) % nP); gi.push(a, a + 1, b, b, a + 1, b + 1); } kr.setAttribute('position', new THREE.BufferAttribute(gp, 3)); kr.setIndex(gi);
  const kon = new THREE.Mesh(kr, new THREE.MeshBasicMaterial({ color: '#2a3a48', side: THREE.DoubleSide })); const oko = new THREE.Mesh(new THREE.SphereGeometry(dl * .016, 14, 10), new THREE.MeshBasicMaterial({ color: '#16121c' })); G.add(m, kon, oko); G.traverse(o => { o.layers.set(POSTACIE); o.frustumCulled = false; }); void L;
  const z = (u, g) => dl * (.02 + .07 * (1 - u)) * Math.sin(5.2 * g - 6.5 * (1 - u) + f), tu = dl * .008;
  anim.push(g => { const a = ge.attributes.position; for (let i = 0; i <= N; i++) { const q = z(i / N, g); a.setZ(2 * i, q); a.setZ(2 * i + 1, q); } a.needsUpdate = true; P.forEach(([u, s], i) => { const x = (u - .5) * dl, y = s * w(u) * dl, q = z(u, g); gp.set([x, y, q, x, y + s * tu, q], 6 * i); }); kr.attributes.position.needsUpdate = true; oko.position.set(.468 * dl, .006 * dl, z(.97, g)); }); scene.add(G); return G; };
function JEZIORO(n) {
  const M = n === 10 || n === 11 || n === 12 ? 1 : 0; nowaScena({ ...(M ? KWIECIEN : ZMIERZCH), seed: M ? 9 : 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = M ? -19.9 : -23.0, z = M ? -2.0 : -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]], g0 = S0[n - 1], g1 = S0[n];
  KL = [K(g0, -.06, b + .85, 2.15, 0, b + .36), K(g1, .06, b + .85, 2.05, 0, b + .36)]; if (M) bezRoslin(x - .75, x + .9, z - .25, z + 2.4);
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .2); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const od = q => T(n, q), L = (r, dx, y, dz, o = {}) => STOI(r, x + dx, b + y, z + dz, o);
  if (n === 1) PLYNIE(WG(.05), x + .42, b + .5, z + .12, g0, .07);
  if (n === 2) { L(WG(.05), .02, .5, .1, { wejdzie: g0 - 1, odplywa: od(6.6) }); L(ploc(.1), .2, .74, -.3, { wejdzie: g0 - 1, odplywa: od(5.2), f: 2 }); }
  if (n === 10) { PLYNIE(WG(.05), x + .55, b + .66, z + .1, g0, .1); PLYNIE(WG(.042), x + .95, b + .5, z - .1, g0, .11, 2); }
  if (n === 11) { [[-.05, .62, .1, .046], [.12, .5, -.08, .042], [.0, .74, -.25, .04]].forEach(([dx, y, dz, w], i) => L(WG(w), dx, y, dz, { wejdzie: g0 - 1 + .8 * i, f: 1.9 * i })); }
  if (n === 12) { for (let i = 0; i < 9; i++) PLYNIE(WG(.0135), x + .1 + .13 * i, b + .5 + .055 * ((i * 4) % 5), z + .45 - .12 * (i % 3), g0, .1 + .008 * ((i * 5) % 4), 1.7 * i); L(WG(.05), .02, .76, -.35, { wejdzie: g0 - 1, f: 1 }); }
  if (n === 14) { L(ryba3d('leszcz', .27), -.02, .46, .1, { wejdzie: g0 - 1.5 }); L(OK(.13), .12, .76, -.2, { wejdzie: od(2.6), f: 2 }); }
}
// otwarty ocean: ryba płynie, kamera płynie razem z nią (drobiny w wodzie zostają z tyłu)
const V = .3;
function OCEAN(n) {
  nowaScena({ ...OCEAN_K, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  scene.traverse(o => { if (o === scene) return; if (o.isMesh && !o.geometry.boundingBox) o.geometry.computeBoundingBox(); if (o.position.y < -2.2 || o.isMesh && o.geometry.boundingBox.min.y < -3 && o.geometry.boundingBox.max.x > 8) o.visible = false; });   // dno i głazy jeziora nie pasują do otwartego oceanu
  { const s = new THREE.Mesh(new THREE.SphereGeometry(9, 48, 24, 0, 2 * Math.PI, Math.PI * .4, Math.PI * .6), new THREE.MeshBasicMaterial({ color: '#3f8fc4', side: THREE.BackSide })); s.position.set(-4.8, -3, -1.4); scene.add(s); }   // toń w oddali zamiast dna: daje rybom pełny obrys
  const g0 = S0[n - 1], g1 = S0[n], x0 = -3.6, z = -1.4, od = q => T(n, q), y0 = n === 5 ? -1.5 : -2.3, gl = g => n === 5 ? -1.9 * sm((g - od(1.9)) / 3.2) : 0, K = g => { const x = x0 - V * (g - g0), y = y0 + gl(g - .06); return [g, [x + .06, y + .95, z + 1.95], [x, y - .2, z]]; };
  KL = []; for (let i = 0; i <= 24; i++) KL.push(K(g0 + (g1 - g0) * i / 24));
  kamera(n); ustawObszar(x0 - V * (g1 - g0) / 2, z); mul(160); if (n !== 5) promienie(5, .18);
  const E = (w, dx, dy, dz, f = 0, zn = 0, k = null) => { const r = WG(w); r.userData.bezKolizji = true; postaw(r, x0 + dx, y0 + dy, z + dz); r.userData.ruch = g => { const X = x0 + dx - V * (g - g0) + .05 * Math.sin(.5 * g + f) - (k ? k(g) : 0), Y = y0 + dy + gl(g) + .025 * Math.sin(.8 * g + f); return { x: X, y: Y, z: z + dz + zn + .04 * Math.sin(.6 * g + f), patrzNa: [X - 20, z + dz + zn] }; }; if (n === 5) anim.push(g => { r.userData.wnetrze.rotation.z = .2 * (gl(g + .3) - gl(g - .3)) / .6; }); return r; };
  if (n === 3) { E(.05, .0, .25, .1); }
  if (n === 4) { E(.052, .0, .06, .1); for (let i = 0; i < 7; i++) { const u = PLYNIE(ryba3d('ukleja', .045), x0 - 2.6 - .13 * (i % 4), y0 - .22 + .05 * (i % 3), z - .5 + .1 * (i % 3), g0, -.0, i); const q0 = x0 - 2.7 - .13 * (i % 4); u.userData.ruch = g => { const X = q0 + .1 * (g - g0) + .02 * Math.sin(g + i); return { x: X, y: y0 - .2 + .05 * (i % 3) + .012 * Math.sin(1.1 * g + i), z: z - .5 + .1 * (i % 3), patrzNa: [X + 20, z - .5 + .1 * (i % 3)] }; }; } }
  if (n === 5) E(.054, .02, .1, .1);
  if (n === 6) { NADAJNIK(E(.054, .02, .02, .1)); }
  if (n === 7) { NADAJNIK(E(.05, .0, .24, .15)); }
  if (n === 8 || n === 9) [[-.02, n === 8 ? .04 : .28, .25, n === 8 ? .5 : .34], [.3, n === 8 ? .2 : .2, -.35, .2], [-.24, n === 8 ? -.22 : .1, -.45, .17]].forEach(([dx, dy, dz, dl], i) => { const l = LARWA(dl, 2 * i), s = n === 9 ? 1 : -1; l.rotation.y = s < 0 ? Math.PI - .18 : -.18; anim.push(g => l.position.set(x0 + dx - V * (g - g0) + .03 * Math.sin(.6 * g + 2 * i), y0 + dy + .025 * Math.sin(.9 * g + i), z + dz)); });
}
// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const TLO = '<rect width="810" height="560" fill="#fff8e6"/>';
// mapa Atlantyku: odwzorowanie równoodległościowe, zarysy lądów uproszczone; 8,1 px = 1° długości, 10 px = 1° szerokości
const MX = l => 8.1 * (l + 80), MY = f => 10 * (63 - f), PK = L => L.map(([l, f], i) => `${i ? 'L' : 'M'}${MX(l).toFixed(0)} ${MY(f).toFixed(0)}`).join('');
const LADY = [[[-81, 64], [-64, 64], [-62, 58], [-56, 53], [-53, 47], [-60, 46], [-66, 44], [-70, 42], [-74, 40], [-76, 35], [-81, 31], [-81, 64]], [[-81, 28], [-80, 26], [-81, 25]], [[-82, 23], [-77, 21.5], [-74, 20], [-78, 20], [-82, 22]], [[-73, 20], [-68.5, 18.5], [-74, 18]], [[-45, 64], [-44, 60], [-40, 64]], [[-10, 52], [-6, 52], [-6, 55], [-8, 55], [-10, 54]], [[-5, 50], [1, 51], [0, 53], [-2, 56], [-2, 58], [-5, 58.5], [-6, 56], [-3, 54], [-5, 52]],
  [[5, 64], [5, 59], [8, 58], [11, 59], [13, 55.4], [16, 56.5], [19, 60], [17, 64]], [[21, 54.6], [14, 54], [10, 54.5], [10, 57.5], [8, 57], [8.5, 54], [4, 52], [-1.5, 49.5], [-4.5, 48.3], [-1, 46], [-1.5, 43.5], [-9, 43], [-9, 37], [-5.5, 36.2], [0, 39], [3, 42], [8, 44], [12, 42], [16, 38], [21, 40]], [[-6, 35.4], [-10, 31], [-17, 21], [-17, 5], [21, 5], [21, 32], [11, 34], [10, 37], [0, 36]]];
const TRASA = [[19, 54.9], [14.5, 55], [12, 56.6], [10.6, 58], [6, 57.4], [2, 60.5], [-5, 61.2], [-12, 56], [-18, 48], [-27, 39.5], [-40, 32], [-55, 27]];
const MAPA = (tr, eks = '') => RAMKA(`<rect width="810" height="430" fill="#a9d3e6"/><ellipse cx="${MX(-60)}" cy="${MY(27)}" rx="98" ry="48" fill="#ffd257" stroke="#241726" stroke-width="4"/>${LADY.map(L => `<path d="${PK(L)}Z" fill="#d9c48e" stroke="#241726" stroke-width="3.5"/>`).join('')}<rect x="130" y="196" width="222" height="96" rx="0" fill="none"/>${Txt(MX(-60), 372 - 60 + 62, 'Morze Sargassowe'.toUpperCase().slice(0, 0), '#241726', 30, 'middle')}${tr}${eks}`, 430);
const ODC = (od, krok, odwr = false, kol = '#c0301a') => { const L = odwr ? [[-55, 27], [-48, 34], [-40, 39], [-30, 43], [-20, 47], [-11, 49]] : TRASA; return L.slice(1).map((q, i) => `<g data-od="${(od + krok * i).toFixed(2)}"><path d="M${MX(L[i][0]).toFixed(0)} ${MY(L[i][1]).toFixed(0)}L${MX(q[0]).toFixed(0)} ${MY(q[1]).toFixed(0)}" stroke="${kol}" stroke-width="9" stroke-dasharray="1 15"/></g>`).join(''); };
const PKT = (l, f, od, txt, dx, dy, a = 'start') => `<g data-od="${od}"><circle cx="${MX(l)}" cy="${MY(f)}" r="11" fill="#c0301a" stroke="#fff" stroke-width="4"/>${txt ? `<text x="${MX(l) + dx}" y="${MY(f) + dy}" text-anchor="${a}" fill="#241726" stroke="#fff8e6" stroke-width="7" paint-order="stroke" style="font-size:36px">${txt}</text>` : ''}</g>`;
const M3 = () => MAPA(ODC(1.4, .33) + PKT(19, 54.9, .3, 'Polska', -14, 46, 'end') + PKT(-60, 27, 4.9, 'Morze Sargassowe', 0, 58, 'middle'));
const M7 = () => MAPA([[-31, 39.4], [-25.5, 37.8]].map(([l, f]) => PKT(l, f, 1.2, '', 0, 0)).join('') + `<g data-od="1.2"><text x="${MX(-23)}" y="${MY(40.5)}" text-anchor="end" fill="#241726" stroke="#fff8e6" stroke-width="7" paint-order="stroke" style="font-size:36px" transform="translate(-60 -8)">start: Azory</text></g>` + `<g data-od="4.2"><path d="M${MX(-34)} ${MY(37)}L${MX(-48)} ${MY(31)}" stroke="#c0301a" stroke-width="9" stroke-dasharray="1 15"/></g>` + `<g data-od="4.8"><text x="${MX(-60)}" y="${MY(27) + 14}" text-anchor="middle" fill="#c0301a" style="font-size:46px">5 z 26</text></g>`);
const M9 = () => MAPA(PKT(-60, 27, .3, '', 0, 0) + ODC(.9, .28, true, '#1c6a9a') + `<g data-od="2.4"><circle cx="${MX(-10.5)}" cy="${MY(49)}" r="11" fill="#1c6a9a" stroke="#fff" stroke-width="4"/></g>`);
// sc. 11: los znakowanych węgorzy z Mazur (streszczenie Bernaś i in. 2026)
const PASEK = (od, y, pr, k, a) => `<g data-od="${od}">${Txt(30, y - 12, a, '#241726', 40)}<rect x="30" y="${y}" width="${Math.round(pr * 12)}" height="50" rx="10" fill="${k}" stroke="#241726" stroke-width="5"/>${Txt(46 + Math.round(pr * 12), y + 42, pr + '%', '#241726', 48)}</g>`;
const T11 = () => RAMKA(`${TLO}${PASEK(.1, 58, 25, '#a9bcc6', 'nie dotarły do zapory')}${PASEK(.3, 174, 47, '#f08a5a', 'zostały w zbiorniku')}${PASEK(2.6, 290, 28, '#8fd08a', 'przeszły przez turbiny')}`, 362);

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const K2 = (...K) => `<div class="kafle2" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const SC = {
  1: () => { JEZIORO(1); return `<div data-od=".05" data-do="1.55">${H('Skąd się biorą', 'węgorze?', .05)}</div><div data-od="1.65">${H('100 lat szukania:', 'zero jajek', 1.65)}</div>${zr('Wright i in. 2022, Scientific Reports')}`; },
  2: () => { JEZIORO(2); return `${H('Węgorz', 'najpierw jezioro', .1)}${K2(['ok', 2.4, 'W jeziorze', '5–25 lat'], ['sred', 5.15, 'Jesienią', 'rusza w drogę'])}${zr('Cresci 2020; Righton i in. 2016')}`; },
  3: () => { OCEAN(3); return `${H('5–10 tysięcy', 'kilometrów', 1.4)}${tab('Trasa węgorza (schemat)', 850, .2, M3())}${zr('Righton i in. 2016, Science Advances')}`; },
  4: () => { OCEAN(4); return `${H('Po drodze', 'nic nie je', 1.0)}${K2(['sred', 3.2, 'Paliwo', 'zapas tłuszczu'])}${zr('Pelster 2015')}`; },
  5: () => { OCEAN(5); return `${H('Na dzień', 'w ciemność', 1.6)}${K2(['ok', .5, 'Nocą płycej', 'ok. 200 m'], ['sred', 3.4, 'W dzień głębiej', 'do 1000 m'])}${zr('Righton i in. 2016')}`; },
  6: () => { OCEAN(6); return `${H('707 węgorzy', 'z nadajnikami', 1.4)}${K2(['zle', 5.3, 'Płynęły ponad tydzień', 'połowa zjedzona'])}${zr('Righton i in. 2016')}`; },
  7: () => { OCEAN(7); return `${H('Pierwsze', 'dotarły na miejsce', 2.4)}${tab('Dopiero w 2022 roku', 850, .3, M7())}${zr('Wright i in. 2022')}`; },
  8: () => { OCEAN(8); return `${H('Jedyny ślad:', 'larwy', 3.0)}${K2(['sred', 4.0, 'Wygląda', 'jak listek'], ['sred', 5.2, 'Najmłodsze', 'poniżej 1 cm'])}${zr('Wright i in. 2022')}`; },
  9: () => { OCEAN(9); return `${H('Pół roku', 'czy dwa lata?', 4.1)}${tab('Larwy wracają do Europy', 850, .3, M9())}${zr('Bonhommeau i in. 2009')}`; },
  10: () => { JEZIORO(10); return `${H('Węgorze', 'z Mazur', 1.4)}${K2(['zle', 3.8, 'Do granicy Polski', 'dopłynęło 26%'])}${zr('Bernaś i in. 2026, Scientific Reports')}`; },
  11: () => { JEZIORO(11); return `${H('Koniec drogi:', 'zapora', 1.6)}${tab('Co się stało z węgorzami', 940, .1, T11())}${zr('Bernaś i in. 2026')}`; },
  12: () => { JEZIORO(12); return `${H('Młodych', 'coraz mniej', 1.0)}${K2(['zle', 3.4, 'Od lat 80.', 'o 95% mniej'])}${zr('Wright i in. 2022')}`; },
  13: () => { POMOST(13); return `<div class="lista" style="top:984px">${R('ok', 'Węgorz', 'najlepiej wypuścić', .4)}${R('miarka', 'Wymiar 50 cm', 'na wodach PZW najczęściej 60 cm', 2.9)}${R('nie', 'Od 1.12 do 31.03', 'okres ochronny', 6.0)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 8.7)}</div>${zr('Dz.U. 2023 poz. 1373; regulaminy 5 okręgów PZW')}`; },
  14: () => { JEZIORO(14); return `${H('Ile lat ma', 'ta ryba?', .1)}<div class="opis" style="top:560px;max-width:620px" data-od="5.4">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void wskaz; void zylka; void rdestnice; void trzciny; void goscie; void ryba2; void chmura; void podpis;
uruchom({ sceny: SC, liczba: 14, tytul: 'RYBIA NAUKA <b>#27</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
kadry: [[1, 4], [2, 6], [3, 6.5], [4, 4], [5, 5], [6, 6], [7, 6], [8, 6], [9, 6], [10, 5], [11, 5], [12, 5], [13, 10], [14, 4]] });
