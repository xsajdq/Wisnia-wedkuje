// Rekwizyty do filmu „Prezent dla wędkarza” (wielokrotnego użytku): prezent, choinka, okulary polaryzacyjne, pas biodrowy,
// echosonda podlodowa, namiot podlodowy (kostka „hub”). Styl jak rekwizyty.js: toon, proste bryły, detale w teksturach Canvas.
// Każda funkcja zwraca THREE.Group z podstawą w y = 0. okulary i pasBiodrowy montujemy na postaci (glowa / miednica wędkarza3d) – podaj H (wzrost).
import * as THREE from 'three';

const grad = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
// na postaci (wędkarz3d) materiały muszą mieć teksturę – sam kolor wychodzi w przebiegu postaci na biało
const toonP = c => { const cv = document.createElement('canvas'); cv.width = cv.height = 4; const q = cv.getContext('2d'); q.fillStyle = c; q.fillRect(0, 0, 4, 4); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return toon('#ffffff', { map: t }); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const tekstura = (w, h, rys) => { const c = document.createElement('canvas'); c.width = w; c.height = h; rys(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const cienie = g => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.userData = { ...g.userData, kolysz: [], kolizja: [] }; return g; };
function walec(p, q, r0, r1, mat, rad = 8) { const d = q.clone().sub(p), L = d.length(), m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, rad), mat);
  m.position.copy(p).add(q).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; }

// ---------- PREZENT: pudełko z wieczkiem, wstążki na krzyż i kokarda ----------
export function prezent({ a = .4, b = .3, c = .3, kolor = '#d8342b', wstazka = '#f2c230', wzor = true } = {}) {
  const g = new THREE.Group();
  const pap = tekstura(256, 256, (q, w, h) => { q.fillStyle = kolor; q.fillRect(0, 0, w, h); if (!wzor) return; q.fillStyle = 'rgba(255,255,255,.55)';
    for (let y = 16; y < h; y += 42) for (let x = (y / 42 % 2) * 21 + 10; x < w; x += 42) { q.beginPath(); for (let k = 0; k < 5; k++) { const al = k / 5 * 6.283 - 1.57, r = k % 1 ? 4 : 9; q.lineTo(x + Math.cos(al) * r, y + Math.sin(al) * r); q.lineTo(x + Math.cos(al + .628) * 3.5, y + Math.sin(al + .628) * 3.5); } q.fill(); } });
  const papM = toon('#ffffff', { map: pap }), wM = toon(wstazka);
  const box = new THREE.Mesh(new THREE.BoxGeometry(a, c * .86, b), papM); box.position.y = c * .43; g.add(box);
  const wiek = new THREE.Mesh(new THREE.BoxGeometry(a * 1.05, c * .16, b * 1.05), papM); wiek.position.y = c * .92; g.add(wiek);
  const w1 = new THREE.Mesh(new THREE.BoxGeometry(a * 1.06, c * 1.005, a * .12), wM); w1.position.y = c * .5; w1.scale.z = b / a * .9 + .1; g.add(w1);
  const w2 = new THREE.Mesh(new THREE.BoxGeometry(b * .12 * a / b, c * 1.005, b * 1.06), wM); w2.position.y = c * .5; g.add(w2);
  const rb = Math.min(a, b) * .2;
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.TorusGeometry(rb, rb * .28, 8, 20), wM); p.position.set(s * rb * .9, c + rb * .7, 0); p.rotation.set(0, 0, s * .5); p.scale.set(1, .75, .6); g.add(p); }
  const wz = new THREE.Mesh(new THREE.SphereGeometry(rb * .38, 10, 8), wM); wz.position.y = c + rb * .25; g.add(wz);
  for (const s of [-1, 1]) { const o = walec(V(0, c + rb * .2, 0), V(s * rb * 1.1, c + .005, rb * .9), rb * .16, rb * .12, wM); o.scale.z = .5; g.add(o); }   // końce wstążki
  return cienie(g);
}

