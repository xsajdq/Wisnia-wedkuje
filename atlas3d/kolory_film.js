// FILM „Rybia Nauka #03 – czy ryby widzą kolory?” (ciągłe ujęcie w tym samym jeziorze co odcinki 1–2).
// Lektor i źródła: data/nauka/kolory.json, scenariusz: nauka/scenariusze/kolory.md.
// Ujęcie: start dokładnie tam, gdzie skończył się odc. 2 (okoń pod pomostem przy trzech kolorowych twisterach)
// → ławica płoci i karaś → szczupak w roślinach → sandacz przy dnie → toń nad spadem (woda zjada kolory)
// → z powrotem do okonia przy twisterach (badania, kontrast) → pomost: okoń bierze → wędkarz na pomoście (zapowiedź).
import { THREE, add, kam, postaw, wedkarz3d, okon3d, sandacz, szczupak, plotka3d, karas3d, atak, uruchom, TEREN, anim, sm, lerp, ujecie, nowaScena, swiatJezioro,
  pomost, LATO, babelki, mul, promienie, kregi, wazka, ustawObszar, NOINK, PRZYNETY } from './silnik.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- czasy scen (s) – do makiety ok. 3,2 słowa/s; po lektorze dopasowane do plan.json ----------
const D = [8.4, 5.9, 7.1, 13.4, 9.3, 13.1, 11.5, 9.6, 6.5];
const S0 = [0]; for (const d of D) S0.push(S0[S0.length - 1] + d);
const T = (n, t) => S0[n - 1] + t;

