// FILM „Prezent dla wędkarza” – makieta (scenariusz: atlas3d/scenariusze/prezent.md). Jedno ciągłe ujęcie w zimowym świecie z rzeką (swiat_lod_bezp.js):
// choinka z prezentami na brzegu → strumień (wędkarz w kamizelce i woderach: pas biodrowy, okulary) → brzeg (plecak, fotel), podbierak → lód (kombinezon) → choinka.
import { THREE, add, kam, postaw, wedkarz3d, okon3d, ustawObszar, ustawSufit, uruchom, TEREN, anim, sm, lerp, ujecie, wstaw,
  nowaScena, swiatJezioro, trzciny, pomost, kamien, LATO, NOC, ksiezyc } from './silnik.js';
import { podbierak3d, kladka, REKWIZYTY } from './rekwizyty.js';
import { prezent, choinka, okulary, pasBiodrowy, plecak, fotel, sanie, kulki, bon, kokarda } from './prezenty.js';
import { stworzRipper, stworzWoblera, stworzTwister } from './przynety.js';
import { koryto, STRUMIEN, RZEKA } from './swiat_lod_bezp.js';
import { GORKA } from './swiat_lod.js';

// ---------- świat: to samo jezioro z rzeką i strumieniem co zimą, ale latem (bez lodu i śniegu); finał nocą (księżyc, sanie Mikołaja) ----------
function LETNIE_JEZIORO(pora = LATO) {
  nowaScena({ ...pora, seed: 23 });
  swiatJezioro({ polka: -1.5, gorka: GORKA, bezKonarow: true, teren: H => koryto(STRUMIEN, koryto(RZEKA, H)) });
  for (const [x, z, n, r] of [[-28.6, -3, 14, 1.4], [-28, 1.5, 12, 1.2], [-25, -11.6, 12, 1.2], [29.5, -6.5, 10, 1.1], [29, 1.2, 9, 1]]) trzciny(x, z, n, r);
  pomost(-20, 21.5, 15.4); wstaw(kladka({ dl: 7.5 }), 11.75, -31, { y: .32, rot: 0 });
  kamien(31, -8, .9); kamien(35.5, -3.5, .7); kamien(12.6, -25.6, .6);
}

// ---------- czasy scen (s) – szacunkowo pod lektora ×1,1 ----------
const D = [11.5000, 5.3750, 5.7917, 5.7500, 8.9583, 6.4167, 6.1667, 5.9167, 7.7083, 14.9167, 4.5833];   /* dopasowane do lektora v4 (narzedzia/lektor_prezent.py → audio/prezent/plan.json) */
const S0 = [0]; for (const d of D) S0.push(S0[S0.length - 1] + d);
const T = (n, t) => S0[n - 1] + t;
const stoj = (x, z) => Math.max(.02, TEREN(x, z) + .01);   /* stoi na trawie */

// miejsca
const CH = [-34.8, -8.4], W1 = [-33.4, -6.9];      // choinka z prezentami i wędkarz na brzegu
const ST = [10.25, -25.2];                           // wędkarz w strumieniu (otwarty nurt, woda do kolan)
const SW = [-21.2, -7.6];                            // łódka na jeziorze (kombinezon wypornościowy)
const BR0 = [ST[0] - 2.5, ST[1] + .9];
// brzeg: najbardziej płaskie suche miejsce w pobliżu BR0 (fotel i plecak nie stoją na skarpie)
let BRc = null;
const BRf = () => BRc || (BRc = (() => { let best = BR0, kb = 1e9, rf = Math.PI / 2 - .35, c = Math.cos(rf), sn = Math.sin(rf);
  for (let ax = -2.5; ax <= 2.5; ax += .25) for (let az = -2.5; az <= 2.5; az += .25) { const x = BR0[0] + ax, z = BR0[1] + az;
    const h = [[-1, 1], [1, 1], [-1, -1], [1, -1], [0, 0]].map(([a, b]) => TEREN(x + a * .4 * c + b * .4 * sn, z - a * .4 * sn + b * .4 * c));
    const hp = [[.1, .9], [-1.5, -.95], [-2.9, -1.5]].map(([a, b]) => TEREN(x + a, z + b));   // plecak i podbierak też na suchym
    if (Math.min(...h, ...hp) < YW + .12) continue;
    const k = Math.max(...h) - Math.min(...h) + .02 * Math.hypot(ax, az); if (k < kb) { kb = k; best = [x, z]; } }
  return best; })());               // brzeg strumienia: fotel i plecak
