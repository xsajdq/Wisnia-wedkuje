// Podgląd ikon SVG z atlas3d/ikony na jednej planszy: node atlas3d/podglad_ikon.mjs wyjscie.png ikona1 ikona2 ...
import fs from 'fs'; import path from 'path'; import { przegladarka, ROOT } from './przegladarka.mjs';
const [wyj, ...ik] = process.argv.slice(2);
const html = `<body style="margin:0;background:#fff8e6;display:flex;gap:40px;padding:40px;font:700 28px sans-serif">` + ik.map(n => `<div style="text-align:center"><div style="width:200px;height:200px;background:#ffd400;border:5px solid #241726;border-radius:22px;display:grid;place-items:center">${fs.readFileSync(path.join(ROOT, 'atlas3d/ikony', n + '.svg'), 'utf8')}</div>${n}</div>`).join('') + `<style>svg{width:150px;height:150px}</style>`;
const { przegladarka: b } = await przegladarka();
const p = await b.newPage({ viewport: { width: 40 + ik.length * 245, height: 320 } }); await p.setContent(html); await p.screenshot({ path: wyj }); await b.close(); process.exit(0);
