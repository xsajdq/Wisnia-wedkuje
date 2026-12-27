// Wspólny zestaw dla filmów Rybiej Nauki od RN07 (nowa kolejka): miejsca (dno jeziora, pomost), tory ryb, tablice, kafle, start filmu.
// Użycie: const F = nauka({ nr, D, DP, KOTW }); const { ZWIR, POMOST, … } = F; … F.start(SC, kadry); – wzór: atlas3d/goraczka_film.js
import { add, przypnij, THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, PRZYNETY, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, ksiezyc, toon, otoczka, POSTACIE, rdestnice, pomost, bezRoslin,
  babelki, mul, promienie, ustawObszar, JESIEN, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, zr, R, I, chmura, ryba2, SYL } from './pomoc_film.js';
export { add, przypnij, THREE, NOINK, NAKLADKA, POSTACIE, scene, kam, postaw, ryba3d, TEREN, PRZYNETY, anim, sm, lerp, toon, otoczka, kamien, rdestnice, chmura, naRybie, podpis, zr, R, I, ryba2, SYL };
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;
const drobiazgi = (x, z, ziarno, promien = 2.4) => drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien, ziarno });
export const SA = w => sandacz(w, { mina: 'spokojny' }), SZ = w => szczupak(w, { mina: 'spokojny' }), OK = w => okon3d(w, { mina: 'spokojny' });

export const DZIEN9 = { ...LATO, wodaC: '#8ad0c6', wodaG: '#3f9490', wodaK: .062 };
export const CHLOD = { ...LATO, wodaC: '#86c3cc', wodaG: '#3d8294', wodaK: .055 };
export const NOCNA = { ...LATO, ...NOC, niebo: ['#0f1840', '#26376e', '#56679e'], trawa: '#3f5c3c', wodaC: '#3f76a0', wodaG: '#183f60', wodaK: .08, hemiG: '#a9bdf0', hemiD: '#4a5674', hemiI: 1.0, slonceI: .9, przyciemnij: { jasnosc: 1.3, kolor: '#b9c6f0' } };
export const ZMIERZCH = { ...LATO, wodaC: '#6fb0b0', wodaG: '#2f6f7c', wodaK: .07 };
export const JES = { ...JESIEN, wodaC: '#8cc4b0', wodaG: '#4a8a7c', wodaK: .065 };
export const UPAL = { ...LATO, wodaC: '#93d2b4', wodaG: '#5a9a78', wodaK: .06 };
export const DZIEN = { ...LATO, wodaC: '#86d2c4', wodaG: '#43998f', wodaK: .06 };
export const KWIECIEN = { ...LATO, wodaC: '#7fc0c0', wodaG: '#3a8088', wodaK: .07 };

// ryba wpływa z prawej, zawisa i kołysze się lekko w miejscu; po `odplywa` rusza w lewo
export const STOI = (r, x, y, z, { wejdzie = null, odplywa = null, f = 0 } = {}) => { r.userData.bezKolizji = true; postaw(r, x, y, z);
  r.userData.ruch = g => { let X = x + .012 * Math.sin(.55 * g + f); if (wejdzie !== null) { const u = g - wejdzie + .1; X += 1.5 * Math.exp(-.5 * (u + Math.sqrt(u * u + .5)) / .85); } if (odplywa !== null) { const u = Math.max(0, g - odplywa); X -= .75 * (Math.sqrt(u * u + .16) - .4); }
    return { x: X, y: y + .008 * Math.sin(.9 * g + 2 * f), z, patrzNa: [X - 20, z] }; }; return r; };

// ryba, która nie staje: równy tor w lewo po łagodnej fali
export const PLYNIE = (r, x0, y, z, t0, v, f = 0) => { r.userData.bezKolizji = true; postaw(r, x0, y, z); r.userData.ruch = g => { const X = x0 - v * (g - t0), Y = y + .03 * Math.sin(.8 * g + f); return { x: X, y: Y, z: z + .05 * Math.sin(.5 * g + f), patrzNa: [X - 20, z] }; }; return r; };


// żyłka od punktu na rybie (haka) w górę, poza kadr
export const HAK = (r, fx, fy, kon = () => [-.5, 1.4, .1]) => { const o = naRybie(r, fx, fy), v = new THREE.Vector3(), lin = new THREE.Line(new THREE.BufferGeometry().setFromPoints([v.clone(), v.clone()]), new THREE.LineBasicMaterial({ color: '#eef8f6' })); lin.frustumCulled = false; lin.layers.set(NOINK); scene.add(lin);
  anim.push(g => { o.updateWorldMatrix?.(true, false); o.getWorldPosition(v); const a = lin.geometry.attributes.position; a.setXYZ(0, v.x, v.y, v.z); const c = kon(g); a.setXYZ(1, v.x + c[0], v.y + c[1], v.z + c[2]); a.needsUpdate = true; }); };

