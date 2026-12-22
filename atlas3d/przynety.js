// Biblioteka przynęt 2D (Wiśnia Wędkuje) – ten sam styl co postacie.js: śliwkowy kontur, ilustracyjne cieniowanie,
// części z własnymi osiami ruchu. Każda przynęta: widok z boku, „nos” (miejsce wiązania żyłki) w prawo.
// stworzX({ dl, ... }) zwraca THREE.Group, a grupa.userData.przyneta = { anim(t, { predkosc }), dl, nos }:
//   dl – długość przynęty w jednostkach świata, nos – punkt wiązania żyłki (lokalnie, do żyłki w scenie).
// Przynęty: twister, ripper (guma na główce jigowej), wahadłówka (blacha), obrotówka, wobler, mormyszka (z ochotką),
// podlodowe: zestaw spławikowy, diabełek, poziomka (balanser), blaszka podlodowa.
import * as THREE from 'three';
import { INK, narzedzia } from './postacie.js';
const { gladko, obrys, wypelnij, lg, czesc, odmiany, zloz, nowyNumer } = narzedzia;

// ---------- elementy wspólne ----------
function kotwiczka(g, x, y, r = 34, kat = 0) {          // kotwica z kółkiem: oczko w (x, y), trzonek w dół
  g.save(); g.translate(x, y); g.rotate(kat);
  const stal = '#9aa3ad';
  g.beginPath(); g.arc(0, 0, r * .22, 0, 7); obrys(g, 5); obrys(g, 2.5, stal);
  const hak = s => { g.beginPath(); g.moveTo(0, r * .2); g.lineTo(0, r * 1.25); g.quadraticCurveTo(0, r * 1.75, s * r * .55, r * 1.6); g.quadraticCurveTo(s * r * .82, r * 1.45, s * r * .78, r * 1.05); };
  for (const s of [-1, 1]) { hak(s); obrys(g, 7); hak(s); obrys(g, 3.5, stal); ostrze(g, s * r * .78, r * 1.05, s * r * .82, r * 1.45, 0, r * 1.2, 3.4, stal); }   // ostre groty z zadziorami
  g.beginPath(); g.moveTo(0, r * .2); g.lineTo(0, r * 1.7); obrys(g, 7); obrys(g, 3.5, stal);
  g.restore();
}
// OSTRZE HAKA: zaostrzony grot (trójkąt w kierunku końca drutu) i zadzior od wewnętrznej strony (w stronę trzonka).
// (x, y) – koniec drutu, (cx, cy) – poprzedni punkt kontrolny krzywej (kierunek), (sx, sy) – punkt na trzonku (strona zadziora), w – grubość drutu
function ostrze(g, x, y, cx, cy, sx, sy, w = 3.5, stal = '#b8c0c8') {
  let dx = x - cx, dy = y - cy; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
  let nx = -dy, ny = dx; if (nx * (sx - x) + ny * (sy - y) < 0) { nx = -nx; ny = -ny; }   // n – w stronę trzonka
  const L = w * 3.4, T = [x + dx * L, y + dy * L];
  g.beginPath(); g.moveTo(x - nx * w * .62, y - ny * w * .62); g.lineTo(...T); g.lineTo(x + nx * w * .62, y + ny * w * .62); g.closePath();
  wypelnij(g, stal); g.lineWidth = Math.max(1.6, w * .55); g.strokeStyle = INK; g.stroke();                                  // grot
  g.beginPath(); g.moveTo(x + dx * L * .35 + nx * w * .4, y + dy * L * .35 + ny * w * .4); g.lineTo(x - dx * L * .45 + nx * w * 1.9, y - dy * L * .45 + ny * w * 1.9);
  g.lineTo(x - dx * L * .05 + nx * w * .4, y - dy * L * .05 + ny * w * .4); g.closePath(); wypelnij(g, stal); g.stroke();                // zadzior
}
function kolko(g, x, y, r = 12) { g.beginPath(); g.ellipse(x, y, r, r * .8, 0, 0, 7); obrys(g, 6); obrys(g, 3, '#b8c0c8'); }
function blik(g, x, y, rx, ry, a = .7) { g.beginPath(); g.ellipse(x, y, rx, ry, -.2, 0, 7); wypelnij(g, `rgba(255,255,255,${a})`); }
function brokat(g, x0, y0, x1, y1, n = 40, kol = 'rgba(255,255,255,.75)') {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { g.beginPath(); g.arc(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 1.5 + r() * 2, 0, 7); wypelnij(g, kol); }
}
// główka jigowa z hakiem (wspólna dla twistera i rippera); hak wychodzi grzbietem gumy
function glowkaJig(g, kol = '#e2452a') {
  g.beginPath(); g.arc(520, 110, 46, 0, 7); wypelnij(g, lg(g, 470, 70, 560, 150, [[0, '#ffffff'], [.25, kol], [1, '#5a1a14']])); obrys(g, 8);
  g.beginPath(); g.arc(538, 100, 15, 0, 7); wypelnij(g, '#ffe14a'); obrys(g, 4); g.beginPath(); g.arc(541, 101, 7, 0, 7); wypelnij(g, INK);
  blik(g, 505, 88, 12, 7);
  g.beginPath(); g.arc(524, 58, 11, 0, 7); obrys(g, 6); obrys(g, 3, '#b8c0c8');            // oczko na żyłkę
}
function grotHaka(g) {                                   // hak wychodzi grzbietem gumy, okrągłym łukiem w górę, końcówka z grotem równolegle do przynęty, w stronę główki
  const luk = () => { g.beginPath(); g.moveTo(372, 96); g.bezierCurveTo(362, 60, 364, 26, 396, 26); g.lineTo(426, 26); };
  luk(); obrys(g, 9); luk(); obrys(g, 4.5, '#b8c0c8');
  g.beginPath(); g.moveTo(424, 21); g.lineTo(438, 26); g.lineTo(424, 31); g.closePath(); wypelnij(g, '#b8c0c8'); obrys(g, 3);   // grot (poziomo, do główki)
  g.beginPath(); g.moveTo(426, 31); g.lineTo(414, 38); obrys(g, 3.5);                                                        // zadzior
}
function gumaCialo(g, x0, x1, h, kol, zebra = 8, glebokie = false) {
  const pts = [[x1, 110 - h * .5], [x1 - 40, 110 - h * .55], [(x0 + x1) / 2, 110 - h * .5], [x0 + 20, 110 - h * .32], [x0, 110 - h * .22], [x0, 110 + h * .22], [x0 + 20, 110 + h * .32], [(x0 + x1) / 2, 110 + h * .5], [x1 - 40, 110 + h * .55], [x1, 110 + h * .5]];
  gladko(g, pts); wypelnij(g, lg(g, 0, 110 - h * .6, 0, 110 + h * .6, [[0, kol], [.55, kol], [1, 'rgba(255,255,255,.6)']]));
  g.save(); gladko(g, pts); g.clip();
  brokat(g, x0, 110 - h * .6, x1, 110 + h * .6, 50);
  g.fillStyle = 'rgba(60,30,80,.2)'; g.fillRect(x0, 110 + h * .18, x1 - x0, h);
  for (let i = 0; i < zebra; i++) { const x = x1 - 18 - i * (glebokie ? (x1 - x0 - 30) / zebra : 13); g.beginPath(); g.moveTo(x, 110 - h); g.quadraticCurveTo(x - 7, 110, x, 110 + h); obrys(g, glebokie ? 6 : 4, 'rgba(36,23,38,.55)'); }
  blik(g, (x0 + x1) / 2 + 20, 110 - h * .28, (x1 - x0) * .3, h * .08, .45);
  g.restore(); gladko(g, pts); obrys(g, 8);
}

// Zasada precyzji: część nośna każdej przynęty obraca się wokół oczka na żyłkę (żyłka zawsze trafia w oczko),
// a elementy doczepione (ogonek, kotwice, paletka) są jej dziećmi z własnym piwotem w punkcie mocowania,
// więc podążają za korpusem i nigdy się nie odklejają.
function podepnij(rodzic, dziecko) {
  dziecko.position.sub(rodzic.position); dziecko.userData.pozycja0 = dziecko.position.clone(); rodzic.add(dziecko);
}
const nosZ = (s, O, p) => new THREE.Vector3((p[0] - O[0]) * s, (O[1] - p[1]) * s, 0);

