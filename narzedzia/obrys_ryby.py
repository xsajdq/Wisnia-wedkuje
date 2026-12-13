"""Mierzy obrys ciała ryby (bez płetw) z wycinka prawdziwego zdjęcia – dane do modeli 3D (GATUNKI_KARP.obrys w atlas3d/postacie.js).

Użycie:
  python3 narzedzia/obrys_ryby.py assets/ryby/lin_mata2.png --glowa P [--obrot 0] [--trzon .17] [--stopien 8] [--stopien-dol 5] [--podglad out.png]
    --glowa L|P   – po której stronie zdjęcia jest głowa
Wynik: górna i dolna krawędź ciała w punktach U (0 = nasada płetwy ogonowej, 1 = czubek pyska) jako ułamek długości ciała (SL),
oś: prosta od środka trzonu ogona do czubka pyska. Płetwy (wypustki na zewnątrz) pomija iteracyjne dopasowanie gładkiej krzywej.
"""
import argparse, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

U = [0, .05, .1, .15, .2, .25, .3, .35, .4, .45, .5, .55, .6, .65, .7, .75, .8, .85, .9, .93, .96, .98, 1]

def main():
    a = argparse.ArgumentParser(); a.add_argument('png'); a.add_argument('--glowa', choices='LP', required=True)
    a.add_argument('--obrot', type=float, default=None); a.add_argument('--trzon', type=float, default=None); a.add_argument('--stopien', type=int, default=8); a.add_argument('--stopien-dol', type=int, default=None); a.add_argument('--podglad')
    o = a.parse_args()
    im = Image.open(o.png).convert('RGBA'); al = np.array(im)[:, :, 3] > 128
    ys, xs = np.nonzero(al)
    if o.obrot is None:   # oś główna maski
        c = np.cov(np.vstack([xs - xs.mean(), ys - ys.mean()])); w, v = np.linalg.eigh(c); d = v[:, 1]; kat = np.degrees(np.arctan2(d[1], d[0]))
        if kat > 90: kat -= 180
        if kat < -90: kat += 180
    else: kat = o.obrot
    m = Image.fromarray((al * 255).astype(np.uint8)).rotate(kat, expand=True, resample=Image.BILINEAR)
    if o.glowa == 'L': m = m.transpose(Image.FLIP_LEFT_RIGHT)
    bb = m.getbbox(); m = m.crop(bb); W, H = m.size
    M = np.array(m) > 128
    kol = [np.nonzero(M[:, x])[0] for x in range(W)]
    gora = np.array([k[0] if len(k) else np.nan for k in kol], float); dol = np.array([k[-1] if len(k) else np.nan for k in kol], float)
    wys = dol - gora; x_ok = np.nonzero(~np.isnan(wys))[0]; x0, x1 = x_ok[0], x_ok[-1]
    # nasada ogona: najwęższe miejsce PEŁNEJ sylwetki w tylnej części (płetwa ogonowa jest szeroka, trzon wąski)
    zakres = [x for x in range(int(x0 + .12 * (x1 - x0)), int(x0 + .42 * (x1 - x0))) if not np.isnan(wys[x])]
    xp = min(zakres, key=lambda x: wys[x]) if o.trzon is None else int(x0 + o.trzon * (x1 - x0))
    xn = x1; SL = xn - xp
    # krawędź tułowia: gładka krzywa, płetwy (wystające na zewnątrz) ignorowane – iteracyjne dopasowanie z wagami
    xs = np.arange(xp, xn + 1); t = (xs - xp) / SL
    def obwiednia(y, znak, st):   # znak +1: płetwy mają mniejsze y (góra), -1: większe (dół)
        w = np.ones_like(t); f = None; kot = np.exp(-t / .015) * 40 + 1   # trzon (t = 0) przytwierdzony do zmierzonej wysokości
        for _ in range(14):
            c = np.polyfit(t, y, st, w=w * kot); f = np.polyval(c, t); r = (y - f) * znak   # r < 0: punkt wystaje na zewnątrz (płetwa)
            s_ = np.std(r[w > .5]) + 1e-6; w = np.where(r < -1.0 * s_, .01, 1.)
        return f
    fG = obwiednia(gora[xp:xn + 1], 1, o.stopien); fD = obwiednia(dol[xp:xn + 1], -1, o.stopien_dol or o.stopien)
    yp = (fG[0] + fD[0]) / 2; yn = (fG[-1] + fD[-1]) / 2
    def y_os(x): return yp + (yn - yp) * (x - xp) / SL
    G, D = [], []
    for u in U:
        i = min(len(xs) - 1, int(round(u * SL))); x = xs[i]
        G.append(round(float((y_os(x) - fG[i]) / SL), 3)); D.append(round(float((y_os(x) - fD[i]) / SL), 3))
    body = None
    print(json.dumps({'plik': o.png, 'obrot': round(kat, 1), 'U': U, 'gora': G, 'dol': D, 'wysokosc_max': round(max(np.array(G) - np.array(D)), 3)}))
    if o.podglad:
        p = Image.new('RGB', (W, H), (238, 232, 216)); p.paste((150, 150, 150), mask=m); dr = ImageDraw.Draw(p); dr.line(list(zip(xs, fG)), fill=(30, 90, 200), width=3); dr.line(list(zip(xs, fD)), fill=(30, 90, 200), width=3)
        for u, g, d in zip(U, G, D):
            x = xp + u * SL; dr.ellipse([x - 4, y_os(x) - g * SL - 4, x + 4, y_os(x) - g * SL + 4], fill=(220, 40, 30)); dr.ellipse([x - 4, y_os(x) - d * SL - 4, x + 4, y_os(x) - d * SL + 4], fill=(220, 40, 30))
        dr.line([xp, yp, xn, yn], fill=(0, 0, 0), width=2); p.save(o.podglad)

if __name__ == '__main__': main()
