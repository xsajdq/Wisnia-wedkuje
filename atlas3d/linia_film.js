// FILM „Rybia Nauka #09 – jak ryba trafia w przynętę po ciemku?” (linia boczna)
// Lektor i źródła: data/nauka/linia.json, scenariusz: nauka/scenariusze/linia.md.
// Światy: letnia noc (sc. 1–3, 7, 10: sum), letni dzień (sc. 4–6, 8, 9, 12), mętna woda przy pomoście (sc. 11).
import { THREE, NOINK, scene, kam, postaw, wedkarz3d, sum3d, klen3d, ryba3d, lin3d, brzana3d, szczupak, uruchom, TEREN, anim, sm, lerp, ujecie, nowaScena, swiatJezioro, LATO, NOC, ksiezyc, zylka, pomost,
  babelki, mul, promienie, ustawObszar, kamien, drobiazgiDna } from './silnik.js';
import { zegar, herm, chmura, naRybie, podpis, goscie, smuga, V3, zr, R, ryba2 } from './pomoc_film.js';

// ---------- czasy scen (s): przed lektorem szacowane z tekstu (narzedzia/odcinek_nauka.py) ----------
const D = [7.3, 9.4, 12.4, 12.2, 10.9, 12.4, 12.1, 11.2, 9.7, 11.2, 15.4, 8.8];
const DP = [7.3, 9.4, 12.4, 12.2, 10.9, 12.4, 12.1, 11.2, 9.7, 11.2, 15.4, 8.8];
const KOTW = null;
const { S0, T } = zegar(D, DP, KOTW);
let KL = null; const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const kamera = n => { const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM }); };
const plotka3d = (w, o) => ryba3d('ploc', w, o);
window.RYBY_SWIAT = true; window.LISCIE_KSZTALT = true;
const drobiazgi = (x, z, ziarno, promien = 2.4) => drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, x, z - .3, { promien, ziarno });
// ryba płynąca po zadanym torze tor(g) → [x, y, z] głową naprzód
const naTorze = (r, tor, g0) => { r.position.set(...tor(g0)); r.userData.ruch = g => { const p = tor(g), a = tor(g - .1), c = tor(g + .1); return { x: p[0], y: p[1], z: p[2], patrzNa: [p[0] + 60 * (c[0] - a[0]), p[2] + 60 * (c[2] - a[2])] }; }; return r; };

