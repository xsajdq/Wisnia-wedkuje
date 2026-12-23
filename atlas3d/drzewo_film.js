// FILM „Rybia Nauka #35 – ile ryb mieszka pod jednym zatopionym drzewem?”
// Lektor i źródła: data/nauka/drzewo.json, scenariusz: nauka/scenariusze/drzewo.md.
import { przypnij, zatopioneDrzewo, THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, PRZYNETY, zylka, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, ksiezyc, toon, otoczka, mietus3d, wegorz3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, ustawSufit, snieg, JESIEN, kamien, drobiazgiDna } from './silnik.js';
import { TEK } from './otoczenie.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [8.6, 7.7, 8.4, 9.6, 7.9, 11.6, 10.2, 9.5, 6.1, 8.9, 8.9, 12.0, 10.2];
const DP = [8.6, 7.7, 8.4, 9.6, 7.9, 11.6, 10.2, 9.5, 6.1, 8.9, 8.9, 12.0, 10.2];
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
// ---------- wiązka gałęzi z badania: 3 m długości, 0,8 m średnicy, sznury i worki ze żwirem ----------
const XW = -22.4, ZW = -1.6;
function WIAZKA(x, z, { dl = 3, r = .36, kat = 0, ziarno = 7, y = null, ile = 74 } = {}) {
  let s = ziarno; const l = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, G = new THREE.Group(), V = (...a) => new THREE.Vector3(...a);
  const M = ['#8a6044', '#6d4a34', '#a07a58', '#5a4030'].map(k => toon(k, { map: TEK.kora() })), brz = toon('#d9d2c2', { map: TEK.kora() }), przekroj = toon('#e0bd8a', { map: TEK.kora() });
  for (let i = 0; i < ile; i++) { const a = 6.283 * l(), q = r * Math.sqrt(l()), gr = i < 9 ? .028 + .012 * l() : .008 + .012 * l(), x0 = -dl / 2 + .35 * dl * l() * (i > 9 ? 1 : .3), x1 = dl / 2 - .35 * dl * l() * (i > 9 ? 1 : .3), P = [];
    for (let k = 0; k <= 5; k++) { const u = k / 5, X = lerp(x0, x1, u), zw = Math.abs(X) < dl * .36 ? 1 : 1 + .5 * (Math.abs(X) / dl - .36) / .14, w = .05 * (l() - .5) * (i > 9 ? 2.6 : .7); P.push(V(X, Math.sin(a) * q * zw + w, Math.cos(a) * q * zw + .07 * (l() - .5))); }
    const c = new THREE.CatmullRomCurve3(P), g = new THREE.TubeGeometry(c, 26, gr, 7), uv = g.attributes.uv, m = i % 8 === 3 ? brz : M[i % 4]; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getY(k), uv.getX(k) * dl * 1.4); const h = new THREE.Mesh(g, m); if (gr > .014) otoczka(h, .0045); G.add(h);
    for (const u of [0, 1]) { const t = c.getTangent(u).multiplyScalar(u ? 1 : -1), e = new THREE.Mesh(new THREE.SphereGeometry(gr * 1.12, 10, 8), przekroj); e.scale.z = .35; e.quaternion.setFromUnitVectors(V(0, 0, 1), t); e.position.copy(c.getPoint(u)); G.add(e); }
    for (let k = 0; k < (q > r * .55 ? 6 : 2); k++) { const u = k % 3 ? (l() < .5 ? .02 + .2 * l() : .78 + .2 * l()) : .1 + .8 * l(), p = c.getPoint(u), b = a + 1.3 * (l() - .5), L = .14 + .3 * l(), kr = l() < .5 ? -1 : 1, e = p.clone().add(V(kr * L * .8, Math.sin(b) * L * .75, Math.cos(b) * L * .75)), sr = p.clone().lerp(e, .5).add(V(0, .02, 0)); G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p, sr, e]), 8, gr * .35 + .002, 5), m)); for (const d of [-.5, .55]) { const p2 = p.clone().lerp(e, .55), v = e.clone().sub(p).multiplyScalar(.45), e2 = p2.clone().add(V(v.x - d * v.y, v.y + d * v.x, v.z)); G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(p2, e2), 1, gr * .2 + .0016, 5), m)); } } }
  const sznur = toon('#d8b878', { map: TEK.kora() }); for (const x2 of [-.9, 0, .9]) for (const d of [-.018, .018]) { const o = new THREE.Mesh(new THREE.TorusGeometry(r * 1.03, .012, 8, 40).rotateY(Math.PI / 2), sznur); o.position.x = x2 * dl / 3 + d; G.add(o); }
  const w = toon('#c9a56e', { map: TEK.kora() }); for (const x2 of [-1.02, .98]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 14), w); o.scale.set(1.25, .62, .9); o.position.set(x2 * dl / 3, -r * .82, r * .72); otoczka(o, .006); G.add(o); }
  G.traverse(o => { if (o.isMesh) o.layers.set(POSTACIE); }); G.position.set(x, y ?? TEREN(x, z) + r * .93, z); G.rotation.y = kat; scene.add(G); return G; }