// ---------- świat (ten sam co w odc. 1–2, słoneczne lato) ----------
const PM = [-20, 11.4], PMY = .65;   // pomost: oś x, koniec (z), wierzch desek
function JEZIORO() { nowaScena({ ...LATO, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); pomost(PM[0], 21.5, PM[1]); }
let M = null;
function miejsca() {
  if (M) return M;
  const a = .3, P = d => [Math.cos(a) * 32 * d, Math.sin(a) * 24 * d];
  const BU = P(.2), yBu = TEREN(...BU), k = -yBu / 20;
  let d = .2; while (d < .9 && TEREN(...P(d)) < -13.5 * k) d += .002;
  const B = P(d);                                                   // toń nad spadem (sc. 5)
  let d2 = .2; while (d2 < .9 && TEREN(...P(d2)) < -15 * k) d2 += .002;
  const SH = P(d2 - .015);                                          // sandacz przy dnie
  const WE = [-15.6, 4.6];                                          // rośliny na płytkiej półce (szczupak)
  return (M = { B, SH, ySH: TEREN(...SH), WE, yWE: TEREN(...WE) });
}
const NAD = p => [p[0], Math.max(p[1], TEREN(p[0], p[2]) + .45), p[2]];   // kamera nigdy pod dnem
// miejsce przed pomostem z głębszą wodą – tu kończył się odc. 2 (okoń i trzy twistery)
const Q = () => { const x = PM[0] + .3, z = PM[1] - 4.2, yb = TEREN(x, z); return [x, Math.min(-.55, yb + .55), z]; };

// ---------- tory bohaterów (czas rzeczywisty, płynnie) ----------
const OK = g => { const [qx, qy, qz] = Q(); return [qx - .26 + .05 * Math.sin(g * .21), qy - .05 + .02 * Math.sin(g * 1.3), qz + .03 * Math.sin(g * .17)]; };
const PL = g => { const [qx, qy, qz] = Q(), u = g - T(2, 0); return [qx + 1.9 - .085 * u, qy - .12 + .03 * Math.sin(g * .7), qz + .55 + .05 * Math.sin(g * .4)]; };   // środek ławicy płoci (płynie w lewo)
const SZCZ = g => { const { WE, yWE } = miejsca(), u = g - T(4, 0); return [WE[0] - .35 + .04 * u, yWE + .55 + .02 * Math.sin(g * .9), WE[1] + .2]; };
const SA = g => { const { SH, ySH } = miejsca(), u = g - T(4, 0); return [SH[0] + 1.75 - .05 * u, ySH + .36 + .02 * Math.sin(g * .8 + 1), SH[1] + .75]; };

// ---------- kamera ----------
let KL = null;
function klucze() {
  const { B, SH } = miejsca(), [bx, bz] = B, [px, pz] = PM, q = Q();
  const QQ = (o, c = [0, 0, 0]) => [[q[0] + o[0], q[1] + o[1], q[2] + o[2]], [q[0] + c[0], q[1] + c[1], q[2] + c[2]]];
  const ze = (f, g, o, c) => { const p = f(g); return [NAD([p[0] + o[0], p[1] + o[1], p[2] + o[2]]), [p[0] + c[0], p[1] + c[1], p[2] + c[2]]]; };
  return [
    [0, ...QQ([-.12, .15, -1.75], [-.12, -.3, 0])],                                         // 1: okoń przy twisterach (koniec odc. 2)
    [T(1, D[0]), ...QQ([-.04, .16, -1.65], [-.12, -.3, 0])],
    [T(2, D[1]), ...QQ([1.0, .25, -2.6], [.5, -.2, .3])],                             // 2: odjazd – nadpływa ławica płoci
    [T(3, 1.2), ...ze(PL, T(3, 1.2), [.1, .12, -1.25], [0, -.05, 0])],                // 3: płocie i karaś z bliska
    [T(3, D[2]), ...ze(PL, T(3, D[2]), [.05, .1, -1.15], [0, -.05, 0])],
    [T(4, 1.6), ...ze(SZCZ, T(4, 1.6), [.35, .5, 1.75], [0, -.3, 0]), [-12, 2.4, 8]],  // 4: przelot do roślin – szczupak
    [T(4, 5.6), ...ze(SZCZ, T(4, 5.6), [.3, .5, 1.7], [0, -.3, 0])],
    [T(4, 8.0), ...ze(SA, T(4, 8.0), [.1, .32, 1.5], [0, .08, -.2]), [-4, 1.5, 6]],    //   w głąb – sandacz przy dnie
    [T(4, D[3]), ...ze(SA, T(4, D[3]), [.1, .32, 1.45], [0, .08, -.2])],
    [T(5, 1.8), [bx + .1, -.55, bz + 4.6], [bx, -2.6, bz]],                           // 5: toń nad spadem – patrzymy w głąb
    [T(5, D[4]), [bx + .1, -.6, bz + 4.2], [bx, -2.8, bz]],
    [T(6, 1.8), ...QQ([-.1, .15, -1.8], [-.12, -.3, 0]), [-6, 1.2, 9]],                  // 6: z powrotem do okonia przy twisterach
    [T(6, D[5]), ...QQ([0, .18, -1.7], [-.12, -.3, 0])],
    [T(7, 1.2), ...QQ([.45, .1, -2.0], [-.12, -.25, 0])],                                // 7: kontrast – ten sam okoń z boku
    [T(7, D[6]), ...QQ([.38, .12, -1.9], [-.12, -.25, 0])],
    [T(8, 1.8), [px + .9, .03, pz - 6.6], [px + .1, .95, pz - 1]],                    // 8: pół na pół przy pomoście – okoń bierze
    [T(8, D[7]), [px + .8, .03, pz - 6.3], [px + .1, .95, pz - 1]],
    [T(9, 1.4), [px + 4.6, 1.3, pz - 6.2], [px + 1.6, 1.15, pz + .4]],                 // 9: wędkarz na pomoście – zapowiedź
    [T(9, D[8]), [px + 4.4, 1.3, pz - 6.0], [px + 1.6, 1.15, pz + .4]],
  ];
}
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

// ---------- jedno ujęcie: cały świat i wszystkie postacie w każdej scenie ----------
function UJECIE(n) {
  JEZIORO(); ujecie(S0[n - 1]);
  const m = miejsca(), { B, SH, ySH } = m, [px, pz] = PM, q = Q();
  KL = klucze(); const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM });
  const ob = [[q[0], q[2]], [q[0], q[2]], [q[0] + 1, q[2]], m.WE, B, [q[0], q[2]], [q[0], q[2]], [px, pz - 1], [px, pz - 1]][n - 1];
  ustawObszar(...ob); babelki(); mul(); promienie(6, .3); kregi();

  // okoń-bohater przy trzech kolorowych twisterach (koniec odc. 2); twistery wiszą na cienkich żyłkach od oczka do tafli
  const oK = postaw(okon3d(.24, { mina: n === 1 ? 'zdziwiony' : 'spokojny' }), ...OK(S0[n - 1])); oK.userData.ruch = g => { const p = OK(g); return { x: p[0], y: p[1], z: p[2], patrzNa: [q[0] + 2, q[2]] }; };
  if (n <= 7) [['#c8e03c', '#e2452a'], ['#ff5ab4', '#f4efe2'], ['#2f6fd0', '#ffd400']].forEach(([kolor, glowka], i) => {
    const tw = PRZYNETY.twister({ dl: .11, kolor, glowka }), x = q[0] + .1 + i * .07, y = q[1] + .14 - i * .12, z = q[2] - .1 + i * .08; add(tw, x, y, z); tw.rotation.y = Math.PI;
    const zg = new THREE.BufferGeometry().setFromPoints([V3(), V3()]), zy = new THREE.Line(zg, new THREE.LineBasicMaterial({ color: '#2a2a2a', transparent: true, opacity: .8 })); zy.layers.set(NOINK); zy.frustumCulled = false; add(zy, 0, 0, 0);
    const nos = tw.userData.przyneta.nos, w = V3();
    anim.push(t => { const d = .015 * Math.sin(t * 1.5 + i * 2); tw.position.y = y + d; tw.rotation.z = .15 * Math.sin(t * 1.1 + i); tw.updateMatrixWorld(true);
      tw.localToWorld(w.copy(nos)); const pz2 = zg.attributes.position; pz2.setXYZ(0, w.x, w.y, w.z); pz2.setXYZ(1, w.x, 0, w.z); pz2.needsUpdate = true; }); });

  // ławica płoci (sc. 2–3) i karaś przy dnie
  for (const [dx, dy, dz, f] of [[0, 0, 0, 0], [.32, .1, .12, 1.1], [-.3, -.08, .2, 2.3], [.6, -.05, -.1, .7], [-.55, .12, -.05, 1.8], [.15, -.18, .35, 2.9], [.9, .08, .25, 3.6]]) {
    const r = postaw(plotka3d(.11), ...PL(S0[n - 1])); r.userData.ruch = g => { const p = PL(g); return { x: p[0] + dx + .05 * Math.sin(g * .9 + f), y: p[1] + dy + .03 * Math.sin(g * 1.3 + f), z: p[2] + dz, patrzNa: [p[0] - 3, p[2] + dz] }; }; }
  { const x0 = q[0] + 1.3, z0 = q[2] + .9, y0 = TEREN(x0, z0) + .22, ka = postaw(karas3d(.13), x0, y0, z0);
    ka.userData.ruch = g => { const x = x0 - .03 * (g - T(2, 0)); return { x, y: TEREN(x, z0) + .22 + .02 * Math.sin(g), z: z0, patrzNa: [x - 2, z0] }; }; }

  // szczupak w roślinach i sandacz przy dnie (sc. 4)
  const sz = postaw(szczupak(.16, { mina: 'spokojny' }), ...SZCZ(S0[n - 1])); sz.userData.ruch = g => { const p = SZCZ(g); return { x: p[0], y: p[1], z: p[2] }; };
  const sa = postaw(sandacz(.13, { mina: 'spokojny' }), ...SA(S0[n - 1])); sa.userData.ruch = g => { const p = SA(g); return { x: p[0], y: p[1], z: p[2] }; };
  for (const [dx, dz, f] of [[-1.2, -.8, 0], [.8, -1.3, 1.7]]) { const r = postaw(sandacz(.11), SH[0] + dx, ySH + .4, SH[1] + dz); r.userData.ruch = g => ({ x: SH[0] + dx + .6 * Math.sin(g * .1 + f), y: ySH + .4 + .03 * Math.sin(g + f), z: SH[1] + dz }); }

  // pomost: wędkarz (wędka w prawej, lewa na korbce); w sc. 8 okoń bierze na twistera
  { const st = { mina: n === 9 ? 'zdziwiony' : 'zadowolony', korba: true, obrotyKorby: n === 8 ? 1.1 : 0, ulozP: 'gora', ulozL: 'gw', chwytL: .9, chwytP: .95, wzdluzP: true };
    const w = postaw(wedkarz3d(1.9, { kierunek: Math.PI, st }), px + .2, PMY, pz + .45);
    if (n === 8) {
      const t0 = T(8, 0), ts = T(8, 3.0), tor = g => { const u = g - t0; return [px + .1 + .1 * Math.sin(u * .7), -.72 + .16 * Math.max(0, Math.sin(u * 2.4)) ** 2, pz - 4.3 + .5 * u]; };
      const o8 = postaw(okon3d(.22, { mina: 'czujny' }), px + .8, -.85, pz - 2.4);
      atak(w, o8, tor, { ts, typ: 'twister', dl: .07, zasadzka: [px + .8, -.85, pz - 2.4], od: t0 + .3, dojscie: 1.3, potem: g => [px + .12 + .06 * Math.sin(g * 3), -.42, pz - 1.15 + .12 * Math.sin(g * 1.4)], walkaDo: 3.5 });
      anim.push(g => { const k = sm((g - ts) / .5); st.chwytWedki = [-.04, .57, .16]; st.kierWedki = [lerp(-.1, -.15, k), lerp(.1, .7, k), lerp(1, .7, k)]; });
    } }
  if (n >= 8) wazka(px + 1.5, 1.3, pz - 2.5);
  return {};
}

