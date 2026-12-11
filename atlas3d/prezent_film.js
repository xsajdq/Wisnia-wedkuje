// FILM „Prezent dla wędkarza” – makieta (scenariusz: atlas3d/scenariusze/prezent.md). Jedno ciągłe ujęcie w zimowym świecie z rzeką (swiat_lod_bezp.js):
// choinka z prezentami na brzegu → strumień (wędkarz w kamizelce i woderach: pas biodrowy, okulary) → brzeg (plecak, fotel), podbierak → lód (kombinezon) → choinka.
import { THREE, add, kam, postaw, wedkarz3d, okon3d, snieg, ustawObszar, ustawSufit, uruchom, TEREN, anim, sm, lerp, ujecie, wstaw } from './silnik.js';
import { podbierak3d } from './rekwizyty.js';
import { prezent, choinka, okulary, pasBiodrowy, plecak, fotel } from './prezenty.js';
import { ZIMOWE_JEZIORO_B, MIEJSCA_B as M, GRUBOSC_B } from './swiat_lod_bezp.js';
import { LOD_G } from './swiat_lod.js';
const LOD_D = LOD_G - GRUBOSC_B;

// ---------- czasy scen (s) – szacunkowo pod lektora ×1,1 ----------
const D = [6.2, 4.8, 4.6, 4.6, 5.6, 5.4, 5.4, 4.8, 6.6, 3.4];   /* dłuższe kwestie: metoda + korzyść */
const S0 = [0]; for (const d of D) S0.push(S0[S0.length - 1] + d);
const T = (n, t) => S0[n - 1] + t;
const stoj = (x, z) => Math.max(LOD_G + .014, TEREN(x, z) + .035);

// miejsca
const CH = [-34.8, -8.4], W1 = [-33.4, -6.9];      // choinka z prezentami i wędkarz na brzegu
const ST = [10.25, -25.2];                           // wędkarz w strumieniu (otwarty nurt, woda do kolan)
let SW;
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
const YW = .005;                                     // lustro wody w strumieniu