// =====================================================================================================
// LETNIA NOC: płycizna, sum idzie po smudze zawirowań za płotką
// =====================================================================================================
const NOCNA = { ...LATO, ...NOC, niebo: ['#0f1840', '#26376e', '#56679e'], trawa: '#3f5c3c', wodaC: '#3f76a0', wodaG: '#183f60', wodaK: .08, hemiG: '#a9bdf0', hemiD: '#4a5674', hemiI: 1.0, slonceI: .9, przyciemnij: { jasnosc: 1.3, kolor: '#b9c6f0' } };
const Q = () => { const x = -20.2, z = -2.2; return [x, TEREN(x, z), z]; };
const TOR = ([x, b, z]) => g => { const u = .6 * (g - S0[0]) + 2.4; return [x + .36 * Math.sin(u) + .05 * Math.sin(.37 * u), b + .52 - .13 * Math.cos(u) + .04 * Math.sin(1.7 * u + 1), z - .02 + .4 * Math.cos(u) + .04 * Math.sin(.53 * u)]; };
function NOCNY(n) {
  nowaScena({ ...NOCNA, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); const [x, b, z] = Q(), W = b + .85, K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]];
  KL = n <= 3 ? [K(T(1, 0), -.15, -.22, 2.7, 0, b + .62), K(T(1, 1.5), -.05, b + 1.0, 2.35, 0, b + .5), K(T(1, 7.3), .06, b + .85, 2.0, 0, b + .46), K(T(2, 9.4), -.06, b + .8, 1.95, 0, b + .38), K(T(3, 6), .05, b + 1.0, 2.1, 0, b + .36), K(T(3, 12.4), -.05, b + .85, 1.9, 0, b + .34)]
    : n === 7 ? [K(T(7, 0), -.05, W, 2.1, 0, b + .14), K(T(7, 12.1), .08, W, 2.05, 0, b + .14)] : [K(T(10, 0), -.05, b + .9, 2.5, 0, b + .28), K(T(10, 11.2), .08, b + .85, 2.4, 0, b + .28)];
  if (n === 1) ksiezyc(-40, 30, -120, 4.5);
  kamera(n); ustawObszar(x, z); babelki(6); mul(120); drobiazgi(x, z, 17); kamien(x + 1.5, z - 1.3, .4); kamien(x - 1.6, z - 1.2, .3);
  if (n <= 3) { const P = TOR([x, b, z]), g0 = S0[n - 1];
    // opóźnienie suma względem płotki: najpierw daleko z tyłu na smudze, w sc. 3 dogania ją przy „aż do ogona ofiary”
    const lag = g => 2.9 - .45 * sm((g - T(2, 3)) / 6) - 1.05 * sm((g - T(3, 5)) / 5.5);
    naTorze(postaw(plotka3d(.075), 0, 0, 0), P, g0); const s = naTorze(postaw(sum3d(.145), 0, 0, 0), g => P(g - lag(g)), g0); smuga(P, -99, 1e9, { zycie: 10 });
    if (n === 2) podpis(s, 'sum', 40, -170, .4, 2.6); if (n === 3) void s; }
  if (n === 7) { const G = goscie(n, S0, [x, b, z]); G(() => sum3d(.19), T(7, .4), T(7, 40), { x: -.02, y: .5, z: .1, dryf: .01 }); }
  if (n === 10) { const G = goscie(n, S0, [x, b, z]), s = G(() => sum3d(.15), S0[9] - 4, T(10, 40), { x: 0, y: .62, z: .1, dryf: .004, stoi: true }); radar(s, T(10, 1.2)); }
}
// „radar”: słabnące kręgi drgań dobiegające do ryby z kilku długości ciała
function radar(r, od) { const C = naRybie(r, -.45, 0, 0), n = 56; chmura(n * 3, (g, i) => { const k = Math.floor(i / n), a = (i % n) / n * 6.2832, per = 2.4, t = ((g - od) / per + k / 3), u = t - Math.floor(t), on = sm((g - od) / .6); if (on <= 0) return null; const Rr = .5 - .4 * u, p = C.position; return [p.x + Rr * 1.0 * Math.cos(a), p.y + Rr * .5 * Math.sin(a), p.z + .16, on * (.4 + 1.0 * u) * Math.min(1, u * 6, (1 - u) * 5)]; }, { kolor: '#a6ecff', r: .008, op: .95 }); }
// świecące punkty wzdłuż linii bocznej
function linia(r, od, doT, { u0 = -.23, u1 = -.95, y0 = .035, dy = -.03, z = .085, N = 22 } = {}) { const P = Array.from({ length: N }, (_, i) => { const t = i / (N - 1); return naRybie(r, u0 + (u1 - u0) * t, y0 + dy * Math.sin(Math.PI * Math.min(1, t * 1.15)), z * (1 - .82 * t)); }); const m = chmura(N, (g, i) => { const on = sm((g - od - .035 * i) / .3) * (1 - sm((g - doT) / .6)); if (on <= 0) return null; const p = P[i].position; return [p.x, p.y, p.z + .015, on * (.75 + .45 * Math.max(0, Math.sin(4 * g - .6 * i)))]; }, { kolor: '#7df0ff', r: .0075, op: 1 }); m.material.depthTest = false; m.renderOrder = 9; }

