// FILM „Rybia Nauka #30 – czy ryba czuje ból?”
// Lektor i źródła: data/nauka/bol.json, scenariusz: nauka/scenariusze/bol.md.
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, PRZYNETY, zylka, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, toon, otoczka, mietus3d, wegorz3d, POSTACIE, rdestnice, trzciny, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, ustawSufit, snieg, JESIEN, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R, chmura, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [8.4, 8.8, 9.9, 9.1, 7.6, 7.9, 8.6, 8.8, 8.1, 8.5, 10.3, 7.3, 7.9, 8.0];
const DP = [8.4, 8.8, 9.9, 9.1, 7.6, 7.9, 8.6, 8.8, 8.1, 8.5, 10.3, 7.3, 7.9, 8.0];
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
// objawy opisane w badaniach: kiwanie na boki (obrót wokół osi ciała) i krótkie potrząsanie głową; `w(g)` = waga 0..1
const KIWA = (r, w, tempo = 3.2, amp = .42) => anim.push(g => { r.userData.wnetrze.rotation.x += amp * w(g) * Math.sin(tempo * g); });
const TRZASA = (r, w) => anim.push(g => { r.userData.wnetrze.rotation.y += .2 * w(g) * Math.sin(15 * g); });
const okno = (a, b, k = .5) => g => sm((g - a) / k) * (1 - sm((g - b) / k));
// pstrąg schodzi na żwir i trze pyskiem: głowa w dół, krótkie ruchy w przód
const OCIERA = (r, x, y0, y1, z, t1) => { r.userData.bezKolizji = true; postaw(r, x, y0, z); r.userData.ruch = g => { const u = sm((g - t1) / 1.6); return { x: x + .012 * Math.sin(.7 * g) - .035 * u * Math.sin(2.6 * (g - t1)), y: lerp(y0, y1, u) + .008 * Math.sin(.9 * g), z, patrzNa: [x - 20, z] }; }; anim.push(g => { r.userData.wnetrze.rotation.z -= .34 * sm((g - t1) / 1.6); }); return r; };
function JEZIORO(n) {
  const M = [2, 5, 8, 10, 12].includes(n) ? 1 : 0; nowaScena({ ...(M ? KWIECIEN : DZIEN9), seed: M ? 9 : 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = M ? -19.9 : -23.0, z = M ? -2.0 : -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]], g0 = S0[n - 1], g1 = S0[n], bl = n === 1 ? .35 : 0;
  KL = [K(g0, -.06, b + .85, 2.15 - bl, 0, b + .36), K(g1, .06, b + .85, 2.05 - bl / 2, 0, b + .36)]; if (M) bezRoslin(x - .75, x + .9, z - .25, z + 2.4);
  const od = q => T(n, q);
  if (n === 4) KL = [K(g0, -.06, b + .78, 2.0, 0, b + .24), K(od(5.4), -.02, b + .76, 1.95, 0, b + .2), K(od(7.4), .02, b + .66, 1.75, 0, b - .06), K(g1, .04, b + .64, 1.7, 0, b - .08)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .2); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const L = (r, dx, y, dz, o = {}) => STOI(r, x + dx, b + y, z + dz, o), G = (g, w) => ryba3d(g, w);
  if (n === 1) { const r = L(OK(.27), .0, .46, .12, { wejdzie: g0 - 2.2 }); HAK(r, .0, -.0); }
  if (n === 2) { L(G('klen', .17), -.02, .72, .1, { wejdzie: g0 - 1 }); }
  if (n === 3) { L(G('teczowy', .19), -.02, .74, .1, { wejdzie: g0 - 1 }); }
  if (n === 4) { const r = OCIERA(G('teczowy', .21), x + .02, b + .46, b + .115, z + .12, od(5.6)); KIWA(r, okno(od(4.3), od(5.9))); }
  if (n === 5) { const r = L(G('teczowy', .2), -.02, .5, .12, { wejdzie: g0 - 1 }); KIWA(r, g => .75 * (1 - sm((g - od(1.2)) / 1.4))); }
  if (n === 6) { const r = L(G('karp', .24), -.02, .5, .12, { wejdzie: g0 - 1 }); KIWA(r, okno(od(3.4), od(5.0)), 2.6, .34); }
  if (n === 7) { const r = L(G('mietus', .2), -.02, .5, .12, { wejdzie: g0 - 1 }); HAK(r, .0, .0); TRZASA(r, g => okno(od(5.4), od(6.1), .2)(g) + okno(od(6.7), od(7.3), .2)(g)); podpis(r, 'miętus, krewny dorsza', 60, 170, 3.7, undefined, -.3, 0); }
  if (n === 8) { L(G('mietus', .2), -.02, .5, .12, { wejdzie: g0 - 1 }); }
  if (n === 9) { L(G('leszcz', .18), -.02, .74, .1, { wejdzie: g0 - 1 }); }
  if (n === 10) { L(G('ploc', .16), -.1, .54, .14, { wejdzie: g0 - 1 }); L(G('wzdrega', .15), .2, .68, -.2, { wejdzie: g0 - .4, f: 2 }); }
  if (n === 11) { L(G('lin', .16), -.02, .74, .1, { wejdzie: g0 - 1 }); }
  if (n === 12) { L(G('karp', .2), -.12, .5, .12, { wejdzie: g0 - 1 }); L(OK(.13), .26, .74, -.25, { wejdzie: g0 - .4, f: 2 }); }
  if (n === 14) { L(SZ(.15), -.02, .46, .12, { wejdzie: g0 - 1 }); L(G('karas', .13), .24, .76, -.4, { wejdzie: g0 - .4, f: 2 }); }
}

// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
const TLO = '<rect width="810" height="560" fill="#fff8e6"/>';
const KARTA = (x, od, tresc, a, b) => `<g data-od="${od}"><rect x="${x}" y="24" width="365" height="312" rx="26" fill="#fff" stroke="#241726" stroke-width="6"/>${tresc}${Txt(x + 182, 258, a, '#241726', 46, 'middle')}${Txt(x + 182, 312, b, '#c0301a', 40, 'middle')}</g>`;
const TLK = h => `<rect width="810" height="${h}" fill="#fff8e6"/>`;
const IK = (x, y, n, s) => `<image href="ikony/${n}.svg" x="${x}" y="${y}" width="${s}" height="${s}"/>`;
const T2 = () => RAMKA(`${TLK(360)}${KARTA(26, 2.6, IK(133, 44, 'czujnik', 155), 'wykryć', 'działa czujnik')}${KARTA(419, 5.3, IK(526, 44, 'mozg', 155), 'odczuwać', 'cierpieć')}`, 360);
// głowa pstrąga z czujnikami; każdy bodziec zapala trzy punkty
const PKT = (od, kol, P) => `<g data-od="${od}">${P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="22" fill="${kol}" opacity=".35"/><circle cx="${x}" cy="${y}" r="11" fill="${kol}" stroke="#241726" stroke-width="4"/>`).join('')}</g>`;
const T3 = () => { const S = [[92, 170], [150, 128], [236, 98], [128, 212], [330, 92], [262, 236], [200, 160], [338, 226], [400, 150]], CH = (y, od, kol, a) => `<g data-od="${od}"><rect x="560" y="${y}" width="226" height="76" rx="18" fill="${kol}" stroke="#241726" stroke-width="6"/>${Txt(673, y + 53, a, '#fff', 42, 'middle')}</g>`;
  return RAMKA(`${TLK(330)}<path d="M46 178C70 118 170 66 320 54C420 48 500 54 540 62V272C450 292 330 296 240 278C160 262 84 226 46 196Q40 188 46 178Z" fill="#9fb0a0" stroke="#241726" stroke-width="7" stroke-linejoin="round"/><path d="M58 196C150 214 190 246 232 274C330 292 450 288 537 268V230C420 246 240 238 58 196Z" fill="#e9e4d4"/><path d="M50 192C110 200 160 204 206 220" fill="none" stroke="#241726" stroke-width="6" stroke-linecap="round"/><path d="M430 58C478 120 478 214 424 284" fill="none" stroke="#241726" stroke-width="6"/><path d="M470 150H540V188H474Z" fill="#dd8f98" opacity=".8"/><circle cx="258" cy="142" r="32" fill="#e9c85a" stroke="#241726" stroke-width="6"/><circle cx="256" cy="142" r="15" fill="#241726"/><circle cx="248" cy="134" r="6" fill="#fff"/><g data-od="3.6">${S.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="#241726" stroke-width="4"/>`).join('')}</g>${PKT(6.1, '#2f7ad0', [S[0], S[4], S[5]])}${PKT(6.7, '#e2452a', [S[1], S[3], S[8]])}${PKT(7.6, '#7a3fb0', [S[2], S[6], S[7]])}${CH(30, 6.1, '#2f7ad0', 'ucisk')}${CH(126, 6.7, '#e2452a', 'gorąco')}${CH(222, 7.6, '#7a3fb0', 'kwas')}`, 330); };
