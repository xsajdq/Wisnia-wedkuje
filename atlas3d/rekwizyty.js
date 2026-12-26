// Biblioteka rekwizytów 3D (Wiśnia Wędkuje): kamienie, kłody i roślinność wodna do wielokrotnego użytku.
// Styl: cieniowanie toon (jak świat w silnik.js), tusz dorysowuje kompozycja; kolory naturalne, detale w teksturach Canvas.
// Każda funkcja zwraca THREE.Group z podstawą w y = 0 (w scenie stawiamy ją na dnie / tafli), a w userData:
//   kolysz   – lista obiektów, które silnik kołysze (rośliny, łodygi),
//   kolizja  – [{ x, z, r, top }] względem środka grupy: przeszkody dla ryb (silnik dopisuje je do `kamienie`).
// Rośliny (polskie wody):
//   grzybien (lilia wodna, Nymphaea alba) – okrągłe liście z wąskim wcięciem (nie nachodzą na siebie), białe kwiaty, ogonki do dna
//   grazel (grążel żółty, Nuphar lutea)   – sercowate liście, żółty kulisty kwiat nad wodą
//   rdest (rdest ziemnowodny, Persicaria amphibia) – pędy płożące po tafli, naprzemienne lancetowate liście, różowe kłosy
//   rdestnica (rdestnica przeszyta, Potamogeton perfoliatus) – zanurzone łodygi, jajowate falujące liście obejmujące łodygę
//   rogatek (Ceratophyllum)               – gęste okółki cienkich, widlastych liści, ciemnozielony „ogon lisa”
//   palka (pałka wodna, Typha)            – taśmowate liście i brązowe kolby
//   trzcina (Phragmites)                  – łodygi z liśćmi i pierzastymi, fioletowobrązowymi wiechami
import * as THREE from 'three';
import { TEK } from './otoczenie.js';

const grad = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
let R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(97);
export function ustawLosowanie(fn) { R = fn; }                     // silnik podaje swój generator (powtarzalne sceny)
const C = h => new THREE.Color(h);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const szum3 = (x, y, z) => Math.sin(x * 1.7 + y * .9) * Math.cos(z * 1.3 - x * .4) * .5 + Math.sin(x * 3.1 - z * 2.3 + y * 1.9) * .3 + Math.sin(y * 4.7 + z * 3.9) * .2;
const tekstura = (w, h, rys, rep = [1, 1]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); rys(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
function walec(p, q, r0, r1, mat, rad = 6) {   // cylinder od p do q (łodygi, gałęzie)
  const d = q.clone().sub(p), L = d.length(), m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, rad), mat);
  m.position.copy(p).add(q).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m;
}
function lodyga(pts, r, mat) { return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(8, pts.length * 4), r, 5), mat); }

// ======================================================= KAMIENIE ==========================================================
// kamień rzeczny: nieregularna bryła (dwudziestościan z szumem), płaski spód, kolory skały z żyłkami, mech na górze
export function kamien({ r = .5, kolor = '#8b877c', mech = .6, wydl = 1.25, plaski = .65 } = {}) {
  const geo = new THREE.IcosahedronGeometry(r, 2), pos = geo.attributes.position, f = R() * 10;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = 1 + .22 * szum3(x / r * 1.3 + f, y / r * 1.3, z / r * 1.3 - f);
    x *= n * wydl; z *= n; y *= n * plaski; if (y < -r * .15) y = -r * .15 + (y + r * .15) * .25;   // spłaszczony spód (leży na dnie)
    pos.setXYZ(i, x, y + r * .15, z);
  }
  geo.computeVertexNormals();
  // kolory na ściankach (trójkąt = jedna barwa): skała z odcieniami, ciemniejszy spód, mech na wierzchu
  const kol = [], baza = C(kolor), ciemny = C(kolor).multiplyScalar(.62), mchu = C('#5f7d32'), nrm = geo.attributes.normal;
  for (let i = 0; i < pos.count; i += 3) {
    const ny = (nrm.getY(i) + nrm.getY(i + 1) + nrm.getY(i + 2)) / 3, yy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    const c = baza.clone().lerp(ciemny, Math.max(0, .5 - yy / r)).offsetHSL((R() - .5) * .02, (R() - .5) * .05, (R() - .5) * .07);
    if (ny > .55 && R() < mech) c.lerp(mchu, .55 + R() * .3);
    for (let k = 0; k < 3; k++) kol.push(c.r, c.g, c.b);
  }
  // wygląd: gładka bryła (wspólne normalne sąsiednich ścianek), odcień i mech z szumu – miękkie plamy zamiast trójkątnych łat; pętla wyżej zostaje, żeby kolejność losowania R() się nie zmieniła
  const wsp = new Map(), kl = i => [pos.getX(i), pos.getY(i), pos.getZ(i)].map(v => Math.round(v / r * 1e3)).join();
  for (let i = 0; i < pos.count; i++) { const k = kl(i), v = wsp.get(k) || V(0, 0, 0); wsp.set(k, v.add(V(nrm.getX(i), nrm.getY(i), nrm.getZ(i)))); }
  wsp.forEach(v => v.normalize());
  for (let i = 0; i < pos.count; i++) { const n = wsp.get(kl(i)), x = pos.getX(i) / r, y = pos.getY(i) / r, z = pos.getZ(i) / r, c = baza.clone().lerp(ciemny, Math.max(0, Math.min(1, .55 - y))).offsetHSL(0, 0, .05 * szum3(x * 2 + f, y * 2, z * 2)); nrm.setXYZ(i, n.x, n.y, n.z);
    const w = (n.y - .82) * 2.6 + 1.1 * szum3(x * 1.9 - f, y, z * 1.9 + f) + (mech - .6); if (w > 0) c.lerp(mchu, Math.min(.75, w * 1.5)); kol.splice(i * 3, 3, c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(kol, 3));
  const m = new THREE.Mesh(geo, toon('#ffffff', { vertexColors: true, map: TEK.skala() })); m.rotation.y = R() * 6;
  const g = new THREE.Group(); g.add(m);
  g.userData = { kolysz: [], kolizja: [{ x: 0, z: 0, r: r * wydl * 1.05, top: r * plaski * 1.2 + r * .15 }] };
  return g;
}
// grupa kamieni (rumosz): kilka kamieni różnej wielkości ciasno obok siebie
export function rumosz({ n = 6, r = .4, rozrzut = 1.2, kolor } = {}) {
  const g = new THREE.Group(); g.userData = { kolysz: [], kolizja: [] };
  for (let i = 0; i < n; i++) { const k = kamien({ r: r * (.5 + R() * .8), kolor: kolor || ['#8b877c', '#7d786c', '#9a958a', '#6f6a60'][i % 4] }), x = (R() - .5) * rozrzut * 2, z = (R() - .5) * rozrzut;
    k.position.set(x, 0, z); g.add(k); for (const c of k.userData.kolizja) g.userData.kolizja.push({ ...c, x: c.x + x, z: c.z + z }); }
  return g;
}

// ======================================================= KŁODY =============================================================
const tekKora = () => tekstura(256, 512, (g, w, h) => {
  g.fillStyle = '#6b4a32'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) { const x = R() * w; g.strokeStyle = `rgba(30,18,10,${.35 + R() * .35})`; g.lineWidth = 3 + R() * 6; g.beginPath(); g.moveTo(x, 0);
    for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y * .03 + i) * 6, y); g.stroke(); }                                // bruzdy kory
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(150,120,85,${.25 + R() * .25})`; g.fillRect(R() * w, R() * h, 4 + R() * 10, 20 + R() * 40); }
  for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(150,170,120,${.35 + R() * .3})`; g.beginPath(); g.ellipse(R() * w, R() * h, 6 + R() * 14, 4 + R() * 9, R() * 3, 0, 7); g.fill(); }   // porosty
}, [2, 1]);
const tekSloje = () => tekstura(256, 256, (g, w) => {
  g.fillStyle = '#d9b483'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
  for (let r = 10; r < 120; r += 7 + R() * 5) { g.strokeStyle = `rgba(120,80,45,${.35 + R() * .3})`; g.lineWidth = 2; g.beginPath(); g.ellipse(128 + R() * 3, 128, r, r * .97, 0, 0, 7); g.stroke(); }
  g.strokeStyle = 'rgba(80,50,25,.6)'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { const a = R() * 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 110, 128 + Math.sin(a) * 110); g.stroke(); }   // pęknięcia
  g.strokeStyle = '#4a3222'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.stroke();
});
// kłoda: lekko wygięty pień z korą, ścięty koniec ze słojami, złamany koniec, kikuty gałęzi, mech od góry
export function kloda({ dl = 4, r = .3, kikuty = 3, mech = .5 } = {}) {
  const g = new THREE.Group(), geo = new THREE.CylinderGeometry(r * .9, r, dl, 14, 12, true); geo.rotateZ(Math.PI / 2);
  const pos = geo.attributes.position, f = R() * 10;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), u = x / dl; pos.setY(i, pos.getY(i) * (1 + .08 * Math.sin(x * 3 + f)) + .12 * dl * (u * u - .25) * -.6); pos.setZ(i, pos.getZ(i) * (1 + .08 * Math.cos(x * 2.3 + f)) + .1 * Math.sin(u * 3 + f)); }
  geo.computeVertexNormals();
  const kol = [], nrm = geo.attributes.normal, mchu = C('#6d8a3a'), bia = C('#ffffff');
  for (let i = 0; i < pos.count; i++) { const c = bia.clone(); if (nrm.getY(i) > .45 && szum3(pos.getX(i) * 2, 0, pos.getZ(i) * 3) > .1 - mech * .5) c.lerp(mchu, .7); kol.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(kol, 3));
  const pien = new THREE.Mesh(geo, toon('#ffffff', { map: tekKora(), vertexColors: true, side: THREE.DoubleSide })); g.add(pien);
  const czolo = new THREE.Mesh(new THREE.CircleGeometry(r * .9, 18), toon('#ffffff', { map: tekSloje() })); czolo.rotation.y = Math.PI / 2; czolo.position.x = dl / 2 - .01; g.add(czolo);   // ścięty koniec
  const zlam = new THREE.Mesh(new THREE.ConeGeometry(r * .95, r * 1.4, 9, 1, true), toon('#5e4129', { side: THREE.DoubleSide }));       // złamany koniec (drzazgi)
  const zp = zlam.geometry.attributes.position; for (let i = 0; i < zp.count; i++) if (zp.getY(i) > 0) zp.setXYZ(i, zp.getX(i) + (R() - .5) * r * .5, zp.getY(i) * (.4 + R() * .8), zp.getZ(i) + (R() - .5) * r * .5);
  zlam.geometry.computeVertexNormals(); zlam.rotation.z = Math.PI / 2; zlam.position.x = -dl / 2 - r * .5; g.add(zlam);
  const kora = toon('#5a3d2a');
  for (let i = 0; i < kikuty; i++) { const x = -dl / 2 + dl * (.2 + .6 * R()), a = R() * Math.PI * .9 + .1, p = V(x, Math.sin(a) * r * .8, Math.cos(a) * r * .8), q = p.clone().add(V((R() - .5) * .4, Math.sin(a) * (.5 + R() * .8), Math.cos(a) * (.5 + R() * .8)));
    g.add(walec(p, q, r * .28, r * .12, kora, 7)); }
  g.position.y = r * .85;
  const h = new THREE.Group(); h.add(g); h.userData = { kolysz: [], kolizja: Array.from({ length: Math.ceil(dl) + 1 }, (_, i) => ({ x: -dl / 2 + i * dl / Math.ceil(dl), z: 0, r: r * 1.6, top: r * 2.1 })) };
  return h;
}

