"""Podmiana pojedynczych akapitów (scen) nagranego lektora bez nagrywania całości – oszczędza kredyty ElevenLabs.
Nowe nagranie zawiera tylko poprawione akapity, po kolei. Składa nowy lektor_oryginal.mp3 i slowa_oryginal.json (stare → *_v1),
głośność nowych akapitów wyrównana do starych. Potem uruchom narzedzia/lektor_<g>.py.
Użycie: python3 narzedzia/podmien_akapity.py <g> <nowe.mp3> <nowe_slowa.json> 6,10"""
import json, os, re, shutil, subprocess, sys, difflib, numpy as np
g, NOWE, SLOWA, KTORE = sys.argv[1], sys.argv[2], sys.argv[3], [int(k) for k in sys.argv[4].split(',')]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = os.path.join(ROOT, 'audio', g); SR = 48000
nz = lambda w: re.sub(r'[^a-ząćęłńóśźż0-9]', '', w.lower())
TX = [s['lektor'].split() for s in json.load(open(os.path.join(ROOT, 'data', 'nauka', g + '.json')))['sceny']]
def wczytaj(mp3, sl):
    x = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', mp3, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-']), np.int16).astype(np.float32)
    return x, [w for w in json.load(open(sl))['words'] if w.get('type', 'word') == 'word']
def akapity(x, W, sceny):   # [próbki, słowa] kolejnych akapitów; cięcie w najcichszym miejscu przerwy
    A = [nz(w) for n in sceny for w in TX[n - 1]]; B = [nz(w['text']) for w in W]; para = {}
    for tag, a0, a1, b0, b1 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
        if tag == 'equal' or a1 - a0 == b1 - b0: para.update({a: b0 + a - a0 for a in range(a0, a1)})
        if tag != 'equal': print('  inne w transkrypcji:', A[a0:a1], '→', B[b0:b1])
    st, o = [], 0
    for n in sceny: st.append(para[o]); o += len(TX[n - 1])
    st.append(len(W)); fr = int(.02 * SR); rms = np.convolve(x * x, np.ones(fr) / fr, 'same'); c = [0]
    for i in st[1:-1]: a, b = int((W[i - 1]['end'] - .05) * SR), int((W[i]['start'] + .02) * SR); c.append(a + int(np.argmin(rms[a:b])))
    c.append(len(x)); return [(x[c[k]:c[k + 1]], [dict(w, start=w['start'] - c[k] / SR, end=w['end'] - c[k] / SR) for w in W[st[k]:st[k + 1]]]) for k in range(len(sceny))]
ORY, ORS = os.path.join(D, 'lektor_oryginal.mp3'), os.path.join(D, 'slowa_oryginal.json'); V1, VS = ORY.replace('.mp3', '_v1.mp3'), ORS.replace('.json', '_v1.json')
if not os.path.exists(V1): shutil.copy(ORY, V1); shutil.copy(ORS, VS)
st = akapity(*wczytaj(V1, VS), list(range(1, len(TX) + 1))); no = akapity(*wczytaj(NOWE, SLOWA), KTORE)
glos = lambda x: np.sqrt(np.mean(x[np.abs(x) > 300] ** 2)); wzm = glos(np.concatenate([a for a, _ in st])) / glos(np.concatenate([a for a, _ in no])); print('wzmocnienie nowych: %.2f' % wzm)
for k, n in enumerate(KTORE): st[n - 1] = (no[k][0] * wzm, no[k][1])
cisza = np.zeros(int(.35 * SR), np.float32); X, S, t = [], [], 0.0
for a, w in st:
    X += [a, cisza]; S += [dict(q, start=round(q['start'] + t, 3), end=round(q['end'] + t, 3)) for q in w]; t += (len(a) + len(cisza)) / SR
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-i', '-', '-b:a', '192k', ORY], input=np.clip(np.concatenate(X), -32767, 32767).astype(np.int16).tobytes(), check=True)
json.dump({'words': S}, open(ORS, 'w'), ensure_ascii=False, indent=0); print('złożone: %.1f s, %d słów' % (t, len(S)))
