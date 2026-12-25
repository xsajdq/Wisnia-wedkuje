"""Lektor filmu „Rybia Nauka #05 – Zapach”: akapity z audio/zapach/lektor_oryginal.mp3 cięte w najcichszym punkcie między akapitami,
przyspieszane ×1,1 i układane na starcie scen (głos 0,25 s po początku sceny, 0,45 s oddechu na końcu).
Wypisuje długości scen D i czasy słów w scenach (do napisów), zapisuje audio/zapach/lektor.wav i plan.json.
Użycie: python3 narzedzia/lektor_zapach.py"""
import difflib, json, os, re, subprocess, numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = os.path.join(ROOT, 'audio', 'zapach')
TEMPO, WEJSCIE, ODDECH, SR = 1.1, .15, .3, 48000   # krótkie wejście i oddech: lektor płynie przez cięcia scen
DP = [6.8, 12.6, 11.3, 16.4, 17.1, 15.4, 11.3, 13.9, 15.5, 13.7, 15.9, 11.4, 8.2, 9.6]   # długości scen projektu (podgląd z tekstem)
MIN = {}
W = [w for w in json.load(open(os.path.join(D, 'slowa_oryginal.json')))['words'] if w.get('type', 'word') == 'word']
TX = [s['lektor'].split() for s in json.load(open(os.path.join(ROOT, 'data', 'nauka', 'zapach.json')))['sceny']]
N = len(TX)
# słowa scenariusza ↔ transkrypcja (Scribe może zapisać liczby cyframi): dopasowanie po kolei
nz = lambda w: re.sub(r'[^a-ząćęłńóśźż0-9]', '', w.lower())
A = [nz(w) for t in TX for w in t]; B = [nz(w['text']) for w in W]; PARA = {}
for tag, a0, a1, b0, b1 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
    if tag == 'equal' or a1 - a0 == b1 - b0: PARA.update({a: b0 + a - a0 for a in range(a0, a1)})
    if tag != 'equal': print('INNE W TRANSKRYPCJI:', A[a0:a1], '→', B[b0:b1])
off = [sum(len(t) for t in TX[:n]) for n in range(N)]; idx = [PARA[o] for o in off]
raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', os.path.join(D, 'lektor_oryginal.mp3'), '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'])
x = np.frombuffer(raw, np.int16).astype(np.float32); fr = int(.02 * SR); rms = np.sqrt(np.convolve(x * x, np.ones(fr) / fr, 'same'))
def cisza(a, b):   # najcichszy punkt w [a, b]
    i0, i1 = int(a * SR), int(b * SR); return (i0 + int(np.argmin(rms[i0:i1]))) / SR
ciecia = [0.0]
for n in range(1, N):
    e, s = W[idx[n] - 1]['end'], W[idx[n]]['start']; ciecia.append(cisza(e - .12, s + .02))
ciecia.append(len(x) / SR)
seg = []
for n in range(N):
    a, b = ciecia[n], ciecia[n + 1]
    f = os.path.join(D, f'_a{n + 1:02d}.wav')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-i', os.path.join(D, 'lektor_oryginal.mp3'), '-af',
                    f'atempo={TEMPO},silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse',
                    '-ar', str(SR), '-ac', '1', f], check=True)
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
    # początek mowy w wyciętym kawałku (po usunięciu ciszy) – czasy słów w scenie: WEJSCIE + (start - pierwsze słowo) / TEMPO
    w0 = W[idx[n]]['start']; we0 = WEJSCIE + (.15 if n == 0 else 0); koniec = idx[n + 1] if n < N - 1 else len(W)
    slowa = [(w['text'], round(we0 + (w['start'] - w0) / TEMPO, 2)) for w in W[idx[n]:koniec]]
    dl = max(we0 + dur + ODDECH, MIN.get(n + 1, 0)); seg.append(dict(plik=f, dur=dur, dl=round(dl * 24) / 24, slowa=slowa))
ST = [0]
for s in seg: ST.append(ST[-1] + s['dl'])
# lektor na osi filmu
we, fl = [], []
for n, s in enumerate(seg):
    we += ['-i', s['plik']]; ms = int((ST[n] + WEJSCIE + (.15 if n == 0 else 0)) * 1000); fl.append(f'[{n}]adelay={ms}|{ms}[d{n}]')