// ======================================================= ROŚLINY ===========================================================
const tekLisc = (kol, zylki = 'radialne', plamy = 0) => tekstura(256, 256, (g, w) => {
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, C(kol).offsetHSL(0, 0, .08).getStyle()); gr.addColorStop(.85, kol); gr.addColorStop(1, C(kol).offsetHSL(0, 0, -.12).getStyle());
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
  g.strokeStyle = 'rgba(20,50,10,.35)'; g.lineWidth = 2.2;
  if (zylki === 'radialne') for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; g.beginPath(); g.moveTo(128, 128); g.quadraticCurveTo(128 + Math.cos(a + .15) * 60, 128 + Math.sin(a + .15) * 60, 128 + Math.cos(a) * 126, 128 + Math.sin(a) * 126); g.stroke(); }
  else { g.lineWidth = 3.5; g.beginPath(); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke(); g.lineWidth = 1.8; for (let x = 20; x < 240; x += 22) { g.beginPath(); g.moveTo(x, 128); g.quadraticCurveTo(x + 14, 90, x + 30, 60); g.moveTo(x, 128); g.quadraticCurveTo(x + 14, 166, x + 30, 196); g.stroke(); } }
  for (let i = 0; i < plamy; i++) { g.fillStyle = `rgba(120,60,40,${.15 + R() * .2})`; g.beginPath(); g.arc(R() * w, R() * w, 4 + R() * 10, 0, 7); g.fill(); }
});
// liść pływający: okrąg z wycięciem (grzybień, grążel) z lekko podwiniętym brzegiem
function liscPlywajacy(r, mat, { serce = false } = {}) {
  const geo = new THREE.CircleGeometry(r, 28, .18, Math.PI * 2 - .36); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z) / r; if (serce) p.setX(i, x * 1.15); p.setY(i, .045 * r * d ** 4 + .01 * Math.sin(x * 9)); }
  geo.computeVertexNormals(); return new THREE.Mesh(geo, mat);
}
// łodyga od liścia na tafli do dna, falująca (widoczna pod wodą w ujęciu pół na pół)
function lodygaDoDna(x, z, glebia, mat, r = .008) {   // ogonek w wodzie: cienki, bez tuszu (warstwa 3), z delikatnym łukiem
  const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(V(x + Math.sin(u * 3 + x * 3) * .22 * (1 - u) * u * 2, -glebia * (1 - u) - .01, z + Math.cos(u * 2.5 + z * 3) * .16 * (1 - u) * u * 2)); }
  const m = lodyga(pts, Math.min(r, .008), mat); m.layers.set(3); return m;
}
// ---- pomocnicze dla roślin pływających ----
// rozmieszczenie bez nakładania (próbkowanie z odrzuceniem): każdy element ma promień, odstęp = suma promieni × zapas
function bezNakladania(n, rozrzut, promien, zapas = 1.06, istniejace = []) {
  const wyn = [...istniejace]; let proby = 0;
  while (wyn.length < istniejace.length + n && proby++ < n * 400) {
    const r = promien(), a = R() * Math.PI * 2, d = Math.sqrt(R()), x = Math.cos(a) * d * rozrzut, z = Math.sin(a) * d * rozrzut * .75;
    if (wyn.every(q => Math.hypot(q.x - x, q.z - z) >= (q.r + r) * zapas)) wyn.push({ x, z, r });
  }
  return wyn.slice(istniejace.length);
}
// kształt liścia z wcięciem (zatoką) do ogonka: koło (grzybień) albo owal-serce (grążel); lekko falisty brzeg
function ksztaltLiscia(r, { wydl = 1, zatoka = .14, fal = .012 } = {}) {
  // obrys: środek (nasada ogonka) → brzeg dookoła → z powrotem do środka; bez zdublowanego punktu startu (poprawna triangulacja)
  const sh = new THREE.Shape(), n = 120; sh.moveTo(r * .04, 0);
  for (let i = 0; i <= n; i++) { const a = zatoka + (Math.PI * 2 - 2 * zatoka) * i / n, rr = r * (1 + fal * Math.sin(a * 9 + r * 7));
    sh.lineTo(Math.cos(a) * rr * wydl, Math.sin(a) * rr); }
  sh.closePath(); return sh;
}
function geoLisciaPlywajacego(r, opcje = {}) {
  const geo = new THREE.ShapeGeometry(ksztaltLiscia(r, opcje), 4), p = geo.attributes.position, uv = geo.attributes.uv, w = r * (opcje.wydl || 1);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), d = Math.hypot(x / w, y / r); uv.setXY(i, .5 + x / (2 * w), .5 + y / (2 * r)); p.setZ(i, .025 * r * Math.max(0, d - .82) * 6); }   // brzeg lekko podwinięty do GÓRY (cała blaszka nad taflą – liść leży na wodzie, nie jest zalany)
  geo.rotateX(-Math.PI / 2); geo.computeVertexNormals(); return geo;
}
const tekLiscGrzybienia = () => tekstura(512, 512, (g, w) => {
  const c = 256, gr = g.createRadialGradient(c, c, 20, c, c, 256); gr.addColorStop(0, '#4f8f3a'); gr.addColorStop(.75, '#3d7a2c'); gr.addColorStop(.95, '#2f6322'); gr.addColorStop(1, '#6b4a2a');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
  g.strokeStyle = 'rgba(25,60,15,.45)'; g.lineWidth = 3;                                       // nerwy promieniste, rozwidlone przy brzegu
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; g.beginPath(); g.moveTo(c, c); const x1 = c + Math.cos(a) * 170, y1 = c + Math.sin(a) * 170; g.lineTo(x1, y1);
    for (const s of [-.12, .12]) { g.moveTo(x1, y1); g.lineTo(c + Math.cos(a + s) * 245, c + Math.sin(a + s) * 245); } g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(c - 70, c - 80, 110, 50, -.6, 0, 7); g.fill();   // połysk woskowej blaszki
  for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(110,70,30,${.2 + R() * .2})`; g.beginPath(); g.arc(c + (R() - .5) * 380, c + (R() - .5) * 380, 4 + R() * 9, 0, 7); g.fill(); }   // drobne przebarwienia
}, [1, 1]);
// płatek: zaostrzony owal, podstawa w (0,0), oś wzdłuż +y
function geoPlatka(dl, szer) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(szer, dl * .25, szer * .9, dl * .7, 0, dl); sh.bezierCurveTo(-szer * .9, dl * .7, -szer, dl * .25, 0, 0); const g = new THREE.ShapeGeometry(sh, 8); g.computeVertexNormals(); return g; }
// kwiat grzybienia: 4 działki (zielone od spodu), 3 okółki białych zaostrzonych płatków coraz bardziej wzniesionych, żółte pręciki
function kwiatGrzybienia(sk = 1) {
  const kw = new THREE.Group(), bialy = toon('#fbfbf4', { side: THREE.DoubleSide }), kremowy = toon('#f3eedd', { side: THREE.DoubleSide }), dzialka = toon('#5e8a3a', { side: THREE.DoubleSide });
  const okolki = [[4, .15, .055, .25, dzialka], [8, .15, .05, .45, bialy], [8, .13, .045, .75, bialy], [7, .1, .035, 1.05, kremowy]];
  okolki.forEach(([n, dl, sz, wznies, mat], w) => { const geo = geoPlatka(dl * sk, sz * sk);
    for (let i = 0; i < n; i++) { const a = (i + w * .5) / n * Math.PI * 2, m = new THREE.Mesh(geo, mat); m.rotation.order = 'YXZ'; m.rotation.set(-(Math.PI / 2 - wznies), -a, 0); m.position.y = .01 + w * .006; kw.add(m); } });
  const zolty = toon('#f2c21a'), ciemnoz = toon('#d99a12');
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, m = new THREE.Mesh(new THREE.CylinderGeometry(.004 * sk, .004 * sk, .035 * sk, 4), i % 2 ? zolty : ciemnoz); m.position.set(Math.cos(a) * .022 * sk, .03 * sk, Math.sin(a) * .022 * sk); m.rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); kw.add(m); }
  const sr = new THREE.Mesh(new THREE.CylinderGeometry(.018 * sk, .02 * sk, .02 * sk, 12), zolty); sr.position.y = .02 * sk; kw.add(sr);
  return kw;
}
// grzybień biały (Nymphaea alba): okrągłe liście z wąskim wcięciem do ogonka (nie nachodzą na siebie), białe kwiaty na tafli, długie ogonki do dna
export function grzybien({ n = 8, rozrzut = 1.6, glebia = 1.5, kwiaty = 2 } = {}) {
  const g = new THREE.Group(), lisc = toon('#ffffff', { map: tekLiscGrzybienia(), side: THREE.DoubleSide }), spod = new THREE.MeshBasicMaterial({ map: lisc.map, color: '#c98f72', side: THREE.BackSide }), ogonek = toon('#6b6a3a');
  const liscie = bezNakladania(n, rozrzut, () => .26 + R() * .2, 1.04);
  for (const { x, z, r } of liscie) { const rot = R() * 6;
    const l = new THREE.Mesh(geoLisciaPlywajacego(r), lisc); l.position.set(x, .02, z); l.rotation.y = rot; g.add(l);
    const sp = new THREE.Mesh(geoLisciaPlywajacego(r * .995), spod); sp.position.set(x, -.018, z); sp.rotation.y = rot; g.add(sp);   // spód tuż pod taflą: czerwonawy, prześwieca od słońca i ma widoczne nerwy (nie czarna plama)
    g.add(lodygaDoDna(x, z, glebia, ogonek, .011)); }
  const wolne = bezNakladania(kwiaty, rozrzut * .8, () => .14, 1.02, liscie), kolysz = [];
  for (const { x, z } of wolne) { const kw = kwiatGrzybienia(1.6); kw.position.set(x, 0, z); kw.rotation.y = R() * 6; g.add(kw); g.add(lodygaDoDna(x, z, glebia, ogonek, .011)); }
  g.traverse(o => { if (o.isMesh) o.layers.set(4); });   // roślina na warstwie postaci: bez tuszu świata i z maską (tusz brzegu nie rysuje się po roślinie, bez podwójnego obrysu pod wodą)
  g.userData = { kolysz, kolizja: [] }; return g;
}
const tekLiscGrazela = () => tekstura(512, 512, (g, w) => {
  const c = 256, gr = g.createRadialGradient(c, c, 20, c, c, 256); gr.addColorStop(0, '#6aa040'); gr.addColorStop(.8, '#4e8a30'); gr.addColorStop(1, '#3b6d24');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
  g.strokeStyle = 'rgba(30,70,15,.5)'; g.lineWidth = 5; g.beginPath(); g.lineWidth = 7; g.moveTo(c, c); g.lineTo(14, c); g.stroke();      // główny nerw od ogonka do szczytu liścia (wcięcie jest po stronie +x)
  g.lineWidth = 3; for (let i = 0; i < 9; i++) { const x = c - 6 - i * 24; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, c); g.quadraticCurveTo(x - 26, c + s * 95, x - 78, c + s * 225); g.stroke(); } }   // nerwy pierzaste, łukiem ku szczytowi
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = s * (.42 + i * .3); g.beginPath(); g.moveTo(c, c); g.quadraticCurveTo(c + Math.cos(a + s * .25) * 120, c + Math.sin(a + s * .25) * 120, c + Math.cos(a) * 250, c + Math.sin(a) * 250); g.stroke(); }   // klapy przy wcięciu
  g.strokeStyle = 'rgba(190,225,130,.4)'; g.lineWidth = 3; g.beginPath(); g.moveTo(c, c + 6); g.lineTo(14, c + 6); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.ellipse(c + 60, c - 70, 120, 45, -.3, 0, 7); g.fill();
}, [1, 1]);
// grążel żółty (Nuphar lutea): duże owalne liście z głęboką zatoką, kulisty żółty kwiat 10–15 cm nad wodą, falujące liście podwodne przy dnie
export function grazel({ n = 5, rozrzut = 1.4, glebia = 1.6, kwiaty = 2 } = {}) {
  const g = new THREE.Group(), lisc = toon('#ffffff', { map: tekLiscGrazela(), side: THREE.DoubleSide }), ogonek = toon('#7a8a3a'), zolty = toon('#f4c418'), zolty2 = toon('#e0a810'), kolysz = [];
  const liscie = bezNakladania(n, rozrzut, () => .32 + R() * .14, 1.05, []).map(q => ({ ...q, r: q.r }));
  const spodG = new THREE.MeshBasicMaterial({ map: lisc.map, color: '#a9b768', side: THREE.BackSide });   // spód prześwieca od słońca: widać nerwy, nie czarną plamę   // spód widoczny tylko spod wody – z góry nie robi drugiej warstwy liścia
  for (const { x, z, r } of liscie) { const rot = R() * 6, geo = geoLisciaPlywajacego(r / 1.25, { wydl: 1.25, zatoka: .2 }), l = new THREE.Mesh(geo, lisc); l.position.set(x, .02, z); l.rotation.y = rot; g.add(l);
    const sp = new THREE.Mesh(geo, spodG); sp.position.set(x, -.018, z); sp.rotation.y = rot; sp.scale.setScalar(.995); g.add(sp); g.add(lodygaDoDna(x, z, glebia, ogonek, .013)); }
  const podwodny = toon('#7fb04a', { side: THREE.DoubleSide, transparent: true, opacity: .85 });   // „sałata” liści podwodnych
  for (let i = 0; i < 5; i++) { const geo = geoLisciaPlywajacego(.22, { wydl: 1.3, zatoka: .25, fal: .08 }), m = new THREE.Mesh(geo, podwodny), a = i / 5 * Math.PI * 2;
    m.position.set(Math.cos(a) * .12, -glebia + .18, Math.sin(a) * .12); m.rotation.set(-1 + R() * .5, a, R() - .5); g.add(m); }
  for (const { x, z } of bezNakladania(kwiaty, rozrzut * .8, () => .1, 1.02, liscie)) {
    const kw = new THREE.Group(); kw.add(walec(V(0, 0, 0), V(.02, .2, 0), .014, .012, ogonek));
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, pl = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 10, 0, Math.PI * 2, 0, Math.PI * .6), i % 2 ? zolty : zolty2);
      pl.scale.set(.9, 1.15, .7); pl.position.set(.02 + Math.cos(a) * .035, .2, Math.sin(a) * .035); pl.rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); kw.add(pl); }   // 5 mięsistych działek w kubek
    const sr = new THREE.Mesh(new THREE.CylinderGeometry(.03, .026, .03, 12), toon('#9aa83a')); sr.position.set(.02, .27, 0); kw.add(sr);
    kw.position.set(x, 0, z); g.add(kw); g.add(lodygaDoDna(x, z, glebia, ogonek, .013)); kolysz.push(kw); }
  g.traverse(o => { if (o.isMesh) o.layers.set(4); });   // roślina na warstwie postaci: bez tuszu świata i z maską (tusz brzegu nie rysuje się po roślinie, bez podwójnego obrysu pod wodą)
  g.userData = { kolysz, kolizja: [] }; return g;
}
const tekLiscRdestu = () => tekstura(256, 128, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3d7a2a'); gr.addColorStop(.5, '#5c9c3c'); gr.addColorStop(1, '#3d7a2a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(215,230,180,.6)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();           // jasny nerw środkowy
  g.strokeStyle = 'rgba(30,60,15,.45)'; g.lineWidth = 1.8; for (let x = 14; x < w - 10; x += 13) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, h / 2); g.quadraticCurveTo(x + 16, h / 2 + s * 26, x + 34, h / 2 + s * 54); g.stroke(); }   // gęste nerwy boczne
  g.fillStyle = 'rgba(170,70,60,.22)'; g.fillRect(0, 0, w, 5); g.fillRect(0, h - 5, w, 5);       // czerwonawy brzeg blaszki
  g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.ellipse(w * .45, h * .32, w * .3, 10, 0, 0, 7); g.fill();   // połysk
}, [1, 1]);
// rdest ziemnowodny (Persicaria amphibia), forma wodna: pędy pływające tuż pod / na tafli, liście podłużnie eliptyczne
// (ok. 3,5 × dłuższe niż szersze, nasada zaokrąglona, szczyt tępo zaostrzony) na krótkich ogonkach, skupione na końcach pędów;
// na szczytach gęste, walcowate, różowe kłosy (kilka cm) wzniesione nad wodę
export function rdest({ pedy = 5, rozrzut = 1.5, glebia = 1.2, klosy = 3 } = {}) {
  const g = new THREE.Group(), lisc = toon('#ffffff', { map: tekLiscRdestu(), side: THREE.DoubleSide }), ped = toon('#7a5a3a'), roz = toon('#ee74a4'), roz2 = toon('#d4508a'), ziel = toon('#6a8f3e'), kolysz = [];
  const L0 = .3, W0 = .085, sh = new THREE.Shape(); sh.moveTo(0, 0);
  sh.bezierCurveTo(0, W0 * .55, L0 * .2, W0, L0 * .45, W0); sh.bezierCurveTo(L0 * .75, W0, L0 * .92, W0 * .45, L0, 0);
  sh.bezierCurveTo(L0 * .92, -W0 * .45, L0 * .75, -W0, L0 * .45, -W0); sh.bezierCurveTo(L0 * .2, -W0, 0, -W0 * .55, 0, 0);
  const geoL = new THREE.ShapeGeometry(sh, 12); geoL.rotateX(-Math.PI / 2); const uv = geoL.attributes.uv, pp = geoL.attributes.position;
  for (let i = 0; i < uv.count; i++) { uv.setXY(i, pp.getX(i) / L0, .5 - pp.getZ(i) / (2 * W0)); pp.setY(i, .01 * Math.sin(pp.getX(i) / L0 * Math.PI)); }   // lekko wypukła blaszka
  geoL.computeVertexNormals();
  const zajete = [];
  const polozLisc = (x, z, kat, sk, wys) => { const cx = x + Math.cos(kat) * L0 * sk * .55, cz = z - Math.sin(kat) * L0 * sk * .55;
    if (zajete.some(o => Math.hypot(o[0] - cx, o[1] - cz) < (o[2] + sk) * L0 * .3)) return; zajete.push([cx, cz, sk]);
    const l = new THREE.Mesh(geoL, lisc); l.position.set(x, wys, z); l.rotation.y = kat; l.scale.setScalar(sk); g.add(l); };
  for (let k = 0; k < pedy; k++) {
    const a0 = k / pedy * Math.PI * 2 + R() * .7, L = rozrzut * (.55 + R() * .45), pts = [];
    for (let j = 0; j <= 10; j++) { const u = j / 10, a = a0 + .45 * Math.sin(u * 2.2 + k); pts.push(V(Math.cos(a) * L * u, .006, Math.sin(a) * L * u * .75)); }
    const krz = new THREE.CatmullRomCurve3(pts), pd = new THREE.Mesh(new THREE.TubeGeometry(krz, 24, .006, 4), ped); pd.layers.set(3); g.add(pd);
    for (let j = 2; j <= 12; j++) { const u = j / 12, q = krz.getPoint(u), d = krz.getTangent(u), kat = Math.atan2(-d.z, d.x) + (j % 2 ? 1 : -1) * (.55 + .25 * R()), sk = .7 + .35 * u;   // im bliżej końca, tym gęściej i większe
      polozLisc(q.x, q.z, kat, sk, .014 + j * .0003); if (u > .6) polozLisc(q.x, q.z, kat + (j % 2 ? -1.7 : 1.7), sk * .9, .015 + j * .0003); }
    if (k < klosy) { const q = pts[10], kl = new THREE.Group(); kl.add(walec(V(0, 0, 0), V(0, .14, 0), .009, .008, ziel));
      for (let j = 0; j < 34; j++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.017, 7, 5), j % 3 ? roz : roz2), a = j * 2.4, y = .14 + j * .0042; b.position.set(Math.cos(a) * .022 * (1 - j / 60), y, Math.sin(a) * .022 * (1 - j / 60)); kl.add(b); }   // gęsty walcowaty kłos
      kl.position.copy(q); g.add(kl); kolysz.push(kl); }
  }
  g.add(lodygaDoDna(0, 0, glebia, ped, .008));
  g.traverse(o => { if (o.isMesh) o.layers.set(4); });   // roślina na warstwie postaci: bez tuszu świata i z maską (tusz brzegu nie rysuje się po roślinie, bez podwójnego obrysu pod wodą)
  g.userData = { kolysz, kolizja: [] }; return g;
}
// rdestnica przeszyta (Potamogeton perfoliatus): zanurzone łodygi od dna, jajowate falujące liście obejmujące łodygę (naprzemiennie)
let _tekZima = null;
function tekLiscZima() { if (_tekZima) return _tekZima;
  const c = document.createElement('canvas'); c.width = 256; c.height = 160; const g = c.getContext('2d');
  g.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, sz = Math.sin(Math.PI * Math.min(1, u * .95 + .05)) ** .7 * (1 - .12 * Math.abs(Math.sin(u * 37))); g.lineTo(u * 256, 80 - sz * 74); }
  for (let i = 40; i >= 0; i--) { const u = i / 40, sz = Math.sin(Math.PI * Math.min(1, u * .95 + .05)) ** .7 * (1 - .12 * Math.abs(Math.sin(u * 29 + 1))); g.lineTo(u * 256, 80 + sz * 74); }
  g.closePath(); const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#5e5430'); gr.addColorStop(.5, '#8a7a4a'); gr.addColorStop(1, '#a08e5a'); g.fillStyle = gr; g.fill();
  g.save(); g.clip();
  g.strokeStyle = 'rgba(200,185,130,.55)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(4, 80); g.lineTo(252, 80); g.stroke();   // nerw główny
  g.lineWidth = 1.2; for (let i = 1; i < 9; i++) { const x = i * 28; g.beginPath(); g.moveTo(x - 8, 80); g.quadraticCurveTo(x + 6, 50, x + 22, 14); g.moveTo(x - 8, 80); g.quadraticCurveTo(x + 6, 110, x + 22, 146); g.stroke(); }
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${40 + Math.random() * 30},${32 + Math.random() * 20},${16},${.25 + Math.random() * .3})`; g.beginPath(); g.ellipse(Math.random() * 256, Math.random() * 160, 3 + Math.random() * 12, 2 + Math.random() * 8, Math.random() * 3, 0, 7); g.fill(); }   // plamy rozkładu
  g.fillStyle = 'rgba(90,110,80,.25)'; g.fillRect(0, 0, 256, 160);   // nalot (glony, muł)
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(40 + Math.random() * 200, 30 + Math.random() * 100, 3 + Math.random() * 9, 2 + Math.random() * 6, Math.random() * 3, 0, 7); g.fill(); }   // dziury
  g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return (_tekZima = t); }