// ---------- CHOINKA: świerk w śniegu, bombki, łańcuch lampek i gwiazda ----------
export function choinka({ h = 2.6, bombki = ['#d8342b', '#f2c230', '#2f6fd0', '#e8e8f0'], zSniegiem = true } = {}) {
  const g = new THREE.Group(), igly = toon('#1f5a37'), igly2 = toon('#2a6e44'), snieg = toon('#ffffff', { emissive: '#b9c6d0' }), pien = toon('#5e3d22');   // śnieg jasny także od spodu (nie szary jak kamienie)
  g.add(walec(V(0, 0, 0), V(0, h * .2, 0), h * .045, h * .04, pien));
  const N = 5; let szczyt = 0;
  for (let i = 0; i < N; i++) { const u = i / N, r = h * .36 * (1 - u * .78), y0 = h * (.12 + u * .62), hh = h * .3 * (1 - u * .35);
    // piętro gałęzi: stożek z ząbkowanym brzegiem (końce gałęzi), lekko opadającym
    const geo = new THREE.ConeGeometry(r, hh, 28, 3), p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), y = p.getY(k), d = Math.hypot(x, z); if (d < 1e-4) continue;
      const al = Math.atan2(z, x), zab = 1 + .09 * Math.max(0, Math.cos(al * 14)) * (d / r), opad = y < -hh / 2 + 1e-3 ? -hh * .06 * Math.max(0, Math.cos(al * 14)) : 0;
      p.setXYZ(k, x * zab, y + opad, z * zab); }
    geo.computeVertexNormals();
    const k = new THREE.Mesh(geo, i % 2 ? igly2 : igly); k.position.y = y0 + hh / 2; g.add(k); szczyt = y0 + hh;
    // śnieg: płaskie czapy na końcach gałęzi (na odsłoniętym pasie piętra)
    const ns = 9 + Math.round(5 * (1 - u));
    for (let k2 = 0; k2 < (zSniegiem ? ns : 0); k2++) { const al = (k2 + .5) / ns * Math.PI * 2 + i, hs = hh * (.18 + .1 * (k2 % 2)), rr = r * (1 - hs / hh) * .97;
      const c = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), snieg); c.scale.set(r * .1, h * .01, r * .07); c.position.set(Math.cos(al) * rr, y0 + hs + h * .006, Math.sin(al) * rr);
      c.rotation.set(0, -al, Math.atan(r / hh) * .9); g.add(c); }
    // bombki wiszą pod końcami gałęzi, lampki na obwodzie wyżej
    const nb = Math.round(5 + 3 * (1 - u));
    for (let k2 = 0; k2 < nb; k2++) { const al = k2 / nb * Math.PI * 2 + i * .7, rr = r * .9, y = y0 + hh * .02;
      const b = new THREE.Mesh(new THREE.SphereGeometry(h * .026, 12, 10), toon(bombki[(k2 + i) % bombki.length])); b.position.set(Math.cos(al) * rr, y - h * .022, Math.sin(al) * rr); g.add(b);
      const zaw = new THREE.Mesh(new THREE.CylinderGeometry(h * .006, h * .006, h * .01, 8), toon('#d9b23a')); zaw.position.set(b.position.x, y + h * .004, b.position.z); g.add(zaw);
      const al2 = al + Math.PI / nb, hl = hh * .45, r2 = r * (1 - hl / hh) * 1.01;
      const l = new THREE.Mesh(new THREE.SphereGeometry(h * .01, 8, 6), new THREE.MeshBasicMaterial({ color: k2 % 2 ? '#ffe38a' : '#ffb35c' })); l.position.set(Math.cos(al2) * r2, y0 + hl, Math.sin(al2) * r2); g.add(l); } }
  // gwiazda na czubku, osadzona na trzpieniu
  g.add(walec(V(0, szczyt - h * .02, 0), V(0, szczyt + h * .04, 0), h * .008, h * .006, toon('#d9b23a')));
  const sh = new THREE.Shape(); for (let k = 0; k < 10; k++) { const al = k / 10 * Math.PI * 2 + Math.PI / 2, r = (k % 2 ? .42 : 1) * h * .065; k ? sh.lineTo(Math.cos(al) * r, Math.sin(al) * r) : sh.moveTo(Math.cos(al) * r, Math.sin(al) * r); }
  const gw = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: h * .016, bevelEnabled: true, bevelThickness: h * .004, bevelSize: h * .004, bevelSegments: 1 }), toon('#ffd23a'));
  gw.position.set(0, szczyt + h * .085, -h * .008); g.add(gw); g.userData.gwiazda = gw;
  return cienie(g);
}

// ---------- OKULARY POLARYZACYJNE (na głowę wędkarza3d: dodaj do postac.glowa) ----------
// współrzędne w układzie głowy (jednostki = H, jak w stworzWedkarza3D): oczy ok. (±.041, .008), twarz z przodu (+z)
export function okulary(H = 1.9, { oprawka = '#1d1d22', szklo = '#3d6f8f' } = {}) {
  const g = new THREE.Group(), om = toonP(oprawka), sk = tekstura(128, 128, (q, w, h) => { const l = q.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#2a3f5a'); l.addColorStop(.6, szklo); l.addColorStop(1, '#8fb9c9'); q.fillStyle = l; q.fillRect(0, 0, w, h);
    q.fillStyle = 'rgba(255,255,255,.55)'; q.beginPath(); q.ellipse(40, 40, 22, 9, -.6, 0, 7); q.fill(); });
  const szM = toon('#ffffff', { map: sk });
  const Z = .116 * H, R = .026 * H;
  for (const s of [-1, 1]) {
    const so = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), szM); so.rotation.x = Math.PI / 2; so.scale.set(R * 1.3, R * .3, R * .82); so.position.set(s * .043 * H, .008 * H, Z - R * .3); g.add(so);   // szkło lekko wypukłe
    const ob = new THREE.Mesh(new THREE.TorusGeometry(1, .07, 6, 28), om); ob.scale.set(R * 1.3, R * .82, R); ob.position.set(s * .043 * H, .008 * H, Z - R * .3); g.add(ob);
    g.add(walec(V(s * .082 * H, .016 * H, Z - R * .4), V(s * .1 * H, .034 * H, -.02 * H), .0045 * H, .004 * H, om));   // zausznik do ucha
  }
  g.add(walec(V(-.012 * H, .022 * H, Z - R * .22), V(.012 * H, .022 * H, Z - R * .22), .004 * H, .004 * H, om));   // mostek
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}

