// FILM „Rybia Nauka #05 – czy ryba czuje zapach twoich rąk?”
// Lektor i źródła: data/nauka/zapach.json, scenariusz: nauka/scenariusze/zapach.md.
// Ujęcia: jezioro z odc. 1–4 (wędkarz klęczy w łódce z przynętą w dłoniach) → rzeka z przepławką (badacz wlewa wodę z rąk, łososie zawracają)
// → pod wodą: ile to „1 : 80 mld”, seryna, foka → zbliżenie głowy łososia (jamki nosowe) i tablica „Jak ryba wącha?” → czułość
// → jezioro (polskie ryby, jedno ciągłe ujęcie): karaś i okoń (nos) → karp i sum z wąsikami (smak) → sum idzie śladem ryby w ciemności → leszcz, karaś, karp, lin (smaki)
// → leszcz, karaś, kleń i seryna → zapach suma: płoć, wzdręga, okoń → brak badań → wędkarz płucze dłonie za burtą → zapowiedź.
import { POSTACIE, THREE, add, kam, postaw, wedkarz3d, okon3d, plotka3d, karp3d, leszcz3d, karas3d, lin3d, klen3d, wzdrega3d, ukleja3d, rdestnice, sum3d, losos3d, uruchom, TEREN, anim, sm, lerp, ujecie, wstaw, nowaScena, swiatJezioro, swiatRzeka,
  rzekaX, pomost, LATO, wskaz, przypnij, babelki, mul, promienie, kregi, wazka, ustawObszar, toon, otoczka, NOINK, NAKLADKA, scene, camera, PRZYNETY, bezRoslin, drobiazgiDna } from './silnik.js';
import { REKWIZYTY } from './rekwizyty.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- czasy scen (s) – z lektorem: plan.json ----------
const D = [5.9167, 11.0, 10.25, 15.2917, 17.7083, 14.625, 10.5833, 12.9167, 15.5833, 12.9167, 14.0833, 10.4583, 7.0, 8.7083];   // długości z lektorem (narzedzia/lektor_zapach.py)
const S0 = [0]; for (const d of D) S0.push(S0[S0.length - 1] + d);
const DP = [6.8, 12.6, 11.3, 16.4, 17.1, 15.4, 11.3, 13.9, 15.5, 13.7, 15.9, 11.4, 8.2, 9.6];   // długości scen w czasie projektu (chwile T(n, t), data-od i wskaz są w czasie projektu)
const KOTW = [[[0.59,0.57],[1.03,0.84],[1.43,1.11],[2.34,2.08],[2.48,2.23],[2.77,2.5],[3.14,2.88],[3.26,3.04],[3.46,3.31],[3.61,3.46],[4.08,3.85],[4.37,4.12],[4.55,4.27],[5.17,5.35]],[[0.33,0.3],[1.1,0.93],[1.17,1.08],[1.39,1.35],[2.11,2.2],[2.44,2.58],[2.51,2.73],[2.91,3.23],[3.28,3.62],[3.39,3.77],[3.64,4.04],[3.98,4.42],[4.08,4.57],[4.37,4.84],[4.77,5.34],[5.42,6.08],[5.82,6.58],[6.22,6.96],[6.3,7.12],[6.51,7.38],[7.13,7.77],[7.57,8.27],[8.08,8.65],[8.22,8.81],[8.59,9.19],[8.73,9.35],[8.95,9.62],[9.46,9.99],[9.53,10.14],[9.97,10.41],[10.33,10.8],[10.5,11.07]],[[0.27,0.3],[0.77,0.8],[1.13,1.19],[1.82,2.16],[2.19,2.54],[2.91,3.25],[3.06,3.41],[3.35,3.68],[3.86,4.18],[4.0,4.33],[4.15,4.49],[4.51,4.76],[4.95,4.92],[5.1,5.07],[5.68,5.92],[6.19,6.42],[6.55,6.69],[7.13,7.31],[7.28,7.46],[7.42,7.62],[7.71,7.89],[8.11,8.16],[8.22,8.31],[8.51,8.58],[8.95,8.96],[9.31,9.35]],[[0.26,0.3],[0.44,0.46],[0.77,0.73],[1.68,1.58],[1.82,1.74],[2.11,2.12],[2.19,2.27],[2.48,2.43],[2.84,2.81],[3.28,3.2],[4.04,3.68],[4.59,4.18],[4.66,4.34],[5.06,4.72],[5.6,5.34],[5.82,5.61],[6.22,6.0],[6.4,6.15],[6.84,6.54],[7.13,6.91],[7.35,7.06],[7.68,7.45],[7.82,7.6],[8.04,7.87],[8.11,8.03],[8.59,8.53],[8.73,8.69],[9.13,9.19],[9.46,9.69],[9.82,9.96],[10.19,10.23],[10.3,10.38],[10.51,10.54],[11.17,11.14],[11.31,11.41],[11.9,12.02],[12.8,12.87],[13.02,13.14],[13.68,13.76],[13.82,13.92],[13.93,14.07],[14.0,14.23],[14.33,14.61],[14.4,14.77],[14.8,15.04]],[[0.59,0.54],[0.73,0.69],[1.2,1.06],[1.39,1.22],[1.6,1.49],[2.33,2.1],[2.48,2.26],[2.7,2.53],[3.1,2.8],[3.53,3.28],[3.64,3.44],[3.93,3.71],[4.0,3.86],[4.3,4.13],[4.59,4.4],[5.24,4.77],[5.39,4.93],[5.75,5.2],[5.86,5.35],[6.04,5.51],[6.88,6.25],[7.13,6.52],[7.5,6.79],[8.08,7.05],[8.15,7.21],[8.59,7.59],[9.2,7.96],[9.31,8.12],[9.46,8.27],[9.75,8.54],[10.19,8.93],[10.59,9.31],[10.7,9.47],[11.06,9.85],[11.42,10.12],[12.19,10.86],[12.44,11.01],[12.59,11.17],[12.8,11.32],[13.2,11.59],[13.31,11.75],[13.6,12.02],[14.4,12.64],[14.55,12.79],[14.84,12.95],[14.99,13.22],[15.24,13.49],[15.33,13.76],[15.46,13.91],[16.08,14.63],[16.3,14.9],[16.62,15.17],[16.77,15.32],[17.02,15.59]],[[0.44,0.42],[0.62,0.58],[0.77,0.73],[0.88,0.89],[1.31,1.26],[1.42,1.41],[2.08,2.03],[2.44,2.42],[3.02,2.9],[3.17,3.05],[3.35,3.21],[3.6,3.48],[4.04,3.98],[4.26,4.13],[4.8,4.73],[5.02,5.0],[5.13,5.16],[6.03,6.12],[6.08,6.28],[6.8,6.89],[6.91,7.05],[7.06,7.21],[7.28,7.36],[7.53,7.63],[7.97,7.9],[8.22,8.17],[9.02,9.02],[9.2,9.17],[9.64,9.67],[9.86,9.83],[10.33,10.33],[10.44,10.48],[10.55,10.75],[10.7,10.91],[11.31,11.28],[11.53,11.43],[11.82,11.7],[12.11,11.86],[12.66,12.24],[12.73,12.4],[13.2,13.13],[13.68,13.63],[14.0,13.9]],[[0.3,0.3],[0.59,0.57],[0.95,0.96],[1.6,1.46],[1.93,1.73],[2.19,2.0],[2.48,2.27],[2.91,2.66],[3.06,2.93],[3.31,3.2],[3.39,3.35],[4.0,3.98],[4.33,4.13],[4.44,4.29],[4.8,4.44],[5.06,4.71],[5.17,4.87],[5.28,5.02],[5.9,5.41],[5.97,5.56],[6.33,5.95],[6.59,6.22],[6.95,6.72],[7.02,6.87],[7.42,7.14],[7.97,7.88],[8.04,8.03],[8.3,8.42],[8.66,8.69],[9.06,8.96],[9.31,9.23],[9.6,9.38],[9.9,9.65]],[[0.26,0.3],[0.62,0.46],[0.95,0.84],[1.17,1.11],[1.28,1.27],[1.71,1.66],[2.51,2.5],[2.62,2.66],[3.24,3.39],[3.5,3.54],[3.97,4.04],[4.33,4.31],[4.62,4.58],[5.17,4.95],[5.42,5.22],[5.9,5.72],[6.34,6.11],[6.59,6.38],[6.95,6.88],[7.28,7.15],[8.04,7.88],[8.22,8.15],[8.4,8.31],[8.7,8.46],[8.99,8.62],[9.31,9.0],[9.42,9.16],[10.13,10.12],[10.77,10.74],[10.95,10.89],[11.17,11.28],[11.64,11.65],[11.9,11.92],[12.15,12.19],[12.33,12.34]],[[0.44,0.42],[0.55,0.58],[1.13,0.95],[1.24,1.1],[1.5,1.37],[1.93,1.76],[2.08,1.91],[2.3,2.06],[2.91,2.57],[3.28,2.84],[3.6,3.11],[4.0,3.5],[4.3,3.77],[4.62,4.15],[5.02,4.54],[5.17,4.69],[5.82,5.29],[5.93,5.45],[6.15,5.6],[6.26,5.76],[6.77,6.14],[7.06,6.41],[7.24,6.57],[7.5,6.84],[8.36,7.8],[8.73,8.07],[8.91,8.22],[9.17,8.61],[9.86,8.98],[10.0,9.25],[10.4,9.63],[10.51,9.79],[10.88,10.17],[11.42,10.67],[11.97,11.17],[12.77,11.91],[12.88,12.06],[13.17,12.22],[13.35,12.37],[13.86,12.88],[14.0,13.03],[14.15,13.19],[14.51,13.46],[14.8,13.84]],[[0.26,0.3],[0.73,0.68],[0.84,0.83],[1.46,1.31],[1.53,1.47],[1.64,1.62],[1.9,1.9],[2.62,2.4],[3.02,2.77],[3.46,3.27],[3.57,3.42],[3.97,3.81],[4.11,3.96],[4.4,4.12],[4.51,4.39],[5.39,5.24],[5.75,5.62],[5.82,5.78],[6.26,6.16],[6.66,6.55],[6.77,6.82],[7.02,7.09],[7.35,7.47],[7.5,7.63],[8.15,8.25],[8.37,8.52],[8.48,8.67],[8.91,8.83],[9.06,8.98],[9.24,9.25],[9.75,9.62],[9.82,9.78],[10.08,10.05],[10.19,10.2],[10.51,10.36],[10.91,10.74],[11.35,11.24],[11.75,11.63],[11.93,11.78],[12.19,12.05]],[[0.26,0.3],[0.4,0.46],[0.7,0.73],[1.35,1.35],[1.71,1.85],[1.93,2.12],[2.22,2.39],[2.59,2.89],[3.39,3.62],[3.6,3.77],[3.68,3.93],[3.97,4.2],[4.26,4.58],[4.55,4.85],[5.13,5.22],[5.5,5.61],[5.86,5.99],[5.98,6.26],[6.08,6.42],[6.59,7.03],[6.95,7.3],[7.1,7.46],[7.5,7.84],[7.79,8.23],[7.9,8.38],[8.66,9.12],[9.2,9.39],[9.9,9.99],[10.33,10.49],[10.4,10.64],[10.8,11.03],[11.39,11.76],[11.64,11.92],[12.4,12.77],[12.59,13.04],[12.7,13.31],[13.02,13.81],[13.46,14.42]],[[0.3,0.3],[0.44,0.46],[0.99,0.71],[1.39,0.87],[1.6,1.14],[1.97,1.41],[2.4,2.03],[2.62,2.18],[2.99,2.57],[3.5,3.07],[3.86,3.57],[4.19,4.07],[4.3,4.34],[5.02,5.08],[5.39,5.58],[5.75,5.95],[5.9,6.1],[6.4,6.72],[6.51,6.87],[7.28,7.36],[7.57,7.63],[7.93,8.01],[8.37,8.51],[8.51,8.67],[8.8,8.94],[9.24,9.21],[9.68,9.59],[9.82,9.74]],[[0.26,0.3],[0.37,0.46],[0.59,0.73],[0.84,1.11],[1.02,1.27],[1.6,1.77],[1.9,2.04],[2.22,2.43],[2.91,2.91],[3.23,3.18],[3.57,3.57],[3.86,3.84],[4.11,4.11],[4.22,4.26],[4.48,4.65],[4.59,4.8],[5.24,5.54],[5.39,5.81],[6.0,6.3],[6.08,6.45],[6.33,6.72]],[[0.4,0.42],[0.73,0.68],[0.84,0.83],[1.13,1.1],[1.46,1.37],[1.79,1.53],[2.04,1.8],[2.3,2.07],[2.91,2.69],[3.02,2.84],[3.39,3.23],[3.73,3.5],[4.19,4.0],[4.37,4.15],[4.48,4.31],[4.7,4.58],[5.46,5.43],[5.76,5.7],[5.86,5.85],[6.3,6.24],[6.95,6.97],[7.5,7.46],[7.64,7.73],[7.75,7.88],[7.86,8.15]]];
// chwila projektu → czas nagrania (kotwice na słowach lektora); ruchy biegną dalej w czasie rzeczywistym
const MAPY = D.map((dl, i) => { const M = [[0, 0]]; for (const [r, p] of (KOTW?.[i] || [])) if (r > M[M.length - 1][0] + .05 && r < dl && p < DP[i]) M.push([r, p]); M.push([dl, DP[i]]); return M; });
const T = (n, t) => { const M = MAPY[n - 1]; if (t > DP[n - 1]) return S0[n - 1] + D[n - 1] + t - DP[n - 1]; let i = 0; while (i < M.length - 2 && t > M[i + 1][1]) i++; const [r0, p0] = M[i], [r1, p1] = M[i + 1]; return S0[n - 1] + r0 + (r1 - r0) * (t - p0) / (p1 - p0); };
const RZEKA_SC = n => n >= 2 && n <= 5;