// pulsujący pierścień na rybie (zawsze na wierzchu): fx, fy = miejsce na ciele, a/b = półosie w świecie, od–doT = kiedy widać
export const RING = (r, fx, fy, a, b, od, doT = 1e9) => { const o = naRybie(r, fx, fy), G = new THREE.Group(), kol = [['#241726', 1.0, .011], ['#ffd400', 1.0, .0062]]; kol.forEach(([k, s, gr], i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, gr / a, 10, 72), new THREE.MeshBasicMaterial({ color: k, depthTest: false, transparent: true, fog: false })); m.layers.set(NAKLADKA); m.renderOrder = 30 + i; m.scale.setScalar(s); G.add(m); }); scene.add(G); const p = new THREE.Vector3();
  anim.push(g => { o.updateWorldMatrix?.(true, false); o.getWorldPosition(p); G.position.copy(p); const w = sm((g - od) / .35) * (1 - sm((g - doT) / .3)), k = (1 + .35 * (1 - w)) * (1 + .035 * Math.sin(4.2 * g)); G.scale.set(a * k, b * k, a); G.children.forEach(m => m.material.opacity = w); G.visible = w > .01; }); return G; };


export const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
export const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
export const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
export const TLK = h => `<rect width="810" height="${h}" fill="#fff8e6"/>`;

