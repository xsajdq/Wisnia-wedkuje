// FILM „Okoń spod lodu” – wersja testowa (scenariusz v2, hook A: atlas3d/scenariusze/okon_lod.md), bez lektora.
// Cały film to JEDNO ciągłe ujęcie w zimowym świecie (swiat_lod.js): kamera płynie po torze CAM(g) (g – czas ujęcia, s),
// pod lód i nad lód przechodzi przez przekrój lodu przy przerębli (płaszczyzna cięcia wsuwa się i wysuwa płynnie, nic nie „wyskakuje”).
// Czasy scen są szacunkowe (D) – po nagraniu lektora przypniemy do słów tylko chwile (napisy, start akcji), ruch zostaje w czasie rzeczywistym.
import { THREE, add, NOINK, kam, postaw, okon3d, wedkarz3d, atak, zylka, babelki, mul, snieg, ustawObszar, ustawSufit, uruchom, TEREN, przekrojLodu, przekrojGl, anim, sm, lerp, ujecie, wstaw, wskaz, tnijZLodem } from './silnik.js';
import { czerpak, skrzynka, swider } from './rekwizyty.js';
import { ZIMOWE_JEZIORO, MIEJSCA, LOD_D, LOD_G } from './swiat_lod.js';

// ---------- czasy scen (s) ----------
const D_STARE = [4.5, 5, 6, 7, 8, 8, 24, 13, 8, 9, 4];   // czasy, pod które ustawiono klucze kamery i przekroje
const D = [5.2, 5, 7, 7.2, 8, 8, 24, 13, 8, 9, 4];   // pod lektora (×1,10): sceny 1, 3 i 4 dłuższe
const S0_STARE = [0]; for (const d of D_STARE) S0_STARE.push(S0_STARE[S0_STARE.length - 1] + d);   // scena 8: szukanie dna kiwokiem (przekrój lodu)   // scena 7: prowadzenie trzech przynęt pod lodem (blaszka, balanser, diabełek)
const S0 = [0]; for (const d of D) S0.push(S0[S0.length - 1] + d);   // S0[n-1] = start sceny n w ujęciu
// stary czas ujęcia → nowy: chwila w scenie n przesuwa się o tyle, o ile wydłużyły się sceny przed nią (wydłużenie = dłuższy koniec sceny)
const PT = t => { let n = 0; while (n < D_STARE.length - 1 && t >= S0_STARE[n + 1]) n++; return t + S0[n] - S0_STARE[n]; };