// ---------- kamera: klucze Hermite'a [czas, pozycja, cel, (łuk przez)] ----------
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
let KL = null;
const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const NAD = (p, h = .45) => [p[0], Math.max(p[1], TEREN(p[0], p[2]) + h), p[2]];   // kamera nigdy pod dnem

// =====================================================================================================
// JEZIORO (sc. 1, 6–14): ten sam świat co w odc. 1–4; łódka stoi na kotwicy (tam, gdzie skończył się odc. 4)
// =====================================================================================================
window.RYBY_SWIAT = true;   // ryby zwrócone tam, dokąd płyną; ruch ogona z prędkości (plywanie3d)
const PM = [-20, 11.4], WODA5 = { wodaC: '#4cc3d2', wodaG: '#1f7fa6', wodaK: .07 };   // woda jaśniejsza i czystsza niż domyślna (większy kontrast ryb)
function JEZIORO() { nowaScena({ ...LATO, ...WODA5, seed: 5 }); swiatJezioro({ polka: -1.5, bezKonarow: true }); pomost(PM[0], 21.5, PM[1]); scene.traverse(o => { if (Math.abs(o.position.x + 14) < .01 && Math.abs(o.position.z + 6) < .01) o.visible = false; }); bezRoslin(LB[0] + 1.6, LB[0] + 7.6, LB[1] - .4, LB[1] + 2.6); }   // tor kamery sc. 6–12 bez łodyg przy obiektywie
const LB = [-18.25, -7.6];                                     // łódka (dziób w stronę −z)
const LODZ_Y = g => .15 + .02 * Math.sin(g * 1.7);
const PLF = g => sm((g - T(13, 1.2)) / 1.3) * (1 - sm((g - S0[13] + 1.12) / 1.08));   // wstaje w całości przed końcem sceny (czas rzeczywisty nagrania), bez skoku pozy na cięciu
//   // sc. 9: wychylenie nad burtę (0..1)
const LODZ_PRW = g => .19 * PLF(g);              // łódka przechyla się pod ciężarem ku burcie
const LODZ_PRZ = g => .012 * Math.sin(g * 1.3);
const SIEDZ = [-.9, -.12, 0];                                  // miejsce w łódce (układ łódki: +x = dziób, +z = prawa burta → świat +x)
const WED_LOZ = new THREE.Vector3(-.5, .085, -.32), WED_LOZQ = (() => { const Y = new THREE.Vector3(1, .065, 0).normalize(), Z = new THREE.Vector3(.065, -1, 0).normalize();   // wędka leży NA ławkach
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(Y, Z), Y, Z)); })();
const macLodzi = g => new THREE.Matrix4().compose(V3(LB[0], LODZ_Y(g), LB[1]), new THREE.Quaternion().setFromEuler(new THREE.Euler(LODZ_PRW(g), Math.PI / 2, LODZ_PRZ(g), 'YXZ')), V3(1, 1, 1));
const zLodzi = (g, p) => V3(...p).applyMatrix4(macLodzi(g));     // punkt z układu łódki do świata
window.LODZ_TEST = g => [LB[0], LODZ_Y(g), LB[1]];
// płukanie dłoni za prawą burtą (sc. 9): 3 płukania od „opłucz”
const T_PLUK = () => T(13, 2.8), PLUK = [0, 1.15, 2.3];
// ryby jeziora: miejsce głębszej wody na prawo od łódki (od strony kamery)
const JQ = () => { const x = LB[0] + 3.2, z = LB[1] - .6, yb = TEREN(x, z); return [x, yb, z]; };

const JQ2 = () => { const [x, , z] = JQ(); return [x + DX2, TEREN(x + DX2, z), z]; };   // sc. 9–12: miejsce, do którego kamera dopłynęła za sumem
const DX2 = 2.9;
// sc. 8: ślad ukleji – kręty tor; sum płynie dokładnie po nim z opóźnieniem
const SL0 = () => T(8, -1.2), V_SL = .33, ZWL = 2.6;
const tropem = (q, t) => { const u = t - SL0(); return [q[0] - 1.15 + V_SL * u, q[1] + .52 + .1 * Math.sin(.9 * u), q[2] + .1 + .3 * Math.sin(.8 * u)]; };

// =====================================================================================================
// RZEKA (sc. 2–5): przepławka komorowa na prawym brzegu – baseny stopniami w górę rzeki (−z)
// =====================================================================================================
const XL = rzekaX(-1.6) + 8.3;                 // oś przepławki
const NB = 7, LBA = 1.6, SZB = 1.4, ZB0 = 4;  // liczba basenów, długość, szerokość, dolny koniec (wejście dla ryb)
const ZB = i => ZB0 - LBA * (i + .5);          // środek basenu i (0 = najniższy, przy rzece)
const YW = i => .3 * i;                        // poziom wody w basenie i
const B_WLEW = 3;                              // badacz wlewa wodę z rąk do basenu 3
const BAD = [XL + 1.35, .62, ZB(B_WLEW) + .1]; // badacz na kładce wzdłuż przepławki
const T_WLEW = () => T(2, 3.2), ZWODA_WLEW = () => YW(B_WLEW);
// droga zapachu w dół przepławki (m od miejsca wlania) → [x, y, z]; prędkość ok. 1,6 m/s, potem w rzece wolniej i rozlewa się
const V_ZAP = 1.6, ZW = ZB(B_WLEW);
const DL_PRZ = ZB0 - ZW;                       // do wyjścia z przepławki
const torZapachu = (s, los) => {
  if (s < DL_PRZ) { const z = ZW + s, i = Math.max(0, Math.min(NB - 1, Math.floor((ZB0 - z) / LBA))), y = YW(i) - .12 - .3 * los[1];
    return [XL + (los[0] - .5) * (SZB - .3), y, z]; }
  const u = s - DL_PRZ, r = Math.min(1, u / 4);  // w rzece: zwalnia i rozlewa się w dół nurtu i w głąb
  return [XL + (los[0] - .5) * (SZB - .3) * (1 + 2.6 * r) - 1.2 * r * los[2], -.12 - .3 * los[1] - .9 * r * los[1], ZB0 + u * (.9 - .35 * r)];
};
// łososie w przepławce i przed nią: płyną w górę (−z), zapach dociera → zawracają (zwrot łukiem) i spływają niżej, potem wracają
// stan liczony krokiem 0,02 s od początku filmu (kierunek całkowany – nigdy nagły przeskok)
const LOSOSIE = [   // [x0, z0, opóźnienie reakcji, prędkość ucieczki, głębokość]
  [XL - .15, ZB(2) + .3, 0, 1.0, .35], [XL + .25, ZB(1) - .35, .3, 1.15, .4], [XL - .22, ZB(1) + .45, .55, 1.25, .45], [XL - .9, ZB0 + 1.6, .8, 1.1, .75], [XL - .2, ZB0 + 2.6, 1.0, 1.0, .5]];
// osobne zwyczaje każdego łososia: kiedy wraca, jak szybko, gdzie staje, jak się buja (żaden nie powtarza ruchu drugiego)
const ZW_L = [{ w: 0, vp: .42, zc: 1.0, a: .2, f: .52, h: .28 }, { w: 2.3, vp: .3, zc: 2.1, a: .11, f: .83, h: .25 }, { w: .9, vp: .36, zc: 1.9, a: .26, f: .39, h: .305 }, { w: 3.6, vp: .46, zc: 1.7, a: .15, f: .67, h: .265 }, { w: 1.7, vp: .4, zc: 1.4, a: .22, f: .46, h: .29 }];
const TOR_L = [];
function torLososi() {
  if (TOR_L.length) return;
  const dt = .02, tKon = S0[5] + 1;
  LOSOSIE.forEach(([x0, z0, op, vU, gl], k) => {
    const tr = T(2, 7.6) + op, Z = ZW_L[k], tPowrot = T(3, 3.2) + Z.w, out = [], buj = t => Z.a * (.65 * Math.sin(t * Z.f + 2.4 * k) + .35 * Math.sin(t * Z.f * 2.3 + 1.1 * k)), nurt = t => .07 * (1 + .9 * Math.sin(t * Z.f * .7 + 1.9 * k));
    let x = x0, z = z0, th = -Math.PI / 2, v = 0, om = 0; const kuX = (xk, zn) => Math.atan2(zn, Math.max(-.6, Math.min(.6, (xk - x) * .7)));   // th: kierunek w płaszczyźnie xz (atan2(dz, dx)); −π/2 = w górę rzeki
    for (let t = 0; t <= tKon; t += dt) {
      let cel, vc;
      if (t < tr) { cel = -Math.PI / 2 + 1.2 * buj(t); vc = 0; }                   // stoi pod prąd w basenie, lekko faluje
      else if (t < tPowrot) { const zc = ZB0 + 3.5 + 1.2 * k; cel = z < zc ? kuX(z < ZB0 ? x0 : XL - .8 - .35 * k, 1) + .6 * buj(t) : -Math.PI / 2 + buj(t); vc = z < zc ? vU : nurt(t); }   // ucieka w dół (+z)
      else { const zc = ZB0 + Z.zc; cel = z > zc ? kuX(XL - .4 - .2 * k, -1) + .8 * buj(t) : -Math.PI / 2 + buj(t); vc = z > zc ? Z.vp * (1 + .25 * Math.sin(t * Z.f * 1.6 + k)) : nurt(t); }                  // po kilku minutach wraca (skrót filmowy)
      let d = cel - th; d = Math.atan2(Math.sin(d), Math.cos(d)); om += (Math.max(-2.6, Math.min(2.6, 4 * d)) - om) * Math.min(1, 9 * dt); th += om * dt;   // zwrot łukiem (ok. 150°/s)
      v += (vc - v) * Math.min(1, 2.2 * dt); x += Math.cos(th) * v * dt * (z < ZB0 ? .35 : 1); z += Math.sin(th) * v * dt;
      const wR = sm((z - ZB0 + .3) / 1.2); x = Math.max(XL - lerp(SZB / 2 - .25, 2.4, wR), Math.min(XL + lerp(SZB / 2 - .25, .3, wR), x));   // granice płynnie (bez skoku x na wejściu)
      out.push([x, z, th]); }
    TOR_L.push({ out, dt, gl }); });
}
const LOS = (k, g) => { torLososi(); const { out, dt, gl } = TOR_L[k], i = Math.max(0, Math.min(out.length - 2, Math.floor(g / dt))), f = Math.max(0, Math.min(1, g / dt - i)), a = out[i], b = out[i + 1];
  const x = lerp(a[0], b[0], f), z = lerp(a[1], b[1], f), th = a[2] + f * Math.atan2(Math.sin(b[2] - a[2]), Math.cos(b[2] - a[2]));
  // poziom w przepławce płynnie: przy progu ryba podnosi się do wyższego basenu (bez skoku y); za wejściem płynnie schodzi w nurt
  const fP = Math.max(0, (ZB0 - z) / LBA), iP = Math.min(NB - 1, Math.floor(fP)), yW = YW(iP) + .3 * sm((fP - iP - .8) / .2) * (iP < NB - 1 ? 1 : 0);
  const yP = yW - Math.min(gl, Math.max(.1, yW - .1)), yR = Math.max(TEREN(x, z) + .25, -gl), y = lerp(yP, yR, sm((z - ZB0 + .2) / 1.4)) + .035 * Math.sin(g * ZW_L[k].f * 1.3 + 2.1 * k);   // w basenie nad poziomem rzeki (tafla rzeki zasłoniłaby rybę)
  return [x, y, z, th]; };
// kleń do zbliżenia głowy (sc. 5, „nasza” ryba): wpływa z dołu rzeki przy „z naszych wód”, staje pod prąd i lekko faluje
const KLEN5 = {}, P5 = [XL - 1.9, ZB0 + 4.1];
const KLEN = g => { const t0 = T(4, 11.3), u = Math.max(0, g - t0), dr = 3.4 * Math.exp(-u / 1.15), th = q => -Math.PI / 2 + .1 * Math.sin(.55 * q) + .05 * Math.sin(1.27 * q + 1);
  const x = P5[0] + .05 * Math.sin(.55 * g + .6), z = P5[1] + dr + .05 * Math.sin(.4 * g); return [x, Math.max(TEREN(x, z) + .32, -.62) + .015 * Math.sin(.9 * g), z, th(g)]; };

