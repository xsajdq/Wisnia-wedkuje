// FILM „Rybia Nauka #32 – czym gryzie karp?”
// Lektor i źródła: data/nauka/zeby.json, scenariusz: nauka/scenariusze/zeby.md.
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, PRZYNETY, zylka, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, ksiezyc, toon, otoczka, mietus3d, wegorz3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, ustawSufit, snieg, JESIEN, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [7.0, 9.0, 8.4, 8.4, 9.7, 7.7, 10.6, 8.0, 7.4, 10.9, 10.4, 9.2, 9.2];
const DP = [7.0, 9.0, 8.4, 8.4, 9.7, 7.7, 10.6, 8.0, 7.4, 10.9, 10.4, 9.2, 9.2];
const KOTW = null;
const { S0, T } = zegar(D, DP, KOTW);
let KL = null; const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
const ploc = w => ryba3d('ploc', w), SA = w => sandacz(w, { mina: 'spokojny' }), SZ = w => szczupak(w, { mina: 'spokojny' }), OK = w => okon3d(w, { mina: 'spokojny' });
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;
const drobiazgi = (x, z, ziarno, promien = 2.4) => drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien, ziarno });
const prosto = r => { const f = r.userData.ruch; r.userData.ruch = g => { const p = f(g); return { ...p, patrzNa: [p.x + 20, p.z] }; }; return r; };
const DZIEN9 = { ...LATO, wodaC: '#8ad0c6', wodaG: '#3f9490', wodaK: .062 };
const NOCNA = { ...LATO, ...NOC, niebo: ['#0f1840', '#26376e', '#56679e'], trawa: '#3f5c3c', wodaC: '#3f76a0', wodaG: '#183f60', wodaK: .08, hemiG: '#a9bdf0', hemiD: '#4a5674', hemiI: 1.0, slonceI: .9, przyciemnij: { jasnosc: 1.3, kolor: '#b9c6f0' } };
const ZMIERZCH = { ...LATO, wodaC: '#6fb0b0', wodaG: '#2f6f7c', wodaK: .07 };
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
  const noc = false; nowaScena({ ...(noc ? NOCNA : LATO), seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); if (noc) { const ks = ksiezyc(-28.5, 29.5, 90, 3.6), oko = new THREE.Vector3(PM[0] - .35, .07, PM[1] - 6.2); anim.push(() => ks.lookAt(oko)); } pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[n - 1];
  KL = [[g0, [px - .5, .07, pz - 6.4], [px + .1, .12, pz]], [g0 + 15, [px - .2, .06, pz - 6.1], [px + .1, .1, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
  const st = { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .15, kierWedki: [-.1, .5, 1], chwytWedki: [-.035, .59, .14] };
  postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + (noc ? .35 : .1), PMY, pz + .45);
  if (n === 1) PLYNIE(SZ(.17), px + .34, -.46, pz - 4, g0, .07); else PLYNIE(ryba3d(n === 6 ? 'leszcz' : 'karp', .17), px + (n === 6 ? .36 : .55), n === 6 ? -.7 : -.42, pz - 4, g0, .06);
}

// żyłka od punktu na rybie (haka) w górę, poza kadr
const HAK = (r, fx, fy, kon = () => [-.5, 1.4, .1]) => { const o = naRybie(r, fx, fy), v = new THREE.Vector3(), lin = new THREE.Line(new THREE.BufferGeometry().setFromPoints([v.clone(), v.clone()]), new THREE.LineBasicMaterial({ color: '#eef8f6' })); lin.frustumCulled = false; lin.layers.set(NOINK); scene.add(lin);
  anim.push(g => { o.updateWorldMatrix?.(true, false); o.getWorldPosition(v); const a = lin.geometry.attributes.position; a.setXYZ(0, v.x, v.y, v.z); const c = kon(g); a.setXYZ(1, v.x + c[0], v.y + c[1], v.z + c[2]); a.needsUpdate = true; }); };
// ziarna kukurydzy: poz(g) = [x, y, z] albo null (niewidoczne)
function ZIARNO(poz, dl = .13) { const k = PRZYNETY.kukurydza({ dl: dl * .8, haczyk: false, luzem: true }); k.traverse(o => o.layers.set(POSTACIE)); scene.add(k); anim.push(g => { const p = poz(g); k.visible = !!p; if (p) { k.position.set(p[0], p[1], p[2]); k.rotation.z = p[3] ?? 1.35; } }); return k; }
// głowa w dół (żerowanie) i kiwanie głową przy żuciu: w(g) = 0..1, cykl 0,75 s (Sibbing: 0,6–0,9 s)
const POCHYL = (r, kat) => anim.push(g => { r.userData.wnetrze.rotation.z -= typeof kat === 'function' ? kat(g) : kat; });
const ZUJE = (r, w, amp = .07) => anim.push(g => { r.userData.wnetrze.rotation.z += amp * w(g) * (.5 - .5 * Math.cos(2 * Math.PI * g / .75)); });
const okno = (a, b, k = .4) => g => sm((g - a) / k) * (1 - sm((g - b) / k));
// kręgi dźwięku od gardła ryby (na wierzchu)
function CHRUP(r, od) { const P = naRybie(r, -.24, 0), v = new THREE.Vector3(); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.94, 1, 56), new THREE.MeshBasicMaterial({ color: '#fff4c2', transparent: true, depthTest: false, depthWrite: false, fog: false })); m.layers.set(NAKLADKA); m.renderOrder = 60; scene.add(m);
    anim.push(g => { const u = ((g - od) / 1.5 - i / 4), f = u - Math.floor(u); m.visible = u > 0; P.getWorldPosition(v); m.position.copy(v); m.scale.setScalar(.05 + .5 * f); m.material.opacity = .85 * (1 - f) * Math.min(1, f * 8); }); } }
