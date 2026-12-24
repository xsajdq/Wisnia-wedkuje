// FILM „Rybia Nauka #33 – ile szczupaków płynie za przynętą i nie bierze?”
// Lektor i źródła: data/nauka/kamera.json, scenariusz: nauka/scenariusze/kamera.md.
import { przypnij, THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, PRZYNETY, zylka, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, ksiezyc, toon, otoczka, mietus3d, wegorz3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, ustawSufit, snieg, JESIEN, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [8.4, 9.1, 5.4, 7.0, 4.4, 7.9, 7.6, 10.9, 8.5, 8.2, 8.2, 10.2, 9.8];
const DP = [8.4, 9.1, 5.4, 7.0, 4.4, 7.9, 7.6, 10.9, 8.5, 8.2, 8.2, 10.2, 9.8];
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
  if (n === 1) PLYNIE(SZ(.17), px + .34, -.46, pz - 4, g0, .07); else PLYNIE(SZ(.17), px + .55, -.42, pz - 4, g0, .06);
}

// żyłka od punktu na rybie (haka) w górę, poza kadr
const HAK = (r, fx, fy, kon = () => [-.5, 1.4, .1]) => { const o = naRybie(r, fx, fy), v = new THREE.Vector3(), lin = new THREE.Line(new THREE.BufferGeometry().setFromPoints([v.clone(), v.clone()]), new THREE.LineBasicMaterial({ color: '#eef8f6' })); lin.frustumCulled = false; lin.layers.set(NOINK); scene.add(lin);
  anim.push(g => { o.updateWorldMatrix?.(true, false); o.getWorldPosition(v); const a = lin.geometry.attributes.position; a.setXYZ(0, v.x, v.y, v.z); const c = kon(g); a.setXYZ(1, v.x + c[0], v.y + c[1], v.z + c[2]); a.needsUpdate = true; }); };
// woda otwarta: kamera płynie równo z zestawem (guma lub martwa płoć za kamerą), V = prędkość całego kadru
const V = .3, X0 = -4.2, Z0 = -1.4;
const cien = (kol, o = {}) => toon(kol, o);
// mała kamera na żyłce: korpus, obiektyw skierowany do tyłu (na przynętę), stateczniki i ołów z przodu
function KAMERKA() { const g = new THREE.Group(), C = (r1, r2, h, x, k) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 24).rotateZ(Math.PI / 2), cien(k)); m.position.x = x; g.add(m); return m; };
  C(.026, .026, .085, 0, '#3c4453'); C(.0275, .0275, .012, -.014, '#ff8a2e'); C(.027, .022, .016, .05, '#20242e'); C(.016, .016, .004, .06, '#6fd0ee'); C(.02, .009, .03, -.056, '#3c4453');
  for (const a of [0, 1, 2, 3]) { const m = new THREE.Mesh(new THREE.BoxGeometry(.03, .03, .004), cien('#ff8a2e')); m.position.set(-.03, Math.cos(a * Math.PI / 2) * .036, Math.sin(a * Math.PI / 2) * .036); m.rotation.x = a * Math.PI / 2; g.add(m); }
  otoczka(g, .003); const ol = new THREE.Group(), k = new THREE.Mesh(new THREE.SphereGeometry(.014, 18, 12), cien('#7d8794')); k.scale.x = 1.5; ol.add(k); otoczka(ol, .003); ol.position.x = -.12; g.add(ol); g.scale.setScalar(1.35); return g; }
