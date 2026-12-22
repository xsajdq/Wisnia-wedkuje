
// ---------- silnik zaburtowy: zaokrąglona pokrywa (czarna z pomarańczowym pasem i logo), szara kolumna z płytą antykawitacyjną,
// stopa (gondola) ze śrubą trójpłatową i płetwą, uchwyt-imadło na pawęży, rumpel z gumową manetką; obrys tuszem jak reszta świata ----------
function silnikZaburtowy() {
  const g = new THREE.Group(), czarny = toon('#2c343d'), pom = toon('#ef6a1f'), szary = toon('#8d969e'), jasny = toon('#c3cad1'), guma = toon('#151515');
  const zaokr = (w, h, d, r) => { const sh = new THREE.Shape(), x = -w / 2, y = -h / 2;
    sh.moveTo(x + r, y); sh.lineTo(x + w - r, y); sh.quadraticCurveTo(x + w, y, x + w, y + r); sh.lineTo(x + w, y + h - r); sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    sh.lineTo(x + r, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - r); sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: r * .5, bevelThickness: r * .5, bevelSegments: 3, curveSegments: 6 }); geo.translate(0, 0, -d / 2); return geo; };
  const pok = new THREE.Mesh(zaokr(.34, .26, .2, .07), czarny); pok.position.set(-.04, .42, 0); g.add(pok);                 // pokrywa (głowica)
  const pas = new THREE.Mesh(zaokr(.372, .05, .236, .024), pom); pas.position.set(-.04, .37, 0); g.add(pas);                 // pomarańczowy pas
  const dol = new THREE.Mesh(zaokr(.3, .1, .17, .04), szary); dol.position.set(-.03, .26, 0); g.add(dol);                    // dolna obudowa
  const kol = new THREE.Mesh(zaokr(.1, .42, .07, .03), jasny); kol.position.set(-.02, .0, 0); g.add(kol);                     // kolumna (noga)
  const plyta = new THREE.Mesh(new THREE.BoxGeometry(.24, .015, .14), szary); plyta.position.set(-.05, -.2, 0); g.add(plyta);  // płyta antykawitacyjna
  const gond = new THREE.Mesh(new THREE.CapsuleGeometry(.04, .2, 4, 12), jasny); gond.rotation.z = Math.PI / 2; gond.position.set(-.04, -.29, 0); g.add(gond);
  const pletwa = new THREE.Mesh(new THREE.BoxGeometry(.05, .1, .015), jasny); pletwa.position.set(-.02, -.35, 0); g.add(pletwa);
  const sruba = new THREE.Group(); sruba.position.set(-.2, -.29, 0); g.add(sruba);
  const piasta = new THREE.Mesh(new THREE.ConeGeometry(.028, .06, 10), czarny); piasta.rotation.z = Math.PI / 2; piasta.position.x = -.015; sruba.add(piasta);
  for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 6), czarny); l.scale.set(.18, 1, .55); l.position.y = .05; l.rotation.x = .35;
    const o = new THREE.Group(); o.rotation.x = i * 2.094; o.add(l); sruba.add(o); }
  const imadlo = new THREE.Mesh(zaokr(.06, .16, .12, .02), szary); imadlo.position.set(.07, .18, 0); g.add(imadlo);             // uchwyt na pawęży
  for (const z of [-.05, .05]) { const sr = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .1, 6), czarny); sr.rotation.z = Math.PI / 2; sr.position.set(.12, .14, z); g.add(sr); }
  const rum = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .38, 8), czarny); rum.rotation.z = Math.PI / 2 - .22; rum.position.set(.3, .33, 0); g.add(rum);   // rumpel
  const man = new THREE.Mesh(new THREE.CylinderGeometry(.024, .024, .12, 10), guma); man.rotation.z = Math.PI / 2 - .22; man.position.set(.46, .37, 0); g.add(man);
  otoczka(g, .008); g.userData.sruba = sruba; return g;
}
