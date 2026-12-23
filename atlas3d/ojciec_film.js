// FILM „Rybia Nauka #17 – ojciec na warcie”
// Lektor i źródła: data/nauka/ojciec.json, scenariusz: nauka/scenariusze/ojciec.md.
// Światy: pod wodą przy gnieździe (sc. 1–10, 12), pomost pół na pół (sc. 11).
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, toon, otoczka, mietus3d, POSTACIE, rdestnice, trzciny, atak, pomost, PRZYNETY, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';
import { GNIAZDO } from './tarlisko.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [6.2, 5.0, 8.0, 7.7, 6.1, 9.5, 7.7, 11.3, 10.7, 8.0, 13.5, 7.4];
const DP = [6.2, 5.0, 8.0, 7.7, 6.1, 9.5, 7.7, 11.3, 10.7, 8.0, 13.5, 7.4];
const KOTW = null;
const { S0, T } = zegar(D, DP, KOTW);
let KL = null; const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
const ploc = w => ryba3d('ploc', w), SA = w => sandacz(w, { mina: 'spokojny' }), SZ = w => szczupak(w, { mina: 'spokojny' }), OK = w => okon3d(w, { mina: 'spokojny' });
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;
const drobiazgi = (x, z, ziarno, promien = 2.4) => drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien, ziarno });
const prosto = r => { const f = r.userData.ruch; r.userData.ruch = g => { const p = f(g); return { ...p, patrzNa: [p.x + 20, p.z] }; }; return r; };
const DZIEN = { ...LATO, wodaC: '#86d2c4', wodaG: '#43998f', wodaK: .06 };
const KWIECIEN = { ...LATO, wodaC: '#7fc0c0', wodaG: '#3a8088', wodaK: .07 };
const PM = [-20, 11.4], PMY = .65;
function POMOST(n) {
  nowaScena({ ...(DZIEN), seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[n - 1];
  KL = [[g0, [px - .5, .07, pz - 6.4], [px + .1, .12, pz]], [g0 + 15, [px - .2, .06, pz - 6.1], [px + .1, .1, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
  postaw(wedkarz3d(1.9, { kierunek: Math.PI, st: { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .15, kierWedki: [-.1, .5, 1], chwytWedki: [-.035, .59, .14] } }), px + .1, PMY, pz + .45);
}
// ojciec: wpływa z prawej, zawisa nad gniazdem i kołysze się lekko w miejscu; po `od` odpływa w lewo
const STOI = (r, x, y, z, { wejdzie = null, odplywa = null, f = 0 } = {}) => { r.userData.bezKolizji = true; postaw(r, x, y, z);
  r.userData.ruch = g => { let X = x + .012 * Math.sin(.55 * g + f); if (wejdzie !== null) { const u = g - wejdzie + .1; X += 1.5 * Math.exp(-.5 * (u + Math.sqrt(u * u + .5)) / .85); } if (odplywa !== null) { const u = Math.max(0, g - odplywa); X -= .75 * (Math.sqrt(u * u + .16) - .4); }
    return { x: X, y: y + .008 * Math.sin(.9 * g + 2 * f), z, patrzNa: [X - 20, z] }; }; return r; };
// twister prowadzony nad gniazdem z prawej w lewo (główka i żyłka z przodu)
function PRZELOT(x, y, z, t0, v = .42) { const G = new THREE.Group(), tw = PRZYNETY.twister({ dl: .15 }); G.add(tw); scene.add(G); tw.traverse(o => o.layers.set(POSTACIE));
  const nos = tw.userData.przyneta.nos.clone(), lin = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: '#e8f4f2' })); lin.frustumCulled = false; lin.layers.set(NOINK); scene.add(lin);
  tw.rotation.y = nos.x > 0 ? Math.PI : 0; const a = lin.geometry.attributes.position;
  anim.push(g => { const u = g - t0, w = u > -1 && u < 9; G.visible = lin.visible = w; if (!w) return; G.position.set(x + 1.05 - v * u, y + .05 * Math.sin(2.1 * u), z); G.rotation.z = -.22 * Math.cos(2.1 * u); tw.userData.przyneta.anim(g, { predkosc: .8 }); G.updateMatrixWorld(true);
    const p = tw.localToWorld(nos.clone()); a.setXYZ(0, p.x, p.y, p.z); a.setXYZ(1, p.x - 2.6, p.y + 2.1, p.z + .1); a.needsUpdate = true; }); }
function WODA(n) {
  nowaScena({ ...([1, 7].includes(n) ? DZIEN : KWIECIEN), seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = -23.0, z = -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]];
  const cy = [3, 8, 9].includes(n) ? .36 : .2;   // przy gnieździe kadr niżej: gniazdo nad kafelkami
  KL = [K(S0[n - 1], .05, b + .85, 2.15, 0, b + cy), K(S0[n], -.06, b + .85, 2.05, 0, b + cy)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .25); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const NY = z + .1;
  if (![3, 8, 9, 12].includes(n)) GNIAZDO(x, b, NY, .34);
  if (n === 1) { STOI(SA(.225), x - .04, b + .52, NY, {}); PRZELOT(x, b + .27, z + .36, S0[0] - .9, .42); }
  if (n === 2) STOI(SA(.225), x - .04, b + .52, NY, { f: 1 });
  if (n === 3) STOI(SA(.225), x - .04, b + .68, NY, { f: 2 });
  if (n === 4) { const a = STOI(SA(.205), x - .02, b + .585, NY, { wejdzie: S0[3] + .3 }), c = STOI(SA(.165), x - .05, b + .37, NY + .05, { f: 3 }); podpis(a, 'ona', 120, -150, 1.6, 90, -.72, .07); podpis(c, 'on', 0, 115, 2.6, 90, -.5, -.05); }
  if (n === 5) STOI(SA(.225), x - .04, b + .6, NY, { f: 1 });
  if (n === 6) STOI(SA(.225), x - .04, b + .5, NY, { f: 2 });
  if (n === 7) { STOI(SA(.225), x - .04, b + .52, NY, { odplywa: T(7, 3.2) }); PRZELOT(x, b + .27, z + .36, S0[6] + .2, .45); }
  if (n === 8) STOI(SA(.225), x - .04, b + .67, NY, { f: 1 });
  if (n === 9) STOI(SA(.22), x, b + .67, NY - .1, { f: 2, odplywa: S0[8] + 1.0 }), [[.085, -.2, .66], [.075, .1, .72], [.08, .26, .6]].forEach(([w, dx, y], i) => STOI(OK(w), x + dx, b + y, z - .15 * i, { wejdzie: S0[8] + 2.4 + .3 * i, f: 1.9 * i }));
  if (n === 10) STOI(SA(.225), x - .04, b + .52, NY, { f: 1 });
  if (n === 12) { [[.115, -.2, .3, -.1], [.125, .2, .46, .05], [.13, .0, .26, .15], [.11, -.27, .16, .1], [.115, .3, .2, -.05]].forEach(([w, dx, y, dz], i) => STOI(ryba3d('karas', w), x + dx, b + y, z + dz, { wejdzie: T(12, 3.2) + .15 * i, f: 1.7 * i })); }
}
// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const HP = (x, y) => Array.from({ length: 21 }, (_, i) => `<circle cx="${x + 13 * i + 3 * Math.sin(3 * i)}" cy="${y + 5 * Math.cos(2 * i)}" r="6" fill="#ffd45e" stroke="#c98a1a" stroke-width="2.5"/>`).join('');
// sc. 3: przekrój gniazda w skali: 50 cm szerokości, 5 cm głębokości (12 px = 1 cm)
const T3 = () => RAMKA(`<rect width="810" height="330" fill="#cfeef0"/><path d="M0 150H105Q125 150 150 170Q200 210 405 210Q610 210 660 170Q685 150 705 150H810V330H0Z" fill="#b99a63" stroke="#241726" stroke-width="6"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${180 + 56 * i} ${198 + 8 * Math.sin(i / 8 * 3.14)}q20 -16 44 2" stroke="#6b4a2a" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')}
  <g data-od="4.1"><path d="M105 108H705M105 90V126M705 90V126" stroke="#c0301a" stroke-width="7"/>${Txt(405, 82, '50 cm', '#c0301a', 56, 'middle')}</g><g data-od="5.6"><path d="M405 150V210M385 150H425M385 210H425" stroke="#c0301a" stroke-width="7"/>${Txt(405, 292, '5 cm głębokości', '#241726', 50, 'middle')}</g>`, 330);
// bass (sylwetka orientacyjna, głowa w prawo) i babka bycza
const BASS = (x, y, s, k) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#241726" stroke-width="${4 / s}" stroke-linejoin="round"><path d="M2 -5L-16 -15Q-11 0 -16 15L2 6Z" fill="#6f8a45"/><path d="M62 -17Q54 -27 46 -24L40 -17ZM38 -16Q30 -28 20 -21L14 -9ZM30 13L22 23L14 10Z" fill="#6f8a45"/><path d="M0 -5Q24 -19 52 -19Q82 -17 100 -3L98 3Q80 17 54 17Q24 15 0 6Z" fill="${k}"/><path d="M100 -1L84 6" fill="none"/><path d="M6 0H74" stroke="#3c4a24" stroke-width="5" stroke-dasharray="9 4" fill="none"/><circle cx="86" cy="-5" r="3.4" fill="#fff"/><circle cx="86.5" cy="-5" r="1.5" fill="#241726"/></g>`;
const BABKA = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="#241726" stroke-width="${4 / s}" stroke-linejoin="round"><path d="M4 -5Q-14 -14 -18 0Q-14 13 4 6Z" fill="#8c7a5a"/><path d="M58 -14Q52 -28 40 -25L36 -13ZM35 -12Q22 -24 8 -17L6 -6ZM50 11Q30 22 10 14L8 7Z" fill="#a08d69"/><path d="M0 -5Q30 -14 62 -16Q92 -16 98 0Q94 14 66 14Q30 12 0 6Z" fill="#a8956f"/><path d="M20 -3h8M36 2h10M52 -6h8M30 6h8" stroke="#5e4f36" stroke-width="5" fill="none"/><ellipse cx="68" cy="5" rx="11" ry="8" fill="#c4b088"/><circle cx="47" cy="-18" r="2.6" fill="#241726" stroke="none"/><circle cx="85" cy="-8" r="4" fill="#fff"/><circle cx="86" cy="-8" r="1.8" fill="#241726"/><path d="M97 3Q91 8 85 6" fill="none"/></g>`;
const T8 = () => RAMKA(`<rect width="810" height="340" fill="#fff8e6"/>${BASS(82, 66, 2.1, '#a9c06a')}${Txt(40, 162, 'spokojny samiec', '#241726', 40)}<path d="M405 20V320" stroke="#e8d8b0" stroke-width="5"/><g data-od="5.9">${BASS(478, 66, 2.5, '#8fae4a')}${Txt(440, 162, 'agresywny', '#c0301a', 40)}</g><g data-od="7.1">${Txt(40, 236, 'bierze rzadziej', '#241726', 42)}${Txt(440, 236, 'bierze częściej', '#c0301a', 42)}</g><g data-od="8.4">${Txt(40, 308, 'słabszy ojciec', '#241726', 42)}${Txt(440, 308, 'lepszy ojciec', '#1f7a3a', 42)}</g>`, 340);
const T9 = () => RAMKA(`<rect width="810" height="330" fill="#fff8e6"/><g data-od="4.7">${BABKA(60, 88, 1.95)}${BABKA(312, 96, 1.7)}</g><g data-od="5.3">${HP(510, 100)}</g><g data-od="5.6">${Txt(405, 214, 'ponad 800 jaj', '#c0301a', 66, 'middle')}${Txt(405, 282, 'za każdym złowieniem ojca', '#241726', 42, 'middle')}</g>`, 330);

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const SC = {
  1: () => { WODA(1); return `${H('Nie płosz ojca', 'przy gnieździe', .05)}<div class="kafle2" style="top:1225px"><div class="zle" data-od="1.8"><span>Bez ojca</span><b>ginie ikra</b></div><div class="zle" data-od="3.05"><span>W gnieździe nawet</span><b>200 tys. jaj</b></div></div>`; },
  2: () => { WODA(2); return `${H('Sandacz', 'pilnuje ojciec', .1)}${zr('Polishchuk i Simón 2023 (przegląd)')}`; },
  3: () => { WODA(3); return `${H('Szykuje', 'gniazdo')}${tab('Gniazdo w przekroju', 960, 1.4, T3())}${zr('Polishchuk i Simón 2023')}`; },
  4: () => { WODA(4); return `${H('Teraz', 'wybiera ona', .3)}<div class="kafle2" style="top:1225px"><div class="ok" data-od="2.6"><span>Większy samiec wygrał</span><b>w 77%</b></div><div class="ok" data-od="4.7"><span>Wybrani samce</span><b>czystsze gniazdo</b></div></div>${zr('Malinovskyi i in. 2024')}`; },
  5: () => { WODA(5); return `${H('Ile jaj', 'w gnieździe?')}<div class="kafle2" style="top:1225px"><div class="sred" data-od="1.4"><span>Na kilogram samicy</span><b>150–200 tys.</b></div></div>${zr('Wikipedia (DE, FR): Zander, Sandre')}`; },
  6: () => { WODA(6); return `${H('Tydzień', 'na warcie', .7)}<div class="kafle2" style="top:1225px"><div class="ok" data-od="2.6"><span>Stoi nad ikrą</span><b>ok. 7 dni</b></div><div class="ok" data-od="6.8"><span>Płetwy podają</span><b>wodę z tlenem</b></div></div>${zr('Polishchuk i Simón 2023')}`; },
  7: () => { WODA(7); return `${H('Spłoszony', 'może nie wrócić', 3.2)}<div class="kafle2" style="top:1225px"><div class="zle" data-od="4.1"><span>Samiec</span><b>porzuca gniazdo</b></div><div class="zle" data-od="5.3"><span>Ikra</span><b>przepada cała</b></div></div>${zr('Biology Centre CAS 2025 (zbiornik Lipno)')}`; },
  8: () => { WODA(8); return `${H('Czy ojciec', 'w ogóle bierze?')}${tab('Bass, ryba z USA', 960, 3.2, T8())}${zr('Sutter i in. 2012, PNAS')}`; },
  9: () => { WODA(9); return `${H('Wypuszczony?', 'To nie wystarczy', 1)}${tab('Babka bycza zjada ikrę', 960, 4.5, T9())}${zr('Steinhart 2004 (jezioro Erie)')}`; },
  10: () => { WODA(10); return `${H('A u sandacza?', 'Nie wiadomo', 2.3)}<div class="kafle2" style="top:1225px"><div class="sred" data-od="2.6"><span>Badanie takie jak u bassa</span><b>nie znalazłem</b></div><div class="ok" data-od="4.4"><span>Ojciec nad gniazdem</span><b>też broni</b></div></div>${zr('Arlinghaus 2013; Polishchuk i Simón 2023')}`; },
  11: () => { POMOST(11); return `<div class="lista" style="top:985px">${R('dziennik', '1 marca – 31 maja', 'okres ochronny w kraju', 2.6)}${R('nie', 'PZW: często od stycznia', 'zależy od okręgu', 5.3)}${R('kropla_wody', 'Przypadkiem? Puść', 'od razu, odhacz w wodzie', 7.4)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 10.8)}</div>${zr('Dz.U. 2023 poz. 1373; regulaminy PZW; Hanson i in. 2007')}`; },
  12: () => { WODA(12); return `${H('Karaś', 'rodzi swoje kopie', 3.8)}<div class="opis" style="top:560px;max-width:620px" data-od="5.4">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void wskaz; void bezRoslin; void naRybie; void ryba2; void rdestnice; void trzciny; void chmura; void goscie;
uruchom({ sceny: SC, liczba: 12, tytul: 'RYBIA NAUKA <b>#17</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
  kadry: [[1, 4], [2, 4], [3, 7], [4, 6], [5, 4], [6, 8], [7, 6], [8, 10], [9, 8], [10, 6], [11, 12], [12, 6]] });