// sylwetki lina, okonia, sandacza i węgorza z pomiarów modeli (narzedzia/sylwetki_svg.mjs)
Object.assign(SYL, {
  lin: { c: 'M0.0 -8.6L5.0 -8.7L10.0 -9.5L15.0 -10.8L20.0 -12.5L25.0 -14.4L30.0 -16.2L35.0 -17.6L40.0 -18.3L45.0 -18.4L50.0 -18.1L55.0 -17.7L60.0 -17.2L65.0 -16.4L70.0 -15.2L75.0 -13.7L80.0 -11.6L85.0 -9.6L90.0 -7.5L93.0 -6.1L96.0 -4.4L98.0 -2.9L100.0 -0.8L100.0 0.8L98.0 3.2L96.0 5.1L93.0 7.2L90.0 8.7L85.0 10.8L80.0 12.6L75.0 14.0L70.0 14.9L65.0 15.7L60.0 16.2L55.0 16.6L50.0 16.6L45.0 16.5L40.0 16.0L35.0 15.4L30.0 14.5L25.0 13.7L20.0 12.9L15.0 12.1L10.0 11.1L5.0 10.0L0.0 8.6Z', p: 'M41.3 -19.0L41.3 -20.6L40.7 -22.0L39.7 -23.3L38.5 -24.3L37.5 -25.5L36.6 -26.8L35.0 -26.7L33.6 -27.2L32.4 -28.3L31.4 -29.5L30.3 -30.7L28.7 -30.7L27.1 -30.5L25.6 -30.2L24.2 -29.7L22.9 -28.6L21.8 -27.5L20.5 -26.7L19.6 -25.4L19.0 -24.0L18.7 -22.5L18.8 -20.9L19.5 -19.5L20.3 -18.2L21.2 -17.0L22.4 -15.8L23.2 -14.5ZM20.7 13.7L20.7 15.0L20.3 16.2L19.4 16.9L18.4 17.6L17.3 18.3L16.2 18.8L15.1 19.4L14.0 19.9L12.8 20.3L11.7 20.8L10.5 21.2L9.3 21.5L8.1 21.7L6.7 21.7L5.5 21.5L4.5 20.8L3.4 20.2L2.2 19.7L1.2 19.0L0.5 18.0L0.5 16.8L1.2 15.8L2.2 14.9L3.2 14.0L4.0 13.0L4.3 11.8L4.3 10.5ZM45.2 17.2L45.2 18.4L45.2 19.6L44.7 20.6L43.8 21.5L43.0 22.3L42.1 23.2L41.2 23.8L40.3 24.7L39.4 25.3L38.3 25.8L37.2 25.7L36.0 25.8L35.0 26.3L33.9 26.7L32.8 27.0L31.7 26.7L31.3 25.6L31.5 24.5L31.8 23.4L31.8 22.2L31.7 21.0L31.2 20.0L30.6 19.0L30.5 17.8L30.5 16.6L31.0 15.7L32.2 15.5ZM-0.7 -8.8L-3.5 -9.2L-6.4 -9.7L-9.1 -10.3L-11.9 -11.0L-14.7 -11.5L-17.5 -12.0L-20.4 -12.5L-23.2 -13.0L-25.9 -12.3L-27.0 -9.8L-27.8 -7.1L-26.6 -4.6L-25.6 -1.9L-26.2 0.8L-27.5 3.3L-27.1 6.0L-27.9 8.7L-26.5 10.9L-23.6 11.3L-20.6 11.5L-17.7 11.3L-14.8 10.8L-12.1 10.2L-9.3 9.7L-6.4 9.3L-3.6 8.8L-0.7 8.5Z' },
  okon: { c: 'M0.0 -4.2L5.0 -4.2L10.0 -4.4L15.0 -5.1L20.0 -6.4L25.0 -8.1L30.0 -9.6L35.0 -10.7L40.0 -11.6L45.0 -12.4L50.0 -13.3L55.0 -14.0L60.0 -14.5L65.0 -14.7L70.0 -14.3L75.0 -13.1L80.0 -11.2L85.0 -8.9L90.0 -7.0L93.0 -5.4L96.0 -3.9L98.0 -2.6L100.0 -1.0L100.0 1.5L98.0 4.1L96.0 5.1L93.0 6.6L90.0 8.1L85.0 9.8L80.0 11.3L75.0 12.3L70.0 13.0L65.0 13.2L60.0 13.2L55.0 13.1L50.0 12.8L45.0 12.6L40.0 12.0L35.0 11.2L30.0 9.9L25.0 8.3L20.0 6.8L15.0 5.5L10.0 4.7L5.0 4.3L0.0 4.5Z', p: 'M13.0 -2.8L10.0 -9.8L24.5 -15.4L30.0 -20.9L36.0 -8.8Z' },
  sandacz: { c: 'M0.0 -4.3L5.0 -4.6L10.0 -5.2L15.0 -6.3L20.0 -7.7L25.0 -9.3L30.0 -10.8L35.0 -12.0L40.0 -12.9L45.0 -13.4L50.0 -13.8L55.0 -14.1L60.0 -14.1L65.0 -13.7L70.0 -13.0L75.0 -11.7L80.0 -10.1L85.0 -8.2L90.0 -6.4L93.0 -5.0L96.0 -3.5L98.0 -2.5L100.0 -0.8L100.0 1.0L98.0 2.4L96.0 3.2L93.0 4.0L90.0 4.8L85.0 5.7L80.0 6.4L75.0 6.9L70.0 7.4L65.0 7.7L60.0 8.0L55.0 8.2L50.0 8.2L45.0 8.1L40.0 7.9L35.0 7.5L30.0 7.0L25.0 6.5L20.0 5.8L15.0 5.2L10.0 4.7L5.0 4.5L0.0 4.4Z', p: 'M35.9 -12.3L35.0 -13.1L34.1 -13.9L33.2 -14.6L32.3 -15.4L31.3 -16.2L30.4 -16.9L29.4 -17.6L28.4 -18.3L27.3 -18.6L26.2 -18.5L25.0 -18.2L23.9 -17.6L22.9 -17.1L21.8 -16.5L20.9 -15.8L19.9 -15.1L18.9 -14.3L18.0 -13.6L17.0 -12.9L16.1 -12.1L15.3 -11.2L14.4 -10.4L13.6 -9.5L12.8 -8.6L12.5 -7.6L12.3 -6.6L12.0 -5.5ZM32.5 7.0L31.9 7.7L31.3 8.5L30.7 9.3L29.9 10.0L29.1 10.6L28.3 11.1L27.5 11.6L26.6 12.1L25.7 12.5L24.8 12.9L23.8 13.3L22.9 13.6L22.0 13.7L21.1 13.7L20.3 13.4L19.5 13.0L18.8 12.3L18.2 11.6L17.6 10.8L17.1 9.9L16.6 9.1L16.4 8.3L16.4 7.5L16.6 6.6L17.1 6.0L17.9 5.5L18.8 5.1ZM45.2 17.2L43.2 20.7L40.2 24.0L36.4 27.0L32.2 29.1L28.0 30.4L24.0 30.7L20.5 29.9L18.4 28.1L18.0 26.0L19.4 23.8L22.0 21.7L25.0 19.8L28.5 17.8L32.2 15.5ZM0.0 -4.3L-2.0 -6.6L-4.5 -9.3L-7.5 -12.1L-11.0 -14.4L-14.3 -15.3L-16.1 -14.5L-16.3 -12.2L-15.4 -8.8L-13.8 -5.5L-12.4 -2.2L-11.9 0.0L-12.4 2.2L-13.8 5.5L-15.4 8.8L-16.3 12.2L-16.1 14.5L-14.3 15.3L-11.0 14.4L-7.5 12.1L-4.5 9.3L-2.0 6.6L0.0 4.3Z' },
  wegorz: { c: 'M0.0 -0.3L5.0 -0.8L10.0 -1.1L15.0 -1.4L20.0 -1.7L25.0 -1.9L30.0 -2.1L35.0 -2.3L40.0 -2.5L45.0 -2.6L50.0 -2.7L55.0 -2.8L60.0 -2.9L65.0 -2.9L70.0 -3.0L75.0 -3.0L80.0 -3.0L85.0 -2.9L90.0 -2.7L93.0 -2.3L96.0 -1.7L98.0 -1.1L100.0 -0.4L100.0 0.7L98.0 1.5L96.0 1.9L93.0 2.4L90.0 2.8L85.0 3.1L80.0 3.1L75.0 3.2L70.0 3.2L65.0 3.2L60.0 3.2L55.0 3.1L50.0 3.0L45.0 2.9L40.0 2.7L35.0 2.5L30.0 2.3L25.0 2.0L20.0 1.7L15.0 1.4L10.0 1.1L5.0 0.8L0.0 0.3Z', p: 'M2.0 1.5L-1.0 -1.5L34.5 -3.8L61.0 -4.9L67.0 -0.9Z' },
});

