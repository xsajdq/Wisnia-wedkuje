// FILM „Rybia Nauka #31 – czy księżyc wpływa na brania?”
// Lektor i źródła: data/nauka/ksiezyc.json, scenariusz: nauka/scenariusze/ksiezyc.md.
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, PRZYNETY, zylka, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, ksiezyc, toon, otoczka, mietus3d, wegorz3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, ustawSufit, snieg, JESIEN, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [7.2, 8.9, 7.7, 7.9, 8.0, 10.0, 10.7, 9.4, 8.7, 8.7, 7.9, 10.0, 9.2];
const DP = [7.2, 8.9, 7.7, 7.9, 8.0, 10.0, 10.7, 9.4, 8.7, 8.7, 7.9, 10.0, 9.2];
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
  const noc = n === 1 || n === 6; nowaScena({ ...(noc ? NOCNA : LATO), seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); if (noc) { const ks = ksiezyc(-28.5, 29.5, 90, 3.6), oko = new THREE.Vector3(PM[0] - .35, .07, PM[1] - 6.2); anim.push(() => ks.lookAt(oko)); } pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[n - 1];
  KL = [[g0, [px - .5, .07, pz - 6.4], [px + .1, .12, pz]], [g0 + 15, [px - .2, .06, pz - 6.1], [px + .1, .1, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
  const st = { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .15, kierWedki: [-.1, .5, 1], chwytWedki: [-.035, .59, .14] };
  postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + (noc ? .35 : .1), PMY, pz + .45);
  if (n === 1) PLYNIE(SZ(.17), px + .34, -.46, pz - 4, g0, .07); else PLYNIE(ryba3d(n === 6 ? 'leszcz' : 'karp', .17), px + (n === 6 ? .36 : .55), n === 6 ? -.7 : -.42, pz - 4, g0, .06);
}

// żyłka od punktu na rybie (haka) w górę, poza kadr
const HAK = (r, fx, fy, kon = () => [-.5, 1.4, .1]) => { const o = naRybie(r, fx, fy), v = new THREE.Vector3(), lin = new THREE.Line(new THREE.BufferGeometry().setFromPoints([v.clone(), v.clone()]), new THREE.LineBasicMaterial({ color: '#eef8f6' })); lin.frustumCulled = false; lin.layers.set(NOINK); scene.add(lin);
  anim.push(g => { o.updateWorldMatrix?.(true, false); o.getWorldPosition(v); const a = lin.geometry.attributes.position; a.setXYZ(0, v.x, v.y, v.z); const c = kon(g); a.setXYZ(1, v.x + c[0], v.y + c[1], v.z + c[2]); a.needsUpdate = true; }); };
// dwa miejsca w tym samym jeziorze; `N` = noc
function JEZIORO(n) {
  const M = [2, 4, 8, 11].includes(n) ? 1 : 0, N = [5, 10].includes(n); nowaScena({ ...(N ? NOCNA : M ? KWIECIEN : DZIEN9), seed: M ? 9 : 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = M ? -19.9 : -23.0, z = M ? -2.0 : -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]], g0 = S0[n - 1], g1 = S0[n];
  KL = [K(g0, -.06, b + .85, 2.15, 0, b + .36), K(g1, .06, b + .85, 2.05, 0, b + .36)]; if (M) bezRoslin(x - .75, x + .9, z - .25, z + 2.4);
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); if (!N) promienie(5, .2); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const L = (r, dx, y, dz, o = {}) => STOI(r, x + dx, b + y, z + dz, o), G = (g, w) => ryba3d(g, w);
  if (n === 2) { L(SZ(.19), -.02, .5, .12, { wejdzie: g0 - 1 }); }
  if (n === 3) { L(SZ(.14), -.02, .74, .1, { wejdzie: g0 - 1 }); }
  if (n === 4) { L(SZ(.14), -.02, .74, .1, { wejdzie: g0 - 1 }); }
  if (n === 5) { L(SZ(.19), -.02, .5, .12, { wejdzie: g0 - 1 }); }
  if (n === 7) { L(SZ(.16), -.02, .72, .1, { wejdzie: g0 - 1 }); }
  if (n === 8) { L(SZ(.17), -.02, .5, .12, { wejdzie: g0 - 1 }); L(G('ploc', .11), .26, .76, -.35, { wejdzie: g0 - .4, f: 2 }); }
  if (n === 9) { L(G('teczowy', .2), -.02, .5, .12, { wejdzie: g0 - 1 }); L(G('pstrag', .13), .24, .76, -.3, { wejdzie: g0 - .4, f: 2 }); }
  if (n === 10) { L(SA(.18), .0, .48, .12, { wejdzie: g0 - 1 }); L(G('ukleja', .07), -.3, .72, .05, { wejdzie: g0 - .6, f: 2 }); L(G('ukleja', .065), -.22, .8, -.1, { wejdzie: g0 - .3, f: 3 }); }
  if (n === 11) { L(G('sum', .15), .05, .34, .12, { wejdzie: T(n, .8) }); L(G('karp', .16), -.18, .6, 0, { wejdzie: g0 - 1.6 }); L(G('leszcz', .14), .22, .76, -.2, { wejdzie: g0 - .8, f: 2 }); }
  if (n === 13) { L(G('karp', .26), .0, .39, .12, { wejdzie: g0 - 1 }); L(G('karas', .12), .26, .78, -.4, { wejdzie: g0 - .4, f: 2 }); }
}

// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const TLO = '<rect width="810" height="560" fill="#fff8e6"/>';
const RYBKA = (x, y, s, zle) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0Q14 -13 34 -11Q48 -8 56 -2L70 -12V12L56 2Q48 8 34 11Q14 13 0 0Z" fill="${zle ? '#f08a7a' : '#8fd08a'}" stroke="#241726" stroke-width="4" stroke-linejoin="round"/><circle cx="13" cy="-2" r="3" fill="#241726"/>${zle ? '<path d="M22 -14L50 14M50 -14L22 14" stroke="#c0301a" stroke-width="6" stroke-linecap="round"/>' : ''}</g>`;
const SIATKA = (n, padlo, kol, x0, y0, dx, dy, s) => Array.from({ length: n }, (_, i) => RYBKA(x0 + (i % kol) * dx, y0 + Math.floor(i / kol) * dy, s, i < padlo)).join('');
const TLK = h => `<rect width="810" height="${h}" fill="#fff8e6"/>`;
// tarcza księżyca w dniu d (0 = nów, 14,75 = pełnia)
const TARCZA = (x, y, r, d) => { const f = (d % 29.5) / 29.5, c = Math.cos(2 * Math.PI * f), pr = f < .5, k = Math.abs(c) * r, luk = pr ? 1 : 0; return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#3a4468" stroke="#241726" stroke-width="5"/>${f > .02 && f < .98 ? `<path d="M0 ${-r}A${r} ${r} 0 0 ${luk} 0 ${r}A${k} ${r} 0 0 ${(c > 0) === pr ? 0 : 1} 0 ${-r}Z" fill="#ffe9a8"/>` : ''}<circle r="${r}" fill="none" stroke="#241726" stroke-width="5"/></g>`; };
// połowy w każdym dniu cyklu: 1 + 0,05·cos 2θ (wielkość efektu za dnia wg Vinson i Angradi 2014), słupki od zera
const FAZY = [[0, 'nów'], [7.4, 'kwadra'], [14.75, 'pełnia'], [22.1, 'kwadra'], [29.4, 'nów']];
const T3 = () => { const X = d => 52 + 24.2 * d, W = d => 1 + .05 * Math.cos(4 * Math.PI * d / 29.5); return RAMKA(`${TLK(430)}<g data-od=".3">${FAZY.map(([d, n]) => TARCZA(X(d), 52, 32, d) + Txt(X(d), 124, n, '#241726', 32, 'middle')).join('')}</g><g data-od="1.0">${Array.from({ length: 30 }, (_, d) => { const h = 200 * W(d), g = [0, 1, 14, 15, 29, 28].includes(d); return `<rect x="${X(d) - 9}" y="${370 - h}" width="18" height="${h}" fill="${g ? '#ff8a2e' : '#7fb8c9'}" stroke="#241726" stroke-width="3"/>`; }).join('')}<path d="M30 370H780" stroke="#241726" stroke-width="6"/></g><g data-od="3.3"><path d="M30 160H780" stroke="#c0301a" stroke-width="4" stroke-dasharray="14 10"/></g>${Txt(405, 414, 'dni cyklu księżyca', '#241726', 34, 'middle')}`, 430); };
const T4 = () => RAMKA(`${TLK(380)}<g data-od=".4">${SIATKA(100, 0, 20, 26, 34, 38.4, 42, .45)}</g><g data-od="5.4">${Array.from({ length: 5 }, (_, i) => RYBKA(26 + 38.4 * i, 244, .45, false).replace('#8fd08a', '#ff8a2e')).join('')}${Txt(250, 260, '+5 w najlepszy dzień', '#d8601a', 46)}</g>${Txt(30, 344, 'zwykły dzień: 100', '#241726', 44)}<g data-od="5.4">${Txt(780, 344, 'najlepszy: 105', '#d8601a', 44, 'end')}</g>`, 380);

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const K2 = (...K) => `<div class="kafle2" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const SC = {
  1: () => { POMOST(1); return `<div data-od=".05" data-do="2.0">${H('Księżyc', 'rządzi rybami?', .05, 'top:1090px')}</div><div data-od="2.1">${H('342 tysiące ryb', 'tylko +5%', 2.1, 'top:1090px')}</div>${zr('Vinson i Angradi 2014')}`; },
  2: () => { JEZIORO(2); return `${H('Kuzyn', 'szczupaka', 2.6)}${K2(['ok', 3.8, 'Ameryka Północna', '341 959 ryb'])}${zr('Vinson i Angradi 2014 (Esox masquinongy)')}`; },
  3: () => { JEZIORO(3); return `${H('Pełnia', 'i nów', 1.0)}${tab('Połowy w cyklu (model)', 850, .2, T3())}${zr('Vinson i Angradi 2014, połowy za dnia')}`; },
  4: () => { JEZIORO(4); return `${H('Ile daje', 'najlepszy dzień?', .3)}${tab('Łowienie za dnia', 940, .3, T4())}${zr('Vinson i Angradi 2014')}`; },
  5: () => { JEZIORO(5); return `${H('W nocy', 'więcej', .1)}${K2(['ok', 2.0, 'Noc w pełni', '+28% ryb'])}${zr('Vinson i Angradi 2014')}`; },
  6: () => { POMOST(6); return `<div data-od=".1">${H('Ryby', 'czy ludzie?', .1, 'top:1090px')}</div>${`<div class="kafle2" style="top:1330px"><div class="sred" data-od="2.3"><span>Przy pełni i nowiu</span><b>więcej wędkarzy</b></div></div>`}`; },
  7: () => { JEZIORO(7); return `${H('Nasz', 'szczupak', 1.0)}<div class="lista" style="top:850px">${R('ksiezyc', 'Pełnia i nów', 'brał lepiej', 3.8)}${R('swit', 'Pora dnia', 'ważniejsza niż księżyc', 6.5)}${R('termometr', 'Temperatura wody', 'ważniejsza niż księżyc', 7.1)}${R('stado', 'Presja wędkarzy', 'ważniejsza niż księżyc', 8.0)}</div>${zr('Kuparinen i in. 2010 (wg Vinson i Angradi 2014)')}`; },
  8: () => { JEZIORO(8); return `${H('Tydzień', 'łowienia', .3)}${K2(['zle', 5.6, 'Z czasem', 'coraz słabiej'])}${zr('Arlinghaus i in. 2017')}`; },
  9: () => { JEZIORO(9); return `${H('Kalendarze', 'brań', .4)}${K2(['zle', 3.2, 'Kalendarze', 'nie trafiły'], ['ok', 6.0, 'Temperatura', 'trafniejsza'])}${zr('SN Applied Sciences 2023 (łowisko pstrągów)')}`; },
  10: () => { JEZIORO(10); return `${H('Dlaczego?', 'Nikt nie wie', .2)}${K2(['sred', 3.2, 'Samo światło', 'nie tłumaczy'])}${zr('Vinson i Angradi 2014')}`; },
  11: () => { JEZIORO(11); return `${H('Karp, leszcz, sum:', 'brak badań', .1)}${K2(['ok', 3.5, 'Dziennik połowów', 'sprawdź u siebie'])}`; },
  12: () => { POMOST(12); return `<div class="lista" style="top:984px">${R('swit', 'Świt albo zmierzch', 'i płytka woda', 1.0)}${R('miejsce', 'Spokojne miejsce', 'dawno nieobławiane', 2.8)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 6.8)}</div>${zr('Arlinghaus i in. 2017')}`; },
  13: () => { JEZIORO(13); return `${H('Czym gryzie', 'karp?', .3)}<div class="opis" style="top:560px;max-width:620px" data-od="5.0">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void wskaz; void zylka; void rdestnice; void trzciny; void goscie; void ryba2; void chmura; void podpis;
uruchom({ sceny: SC, liczba: 13, tytul: 'RYBIA NAUKA <b>#31</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
kadry: [[1, 5], [2, 6], [3, 6], [4, 6.5], [5, 5], [6, 6], [7, 9.4], [8, 7], [9, 7], [10, 6], [11, 6], [12, 8], [13, 6]] });