const rdestM = l => l.userData.odc || (l.userData.odc = ['#a9bfae', '#d8e4cf', '#ffffff', '#fff6b8'].map(k => { const m = l.clone(); m.userData = {}; m.color.set(k); return m; }));
export function rdestnica({ n = 7, h = 1.6, rozrzut = .5, zima = false } = {}) {   // zima: obumarłe resztki – brunatne łodygi i liście
  const g = new THREE.Group(), zielona = toon(zima ? '#6e5c34' : '#5a9a30'), lisc = zima ? toon('#ffffff', { map: tekLiscZima(), side: THREE.DoubleSide, alphaTest: .4 }) : toon('#ffffff', { map: tekLiscRdestu(), side: THREE.DoubleSide, transparent: true, opacity: .92 }), kolysz = [];
  const geoL = new THREE.PlaneGeometry(.26, .16, 8, 4), p = geoL.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), u = (x + .13) / .26, szer = Math.sin(Math.PI * Math.min(1, u * .95 + .05)) ** .7;   // jajowaty, sercowata nasada obejmuje łodygę
    p.setXYZ(i, x + .13, y * szer, .014 * Math.sin(u * 12) * Math.abs(y) / .08); }                                                                  // falisty brzeg
  geoL.computeVertexNormals();
  for (let i = 0; i < n; i++) { const pl = new THREE.Group(), x = (R() - .5) * rozrzut * 2, z = (R() - .5) * rozrzut, hh = h * (.7 + R() * .4), f = R() * 6, pts = [];
    const pk = zima ? .35 + R() * .5 : 0;   /* zimą łodyga pochylona, wierzchołek opada */
    for (let j = 0; j <= 8; j++) { const u = j / 8; pts.push(V(Math.sin(u * 3 + f) * .1 * u + pk * u * u * hh * .7, u * hh * (1 - pk * .45 * u), Math.cos(u * 2.5 + f) * .07 * u)); }
    const krz = new THREE.CatmullRomCurve3(pts); pl.add(lodyga(pts, zima ? .007 : .011, zielona));   /* ku górze liście jaśniejsze, na dole ciemne */
    const odc = zima ? [lisc] : rdestM(lisc);
    for (let j = 1; j < (zima ? 9 : 20); j++) { const u = j / (zima ? 9 : 20), q = krz.getPoint(u), l = new THREE.Mesh(geoL, odc[Math.min(odc.length - 1, Math.floor(u * odc.length + (j % 2) * .35))]); l.position.copy(q);
      if (zima) { l.rotation.set((R() - .5) * .6, j * 2.4, -(.7 + R() * .6)); l.scale.set(.45 + .25 * R(), .5 + .3 * R(), 1); }   /* zimą: mniej liści, mniejsze, zwisające w dół */
      else { l.rotation.set((R() - .5) * .4, j * 2.4, (j % 2 ? 1 : -1) * (.35 + R() * .25)); l.scale.setScalar(.75 + .45 * Math.sin(u * 3)); } pl.add(l); }
    pl.position.set(x, 0, z); g.add(pl); kolysz.push(pl); }
  g.traverse(o => { if (o.isMesh) o.layers.set(4); });   // roślina na warstwie postaci: bez tuszu świata i z maską (tusz brzegu nie rysuje się po roślinie, bez podwójnego obrysu pod wodą)
  g.userData = { kolysz, kolizja: [{ x: 0, z: 0, r: rozrzut + .2, top: h * .5 }] }; return g;
}
// rogatek: gęste okółki cienkich widlastych liści na łodydze („lisi ogon”), ciemnozielony
// liść rogatka: cienki, widlasto rozwidlony (1–2 razy), sztywny, lekko wygięty ku górze – jedna geometria na okółek (szybko i gęsto)
let _lisRog = null;
function lisRogatka() { if (_lisRog) return _lisRog;
  const czesci = [], seg = (a, b, r0, r1) => { const d = b.clone().sub(a), L = d.length(), c = new THREE.CylinderGeometry(r1, r0, L, 4, 1); c.translate(0, L / 2, 0);
    c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); c.translate(a.x, a.y, a.z); czesci.push(c.index ? c.toNonIndexed() : c); };
  const A = V(0, 0, 0), B = V(.055, .018, 0), C1 = V(.095, .04, .016), C2 = V(.095, .03, -.018), D1 = V(.125, .06, .03), D2 = V(.122, .05, .006), D3 = V(.12, .045, -.012), D4 = V(.118, .036, -.034);
  seg(A, B, .0022, .0018); seg(B, C1, .0018, .0014); seg(B, C2, .0018, .0014); seg(C1, D1, .0014, .0006); seg(C1, D2, .0014, .0006); seg(C2, D3, .0014, .0006); seg(C2, D4, .0014, .0006);
  const pos = [], nor = []; for (const g of czesci) { pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return (_lisRog = out); }
