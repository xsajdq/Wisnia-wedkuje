// Świat filmu „Bezpieczny lód” (scenariusz: atlas3d/scenariusze/lod_bezpieczenstwo.md).
// To samo zamarznięte jezioro co w „Okoń spod lodu”, a do tego miejsca, gdzie lód jest słabszy:
//  – RZEKA wpada do jeziora od wschodu: płynąca woda wolniej zamarza – środkiem koryta otwarty nurt, przy brzegach cienki, ciemny lód,
//  – UJŚCIE rzeki w jeziorze: połynia (otwarta woda) i szeroka strefa cienkiego lodu,
//  – STRUMIEŃ (mały dopływ) od południa: wąska połynia przy ujściu,
//  – POMOST na północnym brzegu i TRZCINY na zachodzie: lód wokół pali i łodyg słabszy (ciemniejszy, miejscami otwory).
// Wszystko w jednym świecie – film to jedno ciągłe ujęcie z przelotami kamery między miejscami.
import { nowaScena, swiatJezioro, trzciny, pomost, kamien, TEREN, sm, lerp, wstaw } from './silnik.js';
import { kladka } from './rekwizyty.js';
import { ZIMA_LOD, spad, GORKA } from './swiat_lod.js';

export const MIEJSCA_B = {};
export const GRUBOSC_B = .10;   // lód 10 cm – dokładnie tyle, ile mówi lektor (miarka w filmie pokazuje 10 cm)
// koryta: łamana środka, półszerokość koryta, głębokość, szerokość doliny (łagodne zbocza do wzgórz)
export const RZEKA = { pkt: [[128, -104], [104, -80], [84, -62], [64, -36], [56, -27], [48, -17], [40, -9.5], [33, -4.5], [26, -2]], w: 3.6, gl: 1.5, dol: 10 };   // płynie z daleka (za las, aż do horyzontu)
export const STRUMIEN = { pkt: [[13, -42], [12, -33], [10.8, -27], [9.6, -22.5], [9, -19.5]], w: 1.3, gl: .6, dol: 5 };

// odległość od łamanej i parametr wzdłuż niej (0 = źródło, 1 = ujście)
function odlLamanej(P, x, z) { let best = 1e9, tBest = 0, acc = 0; const dl = []; for (let i = 0; i < P.length - 1; i++) dl.push(Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]));
  const L = dl.reduce((a, b) => a + b, 0);
  for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], abx = bx - ax, abz = bz - az, h = Math.max(0, Math.min(1, ((x - ax) * abx + (z - az) * abz) / (abx * abx + abz * abz)));
    const d = Math.hypot(x - ax - abx * h, z - az - abz * h); if (d < best) { best = d; tBest = (acc + h * dl[i]) / L; } acc += dl[i]; }
  return [best, tBest]; }
// koryto wcięte w teren: dno paraboliczne, nisko położona dolina (łęg) tuż nad lodem, dalej łagodnie w zbocza
export const koryto = (K, H) => (x, z) => { const y = H(x, z), [d] = odlLamanej(K.pkt, x, z); if (d > K.w + K.dol + 4) return y;
  const dno = d < K.w ? -K.gl * (1 - (d / K.w) ** 2) + .05 * Math.sin(x * .9 + z * .7) : .32 * sm((d - K.w) / 1.6);
  return Math.min(y, lerp(dno, y, sm((d - K.w - 2) / K.dol))); };

