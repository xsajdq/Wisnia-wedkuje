"""Lektor v5 (opowieść) filmu „Szczupak – jak i gdzie łowić?”: akapity z audio/szczupak_jak/v5_czesc1/2.mp3 według transkrypcji
(transkrypcje_v5.json), przyspieszane ×1,1. Długości scen DOPASOWANE DO GŁOSU: scena n trwa tyle, ile jej akapit + krótkie wejście
i oddech (ciągła narracja), ale nie krócej, niż wymaga akcja (zdarzenia_scen.json, MIN). Zapisuje DL w szczupak_jak.html,
audio/szczupak_jak/lektor_v5.wav i plan_lektora_v5.json. Akapit nigdy nie wchodzi w pierwszą sylabę następnego.
Użycie: python narzedzia/lektor_szczupak_v5.py
"""
import json, os, re, subprocess, tempfile, difflib

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
A = lambda *p: os.path.join(ROOT, *p)
D = A('audio', 'szczupak_jak')
TEMPO, WEJSCIE, ODDECH = 1.1, .25, .35   # głos startuje 0,25 s po początku sceny; po akapicie 0,35 s oddechu do końca sceny
MIN = {25: 10.5, 37: 8.6, 39: 8.6, 40: 8.6}   # choreografia (podbierak, szczypce, karta przepisów)
nz = lambda s: re.sub(r'[^a-ząćęłńóśźż0-9]', '', s.lower())

TEKST = [l.strip() for l in open(os.path.join(D, 'lektor_v5.txt'), encoding='utf8') if l.strip()]
CZ = [TEKST[:22], TEKST[22:]]
TR = json.load(open(os.path.join(D, 'transkrypcje_v5.json'), encoding='utf8'))
seg = []
for pi, (tr, pars) in enumerate(zip(TR, CZ)):
    W = [w for w in tr['words'] if w.get('type', 'word') == 'word' and nz(w['text'])]
    tw = [nz(w['text']) for w in W]; src, own = [], []
    for k, p in enumerate(pars):
        for x in p.split():
            if nz(x): src.append(nz(x)); own.append(k)
    sm = difflib.SequenceMatcher(None, src, tw, autojunk=False)
    zle = [(op, ' '.join(src[a1:a2]), ' '.join(tw[b1:b2])) for op, a1, a2, b1, b2 in sm.get_opcodes() if op != 'equal']
    if zle: print('UWAGA – lektor czyta inaczej niż tekst (część %d):' % (pi + 1), zle)
    m = {}
    for a, b, n in sm.get_matching_blocks():
        for j in range(n): m[a + j] = b + j
    for k in range(len(pars)):
        idx = [i for i, o in enumerate(own) if o == k and i in m]
        seg.append((pi, W[m[idx[0]]]['start'], W[m[idx[-1]]]['end']))

CIECIA = json.load(open(os.path.join(D, 'ciecia_v5.json')))['ciecia']   # punkt najcichszy między akapitami n i n+1 (klucz: n)
Z = {int(k): v for k, v in json.load(open(os.path.join(D, 'zdarzenia_scen.json'))).items()}; Z[1]['karty'] = 6.0
ZOSTAW_DL = '--zostaw-dl' in os.sys.argv   # nie zmieniaj długości scen (obraz bez ponownego renderu) – tylko sprawdź, czy głos się mieści
tmp = tempfile.mkdtemp(dir=os.environ.get('TEMP'))
def dlugosc(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).decode())
pliki, DL = [], []
for n, (pi, s, e) in enumerate(seg, 1):
    prv = seg[n - 2] if n > 1 and seg[n - 2][0] == pi else None; nxt = seg[n] if n < len(seg) and seg[n][0] == pi else None
    # granice akapitów w CISZY między słowami (czasy słów ze Scribe są ok. 0,1 s za późne, a lektor często łączy akapity bez pauzy)
    a = max(CIECIA[str(n - 1)], s - .2) if prv else max(0, s - .08); b = min(CIECIA[str(n)], e + .15) if nxt else e + .15   # w szerokiej pauzie bez zbędnej ciszy
    f = os.path.join(tmp, f'a{n:02d}.wav')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-i', os.path.join(D, f'v5_czesc{pi + 1}.mp3'),
                    '-af', f'atempo={TEMPO},afade=t=in:d=0.02,areverse,afade=t=in:d=0.05,areverse', '-ar', '48000', '-ac', '1', f], check=True)
    dur = dlugosc(f); z = Z[n]
    dl = max(WEJSCIE + dur + ODDECH, z['karty'] + 1.8, z['inne'] + 1.0, z['dzw'] + 1.0, z['atak'] + 1.0, MIN.get(n, 0))
    DL.append(round(dl * 12) / 12); pliki.append((f, dur))
if ZOSTAW_DL:
    DL = [float(x) for x in re.search(r'const DL = \[([^\]]*)\]', open(A('atlas3d', 'szczupak_jak.html'), encoding='utf8').read()).group(1).split(',')]
    za = [n for n, (f, dur) in enumerate(pliki, 1) if WEJSCIE + dur > DL[n - 1] - .1]
    if za: raise SystemExit('głos nie mieści się w scenach: %s' % za)
ST = [0]
for d in DL: ST.append(ST[-1] + d)
# DL do pliku filmu
H = A('atlas3d', 'szczupak_jak.html'); h = open(H, encoding='utf8').read(); mm = re.search(r'const DL = \[([^\]]*)\];[^\n]*', h)
h = h[:mm.start()] + 'const DL = [' + ', '.join(('%.4f' % d).rstrip('0').rstrip('.') for d in DL) + '];   // 25.11: długości scen dopasowane do lektora v5 (narzedzia/lektor_szczupak_v5.py)' + h[mm.end():]
if not ZOSTAW_DL: open(H, 'w', encoding='utf8').write(h)
lista = os.path.join(tmp, 'lista.txt'); pos = 0; plan = []
with open(lista, 'w') as L:
    for n, (f, dur) in enumerate(pliki, 1):
        at = ST[n - 1] + WEJSCIE
        c = os.path.join(tmp, f'c{n:02d}.wav'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', f'{at - pos:.3f}', c], check=True)
        L.write(f"file '{c}'\nfile '{f}'\n"); pos = at + dur
        plan.append({'scena': n, 'start': round(at, 3), 'dl': round(dur, 3), 'koniec_sceny': round(ST[n], 3), 'zapas': round(ST[n] - pos, 3)})
    c = os.path.join(tmp, 'cz.wav'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', f'{ST[-1] - pos + .01:.3f}', c], check=True)
    L.write(f"file '{c}'\n")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-ac', '2', '-ar', '48000', '-t', f'{ST[-1]:.3f}', os.path.join(D, 'lektor_v5.wav')], check=True)
json.dump(plan, open(os.path.join(D, 'plan_lektora_v5.json'), 'w', encoding='utf8'), indent=1)
print('film', round(ST[-1], 1), 's; zapas min/max', min(p['zapas'] for p in plan), max(p['zapas'] for p in plan))
