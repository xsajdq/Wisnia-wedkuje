// FILM „Rybia Nauka #07 – czy ryba może mieć gorączkę?”
// Lektor i źródła: data/nauka/goraczka.json, scenariusz: nauka/scenariusze/goraczka.md.
import { nauka, add, THREE, NOINK, POSTACIE, scene, anim, sm, lerp, ryba3d, chmura, zr, R, ryba2, SA, CHLOD, DZIEN9, UPAL, DOJ, ODP, BRYLA, TWOR, TEX, RAMKA, tab, Txt, TLK, RYBKA, H, HH, K2, KD, CTA, PODP, DANIO, WIRUS } from './nauka_film.js';
const D = [6.2, 9.1, 11.3, 9.1, 6.9, 10.4, 5.1, 11.8, 10.4, 13.6, 9.1];
const DP = [6.2, 9.1, 11.3, 9.1, 6.9, 10.4, 5.1, 11.8, 10.4, 13.6, 9.1];
const KOTW = null;
const F = nauka({ nr: 7, D, DP, KOTW }), { S0, T, TOREM, POMOST, ZWIR } = F;
const KA = w => ryba3d('karp', w), ZR = zr('Cell Host & Microbe 2017');

// ---------- grzałka akwariowa: szklana rura ze spiralą, świeci i puszcza ciepłe smugi ----------
const GRZALKA = (Z, dx, dz) => { const G = new THREE.Group(), D3 = (o, y) => { o.position.y = y; G.add(o); return o; };
  D3(BRYLA(new THREE.CylinderGeometry(.036, .036, .09, 24), '#2f3540'), .62); D3(BRYLA(new THREE.SphereGeometry(.034, 20, 14), '#d8e4ea'), .13); const rura = D3(BRYLA(new THREE.CylinderGeometry(.034, .034, .45, 28), '#ffb27a'), .35);
  for (let i = 0; i < 9; i++) { const p = D3(new THREE.Mesh(new THREE.TorusGeometry(.0355, .0052, 8, 28), TWOR('#e8431f')), .17 + i * .045); p.rotation.x = Math.PI / 2 + .22; }
  [.22, .5].forEach(y => { const u = D3(BRYLA(new THREE.TorusGeometry(.042, .009, 10, 28), '#39424d'), y); u.rotation.x = Math.PI / 2; });
  D3(BRYLA(new THREE.BoxGeometry(.16, .03, .12), '#39424d'), .075);
  G.traverse(o => o.layers.set(POSTACIE)); G.position.set(Z.x + dx, Z.b, Z.z + dz); scene.add(G); void rura;
  const bl = new THREE.Mesh(new THREE.PlaneGeometry(.75, .95), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,150,60,.75)'); g.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })() })); bl.layers.set(NOINK); bl.position.set(Z.x + dx, Z.b + .36, Z.z + dz - .05); scene.add(bl); anim.push(g => { bl.material.opacity = .7 + .2 * Math.sin(2.2 * g); }); return G; };

// ---------- trzy połączone komory (24, 28, 32°C): przegrody z oknem, kolorowe tylne ścianki ----------
const PK = .3, OKNO = [.21, .39], KOL = ['#5fb4e6', '#7fd08a', '#ff8f5c'];
const KOMORY = Z => { const G = new THREE.Group(), D3 = (o, x, y, z) => { o.position.set(x, y, z); G.add(o); return o; }, W = 3 * PK, gl = .42, h = .6;
  D3(BRYLA(new THREE.BoxGeometry(W + .05, .035, gl), '#4a535f'), 0, .017, 0);
  KOL.forEach((k, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(PK - .02, h, .014), TWOR(k)); D3(m, (i - 1) * PK, .035 + h / 2, -gl / 2); });
  [-1.5, 1.5].forEach(i => D3(BRYLA(new THREE.BoxGeometry(.022, h, gl), '#dfe8ea'), i * PK, .035 + h / 2, 0));
  [-.5, .5].forEach(i => { D3(BRYLA(new THREE.BoxGeometry(.022, OKNO[0] - .035, gl), '#dfe8ea'), i * PK, (OKNO[0] + .035) / 2, 0); D3(BRYLA(new THREE.BoxGeometry(.022, h + .035 - OKNO[1], gl), '#dfe8ea'), i * PK, (h + .035 + OKNO[1]) / 2, 0); });
  D3(BRYLA(new THREE.BoxGeometry(W + .05, .024, .03), '#4a535f'), 0, h + .045, -gl / 2);
  G.traverse(o => o.layers.set(POSTACIE)); G.position.set(Z.x, Z.b, Z.z); scene.add(G); return G; };
