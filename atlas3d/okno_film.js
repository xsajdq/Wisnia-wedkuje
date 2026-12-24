// FILM „Rybia Nauka #12 – jak ryba widzi Cię na brzegu?”
// Lektor i źródła: data/nauka/okno.json, scenariusz: nauka/scenariusze/okno.md.
// Światy: pomost pół na pół (sc. 1, 7), pod wodą w dzień (pozostałe). Rysunki w sc. 6–8 są w skali kątowej (px na stopień).
import { THREE, NOINK, NAKLADKA, scene, kam, postaw, wedkarz3d, ryba3d, okon3d, szczupak, sandacz, uruchom, TEREN, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, atak, pomost, wskaz, bezRoslin,
  babelki, mul, promienie, ustawObszar, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, naRybie, podpis, goscie, zr, R } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [8.5, 12.2, 10.6, 8.8, 13.3, 14.2, 6.8, 7.5, 14.2, 12.4, 8.5, 14.6, 7.6];
const DP = [8.5, 12.2, 10.6, 8.8, 13.3, 14.2, 6.8, 7.5, 14.2, 12.4, 8.5, 14.6, 7.6];
const KOTW = null;
const { S0, T } = zegar(D, DP, KOTW);
let KL = null; const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
const ploc = w => ryba3d('ploc', w), SA = w => sandacz(w, { mina: 'spokojny' }), SZ = w => szczupak(w, { mina: 'spokojny' }), OK = w => okon3d(w, { mina: 'spokojny' });
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;
const drobiazgi = (x, z, ziarno, promien = 2.4) => drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien, ziarno });
const prosto = r => { const f = r.userData.ruch; r.userData.ruch = g => { const p = f(g); return { ...p, patrzNa: [p.x + 20, p.z] }; }; return r; };
const DZIEN = { ...LATO, wodaC: '#86d2c4', wodaG: '#43998f', wodaK: .06 };

