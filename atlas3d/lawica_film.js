// FILM „Rybia Nauka #42 – po co rybom ławica”
// Lektor i źródła: data/nauka/lawica.json, scenariusz: nauka/scenariusze/lawica.md.
import { add, przypnij, zatopioneDrzewo, THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, PRZYNETY, zylka, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, ksiezyc, toon, otoczka, mietus3d, wegorz3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, ustawSufit, snieg, JESIEN, kamien, drobiazgiDna } from './silnik.js';
import { TEK } from './otoczenie.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2, SYL } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [8.3, 8.2, 7.9, 9.1, 7.9, 10.7, 9.4, 11.6, 10.3, 11.0, 15.0, 8.5];
const DP = [8.3, 8.2, 7.9, 9.1, 7.9, 10.7, 9.4, 11.6, 10.3, 11.0, 15.0, 8.5];
const KOTW = null;
const { S0, T } = zegar(D, DP, KOTW);
let KL = null; const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
const ploc = w => ryba3d('ploc', w), SA = w => sandacz(w, { mina: 'spokojny' }), SZ = w => szczupak(w, { mina: 'spokojny' }), OK = w => okon3d(w, { mina: 'spokojny' });
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;
const drobiazgi = (x, z, ziarno, promien = 2.4) => drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien, ziarno });
const prosto = r => { const f = r.userData.ruch; r.userData.ruch = g => { const p = f(g); return { ...p, patrzNa: [p.x + 20, p.z] }; }; return r; };
const DZIEN9 = { ...LATO, wodaC: '#8ad0c6', wodaG: '#3f9490', wodaK: .062 };
const CHLOD = { ...LATO, wodaC: '#86c3cc', wodaG: '#3d8294', wodaK: .055 };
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
  if (n === 1) PLYNIE(SZ(.17), px + .34, -.46, pz - 4, g0, .07); else PLYNIE(OK(.15), px + .55, -.42, pz - 4, g0, .06);
}

// żyłka od punktu na rybie (haka) w górę, poza kadr
const HAK = (r, fx, fy, kon = () => [-.5, 1.4, .1]) => { const o = naRybie(r, fx, fy), v = new THREE.Vector3(), lin = new THREE.Line(new THREE.BufferGeometry().setFromPoints([v.clone(), v.clone()]), new THREE.LineBasicMaterial({ color: '#eef8f6' })); lin.frustumCulled = false; lin.layers.set(NOINK); scene.add(lin);
  anim.push(g => { o.updateWorldMatrix?.(true, false); o.getWorldPosition(v); const a = lin.geometry.attributes.position; a.setXYZ(0, v.x, v.y, v.z); const c = kon(g); a.setXYZ(1, v.x + c[0], v.y + c[1], v.z + c[2]); a.needsUpdate = true; }); };
const XW = -22.4, ZW = -1.6;
// spokojne miejsce nad dnem jeziora
function ZWIR(n, { swiat = CHLOD,  cy = .5, dal = 2.55, x = XW, z = ZW, jazda = .09, y0 = .8, wx = 0, wz = -.62, kat = .12 } = {}) {
  nowaScena({ ...swiat, seed: 5 }); swiatJezioro({ polka: -1.6, bezKonarow: true }); ujecie(S0[n - 1]); const b = TEREN(x, z), g0 = S0[n - 1], g1 = S0[n], K = (t, dx) => [t, [x + dx, b + y0, z + dal], [x + dx * .3, b + cy, z]];
  KL = [K(g0, -jazda), K(g1, jazda)]; kamera(n); ustawObszar(x, z); babelki(4); mul(90); promienie(5, swiat === NOCNA ? .08 : .2); bezRoslin(x - 1.9, x + 1.9, z - 1.4, z + 2.8); drobiazgi(x, z, 12, 2.8);
  void [wx, wz, kat]; { rdestnice(x - .9, z - 1.0, .3, 5, .5, .8); kamien(x + .95, z - 1.1, .3); }
  const L = (r, dx, y, dz, o = {}) => STOI(r, x + dx, b + y, z + dz, o), G = (g, w) => ryba3d(g, w); return { x, z, b, g0, g1, L, G }; }
