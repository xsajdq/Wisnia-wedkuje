// FILM „Okoń spod lodu” – wersja testowa (scenariusz v2, hook A: atlas3d/scenariusze/okon_lod.md), bez lektora.
// Cały film to JEDNO ciągłe ujęcie w zimowym świecie (swiat_lod.js): kamera płynie po torze CAM(g) (g – czas ujęcia, s),
// pod lód i nad lód przechodzi przez przekrój lodu przy przerębli (płaszczyzna cięcia wsuwa się i wysuwa płynnie, nic nie „wyskakuje”).
// Czasy scen są szacunkowe (D) – po nagraniu lektora przypniemy do słów tylko chwile (napisy, start akcji), ruch zostaje w czasie rzeczywistym.
import { kam, postaw, okon3d, wedkarz3d, atak, zylka, babelki, mul, snieg, ustawObszar, ustawSufit, uruchom, TEREN, przekrojLodu, anim, sm, lerp, ujecie, wstaw, wskaz } from './silnik.js';
import { czerpak } from './rekwizyty.js';
import { ZIMOWE_JEZIORO, MIEJSCA, LOD_D, LOD_G } from './swiat_lod.js';

// ---------- czasy scen (s) ----------
const D = [4.5, 5, 6, 7, 8, 8, 5, 8, 8, 9, 4];
const S0 = [0]; for (const d of D) S0.push(S0[S0.length - 1] + d);   // S0[n-1] = start sceny n w ujęciu

// ---------- tor kamery: klucze [g, pozycja, cel], interpolacja Hermite'a (Catmull-Rom w czasie) – ciągła prędkość ----------
let KL = null;
function klucze(S, G) {
  const [sx, sz] = S, [gx, gz] = G;
  return [
    [0, [sx - 4.6, .95, sz + 1.3], [sx + .6, -.3, sz]],
    [4.3, [sx - 4.3, .9, sz + 1.2], [sx + .6, -.32, sz]],                       // 1: pół na pół – wędkarz nad jedną dziurą, za nim ławica pod lodem
    [6.3, [sx - .9, -.85, sz + .2], [sx + 3, -1.05, sz - .5]],         // 2: zejście pod lód
    [8.0, [sx + .3, -1, sz - .2], [sx + 2.4, -1.05, sz - .7]],
    [9.4, [sx + 1.2, -1, sz - .3], [sx + 3.2, -1.1, sz - .9]],
    [11.0, [gx - 3, -1, gz], [gx, -.6, gz]],                           // 3: przelot pod lodem do głównej przerębli i wynurzenie
    [11.6, [gx - 3, -.95, gz], [gx, -.5, gz]],
    [12.8, [gx - 4.2, 1.5, gz + .8], [gx + .6, .45, gz]],
    [15.3, [gx - 4, 1.45, gz + .7], [gx + .6, .45, gz]],
    [16.4, [gx - 2.6, 1, gz + .3], [gx, .1, gz]],                       // 4: zejście pod lód i przelot nad spadem
    [17.6, [gx - 2.2, -1.2, gz + .2], [gx + 1, -1.8, gz]],
    [18.6, [gx - 2.4, -1.2, gz + .6], [gx + 1, -2, gz]],
    [22.0, [gx - 2.5, -.6, gz + 6], [gx + 1, -2.4, gz - 1]],
    [23.8, [gx - 3, -1, gz], [gx, -.6, gz]],                           // 5: wynurzenie i widok z góry na rząd otworów
    [25.6, [gx - 4, 3, gz + 3], [gx, 0, gz]],
    [27.5, [gx - 7, 11, gz + 10], [gx + .5, 0, gz]],
    [30.2, [gx - 6.5, 10.5, gz + 9.5], [gx + .5, 0, gz]],
    [32.5, [gx - 2.6, 1.35, gz + 1.9], [gx + .3, .12, gz + .1]],               // 6: przy przerębli – sprzęt, czerpak
    [38.3, [gx - 2.4, 1.3, gz + 1.8], [gx + .3, .12, gz + .1]],
    [43.2, [gx - 1.6, .9, gz + 1], [gx + .3, .1, gz]],              // 7: przynęty (plansza)
    [45.5, [gx - 1.2, -1.6, gz + .8], [gx, -2.2, gz]],                 // 8: pod lód – prowadzenie mormyszki
    [47, [gx - 1.4, -2.2, gz + 1], [gx, -2.5, gz]],
    [53, [gx - 1.3, -2.2, gz + 1], [gx, -2.4, gz]],                    // 9: branie i hol
    [57, [gx - 1.4, -1, gz + 1], [gx, -.6, gz]],
    [59.4, [gx - 1.4, -1, gz + 1], [gx, -.5, gz]],
    [61.6, [gx - 3.6, 1.4, gz + 1.2], [gx + .5, .4, gz]],                   // 10: nad lód – przepisy
    [68.3, [gx - 3.7, 1.45, gz + 1.25], [gx + .5, .4, gz]],
    [72.5, [gx - 7, 12, gz + 11], [gx + .5, 0, gz + .5]],              // 11: odjazd w górę – rząd otworów (pętla do hooka)
  ];
}
const herm = (K, g, j) => {   // monotoniczna krzywa Hermite'a: między kluczami bez przestrzeleń (kamera nie przebija lodu), prędkość ciągła
  let i = 0; while (i < K.length - 2 && g > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], h = b[0] - a[0], u = Math.max(0, Math.min(1, (g - a[0]) / h));
  const nach = (p, q, k) => (q[j][k] - p[j][k]) / (q[0] - p[0]);
  const styczna = (m, k) => { if (m <= 0 || m >= K.length - 1) return 0; const d0 = nach(K[m - 1], K[m], k), d1 = nach(K[m], K[m + 1], k); return d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1); };
  const u2 = u * u, u3 = u2 * u;
  return a[j].map((v, k) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * styczna(i, k) + (-2 * u3 + 3 * u2) * b[j][k] + (u3 - u2) * h * styczna(i + 1, k));
};
const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 54];