const KL_ = w => ryba3d('klen', w);
// =====================================================================================================
// POMOST PÓŁ NA PÓŁ: ryba patrzy na wędkarza, wędkarz klęka (sc. 1 i 7)
// =====================================================================================================
const PM = [-20, 11.4], PMY = .65;
function POMOST(n) {
  nowaScena({ ...DZIEN, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, g0 = S0[n - 1];
  KL = [[g0, [px - .7, .07, pz - 6.5], [px + .1, .12, pz]], [g0 + 10, [px - .45, .06, pz - 6.2], [px + .1, .1, pz]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(5); mul(100); drobiazgi(px, pz - 2.8, 21); kamien(px + 1.3, pz - 2.0, .3);
  const st = { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .1, kleczy: 0 }, w = postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + .1, PMY, pz + .45), tk = n === 1 ? T(1, 5.1) : T(7, .4);
  const ust = g => { const k = sm((g - tk) / 1.5); st.kleczy = k; st.kierWedki = [-.1, .5, 1]; st.chwytWedki = [-.035, .59 - .172 * k, .14]; }; ust.dwa = true; anim.push(ust);
  const G = goscie(n, S0, [px, 0, pz - 4.1]); if (n === 1) G(() => KL_(.17), g0 - 4, S0[n] + 9, { x: 0, y: -.4, z: 0, kier: 1, dryf: .004, stoi: true });
}
// =====================================================================================================
// POD WODĄ
// =====================================================================================================
// stożek widzenia: od oka ryby do krawędzi okna w tafli (kąt graniczny 48,6°, promień = głębokość · tg 48,6°)
const TG = Math.tan(48.6 * Math.PI / 180);
function STOZEK(r, od, sila = .5) { const o = naRybie(r, -.088, .012, 0), gm = new THREE.ConeGeometry(1, 1, 72, 1, true).translate(0, -.5, 0), m = new THREE.Mesh(gm, new THREE.MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, depthTest: false }));
  m.rotation.x = Math.PI; m.layers.set(NAKLADKA); m.renderOrder = 40; scene.add(m); const pr = new THREE.Mesh(new THREE.TorusGeometry(1, .012, 10, 120), new THREE.MeshBasicMaterial({ color: '#ffd400', transparent: true, depthTest: false })); pr.rotation.x = Math.PI / 2; pr.layers.set(NAKLADKA); pr.renderOrder = 41; scene.add(pr);
  anim.push(g => { const k = sm((g - od) / .9), d = Math.max(.05, -.02 - o.position.y), R0 = d * TG; m.visible = pr.visible = k > .01; m.position.copy(o.position); m.scale.set(R0 * k, d * k, R0 * k); m.material.opacity = .3 * sila * k / .5; pr.position.set(o.position.x, -.02, o.position.z); pr.scale.set(R0, R0, 1); pr.material.opacity = sm((g - od - .7) / .4); }); return o; }
function WODA(n) {
  nowaScena({ ...DZIEN, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = n === 5 ? -10 : -23.0, z = n === 5 ? -2 : -1.6, b = TEREN(x, z), K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]], tab = [2, 3, 4, 6, 8, 9, 10].includes(n);
  KL = tab ? [K(S0[n - 1], -.05, b + .85, 2.05, 0, b + .13), K(S0[n], .06, b + .85, 2.05, 0, b + .13)]
    : n === 5 ? [K(S0[4], -.2, -1.0, 6.4, 0, -.95), K(T(5, 5.4), -.1, -1.0, 6.8, 0, -1.0), K(T(5, 7.6), 0, -1.15, 10.5, 0, -1.2), K(S0[5], .3, -1.15, 10.3, 0, -1.2)]
    : [K(S0[n - 1], -.06, b + .85, 2.15, 0, b + .36), K(S0[n], .06, b + .85, 2.05, 0, b + .36)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); if (n !== 11) promienie(5, .25); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const G = goscie(n, S0, [x, b, z]), stoi = (mk, o) => G(mk, S0[n - 1] - 4, S0[n] + 9, { x: 0, y: .47, z: .1, dryf: .004, stoi: true, ...o });
  if (tab && n !== 10) { const f = n === 2 || n === 4 || n === 9 ? stoi(() => KL_(.17), { f: n }) : stoi(() => KL_(.17), { f: n, kier: n === 8 ? -1 : 1 }); if (n === 2) podpis(f, 'na przykład kleń', 0, 95, .4, 3.8, 0, -.05); }
  if (n === 4) { G(() => ploc(.1), T(4, 4.6), T(4, 40), { x: .28, y: .66, z: -.3, kier: -1, f: 2, dryf: .004 }); }
  if (n === 10) stoi(() => ryba3d('karp', .2), { f: 3, y: .46 });
  if (n === 5) { const r = postaw(KL_(.32), x, -1, z); r.userData.ruch = g => ({ x: x + .02 * Math.sin(.5 * g), y: -1 - 1.0 * sm((g - T(5, 5.5)) / 2.2) + .015 * Math.sin(g), z, patrzNa: [x + 20, z] }); STOZEK(r, S0[4] + .3); }
  if (n === 11) CIEN(x, b, z);
  if (n === 12) { G(() => KL_(.15), S0[11] - 4, T(12, 40), { x: .05, y: .5, z: .1, dryf: .004, stoi: true }); }
  if (n === 13) [[-.2, .62, .16], [.12, .7, .15], [-.05, .45, .17], [.27, .52, .14], [-.3, .36, .15]].forEach(([dx, y, w], i) => G(() => ploc(w * .72), S0[12] - 4, T(13, 40), { x: dx, y, z: .08 * i - .15, f: i * 1.7, dryf: .012 + .004 * i, stoi: true }));
}
// sc. 11: cień przesuwa się nad stadkiem, ryby schodzą ku dnu i nieruchomieją
function CIEN(x, b, z) { const t = T(11, 3.9), m = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: '#06202a', transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.layers.set(NOINK); m.renderOrder = 5; scene.add(m);
  const gora = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: '#0b2f3c', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); gora.rotation.x = Math.PI / 2; gora.layers.set(NOINK); gora.renderOrder = 6; scene.add(gora);
  anim.push(g => { const u = g - t, k = sm((u + .6) / .8) * (1 - sm((u - 4.2) / 1)), cx = x - 2.4 + 1.1 * Math.max(0, u + .6); for (const [q, y, s, o] of [[m, b + .06, .95, .55], [gora, -.04, 1.1, .5]]) { q.position.set(cx, y, z - .1); q.scale.set(s, .55 * s, 1); q.material.opacity = o * k; } });
  [[-.24, .74, 0], [.12, .82, -.2], [.3, .62, .05], [-.05, .58, .12], [-.38, .56, -.25]].forEach(([dx, y, dz], i) => { const r = postaw(ploc(.1 + .008 * i), x + dx, b + y, z + dz), t1 = t + .7 + .11 * i; r.userData.ruch = g => { const s = sm((g - t1) / 1.1), zyje = 1 - s; return { x: x + dx + .03 * zyje * Math.sin(.8 * g + i) + .05 * s, y: b + lerp(y, .3 + .05 * (i % 3), s) + .02 * zyje * Math.sin(1.1 * g + 2 * i), z: z + dz, patrzNa: [x + 20, z + dz] }; }; }); }

// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;
const Txt = (x, y, t, k = '#241726', s = 36, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${k}" style="font-size:${s}px">${t}</text>`;
// sc. 2 i 4: widok prosto w górę oczami ryby – jasne okno, na skraju ściśnięte drzewa, poza oknem lustro
const OKNO = (lustro, h) => { const cx = 405, cy = h / 2, R0 = 150, dr = Array.from({ length: 34 }, (_, i) => { const a = i / 34 * 2 * Math.PI, hh = 15 + 9 * ((i * 7) % 5) / 4; return `<path transform="translate(${cx} ${cy}) rotate(${a * 57.296})" d="M${R0} -15 L${R0 - hh} 0 L${R0} 15Z" fill="${i % 3 ? '#2f7a3a' : '#3f9a48'}" stroke="#16341c" stroke-width="2.5"/>`; }).join('');
  const RY = (x, y, k, kol) => `<g transform="translate(${x} ${y}) scale(${k} ${-Math.abs(k)})"><path d="M-46 0 Q0 -26 40 0 L64 -16 L58 0 L64 16 L40 0 Q0 24 -46 0Z" fill="${kol}" stroke="#241726" stroke-width="4"/><circle cx="-28" cy="-3" r="4" fill="#fff" stroke="#241726" stroke-width="3"/></g>`;
  return RAMKA(`<rect width="810" height="${h}" fill="#1d5a5c"/>${lustro ? `<g data-od="2.2"><rect width="810" height="${h}" fill="#5d7a55"/><ellipse cx="110" cy="80" rx="60" ry="22" fill="#8f8a78" stroke="#4a4a3c" stroke-width="4"/><ellipse cx="700" cy="${h - 60}" rx="70" ry="24" fill="#8f8a78" stroke="#4a4a3c" stroke-width="4"/><path d="M60 ${h} Q90 ${h - 90} 60 ${h - 150} M90 ${h} Q130 ${h - 70} 120 ${h - 120} M740 0 Q710 70 745 130" stroke="#2f8a3c" stroke-width="12" fill="none"/>${RY(150, 215, 1.2, '#c9d6d8')}${RY(665, 130, -1.2, '#c9d6d8')}</g>` : ''}
  <defs><radialGradient id="gO"><stop offset="0" stop-color="#e9fbff"/><stop offset=".8" stop-color="#7fd0f2"/><stop offset="1" stop-color="#4f9fc4"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="${R0}" fill="url(#gO)"/>${dr}<path d="M350 ${cy - 34} q12 -26 36 -14 q20 -20 38 2 q26 0 18 20 h-86 q-18 -2 -6 -8z" fill="#fff"/><circle cx="452" cy="${cy + 40}" r="20" fill="#ffd84a" stroke="#e8a013" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="${R0}" fill="none" stroke="#ffd400" stroke-width="7"/>
  ${lustro ? `<g data-od="2.2">${Txt(28, 52, 'lustro', '#fff', 46)}</g>` : `<g data-od="5.9"><path d="M255 ${cy} H555" stroke="#241726" stroke-width="5"/><path d="M270 ${cy - 13} L255 ${cy} L270 ${cy + 13} M540 ${cy - 13} L555 ${cy} L540 ${cy + 13}" stroke="#241726" stroke-width="5" fill="none"/>${Txt(405, cy + 92, '97°', '#241726', 60, 'middle')}</g>`}`, h); };
// sc. 3: załamanie światła (kąty policzone z prawa Snella: 45° → 32°, horyzont → 48,6°)
const T3 = () => RAMKA(`<rect width="810" height="400" fill="#bfe6f5"/><rect y="150" width="810" height="250" fill="#4fa59c"/><path d="M0 150 H810" stroke="#fff" stroke-width="7"/><path d="M405 360 L178 150 H632Z" fill="#fff3b0" opacity=".4"/>
  <g data-od="3.9"><path d="M405 10 V340" stroke="#ff9d00" stroke-width="9"/>${Txt(424, 52, 'z góry: prosto', '#8a4a00', 42)}</g><g data-od="6.1"><path d="M20 141 L182 148 L397 343" stroke="#e0402a" stroke-width="9" fill="none"/><path d="M790 141 L628 148 L413 343" stroke="#e0402a" stroke-width="9" fill="none"/>${Txt(24, 118, 'znad horyzontu', '#a82a18', 42)}</g><g data-od="8.3">${Txt(182, 200, 'skraj', '#fff', 42, 'end')}${Txt(628, 200, 'skraj', '#fff', 42)}</g>
  <g transform="translate(405 362)"><path d="M-74 0 Q-10 -34 46 0 L78 -20 L70 0 L78 20 L46 0 Q-10 30 -74 0Z" fill="#c9d6d8" stroke="#241726" stroke-width="5"/><path d="M-6 -16 L16 -32 L22 -8" fill="#d2693c" stroke="#241726" stroke-width="4"/><circle cx="-46" cy="-4" r="7" fill="#ffd84a" stroke="#241726" stroke-width="4"/></g>`, 400);
// wędkarz „oczami ryby”: postać w ramce w × h (rozciągana do policzonej szerokości i wysokości kątowej)
const LUD = (x, y, w, h, kl = 0) => `<g transform="translate(${x} ${y}) scale(${w / 100} ${h / (kl ? 128 : 180)})" stroke="#241726" stroke-width="4" vector-effect="non-scaling-stroke">${kl ? `<path d="M-26 0 H34 V-22 H-2 V-50 H-26Z" fill="#5a6b2c"/><g transform="translate(0 52)">` : `<path d="M-22 0 H-4 V-60 H4 V0 H22 L20 -84 H-20Z" fill="#5a6b2c"/><g>`}<path d="M-24 -82 L-28 -132 Q0 -148 28 -132 L24 -82Z" fill="#b9a36b"/><path d="M-28 -130 L-46 -96 L-14 -88 M28 -130 L46 -100 L10 -90" fill="none" stroke="#b3261e" stroke-width="13"/><circle cy="-152" r="17" fill="#f0c49a"/><path d="M-19 -156 Q0 -186 19 -156 H30 V-152 H-19Z" fill="#2f7a3a"/></g></g>`;
const LUNA = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff3c4" stroke="#241726" stroke-width="4"/><circle cx="${x - r * .3}" cy="${y - r * .2}" r="${r * .2}" fill="#dccb8c"/><circle cx="${x + r * .3}" cy="${y + r * .3}" r="${r * .15}" fill="#dccb8c"/>`;
const TLO = (h, pod) => `<rect width="810" height="${h}" fill="#a9dcf2"/><rect y="${h - pod}" width="810" height="${pod}" fill="#2b6f6c"/><path d="M0 ${h - pod} H810" stroke="#ffd400" stroke-width="8"/>`;
const MIARA = (x, y, h, t) => `<path d="M${x} ${y} V${y - h} M${x - 12} ${y} H${x + 12} M${x - 12} ${y - h} H${x + 12}" stroke="#a82a18" stroke-width="6" fill="none"/>${Txt(x + 20, y - h / 2 + 15, t, '#a82a18', 44)}`;
// 100 px = 1°: stojący 2,1° × 1,27°, klęczący 2,1° × 0,58°, Księżyc 0,52°
const T6 = () => RAMKA(`${TLO(300, 70)}<g data-od="5.1">${LUD(180, 226, 210, 127)}</g><g data-od="9.1">${MIARA(312, 226, 127, '1,3°')}</g><g data-od="11.4">${LUNA(530, 200, 26)}${LUNA(530, 148, 26)}<g clip-path="inset(0)"><path d="M504 122 A26 26 0 0 1 556 122Z" fill="#fff3c4" stroke="#241726" stroke-width="4"/></g>${Txt(574, 178, '2,5 Księżyca', '#241726', 40)}</g>${Txt(28, 284, 'skraj okna', '#ffd400', 40)}`, 300);
const T7 = () => RAMKA(`${TLO(230, 60)}<g data-od=".7">${LUD(180, 166, 210, 58, 1)}</g><g data-od="1.8">${MIARA(312, 166, 58, '0,6°')}</g><g data-od="4.4">${LUNA(520, 140, 26)}${Txt(562, 156, 'Księżyc 0,5°', '#241726', 40)}</g>${Txt(28, 216, 'tak widzi Cię ryba', '#ffd400', 40)}`, 230);
// 45 px = 1°: 5 m → 4,1° × 5,3°, 10 m → 2,1° × 1,27°
const T8 = () => RAMKA(`${TLO(350, 74)}<g data-od=".8">${LUD(210, 272, 185, 239)}${Txt(210, 334, 'z 5 metrów', '#fff', 38, 'middle')}</g><g data-od="2.0">${LUD(590, 272, 95, 57)}${Txt(590, 334, 'z 10 metrów', '#fff', 38, 'middle')}</g><g data-od="3.2">${Txt(400, 120, '4 razy', '#a82a18', 56, 'middle')}${Txt(400, 166, 'wyższy', '#a82a18', 40, 'middle')}</g>`, 350);
// sc. 9: ile światła z czapki i z kolan wchodzi do wody; przy „falach” obraz rozpada się na paski
const T9 = () => RAMKA(`${TLO(350, 60)}<defs><linearGradient id="g9" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10303a" stop-opacity=".25"/><stop offset="1" stop-color="#10303a" stop-opacity=".95"/></linearGradient>${Array.from({ length: 9 }, (_, i) => `<clipPath id="p9${i}"><rect x="60" y="${30 + 29 * i}" width="300" height="29.5"/></clipPath>`).join('')}<clipPath id="c9"><rect x="100" y="30" width="220" height="258"/></clipPath></defs>
  ${Array.from({ length: 9 }, (_, i) => `<g id="s9${i}"><g clip-path="url(#p9${i})">${LUD(210, 288, 210, 250)}<rect x="98" y="36" width="224" height="252" fill="url(#g9)" opacity=".0"/></g></g>`).join('')}
  <g data-od="5.9"><path d="M262 62 H420" stroke="#ff9d00" stroke-width="20"/><path d="M414 38 L452 62 L414 86Z" fill="#ff9d00"/>${Txt(476, 84, '70%', '#8a4a00', 62)}${Txt(610, 80, 'czapka', '#241726', 38)}</g><g data-od="8.8"><path d="M262 226 H420" stroke="#ff9d00" stroke-width="8"/><path d="M414 210 L446 226 L414 242Z" fill="#ff9d00"/>${Txt(476, 248, '30%', '#8a4a00', 62)}${Txt(610, 244, 'kolana', '#241726', 38)}</g>`, 350);
const animT9 = () => anim.push(g => { const k = sm((g - T(9, 10.7)) / 1.2); for (let i = 0; i < 9; i++) document.getElementById('s9' + i)?.setAttribute('transform', `translate(${(k * 46 * Math.sin(2.1 * g + i * 1.9)).toFixed(1)} ${(k * 9 * Math.sin(1.7 * g + i * 2.7)).toFixed(1)})`); });
// sc. 10: strzelczyk strąca owada, potem dwa portrety na ekranie
const TWARZ = (x, y, wl, br) => `<g transform="translate(${x} ${y})" stroke="#241726" stroke-width="4"><path d="M-34 -10 Q-34 -52 0 -52 Q34 -52 34 -10 Q34 44 0 46 Q-34 44 -34 -10Z" fill="#f0c49a"/><path d="M-36 -12 Q-42 -62 0 -62 Q42 -62 36 -12 Q24 -38 0 -36 Q-24 -38 -36 -12Z" fill="${wl}"/><circle cx="-13" cy="-6" r="4" fill="#241726"/><circle cx="13" cy="-6" r="4" fill="#241726"/>${br ? '<path d="M-26 12 Q0 0 26 12 Q22 46 0 46 Q-22 46 -26 12Z" fill="#6b4a2a"/>' : ''}<path d="M-11 22 Q0 30 11 22" fill="none"/></g>`;
const T10 = () => RAMKA(`<rect width="810" height="370" fill="#bfe6f5"/><rect y="180" width="810" height="190" fill="#4fa59c"/><path d="M0 180 H810" stroke="#fff" stroke-width="7"/><g data-od="2.9"><g transform="translate(180 262) rotate(-32)"><path d="M-88 0 Q-40 -20 -10 -50 Q46 -56 76 -14 L112 -34 L104 0 L112 36 L76 14 Q40 62 -14 46 Q-50 26 -88 0Z" transform="scale(-1 1)" fill="#e4e6d8" stroke="#241726" stroke-width="6"/><path d="M-52 -34 q10 24 -2 36 M-18 -48 q14 26 0 42 M16 -48 q14 26 -2 40" stroke="#241726" stroke-width="15" fill="none"/><circle cx="56" cy="-8" r="10" fill="#ffd84a" stroke="#241726" stroke-width="5"/></g></g>
  <g data-od="4.6"><path id="st10" d="M262 206 Q316 100 372 66" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="20 9"/><g id="ow10"><ellipse cx="384" cy="54" rx="19" ry="13" fill="#3a3440"/><path d="M376 44 Q364 18 390 40 M390 44 Q414 20 400 48" fill="#fff" stroke="#241726" stroke-width="3"/></g><path d="M330 30 Q420 60 470 20" stroke="#2f7a3a" stroke-width="9" fill="none"/></g>
  <g data-od="8.0"><rect x="504" y="14" width="282" height="150" rx="14" fill="#241726"/><rect x="516" y="26" width="258" height="126" fill="#fff"/>${TWARZ(584, 94, '#6b4a2a', 1)}${TWARZ(706, 94, '#d9a441', 0)}</g>`, 370);

const UJECIE = n => n === 1 || n === 7 ? POMOST(n) : WODA(n), SKALA = 'moje obliczenia z prawa Snella: ryba 1 m pod wodą';
const H = (a, b, od = .1, s = 'top:250px') => `<h1 style="${s}" data-od="${od}">${a}<br><span>${b}</span></h1>`;
const SC = {
  1: () => { UJECIE(1); return `${H('Nie stój', 'jak słup', .05, 'top:1030px')}${zr(SKALA + ', gładka tafla')}`; },
  2: () => { UJECIE(2); return `${H('Okrągłe okno', 'w tafli')}${tab('Widok prosto w górę', 850, 3.9, OKNO(0, 340))}${zr("Snell's window (Wikipedia)")}`; },
  3: () => { UJECIE(3); return `${H('Światło', 'skręca')}${tab('Droga światła do ryby', 850, 1.3, T3())}${zr("Total internal reflection, Snell's window (Wikipedia)")}`; },
  4: () => { UJECIE(4); return `${H('A obok okna', 'lustro')}${tab('Widok prosto w górę', 850, .2, OKNO(1, 340))}${zr("Snell's window, Total internal reflection (Wikipedia)")}`; },
  5: () => { UJECIE(5); return `${H('Okno płynie', 'z rybą')}<div class="kafle2" style="top:1180px"><div class="ok" data-od="2"><span>1 m pod wodą</span><b>okno 2,3 m</b></div><div class="ok" data-od="5.7"><span>2 m pod wodą</span><b>okno 4,5 m</b></div></div>${zr('średnica = 2 × głębokość × tg 48,6° (moje obliczenia)')}`; },
  6: () => { UJECIE(6); return `${H('Ty', 'na skraju okna')}${tab('Z 10 metrów · rysunek w skali', 850, 2.3, T6())}${zr(SKALA + ', wędkarz sięga 1,8 m nad taflę')}`; },
  7: () => { UJECIE(7); return `${tab('Klęczysz · 10 metrów od ryby', 1010, .5, T7())}${zr(SKALA + ', wędkarz sięga 1,2 m nad taflę')}`; },
  8: () => { UJECIE(8); return `${H('Dwa razy bliżej', 'cztery razy wyższy')}${tab('Rysunek w skali', 850, .5, T8())}${zr(SKALA + ', wędkarz sięga 1,8 m nad taflę')}`; },
  9: () => { UJECIE(9); animT9(); return `${H('Nisko', 'znaczy ciemniej')}${tab('Ile światła wchodzi do wody?', 850, 1.6, T9())}${zr("wzory Fresnela, 10 m od ryby (moje obliczenia); fale: Snell's window (Wikipedia)")}`; },
  10: () => { UJECIE(10); return `${H('Ryba, która', 'zna twarze')}${tab('Strzelczyk', 850, 2.7, T10())}<div class="chip" style="top:1300px;left:0;right:0;width:max-content;margin:0 auto;font-size:32px" data-od="9.7">nasze ryby: badania nie znalazłem</div>${zr('Newport i in. 2016, Scientific Reports 6: 27523')}`; },
  11: () => { UJECIE(11); return `${H('Cień', 'nad głową')}<div class="kafle2" style="top:1210px"><div class="sred" data-od="5.6"><span>Młode labraksy</span><b>bliżej dna</b></div><div class="sred" data-od="6.8"><span>A potem</span><b>bez ruchu</b></div></div>${zr('Malavasi i in. 2008, Aquaculture Research (na filmie: płocie)')}`; },
  12: () => { UJECIE(12); return `${H('Co z tego', 'dla nas?')}<div class="lista" style="top:960px">${R('stopa', 'Nisko i powoli', 'uklęknij albo usiądź', 2)}${R('miejsce', 'Krok dalej od brzegu', 'jesteś mniejszy i ciemniejszy', 3.5)}${R('slonce', 'Pilnuj cienia', 'niech nie pada na wodę', 5.4)}${R('wiatr', 'Lekka fala pomaga', 'rozbija Twój obraz', 8.4)}</div>${zr('mój wniosek z obliczeń; brań nikt tu nie liczył')}`; },
  13: () => { UJECIE(13); return `${H('Zapach, który', 'ostrzega', .1)}<div class="opis" style="top:1150px;max-width:620px" data-od="4.6">Następny odcinek · obserwuj <span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void wskaz; void bezRoslin; void podpis;
uruchom({ sceny: SC, liczba: 13, tytul: 'RYBIA NAUKA <b>#12</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: () => false, dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
  kadry: [[1, 1], [1, 7], [2, 8], [3, 9], [4, 6], [5, 4], [5, 10], [6, 13], [7, 5], [8, 5], [9, 9], [9, 13], [10, 10], [11, 7], [12, 10], [13, 5]] });