// racicznice (małe pasiaste małże) na kamieniu
function RACICZNICE(x, y, z, n = 15, R0 = .2) { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const q = c.getContext('2d'); q.fillStyle = '#d9b978'; q.fillRect(0, 0, 128, 64); q.strokeStyle = '#8a6238'; q.lineWidth = 5; for (let i = 0; i < 4; i++) { q.beginPath(); for (let k = 0; k <= 16; k++) q.lineTo(k * 8, 8 + i * 16 + (k % 2 ? 3 : -3)); q.stroke(); }
  const mapa = new THREE.CanvasTexture(c); mapa.colorSpace = THREE.SRGBColorSpace; const geo = new THREE.SphereGeometry(1, 20, 14), po = geo.attributes.position; for (let i = 0; i < po.count; i++) { const k = 1 - .42 * po.getX(i); po.setY(i, po.getY(i) * k * (po.getY(i) < 0 ? .5 : 1)); po.setZ(i, po.getZ(i) * k); } geo.computeVertexNormals(); const zaj = [];
  for (let i = 0; i < n * 6 && zaj.length < n; i++) { const a = window.losuj() * 6.28, d = R0 * Math.sqrt(window.losuj()), X = d * Math.cos(a), Y = d * Math.sin(a); if (zaj.some(q => Math.hypot(q[0] - X, q[1] - Y) < .062)) continue; zaj.push([X, Y]); const g = new THREE.Group(), m = new THREE.Mesh(geo, toon('#ffffff', { map: mapa })); m.scale.set(.034, .02, .021); g.add(m); otoczka(g, .005); g.rotation.set(.5 * window.losuj() - .25, 6.28 * window.losuj(), .5 * window.losuj() - .25); g.traverse(o => o.layers.set(POSTACIE)); g.position.set(x + d * Math.cos(a), y, z + .7 * d * Math.sin(a)); scene.add(g); } }