export function rogatek({ n = 4, h = 1.2, rozrzut = .4, zima = false } = {}) {   // zima: rogatek zimuje zielony, ale ciemniejszy, oliwkowy i przyprószony mułem
  const g = new THREE.Group(), zielona = toon(zima ? '#3f4f24' : '#2f6a26'), kolysz = [], KOL = zima ? ['#3f4f24', '#4f5c2c', '#5a6233'] : ['#2f6a26', '#3f7d2c', '#356f29'];
  const mats = KOL.map(k => toon(k)), czubek = zima ? mats : ['#5f9e38', '#79b545'].map(k => toon(k)), dol = zima ? mats : ['#234f22', '#2a5c25'].map(k => toon(k)), lis = lisRogatka();
  for (let i = 0; i < n; i++) { const pl = new THREE.Group(), hh = h * (.7 + R() * .5), f = R() * 6, pts = [];
    for (let j = 0; j <= 6; j++) { const u = j / 6; pts.push(V(Math.sin(u * 2.5 + f) * .12 * u, u * hh, Math.cos(u * 2 + f) * .08 * u)); }
    const krz = new THREE.CatmullRomCurve3(pts); pl.add(lodyga(pts, .006, zielona));
    // okółki co ok. 2–3 cm, przy wierzchołku gęstsze i krótsze („lisi ogon”); listki rozwidlone, skierowane skośnie w górę
    const NO = Math.round(hh / .03);
    for (let j = 1; j < NO; j++) { const u = Math.pow(j / NO, .85), q = krz.getPoint(u), dl = (.6 + .5 * Math.sin(Math.min(1, u * 1.15) * Math.PI)) * (u > .85 ? .7 : 1), pal = u > .8 ? czubek : u < .28 ? dol : mats, mat = pal[(j + i) % pal.length];
      for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + j * .7, m = new THREE.Mesh(lis, mat); m.position.copy(q); m.scale.setScalar(dl);
        m.rotation.set(0, a, .35 + .35 * u + (R() - .5) * .25); pl.add(m); } }
    pl.position.set((R() - .5) * rozrzut * 2, 0, (R() - .5) * rozrzut); g.add(pl); kolysz.push(pl); }
  g.traverse(o => { if (o.isMesh) o.layers.set(4); });   // roślina na warstwie postaci: bez tuszu świata i z maską (tusz brzegu nie rysuje się po roślinie, bez podwójnego obrysu pod wodą)
  g.userData = { kolysz, kolizja: [{ x: 0, z: 0, r: rozrzut + .2, top: h * .55 }] }; return g;
}
// liść taśmowaty (pałka, trzcina): płaska, lekko skręcona i wygięta wstęga
function wstega(dl, szer, mat, wyg = .3, skret = .8) {
  const geo = new THREE.PlaneGeometry(szer, dl, 1, 10); geo.translate(0, dl / 2, 0); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), u = y / dl, x = p.getX(i) * (1 - u * .85), a = u * skret; p.setXYZ(i, x * Math.cos(a), y, x * Math.sin(a) + wyg * dl * u * u); }
  geo.computeVertexNormals(); return new THREE.Mesh(geo, mat);
}
// pałka wodna: kępa taśmowatych liści i łodygi z brązową kolbą (z cienkim szczytem)
export function palka({ n = 8, h = 2, rozrzut = .5 } = {}) {
  const g = new THREE.Group(), lisc = toon('#7aab43', { map: TEK.zdzblo(), side: THREE.DoubleSide }), lisc2 = toon('#97be56', { map: TEK.zdzblo(), side: THREE.DoubleSide }), zielona = toon('#88a64e', { map: TEK.zdzblo() }), braz = toon('#75492a', { map: TEK.kolba() }), kolysz = [];
  // liście: długie, sztywne, szerokie taśmy – wyprostowane, tylko szczyt lekko przewieszony
  for (let i = 0; i < n * 2; i++) { const w = liscLukowy(h * (.75 + R() * .45), .1, i % 2 ? lisc : lisc2, .04 + R() * .18, .25 + R() * .55, 14); w.position.set((R() - .5) * rozrzut * 2, 0, (R() - .5) * rozrzut); w.rotation.y = R() * 6; g.add(w); kolysz.push(w); }
  for (let k = 0; k < Math.ceil(n / 3); k++) { const kl = new THREE.Group(), hh = h * (.85 + R() * .3); kl.add(walec(V(0, 0, 0), V(0, hh, 0), .02, .014, zielona));
    const kolba = new THREE.Mesh(new THREE.CapsuleGeometry(.055, .3, 4, 10), braz); kolba.position.y = hh - .02; kl.add(kolba); kl.add(walec(V(0, hh + .12, 0), V(0, hh + .3, 0), .006, .003, zielona));
    kl.position.set((R() - .5) * rozrzut * 1.5, 0, (R() - .5) * rozrzut); g.add(kl); kolysz.push(kl); }
  g.traverse(o => { if (o.isMesh) o.layers.set(4); });   // roślina na warstwie postaci: bez tuszu świata i z maską (tusz brzegu nie rysuje się po roślinie, bez podwójnego obrysu pod wodą)
  g.userData = { kolysz, kolizja: [{ x: 0, z: 0, r: rozrzut + .2, top: .6 }] }; return g;
}
// liść trawiasty (trzcina, mozga): blaszka wychodzi z łodygi skośnie w górę i łukiem opada; szeroka u nasady, zwęża się do ostrego szczytu
function liscLukowy(dl, szer, mat, kat0 = .5, luk = 1.4, n = 12) {
  const pts = [], P = V(0, 0, 0); let th = kat0;
  for (let i = 0; i <= n; i++) { pts.push(P.clone()); const u = i / n; th = kat0 + luk * u * u; P.x += Math.sin(th) * dl / n; P.y += Math.cos(th) * dl / n; }
  const poz = [], idx = [], uvs = [];
  pts.forEach((q, i) => { const u = i / n, a = kat0 + luk * u * u, w = szer * (i === n ? 0 : Math.min(1, .55 + u * 2) * (1 - u * .92)) / 2, nx = Math.cos(a), ny = -Math.sin(a);
    poz.push(q.x - nx * w * .3, q.y - ny * w * .3, -w, q.x + nx * w * .3, q.y + ny * w * .3, w); uvs.push(0, u * 3, 1, u * 3); if (i) { const b = (i - 1) * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}
// trzcina pospolita (Phragmites australis): sztywne źdźbła (2–3 m), liście szerokie (2–4 cm), długie, łukowato odstające na całej wysokości,
// na szczycie wiecha – gęsta, pierzasta, fioletowobrązowa, przewieszona na jedną stronę (tę samą w całej kępie – wiatr)
export function trzcina({ n = 16, h = 2.6, rozrzut = .8, zima = false } = {}) {   // liście szersze i jaśniejsze – z daleka kępa nie zlewa się w czarne kreski
  // zima: trzcina zaschnięta (słomkowa, liście poskręcane i jaśniejsze, wiechy wypłowiałe, szarobeżowe)
  const g = new THREE.Group(), zielona = toon(zima ? '#cdb47c' : '#a6c45e'), kolanko = toon(zima ? '#9a7f4c' : '#6f8a3a'), lisc = toon(zima ? '#d6ba7e' : '#92c24b', { map: TEK.zdzblo(), side: THREE.DoubleSide }), lisc2 = toon(zima ? '#e8d39c' : '#b0d763', { map: TEK.zdzblo(), side: THREE.DoubleSide }), sucha = toon(zima ? '#bfa36a' : '#cfbd7d', { map: TEK.zdzblo(), side: THREE.DoubleSide }),
    wiecha = toon(zima ? '#9d8a78' : '#7d5a6a'), wiecha2 = toon(zima ? '#bfae9a' : '#a8848a'), wiecha3 = toon(zima ? '#d8cbb6' : '#c4a98a'), kolysz = [], wiatr = R() * 6;
  for (let i = 0; i < n; i++) { const pl = new THREE.Group(), hh = h * (.75 + R() * .4); pl.add(walec(V(0, 0, 0), V(0, hh, 0), .017, .009, zielona));
    for (let j = 0; j < 9; j++) { const u = .12 + j * .085, m = j < 2 ? sucha : j % 2 ? lisc : lisc2, w = liscLukowy(.55 + R() * .25 - u * .15, .11, m, .45 + R() * .35, 1.1 + R() * .7);
      w.position.y = hh * u; w.rotation.y = j * 2.4 + R() * .6; pl.add(w); const rk = .0185 - .008 * u, ko = new THREE.Mesh(new THREE.CylinderGeometry(rk, rk, .022, 6), kolanko); ko.position.y = hh * u; pl.add(ko); }   // kolanko źdźbła przy nasadzie liścia
                              // liście naprzemianległe, dookoła źdźbła
    const os = new THREE.CatmullRomCurve3([V(0, hh, 0), V(.04, hh + .14, 0), V(.13, hh + .24, 0), V(.24, hh + .27, 0)]), wi = new THREE.Group();   // oś wiechy przewieszona
    wi.add(new THREE.Mesh(new THREE.TubeGeometry(os, 8, .006, 4), zielona));
    for (let j = 0; j < 40; j++) { const t = .08 + .92 * j / 39, q = os.getPoint(t), d = os.getTangent(t), b = new THREE.Mesh(new THREE.SphereGeometry(.032, 6, 4), [wiecha, wiecha2, wiecha3][j % 3]);
      const a = j * 2.4; b.scale.set(.45, 2.2 - t * .9, .45); b.position.copy(q).add(V(Math.cos(a) * .02, -.03, Math.sin(a) * .025));
      b.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().add(V(Math.cos(a) * .5, -.9, Math.sin(a) * .5)).normalize().negate()); b.layers.set(3); wi.add(b); }   // bez tuszu – wiecha ma być miękka, puszysta   // kłoski zwisają w dół i na boki
    wi.rotation.y = wiatr - (i * .37 % 1 - .5) * .3; wi.position.set(0, 0, 0); pl.add(wi);
    pl.position.set((R() - .5) * rozrzut * 2, 0, (R() - .5) * rozrzut); pl.rotation.z = (R() - .5) * .1; g.add(pl); kolysz.push(pl); }
  g.traverse(o => { if (o.isMesh) o.layers.set(4); });   // roślina na warstwie postaci: bez tuszu świata i z maską (tusz brzegu nie rysuje się po roślinie, bez podwójnego obrysu pod wodą)
  g.userData = { kolysz, kolizja: [{ x: 0, z: 0, r: rozrzut + .2, top: 1.2 }] }; return g;
}
// ważka (żagnica, np. Aeshna): model 3D – głowa z wielkimi oczami złożonymi, zielony tułów z paskami, nogi, długi odwłok
// w niebiesko-czarne pierścienie, 4 przezroczyste skrzydła z żyłkowaniem i plamką (pterostygmą). Oś ciała: +x = głowa.
// anim(t, { mach }) – skrzydła machają wokół osi ciała (amplituda ±70°), przednia i tylna para w przeciwfazie.
export function wazka({ dl = .3 } = {}) {
  const g = new THREE.Group(), k = dl / .3, oko = toon('#1f9fc4'), oko2 = toon('#7fd7e8'), tul = toon('#3f8a3a'), pas = toon('#d8dc52'), niebieski = toon('#2f86d8'), czarny = toon('#141a22'), noga = toon('#1d1d1d');
  const kula = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r * k, 14, 10), m); o.position.set(x * k, y * k, z * k); o.scale.set(sx, sy, sz); g.add(o); return o; };
  kula(.024, oko, .118, .006, .016, 1, 1.05, 1); kula(.024, oko, .118, .006, -.016, 1, 1.05, 1); kula(.009, oko2, .128, .016, .02); kula(.009, oko2, .128, .016, -.02);   // oczy złożone z blikiem
  kula(.014, toon('#2c6a3a'), .136, -.008, 0, 1.2, .9, 1.1);                                                                             // twarz
  kula(.026, tul, .08, .002, 0, 1.55, 1.1, .85);                                                                                         // tułów: smukły, wydłużony
  for (const z of [-.012, .012]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.004 * k, .004 * k, .05 * k, 6), pas); p.position.set(.08 * k, .01 * k, z * k); p.rotation.z = 1.1; g.add(p); }   // jasne paski na tułowiu
  for (let i = 0; i < 10; i++) { const x = .045 - i * .022, r = (i === 1 ? .0085 : i === 0 ? .011 : .0102 - i * .0003);                // odwłok: 10 wydłużonych segmentów, przewężenie przy nasadzie
    kula(r, i < 2 || i % 3 === 2 ? niebieski : i % 3 === 0 ? niebieski : toon('#3a9ae0'), x, -.003 - i * .0011, 0, 1.75, 1, 1);
    kula(r * 1.04, czarny, x - .0115, -.003 - i * .0011, 0, .32, 1, 1); }                                                                 // cienkie czarne pierścienie na stykach
  for (const z of [-.006, .006]) { const c = new THREE.Mesh(new THREE.ConeGeometry(.004 * k, .02 * k, 5), czarny); c.position.set(-.175 * k, -.016 * k, z * k); c.rotation.z = Math.PI / 2; g.add(c); }   // przydatki odwłoka
  for (let i = 0; i < 3; i++) for (const z of [-1, 1]) { const pts = [new THREE.Vector3((.092 - i * .012) * k, -.02 * k, z * .008 * k), new THREE.Vector3((.104 - i * .01) * k, -.032 * k, z * .016 * k), new THREE.Vector3((.122 - i * .008) * k, -.036 * k, z * .018 * k)];   // nogi podkulone do przodu (w locie)
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 6, .0022 * k, 4), noga)); }   // 3 pary nóg złożone pod tułowiem (koszyk)
  // skrzydło: tekstura z żyłkowaniem i pterostygmą
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d');
  const obrys = () => { c.beginPath(); c.moveTo(4, 26); c.bezierCurveTo(60, 6, 200, 6, 250, 26); c.bezierCurveTo(252, 40, 200, 56, 120, 56); c.bezierCurveTo(60, 56, 20, 46, 4, 36); c.closePath(); };
  obrys(); c.fillStyle = 'rgba(220,238,250,.45)'; c.fill(); c.save(); obrys(); c.clip();
  c.strokeStyle = 'rgba(40,55,70,.55)'; c.lineWidth = 1.4; for (let y = 14; y < 58; y += 6) { c.beginPath(); c.moveTo(4, 31); c.quadraticCurveTo(120, y, 250, y * .7 + 8); c.stroke(); }
  c.lineWidth = 1; for (let x = 20; x < 250; x += 9) { c.beginPath(); c.moveTo(x, 6); c.lineTo(x + 4, 58); c.stroke(); }
  c.fillStyle = '#3a2a1a'; c.fillRect(214, 14, 16, 6); c.restore(); obrys(); c.lineWidth = 3; c.strokeStyle = 'rgba(20,26,34,.9)'; c.stroke();
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false });
  const skrzydla = [];
  for (const [x, dlS, faza] of [[.088, .15, 0], [.066, .14, Math.PI * .85]]) for (const str of [-1, 1]) {
    const geo = new THREE.PlaneGeometry(dlS * k, .036 * k); geo.translate(dlS * k / 2, 0, 0); geo.rotateX(-Math.PI / 2); geo.rotateY(str > 0 ? -Math.PI / 2 : Math.PI / 2);   // skrzydło od nasady w bok (oś z)
    const w = new THREE.Mesh(geo, mat); const zaw = new THREE.Group(); zaw.position.set(x * k, .022 * k, 0); zaw.add(w); g.add(zaw); w.layers.set(3); skrzydla.push([zaw, str, faza]); }
  g.userData = { kolysz: [], kolizja: [], anim: (t, { mach = 1 } = {}) => {
    for (const [zaw, str, faza] of skrzydla) zaw.rotation.x = str * (.15 + .9 * mach * Math.sin(t * 2 * Math.PI * 7 + faza)); } };   // 7 machnięć/s (czytelne w 30 kl./s)
  return g;
}
// mewa (śmieszka / mewa pospolita): biały tułów, szaro-popielate skrzydła z czarnymi końcami, żółty dziób; oś ciała +x = głowa
// anim(t, { mach }) – machanie skrzydłami; skrzydła złożone (mach = 0) przy nurkowaniu
// Mewa (styl kreskówkowy, jak ryby: kolor + rysowany obrys): gładki tułów z głową w jednej bryle (bez szwów, które kompozycja rysowała jako kreski),
// szary płaszcz na grzbiecie malowany kolorem wierzchołków, żółty zakrzywiony dziób z czerwoną plamką, skrzydła z dwóch członów (ramię + dłoń)
// i ogon z namalowanym wzorem i ciemnym obrysem (poza krawędzią przy tułowiu). Ruch: machanie, szybowanie, nurkowanie.
function mewaTekstura(rodzaj, uvObrys) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), W = 256;
  // u = rozpiętość (0 = nasada → 1 = koniec), v = cięciwa (0 = krawędź spływu → 1 = krawędź natarcia); canvas: y odwrócone
  if (rodzaj === 'ogon') { x.fillStyle = '#f6f8fa'; x.fillRect(0, 0, W, W); }
  else {
    const g = x.createLinearGradient(0, W, 0, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(.16, '#ffffff'); g.addColorStop(.21, '#b4c0cc'); g.addColorStop(.8, '#bcc7d2'); g.addColorStop(1, '#cfd8e0');
    x.fillStyle = g; x.fillRect(0, 0, W, W);
    if (rodzaj === 'dlon') {
      x.fillStyle = '#1b1f26'; x.beginPath(); x.moveTo(W * .5, W); x.quadraticCurveTo(W * .58, W * .5, W * .62, 0); x.lineTo(W, 0); x.lineTo(W, W); x.closePath(); x.fill();
      x.fillStyle = '#ffffff'; for (const [u, v, r] of [[.78, .55, .07], [.9, .42, .05]]) { x.beginPath(); x.ellipse(u * W, (1 - v) * W, r * W * 1.3, r * W, 0, 0, 7); x.fill(); }
      x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 3; for (let u = .55; u < .98; u += .07) { x.beginPath(); x.moveTo(u * W, W); x.lineTo((u + .05) * W, W * .35); x.stroke(); }   // lotki
    } else { x.strokeStyle = 'rgba(70,85,100,.22)'; x.lineWidth = 3; for (let u = .1; u < 1; u += .12) { x.beginPath(); x.moveTo(u * W, W); x.lineTo((u + .03) * W, W * .62); x.stroke(); } }
  }
  // obrys: krawędzie kształtu poza nasadą (u ≈ 0 – tam skrzydło łączy się z tułowiem / ramieniem)
  x.strokeStyle = '#241726'; x.lineWidth = 7; x.lineCap = x.lineJoin = 'round';
  for (let i = 0; i < uvObrys.length; i++) { const [u1, v1] = uvObrys[i], [u2, v2] = uvObrys[(i + 1) % uvObrys.length]; if (u1 < .02 && u2 < .02) continue; if (rodzaj === 'ramie' && u1 > .98 && u2 > .98) continue;   // styk ramienia z dłonią – bez kreski w poprzek skrzydła
    x.beginPath(); x.moveTo(u1 * W, (1 - v1) * W); x.lineTo(u2 * W, (1 - v2) * W); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function mewa({ dl = .5 } = {}) {
  const g = new THREE.Group(), k = dl / .5, dziobM = toon('#f4c430'), czerw = toon('#e0402a'), oko = toon('#111111'), blik = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const kula = (r, m, x, y, z, sx = 1, sy = 1, sz = 1, rodzic = g) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r * k, 24, 16), m); o.position.set(x * k, y * k, z * k); o.scale.set(sx, sy, sz); rodzic.add(o); return o; };
  // tułów + szyja + głowa: gładki profil toczony wzdłuż osi X (ogon → dziób), głowa uniesiona łagodnym wygięciem osi
  const prof = new THREE.SplineCurve([[0, -.215], [.03, -.19], [.052, -.13], [.072, -.06], [.08, .0], [.074, .06], [.056, .105], [.046, .13], [.05, .16], [.054, .185], [.046, .215], [.026, .238], [0, .248]].map(([r, y]) => new THREE.Vector2(r, y))).getPoints(60);
  const tg = new THREE.LatheGeometry(prof.map(v => new THREE.Vector2(Math.max(v.x, 0) * k, v.y * k)), 56); tg.rotateZ(-Math.PI / 2);
  const P = tg.attributes.position, kol = [], sm2 = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < P.count; i++) { const X = P.getX(i) / k; P.setY(i, P.getY(i) * .92 + .034 * k * sm2(.07, .17, X)); P.setZ(i, P.getZ(i) * .86); }
  tg.computeVertexNormals(); const N = tg.attributes.normal;
  const bialy = new THREE.Color('#f6f8fa'), szary = new THREE.Color('#b4c0cc');
  for (let i = 0; i < P.count; i++) { const X = P.getX(i) / k, ny = N.getY(i), w = sm2(-.05, .4, ny) * sm2(-.17, -.1, X) * (1 - sm2(.05, .11, X)); const c = bialy.clone().lerp(szary, w); kol.push(c.r, c.g, c.b); }   // płaszcz na grzbiecie
  tg.setAttribute('color', new THREE.Float32BufferAttribute(kol, 3));
  g.add(new THREE.Mesh(tg, toon('#ffffff', { vertexColors: true })));
  const gl = [.185, .034, 0];   // środek głowy (po wygięciu osi)
  for (const s of [-1, 1]) { kula(.011, oko, gl[0] + .012, gl[1] + .008, s * .042, 1, 1.1, .55); kula(.0035, blik, gl[0] + .016, gl[1] + .013, s * .047); }   // oczy z blikiem
  const dz = new THREE.Shape(); dz.moveTo(0, .016); dz.quadraticCurveTo(.05, .02, .085, .006); dz.quadraticCurveTo(.095, -.006, .084, -.014); dz.lineTo(.07, -.006); dz.quadraticCurveTo(.04, -.014, 0, -.016); dz.closePath();
  const dg = new THREE.ExtrudeGeometry(dz, { depth: .02, bevelEnabled: true, bevelSize: .005, bevelThickness: .005, bevelSegments: 4, curveSegments: 16 }); dg.translate(0, 0, -.01); dg.scale(k, k, k);
  const dziob = new THREE.Mesh(dg, dziobM); dziob.position.set(.222 * k, (gl[1] - .012) * k, 0); g.add(dziob);
  kula(.006, czerw, .3, gl[1] - .024, 0, 1.2, 1, 2.6);                                         // czerwona plamka na żuchwie
  // płaskie części z wzorem i obrysem: obrys (X wzdłuż rozpiętości, Y wzdłuż tułowia) → wierzchołki (x = Y, z = ±X), lekko wygięte w łuk (profil skrzydła)
  const plaski = (obrys, dl, rodzaj, str, luk = .012) => { const sh = new THREE.Shape(); sh.moveTo(...obrys[0]); for (let i = 1; i < obrys.length; i++) obrys[i].length === 4 ? sh.quadraticCurveTo(...obrys[i]) : sh.lineTo(...obrys[i]); sh.closePath();
    const pk = sh.getPoints(24); let y0 = 1e9, y1 = -1e9; for (const p of pk) { y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    const gr = (rodzaj === 'ogon' ? .006 : .016), geo = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false, curveSegments: 24, steps: 1 }), Q = geo.attributes.position, UV = geo.attributes.uv;
    // bryła: góra i spód skrzydła rozsunięte o grubość profilu – najgrubsze przy krawędzi natarcia i przy tułowiu, cienkie na końcu i krawędzi spływu
    for (let i = 0; i < Q.count; i++) { const X = Q.getX(i), Y = Q.getY(i), Zd = Q.getZ(i) - .5, v = (Y - y0) / (y1 - y0), u = Math.min(1, Math.abs(X) / dl), prof = Math.sin(Math.PI * Math.min(1, .15 + .85 * v)) * (1 - .75 * u);
      UV.setXY(i, X / dl, v); Q.setXYZ(i, Y * k, (luk * Math.sin(Math.PI * v) + Zd * gr * prof) * k, str * X * k); }
    geo.computeVertexNormals(); return new THREE.Mesh(geo, toon('#ffffff', { map: mewaTekstura(rodzaj, pk.map(p => [p.x / dl, (p.y - y0) / (y1 - y0)])), side: THREE.DoubleSide })); };
  // ogon: wachlarz za tułowiem (X = połowa szerokości, symetrycznie po obu stronach)
  for (const str of [-1, 1]) { const o = plaski([[0, 0], [.05, -.004, .056, -.06], [.03, -.085, 0, -.088]], .06, 'ogon', str, .004); o.position.set(-.17 * k, .008 * k, 0); g.add(o); }
  const RAMIE = [[0, .06], [.2, .055], [.2, -.06], [.1, -.075, 0, -.09]];
  const DLON = [[0, .055], [.16, .04, .27, -.06], [.24, -.07, .18, -.065], [.08, -.06, 0, -.06]];
  const skrzydla = [];
  for (const str of [-1, 1]) { const ram = new THREE.Group(); ram.position.set(.01 * k, .05 * k, str * .042 * k); g.add(ram);
    ram.add(plaski(RAMIE, .2, 'ramie', str));
    const dlon = new THREE.Group(); dlon.position.set(0, 0, str * .198 * k); ram.add(dlon); dlon.add(plaski(DLON, .27, 'dlon', str));
    skrzydla.push({ ram, dlon, str }); }
  g.userData = { kolysz: [], kolizja: [], anim: (t, { mach = 1, szybuj = false, zloz, szyb } = {}) => {
    // pozy skrzydeł mieszane płynnie (bez przeskoków): machanie, szybowanie (płytkie „M”), złożone do nurka; zloz/szyb 0..1 (stare mach/szybuj nadal działają)
    const Z = zloz ?? (mach === 0 ? 1 : 0), S = szyb ?? (szybuj ? 1 : 0), w = t * 2 * Math.PI * 2.6;
    for (const { ram, dlon, str } of skrzydla) {
      const m = [.12 + .62 * Math.sin(w), -.1 + .55 * Math.sin(w - .9), .1 - .08 * Math.sin(w)], s2 = [.14 + .03 * Math.sin(t * 2), -.2, .12], d = [.35, -.2, .9];
      const [a, b, sw] = m.map((v, k) => { const q = v + (s2[k] - v) * S; return q + (d[k] - q) * Z; });
      ram.rotation.set(-str * a, -str * sw, 0); dlon.rotation.set(-str * b, -str * sw * .6, 0); }
  } };
  return g;
}

