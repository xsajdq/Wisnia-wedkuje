// Podgląd 3D na żywo (bez renderu): odtwarza film w przeglądarce w czasie rzeczywistym, z lektorem.
// Strona filmu dostaje przed modułami: window.PODGLAD = { skala, dl: [długości scen], audio: 'lektor.mp3' | napisy: [[[słowo, czas]…] na scenę], tytul }.
// Budowanie: node atlas3d/podglad_artefakt.mjs <film> → katalog z plikami do publikacji jako artefakt.
const P = window.PODGLAD || {}, DL = P.dl || [], N = DL.length, START = [];
let suma = 0; for (const d of DL) { START.push(suma); suma += d; }
const CALOSC = suma;
const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

// panel sterowania poza skalowanym <body> (body ma stałe 1080×1920 – skalujemy je do ekranu)
const css = document.createElement('style');
css.textContent = `
html{background:#0b1720;overflow:hidden;height:100%}
#pd{position:fixed;left:0;right:0;bottom:0;z-index:99;display:flex;flex-direction:column;gap:8px;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:#0b1720ee;font:600 15px/1.3 Inter,system-ui,sans-serif;color:#fff}
#pd .r{display:flex;align-items:center;gap:10px}
#pd [hidden]{display:none!important}
#pd button{white-space:nowrap}
#pd button{min-height:44px;min-width:44px;border:0;border-radius:10px;background:#ffd400;color:#241726;font:800 16px Inter,system-ui,sans-serif;padding:0 16px;cursor:pointer}
#pd button.b{background:#23384a;color:#fff}
#pd input{flex:1;accent-color:#ffd400;height:32px}
#pd .t{font-variant-numeric:tabular-nums;min-width:96px;text-align:right}
#pd .sc{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.8}
#pdl{position:fixed;inset:0;z-index:98;display:grid;place-content:center;text-align:center;gap:8px;background:#0b1720;color:#fff;font:700 18px Inter,system-ui,sans-serif;padding:24px}
#pdl small{font-weight:500;opacity:.75}
#pd .os{position:relative;flex:1;display:flex;align-items:center}
#pd .os input{width:100%}
#znk{position:absolute;left:8px;right:8px;top:-4px;height:10px;pointer-events:none}
#znk i{position:absolute;top:0;width:4px;height:10px;margin-left:-2px;border-radius:2px;background:#ff6b5a}
#znk i.ok{background:#3ddc84}
#pd form{display:flex;gap:8px}
#pd form input{flex:1;min-height:44px;border:2px solid #3a5468;border-radius:10px;background:#11222e;color:#fff;padding:0 12px;font:500 16px Inter,system-ui,sans-serif}
#pd .msg{font-weight:500;font-size:13px;opacity:.8}
#pn{font:600 16px/1.35 Inter,system-ui,sans-serif;min-height:44px}
#pn small{display:block;font-size:12px;font-weight:500;opacity:.6}
#pn b{color:#ffd400}
#nav #pli{flex:1}
#nav button{padding:0 14px}
#nav #pw,#nav #nx{font-size:24px;line-height:1}
#pet[aria-pressed=true]{background:#ffd400!important;color:#241726!important}
#ls{color-scheme:dark;scrollbar-width:thin;max-height:38vh;overflow:auto;display:flex;flex-direction:column;gap:4px}
#ls button{display:grid;grid-template-columns:28px 1fr auto;gap:8px;align-items:center;text-align:left;background:#16293a;color:#fff;font-weight:600;font-size:15px;flex:none;padding:4px 12px}
#ls button span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#ls button small{font-weight:500;opacity:.75;font-variant-numeric:tabular-nums}
#ls button b{color:#ffd400}
#ls button.akt{outline:3px solid #ffd400;outline-offset:-3px}
#lu{max-height:34vh;overflow:auto;display:flex;flex-direction:column;gap:2px}
#lu div{display:grid;grid-template-columns:auto 1fr auto;gap:8px;align-items:center;padding:4px 0;border-top:1px solid #23384a;font-weight:500;overflow-wrap:anywhere}
#lu h3{margin:8px 0 2px;font-size:14px;font-weight:700;color:#cfe0ea}
#lu .stan{display:block;font-size:13px;font-weight:700;color:#3ddc84}
#lu .stan svg{width:15px;height:15px;vertical-align:-2px;margin-right:5px}
#lu small{display:block;color:#9fe0ff;text-decoration:none}
#pu2 .msg{flex:1;min-width:0}
#pl{flex:none;width:auto;white-space:nowrap;padding:0 12px;font-size:15px}
#lu button{min-height:36px;padding:0 10px;font-size:14px}`;
document.head.append(css);
const panel = document.createElement('div'); panel.id = 'pd';
panel.innerHTML = `<div id="pn" hidden></div><div class="r"><button id="pp">▶ Odtwórz</button><span class="sc" id="psc">${P.tytul || ''}</span><button class="b" id="phd" title="Pełna rozdzielczość jak w renderze">${(P.skala || 1) >= 1 ? "HD ✓" : "HD"}</button><button class="b" id="pfs" aria-label="Pełny ekran">⛶</button></div>
<div class="r" id="nav"><button class="b" id="pw" aria-label="Poprzednia scena">‹</button><button class="b" id="pli" aria-expanded="false" aria-controls="ls">Lista scen</button><button class="b" id="nx" aria-label="Następna scena">›</button><button class="b" id="pet" aria-pressed="false" title="Powtarzaj bieżącą scenę">Powtarzaj</button></div>
<div id="ls" hidden></div>
<div class="r"><div class="os"><div id="znk"></div><input id="pos" type="range" min="0" max="${CALOSC.toFixed(2)}" step="0.05" value="0" aria-label="Czas filmu"></div><span class="t" id="pt">0:00 / ${fmt(CALOSC)}</span></div>
<form id="pf" hidden><input id="pu" maxlength="500" autocomplete="off" placeholder="Uwaga: co poprawić w tym miejscu?" aria-label="Uwaga"><button>Dodaj</button></form>
<div class="r" id="pu2" hidden><span class="msg" id="pm">Uwaga zapisze się przy bieżącej sekundzie.</span><button class="b" id="pl" type="button">Uwagi (0)</button></div>
<div id="lu" hidden></div>`;
const zasl = document.createElement('div'); zasl.id = 'pdl';
zasl.innerHTML = `<div>Wczytuję świat 3D…</div><small>Podgląd na żywo, bez renderu. Pierwsza scena buduje się kilka sekund.</small>`;
document.documentElement.append(panel, zasl);
const $ = id => document.getElementById(id);
const audio = P.audio ? new Audio(P.audio) : null; if (audio) audio.preload = 'auto';

