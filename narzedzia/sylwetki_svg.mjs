// Sylwetki ryb do tablic (SVG) z tych samych pomiarów co modele 3D: obrys ciała + płetwy zmierzone ze zdjęć.
// node narzedzia/sylwetki_svg.mjs karas,karp,szczupak → wypisuje ścieżki; głowa w prawo, długość ciała = 100 jednostek, środek osi y = 0
import fs from 'fs';
const s = fs.readFileSync(new URL('../atlas3d/postacie.js', import.meta.url), 'utf8');
const UZ = JSON.parse(s.match(/const OBRYS_UZ = (\[[^\]]*\])/)[1].replace(/(^|[\[,\s])\./g, '$10.'));
const wez = (t, k) => { const i = t.indexOf(k); if (i < 0) return null; let j = t.indexOf('[', i), g = 0, e = j; do { if (t[e] === '[') g++; if (t[e] === ']') g--; e++; } while (g); return JSON.parse(t.slice(j, e).replace(/, *'[^']*'/g, '').replace(/(^|[\[,\s-])\./g, '$10.')); };
for (const g of (process.argv[2] || 'karas,karp').split(',')) {
  let ob = null, pl = {}, gr = null; const re = new RegExp(`\\n\\s*${g}: \\{`, 'g'); let m;
  while ((m = re.exec(s))) { const nast = s.slice(m.index + 5).search(/\n  [a-z0-9]+: \{/); const t = s.slice(m.index, m.index + 5 + (nast < 0 ? 9000 : nast)); if (t.includes('obrysZ')) ob = wez(t, ' obrys: '); if (t.includes(' grzbietowa: [')) gr = wez(t, ' grzbietowa: '); const p = t.indexOf('pletwyZ'); if (p > 0) for (const k of ['G', 'O', 'B', 'T']) { const w = t.slice(p).match(new RegExp(`[{,] ${k}: \\[\\[`)); if (w) pl[k] = wez(t.slice(p + w.index), ` ${k}: `); } }
  if (!ob) { console.log(g, 'brak obrysu'); continue; }
  const X = u => (u * 100).toFixed(1), Y = y => (-y * 100).toFixed(1), P = A => 'M' + A.map(([u, y]) => X(u) + ' ' + Y(y)).join('L') + 'Z';
  const cialo = [...UZ.map((u, i) => [u, ob[0][i]]), ...UZ.map((u, i) => [u, -Math.abs(ob[1][i])]).reverse()];
  if (!pl.G && gr) { const top = u => { let i = 0; while (i < UZ.length - 2 && u > UZ[i + 1]) i++; const f = (u - UZ[i]) / (UZ[i + 1] - UZ[i]); return ob[0][i] + f * (ob[0][i + 1] - ob[0][i]); }; const [a, b, h] = gr; pl.G = [[a, top(a) - .02], [a - .03, top(a) + h * .5], [(a + b) / 2, top((a + b) / 2) + h * .75], [b - .06, top(b) + h], [b, top(b) - .02]]; }
  console.log(`  ${g}: { c: '${P(cialo)}', p: '${Object.values(pl).map(P).join('')}' },`);
}