// ======================================================= ŁÓDŹ ==============================================================
// łódź wędkarska (wiosłowa): kadłub z przekrojów (rufa pawęż, dziób ostry i podniesiony), pas burtowy, wnętrze z desek,
// 3 ławki, listwa burty, dulki i wiosła. Środek układu: linia wody na środku długości; kołysanie przez userData.kolysz.
export function lodz({ dl = 3.6, szer = 1.35, gl = .48, kolor = '#2f6f5a', pas = '#efe6cf', wiosla = true } = {}) {
  const g = new THREE.Group(), kad = new THREE.Group(), NU = 44, NV = 40;
  const W = u => szer / 2 * (.8 + .2 * Math.sin(Math.PI * u * .9)) * (1 - Math.pow(Math.max(0, (u - .5) / .5), 2.2));   // półszerokość (u: 0 rufa → 1 dziób)
  const TOP = u => .2 + .2 * Math.pow(u, 3), DNO = u => TOP(u) - gl * (1 - .55 * Math.pow(u, 2.5));             // burta wznosi się ku dziobowi, dno płytsze na dziobie
  const P = (u, v) => V((u - .5) * dl, TOP(u) - (TOP(u) - DNO(u)) * (1 - Math.pow(Math.abs(v), 2.6)), v * W(u));
  // wiersze siatki poszycia zewnętrznego leżą dokładnie na granicach farby (zdwojone), więc pas i linia wodna mają ostre, równe brzegi
  const vNa = (u, y) => Math.pow(Math.min(1, Math.max(0, 1 - (TOP(u) - y) / ((TOP(u) - DNO(u)) * 1.36))), 1 / 2.6);
  const strefa = j => { const k = Math.abs(j - NV / 2); return k <= 6 ? 0 : k <= 13 ? 1 : 2; };
  const vZew = (u, j) => { const k = Math.abs(j - NV / 2), va = vNa(u, -.212), vb = vNa(u, TOP(u) - .1), v = k <= 6 ? va * k / 6 : k <= 13 ? va + (vb - va) * (k - 7) / 6 : vb + (1 - vb) * (k - 14) / 6; return j < NV / 2 ? -v : v; };
  const powloka = (sk, kolF) => { const poz = [], kol = [], idx = [], uvs = [], GL = sk < 1 ? 1.25 : 1.36;   // głębokość: poszycie zewnętrzne ma prawdziwe zanurzenie (ok. 15 cm), wewnętrzne jest płaskie tuż pod podłogą, nad taflą – podłoga niczego nie przebija i do środka nie wchodzi woda
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { uvs.push(i / NU * (sk < 1 ? 5 : 3), j / NV * (sk < 1 ? 3 : 2)); const u = i / NU, v = sk < 1 ? -1 + 2 * j / NV : vZew(u, j), p = P(u, v); p.z *= sk; p.y = TOP(u) - (TOP(u) - p.y) * GL; if (sk < 1) p.y = Math.max(p.y, -.15); poz.push(p.x, p.y, p.z); const c = kolF(u, v, p, j); kol.push(c.r, c.g, c.b); }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(kol, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); geo.setIndex(idx); geo.computeVertexNormals(); return geo; };
  const cK = C(kolor), cP = C(pas), cD = C('#6a3d31'), cW = C('#b98a55'), cW2 = C('#a37646');
  const zew = new THREE.Mesh(powloka(1, (u, v, p, j) => [cD, cK, cP][strefa(j)]), toon('#ffffff', { map: TEK.poszycie(), vertexColors: true, side: THREE.DoubleSide })); zew.userData.poTafli = 1; kad.add(zew);
  const wew = new THREE.Mesh(powloka(.93, (u, v) => (Math.floor((v + 1) * 4.5) % 2 ? cW : cW2)), toon('#ffffff', { map: TEK.drewno(), vertexColors: true, side: THREE.DoubleSide })); wew.position.y = .005; kad.add(wew);
  // pawęż (rufa): deska z grubością, na zewnątrz malowana, od środka drewno, na górze listwa
  { const pk = []; for (let j = 0; j <= NV; j++) { const p = P(0, -1 + 2 * j / NV); pk.push(new THREE.Vector2(p.z, TOP(0) - (TOP(0) - p.y) * 1.36)); }
    const sh = new THREE.Shape(pk), uvK = geo => { const q = geo.attributes.position, uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, q.getX(k) * 1.4, q.getY(k) * 2.4); return geo; };
    const m = new THREE.Mesh(uvK(new THREE.ExtrudeGeometry(sh, { depth: .035, bevelEnabled: false })), toon(kolor, { map: TEK.poszycie() })); m.userData.poTafli = 1; m.rotation.y = -Math.PI / 2; m.position.x = -dl / 2 + .005; kad.add(m);
    const w = new THREE.Mesh(uvK(new THREE.ShapeGeometry(sh)), toon('#ad7f4c', { map: TEK.drewno(), side: THREE.DoubleSide })); w.rotation.y = -Math.PI / 2; w.position.x = -dl / 2 + .012; w.scale.set(.97, .98, 1); kad.add(w);
    const l = new THREE.Mesh(new THREE.BoxGeometry(.07, .04, 2 * W(0) + .05), toon('#7a5434', { map: TEK.drewno() })); l.position.set(-dl / 2, TOP(0) + .012, 0); kad.add(l); }
  // stewa dziobowa i stępka (jedna gięta belka od czubka dziobu pod dnem do rufy) oraz ucho do cumowania
  { const pts = [V(dl / 2 + .012, TOP(1) + .06, 0)]; for (const u of [1, .985, .95, .88, .75, .55, .3, .02]) { const y = TOP(u) - (TOP(u) - DNO(u)) * 1.36; pts.push(V((u - .5) * dl + (u === 1 ? .012 : 0), y - .008, 0)); }
    const ste = lodyga(pts, .026, toon('#6b4a2e')); ste.userData.poTafli = 1; kad.add(ste);
    const u0 = new THREE.Mesh(new THREE.TorusGeometry(.03, .007, 6, 16), toon('#9aa0a6')); u0.position.set(dl / 2 + .045, TOP(1) - .07, 0); u0.rotation.x = Math.PI / 2; kad.add(u0); }
  // wręgi: gięte żebra na wewnętrznym poszyciu (dno zakrywa podłoga)
  { const zeb = toon('#8c6138', { map: TEK.drewno() }); for (const u of [.1, .27, .38, .59, .68, .86]) for (const sg of [-1, 1]) { const pts = []; for (let i = 0; i <= 9; i++) { const v = sg * (.3 + .69 * i / 9), q = P(u, v); pts.push(V(q.x, Math.max(-.15, TOP(u) - (TOP(u) - q.y) * 1.25) + .008, q.z * .925)); } kad.add(lodyga(pts, .015, zeb)); } }
  // listwa burty (obie burty + dziób)
  const listwa = toon('#6b4a2e');
  for (const sg of [-1, 1]) { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24, p = P(u, sg); p.y += .012; pts.push(p); } kad.add(lodyga(pts, .028, listwa)); }
  // ławki (rufowa, środkowa – wiosłowa, dziobowa)
  // szerokość ławki = szerokość wnętrza kadłuba NA WYSOKOŚCI ławki (burta zwęża się ku dnu) – ławka nie wystaje za burty
  for (const u of [.16, .48, .76]) { const D = (TOP(u) - DNO(u)) * 1.25, w = 2 * W(u) * .93 * Math.pow(Math.max(0, 1 - .14 / D), 1 / 2.6) * .97, l = new THREE.Mesh(new THREE.BoxGeometry(.24, .035, w), toon('#cfa168', { map: TEK.drewno() })); { const uv = l.geometry.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getY(k) * 1.5, uv.getX(k) * .6); }   /* słoje wzdłuż ławki */ l.position.set((u - .5) * dl, TOP(u) - .14, 0); kad.add(l);
    for (const sg of [-1, 1]) { const k = new THREE.Mesh(new THREE.BoxGeometry(.03, .1, .07), toon('#8c6138')); k.position.set((u - .5) * dl, TOP(u) - .2, sg * (w / 2 - .06)); kad.add(k); } }   // wsporniki pod ławką
  // dno: podłoga z pięciu osobnych desek ze szczelinami (ta sama wysokość co dawniej – stoją na niej postacie), pod spodem ciemna płyta
  { const sz = W(.45) * .7, y = DNO(.4) + .13, tony = ['#a27545', '#af8150', '#98703f', '#aa7b49', '#a0733f']; for (let k = 0; k < 5; k++) { const d = new THREE.Mesh(new THREE.BoxGeometry(dl * .55, .02, sz / 5 - .008), toon(tony[k], { map: TEK.drewno() })), uv = d.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 + k * .37, uv.getY(i) * .2 + k * .2); d.position.set(-.04 * dl, y, (k - 2) * sz / 5); d.layers.set(3); kad.add(d); }
    const pod = new THREE.Mesh(new THREE.BoxGeometry(dl * .55 - .01, .02, sz - .01), toon('#4a2f1c')); pod.position.set(-.04 * dl, y - .004, 0); pod.layers.set(3); kad.add(pod); }   // ciemny spód tuż pod deskami: szpary to równe ciemne linie (głębokie szpary tusz rysował jako kreski)
  // dulki: płytka na burcie i widełki, także gdy wiosła są schowane
  for (const sg of [-1, 1]) { const p = P(.5, sg), m = toon('#4a4f55'), d = new THREE.Group(); d.add(new THREE.Mesh(new THREE.BoxGeometry(.1, .012, .05), m)); d.add(walec(V(0, 0, 0), V(0, .05, 0), .009, .009, m));
    const wid = new THREE.Mesh(new THREE.TorusGeometry(.036, .008, 6, 14, Math.PI), m); wid.rotation.z = Math.PI; wid.position.y = .086; d.add(wid); d.position.set(p.x, p.y + .045, p.z); kad.add(d); }
  // wiosła: drzewce w dulkach, skórzana opaska, rękojeść (rączki nie wchodzą w siebie), pióro rozszerzone ku końcowi
  if (wiosla) for (const sg of [-1, 1]) { const p = P(.5, sg), w = new THREE.Group(), drz = toon('#d2a873', { map: TEK.drewno() }); w.add(walec(V(-.4, 0, 0), V(1.25, 0, 0), .024, .02, drz, 10)); w.add(walec(V(-.56, 0, 0), V(-.4, 0, 0), .017, .017, toon('#7a5434'), 10)); w.add(walec(V(-.09, 0, 0), V(.09, 0, 0), .03, .03, toon('#5a3a24'), 10));
    const sh = new THREE.Shape(); sh.moveTo(0, -.02); sh.bezierCurveTo(.12, -.03, .16, -.075, .3, -.078); sh.lineTo(.46, -.07); sh.quadraticCurveTo(.5, 0, .46, .07); sh.lineTo(.3, .078); sh.bezierCurveTo(.16, .075, .12, .03, 0, .02);
    const pio = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .014, bevelEnabled: false }), toon('#dcb682', { map: TEK.drewno() })); pio.rotation.x = Math.PI / 2; pio.position.set(1.22, .007, 0); w.add(pio); const pas2 = new THREE.Mesh(new THREE.BoxGeometry(.05, .02, .158), toon(kolor)); pas2.position.set(1.56, 0, 0); w.add(pas2);
    w.position.set(p.x, p.y + .135, p.z); w.rotation.order = 'YZX'; w.rotation.y = -sg * (Math.PI / 2 - .25); w.rotation.z = -.3; kad.add(w); }
  // jasna linia wody przy burcie (łódka stoi w scenach na y = .2, więc tafla = −.2 w jej układzie)
  { const pk = [[], []]; for (let i = 0; i <= 60; i++) { const u = i / 60, v = vNa(u, -.2); if (v <= .02) break; for (const k of [0, 1]) pk[k].push(V((u - .5) * dl, -.2 + .006 * Math.sin(i * 1.3), (k ? 1 : -1) * (v * W(u) + .012))); }
    if (pk[0].length > 6) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...pk[0], ...pk[1].reverse()]), 140, .0065, 5), new THREE.MeshBasicMaterial({ color: '#e6f6f8', transparent: true, opacity: .75, depthWrite: false })); m.renderOrder = 3.6; m.layers.set(3); kad.add(m); } }
  // kadłub rysowany PO półprzezroczystej tafli (jak beton przepławki): zanurzona część jest lita i ciemna, a nie blada jak szkło
  for (const m of kad.children) if (m.userData.poTafli) { m.material.transparent = true; m.renderOrder = 3.5; }
  g.add(kad); g.userData = { kolysz: [kad], kolizja: [], kadlub: kad, dl, szer };
  return g;
}

// ---------- CZERPAK DO LODU (łyżka do śryżu) i KUCHENNY CEDZAK ----------
// Czerpak: płytka, perforowana miska ze stali nierdzewnej Ø ok. 11 cm (otwory ok. 6 mm), drut-obręcz, pręt ok. 25 cm i plastikowa rączka ok. 12 cm.
// Cedzak kuchenny (zamiennik): półkulista siatka Ø ok. 14 cm w obręczy, płaska stalowa rączka z zaczepem po drugiej stronie.
// Grupa: środek miski w (0, 0, 0), otwór miski do góry, rączka wzdłuż +x (lekko w górę). userData.uchwyt – punkt chwytu dłoni.
export function czerpak({ kuchenny = false, raczka = '#e2622a' } = {}) {
  const g = new THREE.Group(), stal = toon('#c3ccd3'), stalC = toon('#9aa4ad');
  const R0 = kuchenny ? .07 : .055, GL = kuchenny ? .055 : .026;
  // miska: profil obracany (lathe), otwory/siatka jako alphaMap (widać przez nią śryż i wodę)
  const prof = []; for (let i = 0; i <= 12; i++) { const u = i / 12, a = u * Math.PI / 2; prof.push(new THREE.Vector2(Math.max(.001, R0 * Math.sin(a)), -GL * Math.cos(a))); }
  const otw = tekstura(512, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#000';
    if (kuchenny) { c.strokeStyle = '#000'; c.lineWidth = 3; for (let x = 0; x < w; x += 7) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 7) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }
    else for (let y = 30; y < h - 8; y += 34) for (let x = (y / 34 % 2) * 17; x < w; x += 34) { c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); } });
  otw.colorSpace = THREE.NoColorSpace;
  const misaM = toon(kuchenny ? '#b4bdc5' : '#aab4bd', { alphaMap: otw, alphaTest: .5, side: THREE.DoubleSide });
  const misa = new THREE.Mesh(new THREE.LatheGeometry(prof, 36), misaM); misa.position.y = GL; g.add(misa);
  const obr = new THREE.Mesh(new THREE.TorusGeometry(R0, kuchenny ? .0035 : .0028, 6, 40), stal); obr.rotation.x = Math.PI / 2; obr.position.y = GL; g.add(obr);
  if (kuchenny) {   // płaska rączka z otworem na końcu + zaczep z drugiej strony
    const r = new THREE.Mesh(new THREE.BoxGeometry(.2, .004, .016), stal); r.position.set(R0 + .1, GL + .012, 0); r.rotation.z = .12; g.add(r);
    const ucho = new THREE.Mesh(new THREE.TorusGeometry(.007, .002, 6, 16), stalC); ucho.position.set(R0 + .19, GL + .024, 0); ucho.rotation.x = Math.PI / 2; g.add(ucho);
    const zacz = new THREE.Mesh(new THREE.TorusGeometry(.012, .0025, 6, 16, Math.PI), stal); zacz.position.set(-R0 - .006, GL, 0); zacz.rotation.set(Math.PI / 2, 0, Math.PI / 2); g.add(zacz);
    g.userData.uchwyt = V(R0 + .15, GL + .02, 0);
  } else {   // pręt od obręczy, lekko wygięty do góry, i plastikowa rączka z karbami
    const p0 = V(R0, GL, 0), p1 = V(R0 + .05, GL + .022, 0), p2 = V(R0 + .25, GL + .05, 0);
    g.add(walec(p0, p1, .0032, .0032, stal)); g.add(walec(p1, p2, .0035, .0035, stal));
    const kier = p2.clone().sub(p1).normalize(), pr = toon(raczka), k0 = p2.clone().sub(kier.clone().multiplyScalar(.01)), k1 = p2.clone().add(kier.clone().multiplyScalar(.12));
    g.add(walec(k0, k1, .011, .0105, pr));
    for (let i = 1; i < 6; i++) { const q = k0.clone().lerp(k1, i / 6.5), t = new THREE.Mesh(new THREE.TorusGeometry(.0112, .0016, 5, 16), toon('#b8441a')); t.position.copy(q); t.quaternion.setFromUnitVectors(V(0, 0, 1), kier); g.add(t); }   // karby
    const kon = new THREE.Mesh(new THREE.SphereGeometry(.0108, 12, 8), pr); kon.position.copy(k1); g.add(kon);
    const ucho = new THREE.Mesh(new THREE.TorusGeometry(.006, .0016, 6, 14), toon('#2a2a2a')); ucho.position.copy(k1.clone().add(kier.clone().multiplyScalar(.014))); ucho.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, 1, 0)); g.add(ucho);   // pętelka na smycz
    g.userData.uchwyt = k0.clone().lerp(k1, .5);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