// ---------- tor kamery: klucze [g, pozycja, cel], interpolacja Hermite'a (Catmull-Rom w czasie) – ciągła prędkość ----------
let KL = null;
function klucze(S, G, rb, D, rd) {   // rb, rd: przynęta w spoczynku (10 cm nad dnem) pod główną przeręblą i u drugiego wędkarza
  const [sx, sz] = S, [gx, gz] = G, [dx, dz] = D;
  return [
    [PT(0), [sx - .8, .44, sz + .32], [sx + .15, .24, sz]],                   // 1: start z bliska na nieruchomym kiwoku…
    [PT(1.1), [sx - 1, .48, sz + .38], [sx + .2, .2, sz]],
    [PT(3.3), [sx - 4.4, .92, sz + 1.25], [sx + .6, -.3, sz]],              // …i szybki odjazd: pół na pół, za nim ławica pod lodem
    [PT(4.3), [sx - 4.3, .9, sz + 1.2], [sx + .6, -.32, sz]],                       // 1: pół na pół – wędkarz nad jedną dziurą, za nim ławica pod lodem
    [PT(6.3), [sx - .9, -.85, sz + .2], [sx + 3, -1.05, sz - .5]],         // 2: zejście pod lód
    [PT(8.0), [sx + .3, -1, sz - .2], [sx + 2.4, -1.05, sz - .7]],
    [PT(9.4), [sx + 1.2, -1, sz - .3], [sx + 3.2, -1.1, sz - .9]],
    [PT(11.0), [gx - 3, -1, gz], [gx, -.6, gz]],                           // 3: przelot pod lodem do głównej przerębli i wynurzenie
    [PT(11.6), [gx - 3, -.95, gz], [gx, -.5, gz]],
    [PT(12.8), [gx - 4.2, 1.5, gz + .8], [gx + .6, .45, gz]],
    [PT(15.3), [gx - 4, 1.45, gz + .7], [gx + .6, .45, gz]],
    [PT(16.4), [gx - 2.6, 1, gz + .3], [gx, .1, gz]],                       // 4: zejście pod lód i przelot nad spadem
    [PT(17.6), [gx - 2.2, -1.2, gz + .2], [gx + 1, -1.8, gz]],
    [PT(18.6), [gx - 2.4, -1.2, gz + .6], [gx + 1, -2, gz]],
    [PT(22.0), [gx - 2.5, -.6, gz + 6], [gx + 1, -2.4, gz - 1]],
    [PT(23.8), [gx - 3, -1, gz], [gx, -.6, gz]],                           // 5: wynurzenie i widok z góry na rząd otworów
    [PT(25.6), [gx - 4, 3, gz + 3], [gx, 0, gz]],
    [PT(27.5), [gx - 7, 11, gz + 10], [gx + .5, 0, gz]],
    [PT(30.2), [gx - 6.5, 10.5, gz + 9.5], [gx + .5, 0, gz]],
    [PT(32.5), [gx + .5, 1.25, gz + 2.9], [gx + .6, .3, gz]],               // 6: przy przerębli – sprzęt, czerpak
    [PT(38.3), [gx + .3, 1.2, gz + 2.7], [gx + .5, .28, gz]],
    [PT(40), [dx - 1.9, 1.25, dz + .5], [dx + .2, .15, dz]],                // 7: przelot nad lodem do drugiego wędkarza (płaska półka)
    [PT(41.4), [dx - 1.15, rd + .32, dz + .35], [dx, rd - .02, dz]],        // pod lód: z boku i lekko z góry – widać przynętę, jej cień i równe dno 10 cm niżej
    [PT(61.9), [dx - 1.2, rd + .34, dz + .37], [dx, rd - .02, dz]],
    [PT(64.4), [dx + .2, -.45, dz + 3], [dx, -.45, dz]],                     // 8: przekrój przy drugim wędkarzu – kiwok nad lodem i mormyszka przy dnie w jednym kadrze
    [PT(64.9), [dx + .2, -.45, dz + 3], [dx, -.45, dz]],
    [PT(65.9), [dx + .12, .78, dz + .9], [dx, .64, dz]],                     // zbliżenie kiwoka: dotyk dna – kiwok się prostuje, żyłka luźna; podwinięcie – znów ugięty
    [PT(68.5), [dx + .12, .78, dz + .92], [dx, .64, dz]],
    [PT(70.2), [dx + .1, rd + .32, dz + 1.1], [dx + .02, rd, dz]],           // mormyszka przy dnie: kiwanie
    [PT(71.9), [dx + .1, rd + .32, dz + 1.1], [dx + .02, rd, dz]],
    [PT(74.5), [dx + .1, rd + .55, dz + 1.15], [dx + .02, rd + .35, dz]],    // wyżej nad dnem
    [PT(76.6), [dx + .1, rd + .55, dz + 1.17], [dx + .02, rd + .35, dz]],    // 9: branie i hol
    [PT(78.6), [dx - 1.3, -.75, dz + .9], [dx, -.5, dz]],
    [PT(80.4), [dx - 2.2, .25, dz + 1.1], [dx + .2, -.1, dz]],               // okoń pod otworem – kamera od razu wyjeżdża w górę (pół na pół)
    [PT(82.4), [dx - 3.6, 1.4, dz + 1.2], [dx + .5, .4, dz]],               // 10: nad lód – przepisy
    [PT(92.3), [dx - 3.7, 1.45, dz + 1.25], [dx + .5, .4, dz]],
    [PT(96.5), [gx - 7, 12, gz + 11], [gx + .5, 0, gz + .5]],              // 11: odjazd w górę – rząd otworów (pętla do hooka)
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
const ciecie = g => { for (const [[x, z], a, b, c, d, k = KIER] of CIECIA) if (g >= a && g <= d) {   /* k: kierunek patrzenia kamery (domyślnie na wschód) */
  return { x, z, kier: k, gl: przekrojGl(g, a, b, c, d) }; } return null; };

// ---------- świat i aktorzy (budowane tak samo w każdej scenie – ujęcie ciągłe) ----------
function UJECIE(n) {
  ZIMOWE_JEZIORO(); ujecie(S0[n - 1]);
  const S = MIEJSCA.samotna, G = MIEJSCA.glowna, [gx, gz] = G, [sx, sz] = S;
  KL = klucze(S, G, TEREN(G[0], G[1]) + .10, MIEJSCA.druga, TEREN(MIEJSCA.druga[0], MIEJSCA.druga[1]) + .10);
  CIECIA = [[S, -1, 0, PT(7.0), PT(8.4)], [G, PT(10.6), PT(11.6), PT(12.9), PT(13.9)], [G, PT(15.5), PT(16.3), PT(17.7), PT(18.6)], [G, PT(23.0), PT(23.9), PT(26.0), PT(27.0)], [MIEJSCA.druga, PT(39.5), PT(40.3), PT(41.5), PT(42.4)], [MIEJSCA.druga, PT(62.3), PT(63.3), PT(72.2), PT(73.2), 0], [MIEJSCA.druga, PT(78.9), PT(79.7), PT(81.6), PT(82.6)]];
  const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 54, sciezka: CAM });
  anim.push(g => przekrojLodu(ciecie(g)));
  ustawSufit(LOD_D);
  for (const [x, z] of [S, G]) { ustawObszar(x + 2, z); babelki(26, LOD_D); mul(160); }
  ustawObszar(gx, gz); snieg();
  // wędkarze: siedzą przy przerębli, twarzą do kamery (na zachód); szczytówka nad otworem
  // wędkarz siedzi na sześciokątnej skrzynce, wędka podlodowa nisko w stronę przerębli, kiwok nad otworem (żyłka pionowo w dół)
  const PODLOD = () => ({ mina: 'skupiony', korba: true, obrotyKorby: 0, ulozP: 'gora', ulozL: 'gw', chwytL: .9, chwytP: .95,   /* dłonie wg zasad: prawa – kciuk na rączce u góry, lewa – kciuk skośnie na gałce korbki */ chwytWedki: [-.04, .43, .24], kierWedki: [-.05, -.16, 1] });   /* wędka prawie poziomo: wędkarz siedzi ok. 0,9 m od przerębli, kiwok pionowo nad otworem */
  const usiadz = (w, [hx, hz]) => { w.rotation.set(0, KIER, 0); const P = w.userData.postac; for (let t = 0; t <= 4; t += .05) P.anim(t, P.st);   /* poza ustalona przed pomiarem */
    w.updateMatrixWorld(true); const tip = P.czubek(); w.position.x += hx - tip.x; w.position.z += hz - tip.z;
    const sk = skrzynka(); sk.rotation.y = KIER; wstaw(sk, w.position.x + .08, w.position.z, { y: LOD_G, cienie: false });   /* skrzynka pod siedzeniem (za stopami) */
    wstaw(tnijZLodem(swider()), w.position.x + .05, w.position.z + .75, { y: LOD_G, rot: .25, cienie: false });   /* świder leży obok – otwory skądś się wzięły */
    return w; };
  const w1 = usiadz(postaw(wedkarz3d(1.9, { zima: true, siedzi: true, dlWedki: .3, kiwok: true, kierunek: KIER, st: PODLOD() }), sx + 1.6, LOD_G, sz), S);
  const w2 = usiadz(postaw(wedkarz3d(1.9, { zima: true, siedzi: true, dlWedki: .3, kiwok: true, kierunek: KIER, st: PODLOD() }), gx + 1.6, LOD_G, gz), G);
  const D = MIEJSCA.druga, [dx, dz] = D;   /* drugi wędkarz: płaska półka – pokaz prowadzenia przynęt (dno równe, przynęty nie wchodzą w grunt) */
  const wD = usiadz(postaw(wedkarz3d(1.9, { zima: true, siedzi: true, dlWedki: .3, kiwok: true, kierunek: KIER, st: PODLOD() }), dx + 1.6, LOD_G, dz), D);
  // hook: mormyszka nad dnem pod samotną przeręblą, kiwok stoi – nic nie bierze
  const yS = TEREN(sx, sz) + .25;
  zylka(w1, g => [sx, yS + .03 * Math.sin(g * 6) * sm(g - 1), sz], false, { typ: 'mormyszka', dl: .1, ochotka: 3 });
  // ŁAWICA: w hooku przepływa kilka metrów za samotną przeręblą, potem wzdłuż półki do spadu przy głównej przerębli i tam krąży
  const lawica = g => {
    const T1 = PT(9.5), T2 = PT(17); if (g < T1) return [sx + 3.2, -1.0, lerp(sz + 5, sz - 4, sm(g / T1) * .6 + g / T1 * .4)];
    if (g < T2) { const u = sm((g - T1) / (T2 - T1)); return [lerp(sx + 3.2, gx + 1.2, u), lerp(-1.0, -2.0, u), lerp(sz - 4, gz + 1, u)]; }
    const a = (g - T2) * .25; return [gx + 1.2 + .6 * (Math.cos(a) - 1) + 1.4 * sm((g - T2) / 3), -2.0 + .15 * Math.sin(a * 1.7), gz + 1 + 1.3 * Math.sin(a)]; };   /* krąg nad spadem (głębiej), wejście w krąg płynne */
  for (let i = 0; i < 8; i++) { const ox = ((i * 37) % 7 - 3) * .22, oy = ((i * 13) % 5 - 2) * .12, oz = ((i * 29) % 9 - 4) * .2;
    const r = postaw(okon3d(.26 + (i % 3) * .03, { mina: 'czujny' }), sx, -1, sz);
    r.userData.ruch = g => { const [x, y, z] = lawica(g - i * .12), X = x + ox + .06 * Math.sin(g * 1.3 + i), Z = z + oz; return { x: X, y: Math.max(y + oy, TEREN(X, Z) + .32), z: Z }; }; }   /* nad dnem płynnie (bez podbijania przez kolizję) */
  // scena 2: duży okoń przepływa przed kamerą
  const duzy = postaw(okon3d(.5, { mina: 'czujny' }), sx + 1.8, -1, sz - .6);
  duzy.userData.ruch = g => ({ x: sx + .6 + .5 * (g - S0[1]), y: -1.02 + .04 * Math.sin(g * 1.5), z: sz - .6 - .05 * (g - S0[1]) });
  // PRZYNĘTY POD LODEM – zawsze spoczywają ok. 10 cm nad dnem. Pokaz trzech przynęt u DRUGIEGO wędkarza na płaskim dnie (RD), mormyszka u głównego (R).
  const B = TEREN(gx, gz), R = B + .10, GORA = LOD_D - .3, t7 = S0[6], t8 = S0[7], ts = S0[8] + .8, RD = TEREN(dx, dz) + .10;
  const cykl = (g, od, T) => ((g - od) % T + T) % T;
  const zestaw = (P, praca, odPoczatku = false) => g => { if (g < P[1]) return [dx, odPoczatku ? RD : lerp(GORA, RD, sm((g - P[0]) / (P[1] - P[0]))), dz]; if (g <= P[2]) return praca(g);
    const p0 = praca(P[2]), k = sm((g - P[2]) / (P[3] - P[2])); return [lerp(p0[0], dx, k), lerp(p0[1], GORA, k), lerp(p0[2], dz, k)]; };   /* wyciąganie od bieżącej pozycji – bez skoku */
  // BLASZKA podlodowa: płynne podbicie ok. 25 cm, opad z trzepotaniem – odchodzi łukiem w bok od osi przerębli i wraca, pauza
  const BL = [t7 + .5, t7 + 2.8, t7 + 7.9, t7 + 8.7], blT = 2.6;
  const blaszka = zestaw(BL, g => { const u = cykl(g, BL[1], blT); if (u < .35) return [dx, RD + .25 * sm(u / .35), dz];
    const v = (u - .35) / .65; return [dx + .18 * Math.sin(Math.PI * Math.min(1, v * 1.25)), RD + .25 * (1 - sm(Math.min(1, v * 1.3))), dz]; }, true);   /* wisi od początku filmu */
  zylka(wD, blaszka, false, { typ: 'blaszka', dl: .16, otwor: D, okno: g => g <= BL[3] + .05,
    stan: g => { const u = cykl(g, BL[1], blT); return { opad: g > BL[1] && g < BL[2] && u > .35 && u < 1.2 ? 1 : 0 }; } });
  // BALANSER (poziomka): szarpnięcie w górę – idzie prawie pionowo (ok. 25 cm), potem opada po skosie i kręci szerokie ósemki pod przeręblą, wraca na oś, pauza
  const BA = [t7 + 8.9, t7 + 10.4, t7 + 15.9, t7 + 16.7], baT = 3.4;
  const balanser = zestaw(BA, g => { const u = cykl(g, BA[1], baT); if (u < .25) return [dx, RD + .25 * sm(u / .25), dz];
    if (u < 2.3) { const w = (u - .25) / 2.05, A = .42 * Math.pow(Math.sin(Math.PI * w), .7);
      return [dx + A * Math.sin(2 * Math.PI * w), RD + .25 * (1 - sm(w * 1.5)) + .04 * Math.sin(Math.PI * w), dz + A * .6 * Math.sin(4 * Math.PI * w)]; }
    return [dx, RD, dz]; });
  zylka(wD, balanser, false, { typ: 'poziomka', dl: .2, otwor: D, okno: g => g >= BA[0] - .05 && g <= BA[3] + .05,
    stan: g => { const u = cykl(g, BA[1], baT); return { podbicie: g > BA[1] && g < BA[2] && u > .2 && u < 2.3 ? Math.sin(Math.PI * (u - .2) / 2.1) : 0 }; } });
  // DIABEŁEK: szybkie drobne drgania (ok. 5 na sekundę) przy powolnym unoszeniu ok. 40 cm, pauza u góry, powrót
  const DI = [t7 + 16.9, t7 + 18.3, t7 + 23.2, t7 + 23.9], diT = 3.6;
  const diabelek = zestaw(DI, g => { const u = cykl(g, DI[1], diT); if (u < 2.4) return [dx, RD + .4 * sm(u / 2.4) + .012 * Math.sin(2 * Math.PI * 5 * g), dz];
    if (u < 3) return [dx, RD + .4, dz]; return [dx, RD + .4 * (1 - sm((u - 3) / .6)), dz]; });
  zylka(wD, diabelek, false, { typ: 'diabelek', dl: .12, otwor: D, okno: g => g >= DI[0] - .05 && g <= DI[3] + .05 });
  // cień przynęty na dnie (pod lodem światło z przerębli pada z góry): pokazuje, że przynęta wisi ok. 10 cm nad dnem; im wyżej, tym słabszy i szerszy
  const cien = (tor, okno) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.05, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1d2a22', transparent: true, opacity: .35, depthWrite: false }));
    m.layers.set(NOINK); add(m, dx, TEREN(dx, dz) + .006, dz);
    anim.push(g => { const v = okno(g); m.visible = v; if (!v) return; const [x, y, z] = tor(g), yb = TEREN(x, z), h = Math.max(0, y - yb);
      m.position.set(x, yb + .006, z); m.scale.setScalar(1 + h * 2.5); m.material.opacity = .4 * Math.max(0, 1 - h / .8); }); };
  cien(blaszka, g => g <= BL[3]); cien(balanser, g => g >= BA[0] && g <= BA[3]); cien(diabelek, g => g >= DI[0] && g <= DI[3]);
  const yDemo = g => g <= BL[3] ? blaszka(g)[1] : g <= BA[3] ? balanser(g)[1] : diabelek(g)[1];
  // główny wędkarz: do sceny 8 trzyma mormyszkę w spoczynku 10 cm nad dnem (żyłka widoczna nad lodem), przed sceną 8 wyciąga ją (kamera daleko)
  zylka(w2, [gx, R, gz], false, { typ: 'mormyszka', dl: .12, ochotka: 3, otwor: G });   /* główny wędkarz łowi na mormyszkę cały czas */
  // MORMYSZKA z ochotką (scena 8): opad do 10 cm nad dnem, krótka pauza, unoszenie z drobnym drżeniem, pauza – w pauzie branie (scena 9)
  // MORMYSZKA – szukanie dna (scena 8): opad z napiętą żyłką (kiwok ugięty) → dotyk dna: kiwok się prostuje, żyłka łapie luz → podwinięcie 5–10 cm
  // (kiwok znów ugięty) → kiwanie góra-dół przy dnie → brak brań: wyżej nad dnem (ryby mogą stać wyżej) → pauza, w niej branie (scena 9)
  const BD = TEREN(dx, dz), DNO = BD + .02, F = { opad: [t8 + .8, t8 + 3.6], lezy: t8 + 5.6, podwin: t8 + 6.2, kiwaj: t8 + 9.4, wyzej: t8 + 12.2 };
  const mY = g => { if (g < F.opad[0]) return GORA;
    if (g < F.opad[1]) return lerp(GORA, DNO, sm((g - F.opad[0]) / (F.opad[1] - F.opad[0])));
    if (g < F.lezy) return DNO;
    if (g < F.podwin) return lerp(DNO, RD, sm((g - F.lezy) / (F.podwin - F.lezy)));
    if (g < F.kiwaj) return RD + .03 * Math.sin(2 * Math.PI * 2.4 * (g - F.podwin)) + .006 * Math.sin(g * 40);
    if (g < F.wyzej) return RD + .45 * sm((g - F.kiwaj) / (F.wyzej - F.kiwaj)) + .01 * Math.sin(g * 36);
    return RD + .45; };
  cien(g => [dx, mY(g), dz], g => g >= t8 && g < ts);
  const luzM = g => sm((g - F.opad[1]) / .3) * (1 - sm((g - F.lezy) / .35));   /* luz żyłki: tylko gdy mormyszka leży na dnie */
  anim.push(g => { const st = wD.userData.postac.st, uD = cykl(g, DI[1], diT);
    const drz = (g > DI[1] && g < DI[2] && uD < 2.4) || (g > F.podwin && g < F.wyzej) ? 1 : 0;   /* mormyszka i diabełek: drobne drgania widać na kiwoku */
    const dno = luzM(g);   /* mormyszka na dnie: kiwok się prostuje */
    const bran = sm((g - ts + .35) / .2) * (1 - sm((g - ts - .1) / .1));                           /* branie w pauzie: kiwok się unosi (prostuje) */
    const hol = sm((g - ts - .15) / .3);
    st.kiwokDrz = drz * (1 - hol); st.kiwok = lerp(.65 - .55 * Math.max(bran, dno), 1.25, hol);
    const dy = Math.max(-.02, Math.min(.12, ((g < t8 ? yDemo(g) : mY(g)) - RD) * .25)) + .012 * drz * Math.sin(2 * Math.PI * 2.4 * g);   /* nadgarstek: podbicie przynęty = uniesienie szczytówki */
    st.kierWedki = [-.05, -.16 + dy, 1]; st.obrotyKorby = g > ts + .4 && g < ts + 3.2 ? 1.1 : 0; });
  const atakujacy = postaw(okon3d(.34, { mina: 'czujny' }), dx + 1.5, RD + .4, dz + .6);
  atak(wD, atakujacy, g => [dx, mY(g), dz], { ts, typ: 'mormyszka', dl: .12, przyneta: { ochotka: 3, otwor: D, okno: g => g >= t8, luz: luzM, skala: g => 1 + sm((g - t8 - .3) / .6) * (1 - sm((g - t8 - 2.8) / .5)) },   /* w przekroju (z daleka) mormyszka 2× większa, przy zbliżeniu wraca */ odleglosc: .16, zryw: .14, sledz: .55, zasadzka: [dx + 1.7, RD + .25, dz + .9], od: t8 + 10.5, dojscie: 1.6,   /* czeka z boku, podpływa przy pracy mormyszki */
    potem: g => { const u = sm((g - ts - .6) / 2.4); return [lerp(dx + .3, dx + .15, u), lerp(RD + .45, LOD_D - .35, u), lerp(dz + .2, dz, u)]; }, walkaDo: 2.4 });
  // sprzęt przy głównej przerębli: czerpak i (żartem) kuchenny cedzak leżą na lodzie
  wstaw(tnijZLodem(czerpak()), gx - .32, gz + .34, { y: LOD_G + .014, rot: 2.3, cienie: false });
  wstaw(tnijZLodem(czerpak({ kuchenny: true })), gx - .5, gz - .3, { y: LOD_G + .016, rot: -2.6, cienie: false });
  return { S, G, B, D, BD: TEREN(dx, dz) };
}