const YW = 0;
const PM = [-20, .65];
const FOTEL1 = {};                               // pomost: oś x i wierzch desek                                         // lustro wody (bez lodu)

// finał nocą: kamera nisko przy choince, patrzy lekko w górę; księżyc w prawym górnym rogu kadru, sanie przelatują na jego tle
const K10 = (tc, u) => [[CH[0] + 6.6 - .5 * u, tc + 1.0 + .1 * u, CH[1] - 1.2 + .3 * u], [CH[0] + 1.0, tc + 1.75, CH[1] + 1.0]];
const KS = {};
function ksiezycITor() { const tc = stoj(...CH), [P, Tg] = K10(tc, .5).map(v => V3(...v)), d = Tg.clone().sub(P).normalize(), up = V3(0, 1, 0), r = d.clone().cross(up).normalize(), u2 = r.clone().cross(d).normalize();
  const kier = d.clone().addScaledVector(r, .12).addScaledVector(u2, .27).normalize();
  KS.ks = P.clone().addScaledVector(kier, 170).toArray(); const c = P.clone().addScaledVector(kier, 105);
  KS.tor = [c.clone().addScaledVector(r, -34), c.clone().addScaledVector(r, 34)]; }
let KL = null;
function klucze() {
  const tb = stoj(...W1), tc = stoj(...CH), yS = YS(), [sx, sz] = ST, [bx, bz] = BRf(), yb = TEREN(bx, bz), [dx, dz] = SW;
  const OK = new URLSearchParams(location.search).get('okladka');   /* okładka: stała kamera na spinningistę i fotel karpiowy z kokardą */
  if (OK) { const [cx, cy, cz, ox, oy, oz] = OK.split(',').map(Number), tg = [W1[0] + .25 + cx, tb + cy, W1[1] - .75 + cz], p = [tg[0] + ox, tg[1] + oy, tg[2] + oz]; return [[0, p, tg], [999, p, tg]]; }
  return [
    [0, [CH[0] + 2.2, tc + .8, CH[1] - 1.9], [CH[0] + .3, tc + .5, CH[1] + .1]],            // 1: zbliżenie na prezenty pod choinką…
    [1.6, [CH[0] + 2.5, tc + .9, CH[1] - 2.1], [CH[0] + .3, tc + .6, CH[1] + .2]],
    [3.6, [W1[0] + 3.6, tb + 1.5, W1[1] - 1.6], [W1[0] - .6, tb + .95, W1[1] - .6]],           // …odjazd: wędkarz przy choince
    [T(1, 5.9), [W1[0] + 3.8, tb + 1.6, W1[1] - 1.7], [W1[0] - .6, tb + .95, W1[1] - .6]],
    [T(1, 7.3), [W1[0] + 3.9, tb + 1.5, W1[1] - 2.6], [W1[0] + .2, tb + .8, W1[1] - 1.0]],      // żart: fotel karpiowy (prezent) obok spinningisty
    [T(1, D[0] - .4), [W1[0] + 3.7, tb + 1.45, W1[1] - 2.8], [W1[0] + .2, tb + .8, W1[1] - 1.0]],
    [T(2, 1.1), [sx - 2.2, yS + 1.2, sz + .6], [sx, yS + 1.0, sz]],                          // 2: przelot nad jeziorem do strumienia – pas biodrowy
    [T(2, 4.0), [sx - 2.1, yS + 1.15, sz + .75], [sx, yS + .98, sz + .02]],
    [T(3, .8), [sx - 1.9, yS + 1.45, sz + .45], [sx, yS + 1.3, sz]],                           // 3: kamizelka
    [T(3, 3.8), [sx - 1.8, yS + 1.45, sz + .6], [sx, yS + 1.3, sz]],
    [T(4, .8), [sx - 1.25, yS + 1.75, sz + .3], [sx, yS + 1.62, sz]],                          // 4: okulary – twarz
    [T(4, 4.0), [sx - 1.15, yS + 1.75, sz + .42], [sx, yS + 1.62, sz]],
    [T(5, 1.0), [sx - 2.5, yS + 1.75, sz - 1.5], [sx, yS + .82, sz]],                            // 5: wodery – cała postać w wodzie
    [T(5, 4.6), [sx - 2.6, yS + 1.8, sz - 1.2], [sx, yS + .82, sz]],
    [T(6, 1.0), [bx + 1.85, yb + .95, bz + 1.9], [bx + .1, yb + .02, bz + .92]],                // 6: plecak na brzegu (od strony wody)
    [T(6, 4.6), [bx + 1.75, yb + .92, bz + 2.05], [bx + .1, yb + .02, bz + .92]],
    [T(7, .9), [bx + 2.0, yb + 1.0, bz - .6], [bx, yb + .45, bz + .1]],                          // 7: fotel (i plecak obok)
    [T(7, 3.6), [bx + 1.9, yb + .95, bz - .8], [bx, yb + .45, bz + .1]],
    [T(8, .9), [sx - 4.5, yS + 2.1, sz - 2.05], [sx - .45, yS + .7, sz + .3]],                    // 8: podbierak
    [T(8, 3.6), [sx - 4.65, yS + 2.1, sz - 1.65], [sx - .45, yS + .7, sz + .3]],
    [T(9, 1.0), [dx - 2.6, 1.3, dz - .5], [dx + .1, .55, dz]],                                // 9: kombinezon – wędkarz od przodu
    [T(9, 5.4), [dx - 2.3, 1.25, dz - .35], [dx + .1, .55, dz]],
    [T(9, D[8] - .02), [dx - 2.3, 1.25, dz - .35], [dx + .1, .55, dz]],
    [T(10, 1.6), [PM[0], PM[1] + 1.15, 18.55], [PM[0], PM[1], 17.05]],                          // 10: pomost – mata z przynętami, kulkami i bonem (z góry)
    [T(10, 4.4), [PM[0], PM[1] + 1.05, 18.45], [PM[0], PM[1], 17.05]],
    [T(10, 5.1), [PM[0], PM[1] + .44, 18.2], [PM[0], PM[1], 17.92]],                           //   szczupak: duże gumy i woblery
    [T(10, 7.0), [PM[0], PM[1] + .43, 18.18], [PM[0], PM[1], 17.92]],
    [T(10, 7.5), [PM[0], PM[1] + .34, 17.49], [PM[0], PM[1], 17.27]],                            //   okoń: małe twistery
    [T(10, 8.5), [PM[0], PM[1] + .33, 17.48], [PM[0], PM[1], 17.27]],
    [T(10, 9.2), [PM[0], PM[1] + .62, 17.1], [PM[0], PM[1], 16.74]],                           //   karp: kulki proteinowe
    [T(10, 10.8), [PM[0], PM[1] + .6, 17.08], [PM[0], PM[1], 16.74]],
    [T(10, 11.5), [PM[0], PM[1] + .4, 16.43], [PM[0], PM[1], 16.17]],                             //   bon do sklepu wędkarskiego
    [T(10, D[9] - .02), [PM[0], PM[1] + .38, 16.41], [PM[0], PM[1], 16.17]],
    [T(11, 0), ...K10(tc, 0)],                                                               // 11: cięcie – noc przy choince, księżyc i sanie Mikołaja
    [T(11, D[10]), ...K10(tc, 1)],
  ];
}
const herm = (K, g, j) => {
  let i = 0; while (i < K.length - 2 && g > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], h = b[0] - a[0], u = Math.max(0, Math.min(1, (g - a[0]) / h));
  const nach = (p, q, k) => (q[j][k] - p[j][k]) / (q[0] - p[0]);
  const styczna = (m, k) => { if (m <= 0 || m >= K.length - 1) return 0; const d0 = nach(K[m - 1], K[m], k), d1 = nach(K[m], K[m + 1], k); return d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1); };
  const u2 = u * u, u3 = u2 * u;
  return a[j].map((v, k) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * styczna(i, k) + (-2 * u3 + 3 * u2) * b[j][k] + (u3 - u2) * h * styczna(i + 1, k));
};
const YS = () => Math.max(TEREN(...ST), YW - .3);   // wędkarz stoi na płyciźnie: woda do połowy łydek (widać wodery)
const CAM = g => [herm(KL, g, 1), herm(KL, g, 2), 50];
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

