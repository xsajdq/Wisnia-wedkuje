"""Płetwy z wzoru anatomicznego (gdy płetwy ze zdjęć wychodzą źle – złożone, przysłonięte, zrośnięte w wycięciu).

Użycie: python3 narzedzia/pletwy_wzor.py <gatunek> [<gatunek> ...]   (wpisuje pletwyZ do GATUNKI_KARP w atlas3d/postacie.js)
        python3 narzedzia/pletwy_wzor.py <gatunek> --zdjecia wynik.json [--waga 0.5] [--bez G,B]
  --zdjecia: płetwy uśrednione ze zdjęć (`obrys_ryby.py --json`) – wynik to ŚRODEK między wzorem a zdjęciami
  (położenie nasady i kształt brzegu, punkt po punkcie; waga = udział zdjęć). Decyzja użytkownika: nie odchodzić
  za daleko od zdjęć. --bez: płetwy, których zdjęcia nie pokazują dobrze (złożone) – zostaje sam wzór.

Płetwę opisują punkty kontrolne (u, h): u – położenie wzdłuż ciała (0 = trzon ogona, 1 = pysk),
h – odległość od krawędzi ciała na zewnątrz (ułamek SL). Pierwszy i ostatni punkt (h = 0) to nasada.
G grzbietowa i O odbytowa: od przedniej do tylnej nasady; B brzuszna: od przedniej do tylnej nasady;
T ogon: punkty (u, v) bezwzględne, od górnej do dolnej nasady (u < 0 = za trzonem).
Proporcje z FishBase / kluczy (pozycja początku, długość nasady, wysokość, kształt brzegu: wklęsły/wypukły).
"""
import re, sys, json
import numpy as np

UZ = [0, .05, .1, .15, .2, .25, .3, .35, .4, .45, .5, .55, .6, .65, .7, .75, .8, .85, .9, .93, .96, .98, 1]

def ogon(ped, dl, wys, wciecie, zaokr=0.0):
    """Ogon widlasty: ped – pół wysokości trzonu, dl – długość płata, wys – pół rozpiętości, wciecie – u wcięcia (ujemne)."""
    g = [(-.0067, ped * .95), (-dl * .3, ped + (wys - ped) * .25), (-dl * .65, ped + (wys - ped) * .62), (-dl * .93, wys * .98)]
    g += [(-dl - zaokr * .3, wys - zaokr * .2), (-dl * .97, wys - .03 - zaokr * .3), (-dl * .75, wys * .55), (-(dl + wciecie) / 2 * .9, wys * .2), (-wciecie, 0)]
    return g + [(u, -v) for u, v in reversed(g)]

def pletwa(uf, ur, H, brzeg=0.0, sk=.95, rog=.22):
    """Płetwa nieparzysta (G/O): przednia nasada uf, tylna ur, wysokość H; przedni brzeg odchylony do tyłu (wierzchołek o sk·H za uf),
    brzeg > 0 – wypukły (kleń), < 0 – wklęsły (boleń, wzdręga); rog – wysokość tylnego rogu (ułamek H)."""
    tip = (uf - sk * H, H); rb = (ur + .004, rog * H)
    mid = lambda t: (tip[0] + (rb[0] - tip[0]) * t, tip[1] + (rb[1] - tip[1]) * t)
    tyl = [(m[0] - brzeg * H * np.sin(np.pi * t) * .6, m[1] + brzeg * H * np.sin(np.pi * t)) for t in (.25, .5, .75) for m in [mid(t)]]
    return [(uf, 0), (uf - .3 * sk * H, .45 * H), (uf - .7 * sk * H, .85 * H), tip, *tyl, rb, (ur, 0)]

def brzuszna(uf, L, baza=.045):
    """Płetwa brzuszna (B): wachlarz położony wzdłuż brzucha pod kątem ok. 30°, długość L."""
    return [(uf, 0), (uf - .28 * L, .24 * L), (uf - .62 * L, .48 * L), (uf - .88 * L, .6 * L), (uf - 1.0 * L, .5 * L), (uf - .88 * L, .3 * L), (uf - baza - .3 * L, .12 * L), (uf - baza, 0)]