// ---------- PAS BIODROWY (torba na pasie: przednia kieszeń na pudełka z przynętami, kabura na szczypce, uchwyt na butelkę) ----------
// na miednicę wędkarza3d (postac.miednica): y – wysokość pasa nad kością miednicy (jednostki H)
export function pasBiodrowy(H = 1.9, { kolor = '#3a4a3c', akcent = '#e2622a', y = .07 } = {}) {
  const g = new THREE.Group(), tk = toonP(kolor), ciem = toonP('#22291f'), ak = toonP(akcent), metal = toonP('#9aa4ad');
  const pas = new THREE.Mesh(new THREE.TorusGeometry(1, .1, 6, 40), ciem); pas.rotation.x = Math.PI / 2; pas.scale.set(.122 * H, .094 * H, .13 * H); pas.position.y = y * H; g.add(pas);
  const kl = new THREE.Mesh(new THREE.BoxGeometry(.05 * H, .028 * H, .012 * H), toonP('#1a1a1a')); kl.position.set(.04 * H, y * H, .097 * H); g.add(kl);   // klamra
  // torba na biodrze (z przodu i z boku): zaokrąglony korpus, zamek, kieszeń z klapą, logo-pasek w kolorze akcentu
  const T = new THREE.Group(); T.position.set(-.06 * H, y * H - .035 * H, .095 * H); T.rotation.y = -.45; g.add(T);
  const korp = miekka(.15 * H, .1 * H, .06 * H, .45, tk); T.add(korp);
  const zam = miekka(.13 * H, .006 * H, .05 * H, .5, ciem); zam.position.y = .047 * H; T.add(zam);
  const kie = miekka(.11 * H, .05 * H, .016 * H, .5, tk); kie.position.set(0, -.012 * H, .032 * H); T.add(kie);
  const klap = miekka(.114 * H, .02 * H, .02 * H, .5, ak); klap.position.set(0, .015 * H, .036 * H); T.add(klap);
  // kabura ze szczypcami (prawy bok) i butelka w siatce (lewy bok)
  const kab = new THREE.Mesh(new THREE.BoxGeometry(.03 * H, .075 * H, .02 * H), ciem); kab.position.set(.115 * H, y * H - .04 * H, .045 * H); kab.rotation.y = .9; g.add(kab);
  const szcz = walec(V(.115 * H, y * H, .045 * H), V(.12 * H, y * H + .04 * H, .05 * H), .006 * H, .006 * H, ak); g.add(szcz);
  const but = new THREE.Mesh(new THREE.CylinderGeometry(.022 * H, .022 * H, .09 * H, 12), toonP('#2f6fd0')); but.position.set(-.125 * H, y * H - .025 * H, -.01 * H); g.add(but);
  const nak = new THREE.Mesh(new THREE.CylinderGeometry(.014 * H, .014 * H, .014 * H, 10), toonP('#1a1a1a')); nak.position.set(-.125 * H, y * H + .027 * H, -.01 * H); g.add(nak);
  const kolko = new THREE.Mesh(new THREE.TorusGeometry(.012 * H, .002 * H, 5, 14), metal); kolko.position.set(.03 * H, y * H - .02 * H, .12 * H); g.add(kolko);   // kółko D
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}

// ---------- ECHOSONDA PODLODOWA: wyświetlacz na stojaku z osłoną, ekran (dno, ryby jako łuki, głębokość), kabel do sondy w otworze ----------
export function echosonda({ glebokosc = '4,2', gl = .6 } = {}) {
  const g = new THREE.Group(), obud = toon('#25282d'), pom = toon('#e2622a'), metal = toon('#9aa4ad');
  const ekr = tekstura(256, 200, (q, w, h) => { const l = q.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#0d2b4d'); l.addColorStop(1, '#123e66'); q.fillStyle = l; q.fillRect(0, 0, w, h);
    q.fillStyle = '#c9802a'; q.beginPath(); q.moveTo(0, 150); for (let x = 0; x <= w; x += 8) q.lineTo(x, 150 + 8 * Math.sin(x * .05) + 4 * Math.sin(x * .17)); q.lineTo(w, h); q.lineTo(0, h); q.fill();   // dno
    q.fillStyle = '#e04a2a'; q.fillRect(0, 156, w, 6);
    q.strokeStyle = '#ffe14a'; q.lineWidth = 5; q.lineCap = 'round'; for (const [x, y, r] of [[70, 118, 14], [120, 126, 12], [150, 108, 16], [200, 130, 11]]) { q.beginPath(); q.arc(x, y + r, r, Math.PI * 1.15, Math.PI * 1.85); q.stroke(); }   // ryby (łuki)
    q.strokeStyle = '#9fe0ff'; q.lineWidth = 3; q.beginPath(); q.moveTo(232, 10); q.lineTo(232, 136); q.stroke();   // przynęta (pionowa kreska)
    q.fillStyle = '#ffffff'; q.font = '900 34px Inter, sans-serif'; q.fillText(glebokosc + ' m', 12, 40); q.font = '700 18px Inter, sans-serif'; q.fillText('-1,8 °C', 12, 64); });
  const ek = new THREE.Group(); ek.position.y = .42; ek.rotation.x = -.25; g.add(ek);
  ek.add(new THREE.Mesh(new THREE.BoxGeometry(.2, .16, .05), obud));
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(.17, .13), new THREE.MeshBasicMaterial({ map: ekr })); sc.position.z = .026; ek.add(sc);
  const os = new THREE.Mesh(new THREE.BoxGeometry(.22, .012, .08), obud); os.position.set(0, .085, .02); os.rotation.x = .3; ek.add(os);   // daszek
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.012, .06, .06), obud); b.position.set(s * .108, .05, .015); ek.add(b); }
  for (let i = 0; i < 3; i++) { const k = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .01, 10), pom); k.rotation.x = Math.PI / 2; k.position.set(-.05 + i * .05, -.065, .026); ek.add(k); }   // przyciski
  // stojak: skrzynka z akumulatorem i rurka
  const sk = new THREE.Mesh(new THREE.BoxGeometry(.26, .2, .17), toon('#c9332a')); sk.position.y = .1; g.add(sk);
  const pas = new THREE.Mesh(new THREE.BoxGeometry(.262, .03, .172), toon('#1a1a1a')); pas.position.y = .17; g.add(pas);
  g.add(walec(V(0, .2, 0), V(0, .36, 0), .012, .012, metal));
  // kabel do sondy w otworze (odsunięty o 0,35 m w +x): łuk po lodzie, w dół przez otwór, sonda (krążek) pod lodem
  const kab = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(.05, .4, -.02), V(.12, .32, -.05), V(.2, .03, 0), V(.32, .02, .02), V(.37, -.02, 0), V(.38, -gl, 0)]), 40, .004, 5), toon('#111111')); g.add(kab);
  const sonda = new THREE.Mesh(new THREE.CylinderGeometry(.04, .03, .03, 16), toon('#e9e9e9')); sonda.position.set(.38, -gl - .02, 0); g.add(sonda);
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .03, 12), toon('#ffd23a')); pl.position.set(.38, -.05, 0); g.add(pl);   // pływak-stabilizator w otworze
  g.userData.ekran = sc; return cienie(g);
}

