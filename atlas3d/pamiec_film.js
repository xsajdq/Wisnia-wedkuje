// FILM „Rybia Nauka #19 – karp, który pamięta Twój haczyk”
// Lektor i źródła: data/nauka/pamiec.json, scenariusz: nauka/scenariusze/pamiec.md.
// Światy: pomost pół na pół (sc. 1, 11), pod wodą (pozostałe). Haczyk z kukurydzą = PRZYNETY.kukurydza.
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, PRZYNETY, zylka, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, toon, otoczka, mietus3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [8.8, 7.6, 9.1, 9.2, 6.9, 8.3, 7.3, 8.9, 9.2, 7.3, 8.5, 7.7];
const DP = [8.8, 7.6, 9.1, 9.2, 6.9, 8.3, 7.3, 8.9, 9.2, 7.3, 8.5, 7.7];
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
  if (n === 1) ZAWRACA(KP(.125), bx + .32, -.2, bz, { wejdzie: g0 + .3, t: g0 + 3.6, R: .15, v: .3 });
}
function WODA(n) {
  nowaScena({ ...DZIEN, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = -23.0, z = -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]];
  KL = [K(S0[n - 1], -.06, b + .85, 2.15, 0, b + .36), K(S0[n], .06, b + .85, 2.05, 0, b + .36)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .25); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const od = t => T(n, t), B = (dx, y, o) => ZESTAW(g => [x + dx + .008 * Math.sin(.6 * g), b + y + .004 * Math.sin(1.1 * g), z + .1], o);
  if (n === 2) { B(-.32, .62); STOI(KP(.21), x + .1, b + .62, z + .1, { wejdzie: od(-.6) }); }
  if (n === 3) { B(-.32, .7, { haczyk: false }); const a = ZAWRACA(KP(.17), x + .06, b + .7, z + .1, { wejdzie: od(1.2), t: od(5.0) }); podpis(a, 'złapany wcześniej', 40, -130, 2.6, 5.4, -.5, .1); }
  if (n === 4) { B(-.34, .52, { haczyk: false }); const a = STOI(KP(.16), x - .02, b + .52, z + .1, { wejdzie: od(-.8) }), c = ZAWRACA(KP(.16), x + .16, b + .7, z - .05, { wejdzie: od(.6), t: od(7.2), f: 2 }); podpis(a, 'złapany', 40, 125, .8, 90, -.5, -.1); podpis(c, 'tylko patrzył', 60, -135, 2.4, 7.2, -.5, .1); }
  if (n === 5) { STOI(KP(.16), x - .16, b + .72, z + .1, { f: 1 }); STOI(KP(.15), x + .18, b + .68, z - .05, { f: 3 }); }
  if (n === 6) { B(.3, .74, { haczyk: false }); ZESTAW(() => [x - .33, b + .5, z + .1], { luzem: true, dl: .13 }); STOI(KP(.2), x + .08, b + .5, z + .1, { wejdzie: od(2.0) }); }
  if (n === 7) STOI(KP(.21), x - .02, b + .7, z + .1, { f: 2 });
  if (n === 8) { STOI(KP(.16), x - .16, b + .72, z + .1, { f: 1 }); STOI(KP(.15), x + .18, b + .68, z - .05, { f: 3 }); }
  if (n === 9) { STOI(KP(.18), x - .1, b + .72, z + .1, { odplywa: od(5.4) }); const l = STOI(ryba3d('lin', .19), x + .05, b + .5, z + .12, { wejdzie: od(5.7) }); podpis(l, 'lin', 0, 130, 6.6, 90, -.5, -.1); }
  if (n === 10) { const r = STOI(KP(.21), x + .1, b + .62, z + .1, { wejdzie: od(.3) }), pysk = naRybie(r, 0, 0), v = new THREE.Vector3();
    ZESTAW(g => { v.set(x - .2, b + .62, z + .1); pysk.getWorldPosition(v); const we = sm((g - od(4.0)) / .22) * (1 - sm((g - od(4.75)) / .3)), sx = x - .3 - .12 * sm((g - od(4.75)) / .5) * (1 - sm((g - od(5.6)) / 1.4)); return [lerp(sx, v.x + .1, we), lerp(b + .62, v.y + .03, we), z + .1]; }); STOI(KP(.14), x + .3, b + .44, z - .2, { wejdzie: od(1.4), f: 2 }); }
  if (n === 12) STOI(KP(.23), x - .02, b + .36, z + .1, { wejdzie: od(.1) });
}
// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const TLO = '<rect width="810" height="400" fill="#fff8e6"/>', PAS = (od, y, w, k, a, l) => `<g data-od="${od}">${Txt(36, y - 14, a, '#241726', 44)}<rect x="36" y="${y}" width="${w}" height="62" rx="10" fill="${k}" stroke="#241726" stroke-width="6"/>${Txt(52 + w, y + 47, l, '#241726', 50)}</g>`;
// sc. 5: o ile słabiej brały (Tabela 3 i 4, porównanie z parą kontrolną); 7 px = 1%
const T5 = () => RAMKA(`${TLO}<g data-od=".6">${Txt(36, 56, 'po 2 godzinach', '#2a5f95', 46)}${Txt(470, 56, 'po 5–7 dniach', '#2a5f95', 46)}</g>${Txt(36, 124, 'złapany', '#241726', 44)}${Txt(36, 268, 'tylko patrzył', '#241726', 44)}<path d="M440 24V376" stroke="#e8d8b0" stroke-width="5"/>
  <rect x="36" y="140" width="${(56.9 * 2.6).toFixed(0)}" height="62" rx="10" fill="#f08a5a" stroke="#241726" stroke-width="6"/>${Txt(206, 190, '−57%', '#241726', 54)}<rect x="36" y="284" width="${(54.4 * 2.6).toFixed(0)}" height="62" rx="10" fill="#8fb2c4" stroke="#241726" stroke-width="6"/>${Txt(200, 334, '−54%', '#241726', 54)}
  <g data-od="3.5"><rect x="470" y="140" width="${(62.5 * 2.6).toFixed(0)}" height="62" rx="10" fill="#f08a5a" stroke="#241726" stroke-width="6"/>${Txt(644, 188, '−62,5%', '#241726', 46)}</g><g data-od="1">${Txt(470, 334, 'wynik niepewny', '#7a6a5a', 46)}</g>`, 400);