// ---------- przekrój lodu: [przerębel, wsuwanie od–do, wysuwanie od–do]; kamera zawsze po stronie cięcia (zachód, patrzy na wschód) ----------
const KIER = -Math.PI / 2;   // kamera patrzy na +x
let CIECIA = [];
const ciecie = g => { for (const [[x, z], a, b, c, d] of CIECIA) if (g >= a && g <= d) {
  const off = g < b ? -8 * (1 - sm((g - a) / (b - a))) : g > c ? -8 * sm((g - c) / (d - c)) : 0; return { x: x + off, z, kier: KIER }; } return null; };

// ---------- świat i aktorzy (budowane tak samo w każdej scenie – ujęcie ciągłe) ----------
function UJECIE(n) {
  ZIMOWE_JEZIORO(); ujecie(S0[n - 1]);
  const S = MIEJSCA.samotna, G = MIEJSCA.glowna, [gx, gz] = G, [sx, sz] = S;
  KL = klucze(S, G);
  CIECIA = [[S, -1, 0, 7.0, 8.4], [G, 10.6, 11.6, 12.9, 13.9], [G, 15.5, 16.3, 17.7, 18.6], [G, 23.0, 23.9, 26.0, 27.0], [G, 43.4, 44.3, 45.6, 46.4], [G, 59.4, 60.3, 62.0, 63.0]];
  const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 54, sciezka: CAM });
  anim.push(g => przekrojLodu(ciecie(g)));
  ustawSufit(LOD_D);
  for (const [x, z] of [S, G]) { ustawObszar(x + 2, z); babelki(26, LOD_D); mul(160); }
  ustawObszar(gx, gz); snieg();
  // wędkarze: siedzą przy przerębli, twarzą do kamery (na zachód); szczytówka nad otworem
  const usiadz = (w, [hx, hz]) => { w.rotation.set(0, KIER, 0); w.updateMatrixWorld(true); const tip = w.userData.postac.czubek(); w.position.x += hx - tip.x; w.position.z += hz - tip.z; return w; };
  const w1 = usiadz(postaw(wedkarz3d(1.9, { zima: true, siedzi: true, dlWedki: .3, kierunek: KIER, st: { mina: 'skupiony' } }), sx + 1.6, LOD_G, sz), S);
  const w2 = usiadz(postaw(wedkarz3d(1.9, { zima: true, siedzi: true, dlWedki: .3, kierunek: KIER, st: { mina: 'skupiony' } }), gx + 1.6, LOD_G, gz), G);
  postaw(wedkarz3d(1.9, { zima: true, kierunek: Math.PI / 2, st: { mina: 'skupiony' } }), MIEJSCA.druga[0] - 1.2, LOD_G, MIEJSCA.druga[1]);   // druga osoba w oddali (≥ 10 m)
  // hook: mormyszka nad dnem pod samotną przeręblą, kiwok stoi – nic nie bierze
  const yS = TEREN(sx, sz) + .25;
  zylka(w1, g => [sx, yS + .03 * Math.sin(g * 6) * sm(g - 1), sz], false, { typ: 'mormyszka', dl: .1, ochotka: 3 });
  // ŁAWICA: w hooku przepływa kilka metrów za samotną przeręblą, potem wzdłuż półki do spadu przy głównej przerębli i tam krąży
  const lawica = g => {
    if (g < 9.5) return [sx + 3.2, -1.0, lerp(sz + 5, sz - 4, sm(g / 9.5) * .6 + g / 9.5 * .4)];
    if (g < 17) { const u = sm((g - 9.5) / 7.5); return [lerp(sx + 3.2, gx + 1.2, u), lerp(-1.0, -2.0, u), lerp(sz - 4, gz + 1, u)]; }
    const a = (g - 17) * .25; return [gx + 1.2 + 1.3 * Math.cos(a) - 1.3, -2.0 + .15 * Math.sin(a * 1.7), gz + 1 + 1.6 * Math.sin(a)]; };
  for (let i = 0; i < 8; i++) { const ox = ((i * 37) % 7 - 3) * .22, oy = ((i * 13) % 5 - 2) * .12, oz = ((i * 29) % 9 - 4) * .2;
    const r = postaw(okon3d(.26 + (i % 3) * .03, { mina: 'czujny' }), sx, -1, sz);
    r.userData.ruch = g => { const [x, y, z] = lawica(g - i * .12); return { x: x + ox + .06 * Math.sin(g * 1.3 + i), y: y + oy, z: z + oz }; }; }
  // scena 2: duży okoń przepływa przed kamerą
  const duzy = postaw(okon3d(.5, { mina: 'czujny' }), sx + 1.8, -1, sz - .6);
  duzy.userData.ruch = g => ({ x: sx + .6 + .5 * (g - 4.5), y: -1.02 + .04 * Math.sin(g * 1.5), z: sz - .6 - .05 * (g - 4.5) });
  // scena 8–9: prowadzenie mormyszki pod główną przeręblą i atak okonia w pauzie (przynęta kończy w pysku), potem hol pod otwór
  const B = TEREN(gx, gz) + .12, t8 = S0[7], ts = S0[8] + .9;
  const mY = g => { if (g < t8 + .5) return LOD_D - .3;
    if (g < t8 + 3) return lerp(LOD_D - .3, B, sm((g - t8 - .5) / 2.5));                                                      // opad do dna
    if (g < t8 + 3.7) return B;                                                                                             // dno
    if (g < t8 + 6.3) return B + .6 * sm((g - t8 - 3.7) / 2.6) + .018 * Math.sin(g * 38) * (1 - sm((g - t8 - 6.1) / .2));  // unoszenie z drżeniem
    return B + .6; };                                                                                                       // pauza (tu branie)
  const atakujacy = postaw(okon3d(.34, { mina: 'czujny' }), gx + 1.5, B + .5, gz + .6);
  atak(w2, atakujacy, g => [gx, mY(g), gz], { ts, typ: 'mormyszka', dl: .1, przyneta: { ochotka: 3 }, odleglosc: .16, zryw: .14, sledz: .55,
    potem: g => { const u = sm((g - ts - .6) / 3.5); return [lerp(gx + .3, gx + .15, u), lerp(B + .55, LOD_D - .35, u), lerp(gz + .2, gz, u)]; }, walkaDo: 3.5 });
  // sprzęt przy głównej przerębli: czerpak i (żartem) kuchenny cedzak leżą na lodzie
  wstaw(czerpak(), gx - .32, gz + .34, { y: LOD_G + .014, rot: 2.3, cienie: false });
  wstaw(czerpak({ kuchenny: true }), gx - .5, gz - .3, { y: LOD_G + .016, rot: -2.6, cienie: false });
  return { S, G, B };
}

