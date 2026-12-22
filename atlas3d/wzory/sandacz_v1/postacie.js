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
export function stworzSzczupaka({ wys = .6, mina = 'spokojny' } = {}) {
  const minaStala = mina;
  const TL = wys * 3.3, Lb = TL * .84, x0 = -Lb * .5, kb = 100 + (licznikPostaci++ % 40) * 12;   // x0: koniec trzonu ogona
  const grupa = new THREE.Group(), NU = 110, NT = 56;
  // ---- ciało ----
  const poz = [], uv = [], idx = [];
  for (let i = 0; i <= NU; i++) { const u = i / NU, [h, w, yc, n] = przekroj(u);
    for (let j = 0; j <= NT; j++) { const th = j / NT * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th), e = 2 / n;
      poz.push(x0 + u * Lb, (yc + h * Math.sign(c) * Math.pow(Math.abs(c), e)) * Lb, w * Math.sign(sn) * Math.pow(Math.abs(sn), e) * Lb);
      uv.push(u, 1 - (th <= Math.PI ? th / Math.PI : 2 - th / Math.PI));
      const k = poz.length - 3, dol = Math.max(0, -c - .15) / .85, gora = Math.max(0, c);   // żuchwa wysunięta przed górną szczękę („podgryz” szczupaka)
      poz[k] += Lb * (.012 * dol - .004 * gora) * sm((u - .9) / .1); } }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j, b = a + NT + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  // zamknięcie obu końców (czubek pyska i trzon ogona): wierzchołek środkowy + wachlarz trójkątów
  // czubek pyska: trzy środki – górny (szczęka), dolny (żuchwa, obraca się z nią) i „szwowy” dla trójkątów na linii pyska (znika przy otwarciu),
  // żeby po otwarciu przód pyska był otwarty, a nie zamknięty rozciągniętą ścianką
  const C0p = Math.cos(.6 * Math.PI), dolnyJ = j => Math.cos(j / NT * Math.PI * 2) < C0p, czubek = {};
  for (const [i, kier] of [[0, -1], [NU, 1]]) { const u = i / NU, [, , yc] = przekroj(u), c = poz.length / 3, ile = kier > 0 ? 3 : 1;
    for (let q = 0; q < ile; q++) { poz.push(x0 + u * Lb + kier * .004 * Lb, yc * Lb, 0); uv.push(u, .5); }
    if (kier > 0) Object.assign(czubek, { G: c, D: c + 1, M: c + 2 });
    for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j;
      if (kier > 0) { const d1 = dolnyJ(j), d2 = dolnyJ(j + 1); idx.push(a, a + 1, d1 && d2 ? c + 1 : !d1 && !d2 ? c : c + 2); } else idx.push(a + 1, a, c); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const cialo = new THREE.Mesh(geo, matPostaci(teksturaSzczupaka())); cialo.layers.set(POSTACIE); grupa.add(cialo);
  const b0 = geo.attributes.position.array.slice(), n0 = geo.attributes.normal.array.slice();
  // obrys jak u okonia: odwrócona otoczka (tylne ściany odsunięte wzdłuż normalnych) – gruba linia tuszu na sylwetce pod każdym kątem; wspólna geometria = podąża za falą
  const om = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, toneMapped: false }), grO = Lb * .0055;
  om.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed += normalize(normal) * ${grO.toFixed(5)};`); };
  om.customProgramCacheKey = () => 'otoczkaSzcz' + grO.toFixed(5);
  const otoczka = new THREE.Mesh(geo, om); otoczka.layers.set(POSTACIE); otoczka.userData.otoczka = true; cialo.add(otoczka);
  const naPowierzchni = (u, th, wysun = 0) => { const [h, w, yc, n] = przekroj(u), c = Math.cos(th), sn = Math.sin(th), e = 2 / n;
    return new THREE.Vector3(x0 + u * Lb, (yc + (h + wysun) * Math.sign(c) * Math.pow(Math.abs(c), e)) * Lb, (w + wysun) * Math.sign(sn) * Math.pow(Math.abs(sn), e) * Lb); };
  // ---- oczy: kule (tęczówka złota z ciemną obwódką, źrenica, blik) wysoko na bokach głowy, lekko ku przodowi i w górę ----
  const oczy = [], uO = .83, thO = .3 * Math.PI, rO = .0155 * Lb;
  for (const strona of [1, -1]) {
    const o = new THREE.Group(), p = naPowierzchni(uO, strona > 0 ? thO : 2 * Math.PI - thO, -.0075); o.position.copy(p);
    const cvI = document.createElement('canvas'); cvI.width = cvI.height = 128; const gi = cvI.getContext('2d'); gi.fillStyle = lg(gi, 0, 10, 0, 118, [[0, '#fff2a8'], [.5, '#e8bd3a'], [1, '#a56a16']]); gi.fillRect(0, 0, 128, 128);
    const ti = new THREE.CanvasTexture(cvI); ti.colorSpace = THREE.SRGBColorSpace;
    const kula = new THREE.Mesh(new THREE.SphereGeometry(rO, 24, 16), matPostaci(ti)); o.add(kula);
    const obw = new THREE.Mesh(new THREE.TorusGeometry(rO * .98, rO * .16, 8, 32), matPostaci(null, { color: '#241726', emissive: '#241726' })); obw.material.color.set('#241726'); obw.material.userData.jasnosc = .15; o.add(obw);
    const zr = new THREE.Mesh(new THREE.SphereGeometry(rO * .52, 16, 12), matPostaci(null, { emissive: '#0d0910' })); zr.material.color.set('#0d0910'); zr.material.userData.jasnosc = .06; zr.position.z = rO * .62; o.add(zr);
    const bl = new THREE.Mesh(new THREE.SphereGeometry(rO * .15, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); bl.position.set(-rO * .2 * strona, rO * .25, rO * 1.0); o.add(bl);
    // brew (łuk nad okiem, jak u okonia – mina): rurka z tuszu w układzie oka
    const luk = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-rO * 1.15, rO * .95, rO * .35), new THREE.Vector3(0, rO * 1.45, rO * .55), new THREE.Vector3(rO * 1.15, rO * .95, rO * .35));
    const brew = new THREE.Mesh(new THREE.TubeGeometry(luk, 16, rO * .13, 6), matPostaci(null, { emissive: '#241726' })); brew.material.color.set('#241726'); brew.material.userData.jasnosc = .1; o.add(brew);
    // oko patrzy na bok, lekko w przód i w górę (u szczupaka oczy są skierowane częściowo do przodu)
    o.lookAt(o.position.clone().add(new THREE.Vector3(.35, .45, strona))); o.traverse(m => m.layers.set(POSTACIE)); grupa.add(o); oczy.push({ o, zr, z0: zr.position.clone(), strona, brew }); }
  // ---- płetwy ----
  const S = Lb / 1000;   // 1 px rysunku płetwy = 1/1000 długości ciała
  const rysPletwa = (szer, wys, baza, czubki, kolory, plamki = true) => g => {
    pletwaPromienie(g, baza, czubki, lg(g, 0, 0, 0, wys, [[0, kolory[0]], [1, kolory[1]]]), 'rgba(36,23,38,.5)', 2.4);
    if (plamki) { g.save(); g.beginPath(); g.moveTo(...baza[0]); for (const k of czubki) g.lineTo(...k); g.lineTo(...baza[1]); g.closePath(); g.clip(); plamkiPletwy(g, 0, 0, szer, wys, 10); g.restore(); }
    g.beginPath(); g.moveTo(...baza[0]); for (const k of czubki) g.lineTo(...k); g.lineTo(...baza[1]); obrys(g, 5); };
  // ogon (wcięty): płat pionowy za trzonem
  const ogon = platPletwy(200, 280, g => { const pkt = [[196, 112], [140, 82], [56, 18], [16, 6], [34, 70], [72, 140], [34, 210], [16, 274], [56, 262], [140, 198], [196, 168]];
    gladko(g, pkt); wypelnij(g, lg(g, 0, 0, 200, 0, [[0, '#a5572a'], [.45, '#8a7a3a'], [1, '#55682a']])); g.save(); gladko(g, pkt); g.clip();
    for (let i = 0; i < 15; i++) { const a = (-50 + i * 7.1) * D2R; g.beginPath(); g.moveTo(196, 140); g.lineTo(196 - 220 * Math.cos(a), 140 + 190 * Math.sin(a)); obrys(g, 2.4, 'rgba(36,23,38,.42)'); }
    plamkiPletwy(g, 20, 10, 170, 270, 14); for (let k = 0; k < 4; k++) { g.strokeStyle = 'rgba(45,30,15,.3)'; g.lineWidth = 9; g.beginPath(); g.moveTo(150 - k * 34, 20); g.quadraticCurveTo(120 - k * 34, 140, 150 - k * 34, 262); g.stroke(); } g.restore(); gladko(g, pkt); obrys(g, 7); }, S);
  ogon.geometry.translate(-100 * S + 4 * S, 0, 0); const ogonPiw = new THREE.Group(); ogonPiw.position.set(x0 + .004 * Lb, 0, 0); ogonPiw.add(ogon); grupa.add(ogonPiw);
  // grzbietowa i odbytowa: daleko z tyłu, naprzeciw siebie; nasada na powierzchni ciała (pionowe płaty w osi ryby)
  // grzbietowa i odbytowa: daleko z tyłu, naprzeciw siebie; nisko z przodu (prawa strona płata = przód ryby), najwyższe z tyłu, tylny brzeg zaokrąglony
  const czG = [[150, 98], [134, 80], [114, 60], [92, 40], [70, 24], [50, 14], [32, 12], [18, 20], [9, 38], [5, 60], [6, 84], [11, 106]];
  const grzb = platPletwy(160, 120, rysPletwa(160, 120, [[158, 114], [14, 114]], czG, ['rgba(150,80,40,.92)', 'rgba(95,110,45,.96)']), S);
  const gora = u => (przekroj(u)[0] + przekroj(u)[2]) * Lb, dol = u => (przekroj(u)[2] - przekroj(u)[0]) * Lb;
  // nasada płetwy leży na linii grzbietu (nachylona jak grzbiet), lekko zagłębiona w ciele
  const uG = [.1, .25], kG = Math.atan2(gora(uG[1]) - gora(uG[0]), (uG[1] - uG[0]) * Lb);
  grzb.geometry.translate(0, (114 - 120 / 2) * S, 0); grzb.rotation.z = kG; grzb.position.set(x0 + (uG[0] + uG[1]) / 2 * Lb, (gora(uG[0]) + gora(uG[1])) / 2 - .004 * Lb, 0); grzb.scale.x = (uG[1] - uG[0]) * Lb / (144 * S); grupa.add(grzb);
  const czO = [[150, 14], [134, 30], [114, 48], [92, 66], [70, 80], [50, 90], [32, 92], [18, 86], [9, 70], [5, 50], [6, 28], [11, 8]];
  const odbyt = platPletwy(160, 110, rysPletwa(160, 110, [[158, 4], [12, 4]], czO, ['rgba(110,105,50,.95)', 'rgba(170,85,40,.92)']), S);
  const uOd = [.1, .235], kO = Math.atan2(dol(uOd[1]) - dol(uOd[0]), (uOd[1] - uOd[0]) * Lb);
  odbyt.geometry.translate(0, (4 - 110 / 2) * S, 0); odbyt.rotation.z = kO; odbyt.position.set(x0 + (uOd[0] + uOd[1]) / 2 * Lb, (dol(uOd[0]) + dol(uOd[1])) / 2 + .004 * Lb, 0); odbyt.scale.x = (uOd[1] - uOd[0]) * Lb / (146 * S); grupa.add(odbyt);
  // parzyste: brzuszne (połowa ciała, nisko) i piersiowe (tuż za pokrywą, nisko) – płaty odchylone od ciała w dół i w tył
  const parzysta = (u, th, szer, wys, kol, kat) => { const lista = [];
    for (const strona of [1, -1]) {   // wachlarz: nasada w prawym górnym rogu płata (przód, przy ciele), promienie w tył i w dół, brzeg zaokrąglony
      const czP = []; for (let i = 0; i < 9; i++) { const a = (.15 + i * .1) * Math.PI, R = (szer - 14) * (.8 + .25 * Math.sin(i / 8 * Math.PI)); czP.push([szer - 10 - R * Math.cos(a - .1) * .98, 10 + R * Math.sin(a) * (wys - 16) / (szer - 14)]); }
      const m = platPletwy(szer, wys, rysPletwa(szer, wys, [[szer - 6, 8], [szer - 22, 18]], czP.filter(([x, y]) => x > 4 && y > 4 && y < wys - 4), kol, false), S); m.geometry.translate(-(szer / 2 - 8) * S, -(wys / 2 - 10) * S, 0);
      const piw = new THREE.Group(); piw.position.copy(naPowierzchni(u, strona > 0 ? th : 2 * Math.PI - th, -.004)); piw.rotation.set(-strona * kat, 0, -.35); /* odchylone NA ZEWNĄTRZ: lewa i prawa płetwa nie krzyżują się pod brzuchem */ piw.add(m); grupa.add(piw); lista.push(piw); }
    return lista; };
  const brzuch = parzysta(.47, .85 * Math.PI, 120, 90, ['#d8b860', '#d07a3a'], .85), piers = parzysta(.705, .74 * Math.PI, 130, 90, ['rgba(226,190,110,.95)', 'rgba(210,150,80,.9)'], .6);
  // ---- paszcza (atak): żuchwa (dolna część pyska) obraca się w dół wokół zawiasu pod okiem; w środku ciemne gardło, zęby w obu szczękach ----
  const uZ = .82, uK = .856, C0 = Math.cos(.6 * Math.PI), zaw = new THREE.Vector3(x0 + uZ * Lb, przekroj(uZ)[2] * Lb - .01 * Lb, 0), zuchwa = [], usta = new Float32Array(geo.attributes.position.count);
  for (let i = 0; i <= NU; i++) { const u = i / NU; if (u < uZ - .02) continue;
    for (let j = 0; j <= NT; j++) { const k = i * (NT + 1) + j, c = Math.cos(j / NT * Math.PI * 2), w = c < C0 ? sm((u - uZ + .02) / .06) : 0; if (w > 0) zuchwa.push([k, w]);
      const cN = Math.cos((j + (j < NT / 2 ? 1 : -1)) / NT * Math.PI * 2); if ((c >= C0) !== (cN >= C0) || (c < C0 && Math.cos((j - (j < NT / 2 ? 1 : -1)) / NT * Math.PI * 2) >= C0)) usta[k] = u >= uZ + .012 ? 1 : 0; } }   // 24.11: bez pasa skóry w kąciku (czarny klin pod okiem) – kącik to prześwit   // pas na linii pyska: przed kącikiem (u ≥ uK) znika przy otwarciu, za nim zostaje skórą łączącą wargi (kącik pyska)
  zuchwa.push([czubek.D, 1]); usta[czubek.M] = 1;
  geo.setAttribute('aUsta', new THREE.Float32BufferAttribute(usta, 1));
  { const uP = { value: 0 }; cialo.userData.uPasz = uP; const m = cialo.material, wcz = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { if (wcz) wcz(sh, r); sh.uniforms.uPasz = uP;
      sh.vertexShader = 'attribute float aUsta;\nvarying float vUsta;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vUsta = aUsta;');
      sh.vertexShader = sh.vertexShader.replace('varying float vUsta;', 'varying float vUsta;\nvarying float vU;').replace('vUsta = aUsta;', 'vUsta = aUsta; vU = uv.x;');
      sh.fragmentShader = 'uniform float uPasz;\nvarying float vUsta;\nvarying float vU;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n  if (uPasz > .03 && vUsta > .985) discard;\n  if (!gl_FrontFacing && (uPasz < .03 || vU < .85)) discard;')
        .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n  if (!gl_FrontFacing) gl_FragColor.rgb = vec3(.2, .05, .07);'); };   // wnętrze policzków widziane przez szczelinę: ciemne gardło zamiast czarnego tuszu otoczki; otwarta paszcza: rozciągnięty pas między szczękami znika – szczelina przezroczysta, widać zęby
    m.side = THREE.DoubleSide; m.customProgramCacheKey = () => 'paszczaSzczupaka';
    const ow = otoczka.material.onBeforeCompile; otoczka.material.onBeforeCompile = (sh, r) => { ow(sh, r); sh.uniforms.uPasz = uP;
      sh.vertexShader = 'attribute float aUsta;\nvarying float vUsta;\nvarying float vU;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vUsta = aUsta; vU = uv.x;');
      sh.fragmentShader = 'uniform float uPasz;\nvarying float vUsta;\nvarying float vU;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n  if (uPasz > .03 && vUsta > .985) discard;'); };
    otoczka.material.customProgramCacheKey = () => 'otoczkaSzczPaszcza'; }
  const gardlo = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshBasicMaterial({ color: '#4a1018' })); gardlo.material.customProgramCacheKey = () => 'gardloSzczupaka'; gardlo.material.userData.jasnosc = .3; gardlo.scale.set(.085 * Lb, .02 * Lb, .03 * Lb);
  gardlo.position.set(x0 + .91 * Lb, przekroj(.91)[2] * Lb, 0); gardlo.layers.set(POSTACIE); grupa.add(gardlo);
  const zab = new THREE.ConeGeometry(.0042 * Lb, .018 * Lb, 6), bialy = new THREE.MeshLambertMaterial({ color: '#fffaf0', emissive: '#cfc8b8' }), zebyD = new THREE.Group();
  bialy.userData.jasnosc = 1; bialy.customProgramCacheKey = () => 'zebySzczupaka'; zebyD.position.copy(zaw); grupa.add(zebyD);
  const naLinii = (u, dc) => { const [h, w, yc, n] = przekroj(u), c = C0 + dc, e = 2 / n, sn = Math.sqrt(1 - c * c); return [(yc - h * Math.pow(-c, e)) * Lb, w * Math.pow(sn, e) * Lb * 1.0]; };   // punkt na linii pyska (z boku)
  // zęby (wg budowy szczupaka): na żuchwie rząd dużych, zakrzywionych kłów różnej długości, w górnej szczęce drobniejsze,
  // na podniebieniu pasy małych zębów – wszystkie pochylone do tyłu, ku gardłu (ofiara nie może się wycofać)
  const zab2 = new THREE.ConeGeometry(.0034 * Lb, .011 * Lb, 5), KLY = [1, 1.5, 1.1, 1.75, 1.2, 1.6, 1.05, 1.4, .95];
  for (let i = 0; i < 9; i++) { const u = .889 + i * .0122, [yD, zD] = naLinii(u, -.06), [yG, zG] = naLinii(u, .06), xs = x0 + u * Lb + Lb * .012 * sm((u - .9) / .1) * .3;
    for (const sg of [1, -1]) { const zg = new THREE.Mesh(zab, bialy); zg.scale.set(1, KLY[i], 1); zg.position.set(xs - zaw.x, yD - zaw.y + .004 * Lb * KLY[i], sg * zD); zg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-.5, .82, -sg * .28).normalize()); zg.layers.set(POSTACIE); zebyD.add(zg);
      const zgG = new THREE.Mesh(zab2, bialy); zgG.position.set(xs, yG - .003 * Lb, sg * zG); zgG.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-.5, -.82, -sg * .28).normalize()); zgG.layers.set(POSTACIE); grupa.add(zgG); zgG.userData.zabG = 1;
      if (i % 2 === 0 && i >= 2 && i < 8) { const zp = new THREE.Mesh(zab2, bialy), [, wP, ycP] = przekroj(u); zp.scale.setScalar(.8); zp.position.set(xs - .006 * Lb, yG - .001 * Lb, sg * wP * Lb * .55); zp.quaternion.copy(zgG.quaternion); zp.layers.set(POSTACIE); grupa.add(zp); zp.userData.zabG = 1; } } }
  let pasz = 0, tPasz;
  grupa.traverse(o => { if (o.isMesh) { o.renderOrder = kb; } });
  const faza = (globalThis.losuj ?? Math.random)() * 6;
  // ruch: fala boczna (w osi z) narastająca ku ogonowi – przód ciała sztywny (szczupak); płetwy i ogon podążają za falą
  const anim = (t, st = {}) => {
    const w = 6.5 * (st.tempo ?? 1), ph = faza, A = Lb * .045;
    const es = st.esowanie ?? 0;   // S-start (atak szczupaka): ciało wygięte w „S” tuż przed zrywem (Webb i Skadsen 1980; Schriefer i Hale 2004)
    const luk = st.luk ?? 0, zwis = st.zwis ?? 0;   // luk: ciało wygięte w łuk na bok (ryba w siatce, na macie); zwis: ogon opada (ryba trzymana w rękach)
    const fala = u => A * Math.pow(Math.max(0, 1 - u / .75), 2) * Math.sin(w * t + ph - (1 - u) * 3) * (1 - .7 * es)
      + (es > 0 && u < .86 ? es * Lb * .07 * Math.sin(2 * Math.PI * (.86 - u) / .86) * Math.sqrt((.86 - u) / .86) : 0) + luk * Lb * .1 * (1 - Math.pow((u - .5) / .5, 2));
    const opad = u => -zwis * Lb * .1 * Math.pow(Math.max(0, .55 - u) / .55, 2);
    const P = geo.attributes.position.array;
    for (let i = 0; i <= NU; i++) { const u = i / NU, dz = fala(u), dy = opad(u); for (let j = 0; j <= NT; j++) { const k = (i * (NT + 1) + j) * 3; P[k + 2] = b0[k + 2] + dz; P[k + 1] = b0[k + 1] + dy; } }
    // paszcza: płynne otwieranie (0..1), żuchwa obraca się wokół zawiasu w płaszczyźnie xy
    { const cel = typeof st.paszcza === 'number' ? st.paszcza : st.paszcza ? 1 : 0, dt = tPasz === undefined ? 1 : t - tPasz; tPasz = t;   // płynnie, ok. 0,15 s na otwarcie; przy skoku czasu (kadr makiety) od razu
      pasz = dt <= 0 || dt > .2 ? cel : pasz + Math.sign(cel - pasz) * Math.min(Math.abs(cel - pasz), dt / (st.paszczaCzas ?? .15)); }   // paszczaCzas: czas pełnego otwarcia (atak: ok. 0,05 s jak u prawdziwego szczupaka)
    const ka = -.55 * pasz;
    if (pasz > .002) for (const [k, w] of zuchwa) { const x = b0[k * 3] - zaw.x, y = b0[k * 3 + 1] - zaw.y, a2 = ka * w, ca = Math.cos(a2), sa = Math.sin(a2); P[k * 3] = zaw.x + x * ca - y * sa; P[k * 3 + 1] = zaw.y + x * sa + y * ca; }
    else for (const [k] of zuchwa) { P[k * 3] = b0[k * 3]; P[k * 3 + 1] = b0[k * 3 + 1]; }
    zebyD.rotation.z = ka; zebyD.visible = pasz > .05; gardlo.visible = false; grupa.children.forEach(o => { if (o.userData.zabG) o.visible = pasz > .05; }); cialo.userData.uPasz.value = pasz; grupa.children.forEach(o => { if (o.geometry === zab && o.parent === grupa) o.visible = pasz > .05; });
    geo.attributes.position.needsUpdate = true;
    const dzO = fala(0), kat = Math.atan2(fala(.02) - fala(0), .02 * Lb);
    ogonPiw.position.z = dzO; ogonPiw.rotation.y = kat * 1.6 + .25 * Math.sin(w * t + ph - 3.3) * (st.ogon ?? 1);
    if (ogonPiw.userData.y0 === undefined) ogonPiw.userData.y0 = ogonPiw.position.y; ogonPiw.position.y = ogonPiw.userData.y0 + opad(0); ogonPiw.rotation.z = -Math.atan2(opad(.03) - opad(0), .03 * Lb) * 1.2;   // ogon za zwisającym ciałem
    odbyt.position.y = (odbyt.userData.y0 ??= odbyt.position.y) + opad(.17); grzb.position.y = (grzb.userData.y0 ??= grzb.position.y) + opad(.17);
    grzb.position.z = fala(.17); odbyt.position.z = fala(.17); grzb.rotation.y = odbyt.rotation.y = kat * .8;
    brzuch.forEach((p, i) => { p.position.z = naPowierzchni(.47, i ? 2 * Math.PI - .85 * Math.PI : .85 * Math.PI, -.004).z + fala(.47); p.rotation.y = .25 * Math.sin(w * .45 * t + ph + i); });
    piers.forEach((p, i) => { p.rotation.y = (p.userData.wychyl ?? .35) * Math.sin(w * .5 * t + ph + i * 1.5); });
    const ex = st.patrz ? st.patrz[0] : 4 * Math.sin(t * .6 + ph), ey = st.patrz ? st.patrz[1] : 2 * Math.sin(t * .9 + ph);
    // oba oczy patrzą w tę samą stronę: przesunięcie w przód ryby jest w lewym oku lustrzane (układ oka odbity)
    oczy.forEach(({ zr, z0, strona, brew }) => { zr.position.set(z0.x + ex * .0012 * Lb * strona, z0.y + ey * .0012 * Lb, z0.z);
      const mina = st.mina || minaStala; brew.rotation.z = strona * (mina === 'czujny' ? -.32 : mina === 'zdziwiony' ? .18 : 0); brew.position.y = (mina === 'zdziwiony' ? .25 : mina === 'czujny' ? -.12 : 0) * rO; });
  };
  grupa.userData.okon = { anim, wys };
  return grupa;
}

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
export const narzedzia = { gladko, obrys, wypelnij, lg, czesc, odmiany, zloz, nowyNumer: () => 100 + (licznikPostaci++ % 40) * 12 };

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
export function stworzOkonia3D({ wys = .6, mina = 'spokojny' } = {}) {
  const minaStala = mina, przekroj = profilRyby(OKON3D_PRZEKROJE);
  const TL = wys * 1.7, Lb = TL * .8, x0 = -Lb * .5, kb = 100 + (licznikPostaci++ % 40) * 12;
  const grupa = new THREE.Group(), NU = 110, NT = 56;
  const poz = [], uv = [], idx = [];
  for (let i = 0; i <= NU; i++) { const u = i / NU, [h, w, yc, n] = przekroj(u);
    for (let j = 0; j <= NT; j++) { const th = j / NT * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th), e = 2 / n;
      poz.push(x0 + u * Lb, (yc + h * Math.sign(c) * Math.pow(Math.abs(c), e)) * Lb, w * Math.sign(sn) * Math.pow(Math.abs(sn), e) * Lb);
      uv.push(u, 1 - (th <= Math.PI ? th / Math.PI : 2 - th / Math.PI)); } }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j, b = a + NT + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  for (const [i, kier] of [[0, -1], [NU, 1]]) { const u = i / NU, [, , yc] = przekroj(u), c = poz.length / 3; poz.push(x0 + u * Lb + kier * .004 * Lb, yc * Lb, 0); uv.push(u, .5);
    for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j; if (kier > 0) idx.push(a, a + 1, c); else idx.push(a + 1, a, c); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const cialo = new THREE.Mesh(geo, matPostaci(teksturaOkonia())); cialo.layers.set(POSTACIE); grupa.add(cialo);
  const b0 = geo.attributes.position.array.slice();
  const om = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, toneMapped: false }), grO = Lb * .007;
  om.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed += normalize(normal) * ${grO.toFixed(5)};`); };
  om.customProgramCacheKey = () => 'otoczkaOkon3' + grO.toFixed(5);
  const otoczka = new THREE.Mesh(geo, om); otoczka.layers.set(POSTACIE); otoczka.userData.otoczka = true; cialo.add(otoczka);
  const naPowierzchni = (u, th, wysun = 0) => { const [h, w, yc, n] = przekroj(u), c = Math.cos(th), sn = Math.sin(th), e = 2 / n;
    return new THREE.Vector3(x0 + u * Lb, (yc + (h + wysun) * Math.sign(c) * Math.pow(Math.abs(c), e)) * Lb, (w + wysun) * Math.sign(sn) * Math.pow(Math.abs(sn), e) * Lb); };
  // oczy: duże, złotopomarańczowe, wysoko na bokach głowy
  const oczy = [], uO = .9, thO = .36 * Math.PI, rO = .036 * Lb;
  for (const strona of [1, -1]) {
    const o = new THREE.Group(); o.position.copy(naPowierzchni(uO, strona > 0 ? thO : 2 * Math.PI - thO, -.012));
    const cvI = document.createElement('canvas'); cvI.width = cvI.height = 128; const gi = cvI.getContext('2d'); gi.fillStyle = lg(gi, 0, 10, 0, 118, [[0, '#ffe07a'], [.6, '#f4a53a'], [1, '#c4621d']]); gi.fillRect(0, 0, 128, 128);
    const ti = new THREE.CanvasTexture(cvI); ti.colorSpace = THREE.SRGBColorSpace;
    o.add(new THREE.Mesh(new THREE.SphereGeometry(rO, 24, 16), matPostaci(ti)));
    const obw = new THREE.Mesh(new THREE.TorusGeometry(rO * .98, rO * .14, 8, 32), matPostaci(null, { color: '#241726', emissive: '#241726' })); obw.material.color.set('#241726'); obw.material.userData.jasnosc = .15; o.add(obw);
    const zr = new THREE.Mesh(new THREE.SphereGeometry(rO * .55, 16, 12), matPostaci(null, { emissive: '#0d0910' })); zr.material.color.set('#0d0910'); zr.material.userData.jasnosc = .06; zr.position.z = rO * .6; o.add(zr);
    const bl = new THREE.Mesh(new THREE.SphereGeometry(rO * .16, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); bl.position.set(-rO * .2 * strona, rO * .25, rO * 1.0); o.add(bl);
    const luk = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-rO * 1.15, rO * .95, rO * .35), new THREE.Vector3(0, rO * 1.45, rO * .55), new THREE.Vector3(rO * 1.15, rO * .95, rO * .35));
    const brew = new THREE.Mesh(new THREE.TubeGeometry(luk, 16, rO * .13, 6), matPostaci(null, { emissive: '#241726' })); brew.material.color.set('#241726'); brew.material.userData.jasnosc = .1; o.add(brew);
    o.lookAt(o.position.clone().add(new THREE.Vector3(.15, .1, strona))); o.traverse(m => m.layers.set(POSTACIE)); grupa.add(o); oczy.push({ o, zr, z0: zr.position.clone(), strona, brew }); }
  // płetwy (canvas: x w prawo = przód ryby)
  const S = Lb / 1000;
  const gora = u => (przekroj(u)[0] + przekroj(u)[2]) * Lb, dol = u => (przekroj(u)[2] - przekroj(u)[0]) * Lb;
  const naGrzbiet = (m, u0, u1, yBaz, wysPl, dlBaz, znak) => { const k = Math.atan2((znak > 0 ? gora(u1) - gora(u0) : dol(u1) - dol(u0)), (u1 - u0) * Lb);
    m.geometry.translate(0, (yBaz - wysPl / 2) * S, 0); m.rotation.z = k; m.position.set(x0 + (u0 + u1) / 2 * Lb, (znak > 0 ? (gora(u0) + gora(u1)) / 2 - .006 * Lb : (dol(u0) + dol(u1)) / 2 + .006 * Lb), 0);
    m.scale.x = (u1 - u0) * Lb / (dlBaz * S); grupa.add(m); return m; };
  // 1. grzbietowa kolczasta: 14 kolców, najwyższa w przedniej części, czarna plama z tyłu
  const kol = []; for (let i = 0; i < 14; i++) { const t = i / 13, bx = 14 + t * 300, h = 190 * Math.pow(Math.sin(Math.PI * (.1 + .82 * t)), .6) * (.6 + .4 * t); kol.push([bx + 10, 206 - h]); }
  const grzb1 = platPletwy(330, 215, g => { const baza = [[12, 206], [316, 206]];
    // błona sięga ok. 80% kolca – wystające ostre końce kolców (cecha okonia)
    const blona = kol.map(([x, y]) => [x - 2, 206 - (206 - y) * .8]);
    pletwaPromienie(g, baza, blona, lg(g, 0, 20, 0, 206, [[0, 'rgba(150,150,110,.93)'], [1, 'rgba(110,118,60,.96)']]), INK, 3.6);
    g.save(); g.beginPath(); g.moveTo(...baza[0]); for (const k of blona) g.lineTo(...k); g.lineTo(...baza[1]); g.closePath(); g.clip(); g.beginPath(); g.ellipse(50, 150, 50, 52, -.2, 0, 7); wypelnij(g, '#120c14'); g.restore();
    g.beginPath(); g.moveTo(...baza[0]); for (const k of blona) g.lineTo(...k); g.lineTo(...baza[1]); obrys(g, 6);
    for (let i = 0; i < kol.length; i++) { const t = i / 13, bx = 14 + t * 300; g.beginPath(); g.moveTo(bx + 4, 200); g.lineTo(...kol[i]); obrys(g, 8); g.beginPath(); g.moveTo(bx + 4, 200); g.lineTo(...kol[i]); obrys(g, 3.6, '#e4dcb0'); } }, S);
  naGrzbiet(grzb1, .41, .73, 206, 215, 304, 1);
  // 2. grzbietowa miękka
  const cz2 = [[30, 40], [62, 20], [100, 14], [140, 22], [178, 46]];
  const grzb2 = platPletwy(200, 130, g => { pletwaPromienie(g, [[14, 120], [190, 120]], cz2, lg(g, 0, 10, 0, 120, [[0, 'rgba(190,175,95,.93)'], [1, 'rgba(120,128,55,.96)']])); g.beginPath(); g.moveTo(14, 120); for (const k of cz2) g.lineTo(...k); g.lineTo(190, 120); obrys(g, 6); }, S);
  naGrzbiet(grzb2, .17, .39, 120, 130, 176, 1);
  // odbytowa (pomarańczowoczerwona)
  const czA = [[30, 100], [60, 116], [96, 112], [130, 92], [160, 60]];
  const odbyt = platPletwy(180, 130, g => { pletwaPromienie(g, [[14, 10], [170, 10]], czA, lg(g, 0, 10, 0, 120, [[0, '#f08a3c'], [1, '#e2452a']])); g.beginPath(); g.moveTo(14, 10); for (const k of czA) g.lineTo(...k); g.lineTo(170, 10); obrys(g, 6); }, S);
  naGrzbiet(odbyt, .17, .33, 10, 130, 156, -1);
  // ogon: lekko wcięty, oliwkowy przechodzący w pomarańcz u dołu
  const ogon = platPletwy(220, 300, g => { const pkt = [[216, 122], [150, 90], [60, 20], [18, 10], [40, 80], [70, 150], [40, 220], [18, 290], [60, 280], [150, 210], [216, 178]];
    gladko(g, pkt); wypelnij(g, lg(g, 0, 0, 0, 300, [[0, '#9b8a3c'], [.5, '#c8a046'], [.8, '#e0743a'], [1, '#d6512c']])); g.save(); gladko(g, pkt); g.clip();
    for (let i = 0; i < 13; i++) { const a = (-50 + i * 8.3) * D2R; g.beginPath(); g.moveTo(216, 150); g.lineTo(216 - 230 * Math.cos(a), 150 + 200 * Math.sin(a)); obrys(g, 3, 'rgba(36,23,38,.45)'); } g.restore(); gladko(g, pkt); obrys(g, 7); }, S);
  ogon.geometry.translate(-110 * S + 6 * S, 0, 0); const ogonPiw = new THREE.Group(); ogonPiw.position.set(x0 + .006 * Lb, przekroj(0)[2] * Lb, 0); ogonPiw.add(ogon); grupa.add(ogonPiw);
  // parzyste: piersiowe (za pokrywą, na boku) i brzuszne (pod piersiowymi – położenie piersiowe), czerwone
  const parzysta = (u, th, szer, wys, kolory, kat) => { const lista = [];
    for (const strona of [1, -1]) { const czP = []; for (let i = 0; i < 8; i++) { const a = (.15 + i * .11) * Math.PI, R = (szer - 14) * (.82 + .2 * Math.sin(i / 7 * Math.PI)); czP.push([szer - 10 - R * Math.cos(a - .1) * .98, 10 + R * Math.sin(a) * (wys - 16) / (szer - 14)]); }
      const m = platPletwy(szer, wys, g => { const kk = czP.filter(([x, y]) => x > 4 && y > 4 && y < wys - 4); pletwaPromienie(g, [[szer - 6, 8], [szer - 22, 18]], kk, lg(g, 0, 0, 0, wys, [[0, kolory[0]], [1, kolory[1]]]), 'rgba(36,23,38,.5)', 2.4); g.beginPath(); g.moveTo(szer - 6, 8); for (const k of kk) g.lineTo(...k); g.lineTo(szer - 22, 18); obrys(g, 5); }, S);
      m.geometry.translate(-(szer / 2 - 8) * S, -(wys / 2 - 10) * S, 0);
      const piw = new THREE.Group(); piw.position.copy(naPowierzchni(u, strona > 0 ? th : 2 * Math.PI - th, -.004)); piw.rotation.set(-strona * kat, 0, -.35); piw.add(m); grupa.add(piw); lista.push(piw); }
    return lista; };
  const piers = parzysta(.76, .6 * Math.PI, 150, 110, ['rgba(244,200,110,.9)', 'rgba(230,150,70,.85)'], .5);
  const brzuch = parzysta(.7, .9 * Math.PI, 130, 100, ['#f2a040', '#e2452a'], .7);
  // ---- paszcza (atak): żuchwa obraca się w dół wokół zawiasu pod okiem, w środku ciemne gardło (jak w szczupaku 3D).
  // Okoń ma paszczę końcową, dość dużą (sięga pod oko), z drobnymi ząbkami szczotkowatymi – z daleka niewidocznymi, więc bez zębów (FishBase, Wikipedia).
  const uZ = .845, uK = .875, C0 = Math.cos(.57 * Math.PI), zaw = new THREE.Vector3(x0 + uZ * Lb, przekroj(uZ)[2] * Lb - .015 * Lb, 0), zuchwa = [], usta = new Float32Array(geo.attributes.position.count);
  for (let i = 0; i <= NU; i++) { const u = i / NU; if (u < uZ - .02) continue;
    for (let j = 0; j <= NT; j++) { const k = i * (NT + 1) + j, c = Math.cos(j / NT * Math.PI * 2), w = c < C0 ? sm((u - uZ + .02) / .06) : 0; if (w > 0) zuchwa.push([k, w]);
      const cN = Math.cos((j + (j < NT / 2 ? 1 : -1)) / NT * Math.PI * 2); if ((c >= C0) !== (cN >= C0) || (c < C0 && Math.cos((j - (j < NT / 2 ? 1 : -1)) / NT * Math.PI * 2) >= C0)) usta[k] = u >= uK ? 1 : 0; } }   // pas na linii pyska: przed kącikiem znika przy otwarciu, za nim zostaje skórą kącika
  usta[(NU + 1) * (NT + 1) + 1] = 1;   // środek czubka pyska
  for (let j = 0; j <= NT; j++) usta[NU * (NT + 1) + j] = 1;   // przedni pierścień: zaślepka czubka znika przy otwarciu (inaczej rozciąga się w jasny klin między szczękami)
  geo.setAttribute('aUsta', new THREE.Float32BufferAttribute(usta, 1));
  { const uP = { value: 0 }; cialo.userData.uPasz = uP; const m = cialo.material, wcz = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { if (wcz) wcz(sh, r); sh.uniforms.uPasz = uP;
      sh.vertexShader = 'attribute float aUsta;\nvarying float vUsta;\nvarying float vU;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vUsta = aUsta; vU = uv.x;');
      sh.fragmentShader = 'uniform float uPasz;\nvarying float vUsta;\nvarying float vU;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n  if (uPasz > .03 && vUsta > .985) discard;\n  if (!gl_FrontFacing && (uPasz < .03 || vU < .8)) discard;')
        .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n  if (!gl_FrontFacing) gl_FragColor.rgb = vec3(.36, .1, .12);'); };   // wnętrze pyska widziane przez szczelinę: ciemne gardło
    m.side = THREE.DoubleSide; m.customProgramCacheKey = () => 'paszczaOkonia3D';
    const ow = om.onBeforeCompile; om.onBeforeCompile = (sh, r) => { ow(sh, r); sh.uniforms.uPasz = uP;
      sh.vertexShader = 'attribute float aUsta;\nvarying float vUsta;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vUsta = aUsta;');
      sh.fragmentShader = 'uniform float uPasz;\nvarying float vUsta;\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n  if (uPasz > .03 && vUsta > .985) discard;'); };
    om.customProgramCacheKey = () => 'otoczkaOkon3Paszcza' + grO.toFixed(5); }
  // gardło: ciemne wnętrze pyska między szczękami – z boku nie prześwituje tło przez rozchylone szczęki
  // klin w płaszczyźnie środkowej głowy: zawias – czubek górnej szczęki – czubek żuchwy (wierzchołki liczone co klatkę)
  const gGeo = new THREE.BufferGeometry(); gGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3)); gGeo.setIndex([0, 1, 2, 0, 2, 3]);
  const gardlo = new THREE.Mesh(gGeo, new THREE.MeshBasicMaterial({ color: '#4a1018', side: THREE.DoubleSide })); gardlo.material.userData.jasnosc = .3; gardlo.material.customProgramCacheKey = () => 'gardloOkonia3D'; gardlo.frustumCulled = false;
  const gTyl = new THREE.Vector3(zaw.x - .03 * Lb, zaw.y + .01 * Lb, 0), gGora = new THREE.Vector3(x0 + Lb * .99, -.008 * Lb, 0), gDol = new THREE.Vector3(x0 + Lb * .99, -.02 * Lb, 0);
  gardlo.layers.set(POSTACIE); gardlo.visible = false; grupa.add(gardlo);
  let pasz = 0, tPasz;
  grupa.traverse(o => { if (o.isMesh) o.renderOrder = kb; });
  const faza = (globalThis.losuj ?? Math.random)() * 6;
  const anim = (t, st = {}) => {
    const w = 7.5 * (st.tempo ?? 1), ph = faza, A = Lb * .04;
    const fala = u => A * Math.pow(Math.max(0, 1 - u / .7), 2) * Math.sin(w * t + ph - (1 - u) * 2.6);
    const P = geo.attributes.position.array;
    for (let i = 0; i <= NU; i++) { const dz = fala(i / NU); for (let j = 0; j <= NT; j++) { const k = (i * (NT + 1) + j) * 3; P[k + 2] = b0[k + 2] + dz; } }
    // paszcza: płynnie 0..1 (st.paszczaCzas – czas pełnego otwarcia; atak ok. 0,05 s), żuchwa obraca się wokół zawiasu w płaszczyźnie xy
    { const cel = typeof st.paszcza === 'number' ? st.paszcza : st.paszcza ? 1 : 0, dt = tPasz === undefined ? 1 : t - tPasz; tPasz = t;
      pasz = dt <= 0 || dt > .2 ? cel : pasz + Math.sign(cel - pasz) * Math.min(Math.abs(cel - pasz), dt / (st.paszczaCzas ?? .15)); }
    const ka = -.72 * pasz;
    if (pasz > .002) for (const [k, wg] of zuchwa) { const x = b0[k * 3] - zaw.x, y = b0[k * 3 + 1] - zaw.y, a2 = ka * wg, ca = Math.cos(a2), sa = Math.sin(a2); P[k * 3] = zaw.x + x * ca - y * sa; P[k * 3 + 1] = zaw.y + x * sa + y * ca; }
    else for (const [k] of zuchwa) { P[k * 3] = b0[k * 3]; P[k * 3 + 1] = b0[k * 3 + 1]; }
    cialo.userData.uPasz.value = pasz;
    // gardło wypełnia klin między szczękami (środek klina leży na dwusiecznej kąta otwarcia)
    // decyzja użytkownika: z boku przez otwartą paszczę ma być PRZEŚWIT (przezroczysty), nie czarny klin – gardło tylko jako ciemne wnętrze policzków (tył ścianek)
    gardlo.visible = false; if (gardlo.visible) { const ca = Math.cos(ka), sa = Math.sin(ka), x = gDol.x - zaw.x, y = gDol.y - zaw.y, pa = gGeo.attributes.position.array;
      const d = [zaw.x + x * ca - y * sa, zaw.y + x * sa + y * ca];   // czubek żuchwy po obrocie
      pa.set([gTyl.x, gTyl.y, 0, gGora.x, gGora.y, 0, d[0], d[1], 0, zaw.x, zaw.y - .01 * Lb, 0]); gGeo.attributes.position.needsUpdate = true; }
    geo.attributes.position.needsUpdate = true;
    const kat = Math.atan2(fala(.02) - fala(0), .02 * Lb);
    ogonPiw.position.z = fala(0); ogonPiw.rotation.y = kat * 1.6 + .22 * Math.sin(w * t + ph - 3) * (st.ogon ?? 1);
    grzb2.position.z = odbyt.position.z = fala(.25); grzb2.rotation.y = odbyt.rotation.y = kat * .6; grzb1.position.z = fala(.57);
    if (st.kolce !== undefined) grzb1.scale.y = .55 + .45 * st.kolce;
    piers.forEach((p, i) => { p.rotation.y = (p.userData.wychyl ?? .35) * Math.sin(w * .5 * t + ph + i * 1.5); });
    brzuch.forEach((p, i) => { p.rotation.y = .2 * Math.sin(w * .45 * t + ph + i); });
    const ex = st.patrz ? st.patrz[0] : 4 * Math.sin(t * .6 + ph), ey = st.patrz ? st.patrz[1] : 2 * Math.sin(t * .9 + ph);
    oczy.forEach(({ zr, z0, strona, brew }) => { zr.position.set(z0.x + ex * .0015 * Lb * strona, z0.y + ey * .0015 * Lb, z0.z);
      const mina = st.mina || minaStala; brew.rotation.z = strona * (mina === 'czujny' ? -.32 : mina === 'zdziwiony' ? .18 : 0); brew.position.y = (mina === 'zdziwiony' ? .3 : mina === 'czujny' ? -.12 : 0) * rO; });
  };
  // anatomia do nakładek (metry w układzie ryby): pęcherz pławny w górnej części jamy ciała, pysk, oko
  grupa.userData.anat = { Lb, pecherz: { x: x0 + .52 * Lb, y: .07 * Lb, w: .4 * Lb, h: .085 * Lb }, pysk: [x0 + Lb * 1.0, -.013 * Lb], oko: [naPowierzchni(uO, thO).x, naPowierzchni(uO, thO).y], oczy };
  grupa.userData.okon = { anim, wys };
  return grupa;
}

