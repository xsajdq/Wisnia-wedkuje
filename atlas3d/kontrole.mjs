// Wspólne automatyczne kontrole filmu 3D – jedno przejście sceny w przeglądarce (pętla w stronie, bez wywołania na klatkę):
//  • ruch: skoki prędkości i nagłe zwroty ryb, postaci, przynęt i kamery (zasada: ruchy wszystkich postaci płynne),
//  • napisy: nachodzące na siebie, na sprzęt/przynęty, ucięte krawędzią (window.nakladki z silnik.js),
//  • strefa bezpieczna: karty, opisy i etykiety nie wychodzą poza y 230–1440 ani w prawe 230 px (tytuł h1 i pasek serii pomijamy).
// Używają: kontrola_ruchu.mjs (jedna scena) i kontrola_podgladu.mjs (cały film przed wysłaniem podglądu).

// w stronie: przejście sceny n z krokiem 1/fps; co `coIle` klatek kontrola napisów i strefy
export async function przejdzScene(pg, n, fps = 12, coIle = 6, napisy = true) {
  return pg.evaluate(([n, fps, coIle, napisy]) => {
    const dl = window.zbuduj(n), N = Math.round(dl * fps), slady = {}, nap = [], W = innerWidth, H = innerHeight;
    for (let i = 0; i < N; i++) {
      window.klatka(i / fps); let k = 0;
      window.__scene().traverse(o => { const u = o.userData; if (!(u.ryba || u.postac || u.przyneta)) return; const nz = (u.ryba ? 'ryba' : u.postac ? 'postać' : 'przynęta') + '#' + (k++);
        const p = o.getWorldPosition(o.position.clone()); (slady[nz] ||= []).push([p.x, p.y, p.z, u.wnetrze ? u.wnetrze.rotation.y : 0]); });
      const c = window.__cam().position; (slady.kamera ||= []).push([c.x, c.y, c.z, 0]);
      if (napisy && i % coIle === 0) {
        const t = +(i / fps).toFixed(1);
        for (const x of window.nakladki ? window.nakladki() : []) nap.push([t, x]);
        for (const e of document.querySelectorAll('.karta, .opis, .etk, .kafle2, .rownanie')) {
          if ((() => { let o = 1; for (let x = e; x && x !== document.body; x = x.parentElement) o *= Number(getComputedStyle(x).opacity); return o; })() < .3 || e.closest('.karta') !== e && e.closest('.karta')) continue;
          const r = e.getBoundingClientRect(); if (!r.width) continue; const ky = 1920 / H, kx = 1080 / W;
          if (r.top * ky < 230 - 2 || r.bottom * ky > 1440 + 2 || r.right * kx > 1080 - 230 + 2) nap.push([t, 'strefa: ' + e.textContent.trim().replace(/\s+/g, ' ').slice(0, 28) +
            ` (y ${Math.round(r.top * ky)}–${Math.round(r.bottom * ky)}, prawa krawędź ${Math.round(r.right * kx)})`]); }
      } }
    return { dl, slady, nap };
  }, [n, fps, coIle, napisy]);
}

// analiza ruchu (te same progi co wcześniej w kontrola_ruchu.mjs): zwraca listę zgłoszeń
export function analizaRuchu(slady, fps) {
  const out = [];
  for (const [n, s] of Object.entries(slady)) {
    const v = []; for (let i = 1; i < s.length; i++) v.push(Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1], s[i][2] - s[i - 1][2]) * fps);
    const med = [...v].sort((a, b) => a - b)[v.length >> 1] || 0;
    for (let i = 1; i < v.length; i++) { const dv = Math.abs(v[i] - v[i - 1]);
      if (dv > 1.5 && v[i] > 3 * Math.max(med, .2)) out.push(`${n}: skok prędkości w ${(i / fps).toFixed(2)} s (${v[i - 1].toFixed(2)} → ${v[i].toFixed(2)} m/s)`); }
    for (let i = 1; i < s.length; i++) { let d = s[i][3] - s[i - 1][3]; d = Math.atan2(Math.sin(d), Math.cos(d)); const w = Math.abs(d) * fps * 180 / Math.PI;
      if (w > 220) out.push(`${n}: nagły zwrot w ${(i / fps).toFixed(2)} s (${w.toFixed(0)}°/s)`); } }
  return out;
}

// napisy: każde zgłoszenie raz (pierwsza chwila wystąpienia)
export const unikalne = nap => { const w = new Map(); for (const [t, x] of nap) if (!w.has(x)) w.set(x, t); return [...w].map(([x, t]) => `t=${t}s: ${x}`); };