// =====================================================================================================
// LETNI DZIEŃ
// =====================================================================================================
function DZIENNY(n) {
  nowaScena({ ...LATO, wodaC: '#7fd0c8', wodaG: '#3f9a96', wodaK: .06, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]);
  const x = -23.0, z = -1.6, b = TEREN(x, z), W = b + .85, K = (t, dx, y, dz, cx, cy) => [t, [x + dx, y, z + dz], [x + cx, cy, z]];
  KL = n <= 6 ? [K(T(4, 0), -.05, b + .75, 1.75, 0, b + .42), K(T(4, 6), .03, b + .72, 1.6, 0, b + .4), K(T(4, 7.4), 0, W, 2.05, 0, b + .13), K(T(6, 12.4), .08, W, 2.05, 0, b + .13)]
    : n <= 9 ? [K(T(8, 0), -.08, b + .85, 2.15, 0, b + .36), K(T(8, 11.2), .06, b + .85, 2.1, 0, b + .34), K(T(9, 1.5), 0, b + .9, 2.3, 0, b + .44), K(T(9, 9.7), .1, b + .9, 2.2, 0, b + .44)] : [K(T(12, 0), -.1, b + .85, 2.0, 0, b + .42), K(T(12, 8.8), .08, b + .78, 1.8, 0, b + .43)];
  kamera(n); ustawObszar(x, z); babelki(5); mul(100); promienie(5, .25); drobiazgi(x, z, 12); kamien(x + 1.4, z - 1.2, .42); kamien(x - 1.5, z - 1.0, .34);
  const G = goscie(n, S0, [x, b, z]);
  if (n === 4 || n === 5) { const k = G(() => klen3d(.26), S0[3] - 4, T(6, .4), { x: -.03, y: .47, z: .1, dryf: .004, stoi: true }); linia(k, T(4, 2.0), T(5, .8)); if (n === 4) podpis(k, 'linia boczna', 60, 190, 2.0, 6.8, -.55, .01); }
  if (n === 6) { const F = [[plotka3d, .12, -.27, .55, 6.4, 'płoć', 1], [lin3d, .1, .27, .51, 6.9, 'lin', -1], [klen3d, .12, -.27, .36, 7.3, 'kleń', 1], [brzana3d, .12, .27, .34, 7.9, 'brzana', -1]];
    F.forEach(([f, w, fx, fy, t, nz, k], i) => { const r = G(() => f(w), T(6, .5 + .45 * i), T(6, 40), { x: fx, y: fy, z: .05 * i, kier: k, f: i * 1.7, dryf: .006, dal: 1.5 }); podpis(r, nz, nz === 'płoć' ? 170 : k > 0 ? -90 : 60, nz === 'płoć' ? -40 : nz === 'lin' ? -84 : -62, t + .3, 12.2, -.45, .12); }); }
  if (n === 8) SZCZUPAK(x, b, z);
  if (n === 9) LAWICA(x, b, z);
  if (n === 12) { const s = G(() => szczupak(.16, { mina: 'spokojny' }), S0[11] - 4, T(12, 40), { x: -.14, y: .47, z: .1, dryf: .008, stoi: true }); void s; G(() => plotka3d(.1), T(12, .6), T(12, 40), { x: .3, y: .65, z: 0, dryf: .004, kier: -1 }); }
}
// sc. 8: rybka podpływa blisko, szczupak rusza krótkim zrywem, rybka ucieka
function SZCZUPAK(x, b, z) { const tz = T(8, 5.9), g0 = S0[7], s = postaw(szczupak(.17, { mina: 'spokojny' }), x - .34, b + .5, z + .1), pl = postaw(plotka3d(.1), x + 1.6, b + .55, z + .1);
  const zryw = g => { const u = Math.max(0, g - tz); return .3 * sm(u / .22) + .05 * (1 - Math.exp(-u)); };
  s.userData.ruch = g => { const xx = x - .34 + .006 * (g - g0) + zryw(g); return { x: xx, y: b + .5 + .01 * Math.sin(1.1 * g), z: z + .1, patrzNa: [xx + 20, z + .1] }; };
  const tor = g => { const w = sm((g - T(8, 3.0)) / 2.9), u = Math.max(0, g - tz + .04); return [x + 1.5 - 1.28 * w + .5 * u * u / (u + .25), b + .52 + .015 * Math.sin(1.7 * g) + .22 * u * u / (u + .5), z + .1 - .5 * u * u / (u + .3)]; };
  // zwrot rybki: płynie w lewo do szczupaka, potem łukiem odwraca się i ucieka w prawo w głąb
  pl.position.set(...tor(g0)); pl.userData.ruch = g => { const p = tor(g), k = sm((g - tz + .45) / 1.25), a = Math.PI + (Math.PI - .35) * k; return { x: p[0], y: p[1], z: p[2], patrzNa: [p[0] + 20 * Math.cos(a), p[2] + 20 * Math.sin(a)] }; }; }