// pulsujący pierścień na rybie (zawsze na wierzchu): fx, fy = miejsce na ciele, a/b = półosie w świecie, od–doT = kiedy widać
const RING = (r, fx, fy, a, b, od, doT = 1e9) => { const o = naRybie(r, fx, fy), G = new THREE.Group(), kol = [['#241726', 1.0, .011], ['#ffd400', 1.0, .0062]]; kol.forEach(([k, s, gr], i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, gr / a, 10, 72), new THREE.MeshBasicMaterial({ color: k, depthTest: false, transparent: true, fog: false })); m.layers.set(NAKLADKA); m.renderOrder = 30 + i; m.scale.setScalar(s); G.add(m); }); scene.add(G); const p = new THREE.Vector3();
  anim.push(g => { o.updateWorldMatrix?.(true, false); o.getWorldPosition(p); G.position.copy(p); const w = sm((g - od) / .35) * (1 - sm((g - doT) / .3)), k = (1 + .35 * (1 - w)) * (1 + .035 * Math.sin(4.2 * g)); G.scale.set(a * k, b * k, a); G.children.forEach(m => m.material.opacity = w); G.visible = w > .01; }); return G; };

// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const TLK = h => `<rect width="810" height="${h}" fill="#fff8e6"/>`;
// piktogram ryby (k = kolor boku, zn = ze znacznikiem)
const RYB = (x, y, s = 1, k = '#b9cbd6', zn = false) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M30 0L46 -13L42 0L46 13Z" fill="#ee6a3c" stroke="#241726" stroke-width="3.4"/><path d="M-6 -15L12 -26L14 -11Z" fill="#7d8f9a" stroke="#241726" stroke-width="3.4"/><path d="M-38 1Q-12 -24 32 -3L32 4Q-10 23 -38 1Z" fill="${k}" stroke="#241726" stroke-width="3.6"/><circle cx="-26" cy="-2" r="4" fill="#fff" stroke="#241726" stroke-width="3"/>${zn ? '<rect x="-9" y="3" width="24" height="8" rx="4" fill="#ffe14d" stroke="#241726" stroke-width="2.6"/>' : ''}</g>`;
// sylwetki lina, okonia, sandacza i węgorza z pomiarów modeli (narzedzia/sylwetki_svg.mjs)
Object.assign(SYL, {
  lin: { c: 'M0.0 -8.6L5.0 -8.7L10.0 -9.5L15.0 -10.8L20.0 -12.5L25.0 -14.4L30.0 -16.2L35.0 -17.6L40.0 -18.3L45.0 -18.4L50.0 -18.1L55.0 -17.7L60.0 -17.2L65.0 -16.4L70.0 -15.2L75.0 -13.7L80.0 -11.6L85.0 -9.6L90.0 -7.5L93.0 -6.1L96.0 -4.4L98.0 -2.9L100.0 -0.8L100.0 0.8L98.0 3.2L96.0 5.1L93.0 7.2L90.0 8.7L85.0 10.8L80.0 12.6L75.0 14.0L70.0 14.9L65.0 15.7L60.0 16.2L55.0 16.6L50.0 16.6L45.0 16.5L40.0 16.0L35.0 15.4L30.0 14.5L25.0 13.7L20.0 12.9L15.0 12.1L10.0 11.1L5.0 10.0L0.0 8.6Z', p: 'M41.3 -19.0L41.3 -20.6L40.7 -22.0L39.7 -23.3L38.5 -24.3L37.5 -25.5L36.6 -26.8L35.0 -26.7L33.6 -27.2L32.4 -28.3L31.4 -29.5L30.3 -30.7L28.7 -30.7L27.1 -30.5L25.6 -30.2L24.2 -29.7L22.9 -28.6L21.8 -27.5L20.5 -26.7L19.6 -25.4L19.0 -24.0L18.7 -22.5L18.8 -20.9L19.5 -19.5L20.3 -18.2L21.2 -17.0L22.4 -15.8L23.2 -14.5ZM20.7 13.7L20.7 15.0L20.3 16.2L19.4 16.9L18.4 17.6L17.3 18.3L16.2 18.8L15.1 19.4L14.0 19.9L12.8 20.3L11.7 20.8L10.5 21.2L9.3 21.5L8.1 21.7L6.7 21.7L5.5 21.5L4.5 20.8L3.4 20.2L2.2 19.7L1.2 19.0L0.5 18.0L0.5 16.8L1.2 15.8L2.2 14.9L3.2 14.0L4.0 13.0L4.3 11.8L4.3 10.5ZM45.2 17.2L45.2 18.4L45.2 19.6L44.7 20.6L43.8 21.5L43.0 22.3L42.1 23.2L41.2 23.8L40.3 24.7L39.4 25.3L38.3 25.8L37.2 25.7L36.0 25.8L35.0 26.3L33.9 26.7L32.8 27.0L31.7 26.7L31.3 25.6L31.5 24.5L31.8 23.4L31.8 22.2L31.7 21.0L31.2 20.0L30.6 19.0L30.5 17.8L30.5 16.6L31.0 15.7L32.2 15.5ZM-0.7 -8.8L-3.5 -9.2L-6.4 -9.7L-9.1 -10.3L-11.9 -11.0L-14.7 -11.5L-17.5 -12.0L-20.4 -12.5L-23.2 -13.0L-25.9 -12.3L-27.0 -9.8L-27.8 -7.1L-26.6 -4.6L-25.6 -1.9L-26.2 0.8L-27.5 3.3L-27.1 6.0L-27.9 8.7L-26.5 10.9L-23.6 11.3L-20.6 11.5L-17.7 11.3L-14.8 10.8L-12.1 10.2L-9.3 9.7L-6.4 9.3L-3.6 8.8L-0.7 8.5Z' },
  okon: { c: 'M0.0 -4.2L5.0 -4.2L10.0 -4.4L15.0 -5.1L20.0 -6.4L25.0 -8.1L30.0 -9.6L35.0 -10.7L40.0 -11.6L45.0 -12.4L50.0 -13.3L55.0 -14.0L60.0 -14.5L65.0 -14.7L70.0 -14.3L75.0 -13.1L80.0 -11.2L85.0 -8.9L90.0 -7.0L93.0 -5.4L96.0 -3.9L98.0 -2.6L100.0 -1.0L100.0 1.5L98.0 4.1L96.0 5.1L93.0 6.6L90.0 8.1L85.0 9.8L80.0 11.3L75.0 12.3L70.0 13.0L65.0 13.2L60.0 13.2L55.0 13.1L50.0 12.8L45.0 12.6L40.0 12.0L35.0 11.2L30.0 9.9L25.0 8.3L20.0 6.8L15.0 5.5L10.0 4.7L5.0 4.3L0.0 4.5Z', p: 'M13.0 -2.8L10.0 -9.8L24.5 -15.4L30.0 -20.9L36.0 -8.8Z' },
  sandacz: { c: 'M0.0 -4.3L5.0 -4.6L10.0 -5.2L15.0 -6.3L20.0 -7.7L25.0 -9.3L30.0 -10.8L35.0 -12.0L40.0 -12.9L45.0 -13.4L50.0 -13.8L55.0 -14.1L60.0 -14.1L65.0 -13.7L70.0 -13.0L75.0 -11.7L80.0 -10.1L85.0 -8.2L90.0 -6.4L93.0 -5.0L96.0 -3.5L98.0 -2.5L100.0 -0.8L100.0 1.0L98.0 2.4L96.0 3.2L93.0 4.0L90.0 4.8L85.0 5.7L80.0 6.4L75.0 6.9L70.0 7.4L65.0 7.7L60.0 8.0L55.0 8.2L50.0 8.2L45.0 8.1L40.0 7.9L35.0 7.5L30.0 7.0L25.0 6.5L20.0 5.8L15.0 5.2L10.0 4.7L5.0 4.5L0.0 4.4Z', p: 'M35.9 -12.3L35.0 -13.1L34.1 -13.9L33.2 -14.6L32.3 -15.4L31.3 -16.2L30.4 -16.9L29.4 -17.6L28.4 -18.3L27.3 -18.6L26.2 -18.5L25.0 -18.2L23.9 -17.6L22.9 -17.1L21.8 -16.5L20.9 -15.8L19.9 -15.1L18.9 -14.3L18.0 -13.6L17.0 -12.9L16.1 -12.1L15.3 -11.2L14.4 -10.4L13.6 -9.5L12.8 -8.6L12.5 -7.6L12.3 -6.6L12.0 -5.5ZM32.5 7.0L31.9 7.7L31.3 8.5L30.7 9.3L29.9 10.0L29.1 10.6L28.3 11.1L27.5 11.6L26.6 12.1L25.7 12.5L24.8 12.9L23.8 13.3L22.9 13.6L22.0 13.7L21.1 13.7L20.3 13.4L19.5 13.0L18.8 12.3L18.2 11.6L17.6 10.8L17.1 9.9L16.6 9.1L16.4 8.3L16.4 7.5L16.6 6.6L17.1 6.0L17.9 5.5L18.8 5.1ZM45.2 17.2L43.2 20.7L40.2 24.0L36.4 27.0L32.2 29.1L28.0 30.4L24.0 30.7L20.5 29.9L18.4 28.1L18.0 26.0L19.4 23.8L22.0 21.7L25.0 19.8L28.5 17.8L32.2 15.5ZM0.0 -4.3L-2.0 -6.6L-4.5 -9.3L-7.5 -12.1L-11.0 -14.4L-14.3 -15.3L-16.1 -14.5L-16.3 -12.2L-15.4 -8.8L-13.8 -5.5L-12.4 -2.2L-11.9 0.0L-12.4 2.2L-13.8 5.5L-15.4 8.8L-16.3 12.2L-16.1 14.5L-14.3 15.3L-11.0 14.4L-7.5 12.1L-4.5 9.3L-2.0 6.6L0.0 4.3Z' },
  wegorz: { c: 'M0.0 -0.3L5.0 -0.8L10.0 -1.1L15.0 -1.4L20.0 -1.7L25.0 -1.9L30.0 -2.1L35.0 -2.3L40.0 -2.5L45.0 -2.6L50.0 -2.7L55.0 -2.8L60.0 -2.9L65.0 -2.9L70.0 -3.0L75.0 -3.0L80.0 -3.0L85.0 -2.9L90.0 -2.7L93.0 -2.3L96.0 -1.7L98.0 -1.1L100.0 -0.4L100.0 0.7L98.0 1.5L96.0 1.9L93.0 2.4L90.0 2.8L85.0 3.1L80.0 3.1L75.0 3.2L70.0 3.2L65.0 3.2L60.0 3.2L55.0 3.1L50.0 3.0L45.0 2.9L40.0 2.7L35.0 2.5L30.0 2.3L25.0 2.0L20.0 1.7L15.0 1.4L10.0 1.1L5.0 0.8L0.0 0.3Z', p: 'M2.0 1.5L-1.0 -1.5L34.5 -3.8L61.0 -4.9L67.0 -0.9Z' },
});
const OCEAN_K = { ...LATO, wodaC: '#4f9fd0', wodaG: '#1c4f86', wodaK: .09 };