// ---------- napisy (bez emoji: własne ikony SVG z atlas3d/ikony) ----------
const zr = t => `<div class="zrodlo3d" data-od=".3">Źródło: ${t}</div>`;
const I = n => `<img src="/atlas3d/ikony/${n}.svg">`;
const R = (ik, t, s, od) => `<div data-od="${od}">${I(ik)}<div>${t}${s ? `<small>${s}</small>` : ''}</div></div>`;
const IKO = (i, t, s, od) => `<div data-od="${od}"><img src="/atlas3d/ikony/${i}.svg"><div>${t}<small>${s}</small></div></div>`;
const KOL = { uv: '#8a4dff', nieb: '#2f6fd0', ziel: '#2fb35a', czer: '#e0263b', pom: '#ff8a1a' };
const kropki = ks => `<span class="k">${ks.map(k => `<b style="background:${KOL[k]}">${k === 'uv' ? 'UV' : ''}</b>`).join('')}</span>`;
// słupki: jak daleko w głąb dociera kolor (długość = zasięg; wartości poglądowe, kolejność ze źródeł)
const WODA = (top, od) => { const sl = (id, k, h, o) => `<div id="${id}" data-h="${h}" data-o="${o}" style="background:${KOL[k]}"></div>`;
  return `<div class="woda2" style="top:${top}px" data-od="${od}">
    <div style="background:#3f88b8"><div class="n">Czysta</div><div class="sl">${sl('w1', 'czer', 25, 2.4)}${sl('w2', 'pom', 45, 2.6)}${sl('w3', 'ziel', 80, 2.8)}${sl('w4', 'nieb', 100, 3.0)}</div><small>czerwień znika pierwsza</small></div>
    <div style="background:#7a5a32"><div class="n">Brązowa</div><div class="sl">${sl('w5', 'czer', 100, 6.6)}${sl('w6', 'pom', 90, 6.8)}${sl('w7', 'ziel', 55, 7.0)}${sl('w8', 'nieb', 25, 7.4)}</div><small>niebieski ginie pierwszy</small></div></div>`; };
