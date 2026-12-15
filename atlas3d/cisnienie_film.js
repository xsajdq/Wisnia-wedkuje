// FILM „Rybia Nauka #02 – czy spadek ciśnienia przed frontem psuje brania?” (ciągłe ujęcie w tym samym jeziorze co odcinek 1).
// Lektor i źródła: data/nauka/cisnienie.json, scenariusz: nauka/scenariusze/cisnienie.md.
// Ujęcie: pomost pod burzowym niebem, barometr leci w dół → pod wodę do okonia przy łacie z podziałką (skala okonia: 1 m = 2 jedn.)
// → 24 cm (bomba pogodowa) → 1 m w górę (≈ 100 hPa) → szczupak w roślinach (Niemcy) → sandacz przy dnie (USA)
// → w górę do tafli: front, wiatr i deszcz → pomost: okoń bierze mimo frontu → (cięcie) słoneczny dzień, kolorowe przynęty.
import { THREE, add, kam, postaw, wedkarz3d, okon3d, sandacz, szczupak, atak, uruchom, TEREN, anim, sm, lerp, ujecie, nowaScena, swiatJezioro,
  pomost, LATO, DESZCZ, deszcz, chmura, etykieta, babelki, mul, promienie, kregi, wazka, ustawObszar, toon, cien, NOINK, PRZYNETY } from './silnik.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const BURZA = { ...LATO, niebo: ['#4d6380', '#7d93ad', '#b9c6d4'], mgla: '#9aa8b8', slonceI: 1.6 };

// ---------- czasy scen (s) – do makiety ok. 3,2 słowa/s; po lektorze dopasowane do plan.json ----------
const D = [5.8333, 5.6667, 13.0833, 8.75, 10.625, 10.2917, 14.0, 20.75, 8.5833];   /* dopasowane do lektora (narzedzia/lektor_cisnienie.py → audio/cisnienie/plan.json) */
const S0 = [0]; for (const d of D) S0.push(S0[S0.length - 1] + d);
const T = (n, t) => S0[n - 1] + t;

// ---------- świat ----------
const PM = [-20, 11.4], PMY = .65;   // pomost: oś x, koniec (z), wierzch desek
function JEZIORO(pora) {
  nowaScena({ ...pora, seed: 5 });
  swiatJezioro({ polka: -1.5, bezKonarow: true });
  pomost(PM[0], 21.5, PM[1]);
  if (pora !== LATO) for (const [x, y, z, s] of [[-30, 15, -40, 3.2], [-12, 17, -46, 3.8], [6, 14, -42, 3], [-40, 13, -30, 2.6], [20, 16, -38, 3.4]]) chmura(x, y, z, s, pora === DESZCZ ? '#7c8794' : '#8e9aa9');
}
let M = null;
function miejsca() {
  if (M) return M;
  const a = .3, P = d => [Math.cos(a) * 32 * d, Math.sin(a) * 24 * d];
  const BU = P(.2), yBu = TEREN(...BU), k = -yBu / 20;
  let d = .2; while (d < .9 && TEREN(...P(d)) < -13.5 * k) d += .002;
  const B = P(d);                                                   // łata z podziałką (nad ok. 12 m)
  let d2 = .2; while (d2 < .9 && TEREN(...P(d2)) < -15 * k) d2 += .002;
  const SH = P(d2 - .015);                                          // sandacz przy dnie
  const WE = [-15.6, 4.6];                                          // rośliny na płytkiej półce (szczupak)
  return (M = { BU, yBu, k, B, yB: TEREN(...B), SH, ySH: TEREN(...SH), WE, yWE: TEREN(...WE) });
}

// łata: skala okonia (okoń 25 cm ≈ .5 jedn.) → 1 m = 2 jedn., 24 cm = .48 jedn.
const CM = .016;
const Y0 = -1.2, Y4 = -1.8;                                                    // głębokość startowa okonia przy łacie
// okoń przy łacie (sceny 2–4): powoli w prawo; sc. 3: w górę o 24 cm (w dobę – tu przyspieszone tylko jako ilustracja skali), sc. 4: wraca i podpływa 1 m w kilka sekund
const OKL = g => { const { B } = miejsca();
  const y = Y0 + 24 * CM * sm((g - T(3, 6.2)) / 3.4) + (Y4 - Y0 - 24 * CM) * sm((g - T(4, .1)) / 1.8) + 100 * CM * sm((g - T(4, 2.2)) / 3.2);
  return [B[0] - .55 + .04 * (g - T(2, 0)) + .03 * Math.sin(g * .9), y + .02 * Math.sin(g * 1.4), B[1] + .55]; };