// ---------- hook (sc. 1): przynęta z zapachem rąk wpada do wody, ryba podpływa i gwałtownie zawraca ----------
const RZUT = 1.95, WPAD = 2.45, G1 = [LB[0] + 1.75, -.78, LB[1] + .75];
const tor1 = (() => { let O = null; return g => { if (!O) { O = []; const dt = .02, rx = .66, rz = -.75; let x = G1[0] + rx * 2.3, z = G1[2] + rz * 2.3, th = Math.atan2(-rz, -rx), v = 1.5, om = 0;
    for (let t = 0; t <= 9; t += dt) { if (t > 2.2) { const uc = t > 4.35, cel = uc ? Math.atan2(-.85, -.35) : Math.atan2(G1[2] - z, G1[0] - x), d0 = Math.hypot(G1[0] - x, G1[2] - z), vc = uc ? (t > 4.8 ? 1.4 : .8) : Math.min(1.5, Math.max(.05, (d0 - .62) * 1.6));
          let d = cel - th; d = Math.atan2(Math.sin(d), Math.cos(d)); if (uc && Math.abs(d) > 1.2) d = Math.abs(d); om += (Math.max(-3.6, Math.min(3.6, 5 * d)) - om) * Math.min(1, 9 * dt); th += om * dt; v += (vc - v) * Math.min(1, 5 * dt); x += Math.cos(th) * v * dt; z += Math.sin(th) * v * dt; }
        O.push([x, z, th]); } }
  const i = Math.max(0, Math.min(O.length - 2, g / .02)), k = Math.floor(i), f = i - k; return [lerp(O[k][0], O[k + 1][0], f), lerp(O[k][1], O[k + 1][1], f), O[k][2]]; }; })();
// przynęta w dłoniach (sc. 1, 14): leży na otwartej lewej dłoni, prawa trzyma ją za główkę kciukiem i palcem wskazującym (układ łódki);
// sc. 1: zamach w bok i w dół, wyrzut do przodu z wypuszczeniem w RZUT
const TRZYM = [SIEDZ[0] - .05, 1.08, .4];
const ODS = [.03, .004, .018];   // oczko przynęty tuż przed opuszkami palców (główka widoczna, nie schowana w dłoni)
const RZ = (g, n) => n !== 1 ? [0, 0, 0] : [sm((g - 1.3) / .35), sm((g - 1.66) / .44), sm((g - 2.15) / .7)];   // zamach, wyrzut, powrót
const CHWYT_P = (g, n) => { const [a, b, c] = RZ(g, n), q = a * (1 - b), k = b * (1 - c); return [TRZYM[0] - .13 * q - .02 * k, TRZYM[1] - .12 * q + .16 * k - .1 * c, TRZYM[2] - .03 * q + .3 * k - .04 * c + .004 * Math.sin(1.7 * g)]; };
// sc. 14: prawa dłoń sięga do dolnej kieszeni kamizelki, wyjmuje przynętę i kładzie ją na otwartej lewej
// (droga dłoni po krzywej Béziera od swobodnie opuszczonej ręki; twister siedzi w kieszeni ogonkiem w dół i dopiero po wyjęciu obraca się do poziomu)
const bez = (P, u) => { const v = 1 - u, n = P.length - 1; return P[0].map((_, k) => n === 2 ? v * v * P[0][k] + 2 * u * v * P[1][k] + u * u * P[2][k] : v ** 3 * P[0][k] + 3 * u * v * v * P[1][k] + 3 * u * u * v * P[2][k] + u ** 3 * P[3][k]); };
const ZWIS = s => [SIEDZ[0] + .33 * s, .66, .3];   // dłoń opuszczonej ręki (s: −1 prawa, 1 lewa)
const KIESZ = [SIEDZ[0] - .13, .99, .27], WYJ = g => { const u = g - S0[13]; return { siega: sm((u - .05) / .7), wyjmuje: sm((u - .95) / .55), kladzie: sm((u - 1.35) / .6), lewa: sm((u - 1.0) / .95) }; };
const CHWYT_14 = g => { const { siega, wyjmuje, kladzie } = WYJ(g), a = bez([ZWIS(-1), [SIEDZ[0] - .3, 1.0, .5], [KIESZ[0] - .02, KIESZ[1] + .1, KIESZ[2] + .08], KIESZ], siega), c = CHWYT_P(g, 14), w = [KIESZ[0] - .01, KIESZ[1] + .17, KIESZ[2] + .1];
  return a.map((v, i) => lerp(lerp(v, w[i], wyjmuje), c[i], kladzie)); };
const DLON_L14 = g => bez([ZWIS(1), [SIEDZ[0] + .4, .8, .55], [TRZYM[0] + .3, TRZYM[1] - .16, TRZYM[2] + .02], DLON_L(g, 14)], WYJ(g).lewa);
const DLON_L = (g, n) => { const [a] = RZ(g, n); return [TRZYM[0] + .2 + .05 * a, TRZYM[1] - .066 - .12 * a, TRZYM[2] - .075]; };
function hook() {
  const t1 = PRZYNETY.twister({ dl: .16 }); add(t1, 0, 0, 0);
  const nosW = t1.userData.przyneta.nos.clone().applyEuler(new THREE.Euler(0, -Math.PI / 2, .1)), poz = g => { const gg = Math.min(g, RZUT), A = zLodzi(gg, CHWYT_P(gg, 1).map((v, i) => v + ODS[i])).sub(nosW); if (g <= RZUT) return A; if (g < WPAD) { const u = (g - RZUT) / (WPAD - RZUT); return V3(lerp(A.x, G1[0], u), lerp(A.y, 0, u) + 1.1 * u * (1 - u), lerp(A.z, G1[2], u)); }
    const u = g - WPAD; return V3(G1[0] + .02 * Math.sin(3 * u), G1[1] * (1 - Math.exp(-1.7 * u)), G1[2]); };
  const lin = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(), V3(), V3()]), new THREE.LineBasicMaterial({ color: '#f4f7fa', transparent: true, opacity: .8 })); lin.frustumCulled = false; lin.layers.set(NOINK); add(lin, 0, 0, 0);
  anim.push(g => { t1.userData.przyneta.anim(g, { predkosc: .55 * sm((g - RZUT) / .3) * (1 - .55 * sm((g - WPAD - 1) / 1.6)) });   /* w locie i w opadzie ogonek trzepocze, w pauzie tylko lekko faluje */
    const p = poz(g), w = sm((g - RZUT) / .4); t1.position.copy(p); t1.rotation.set(0, lerp(-Math.PI / 2, .85, w), .1 + .05 * w + .25 * w * Math.sin(5 * g) * Math.exp(-.8 * Math.max(0, g - WPAD)));
    t1.updateMatrixWorld(true); const n0 = t1.localToWorld((t1.userData.przyneta.nos.clone())), h = zLodzi(g, CHWYT_P(g, 1)), a = lin.geometry.attributes.position; lin.visible = g > RZUT;
    a.setXYZ(0, n0.x, n0.y, n0.z); a.setXYZ(1, (n0.x + h.x) / 2, (n0.y + h.y) / 2 - .05, (n0.z + h.z) / 2); a.setXYZ(2, h.x, h.y, h.z); a.needsUpdate = true; });
  chmura(110, (g, i, r) => { const t0 = WPAD + 2.6 * r[3], u = g - t0; if (u < 0) return null; const p = poz(t0), a = r[0] * 6.28, s = .05 + .2 * u; return [p.x + Math.cos(a) * s * r[1] + .1 * u, Math.min(-.04, p.y + (r[2] - .5) * .5 * s + .03 * u), p.z + Math.sin(a) * s * r[1] - .12 * u, Math.min(1, u * 4) * Math.max(0, 1 - u / 5)]; }, { r: .012, op: .8 });
  const l = postaw(losos3d(.28), G1[0] + 2, -.8, G1[2] - 2); l.userData.ruch = g => { const [x, z, th] = tor1(g); return { x, y: Math.max(TEREN(x, z) + .3, G1[1] - .02), z, patrzNa: [x + 3 * Math.cos(th), z + 3 * Math.sin(th)] }; };
}

// ---------- przepławka: betonowe baseny, przelewy z kaskadami, kładka dla badacza ----------
function przeplawka() {
  // faktura betonu: deski szalunkowe, pory, zacieki – lity materiał także pod wodą (gładka płaszczyzna w kolorze wody wyglądała jak szkło)
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d'); let q = 17; const los = () => (q = (q * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 4; i++) { c.fillStyle = `hsl(42,6%,${84 + 8 * los()}%)`; c.fillRect(0, i * 128, 512, 128); c.fillStyle = 'rgba(40,36,34,.6)'; c.fillRect(0, i * 128, 512, 5); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(0, i * 128 + 5, 512, 3); }
  for (let i = 0; i < 26; i++) { const x = los() * 512, w = 6 + los() * 26, h = 90 + los() * 260, y = los() * 512, l = c.createLinearGradient(0, y, 0, y + h); l.addColorStop(0, 'rgba(60,62,48,.3)'); l.addColorStop(1, 'rgba(60,62,48,0)'); c.fillStyle = l; c.fillRect(x, y, w, h); }
  for (let i = 0; i < 240; i++) { c.fillStyle = `rgba(45,42,38,${.25 + .4 * los()})`; c.beginPath(); c.ellipse(los() * 512, los() * 512, 1.5 + los() * 5, 1.2 + los() * 3.5, los() * 3, 0, 7); c.fill(); }
  const tb = new THREE.CanvasTexture(cv); tb.wrapS = tb.wrapT = THREE.RepeatWrapping; tb.colorSpace = THREE.SRGBColorSpace; tb.anisotropy = 8;
  const lity = k => { const m = toon(k).clone(); m.map = tb; m.needsUpdate = true; return m; };
  const g = new THREE.Group(), gw = new THREE.Group(), beton = lity('#c4beb0'), ciemny = lity('#a49e91'), wodaM = new THREE.MeshBasicMaterial({ color: '#4fb3c9', transparent: true, opacity: .35, depthWrite: false, fog: false });
  const box = (w, h, d, x, y, z, m = beton) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
  const sc = .14;   // grubość ścian
  for (let i = 0; i < NB; i++) {
    const zc = ZB(i), yw = YW(i), dno = yw - .8, top = yw + .28, yt = Math.min(TEREN(XL, zc), TEREN(XL - SZB / 2, zc), TEREN(XL + SZB / 2, zc)) - .2;
    box(SZB + 2 * sc, dno - yt, LBA, XL, (dno + yt) / 2, zc, ciemny);                                   // fundament do dna
    box(sc, top - yt, LBA, XL - SZB / 2 - sc / 2, (top + yt) / 2, zc); box(sc, top - yt, LBA, XL + SZB / 2 + sc / 2, (top + yt) / 2, zc);   // ściany boczne
    if (i < NB - 1) box(SZB, (yw + .3 - .06) - dno, sc, XL, (yw + .3 - .06 + dno) / 2, zc - LBA / 2);   // przelew do wyższego basenu (próg niżej niż jego woda)
    const w = new THREE.Mesh(new THREE.PlaneGeometry(SZB, LBA), wodaM); w.rotation.x = -Math.PI / 2; w.position.set(XL, yw - .02, zc); w.layers.set(NOINK); w.renderOrder = 3.6; gw.add(w);
    if (i < NB - 1) { const k = new THREE.Mesh(new THREE.PlaneGeometry(SZB * .7, .42), new THREE.MeshBasicMaterial({ color: '#eaf8fb', transparent: true, opacity: .7, depthWrite: false, side: THREE.DoubleSide }));
      k.position.set(XL, yw + .1, zc - LBA / 2 + .02); k.rotation.x = -.35; k.layers.set(NOINK); k.renderOrder = 3.7; gw.add(k); }   // kaskada (woda przelewa się w dół)
  }
  // kładka dla badacza (od strony lądu), schodzi stopniami
  const zk0 = ZB(NB - 1) - LBA / 2, zk1 = ZB0;
  box(1.2, .62 - (TEREN(XL + 1.4, (zk0 + zk1) / 2) - .3), zk1 - zk0, XL + SZB / 2 + sc + .6, (.62 + TEREN(XL + 1.4, (zk0 + zk1) / 2) - .3) / 2, (zk0 + zk1) / 2, ciemny);
  // barierka
  for (let z = zk0 + .2; z < zk1; z += 1.1) box(.05, .9, .05, XL + SZB / 2 + sc + 1.15, 1.07, z, toon('#5a6270'));
  box(.05, .05, zk1 - zk0, XL + SZB / 2 + sc + 1.15, 1.5, (zk0 + zk1) / 2, toon('#5a6270'));
  // pod taflą rzeki: ciemniejszy, mokry beton + pas glonów – osobne bryły, bez prześwitywania
  const mokry = lity('#6b6d5e'), glony = lity('#4a5a30');
  for (const b of [...g.children]) { const { width: w, height: h, depth: d } = b.geometry.parameters, y0 = b.position.y - h / 2, y1 = b.position.y + h / 2; if (y0 > -.1 || w < .06 || h < .06) continue;
    if (y1 > .02) { b.geometry = new THREE.BoxGeometry(w, y1, d); const x = b.position.x, z = b.position.z; b.position.y = y1 / 2; box(w, -y0, d, x, y0 / 2, z, mokry); box(w + .02, .16, d + .02, x, -.1, z, glony); } else b.material = mokry; }
  g.traverse(o => { if (!o.isMesh || !o.material.map) return; const P = o.geometry.attributes.position, N = o.geometry.attributes.normal, U = o.geometry.attributes.uv;   // faktura w skali świata (1 płytka = 1,6 m)
    for (let i = 0; i < P.count; i++) { const x = P.getX(i) + o.position.x, y = P.getY(i) + o.position.y, z = P.getZ(i) + o.position.z; if (Math.abs(N.getY(i)) > .5) U.setXY(i, x / 1.6, z / 1.6); else U.setXY(i, (Math.abs(N.getX(i)) > .5 ? z : x) / 1.6, y / 1.6); } });
  otoczka(g, .016); const mat = new Set(); g.traverse(o => { if (o.isMesh) { o.layers.set(POSTACIE); mat.add(o.material); } }); mat.forEach(m => { m.transparent = true; m.opacity = 1; m.depthWrite = true; });
  g.traverse(o => { if (o.isMesh) o.renderOrder = 3.5; });   // beton rysowany PO półprzezroczystej tafli (renderOrder 3) – nie bieleje ani nie prześwituje; zanurzoną część widzianą z góry barwi woda:
  const zMokry = mokry.color.clone(), zGlony = glony.color.clone(), wodny = new THREE.Color('#2f8794');
  const kol = () => { const w = .55 * sm(camera.position.y / .8); mokry.color.copy(zMokry).lerp(wodny, w); glony.color.copy(zGlony).lerp(wodny, w); }; kol(); anim.push(kol);
  add(gw, 0, 0, 0);   // woda i kaskady bez obrysu (otoczka zrobiłaby z nich nieprzezroczyste płyty)
  return add(g, 0, 0, 0);
}