function dopasuj() {   // body 1080×1920 → mieści się nad panelem
  const h = innerHeight - panel.offsetHeight, k = Math.min(innerWidth / 1080, h / 1920);
  Object.assign(document.body.style, { transformOrigin: '0 0', transform: `translate(${(innerWidth - 1080 * k) / 2}px,0) scale(${k})`, position: 'absolute', left: 0, top: 0 });
}
addEventListener('resize', dopasuj);
if (P.napisy) $('pn').hidden = false;

let t = 0, gra = false, scena = 0, ost = 0, przewijam = false;
const ktora = x => { let i = 0; while (i < N - 1 && x >= START[i + 1] - 1e-6) i++; return i; };
function rysuj() {
  const i = ktora(t);
  if (i !== scena) { scena = i; znakSc(i); window.zbuduj(i + 1); $('psc').textContent = `Scena ${i + 1} / ${N}`; }
  window.klatka(Math.min(t - START[i], DL[i] - 1e-3));
  $('pt').textContent = fmt(t) + ' / ' + fmt(CALOSC); if (!przewijam) $('pos').value = t;
  if (P.napisy) napis(i, t - START[i]);
}
// przed nagraniem lektora: szacowane napisy (zdanie, w którym jest lektor, bieżące słowo na żółto)
// wybór scen: poprzednia / następna, lista scen, powtarzanie bieżącej sceny
let petlaSc = false;
const nazwaSc = i => (P.sceny && P.sceny[i]) || 'Scena ' + (i + 1);
$('ls').replaceChildren(...DL.map((d, i) => { const b = document.createElement('button'); b.type = 'button';
  for (const [tag, tx] of [['b', i + 1], ['span', nazwaSc(i)], ['small', fmt(START[i])]]) { const e = document.createElement(tag); e.textContent = tx; b.append(e); }
  b.onclick = () => { listaSc(false); doSceny(i); }; return b; }));