// ---------- TWISTER: guma z sierpowatym ogonkiem na główce jigowej ----------
export function stworzTwister({ dl = .12, kolor = '#c8e03c', glowka = '#e2452a' } = {}) {
  const s = dl / 560, O = [300, 110], OCZKO = [524, 58], kb = nowyNumer();
  // ogonek-sierp zawinięty DO GÓRY (po stronie grotu haka); nasada schowana w końcu gumy – zawsze połączony z korpusem
  const ogon = czesc(s, ...O, [20, -45, 285, 160], [262, 110], g => {
    const sierp = () => { g.beginPath(); g.moveTo(280, 128); g.lineTo(262, 128); g.bezierCurveTo(170, 160, 60, 110, 70, 30); g.bezierCurveTo(78, -25, 160, -30, 190, 5);
      g.bezierCurveTo(150, -5, 110, 15, 120, 50); g.bezierCurveTo(135, 95, 200, 102, 262, 92); g.lineTo(280, 92); g.closePath(); };
    sierp(); wypelnij(g, lg(g, 60, 0, 262, 0, [[0, 'rgba(255,255,255,.55)'], [.4, kolor], [1, kolor]])); g.save(); sierp(); g.clip(); brokat(g, 60, -30, 262, 160, 30);
    g.beginPath(); g.moveTo(250, 112); g.bezierCurveTo(160, 120, 92, 90, 96, 40); obrys(g, 3, 'rgba(255,255,255,.45)'); g.restore(); sierp(); obrys(g, 7);
  }, { kolejnosc: 0 });
  const cialo = czesc(s, ...O, [240, 0, 580, 170], OCZKO, g => { gumaCialo(g, 255, 480, 74, kolor, 9); glowkaJig(g, glowka); grotHaka(g); }, { kolejnosc: 1 });
  const grupa = zloz([ogon, cialo], kb); podepnij(cialo, ogon); const f = (globalThis.losuj ?? Math.random)() * 6;
  grupa.userData.przyneta = { dl, nos: nosZ(s, O, OCZKO), anim: (t, st = {}) => {
    const w = 16 * (st.predkosc ?? 1);
    cialo.rotation.z = .035 * Math.sin(w * .5 * t + f);                       // główka kołysze się na oczku
    ogon.rotation.z = -.06 + .28 * Math.sin(w * t + f); ogon.scale.y = .86 + .14 * Math.cos(w * t + f); } };   // sierp faluje, ale zostaje zawinięty do góry
  return grupa;
}
// ---------- RIPPER: żebrowana guma z kopytem (ogon-łopatka) ----------
export function stworzRipper({ dl = .12, kolor = '#f2f0e6', glowka = '#3b3f48', grzbiet = '#4f7aa6' } = {}) {
  const s = dl / 560, O = [300, 110], OCZKO = [524, 58], kb = nowyNumer();
  const ogon = czesc(s, ...O, [140, 30, 230, 190], [214, 110], g => {      // kopyto: piwot na końcu trzonu, więc przy obrocie (skrót) nie odkleja się
    const kop = () => { g.beginPath(); g.moveTo(218, 96); g.bezierCurveTo(200, 40, 158, 40, 160, 110); g.bezierCurveTo(158, 180, 200, 180, 218, 124); g.closePath(); };
    kop(); wypelnij(g, lg(g, 156, 0, 224, 0, [[0, grzbiet], [.5, kolor], [1, grzbiet]])); g.save(); kop(); g.clip(); brokat(g, 150, 40, 230, 180, 20); g.restore(); kop(); obrys(g, 7);
  }, { kolejnosc: 0 });
  const cialo = czesc(s, ...O, [195, 0, 580, 170], OCZKO, g => {
    const trzon = () => { g.beginPath(); g.moveTo(270, 88); g.bezierCurveTo(240, 92, 226, 96, 210, 98); g.lineTo(210, 122); g.bezierCurveTo(226, 124, 240, 128, 270, 132); g.closePath(); };
    trzon(); wypelnij(g, lg(g, 0, 90, 0, 132, [[0, grzbiet], [.45, kolor], [1, 'rgba(255,255,255,.7)']])); trzon(); obrys(g, 7);   // trzon ogona – część korpusu
    gumaCialo(g, 255, 480, 92, kolor, 10, true);
    g.save(); g.beginPath(); g.rect(255, 40, 225, 52); g.clip(); gumaCialo(g, 255, 480, 92, grzbiet, 10, true); g.restore();
    glowkaJig(g, glowka); grotHaka(g);
  }, { kolejnosc: 1 });
  const grupa = zloz([ogon, cialo], kb); podepnij(cialo, ogon); const f = (globalThis.losuj ?? Math.random)() * 6;
  grupa.userData.przyneta = { dl, nos: nosZ(s, O, OCZKO), anim: (t, st = {}) => {
    const w = 18 * (st.predkosc ?? 1), c = Math.cos(w * t + f);
    cialo.rotation.z = .04 * Math.sin(w * .5 * t + f);
    ogon.scale.x = .3 + .7 * Math.abs(c); ogon.rotation.z = .1 * Math.sin(w * t + f); } };   // kopyto obraca się w poprzek (widać skrót)
  return grupa;
}
// ---------- TANTA: mała, smukła guma imitująca larwę owada – gęsto żebrowany korpus i cienki, drgający ogonek, na lekkiej główce jigowej ----------
export function stworzTante({ dl = .1, kolor = '#6b5a2e', glowka = '#3b3f48' } = {}) {
  const s = dl / 560, O = [300, 110], OCZKO = [524, 58], kb = nowyNumer();
  // ogonek: cienki, spłaszczony koniec larwy – piwot u nasady (schowany w korpusie), drga szybko i drobno
  const ogon = czesc(s, ...O, [60, 70, 270, 150], [262, 110], g => {
    const k = () => { g.beginPath(); g.moveTo(266, 98); g.bezierCurveTo(200, 100, 140, 104, 72, 108); g.bezierCurveTo(66, 110, 66, 112, 72, 114); g.bezierCurveTo(140, 117, 200, 121, 266, 122); g.closePath(); };
    k(); wypelnij(g, lg(g, 70, 0, 266, 0, [[0, 'rgba(255,255,255,.35)'], [.5, kolor], [1, kolor]])); k(); obrys(g, 6);
  }, { kolejnosc: 0 });
  const cialo = czesc(s, ...O, [240, 0, 580, 170], OCZKO, g => {
    const pts = [[480, 84], [440, 80], [380, 84], [300, 92], [256, 97], [256, 123], [300, 128], [380, 136], [440, 140], [480, 136]];
    gladko(g, pts); wypelnij(g, lg(g, 0, 78, 0, 142, [[0, '#3c3218'], [.45, kolor], [1, 'rgba(255,255,255,.55)']]));
    g.save(); gladko(g, pts); g.clip(); brokat(g, 256, 78, 480, 142, 40, 'rgba(255,220,120,.7)');
    for (let i = 0; i < 16; i++) { const x = 470 - i * 13.5; g.beginPath(); g.moveTo(x, 76); g.quadraticCurveTo(x - 5, 110, x, 144); obrys(g, 4, 'rgba(36,23,38,.6)'); }   // gęste pierścienie (segmenty larwy)
    blik(g, 380, 96, 70, 5, .4); g.restore(); gladko(g, pts); obrys(g, 7);
    glowkaJig(g, glowka); grotHaka(g);
  }, { kolejnosc: 1 });
  const grupa = zloz([ogon, cialo], kb); podepnij(cialo, ogon); const f = (globalThis.losuj ?? Math.random)() * 6;
  grupa.userData.przyneta = { dl, nos: nosZ(s, O, OCZKO), anim: (t, st = {}) => {
    const w = 22 * (st.predkosc ?? 1);
    cialo.rotation.z = .03 * Math.sin(w * .4 * t + f);                       // korpus lekko się kołysze
    ogon.rotation.z = .16 * Math.sin(w * t + f); ogon.scale.y = .9 + .1 * Math.cos(w * t + f); } };   // ogonek drga drobno, jak u larwy
  return grupa;
}
// ---------- WAHADŁÓWKA (blacha): łyżka kołysze się na kółku łącznikowym, przechyla (błysk), kotwica wisi na kółku ----------
export function stworzWahadlowke({ dl = .1, wzor = ['#e2452a', '#f4efe2'] } = {}) {
  const s = dl / 420, O = [300, 110], KOLKO = [478, 110], OGON = [100, 110], kb = nowyNumer();
  const ksztalt = g => { g.beginPath(); g.moveTo(470, 110); g.bezierCurveTo(470, 72, 330, 22, 190, 38); g.bezierCurveTo(80, 52, 80, 168, 190, 182); g.bezierCurveTo(330, 198, 470, 148, 470, 110); g.closePath(); };
  const przod = jasnosc => g => { ksztalt(g); wypelnij(g, lg(g, 0, 50, 0, 170, [[0, '#f4f7fa'], [.35, '#aeb8c2'], [.6, '#e8edf1'], [1, '#7c8792']])); g.save(); ksztalt(g); g.clip();
    for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(250 + i * 50, 110, 12, 40, 0, 0, 7); wypelnij(g, 'rgba(255,255,255,.18)'); }
    blik(g, 260, 82, 110, 14, .8); if (jasnosc) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(70, 15, 440, 200); blik(g, 280, 100, 150, 40, .9); }
    g.fillStyle = 'rgba(60,30,80,.18)'; g.fillRect(80, 130, 420, 60); g.restore(); ksztalt(g); obrys(g, 8);
    kolko(g, 478, 110); g.beginPath(); g.arc(96, 110, 6, 0, 7); wypelnij(g, '#e9edf0'); obrys(g, 3); };   // otwory na kółka
  const lyzka = odmiany(czesc(s, ...O, [70, 15, 500, 205], KOLKO, () => {}, { kolejnosc: 1 }), { przod: przod(false), blysk: przod(true),
    tyl: g => { ksztalt(g); wypelnij(g, wzor[1]); g.save(); ksztalt(g); g.clip(); for (let i = 0; i < 5; i++) { g.fillStyle = wzor[0]; g.fillRect(130 + i * 70, 40, 34, 140); }
      g.fillStyle = 'rgba(60,30,80,.2)'; g.fillRect(80, 130, 420, 60); g.restore(); ksztalt(g); obrys(g, 8); kolko(g, 478, 110); } });
  lyzka.userData.ustaw('przod');
  const kotw = czesc(s, ...O, [-20, 40, 125, 180], OGON, g => { kolko(g, 100, 110, 11); kotwiczka(g, 86, 110, 44, Math.PI / 2); }, { kolejnosc: 0 });
  const grupa = zloz([kotw, lyzka], kb); podepnij(lyzka, kotw); const f = (globalThis.losuj ?? Math.random)() * 6;
  grupa.userData.przyneta = { dl, nos: nosZ(s, O, KOLKO), anim: (t, st = {}) => {
    const w = 9 * (st.predkosc ?? 1), fi = 1.05 * Math.sin(w * t + f), c = Math.cos(fi);      // przechył blachy do ±60°
    lyzka.scale.y = c; lyzka.userData.ustaw(c > .97 ? 'blysk' : 'przod');
    lyzka.rotation.z = .16 * Math.sin(w * .5 * t + f);
    kotw.scale.y = 1 / c; kotw.rotation.z = -.2 * Math.sin(w * .5 * t + f + .6); } };       // kotwica nie spłaszcza się razem z blachą
  return grupa;
}
// ---------- OBROTÓWKA: paletka wiruje wokół drutu na strzemiączku, korpus z koralikami, kotwica z chwostem ----------
export function stworzObrotowke({ dl = .1, paletka = ['#e9c85a', '#3b3f48'] } = {}) {
  const s = dl / 560, O = [330, 110], OCZKO = [592, 110], STRZ = [462, 110], KOTW = [200, 110], kb = nowyNumer();
  const kotw = czesc(s, ...O, [40, 40, 240, 200], KOTW, g => {
    for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(195, 108); g.quadraticCurveTo(130, 90 + i * 4, 70, 70 + i * 9); obrys(g, 7, i % 2 ? '#d6452a' : '#b8352c'); }   // chwost z wełny
    kotwiczka(g, 196, 110, 46, Math.PI / 2);
  }, { kolejnosc: 0 });
  const korpus = czesc(s, ...O, [180, 50, 610, 170], OCZKO, g => {
    g.beginPath(); g.moveTo(200, 110); g.lineTo(582, 110); obrys(g, 7); obrys(g, 3, '#b8c0c8');
    g.beginPath(); g.ellipse(592, 110, 11, 9, 0, 0, 7); obrys(g, 6); obrys(g, 3, '#b8c0c8');              // oczko na żyłkę
    g.beginPath(); g.moveTo(230, 110); g.bezierCurveTo(240, 76, 360, 82, 372, 110); g.bezierCurveTo(360, 138, 240, 144, 230, 110); wypelnij(g, lg(g, 0, 80, 0, 140, [[0, '#fff3c4'], [.4, '#d9a43a'], [1, '#7a5418']])); obrys(g, 7);
    g.beginPath(); g.arc(390, 110, 17, 0, 7); wypelnij(g, '#e2452a'); obrys(g, 6); blik(g, 385, 104, 5, 3);
    g.beginPath(); g.arc(420, 110, 14, 0, 7); wypelnij(g, '#d9a43a'); obrys(g, 6);
    const strz = () => { g.beginPath(); g.moveTo(440, 97); g.quadraticCurveTo(472, 95, 472, 110); g.quadraticCurveTo(472, 125, 440, 123); };   // strzemiączko: wygięta blaszka na drucie
    strz(); obrys(g, 8); strz(); obrys(g, 3.5, '#c8d0d8');
    blik(g, 290, 94, 40, 6, .6);
  }, { kolejnosc: 1 });
  const ksz = g => { g.beginPath(); g.moveTo(466, 110); g.bezierCurveTo(466, 64, 420, 50, 374, 52); g.bezierCurveTo(318, 54, 296, 84, 296, 110); g.bezierCurveTo(296, 136, 318, 166, 374, 168); g.bezierCurveTo(420, 170, 466, 156, 466, 110); g.closePath(); };   // paletka jajowata: zaokrąglona z obu stron, bez rogu
  const blacha = odmiany(czesc(s, ...O, [285, 40, 478, 180], STRZ, () => {}, { kolejnosc: 2 }), {
    przod: g => { ksz(g); wypelnij(g, lg(g, 300, 50, 460, 170, [[0, '#fff6d0'], [.45, paletka[0]], [1, '#8a6a1a']])); g.save(); ksz(g); g.clip();
      g.fillStyle = lg(g, 0, 50, 0, 170, [[0, 'rgba(255,255,255,.45)'], [.45, 'rgba(255,255,255,0)'], [.55, 'rgba(90,60,10,.0)'], [1, 'rgba(90,60,10,.35)']]); g.fillRect(280, 40, 200, 140);   // wklęsła blaszka: jasny górny brzeg, ciemny dolny
      for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(450 - i * 30, 70 + i * 4); g.quadraticCurveTo(440 - i * 30, 110, 450 - i * 30, 150 - i * 4); obrys(g, 2, 'rgba(255,255,255,.35)'); }   // młotkowana faktura
      blik(g, 395, 84, 34, 7, .75); g.restore(); ksz(g); obrys(g, 7);
      g.beginPath(); g.arc(452, 110, 6, 0, 7); wypelnij(g, '#e9edf0'); obrys(g, 3); },
    tyl: g => { ksz(g); wypelnij(g, paletka[1]); g.save(); ksz(g); g.clip(); g.beginPath(); g.arc(370, 110, 26, 0, 7); wypelnij(g, '#e2452a'); g.beginPath(); g.arc(370, 110, 11, 0, 7); wypelnij(g, '#111'); g.restore(); ksz(g); obrys(g, 7); g.beginPath(); g.arc(452, 110, 6, 0, 7); wypelnij(g, '#e9edf0'); obrys(g, 3); },
  });
  blacha.userData.ustaw('przod');
  // smuga wirującej paletki (rozmycie ruchu): trzy półprzezroczyste kopie opóźnione w fazie
  const smugi = [.42, .26, .14].map((op, i) => { const m = new THREE.Mesh(blacha.geometry, blacha.material.clone()); m.material.transparent = true; m.material.opacity = op; m.material.depthWrite = false;
    m.position.copy(blacha.position); m.layers.set(4); m.renderOrder = blacha.renderOrder - 1 - i; m.userData.faza = -(i + 1) * .45; return m; });
  const grupa = zloz([kotw, korpus, blacha], kb); podepnij(korpus, kotw); podepnij(korpus, blacha); for (const m of smugi) { m.position.copy(blacha.position); korpus.add(m); } const f = (globalThis.losuj ?? Math.random)() * 6;
  grupa.userData.przyneta = { dl, nos: nosZ(s, O, OCZKO), anim: (t, st = {}) => {
    const w = 46 * (st.predkosc ?? 1), c = Math.cos(w * t + f);   // ok. 7 obrotów/s – szybko wiruje
    korpus.rotation.z = .02 * Math.sin(w * .1 * t + f);
    // paletka zawieszona przednim końcem w strzemiączku na drucie, odchylona od drutu o ok. 40°, wiruje wokół drutu (stożek)
    blacha.rotation.order = 'XYZ'; blacha.rotation.set(w * t + f, 0, -.7); blacha.userData.ustaw(c >= 0 ? 'przod' : 'tyl');
    for (const m of smugi) { m.rotation.order = 'XYZ'; m.rotation.set(w * t + f + m.userData.faza, 0, -.7); m.visible = (st.predkosc ?? 1) > .3; }
    kotw.rotation.z = .1 * Math.sin(w * .15 * t + f); } };
  return grupa;
}
// ---------- WOBLER: korpus i ster to jedna sztywna bryła kołysząca się na oczku steru; kotwice na kółkach ----------
const MALOWANIA = {
  plotka: { grzbiet: '#3e5a6e', bok: '#dfe7ec', brzuch: '#ffffff', akcent: '#e2452a' },
  okon: { grzbiet: '#4b5e1e', bok: '#c8b84a', brzuch: '#fbf4dc', akcent: '#e2452a', pregi: true },
  firetiger: { grzbiet: '#2f6b2a', bok: '#c8e03c', brzuch: '#ff8a2c', akcent: '#e2452a', pregi: true },
};
export function stworzWoblera({ dl = .11, malowanie = 'plotka' } = {}) {
  const m = MALOWANIA[malowanie] || MALOWANIA.plotka, s = dl / 640, O = [380, 120], OCZKO = [668, 172], kb = nowyNumer();
  const ksz = [[612, 118], [590, 78], [520, 58], [400, 54], [260, 66], [170, 92], [140, 112], [140, 128], [170, 150], [260, 172], [400, 182], [520, 176], [590, 160], [612, 136]];
  const bryla = czesc(s, ...O, [60, 30, 725, 215], OCZKO, g => {
    // ster wtopiony w pysk (rysowany pod korpusem, jedna bryła)
    g.beginPath(); g.moveTo(585, 108); g.lineTo(700, 160); g.quadraticCurveTo(714, 192, 690, 202); g.lineTo(588, 152); g.closePath();
    wypelnij(g, 'rgba(225,240,250,.7)'); obrys(g, 6); g.beginPath(); g.moveTo(612, 128); g.lineTo(690, 170); obrys(g, 3, 'rgba(255,255,255,.85)');
    gladko(g, ksz); wypelnij(g, lg(g, 0, 50, 0, 185, [[0, m.grzbiet], [.35, m.bok], [.7, m.bok], [1, m.brzuch]]));
    g.save(); gladko(g, ksz); g.clip();
    for (let y = 50, r = 0; y < 190; y += 12, r++) for (let x = 150 + (r % 2) * 8; x < 560; x += 16) { g.beginPath(); g.arc(x, y, 8, Math.PI * .1, Math.PI * .9); obrys(g, 1.4, 'rgba(30,30,40,.18)'); }
    if (m.pregi) for (let i = 0; i < 5; i++) { const x = 240 + i * 62; g.fillStyle = 'rgba(25,30,10,.55)'; g.beginPath(); g.moveTo(x - 14, 50); g.lineTo(x + 14, 50); g.lineTo(x + 4, 140); g.lineTo(x - 6, 140); g.closePath(); g.fill(); }
    blik(g, 380, 76, 170, 10, .55); g.fillStyle = 'rgba(60,30,80,.2)'; g.fillRect(60, 150, 600, 60);
    g.beginPath(); g.moveTo(540, 66); g.quadraticCurveTo(515, 120, 545, 168); obrys(g, 5, 'rgba(36,23,38,.6)');            // pokrywa skrzelowa
    g.beginPath(); g.moveTo(520, 150); g.lineTo(490, 170); obrys(g, 7, m.akcent);
    g.restore(); gladko(g, ksz); obrys(g, 8);
    g.beginPath(); g.arc(565, 104, 20, 0, 7); wypelnij(g, '#ffe14a'); obrys(g, 5); g.beginPath(); g.arc(569, 105, 10, 0, 7); wypelnij(g, INK); blik(g, 562, 99, 4, 3, .9);   // oko 3D
    g.beginPath(); g.arc(668, 172, 10, 0, 7); obrys(g, 5); obrys(g, 2.5, '#b8c0c8');          // oczko na sterze
    for (const x of [480, 280]) { g.beginPath(); g.moveTo(x, 176); g.lineTo(x, 166); obrys(g, 5); kolko(g, x, 184, 9); }  // wkręty z kółkami
  }, { kolejnosc: 2 });
  const kotw1 = czesc(s, ...O, [425, 180, 535, 290], [480, 192], g => kotwiczka(g, 480, 192, 44), { kolejnosc: 1 });
  const kotw2 = czesc(s, ...O, [225, 180, 335, 290], [280, 192], g => kotwiczka(g, 280, 192, 44), { kolejnosc: 1 });
  const grupa = zloz([kotw1, kotw2, bryla], kb); podepnij(bryla, kotw1); podepnij(bryla, kotw2); const f = (globalThis.losuj ?? Math.random)() * 6;
  grupa.userData.przyneta = { dl, nos: nosZ(s, O, OCZKO), anim: (t, st = {}) => {
    const w = 14 * (st.predkosc ?? 1), a = .045 * Math.sin(w * t + f + 1.2);
    const bok = .42 * Math.sin(w * t + f), skrot = Math.cos(bok);             // wychylenie na boki (do i od widza): skrót długości
    bryla.rotation.z = a;                                                     // lekkie kiwanie góra–dół na oczku
    bryla.scale.set(skrot, 1 - .05 * Math.abs(Math.sin(w * t + f)), 1);      // cała bryła (korpus + ster) ucieka na boki i przechyla się
    for (const [k, fz] of [[kotw1, 0], [kotw2, 1]]) { k.scale.set(1 / skrot, 1 / bryla.scale.y, 1); k.rotation.z = -a + .1 * Math.sin(w * .5 * t + f + fz); } } };   // kotwice wiszą i bujają się
  return grupa;
}
// ---------- JERK: wysoki, płaski korpus BEZ steru (ucieka na boki tylko od szarpnięcia wędką), oczko na nosie, 2 kotwice ----------
// anim(t, { bok, zawis }): bok −1…1 – odskok w bok przy szarpnięciu (skrót + przechył, płynnie z prędkością szarpnięcia),
// zawis 0…1 – pauza: przynęta stoi poziomo i lekko się kiwa (bez skoków – stan mieszany wagą)
export function stworzJerka({ dl = .12, malowanie = 'okon' } = {}) {
  const m = MALOWANIA[malowanie] || MALOWANIA.okon, s = dl / 600, O = [330, 120], OCZKO = [628, 112], kb = nowyNumer();
  const ksz = [[618, 112], [600, 76], [540, 46], [440, 30], [320, 32], [210, 50], [120, 84], [64, 106], [56, 120], [64, 134], [120, 156], [210, 186], [320, 204], [440, 202], [540, 182], [600, 150]];
  const bryla = czesc(s, ...O, [30, 10, 650, 230], OCZKO, g => {
    // płetwa ogonowa (krótka, plastikowa) wtopiona w korpus
    g.beginPath(); g.moveTo(80, 112); g.lineTo(30, 78); g.quadraticCurveTo(22, 120, 30, 162); g.lineTo(80, 128); g.closePath(); wypelnij(g, lg(g, 0, 78, 0, 162, [[0, m.grzbiet], [1, m.akcent]])); obrys(g, 6);
    gladko(g, ksz); wypelnij(g, lg(g, 0, 30, 0, 205, [[0, m.grzbiet], [.32, m.bok], [.72, m.bok], [1, m.brzuch]]));
    g.save(); gladko(g, ksz); g.clip();
    for (let y = 30, r = 0; y < 210; y += 13, r++) for (let x = 90 + (r % 2) * 9; x < 560; x += 18) { g.beginPath(); g.arc(x, y, 9, Math.PI * .1, Math.PI * .9); obrys(g, 1.4, 'rgba(30,30,40,.18)'); }
    if (m.pregi) for (let i = 0; i < 6; i++) { const x = 170 + i * 62; g.fillStyle = 'rgba(25,30,10,.55)'; g.beginPath(); g.moveTo(x - 16, 30); g.lineTo(x + 16, 30); g.lineTo(x + 5, 150); g.lineTo(x - 7, 150); g.closePath(); g.fill(); }
    blik(g, 330, 54, 200, 11, .55); g.fillStyle = 'rgba(60,30,80,.2)'; g.fillRect(40, 170, 600, 60);
    g.beginPath(); g.moveTo(520, 50); g.quadraticCurveTo(488, 116, 522, 180); obrys(g, 5, 'rgba(36,23,38,.6)');           // pokrywa skrzelowa
    g.beginPath(); g.moveTo(500, 168); g.lineTo(466, 188); obrys(g, 7, m.akcent);
    g.beginPath(); g.moveTo(612, 124); g.quadraticCurveTo(585, 134, 560, 128); obrys(g, 4, 'rgba(36,23,38,.6)');            // pyszczek
    g.restore(); gladko(g, ksz); obrys(g, 8);
    g.beginPath(); g.arc(560, 92, 22, 0, 7); wypelnij(g, '#ffe14a'); obrys(g, 5); g.beginPath(); g.arc(564, 93, 11, 0, 7); wypelnij(g, INK); blik(g, 556, 87, 4, 3, .9);   // oko 3D
    g.beginPath(); g.arc(628, 112, 10, 0, 7); obrys(g, 5); obrys(g, 2.5, '#b8c0c8');                                       // oczko na nosie
    for (const x of [440, 230]) { g.beginPath(); g.moveTo(x, 200); g.lineTo(x, 190); obrys(g, 5); kolko(g, x, 208, 9); }  // wkręty z kółkami
  }, { kolejnosc: 2 });
  const kotw1 = czesc(s, ...O, [385, 205, 495, 315], [440, 216], g => kotwiczka(g, 440, 216, 44), { kolejnosc: 1 });
  const kotw2 = czesc(s, ...O, [175, 205, 285, 315], [230, 216], g => kotwiczka(g, 230, 216, 44), { kolejnosc: 1 });
  const grupa = zloz([kotw1, kotw2, bryla], kb, { T: 30 }); podepnij(bryla, kotw1); podepnij(bryla, kotw2); const f = (globalThis.losuj ?? Math.random)() * 6;   // T: płaski korpus (jerk ma boki jak deska)
  grupa.userData.przyneta = { dl, nos: nosZ(s, O, OCZKO), anim: (t, st = {}) => {
    const z = Math.min(1, Math.max(0, st.zawis ?? 0)), bok = (st.bok ?? .25 * Math.sin(t * 3 + f)) * (1 - z);
    const kiw = z * .06 * Math.sin(t * 2.4 + f);                                     // w pauzie: delikatne kiwanie, przynęta zawieszona w toni
    const skrot = Math.cos(.95 * bok);                                                // odskok w bok: skrót długości (przynęta odwraca się bokiem do i od widza)
    bryla.rotation.z = .12 * bok + kiw; bryla.scale.set(skrot, 1 - .04 * Math.abs(bok), 1);
    for (const [k, fz] of [[kotw1, 0], [kotw2, 1]]) { k.scale.set(1 / skrot, 1 / bryla.scale.y, 1); k.rotation.z = -bryla.rotation.z + .1 * Math.sin(t * 3 + f + fz); } } };
  return grupa;
}
// ---------- JASKÓŁKA: guma z widlastym ogonem (dwa cienkie płaty), ogon drży przy każdym ruchu ----------
export function stworzJaskolke({ dl = .13, kolor = '#e9ece6', glowka = '#3b3f48', grzbiet = '#55708a' } = {}) {
  const s = dl / 560, O = [300, 110], OCZKO = [524, 58], kb = nowyNumer();
  const ogon = czesc(s, ...O, [40, 20, 270, 200], [258, 110], g => {      // widełki: górny i dolny płat odchylone na boki, wcięcie w środku
    const w = () => { g.beginPath(); g.moveTo(262, 98); g.bezierCurveTo(200, 92, 120, 60, 52, 28); g.bezierCurveTo(100, 70, 140, 96, 168, 110); g.bezierCurveTo(140, 124, 100, 150, 52, 192); g.bezierCurveTo(120, 160, 200, 128, 262, 122); g.closePath(); };
    w(); wypelnij(g, lg(g, 52, 0, 262, 0, [[0, 'rgba(255,255,255,.6)'], [.45, kolor], [1, grzbiet]])); g.save(); w(); g.clip(); brokat(g, 52, 20, 262, 200, 26); g.restore(); w(); obrys(g, 7);
  }, { kolejnosc: 0 });
  const cialo = czesc(s, ...O, [230, 0, 580, 170], OCZKO, g => {
    gumaCialo(g, 255, 480, 84, kolor, 9, true);
    g.save(); g.beginPath(); g.rect(255, 40, 225, 50); g.clip(); gumaCialo(g, 255, 480, 84, grzbiet, 9, true); g.restore();
    glowkaJig(g, glowka); grotHaka(g);
  }, { kolejnosc: 1 });
  const grupa = zloz([ogon, cialo], kb); podepnij(cialo, ogon); const f = (globalThis.losuj ?? Math.random)() * 6;
  grupa.userData.przyneta = { dl, nos: nosZ(s, O, OCZKO), anim: (t, st = {}) => {
    const w = 22 * (st.predkosc ?? 1);
    cialo.rotation.z = .03 * Math.sin(w * .4 * t + f);
    ogon.rotation.z = .12 * Math.sin(w * t + f); ogon.scale.y = .85 + .15 * Math.sin(w * t * 1.3 + f); } };   // widełki drżą i rozchylają się
  return grupa;
}
// ---------- POPPER: przynęta powierzchniowa z wklęsłym czołem (przy szarpnięciu „bulgocze”), kotwica na końcu z chwostem ----------
export function stworzPoppera({ dl = .1, kolor = '#f4efe2', grzbiet = '#2f6b2a', czolo = '#e2452a' } = {}) {
  const s = dl / 560, O = [300, 110], OCZKO = [560, 104], kb = nowyNumer();
  const ksz = [[548, 70], [500, 58], [380, 56], [260, 70], [150, 96], [110, 110], [150, 124], [260, 150], [380, 164], [500, 162], [548, 150]];
  const bryla = czesc(s, ...O, [80, 30, 580, 200], OCZKO, g => {
    gladko(g, ksz); wypelnij(g, lg(g, 0, 56, 0, 164, [[0, grzbiet], [.35, kolor], [1, '#ffffff']]));
    g.save(); gladko(g, ksz); g.clip(); blik(g, 360, 76, 140, 9, .55);
    g.beginPath(); g.ellipse(546, 110, 22, 50, 0, 0, 7); wypelnij(g, czolo); g.beginPath(); g.ellipse(552, 110, 12, 34, 0, 0, 7); wypelnij(g, '#7a1a14');   // wklęsłe czoło
    g.restore(); gladko(g, ksz); obrys(g, 8);
    g.beginPath(); g.arc(480, 92, 18, 0, 7); wypelnij(g, '#ffe14a'); obrys(g, 5); g.beginPath(); g.arc(484, 93, 9, 0, 7); wypelnij(g, INK);
    g.beginPath(); g.arc(560, 104, 9, 0, 7); obrys(g, 5); obrys(g, 2.5, '#b8c0c8');
    g.beginPath(); g.moveTo(330, 160); g.lineTo(330, 170); obrys(g, 5); kolko(g, 330, 178, 9);
  }, { kolejnosc: 2 });
  const kotw = czesc(s, ...O, [275, 175, 385, 285], [330, 186], g => kotwiczka(g, 330, 186, 44), { kolejnosc: 1 });
  const chwost = czesc(s, ...O, [20, 70, 130, 150], [115, 110], g => { for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(115, 110); g.quadraticCurveTo(70, 100 + i * 2, 30, 82 + i * 7); obrys(g, 5, i % 2 ? '#e2452a' : '#ffffff'); } }, { kolejnosc: 0 });
  const grupa = zloz([chwost, kotw, bryla], kb); podepnij(bryla, kotw); podepnij(bryla, chwost); const f = (globalThis.losuj ?? Math.random)() * 6;
  grupa.userData.przyneta = { dl, nos: nosZ(s, O, OCZKO), anim: (t, st = {}) => {
    const z = st.zryw ?? 0;   // 0..1 – szarpnięcie: czoło nurkuje, ogon się unosi
    bryla.rotation.z = -.22 * z + .03 * Math.sin(t * 2 + f); chwost.rotation.z = .2 * Math.sin(t * 9 + f);
    kotw.rotation.z = -bryla.rotation.z + .1 * Math.sin(t * 3 + f); } };
  return grupa;
}
// ---------- ŻABA POWIERZCHNIOWA: miękka guma bezzaczepowa (podwójny hak wtopiony w grzbiet), nogi z frędzlami ----------
export function stworzZabe({ dl = .09, kolor = '#4f9a3a', brzuch = '#f2e6a0' } = {}) {
  const s = dl / 560, O = [300, 110], OCZKO = [556, 110], kb = nowyNumer();
  const nogi = czesc(s, ...O, [20, 40, 230, 190], [220, 110], g => {
    for (const sg of [-1, 1]) { g.beginPath(); g.moveTo(222, 110 + sg * 18); g.bezierCurveTo(160, 110 + sg * 60, 90, 110 + sg * 40, 40, 110 + sg * 70); g.lineTo(46, 110 + sg * 54); g.bezierCurveTo(100, 110 + sg * 22, 170, 110 + sg * 30, 222, 110 + sg * 4); g.closePath(); wypelnij(g, kolor); obrys(g, 6);
      for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(46, 110 + sg * (56 + i * 4)); g.lineTo(20, 110 + sg * (52 + i * 9)); obrys(g, 4, '#2f6b2a'); } } }, { kolejnosc: 0 });
  const cialo = czesc(s, ...O, [190, 30, 575, 190], OCZKO, g => {
    const k = () => { g.beginPath(); g.moveTo(556, 110); g.bezierCurveTo(550, 50, 380, 40, 240, 80); g.quadraticCurveTo(200, 110, 240, 140); g.bezierCurveTo(380, 180, 550, 170, 556, 110); g.closePath(); };
    k(); wypelnij(g, lg(g, 0, 50, 0, 175, [[0, kolor], [.6, kolor], [1, brzuch]])); g.save(); k(); g.clip();
    for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(270 + i * 30, 76 + (i % 3) * 10, 8, 0, 7); wypelnij(g, 'rgba(25,60,15,.55)'); } g.restore(); k(); obrys(g, 8);
    for (const y of [72, 148]) { g.beginPath(); g.arc(470, y, 20, 0, 7); wypelnij(g, '#ffe14a'); obrys(g, 5); g.beginPath(); g.arc(474, y, 9, 0, 7); wypelnij(g, INK); }
    const hak = () => { g.beginPath(); g.moveTo(330, 72); g.quadraticCurveTo(300, 40, 260, 58); }; hak(); obrys(g, 8); hak(); obrys(g, 4, '#b8c0c8');   // haki przylegają do grzbietu (bezzaczepowo)
    g.beginPath(); g.arc(556, 110, 9, 0, 7); obrys(g, 5); obrys(g, 2.5, '#b8c0c8');
  }, { kolejnosc: 1 });
  const grupa = zloz([nogi, cialo], kb); podepnij(cialo, nogi); const f = (globalThis.losuj ?? Math.random)() * 6;
  grupa.userData.przyneta = { dl, nos: nosZ(s, O, OCZKO), anim: (t, st = {}) => {
    const w = 10 * (st.predkosc ?? 1); cialo.rotation.z = .05 * Math.sin(w * .5 * t + f); nogi.scale.y = .8 + .2 * Math.sin(w * t + f); nogi.rotation.z = .08 * Math.sin(w * t + f); } };   // nogi „kopią”
  return grupa;
}
// ---------- PRZYNĘTY PODLODOWE (wiszą pionowo: oczko u góry, „nos” = oczko na żyłkę) ----------
// Rysowane większą rozdzielczością (res), bo w filmie pokazywane w zbliżeniach. Wymiary względne zgodne z przynętami sklepowymi:
// mormyszka/żuczek: korpus 3–6 mm, haczyk nr 14–18; diabełek: wrzeciono 15–30 mm z kotwiczką wlutowaną od spodu;
// poziomka (balanser): rybka 30–60 mm, haczyki na nosie i ogonie, kotwiczka pod brzuchem, oczko na grzbiecie;
// blaszka podlodowa: wąska, wydłużona błystka pionowa 30–50 mm, kotwiczka na kółku.
const STAL = '#b8c0c8';
function hakMaly(g, x, y, dl = 60, s = 1, sz = 7) {   // pojedynczy haczyk: trzonek w dół od (x, y), kolanko i ostrze w górę (s = strona ostrza)
  const k = () => { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + dl); g.quadraticCurveTo(x, y + dl + dl * .42, x + s * dl * .3, y + dl + dl * .36); g.quadraticCurveTo(x + s * dl * .46, y + dl + dl * .28, x + s * dl * .44, y + dl * .72); };
  k(); obrys(g, sz + 1); k(); obrys(g, sz * .45, STAL);
  ostrze(g, x + s * dl * .44, y + dl * .72, x + s * dl * .46, y + dl * 1.28, x, y + dl * .8, sz * .5);   // grot z zadziorem
  return [x + s * dl * .44, y + dl * .74];   // grot (do nadziewania ochotki)
}
function koralik(g, x, y, r, kol) { g.beginPath(); g.arc(x, y, r, 0, 7); wypelnij(g, lg(g, x - r, y - r, x + r, y + r, [[0, '#ffffff'], [.3, kol], [1, '#3a1010']])); obrys(g, 3.5); blik(g, x - r * .3, y - r * .35, r * .3, r * .2, .9); }
// OCHOTKA: larwa ochotki (Chironomidae), czerwona, segmentowana, 10–15 mm; nadziana za pierwszy segment, zwisa i wije się
function ochotki(s, O, grot, n, kb) {
  const lista = [];
  for (let k = 0; k < n; k++) { const kat = (k - (n - 1) / 2) * .45, dl = 100 + k % 2 * 16;
    const c = czesc(s, ...O, [grot[0] - 160, grot[1] - 20, grot[0] + 160, grot[1] + 200], grot, g => {
      g.save(); g.translate(...grot); g.rotate(kat);
      const N = 24, zw = (k % 2 ? 1 : -1) * (14 + 6 * k), pts = []; for (let i = 0; i <= N; i++) { const u = i / N; pts.push([zw * Math.sin(u * 2.6) * u + 4 * Math.sin(u * 6 + k), 4 + u * dl * (1 - .2 * u)]); }
      const szer = i => 7.5 - 2.5 * Math.abs(i / N - .4);   // okrągła, cienka larwa: najgrubsza w 2/5 długości
      for (let i = 0; i < N; i++) { g.beginPath(); g.moveTo(...pts[i]); g.lineTo(...pts[i + 1]); obrys(g, szer(i) + 4.5); }
      for (let i = 0; i < N; i++) { g.beginPath(); g.moveTo(...pts[i]); g.lineTo(...pts[i + 1]); obrys(g, szer(i), '#cf2a32'); }
      for (let i = 2; i < N; i += 2) { const [x, y] = pts[i]; g.beginPath(); g.moveTo(x - szer(i) * .5, y); g.lineTo(x + szer(i) * .5, y); obrys(g, 1.3, 'rgba(110,10,25,.55)'); }   // segmenty
      g.beginPath(); g.moveTo(pts[2][0] - 1.5, pts[2][1]); for (let i = 3; i < N - 3; i++) g.lineTo(pts[i][0] - 1.5, pts[i][1]); obrys(g, 1.6, 'rgba(255,200,200,.6)');   // połysk
      g.beginPath(); g.arc(pts[0][0], pts[0][1] + 1, 4.5, 0, 7); wypelnij(g, '#5a2a1a'); obrys(g, 2);                               // ciemna główka (przebita haczykiem)
      g.restore(); }, { kolejnosc: 3, res: 3 });
    c.userData.faza = k * 1.7; lista.push(c); }
  return lista;
}
// Mormyszka wisi POZIOMO, HAKIEM DO GÓRY: żyłka przewleczona przez otwór w główce, haczyk wlutowany wzdłuż korpusu wychodzi z tyłu,
// poziomo do tyłu, kolanko zawija w górę, grot nad trzonkiem skierowany do przodu. Ochotka nadziana na haczyk (przebita za pierwszy segment i zsunięta na kolanko),
// zwisa z kolanka haczyka.
function hakMormyszki(g, x0, y0) {   // od wyjścia z korpusu (x0, y0): w tył i w górę, kolanko nad korpusem, ostrze w dół; zwraca [grot, kolanko]
  // krótki haczyk (nr 16–18): kolanko tuż nad tylną częścią korpusu, ostrze sięga do połowy korpusu
  // trzonek wychodzi POZIOMO z tyłu korpusu (przedłużenie osi), kolanko zawija w górę, ostrze nad trzonkiem skierowane do przodu (równolegle)
  const k = () => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 - 36, y0); g.bezierCurveTo(x0 - 64, y0, x0 - 67, y0 - 42, x0 - 39, y0 - 42); g.lineTo(x0 - 22, y0 - 42); };
  k(); obrys(g, 9.5); k(); obrys(g, 4.3, STAL);
  ostrze(g, x0 - 22, y0 - 42, x0 - 39, y0 - 42, x0 - 28, y0, 4.2);   // grot do przodu, zadzior od strony trzonka (w dół)
  return [[x0 - 17, y0 - 42], [x0 - 57, y0 - 17]];
}
function otwor(g, x, y) { g.beginPath(); g.ellipse(x, y, 5, 3.6, 0, 0, 7); wypelnij(g, '#2a2024'); obrys(g, 1.8, 'rgba(0,0,0,.5)'); }   // przewiercony otwór na żyłkę
// ---------- MORMYSZKA: wolframowa kropla (poziomo, hakiem do góry), otwór w główce, koralik na wyjściu haka; opcjonalnie z ochotką ----------
export function stworzMormyszke({ dl = .025, kolor = '#d9a43a', ochotka = 0 } = {}) {
  const s = dl / 220, O = [130, 90], OCZ = [192, 70], kb = nowyNumer(), WY = [70, 92];
  let kolanko;
  const c = czesc(s, ...O, [0, 0, 250, 150], OCZ, g => {
    kolanko = hakMormyszki(g, ...WY)[1];
    const ksz = () => { g.beginPath(); g.moveTo(66, 94); g.bezierCurveTo(90, 74, 140, 58, 178, 59); g.bezierCurveTo(214, 60, 228, 88, 218, 106); g.bezierCurveTo(208, 126, 168, 128, 136, 122); g.bezierCurveTo(108, 116, 80, 106, 66, 94); g.closePath(); };
    ksz(); wypelnij(g, lg(g, 0, 58, 0, 126, [[0, '#fff6d0'], [.3, kolor], [.8, '#8a5a18'], [1, '#4a300c']])); obrys(g, 7);
    blik(g, 168, 74, 22, 7, .85); blik(g, 120, 82, 10, 4, .5);
    otwor(g, 192, 72);
    g.beginPath(); g.arc(WY[0] - 3, WY[1] - 2, 9, 0, 7); wypelnij(g, '#e2452a'); obrys(g, 4); blik(g, WY[0] - 6, WY[1] - 5, 3, 2, .9);   // koralik na wyjściu haka
  }, { kolejnosc: 1, res: 3 });
  const larwy = ochotka ? ochotki(s, O, kolanko, ochotka, kb) : [];
  const grupa = zloz([...larwy, c], kb), f = (globalThis.losuj ?? Math.random)() * 6; larwy.forEach(l => podepnij(c, l));
  grupa.userData.przyneta = { dl, nos: new THREE.Vector3((OCZ[0] - O[0]) * s, (O[1] - OCZ[1]) * s, 0), anim: (t, st = {}) => {
    c.rotation.z = .2 * Math.sin(t * 9 + f) * Math.max(0, Math.sin(t * 2));                                                 // drga na żyłce (kołysze się wokół otworu)
    larwy.forEach(l => { l.rotation.z = -c.rotation.z * .7 + .18 * Math.sin(t * 3.1 + l.userData.faza); }); } };            // ochotki zwisają z kolanka i wiją się
  return grupa;
}
// ---------- ZESTAW SPŁAWIKOWY PODLODOWY: mały spławik (korpus z antenką), żyłka, śruciny, haczyk z ochotką ----------
// Spławik wyważony tak, że nad lustrem wody w przerębli wystaje tylko antenka (branie = antenka wchodzi pod wodę albo się kładzie).
export function stworzZestawSplawikowy({ dl = .12, ochotka = 3, kolor = '#ff5a2a' } = {}) {
  const s = dl / 640, O = [100, 300], OCZ = [100, 20], kb = nowyNumer(), HK = [100, 470];
  const c = czesc(s, ...O, [20, 0, 180, 560], OCZ, g => {
    g.beginPath(); g.moveTo(100, 20); g.lineTo(100, 470); obrys(g, 2.4, 'rgba(70,80,90,.75)');                                    // żyłka
    // spławik: antenka (pomarańczowa z czarnym paskiem), korpus (biały, wrzecionowaty), kil
    g.beginPath(); g.moveTo(100, 24); g.lineTo(100, 90); obrys(g, 10); obrys(g, 6, kolor); g.beginPath(); g.moveTo(100, 52); g.lineTo(100, 60); obrys(g, 6, INK);
    g.beginPath(); g.moveTo(100, 88); g.bezierCurveTo(128, 104, 128, 156, 100, 186); g.bezierCurveTo(72, 156, 72, 104, 100, 88); g.closePath();
    wypelnij(g, lg(g, 74, 0, 126, 0, [[0, '#cfd6dc'], [.35, '#ffffff'], [1, '#9aa4ac']])); obrys(g, 6); blik(g, 92, 120, 4, 16, .8);
    g.beginPath(); g.moveTo(100, 186); g.lineTo(100, 222); obrys(g, 7); obrys(g, 3, '#3a3a3a');                                       // kil
    for (const [y, r] of [[320, 13], [366, 11], [402, 9]]) { g.beginPath(); g.arc(100, y, r, 0, 7); wypelnij(g, lg(g, 100 - r, y - r, 100 + r, y + r, [[0, '#d8dde2'], [.4, '#7a828a'], [1, '#2a2e33']])); obrys(g, 3.5); }   // śruciny (malejąco ku haczykowi)
  }, { kolejnosc: 1, res: 3 });
  const hak = czesc(s, ...O, [40, 440, 160, 560], HK, g => { hakMaly(g, 100, 466, 48, 1, 6); }, { kolejnosc: 1, res: 3 });
  const larwy = ochotka ? ochotki(s, O, [108, 530], ochotka, kb) : [];   // ochotka na kolanku haczyka
  const grupa = zloz([...larwy, c, hak], kb); larwy.forEach(l => podepnij(hak, l)); podepnij(c, hak); const f = (globalThis.losuj ?? Math.random)() * 6;
  grupa.userData.przyneta = { dl, nos: new THREE.Vector3(0, (O[1] - OCZ[1]) * s, 0), anim: t => {
    hak.rotation.z = .1 * Math.sin(t * 2.2 + f); larwy.forEach(l => { l.rotation.z = -hak.rotation.z * .7 + .2 * Math.sin(t * 3.1 + l.userData.faza); }); } };
  return grupa;
}
// ---------- DIABEŁEK: wrzecionowaty korpus (ostrzem w dół), u spodu wlutowana kotwiczka z koralikami na trzonkach; bez przynęty naturalnej ----------
export function stworzDiabelka({ dl = .03, kolor = '#2b2b30', koraliki = ['#e2452a', '#5bd06a', '#e2452a'] } = {}) {
  const s = dl / 260, O = [120, 120], OCZ = [120, 28], kb = nowyNumer();
  const c = czesc(s, ...O, [20, 10, 220, 270], OCZ, g => {
    // kotwiczka wlutowana w ostrze korpusu: wspólny trzonek w dół, trzy kolanka, groty w górę (dwa w bok, trzeci do widza – w skrócie)
    const hak = sx => { g.beginPath(); g.moveTo(120, 176); g.lineTo(120, 232); g.bezierCurveTo(120, 252, 120 + sx * 18, 260, 120 + sx * 30, 250); g.bezierCurveTo(120 + sx * 40, 242, 120 + sx * 40, 228, 120 + sx * 36, 212); };
    const przod = () => { g.beginPath(); g.moveTo(120, 232); g.bezierCurveTo(118, 250, 126, 260, 134, 252); g.lineTo(138, 236); };
    for (const sx of [-1, 1]) { hak(sx); obrys(g, 7.5); hak(sx); obrys(g, 3.4, STAL); ostrze(g, 120 + sx * 36, 212, 120 + sx * 40, 228, 120, 215, 3.3); }   // ostre groty, zadziory do środka
    przod(); obrys(g, 7); przod(); obrys(g, 3.2, STAL); ostrze(g, 138, 236, 134, 252, 120, 236, 3);
    koralik(g, 120, 198, 8, koraliki[0]); koralik(g, 120, 214, 7, koraliki[1]);                                                 // koraliki na trzonku
    g.beginPath(); g.moveTo(120, 30); g.bezierCurveTo(152, 60, 150, 128, 120, 184); g.bezierCurveTo(90, 128, 88, 60, 120, 30); g.closePath();          // wrzeciono
    wypelnij(g, lg(g, 92, 0, 150, 0, [[0, '#9aa0aa'], [.3, kolor], [.55, '#6a6e78'], [1, '#141418']])); obrys(g, 7);
    for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(104 + k * 2, 70 + k * 30); g.lineTo(136 - k * 2, 66 + k * 30); obrys(g, 2, 'rgba(255,255,255,.25)'); }   // szlif (fasetki)
    blik(g, 112, 74, 5, 22, .7);
    g.beginPath(); g.arc(...OCZ, 9, 0, 7); obrys(g, 5); obrys(g, 2.5, STAL);
  }, { kolejnosc: 0, res: 3 });
  const grupa = zloz([c], kb), f = (globalThis.losuj ?? Math.random)() * 6;
  grupa.userData.przyneta = { dl, nos: new THREE.Vector3(0, (O[1] - OCZ[1]) * s, 0), anim: t => { c.rotation.z = .12 * Math.sin(t * 12 + f) * Math.max(0, Math.sin(t * 2)); } };   // drobne drgania
  return grupa;
}
// ---------- POZIOMKA (balanser): ołowiana rybka w poziomie, plastikowy ogonek-sterownik, haczyki na nosie i ogonie, kotwiczka na kółku pod brzuchem,
// oczko na grzbiecie; po podbiciu zatacza łuk (wychyla się przodem do przodu i wraca) ----------
export function stworzPoziomke({ dl = .05, grzbiet = '#3f7a3a', bok = '#c9d86a', brzuch = '#f08a3a' } = {}) {
  const s = dl / 420, O = [210, 110], OCZ = [228, 58], kb = nowyNumer();
  const kotw = czesc(s, ...O, [150, 130, 270, 260], [210, 150], g => { kolko(g, 210, 150, 10); kotwiczka(g, 210, 158, 30, 0); g.beginPath(); g.arc(210, 186, 8, 0, 7); wypelnij(g, '#e2452a'); obrys(g, 3.5); }, { kolejnosc: 0, res: 3 });
  const c = czesc(s, ...O, [0, 20, 420, 200], OCZ, g => {
    // haczyk z nosa (wychodzi z pyszczka do przodu i zawija w górę) i z ogona (do tyłu, zawija w górę)
    const hN = () => { g.beginPath(); g.moveTo(340, 112); g.lineTo(392, 112); g.quadraticCurveTo(414, 112, 410, 92); g.quadraticCurveTo(406, 76, 390, 80); };
    const hO = () => { g.beginPath(); g.moveTo(80, 112); g.lineTo(28, 112); g.quadraticCurveTo(6, 112, 10, 92); g.quadraticCurveTo(14, 76, 30, 80); };
    for (const h of [hN, hO]) { h(); obrys(g, 8); h(); obrys(g, 3.5, STAL); }
    ostrze(g, 390, 80, 406, 76, 395, 112, 3.5); ostrze(g, 30, 80, 14, 76, 28, 112, 3.5);   // ostre groty z zadziorami
    // ogonek-sterownik (przezroczysty plastik)
    g.beginPath(); g.moveTo(112, 104); g.lineTo(56, 62); g.quadraticCurveTo(46, 110, 56, 158); g.lineTo(112, 118); g.closePath(); wypelnij(g, 'rgba(226,69,42,.55)'); obrys(g, 5);
    for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(108, 111); g.lineTo(60, 74 + k * 24); obrys(g, 1.5, 'rgba(255,255,255,.5)'); }
    // korpus rybki
    const ciało = () => { g.beginPath(); g.moveTo(350, 112); g.bezierCurveTo(340, 66, 250, 58, 180, 74); g.bezierCurveTo(140, 82, 112, 98, 104, 112); g.bezierCurveTo(112, 126, 140, 140, 180, 146); g.bezierCurveTo(250, 160, 340, 152, 350, 112); g.closePath(); };
    ciało(); wypelnij(g, lg(g, 0, 64, 0, 156, [[0, grzbiet], [.45, bok], [.78, brzuch], [1, '#f6e2b0']])); g.save(); ciało(); g.clip();
    for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(290 - k * 36, 60); g.quadraticCurveTo(280 - k * 36, 100, 292 - k * 36, 128); obrys(g, 12, 'rgba(30,50,20,.45)'); }   // pręgi
    blik(g, 240, 86, 70, 8, .5); g.restore(); ciało(); obrys(g, 7);
    g.beginPath(); g.arc(322, 100, 13, 0, 7); wypelnij(g, '#ffe14a'); obrys(g, 4); g.beginPath(); g.arc(325, 100, 6, 0, 7); wypelnij(g, INK);   // oko
    g.beginPath(); g.moveTo(300, 82); g.quadraticCurveTo(292, 104, 302, 124); obrys(g, 3, 'rgba(36,23,38,.6)');                                   // pokrywa skrzelowa
    g.beginPath(); g.moveTo(228, 66); g.lineTo(228, 58); obrys(g, 5); g.beginPath(); g.arc(...OCZ, 8, 0, 7); obrys(g, 5); obrys(g, 2.5, STAL);        // oczko na grzbiecie
  }, { kolejnosc: 1, res: 2.5 });
  const grupa = zloz([kotw, c], kb); podepnij(c, kotw); const f = (globalThis.losuj ?? Math.random)() * 6;
  grupa.userData.przyneta = { dl, nos: new THREE.Vector3((OCZ[0] - O[0]) * s, (O[1] - OCZ[1]) * s, 0), anim: (t, st = {}) => {
    const p = st.podbicie ?? Math.max(0, Math.sin(t * 1.6 + f));   // podbicie: wychył przodem do przodu i w górę, powrót łukiem
    c.rotation.z = .5 * p * Math.sin(t * 5 + f) * .6 + .05 * Math.sin(t * 2 + f);
    kotw.rotation.z = -c.rotation.z * .9 + .06 * Math.sin(t * 4 + f); } };   // kotwiczka wisi pionowo
  return grupa;
}
// ---------- BLASZKA PODLODOWA: wąska, wydłużona błystka pionowa (srebro/złoto), kotwiczka na kółku u dołu; przy opadzie trzepocze ----------
export function stworzBlaszkePodlodowa({ dl = .045, metal = 'srebro', kropla = '#e2452a' } = {}) {
  const s = dl / 340, O = [100, 150], OCZ = [100, 22], kb = nowyNumer(), M = metal === 'zloto' ? ['#fff3c4', '#d9a43a', '#7a5414'] : ['#f6f8fa', '#aeb8c2', '#5d6670'];
  const ksz = g => { g.beginPath(); g.moveTo(100, 34); g.bezierCurveTo(128, 60, 132, 190, 112, 252); g.quadraticCurveTo(100, 270, 88, 252); g.bezierCurveTo(70, 190, 72, 60, 100, 34); g.closePath(); };
  const przod = jasno => g => { ksz(g); wypelnij(g, lg(g, 72, 0, 130, 0, [[0, M[2]], [.35, M[0]], [.6, M[1]], [1, M[2]]])); g.save(); ksz(g); g.clip();
    g.beginPath(); g.moveTo(100, 40); g.lineTo(100, 262); obrys(g, 3, 'rgba(255,255,255,.4)');   // grań
    blik(g, 92, 120, 6, 50, .8); if (jasno) { g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(60, 20, 90, 260); }
    g.beginPath(); g.ellipse(100, 214, 9, 12, 0, 0, 7); wypelnij(g, kropla); obrys(g, 3);   // kropla barwnika (punkt ataku)
    g.restore(); ksz(g); obrys(g, 7); g.beginPath(); g.arc(100, 44, 6, 0, 7); wypelnij(g, '#e9edf0'); obrys(g, 3); g.beginPath(); g.arc(100, 258, 5, 0, 7); wypelnij(g, '#e9edf0'); obrys(g, 3); };
  const lyz = odmiany(czesc(s, ...O, [50, 0, 150, 290], OCZ, () => {}, { kolejnosc: 1, res: 3 }), { przod: przod(false), blysk: przod(true) }); lyz.userData.ustaw('przod');
  const kol = czesc(s, ...O, [50, 0, 150, 60], OCZ, g => { kolko(g, 100, 30, 12); }, { kolejnosc: 2, res: 3 });
  const kotw = czesc(s, ...O, [40, 250, 160, 380], [100, 262], g => { kolko(g, 100, 266, 9); kotwiczka(g, 100, 274, 34, 0); }, { kolejnosc: 0, res: 3 });
  const grupa = zloz([kotw, lyz, kol], kb); podepnij(lyz, kotw); const f = (globalThis.losuj ?? Math.random)() * 6;
  grupa.userData.przyneta = { dl, nos: new THREE.Vector3(0, (O[1] - OCZ[1]) * s, 0), anim: (t, st = {}) => {
    const opad = st.opad ?? Math.max(0, Math.sin(t * 1.3 + f)), fi = opad * .9 * Math.sin(t * 14 + f), cc = Math.cos(fi);   // trzepotanie przy opadzie (przechył i błysk)
    lyz.scale.x = cc; lyz.userData.ustaw(cc > .985 && opad > .3 ? 'blysk' : 'przod'); lyz.rotation.z = .1 * opad * Math.sin(t * 7 + f);
    kotw.scale.x = 1 / Math.max(.2, cc); kotw.rotation.z = -lyz.rotation.z; } };
  return grupa;
}
export const PRZYNETY = { twister: stworzTwister, tanta: stworzTante, ripper: stworzRipper, wahadlowka: stworzWahadlowke, obrotowka: stworzObrotowke, wobler: stworzWoblera, jerk: stworzJerka, jaskolka: stworzJaskolke, popper: stworzPoppera, zaba: stworzZabe, kopyto: stworzRipper, mormyszka: stworzMormyszke,
  splawik: stworzZestawSplawikowy, diabelek: stworzDiabelka, poziomka: stworzPoziomke, balanser: stworzPoziomke, blaszka: stworzBlaszkePodlodowa };