// =====================================================================================================
// SANDACZ 3D (Sander lucioperca) – bryła z przekrojów jak okoń 3D. Anatomia (Wikipedia, FishBase): ciało wydłużone, smukłe (wysokość ok. 1/5 długości),
// głowa spiczasta, paszcza duża (sięga pod oko), w szczękach duże kły; oczy duże, „szkliste” (tapetum); dwie płetwy grzbietowe – pierwsza kolczasta,
// obie z rzędami ciemnych plamek; ogon wcięty, plamkowany; grzbiet szarozielony, boki srebrzystoszare z 8–12 ciemnymi poprzecznymi pasami
// (siodłami), brzuch biały; płetwy brzuszne i odbytowa jasne. TL = 3,6 × wys (wys jak u szczupaka).
// =====================================================================================================
const SANDACZ3D_PRZEKROJE = [[0, .034, .016, 0, 2.3], [.04, .038, .018, 0, 2.3], [.1, .05, .024, .002, 2.3], [.2, .07, .033, .006, 2.3], [.32, .088, .041, .01, 2.3],
  [.45, .098, .046, .013, 2.3], [.56, .1, .047, .013, 2.3], [.66, .095, .046, .01, 2.35], [.74, .085, .043, .006, 2.4], [.81, .072, .039, 0, 2.4], [.87, .058, .033, -.005, 2.4],
  [.92, .043, .026, -.009, 2.3], [.96, .028, .018, -.011, 2.2], [1, .008, .006, -.012, 2.2]];   // głowa klinowata: grzbiet głowy opada prawie prosto do spiczastego pyska