// ---------- ławica: każda płoć ma swoje miejsce, bujanie i tempo; INTRUZ (funkcje x(g), y(g)) rozgarnia ją, a ryby wracają ----------
const MIEJSCA = [[-.31, .02, .05], [-.21, .12, -.12], [-.2, -.08, .1], [-.09, .03, -.05], [-.07, .19, .08], [-.06, -.15, -.14], [.05, .11, .02], [.07, -.05, .14], [.17, .03, -.1], [.18, .18, .1], [.19, -.14, .02], [.31, .08, -.04], [.3, -.05, .08]];
const LAWICA = (Z, { cx = 0, cy = .76, w = .085, wej = null, n = 13, intruz = null, luz = 1, inna = null } = {}) => MIEJSCA.slice(0, n).map(([dx, dy, dz], i) => { const r = ryba3d('ploc', w * (1 + .1 * Math.sin(i * 2.7))); r.userData.bezKolizji = true; const f = i * 2.3, a = .012 + .006 * Math.sin(i * 1.7), v = .55 + .07 * (i % 5), t0 = wej === null ? null : wej + .13 * ((i * 5) % 7);
  const P = g => { let X = Z.x + cx + dx * luz + a * Math.sin(v * g + f), Y = Z.b + cy + dy * luz + a * .8 * Math.sin((v + .2) * g + 1.7 * f); if (t0 !== null) { const u = g - t0 + .1; X += 1.5 * Math.exp(-.5 * (u + Math.sqrt(u * u + .5)) / .85); }
    if (inna && i === inna.i) { X += inna.dx; Y += inna.dy + .02 * Math.sin(1.3 * g); }
    if (intruz) { const ix = X - intruz.x(g) , iy = Y - intruz.y(g), k = Math.exp(-((ix / (intruz.szer ?? .3)) ** 2)), st = intruz.staly, s = st !== undefined ? (cy + dy * luz >= st ? 1 : -1) : Math.tanh((iy + .02 * Math.sin(f)) / .05); Y += s * k * Math.max(0, (intruz.odl ?? .17) - (st !== undefined ? s * iy : Math.abs(iy))); } return [X, Y]; };
  const [x0, yy] = P(Z.g0); postaw(r, x0, yy, Z.z + dz); r.userData.ruch = g => { const [X, Y] = P(g); return { x: X, y: Y, z: Z.z + dz, patrzNa: [X - 20, Z.z + dz + (inna && i === inna.i ? 9 : 0)] }; }; return r; });
