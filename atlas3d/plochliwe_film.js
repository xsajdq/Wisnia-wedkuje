// FILM „Rybia Nauka #26 – czy łowiąc, zmieniamy ryby?”
// Lektor i źródła: data/nauka/plochliwe.json, scenariusz: nauka/scenariusze/plochliwe.md.
// Światy: pod wodą w dzień (1–11, 13), pomost pół na pół (12). Haczyk z kukurydzą = PRZYNETY.kukurydza.
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, PRZYNETY, zylka, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, toon, otoczka, mietus3d, wegorz3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [6.8, 8.1, 9.0, 8.1, 7.4, 10.0, 8.3, 10.2, 6.6, 8.7, 8.3, 9.9, 6.8];
const DP = [6.8, 8.1, 9.0, 8.1, 7.4, 10.0, 8.3, 10.2, 6.6, 8.7, 8.3, 9.9, 6.8];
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
const KP = w => ryba3d('karp', w);
// ryba wpływa z prawej, zawisa i kołysze się lekko w miejscu; po `odplywa` rusza w lewo
const STOI = (r, x, y, z, { wejdzie = null, odplywa = null, f = 0 } = {}) => { r.userData.bezKolizji = true; postaw(r, x, y, z);
  r.userData.ruch = g => { let X = x + .012 * Math.sin(.55 * g + f); if (wejdzie !== null) { const u = g - wejdzie + .1; X += 1.5 * Math.exp(-.5 * (u + Math.sqrt(u * u + .5)) / .85); } if (odplywa !== null) { const u = Math.max(0, g - odplywa); X -= .75 * (Math.sqrt(u * u + .16) - .4); }
    return { x: X, y: y + .008 * Math.sin(.9 * g + 2 * f), z, patrzNa: [X - 20, z] }; }; return r; };
// ryba podpływa z prawej, zawisa przed zestawem, a w chwili `t` zawraca łukiem w głąb i odpływa w prawo (głową naprzód)
const ZAWRACA = (r, x, y, z, { wejdzie = -9, t, R = .2, v = .4, f = 0 }) => { r.userData.bezKolizji = true; postaw(r, x, y, z);
  r.userData.ruch = g => { const w = g - wejdzie + .1, X = x + 1.5 * Math.exp(-.5 * (w + Math.sqrt(w * w + .5)) / .85), u = Math.max(0, g - t), s = v * (Math.sqrt(u * u + .5) - .7071), a = Math.min(Math.PI, s / R), q = Math.max(0, s - Math.PI * R), c = Math.cos(a), si = Math.sin(a);
    const px = X - R * si + q, pz = z - R * (1 - c); return { x: px, y: y + .008 * Math.sin(.9 * g + f), z: pz, patrzNa: [px - 20 * c, pz - 20 * si] }; }; return r; };
// zestaw z kukurydzą na żyłce schodzącej z góry; poz(g) = [x, y, z] środka przynęty
function ZESTAW(poz, { dl = .12, haczyk = true, luzem = false, szczyt = null } = {}) { const k = PRZYNETY.kukurydza({ dl, haczyk, luzem }); k.traverse(o => o.layers.set(POSTACIE)); scene.add(k); const nos = k.userData.przyneta.nos.clone(), v = new THREE.Vector3();
  const lin = luzem ? null : new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 16 }, () => new THREE.Vector3())), new THREE.LineBasicMaterial({ color: '#e8f4f2' })); if (lin) { lin.frustumCulled = false; lin.layers.set(NOINK); scene.add(lin); }
  anim.push(g => { const p = poz(g); k.position.set(p[0], p[1], p[2]); if (luzem) k.rotation.z = 1.35; else k.userData.przyneta.anim(g, { predkosc: .3 }); k.updateMatrixWorld(true); if (!lin) return; k.localToWorld(v.copy(nos)); const a = lin.geometry.attributes.position; for (let i = 0; i < 16; i++) { const u = i / 15; if (szczyt) { const c = szczyt(); a.setXYZ(i, lerp(v.x, c.x, u), lerp(v.y, c.y, u) - .1 * Math.sin(Math.PI * u), lerp(v.z, c.z, u)); } else a.setXYZ(i, v.x + .25 * u * u, v.y + 2.2 * u, v.z + .1 * u); } a.needsUpdate = true; }); return k; }