fl.append(''.join(f'[d{n}]' for n in range(len(seg))) + f'amix=inputs={len(seg)}:normalize=0,apad=whole_dur={ST[-1]:.3f}[o]')
subprocess.run(['ffmpeg', '-y', '-v', 'error', *we, '-filter_complex', ';'.join(fl), '-map', '[o]', '-ar', str(SR), os.path.join(D, 'lektor.wav')], check=True)
for s in seg: os.remove(s['plik'])
# kotwice [czas rzeczywisty, czas projektu] każdego słowa: chwile zaprojektowane do szacowanego tekstu trafiają na te same słowa nagrania
def szac(n):   # ten sam wzór co w atlas3d/podglad_artefakt.mjs (--tekst)
    t, o = .15 + (.15 if n == 0 else 0), []
    for w in TX[n]:
        o.append(round(t, 2)); t += .04 + .115 * max(1, len(re.findall('[aeiouyąęó]', w, re.I))) + (.35 if re.search('[.?!…]$', w) else .1 if re.search('[,:;–]$', w) else 0)
    return o
# kotwice ręczne (tekst RN05 w. 2): (słowo, które wystąpienie, chwila projektu) – projekt scen zostaje, zmienia się tylko chwila nagrania
RECZNE = [
 'zawróciły 2.6|a 3.4|przynętę 5.8', 'kanadzie .9|badacze 2.2|wlewali 3.2|ryby 6.9|stawały 7.6|czasem 10.2', 'jedna 4.4|osiemdziesiąt 5.1|jedną 7.8|półtora 8.7',
 'seryna 1.6|sama 5.3|foki 8.5|czyli 10.2|no 11.9|płocie 13.9|okonie 15.2', 'pyska 2.0|jamkę 3.2|dwoma 5.2|przednim 6.1|tylnym 7.4|opływa 8.6|łapią 10.8|ryba#2 12.4|nie 13.1|służy 14.6',
 'jedzenie .9|karasia 1.4|okonia 2.3|alaninę 3.7|zapach 6.4|niektórym 9.0|jeden#2 11.6|cztery 13.9', 'smakuje 1.0|pyskiem 2.2|karp 4.0|wąsikach 5.0|mętnej 6.9|wiele 7.9|smak 8.5',
 'iść 3.6|dziesięć 6.4|linia 8.6|smak 11.0', 'każdy 1.1|młode 2.5|leszcze 2.84|ponad 3.5|zwykłych 5.6|karaś 7.9|kwaskiem 9.8|wypluwał 11.1|karp 12.1|kwasek 13.2',
 'leszcz 2.6|karaś 3.0|kleń 3.6|jadły 5.3|seryną 5.9|smak 8.7|sama 9.9|woda 11.5', 'jakiegoś 2.4|płocie 3.3|zapach 4.3|suma 4.8|zbijały 5.6|chowały 7.7|wzdręgi 9.1|okonie 11.9',
 'płoć .6|karp 1.1|szukałem 2.8|nie 3.2|łososi 6.5|każde 7.4|płukanie 8.0|słabiej 9.6', 'opłucz 2.8|wodzie 4.3|nie 5.5|może 6.4', 'zimą 2.7|sprawdzę 5.4|obserwuj 7.0']
KOTW = []
for n in range(N):
    st, A0 = {i: c for i, (_, c) in enumerate(seg[n]['slowa'])}, [nz(w) for w in TX[n]]; K = []
    for q in RECZNE[n].split('|'):
        w, p = q.rsplit(' ', 1); w, _, nr = w.partition('#'); i = [i for i, x in enumerate(A0) if x == w][int(nr or 1) - 1]; K.append([st[PARA[off[n] + i] - idx[n]], float(p)])
    assert K == sorted(K); KOTW.append(K)
for n in []:
    E, st = szac(n), {i: c for i, (_, c) in enumerate(seg[n]['slowa'])}
    KOTW.append([[st[PARA[off[n] + i] - idx[n]], e] for i, e in enumerate(E) if off[n] + i in PARA and i > 0])
json.dump({'D': [s['dl'] for s in seg], 'ciecia': ciecia, 'slowa': [s['slowa'] for s in seg], 'kotwice': KOTW}, open(os.path.join(D, 'plan.json'), 'w'), ensure_ascii=False, indent=1)
F = os.path.join(ROOT, 'atlas3d', 'zapach_film.js'); js = open(F, encoding='utf8').read()
js = re.sub(r'^const D = .*$', 'const D = ' + json.dumps([round(s['dl'], 4) for s in seg]) + ';   // długości z lektorem (narzedzia/lektor_zapach.py)', js, count=1, flags=re.M)
js = re.sub(r'^const KOTW = .*$', lambda m: 'const KOTW = ' + json.dumps(KOTW, separators=(',', ':')) + ';', js, count=1, flags=re.M); open(F, 'w', encoding='utf8').write(js)
print('D =', [round(s['dl'], 2) for s in seg], ' razem %.2f s' % ST[-1])
for n, s in enumerate(seg): print(n + 1, 'projekt', DP[n], 'nagranie', round(s['dl'], 2))