const SZCZ = g => { const { WE, yWE } = miejsca(), u = g - T(5, 0); return [WE[0] - .35 + .045 * u, yWE + .55 + .02 * Math.sin(g * .9), WE[1] + .2]; };
const SA6 = g => { const { SH, ySH } = miejsca(), u = g - T(6, 0); return [SH[0] + 1.75 - .05 * u, ySH + .36 + .02 * Math.sin(g * .8 + 1), SH[1] + .75]; };

// ---------- kamera ----------
let KL = null;
function klucze() {
  const { B, WE, SH } = miejsca(), [bx, bz] = B, [px, pz] = PM, ok = OKL, sz = SZCZ, sa = SA6;
  const przy = (g, o, c = [0, 0, 0]) => { const p = ok(g); return [[p[0] + o[0], p[1] + o[1], p[2] + o[2]], [p[0] + c[0], p[1] + c[1], p[2] + c[2]]]; };
  const lata = (t, dz = 0) => [[bx + .05, -.8, bz + .55 + 4.3 + dz], [bx + .05, -.8, bz + .55]];
  return [
    [0, [px + 3.4, 1.0, pz - 4.4], [px + 1.0, 1.75, pz + .4]],                       // 1: pomost, wędkarz i burzowe niebo
    [T(1, D[0] - 1.4), [px + 1.6, .03, pz - 5.2], [px + .2, .2, pz - 1]],            //   zjazd do tafli: pół na pół
    [T(2, 1.6), ...przy(T(2, 1.6), [.5, .25, 1.9]), [-8, 2.5, 13]],                  // 2: przelot pod wodą do okonia przy łacie
    [T(2, D[1]), ...przy(T(2, D[1]), [.45, .25, 1.85])],
    [T(3, 1.4), ...lata(0)],                                                         // 3: łata od tafli w dół – 24 cm
    [T(3, D[2]), ...lata(-.2)],
    [T(4, 1.0), ...lata(-.1)],                                                       // 4: 1 m w górę
    [T(4, D[3]), ...lata(.1)],
    [T(5, 1.6), (p => [p[0] + .35, p[1] + .5, p[2] + 1.75])(sz(T(5, 1.6))), (p => [p[0], p[1] - .3, p[2]])(sz(T(5, 1.6))), [(bx + WE[0]) / 2, 3.2, 9]],   // 5: przelot nad wodą do roślin – szczupak
    [T(5, D[4]), (p => [p[0] + .3, p[1] + .5, p[2] + 1.7])(sz(T(5, D[4]))), (p => [p[0], p[1] - .3, p[2]])(sz(T(5, D[4])))],
    [T(6, 1.5), NAD((p => [p[0] + .1, p[1] + .32, p[2] + 1.5])(sa(T(6, 1.5)))), (p => [p[0], p[1] + .08, p[2] - .2])(sa(T(6, 1.5))), [0, 2.4, 8]],   // 6: w głąb – sandacz
    [T(6, D[5]), NAD((p => [p[0] + .1, p[1] + .32, p[2] + 1.45])(sa(T(6, D[5])))), (p => [p[0], p[1] + .08, p[2] - .2])(sa(T(6, D[5])))],
    [T(7, 2.2), [bx + .4, .02, bz + 6.2], [bx - .6, .4, bz - 2]],                    // 7: w górę do tafli przy łacie – front, wiatr, deszcz
    [T(7, D[6]), [bx + .2, .03, bz + 5.6], [bx - .6, .5, bz - 2]],
    [T(8, 2.0), [px + .9, .03, pz - 5.6], [px + .1, .45, pz - 1], [-4, 3.5, 12]],   // 8: przelot na pomost – okoń bierze mimo frontu
    [T(8, D[7]), [px + .8, .03, pz - 5.3], [px + .1, .45, pz - 1]],
    [T(9, .05), (q => [q[0], q[1] + .15, q[2] - 1.45])(K9()), (q => [q[0], q[1] - .3, q[2]])(K9())],               // 9: (cięcie) słoneczny dzień – okoń i kolorowe przynęty
    [T(9, D[8]), (q => [q[0], q[1] + .15, q[2] - 1.3])(K9()), (q => [q[0], q[1] - .3, q[2]])(K9())],
  ];
}
// sc. 9: miejsce przed pomostem z głębszą wodą (dno z terenu)
const NAD = p => [p[0], Math.max(p[1], TEREN(p[0], p[2]) + .45), p[2]];   // kamera nigdy pod dnem
const K9 = () => { const x = PM[0] + .3, z = PM[1] - 4.2, yb = TEREN(x, z); return [x, Math.min(-.55, yb + .55), z]; };
const herm = (K, g, j) => {
  let i = 0; while (i < K.length - 2 && g > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], h = b[0] - a[0], u = Math.max(0, Math.min(1, (g - a[0]) / h));
  const nach = (p, q, k) => (q[j][k] - p[j][k]) / (q[0] - p[0]);
  const styczna = (m, k) => { if (m <= 0 || m >= K.length - 1) return 0; const d0 = nach(K[m - 1], K[m], k), d1 = nach(K[m], K[m + 1], k); return d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1); };
  const u2 = u * u, u3 = u2 * u;
  let p = a[j].map((v, k) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * styczna(i, k) + (-2 * u3 + 3 * u2) * b[j][k] + (u3 - u2) * h * styczna(i + 1, k));
  if (j === 1 && b[3]) { const w = 16 * u * u * (1 - u) * (1 - u); p = p.map((v, k) => v + w * (b[3][k] - (a[1][k] + b[1][k]) / 2)); }
  return p;
};
const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];