// ---------- SPRZĘT v2: wspólne bryły i materiały (rysunkowe tekstury zamiast jednolitych płaszczyzn) ----------
const losS = z => () => (z = (z * 16807) % 2147483647) / 2147483647;   // własna losowość tekstur sprzętu
const SPT = {}; const spt = (k, w, h, f) => SPT[k] ??= tekstura(w, h, f);
const jasniej = (k, d) => { const c = new THREE.Color(k), h = {}; c.getHSL(h); return '#' + c.setHSL(h.h, h.s, Math.min(1, Math.max(0, h.l + d))).getHexString(); };
const grd = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
const tMetal = (k = '#b9c3cb') => spt('m' + k, 128, 32, (c, w, h) => { c.fillStyle = grd(c, 0, 0, w, 0, [[0, jasniej(k, -.16)], [.18, jasniej(k, .1)], [.3, k], [.55, jasniej(k, -.1)], [.72, jasniej(k, .06)], [1, jasniej(k, -.16)]]); c.fillRect(0, 0, w, h); });   // walec: światło wzdłuż boku
const tGuma = (n = 10, k = '#26292e') => spt('g' + n + k, 32, 256, (c, w, h) => { c.fillStyle = k; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const y = (i + .5) / n * h; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, y, w, h / n * .28); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(0, y + h / n * .28, w, h / n * .16); } });   // karby pod palce
const tKorek = () => spt('korek', 256, 512, (c, w, h) => { c.fillStyle = '#cfa56c'; c.fillRect(0, 0, w, h); const r = losS(21); for (let i = 0; i < 420; i++) { c.fillStyle = r() < .6 ? 'rgba(110,68,30,.5)' : 'rgba(255,232,190,.45)'; c.beginPath(); c.ellipse(r() * w, r() * h, 2 + 5 * r(), 1.5 + 2.5 * r(), r() * 3, 0, 7); c.fill(); } for (let i = 1; i < 9; i++) { c.fillStyle = 'rgba(110,70,34,.55)'; c.fillRect(0, i * h / 9, w, 3); } });   // pierścienie korka
const zmat = (map, o = {}) => toon('#ffffff', { map, ...o });
// bryła „pudełko z zaokrągleniem” (superelipsoida): e małe = kanciasta, 1 = kula; rzut boczny z rysunku (uv = x, y)
function obla(w, h, d, e = .35, ez = e, zw = null) { const NU = 44, NV = 26, poz = [], uv = [], idx = [], P = (v, q) => Math.sign(v) * Math.pow(Math.abs(v), q);
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const b = -Math.PI / 2 + Math.PI * j / NV, a = 2 * Math.PI * i / NU; let x = P(Math.cos(b), ez) * P(Math.cos(a), e) * w / 2, y = P(Math.sin(b), ez) * h / 2, z = P(Math.cos(b), ez) * P(Math.sin(a), e) * d / 2; if (zw) [x, y, z] = zw(x, y, z); poz.push(x, y, z); uv.push(.5 + .985 * x / w, .5 + .985 * y / h); }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + NU + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal; for (let j = 0; j <= NV; j++) { const a = j * (NU + 1), b = a + NU, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } return g; }
const tocz = (pr, m, n = 24) => new THREE.Mesh(new THREE.LatheGeometry(pr.map(([r, y]) => new THREE.Vector2(r, y)), n), m);   // bryła toczona [promień, y]
// kołowrotek spinningowy (oś szpuli = +y, stopka przy z = 0, korpus w stronę +z): wymiary jak u wędkarza, H = wzrost (1,9 m)
function kolowrotekSpin(H = 1.9) { const g = new THREE.Group(), kad = zmat(tMetal('#59626c')), cie = zmat(tMetal('#343a43')), sre = zmat(tMetal('#cfd6dc')), M = (...a) => a.map(v => v * H);
  const st = new THREE.Mesh(new THREE.CapsuleGeometry(.0042 * H, .03 * H, 4, 10), cie); st.scale.z = .55; g.add(st); g.add(walec(V(0, 0, 0), V(0, -.009 * H, .036 * H), .005 * H, .0065 * H, kad, 12));
  const os = new THREE.Group(); os.position.z = .046 * H; g.add(os); const kp = new THREE.Mesh(new THREE.SphereGeometry(.014 * H, 18, 14), kad); kp.scale.set(.85, 1.2, 1); kp.position.y = -.0135 * H; os.add(kp);
  os.add(tocz([[.008, -.0035], [.0128, -.001], [.0145, .004], [.0145, .0105]].map(q => M(...q)), cie), tocz([[.0126, .0095], [.0129, .0165], [.0104, .0182]].map(q => M(...q)), sre), tocz([[.0104, .0182], [.0112, .021], [.0112, .0262], [.0106, .0288]].map(q => M(...q)), zmat(tZylka())), tocz([[.0106, .0286], [.0126, .0294], [.0126, .0306], [.0088, .0318], [.0088, .0336], [0, .035]].map(q => M(...q)), sre));
  const kb = new THREE.Mesh(new THREE.TorusGeometry(.0165 * H, .0012 * H, 6, 24, Math.PI), sre); kb.position.y = .0235 * H; kb.rotation.x = .5; os.add(kb);
  os.add(walec(V(.008 * H, -.0125 * H, 0), V(.026 * H, -.0125 * H, 0), .004 * H, .004 * H, cie, 10), walec(V(.026 * H, -.0125 * H, 0), V(.028 * H, -.03 * H, .012 * H), .003 * H, .003 * H, sre, 8)); const ga = new THREE.Mesh(new THREE.CapsuleGeometry(.0075 * H, .009 * H, 4, 12), zmat(tGuma(4))); ga.rotation.z = Math.PI / 2; ga.position.set(.039 * H, -.03 * H, .012 * H); os.add(ga); return g; }