// mózg człowieka z korą (pomarańczowa) i mózg ryby: małe płaty w rzędzie
const MC = `<g transform="translate(122 38) scale(1.72)"><path d="M58 70Q62 84 56 94H68Q74 82 72 68Z" fill="#c9b8a8" stroke="#241726" stroke-width="3"/><g data-od="0"><path d="M16 60Q4 54 10 42Q8 28 22 25Q28 10 44 14Q58 4 70 15Q86 16 87 31Q98 42 90 55Q90 70 74 69Q64 77 52 70Q42 77 33 69Q20 72 16 60Z" fill="#f6a98f" stroke="#241726" stroke-width="3"/><path d="M28 28Q38 30 36 41M48 16Q44 27 54 32Q62 36 57 46M72 22Q68 31 78 37M16 45Q27 43 30 53Q34 62 44 58M88 48Q76 46 72 55Q66 63 57 58" fill="none" stroke="#241726" stroke-width="2.4" stroke-linecap="round"/></g></g>`;
const MR = `<g stroke="#241726" stroke-width="6" stroke-linejoin="round"><path d="M690 132C722 128 748 128 770 132V152C748 158 722 158 690 152Z" fill="#c9b8a8"/><ellipse cx="462" cy="142" rx="22" ry="17" fill="#dccbb8"/><ellipse cx="516" cy="136" rx="42" ry="32" fill="#c9b8a8"/><ellipse cx="596" cy="128" rx="52" ry="44" fill="#dccbb8"/><path d="M640 146C640 92 704 84 710 132C712 158 660 170 640 146Z" fill="#c9b8a8"/></g>`;
const T9 = () => RAMKA(`${TLK(360)}${KARTA(26, 2.7, MC, 'człowiek', 'gruba kora')}${KARTA(419, 4.7, MR, 'ryba', 'brak takiej kory')}`, 360);
// mimoza: gałązka z parami listków; `k` = złożenie (0 = rozłożone, 1 = złożone)
const MIM = (x, k) => `<g transform="translate(${x + 27} 44) scale(.8)"><path d="M182 206C178 150 184 96 182 44" fill="none" stroke="#241726" stroke-width="9" stroke-linecap="round"/><path d="M182 206C178 150 184 96 182 44" fill="none" stroke="#8a5a3a" stroke-width="4"/>${Array.from({ length: 8 }, (_, i) => [1, -1].map(s => `<g transform="translate(182 ${188 - 19 * i}) rotate(${s * (78 - 62 * k)})"><ellipse cx="0" cy="${-40 + .6 * i}" rx="8.5" ry="${36 - 1.6 * i}" fill="${i % 2 ? '#5fae4a' : '#74c25a'}" stroke="#241726" stroke-width="4"/></g>`).join('')).join('')}</g>`;
const OGN = (x, od) => `<g data-od="${od}" transform="translate(${x} 0)"><path d="M320 214L276 150" stroke="#241726" stroke-width="13" stroke-linecap="round"/><path d="M320 214L276 150" stroke="#e3b878" stroke-width="7" stroke-linecap="round"/><path d="M272 152C246 128 268 112 262 86C292 104 300 130 284 150Z" fill="#ff8a2e" stroke="#241726" stroke-width="5" stroke-linejoin="round"/></g>`;
const T11 = () => RAMKA(`${TLK(360)}${KARTA(26, 4.7, `<g data-od="4.7" data-do="5.4">${MIM(26, 0)}</g><g data-od="5.4">${MIM(26, 1)}</g>${OGN(26, 5.1)}`, 'mimoza', 'składa liście')}${KARTA(419, 5.6, `${MIM(419, .3)}${OGN(419, 5.6)}`, 'znieczulona', 'reaguje słabiej')}`, 360);