// ---------- wiadro badacza (ocynk, pałąk) ----------
// Pałąk wisi w dłoni i zostaje pionowo, kubeł przechyla się wokół uszu; lustro wody zawsze poziome (przekrój wnętrza poziomą płaszczyzną), wylewa się dopiero przy krawędzi.
const WIA = { R: .14, r: .108, h: .27, ucho: .03 };   // promień górny i dolny, wysokość, uszy tyle pod krawędzią (m)
function wiadro() {
  const { R, r, h, ucho } = WIA, g = new THREE.Group(), kub = new THREE.Group(), m = toon('#c4cbd2'), c = toon('#8d969e'); g.add(kub); m.side = THREE.DoubleSide;
  const w = new THREE.Mesh(new THREE.CylinderGeometry(R, r, h, 28, 1, true), m); w.position.y = ucho - h / 2; kub.add(w);
  const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .008, 28), c); d.position.y = ucho - h + .004; kub.add(d);
  for (const [y, q] of [[ucho, .007], [ucho - .07, .004], [ucho - .19, .004]]) { const o = new THREE.Mesh(new THREE.TorusGeometry(lerp(r, R, (y - ucho + h) / h) + q + .001, q, 8, 32), c); o.rotation.x = Math.PI / 2; o.position.y = y; kub.add(o); }   // zawinięta krawędź i przetłoczenia
  for (const z of [-1, 1]) { const u = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .014, 14), c); u.rotation.x = Math.PI / 2; u.position.set(0, 0, z * (R + .004)); kub.add(u); }   // uszy
  const pal = new THREE.Mesh(new THREE.TorusGeometry(R + .012, .006, 8, 28, Math.PI), c); pal.rotation.y = Math.PI / 2; g.add(pal);
  const rek = new THREE.Mesh(new THREE.CylinderGeometry(.017, .017, .118, 16), toon('#8a5a34')); rek.rotation.x = Math.PI / 2; rek.position.y = R + .012; g.add(rek);   // drewniany uchwyt
  otoczka(g, .006);
  const N = 28, ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N * 2 + 6) * 3), 3)); const idx = []; for (let i = 1; i < N * 2 + 5; i++) idx.push(0, i, i + 1); ge.setIndex(idx);
  const woda = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ color: '#a9dbe0', side: THREE.DoubleSide })); woda.frustumCulled = false; g.add(woda);
  g.userData.kub = kub; g.userData.uchwyt = R + .012;
  // kat = przechył (rad, dodatni = do przodu, w stronę −x), poz = poziom wody w kuble stojącym pionowo (od uszu)
  g.userData.ustaw = (kat, poz) => { kub.rotation.z = kat; const C = Math.cos(kat), S = Math.sin(kat), tr = (x, y, z) => [x * C - y * S, x * S + y * C, z], Y = Math.min(poz, tr(-R, ucho, 0)[1] - .003), P = [];   // lustro nie wyżej niż krawędź, przez którą się leje
    for (let i = 0; i < N; i++) { const a = i / N * 6.2832, A = tr(r * .97 * Math.cos(a), ucho - h + .01, r * .97 * Math.sin(a)), B = tr(R * .97 * Math.cos(a), ucho, R * .97 * Math.sin(a)); if ((A[1] - Y) * (B[1] - Y) < 0) { const f = (Y - A[1]) / (B[1] - A[1]); P.push([lerp(A[0], B[0], f), lerp(A[2], B[2], f)]); } }
    if (S > .05) { const x = (Y - (ucho - h + .01) * C) / S; if (Math.abs(x) < r * .97) { const z = Math.sqrt((r * .97) ** 2 - x * x), q = tr(x, ucho - h + .01, 0)[0]; P.push([q, z], [q, -z]); } }   // cięciwa na dnie
    woda.visible = P.length > 2; if (!woda.visible) return false; const mx = P.reduce((s, q) => s + q[0], 0) / P.length, mz = P.reduce((s, q) => s + q[1], 0) / P.length; P.sort((a, b) => Math.atan2(a[1] - mz, a[0] - mx) - Math.atan2(b[1] - mz, b[0] - mx));
    const at = ge.attributes.position; at.setXYZ(0, mx, Y, mz); for (let i = 1; i < N * 2 + 6; i++) { const q = P[(i - 1) % P.length], k = i - 1 <= P.length ? q : P[0]; at.setXYZ(i, k[0], Y, k[1]); } at.needsUpdate = true; return true; };
  g.userData.warga = kat => { const C = Math.cos(kat), S = Math.sin(kat); return [-R * C - ucho * S, -R * S + ucho * C]; };   // krawędź, przez którą się leje (względem uszu)
  return g;
}
// struga: rurka po paraboli od krawędzi do wody; od f0 do f1 (ułamek drogi)
function struga() {
  const K = 12, M = 8, ge = new THREE.BufferGeometry(), idx = []; ge.setAttribute('position', new THREE.BufferAttribute(new Float32Array((K + 1) * M * 3), 3)); for (let i = 0; i < K; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M; idx.push(a, b, a + M, b, b + M, a + M); } ge.setIndex(idx);
  const s = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ color: '#bfe8ec', transparent: true, opacity: .92, side: THREE.DoubleSide, fog: false })); s.frustumCulled = false; s.layers.set(NOINK); s.renderOrder = 3.8;   // bez tuszu: z daleka obrys zalewał cienką strugę na czarno
  s.userData.ustaw = (A, dol, vx, f0, f1, gr) => { s.visible = f1 > f0 + .01 && gr > .001; if (!s.visible) return; const at = ge.attributes.position, tk = Math.sqrt(2 * Math.max(.05, A.y - dol) / 9.81);
    for (let i = 0; i <= K; i++) { const t = lerp(f0, f1, i / K) * tk, r = gr * (1 - .45 * t / tk) * (.92 + .08 * Math.sin(40 * t)); for (let j = 0; j < M; j++) { const a = j / M * 6.2832; at.setXYZ(i * M + j, A.x - vx * t + r * .5 * Math.cos(a), A.y - 4.905 * t * t, A.z + r * Math.sin(a) * 1.5); } } at.needsUpdate = true; };
  return s;
}

// ---------- chmura zapachu: drobne żółte cząstki (InstancedMesh, bez tuszu) ----------
function chmura(N, poz, { kolor = '#f3cf3f', r = .016, op = .6, nakladka = false } = {}) {
  const mat = new THREE.MeshBasicMaterial({ color: kolor, transparent: true, opacity: op, depthWrite: false, fog: false });
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 7, 5), mat, N); m.layers.set(nakladka ? NAKLADKA : NOINK); m.frustumCulled = false; m.renderOrder = nakladka ? 40 : 6; add(m, 0, 0, 0);
  const los = Array.from({ length: N }, (_, i) => [window.losuj(), window.losuj(), window.losuj(), window.losuj()]), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V3(1, 1, 1), P = V3();
  anim.push(g => { for (let i = 0; i < N; i++) { const p = poz(g, i, los[i]); if (!p) { M.makeScale(0, 0, 0); } else { P.set(p[0], p[1], p[2]); S.setScalar(p[3] ?? 1); M.compose(P, Q, S); } m.setMatrixAt(i, M); } m.instanceMatrix.needsUpdate = true; });
  return m;
}

// =====================================================================================================
// klucze kamery
// =====================================================================================================
function kluczeJezioro() {
  const L = (g, o, c, l) => { const p = zLodzi(g, [0, 0, 0]); const r = [g, [p.x + o[0], o[1], p.z + o[2]], [p.x + c[0], c[1], p.z + c[2]]]; if (l) r.push(l); return r; };
  const naQ = q => (g, o, c) => [g, NAD([q[0] + o[0], q[1] + o[1], q[2] + o[2]]), [q[0] + c[0], q[1] + c[1], q[2] + c[2]]], Qk = naQ(JQ()), Q2 = naQ(JQ2());
  return [
    L(0, [3.7, 1.15, .55], [0, .72, .9]),                                   // 1: wędkarz z przynętą w dłoniach (z przodu, nad wodą)
    L(T(1, 1.7), [3.4, 1.1, .7], [.1, .7, .9]),                                 //   wrzuca przynętę – kamera nurkuje za nią
    L(T(1, 3.0), [3.15, -.72, 1.95], [1.85, -.72, .7]),
    L(T(1, DP[0]), [3.05, -.72, 1.85], [2.05, -.78, .5]),
    Qk(T(6, 0), [-.7, .95, 2.3], [0, .5, 0]),                                // 6: pod wodą – karaś i okoń (wysokości nad dnem)
    Qk(T(6, 9), [-.35, .9, 2.1], [.05, .48, 0]),
    Qk(T(7, 1.5), [-.5, .95, 2.2], [0, .52, 0]),                              // 7: karp i sum przy dnie
    Qk(T(7, DP[6]), [-.45, .95, 2.25], [-.1, .52, 0]),
    Qk(T(8, 3.2), [-.55, .95, 2.2], [-.12, .42, 0]),                             // 8: sum idzie śladem ukleji – kamera płynie z nim
    Qk(T(8, 5.8), [-.1, .95, 2.3], [.3, .4, 0]), Qk(T(8, 8.6), [.85, .95, 2.4], [1.2, .4, 0]), Qk(T(8, 11.4), [1.8, .95, 2.4], [2.1, .4, 0]),
    Qk(T(8, DP[7]), [DX2 - .45, .95, 2.3], [DX2 - .15, .42, 0]),
    Q2(T(9, 3), [-.25, .9, 2.1], [0, .42, 0]),                                // 9–10: leszcz, karaś, karp, lin, kleń przy granulkach
    Q2(T(10, 0), [-.1, .9, 2.1], [.05, .38, 0]),
    Q2(T(10, DP[9]), [.05, .92, 2.25], [.1, .36, 0]),
    Q2(T(11, 7), [-.25, .98, 2.5], [.3, .48, -.2]),                           // 11: ławica płoci i rośliny (kryjówka)
    Q2(T(11, DP[10]), [-.1, .95, 2.35], [.2, .42, 0]),
    Q2(S0[12] - .9, [.1, .95, 2.3], [.2, .4, 0]),                      // 12: płoć, karp, okoń; wynurzenie na początku sc. 13
    L(S0[12] + .55, [2.9, .95, 3.6], [.35, .64, .8]),                             // 13: najpierw cała postać (stoi), potem kamera schodzi razem z klękaniem
    L(T(13, 2.6), [2.75, .82, 3.6], [.7, .16, .74]),                            // 9: płukanie dłoni za burtą – pół na pół
    L(S0[13] - 1.3, [2.67, .77, 3.6], [.7, .1, .74]),
    L(S0[13], [3.05, .98, 3.3], [.45, .66, .82]),                               //   wstaje – kamera unosi się razem z nim (głowa cały czas w kadrze)
    L(S0[13] + 1.2, [3.6, 1.15, 2.1], [.2, .74, .86]),
    L(S0[13] + 2.3, [3.8, 1.2, .3], [0, .5, .9]),                              // 10: zapowiedź
    L(T(14, DP[13]), [4.3, 1.35, 0], [0, .5, .9]),
  ];
}
function kluczeRzeka() {
  const glowa = (g, o, c) => { const [x0, y, z0] = KLEN(Math.max(g, T(5, .4))), x = x0, z = z0 - .25; return [g, NAD([x + o[0], y + o[1], z + o[2]], .3), [x + c[0], y + c[1], z + c[2]]]; };
  return [
    [T(2, 0), [XL - 6.6, 2.0, ZB0 + 5.8], [XL + .4, .7, ZB(2)]],            // 2: przepławka z daleka – „To łosoś”, badacz na kładce
    [T(2, 3.0), [XL - 5.0, 1.7, ZB0 + 3.4], [XL + .6, 1.0, ZB(2.5)]],         //   badacz wlewa wodę
    [T(2, 6.6), [XL - 3.3, 2.9, ZB0 + 2.4], [XL + .3, .15, ZB(1.6)]],                //   zapach spływa basenami, łososie stoją
    [T(2, 9.6), [XL - 3.6, .07, ZB0 + 3.6], [XL - .1, -.3, ZB0 + .2]],        //   pół na pół przy wejściu: łososie zawracają i spływają
    [T(2, DP[1]), [XL - 2.7, -.7, ZB0 + 5.2], [XL - .4, -.55, ZB0 + 3.0]],
    [T(3, 5), [XL - 2.6, -.75, ZB0 + 6.0], [XL - .5, -.62, ZB0 + 3.7]],          // 3: pod wodą – chmura zapachu rozlewa się w dół nurtu
    [T(3, DP[2]), [XL - 2.4, -.75, ZB0 + 5.2], [XL - .5, -.62, ZB0 + 2.9]],
    [T(4, 6), [XL - 2.3, -.75, ZB0 + 4.6], [XL - .75, -.5, ZB0 + 2.4]],          // 4: łososie wracają pod przepławkę
    [T(4, 11), [XL - 2.5, -.72, ZB0 + 4.6], [XL - .75, -.52, ZB0 + 2.7]],
    [T(4, DP[3]), ...glowa(T(4, DP[3]), [-1.5, .15, .7], [.1, -.14, .1]).slice(1)],
    glowa(T(5, 2.0), [-.85, .02, .05], [.0, -.12, 0]),                           // 5: zbliżenie głowy łososia – jamki nosowe
    glowa(T(5, 8), [-.8, .0, .1], [.0, -.11, .1]),
    glowa(T(5, DP[4]), [-.88, .04, .16], [.0, -.12, .2]),
    glowa(T(6, 4), [-1.25, .1, .7], [.1, -.24, .15]),                               // 6: odjazd – łososie w rzece
    glowa(T(6, DP[5]), [-1.6, .15, 1.1], [.1, -.36, .15]),
  ];
}