let KL = null;
function klucze() {
  const tb = stoj(...W1), tc = stoj(...CH), yS = YS(), [sx, sz] = ST, [bx, bz] = BRf(), yb = TEREN(bx, bz), [dx, dz] = SW;
  return [
    [0, [CH[0] + 2.2, tc + .8, CH[1] - 1.9], [CH[0] + .3, tc + .5, CH[1] + .1]],            // 1: zbliżenie na prezenty pod choinką…
    [1.6, [CH[0] + 2.5, tc + .9, CH[1] - 2.1], [CH[0] + .3, tc + .6, CH[1] + .2]],
    [3.6, [W1[0] + 3.6, tb + 1.5, W1[1] - 1.6], [W1[0] - .6, tb + .95, W1[1] - .6]],           // …odjazd: wędkarz przy choince
    [T(1, 5.8), [W1[0] + 3.8, tb + 1.6, W1[1] - 1.7], [W1[0] - .6, tb + .95, W1[1] - .6]],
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
    [T(9, 1.0), [dx - 2.6, 1.25, dz - .4], [dx + .55, .95, dz]],                                // 9: kombinezon – wędkarz od przodu
    [T(9, 5.4), [dx - 2.3, 1.2, dz - .3], [dx + .55, .95, dz]],
    [T(10, 3.2), [CH[0] + 9, 3.2, CH[1] + 2], [CH[0] + .5, tc + 1, CH[1] + .4]],               // 10: z powrotem do choinki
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
  ZIMOWE_JEZIORO_B(); ujecie(S0[n - 1]); SW = M.druga;
  KL = klucze();
  const p0 = CAM(S0[n - 1]); kam(p0[0], p0[1], { fov: 50, sciezka: CAM });
  ustawSufit(5); ustawObszar(W1[0] + 4, W1[1]); snieg();   // bez sufitu lodu: okoń w podbieraku jest nad wodą
  const tc = stoj(...CH);
  // choinka i prezenty
  wstaw(choinka({ h: 2.7 }), CH[0], CH[1], { y: tc - .03, cienie: true });
  const PR = [[.45, .32, .34, '#d8342b', '#f2c230', [.75, -.35], .3], [.34, .34, .26, '#2f6fd0', '#f4f8fb', [.55, .35], -.4], [.6, .3, .22, '#2f8a4a', '#d8342b', [.25, -.8], .9],
    [.3, .26, .42, '#f2c230', '#d8342b', [1.05, .15], .1], [.26, .22, .2, '#e8e8f0', '#2f6fd0', [-.2, -.75], -.2]];
  for (const [a, b, c, k, w, [ox, oz], r] of PR) wstaw(prezent({ a, b, c, kolor: k, wstazka: w }), CH[0] + ox, CH[1] + oz, { y: stoj(CH[0] + ox, CH[1] + oz) - .03, rot: r });
  // wędkarz na brzegu (zimą) – stoi przy choince, bez wędki
  const st1 = { mina: 'zadowolony', bezWedki: true };
  postaw(wedkarz3d(1.9, { zima: true, kierunek: Math.PI / 2 + .5, st: st1 }), W1[0], stoj(...W1), W1[1]);
  // wędkarz w strumieniu: kamizelka i wodery (strój letni), pas biodrowy i okulary polaryzacyjne
  const st2 = { mina: 'skupiony', korba: true, obrotyKorby: 0, ulozP: 'gora', ulozL: 'gw', chwytL: .9, chwytP: .95, wzdluzP: true };   /* łowi: wędka w prawej, lewa na korbce */
  const w2 = postaw(wedkarz3d(1.9, { kierunek: -Math.PI / 2, st: st2 }), ST[0], YS(), ST[1]);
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
  // wędkarz na lodzie (kombinezon): stoi przy przerębli
  const [dx, dz] = SW;
  postaw(wedkarz3d(1.9, { zima: true, kierunek: -Math.PI / 2, st: { mina: 'zadowolony', bezWedki: true } }), dx + .55, stoj(dx + .55, dz), dz);
  return {};
}

// ---------- napisy: żółty box (sprzęt), czerwony (bezpieczeństwo) ----------
const K = (t, s, od = .8, kl = '', top = 1330) => `<div class="karta ${kl}" style="top:${top}px" data-od="${od}">${t}${s ? `<small>${s}</small>` : ''}</div>`;
// karta prezentu: metoda połowu (dla kogo), nazwa, korzyść opisana z perspektywy kupującego („on łowi…”)
const P = (met, t, s, od = .8, kl = '') => K(`<span class="met"><b>METODA:</b>${met}</span><br>${t}`, s, od, kl, 1262);
const SC = {
  1: () => { UJECIE(1); return `<div class="pyt" style="top:360px" data-od=".2">NIE WIESZ,<br>CO KUPIĆ<br>WĘDKARZOWI?</div>` + K('NAJPIERW SPRAWDŹ, JAK ŁOWI', 'spinning, feeder czy spławik?', 2.6); },
  2: () => { UJECIE(2); return P('SPINNING', 'PAS BIODROWY', 'przynęty i szczypce ma zawsze przy sobie'); },
  3: () => { UJECIE(3); return P('SPINNING · MUCHA', 'KAMIZELKA WĘDKARSKA', 'wszystko ma pod ręką w kieszeniach'); },
  4: () => { UJECIE(4); return P('KAŻDA', 'OKULARY POLARYZACYJNE', 'bez odblasków zobaczy rybę pod wodą'); },
  5: () => { UJECIE(5); return P('SPINNING · MUCHA', 'WODERY', 'złowi tam, gdzie wcześniej nie mógł dorzucić'); },
  6: () => { UJECIE(6); return P('SPINNING · FEEDER', 'PLECAK WĘDKARSKI', 'cały sprzęt na plecach, dojdzie w każde miejsce'); },
  7: () => { UJECIE(7); return P('FEEDER · SPŁAWIK · KARP', 'FOTEL WĘDKARSKI', 'wygodnie przesiedzi cały dzień nad wodą'); },
  8: () => { UJECIE(8); return P('KAŻDA', 'PODBIERAK Z GUMOWANĄ SIATKĄ', 'pewnie wyjmie rybę i łatwo ją wypuści'); },
  9: () => { UJECIE(9); return P('LÓD · ŁÓDKA', 'KOMBINEZON WYPORNOŚCIOWY', 'ciepły i pomaga utrzymać się na wodzie', 1.4, 'c') + `<div class="chip" style="top:1090px" data-od=".4">prezent, który może uratować życie</div>`; },
  10: () => { UJECIE(10); return `<div class="cta" style="top:420px" data-od=".3">WYŚLIJ TO<br><span>KOMUŚ, KTO NIE WIE,<br>CO CI KUPIĆ</span></div>`; },
};
uruchom({ sceny: SC, liczba: 10, tytul: 'PREZENT <b>DLA WĘDKARZA</b>', ruchRzeczywisty: true, bezPrzenikania: true, ciagla: n => n > 1, dlugosc: n => D[n - 1],
  kadry: [[1, .6], [1, 5], [2, 3], [3, 3], [4, 3], [5, 3.5], [6, 3.5], [7, 3], [8, 3], [9, 3.5], [10, 3]] });
