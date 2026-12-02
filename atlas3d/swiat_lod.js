// Świat filmu „Okoń spod lodu”: zamarznięte jezioro w środku zimy (scenariusz: atlas3d/scenariusze/okon_lod.md).
// Jedno jezioro jak w filmach letnich (ta sama niecka, półka płycizny od zachodu, spad, górka), ale skute lodem:
//  – lód w kształcie jeziora (lodJeziora): śnieg z zaspami i wywianymi płatami czystego lodu, od spodu jasny sufit z pęknięciami,
//  – przeręble jako prawdziwe otwory (rant lodu, woda, wióry po świdrze, rozmoczony śnieg), pod wodą smuga światła z każdej,
//  – rząd otworów wzdłuż spadu (miejsce okonia zimą), jedna „samotna” przerębel z hooka na płyciźnie, ślady butów od brzegu,
//  – suche trzciny wystające z lodu przy brzegu (tam lód cieńszy – scena bezpieczeństwa), zaśnieżony las, niskie zimowe słońce,
//  – pod lodem: spad, górka, obumarłe resztki roślin i kamienie przy dnie.
import { nowaScena, swiatJezioro, trzciny, laka, kamien, konar, TEREN, ZIMA, detrytus } from './silnik.js';

export const LOD_G = .055, LOD_D = LOD_G - .16;   // wierzch i spód lodu (16 cm)
// punkt na danym z, w którym dno schodzi do głębokości gl (szukanie od zachodniego brzegu na wschód) – spad półki
export const spad = (z, gl = -2.5) => { for (let x = -30; x < 10; x += .05) if (TEREN(x, z) <= gl) return x; return 0; };
// pozycje (wyliczane po zbudowaniu terenu): przeręble wędkarza wzdłuż spadu, samotna przerębel z hooka, druga ekipa w oddali
export const MIEJSCA = {};
export const GORKA = { x: 4, z: 6, r: 4, top: -2.6 };

export const ZIMA_LOD = { ...ZIMA, niebo: ['#6f8fb3', '#a9bfd3', '#e9eef2'], mgla: '#e3e9ee', slonceP: [-35, 22, 12], slonceK: '#fff1dc', slonceI: 1.5, hemiI: 1.25,
  wodaC: '#4f8aa0', wodaG: '#173f55', wodaK: .13 };

export function ZIMOWE_JEZIORO(pora = ZIMA_LOD, o = {}) {
  nowaScena({ ...pora, seed: 23 });
  // teren najpierw (bez lodu), żeby wyliczyć spad; potem przeręble i ślady dokładnie na nim
  const przereble = [], sciezki = [];
  swiatJezioro({ polka: -1.5, gorka: GORKA, bezKonarow: true, snieg: true, lodNowy: { przereble, sciezki }, przedLodem: () => {
    // rząd otworów wzdłuż spadu (2,5–3 m głębokości), co ok. 1,6–2 m (przepisy: min. 1 m odstępu)
    const rzad = [];
    for (const [z, gl] of [[-3.2, -2.2], [-1.4, -2.6], [.6, -3], [2.4, -2.6], [4.2, -2.2]]) rzad.push([spad(z, gl), z]);
    MIEJSCA.rzad = rzad; MIEJSCA.glowna = rzad[2];
    MIEJSCA.samotna = [-21, -1.5];               // hook: jedna dziura na płyciźnie, daleko od ławicy
    MIEJSCA.druga = [-22.5, -6.2];               // drugi wędkarz: płaska półka (ok. 1,6 m, dno równe) – tu pokaz prowadzenia przynęt; 12 m od głównej przerębli (RAPR 5.5: ≥ 10 m)
    MIEJSCA.trzciny = [];
    // średnica 15 cm (typowy świder 130–150 mm; przepisy: do 20 cm); przy głównej przerębli wędkarz wybrał śryż czerpakiem
    rzad.forEach(([x, z], i) => przereble.push([x, z, .075, { czysta: i === 2, kier: Math.PI * .85 }]));
    przereble.push([...MIEJSCA.samotna, .075, { czysta: true, kier: 2.4 }], [...MIEJSCA.druga, .075, { czysta: true, kier: 1.2 }], [MIEJSCA.druga[0] + 1.4, MIEJSCA.druga[1] - 1.3, .075]);
    if (o.przereble) przereble.push(...o.przereble);
    // ślady: od brzegu (zachód) do samotnej przerębli, potem wzdłuż rzędu; druga ścieżka do drugiej ekipy
    const [sx, sz] = MIEJSCA.samotna, [gx, gz] = MIEJSCA.glowna;
    sciezki.push([[-33, -2.6], [-27, -2.2], [sx - .5, sz - .3]], [[sx + .4, sz + .2], [rzad[0][0] - .6, rzad[0][1] + .3], [rzad[1][0] - .5, rzad[1][1]], [gx - .5, gz], [rzad[3][0] - .5, rzad[3][1]], [rzad[4][0] - .4, rzad[4][1] - .3]],
      [[-33, -8], [-27, -7.2], [MIEJSCA.druga[0] + 1.6, MIEJSCA.druga[1] - .3]]);
  } });
  // suche trzciny wystające z lodu przy zachodnim brzegu i w zatoczce na północy (tam lód słabszy)
  for (const a of [2.9, 3.02, 3.14, 3.26, 3.38]) { const x = Math.cos(a) * 32 * .93, z = Math.sin(a) * 24 * .93; for (let d = .93; d > .6; d -= .005) { const xx = Math.cos(a) * 32 * d, zz = Math.sin(a) * 24 * d; if (TEREN(xx, zz) <= -.35) { trzciny(xx, zz, 14, 1.4, true); MIEJSCA.trzciny.push([xx, zz]); break; } } }
  // pod lodem: obumarłe resztki roślin na półce i przy krawędzi spadu (ostoja okonia zimą), kamienie i kłoda na spadzie
  laka(-17, -2, 3.2, 14, true); laka(-15.5, 3.5, 2.8, 12, true); laka(-19, 6, 3, 10, true);
  const [gx, gz] = MIEJSCA.glowna;
  kamien(gx + 1.6, gz - 1.2, .8); kamien(gx + 2.3, gz + .4, .6); kamien(gx + 1.1, gz + 1.8, .7);
  /* kłoda usunięta: na stromym spadzie sterczała w toni */
  // detrytus: opadłe liście, patyki, plamy mułu na półce, przy spadzie i pod główną przeręblą
  detrytus(gx, gz, 2.2, 160, false); detrytus(gx + 3.5, gz - 2, 2.5, 120); detrytus(-17, 1, 4, 160); detrytus(MIEJSCA.samotna[0] + 2, MIEJSCA.samotna[1], 3, 120);
  return MIEJSCA;
}
