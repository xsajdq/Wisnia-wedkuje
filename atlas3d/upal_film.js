// FILM „Rybia Nauka #23 – dlaczego w upał ryby nie biorą?”
// Lektor i źródła: data/nauka/upal.json, scenariusz: nauka/scenariusze/upal.md.
// Światy: pomost pół na pół (sc. 11), pod wodą w dzień (pozostałe).
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, PRZYNETY, zylka, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, toon, otoczka, mietus3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [6.8, 9.5, 7.6, 9.5, 8.5, 7.4, 8.0, 8.9, 7.7, 8.9, 10.4, 7.6];
const DP = [6.8, 9.5, 7.6, 9.5, 8.5, 7.4, 8.0, 8.9, 7.7, 8.9, 10.4, 7.6];
const KOTW = null;
const { S0, T } = zegar(D, DP, KOTW);
let KL = null; const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
const ploc = w => ryba3d('ploc', w), SA = w => sandacz(w, { mina: 'spokojny' }), SZ = w => szczupak(w, { mina: 'spokojny' }), OK = w => okon3d(w, { mina: 'spokojny' });
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;
const drobiazgi = (x, z, ziarno, promien = 2.4) => drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien, ziarno });
const prosto = r => { const f = r.userData.ruch; r.userData.ruch = g => { const p = f(g); return { ...p, patrzNa: [p.x + 20, p.z] }; }; return r; };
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


// twister prowadzony przed pyskiem szczupaka (sc. 1), z prawej w lewo
function PRZELOT(x, y, z, t0, v = .42) { const G = new THREE.Group(), tw = PRZYNETY.twister({ dl: .15 }); G.add(tw); scene.add(G); tw.traverse(o => o.layers.set(POSTACIE));
  const nos = tw.userData.przyneta.nos.clone(), lin = new THREE.Mesh(new THREE.CylinderGeometry(.0011, .0011, 1, 6).translate(0, .5, 0), new THREE.MeshBasicMaterial({ color: '#2a2a2a', toneMapped: false })), GORA = new THREE.Vector3(0, 1, 0), KU = new THREE.Vector3(-1.5, 2.1, .1), LN = KU.length(); lin.quaternion.setFromUnitVectors(GORA, KU.clone().normalize()); lin.scale.y = LN; lin.layers.set(POSTACIE); scene.add(lin);
  tw.rotation.y = nos.x > 0 ? Math.PI : 0;
  anim.push(g => { const u = g - t0, w = u > -1 && u < 9; G.visible = lin.visible = w; if (!w) return; G.position.set(x + 1.05 - v * u, y + .05 * Math.sin(2.1 * u), z); G.rotation.z = -.22 * Math.cos(2.1 * u); tw.userData.przyneta.anim(g, { predkosc: .8 }); G.updateMatrixWorld(true);
    const p = tw.localToWorld(nos.clone()); lin.position.copy(p); }); }