// muł wypłukiwany przez skrzela
function MULZE(r, od, doT) { const P = naRybie(r, -.2, -.08), v = new THREE.Vector3(); chmura(46, (g, i, l) => { const u = (g - od) / 1.7 - i / 46, f = u - Math.floor(u), tb = g - f * 1.7; if (u < 0 || tb > doT) return null; P.getWorldPosition(v); return [v.x + (.04 + .42 * f) * (.55 + .7 * l[0]), v.y - .01 - .16 * f * l[1], v.z + .24 + .1 * (l[2] - .5), (.35 + 1.1 * f) * (f > .8 ? (1 - f) * 5 : 1)]; }, { kolor: '#5f4a2e', r: .017, op: .6 }); }
function JEZIORO(n) {
  const M = [2, 5, 8, 11].includes(n) ? 1 : 0; nowaScena({ ...(M ? KWIECIEN : DZIEN9), seed: M ? 9 : 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = M ? -19.9 : -23.0, z = M ? -2.0 : -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]], g0 = S0[n - 1], g1 = S0[n];
  KL = [K(g0, -.06, b + .85, 2.15, 0, b + .36), K(g1, .06, b + .85, 2.05, 0, b + .36)]; if (M) bezRoslin(x - .75, x + .9, z - .25, z + 2.4);
  if ([1, 2, 6].includes(n)) KL = [K(g0, -.05, b + .55, 2.05, 0, b + .06), K(g1, .04, b + .52, 1.85, -.02, b + .05)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .2); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const L = (r, dx, y, dz, o = {}) => STOI(r, x + dx, b + y, z + dz, o), G = (g, w) => ryba3d(g, w), KU = (dx, dz, zn = null, r = null) => { const P = r && naRybie(r, -.5, -.03), v = new THREE.Vector3(), p0 = [x + dx, TEREN(x + dx, z + dz) + .03, z + dz]; ZIARNO(g => { if (zn === null || g < zn) return p0; const u = (g - zn) / .28; if (u > 1) return null; P.getWorldPosition(v); const k = u * u; return [lerp(p0[0], v.x, k), lerp(p0[1], v.y, k), lerp(p0[2], v.z, k), 1.35 - 1.2 * k]; }); };
  if (n === 1) { const r = L(G('karp', .27), .12, .22, .12, { wejdzie: g0 - 1.6 }); POCHYL(r, .36); ZUJE(r, okno(g0 + 1.1, g1)); KU(-.34, .16, g0 + .75, r); KU(-.46, .05); KU(-.4, .32); podpis(r, '10 zębów', 40, -250, 1.0, 6.9, -.24, .02); }
  if (n === 2) { const r = L(G('karp', .27), .12, .22, .12, { wejdzie: g0 - 1.6 }); POCHYL(r, .36); KU(-.34, .16, T(n, 5.5), r); KU(-.46, .05); KU(-.4, .32); }
  if (n === 3) { const r = L(G('karp', .19), 0, .72, .1, { wejdzie: g0 - 1.6 }); podpis(r, 'za skrzelami', -290, 60, 1.0, 8.3, -.22, .02); }
  if (n === 4) { const r = L(G('karp', .19), 0, .72, .1, { wejdzie: g0 - 1.6 }); ZUJE(r, okno(T(n, 2.3), g1), .05); }
  if (n === 5) { const r = L(G('karp', .28), .0, .48, .12, { wejdzie: g0 - 1.6 }); ZUJE(r, okno(T(n, 1.7), g1), .13); podpis(r, 'unosi głowę', -10, -230, 4.7, 9.6, -.15, .05); podpis(r, 'mięśnie tułowia', 60, 230, 2.6, 4.6, -.55, -.02); }
  if (n === 6) { const r = L(G('karp', .27), .12, .24, .12, { wejdzie: g0 - 1.6 }); POCHYL(r, g => .36 * (1 - .75 * sm((g - T(n, 1.9)) / 1.0))); ZUJE(r, okno(T(n, 2.3), g1), .12); KU(-.34, .16, T(n, 1.6), r); KU(-.46, .05); KU(-.4, .32); CHRUP(r, T(n, 3.5)); }
  if (n === 7) { for (const [a, c, k, R0] of [[-.32, .3, 9, .17], [.02, .48, 6, .13], [.34, .34, 8, .16]]) RACICZNICE(x + a, TEREN(x + a, z + c) + .03, z + c, k, R0); const r = L(G('karp', .25), .12, .5, .1, { wejdzie: g0 - 1.6 }); POCHYL(r, .2); ZUJE(r, okno(T(n, 1), g1), .09); }
  if (n === 8) { const r = L(G('karp', .27), .0, .54, .12, { wejdzie: g0 - 1.6 }); POCHYL(r, .16); MULZE(r, T(n, 3.0), g1); L(G('lin', .11), .28, .8, -.4, { wejdzie: g0 - .6, f: 2 }); }
  if (n === 9) { const r = L(G('karp', .27), .14, .46, .12, { wejdzie: g0 - 1.6 }), P = naRybie(r, -.5, -.02), v = new THREE.Vector3(), tw = T(n, 1.5), pysk = () => P.getWorldPosition(v);
    ZIARNO(g => { const u = g - tw; if (u < 0) return null; const s0 = pysk(), d = .34 * (1 - Math.exp(-3.2 * u)); return [s0.x - .02 - d, Math.max(TEREN(s0.x - d, s0.z) + .03, s0.y - .045 * u), s0.z + .03, 1.35 + 1.6 * (1 - Math.exp(-1.5 * u))]; });
    chmura(16, (g, i, l) => { const u = g - tw - .02 * i; if (u < 0 || u > 1.3) return null; const s0 = pysk(), d = (.1 + .3 * l[0]) * (1 - Math.exp(-3 * u)); return [s0.x - d, s0.y + .08 * (l[1] - .5) - .05 * u, s0.z + .08 * (l[2] - .5), (1 - u / 1.3) * 1.2]; }, { kolor: '#a89468', r: .012, op: .65 }); }
  if (n === 10) { const r = L(G('karp', .19), 0, .74, .1, { wejdzie: g0 - 1.6 }); void r; }
  if (n === 11) { const w = L(G('wzdrega', .16), -.12, .76, .05, { wejdzie: g0 - .8 }), li = L(G('lin', .15), .2, .53, 0, { wejdzie: T(n, 3.2) }), ka = L(G('karas', .16), -.24, .36, .15, { wejdzie: T(n, 3.8) }), le = L(G('leszcz', .19), .2, .16, .2, { wejdzie: T(n, 5.4) });
    podpis(w, 'jak piła', -190, 40, 3.0, 10.3, -.3, .02); podpis(li, 'spłaszczone', -330, -50, 5.0, 10.3, -.3, .02); podpis(ka, 'spłaszczone', -60, 110, 5.3, 10.3, -.3, 0); podpis(le, '5 w rzędzie', -330, 60, 6.5, 10.3, -.3, 0); }
  if (n === 13) { L(SZ(.21), -.02, .48, .12, { wejdzie: g0 - 1 }); L(G('ploc', .11), .26, .78, -.4, { wejdzie: g0 - .4, f: 2 }); }
}

// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const TLO = '<rect width="810" height="560" fill="#fff8e6"/>';
const RYBKA = (x, y, s, zle) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0Q14 -13 34 -11Q48 -8 56 -2L70 -12V12L56 2Q48 8 34 11Q14 13 0 0Z" fill="${zle ? '#f08a7a' : '#8fd08a'}" stroke="#241726" stroke-width="4" stroke-linejoin="round"/><circle cx="13" cy="-2" r="3" fill="#241726"/>${zle ? '<path d="M22 -14L50 14M50 -14L22 14" stroke="#c0301a" stroke-width="6" stroke-linecap="round"/>' : ''}</g>`;
const SIATKA = (n, padlo, kol, x0, y0, dx, dy, s) => Array.from({ length: n }, (_, i) => RYBKA(x0 + (i % kol) * dx, y0 + Math.floor(i / kol) * dy, s, i < padlo)).join('');
const TLK = h => `<rect width="810" height="${h}" fill="#fff8e6"/>`;
const ZAB = (x, y, a, b, k = '#fdf6e0') => `<g transform="translate(${x} ${y})"><ellipse rx="${a}" ry="${b}" fill="${k}" stroke="#241726" stroke-width="5"/><path d="M${-a * .55} ${-b * .1}Q0 ${b * .35} ${a * .55} ${-b * .1}M${-a * .5} ${-b * .45}Q0 ${-b * .1} ${a * .5} ${-b * .45}" stroke="#b99f6a" stroke-width="4" fill="none"/></g>`;
// kości gardłowe z góry: wzór 1.1.3–3.1.1, trójki najbliżej środka (Sibbing 1982, Pasco-Viel 2010)
const KOSC = s => `<g transform="translate(405 0) scale(${s} 1)"><path d="M-38 330Q-150 350 -262 250Q-330 160 -270 40Q-250 20 -232 46Q-256 150 -196 212Q-120 268 -36 268Z" fill="#e6cfa0" stroke="#241726" stroke-width="6"/>`;
const T3 = () => RAMKA(`${TLK(390)}<g data-od=".9">${KOSC(1)}</g>${KOSC(-1)}</g></g>${[[1, 2.9], [-1, 3.8]].map(([s, od]) => `<g data-od="${od}">${[[92, 236, 44, 36], [150, 160, 48, 40], [190, 76, 40, 34]].map(([x, y, a, b]) => ZAB(405 + s * -x, y, a, b)).join('')}${ZAB(405 - s * 236, 178, 26, 22)}${ZAB(405 - s * 284, 128, 20, 17)}</g>`).join('')}<g data-od="3.2">${Txt(405, 60, '5 + 5', '#d8601a', 60, 'middle')}</g>${Txt(405, 372, 'dwie kości gardłowe, widok z góry', '#241726', 32, 'middle')}`, 390);
// żucie: zęby dociskają ziarno do poduszki pod czaszką (najpierw miażdżenie, potem rozcieranie)
const T4 = () => RAMKA(`${TLK(362)}<path d="M150 0H660V70Q405 150 150 70Z" fill="#e6cfa0" stroke="#241726" stroke-width="6"/><path d="M215 88Q405 150 595 88Q600 150 405 178Q210 150 215 88Z" fill="#c98a45" stroke="#241726" stroke-width="6"/>${Txt(405, 52, 'czaszka', '#241726', 36, 'middle')}<g data-od="2.9" data-do="4.5">${Txt(405, 134, 'twarda poduszka', '#fff6dc', 34, 'middle')}</g><g id="dol4">${[1, -1].map(s => `<g transform="translate(405 0) scale(${s} 1)"><path d="M-14 384Q-150 396 -236 300Q-250 270 -222 262Q-140 330 -14 322Z" fill="#e6cfa0" stroke="#241726" stroke-width="6"/></g>${ZAB(405 - s * 52, 306, 44, 34)}${ZAB(405 - s * 146, 280, 42, 32)}`).join('')}</g><g id="ziar4"></g><g data-od="1.0">${Txt(16, 344, 'zęby', '#241726', 36)}</g><g data-od="4.7" data-do="5.6">${Txt(796, 344, 'miażdżą', '#d8601a', 44, 'end')}</g><g data-od="5.6">${Txt(796, 344, 'rozcierają', '#d8601a', 44, 'end')}</g>`, 362);
function animT4() { const los = Array.from({ length: 26 }, () => [window.losuj(), window.losuj(), window.losuj()]); anim.push(g => { const e = document.getElementById('dol4'), z = document.getElementById('ziar4'); if (!e) return;
    const t1 = T(4, 4.7), m = sm((g - T(4, 2.3)) / .7), k = sm((g - t1) / .45), f = Math.max(0, g - T(4, 5.6)), roz = sm(f / .4), gr = roz * 26 * Math.sin(2 * Math.PI * f / .75), dy = -30 - 36 * m - 24 * k + 10 * roz * (1 - Math.cos(4 * Math.PI * f / .75)) / 2; e.setAttribute('transform', `translate(${gr.toFixed(1)} ${dy.toFixed(1)})`);
    const cy = 226 + dy * .16, p = Math.min(1, k * 1.2); let o = ''; if (p < .55) o = `<g transform="translate(405 ${cy.toFixed(1)}) scale(${(1 + .35 * p).toFixed(2)} ${(1 - .5 * p).toFixed(2)})"><path d="M0 -40C34 -40 46 -8 38 20C30 40 -30 40 -38 20C-46 -8 -34 -40 0 -40Z" fill="#ffcf33" stroke="#241726" stroke-width="5"/><ellipse cx="-12" cy="-14" rx="9" ry="7" fill="#fff6c8"/></g>`;
    else o = los.map(([a, b, c], i) => { const w = sm((p - .55) / .45), r = (13 - 6 * roz) * (.6 + .6 * c); return `<circle cx="${(405 + (a - .5) * (70 + 170 * w + 60 * roz) + gr * .5 * (i % 2 ? 1 : .4)).toFixed(1)}" cy="${(206 + 14 * (b - .5) - 26 * (2 * (a - .5)) ** 2 * w + 6 * roz * Math.sin(8 * f + i)).toFixed(1)}" r="${r.toFixed(1)}" fill="${i % 3 ? '#ffcf33' : '#fff0b0'}" stroke="#241726" stroke-width="3"/>`; }).join('');
    z.innerHTML = o; }); }