// ---------- NAMIOT PODLODOWY (kostka typu hub, ok. 1,8 × 1,8 × 1,9 m): ściany wypchnięte stelażem, narożniki, drzwi na zamek, okna, fartuch śnieżny ----------
export function namiot({ a = 1.8, h = 1.9, kolor = '#d8342b', ciepleOkna = true } = {}) {
  const g = new THREE.Group(), sc = toon(kolor), cz = toon('#1f1f24'), fart = toon('#2a2a2e'), lin = toon('#ffd23a');
  const geo = new THREE.BoxGeometry(a, h, a, 8, 8, 8), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (a / 2), y = p.getY(i) / (h / 2), z = p.getZ(i) / (a / 2);   // środki ścian wypchnięte na zewnątrz (hub)
    const bx = Math.abs(x) > .999 ? .07 * (1 - y * y) * (1 - z * z) : 0, bz = Math.abs(z) > .999 ? .07 * (1 - y * y) * (1 - x * x) : 0, by = y > .999 ? .08 * (1 - x * x) * (1 - z * z) : 0;
    p.setXYZ(i, p.getX(i) * (1 + bx), p.getY(i) + by * h / 2, p.getZ(i) * (1 + bz)); }
  geo.computeVertexNormals();
  const korp = new THREE.Mesh(geo, sc); korp.position.y = h / 2; g.add(korp);
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.add(walec(V(sx * a / 2, 0, sz * a / 2), V(sx * a / 2, h, sz * a / 2), .035, .035, cz));   // czarne narożniki
  for (const s of [-1, 1]) { g.add(walec(V(-a / 2, h, s * a / 2), V(a / 2, h, s * a / 2), .03, .03, cz)); g.add(walec(V(s * a / 2, h, -a / 2), V(s * a / 2, h, a / 2), .03, .03, cz)); }
  const fr = new THREE.Mesh(new THREE.BoxGeometry(a + .12, .14, a + .12), fart); fr.position.y = .07; g.add(fr);   // fartuch przysypany śniegiem
  const sn = new THREE.Mesh(new THREE.BoxGeometry(a + .3, .08, a + .3), toon('#f4f8fb')); sn.position.y = .02; g.add(sn);
  // drzwi (przód +z): łuk zamka i klapa
  const dz = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.42, .16, 0), V(-.42, 1.3, 0), V(0, 1.62, 0), V(.42, 1.3, 0), V(.42, .16, 0)]), 40, .018, 5), cz); dz.position.z = a / 2 + .075; g.add(dz);
  const okM = ciepleOkna ? new THREE.MeshBasicMaterial({ color: '#ffd889' }) : toon('#2a3440');
  for (const [x, z, ry] of [[a / 2 + .075, 0, Math.PI / 2], [-a / 2 - .075, 0, -Math.PI / 2], [0, -a / 2 - .075, Math.PI]]) {
    const ok = new THREE.Mesh(new THREE.PlaneGeometry(.5, .32), okM); ok.position.set(x, 1.3, z); ok.rotation.y = ry; g.add(ok);
    const ob = new THREE.Mesh(new THREE.TorusGeometry(1, .06, 4, 4), cz); ob.scale.set(.36, .23, .3); ob.rotation.set(0, ry, Math.PI / 4); ob.position.set(x * 1.003, 1.3, z * 1.003); g.add(ob); }
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const k = V(sx * (a / 2 + .9), .02, sz * (a / 2 + .9)); g.add(walec(V(sx * a / 2, h * .8, sz * a / 2), k, .006, .006, lin, 4));   // linki odciągów
    const sz2 = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .05, 8), cz); sz2.position.copy(k); g.add(sz2); }
  // komin grzejnika (wentylacja)
  const kom = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .06, 10), cz); kom.position.set(.4, h + .1, -.4); g.add(kom);
  return cienie(g);
}


