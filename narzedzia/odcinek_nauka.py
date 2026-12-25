"""Wspólny zapis danych odcinka Rybiej Nauki i szacowane czasy słów (3,35 słowa/s, +0,35 s po zdaniu).
Użycie: python3 narzedzia/odcinek_nauka.py data/nauka/<g>.json   → czasy scen i słów (do data-od, T(n, t))."""
import json, re, sys

def czasy(sciezka, margines=.55):
    d = json.load(open(sciezka)); D = []
    for i, s in enumerate(d['sceny'], 1):
        x, o = 0, []
        for zd in re.findall(r'[^.?!]+[.?!]', s['lektor']):
            for w in zd.split(): o.append(f"{w}@{x+.15:.1f}"); x += 1 / 3.35
            x += .35
        t = .15 + (0 if i > 1 else .15) + sum(.04 + .115 * max(1, len(re.findall('[aeiouyąęó]', w.lower()))) + (.35 if w[-1] in '.?!' else .1 if w[-1] in ',:;' else 0) for w in s['lektor'].split())   # drugi szacunek (sylaby, jak w podglądzie)
        D.append(round(max(x + margines, t + .55), 1)); print(i, s['typ'], D[-1], ' '.join(o))
    print('const D =', D, ' razem', round(sum(D), 1))

if __name__ == '__main__': czasy(sys.argv[1])
