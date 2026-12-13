"""Obrys ryby z jednego wzoru (ilustracja/zdjęcie) – OSOBNO tułów z głową, płetwy i granica głowy (decyzja użytkownika).

Użycie: python3 narzedzia/obrys_czesci.py <wyciecie.png> <punkty.json> <podglad.png> [wynik.json]
punkty.json (piksele obrazka, głowa po LEWEJ):
  G, A, T, O, B: [[x, y] przednia nasada (ogon: górna), [x, y] tylna nasada (ogon: dolna)] – płetwa = odcinek konturu między nimi
  P: wielokąt piersiowej (leży na tułowiu – obrys ręczny), glowa: linia tylnego brzegu pokrywy skrzelowej,
  broda: punkty dolnej szczęki przy zamkniętej paszczy (gdy wzór ma otwartą), nasada_ogona_x, os_y.
Wynik: obrys [gora, dol] w punktach OBRYS_UZ (u = 0 trzon, 1 pysk; v = ułamek SL) i płetwy G/O/B/T/P/A w [u, v].
Pod nasadami płetw tułów prowadzony prosto między punktami nasady; zwężenie trzonu za odbytową sprawdź pomiarem kolumn maski.
"""
import sys, json, cv2, numpy as np
from PIL import Image, ImageDraw
UZ = [0, .05, .1, .15, .2, .25, .3, .35, .4, .45, .5, .55, .6, .65, .7, .75, .8, .85, .9, .93, .96, .98, 1]

def main():
    wy, pk, pod = sys.argv[1:4]; L = json.load(open(pk)); rgba = Image.open(wy).convert('RGBA'); a = np.array(rgba)[..., 3] > 128
    cs, _ = cv2.findContours(a.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); C = max(cs, key=len)[:, 0, :].astype(float); n = len(C)
    idx = lambda p: int(np.argmin(np.hypot(*(C - np.array(p)).T)))
    def seg(p, q):
        i, j = idx(p), idx(q); f = [C[(i + k) % n] for k in range(((j - i) % n) + 1)]; b = [C[(i - k) % n] for k in range(((i - j) % n) + 1)]
        return np.array(f if len(f) <= len(b) else b)
    cz = {k: seg(*L[k]) for k in 'GATOB' if k in L}
    usun = np.zeros(n, bool)
    for P in cz.values(): usun[[idx(p) for p in P[1:-1]]] = True
    T = C[~usun]; BR = np.array(L.get('broda', []), float); X0, X1, YC = float(T[:, 0].min()), float(L['nasada_ogona_x']), float(L['os_y']); SL = X1 - X0
    xs = np.arange(int(X0) + 1, int(X1) + 1)
    def prof(gorny):
        out = []
        for x in xs:
            col = T[np.abs(T[:, 0] - x) < 1.0]
            if not gorny and len(BR) and x <= BR[-1, 0]: out.append(np.interp(x, BR[:, 0], BR[:, 1])); continue
            col = col[col[:, 1] < YC + 8] if gorny else col[col[:, 1] > YC - 8]
            out.append((col[:, 1].min() if gorny else col[:, 1].max()) if len(col) else np.nan)
        o = np.array(out, float); ok = ~np.isnan(o); return np.interp(xs, xs[ok], o[ok])
    GY, DY = prof(True), prof(False)
    for k, Y in (('G', GY), ('A', GY), ('O', DY), ('B', DY)):
        if k not in L: continue
        (xa, ya), (xb, yb) = L[k]; m = (xs >= min(xa, xb)) & (xs <= max(xa, xb)); Y[m] = np.interp(xs[m], [min(xa, xb), max(xa, xb)], [ya, yb] if xa < xb else [yb, ya])
    U = (X1 - xs) / SL; o = np.argsort(U)
    gora = [round(float((YC - np.interp(u, U[o], GY[o])) / SL), 3) for u in UZ]; dol = [round(float((YC - np.interp(u, U[o], DY[o])) / SL), 3) for u in UZ]
    uv = lambda P: [[round(float((X1 - x) / SL), 4), round(float((YC - y) / SL), 4)] for x, y in P]
    wyn = {'gora': gora, 'dol': dol, 'SL_px': SL, **{k: uv(v) for k, v in cz.items()}}
    if 'P' in L: wyn['P'] = uv(L['P'])
    if 'glowa' in L: wyn['glowa'] = uv(L['glowa'])
    im = rgba.convert('RGB').resize((rgba.width * 2, rgba.height * 2)); d = ImageDraw.Draw(im)
    kol = {'G': (255, 0, 0), 'A': (255, 0, 255), 'T': (0, 0, 255), 'O': (0, 160, 0), 'B': (255, 140, 0)}
    for k, P in cz.items(): d.line([tuple(p * 2) for p in P], fill=kol[k], width=4)
    d.line(list(zip(xs * 2, GY * 2)), fill=(0, 0, 0), width=3); d.line(list(zip(xs * 2, DY * 2)), fill=(0, 0, 0), width=3)
    if 'P' in L: d.line([(x * 2, y * 2) for x, y in L['P'] + L['P'][:1]], fill=(0, 200, 200), width=4)
    if 'glowa' in L: d.line([(x * 2, y * 2) for x, y in L['glowa']], fill=(255, 255, 0), width=4)
    im.save(pod); print(json.dumps({'gora': gora, 'dol': dol, 'glowa_u': [q[0] for q in wyn.get('glowa', [])]}))
    if len(sys.argv) > 4: json.dump(wyn, open(sys.argv[4], 'w'))

if __name__ == '__main__': main()