// zaokrąglona bryła (prostopadłościan o miękkich krawędziach – plecak, poduszki fotela): wierzchołki pudełka ściągnięte do superelipsy
function miekka(a, h, b, r = .35, mat) { const geo = new THREE.BoxGeometry(a, h, b, 10, 10, 10), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (a / 2), y = p.getY(i) / (h / 2), z = p.getZ(i) / (b / 2);
    const n = Math.pow(Math.abs(x) ** 4 + Math.abs(y) ** 4 + Math.abs(z) ** 4, .25), k = 1 - r + r / Math.max(n, 1e-3) * Math.max(Math.abs(x), Math.abs(y), Math.abs(z));
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); }
  geo.computeVertexNormals(); return new THREE.Mesh(geo, mat); }
const tkanina = (kolor, { pik = 0, kamuflaz = false } = {}) => tekstura(256, 256, (q, w, h) => { q.fillStyle = kolor; q.fillRect(0, 0, w, h);
  if (kamuflaz) for (let i = 0; i < 26; i++) { q.fillStyle = ['#3e4a2f', '#6b6a45', '#2c3324'][i % 3]; q.beginPath(); const x = (i * 97) % w, y = (i * 61) % h; q.ellipse(x, y, 18 + (i % 4) * 7, 10 + (i % 3) * 6, i, 0, 7); q.fill(); }
  for (let i = 0; i < 2200; i++) { q.fillStyle = `rgba(${(i % 2) ? '0,0,0' : '255,255,255'},${.03 + (i % 5) * .012})`; q.fillRect((i * 37) % w, (i * 53) % h, 2, 2); }   // splot
  if (pik) { q.strokeStyle = 'rgba(0,0,0,.28)'; q.lineWidth = 3; for (let y = h / pik; y < h; y += h / pik) { q.beginPath(); q.moveTo(0, y); q.lineTo(w, y); q.stroke(); } } });

// ---------- PLECAK WĘDKARSKI: komora główna z klapą, przednia kieszeń na pudełka, boczne kieszenie (butelka), uchwyt na tubę z wędką, pasy kompresyjne,
// szelki i uchwyt do noszenia; stoi na podstawie (y = 0), przód +z ----------
export function plecak({ kolor = '#4b5a3a', akcent = '#e2622a', tuba = true } = {}) {
  const g = new THREE.Group(), tk = toon('#ffffff', { map: tkanina(kolor) }), ciem = toon('#22291f'), ak = toon(akcent), klamra = toon('#141414'), zam = toon('#1c1c1c');
  const A = .34, Hh = .5, B = .22;
  const korp = miekka(A, Hh, B, .3, tk); korp.position.y = Hh / 2; g.add(korp);
  const klapa = miekka(A * .96, .09, B * 1.02, .5, tk); klapa.position.set(0, Hh - .015, .005); g.add(klapa);
  const zk = new THREE.Mesh(new THREE.TorusGeometry(1, .04, 5, 30, Math.PI), zam); zk.scale.set(A * .45, .03, B * .5); zk.rotation.x = Math.PI / 2; zk.position.set(0, Hh + .02, 0); g.add(zk);   // zamek klapy
  // przednia kieszeń z zamkiem w łuk i naszywką
  const kp = miekka(A * .82, Hh * .42, .07, .45, tk); kp.position.set(0, Hh * .27, B / 2 + .02); g.add(kp);
  const luk = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-A * .38, Hh * .1, 0), V(-A * .3, Hh * .4, 0), V(0, Hh * .47, 0), V(A * .3, Hh * .4, 0), V(A * .38, Hh * .1, 0)]), 30, .005, 5), zam); luk.position.z = B / 2 + .057; g.add(luk);
  for (const s of [-1, 1]) { const ch = new THREE.Mesh(new THREE.BoxGeometry(.014, .04, .008), ak); ch.position.set(s * A * .27, Hh * .4, B / 2 + .06); g.add(ch); }   // suwaki
  const nasz = new THREE.Mesh(new THREE.BoxGeometry(.1, .035, .006), ak); nasz.position.set(0, Hh * .6, B / 2 + .003); g.add(nasz);
  // pasy kompresyjne z klamrami (przód)
  for (const s of [-1, 1]) { const ps = new THREE.Mesh(new THREE.BoxGeometry(.03, Hh * .55, .006), ciem); ps.position.set(s * A * .3, Hh * .62, B / 2 + .006); g.add(ps);
    const kl = new THREE.Mesh(new THREE.BoxGeometry(.04, .03, .014), klamra); kl.position.set(s * A * .3, Hh * .52, B / 2 + .012); g.add(kl); }
  // boczne kieszenie: lewa z butelką, prawa z uchwytem na tubę z wędką
  const kb = miekka(.06, Hh * .35, B * .7, .5, toon('#ffffff', { map: tkanina('#3a4730') })); kb.position.set(-A / 2 - .025, Hh * .2, 0); g.add(kb);
  const but = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .2, 14), toon('#2f6fd0')); but.position.set(-A / 2 - .03, Hh * .3, 0); g.add(but);
  const nak = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .025, 12), toon('#1a1a1a')); nak.position.set(-A / 2 - .03, Hh * .3 + .11, 0); g.add(nak);
  if (tuba) { const tb = new THREE.Mesh(new THREE.CylinderGeometry(.038, .038, .72, 16), toon('#2a2d33')); tb.position.set(A / 2 + .045, .37, -.02); g.add(tb);
    const kor = new THREE.Mesh(new THREE.CylinderGeometry(.041, .041, .05, 16), ak); kor.position.set(A / 2 + .045, .745, -.02); g.add(kor);
    for (const y of [.12, Hh * .72]) { const pa = new THREE.Mesh(new THREE.TorusGeometry(.044, .008, 5, 18), ciem); pa.rotation.x = Math.PI / 2; pa.position.set(A / 2 + .045, y, -.02); g.add(pa);
      const ps = new THREE.Mesh(new THREE.BoxGeometry(.05, .024, .05), ciem); ps.position.set(A / 2 - .005, y, -.02); g.add(ps);
      const kl = new THREE.Mesh(new THREE.BoxGeometry(.012, .03, .036), klamra); kl.position.set(A / 2 + .002, y, .02); g.add(kl); } }
  // szelki (tył) i uchwyt do noszenia
  for (const s of [-1, 1]) { const sz = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(s * .07, Hh * .92, -B / 2), V(s * .1, Hh * .7, -B / 2 - .05), V(s * .12, Hh * .35, -B / 2 - .055), V(s * .13, .06, -B / 2 - .02)]), 20, .022, 6), ciem); sz.scale.x = 1; g.add(sz); }
  const uch = new THREE.Mesh(new THREE.TorusGeometry(.04, .009, 6, 16, Math.PI), ciem); uch.position.set(0, Hh + .045, -B * .3); g.add(uch);
  const dno = miekka(A * 1.02, .04, B * 1.02, .4, ciem); dno.position.y = .02; g.add(dno);   // gumowane dno
  return cienie(g);
}

