"""Lektor filmu „Rybia Nauka #03 – Kolory”: akapity z audio/kolory/lektor_oryginal.mp3 cięte w najcichszym punkcie między akapitami,
przyspieszane ×1,1 i układane na starcie scen (głos 0,25 s po początku sceny, 0,45 s oddechu na końcu).
Wypisuje długości scen D i czasy słów w scenach (do napisów), zapisuje audio/kolory/lektor.wav i plan.json.
Użycie: python3 narzedzia/lektor_kolory.py"""
import json, os, subprocess, numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = os.path.join(ROOT, 'audio', 'kolory')
TEMPO, WEJSCIE, ODDECH, SR = 1.1, .15, .3, 48000   # krótkie wejście i oddech: lektor płynie przez cięcia scen
MIN = {10: 9.6, 11: 6.5}   # scena 10: atak i hol; scena 11: plansza końcowa
W = [w for w in json.load(open(os.path.join(D, 'slowa_oryginal.json')))['words'] if w.get('type', 'word') == 'word']
POCZ = [('Płoć', 'widzi'), ('Bo', 'ryby'), ('Zajrzyjmy', 'rybie'), ('I', 'to'), ('A', 'drapieżniki'), ('Tylko', 'że'), ('No', 'dobrze'), ('Czyli', 'kolor'), ('Zresztą', 'wędkarze'), ('Co', 'z'), ('Wiesz', 'już')]
idx, k = [], 0
for i, w in enumerate(W):
    if k < len(POCZ) and w['text'].strip(',.?:') == POCZ[k][0] and W[i + 1]['text'].strip(',.?:') == POCZ[k][1] and (k == 0 or W[i - 1]['text'][-1] in '.!?…'): idx.append(i); k += 1
N = len(POCZ); assert len(idx) == N, idx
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
json.dump({'D': [s['dl'] for s in seg], 'ciecia': ciecia, 'slowa': [s['slowa'] for s in seg]}, open(os.path.join(D, 'plan.json'), 'w'), ensure_ascii=False, indent=1)
print('D =', [s['dl'] for s in seg], ' razem %.2f s' % ST[-1])
for n, s in enumerate(seg, 1): print(n, ' '.join(f'{t}@{c}' for t, c in s['slowa']))