const LINIA = (a, b) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: '#eef6f4', transparent: true, opacity: .85 })); l.frustumCulled = false; l.layers.set(NOINK); scene.add(l); const p = l.geometry.attributes.position; anim.push(g => { const A = a(g), B = b(g); p.setXYZ(0, ...A); p.setXYZ(1, ...B); p.needsUpdate = true; }); };
function TOR(n, { cy = -.05, blisko = 2.9, cx = .08, y0 = -1.55 } = {}) {
  nowaScena({ ...DZIEN9, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); const g0 = S0[n - 1], g1 = S0[n], x = g => X0 - V * (g - g0);
  KL = []; for (let i = 0; i <= 24; i++) { const g = g0 + (g1 - g0) * i / 24; KL.push([g, [x(g) + cx + .05, y0 + .32, Z0 + blisko], [x(g) + cx, y0 + cy, Z0]]); }
  kamera(n); ustawObszar(X0 - V * (g1 - g0) / 2, Z0); mul(150); promienie(5, .2); babelki(5);
  const W = f => new THREE.Vector3(f, 0, 0);
  // zestaw: kamera 50 cm przed przynętą; dx, dy, dz względem środka kadru
  const Z = (typ, dx, dy, dz, f = 0) => { const ky = g => y0 + dy + .008 * Math.sin(1.3 * g + f), py = g => y0 + dy - .02 + .012 * Math.sin(1.1 * g + f - .5), kg = KAMERKA(); kg.traverse(o => o.layers.set(POSTACIE)); scene.add(kg); anim.push(g => { kg.position.set(x(g) + dx - .5, ky(g), Z0 + dz); kg.rotation.z = .03 * Math.sin(1.3 * g + f + 1); kg.updateMatrixWorld(true); });
    let P, nos; if (typ === 'ploc') { P = ryba3d('ploc', .045); P.userData.bezKolizji = true; postaw(P, X0 + dx, y0, Z0 + dz); P.userData.ruch = g => ({ x: x(g) + dx + .07, y: py(g), z: Z0 + dz, patrzNa: [x(g) - 20, Z0 + dz] }); nos = g => [x(g) + dx + .005, py(g) - .002, Z0 + dz]; }
    else { P = PRZYNETY.kopyto({ dl: .14 }); P.rotation.y = Math.PI; P.traverse(o => o.layers.set(POSTACIE)); scene.add(P); const v0 = P.userData.przyneta.nos.clone(), v = new THREE.Vector3(); anim.push(g => { P.position.set(x(g) + dx + .07, py(g), Z0 + dz); P.userData.przyneta.anim(g, { predkosc: .8 }); P.updateMatrixWorld(true); }); nos = () => { P.localToWorld(v.copy(v0)); return [v.x, v.y, v.z]; }; }
    LINIA(g => [x(g) + dx - .5 - 1.6, ky(g) + .55, Z0 + dz], g => [x(g) + dx - .68, ky(g) + .002, Z0 + dz]); LINIA(g => [x(g) + dx - .418, ky(g), Z0 + dz], nos); return { kam: kg, prz: P }; };
  // szczupak płynący z zestawem: X(g) = przesunięcie środka ryby względem kadru
  const E = (r, X, dy, dz, f = 0, Y = null) => { r.userData.bezKolizji = true; postaw(r, X0 + X(g0), y0 + dy, Z0 + dz); r.userData.ruch = g => ({ x: x(g) + X(g) + .012 * Math.sin(.6 * g + f), y: y0 + dy + (Y ? Y(g) : 0) + .012 * Math.sin(.9 * g + f), z: Z0 + dz, patrzNa: [x(g) - 20, Z0 + dz] }); return r; };
  return { Z, E, x, g0, g1, W }; }
const LAB = (o, tx, dx, dy, od, doT) => { wskaz(tx, 0, 0, 0, dx, dy, 'z', od, doT); przypnij(o, [0, 0, 0]); };
// dopłynięcie z tyłu do przynęty, potem odpuszczenie (ryba zwalnia i zostaje z tyłu)
const PODPLYWA = (kon, t0, t1 = 1e9) => g => kon + 1.1 * Math.exp(-Math.max(0, g - t0 + .3) / .9) + .27 * Math.max(0, Math.sqrt((g - t1) * (g - t1) * (g > t1 ? 1 : 0) + .16) - .4);
// atak bez zacięcia: dojście, zryw ok. 0,2 s z otwartą paszczą, chwyt przynęty z boku, puszczenie i odpłynięcie do tyłu; kon = środek ryby przy chwycie
const ATAK = (E, tu, kon, dy, f = 0) => { const r = SZ(.18); const st = r.userData.ryba.st; st.paszczaCzas = .045; return E(r, g => { const u = g - tu; st.paszcza = u > -.14 && u < .02 || u > .48 && u < .8 ? 1 : 0; return kon + .16 * (1 - sm((u + .22) / .22)) + 1.5 * Math.exp(-Math.max(0, u + 2.6) / .6) + .24 * Math.max(0, Math.sqrt(Math.max(0, u - .6) ** 2 + .09) - .3); }, dy, .015, f); };
function SPOKOJ(n) {
  const M = n === 13 ? 1 : 0; nowaScena({ ...(M ? KWIECIEN : DZIEN9), seed: M ? 9 : 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = M ? -19.9 : -23.0, z = M ? -2.0 : -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]], g0 = S0[n - 1], g1 = S0[n];
  KL = [K(g0, -.06, b + .85, 2.15, 0, b + .36), K(g1, .06, b + .85, 2.05, 0, b + .36)]; if (M) bezRoslin(x - .75, x + .9, z - .25, z + 2.4);
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .2); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const L = (r, dx, y, dz, o = {}) => STOI(r, x + dx, b + y, z + dz, o), G = (g, w) => ryba3d(g, w);
  if (n === 9) { const r = L(SZ(.18), .08, .5, .12, { wejdzie: g0 - 1 }), P = naRybie(r, -.5, 0), v = new THREE.Vector3(), tw = T(n, 2.3), p = PRZYNETY.kopyto({ dl: .1 }); p.traverse(o => o.layers.set(POSTACIE)); scene.add(p); const r0 = r.userData.ruch, st = r.userData.ryba.st; st.paszczaCzas = .08; r.userData.ruch = g => { const u = g - tw; st.paszcza = u > -.2 && u < .58 ? 1 : 0; return r0(g); };
    anim.push(g => { const u = g - tw; p.visible = u > 0; if (u <= 0) return; P.getWorldPosition(v); const d = .44 * (1 - Math.exp(-5 * u)), w = Math.max(0, u - .2); p.position.set(v.x + .075 - d, Math.max(TEREN(v.x - d, v.z) + .03, v.y - .004 - .09 * w * w / (1 + w)), v.z); p.rotation.z = .5 * (1 - Math.exp(-w)); p.userData.przyneta.anim(g, { predkosc: .1 }); }); }
  if (n === 10) { L(SZ(.17), .06, .48, .1, { wejdzie: g0 - 1 }); L(G('ukleja', .07), -.3, .76, -.1, { wejdzie: g0 - .3, odplywa: T(n, 4.2), f: 1 }); L(G('ukleja', .065), -.1, .82, -.2, { wejdzie: g0 - .1, odplywa: T(n, 4.5), f: 3 }); }
  if (n === 13) { L(G('karas', .2), .0, .48, .12, { wejdzie: g0 - 1 }); L(G('karas', .13), .26, .7, -.3, { wejdzie: g0 - .4, f: 2 }); L(G('karas', .1), -.2, .2, .25, { wejdzie: g0 - .1, f: 4 }); }
}

// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const TLO = '<rect width="810" height="560" fill="#fff8e6"/>';
const RYBKA = (x, y, s, zle) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0Q14 -13 34 -11Q48 -8 56 -2L70 -12V12L56 2Q48 8 34 11Q14 13 0 0Z" fill="${zle ? '#f08a7a' : '#8fd08a'}" stroke="#241726" stroke-width="4" stroke-linejoin="round"/><circle cx="13" cy="-2" r="3" fill="#241726"/>${zle ? '<path d="M22 -14L50 14M50 -14L22 14" stroke="#c0301a" stroke-width="6" stroke-linecap="round"/>' : ''}</g>`;
const SIATKA = (n, padlo, kol, x0, y0, dx, dy, s) => Array.from({ length: n }, (_, i) => RYBKA(x0 + (i % kol) * dx, y0 + Math.floor(i / kol) * dy, s, i < padlo)).join('');
const TLK = h => `<rect width="810" height="${h}" fill="#fff8e6"/>`;
// 122 nagrane szczupaki: 32 tylko płynęły, 12 ugryzło kamerę, 46 uciekło po ataku, 32 złowione (Lucas 2025, ryc. 3)
const SZCZ = (x, y, k) => `<g transform="translate(${x} ${y})"><path d="M0 0Q14 -9 32 -5L42 -10L39 0L42 10L32 5Q14 9 0 0Z" fill="${k}" stroke="#241726" stroke-width="2.6"/></g>`;
const GRUPY = [[32, '#5fb0e0'], [12, '#b58be0'], [46, '#ee6a4c'], [32, '#6cc466']];
const PLAN = czasy => { let n = 0, o = ''; for (let i = 0; i < 122; i++) { let g = 0, s = 0; while (i >= s + GRUPY[g][0]) s += GRUPY[g++][0]; const x = 24 + 55 * (i % 14), y = 30 + 31 * Math.floor(i / 14); o += SZCZ(x, y, '#d8d2c0'); if (czasy[g] !== null) o += `<g data-od="${(czasy[g] + .02 * (i - s)).toFixed(2)}">${SZCZ(x, y, GRUPY[g][1])}</g>`; n++; } void n; return o; };
const LEG = (x, y, k, tx, od) => `<g data-od="${od}"><rect x="${x}" y="${y - 26}" width="30" height="30" rx="7" fill="${k}" stroke="#241726" stroke-width="4"/>${Txt(x + 42, y, tx, '#241726', 34)}</g>`;
const TP = (czasy, leg) => RAMKA(`${TLK(420)}${PLAN(czasy)}${leg}`, 420);
// 16 szczupaków: 15,08 h na płoć i 28,52 h na gumę
const T8 = () => { const B = (y, h, k, od, tx) => `${Txt(24, y - 14, tx, '#241726', 42)}<g data-od="${od}"><rect x="24" y="${y}" width="${21 * h}" height="56" rx="12" fill="${k}" stroke="#241726" stroke-width="5"/>${Txt(24 + 21 * h + 16, y + 43, `${Math.round(h)} h`, '#241726', 46)}</g>`; return RAMKA(`${TLK(330)}${B(70, 15.08, '#6cc466', 4.4, 'na martwą płoć')}${B(210, 28.52, '#ff8a2e', 6.3, 'na gumę')}${Txt(786, 312, 'tyle zajęło złowienie 16 szczupaków', '#5b4a3a', 30, 'end')}`, 330); };

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const K2 = (...K) => `<div class="kafle2" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const SC = {
  1: () => { const { Z, E } = TOR(1, { cy: -.02 }); Z('guma', .02, .12, 0); E(SZ(.18), PODPLYWA(.5, S0[0] - 1.4, T(1, 2.2)), .08, .02); E(SZ(.19), PODPLYWA(.5, T(1, 5.0)), .09, .06, 2); return `<div data-od=".05" data-do="3.8">${H('Płynie', 'i odpuszcza', .05)}</div><div data-od="3.9">${H('122 szczupaki', 'przed kamerą', 3.9)}</div>${K2(['ok', 6.4, 'Złowiono', '32'])}${zr('Lucas i in. 2025')}`; },
  2: () => { const { Z } = TOR(2, { cy: .02 }), a = Z('guma', .16, .3, -.1), b = Z('ploc', .16, -.02, .1, 2); LAB(a.prz, 'guma', 60, -150, 4.1, 9); LAB(b.prz, 'martwa płoć', 40, -130, 4.4, 9); return `${H('Jezioro', 'Mindelsee', .7)}${K2(['ok', 5.6, 'Długość przynęty', '14 cm'])}${zr('Lucas i in. 2025')}`; },
  3: () => { const { Z } = TOR(3, { cy: .06, blisko: 1.9 }), a = Z('guma', .18, .12, 0); LAB(a.kam, 'kamera', 60, -190, 1.9, 5.4); return `${H('Pół metra', 'przed przynętą', .3)}${zr('Lucas i in. 2025')}`; },
  4: () => { const { Z, E } = TOR(4, { cy: -.28 }); Z('guma', .02, .12, 0); E(SZ(.18), PODPLYWA(.5, S0[3] - .6, T(4, 5.0)), .08, .02); return `${H('32 tylko', 'płynęły', 1.4)}${tab('122 nagrane szczupaki', 850, .2, TP([1.4, null, null, null], LEG(24, 352, GRUPY[0][1], '32 tylko płynęły', 2.0)))}${zr('Lucas i in. 2025')}`; },
  5: () => { const { Z, E } = TOR(5, { cy: -.28, cx: -.1 }); Z('ploc', .3, .12, .06); const tu = T(5, .9); const r5 = SZ(.16), st5 = r5.userData.ryba.st; st5.paszczaCzas = .07; E(r5, g => { const u = g - tu; st5.paszcza = u > -.3 && u < -.02 || u > .42 && u < .8 ? 1 : 0; return .4 - .345 * sm((g - S0[4]) / (tu - S0[4])) + .36 * sm((u - .45) / 1.6); }, .13, .13); return `${H('12 ugryzło', 'kamerę', .1)}${tab('122 nagrane szczupaki', 850, .05, TP([-9, .1, null, null], LEG(24, 352, GRUPY[0][1], '32 tylko płynęły', -9) + LEG(24, 400, GRUPY[1][1], '12 ugryzło kamerę', .4)))}${zr('Lucas i in. 2025')}`; },
  6: () => { const { Z, E } = TOR(6, { cy: -.28 }); Z('guma', .02, .12, 0); const tu = T(6, 1.0); ATAK(E, tu, .345, .09); E(SZ(.17), PODPLYWA(.5, T(6, 4.6)), .08, .1, 2); return `${H('78 ataków', '46 uciekło', .7)}${tab('122 nagrane szczupaki', 850, .05, TP([-9, -9, 2.0, 4.6], LEG(24, 352, GRUPY[0][1], '32 tylko płynęły', -9) + LEG(24, 400, GRUPY[1][1], '12 ugryzło kamerę', -9) + LEG(420, 352, GRUPY[2][1], '46 uciekło', 2.3) + LEG(420, 400, GRUPY[3][1], '32 złowione', 4.6)))}${zr('Lucas i in. 2025')}`; },
  7: () => { const { Z, E } = TOR(7, { cy: -.02, blisko: 2.8 }); Z('guma', .02, .12, 0); const tu = T(7, 1.0); ATAK(E, tu, .345, .09); ATAK(E, T(7, 5.0), .345, .09, 2); return `${H('Chwyciły', 'obok haka', .8)}${K2(['sred', .8, 'Obok haka', '10 ryb'], ['zle', 3.5, 'Złowionych', 'zero'])}${zr('Lucas i in. 2025')}`; },
  8: () => { const { Z, E } = TOR(8, { cy: -.24 }); Z('guma', -.05, .26, -.15); Z('ploc', -.05, .04, .1, 2); E(SZ(.14), PODPLYWA(.4, T(8, 1.0), T(8, 8)), .24, -.12); E(SZ(.13), PODPLYWA(.36, T(8, 2.6)), .02, .12, 2); return `${H('Martwa płoć', 'łowiła szybciej', 2.6)}${tab('Czas na 16 szczupaków', 900, 3.9, T8())}${zr('Lucas i in. 2025')}`; },
  9: () => { SPOKOJ(9); return `${H('W akwarium', 'wypluwały gumę', .1)}${K2(['zle', 2.3, 'Guma wypluta', 'w 94%'], ['ok', 4.4, 'Martwa rybka', 'w 13%'])}${zr('Lucas i in. 2023 (młode szczupaki)')}`; },
  10: () => { SPOKOJ(10); return `${H('Szybko', 'się uczą', .1)}${K2(['zle', 2.3, 'Atak na przynętę', 'rzadziej'], ['ok', 3.8, 'Na żywą rybę', 'tak samo'])}${zr('Lucas i in. 2023')}`; },
  11: () => { const { Z, E } = TOR(11, { cy: -.02 }); Z('ploc', .02, .12, 0); E(SZ(.18), PODPLYWA(.5, S0[10] - 1.2), .08, .02); return `${H('Może był', 'najedzony?', 2.0)}${K2(['sred', 4.7, 'Tego jeszcze', 'nie sprawdzono'])}${zr('Lucas i in. 2025')}`; },
  12: () => { POMOST(12); return `<div class="lista" style="top:984px">${R('przyneta', 'Puste branie?', 'zmieniam przynętę', 1.9)}${R('hak', 'Hak z tyłu gumy', 'sprawdzam, gdzie siedzi', 3.8)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 6.8)}</div>`; },
  13: () => { SPOKOJ(13); return `${H('Skąd ryby', 'w takim stawie?', .1)}<div class="opis" style="top:560px;max-width:620px" data-od="5.6">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void wskaz; void zylka; void rdestnice; void trzciny; void goscie; void ryba2; void chmura; void podpis;
uruchom({ sceny: SC, liczba: 13, tytul: 'RYBIA NAUKA <b>#33</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
kadry: [[1, 6], [2, 7], [3, 4], [4, 5], [5, 2], [6, 6.5], [7, 5], [8, 8], [9, 5], [10, 5], [11, 6], [12, 8], [13, 7]] });
