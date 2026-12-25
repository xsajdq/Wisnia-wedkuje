"""Nowy film Rybiej Nauki ze wspólnego szablonu: strona HTML z atlas3d/wzory/nauka_film.html.
Użycie: python3 narzedzia/nowy_film.py <g> <nr> "<tytuł>"   → atlas3d/<g>_film.html (kod filmu: atlas3d/<g>_film.js, wspólne części: atlas3d/nauka_film.js)"""
import sys
g, nr, t = sys.argv[1:4]
s = open('atlas3d/wzory/nauka_film.html').read().replace('@NR', nr).replace('@TYT', t).replace('@G', g)
open(f'atlas3d/{g}_film.html', 'w').write(s)