// ---------- FOTEL WĘDKARSKI (składany, z regulowanymi nogami i talerzykami do błota): rama z rur, pikowane siedzisko i oparcie (kamuflaż),
// podłokietniki; przód +z, siedzisko ok. 45 cm nad ziemią ----------
export function fotel({ kolor = '#56603f', odchyl = .25, grunt = null } = {}) {   // grunt(lx, lz): wysokość gruntu pod nogą względem podstawy (nogi teleskopowe same się wysuwają)
  const g = new THREE.Group(), rama = toon('#1f2124'), tk = toon('#ffffff', { map: tkanina(kolor, { pik: 4, kamuflaz: true }) }), gum = toon('#111111'), stal = toon('#9aa4ad'), pom = toon('#e2622a');
  const S = .5, Gl = .46, Y = .44, RR = .014, X = S / 2 + RR;
  // siedzisko leży na ramie (rury boczne tuż pod nim)
  const sied = miekka(S, .09, Gl, .45, tk); sied.position.set(0, Y + .045, 0); g.add(sied);
  for (const s of [-1, 1]) g.add(walec(V(s * X, Y, Gl / 2 - .03), V(s * X, Y, -Gl / 2 + .02), RR, RR, rama));
  g.add(walec(V(-X, Y, Gl / 2 - .03), V(X, Y, Gl / 2 - .03), RR, RR, rama)); g.add(walec(V(-X, Y, -Gl / 2 + .02), V(X, Y, -Gl / 2 + .02), RR, RR, rama));   // poprzeczki
  // oparcie: rama i poduszka obracają się razem wokół tylnej poprzeczki (zawias z pokrętłem)
  const op = new THREE.Group(); op.position.set(0, Y, -Gl / 2 + .02); op.rotation.x = -odchyl; g.add(op);
  const OH = .66;
  for (const s of [-1, 1]) { op.add(walec(V(s * X, 0, 0), V(s * X, OH, 0), RR, RR, rama));
    const zw = new THREE.Mesh(new THREE.CylinderGeometry(.026, .026, .03, 14), rama); zw.rotation.z = Math.PI / 2; zw.position.set(s * (X + .012), Y, -Gl / 2 + .02); g.add(zw);   // zawias
    const pk = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .02, 10), pom); pk.rotation.z = Math.PI / 2; pk.position.set(s * (X + .035), Y, -Gl / 2 + .02); g.add(pk); }   // pokrętło regulacji
  op.add(walec(V(-X, OH, 0), V(X, OH, 0), RR, RR, rama));
  const opar = miekka(S, OH - .04, .085, .45, tk); opar.position.set(0, OH / 2 + .03, .045); op.add(opar);   // poduszka przed rurami ramy
  const zagl = miekka(S * .66, .14, .1, .5, tk); zagl.position.set(0, OH + .06, .05); op.add(zagl);
  op.add(walec(V(-.1, OH, .01), V(-.1, OH + .04, .04), .006, .006, rama)); op.add(walec(V(.1, OH, .01), V(.1, OH + .04, .04), .006, .006, rama));   // mocowanie zagłówka
  // podłokietniki: od ramy oparcia (wys. ok. 22 cm nad siedziskiem) do przodu i w dół do ramy siedziska
  const yA = Y + .22;
  for (const s of [-1, 1]) { const tyl = V(s * X, yA, -Gl / 2 + .02 - Math.tan(odchyl) * .22), przod = V(s * X, yA, Gl / 2 - .07);
    g.add(walec(tyl, przod, RR * .9, RR * .9, rama)); g.add(walec(przod, V(s * X, Y, Gl / 2 - .1), RR * .9, RR * .9, rama));
    const pp = miekka(.045, .028, .27, .5, gum); pp.position.set(s * X, yA + RR + .012, (tyl.z + przod.z) / 2 + .02); g.add(pp); }
  // nogi: tuleja przy narożniku ramy, pokrętło, rura teleskopowa i talerzyk do błota; nogi lekko rozstawione
  for (const s of [-1, 1]) for (const zz of [Gl / 2 - .03, -Gl / 2 + .02]) {
    const dx = s * (X + .06), dz = zz + (zz > 0 ? .07 : -.07), gy = grunt ? grunt(dx, dz) : 0;
    const top = V(s * X, Y, zz), dol = V(dx, gy, dz), sr = top.clone().lerp(V(dx, 0, dz), .42);
    const tul = walec(top, sr, .019, .019, rama); g.add(tul); g.add(walec(sr, dol, .012, .012, stal));
    const pk = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .02, 10), pom); pk.position.copy(sr.clone().lerp(top, .15)); pk.position.x += s * .022; pk.rotation.z = Math.PI / 2; g.add(pk);
    const tal = new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .014, 18), gum); tal.position.set(dol.x, gy + .007, dol.z); g.add(tal); }
  return cienie(g);
}