const tZylka = () => spt('zylka', 16, 128, (c, w, h) => { c.fillStyle = '#86cc4a'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { c.fillStyle = 'rgba(40,90,20,.55)'; c.fillRect(0, y, w, 2); c.fillStyle = 'rgba(235,255,200,.5)'; c.fillRect(0, y + 3, w, 2); } });   // zwoje żyłki
// ======================================================= WĘDKA W UCHWYCIE (trolling) ==========================================
// wędka 3D do uchwytu na burcie: dolnik z korka, uchwyt kołowrotka z kołowrotkiem POD blankiem, blank zwężający się ku szczytówce,
// przelotki pod blankiem (po stronie kołowrotka). Oś wędki = +Y układu (dolnik w 0). userData.czubek = punkt szczytówki (lokalnie).
export function wedkaUchwyt({ dl = 2.4 } = {}) {
  const g = new THREE.Group(), cie = zmat(tMetal('#343a43')), sre = zmat(tMetal('#cfd6dc')), kor = zmat(tKorek());
  g.add(tocz([[0, -.012], [.021, -.01], [.026, .004], [.026, .03], [.022, .034]], zmat(tGuma(3))), tocz([[.022, .03], [.0235, .1], [.021, .2], [.0225, .3], [.021, .345]], kor), tocz([[.021, .34], [.0215, .36], [.0185, .368], [.0185, .5], [.0215, .505], [.0215, .53]], cie), tocz([[.0205, .53], [.022, .56], [.0215, .62], [.015, .66]], kor), tocz([[.015, .655], [.0165, .665], [.0125, .68]], sre));
  const L0 = .67, r = y => .0115 - .0085 * (y - L0) / (dl - L0);   // blank: lakier z jasnym refleksem
  g.add(walec(V(0, L0, 0), V(0, dl, 0), r(L0), r(dl), zmat(tMetal('#3a424e')), 12));
  const rl = kolowrotekSpin(1.9); rl.position.set(0, .435, .02); g.add(rl);
  for (let i = 1; i <= 6; i++) { const y = L0 + .1 + (dl - L0 - .12) * (1 - Math.pow(1 - i / 6, 1.35)), R0 = .024 * (1 - .74 * (i - 1) / 5), rr = r(y); const p = new THREE.Mesh(new THREE.TorusGeometry(R0, R0 * .16 + .0008, 8, 22), sre); p.rotation.x = Math.PI / 2; p.position.set(0, y, rr + R0 * 1.35); g.add(p);
    if (i < 6) for (const s of [-1, 1]) { g.add(walec(V(0, y + s * R0 * 1.7, rr * .9), V(0, y, rr + R0 * .4), R0 * .11, R0 * .1, sre, 6)); g.add(walec(V(0, y + s * R0 * 1.3, 0), V(0, y + s * R0 * 2.1, 0), rr * 1.22, rr * 1.22, toon('#e2622a'), 10)); } }   // przelotka na dwóch stopkach, omotki
  g.userData.czubek = V(0, dl, 0); return g;
}
// ---------- SKRZYNKA PODLODOWA (torba-siedzisko w kształcie sześciokąta) ----------
// Sztywna, sześciokątna torba-skrzynka (ok. 40 cm szer., 38 cm wys.): korpus z grubej tkaniny ze lamówkami na krawędziach, miękka poduszka-wieko,
// kieszeń z przodu, dwa uchwyty i pas na ramię. Podstawa w y = 0, góra siedziska w userData.wys (do posadzenia wędkarza).
export function skrzynka({ kolor = '#4a6340', lamowka = '#20261d', wieko = '#33363a', R0 = .2, Hs = .36 } = {}) {
  const g = new THREE.Group(), tasma = toon(lamowka), metal = zmat(tMetal('#cfd6dc')), akc = toon('#ef6a1f');
  const tka = (k, szw) => spt('tk' + k + szw, 256, 256, (c, w, h) => { c.fillStyle = grd(c, 0, 0, 0, h, [[0, jasniej(k, .07)], [.5, k], [1, jasniej(k, -.07)]]); c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(0,0,0,.1)'; c.lineWidth = 2; for (let i = -h; i < w; i += 9) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke(); } c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.setLineDash([10, 7]); if (szw) c.strokeRect(14, 14, w - 28, h - 28); });   // skośny splot i jasne przeszycie
  const sz6 = (r0, r1, y0, y1, m) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, y1 - y0, 6, 1), m); o.geometry = o.geometry.toNonIndexed(); { const u = o.geometry.attributes.uv; for (let i = 0; i < 36; i++) { const v = u.getX(i) * 6, k = Math.floor(i / 6); u.setX(i, v - k); } } o.geometry.computeVertexNormals(); o.position.y = (y0 + y1) / 2; o.rotation.y = Math.PI / 6; g.add(o); return o; };
  sz6(R0 * .97, R0, .012, Hs, zmat(tka(kolor, true))); sz6(R0 * .985, R0 * .985, 0, .028, tasma); sz6(R0 * 1.012, R0 * 1.012, Hs - .035, Hs - .02, toon(jasniej(kolor, -.13)));   // korpus, gumowane dno, pas pod wiekiem
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.add(walec(V(Math.cos(a) * R0 * .965, .02, Math.sin(a) * R0 * .965), V(Math.cos(a) * R0 * .99, Hs, Math.sin(a) * R0 * .99), .006, .006, tasma, 8)); }
  { const o = new THREE.Mesh(new THREE.LatheGeometry([[0, .062], [.6, .061], [.86, .055], [1, .036], [1.045, .02], [1.03, .003], [.96, 0]].map(([r, y]) => new THREE.Vector2(r * R0, y)).reverse(), 6), zmat(tka(wieko, false))); o.position.y = Hs; o.rotation.y = Math.PI / 2; g.add(o);   // miękkie siedzisko
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.add(walec(V(0, Hs + .062, 0), V(Math.cos(a) * R0 * .84, Hs + .056, Math.sin(a) * R0 * .84), .0025, .0025, toon('#17191b'), 5)); } const gz = new THREE.Mesh(new THREE.SphereGeometry(.011, 12, 8), tasma); gz.scale.y = .5; gz.position.y = Hs + .063; g.add(gz); }   // pikowanie z guzikiem
  const F = R0 * .866, kie = new THREE.Mesh(obla(R0 * .78, Hs * .4, .05, .3, .3), zmat(tka(jasniej(kolor, .05), true))); kie.position.set(0, Hs * .35, F + .012); g.add(kie);   // kieszeń z zamkiem
  g.add(walec(V(-R0 * .3, Hs * .47, F + .037), V(R0 * .3, Hs * .47, F + .037), .0035, .0035, metal, 6)); const suw = new THREE.Mesh(new THREE.CapsuleGeometry(.004, .016, 4, 8), akc); suw.position.set(R0 * .24, Hs * .435, F + .041); g.add(suw);
  for (const s of [-1, 1]) { const kl = new THREE.Mesh(obla(.026, .038, .012, .3), toon('#17191b')); kl.position.set(s * R0 * .32, Hs - .012, F + .008); g.add(kl);   // klamry wieka
    const u = new THREE.Mesh(new THREE.TorusGeometry(.045, .007, 8, 18, Math.PI), tasma); u.position.set(s * R0 * .98, Hs * .7, 0); u.rotation.y = Math.PI / 2; g.add(u); const k = new THREE.Mesh(new THREE.TorusGeometry(.013, .003, 6, 14), metal); k.position.set(s * R0 * .99, Hs * .84, 0); g.add(k); }
  const kr = new THREE.CatmullRomCurve3([V(-R0 * .99, Hs * .82, 0), V(-R0 * 1.2, Hs * .35, .07), V(-R0 * .4, .012, R0 * 1.35), V(R0 * .7, .012, R0 * 1.3), V(R0 * 1.22, Hs * .3, .08), V(R0 * .99, Hs * .82, 0)]), pas = new THREE.Mesh(new THREE.TubeGeometry(kr, 48, .009, 8), tasma); g.add(pas);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData = { wys: Hs + .055, kolysz: [], kolizja: [] }; return g;
}
// ---------- ŚWIDER DO LODU (ręczny, ok. 130 mm) ----------
// Pionowo (y w górę): głowica z dwoma nożami w czerwonej osłonie, malowana spirala ok. 60 cm (skok ok. 9 cm), rura, na górze korba
// (wysięgnik z dwiema gumowymi rączkami: górna gałka i boczny uchwyt). Długość ok. 1,4 m. lezy=true – położony na lodzie (wzdłuż +x).
export function swider({ kolor = '#2f6fb3', lezy = true } = {}) {
  const g = new THREE.Group(), stal = zmat(tMetal('#c3ccd3')), farba = toon(kolor, { side: THREE.DoubleSide }), guma = zmat(tGuma(9)), oslona = toon('#d8352a');
  const RS = .011, Y0 = .06, Y1 = .66, RR = .065, SKOK = .09;
  g.add(walec(V(0, .02, 0), V(0, 1.18, 0), RS, RS, stal, 10));   // rura
  // spirala: helikoida (wstęga od rury do promienia RR), z grubością przez DoubleSide
  { const N = Math.round((Y1 - Y0) / SKOK * 40), pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const t = i / N, a = t * (Y1 - Y0) / SKOK * Math.PI * 2, y = Y0 + t * (Y1 - Y0);
      for (const r of [RS, RR]) pos.push(Math.cos(a) * r, y + (r > RS ? -.012 : 0), Math.sin(a) * r); }
    for (let i = 0; i < N; i++) { const a0 = i * 2; idx.push(a0, a0 + 1, a0 + 2, a0 + 1, a0 + 3, a0 + 2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); { const sp = new THREE.Mesh(geo, farba); sp.userData.otoczka = true; g.add(sp); }   /* cienka wstęga: bez otoczki (czerniała od spodu), kontur daje stalowa krawędź */
    const kraw = []; for (let i = 0; i <= N; i++) { const t = i / N, a = t * (Y1 - Y0) / SKOK * Math.PI * 2; kraw.push(V(Math.cos(a) * RR, Y0 + t * (Y1 - Y0) - .012, Math.sin(a) * RR)); }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(kraw), N, .003, 4), stal)); }   // krawędź spirali
  // głowica z nożami w osłonie (transport)
  g.add(tocz([[0, -.012], [RR * .9, -.01], [RR * 1.08, 0], [RR * 1.1, .05], [RR * 1.04, .06], [RR * .98, .056]], toon('#d8352a', { side: THREE.DoubleSide }), 28)); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; g.add(walec(V(Math.cos(a) * RR * 1.09, .004, Math.sin(a) * RR * 1.09), V(Math.cos(a) * RR * 1.1, .034, Math.sin(a) * RR * 1.1), .003, .003, toon('#a32018'), 5)); }
  const pas = new THREE.Mesh(new THREE.TorusGeometry(RR * 1.08, .004, 4, 24), guma); pas.rotation.x = Math.PI / 2; pas.position.y = .045; g.add(pas);
  g.add(tocz([[RS, .76], [.017, .765], [.018, .83], [RS, .835]], zmat(tMetal('#343a43')))); { const sr = new THREE.Mesh(new THREE.TorusGeometry(.012, .0035, 6, 14), toon('#e2622a')); sr.position.set(.027, .8, 0); g.add(sr, walec(V(.01, .8, 0), V(.022, .8, 0), .005, .005, stal, 8)); }   // złącze składanej rury ze śrubą motylkową
  for (const p of [V(0, 1.18, 0), V(.17, 1.24, 0), V(.17, 1.44, 0)]) { const k = new THREE.Mesh(new THREE.SphereGeometry(RS * 1.02, 12, 10), stal); k.position.copy(p); g.add(k); }   // gładkie kolana
  // korba: kolano u góry rury, wysięgnik w bok, uchwyt boczny i gałka na końcu
  const P1 = V(0, 1.18, 0), P2 = V(.17, 1.24, 0), P3 = V(.17, 1.44, 0), P4 = V(0, 1.5, 0);
  g.add(walec(P1, P2, RS, RS, stal, 8)); g.add(walec(P2, P3, RS, RS, stal, 8)); g.add(walec(P3, P4, RS, RS, stal, 8));
  { const u = tocz([[RS, 0], [.021, .004], [.0195, .07], [.021, .136], [RS, .14]], guma); u.position.set(.17, 1.27, 0); g.add(u); }   // boczny uchwyt (guma)
  const gal = tocz([[RS, -.012], [.02, -.004], [.031, .024], [.03, .042], [.017, .058], [0, .061]], toon('#2a2d32')); gal.position.copy(P4); g.add(gal);   // górna gałka
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  if (lezy) { const w = new THREE.Group(); g.rotation.order = 'ZYX'; g.rotation.y = 1.45; g.rotation.z = -Math.PI / 2;   /* korba płasko na śniegu, nie zakopana */ g.position.y = RR * 1.08; w.add(g); w.userData = { kolysz: [], kolizja: [] }; return w; }   // leży na boku (oparty na głowicy i spirali)
  g.userData = { kolysz: [], kolizja: [] }; return g;
}
// ======================================================= SPRZĘT BEZPIECZEŃSTWA NA LODZIE ==========================================
// pierzchnia: stalowy pręt ok. 1,4 m z płaskim dłutem na dole, u góry gumowy uchwyt i pętla na nadgarstek (oś +Y, dłuto w y = 0)
export function pierzchnia({ dl = 1.4, lezy = false } = {}) {
  const g = new THREE.Group(), stal = zmat(tMetal('#cfd6dc')), farba = zmat(tMetal('#3f5d80')), guma = zmat(tGuma(11)), petla = toon('#e8622a');
  const nz = new THREE.Shape(); nz.moveTo(-.022, 0); nz.lineTo(.022, 0); nz.lineTo(.016, .13); nz.lineTo(-.016, .13); nz.closePath();   // dłuto: klin z ostrzem na dole
  const ost = new THREE.ExtrudeGeometry(nz, { depth: .006, bevelEnabled: true, bevelThickness: .004, bevelSize: .002, bevelSegments: 1 }); ost.translate(0, 0, -.003);
  { const pp = ost.attributes.position; for (let i = 0; i < pp.count; i++) { const y = pp.getY(i); pp.setZ(i, pp.getZ(i) * (.25 + .75 * Math.min(1, y / .08))); } ost.computeVertexNormals(); }   // ostrze zbiega się do krawędzi
  g.add(new THREE.Mesh(ost, stal));
  g.add(walec(V(0, .12, 0), V(0, .17, 0), .016, .013, stal, 10));   // tuleja
  g.add(walec(V(0, .17, 0), V(0, dl - .16, 0), .013, .013, farba, 10));   // pręt
  { const u = tocz([[.013, -.17], [.026, -.166], [.0205, -.155], [.0205, -.02], [.027, -.008], [.024, .002], [0, .004]], guma); u.position.y = dl; g.add(u); g.add(tocz([[.013, 0], [.0165, .004], [.0165, .03], [.013, .034]].map(([a, y]) => [a, y + dl * .5]), petla)); }   // uchwyt z kołnierzami, odblaskowy pierścień
  const pt = new THREE.Mesh(new THREE.TorusGeometry(.07, .005, 6, 24), petla); pt.position.set(0, dl + .06, 0); pt.scale.set(.6, 1, 1); g.add(pt);   // pętla na nadgarstek
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData = { kolysz: [], kolizja: [], dlon: V(0, dl - .08, 0), grot: V(0, 0, 0) };
  if (lezy) { const w = new THREE.Group(); g.rotation.z = -Math.PI / 2; g.position.y = .02; w.add(g); w.userData = { kolysz: [], kolizja: [] }; return w; }
  return g;
}
// kolce asekuracyjne: dwie rączki z ostrym kolcem, połączone linką. uklad: 'szyja' – wiszą na linkce (pętla w górę, rączki na piersi),
// 'lezy' – leżą na lodzie, kolce schowane jeden w drugim (zatrzaśnięte), linka luźno obok
export function kolce({ uklad = 'lezy', kolor = '#ff7a1a', linka = '#2f6fd0' } = {}) {
  const g = new THREE.Group(), plast = toon(kolor), stal = toon('#d5dde3'), lk = toon(linka), ciem = toon('#b8501a');
  const raczka = () => { const r = new THREE.Group(); r.add(walec(V(0, 0, 0), V(0, .1, 0), .014, .016, plast, 12));
    const k1 = new THREE.Mesh(new THREE.SphereGeometry(.014, 10, 8), plast); r.add(k1); const k2 = new THREE.Mesh(new THREE.SphereGeometry(.016, 10, 8), plast); k2.position.y = .1; r.add(k2);
    for (let i = 1; i < 4; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.0155, .0022, 5, 16), ciem); t.rotation.x = Math.PI / 2; t.position.y = .02 + i * .02; r.add(t); }   // karby pod palce
    const kol = new THREE.Mesh(new THREE.ConeGeometry(.0045, .03, 8), stal); kol.position.y = -.026; kol.rotation.x = Math.PI; r.add(kol);   // kolec stalowy, ostry
    return r; };
  const A = raczka(), B = raczka(); g.add(A, B);
  let pts;
  if (uklad === 'szyja') {   // wiszą swobodnie na piersi (kolce w dół), linka idzie po bokach szyi i za kark – punkt (0,0,0) = środek między rączkami na piersi
    A.position.set(-.05, -.1, 0); A.rotation.set(-.05, 0, -.06); B.position.set(.05, -.1, 0); B.rotation.set(-.05, 0, .06);
    pts = [V(-.056, .002, 0), V(-.075, .08, -.01), V(-.085, .17, -.06), V(-.075, .25, -.15), V(-.04, .28, -.23), V(0, .285, -.25), V(.04, .28, -.23), V(.075, .25, -.15), V(.085, .17, -.06), V(.075, .08, -.01), V(.056, .002, 0)]; }
  else { A.rotation.z = -Math.PI / 2; A.position.set(.042, .016, 0); B.rotation.z = Math.PI / 2; B.position.set(-.042, .016, 0);   /* kolce skierowane do siebie (schowane) */
    pts = [V(.15, .016, 0), V(.22, .012, .07), V(.16, .01, .2), V(0, .01, .25), V(-.16, .01, .2), V(-.22, .012, .07), V(-.15, .016, 0)]; }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .003, 5), lk));
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData = { kolysz: [], kolizja: [] }; return g;
}
// rzutka ratownicza: worek z liną pływającą (żółta), odblaskowy pas, ściągacz u góry, koniec liny z pętlą wystaje z worka
export function rzutka({ kolor = '#d9342b' } = {}) {
  const g = new THREE.Group(), worek = toon(kolor), odbl = toon('#e9eef0'), lina = toon('#f2d021'), czarny = toon('#222222');
  const prof = []; for (let i = 0; i <= 10; i++) { const u = i / 10; prof.push(new THREE.Vector2(.07 * (1 - .12 * (u - .5) ** 2 * 4) * (u > .9 ? 1 - (u - .9) * 4 : 1), u * .26)); }
  g.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 24), worek));
  const pas = new THREE.Mesh(new THREE.CylinderGeometry(.0705, .0705, .025, 24, 1, true), odbl); pas.position.y = .12; g.add(pas);
  const sc = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .03, 8), czarny); sc.position.set(.02, .27, 0); g.add(sc);   // stoper ściągacza
  const lin = [V(0, .24, 0), V(0, .3, .01), V(.03, .33, .04), V(.08, .28, .07), V(.11, .1, .08), V(.14, .015, .12)];
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lin), 30, .005, 6), lina));
  const pet = new THREE.Mesh(new THREE.TorusGeometry(.035, .005, 6, 20), lina); pet.rotation.x = Math.PI / 2; pet.position.set(.17, .008, .15); g.add(pet);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData = { kolysz: [], kolizja: [] }; return g;
}
// miarka do lodu: żółta taśma z podziałką (cm), kreska 10 cm zaznaczona; stoi pionowo (0 na dole), z hakiem zaczepianym o spód lodu
export function miarka({ dl = .3, znacznik = .1, hak = 'tyl' } = {}) {   // hak: 'tyl' (do tyłu, +z) albo 'bok' (w bok, +x – zaczepiony pod krawędzią lodu przy ściance przerębli)
  const g = new THREE.Group();
  const t = tekstura(64, 512, (c, w, h) => { c.fillStyle = '#f5d02a'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b1b1b';
    const cm = h / (dl * 100); for (let i = 0; i <= dl * 100; i++) { const y = h - i * cm, L = i % 5 ? 16 : 30; c.fillRect(0, y - 1, L, 2); if (i % 5 === 0 && i) { c.font = 'bold 15px Inter, sans-serif'; c.fillText(String(i), 34, y + 5); } }
    const yz = h - znacznik * 100 * cm; c.fillStyle = '#e0261b'; c.fillRect(0, yz - 5, w, 10); });   // wyraźna czerwona kreska
  const tas = new THREE.Mesh(new THREE.BoxGeometry(.03, dl, .002), [toon('#c9a81e'), toon('#c9a81e'), toon('#c9a81e'), toon('#c9a81e'), toon('#ffffff', { map: t }), toon('#c9a81e')]);
  tas.position.y = dl / 2; g.add(tas);
  const hk = hak === 'bok' ? new THREE.Mesh(new THREE.BoxGeometry(.04, .005, .022), toon('#9aa4ad')) : new THREE.Mesh(new THREE.BoxGeometry(.03, .004, .025), toon('#9aa4ad'));
  if (hak === 'bok') hk.position.set(.015 + .02, .0025, 0); else hk.position.set(0, .002, .0125); g.add(hk);   // hak płaski: cały pod spodem lodu (nie wchodzi w lód)   // hak na dole: zaczepia o spód lodu
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData = { kolysz: [], kolizja: [] }; return g;
}
// telefon w wodoszczelnym woreczku (przezroczysty, z zamknięciem u góry i smyczą)
export function telefonWoreczek() {
  const g = new THREE.Group();
  const tel = new THREE.Mesh(new THREE.BoxGeometry(.075, .15, .009), [toon('#1f2226'), toon('#1f2226'), toon('#1f2226'), toon('#1f2226'), toon('#2b6fb3'), toon('#1f2226')]); tel.position.y = .085; g.add(tel);
  const wor = new THREE.Mesh(new THREE.BoxGeometry(.1, .2, .016), new THREE.MeshToonMaterial({ color: '#dff1f8', gradientMap: grad, transparent: true, opacity: .35 })); wor.position.y = .1; g.add(wor);
  const zam = new THREE.Mesh(new THREE.BoxGeometry(.104, .02, .02), toon('#2f6fd0')); zam.position.y = .2; g.add(zam);
  const sm = new THREE.Mesh(new THREE.TorusGeometry(.05, .003, 5, 20, Math.PI), toon('#2f6fd0')); sm.position.y = .21; g.add(sm);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData = { kolysz: [], kolizja: [] }; return g;
}
// gwizdek ratunkowy (bez kulki – działa mokry): pomarańczowy korpus, ustnik, kółko i smycz
export function gwizdek({ kolor = '#ff7a1a' } = {}) {
  const g = new THREE.Group(), pl = toon(kolor), ciem = toon('#b8501a'), sm = toon('#2f6fd0');
  const korp = new THREE.Mesh(new THREE.CapsuleGeometry(.011, .035, 6, 12), pl); korp.rotation.z = Math.PI / 2; korp.position.y = .012; g.add(korp);
  const ust = new THREE.Mesh(new THREE.BoxGeometry(.022, .009, .014), pl); ust.position.set(-.032, .012, 0); g.add(ust);
  const otw = new THREE.Mesh(new THREE.BoxGeometry(.008, .004, .015), ciem); otw.position.set(.004, .022, 0); g.add(otw);
  const ko = new THREE.Mesh(new THREE.TorusGeometry(.007, .0018, 6, 14), toon('#c3ccd3')); ko.position.set(.033, .012, 0); g.add(ko);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(.039, .012, 0), V(.07, .004, .03), V(.1, .003, .0), V(.08, .003, -.04), V(.045, .006, -.02), V(.039, .012, 0)]), 24, .0022, 5), sm));
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData = { kolysz: [], kolizja: [] }; return g;
}
// ---------- silnik zaburtowy v2: opływowa pokrywa z malowaniem i żaluzjami, uchwyt linki rozrusznika, kolumna w kształcie łzy, opływowa stopa
// z płytą antykawitacyjną, płetwą i trójłopatową śrubą, imadło z pokrętłami, rumpel z manetką gazu i czerwoną zrywką (userData.sruba – obrót) ----------
export function silnikZaburtowy() {
  const g = new THREE.Group(), jasny = zmat(tMetal('#aab4bd')), szary = zmat(tMetal('#7c8791')), cie = zmat(tMetal('#343a43')), D = (o, x, y, z) => { o.position.set(x, y, z); g.add(o); return o; };
  const mal = spt('pokrywa', 512, 384, (c, w, h) => { c.fillStyle = grd(c, 0, 0, 0, h, [[0, '#4b5a6b'], [.3, '#2f3b48'], [1, '#1c242d']]); c.fillRect(0, 0, w, h);
    c.fillStyle = '#ef6a1f'; c.beginPath(); c.moveTo(0, h * .7); c.bezierCurveTo(w * .35, h * .72, w * .6, h * .6, w, h * .36); c.lineTo(w, h * .52); c.bezierCurveTo(w * .62, h * .74, w * .35, h * .84, 0, h * .82); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, h * .87); c.bezierCurveTo(w * .35, h * .89, w * .64, h * .79, w, h * .58); c.stroke();
    c.strokeStyle = 'rgba(10,14,18,.85)'; c.lineWidth = 8; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(w * (.13 + i * .05), h * .3); c.lineTo(w * (.17 + i * .05), h * .47); c.stroke(); } c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(w * .55, h * .17, w * .27, h * .035, -.03, 0, 7); c.fill(); });   // malowanie: fala, żaluzje wlotu powietrza, połysk
  D(new THREE.Mesh(obla(.4, .27, .25, .5, .5, (x, y, z) => { const u = (x + .2) / .4, k = 1 - .1 * Math.max(0, y) / .135; return [x, y > 0 ? y * (1 - .24 * u * u) : y, z * k * (1 - .2 * u * u)]; }), zmat(mal)), -.05, .43, 0);   // pokrywa: opada ku przodowi
  D(new THREE.Mesh(obla(.372, .03, .226, .5, .6), toon('#12161a')), -.05, .306, 0); D(new THREE.Mesh(obla(.35, .1, .205, .5, .55, (x, y, z) => [x * (1 + 1.6 * y), y, z * (1 + 1.6 * y)]), szary), -.045, .262, 0);   // uszczelka i misa
  const rc = new THREE.Mesh(new THREE.CapsuleGeometry(.011, .05, 4, 10), toon('#12161a')); rc.rotation.x = Math.PI / 2; D(rc, .16, .43, 0); D(tocz([[.018, 0], [.016, .012], [0, .014]], szary), .148, .43, 0).rotation.z = -Math.PI / 2;   // rączka rozrusznika
  // kolumna: przekrój łzy, zwęża się ku dołowi; dalej płyta i stopa – jedna gładka linia
  const lza = (x0, x1, sz) => (f, a) => { const c = Math.cos(a), s = Math.sin(a), xs = (x0 + x1) / 2 + c * (x1 - x0) / 2; return [xs, Math.sign(s) * Math.pow(Math.abs(s), 1.1) * sz * (.55 + .45 * c)]; };
  const przek = (T, m) => { const NA = 26, poz = [], uv = [], idx = []; T.forEach(([y, x0, x1, sz], i) => { for (let j = 0; j <= NA; j++) { const [x, z] = lza(x0, x1, sz)(0, j / NA * Math.PI * 2); poz.push(x, y, z); uv.push(j / NA, i / (T.length - 1)); } }); for (let i = 0; i < T.length - 1; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx); q.computeVertexNormals(); const o = new THREE.Mesh(q, m); o.material.side = THREE.DoubleSide; g.add(o); return o; };
  przek([[.24, -.13, .06, .058], [.15, -.115, .05, .047], [0, -.105, .04, .037], [-.13, -.1, .04, .032], [-.2, -.12, .045, .03]], jasny); przek([[-.19, -.115, .04, .03], [-.25, -.1, .045, .026], [-.29, -.09, .05, .022]], jasny);
  { const sh = new THREE.Shape(); sh.moveTo(-.2, 0); sh.quadraticCurveTo(-.2, .075, -.1, .072); sh.quadraticCurveTo(.02, .06, .07, 0); sh.quadraticCurveTo(.02, -.06, -.1, -.072); sh.quadraticCurveTo(-.2, -.075, -.2, 0); const q = new THREE.ExtrudeGeometry(sh, { depth: .008, bevelEnabled: true, bevelSize: .004, bevelThickness: .003, bevelSegments: 2, curveSegments: 14 }); q.rotateX(Math.PI / 2); D(new THREE.Mesh(q, szary), 0, -.192, 0); }   // płyta antykawitacyjna
  const gon = tocz([[0, .115], [.017, .105], [.032, .08], [.041, .04], [.043, -.02], [.038, -.09], [.031, -.13], [.028, -.135]].reverse(), jasny, 26); gon.rotation.z = -Math.PI / 2; D(gon, -.035, -.29, 0);   // gondola: zaokrąglony nos z przodu
  { const sh = new THREE.Shape(); sh.moveTo(-.09, 0); sh.lineTo(.045, 0); sh.quadraticCurveTo(.02, -.055, -.035, -.115); sh.quadraticCurveTo(-.06, -.125, -.075, -.1); sh.closePath(); const q = new THREE.ExtrudeGeometry(sh, { depth: .012, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 2 }); q.translate(0, 0, -.006); D(new THREE.Mesh(q, jasny), -.02, -.32, 0); }   // płetwa
  const sruba = new THREE.Group(); D(sruba, -.2, -.29, 0); const pia = tocz([[0, .055], [.012, .05], [.024, .025], [.028, 0], [.028, -.035], [0, -.036]].reverse(), cie); pia.rotation.z = Math.PI / 2; sruba.add(pia);
  for (let i = 0; i < 3; i++) { const N = 10, M2 = 8, poz = [], idx = []; for (let a = 0; a <= N; a++) for (let b = 0; b <= M2; b++) { const f = a / N, h = b / M2 - .5, rr = .022 + .085 * f, sz = .078 * Math.pow(Math.sin(Math.PI * (.2 + .76 * f)), .8), sk = .95 - .5 * f, w = h * sz + .012 * f; poz.push(-Math.sin(sk) * w - .05 * h * h * .3, rr * Math.cos(w * 3), rr * Math.sin(w * 3) + Math.cos(sk) * w * .8); }
    for (let a = 0; a < N; a++) for (let b = 0; b < M2; b++) { const q = a * (M2 + 1) + b, w = q + M2 + 1; idx.push(q, w, q + 1, w, w + 1, q + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); q.setIndex(idx); q.computeVertexNormals(); const l = new THREE.Mesh(q, toon('#4a5561', { side: THREE.DoubleSide })); const o = new THREE.Group(); o.rotation.x = i * 2.0944; o.add(l); sruba.add(o); }   // łopaty skręcone jak w prawdziwej śrubie
  D(new THREE.Mesh(obla(.075, .17, .13, .3, .3), szary), .075, .18, 0); for (const z of [-.045, .045]) { g.add(walec(V(.07, .14, z), V(.165, .14, z), .008, .008, cie, 10), walec(V(.168, .14, z - .024), V(.168, .14, z + .024), .0055, .0055, cie, 8)); for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.SphereGeometry(.0085, 10, 8), cie); k.position.set(.168, .14, z + s * .024); g.add(k); } }   // imadło z pokrętłami w kształcie T
  const P0 = V(.1, .285, 0), P1 = V(.34, .34, 0), P2 = V(.5, .377, 0), d = P2.clone().sub(P1).normalize(); g.add(walec(P0, P1, .021, .017, cie, 14)); const man = tocz([[.016, 0], [.027, .005], [.0225, .02], [.0235, .1], [.0225, .15], [.026, .163], [.02, .17], [0, .172]], zmat(tGuma(11)), 18); man.position.copy(P1); man.quaternion.setFromUnitVectors(V(0, 1, 0), d); g.add(man);   // rumpel i manetka gazu
  const zr = tocz([[.012, 0], [.0135, .008], [.011, .013], [0, .014]], toon('#d8352a')); zr.position.set(.24, .335, .002); g.add(zr); { const sp = []; for (let i = 0; i <= 60; i++) { const f = i / 60, a = f * 26; sp.push(V(.24 + .015 * f + .009 * Math.cos(a), .33 - .13 * f, .03 + .009 * Math.sin(a))); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sp), 150, .0026, 5), toon('#d8352a'))); }   // zrywka: czerwony guzik i sprężynka
  g.userData.sruba = sruba; return g;
}
// kładka (most pieszy) nad strumieniem: deski, dwie poręcze, słupki wbite w brzegi; oś x = długość
export function kladka({ dl = 7, szer = 1.1, wys = .9, wysPor = .9 } = {}) {
  const g = new THREE.Group(), deska = toon('#8a5a34'), deska2 = toon('#7b4f2d'), pal = toon('#5e3d22'), snieg = toon('#f2f6fa');
  for (let x = -dl / 2; x < dl / 2; x += .22) { const d = new THREE.Mesh(new THREE.BoxGeometry(.2, .05, szer), Math.round(x * 5) % 2 ? deska : deska2); d.position.set(x + .11, wys, 0); g.add(d); }
  const sn = new THREE.Mesh(new THREE.BoxGeometry(dl, .02, szer * .8), snieg); sn.position.y = wys + .035; g.add(sn);
  for (const z of [-szer / 2, szer / 2]) { const bel = new THREE.Mesh(new THREE.BoxGeometry(dl, .12, .1), pal); bel.position.set(0, wys - .08, z); g.add(bel);
    const por = new THREE.Mesh(new THREE.BoxGeometry(dl, .06, .06), deska); por.position.set(0, wys + wysPor, z); g.add(por);
    for (let x = -dl / 2; x <= dl / 2 + .01; x += dl / 4) { const s = new THREE.Mesh(new THREE.BoxGeometry(.08, wysPor + wys + .6, .08), pal); s.position.set(x, (wysPor + wys - .6) / 2, z); g.add(s); } }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData = { kolysz: [], kolizja: [] }; return g;
}
export const REKWIZYTY = { kamien, rumosz, kloda, grzybien, grazel, rdest, rdestnica, rogatek, palka, trzcina, wazka, mewa, lodz, wedkaUchwyt, podbierak3d, czerpak, skrzynka, swider, pierzchnia, kolce, rzutka, miarka, telefonWoreczek, gwizdek, kladka, silnikZaburtowy };