// ---------- łata z podziałką co 10 cm (biało-czerwona), od tafli w dół ----------
function lata(x, z) {
  const dl = 130 * CM;
  for (let i = 0; i < 14; i++) { const y0 = .3 - i * 10 * CM, h = Math.min(10 * CM, y0 + dl - .3 + 10 * CM);
    if (h <= 0) break; const s = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 10 * CM, 10), toon(i % 2 ? '#e0263b' : '#f4f0e6')); add(s, x, y0 - 5 * CM, z); }
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .14, 16), toon('#ffd400')); cien(add(pl, x, .07, z));   // pływak utrzymujący łatę
  anim.push(t => { pl.position.y = .07 + .015 * Math.sin(t * 1.6); });
}
// pas głębokości przy łacie (płaski, przezroczysty)
function pas(x, z, yGora, yDol, kol, od, doT = 1e9, szer = 2.6) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(szer, 1), new THREE.MeshBasicMaterial({ color: kol, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false })); p.layers.set(NOINK); add(p, x, 0, z);
  anim.push(t => { const a = yGora(t), b = yDol(t); p.scale.y = Math.max(.001, a - b); p.position.y = (a + b) / 2; p.renderOrder = 990; p.material.opacity = .6 * sm((t - od) / .4) * (1 - sm((t - doT) / .5)); });
}