const T7 = () => RAMKA(`${TLO}<g data-od="2">${Txt(36, 76, 'badanie z 1970 r.', '#241726', 46)}${Txt(774, 80, 'nawet rok', '#7a6a5a', 60, 'end')}</g><path d="M30 116H780" stroke="#e8d8b0" stroke-width="5"/><g data-od="4.1">${Txt(36, 192, 'badanie z 2023 r.', '#241726', 46)}${Txt(774, 196, '7 miesięcy', '#c0301a', 60, 'end')}</g><g data-od="5">${Txt(405, 268, 'zbadano 60 karpi z tamtego doświadczenia', '#241726', 40, 'middle')}</g>`, 300);
const T8 = () => RAMKA(`${TLO}${PAS(1.6, 66, 287.3 * 1.75 | 0, '#f08a5a', 'kiedyś złapane', '4:47')}${PAS(3.2, 196, 151.6 * 1.75 | 0, '#8fd08a', 'niezłapane', '2:32')}<path d="M30 284H780" stroke="#e8d8b0" stroke-width="5"/><g data-od="5">${Txt(36, 352, 'w końcu wzięło:', '#241726', 42)}${Txt(774, 352, '13 z 20 i 15 z 18', '#c0301a', 50, 'end')}</g>`, 400);

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const K2 = (...K) => `<div class="kafle2" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const SC = {
  1: () => { POMOST(1); return `<div data-od=".05" data-do="2.2">${H('Nie zarzucaj', 'dwa razy tak samo', .05, 'top:1290px')}</div><div data-od="2.3">${H('Jeden haczyk', 'i bierze 60% słabiej', 2.3, 'top:1290px')}</div>`; },
  2: () => { WODA(2); return `${H('To karp', 'i kukurydza', .1)}${K2(['sred', 3, 'Kukurydza', 'na haczyku'], ['ok', 5.2, 'Po złapaniu', 'od razu do wody'])}${zr('Lovén Wallerius i in. 2020 (120 młodych karpi)')}`; },
  3: () => { WODA(3); return `${H('Dwie godziny', 'później', .3)}${K2(['zle', 3.2, 'Karp po złapaniu', '57% słabiej'], ['ok', 6.0, 'Karp bez przygody', 'brał normalnie'])}${zr('Lovén Wallerius i in. 2020')}`; },
  4: () => { WODA(4); return `${H('Drugi karp', 'tylko patrzył', 1.5)}${K2(['zle', 4.4, 'Też brał', '54% słabiej'])}${zr('Lovén Wallerius i in. 2020')}`; },
  5: () => { WODA(5); return `${H('Widz szybciej', 'odpuszcza', .4)}${tab('O ile słabiej brały', 960, .5, T5())}${zr('Lovén Wallerius i in. 2020, tab. 3 i 4')}`; },
  6: () => { WODA(6); return `${H('Czego', 'się boi?', .1)}${K2(['ok', 2.6, 'Luźne ziarno', 'brał szybciej'], ['zle', 4.7, 'Przy zestawie', 'zwlekał'])}${zr('Lovén Wallerius i in. 2020')}`; },
  7: () => { WODA(7); return `${H('Jak długo', 'to pamięta?', .3)}${tab('Pamięć haczyka', 960, 1.85, T7())}${zr('Czapla i in. 2023, Fisheries Research')}`; },
  8: () => { WODA(8); return `${H('Siedem miesięcy', 'później', .1)}${tab('Ile minut do brania', 960, .5, T8())}${zr('Czapla i in. 2023, tab. 1')}`; },
  9: () => { WODA(9); return `${H('A w jeziorze?', 'podobnie', 1.5)}${K2(['zle', 3.2, 'Karp', 'brania zgasły'], ['ok', 6.0, 'Lin', 'bez spadku'])}${zr('Monk i Arlinghaus 2017, PLOS ONE')}`; },
  10: () => { WODA(10); return `${H('Umie wypluć', 'haczyk', 4.1)}${K2(['sred', 2.9, 'Karpie z łowionego stawu', 'podpływały ostrożnie'])}${zr('Klefoth i in. 2013, za: Lovén Wallerius 2020')}`; },
  11: () => { POMOST(11); return `<div class="lista" style="top:1010px">${R('przyneta', 'Brak brań', 'najpierw inny zestaw', 1.3)}${R('miejsce', 'To samo miejsce', 'parę dni spokoju', 3.8)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 5.9)}</div>${zr('rady: mój wniosek z badań')}`; },
  12: () => { WODA(12); return `${H('Trzy sekundy', 'pamięci?', 2.5)}<div class="opis" style="top:560px;max-width:620px" data-od="4.1">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void wskaz; void bezRoslin; void zylka; void rdestnice; void trzciny; void chmura; void goscie; void ryba2;
uruchom({ sceny: SC, liczba: 12, tytul: 'RYBIA NAUKA <b>#19</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
  kadry: [[1, 3], [2, 6], [3, 4], [4, 6], [5, 5], [6, 6], [7, 6], [8, 7], [9, 8], [10, 5], [11, 7], [12, 6]] });