// drapieżnik o zadanym torze w lewo
const TOREM = (r, x, y, z) => { r.userData.bezKolizji = true; postaw(r, x(S0[0]), y(S0[0]), z); r.userData.ruch = g => ({ x: x(g), y: y(g) + .008 * Math.sin(1.1 * g), z, patrzNa: [x(g) - 20, z] }); return r; };
// zryw: rozpęd bez skoku prędkości, d = droga, tk = stała czasowa
const ZRYW = (u, d, tk = .3) => u <= 0 ? 0 : d * (1 - (tk * Math.exp(-u / tk) - tk * .25 * Math.exp(-u / (tk * .25))) / (tk * .75));
const DOJ = (g, t0) => { const u = g - t0 + .1; return 1.5 * Math.exp(-.5 * (u + Math.sqrt(u * u + .5)) / .85); };
const ODP = (g, t1, v = .5) => { const u = Math.max(0, g - t1); return v * (Math.sqrt(u * u + .16) - .4); };
function HOOK42() { const Z = ZWIR(1, { swiat: DZIEN9, cy: .6 }), { x, b, z, g0 } = Z, t1 = T(1, .25), t2 = T(1, 3.05);
  const ox = g => x + .72 - ZRYW(g - t1, .86, .34) - ODP(g, t1 + 1.1, .5), oy = g => b + .8, px = g => x + .2 + DOJ(g, t2 - 1.7) - .06 * Math.max(0, g - t2), py = g => b + .56;
  TOREM(OK(.17), ox, oy, z + .02); TOREM(SZ(.18), px, py, z + .22);
  LAWICA(Z, { cx: -.02, cy: .78, intruz: { x: ox, y: oy, odl: .2, staly: .8 } }); }
