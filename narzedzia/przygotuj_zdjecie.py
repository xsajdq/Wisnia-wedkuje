"""Przygotowuje zdjęcie ryby do rolki.

Wycina rybę modelem SAM (rembg) na podstawie ramki/punktów wskazanych ręcznie,
a następnie zapisuje:
  assets/ryby/<nazwa>.jpg       – oryginał, w którym wszystko poza rybą jest mocno rozmyte
                                  (ludzie, twarze, ręce, tło),
  assets/ryby/<nazwa>.png       – sama ryba z przezroczystym tłem (wycinek),
  assets/ryby/<nazwa>_maska.png – podgląd maski do kontroli,
  data/zdjecia.json             – wpis z rozmiarem zdjęcia i ramką ryby (bbox) w pikselach.

Szablon używa ramki, żeby zawsze pokazać CAŁĄ rybę.

Użycie:
  python3 narzedzia/przygotuj_zdjecie.py assets/photos/szczupak_trzymany.jpg \
      --nazwa szczupak_trzymany --ramka 40,60,1500,1120 [--punkt 700,600] [--tlo-punkt 1300,150] \
      [--rozmycie 40] [--autor "..."] [--licencja "CC BY"] [--zrodlo URL]
Współrzędne w pikselach oryginału.
"""
import argparse
import json
import os

import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")


def para(s):
    return [int(float(v)) for v in s.split(",")]


def wielokaty(rozmiar, lista):
    from PIL import ImageDraw
    w = Image.new("L", rozmiar, 0)
    for p in lista:
        ImageDraw.Draw(w).polygon(list(zip(p[0::2], p[1::2])), fill=255)
    return np.array(w) > 0