// =====================================================================================================
// ujęcie
// =====================================================================================================
function UJECIE(n) {
  if (RZEKA_SC(n)) return UJECIE_RZEKA(n);
  JEZIORO(); ujecie(S0[n - 1]);
  KL = kluczeJezioro(); const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM });
  const q = n >= 9 ? JQ2() : JQ(); ustawObszar(n === 1 ? LB[0] + 1 : q[0], n === 1 ? LB[1] : q[2]); babelki(); mul(); promienie(6, .3); kregi();

  // łódka (kołysze się) + wędkarz klęczący, zwrócony do prawej burty (+z łódki = świat +x); wędka leży na ławkach
  const lb = wstaw(REKWIZYTY.lodz({ wiosla: false }), LB[0], LB[1], { y: .2, rot: Math.PI / 2, cienie: false }); lb.rotation.order = 'YXZ';
  const ruchL = g => { lb.position.set(LB[0], LODZ_Y(g), LB[1]); lb.rotation.z = LODZ_PRZ(g); lb.rotation.x = LODZ_PRW(g); }; ruchL.dwa = true; anim.push(ruchL);
  const st = { mina: n === 14 ? 'zdziwiony' : 'zadowolony', korba: false, ulozL: undefined, ulozP: undefined, chwytL: .5, chwytP: .5, wzdluzP: false, kleczy: 1, chod: 0, krok: 0,
    wedkaNa: lb, wedkaNaPoz: WED_LOZ, wedkaNaQ: WED_LOZQ, wedkaNaW: 1 };
  const w = postaw(wedkarz3d(1.9, { kierunek: 0, st }), 0, 0, 0); lb.add(w); w.position.set(...SIEDZ); w.userData.kierunek = 0;
  const plF = g => n === 13 ? PLF(g) : 0;   // sc. 9: przesuwa się na kolanach ku burcie
  w.userData.ruch = g => ({ x: SIEDZ[0], y: SIEDZ[1] - .1 * plF(g), z: SIEDZ[2] + .26 * plF(g) });
  // przynęta w dłoniach (sc. 1, 10) – twister trzymany przed piersią
  const tw = PRZYNETY.twister({ dl: .16 }); lb.add(tw); tw.rotation.set(0, Math.PI, .1); const nosT = tw.userData.przyneta.nos.clone().applyEuler(tw.rotation);
  const dlonie = g => {
    const pl = plF(g);   // sc. 9: pochyla się nad burtą
    st.kleczy = pl; st.schyl = 1.33 * pl; st.zBioder = .72; st.glowaX = -.75 * pl; tw.visible = false;
    const loc = (x, y, z) => zLodzi(g, [x, y, z]);
    if (n === 1 || n === 14) { const [a, b, c] = RZ(g, n), pu = sm((g - RZUT + .04) / .16);
      const W = WYJ(g), wl = n === 14 ? W.lewa : 1; st.celL = loc(...(n === 14 ? DLON_L14(g) : DLON_L(g, n))); st.celP = loc(...(n === 14 ? CHWYT_14(g) : CHWYT_P(g, n))); st.ulozWL = wl; st.wL = n === 14 ? sm(W.lewa * 5) : 1; st.wP = n === 14 ? sm(W.siega * 5) : 1; st.ulozWP = n === 14 ? W.siega : 1; st.ulozL = 'zew'; st.ulozP = 'gw'; st.chwytKP = true;
      st.zgiecieP = n === 14 ? .25 + 1.6 * W.siega * (1 - W.kladzie) : lerp(.25, -.1, pu); st.chwytL = lerp(.35, .05, wl); st.chwytP = n === 1 ? lerp(.62, .12, pu) : lerp(.35, .62, sm((g - S0[13] - .6) / .3)); st.glowaX = .2 * (1 - a) * wl - .05 * b + (n === 14 ? .16 * W.siega * (1 - wl) : 0);
      if (n === 14) { const k = 1 - W.kladzie; tw.visible = g > S0[13] + .85; tw.rotation.set(0, Math.PI, .1 + 1.45 * k); nosT.copy(tw.userData.przyneta.nos).applyEuler(tw.rotation); const p = CHWYT_14(g); tw.position.set(p[0] + ODS[0] * W.kladzie, p[1] + ODS[1] - .02 * k, p[2] + ODS[2] * W.kladzie - .1 * (1 - sm(W.wyjmuje * 1.5))).sub(nosT); } }
    else if (n === 13) { // płukanie: dłonie w wodzie za burtą, ruch tam i z powrotem (3 razy); między płukaniami dłonie unoszą się nad wodę
      const u = g - T_PLUK(), fazy = PLUK.map(t0 => sm((u - t0) / .25) * (1 - sm((u - t0 - .8) / .25))), f = Math.max(...fazy), k = Math.sin(u * 9) * .09 * f;
      const yd = lerp(-.06, -.26, f);
      const nad = (x, q, z) => bez([ZWIS(q), [SIEDZ[0] + .26 * q, .95, .5], [x, .55, z + .06], [x, yd, z]], pl);   // dłonie idą łukiem NAD burtą, nigdy przez nią
      st.celL = loc(...nad(SIEDZ[0] + .16 + k, 1, .78)); st.celP = loc(...nad(SIEDZ[0] - .16 - k, -1, .8)); st.wL = st.wP = sm(pl * 5); st.chwytL = st.chwytP = .3; }
    else { st.celL = st.celP = null; st.wL = st.wP = 0; }
  };
  dlonie.dwa = true; anim.push(dlonie);
  if (n === 1) hook();

  // zapach rąk (sc. 1): żółte cząstki unoszą się od dłoni i przynęty; sc. 10 – słabiej
  if (n === 1 || n === 14) chmura(n === 1 ? 70 : 30, (g, i, r) => { const u = ((g * .25 + r[0]) % 1), c = zLodzi(g, [TRZYM[0] + .06, TRZYM[1], TRZYM[2]]);
    const a = r[1] * 6.28; return [c.x + Math.cos(a) * (.06 + .22 * u), c.y + .02 + .35 * u * r[2] - .05, c.z + Math.sin(a) * (.06 + .22 * u), Math.sin(Math.PI * u) * (n === 1 ? 1 : .6 * WYJ(g).lewa)]; });
  // płukanie (sc. 9): każda kolejna smuga zapachu w wodzie słabsza (mniej cząstek) – kręgi na wodzie przy dłoniach
  if (n === 13) { PLUK.forEach((t0, j) => { const ile = [60, 32, 14][j];
      chmura(ile, (g, i, r) => { const u = g - T_PLUK() - t0 - .1 - .7 * r[3]; if (u < 0 || u > 5) return null; const c = zLodzi(g, [SIEDZ[0] + (i % 2 ? .16 : -.16), 0, .72]);   // spływa z obu dłoni, rozchodzi się na boki i w dół
        const a = 6.28 * r[0], q = (.05 + .16 * u) * Math.sqrt(Math.abs(r[2])); return [c.x + Math.cos(a) * q + .1 * u, -.05 - .16 * u * Math.abs(r[1]), c.z + Math.sin(a) * q * 1.3, Math.min(1, u * 5) * (1 - u / 5)]; }, { kolor: '#f0c63a', op: .7 }); }); }

  // ---------- ryby jeziora ----------
  const plyw = (r, fn, h = .2) => { r.userData.ruch = g => { const k = p => { const yb = TEREN(p[0], p[2]); return [p[0], Math.min(-.3, Math.max(yb + h, p[1])), p[2]]; };
    const a = k(fn(g)), b = fn(g + .4), dx = b[0] - a[0], dz = b[2] - a[2], d = Math.hypot(dx, dz) || 1e-6; return { x: a[0], y: a[1], z: a[2], patrzNa: [a[0] + 3 * dx / d, a[2] + 3 * dz / d] }; }; return r; };
  if (n >= 6 && n <= 13) RYBY_JEZIORA(n, plyw);
  if (n >= 13) wazka(LB[0] + 1.6, 1.3, LB[1] - 1.4);
  return {};
}

// kierunek ryby z ograniczoną prędkością obrotu: kąt toru rozwinięty i dwa razy uśredniony w oknie ±okno s (zawrót 180° trwa ok. 1,5–2 s); tablica liczona raz, zależy tylko od czasu filmu
function gladkiKat(kier, od, doT, okno = .75) { const F = 30, N = Math.ceil((doT - od) * F), A = []; let p = null;
  for (let i = 0; i <= N; i++) { const [dx, dz] = kier(od + i / F); let a = Math.atan2(dz, dx); if (p !== null) a = p + Math.atan2(Math.sin(a - p), Math.cos(a - p)); A.push(p = a); }
  const W = Math.round(okno * F), sr = X => X.map((_, i) => { let q = 0; for (let j = -W; j <= W; j++) q += X[Math.max(0, Math.min(N, i + j))]; return q / (2 * W + 1); }), B = sr(sr(A));
  return g => { const u = Math.max(0, Math.min(N - 1e-6, (g - od) * F)), i = Math.floor(u); return B[i] + (B[i + 1] - B[i]) * (u - i); }; }