const znakSc = i => { [...$('ls').children].forEach((b, j) => { b.classList.toggle('akt', j === i); if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); $('pw').disabled = false; $('nx').disabled = i >= N - 1; $('nx').style.opacity = i >= N - 1 ? .4 : 1; };
const listaSc = on => { $('ls').hidden = !on; $('pli').setAttribute('aria-expanded', on); dopasuj(); if (on) $('ls').querySelector('.akt')?.scrollIntoView({ block: 'nearest' }); };
let nrSk = 0;
function doSceny(i) {   // najpierw napis, potem budowa sceny; jeśli film grał – gra dalej od początku wybranej sceny
  if (!gotowy || (buduje && !czekaSk)) return; i = Math.max(0, Math.min(N - 1, i)); const g = gra || czekaSk?.g, nr = ++nrSk; graj(false); buduje = true; czekaSk = { g }; cel = i;
  $('psc').textContent = `Scena ${i + 1} / ${N} – wczytuję…`; znakSc(i);
  setTimeout(() => { if (nr !== nrSk) return; skocz(START[i]); requestAnimationFrame(() => { if (nr !== nrSk) return; window.klatka(0); const czekaG = czekaSk?.g; buduje = false; czekaSk = null; $('psc').textContent = `Scena ${i + 1} / ${N}`; if (czekaG) graj(true); }); }, 30);
}
let gotowy = false, czekaSk = null, cel = 0;
$('pw').onclick = () => { if (czekaSk) doSceny(cel - 1); else doSceny(t - START[scena] > 1.5 ? scena : scena - 1); };   // jak w odtwarzaczach: najpierw początek bieżącej
$('nx').onclick = () => doSceny((czekaSk ? cel : scena) + 1);
$('pli').onclick = () => listaSc($('ls').hidden);
$('pet').onclick = () => { petlaSc = !petlaSc; $('pet').setAttribute('aria-pressed', petlaSc); };
addEventListener('keydown', e => { if (/^(INPUT|TEXTAREA|BUTTON)$/.test(e.target.tagName)) return; if (e.key === 'ArrowLeft') $('pw').click(); else if (e.key === 'ArrowRight') $('nx').click(); else if (e.key === ' ') { e.preventDefault(); $('pp').click(); } });
let napOst = '';
function napis(i, ts) {
  const w = P.napisy[i] || []; let k = -1; while (k < w.length - 1 && w[k + 1][1] <= ts) k++;
  let a = Math.max(0, k), b = a; while (a > 0 && !/[.?!…]$/.test(w[a - 1][0])) a--; while (b < w.length - 1 && !/[.?!…]$/.test(w[b][0])) b++;
  const klucz = i + ':' + a + ':' + k; if (klucz === napOst) return; napOst = klucz;
  const d = $('pn'); d.replaceChildren(document.createElement('small'));
  d.firstChild.textContent = 'Lektor – tekst, szacowany czas (przed nagraniem)';
  for (let j = a; j <= b && w.length; j++) { const e = document.createElement(j === k ? 'b' : 'span'); e.textContent = w[j][0] + ' '; d.append(e); }
}
// cięcie sceny: budowa świata i kompilacja shaderów trwają chwilę (na telefonie ok. 0,5–3 s) – lektor czeka,
// obraz rusza od pierwszej klatki nowej sceny i dopiero wtedy wznawiamy dźwięk (nic nie przeskakuje, obraz i lektor razem)
let buduje = false;
let nrKl = 0;
const ruszaj = () => { cancelAnimationFrame(nrKl); nrKl = requestAnimationFrame(petla); };   // zawsze najwyżej jedna pętla
function petla(n) {
  if (!gra || buduje) return;
  const dt = Math.max(0, Math.min(.1, (n - ost) / 1000));   // nigdy wstecz (po długiej budowie sceny znacznik klatki bywa starszy niż ost)
  // zegar = lektor (obraz dogania dźwięk); gdy dźwięk nie dał się przewinąć (odstaje o > 1 s), liczymy czas sami i raz próbujemy go dociągnąć
  if (audio && !audio.paused && audio.currentTime < (audio.duration || 1e9) - .05 && Math.abs(audio.currentTime - t) < 1) t = audio.currentTime;
  else { t += dt; if (audio && !audio.paused && Math.abs(audio.currentTime - t) >= 1 && n - (petla.prob || 0) > 2000) { petla.prob = n; audio.currentTime = t; } }
  ost = n;
  if (petlaSc && t >= START[scena] + DL[scena] - .02) { t = START[scena]; if (audio) audio.currentTime = t; }
  if (t >= CALOSC) { t = CALOSC - .01; graj(false); }
  const i = ktora(t);
  if (gra && i !== scena) {
    buduje = true; if (audio) audio.pause(); t = START[i]; $('psc').textContent = `Scena ${i + 1} / ${N} – wczytuję…`;
    setTimeout(() => {   // najpierw pokaż napis, potem ciężka praca
      rysuj();   // zbuduj(i + 1) + pierwsza klatka (kompilacja shaderów)
      requestAnimationFrame(() => { window.klatka(0); requestAnimationFrame(() => {   // druga klatka już bez kompilacji – dopiero teraz ruszamy
        buduje = false; $('psc').textContent = `Scena ${i + 1} / ${N}`;
        if (!gra) return; if (audio) { audio.currentTime = t; audio.play().catch(() => {}); } ost = performance.now(); ruszaj(); }); });
    }, 30);
    return;
  }
  rysuj(); ruszaj();
}
function graj(on) {
  gra = on; $('pp').textContent = on ? '❚❚ Pauza' : '▶ Odtwórz';
  if (on) { if (buduje) { if (czekaSk) czekaSk.g = true; return; } if (t >= CALOSC - .05) t = 0; if (audio) { audio.currentTime = t; audio.play().catch(() => {}); } ost = performance.now(); ruszaj(); }
  else { if (czekaSk) czekaSk.g = false; if (audio) audio.pause(); }
}
function skocz(x) { t = Math.max(0, Math.min(CALOSC - .01, x)); if (audio) audio.currentTime = t; rysuj(); }

$('pp').onclick = () => graj(!gra);
$('phd').onclick = () => { try { localStorage.setItem('podglad_hd', (P.skala || 1) >= 1 ? '0' : '1'); } catch (e) {} location.reload(); };   // HD = skala 1, identycznie jak render
$('pos').oninput = e => { przewijam = true; const g = gra; if (g) graj(false); skocz(+e.target.value); przewijam = false; };
$('pfs').onclick = () => { const d = document.documentElement; (document.fullscreenElement ? document.exitFullscreen() : d.requestFullscreen?.())?.catch?.(() => {}); };

(async () => {
  while (!window.gotowe) await new Promise(r => setTimeout(r, 50));
  await document.fonts?.ready;
  dopasuj();
  window.zbuduj(1); scena = 0; $('psc').textContent = `Scena 1 / ${N}`; window.klatka(0);
  zasl.remove(); gotowy = true; znakSc(0); dopasuj(); rysuj();
})();

// ---- uwagi przypięte do sekundy (baza artefaktu: kolekcja „uwagi”; Claude czyta je przed poprawkami) ----
let db = null, uwagi = [];
const el = (n, tx, k) => { const e = document.createElement(n); if (tx != null) e.textContent = tx; if (k) e.className = k; return e; };
function pokazUwagi() {
  uwagi.sort((a, b) => (a.t || 0) - (b.t || 0));
  const nowe = uwagi.filter(u => !u.zrobione), gotowe = uwagi.filter(u => u.zrobione);
  $('pl').textContent = `Uwagi (${nowe.length})` + (gotowe.length ? ` · ✓ ${gotowe.length}` : '');
  $('znk').replaceChildren(...uwagi.map(u => { const i = el('i', null, u.zrobione ? 'ok' : ''); i.style.left = (100 * (u.t || 0) / CALOSC) + '%'; return i; }));
  const wiersz = u => {
    const r = el('div', null, u.zrobione ? 'ok' : ''), g = el('button', fmt(u.t || 0), 'b'), x = el('button', 'Usuń', 'b'), m = el('span', String(u.tekst ?? ''));
    if (u.zrobione) { const z = el('b', null, 'stan'); z.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="#3ddc84"/><path d="M4 8.4l2.7 2.7L12 5.6" fill="none" stroke="#08121a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'; z.append('Poprawione'); m.prepend(z); }   // historia: wdrożona uwaga z ptaszkiem
    g.type = x.type = 'button';
    if (u.odp) m.append(el('small', 'Claude: ' + String(u.odp)));
    g.onclick = () => { graj(false); skocz(u.t || 0); };
    x.onclick = async () => { try { await db.doc('uwagi/' + u.id).delete(); } catch (e) { $('pm').textContent = 'Nie udało się usunąć uwagi.'; } };
    r.append(g, m, x); return r; };
  $('lu').replaceChildren(...(nowe.length ? [el('h3', `Do poprawy (${nowe.length})`), ...nowe.map(wiersz)] : []), ...(gotowe.length ? [el('h3', `Historia – poprawione (${gotowe.length})`), ...gotowe.map(wiersz)] : []), ...(uwagi.length ? [] : [el('p', 'Nie ma jeszcze uwag.')]));
}
$('pl').onclick = () => { $('lu').hidden = !$('lu').hidden; dopasuj(); };
$('pu').onfocus = () => { graj(false); $('pm').textContent = `Uwaga do ${fmt(t)} (scena ${scena + 1})`; };
$('pf').onsubmit = async e => {
  e.preventDefault(); const v = $('pu').value.trim(); if (!v || !db) return;
  const tt = Math.round(t * 10) / 10;
  try { await db.doc('uwagi/u' + Date.now()).set({ t: tt, scena: scena + 1, wScenie: Math.round((t - START[scena]) * 10) / 10, tekst: v, zrobione: false, odp: '', wersja: P.wersja || '' });
    $('pu').value = ''; $('pm').textContent = `Zapisane przy ${fmt(tt)}. Napisz Claude: „popraw według uwag”.`; }
  catch (x) { $('pm').textContent = 'Nie udało się zapisać. Spróbuj jeszcze raz.'; }
};
(async () => {
  try { db = await window.claude?.use?.('db'); } catch (e) {}
  if (!db) return;   // bez bazy: sam podgląd
  $('pf').hidden = false; $('pu2').hidden = false; dopasuj();
  db.collection('uwagi').onSnapshot(sn => { uwagi = sn.docs.map(d => ({ ...d.data(), id: d.id })); pokazUwagi(); dopasuj(); },
    () => { $('pm').textContent = 'Brak połączenia z uwagami.'; });
})();