function POMOST(n) {
  nowaScena({ ...UPAL, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[n - 1];
  KL = [[g0, [px - .5, .07, pz - 6.4], [px + .1, .12, pz]], [g0 + 15, [px - .2, .06, pz - 6.1], [px + .1, .1, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
  const st = { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .15, kierWedki: [-.1, .5, 1], chwytWedki: [-.035, .59, .14] };
  postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + .1, PMY, pz + .45); PLYNIE(OK(.17), px + .3, -.63, pz - 4, g0, .035);
}
function WODA(n) {
  nowaScena({ ...UPAL, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = -23.0, z = -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]];
  KL = [K(S0[n - 1], -.06, b + .85, 2.15, 0, b + .36), K(S0[n], .06, b + .85, 2.05, 0, b + .36)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .25); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const od = t => T(n, t), L = (r, dx, y, dz, o = {}) => STOI(r, x + dx, b + y, z + dz, o);
  if (n === 1) { L(SZ(.21), .02, .42, .05); PRZELOT(x, b + .7, z + .3, S0[0] - .5, .24); }
  if (n === 2) L(SZ(.2), -.04, .5, .1);
  if (n === 3) L(SZ(.18), -.03, .68, .1, { f: 1 });
  if (n === 4) L(SZ(.2), .02, .5, .1, { f: 2 });
  if (n === 5) { L(SU(.19), .08, .74, .05, { wejdzie: od(5.3) }); L(SZ(.17), -.08, .3, .15, { wejdzie: od(2.0), f: 1 }); }
  if (n === 6) L(SU(.24), -.02, .5, .1, { wejdzie: od(-.3) });
  if (n === 7) L(KP(.23), -.02, .64, .1, { wejdzie: od(-.4) });
  if (n === 8) L(OK(.27), -.03, .66, .1, { wejdzie: od(-.5) });
  if (n === 9) L(SA(.18), -.03, .67, .12, { wejdzie: od(-.3) });
  if (n === 10) L(PP(.24), -.03, .67, .12, { wejdzie: od(0) });
  if (n === 12) L(SU(.23), -.03, .44, .05, { wejdzie: od(-.6) });
}
// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const TLO = '<rect width="810" height="400" fill="#fff8e6"/>';

// sc. 3: brania przy 15 i 24°C (rys. 2c: różnica 0,88 w skali logarytmicznej, czyli ok. 2,4 raza)
const PAS = (y, od, nazwa, dl, kol) => `<g data-od="${od}">${Txt(28, y + 42, nazwa, '#241726', 46)}<rect x="170" y="${y}" width="${dl}" height="52" rx="12" fill="${kol}" stroke="#241726" stroke-width="5"/></g>`;
const T3 = () => RAMKA(`${TLO}${PAS(28, .5, '15°C', 600, '#8fd08a')}${PAS(110, 2.9, '24°C', 250, '#f08a7a')}<g data-od="4.1">${Txt(446, 152, 'ponad 2 razy mniej', '#b3192b', 44)}</g>`, 190);
// sc. 7: cztery temperatury z doświadczenia
const T7 = () => RAMKA(`${TLO}${[16, 20, 24, 28].map((t, i) => `<g data-od="${(2.3 + i * .35).toFixed(2)}"><rect x="${28 + i * 192}" y="28" width="178" height="96" rx="16" fill="#efe3c4" stroke="#241726" stroke-width="5"/>${Txt(117 + i * 192, 98, t + '°C', '#241726', 60, 'middle')}</g>`).join('')}<g data-od="5.0"><rect x="412" y="28" width="178" height="96" rx="16" fill="#8fd08a" stroke="#1b6e3c" stroke-width="9"/>${Txt(501, 98, '24°C', '#1b4d2c', 60, 'middle')}${Txt(501, 178, 'je najszybciej', '#1b6e3c', 44, 'middle')}</g>`, 200);
// sc. 8: wyprawy bez okonia
const T8 = () => RAMKA(`${TLO}<g data-od="3.1">${Txt(28, 74, 'wiosna', '#241726', 44)}</g><g data-od="4.6"><rect x="190" y="32" width="${17 * 27}" height="52" rx="12" fill="#f6b48a" stroke="#241726" stroke-width="5"/>${Txt(190 + 17 * 27 + 18, 78, '27', '#b3192b', 54)}</g><g data-od="6.5">${Txt(28, 158, 'lato', '#241726', 44)}<rect x="190" y="116" width="${17 * 15}" height="52" rx="12" fill="#8fd08a" stroke="#241726" stroke-width="5"/>${Txt(190 + 17 * 15 + 18, 162, '15', '#1b6e3c', 54)}</g>`, 196);
// osie temperatury (sc. 9 i 10): 25 px = 1°C, od 0 do 30°C
const OX = t => 30 + 25 * t, OS = (kawalki, prog, od, podp) => RAMKA(`${TLO}${kawalki.map(([a, b, k, o]) => `<rect data-od="${o}" x="${OX(a)}" y="76" width="${25 * (b - a)}" height="52" fill="${k}"/>`).join('')}<rect x="30" y="76" width="750" height="52" rx="8" fill="none" stroke="#241726" stroke-width="5"/>${[0, 10, 20, 30].map(t => Txt(OX(t) + (t === 0 ? 0 : t === 30 ? 0 : 0), 172, t + '°', '#241726', 36, t === 0 ? 'start' : t === 30 ? 'end' : 'middle')).join('')}<g data-od="${od}"><path d="M${OX(prog[0])} 62V142" stroke="#b3192b" stroke-width="10"/>${Txt(OX(prog[0]) + 6, 50, prog[1], '#b3192b', 46, 'middle')}</g>${podp}`, 192);
const T9 = () => OS([[0, 30, '#efe3c4', .3], [10.4, 25, '#8fd08a', 1.1], [25, 30, '#f08a7a', 4.7]], [25, '25°C'], 3.8, `<g data-od="1.3">${Txt(OX(17.7), 114, 'dobrze', '#1b4d2c', 36, 'middle')}</g>`);
const T10 = () => OS([[0, 30, '#efe3c4', .3], [3.5, 19.5, '#8fd08a', .9], [19.5, 30, '#f08a7a', 3.2]], [19.5, '19,5°C'], 2.0, `<g data-od="1.0">${Txt(OX(11.5), 114, 'rośnie', '#1b4d2c', 36, 'middle')}</g><g data-od="5.3">${Txt(OX(24.7), 114, 'stres', '#7a1020', 36, 'middle')}</g>`);
// termometr (sc. 1)
const TERMO = (left, top, od, dod, y) => `<div style="position:absolute;left:${left}px;top:${top}px;width:200px" data-od="${od}"${dod ? ` data-do="${dod}"` : ''}><svg viewBox="0 0 200 420"><rect x="66" y="12" width="68" height="300" rx="34" fill="#fffdf6" stroke="#241726" stroke-width="9"/><circle cx="100" cy="340" r="62" fill="#e0453a" stroke="#241726" stroke-width="9"/><rect x="86" y="${y}" width="28" height="${320 - y}" rx="10" fill="#e0453a"/>${[90, 140, 190, 240].map(y => `<path d="M134 ${y}h22" stroke="#241726" stroke-width="8" stroke-linecap="round"/>`).join('')}</svg></div>`;

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const K2 = (...K) => `<div class="kafle2" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const SC = {
  1: () => { WODA(1); return `<div data-od=".05" data-do="3.7">${H('W upał', 'zero brań?', .05)}</div><div data-od="3.8">${H('Bierze ponad', '2 razy rzadziej', 3.8)}</div>${[[.05, .45, 240], [.45, .85, 200], [.85, 1.25, 160], [1.25, 1.65, 115], [1.65, 0, 70]].map(([o, d, y]) => TERMO(70, 960, o, d, y)).join('')}${zr('Kuparinen i in. 2010')}`; },
  2: () => { WODA(2); return `${H('Szczupaki', 'spod Berlina', .1)}${K2(['sred', 3.0, 'Codziennie', 'na wędkę'], ['sred', 4.85, 'Woda miała', '15–24°C'])}${zr('Kuparinen i in. 2010 (jezioro na północ od Berlina)')}`; },
  3: () => { WODA(3); return `${H('Im cieplej,', 'tym mniej brań', .3)}${tab('Brania szczupaka', 960, .4, T3())}${zr('Kuparinen i in. 2010 (odczyt z rys. 2c)')}`; },
  4: () => { WODA(4); return `${H('Dorosły szczupak', 'oszczędza siły', 4.1)}${K2(['zle', .7, 'Ciepła woda', 'więcej energii'], ['sred', 6.5, 'Szczupak', 'mniej pływa i je'])}${zr('Kuparinen i in. 2010; Casselman 1978')}`; },
  5: () => { WODA(5); return `<div style="position:absolute;left:0;top:830px;width:1080px;height:1090px;background:linear-gradient(rgba(20,70,130,.42),rgba(12,40,90,.62))" data-od="4.1"></div><div style="position:absolute;left:0;top:826px;width:1080px;border-top:9px dashed #ffd400" data-od="4.1"></div>${H('Szczupak trzyma się', 'bliżej chłodu', .1)}<div class="chip" style="position:absolute;left:60px;top:746px;font:800 34px Inter;background:#e0453a;color:#fff;border-radius:40px;padding:10px 26px" data-od="4.6">ciepła woda</div><div class="chip" style="position:absolute;left:60px;top:1200px;font:800 34px Inter;background:#1c4f8f;color:#fff;border-radius:40px;padding:10px 26px" data-od="5.2">zimna woda</div>${zr('Říha i in. 2025 (lato, 3 zbiorniki)')}`; },
  6: () => { WODA(6); return `${H('Sum', 'lubi ciepło', .6)}${K2(['ok', 4.4, 'Najwięcej ruchu', 'latem'])}${zr('Santos i in. 2024 (10 dorosłych sumów)')}`; },
  7: () => { WODA(7); return `${H('Karp', 'je najszybciej', .3)}${tab('Młode karpie: 4 temperatury', 980, 2.0, T7())}${zr('Oyugi i in. 2012')}`; },
  8: () => { WODA(8); return `${H('Okoń', 'latem bierze', .1)}${tab('Wyprawy bez okonia (na sto)', 980, 3.0, T8())}${zr('Heermann i in. 2013 (21 jezior)')}`; },
  9: () => { WODA(9); return `${H('Sandacz:', 'dobrze do 25°C', .4)}${tab('Dorosły sandacz a temperatura', 980, .9, T9())}${zr('Frisk i in. 2012')}`; },
  10: () => { WODA(10); return `${H('Pstrąg potokowy', 'ma najgorzej', .1)}${tab('Pstrąg a temperatura', 980, .9, T10())}${zr('Environment Agency 2008')}`; },
  11: () => { POMOST(11); return `<div class="lista" style="top:1010px">${R('slonce', 'W dzień', 'okoń albo karp', 1.7)}${R('swit', 'O zmierzchu', 'szczupak', 3.8)}${R('wiatr', 'Kiedy wieje', 'szczupak brał lepiej', 5.3)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 7.8)}</div>${zr('zmierzch i wiatr: Kuparinen i in. 2010')}`; },
  12: () => { WODA(12); return `${H('Sum poluje', 'na gołębie', .4)}<div class="opis" style="top:560px;max-width:620px" data-od="3.8">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void NOC; void DZIEN; void KWIECIEN; void ploc; void wskaz; void bezRoslin; void zylka; void rdestnice; void trzciny; void chmura; void goscie; void ryba2;
uruchom({ sceny: SC, liczba: 12, tytul: 'RYBIA NAUKA <b>#23</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
kadry: [[1, 4], [2, 7], [3, 6], [4, 8], [5, 8], [6, 6], [7, 7], [8, 8], [9, 6], [10, 7], [11, 9], [12, 5]] });