// wielkość kęsa dla karpia 50 cm SL: 3% = 1,5 cm (jama żucia), pysk ok. 7,5% = 3,75 cm
const T10 = () => RAMKA(`${TLK(400)}<g data-od="6.4"><circle cx="230" cy="180" r="150" fill="#ffe1d6" stroke="#c0301a" stroke-width="6" stroke-dasharray="16 11"/>${Txt(230, 372, 'pysk: ok. 3,7 cm', '#c0301a', 40, 'middle')}</g><g data-od="4.4"><circle cx="230" cy="180" r="60" fill="#8fd08a" stroke="#241726" stroke-width="6"/>${Txt(230, 193, '1,5', '#241726', 38, 'middle')}</g><g data-od="4.6">${Txt(420, 130, 'do 1,5 cm', '#1f7a3a', 54)}${Txt(420, 176, 'trafia na zęby', '#241726', 38)}</g><g data-od="7.6">${Txt(420, 260, 'większy kąsek', '#c0301a', 50)}${Txt(420, 306, 'nie wejdzie między zęby', '#241726', 34)}</g>`, 400);

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const K2 = (...K) => `<div class="kafle2" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const SC = {
  1: () => { JEZIORO(1); return `${H('Karp gryzie', 'gardłem', .05)}${zr('Pasco-Viel i in. 2010, Sibbing 1984')}`; },
  2: () => { JEZIORO(2); return `${H('W pysku', '0 zębów', .4)}${K2(['ok', 4.1, 'Wargi jak rurka', 'zasysają jedzenie'])}${zr('Sibbing 1984')}`; },
  3: () => { JEZIORO(3); return `${H('Zęby', 'za skrzelami', .1)}${tab('Zęby gardłowe karpia', 850, .8, T3())}${zr('Pasco-Viel i in. 2010, Sibbing 1984')}`; },
  4: () => { JEZIORO(4); animT4(); return `${H('Miażdży', 'i rozciera', 2.3)}${tab('Tak żuje karp (schemat)', 830, .3, T4())}${zr('Sibbing 1984')}`; },
  5: () => { JEZIORO(5); return `${H('Żuje', 'całym ciałem', 1.7)}${K2(['ok', 5.3, 'Jeden ruch żucia', '0,6–0,9 sekundy'])}${zr('Sibbing 1984')}`; },
  6: () => { JEZIORO(6); return `<div data-od=".4" data-do="3.4">${H('Test:', 'twarda kukurydza', .4)}</div><div data-od="3.5">${H('Chrupanie', 'słychać z zewnątrz', 3.5)}</div>${zr('Sibbing 1984')}`; },
  7: () => { JEZIORO(7); return `${H('Małże', 'w brzuchu', .1)}${K2(['ok', 4.7, 'Jadły małże', '26 z 31'], ['sred', 6.8, 'Małży na rybę', 'ok. 59'])}${zr('Tucker i in. 1996')}`; },
  8: () => { JEZIORO(8); return `${H('Najpierw', 'sprawdza', 1.9)}${K2(['ok', 3.5, 'Jedzenie', 'zostaje'], ['zle', 4.4, 'Muł', 'wypłukany'])}${zr('Sibbing 1984')}`; },
  9: () => { JEZIORO(9); return `${H('Nie pasuje?', 'Wypluwa', 1.0)}${K2(['zle', 2.9, 'Twoją przynętę', 'też może wypluć'])}${zr('Sibbing 1984')}`; },
  10: () => { JEZIORO(10); return `${H('Limit', '1,5 cm', 1.6)}${tab('Karp: 50 cm bez ogona', 880, 4.25, T10())}${zr('Sibbing 1984, przeliczone z 3% i 7,5% długości')}`; },
  11: () => { JEZIORO(11); return `${H('Różne ryby,', 'różne zęby', .4)}${zr('Pasco-Viel i in. 2010')}`; },
  12: () => { POMOST(12); return `<div class="lista" style="top:984px">${R('miarka', 'Na jeden kęs', 'przynęta do ok. 1,5 cm', 1.3)}${R('miejsce', 'Szukam małży', 'tam karp ma co jeść', 4.1)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 5.9)}</div>`; },
  13: () => { JEZIORO(13); return `${H('Szczupak', 'za przynętą', .4)}<div class="opis" style="top:560px;max-width:620px" data-od="4.7">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void wskaz; void zylka; void rdestnice; void trzciny; void goscie; void ryba2; void chmura; void podpis;
uruchom({ sceny: SC, liczba: 13, tytul: 'RYBIA NAUKA <b>#32</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
kadry: [[1, 4], [2, 6], [3, 6], [4, 6.5], [5, 6], [6, 6], [7, 9], [8, 7], [9, 4], [10, 9], [11, 9], [12, 7], [13, 5]] });