// ---------- nasze ryby (sc. 6–12): każda wpływa w kadr przy swoim słowie i odpływa poza kadr; stan zależy tylko od czasu filmu (ciągłe ujęcie bez przeskoków) ----------
function RYBY_JEZIORA(n, plyw) {
  if (n >= 6 && n <= 12) for (const [q, z] of [[JQ(), 77], [JQ2(), 131]]) drobiazgiDna(TEREN, m => { m.layers.set(NOINK); scene.add(m); }, q[0], q[2] - .3, { promien: 2.8, ziarno: z });   // kamyki i muszle w miejscach akcji
  const Q1 = JQ(), Q2 = JQ2(), wSc = (od, doT) => S0[n - 1] < doT && S0[n] > od;
  // gość: wpływa od strony −kier, staje przy (x, y nad dnem, z), powoli dryfuje, po „doT” odpływa dalej w tę samą stronę
  const gosc = (mk, od, doT, { q = Q2, x = 0, y = .4, z = 0, kier = 1, f = 0, dryf = .045 } = {}) => { od -= 1.9; if (!wSc(od, doT + 3)) return null;
    const r = postaw(mk(), q[0] - 3 * kier, q[1] + y, q[2] + z), fn = g => { const u = sm((g - od) / 2.9), w = Math.max(0, g - doT), u2 = 1 - Math.pow(1 - Math.max(0, Math.min(1, (g - od) / 2.9)), 2.2); void u;
      return [q[0] + kier * (-2.7 + (2.7 + x * kier) * u2 + dryf * (g - od) + .75 * w * w / (w + .8)), q[1] + y + .025 * Math.sin(.9 * g + f), q[2] + z + .05 * Math.sin(.35 * g + f)]; };
    r.userData.ruch = g => { const a = fn(g), b = fn(g + .35), dx = b[0] - a[0], dz = b[2] - a[2]; return { x: a[0], y: Math.min(-.3, Math.max(TEREN(a[0], a[2]) + .16, a[1])), z: a[2], patrzNa: [a[0] + 20 * (dx + .03 * kier), a[2] + 20 * dz] }; };
    return r; };
  // granulka pokarmu: opada, ryba ją chwyta w chwili te; wypluj = po chwili wylatuje z pyska
  const granulka = (r, te, kolor = '#d8432f', wypluj = false) => { if (!r || !wSc(te - 2.4, te + 3.5)) return; const g0 = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(.017, .017, .05, 10), toon(kolor)); m.rotation.z = 1.1; g0.add(m); otoczka(g0, .005); add(g0, 0, 0, 0); const S = V3();
    anim.push(g => { const P = r.userData.ryba.pysk(), u = g - te, k = r.userData.kierG || 1; let sk = sm((u + 2.4) / .4);
      if (u < 0) { const w = sm((u + .6) / .6); S.set(P.x + k * .1 * (1 - w), P.y - .11 * u * (1 - w), P.z); }
      else if (!wypluj || u < .8) sk = 1 - sm(u / .08);
      else { const v = u - .8; S.set(P.x + k * .3 * (1 - Math.exp(-4 * v)), P.y - .1 * v, P.z); sk = sm(v / .1) * (1 - sm((v - 2) / .6)); }
      g0.position.copy(S); g0.scale.setScalar(Math.max(.001, sk)); g0.visible = sk > .01; g0.rotation.y = .8 * g; }); };
  const podpis = (r, t, dx, dy, od, doT) => { if (!r) return; wskaz(t, 0, 0, 0, dx, dy, 'z', od, doT); przypnij(naRybie(r, -.45, .06), [0, 0, 0]); };

  // 6: karaś i okoń – nos reaguje na alaninę (zapach jedzenia płynie ku nim)
  const kar6 = gosc(() => karas3d(.24), T(6, .6), T(7, 2.6), { q: Q1, x: -.42, y: .42, z: .1, dryf: .02 });
  const oko6 = gosc(() => okon3d(.2), T(6, 1.35), T(7, .8), { q: Q1, x: .42, y: .84, z: -.15, kier: -1, f: 2, dryf: .02 });
  if (n === 6) { podpis(kar6, 'karaś', -60, 170, 1.3, 6.2); podpis(oko6, 'okoń', -30, -150, 2.3, 6.2);
    chmura(160, (g, i, r) => { const t = g - T(6, 3.2) - 8.5 * r[3]; if (t < 0 || t > 6) return null; const kr = i % 2 ? 1 : -1, R = i % 2 ? kar6 : oko6, P = R.userData.ryba.pysk(), d = 1.1 * (1 - t / 6); return [P.x + kr * d + .02 * Math.sin(3 * t + i), P.y + (r[1] - .5) * .5 * d + .02 * Math.sin(2 * t), P.z + (r[2] - .5) * .4 * d, Math.min(1, 2 * t) * Math.min(1, (6 - t) * 2)]; }, { kolor: '#ffe14a', r: .014, op: .95 }); }
  // 7–8: karp przy dnie; sum czeka, a potem rusza śladem ukleji
  const krp7 = gosc(() => karp3d(.23), T(7, 4.0), T(7, 9.2), { q: Q1, x: -.2, y: .72, z: -.1, dryf: .02 });
  if (n === 7) { wskaz('wąsiki = kubki smakowe', 0, 0, 0, -100, -150, 'z', 5.0, 8.4); przypnij(naRybie(krp7, -.02, -.05), [0, 0, 0]); }
  if (n === 7 || n === 8 || n === 9) { const od = T(7, 2.6), start = T(8, 3.6), s = postaw(sum3d(.24), Q1[0] - 3, Q1[1] + .3, Q1[2]);
    const cel = g => { const u = 1 - Math.pow(1 - Math.max(0, Math.min(1, (g - od) / 3)), 2.2), a = [Q1[0] - 3.4 + 2.85 * u + .01 * (g - od), Q1[1] + .27, Q1[2] + .15], w = sm((g - start) / 2.4), b = tropem(Q1, g - ZWL); const p = a.map((v, i) => lerp(v, b[i], w)); if (g > T(8, DP[7] - .6)) { const v = g - T(8, DP[7] - .6); p[0] += .7 * v * v / (v + .8); } return p; };
    s.userData.ruch = g => { const a = cel(g), b = cel(g + .35); return { x: a[0], y: Math.max(TEREN(a[0], a[2]) + .2, a[1]), z: a[2], patrzNa: [a[0] + 20 * (b[0] - a[0] + .03), a[2] + 20 * (b[2] - a[2])] }; };
    if (n === 7) { wskaz('smak całym ciałem', 0, 0, 0, 60, 170, 'z', 8.4, DP[6]); przypnij(naRybie(s, -.4, .02), [0, 0, 0]); }
    if (n === 8) { wskaz('linia boczna', 0, 0, 0, -40, -170, 'z', 11.0, DP[7]); przypnij(naRybie(s, -.45, .02), [0, 0, 0]); } }
  if (n === 7 || n === 8) { const uk = postaw(ukleja3d(.085), Q1[0] - 2, Q1[1] + .5, Q1[2]); uk.userData.ruch = g => { const a = tropem(Q1, g + .0), b = tropem(Q1, g + .3); return { x: a[0], y: a[1], z: a[2], patrzNa: [a[0] + 20 * (b[0] - a[0]), a[2] + 20 * (b[2] - a[2])] }; };
    chmura(420, (g, i, r) => { const te = SL0() + (i + r[3]) / 420 * D[7], u = g - te; if (u < .25 || u > 10) return null; const p = tropem(Q1, te), a = 6.28 * r[0] + 1.6 * u * (i % 2 ? 1 : -1) * Math.exp(-.25 * u), R = (.02 + .035 * Math.sqrt(u)) * (.4 + r[1]); return [p[0] - .12, p[1] + R * Math.sin(a), p[2] + R * Math.cos(a), Math.min(1, u * 3) * (1 - u / 10)]; }, { kolor: '#c8f4ff', r: .009, op: .9, nakladka: false });
    if (n === 8) { const noc = g => { const e = document.getElementById('noc'), l = g - S0[7]; if (e) e.style.opacity = (sm((l - .8) / 1.4) * (1 - sm((l - D[7] + 1.1) / 1))).toFixed(3); }; anim.push(noc); } }
  // 9: młode leszcze (alanina), karaś (kwasek wypluwa), karp i lin (kwasek smakuje)
  const L9 = [[0, 0, 0, 0], [-.42, .2, -.25, 1.3], [.3, .28, -.4, 2.4]].map(([x, y, z, f], i) => gosc(() => leszcz3d(.17), T(9, 1.5) + .2 * i, T(9, 7.3) + .1 * i, { x: x - .05, y: .42 + y, z, f }));
  L9.forEach((r, i) => granulka(r, T(9, 4.3 + .55 * i)));
  const kar9 = gosc(() => karas3d(.25), T(9, 8.1), T(9, 11.9), { x: .32, y: .48, z: .1, kier: -1 }); if (kar9) kar9.userData.kierG = -1;
  granulka(kar9, T(9, 8.75)); granulka(kar9, T(9, 10.4), '#ffe14a', true);
  const krp9 = gosc(() => karp3d(.23), T(9, 12.3), T(10, .3), { x: -.12, y: .72, z: -.25 }), lin9 = gosc(() => lin3d(.2), T(9, 12.8), T(10, .1), { x: .12, y: .3, z: .1, kier: -1 }); if (lin9) lin9.userData.kierG = -1;
  granulka(krp9, T(9, 13.7), '#ffe14a'); granulka(lin9, T(9, 14.2), '#ffe14a');
  // 10: leszcz, karaś, kleń – granulki z seryną
  const G10 = [[() => leszcz3d(.19), 2.6, -.1, .77, -.25, 1], [() => karas3d(.22), 3.0, .16, .56, -.05, -1], [() => klen3d(.17), 3.7, -.08, .42, .2, 1]].map(([mk, t, x, y, z, kier], i) => { const r = gosc(mk, T(10, t), T(11, 1.7) + .25 * i, { x, y, z, kier, f: i }); if (r) r.userData.kierG = kier; granulka(r, T(10, 6.0 + .5 * i), '#f0b429'); return r; }); void G10;
  // 11–12: ławica płoci – zapach suma: zbija się i chowa w roślinach; wzdręgi wypływają z roślin; okoń bez zmian
  const ROSL = [.95, -.75];
  if (n >= 6 && n <= 12) for (const [dx, dz] of [[.6, -.95], [1.0, -.55], [1.35, -.9], [.95, -1.25], [1.5, -.45]]) rdestnice(Q2[0] + dx, Q2[2] + dz, 1.15);
  if (n === 11 || n === 12) { const od = T(11, 1.4), sc = T(11, 5.9), kr = T(11, 7.6), wy = T(12, .2);
    const baza = g => { const a = 1 - Math.pow(1 - Math.max(0, Math.min(1, (g - od) / 2.8)), 2.2), h = sm((g - kr) / 2.2), w = sm((g - wy) / 2.6); return [Q2[0] - 3.1 + 2.8 * a + .03 * (g - od) + .95 * h - .9 * w - .07 * Math.max(0, g - wy), Q2[1] + .62 - .12 * h + .26 * w, Q2[2] + .1 - .85 * h + .5 * w]; };
    for (const [dx, dy, dz, f] of [[0, 0, 0, 0], [.42, .2, -.2, 1.1], [-.4, -.14, .12, 2.3], [.3, -.26, .1, .7], [-.34, .28, -.3, 3.1], [-.75, .06, -.1, 4]]) {
      const poz = g => { const b = baza(g), k = 1 - .48 * sm((g - sc) / 1.3); return [b[0] + dx * k + .02 * Math.sin(g + f), b[1] + dy * k + .015 * Math.sin(1.3 * g + f), b[2] + dz * k]; };
      const kier = g => { const a = baza(g - .3), b = baza(g + .3); return [b[0] - a[0] + .06 * (1 - 2 * sm((g - wy) / 1)), b[2] - a[2]]; };   // głowa wzdłuż drogi całej ławicy: po wypłynięciu z roślin dalej w lewo, bez zawracania
      const kt = gladkiKat(kier, od - 2, S0[12] + 2), r = postaw(plotka3d(.11), ...poz(S0[n - 1])); r.userData.ruch = g => { const p = poz(g), th = kt(g), d = [Math.cos(th), Math.sin(th)]; return { x: p[0], y: Math.max(TEREN(p[0], p[2]) + .14, p[1]), z: p[2], patrzNa: [p[0] + 20 * d[0], p[2] + 20 * d[1]] }; }; }
    if (n === 11) chmura(200, (g, i, r) => { const u = g - T(11, 4.0) - 2.6 * r[3]; if (u < 0 || u > 7) return null; return [Q2[0] - 1.5 + .5 * u + .25 * (r[0] - .5) * (1 + u), Q2[1] + .3 + .75 * r[1] + .03 * Math.sin(2 * u + i), Q2[2] + .25 - 1.0 * r[2], Math.min(1, u * 2) * (1 - u / 7) * 1.1]; }, { kolor: '#b7d84a', r: .012, op: .85 }); }
  for (const [i, [dx, dy, dz]] of [[0, .1, 0], [.35, .3, -.15], [.6, -.02, .1]].entries()) { const od = T(11, 8.2) + .25 * i, doT = T(11, 14); if (!(n === 11)) break;
    const fn = g => { const v = Math.max(0, g - od), s = .4 * v * v / (v + .7); return [Q2[0] + ROSL[0] + .2 + dx - .012 * (g - S0[10]) - s, Q2[1] + .45 + dy, Q2[2] + ROSL[1] + dz * .5 + .85 * sm(s / 1.1)]; }; void doT;
    const r = postaw(wzdrega3d(.13), ...fn(S0[10])); r.userData.ruch = g => { const a = fn(g), b = fn(g + .35); return { x: a[0], y: a[1], z: a[2], patrzNa: [a[0] + 20 * (b[0] - a[0] - .02), a[2] + 20 * (b[2] - a[2])] }; }; }
  gosc(() => okon3d(.2), T(11, 12.1), T(12, 99), { x: .06, y: .54, z: .25, kier: -1, dryf: .012 });
  gosc(() => karp3d(.23), T(12, 1.1), T(12, 99), { x: .42, y: .5, z: -.2, dryf: .03 });
  // tło: ukleje pod taflą
  const Q = n >= 9 ? Q2 : Q1; if (n !== 8) for (let i = 0; i < 6; i++) plyw(postaw(ukleja3d(.075), Q[0], -.4, Q[2]), g => [Q[0] - 1 + 1.3 * Math.cos(.15 * g + i * .5), -.38 - .05 * (i % 3), Q[2] - 2.4 + .5 * Math.sin(.15 * g + i * .5)], .3);
}

