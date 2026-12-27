// FILM „Rybia Nauka #07 – czy ryba może mieć gorączkę?”
// Lektor i źródła: data/nauka/goraczka.json, scenariusz: nauka/scenariusze/goraczka.md.
import { nauka, add, THREE, NOINK, POSTACIE, scene, anim, sm, lerp, ryba3d, chmura, zr, R, ryba2, SA, CHLOD, DZIEN9, UPAL, DOJ, ODP, BRYLA, TWOR, TEX, RAMKA, tab, Txt, TLK, RYBKA, H, HH, K2, KD, CTA, PODP, DANIO, WIRUS, AKWA, PLYNIE, postaw } from './nauka_film.js';
const D = [5.7, 13.3, 10.4, 14.0, 11.6, 7.5, 17.8, 10.8, 15.4, 10.7, 17.7, 11.6];
const DP = [5.7, 13.3, 10.4, 14.0, 11.6, 7.5, 17.8, 10.8, 15.4, 10.7, 17.7, 11.6];
const KOTW = null;
const F = nauka({ nr: 7, D, DP, KOTW }), { S0, T, POMOST, CIAG } = F;
const KA = w => ryba3d('karp', w), ZR = zr('Cell Host & Microbe 2017');

// ---------- grzałka akwariowa: szklana rura ze spiralą, świeci i puszcza ciepłe smugi ----------
const GRZALKA = (Z, dx, dz, on = -9) => { const G = new THREE.Group(), zar = TWOR('#ffffff'), grzeje = g => sm((g - on) / .9), D3 = (o, y) => { o.position.y = y; G.add(o); return o; };
  D3(BRYLA(new THREE.CylinderGeometry(.036, .036, .09, 24), '#2f3540'), .62); D3(BRYLA(new THREE.SphereGeometry(.034, 20, 14), '#d8e4ea'), .13); const rura = D3(BRYLA(new THREE.CylinderGeometry(.034, .034, .45, 28), '#e9f1f3'), .35), C0 = new THREE.Color('#5b6470'), C1 = new THREE.Color('#ff3b12'), S0r = new THREE.Color('#ffffff'), S1r = new THREE.Color('#ffb27a');
  for (let i = 0; i < 9; i++) { const p = D3(new THREE.Mesh(new THREE.TorusGeometry(.0355, .0052, 8, 28), zar), .17 + i * .045); p.rotation.x = Math.PI / 2 + .22; }
  [.22, .5].forEach(y => { const u = D3(BRYLA(new THREE.TorusGeometry(.042, .009, 10, 28), '#39424d'), y); u.rotation.x = Math.PI / 2; });
  D3(BRYLA(new THREE.BoxGeometry(.16, .03, .12), '#39424d'), .075);
  G.traverse(o => o.layers.set(POSTACIE)); G.position.set(Z.x + dx, Z.b, Z.z + dz); scene.add(G); anim.push(g => { const k = grzeje(g); zar.color.lerpColors(C0, C1, k); rura.material.color.lerpColors(S0r, S1r, k); });
  const bl = new THREE.Mesh(new THREE.PlaneGeometry(.75, .95), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,150,60,.75)'); g.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })() })); bl.layers.set(NOINK); bl.position.set(Z.x + dx, Z.b + .36, Z.z + dz - .05); scene.add(bl); anim.push(g => { bl.material.opacity = grzeje(g) * (.75 + .15 * Math.sin(2.2 * g)); }); return G; };

// ---------- trzy połączone komory (24, 28, 32°C): przegrody z oknem, kolorowe tylne ścianki ----------
const PK = .3, OKNO = [.21, .39], KOL = ['#5fb4e6', '#7fd08a', '#ff8f5c'];
const KOMORY = (Z, KOLK = KOL) => { const nK = KOLK.length, SR = [...Array(nK - 1)].map((_, i) => i + 1 - nK / 2); const G = new THREE.Group(), D3 = (o, x, y, z) => { o.position.set(x, y, z); G.add(o); return o; }, W = nK * PK, gl = .42, h = .6;
  D3(BRYLA(new THREE.BoxGeometry(W + .05, .035, gl), '#4a535f'), 0, .017, 0);
  KOLK.forEach((k, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(PK - .02, h, .014), TWOR(k)); D3(m, (i - (nK - 1) / 2) * PK, .035 + h / 2, -gl / 2); });
  [-nK / 2, nK / 2].forEach(i => D3(BRYLA(new THREE.BoxGeometry(.022, h, gl), '#dfe8ea'), i * PK, .035 + h / 2, 0));
  SR.forEach(i => { D3(BRYLA(new THREE.BoxGeometry(.022, OKNO[0] - .035, gl), '#dfe8ea'), i * PK, (OKNO[0] + .035) / 2, 0); D3(BRYLA(new THREE.BoxGeometry(.022, h + .035 - OKNO[1], gl), '#dfe8ea'), i * PK, (h + .035 + OKNO[1]) / 2, 0); });
  D3(BRYLA(new THREE.BoxGeometry(W + .05, .024, .03), '#4a535f'), 0, h + .045, -gl / 2);
  G.traverse(o => o.layers.set(POSTACIE)); G.position.set(Z.x, Z.b, Z.z); scene.add(G); return G; };
