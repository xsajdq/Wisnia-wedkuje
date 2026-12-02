"""Składa lektora filmu „Szczupak – jak i gdzie łowić?” (szczupak_jak.html) z wygenerowanych części ElevenLabs.
Każdy akapit (= jedna scena) wycinany z części według transkrypcji (Scribe), przyspieszany ×1,1 i stawiany 0,45 s po początku swojej sceny
(nigdy wcześniej niż 0,3 s po końcu poprzedniego). Akapity można podmienić osobnymi plikami (ZAMIANY: numer sceny → plik mp3).
Wynik: audio/szczupak_jak/lektor.wav (długość całego filmu) i plan_lektora.json. Użycie: python narzedzia/sklej_lektor_szczupak.py
"""
import json, os, re, subprocess, tempfile

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
A = lambda *p: os.path.join(ROOT, *p)
D = A('audio', 'szczupak_jak')
TEMPO, LEAD = 1.1, .45
ZAMIANY = {2: 'scena02.mp3'}   # scena 2 wygenerowana osobno („W tym filmie pokażę ci…”)

H = open(A('atlas3d', 'szczupak_jak.html'), encoding='utf8').read()
DL = [float(x) for x in re.search(r'const DL = \[([^\]]*)\]', H).group(1).split(',')]
ST = [0]
for d in DL: ST.append(ST[-1] + d)
seg = json.load(open(os.path.join(D, 'akapity.json')))   # [część, start, koniec] w sekundach części, po jednym na scenę
assert len(seg) == len(DL), (len(seg), len(DL))

def dlugosc(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).decode())

tmp = tempfile.mkdtemp(dir=os.environ.get('TEMP'))
pliki, plan, t = [], [], 0
for n, (pi, s, e) in enumerate(seg, 1):
    f = os.path.join(tmp, f'a{n:02d}.wav')
    if n in ZAMIANY:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(D, ZAMIANY[n]), '-af',
                        f'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,atempo={TEMPO}', '-ar', '48000', '-ac', '1', f], check=True)
    else:
        prv = seg[n - 2] if n > 1 and seg[n - 2][0] == pi else None; nxt = seg[n] if n < len(seg) and seg[n][0] == pi else None
        a = max(0, s - .08, prv[2] + .03 if prv else 0); b = e + .15
        if nxt: b = min(b, nxt[1] - .10)   # nigdy nie wchodzi w pierwszą sylabę następnego akapitu
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-i', os.path.join(D, f'czesc{pi + 1}.mp3'),
                        '-af', f'atempo={TEMPO},afade=t=in:d=0.02,areverse,afade=t=in:d=0.05,areverse', '-ar', '48000', '-ac', '1', f], check=True)
    dur = dlugosc(f)
    at = max(ST[n - 1] + (LEAD if n > 1 else .3), t + .3); t = at + dur
    plan.append({'scena': n, 'start': round(at, 3), 'dl': round(dur, 3), 'koniec_sceny': round(ST[n], 3), 'zapas': round(ST[n] - t, 3)})
    pliki.append((f, at))
# cisza na długość filmu + każdy akapit w swoim miejscu (po kolei, krótkie łańcuchy – bez jednego ogromnego filtra)
lista = os.path.join(tmp, 'lista.txt'); pos = 0
with open(lista, 'w') as L:
    for k, (f, at) in enumerate(pliki):
        if at > pos + 1e-3:
            c = os.path.join(tmp, f'c{k:02d}.wav')
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', f'{at - pos:.3f}', c], check=True)
            L.write(f"file '{c}'\n"); pos = at
        L.write(f"file '{f}'\n"); pos += dlugosc(f)
    if ST[-1] > pos:
        c = os.path.join(tmp, 'cz.wav'); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', f'{ST[-1] - pos:.3f}', c], check=True)
        L.write(f"file '{c}'\n")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-ac', '2', '-ar', '48000', os.path.join(D, 'lektor.wav')], check=True)
json.dump(plan, open(os.path.join(D, 'plan_lektora.json'), 'w', encoding='utf8'), indent=1)
zle = [p for p in plan if p['zapas'] < .1]
print('lektor.wav', round(dlugosc(os.path.join(D, 'lektor.wav')), 2), 's; sceny bez zapasu:', zle)