// miejsce nad wiązką: kamera patrzy na dno żwirowni, wiązka w tle od lewej do prawej, ryby przed nią i nad nią
function ZWIR(n, { swiat = CHLOD, wiazka = true, cy = .5, dal = 2.55, x = XW, z = ZW, jazda = .09, y0 = .8, wx = 0, wz = -.62, kat = .12 } = {}) {
  nowaScena({ ...swiat, seed: 5 }); swiatJezioro({ polka: -1.6, bezKonarow: true }); ujecie(S0[n - 1]); const b = TEREN(x, z), g0 = S0[n - 1], g1 = S0[n], K = (t, dx) => [t, [x + dx, b + y0, z + dal], [x + dx * .3, b + cy, z]];
  KL = [K(g0, -jazda), K(g1, jazda)]; kamera(n); ustawObszar(x, z); babelki(4); mul(90); promienie(5, swiat === NOCNA ? .08 : .2); bezRoslin(x - 1.9, x + 1.9, z - 1.4, z + 2.8); drobiazgi(x, z, 12, 2.8);
  if (wiazka) WIAZKA(x + wx, z + wz, { kat }); else { rdestnice(x - .9, z - 1.0, .3, 5, .5, .8); kamien(x + .95, z - 1.1, .3); }
  const L = (r, dx, y, dz, o = {}) => STOI(r, x + dx, b + y, z + dz, o), G = (g, w) => ryba3d(g, w); return { x, z, b, g0, g1, L, G }; }
// płoć szuka schronienia w gałęziach, a okoń rusza na nią zza wiązki; płoć ucieka w prawo w dół poza kadr
function PULAPKA(n) { const { x, z, b, g0 } = ZWIR(n), tA = T(n, 3.6), pl = ryba3d('ploc', .105), ok = OK(.19), X = g => x + .75 - 1.0 * (1 - Math.exp(-Math.max(0, g - g0 + .8) / 1.5)) * .82, UC = u => u <= 0 ? 0 : 1.9 * (u - .16 * (1 - Math.exp(-u / .16)));
  for (const r of [pl, ok]) r.userData.bezKolizji = true; postaw(pl, x + .5, b + .7, z + .12); postaw(ok, x + 1, b + .8, z + .1);
  pl.userData.ruch = g => { const u = g - tA - .22, d = UC(u), k = Math.min(1, Math.max(0, u / .5)); return { x: X(g) - d * .98, y: b + .74 - .1 * sm((g - g0) / 3) + .16 * sm(u / .7) + .008 * Math.sin(2 * g), z: z + .12, patrzNa: [X(g) - d - 20, z + .12 + 2 * k] }; };
  ok.userData.ruch = g => { const u = g - tA, d = u <= 0 ? 0 : .95 * (1 - (.42 * Math.exp(-u / .42) - .09 * Math.exp(-u / .09)) / .33); return { x: x + .62 - d + .55 * Math.exp(-Math.max(0, g - g0 + .2) / .9), y: b + .52 + .12 * (1 - Math.exp(-Math.max(0, u) / .4)) + .008 * Math.sin(1.1 * g), z: z + .16, patrzNa: [x - 20, z + .16] }; };
  STOI(ryba3d('ploc', .09), x - .25, b + 1.0, z - .2, { wejdzie: T(n, 5.6), f: 2 }); return { x, z, b }; }

// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const TLO = '<rect width="810" height="560" fill="#fff8e6"/>';
const RYBKA = (x, y, s, zle) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0Q14 -13 34 -11Q48 -8 56 -2L70 -12V12L56 2Q48 8 34 11Q14 13 0 0Z" fill="${zle ? '#f08a7a' : '#8fd08a'}" stroke="#241726" stroke-width="4" stroke-linejoin="round"/><circle cx="13" cy="-2" r="3" fill="#241726"/>${zle ? '<path d="M22 -14L50 14M50 -14L22 14" stroke="#c0301a" stroke-width="6" stroke-linecap="round"/>' : ''}</g>`;
const SIATKA = (n, padlo, kol, x0, y0, dx, dy, s) => Array.from({ length: n }, (_, i) => RYBKA(x0 + (i % kol) * dx, y0 + Math.floor(i / kol) * dy, s, i < padlo)).join('');
const TLK = h => `<rect width="810" height="${h}" fill="#fff8e6"/>`;
// piktogramy okoni na jednym miejscu połowu (IGB 2023, ryc. 96, odczyt z wykresu)
const OKP = (x, y, s = 1, k = '#8fae3e') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M30 0L46 -13L42 0L46 13Z" fill="#ee6a3c" stroke="#241726" stroke-width="3.4"/><path d="M-12 -14Q2 -29 18 -11Z" fill="#6c7f3a" stroke="#241726" stroke-width="3.4"/><path d="M-38 2Q-14 -23 32 -3L32 4Q-10 24 -38 2Z" fill="${k}" stroke="#241726" stroke-width="3.6"/><path d="M-12 -12L-9 9M2 -13L4 9M15 -9L17 7" stroke="#3a4a22" stroke-width="5"/><circle cx="-26" cy="-2" r="4" fill="#fff" stroke="#241726" stroke-width="3"/></g>`;
let ucN = 0;
const SZT = (x, y, ile, od, krok = 92, s = 1) => { let o = ''; for (let i = 0; i < Math.ceil(ile - .04); i++) { const f = Math.min(1, ile - i), cx = x + krok * i, id = `uc${++ucN}`; o += `<g data-od="${(od + .12 * i).toFixed(2)}">${f < .97 ? `<g opacity=".16">${OKP(cx, y, s)}</g><clipPath id="${id}"><rect x="${cx - 40 * s}" y="${y - 34 * s}" width="${88 * f * s}" height="${68 * s}"/></clipPath><g clip-path="url(#${id})">${OKP(cx, y, s)}</g>` : OKP(cx, y, s)}</g>`; } return o; };
const WIER = (y, nazwa, ile, od, k, lb, o) => `<g data-od="${od}">${Txt(34, y - 44, nazwa, '#241726', 34)}${Txt(776, y + 14, lb, k, 54, 'end')}</g>${SZT(74, y + 6, ile, od + .1, o?.krok, o?.s)}`;
const T4 = () => RAMKA(`${TLK(330)}${WIER(92, 'goły brzeg', .45, 1.0, '#8a6d2f', '0,5')}<path d="M34 160H776" stroke="#e4d6b4" stroke-width="4"/>${WIER(242, 'zatopione gałęzie', 3.47, 4.5, '#2f8f46', '3,5')}${Txt(405, 316, 'okonie na jedno miejsce połowu (średnio)', '#7a6a4a', 26, 'middle')}`, 330);
const T5 = () => RAMKA(`${TLK(330)}${WIER(92, 'goły brzeg', 6.63, 3.3, '#2f8f46', '6,6', { krok: 82, s: .9 })}<path d="M34 160H776" stroke="#e4d6b4" stroke-width="4"/>${WIER(242, 'zatopione gałęzie', 2.12, .9, '#8a6d2f', '2,1', { krok: 82, s: .9 })}${Txt(405, 316, 'okonie na jedno miejsce połowu (średnio)', '#7a6a4a', 26, 'middle')}`, 330);
// plan badania: 4 pory roku × dzień i noc
const T3 = () => { const sl = (x, y) => `<circle cx="${x}" cy="${y}" r="17" fill="#ffc62e" stroke="#241726" stroke-width="4"/>${[...Array(8)].map((_, i) => { const a = i * Math.PI / 4; return `<path d="M${x + 24 * Math.cos(a)} ${y + 24 * Math.sin(a)}L${x + 33 * Math.cos(a)} ${y + 33 * Math.sin(a)}" stroke="#241726" stroke-width="5"/>`; }).join('')}`, ks = (x, y) => `<path d="M${x + 6} ${y - 23}A24 24 0 1 0 ${x + 22} ${y + 12}A19 19 0 0 1 ${x + 6} ${y - 23}Z" fill="#cfdcff" stroke="#241726" stroke-width="4"/>`;
  return RAMKA(`${TLK(270)}${['jesień', 'zima', 'wiosna', 'lato'].map((p, i) => { const x = 105 + 200 * i, od = 1.0 + .32 * i; return `<g data-od="${od.toFixed(2)}"><rect x="${x - 88}" y="26" width="176" height="218" rx="20" fill="${['#ffd9a8', '#d8ecf8', '#dcf2c8', '#fff0a8'][i]}" stroke="#241726" stroke-width="5"/>${Txt(x, 76, p, '#241726', 42, 'middle')}</g><g data-od="${(3.0 + .08 * i).toFixed(2)}">${sl(x - 40, 160)}</g><g data-od="${(3.7 + .08 * i).toFixed(2)}">${ks(x + 42, 160)}</g>`; }).join('')}`, 270); };