function UJECIE_RZEKA(n) {
  nowaScena({ ...LATO, ...WODA5, seed: 8 }); swiatRzeka(); ujecie(S0[n - 1]);
  KL = kluczeRzeka(); const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM });
  ustawObszar(XL - 1.5, ZB0 + 3); babelki(); mul(); promienie(6, .3); kregi();
  przeplawka();

  // badacz na kładce: wiadro z wodą, w której opłukał dłonie; od „wlewali” przechyla je nad basenem 3
  const st = { mina: 'spokojny', bezWedki: true, chwytL: .9, chwytP: .9, kleczy: 0, chod: 0, krok: 0, korba: false };
  const b = postaw(wedkarz3d(1.9, { kierunek: -Math.PI / 2, st, badacz: true }), ...BAD); b.userData.kierunek = -Math.PI / 2;
  // prawa dłoń trzyma pałąk za drewniany uchwyt, lewa podpiera dno i unosi je – kubeł przechyla się wokół uszu, pałąk zostaje w dłoni
  const wi = wiadro(), sg = struga(); add(wi, 0, 0, 0); add(sg, 0, 0, 0); const KAT = g => 1.95 * sm((g - T_WLEW()) / 1.15) * (1 - sm((g - T_WLEW() - 2.3) / 1)), LEJE = [T_WLEW() + .45, T_WLEW() + 1.75];
  const SRW = g => { const p = KAT(g) / 1.95; return V3(BAD[0] - .37 - .19 * p, BAD[1] + .9 + .09 * p, BAD[2] - .05); };
  const ustawB = g => { const k = KAT(g), p = k / 1.95, c = SRW(g), C = Math.cos(k), S = Math.sin(k);
    wi.position.copy(c); wi.userData.ustaw(k, g < LEJE[1] ? -.02 : -.5); const wg = wi.userData.warga(k);
    sg.userData.ustaw(V3(c.x + wg[0], c.y + wg[1], c.z), ZWODA_WLEW(), .45, sm((g - LEJE[1]) / .45), Math.min(1, Math.max(0, (g - LEJE[0]) / .42)), .03);
    st.celP = st.uchwytP = V3(c.x, c.y + wi.userData.uchwyt, c.z); st.wzdluzP = V3(0, 0, 1); st.kciukZgiety = true; st.wP = 1; st.chwytP = .95;
    const dx = .05, dy = WIA.ucho - WIA.h - .062; st.celL = V3(c.x + dx * C - dy * S, c.y + dx * S + dy * C, c.z + .02); st.wL = 1; st.ulozL = 'zew'; st.chwytL = .12; st.schyl = .06 + .5 * p; st.zBioder = .75; st.glowaX = .16 - .1 * p; };
  ustawB.dwa = true; anim.push(ustawB);
  // strumień i chmura zapachu: wlew → baseny w dół → rzeka
  chmura(260, (g, i, r) => { const t0 = T_WLEW() + .87 + r[3] * 1.3, s = (g - t0) * V_ZAP; if (s < 0) { // jeszcze w strumieniu z wiadra
      const f = (g - t0) / .42 + 1; if (f < 0 || f > 1) return null; const c = SRW(t0 - .42), w = wi.userData.warga(KAT(t0 - .42)), y0 = c.y + w[1], y1 = ZWODA_WLEW(), tk = Math.sqrt(2 * (y0 - y1) / 9.81), t = f * tk; return [c.x + w[0] - .45 * t + .03 * r[0], y0 - 4.905 * t * t, c.z + .04 * r[2], .7]; }
    const p = torZapachu(s, r), u = s - DL_PRZ; return [...p, u > 0 ? Math.max(0, 1 - u / 9) * 1.2 : 1]; });
  // łososie
  LOSOSIE.forEach((_, k) => { const r = postaw(losos3d(ZW_L[k].h), ...LOS(k, S0[n - 1]).slice(0, 3)); r.userData.bezKolizji = true;
    r.userData.ruch = g => { const [x, y, z, th] = LOS(k, g); return { x, y, z, patrzNa: [x + 3 * Math.cos(th), z + 3 * Math.sin(th)] }; }; });
  { const r = postaw(klen3d(.26), ...KLEN(S0[n - 1]).slice(0, 3)); KLEN5.r = r; r.userData.ruch = g => { const [x, y, z, th] = KLEN(g); return { x, y, z, patrzNa: [x + 3 * Math.cos(th), z + 3 * Math.sin(th)] }; }; }
  // inne ryby rzeki (tło): kleń i ukleje w nurcie
  for (let i = 0; i < 5; i++) { const r = postaw(ukleja3d(.075), XL - 3, -.4, ZB0 + 6); r.userData.ruch = g => { const x = XL - 3.2 + .5 * Math.sin(.2 * g + i), z = ZB0 + 6.5 + 1.2 * Math.sin(.12 * g + i * .8); return { x, y: -.35 - .04 * (i % 3), z, patrzNa: [x + .3 * Math.cos(.2 * g + i), z - 3] }; }; }
  { const r = postaw(klen3d(.17), XL - 3.5, -1, ZB0 + 8); r.userData.ruch = g => { const x = XL - 3.8 + .4 * Math.sin(.1 * g), z = ZB0 + 8.5; return { x, y: Math.max(TEREN(x, z) + .3, -1.1), z, patrzNa: [x, z - 3] }; }; }
  return {};
}

// ---------- wskaźnik jamek nosowych (sc. 5): przypięty do głowy łososia ----------
// punkt na rybie w jej własnym układzie (ułamki długości od pyska) → obiekt śledzący ten punkt w świecie (dla przypnij)
function naRybie(r, fx, fy) { const o = new THREE.Object3D(), A = r.userData.ryba.anat;
  const f = () => { r.updateMatrixWorld(true); o.position.copy(r.userData.wnetrze.localToWorld(V3(A.pysk[0] + fx * A.Lb, A.pysk[1] + fy * A.Lb, 0))); }; anim.push(f); return o; }
function naNozdrzu(r) { const o = new THREE.Object3D(); anim.push(() => { r.updateMatrixWorld(true); const A = r.userData.ryba.anat.nozdrza, P = A.map(a => r.userData.wnetrze.localToWorld(V3(...a))); o.position.copy(P[0].distanceTo(camera.position) < P[1].distanceTo(camera.position) ? P[0] : P[1]); }); return o; }
function jamki() {   // wskaźnik przypięty do głowy klenia (nozdrza tuż przed okiem, nad pyskiem)
  const r = KLEN5.r;
  wskaz('jamka nosowa', 0, 0, 0, -60, -170, 'z', 2.2, 12.6); przypnij(naNozdrzu(r), [0, .012, 0]);
}

// ---------- napisy (bez emoji: własne ikony SVG z atlas3d/ikony) ----------
const zr = t => `<div class="zrodlo3d" data-od=".3">Źródło: ${t}</div>`;
const I = n => `<img src="/atlas3d/ikony/${n}.svg">`;
const R = (ik, t, s, od) => `<div data-od="${od}">${I(ik)}<div>${t}${s ? `<small>${s}</small>` : ''}</div></div>`;
const krok = (od, doT, nr, t) => `<div class="krok" data-od="${od}" data-do="${doT - .3}"><b>${nr}</b><span>${t}</span></div>`;

// ---------- tablica „Jak ryba wącha?” (sc. 5): A – z góry: 2 jamki, w każdej 2 otworki; B – przekrój: woda przez rozetę; C – nos osobno od skrzeli ----------
const GLOWA_GORA = `<path d="M90 190 Q120 70 330 60 Q520 56 640 96 L760 120 L760 260 L640 284 Q520 324 330 320 Q120 310 90 190 Z" fill="url(#lsk)" stroke="#241726" stroke-width="7"/>
  <circle cx="330" cy="110" r="16" fill="#241726"/><circle cx="330" cy="270" r="16" fill="#241726"/>`;
const JAMKA = (cx, cy, id) => `<g id="${id}"><ellipse cx="${cx}" cy="${cy}" rx="64" ry="30" fill="#7a4b3c" stroke="#241726" stroke-width="5"/>
  <ellipse cx="${cx - 34}" cy="${cy}" rx="15" ry="13" fill="#1d1418"/><ellipse cx="${cx + 34}" cy="${cy}" rx="15" ry="13" fill="#1d1418"/></g>`;
const NOS_A = `<svg class="pan" viewBox="0 0 810 380" data-od="2.0" data-do="6.0" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">
  <defs><linearGradient id="lsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b5a44"/><stop offset=".5" stop-color="#6e7a5c"/><stop offset="1" stop-color="#4b5a44"/></linearGradient></defs>
  <g transform="translate(0 0)">${GLOWA_GORA}</g>
  <g data-od="2.2">${JAMKA(200, 140, 'j1')}${JAMKA(200, 240, 'j2')}</g>
  <g fill="#241726" stroke="#fffdf6" stroke-width="8" paint-order="stroke" font-size="30">
    <text x="560" y="196" text-anchor="middle" font-size="30">GŁOWA Z GÓRY</text>
    <text x="200" y="40" text-anchor="middle" data-od="2.4">2 JAMKI NOSOWE</text>
    <text x="200" y="352" text-anchor="middle" fill="#b3192b" data-od="5.2">2 OTWORKI W KAŻDEJ</text></g></svg>`;
const BLASZKI = Array.from({ length: 9 }, (_, i) => i);
const NOS_B = `<svg class="pan" viewBox="0 0 810 380" data-od="6.0" data-do="12.4" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">
  <defs><radialGradient id="jama" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#e6f5fd"/><stop offset="1" stop-color="#a9d6ef"/></radialGradient>
    <linearGradient id="roz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7b7c2"/><stop offset="1" stop-color="#d9687c"/></linearGradient></defs>
  <path d="M40 120 H770" stroke="#241726" stroke-width="7"/>
  <path d="M170 120 Q170 330 400 330 Q630 330 630 120" fill="url(#jama)" stroke="#241726" stroke-width="7"/>
  <rect x="150" y="104" width="44" height="32" fill="#fffdf6"/><rect x="606" y="104" width="44" height="32" fill="#fffdf6"/>
  <g id="rozeta">${BLASZKI.map(i => { const x = 268 + i * 33; return `<path d="M${x} 318 Q${x - 12} 250 ${x} ${190 + Math.abs(i - 4) * 10} Q${x + 12} 250 ${x} 318" fill="url(#roz)" stroke="#241726" stroke-width="4"/>`; }).join('')}
    <path d="M250 318 H560" stroke="#241726" stroke-width="7"/></g>
  <g id="rzesy" stroke="#241726" stroke-width="3">${Array.from({ length: 12 }, (_, i) => `<path id="rs${i}" d="M${200 + i * 36} 132 v-14"/>`).join('')}</g>
  <g id="nurtNos" fill="#2f6fd0">${Array.from({ length: 10 }, (_, i) => `<circle id="nn${i}" r="9" cx="-50" cy="-50"/>`).join('')}</g>
  <g data-od="6.1"><path d="M60 70 Q130 70 165 112" fill="none" stroke="#2f6fd0" stroke-width="8"/><path d="M152 92 L168 116 L140 112 Z" fill="#2f6fd0" stroke="#2f6fd0" stroke-width="4"/></g>
  <g data-od="7.1"><path d="M635 112 Q670 70 750 70" fill="none" stroke="#2f6fd0" stroke-width="8"/><path d="M736 56 L760 70 L736 84 Z" fill="#2f6fd0" stroke="#2f6fd0" stroke-width="4"/></g>
  <g fill="#241726" stroke="#fffdf6" stroke-width="8" paint-order="stroke" font-size="28">
    <text x="90" y="48" text-anchor="middle" fill="#2f6fd0" data-od="6.1">WLOT</text>
    <text x="720" y="48" text-anchor="middle" fill="#2f6fd0" data-od="7.1">WYLOT</text>
    <text x="400" y="372" text-anchor="middle" fill="#b3192b" data-od="8.7">ROZETA Z BLASZEK WĘCHOWYCH</text>
    <text x="400" y="176" text-anchor="middle" font-size="24" data-od="10.8">RZĘSKI PCHAJĄ WODĘ</text></g></svg>`;
const NOS_C = `<svg class="pan" viewBox="0 0 810 380" data-od="12.4" font-family="Anton" stroke-linecap="round" stroke-linejoin="round">
  <path d="M70 190 Q90 100 240 86 Q430 70 560 116 Q610 134 640 170 L740 110 Q722 190 740 270 L640 210 Q610 246 560 262 Q430 310 240 294 Q90 280 70 190 Z" fill="#e8dcc0" stroke="#241726" stroke-width="7"/>
  <circle cx="150" cy="166" r="11" fill="#241726"/><path d="M230 96 Q206 190 230 286" fill="none" stroke="#241726" stroke-width="5" opacity=".5"/>
  <g data-od="12.6"><ellipse cx="112" cy="140" rx="22" ry="11" fill="#7a4b3c" stroke="#241726" stroke-width="4"/>
    <path id="nosTor" d="M86 130 Q112 106 138 130" fill="none" stroke="#2f6fd0" stroke-width="6"/></g>
  <g data-od="13.1"><path d="M60 214 H200" stroke="#3aa35e" stroke-width="9"/><path d="M200 214 Q228 214 236 250" fill="none" stroke="#3aa35e" stroke-width="9"/><path d="M226 240 L238 262 L248 236 Z" fill="#3aa35e" stroke="#3aa35e" stroke-width="4"/>
    <rect x="196" y="190" width="40" height="80" rx="14" fill="#f2a9b6" stroke="#241726" stroke-width="4" opacity=".9"/></g>
  <path d="M150 128 Q160 170 196 196" fill="none" stroke="#b3192b" stroke-width="7" stroke-dasharray="12 12" data-od="13.6"/>
  <g data-od="13.6"><circle cx="172" cy="168" r="24" fill="#fff" stroke="#b3192b" stroke-width="6"/><path d="M156 152 L188 184" stroke="#b3192b" stroke-width="6"/></g>
  <g fill="#241726" stroke="#fffdf6" stroke-width="8" paint-order="stroke" font-size="28">
    <text x="112" y="86" text-anchor="middle" fill="#2f6fd0" data-od="12.6">NOS</text>
    <text x="360" y="230" fill="#3aa35e" data-od="13.1">PYSK – SKRZELA (ODDECH)</text>
    <text x="360" y="150" fill="#b3192b" data-od="13.6">NIE ŁĄCZĄ SIĘ</text>
    <text x="360" y="330" font-size="34" data-od="14.6">NOS = TYLKO WĘCH</text></g></svg>`;
