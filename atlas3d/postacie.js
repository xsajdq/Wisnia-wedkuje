// Biblioteka postaci 2D „Fishing Animation Universe” (Wiśnia Wędkuje).
// Każda postać to grupa płaskich części (Canvas2D) z własnymi osiami obrotu, więc ogon, płetwy, oczy, głowa i ręka
// z wędką ruszają się niezależnie. Rysunek: śliwkowy kontur INK (jak toon.ts w skillu cartoon-3d-short),
// cieniowanie ilustracyjne, anatomia gatunku zgodna z FishBase (okoń: 2 płetwy grzbietowe, czarna plama na końcu
// pierwszej, 5–8 ciemnych pręg często w kształcie Y, płetwy brzuszne i odbytowa żółte do czerwonych, kolec na pokrywie).
// Postacie są na warstwie POSTACIE (bez tuszu świata, osobna maska), a oprawa (billboard, tint światła) jest w scenie.
import * as THREE from 'three';

export const INK = '#241726';
export const POSTACIE = 4;           // warstwa postaci 2D
const D2R = Math.PI / 180;
const sm = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);

// ---------- pomocnicze rysowanie ----------
function gladko(g, pts, zamknij = true) {          // krzywa przez punkty (środki odcinków jako węzły)
  const n = pts.length, P = i => pts[(i + n) % n];
  g.beginPath();
  if (zamknij) {
    g.moveTo((P(-1)[0] + P(0)[0]) / 2, (P(-1)[1] + P(0)[1]) / 2);
    for (let i = 0; i < n; i++) g.quadraticCurveTo(P(i)[0], P(i)[1], (P(i)[0] + P(i + 1)[0]) / 2, (P(i)[1] + P(i + 1)[1]) / 2);
    g.closePath();
  } else {
    g.moveTo(...pts[0]);
    for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    g.lineTo(...pts[n - 1]);
  }
}
const obrys = (g, w = 10, k = INK) => { g.lineWidth = w; g.strokeStyle = k; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
const wypelnij = (g, f) => { g.fillStyle = f; g.fill(); };
const lg = (g, x0, y0, x1, y1, stopy) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stopy.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
const rg = (g, x0, y0, r0, x1, y1, r1, stopy) => { const gr = g.createRadialGradient(x0, y0, r0, x1, y1, r1); stopy.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };

// część postaci: płaszczyzna z własną teksturą, obracana wokół punktu `piwot` (w pikselach projektu)
// s – jednostki świata na piksel projektu; (ox, oy) – środek układu postaci w pikselach projektu
function czesc(s, ox, oy, bbox, piwot, rysuj, { res = 1.2, segX = 1, kolejnosc = 0 } = {}) {
  const [x0, y0, x1, y1] = bbox, cw = Math.ceil((x1 - x0) * res), ch = Math.ceil((y1 - y0) * res);
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
  const g = cv.getContext('2d'); g.scale(res, res); g.translate(-x0, -y0); g.lineJoin = 'round'; g.lineCap = 'round'; rysuj(g);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const geo = new THREE.PlaneGeometry((x1 - x0) * s, (y1 - y0) * s, segX, 1);
  geo.translate(((x0 + x1) / 2 - piwot[0]) * s, (piwot[1] - (y0 + y1) / 2) * s, 0);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .35, depthWrite: true, side: THREE.DoubleSide, toneMapped: false });
  const m = new THREE.Mesh(geo, mat);
  m.position.set((piwot[0] - ox) * s, (oy - piwot[1]) * s, kolejnosc * 1e-4);
  m.userData = { kolejnosc, cv, g, bbox, res, s, piwot, pozycja0: m.position.clone(), geo0: geo.attributes.position.array.slice() };
  m.layers.set(POSTACIE);
  return m;
}
// odmiany tekstury jednej części (np. miny, mrugnięcie): rysuje każdą odmianę raz i podmienia mapę
function odmiany(m, rysunki) {
  const { bbox: [x0, y0, x1, y1], res } = m.userData, mapy = {};
  for (const [k, rys] of Object.entries(rysunki)) {
    const cv = document.createElement('canvas'); cv.width = m.userData.cv.width; cv.height = m.userData.cv.height;
    const g = cv.getContext('2d'); g.scale(res, res); g.translate(-x0, -y0); g.lineJoin = 'round'; g.lineCap = 'round'; rys(g);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; mapy[k] = t;
  }
  m.userData.mapy = mapy;
  m.userData.ustaw = k => { if (mapy[k] && m.material.map !== mapy[k]) { m.material.map = mapy[k]; if (m.material.emissiveMap) m.material.emissiveMap = mapy[k]; m.material.needsUpdate = true; } };
  return m;
}
function zloz(czesci, kolejnoscBazowa, opcje3d = {}) {
  const g = new THREE.Group();
  czesci.forEach(c => { c.renderOrder = kolejnoscBazowa + c.userData.kolejnosc; g.add(c); });
  if (opcje3d !== false) nadmuchaj(czesci, opcje3d);
  return g;
}
// ---------- 3D z rysunku 2D (decyzja użytkownika: wygląd bez zmian, ale bryły 3D) ----------
// Sylwetka całej postaci (suma części) → mapa odległości od krawędzi → wysokość h(x, y) (przekrój zaokrąglony jak elipsa).
// Każda część dostaje siatkę: przód na +h, tył na −h (ten sam rysunek, z tyłu lustrzany), krawędź na 0 – zamknięta bryła.
// Części wyżej w kolejności (oko, brew, ręka) leżą odrobinę nad powierzchnią, więc widać je z obu stron.
// T – połowa grubości (px projektu; domyślnie 22% krótszego boku sylwetki), D – szerokość zaokrąglenia brzegu (px).
// Oświetlenie: Lambert z rysunkiem także jako emisją – kolory jak w rysunku, a światło sceny dodaje objętość.
const SIATKA = 4;
// pas przy krawędzi sylwetki (szer px) wypełnia kolorem najbliższego piksela z wnętrza (BFS od wnętrza na zewnątrz); alfa bez zmian
function zetrzyjKontur(cv, szer, tex, pelnaAlfa = false) {   // pelnaAlfa: cały obraz nieprzezroczysty (kolor rozlany także poza sylwetkę)
  const g = cv.getContext('2d'), W = cv.width, H = cv.height, im = g.getImageData(0, 0, W, H), d = im.data, N = W * H;
  const dist = new Float32Array(N).fill(1e9), q = new Int32Array(N); let h = 0, t = 0;
  for (let i = 0; i < N; i++) if (d[i * 4 + 3] < 40) { dist[i] = 0; q[t++] = i; }
  while (h < t) { const i = q[h++], x = i % W, y = (i / W) | 0, nd = dist[i] + 1; if (nd > szer + 2) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const j = yy * W + xx; if (dist[j] > nd) { dist[j] = nd; q[t++] = j; } } }
  // od wnętrza (dist > szer) rozlej kolor na pas – także na przezroczyste piksele (alfa bez zmian), żeby filtrowanie tekstury nie wciągało czerni na brzeg
  const src = new Int32Array(N).fill(-1); h = 0; t = 0;
  for (let i = 0; i < N; i++) if (d[i * 4 + 3] >= 40 && dist[i] > szer) { src[i] = i; if (dist[i] <= szer + 2) q[t++] = i; }
  while (h < t) { const i = q[h++], x = i % W, y = (i / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const j = yy * W + xx;
      if (src[j] < 0) { src[j] = src[i]; const k = src[i] * 4; d[j * 4] = d[k]; d[j * 4 + 1] = d[k + 1]; d[j * 4 + 2] = d[k + 2]; q[t++] = j; } } }
  if (pelnaAlfa) for (let i = 0; i < N; i++) d[i * 4 + 3] = 255;
  g.putImageData(im, 0, 0); if (tex) tex.needsUpdate = true;
}   // krok siatki w px projektu
// bryla – części tworzące objętość (domyślnie największa część, np. ciało ryby); płetwy, ogon i inne części poza bryłą są cienkie
// (płaskie jak prawdziwa płetwa – bez „dwóch warstw” widocznych od tyłu), a części leżące na bryle przylegają do jej powierzchni
// wypuklosci: [[x, y, R, a]] – kopuły na powierzchni bryły (np. oko: a × T w środku, łagodnie do 0 na promieniu R) – oczy wystają na boki,
// więc z przodu ryby są rozsunięte i nie zlewają się w jedno
function nadmuchaj(czesci, { T, D, plaskie = [], bryla, ob = 15, wypuklosci = [], glowa } = {}) {
  if (bryla === undefined) { let mx = 0; for (const c of czesci) { const [a, b, cc, d] = c.userData.bbox, pole = (cc - a) * (d - b); if (pole > mx) { mx = pole; bryla = [c]; } } }
  if (bryla === 'wszystko') bryla = czesci;
  let X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9;
  for (const c of czesci) { const [a, b, cc, d] = c.userData.bbox; X0 = Math.min(X0, a); Y0 = Math.min(Y0, b); X1 = Math.max(X1, cc); Y1 = Math.max(Y1, d); }
  const k = 1, uw = Math.ceil((X1 - X0) * k) + 2, uh = Math.ceil((Y1 - Y0) * k) + 2;   // maska sumy w siatce co 3 px
  const cvU = document.createElement('canvas'); cvU.width = uw; cvU.height = uh; const gu = cvU.getContext('2d');
  const obrazy = c => [c.userData.cv, ...Object.values(c.userData.mapy || {}).map(t => t.image)];
  for (const c of bryla) { const [a, b, cc, d] = c.userData.bbox; for (const im of obrazy(c)) gu.drawImage(im, (a - X0) * k + 1, (b - Y0) * k + 1, (cc - a) * k, (d - b) * k); }
  const A = gu.getImageData(0, 0, uw, uh).data, dist = new Float32Array(uw * uh);
  for (let i = 0; i < uw * uh; i++) dist[i] = A[i * 4 + 3] > 60 ? 1e6 : 0;
  // odległość od krawędzi (dwuprzebiegowa, przybliżenie euklidesowej)
  const q = Math.SQRT2;
  for (let y = 1; y < uh - 1; y++) for (let x = 1; x < uw - 1; x++) { const i = y * uw + x; if (!dist[i]) continue; dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - uw] + 1, dist[i - uw - 1] + q, dist[i - uw + 1] + q); }
  for (let y = uh - 2; y > 0; y--) for (let x = uw - 2; x > 0; x--) { const i = y * uw + x; if (!dist[i]) continue; dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + uw] + 1, dist[i + uw + 1] + q, dist[i + uw - 1] + q); }
  let dmax = 0; for (const v of dist) if (v < 1e5 && v > dmax) dmax = v; dmax /= k;     // px projektu
  if (bryla !== czesci) { let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; for (const c of bryla) { const [a, b, cc, d] = c.userData.bbox; bx0 = Math.min(bx0, a); by0 = Math.min(by0, b); bx1 = Math.max(bx1, cc); by1 = Math.max(by1, d); } T = T ?? .22 * Math.min(bx1 - bx0, by1 - by0); }
  T = T ?? .22 * Math.min(X1 - X0, Y1 - Y0); D = D ?? Math.max(8, dmax * .85);
  const H = (x, y) => { const gx = (x - X0) * k + 1, gy = (y - Y0) * k + 1, ix = Math.max(0, Math.min(uw - 2, Math.floor(gx))), iy = Math.max(0, Math.min(uh - 2, Math.floor(gy))), fx = gx - ix, fy = gy - iy;
    const v = (dist[iy * uw + ix] * (1 - fx) + dist[iy * uw + ix + 1] * fx) * (1 - fy) + (dist[(iy + 1) * uw + ix] * (1 - fx) + dist[(iy + 1) * uw + ix + 1] * fx) * fy;
    // glowa: { x, D } – od x w stronę pyska węższe zaokrąglenie brzegu (boki głowy płaskie, oczy na bokach, nie na „dachu”)
    const Dl = glowa ? D + (glowa.D - D) * (Math.min(1, Math.max(0, (x - glowa.x + 60) / 120))) : D;
    const obl = glowa?.ob !== undefined ? ob + (glowa.ob - ob) * Math.min(1, Math.max(0, (x - glowa.x + 60) / 120)) : ob;
    const u = Math.min(1, Math.max(0, v / k - obl) / Dl); let h = T * Math.sqrt(Math.max(0, 1 - (1 - u) * (1 - u)));
    for (const [wx, wy, wr, wa] of wypuklosci) { const r = Math.hypot(x - wx, y - wy) / wr; if (r < 1) h += wa * T * (1 - r * r) * (1 - r * r) * Math.min(1, u * 1.5); }
    return h; };   // pas konturu z rysunku (ob px) leży płasko na szwie – pod kątem nie widać go jako czarnej kreski na boku
  const kolMax = Math.max(...czesci.map(c => c.userData.kolejnosc)) || 1;
  for (const c of czesci) {
    const { bbox: [a, b, cc, d], s, piwot, res } = c.userData, plaska = plaskie.includes(c);
    const nx = Math.max(2, Math.ceil((cc - a) / SIATKA)), ny = Math.max(2, Math.ceil((d - b) / SIATKA));
    // które węzły siatki należą do części (alfa dowolnej odmiany rysunku)
    const al = new Uint8Array((nx + 1) * (ny + 1));
    for (const im of obrazy(c)) { const W = im.width, Hh = im.height, dat = im.getContext('2d').getImageData(0, 0, W, Hh).data;
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const px = Math.min(W - 1, Math.round(i / nx * (W - 1))), py = Math.min(Hh - 1, Math.round(j / ny * (Hh - 1)));
        let m = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = Math.min(W - 1, Math.max(0, px + dx * Math.ceil(res * SIATKA / 4))), yy = Math.min(Hh - 1, Math.max(0, py + dy * Math.ceil(res * SIATKA / 4))); m = Math.max(m, dat[(yy * W + xx) * 4 + 3]); }
        if (m > 10) al[j * (nx + 1) + i] = 1; } }
    const poz = [], uv = [], idx = [], nr = new Int32Array((nx + 1) * (ny + 1)).fill(-1), eps = bryla.includes(c) && bryla !== czesci ? 0 : .5 + .12 * c.userData.kolejnosc;   // warstwy tuż przy powierzchni (oko, źrenica, brew bez paralaksy); kolejność rysowania z polygonOffset   // każda warstwa wyraźnie nad poprzednią (źrenica nad okiem, oko nad ciałem) – bez przebijania przy różnej gęstości siatek   // nakładki tuż nad powierzchnią (bez odstawania)
    for (let strona = 0; strona < 2; strona++) {
      nr.fill(-1);
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
        const uzyty = [[0, 0], [-1, 0], [0, -1], [-1, -1]].some(([di, dj]) => { const ii = i + di, jj = j + dj; return ii >= 0 && jj >= 0 && ii < nx && jj < ny && [[0, 0], [1, 0], [0, 1], [1, 1]].some(([ei, ej]) => al[(jj + ej) * (nx + 1) + ii + ei]); });
        if (!uzyty) continue;
        let x = a + (cc - a) * i / nx, y = b + (d - b) * j / ny; const h = al[j * (nx + 1) + i] ? (plaska ? T * .04 : H(x, y)) + eps : 0;
        if (!al[j * (nx + 1) + i] && bryla.includes(c) && bryla !== czesci) {   // węzeł brzegu bryły: dosuń do prawdziwego konturu (gładka sylwetka zamiast schodków siatki)
          let best = 1e9, bx = x, by = y; const R = SIATKA * 1.6;
          for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const gx = Math.round((x + dx - X0) * k + 1), gy = Math.round((y + dy - Y0) * k + 1);
            if (gx < 0 || gy < 0 || gx >= uw || gy >= uh || !dist[gy * uw + gx]) continue; const dd = dx * dx + dy * dy; if (dd < best) { best = dd; bx = x + dx; by = y + dy; } }
          if (best < 1e9) { x = bx; y = by; } }
        nr[j * (nx + 1) + i] = poz.length / 3; poz.push((x - piwot[0]) * s, (piwot[1] - y) * s, (strona ? -h : h) * s); uv.push(i / nx, 1 - j / ny); }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v00 = nr[j * (nx + 1) + i], v10 = nr[j * (nx + 1) + i + 1], v01 = nr[(j + 1) * (nx + 1) + i], v11 = nr[(j + 1) * (nx + 1) + i + 1];
        if ([v00, v10, v01, v11].some(v => v < 0)) continue;
        if (!(al[j * (nx + 1) + i] || al[j * (nx + 1) + i + 1] || al[(j + 1) * (nx + 1) + i] || al[(j + 1) * (nx + 1) + i + 1])) continue;
        if (strona) idx.push(v00, v10, v01, v10, v11, v01); else idx.push(v00, v01, v10, v10, v01, v11); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    if (bryla.includes(c) && bryla !== czesci) {   // szew (h = 0): normalna w płaszczyźnie sylwetki, z gradientu pola odległości (gładka, skierowana na zewnątrz)
      const P = geo.attributes.position, Nn = geo.attributes.normal, D0 = (x, y) => { const gx = Math.round((x - X0) * k + 1), gy = Math.round((y - Y0) * k + 1); return gx < 0 || gy < 0 || gx >= uw || gy >= uh ? 0 : Math.min(dist[gy * uw + gx], 40); };
      for (let i = 0; i < P.count; i++) { if (Math.abs(P.getZ(i)) > 1e-6) continue; const x = P.getX(i) / s + piwot[0], y = piwot[1] - P.getY(i) / s;
        let gx = 0, gy = 0; for (const r of [3, 6, 9]) { gx += D0(x + r, y) - D0(x - r, y); gy += D0(x, y + r) - D0(x, y - r); }
        const l = Math.hypot(gx, gy); if (l > 1e-6) Nn.setXYZ(i, -gx / l, gy / l, 0); }
      Nn.needsUpdate = true; }
    c.geometry.dispose(); c.geometry = geo; c.userData.geo0 = geo.attributes.position.array.slice();
    // kontur z rysunku zostaje (jak w wersji 2D); leży na płaskim pasie przy brzegu bryły (ob px)   // kontur rysuje otoczka 3D – pas konturu z rysunku zastąp kolorem ciała
    const map = c.material.map; c.material.dispose();
    c.material = new THREE.MeshLambertMaterial({ map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: 1, color: '#ffffff', transparent: true, alphaTest: .35, depthWrite: true, side: THREE.FrontSide });
    c.material.userData.jasnosc = .5; c.material.color.setScalar(.5);
    c.material.polygonOffset = true; c.material.polygonOffsetFactor = -c.userData.kolejnosc * .6; c.material.polygonOffsetUnits = -c.userData.kolejnosc * 4;
    if (bryla.includes(c) && bryla !== czesci) c.material.alphaTest = .35;
    if (bryla.includes(c) && bryla !== czesci) c.layers.enable(5);
    // kontur z rysunku tylko tam, gdzie brzeg bryły jest brzegiem sylwetki (widok z boku); gdy na szew patrzymy na wprost (np. pysk z przodu),
    // kontur i jasne piksele brzegu zastępuje kolor ciała – bez pionowej kreski przez środek głowy. kontN: kierunek „na zewnątrz” konturu (w płaszczyźnie rysunku)
    if (bryla.includes(c) && bryla !== czesci && map) {
      // kolor zamiast linii konturu: sąsiedni kolor z wnętrza rysunku (paski przechodzą dalej, ostro – bez rozmycia); alfa = waga wąskiego pasa konturu
      const cv3 = document.createElement('canvas'); cv3.width = map.image.width; cv3.height = map.image.height; const g3 = cv3.getContext('2d'); g3.drawImage(map.image, 0, 0);
      const SZ = Math.ceil(22 * res); zetrzyjKontur(cv3, SZ + 4, null, true);
      { const W = cv3.width, Hh = cv3.height, src = map.image.getContext('2d').getImageData(0, 0, W, Hh).data, im = g3.getImageData(0, 0, W, Hh), d = im.data, N = W * Hh;
        const dist = new Float32Array(N).fill(1e9), q = new Int32Array(N); let h = 0, t = 0;
        for (let i = 0; i < N; i++) if (src[i * 4 + 3] < 128) { dist[i] = 0; q[t++] = i; }
        while (h < t) { const i = q[h++], x = i % W, y = (i / W) | 0, nd = dist[i] + 1; if (nd > SZ + 6) continue;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= Hh) continue; const j = yy * W + xx; if (dist[j] > nd) { dist[j] = nd; q[t++] = j; } } }
        for (let i = 0; i < N; i++) { const u = Math.min(1, Math.max(0, (dist[i] - SZ) / 6)); d[i * 4 + 3] = Math.round(255 * (1 - u)); }
        g3.putImageData(im, 0, 0); }
      const mapBez = new THREE.CanvasTexture(cv3); mapBez.premultiplyAlpha = false; mapBez.colorSpace = map.colorSpace; mapBez.anisotropy = map.anisotropy;
      c.material.onBeforeCompile = sh => { sh.uniforms.mapBez = { value: mapBez };
        sh.vertexShader = 'varying vec3 vBokK;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vBokK = normalize(normalMatrix * vec3(0., 0., 1.));');
        sh.fragmentShader = 'uniform sampler2D mapBez;\nvarying vec3 vBokK;\n' + sh.fragmentShader
          .replace('#include <map_fragment>', 'vec3 vDirK = isOrthographic ? vec3(0., 0., 1.) : normalize(vViewPosition);\nfloat fKont = smoothstep(.25, .6, abs(dot(normalize(vNormal), vDirK)));\nvec4 kOryg = texture2D(map, vMapUv), kBez = texture2D(mapBez, vMapUv);\n#ifdef USE_MAP\n  fKont *= kBez.a;\n  vec4 sampledDiffuseColor = vec4(mix(kOryg.rgb, kBez.rgb, max(fKont, 1. - kOryg.a)), kOryg.a);\n  diffuseColor *= sampledDiffuseColor;\n#endif')
          .replace('#include <emissivemap_fragment>', '#ifdef USE_EMISSIVEMAP\n  totalEmissiveRadiance *= mix(kOryg.rgb, kBez.rgb, max(fKont, 1. - kOryg.a));\n#endif'); };
      c.material.customProgramCacheKey = () => 'bezKonturuZPrzodu';
    }   // bryła: kształt wyznacza siatka, bez dziur przy brzegu (przez dziury prześwitywał czarny kontur)
    // kontur bryły (odwrócona otoczka): czarna skorupa widoczna tylko na krawędzi sylwetki pod każdym kątem; wspólna geometria – podąża za falą ciała
    if (false && bryla.includes(c) && bryla !== czesci) {   // (wyłączone) otoczka 3D – kontur sylwetki rysuje teraz kompozycja silnika (obrys maski postaci)
      const om = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: 40, polygonOffsetUnits: 60 }), gr = (bryla[0] === c ? 10 : 8) * s;
      om.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed += normalize(normal) * ${gr.toFixed(5)};`); };
      om.customProgramCacheKey = () => 'otoczka' + gr.toFixed(5);
      const ot = new THREE.Mesh(c.geometry, om); ot.layers.set(POSTACIE); ot.renderOrder = c.renderOrder - 1; ot.userData.otoczka = true; c.add(ot); c.userData.otoczka = ot;
    }
  }
}
let licznikPostaci = 0;

// =====================================================================================================
// OKOŃ (Perca fluviatilis) – widok z boku, głowa w prawo. Projekt 1000 × 560 px, środek (500, 290).
// =====================================================================================================
const OKON_CIALO = [[935, 300], [905, 248], [868, 205], [800, 160], [700, 128], [600, 120], [500, 132], [400, 160], [300, 205],
  [230, 248], [196, 268], [188, 296], [196, 326], [235, 348], [320, 380], [430, 412], [560, 432], [680, 428], [780, 405],
  [860, 372], [912, 335]];
function cialoOkonia(g) {
  // kształt ciała
  gladko(g, OKON_CIALO);
  wypelnij(g, lg(g, 0, 118, 0, 435, [[0, '#33491a'], [.22, '#5f7a26'], [.45, '#a8a83f'], [.62, '#d8c766'], [.8, '#efe3ad'], [1, '#fbf6e6']]));
  g.save(); gladko(g, OKON_CIALO); g.clip();
  // łuski (ctenoidalne, drobne): łuki w rzędach
  g.lineWidth = 1.6;
  for (let y = 120, r = 0; y < 440; y += 13, r++) for (let x = 190 + (r % 2) * 9; x < 800; x += 18) {
    const a = .1 + .16 * Math.min(1, (440 - y) / 200); g.strokeStyle = `rgba(30,38,8,${a})`;
    g.beginPath(); g.arc(x, y, 9, -.5 * Math.PI - 1.1, -.5 * Math.PI + 1.1 + Math.PI, true); g.stroke();
  }
  // ciemne pręgi (6, część w kształcie Y), od grzbietu ku brzuchowi, wygaszane w dół
  const pregi = [[305, 22, 1], [392, 26, 0], [480, 28, 1], [570, 28, 0], [655, 26, 1], [735, 20, 0]];
  for (const [x, w, y] of pregi) {
    const gr = lg(g, 0, 110, 0, 390, [[0, 'rgba(22,28,10,.9)'], [.55, 'rgba(26,32,12,.75)'], [1, 'rgba(30,36,14,0)']]);
    g.fillStyle = gr; g.beginPath();
    if (y) { // Y: rozwidlenie przy grzbiecie
      g.moveTo(x - w * 1.6, 110); g.lineTo(x - w * .5, 110); g.lineTo(x, 175); g.lineTo(x + w * .5, 110); g.lineTo(x + w * 1.6, 110);
      g.lineTo(x + w * .45, 230); g.quadraticCurveTo(x + w * .2, 330, x - 2, 390); g.quadraticCurveTo(x - w * .7, 320, x - w * .45, 230); g.closePath();
    } else { g.moveTo(x - w, 110); g.lineTo(x + w, 110); g.lineTo(x + w * .4, 250); g.quadraticCurveTo(x + w * .1, 340, x - 4, 385); g.quadraticCurveTo(x - w * .6, 320, x - w * .55, 240); g.closePath(); }
    g.fill();
  }
  // światło od góry, cień od spodu (ilustracyjne)
  g.fillStyle = lg(g, 0, 125, 0, 230, [[0, 'rgba(255,255,230,.0)'], [.5, 'rgba(255,255,220,.22)'], [1, 'rgba(255,255,220,0)']]);
  g.beginPath(); g.ellipse(560, 185, 300, 34, -.06, 0, 7); g.fill();
  g.fillStyle = 'rgba(52,26,70,.22)'; g.beginPath(); g.ellipse(560, 470, 430, 95, -.02, 0, 7); g.fill();
  // linia boczna
  g.setLineDash([10, 7]); g.strokeStyle = 'rgba(35,40,15,.55)'; g.lineWidth = 3;
  gladko(g, [[770, 205], [640, 180], [500, 185], [370, 210], [250, 262], [195, 290]], false); g.stroke(); g.setLineDash([]);
  // głowa: pokrywa skrzelowa, przedpokrywa, kolec, pysk
  g.fillStyle = 'rgba(60,70,20,.16)'; g.beginPath(); g.moveTo(790, 150); g.quadraticCurveTo(740, 280, 800, 412); g.lineTo(940, 412); g.lineTo(940, 140); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(800, 158); g.quadraticCurveTo(735, 285, 795, 400); obrys(g, 7);
  g.beginPath(); g.moveTo(850, 290); g.quadraticCurveTo(830, 345, 852, 392); obrys(g, 4, 'rgba(36,23,38,.6)');
  g.beginPath(); g.moveTo(760, 270); g.lineTo(705, 286); g.lineTo(762, 300); g.closePath(); wypelnij(g, '#c9b98a'); obrys(g, 5);   // kolec pokrywy
  // pysk: szeroka szczelina, dolna szczęka
  g.beginPath(); g.moveTo(935, 300); g.quadraticCurveTo(905, 322, 860, 316); obrys(g, 7);
  g.beginPath(); g.moveTo(930, 318); g.quadraticCurveTo(900, 336, 868, 328); obrys(g, 4, 'rgba(36,23,38,.55)');
  // nozdrza
  g.beginPath(); g.arc(908, 262, 5, 0, 7); wypelnij(g, INK);
  // oczodół + tęczówka (źrenica jest osobną częścią)
  g.beginPath(); g.arc(845, 254, 34, 0, 7); wypelnij(g, lg(g, 0, 220, 0, 290, [[0, '#ffe07a'], [.6, '#f4a53a'], [1, '#c4621d']])); obrys(g, 8);
  g.restore();
  gladko(g, OKON_CIALO); obrys(g, 10);
  // grubszy kontur od spodu (strona cienia)
  g.save(); g.beginPath(); g.rect(150, 330, 800, 200); g.clip(); gladko(g, OKON_CIALO); obrys(g, 14); g.restore();
}
function pletwaPromienie(g, baza, czubki, kolor, promien = 'rgba(36,23,38,.55)', szer = 3) {
  g.beginPath(); g.moveTo(...baza[0]);
  for (let i = 0; i < czubki.length; i++) {
    const t = i / (czubki.length - 1), bx = baza[0][0] + (baza[1][0] - baza[0][0]) * t, by = baza[0][1] + (baza[1][1] - baza[0][1]) * t;
    if (i) { const p = czubki[i - 1], q = czubki[i]; g.quadraticCurveTo((p[0] + q[0]) / 2 + (bx - (p[0] + q[0]) / 2) * .18, (p[1] + q[1]) / 2 + (by - (p[1] + q[1]) / 2) * .18, q[0], q[1]); }
    else g.lineTo(...czubki[0]);
  }
  g.lineTo(...baza[1]); g.closePath();
  wypelnij(g, kolor);
  g.save(); g.clip();
  for (let i = 0; i < czubki.length; i++) { const t = i / (czubki.length - 1), bx = baza[0][0] + (baza[1][0] - baza[0][0]) * t, by = baza[0][1] + (baza[1][1] - baza[0][1]) * t;
    g.beginPath(); g.moveTo(bx, by); g.lineTo(...czubki[i]); obrys(g, szer, promien); }
  g.restore();
}
export function stworzOkonia({ wys = 2, mina = 'spokojny' } = {}) {
  const s = wys / 560, O = [500, 290], kb = 100 + (licznikPostaci++ % 40) * 12;
  const ogon = czesc(s, ...O, [15, 140, 225, 455], [205, 297], g => {
    const pkt = [[205, 270], [150, 230], [70, 160], [30, 168], [55, 235], [92, 297], [55, 360], [30, 428], [70, 435], [150, 365], [205, 324]];
    gladko(g, pkt); wypelnij(g, lg(g, 0, 160, 0, 435, [[0, '#9b8a3c'], [.5, '#c8a046'], [.8, '#e0743a'], [1, '#d6512c']]));
    g.save(); gladko(g, pkt); g.clip();
    for (let i = 0; i < 11; i++) { const a = (-50 + i * 10) * D2R; g.beginPath(); g.moveTo(205, 297); g.lineTo(205 - 190 * Math.cos(a), 297 + 160 * Math.sin(a)); obrys(g, 3, 'rgba(36,23,38,.45)'); }
    g.restore(); gladko(g, pkt); obrys(g, 9);
  }, { kolejnosc: 0, segX: 6 });
  // 1. płetwa grzbietowa: 13–15 twardych kolców, czarna plama w tylnej części
  const kolce = [], N = 14;
  for (let i = 0; i < N; i++) { const t = i / (N - 1), bx = 440 + t * 270, by = 150 - Math.sin(t * Math.PI * .9 + .25) * 26 + t * 5;
    const h = 125 * Math.pow(Math.sin(Math.PI * (.12 + .82 * t)), .65) * (1 - .25 * t); kolce.push([bx - 18 - 10 * t, by - h]); }
  const grzb1 = czesc(s, ...O, [400, 0, 740, 170], [575, 150], g => {
    pletwaPromienie(g, [[445, 152], [712, 140]], kolce, lg(g, 0, 20, 0, 150, [[0, 'rgba(150,150,110,.92)'], [1, 'rgba(110,118,60,.95)']]), INK, 4);
    g.save(); g.beginPath(); g.ellipse(655, 95, 48, 40, .3, 0, 7); g.clip();
    pletwaPromienie(g, [[445, 152], [712, 140]], kolce, '#120c14', INK, 3); g.restore();
    g.beginPath(); g.moveTo(445, 152); for (const k of kolce) g.lineTo(...k); g.lineTo(712, 140); obrys(g, 7);
  }, { kolejnosc: 1 });
  const grzb2 = czesc(s, ...O, [255, 85, 450, 230], [355, 175], g => {
    const cz = [[418, 120], [396, 102], [366, 98], [334, 108], [302, 130], [276, 165]];
    pletwaPromienie(g, [[440, 150], [272, 212]], cz, lg(g, 0, 95, 0, 215, [[0, 'rgba(190,175,95,.92)'], [1, 'rgba(120,128,55,.95)']]));
    g.beginPath(); g.moveTo(440, 150); for (const k of cz) g.lineTo(...k); g.lineTo(272, 212); obrys(g, 7);
  }, { kolejnosc: 2 });
  const odbyt = czesc(s, ...O, [270, 360, 420, 500], [350, 395], g => {
    const cz = [[392, 470], [372, 485], [345, 482], [318, 466], [296, 440]];
    pletwaPromienie(g, [[400, 408], [298, 380]], cz, lg(g, 0, 390, 0, 490, [[0, '#f08a3c'], [1, '#e2452a']]));
    g.beginPath(); g.moveTo(400, 408); for (const k of cz) g.lineTo(...k); g.lineTo(298, 380); obrys(g, 7);
  }, { kolejnosc: 3 });
  const brzuch = czesc(s, ...O, [590, 395, 730, 525], [705, 412], g => {
    const cz = [[690, 470], [665, 505], [630, 512], [605, 498]];
    pletwaPromienie(g, [[712, 412], [668, 425]], cz, lg(g, 0, 410, 0, 510, [[0, '#f2a040'], [1, '#e2452a']]));
    g.beginPath(); g.moveTo(712, 412); for (const k of cz) g.lineTo(...k); g.lineTo(668, 425); obrys(g, 7);
  }, { kolejnosc: 4 });
  const cialo = czesc(s, ...O, [170, 100, 960, 460], [560, 290], cialoOkonia, { kolejnosc: 5, segX: 24 });
  const piers = czesc(s, ...O, [620, 290, 770, 420], [752, 318], g => {
    const cz = [[700, 300], [660, 315], [636, 345], [645, 380], [672, 398]];
    pletwaPromienie(g, [[756, 308], [748, 340]], cz, 'rgba(244,190,95,.82)', 'rgba(150,90,30,.6)');
    g.beginPath(); g.moveTo(756, 308); for (const k of cz) g.lineTo(...k); g.lineTo(748, 340); obrys(g, 6);
  }, { kolejnosc: 6 });
  // źrenica z małym blikiem + brew (mina)
  const zr = czesc(s, ...O, [813, 223, 878, 288], [845, 255], g => {
    g.beginPath(); g.arc(845, 255, 18, 0, 7); wypelnij(g, '#0d0910');
    g.beginPath(); g.arc(839, 248, 5, 0, 7); wypelnij(g, 'rgba(255,255,255,.85)');
  }, { kolejnosc: 7 });
  const brew = odmiany(czesc(s, ...O, [785, 180, 910, 242], [848, 212], () => {}, { kolejnosc: 8 }), {
    spokojny: g => { g.beginPath(); g.moveTo(810, 220); g.quadraticCurveTo(845, 205, 880, 215); obrys(g, 7, 'rgba(36,23,38,.65)'); },
    czujny: g => { g.beginPath(); g.moveTo(806, 205); g.quadraticCurveTo(842, 222, 884, 228); obrys(g, 10); },
    zdziwiony: g => { g.beginPath(); g.moveTo(810, 208); g.quadraticCurveTo(845, 190, 880, 204); obrys(g, 8); },
  });
  brew.userData.ustaw(mina);
  // paszcza (atak): otwarta – ciemne wnętrze, górna warga uniesiona, żuchwa opuszczona; zamknięta – pusta (pysk z rysunku ciała)
  const paszcza = odmiany(czesc(s, ...O, [820, 240, 975, 395], [935, 300], () => {}, { kolejnosc: 9 }), {
    zamknieta: () => {},
    otwarta: g => {   // otwarta paszcza w obrysie głowy (okoń: drobne ząbki niewidoczne – bez zębów): szczęki rozchylone, wargi, ciemne gardło
      const wn = () => { g.beginPath(); g.moveTo(940, 282); g.bezierCurveTo(915, 282, 890, 290, 868, 306); g.bezierCurveTo(888, 322, 910, 336, 934, 344); g.bezierCurveTo(944, 324, 946, 302, 940, 282); g.closePath(); };
      wn(); const gr = g.createRadialGradient(882, 308, 2, 905, 314, 55); gr.addColorStop(0, '#16050a'); gr.addColorStop(.6, '#4f141b'); gr.addColorStop(1, '#9a3a3e'); g.fillStyle = gr; g.fill();
      g.save(); wn(); g.clip(); g.beginPath(); g.ellipse(912, 330, 22, 8, .4, 0, 7); wypelnij(g, '#b9585a'); g.restore(); wn(); obrys(g, 5);
      g.lineCap = 'round';
      const gw = () => { g.beginPath(); g.moveTo(942, 280); g.bezierCurveTo(915, 279, 889, 288, 866, 305); }, dw = () => { g.beginPath(); g.moveTo(866, 309); g.bezierCurveTo(888, 326, 911, 340, 936, 348); };
      gw(); obrys(g, 11); gw(); obrys(g, 5.5, '#cdbf72'); dw(); obrys(g, 11); dw(); obrys(g, 5.5, '#e6dba6'); },
  });
  paszcza.userData.ustaw('zamknieta');
  const grupa = zloz([ogon, grzb1, grzb2, odbyt, brzuch, cialo, piers, zr, brew, paszcza], kb, { glowa: { x: 790, D: 40 } });
  const faza = (globalThis.losuj ?? Math.random)() * 6;
  // animacja: fala ciała, praca ogona (obrót + skrót perspektywiczny), niezależne płetwy, oko się rozgląda
  const anim = (t, st = {}) => {
    const tempo = st.tempo ?? 1, w = 7.5 * tempo, ph = faza;
    const geo = cialo.geometry.attributes.position, b0 = cialo.userData.geo0, L = 790 * s;
    const fala = x => { const u = Math.min(1, Math.max(0, (x + 390 * s) / L)); return wys * .022 * Math.pow(1 - u, 2) * Math.sin(w * t + ph - (1 - u) * 2.2); };
    for (let i = 0; i < geo.count; i++) geo.array[i * 3 + 1] = b0[i * 3 + 1] + fala(b0[i * 3] + cialo.position.x);
    geo.needsUpdate = true;
    const ogonY = fala(ogon.position.x);
    ogon.position.y = ogon.userData.pozycja0.y + ogonY;
    ogon.rotation.z = .2 * Math.sin(w * t + ph - 2.4) * (st.ogon ?? 1);
    ogon.scale.x = .78 + .22 * Math.abs(Math.cos(w * t + ph - 2.4));
    grzb2.position.y = grzb2.userData.pozycja0.y + fala(grzb2.position.x) * .7; odbyt.position.y = odbyt.userData.pozycja0.y + fala(odbyt.position.x) * .7;
    grzb1.scale.y = (st.kolce ?? .92) + .07 * Math.sin(t * 1.3 + ph);
    piers.rotation.z = .32 * Math.sin(w * .55 * t + ph) - .1; piers.scale.x = .75 + .25 * Math.cos(w * .55 * t + ph);
    brzuch.rotation.z = .12 * Math.sin(w * .5 * t + ph + 1);
    odbyt.rotation.z = .05 * Math.sin(w * .5 * t + ph + 2);
    const ex = st.patrz ? st.patrz[0] : 5 * Math.sin(t * .7 + ph), ey = st.patrz ? st.patrz[1] : 3 * Math.sin(t * 1.1 + ph * 2);
    zr.position.set(zr.userData.pozycja0.x + ex * s, zr.userData.pozycja0.y + ey * s, zr.position.z);
    if (st.mina) brew.userData.ustaw(st.mina);
    paszcza.userData.ustaw(st.paszcza ? 'otwarta' : 'zamknieta');
  };
  grupa.userData.okon = { anim, wys };
  return grupa;
}

// =====================================================================================================
// SZCZUPAK (Esox lucius) – PRAWDZIWA BRYŁA 3D (nie rysunek „nadmuchany”): ciało z przekrojów wzdłuż ryby (walcowate, pysk spłaszczony
// grzbietowo-brzusznie – „kaczy dziób”), tekstura malowana dookoła ciała (u = długość, v = obwód: grzbiet → bok → brzuch),
// oczy jako kule 3D (widoczne poprawnie z każdego kąta), płetwy jako cienkie płaty z rysunkiem promieni.
// Anatomia (FishBase, Wikipedia): ciało wydłużone; długi płaski pysk, żuchwa wysunięta, paszcza z licznymi zębami; JEDNA płetwa
// grzbietowa daleko z tyłu, naprzeciw odbytowej; ogon wcięty; oliwkowozielone boki z rzędami jasnych fasolkowatych plam,
// brzuch kremowy; płetwy nieparzyste z ciemnymi plamkami, rdzawe; oko złociste, wysoko na głowie.
// Układ: głowa w +x, grzbiet +y, prawy bok do kamery +z. Jednostki: metry (TL = całkowita długość = 3,3 × wys).
// =====================================================================================================
// przekroje: [u (0 = koniec trzonu ogona, 1 = czubek pyska), pół-wysokość h, pół-szerokość w, przesunięcie środka yc, wykładnik kształtu n] (× długość ciała)
// przekroje wg profilu szczupaka: grzbiet i brzuch równoległe od głowy do płetw przy ogonie, głowa zwężająca się OD GÓRY
// (czoło opada prosto ostrym klinem do pyska, żuchwa nisko); [u, pół-wysokość h, pół-szerokość w, środek yc, wykładnik n] (× długość ciała)
const SZCZ_PRZEKROJE = [[0, 0.0285, 0.019, 0.0005, 2], [0.035, 0.0285, 0.02, 0.0005, 2], [0.065, 0.0365, 0.026, 0.0005, 2], [0.095, 0.0555, 0.039, 0.0005, 2], [0.12, 0.0635, 0.045, 0.0005, 2], [0.17, 0.0675, 0.048, 0.0005, 2.1], [0.26, 0.0700, 0.05, 0.0000, 2.1], [0.5, 0.0710, 0.051, 0.0000, 2.1], [0.62, 0.0700, 0.05, 0.0000, 2.1], [0.71, 0.0685, 0.048, -0.0005, 2.2], [0.755, 0.0670, 0.047, -0.0010, 2.3], [0.795, 0.0600, 0.046, -0.0040, 2.5], [0.825, 0.0520, 0.045, -0.0080, 2.6], [0.865, 0.0390, 0.043, -0.0130, 2.8], [0.91, 0.0270, 0.04, -0.0120, 3], [0.95, 0.0187, 0.034, -0.0083, 3], [0.98, 0.0132, 0.027, -0.0057, 2.7], [1, 0.0080, 0.017, -0.0040, 2.3]];   // ciało równoległe aż do tylnego końca płetwy grzbietowej (u ≈ 0,1), zaraz za nią mocne zwężenie w wąski trzon ogona
// interpolacja monotoniczna (Fritsch–Carlson): gładki profil bez „schodków” i przewężeń między punktami
const SZCZ_STYCZNE = (() => { const P = SZCZ_PRZEKROJE, n = P.length, T = [];
  for (let j = 1; j <= 4; j++) { const d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][j] - P[i][j]) / (P[i + 1][0] - P[i][0]));
    for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
    for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b; if (h > 9) { const t = 3 / Math.sqrt(h); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; } }
    T.push(m); } return T; })();
function przekroj(u) { const P = SZCZ_PRZEKROJE; let i = 1; while (i < P.length - 1 && u > P[i][0]) i++;
  const a = P[i - 1], b = P[i], dx = b[0] - a[0], t = Math.min(1, Math.max(0, (u - a[0]) / dx)), t2 = t * t, t3 = t2 * t;
  const h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
  return [1, 2, 3, 4].map((j, k) => h00 * a[j] + h10 * dx * SZCZ_STYCZNE[k][i - 1] + h01 * b[j] + h11 * dx * SZCZ_STYCZNE[k][i]); }
function teksturaSzczupaka() {
  const W = 2048, H = 640, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const X = u => u * W, Y = v => v * H;   // v: 0 grzbiet, .5 linia boku, 1 brzuch
  g.fillStyle = lg(g, 0, 0, 0, H, [[0, '#26381a'], [.14, '#3c5622'], [.32, '#5f7a30'], [.5, '#8d9c48'], [.6, '#c7c27a'], [.7, '#ebe4bd'], [1, '#fbf8ec']]); g.fillRect(0, 0, W, H);
  // rozmyte pionowe pasma (młodsze ryby) i drobne łuski
  for (let x = 60; x < X(.72); x += 58) { g.fillStyle = lg(g, 0, 0, 0, Y(.65), [[0, 'rgba(25,40,12,.0)'], [.35, 'rgba(25,40,12,.18)'], [1, 'rgba(25,40,12,0)']]); g.beginPath(); g.ellipse(x, Y(.3), 16, Y(.32), .15, 0, 7); g.fill(); }
  g.lineWidth = 1.3; for (let y = 8, r = 0; y < Y(.75); y += 11, r++) for (let x = (r % 2) * 8; x < X(.72); x += 16) { const a = .1 * (1 - y / Y(.8)); g.strokeStyle = `rgba(20,35,8,${a})`; g.beginPath(); g.arc(x, y, 8, .3, Math.PI - .3); g.stroke(); }
  // jasne fasolkowate plamy w przesuniętych rzędach (bok i grzbiet), mniejsze ku ogonowi i ku brzuchowi; głowa bez plam
  let z = 11; const los = () => (z = (z * 16807) % 2147483647) / 2147483647;
  for (let v = .08, r = 0; v < .6; v += .07, r++) for (let u = .025 + (r % 2) * .019; u < .69; u += .038) { if (los() < .12) continue;
    const xx = X(u + (los() - .5) * .012), yy = Y(v + (los() - .5) * .012), m = (.6 + .4 * Math.min(1, u / .35)) * (1 - .3 * v), w = (22 + los() * 12) * m, h = (11 + los() * 5) * m;
    g.fillStyle = `rgba(232,224,150,${.85 - .3 * v})`; g.beginPath(); g.ellipse(xx, yy, w, h, (los() - .5) * .5, 0, 7); g.fill(); g.strokeStyle = 'rgba(35,50,15,.4)'; g.lineWidth = 1.6; g.stroke(); }
  // deseń z ciała przechodzi na głowę: mniejsze jasne plamki (czoło, policzek, pokrywa skrzelowa) i kilka falistych prążków; paszcza i żuchwa bez plam
  for (let v = .1, r = 0; v < .56; v += .06, r++) for (let u = .735 + (r % 2) * .012; u < .95; u += .025) { if (los() < .3) continue;
    const zanik = 1 - (u - .73) / .25, xx = X(u + (los() - .5) * .01), yy = Y(v + (los() - .5) * .015), w = (11 + los() * 8) * (.55 + .45 * zanik), h = (6 + los() * 3) * (.55 + .45 * zanik);
    if (v > .5 && u > .8) continue;   // nad szczeliną paszczy pas czysty
    g.fillStyle = `rgba(226,218,145,${.6 * zanik + .35})`; g.beginPath(); g.ellipse(xx, yy, w, h, (los() - .5) * .6, 0, 7); g.fill(); g.strokeStyle = 'rgba(35,50,15,.3)'; g.lineWidth = 1.3; g.stroke(); }
  g.strokeStyle = 'rgba(205,200,120,.35)'; g.lineWidth = 4; for (let k = 0; k < 4; k++) { const y = Y(.2 + k * .08); g.beginPath(); g.moveTo(X(.745), y); g.bezierCurveTo(X(.79), y - 10, X(.83), y + 12, X(.88), y - 4); g.stroke(); }
  // linia boczna, ciemniejszy grzbiet
  g.setLineDash([12, 9]); g.strokeStyle = 'rgba(30,40,12,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(.01), Y(.42)); g.bezierCurveTo(X(.3), Y(.43), X(.55), Y(.4), X(.73), Y(.33)); g.stroke(); g.setLineDash([]);
  g.fillStyle = lg(g, 0, 0, 0, Y(.12), [[0, 'rgba(20,30,10,.45)'], [1, 'rgba(20,30,10,0)']]); g.fillRect(0, 0, W, Y(.12));
  // głowa: oliwkowa, gładka, delikatne ciemne kreski (wzór głowy), pokrywa skrzelowa łukiem, przedpokrywa
  g.fillStyle = 'rgba(50,66,22,.1)'; g.beginPath(); g.moveTo(X(.715), 0); g.bezierCurveTo(X(.69), Y(.35), X(.69), Y(.7), X(.725), Y(.95)); g.lineTo(W, Y(.95)); g.lineTo(W, 0); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(X(.722), Y(.12)); g.bezierCurveTo(X(.69), Y(.38), X(.692), Y(.66), X(.73), Y(.9)); g.stroke();
  g.strokeStyle = 'rgba(36,23,38,.5)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(X(.76), Y(.4)); g.bezierCurveTo(X(.745), Y(.55), X(.75), Y(.7), X(.765), Y(.82)); g.stroke();
  g.fillStyle = 'rgba(255,185,160,.2)'; g.beginPath(); g.ellipse(X(.735), Y(.62), 30, Y(.14), 0, 0, 7); g.fill();
  // pysk: szczelina paszczy wzdłuż boku pyska (od czubka do miejsca pod okiem), dolna szczęka kremowa z porami, drobne zęby
  const yp = Y(.6); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(X(.835), yp + 4); g.bezierCurveTo(X(.88), yp - 2, X(.95), yp - 4, X(1), yp - 6); g.stroke();
  for (let i = 0; i < 12; i++) { const x = X(.85 + i * .012); g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(x, yp - 1 - i * .5); g.lineTo(x + 5, yp + 9 - i * .5); g.lineTo(x + 10, yp - 2 - i * .5); g.fill(); }
  g.fillStyle = 'rgba(36,23,38,.55)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(X(.84 + i * .02), Y(.74), 3, 0, 7); g.fill(); }
  g.fillStyle = INK; g.beginPath(); g.arc(X(.93), Y(.33), 4, 0, 7); g.fill(); g.beginPath(); g.arc(X(.918), Y(.31), 3, 0, 7); g.fill();   // nozdrza
  // złocisty policzek i pokrywa, drobne ciemne cętki na głowie, rząd porów czuciowych nad okiem i na policzku
  g.fillStyle = 'rgba(214,180,70,.22)'; g.beginPath(); g.ellipse(X(.765), Y(.55), 70, Y(.16), 0, 0, 7); g.fill();
  g.fillStyle = lg(g, X(.70), 0, X(.76), 0, [[0, 'rgba(20,30,10,.25)'], [1, 'rgba(20,30,10,0)']]); g.fillRect(X(.70), Y(.1), X(.06), Y(.8));
  for (let i = 0; i < 90; i++) { const u = .73 + los() * .25, v = .08 + los() * .42; g.fillStyle = `rgba(25,35,12,${.25 + los() * .25})`; g.beginPath(); g.ellipse(X(u), Y(v), 3 + los() * 4, 2 + los() * 2, los() * 3, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(36,23,38,.5)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(X(.79 + i * .03), Y(.2 - i * .005), 2.6, 0, 7); g.fill(); g.beginPath(); g.arc(X(.775 + i * .018), Y(.5 + i * .004), 2.4, 0, 7); g.fill(); }
  // czubek pyska: jaśniejszy (bez ciemnej „lejkowatej” zbieżności grzbietu w widoku z przodu)
  g.fillStyle = lg(g, X(.955), 0, W, 0, [[0, 'rgba(95,120,50,0)'], [1, 'rgba(95,120,50,.75)']]); g.fillRect(X(.955), 0, W - X(.955), Y(.55));
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}
const matPostaci = (map, opt = {}) => { const m = new THREE.MeshLambertMaterial({ map, emissiveMap: map, emissive: '#ffffff', color: '#ffffff', side: THREE.FrontSide, ...opt }); m.userData.jasnosc = .5; m.color.setScalar(.5); return m; };
// płetwa jako płat: kształt i promienie rysowane na płótnie (px), osadzony w płaszczyźnie (xy) lub obrócony
function platPletwy(szer, wys, rysuj, s) {
  const cv = document.createElement('canvas'); cv.width = Math.ceil(szer * 2); cv.height = Math.ceil(wys * 2); const g = cv.getContext('2d'); g.scale(2, 2); g.lineJoin = 'round'; g.lineCap = 'round'; rysuj(g);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(szer * s, wys * s, 8, 2), matPostaci(tex, { alphaTest: .4, side: THREE.DoubleSide })); m.layers.set(POSTACIE); return m;   // bez transparent: płetwy w tym samym przebiegu co ciało (pod taflą przygaszone jak ciało)
}
function plamkiPletwy(g, x0, y0, x1, y1, n = 10, kol = 'rgba(45,35,20,.55)') {
  let z = 3; const los = () => (z = (z * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { g.fillStyle = kol; g.beginPath(); g.ellipse(x0 + los() * (x1 - x0), y0 + los() * (y1 - y0), 6 + los() * 6, 4 + los() * 3, los() * 3, 0, 7); g.fill(); }
}
// SZCZUPAK 3D v2 (12.2026): wspólna bryła gatunków (RYBY_V2.szczupak), stany jak dotąd: paszcza, luk, zwis, esowanie, patrz. TL ≈ 3,3 × wys.
export function stworzSzczupaka({ wys = .6 } = {}) { return stworzKarpiowata3D('szczupak', { wys }); }

// =====================================================================================================
// WĘDKARZ „EKSPERT” – spokojny, doświadczony. Projekt 600 × 1000 px, stopy na y = 975, środek układu w stopach.
// Stałe cechy: krótka siwiejąca broda, krzaczaste brwi, zielona czapka z daszkiem z naszywką ryby, kamizelka khaki
// z kieszeniami na czerwonej flanelowej koszuli, oliwkowe wodery z szelkami. Zimą: ta sama twarz, czerwona kurtka i czapka z pomponem.
// =====================================================================================================
const SKORA = '#f2c7a0', SKORA_C = '#d99f78', BRODA = '#8a7a6c';
function glowaEksperta(g, { mina = 'spokojny', zima = false } = {}) {
  // uszy
  for (const x of [190, 410]) { g.beginPath(); g.ellipse(x, 300, 26, 36, 0, 0, 7); wypelnij(g, SKORA_C); obrys(g, 8); }
  // głowa (fasola, lekko węższa broda)
  const gl = [[300, 165], [395, 195], [420, 290], [405, 380], [350, 440], [300, 452], [250, 440], [195, 380], [180, 290], [205, 195]];
  gladko(g, gl); wypelnij(g, SKORA);
  g.save(); gladko(g, gl); g.clip();
  g.fillStyle = 'rgba(160,80,60,.18)'; g.beginPath(); g.ellipse(390, 330, 70, 140, 0, 0, 7); g.fill();       // cień boczny
  // broda i wąs (krótkie, siwiejące)
  g.beginPath(); g.moveTo(190, 330); g.quadraticCurveTo(205, 455, 300, 462); g.quadraticCurveTo(395, 455, 410, 330); g.quadraticCurveTo(380, 410, 300, 405); g.quadraticCurveTo(222, 410, 190, 330); wypelnij(g, BRODA);
  for (let i = 0; i < 70; i++) { const a = Math.random() * Math.PI, r = 100 + Math.random() * 40; g.beginPath(); g.arc(300 + Math.cos(a) * r * .95, 330 + Math.sin(a) * r * .85, 2.2, 0, 7); wypelnij(g, 'rgba(60,50,45,.35)'); }
  g.restore();
  gladko(g, gl); obrys(g, 10);
  // nos (duży, charakterystyczny)
  g.beginPath(); g.moveTo(300, 290); g.quadraticCurveTo(338, 345, 312, 360); g.quadraticCurveTo(292, 366, 282, 352); wypelnij(g, SKORA_C); obrys(g, 7);
  // oczy, brwi, usta wg miny
  const oko = (x, otw) => {
    if (otw <= .1) { g.beginPath(); g.moveTo(x - 24, 285); g.quadraticCurveTo(x, 296, x + 24, 285); obrys(g, 7); return; }
    g.beginPath(); g.ellipse(x, 282, 24, 27 * otw, 0, 0, 7); wypelnij(g, '#fffaf2'); obrys(g, 6);
    g.save(); g.beginPath(); g.ellipse(x, 282, 24, 27 * otw, 0, 0, 7); g.clip();
    g.beginPath(); g.arc(x + 4, 286, 13, 0, 7); wypelnij(g, '#4a6a3a'); g.beginPath(); g.arc(x + 5, 287, 7, 0, 7); wypelnij(g, '#120c10');
    g.beginPath(); g.arc(x + 1, 281, 3, 0, 7); wypelnij(g, '#fff'); g.restore();
  };
  const brew = (x, dy, kat) => { g.save(); g.translate(x, 240 + dy); g.rotate(kat); g.beginPath(); g.ellipse(0, 0, 34, 11, 0, 0, 7); wypelnij(g, '#5d5048'); g.restore(); };
  const m = { spokojny: [.85, 0, 0], usmiech: [.6, -4, 0], zdziwiony: [1.12, -18, 0], mrug: [0, 0, 0], skupiony: [.55, 6, .12] }[mina] || [.85, 0, 0];
  oko(255, m[0]); oko(350, m[0]);
  brew(255, m[1], mina === 'skupiony' ? m[2] : -.06); brew(350, m[1], mina === 'skupiony' ? -m[2] : .06);
  g.beginPath();
  if (mina === 'usmiech') { g.moveTo(262, 392); g.quadraticCurveTo(305, 425, 345, 388); g.quadraticCurveTo(305, 410, 262, 392); wypelnij(g, '#5a1e28'); obrys(g, 6); }
  else if (mina === 'zdziwiony') { g.ellipse(305, 400, 16, 20, 0, 0, 7); wypelnij(g, '#5a1e28'); obrys(g, 6); }
  else { g.moveTo(275, 397); g.quadraticCurveTo(305, 405, 335, 395); obrys(g, 6); }
  // wąs
  g.beginPath(); g.moveTo(258, 378); g.quadraticCurveTo(300, 360, 345, 376); g.quadraticCurveTo(300, 372, 258, 378); wypelnij(g, BRODA); obrys(g, 4, 'rgba(36,23,38,.6)');
  // nakrycie głowy
  if (zima) {
    g.beginPath(); g.moveTo(178, 255); g.quadraticCurveTo(180, 110, 300, 105); g.quadraticCurveTo(420, 110, 422, 255); g.closePath(); wypelnij(g, lg(g, 0, 105, 0, 255, [[0, '#ffd23a'], [1, '#e8a91c']])); obrys(g, 9);
    g.beginPath(); g.roundRect(172, 222, 256, 44, 18); wypelnij(g, '#f4efe2'); obrys(g, 8);
    for (let x = 190; x < 420; x += 18) { g.beginPath(); g.moveTo(x, 228); g.lineTo(x, 260); obrys(g, 2, 'rgba(36,23,38,.3)'); }
    g.beginPath(); g.arc(300, 98, 32, 0, 7); wypelnij(g, '#f4efe2'); obrys(g, 8);
  } else {
    g.beginPath(); g.moveTo(182, 245); g.quadraticCurveTo(178, 130, 300, 122); g.quadraticCurveTo(415, 128, 418, 240); g.closePath(); wypelnij(g, lg(g, 0, 122, 0, 245, [[0, '#4f7a46'], [1, '#365a32']])); obrys(g, 9);
    g.beginPath(); g.moveTo(300, 124); g.lineTo(300, 240); obrys(g, 2.5, 'rgba(240,240,220,.5)');                  // szew
    g.beginPath(); g.moveTo(185, 238); g.quadraticCurveTo(300, 228, 470, 252); g.quadraticCurveTo(480, 272, 440, 270); g.quadraticCurveTo(300, 258, 190, 262); g.closePath(); wypelnij(g, '#2f4d2c'); obrys(g, 8);   // daszek
    g.beginPath(); g.ellipse(245, 192, 34, 18, -.1, 0, 7); wypelnij(g, '#f4efe2'); obrys(g, 4);                        // naszywka z rybą
    g.beginPath(); g.moveTo(222, 192); g.quadraticCurveTo(245, 178, 262, 192); g.quadraticCurveTo(245, 205, 222, 192); g.lineTo(214, 184); g.moveTo(222, 192); g.lineTo(214, 200); wypelnij(g, '#e2452a'); obrys(g, 2.5);
  }
}
// dłoń w rękawicy bez palców (rękawica wędkarska): pięść wokół drążka pod kątem `kat`, opuszki palców w kolorze skóry, kciuk wzdłuż drążka
function dlonChwyt(g, x, y, kat, rek = '#3b3f48', kciuk = true) {
  g.save(); g.translate(x, y); g.rotate(kat);
  g.beginPath(); g.roundRect(-36, -26, 72, 54, 22); wypelnij(g, rek); obrys(g, 7);
  for (let i = 0; i < 4; i++) { const fx = -24 + i * 16;                                         // palce owinięte wokół drążka (od spodu)
    g.beginPath(); g.ellipse(fx, 22, 8.5, 10, 0, 0, 7); wypelnij(g, SKORA); obrys(g, 4);
    g.beginPath(); g.moveTo(fx - 8, 12); g.lineTo(fx + 8, 12); obrys(g, 3, 'rgba(36,23,38,.45)'); }
  if (kciuk) { g.beginPath(); g.ellipse(30, -22, 22, 10, -.1, 0, 7); wypelnij(g, rek); obrys(g, 5); g.beginPath(); g.ellipse(48, -24, 9, 8, 0, 0, 7); wypelnij(g, SKORA); obrys(g, 4); }
  g.beginPath(); g.moveTo(-36, -6); g.lineTo(-36, 10); obrys(g, 4, 'rgba(255,255,255,.25)');      // rzep na nadgarstku
  g.restore();
}
// dłoń luźna (opuszczona ręka): rękawica, cztery palce, kciuk z przodu
function dlonLuzna(g, x, y, rek = '#3b3f48') {
  g.beginPath(); g.roundRect(x - 24, y - 26, 48, 46, 16); wypelnij(g, rek); obrys(g, 6);
  for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(x - 22 + i * 11.5, y + 12, 10, 22, 5); wypelnij(g, SKORA); obrys(g, 3.5); }
  g.beginPath(); g.ellipse(x + 26, y - 4, 8, 14, -.4, 0, 7); wypelnij(g, SKORA); obrys(g, 4);
}
function tulowEksperta(g, { zima = false } = {}) {
  // szyja z cieniem pod brodą
  g.beginPath(); g.roundRect(268, 410, 64, 90, 18); wypelnij(g, SKORA); obrys(g, 7);
  g.fillStyle = 'rgba(160,80,60,.28)'; g.fillRect(272, 414, 56, 34);
  const t = [[188, 486], [236, 466], [300, 470], [364, 466], [412, 486], [432, 548], [420, 640], [410, 700], [300, 714], [190, 700], [180, 640], [168, 548]];
  if (zima) { // puchowa kurtka: pikowanie, odblask, zamek, szalik
    gladko(g, t); wypelnij(g, lg(g, 160, 0, 440, 0, [[0, '#e04a34'], [.7, '#c63a28'], [1, '#9a2a1f']])); g.save(); gladko(g, t); g.clip();
    for (const y of [520, 560, 600, 640, 680]) { g.beginPath(); g.moveTo(170, y); g.quadraticCurveTo(300, y + 10, 430, y); obrys(g, 3, 'rgba(70,10,10,.35)'); }
    g.fillStyle = '#d8dde0'; g.fillRect(170, 604, 260, 18);
    g.beginPath(); g.moveTo(300, 470); g.lineTo(300, 714); obrys(g, 6, INK); obrys(g, 2.5, '#c9ced3');
    g.fillStyle = 'rgba(52,26,70,.2)'; g.beginPath(); g.ellipse(410, 600, 50, 150, 0, 0, 7); g.fill();
    g.restore(); gladko(g, t); obrys(g, 10);
    g.beginPath(); g.ellipse(300, 474, 104, 32, 0, 0, 7); wypelnij(g, '#f4efe2'); obrys(g, 8);           // szalik
    g.beginPath(); g.roundRect(318, 484, 30, 74, 10); wypelnij(g, '#f4efe2'); obrys(g, 6);
    for (let y = 496; y < 556; y += 12) { g.beginPath(); g.moveTo(320, y); g.lineTo(346, y); obrys(g, 2, 'rgba(36,23,38,.3)'); }
    return;
  }
  // koszula flanelowa w kratę (widoczna między połami kamizelki) + kołnierzyk
  gladko(g, t); wypelnij(g, '#b8352c'); g.save(); gladko(g, t); g.clip();
  for (let x = 160; x < 440; x += 30) { g.fillStyle = 'rgba(40,10,10,.32)'; g.fillRect(x, 460, 11, 260); g.fillStyle = 'rgba(255,220,200,.12)'; g.fillRect(x + 18, 460, 3, 260); }
  for (let y = 470; y < 720; y += 30) { g.fillStyle = 'rgba(40,10,10,.32)'; g.fillRect(160, y, 280, 11); }
  // kamizelka wędkarska: dwie poły, siatkowy karczek, suwaki, kieszenie z klapami i zamkami, kółko D, łatka na muchy
  const pola = [[[184, 490], [256, 468], [276, 700], [190, 700], [176, 600]], [[416, 490], [344, 468], [324, 700], [410, 700], [424, 600]]];
  for (const p of pola) { g.beginPath(); g.moveTo(...p[0]); p.slice(1).forEach(q => g.lineTo(...q)); g.closePath(); wypelnij(g, lg(g, 176, 0, 424, 0, [[0, '#bfae78'], [.5, '#a69560'], [1, '#8f7f50']])); obrys(g, 5);
    g.setLineDash([6, 6]); g.beginPath(); g.moveTo(p[1][0] + (p[1][0] < 300 ? 8 : -8), p[1][1] + 10); g.lineTo(p[2][0] + (p[2][0] < 300 ? 8 : -8), p[2][1] - 6); obrys(g, 2.5, 'rgba(60,45,20,.6)'); g.setLineDash([]); }
  for (const x of [270, 330]) { g.beginPath(); g.moveTo(x - 6 * Math.sign(300 - x) * -1, 476); g.lineTo(x + (x < 300 ? 8 : -8), 700); obrys(g, 5, '#3b3f48'); }   // zamki błyskawiczne pół
  g.beginPath(); g.moveTo(258, 470); g.lineTo(300, 506); g.lineTo(276, 512); g.closePath(); wypelnij(g, '#9e2b24'); obrys(g, 4);   // kołnierzyk koszuli
  g.beginPath(); g.moveTo(342, 470); g.lineTo(300, 506); g.lineTo(324, 512); g.closePath(); wypelnij(g, '#9e2b24'); obrys(g, 4);
  for (const [x, y, w, h] of [[196, 548, 62, 52], [342, 548, 62, 52], [192, 620, 72, 62], [336, 620, 72, 62]]) {
    g.beginPath(); g.roundRect(x, y, w, h, 7); wypelnij(g, '#a49359'); obrys(g, 4);
    g.setLineDash([5, 5]); g.beginPath(); g.roundRect(x + 5, y + 5, w - 10, h - 10, 5); obrys(g, 2, 'rgba(60,45,20,.5)'); g.setLineDash([]);
    g.beginPath(); g.roundRect(x - 2, y - 2, w + 4, 16, 6); wypelnij(g, '#968552'); obrys(g, 4);      // klapa
    g.beginPath(); g.moveTo(x + w - 14, y + 14); g.lineTo(x + w - 14, y + 28); obrys(g, 4, '#3b3f48'); // suwak zamka
  }
  g.beginPath(); g.ellipse(386, 520, 9, 11, 0, 0, 7); obrys(g, 5, '#3b3f48'); obrys(g, 2.5, '#c9ced3');   // kółko D
  g.beginPath(); g.roundRect(204, 500, 40, 30, 6); wypelnij(g, '#e8e2d0'); obrys(g, 3.5);                 // łatka z owczej wełny
  for (const [fx, fy, k] of [[214, 512, '#e2452a'], [230, 518, '#f2c21a']]) { g.beginPath(); g.moveTo(fx - 7, fy); g.lineTo(fx + 7, fy); obrys(g, 4, k); g.beginPath(); g.arc(fx - 7, fy, 3, 0, 7); wypelnij(g, INK); }   // muchy
  // pas woderów
  g.fillStyle = '#2f3a24'; g.fillRect(176, 690, 248, 22); g.beginPath(); g.roundRect(286, 686, 30, 30, 5); wypelnij(g, '#c9ced3'); obrys(g, 4);
  g.fillStyle = 'rgba(52,26,70,.2)'; g.beginPath(); g.ellipse(412, 600, 46, 150, 0, 0, 7); g.fill();
  g.restore(); gladko(g, t); obrys(g, 10);
}
function nogiEksperta(g, { zima = false, siedzi = false } = {}) {
  const sp = zima ? '#2f3b5a' : '#5d6b3a', sp2 = zima ? '#232c44' : '#46522a', but = zima ? '#3a2e28' : '#3e4a2a';
  if (siedzi) {
    g.beginPath(); g.roundRect(150, 760, 260, 90, 10); wypelnij(g, '#4f7aa6'); obrys(g, 8);      // skrzynka wędkarska
    g.beginPath(); g.roundRect(150, 760, 260, 26, 8); wypelnij(g, '#3d6189'); obrys(g, 6);
    for (const [x0, x1] of [[235, 320], [320, 405]]) {
      g.beginPath(); g.moveTo(x0 - 30, 690); g.lineTo(x0 + 70, 740); g.lineTo(x1 + 10, 940); g.lineTo(x1 - 40, 945); g.lineTo(x0 + 40, 790); g.lineTo(x0 - 50, 750); g.closePath(); wypelnij(g, sp); obrys(g, 9);
      g.beginPath(); g.roundRect(x1 - 55, 915, 95, 55, 18); wypelnij(g, but); obrys(g, 8);
    }
    return;
  }
  // wodery: dwie nogawki z kolanami (lekkie zwężenie i ugięcie), wzmocnienia kolan, szwy; buty z podeszwą i bieżnikiem
  for (const k of [-1, 1]) {
    const c = 300 + k * 52, noga = [[c - 50, 702], [c + 50, 702], [c + 44 + k * 4, 820], [c + 40 + k * 6, 900], [c - 40 + k * 6, 900], [c - 44 + k * 2, 820]];
    gladko(g, noga); wypelnij(g, lg(g, c - 50, 0, c + 50, 0, [[0, k < 0 ? sp : sp2], [1, k < 0 ? sp2 : sp]]));
    g.save(); gladko(g, noga); g.clip();
    g.beginPath(); g.roundRect(c - 40 + k * 3, 800, 80, 56, 16); wypelnij(g, 'rgba(0,0,0,.18)');                          // łata na kolanie
    g.setLineDash([6, 6]); g.beginPath(); g.roundRect(c - 34 + k * 3, 806, 68, 44, 12); obrys(g, 2, 'rgba(255,255,255,.25)'); g.setLineDash([]);
    g.beginPath(); g.moveTo(c - k * 30, 706); g.quadraticCurveTo(c - k * 26, 800, c - k * 30, 900); obrys(g, 2.5, 'rgba(36,23,38,.35)');   // szew
    g.fillStyle = 'rgba(52,26,70,.18)'; g.fillRect(c + (k > 0 ? 20 : -50), 700, 30, 210);
    g.restore(); gladko(g, noga); obrys(g, 9);
    // but: cholewka, nosek skierowany lekko na zewnątrz, gruba podeszwa z bieżnikiem
    const bx = c + k * 6;
    g.beginPath(); g.moveTo(bx - 44, 890); g.lineTo(bx + 44, 890); g.lineTo(bx + 46 + k * 18, 950); g.quadraticCurveTo(bx + 52 + k * 30, 960, bx + 40 + k * 30, 962); g.lineTo(bx - 46 + k * 4, 962); g.closePath(); wypelnij(g, but); obrys(g, 8);
    g.beginPath(); g.moveTo(bx - 40, 914); g.lineTo(bx + 40, 914); obrys(g, 3, 'rgba(255,255,255,.18)');
    g.beginPath(); g.roundRect(bx - 50 + k * 4, 958, 96 + k * 26 * (k > 0 ? 1 : -1), 18, 6); wypelnij(g, '#22251c'); obrys(g, 6);
    for (let x = bx - 42 + k * 4; x < bx + 38 + k * 24; x += 13) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x, 966, 6, 6); }
  }
}
// rytm prowadzenia jerka (wspólny dla wędkarza i przynęty): 2 szarpnięcia po 0,3 s, potem pauza; cykl 2,6 s.
// szarp 0..1 – siła szarpnięcia (gładki impuls sin²), strona ±1 – w którą stronę ucieka przynęta, pauza 0..1 – zawis w pauzie
export function jerkRytm(t) { const okres = 2.6, c = Math.floor(t / okres), x = t - c * okres, imp = a => (x >= a && x < a + .3 ? Math.sin(Math.PI * (x - a) / .3) ** 2 : 0);
  const s1 = imp(0), s2 = imp(.6), strona = s2 > 0 ? -1 : 1, pauza = Math.min(1, Math.max(0, (x - 1.1) / .4));
  return { szarp: s1 + s2, strona, pauza, cykl: c, x }; }
export function stworzWedkarza({ wys = 2.4, zima = false, siedzi = false } = {}) {
  const s = wys / 975, O = [300, 975], kb = 100 + (licznikPostaci++ % 40) * 12, op = { zima, siedzi };
  const rekawica = zima ? '#2b2b2b' : '#3b3f48', rekaw = zima ? '#c63a28' : '#b8352c';
  const tylnaReka = czesc(s, ...O, [110, 450, 280, 740], [206, 490], g => {   // ramię → łokieć → przedramię, mankiet, luźna dłoń
    g.beginPath(); g.moveTo(206, 492); g.quadraticCurveTo(160, 556, 158, 600); g.quadraticCurveTo(158, 640, 166, 664); obrys(g, 50, INK); obrys(g, 36, rekaw);
    g.beginPath(); g.moveTo(150, 652); g.lineTo(180, 650); obrys(g, 14, INK); obrys(g, 8, zima ? '#f4efe2' : '#9e2b24');   // mankiet
    dlonLuzna(g, 166, 684, rekawica);
  }, { kolejnosc: 0 });
  const nogi = czesc(s, ...O, [130, 670, 470, 985], [300, 975], g => nogiEksperta(g, op), { kolejnosc: 1 });
  const tulow = czesc(s, ...O, [160, 440, 440, 730], [300, 712], g => tulowEksperta(g, op), { kolejnosc: 2 });
  const glowa = odmiany(czesc(s, ...O, [160, 60, 490, 480], [300, 450], () => {}, { kolejnosc: 3 }),
    Object.fromEntries(['spokojny', 'usmiech', 'zdziwiony', 'mrug', 'skupiony'].map(m => [m, g => glowaEksperta(g, { mina: m, zima })])));
  glowa.userData.ustaw('spokojny');
  // ręka z wędką: ramię, rękawica, kołowrotek, blank z przelotkami; czubek wędki w (930, 40)
  // ręka z wędką: ramię, rękawica, kołowrotek pod blankiem, przelotki po tej samej stronie (dół). Odmiany: prosta (czubek 930,40)
  // i wygięta przy holu (czubek 905,300) – szczytówka ugina się w dół, na stronę przelotek i kołowrotka
  const rekaRys = wygieta => g => {
    // ramię z łokciem i mankietem
    g.beginPath(); g.moveTo(385, 492); g.quadraticCurveTo(436, 540, 450, 584); g.quadraticCurveTo(460, 600, 470, 606); obrys(g, 50, INK); obrys(g, 36, rekaw);
    g.beginPath(); g.moveTo(446, 590); g.lineTo(466, 572); obrys(g, 14, INK); obrys(g, 8, zima ? '#f4efe2' : '#9e2b24');
    // kołowrotek pod wędką (po stronie przelotek): stopka w uchwycie, noga między palcami, korpus, szpula w stronę szczytówki, korbka
    const nx = .787, ny = .617, rx = 482, ry = 606;   // normalna do blanku w dół (prosta wędka), punkt chwytu
    g.beginPath(); g.moveTo(rx + nx * 6, ry + ny * 6); g.lineTo(rx + nx * 46, ry + ny * 46); obrys(g, 14, INK); obrys(g, 7, '#3b3f48');
    g.save(); g.translate(rx + nx * 64, ry + ny * 64); g.rotate(-.9);
    g.beginPath(); g.ellipse(0, 0, 26, 22, 0, 0, 7); wypelnij(g, lg(g, -26, -22, 26, 22, [[0, '#6a717a'], [1, '#1e2126']])); obrys(g, 6);
    g.beginPath(); g.roundRect(-14, -48, 28, 28, 6); wypelnij(g, '#d7dde2'); obrys(g, 5); g.beginPath(); g.roundRect(-9, -44, 18, 20, 4); wypelnij(g, '#7bc043');   // szpula z plecionką
    g.beginPath(); g.moveTo(0, 0); g.lineTo(-30, 18); obrys(g, 6, INK); g.beginPath(); g.ellipse(-34, 22, 7, 10, .6, 0, 7); wypelnij(g, '#f4efe2'); obrys(g, 4);   // korbka
    g.restore();
    // wędka: dolnik z korka, blank, przelotki pod blankiem (strona kołowrotka); odmiana wygięta przy holu
    const blank = () => { g.beginPath(); g.moveTo(420, 690); if (wygieta) g.quadraticCurveTo(720, 260, 905, 300); else g.lineTo(930, 40); };
    blank(); obrys(g, 11, INK); blank(); obrys(g, 5, '#3b3f48');
    g.beginPath(); g.moveTo(420, 690); g.lineTo(520, 562); obrys(g, 22, INK); obrys(g, 14, '#c9a46a');
    for (let k = 0; k < 6; k++) { const u = .1 + k * .14; g.beginPath(); g.arc(420 + 100 * u, 690 - 128 * u, 1.6, 0, 7); wypelnij(g, 'rgba(90,60,30,.6)'); }   // pory korka
    // przelotki po stronie kołowrotka (pod blankiem): normalna do blanku skierowana w dół
    for (const t of [.35, .55, .72, .86]) {
      const x = wygieta ? (1 - t) ** 2 * 420 + 2 * t * (1 - t) * 720 + t * t * 905 : 420 + 510 * t, y = wygieta ? (1 - t) ** 2 * 690 + 2 * t * (1 - t) * 260 + t * t * 300 : 690 - 650 * t;
      const dx = wygieta ? 2 * (1 - t) * 300 + 2 * t * 185 : 510, dy = wygieta ? 2 * (1 - t) * -430 + 2 * t * 40 : -650, L = Math.hypot(dx, dy);
      let nx = -dy / L, ny = dx / L; if (ny < 0) { nx = -nx; ny = -ny; }
      const r = 7 - 2.5 * t;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + nx * 9, y + ny * 9); obrys(g, 3, INK);
      g.beginPath(); g.arc(x + nx * (9 + r), y + ny * (9 + r), r, 0, 7); obrys(g, 3, INK); }
    dlonChwyt(g, rx, ry, -.905, rekawica);   // dłoń zaciśnięta na rękojeści, kciuk wzdłuż blanku
  };
  const reka = odmiany(czesc(s, ...O, [330, 20, 960, 720], [385, 490], () => {}, { kolejnosc: 4 }), { prosta: rekaRys(false), wygieta: rekaRys(true) });
  reka.userData.ustaw('prosta');
  const czubki = { prosta: new THREE.Vector3((930 - 385) * s, (490 - 40) * s, 0), wygieta: new THREE.Vector3((905 - 385) * s, (490 - 300) * s, 0) };
  reka.userData.czubek = czubki.prosta;
  if (siedzi) { [tulow, glowa, reka, tylnaReka].forEach(c => { c.position.y -= 150 * s; c.userData.pozycja0.y -= 150 * s; }); }
  // cień kontaktowy pod stopami (ciemna elipsa w tej samej płaszczyźnie)
  const cien = czesc(s, ...O, [120, 935, 480, 1000], [300, 968], g => { g.beginPath(); g.ellipse(300, 968, 170, 22, 0, 0, 7); wypelnij(g, 'rgba(30,20,40,.5)'); }, { kolejnosc: -1 });
  cien.material.alphaTest = .1; cien.material.depthWrite = false;
  const grupa = zloz([cien, tylnaReka, nogi, tulow, glowa, reka], kb, { T: 42, D: 70, plaskie: [cien], bryla: 'wszystko' });   // człowiek z przodu: płytsza bryła niż ryba
  const faza = (globalThis.losuj ?? Math.random)() * 6;
  const anim = (t, st = {}) => {
    const odd = 1 + .012 * Math.sin(t * 2.2 + faza);
    tulow.scale.y = odd; glowa.position.y = glowa.userData.pozycja0.y + (odd - 1) * 260 * s;
    glowa.rotation.z = .035 * Math.sin(t * 1.1 + faza) + (st.glowa ?? 0);
    // podrywanie wędki (twitch) albo spokojne trzymanie
    const pod = (st.podrywanie ? Math.max(0, Math.sin(t * 5)) ** 6 * .18 : 0) - (st.jerk ? .38 * jerkRytm(t - (st.jerkStart ?? 0)).szarp : 0);   // jerk: krótkie szarpnięcia szczytówką w dół
    // rzut (st.rzut = postęp 0…1): wędka za głowę, potem szybko do przodu i lekko w dół
    let rz = 0;
    if (st.rzut !== undefined) { const p = Math.min(1, Math.max(0, st.rzut)); rz = p < .35 ? 1.15 * sm(p / .35) : 1.15 - 1.5 * (1 - (1 - (p - .35) / .65) ** 3); }
    // hol (st.hol): wędka wygięta i uniesiona, drży od pracy ryby
    const hol = st.hol ? .3 + .05 * Math.sin(t * 9) + .03 * Math.sin(t * 23) : 0;
    reka.userData.ustaw(st.hol ? 'wygieta' : 'prosta'); reka.userData.czubek = czubki[st.hol ? 'wygieta' : 'prosta'];
    reka.rotation.z = .04 * Math.sin(t * 1.4 + faza) + pod + rz + hol + (st.reka ?? 0);
    reka.position.y = reka.userData.pozycja0.y + (odd - 1) * 200 * s;
    // druga ręka: luźno albo wyciągnięta do przodu (st.trzyma – trzyma rybę, dłoń w dlon())
    tylnaReka.rotation.z = st.trzyma ? -1.25 + .04 * Math.sin(t * 2) : .05 * Math.sin(t * 1.4 + faza + 1);
    const okres = 2.9, f = ((t + faza) % okres) / okres;
    glowa.userData.ustaw(f > .955 ? 'mrug' : (st.mina || 'spokojny'));
  };
  const czubek = () => reka.localToWorld(reka.userData.czubek.clone());
  const dlon = () => tylnaReka.localToWorld(new THREE.Vector3((166 - 206) * s, (490 - 690) * s, 0));
  grupa.userData.wedkarz = { anim, czubek, dlon };
  return grupa;
}

// mała ryba-drobnica (płoć) – prosta karta 2D z czerwonym okiem, falujący ogon
// =====================================================================================================
// RYBY KARPIOWATE (płoć, ukleja, …) – jeden model, cechy gatunku w GATUNKI_KARP. Widok z boku, głowa w prawo.
// Projekt 1000 × 420 px, linia środkowa y = 210, ciało od ogona (u = 0, x = 190) do pyska (u = 1, x = 930).
// Wygląd wg zdjęć i opisów (Wikipedia, FishBase): płoć – czerwona tęczówka, czerwonawe płetwy brzuszne i odbytowa,
// duże łuski; ukleja – smukła, bardzo srebrna, pysk górny (żuchwa wysunięta w górę), długa płetwa odbytowa,
// płetwa grzbietowa cofnięta za nasadę płetw brzusznych.
// =====================================================================================================
const GATUNKI_KARP = {
  ploc: { H: 236, szczyt: .5, gora: 1, dol: 1, pysk: 'koncowy', luska: 15, grzbiet: '#2f4a55', bok: '#c9d5db', brzuch: '#f7f8f6', polysk: 'rgba(255,255,255,.28)',
    teczowka: '#d63a2a', pletwy: ['#7e8a86', '#9a8a7a'], czerwone: ['#e86a35', '#d2452a'], linia: .52,
    grzbietowa: [.47, .62, .62], odbytowa: [.24, .36, .42], brzuszne: .5, piersiowa: .8 },
  ukleja: { H: 150, szczyt: .58, gora: .72, dol: 1.08, pysk: 'gorny', luska: 10, grzbiet: '#4a7468', bok: '#e4ecef', brzuch: '#fbfcfc', polysk: 'rgba(255,255,255,.42)',
    teczowka: '#c9d1d6', pletwy: ['#c3cbcf', '#b7c0c4'], czerwone: ['#cfd6d9', '#bcc5c9'], linia: .62,
    grzbietowa: [.36, .45, .6], odbytowa: [.12, .34, .38], brzuszne: .5, piersiowa: .82 },
};
function profilKarp(c) {   // punkty obrysu ciała (górny profil od ogona do pyska, dolny z powrotem)
  const X = u => 190 + u * 740, pr = (u, max) => u < c.szczyt ? .3 + (max - .3) * sm01(u / c.szczyt) : max - (max - .12) * Math.pow((u - c.szczyt) / (1 - c.szczyt), 2.1);
  const gora = [], dol = [];
  for (let k = 0; k <= 24; k++) { const u = k / 24; gora.push([X(u), 210 - c.H / 2 * pr(u, c.gora)]); dol.push([X(u), 210 + c.H / 2 * pr(u, c.dol)]); }
  gora.push([X(1) + 10, 210 + (c.pysk === 'gorny' ? -c.H * .12 : -c.H * .02)]);
  return { gora, dol, pts: [...gora, ...dol.reverse()] };
}
const sm01 = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
function stworzKarpiowata(gat, { wys = .5 } = {}) {
  const c = GATUNKI_KARP[gat], s = wys / 420, O = [560, 210], kb = 100 + (licznikPostaci++ % 40) * 12, { gora, dol, pts } = profilKarp(c);
  const X = u => 190 + u * 740, yG = u => gora[Math.round(u * 24)][1], yD = u => dol[24 - Math.round(u * 24)][1];
  // ogon: wcięty (widlasty), z promieniami
  const ogon = czesc(s, ...O, [20, 40, 230, 380], [205, 210], g => {
    const h = c.H * .66, k = [[208, 210 - c.H * .15], [140, 210 - h * .55], [44, 210 - h * 1.02], [30, 210 - h * .9], [74, 210 - h * .42], [118, 210], [74, 210 + h * .42], [30, 210 + h * .9], [44, 210 + h * 1.02], [140, 210 + h * .55], [208, 210 + c.H * .15]];
    g.beginPath(); g.moveTo(...k[0]); for (let i = 1; i < k.length; i++) { const p = k[i - 1], q = k[i]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } g.lineTo(...k[k.length - 1]); g.closePath();
    const ksz = new Path2D(); ksz.moveTo(...k[0]); for (let i = 1; i < k.length; i++) { const p = k[i - 1], q = k[i]; ksz.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } ksz.lineTo(...k[k.length - 1]); ksz.closePath();
    g.fillStyle = lg(g, 30, 0, 208, 0, [[0, c.czerwone[0] === '#cfd6d9' ? c.pletwy[1] : c.pletwy[1]], [.5, c.pletwy[0]], [1, c.grzbiet]]); g.fill(ksz);
    if (gat === 'ploc') { g.save(); g.clip(ksz); g.fillStyle = 'rgba(214,82,48,.22)'; g.fillRect(20, 0, 110, 420); g.restore(); }   // płoć: czerwonawe końce płatów
    g.save(); g.clip(ksz); for (let i = 0; i < 17; i++) { const a = (-50 + i * 6.25) * D2R; g.beginPath(); g.moveTo(208, 210); g.lineTo(208 - 200 * Math.cos(a), 210 + 210 * Math.sin(a)); obrys(g, 2.2, 'rgba(36,23,38,.38)'); } g.restore();
    g.lineWidth = 7; g.strokeStyle = INK; g.stroke(ksz);
  }, { kolejnosc: 0, segX: 6 });
  // płetwa: nasada od (xa, ya) – przód – do (xb, yb) – tył; promienie odchylone do tyłu o kąt `kat` od pionu (sg: −1 w górę, +1 w dół),
  // długość promieni maleje od przodu ku tyłowi (L0 → L1), brzeg łukowaty; membrana z gradientem nasada → końce
  const fin = (xa, ya, xb, yb, sg, kat, L0, L1, n, kolory, kol, wypukly = .25, rozrzut = .3) => {
    const cz = []; for (let i = 0; i < n; i++) { const t = i / (n - 1), L = L1 + (L0 - L1) * Math.pow(1 - t, 1 + wypukly * 2), a = kat + t * rozrzut;   // brzeg lekko wklęsły (płetwy karpiowatych)
      cz.push([lerpL(xa, xb, t) - Math.sin(a) * L, lerpL(ya, yb, t) + sg * Math.cos(a) * L]); }
    const xs = [xa, xb, ...cz.map(q => q[0])], ys = [ya, yb, ...cz.map(q => q[1])];
    return czesc(s, ...O, [Math.min(...xs) - 14, Math.min(...ys) - 14, Math.max(...xs) + 14, Math.max(...ys) + 14], [xa, ya], g => {
      const yt = (ya + yb) / 2 + sg * L0 * .9;
      pletwaPromienie(g, [[xa, ya], [xb, yb]], cz, lg(g, 0, (ya + yb) / 2, 0, yt, [[0, kolory[0]], [1, kolory[1]]]), 'rgba(36,23,38,.4)', 2.2);
      g.beginPath(); g.moveTo(xa, ya); g.lineTo(...cz[0]); for (let i = 1; i < n; i++) { const p = cz[i - 1], q = cz[i]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
      g.lineTo(...cz[n - 1]); g.lineTo(xb, yb); obrys(g, 5.5); }, { kolejnosc: kol });
  };
  const lerpL = (a, b, t) => a + (b - a) * t;
  const [gd0, gd1, gdh] = c.grzbietowa, [od0, od1, odh] = c.odbytowa;
  const grzb = fin(X(gd1), yG(gd1) + 6, X(gd0), yG(gd0) + 6, -1, .5, gdh * c.H, gdh * c.H * .3, 12, c.pletwy, 1);
  const odbyt = fin(X(od1), yD(od1) - 6, X(od0), yD(od0) - 6, 1, .55, odh * c.H, odh * c.H * .35, 11, c.czerwone, 2);
  const ub = c.brzuszne, bx = X(ub), by = yD(ub) - 6;
  const brzuch = fin(bx, by, bx - c.H * .22, yD(ub - .03) - 4, 1, .75, c.H * .4, c.H * .16, 9, [c.czerwone[1], c.czerwone[0]], 3, .1);
  const cialo = czesc(s, ...O, [170, 205 - c.H * .65, 960, 215 + c.H * .65], [560, 210], g => {
    gladko(g, pts); wypelnij(g, lg(g, 0, 210 - c.H / 2, 0, 210 + c.H / 2, [[0, c.grzbiet], [.28, c.grzbiet], [.45, c.bok], [.75, c.bok], [1, c.brzuch]]));
    g.save(); gladko(g, pts); g.clip();
    // łuski cykloidalne: łuki w przesuniętych rzędach, wyraźniejsze na grzbiecie
    for (let y = 210 - c.H * .55, r = 0; y < 210 + c.H * .6; y += c.luska * .78, r++) for (let x = 200 + (r % 2) * c.luska * .55; x < X(.8); x += c.luska * 1.1) {
      const a = .13 + .16 * Math.max(0, (210 - y) / c.H + .45); g.strokeStyle = `rgba(20,38,48,${a})`; g.lineWidth = 1.8;
      g.beginPath(); g.arc(x, y, c.luska * .62, -Math.PI / 2 - 1.15, Math.PI / 2 + 1.15, true); g.stroke();
      g.strokeStyle = `rgba(255,255,255,${a * .9})`; g.lineWidth = 1.2; g.beginPath(); g.arc(x - 2.5, y, c.luska * .5, -Math.PI / 2 - .9, Math.PI / 2 + .9, true); g.stroke(); }
    g.fillStyle = lg(g, 0, 210 - c.H * .3, 0, 210 + c.H * .05, [[0, 'rgba(255,255,255,0)'], [.5, c.polysk], [1, 'rgba(255,255,255,0)']]);   // srebrny połysk boku
    g.beginPath(); g.ellipse(560, 210 - c.H * .1, 330, c.H * .16, -.03, 0, 7); g.fill();
    g.fillStyle = 'rgba(40,40,70,.16)'; g.beginPath(); g.ellipse(560, 210 + c.H * .55, 420, c.H * .2, 0, 0, 7); g.fill();
    // linia boczna: łagodnie wygięta w dół
    g.setLineDash([7, 6]); g.strokeStyle = 'rgba(30,40,45,.5)'; g.lineWidth = 2.5;
    gladko(g, [[X(.82), 210 - c.H * .12], [X(.6), 210 + c.H * (c.linia - .45)], [X(.35), 210 + c.H * (c.linia - .42)], [X(.08), 210 + c.H * .02]], false); g.stroke(); g.setLineDash([]);
    // pokrywa skrzelowa i pysk
    g.fillStyle = 'rgba(40,60,70,.14)'; g.beginPath(); g.moveTo(X(.81), 210 - c.H * .5); g.quadraticCurveTo(X(.77), 210, X(.82), 210 + c.H * .5); g.lineTo(X(1) + 20, 210 + c.H * .5); g.lineTo(X(1) + 20, 210 - c.H * .5); g.closePath(); g.fill();   // głowa bez łusek, ciemniejsza
    g.beginPath(); g.moveTo(X(.815), 210 - c.H * .38); g.quadraticCurveTo(X(.775), 210, X(.825), 210 + c.H * .42); obrys(g, 6);                           // pokrywa skrzelowa
    g.beginPath(); g.moveTo(X(.865), 210 + c.H * .02); g.quadraticCurveTo(X(.85), 210 + c.H * .22, X(.87), 210 + c.H * .38); obrys(g, 3.5, 'rgba(36,23,38,.55)');   // przedpokrywa
    g.fillStyle = 'rgba(255,180,160,.2)'; g.beginPath(); g.ellipse(X(.85), 210 + c.H * .06, 26, c.H * .26, 0, 0, 7); g.fill();
    g.beginPath(); g.arc(X(.965), 210 - c.H * .14, 4, 0, 7); wypelnij(g, INK);                                                                                // nozdrze
    if (c.pysk === 'gorny') { g.beginPath(); g.moveTo(X(1) + 8, 210 - c.H * .12); g.quadraticCurveTo(X(.95), 210 - c.H * .02, X(.92), 210 + c.H * .03); obrys(g, 6); }   // pysk górny (ukleja)
    else { g.beginPath(); g.moveTo(X(1) + 6, 210 + c.H * .02); g.quadraticCurveTo(X(.965), 210 + c.H * .1, X(.935), 210 + c.H * .08); obrys(g, 6); }
    g.restore(); gladko(g, pts); obrys(g, 10);
    g.save(); g.beginPath(); g.rect(150, 210 + c.H * .12, 820, c.H); g.clip(); gladko(g, pts); obrys(g, 13); g.restore();   // grubszy kontur od spodu (strona cienia)
    // oko: tęczówka gatunku, źrenica osobno (patrzy)
    const ex = X(.905), ey = 210 - c.H * (c.pysk === 'gorny' ? .06 : .1), er = c.H * (gat === 'ukleja' ? .13 : .13);
    g.beginPath(); g.arc(ex, ey, er, 0, 7); wypelnij(g, lg(g, ex, ey - er, ex, ey + er, [[0, '#ffffff'], [.35, c.teczowka], [1, c.teczowka]])); obrys(g, 6);
  }, { kolejnosc: 4, segX: 24 });
  const pp = c.piersiowa, px = X(pp), py = 210 + c.H * .3;   // piersiowa: smukły wachlarz za pokrywą skrzelową, skierowany w tył i w dół
  const piers = fin(px + 6, py - c.H * .06, px, py + c.H * .1, 1, 1.4, c.H * .55, c.H * .24, 9, gat === 'ukleja' ? ['#c9d2d6', '#e8edef'] : ['#e0784a', '#f2b48a'], 5, .15, -.8);
  const ex = X(.905), ey = 210 - c.H * (c.pysk === 'gorny' ? .06 : .1), er = c.H * (gat === 'ukleja' ? .062 : .065);
  const zr = czesc(s, ...O, [ex - 30, ey - 30, ex + 30, ey + 30], [ex, ey], g => { g.beginPath(); g.arc(ex + 2, ey, er, 0, 7); wypelnij(g, '#0d0910'); g.beginPath(); g.arc(ex - er * .3, ey - er * .35, er * .3, 0, 7); wypelnij(g, 'rgba(255,255,255,.9)'); }, { kolejnosc: 6 });
  const grupa = zloz([ogon, grzb, odbyt, brzuch, cialo, piers, zr], kb, { T: c.H * .2, glowa: { x: ex - er * 3, D: er * 1.5 } }), faza = (globalThis.losuj ?? Math.random)() * 6;
  const anim = (t, st = {}) => {
    const w = 9 * (st.tempo ?? 1), ph = faza, geo = cialo.geometry.attributes.position, b0 = cialo.userData.geo0, L = 740 * s;
    const fala = x => { const u = Math.min(1, Math.max(0, (x + 370 * s) / L)); return wys * .018 * Math.pow(1 - u, 2) * Math.sin(w * t + ph - (1 - u) * 2.4); };
    for (let i = 0; i < geo.count; i++) geo.array[i * 3 + 1] = b0[i * 3 + 1] + fala(b0[i * 3] + cialo.position.x);
    geo.needsUpdate = true;
    ogon.position.y = ogon.userData.pozycja0.y + fala(ogon.position.x); ogon.rotation.z = .22 * Math.sin(w * t + ph - 2.4);
    grzb.position.y = grzb.userData.pozycja0.y + fala(grzb.position.x) * .6; odbyt.position.y = odbyt.userData.pozycja0.y + fala(odbyt.position.x) * .6;
    piers.rotation.z = .3 * Math.sin(w * .5 * t + ph) - .1; brzuch.rotation.z = .1 * Math.sin(w * .45 * t + ph + 1);
    zr.position.x = zr.userData.pozycja0.x + .006 * wys * Math.sin(t * .7 + ph);
  };
  grupa.userData.okon = { wys, anim };
  return grupa;
}
function lg2([a, b]) { return `${a}`; }
export const stworzPlotke = o => stworzKarpiowata('ploc', o);
export const stworzUkleje = o => stworzKarpiowata('ukleja', o);

// narzędzia rysunkowe dla innych bibliotek assetów (przynety.js itd.) – ten sam kontur i cieniowanie
export const narzedzia = { gladko, obrys, wypelnij, lg, czesc, odmiany, zloz, bryla3: (...a) => bryla3(...a), matPostaci: (...a) => matPostaci(...a), nowyNumer: () => 100 + (licznikPostaci++ % 40) * 12 };

// =====================================================================================================
// OKOŃ 3D (Perca fluviatilis) – PRAWDZIWA BRYŁA jak szczupak: ciało z przekrojów (profil wzięty z rysunku okonia 2D, OKON_CIALO,
// więc bohater wygląda tak samo), tekstura malowana dookoła ciała, oczy-kule, płetwy-płaty.
// Anatomia (FishBase, Wikipedia): ciało wysokie, bocznie spłaszczone, garb za głową; DWIE płetwy grzbietowe – pierwsza kolczasta
// z czarną plamą w TYLNEJ części, druga miękka; 5–9 ciemnych pionowych pręg (część w kształcie Y); grzbiet oliwkowy, boki
// zielonkawożółte, brzuch biały; płetwy brzuszne i odbytowa pomarańczowoczerwone; pokrywa skrzelowa z kolcem; oko złotopomarańczowe.
// Układ: głowa w +x, grzbiet +y, prawy bok +z. TL = 1,7 × wys (wys = wysokość projektu okonia 2D, zgodnie z okon()).
// =====================================================================================================
const OKON3D_PRZEKROJE = [[0, .042, .019, -.006, 2.3], [.03, .05, .021, -.007, 2.3], [.07, .068, .029, -.006, 2.3], [.12, .09, .038, -.001, 2.3],
  [.2, .121, .051, .005, 2.3], [.3, .153, .064, .012, 2.3], [.42, .177, .074, .018, 2.3], [.55, .187, .079, .021, 2.3], [.66, .181, .077, .019, 2.3],
  [.75, .162, .074, .017, 2.3], [.82, .14, .07, .015, 2.4], [.88, .108, .058, .007, 2.5], [.93, .074, .043, .0, 2.6], [.97, .04, .025, -.009, 2.5], [1, .012, .008, -.012, 2.3]];
function profilRyby(P) {   // interpolacja monotoniczna (Fritsch–Carlson) kolumn h, w, yc, n
  const n = P.length, T = [];
  for (let j = 1; j <= 4; j++) { const d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][j] - P[i][j]) / (P[i + 1][0] - P[i][0]));
    for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2);
    for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b; if (h > 9) { const t = 3 / Math.sqrt(h); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; } }
    T.push(m); }
  return u => { let i = 1; while (i < n - 1 && u > P[i][0]) i++;
    const a = P[i - 1], b = P[i], dx = b[0] - a[0], t = Math.min(1, Math.max(0, (u - a[0]) / dx)), t2 = t * t, t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
    return [1, 2, 3, 4].map((j, k) => h00 * a[j] + h10 * dx * T[k][i - 1] + h01 * b[j] + h11 * dx * T[k][i]); };
}
function teksturaOkonia() {
  const W = 2048, H = 640, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const X = u => u * W, Y = v => v * H;   // u: 0 trzon ogona → 1 pysk; v: 0 grzbiet, .5 bok, 1 brzuch
  g.fillStyle = lg(g, 0, 0, 0, H, [[0, '#2c4116'], [.16, '#4f6b20'], [.34, '#8e9a36'], [.48, '#c9be58'], [.62, '#e6d996'], [.76, '#f4ecc8'], [1, '#fcf8ea']]); g.fillRect(0, 0, W, H);
  // drobne łuski ctenoidalne
  g.lineWidth = 1.4; for (let y = 6, r = 0; y < Y(.8); y += 10, r++) for (let x = (r % 2) * 7; x < X(.8); x += 14) { g.strokeStyle = `rgba(30,38,8,${.16 * (1 - y / Y(.85))})`; g.beginPath(); g.arc(x, y, 7, .35, Math.PI - .35); g.stroke(); }
  // 6 ciemnych pręg od grzbietu ku brzuchowi (część Y), gasną w dół
  for (const [u, sz, y] of [[.157, .022, 1], [.27, .026, 0], [.39, .028, 1], [.51, .028, 0], [.62, .026, 1], [.73, .02, 0]]) {
    const x = X(u), w = sz * W; g.fillStyle = lg(g, 0, 0, 0, Y(.72), [[0, 'rgba(20,26,8,.92)'], [.55, 'rgba(24,30,10,.72)'], [1, 'rgba(28,34,12,0)']]); g.beginPath();
    if (y) { g.moveTo(x - w * 1.5, 0); g.lineTo(x - w * .45, 0); g.lineTo(x, Y(.13)); g.lineTo(x + w * .45, 0); g.lineTo(x + w * 1.5, 0); g.lineTo(x + w * .45, Y(.3)); g.quadraticCurveTo(x + w * .2, Y(.55), x, Y(.72)); g.quadraticCurveTo(x - w * .7, Y(.5), x - w * .45, Y(.3)); }
    else { g.moveTo(x - w, 0); g.lineTo(x + w, 0); g.lineTo(x + w * .4, Y(.38)); g.quadraticCurveTo(x + w * .1, Y(.58), x, Y(.7)); g.quadraticCurveTo(x - w * .6, Y(.52), x - w * .55, Y(.36)); }
    g.closePath(); g.fill(); }
  // linia boczna (łuk równoległy do grzbietu)
  g.setLineDash([12, 8]); g.strokeStyle = 'rgba(35,40,15,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(.01), Y(.47)); g.bezierCurveTo(X(.3), Y(.36), X(.55), Y(.3), X(.79), Y(.3)); g.stroke(); g.setLineDash([]);
  // głowa: gładka, pokrywa skrzelowa (łuk), przedpokrywa, kolec pokrywy, policzek złocisty
  g.fillStyle = 'rgba(60,70,20,.14)'; g.beginPath(); g.moveTo(X(.805), 0); g.bezierCurveTo(X(.77), Y(.35), X(.77), Y(.7), X(.81), Y(1)); g.lineTo(W, H); g.lineTo(W, 0); g.closePath(); g.fill();
  g.fillStyle = 'rgba(230,170,60,.22)'; g.beginPath(); g.ellipse(X(.86), Y(.6), 90, Y(.16), 0, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(X(.81), Y(.08)); g.bezierCurveTo(X(.775), Y(.38), X(.78), Y(.7), X(.815), Y(.95)); g.stroke();
  g.strokeStyle = 'rgba(36,23,38,.55)'; g.lineWidth = 4; g.beginPath(); g.moveTo(X(.865), Y(.42)); g.bezierCurveTo(X(.85), Y(.58), X(.855), Y(.72), X(.87), Y(.86)); g.stroke();
  g.fillStyle = '#d6c690'; g.beginPath(); g.moveTo(X(.79), Y(.4)); g.lineTo(X(.755), Y(.45)); g.lineTo(X(.79), Y(.5)); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  // pysk: szeroka szczelina paszczy, dolna szczęka
  const yp = Y(.6); g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(X(.905), yp + 10); g.bezierCurveTo(X(.94), yp + 4, X(.975), yp - 4, X(1), yp - 6); g.stroke();
  g.strokeStyle = 'rgba(36,23,38,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(X(.915), yp + 34); g.bezierCurveTo(X(.95), yp + 30, X(.98), yp + 20, X(1), yp + 14); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(X(.965), Y(.36), 5, 0, 7); g.fill(); g.beginPath(); g.arc(X(.952), Y(.34), 4, 0, 7); g.fill();   // nozdrza
  // ciemniejszy grzbiet, jaśniejszy czubek pyska
  g.fillStyle = lg(g, 0, 0, 0, Y(.12), [[0, 'rgba(20,28,8,.45)'], [1, 'rgba(20,28,8,0)']]); g.fillRect(0, 0, W, Y(.12));
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}
// OKOŃ 3D v2 (12.2026): wspólna bryła gatunków (stworzKarpiowata3D, RYBY_V2.okon). Poprzednia wersja: atlas3d/wzory/ryby_v1/postacie.js. TL ≈ 1,7 × wys.
export function stworzOkonia3D({ wys = .6 } = {}) {
  const grupa = stworzKarpiowata3D('okon', { wys }), A = grupa.userData.anat, Lb = A.Lb; A.pecherz = { x: 0, y: .05 * Lb, w: .36 * Lb, h: .075 * Lb };
  return grupa;
}

// =====================================================================================================
// SANDACZ 3D (Sander lucioperca) – wersja 2 (12.2026): bryła, płetwy i ruch jak u pozostałych gatunków (stworzKarpiowata3D, GATUNKI_KARP.sandacz),
// obrys i płetwy = średnia z 4 prostych zdjęć prawdziwych ryb (narzedzia/obrys_sandacz.py). Stary model: atlas3d/wzory/sandacz_v1/.
// Anatomia (FishBase, Wikipedia, zdjęcia): paszcza sięga za oko, w szczękach kły, oko duże i „szkliste”; dwie płetwy grzbietowe – pierwsza kolczasta,
// obie i ogon z rzędami ciemnych plamek; grzbiet oliwkowy, boki złotawosrebrne, 8–12 nieregularnych ciemnych pasów rozpadających się na plamy, brzuch biały.
// Malowanie w prawdziwych współrzędnych ryby: u (0 trzon → 1 pysk), y (ułamek długości ciała nad osią) – PT(u, y) przelicza na teksturę.
function teksturaSandacza(c, przekroj) {
  const W = 4096, H = 1280, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  let z = 7; const los = () => (z = (z * 48271) % 2147483647) / 2147483647, X = u => u * W, Y = v => v * H;
  const PT = (u, y) => { const [h, , yc, n] = przekroj(Math.min(1, Math.max(0, u))), q = Math.max(-1, Math.min(1, (y - yc) / h)); return [u * W, Math.acos(Math.sign(q) * Math.pow(Math.abs(q), n / 2)) / Math.PI * H]; };
  const krz = (pts, zamk) => { const p = pts.map(q => PT(...q)); g.beginPath(); g.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(...p[p.length - 1]); if (zamk) g.closePath(); };
  // 1. przeciwcień: oliwkowy grzbiet → złotawy bok → srebro → biały brzuch
  g.fillStyle = lg(g, 0, 0, 0, H, [[0, '#3a3a2a'], [.13, '#524f39'], [.25, '#716b4b'], [.36, '#918a65'], [.46, '#aea788'], [.56, '#c5c1ae'], [.68, '#d6d4ca'], [.82, '#e4e2da'], [1, '#ebe8e0']]); g.fillRect(0, 0, W, H);
  // 2. pasy: nieregularne, u góry szersze, przerwane nad linią boczną, niżej same plamy (jak na zdjęciach żywych ryb)
  { const pc = document.createElement('canvas'); pc.width = W; pc.height = H; const gp = pc.getContext('2d');
    const plama = (u, v, ru, rv, a) => { for (let k = 0; k < 46; k++) { const t = los() * 6.283, r = Math.sqrt(los()); gp.fillStyle = `rgba(34,36,22,${a * (.5 + .5 * los())})`; gp.beginPath(); gp.ellipse(X(u + Math.cos(t) * r * ru), Y(v + Math.sin(t) * r * rv), 13 + 13 * los(), 15 + 17 * los(), los() * 3, 0, 7); gp.fill(); } };
    const pasy = [[.05, .8], [.115, .7], [.185, 1], [.25, 1.15], [.315, .75], [.385, 1.2], [.46, .95], [.53, 1.15], [.595, .7], [.655, 1.05]];
    pasy.forEach(([u, s], i) => { const w = .0085 * s, sk = .012 * Math.sin(i * 2.1); plama(u, .05, w * 1.5, .07, .17); plama(u + sk * .3, .17, w * 1.35, .085, .21 * s); plama(u + sk * .6, .28, w * 1.2, .07, .2 * s); plama(u + sk * .8, .35, w * .8, .04, .11);
      if (i % 3 !== 1) plama(u + sk + .01 * (i % 2 ? 1 : -1), .435, w * 1.25, .055, .15 * s); if (s > 1.1) plama(u + sk, .54, w, .05, .1); });
    g.filter = 'blur(6px)'; g.drawImage(pc, 0, 0); g.filter = 'none'; }
  g.fillStyle = lg(g, 0, 0, X(.1), 0, [[0, 'rgba(135,132,106,.85)'], [.35, 'rgba(135,132,106,.5)'], [1, 'rgba(135,132,106,0)']]); g.fillRect(0, 0, X(.1), H);   // trzon przechodzi w barwę płetwy ogonowej (bez szwu)
  // 3. łuski ktenoidalne: ok. 90 w linii bocznej (FishBase: 80–97), tułów od trzonu do pokrywy skrzelowej; brzeg łuski ciemniejszy, środek z połyskiem
  { const gl = .7, dx = X(gl) / 90, dy = dx * 1.02;
    for (let r = 0, y = 2; y < Y(.93); y += dy, r++) for (let x = (r % 2) * dx / 2; x < X(gl + .02); x += dx) { const v = y / H, a = .3 * (1 - Math.max(0, v - .45) * 1.35); if (a < .03) continue;
      g.strokeStyle = `rgba(38,40,20,${a})`; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, dx * .56, dy * .6, 0, Math.PI / 2 + .4, Math.PI * 1.5 - .4); g.stroke();
      g.fillStyle = `rgba(255,248,200,${.1 + .13 * los() * (v > .2 && v < .62 ? 1.4 : .5)})`; g.beginPath(); g.ellipse(x + dx * .08, y, dx * .3, dy * .34, 0, 0, 7); g.fill(); } }
  for (let i = 0; i < 700; i++) { const v = Math.pow(los(), 1.5) * .34; g.fillStyle = `rgba(34,34,20,${.1 + .2 * los()})`; g.beginPath(); g.ellipse(X(los() * .72), Y(v), 4 + 6 * los(), 3 + 4 * los(), los() * 3, 0, 7); g.fill(); }
  // 4. linia boczna: łagodny łuk równoległy do grzbietu, biegnie aż na ogon
  { const lin = u => { const [h, , yc] = przekroj(u); return yc + h * (.02 + .4 * Math.min(1, u / .5)); };
    for (let u = .005; u < .695; u += .0052) { g.lineWidth = 4.5; g.strokeStyle = 'rgba(40,42,24,.6)'; g.beginPath(); g.moveTo(...PT(u, lin(u) - .0012)); g.lineTo(...PT(u + .0032, lin(u + .0032) + .0006)); g.stroke(); } }
  // 5. głowa: bez łusek, od góry ciemna, policzek perłowy z lekkim różem, pokrywa i przedpokrywa skrzelowa, promienie podskrzelowe
  const OP = [[.735, .106], [.716, .08], [.703, .045], [.697, .012], [.706, -.018], [.728, -.044], [.76, -.06], [.8, -.066]];
  const glowa = () => { krz(OP); const [x1, y1] = PT(.8, -.066); g.lineTo(x1, y1); g.lineTo(X(.82), H); g.lineTo(W, H); g.lineTo(W, 0); g.lineTo(X(.745), 0); g.closePath(); };
  g.save(); glowa(); g.clip();
  g.fillStyle = lg(g, 0, 0, 0, H, [[0, '#403d2c'], [.2, '#59533c'], [.33, '#7d745a'], [.44, '#a39a80'], [.56, '#bdb4a2'], [.72, '#d2cabd'], [1, '#e4ddd2']]); g.fillRect(0, 0, W, H);
  g.fillStyle = lg(g, X(.9), 0, W, 0, [[0, 'rgba(150,112,92,0)'], [1, 'rgba(138,98,80,.42)']]); g.fillRect(X(.9), 0, X(.1), H);   // pysk cieplejszy, różowawy
  { const [px, py] = PT(.755, .01); g.fillStyle = rg(g, px, py, 5, px, py, 190, [[0, 'rgba(226,206,120,.5)'], [1, 'rgba(226,206,120,0)']]); g.fillRect(px - 200, py - 200, 400, 400); }   // złoty połysk pokrywy skrzelowej
  krz([[.79, .052], [.776, .025], [.777, -.012], [.795, -.042], [.83, -.052], [.862, -.04], [.878, -.018], [.872, .008], [.845, .035], [.815, .052], [.79, .052]], true); g.fillStyle = 'rgba(222,214,206,.42)'; g.fill();   // policzek
  for (let i = 0; i < 260; i++) { const u = .72 + los() * .24, y = .02 + los() * .1; const [x0, y0] = PT(u, y); g.fillStyle = `rgba(44,40,26,${.12 + .22 * los()})`; g.beginPath(); g.ellipse(x0, y0, 4 + 8 * los(), 4 + 7 * los(), 0, 0, 7); g.fill(); }
  g.lineCap = 'round';
  krz([[.798, .06], [.783, .03], [.778, .002], [.783, -.028], [.803, -.052], [.835, -.06]]); g.strokeStyle = 'rgba(48,34,34,.62)'; g.lineWidth = 9; g.stroke();   // przedpokrywa
  krz([[.792, .058], [.776, .03], [.771, 0], [.777, -.032], [.798, -.058]]); g.strokeStyle = 'rgba(255,250,232,.45)'; g.lineWidth = 7; g.stroke();
  for (let k = 0; k < 10; k++) { const t = k / 9, u = .782 - .009 * Math.sin(t * Math.PI) + .012 * t, y = .034 - .078 * t; g.strokeStyle = 'rgba(48,34,34,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(...PT(u, y)); g.lineTo(...PT(u - .005, y - .002)); g.stroke(); }   // ząbki przedpokrywy
  for (let k = 0; k < 4; k++) { krz([[.725 + k * .012, -.028 - k * .007], [.75 + k * .012, -.047 - k * .005], [.79 + k * .012, -.059 - k * .002]]); g.strokeStyle = 'rgba(70,48,44,.38)'; g.lineWidth = 5; g.stroke(); }   // promienie podskrzelowe
  // paszcza: duża, kąt za tylną krawędzią oka; górna warga z płytką kości szczękowej, jaśniejsza dolna szczęka
  krz([[.999, -.004], [.965, -.0125], [.93, -.021], [.9, -.029], [.88, -.036], [.868, -.03], [.87, -.017], [.888, -.01], [.92, -.002], [.96, .007], [.999, .006]], true); g.fillStyle = lg(g, 0, PT(.93, .01)[1], 0, PT(.89, -.036)[1], [[0, 'rgba(120,102,82,.9)'], [1, 'rgba(176,156,134,.9)']]); g.fill(); g.strokeStyle = 'rgba(50,34,30,.6)'; g.lineWidth = 6; g.stroke();
  krz([[1, -.004], [.965, -.0125], [.93, -.021], [.9, -.029], [.879, -.037], [.872, -.037]]); g.strokeStyle = INK; g.lineWidth = 27; g.stroke();
  krz([[.99, -.016], [.95, -.026], [.91, -.037], [.88, -.045]]); g.strokeStyle = 'rgba(255,248,238,.6)'; g.lineWidth = 9; g.stroke();
  for (const [u, y] of [[.953, .021], [.941, .026]]) { g.fillStyle = INK; g.beginPath(); g.ellipse(...PT(u, y), 9, 11, 0, 0, 7); g.fill(); }   // dwa nozdrza
  g.restore();
  krz(OP); g.strokeStyle = INK; g.lineWidth = 13; g.stroke();   // brzeg pokrywy skrzelowej
  g.fillStyle = 'rgba(40,30,24,.5)'; g.beginPath(); g.ellipse(...PT(.688, .006), 16, 60, 0, 0, 7); g.fill();   // cień za pokrywą (nasada piersiowej)
  // 6. grzbiet i trzon: miękkie przejście w płetwę ogonową
  g.fillStyle = lg(g, 0, 0, 0, Y(.1), [[0, 'rgba(28,30,16,.4)'], [1, 'rgba(28,30,16,0)']]); g.fillRect(0, 0, X(.74), Y(.1));
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}
export function stworzSandacza3D({ wys = .5 } = {}) {   // TL ≈ 3,5 × wys (wys jak u szczupaka); interfejs jak dotąd: userData.anat (pęcherz, pysk, oko), userData.okon.anim(t, st)
  const grupa = stworzKarpiowata3D('sandacz', { wys }), A = grupa.userData.anat, Lb = A.Lb, x0 = -Lb * .5;
  A.pecherz = { x: x0 + .5 * Lb, y: .055 * Lb, w: .36 * Lb, h: .05 * Lb };
  const bialy = new THREE.MeshLambertMaterial({ color: '#fffaf0', emissive: '#cfc8b8' }); bialy.userData.jasnosc = 1; bialy.customProgramCacheKey = () => 'zebySandacza';
  const kiel = new THREE.ConeGeometry(.0022 * Lb, .0095 * Lb, 6);   // kły: górne w dół, dolne w górę, przy zamkniętej paszczy widać końce
  for (const sg of [1, -1]) for (const [u, y, znak] of [[.984, -.0135, -1], [.973, -.0065, 1]]) { const p = A.naBoku(u, y, .0004), m = new THREE.Mesh(kiel, bialy); m.position.set(p.x, p.y, sg * p.z); if (znak < 0) m.rotation.x = Math.PI; m.layers.set(POSTACIE); m.renderOrder = grupa.children[0].renderOrder; m.userData.z0 = m.position.z; A.przyGlowie.push(m); grupa.add(m); }
  return grupa;
}


// =====================================================================================================
// WĘDKARZ „EKSPERT” 3D – ta sama postać co stworzWedkarza (stałe cechy: krótka siwiejąca broda, krzaczaste brwi, zielona czapka
// z daszkiem i naszywką ryby, kamizelka khaki z kieszeniami na czerwonej flanelowej koszuli, oliwkowe wodery z szelkami;
// zimą czerwona kurtka i czapka z pomponem), zbudowana z brył (kapsuły, kule, rurki) z obrysem tuszem (odwrócona otoczka).
// Układ: stopy w y = 0, przodem do +z, wędka w prawej ręce (strona +x). API jak stworzWedkarza: userData.wedkarz = { anim, czubek, dlon },
// anim(t, { mina, glowa, podrywanie, rzut, hol, trzyma, reka }).
// =====================================================================================================
const TEX_KOLOR = {};
function texKolor(k) { if (!TEX_KOLOR[k]) { const cv = document.createElement('canvas'); cv.width = cv.height = 4; const g = cv.getContext('2d'); g.fillStyle = k; g.fillRect(0, 0, 4, 4); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; TEX_KOLOR[k] = t; } return TEX_KOLOR[k]; }
function bryla3(geo, kolor, gr, { map, tusz = true } = {}) {
  const m = new THREE.Mesh(geo, matPostaci(map || texKolor(kolor))); m.layers.set(POSTACIE);
  if (tusz) { const om = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, toneMapped: false });
    om.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed += normalize(normal) * ${gr.toFixed(5)};`); };
    om.customProgramCacheKey = () => 'otoczkaW' + gr.toFixed(5);
    const o = new THREE.Mesh(geo, om); o.layers.set(POSTACIE); o.userData.otoczka = true; m.add(o); }
  return m;
}
// kapsuła między punktami a i b (Vector3), promień r
function odcinek3(a, b, r, kolor, gr, opt) { const d = b.clone().sub(a), L = d.length();
  const m = bryla3(new THREE.CapsuleGeometry(r, Math.max(.0001, L), 6, 14), kolor, gr, opt);
  m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m; }
function teksturaTulowia(zima) {
  const W = 512, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  // u: obwód (0 = tył, .5 = przód), v: 0 góra → 1 dół
  if (zima) { g.fillStyle = '#c63a28'; g.fillRect(0, 0, W, H); for (const y of [60, 100, 140, 180, 220]) { g.strokeStyle = 'rgba(70,10,10,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.fillStyle = '#d8dde0'; g.fillRect(0, 150, W, 14); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); }
  else {
    g.fillStyle = '#b8352c'; g.fillRect(0, 0, W, H);   // flanela w kratę
    g.strokeStyle = 'rgba(70,15,15,.45)'; g.lineWidth = 6; for (let x = 0; x < W; x += 28) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 28) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    // kamizelka khaki: wszędzie poza pasem z przodu (rozpięta)
    g.fillStyle = '#ab9c68'; g.fillRect(0, 0, W * .43, H); g.fillRect(W * .57, 0, W * .43, H);
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(W * .43, 0); g.lineTo(W * .43, H); g.moveTo(W * .57, 0); g.lineTo(W * .57, H); g.stroke();
    for (const x of [W * .34, W * .62]) { g.fillStyle = '#968856'; g.fillRect(x, 120, 42, 50); g.strokeRect(x, 120, 42, 50); g.beginPath(); g.moveTo(x, 132); g.lineTo(x + 42, 132); g.stroke(); }   // kieszenie
    g.fillStyle = '#968856'; g.fillRect(W * .35, 60, 34, 34); g.strokeRect(W * .35, 60, 34, 34);
    // śliniak woderów i szelki
    g.fillStyle = '#5f6b3c'; g.fillRect(W * .4, 190, W * .2, 66); g.strokeRect(W * .4, 190, W * .2, 66);
    g.fillStyle = '#3d4526'; for (const x of [W * .44, W * .56]) g.fillRect(x - 6, 0, 12, 192); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const lerp = (a, b, t) => a + (b - a) * t;
// ---- narzędzia postaci skórowanych: jedna ciągła powierzchnia na kościach + jeden kontur (odwrócona otoczka na tym samym szkielecie) ----
function skora(geo, map, kosci, gr, rodzic) {
  const m = new THREE.SkinnedMesh(geo, matPostaci(map)); m.layers.set(POSTACIE); m.frustumCulled = false; rodzic.add(m);
  const om = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, toneMapped: false });
  om.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed += normalize(normal) * ${gr.toFixed(5)};`); };
  om.customProgramCacheKey = () => 'otoczkaSk' + gr.toFixed(5);
  const o = new THREE.SkinnedMesh(geo, om); o.layers.set(POSTACIE); o.frustumCulled = false; o.userData.otoczka = true; rodzic.add(o);
  return { m, o, wiaz: () => { const sk = new THREE.Skeleton(kosci); m.bind(sk); o.bind(sk, m.bindMatrix); } };
}
// rurka wzdłuż osi -y (od punktu p0 w dół), promienie r(d) i wagi kości w(d) → [i0, i1, w1]; zaokrąglony koniec górny
function rurka(p0, dl, r, wagi, NT = 18, NU = 26) {
  const poz = [], uv = [], si = [], sw = [], idx = [];
  const pierscien = (d, rr, v) => { for (let j = 0; j <= NT; j++) { const th = j / NT * Math.PI * 2;
    poz.push(p0.x + Math.cos(th) * rr, p0.y - d, p0.z + Math.sin(th) * rr); uv.push(j / NT, v); const [a, b, w] = wagi(d); si.push(a, b, 0, 0); sw.push(1 - w, w, 0, 0); } };
  const r0 = r(0), NK = 6;
  for (let k = 0; k < NK; k++) { const f = k / NK, a = (1 - f) * Math.PI / 2; pierscien(-Math.sin(a) * r0, Math.cos(a) * r0 + .0001, 1); }   // kopułka u góry
  for (let i = 0; i <= NU; i++) { const d = dl * i / NU; pierscien(d, r(d), 1 - i / NU); }
  for (const [k, z] of [[.8, .003], [.4, .004], [0, .004]]) pierscien(dl * (1 + z), r(dl) * k + .0001, 0);   // zamknięty koniec (nie widać wnętrza rękawa)
  const rzedy = NK + NU + 4;
  for (let i = 0; i < rzedy - 1; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j, b = a + NT + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const przejscie = (d, a, b) => sm((d - a) / (b - a));
// powierzchnia z siatki punktów f(i/NU, j/NV) → [x, y, z]; zawin: kolumny domknięte (normalne bez szwu)
function siatka(f, NU, NV, zawin = false, odwroc = false) {
  const poz = [], uv = [], idx = []; for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { poz.push(...f(i / NU, j / NV)); uv.push(j / NV, i / NU); }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; if (odwroc) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (zawin) { const n = g.attributes.normal, v = new THREE.Vector3(), w = new THREE.Vector3(); for (let i = 0; i <= NU; i++) { const a = i * (NV + 1), b = a + NV; v.fromBufferAttribute(n, a).add(w.fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } }
  return g; }
// rurka o zmiennej grubości wzdłuż krzywej (brwi, wąs, usta): r(f) = promień, sp = spłaszczenie w osi z
function pasmo(krzywa, r, NU = 18, NV = 10, sp = 1) { return siatka((f, h) => { const c = krzywa.getPoint(f), t = krzywa.getTangent(f), n = new THREE.Vector3(-t.y, t.x, 0).normalize(), a = h * Math.PI * 2, R = r(f); return [c.x + n.x * Math.cos(a) * R, c.y + n.y * Math.cos(a) * R, c.z + Math.sin(a) * R * sp]; }, NU, NV, true, true); }
function teksturaTulowia3(zima, H, y0, y1, badacz = false) {
  const W = 1024, Hc = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = Hc; const g = cv.getContext('2d');
  const Y = y => (1 - (y - y0) / (y1 - y0)) * Hc, U = u => u * W;   // u: obwód (przód = .25), y: wysokość w ułamkach H
  const krata = (x0, x1, ya, yb, k1, k2) => { g.fillStyle = k1; g.fillRect(x0, ya, x1 - x0, yb - ya); g.strokeStyle = k2; g.lineWidth = 7;
    for (let x = x0; x < x1; x += 30) { g.beginPath(); g.moveTo(x, ya); g.lineTo(x, yb); g.stroke(); } for (let y = ya; y < yb; y += 30) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); } };
  if (badacz) {   // badacz (RN05, lata 50.): jasna koszula khaki z dwiema kieszeniami na piersi, bez kamizelki
    g.fillStyle = '#d8d0b2'; g.fillRect(0, 0, W, Hc);
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(U(.25), Y(.53)); g.lineTo(U(.25), Y(.78)); g.stroke();
    for (const u of [.17, .29]) { g.fillStyle = '#c4bb98'; g.fillRect(U(u), Y(.72), 52, Y(.66) - Y(.72)); g.strokeRect(U(u), Y(.72), 52, Y(.66) - Y(.72)); }
  } else if (zima) {
    g.fillStyle = '#c63a28'; g.fillRect(0, 0, W, Hc);
    for (let y = .6; y < .76; y += .028) { g.strokeStyle = 'rgba(80,10,10,.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(W, Y(y)); g.stroke(); }
    g.fillStyle = '#d8dde0'; g.fillRect(0, Y(.66), W, 12);
    g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(U(.25), Y(.78)); g.lineTo(U(.25), Y(.56)); g.stroke();
  } else {
    krata(0, W, 0, Hc, '#b8352c', 'rgba(70,15,15,.42)');                                 // flanela
    // kamizelka khaki od pasa do barków, rozpięta z przodu (pas koszuli u = .228–.272), wycięcia na ramiona na bokach
    // barki zamknięte: przód i tył łączą się na górze barku, wycięcie na rękę to owal na boku (u = 0 i .5), schowany pod rękawem
    const kam = () => { g.beginPath(); g.moveTo(U(.272), Y(.53)); g.lineTo(U(.272), Y(.745)); g.quadraticCurveTo(U(.29), Y(.78), U(.34), Y(.787)); g.lineTo(U(1.16), Y(.787)); g.quadraticCurveTo(U(1.21), Y(.78), U(1.228), Y(.745)); g.lineTo(U(1.228), Y(.53)); g.closePath(); };
    g.fillStyle = '#ab9c68'; g.strokeStyle = '#6f6440'; g.lineWidth = 7; g.lineJoin = 'round'; kam(); g.fill(); g.stroke(); g.save(); g.translate(-W, 0); kam(); g.fill(); g.stroke(); g.restore();
    g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(U(.272), Y(.53)); g.lineTo(U(.272), Y(.745)); g.moveTo(U(.228), Y(.53)); g.lineTo(U(.228), Y(.745)); g.stroke();
    g.lineWidth = 3; g.strokeStyle = 'rgba(80,70,40,.6)'; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(U(.262), Y(.54)); g.lineTo(U(.262), Y(.735)); g.moveTo(U(.238), Y(.54)); g.lineTo(U(.238), Y(.735)); g.stroke(); g.setLineDash([]);
    g.strokeStyle = INK; g.lineWidth = 4;
    for (const u of [.135, .29]) { g.fillStyle = '#968856'; g.fillRect(U(u), Y(.63), 70, Y(.565) - Y(.63)); g.strokeRect(U(u), Y(.63), 70, Y(.565) - Y(.63)); g.beginPath(); g.moveTo(U(u), Y(.615)); g.lineTo(U(u) + 70, Y(.615)); g.stroke(); }
    for (const u of [.16, .29]) { g.fillStyle = '#968856'; g.fillRect(U(u), Y(.71), 50, Y(.67) - Y(.71)); g.strokeRect(U(u), Y(.71), 50, Y(.67) - Y(.71)); }
    g.fillStyle = '#e8e2c8'; g.beginPath(); g.ellipse(U(.18) + 12, Y(.725), 14, 8, 0, 0, 7); g.fill(); g.stroke();   // naszywka-rybka na kamizelce
    for (const [u, y, w] of [[.135, .63, 70], [.29, .63, 70], [.16, .71, 50], [.29, .71, 50]]) { const x = U(u), h = w * .3; g.fillStyle = 'rgba(50,40,20,.28)'; g.fillRect(x, Y(y) + h, w, 5); g.fillStyle = '#b3a36e'; g.strokeStyle = INK; g.lineWidth = 4;   // patki kieszeni z napą
      g.beginPath(); g.moveTo(x - 3, Y(y)); g.lineTo(x + w + 3, Y(y)); g.lineTo(x + w + 3, Y(y) + h * .7); g.lineTo(x + w / 2, Y(y) + h * 1.15); g.lineTo(x - 3, Y(y) + h * .7); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#5d5436'; g.beginPath(); g.arc(x + w / 2, Y(y) + h * .55, 3.6, 0, 7); g.fill(); }
    for (let y = .735; y > .54; y -= .032) { g.fillStyle = '#f0e6d0'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(U(.25), Y(y), 5, 0, 7); g.fill(); g.stroke(); }   // guziki koszuli
    g.fillStyle = 'rgba(50,10,10,.28)'; g.fillRect(U(.228), Y(.745), 9, Y(.53) - Y(.745)); g.fillRect(U(.272) - 9, Y(.745), 9, Y(.53) - Y(.745));   // cień kamizelki na koszuli
    // kołnierzyk koszuli (V z przodu)
    g.fillStyle = '#f1ede2'; g.beginPath(); g.moveTo(U(.19), Y(.8)); g.lineTo(U(.215), Y(.782)); g.lineTo(U(.25), Y(.752)); g.lineTo(U(.285), Y(.782)); g.lineTo(U(.31), Y(.8)); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  }
  // wodery od pasa w dół + pas (klamra z przodu)
  g.fillStyle = badacz ? '#4a4d55' : '#5f6b3c'; g.fillRect(0, Y(.53), W, Hc - Y(.53));
  g.fillStyle = '#3a2e22'; g.fillRect(0, Y(.535), W, Y(.515) - Y(.535)); g.fillStyle = '#c9b06a'; g.fillRect(U(.25) - 16, Y(.538), 32, Y(.512) - Y(.538));
  g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(U(.25) - 16, Y(.538), 32, Y(.512) - Y(.538));
  if (!zima && !badacz) {   // naszywka z owczej skóry z muchami (lewa pierś) i szczypce w dolnej kieszeni
    g.fillStyle = '#efe6cf'; g.beginPath(); g.roundRect(U(.165), Y(.745), 64, Y(.715) - Y(.745), 8); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    for (const [dx, k] of [[14, '#d0452a'], [32, '#e8b83a'], [50, '#4a7ab8']]) { g.fillStyle = k; g.beginPath(); g.ellipse(U(.165) + dx, Y(.73), 5, 9, .5, 0, 7); g.fill(); g.strokeStyle = '#333'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(U(.165) + dx, Y(.73) + 8); g.lineTo(U(.165) + dx + 4, Y(.73) + 14); g.stroke(); }
    g.fillStyle = '#9aa2a8'; g.fillRect(U(.3) + 30, Y(.645), 8, 26); g.fillRect(U(.3) + 42, Y(.645), 8, 26); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(U(.3) + 30, Y(.645), 8, 26); g.strokeRect(U(.3) + 42, Y(.645), 8, 26);
    g.fillStyle = '#c63a28'; g.fillRect(U(.3) + 28, Y(.645) + 20, 24, 10);
  }
  if (!badacz || true) { g.strokeStyle = 'rgba(24,28,10,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(U(.25), Y(.512)); g.lineTo(U(.25), Y(.44)); g.quadraticCurveTo(U(.25), Y(.425), U(.235), Y(.42)); g.stroke();   // rozporek, kieszenie boczne, szlufki
    for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(U(.25 + sx * .1), Y(.512)); g.quadraticCurveTo(U(.25 + sx * .12), Y(.47), U(.25 + sx * .2), Y(.455)); g.stroke(); g.fillStyle = badacz ? '#3a3c44' : '#4c5730'; g.fillRect(U(.25 + sx * .07) - 6, Y(.54), 12, Y(.51) - Y(.54)); g.lineWidth = 2; g.strokeRect(U(.25 + sx * .07) - 6, Y(.54), 12, Y(.51) - Y(.54)); g.lineWidth = 4; } }
  // cieniowanie: boki i plecy ciemniejsze, światło z przodu-góry (styl tekstur ryb i świata)
  for (let x = 0; x < W; x += 4) { const u = x / W, d = Math.cos((u - .25) * Math.PI * 2); g.fillStyle = `rgba(40,20,50,${Math.max(0, -d) * .22 + (1 - Math.abs(d)) * .08})`; g.fillRect(x, 0, 4, Hc); }
    // szyja (skóra) na górze tułowia
  g.fillStyle = SKORA_C; g.fillRect(0, 0, W, Y(.8)); g.fillStyle = SKORA; g.fillRect(U(.15), 0, U(.2), Y(.8));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function teksturaKonczyny(kol, kolCiemny, krata, mankiet) {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = kol; g.fillRect(0, 0, 128, 256);
  if (krata) { g.strokeStyle = 'rgba(70,15,15,.42)'; g.lineWidth = 5; for (let x = 0; x < 128; x += 22) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } for (let y = 0; y < 256; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); } }
  else { g.fillStyle = kolCiemny; for (const y of [120, 132]) { g.fillRect(0, y, 128, 4); } }   // przeszycia na kolanie
  if (!krata && kolCiemny) { g.fillStyle = kolCiemny; g.beginPath(); g.roundRect(14, 104, 40, 44, 10); g.fill(); g.strokeStyle = 'rgba(30,30,10,.6)'; g.lineWidth = 2; g.setLineDash([5, 4]); g.stroke(); g.setLineDash([]); }   // łata na kolanie (przód: u = .25)
  for (let x = 0; x < 128; x += 2) { const d = Math.cos((x / 128 - .25) * Math.PI * 2); g.fillStyle = `rgba(40,20,50,${Math.max(0, -d) * .25})`; g.fillRect(x, 0, 2, 256); }
  if (!krata && kolCiemny) {   // spodnie: szew boczny, kieszeń bojówek na udzie (bok: u = 0 / .5), fałdy pod kolanem i nad butem
    for (const u of [0, 64, 128]) { g.strokeStyle = 'rgba(20,24,8,.45)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(u, 0); g.lineTo(u, 256); g.stroke(); }
    g.lineCap = 'round'; for (const [x, y, d, k] of [[20, 84, 26, 5], [58, 92, -22, 4], [14, 160, 30, -5], [60, 168, -24, -4], [18, 206, 26, 5], [54, 214, -26, 5], [30, 226, 20, -4], [84, 160, 28, 5], [90, 90, 24, -5], [22, 22, 14, 14], [48, 26, -12, 12]]) { g.strokeStyle = 'rgba(28,34,12,.4)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + d / 2, y + k * 1.6, x + d, y + k); g.stroke(); g.strokeStyle = 'rgba(190,205,140,.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 3); g.quadraticCurveTo(x + d / 2, y + k * 1.6 + 3, x + d, y + k + 3); g.stroke(); } }
  if (mankiet) { g.fillStyle = mankiet; g.fillRect(0, 232, 128, 24); g.fillStyle = INK; g.fillRect(0, 230, 128, 3); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// tekstury sprzętu wędkarza (v2): korek z pierścieniami, lakierowany blank z omotkami przelotek, metal z połyskiem, zwoje żyłki, karbowana guma
const TEX_SPRZET = {}; const texSprzet = (k, W, H, rys) => TEX_SPRZET[k] ??= (() => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; rys(cv.getContext('2d'), W, H); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
const texKorek = () => texSprzet('korek', 256, 512, (g, W, H) => { g.fillStyle = '#cda269'; g.fillRect(0, 0, W, H); let z = 21; const r = () => (z = z * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 380; i++) { g.fillStyle = r() < .6 ? 'rgba(112,70,32,.5)' : 'rgba(255,232,190,.45)'; g.beginPath(); g.ellipse(r() * W, r() * H, 2 + 5 * r(), 1.5 + 2.5 * r(), r() * 3, 0, 7); g.fill(); } g.fillStyle = 'rgba(110,70,34,.5)'; for (let i = 1; i < 12; i++) g.fillRect(0, i * H / 12, W, 3); });
const texMetalS = (k, pas = 0) => texSprzet('met' + k + pas, 128, 64, (g, W, H) => { const c = new THREE.Color(k), h = {}; c.getHSL(h, THREE.SRGBColorSpace); const j = d => '#' + new THREE.Color().setHSL(h.h, h.s, Math.min(1, Math.max(0, h.l + d)), THREE.SRGBColorSpace).getHexString(THREE.SRGBColorSpace); const q = g.createLinearGradient(0, 0, W, 0); [[0, -.12], [.15, .14], [.27, 0], [.5, -.08], [.65, .12], [.78, 0], [1, -.12]].forEach(([o, d]) => q.addColorStop(o, j(d))); g.fillStyle = q; g.fillRect(0, 0, W, H); if (pas) { g.fillStyle = '#ef6a1f'; g.fillRect(0, H * .42, W, H * .2); } });
const texZylka = () => texSprzet('zylka', 16, 128, (g, W, H) => { g.fillStyle = '#86cc4a'; g.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 10) { g.fillStyle = 'rgba(40,90,20,.55)'; g.fillRect(0, y, W, 3); g.fillStyle = 'rgba(235,255,200,.5)'; g.fillRect(0, y + 4, W, 3); } });
const texKarby = n => texSprzet('karby' + n, 32, 128, (g, W, H) => { g.fillStyle = '#33383f'; g.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, (i + .4) / n * H, W, H / n * .3); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, (i + .7) / n * H, W, H / n * .16); } });
const texBlank = () => texSprzet('blank', 64, 1024, (g, W, H) => { const q = g.createLinearGradient(0, 0, W, 0); [[0, '#262c35'], [.22, '#5f6d7e'], [.34, '#38424f'], [.7, '#2b323c'], [.85, '#4a5666'], [1, '#262c35']].forEach(([o, k]) => q.addColorStop(o, k)); g.fillStyle = q; g.fillRect(0, 0, W, H); const p = (f, dl, k) => { g.fillStyle = k; g.fillRect(0, (1 - f - dl) * H, W, dl * H); };
  p(0, .02, '#cfd6dc'); p(.02, .008, '#ef6a1f'); p(.045, .06, 'rgba(255,255,255,.12)'); for (let i = 2; i <= 6; i++) { p(i / 6 - .022, .044, '#d9541a'); p(i / 6 - .026, .005, '#f4d27a'); p(i / 6 + .021, .005, '#f4d27a'); } });   // omotki przy przelotkach
export function stworzWedkarza3D({ wys = 1.9, zima = false, siedzi = false, dlWedki = .62, kiwok = false, czapka = null, badacz = false } = {}) {   // badacz: postać naukowca (RN05) – jasna koszula, ciemne spodnie, szara czapka
    // czapka: 'mikolaj' – czapka Mikołaja zamiast czapki z daszkiem / z pomponem   // kiwok: sygnalizator brań na szczytówce wędki podlodowej   // dlWedki: długość blanku (× wzrost); podlodowa ok. .3
  // Proporcje kreskówki (ułamki wzrostu H): głowa ok. 23% (środek .865, r .118), barki .75, talia .59, biodra/krocze .46,
  // kolana .26, kostki .055; ramiona szerokości ok. 2,6 głowy; dłonie sięgają połowy uda.
  // Tułów = jedna powierzchnia z przekrojów (biodra → talia → klatka → barki → szyja), kończyny i wędka = ciągłe rurki na kościach.
  const H = wys, gr = H * .0062, V = (x, y, z = 0) => new THREE.Vector3(x * H, y * H, z * H);
  const grupa = new THREE.Group(), kb = 100 + (licznikPostaci++ % 40) * 12;
  const REKAWICA = zima ? '#66778c' : '#efb68c', BUT = '#2b2a28';   // latem gołe dłonie (kolor skóry), zimą rękawice
  const kosc = (rodzic, x, y, z = 0) => { const b = new THREE.Bone(); b.position.set(x * H, y * H, z * H); rodzic.add(b); return b; };
  // ---- szkielet ----
  const YM = siedzi ? .3 : .4;
  const miednica = kosc(grupa, 0, YM), kregoslup = kosc(miednica, 0, .11), klatka = kosc(kregoslup, 0, .1);   // y: .47 → .58 → .68
  // ---- tułów z przekrojów: [y (ułamek H), pół-szerokość, pół-głębokość] ----
  const SEK = [[.338, .012, .02], [.342, .05, .045], [.352, .078, .056], [.37, .098, .068], [.4, .108, .078], [.46, .112, .084], [.52, .11, .085], [.58, .122, .09], [.63, .133, .093], [.665, .137, .09], [.686, .131, .08],
    [.702, .102, .064], [.716, .062, .05], [.728, .042, .042], [.77, .04, .04]];
  const y0 = SEK[0][0], y1 = SEK[SEK.length - 1][0], NT = 40, NU = 44;
  const P = profilRyby(SEK.map(([y, a, b]) => [(y - y0) / (y1 - y0), a, b, 0, 2.6]));
  const pz = [], uvT = [], siT = [], swT = [], idT = [];
  for (let i = 0; i <= NU; i++) { const f = i / NU, y = y0 + f * (y1 - y0), [a, b, , n] = P(f), e = 2 / n;
    for (let j = 0; j <= NT; j++) { const th = j / NT * Math.PI * 2, c = Math.cos(th), s = Math.sin(th);
      // przód brzucha/klatki lekko wypukły (+z), plecy płaskie
      const wyp = s > 0 ? 1 + .06 * s * sm((y - .43) / .2) : 1;
      pz.push(Math.sign(c) * Math.pow(Math.abs(c), e) * a * H, (siedzi ? y - .1 : y) * H, Math.sign(s) * Math.pow(Math.abs(s), e) * b * wyp * H); uvT.push(j / NT, f);
      const wS = przejscie(y, .45, .53), wK = przejscie(y, .56, .64);
      if (wK > 0) { siT.push(1, 2, 0, 0); swT.push(1 - wK, wK, 0, 0); } else { siT.push(0, 1, 0, 0); swT.push(1 - wS, wS, 0, 0); } } }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j, b = a + NT + 1; idT.push(a, b, a + 1, b, b + 1, a + 1); }
  // dno (krocze) zamknięte
  { const c = pz.length / 3; pz.push(0, (siedzi ? y0 - .1 : y0) * H - .01 * H, 0); uvT.push(.5, 0); siT.push(0, 0, 0, 0); swT.push(1, 0, 0, 0); for (let j = 0; j < NT; j++) idT.push(j + 1, j, c); }
  const gT = new THREE.BufferGeometry(); gT.setAttribute('position', new THREE.Float32BufferAttribute(pz, 3)); gT.setAttribute('uv', new THREE.Float32BufferAttribute(uvT, 2));
  gT.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(siT, 4)); gT.setAttribute('skinWeight', new THREE.Float32BufferAttribute(swT, 4)); gT.setIndex(idT); gT.computeVertexNormals();
  const texT = teksturaTulowia3(zima, H, y0 + .07, y1 + .07, badacz); texT.offset.x = -.0; // przód tekstury = u .25 = kierunek +z (th = π/2)
  const tulow = skora(gT, texT, [miednica, kregoslup, klatka], gr, grupa);
  // kamizelka: osobna warstwa nad koszulą (ta sama tekstura i kości), grubość i kontur na brzegach, wypukłe kieszenie z patkami
  let kamizelka = null;
  if (!zima && !badacz) { const pk = [], uk = [], sk = [], wk = [], ik = [], MU = 92, MT = 168, wy = sm, okno = (v, a, b, m) => wy((v - a) / m + .5) * (1 - wy((v - b) / m + .5));
    const KIESZ = [[.135, .565, .63, 70], [.29, .565, .63, 70], [.16, .67, .71, 50], [.29, .67, .71, 50]];
    for (let i = 0; i <= MU; i++) { const y = .462 + i / MU * (.72 - .462), f = (y - y0) / (y1 - y0), [a, b, , n] = P(f), e = 2 / n;
      for (let j = 0; j <= MT; j++) { const u = j / MT, th = u * Math.PI * 2, c = Math.cos(th), q = Math.sin(th), wyp = q > 0 ? 1 + .06 * q : 1;
        const pp = Math.abs(u - .25), dekolt = .0225 + .03 * sm((y - .69) / .025), m = wy((pp - dekolt) / .006 + .5) * wy((y - .4695) / .004 + .5);   // rozpięta z przodu, dół tuż nad paskiem
        let k = 0; for (const [uk0, ya, yb, w] of KIESZ) { const o = okno(u, uk0, uk0 + w / 1024, .008); k = Math.max(k, o * okno(y, ya - .07, yb - .07, .006) * (.0055 + .003 * wy((y - (yb - .07 - (yb - ya) * .36)) / .004 + .5))); }
        const d = lerp(-.006, .0062 + .002 * (1 - sm((y - .47) / .05)) + k, m); pk.push(Math.sign(c) * Math.abs(c) ** e * (a + d) * H, (siedzi ? y - .1 : y) * H, Math.sign(q) * Math.abs(q) ** e * (b + d) * wyp * H); uk.push(u, f);
        const wS = przejscie(y, .45, .53), wK = przejscie(y, .56, .64); if (wK > 0) { sk.push(1, 2, 0, 0); wk.push(1 - wK, wK, 0, 0); } else { sk.push(0, 1, 0, 0); wk.push(1 - wS, wS, 0, 0); } } }
    for (let i = 0; i < MU; i++) for (let j = 0; j < MT; j++) { const a = i * (MT + 1) + j, b = a + MT + 1; ik.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pk, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uk, 2)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(sk, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(wk, 4)); g.setIndex(ik); g.computeVertexNormals();
    kamizelka = skora(g, texT, [miednica, kregoslup, klatka], gr * .7, grupa); }
  // ---- nogi: biodro → kolano → kostka, ciągłe rurki (wodery), buty na kostkach ----
  const texN = badacz ? teksturaKonczyny('#4a4d55', '#3a3c44', false, null) : teksturaKonczyny('#5f6b3c', '#4c5730', false, null), nogi = [], wiazania = kamizelka ? [tulow, kamizelka] : [tulow];
  for (const sx of [-1, 1]) {
    const biodro = kosc(miednica, sx * .058, -.02), kolano = kosc(biodro, 0, -.17), kostka = kosc(kolano, 0, -.165);
    const p0 = new THREE.Vector3(sx * .058 * H, (YM - .02) * H, 0), Ld = .335 * H;
    const geo = rurka(p0, Ld, d => { const f = d / Ld, dz = (c, s) => Math.exp(-(((f - c) / s) ** 2));   /* udo – kolano – łydka, fałdy materiału nad kolanem, pod nim i nad butem */
      return (.0655 - .0215 * sm(f / .55) + .004 * dz(.7, .12) + .0016 * dz(.5, .05) - .0012 * dz(.44, .02) - .0014 * dz(.56, .02) + .002 * dz(.8, .03) - .0085 * sm((f - .82) / .05)) * H; }, d => { const w = przejscie(d / H, .145, .195); if (d / H < .26) return [0, 1, w]; return [1, 2, przejscie(d / H, .32, .34)]; });
    const n = skora(geo, texN, [biodro, kolano, kostka], gr, grupa); wiazania.push(n);
    const but = new THREE.Group(); kostka.add(but);
    { // but: cholewka z wywiniętym brzegiem, stopa z przekrojów (pięta, podbicie, nosek), podeszwa z obcasem, sznurowadła
      const PS = profilRyby([[0, .012, .016, -.022, 2.4], [.05, .028, .03, -.012, 2.6], [.16, .034, .037, -.004, 2.6], [.34, .035, .036, -.006, 2.5], [.55, .038, .027, -.016, 2.5], [.75, .041, .0215, -.0215, 2.5], [.9, .036, .019, -.024, 2.4], [.97, .024, .013, -.028, 2.3], [1, .006, .004, -.031, 2.2]]);
      const zS = f => -.046 + f * .143;
      but.add(bryla3(siatka((f, h) => { const [w, g, yc, n] = PS(f), th = h * Math.PI * 2, c = Math.cos(th), q = Math.sin(th), e = 2 / n; return [Math.sign(c) * Math.abs(c) ** e * w * H + sx * .006 * H * f * f, (yc + Math.sign(q) * Math.abs(q) ** e * g) * H, zS(f) * H]; }, 34, 26, true, true), '#4a3a2c', gr));
      const pod = (z0, z1, w0, w1, h, yy, kol) => { const sh = new THREE.Shape(), N = 28; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, f = .5 - .5 * Math.cos(a), z = lerp(z0, z1, f), w = (lerp(w0, w1, sm(f)) + .004) * Math.sqrt(Math.max(0, Math.sin(a) ** 2)) ** .55, x = Math.sign(Math.sin(a)) * w + sx * .006 * ((z + .046) / .143) ** 2; i ? sh.lineTo(x * H, -z * H) : sh.moveTo(x * H, -z * H); }
        const g = new THREE.ExtrudeGeometry(sh, { depth: h * H, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, yy * H, 0); return bryla3(g, kol, gr * .6); };
      but.add(pod(-.051, .1, .034, .042, .009, -.043, '#c9b48a')); but.add(pod(-.05, .0, .034, .034, .007, -.0475, '#3a2c20')); but.add(pod(.03, .098, .036, .04, .0045, -.0475, '#3a2c20'));
      const chol = siatka((f, h) => { const th = h * Math.PI * 2, R = .0425 + .006 * f + .0045 * Math.exp(-(((f - .93) / .07) ** 2)); return [Math.cos(th) * R * H, (-.012 + f * .062) * H, Math.sin(th) * R * 1.06 * H - .001 * H]; }, 14, 26, true); but.add(bryla3(chol, '#4a3a2c', gr));
      const br = bryla3(new THREE.TorusGeometry(.0465 * H, .0055 * H, 8, 28), '#b99b6a', gr * .5); br.rotation.x = Math.PI / 2; br.position.y = .05 * H; but.add(br);
      for (let i = 0; i < 4; i++) { const y = .034 - i * .0125, z = i < 2 ? .0475 : .049 + (i - 1.4) * .009; const sn = bryla3(pasmo(new THREE.QuadraticBezierCurve3(V(-.016, y + .003, z - .007), V(0, y - .001, z + .004), V(.016, y + .003, z - .007)), () => .0024 * H, 8, 6), '#e8dcc0', gr * .3); but.add(sn); } }
    nogi.push({ biodro, kolano, kostka, sx }); }
  // ---- głowa (v2): bryła z przekrojów (broda, żuchwa, policzki, łuk brwiowy, potylica), włosy, szyja, uszy z małżowiną, powieki, nos z nozdrzami ----
  const glowa = new THREE.Group(); glowa.position.set(0, .246 * H, 0); klatka.add(glowa); glowa.scale.setScalar(.97); const RG = .118, GA = RG * .86, GB = RG * 1.1, GC = RG * .93;
  const G = (m, x, y, z) => { m.position.set(x * H, y * H, z * H); glowa.add(m); return m; };
  // przekroje głowy: [y, pół-szerokość, przód z, tył z, wykładnik]
  const SG = [[-.129, .008, .066, .046, 2], [-.126, .03, .084, .02, 2.1], [-.117, .05, .094, -.008, 2.2], [-.1, .067, .099, -.045, 2.3], [-.075, .081, .1, -.078, 2.35], [-.045, .092, .1, -.096, 2.35], [-.01, .099, .1, -.106, 2.3],
    [.02, .1015, .1, -.11, 2.3], [.038, .1015, .106, -.111, 2.3], [.06, .1, .104, -.109, 2.25], [.09, .087, .087, -.095, 2.2], [.115, .055, .052, -.062, 2.1], [.127, .006, .004, -.012, 2]];
  const gy0 = SG[0][0], gy1 = SG[SG.length - 1][0], PG = profilRyby(SG.map(([y, a, f, t, n]) => [(y - gy0) / (gy1 - gy0), a, (f - t) / 2, (f + t) / 2, n]));
  const gb = (x, y, cx, cy, sx, sy) => Math.exp(-(((Math.abs(x) - cx) / sx) ** 2) - (((y - cy) / sy) ** 2));
  const rzezba = (x, y) => .007 * gb(x, y, .058, -.036, .026, .024) - .011 * gb(x, y, .041, .006, .024, .02) + .005 * gb(x, y, 0, -.106, .024, .016) - .003 * gb(x, y, 0, -.084, .03, .008) + .004 * gb(x, y, .04, .037, .03, .01) + .006 * gb(x, y, 0, .012, .013, .03);   // policzki, oczodoły, broda, łuki brwiowe, nasada nosa
  const naGlowie = (x, y, w = 0) => { const [a, hz, zc, n] = PG((y - gy0) / (gy1 - gy0)); return [x, y, zc + hz * Math.max(0, 1 - (Math.abs(x) / a) ** n) ** (1 / n) + rzezba(x, y) + w]; };
  const powG = (f, h, w = 0) => { const y = gy0 + (.5 - .5 * Math.cos(Math.PI * f)) * (gy1 - gy0), [a, hz, zc, n] = PG((y - gy0) / (gy1 - gy0)), th = h * Math.PI * 2, c = Math.cos(th), q = Math.sin(th), e = 2 / n, x = Math.sign(c) * Math.abs(c) ** e * (a + w);
    return [x * H, y * H, (zc + Math.sign(q) * Math.abs(q) ** e * (hz + w) + (q > 0 ? rzezba(x, y) * Math.min(1, q * 2) : 0)) * H]; };
  const kula = (r, kolor, sx = 1, sy = 1, sz = 1, g2 = gr, opt) => { const m = bryla3(new THREE.SphereGeometry(r * H, 26, 18), kolor, g2, opt); m.scale.set(sx, sy, sz); return m; };
  const WLOSY = '#5d4a3a', cvG = document.createElement('canvas'); cvG.width = 2048; cvG.height = 1024; const gg = cvG.getContext('2d');   // u: obwód (przód .25), v: jak wiersze siatki
  const vY = y => (1 - Math.acos(1 - 2 * (y - gy0) / (gy1 - gy0)) / Math.PI) * 1024, plama = (u, y, ru, ry, kol) => { gg.save(); gg.translate(u * 2048, vY(y)); gg.scale(ru, ry); const q = gg.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, kol); q.addColorStop(1, kol.replace(/[\d.]+\)$/, '0)')); gg.fillStyle = q; gg.beginPath(); gg.arc(0, 0, 1, 0, 7); gg.fill(); gg.restore(); };
  gg.fillStyle = SKORA; gg.fillRect(0, 0, 2048, 1024);
  for (const sx of [-1, 1]) { plama(.25 + sx * .1, -.034, 120, 100, 'rgba(226,104,88,.34)'); plama(.25 + sx * .068, .0, 130, 90, 'rgba(176,96,72,.22)'); plama(.25 + sx * .2, -.02, 210, 300, 'rgba(176,100,70,.2)'); }   // rumieńce, cień oczodołów, skronie
  plama(.25, -.092, 150, 40, 'rgba(150,80,62,.25)');
  { let zz = 7; const los = () => (zz = (zz * 16807) % 2147483647) / 2147483647;   // zarost: miękki brzeg (gradient) + tysiące krótkich włosków; od baków przez żuchwę, wokół ust, bez policzków
    const zar = u => { const d = Math.abs(u - .25); return d < .035 ? -.047 : d < .09 ? lerp(-.047, -.07, sm((d - .035) / .055)) : lerp(-.07, .012, sm((d - .09) / .13)); };   // górna granica zarostu w zależności od kąta
    for (let x = 0; x < 2048; x += 4) { const u = x / 2048, d = Math.abs(u - .25); if (d > .27) continue; const w = 1 - sm((d - .17) / .09), y1 = vY(zar(u)); const q = gg.createLinearGradient(0, y1 - 16, 0, y1 + 90); q.addColorStop(0, 'rgba(112,94,82,0)'); q.addColorStop(1, `rgba(112,94,82,${.62 * w})`); gg.fillStyle = q; gg.fillRect(x, y1 - 16, 4, 1040 - y1); }
    for (let i = 0; i < 5200; i++) { const u = .25 + (los() - .5) * .5, y0z = vY(zar(u)) - 14, y = y0z + los() * (1010 - y0z), x = u * 2048; gg.strokeStyle = `rgba(66,50,42,${(.22 + los() * .4) * Math.min(1, (y - y0z + 6) / 60)})`; gg.lineWidth = 2.2; gg.beginPath(); gg.moveTo(x, y); gg.lineTo(x + (u - .25) * 26 + (los() - .5) * 4, y + 9 + los() * 6); gg.stroke(); } }
  for (const sx of [-1, 1]) { gg.strokeStyle = 'rgba(150,84,62,.55)'; gg.lineWidth = 5; gg.lineCap = 'round'; for (const dy of [0, .008]) { gg.beginPath(); gg.moveTo((.25 + sx * .122) * 2048, vY(.008 - dy)); gg.lineTo((.25 + sx * .142) * 2048, vY(.012 - dy * 2.4)); gg.stroke(); } }   // kurze łapki
  const tG = new THREE.CanvasTexture(cvG); tG.colorSpace = THREE.SRGBColorSpace; tG.anisotropy = 8;
  G(bryla3(siatka((f, h) => powG(f, h), 72, 96, true), null, gr, { map: tG }), 0, 0, 0);
  { // włosy: cienka bryła na potylicy, skroniach i bakach (wychodzą spod czapki), nierówny dolny brzeg; poza maską schowana pod skórą
    const cvW = document.createElement('canvas'); cvW.width = 1024; cvW.height = 256; const w = cvW.getContext('2d'); w.fillStyle = WLOSY; w.fillRect(0, 0, 1024, 256); let zz = 11; const los = () => (zz = (zz * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 1500; i++) { const x = los() * 1024, y = los() * 256; w.strokeStyle = los() < .5 ? 'rgba(40,28,22,.45)' : 'rgba(142,116,92,.4)'; w.lineWidth = 2.5; w.beginPath(); w.moveTo(x, y); w.quadraticCurveTo(x + 5, y + 14, x + (los() - .5) * 14, y + 30); w.stroke(); }
    const tW = new THREE.CanvasTexture(cvW); tW.colorSpace = THREE.SRGBColorSpace;
    const dolW = u => { const d = Math.min(Math.abs(u - .75), 1 - Math.abs(u - .75)), zab = .0035 * Math.sin(u * 150) + .002 * Math.sin(u * 331); return (d < .16 ? -.068 + .012 * (d / .16) ** 2 : d < .225 ? lerp(-.056, .012, sm((d - .16) / .03)) : d < .29 ? lerp(.012, -.026, sm((d - .228) / .02)) : .5) + zab; };   // kark → nad uchem → bak przed uchem
    G(bryla3(siatka((f, h) => { const y = gy0 + (.5 - .5 * Math.cos(Math.PI * f)) * (gy1 - gy0), d = Math.min(Math.abs(h - .75), 1 - Math.abs(h - .75)), m = sm((y - dolW(h)) / .007) * (1 - sm((d - .268) / .012)) * (1 - sm((y - .046) / .008)); return powG(f, h, lerp(-.009, .0065, m)); }, 96, 160, true), null, gr * .6, { map: tW }), 0, 0, 0); }
  for (const sx of [-1, 1]) {   // ucho: małżowina, obrąbek i wgłębienie, odchylone od głowy
    const u = G(new THREE.Group(), sx * (GA - .004), -.012, -.012); u.rotation.set(-.12, sx * -.42, sx * -.1);
    u.add(bryla3(siatka((f, h) => { const a = h * Math.PI * 2, r = Math.sin(Math.PI * f), y = Math.sin(a), sz = .021 * (1 + .28 * y), wys = .031; return [sx * (-Math.cos(Math.PI * f) * .0085 + .004) * H, y * wys * r * H, Math.cos(a) * sz * r * H - .004 * H]; }, 14, 28, true, sx < 0), SKORA_C, gr * .7));
    const pts = []; for (let i = 0; i <= 16; i++) { const a = -1.15 + i / 16 * 4.5; pts.push(new THREE.Vector3(sx * .0105 * H, Math.sin(a) * .025 * H, -(Math.cos(a) * -.0155 * (1 + .28 * Math.sin(a)) + .004) * H).setZ((-Math.cos(a + 1.2) * .0 + Math.cos(a) * -.0155 * (1 + .28 * Math.sin(a)) * -1 - .004) * H)); }
    const obr = new THREE.Mesh(pasmo(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p.z, p.y, 0))), () => .0036 * H, 26, 8), matPostaci(texKolor(SKORA))); obr.layers.set(POSTACIE); obr.rotation.y = -Math.PI / 2; obr.position.x = sx * .0105 * H; u.add(obr);
    const wg = new THREE.Mesh(new THREE.SphereGeometry(.0085 * H, 14, 10), matPostaci(texKolor('#a8623f'))); wg.layers.set(POSTACIE); wg.scale.set(.4, 1.25, .85); wg.position.set(sx * .0105 * H, -.001 * H, .001 * H); u.add(wg); }
  { // nos: grzbiet wyrastający z czoła, okrągły czubek, skrzydełka i nozdrza – jedna bryła
    const PN = profilRyby([[0, .004, .003, 0, 2], [.12, .0085, .008, .001, 2], [.45, .0125, .0125, .0055, 2], [.7, .0205, .017, .011, 2.1], [.86, .022, .0175, .0125, 2.1], [.96, .0145, .012, .011, 2], [1, .003, .003, .009, 2]]);
    const nos = G(bryla3(siatka((f, h) => { const [w, g, zc] = PN(f), th = h * Math.PI * 2, x = Math.cos(th) * w * (1 + .16 * Math.exp(-(((f - .82) / .1) ** 2)) * Math.abs(Math.cos(th)) ** 3); return [x * H, (.026 - f * .066) * H, (zc + Math.sin(th) * g) * H]; }, 34, 30, true, true), SKORA_C, gr * .6), ...naGlowie(0, 0, -.004)); nos.position.y = 0;
    for (const sx of [-1, 1]) { const nz = new THREE.Mesh(new THREE.SphereGeometry(.0042 * H, 10, 8), matPostaci(texKolor('#7a3f2c'))); nz.layers.set(POSTACIE); nz.scale.set(1.15, .55, .9); nz.position.set(sx * .0085 * H, -.0375 * H, .014 * H); nos.add(nz); } }
  const naKrzywej = (P0, P1, P2, w = 0) => new THREE.CatmullRomCurve3([0, .17, .33, .5, .67, .83, 1].map(f => { const x = (1 - f) ** 2 * P0[0] + 2 * f * (1 - f) * P1[0] + f * f * P2[0], y = (1 - f) ** 2 * P0[1] + 2 * f * (1 - f) * P1[1] + f * f * P2[1]; return V(...naGlowie(x, y, w)); }));   // krzywa leżąca na powierzchni twarzy
  const naTwarz = (geo, kol, tusz = 0) => { const m = bryla3(geo, kol, tusz, { tusz: !!tusz }); glowa.add(m); return m; };
  for (const sx of [-1, 1]) naTwarz(pasmo(naKrzywej([sx * .001, -.05], [sx * .02, -.047], [sx * .039, -.066], .002), f => (.0078 * Math.sin(Math.PI * Math.min(1, .28 + f * .72)) ** .8 + .0008) * H, 18, 10, .75), '#6a5444', gr * .4);   // wąs: dwie połówki zwężone ku końcom
  const oczy = [], brwi = [];
  for (const sx of [-1, 1]) {
    const o = G(new THREE.Group(), ...naGlowie(sx * .0405, .006, -.0085)); o.rotation.y = sx * .16; const RO = .0215 * H;
    const bialko = bryla3(new THREE.SphereGeometry(RO, 24, 18), '#fffdf4', gr * .4); o.add(bialko);
    const zr = new THREE.Group(); o.add(zr);   // tęczówka i źrenica to czasze leżące na gałce – oko obraca się, nic nie wystaje
    const czasza = (r, kat, kol) => { const m = bryla3(new THREE.SphereGeometry(r, 24, 8, 0, Math.PI * 2, 0, kat), kol, 0, { tusz: false }); m.rotation.x = Math.PI / 2; zr.add(m); return m; };
    czasza(RO * 1.008, .64, '#2c4424'); czasza(RO * 1.016, .55, '#5c8a48'); czasza(RO * 1.024, .31, '#120c10');
    const bl = new THREE.Mesh(new THREE.SphereGeometry(.0034 * H, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); bl.position.set(-.0055 * H, .0075 * H, RO * .93); bl.scale.z = .35; bl.layers.set(POSTACIE); o.add(bl);
    const pow = bryla3(new THREE.SphereGeometry(RO * 1.075, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#e6b088', gr * .42); o.add(pow);   // górna powieka: obraca się przy mruganiu
    { const rz = new THREE.Mesh(new THREE.TorusGeometry(RO * 1.06, .0022 * H, 6, 24, Math.PI), matPostaci(texKolor('#2a1a18'))); rz.rotation.x = Math.PI / 2; rz.layers.set(POSTACIE); pow.add(rz); }   // rzęsy: ciemny brzeg powieki (zamknięte oko = wyraźna kreska)
    const powD = bryla3(new THREE.SphereGeometry(RO * 1.06, 24, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), '#e6b088', gr * .3); powD.rotation.x = .5; o.add(powD);
    o.scale.set(1.02, 1.12, .82); oczy.push({ o, zr, pow });
    const b = G(new THREE.Group(), 0, 0, 0), [bx, by, bz] = naGlowie(sx * .041, .036, .002); b.position.set(bx * H, by * H, bz * H); b.userData.y0 = by;
    const kr = naKrzywej([sx * .015, .034], [sx * .044, .0485], [sx * .07, .0245], .003), mb = bryla3(pasmo(new THREE.CatmullRomCurve3(kr.points.map(p => p.clone().sub(b.position))), f => (.0032 + .0056 * Math.sin(Math.PI * Math.min(1, .25 + f * .75)) ** .7) * H * (1 - .35 * f), 20, 10, .7), WLOSY, gr * .4); b.add(mb); brwi.push(b); }
  const usta = {}, KU = '#5a2a28', kUst = (dy0, dy1) => pasmo(naKrzywej([-.027, -.0745 + dy0], [0, -.0745 + dy1], [.027, -.0745 + dy0], .0006), f => (.0012 + .0024 * Math.sin(Math.PI * f)) * H, 20, 8, .8);
  const grU = (...m) => { const g = new THREE.Group(); glowa.add(g); m.forEach(x => g.add(x)); return g; }, cialoU = (geo, kol) => { const m = bryla3(geo, kol, 0, { tusz: false }); return m; };
  const warga = (dy, w) => cialoU(pasmo(naKrzywej([-w, dy + .002], [0, dy - .003], [w, dy + .002], -.0006), f => (.0008 + .0036 * Math.sin(Math.PI * f)) * H, 18, 8, .8), '#cf8468');
  usta.spokojny = grU(cialoU(kUst(.001, -.003), KU), warga(-.082, .017)); usta.skupiony = grU(cialoU(kUst(-.001, .005), KU), warga(-.0795, .014)); usta.mrug = usta.spokojny;
  { // uśmiech: otwarte usta (sierp) z górnymi zębami, kąciki w górę
    const sierp = (g0, g1, x0, w) => siatka((f, h) => { const x = lerp(-x0, x0, h), k = 1 - (x / .031) ** 2, yg = -.0665 - .0065 * k, yd = -.0665 - .024 * k, y = lerp(lerp(yg, yd, g0), lerp(yg, yd, g1), f); return naGlowie(x, y, w).map(q => q * H); }, 8, 26);
    usta.usmiech = grU(cialoU(sierp(0, 1, .031, .0012), '#4a1a20'), cialoU(sierp(.05, .42, .026, .0022), '#fffaf0'), cialoU(sierp(.74, 1, .018, .0018), '#d8685e'),
      cialoU(pasmo(naKrzywej([-.033, -.0655], [0, -.081], [.033, -.0655], .001), f => (.0014 + .001 * Math.sin(Math.PI * f)) * H, 20, 8), KU), cialoU(pasmo(naKrzywej([-.032, -.066], [0, -.1145], [.032, -.066], .001), f => (.0012 + .0012 * Math.sin(Math.PI * f)) * H, 20, 8), KU)); }
  { const z = grU(cialoU(new THREE.SphereGeometry(.0135 * H, 18, 14), '#5a1e28')), [ux, uy, uz] = naGlowie(0, -.082, -.004); z.children[0].scale.set(.85, 1.1, .5); z.children[0].position.set(ux * H, uy * H, uz * H); usta.zdziwiony = z; }
  { // szyja (na klatce, głowa obraca się nad nią) i prawdziwy kołnierzyk z wywinięciem
    const sz = bryla3(siatka((f, h) => { const th = h * Math.PI * 2, R = lerp(.05, .043, sm(f * 1.6)); return [Math.cos(th) * R * H, (.075 + f * .105) * H, (Math.sin(th) * R * .98 - .006) * H]; }, 10, 28, true), SKORA_C, gr * .8); klatka.add(sz);
    if (!zima) { const KK = badacz ? '#c4bb98' : '#a92f27', luka = .2, PK = [[.052, .08], [.0535, .104], [.056, .116], [.0615, .1145], [.067, .1105], [.0725, .1075]];
      const naTulow = (x, y, z, m) => { const [a, b, , n] = P(Math.max(0, Math.min(1, (y + .61 - y0) / (y1 - y0)))), k = (Math.abs(x / (a + m)) ** n + Math.abs(z / ((b + m) * (z > 0 ? 1.06 : 1))) ** n) ** (1 / n); return k < 1 && k > .2 ? [x / k, y, z / k] : [x, y, z]; };   // kołnierzyk leży na ubraniu, nigdy w nim
      const kol = siatka((f, h) => { const th = Math.PI / 2 + luka + h * (Math.PI * 2 - 2 * luka), i = Math.min(PK.length - 1.001, f * (PK.length - 1)), k = Math.floor(i), q = i - k, R = lerp(PK[k][0], PK[k + 1][0], q), y = lerp(PK[k][1], PK[k + 1][1], q), pr = Math.exp(-(((Math.min(h, 1 - h) - .045) / .055) ** 2)) * sm((f - .5) / .5);   /* rogi kołnierzyka dłuższe z przodu */
        const nis = .012 * Math.exp(-((Math.min(h, 1 - h) / .09) ** 2)); const opad = .012 * Math.sin(th) ** 2 * sm((f - .45) / .5), p = [Math.cos(th) * (R + .004 * pr), y - .011 * pr - nis * .35 - opad, Math.sin(th) * (R + .008 * pr) - .004]; return (f > .4 ? naTulow(...p, (badacz ? .0105 : .0185) * sm((f - .4) / .14)) : p).map(q => q * H); }, 22, 72);
      const mk = bryla3(kol, KK, gr * .6); mk.material.side = THREE.DoubleSide; klatka.add(mk); } }
  if (czapka === 'mikolaj') {   // czapka Mikołaja: czerwona czasza, stożek opadający do tyłu i w bok (dwa człony), biały futrzany otok i pompon
    const c = G(bryla3(new THREE.SphereGeometry((RG + .006) * H, 28, 14, 0, Math.PI * 2, 0, Math.PI * .5), '#c8262b', gr), 0, .062, 0); c.scale.set(GA / RG + .04, 1, GC / RG + .05);
    const ot = G(bryla3(new THREE.TorusGeometry((RG + .006) * H, .024 * H, 10, 30), '#f6f2ea', gr), 0, .064, 0); ot.rotation.x = Math.PI / 2; ot.scale.set(GA / RG + .05, GC / RG + .06, 1);
    const s1 = G(bryla3(new THREE.CylinderGeometry(.045 * H, .085 * H, .12 * H, 20), '#c8262b', gr), 0, .212, -.012); s1.rotation.x = -.35;   /* dolny człon stożka */
    const s2 = G(bryla3(new THREE.CylinderGeometry(.012 * H, .045 * H, .11 * H, 16), '#c8262b', gr), .035, .277, -.07); s2.rotation.set(-1.1, 0, -.75);   /* czubek opada do tyłu i w bok */
    G(kula(.03, '#f6f2ea'), .085, .257, -.115);
    { const sz = bryla3(new THREE.TorusGeometry(.06 * H, .026 * H, 10, 24), zima ? '#f4efe2' : '#c8262b', gr); sz.rotation.x = Math.PI / 2; sz.position.y = .105 * H; if (zima) klatka.add(sz); } }
  else if (zima) { const c = G(bryla3(new THREE.SphereGeometry((RG + .006) * H, 28, 14, 0, Math.PI * 2, 0, Math.PI * .5), '#c63a28', gr), 0, .062, 0); c.scale.set(GA / RG + .04, 1, GC / RG + .05);
    const ot = G(bryla3(new THREE.TorusGeometry((RG + .004) * H, .02 * H, 8, 28), '#f4efe2', gr), 0, .067, 0); ot.rotation.x = Math.PI / 2; ot.scale.set(GA / RG + .04, GC / RG + .05, 1);
    G(kula(.04, '#f4efe2'), 0, .202, 0);
    const sz = bryla3(new THREE.TorusGeometry(.06 * H, .026 * H, 10, 24), '#f4efe2', gr); sz.rotation.x = Math.PI / 2; sz.position.y = .105 * H; klatka.add(sz); }
  else { // czapka z daszkiem: czasza z 6 klinów z przeszyciami i naszywką-rybką (na teksturze), wygięty daszek, guzik, zapinka z tyłu
    const KC = badacz ? ['#6c6a62', '#55534b'] : ['#3d6b35', '#2f5628'], cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const g = cv.getContext('2d');
    g.fillStyle = KC[0]; g.fillRect(0, 0, 1024, 256); g.fillStyle = KC[1]; g.fillRect(0, 214, 1024, 42);
    for (let i = 0; i < 6; i++) { const x = (i + .5) / 6 * 1024 + 1024 * (.25 - .25); g.strokeStyle = 'rgba(20,24,14,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 214); g.stroke(); g.strokeStyle = 'rgba(235,240,215,.35)'; g.lineWidth = 2.5; g.setLineDash([7, 6]); for (const d of [-9, 9]) { g.beginPath(); g.moveTo(x + d, 0); g.lineTo(x + d, 214); g.stroke(); }
      g.setLineDash([]); const xo = x + 85; g.fillStyle = 'rgba(20,24,14,.8)'; if (Math.abs(xo / 1024 - .25) > .06) { g.beginPath(); g.ellipse(xo, 92, 8, 8, 0, 0, 7); g.fill(); } }   // kliny, przeszycia, oczka wentylacyjne
    g.strokeStyle = 'rgba(235,240,215,.4)'; g.lineWidth = 2.5; g.setLineDash([7, 6]); for (const y of [221, 249]) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); } g.setLineDash([]);
    if (!badacz) { g.fillStyle = '#f4efe2'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(256, 142, 62, 50, 0, 0, 7); g.fill(); g.stroke();   // naszywka z rybką
      g.fillStyle = '#e2902a'; g.lineWidth = 4; g.beginPath(); g.moveTo(208, 144); g.quadraticCurveTo(238, 108, 276, 140); g.lineTo(304, 120); g.quadraticCurveTo(296, 144, 304, 168); g.lineTo(276, 148); g.quadraticCurveTo(238, 180, 208, 144); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(226, 138, 4.5, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const yC = .049, AC = GA + .0085, ZP = .1155, ZT = .119, bok = (th, r) => { const e = 2 / 2.3, c = Math.sign(Math.cos(th)) * Math.abs(Math.cos(th)) ** e, q = Math.sign(Math.sin(th)) * Math.abs(Math.sin(th)) ** e; return [-c * AC * r, q * (q > 0 ? ZP : ZT) * r]; };
    G(bryla3(siatka((f, h) => { const s1 = Math.sin(f * Math.PI / 2), r = Math.max(.0005, (1 - s1 ** 2.5) ** .5), th = h * Math.PI * 2, [x, z] = bok(th, r); return [x * H, (yC + .09 * s1 - .014 * (1 - s1) * Math.max(0, -Math.sin(th))) * H, (z - .004 * s1) * H]; }, 24, 60, true, true), null, gr, { map: t }), 0, 0, 0);
    G(kula(.0085, KC[1], 1, .55, 1, gr * .5), 0, yC + .091, -.004);
    const KAT = 1.22, dasz = (wd, dy) => (f, h) => { const a = (h - .5) * 2 * KAT, [x0, z0] = bok(Math.PI / 2 + a, .97), ku = Math.cos(a / KAT * Math.PI / 2) ** .55, dl = .088 * ku, x = x0 * (1 + .04 * f), z = z0 + dl * f; return [x * H, (yC + .011 - .9 * x * x - (2.2 * x * x + .006 * f) * f * ku + dy) * H, z * H]; };
    const NF = 12, gorn = dasz(0, .0035), doln = dasz(0, -.0035), zamk = (f, h) => f < .5 ? gorn(f * 2, h) : doln(2 - f * 2, h);
    const dk = G(bryla3(siatka(zamk, NF * 2, 40), KC[1], gr * .9), 0, 0, 0); dk.material.side = THREE.DoubleSide;
    if (!badacz) { const mu = new THREE.Group(); mu.position.set(.094 * H, .088 * H, .068 * H); mu.rotation.set(0, .9, -.5); glowa.add(mu);   // mucha wędkarska wpięta w czapkę
      const tul = bryla3(new THREE.CylinderGeometry(.005 * H, .0035 * H, .026 * H, 8), '#d0452a', gr * .3); tul.rotation.z = Math.PI / 2; mu.add(tul);
      for (const [k, kat] of [['#e8b83a', .5], ['#4a7ab8', -.4], ['#f4efe2', .1]]) { const pi = bryla3(new THREE.ConeGeometry(.006 * H, .026 * H, 6), k, gr * .3); pi.position.set(-.016 * H, 0, 0); pi.rotation.z = Math.PI / 2 + kat; mu.add(pi); }
      const hak = new THREE.Mesh(new THREE.TorusGeometry(.006 * H, .0012 * H, 5, 10, Math.PI), matPostaci(texKolor('#9aa2a8'))); hak.position.set(.016 * H, -.004 * H, 0); hak.layers.set(POSTACIE); mu.add(hak); } }
  // ---- ręce: bark → łokieć → nadgarstek jedną rurką (rękaw z kratą, mankiet), rękawica z kciukiem na nadgarstku ----
  const texR = badacz ? teksturaKonczyny('#d8d0b2', null, false, '#c4bb98') : teksturaKonczyny(zima ? '#c63a28' : '#b8352c', null, !zima, zima ? '#f4efe2' : '#9e2b24');
  const reka = sx => {
    const bark = kosc(klatka, sx * .145, .055), lokiec = kosc(bark, 0, -.125), nadg = kosc(lokiec, 0, -.115);
    const p0 = new THREE.Vector3(sx * .145 * H, (YM + .21 + .055) * H, 0), Lr = .24 * H;
    const geo = rurka(p0, Lr, d => { const f = d / Lr, dz = (c, q) => Math.exp(-(((f - c) / q) ** 2));   /* bark, biceps, fałdy w łokciu, mankiet */
      return (.0355 + .0045 * dz(.2, .16) - .0085 * f + .0014 * dz(.47, .025) - .0012 * dz(.52, .02) + .0014 * dz(.57, .025) + .0022 * sm((f - .895) / .02)) * H; }, d => d / H < .18 ? [0, 1, przejscie(d / H, .1, .15)] : [1, 2, przejscie(d / H, .225, .24)]);
    wiazania.push(skora(geo, texR, [bark, lokiec, nadg], gr, grupa));
    const dl = new THREE.Group(); dl.position.y = -.03 * H; nadg.add(dl);
    { const nad = bryla3(new THREE.CapsuleGeometry(.0165 * H, .004 * H, 4, 12), REKAWICA, gr * .6); nad.position.y = 0; nad.scale.z = .65; nadg.add(nad); }   /* nadgarstek: osobna część od mankietu do krawędzi śródręcza */
    // dłoń: płaska rękawica bez palców (śródręcze), cztery palce z dwóch członów zgięte do przodu (chwyt), kciuk od wewnętrznej strony
    const kap = (r, l, kol, g2) => bryla3(new THREE.CapsuleGeometry(r * H, l * H, 4, 10), kol, g2);
    { const wt = .032 * H, wb = .046 * H, h = .042 * H, r = .009 * H, rt = .006 * H, sh = new THREE.Shape();   // śródręcze: wąskie przy nadgarstku, rozszerza się ku palcom (zaokrąglone rogi)
      sh.moveTo(0, -h / 2); sh.lineTo(wb / 2 - r, -h / 2); sh.quadraticCurveTo(wb / 2, -h / 2, wb / 2, -h / 2 + r); sh.lineTo(wt / 2, h / 2 - rt); sh.quadraticCurveTo(wt / 2, h / 2, wt / 2 - rt, h / 2);
      sh.lineTo(-wt / 2 + rt, h / 2); sh.quadraticCurveTo(-wt / 2, h / 2, -wt / 2, h / 2 - rt); sh.lineTo(-wb / 2, -h / 2 + r); sh.quadraticCurveTo(-wb / 2, -h / 2, -wb / 2 + r, -h / 2);   // bez powtórzenia punktu startu
      const g = new THREE.ExtrudeGeometry(sh, { depth: .011 * H, bevelEnabled: true, bevelThickness: .003 * H, bevelSize: .003 * H, bevelSegments: 3, curveSegments: 6 }); g.translate(0, -.009 * H, -.0055 * H); g.computeVertexNormals();
      dl.add(bryla3(g, REKAWICA, gr * .7)); }
    // palce: dwa człony na stawach (k1 – knykieć, k2 – staw środkowy), zgięcie ustawiane w anim (chwyt 0 = luźno, 1 = pięść wokół rękojeści)
    const palce = [];
    for (let i = 0; i < 4; i++) { const x = (-.0155 + i * .0103) * sx * H, d1 = (i === 0 || i === 3 ? .022 : .026) * H, d2 = (i === 0 || i === 3 ? .016 : .019) * H, kol = REKAWICA;
      const k1 = new THREE.Group(); k1.position.set(x, -.029 * H, .002 * H); dl.add(k1);
      const f1 = kap(.0074, d1 / H - .0148, kol, gr * .4); f1.position.y = -d1 / 2; k1.add(f1); { const kn = bryla3(new THREE.SphereGeometry(.0078 * H, 12, 8), kol, 0, { tusz: false }); kn.position.z = -.0016 * H; k1.add(kn); }   /* knykieć */
      const k2 = new THREE.Group(); k2.position.y = -d1 + .004 * H; k1.add(k2);
      const f2 = kap(.0068, d2 / H - .0136, kol, gr * .4); f2.position.y = -d2 / 2; k2.add(f2); if (!zima) { const pz = bryla3(new THREE.SphereGeometry(.0042 * H, 10, 8), '#f3bd9d', 0, { tusz: false }); pz.scale.set(.9, 1.15, .38); pz.position.set(0, -d2 * .74, -.0062 * H); k2.add(pz); }   /* paznokieć */ palce.push([k1, k2]); }
    const uchwyt = new THREE.Object3D(); uchwyt.position.set(0, -.042 * H, .02 * H); dl.add(uchwyt);
    const kp = new THREE.Object3D(); kp.position.set(sx * .019 * H, -.03 * H, .02 * H); dl.add(kp);   // szczelina między kciukiem a palcem wskazującym (tu przechodzą szczypce)   // środek zaciśniętej pięści (tu przechodzi rękojeść)
    const kc = kap(.0085, .022, REKAWICA, gr * .5), kc2 = kap(.0078, .012, REKAWICA, gr * .5); dl.add(kc2); dl.add(kc);   // kciuk: nasada i koniec
    // kciuk: w = 0 – zgięty od wewnątrz dłoni; w = 1 – wyprostowany wzdłuż trzymanego przedmiotu (wędka, sztyca), w stronę jego szczytu; g = 1 – uniesiony i zgięty nad gałką korbki
    const kciukW = (w, g = 0) => { const Y = new THREE.Vector3(0, 1, 0), baza = new THREE.Vector3(sx * .015 * H, .005 * H, .007 * H);
      const kd = new THREE.Vector3(sx * .5, -.75, .43).lerp(new THREE.Vector3(sx * .95, -.32, .42), w).lerp(new THREE.Vector3(sx * .74, -.3, .6), g).normalize(); kc.quaternion.setFromUnitVectors(Y, kd); kc.position.copy(baza).addScaledVector(kd, .0195 * H);
      const k2d = new THREE.Vector3(sx * .08, -.62, .78).lerp(new THREE.Vector3(sx * .95, -.12, .3), w).lerp(new THREE.Vector3(sx * .1, -.72, .69), g).normalize(), koniec = baza.clone().addScaledVector(kd, .034 * H); kc2.quaternion.setFromUnitVectors(Y, k2d); kc2.position.copy(koniec).addScaledVector(k2d, .0098 * H); };
    kciukW(0);   /* nasada kciuka przy nadgarstku, koniec lekko zagięty w stronę palców */
    return { bark, lokiec, nadg, dl, palce, uchwyt, kp, cs: .35, kc, kcX: kc.position.x, kcRz: kc.rotation.z, kciuk: Math.atan2(kc.position.x, kc.position.z), kciukW, kw: 0, sx }; };
  const PIESC = new THREE.Vector3(0, -.018 * H, .0195 * H);   // środek zaciśniętej dłoni (oś korka wędki, gałka korbki)
  const KCIUK_W_GORE = Math.PI / 6, PIESCK = new THREE.Vector3(.008 * H, -.018 * H, .0195 * H);   // chwyt gałki korbki: bliżej kciuka i palca wskazującego
  const L = reka(1), Pr = reka(-1);
  if (!zima) { const pas = bryla3(new THREE.CylinderGeometry(.0205 * H, .0205 * H, .011 * H, 20), '#4a3a2c', gr * .5); pas.scale.z = .82; pas.position.y = -.0055 * H; L.nadg.add(pas); const tar = bryla3(new THREE.CylinderGeometry(.0115 * H, .0115 * H, .006 * H, 20), '#d8dde2', gr * .4), szk = bryla3(new THREE.CylinderGeometry(.0088 * H, .0088 * H, .0064 * H, 18), '#f7f4e8', 0, { tusz: false }); for (const m of [tar, szk]) { m.rotation.x = Math.PI / 2; m.position.set(0, -.0055 * H, .0185 * H); L.nadg.add(m); } }   // zegarek
   // postać stoi przodem do kamery: jej PRAWA ręka jest po stronie −x (wędka w prawej, lewa kręci korbką)
  // ---- wędka w prawej dłoni: rękojeść, kołowrotek pod blankiem, blank jako jedna skórowana rurka na 6 kościach (płynne ugięcie) ----
  const d = new THREE.Vector3(-.85, -.32, .55).normalize(), dolS = new THREE.Vector3(0, 0, -1); dolS.sub(d.clone().multiplyScalar(dolS.dot(d))).normalize();
  const wedka = new THREE.Group(); wedka.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(d, dolS), d, dolS)); wedka.position.y = -.03 * H; Pr.nadg.add(wedka);
  // korek ø ok. 2,2 cm (palce go obejmują), ciemna stopka, przelotka uchwytu i pierścień przy blanku
  { const ko = bryla3(new THREE.CylinderGeometry(.0106 * H, .0114 * H, .172 * H, 22, 1), '#c9a46a', gr * .6, { map: texKorek() }); ko.position.y = -.015 * H; wedka.add(ko); }
  for (const [y0r, y1r, R0, kol] of [[-.1155, -.097, .0128, '#33363d'], [.066, .074, .0098, '#33363d']]) { const m = bryla3(new THREE.CylinderGeometry(R0 * H, R0 * H, (y1r - y0r) * H, 18), kol, gr * .5, { map: y0r < 0 ? texKarby(3) : texMetalS(kol) }); m.position.y = (y0r + y1r) / 2 * H; wedka.add(m); }
  const reel = new THREE.Group(); reel.position.y = .02 * H; wedka.add(reel);
  // KOŁOWROTEK SPINNINGOWY wg proporcji prawdziwego (wielkość 2500–3000; 1 H ≈ 1,9 m): oś szpuli ok. 9 cm pod wędką, korpus 5 cm, rotor ø 5,5 cm, szpula ø 4,8 cm, korbka 5 cm.
  // Układ: +y = ku szczytówce, +z = od wędki w dół, ±x = strona korbki.
  const ZK = .046, CIEM = '#2f343c', SZARY = '#59626c', SREB = '#d3d9de';
  const tocz = (pr, kol, g2 = gr * .35, n = 28, map = null) => bryla3(new THREE.LatheGeometry(pr.map(([rr, y]) => new THREE.Vector2(rr * H, y * H)), n), kol, g2, { map: map || texMetalS(kol) });   // bryła toczona wokół osi y: [promień, y]
  const elipsa = (sr, kol, g2) => bryla3(siatka((f, h) => { const [w, g, cy, cz] = sr(f), th = h * Math.PI * 2; return [Math.cos(th) * w * H, (cy + Math.sin(th) * g) * H, cz * H]; }, 14, 18, true, true), kol, g2);   // przekroje w płaszczyźnie xy wzdłuż z
  { const st = bryla3(new THREE.CapsuleGeometry(.0042 * H, .03 * H, 6, 14), CIEM, gr * .3); st.scale.set(1, 1, .55); st.position.set(0, 0, .0125 * H); reel.add(st);   // stopka na korku, dociśnięta dwoma pierścieniami
    for (const y of [-.017, .017]) { const m = bryla3(new THREE.CylinderGeometry(.0132 * H, .0132 * H, .005 * H, 20), CIEM, gr * .35); m.position.y = y * H; reel.add(m); } }
  reel.add(elipsa(f => { const e = sm(f); return [lerp(.0034, .0052, e), lerp(.0062, .0085, Math.abs(2 * f - 1) ** 2), lerp(0, -.009, e), lerp(.0125, .038, f)]; }, SZARY, gr * .4));   // nóżka: smukła, lekko odchylona do tyłu
  const korp = bryla3(new THREE.SphereGeometry(.014 * H, 24, 18), SZARY, gr * .5, { map: texMetalS(SZARY, 1) }); korp.scale.set(.82, 1.18, 1.02); korp.position.set(0, -.0135 * H, ZK * H); reel.add(korp);   // korpus z przekładnią
  { const t = tocz([[0, -.0315], [.0045, -.031], [.0062, -.028], [.0066, -.022]], CIEM); t.position.z = ZK * H; reel.add(t); }   // tylna zaślepka
  const rotor = new THREE.Group(); rotor.position.z = ZK * H; reel.add(rotor);   // rotor z kabłąkiem obraca się przy kręceniu
  rotor.add(tocz([[.008, -.0035], [.0128, -.001], [.0142, .004], [.0145, .0105], [.0132, .0112]], CIEM, gr * .4, 28, texMetalS(CIEM, 1)));
  for (const sx of [-1, 1]) { const ram = bryla3(new THREE.CapsuleGeometry(.0026 * H, .0165 * H, 5, 10), CIEM, gr * .3); ram.scale.z = 1.7; ram.position.set(sx * .0155 * H, .0135 * H, 0); rotor.add(ram);
    const zaw = bryla3(new THREE.SphereGeometry(.0031 * H, 12, 10), SREB, gr * .25); zaw.position.set(sx * .0165 * H, .0225 * H, 0); rotor.add(zaw); }
  { const kab = bryla3(new THREE.TorusGeometry(.0165 * H, .0012 * H, 8, 36, Math.PI), SREB, gr * .22); kab.scale.y = 1.12; kab.position.y = .0235 * H; kab.rotation.x = .5; rotor.add(kab); }   // kabłąk ZAMKNIĘTY: drut przechodzi PRZED rantem szpuli od ramienia do ramienia (otwarty byłby odchylony na bok i odsłaniał szpulę)
  const rolka = new THREE.Object3D(); { const rl = bryla3(new THREE.CylinderGeometry(.0036 * H, .0036 * H, .0042 * H, 16), '#f0c24a', gr * .25); rl.rotation.x = .5; rl.position.set(.0165 * H, .0248 * H, .0012 * H); rotor.add(rl); rolka.position.set(.0168 * H, .0252 * H, .004 * H); rotor.add(rolka); }   // rolka kabłąka: tędy żyłka schodzi ze szpuli
  { const sp = tocz([[.0126, .0095], [.0129, .0165], [.0116, .0178], [.0104, .0182], [.0104, .0185]], SREB), zy = tocz([[.0104, .0182], [.0112, .021], [.0112, .0262], [.0106, .0288]], '#7bc043', gr * .2, 28, texZylka()), kr = tocz([[.0106, .0286], [.0126, .0294], [.0126, .0306], [.0088, .0318], [.0086, .0318]], SREB, gr * .3), ham = tocz([[.0088, .0314], [.0088, .0336], [.0076, .0348], [0, .035]], CIEM, gr * .3);
    for (const m of [sp, zy, kr, ham]) { m.position.z = ZK * H; reel.add(m); } }   // szpula: spódnica, żyłka, rant, pokrętło hamulca
  // korbka (po stronie lewej ręki – strona ustalana niżej): krótka oś z korpusu, ramię w płaszczyźnie obok, gałka na końcu wystaje na zewnątrz
  const OSK = .024, RK = .0285 * H, GX = .022;   // płaszczyzna ramienia (od środka korpusu), promień korbki, środek pięści na gałce (od ramienia)
  const korbaOs = new THREE.Group(); korbaOs.position.set(0, -.0125 * H, ZK * H); reel.add(korbaOs);
  const strKorby = new THREE.Group(); korbaOs.add(strKorby);   // odbijana, gdy lewa ręka jest po drugiej stronie
  { const tul = tocz([[.0078, .008], [.0062, .0135], [.0046, .016], [.0046, .024]], CIEM, gr * .35, 20); tul.rotation.z = -Math.PI / 2; strKorby.add(tul); }
  const korbaRam = new THREE.Group(); strKorby.add(korbaRam);
  { const pia = bryla3(new THREE.CylinderGeometry(.0052 * H, .0052 * H, .0055 * H, 18), SREB, gr * .3); pia.rotation.z = Math.PI / 2; pia.position.x = OSK * H; korbaRam.add(pia);
    const N = 16, ram = bryla3(siatka((f, h) => { const th = h * Math.PI * 2, w = lerp(.0042, .0032, f); return [(OSK + .004 * sm(f) + Math.cos(th) * .0021) * H, Math.sin(th) * w * H, f * RK]; }, N, 14, true, true), SREB, gr * .3); korbaRam.add(ram); }   // płaskie ramię, lekko odgięte na zewnątrz
  const galka = new THREE.Object3D(); galka.position.set((OSK + GX) * H, 0, RK); korbaRam.add(galka);   // środek pięści
  { const g1 = tocz([[.0026, .0255], [.0026, .032], [.0056, .0335], [.0082, .0385], [.0088, .044], [.008, .0495], [.005, .0535], [0, .0545]], CIEM, gr * .3, 20, texKarby(7)); g1.rotation.z = -Math.PI / 2; g1.position.z = RK; korbaRam.add(g1); }   // gałka: owalna, ok. 4 cm – chwytają ją kciuk i dwa pierwsze palce
  const NSEG = 6, LR = dlWedki, segs = []; let rodzic = new THREE.Bone(); rodzic.position.y = .07 * H; wedka.add(rodzic); segs.push(rodzic);
  for (let i = 1; i <= NSEG; i++) { const b = new THREE.Bone(); b.position.y = LR / NSEG * H; rodzic.add(b); segs.push(b); rodzic = b; }
  // geometria blanku w układzie grupy wędki (oś +y), wagi: liniowo między sąsiednimi kośćmi
  const gB = (() => { const NTb = 8, NUb = 60, poz = [], si = [], sw = [], idx = [];
    for (let i = 0; i <= NUb; i++) { const f = i / NUb, y = .07 * H + f * LR * H, r = (.0054 - .0034 * f) * H, s = f * NSEG, k = Math.min(NSEG - 1, Math.floor(s)), w = s - k;
      for (let j = 0; j <= NTb; j++) { const th = j / NTb * Math.PI * 2; poz.push(Math.cos(th) * r, y, Math.sin(th) * r); si.push(k, k + 1, 0, 0); sw.push(1 - w, w, 0, 0); } }
    for (let i = 0; i < NUb; i++) for (let j = 0; j < NTb; j++) { const a = i * (NTb + 1) + j, b = a + NTb + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: poz.length / 3 }, (_, k) => [(k % (NTb + 1)) / NTb, Math.floor(k / (NTb + 1)) / NUb]).flat(), 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  wiazania.push(skora(gB, texBlank(), segs, gr * .45, wedka));
  const przelotki = []; for (let i = 2; i < NSEG; i++) { const Rp = (.0135 - i * .0021) * H, zp = Rp * 1.05 + .0045 * H, pr = bryla3(new THREE.TorusGeometry(Rp, .0014 * H, 8, 22), '#c9ced3', gr * .3, { map: texMetalS('#c9d0d6') }); pr.rotation.x = Math.PI / 2; pr.position.set(0, 0, zp); segs[i].add(pr); przelotki.push(pr);
    const wkl = bryla3(new THREE.TorusGeometry(Rp * .8, .0011 * H, 6, 20), '#3f6fd0', 0, { tusz: false }); wkl.rotation.x = Math.PI / 2; wkl.position.copy(pr.position); segs[i].add(wkl);   // wkładka ceramiczna
    for (const s of [-1, 1]) segs[i].add(odcinek3(new THREE.Vector3(0, s * Rp * 1.35, .003 * H), new THREE.Vector3(0, s * Rp * .12, zp - Rp * .95), .0011 * H, '#c9ced3', gr * .2)); }   // przelotka stoi w poprzek żyłki (żyłka przechodzi przez środek kółka), na dwóch stopkach
  // przelotka szczytowa: kółko nasadzone na sam czubek blanku, w jego osi (żyłka wychodzi ze szczytówki)
  { const ps = bryla3(new THREE.TorusGeometry(.0042 * H, .0016 * H, 6, 14), '#c9ced3', gr * .3); ps.rotation.x = Math.PI / 2; ps.position.set(0, .002 * H, 0); segs[NSEG].add(ps); }
  // KIWOK (wędka podlodowa): cienka sprężynka przedłużająca szczytówkę, pod ciężarem przynęty ugina się w dół ok. 30–45° (Decathlon),
  // drga razem z przynętą, a przy braniu prostuje się albo przestaje drgać. Żyłka wychodzi z jego końca (czubek()). Ugięcie: st.kiwok (rad), drgania: st.kiwokDrz.
  const kiwokSegs = []; let koniec = segs[NSEG];
  if (kiwok) { const NK = 9, LK = .085 * H;
    for (let i = 0; i < NK; i++) { const sg = new THREE.Object3D(); sg.position.y = i ? LK / NK : .004 * H; koniec.add(sg); kiwokSegs.push(sg);
      const r0 = (.0028 - .0016 * i / NK) * H, r1 = (.0028 - .0016 * (i + 1) / NK) * H, c = bryla3(new THREE.CylinderGeometry(r1, r0, LK / NK * 1.02, 6), i < 2 ? '#3a3a3a' : '#d8dde2', gr * .2);
      c.position.y = LK / NK / 2; sg.add(c); koniec = sg; }
    const kul = bryla3(new THREE.SphereGeometry(.0055 * H, 10, 8), '#ff5a1f', gr * .2); kul.position.y = LK / NK; koniec.add(kul);   // świecąca końcówka (widać ją na tle śniegu)
    const k2 = new THREE.Object3D(); k2.position.y = LK / NK; koniec.add(k2); koniec = k2; }
  const czubekObj = new THREE.Object3D(); koniec.add(czubekObj);
  const zylkaW = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * (przelotki.length + 2)), 3)), new THREE.LineBasicMaterial({ color: '#e9efe6' })); zylkaW.frustumCulled = false; zylkaW.layers.set(POSTACIE); wedka.add(zylkaW);
  const ulozZylke = () => { wedka.updateMatrixWorld(true); const at = zylkaW.geometry.attributes.position; [rolka, ...przelotki, czubekObj].forEach((o, i) => { const q = wedka.worldToLocal(o.getWorldPosition(new THREE.Vector3())); at.setXYZ(i, q.x, q.y, q.z); }); at.needsUpdate = true; };
  // cień kontaktowy
  const cien = new THREE.Mesh(new THREE.CircleGeometry(.2 * H, 24), new THREE.MeshBasicMaterial({ color: '#1e1428', transparent: true, opacity: .4, depthWrite: false }));
  cien.material.userData.jasnosc = .15; cien.rotation.x = -Math.PI / 2; cien.scale.set(1, siedzi ? 1.4 : .7, 1); cien.position.set(0, .004 * H, siedzi ? .1 * H : .02 * H); cien.layers.set(POSTACIE); grupa.add(cien);
  grupa.updateMatrixWorld(true); wiazania.forEach(w => w.wiaz());
  let stronaKorby = 1;
  const ustawKorbe = () => {};
  // korbka ustawiana co klatkę w układzie wędkarza: 7 cm na lewo od korpusu kołowrotka, oś obrotu pozioma (lewo–prawo), jak w kołowrotku spinningowym
  const qTmp = new THREE.Quaternion(), vTmp = new THREE.Vector3();
  const polozKorbe = () => { grupa.updateMatrixWorld(true);
    { const dol = new THREE.Vector3(0, -1, 0).transformDirection(wedka.matrixWorld.clone().invert()); reel.rotation.y = Math.atan2(dol.x, dol.z); reel.updateMatrixWorld(true); }   // kołowrotek wisi pod wędką (obrót wokół osi wędki)
    stronaKorby = korp.worldToLocal(L.bark.getWorldPosition(new THREE.Vector3())).x >= 0 ? 1 : -1;   // korbka od strony lewej ręki; oś prostopadła do wędki, jak w prawdziwym kołowrotku
    strKorby.scale.x = stronaKorby; korbaOs.updateMatrixWorld(true); };
  grupa.traverse(o => { if (o.isMesh) o.renderOrder = kb; });
  // ---- pozy i płynne mieszanie ----
  const POZY = {
    spokoj: { pWx: 0, pWz: 0, pochyl: .02, skret: 0, kolana: .06, pSx: -.45, pSz: .16, pE: -1.15, lSx: -.08, lSz: -.16, lE: -.3, gX: 0, ugiecie: 0 },
    hol: { pWx: 0, pWz: 0, pochyl: -.15, skret: .2, kolana: .28, pSx: -.8, pSz: .25, pE: -1.0, lSx: -.75, lSz: .3, lE: -.75, gX: -.12, ugiecie: 1 },
    korba: { pSx: .3, pSz: -1.4, pE: -.4, pWx: .6, pWz: -.3 },   // dłonie razem przed klatką („jak do modlitwy”), łokcie symetrycznie, wędka ukośnie w górę w prawo
    korbaHol: { pSx: .3, pSz: -1.4, pE: -.4, pWx: .6, pWz: -.3 },
    trzyma: { pWx: 0, pWz: 0, pochyl: .06, skret: -.1, kolana: .08, pSx: -.3, pSz: .2, pE: -.9, lSx: -1.15, lSz: .05, lE: -.55, gX: .12, ugiecie: 0 },
  };
  // ---- ręce nie wchodzą w tułów: próbki wzdłuż ramienia, przedramienia i dłoni sprawdzane względem bryły tułowia (przekroje SEK
  // w układzie kości, która go wygina); przy kolizji ręka odsuwa się przed tułów (gdy jest z przodu) albo na bok – w kilku krokach ----
  const tmpW = new THREE.Vector3(), ARM_R = .042 * H;
  const glebokosc = (wp, rr = ARM_R) => { const pK = kregoslup.worldToLocal(wp.clone()), kos = pK.y / H + YM + .11 > YM + .18 ? klatka : kregoslup, yR = kos === klatka ? YM + .21 : YM + .11;
    const p = kos === klatka ? klatka.worldToLocal(wp.clone()) : pK; p.y += yR * H; const yy = p.y / H + (siedzi ? .1 : 0);
    if (yy < y0 - .02 || yy > .64) return [0, p];   // pacha i bark (nasada ręki w tułowiu) pomijane
    const [a, b2, , n] = P(Math.min(1, Math.max(0, (yy - y0) / (y1 - y0)))), wyp = p.z > 0 ? 1.06 : 1;
    const v = Math.pow(Math.abs(p.x) / (a * H + rr), n) + Math.pow(Math.abs(p.z) / (b2 * wyp * H + rr), n); return [1 - v, p]; };
  const probki = R => { const pb = R.bark.getWorldPosition(new THREE.Vector3()), pl = R.lokiec.getWorldPosition(new THREE.Vector3()), pn = R.nadg.getWorldPosition(new THREE.Vector3()), pd = R.dl.getWorldPosition(new THREE.Vector3()), o = [];
    for (let i = 3; i <= 6; i++) o.push([pb.clone().lerp(pl, i / 6), (.04 - .006 * i / 6) * H * .85]); for (let i = 1; i <= 6; i++) o.push([pl.clone().lerp(pn, i / 6), (.034 - .005 * i / 6) * H * .85]); o.push([pd, .036 * H]); return o; };
  const bezKolizji = (R, sx) => {   // korekta liczona krokami, ale nakładana płynnie (R.kor) – ręka nie przeskakuje
    grupa.updateMatrixWorld(true); const x0 = R.bark.rotation.x, z0 = R.bark.rotation.z; szukajMiejsca(R, sx);
    const cx = R.bark.rotation.x - x0, cz = R.bark.rotation.z - z0, kk = dtK <= 0 || dtK > .5 ? 1 : 1 - Math.exp(-dtK * 11); R.kor ??= [cx, cz]; R.kor[0] += (cx - R.kor[0]) * kk; R.kor[1] += (cz - R.kor[1]) * kk;
    R.bark.rotation.x = x0 + R.kor[0]; R.bark.rotation.z = z0 + R.kor[1]; R.bark.updateMatrixWorld(true); };
  let dtK = -1; const szukajMiejsca = (R, sx) => {
    let odw = 0;
    for (let it = 0; it < 24; it++) {
      R.bark.updateMatrixWorld(true); let max = 0;
      for (const [q, rr] of probki(R)) { const [g] = glebokosc(q, rr); if (g > max) max = g; }
      if (max <= 0) return;
      const krok = .025 + max * .15;   // najpierw lekkie odwiedzenie ramienia na bok; gdy to za mało – ręka wysuwa się przed tułów
      if (odw < .45) { R.bark.rotation.z += sx * krok; odw += krok; } else R.bark.rotation.x -= krok;
    } };
  grupa.userData.debugRak = () => { grupa.updateMatrixWorld(true); return [Pr, L].map(R => ({ x: +R.bark.rotation.x.toFixed(2), z: +R.bark.rotation.z.toFixed(2), prob: probki(R).map(q => { const [g, p] = glebokosc(q[0], q[1]); return [+(p.x / H).toFixed(3), +(p.y / H).toFixed(3), +(p.z / H).toFixed(3), +g.toFixed(2)]; }) })); };
  grupa.userData.kolizjeRak = () => { grupa.updateMatrixWorld(true); let m = 0; for (const R of [Pr, L]) for (const q of probki(R)) m = Math.max(m, glebokosc(q[0], q[1])[0]); return m; };
  const CHWYT = [-.035, .59, .14], KIER_WEDKI = [-.16, .8, .58], BIEG = [1, -.55, .1], BIEGP = [-1, -.5, .4];   // BIEGP: biegun łokcia prawej ręki (w układzie postaci)
  grupa.userData.ustawKorbe3D = (c, b, bp) => { CHWYT.splice(0, 3, ...c); BIEG.splice(0, 3, ...b); if (bp) BIEGP.splice(0, 3, ...bp); };   // strojenie pozy kręcenia   // BIEG: biegun łokcia lewej ręki (prawa lustrzanie)   // ułamki H: chwyt prawą dłonią przed klatką, kierunek wędki (w górę, w prawo, do przodu)
  const wedkaQ0 = wedka.quaternion.clone();
  // IK dwóch kości (bark → łokieć → dłoń) do punktu T (świat); biegun łokcia w układzie wędkarza; waga w (0..1) miesza z pozą
  const zasieg = (d, M) => { const k = .92 * M, r = .075 * M; return d < k ? d : k + r * (1 - Math.exp(-(d - k) / r)); };   // miękka granica zasięgu ręki – łokieć nie strzela przy prostowaniu
  const ik2 = (R, T, biegun, w) => { grupa.updateMatrixWorld(true); const Sb = R.bark.getWorldPosition(new THREE.Vector3()), s0 = R.bark.getWorldScale(new THREE.Vector3()).y;
    const a1 = .125 * H * s0, b1 = .145 * H * s0, dv = T.clone().sub(Sb), dd = zasieg(dv.length(), a1 + b1), dir = dv.normalize();
    const alfa = Math.acos(Math.max(-1, Math.min(1, (a1 * a1 + dd * dd - b1 * b1) / (2 * a1 * dd))));
    const pole = biegun.clone().applyQuaternion(grupa.getWorldQuaternion(new THREE.Quaternion())); pole.sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
    const E = Sb.clone().addScaledVector(dir, a1 * Math.cos(alfa)).addScaledVector(pole, a1 * Math.sin(alfa));
    const loc = (o, v) => v.applyQuaternion(o.parent.getWorldQuaternion(new THREE.Quaternion()).invert());
    R.bark.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), loc(R.bark, E.clone().sub(Sb).normalize())), w); R.bark.updateMatrixWorld(true);
    const El = R.lokiec.getWorldPosition(new THREE.Vector3()); R.lokiec.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), loc(R.lokiec, T.clone().sub(El).normalize())), w); R.lokiec.updateMatrixWorld(true); };
  // ---- NOGI: stopy stoją na ziemi (IK dwóch kości biodro → kolano → kostka), miednica porusza się nad nimi ----
  const HK = .045, LU = .17, LG = .165;   // wysokość kostki nad ziemią, udo, goleń (ułamki H)
  const stopaP = th => th >= 0 ? [HK * Math.cos(th) + .06 * Math.sin(th), .06 - .06 * Math.cos(th) + HK * Math.sin(th)] : [HK * Math.cos(th) - .045 * Math.sin(th), -.045 + .045 * Math.cos(th) + HK * Math.sin(th)];   // [y, dz] kostki przy przechyle stopy th wokół palców (pięta w górze) albo pięty (palce w górze)
  // jeden krok nogi: faza jak w st.krok (podparcie od pi/2), Lk – długość kroku / H; podparcie 56% cyklu, stopa cofa się dokładnie w tempie marszu
  const PODP = .56, cyklStopy = (faz, Lk) => { let q = ((faz - Math.PI / 2) / (2 * Math.PI)) % 1; if (q < 0) q += 1; const zF = .47 * Lk, zB = zF - 2 * PODP * Lk;
    if (q < PODP) { const s = q / PODP, th = s < .16 ? -.3 * (1 - sm(s / .16)) : s > .48 ? .8 * ((s - .48) / .52) ** 1.7 : 0, [y, dz] = stopaP(th); return [y, zF - 2 * q * Lk + dz, th]; }
    const u = (q - PODP) / (1 - PODP), m = -2 * (1 - PODP) * Lk, th = lerp(.8, -.3, sm(u)) + .25 * Math.sin(Math.PI * u) ** 2 * (1 - u), [y, dz] = stopaP(th), u2 = u * u, u3 = u2 * u;
    return [y + .03 * Math.sin(Math.PI * u) ** 2, (2 * u3 - 3 * u2 + 1) * zB + (u3 - 2 * u2 + u) * m + (3 * u2 - 2 * u3) * zF + (u3 - u2) * m + dz, th]; };
  const nogaIK = (nn, A, th, yaw, w) => { const qM = miednica.quaternion, Ph = nn.biodro.position.clone().applyQuaternion(qM).add(miednica.position), d = A.clone().sub(Ph), D = Math.min(d.length(), (LU + LG) * .998 * H), a1 = LU * H, b1 = LG * H; d.normalize();
    const f = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), X = new THREE.Vector3().crossVectors(d.clone().negate(), f).normalize(), al = Math.acos(Math.max(-1, Math.min(1, (a1 * a1 + D * D - b1 * b1) / (2 * a1 * D)))), be = Math.PI - Math.acos(Math.max(-1, Math.min(1, (a1 * a1 + b1 * b1 - D * D) / (2 * a1 * b1))));
    const Y = d.applyAxisAngle(X, -al).negate(), Qu = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y))), QX = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), be);
    nn.biodro.quaternion.slerp(qM.clone().invert().multiply(Qu), w); nn.kolano.quaternion.slerp(QX, w); nn.kostka.quaternion.slerp(Qu.clone().multiply(QX).invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(th, yaw, 0, 'YXZ'))), w); };
  let Lkr = .62 / 1.9, pKr = null;   // długość kroku mierzona z przebytej drogi i fazy st.krok (stopy nie ślizgają się przy żadnym tempie); można podać st.dlKroku (m)
  const stan = { ...POZY.spokoj, kleczy: 0 }; let tPop = null, kw = 0, kwR = 0, wLr = 0, wPr = 0, katKorby = 0, wLs = 0, wPs = 0, celLo = null, celPo = null; const faza = (globalThis.losuj ?? Math.random)() * 6;
  const sk = o => o.getWorldScale(new THREE.Vector3()).y;   // skala świata (długości kości w metrach sceny)
  const anim = (t, st = {}) => {
    if (kiwokSegs.length) { const kat = (st.kiwok ?? .65) + (st.kiwokDrz ?? 0) * Math.sin(t * 31) * .5; kiwokSegs.forEach((sg, i) => { sg.rotation.x = i ? kat / (kiwokSegs.length - 1) : 0; }); }   /* ugięcie kiwoka w stronę spodu wędki (+z) */
    const cel = { ...(st.hol ? POZY.hol : st.trzyma ? POZY.trzyma : POZY.spokoj) }; cel.kleczy = st.kleczy ?? 0;
    if ((st.bezWedki || (st.wedkaNaW ?? 0) > .99) && !st.hol && !st.trzyma) { cel.pSx = -.08; cel.pSz = .16; cel.pE = -.3; }   // pusta ręka zwisa swobodnie
    if (st.schyl) { cel.pochyl += .8 * st.schyl; cel.kolana += .5 * st.schyl * (1 - (st.kleczy ?? 0)); cel.gX += .3 * st.schyl; }   // schyl: pochylenie (i przysiad) – np. przy odkładaniu ryby
    if (st.korba) cel.skret -= .2;   // przy kręceniu lewy bark lekko do przodu – ręka sięga gałki ugięta, nie wyprostowana
   // prowadzenie / hol z kręceniem: wędka przed brzuchem, kołowrotek w zasięgu lewej ręki
    if (st.rzut !== undefined) { const p = Math.min(1, Math.max(0, st.rzut)), a = p < .35 ? sm(p / .35) : 1 - sm((p - .35) / .4);
      cel.pSx = lerp(-.4, -2.5, a) + (p > .35 ? -.25 * sm((p - .35) / .3) * (1 - sm((p - .7) / .3)) : 0); cel.pE = lerp(-1.2, -.5, a); cel.skret = .35 * a - .15 * sm((p - .4) / .3); cel.pochyl = -.17 * a + .17 * sm((p - .4) / .3) * (1 - .6 * sm((p - .75) / .25)); cel.kolana = .1 + .22 * sm(p / .3) * (1 - sm((p - .4) / .35)); cel.pWx = -.62 * a + .35 * sm((p - .5) / .15) * (1 - sm((p - .75) / .25)); cel.lSx = -.08 - .5 * a; cel.lE = -.3 - .5 * a; }
    const dt = tPop === null ? -1 : t - tPop; tPop = t; dtK = dt; const k = dt <= 0 || dt > .5 ? 1 : 1 - Math.exp(-dt * (st.rzut !== undefined ? 13 : 7));
    for (const kl in cel) stan[kl] += (cel[kl] - stan[kl]) * k;
    const S = stan, odd = Math.sin(t * 2.2 + faza), drz = S.ugiecie * (.04 * Math.sin(t * 9) + .025 * Math.sin(t * 23)), kol = Math.sin(t * .6 + faza);
    const kl = S.kleczy ?? 0;   // klęczenie: uda pionowo, golenie płasko do tyłu, kolana na podłodze – biodra na wysokości uda
    const ch = siedzi ? 0 : st.chod ?? 0, fk = st.krok ?? 0;
    miednica.position.set((kol * .011 * (1 - kl) * (1 - ch) + .012 * ch * Math.cos(fk) * -1) * H, lerp((YM - .335 * (1 - Math.cos(.9 * S.kolana))) * H, .228 * H, kl) + ch * (-.018 + .014 * Math.cos(2 * fk)) * H, 0);   /* w chodzie biodra kołyszą się nad nogą podpartą i opadają przy postawieniu stopy */   // przysiad: biodra opadają o tyle, ile skracają się zgięte nogi
    kregoslup.rotation.set(S.pochyl * .5, (S.skret + .05 * Math.sin(t * .4 + faza)) * .5, -kol * .012);
    klatka.rotation.set(S.pochyl * .5, (S.skret + .05 * Math.sin(t * .4 + faza)) * .5, -kol * .012);
    const zB = st.zBioder ?? 0, pB = S.pochyl * zB; miednica.rotation.x = pB; kregoslup.rotation.x *= 1 - zB; klatka.rotation.x *= 1 - zB;   // zBioder: skłon z bioder przy prostych plecach (0 – zgina się tylko kręgosłup)
    klatka.position.y = (.1 + .002 * odd) * H;
    nogi.forEach(({ biodro, kolano, kostka, sx }) => { if (siedzi) { biodro.rotation.set(-1.45, 0, 0); kolano.rotation.x = 1.45; kostka.rotation.x = 0; }
      else { biodro.rotation.set(lerp(-S.kolana * .9, -.08, kl), 0, sx * (.035 + .008 * kol * sx) * (1 - kl) + sx * .06 * kl); kolano.rotation.x = lerp(S.kolana * 1.8, 1.62, kl); kostka.rotation.x = lerp(-S.kolana * .9, .9, kl);
        if (st.nogiRoz) biodro.rotation.z += sx * .5 * st.nogiRoz;   // nogi rozstawione na boki (np. leżenie na lodzie – rozłożony ciężar)
        if (st.kopanie) { const f = t * 7.5 + (sx > 0 ? 0 : Math.PI); biodro.rotation.x += .35 * st.kopanie * Math.sin(f); kolano.rotation.x += .5 * st.kopanie * Math.max(0, Math.sin(f + 1.2)); kostka.rotation.x += .4 * st.kopanie; }   // pracuje nogami (żabka/nożyce w wodzie)
        if (st.chod) { const f = (st.krok ?? 0) + (sx > 0 ? 0 : Math.PI), c = st.chod; biodro.rotation.x += -.42 * c * Math.sin(f); const zg = .75 * c * Math.max(0, Math.cos(f)); kolano.rotation.x += zg; kostka.rotation.x += -.35 * zg + .15 * c * Math.sin(f); } } });   // chód: st.krok – faza kroku (rad), st.chod – waga 0..1 (płynne ruszanie i zatrzymanie)
    if (pB) nogi.forEach(({ biodro }) => { biodro.rotation.x -= pB; });   // nogi zostają w miejscu
    if (ch) { miednica.rotation.y = -.13 * ch * Math.sin(fk); miednica.rotation.z = .035 * ch * Math.cos(fk); kregoslup.rotation.y += .15 * ch * Math.sin(fk); klatka.rotation.y += .14 * ch * Math.sin(fk); kregoslup.rotation.z -= .03 * ch * Math.cos(fk); kregoslup.rotation.x += .05 * ch; } else miednica.rotation.y = miednica.rotation.z = 0;   // przeciwskręt bioder i barków
    if (ch) { grupa.updateWorldMatrix(true, false); const p = grupa.getWorldPosition(new THREE.Vector3()), sG = grupa.getWorldScale(new THREE.Vector3()).x; if (pKr && Math.abs(fk - pKr[1]) > 1e-4 && dt > 0 && dt < .5) { const L = Math.hypot(p.x - pKr[0].x, p.z - pKr[0].z) / Math.abs(fk - pKr[1]) * Math.PI / (H * sG); if (L > .15 && L < .48) Lkr += (L - Lkr) * (1 - Math.exp(-dt * 10)); } pKr = [p, fk]; if (st.dlKroku) Lkr = st.dlKroku / (H * sG); } else pKr = null;
    const wN = siedzi ? 0 : 1 - Math.min(1, Math.max(st.kopanie ?? 0, st.nogiRoz ?? 0));
    if (wN > 0) nogi.forEach(nn => { const { sx } = nn, [yc, zc, thc] = cyklStopy(fk + (sx > 0 ? 0 : Math.PI), Lkr), kk = sm(sx < 0 ? kl / .65 : (kl - .35) / .65), thk = 1.25 * kk, [yk, dk] = stopaP(thk);   // klękanie: najpierw cofa się jedna noga (kolano na ziemię), potem druga
      const A = new THREE.Vector3(sx * lerp(lerp(.066, .05, ch), .062, kl) * H, lerp(yk + .014 * Math.sin(Math.PI * kk), yc, ch) * H, lerp(-.215 * kk + dk * (1 - kk * .35), zc, ch) * H); nogaIK(nn, A, lerp(thk, thc, ch), sx * .13 * (1 - .6 * ch) * (1 - kl), wN); });
    glowa.rotation.set(S.gX + (st.glowaX ?? 0) + .025 * odd, (.14 * Math.sin(t * .35 + faza) + .05 * Math.sin(t * .83 + 2 * faza)) * (1 - S.ugiecie * .6) - .16 * ch * Math.sin(fk), .03 * Math.sin(t * 1.1 + faza) + (st.glowa ?? 0));
    const pod = st.podrywanie ? Math.max(0, Math.sin(t * 5)) ** 6 : 0;
    Pr.bark.rotation.set(S.pSx - .08 * pod + .02 * Math.sin(t * 1.4 + faza), 0, -S.pSz); Pr.lokiec.rotation.x = S.pE - .25 * pod; Pr.nadg.rotation.set(-.35 * pod + drz - (st.reka ?? 0) + (S.pWx ?? 0), 0, S.pWz ?? 0);   // pWx/pWz: nadgarstek prawej ręki (kąt wędki w dłoni)
    L.bark.rotation.set(S.lSx + .03 * Math.sin(t * 1.4 + faza + 1), 0, -S.lSz); L.lokiec.rotation.x = S.lE; L.nadg.rotation.x = -.1;
    if (st.chod) { const k = st.krok ?? 0; const am = .42 * st.chod, wp = st.bezWedki ? 1 : .35; L.bark.rotation.x += am * Math.sin(k); Pr.bark.rotation.x -= am * wp * Math.sin(k); L.lokiec.rotation.x -= st.chod * (.18 - .22 * Math.sin(k)); if (st.bezWedki) Pr.lokiec.rotation.x -= st.chod * (.18 + .22 * Math.sin(k)); }   // ręce w rytmie kroków (przeciwnie do nóg); cele IK nadpisują
    // kręcenie kołowrotkiem (st.korba): korbka obraca się (ok. 1,1 obr./s), lewa dłoń trzyma gałkę – ręka liczona z IK dwóch kości, płynnie wchodzi i schodzi (waga kw)
    kwR += ((st.korba ? 1 : 0) - kwR) * k; kw = sm(kwR); const wK = 2 * Math.PI * (st.obrotyKorby ?? 1.1);   // korbka kręci się tylko, gdy wędkarz kręci (waga kw), inaczej stoi
    katKorby = dt <= 0 || dt > .5 ? wK * t * kw : katKorby + wK * dt * kw; korbaRam.rotation.x = katKorby; rotor.rotation.y = katKorby * 2;   // kierunek jak przy zwijaniu: górą do przodu (od wędkarza)
    bezKolizji(Pr, -1);
    // KRĘCENIE: wędka ustawiona w układzie wędkarza (chwyt prawą dłonią po prawej od środka, szczytówka w górę i w prawo), prawa ręka dochodzi do chwytu
    // przez IK, lewa do gałki; łokcie lustrzanie – ręce symetryczne „jak do modlitwy”, bez krzyżowania
    if (kw > 1e-4) { grupa.updateMatrixWorld(true); const gq = grupa.getWorldQuaternion(new THREE.Quaternion()), gs = grupa.getWorldScale(new THREE.Vector3()).x;
      const CH = st.chwytWedki ?? CHWYT, G = grupa.localToWorld(new THREE.Vector3(CH[0] * H, CH[1] * H, CH[2] * H)),   /* st.chwytWedki / st.kierWedki: inna pozycja wędki (np. podlodowa: nisko, w stronę przerębli) */ Sp = Pr.bark.getWorldPosition(new THREE.Vector3());
      ik2(Pr, G, new THREE.Vector3(...BIEGP), kw);   // łokieć pod i za dłonią – przedramię w jednej linii z wędką (do przodu)
      // orientacja wędki: oś +y wędki wzdłuż D (w układzie wędkarza), roll tak, by kołowrotek (+z wędki) wisiał w dół
      const D = new THREE.Vector3(...(st.kierWedki ?? KIER_WEDKI)).normalize().applyQuaternion(gq), dol = new THREE.Vector3(0, -1, 0); dol.sub(D.clone().multiplyScalar(dol.dot(D))).normalize();
      const X = new THREE.Vector3().crossVectors(D, dol), qW = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, D, dol));
      if (wedka.parent === Pr.nadg) wedka.quaternion.copy(wedkaQ0).slerp(Pr.nadg.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(qW), kw); }
    else if (wedka.parent === Pr.nadg) wedka.quaternion.copy(wedkaQ0);
    // kciuk wzdłuż trzymanego przedmiotu (st.wzdluzP: true = wzdłuż wędki ku szczytówce; st.wzdluzL / st.wzdluzP: wektor świata – np. sztyca podbieraka ku obręczy):
    // dłoń obraca się tak, by przedmiot przechodził przez pięść (nad zgiętymi palcami, pod kciukiem), a kciuk leżał na nim w stronę szczytu.
    // Dłoń zostaje przy nadgarstku – to wędka przesuwa się do pięści (bez zmiany kierunku), ZANIM lewa ręka sięgnie do gałki korbki.
    const wzdluz = (R, d0, rusz) => { if (!d0 || R.kw < .01) return; grupa.updateMatrixWorld(true);
      const d = d0 === true ? new THREE.Vector3(0, 1, 0).applyQuaternion(wedka.getWorldQuaternion(new THREE.Quaternion())) : d0.clone(), qn = R.nadg.getWorldQuaternion(new THREE.Quaternion());
      const x = d.normalize().multiplyScalar(R.sx), y = Math.abs(x.y) < .8 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 1, 0).applyQuaternion(qn); y.addScaledVector(x, -y.dot(x)).normalize();   /* palce w dół, wokół przedmiotu */
      const z = new THREE.Vector3().crossVectors(x, y), qc = qn.clone().invert().multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)));
      R.dl.quaternion.copy(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI, 0)).slerp(qc, R.kw)); if (d0 === true || (R === Pr && st.uchwytP)) R.dl.position.set(0, -.016 * H, 0).applyQuaternion(R.dl.quaternion).add(new THREE.Vector3(0, -.014 * H, 0)); R.dl.updateMatrixWorld(true);   /* dłoń obraca się wokół nadgarstka – nigdy nie odrywa się od ręki */
      if (rusz && d0 === true && wedka.parent === R.nadg) { const u1 = R.dl.localToWorld(PIESC.clone()), o = wedka.getWorldPosition(new THREE.Vector3()), v = u1.clone().sub(o);
        const pw = o.add(v.addScaledVector(d, -v.dot(d)).multiplyScalar(R.kw)); wedka.position.copy(R.nadg.worldToLocal(pw)); grupa.updateMatrixWorld(true); } };
    if (!(st.wzdluzP === true)) Pr.dl.position.lerp(new THREE.Vector3(0, -.03 * H, 0), k);
    Pr.kw += ((st.wzdluzP ? 1 : 0) - Pr.kw) * k; Pr.kciukW(st.kciukZgiety ? 0 : Pr.kw);   /* st.kciukZgiety: pięść wokół uchwytu (np. pałąka wiadra), kciuk owinięty, nie wzdłuż */
    if (wedka.parent === Pr.nadg) { wedka.userData.p0 ??= wedka.position.clone(); wedka.position.copy(wedka.userData.p0); }
    wzdluz(Pr, st.wzdluzP, true);
    polozKorbe();
    if (kw > 1e-4) { grupa.updateMatrixWorld(true);
      const cel = galka.getWorldPosition(new THREE.Vector3()), Sb = L.bark.getWorldPosition(new THREE.Vector3()), a1 = .125 * H * sk(L.bark), b1 = .145 * H * sk(L.bark), q0b = L.bark.quaternion.clone(), q0l = L.lokiec.quaternion.clone();
      const biegL = new THREE.Vector3(BIEG[0], BIEG[1], BIEG[2]).applyQuaternion(grupa.getWorldQuaternion(new THREE.Quaternion())), odw = q => q.parent.getWorldQuaternion(new THREE.Quaternion()).invert(), dolV = new THREE.Vector3(0, -1, 0);
      const doGalki = (T, w) => { const dv = T.clone().sub(Sb), dd = zasieg(dv.length(), a1 + b1), dir = dv.normalize(), alfa = Math.acos(Math.max(-1, Math.min(1, (a1 * a1 + dd * dd - b1 * b1) / (2 * a1 * dd))));
        const pole = biegL.clone().sub(dir.clone().multiplyScalar(biegL.dot(dir))).normalize(), E = Sb.clone().addScaledVector(dir, a1 * Math.cos(alfa)).addScaledVector(pole, a1 * Math.sin(alfa));   // łokieć lustrzanie do prawego
        L.bark.quaternion.copy(q0b.clone().slerp(new THREE.Quaternion().setFromUnitVectors(dolV, E.sub(Sb).normalize().applyQuaternion(odw(L.bark))), w)); L.bark.updateMatrixWorld(true);
        const El = L.lokiec.getWorldPosition(new THREE.Vector3()); L.lokiec.quaternion.copy(q0l.clone().slerp(new THREE.Quaternion().setFromUnitVectors(dolV, T.clone().sub(El).normalize().applyQuaternion(odw(L.lokiec))), w)); L.nadg.rotation.x = lerp(-.1, .25, w); L.nadg.updateMatrixWorld(true);
        if (wolnaL) { const qn = L.nadg.getWorldQuaternion(new THREE.Quaternion()), x = new THREE.Vector3(-stronaKorby * L.sx, 0, 0).applyQuaternion(reel.getWorldQuaternion(new THREE.Quaternion())), y = new THREE.Vector3(0, 1, 0).applyQuaternion(qn); y.addScaledVector(x, -y.dot(x)).normalize();   // pięść wzdłuż gałki, kciukiem do kołowrotka, obrót wokół nadgarstka
          { const g = new THREE.Vector3(0, 1, 0), wz = new THREE.Vector3().crossVectors(y, x); x.applyAxisAngle(y, Math.max(-1, Math.min(1, wz.dot(g) * 6)) * KCIUK_W_GORE); }   // dłoń przekręcona o 30°: kciuk wyżej niż mały palec
          qL.setFromEuler(new THREE.Euler(0, Math.PI, 0)).slerp(qn.invert().multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y)))), w); L.dl.quaternion.copy(qL); L.dl.position.set(0, -.016 * H, 0).applyQuaternion(qL).add(new THREE.Vector3(0, -.014 * H, 0)); L.dl.updateMatrixWorld(true); } };
      const wolnaL = !st.ulozL && !st.wzdluzL && !st.kciukL && !st.podRyba, qL = new THREE.Quaternion(); L.dl.position.set(0, -.03 * H, 0);
      const T = cel.clone(); for (let i = 0; i < 3; i++) { doGalki(T, 1); T.add(cel).sub(L.dl.localToWorld(PIESCK.clone())); }   // w gałkę trafia środek pięści, nie nadgarstek
      doGalki(T, kw); }
    else { L.dl.position.set(0, -.03 * H, 0); bezKolizji(L, 1); }
    // dłonie do punktów w świecie (st.celL / st.celP, wagi st.wL / st.wP mieszane płynnie): np. obie dłonie pod rybą, prawa ze szczypcami
    if (st.celL) celLo = st.celL; if (st.celP) celPo = st.celP;
    wLr += ((st.celL ? (st.wL ?? 1) : 0) - wLr) * k; wPr += ((st.celP ? (st.wP ?? 1) : 0) - wPr) * k; wLs = sm(wLr); wPs = sm(wPr);   // łagodny start i koniec sięgania
    // IK celuje w środek DŁONI (nie w nadgarstek): po pierwszym przebiegu cel przesuwany o błąd dłoni i drugi przebieg – obie dłonie dokładnie w punktach
    const osDloni = (R, d) => { if (!d) return; R.nadg.updateMatrixWorld(true); const qn = R.nadg.getWorldQuaternion(new THREE.Quaternion()), y = new THREE.Vector3(0, 1, 0).applyQuaternion(qn), x = d.clone().normalize();
      y.addScaledVector(x, -y.dot(x)).normalize(); const z = new THREE.Vector3().crossVectors(x, y); R.dl.quaternion.copy(qn.invert().multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)))); R.dl.updateMatrixWorld(true); };
    const doDloni = (R, T, pole, w, piesc, os) => { ik2(R, T, pole, w); R.nadg.rotation.x = lerp(R.nadg.rotation.x, .5, w); osDloni(R, os); R.dl.updateMatrixWorld(true);
      const p = (piesc === 'kp' ? R.kp : piesc ? R.uchwyt : R.dl).getWorldPosition(new THREE.Vector3()); ik2(R, T.clone().multiplyScalar(2).sub(p), pole, w); R.nadg.rotation.x = lerp(R.nadg.rotation.x, .5, w); osDloni(R, os); };   // piesc: w cel trafia środek zaciśniętej pięści
    // dłoń nigdy za tułowiem: cel co najmniej 0,15 m przed linią barków (w układzie wędkarza)
    const przed = T => { grupa.updateMatrixWorld(true); const p = grupa.worldToLocal(T.clone()), zMin = (klatka.getWorldPosition(new THREE.Vector3()), .15 * H / 1.9 + grupa.worldToLocal(L.bark.getWorldPosition(new THREE.Vector3())).z); if (p.z < zMin) p.z = zMin; return grupa.localToWorld(p); };
    if (celLo) celLo = przed(celLo); if (celPo) celPo = przed(celPo);
    if (wLs > 1e-4 && celLo) doDloni(L, celLo, new THREE.Vector3(.6, -1, -.2), wLs, (st.chwytL ?? 0) > .7);   // L jest po stronie +x modelu – łokieć na zewnątrz
    if (wPs > 1e-4 && celPo) doDloni(Pr, celPo, new THREE.Vector3(-.6, -1, -.2), wPs, st.chwytKP ? 'kp' : (st.chwytP ?? 0) > .7, st.osP);
    // kciuk w zadanym kierunku (np. wzdłuż szczypiec, w stronę szczęk): obrót dłoni wokół osi przedramienia
    // st.podRyba: dłonie wewnętrzną stroną do góry, palce od wędkarza (pod rybą, palce podwinięte na jej boki)
    if (st.podRyba) { grupa.updateMatrixWorld(true); const F = new THREE.Vector3(0, 0, 1).applyQuaternion(grupa.getWorldQuaternion(new THREE.Quaternion())).setY(0).normalize(), up = new THREE.Vector3(0, 1, 0);
      const yL = F.clone().negate();
      for (const [R, w] of [[L, wLs], [Pr, wPs]]) if (w > .01) { const a = (st.podRybaRoll ?? 0) * (R === L ? 1 : -1), xb = new THREE.Vector3().crossVectors(yL, up), zr = up.clone().multiplyScalar(Math.cos(a)).addScaledVector(xb, Math.sin(a)), xr = new THREE.Vector3().crossVectors(yL, zr), Qw = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xr, yL, zr));   // podRybaRoll: obrót dłoni wokół palców (kciuk w górę za rybą)
        R.nadg.updateMatrixWorld(true); const q = R.nadg.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(Qw); R.dl.quaternion.copy(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI, 0)).slerp(q, w)); } }
    // ułożenie dłoni (obrót wokół przedramienia, kciuk i palce sztywno związane jak w prawdziwej dłoni):
    // 'wew' – kciuk od wewnątrz, palce w dół; 'gora' – kciuk do góry, palce do wewnątrz; 'zew' – kciuk na zewnątrz, palce do góry
    const ulozenie = (R, tryb) => { grupa.updateMatrixWorld(true); const gq = grupa.getWorldQuaternion(new THREE.Quaternion()), prawoC = new THREE.Vector3(1, 0, 0).applyQuaternion(gq);
      const sr = R === L ? -1 : 1, srodek = prawoC.multiplyScalar(sr), c = tryb === 'wew' ? new THREE.Vector3(0, -1, 0) : tryb === 'zew' ? new THREE.Vector3(0, 1, 0) : tryb === 'gw' ? srodek.clone().add(new THREE.Vector3(0, -1, 0)).normalize() : srodek;   // 'gw': pół drogi – kciuk skośnie w górę i do wewnątrz   // L jest po stronie +x modelu – środek ciała w −x
      R.nadg.updateMatrixWorld(true); const qn = R.nadg.getWorldQuaternion(new THREE.Quaternion()), F = new THREE.Vector3(0, -1, 0).applyQuaternion(qn).addScaledVector(new THREE.Vector3(0, -1, 0), R === L ? st.zgiecieL ?? 0 : st.zgiecieP ?? 0).normalize();   // zgięcie nadgarstka w dół względem przedramienia
      const zz = c.addScaledVector(F, -c.dot(F)), dlz = zz.length(), wU = Math.min(1, Math.max(0, (dlz - .15) / .3));   // gdy przedramię prawie równoległe do kierunku palców (zwisająca ręka) – ułożenie wygasa (bez migotania)
      if (wU <= 0) { R.dl.rotation.set(0, Math.PI, 0); return; }
      const y = F.clone().negate(), z = zz.normalize(), x = new THREE.Vector3().crossVectors(y, z);
      R.dl.quaternion.copy(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI, 0)).slerp(qn.invert().multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z))), wU * ((R === L ? st.ulozWL : st.ulozWP) ?? 1))); };   // st.ulozWL / st.ulozWP 0..1: płynne wejście ułożenia
    if (st.ulozL) ulozenie(L, st.ulozL); if (st.ulozP) ulozenie(Pr, st.ulozP);
    if (!st.podRyba) for (const [R, d] of [[L, st.ulozL ? 'x' : st.kciukL], [Pr, st.ulozP ? 'x' : st.osP ? null : st.kciukP]]) { if (d === 'x') continue; if (R === Pr && st.osP && wPs > 1e-4) continue; if (!d) { if (R === L && kw > 1e-4 && !st.wzdluzL) continue; R.dl.rotation.set(0, Math.PI, 0); continue; }   // pełne wyzerowanie (po chwycie „pod rybą” zostawał przechył dłoni)
      R.nadg.updateMatrixWorld(true); const dl2 = d.clone().applyQuaternion(R.nadg.getWorldQuaternion(new THREE.Quaternion()).invert()); R.dl.rotation.set(0, Math.atan2(dl2.x, dl2.z) - R.kciuk, 0); }
    // odkładanie wędki: st.wedkaQ (kwaternion świata) z wagą st.wedkaW; st.odlozona – wędka zostaje w świecie (np. leży w łodzi), dłoń wolna
    if (wedka.parent === Pr.nadg && st.wedkaQ) { grupa.updateMatrixWorld(true); wedka.quaternion.copy(wedka.quaternion.clone().slerp(Pr.nadg.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(st.wedkaQ), st.wedkaW ?? 1)); }
    // wędka odkładana na przedmiot i podnoszona z niego (np. leży na dnie łódki w czasie płynięcia): st.wedkaNa = obiekt (łódka),
    // st.wedkaNaPoz / st.wedkaNaQ = położenie i obrót wędki w jego układzie, st.wedkaNaW 0..1 (0 – w dłoni, 1 – leży). Pośrednie wagi: płynne przejście
    // między dłonią a miejscem odłożenia – dłoń prowadzi IK do uchwytu (st.celP = wedkaUchwyt()), więc wędka nie „teleportuje się”.
    if (wedka.parent === Pr.nadg && st.wedkaNa && (st.wedkaNaW ?? 0) > 0) { const w = Math.min(1, st.wedkaNaW); grupa.updateMatrixWorld(true); st.wedkaNa.updateMatrixWorld(true);
      const pH = wedka.getWorldPosition(new THREE.Vector3()), qH = wedka.getWorldQuaternion(new THREE.Quaternion()), sW = wedka.getWorldScale(new THREE.Vector3());
      const pR = new THREE.Vector3(), qR = new THREE.Quaternion(), sR = new THREE.Vector3(); st.wedkaNa.matrixWorld.clone().multiply(new THREE.Matrix4().compose(st.wedkaNaPoz, st.wedkaNaQ, new THREE.Vector3(1, 1, 1))).decompose(pR, qR, sR);
      const M = Pr.nadg.matrixWorld.clone().invert().multiply(new THREE.Matrix4().compose(pH.lerp(pR, w), qH.slerp(qR, w), sW)), s0 = new THREE.Vector3();
      M.decompose(wedka.position, wedka.quaternion, s0); wedka.updateMatrixWorld(true); }
    if (st.odlozona && wedka.parent === Pr.nadg) { let r = grupa; while (r.parent) r = r.parent; grupa.updateMatrixWorld(true); r.attach(wedka); }
    wedka.visible = !st.bezWedki;   // wędka odłożona (np. leży w łodzi jako osobny rekwizyt)
    for (const [R, c] of [[L, st.chwytL ?? (kw > .5 ? .9 : .35)], [Pr, st.chwytP ?? (st.bezWedki ? .35 : .95)]]) { R.cs += (c - R.cs) * k;   // chwyt: 0 luźno … 1 pięść
      R.palce.forEach(([k1, k2], i) => { const o = R === Pr && (st.wzdluzP === true || st.uchwytP) ? R.kw * R.cs : 0; k1.rotation.x = lerp(-(.25 + 1.15 * R.cs) - .04 * i * R.cs, -1.02, o); k2.rotation.x = lerp(-(.35 + 1.35 * R.cs), -1.3, o); }); }   // na korku palce owijają uchwyt (o), bez niego zwykła pięść
    // kciuk wzdłuż przedmiotu – lewa dłoń (np. sztyca podbieraka); prawa ustawiona wcześniej, przed korbką – tu tylko ponownie po ułożeniu dłoni
    L.kw += ((st.wzdluzL ? 1 : 0) - L.kw) * k; L.kg = (L.kg || 0) + ((!st.wzdluzL && !st.ulozL && !st.kciukL && !st.podRyba ? kw : 0) - (L.kg || 0)) * k; /* przy korbce kciuk leży na górze gałki, nie zwisa */ L.kciukW(L.kw, L.kg); wzdluz(L, st.wzdluzL, false); wzdluz(Pr, st.wzdluzP, false);
    // st.uchwytP (punkt świata) + st.wzdluzP (oś): trzymany uchwyt (pałąk wiadra, rączka) przechodzi dokładnie przez środek pięści – między palcami a dłonią
    if (st.uchwytP && st.wzdluzP && wPs > 1e-4) { const T = Pr.nadg.getWorldPosition(new THREE.Vector3()); for (let i = 0; i < 5; i++) { T.add(st.uchwytP).sub(Pr.dl.localToWorld(PIESC.clone())); ik2(Pr, T, new THREE.Vector3(-.6, -1, -.2), wPs); wzdluz(Pr, st.wzdluzP, false); } }
    segs.forEach((s, i) => { if (i) s.rotation.x = S.ugiecie * (.06 + i * .045) + drz * .5 * (i / NSEG); }); ulozZylke();
    const mina = st.mina || 'spokojny', f = ((t + faza) % 2.9) / 2.9, mrug = mina === 'mrug' ? 1 : f > .93 ? Math.sin(Math.PI * (f - .93) / .07) ** 1.5 : 0;   // mrugnięcie ok. 0,2 s, powieka schodzi i wraca płynnie
    oczy.forEach(({ o, zr, pow }) => { pow.rotation.x = lerp(mina === 'zdziwiony' ? -.95 : mina === 'skupiony' ? -.22 : mina === 'usmiech' ? -.4 : -.52, .62, mrug); zr.rotation.set(.04, .26 * Math.sin(t * .35 + faza) - o.rotation.y * .8, 0); });
    brwi.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = (b.userData.y0 + (mina === 'zdziwiony' ? .01 : mina === 'skupiony' ? -.005 : mina === 'usmiech' ? .003 : 0)) * H; b.rotation.z = s * (mina === 'skupiony' ? .2 : mina === 'zdziwiony' ? -.06 : 0); });
    for (const m of Object.values(usta)) m.visible = false; (usta[mina] || usta.spokojny).visible = true;
  };
  anim(0, {}); ustawKorbe();
  const czubek = () => czubekObj.localToWorld(new THREE.Vector3());
  const dlon = () => L.uchwyt.getWorldPosition(new THREE.Vector3());
  const wedkaUchwyt = (obj, poz, q) => { obj.updateMatrixWorld(true); return new THREE.Vector3(0, -.02 * H, 0).applyQuaternion(q).add(poz).applyMatrix4(obj.matrixWorld); };   // uchwyt wędki odłożonej (cel st.celP przy odkładaniu i podnoszeniu)
  grupa.userData.wedkarz = { anim, czubek, dlon, wedkaUchwyt, glowa, miednica, klatka, nogi, galka: () => galka.getWorldPosition(new THREE.Vector3()), lewa: L, prawa: Pr, pozy: POZY, rod: () => [wedka.localToWorld(new THREE.Vector3(0, -.1 * H, 0)), wedka.localToWorld(new THREE.Vector3(0, .3 * H, 0)), wedka.localToWorld(new THREE.Vector3(0, .69 * H, 0)), glowa.getWorldPosition(new THREE.Vector3())], dbg: () => ({ korp: korp.getWorldPosition(new THREE.Vector3()), strona: stronaKorby, reel: reel.getWorldPosition(new THREE.Vector3()), os: korbaOs.getWorldPosition(new THREE.Vector3()) }) };
  return grupa;
}

// =====================================================================================================
// RYBY KARPIOWATE 3D (płoć, ukleja) – bryła z przekrojów jak okoń/szczupak. Profil liczony z profilKarp (ten sam obrys co 2D),
// cechy gatunku z GATUNKI_KARP: płoć – czerwona tęczówka, czerwonawe płetwy brzuszne i odbytowa, duże łuski;
// ukleja – smukła, bardzo srebrna, pysk górny, długa płetwa odbytowa (FishBase, Wikipedia). Głowa w +x, TL ≈ 2,15 × wys.
// =====================================================================================================
const OBRYS_U = [0, .1, .2, .3, .4, .5, .6, .7, .8, .88, .94, .98, 1];
// obrysy zmierzone ze zdjęć prawdziwych ryb (narzedzia/obrys_ryby.py, wycinki assets/ryby/<obrysZ>.png): punkty OBRYS_UZ, głowa i pysk też z pomiaru
const OBRYS_UZ = [0,.05,.1,.15,.2,.25,.3,.35,.4,.45,.5,.55,.6,.65,.7,.75,.8,.85,.9,.93,.96,.98,1];
function przekrojeKarp(c, wezszy) {
  if (c.obrysZ) { const [G, D] = c.obrys, gl = c.glowa ?? .78, sU = c.szerU && (u => { const A = c.szerU; let i = 1; while (i < A.length - 1 && u > A[i][0]) i++; return A[i - 1][1] + (A[i][1] - A[i - 1][1]) * (u - A[i - 1][0]) / (A[i][0] - A[i - 1][0]); });
    const PR = OBRYS_UZ.map((u, i) => { const h = Math.max(.008, (G[i] - D[i]) / 2), yc = (G[i] + D[i]) / 2, ped = u < .14 ? .3 + .7 * Math.sin(Math.PI / 2 * u / .14) : 1;
      return [u, h, h * ped * (wezszy + (u > gl - .04 ? Math.min(1, (u - gl + .04) / (1.04 - gl) * 1.6) * (c.glowaSzer ?? .05) : 0)) * (u > .985 ? .8 : 1), yc, u > gl ? c.nG ?? 2.15 : 2.2]; });
    if (sU) for (const p of PR) p[2] = p[1] * sU(p[0]);
    if (c.tepy) { const [, h, w, , n] = PR[19], [, h0] = PR[18], y0 = PR[19][3], y1 = PR[22][3], p = Math.max(.45, Math.min(.7, (h0 - h) / .03 * .07 / h)); PR.length = 20;   // tępy, zaokrąglony pysk: wysokość maleje coraz szybciej, bez garbu
      for (const u of [.95, .97, .984, .994, 1]) { const k = u === 1 ? .16 : Math.pow((1 - u) / .07, p); PR.push([u, h * k, w * k, y0 + (y1 - y0) * (u - .93) / .07, n]); } }
    return PR; }
  if (c.obrys) {   // obrys gatunku: górna i dolna krawędź ciała (× długość ciała bez ogona) w punktach OBRYS_U – proporcje ze zdjęć/rycin
    const [G, D] = c.obrys, lin = (A, u) => { let i = 1; while (i < OBRYS_U.length - 1 && u > OBRYS_U[i]) i++; const t = (u - OBRYS_U[i - 1]) / (OBRYS_U[i] - OBRYS_U[i - 1]); return A[i - 1] + (A[i] - A[i - 1]) * t; };
    // głowa: od pokrywy skrzelowej (c.glowa) do pyska klinem (glowaP: 1 – prosty stożek, > 1 – tępa, zaokrąglona głowa), nie kulą
    const gl = c.glowa ?? .78, pG = c.glowaP ?? 1.3, Gg = lin(G, gl), Dg = lin(D, gl), Gt = G[G.length - 1], Dt = D[D.length - 1], P = [];
    for (let k = 0; k <= 50; k++) { const u = k / 50; let g = lin(G, u), d = lin(D, u);
      if (u > gl) { const x = (u - gl) / (1 - gl), e = .02, hm = (A0, At) => { const m0 = (A0 - lin(A, gl - e)) / e * (1 - gl), m1 = (At - A0) * pG * 1.35;   // Hermite: nachylenie karku = nachylenie ciała
          return (2 * x ** 3 - 3 * x ** 2 + 1) * A0 + (x ** 3 - 2 * x ** 2 + x) * m0 + (-2 * x ** 3 + 3 * x ** 2) * At + (x ** 3 - x ** 2) * m1; }; let A;
        A = G; g = hm(Gg, Gt); A = D; d = hm(Dg, Dt); }
      const h = Math.max(.008, (g - d) / 2), yc = (g + d) / 2, ped = u < .14 ? .3 + .7 * Math.sin(Math.PI / 2 * u / .14) : 1;
      P.push([u, h, h * ped * (wezszy + (u > gl - .04 ? (u - gl + .04) / (1.04 - gl) * (c.glowaSzer ?? .05) : 0)) * (u > .985 ? .8 : 1), yc, u > gl ? 2.15 : 2.2]); }
    return P; }
  const { gora, dol } = profilKarp(c), P = [];
  for (let k = 0; k <= 24; k++) { const u = k / 24, g = gora[k][1], d = dol[24 - k][1]; let h = Math.max(.012 * 740, (d - g) / 2) / 740, yc = (210 - (g + d) / 2) / 740;
    if (k === 0) h = Math.max(h, c.H * .14 / 740);
    const w = h * (wezszy + (u > .78 ? (u - .78) / .22 * .16 : 0)); P.push([u, h, w, yc, u > .9 ? 2.5 : 2.2]); }
  P[24][1] = Math.min(P[24][1], .016); P[24][2] = Math.min(P[24][2], .01);
  return P;
}
// =====================================================================================================
// ATLAS GATUNKÓW 3D – kolejne polskie ryby na tym samym modelu (bryła z przekrojów, tekstura malowana, płetwy-płaty, otoczka-tusz).
// Cechy rozpoznawcze wg Wikipedia (pl/en) i FishBase (Abramis brama, Cyprinus carpio, Tinca tinca, Carassius carassius,
// Squalius cephalus, Scardinius erythrophthalmus, Leuciscus aspius, Barbus barbus, Salmo trutta, Silurus glanis):
//  leszcz – bardzo wysoki, mocno spłaszczony, mała głowa, pysk dolny wysuwalny, długa płetwa odbytowa, ciemne płetwy, boki brązowozłote;
//  karp – krępy, wygięty grzbiet, długa płetwa grzbietowa, 2 pary wąsików, duże łuski z ciemnym brzegiem, złotobrązowy;
//  lin – gruby, drobne łuski w śluzie, oliwkowozłoty, czerwone oko, zaokrąglone płetwy, ogon prawie prosty, 1 para krótkich wąsików;
//  karaś pospolity – bardzo wysoki, długa wypukła płetwa grzbietowa, złocistobrązowy, bez wąsików;
//  kleń – wydłużony, walcowaty, duża szeroka głowa i pysk, łuski z ciemnym brzegiem („siatka”), płetwy brzuszne i odbytowa pomarańczowe,
//         płetwa odbytowa wypukła;
//  wzdręga – pysk górny skośny, płetwa grzbietowa za nasadą brzusznych, jaskrawoczerwone płetwy, mosiężne boki, złote oko;
//  boleń – wydłużony, srebrny, duży pysk górny (żuchwa wysunięta), małe oko, głęboko wcięty ogon;
//  brzana – wydłużona, płaski brzuch, długi ryj, pysk dolny z mięsistymi wargami, 4 wąsiki, płetwy brzuszne/odbytowa czerwonawe;
//  pstrąg potokowy – płetwa tłuszczowa, czarne i czerwone plamki (czerwone w jasnej obwódce), duży pysk, ogon lekko wcięty;
//  sum – bez łusek, szeroka płaska głowa, szeroki pysk, 2 długie wąsy + 4 krótkie na brodzie, maleńka płetwa grzbietowa,
//        bardzo długa płetwa odbytowa, zaokrąglony ogon, marmurkowy grzbiet, małe oczy.
// =====================================================================================================
Object.assign(GATUNKI_KARP, {
  // obrys: [górna krawędź, dolna krawędź] w punktach OBRYS_U (ogon 0 → pysk 1), × długość ciała bez płetwy ogonowej
  leszcz: { glowaP: 1.2, pletwyZ: { G: [[0.38,0.2117],[0.3755,0.2261],[0.3629,0.235],[0.3495,0.2422],[0.336,0.249],[0.3225,0.2558],[0.309,0.2627],[0.2957,0.27],[0.282,0.2764],[0.2685,0.2832],[0.255,0.29],[0.2421,0.2983],[0.2285,0.305],[0.214,0.3094],[0.1993,0.3133],[0.1843,0.3167],[0.1771,0.3062],[0.1863,0.2937],[0.19,0.2789],[0.1817,0.266],[0.18,0.2504],[0.18,0.234],[0.184,0.2193],[0.1883,0.2048],[0.1906,0.1894],[0.195,0.1749],[0.1995,0.1605],[0.2017,0.145]], O: [[0.3233,-0.19],[0.3233,-0.2079],[0.3144,-0.2222],[0.3013,-0.2337],[0.2873,-0.2433],[0.2734,-0.2532],[0.2593,-0.2624],[0.2452,-0.2717],[0.2314,-0.2817],[0.2169,-0.29],[0.201,-0.2917],[0.1844,-0.2917],[0.1672,-0.2933],[0.155,-0.2827],[0.1533,-0.2654],[0.1533,-0.2475],[0.1495,-0.2311],[0.1427,-0.216],[0.1347,-0.2013],[0.1267,-0.1867],[0.1152,-0.1735],[0.1049,-0.1599],[0.0933,-0.1467],[0.0818,-0.1335],[0.0703,-0.1203],[0.0571,-0.1088],[0.0456,-0.0956],[0.04,-0.08]], B: [[0.505,-0.195],[0.5,-0.2033],[0.4939,-0.2111],[0.4889,-0.2194],[0.4817,-0.2267],[0.4767,-0.235],[0.4705,-0.2428],[0.4632,-0.2501],[0.4571,-0.2579],[0.451,-0.2657],[0.4432,-0.2718],[0.4358,-0.2792],[0.4279,-0.285],[0.4197,-0.2903],[0.4119,-0.2964],[0.4031,-0.3],[0.3934,-0.2984],[0.3856,-0.2923],[0.3817,-0.2836],[0.38,-0.2739],[0.38,-0.2636],[0.38,-0.2532],[0.3817,-0.2436],[0.3841,-0.2342],[0.3867,-0.2249],[0.3883,-0.2153],[0.3917,-0.2063],[0.3933,-0.1967]], T: [[-0.0067,0.055],[-0.0334,0.06],[-0.0596,0.0663],[-0.0853,0.0736],[-0.1096,0.0846],[-0.1334,0.0967],[-0.158,0.1067],[-0.1847,0.1117],[-0.2121,0.1117],[-0.2377,0.104],[-0.2383,0.0782],[-0.2238,0.0554],[-0.2034,0.0351],[-0.1842,0.0142],[-0.1783,-0.0121],[-0.1883,-0.0368],[-0.2033,-0.0593],[-0.222,-0.0804],[-0.2317,-0.1052],[-0.2114,-0.1167],[-0.1854,-0.12],[-0.1594,-0.1133],[-0.1334,-0.1067],[-0.1073,-0.1],[-0.0824,-0.0907],[-0.0576,-0.081],[-0.032,-0.0733],[-0.0067,-0.065]] },
    obrysZ: '025+028+038+051+054+061+062+067+leszcz_mata+leszcz_mata2+leszcz_mata4', obrys: [[0.058,0.071,0.089,0.111,0.137,0.162,0.184,0.2,0.209,0.214,0.216,0.215,0.211,0.2,0.184,0.161,0.13,0.103,0.083,0.069,0.049,0.033,0.006], [-0.058,-0.078,-0.102,-0.126,-0.148,-0.165,-0.178,-0.187,-0.191,-0.191,-0.189,-0.184,-0.177,-0.168,-0.156,-0.139,-0.116,-0.095,-0.075,-0.062,-0.044,-0.027,-0.006]],
    pysk: 'dolny', szer: .27, glowaSzer: .1, luska: 10.8, luskiN: 53, luskiT: 22, luskaA: 2.3, grzbiet: '#35342e', bok: '#b9a77f', brzuch: '#e8dfcf', polysk: 'rgba(255,236,190,.3)',
    teczowka: '#cfc6a6', pletwy: ['#34322f', '#4c4844'], czerwone: ['#3a3835', '#57524c'], kolPiers: ['#5a544c', '#3c3935'], kolOgon: ['#2e2c2a', '#46423d', '#2c2d27'], linia: .55, glowa: .8,
    grzbietowa: [.42, .52, .23], odbytowa: [.07, .44, .17], brzuszne: .56, piersiowa: .79, oko: [.935, .4, .024], ogon: 'leszcz', ogonWys: .42, ogonDl: .26 },
  karp: { pletwyZ: { G: [[0.56,0.2244],[0.5567,0.2424],[0.5529,0.2602],[0.5472,0.2775],[0.5398,0.2942],[0.5306,0.31],[0.5188,0.3239],[0.503,0.3315],[0.491,0.3181],[0.4771,0.3064],[0.4614,0.2972],[0.4446,0.2899],[0.4273,0.284],[0.4099,0.2788],[0.3923,0.2737],[0.3748,0.2686],[0.3572,0.2637],[0.3396,0.2589],[0.322,0.254],[0.3044,0.2491],[0.2868,0.2445],[0.2691,0.2398],[0.2519,0.2338],[0.2355,0.2258],[0.2202,0.2158],[0.208,0.2024],[0.2026,0.1851],[0.2,0.167]], O: [[0.216,-0.1251],[0.2132,-0.1326],[0.2085,-0.1396],[0.2024,-0.1453],[0.1958,-0.15],[0.189,-0.1546],[0.1819,-0.1586],[0.1747,-0.1626],[0.1674,-0.1667],[0.1603,-0.1712],[0.1529,-0.1752],[0.1454,-0.1789],[0.1376,-0.1804],[0.1311,-0.1789],[0.124,-0.1773],[0.1157,-0.1772],[0.1098,-0.173],[0.1078,-0.1683],[0.1059,-0.1646],[0.104,-0.1596],[0.1021,-0.1537],[0.1018,-0.146],[0.1061,-0.139],[0.1104,-0.1328],[0.1126,-0.126],[0.1138,-0.1181],[0.114,-0.1098],[0.1133,-0.1013]], B: [[0.5075,-0.1594],[0.5017,-0.1648],[0.4963,-0.1705],[0.4909,-0.1762],[0.4854,-0.1819],[0.4798,-0.1874],[0.4742,-0.1928],[0.4684,-0.1981],[0.4622,-0.203],[0.4563,-0.2081],[0.45,-0.2128],[0.4431,-0.2168],[0.4362,-0.2206],[0.4286,-0.2229],[0.4207,-0.2234],[0.4134,-0.2206],[0.4085,-0.2147],[0.4073,-0.2082],[0.4077,-0.2024],[0.4089,-0.1966],[0.4106,-0.1911],[0.4128,-0.1857],[0.415,-0.1809],[0.4184,-0.1758],[0.4225,-0.171],[0.4272,-0.1664],[0.4319,-0.1619],[0.4366,-0.1575]], T: [[-0.0067,0.0749],[-0.0365,0.0839],[-0.0662,0.0938],[-0.0959,0.1039],[-0.1255,0.1144],[-0.1545,0.1265],[-0.1833,0.1386],[-0.2135,0.141],[-0.2266,0.1273],[-0.226,0.1125],[-0.2223,0.0937],[-0.2162,0.0656],[-0.2013,0.0383],[-0.1817,0.015],[-0.1771,-0.0097],[-0.1969,-0.0328],[-0.2079,-0.0618],[-0.2103,-0.0894],[-0.2154,-0.1102],[-0.2214,-0.1332],[-0.2122,-0.1547],[-0.1818,-0.1472],[-0.1529,-0.1351],[-0.1239,-0.1229],[-0.0947,-0.1113],[-0.0656,-0.0994],[-0.0362,-0.0881],[-0.0067,-0.0774]] },
    obrysZ: '083+087+089+karp_mata+karp_podbierak+karp_lustrzen_biale', obrys: [[0.077,0.09,0.119,0.148,0.171,0.189,0.202,0.215,0.225,0.231,0.231,0.229,0.226,0.22,0.209,0.192,0.164,0.131,0.099,0.078,0.054,0.034,0.004], [-0.077,-0.084,-0.096,-0.109,-0.121,-0.132,-0.141,-0.149,-0.154,-0.157,-0.158,-0.156,-0.152,-0.145,-0.136,-0.123,-0.105,-0.086,-0.069,-0.058,-0.04,-0.024,-0.004]], glowaP: 1.6,
    pysk: 'koncowy', szer: .55, luska: 14.7, luskiN: 36, luskiT: 12, luskaA: 2.3, grzbiet: '#3a3a20', bok: '#ae883a', brzuch: '#e9d49a', polysk: 'rgba(255,230,150,.24)',
    teczowka: '#d9a83c', pletwy: ['#3e3420', '#5e4a30'], czerwone: ['#b2663a', '#8f5532'], kolPiers: ['#9a7448', '#6e5636'], kolOgon: ['#a45e38', '#6a5636', '#3a3a20'], linia: .5, glowa: .74,
    grzbietowa: [.3, .66, .13], odbytowa: [.14, .24, .12], brzuszne: .6, piersiowa: .73, oko: [.915, .41, .026], ogon: 'karp', ogonWys: .36, ogonDl: .23, kolWasy: '#7a5c34',
    wasy: [[.99, .6, .03, .004, 1.1, .7], [.972, .62, .05, .0048, 1.25, .9]] },
  lin: { glowaP: 2.1, pletwyZ: { G: [[0.4133,0.19],[0.4133,0.2064],[0.4067,0.2201],[0.3974,0.2326],[0.3853,0.243],[0.3749,0.2551],[0.3656,0.2677],[0.3502,0.2667],[0.3358,0.2717],[0.324,0.2827],[0.3136,0.2948],[0.3031,0.3067],[0.2866,0.3067],[0.2709,0.305],[0.2559,0.3017],[0.2416,0.2966],[0.2295,0.2862],[0.2179,0.2746],[0.2048,0.2665],[0.1956,0.2539],[0.1899,0.2399],[0.1867,0.2248],[0.1883,0.2091],[0.1947,0.1953],[0.2028,0.1822],[0.212,0.1697],[0.2236,0.1581],[0.2317,0.145]], O: [[0.2067,-0.1367],[0.2067,-0.15],[0.2033,-0.1619],[0.194,-0.1693],[0.1836,-0.1764],[0.1732,-0.1833],[0.162,-0.1883],[0.151,-0.194],[0.1397,-0.1986],[0.1283,-0.2033],[0.117,-0.208],[0.1052,-0.2117],[0.0933,-0.215],[0.0807,-0.2167],[0.0674,-0.2167],[0.0549,-0.2149],[0.0445,-0.2078],[0.0337,-0.2017],[0.0223,-0.1973],[0.0119,-0.1902],[0.0049,-0.1799],[0.005,-0.1679],[0.0124,-0.1576],[0.0222,-0.1494],[0.0316,-0.14],[0.04,-0.1302],[0.0433,-0.1183],[0.0433,-0.105]], B: [[0.4517,-0.1717],[0.4517,-0.1839],[0.4517,-0.1962],[0.4468,-0.2065],[0.4382,-0.2152],[0.4302,-0.2233],[0.4214,-0.2317],[0.4119,-0.2383],[0.4031,-0.2467],[0.3935,-0.2532],[0.3834,-0.2583],[0.3718,-0.2567],[0.3602,-0.2583],[0.35,-0.2633],[0.3391,-0.2667],[0.3282,-0.27],[0.3171,-0.2671],[0.3133,-0.2564],[0.315,-0.2448],[0.3179,-0.2338],[0.3183,-0.2217],[0.3167,-0.2101],[0.3116,-0.1999],[0.3064,-0.1898],[0.305,-0.1781],[0.305,-0.1658],[0.3101,-0.1567],[0.3217,-0.155]], T: [[-0.0067,0.0883],[-0.0354,0.0921],[-0.0637,0.097],[-0.0914,0.1033],[-0.1189,0.11],[-0.1472,0.115],[-0.1754,0.12],[-0.2037,0.125],[-0.2319,0.13],[-0.2595,0.1233],[-0.27,0.0977],[-0.2777,0.0706],[-0.2657,0.0457],[-0.2561,0.0194],[-0.2617,-0.0077],[-0.275,-0.0325],[-0.2705,-0.0605],[-0.279,-0.0873],[-0.2645,-0.1088],[-0.2361,-0.1133],[-0.2064,-0.115],[-0.1768,-0.1133],[-0.1485,-0.1085],[-0.1207,-0.1024],[-0.0928,-0.0967],[-0.0642,-0.0925],[-0.0356,-0.0883],[-0.0067,-0.085]] },
    obrysZ: '048+055+083+106+108+110+lin_deska+lin_podbierak+lin_trawa', obrys: [[0.086,0.087,0.095,0.108,0.125,0.144,0.162,0.176,0.183,0.184,0.181,0.177,0.172,0.164,0.152,0.137,0.116,0.096,0.075,0.061,0.044,0.029,0.008], [-0.086,-0.1,-0.111,-0.121,-0.129,-0.137,-0.145,-0.154,-0.16,-0.165,-0.166,-0.166,-0.162,-0.157,-0.149,-0.14,-0.126,-0.108,-0.087,-0.072,-0.051,-0.032,-0.008]],
    pysk: 'koncowy', szer: .55, luska: 5.3, luskiN: 105, luskiT: 45, luskaA: .5, grzbiet: '#2b301c', bok: '#6c6a32', brzuch: '#c2ae62', polysk: 'rgba(240,225,120,.22)',
    teczowka: '#e0412a', pletwy: ['#2c331c', '#424a28'], czerwone: ['#323a1d', '#4b5430'], kolPiers: ['#4a5430', '#2f3720'], kolOgon: ['#2a3219', '#3e4626', '#26301a'], linia: .5, glowa: .78,
    grzbietowa: [.42, .54, .13, 'wypukly'], odbytowa: [.2, .3, .11, 'wypukly'], brzuszne: .56, piersiowa: .74, oko: [.925, .4, .021], ogon: 'sciety', ogonWys: .34, ogonDl: .2,
    brzSk: 1.25, piersZaokr: true, kolWasy: '#5a6030', wasy: [[.975, .58, .028, .0042, 1.3, .6]] },
  karas: { glowaP: 1.6, pletwyZ: { O: [[0.19,-0.15],[0.1852,-0.1598],[0.1764,-0.1669],[0.1677,-0.174],[0.1594,-0.1823],[0.1511,-0.1906],[0.1427,-0.1989],[0.134,-0.206],[0.1257,-0.2143],[0.1169,-0.2215],[0.1073,-0.2267],[0.0962,-0.2283],[0.0852,-0.23],[0.0741,-0.2317],[0.0631,-0.23],[0.0519,-0.2286],[0.0433,-0.2224],[0.0417,-0.2113],[0.0417,-0.1996],[0.0417,-0.1878],[0.0417,-0.1761],[0.0417,-0.1643],[0.0417,-0.1526],[0.04,-0.1416],[0.04,-0.1298],[0.0417,-0.1188],[0.0449,-0.1084],[0.045,-0.0967]], T: [[-0.0067,0.085],[-0.0402,0.0917],[-0.0722,0.1022],[-0.1038,0.1133],[-0.1353,0.125],[-0.1672,0.1355],[-0.201,0.1417],[-0.2345,0.1483],[-0.2687,0.1533],[-0.3021,0.1463],[-0.3083,0.1153],[-0.2933,0.0852],[-0.2749,0.0566],[-0.2567,0.0278],[-0.25,-0.0043],[-0.2733,-0.031],[-0.2902,-0.0602],[-0.2992,-0.0908],[-0.2945,-0.1228],[-0.2696,-0.1454],[-0.2366,-0.14],[-0.2036,-0.1319],[-0.1721,-0.1204],[-0.1406,-0.1089],[-0.1073,-0.1017],[-0.0741,-0.0941],[-0.0409,-0.0867],[-0.0067,-0.0817]] },
    obrysZ: '003+029+073+082+109+123+karas_siatka+karas_trawa+karas_zloty', obrys: [[0.08,0.092,0.12,0.152,0.181,0.207,0.228,0.243,0.249,0.248,0.242,0.236,0.229,0.22,0.206,0.187,0.16,0.131,0.103,0.085,0.059,0.036,0.007], [-0.08,-0.091,-0.109,-0.128,-0.145,-0.159,-0.17,-0.178,-0.184,-0.186,-0.186,-0.184,-0.18,-0.173,-0.163,-0.149,-0.131,-0.112,-0.088,-0.072,-0.049,-0.03,-0.007]],
    pysk: 'koncowy', szer: .36, luska: 16.1, luskiN: 33, luskiT: 15, luskaA: 2, grzbiet: '#3f361a', bok: '#c29a42', brzuch: '#efd9a0', polysk: 'rgba(255,232,160,.26)',
    teczowka: '#d6b05a', pletwy: ['#6e4a2a', '#8e5a32'], czerwone: ['#a8643a', '#874f30'], kolPiers: ['#b07a4a', '#8a5a36'], kolOgon: ['#86522f', '#74552f', '#3f361a'], linia: .5, glowa: .74,
    grzbietowa: [.25, .64, .14, 'wypukly'], odbytowa: [.15, .25, .11], brzuszne: .57, piersiowa: .73, oko: [.925, .41, .028], ogon: 'wciety', ogonWys: .38, ogonDl: .21 },
  klen: { nozdrza: [.957, .35], kolNozdrza: '#4a4c40', glowaP: 1.4, pletwyZ: { G: [[0.4608,0.1417],[0.4591,0.1503],[0.4574,0.1588],[0.4549,0.1672],[0.4511,0.1751],[0.4465,0.1825],[0.4415,0.1896],[0.4361,0.1964],[0.4305,0.203],[0.4251,0.2099],[0.4193,0.2164],[0.4132,0.2227],[0.4067,0.2285],[0.399,0.2304],[0.3909,0.229],[0.3833,0.2249],[0.3761,0.2199],[0.3697,0.2141],[0.3652,0.2068],[0.3617,0.1992],[0.3594,0.1909],[0.3593,0.1822],[0.3609,0.1737],[0.3631,0.1655],[0.3651,0.1575],[0.3672,0.1496],[0.3691,0.1417],[0.3717,0.1345]], O: [[0.2434,-0.094],[0.2432,-0.1011],[0.2415,-0.1085],[0.2396,-0.1159],[0.2377,-0.1233],[0.2344,-0.1303],[0.2289,-0.1352],[0.2228,-0.1387],[0.2166,-0.1419],[0.2103,-0.1458],[0.2037,-0.1489],[0.1968,-0.1515],[0.1894,-0.1533],[0.1817,-0.1534],[0.1741,-0.1517],[0.1668,-0.1488],[0.16,-0.1451],[0.1542,-0.1402],[0.1491,-0.1353],[0.1447,-0.1301],[0.1408,-0.1246],[0.1377,-0.1182],[0.1364,-0.1107],[0.1375,-0.1032],[0.1397,-0.0964],[0.1415,-0.0895],[0.1438,-0.083],[0.1459,-0.0764]], B: [[0.4891,-0.1256],[0.486,-0.1314],[0.4821,-0.137],[0.4774,-0.1423],[0.4716,-0.1466],[0.4661,-0.1513],[0.4605,-0.1558],[0.4558,-0.1609],[0.4507,-0.1659],[0.4455,-0.1706],[0.4402,-0.1753],[0.4348,-0.1798],[0.4289,-0.1838],[0.4225,-0.187],[0.4155,-0.1886],[0.4086,-0.1865],[0.4031,-0.182],[0.4014,-0.1755],[0.4029,-0.169],[0.4062,-0.1628],[0.4088,-0.1565],[0.4114,-0.1502],[0.4152,-0.1444],[0.4187,-0.1391],[0.4233,-0.1345],[0.4272,-0.1302],[0.4311,-0.1259],[0.4359,-0.1218]], T: [[-0.0067,0.0587],[-0.034,0.0666],[-0.0611,0.0755],[-0.088,0.0853],[-0.1149,0.0952],[-0.1417,0.1052],[-0.1682,0.1155],[-0.1953,0.124],[-0.2165,0.1128],[-0.2192,0.0975],[-0.2029,0.0774],[-0.187,0.0541],[-0.1764,0.0277],[-0.166,0.0036],[-0.1735,-0.0187],[-0.1932,-0.0387],[-0.2039,-0.0651],[-0.2118,-0.0904],[-0.2138,-0.1032],[-0.2106,-0.1156],[-0.1887,-0.1241],[-0.1626,-0.1224],[-0.1357,-0.1152],[-0.1086,-0.1083],[-0.0824,-0.0967],[-0.0589,-0.0814],[-0.0337,-0.068],[-0.0067,-0.0587]] },
    obrysZ: '000+004+023+032+klen_wanienka', obrys: [[0.057,0.065,0.075,0.086,0.096,0.108,0.119,0.13,0.138,0.141,0.141,0.139,0.135,0.129,0.121,0.113,0.102,0.086,0.069,0.056,0.04,0.027,0.01], [-0.057,-0.06,-0.067,-0.075,-0.085,-0.095,-0.103,-0.111,-0.118,-0.122,-0.125,-0.127,-0.128,-0.126,-0.124,-0.118,-0.107,-0.097,-0.086,-0.071,-0.05,-0.032,-0.01]],
    pysk: 'koncowy', pyskDl: .1, szer: .62, glowaSzer: .2, luska: 11.6, luskiN: 45, luskiT: 12, luskaA: 2.8, grzbiet: '#28302b', bok: '#aaa48a', brzuch: '#e6e2d6', polysk: 'rgba(255,250,220,.3)',
    teczowka: '#c9ab4c', pletwy: ['#3a3e3d', '#505453'], czerwone: ['#e2683a', '#c94e2a'], kolPiers: ['#e0a070', '#c47a4a'], kolOgon: ['#1e2121', '#4c5150', '#2a3530'], linia: .52, glowa: .73,
    grzbietowa: [.4, .53, .14, 'wypukly'], odbytowa: [.15, .28, .11, 'wypukly'], brzuszne: .53, piersiowa: .72, oko: [.915, .43, .026], ogon: 'widlasty', ogonWys: .32, ogonDl: .23 },
  wzdrega: { glowaP: 1.3, pletwyZ: { G: [[0.3975,0.1756],[0.3928,0.1827],[0.387,0.188],[0.3811,0.1926],[0.3751,0.1971],[0.369,0.2023],[0.3626,0.2065],[0.3561,0.2114],[0.3494,0.2163],[0.3427,0.2215],[0.3356,0.2253],[0.3285,0.2279],[0.3211,0.2302],[0.3133,0.2321],[0.3052,0.2332],[0.2967,0.2327],[0.2939,0.2267],[0.2918,0.2217],[0.2895,0.2167],[0.2874,0.2093],[0.2856,0.2014],[0.2834,0.1935],[0.2805,0.1855],[0.277,0.1777],[0.2737,0.1697],[0.2733,0.1613],[0.2741,0.153],[0.275,0.1447]], O: [[0.2742,-0.1557],[0.2686,-0.1614],[0.2626,-0.1661],[0.2564,-0.1704],[0.25,-0.1742],[0.2435,-0.1784],[0.2365,-0.1815],[0.2294,-0.1843],[0.2222,-0.1868],[0.2149,-0.1892],[0.2074,-0.1904],[0.1998,-0.1912],[0.192,-0.1914],[0.184,-0.1907],[0.1777,-0.1871],[0.1743,-0.182],[0.1712,-0.1767],[0.1678,-0.1708],[0.1637,-0.1654],[0.16,-0.1587],[0.1564,-0.1517],[0.1531,-0.1444],[0.1506,-0.1371],[0.1477,-0.1307],[0.1452,-0.1237],[0.1436,-0.1158],[0.1419,-0.108],[0.1406,-0.1001]], B: [[0.56,-0.1776],[0.5531,-0.1837],[0.5462,-0.1898],[0.5393,-0.1958],[0.5323,-0.2017],[0.525,-0.2074],[0.5176,-0.2129],[0.5102,-0.2182],[0.5026,-0.2235],[0.495,-0.2285],[0.4872,-0.2334],[0.4792,-0.238],[0.4711,-0.2424],[0.4628,-0.2461],[0.4538,-0.2481],[0.4453,-0.245],[0.4402,-0.2376],[0.4421,-0.2288],[0.4471,-0.2211],[0.4528,-0.2139],[0.459,-0.2071],[0.4656,-0.2007],[0.4728,-0.195],[0.4806,-0.1901],[0.489,-0.1863],[0.4976,-0.1832],[0.5063,-0.1802],[0.515,-0.1773]], T: [[-0.0067,0.0545],[-0.0371,0.0632],[-0.0674,0.0727],[-0.0975,0.0832],[-0.1273,0.0947],[-0.1566,0.1074],[-0.1861,0.1193],[-0.2154,0.1316],[-0.2341,0.1151],[-0.2372,0.101],[-0.2249,0.0773],[-0.2077,0.0511],[-0.1899,0.0255],[-0.1674,0.0034],[-0.1695,-0.0234],[-0.1899,-0.0472],[-0.2052,-0.0751],[-0.2166,-0.1044],[-0.2313,-0.1298],[-0.2304,-0.1499],[-0.2082,-0.1527],[-0.1801,-0.1372],[-0.1521,-0.1217],[-0.1238,-0.1068],[-0.0952,-0.0923],[-0.0663,-0.0785],[-0.0366,-0.0665],[-0.0067,-0.0553]] },
    obrysZ: '054+060+070+072+085+121+124+wzdrega_miarka', obrys: [[0.055,0.063,0.076,0.093,0.114,0.136,0.155,0.169,0.177,0.179,0.178,0.176,0.171,0.163,0.152,0.137,0.119,0.096,0.075,0.061,0.044,0.029,0.006], [-0.055,-0.062,-0.08,-0.103,-0.126,-0.147,-0.162,-0.172,-0.178,-0.18,-0.181,-0.182,-0.18,-0.174,-0.165,-0.151,-0.131,-0.109,-0.086,-0.068,-0.048,-0.03,-0.006]],
    pysk: 'gorny', szer: .36, luska: 13.4, luskiN: 41, luskiT: 12, luskaA: 2, grzbiet: '#343c25', bok: '#b4a05c', brzuch: '#ebe2c8', polysk: 'rgba(255,240,180,.3)',
    teczowka: '#e89c2c', pletwy: ['#a83a2c', '#8c3428'], czerwone: ['#ea3227', '#cc2a22'], kolPiers: ['#ec7a62', '#d24a3a'], kolOgon: ['#d63c2c', '#b44634', '#33402a'], linia: .55, glowa: .77,
    grzbietowa: [.34, .46, .145], odbytowa: [.14, .29, .11], brzuszne: .53, piersiowa: .76, oko: [.93, .42, .031], ogon: 'widlasty', ogonWys: .36, ogonDl: .23, plamkaOka: true },
  bolen: { glowaP: 1.0, pletwyZ: { G: [[0.4710,0.1205],[0.4650,0.1304],[0.4586,0.1401],[0.4519,0.1496],[0.4448,0.1590],[0.4374,0.1682],[0.4296,0.1773],[0.4215,0.1862],[0.4130,0.1950],[0.4042,0.2037],[0.3951,0.2121],[0.3856,0.2205],[0.3757,0.2286],[0.3655,0.2366],[0.3550,0.2445],[0.3534,0.2291],[0.3513,0.2147],[0.3487,0.2013],[0.3457,0.1888],[0.3422,0.1774],[0.3383,0.1669],[0.3339,0.1575],[0.3291,0.1490],[0.3238,0.1415],[0.3180,0.1350],[0.3260,0.1254],[0.3340,0.1168],[0.3420,0.1090]], O: [[0.2708,-0.1163],[0.2676,-0.1265],[0.2607,-0.1349],[0.2523,-0.141],[0.2438,-0.1475],[0.2358,-0.1548],[0.229,-0.1634],[0.2212,-0.1712],[0.2125,-0.1778],[0.2036,-0.1843],[0.1943,-0.1901],[0.1854,-0.1965],[0.1757,-0.2016],[0.1656,-0.2057],[0.1563,-0.2044],[0.1509,-0.1979],[0.1532,-0.1872],[0.1567,-0.1772],[0.1585,-0.1668],[0.1604,-0.1566],[0.1606,-0.1463],[0.154,-0.1376],[0.1487,-0.1284],[0.1444,-0.1204],[0.1369,-0.1134],[0.132,-0.1036],[0.1291,-0.0931],[0.1276,-0.0822]], B: [[0.495,-0.135],[0.4895,-0.1394],[0.4841,-0.1437],[0.4789,-0.1485],[0.4733,-0.1527],[0.4677,-0.1569],[0.4619,-0.1609],[0.4561,-0.1648],[0.4501,-0.1684],[0.4441,-0.172],[0.4379,-0.1752],[0.4318,-0.1787],[0.4257,-0.1821],[0.4192,-0.1846],[0.4123,-0.1859],[0.4056,-0.1853],[0.4005,-0.1816],[0.3989,-0.1767],[0.399,-0.1724],[0.3996,-0.1679],[0.4007,-0.1632],[0.4025,-0.1582],[0.4058,-0.1531],[0.4103,-0.1483],[0.4145,-0.144],[0.4188,-0.1399],[0.4232,-0.136],[0.4275,-0.1321]], T: [[-0.0067,0.0549],[-0.0423,0.0663],[-0.0776,0.0787],[-0.1124,0.0928],[-0.147,0.1073],[-0.1811,0.1231],[-0.214,0.1411],[-0.2495,0.1509],[-0.2574,0.1403],[-0.2575,0.123],[-0.2358,0.0936],[-0.2174,0.0617],[-0.1888,0.0383],[-0.1614,0.0158],[-0.1569,-0.0095],[-0.1802,-0.0334],[-0.2065,-0.0587],[-0.2296,-0.0883],[-0.2482,-0.1193],[-0.2512,-0.1355],[-0.2466,-0.1594],[-0.2115,-0.1488],[-0.1791,-0.1299],[-0.1455,-0.1131],[-0.1119,-0.0963],[-0.0772,-0.082],[-0.0421,-0.0688],[-0.0067,-0.0566]] },
    obrysZ: '014+020+073+bolen_karton+bolen_liscie+bolen_praga1', obrys: [[0.056,0.059,0.065,0.073,0.082,0.094,0.105,0.115,0.12,0.12,0.119,0.118,0.119,0.117,0.114,0.109,0.098,0.084,0.07,0.058,0.042,0.025,0.006], [-0.056,-0.062,-0.074,-0.087,-0.1,-0.112,-0.12,-0.127,-0.132,-0.134,-0.135,-0.134,-0.131,-0.126,-0.119,-0.109,-0.097,-0.087,-0.071,-0.056,-0.04,-0.024,-0.006]],
    pysk: 'gorny', pyskDl: .11, szer: .4, luska: 7.5, luskiN: 70, luskiT: 17, luskaA: 2.5, grzbiet: '#34434c', bok: '#b0b9bd', brzuch: '#eef0f1', polysk: 'rgba(255,255,255,.44)',
    teczowka: '#d8dcd6', pletwy: ['#5e6a72', '#7e8a92'], czerwone: ['#c69c94', '#a8807e'], kolPiers: ['#c8b0a8', '#a08886'], kolOgon: ['#46525a', '#7a868e', '#34485a'], linia: .56, glowa: .73,
    grzbietowa: [.42, .52, .17], odbytowa: [.12, .3, .1], brzuszne: .52, piersiowa: .72, oko: [.925, .36, .022], ogon: 'gleboki', ogonWys: .34, ogonDl: .26 },
  brzana: { glowaP: 1.1, pletwyZ: { G: [[0.4267,0.14],[0.4197,0.145],[0.4119,0.1481],[0.4041,0.1509],[0.396,0.1533],[0.3879,0.1555],[0.3793,0.1567],[0.371,0.1583],[0.3626,0.16],[0.3536,0.16],[0.3452,0.1617],[0.3369,0.1633],[0.3278,0.1633],[0.3195,0.165],[0.3104,0.165],[0.3014,0.165],[0.2923,0.165],[0.2833,0.165],[0.2745,0.1645],[0.2666,0.1617],[0.2592,0.1576],[0.255,0.1503],[0.255,0.1412],[0.2582,0.1335],[0.2634,0.1267],[0.2707,0.1226],[0.2771,0.1162],[0.28,0.1083]], O: [[0.2283,-0.1033],[0.2222,-0.1067],[0.2162,-0.1105],[0.2103,-0.1147],[0.204,-0.1176],[0.1981,-0.1217],[0.1919,-0.1248],[0.1855,-0.1278],[0.1792,-0.1308],[0.1727,-0.1333],[0.1661,-0.1356],[0.1598,-0.1386],[0.1534,-0.1416],[0.1461,-0.1422],[0.1393,-0.144],[0.1325,-0.1458],[0.1253,-0.1467],[0.1177,-0.1467],[0.1102,-0.1467],[0.1048,-0.1414],[0.103,-0.1346],[0.1017,-0.1276],[0.1017,-0.12],[0.1033,-0.1132],[0.1033,-0.1056],[0.105,-0.0987],[0.1067,-0.0919],[0.1083,-0.085]], B: [[0.5433,-0.1133],[0.5387,-0.1163],[0.5341,-0.1192],[0.5295,-0.1222],[0.5249,-0.1251],[0.5208,-0.1292],[0.5161,-0.1322],[0.5115,-0.1351],[0.5069,-0.1381],[0.5019,-0.14],[0.4972,-0.1428],[0.4923,-0.145],[0.4875,-0.1475],[0.4824,-0.1493],[0.4773,-0.151],[0.4717,-0.1517],[0.4666,-0.1533],[0.4607,-0.1533],[0.4556,-0.155],[0.4505,-0.1533],[0.4474,-0.149],[0.445,-0.1442],[0.4427,-0.1393],[0.4397,-0.1347],[0.4368,-0.1301],[0.435,-0.125],[0.435,-0.1192],[0.435,-0.1133]], T: [[-0.0067,0.0567],[-0.0338,0.0617],[-0.0609,0.0667],[-0.0879,0.0717],[-0.1143,0.0783],[-0.1405,0.0855],[-0.1671,0.0917],[-0.1942,0.09],[-0.2213,0.095],[-0.2498,0.0933],[-0.2561,0.0711],[-0.2425,0.0475],[-0.2243,0.0259],[-0.2044,0.006],[-0.1867,-0.0148],[-0.1968,-0.0384],[-0.2179,-0.0579],[-0.2388,-0.0755],[-0.2286,-0.098],[-0.2144,-0.12],[-0.1873,-0.115],[-0.1621,-0.1055],[-0.1371,-0.0954],[-0.1121,-0.0854],[-0.0866,-0.0767],[-0.0602,-0.07],[-0.0341,-0.0625],[-0.0067,-0.0583]] },
    obrysZ: '048+049+085+086+brzana_biale+brzana_otoczaki', obrys: [[0.056,0.06,0.067,0.075,0.083,0.093,0.106,0.119,0.129,0.135,0.137,0.136,0.135,0.133,0.129,0.121,0.108,0.092,0.072,0.056,0.038,0.026,0.007], [-0.056,-0.066,-0.076,-0.086,-0.093,-0.099,-0.102,-0.105,-0.106,-0.107,-0.107,-0.107,-0.104,-0.097,-0.089,-0.077,-0.063,-0.054,-0.049,-0.046,-0.036,-0.025,-0.007]],
    pysk: 'dolny', szer: .56, glowaSzer: .1, luska: 8.7, luskiN: 60, luskiT: 20, luskaA: 2, grzbiet: '#41412a', bok: '#a8955a', brzuch: '#e6dcc2', polysk: 'rgba(255,240,180,.22)',
    teczowka: '#c8ae6c', pletwy: ['#56492f', '#75623e'], czerwone: ['#d0703a', '#b65a30'], kolPiers: ['#c88a56', '#9c6a40'], kolOgon: ['#b65e3a', '#75623e', '#41412a'], linia: .5, glowa: .73,
    grzbietowa: [.46, .57, .13], odbytowa: [.15, .24, .12], brzuszne: .54, piersiowa: .72, oko: [.875, .3, .022], ogon: 'widlasty', ogonWys: .3, ogonDl: .23, kolWasy: '#9a7a48',
    wasy: [[.993, .66, .055, .0038, 1.4, .8], [.962, .72, .075, .0042, 1.5, .9]] },
  // sandacz: obrys i płetwy – średnia z 4 zdjęć (narzedzia/obrys_sandacz.py), ogon z ryby z rozłożoną płetwą; G1 = pierwsza grzbietowa (kolczasta)
  sandacz: { wzor: 'sandacz', dlWys: 3.024, szer: .5, tusz: .0062, luska: 0, plamkiPl: true, kolce: 14, glowa: .7, glowaSzer: .06, pysk: 'koncowy', oko: [.909, .37, .0225], teczowka: '#cfc9a4', zrenica: .54, okoWgl: -.001, okoPl: .3, nasadaOg: [[0, '#59543c'], [.3, '#8b8663'], [.7, '#a9a686'], [1, '#aeab8e']], grzbiet: '#4a4d2c', bok: '#bdb98c', brzuch: '#e9e8e0', polysk: 'rgba(0,0,0,0)',
    pletwy: ['#a9a88e', '#8c8b6e'], kolGrzb: ['#8f8c70', '#b9b69e'], kolOgon: ['#87846a', '#aaa78e', '#87846a'], czerwone: ['#e2d6bd', '#d8c9ae'], kolPiers: ['#d8cba6', '#c9bd98'], fala: 1,
    grzbietowa: [.13, .36, .1], odbytowa: [.18, .32, .1], brzuszne: .6, piersiowa: .7, obrysZ: 'sandacz', obrys: [[0.0433,0.0457,0.0521,0.0633,0.0773,0.0925,0.1077,0.1203,0.1287,0.1342,0.1381,0.1405,0.1405,0.1373,0.1297,0.1171,0.1006,0.0819,0.0639,0.0497,0.0350,0.0251,0.0082], [-0.0441,-0.0448,-0.0471,-0.0516,-0.0579,-0.0646,-0.0705,-0.0752,-0.0787,-0.0809,-0.0820,-0.0819,-0.0803,-0.0774,-0.0736,-0.0693,-0.0640,-0.0568,-0.0482,-0.0401,-0.0316,-0.0241,-0.0098]],
    pletwyZ: { G1: [[0.6759,0.1378],[0.6682,0.1478],[0.6606,0.1577],[0.6527,0.1676],[0.6441,0.1769],[0.6352,0.1860],[0.6264,0.1951],[0.6172,0.2034],[0.6052,0.2075],[0.5925,0.2105],[0.5795,0.2117],[0.5662,0.2118],[0.5529,0.2118],[0.5397,0.2115],[0.5266,0.2106],[0.5138,0.2075],[0.5011,0.2035],[0.4884,0.1994],[0.4759,0.1950],[0.4642,0.1887],[0.4527,0.1820],[0.4413,0.1753],[0.4298,0.1686],[0.4185,0.1617],[0.4079,0.1539],[0.3979,0.1451],[0.3883,0.1358],[0.3786,0.1266]], G: [[0.3590,0.1230],[0.3499,0.1309],[0.3408,0.1387],[0.3317,0.1465],[0.3226,0.1544],[0.3133,0.1619],[0.3038,0.1692],[0.2942,0.1764],[0.2845,0.1831],[0.2733,0.1857],[0.2616,0.1846],[0.2502,0.1819],[0.2395,0.1764],[0.2288,0.1709],[0.2182,0.1651],[0.2086,0.1579],[0.1989,0.1506],[0.1893,0.1434],[0.1797,0.1361],[0.1700,0.1288],[0.1611,0.1208],[0.1525,0.1123],[0.1440,0.1037],[0.1355,0.0951],[0.1281,0.0860],[0.1254,0.0757],[0.1226,0.0655],[0.1198,0.0552]], O: [[0.3248,-0.0696],[0.3187,-0.0773],[0.3126,-0.0851],[0.3066,-0.0928],[0.2994,-0.0996],[0.2915,-0.1056],[0.2832,-0.1111],[0.2748,-0.1164],[0.2661,-0.1211],[0.2571,-0.1253],[0.2478,-0.1289],[0.2385,-0.1326],[0.2292,-0.1355],[0.2198,-0.1370],[0.2106,-0.1370],[0.2025,-0.1338],[0.1947,-0.1301],[0.1879,-0.1234],[0.1816,-0.1159],[0.1760,-0.1077],[0.1705,-0.0994],[0.1658,-0.0910],[0.1641,-0.0828],[0.1644,-0.0746],[0.1655,-0.0664],[0.1714,-0.0600],[0.1795,-0.0553],[0.1876,-0.0506]], B: [[0.6770,-0.0674],[0.6702,-0.0754],[0.6634,-0.0835],[0.6566,-0.0915],[0.6499,-0.0995],[0.6432,-0.1076],[0.6364,-0.1157],[0.6290,-0.1232],[0.6212,-0.1301],[0.6125,-0.1355],[0.6037,-0.1409],[0.5950,-0.1463],[0.5860,-0.1513],[0.5759,-0.1534],[0.5656,-0.1548],[0.5554,-0.1562],[0.5505,-0.1474],[0.5460,-0.1378],[0.5417,-0.1282],[0.5397,-0.1179],[0.5391,-0.1074],[0.5404,-0.0982],[0.5474,-0.0927],[0.5564,-0.0880],[0.5653,-0.0833],[0.5742,-0.0786],[0.5832,-0.0739],[0.5921,-0.0692]], T: [[0,0.043],[-0.02,0.066],[-0.045,0.093],[-0.075,0.121],[-0.11,0.144],[-0.143,0.153],[-0.161,0.145],[-0.163,0.122],[-0.154,0.088],[-0.138,0.055],[-0.124,0.022],[-0.119,0],[-0.124,-0.022],[-0.138,-0.055],[-0.154,-0.088],[-0.163,-0.122],[-0.161,-0.145],[-0.143,-0.153],[-0.11,-0.144],[-0.075,-0.121],[-0.045,-0.093],[-0.02,-0.066],[0,-0.043]], P: [[0.7,-0.014],[0.674,0.009],[0.64,0.026],[0.605,0.034],[0.575,0.035],[0.556,0.026],[0.553,0.008],[0.565,-0.012],[0.59,-0.03],[0.625,-0.043],[0.66,-0.047],[0.698,-0.034]] } },
  pstrag: { glowaP: 1.9, cetkiG: 28, kolGrzb: ['#9a8a66', '#b8a888'], kolTluszcz: '#a87a36', pletwyZ: { G: [[0.5222,0.1435],[0.5121,0.1521],[0.5034,0.1622],[0.4938,0.1719],[0.4836,0.1806],[0.474,0.1902],[0.4644,0.1983],[0.4543,0.2069],[0.4438,0.2145],[0.4331,0.2219],[0.4212,0.2263],[0.4091,0.23],[0.3968,0.2282],[0.3861,0.2215],[0.3767,0.2125],[0.3698,0.2017],[0.3621,0.1923],[0.3552,0.1822],[0.3476,0.1716],[0.3371,0.164],[0.3274,0.1543],[0.3177,0.1446],[0.3121,0.1332],[0.3169,0.1225],[0.3287,0.118],[0.3415,0.1156],[0.3542,0.1133],[0.3669,0.1109]], O: [[0.2189,-0.0976],[0.2098,-0.1068],[0.2003,-0.1148],[0.1912,-0.1239],[0.1817,-0.132],[0.1721,-0.14],[0.1625,-0.1479],[0.1526,-0.155],[0.1422,-0.161],[0.1313,-0.1657],[0.1197,-0.1687],[0.108,-0.1716],[0.0957,-0.1731],[0.0829,-0.1731],[0.0712,-0.1701],[0.0651,-0.1599],[0.0582,-0.1499],[0.0543,-0.1386],[0.0503,-0.1274],[0.0473,-0.1158],[0.0459,-0.1035],[0.0452,-0.091],[0.0444,-0.0784],[0.0459,-0.0662],[0.0515,-0.0565],[0.0637,-0.0547],[0.0759,-0.0562],[0.0888,-0.0562]], B: [[0.4482,-0.108],[0.4418,-0.1124],[0.4357,-0.1175],[0.4295,-0.1223],[0.4232,-0.1271],[0.417,-0.1319],[0.4103,-0.1356],[0.404,-0.1403],[0.3971,-0.1435],[0.3902,-0.1467],[0.3838,-0.1509],[0.3769,-0.1541],[0.3698,-0.1568],[0.3627,-0.1595],[0.3551,-0.1611],[0.347,-0.1612],[0.3394,-0.1627],[0.3318,-0.1612],[0.3247,-0.1583],[0.3189,-0.1547],[0.318,-0.1468],[0.3195,-0.1392],[0.321,-0.1317],[0.324,-0.1247],[0.3284,-0.1183],[0.3347,-0.1135],[0.3414,-0.1098],[0.3476,-0.105]], T: [[0.003,0.0651],[-0.0184,0.0716],[-0.0381,0.0824],[-0.0583,0.0917],[-0.0788,0.1006],[-0.0998,0.108],[-0.1208,0.1154],[-0.1413,0.1243],[-0.163,0.1302],[-0.1686,0.1091],[-0.1716,0.0862],[-0.1701,0.0627],[-0.1657,0.0404],[-0.1668,0.0167],[-0.1686,-0.0067],[-0.1716,-0.0296],[-0.176,-0.0519],[-0.1775,-0.0753],[-0.1775,-0.0995],[-0.1728,-0.1216],[-0.1524,-0.1257],[-0.1308,-0.1198],[-0.1097,-0.1124],[-0.0886,-0.105],[-0.0675,-0.0976],[-0.0471,-0.0886],[-0.0275,-0.0778],[-0.0074,-0.068]], P: [[0.7707,-0.0503],[0.7602,-0.0448],[0.7496,-0.0392],[0.739,-0.0338],[0.7277,-0.03],[0.7164,-0.0263],[0.7051,-0.0225],[0.6938,-0.0189],[0.6822,-0.0163],[0.6706,-0.0138],[0.6589,-0.0112],[0.6471,-0.0099],[0.6352,-0.0093],[0.6263,-0.0137],[0.6295,-0.023],[0.6379,-0.0314],[0.6477,-0.0379],[0.6582,-0.0437],[0.6686,-0.0494],[0.6794,-0.0543],[0.6905,-0.0586],[0.7016,-0.063],[0.7127,-0.0673],[0.7241,-0.0708],[0.7355,-0.0742],[0.7469,-0.0775],[0.7575,-0.074],[0.7678,-0.068]] },
    obrysZ: 'pstrag_ilustracja (obrys ręczny: tułów, głowa, płetwy osobno)', obrys: [[0.062,0.062,0.076,0.087,0.09,0.096,0.101,0.105,0.119,0.128,0.136,0.135,0.132,0.124,0.117,0.107,0.091,0.075,0.06,0.049,0.038,0.028,0.016], [-0.06,-0.052,-0.072,-0.088,-0.094,-0.099,-0.101,-0.105,-0.11,-0.108,-0.111,-0.111,-0.111,-0.111,-0.108,-0.101,-0.093,-0.081,-0.06,-0.049,-0.036,-0.026,-0.008]],
    pysk: 'koncowy', pyskDl: .17, szer: .46, luska: 4.6, luskiN: 120, luskiT: 55, luskaA: .35, grzbiet: '#5a3a26', bok: '#bb8448', brzuch: '#e4cb78', polysk: 'rgba(255,230,170,.2)',
    teczowka: '#d8b060', pletwy: ['#a87430', '#c89044'], czerwone: ['#b88440', '#d4a052'], kolPiers: ['#c89450', '#a87a3a'], kolOgon: ['#a86c24', '#c48c3c', '#7a5422'], linia: .5, glowa: .765,
    grzbietowa: [.46, .59, .13], odbytowa: [.14, .24, .1], brzuszne: .5, piersiowa: .76, oko: [.914, .36, .019], ogon: 'pstrag', ogonWys: .32, ogonDl: .2, tluszczowa: .107, wzor: 'pstrag' },
  // łosoś coho (Oncorhynchus kisutch) w barwach godowych (RN05): ciemnozielony grzbiet i głowa, czerwone boki, drobne czarne plamki na grzbiecie
  // i górnym płacie ogona (Wikipedia „Coho salmon”). Obrys i płetwy: średnia z 7 prostych widoków z boku (assets/ryby/losos_1xx.png).
  losos: { nozdrza: [.948, .335], glowaP: 1.9, cetkiG: 10, kolGrzb: ['#3e4a3a', '#58604a'], kolTluszcz: '#4a5240', pletwyZ: { P: [[.748,-.058],[.73,-.05],[.7,-.047],[.67,-.05],[.642,-.057],[.624,-.066],[.625,-.076],[.642,-.085],[.665,-.09],[.69,-.093],[.72,-.092],[.746,-.082]], G: [[0.4533,0.1517],[0.4483,0.1578],[0.4429,0.1638],[0.4371,0.1696],[0.4317,0.1755],[0.4267,0.1817],[0.4209,0.1875],[0.4151,0.1933],[0.4093,0.1991],[0.4034,0.2049],[0.3972,0.2095],[0.3905,0.2133],[0.3837,0.2167],[0.3755,0.2167],[0.3676,0.2159],[0.3613,0.2113],[0.3567,0.205],[0.352,0.1987],[0.3474,0.1924],[0.3428,0.1861],[0.3382,0.1798],[0.3324,0.174],[0.3277,0.1677],[0.3231,0.1614],[0.3185,0.1551],[0.3138,0.1488],[0.3117,0.1415],[0.3117,0.1333]], O: [[0.2033,-0.1083],[0.2015,-0.1168],[0.195,-0.1233],[0.1878,-0.1283],[0.1805,-0.1328],[0.1735,-0.1382],[0.1664,-0.1433],[0.1592,-0.1483],[0.152,-0.153],[0.1445,-0.1572],[0.137,-0.1614],[0.1292,-0.165],[0.1214,-0.1683],[0.1122,-0.1683],[0.1036,-0.1667],[0.0994,-0.1594],[0.0964,-0.1514],[0.0933,-0.1434],[0.09,-0.1356],[0.0863,-0.1279],[0.0821,-0.1204],[0.0783,-0.1128],[0.0749,-0.1049],[0.07,-0.0978],[0.0666,-0.0899],[0.0624,-0.0824],[0.06,-0.0742],[0.06,-0.065]], B: [[0.4033,-0.1417],[0.4011,-0.1472],[0.3977,-0.1523],[0.3931,-0.1567],[0.3881,-0.1602],[0.3835,-0.1648],[0.3785,-0.1682],[0.3735,-0.1717],[0.3684,-0.175],[0.3633,-0.1783],[0.3583,-0.1817],[0.3532,-0.1851],[0.3481,-0.1883],[0.3426,-0.1907],[0.3371,-0.1929],[0.3308,-0.1933],[0.325,-0.1917],[0.32,-0.1883],[0.3167,-0.1832],[0.3155,-0.1772],[0.3167,-0.1716],[0.3177,-0.1656],[0.32,-0.1601],[0.3233,-0.155],[0.3267,-0.1499],[0.33,-0.1449],[0.3317,-0.1391],[0.3333,-0.1333]], T: [[-0.0067,0.0517],[-0.0313,0.0567],[-0.0538,0.0667],[-0.0755,0.0788],[-0.0968,0.0917],[-0.1186,0.1036],[-0.1404,0.1154],[-0.1637,0.1237],[-0.1891,0.1267],[-0.195,0.1039],[-0.1895,0.0795],[-0.1817,0.0561],[-0.175,0.0322],[-0.17,0.0075],[-0.17,-0.0178],[-0.1743,-0.0427],[-0.18,-0.067],[-0.1867,-0.0909],[-0.195,-0.1142],[-0.184,-0.1343],[-0.159,-0.1383],[-0.1364,-0.1283],[-0.1147,-0.1164],[-0.0934,-0.1033],[-0.0726,-0.0892],[-0.0517,-0.0751],[-0.0304,-0.0621],[-0.0067,-0.055]] },
    obrysZ: 'losos_106+losos_107+losos_108+losos_110+losos_113+losos_115+losos_116', obrys: [[0.051,0.065,0.08,0.092,0.103,0.113,0.124,0.134,0.142,0.145,0.145,0.143,0.14,0.136,0.129,0.119,0.107,0.093,0.079,0.064,0.048,0.031,0.012], [-0.051,-0.056,-0.07,-0.085,-0.101,-0.113,-0.123,-0.129,-0.134,-0.137,-0.137,-0.136,-0.133,-0.128,-0.122,-0.114,-0.102,-0.09,-0.077,-0.064,-0.049,-0.033,-0.014]],
    pysk: 'koncowy', pyskDl: .115, szer: .46, luska: 4.6, luskiN: 120, luskiT: 55, luskaA: .7, grzbiet: '#3a5144', bok: '#c23a40', brzuch: '#a08a84', polysk: 'rgba(255,200,200,.18)',
    teczowka: '#c9b27a', pletwy: ['#4a4a3c', '#6a5a4a'], czerwone: ['#7a3a34', '#5a3a30'], kolPiers: ['#8a5a4a', '#6a4a3c'], kolOgon: ['#3c4434', '#5a4e40', '#2c3a2c'], linia: .5, glowa: .765,
    grzbietowa: [.46, .59, .13], odbytowa: [.14, .24, .1], brzuszne: .5, piersiowa: .76, oko: [.905, .36, .021], ogon: 'pstrag', ogonWys: .32, ogonDl: .2, tluszczowa: .107, wzor: 'losos' },
  // miętus (Lota lota): walec z przodu, bocznie ścieśniony ogon, szeroka płaska głowa; proporcje z 4 zdjęć (assets/ryby/mietus_*.png) i opisu gatunku
  mietus: { dlWys: 3.3, szer: .5, szerU: [[0, .36], [.25, .55], [.5, .82], [.72, 1.02], [.84, 1.24], [.93, 1.4], [1, 1.35]], glowa: .8, tepy: 1, nG: 2.3, obrysZ: 'mietus_lod+mietus_muzeum+mietus_skrzynka (ryby lekko wygięte: proporcje, nie kontur)',
    obrys: [[.024, .028, .033, .038, .043, .048, .053, .058, .062, .066, .069, .072, .074, .075, .075, .073, .069, .062, .051, .043, .031, .019, .004], [-.024, -.029, -.035, -.042, -.049, -.056, -.062, -.067, -.071, -.074, -.076, -.077, -.077, -.076, -.074, -.071, -.066, -.059, -.05, -.043, -.032, -.022, -.007]],
    pysk: 'szeroki', luska: 0, grzbiet: '#4a3a1c', bok: '#8a6a30', brzuch: '#e6d8b4', polysk: 'rgba(255,255,255,.12)', teczowka: '#c8b070', pletwy: ['#5a4622', '#3c2f18'], czerwone: ['#7a6030', '#4a3a1e'], kolPiers: ['#8a6c36', '#5a4524'], kolOgon: ['#6a5228', '#46361c', '#382b16'],
    linia: .5, grzbietowa: [.02, .53, .05], odbytowa: [.02, .5, .045], brzuszne: .82, piersiowa: .77, ogon: 'okragly', oko: [.915, .27, .0145], wzor: 'mietus', kolWasy: '#a88a50', wasy: [[.962, 1, .05, .0036, 1.75, .5, 0]] },
  // węgorz (Anguilla anguilla): długi walec, z tyłu bocznie ścieśniony; grzbietowa od ok. 1/3 długości, odbytowa od ok. 0,43, obie zrośnięte z ogonową, bez brzusznych; kształt i barwy ze zdjęć assets/ryby/wegorz_*.jpg
  wegorz: { dlWys: 15.5, szer: .9, szerU: [[0, .4], [.2, .62], [.45, .86], [.8, .98], [.93, 1.05], [1, 1.2]], glowa: .875, tepy: 1, nG: 2.1, tusz: .0019, obrysZ: 'proporcje z wegorz_dno + wegorz_mata',
    obrys: [[0.003, 0.0075, 0.0108, 0.014, 0.0165, 0.019, 0.0215, 0.0232, 0.0248, 0.0265, 0.0273, 0.0282, 0.029, 0.0293, 0.0297, 0.03, 0.0298, 0.0295, 0.0267, 0.0225, 0.0165, 0.0115, 0.004], [-0.003, -0.0075, -0.0108, -0.014, -0.0168, -0.0197, -0.0225, -0.0247, -0.0268, -0.029, -0.03, -0.031, -0.032, -0.032, -0.032, -0.032, -0.0313, -0.0306, -0.0277, -0.024, -0.0188, -0.0145, -0.007]],
    pysk: 'koncowy', luska: 0, grzbiet: '#3c4020', bok: '#7c7c34', brzuch: '#e4d694', polysk: 'rgba(255,255,255,.12)', teczowka: '#e8c860', pletwy: ['#6a6a30', '#4a4a24'], czerwone: ['#8a8238', '#5e5a2a'], kolPiers: ['#8c8640', '#5c5a2a'], kolOgon: ['#6a6a30', '#56562a', '#46461f'],
    linia: .5, grzbietowa: [.02, .67, .02], odbytowa: [.02, .57, .02], brzuszne: null, piersiowa: .86, ogon: 'okragly', oko: [.963, .36, .0042], wzor: 'wegorz' },
  sum: { dlWys: 3.4, szer: .5, glowaSzer: .75, pletwyZ: { T: [[-0.0067,0.0533],[-0.0184,0.0517],[-0.0302,0.05],[-0.042,0.0483],[-0.0544,0.0483],[-0.0662,0.0467],[-0.078,0.0483],[-0.0898,0.0467],[-0.1015,0.045],[-0.1126,0.0417],[-0.1226,0.0357],[-0.1283,0.0256],[-0.1317,0.0146],[-0.135,0.0035],[-0.1367,-0.0083],[-0.1333,-0.0194],[-0.1283,-0.0298],[-0.1182,-0.0351],[-0.1065,-0.0365],[-0.0957,-0.0324],[-0.0842,-0.03],[-0.0725,-0.0317],[-0.061,-0.034],[-0.0503,-0.0383],[-0.0394,-0.0422],[-0.0292,-0.0475],[-0.0184,-0.0516],[-0.0067,-0.0533]] },
    obrysZ: '064+106+117+132+sum_kamienie+sum_trawa+sum_trawa_ciemny+sum_zwir+sum_przyneta', obrys: [[0.049,0.059,0.067,0.076,0.085,0.093,0.101,0.107,0.112,0.115,0.118,0.119,0.119,0.118,0.115,0.11,0.102,0.087,0.076,0.067,0.052,0.034,0.007], [-0.049,-0.059,-0.063,-0.066,-0.068,-0.068,-0.065,-0.061,-0.056,-0.053,-0.053,-0.057,-0.063,-0.07,-0.075,-0.076,-0.069,-0.061,-0.056,-0.049,-0.037,-0.024,-0.007]],
    pysk: 'szeroki', luska: 0, grzbiet: '#26281f', bok: '#56563f', brzuch: '#d6d1bb', polysk: 'rgba(255,255,255,0)', teczowka: '#b8a870',
    pletwy: ['#34342b', '#47473b'], czerwone: ['#3a3a30', '#56564a'], kolPiers: ['#4a4a3e', '#33332a'], kolOgon: ['#4a4a3c', '#3e3e33', '#2e3026'], linia: .5, glowa: .82,
    grzbietowa: [.6, .645, .035], odbytowa: [.005, .56, .05, 'niski'], brzuszne: .56, piersiowa: .79, piersSk: 1.25, ogon: 'sum', ogonSk: .9, ogonSx: .9, fala: 1.5, kolWasy: '#3a3a2e',
    oko: [.925, .2, .011], wzor: 'sum',
    wasy: [[.975, .5, .26, .0058, .9, 2.0, .9], [.962, .88, .055, .0024, 1.3, .7], [.945, .93, .045, .0024, 1.4, .7]] },
});
function teksturaKarp(c, gat) {
  const W = 2048, H = 640, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const X = u => u * W, Y = v => v * H, gl = c.glowa ?? .81, dg = gl - .81;
  let z = 11; const los = () => (z = (z * 48271) % 2147483647) / 2147483647;
  g.fillStyle = lg(g, 0, 0, 0, H, [[0, c.grzbiet], [.2, c.grzbiet], [.4, c.bok], [.7, c.bok], [1, c.brzuch]]); g.fillRect(0, 0, W, H);
  if (c.wzor === 'sum') {   // marmurkowy grzbiet i boki suma, jasny brzuch
    for (let i = 0; i < 260; i++) { const y = Y(.05 + los() * .62); g.fillStyle = `rgba(22,24,16,${.18 + .3 * los() * Math.max(0, 1 - y / Y(.7))})`; g.beginPath(); g.ellipse(X(los()), y, 18 + los() * 46, 10 + los() * 22, los() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 70; i++) { g.fillStyle = 'rgba(150,150,110,.14)'; g.beginPath(); g.ellipse(X(los()), Y(.35 + los() * .3), 14 + los() * 26, 8 + los() * 12, los() * 3, 0, 7); g.fill(); }
    g.fillStyle = lg(g, 0, Y(.66), 0, Y(.8), [[0, 'rgba(214,209,187,0)'], [1, c.brzuch]]); g.fillRect(0, Y(.66), W, Y(.34)); }
  // łuski cykloidalne (łuk ciemny + jasny refleks), wyraźniejsze na grzbiecie; luskaA – kontrast (kleń, karp: ciemny brzeg łuski = „siatka”)
  // wielkość łuski z literatury: luskiN = łuski w linii bocznej (kolumny), luskiT = rzędy od grzbietu do brzucha (poprzecznie)
  if (c.luska > 0) { const L = c.luska * 2.6, kA = c.luskaA ?? 1, dy = c.luskiT ? H / c.luskiT : L * .78, kv = dy / (L * .78);
    for (let y = 4, r = 0; y < Y(.92); y += dy, r++) for (let x = (r % 2) * L * .55; x < X(gl - .01); x += L * 1.1) {
      const a = Math.min(.9, (.12 + .18 * Math.max(0, 1 - y / Y(.6))) * kA);
      if (L > 12) { g.strokeStyle = `rgba(25,30,20,${a * .28})`; g.lineWidth = L * .2; g.beginPath(); g.ellipse(x - L * .07, y, L * .66, L * .54 * kv, 0, Math.PI / 2 + .5, Math.PI * 1.5 - .5, false); g.stroke(); }   // ciemniejsza kieszeń przy brzegu łuski
      g.strokeStyle = `rgba(20,30,30,${a})`; g.lineWidth = Math.max(1.4, L * .09);   // ciemny tylny brzeg łuski (siateczka)
      g.beginPath(); g.ellipse(x, y, L * .78, L * .62 * kv, 0, Math.PI / 2 + .45, Math.PI * 1.5 - .45, false); g.stroke();   // szeroki półksiężyc (łuski zachodzą na siebie)
      if (L > 12) { g.strokeStyle = `rgba(255,255,255,${Math.min(.32, a * .6)})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x + 3, y, L * .62, L * .5 * kv, 0, Math.PI / 2 + .7, Math.PI * 1.5 - .7, false); g.stroke(); } } }
  g.fillStyle = lg(g, 0, Y(.3), 0, Y(.62), [[0, 'rgba(255,255,255,0)'], [.5, c.polysk], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, Y(.3), X(c.v2 ? 1 : gl + .01), Y(.32));   // połysk boku
  if (c.wzor === 'pstrag') {   // czarne plamki (grzbiet, boki, pokrywa skrzelowa) i czerwone w jasnej obwódce wzdłuż linii bocznej
    for (let i = 0; i < 330; i++) { const x = X(.1 + los() * (gl + .04)), y = Y(.05 + Math.pow(los(), 1.25) * .58), r = 8 + los() * 8;   // ciemne cętki z jasną obwódką (jak na ilustracji)
      g.fillStyle = 'rgba(232,206,160,.55)'; g.beginPath(); g.ellipse(x, y, r + 4, r * .85 + 4, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(48,30,24,.88)'; g.beginPath(); g.ellipse(x, y, r, r * .85, los() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 14; i++) { const x = X(.14 + los() * (gl - .16)), y = Y(.4 + los() * .2), r = 5 + los() * 3;
      g.fillStyle = 'rgba(240,226,200,.85)'; g.beginPath(); g.arc(x, y, r + 5, 0, 7); g.fill(); g.fillStyle = '#b8402a'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    for (let i = 0; i < 22; i++) { const x = X(gl + .02 + los() * .09), y = Y(.18 + los() * .4), r = 6 + los() * 5; g.fillStyle = 'rgba(48,30,24,.85)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
  if (c.wzor === 'teczowy') {   // pstrąg tęczowy: różowa smuga wzdłuż boku i na pokrywie, drobne czarne plamki na całym grzbiecie, bokach i trzonie (zdjęcia assets/ryby/pstrt_*.png)
    for (let k = 0; k < 9; k++) { const h2 = .125 - k * .0125, kon = gl + .125 - k * .004, a = .062 + .004 * k; g.fillStyle = lg(g, X(.03), 0, X(kon), 0, [[0, 'rgba(214,92,118,0)'], [.3, `rgba(214,92,118,${a})`], [.88, `rgba(214,88,114,${a * 1.25})`], [1, 'rgba(214,88,114,0)']]); g.beginPath(); g.moveTo(X(.03), Y(.47)); g.bezierCurveTo(X(.3), Y(.47 - h2), X(.6), Y(.46 - h2), X(kon), Y(.47 - h2 * .5)); g.lineTo(X(kon), Y(.47 + h2 * .5)); g.bezierCurveTo(X(.6), Y(.48 + h2), X(.3), Y(.48 + h2), X(.03), Y(.49)); g.closePath(); g.fill(); }
    const P = []; for (let i = 0; i < 5200 && P.length < 430; i++) { const u = .02 + los() * (gl + .13), v = .04 + Math.pow(los(), 1.35) * .62; if (u > gl + .02 && v > .32) continue; if (P.some(q => Math.hypot((q[0] - u) * W, (q[1] - v) * H) < 25)) continue; P.push([u, v]);
      const r = (v < .35 ? 6.4 : 5.2) + los() * 2.6; g.fillStyle = 'rgba(34,32,30,.86)'; g.beginPath(); g.ellipse(X(u), Y(v), r, r * .86, los() * 3, 0, 7); g.fill(); } }
  if (c.wzor === 'zrodlany') {   // pstrąg źródlany: jasne „robaczki” na grzbiecie, żółte kropki na bokach, nieliczne czerwone w niebieskiej obwódce (zdjęcia assets/ryby/pstrz_*.png)
    g.fillStyle = lg(g, 0, Y(.55), 0, Y(.86), [[0, 'rgba(206,120,60,0)'], [.6, 'rgba(206,120,60,.4)'], [1, 'rgba(206,120,60,0)']]); g.fillRect(0, Y(.55), X(gl), Y(.31));
    g.lineCap = 'round'; g.strokeStyle = 'rgba(206,204,122,.8)'; for (let i = 0; i < 520; i++) { let x = X(.02 + los() * (gl + .08)), y = Y(.03 + los() * .24), a = los() * 6.3; g.lineWidth = 4 + los() * 2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { a += (los() - .5) * 2.2; x += Math.cos(a) * 13; y += Math.sin(a) * 9; g.lineTo(x, y); } g.stroke(); }
    const P = []; for (let i = 0; i < 6000 && P.length < 250; i++) { const u = .03 + los() * (gl - .05), v = .28 + los() * .38; if (P.some(q => Math.hypot((q[0] - u) * W, (q[1] - v) * H) < 34)) continue; P.push([u, v]); const cz = P.length % 6 === 0 && v > .36, r = 7 + los() * 4;
      if (cz) { g.fillStyle = 'rgba(120,160,200,.85)'; g.beginPath(); g.arc(X(u), Y(v), r + 5, 0, 7); g.fill(); } g.fillStyle = cz ? '#d8402a' : 'rgba(236,222,120,.92)'; g.beginPath(); g.ellipse(X(u), Y(v), cz ? r * .7 : r, cz ? r * .7 : r * .85, 0, 0, 7); g.fill(); } }
  if (c.wzor === 'losos') {   // ciemny grzbiet z drobnymi czarnymi plamkami, czerwony pas na boku, jaśniejszy brzuch
    g.fillStyle = lg(g, 0, 0, 0, Y(1), [[0, 'rgba(32,46,38,.95)'], [.3, 'rgba(48,60,48,.7)'], [.42, 'rgba(184,48,58,0)'], [.72, 'rgba(184,48,58,0)'], [.86, 'rgba(120,60,60,.35)'], [1, 'rgba(90,60,60,.5)']]); g.fillRect(0, 0, X(gl + .01), H);
    for (let i = 0; i < 160; i++) { const x = X(.04 + los() * (gl - .02)), y = Y(.04 + Math.pow(los(), 1.6) * .3), r = 3 + los() * 4; g.fillStyle = 'rgba(20,24,20,.85)'; g.beginPath(); g.ellipse(x, y, r, r * .8, 0, 0, 7); g.fill(); }
    g.fillStyle = lg(g, 0, 0, X(.13), 0, [[0, 'rgba(70,74,58,.85)'], [1, 'rgba(70,74,58,0)']]); g.fillRect(0, 0, X(.13), H);   // trzon ogona oliwkowy (bez ostrej granicy z płetwą)
    const glowaL = dx => { g.beginPath(); g.moveTo(X(.815 + dg + dx), 0); g.lineTo(X(.813 + dg + dx), Y(.1)); g.bezierCurveTo(X(.775 + dg + dx), Y(.4), X(.78 + dg + dx), Y(.7), X(.825 + dg + dx), Y(.92)); g.lineTo(X(.83 + dg + dx), H); g.lineTo(W, H); g.lineTo(W, 0); g.closePath(); };
    for (let k = 0; k < 6; k++) { glowaL(-.03 + k * .006); g.fillStyle = 'rgba(44,62,50,.16)'; g.fill(); }
    glowaL(0); g.fillStyle = lg(g, 0, 0, 0, Y(1), [[0, '#2f4a3c'], [.36, '#4a6a54'], [.58, '#7c8c74'], [.8, '#b0ae9a'], [1, '#c4bfae']]); g.fill();   // głowa: zieleń u góry, jasna żuchwa i gardło
    g.save(); glowaL(0); g.clip(); g.fillStyle = 'rgba(180,80,70,.13)'; g.beginPath(); g.ellipse(X(gl + .035), Y(.56), X(.03), Y(.2), 0, 0, 7); g.fill();   // rumieniec pokrywy skrzelowej
    for (let i = 0; i < 46; i++) { const x = X(gl + .01 + los() * .17), y = Y(.04 + los() * .26), r = 3 + los() * 4; g.fillStyle = 'rgba(20,28,24,.75)'; g.beginPath(); g.ellipse(x, y, r, r * .8, 0, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(30,40,36,.45)'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(X(gl + .015 + k * .008), Y(.8 + k * .02)); g.quadraticCurveTo(X(gl + .04 + k * .01), Y(.88 + k * .015), X(gl + .075 + k * .012), Y(.88 + k * .015)); g.stroke(); }   // promienie podskrzelowe
    g.restore(); }
  if (c.linia != null && c.wzor !== 'sum') { g.setLineDash([12, 9]); g.strokeStyle = 'rgba(30,40,45,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(.02), Y(.5)); g.bezierCurveTo(X(.3), Y(.5 + (c.linia - .5) * 1.4 + .08), X(.6), Y(.5 + (c.linia - .5) * 1.4 + .08), X(gl - .01), Y(.42)); g.stroke(); g.setLineDash([]); }
  if (c.wzor === 'sum') { g.strokeStyle = 'rgba(200,200,170,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(.02), Y(.5)); g.bezierCurveTo(X(.3), Y(.48), X(.6), Y(.46), X(gl), Y(.42)); g.stroke(); }
  // głowa: bez łusek, ciemniejsza u góry, pokrywa skrzelowa, przedpokrywa, rumieniec, nozdrze, pysk
  g.fillStyle = c.v2 ? 'rgba(40,60,70,0)' : 'rgba(40,60,70,.12)'; g.beginPath(); g.moveTo(X(.81 + dg), 0); g.bezierCurveTo(X(.775 + dg), Y(.4), X(.78 + dg), Y(.7), X(.82 + dg), Y(1)); g.lineTo(W, H); g.lineTo(W, 0); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(X(.815 + dg), Y(.1)); g.bezierCurveTo(X(.775 + dg), Y(.4), X(.78 + dg), Y(.7), X(.825 + dg), Y(.92)); g.stroke();
  if (c.wzor !== 'sum') { g.strokeStyle = 'rgba(36,23,38,.5)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(X(.865 + dg * .7), Y(.5)); g.bezierCurveTo(X(.85 + dg * .7), Y(.62), X(.855 + dg * .7), Y(.74), X(.87 + dg * .7), Y(.86)); g.stroke();
    if (c.wzor !== 'losos') g.fillStyle = 'rgba(255,170,150,.22)'; if (c.v2) g.fillStyle = 'rgba(0,0,0,0)'; else g.fillStyle = 'rgba(0,0,0,0)'; g.beginPath(); g.ellipse(X(.85 + dg * .7), Y(.6), 50, Y(.14), 0, 0, 7); g.fill(); }
  g.fillStyle = INK; g.beginPath(); g.arc(X(.965), Y(.36), 4, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); const pd = c.pyskDl ?? .06;
  if (c.pysk === 'gorny') { g.moveTo(X(1), Y(.42)); g.bezierCurveTo(X(1 - pd * .4), Y(.5), X(1 - pd * .8), Y(.54), X(1 - pd * 1.15), Y(.55)); }
  else if (c.pysk === 'dolny') { g.moveTo(X(.99), Y(.7)); g.bezierCurveTo(X(.975), Y(.72), X(.96), Y(.72), X(.95), Y(.69)); }
  else if (c.pysk === 'szeroki') { g.moveTo(X(1), Y(.52)); g.bezierCurveTo(X(.97), Y(.6), X(.93), Y(.62), X(.9), Y(.6)); }
  else { g.moveTo(X(1), Y(.54)); g.bezierCurveTo(X(1 - pd / 3), Y(.6), X(1 - pd * .75), Y(.6), X(1 - pd), Y(.58)); }
  g.stroke();
  if (c.pysk === 'dolny') { g.fillStyle = 'rgba(214,150,130,.5)'; g.beginPath(); g.ellipse(X(.972), Y(.715), 22, 12, 0, 0, 7); g.fill(); }   // mięsiste wargi (brzana)
  if (gat === 'ploc') { g.fillStyle = 'rgba(214,82,48,.1)'; g.fillRect(0, Y(.7), W, Y(.3)); }
  if (c.v2 && c.wzor !== 'losos') { g.fillStyle = lg(g, 0, 0, X(.15), 0, [0, .3, .5, .75, 1].map((t, i) => [t, `rgba(${kolRGB((c.kolOgon || [c.pletwy[1]])[0]).join(',')},${[.68, .66, .38, .1, 0][i]})`])); g.fillRect(0, 0, X(.15), H); }   // trzon przechodzi w barwę ogona
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}
// =====================================================================================================
// RYBY V2 (12.2026, decyzja użytkownika: „poprawiaj pierwsze 5”): wspólna, dokładniejsza tekstura malowana w prawdziwych współrzędnych ryby,
// płaskie oko na powierzchni głowy, piersiowa jako wachlarz, ogon bez szwu. Okoń i szczupak na tej samej bryle co reszta (obrys: narzedzia/obrys_reczny.py),
// z otwieraną paszczą. Poprzednie modele: atlas3d/wzory/ryby_v1/. Dane v2 nadpisują pola z GATUNKI_KARP.
// =====================================================================================================
const kolRGB = k => { const n = parseInt(k.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const mieszKol = (a, b, t) => { const A = kolRGB(a), B = kolRGB(b); return '#' + A.map((x, i) => Math.round(x + (B[i] - x) * t).toString(16).padStart(2, '0')).join(''); };
const kolorPrzy = (st, v) => { let i = 1; while (i < st.length - 1 && v > st[i][0]) i++; return mieszKol(st[i - 1][1], st[i][1], Math.max(0, Math.min(1, (v - st[i - 1][0]) / (st[i][0] - st[i - 1][0])))); };
function krzywaCR(P, n = 28) {   // gładka krzywa przez punkty kontrolne, punkty w równych odstępach
  const Q = [P[0].map((x, i) => 2 * x - P[1][i]), ...P, P[P.length - 1].map((x, i) => 2 * x - P[P.length - 2][i])], g = [];
  for (let i = 1; i < Q.length - 2; i++) for (let k = 0; k < 24; k++) { const t = k / 24, [a, b, c, d] = Q.slice(i - 1, i + 3); g.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t ** 3))); }
  g.push(P[P.length - 1]); const s = [0]; for (let i = 1; i < g.length; i++) s.push(s[i - 1] + Math.hypot(g[i][0] - g[i - 1][0], g[i][1] - g[i - 1][1]));
  return Array.from({ length: n }, (_, k) => { const L = k / (n - 1) * s[s.length - 1]; let j = 1; while (j < s.length - 1 && s[j] < L) j++; const t = (L - s[j - 1]) / (s[j] - s[j - 1] || 1); return [0, 1].map(q => g[j - 1][q] + (g[j][q] - g[j - 1][q]) * t); });
}
const krawedzCiala = (c, u, gora) => { const A = c.obrys[gora ? 0 : 1]; let i = 1; while (i < OBRYS_UZ.length - 1 && u > OBRYS_UZ[i]) i++; return A[i - 1] + (A[i] - A[i - 1]) * Math.max(0, Math.min(1, (u - OBRYS_UZ[i - 1]) / (OBRYS_UZ[i] - OBRYS_UZ[i - 1]))); };
const nadCialem = (c, typ, P) => krzywaCR(P).map(([u, h]) => [u, krawedzCiala(c, u, typ === 'G') + (typ === 'G' ? 1 : -1) * (h - .004)]);   // punkty [u, wysokość nad krawędzią ciała]
const brzusznaV2 = (c, uf, L) => nadCialem(c, 'O', [[uf, 0], [uf - .28 * L, .2 * L], [uf - .62 * L, .42 * L], [uf - .92 * L, .52 * L], [uf - 1.02 * L, .42 * L], [uf - .9 * L, .2 * L], [uf - .7 * L, .06 * L], [uf - .5 * L, 0]]);
function piersiowaV2(c, { u, q = -.5, L = .15, kat = .3, sz = 1 }) {   // wachlarz z wąskiej nasady: [dł. wzdłuż, w poprzek] × L, obrócony ku dołowi o kat
  const g = krawedzCiala(c, u, true), d = krawedzCiala(c, u, false), y = (g + d) / 2 + (g - d) / 2 * q;
  return krzywaCR([[0, .07], [.3, .15], [.65, .23], [.92, .22], [1, .1], [.96, -.08], [.78, -.2], [.45, -.2], [.18, -.12], [0, -.07]]).map(([a, b]) => { const x = a * L, w = b * L * sz; return [u - x * Math.cos(kat) + w * Math.sin(kat) * -1, y - x * Math.sin(kat) + w * Math.cos(kat)]; });
}
function piszRybe(c, przekroj) {   // płótno i pomocnicy: PT(u, y) – punkt w ułamkach długości ciała, PQ(u, q) – q od -1 (brzuch) do 1 (grzbiet)
  const W = 3072, H = 960, K = W / 4096, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); let z = 17;
  const los = () => (z = (z * 48271) % 2147483647) / 2147483647, vQ = (q, n) => Math.acos(Math.sign(q) * Math.pow(Math.min(1, Math.abs(q)), n / 2)) / Math.PI;
  const PQ = (u, q) => [u * W, vQ(q, przekroj(Math.min(1, Math.max(0, u)))[3]) * H], PT = (u, y) => { const [h, , yc] = przekroj(Math.min(1, Math.max(0, u))); return PQ(u, Math.max(-1, Math.min(1, (y - yc) / h))); };
  const kreska = (pts, zamk) => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); g.lineTo(...pts[pts.length - 1]); if (zamk) g.closePath(); };
  return { W, H, K, cv, g, los, PQ, PT, kreska, X: u => u * W, Y: v => v * H };
}
const POKRYWA = { karp: [[.17, .72], [.07, .5], [.015, .2], [0, -.08], [.035, -.38], [.13, -.64], [.28, -.85], [.42, -.97]],
  okon: [[.2, .66], [.12, .46], [.02, .26], [-.015, .12], [.03, -.06], [.1, -.36], [.22, -.66], [.38, -.95]], szczupak: [[.1, .74], [.04, .5], [0, .2], [-.005, -.1], [.03, -.42], [.1, -.72], [.2, -.95]] };
const texRyb = new Map();   // jedna tekstura na gatunek (ławica nie mnoży pamięci)
function teksturaRybyV2(c, przekroj, gat) {
  if (texRyb.has(gat)) return texRyb.get(gat);
  const { W, H, K, cv, g, los, PQ, PT, kreska, X, Y } = piszRybe(c, przekroj), gl = c.glowa, sG = s => gl + s * (1 - gl), wz = c.wzor;
  // 1. przeciwcień: ciemny grzbiet, jaśniejszy bok, jasny brzuch (kolory ze zdjęć)
  g.fillStyle = lg(g, 0, 0, 0, H, c.barwy); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { const v = los(), [x, y] = [X(los() * gl), Y(v)], r = (30 + 70 * los()) * K * 1.4; g.fillStyle = rg(g, x, y, 0, x, y, r, los() < .5 ? [[0, 'rgba(255,250,225,.09)'], [1, 'rgba(255,250,225,0)']] : [[0, 'rgba(30,30,20,.07)'], [1, 'rgba(30,30,20,0)']]); g.fillRect(x - r, y - r, 2 * r, 2 * r); }   // żywa, nierówna barwa
  if (c.pasSrebrny) { g.fillStyle = lg(g, 0, Y(.27), 0, Y(.43), [[0, 'rgba(255,255,255,0)'], [.45, c.pasSrebrny], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, Y(.27), X(gl), Y(.16)); }   // ukleja: lśniąca smuga pod ciemnym grzbietem
  if (wz === 'okon') {   // ciemne pręgi o nieregularnych brzegach, u góry szersze (część w kształcie Y), gasną ku brzuchowi – układ ze zdjęć
    const pc = document.createElement('canvas'); pc.width = W; pc.height = H; const p = pc.getContext('2d');
    const pas = (u0, u1, w, dl, a, vp = 0) => { const L = [], P = [], n = 16; for (let i = 0; i <= n; i++) { const t = i / n, v = vp + t * (dl - vp), u = u0 + (u1 - u0) * Math.pow(t, .8), sz = w * (1 - .15 * t) * Math.pow(1 - t * .93, .42) * (.86 + .28 * los()); L.push([X(u - sz), Y(v)]); P.unshift([X(u + sz), Y(v)]); }
      p.fillStyle = lg(p, 0, Y(vp), 0, Y(dl), [[0, `rgba(18,24,14,${Math.min(.96, a * 1.12)})`], [.62, `rgba(22,28,16,${a})`], [1, 'rgba(30,36,22,.15)']]); p.beginPath(); p.moveTo(...L[0]); for (const q of [...L, ...P]) p.lineTo(...q); p.closePath(); p.fill(); };
    pas(.735, .69, .019, .56, .8); pas(.625, .575, .02, .66, .86); pas(.495, .43, .017, .44, .8); pas(.395, .425, .017, .7, .86); pas(.285, .265, .017, .62, .84); pas(.155, .15, .019, .56, .8); pas(.03, .03, .014, .5, .5); pas(.52, .52, .008, .2, .4); pas(.215, .21, .007, .24, .4);
    g.filter = `blur(${5 * K}px)`; g.drawImage(pc, 0, 0); g.filter = 'none'; }
  if (wz === 'szczupak') {   // jasne, podłużne plamki w nierównych rzędach; ku grzbietowi drobniejsze i zlane w ukośne kreski
    for (let r = 0, v = .1; v < .66; v += .058, r++) for (let u = .015 + (r % 2) * .019; u < gl - .012; u += .037) { if (los() < .1) continue; const x = X(u + (los() - .5) * .014), y = Y(v + (los() - .5) * .022), m = (v < .2 ? .6 : 1) * (.75 + .5 * los()) * (.7 + .3 * Math.min(1, u / .3));
      g.fillStyle = `rgba(224,214,140,${(.82 - .35 * Math.max(0, v - .45) / .2) * (v < .2 ? .7 : 1)})`; g.save(); g.translate(x, y); g.rotate((los() - .5) * .5 + (v < .24 ? .5 : 0)); g.beginPath(); const a = 31 * K * m, b = 17 * K * m; g.moveTo(-a, 0); g.bezierCurveTo(-a, -b * 1.3, -a * .2, -b * .7, a * .2, -b); g.bezierCurveTo(a, -b * 1.2, a * 1.1, b * .7, a * .3, b); g.bezierCurveTo(-a * .2, b * .8, -a, b * 1.2, -a, 0); g.fill(); g.restore(); } }
  // 2. łuski: liczba w linii bocznej i rzędów wg literatury; brzeg ciemniejszy, środek z połyskiem, każda trochę inna
  if (c.luskiN) { const dx = X(gl) / c.luskiN, kA = c.luskaA ?? 1, duze = Math.min(1, dx / (62 * K)), NR = c.luskiT, yR = r => { const t = Math.max(0, Math.min(1, r / NR)); return (.2 * t + .8 * Math.acos(1 - 2 * t) / Math.PI) * H; };   // rzędy: równa wysokość łuski widzianej z boku
    for (let r = 0; r < NR * .97; r++) { const y = yR(r + .5), dy = yR(r + 1) - yR(r); for (let x = (r % 2) * dx / 2; x < X(gl + .04); x += dx) { const v = y / H, gora = Math.max(0, 1 - v / .5), dol = Math.max(0, (v - .6) / .4), a = Math.min(.85, (.24 + .16 * gora) * (1 - .7 * dol) * kA);
      if (duze > .45) { g.fillStyle = lg(g, x - dx * .7, 0, x + dx * .55, 0, [[0, `rgba(24,22,14,${a * .6})`], [.36, 'rgba(24,22,14,0)'], [.72, `rgba(255,250,224,${(.1 + .18 * los()) * (1 - .5 * dol)})`], [1, 'rgba(255,250,224,0)']]); g.beginPath(); g.moveTo(x + dx * .3, y - dy * .5); g.quadraticCurveTo(x - dx * .62, y - dy * .55, x - dx * .7, y); g.quadraticCurveTo(x - dx * .62, y + dy * .55, x + dx * .3, y + dy * .5); g.closePath(); g.fill(); }
      else { g.fillStyle = `rgba(255,250,224,${(.06 + .13 * los()) * (1 - .5 * dol)})`; g.beginPath(); g.ellipse(x, y, dx * .32, dy * .34, 0, 0, 7); g.fill(); }
      g.strokeStyle = `rgba(28,26,16,${a})`; g.lineWidth = Math.max(1.6 * K, dx * .06 * Math.max(1, kA)); g.beginPath(); g.moveTo(x - dx * .05, y - dy * .5); g.quadraticCurveTo(x - dx * .62, y - dy * .46, x - dx * .7, y); g.quadraticCurveTo(x - dx * .62, y + dy * .46, x - dx * .05, y + dy * .5); g.stroke(); } } }
  { const qL = u => { const t = u / gl; return .03 + (c.liniaQ ?? -.14) * Math.sin(Math.PI * Math.min(1, t * 1.02)) + (c.liniaG ?? .3) * Math.pow(t, 3.2); }, du = gl / (c.luskiN && c.luskiN < 70 ? c.luskiN : 64);   // linia boczna: kreska na każdej łusce
    if (c.liniaQ !== null) for (let u = .006; u < gl - .004; u += du) { g.strokeStyle = 'rgba(34,32,24,.5)'; g.lineWidth = 4.5 * K; g.beginPath(); g.moveTo(...PQ(u, qL(u) - .008)); g.lineTo(...PQ(u + du * .55, qL(u + du * .55) + .008)); g.stroke(); } }
  const og = (c.kolOgon || [c.barwy[3][1]])[0]; g.fillStyle = lg(g, 0, 0, X(.15), 0, [0, .3, .5, .75, 1].map((t, i) => [t, `rgba(${kolRGB(og).join(',')},${[.68, .66, .38, .1, 0][i]})`])); g.fillRect(0, 0, X(.15), H);   // trzon przechodzi w barwę płetwy ogonowej
  // 3. głowa: bez łusek, pokrywa skrzelowa z płytek, przedpokrywa, policzek, nozdrza
  const OP = (POKRYWA[wz] || POKRYWA.karp).map(([s, q]) => PQ(sG(s), q)), kon = OP[OP.length - 1];
  const obszar = () => { kreska(OP); g.lineTo(kon[0] + 20 * K, H); g.lineTo(W, H); g.lineTo(W, 0); g.lineTo(OP[0][0] + X(.012), 0); g.closePath(); };
  const barwyG = c.barwyG || c.barwy.map(([v, k]) => [v, mieszKol(k, c.glowaTon || '#8f8566', v < .2 ? .12 : .3)]);
  for (let k = 8; k > 0; k--) { g.save(); g.translate(-k * 4 * K, 0); kreska(OP); g.strokeStyle = 'rgba(30,24,18,.05)'; g.lineWidth = 10 * K; g.stroke(); g.restore(); }   // miękki cień za pokrywą
  g.save(); obszar(); g.clip(); g.fillStyle = lg(g, 0, 0, 0, H, barwyG); g.fillRect(0, 0, W, H);
  const blask = (s, q, R, kol) => { const [x, y] = PQ(sG(s), q); g.fillStyle = rg(g, x, y, 0, x, y, R * K, [[0, kol], [1, kol.replace(/[\d.]+\)$/, '0)')]]); g.fillRect(x - R * K, y - R * K, 2 * R * K, 2 * R * K); };
  blask(.17, .02, 260, c.blask || 'rgba(255,236,170,.42)'); blask(.5, -.35, 210, 'rgba(255,248,232,.3)'); blask(.2, .55, 200, 'rgba(30,30,18,.18)');
  if (wz === 'szczupak') {   // ciemna smuga od pyska przez oko, faliste jasne kreski na policzku i pokrywie
    kreska([[1, .1], [.93, .25], [.87, .28], [.8, .16], [.76, 0]].map(q => PQ(...q))); g.strokeStyle = 'rgba(38,44,18,.4)'; g.lineWidth = 46 * K; g.lineCap = 'round'; g.stroke();
    for (let i = 0; i < 34; i++) { const s = .04 + los() * .4, q = -.62 + los() * 1.1, [x, y] = PQ(sG(s), q), d = (18 + 26 * los()) * K; g.strokeStyle = `rgba(228,216,140,${.4 + .35 * los()})`; g.lineWidth = (6 + 6 * los()) * K; g.beginPath(); g.moveTo(x - d, y); g.quadraticCurveTo(x, y + (los() - .5) * 40 * K, x + d, y + (los() - .5) * 26 * K); g.stroke(); } }
  for (let i = 0; i < 300; i++) { const s = los() * .95, q = Math.pow(los(), .7), [x, y] = PQ(sG(s), q); g.fillStyle = `rgba(36,32,20,${.08 + .16 * los() * q})`; g.beginPath(); g.ellipse(x, y, (3 + 6 * los()) * K, (3 + 5 * los()) * K, 0, 0, 7); g.fill(); }
  g.lineCap = 'round'; const linG = (pts, kol, w) => { kreska(pts.map(([s, q]) => PQ(sG(s), q))); g.strokeStyle = kol; g.lineWidth = w * K; g.stroke(); };
  const PP = wz === 'szczupak' ? [[.2, .3], [.16, .05], [.17, -.3], [.24, -.6], [.36, -.8]] : wz === 'okon' ? [[.4, .4], [.35, .15], [.335, -.2], [.4, -.55], [.54, -.74], [.68, -.78]] : [[.42, .34], [.355, .08], [.35, -.25], [.42, -.55], [.56, -.72], [.7, -.74]];
  linG(PP.map(([s, q]) => [s - .022, q]), 'rgba(255,250,232,.38)', 9); linG(PP, 'rgba(48,36,30,.55)', 8);   // przedpokrywa
  if (wz === 'okon') for (let k = 0; k < 11; k++) { const t = k / 10, [s, q] = [.345 + .1 * Math.max(0, t - .45) * 1.6, .25 - .85 * t]; linG([[s, q], [s - .012, q - .01], [s - .024, q - .02]], 'rgba(48,36,30,.5)', 4); }   // ząbki przedpokrywy
  if (wz !== 'szczupak') { linG([[.03, -.36], [.16, -.46], [.33, -.52]], 'rgba(60,46,38,.32)', 6); for (let k = 0; k < 6; k++) linG([[.27, .25 - k * .02], [.17, .22 - k * .1], [.07, .3 - k * .13]], 'rgba(60,46,38,.13)', 4); }   // płytki pokrywy i delikatne promienie kostne
  for (let k = 0; k < 3; k++) linG([[.2 + k * .07, -.78 - k * .05], [.34 + k * .07, -.88 - k * .03], [.52 + k * .06, -.93 - k * .02]], 'rgba(60,46,38,.3)', 5);   // promienie podskrzelowe
  { const [uo, th] = c.oko, q = Math.cos(th * Math.PI), s = (uo - gl) / (1 - gl); linG([[s - .15, q + .05], [s - .11, q - .32], [s, q - .5], [s + .12, q - .42]], 'rgba(60,46,38,.26)', 6);   // kości podoczne
    const un = uo + (1 - uo) * .42; if (!c.nozdrza) for (const d of [0, .011]) { g.fillStyle = 'rgba(28,20,16,.85)'; g.beginPath(); g.ellipse(...PQ(un + d, q + .16), 8 * K, 10 * K, 0, 0, 7); g.fill(); } }   // nozdrza
  // pysk: warga jaśniejsza, szczelina tuszem; koncowy / gorny / dolny
  const pd = c.pyskDl ?? .05, M = c.paszcza ? Array.from({ length: 6 }, (_, i) => { const u = 1 - (1 - c.paszcza.uK) * i / 5; return [X(u), Y(c.paszcza.v)]; })
    : c.pysk === 'gorny' ? [[1, .3], [1 - pd * .4, .08], [1 - pd * .8, -.02], [1 - pd * 1.1, -.1]].map(q => PQ(...q)) : c.pysk === 'dolny' ? [[.995, -.45], [.982, -.55], [.968, -.62], [1 - pd * 1.1, -.72]].map(q => PQ(...q)) : [[1, -.16], [1 - pd * .4, -.2], [1 - pd * .75, -.24], [1 - pd, -.3]].map(q => PQ(...q));
  kreska(M); g.strokeStyle = c.warga || 'rgba(236,214,186,.6)'; g.lineWidth = (c.paszcza ? 44 : 52) * K; g.stroke(); kreska(M.map(([x, y]) => [x, y + 24 * K])); g.strokeStyle = 'rgba(60,40,34,.35)'; g.lineWidth = 6 * K; g.stroke();
  kreska(M); g.strokeStyle = INK; g.lineWidth = 15 * K; g.stroke();
  if (wz === 'okon') { const e = M[M.length - 1]; kreska([[e[0] + X(.055), e[1] - 34 * K], [e[0] + X(.02), e[1] - 40 * K], [e[0] - X(.006), e[1] - 22 * K], [e[0] - X(.006), e[1] + 14 * K], [e[0] + X(.01), e[1] + 6 * K]]); g.strokeStyle = 'rgba(48,36,30,.5)'; g.lineWidth = 7 * K; g.stroke(); }   // kość szczękowa
  if (c.pysk === 'dolny') blask(.93, -.6, 90, 'rgba(214,140,120,.35)');
  g.restore(); g.lineCap = 'butt';
  kreska(OP); g.strokeStyle = INK; g.lineWidth = 11 * K; g.stroke();   // brzeg pokrywy
  g.fillStyle = lg(g, 0, 0, 0, Y(.09), [[0, 'rgba(18,20,12,.34)'], [1, 'rgba(18,20,12,0)']]); g.fillRect(0, 0, X(gl + .05), Y(.09));
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; texRyb.set(gat, tex); return tex;
}
const V2 = { v2: true, okoPl: .3, okoWgl: -.001, zrenica: .52, tusz: .0066, nG: 2.15 };
const RYBY_V2 = {
  leszcz: { barwy: [[0, '#3d3c33'], [.12, '#5d5a49'], [.28, '#8f8768'], [.45, '#b9ab86'], [.62, '#cfc3a2'], [.8, '#ddd4bd'], [1, '#e9e2d3']], glowa: .795, oko: [.93, .41, .024], pyskDl: .035, luskaA: 1.2, kolGrzb: ['#7d7b78', '#4a4a4e'], czerwone: ['#8a8783', '#4c4c50'], kolPiers: ['#a08a80', '#5c5654'], kolOgon: ['#86837e', '#4c4c52'], P: { L: .18, kat: .28, sz: .8 } },
  karp: { barwy: [[0, '#3f3b1f'], [.14, '#5f5428'], [.3, '#8d7232'], [.48, '#b08a3e'], [.66, '#c7a150'], [.82, '#dcc07c'], [1, '#ecd9a8']], luskaA: 1.3, pyskDl: .042, tepy: 1, kolGrzb: ['#6e5c36', '#51452c'], czerwone: ['#c07a48', '#94552f'], kolPiers: ['#b08a58', '#86663e'], kolOgon: ['#86743f', '#8a6a3c', '#a85f36'], P: { L: .165, kat: .3, sz: 1.1 } },
  lin: { barwy: [[0, '#2c301a'], [.15, '#43451f'], [.32, '#626028'], [.5, '#7f7630'], [.68, '#9a8a3b'], [.84, '#b59f50'], [1, '#c9b26a']], glowaTon: '#8a7a3a', luskaA: .62, pyskDl: .04, tepy: 1, oko: [.92, .41, .0185], kolGrzb: ['#4a4c2c', '#30321f'], czerwone: ['#4a4c2c', '#30321f'], kolPiers: ['#55552f', '#33341f'], kolOgon: ['#55552f', '#30321f'], P: { L: .165, kat: .35, sz: 1.35 },
    G: [[.565, 0], [.56, .05], [.54, .1], [.5, .135], [.44, .145], [.38, .125], [.345, .085], [.34, .04], [.355, 0]] },
  karas: { barwy: [[0, '#453a18'], [.14, '#6a5520'], [.3, '#9a7a2c'], [.48, '#c09a3e'], [.66, '#d3b052'], [.84, '#e3c878'], [1, '#ecd9a0']], glowaTon: '#a8842e', luskaA: 1.25, pyskDl: .035, tepy: 1, kolGrzb: ['#80602c', '#54401f'], czerwone: ['#a8703a', '#744624'], kolPiers: ['#c88a4a', '#a4602e'], kolOgon: ['#94702f', '#5e4622'], P: { L: .15, kat: .3, sz: 1.2 }, B: [.6, .13],
    G: [[.62, 0], [.605, .05], [.58, .085], [.54, .105], [.47, .115], [.39, .108], [.31, .09], [.255, .066], [.235, .036], [.245, 0]] },
  klen: { barwy: [[0, '#2e332c'], [.13, '#4c5045'], [.27, '#7b7c69'], [.42, '#a5a48f'], [.58, '#c3c1ae'], [.76, '#dad8ca'], [1, '#ecebe2']], luskaA: 2.1, pyskDl: .075, tepy: 1, oko: [.915, .4, .0215], kolGrzb: ['#6a6a5c', '#3c3e3a'], czerwone: ['#ec8a4a', '#d85a2c'], kolPiers: ['#d8a878', '#b87e50'], kolOgon: ['#6c6c60', '#33363a'], P: { L: .15, kat: .28 },
    G: [[.54, 0], [.505, .05], [.465, .09], [.425, .112], [.395, .108], [.38, .078], [.38, .038], [.39, 0]], O: [[.315, 0], [.29, .045], [.262, .08], [.232, .092], [.208, .078], [.196, .045], [.2, 0]] },
  wzdrega: { barwy: [[0, '#39401f'], [.14, '#5a5a2b'], [.28, '#8c8040'], [.44, '#bba55a'], [.6, '#d3c07c'], [.78, '#e2d6a8'], [1, '#ece4cb']], pyskDl: .04, oko: [.927, .41, .0275], kolGrzb: ['#8a6a3c', '#c23c26'], czerwone: ['#ee6a3c', '#d42c1e'], kolPiers: ['#e8a070', '#d86040'], kolOgon: ['#a87a44', '#d2341f'], P: { L: .15, kat: .28 } },
  bolen: { barwy: [[0, '#33424a'], [.14, '#55676f'], [.28, '#8b9aa0'], [.44, '#b7c1c3'], [.6, '#d2d8d7'], [.8, '#e6e8e5'], [1, '#f0f0ec']], glowaTon: '#a8a89c', pyskDl: .095, oko: [.92, .38, .0185], luskaA: 1.3, kolGrzb: ['#7e8a90', '#4c5a62'], czerwone: ['#c8a8a0', '#98827e'], kolPiers: ['#cdbab0', '#a89690'], kolOgon: ['#7e8a90', '#4a565e'], P: { L: .155, kat: .25, sz: .85 } },
  brzana: { barwy: [[0, '#40422a'], [.15, '#5f5d38'], [.32, '#8a814e'], [.5, '#ada069'], [.66, '#c8bb8b'], [.82, '#ded4b4'], [1, '#ebe4cf']], pyskDl: .04, oko: [.878, .33, .0195], kolGrzb: ['#7c7048', '#54492f'], czerwone: ['#dc8a50', '#b85c30'], kolPiers: ['#d0a070', '#a8764a'], kolOgon: ['#7d7044', '#8a6a42', '#b0573a'], P: { L: .16, kat: .2 } },
  ploc: { barwy: [[0, '#3a464a'], [.13, '#55666a'], [.26, '#8b9a99'], [.4, '#b9c3bf'], [.56, '#d5dad3'], [.76, '#e6e6dd'], [1, '#efeae0']], glowaTon: '#a49a84', dlWys: 1.762, szer: .4, glowaSzer: .06, glowa: .79, luskiN: 43, luskiT: 13, luskaA: 1.25, pysk: 'koncowy', pyskDl: .042, tepy: 1, oko: [.92, .43, .0275], teczowka: '#d8502a',
    obrysZ: 'ploc_biale+ploc_podwodna+ploc_pudelko', obrys: [[.049, .052, .058, .068, .08, .095, .112, .127, .138, .143, .1435, .142, .14, .137, .131, .123, .11, .095, .078, .066, .051, .037, .014], [-.049, -.055, -.068, -.086, -.107, -.125, -.14, -.152, -.158, -.161, -.162, -.161, -.157, -.151, -.143, -.132, -.117, -.099, -.08, -.066, -.05, -.035, -.014]],
    pletwy: ['#6f6258', '#8a7c6e'], kolGrzb: ['#8d8072', '#6a5c52'], czerwone: ['#ec9250', '#d2502a'], kolPiers: ['#e6cfa8', '#d8a878'], kolOgon: ['#8f8576', '#a8604a'], P: { L: .155, kat: .28 }, B: [.52, .13],
    G: [[.5, 0], [.455, .06], [.405, .11], [.36, .135], [.335, .132], [.337, .09], [.348, .045], [.352, 0]], O: [[.31, 0], [.285, .045], [.255, .08], [.232, .085], [.215, .055], [.2, .03], [.188, 0]],
    T: [[-.0067, .047], [-.06, .085], [-.12, .125], [-.18, .15], [-.222, .152], [-.215, .11], [-.165, .05], [-.135, 0], [-.165, -.05], [-.22, -.112], [-.232, -.158], [-.185, -.154], [-.12, -.126], [-.06, -.085], [-.0067, -.047]] },
  ukleja: { barwy: [[0, '#3f5f5a'], [.12, '#5b8078'], [.24, '#93b0a6'], [.36, '#c9d8d2'], [.52, '#e3eae8'], [.75, '#eef1ef'], [1, '#f3f3f0']], glowaTon: '#b8b8a4', pasSrebrny: 'rgba(255,255,240,.55)', dlWys: 1.762, szer: .4, glowaSzer: .06, glowa: .8, luskiN: 48, luskiT: 13, luskaA: .75, pysk: 'gorny', pyskDl: .035, oko: [.932, .42, .0275], teczowka: '#dfe3d8', liniaQ: -.34,
    obrysZ: 'ukl_wegry+ukl_akwarium+ukl_kamyki (wysokość × 0,92)', obrys: [[.042, .05, .061, .073, .086, .099, .11, .118, .123, .126, .1265, .126, .124, .12, .114, .106, .096, .083, .069, .058, .041, .026, .009], [-.042, -.044, -.05, -.06, -.074, -.088, -.1, -.109, -.115, -.119, -.12, -.118, -.115, -.11, -.103, -.095, -.085, -.072, -.057, -.046, -.032, -.02, -.007]],
    pletwy: ['#a8b4b0', '#c4ccc8'], kolGrzb: ['#c0c8c0', '#98a6a4'], czerwone: ['#e4e6de', '#bcc6c4'], kolPiers: ['#eae8d8', '#ccd0c6'], kolOgon: ['#bcc6be', '#94a29e'], P: { L: .175, kat: .2, sz: .75 }, B: [.525, .125],
    G: [[.44, 0], [.4, .05], [.355, .095], [.318, .122], [.305, .115], [.308, .06], [.31, 0]], O: [[.345, 0], [.315, .05], [.282, .082], [.255, .075], [.22, .05], [.17, .03], [.13, .018], [.118, 0]],
    T: [[-.0067, .041], [-.055, .075], [-.115, .125], [-.18, .155], [-.225, .158], [-.215, .115], [-.165, .05], [-.13, 0], [-.165, -.052], [-.222, -.12], [-.24, -.168], [-.19, -.162], [-.115, -.13], [-.055, -.077], [-.0067, -.041]] },
  // okoń: obrys i płetwy z dwóch zdjęć z rozłożonymi płetwami (narzedzia/obrys_reczny.py okon); FishBase: linia boczna 58–68 łusek, 13–17 kolców, 5–8 pręg
  okon: { wzor: 'okon', tepy: 1, rytm: 7.5, dlWys: 1.42, szer: .42, glowaSzer: .08, glowa: .7, luskiN: 62, luskiT: 23, luskaA: 1.05, kolce: 14, liniaQ: .22, liniaG: .12, pysk: 'koncowy', paszcza: { uZ: .86, uK: .885, v: .575, kat: -.72, ciemny: 'vec3(.36, .1, .12)' }, oko: [.903, .42, .0265], teczowka: '#c9a23e', zrenica: .6,
    barwy: [[0, '#39431f'], [.14, '#515a2a'], [.3, '#7a803f'], [.46, '#a19e5a'], [.6, '#c0b980'], [.76, '#dedab2'], [1, '#eeebda']], glowaTon: '#b09a48', blask: 'rgba(250,216,110,.5)', grzbiet: '#39431f', bok: '#a4a656', brzuch: '#eeebda', polysk: 'rgba(0,0,0,0)',
    pletwy: ['#6d7445', '#9aa06a'], kolGrzb: ['#6a7246', '#8d9264'], czerwone: ['#ee9440', '#d63e1e'], kolPiers: ['#e6cf92', '#d6b468'], kolOgon: ['#6e7040', '#a06a34', '#d0532a'], plamaG1: true, grzbietowa: [.13, .36, .1], odbytowa: [.18, .32, .1], brzuszne: .6, piersiowa: .7, obrysZ: 'okon_bok_podwodny+okon_lod', obrys: [[0.0422,0.0418,0.0437,0.0505,0.0641,0.0811,0.0958,0.1067,0.1157,0.1245,0.1329,0.1400,0.1449,0.1467,0.1433,0.1314,0.1117,0.0893,0.0698,0.0542,0.0393,0.0260,0.0096], [-0.0446,-0.0433,-0.0468,-0.0554,-0.0677,-0.0829,-0.0991,-0.1122,-0.1205,-0.1255,-0.1285,-0.1305,-0.1321,-0.1324,-0.1298,-0.1235,-0.1130,-0.0979,-0.0809,-0.0656,-0.0511,-0.0410,-0.0153]],
    G1: [[.755, 0], [.768, .06], [.758, .105], [.725, .13], [.67, .137], [.6, .137], [.53, .13], [.47, .11], [.42, .075], [.385, .035], [.372, 0]],
    G: [[.37, 0], [.34, .055], [.305, .1], [.265, .115], [.225, .1], [.185, .07], [.155, .04], [.15, .015], [.165, 0]], O: [[.302, 0], [.27, .05], [.235, .09], [.195, .1], [.165, .09], [.158, .05], [.17, 0]], B: [[.655, 0], [.61, .035], [.55, .06], [.5, .062], [.487, .045], [.505, .02], [.545, 0]],
    P: { L: .15, kat: .16, sz: 1.35, q: -.42 }, T: [[-.0067, .043], [-.05, .08], [-.1, .118], [-.145, .138], [-.17, .13], [-.168, .09], [-.15, .04], [-.142, 0], [-.15, -.042], [-.168, -.092], [-.17, -.132], [-.145, -.14], [-.1, -.118], [-.05, -.08], [-.0067, -.043]] },
  // szczupak: obrys z dwóch zdjęć (szczupak_bok_podwodny, szczupak_miarka); pysk szeroki i płaski („kaczy”), szerokości z widoku z góry
  szczupak: { wzor: 'szczupak', rytm: 6.5, sztywny: true, dlWys: 2.772, szer: .7, szerU: [[0, .62], [.1, .68], [.7, .72], [.8, .84], [.87, 1.05], [.93, 1.45], [.97, 1.85], [1, 2.1]], nG: 2.5, glowa: .735, luskiN: 125, luskiT: 34, luskaA: .55, liniaQ: .12, liniaG: .1, pysk: 'koncowy', paszcza: { uZ: .872, uK: .893, v: .59, kat: -.55, zeby: true, ciemny: 'vec3(.2, .05, .07)' }, oko: [.873, .33, .0165], teczowka: '#d8b04a', zrenica: .56,
    barwy: [[0, '#2f361b'], [.14, '#434821'], [.3, '#5e602a'], [.45, '#7a7434'], [.58, '#9d9049'], [.7, '#cbc28a'], [.84, '#e6dfbe'], [1, '#f0ebd6']], glowaTon: '#8c8038', blask: 'rgba(240,206,96,.34)', warga: 'rgba(214,196,130,.55)', grzbiet: '#2f361b', bok: '#80813c', brzuch: '#f0ebd6', polysk: 'rgba(0,0,0,0)',
    pletwy: ['#7a6a34', '#a07a38'], kolGrzb: ['#87783a', '#9c6430'], czerwone: ['#a08a42', '#b06a32'], kolPiers: ['#d8b468', '#c08a44'], kolOgon: ['#7f7438', '#a8622e'], cetkiPl: 16, grzbietowa: [.1, .28, .1], odbytowa: [.1, .25, .1], brzuszne: .47, piersiowa: .72, obrysZ: 'szczupak_bok_podwodny+szczupak_miarka', obrys: [[0.0393,0.0435,0.0529,0.0690,0.0868,0.0994,0.1044,0.1049,0.1048,0.1042,0.1024,0.0996,0.0961,0.0921,0.0874,0.0814,0.0735,0.0622,0.0477,0.0345,0.0250,0.0198,0.0097], [-0.0411,-0.0336,-0.0311,-0.0350,-0.0419,-0.0475,-0.0506,-0.0533,-0.0576,-0.0618,-0.0629,-0.0598,-0.0550,-0.0510,-0.0490,-0.0486,-0.0469,-0.0408,-0.0334,-0.0290,-0.0263,-0.0183,-0.0098]],
    G: [[.285, 0], [.258, .045], [.215, .085], [.17, .1], [.13, .092], [.105, .065], [.1, .03], [.112, 0]], O: [[.245, 0], [.222, .04], [.185, .072], [.145, .08], [.112, .064], [.1, .03], [.11, 0]], B: [[.475, 0], [.455, .025], [.42, .046], [.39, .046], [.385, .025], [.405, .008], [.43, 0]],
    P: { L: .1, kat: .5, sz: 1.2, q: -.78 }, T: [[-.0067, .037], [-.06, .062], [-.12, .094], [-.175, .108], [-.202, .096], [-.196, .06], [-.16, .022], [-.142, 0], [-.16, -.022], [-.196, -.062], [-.202, -.1], [-.175, -.112], [-.12, -.096], [-.06, -.062], [-.0067, -.037]] },
  // sum, pstrąg, łosoś: dotychczasowa tekstura bez różowej plamy i paska za głową, płaskie oko; sum – odbytowa dochodzi do małego zaokrąglonego ogona
  sum: { paszcza: { uZ: .925, uK: .945, v: .55, kat: -.62, ciemny: 'vec3(.34, .12, .13)' }, oko: [.93, .4, .0125], okoPl: .4, okoWgl: -.001, zrenica: .5, P: { L: .135, kat: .35, sz: 1.5, q: -.7 }, B: [.6, .085], O: [[.565, 0], [.54, .028], [.5, .042], [.42, .046], [.32, .046], [.22, .044], [.12, .042], [.05, .038], [.012, .026], [.004, 0]],
    T: [[-.0067, .045], [-.045, .052], [-.09, .05], [-.118, .034], [-.128, .006], [-.12, -.026], [-.092, -.046], [-.045, -.052], [-.0067, -.045]] },
  pstrag: {}, losos: {},
};
for (const [gat, d] of Object.entries(RYBY_V2)) {
  const c = GATUNKI_KARP[gat] = { ...(GATUNKI_KARP[gat] || {}), ...V2, ...d }; if (d.obrys) c.P = undefined;
  const Z = c.pletwyZ = { ...(d.obrys ? {} : c.pletwyZ) }, pk = (c.oko || [])[0]; void pk;
  for (const t of ['G1', 'G', 'O']) if (d[t]) Z[t] = nadCialem(c, t[0], d[t]);
  if (d.B) Z.B = d.B.length === 2 ? brzusznaV2(c, ...d.B) : nadCialem(c, 'O', d.B);
  if (d.T) Z.T = krzywaCR(d.T); if (d.P) { Z.P = piersiowaV2(c, { u: c.glowa - .008, ...d.P }); c.wachlarz = true; }
  delete c.G1; delete c.G; delete c.O; delete c.B; delete c.T; if (d.P) delete c.P;
}
// =====================================================================================================
// STYL RYSUNKOWY (decyzja użytkownika 12.2026: „zachowaj styl taki jak był poprzednio, tylko popraw”): gładkie, żywe kolory w trzech tonach, cienkie równe łuski,
// czysta głowa (pokrywa, przedpokrywa, nozdrze, pysk), duże oko. Kształty i płetwy ze zdjęć zostają. Bez cętek „brudu”, kości głowy i cieniowania każdej łuski.
// Wersja realistyczna: atlas3d/wzory/ryby_v2_realizm/.
// =====================================================================================================
function teksturaRysunkowa(c, przekroj, gat) {
  if (texRyb.has(gat)) return texRyb.get(gat);
  const { W, H, K, cv, g, los, PQ, kreska, X, Y } = piszRybe(c, przekroj), gl = c.glowa, sG = s => gl + s * (1 - gl), wz = c.wzor;
  g.fillStyle = lg(g, 0, 0, 0, H, c.barwy); g.fillRect(0, 0, W, H);
  if (c.luskiN && c.luskaA !== 0) { const dx = X(gl) / c.luskiN, kA = Math.min(1.5, c.luskaR ?? 1), NR = c.luskiT, yR = r => { const t = Math.max(0, Math.min(1, r / NR)); return (.2 * t + .8 * Math.acos(1 - 2 * t) / Math.PI) * H; };
    for (let r = 0; r < NR * .93; r++) { const y = yR(r + .5), dy = yR(r + 1) - yR(r), v = y / H, a = Math.min(.62, (.3 + .24 * Math.max(0, 1 - v / .6)) * kA) * Math.min(1, (1 - v) / .25);
      for (let x = (r % 2) * dx / 2; x < X(sG(.2)); x += dx) { const luk = (o, k) => { g.beginPath(); g.moveTo(x + o - dx * .05, y - dy * .5 * k); g.quadraticCurveTo(x + o - dx * .62, y - dy * .46 * k, x + o - dx * .7, y); g.quadraticCurveTo(x + o - dx * .62, y + dy * .46 * k, x + o - dx * .05, y + dy * .5 * k); g.stroke(); };
        g.strokeStyle = `rgba(20,28,28,${a})`; g.lineWidth = Math.max(2 * K, Math.min(5 * K, dx * .06)); luk(0, 1); if (dx > 30 * K) { g.strokeStyle = `rgba(255,255,255,${a * .55})`; g.lineWidth = 3.4 * K; luk(dx * .09, .86); } } } }
  g.fillStyle = lg(g, 0, Y(.3), 0, Y(.62), [[0, 'rgba(255,255,255,0)'], [.5, c.polysk || 'rgba(255,255,255,.2)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, Y(.3), W, Y(.32));   // gładki połysk boku
  const pas = (u0, u1, w, dl, a) => { const L = [], P = [], n = 14; for (let i = 0; i <= n; i++) { const t = i / n, sz = w * Math.pow(1 - t * .97, .6) * (1 + .1 * Math.sin(t * 7 + u0 * 40)), u = u0 + (u1 - u0) * t; L.push([X(u - sz), Y(t * dl)]); P.unshift([X(u + sz), Y(t * dl)]); }
    g.fillStyle = lg(g, 0, 0, 0, Y(dl), [[0, `rgba(${c.kolPas},${a})`], [.55, `rgba(${c.kolPas},${a * .8})`], [1, `rgba(${c.kolPas},0)`]]); g.beginPath(); g.moveTo(...L[0]); for (const q of [...L, ...P]) g.lineTo(...q); g.closePath(); g.fill(); };
  if (wz === 'okon') { pas(.655, .645, .022, .62, .9); pas(.535, .52, .023, .7, .92); pas(.415, .41, .022, .66, .92); pas(.3, .3, .02, .68, .9); pas(.19, .195, .018, .6, .88); pas(.09, .095, .015, .52, .8); pas(.475, .47, .009, .3, .6); }   // pręgi: czyste, zwężone, różnej długości, jedna krótka pośrednia
  if (wz === 'sandacz') { g.filter = `blur(${5 * K}px)`; for (let i = 0; i < 9; i++) pas(.075 + i * .072, .07 + i * .072 + .006 * Math.sin(i * 2.1), .013 + .004 * Math.sin(i * 2.3), .52 + .07 * Math.sin(i * 1.7), .55); g.filter = 'none'; }
  if (wz === 'szczupak') for (let r = 0, v = .13; v < .62; v += .068, r++) for (let u = .02 + (r % 2) * .02; u < gl - .015; u += .04) { const m = (v < .2 ? .7 : 1) * (.85 + .3 * los()) * (.75 + .25 * Math.min(1, u / .3)), a = 34 * K * m, b = 15 * K * m;   // jasne, owalne plamki w rzędach
    g.fillStyle = `rgba(238,230,150,${.92 - .35 * Math.max(0, v - .42) / .2})`; g.beginPath(); g.ellipse(X(u + (los() - .5) * .008), Y(v + (los() - .5) * .012), a, b, (los() - .5) * .3, 0, 7); g.fill(); }
  if (wz === 'mietus') {   // marmurek: ciemne, nieregularne plamy i jasne żyłki na grzbiecie i bokach, gęściej u góry (głowa też)
    for (let i = 0; i < 330; i++) { const v = .03 + .62 * Math.pow(los(), .85), u = los() * .93, n = 3 + Math.floor(los() * 3), a = (.62 - .55 * Math.max(0, v - .34) / .3) * (.75 + .25 * los()); g.fillStyle = `rgba(48,34,14,${Math.max(.1, a)})`; let x = X(u), y = Y(v), k = los() * 6; g.beginPath();
      for (let j = 0; j < n; j++) { const rx = (20 + 30 * los()) * K, ry = (10 + 15 * los()) * K; g.moveTo(x + rx, y); g.ellipse(x, y, rx, ry, k, 0, 7); x += Math.cos(k) * rx * 1.15; y += Math.sin(k) * ry * 1.3; k += (los() - .5) * 1.8; } g.fill(); }
    g.lineCap = 'round'; for (let i = 0; i < 90; i++) { let x = X(los() * .8), y = Y(.06 + .46 * los()), k = los() * 6; g.strokeStyle = 'rgba(232,204,130,.42)'; g.lineWidth = (4 + 4 * los()) * K; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 3; j++) { k += (los() - .5) * 2; x += Math.cos(k) * 26 * K; y += Math.sin(k) * 20 * K; g.lineTo(x, y); } g.stroke(); } g.lineCap = 'butt'; }
  if (c.liniaQ !== null && wz !== 'szczupak') { g.setLineDash([20 * K, 15 * K]); g.strokeStyle = 'rgba(30,40,45,.45)'; g.lineWidth = 5 * K; const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push(PQ(.012 + t * (gl - .03), .03 + (c.liniaQ ?? -.14) * Math.sin(Math.PI * t) + (c.liniaG ?? .3) * Math.pow(t, 3.2))); } kreska(pts); g.stroke(); g.setLineDash([]); }
  const kO = (c.kolOgon || [c.barwy[3][1]])[0]; g.fillStyle = lg(g, 0, 0, X(.12), 0, [0, .35, .6, 1].map((t, i) => [t, `rgba(${kolRGB(kO).join(',')},${[.68, .6, .22, 0][i]})`])); g.fillRect(0, 0, X(.12), H);   // trzon przechodzi w barwę ogona
  // głowa: bez łusek, delikatnie cieplejsza; jedna wyraźna linia pokrywy i jedna lekka przedpokrywy
  const OP = [[.13, .86], [.045, .55], [.0, .15], [.005, -.25], [.06, -.62], [.17, -.92]].map(([s, q]) => PQ(sG(s), q));
  g.save(); kreska(OP); g.lineTo(OP[5][0] + 20 * K, H); g.lineTo(W, H); g.lineTo(W, 0); g.lineTo(OP[0][0], 0); g.closePath(); g.clip(); g.fillStyle = lg(g, 0, 0, 0, H, c.barwy.map(([v, k]) => [v, mieszKol(k, c.glowaTon || c.barwy[Math.min(3, c.barwy.length - 1)][1], .16)])); g.fillRect(0, 0, W, H);
  g.fillStyle = lg(g, 0, Y(.3), 0, Y(.66), [[0, 'rgba(255,255,255,0)'], [.5, 'rgba(255,255,255,.2)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, Y(.3), W, Y(.36));
  if (wz === 'mietus') for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(48,34,14,${.25 + .3 * los()})`; g.beginPath(); g.ellipse(...PQ(sG(.05 + .85 * los()), .15 + .8 * los()), (8 + 14 * los()) * K, (6 + 8 * los()) * K, los() * 3, 0, 7); g.fill(); }
  if (wz === 'szczupak') for (const [s, q, d] of [[.1, .1, 30], [.17, -.18, 34], [.27, .22, 28], [.3, -.12, 30], [.4, .05, 24]]) { g.fillStyle = 'rgba(238,230,150,.7)'; g.beginPath(); g.ellipse(...PQ(sG(s), q), d * K, 8 * K, -.1, 0, 7); g.fill(); }
  g.restore(); g.lineCap = 'round'; const lin = (P, kol, w) => { kreska(P.map(([s, q]) => PQ(sG(s), q))); g.strokeStyle = kol; g.lineWidth = w * K; g.stroke(); };
  kreska(OP); g.strokeStyle = INK; g.lineWidth = 11 * K; g.stroke();
  lin(wz === 'szczupak' ? [[.24, .1], [.21, -.15], [.23, -.42], [.3, -.62]] : [[.4, .12], [.36, -.14], [.38, -.42], [.47, -.64]], 'rgba(36,23,38,.42)', 7);
  { const [uo, th] = c.oko, un = uo + (1 - uo) * .5; if (!c.nozdrza) { g.fillStyle = INK; g.beginPath(); g.ellipse(...PQ(un, Math.cos(th * Math.PI) + .14), 8 * K, 10 * K, 0, 0, 7); g.fill(); } }
  if (c.wysypka) { const kr = (x, y, r) => { g.fillStyle = 'rgba(40,44,52,.55)'; g.beginPath(); g.arc(x + 2 * K, y + 3 * K, r * 1.35, 0, 7); g.fill(); g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };   // wysypka tarłowa: drobne twarde guzki
    for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) kr(...PQ(sG(.07 + .1 * i + .05 * (j % 2)), .86 - .2 * j), (9 + 2 * ((i + j) % 3)) * K);
    const dx = X(gl) / c.luskiN; for (let r = 1; r < 9; r++) for (let k = 0; k < c.luskiN; k += 2) { const x = (k + (r % 2)) * dx + dx * .3; if (x > X(sG(-.06)) || x < X(.06)) continue; kr(x, PQ(.5, .82 - .19 * r)[1], 7.5 * K); } }
  const pd = (c.pyskDl ?? .05) * 1.1, M = c.paszcza ? Array.from({ length: 6 }, (_, i) => [X(1 - (1 - c.paszcza.uK) * i / 5), Y(c.paszcza.v)])
    : c.pysk === 'gorny' ? [[1, .3], [1 - pd * .4, .06], [1 - pd * .8, -.05], [1 - pd * 1.1, -.08]].map(q => PQ(...q)) : c.pysk === 'dolny' ? [[.995, -.45], [.982, -.55], [.968, -.6], [1 - pd * 1.1, -.6]].map(q => PQ(...q)) : [[1, -.16], [1 - pd * .4, -.24], [1 - pd * .75, -.27], [1 - pd, -.24]].map(q => PQ(...q));   // pysk: jedna kreska, kącik lekko w górę
  kreska(M); g.strokeStyle = INK; g.lineWidth = 15 * K; g.stroke(); g.lineCap = 'butt';
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; texRyb.set(gat, tex); return tex;
}
const V3 = { rys: true, okoPl: .5, okoWgl: 0, zrenica: .5, tusz: .0072, jasno: .84 }, ton3 = (g, b, j) => [[0, g], [.16, g], [.4, b], [.7, b], [1, j]];
const RYBY_V3 = {   // żywe kolory z dawnych modeli; oko o ok. 1/5 większe niż w naturze
  leszcz: { barwy: ton3('#45443a', '#cbb88c', '#efe7d8'), oko: [.925, .4, .0285], teczowka: '#fff0c8', luskaR: 1, kolGrzb: ['#8a8880', '#5a5a5c'], czerwone: ['#96938c', '#5e5e60'], kolPiers: ['#b8a090', '#80706a'], kolOgon: ['#96938c', '#5c5c60'] },
  karp: { barwy: ton3('#4c4a22', '#cc9a3c', '#f2dda4'), oko: [.893, .4, .0275], teczowka: '#ffd23e', luskaR: 1.3, kolGrzb: ['#80683a', '#5c4a2c'], czerwone: ['#e08a4a', '#b8622e'], kolPiers: ['#d09a58', '#a8743c'], kolOgon: ['#a0803e', '#c07a3c', '#c8642e'] },
  lin: { barwy: ton3('#333c1c', '#868c34', '#d2c070'), oko: [.915, .345, .023], teczowka: '#ff4a34', luskaR: .8, kolGrzb: ['#5a6830', '#38441f'], czerwone: ['#5a6830', '#38441f'], kolPiers: ['#64702f', '#3e4a22'], kolOgon: ['#5e6c30', '#38441f'] },
  karas: { barwy: ton3('#54441c', '#dfae48', '#f7e2a6'), oko: [.918, .41, .0305], teczowka: '#ffe08a', luskaR: 1.2, kolGrzb: ['#a87638', '#7a5026'], czerwone: ['#d08044', '#9c5a2c'], kolPiers: ['#e89a50', '#c07034'], kolOgon: ['#a87a38', '#80542a'] },
  klen: { barwy: ton3('#36423c', '#bcb89e', '#f0ede2'), oko: [.911, .355, .0265], teczowka: '#ffd84a', luskaR: 1.5, kolGrzb: ['#5e6660', '#3c4442'], czerwone: ['#ff8a4a', '#ec5a2c'], kolPiers: ['#ffb878', '#ee9450'], kolOgon: ['#66706a', '#3a4242'] },
  wzdrega: { barwy: ton3('#46522c', '#d4be68', '#f3ead0'), oko: [.922, .41, .0325], teczowka: '#ffa82e', luskaR: 1.2, kolGrzb: ['#c04a34', '#d83a28'], czerwone: ['#ff5a38', '#f0301e'], kolPiers: ['#ff9468', '#f0603c'], kolOgon: ['#c87048', '#ee4028', '#ee4028'] },
  bolen: { barwy: ton3('#40545f', '#c6d2d8', '#f7f9f9'), oko: [.92, .33, .0235], teczowka: '#fbf0c4', luskaR: .9, kolGrzb: ['#8494a0', '#56666f'], czerwone: ['#e0b4a8', '#b8908a'], kolPiers: ['#ecc8bc', '#c8a49c'], kolOgon: ['#8898a2', '#56666f'] },
  brzana: { barwy: ton3('#4e4e2e', '#c8b06a', '#f1e8d0'), oko: [.872, .34, .024], teczowka: '#ffe08a', luskaR: 1, kolGrzb: ['#8f8048', '#64562f'], czerwone: ['#f09048', '#d0642e'], kolPiers: ['#f0b068', '#cc8440'], kolOgon: ['#9a8848', '#b87a40', '#c8623a'] },
  ploc: { barwy: ton3('#35525e', '#d3e0e6', '#fafbfa'), oko: [.913, .43, .0325], teczowka: '#f8452e', luskaR: 1, kolGrzb: ['#87918e', '#6e6a66'], czerwone: ['#ff8a4c', '#ee4c28'], kolPiers: ['#ffc494', '#f49460'], kolOgon: ['#8fa0a2', '#c07a66', '#dc6a48'], polysk: 'rgba(255,255,255,.35)' },
  ukleja: { barwy: ton3('#4a7e70', '#e2edf0', '#fdfefe'), oko: [.925, .465, .0335], teczowka: '#eef4f4', luskaR: .7, pasSrebrny: undefined, kolGrzb: ['#c6d4d2', '#a0b2b2'], czerwone: ['#e8eeec', '#c0ceD0'.toLowerCase()], kolPiers: ['#f2f4ee', '#d0dada'], kolOgon: ['#c0d2cc', '#98acac'], polysk: 'rgba(255,255,255,.5)' },
  okon: { barwy: [[0, '#34501a'], [.16, '#58782a'], [.34, '#98a63e'], [.5, '#d2c45e'], [.64, '#ebdd98'], [.8, '#f7efcc'], [1, '#fdf9ec']], kolPas: '24,32,12', grub: 1.12, oko: [.893, .42, .032], teczowka: '#ffb02a', luskaR: .8, polysk: 'rgba(255,250,200,.18)', kolGrzb: ['#8a9646', '#b4b468'], czerwone: ['#ff8c3c', '#f04a22'], kolPiers: ['#ffd078', '#f4ac4c'], kolOgon: ['#a8a048', '#e08c3a', '#f0622c'], liniaG: .12 },
  szczupak: { barwy: [[0, '#2f4a1e'], [.14, '#466826'], [.32, '#6c8c34'], [.48, '#9aa84c'], [.6, '#cfca80'], [.72, '#efe8c0'], [1, '#fcf9ee']], obrys: 'szcz', glowa: .725, oko: [.862, .31, .0205], teczowka: '#ffc82e', luskaR: .45, polysk: 'rgba(255,255,220,.12)', cetkiPl: 9, paszcza: { uZ: .848, uK: .872, v: .59, kat: -.55, zeby: true, ciemny: 'vec3(.2, .05, .07)' },
    kolGrzb: ['#93903e', '#c08a3c'], czerwone: ['#eab050', '#d88a38'], kolPiers: ['#f6c060', '#e09a40'], kolOgon: ['#8f9240', '#b48c3c', '#c4783a'],
    G: [[.29, 0], [.262, .045], [.225, .088], [.185, .112], [.15, .108], [.128, .075], [.12, .035], [.13, 0]], O: [[.262, 0], [.238, .04], [.205, .076], [.168, .096], [.138, .09], [.12, .058], [.114, .025], [.125, 0]], B: [[.475, 0], [.452, .032], [.415, .056], [.382, .054], [.378, .03], [.4, .01], [.43, 0]],
    P: { L: .1, kat: .5, sz: 1.3, q: -.72 }, T: [[-.0067, .03], [-.055, .062], [-.115, .104], [-.17, .132], [-.198, .128], [-.182, .08], [-.145, .032], [-.128, 0], [-.145, -.032], [-.182, -.08], [-.198, -.128], [-.17, -.132], [-.115, -.104], [-.055, -.062], [-.0067, -.03]] },
  mietus: { v2: true, wachlarz: true, barwy: [[0, '#3f3419'], [.16, '#53441d'], [.36, '#7c6228'], [.56, '#a08036'], [.7, '#c0a255'], [.84, '#e2d09c'], [1, '#f0e6c8']], glowaTon: '#8a6a2c', oko: [.912, .27, .0165], teczowka: '#e8cc7a', liniaQ: .16, liniaG: .12, polysk: 'rgba(255,240,200,.16)', ogonZlacz: .03, cetkiPl: 34,
    kolGrzb: ['#7a5e2a', '#4e3c1c'], czerwone: ['#b08c48', '#6e5526'], kolPiers: ['#b08a42', '#6e5426'], kolOgon: ['#6e5626', '#5a4620', '#46361a'],
    G1: [[.655, 0], [.645, .024], [.628, .037], [.606, .039], [.588, .03], [.58, .014], [.583, 0]],
    G: [[.565, 0], [.552, .022], [.53, .034], [.48, .04], [.42, .043], [.34, .045], [.26, .046], [.18, .046], [.11, .045], [.05, .043], [.018, .037], [.004, .022], [.012, 0]],
    O: [[.5, 0], [.485, .02], [.46, .031], [.4, .036], [.32, .038], [.24, .039], [.16, .039], [.09, .038], [.04, .035], [.016, .028], [.006, .014], [.014, 0]],
    B: [[.845, 0], [.828, .02], [.79, .045], [.752, .064], [.742, .06], [.765, .036], [.8, .012], [.822, 0]], P: { L: .115, kat: .38, sz: 1.35, q: -.35 },
    T: [[-.0067, .024], [-.03, .037], [-.06, .046], [-.092, .046], [-.12, .036], [-.138, .018], [-.143, 0], [-.138, -.018], [-.12, -.036], [-.092, -.046], [-.06, -.046], [-.03, -.037], [-.0067, -.024]] },
  wegorz: { v2: true, wachlarz: true, barwy: [[0, '#33381a'], [.2, '#4a4e22'], [.42, '#74752f'], [.6, '#9a9640'], [.74, '#c8b868'], [.88, '#ecdfa4'], [1, '#f4ebc4']], glowaTon: '#6c6c2e', oko: [.963, .36, .0052], teczowka: '#f0d068', liniaQ: .16, liniaG: .08, polysk: 'rgba(255,250,215,.2)', ogonZlacz: false,
    kolGrzb: ['#6e6c30', '#4a4a22'], czerwone: ['#a49a4c', '#6e6a30'], kolPiers: ['#8c8640', '#5a5828'], kolOgon: ['#6e6c30', '#5a5828', '#4a4a22'],
    wstega: { uG: .68, uO: .57, h: .0105, kon: .034 }, P: { L: .05, kat: .3, sz: 1.3, q: -.12 } },
  sandacz: { v2: true, wachlarz: true, barwy: [[0, '#3f5a4a'], [.16, '#5f7c66'], [.36, '#a8b8a0'], [.52, '#dde2d0'], [.7, '#f4f4ea'], [1, '#fdfdf8']], kolPas: '38,56,44', oko: [.9, .318, .0265], teczowka: '#f2f0d8', luskiN: 88, luskiT: 30, luskaR: .55, liniaQ: .2, liniaG: .12, pysk: 'koncowy', pyskDl: .1, polysk: 'rgba(255,255,255,.25)', nasadaOg: undefined, kolGrzb: ['#a8b6a4', '#d2dac8'], pletwy: ['#c4cdbc', '#a8b4a0'], kolOgon: ['#a8b6a2', '#c8d0bc', '#b4c0aa'], czerwone: ['#fff0cc', '#ecdcae'], kolPiers: ['#ffeec4', '#eed8a4'] },
};
// karaś srebrzysty („japończyk”): bryła karasia pospolitego obniżona do ok. 0,39 długości ciała, stalowe boki, duże łuski i ciemne płetwy (wg zdjęć z iNaturalist; Wikipedia PL/EN)
{ const k = GATUNKI_KARP.karas, q = .9, Z = Object.fromEntries(Object.entries(k.pletwyZ).map(([t, P]) => [t, t === 'T' || !Array.isArray(P) ? P : P.map(([u, y]) => [u, y * q])]));
  Z.G = [[.64, .185], [.632, .235], [.62, .283], [.603, .318], [.582, .334], [.555, .328], [.52, .312], [.48, .298], [.44, .287], [.4, .278], [.36, .27], [.32, .263], [.285, .258], [.262, .25], [.25, .235], [.248, .21], [.25, .17], [.35, .18], [.45, .19], [.55, .19]];   // długa, brzeg lekko wklęsły
  GATUNKI_KARP.srebrzysty = { ...k, glowaTon: '#8d9593', pletwyZ: Z, obrys: k.obrys.map(A => A.map(v => v * q)), luskiN: 29, luskiT: 13, grzbiet: '#39434a', bok: '#a9b1b2', brzuch: '#e8ebe8', polysk: 'rgba(240,248,250,.3)' };
  RYBY_V3.srebrzysty = { barwy: ton3('#46545e', '#b3bcbd', '#eef1ee'), oko: [.918, .41, .0305], teczowka: '#f0e6bc', luskaR: 1.45, kolGrzb: ['#66727a', '#434c54'], czerwone: ['#7a8288', '#4e565e'], kolPiers: ['#a09a92', '#6e6e6e'], kolOgon: ['#6a757d', '#40484f'] }; }
// czebaczek amurski (RN34): mała, walcowata karpiowata; bryła klenia, ok. 36 dużych łusek z ciemnym brzegiem, srebrne boki, blade płetwy (wg FishBase i Wikipedii)
{ const k = GATUNKI_KARP.klen; GATUNKI_KARP.czebaczek = { ...k, nozdrza: undefined, luskiN: 36, luskiT: 11, grzbiet: '#5d6350', bok: '#b9c0b6', brzuch: '#eef0ea', glowaTon: '#98a092' };
  RYBY_V3.czebaczek = { barwy: ton3('#6a705a', '#c4cbc0', '#f4f5ee'), oko: [.915, .4, .029], teczowka: '#f2eed0', luskaR: 1.6, kolGrzb: ['#a9ab94', '#85886f'], czerwone: ['#d8d2b0', '#b9b38f'], kolPiers: ['#d8d2b0', '#b9b38f'], kolOgon: ['#a9ab94', '#85886f'] }; }
// samiec lina (RN37): większe, łyżkowate płetwy brzuszne sięgające poza odbyt i gruby, spłaszczony pierwszy promień (Fernández i in. 2021; Wikipedia EN „Tench”); zwykły 'lin' = samica
{ const k = GATUNKI_KARP.lin; GATUNKI_KARP.linM = { ...k, grubyP: ['#3a3f1c', '#a9a052'], pletwyZ: { ...k.pletwyZ, B: [[.4517, -.1717], [.432, -.207], [.402, -.24], [.364, -.27], [.322, -.291], [.28, -.304], [.24, -.307], [.205, -.299], [.184, -.281], [.18, -.26], [.194, -.238], [.22, -.217], [.25, -.198], [.285, -.178], [.3217, -.155]] } };
  RYBY_V3.linM = { ...RYBY_V3.lin }; }
// samiec płoci w tarle (RN37): jasna, twarda wysypka tarłowa na głowie i bokach (Kortet i in. 2004)
GATUNKI_KARP.plocM = { ...GATUNKI_KARP.ploc, wysypka: true }; RYBY_V3.plocM = { ...RYBY_V3.ploc };
// ciernik (RN11): wrzecionowaty, bardzo cienki trzon, prosty wachlarz ogona, miękka grzbietowa i odbytowa przesunięte ku tyłowi, trzy wolne kolce na grzbiecie dokłada CIERNIK w nauka_film.js (wg FishBase i Wikipedii)
{ const k = GATUNKI_KARP.ploc, g = [.021, .022, .025, .033, .046, .062, .078, .092, .102, .109, .113, .115, .115, .113, .108, .101, .092, .081, .069, .057, .043, .03, .012], d = [.021, .022, .025, .034, .048, .066, .084, .099, .11, .118, .122, .124, .123, .12, .114, .105, .094, .081, .068, .055, .042, .03, .012].map(v => -v);
  const Y = (A, u) => { const q = u * 22, i = Math.min(21, Math.floor(q)); return A[i] + (A[i + 1] - A[i]) * (q - i); };
  GATUNKI_KARP.ciernik = { ...k, obrys: [g, d], luskiN: 70, luskiT: 26, luskaA: .1, grzbiet: '#4c5a3c', bok: '#b9c2ac', brzuch: '#f0f0e4', glowaTon: '#a8ae90',
    pletwyZ: { ...k.pletwyZ, G: [[.42, .0], [.4, .05], [.37, .078], [.33, .078], [.28, .066], [.22, .05], [.16, .036], [.13, .022], [.125, .0]].map(([u, y]) => [u, Y(g, u) - .006 + y]), O: [[.36, .0], [.34, .045], [.31, .066], [.27, .062], [.21, .046], [.155, .032], [.13, .018], [.125, .0]].map(([u, y]) => [u, Y(d, u) + .006 - y]),
      B: [[.56, Y(d, .56) + .006], [.545, Y(d, .55) - .02], [.5, Y(d, .5) - .062], [.49, Y(d, .49) - .06], [.515, Y(d, .515) - .015], [.52, Y(d, .52) + .006]],
      T: [[-.0067, .02], [-.05, .042], [-.1, .068], [-.145, .086], [-.162, .08], [-.168, .04], [-.17, 0], [-.168, -.04], [-.162, -.08], [-.145, -.086], [-.1, -.068], [-.05, -.042], [-.0067, -.02]] } };
  RYBY_V3.ciernik = { barwy: ton3('#5a6a44', '#c6cfb6', '#fbfaee'), oko: [.915, .4, .036], teczowka: '#dfe6c8', luskaR: .2, kolGrzb: ['#c4c6a4', '#a2a584'], czerwone: ['#d8d8b8', '#b4b694'], kolPiers: ['#e0dcb8', '#c0ba94'], kolOgon: ['#c8caa8', '#a4a884'] }; }
// piskorz (RN12): walcowaty, prawie równej wysokości, krótka grzbietowa nad brzusznymi (za środkiem ciała), okrągły ogon, ciemne pasy wzdłuż boku; wąsiki dokłada PISKORZ w nauka_film.js (wg FishBase i Wikipedii)
{ const k = GATUNKI_KARP.wegorz, g = [.034, .038, .041, .044, .047, .05, .053, .055, .057, .059, .06, .061, .061, .061, .06, .059, .057, .055, .051, .046, .038, .027, .009], d = [.034, .038, .041, .044, .048, .052, .056, .059, .062, .064, .066, .067, .067, .066, .064, .062, .06, .057, .053, .047, .039, .028, .011].map(v => -v);
  const Y = (A, u) => { const q = u * 22, i = Math.min(21, Math.floor(q)); return A[i] + (A[i + 1] - A[i]) * (q - i); };
  GATUNKI_KARP.piskorz = { ...k, dlWys: 7.6, szer: .8, glowa: .85, tusz: .0028, obrys: [g, d], grzbiet: '#5a4322', bok: '#b98a3e', brzuch: '#f0c878', oko: [.93, .34, .008], brzuszne: [.45, .05, .02], pletwyZ: {
    G: [[.5, .0], [.49, .03], [.47, .058], [.445, .062], [.42, .05], [.4, .028], [.39, .0]].map(([u, y]) => [u, Y(g, u) - .006 + y]), O: [[.28, .0], [.27, .03], [.25, .052], [.228, .053], [.208, .04], [.195, .02], [.188, .0]].map(([u, y]) => [u, Y(d, u) + .006 - y]),
    B: [[.46, Y(d, .46) + .006], [.45, Y(d, .45) - .02], [.42, Y(d, .42) - .045], [.4, Y(d, .4) - .045], [.41, Y(d, .41) - .015], [.425, Y(d, .425) + .006]],
    T: [[-.0067, .034], [-.03, .044], [-.07, .052], [-.105, .048], [-.13, .033], [-.142, .012], [-.143, 0], [-.142, -.012], [-.13, -.033], [-.105, -.048], [-.07, -.052], [-.03, -.044], [-.0067, -.034]] } };
  RYBY_V2.piskorz = { ...RYBY_V2.wegorz, wstega: undefined, barwy: [[0, '#5a4322'], [.2, '#7a5a2c'], [.38, '#c89a48'], [.6, '#e0b45c'], [.8, '#f2cc80'], [1, '#f8dc9c']], glowaTon: '#a87c3a', oko: [.93, .34, .0105], kolGrzb: ['#c09048', '#94682e'], czerwone: ['#d8a858', '#a87c3a'], kolPiers: ['#d0a050', '#9a7034'], kolOgon: ['#c09048', '#a87c3a', '#8a6230'], P: { L: .07, kat: .3, sz: 1.3, q: -.12 } }; }
// pstrąg tęczowy (RN22): bryła i płetwy pstrąga (ta sama rodzina, obrys ręczny), barwy i plamki ze zdjęć assets/ryby/pstrt_*.png
GATUNKI_KARP.teczowy = { ...GATUNKI_KARP.pstrag, wzor: 'teczowy', cetkiG: 0, cetkiPl: 46, cetkiOg: 95, kolCetki: 'rgba(34,32,30,.75)', luskaA: .3, grzbiet: '#4e5a48', bok: '#b9bfae', brzuch: '#eceade', polysk: 'rgba(240,246,250,.28)', teczowka: '#e2d08c',
  kolGrzb: ['#747a62', '#97987e'], kolTluszcz: '#6c7258', pletwy: ['#8a8570', '#a59c86'], czerwone: ['#b08d7c', '#c7a694'], kolPiers: ['#b99c80', '#98806a'], kolOgon: ['#a3a994', '#94977f', '#6c725c'] };
// pstrąg źródlany (RN22): bryła i płetwy pstrąga, barwy ze zdjęć assets/ryby/pstrz_*.png
GATUNKI_KARP.zrodlany = { ...GATUNKI_KARP.pstrag, wzor: 'zrodlany', cetkiG: 0, cetkiPl: 0, bialyBrzeg: true, luskaA: .2, grzbiet: '#3a4426', bok: '#6f7d44', brzuch: '#e6cfa4', polysk: 'rgba(240,246,220,.14)', teczowka: '#d8b04a',
  kolGrzb: ['#8a8440', '#a89c50'], kolTluszcz: '#6c6c34', pletwy: ['#8a8440', '#a89c50'], czerwone: ['#d8622e', '#e8783c'], kolPiers: ['#de8a4a', '#c46a34'], kolOgon: ['#7c8048', '#a08048', '#5c5a30'] };
for (const [gat, d] of Object.entries(RYBY_V3)) {
  const c = GATUNKI_KARP[gat] = { ...GATUNKI_KARP[gat], ...V3, ...d }, Z = c.pletwyZ = { ...c.pletwyZ }, z = RYBY_V2[gat] || {};
  if (gat === 'szczupak') { const S = i => { const u = OBRYS_UZ[i], P = SZCZ_PRZEKROJE; let k = 1; while (k < P.length - 1 && u > P[k][0]) k++; const t = (u - P[k - 1][0]) / (P[k][0] - P[k - 1][0]), q = j => P[k - 1][j] + (P[k][j] - P[k - 1][j]) * t; return [q(3) + q(1), q(3) - q(1)]; };   // smukły, rysunkowy szczupak z „kaczym” pyskiem: połowa dawnego kształtu, połowa ze zdjęć
    c.obrys = [0, 1].map(j => z.obrys[j].map((x, i) => i >= 21 ? S(i)[j] * (i === 22 ? 1.35 : 1.15) : .4 * x + .6 * S(i)[j])); }
  c.barwy = c.barwy.map(([v, k]) => [v, mieszKol(k, '#3a3426', v < .3 ? .06 : v < .85 ? .17 : .06)]);   // środek między płaskim rysunkiem a zdjęciem: trochę głębsze boki
  if (c.grub) c.obrys = c.obrys.map(A => A.map((x, i) => x * (i < 4 || i > 19 ? 1 + (c.grub - 1) * .4 : c.grub)));
  if (c.grub || d.G || d.wstega) { for (const t of ['G1', 'G', 'O']) { const P = d[t] || z[t]; if (P) Z[t] = nadCialem(c, t[0], P); } const B = d.B || z.B; if (B) Z.B = nadCialem(c, 'O', B); Z.P = piersiowaV2(c, { u: c.glowa - .008, ...(d.P || z.P) }); }
  if (d.T) Z.T = krzywaCR(d.T); for (const t of ['G', 'O', 'B', 'T', 'P']) delete c[t];
}
const KSZTALT_OGONA = {   // punkty brzegu płetwy ogonowej na płótnie 220 × 300 (nasada przy x = 214)
  widlasty: [[214, 120], [150, 80], [40, 8], [16, 18], [70, 110], [110, 150], [70, 190], [16, 282], [40, 292], [150, 220], [214, 180]],
  wciety: [[214, 120], [150, 74], [44, 20], [16, 34], [52, 120], [70, 150], [52, 180], [16, 266], [44, 280], [150, 226], [214, 180]],
  sciety: [[214, 122], [140, 70], [36, 36], [16, 62], [26, 120], [30, 150], [26, 180], [16, 238], [36, 264], [140, 230], [214, 178]],
  gleboki: [[214, 122], [160, 84], [30, 6], [6, 6], [60, 100], [132, 150], [60, 200], [6, 294], [30, 294], [160, 216], [214, 178]],
  leszcz: [[214, 124], [160, 86], [44, 22], [22, 22], [70, 104], [128, 150], [64, 196], [2, 296], [26, 298], [160, 218], [214, 176]],
  karp: [[214, 122], [150, 74], [58, 20], [24, 26], [34, 64], [96, 140], [104, 150], [96, 160], [34, 236], [24, 274], [58, 280], [150, 226], [214, 178]],
  pstrag: [[214, 124], [150, 66], [30, 18], [14, 30], [22, 120], [28, 150], [22, 180], [14, 270], [30, 282], [150, 234], [214, 176]],
  sum: [[214, 122], [150, 100], [70, 92], [20, 112], [8, 150], [20, 190], [70, 212], [150, 204], [214, 178]],   // mała, zaokrąglona, szeroka u nasady (bez „lizaka”)
  okragly: [[214, 120], [160, 84], [70, 70], [22, 104], [10, 150], [22, 196], [70, 230], [160, 216], [214, 180]],
};
function stworzKarpiowata3D(gat, { wys = .5 } = {}) {
  const c = GATUNKI_KARP[gat], przekroj = profilRyby(c.P || przekrojeKarp(c, c.szer ?? (gat === 'ukleja' ? .36 : .4)));
  if (c.obrys && !c.H) c.H = 740 * Math.max(...c.obrys[0].map((g, i) => g - c.obrys[1][i]));
  const Lb = wys * (c.dlWys ?? 740 / 420), x0 = -Lb * .5, kb = 100 + (licznikPostaci++ % 40) * 12;
  const grupa = new THREE.Group(), NU = 96, NT = 48, poz = [], uv = [], idx = [];
  for (let i = 0; i <= NU; i++) { const u = i / NU, [h, w, yc, n] = przekroj(u);
    for (let j = 0; j <= NT; j++) { const th = j / NT * Math.PI * 2, cs = Math.cos(th), sn = Math.sin(th), e = 2 / n;
      poz.push(x0 + u * Lb, (yc + h * Math.sign(cs) * Math.pow(Math.abs(cs), e)) * Lb, w * Math.sign(sn) * Math.pow(Math.abs(sn), e) * Lb);
      uv.push(u, 1 - (th <= Math.PI ? th / Math.PI : 2 - th / Math.PI)); } }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j, b = a + NT + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  for (const [i, kier] of [[0, -1], [NU, 1]]) { const u = i / NU, [, , yc] = przekroj(u), cc = poz.length / 3; poz.push(x0 + u * Lb + kier * .004 * Lb, yc * Lb, 0); uv.push(u, .5);
    for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j; if (kier > 0) idx.push(a, a + 1, cc); else idx.push(a + 1, a, cc); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const cialo = new THREE.Mesh(geo, matPostaci(c.rys ? teksturaRysunkowa(c, przekroj, gat) : c.wzor === 'sandacz' ? teksturaSandacza(c, przekroj) : c.barwy ? teksturaRybyV2(c, przekroj, gat) : teksturaKarp(c, gat))); cialo.layers.set(POSTACIE); grupa.add(cialo);
  const b0 = geo.attributes.position.array.slice();
  const om = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, toneMapped: false }), grO = Lb * (c.tusz ?? .008);
  const xT0 = x0, xT1 = x0 + .03 * Lb;
  om.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed += normalize(normal) * ${grO.toFixed(5)} * smoothstep(${xT0.toFixed(5)}, ${xT1.toFixed(5)}, position.x);`); };
  om.customProgramCacheKey = () => 'otoczkaKarp' + grO.toFixed(5) + xT0.toFixed(5);
  const otoczka = new THREE.Mesh(geo, om); otoczka.layers.set(POSTACIE); otoczka.userData.otoczka = true; cialo.add(otoczka);
  const naPow = (u, th, wysun = 0) => { const [h, w, yc, n] = przekroj(u), cs = Math.cos(th), sn = Math.sin(th), e = 2 / n;
    return new THREE.Vector3(x0 + u * Lb, (yc + (h + wysun) * Math.sign(cs) * Math.pow(Math.abs(cs), e)) * Lb, (w + wysun) * Math.sign(sn) * Math.pow(Math.abs(sn), e) * Lb); };
  // oczy: tęczówka gatunku (płoć czerwona, ukleja srebrna, lin czerwona, wzdręga złota z czerwoną plamką…)
  const [uO, thOf, rOf] = c.oko || [.905, gat === 'ukleja' ? .4 : .37, .034], thO = thOf * Math.PI, rO = rOf * Lb, oczy = [];
  const nozdrza = [], przyGlowie = [];
  if (c.nozdrza) for (const strona of [1, -1]) {   // jamka nosowa: ciemniejsze pole z dwoma otworkami (przedni i tylny) między okiem a czubkiem pyska
    const [un, tn] = c.nozdrza, w = (du, dt = 0) => naPow(un + du, strona > 0 ? (tn + dt) * Math.PI : 2 * Math.PI - (tn + dt) * Math.PI, .0015), M = w(0), norm = new THREE.Vector3().crossVectors(w(.004).sub(w(-.004)), w(0, .02).sub(w(0, -.02))).normalize(); if (norm.z * strona < 0) norm.negate();
    const plama = (P, rx, ry, kol, wys) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), matPostaci(null, { emissive: kol, side: THREE.DoubleSide })); m.material.side = THREE.DoubleSide; m.material.color.set(kol); m.material.userData.jasnosc = wys > .0015 ? .05 : .3; m.position.copy(P).addScaledVector(norm, wys * Lb); m.lookAt(m.position.clone().add(norm)); m.scale.set(rx * Lb, ry * Lb, 1); m.layers.set(POSTACIE); m.userData.z0 = m.position.z; przyGlowie.push(m); grupa.add(m); };
    plama(M, .0135, .0075, c.kolNozdrza ?? '#33463c', .0012); plama(w(.0055), .0042, .0042, '#120c10', .002); plama(w(-.0055), .0042, .0042, '#120c10', .002); nozdrza.push(M.toArray()); }
  for (const strona of [1, -1]) { const o = new THREE.Group(); o.position.copy(naPow(uO, strona > 0 ? thO : 2 * Math.PI - thO, -(c.okoWgl ?? .01) * rOf / .034));
    const cvI = document.createElement('canvas'); cvI.width = cvI.height = 128; const gi = cvI.getContext('2d'); gi.fillStyle = lg(gi, 0, 0, 0, 128, [[0, '#ffffff'], [.35, c.teczowka], [1, c.teczowka]]); gi.fillRect(0, 0, 128, 128);
    if (c.wzor === 'sandacz' && !c.rys) { gi.fillStyle = lg(gi, 0, 24, 0, 100, [[0, '#6d6442'], [.3, '#a89d6c'], [.6, '#d6d0ae'], [1, '#b7b08c']]); gi.fillRect(0, 0, 128, 128); }
    if (c.rys) { gi.fillStyle = lg(gi, 0, 20, 0, 108, [[0, mieszKol(c.teczowka, '#7a4a20', .3)], [.45, c.teczowka], [1, mieszKol(c.teczowka, '#ffffff', .45)]]); gi.fillRect(0, 0, 128, 128); } else if (c.v2) { gi.fillStyle = lg(gi, 0, 24, 0, 104, [[0, mieszKol(c.teczowka, '#2a2018', .55)], [.3, mieszKol(c.teczowka, '#2a2018', .12)], [.6, mieszKol(c.teczowka, '#fff6da', .3)], [1, c.teczowka]]); gi.fillRect(0, 0, 128, 128); }
    if (c.plamkaOka) { gi.fillStyle = '#d0281e'; gi.fillRect(0, 0, 128, 16); }
    const ti = new THREE.CanvasTexture(cvI); ti.colorSpace = THREE.SRGBColorSpace; o.add(new THREE.Mesh(new THREE.SphereGeometry(rO, 20, 14), matPostaci(ti)));
    const obw = new THREE.Mesh(new THREE.TorusGeometry(rO * .98, rO * .13, 8, 28), matPostaci(null, { emissive: '#241726' })); obw.material.color.set('#241726'); obw.material.userData.jasnosc = .15; o.add(obw);
    const zr = new THREE.Mesh(new THREE.SphereGeometry(rO * (c.zrenica ?? .5), 14, 10), matPostaci(null, { emissive: '#0d0910' })); zr.material.color.set('#0d0910'); zr.material.userData.jasnosc = .06; zr.position.z = rO * .62; o.add(zr);
    const bl = new THREE.Mesh(new THREE.SphereGeometry(rO * (c.rys ? .2 : .15), 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' })); bl.position.set(-rO * .2 * strona, rO * .25, rO * 1.0); o.add(bl);
    if (c.okoPl) {   // oko płaskie, ułożone wzdłuż powierzchni głowy (źrenica w środku tęczówki), nie kula wystająca z boku
      const w = (du, dt) => naPow(uO + du, (strona > 0 ? 1 : -1) * (thO + dt)), N = new THREE.Vector3().crossVectors(w(.01, 0).sub(w(-.01, 0)), w(0, .08).sub(w(0, -.08))).normalize(); if (N.z * strona < 0) N.negate();
      o.scale.z = c.okoPl; o.lookAt(o.position.clone().add(N)); } else o.lookAt(o.position.clone().add(new THREE.Vector3(.15, .05, strona))); o.traverse(m => m.layers.set(POSTACIE)); grupa.add(o); o.userData.z0 = o.position.z; przyGlowie.push(o); oczy.push({ zr, z0: zr.position.clone(), strona }); }
  // wąsiki (karp, lin, brzana, sum): rurka od pyska łukiem w dół i do tyłu, z czarnym obrysem; [u, th/π, długość, promień (× Lb), kąt startu w dół, zgięcie]
  const wasy = [], teksWasy = (() => { const k = new THREE.Color(c.kolWasy || c.bok).getHex(THREE.SRGBColorSpace), q = new THREE.DataTexture(new Uint8Array([k >> 16, (k >> 8) & 255, k & 255, 255]), 1, 1); q.colorSpace = THREE.SRGBColorSpace; q.needsUpdate = true; return q; })();   // jednolita tekstura: bez mapy silnik pod wodą nadpisuje kolor jasnym odcieniem wody (białe wąsy)
  const rurkaZw = (krz, r) => { const N = 24, tg = new THREE.TubeGeometry(krz, N, r, 8, false), a = tg.attributes.position.array;   // rurka zwężająca się ku końcowi
    for (let i = 0; i <= N; i++) { const c0 = krz.getPointAt(i / N), k = 1 - .7 * i / N; for (let j = 0; j <= 8; j++) { const q = (i * 9 + j) * 3; for (let d = 0; d < 3; d++) a[q + d] = c0.getComponent(d) + (a[q + d] - c0.getComponent(d)) * k; } }
    tg.computeVertexNormals(); return tg; };
  for (const [u, thf, dl, r, kat, zg, zOut = .28] of c.wasy || []) for (const strona of [1, -1]) {
    const p0 = naPow(u, strona > 0 ? thf * Math.PI : 2 * Math.PI - thf * Math.PI, -.002), pts = [p0.clone()], ds = dl * Lb / 9; let p = p0.clone();
    for (let s = 1; s <= 9; s++) { const a = kat + zg * Math.pow(s / 9, .8); p = p.clone().add(new THREE.Vector3(Math.cos(a) * ds, -Math.sin(a) * ds, strona * ds * zOut * (1 - s / 12))); pts.push(p); }
    const krz = new THREE.CatmullRomCurve3(pts.map(q => q.clone().sub(p0))), piw = new THREE.Group(); piw.position.copy(p0);
    const m = new THREE.Mesh(rurkaZw(krz, r * Lb), matPostaci(teksWasy)); m.layers.set(POSTACIE); piw.add(m);
    const mo = matPostaci(null, { emissive: INK }); mo.color.set(INK); mo.side = THREE.BackSide; mo.userData.jasnosc = .06;   /* nie MeshBasicMaterial: pod wodą wychodził biały */
    const ob = new THREE.Mesh(rurkaZw(krz, r * Lb + grO * .3), mo); ob.layers.set(POSTACIE); piw.add(ob);
    grupa.add(piw); wasy.push(piw); }
  // płetwy
  const S = Lb / 1000, gora = u => (przekroj(u)[0] + przekroj(u)[2]) * Lb, dol = u => (przekroj(u)[2] - przekroj(u)[0]) * Lb;
  const nasada = (m, u0, u1, yBaz, wysPl, dlBaz, znak) => { const k = Math.atan2((znak > 0 ? gora(u1) - gora(u0) : dol(u1) - dol(u0)), (u1 - u0) * Lb);
    m.geometry.translate(0, (yBaz - wysPl / 2) * S, 0); m.rotation.z = k; m.position.set(x0 + (u0 + u1) / 2 * Lb, znak > 0 ? (gora(u0) + gora(u1)) / 2 - .006 * Lb : (dol(u0) + dol(u1)) / 2 + .006 * Lb, 0);
    m.scale.x = (u1 - u0) * Lb / (dlBaz * S); grupa.add(m);
    m.updateMatrix(); m.geometry.applyMatrix4(m.matrix); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1);   // zapieczone: fala ciała wygina płetwę razem z bokiem
    m.userData.b0 = m.geometry.attributes.position.array.slice(); return m; };
  // płetwa nieparzysta: brzeg wklęsły (karpiowate), wypukły (lin, karaś, kleń – odbytowa) albo niski, równy (sum – odbytowa)
  const nieparzysta = (wPl, hPl, znak, kolory, ksz = 'wklesly') => { const n = 12, cz = []; for (let i = 0; i < n; i++) { const t = i / (n - 1);
      const f = ksz === 'wypukly' ? .3 + .7 * Math.pow(Math.sin(Math.PI / 2 * Math.min(1, t * 1.3)), .6) : ksz === 'niski' ? .55 + .45 * Math.pow(Math.sin(Math.PI / 2 * Math.min(1, t * 4)), .5) : .28 + .72 * Math.pow(t, 1.4);
      const L = f * (hPl - 16), x = 14 + t * (wPl - 40) - L * .35; cz.push([x, znak > 0 ? hPl - 8 - L : 8 + L]); }
    const yb = znak > 0 ? hPl - 8 : 8, baza = [[14, yb], [wPl - 12, yb]];
    const sciezka = g => { g.beginPath(); g.moveTo(...baza[0]); if (ksz === 'wklesly') for (const k of cz) g.lineTo(...k); else { g.lineTo(...cz[0]); for (let i = 1; i < cz.length - 1; i++) g.quadraticCurveTo(...cz[i], (cz[i][0] + cz[i + 1][0]) / 2, (cz[i][1] + cz[i + 1][1]) / 2); g.lineTo(...cz[cz.length - 1]); }
      g.lineTo(...baza[1]); g.closePath(); };
    return [platPletwy(wPl, hPl, g => { sciezka(g); wypelnij(g, lg(g, 0, 0, 0, hPl, znak > 0 ? [[0, kolory[1]], [1, kolory[0]]] : [[0, kolory[0]], [1, kolory[1]]])); g.save(); sciezka(g); g.clip();
      cz.forEach((k, i) => { const t = i / (cz.length - 1); g.beginPath(); g.moveTo(baza[0][0] + (baza[1][0] - baza[0][0]) * t, yb); g.lineTo(...k); obrys(g, 2.2, 'rgba(36,23,38,.42)'); }); g.restore();
      sciezka(g); obrys(g, 5.5); }, S), yb]; };
  // płetwa zmierzona ze zdjęć (c.pletwyZ, narzedzia/obrys_ryby.py): wolny brzeg [u, v] od przedniej do tylnej nasady (ogon: od górnej do dolnej),
  // nasada domknięta w głąb ciała (płat w osi ryby, ciało go zasłania); tusz tylko na wolnym brzegu, promienie od nasady do brzegu
  const zlaczOgon = P => {   // ogon wyrasta z trzonu łukiem (jak u prawdziwej ryby): Bézier od krawędzi trzonu (uz przed nasadą) przez dawny róg do 3. punktu brzegu
    if (c.ogonZlacz === false || P.length < 8) return P; const uz = c.ogonZlacz ?? .045, kr = (u, z) => { const [h, , yc] = przekroj(u); return yc + z * h * .99; };
    const luk = (S0, K, E) => { const o = []; for (let i = 0; i <= 7; i++) { const t = i / 7, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t; o.push([a * S0[0] + b * K[0] + d * E[0], a * S0[1] + b * K[1] + d * E[1]]); } return o; };
    const n = P.length, gora = luk([uz, kr(uz, 1)], P[0], P[3]), dol = luk([uz, kr(uz, -1)], P[n - 1], P[n - 4]).reverse();
    return [...gora, ...P.slice(4, n - 4), ...dol]; };
  const pletwaZ = (P, kolory, typ) => { if (typ === 'T') P = zlaczOgon(P); const wn = typ === 'T' ? [.035, 0] : typ === 'P' ? [.004, 0] : [0, typ === 'G' ? -.03 : typ === 'B' ? .006 : .03];
    const A = P[0], B = P[P.length - 1], zw = typ === 'T' ? .75 : 1, pel = [...P, [B[0] + wn[0], B[1] * zw + wn[1]], [A[0] + wn[0], A[1] * zw + wn[1]]];   // ogon: zakładka w trzonie zwężona, nie wystaje ponad trzon
    const us = pel.map(q => q[0]), vs = pel.map(q => q[1]), u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs), pad = 8;
    const w = (u1 - u0) * 1000 + 2 * pad, h = (v1 - v0) * 1000 + 2 * pad, X = q => [(q[0] - u0) * 1000 + pad, (v1 - q[1]) * 1000 + pad];
    const brzeg = P.map(X), cale = pel.map(X), nas = [X(A), X(B)];
    const sciezka = g => { g.beginPath(); g.moveTo(...cale[0]); for (let i = 1; i < brzeg.length - 1; i++) g.quadraticCurveTo(...brzeg[i], (brzeg[i][0] + brzeg[i + 1][0]) / 2, (brzeg[i][1] + brzeg[i + 1][1]) / 2);
      for (let i = brzeg.length - 1; i < cale.length; i++) g.lineTo(...cale[i]); g.closePath(); };
    const m = platPletwy(w, h, g => { sciezka(g);
      const [bx, by] = [(nas[0][0] + nas[1][0]) / 2, (nas[0][1] + nas[1][1]) / 2], [fx, fy] = brzeg[brzeg.length >> 1];
      wypelnij(g, lg(g, bx, by, fx, fy, [[0, kolory[0]], [1, kolory[1]]])); g.save(); sciezka(g); g.clip();
      if (c.cetkiPl && 'GOT'.includes(typ)) { let z = 23; const los = () => (z = (z * 48271) % 2147483647) / 2147483647; for (let i = 0; i < c.cetkiPl * (typ === 'T' ? 1.7 : 1); i++) { g.fillStyle = c.kolCetki ?? 'rgba(44,34,18,.4)'; g.beginPath(); g.ellipse(los() * w, los() * h, 5 + los() * 7, 3 + los() * 4, .4 + los(), 0, 7); g.fill(); } }   // ciemne plamki na płetwach (szczupak)
      if (typ === 'G' && c.cetkiG) { let z = 7; const los = () => (z = (z * 48271) % 2147483647) / 2147483647; for (let i = 0; i < c.cetkiG; i++) { g.fillStyle = 'rgba(40,28,22,.8)'; g.beginPath(); g.ellipse(los() * w, los() * h, 4 + los() * 4, 3 + los() * 3, los() * 3, 0, 7); g.fill(); } }   // cętki na grzbietowej (pstrąg)
      if (typ === 'T') { const [cx0, cy0, cx1, cy1] = [nas[0][0], nas[0][1], nas[1][0], nas[1][1]], R = Math.hypot(cx1 - cx0, cy1 - cy0);   // nasada w kolorach trzonu
        if (c.v2 && c.wzor !== 'losos') { const st = [0, .06, .15, .3, .5, .7, .88, 1].map(q => [q, mieszKol(c.barwy ? kolorPrzy(c.barwy, Math.acos(1 - 2 * q) / Math.PI) : q < .25 ? mieszKol(c.grzbiet, c.bok, q * 4) : q > .8 ? mieszKol(c.bok, c.brzuch, (q - .8) * 5) : c.bok, kolory[0], .68)]), xK = X([0, 0])[0];   // tułów kończy się przy u = 0: do tego miejsca barwa trzonu, dalej płynnie barwa płetwy (bez szwu)
          for (let i = 0; i < 30; i++) { g.globalAlpha = i ? .16 : 1; g.fillStyle = lg(g, 0, cy0, 0, cy1, st); g.fillRect(xK - 4 - i * 3.2, 0, w, h); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-atop'; g.fillStyle = lg(g, xK - 97, 0, xK - 4, 0, [[0, kolory[0]], [1, kolory[0].length === 7 ? `rgba(${kolRGB(kolory[0]).join(',')},0)` : kolory[0]]]); g.fillRect(xK - 97, 0, 93, h); g.fillStyle = lg(g, xK - 97, 0, brzeg[brzeg.length >> 1][0] - 60, 0, [[0, kolory[0]], [.55, kolory[1]], [1, kolory[2] ?? kolory[1]]]); g.fillRect(0, 0, xK - 97, h); g.globalCompositeOperation = 'source-over'; } else
        for (let i = 0; i < 40; i++) { g.globalAlpha = .7 * Math.pow(1 - i / 40, 2.2); g.fillStyle = c.barwy ? lg(g, 0, cy0, 0, cy1, [0, .12, .3, .5, .7, .88, 1].map(q => [q, mieszKol(kolorPrzy(c.barwy, Math.acos(1 - 2 * q) / Math.PI), kolory[0], .55)])) : c.nasadaOg ? lg(g, 0, cy0, 0, cy1, c.nasadaOg) : c.v2 && c.wzor !== 'losos' ? lg(g, 0, cy0, 0, cy1, [[0, mieszKol(c.grzbiet, kolory[0], .6)], [.45, mieszKol(c.bok, kolory[0], .6)], [.85, mieszKol(c.bok, kolory[0], .5)], [1, mieszKol(c.brzuch, kolory[0], .6)]]) : lg(g, 0, cy0, 0, cy1, [[0, c.grzbiet], [.5, c.bok], [1, kolory[0]]]); g.fillRect(cx0 - i * R * .012, 0, 2 + R * .012, h); } g.globalAlpha = 1; }
      if (typ === 'T' && c.cetkiOg) { let z = 31; const los = () => (z = (z * 48271) % 2147483647) / 2147483647, Q = []; for (let i = 0; i < 1500 && Q.length < c.cetkiOg; i++) { const q = [los() * w, los() * h]; if (Q.some(k => Math.hypot(k[0] - q[0], k[1] - q[1]) < 13)) continue; Q.push(q); g.fillStyle = c.kolCetki; g.beginPath(); g.ellipse(q[0], q[1], 3.6 + los() * 1.6, 2.8 + los() * 1.2, 0, 0, 7); g.fill(); } }   // drobne plamki na całym ogonie (pstrąg tęczowy)
      if (typ === 'T') brzeg.forEach((k, i) => { if (i % 2 && !c.plamkiPl && !c.v2) return; const t = i / (brzeg.length - 1); g.beginPath(); g.moveTo(nas[0][0] + (nas[1][0] - nas[0][0]) * t, nas[0][1] + (nas[1][1] - nas[0][1]) * t); g.lineTo(...k); obrys(g, 2.2, 'rgba(36,23,38,.42)'); if (c.plamkiPl && i > 1 && i < brzeg.length - 2) { const b = [nas[0][0] + (nas[1][0] - nas[0][0]) * t, nas[0][1] + (nas[1][1] - nas[0][1]) * t], L = Math.hypot(k[0] - b[0], k[1] - b[1]);
        for (let r = 0; r < 9; r++) { const q = (38 + r * 15 + (i % 2 ? 6 : 0)) / L; if (q > .9) break; g.fillStyle = 'rgba(40,40,26,.5)'; g.beginPath(); g.ellipse(b[0] + (k[0] - b[0]) * q + 2, b[1] + (k[1] - b[1]) * q + 4, 3.6, 2.6, 0, 0, 7); g.fill(); } } });
      else {   // promienie jak w prawdziwej płetwie: z nasady do zewnętrznego brzegu – od wierzchołka (pierwszy promień = przedni brzeg) do tylnego rogu
        const [ax, ay] = nas[0], [bx, by] = nas[1], dl = Math.hypot(bx - ax, by - ay) || 1, od = q => Math.abs((q[0] - ax) * (by - ay) - (q[1] - ay) * (bx - ax)) / dl;
        const dd = brzeg.map(od), dm = Math.max(...dd), iw0 = dd.indexOf(dm); let iw = iw0, ir = brzeg.length - 1; while (ir > iw && dd[ir] < dm * .3) ir--; const wP = (c.plamkiPl || c.wachlarz) && typ === 'P'; if (wP) { iw = 2; ir = brzeg.length - 3; }
        const kr = [], dlk = [0]; for (let i = iw; i <= ir; i++) { kr.push(brzeg[i]); if (i > iw) dlk.push(dlk[dlk.length - 1] + Math.hypot(brzeg[i][0] - brzeg[i - 1][0], brzeg[i][1] - brzeg[i - 1][1])); }
        const naK = f => { const L = f * dlk[dlk.length - 1]; let j = 1; while (j < dlk.length - 1 && dlk[j] < L) j++; const t = (L - dlk[j - 1]) / ((dlk[j] - dlk[j - 1]) || 1); return [kr[j - 1][0] + (kr[j][0] - kr[j - 1][0]) * t, kr[j - 1][1] + (kr[j][1] - kr[j - 1][1]) * t]; };
        if (c.plamkiPl && typ === 'G') { const nr = 20; for (let k = 0; k < nr; k++) { const f = (k + .5) / nr, e = naK(f), sB = Math.min(.95, f * 1.05), b = [ax + (bx - ax) * sB, ay + (by - ay) * sB], L = Math.hypot(e[0] - b[0], e[1] - b[1]);   // plamki w równych rzędach na błonie (sandacz)
          for (let r = 0; r < 6; r++) { const q = (12 + r * 15 + (k % 2) * 3) / L; if (q > .86) break; g.fillStyle = 'rgba(40,40,26,.62)'; g.beginPath(); g.ellipse(b[0] + (e[0] - b[0]) * q, b[1] + (e[1] - b[1]) * q, 3.4, 2.5, 0, 0, 7); g.fill(); } } }
        const NR = c.v2 ? 16 : 13; for (let k = 1; k < NR; k++) { const f = k / NR, e = naK(f), sB = Math.min(.95, f * 1.05); if (c.v2) { const b = [ax + (bx - ax) * sB, ay + (by - ay) * sB], m = [b[0] + (e[0] - b[0]) * .55, b[1] + (e[1] - b[1]) * .55]; for (const d of [-.34, .34]) { g.beginPath(); g.moveTo(...m); g.lineTo(...naK(Math.max(0, Math.min(1, f + d / NR)))); obrys(g, 1.4, 'rgba(36,23,38,.28)'); } } g.beginPath(); g.moveTo(ax + (bx - ax) * sB, ay + (by - ay) * sB); g.lineTo(...e); obrys(g, 2.2, 'rgba(36,23,38,.42)'); } }
      if (c.grubyP && typ === 'B') { const n = Math.round(brzeg.length * .5); for (const [kol, gr] of [['#241726', 34], [c.grubyP[1], 23]]) { g.strokeStyle = kol; g.lineWidth = gr; g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(...brzeg[0]); for (let i = 1; i < n; i++) g.lineTo(...brzeg[i]); g.stroke(); } }   // gruby pierwszy promień (samiec lina)
      if (c.bialyBrzeg && 'OBP'.includes(typ)) { const n = Math.max(4, Math.round(brzeg.length * .42)); for (const [kol, gr] of [['#2a2020', 30], ['#fbfaf2', 19]]) { g.strokeStyle = kol; g.lineWidth = gr; g.beginPath(); g.moveTo(...brzeg[0]); for (let i = 1; i < n; i++) g.lineTo(...brzeg[i]); g.stroke(); } }   // biały przedni brzeg płetw z czarną linią (pstrąg źródlany)
      g.restore(); g.beginPath(); g.moveTo(...brzeg[0]); for (let i = 1; i < brzeg.length - 1; i++) g.quadraticCurveTo(...brzeg[i], (brzeg[i][0] + brzeg[i + 1][0]) / 2, (brzeg[i][1] + brzeg[i + 1][1]) / 2);
      g.lineTo(...brzeg[brzeg.length - 1]); obrys(g, 5.5); }, S);
    const uc = u0 + (w / 2 - pad) / 1000, vc = v1 - (h / 2 - pad) / 1000; return [m, uc, vc]; };
  const PZ = c.pletwyZ || {};
  const [gd0, gd1, gdh, gdk] = c.grzbietowa, [od0, od1, odh, odk] = c.odbytowa;
  const hG = c.obrys ? gdh * 1000 * .8 : gdh * c.H / 740 * 1000 * .78, hO = c.obrys ? odh * 1000 * .75 : odh * c.H / 740 * 1000 * .85;   // przy obrysie wysokość płetwy = ułamek długości ciała
  const zapieczone = [];
  const zPola = (P, kol, typ) => { const [m, uc, vc] = pletwaZ(P, kol, typ); m.position.set(x0 + uc * Lb, vc * Lb, 0); grupa.add(m);
    m.updateMatrix(); m.geometry.applyMatrix4(m.matrix); m.position.set(0, 0, 0); m.userData.b0 = m.geometry.attributes.position.array.slice(); zapieczone.push(m); };
  if (PZ.G1 && !c.kolce) zPola(PZ.G1, c.kolGrzb, 'G'); else if (PZ.G1) {   // pierwsza grzbietowa kolczasta (sandacz): kolce wystają ponad błonę, błona wcięta między kolcami, rzędy ciemnych plamek
    const P = PZ.G1, us = P.map(q => q[0]), vs = P.map(q => q[1]), u0 = Math.min(...us) - .012, u1 = Math.max(...us) + .012, v1 = Math.max(...vs) + .014, v0 = Math.min(...vs) - .035, w = (u1 - u0) * 1000, h = (v1 - v0) * 1000, X = q => [(q[0] - u0) * 1000, (v1 - q[1]) * 1000];
    const B = P.map(X), dl = [0]; for (let i = 1; i < B.length; i++) dl.push(dl[i - 1] + Math.hypot(B[i][0] - B[i - 1][0], B[i][1] - B[i - 1][1]));
    const na = f => { const L = f * dl[dl.length - 1]; let j = 1; while (j < dl.length - 1 && dl[j] < L) j++; const t = (L - dl[j - 1]) / (dl[j] - dl[j - 1]); return [B[j - 1][0] + (B[j][0] - B[j - 1][0]) * t, B[j - 1][1] + (B[j][1] - B[j - 1][1]) * t]; };
    const n = c.kolce, A0 = B[0], A1 = B[B.length - 1], kol = []; for (let i = 0; i < n; i++) { const f = i / (n - 1); kol.push([[A0[0] + (A1[0] - A0[0]) * (.03 + .93 * f), A0[1] + (A1[1] - A0[1]) * f + 14], na(.17 + .8 * f)]); }
    const lp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const blona = g => { g.beginPath(); g.moveTo(A0[0] + 2, A0[1] + 26); g.lineTo(...lp(...kol[0], .93)); for (let i = 1; i < n; i++) { const a = lp(...kol[i - 1], .93), b = lp(...kol[i], .93), m = lp(lp(...kol[i - 1], .74), lp(...kol[i], .74), .5); g.quadraticCurveTo(...m, ...b); } g.lineTo(A1[0], A1[1] + 26); };
    const m = platPletwy(w, h, g => { blona(g); g.closePath(); wypelnij(g, lg(g, 0, h, 0, 0, [[0, c.kolGrzb[0]], [1, c.kolGrzb[1]]])); g.save(); blona(g); g.closePath(); g.clip();
      if (c.plamaG1) { const e = lp(...kol[n - 2], .45); g.fillStyle = rg(g, e[0], e[1], 4, e[0], e[1], 42, [[0, 'rgba(16,14,16,.95)'], [.65, 'rgba(16,14,16,.9)'], [1, 'rgba(16,14,16,0)']]); g.fillRect(0, 0, w, h); } else
      for (let i = 0; i < n - 1; i++) { const b = lp(kol[i][0], kol[i + 1][0], .5), e = lp(kol[i][1], kol[i + 1][1], .5), L = Math.hypot(e[0] - b[0], e[1] - b[1]); for (let r = 0; r < 5; r++) { const q = (25 + r * 14.5) / L; if (q > .8) break; const [x, y] = lp(b, e, q); g.fillStyle = 'rgba(32,32,22,.8)'; g.beginPath(); g.ellipse(x, y, 5, 3.8, -.3, 0, 7); g.fill(); } } g.restore();
      blona(g); obrys(g, 4.6); for (const [b, e] of kol) { g.beginPath(); g.moveTo(...b); g.lineTo(...e); obrys(g, 4.6); g.beginPath(); g.moveTo(...b); g.lineTo(...lp(b, e, .97)); obrys(g, 2, '#e9e4cc'); } }, S);
    m.position.set(x0 + (u0 + u1) / 2 * Lb, (v0 + v1) / 2 * Lb, 0); grupa.add(m); m.updateMatrix(); m.geometry.applyMatrix4(m.matrix); m.position.set(0, 0, 0); m.userData.b0 = m.geometry.attributes.position.array.slice(); m.userData.kolczasta = true; zapieczone.push(m); }
  if (c.wstega) {   // węgorz: jedna ciągła płetwa (grzbietowa + ogonowa + odbytowa) wokół tylnej części ciała; pas skóry z promieniami i tuszem na brzegu
    const { uG, uO, h: hW, kon } = c.wstega, P = [], N1 = 70, wznosi = (u, us) => hW * Math.min(1, Math.pow(Math.max(0, (us - u) / .09), .6)), kr = (u, s) => { const [h, , yc] = przekroj(u); return yc + s * h; };
    for (let i = 0; i <= N1; i++) { const u = uG * (1 - i / N1); P.push([u, kr(u, .8), u, kr(u, 1) + wznosi(u, uG)]); }
    for (let i = 1; i < 16; i++) { const f = Math.PI * i / 16, y0 = kr(0, 1) + hW, y1 = kr(0, -1) - hW; P.push([0, (y0 + y1) / 2, -kon * Math.pow(Math.sin(f), .75), (y0 + y1) / 2 + (y0 - y1) / 2 * Math.sign(Math.cos(f)) * Math.pow(Math.abs(Math.cos(f)), 1.25)]); }
    for (let i = 0; i <= N1; i++) { const u = uO * i / N1; P.push([u, kr(u, -.8), u, kr(u, -1) - wznosi(u, uO)]); }
    const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 64; const g = cv.getContext('2d'); g.fillStyle = lg(g, 0, 0, 0, 64, [[0, c.kolGrzb[1]], [.2, c.kolGrzb[1]], [1, c.kolGrzb[0]]]); g.fillRect(0, 0, 2048, 64);
    for (let i = 0; i < 230; i++) { g.beginPath(); g.moveTo(i * 9, 64); g.lineTo(i * 9 + (i < 115 ? 6 : -6), 0); obrys(g, 1.6, 'rgba(36,23,38,.3)'); }
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    const pas = (f, mat) => { const po = [], uv = [], ix = []; P.forEach((q, i) => { const [A, B] = f(q, i); po.push(x0 + A[0] * Lb, A[1] * Lb, 0, x0 + B[0] * Lb, B[1] * Lb, 0); uv.push(i / (P.length - 1), 0, i / (P.length - 1), 1); if (i) { const k = 2 * i; ix.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
      const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(po, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(ix); ge.computeVertexNormals(); const m = new THREE.Mesh(ge, mat); m.frustumCulled = false; m.layers.set(POSTACIE); m.userData.b0 = Float32Array.from(po); grupa.add(m); zapieczone.push(m); return m; };
    pas(q => [[q[0], q[1]], [q[2], q[3]]], matPostaci(tx, { side: THREE.DoubleSide }));
    const mT = matPostaci(null, { emissive: INK, side: THREE.DoubleSide }); mT.color.set(INK); mT.userData.jasnosc = .06; const tu = c.tusz * 1.15;
    pas((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[2] - a[2], dy = b[3] - a[3], l = Math.hypot(dx, dy) || 1; return [[q[2], q[3]], [q[2] + dy / l * tu, q[3] - dx / l * tu]]; }, mT);
  } else if (PZ.G) zPola(PZ.G, c.kolGrzb ?? [c.pletwy[1], c.pletwy[0]], 'G'); else { const [grzb, ybG] = nieparzysta(160, hG + 20, 1, c.pletwy, gdk); nasada(grzb, gd0, gd1, ybG, hG + 20, 136, 1); zapieczone.push(grzb); }
  if (c.wstega) ; else if (PZ.O) zPola(PZ.O, [c.czerwone[0], c.czerwone[1]], 'O'); else { const [odbyt, ybO] = nieparzysta(160, hO + 20, -1, c.czerwone, odk); nasada(odbyt, od0, od1, ybO, hO + 20, 136, -1); zapieczone.push(odbyt); }
  if (c.tluszczowa) {   // płetwa tłuszczowa (pstrąg): mała, mięsista, bez promieni
    const ut = c.tluszczowa, hT = .05 * c.H / 236 * 1000 * .78 + 14, m = platPletwy(70, hT + 10, g => { g.beginPath(); g.moveTo(6, hT + 2); g.quadraticCurveTo(8, 8, 38, 8); g.quadraticCurveTo(62, 12, 64, hT + 2); g.closePath();
      wypelnij(g, lg(g, 0, 0, 0, hT, [[0, c.kolTluszcz ?? '#c87a3e'], [1, c.grzbiet]])); obrys(g, 5); }, S);
    nasada(m, ut - .025, ut + .025, hT + 2, hT + 10, 58, 1); zapieczone.push(m); }
  // ogon (kształt gatunku)
  const sxO = c.ogonDl ? c.ogonDl / .22 : c.ogonSx ?? 1, syO = c.ogonWys ? c.ogonWys / .3 : c.ogonSk ?? c.H / 236;
  const zach = .03, [h0, , yc0] = przekroj(zach), Rn = Math.min(95, (h0 * Lb + grO * .6) / (S * syO));   // nasada płetwy = wysokość trzonu w miejscu zachodzenia
  const kOg = KSZTALT_OGONA[c.ogon || 'widlasty'].map(([x, y], i, A) => i === 0 ? [214, 150 - Rn] : i === A.length - 1 ? [214, 150 + Rn] : [x, y < 150 ? Math.min(y, 150 - Rn * (x / 214) ** 2) : Math.max(y, 150 + Rn * (x / 214) ** 2)]);
  const kolOg = c.kolOgon || [gat === 'ploc' ? '#c8693e' : c.pletwy[1], c.pletwy[0], c.grzbiet];
  const ogon = platPletwy(220, 300, g => { gladko(g, kOg); wypelnij(g, lg(g, 0, 0, 220, 0, [[0, kolOg[0]], [.5, kolOg[1]], [1, kolOg[2] ?? kolOg[0]]])); g.save(); gladko(g, kOg); g.clip();
    for (let x = 150; x < 220; x += 2) { g.globalAlpha = Math.pow((x - 150) / 70, 1.5); g.fillStyle = lg(g, 0, 150 - Rn, 0, 150 + Rn, [[0, c.grzbiet], [.45, c.bok], [1, c.brzuch]]); g.fillRect(x, 0, 2, 300); }   // nasada w kolorze trzonu
    g.globalAlpha = 1;
    for (let i = 0; i < 15; i++) { const a = (-50 + i * 7.1) * D2R; g.beginPath(); g.moveTo(214, 150); g.lineTo(214 - 230 * Math.cos(a), 150 + 220 * Math.sin(a)); obrys(g, 2.2, 'rgba(36,23,38,.38)'); } g.restore();
    gladko(g, kOg); g.save(); g.beginPath(); g.rect(0, 0, 205, 300); g.clip(); gladko(g, kOg); obrys(g, 6.5); g.restore(); }, S);   // tusz tylko na wolnym brzegu (bez linii w poprzek nasady)
  ogon.scale.set(sxO, syO, 1); ogon.geometry.translate(-108 * S, 0, 0); const ogonPiw = new THREE.Group(); ogonPiw.position.set(x0 + zach * Lb, yc0 * Lb, 0); grupa.add(ogonPiw);
  if (c.wstega) ; else if (PZ.T) { const [m, uc, vc] = pletwaZ(PZ.T, kolOg, 'T'); m.position.set(x0 + uc * Lb - ogonPiw.position.x, vc * Lb - ogonPiw.position.y, 0); ogonPiw.add(m); } else ogonPiw.add(ogon);
  const parzysta = (u, th, szer, wysP, kolory, kat) => { const lista = [];
    for (const strona of [1, -1]) { const czP = []; for (let i = 0; i < 8; i++) { const a = (.15 + i * .11) * Math.PI, R = (szer - 14) * (.82 + .2 * Math.sin(i / 7 * Math.PI)); czP.push([szer - 10 - R * Math.cos(a - .1) * .98, 10 + R * Math.sin(a) * (wysP - 16) / (szer - 14)]); }
      const m = platPletwy(szer, wysP, g => { const kk = czP.filter(([x, y]) => x > 4 && y > 4 && y < wysP - 4); pletwaPromienie(g, [[szer - 6, 8], [szer - 22, 18]], kk, lg(g, 0, 0, 0, wysP, [[0, kolory[0]], [1, kolory[1]]]), 'rgba(36,23,38,.45)', 2.2); g.beginPath(); g.moveTo(szer - 6, 8); for (const k of kk) g.lineTo(...k); g.lineTo(szer - 22, 18); obrys(g, 5); }, S);
      m.geometry.translate(-(szer / 2 - 8) * S, -(wysP / 2 - 10) * S, 0); if (c.piersSk && szer === 140) m.scale.setScalar(c.piersSk); if (c.brzSk && szer === 120) m.scale.setScalar(c.brzSk);
      const piw = new THREE.Group(); piw.position.copy(naPow(u, strona > 0 ? th : 2 * Math.PI - th, -.004)); piw.rotation.set(-strona * kat, 0, -.35); piw.add(m); grupa.add(piw); lista.push(piw); }
    return lista; };
  const piers = PZ.P ? [1, -1].map(strona => { const [m, uc, vc] = pletwaZ(PZ.P, c.kolPiers || [c.czerwone[0], c.czerwone[1]], 'P'), A = PZ.P[0];   // piersiowa z obrysu: płasko przy boku za pokrywą
      const [, wA] = przekroj(A[0]), piw = new THREE.Group(), wew = new THREE.Group(); piw.position.set(x0 + A[0] * Lb, A[1] * Lb, strona * (c.wachlarz ? wA * Math.pow(Math.max(.1, 1 - Math.pow(Math.abs((A[1] - przekroj(A[0])[2]) / przekroj(A[0])[0]), 2.2)), 1 / 2.2) * .97 : wA * .95) * Lb);
      m.position.set((uc - A[0]) * Lb, (vc - A[1]) * Lb, 0); wew.rotation.y = strona * (c.wachlarz ? .42 : .3); wew.add(m); piw.add(wew); piw.userData.wychyl = .1; grupa.add(piw); return piw; })   // tył płetwy odchylony od boku
    : parzysta(c.piersiowa - .02, .72 * Math.PI, 140, 80, c.kolPiers || (gat === 'ukleja' ? ['#dfe6e9', '#c9d2d6'] : ['#f2b48a', '#e0784a']), .5);
  const brzuch = PZ.B ? [1, -1].map(strona => { const [m, uc, vc] = pletwaZ(PZ.B, [c.czerwone[0], c.czerwone[1]], 'B'), A = PZ.B[0];
      const [hA, wA, ycA] = przekroj(A[0]), piw = new THREE.Group(); piw.position.set(x0 + A[0] * Lb, (ycA - hA * .97) * Lb, strona * wA * Lb * .22);
      m.position.set((uc - A[0]) * Lb, (vc - A[1]) * Lb + (A[1] - (ycA - hA)) * Lb * 0, 0); piw.rotation.x = strona * (c.v2 ? -.25 : .25); piw.add(m); grupa.add(piw); return piw; })   // v2: brzuszne rozchylone na boki, nie krzyżują się
    : c.brzuszne === null ? [] : parzysta(c.brzuszne, .9 * Math.PI, 120, 80, [c.czerwone[0], c.czerwone[1]], .7);

  // ---- paszcza (okoń, szczupak): żuchwa obraca się wokół zawiasu pod okiem; szczelina przezroczysta, wnętrze policzków ciemne; szczupak z zębami ----
  let pasz = 0, tPasz; const PSZ = c.paszcza && (() => { const { uZ, uK, v, kat, zeby, ciemny } = c.paszcza, C0 = Math.cos(v * Math.PI), zaw = new THREE.Vector3(x0 + uZ * Lb, (przekroj(uZ)[2] - przekroj(uZ)[0] * .3) * Lb, 0), zuchwa = [], usta = new Float32Array(geo.attributes.position.count);
    for (let i = 0; i <= NU; i++) { const u = i / NU; if (u < uZ - .02) continue;
      for (let j = 0; j <= NT; j++) { const k = i * (NT + 1) + j, cs = Math.cos(j / NT * Math.PI * 2), w = cs < C0 ? sm((u - uZ + .02) / .06) : 0; if (w > 0) zuchwa.push([k, w]);
        const s = j < NT / 2 ? 1 : -1, c1 = Math.cos((j + s) / NT * Math.PI * 2), c2 = Math.cos((j - s) / NT * Math.PI * 2); if ((cs >= C0) !== (c1 >= C0) || (cs < C0 && c2 >= C0)) usta[k] = u >= uK ? 1 : 0; } }
    for (let j = 0; j <= NT; j++) usta[NU * (NT + 1) + j] = 1; usta[(NU + 1) * (NT + 1) + 1] = 1; geo.setAttribute('aUsta', new THREE.Float32BufferAttribute(usta, 1));
    const uP = { value: 0 }, m = cialo.material, wcz = m.onBeforeCompile, vs = sh => { sh.vertexShader = 'attribute float aUsta;\nvarying float vUsta;\nvarying float vU;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vUsta = aUsta; vU = uv.x;'); };
    m.onBeforeCompile = (sh, r) => { if (wcz) wcz(sh, r); sh.uniforms.uPasz = uP; vs(sh); sh.fragmentShader = 'uniform float uPasz;\nvarying float vUsta;\nvarying float vU;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n  if (uPasz > .03 && vUsta > .985) discard;\n  if (!gl_FrontFacing && (uPasz < .03 || vU < .83)) discard;')
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>\n  if (!gl_FrontFacing) gl_FragColor.rgb = ${ciemny};`); }; m.side = THREE.DoubleSide; m.customProgramCacheKey = () => 'paszczaV2' + gat;
    const ow = om.onBeforeCompile, kl = om.customProgramCacheKey; om.onBeforeCompile = (sh, r) => { ow(sh, r); sh.uniforms.uPasz = uP; vs(sh); sh.fragmentShader = 'uniform float uPasz;\nvarying float vUsta;\nvarying float vU;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n  if (uPasz > .03 && vUsta > .985) discard;'); }; om.customProgramCacheKey = () => kl() + 'paszcza';
    const zebyD = new THREE.Group(), zebyG = new THREE.Group();
    if (zeby) { const bialy = new THREE.MeshLambertMaterial({ color: '#fffaf0', emissive: '#cfc8b8' }); bialy.userData.jasnosc = 1; bialy.customProgramCacheKey = () => 'zebySzczupaka'; zebyD.position.copy(zaw); zebyG.position.copy(zaw);
      const zab = new THREE.ConeGeometry(.003 * Lb, .0085 * Lb, 6), zab2 = new THREE.ConeGeometry(.003 * Lb, .007 * Lb, 5), KLY = [1, 1.5, 1.1, 1.75, 1.2, 1.6, 1.05, 1.4, .95];
      for (let i = 0; i < 9; i++) for (const sg of [1, -1]) { const u = uK + .012 + i * (1 - uK - .024) / 8.4, pD = naPow(u, (v + .02) * Math.PI), pG = naPow(u, (v - .02) * Math.PI);
        const a = new THREE.Mesh(zab, bialy); a.scale.set(1, KLY[i], 1); a.position.set(pD.x - zaw.x, pD.y - zaw.y + .004 * Lb * KLY[i], sg * pD.z * .96); a.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-.5, .82, -sg * .28).normalize()); zebyD.add(a);
        const b = new THREE.Mesh(zab2, bialy); b.position.set(pG.x - zaw.x, pG.y - zaw.y - .003 * Lb, sg * pG.z * .96); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-.5, -.82, -sg * .28).normalize()); zebyG.add(b); }
      for (const q of [zebyD, zebyG]) { q.traverse(o => o.layers.set(POSTACIE)); grupa.add(q); } }
    // błona policzka i gardło: ciemnoczerwony płat w osi ryby od kącika do ok. 60% paszczy (z boku nie widać tła na wylot)
    const NB = 10, bl = new THREE.BufferGeometry(), blP = new Float32Array((NB + 1) * 5 * 3), blI = []; for (let i = 0; i < NB; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; blI.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); } bl.setAttribute('position', new THREE.BufferAttribute(blP, 3)); bl.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(Array.from({ length: (NB + 1) * 5 }, (_, k) => [Math.floor(k / 5) / NB, (k % 5) / 4]).flat()), 2)); bl.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(Array.from({ length: (NB + 1) * 5 }, () => [0, 0, 1]).flat()), 3)); bl.setIndex(blI);
    const bc = document.createElement('canvas'); bc.width = bc.height = 64; const bg = bc.getContext('2d'); bg.fillStyle = lg(bg, 0, 0, 64, 0, [[0, '#4a1c22'], [.55, '#7c343a'], [1, '#a85a58']]); bg.fillRect(0, 0, 64, 64); const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace;
    const blona = new THREE.Mesh(bl, matPostaci(bt)); blona.material.side = THREE.DoubleSide; blona.layers.set(POSTACIE); blona.frustumCulled = false; const wBl = new THREE.Group(); wBl.position.copy(zaw); wBl.add(blona); grupa.add(wBl);
    const ustawBlone = ka => { const ca = Math.cos(ka), sa = Math.sin(ka); for (let i = 0; i <= NB; i++) for (let j = 0; j <= 4; j++) { const sr = 1 - Math.pow((j - 2) / 2, 2), u = uK - .035 + (1 - uK) * (zeby ? .5 : .62) * (i / NB) * (1 - .45 * sr), p = naPow(u, v * Math.PI), x = p.x - zaw.x, y = p.y - zaw.y + .012 * Lb, y2 = y - .02 * Lb, xd = x * ca - y2 * sa, yd = x * sa + y2 * ca, t = j / 4, k = (i * 5 + j) * 3; blP[k] = x + (xd - x) * t; blP[k + 1] = y + (yd - y) * t; blP[k + 2] = 0; } bl.attributes.position.needsUpdate = true; };
    return { uZ, zaw, zuchwa, uP, kat, zebyD, zebyG, blona, wBl, ustawBlone }; })();
  grupa.traverse(o => { if (o.isMesh) o.renderOrder = kb; });
  const faza = (globalThis.losuj ?? Math.random)() * 6, uZ = x => (x - x0) / Lb;
  const anim = (t, st = {}) => {
    const w = (c.rytm ?? 9) * (st.tempo ?? 1) / Math.sqrt(c.fala ?? 1), ph = faza, A = Lb * .04 * (c.fala ?? 1);
    const FZ = st.fz ?? w * t, A3 = Lb * (st.amp ?? 0) * (c.fala ?? 1), B3 = Lb * (st.skret ?? 0);   // FZ: faza całkowana z prędkości (plywanie3d)
    const es = st.esowanie ?? 0, lk = st.luk ?? 0, zw = st.zwis ?? 0;   // esowanie: S-start szczupaka przed zrywem; luk: ryba wygięta na bok (siatka, mata); zwis: ogon opada (ryba w rękach)
    const opad = u => zw ? -zw * Lb * .1 * Math.pow(Math.max(0, .55 - u) / .55, 2) : 0;
    const fala0 = st.fz === undefined ? u => A * Math.pow(Math.max(0, 1 - u / .72), 2) * Math.sin(w * t + ph - (1 - u) * 2.6 * (c.fala ?? 1))
      : u => { const x = 1 - u, [a0, a1, a2] = st.obw ?? [.02, -.0825, .1625]; return A3 * Math.max(.004, a0 + a1 * x + a2 * x * x) * Math.sin(FZ + ph - x * (st.fala ?? 6)) + B3 * (u - .55) * (u - .55); };   // obwiednia ruchu ciała z pomiarów (Videler 1993): 2% przy pysku, minimum za głową, 10% na ogonie; + łuk ciała w skręcie
    const fala = es || lk ? u => fala0(u) * (1 - .7 * es) + (es > 0 && u < .86 ? es * Lb * .07 * Math.sin(2 * Math.PI * (.86 - u) / .86) * Math.sqrt((.86 - u) / .86) : 0) + lk * Lb * .1 * (1 - Math.pow((u - .5) / .5, 2)) : fala0;
    const Pp = geo.attributes.position.array;
    for (let i = 0; i <= NU; i++) { const dz = fala(i / NU), dy = opad(i / NU); for (let j = 0; j <= NT; j++) { const k = (i * (NT + 1) + j) * 3; Pp[k + 1] = b0[k + 1] + dy; Pp[k + 2] = b0[k + 2] + dz; } }
    for (const [q, u] of [[0, 0], [1, 1]]) { const k = ((NU + 1) * (NT + 1) + q) * 3; Pp[k + 1] = b0[k + 1] + opad(u); Pp[k + 2] = b0[k + 2] + fala(u); }   // czubek pyska i nasada ogona jadą z falą (bez „kolca”)
    if (PSZ) { const cel = typeof st.paszcza === 'number' ? st.paszcza : st.paszcza ? 1 : 0, dt = tPasz === undefined ? 1 : t - tPasz; tPasz = t;   // płynne otwieranie; paszczaCzas: czas pełnego otwarcia (atak ok. 0,05 s); przy skoku czasu od razu
      pasz = dt <= 0 || dt > .2 ? cel : pasz + Math.sign(cel - pasz) * Math.min(Math.abs(cel - pasz), dt / (st.paszczaCzas ?? .15)); const ka = PSZ.kat * pasz, { zaw } = PSZ;
      for (const [k, wg] of PSZ.zuchwa) { const x = b0[k * 3] - zaw.x, y = b0[k * 3 + 1] - zaw.y, a2 = ka * wg, ca = Math.cos(a2), sa = Math.sin(a2); Pp[k * 3] = zaw.x + x * ca - y * sa; Pp[k * 3 + 1] = zaw.y + x * sa + y * ca; }
      PSZ.uP.value = pasz; PSZ.blona.visible = pasz > .05; if (pasz > .05) PSZ.ustawBlone(ka); for (const q of [PSZ.zebyD, PSZ.zebyG, PSZ.wBl]) { q.position.z = fala(PSZ.uZ); q.rotation.y = -Math.atan2(fala(.98) - fala(PSZ.uZ), (.98 - PSZ.uZ) * Lb); } PSZ.zebyD.rotation.z = ka; PSZ.zebyD.visible = PSZ.zebyG.visible = pasz > .05; }
    geo.attributes.position.needsUpdate = true;
    const kat = Math.atan2(fala(.02) - fala(0), .02 * Lb);
    ogonPiw.position.z = fala(0); ogonPiw.rotation.y = st.fz === undefined ? kat * 1.6 + .22 * Math.sin(w * t + ph - 3) * (st.ogon ?? 1) : -kat * 1.15; ogonPiw.position.y = (ogonPiw.userData.y0 ??= ogonPiw.position.y) + opad(0); ogonPiw.rotation.z = zw ? -Math.atan2(opad(.03) - opad(0), .03 * Lb) * -.8 : 0;
    for (const m of zapieczone) { const a = m.geometry.attributes.position.array, z0 = m.userData.b0, kf = m.userData.kolczasta && st.kolce !== undefined ? .55 + .45 * st.kolce : 1; for (let k = 0; k < a.length; k += 3) { const u = Math.max(0, uZ(z0[k])); a[k + 2] = z0[k + 2] + fala(u); if (zw || kf !== 1) a[k + 1] = z0[k + 1] + opad(u); if (kf !== 1) { const y = gora(Math.min(1, u)); if (z0[k + 1] > y) a[k + 1] = y + (z0[k + 1] - y) * kf; } } m.geometry.attributes.position.needsUpdate = true; }
    piers.forEach((p, i) => { p.rotation.y = st.piersF !== undefined ? (Math.sign(p.children[0]?.rotation.y) || 1) * (p.userData.wychyl ?? .35) * 1.5 * st.piersA * (.7 + Math.sin(st.piersF + ph + i * 1.5)) : (p.userData.wychyl ?? .35) * (st.fz === undefined ? 1 : .7) * Math.sin(FZ * .5 + ph + i * 1.5); if (st.fz !== undefined || es || lk) p.position.z = (p.userData.z0 ??= p.position.z) + fala(uZ(p.position.x)); });
    brzuch.forEach((p, i) => { p.rotation.y = .2 * (st.fz === undefined ? 1 : .5) * Math.sin(FZ * .45 + ph + i); if (st.fz !== undefined || es || lk) p.position.z = (p.userData.z0 ??= p.position.z) + fala(uZ(p.position.x)); });
    wasy.forEach((p, i) => { p.rotation.z = .06 * Math.sin(w * .3 * t + ph + i) + (i < 2 ? st.wasyW ?? 0 : 0); p.rotation.y = .05 * Math.sin(w * .25 * t + ph + i * 2); });
    const ex = st.patrz ? st.patrz[0] : 4 * Math.sin(t * .6 + ph), ey = st.patrz ? st.patrz[1] : 0;
    if (st.fz !== undefined || es || lk) for (const m of przyGlowie) m.position.z = m.userData.z0 + fala(uZ(m.position.x));
    oczy.forEach(({ zr, z0, strona }) => { zr.position.set(z0.x + ex * (c.okoPl ? .0006 : .0015) * Lb * strona, z0.y + ey * .0006 * Lb, z0.z); });
  };
  const [hP, , ycP] = przekroj(.985);
  grupa.userData.anat = { pysk: [x0 + Lb * (c.pysk === 'dolny' ? .975 : 1), (ycP + (c.pysk === 'dolny' ? -hP * .7 : c.pysk === 'gorny' ? hP * .3 : 0)) * Lb], dl: Lb + (PZ.T ? -Math.min(...PZ.T.map(q => q[0])) * Lb : 220 * S * (c.ogonDl ? c.ogonDl / .22 : c.ogonSx ?? 1) * .85), Lb, nozdrza, przyGlowie, oko: [naPow(uO, thO).x, naPow(uO, thO).y], oczy,
    naBoku: (u, y, wys = 0) => { const [h, , yc, n] = przekroj(u), q = Math.max(-1, Math.min(1, (y - yc) / h)); return naPow(u, Math.acos(Math.sign(q) * Math.pow(Math.abs(q), n / 2)), wys); } };
  if (c.v2) grupa.traverse(o => { if (o.isMesh && o.material.map && o.material.userData.jasnosc === .5) o.material.userData.jasnosc = c.jasno ?? (c.barwy ? .66 : .58); });   // jaśniej pod wodą (na karcie bez zmian)
  grupa.userData.okon = { wys, anim }; grupa.userData.gat = gat;
  return grupa;
}
export const stworzPlotke3D = o => stworzKarpiowata3D('ploc', o);
export const stworzUkleje3D = o => stworzKarpiowata3D('ukleja', o);
// kolejne gatunki: stworzRybe3D('leszcz' | 'karp' | 'lin' | 'karas' | 'klen' | 'wzdrega' | 'bolen' | 'brzana' | 'pstrag' | 'sum', { wys })
export const GATUNKI_3D = ['ploc', 'ukleja', 'leszcz', 'karp', 'lin', 'karas', 'klen', 'wzdrega', 'bolen', 'brzana', 'pstrag', 'sum', 'losos', 'sandacz', 'okon', 'szczupak', 'mietus', 'srebrzysty', 'teczowy', 'zrodlany', 'wegorz', 'czebaczek', 'ciernik', 'piskorz', 'linM', 'plocM'];
export const stworzRybe3D = (gat, o) => stworzKarpiowata3D(gat, o);