function UJECIE(n) {
  LETNIE_JEZIORO(n === 11 ? { ...NOC, przyciemnij: { jasnosc: .8, kolor: '#7088d4' } } : LATO);   /* noc jaśniejsza – widać choinkę i wędkarza */ ujecie(S0[n - 1]);
  KL = klucze();
  const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM });
  ustawSufit(5); ustawObszar(W1[0] + 4, W1[1]);
  const tc = stoj(...CH);
  // choinka i prezenty
  wstaw(choinka({ h: 2.7, zSniegiem: false }), CH[0], CH[1], { y: tc - .03, cienie: true });
  const PR = [[.45, .32, .34, '#d8342b', '#f2c230', [.75, -.35], .3], [.34, .34, .26, '#2f6fd0', '#f4f8fb', [.55, .35], -.4], [.6, .3, .22, '#2f8a4a', '#d8342b', [.25, -.8], .9],
    [.3, .26, .42, '#f2c230', '#d8342b', [1.05, .15], .1], [.26, .22, .2, '#e8e8f0', '#2f6fd0', [-.2, -.75], -.2]];
  for (const [a, b, c, k, w, [ox, oz], r] of PR) wstaw(prezent({ a, b, c, kolor: k, wstazka: w }), CH[0] + ox, CH[1] + oz, { y: stoj(CH[0] + ox, CH[1] + oz) - .03, rot: r });
  // wędkarz na brzegu przy choince, w czapce Mikołaja, bez wędki
  const st1 = { mina: 'zadowolony' };   /* spinningista z wędką */
  postaw(wedkarz3d(1.9, { czapka: 'mikolaj', kierunek: Math.PI / 2 + .5, st: st1 }), W1[0], stoj(...W1), W1[1]);
  // żart ze wstępu: fotel karpiowy z kokardą obok spinningisty (tylko w scenie 1)
  if (n === 1) { const fx = W1[0] + .5, fz = W1[1] - 1.5, y0 = stoj(fx, fz) - .02; const f = wstaw(fotel({ kolor: '#56603f' }), fx, fz, { y: y0, rot: 2.2, cienie: true });
    const kok = kokarda({ r: .08 }); wstaw(kok, fx, fz, { y: y0 + .62, rot: 2.2 }); FOTEL1.f = f; FOTEL1.k = kok; }
  // wędkarz w strumieniu: kamizelka i wodery, czapka Mikołaja, pas biodrowy i okulary polaryzacyjne
  const st2 = { mina: 'skupiony', korba: true, obrotyKorby: 0, ulozP: 'gora', ulozL: 'gw', chwytL: .9, chwytP: .95, wzdluzP: true };   /* łowi: wędka w prawej, lewa na korbce */
  const w2 = postaw(wedkarz3d(1.9, { czapka: 'mikolaj', kierunek: -Math.PI / 2, st: st2 }), ST[0], YS(), ST[1]);
  w2.userData.postac.miednica.add(pasBiodrowy(1.9));
  w2.userData.postac.glowa.add(okulary(1.9));
  // brzeg strumienia: fotel wędkarski przodem do wody i plecak obok
  const [bx, bz] = BRf(), yb = TEREN(bx, bz);
  { const rf = Math.PI / 2 - .35, c = Math.cos(rf), sn = Math.sin(rf), gr = (lx, lz) => TEREN(bx + lx * c + lz * sn, bz - lx * sn + lz * c);
    const nogi = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => gr(a * .33, b * .3)), y0 = Math.max(...nogi) - .015;   // rama w poziomie, najwyższy punkt gruntu pod nogą
    wstaw(fotel({ grunt: (lx, lz) => gr(lx, lz) - .015 - y0 }), bx, bz, { y: y0, rot: rf, cienie: true }); }
  wstaw(plecak(), bx + .1, bz + .9, { y: TEREN(bx + .1, bz + .9) - .01, rot: .98, cienie: true });
  // podbierak: leży na brzegu przy fotelu, w scenie 8 wędkarz trzyma go lewą ręką, obręcz w wodzie przed nim
  const pb = podbierak3d({ r: .3, gl: .38, dlS: 1.05 })   /* sztyca teleskopowa złożona */; add(pb, 0, 0, 0);
  const [sx, sz] = ST, yS = YS();
  const PODB = (() => { const H0 = V3(sx - .32, yS + .98, sz + .26), yk = YW + .1, L = .93 + .3, dy = H0.y - yk, hd = V3(-.8, 0, .6).normalize(), Lh = Math.sqrt(L * L - dy * dy);
    return [H0.clone().addScaledVector(hd, Lh).setY(yk), H0]; })();
  const podbF = g => { const w = sm((g - T(8, -.6)) / .8);
    const lez = [V3(bx - 1.5, TEREN(bx - 1.5, bz - .95) + .02, bz - .95), V3(bx - 2.9, TEREN(bx - 2.9, bz - 1.5) + .05, bz - 1.5)];   /* leży na brzegu obok plecaka */
    const tr = PODB;   /* obręcz przy tafli przed wędkarzem; dłoń 0,93 m od obręczy po sztycy (złożona sztyca 1,05 m, uchwyt na końcu) */
    const sr = lez[0].clone().lerp(tr[0], w), dl = lez[1].clone().lerp(tr[1], w);
    pb.userData.ustaw(sr, dl, { worek: 1 + .35 * w });
    const chw = tr[1].clone().lerp(tr[0], .1);   /* lewa dłoń obejmuje sztycę kilka cm od końca */
    st2.celL = w > .02 ? chw : null; st2.wL = w; st2.chwytL = lerp(.9, .97, w); st2.ulozL = w > .5 ? 'gora' : 'gw';
    /* przy podbieraniu wędka uniesiona wysoko w prawej ręce (ryba prowadzona do siatki) */
    st2.chwytWedki = [lerp(-.035, -.17, w), lerp(.59, .68, w), lerp(.14, .16, w)]; st2.kierWedki = [lerp(-.16, -.85, w), lerp(.8, .95, w), lerp(.58, .3, w)];
    st2.wzdluzL = w > .5 ? tr[0].clone().sub(tr[1]) : null; podbF.sr = sr; podbF.w = w; };
  podbF.dwa = true; podbF(S0[n - 1]); anim.push(podbF);
  /* po animacji postaci: koniec sztycy wychodzi kilka cm za zaciśniętą dłonią (dłoń naprawdę obejmuje sztycę) */
  anim.push(g => { if (!(podbF.w > .02)) return; w2.updateMatrixWorld(true); const Lr = w2.userData.postac.lewa, h = Lr.uchwyt.getWorldPosition(V3(0, 0, 0)).lerp(Lr.kc.getWorldPosition(V3(0, 0, 0)), .55), sr = podbF.sr;   /* sztyca w pięści: nad zgiętymi palcami, pod kciukiem */
    const end = h.clone().add(h.clone().sub(sr).normalize().multiplyScalar(.04)); pb.userData.ustaw(sr, end.lerp(st2.celL, 1 - podbF.w), { worek: 1 + .35 * podbF.w }); });
  // okoń w siatce podbieraka (tylko w scenie 8)
  const [rx, , rz] = PODB[0].toArray(), ry = PODB[0].y - .19;
  const ryba = postaw(okon3d(.26, { mina: 'czujny' }), rx, ry, rz);
  ryba.userData.ruch = g => ({ x: rx + .01 * Math.sin(g * 9), y: ry + .01 * Math.sin(g * 7), z: rz });
  anim.push(g => { ryba.visible = g > T(8, -.2) && g < T(9, 0); });
  // łódka na jeziorze: wędkarz w czerwonym kombinezonie wypornościowym (strój zimowy) i czapce Mikołaja siedzi na ławce
  const [dx, dz] = SW;
  const lb = wstaw(REKWIZYTY.lodz({ wiosla: false }), dx, dz, { y: .2, rot: Math.PI, cienie: false }); lb.rotation.order = 'YXZ';
  anim.push(t => { lb.position.y = .2 + .02 * Math.sin(t * 1.7); lb.rotation.z = .015 * Math.sin(t * 1.3); });
  const w3 = postaw(wedkarz3d(1.9, { zima: true, czapka: 'mikolaj', siedzi: true, kierunek: -Math.PI / 2, st: { mina: 'zadowolony', bezWedki: true } }), dx + .1, -.2, dz);
  w3.userData.ruch = t => ({ x: dx + .1, y: -.2 + .02 * Math.sin(t * 1.7), z: dz });
  // pomost (scena 10): przynęty na szczupaka i okonia, kulki proteinowe i bon na deskach
  if (n === 10 || n === 9) { const [px, py] = PM;
    const yM = .012, mata = new THREE.Mesh(new THREE.BoxGeometry(.62, yM, 2.3), new THREE.MeshToonMaterial({ color: '#4a6a52' })); mata.receiveShadow = true; add(mata, px, py + yM / 2, 17.05);   /* mata wędkarska na deskach */
    const py2 = py + yM;
    const poloz = (o, x, z, rot, y = .012) => { const w = new THREE.Group(); o.rotation.x = -Math.PI / 2; w.add(o); w.rotation.y = rot; add(w, x, py2 + y, z); return w; };
    poloz(stworzRipper({ dl: .17, kolor: '#f2f0e6', grzbiet: '#4f7aa6' }), px - .03, 17.97, .06, .018);
    poloz(stworzWoblera({ dl: .15, malowanie: 'firetiger' }), px - .02, 17.85, -.05, .016);
    poloz(stworzRipper({ dl: .15, kolor: '#c8e03c', grzbiet: '#2f6b2a' }), px - .03, 17.73, .04, .016);
    poloz(stworzTwister({ dl: .065, kolor: '#c8e03c' }), px - .045, 17.27, .12, .008);
    poloz(stworzTwister({ dl: .065, kolor: '#e2622a', glowka: '#3b3f48' }), px + .035, 17.2, -.1, .008);
    poloz(stworzTwister({ dl: .06, kolor: '#f4efe2', glowka: '#e2452a' }), px - .03, 17.13, .05, .008);
    wstaw(kulki(), px + .03, 16.66, { y: py2 - .001, rot: .35, cienie: true });
    wstaw(bon(), px, 16.1, { y: py2, rot: 0, cienie: true }); }
  // noc (finał): księżyc nad lasem za choinką, na jego tle przelatują sanie Mikołaja z reniferami (ciemna sylwetka)
  if (n === 11) { ksiezycITor(); const [cx, cy, cz] = KS.ks; ksiezyc(cx, cy, cz, 9);
    const sn = sanie(); sn.scale.setScalar(2.8); add(sn, 0, 0, 0); const [a, b] = KS.tor;
    anim.push(g => { const u = (g - T(11, .3)) / 3.6, p = a.clone().lerp(b, u); sn.position.copy(p).add(V3(0, 2 * Math.sin(u * Math.PI) - 5.5, 0));   /* środek sylwetki (nie płozy) na tle tarczy */ sn.lookAt(p.clone().add(b.clone().sub(a)));
      sn.rotateY(-Math.PI / 2); sn.visible = u > -.05 && u < 1.05; sn.userData.anim(g); }); }
  return {};
}

