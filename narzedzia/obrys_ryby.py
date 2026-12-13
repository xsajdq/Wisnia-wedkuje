"""Mierzy obrys ciała ryby (bez płetw) i kształty płetw z wycinków prawdziwych zdjęć – dane do modeli 3D
(GATUNKI_KARP.obrys i .pletwyZ w atlas3d/postacie.js).

Użycie:
  python3 narzedzia/obrys_ryby.py assets/ryby/lin_deska.png [--glowa L|P] [--trzon .17] [--stopien 8] [--stopien-dol 5] [--podglad out.png]
  python3 narzedzia/obrys_ryby.py assets/ryby/lin_deska.png assets/ryby/lin_mata.png:P ... --podglad sr.png [--json wynik.json]
    – TRYB ŚREDNIEJ (decyzja użytkownika): kilka zdjęć ryb leżących PŁASKO i PROSTO. Wygięte (zgięcie > --max-zgiecie)
      są pomijane, wynik to średni obrys ciała i średnie płetwy (płetwy złożone – dużo mniejsze od najlepszej – też pomijane).
      plik:L / plik:P wymusza stronę głowy (domyślnie wykrywana: trzon ogona jest węższy od „szyi” za głową), plik:L:0.17 = ręczny trzon.
Układ wyniku: u – wzdłuż osi (0 = trzon ogona, 1 = czubek pyska), v – w górę od osi; oba jako ułamek długości ciała (SL).
Płetwy: G grzbietowa, O odbytowa, B brzuszna, T ogonowa – wielokąty (u, v): od przedniej nasady po brzegu do tylnej
(ogon: od górnej nasady do dolnej). Piersiowej nie da się wyciąć z sylwetki (leży na boku ryby).
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
import cv2

U = [0, .05, .1, .15, .2, .25, .3, .35, .4, .45, .5, .55, .6, .65, .7, .75, .8, .85, .9, .93, .96, .98, 1]
NP = 28   # punktów na brzegu płetwy


def resample(P, n):
    P = np.asarray(P, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    if d[-1] == 0: return np.repeat(P[:1], n, 0)
    t = np.linspace(0, d[-1], n); return np.c_[np.interp(t, d, P[:, 0]), np.interp(t, d, P[:, 1])]


def maska_obrocona(png, glowa, obrot):
    al = np.array(Image.open(png).convert('RGBA'))[:, :, 3] > 128
    ys, xs = np.nonzero(al)
    if obrot is None:
        c = np.cov(np.vstack([xs - xs.mean(), ys - ys.mean()])); w, v = np.linalg.eigh(c); d = v[:, 1]; kat = np.degrees(np.arctan2(d[1], d[0]))
        kat = (kat + 90) % 180 - 90
    else: kat = obrot
    m = Image.fromarray((al * 255).astype(np.uint8)).rotate(kat, expand=True, resample=Image.BILINEAR)
    m = m.crop(m.getbbox()); M = np.array(m) > 128
    # strona głowy (automatycznie): trzon ogona (najwęższe miejsce 12–42% od końca) jest wyraźnie węższy niż przód ryby
    W = M.shape[1]; h = M.sum(0).astype(float)
    hl = h[int(.12 * W):int(.42 * W)].min(); hr = h[int(.58 * W):int(.88 * W)].min()
    auto = 'P' if hl < hr else 'L'
    if glowa is None: glowa = auto
    elif glowa != auto: print(f'# UWAGA {png}: podano głowę {glowa}, a sylwetka wskazuje {auto} – sprawdź podgląd!', file=sys.stderr)
    if glowa == 'L': M = M[:, ::-1]
    return M, kat, glowa


def zmierz(o):
    M, kat, glowa = maska_obrocona(o.png, o.glowa, o.obrot); H, W = M.shape
    kol = [np.nonzero(M[:, x])[0] for x in range(W)]
    gora = np.array([k[0] if len(k) else np.nan for k in kol], float); dol = np.array([k[-1] if len(k) else np.nan for k in kol], float)
    wys = dol - gora; x_ok = np.nonzero(~np.isnan(wys))[0]; x0, x1 = x_ok[0], x_ok[-1]
    # nasada ogona: najwęższe miejsce pełnej sylwetki w tylnej części
    zakres = [x for x in range(int(x0 + .12 * (x1 - x0)), int(x0 + .42 * (x1 - x0))) if not np.isnan(wys[x])]
    xp = min(zakres, key=lambda x: wys[x]) if o.trzon is None else int(x0 + o.trzon * (x1 - x0))
    xn = x1; SL = xn - xp
    xs = np.arange(xp, xn + 1); t = (xs - xp) / SL
    # krawędź tułowia: gładka krzywa; płetwy (wystające na zewnątrz) odrzucane – najpierw sztywna krzywa (st. 3), potem docelowa
    def obwiednia(y, znak, st):
        # wygładzanie Whittakera (kara za 2. pochodną) z wagami odpornymi: punkty wystające na zewnątrz (płetwy) tracą wagę,
        # a luka po płetwie jest mostkowana gładką krzywą (bez oscylacji wielomianu); `st` steruje sztywnością
        n_ = len(y); D2 = np.diff(np.eye(n_), 2, axis=0); tm = t[1:-1]; sz = np.where(tm > .72, .06, 1.) * np.where(tm < .06, .3, 1.)   # głowa i trzon: krzywa giętsza
        DtD = D2.T @ (sz[:, None] * D2)
        lam = (n_ * .028 * (8 / st)) ** 4; w = np.ones(n_); kot = np.exp(-t / .012) * 50 + np.exp(-(1 - t) / .008) * 50 + 1; f = y
        for k_ in range(25):
            f = np.linalg.solve(np.diag(w * kot) + lam * DtD, w * kot * y); r = (y - f) * znak
            sd = np.sqrt(np.mean(r[w > .5] ** 2)) + 1e-6; w = np.where(r < -max(.8 * sd, .004 * SL), .002, 1.)
        return f
    fG = obwiednia(gora[xp:xn + 1], 1, o.stopien); fD = obwiednia(dol[xp:xn + 1], -1, o.stopien_dol or min(o.stopien, 6))
    yp = (fG[0] + fD[0]) / 2; yn = (fG[-1] + fD[-1]) / 2
    def y_os(x): return yp + (yn - yp) * (x - xp) / SL
    G, D = [], []
    for u in U:
        i = min(len(xs) - 1, int(round(u * SL))); x = xs[i]
        G.append(round(float((y_os(x) - fG[i]) / SL), 4)); D.append(round(float((y_os(x) - fD[i]) / SL), 4))
    # zgięcie: środek płetwy ogonowej względem przedłużenia osi + przechył osi
    xt = [x for x in range(x0, max(x0 + 1, xp - int(.03 * SL))) if not np.isnan(wys[x])]
    ogon_off = np.mean([((gora[x] + dol[x]) / 2 - y_os(x)) for x in xt]) / SL if xt else 0.
    zg = round(float(max(abs(ogon_off), abs(np.arctan2(yn - yp, SL)) * .5)), 3)

    # ---- płetwy: piksele sylwetki poza tułowiem ----
    def uv(px, py): return [(px - xp) / SL, (y_os(px) - py) / SL]
    cialo = np.zeros_like(M); marg = max(2, int(.006 * SL))
    for i, x in enumerate(xs): cialo[max(0, int(fG[i]) - marg):int(fD[i]) + marg + 1, x] = True
    poza = (M & ~cialo).astype(np.uint8)
    poza[:, :max(0, xp - 1)] = 0   # ogon osobno
    k = max(1, int(.004 * SL)); poza = cv2.morphologyEx(poza, cv2.MORPH_OPEN, np.ones((2 * k + 1, 2 * k + 1), np.uint8))
    n, lab, st, cen = cv2.connectedComponentsWithStats(poza)
    plet = {}
    kand = []
    for j in range(1, n):
        if st[j, 4] < (.012 * SL) ** 2 * 3: continue
        cx, cy = cen[j]; i = int(np.clip(cx - xp, 0, len(xs) - 1)); gorna = cy < (fG[i] + fD[i]) / 2
        kand.append((st[j, 4], j, (cx - xp) / SL, gorna))
    def kontur(maska, baza):   # brzeg płetwy bez odcinka nasady; baza(px,py) → odległość od ciała w px
        cs, _ = cv2.findContours(maska.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        C = max(cs, key=cv2.contourArea)[:, 0, :].astype(float)
        dd = np.array([baza(px, py) for px, py in C]); wolny = dd > max(1.5 * marg, dd.min() + 1.5 * marg)   # płetwa oderwana w wycinku: nasada = punkty najbliżej ciała
        if wolny.all() or not wolny.any(): return None
        s0 = np.nonzero(~wolny)[0][-1]; C = np.roll(C, -s0 - 1, 0); wolny = np.roll(wolny, -s0 - 1)   # zacznij tuż po nasadzie
        # najdłuższy ciągły odcinek wolnego brzegu (krótkie zetknięcia z ciałem po drodze nie przerywają płetwy)
        best, cur, b0, c0 = 0, 0, 0, 0
        for i_, f_ in enumerate(wolny):
            if f_:
                if cur == 0: c0 = i_
                cur += 1
                if cur > best: best, b0 = cur, c0
            else: cur = 0
        C = C[b0:b0 + best]
        if len(C) < 8: return None
        return C
    # górna: największa wypustka = grzbietowa; dolne (pole ≥ 15% największej) od ogona: odbytowa, potem brzuszna
    gor = [q for q in kand if q[3] and .15 <= q[2] <= .95]
    # dolne: piersiowa (u > .68) pomijana; odbytowa = najbardziej z tyłu (u < .42); brzuszna = największa z u .3–.68 przed odbytową
    dl = [q for q in kand if not q[3] and q[2] <= .68]; dl = sorted([q for q in dl if q[0] >= .12 * max([q[0] for q in dl] or [0])], key=lambda q: q[2])
    odb = dl[0] if dl and dl[0][2] < .42 else None
    brz = [q for q in dl if q is not odb and .3 <= q[2] and (odb is None or q[2] > odb[2] + .08)]
    wybor = {'G': max(gor) if gor else None, 'O': odb, 'B': max(brz) if brz else None}
    for nazwa, gorna in (('G', True), ('O', False), ('B', False)):
        if not wybor[nazwa]: continue
        kk = [wybor[nazwa]]
        _, j, cu, _ = max(kk)
        def baza(px, py, gorna=gorna):
            i = int(np.clip(px - xp, 0, len(xs) - 1)); return (fG[i] - py) if gorna else (py - fD[i])
        C = kontur(lab == j, baza)
        if os.environ.get('DEBUG'): print('#', nazwa, 'kand', [(round(q[2], 2), q[0]) for q in kk], 'kontur', None if C is None else len(C), file=sys.stderr)
        if C is None: continue
        P = np.array([uv(px, py) for px, py in C])
        if P[0, 0] < P[-1, 0]: P = P[::-1]   # od przedniej (bliżej głowy) do tylnej nasady
        ar = st[j, 4] / SL ** 2
        plet[nazwa] = (P, j, ar)
    # ogon: sylwetka za trzonem
    mo = M.copy(); mo[:, xp + 1:] = False
    if mo.any():
        n2, lab2, st2, _ = cv2.connectedComponentsWithStats(mo.astype(np.uint8)); j = 1 + int(np.argmax(st2[1:, 4]))
        C = kontur(lab2 == j, lambda px, py: xp - px)
        if C is not None:
            P = np.array([uv(px, py) for px, py in C])
            if P[0, 1] < P[-1, 1]: P = P[::-1]   # od górnej nasady do dolnej
            plet['T'] = (P, j, st2[j, 4] / SL ** 2)
    pletwy = {k_: {'pkt': [[round(float(a), 4), round(float(b), 4)] for a, b in resample(v[0], NP)], 'pole': round(float(v[2]), 5)} for k_, v in plet.items()}
    wynik = {'plik': o.png, 'glowa': glowa, 'obrot': round(kat, 1), 'U': U, 'gora': G, 'dol': D,
             'wysokosc_max': round(max(np.array(G) - np.array(D)), 3), 'zgiecie': zg, 'pletwy': pletwy}
    if o.podglad:
        p = Image.new('RGB', (W, H), (238, 232, 216)); p.paste((150, 150, 150), mask=Image.fromarray((M * 255).astype(np.uint8)))
        dr = ImageDraw.Draw(p); dr.line(list(zip(xs, fG)), fill=(30, 90, 200), width=3); dr.line(list(zip(xs, fD)), fill=(30, 90, 200), width=3)
        kp = {'G': (220, 40, 30), 'O': (30, 160, 40), 'B': (200, 120, 0), 'T': (150, 0, 180)}
        for k_, v in pletwy.items():
            pts = [(xp + a * SL, y_os(xp + a * SL) - b * SL) for a, b in v['pkt']]; dr.line(pts, fill=kp[k_], width=4)
        dr.line([xp, yp, xn, yn], fill=(0, 0, 0), width=2); dr.text((8, 8), f'zgiecie {zg}  glowa {glowa}', fill=(200, 0, 0)); p.save(o.podglad)
    return wynik


def pletwa_srednia(typ, lista, G, D):
    """Średni kształt płetwy: wielokąty (domknięte w głąb ciała) rysowane jako maski w układzie (u, v), uśrednione,
    próg 50% (kształt, na który zgadza się co najmniej połowa zdjęć), potem wolny brzeg jak przy pomiarze."""
    R = 600; u0, v0 = -.5, -.7; Wg, Hg = int(1.7 * R), int(1.4 * R)
    X = lambda u, v: (int(round((u - u0) * R)), int(round((.7 - v) * R)))
    acc = np.zeros((Hg, Wg), float)
    # wyrównanie: każda płetwa przesunięta tak, by początek nasady trafił w średni początek (położenie z wielu zdjęć, kształt bez rozmycia)
    A_sr = np.mean([np.asarray(P)[0] for P in lista], 0)
    for P in lista:
        P = np.asarray(P); P = P - P[0] + A_sr; A, B = P[0], P[-1]
        wn = np.array([.04, 0]) if typ == 'T' else np.array([0, -.04 if typ == 'G' else .04])
        pts = [X(*q) for q in P] + [X(*(B + wn)), X(*(A + wn))]
        m = np.zeros((Hg, Wg), np.uint8); cv2.fillPoly(m, [np.array(pts, np.int32)], 1); acc += m
    acc = cv2.GaussianBlur(acc, (0, 0), .006 * R); M = (acc >= .5 * len(lista)).astype(np.uint8)   # wygładzony brzeg
    n, lab, st, _ = cv2.connectedComponentsWithStats(M)
    if n < 2: return np.mean(lista, 0)
    j = 1 + int(np.argmax(st[1:, 4])); cs, _ = cv2.findContours((lab == j).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    C = max(cs, key=cv2.contourArea)[:, 0, :].astype(float); UV = np.c_[C[:, 0] / R + u0, .7 - C[:, 1] / R]
    gi = lambda u: np.interp(u, U, G); di = lambda u: np.interp(u, U, D)
    dd = np.array([(-u) if typ == 'T' else (v - gi(u)) if typ == 'G' else (di(u) - v) for u, v in UV])
    wolny = dd > .006
    if wolny.all() or not wolny.any(): return np.mean(lista, 0)
    s0 = np.nonzero(~wolny)[0][-1]; UV = np.roll(UV, -s0 - 1, 0); wolny = np.roll(wolny, -s0 - 1)
    best, cur, b0, c0 = 0, 0, 0, 0
    for i_, f_ in enumerate(wolny):
        if f_:
            if cur == 0: c0 = i_
            cur += 1
            if cur > best: best, b0 = cur, c0
        else: cur = 0
    P = UV[b0:b0 + best]
    if typ == 'T':
        if P[0, 1] < P[-1, 1]: P = P[::-1]
    elif P[0, 0] < P[-1, 0]: P = P[::-1]
    return resample(P, NP)


def main():
    a = argparse.ArgumentParser(); a.add_argument('png', nargs='+', help='plik.png[:L|P[:trzon]]')
    a.add_argument('--glowa', choices='LP'); a.add_argument('--obrot', type=float, default=None); a.add_argument('--trzon', type=float, default=None)
    a.add_argument('--stopien', type=int, default=8); a.add_argument('--stopien-dol', type=int, default=None); a.add_argument('--podglad'); a.add_argument('--json')
    a.add_argument('--max-zgiecie', type=float, default=.03, help='w średniej pomijaj ryby bardziej wygięte')
    o = a.parse_args()
    wyniki = []
    for spec in o.png:
        cz = spec.split(':'); oo = argparse.Namespace(**vars(o)); oo.png = cz[0]
        oo.glowa = cz[1] if len(cz) > 1 and cz[1] else o.glowa; oo.trzon = float(cz[2]) if len(cz) > 2 and cz[2] else o.trzon
        oo.podglad = ((o.podglad.replace('.png', '') + '_' + cz[0].split('/')[-1]) if len(o.png) > 1 else o.podglad) if o.podglad else None
        w = zmierz(oo); w['uzyte'] = w['zgiecie'] <= o.max_zgiecie; wyniki.append(w)
        print(f"# {w['plik']}: głowa {w['glowa']}, zgięcie {w['zgiecie']}, wys. {w['wysokosc_max']}, płetwy {','.join(w['pletwy'])} "
              f"{'OK' if w['uzyte'] else 'POMINIĘTE (wygięta)'}", file=sys.stderr)
    if len(wyniki) == 1:
        print(json.dumps(wyniki[0])); return
    uz = [w for w in wyniki if w['uzyte']]
    if not uz: sys.exit('brak prostych zdjęć')
    G = np.mean([w['gora'] for w in uz], 0); D = np.mean([w['dol'] for w in uz], 0)
    sd = np.mean(np.std([np.array(w['gora']) - np.array(w['dol']) for w in uz], 0)) if len(uz) > 1 else 0
    # płetwy: średnia z rozłożonych (pole ≥ 60% największej); złożone pomijane
    pl = {}
    for k_ in 'GOBT':
        lst = [w['pletwy'][k_] for w in uz if k_ in w['pletwy']]
        if not lst: continue
        n_all = len(lst)
        if k_ == 'T': mx = np.percentile([q['pole'] for q in lst], 75); lst = [q for q in lst if q['pole'] >= .6 * mx]   # ogon: bez złożonych
        else: lst = sorted(lst, key=lambda q: -q['pole'])[:max(2, (len(lst) + 1) // 2)]   # płetwy: bardziej rozłożona połowa (złożone pomijane)
        pl[k_] = {'pkt': [[round(float(x), 4) for x in p] for p in pletwa_srednia(k_, [q['pkt'] for q in lst], G, D)], 'n': n_all, 'n_sr': len(lst)}
    wynik = {'pliki': [w['plik'] for w in uz], 'pominiete': [w['plik'] for w in wyniki if not w['uzyte']], 'U': U,
             'gora': [round(float(v), 3) for v in G], 'dol': [round(float(v), 3) for v in D],
             'wysokosc_max': round(float(max(G - D)), 3), 'rozrzut': round(float(sd), 3), 'pletwy': pl}
    print(json.dumps(wynik))
    if o.json: json.dump(wynik, open(o.json, 'w'))
    if o.podglad:   # obrysy każdego zdjęcia (cienkie, kolor) i średni (gruby czarny), z płetwami
        S = 900; Hh = 560; p = Image.new('RGB', (S + 300, Hh), (238, 232, 216)); dr = ImageDraw.Draw(p); yc = Hh / 2; X0 = 260
        kol = [(120, 160, 220), (220, 140, 90), (120, 190, 120), (190, 120, 190), (200, 180, 80), (90, 180, 190)]
        P = lambda u, v: (X0 + u * S, yc - v * S)
        for k, w in enumerate(uz):
            for E_ in ('gora', 'dol'): dr.line([P(u, v) for u, v in zip(U, w[E_])], fill=kol[k % 6], width=2)
            for q in w['pletwy'].values(): dr.line([P(*x) for x in q['pkt']], fill=kol[k % 6], width=2)
        for E_ in (G, D): dr.line([P(u, v) for u, v in zip(U, E_)], fill=(20, 20, 20), width=4)
        for q in pl.values(): dr.line([P(*x) for x in q['pkt']], fill=(20, 20, 20), width=4)
        dr.text((8, 8), f'srednia z {len(uz)} zdjec, rozrzut {sd:.3f}; pletwy: ' + ' '.join(f'{k}:{v["n"]}' for k, v in pl.items()), fill=(0, 0, 0)); p.save(o.podglad)


if __name__ == '__main__': main()