// ======================================================= PODBIERAK 3D ==========================================
// obręcz (stal) z workiem z gumowanej siatki: oczka w romby (dwie rodziny linii śrubowych) + lekko przezroczyste wypełnienie worka.
// Wszystko w układzie świata: ustaw(srodek, dlon) kładzie obręcz poziomo w punkcie srodek, a sztycę od obręczy przez dłoń wędkarza.
export function podbierak3d({ r = .38, gl = .5, dlS = 1.75 } = {}) {
  // ustaw(srodek, dlon, { worek, kolys }): worek – głębokość worka (1 = pusty i luźny, >1 – obciążony rybą, <1 – złożony na dnie łodzi);
  // kolys = [kx, kz] – wychylenie worka (rad) po wyjęciu z wody; sztyca biegnie od obręczy przez punkt dlon (dłoń wędkarza)
  const g = new THREE.Group(), kosz = new THREE.Group(), worek = new THREE.Group(), stal = zmat(tMetal('#4a525d')), siatkaM = toon('#2f7a56');
  const obr = new THREE.Mesh(new THREE.TorusGeometry(r, .016, 8, 40), stal); obr.rotation.x = Math.PI / 2; kosz.add(obr, worek);
  const rho = s => r * Math.pow(Math.cos(s * Math.PI / 2), .8), yy = s => -gl * Math.sin(s * Math.PI / 2);   // profil worka: s = 0 obręcz, 1 dno
  const NK = 14;
  for (const sg of [-1, 1]) for (let k = 0; k < NK; k++) { const pts = [];
    for (let i = 0; i <= 14; i++) { const s = i / 14 * .97, a = k / NK * Math.PI * 2 + sg * s * 2.2; pts.push(V(Math.cos(a) * rho(s), yy(s), Math.sin(a) * rho(s))); }
    worek.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .0045, 4, false), siatkaM)); }
  { const pts = []; for (let i = 0; i <= 12; i++) { const s = i / 12; pts.push(new THREE.Vector2(rho(s) * .995, yy(s))); }
    const w = new THREE.Mesh(new THREE.LatheGeometry(pts.reverse(), 28), new THREE.MeshBasicMaterial({ color: '#2f3b3a', transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false })); w.renderOrder = 3; worek.add(w); }
  for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2, t = new THREE.Mesh(new THREE.TorusGeometry(.0185, .0035, 5, 10), siatkaM); t.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); t.rotation.y = -a; kosz.add(t); }   // siatka obszyta wokół obręczy
  const sztyca = new THREE.Mesh(new THREE.CylinderGeometry(.018, .0145, dlS, 14), stal), hS = dlS / 2;   // teleskop: węższy segment przy obręczy, złączka z zaciskiem, piankowa rękojeść z korkiem
  { const zl = tocz([[.014, -.02], [.026, -.016], [.028, .012], [.019, .03]], toon('#2a2d32')); zl.position.y = -hS + .005; const zc = tocz([[.017, -.045], [.025, -.04], [.0235, .035], [.018, .045]], toon('#ef6a1f')); zc.position.y = -dlS * .08; const pi = tocz([[.018, -.19], [.027, -.182], [.0255, -.09], [.0275, 0], [.0255, .09], [.027, .17], [.03, .185], [.022, .198], [0, .2]], zmat(tGuma(16))); pi.position.y = hS - .19; sztyca.add(zl, zc, pi); }
  g.add(kosz, sztyca);
  const d = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  g.userData = { kosz, worek, r, gl, ustaw(srodek, dlon, o = {}) { kosz.position.copy(srodek); const wk = o.worek ?? 1, [kx, kz] = o.kolys || [0, 0];
    worek.scale.set(1 - .08 * Math.max(0, wk - 1), wk, 1 - .08 * Math.max(0, wk - 1)); worek.rotation.set(kx, 0, kz);   // obciążony worek wydłuża się i zwęża
    d.set(dlon.x - srodek.x, 0, dlon.z - srodek.z); if (d.lengthSq() < 1e-6) d.set(1, 0, 0); d.normalize();
    const rim = srodek.clone().addScaledVector(d, r); d.copy(dlon).sub(rim).normalize(); sztyca.position.copy(rim).addScaledVector(d, dlS / 2); sztyca.quaternion.setFromUnitVectors(up, d); } };
  return g;
}
// krople wody: kapią z punktu zrodlo(t) w oknie [od, do] (deterministycznie od czasu – działa przy dowolnej kolejności klatek)
export function krople(scena, zrodlo, od, do_, { n = 26, co = .09, rozrzut = .16, wodaY = 0 } = {}) {
  const geo = new THREE.SphereGeometry(.011, 6, 4), mat = new THREE.MeshBasicMaterial({ color: '#d8f2ff' }), lista = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, mat); m.layers.set(3); m.visible = false; scena.add(m); lista.push(m); }
  const los = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  return t => lista.forEach((m, i) => { let best = -1;
    for (let c = Math.floor((t - od) / (co * n)); c >= Math.floor((t - od) / (co * n)) - 1; c--) { const ts = od + (c * n + i) * co; if (ts >= od && ts <= do_ && ts <= t && t - ts < .55) { best = ts; break; } }
    if (best < 0) { m.visible = false; return; } const dt = t - best, p = zrodlo(best);
    m.position.set(p.x + (los(i, 1) - .5) * rozrzut, p.y - 4.9 * dt * dt, p.z + (los(i, 2) - .5) * rozrzut); m.visible = m.position.y > wodaY; m.scale.set(1, 1 + 3 * Math.min(1, dt * 4), 1); });
}
// rozbryzg: kropelki rozlatują się łukami z punktu p w chwili t0
export function rozbryzg(scena, p, t0, { n = 22, v = 1.6 } = {}) {
  const geo = new THREE.SphereGeometry(.014, 6, 4), mat = new THREE.MeshBasicMaterial({ color: '#e6f7ff' }), lista = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, mat); m.layers.set(3); m.visible = false; scena.add(m); const a = i / n * Math.PI * 2 + Math.sin(i * 7.1), s = .5 + .5 * Math.abs(Math.sin(i * 3.7)); lista.push([m, Math.cos(a) * v * s * .5, v * (.7 + .5 * Math.abs(Math.sin(i * 5.3))), Math.sin(a) * v * s * .5]); }
  return t => lista.forEach(([m, vx, vy, vz]) => { const dt = t - t0; if (dt < 0 || dt > 1) { m.visible = false; return; } m.position.set(p.x + vx * dt, p.y + vy * dt - 4.9 * dt * dt, p.z + vz * dt); m.visible = m.position.y > -.02; });
}