// ryba płynąca po kluczach K = [[start, czas trwania, x, y]…] (x względem stanowiska): przed ruszeniem obraca się łagodnie głową w stronę celu i dopiero wtedy płynie
const OBR = 1.4;
const JEDZIE = (r, Z, [x0, y0, dz, f, kier0 = 1], K, { okno = false, buja = .02 } = {}) => { r.userData.bezKolizji = true;
  const poz = (g, j) => { let v = [x0, y0][j], p = v; for (const k of K) { v += (k[2 + j] - p) * sm((g - k[0]) / k[1]); p = k[2 + j]; } return v; };
  const kat = g => { let a = kier0 > 0 ? 0 : 1, s = kier0, X = x0; for (const [t, , x] of K) { const n = Math.sign(x - X) || s; if (n !== s) { a += (n < 0 ? 1 : -1) * sm((g - t + OBR * .8) / OBR); s = n; } X = x; } return a * Math.PI; };
  const wOkn = g => { let w = 0; for (const [t, d] of K) w = Math.max(w, sm((g - t + 1.1) / 1.6) * (1 - sm((g - t - d + .4) / 1.6))); return w; };   // okno między komorami: ryba schodzi na jego wysokość, zanim ruszy
  const ruch = g => { const X = poz(g, 0), Y = poz(g, 1), a = kat(g); return { x: Z.x + X + buja * Math.sin(.5 * g + f), y: Z.b + (okno ? lerp(Y, .3 + (y0 - .3) * .12, wOkn(g)) : Y) + .008 * Math.sin(.9 * g + f), z: Z.z + dz + .012 * Math.sin(.37 * g + 2 * f), patrzNa: [Z.x + X + 20 * Math.cos(a), Z.z + dz + 20 * Math.sin(a)] }; };
  const p = ruch(0); postaw(r, p.x, p.y, p.z); r.userData.ruch = ruch; return r; };
const PODPISY = (od, y = 612) => [24, 28, 32].map((t, i) => PODP([290, 540, 790][i], y, t + '°C', ['#1f6fae', '#2b8a47', '#cf4a1c'][i], od[i], 140)).join('');