// sc. 9: ławica płoci; jedna z zasłoniętymi oczami trzyma się w środku
function LAWICA(x, b, z) { let pierw = null;
  for (let i = 0; i < 15; i++) { const f = i * 2.4, cx = i ? .46 * Math.cos(f) * (.45 + .55 * ((i * 7) % 15) / 15) : 0, cy = i ? .17 * Math.sin(1.7 * f) : 0, cz = i ? -.32 + .42 * Math.sin(f) : .22;
    const tor = g => { const u = g - S0[8]; return [x + cx - .1 + .022 * u + .035 * Math.sin(.8 * u + f), b + .56 + cy + .015 * Math.sin(1.1 * u + 2 * f), z + cz + .03 * Math.sin(.6 * u + f)]; }, r = postaw(plotka3d(i ? .085 + .008 * (i % 3) : .11), ...tor(S0[8]));
    r.userData.bezKolizji = true; r.userData.ruch = g => { const p = tor(g); return { x: p[0], y: p[1], z: p[2], patrzNa: [p[0] + 20, p[2] + 1.6 * Math.sin(.6 * (g - S0[8]) + f)] }; }; if (!i) pierw = r; }
  const A = pierw.userData.ryba.anat, m = new THREE.Mesh(new THREE.SphereGeometry(.037 * A.Lb, 18, 12), new THREE.MeshBasicMaterial({ map: jednolita('#1b1420') }));
  for (const s of [1, -1]) { const q = m.clone(); q.scale.set(1.25, 1.1, .5); q.position.set(A.pysk[0] - .088 * A.Lb, A.pysk[1] + .028 * A.Lb, s * .042 * A.Lb); q.layers.set(2); pierw.userData.wnetrze.add(q); q.layers.mask = pierw.userData.wnetrze.children[0].children[0]?.layers.mask ?? q.layers.mask; }
  podpis(pierw, 'zasłonięte oczy', 40, 170, 3.8, 6.8, -.088, .03); linia(pierw, T(9, 5.6), T(9, 7.4), { N: 14, z: .075, dy: -.02, y0: .03 }); }
const jednolita = k => { const c = new THREE.Color(k).getHex(THREE.SRGBColorSpace), q = new THREE.DataTexture(new Uint8Array([c >> 16, (c >> 8) & 255, c & 255, 255]), 1, 1); q.colorSpace = THREE.SRGBColorSpace; q.needsUpdate = true; return q; };

// =====================================================================================================
// MĘTNA WODA PRZY POMOŚCIE (sc. 11): obrotówka ciągnie za sobą smugę, sum idzie po niej
// =====================================================================================================
const PM = [-20, 11.4], PMY = .65;
function POMOST(n) {
  nowaScena({ ...LATO, wodaC: '#9db58a', wodaG: '#5f7a52', wodaK: .11, tafla: '#7f9a78', seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); ujecie(S0[n - 1]); pomost(PM[0], 21.5, PM[1]); const [px, pz] = PM, b = TEREN(px, pz - 2.6);
  KL = [[T(11, 0), [px - .7, .5, pz - 5.6], [px + .05, .62, pz - .3]], [T(11, 4.4), [px - .62, .42, pz - 5.4], [px + .02, .5, pz - .5]], [T(11, 6.4), [px - .3, b + .85, pz - 5.2], [px, b + .28, pz - 2.9]], [T(11, 15.4), [px - .15, b + .85, pz - 5.1], [px, b + .26, pz - 2.9]]];
  kamera(n); ustawObszar(px, pz - 2.7); babelki(8); mul(160); drobiazgi(px, pz - 2.8, 21);
  const st = { mina: 'zadowolony', korba: true, wzdluzP: true, glowaX: .1 };
  const w = postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + .2, PMY, pz + .45);
  const L = g => { const u = g - T(11, 6); return [px - .5 + .1 * u + .03 * Math.sin(.9 * u), b + .66 + .03 * Math.sin(1.3 * u), pz - 3.15 + .05 * u]; };
  zylka(w, L, false, { typ: 'obrotowka', dl: .19, swiat3d: true, predkosc: 1 }); smuga(L, -99, 1e9, { zycie: 7, tempo: 18, kolor: '#e9fbd8', r: .009 });
  const s = naTorze(postaw(sum3d(.15), 0, 0, 0), g => { const lg = 6.2 - 2.0 * sm((g - T(11, 7)) / 7), p = L(g - lg); return [p[0], p[1] - .02, p[2]]; }, S0[10]); void s;
}

