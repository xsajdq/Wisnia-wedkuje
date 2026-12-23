// FILM „Rybia Nauka #28 – ile lat ma ta ryba?” (łuska, otolit, sum ze Szwecji)
// Lektor i źródła: data/nauka/wiek.json, scenariusz: nauka/scenariusze/wiek.md.
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, PRZYNETY, zylka, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, toon, otoczka, mietus3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, ustawSufit, snieg, JESIEN, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [7.2, 7.8, 8.7, 8.8, 8.6, 8.4, 10.0, 6.8, 6.4, 10.4, 7.0, 9.8, 9.1, 10.2, 8.4];
const DP = [7.2, 7.8, 8.7, 8.8, 8.6, 8.4, 10.0, 6.8, 6.4, 10.4, 7.0, 9.8, 9.1, 10.2, 8.4];
const KOTW = null;
const { S0, T } = zegar(D, DP, KOTW);
let KL = null; const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
const ploc = w => ryba3d('ploc', w), SA = w => sandacz(w, { mina: 'spokojny' }), SZ = w => szczupak(w, { mina: 'spokojny' }), OK = w => okon3d(w, { mina: 'spokojny' });
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;
const drobiazgi = (x, z, ziarno, promien = 2.4) => drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien, ziarno });
const prosto = r => { const f = r.userData.ruch; r.userData.ruch = g => { const p = f(g); return { ...p, patrzNa: [p.x + 20, p.z] }; }; return r; };
const ZMIERZCH = { ...LATO, wodaC: '#6fb0b0', wodaG: '#2f6f7c', wodaK: .07 };
const SUM = .2;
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
  postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + .1, PMY, pz + .45); PLYNIE(ryba3d('karp', .17), px + .55, -.42, pz - 4, g0, .06);
}

// znaczek (numerowana plakietka) przy płetwie grzbietowej suma
const ZNACZEK = r => { const G = new THREE.Group(), m = new THREE.Mesh(new THREE.CapsuleGeometry(.007, .03, 5, 10), new THREE.MeshLambertMaterial({ color: '#ffd23a', emissive: '#ffb52e', emissiveIntensity: .5 })), o = new THREE.Mesh(new THREE.CapsuleGeometry(.0088, .03, 5, 10), new THREE.MeshBasicMaterial({ color: '#241726', side: THREE.BackSide })); m.position.y = o.position.y = .016; G.add(m, o); G.traverse(q => q.layers.set(POSTACIE)); G.rotation.z = -.9; scene.add(G); const p = naRybie(r, -.28, .1), a = new THREE.Vector3(); anim.push(() => { r.updateMatrixWorld(true); p.getWorldPosition(a); G.position.copy(a); }); return r; };
function JEZIORO(n) {
  const M = [3, 4, 6, 7, 8, 10, 11].includes(n) ? 1 : 0; nowaScena({ ...(M ? KWIECIEN : ZMIERZCH), seed: M ? 9 : 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = M ? -19.9 : -23.0, z = M ? -2.0 : -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]], g0 = S0[n - 1], g1 = S0[n], bl = n === 1 ? .25 : 0;
  KL = [K(g0, -.06, b + .85, 2.15 - bl, 0, b + .36), K(g1, .06, b + .85, 2.05 + bl / 2, 0, b + .36)]; if (M) bezRoslin(x - .75, x + .9, z - .25, z + 2.4);
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .2); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const od = q => T(n, q), L = (r, dx, y, dz, o = {}) => STOI(r, x + dx, b + y, z + dz, o), lsz = w => ryba3d('leszcz', w), kp = w => ryba3d('karp', w), sum = w => ryba3d('sum', w);
  if (n === 1) PLYNIE(sum(SUM), x + .26, b + .46, z + .1, g0, .05);
  if (n === 2) { L(sum(SUM), .02, .46, .1, { wejdzie: g0 - 1 }); L(ploc(.075), .24, .78, -.3, { wejdzie: g0 - 1, odplywa: od(5), f: 2 }); }
  if (n === 3) { L(kp(.24), -.04, .68, .1, { wejdzie: g0 - 1 }); L(lsz(.15), .32, .8, -.5, { wejdzie: od(1.2), f: 2 }); }
  if (n === 4) { L(lsz(.22), -.04, .68, .1, { wejdzie: g0 - 1 }); }
  if (n === 5) { L(OK(.2), -.02, .7, .1, { wejdzie: g0 - 1 }); }
  if (n === 6) { L(lsz(.22), -.04, .7, .1, { wejdzie: g0 - 1 }); }
  if (n === 7) { L(kp(.23), -.02, .7, .1, { wejdzie: g0 - 1 }); }
  if (n === 8) { L(lsz(.3), -.03, .48, .1, { wejdzie: g0 - 1 }); L(lsz(.13), .28, .78, -.35, { wejdzie: g0 - 1, f: 2 }); }
  if (n === 9) { L(SZ(.15), .0, .7, .1, { wejdzie: g0 - 1 }); }
  if (n === 10) { L(lsz(.18), -.18, .72, .12, { wejdzie: g0 - 1 }); L(kp(.17), .24, .66, -.25, { wejdzie: od(.9), f: 2 }); }
  if (n === 11) { L(kp(.32), -.02, .5, .1, { wejdzie: g0 - 1 }); }
  if (n === 12) { ZNACZEK(L(sum(SUM * .92), .02, .46, .1, { wejdzie: g0 - 1 })); }
  if (n === 13) { ZNACZEK(L(sum(SUM), .02, .5, .1, { wejdzie: g0 - 1 })); L(sum(SUM * .45), .26, .78, -.4, { wejdzie: od(5.0), f: 2 }); }
  if (n === 15) { L(SZ(.16), -.02, .5, .1, { wejdzie: g0 - 1 }); L(OK(.11), .22, .76, -.3, { wejdzie: g0 - 1, f: 2 }); }
}

// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const TLO = '<rect width="810" height="560" fill="#fff8e6"/>';
// łuska: okrągława, ze środkiem przesuniętym ku przodowi; linie (sklerity) rzadko latem, gęsto zimą
const LU = { cx: 372, cy: 236, R: 205 }, brzegL = a => LU.R * (1 + .05 * Math.cos(2 * a) + .035 * Math.cos(3 * a + .4)), obwL = (s, r0 = 0) => { let d = ''; for (let i = 0; i < 72; i++) { const a = i / 72 * 2 * Math.PI, R = brzegL(a), e = r0 * Math.sin(5 * a + 9 * s) * 3, X = LU.cx + 34 * s + (R * 1.06 * s + e) * Math.cos(a), Y = LU.cy + (R * .98 * s + e) * Math.sin(a); d += `${i ? 'L' : 'M'}${X.toFixed(1)} ${Y.toFixed(1)}`; } return d + 'Z'; };
const LATA = [[.07, .3], [.3, .52], [.52, .71], [.71, .87], [.87, 1]];   // przyrost w kolejnych latach coraz mniejszy
const LINIE = ([a, b], pol) => { const o = [], N = 9; for (let i = 1; i <= N; i++) { const u = i / N; o.push(a + (b - a) * (pol ? u * .85 : Math.pow(u, .62))); } return o; };
const TLOL = `<defs><radialGradient id="lu" cx=".45" cy=".5" r=".6"><stop offset="0" stop-color="#fffdf2"/><stop offset=".7" stop-color="#f3e6bd"/><stop offset="1" stop-color="#d9bf82"/></radialGradient></defs>`;
const ROKL = (i, od, pol) => `<g ${od === null ? '' : `data-od="${od}"`}>${LINIE(LATA[i], pol).map((s, k) => `<path d="${obwL(s)}" fill="none" stroke="${k > 4 && !pol ? '#7a5a2c' : '#a98a55'}" stroke-width="${k > 4 && !pol ? 2.6 : 2}"/>`).join('')}</g>`;
const LUSKA = (o = {}) => `${TLOL}<path d="${obwL(1)}" fill="url(#lu)" stroke="#241726" stroke-width="6"/>${[-.5, -.25, 0, .25, .5].map(a => `<path d="M${LU.cx + 34 + 26 * Math.cos(a)} ${LU.cy + 26 * Math.sin(a)}L${(LU.cx + 34 + 208 * Math.cos(a)).toFixed(0)} ${(LU.cy + 200 * Math.sin(a)).toFixed(0)}" stroke="#c7ab70" stroke-width="3"/>`).join('')}${LATA.map((q, i) => ROKL(i, o.od ? o.od[i] : null, i === 4)).join('')}<circle cx="${LU.cx + 3}" cy="${LU.cy}" r="7" fill="#7a5a2c"/>`;
const ZIMAL = (i, od, nr) => `<g data-od="${od}"><path d="${obwL(LATA[i][1] - .012)}" fill="none" stroke="#d8361c" stroke-width="7"/><circle cx="${712}" cy="${64 + 96 * i}" r="38" fill="#d8361c" stroke="#241726" stroke-width="5"/>${Txt(712, 80 + 96 * i, nr, '#fff', 46, 'middle')}<path d="M${674} ${64 + 96 * i}L${(LU.cx + 34 * LATA[i][1] + brzegL(-.75 + .5 * i) * 1.06 * LATA[i][1] * Math.cos(-.75 + .5 * i)).toFixed(0)} ${(LU.cy + brzegL(-.75 + .5 * i) * .98 * LATA[i][1] * Math.sin(-.75 + .5 * i)).toFixed(0)}" stroke="#d8361c" stroke-width="4"/></g>`;
const T3 = () => RAMKA(`${TLO}${LUSKA({ od: [.6, 3.6, 4.6, 5.6, 6.6] })}`, 470);
const OPISL = (od, y, txt, s, kol) => { const a = y < 236 ? -.55 : .5, X = LU.cx + 34 * s + brzegL(a) * 1.06 * s * Math.cos(a), Y = LU.cy + brzegL(a) * .98 * s * Math.sin(a); return `<g data-od="${od}"><path d="M622 ${y - 12}L${X.toFixed(0)} ${Y.toFixed(0)}" stroke="${kol}" stroke-width="6"/><circle cx="${X.toFixed(0)}" cy="${Y.toFixed(0)}" r="9" fill="${kol}"/>${Txt(632, y, txt, kol, 46)}</g>`; };
const T4 = () => RAMKA(`${TLO}<g transform="translate(-130 0)">${LUSKA()}<g data-od=".4"><path d="${obwL(.375)}" fill="none" stroke="#2f9a4a" stroke-width="25" opacity=".45"/></g><g data-od="2.9"><path d="${obwL(.49)}" fill="none" stroke="#1c6a9a" stroke-width="13" opacity=".6"/></g></g><g transform="translate(-130 0)">${OPISL(.6, 120, 'Lato: rzadko', .375, '#2f7a3a')}${OPISL(3.0, 380, 'Zima: gęsto', .49, '#1c6a9a')}</g>`, 470);
const T5 = () => RAMKA(`${TLO}${TLOL}${[1, .82, .64, .45, .26].map((s, i) => `<g data-od="${(5.6 - .35 * i).toFixed(2)}"><path d="${obwL(s)}" fill="${['#f0dca4', '#f6e6ba', '#f0dca4', '#f6e6ba', '#fff6dc'][i]}" stroke="#241726" stroke-width="5" transform="translate(-130 0)"/></g>`).join('')}<g data-od="3.0">${Txt(530, 215, '1696', '#241726', 78)}</g><g data-od="5.6">${Txt(530, 290, '5 warstw', '#d8361c', 48)}</g>`, 470);
const T6 = () => RAMKA(`${TLO}<g transform="translate(-85 0)">${LUSKA()}${[0, 1, 2, 3].map(i => ZIMAL(i, [1.7, 2.4, 3.1, 3.8][i], i + 1)).join('')}</g>`, 470);
const T7 = () => { const pl = []; let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const a = 6.283 * r(), d = 96 * Math.sqrt(r()), X = LU.cx + 20 + d * Math.cos(a), Y = LU.cy + d * Math.sin(a), b = 6.283 * r(); pl.push(`<path d="M${X.toFixed(0)} ${Y.toFixed(0)}q${(16 * Math.cos(b)).toFixed(0)} ${(16 * Math.sin(b)).toFixed(0)} ${(22 * Math.cos(b + 1)).toFixed(0)} ${(22 * Math.sin(b + 1)).toFixed(0)}" stroke="#a98a55" stroke-width="3" fill="none"/>`); }
  return RAMKA(`${TLO}<g transform="translate(-100 0)">${TLOL}<path d="${obwL(1)}" fill="url(#lu)" stroke="#241726" stroke-width="6"/>${pl.join('')}${[2, 3, 4].map(i => ROKL(i, null, i === 4)).join('')}<g data-od="4.4"><path d="${obwL(.52)}" fill="#d8361c" fill-opacity=".14" stroke="#d8361c" stroke-width="7" stroke-dasharray="16 12"/></g></g><g data-od="4.6"><path d="M548 236L406 236" stroke="#d8361c" stroke-width="5"/>${Txt(556, 222, 'Tu brakuje', '#d8361c', 46)}${Txt(556, 276, 'linii', '#d8361c', 46)}</g>`, 470); };