const KAFEL = (t, tlo, kol, s, od) => `<div style="background:${tlo}" data-od="${od}">${t}<i style="background:${kol}"></i><small>${s}</small></div>`;

const SC = {
  1: () => { UJECIE(1); return `<h1 style="top:250px" data-od=".3">Płoć widzi kolory,<br><span>których ty nie</span></h1>
      <div class="karta" style="top:1180px" data-od="3.2">A szczupak – mniej niż ty</div>
      <div class="chip" style="top:1330px" data-od="5.4">${I('przyneta')}40 kolorów gum?</div>`; },
  2: () => { UJECIE(2); return `<h1 style="top:250px" data-od=".3">Widzą kolory –<br><span>każda inaczej</span></h1>
      <div class="karta" style="top:1250px" data-od="2.8">Sam kolor przynęty zmieniał niewiele<small>w badaniach połowów</small></div>${zr('Jokela-Määttä i in. 2019, J. Fish Biol. · Moraga i in. 2015, Fish. Res. · CJFAS 2026')}`; },
  3: () => { UJECIE(3); return `<div class="czopki" style="top:250px" data-od=".3"><div class="tyt">Czopki w oku</div>
      <div class="w" data-od=".4">${I('oko').replace('<img', '<img style="width:58px;height:58px"')}Człowiek${kropki(['nieb', 'ziel', 'czer'])}</div>
      <div class="w" data-od="2.6">Płoć${kropki(['uv', 'nieb', 'ziel', 'czer'])}</div><small data-od="4.6">karaś złocisty też widzi ultrafiolet</small></div>${zr('Douglas 1986, J. Comp. Physiol. A (płoć) · Neumeyer 1985, 1992 (karaś złocisty)')}`; },
  4: () => { UJECIE(4); return `<div class="czopki" style="top:250px" data-od=".3"><div class="w" style="border:0" data-od=".3">Okoń · szczupak · sandacz${kropki(['ziel', 'czer'])}</div><small data-od="1.8">tylko 2 rodzaje czopków: zieleń i czerwień</small></div>
      <div class="karta" style="top:1200px" data-od="8.4">Sandacz: lusterko w oku<small data-od="10.0">w półmroku min. 2× lepiej niż szczupak</small></div>${zr('Jokela-Määttä i in. 2019, J. Fish Biol. 95: 200–213 (jeziora fińskie) · Cameron 1982, Vision Res.')}`; },
  5: () => { UJECIE(5); anim.push(g => { for (const e of document.querySelectorAll('.woda2 .sl > div')) e.style.height = (Number(e.dataset.h) * sm((g - T(5, Number(e.dataset.o))) / 1.2)).toFixed(1) + '%'; });
    return `<h1 style="top:250px" data-od=".3">Woda<br><span>zjada kolory</span></h1>${WODA(620, 1.6)}<div class="uwaga" style="top:1330px" data-od="2.2">jak głęboko dociera kolor ↓</div>${zr('absorpcja światła w wodzie (Wikipedia) · Jokela-Määttä i in. 2019 (jezioro brązowe: najdalej ok. 630 nm)')}`; },
  6: () => { UJECIE(6); return `<div class="chip" data-od=".4">BADANIA NA ŁOWISKACH</div>
      <div class="lista" style="top:880px" data-od="1.8">${R('przyneta', 'Okoń · 331 ryb', 'fluo i zwykłe gumy łowiły tak samo', 1.8)}${R('miejsce', 'Szczupak · Finlandia', 'kolor bez wpływu, liczył się rodzaj przynęty', 5.6)}${R('oko', 'Bass · Kanada', '6 kolorów gum – tyle samo brań', 10.0)}</div>
      ${zr('CJFAS 83 (2026), doi 10.1139/cjfas-2025-0084 · Fish. Manage. Ecol. 2026, doi 10.1111/fme.70090 · Moraga, Wilson, Cooke 2015, Fish. Res. 172')}`; },
  7: () => { UJECIE(7); return `<h1 style="top:250px" data-od="1.4">Kolor działa<br><span>przez kontrast</span></h1>
      <div class="chip" style="top:560px" data-od="3.2">JEZIORO ERIE · SANDACZ AMERYKAŃSKI</div>
      <div class="kafle" style="top:1010px">${KAFEL('Czysta', '#3f88b8', '#ffffff', 'białe', 5.0)}${KAFEL('Muł', '#8a6a3e', '#ffd400', 'żółte', 7.6)}${KAFEL('Glony', '#5f8a2e', '#151515', 'czarne', 9.2)}</div>
      ${zr('Nieman, Bruskotter, Braig, Gray 2020, J. Great Lakes Res. 46: 589–596')}`; },
  8: () => { UJECIE(8); return `<h1 style="top:250px" data-od="1.4">Najpierw<br><span>miejsce</span></h1>
      <div class="ikony rzad3" style="top:1130px">${IKO('miejsce', 'Miejsce', '', 2.4)}${IKO('przyneta', 'Przynęta', 'rodzaj', 3.6)}${IKO('kontrast', 'Kontrast', 'odcina się od tła', 6.0)}</div>${zr('Fish. Manage. Ecol. 2026 · Nieman i in. 2020 · Arlinghaus i in. 2017, Fish. Res.')}`; },
  9: () => { UJECIE(9); return `<h1 style="top:1040px" data-od=".4">Czy ryby słyszą<br><span>rozmowę?</span></h1>
      <div class="opis" style="top:1290px" data-od="3.0">Następny odcinek · obserwuj<br><span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
uruchom({ sceny: SC, liczba: 9, tytul: 'RYBIA NAUKA <b>#03</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: n => n > 1, dlugosc: n => D[n - 1],
  kadry: [[1, 1], [1, 6.5], [2, 4], [3, 3.5], [3, 6], [4, 3.5], [4, 11.5], [5, 8.5], [6, 7], [6, 12], [7, 10.5], [8, 7.5], [9, 4.5]] });