// ---------- SANIE MIKOŁAJA Z RENIFERAMI – ciemna sylwetka na tle nieba/księżyca (bez obrysu, bez światła): sanie z płozami, Mikołaj z workiem,
// cztery renifery parami w zaprzęgu, z porożem; nogi w galopie (userData.anim(t)). Przód: +x, długość ok. 7 m ----------
export function sanie({ kolor = '#0a0d1c' } = {}) {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: kolor, fog: false });
  const b = (geo, x, y, z, rx = 0, ry = 0, rz = 0, par = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); par.add(o); return o; };
  const kaps = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10);
  // sanie: płozy zawinięte z przodu, nadwozie, oparcie, worek; Mikołaj: tułów, głowa, czapka z pomponem
  for (const zz of [-.35, .35]) { b(new THREE.BoxGeometry(1.9, .05, .05), 0, 0, zz); const zaw = b(new THREE.TorusGeometry(.22, .035, 6, 12, Math.PI * 1.2), .95, .2, zz, 0, 0, -1.2);
    for (const xx of [-.5, .4]) b(new THREE.BoxGeometry(.05, .3, .05), xx, .15, zz); }
  b(new THREE.BoxGeometry(1.5, .45, .8), -.05, .5, 0); b(new THREE.BoxGeometry(.25, .7, .8), -.75, .75, 0, 0, 0, .2); b(new THREE.BoxGeometry(.3, .3, .8), .65, .82, 0, 0, 0, -.5);
  b(new THREE.SphereGeometry(.42, 12, 10), -.45, 1.0, 0).scale.set(1, 1.2, .9);   // worek z prezentami
  b(kaps(.26, .35), .15, 1.0, 0); b(new THREE.SphereGeometry(.18, 12, 10), .2, 1.5, 0); b(new THREE.ConeGeometry(.17, .38, 10), .12, 1.75, 0, 0, 0, .9); b(new THREE.SphereGeometry(.07, 8, 6), -.07, 1.8, 0);
  b(kaps(.07, .45), .45, 1.05, .2, 0, 0, -1.1);   // ręka z lejcami
  // renifery: dwie pary przed saniami; uprząż: lejce od sań do każdej pary
  const nogi = [];
  for (let i = 0; i < 4; i++) { const r = new THREE.Group(), px = 2.0 + Math.floor(i / 2) * 1.6, pz = i % 2 ? .38 : -.38; r.position.set(px, .55, pz); g.add(r);
    b(kaps(.17, .55), 0, 0, 0, 0, 0, Math.PI / 2, r);   // tułów
    b(kaps(.07, .3), .42, .22, 0, 0, 0, -.7, r);   // szyja
    b(kaps(.08, .14), .62, .36, 0, 0, 0, Math.PI / 2 - .3, r);   // głowa z pyskiem
    for (const sz of [-.05, .05]) { const p = b(new THREE.CylinderGeometry(.015, .022, .3, 5), .55, .58, sz, sz * 6, 0, .35, r);   // poroże z odnogami
      b(new THREE.CylinderGeometry(.012, .016, .14, 5), .62, .66, sz * 1.6, 0, 0, -.6, r); b(new THREE.CylinderGeometry(.012, .016, .12, 5), .48, .7, sz * 1.6, 0, 0, .9, r); }
    b(new THREE.ConeGeometry(.05, .14, 6), -.47, .08, 0, 0, 0, 1.9, r);   // ogon
    for (const [nx, faza] of [[.25, 0], [.18, .5], [-.25, Math.PI], [-.32, Math.PI + .5]]) { const n = new THREE.Group(); n.position.set(nx, -.05, 0); r.add(n);
      b(kaps(.035, .38), 0, -.22, 0, 0, 0, 0, n); nogi.push([n, faza + i * .7, nx > 0 ? 1 : -1]); }
    b(new THREE.CylinderGeometry(.012, .012, Math.hypot(px - .9, .4), 4), (px + .9) / 2 - .1, .25 - .55 + .35, pz * .7, 0, 0, Math.PI / 2 - .12); }
  g.userData.anim = t => { for (const [n, f, s] of nogi) n.rotation.z = s * (.55 * Math.sin(t * 7 + f) + .25); g.children.forEach((c, i) => { if (c.isGroup) c.position.y = .55 + .06 * Math.sin(t * 7 + i); }); };
  return g;
}