// ---------- jedno ujęcie: cały świat i wszystkie postacie w każdej scenie ----------
function UJECIE(n) {
  const pora = n === 9 ? LATO : n >= 7 ? DESZCZ : BURZA;
  JEZIORO(pora); ujecie(S0[n - 1]);
  const m = miejsca(), { B, SH, ySH } = m, [bx, bz] = B, [px, pz] = PM;
  KL = klucze(); const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM });
  const ob = [[px, pz - 2], [bx, bz], [bx, bz], [bx, bz], m.WE, [SH[0] + 1.5, SH[1] + 1], [bx, bz + 2], [px, pz - 1], [px, pz - 1]][n - 1];
  ustawObszar(...ob); babelki(); mul(); promienie(6, n === 9 ? .3 : .16); kregi();
  if (n >= 7 && n <= 8) deszcz(n === 7 ? 1400 : 900, n === 7 ? 1.6 : 1);

  // łata z podziałką i okoń-bohater (sceny 2–4)
  lata(bx, bz);
  const oL = postaw(okon3d(.25, { mina: 'spokojny' }), ...OKL(S0[n - 1])); oL.userData.ruch = g => { const p = OKL(g); return { x: p[0], y: p[1], z: p[2] }; };
  if (n === 3) {
    pas(bx - .25, bz + .3, () => Y0 + 24 * CM + .1, () => Y0 + .1, '#ffd400', T(3, 7.9), 1e9, 14);
    etykieta('24 cm ≈ 24 hPa', bx + .6, Y0 + .2, bz + .3, 'z', 6.2);
  }
  if (n === 4) {
    pas(bx - .25, bz + .3, () => Y0 + 24 * CM + .1, () => Y0 + .1, '#ffd400', -99, T(4, 1.0), 14);
    pas(bx - .25, bz + .3, () => Y4 + 100 * CM + .1, () => Y4 + .1, '#e0263b', T(4, 2.2), 1e9, 14);
    etykieta('1 m ≈ 98 hPa', bx + .6, Y4 + 50 * CM, bz + .3, 'c', 4.6);
  }
  // ławica w tle przy łacie
  for (const [dx, dy, dz, f, s] of [[-2.4, -.4, -1.6, 0, .17], [1.9, -.7, -2.1, 1.3, .18], [3.0, -.2, -1.2, 2.2, .16]]) {
    const r = postaw(okon3d(s), bx + dx, Y4 + dy, bz + dz); r.userData.ruch = g => { const u = g * .16 + f; return { x: bx + dx + .9 * Math.sin(u * .6), y: Y4 + dy + .05 * Math.sin(g * 1.2 + f), z: bz + dz + .25 * Math.sin(u * .9) }; }; }

  // szczupak w roślinach (Niemcy) i sandacz przy dnie (USA)
  const sz = postaw(szczupak(.16, { mina: 'spokojny' }), ...SZCZ(S0[n - 1])); sz.userData.ruch = g => { const p = SZCZ(g); return { x: p[0], y: p[1], z: p[2] }; };
  const sa = postaw(sandacz(.13, { mina: 'spokojny' }), ...SA6(S0[n - 1])); sa.userData.ruch = g => { const p = SA6(g); return { x: p[0], y: p[1], z: p[2] }; };
  for (const [dx, dz, f] of [[-1.2, -.8, 0], [.8, -1.3, 1.7]]) { const r = postaw(sandacz(.11), SH[0] + dx, ySH + .4, SH[1] + dz); r.userData.ruch = g => ({ x: SH[0] + dx + .6 * Math.sin(g * .1 + f), y: ySH + .4 + .03 * Math.sin(g + f), z: SH[1] + dz }); }

  // pomost: wędkarz (wędka w prawej, lewa na korbce); w sc. 8 okoń bierze na twistera mimo frontu
  { const st = { mina: n === 1 ? 'zdziwiony' : 'zadowolony', korba: true, obrotyKorby: n === 8 ? 1.1 : 0, ulozP: 'gora', ulozL: 'gw', chwytL: .9, chwytP: .95, wzdluzP: true };
    const w = postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + .2, PMY, pz + .45);
    if (n === 8) {
      const t0 = T(8, 0), ts = T(8, 2.6), tor = g => { const u = g - t0; return [px + .1 + .1 * Math.sin(u * .7), -.72 + .16 * Math.max(0, Math.sin(u * 2.4)) ** 2, pz - 4.3 + .5 * u]; };
      const o8 = postaw(okon3d(.22, { mina: 'czujny' }), px + .8, -.85, pz - 2.4);
      atak(w, o8, tor, { ts, typ: 'twister', dl: .07, zasadzka: [px + .8, -.85, pz - 2.4], od: t0 + .3, dojscie: 1.3, potem: g => [px + .12 + .06 * Math.sin(g * 3), -.42, pz - 1.15 + .12 * Math.sin(g * 1.4)], walkaDo: 3.5 });
      anim.push(g => { const k = sm((g - ts) / .5); st.chwytWedki = [-.04, .57, .16]; st.kierWedki = [lerp(-.1, -.15, k), lerp(.1, .7, k), lerp(1, .7, k)]; });
    } }

  // sc. 9: słoneczny dzień – okoń pod pomostem ogląda trzy kolorowe twistery na żyłkach
  if (n === 9) {
    const [qx, qy, qz] = K9();
    const o9 = postaw(okon3d(.24, { mina: 'zdziwiony' }), qx - .22, qy - .05, qz); o9.userData.ruch = g => ({ x: qx - .22 + .012 * (g - T(9, 0)),   /* powoli płynie głową do przynęt */ y: qy - .05 + .02 * Math.sin(g * 1.3), z: qz, patrzNa: [qx + 2, qz] });   /* patrzNa podawać w ruch() – ruch nadpisuje ustawienie ryby */
    [['#c8e03c', '#e2452a'], ['#ff5ab4', '#f4efe2'], ['#2f6fd0', '#ffd400']].forEach(([kolor, glowka], i) => {
      const tw = PRZYNETY.twister({ dl: .11, kolor, glowka }), x = qx + .1 + i * .07, y = qy + .14 - i * .12, z = qz - .1 + i * .08; add(tw, x, y, z); tw.rotation.y = Math.PI;
      // żyłka: zaczyna się dokładnie w oczku przynęty (nos), cienka linia 1–2 px, pionowo do tafli
      const zg = new THREE.BufferGeometry().setFromPoints([V3(), V3()]), zy = new THREE.Line(zg, new THREE.LineBasicMaterial({ color: '#2a2a2a', transparent: true, opacity: .8 })); zy.layers.set(NOINK); zy.frustumCulled = false; add(zy, 0, 0, 0);
      const nos = tw.userData.przyneta.nos, w = V3();
      anim.push(t => { const d = .015 * Math.sin(t * 1.5 + i * 2); tw.position.y = y + d; tw.rotation.z = .15 * Math.sin(t * 1.1 + i); tw.updateMatrixWorld(true);
        tw.localToWorld(w.copy(nos)); const pz = zg.attributes.position; pz.setXYZ(0, w.x, w.y, w.z); pz.setXYZ(1, w.x, 0, w.z); pz.needsUpdate = true; }); });
    wazka(px + 1.5, 1.3, pz - 2.5);
  }
  return {};
}