// szczupak skrada się w głąb ławicy, uderza i zostaje z płotką w pysku
function UDERZA(n, tu) { const Z = ZWIR(n, { swiat: DZIEN9, cy: .58 }), { x, b, z, g0 } = Z, r = SZ(.17), st = r.userData.ryba.st; st.paszczaCzas = .05; const Y = b + .7;
  const X = g => x + .5 + DOJ(g, g0 - .9) * .7 - .035 * Math.max(0, Math.min(g, tu) - g0) - ZRYW(g - tu, .34, .16) - .015 * Math.max(0, g - tu); TOREM(r, X, () => Y, z + .12);
  const r0 = r.userData.ruch; r.userData.ruch = g => { const u = g - tu; st.paszcza = u > -.07 && u < .2 ? 1 : u >= .2 && u < 60 ? .35 : 0; return r0(g); };
  LAWICA(Z, { cx: -.1, cy: .74, wej: g0 - 1.9, intruz: { x: g => X(g) - .04, y: () => Y, odl: .16, szer: .4, staly: .7 } });
  const p = ryba3d('ploc', .075), P = naRybie(r, -.5, -.01), v = new THREE.Vector3(); p.userData.bezKolizji = true; scene.add(p); const tc = tu + .2; let kx = null; postaw(p, x - .1, Y, z + .12);
  p.userData.ruch = g => { const xp = X(g) - LSZ - .035, przed = X(tc) - LSZ - .035, gx = g < tc ? przed + (g < tc ? DOJ(g, g0 - 1.7) + .006 * Math.sin(1.3 * g) * sm((tc - g) / .5) : 0) : xp; return { x: gx, y: Y - .012 + .008 * Math.sin(1.1 * g), z: z + .12, patrzNa: [gx - 20, z + .12] }; }; void P; void v; void kx; return r; }