export function ZIMOWE_JEZIORO_B(pora = ZIMA_LOD) {
  nowaScena({ ...pora, seed: 23, lod: true });   // lód: bez „pół na pół” przy kamerze tuż nad lodem (inaczej dolna część przekroju lodu barwiła się jak woda)
  const przereble = [], sciezki = [];
  const odc = (P, r) => P.slice(0, -1).map((p, i) => [p[0], p[1], P[i + 1][0], P[i + 1][1], r]);
  const otwarte = [
    ...odc(RZEKA.pkt.slice(0, 8), 1.1).map(e => [...e, 2.2]),                         // nurt rzeki: otwarta woda środkiem koryta
    [28.5, -2.8, 24.5, -1.2, 2.3, 3.5],                              // ujście rzeki w jeziorze: połynia
    [10.8, -27, 9.6, -22.5, .35, 1.2], [9.8, -22.8, 9.1, -19.8, 1, 2.2],   // strumień i jego ujście
    [-20, 18.6, -20, 15.6, -.25, 1.4],                         // wokół pali pomostu: ciemny lód, miejscami szpary
    [-20.9, 9.65, -20.1, 9.35, .75, 1.8],                       // przerębel po załamaniu lodu (scena: wpadłeś) – z dala od płycizny
    [-29.5, -5, -27, 4, -.6, 1.6], [-26, -12.5, -23.5, -10.5, -.6, 1.6],  // przy trzcinach: ciemny, słabszy lód
  ];
  swiatJezioro({ polka: -1.5, gorka: GORKA, bezKonarow: true, snieg: true, teren: H => koryto(STRUMIEN, koryto(RZEKA, H)),
    lodNowy: { przereble, sciezki, otwarte, nurt: [-.06, .045], rozmiar: 256, siatka: 560, grubosc: GRUBOSC_B }, przedLodem: () => {
      // miejsce wędkarza: płaska półka (ok. 1,6 m), daleko od ujść; od brzegu ścieżka – po drodze sprawdza lód pierzchnią
      MIEJSCA_B.brzeg = [-33, -7];
      MIEJSCA_B.lowisko = [-22.5, -6.2];
      MIEJSCA_B.druga = [-21.2, -7.6];   // drugi otwór (pomiar dalej od brzegu)
      MIEJSCA_B.ujscie = [26.5, -2]; MIEJSCA_B.rzeka = [44, -13]; MIEJSCA_B.strumien = [9.4, -21.5]; MIEJSCA_B.pomost = [-20, 16.5]; MIEJSCA_B.wypadek = [-20.5, 9.5]; MIEJSCA_B.p6 = [-27.4, -9.4]; MIEJSCA_B.brzegW = [-30.5, 11.6]; MIEJSCA_B.trzciny = [-27.5, -2];
      MIEJSCA_B.srodek = [2, -2];
      przereble.push([...MIEJSCA_B.lowisko, .075, { czysta: true, kier: 1.2 }], [...MIEJSCA_B.druga, .075, { kier: 2 }]);
      sciezki.push([[-36, -7.6], [-30, -7.2], [MIEJSCA_B.lowisko[0] - .9, MIEJSCA_B.lowisko[1] - .2]], [[-31, -7.3], [-28.6, -8.4], [MIEJSCA_B.p6[0] - .2, MIEJSCA_B.p6[1] + .2]],
        [[-35, 15.2], [MIEJSCA_B.brzegW[0], MIEJSCA_B.brzegW[1]], [MIEJSCA_B.wypadek[0] - .9, MIEJSCA_B.wypadek[1] + .15]]);
    } });
  // trzciny wystające z lodu przy zachodnim brzegu (lód słabszy przy łodygach) i przy ujściu rzeki
  for (const [x, z, n, r] of [[-28.6, -3, 14, 1.4], [-28, 1.5, 12, 1.2], [-25, -11.6, 12, 1.2], [29.5, -6.5, 10, 1.1], [29, 1.2, 9, 1]]) trzciny(x, z, n, r, true);
  pomost(-20, 21.5, 15.4);
  // kładka nad strumieniem, kilka metrów od ujścia (przy mostach lód słabszy)
  { const [mx, mz] = [11.75, -31]; MIEJSCA_B.most = [mx, mz]; wstaw(kladka({ dl: 7.5 }), mx, mz, { y: .32, rot: 0 }); }
  kamien(31, -8, .9); kamien(35.5, -3.5, .7); kamien(12.6, -25.6, .6);
  return MIEJSCA_B;
}