// kość obręczy barkowej (cleithrum) szczupaka i otolit: schematy z przyrostami
const T9 = () => RAMKA(`${TLO}<g transform="translate(40 8)">${`<path d="M70 120C170 30 330 20 470 90C560 135 640 215 690 330C600 300 520 262 440 250C330 234 190 250 70 120Z" fill="#fbeecb" stroke="#241726" stroke-width="6"/>`}${[.86, .72, .58, .44, .3].map((s, i) => `<g data-od="${(2.6 + .25 * i).toFixed(2)}"><path d="M70 120C170 30 330 20 470 90C560 135 640 215 690 330C600 300 520 262 440 250C330 234 190 250 70 120Z" fill="none" stroke="#b08a48" stroke-width="${(4 / s).toFixed(1)}" transform="translate(${(330 * (1 - s)).toFixed(0)} ${(130 * (1 - s)).toFixed(0)}) scale(${s})"/></g>`).join('')}</g>`, 370);
const OTO = s => { let d = ''; for (let i = 0; i < 64; i++) { const a = i / 64 * 2 * Math.PI, R = 1 + .07 * Math.cos(3 * a) + .05 * Math.sin(2 * a), z = s > .93 ? .018 * Math.sin(17 * a) : 0; d += `${i ? 'L' : 'M'}${(405 + 24 * (1 - s) + 270 * s * (R + z) * Math.cos(a)).toFixed(1)} ${(178 + 145 * s * (R + z) * Math.sin(a)).toFixed(1)}`; } return d + 'Z'; };
const T10 = () => RAMKA(`${TLO}<path d="${OTO(1)}" fill="#efe2bf" stroke="#241726" stroke-width="6"/>${[.93, .86, .79, .71, .62, .52, .4, .26].map((s, i) => `<g data-od="${(3.4 + .16 * i).toFixed(2)}"><path d="${OTO(s)}" fill="${i % 2 ? '#efe2bf' : '#d6bd84'}" stroke="#8a6a34" stroke-width="3"/></g>`).join('')}`, 356);

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const K2 = (...K) => `<div class="kafle2" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const SC = {
  1: () => { JEZIORO(1); return `<div data-od=".05">${H('Skąd wiadomo,', 'że ma 70 lat?', .05)}</div>${zr('Bergström i in. 2022, Scientific Reports')}`; },
  2: () => { JEZIORO(2); return `${H('Sum', 'ze Szwecji', .1)}${K2(['sred', 1.6, 'Długość', '195 cm'], ['sred', 2.4, 'Wiek (50–112)', 'ok. 70 lat'])}${zr('Bergström i in. 2022')}`; },
  3: () => { JEZIORO(3); return `${H('Wiek zapisany', 'na łusce', 1.4)}${tab('Łuska rośnie razem z rybą', 850, .5, T3())}${zr('FAO, Manual of Fisheries Science')}`; },
  4: () => { JEZIORO(4); return `${H('Lato + zima', '= jeden rok', 5.6)}${tab('Linie na łusce', 850, .1, T4())}${zr('Biology Methods and Protocols 2024, bpae018')}`; },
  5: () => { JEZIORO(5); return `${H('Leeuwenhoek', 'i łuska okonia', 1.0)}${tab('List o wieku ryb', 850, 2.9, T5())}${zr('Leeuwenhoek, list z 27.09.1696')}`; },
  6: () => { JEZIORO(6); return `${H('Policz', 'ze mną', .5)}${tab('Ile zim przeżył ten leszcz?', 850, .1, T6())}${zr('Biology Methods and Protocols 2024, bpae018')}`; },
  7: () => { JEZIORO(7); return `${H('Ta łuska', 'oszukuje', .8)}${tab('Łuska, która odrosła', 850, 2.2, T7())}${zr('FAO, Manual of Fisheries Science')}`; },
  8: () => { JEZIORO(8); return `${H('Stary leszcz', 'trudniejszy', .4)}${K2(['zle', 2.4, 'Ma ponad 11 lat', 'łuska go odmładza'])}${zr('Zhiming i in. 2017 (leszcz, rzeka Irtysz)')}`; },
  9: () => { JEZIORO(9); return `${H('Szczupak', 'ponad 10 lat', .1)}${tab('Kość zza skrzeli (schemat)', 940, 2.4, T9())}${zr('Laine i in. 1991')}`; },
  10: () => { JEZIORO(10); return `${H('Otolit:', 'kamyk z ucha', 2.6)}${tab('Słoje jak w drzewie (schemat)', 940, 2.7, T10())}${zr('Zhiming i in. 2017; Lackmann i in. 2025')}`; },
  11: () => { JEZIORO(11); return `${H('Karp', '64 lata', 1.8)}${K2(['ok', 4.6, 'Rekordzista', 'z Minnesoty'])}${zr('Lackmann i in. 2025 (za: Dauphinais i in. 2018)')}`; },
  12: () => { JEZIORO(12); return `${H('Sum', 'nie ma łusek', .5)}${K2(['sred', 5.0, 'Oznakowali', '1183 sumy'], ['ok', 6.6, 'Zmierzyli ponownie', '162'])}${zr('Bergström i in. 2022')}`; },
  13: () => { JEZIORO(13); return `${H('Zimna woda,', 'wolny wzrost', .2)}${K2(['sred', 1.5, 'Szwecja, 40 lat', '150 cm'], ['ok', 4.6, 'Cieplej, 5–7 lat', '70–130 cm'])}${zr('Bergström i in. 2022')}`; },
  14: () => { POMOST(14); return `<div class="lista" style="top:984px">${R('zegar', 'Duża ryba', 'może mieć kilkadziesiąt lat', .4)}${R('ok', 'Wypuść ją', 'odrośnięcie potrwa długo', 2.9)}${R('oko', 'Łuska z maty', 'obejrzyj ją pod lupą', 4.1)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 7.2)}</div>${zr('wnioski z odcinka')}`; },
  15: () => { JEZIORO(15); return `${H('Wyciągać', 'czy ciąć?', 2.6)}<div class="opis" style="top:560px;max-width:620px" data-od="4.4">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void wskaz; void zylka; void rdestnice; void trzciny; void goscie; void ryba2; void chmura; void podpis;
uruchom({ sceny: SC, liczba: 15, tytul: 'RYBIA NAUKA <b>#28</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
kadry: [[1, 4], [2, 5], [3, 7], [4, 6], [5, 6.5], [6, 6], [7, 6], [8, 5], [9, 5], [10, 6], [11, 5], [12, 8], [13, 6], [14, 9], [15, 5]] });