// ryba w komorach: K = [[czas, komora 0–2]…]; przez okno przepływa na jego wysokości, potem wraca na swoją
const WKOM = (Z, [w, y, dz, dx, f], K, kier) => { const x = g => { let X = K[0][1]; for (let i = 1; i < K.length; i++) X += (K[i][1] - K[i - 1][1]) * sm((g - K[i][0]) / (1.5 * Math.abs(K[i][1] - K[i - 1][1]))); return (X - 1) * PK + .02 * Math.sin(.5 * g + f); };
  return TOREM(KA(w), g => Z.x + x(g) + dx, g => { const d = Math.min(Math.abs(x(g) - PK / 2), Math.abs(x(g) + PK / 2)), k = sm((.2 - d) / .1); return Z.b + lerp(y, .3, k) + .008 * Math.sin(.9 * g + f); }, Z.z + dz, kier); };
const PODPISY = (od, y = 612) => [24, 28, 32].map((t, i) => PODP([290, 540, 786][i], y, t + '°C', ['#1f6fae', '#2b8a47', '#cf4a1c'][i], od[i], 140)).join('');
const STADO = [[.066, .13, .08, -.05, 0], [.06, .46, -.05, .05, 2], [.064, .3, .12, .02, 4], [.058, .55, .06, -.06, 5.3], [.06, .22, -.1, .07, 1.2]];
const KAMK = { cy: .3, dal: 2.5, y0: .62, rosl: 0 };

