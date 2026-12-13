"""Wpisuje wynik `obrys_ryby.py --json` (średni obrys i płetwy) do GATUNKI_KARP w atlas3d/postacie.js.

Użycie: python3 narzedzia/wpisz_obrys.py <gatunek> wynik.json [min_zdjec=3]
Podmienia `obrysZ`, `obrys` i `pletwyZ` gatunku (pletwyZ: G grzbietowa, O odbytowa, B brzuszne, T ogon – wielokąty [u, v]).
"""
import json, re, sys
gat, plik = sys.argv[1], sys.argv[2]
d = json.load(open(plik)); P = 'atlas3d/postacie.js'; s = open(P).read()
i = s.index(f'\n  {gat}: {{'); j = s.index('\n  ', i + 5)
while not re.match(r'\n  [a-z]+: \{', s[j:j + 30]) and not s[j:].startswith('\n});'): j = s.index('\n', j + 1)
blok = s[i:j]
zr = '+'.join(p.split('/')[-1][:-4] for p in d['pliki'])
blok = re.sub(r"obrysZ: '[^']*', obrys: \[\[[^\]]*\], \[[^\]]*\]\]", f"obrysZ: '{zr}', obrys: [{json.dumps(d['gora'])}, {json.dumps(d['dol'])}]".replace(', ', ',').replace(',[', ', [').replace("',obrys", "', obrys"), blok, 1)
MIN = int(sys.argv[3]) if len(sys.argv) > 3 else 3   # płetwa ze zdjęć tylko, gdy zmierzona na co najmniej MIN zdjęciach (inaczej zostaje płetwa z parametrów)
pl = {k: v for k, v in d['pletwy'].items() if v['n'] >= MIN}
pz = '{ ' + ', '.join(f"{k}: {json.dumps(v['pkt'], separators=(',', ':'))}" for k, v in pl.items()) + ' }'
if 'pletwyZ:' in blok: blok = re.sub(r'pletwyZ: \{[^}]*\}', 'pletwyZ: ' + pz, blok, 1)
else: blok = blok.replace("obrysZ:", f"pletwyZ: {pz},\n    obrysZ:", 1)
s = s[:i] + blok + s[j:]; open(P, 'w').write(s); print(gat, 'obrys z', zr, 'płetwy ze zdjęć', list(pl), 'pominięte (za mało zdjęć)', [k for k in d['pletwy'] if k not in pl])