// ---------- jedno ujęcie, sc. 1–10: akwarium z grzałką (A) → trzy komory (B) → danio (C) ----------
const XA = -22.4, XB = XA + 2.0, XC = XB + 1.9, DW = 1.24;
// 15 karpi w akwarium A: miejsce luźno w toni i miejsce przy grzałce (x = .3)
const GR = .3, PIETNASTKA = [[-.4, .62, .02], [-.12, .52, .12], [.1, .72, -.04], [-.28, .4, .1], [.08, .36, .13], [-.46, .49, -.08], [0, .86, -.1], [-.32, .82, -.06], [.44, .56, .06], [.47, .38, .02], [.42, .82, -.08], [-.16, .28, .05], [.26, .92, -.12], [-.43, .3, -.02], [.46, .69, .1]];
const PRZY = [[-.02, .6], [.1, .46], [.12, .68], [-.08, .4], [.13, .33], [-.16, .52], [.05, .79], [-.1, .72], [.47, .54], [.5, .36], [.46, .74], [.02, .23], [.45, .86], [-.14, .29], [.52, .64]];
const STADO = [[-.34, .19, .08, 0], [-.27, .46, -.05, 2], [-.3, .32, .12, 4], [-.02, .5, .02, 5.3], [-.24, .22, -.1, 1.2]], DX5 = [-.03, .03, 0, -.035, .035];
const wK = (i, k) => (k - 1) * (PK + .035) + DX5[i];
const CIEPLE = (Z, [gx, gy], od, doT, kol, N = 26, sz = .3) => chmura(N, (g, i, [a, b, c, d]) => { const w = sm((g - od - .6 * d) / .7) * (1 - sm((g - doT - .5 * a) / .8)); return w > .01 ? [Z.x + gx + (a - .5) * sz + .03 * Math.sin(.9 * g + 7 * b), Z.b + gy + (b - .5) * sz + .03 * Math.sin(.7 * g + 5 * c), Z.z + .02 + (c - .3) * .3, (.6 + .7 * d) * w] : null; }, { kolor: kol, r: .0085, op: .95 });
const CIAGLE = n => {
  const KAM = [[S0[0], XA, .66, .53, 2.95, -.1], [T(1, 5.2), XA, .66, .53, 2.8, .02], [T(2, 2.6), XA - .16, .66, .57, 2.2, -.02], [T(2, 12.6), XA - .1, .66, .57, 2.15, .06], [T(3, 2.2), XA + .04, .66, .53, 2.6, -.04], [T(3, 9.7), XA + .06, .66, .53, 2.55, .06],
    [T(4, 2.9), XB, .62, .3, 2.45, -.08], [S0[6], XB, .62, .3, 2.4, .1], [T(7, 2.0), XB, 1.2, .87, 2.95, .02], [S0[9], XB, 1.2, .87, 2.9, .1], [T(10, 2.2), XC, .62, .32, 2.45, -.06], [S0[10], XC, .62, .32, 2.4, .08]];
  const Z = CIAG(n, { swiat: DZIEN9, klucze: KAM, x0: XA, x1: XC }), A = Z.st(XA), B = Z.st(XB), C = Z.st(XC);
  if (n <= 4) { AKWA(A, { w: DW, h: 1.0, gl: .5 }); const on = T(3, 3.3); GRZALKA(A, GR, .02, on);
    PIETNASTKA.forEach(([x, y, dz], i) => { const L = PRZY[i][0] < GR; JEDZIE(KA(i === 0 ? .125 : .088 + .016 * ((i * 7) % 5) / 4), A, [x - (L ? .1 : -.1), y, dz, i * 1.7, L ? 1 : -1], [[S0[0] - .6 + .1 * (i % 4), 3.4, x, y], [on + .7 + .13 * i, 2.6 + .1 * (i % 5), PRZY[i][0], PRZY[i][1]]]); });
    CIEPLE(A, [-.05, .55], S0[0] + .6, S0[1] + .8, '#d63a86', 60, .95); }
  if (n >= 3) { KOMORY(B); const t5 = T(5, 8.1), t6 = T(6, 2.4), t8 = T(8, 6.8), t9 = T(9, .4), t9b = T(9, 11.5);
    STADO.forEach(([x, y, dz, f], i) => { const p = .32 * ((i * 3) % 5), K = [];
      if (i === 3) K.push([T(4, 10.6), 2.2, wK(3, 2), y], [T(5, .6), 3.2, wK(3, 0), y]);
      K.push([t5 + p * 1.3, 3, wK(i, 2), y], [t6 + p, 2.8, wK(i, 0), y], [t8 + p * .8, 2.6, wK(i, 2), y], [t9 + p + .9, 2.8, wK(i, 0), y], [t9b + p * .7, 2.5, wK(i, 2), y]);
      JEDZIE(KA([.068, .062, .066, .06, .062][i]), B, [x, y, dz, f, 1], K, { okno: true, buja: .014 }); });
    CIEPLE(B, [-.3, .33], T(5, 3.2), T(5, 5.6), '#d63a86', 34, .3); }
  if (n >= 9) { const CL = { ...C, x: C.x - .2 }, CP = { ...C, x: C.x + .37 }; KOMORY(CL, [KOL[0], KOL[2]]); KOMORY(CP, [KOL[0]]);
    [[-.2, .44, .08, 0], [-.12, .3, .13, 1.4], [-.17, .16, .02, 2.6], [-.1, .52, -.05, 3.9]].forEach(([x, y, dz, f], i) => JEDZIE(DANIO([.052, .047, .05, .045][i]), CL, [x, y, dz, f, 1], [[T(10, 2.4) + .35 * i, 2.4, x + .3, y]], { okno: true, buja: .014 }));
    [[-.03, .46, .08, .7], [.03, .32, .12, 2.1], [-.02, .18, .03, 3.3], [.03, .53, -.05, 4.6]].forEach(([x, y, dz, f], i) => JEDZIE(DANIO([.05, .046, .052, .045][i]), CP, [x, y, dz, f, i % 2 ? -1 : 1], [], { buja: .02 })); }
};
const MOL = n => POMOST(n, { ryba: () => KA(.15), ry: -.44, rx: .16, v: .042, od: 11, klucze: (px, pz) => [[S0[10], [px - .5, .07, pz - 6.4], [px + .1, .12, pz]], [T(11, 17.2), [px - .2, .06, pz - 6.1], [px + .1, .1, pz]], [T(12, 2.4), [px - .15, -.62, pz - 5.9], [px, -.7, pz - 3.4]], [S0[12], [px - .02, -.62, pz - 5.7], [px, -.7, pz - 3.4]]],
  dodaj: (px, pz) => { const r = ryba3d('ploc', .22); r.userData.bezKolizji = true; const X = g => px + .02 + DOJ(g, T(12, 1.0)) + .012 * Math.sin(.55 * g); postaw(r, X(0), -.78, pz - 3.4); r.userData.ruch = g => ({ x: X(g), y: -.78 + .01 * Math.sin(.9 * g), z: pz - 3.4, patrzNa: [X(g) - 20, pz - 3.4] }); } });