// ---------- napisy ----------
const LI = (el, top = 1400, od = .3) => `<div class="lista" style="top:${top}px">${el.map(([t, kl = ''], i) => `<div class="karta ${kl}" data-od="${(od + i * .5).toFixed(2)}">${t}</div>`).join('')}</div>`;
const IK = (el, top = 1100, od = .3) => `<div class="ikony" style="top:${top}px">${el.map(([i, t, kl = '', odK], k) => `<div class="${kl}" data-od="${(odK ?? od + k * .4).toFixed(2)}"><img src="/atlas3d/ikony/${i}.svg">${t}</div>`).join('')}</div>`;   // własne ikony SVG (bez emoji)
const SC = {
  1: () => { UJECIE(1); return `<div class="pyt" style="top:1380px" data-od=".2">JEDNA DZIURA<br>= ZERO BRAŃ?</div>`; },
  2: () => { UJECIE(2); return `<div class="tytulowa" data-od=".6"><h2>OKOŃ<br><span>SPOD LODU</span></h2></div>`; },
  3: () => { UJECIE(3); return IK([['kolce', 'kolce', '', 2.3], ['kamizelka', 'kamizelka', '', 2.8]], 1180) + `<div class="karta c" style="top:1520px" data-od="3.7">Szczegóły: poprzedni film<small>o bezpieczeństwie na lodzie</small></div>`; },
  4: () => { const { G } = UJECIE(4); wskaz('spad', G[0] + 1.2, -2.2, G[1], 0, -120, 'z', 3.6); wskaz('resztki roślin', -17, -1.2, -2, 0, -120, 'z', 4.4);
    return LI([['spady'], ['górki'], ['resztki roślin']], 1400, 3.4) + `<div class="karta" style="top:1600px" data-od="5.2">pierwszy lód: płycej → środek zimy: głębiej</div>`; },
  5: () => { UJECIE(5); return `<div class="karta z" style="top:1180px" data-od="4">kilka otworów, chodź między nimi</div><div class="licz" data-od="5"><span>1 głębokość</span><span>2 tempo</span><span class="p">3 przynęta / otwór</span></div>`; },
  6: () => { UJECIE(6); return LI([['krótka wędka + kiwok'], ['cienka żyłka'], ['czerpak <small>(albo cedzak z kuchni 😉)</small>', 'z']], 1300, 1.5); },
  7: () => { const { D, BD } = UJECIE(7); wskaz('10 cm nad dnem', D[0] + .25, BD + .1, D[1], 60, 90, 'z', 3.4, 23);
    const K = (t, s, od, doT) => `<div class="karta" style="top:1380px" data-od="${od}" data-do="${doT}">${t}<small>${s}</small></div>`;
    return K('BLASZKA', 'podbicie 20–30 cm → opad z trzepotaniem, odchodzi w bok i wraca → pauza', 3.2, 8.6)
      + K('BALANSER', 'szarpnięcie w górę → opad po skosie i szerokie ósemki → pauza', 10.3, 16.6)
      + K('DIABEŁEK', 'szybkie drgania i powolne unoszenie → pauza', 18.2, 23.9)
      + `<div class="chip" style="top:1700px" data-od="1">przynęta zawsze ok. 10 cm nad dnem</div>`; },
  8: () => { const { D, BD } = UJECIE(8); wskaz('kiwok', D[0], .7, D[1], 150, 40, 'z', .8, 3.2); wskaz('mormyszka', D[0], BD + .1, D[1], 70, -120, 'z', 1.2, 3.3);
    const K = (t, s, od, doT, kl = '', top = 960) => `<div class="karta ${kl}" style="top:${top}px" data-od="${od}" data-do="${doT}">${t}${s ? `<small>${s}</small>` : ''}</div>`;
    return K('1. Opuść do dna', 'żyłka napięta, kiwok ugięty', .8, 3.5) + K('Kiwok się prostuje, żyłka luźna', '= mormyszka leży na dnie', 3.6, 5.5, 'z', 1400)
      + K('2. Podwiń 5–10 cm', 'kiwok znów się ugina', 5.6, 7.6, '', 1400) + K('3. Kiwaj góra–dół', 'drobno, tuż nad dnem', 7.7, 9.3, '', 1400) + K('Brak brań? 4. Wyżej nad dnem', 'ryby mogą stać wyżej', 9.4, 13, 'z', 250); },
  9: () => { UJECIE(9); return LI([['krótkie zacięcie', 'z'], ['napięta żyłka'], ['złowiłeś? zostań – stado blisko']], 1380, 1.2); },
  10: () => { UJECIE(10); return `<div class="przep" data-od="2.6"><h3>Przepisy <span>zależą od łowiska</span></h3><div>• nocą spod lodu – <b>zakaz</b></div><div>• liczba wędek – wg łowiska</div><div>• wymiar okonia na wodach PZW: <b>18–25 cm</b> (zależnie od okręgu)</div><div style="font-size:34px;margin-top:14px"><b>Zawsze sprawdź swoje zezwolenie.</b></div></div>`; },
  11: () => { UJECIE(11); return `<div class="cta" data-od=".4">ZAPISZ<br><span>przed wyjazdem na lód</span></div><div class="opis" style="top:1500px;text-align:center" data-od="1.4">obserwuj @wisnia_wedkuje</div>`; },
};
uruchom({ sceny: SC, liczba: 11, tytul: 'OKOŃ <b>SPOD LODU</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: n => n > 1, dlugosc: n => D[n - 1],
  kadry: [[1, 3], [2, 3.5], [3, 4.5], [4, 5], [5, 6], [6, 4], [7, 5], [7, 13], [7, 20], [8, 2.5], [8, 3.4], [8, 4.5], [8, 6], [8, 8.5], [8, 11.5], [9, 1.5], [10, 5], [11, 3]] });