// ---------- tablice ----------
const RAMKA = (pan, h = 420) => `<svg viewBox="0 0 810 ${h}" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">${pan}</svg>`;
const SU = { kol: '#7d8060', pl: '#565a3e', oko: [90, -4.2] };
const sum2 = (x, y, s, o = {}) => ryba2('sum', x, y, s, { ...SU, ...o, wn: `<path d="M95 1 Q104 -8 113 -5 M94 4 Q101 10 106 9" fill="none" stroke="#241726" stroke-width="1.6"/>${o.wn || ''}` });
// sc. 4: łuski z rurką, przekrój: kanalik z otworkami na zewnątrz
const T4 = () => RAMKA(`<rect width="810" height="360" fill="#e7eef0"/>${[0, 1, 2, 3, 4].map(i => { const x = 40 + 150 * i; return `<path d="M${x + 170} 38 Q${x + 20} 44 ${x + 10} 116 Q${x + 20} 190 ${x + 170} 196 Z" fill="${i % 2 ? '#d8d2b4' : '#cfc9a8'}" stroke="#241726" stroke-width="5"/>`; }).reverse().join('')}
  <g data-od="8.0">${[0, 1, 2, 3, 4].map(i => { const x = 40 + 150 * i; return `<path d="M${x + 52} 116 H${x + 122}" stroke="#241726" stroke-width="26"/><path d="M${x + 52} 116 H${x + 122}" stroke="#ffd06a" stroke-width="16"/><circle cx="${x + 50}" cy="116" r="9" fill="#241726"/>`; }).join('')}</g><g data-od="8.0" data-do="9.2"><text x="405" y="246" text-anchor="middle" fill="#8a5a00">rurka w każdej łusce</text></g>
  <g data-od="9.4"><path d="M92 116 H790" stroke="#7df0ff" stroke-width="9" opacity=".95"/><path d="M60 262 H750 Q770 262 770 282 V298 Q770 318 750 318 H60 Q40 318 40 298 V282 Q40 262 60 262Z" fill="#bfeaf6" stroke="#241726" stroke-width="6"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${92 + 150 * i} 262 v-26 M${116 + 150 * i} 262 v-26" stroke="#241726" stroke-width="6"/><path d="M${95 + 150 * i} 263 h18" stroke="#bfeaf6" stroke-width="9"/>`).join('')}<text x="405" y="304" text-anchor="middle" fill="#1d4f86" style="font-size:38px">jeden kanalik z otworkami</text></g>`, 340);
// sc. 5: czujnik – kępka komórek z włoskami pod galaretką; woda ją wygina, sygnał biegnie nerwem
const T5 = () => RAMKA(`<rect width="810" height="400" fill="#cdeef7"/><path d="M0 300 H810 V400 H0 Z" fill="#e9c9a8"/><path d="M0 300 H810" stroke="#241726" stroke-width="6"/><g id="fale5"></g><g id="cz5"></g>
  <g data-od="2.4" data-do="8.6"><text x="40" y="376" fill="#8a3a2a" style="font-size:34px">komórki z włoskami</text></g><g data-od="4.0"><text x="556" y="116" fill="#1d6a86">galaretka</text><path d="M548 112 L466 142" stroke="#1d6a86" stroke-width="5"/></g><g data-od="8.8"><text x="770" y="372" text-anchor="end" fill="#8a5a00" style="font-size:40px">sygnał do mózgu</text></g>`, 400);
function animT5() { anim.push(g => { const e = document.getElementById('cz5'); if (!e) return; const on = sm((g - T(5, 5.3)) / .5), wych = on * Math.sin(3.4 * (g - T(5, 5.3))), gal = sm((g - T(5, 4.0)) / .6), kom = sm((g - T(5, 2.2)) / .6); let o = '';
  const X = (x, h) => x + wych * 95 * (h / 220) ** 1.6;
  if (gal > 0) { const g2 = (dx, h) => `${(405 + dx + X(0, h)).toFixed(1)} ${(300 - h * gal).toFixed(1)}`; o += `<path d="M${g2(-62, 0)} C${g2(-60, 80)} ${g2(-50, 170)} ${g2(-30, 205)} Q${g2(0, 236)} ${g2(30, 205)} C${g2(50, 170)} ${g2(60, 80)} ${g2(62, 0)}Z" fill="#9fe3f2" opacity=".85" stroke="#241726" stroke-width="6"/>`; }
  for (let i = 0; i < 5; i++) { const x = 361 + 22 * i; if (kom > 0) { o += `<path d="M${x} 300 Q${(x + X(0, 60) * .5).toFixed(1)} 260 ${(x + X(0, 130)).toFixed(1)} ${300 - 100 * kom}" fill="none" stroke="#241726" stroke-width="5"/><path d="M${x - 10} 300 V${300 + 46 * kom} Q${x} ${300 + 62 * kom} ${x + 10} ${300 + 46 * kom} V300Z" fill="#e0685a" stroke="#241726" stroke-width="4"/>`; } }
  if (kom > 0) o += `<path d="M405 362 Q470 392 810 386" fill="none" stroke="#d9a400" stroke-width="12" opacity="${kom}"/>`;
  if (g > T(5, 8.6)) for (let k = 0; k < 3; k++) { const u = ((g * .9 + k / 3) % 1); o += `<circle cx="${(405 + 405 * u).toFixed(1)}" cy="${(362 + 24 * Math.sin(Math.PI / 2 * Math.min(1, u * 3))).toFixed(1)}" r="10" fill="#fff" stroke="#241726" stroke-width="4"/>`; }
  e.innerHTML = o; let f = ''; if (on > 0) for (let k = 0; k < 4; k++) { const y = 60 + 58 * k, d = 46 * Math.sin(3.4 * (g - T(5, 5.3)) - .3); f += `<path d="M${(70 + d).toFixed(1)} ${y} q30 -16 60 0 t60 0 M${(640 + d).toFixed(1)} ${k ? y + 24 : 260} q30 -16 60 0 t60 0" fill="none" stroke="#2f7fb0" stroke-width="7" opacity="${on * .8}"/>`; } document.getElementById('fale5').innerHTML = f; }); }
// sc. 6: 1 cm skóry certy – ponad 200 czujników
const T6 = () => { let z = 9; const l = () => (z = (z * 48271) % 2147483647) / 2147483647; let o = ''; for (let r = 0; r < 9; r++) for (let k = 0; k < 26; k++) o += `<circle cx="${(62 + 27.4 * k + 9 * (l() - .5)).toFixed(1)}" cy="${(36 + 23 * r + 8 * (l() - .5)).toFixed(1)}" r="6.5" fill="#7df0ff" stroke="#241726" stroke-width="2.5"/>`;
  return RAMKA(`<rect x="36" y="14" width="738" height="222" rx="16" fill="#8d9484" stroke="#241726" stroke-width="6"/><g data-od="9.6">${o}</g><path d="M40 262 H770 M40 250 V274 M770 250 V274" stroke="#241726" stroke-width="6"/><text x="405" y="316" text-anchor="middle" fill="#241726">1 cm długości ciała: ponad 200 czujników</text>`, 336); };
// sc. 7: dwa baseny – sum bez linii bocznej błądzi, sum bez smaku idzie po śladzie
const SL7 = u => [120 + 560 * u, 74 + 34 * Math.sin(8.5 * u + .4)];
const T7 = () => RAMKA(`<rect x="8" y="8" width="794" height="176" rx="16" fill="#17405f"/><rect x="8" y="206" width="794" height="176" rx="16" fill="#17405f"/><g id="b7a"></g><g id="b7b"></g><text data-od="5.3" x="28" y="172" fill="#ff9d8a" style="font-size:32px">bez linii bocznej: gubi ślad</text><text data-od="9.0" x="28" y="370" fill="#9ff0b8" style="font-size:32px">bez smaku na skórze: płynie po śladzie</text>`, 390);
function animT7() { const slad = (g, dy, od) => { let o = ''; const uP = .72 + .16 * Math.sin(.35 * (g - S0[6])); for (let i = 0; i < 46; i++) { const u = i / 46 * uP, p = SL7(u), a = 1 - (uP - u) * .85; o += `<circle cx="${(p[0] + 5 * Math.sin(3 * g + i * 2)).toFixed(1)}" cy="${(p[1] + dy + 6 * Math.cos(2.6 * g + i * 1.7)).toFixed(1)}" r="${(4.2 * a + 1).toFixed(1)}" fill="#a6ecff" opacity="${a.toFixed(2)}"/>`; } const h = SL7(uP); return [o + ryba2('klen', h[0] - 10, h[1] + dy, .62, { kol: '#d6dde0', pl: '#c8693e', oko: [91, -3] }), uP]; };
  anim.push(g => { const A = document.getElementById('b7a'), B = document.getElementById('b7b'); if (!A) return; if (g > T(7, 4.4)) { const [o] = slad(g, 0, 0), q = g - T(7, 4.4), x = 150 + 60 * Math.sin(.8 * q), y = 118 + 12 * Math.sin(1.3 * q); A.innerHTML = o + sum2(x - 50, y, 1.25); }
    if (g > T(7, 8.2)) { const [o, uP] = slad(g, 198, 0), q = g - T(7, 8.2), u = lerp(-.02, uP - .3, sm(q / 3.2)), p = SL7(u), p2 = SL7(u + .02), a = Math.atan2(p2[1] - p[1], p2[0] - p[0]) * 57.3; B.innerHTML = o + `<g transform="rotate(${(a * .6).toFixed(1)} ${p[0].toFixed(1)} ${(p[1] + 198).toFixed(1)})">${sum2(p[0] - 90, p[1] + 198, 1.25)}</g>`; } }); }
const tab = (nag, top, od, tresc) => `<div class="tablica" style="top:${top}px" data-od="${od}"><div class="nag">${nag}</div>${tresc}</div>`;

const UJECIE = n => n === 11 ? POMOST(n) : [1, 2, 3, 7, 10].includes(n) ? NOCNY(n) : DZIENNY(n);
const SC = {
  1: () => { UJECIE(1); return `<h1 style="top:250px" data-od=".05" data-do="7.1">Ślad<br><span>w ciemności</span></h1>
      <div class="kafle2" style="top:1180px"><div class="ok" data-od="2.75"><span>Płynie po śladzie</span><b>sprzed 10 sekund</b><small>w zupełnej ciemności</small></div></div>
      ${zr('Pohlmann i in. 2001, PNAS 98: 7371')}`; },
  2: () => { UJECIE(2); return `<h1 style="top:250px" data-od=".1">Sum<br><span>nocny łowca</span></h1>
      <div class="chip" style="top:1190px;left:0;right:0;width:max-content;margin:0 auto" data-od="2.75">doświadczenie bez światła</div>
      ${zr('Pohlmann i in. 2001, PNAS 98: 7371')}`; },
  3: () => { UJECIE(3); return `<h1 style="top:250px" data-od=".1">Zakręt<br><span>w zakręt</span></h1>
      <div class="chip" style="top:1150px;left:0;right:0;width:max-content;margin:0 auto" data-od="3.4" data-do="9.4">smuga zawirowań za rybką</div><div class="kafle2" style="top:1130px"><div class="ok" data-od="9.9"><span>Po śladzie nawet</span><b>55 długości rybki</b></div></div>
      ${zr('Pohlmann i in. 2001, PNAS 98: 7371; smuga: rysunek')}`; },
  4: () => { UJECIE(4); return `<h1 style="top:250px" data-od=".1" data-do="1.8">Czym on<br><span>to czuje?</span></h1><h1 style="top:250px" data-od="2.0">Linia<br><span>boczna</span></h1><div class="chip" style="top:1240px;left:0;right:0;width:max-content;margin:0 auto" data-od="3.0" data-do="6.8">na przykład kleń</div>${tab('Łuski linii bocznej', 850, 6.9, T4())}
      ${zr('Webb 2023, J. Acoust. Soc. Am. 154; rysunek: schemat')}`; },
  5: () => { UJECIE(5); animT5(); return `<h1 style="top:250px" data-od=".1">Czujnik<br><span>z galaretki</span></h1>${tab('Jeden czujnik w powiększeniu', 850, 1.0, T5())}
      ${zr('Webb 2023, J. Acoust. Soc. Am. · PNAS 2026, doi 10.1073/pnas.2508669123; schemat')}`; },
  6: () => { UJECIE(6); return `<h1 style="top:250px" data-od=".1">Także<br><span>na skórze</span></h1><div class="chip" style="top:900px;left:0;right:0;width:max-content;margin:0 auto" data-od="3.8" data-do="8.4">12 europejskich gatunków</div>${tab('Rekordzistka: certa', 900, 8.7, T6())}
      ${zr('Beckmann i in. 2010, Int. Rev. Hydrobiol. 95: 273 (certa: 233 na cm)')}`; },
  7: () => { UJECIE(7); animT7(); return `<h1 style="top:250px" data-od=".1">Ślad<br><span>czy smak?</span></h1>${tab('Dwa doświadczenia', 850, 3.8, T7())}
      ${zr('Pohlmann i in. 2004, J. Exp. Biol. 207: 2971; rysunek: schemat')}`; },
  8: () => { UJECIE(8); return `<h1 style="top:250px" data-od=".1">A szczupak?<br><span>oczy i bok</span></h1>
      <div class="kafle2" style="top:1120px"><div class="sred" data-od="7.2"><span>Z daleka</span><b>oczy</b><small>podkrada się</small></div><div class="ok" data-od="9.0"><span>Z bliska</span><b>linia boczna</b><small>pomaga trafić</small></div></div><div class="chip" style="top:1130px;left:0;right:0;width:max-content;margin:0 auto;font-size:36px" data-od="1.2" data-do="6.8">badanie: szczupak amerykański</div>
      ${zr('New i in. 2001, J. Exp. Biol. 204: 1207 (Esox masquinongy)')}`; },
  9: () => { UJECIE(9); return `<h1 style="top:250px" data-od=".1">Trzyma<br><span>ławicę razem</span></h1><div class="chip" style="top:1180px;left:0;right:0;width:max-content;margin:0 auto;font-size:36px" data-od="6.9">bez linii bocznej: gubi stado</div>
      ${zr('Pitcher i in. 1976, Science 194: 963 (czarniaki, zasłonięte oczy)')}`; },
  10: () => { UJECIE(10); return `<h1 style="top:250px" data-od=".1">Krótki<br><span>zasięg</span></h1>
      <div class="kafle2 trzy" style="top:1060px"><div class="ok" data-od="3.2"><span>Zasięg</span><b>kilka</b><small>długości ciała ryby</small></div><div class="sred" data-od="5.6"><span>Drgania</span><b>do ok. 200</b><small>na sekundę</small></div><div data-od="8.7"><span>Dalej</span><b>uszy, nos, oczy</b></div></div>
      ${zr('Schwalbe i Webb 2016, J. Exp. Biol. 219: 1050 · Webb 2023, J. Acoust. Soc. Am.')}`; },
  11: () => { UJECIE(11); return `<h1 style="top:1090px;left:340px" data-od=".1" data-do="1.8">Co z tego<br><span>dla nas?</span></h1><div class="lista" style="top:1060px">${R('obrotowka', 'Mocno miesza wodę', 'np. obrotówka: noc, mętna woda', 3.8)}${R('stado', 'Równe tempo', 'ryba nadąży za śladem', 6.6)}${R('miejsce', 'Obławiaj gęsto', 'ten radar nie sięga daleko', 9.4)}</div>
      ${zr('wniosek z badań Pohlmann i in. 2001 i Schwalbe i Webb 2016; przynęt w nich nie testowano')}`; },
  12: () => { UJECIE(12); return `<h1 style="top:250px" data-od=".1">Jak szybki<br><span>jest atak?</span></h1>
      <div class="opis" style="top:1180px;max-width:740px" data-od="5.0">Następny odcinek · obserwuj<br><span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
void V3; void scene;
uruchom({ sceny: SC, liczba: 12, tytul: 'RYBIA NAUKA <b>#09</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: n => ![1, 4, 7, 8, 10, 11, 12].includes(n), dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
  kadry: [[1, 1], [1, 5], [2, 4], [3, 6], [3, 11], [4, 4], [4, 11], [5, 7], [6, 8], [6, 11], [7, 7], [7, 11], [8, 5.5], [8, 10], [9, 5], [10, 9], [11, 3], [11, 12], [12, 7]] });