const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const K2 = (...K) => `<div class="kafle2" style="top:1120px">${K.map(([k, od, a, b]) => `<div class="${k}" data-od="${od}"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`;
const SC = {
  1: () => { JEZIORO(1); return `<div data-od=".05" data-do="4.0">${H('Ryba nie', 'czuje bólu?', .05)}</div><div data-od="4.1">${H('Nikt tego', 'nie udowodnił', 4.1)}</div>${K2(['zle', 2.6, 'Że nie czuje', 'brak dowodu'], ['zle', 5.6, 'Że czuje', 'brak dowodu'])}${zr('Mason i Lavery 2022')}`; },
  2: () => { JEZIORO(2); return `${H('Dwie', 'różne rzeczy', .6)}${tab('Uszkodzenie ciała', 940, 2.2, T2())}${zr('Sneddon i in. 2003')}`; },
  3: () => { JEZIORO(3); return `${H('Czujniki', 'ryba ma', .1)}${tab('Głowa pstrąga (schemat)', 940, 3.4, T3())}${zr('Sneddon i in. 2003')}`; },
  4: () => { JEZIORO(4); return `${H('Pstrąg', 'z kwasem w wardze', .4)}${K2(['zle', 2.3, 'Oddycha', 'szybciej'], ['zle', 3.2, 'Do jedzenia', 'wraca później'])}${zr('Sneddon i in. 2003; Eckroth i in. 2014')}`; },
  5: () => { JEZIORO(5); return `${H('Lek', 'przeciwbólowy', .4)}${K2(['ok', 1.3, 'Po leku', 'objawy słabły'])}${zr('przegląd badań: Eckroth i in. 2014')}`; },
  6: () => { JEZIORO(6); return `${H('Karp', 'inaczej', .7)}${K2(['sred', 2.0, 'Kwas', 'dużo mocniejszy'], ['ok', 4.7, 'Oddech', 'bez zmian'])}${zr('przegląd badań: Eckroth i in. 2014')}`; },
  7: () => { JEZIORO(7); return `${H('A sam', 'hak?', 1.0)}${K2(['sred', 5.3, 'Dorsz z hakiem w wardze', 'potrząsał głową'])}${zr('Eckroth i in. 2014')}`; },
  8: () => { JEZIORO(8); return `${H('Może ma', 'odporny pysk', 3.5)}${K2(['sred', 1.4, 'Dorsz zjada', 'małże i kraby'])}${zr('Eckroth i in. 2014')}`; },
  9: () => { JEZIORO(9); return `${H('Sceptycy:', 'to nie ból', .4)}${tab('Mózg (schemat)', 940, 2.6, T9())}${zr('Key 2016; Rose i in. 2014')}`; },
  10: () => { JEZIORO(10); return `${H('Druga strona:', 'raczej czuje', .1)}${K2(['ok', 1.3, 'Czujniki', 'jak u ssaków'], ['ok', 3.4, 'Zachowanie', 'zmienia się'])}${zr('Sneddon 2019')}`; },
  11: () => { JEZIORO(11); return `${H('Kto', 'ma rację?', .1)}${tab('Roślina też reaguje', 940, 4.6, T11())}${zr('Mason i Lavery 2022')}`; },
  12: () => { JEZIORO(12); return `${H('Zasada', 'ostrożności', 1.3)}${K2(['ok', 3.8, 'Traktuj rybę tak', 'jakby czuła'])}${zr('Mason i Lavery 2022')}`; },
  13: () => { POMOST(13); return `<div class="lista" style="top:984px">${R('zegar', 'Krótki hol', 'i szybkie odhaczanie w wodzie', 1.4)}${R('kropla_wody', 'Mokre dłonie', 'zanim dotkniesz ryby', 2.0)}${R('ok', 'Zezwolenie', 'zawsze sprawdź swoje', 4.7)}</div>${zr('wnioski z odcinka')}`; },
  14: () => { JEZIORO(14); return `${H('Czy księżyc', 'wpływa na brania?', .1)}<div class="opis" style="top:560px;max-width:620px" data-od="5.0">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void wskaz; void zylka; void rdestnice; void trzciny; void goscie; void ryba2; void chmura; void podpis;
uruchom({ sceny: SC, liczba: 14, tytul: 'RYBIA NAUKA <b>#30</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
kadry: [[1, 5], [2, 6], [3, 8], [4, 5.5], [5, 8.5], [6, 6], [7, 5], [8, 7], [9, 6], [10, 7], [11, 7], [12, 6], [13, 7], [14, 6]] });