// ---------- napisy ----------
const LI = (el, top = 1400, od = .3) => `<div class="lista" style="top:${top}px">${el.map(([t, kl = ''], i) => `<div class="karta ${kl}" data-od="${(od + i * .5).toFixed(2)}">${t}</div>`).join('')}</div>`;
const IK = (el, top = 1100, od = .3) => `<div class="ikony" style="top:${top}px">${el.map(([i, t, kl = ''], k) => `<div class="${kl}" data-od="${(od + k * .4).toFixed(2)}"><i>${i}</i>${t}</div>`).join('')}</div>`;
const SC = {
  1: () => { UJECIE(1); return `<div class="pyt" style="top:1380px" data-od=".2">JEDNA DZIURA<br>= ZERO BRAŃ?</div>`; },
  2: () => { UJECIE(2); return `<div class="tytulowa" data-od=".6"><h2>OKOŃ<br><span>SPOD LODU</span></h2></div>`; },
  3: () => { UJECIE(3); return IK([['⛸️', 'kolce'], ['🦺', 'kamizelka'], ['👥', 'nie sam']], 1180, 3.4) + `<div class="karta z" style="top:1520px" data-od="4.2">Bezpieczeństwo na lodzie<small>zobacz też osobny film na moim profilu</small></div>`; },
  4: () => { const { G } = UJECIE(4); wskaz('spad', G[0] + 1.2, -2.2, G[1], 0, -120, 'z', 3.6); wskaz('resztki roślin', -17, -1.2, -2, 0, -120, 'z', 4.4);
    return LI([['spady'], ['górki'], ['resztki roślin']], 1400, 3.4) + `<div class="karta" style="top:1600px" data-od="5.2">pierwszy lód: płycej → środek zimy: głębiej</div>`; },
  5: () => { UJECIE(5); return `<div class="karta z" style="top:1180px" data-od="4">kilka otworów, chodź między nimi</div><div class="licz" data-od="5"><span>1 głębokość</span><span>2 tempo</span><span class="p">3 przynęta / otwór</span></div>`; },
  6: () => { UJECIE(6); return LI([['krótka wędka + kiwok'], ['cienka żyłka'], ['czerpak <small>(albo cedzak z kuchni 😉)</small>', 'z']], 1300, 1.5); },
  7: () => { UJECIE(7); return `<div class="lure" style="top:1150px"><div data-od=".3"><img src="img_lod/mormyszka_ochotka.png">mormyszka + ochotka</div><div data-od="1.2"><img src="img_lod/blaszka.png">blaszka</div><div data-od="2.1"><img src="img_lod/splawik.png">spławik</div></div>`; },
  8: () => { UJECIE(8); return `<div class="licz" style="top:1450px" data-od="2"><span>dno</span><span>drżenie</span><span class="p">PAUZA</span></div><div class="karta" style="top:1600px" data-od="5">sprawdzaj kolejne warstwy wody</div>`; },
  9: () => { UJECIE(9); return LI([['krótkie zacięcie', 'z'], ['napięta żyłka'], ['złowiłeś? zostań – stado blisko']], 1380, 1.2); },
  10: () => { UJECIE(10); return `<div class="przep" data-od="2.6"><h3>Przepisy <span>zależą od łowiska</span></h3><div>🌙 nocą spod lodu – <b>zakaz</b></div><div>🐟 bez ryby jako przynęty</div><div>🎣 liczba wędek wg regulaminu</div><div>📏 wymiar okonia na wodach PZW: <b>18–25 cm</b> (zależnie od okręgu)</div><div style="font-size:32px;margin-top:14px">Zawsze sprawdź regulamin i zezwolenie na konkretną wodę.</div></div>`; },
  11: () => { UJECIE(11); return `<div class="cta" data-od=".4">ZAPISZ<br><span>przed wyjazdem na lód</span></div><div class="opis" style="top:1500px;text-align:center" data-od="1.4">obserwuj @wisnia_wedkuje</div>`; },
};
uruchom({ sceny: SC, liczba: 11, tytul: 'OKOŃ <b>SPOD LODU</b>', ruchRzeczywisty: true, ciagla: n => n > 1, dlugosc: n => D[n - 1],
  kadry: [[1, 3], [2, 3.5], [3, 4.5], [4, 5], [5, 6], [6, 4], [7, 3], [8, 5.5], [9, 1.5], [10, 5], [11, 3]] });