def matting(img, m, a):
    """Krawędź z closed-form matting: pewna ryba (maska zwężona), pewne tło (daleko od maski), pas między nimi liczony.

    Zwraca (zdjęcie z kolorem samej ryby, alfa, bbox, zdjęcie tła bez ryby – do rozmycia, żeby ryba nie świeciła poświatą)."""
    from pymatting import estimate_alpha_cf, estimate_foreground_ml
    from scipy import ndimage
    W, H = img.size
    pas = a.pas or max(4, max(W, H) / 170)
    d_out = ndimage.distance_transform_edt(~m)
    d_in = ndimage.distance_transform_edt(m)
    niep = wielokaty((W, H), a.niepewny)
    tri = np.full((H, W), 0.5)
    tri[(d_in > pas * 0.8) & ~niep] = 1
    tri[(d_out > pas) & ~niep] = 0
    if a.usun_wielokat:
        tri[wielokaty((W, H), a.usun_wielokat)] = 0
    ys, xs = np.where(tri > 0)
    z = 24
    x0, y0, x1, y1 = max(0, xs.min() - z), max(0, ys.min() - z), min(W, xs.max() + z), min(H, ys.max() + z)
    arr = np.array(img).astype(np.float64) / 255
    wyc = arr[y0:y1, x0:x1]
    al = estimate_alpha_cf(wyc, tri[y0:y1, x0:x1])
    al = np.clip((al - 0.06) / 0.88, 0, 1)                    # bez mgiełki tła i dziurek w rybie
    lab, n = ndimage.label(al > 0.08)                         # bez okruchów (pyłki w wodzie, piasek)
    if n > 1:
        pola = ndimage.sum(al, lab, range(1, n + 1))
        al = al * ndimage.gaussian_filter(np.isin(lab, [i + 1 for i, p in enumerate(pola) if p >= pola.max()]).astype(float), 0.7)
    al = np.clip(ndimage.gaussian_filter(al, max(W, H) / 2600), 0, 1)
    fg = np.clip(estimate_foreground_ml(wyc, al), 0, 1)
    alfa = np.zeros((H, W)); alfa[y0:y1, x0:x1] = al
    kolor = arr.copy(); kolor[y0:y1, x0:x1] = fg
    # tło bez ryby: pod rybą (z zapasem) najbliższy kolor tła
    pod = ndimage.binary_dilation(alfa > 0.02, iterations=int(pas * 2)) | (d_out < pas * 2)
    idx = ndimage.distance_transform_edt(pod, return_distances=False, return_indices=True)
    tlo = ndimage.gaussian_filter(arr, (6, 6, 0))[idx[0], idx[1]]
    ys, xs = np.where(alfa > 0.02)
    bbox = [int(max(0, xs.min() - 4)), int(max(0, ys.min() - 4)), int(min(W, xs.max() + 5)), int(min(H, ys.max() + 5))]
    na8 = lambda t: Image.fromarray((np.clip(t, 0, 1) * 255).round().astype("uint8"))
    return na8(kolor), na8(alfa), bbox, na8(tlo)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("plik")
    ap.add_argument("--nazwa", required=True)
    ap.add_argument("--ramka", type=para, required=True, help="x0,y0,x1,y1 wokół ryby")
    ap.add_argument("--punkt", type=para, action="append", default=[], help="punkt na rybie")
    ap.add_argument("--tlo-punkt", type=para, action="append", default=[], help="punkt NIE na rybie (np. dłoń, twarz)")
    ap.add_argument("--rozmycie", type=int, default=40)
    ap.add_argument("--rozszerz", type=int, default=9, help="poszerzenie maski w px (nieparzyste) – ratuje cienkie płetwy")
    ap.add_argument("--szerzej", type=float, default=3, help="o ile px wycinek wychodzi poza rybę (nowa krawędź)")
    ap.add_argument("--pioro", type=float, default=5, help="szerokość miękkiego przejścia krawędzi w px (nowa krawędź)")
    ap.add_argument("--bez-koloru", action="store_true", help="nie mieszaj koloru brzegu ryby w paśmie poszerzenia")
    ap.add_argument("--stara-krawedz", action="store_true", help="dawna krawędź (MaxFilter + blur, bez zapasu bbox)")
    ap.add_argument("--wygladz", type=int, default=None, help="promień zaokrąglenia konturu w px (domyślnie ~1/250 boku zdjęcia, 0 = wyłącz)")
    ap.add_argument("--nie-wypelniaj", action="store_true", help="nie wypełniaj dziur w masce (ryba wygięta w pętlę, np. węgorz)")
    ap.add_argument("--dodaj-wielokat", type=para, action="append", default=[],
                    help="x1,y1,x2,y2,... – obszar dopisany ręcznie do maski (np. płetwa na tle innej ryby)")
    ap.add_argument("--usun-wielokat", type=para, action="append", default=[],
                    help="x1,y1,x2,y2,... – obszar wycięty z maski (np. miarka przyklejona do ogona)")
    ap.add_argument("--matting", action="store_true",
                    help="prawdziwa przezroczystość krawędzi (płetwy, dziób) i kolor ryby bez domieszki tła – zalecane; bierz zdjęcie w pełnej rozdzielczości")
    ap.add_argument("--pas", type=float, default=0, help="matting: szerokość niepewnego pasa na zewnątrz maski w px (domyślnie ~1/170 boku)")
    ap.add_argument("--niepewny", type=para, action="append", default=[],
                    help="matting: x1,y1,x2,y2,... – obszar, w którym przezroczystość liczy algorytm (płetwy, ogon, koniec dzioba)")
    ap.add_argument("--autor", default="")
    ap.add_argument("--licencja", default="")
    ap.add_argument("--zrodlo", default="")
    a = ap.parse_args()

    from rembg import new_session, remove

    img = Image.open(a.plik).convert("RGB")
    W, H = img.size
    # SAM pracuje na mniejszej wersji – szybciej, a maskę i tak skalujemy do oryginału
    k = min(1.0, 1024 / max(W, H))
    small = img.resize((round(W * k), round(H * k)), Image.LANCZOS)
    sk = lambda p: [round(v * k) for v in p]
    prompt = [{"type": "rectangle", "data": sk(a.ramka), "label": 1}]
    prompt += [{"type": "point", "data": sk(p), "label": 1} for p in a.punkt]
    prompt += [{"type": "point", "data": sk(p), "label": 0} for p in a.tlo_punkt]
    sesja = new_session("sam")
    maska = remove(small, session=sesja, sam_prompt=prompt, only_mask=True)
    maska = maska.convert("L").resize((W, H), Image.BILINEAR)

    m = np.array(maska) > 127
    # usuń drobne okruchy maski (przynęta, źdźbła) – zostają tylko duże fragmenty ryby
    from scipy import ndimage
    lab, n = ndimage.label(m)
    if n > 1:
        pola = ndimage.sum(m, lab, range(1, n + 1))
        m = np.isin(lab, [i + 1 for i, p in enumerate(pola) if p > 0.03 * pola.max()])
    # zaokrąglenie konturu: domknięcie szczelin między płetwami a ciałem i wypełnienie dziur,
    # żeby nie gubić kawałków płetw ani łusek z odblaskiem
    r = a.wygladz if a.wygladz is not None else max(3, round(max(W, H) / 250))
    if r > 0:
        yy, xx = np.ogrid[-r:r + 1, -r:r + 1]
        kolo = xx * xx + yy * yy <= r * r
        m = ndimage.binary_closing(np.pad(m, r), structure=kolo)[r:-r, r:-r]
    if not a.nie_wypelniaj:
        m = ndimage.binary_fill_holes(m)
    if a.dodaj_wielokat:
        from PIL import ImageDraw
        dod = Image.new("L", (W, H), 0)
        for w in a.dodaj_wielokat:
            ImageDraw.Draw(dod).polygon(list(zip(w[0::2], w[1::2])), fill=255)
        m = m | (np.array(dod) > 0)
    if a.usun_wielokat:
        from PIL import ImageDraw
        usu = Image.new("L", (W, H), 0)
        for w in a.usun_wielokat:
            ImageDraw.Draw(usu).polygon(list(zip(w[0::2], w[1::2])), fill=255)
        m = m & ~(np.array(usu) > 0)
    ys, xs = np.where(m)
    if len(xs) == 0:
        raise SystemExit("Pusta maska – popraw ramkę/punkty")
    bbox = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]

    czyste_tlo = None
    if a.matting:
        img, miekka, bbox, czyste_tlo = matting(img, m, a)
    elif a.stara_krawedz:
        # dawna krawędź: kwadratowe poszerzenie + rozmycie (ucinana na bbox maski)
        miekka = Image.fromarray((m * 255).astype("uint8")).filter(ImageFilter.MaxFilter(a.rozszerz | 1)).filter(ImageFilter.GaussianBlur(3))
    else:
        # nowa krawędź: (1) wygładzenie schodków po skalowaniu maski z SAM (rozmycie + próg 0,5 = gładki kontur),
        # (2) równe poszerzenie o `--szerzej` px po okręgu (odległość od konturu, nie kwadrat),
        # (3) miękkie przejście (pióro) szerokości `--pioro` px wokół nowej krawędzi.
        gl = ndimage.gaussian_filter(m.astype(float), sigma=max(2.0, max(W, H) / 450)) > 0.5
        if gl.any():
            m = gl
        d_out, idx = ndimage.distance_transform_edt(~m, return_indices=True)  # odległość na zewnątrz + najbliższy piksel ryby
        d_in = ndimage.distance_transform_edt(m)            # odległość do środka
        sd = np.where(m, -d_in + 0.5, d_out - 0.5)          # odległość ze znakiem (+ na zewnątrz)
        # płynne przejście (smoothstep) od `szerzej - pioro` do `szerzej + pioro` px od konturu: 50% krycia po `szerzej` px
        t = np.clip((sd - (a.szerzej - a.pioro)) / max(2 * a.pioro, 0.5), 0, 1)
        alfa = 1 - t * t * (3 - 2 * t)
        miekka = Image.fromarray((alfa * 255).round().astype("uint8"))
        if not a.bez_koloru:
            # w paśmie poszerzenia kolor tła mieszany z kolorem brzegu ryby – bez jasnej/ciemnej obwódki z tła
            arr = np.array(img).astype(float)
            brzeg = ndimage.gaussian_filter(arr[idx[0], idx[1]], sigma=(2.5, 2.5, 0))  # bez smug po kopiowaniu pikseli
            w = np.clip(0.4 + d_out / max(a.szerzej, 1), 0, 1)[..., None] * (d_out > 0)[..., None]
            img = Image.fromarray((arr * (1 - w) + brzeg * w).round().astype("uint8"))
        z = int(a.szerzej + a.pioro + 3)                          # bbox z zapasem, żeby nie ucinać rozmytej krawędzi
        bbox = [max(0, bbox[0] - z), max(0, bbox[1] - z), min(W, bbox[2] + z), min(H, bbox[3] + z)]
    rozmyte = (czyste_tlo or img).filter(ImageFilter.GaussianBlur(a.rozmycie))
    wynik = Image.composite(img, rozmyte, miekka)

    out = os.path.join(ROOT, "assets", "ryby")
    os.makedirs(out, exist_ok=True)
    wynik.save(os.path.join(out, f"{a.nazwa}.jpg"), quality=92)
    wyc = img.copy()
    wyc.putalpha(miekka)
    wyc.crop(bbox).save(os.path.join(out, f"{a.nazwa}.png"))
    podglad = Image.blend(img, Image.new("RGB", img.size, (255, 0, 0)), 0.0)
    podglad.paste(Image.new("RGB", img.size, (255, 0, 0)), mask=Image.fromarray((~m * 140).astype("uint8")))
    podglad.thumbnail((900, 900))
    podglad.save(os.path.join(out, f"{a.nazwa}_maska.png"))

    rej = os.path.join(ROOT, "data", "zdjecia.json")
    # blokada: kilka wycięć może iść równolegle
    import fcntl
    blokada = open(rej + ".lock", "w")
    fcntl.flock(blokada, fcntl.LOCK_EX)
    dane = json.load(open(rej)) if os.path.exists(rej) else {}
    dane[a.nazwa] = {
        "plik": f"ryby/{a.nazwa}.jpg",
        "wycinek": f"ryby/{a.nazwa}.png",
        "oryginal": os.path.relpath(a.plik, os.path.join(ROOT, "assets")),
        "w": W, "h": H, "bbox": bbox,
        "autor": a.autor, "licencja": a.licencja, "zrodlo": a.zrodlo,
    }
    with open(rej, "w") as f:
        json.dump(dane, f, ensure_ascii=False, indent=1)
    fcntl.flock(blokada, fcntl.LOCK_UN)
    print(a.nazwa, (W, H), "bbox", bbox)


if __name__ == "__main__":
    main()