WZORY = {   # płetwy odchylone do tyłu (przedni brzeg ok. 45–50°), brzuszne położone wzdłuż brzucha; niższe niż „rekinie” (decyzja użytkownika)
    # karp: grzbietowa długa, przód wyższy (piłkowany promień), dalej niska; odbytowa krótka, wklęsła; ogon głęboko wcięty, płaty zaokrąglone
    'karp': {'G': [(.56, 0), (.55, .045), (.53, .085), (.505, .105), (.485, .085), (.45, .065), (.39, .054), (.31, .05), (.25, .048), (.21, .035), (.2, 0)],
             'O': pletwa(.262, .175, .1, brzeg=-.18, sk=1.05, rog=.25),
             'B': brzuszna(.505, .13),
             'T': ogon(.077, .25, .18, .11, zaokr=.03)},
    # kleń: grzbietowa i odbytowa z WYPUKŁYM brzegiem (odbytowa czerwona, zaokrąglona), ogon umiarkowanie wcięty
    'klen': {'G': pletwa(.505, .4, .11, brzeg=.2, sk=.6, rog=.35),
             'O': pletwa(.305, .2, .09, brzeg=.22, sk=.7, rog=.35),
             'B': brzuszna(.505, .11),
             'T': ogon(.057, .23, .15, .12, zaokr=.02)},
    # wzdręga: grzbietowa trójkątna, za nasadą brzusznych; odbytowa wklęsła; ogon wcięty, płaty ostre
    'wzdrega': {'G': pletwa(.44, .33, .12, brzeg=-.12, sk=.85, rog=.25),
                'O': pletwa(.3, .178, .095, brzeg=-.16, sk=.95, rog=.25),
                'B': brzuszna(.56, .12),
                'T': ogon(.055, .245, .165, .12)},
    # boleń: grzbietowa ostra, wklęsła; odbytowa długa, głęboko wklęsła; ogon głęboko wcięty
    'bolen': {'G': pletwa(.535, .43, .115, brzeg=-.18, sk=.85, rog=.2),
              'O': pletwa(.3, .162, .1, brzeg=-.22, sk=.95, rog=.25),
              'B': brzuszna(.55, .12),
              'T': ogon(.056, .275, .175, .07)},
}

def catmull(P, n=28):
    P = np.array(P, float); Q = np.vstack([P[0], P, P[-1]]); gest = []
    for i in range(1, len(Q) - 2):
        p0, p1, p2, p3 = Q[i - 1], Q[i], Q[i + 1], Q[i + 2]
        for t in np.linspace(0, 1, 30, endpoint=False):
            gest.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    gest.append(P[-1]); G = np.array(gest); d = np.r_[0, np.cumsum(np.hypot(*np.diff(G, axis=0).T))]
    s = np.linspace(0, d[-1], n); return np.c_[np.interp(s, d, G[:, 0]), np.interp(s, d, G[:, 1])]

def rownomiernie(P, n=28):
    P = np.array(P, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; s = np.linspace(0, d[-1], n)
    return np.c_[np.interp(s, d, P[:, 0]), np.interp(s, d, P[:, 1])]

def main():
    P = 'atlas3d/postacie.js'; s = open(P).read(); arg = sys.argv[1:]; zdj = None; waga = .5; bez = []
    if '--zdjecia' in arg: k = arg.index('--zdjecia'); zdj = json.load(open(arg[k + 1]))['pletwy']; del arg[k:k + 2]
    if '--waga' in arg: k = arg.index('--waga'); waga = float(arg[k + 1]); del arg[k:k + 2]
    if '--bez' in arg: k = arg.index('--bez'); bez = arg[k + 1].split(','); del arg[k:k + 2]
    for gat in arg:
        i = s.index(f'\n  {gat}: {{'); j = s.index("\n  ", s.index('ogon', i))
        while not re.match(r'\n  [a-z]+: \{', s[j:j + 30]) and not s[j:].startswith('\n});'): j = s.index('\n', j + 1)
        blok = s[i:j]; m = re.search(r"obrys: \[\[([^\]]*)\], \[([^\]]*)\]\]", blok)
        gora = [float(x) for x in m.group(1).split(',')]; dol = [float(x) for x in m.group(2).split(',')]
        pl = {}
        for k, pk in WZORY[gat].items():
            if k == 'T': pkt = catmull(pk)
            else:
                kr = gora if k == 'G' else dol; zn = 1 if k == 'G' else -1
                pkt = catmull([(u, np.interp(u, UZ, kr) + zn * (h - .004)) for u, h in pk])   # nasada lekko w ciele
            if zdj and k in zdj and k not in bez:   # środek między wzorem a zdjęciami: położenie i kształt
                pkt = (1 - waga) * rownomiernie(pkt) + waga * rownomiernie(zdj[k]['pkt'])
            pl[k] = [[round(float(u), 4), round(float(v), 4)] for u, v in pkt]
        pz = '{ ' + ', '.join(f"{k}: {json.dumps(v, separators=(',', ':'))}" for k, v in pl.items()) + ' }'
        if 'pletwyZ:' in blok: blok = re.sub(r'pletwyZ: \{[^}]*\}', lambda _: 'pletwyZ: ' + pz, blok, count=1)
        else: blok = blok.replace('obrysZ:', f'pletwyZ: {pz},\n    obrysZ:', 1)
        s = s[:i] + blok + s[j:]; print(gat, 'płetwy z wzoru:', list(pl))
    open(P, 'w').write(s)

if __name__ == '__main__': main()