// ---------- tablice ----------
const T6 = () => RAMKA(`${TLK(600)}${[['tylko 24°C', 0, 6.8, '#1f6fae', '0 z 15'], ['tylko 28°C', 3, 9.0, '#2b8a47', '3 z 15'], ['do wyboru', 15, 12.6, '#cf4a1c', '15 z 15']].map(([t, n, od, k, w], j) => `<g data-od="${od}">${Txt(28, 52 + j * 200, t, k, 46)}${Txt(782, 52 + j * 200, w, n ? '#1b6e3c' : '#b3192b', 50, 'end')}${[...Array(15)].map((_, i) => RYBKA(68 + (i % 8) * 96, 92 + j * 200 + (i > 7 ? 48 : 0), i < n ? '#7fd08a' : '#cfc7bb', .68)).join('')}</g>`).join('')}`, 600);
const T7 = () => { const X = t => 60 + (t - 18) * 45; return RAMKA(`${TLK(400)}<rect x="60" y="230" width="450" height="56" fill="#f3b0c8"/><rect x="510" y="230" width="90" height="56" fill="#f6dcc0"/><rect x="600" y="230" width="150" height="56" fill="#ffb27a"/><rect x="60" y="230" width="690" height="56" rx="8" fill="none" stroke="#241726" stroke-width="5"/>${[18, 24, 28, 30, 32].map(t => Txt(X(t), 332, t + '°', '#241726', 40, 'middle')).join('')}<g data-od="1.6">${[[110, 96, .8], [205, 160, .9], [250, 70, .75], [330, 130, 1], [420, 78, .85], [440, 172, .7]].map(q => WIRUS(...q)).join('')}${Txt(285, 384, 'wirus się mnoży', '#a3245e', 40, 'middle')}</g><g data-od="5.3">${WIRUS(675, 120, .9, '#b9b2a4')}<path d="M625 170L725 70M625 70L725 170" stroke="#c0201a" stroke-width="12"/>${Txt(675, 384, 'stop', '#b3192b', 44, 'middle')}</g>`, 400); };
const SYG = [[300, 214], [385, 196], [470, 184]];
const T8 = () => RAMKA(`<rect width="810" height="560" fill="#d8eef2"/><g transform="translate(130 214)">${ryba2('karp', 0, 0, 5.3, { kol: '#d9a848', pl: '#a87a38' })}</g><g data-od=".6"><circle cx="572" cy="172" r="30" fill="#ffd9e4" stroke="#241726" stroke-width="5"/><path d="M590 146L640 66" stroke="#241726" stroke-width="5"/>${Txt(660, 54, 'mózg', '#241726', 42, 'middle')}</g><g data-od="3.5">${SYG.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="#ffd21e" stroke="#241726" stroke-width="5"/>`).join('')}${Txt(28, 352, 'sygnał do gorączki', '#8a5a00', 42)}</g><g data-od=".7">${WIRUS(212, 246, .7)}</g><g data-od="5.0">${SYG.map(([x, y]) => `<path d="M${x - 26} ${y + 20}Q${x} ${y + 42} ${x + 26} ${y + 20}M${x} ${y + 31}V${y + 54}" fill="none" stroke="#a3245e" stroke-width="10"/>`).join('')}${Txt(590, 352, 'białko wirusa', '#a3245e', 42, 'middle')}</g><g transform="translate(0 388)"><rect y="-14" width="810" height="190" fill="#fff8e6"/><path d="M0 -14H810" stroke="#241726" stroke-width="5"/><g data-od="7.1">${Txt(28, 48, 'z białkiem', '#a3245e', 40)}<rect x="250" y="10" width="420" height="48" rx="10" fill="#5fb4e6" stroke="#241726" stroke-width="5"/><path d="M670 10h110v48h-110z" fill="#ff8f5c" stroke="#241726" stroke-width="5"/>${Txt(460, 48, 'chłodniej', '#12395c', 36, 'middle')}</g><g data-od="11.3">${Txt(28, 126, 'bez białka', '#1b6e3c', 40)}<rect x="250" y="88" width="280" height="48" rx="10" fill="#5fb4e6" stroke="#241726" stroke-width="5"/><path d="M530 88h250v48h-250z" fill="#ff8f5c" stroke="#241726" stroke-width="5"/>${Txt(655, 126, '2 dni wcześniej', '#5a1a00', 32, 'middle')}</g></g>`, 566);

const NISKO = (...a) => K2(...a).replace(/top: ?\d+px/, 'top:1290px');
const SC = {
  1: () => { CIAGLE(1); return `${H('15 karpi,', '1 groźny wirus', .1).replace('data-od="0.1"', 'data-od="0.1" data-do="2.2"')}${H('Przeżyły', 'wszystkie', 2.3)}${NISKO(['zle', 1.0, 'Zakażone', '15'], ['ok', 2.4, 'Przeżyło', '15'])}${ZR}`; },
  2: () => { CIAGLE(2); return `${H('Gorączka', 'u ryby?', .1).replace('data-od="0.1"', 'data-od="0.1" data-do="5.5"')}${H('Karp nie grzeje', 'się sam', 5.7)}${NISKO(['ok', 3.9, 'Człowiek', 'grzeje się sam'], ['sred', 7.2, 'Karp', 'ciepły jak woda'])}${ZR}`; },
  3: () => { CIAGLE(3); return `${H('Chore karpie', 'przy grzałce', .1).replace('data-od="0.1"', 'data-od="0.1" data-do="6.6"')}${H('Przypadek', 'czy gorączka?', 6.8)}${ZR}`; },
  4: () => { CIAGLE(4); return `${H('Trzy komory,', 'trzy temperatury', .1)}${PODPISY([6.2, 7.7, 9.2])}${ZR}`; },
  5: () => { CIAGLE(5); return `${HH('Zdrowe wolą', 'chłodniej', 8.1, 'Chore płyną', 'do ciepła')}${PODPISY([0, 0, 0])}${KD(['sred', 3.2, 'Zakażone', 'wirusem'], ['zle', 6.9, 'Dzień 4–6', 'ruszają'])}${ZR}`; },
  6: () => { CIAGLE(6); return `${HH('Po tygodniu', 'w cieple', 2.6, 'I z powrotem', 'do chłodnej')}${PODPISY([0, 0, 0])}${KD(['zle', 1.0, 'Dzień 7–9', 'szczyt'], ['ok', 3.8, 'Dzień 13', 'powrót'])}${ZR}`; },
  7: () => { CIAGLE(7); return `${H('Czy ciepło', 'im pomogło?', .1)}${tab('Ile karpi przeżyło', 512, 6.6, T6())}${ZR}`; },
  8: () => { CIAGLE(8); return `${H('Wirus źle', 'znosi ciepło', .1)}${tab('Gdzie wirus się mnoży', 520, 1.4, T7())}${ZR}`; },
  9: () => { CIAGLE(9); return `${H('Sztuczka', 'wirusa', .1)}${tab('Kto ucisza alarm?', 512, .5, T8())}${ZR}`; },
  10: () => { CIAGLE(10); return `${H('Danio', 'robi to samo', .1)}${PODP(372, 612, 'z wyborem', '#cf4a1c', 2.4, 250)}${PODP(742, 612, 'bez wyboru', '#1f6fae', 6.5, 250)}${KD(['ok', 3.2, 'Z wyborem', 'przeżywa więcej'], ['zle', 8.0, 'Bez wyboru', 'przeżywa mniej'])}${zr('Proceedings of the Royal Society B 2013')}`; },
  11: () => { MOL(11); return `<div class="lista" style="top:984px">${R('nie', 'Z brzegu nie poznasz', 'zdrowy karp też lubi ciepło', 3.8)}${R('kropla_wody', 'Może nosić wirusa', 'nawet gdy wyzdrowiał', 9.6)}${R('ok', 'Nie przenoszę ryb', 'z jednej wody do drugiej', 12.9)}</div>${ZR}`; },
  12: () => { MOL(12); return `${H('Kto decyduje,', 'dokąd płynie?', 1.6).replace('data-od="1.6"', 'data-od="1.6" data-do="5.9"')}${H('Tasiemiec', 'w płoci', 6.1)}${CTA(8.7)}`; },
};
void [add, TEX, SA, ODP, PLYNIE, CHLOD, UPAL, K2];
F.start(SC, [[1, 4.5], [2, 9], [3, 8.5], [4, 11], [5, 10.5], [6, 6.2], [7, 15.5], [8, 9], [9, 13.6], [10, 9], [11, 14], [12, 10]], n => ![1, 11].includes(n));