// ---------- napisy (bez emoji: własne ikony SVG z atlas3d/ikony) ----------
const zr = t => `<div class="zrodlo3d" data-od=".3">Źródło: ${t}</div>`;
const I = n => `<img src="/atlas3d/ikony/${n}.svg">`;
const W = (ik, t, s, od, kl = '', znak = 'ok') => `<div class="${kl}" data-od="${od}">${I(ik)}<div>${t}${s ? `<small>${s}</small>` : ''}</div><i>${I(znak)}</i></div>`;
const IKO = (i, t, s, od) => `<div data-od="${od}"><img src="/atlas3d/ikony/${i}.svg"><div>${t}<small>${s}</small></div></div>`;
// barometr: wskazówka spada od „zmiennie” do „burza” (obrót liczony z czasu w anim)
const BAROMETR = (top, od) => `<div class="barometr" style="top:${top}px" data-od="${od}"><svg viewBox="0 0 120 120" fill="none" stroke="#151515" stroke-width="4" stroke-linecap="round">
  <circle cx="60" cy="60" r="54" fill="#c98a3a" stroke-width="5"/><circle cx="60" cy="60" r="44" fill="#f7f1e1"/>
  <path d="M24 72 A38 38 0 0 1 40 28" stroke="#e8483a" stroke-width="8"/><path d="M80 28 A38 38 0 0 1 96 72" stroke="#ffb21a" stroke-width="8"/><path d="M42 27 A38 38 0 0 1 78 27" stroke="#9fd3f2" stroke-width="8"/>
  <text x="26" y="88" font-family="Anton" font-size="11" fill="#151515" stroke="none">BURZA</text><text x="74" y="88" font-family="Anton" font-size="11" fill="#151515" stroke="none">POGODA</text>
  <g id="igla"><path d="M60 64 L60 22" stroke-width="5"/><path d="M60 64 L60 74" stroke-width="5"/></g><circle cx="60" cy="64" r="6" fill="#151515"/></svg><small>ciśnienie leci w dół</small></div>`;
