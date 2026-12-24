// FILM „Rybia Nauka #29 – połknęła hak: wyciągać czy ciąć?”
// Lektor i źródła: data/nauka/polkniety.json, scenariusz: nauka/scenariusze/polkniety.md.
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, PRZYNETY, zylka, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, toon, otoczka, mietus3d, wegorz3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, ustawSufit, snieg, JESIEN, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [7.7, 10.0, 9.4, 7.5, 9.7, 8.4, 6.9, 9.7, 7.8, 8.8, 10.0, 8.1, 9.0, 8.9];
const DP = [7.7, 10.0, 9.4, 7.5, 9.7, 8.4, 6.9, 9.7, 7.8, 8.8, 10.0, 8.1, 9.0, 8.9];
const KOTW = null;
const { S0, T } = zegar(D, DP, KOTW);
let KL = null; const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
const ploc = w => ryba3d('ploc', w), SA = w => sandacz(w, { mina: 'spokojny' }), SZ = w => szczupak(w, { mina: 'spokojny' }), OK = w => okon3d(w, { mina: 'spokojny' });
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;
const drobiazgi = (x, z, ziarno, promien = 2.4) => drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien, ziarno });
const prosto = r => { const f = r.userData.ruch; r.userData.ruch = g => { const p = f(g); return { ...p, patrzNa: [p.x + 20, p.z] }; }; return r; };
const DZIEN9 = { ...LATO, wodaC: '#8ad0c6', wodaG: '#3f9490', wodaK: .062 };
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
  nowaScena({ ...LATO, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[n - 1];
  KL = [[g0, [px - .5, .07, pz - 6.4], [px + .1, .12, pz]], [g0 + 15, [px - .2, .06, pz - 6.1], [px + .1, .1, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
  const st = { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .15, kierWedki: [-.1, .5, 1], chwytWedki: [-.035, .59, .14] };
  postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + .1, PMY, pz + .45); PLYNIE(ryba3d('karp', .17), px + .55, -.42, pz - 4, g0, .06);
}

// żyłka od punktu na rybie (haka) w górę, poza kadr
const HAK = (r, fx, fy, kon = () => [-.5, 1.4, .1]) => { const o = naRybie(r, fx, fy), v = new THREE.Vector3(), lin = new THREE.Line(new THREE.BufferGeometry().setFromPoints([v.clone(), v.clone()]), new THREE.LineBasicMaterial({ color: '#eef8f6' })); lin.frustumCulled = false; lin.layers.set(NOINK); scene.add(lin);
  anim.push(g => { o.updateWorldMatrix?.(true, false); o.getWorldPosition(v); const a = lin.geometry.attributes.position; a.setXYZ(0, v.x, v.y, v.z); const c = kon(g); a.setXYZ(1, v.x + c[0], v.y + c[1], v.z + c[2]); a.needsUpdate = true; }); };
// żyłka przecięta w chwili t: krótki koniec przy pysku opada
const CIECIE = t => g => { const u = sm((g - t) / .35); return [lerp(-.5, -.03, u), lerp(1.4, -.045, u), lerp(.1, .02, u)]; };
function JEZIORO(n) {
  const M = [2, 4, 6, 9, 11, 12].includes(n) ? 1 : 0; nowaScena({ ...(M ? KWIECIEN : DZIEN9), seed: M ? 9 : 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = M ? -19.9 : -23.0, z = M ? -2.0 : -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]], g0 = S0[n - 1], g1 = S0[n], bl = n === 1 ? .35 : 0;
  KL = [K(g0, -.06, b + .85, 2.15 - bl, 0, b + .36), K(g1, .06, b + .85, 2.05 - bl / 2, 0, b + .36)]; if (M) bezRoslin(x - .75, x + .9, z - .25, z + 2.4);
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .2); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const od = q => T(n, q), L = (r, dx, y, dz, o = {}) => STOI(r, x + dx, b + y, z + dz, o), G = (g, w) => ryba3d(g, w);
  if (n === 1) { const r = L(OK(.27), .0, .46, .12, { wejdzie: g0 - 2.2 }); HAK(r, .01, -.01); }
  if (n === 2) { const r = L(OK(.2), .0, .72, .1, { wejdzie: g0 - 1 }); HAK(r, .01, -.01, CIECIE(od(3.7))); }
  if (n === 3) { L(G('leszcz', .19), -.02, .74, .1, { wejdzie: g0 - 1 }); }
  if (n === 4) { L(G('klen', .17), -.02, .72, .1, { wejdzie: g0 - 1 }); }
  if (n === 5) { L(G('ploc', .15), -.12, .75, .12, { wejdzie: g0 - 1 }); L(G('ploc', .12), .24, .7, -.2, { wejdzie: g0 - .4, f: 2 }); }
  if (n === 6) { L(G('klen', .17), -.02, .72, .1, { wejdzie: g0 - 1 }); }
  if (n === 7) { L(G('teczowy', .2), -.02, .52, .12, { wejdzie: g0 - 1 }); L(G('teczowy', .13), .22, .78, -.3, { wejdzie: g0 - .3, f: 2 }); }
  if (n === 8) { L(wegorz3d(.05), .02, .54, .1, { wejdzie: g0 - 1 }); }
  if (n === 9) { L(SZ(.15), -.02, .5, .1, { wejdzie: g0 - 1 }); L(G('wzdrega', .13), .24, .76, -.3, { wejdzie: g0 - .3, f: 2 }); }
  if (n === 10) { const r = L(G('teczowy', .2), .02, .5, .12, { wejdzie: g0 - 1 }), nap = g => { const u = sm((g - od(3.3)) / .8), v = 1 - u; return [-.62 + .0 * v, 1.25, .1]; }; LUZ(r, .0, -.01, nap, g => .5 * (1 - sm((g - od(3.3)) / .8))); }
  if (n === 11) { const r = L(OK(.25), .0, .5, .12, { wejdzie: g0 - 1 }); HAK(r, .0, .0); podpis(r, 'hak w pysku', -20, 150, .7, undefined, -.01, 0); }
  if (n === 12) { L(G('karp', .2), -.14, .5, .12, { wejdzie: g0 - 1.4 }); L(G('leszcz', .16), .26, .7, -.25, { wejdzie: g0 - .4, f: 2 }); L(OK(.12), -.2, .74, -.2, { wejdzie: od(.6), f: 3 }); }
  if (n === 14) { const r = L(OK(.24), .0, .48, .12, { wejdzie: g0 - 1 }); L(G('karp', .13), .26, .78, -.4, { wejdzie: g0 - .4, f: 2 }); void r; }
}
// żyłka z luzem: łuk zwisający między pyskiem a wędką, który się prostuje
const LUZ = (r, fx, fy, kon, luz) => { const o = naRybie(r, fx, fy), v = new THREE.Vector3(), N = 24, lin = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: N + 1 }, () => v.clone())), new THREE.LineBasicMaterial({ color: '#eef8f6' })); lin.frustumCulled = false; lin.layers.set(NOINK); scene.add(lin);
  anim.push(g => { o.updateWorldMatrix?.(true, false); o.getWorldPosition(v); const a = lin.geometry.attributes.position, c = kon(g), s = luz(g); for (let i = 0; i <= N; i++) { const u = i / N, w = Math.sin(Math.PI * u); a.setXYZ(i, v.x + c[0] * u - .25 * s * w, v.y + c[1] * u - s * w * (1 - .35 * u), v.z + c[2] * u); } a.needsUpdate = true; }); };

// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const TLO = '<rect width="810" height="560" fill="#fff8e6"/>';
const RYBKA = (x, y, s, zle) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0Q14 -13 34 -11Q48 -8 56 -2L70 -12V12L56 2Q48 8 34 11Q14 13 0 0Z" fill="${zle ? '#f08a7a' : '#8fd08a'}" stroke="#241726" stroke-width="4" stroke-linejoin="round"/><circle cx="13" cy="-2" r="3" fill="#241726"/>${zle ? '<path d="M22 -14L50 14M50 -14L22 14" stroke="#c0301a" stroke-width="6" stroke-linecap="round"/>' : ''}</g>`;
const SIATKA = (n, padlo, kol, x0, y0, dx, dy, s) => Array.from({ length: n }, (_, i) => RYBKA(x0 + (i % kol) * dx, y0 + Math.floor(i / kol) * dy, s, i < padlo)).join('');
// dwa wiersze po 100 rybek: po wyjęciu haka i po przecięciu żyłki
const DWA = (na, a, oa, oa2, nb, b, ob, ob2) => { const W = (y, od, od2, naz, p, txt, kol) => `<g data-od="${od}">${Txt(30, y, naz, '#241726', 42)}<g transform="translate(0 ${y + 14})">${SIATKA(100, 0, 20, 26, 20, 38.4, 38, .43)}</g></g><g data-od="${od2}"><g transform="translate(0 ${y + 14})">${SIATKA(p, p, 20, 26, 20, 38.4, 38, .43)}</g>${Txt(780, y, txt, kol, 48, 'end')}</g>`; return RAMKA(`${TLO}${W(48, oa, oa2, na, a[0], a[1], '#c0301a')}${W(304, ob, ob2, nb, b[0], b[1], '#2f7a3a')}`, 520); };
// „rentgen”: sylwetka ryby z przełykiem i żołądkiem; `kl` = warstwy z hakiem
const HACZYK = (x, y, k = 1, kat = 0) => `<g transform="translate(${x} ${y}) rotate(${kat}) scale(${k})"><path d="M-52 0H18A20 20 0 0 1 18 40H4L16 28" fill="none" stroke="#241726" stroke-width="15"/><path d="M-52 0H18A20 20 0 0 1 18 40H4L16 28" fill="none" stroke="#ffd24a" stroke-width="8"/></g>`;
const RTG = kl => RAMKA(`<rect width="810" height="400" fill="#153a5c"/><path d="M52 196C100 128 190 84 330 78C470 74 590 120 668 178L764 96C748 160 748 236 764 304L668 226C590 286 470 330 330 326C190 320 100 268 52 206C60 204 60 198 52 196Z" fill="#2c6d96" stroke="#bfe6f5" stroke-width="6"/><path d="M210 112C240 160 240 238 206 290" fill="none" stroke="#bfe6f5" stroke-width="5"/><circle cx="142" cy="158" r="17" fill="#eaf8ff" stroke="#241726" stroke-width="5"/><path d="M236 148H664" stroke="#d6f0fa" stroke-width="9"/>${Array.from({ length: 13 }, (_, i) => `<path d="M${260 + 30 * i} 148l12 ${-34 + 1.4 * i}M${260 + 30 * i} 148l14 ${54 - 3 * i}" stroke="#9fd2e8" stroke-width="4"/>`).join('')}<path d="M62 201C130 192 180 198 236 204C290 208 300 196 350 198C420 200 452 226 444 254C434 284 372 286 336 262C304 240 280 230 236 230C180 228 120 220 62 201Z" fill="#f2a58c" stroke="#241726" stroke-width="5"/>${kl}`, 400);
const ZYL = (x, y) => `<path d="M${x} ${y}C200 214 120 206 0 150" fill="none" stroke="#fff" stroke-width="4"/>`;
const POZ = (o, d, x) => `<g ${d ? `data-od="${o}" data-do="${d}"` : `data-od="${o}"`}>${ZYL(x - 52, 212)}${HACZYK(x, 212)}</g>`;
const RANA = (od, pts) => `<g data-od="${od}">${pts.map(([x, y]) => `<path d="M${x - 16} ${y - 9}L${x - 4} ${y + 5}L${x + 6} ${y - 7}L${x + 18} ${y + 8}" fill="none" stroke="#d8201c" stroke-width="10"/>`).join('')}</g>`;
const T4 = () => RTG(`${POZ(.3, 2.6, 352)}${POZ(2.6, 3.1, 318)}${POZ(3.1, 3.7, 286)}${POZ(3.7, null, 246)}${RANA(2.7, [[330, 250]])}${RANA(3.6, [[262, 224]])}${RANA(4.6, [[392, 270]])}`);
const T2 = () => { const P = (x, od, ik, a) => `<g data-od="${od}"><rect x="${x}" y="24" width="365" height="252" rx="26" fill="#fff" stroke="#241726" stroke-width="6"/><image href="ikony/${ik}.svg" x="${x + 112}" y="38" width="140" height="140"/>${Txt(x + 182, 244, a, '#241726', 48, 'middle')}</g>`; return RAMKA(`<rect width="810" height="300" fill="#fff8e6"/>${P(26, 1.8, 'hak', 'wyjąć hak')}${P(419, 3.5, 'nozyczki', 'przeciąć żyłkę')}`, 300); };
const T6 = () => RAMKA(`<rect width="810" height="330" fill="#fff8e6"/><g data-od=".3">${SIATKA(100, 0, 20, 26, 34, 38.4, 42, .45).replaceAll('#8fd08a', '#e6dcc0')}</g><g data-od="3.8">${SIATKA(71, 0, 20, 26, 34, 38.4, 42, .45)}${Txt(30, 302, 'bez haka', '#2f7a3a', 48)}${Txt(780, 302, '71 na 100', '#2f7a3a', 54, 'end')}</g>`, 330);

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const K2 = (...K) => `<div class="kafle2" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const SC = {
  1: () => { JEZIORO(1); return `<div data-od=".05">${H('Hak w gardle?', 'nie wyciągaj', .05)}</div>${K2(['zle', 3.4, 'Po wyjęciu haka', 'padło 87 na 100'])}${zr('Butcher i in. 2007')}`; },
  2: () => { JEZIORO(2); return `${H('Dwa', 'wyjścia', .3)}${tab('Hak siedzi głęboko', 940, 1.7, T2())}`; },
  3: () => { JEZIORO(3); return `${H('Cięcie', 'wygrywa', .5)}${tab('Ile ryb padło w 5 dni', 850, 1.3, DWA('wyjęty hak', [87, '87 na 100'], 2.9, 4.1, 'przecięta żyłka', [2, 'niecałe 2'], 6.0, 6.9))}${zr('Butcher i in. 2007 (Acanthopagrus australis)')}`; },
  4: () => { JEZIORO(4); return `${H('Hak rozdziera', 'od środka', 1.8)}${tab('Jak na rentgenie (schemat)', 940, .2, T4())}${zr('Butcher i in. 2007')}`; },
  5: () => { JEZIORO(5); return `${H('W Kanadzie', 'podobnie', .3)}${tab('Ile ryb padło w 10 dni', 850, 1.6, DWA('wyjęty hak', [44, '44 na 100'], 2.9, 4.4, 'przecięta żyłka', [13, 'ok. 13'], 6.2, 7.1))}${zr('Fobert i in. 2009 (Lepomis macrochirus)')}`; },
  6: () => { JEZIORO(6); return `${H('A hak', 'w środku?', .6)}${tab('Po 10 dniach', 940, 2.9, T6())}${zr('Fobert i in. 2009')}`; },
  7: () => { JEZIORO(7); return `${H('Pstrąg', 'tęczowy', .1)}${K2(['ok', 3.8, 'Po miesiącu bez haka', '60% dzikich ryb'])}${zr('Schill 1996')}`; },
  8: () => { JEZIORO(8); return `${H('Węgorz', 'ma gorzej', .3)}${K2(['zle', 3.2, 'Duży hak', 'nie wyszedł'], ['zle', 5.6, 'Padło mimo cięcia', '27–50%'])}${zr('Weltersbach i in. 2016')}`; },
  9: () => { JEZIORO(9); return `${H('Cięcie to', 'mniejsze zło', 1.0)}${K2(['ok', 4.4, 'Najlepiej', 'niech nie połknie'])}`; },
  10: () => { JEZIORO(10); return `${H('Napięta', 'żyłka', .3)}${K2(['zle', 2.6, 'Luźna: połyka', 'częściej'], ['ok', 5.9, 'Zacinaj', 'od razu'])}${zr('Schill 1996')}`; },
  11: () => { JEZIORO(11); return `${H('Hak w pysku?', 'wyjmij', 1.6)}${K2(['ok', 5.3, 'Wymóg regulaminu PZW', 'przyrząd do haczyków'])}${zr('Butcher i in. 2007; regulaminy okręgów PZW')}`; },
  12: () => { JEZIORO(12); return `${H('Nasze ryby?', 'nie zbadane', 1.6)}${K2(['ok', 4.4, 'Ten sam wynik', 'u 5 gatunków'])}${zr('Butcher 2007; Fobert 2009; Schill 1996; van der Walt 2005')}`; },
  13: () => { POMOST(13); return `<div class="lista" style="top:984px">${R('hak', 'Hak w pysku', 'wyjmij', 1.7)}${R('nozyczki', 'Hak w gardle', 'przetnij żyłkę tuż przy pysku', 3.2)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 6.0)}</div>${zr('wnioski z odcinka')}`; },
  14: () => { JEZIORO(14); return `${H('Czy ryba', 'czuje ból?', .1)}<div class="opis" style="top:560px;max-width:620px" data-od="5.0">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void wskaz; void zylka; void rdestnice; void trzciny; void goscie; void ryba2; void chmura; void podpis;
uruchom({ sceny: SC, liczba: 14, tytul: 'RYBIA NAUKA <b>#29</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
kadry: [[1, 5], [2, 6], [3, 8], [4, 5.5], [5, 8.5], [6, 6], [7, 5], [8, 7], [9, 6], [10, 7], [11, 7], [12, 6], [13, 7], [14, 6]] });