// ---------- tablice ----------
const T6 = () => RAMKA(`${TLK(600)}${[['tylko 24°C', 0, 2.75, '#1f6fae', '0 z 15'], ['tylko 28°C', 3, 5.75, '#2b8a47', '3 z 15'], ['do wyboru', 15, 8.0, '#cf4a1c', '15 z 15']].map(([t, n, od, k, w], j) => `<g data-od="${od}">${Txt(28, 52 + j * 200, t, k, 46)}${Txt(782, 52 + j * 200, w, n ? '#1b6e3c' : '#b3192b', 50, 'end')}${[...Array(15)].map((_, i) => RYBKA(68 + (i % 8) * 96, 92 + j * 200 + (i > 7 ? 48 : 0), i < n ? '#7fd08a' : '#cfc7bb', .68)).join('')}</g>`).join('')}`, 600);
const T7 = () => { const X = t => 60 + (t - 18) * 45; return RAMKA(`${TLK(400)}<rect x="60" y="230" width="450" height="56" fill="#f3b0c8"/><rect x="510" y="230" width="90" height="56" fill="#f6dcc0"/><rect x="600" y="230" width="150" height="56" fill="#ffb27a"/><rect x="60" y="230" width="690" height="56" rx="8" fill="none" stroke="#241726" stroke-width="5"/>${[18, 24, 28, 30, 32].map(t => Txt(X(t), 332, t + '°', '#241726', 40, 'middle')).join('')}<g data-od=".5">${[[110, 96, .8], [205, 160, .9], [250, 70, .75], [330, 130, 1], [420, 78, .85], [440, 172, .7]].map(q => WIRUS(...q)).join('')}${Txt(285, 384, 'wirus się mnoży', '#a3245e', 40, 'middle')}</g><g data-od="2.4">${WIRUS(675, 120, .9, '#b9b2a4')}<path d="M625 170L725 70M625 70L725 170" stroke="#c0201a" stroke-width="12"/>${Txt(675, 384, 'stop', '#b3192b', 44, 'middle')}</g>`, 400); };
const SYG = [[300, 214], [385, 196], [470, 184]];
const T8 = () => RAMKA(`<rect width="810" height="560" fill="#d8eef2"/><g transform="translate(130 214)">${ryba2('karp', 0, 0, 5.3, { kol: '#d9a848', pl: '#a87a38' })}</g><g data-od=".6"><circle cx="572" cy="172" r="30" fill="#ffd9e4" stroke="#241726" stroke-width="5"/><path d="M590 146L640 66" stroke="#241726" stroke-width="5"/>${Txt(660, 54, 'mózg', '#241726', 42, 'middle')}</g><g data-od="3.3">${SYG.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="#ffd21e" stroke="#241726" stroke-width="5"/>`).join('')}${Txt(28, 352, 'sygnał do gorączki', '#8a5a00', 42)}</g><g data-od="2.3">${WIRUS(212, 246, .7)}${SYG.map(([x, y]) => `<path d="M${x - 26} ${y + 20}Q${x} ${y + 42} ${x + 26} ${y + 20}M${x} ${y + 31}V${y + 54}" fill="none" stroke="#a3245e" stroke-width="10"/>`).join('')}${Txt(590, 352, 'białko wirusa', '#a3245e', 42, 'middle')}</g><g transform="translate(0 388)"><rect y="-14" width="810" height="190" fill="#fff8e6"/><path d="M0 -14H810" stroke="#241726" stroke-width="5"/><g data-od="4.8">${Txt(28, 48, 'z białkiem', '#a3245e', 40)}<rect x="250" y="10" width="420" height="48" rx="10" fill="#5fb4e6" stroke="#241726" stroke-width="5"/><path d="M670 10h110v48h-110z" fill="#ff8f5c" stroke="#241726" stroke-width="5"/>${Txt(460, 48, 'chłodniej', '#12395c', 36, 'middle')}</g><g data-od="8.2">${Txt(28, 126, 'bez białka', '#1b6e3c', 40)}<rect x="250" y="88" width="280" height="48" rx="10" fill="#5fb4e6" stroke="#241726" stroke-width="5"/><path d="M530 88h250v48h-250z" fill="#ff8f5c" stroke="#241726" stroke-width="5"/>${Txt(655, 126, '2 dni wcześniej', '#5a1a00', 32, 'middle')}</g></g>`, 566);

const SC = {
  1: () => { const Z = ZWIR(1, { swiat: DZIEN9, cy: .36, rosl: 0 }), { g0 } = Z; GRZALKA(Z, .06, -.02);
    TOREM(KA(.16), g => Z.x + .3 + DOJ(g, g0 - 1.7), () => Z.b + .42, Z.z + .12); TOREM(KA(.14), g => Z.x + .34 + DOJ(g, g0 - .4), () => Z.b + .2, Z.z + .22); TOREM(KA(.15), g => Z.x - .22 - DOJ(g, g0 - 1.2), () => Z.b + .28, Z.z + .1, 1); TOREM(KA(.125), g => Z.x - .24 - DOJ(g, g0 + .3), () => Z.b + .56, Z.z - .06, 1);
    return `${HH('Przypadek', 'przy grzałce?', 4.15, 'Karpie mają', 'gorączkę')}${ZR}`; },
  2: () => { const Z = ZWIR(2, { swiat: CHLOD, cy: .42 }), { L, g0 } = Z; L(KA(.23), 0, .44, .05, { wejdzie: g0 - 1.6 }); return `${H('Ryba nie grzeje', 'się sama', .1)}${K2(['sred', 2.6, 'Woda', '24°C'], ['sred', 3.5, 'Karp', 'ok. 24°C'])}${ZR}`; },
  3: () => { const Z = ZWIR(3, { swiat: DZIEN9, ...KAMK }), { g0 } = Z; KOMORY(Z); STADO.forEach((q, i) => WKOM(Z, q, [[g0, i === 3 ? 1 : 0]], 1)); return `${H('Trzy komory,', 'trzy temperatury', .1)}${PODPISY([5.6, 7.1, 8.3])}${ZR}`; },
  4: () => { const Z = ZWIR(4, { swiat: DZIEN9, ...KAMK }), { g0 } = Z; KOMORY(Z); STADO.forEach((q, i) => WKOM(Z, q, [[g0, 0], [g0 + 4.7 + i * .75, 2]], 1)); return `${H('Chore płyną', 'do ciepła', 4.7).replace('data-od="4.7"', 'data-od="4.7"')}<div data-od=".1" data-do="4.6">${H('Zdrowe wolą', 'chłodniej', .1)}</div>${PODPISY([.05, .05, .05])}${KD(['sred', 3.2, 'Zakażone', 'wirusem'], ['zle', 5.0, 'Dzień 4–6', 'ruszają'])}${ZR}`; },
  5: () => { const Z = ZWIR(5, { swiat: DZIEN9, ...KAMK }), { g0 } = Z; KOMORY(Z); STADO.forEach((q, i) => WKOM(Z, q, [[g0, 2], [g0 + 2.2 + i * .55, 0]], -1)); return `${HH('Tydzień', 'w cieple', 2.3, 'I z powrotem', 'do siebie')}${PODPISY([.05, .05, .05])}${KD(['zle', 1.0, 'Dzień 7–9', 'szczyt'], ['ok', 2.4, 'Dzień 13', 'powrót'])}${ZR}`; },
  6: () => { const Z = ZWIR(6, { swiat: CHLOD, rosl: 0 }); Z.L(KA(.15), 0, 0.03 + .06, .15, { wejdzie: Z.g0 - 1.6, f: 6 }); return `${H('Czy gorączka', 'coś daje?', .1)}${tab('Ile karpi przeżyło', 640, 2.2, T6())}${ZR}`; },
  7: () => { const Z = ZWIR(7, { swiat: UPAL, rosl: 0 }); Z.L(KA(.15), 0.08, 0.16 + .06, .15, { wejdzie: Z.g0 - 1.6, f: 7 }); return `${H('Wirus źle', 'znosi ciepło', .1)}${tab('Gdzie wirus się mnoży', 700, .35, T7())}${ZR}`; },
  8: () => { const Z = ZWIR(8, { swiat: CHLOD, rosl: 0 }); Z.L(KA(.15), -0.05, 0.06 + .06, .15, { wejdzie: Z.g0 - 1.6, f: 8 }); return `${H('Sztuczka', 'wirusa', .1)}${tab('Kto ucisza alarm?', 640, .4, T8())}${ZR}`; },
  9: () => { const Z = ZWIR(9, { swiat: DZIEN9, cy: .42, rosl: 2 }), { g0 } = Z; [[.12, .5, .1, 0, -.16], [.11, .3, .2, .7, .06], [.105, .7, -.05, 1.2, .16], [.11, .42, 0, 1.6, .3]].forEach(([w, y, dz, t, dx], i) => TOREM(DANIO(w), g => Z.x + dx + DOJ(g, g0 - 1.6 + t) + .03 * Math.sin(.6 * g + i * 2), () => Z.b + y, Z.z + dz)); return `${H('Danio', 'robi to samo', .1)}${K2(['ok', 4.1, 'Z wyborem', 'przeżywa więcej'], ['zle', 6.9, 'Bez wyboru', 'mniej'])}${zr('Proceedings of the Royal Society B 2013')}`; },
  10: () => { POMOST(10, { ryba: () => KA(.15) }); return `<div class="lista" style="top:984px">${R('nie', 'Z brzegu nie poznasz', 'zdrowy karp też lubi ciepło', 2.6)}${R('kropla_wody', 'Może nosić wirusa', 'nawet gdy wyzdrowiał', 6.2)}${R('ok', 'Nie przenoszę ryb', 'z jednej wody do drugiej', 8.7)}</div>${ZR}`; },
  11: () => { const Z = ZWIR(11, { swiat: DZIEN9, cy: .56 }), { L, g0 } = Z; L(ryba3d('ploc', .25), .02, .56, .1, { wejdzie: g0 - 1.6 }); return `${HH('Kto steruje', 'tą rybą?', 4.4, 'Tasiemiec', 'w płoci', 4.4)}${CTA(6.5)}`; },
};
void [add, TEX, chmura, SA, ODP, S0, T];
F.start(SC, [[1, 5.3], [2, 7.5], [3, 9.6], [4, 8.6], [5, 6.2], [6, 9.8], [7, 4.6], [8, 11], [9, 8.4], [10, 11], [11, 7.6]]);