const NOS_SVG = top => `<div class="tablica" style="top:${top}px" data-od="2.0"><div class="nag">Jak ryba wącha?</div><div class="pany">${NOS_A}${NOS_B}${NOS_C}</div>
  <div class="kroki">${krok(2.0, 3.2, '1', 'z przodu głowy: dwie jamki nosowe')}${krok(3.2, 5.3, '1', 'po jednej z każdej strony pyska')}${krok(5.3, 6.1, '2', 'w każdej dwa otworki')}
    ${krok(6.1, 7.5, '3', 'woda wpływa przednim otworkiem…')}${krok(7.5, 8.8, '3', '…i wypływa tylnym')}${krok(8.8, 10.8, '4', 'po drodze opływa rozetę z blaszek węchowych')}
    ${krok(10.8, 12.5, '5', 'wodę pcha ruch ryby i drobne rzęski')}${krok(12.5, 99, '6', 'nos nie łączy się z oddychaniem – służy tylko do węchu')}</div></div>`;
function animNosa() {
  anim.push(g => {   // panel B: kropelki wody płyną wlotem, nad rozetą, wylotem; rzęski falują (od „Pcha ją”)
    const u = g - T(5, 6.1); if (u < 0) return;
    for (let i = 0; i < 10; i++) { const e = document.getElementById('nn' + i); if (!e) continue; const f = ((u * .35 + i / 10) % 1);
      let x, y; if (f < .2) { const s = f / .2; x = 60 + 110 * s; y = 70 + 50 * s * s; } else if (f < .8) { const s = (f - .2) / .6; x = 170 + 460 * s; y = 120 + 150 * Math.sin(Math.PI * s); } else { const s = (f - .8) / .2; x = 630 + 120 * s; y = 120 - 50 * s; }
      e.setAttribute('cx', x.toFixed(1)); e.setAttribute('cy', y.toFixed(1)); }
    const k = sm((g - T(5, 10.8)) / .5);
    for (let i = 0; i < 12; i++) { const e = document.getElementById('rs' + i); if (!e) continue; const x = 200 + i * 36, d = 6 * k * Math.sin(g * 14 - i * .8);
      e.setAttribute('d', `M${x} 132 q${d.toFixed(1)} -7 ${(d * .4).toFixed(1)} -14`); }
    const roz = document.getElementById('rozeta'); if (roz) roz.setAttribute('fill-opacity', '1');
  });
}

// ---------- ikony wody z rąk / seryna / foka (sc. 4) i kafle liczb ----------
const SC = {
  1: () => { UJECIE(1); return `<h1 style="top:1060px" data-od=".3">Twoje ręce<br><span>pachną zagrożeniem</span></h1>
      <div class="chip" style="top:1348px" data-od="3.6">${I('kropla_wody')}1 : 80 000 000 000</div>`; },
  2: () => { UJECIE(2); return `<h1 style="top:250px" data-od=".2" data-do="4.6">To<br><span>łosoś</span></h1>
      <div class="chip" style="top:520px" data-od="1.0" data-do="4.6">Kanada · lata 50.</div>
      <div class="uwaga" style="top:1180px" data-od="3.2">woda, w której opłukano dłonie</div>
      <div class="uwaga" style="top:1310px" data-od="7.8">przerwa w wędrówce: co najmniej 5 min</div>
      ${zr('Fisheries Research Board of Canada, Annual Report 1954 · Progress Reports 1955–56 (Brett, Idler i in.)')}`; },
  3: () => { UJECIE(3); return `<div class="kafle2" style="top:1020px">
        <div data-od="4.4">${I('kropla_wody')}<span>1 część</span><b>: 80 mld</b><small>ryby już reagują</small></div>
        <div class="sred" data-od="7.8">${I('basen')}<span>1 kropla</span><b>≈ 1,6</b><small>basenu olimpijskiego</small></div></div>
      ${zr('FRB Canada Annual Report 1954 („1 part in 80,000,000,000”) · Drop (unit) · Olympic-size swimming pool (Wikipedia)')}`; },
  4: () => { UJECIE(4); return `<h1 style="top:250px" data-od=".1">Co tak<br><span>płoszy łososia?</span></h1>
      <div class="kafle2 trzy" style="top:1120px">
        <div class="zle" data-od="1.6">${I('dlon')}<span>Woda z rąk</span><b>silnie</b><small>w niej seryna z potu</small></div>
        <div class="sred" data-od="5.3">${I('kropla_wody')}<span>Seryna</span><b>słabiej</b><small>sama też płoszy</small></div>
        <div class="zle" data-od="8.5">${I('foka')}<span>Foka</span><b>też płoszy</b><small>i lew morski</small></div></div>
      <div class="uwaga" style="top:540px" data-od="13.9">a co z rybami z naszych wód?</div>
      ${zr('FRB Canada, Progress Reports 1955–56 · Idler, Fagerlund, Mayoh 1956, J. Gen. Physiol. 39: 889')}`; },
  5: () => { UJECIE(5); jamki(); animNosa(); return `<div class="chip" style="top:250px" data-od=".6">na przykład kleń</div>${NOS_SVG(940)}${zr('Fish anatomy · Olfaction (Wikipedia) · Kermen i in. 2013, Front. Neural Circuits 7: 62')}`; },
  6: () => { UJECIE(6); return `<h1 style="top:250px" data-od="6.4">Zapach<br><span>jedzenia</span></h1>
      <div class="chip" style="top:250px" data-od="3.6" data-do="6.3">nos reaguje na alaninę (aminokwas)</div>
      <div class="kafle2 trzy" style="top:1130px">
        <div data-od="11.6"><span>Aminokwas</span><b>1 g</b><small>rozpuszczony w wodzie</small></div>
        <div data-od="12.4"><span>Woda</span><b>10 mln l</b><small>czyli 10 000 m³</small></div>
        <div class="sred" data-od="13.9"><span>To aż</span><b>4 baseny</b><small>olimpijskie</small></div></div>
      ${zr('Bilberg i in. 2011, Aquat. Toxicol. 104: 145 (karaś, okoń) · Olivares i Schmachtenberg 2019, PeerJ 7: e7808 (próg ok. 10⁻⁹ M)')}`; },
  7: () => { UJECIE(7); return `<h1 style="top:250px" data-od=".8">A do tego<br><span>smak</span></h1>
      <div class="chip" style="top:520px" data-od="1.8" data-do="4.0">kubki smakowe nie tylko w pysku</div>
      ${zr('Barbel (anatomy) · Catfish · Taste (Wikipedia)')}`; },
  8: () => { UJECIE(8); return `<div class="noc" id="noc"></div><h1 style="top:250px" data-od=".5">Sum<br><span>w ciemności</span></h1>
      <div class="kafle2" style="top:1130px">
        <div class="ok" data-od="6.4">${I('zegar')}<span>Ślad rybki</span><b>do 10 s</b><small>sum idzie dokładnie po nim</small></div>
        <div class="sred" data-od="8.6">${I('wasy')}<span>Smak</span><b>niewiele</b><small>ważniejsza jest linia boczna</small></div></div>
      ${zr('Pohlmann i in. 2001, PNAS 98: 7371 · Pohlmann i in. 2004, J. Exp. Biol. 207: 2971')}`; },
  9: () => { UJECIE(9); return `<h1 style="top:250px" data-od="1.1" data-do="7.9">Każdy ma<br><span>swój gust</span></h1>
      <div class="kafle2" style="top:1130px" data-od=".1" data-do="7.9">
        <div class="ok" data-od="3.6"><span>Młody leszcz</span><b>59%</b><small>zjedzonych granulek<br>z alaniną</small></div>
        <div class="sred" data-od="5.6"><span>Bez dodatku</span><b>9%</b><small>zjedzonych granulek</small></div></div>
      <div class="kafle2" style="top:1130px" data-od="8" data-do="12.1">
        <div class="ok" data-od="8.2"><span>Karaś</span><b>77%</b><small>zjedzonych<br>zwykłych granulek</small></div>
        <div class="zle" data-od="9.8"><span>+ kwasek</span><b>19%</b><small>cytrynowy najczęściej<br>wypluwa</small></div></div>
      <div class="kafle2" style="top:1130px"><div class="ok" data-od="12.2"><span>Karp i lin</span><b>lubią kwasek</b><small>zjadają chętniej niż bez dodatku</small></div></div>
      ${zr('Kasumyan i Isaeva 2023, Vopr. Ikhtiol. 63(1): 81–109 (badania w akwarium)')}`; },
  10: () => { UJECIE(10); return `<h1 style="top:250px" data-od="1.0" data-do="8.5">Seryna<br><span>w smaku</span></h1>
      <div class="chip" style="top:250px" data-od="8.7">SMAK ≠ ZAPACH</div>
      <div class="uwaga" style="top:360px" data-od="9.9">woda z rąk płoszyła łososie mocniej niż sama seryna</div>
      <div class="kafle2 trzy" style="top:1130px">
        <div class="ok" data-od="2.5"><span>Leszcz</span><b>17%</b><small>z seryną (zwykłe: 9%)</small></div>
        <div class="ok" data-od="2.9"><span>Karaś</span><b>68%</b><small>z seryną (zwykłe: 70%)</small></div>
        <div class="ok" data-od="3.6"><span>Kleń</span><b>56%</b><small>z seryną (zwykłe: 26%)</small></div></div>
      ${zr('Kasumyan i Isaeva 2023 – % zjedzonych granulek; różnice nieistotne statystycznie')}`; },
  11: () => { UJECIE(11); return `<h1 style="top:250px" data-od=".7">Zapach<br><span>drapieżnika</span></h1>
      <div class="chip" style="top:520px" data-od="4.6">zapach suma w wodzie</div>
      <div class="kafle2 trzy" style="top:1130px">
        <div class="ok" data-od="5.4"><span>Płoć</span><b>chowa się</b><small>i zbija w ciasne stado</small></div>
        <div class="sred" data-od="9.3"><span>Wzdręga</span><b>wypływa</b><small>rzadziej w kryjówkach</small></div>
        <div data-od="12.1"><span>Okoń</span><b>nic</b><small>bez zmiany zachowania</small></div></div>
      ${zr('Šmejkal i in. 2018, Ecology and Evolution 8: 4544–4551')}`; },
  12: () => { UJECIE(12); return `<div class="chip" style="top:250px" data-od=".5">PŁOĆ · KARP · OKOŃ?</div>
      <div class="uwaga" style="top:360px" data-od="3.2">nie znalazłem takiego badania</div>
      <div class="chip" style="top:1040px;left:230px" data-od="6.2">łososie:</div>
      <div class="kafle2 trzy" style="top:1130px">
        <div class="zle" data-od="7.5">${I('dlon')}<span>1. płukanie</span><b>płoszy</b><small>silna reakcja</small></div>
        <div class="sred" data-od="8.2">${I('dlon')}<span>2. płukanie</span><b>słabiej</b></div>
        <div class="ok" data-od="9.4">${I('dlon')}<span>3. płukanie</span><b>jeszcze słabiej</b></div></div>
      ${zr('FRB Canada, Progress Reports 1955–56 (kolejne płukania tej samej dłoni)')}`; },
  13: () => { UJECIE(13); return `<div class="lista" style="top:1108px">${R('dlon', 'Opłucz dłonie', 'kilka razy, zanim złapiesz przynętę', 2.9)}${R('kropla_wody', 'W wodzie z łowiska', 'nie z butelki', 4.3)}${R('ok', 'Nie zaszkodzi', 'a może pomóc', 5.5)}</div>
      ${zr('FRB Canada, Progress Reports 1955–56 · wniosek praktyczny – patrz scenariusz')}`; },
  14: () => { UJECIE(14); return `<h1 style="top:1000px" data-od="2.7">Zimą najcieplej<br><span>na dnie?</span></h1>
      <div class="opis" style="top:1290px;max-width:740px" data-od="5.4">Następny odcinek · obserwuj<br><span style="color:#ffd400">@wisnia_wedkuje</span></div>`; },
};
uruchom({ sceny: SC, liczba: 14, tytul: 'RYBIA NAUKA <b>#05</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: n => ![1, 2, 6].includes(n), dlugosc: n => DP[n - 1], czas: n => ({ dl: D[n - 1], kotwice: KOTW?.[n - 1] || [] }),
  kadry: [[1, 4.5], [2, 4.2], [2, 8.4], [3, 8.5], [4, 9.5], [5, 9], [6, 5], [6, 14.5], [7, 6], [8, 9], [9, 5.5], [9, 10], [9, 14.5], [10, 7], [11, 8], [11, 14.5], [12, 10], [13, 4.2], [14, 6]] });