const LSZ = .23; // pysk = środek szczupaka − .238 (zmierzone), płoć wystaje przodem z pyska
// ---------- tablice ----------
const HACZ = (x, y) => `<path d="M${x - 24} ${y}L${x - 6} ${y + 20}L${x + 28} ${y - 24}" fill="none" stroke="#2f7a45" stroke-width="13"/>`, KRZ = (x, y) => `<path d="M${x - 20} ${y - 20}L${x + 20} ${y + 20}M${x + 20} ${y - 20}L${x - 20} ${y + 20}" stroke="#c0301a" stroke-width="13"/>`;
const T5 = () => RAMKA(`<rect width="810" height="420" rx="22" fill="#fff8e6"/>${Txt(470, 62, '1 płoć', '#241726', 46, 'middle')}${Txt(670, 62, '16 płoci', '#241726', 46, 'middle')}<path d="M24 84H786M24 196H786M24 308H786" stroke="#d8c9a0" stroke-width="4"/>${[['okoń', 1, 0, '0.3'], ['sandacz', 1, 1, '0.3'], ['szczupak', 1, 1, '0.9']].map(([t, a, c, o], i) => `<g data-od="${o}">${Txt(36, 160 + i * 112, t, '#241726', 54)}<g data-od="${i ? '4.6' : o}">${HACZ(470, 142 + i * 112)}${c ? HACZ(670, 142 + i * 112) : Txt(670, 158, 'trudniej', '#c0301a', 46, 'middle')}</g></g>`).join('')}`, 420);
const T8 = () => RAMKA(`<rect width="810" height="330" rx="22" fill="#fff8e6"/>${[['przód ławicy', 762, '#e8632a', '100', '7.05', 24], ['tył ławicy', 671, '#5a9a78', 'prawie 12% rzadziej', '9.15', 172]].map(([t, w, k, v, o, y]) => `<g data-od="${o}">${Txt(28, y + 44, t, '#241726', 44)}<rect x="24" y="${y + 60}" width="${w}" height="66" rx="10" fill="${k}" stroke="#241726" stroke-width="5"/>${v === '100' ? '' : Txt(24 + w / 2, y + 110, v, '#fff', 46, 'middle')}</g>`).join('')}`, 330);
const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const K2 = (...K) => `<div class="kafle2" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const SC = {
  1: () => { HOOK42(); return `<div data-od=".1" data-do="3.05">${H('Okoń gubi się', 'w tłumie', .1)}</div><div data-od="3.05">${H('A szczupak', 'wcale nie', 3.05)}</div>`; },
  2: () => { const Z = ZWIR(2, { swiat: CHLOD, cy: .58 }), { L } = Z; L(OK(.15), -.2, 1.0, -.2, { wejdzie: T(2, 1.55) - 1.9, f: 1 }); L(SA(.15), .16, .82, .05, { wejdzie: T(2, 1.85) - 1.9, f: 3 }); L(SZ(.15), -.06, .58, .15, { wejdzie: T(2, 2.45) - 1.9, f: 5 }); return `${H('Trzech łowców,', 'jeden test', .1)}${K2(['sred', 4.3, 'Raz', '1 płoć'], ['sred', 6.1, 'Raz', '16 płoci'])}${zr('Journal of Fish Biology 2004')}`; },
  3: () => { const Z = ZWIR(3, { swiat: JES, cy: .58 }), { x, b, z, g0 } = Z, X = g => x + .44 + DOJ(g, g0 - 1.2) - .1 * sm((Math.sin(.9 * (g - g0)) + 1) / 2), Y = g => b + .76 + .11 * Math.sin(.75 * (g - g0)); TOREM(OK(.17), X, Y, z + .14); LAWICA(Z, { cx: -.12, cy: .76, wej: g0 - 2, intruz: { x: g => X(g) - .16, y: Y, odl: .1 } }); return `${H('Którą', 'tu wybrać?', .1)}${K2(['zle', 2.1, 'Okoń na początku', 'prawie nic nie złapał'])}${zr('Journal of Fish Biology 2004')}`; },
  4: () => { const Z = ZWIR(4, { swiat: JES, cy: .58 }), { x, b, z, g0 } = Z, F = g => .13 * Math.sin(1.1 * (g - g0)), PX = g => x - .24 + DOJ(g, g0 - 1.9) + .05 * Math.sin(.8 * g), PY = g => b + .78 + F(g); const p = TOREM(ryba3d('ploc', .12), PX, PY, z + .1);
    TOREM(OK(.19), g => x + .3 + DOJ(g, g0 - 1.4) - .11 * Math.pow((1 + Math.sin(1.9 * (g - g0) - .6)) / 2, 2), g => b + .78 + F(g - .28), z + .12); RING(p, -.52, 0, .15, .075, T(4, 2.45)); return `${H('Jedna płoć,', 'atak za atakiem', .1)}${K2(['ok', 5.8, 'Na dłuższą metę', 'bardzo skuteczny'])}${zr('Journal of Fish Biology 2004')}`; },
  5: () => { const { L, g0 } = ZWIR(5, { swiat: DZIEN9 }); L(SA(.14), .24, 1.0, -.1, { wejdzie: g0 - 1.6 }); L(SZ(.14), -.16, .82, .1, { wejdzie: T(5, 0.9) - 1.9, f: 4 }); return `${H('Im tłum', 'nie przeszkadza', .1)}${tab('Jak szło polowanie?', 920, 0.3, T5())}${zr('Journal of Fish Biology 2004')}`; },
  6: () => { UDERZA(6, T(6, 5.5)); return `${H('Podkrada się', 'do środka', .1)}${K2(['sred', 1.85, 'Nagrano', '125 ataków'], ['zle', 7.95, 'Udane', '7 na 10'])}${zr('eLife 2022')}`; },
  7: () => { const Z = ZWIR(7, { swiat: DZIEN9, cy: .58 }), { L, g0 } = Z; const s = LAWICA(Z, { cx: -.2, cy: .84, wej: g0 - 2, n: 11, inna: { i: 10, dx: -.02, dy: -.1 } }); L(SZ(.17), .29, .62, .1, { wejdzie: g0 - 1.2 }); RING(s[10], -.52, 0, .12, .065, T(7, 2.75)); return `${H('Ginie ta,', 'która odstaje', .1)}${K2(['zle', 5.15, 'Dalej', 'od sąsiadów'], ['zle', 6.95, 'Płynie', 'inaczej'])}${zr('eLife 2022')}`; },
  8: () => { const Z = ZWIR(8, { swiat: CHLOD }), { g0 } = Z; LAWICA(Z, { cy: .87, wej: g0 - 2, luz: .72, w: .072 }); return `${H('Z tyłu', 'płynie się lżej', .1)}${tab('Jak często płoć macha ogonem', 930, 7.05, T8())}${zr('Journal of Fish Biology 2003')}`; },
  9: () => { const Z = ZWIR(9, { swiat: KWIECIEN, cy: .58 }), { g0 } = Z; const s = LAWICA(Z, { cx: 0, cy: .72, wej: g0 - 2 }); podpis(s[0], 'głodne', -40, -190, 7.0, 1e9, -.2, .1); return `${H('Z przodu', 'więcej jedzenia', .1)}${K2(['ok', 3.65, 'Na czele', 'jedzą więcej'], ['sred', 5.45, 'Z tyłu', 'jedzą mniej'])}${zr('Oecologia 1993')}`; },
  10: () => { const Z = ZWIR(10, { swiat: NOCNA, cy: .58 }), { g0 } = Z; LAWICA(Z, { cy: .76, wej: g0 - 2, w: .09 }); return `${H('Czemu się', 'nie zderzają?', .1)}${K2(['ok', 3.05, 'Z daleka', 'wzrok'], ['ok', 7.35, 'Tuż obok', 'linia boczna'])}${zr('Journal of Experimental Biology 2024')}`; },
  11: () => { POMOST(11); return `<div class="lista" style="top:984px">${R('oko', 'Ginie ta, która odstaje', 'taka ma być przynęta', 3.05)}${R('przyneta', 'Obok ławicy albo pod nią', 'nie w samym środku', 4.6)}${R('zegar', 'Na okonia', 'kilka rzutów w to samo miejsce', 8.55)}</div>`; },
  12: () => { const { L, g0 } = ZWIR(12, { swiat: DZIEN9, cy: .56 }); L(SZ(.21), .0, .56, .1, { wejdzie: g0 - 1.6 }); L(ryba3d('ploc', .1), -.24, .84, -.3, { wejdzie: g0 - .4, odplywa: T(12, 2.75), f: 2 }); return `<div data-od=".1" data-do="2.75">${H('Następny odcinek', 'dzień szczupaka', .1)}</div><div data-od="2.75">${H('Stoi i czeka', 'cały dzień?', 2.75)}</div><div class="opis" style="top:560px;max-width:620px" data-od="5.8">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};

void wskaz; void zylka; void rdestnice; void trzciny; void goscie; void ryba2; void chmura; void podpis;
uruchom({ sceny: SC, liczba: 12, tytul: 'RYBIA NAUKA <b>#42</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
kadry: [[1, 6.6], [2, 6.6], [3, 6.3], [4, 7.3], [5, 6.3], [6, 8.6], [7, 7.5], [8, 9.3], [9, 8.2], [10, 8.8], [11, 12.0], [12, 6.8]] });