const PM = [-20, 11.4], PMY = .65;
function POMOST(n) {
  nowaScena({ ...(DZIEN), seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[n - 1];
  KL = [[g0, [px - .5, .07, pz - 6.4], [px + .1, .12, pz]], [g0 + 15, [px - .2, .06, pz - 6.1], [px + .1, .1, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
  const w = postaw(wedkarz3d(1.9, { kierunek: Math.PI, st: { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .15, kierWedki: [-.1, .5, 1], chwytWedki: [-.035, .59, .14] } }), px + .1, PMY, pz + .45);
  const bx = px - .52, bz = pz - 4, P = g => [bx + .012 * Math.sin(.6 * g), -.2 + .006 * Math.sin(1.1 * g), bz]; ZESTAW(P, { dl: .085, szczyt: () => w.userData.postac.czubek() });
  if (n === 12) ZAWRACA(KP(.125), bx + .32, -.2, bz, { wejdzie: g0 + .3, t: g0 + 3.6, R: .15, v: .3 });
}

// kilka karpi: [dx, y, dz, wielkość, chwila wejścia]
let STADKO = null;
function WODA(n) {
  const M = n >= 8 && n <= 11 ? 1 : 0; nowaScena({ ...(M ? KWIECIEN : DZIEN), seed: M ? 9 : 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = M ? -19.9 : -23.0, z = M ? -2.0 : -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]];
  KL = [K(S0[n - 1], -.06, b + .85, 2.15, 0, b + .36), K(S0[n], .06, b + .85, 2.05, 0, b + .36)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .25); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const od = t => T(n, t), B = (dx, y, o) => ZESTAW(g => [x + dx + .008 * Math.sin(.6 * g), b + y + .004 * Math.sin(1.1 * g), z + .1], o);
  if (M) bezRoslin(x - .75, x + .9, z - .25, z + 2.4);
  STADKO = (L, od, f0 = 0) => L.forEach(([dx, y, dz, w, o], i) => STOI(KP(w), x + dx, b + y, z + dz, { wejdzie: od(o), f: 1.9 * i + f0 }));
  if (n === 1) { B(-.28, .5); ZAWRACA(KP(.19), x + .06, b + .5, z + .1, { wejdzie: S0[0] - 3, t: S0[0] + 1.0 }); ZAWRACA(KP(.15), x + .12, b + .68, z - .1, { wejdzie: S0[0] + 2.2, t: S0[0] + 4.6, f: 2 }); }
  if (n === 2) { B(-.36, .66); STADKO([[-.06, .66, .1, .15, -1], [.2, .8, -.2, .12, .4], [.22, .48, .12, .13, 1.0], [-.16, .44, -.15, .11, 1.6], [.0, .9, -.35, .1, 2.1]], od); }
  if (n === 3) STADKO([[-.16, .74, .1, .13, -3], [.2, .8, -.2, .11, -3], [.1, .58, .05, .12, -3]], od);
  if (n === 4) { B(-.36, .54); STOI(KP(.18), x - .02, b + .54, z + .12, { wejdzie: od(-.4) }); ZAWRACA(KP(.15), x + .16, b + .74, z - .15, { wejdzie: od(4.0), t: od(8.6), f: 2 }); }
  if (n === 5) { STOI(KP(.2), x - .08, b + .68, z + .12, { wejdzie: od(-.6) }); STOI(KP(.11), x + .24, b + .56, z + .1, { wejdzie: od(3.6), f: 3 }); }
  if (n === 6 || n === 7) STADKO([[-.12, .56, .1, .125, -3], [.16, .72, -.1, .11, -3]], od, n);
  if (n === 8) { STOI(SZ(.23), x - .02, b + .5, z + .1, { wejdzie: od(1.6) }); STOI(SZ(.1), x + .1, b + .76, z - .2, { wejdzie: od(-1), f: 2 }); }
  if (n === 9) { const s = STOI(SZ(.12), x + .06, b + .52, z + .05, { wejdzie: od(-1.2), f: 1 }); podpis(s, 'trzyma się roślin', 30, -150, 2.9, 90, -.45, .08); for (const [dx, dz, h] of [[.5, -.75, .55], [-.55, -.9, .5]]) rdestnice(x + dx, z + dz, h); }
  if (n === 10) { [[-.1, .5, .12, .17, -.6], [.16, .72, -.15, .13, 3.2], [-.1, .8, -.35, .1, 3.8]].forEach(([dx, y, dz, w, o], i) => STOI(SZ(w), x + dx, b + y, z + dz, { wejdzie: od(o), f: 1.7 * i })); }
  if (n === 11) { STOI(SZ(.19), x - .02, b + .5, z + .1, { wejdzie: od(-1.5), f: 1 }); STOI(okon3d(.13, { mina: 'spokojny' }), x + .1, b + .76, z - .1, { wejdzie: od(2.4), f: 3 }); }
  if (n === 13) { STOI(wegorz3d(.05), x + .02, b + .42, z + .1, { wejdzie: od(-1.5) }); }
}
// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const TLO = '<rect width="810" height="400" fill="#fff8e6"/>';
const RYBKA = (x, y, k, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-15 0C-9 -9 4 -9 11 -1L19 -8V8L11 1C4 9 -9 9 -15 0Z" fill="${k}" stroke="#241726" stroke-width="2.6"/>`;
// sc. 3: każda rybka to jeden karp (38 + 11 + 45 = 94)
const T3 = () => { const P = i => [44 + 48 * (i % 16), 34 + 36 * Math.floor(i / 16)], W = (a, b, k, od) => `<g data-od="${od}">${Array.from({ length: b - a }, (_, i) => RYBKA(...P(a + i), k)).join('')}</g>`;
  return RAMKA(`${TLO}${W(0, 38, '#f08a5a', 1.5)}${W(38, 49, '#ffd257', 4.3)}${W(49, 94, '#a9bcc6', 5.6)}<g data-od="1.5">${Txt(30, 304, '38', '#c0501a', 58)}${Txt(100, 304, '1. tydzień', '#241726', 38)}</g><g data-od="4.3">${Txt(318, 304, '11', '#a86300', 58)}${Txt(382, 304, 'później', '#241726', 38)}</g><g data-od="5.6">${Txt(558, 304, '45', '#3d5966', 58)}${Txt(632, 304, 'ani razu', '#241726', 38)}</g>`, 330); };
// sc. 5: przyrost w 58 dni (tab. 3); 52 px = 1 mm
const PAS = (od, y, mm, k, a, l) => `<g data-od="${od}">${Txt(30, y - 12, a, '#241726', 42)}<rect x="30" y="${y}" width="${Math.round(mm * 52)}" height="54" rx="10" fill="${k}" stroke="#241726" stroke-width="5"/>${Txt(48 + Math.round(mm * 52), y + 44, l, '#241726', 50)}</g>`;
const T5 = () => RAMKA(`${TLO}${PAS(1.2, 62, 9.7, '#f08a5a', 'złowione', '9,7 mm')}${PAS(4.2, 180, 5.8, '#a9bcc6', 'niezłowione', '5,8 mm')}`, 256);
// sc. 6: dwie grupy rozmnażane osobno
const GR = (y, k, a, od) => `<g data-od="${od}"><rect x="24" y="${y}" width="762" height="104" rx="18" fill="${k}" stroke="#241726" stroke-width="5"/>${Txt(48, y + 70, a, '#241726', 48)}${[0, 1, 2].map(i => RYBKA(420 + 62 * i, y + 52, '#fff', 1.5)).join('')}<path d="M590 ${y + 52}H650M636 ${y + 40}L650 ${y + 52}L636 ${y + 64}" fill="none" stroke="#241726" stroke-width="7"/>${[0, 1, 2].map(i => RYBKA(684 + 36 * i, y + 34 + 18 * (i % 2) * 2, '#fff', .8)).join('')}</g>`;
const T6 = () => RAMKA(`${TLO}${GR(22, '#f6b48a', 'łatwo brały', 4.8)}${GR(142, '#bfd3dc', 'rzadko brały', 6.6)}`, 268);
// sc. 7: schemat bez skali – odstęp grup rośnie z pokolenia na pokolenie
const T7 = () => RAMKA(`${TLO}${[[0, 170, 28], [1, 390, 52], [2, 610, 80]].map(([i, x, d]) => `<g data-od="${(.8 + .7 * i).toFixed(1)}"><path d="M${x} ${128 - d}V${128 + d}" stroke="#241726" stroke-width="5" stroke-dasharray="4 13"/><circle cx="${x}" cy="${128 - d}" r="19" fill="#f08a5a" stroke="#241726" stroke-width="5"/><circle cx="${x}" cy="${128 + d}" r="19" fill="#8fb2c4" stroke="#241726" stroke-width="5"/>${Txt(x, 276, (i + 1) + '. pokolenie', '#241726', 34, 'middle')}</g>`).join('')}<g data-od="2.4">${Txt(790, 56, 'łatwo', '#c0501a', 40, 'end')}${Txt(790, 222, 'trudno', '#3d5966', 40, 'end')}</g>`, 296);

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const K2 = (...K) => `<div class="kafle2" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const SC = {
  1: () => { WODA(1); return `<div data-od=".05" data-do="3.65">${H('20 dni łowienia,', 'a one nie biorą', .05)}</div><div data-od="3.75">${H('Może to nie', 'przynęta?', 3.75)}</div>${zr('Klefoth i in. 2017 (doświadczenie w 3 stawach)')}`; },
  2: () => { WODA(2); return `${H('Młode', 'karpie', .3)}${K2(['sred', 1.0, 'W trzech stawach', '94 karpie'], ['ok', 4.55, 'Po złowieniu', 'do wody'])}${zr('Klefoth i in. 2017')}`; },
  3: () => { WODA(3); return `${H('Prawie połowa', 'nie wzięła ani razu', .3)}${tab('94 karpie, 20 dni łowienia', 940, 1.2, T3())}${zr('Klefoth i in. 2017')}`; },
  4: () => { WODA(4); return `${H('Wpadają', 'te śmielsze', .9)}${K2(['zle', 3.5, 'Śmiałe', '5 wizyt na godz.'], ['ok', 5.3, 'Ostrożne', '4 wizyty na godz.'])}${zr('Klefoth i in. 2017, tab. 3 (wizyty przy karmie)')}`; },
  5: () => { WODA(5); return `${H('Złowione', 'rosły szybciej', .4)}${tab('Przyrost w 58 dni', 980, .9, T5())}${zr('Klefoth i in. 2017, tab. 3')}`; },
  6: () => { WODA(6); return `${H('Czy to się', 'dziedziczy?', .4)}${tab('Doświadczenie na bassach', 980, 2.6, T6())}${zr('Philipp i in. 2009')}`; },
  7: () => { WODA(7); return `${H('Czy to się', 'dziedziczy?', .3)}${tab('Jak łatwo je złowić (schemat)', 960, .3, T7())}${zr('Philipp i in. 2009')}`; },
  8: () => { WODA(8); return `${H('Natura', 'stawia na duże', .3)}${K2(['ok', 4.7, 'Duży szczupak', 'więcej młodych'], ['zle', 7.2, 'Wędka', 'zabiera duże'])}${zr('Monk i in. 2021, PNAS')}`; },
  9: () => { WODA(9); return `${H('Mogą zostać', 'te płochliwe', 1.9)}${K2(['sred', 2.8, 'Mniejsze', 'i mało ruchliwe'])}${zr('Monk i in. 2021')}`; },
  10: () => { WODA(10); return `${H('Szczupaki', 'z Bałtyku', .5)}${K2(['ok', 3.5, 'Mniej wędkarzy', '2–4 razy więcej ryb'], ['sred', 5.9, 'Przynęty', 'chętniej atakują'])}${zr('Roser i in. 2024')}`; },
  11: () => { WODA(11); return `${H('Geny', 'czy nauka?', .4)}${K2(['sred', 2.2, 'Geny', 'po rodzicach'], ['sred', 3.8, 'Nauka', 'po spotkaniu z hakiem'])}${zr('Philipp i in. 2009; Roser i in. 2024')}`; },
  12: () => { POMOST(12); return `<div class="lista" style="top:1010px">${R('ok', 'Część ryb', 'wypuszczam, także duże', 2.3)}${R('przyneta', 'Znana woda', 'zmieniam przynętę', 4.7)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 6.9)}</div>${zr('rady: mój wniosek z badań')}`; },
  13: () => { WODA(13); return `${H('Tarła tej ryby', 'nikt nie widział', 1.3)}<div class="opis" style="top:560px;max-width:620px" data-od="3.6">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void wskaz; void bezRoslin; void zylka; void trzciny; void chmura; void goscie; void ryba2;
uruchom({ sceny: SC, liczba: 13, tytul: 'RYBIA NAUKA <b>#26</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
  kadry: [[1, 3], [2, 6], [3, 7], [4, 7], [5, 6], [6, 8], [7, 6], [8, 8], [9, 5], [10, 7], [11, 6], [12, 8], [13, 4]] });