// ---------- KULKI PROTEINOWE (boilies): rozsypane z otwartej torebki, ok. 20 mm ----------
export function kulki({ n = 26, kolory = ['#f0a030', '#e8c84a', '#d8642b'], torebka = '#2f5a3a' } = {}) {
  const g = new THREE.Group(), r = .011;
  // torebka leży na boku, otwór w stronę +x: worek z folii z nadrukiem
  const nad = tekstura(512, 256, (c, w, h) => { c.fillStyle = torebka; c.fillRect(0, 0, w, h); c.fillStyle = '#f2c230'; c.fillRect(w * .62, 0, w * .07, h);   // u: obwód, v: oś torebki
    c.save(); c.translate(w * .5, h * .5); c.rotate(Math.PI / 2); c.fillStyle = '#f4efe2'; c.textAlign = 'center'; c.font = '900 46px Inter, Arial'; c.fillText('BOILIES', 0, 0); c.font = '700 26px Inter, Arial'; c.fillText('20 mm', 0, 34); c.restore(); });
  const wor = new THREE.Mesh(new THREE.CylinderGeometry(.06, .075, .2, 16, 1, true), toon('#ffffff', { map: nad, side: THREE.DoubleSide })); wor.rotation.set(Math.PI / 2, 0, Math.PI / 2); wor.position.set(-.08, .077, 0);   /* nadruk do góry */ wor.scale.set(1, 1, .8); g.add(wor);
  const dno = new THREE.Mesh(new THREE.CircleGeometry(.075, 16), toon(torebka, { side: THREE.DoubleSide })); dno.rotation.y = Math.PI / 2; dno.position.set(-.18, .077, 0); dno.scale.set(.8, 1, 1); g.add(dno);
  let z = 1; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { const a = (rnd() - .5) * 1.6, d = .02 + rnd() * .14 * (1 - Math.abs(a) * .3), k = new THREE.Mesh(new THREE.SphereGeometry(r * (.9 + rnd() * .2), 12, 9), toon(kolory[i % kolory.length]));
    k.position.set(.02 + d * Math.cos(a), r, d * Math.sin(a) * .9); g.add(k); }
  return cienie(g);
}
// ---------- BON PODARUNKOWY do sklepu wędkarskiego: kartonik z nadrukiem i wstążką (leży płasko) ----------
export function bon({ a = .18, b = .1 } = {}) {
  const g = new THREE.Group();
  const t = tekstura(512, 284, (c, w, h) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8342b'; c.fillRect(0, 0, w, 60); c.fillRect(0, h - 26, w, 26);
    c.fillStyle = '#fff'; c.font = '900 40px Inter, Arial'; c.textAlign = 'center'; c.fillText('BON PODARUNKOWY', w / 2, 45);
    c.fillStyle = '#241726'; c.font = '700 30px Inter, Arial'; c.fillText('SKLEP WĘDKARSKI', w / 2, 120);
    c.strokeStyle = '#241726'; c.lineWidth = 6; c.beginPath(); c.moveTo(150, 190); c.quadraticCurveTo(230, 150, 330, 190); c.quadraticCurveTo(230, 230, 150, 190); c.stroke();   // rybka
    c.beginPath(); c.moveTo(330, 190); c.lineTo(365, 165); c.lineTo(365, 215); c.closePath(); c.stroke(); c.beginPath(); c.arc(180, 185, 5, 0, 7); c.fillStyle = '#241726'; c.fill(); });
  const k = new THREE.Mesh(new THREE.BoxGeometry(a, .003, b), [toon('#f4efe2'), toon('#f4efe2'), toon('#ffffff', { map: t }), toon('#f4efe2'), toon('#f4efe2'), toon('#f4efe2')]); k.position.y = .0015; g.add(k);
  const w = toon('#f2c230'); g.add(walec(V(a * .43, .004, -b / 2 - .002), V(a * .43, .004, b / 2 + .002), .004, .004, w, 5));
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.TorusGeometry(.012, .004, 5, 10), w); p.rotation.x = Math.PI / 2; p.position.set(a * .43 + s * .012, .006, b * .18); p.scale.set(1, .6, 1); g.add(p); }
  return cienie(g);
}

// ---------- KOKARDA (na większy prezent bez pudełka, np. fotel): dwie pętle, węzeł i końce wstążki ----------
export function kokarda({ r = .07, kolor = '#d8342b' } = {}) {
  const g = new THREE.Group(), m = toon(kolor);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.TorusGeometry(r, r * .3, 8, 20), m); p.position.set(s * r * .95, 0, 0); p.rotation.set(0, 0, s * .45); p.scale.set(1, .72, .55); g.add(p);
    const o = walec(V(0, 0, 0), V(s * r * .9, -r * 1.9, r * .2), r * .18, r * .14, m); o.scale.z = .45; g.add(o); }
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r * .36, 10, 8), m));
  return cienie(g);
}

export const PREZENTY = { kokarda, kulki, bon, sanie, prezent, choinka, okulary, pasBiodrowy, echosonda, namiot, plecak, fotel };