// rzędy ciemnych plamek na płetwie (canvas): x od x0 do x1, od podstawy yb w górę, rz rzędów, n plamek w rzędzie
function plamkiRzedy(g, x0, x1, yb, rz, n) { for (let r = 0; r < rz; r++) for (let i = 0; i < n; i++) { const x = x0 + (i + .5 + (r % 2) * .5) * (x1 - x0) / n; g.beginPath(); g.ellipse(x, yb - 18 - r * 34, 6, 5, 0, 0, 7); wypelnij(g, 'rgba(38,40,34,.62)'); } }
function teksturaSandacza() {
  // tekstura dookoła ciała: u (x) 0 trzon ogona → 1 pysk, v (y) 0 grzbiet → .5 bok → 1 brzuch
  const W = 4096, H = 1280, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const X = u => u * W, Y = v => v * H; let z = 7; const los = () => (z = (z * 48271) % 2147483647) / 2147483647;
  // 1. podstawa: przeciwcień – ciemny oliwkowoszary grzbiet, srebrzystoszare boki z lekkim złotawym połyskiem, perłowy brzuch
  g.fillStyle = lg(g, 0, 0, 0, H, [[0, '#26332a'], [.12, '#3f5040'], [.26, '#6c7c66'], [.38, '#98a28c'], [.47, '#b9bea9'], [.56, '#d2d5c6'], [.68, '#e6e7dd'], [.82, '#f3f3ec'], [1, '#fafaf5']]); g.fillRect(0, 0, W, H);
  g.fillStyle = lg(g, 0, Y(.3), 0, Y(.55), [[0, 'rgba(196,182,110,0)'], [.5, 'rgba(196,182,110,.16)'], [1, 'rgba(196,182,110,0)']]); g.fillRect(0, Y(.3), W, Y(.25));   // złotawy połysk pod linią boczną
  // 2. pasy (siodła): 10, nieregularne, z poszarpanymi brzegami (szum), miejscami przerwane, gasną poniżej linii bocznej
  { const pc = document.createElement('canvas'); pc.width = W; pc.height = H; const gp = pc.getContext('2d');   // pasy na osobnym płótnie, potem lekko rozmyte (miękkie brzegi)
  for (let i = 0; i < 10; i++) { const u = .1 + i * .072, xc = X(u), w = (.014 + .006 * Math.sin(i * 2.3)) * W, dl = Y(.56 + .07 * Math.sin(i * 1.7)), prz = Y(.3 + .06 * Math.cos(i * 2.9));
    for (let y = 0; y < dl; y += 6) { if (Math.abs(y - prz) < Y(.025)) continue; const k = 1 - y / dl, sz = w * (.9 + .08 * Math.sin(y * .011 + i) + .22 * (los() - .5)) * (.55 + .45 * k), dx = 14 * Math.sin(y * .006 + i * 3) + 4 * (los() - .5);
      gp.fillStyle = `rgba(30,36,28,${(.5 * Math.pow(k, .7)).toFixed(3)})`; gp.fillRect(xc - sz + dx, y, sz * 2, 6); } }
  g.filter = 'blur(7px)'; g.drawImage(pc, 0, 0); g.filter = 'none'; }
  // 3. łuski ctenoidalne: rzędy nachodzących łusek (ciemniejszy brzeg, jaśniejszy środek), mniejsze ku głowie i ku brzuchowi
  for (let r = 0, y = 4; y < H; r++) { const v = y / H, sz = 15 - 5 * Math.abs(v - .4); 
    for (let x = (r % 2) * sz; x < X(.84); x += sz * 1.6) { const u = x / W, s2 = sz * (u > .74 ? .8 : 1), a = .2 * (1 - Math.max(0, v - .55) * 1.8);
      if (a <= .02) continue; g.strokeStyle = `rgba(24,32,22,${a.toFixed(3)})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, s2, .25, Math.PI - .25); g.stroke();
      g.strokeStyle = `rgba(255,255,245,${(a * .55).toFixed(3)})`; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y - 2, s2 * .8, .6, Math.PI - .6); g.stroke(); }
    y += sz * .95; }
  // 4. drobne ciemne cętki na grzbiecie i górnej części boków
  for (let i = 0; i < 900; i++) { const u = los() * .86, v = Math.pow(los(), 1.6) * .42; g.fillStyle = `rgba(28,34,26,${(.15 + .3 * los()) * (1 - v / .45)})`; g.beginPath(); g.ellipse(X(u), Y(v), 3 + 5 * los(), 2 + 3 * los(), los() * 3, 0, 7); g.fill(); }
  // 5. linia boczna: rząd porów (kreski) wzdłuż ciała, łagodnie wznosząca się ku głowie
  const lin = u => Y(.47 - .11 * Math.pow(Math.min(1, u / .8), .8));
  for (let u = .01; u < .8; u += .0045) { g.strokeStyle = 'rgba(36,42,32,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(u), lin(u) - 4); g.lineTo(X(u + .0022), lin(u + .0022) + 4); g.stroke();
    g.strokeStyle = 'rgba(255,255,245,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(u) + 4, lin(u) - 6); g.lineTo(X(u + .0022) + 4, lin(u + .0022) + 2); g.stroke(); }
  // 6. głowa: gładsza, srebrzysta pokrywa skrzelowa z połyskiem, przedpokrywa z ząbkowaną krawędzią, łuski policzka, kość szczękowa, nozdrza
  g.fillStyle = 'rgba(40,46,36,.12)'; g.beginPath(); g.moveTo(X(.815), 0); g.bezierCurveTo(X(.785), Y(.35), X(.785), Y(.7), X(.82), Y(1)); g.lineTo(W, H); g.lineTo(W, 0); g.closePath(); g.fill();
  g.fillStyle = rg(g, X(.835), Y(.6), 10, X(.835), Y(.6), Y(.28), [[0, 'rgba(255,255,250,.35)'], [1, 'rgba(255,255,250,0)']]); g.beginPath(); g.ellipse(X(.835), Y(.6), X(.04), Y(.28), 0, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(X(.82), Y(.1)); g.bezierCurveTo(X(.79), Y(.38), X(.79), Y(.7), X(.825), Y(.95)); g.stroke();   // brzeg pokrywy skrzelowej
  g.strokeStyle = 'rgba(36,23,38,.55)'; g.lineWidth = 6; g.beginPath(); g.moveTo(X(.86), Y(.36)); g.bezierCurveTo(X(.848), Y(.56), X(.85), Y(.72), X(.866), Y(.88)); g.stroke();   // przedpokrywa
  for (let k = 0; k < 9; k++) { const t = k / 8, x = X(.86 - .012 * Math.sin(t * Math.PI)), y = Y(.4 + .46 * t); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 12, y + 6); obrys(g, 3, 'rgba(36,23,38,.45)'); }   // ząbki przedpokrywy
  for (let k = 0; k < 60; k++) { const x = X(.865 + los() * .035), y = Y(.45 + los() * .3); g.strokeStyle = 'rgba(30,34,28,.22)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 6, .3, Math.PI - .3); g.stroke(); }   // drobne łuski policzka
  const yp = Y(.62); g.strokeStyle = INK; g.lineWidth = 24; g.beginPath(); g.moveTo(X(.855), yp + 28); g.bezierCurveTo(X(.91), yp + 12, X(.96), yp - 4, X(1), yp - 12); g.stroke();   // szczelina paszczy
  g.fillStyle = 'rgba(205,214,206,.5)'; g.beginPath(); g.moveTo(X(.858), yp + 18); g.bezierCurveTo(X(.89), yp - 26, X(.94), yp - 30, X(.97), yp - 18); g.bezierCurveTo(X(.93), yp - 2, X(.89), yp + 10, X(.858), yp + 18); g.fill();   // kość szczękowa (jaśniejszy płat nad paszczą)
  g.strokeStyle = 'rgba(36,23,38,.3)'; g.lineWidth = 5; g.beginPath(); g.moveTo(X(.88), yp + 72); g.bezierCurveTo(X(.93), yp + 60, X(.97), yp + 40, X(1), yp + 24); g.stroke();   // dolna szczęka
  g.fillStyle = INK; g.beginPath(); g.arc(X(.955), Y(.38), 9, 0, 7); g.fill(); g.beginPath(); g.arc(X(.942), Y(.36), 7, 0, 7); g.fill();   // nozdrza
  g.fillStyle = 'rgba(250,246,230,.35)'; g.beginPath(); g.ellipse(X(.985), yp + 6, X(.012), Y(.05), 0, 0, 7); g.fill();   // jaśniejszy czubek pyska
  // 7. przyciemniony grzbiet i jasny połysk w połowie boku
  g.fillStyle = lg(g, 0, 0, 0, Y(.12), [[0, 'rgba(18,22,16,.5)'], [1, 'rgba(18,22,16,0)']]); g.fillRect(0, 0, W, Y(.12));
  g.fillStyle = lg(g, 0, Y(.48), 0, Y(.6), [[0, 'rgba(255,255,250,0)'], [.5, 'rgba(255,255,250,.18)'], [1, 'rgba(255,255,250,0)']]); g.fillRect(0, Y(.48), X(.8), Y(.12));
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}
export function stworzSandacza3D({ wys = .5, mina = 'spokojny' } = {}) {
  const minaStala = mina, przekroj = profilRyby(SANDACZ3D_PRZEKROJE);
  const TL = wys * 3.6, Lb = TL * .84, x0 = -Lb * .5, kb = 100 + (licznikPostaci++ % 40) * 12;
  const grupa = new THREE.Group(), NU = 110, NT = 56;
  const poz = [], uv = [], idx = [];
  for (let i = 0; i <= NU; i++) { const u = i / NU, [h, w, yc, n] = przekroj(u);
    for (let j = 0; j <= NT; j++) { const th = j / NT * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th), e = 2 / n;
      poz.push(x0 + u * Lb, (yc + h * Math.sign(c) * Math.pow(Math.abs(c), e)) * Lb, w * Math.sign(sn) * Math.pow(Math.abs(sn), e) * Lb);
      uv.push(u, 1 - (th <= Math.PI ? th / Math.PI : 2 - th / Math.PI)); } }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j, b = a + NT + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  for (const [i, kier] of [[0, -1], [NU, 1]]) { const u = i / NU, [, , yc] = przekroj(u), c = poz.length / 3; poz.push(x0 + u * Lb + kier * .004 * Lb, yc * Lb, 0); uv.push(u, .5);
    for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j; if (kier > 0) idx.push(a, a + 1, c); else idx.push(a + 1, a, c); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const cialo = new THREE.Mesh(geo, matPostaci(teksturaSandacza())); cialo.layers.set(POSTACIE); grupa.add(cialo);
  const b0 = geo.attributes.position.array.slice();
  const om = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, toneMapped: false }), grO = Lb * .0055;
  om.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n  transformed += normalize(normal) * ${grO.toFixed(5)};`); };
  om.customProgramCacheKey = () => 'otoczkaSand3' + grO.toFixed(5);
  const otoczka = new THREE.Mesh(geo, om); otoczka.layers.set(POSTACIE); otoczka.userData.otoczka = true; cialo.add(otoczka);
  const naPowierzchni = (u, th, wysun = 0) => { const [h, w, yc, n] = przekroj(u), c = Math.cos(th), sn = Math.sin(th), e = 2 / n;
    return new THREE.Vector3(x0 + u * Lb, (yc + (h + wysun) * Math.sign(c) * Math.pow(Math.abs(c), e)) * Lb, (w + wysun) * Math.sign(sn) * Math.pow(Math.abs(sn), e) * Lb); };
  // oczy: duże, „szkliste” (warstwa odblaskowa tapetum – srebrzystobiałe), wysoko na bokach głowy
  const oczy = [], uO = .895, thO = .3 * Math.PI, rO = .022 * Lb;   // oczy duże jak na rybę, ale osadzone w głowie (nie wystają z obrysu z przodu)
  for (const strona of [1, -1]) {
    const o = new THREE.Group(); o.position.copy(naPowierzchni(uO, strona > 0 ? thO : 2 * Math.PI - thO, -.0105));
    const cvI = document.createElement('canvas'); cvI.width = cvI.height = 128; const gi = cvI.getContext('2d'); gi.fillStyle = lg(gi, 0, 10, 0, 118, [[0, '#fbfcf8'], [.45, '#dde4e2'], [.8, '#aab6b4'], [1, '#7d8a88']]); gi.fillRect(0, 0, 128, 128);
    const ti = new THREE.CanvasTexture(cvI); ti.colorSpace = THREE.SRGBColorSpace;
    o.add(new THREE.Mesh(new THREE.SphereGeometry(rO, 24, 16), matPostaci(ti)));
    const obw = new THREE.Mesh(new THREE.TorusGeometry(rO * .98, rO * .14, 8, 32), matPostaci(null, { color: '#241726', emissive: '#241726' })); obw.material.color.set('#241726'); obw.material.userData.jasnosc = .15; o.add(obw);
    const zr = new THREE.Mesh(new THREE.SphereGeometry(rO * .5, 16, 12), matPostaci(null, { emissive: '#0d0910' })); zr.material.color.set('#0d0910'); zr.material.userData.jasnosc = .06; zr.position.z = rO * .6; o.add(zr);
    const bl = new THREE.Mesh(new THREE.SphereGeometry(rO * .16, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); bl.position.set(-rO * .2 * strona, rO * .25, rO * 1.0); o.add(bl);
    const luk = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-rO * 1.15, rO * .95, rO * .35), new THREE.Vector3(0, rO * 1.45, rO * .55), new THREE.Vector3(rO * 1.15, rO * .95, rO * .35));
    const brew = new THREE.Mesh(new THREE.TubeGeometry(luk, 16, rO * .13, 6), matPostaci(null, { emissive: '#241726' })); brew.material.color.set('#241726'); brew.material.userData.jasnosc = .1; o.add(brew);
    brew.visible = false;   // sandacz bez brwi (z przodu wyglądały jak rogi)
    o.lookAt(o.position.clone().add(new THREE.Vector3(.15, .1, strona))); o.traverse(m => m.layers.set(POSTACIE)); grupa.add(o); oczy.push({ o, zr, z0: zr.position.clone(), strona, brew }); }
  // płetwy (canvas: x w prawo = przód ryby)
  const S = Lb / 1250;   // płetwy proporcjonalnie niższe niż u okonia (ciało smukłe)
  const gora = u => (przekroj(u)[0] + przekroj(u)[2]) * Lb, dol = u => (przekroj(u)[2] - przekroj(u)[0]) * Lb;
  const naGrzbiet = (m, u0, u1, yBaz, wysPl, dlBaz, znak) => { const k = Math.atan2((znak > 0 ? gora(u1) - gora(u0) : dol(u1) - dol(u0)), (u1 - u0) * Lb);
    m.geometry.translate(0, (yBaz - wysPl / 2) * S, 0); m.rotation.z = k; m.position.set(x0 + (u0 + u1) / 2 * Lb, (znak > 0 ? (gora(u0) + gora(u1)) / 2 - .006 * Lb : (dol(u0) + dol(u1)) / 2 + .006 * Lb), 0);
    m.scale.x = (u1 - u0) * Lb / (dlBaz * S); grupa.add(m); return m; };
  // 1. grzbietowa kolczasta (13–20 kolców wg FishBase): zaokrąglony wachlarz, najwyższa w przedniej 1/3, błona prawie do końców kolców
  // z płytkimi wcięciami między kolcami, 3 rzędy ciemnych plamek na błonie (bez czarnej plamy okonia)
  const kol = []; for (let i = 0; i < 15; i++) { const t = i / 14, bx = 14 + t * 300, h = 34 + 152 * Math.exp(-Math.pow((t - .74) / (t > .74 ? .15 : .45), 2)); /* pierwsze kolce krótsze, najwyższe 2.–4., potem łagodny spadek ku tyłowi */ kol.push([bx + 6, 206 - h]); }
  const grzb1 = platPletwy(330, 215, g => { const baza = [[12, 206], [318, 206]];
    const kontur = g2 => { g2.beginPath(); g2.moveTo(...baza[0]); g2.lineTo(kol[0][0], 206 - (206 - kol[0][1]) * .95);
      for (let i = 1; i < kol.length; i++) { const [xa, ya] = kol[i - 1], [xb, yb] = kol[i]; g2.quadraticCurveTo((xa + xb) / 2, 206 - (206 - Math.min(ya, yb)) * .84 - 2 + 8, xb, 206 - (206 - yb) * .95); }
      g2.lineTo(...baza[1]); g2.closePath(); };
    kontur(g); wypelnij(g, lg(g, 0, 20, 0, 206, [[0, 'rgba(206,210,198,.93)'], [1, 'rgba(150,160,142,.96)']]));
    g.save(); kontur(g); g.clip(); for (let r = 0; r < 3; r++) for (let i = 0; i < kol.length - 1; i++) { const x = (kol[i][0] + kol[i + 1][0]) / 2, top = 206 - (206 - Math.min(kol[i][1], kol[i + 1][1])) * .8; const y = 196 - (r + .5) * (196 - top) / 3.2; if (y > top + 6) { g.beginPath(); g.ellipse(x, y, 7, 6, 0, 0, 7); wypelnij(g, 'rgba(36,38,32,.66)'); } } g.restore();
    kontur(g); obrys(g, 6);
    for (let i = 0; i < kol.length; i++) { const t = i / 14, bx = 14 + t * 300; g.beginPath(); g.moveTo(bx + 4, 204); g.lineTo(...kol[i]); obrys(g, 6); g.beginPath(); g.moveTo(bx + 4, 204); g.lineTo(...kol[i]); obrys(g, 2.6, '#eef0e8'); } }, S);
  naGrzbiet(grzb1, .5, .73, 206, 215, 304, 1);
  grzb1.scale.y = .8;   // pierwsza grzbietowa niższa (ok. 80%)
  // 2. grzbietowa miękka: szarawa z rzędami ciemnych plamek
  const cz2 = [[24, 92], [50, 60], [86, 42], [122, 32], [158, 26], [182, 22], [196, 34]];
  const grzb2 = platPletwy(200, 130, g => { pletwaPromienie(g, [[14, 120], [190, 120]], cz2, lg(g, 0, 10, 0, 120, [[0, 'rgba(200,204,190,.92)'], [1, 'rgba(146,156,138,.95)']]));
    g.save(); g.beginPath(); g.moveTo(14, 120); for (const k of cz2) g.lineTo(...k); g.lineTo(190, 120); g.closePath(); g.clip(); plamkiRzedy(g, 26, 190, 114, 3, 8); g.restore();
    g.beginPath(); g.moveTo(14, 120); for (const k of cz2) g.lineTo(...k); g.lineTo(190, 120); obrys(g, 6); }, S);
  naGrzbiet(grzb2, .19, .495, 120, 130, 184, 1);   // druga grzbietowa dłuższa (do tyłu)
  // odbytowa: jasna, bladożółtawa
  const czA = [[26, 40], [56, 74], [96, 98], [134, 112], [160, 104]];
  const odbyt = platPletwy(180, 130, g => { pletwaPromienie(g, [[14, 10], [170, 10]], czA, lg(g, 0, 10, 0, 120, [[0, 'rgba(240,236,212,.95)'], [1, 'rgba(222,214,176,.95)']])); g.beginPath(); g.moveTo(14, 10); for (const k of czA) g.lineTo(...k); g.lineTo(170, 10); obrys(g, 6); }, S);
  naGrzbiet(odbyt, .21, .34, 10, 130, 156, -1);
  // ogon: wyraźnie wcięty, szary z rzędami ciemnych plamek
  const ogon = platPletwy(220, 300, g => { const pkt = [[216, 128], [150, 90], [52, 16], [6, 2], [40, 66], [104, 150], [40, 234], [6, 298], [52, 284], [150, 210], [216, 172]];
    g.beginPath(); g.moveTo(...pkt[0]); for (const k of pkt.slice(1)) g.lineTo(...k); g.closePath(); wypelnij(g, lg(g, 0, 0, 0, 300, [[0, '#9aa294'], [.5, '#c4c9bc'], [1, '#9aa294']])); g.save(); gladko(g, pkt); g.clip();
    for (let i = 0; i < 13; i++) { const a = (-50 + i * 8.3) * D2R; g.beginPath(); g.moveTo(216, 150); g.lineTo(216 - 230 * Math.cos(a), 150 + 200 * Math.sin(a)); obrys(g, 3, 'rgba(36,23,38,.4)'); }
    for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) { const a = (-46 + i * 11.5) * D2R, d = 60 + r * 32; g.beginPath(); g.ellipse(216 - d * Math.cos(a), 150 + d * .9 * Math.sin(a), 5, 4, 0, 0, 7); wypelnij(g, 'rgba(40,40,36,.6)'); }
    g.restore(); gladko(g, pkt); obrys(g, 7); }, S);
  ogon.geometry.translate(-110 * S + 6 * S, 0, 0); const ogonPiw = new THREE.Group(); ogonPiw.position.set(x0 + .006 * Lb, przekroj(0)[2] * Lb, 0); ogonPiw.add(ogon); ogonPiw.scale.set(1.45, 1.45, 1); grupa.add(ogonPiw);   // ogon sandacza duży, wcięty
  // parzyste: piersiowe (za pokrywą, na boku) i brzuszne (pod piersiowymi), jasne, bladożółtawe
  const parzysta = (u, th, szer, wys, kolory, kat) => { const lista = [];
    for (const strona of [1, -1]) { const czP = []; for (let i = 0; i < 8; i++) { const a = (.15 + i * .11) * Math.PI, R = (szer - 14) * (.82 + .2 * Math.sin(i / 7 * Math.PI)); czP.push([szer - 10 - R * Math.cos(a - .1) * .98, 10 + R * Math.sin(a) * (wys - 16) / (szer - 14)]); }
      const m = platPletwy(szer, wys, g => { const kk = czP.filter(([x, y]) => x > 4 && y > 4 && y < wys - 4); pletwaPromienie(g, [[szer - 6, 8], [szer - 22, 18]], kk, lg(g, 0, 0, 0, wys, [[0, kolory[0]], [1, kolory[1]]]), 'rgba(36,23,38,.5)', 2.4); g.beginPath(); g.moveTo(szer - 6, 8); for (const k of kk) g.lineTo(...k); g.lineTo(szer - 22, 18); obrys(g, 5); }, S);
      m.geometry.translate(-(szer / 2 - 8) * S, -(wys / 2 - 10) * S, 0);
      const piw = new THREE.Group(); piw.position.copy(naPowierzchni(u, strona > 0 ? th : 2 * Math.PI - th, -.004)); piw.rotation.set(-strona * kat, 0, -.35); piw.add(m); grupa.add(piw); lista.push(piw); }
    return lista; };
  const piers = parzysta(.78, .62 * Math.PI, 190, 140, ['rgba(236,232,206,.9)', 'rgba(210,204,170,.85)'], .5);
  const brzuch = parzysta(.72, .9 * Math.PI, 170, 130, ['rgba(244,240,220,.95)', 'rgba(224,216,182,.95)'], .7);
  // kły: przy zamkniętym pysku widać tylko końce dwóch kłów dolnej szczęki (górne kły chowają się w paszczy – FishBase: 1–2 kły z przodu każdej szczęki)
  const bialy = new THREE.MeshLambertMaterial({ color: '#fffaf0', emissive: '#cfc8b8' }); bialy.userData.jasnosc = 1; bialy.customProgramCacheKey = () => 'zebySandacza';
  const kiel = new THREE.ConeGeometry(.0032 * Lb, .011 * Lb, 6);
  for (const sg of [1, -1]) { const u = .965, [h, w, yc] = przekroj(u), m = new THREE.Mesh(kiel, bialy); m.position.set(x0 + u * Lb, (yc - h * .35) * Lb + .0045 * Lb, sg * w * Lb * .8); m.layers.set(POSTACIE); grupa.add(m); }
  grupa.traverse(o => { if (o.isMesh) o.renderOrder = kb; });
  const faza = (globalThis.losuj ?? Math.random)() * 6;
  const anim = (t, st = {}) => {
    const w = 6.8 * (st.tempo ?? 1), ph = faza, A = Lb * .035;
    const fala = u => A * Math.pow(Math.max(0, 1 - u / .7), 2) * Math.sin(w * t + ph - (1 - u) * 2.6);
    const P = geo.attributes.position.array;
    for (let i = 0; i <= NU; i++) { const dz = fala(i / NU); for (let j = 0; j <= NT; j++) { const k = (i * (NT + 1) + j) * 3; P[k + 2] = b0[k + 2] + dz; } }
    geo.attributes.position.needsUpdate = true;
    const kat = Math.atan2(fala(.02) - fala(0), .02 * Lb);
    ogonPiw.position.z = fala(0); ogonPiw.rotation.y = kat * 1.6 + .22 * Math.sin(w * t + ph - 3) * (st.ogon ?? 1);
    grzb2.position.z = odbyt.position.z = fala(.3); grzb2.rotation.y = odbyt.rotation.y = kat * .6; grzb1.position.z = fala(.6);
    if (st.kolce !== undefined) grzb1.scale.y = .8 * (.55 + .45 * st.kolce);
    // płetwy parzyste: wyraźniejsza, ale spokojna praca – piersiowe wiosłują na zmianę (wachlowanie + lekkie uniesienie i rozkładanie), brzuszne delikatnie stabilizują
    piers.forEach((p, i) => { const f = w * .5 * t + ph + i * Math.PI * .85; p.rotation.y = .5 * Math.sin(f); p.rotation.x = -(i ? -1 : 1) * (.5 + .12 * Math.sin(f + 1.2)); p.children[0].scale.x = .88 + .12 * Math.cos(f); });
    brzuch.forEach((p, i) => { const f = w * .42 * t + ph + i * 1.3; p.rotation.y = .28 * Math.sin(f); p.rotation.x = -(i ? -1 : 1) * (.7 + .08 * Math.sin(f + .8)); });
    // grzbietowe i odbytowa: lekkie falowanie w rytmie ciała (bez przesady)
    grzb1.rotation.x = .05 * Math.sin(w * t + ph - 1.6); grzb2.rotation.x = .07 * Math.sin(w * t + ph - 2.2); odbyt.rotation.x = .07 * Math.sin(w * t + ph - 2.4);
    const ex = st.patrz ? st.patrz[0] : 4 * Math.sin(t * .6 + ph), ey = st.patrz ? st.patrz[1] : 2 * Math.sin(t * .9 + ph);
    oczy.forEach(({ zr, z0, strona, brew }) => { zr.position.set(z0.x + ex * .0015 * Lb * strona, z0.y + ey * .0015 * Lb, z0.z);
      const mina = st.mina || minaStala; brew.rotation.z = strona * (mina === 'czujny' ? -.32 : mina === 'zdziwiony' ? .18 : 0); brew.position.y = (mina === 'zdziwiony' ? .3 : mina === 'czujny' ? -.12 : 0) * rO; });
  };
  // anatomia do nakładek (metry w układzie ryby): pęcherz pławny w górnej części jamy ciała, pysk, oko
  grupa.userData.anat = { Lb, pecherz: { x: x0 + .52 * Lb, y: .03 * Lb, w: .42 * Lb, h: .045 * Lb }, pysk: [x0 + Lb * 1.0, -.012 * Lb], oko: [naPowierzchni(uO, thO).x, naPowierzchni(uO, thO).y], oczy };
  grupa.userData.okon = { anim, wys };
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
export function stworzWedkarza3D({ wys = 1.9, zima = false, siedzi = false, dlWedki = .62, kiwok = false, czapka = null, badacz = false } = {}) {   // badacz: postać naukowca (RN05) – jasna koszula, ciemne spodnie, szara czapka
    // czapka: 'mikolaj' – czapka Mikołaja zamiast czapki z daszkiem / z pomponem   // kiwok: sygnalizator brań na szczytówce wędki podlodowej   // dlWedki: długość blanku (× wzrost); podlodowa ok. .3
  // Proporcje kreskówki (ułamki wzrostu H): głowa ok. 23% (środek .865, r .118), barki .75, talia .59, biodra/krocze .46,
  // kolana .26, kostki .055; ramiona szerokości ok. 2,6 głowy; dłonie sięgają połowy uda.
  // Tułów = jedna powierzchnia z przekrojów (biodra → talia → klatka → barki → szyja), kończyny i wędka = ciągłe rurki na kościach.
  const H = wys, gr = H * .0062, V = (x, y, z = 0) => new THREE.Vector3(x * H, y * H, z * H);
  const grupa = new THREE.Group(), kb = 100 + (licznikPostaci++ % 40) * 12;
  const REKAWICA = zima ? '#2b2b2b' : '#efb68c', BUT = '#2b2a28';   // latem gołe dłonie (kolor skóry), zimą rękawice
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
  wedka.add(odcinek3(V(0, -.1), V(0, .07), .0112 * H, '#c9a46a', gr * .6));
  for (const [y0r, y1r, R0, kol] of [[-.1155, -.097, .0128, '#33363d'], [.066, .074, .0098, '#33363d']]) { const m = bryla3(new THREE.CylinderGeometry(R0 * H, R0 * H, (y1r - y0r) * H, 18), kol, gr * .5); m.position.y = (y0r + y1r) / 2 * H; wedka.add(m); }
  const reel = new THREE.Group(); reel.position.y = .02 * H; wedka.add(reel);
  // KOŁOWROTEK SPINNINGOWY wg proporcji prawdziwego (wielkość 2500–3000; 1 H ≈ 1,9 m): oś szpuli ok. 9 cm pod wędką, korpus 5 cm, rotor ø 5,5 cm, szpula ø 4,8 cm, korbka 5 cm.
  // Układ: +y = ku szczytówce, +z = od wędki w dół, ±x = strona korbki.
  const ZK = .046, CIEM = '#2f343c', SZARY = '#59626c', SREB = '#d3d9de';
  const tocz = (pr, kol, g2 = gr * .35, n = 28) => bryla3(new THREE.LatheGeometry(pr.map(([rr, y]) => new THREE.Vector2(rr * H, y * H)), n), kol, g2);   // bryła toczona wokół osi y: [promień, y]
  const elipsa = (sr, kol, g2) => bryla3(siatka((f, h) => { const [w, g, cy, cz] = sr(f), th = h * Math.PI * 2; return [Math.cos(th) * w * H, (cy + Math.sin(th) * g) * H, cz * H]; }, 14, 18, true, true), kol, g2);   // przekroje w płaszczyźnie xy wzdłuż z
  { const st = bryla3(new THREE.CapsuleGeometry(.0042 * H, .03 * H, 6, 14), CIEM, gr * .3); st.scale.set(1, 1, .55); st.position.set(0, 0, .0125 * H); reel.add(st);   // stopka na korku, dociśnięta dwoma pierścieniami
    for (const y of [-.017, .017]) { const m = bryla3(new THREE.CylinderGeometry(.0132 * H, .0132 * H, .005 * H, 20), CIEM, gr * .35); m.position.y = y * H; reel.add(m); } }
  reel.add(elipsa(f => { const e = sm(f); return [lerp(.0034, .0052, e), lerp(.0062, .0085, Math.abs(2 * f - 1) ** 2), lerp(0, -.009, e), lerp(.0125, .038, f)]; }, SZARY, gr * .4));   // nóżka: smukła, lekko odchylona do tyłu
  const korp = bryla3(new THREE.SphereGeometry(.014 * H, 24, 18), SZARY, gr * .5); korp.scale.set(.82, 1.18, 1.02); korp.position.set(0, -.0135 * H, ZK * H); reel.add(korp);   // korpus z przekładnią
  { const t = tocz([[0, -.0315], [.0045, -.031], [.0062, -.028], [.0066, -.022]], CIEM); t.position.z = ZK * H; reel.add(t); }   // tylna zaślepka
  const rotor = new THREE.Group(); rotor.position.z = ZK * H; reel.add(rotor);   // rotor z kabłąkiem obraca się przy kręceniu
  rotor.add(tocz([[.008, -.0035], [.0128, -.001], [.0142, .004], [.0145, .0105], [.0132, .0112]], CIEM, gr * .4));
  for (const sx of [-1, 1]) { const ram = bryla3(new THREE.CapsuleGeometry(.0026 * H, .0165 * H, 5, 10), CIEM, gr * .3); ram.scale.z = 1.7; ram.position.set(sx * .0155 * H, .0135 * H, 0); rotor.add(ram);
    const zaw = bryla3(new THREE.SphereGeometry(.0031 * H, 12, 10), SREB, gr * .25); zaw.position.set(sx * .0165 * H, .0225 * H, 0); rotor.add(zaw); }
  { const kab = bryla3(new THREE.TorusGeometry(.0165 * H, .0012 * H, 8, 36, Math.PI), SREB, gr * .22); kab.scale.y = 1.12; kab.position.y = .0235 * H; kab.rotation.x = .5; rotor.add(kab); }   // kabłąk ZAMKNIĘTY: drut przechodzi PRZED rantem szpuli od ramienia do ramienia (otwarty byłby odchylony na bok i odsłaniał szpulę)
  const rolka = new THREE.Object3D(); { const rl = bryla3(new THREE.CylinderGeometry(.0036 * H, .0036 * H, .0042 * H, 16), '#f0c24a', gr * .25); rl.rotation.x = .5; rl.position.set(.0165 * H, .0248 * H, .0012 * H); rotor.add(rl); rolka.position.set(.0168 * H, .0252 * H, .004 * H); rotor.add(rolka); }   // rolka kabłąka: tędy żyłka schodzi ze szpuli
  { const sp = tocz([[.0126, .0095], [.0129, .0165], [.0116, .0178], [.0104, .0182], [.0104, .0185]], SREB), zy = tocz([[.0104, .0182], [.0112, .021], [.0112, .0262], [.0106, .0288]], '#7bc043', gr * .2), kr = tocz([[.0106, .0286], [.0126, .0294], [.0126, .0306], [.0088, .0318], [.0086, .0318]], SREB, gr * .3), ham = tocz([[.0088, .0314], [.0088, .0336], [.0076, .0348], [0, .035]], CIEM, gr * .3);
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
  { const g1 = tocz([[.0026, .0255], [.0026, .032], [.0056, .0335], [.0082, .0385], [.0088, .044], [.008, .0495], [.005, .0535], [0, .0545]], CIEM, gr * .3, 20); g1.rotation.z = -Math.PI / 2; g1.position.z = RK; korbaRam.add(g1); }   // gałka: owalna, ok. 4 cm – chwytają ją kciuk i dwa pierwsze palce
  const NSEG = 6, LR = dlWedki, segs = []; let rodzic = new THREE.Bone(); rodzic.position.y = .07 * H; wedka.add(rodzic); segs.push(rodzic);
  for (let i = 1; i <= NSEG; i++) { const b = new THREE.Bone(); b.position.y = LR / NSEG * H; rodzic.add(b); segs.push(b); rodzic = b; }
  // geometria blanku w układzie grupy wędki (oś +y), wagi: liniowo między sąsiednimi kośćmi
  const gB = (() => { const NTb = 8, NUb = 60, poz = [], si = [], sw = [], idx = [];
    for (let i = 0; i <= NUb; i++) { const f = i / NUb, y = .07 * H + f * LR * H, r = (.0054 - .0034 * f) * H, s = f * NSEG, k = Math.min(NSEG - 1, Math.floor(s)), w = s - k;
      for (let j = 0; j <= NTb; j++) { const th = j / NTb * Math.PI * 2; poz.push(Math.cos(th) * r, y, Math.sin(th) * r); si.push(k, k + 1, 0, 0); sw.push(1 - w, w, 0, 0); } }
    for (let i = 0; i < NUb; i++) for (let j = 0; j < NTb; j++) { const a = i * (NTb + 1) + j, b = a + NTb + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(poz.map(() => 0).slice(0, poz.length / 3 * 2), 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  wiazania.push(skora(gB, texKolor('#3b3f48'), segs, gr * .45, wedka));
  const przelotki = []; for (let i = 2; i < NSEG; i++) { const pr = bryla3(new THREE.TorusGeometry((.012 - i * .0011) * H, .0022 * H, 6, 14), '#c9ced3', gr * .3); pr.position.set(0, -.02 * H, (.016 - i * .001) * H); segs[i].add(pr); przelotki.push(pr); }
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
    if ((st.bezWedki || (st.wedkaNaW ?? 0) > .99) && !st.celP && !st.hol && !st.trzyma) { cel.pSx = -.08; cel.pSz = .16; cel.pE = -.3; }   // pusta ręka zwisa swobodnie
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
      R.dl.quaternion.copy(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI, 0)).slerp(qc, R.kw)); if (d0 === true) R.dl.position.set(0, -.016 * H, 0).applyQuaternion(R.dl.quaternion).add(new THREE.Vector3(0, -.014 * H, 0)); R.dl.updateMatrixWorld(true);   /* dłoń obraca się wokół nadgarstka – nigdy nie odrywa się od ręki */
      if (rusz && d0 === true && wedka.parent === R.nadg) { const u1 = R.dl.localToWorld(PIESC.clone()), o = wedka.getWorldPosition(new THREE.Vector3()), v = u1.clone().sub(o);
        const pw = o.add(v.addScaledVector(d, -v.dot(d)).multiplyScalar(R.kw)); wedka.position.copy(R.nadg.worldToLocal(pw)); grupa.updateMatrixWorld(true); } };
    if (!(st.wzdluzP === true)) Pr.dl.position.lerp(new THREE.Vector3(0, -.03 * H, 0), k);
    Pr.kw += ((st.wzdluzP ? 1 : 0) - Pr.kw) * k; Pr.kciukW(Pr.kw);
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
      R.palce.forEach(([k1, k2], i) => { const o = R === Pr && st.wzdluzP === true ? R.kw * R.cs : 0; k1.rotation.x = lerp(-(.25 + 1.15 * R.cs) - .04 * i * R.cs, -1.02, o); k2.rotation.x = lerp(-(.35 + 1.35 * R.cs), -1.3, o); }); }   // na korku palce owijają uchwyt (o), bez niego zwykła pięść
    // kciuk wzdłuż przedmiotu – lewa dłoń (np. sztyca podbieraka); prawa ustawiona wcześniej, przed korbką – tu tylko ponownie po ułożeniu dłoni
    L.kw += ((st.wzdluzL ? 1 : 0) - L.kw) * k; L.kg = (L.kg || 0) + ((!st.wzdluzL && !st.ulozL && !st.kciukL && !st.podRyba ? kw : 0) - (L.kg || 0)) * k; /* przy korbce kciuk leży na górze gałki, nie zwisa */ L.kciukW(L.kw, L.kg); wzdluz(L, st.wzdluzL, false); wzdluz(Pr, st.wzdluzP, false);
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
  if (c.obrysZ) { const [G, D] = c.obrys, gl = c.glowa ?? .78;
    return OBRYS_UZ.map((u, i) => { const h = Math.max(.008, (G[i] - D[i]) / 2), yc = (G[i] + D[i]) / 2, ped = u < .14 ? .3 + .7 * Math.sin(Math.PI / 2 * u / .14) : 1;
      return [u, h, h * ped * (wezszy + (u > gl - .04 ? Math.min(1, (u - gl + .04) / (1.04 - gl) * 1.6) * (c.glowaSzer ?? .05) : 0)) * (u > .985 ? .8 : 1), yc, u > gl ? 2.15 : 2.2]; }); }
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
  g.fillStyle = lg(g, 0, Y(.3), 0, Y(.62), [[0, 'rgba(255,255,255,0)'], [.5, c.polysk], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, Y(.3), X(gl + .01), Y(.32));   // połysk boku
  if (c.wzor === 'pstrag') {   // czarne plamki (grzbiet, boki, pokrywa skrzelowa) i czerwone w jasnej obwódce wzdłuż linii bocznej
    for (let i = 0; i < 330; i++) { const x = X(.1 + los() * (gl + .04)), y = Y(.05 + Math.pow(los(), 1.25) * .58), r = 8 + los() * 8;   // ciemne cętki z jasną obwódką (jak na ilustracji)
      g.fillStyle = 'rgba(232,206,160,.55)'; g.beginPath(); g.ellipse(x, y, r + 4, r * .85 + 4, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(48,30,24,.88)'; g.beginPath(); g.ellipse(x, y, r, r * .85, los() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 14; i++) { const x = X(.14 + los() * (gl - .16)), y = Y(.4 + los() * .2), r = 5 + los() * 3;
      g.fillStyle = 'rgba(240,226,200,.85)'; g.beginPath(); g.arc(x, y, r + 5, 0, 7); g.fill(); g.fillStyle = '#b8402a'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    for (let i = 0; i < 22; i++) { const x = X(gl + .02 + los() * .09), y = Y(.18 + los() * .4), r = 6 + los() * 5; g.fillStyle = 'rgba(48,30,24,.85)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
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
  g.fillStyle = 'rgba(40,60,70,.12)'; g.beginPath(); g.moveTo(X(.81 + dg), 0); g.bezierCurveTo(X(.775 + dg), Y(.4), X(.78 + dg), Y(.7), X(.82 + dg), Y(1)); g.lineTo(W, H); g.lineTo(W, 0); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(X(.815 + dg), Y(.1)); g.bezierCurveTo(X(.775 + dg), Y(.4), X(.78 + dg), Y(.7), X(.825 + dg), Y(.92)); g.stroke();
  if (c.wzor !== 'sum') { g.strokeStyle = 'rgba(36,23,38,.5)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(X(.865 + dg * .7), Y(.5)); g.bezierCurveTo(X(.85 + dg * .7), Y(.62), X(.855 + dg * .7), Y(.74), X(.87 + dg * .7), Y(.86)); g.stroke();
    if (c.wzor !== 'losos') g.fillStyle = 'rgba(255,170,150,.22)'; else g.fillStyle = 'rgba(0,0,0,0)'; g.beginPath(); g.ellipse(X(.85 + dg * .7), Y(.6), 50, Y(.14), 0, 0, 7); g.fill(); }
  g.fillStyle = INK; g.beginPath(); g.arc(X(.965), Y(.36), 4, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); const pd = c.pyskDl ?? .06;
  if (c.pysk === 'gorny') { g.moveTo(X(1), Y(.42)); g.bezierCurveTo(X(1 - pd * .4), Y(.5), X(1 - pd * .8), Y(.54), X(1 - pd * 1.15), Y(.55)); }
  else if (c.pysk === 'dolny') { g.moveTo(X(.99), Y(.7)); g.bezierCurveTo(X(.975), Y(.72), X(.96), Y(.72), X(.95), Y(.69)); }
  else if (c.pysk === 'szeroki') { g.moveTo(X(1), Y(.52)); g.bezierCurveTo(X(.97), Y(.6), X(.93), Y(.62), X(.9), Y(.6)); }
  else { g.moveTo(X(1), Y(.54)); g.bezierCurveTo(X(1 - pd / 3), Y(.6), X(1 - pd * .75), Y(.6), X(1 - pd), Y(.58)); }
  g.stroke();
  if (c.pysk === 'dolny') { g.fillStyle = 'rgba(214,150,130,.5)'; g.beginPath(); g.ellipse(X(.972), Y(.715), 22, 12, 0, 0, 7); g.fill(); }   // mięsiste wargi (brzana)
  if (gat === 'ploc') { g.fillStyle = 'rgba(214,82,48,.1)'; g.fillRect(0, Y(.7), W, Y(.3)); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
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
  const cialo = new THREE.Mesh(geo, matPostaci(teksturaKarp(c, gat))); cialo.layers.set(POSTACIE); grupa.add(cialo);
  const b0 = geo.attributes.position.array.slice();
  const om = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, toneMapped: false }), grO = Lb * .008;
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
  for (const strona of [1, -1]) { const o = new THREE.Group(); o.position.copy(naPow(uO, strona > 0 ? thO : 2 * Math.PI - thO, -.01 * rOf / .034));
    const cvI = document.createElement('canvas'); cvI.width = cvI.height = 128; const gi = cvI.getContext('2d'); gi.fillStyle = lg(gi, 0, 0, 0, 128, [[0, '#ffffff'], [.35, c.teczowka], [1, c.teczowka]]); gi.fillRect(0, 0, 128, 128);
    if (c.plamkaOka) { gi.fillStyle = '#d0281e'; gi.fillRect(0, 0, 128, 16); }
    const ti = new THREE.CanvasTexture(cvI); ti.colorSpace = THREE.SRGBColorSpace; o.add(new THREE.Mesh(new THREE.SphereGeometry(rO, 20, 14), matPostaci(ti)));
    const obw = new THREE.Mesh(new THREE.TorusGeometry(rO * .98, rO * .13, 8, 28), matPostaci(null, { emissive: '#241726' })); obw.material.color.set('#241726'); obw.material.userData.jasnosc = .15; o.add(obw);
    const zr = new THREE.Mesh(new THREE.SphereGeometry(rO * .5, 14, 10), matPostaci(null, { emissive: '#0d0910' })); zr.material.color.set('#0d0910'); zr.material.userData.jasnosc = .06; zr.position.z = rO * .62; o.add(zr);
    const bl = new THREE.Mesh(new THREE.SphereGeometry(rO * .15, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); bl.position.set(-rO * .2 * strona, rO * .25, rO * 1.0); o.add(bl);
    o.lookAt(o.position.clone().add(new THREE.Vector3(.15, .05, strona))); o.traverse(m => m.layers.set(POSTACIE)); grupa.add(o); o.userData.z0 = o.position.z; przyGlowie.push(o); oczy.push({ zr, z0: zr.position.clone(), strona }); }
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
      if (typ === 'G' && c.cetkiG) { let z = 7; const los = () => (z = (z * 48271) % 2147483647) / 2147483647; for (let i = 0; i < c.cetkiG; i++) { g.fillStyle = 'rgba(40,28,22,.8)'; g.beginPath(); g.ellipse(los() * w, los() * h, 4 + los() * 4, 3 + los() * 3, los() * 3, 0, 7); g.fill(); } }   // cętki na grzbietowej (pstrąg)
      if (typ === 'T') { const [cx0, cy0, cx1, cy1] = [nas[0][0], nas[0][1], nas[1][0], nas[1][1]], R = Math.hypot(cx1 - cx0, cy1 - cy0);   // nasada w kolorach trzonu
        for (let i = 0; i < 40; i++) { g.globalAlpha = .7 * Math.pow(1 - i / 40, 2.2); g.fillStyle = lg(g, 0, cy0, 0, cy1, [[0, c.grzbiet], [.5, c.bok], [1, kolory[0]]]); g.fillRect(cx0 - i * R * .012, 0, 2 + R * .012, h); } g.globalAlpha = 1; }
      if (typ === 'T') brzeg.forEach((k, i) => { if (i % 2) return; const t = i / (brzeg.length - 1); g.beginPath(); g.moveTo(nas[0][0] + (nas[1][0] - nas[0][0]) * t, nas[0][1] + (nas[1][1] - nas[0][1]) * t); g.lineTo(...k); obrys(g, 2.2, 'rgba(36,23,38,.42)'); });
      else {   // promienie jak w prawdziwej płetwie: z nasady do zewnętrznego brzegu – od wierzchołka (pierwszy promień = przedni brzeg) do tylnego rogu
        const [ax, ay] = nas[0], [bx, by] = nas[1], dl = Math.hypot(bx - ax, by - ay) || 1, od = q => Math.abs((q[0] - ax) * (by - ay) - (q[1] - ay) * (bx - ax)) / dl;
        const dd = brzeg.map(od), dm = Math.max(...dd), iw = dd.indexOf(dm); let ir = brzeg.length - 1; while (ir > iw && dd[ir] < dm * .3) ir--;
        const kr = [], dlk = [0]; for (let i = iw; i <= ir; i++) { kr.push(brzeg[i]); if (i > iw) dlk.push(dlk[dlk.length - 1] + Math.hypot(brzeg[i][0] - brzeg[i - 1][0], brzeg[i][1] - brzeg[i - 1][1])); }
        const naK = f => { const L = f * dlk[dlk.length - 1]; let j = 1; while (j < dlk.length - 1 && dlk[j] < L) j++; const t = (L - dlk[j - 1]) / ((dlk[j] - dlk[j - 1]) || 1); return [kr[j - 1][0] + (kr[j][0] - kr[j - 1][0]) * t, kr[j - 1][1] + (kr[j][1] - kr[j - 1][1]) * t]; };
        const NR = 13; for (let k = 1; k < NR; k++) { const f = k / NR, e = naK(f), sB = Math.min(.95, f * 1.05); g.beginPath(); g.moveTo(ax + (bx - ax) * sB, ay + (by - ay) * sB); g.lineTo(...e); obrys(g, 2.2, 'rgba(36,23,38,.42)'); } }
      g.restore(); g.beginPath(); g.moveTo(...brzeg[0]); for (let i = 1; i < brzeg.length - 1; i++) g.quadraticCurveTo(...brzeg[i], (brzeg[i][0] + brzeg[i + 1][0]) / 2, (brzeg[i][1] + brzeg[i + 1][1]) / 2);
      g.lineTo(...brzeg[brzeg.length - 1]); obrys(g, 5.5); }, S);
    const uc = u0 + (w / 2 - pad) / 1000, vc = v1 - (h / 2 - pad) / 1000; return [m, uc, vc]; };
  const PZ = c.pletwyZ || {};
  const [gd0, gd1, gdh, gdk] = c.grzbietowa, [od0, od1, odh, odk] = c.odbytowa;
  const hG = c.obrys ? gdh * 1000 * .8 : gdh * c.H / 740 * 1000 * .78, hO = c.obrys ? odh * 1000 * .75 : odh * c.H / 740 * 1000 * .85;   // przy obrysie wysokość płetwy = ułamek długości ciała
  const zapieczone = [];
  const zPola = (P, kol, typ) => { const [m, uc, vc] = pletwaZ(P, kol, typ); m.position.set(x0 + uc * Lb, vc * Lb, 0); grupa.add(m);
    m.updateMatrix(); m.geometry.applyMatrix4(m.matrix); m.position.set(0, 0, 0); m.userData.b0 = m.geometry.attributes.position.array.slice(); zapieczone.push(m); };
  if (PZ.G) zPola(PZ.G, c.kolGrzb ?? [c.pletwy[1], c.pletwy[0]], 'G'); else { const [grzb, ybG] = nieparzysta(160, hG + 20, 1, c.pletwy, gdk); nasada(grzb, gd0, gd1, ybG, hG + 20, 136, 1); zapieczone.push(grzb); }
  if (PZ.O) zPola(PZ.O, [c.czerwone[0], c.czerwone[1]], 'O'); else { const [odbyt, ybO] = nieparzysta(160, hO + 20, -1, c.czerwone, odk); nasada(odbyt, od0, od1, ybO, hO + 20, 136, -1); zapieczone.push(odbyt); }
  if (c.tluszczowa) {   // płetwa tłuszczowa (pstrąg): mała, mięsista, bez promieni
    const ut = c.tluszczowa, hT = .05 * c.H / 236 * 1000 * .78 + 14, m = platPletwy(70, hT + 10, g => { g.beginPath(); g.moveTo(6, hT + 2); g.quadraticCurveTo(8, 8, 38, 8); g.quadraticCurveTo(62, 12, 64, hT + 2); g.closePath();
      wypelnij(g, lg(g, 0, 0, 0, hT, [[0, c.kolTluszcz ?? '#c87a3e'], [1, c.grzbiet]])); obrys(g, 5); }, S);
    nasada(m, ut - .025, ut + .025, hT + 2, hT + 10, 58, 1); zapieczone.push(m); }
  // ogon (kształt gatunku)
  const sxO = c.ogonDl ? c.ogonDl / .22 : c.ogonSx ?? 1, syO = c.ogonWys ? c.ogonWys / .3 : c.ogonSk ?? c.H / 236;
  const zach = .03, [h0, , yc0] = przekroj(zach), Rn = Math.min(95, (h0 * Lb + grO * .6) / (S * syO));   // nasada płetwy = wysokość trzonu w miejscu zachodzenia
  const kOg = KSZTALT_OGONA[c.ogon || 'widlasty'].map(([x, y], i, A) => i === 0 ? [214, 150 - Rn] : i === A.length - 1 ? [214, 150 + Rn] : [x, y < 150 ? Math.min(y, 150 - Rn * (x / 214) ** 2) : Math.max(y, 150 + Rn * (x / 214) ** 2)]);
  const kolOg = c.kolOgon || [gat === 'ploc' ? '#c8693e' : c.pletwy[1], c.pletwy[0], c.grzbiet];
  const ogon = platPletwy(220, 300, g => { gladko(g, kOg); wypelnij(g, lg(g, 0, 0, 220, 0, [[0, kolOg[0]], [.5, kolOg[1]], [1, kolOg[2]]])); g.save(); gladko(g, kOg); g.clip();
    for (let x = 150; x < 220; x += 2) { g.globalAlpha = Math.pow((x - 150) / 70, 1.5); g.fillStyle = lg(g, 0, 150 - Rn, 0, 150 + Rn, [[0, c.grzbiet], [.45, c.bok], [1, c.brzuch]]); g.fillRect(x, 0, 2, 300); }   // nasada w kolorze trzonu
    g.globalAlpha = 1;
    for (let i = 0; i < 15; i++) { const a = (-50 + i * 7.1) * D2R; g.beginPath(); g.moveTo(214, 150); g.lineTo(214 - 230 * Math.cos(a), 150 + 220 * Math.sin(a)); obrys(g, 2.2, 'rgba(36,23,38,.38)'); } g.restore();
    gladko(g, kOg); g.save(); g.beginPath(); g.rect(0, 0, 205, 300); g.clip(); gladko(g, kOg); obrys(g, 6.5); g.restore(); }, S);   // tusz tylko na wolnym brzegu (bez linii w poprzek nasady)
  ogon.scale.set(sxO, syO, 1); ogon.geometry.translate(-108 * S, 0, 0); const ogonPiw = new THREE.Group(); ogonPiw.position.set(x0 + zach * Lb, yc0 * Lb, 0); grupa.add(ogonPiw);
  if (PZ.T) { const [m, uc, vc] = pletwaZ(PZ.T, kolOg, 'T'); m.position.set(x0 + uc * Lb - ogonPiw.position.x, vc * Lb - ogonPiw.position.y, 0); ogonPiw.add(m); } else ogonPiw.add(ogon);
  const parzysta = (u, th, szer, wysP, kolory, kat) => { const lista = [];
    for (const strona of [1, -1]) { const czP = []; for (let i = 0; i < 8; i++) { const a = (.15 + i * .11) * Math.PI, R = (szer - 14) * (.82 + .2 * Math.sin(i / 7 * Math.PI)); czP.push([szer - 10 - R * Math.cos(a - .1) * .98, 10 + R * Math.sin(a) * (wysP - 16) / (szer - 14)]); }
      const m = platPletwy(szer, wysP, g => { const kk = czP.filter(([x, y]) => x > 4 && y > 4 && y < wysP - 4); pletwaPromienie(g, [[szer - 6, 8], [szer - 22, 18]], kk, lg(g, 0, 0, 0, wysP, [[0, kolory[0]], [1, kolory[1]]]), 'rgba(36,23,38,.45)', 2.2); g.beginPath(); g.moveTo(szer - 6, 8); for (const k of kk) g.lineTo(...k); g.lineTo(szer - 22, 18); obrys(g, 5); }, S);
      m.geometry.translate(-(szer / 2 - 8) * S, -(wysP / 2 - 10) * S, 0); if (c.piersSk && szer === 140) m.scale.setScalar(c.piersSk); if (c.brzSk && szer === 120) m.scale.setScalar(c.brzSk);
      const piw = new THREE.Group(); piw.position.copy(naPow(u, strona > 0 ? th : 2 * Math.PI - th, -.004)); piw.rotation.set(-strona * kat, 0, -.35); piw.add(m); grupa.add(piw); lista.push(piw); }
    return lista; };
  const piers = PZ.P ? [1, -1].map(strona => { const [m, uc, vc] = pletwaZ(PZ.P, c.kolPiers || [c.czerwone[0], c.czerwone[1]], 'P'), A = PZ.P[0];   // piersiowa z obrysu: płasko przy boku za pokrywą
      const [, wA] = przekroj(A[0]), piw = new THREE.Group(), wew = new THREE.Group(); piw.position.set(x0 + A[0] * Lb, A[1] * Lb, strona * wA * Lb * .95);
      m.position.set((uc - A[0]) * Lb, (vc - A[1]) * Lb, 0); wew.rotation.y = strona * .3; wew.add(m); piw.add(wew); piw.userData.wychyl = .1; grupa.add(piw); return piw; })   // tył płetwy odchylony od boku
    : parzysta(c.piersiowa - .02, .72 * Math.PI, 140, 80, c.kolPiers || (gat === 'ukleja' ? ['#dfe6e9', '#c9d2d6'] : ['#f2b48a', '#e0784a']), .5);
  const brzuch = PZ.B ? [1, -1].map(strona => { const [m, uc, vc] = pletwaZ(PZ.B, [c.czerwone[0], c.czerwone[1]], 'B'), A = PZ.B[0];
      const [hA, wA, ycA] = przekroj(A[0]), piw = new THREE.Group(); piw.position.set(x0 + A[0] * Lb, (ycA - hA * .97) * Lb, strona * wA * Lb * .22);
      m.position.set((uc - A[0]) * Lb, (vc - A[1]) * Lb + (A[1] - (ycA - hA)) * Lb * 0, 0); piw.rotation.x = strona * .25; piw.add(m); grupa.add(piw); return piw; })
    : parzysta(c.brzuszne, .9 * Math.PI, 120, 80, [c.czerwone[0], c.czerwone[1]], .7);
  grupa.traverse(o => { if (o.isMesh) o.renderOrder = kb; });
  const faza = (globalThis.losuj ?? Math.random)() * 6, uZ = x => (x - x0) / Lb;
  const anim = (t, st = {}) => {
    const w = 9 * (st.tempo ?? 1) / Math.sqrt(c.fala ?? 1), ph = faza, A = Lb * .04 * (c.fala ?? 1);
    const FZ = st.fz ?? w * t, A3 = Lb * (st.amp ?? 0) * (c.fala ?? 1), B3 = Lb * (st.skret ?? 0);   // FZ: faza całkowana z prędkości (plywanie3d)
    const fala = st.fz === undefined ? u => A * Math.pow(Math.max(0, 1 - u / .72), 2) * Math.sin(w * t + ph - (1 - u) * 2.6 * (c.fala ?? 1))
      : u => { const x = 1 - u; return A3 * Math.max(.004, .02 - .0825 * x + .1625 * x * x) * Math.sin(FZ + ph - x * 6.0) + B3 * (u - .55) * (u - .55); };   // obwiednia ruchu ciała z pomiarów (Videler 1993): 2% przy pysku, minimum za głową, 10% na ogonie; + łuk ciała w skręcie
    const Pp = geo.attributes.position.array;
    for (let i = 0; i <= NU; i++) { const dz = fala(i / NU); for (let j = 0; j <= NT; j++) { const k = (i * (NT + 1) + j) * 3; Pp[k + 2] = b0[k + 2] + dz; } }
    for (const [q, u] of [[0, 0], [1, 1]]) { const k = ((NU + 1) * (NT + 1) + q) * 3; Pp[k + 2] = b0[k + 2] + fala(u); }   // czubek pyska i nasada ogona jadą z falą (bez „kolca”)
    geo.attributes.position.needsUpdate = true;
    const kat = Math.atan2(fala(.02) - fala(0), .02 * Lb);
    ogonPiw.position.z = fala(0); ogonPiw.rotation.y = st.fz === undefined ? kat * 1.6 + .22 * Math.sin(w * t + ph - 3) : -kat * 1.15;
    for (const m of zapieczone) { const a = m.geometry.attributes.position.array, z0 = m.userData.b0; for (let k = 0; k < a.length; k += 3) a[k + 2] = z0[k + 2] + fala(Math.max(0, uZ(z0[k]))); m.geometry.attributes.position.needsUpdate = true; }
    piers.forEach((p, i) => { p.rotation.y = (p.userData.wychyl ?? .35) * (st.fz === undefined ? 1 : .7) * Math.sin(FZ * .5 + ph + i * 1.5); if (st.fz !== undefined) p.position.z = (p.userData.z0 ??= p.position.z) + fala(uZ(p.position.x)); });
    brzuch.forEach((p, i) => { p.rotation.y = .2 * (st.fz === undefined ? 1 : .5) * Math.sin(FZ * .45 + ph + i); if (st.fz !== undefined) p.position.z = (p.userData.z0 ??= p.position.z) + fala(uZ(p.position.x)); });
    wasy.forEach((p, i) => { p.rotation.z = .06 * Math.sin(w * .3 * t + ph + i); p.rotation.y = .05 * Math.sin(w * .25 * t + ph + i * 2); });
    const ex = 4 * Math.sin(t * .6 + ph);
    if (st.fz !== undefined) for (const m of przyGlowie) m.position.z = m.userData.z0 + fala(uZ(m.position.x));
    oczy.forEach(({ zr, z0, strona }) => { zr.position.set(z0.x + ex * .0015 * Lb * strona, z0.y, z0.z); });
  };
  const [hP, , ycP] = przekroj(.985);
  grupa.userData.anat = { pysk: [x0 + Lb * (c.pysk === 'dolny' ? .975 : 1), (ycP + (c.pysk === 'dolny' ? -hP * .7 : c.pysk === 'gorny' ? hP * .3 : 0)) * Lb], dl: Lb + (PZ.T ? -Math.min(...PZ.T.map(q => q[0])) * Lb : 220 * S * (c.ogonDl ? c.ogonDl / .22 : c.ogonSx ?? 1) * .85), Lb, nozdrza };
  grupa.userData.okon = { wys, anim };
  return grupa;
}
export const stworzPlotke3D = o => stworzKarpiowata3D('ploc', o);
export const stworzUkleje3D = o => stworzKarpiowata3D('ukleja', o);
// kolejne gatunki: stworzRybe3D('leszcz' | 'karp' | 'lin' | 'karas' | 'klen' | 'wzdrega' | 'bolen' | 'brzana' | 'pstrag' | 'sum', { wys })
export const GATUNKI_3D = ['ploc', 'ukleja', 'leszcz', 'karp', 'lin', 'karas', 'klen', 'wzdrega', 'bolen', 'brzana', 'pstrag', 'sum', 'losos'];
export const stworzRybe3D = (gat, o) => stworzKarpiowata3D(gat, o);