// ---------- napisy: żółty box (sprzęt), czerwony (bezpieczeństwo) ----------
const K = (t, s, od = .8, kl = '', top = 1330, doT) => `<div class="karta ${kl}" style="top:${top}px" data-od="${od}"${doT ? ` data-do="${doT}"` : ''}>${t}${s ? `<small>${s}</small>` : ''}</div>`;
// karta prezentu: metoda połowu (dla kogo), nazwa, korzyść opisana z perspektywy kupującego („on łowi…”)
const P = (met, t, s, od = .8, kl = '', doT) => K(`<span class="met"><b>METODA:</b>${met}</span><br>${t}`, s, od, kl, 1262, doT);
const SC = {
  1: () => { UJECIE(1); return `<div class="pyt" style="top:360px" data-od=".2" data-do="6.9">NIE WIESZ,<br>CO KUPIĆ<br>WĘDKARZOWI?</div>` + K('NAJPIERW SPRAWDŹ, JAK ŁOWI', 'spinning, feeder czy spławik?', 1.9, '', 1330, 6.9)
    + K('FOTEL KARPIOWY DLA SPINNINGISTY?', 'może nigdy nie zostać użyty', 7.1); },
  2: () => { UJECIE(2); return P('SPINNING', 'PAS BIODROWY', 'przynęty i szczypce ma zawsze przy sobie'); },
  3: () => { UJECIE(3); return P('SPINNING · MUCHA', 'KAMIZELKA WĘDKARSKA', 'wszystko ma pod ręką w kieszeniach'); },
  4: () => { UJECIE(4); return P('KAŻDA', 'OKULARY POLARYZACYJNE', 'bez refleksów zobaczy rybę pod wodą'); },
  5: () => { UJECIE(5); return P('SPINNING · MUCHA · KARP', 'WODERY', 'złowi tam, gdzie wcześniej nie mógł dorzucić'); },
  6: () => { UJECIE(6); return P('SPINNING · FEEDER', 'PLECAK WĘDKARSKI', 'cały sprzęt na plecach, dojdzie w każde miejsce'); },
  7: () => { UJECIE(7); return P('FEEDER · SPŁAWIK · KARP', 'FOTEL WĘDKARSKI', 'wygodnie przesiedzi cały dzień nad wodą'); },
  8: () => { UJECIE(8); return P('KAŻDA', 'PODBIERAK Z GUMOWANĄ SIATKĄ', 'pewnie wyjmie rybę i łatwo ją wypuści'); },
  9: () => { UJECIE(9); return P('LÓD · ŁÓDKA', 'KOMBINEZON WYPORNOŚCIOWY', 'ciepły i pomaga utrzymać się na wodzie', 2.5, 'c') + `<div class="chip" style="top:1090px" data-od=".4">prezent, który może uratować życie</div>`; },
  10: () => { UJECIE(10); return K('PRZYNĘTY, ZANĘTY, ŻYŁKA?', 'tu musisz wiedzieć, na co łowi', .4, '', 1330, 4.6)
    + P('SPINNING · SZCZUPAK', 'DUŻE GUMY I WOBLERY', '', 4.8, '', 7.05) + P('SPINNING · OKOŃ', 'MAŁE TWISTERY', '', 7.15, '', 8.7)
    + P('KARP', 'KULKI PROTEINOWE', '', 8.8, '', 11.0) + K('NIE MASZ PEWNOŚCI?', 'zapytaj w jego sklepie albo kup bon', 11.1); },
  11: () => { UJECIE(11); return `<div class="cta" style="top:640px" data-od=".3">WYŚLIJ TO<br><span>KOMUŚ, KTO NIE WIE,<br>CO CI KUPIĆ</span></div>`; },
};
uruchom({ sceny: SC, liczba: 11, tytul: 'PREZENT <b>DLA WĘDKARZA</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: n => n > 1 && n < 11, dlugosc: n => D[n - 1],
  kadry: [[1, .6], [1, 4.5], [1, 8.5], [2, 3], [3, 3], [4, 3], [5, 3.5], [6, 3.5], [7, 3], [8, 3], [9, 3.5], [10, 2.5], [10, 6], [10, 8.2], [10, 10.5], [10, 13.5], [11, 2.1], [11, 4]] });