// drzewo z gęstymi gałęziami i goły pień (schemat)
const T7 = () => { const g = (x, y, a, L, w, n) => { const e = [x + L * Math.cos(a), y + L * Math.sin(a)]; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${e[0].toFixed(1)} ${e[1].toFixed(1)}" stroke="#6d4a34" stroke-width="${w.toFixed(1)}"/>${n ? [-.62, -.1, .55].map(d => g(x + (e[0] - x) * (.55 + .2 * (d + .6)), y + (e[1] - y) * (.55 + .2 * (d + .6)), a + d, L * .58, w * .58, n - 1)).join('') : ''}`; }, pien = (x, y) => `<path d="M${x} ${y}L${x + 300} ${y - 24}" stroke="#241726" stroke-width="34"/><path d="M${x} ${y}L${x + 300} ${y - 24}" stroke="#8a6044" stroke-width="24"/>`;
  return RAMKA(`${TLK(380)}<path d="M405 24V356" stroke="#e4d6b4" stroke-width="4"/><g data-od="4.0">${pien(52, 216)}${[[100, 212, -1.9], [170, 206, -1.2], [235, 201, -1.75], [300, 196, -1.1], [140, 214, .6], [235, 206, .5]].map(([x, y, a]) => g(x, y, a, 66, 11, 2)).join('')}${[[92, 120], [330, 116], [92, 290], [330, 268]].map(([x, y]) => OKP(x, y, .62)).join('')}${Txt(204, 366, 'gęste gałęzie', '#2f8f46', 38, 'middle')}</g><g data-od="6.6">${pien(456, 236)}${OKP(620, 168, .62)}${Txt(608, 366, 'goły pień', '#8a6d2f', 38, 'middle')}</g>${Txt(790, 34, 'schemat', '#8a7a5a', 26, 'end')}`, 384); };
// liczba ryb przed i po dołożeniu gałęzi (ok. 40 na 100 m brzegu, elektropołów)
const T8 = () => { const S = (x, od, k, a, b) => `<g data-od="${od}"><rect x="${x}" y="62" width="180" height="196" rx="10" fill="${k}" stroke="#241726" stroke-width="5"/>${Txt(x + 90, 180, a, '#241726', 58, 'middle')}${Txt(x + 90, 306, b, '#241726', 36, 'middle')}</g>`; return RAMKA(`${TLK(370)}<path d="M60 260H750" stroke="#241726" stroke-width="5"/>${S(150, .6, '#cfe3ea', 'ok. 40', 'przed')}${S(480, 5.0, '#a8d890', 'ok. 40', 'z gałęziami')}${Txt(405, 352, 'ryb na 100 m brzegu', '#7a6a4a', 30, 'middle')}`, 370); };
const T11 = () => RAMKA(`${TLK(230)}${[['pora roku', 4.4, '#d8ecf8'], ['pora dnia', 5.0, '#fff0a8'], ['gałęzie', 5.9, '#dcf2c8']].map(([a, od, k], i) => `<g data-od="${od}"><rect x="${24 + 258 * i}" y="96" width="246" height="106" rx="20" fill="${k}" stroke="#241726" stroke-width="5"/>${Txt(147 + 258 * i, 164, a, '#241726', 42, 'middle')}</g>`).join('')}<g data-od="4.1">${Txt(405, 62, 'to zależy', '#c2410c', 48, 'middle')}</g>`, 230);

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const K2 = (...K) => `<div class="kafle2" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const SC = {
  1: () => { const { L, g0 } = ZWIR(1, { dal: 2.5, kat: .75, wx: .1, wz: -.75 }); L(OK(.21), -.12, .78, .1, { wejdzie: g0 - 1.2 }); L(OK(.15), .2, .58, .2, { wejdzie: g0 + .9, f: 2 }); L(OK(.13), -.26, .42, .3, { wejdzie: g0 + 1.5, f: 4 }); L(OK(.13), .04, .96, -.1, { wejdzie: g0 + 2, f: 1 }); L(OK(.12), .33, .84, -.1, { wejdzie: g0 + 2.4, f: 5 }); return `<div data-od=".05" data-do="2.7">${H('800 wiązek gałęzi', 'w 8 jeziorach', .05)}</div><div data-od="2.8" data-do="4.9">${H('Okonie', 'się ściągnęły', 2.8)}</div><div data-od="5.0">${H('Nowych ryb', 'zero?', 5.0)}</div>${zr('IGB, Bericht 32/2023')}`; },
  2: () => { const { L, g0, x, z, b } = ZWIR(2, { dal: 3.6, cy: .52, y0: 1.0, jazda: .25, wz: -.75, wx: .12, kat: 1.0 }); L(OK(.15), -.2, 1.1, .1, { wejdzie: g0 - 1.4 }); L(OK(.12), .3, 1.22, -.1, { wejdzie: g0 - 1, f: 3 }); void [x, z, b]; return `${H('Wiązka gałęzi', 'z badania', .2)}${K2(['ok', 3.3, 'Długość', '3 metry'], ['sred', 4.6, 'Waga', 'ok. 300 kg'])}${zr('IGB, Bericht 32/2023')}`; },
  3: () => { const { L, G, g0 } = ZWIR(3); L(OK(.16), -.1, .92, .1, { wejdzie: g0 - 1.2 }); L(G('ploc', .11), .2, 1.1, 0, { wejdzie: g0 - .8, f: 2 }); return `${H('Złap, policz', 'wypuść', 4.4)}<div data-od=".1" data-do="4.3">${H('Dzień i noc', 'cały rok', .1)}</div>${tab('Kiedy liczono ryby', 960, .8, T3())}${zr('IGB, Bericht 32/2023')}`; },
  4: () => { const { L, g0 } = ZWIR(4); L(OK(.17), -.14, .9, .1, { wejdzie: g0 - 1.2 }); L(OK(.13), .2, .76, .2, { wejdzie: g0 - .6, f: 2 }); L(OK(.12), .12, 1.06, 0, { wejdzie: g0 - .2, f: 4 }); return `<div data-od=".1" data-do="6.4">${H('Zima, dzień', 'gałęzie górą', .1)}</div><div data-od="6.5">${H('Prawie', '8 razy więcej', 6.5)}</div>${tab('Zima, dzień', 920, .5, T4())}${zr('IGB, Bericht 32/2023')}`; },
  5: () => { const { L, g0 } = ZWIR(5, { swiat: NOCNA, wiazka: false }); L(OK(.18), -.12, .88, .1, { wejdzie: g0 - 1.2 }); L(OK(.14), .2, .72, .2, { wejdzie: g0 - .6, f: 2 }); L(OK(.13), .14, 1.06, 0, { wejdzie: g0 - .1, f: 4 }); return `${H('Letnia noc', 'odwrotnie', .1)}${tab('Lato, noc', 920, .5, T5())}${zr('IGB, Bericht 32/2023')}`; },
  6: () => { const { L, G, g0 } = ZWIR(6, { kat: -.8, wx: -.1, wz: -.8 }); L(G('lin', .21), .0, .8, .1, { wejdzie: T(6, 1.2) - 2, odplywa: T(6, 3.9) }); L(SZ(.17), .1, .8, .1, { wejdzie: T(6, 4.2) - 1.4, odplywa: T(6, 7.7), f: 1 }); L(G('wzdrega', .2), .0, .8, .1, { wejdzie: T(6, 8.2) - 1.6, f: 3 }); void g0; return `<div data-od=".1" data-do="4.0">${H('Lin', 'najwięcej jesienią', .9)}</div><div data-od="4.1" data-do="8.0">${H('Szczupak', 'zimą i latem', 4.1)}</div><div data-od="8.1">${H('Wzdręga', 'woli trzciny', 8.1)}</div>${zr('IGB, Bericht 32/2023')}`; },
  7: () => { const { L, G, g0, x, z } = ZWIR(7, { wiazka: false }); zatopioneDrzewo(x + 2.4, z - 2.2, Math.PI * .97, 5); L(OK(.18), -.08, .92, .1, { wejdzie: g0 - 1.2 }); L(G('ploc', .12), .2, .72, .1, { wejdzie: g0 - .5, f: 2 }); return `${H('Liczą się', 'drobne gałęzie', .3)}${tab('Które drzewo wybierają ryby?', 900, 3.8, T7())}${zr('Newbrey i in. 2005')}`; },
  8: () => { const { L, G, g0 } = ZWIR(8, { kat: -.4, wz: -.7 }); L(G('ploc', .14), -.05, 1.0, .1, { wejdzie: g0 - 1.2 }); L(G('leszcz', .16), .16, .72, .0, { wejdzie: g0 - .6, f: 2 }); return `<div data-od=".1" data-do="2.5">${H('Ryb', 'przybyło?', .1)}</div><div data-od="2.6">${H('Nie widać', 'wzrostu', 2.6)}</div>${tab('Ryby w całym jeziorze', 900, .5, T8())}${zr('Radinger i in. 2023; IGB 2023')}`; },
  9: () => { const { L, g0 } = ZWIR(9, { kat: -.75, wx: -.1, wz: -.75 }); L(OK(.19), -.12, .92, .1, { wejdzie: g0 - 1.0 }); L(OK(.14), .22, .68, .2, { wejdzie: g0 + .3, f: 2 }); L(OK(.13), -.3, .55, .3, { wejdzie: g0 + .9, f: 4 }); L(OK(.12), .06, 1.18, 0, { wejdzie: g0 + 1.3, f: 1 }); return `${H('Ściąga ryby', 'nie robi nowych', .2)}${zr('Radinger i in. 2023; IGB 2023')}`; },
  10: () => { PULAPKA(10); return `<div data-od=".1" data-do="4.5">${H('Kryjówka', 'czy pułapka?', .1)}</div><div data-od="4.6">${H('Płoci', 'zrobiło się mniej', 4.6)}</div>${zr('IGB, Bericht 32/2023')}`; },
  11: () => { const { L, G, g0 } = ZWIR(11, { kat: .9, wx: .1, wz: -.8 }); L(OK(.17), -.12, .95, .1, { wejdzie: g0 - 1.2 }); L(G('lin', .15), .16, .6, .2, { wejdzie: g0 - .3, f: 2 }); return `${H('Ile ryb', 'pod drzewem?', .1)}${tab('Jednej liczby nie znalazłem', 1000, 3.95, T11())}`; },
  12: () => { POMOST(12); return `<div class="lista" style="top:984px">${R('slonce', 'Zimowy dzień', 'zaczynam od gałęzi', .4)}${R('ksiezyc', 'Letnia noc', 'zaczynam od czystego brzegu', 2.5)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 8.6)}</div>`; },
  13: () => { const { L, G, g0 } = ZWIR(13, { swiat: KWIECIEN, wiazka: false }); L(G('karp', .2), -.02, .66, .1, { wejdzie: g0 - 1.2 }); L(G('lin', .14), .2, .42, .2, { wejdzie: g0 - .4, f: 2 }); L(SA(.13), -.18, .24, .3, { wejdzie: g0 + .2, f: 4 }); return `${H('Zarybianie', 'ile ryb zostaje?', .1)}<div class="opis" style="top:560px;max-width:620px" data-od="5.6">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};

void wskaz; void zylka; void rdestnice; void trzciny; void goscie; void ryba2; void chmura; void podpis;
uruchom({ sceny: SC, liczba: 13, tytul: 'RYBIA NAUKA <b>#35</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
kadry: [[1, 4], [2, 5], [3, 5], [4, 8], [5, 6], [6, 6], [7, 8], [8, 7], [9, 4], [10, 4], [11, 7], [12, 9], [13, 7]] });