export const DOJ = (g, t0) => { const u = g - t0 + .1; return 1.5 * Math.exp(-.5 * (u + Math.sqrt(u * u + .5)) / .85); };
export const ODP = (g, t1, v = .5) => { const u = Math.max(0, g - t1); return v * (Math.sqrt(u * u + .16) - .4); };

export const RYBKA = (x, y, k, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-62 0C-44 -18 6 -22 34 -8L62 -24C56 -8 56 8 62 24L34 8C6 22 -44 18 -62 0Z" fill="${k}" stroke="#241726" stroke-width="6" stroke-linejoin="round"/><circle cx="-38" cy="-4" r="5" fill="#241726"/></g>`;

export const TEX = k => { const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d'); x.fillStyle = k; x.fillRect(0, 0, 8, 8); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

export const TWOR = k => new THREE.MeshToonMaterial({ map: TEX(k) }), BRYLA = (geo, k) => { const o = new THREE.Mesh(geo, TWOR(k)); otoczka(o, .005); return o; };

export const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;

// dwa lub cztery kafle pod sceną (2 = rząd, 4 = siatka); K: [klasa, od, podpis, wynik]
export const K2 = (...K) => `<div class="kafle2${K.length > 2 ? ' siatka' : ''}" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
export const KD = (...a) => K2(...a).replace(/top: ?\d+px/, 'top:1215px');
// podpis na stałej wysokości ekranu, wyśrodkowany na c (px)
export const PODP = (c, y, t, k, od, sz = 170) => `<div class="podp" style="left:${c - sz / 2}px;width:${sz}px;top:${y}px;background:${k}" data-od="${od}">${t}</div>`;
export const CTA = od => `<div class="opis" style="top:560px;max-width:620px" data-od="${od}">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`;
// dwa kolejne tytuły w tym samym miejscu
export const HH = (a, b, t, c, d) => `<div data-od=".1" data-do="${t}">${H(a, b, .1)}</div><div data-od="${t}">${H(c, d, t)}</div>`;

// danio pręgowany: ukleja ze złotym bokiem i granatowymi pasami wzdłuż ciała (własna kopia tekstury)
export const DANIO = w => { const r = ryba3d('ukleja', w), M = new Map(); r.traverse(o => { const m = o.isMesh && o.material, im = m && m.map && m.map.image; if (!im || im.width < 256) return;
  if (!M.has(m.map)) { const c = document.createElement('canvas'), W = c.width = im.width, Hh = c.height = im.height, x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#fff0bf'; x.fillRect(0, 0, W, Hh); x.globalCompositeOperation = 'source-atop'; x.strokeStyle = '#2b3f8f'; x.lineCap = 'round'; x.lineWidth = Hh * .026;
    if (W >= 1024) for (const strona of [0, 1]) for (let i = 0; i < 4; i++) { const v = .17 + i * .062, y = (strona ? 1 - v : v) * Hh; x.beginPath(); x.moveTo(0, y); x.lineTo(W * .74, y); x.stroke(); }
    x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0);
    const t = m.map.clone(); t.source = new THREE.Source(c); t.needsUpdate = true; M.set(m.map, t); }
  o.material = m.clone(); o.material.userData = m.userData; o.material.onBeforeCompile = m.onBeforeCompile; o.material.map = M.get(m.map); if (o.material.emissiveMap) o.material.emissiveMap = M.get(m.map); }); return r; };
// przemalowanie całej ryby: fn(x, W, H) rysuje po kopii tekstury (oryginał gatunku bez zmian, przezroczystość zostaje)
export const PRZEMALUJ = (r, fn) => { const M = new Map(); r.traverse(o => { const m = o.isMesh && o.material, im = m && m.map && m.map.image; if (!im || im.width < 128) return;
  if (!M.has(m.map)) { const c = document.createElement('canvas'), W = c.width = im.width, Hh = c.height = im.height, x = c.getContext('2d'); x.drawImage(im, 0, 0); fn(x, W, Hh); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); const t = m.map.clone(); t.source = new THREE.Source(c); t.needsUpdate = true; M.set(m.map, t); }
  o.material = m.clone(); o.material.userData = m.userData; o.material.onBeforeCompile = m.onBeforeCompile; o.material.map = M.get(m.map); if (o.material.emissiveMap) o.material.emissiveMap = M.get(m.map); }); return r; };
// skracanie i odrastanie płetwy: OGON(r)(k) – k = widoczna część ogonowej (1 = cała); BEZTL(r, k) – to samo dla tłuszczowej (0 = brak)
const TNIJ = (o, rys) => { const m = o.material, im = m.map.image, c = document.createElement('canvas'), W = c.width = im.width, Hh = c.height = im.height, x = c.getContext('2d'), t = m.map.clone(); t.source = new THREE.Source(c); o.material = m.clone(); o.material.userData = m.userData; o.material.onBeforeCompile = m.onBeforeCompile; o.material.map = t; if (o.material.emissiveMap) o.material.emissiveMap = t;
  let old = -1; const set = k => { k = Math.round(k * 200) / 200; if (k === old) return; old = k; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, W, Hh); x.drawImage(im, 0, 0); if (k < 1) rys(x, W, Hh, k); t.needsUpdate = true; }; return set; };
export const OGON = r => { const W = r.userData.wnetrze, v = new THREE.Vector3(); let naj = null, mx = 1e9; r.updateMatrixWorld(true); r.traverse(o => { if (!o.isMesh || !o.material.map?.image || o.geometry.type !== 'PlaneGeometry') return; const q = W.worldToLocal(o.getWorldPosition(v)).x; if (q < mx) { mx = q; naj = o; } });
  return TNIJ(naj, (x, Wd, Hh, k) => { const u = y => Wd * .8 * (1 - k) + Wd * .012 * (Math.sin(y * .11) + Math.sin(y * .047 + 1)), L = () => { for (let y = -6; y <= Hh + 6; y += 6) x.lineTo(u(y), y); }; x.globalCompositeOperation = 'source-atop'; x.strokeStyle = '#241726'; x.lineWidth = 22; x.lineJoin = 'round'; x.beginPath(); L(); x.stroke(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.moveTo(-9, -9); L(); x.lineTo(-9, Hh + 9); x.fill(); }); };
export const BEZTL = (r, k = 0) => { r.traverse(o => { if (o.isMesh && o.material.map?.image?.width === 140) { if (!k) o.visible = false; else TNIJ(o, (x, W, Hh, q) => { x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#241726'; x.fillRect(0, 0, W, Hh * (1 - q) + 9); x.globalCompositeOperation = 'destination-out'; x.fillRect(0, 0, W, Hh * (1 - q)); })(k); } }); return r; };
// młody łosoś atlantycki (smolt): kształt pstrąga, srebrny bok, chłodny ciemniejszy grzbiet
export const SMOLT = w => PRZEMALUJ(ryba3d('pstrag', w), (x, W, Hh) => { x.globalCompositeOperation = 'saturation'; x.fillStyle = '#808080'; x.fillRect(0, 0, W, Hh); x.globalCompositeOperation = 'screen'; x.fillStyle = '#1f2a33'; x.fillRect(0, 0, W, Hh); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#dfeaf2'; x.fillRect(0, 0, W, Hh); });
// ciernik: smukła mała ryba z trzema wolnymi kolcami przed płetwą grzbietową, oliwkowy grzbiet i srebrny bok
export const CIERNIK = w => { const r = ryba3d('ciernik', w);
  const A = r.userData.ryba.anat, W = r.userData.wnetrze; for (const [f, y, h] of [[-.3, .1, .085], [-.4, .118, .095], [-.52, .122, .045]]) { const k = new THREE.Mesh(new THREE.ConeGeometry(.013 * A.Lb, h * A.Lb * 1.25, 8), TWOR('#6f6a45')); k.position.set(A.pysk[0] + f * A.Lb, A.pysk[1] + (y + h * .3) * A.Lb, 0); k.rotation.z = .5 * Math.sign(A.pysk[0] || 1); otoczka(k, .12 * .013 * A.Lb); k.traverse(o => o.layers.set(POSTACIE)); W.add(k); } return r; };
// pyszczak z jeziora Malawi: kształt karasia, niebieski z ciemnymi pręgami
export const PYSZCZAK = w => PRZEMALUJ(ryba3d('karas', w), (x, W, Hh) => { x.globalCompositeOperation = 'color'; x.fillStyle = '#4f9fe8'; x.fillRect(0, 0, W, Hh); if (W >= 1024) { x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgba(28,40,96,.72)'; for (let i = 0; i < 6; i++) { const u = W * (.12 + i * .105); x.beginPath(); x.ellipse(u, Hh / 2, W * .02, Hh * .5, 0, 0, 7); x.fill(); } } });
const losT = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };   // własna losowość, nie rusza R()
// piskorz: ciemne pasy wzdłuż boku i wąsiki przy pysku (Wikipedia, FishBase)
export const PISKORZ = w => { const r = PRZEMALUJ(ryba3d('piskorz', w), (x, W, Hh) => { if (W < 1024) return; x.strokeStyle = 'rgba(58,36,16,.85)'; x.lineCap = 'round'; for (const [v, g] of [[.25, .06], [.75, .06], [.36, .016], [.64, .016]]) { x.lineWidth = Hh * g; x.beginPath(); x.moveTo(0, v * Hh); x.lineTo(W * .9, v * Hh); x.stroke(); } });
  const W = r.userData.wnetrze, A = r.userData.ryba.anat, k = Math.sign(A.pysk[0] || 1); for (const s of [-1, 1]) for (const [a, l, dx] of [[-.35, .05, 0], [-.8, .045, .012], [-1.2, .035, .024]]) { const m = new THREE.Mesh(new THREE.ConeGeometry(.0035 * A.Lb, l * A.Lb, 6), TWOR('#7a5426')); m.position.set(A.pysk[0] - (.008 + dx) * A.Lb * k, A.pysk[1] - .012 * A.Lb, s * .014 * A.Lb); m.rotation.z = -k * (Math.PI / 2 - a); m.translateY(l * .45 * A.Lb); m.layers.set(POSTACIE); W.add(m); } return r; };
export const WIRUS = (x, y, s = 1, k = '#c0397a') => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#241726" stroke-width="5">${[...Array(8)].map((_, i) => `<g transform="rotate(${i * 45})"><path d="M0 -26V-42" /><circle cy="-46" r="6" fill="${k}"/></g>`).join('')}<circle r="28" fill="${k}"/><circle cx="-9" cy="-7" r="6" fill="#fff" stroke="none" opacity=".7"/></g>`;

// zbiornik z jasną tylną ścianą, listwami i dnem; w, h, gl = szerokość, wysokość, głębokość (stoi na dnie jeziora)
export const AKWA = (Z, { w = .95, h = .78, gl = .4, kol = '#8fd3ea', dx = 0, dz = 0 } = {}) => { const G = new THREE.Group(), D3 = (o, x, y, z) => { o.position.set(x, y, z); G.add(o); return o; };
  D3(BRYLA(new THREE.BoxGeometry(w + .04, .035, gl + .04), '#4a535f'), 0, .017, 0); const t = document.createElement('canvas'); t.width = 16; t.height = 256; const c = t.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 256), K = new THREE.Color(kol);
  g.addColorStop(0, '#' + K.clone().lerp(new THREE.Color('#ffffff'), .45).getHexString()); g.addColorStop(1, '#' + K.clone().multiplyScalar(.72).getHexString()); c.fillStyle = g; c.fillRect(0, 0, 16, 256); const tx = new THREE.CanvasTexture(t); tx.colorSpace = THREE.SRGBColorSpace;
  D3(new THREE.Mesh(new THREE.BoxGeometry(w, h, .014), new THREE.MeshToonMaterial({ map: tx, gradientMap: TWOR('#ffffff').gradientMap })), 0, .035 + h / 2, -gl / 2);
  D3(BRYLA(new THREE.BoxGeometry(w - .02, .02, gl - .03), '#d9c49a'), 0, .043, 0);
  [-1, 1].forEach(s => { D3(BRYLA(new THREE.BoxGeometry(.02, h, .02), '#4a535f'), s * w / 2, .035 + h / 2, gl / 2); D3(BRYLA(new THREE.BoxGeometry(.02, h, .02), '#4a535f'), s * w / 2, .035 + h / 2, -gl / 2); D3(BRYLA(new THREE.BoxGeometry(.022, .024, gl), '#4a535f'), s * w / 2, h + .04, 0); });
  D3(BRYLA(new THREE.BoxGeometry(w + .02, .024, .022), '#4a535f'), 0, h + .04, -gl / 2); G.traverse(o => o.layers.set(POSTACIE)); G.position.set(Z.x + dx, Z.b, Z.z + dz); scene.add(G); return G; };
// ryba krążąca w poziomej elipsie (rx, rz) z okresem w sekundach; zawsze głową wzdłuż toru
export const KRAZY = (r, Z, y, { rx = .3, rz = .11, okres = 9, f = 0, dz = 0, dx = 0, kier = 1 } = {}) => { r.userData.bezKolizji = true; postaw(r, Z.x, Z.b + .3, Z.z); const Y = typeof y === 'function' ? y : () => y;
  r.userData.ruch = g => { const a = kier * 6.2832 * g / okres + f, q = d => [Z.x + dx + rx * Math.cos(a + d), Z.z + dz + rz * Math.sin(a + d)], p = q(0), n = q(.05 * kier); return { x: p[0], y: Z.b + Y(g) + .01 * Math.sin(1.1 * g + f), z: p[1], patrzNa: [p[0] + 40 * (n[0] - p[0]), p[1] + 40 * (n[1] - p[1])] }; }; return r; };

export function nauka({ nr, D, DP = D, KOTW = null }) {
  const { S0, T } = zegar(D, DP, KOTW); let KL = null;
  const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50], kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
  const PM = [-20, 11.4], PMY = .65, XW = -22.4, ZW = -1.6;
  // ryba po torze x(g), y(g); kier -1 = głową w lewo, 1 = w prawo
  const TOREM = (r, x, y, z, kier = -1) => { r.userData.bezKolizji = true; postaw(r, x(S0[0]), y(S0[0]), z); r.userData.ruch = g => ({ x: x(g), y: y(g) + .008 * Math.sin(1.1 * g), z, patrzNa: [x(g) + 20 * kier, z] }); return r; };
  // wędkarz na pomoście, pod nim ryba (gat: funkcja tworząca)
  function POMOST(n, { swiat = LATO, ryba = () => OK(.15), noc = false, ry = -.56, rx = .55, v = .06, od = n, klucze = null, dodaj = null } = {}) {
    nowaScena({ ...(noc ? NOCNA : swiat), seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
    if (noc) { const ks = ksiezyc(-28.5, 29.5, 90, 3.6), oko = new THREE.Vector3(PM[0] - .35, .07, PM[1] - 6.2); anim.push(() => ks.lookAt(oko)); }
    pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[od - 1];   // od = pierwsza scena ujęcia ciągłego
    KL = klucze ? klucze(px, pz) : [[g0, [px - .5, .07, pz - 6.4], [px + .1, .12, pz]], [g0 + 15, [px - .2, .06, pz - 6.1], [px + .1, .1, pz]]];
    kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
    const st = { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .15, kierWedki: [-.1, .5, 1], chwytWedki: [-.035, .59, .14] };
    postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + (noc ? .35 : .1), PMY, pz + .45);
    PLYNIE(ryba(), px + rx, ry, pz - 4, g0, v); if (dodaj) dodaj(px, pz);
  }
  // łąka przy brzegu (nad wodą): kamera od strony jeziora, patrzy na trawę; b = wysokość gruntu, h(x, z) = teren
  function LAKA(n, { swiat = NOCNA, x = -13, wys = 1.0, dal = 2.3, cy = .22, y0 = .62, jazda = .12, pas = .32 } = {}) {
    const noc = swiat === NOCNA; nowaScena({ ...swiat, ...(noc ? { trawa: '#6d9a62', hemiI: 2.1, slonceI: 1.7 } : {}), seed: 5 }); swiatJezioro({ polka: -1.6, bezKonarow: true }); ujecie(S0[n - 1]); let z = 12; while (z < 60 && TEREN(x, z) < wys) z += .1; const b = TEREN(x, z), g0 = S0[n - 1], g1 = S0[n];
    if (swiat === NOCNA) { const ks = ksiezyc(x + 21, 33, z + 80, 3.6); const oko = new THREE.Vector3(x, b + y0, z - dal); anim.push(() => ks.lookAt(oko)); }
    const K = (t, dx) => [t, [x + dx, Math.max(b + y0, TEREN(x + dx, z - dal) + .35), z - dal], [x + dx * .3, b + cy, z]]; KL = [K(g0, -jazda), K(g1, jazda)]; kamera(n); ustawObszar(x, z); bezRoslin(x - 3, x + 3, z - dal - .6, z + 2.4);
    // równa darń na wierzchu tekstury terenu (z bliska kępki z tekstury wyglądały jak rozmazane plamy); brzeg płynnie zanika
    { const g = new THREE.PlaneGeometry(9, 8, 36, 32), p = g.attributes.position, k = [], C1 = new THREE.Color(noc ? '#3f7d5c' : '#74b02e'), w = v => sm(Math.min(1, Math.max(0, v))); for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i); k.push(C1.r, C1.g, C1.b, w((4.5 - Math.abs(X)) / 1.5) * w((4 - Math.abs(Y)) / 1.5)); p.setXYZ(i, X + x, TEREN(X + x, Y + z + .8) + .006, Y + z + .8); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(k, 4)); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.renderOrder = 1; m.layers.set(NOINK); scene.add(m); }
    { const q = losT(77), N = 9000, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([-.007, -.02, 0, .007, -.02, 0, -.005, .045, .008, .007, -.02, 0, .005, .045, .008, -.005, .045, .008, -.005, .045, .008, .005, .045, .008, 0, .1, .034], 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(Array(9).fill([0, 1, 0]).flat(), 3));
      const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.DoubleSide }), N), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), K1 = new THREE.Color(), P = new THREE.Vector3(), Sk = new THREE.Vector3(); let i = 0;
      for (let k = 0; k < 14000 && i < N; k++) { const X = x + (q() - .5) * 4.6, dz = -dal + .75 + q() * (dal + 2.6), u = q(), v = q(), w = q(); if (Math.abs(dz) < .13 && u > .25) continue; const s = (dz < 0 ? .45 : .7) + .7 * u; m.setMatrixAt(i, M.compose(P.set(X, TEREN(X, z + dz), z + dz), Q.setFromEuler(E.set((v - .5) * .4, w * 6.28, 0)), Sk.set(s, s, s))); m.setColorAt(i++, K1.set(noc ? ['#3f7a4a', '#5a9a58', '#2f6440'][k % 3] : ['#6fb03a', '#8cc84a', '#559a34'][k % 3])); }
      m.count = i; m.frustumCulled = false; m.layers.set(NOINK); scene.add(m); }
    return { x, z, b, g0, g1, h: TEREN }; }
  // spokojne miejsce nad dnem jeziora; klucze = [[ułamek sceny, dx, cy, dal]…] daje ruch kamery
  function ZWIR(n, { swiat = CHLOD, cy = .5, dal = 2.55, x = XW, z = ZW, jazda = .09, y0 = .8, rosl = 1, klucze = null } = {}) {
    nowaScena({ ...swiat, seed: 5 }); swiatJezioro({ polka: -1.6, bezKonarow: true }); ujecie(S0[n - 1]); const b = TEREN(x, z), g0 = S0[n - 1], g1 = S0[n], K = (t, dx, c = cy, d = dal) => [t, [x + dx, b + y0 - cy + c, z + d], [x + dx * .3, b + c, z]];
    KL = klucze ? klucze.map(([u, dx, c, d]) => K(g0 + u * (g1 - g0), dx, c, d)) : [K(g0, -jazda), K(g1, jazda)];
    kamera(n); ustawObszar(x, z); babelki(4); mul(90); promienie(5, swiat === NOCNA ? .08 : .2); bezRoslin(x - 1.9, x + 1.9, z - 1.4, z + 2.8); drobiazgi(x, z, 12, 2.8);
    if (rosl) rdestnice(x - .9, z - 1.0, .3, 5, .5, .8); else { kamien(x - .8, z - 1.1, .22); kamien(x - .35, z - 1.5, .12); }
    if (rosl > 1) { rdestnice(x - .35, z - 1.1, .3, 5, .6, .95); rdestnice(x + .35, z - 1.5, .3, 5, .6, 1.0); } kamien(x + .95, z - 1.1, .3);
    const L = (r, dx, y, dz, o = {}) => STOI(r, x + dx, b + y, z + dz, o); return { x, z, b, g0, g1, L }; }
  // jedno ujęcie przez kilka scen: ten sam świat w każdej z nich, kamera płynie po kluczach [czas globalny, x, wysokość kamery nad dnem, wysokość celu, odległość, przesunięcie kamery w bok]
  // x = środki stanowisk (rekwizyty stawia scena), czas we wszystkich torach = czas całego filmu (S0, T)
  function CIAG(n, { swiat = CHLOD, klucze, x0 = XW, x1 = XW, z = ZW }) {
    nowaScena({ ...swiat, seed: 5 }); swiatJezioro({ polka: -1.6, bezKonarow: true }); ujecie(S0[n - 1]);
    KL = klucze.map(([t, x, yk, yc, d, dx = 0]) => { const b = TEREN(x, z); return [t, [x + dx, Math.max(b + yk, TEREN(x + dx, z + d) + .4), z + d], [x + dx * .4, b + yc, z]]; });
    kamera(n); ustawObszar((x0 + x1) / 2, z); babelki(6); mul(40); promienie(6, .2); bezRoslin(x0 - 1.9, x1 + 1.9, z - 1.4, z + 3.2);
    { const M = new THREE.Matrix4(), O = new THREE.Matrix4().makeScale(0, 0, 0); scene.traverse(o => { if (!o.isInstancedMesh) return; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); const X = M.elements[12], Y = M.elements[13], Zz = M.elements[14]; if (Y < -.2 && X > x0 - .9 && X < x1 + .9 && Zz > z - .6 && Zz < z + 3) o.setMatrixAt(i, O); } o.instanceMatrix.needsUpdate = true; }); }   // trawa denna nie rośnie przez akwaria ani przed obiektywem
    return { x: x0, z, b: TEREN(x0, z), st: x => ({ x, z, b: TEREN(x, z) }) }; }
  const MIJA = (Z, w, y, dz, t0, v, gat = 'ploc') => { const r = ryba3d(gat, w), f = t0 * 3.1; return TOREM(r, g => Z.x + .95 - v * (g - t0) + .012 * Math.sin(1.4 * g + f), g => Z.b + y + .014 * Math.sin(.9 * g + f), Z.z + dz); };
  const start = (SC, kadry, ciagla = () => false) => uruchom({ sceny: SC, liczba: D.length, tytul: `RYBIA NAUKA <b>#${String(nr).padStart(2, '0')}</b>`, ruchRzeczywisty: true, bezPrzenikania: true, ciagla, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }), kadry });
  return { S0, T, TOREM, POMOST, LAKA, ZWIR, CIAG, MIJA, start };
}