const SC = {
  1: () => { UJECIE(1); anim.push(g => { const e = document.getElementById('igla'); if (e) e.setAttribute('transform', `rotate(${lerp(28, -62, sm((g - .8) / 3.2))} 60 64)`); });
    return `<h1 style="top:250px" data-od=".3">Barometr mówi:<br><span>dziś bez brań?</span></h1>${BAROMETR(1090, .2)}`; },
  2: () => { UJECIE(2); return `<h1 style="top:250px" data-od="1.0">Badania mówią:<br><span>raczej nie</span></h1>
      <div class="karta" style="top:1250px" data-od="2.75">Wyjaśnią to 2 liczby<small>ciśnienie z pogody kontra ciśnienie wody</small></div>${zr('Kuparinen i in. 2010, Fish. Res. · Shaw i in. 2021, PLOS ONE')}`; },
  3: () => { UJECIE(3); return `<h1 style="top:250px" data-od="1.0">1 hPa<br><span>≈ 1 cm wody</span></h1>
      <div class="karta" style="top:1260px" data-od="4.7">Bomba pogodowa: ok. 24 hPa na dobę<small data-od="10.35">dla ryby jak podpłynięcie o ok. <b data-licz="24"></b> w górę</small></div>${zr('Met Office: Weather bomb · ciśnienie hydrostatyczne (1 cm wody ≈ 0,98 hPa)')}`; },
  4: () => { UJECIE(4); anim.push(g => { for (const [id, w, od] of [['sl1', 24, 5.4], ['sl2', 98, 5.9]]) { const e = document.getElementById(id); if (e) e.style.width = (w * sm((g - T(4, od)) / 1.2)).toFixed(1) + '%'; } });
    return `<div class="slupki" style="top:250px" data-od="1.2"><div class="tyt">1 metr w górę <span>≈ 100 hPa</span></div><div data-od="5.3"><div class="w">Bomba pogodowa <b>24 hPa · doba</b></div><div class="s"><div id="sl1" style="background:#ffd400"></div></div>
        <div class="w">Okoń +1 m <b>98 hPa</b></div><div class="s"><div id="sl2" style="background:#e0263b"></div></div></div><small data-od="7.5">4× więcej – i to w kilka sekund</small></div>${zr('Met Office · ciśnienie hydrostatyczne (wyliczenie)')}`; },
  5: () => { UJECIE(5); return `<div class="chip" data-od="2.25">NIEMCY · SZCZUPAK</div>
      <div class="lista" style="top:960px" data-od="5.65">${W('barometr', 'Ciśnienie', 'bez wpływu na brania', 5.65, 'zle', 'nie')}${W('wiatr', 'Wiatr', '', 8.15)}${W('termometr', 'Chłodniejsza woda', '', 8.6)}${W('swit', 'Świt i zmierzch', '', 9.55)}</div>${zr('Kuparinen, Klefoth, Arlinghaus 2010, Fish. Res. 105 · Arlinghaus i in. 2017')}`; },
  6: () => { UJECIE(6); return `<div class="chip" data-od="1.25">USA · 13 LAT DANYCH</div>
      <div class="lista" style="top:960px" data-od="5.3">${W('barometr', 'Ciśnienie', 'mała rola', 5.3, 'zle', 'nie')}${W('slonce', 'Słońce', '', 8.0)}${W('termometr', 'Temp. powietrza', '', 8.55)}${W('wiatr', 'Wiatr', '', 9.6)}</div>${zr('Shaw, Renik, Sass 2021, PLOS ONE 16(9): e0257882 (walleye i muskie, Wisconsin)')}`; },
  7: () => { UJECIE(7); return `<h1 style="top:250px" data-od="1.6">Front to nie<br><span>tylko ciśnienie</span></h1>
      <div class="ikony rzad3" style="top:880px">${IKO('wiatr', 'Wiatr', '', 3.5)}${IKO('chmura', 'Chmury', '', 4.05)}${IKO('termometr', 'Temp.', '', 4.85)}</div>
      <div class="karta" style="top:1200px;font-size:36px" data-od="7.55">Norwegia: przy niskim ciśnieniu nawet trochę więcej brań<small data-od="11.2">autor podejrzewa, że to wiatr i chmury</small></div>${zr('Kuparinen i in. 2010 · Shaw i in. 2021 · Røste 2020, NMBU')}`; },
  8: () => { UJECIE(8); return `<h1 style="top:250px" data-od="1.75">Każda woda<br><span>jest inna</span></h1>
      <div class="ikony rzad3" style="top:1150px">${IKO('zegar', 'Czas i miejsce', 'najwięcej dają; przewodnicy znali jezioro', 5.6)}${IKO('barometr_nie', 'Jedź', 'nie odpuszczaj przez sam barometr', 11.85)}${IKO('dziennik', 'Notuj', 'pogodę, miejsce, godzinę i brania', 13.95)}</div>${zr('Arlinghaus i in. 2017, Fish. Res. 186 · Shaw i in. 2021, PLOS ONE · Kuparinen i in. 2010 · Røste 2020')}`; },
  9: () => { UJECIE(9); return `<h1 style="top:1040px" data-od="2.75">Czy ryby<br><span>widzą kolory?</span></h1>
      <div class="opis" style="top:1290px" data-od="4.5">Następny odcinek · obserwuj<br><span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
uruchom({ sceny: SC, liczba: 9, tytul: 'RYBIA NAUKA <b>#02</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: n => n > 1 && n < 9, dlugosc: n => D[n - 1],
  kadry: [[1, 1], [1, 4], [2, 3], [3, 4], [3, 10], [4, 6], [5, 8], [6, 1.5], [6, 7.5], [7, 12], [8, 3.6], [8, 17], [9, 5]] });
