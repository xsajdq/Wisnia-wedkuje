#!/bin/bash
# Kadry wybranych scen w 2 przeglądarkach równolegle + arkusz: narzedzia/kadry_film.sh <film> <katalog> "<sceny A>" "<sceny B>"   (scena:czas,czas)
# Każdy przebieg ma własny podkatalog; arkusz: <katalog>/_a.png
cd "$(dirname "$0")/.." || exit 1; K="${2:?katalog}/$(date +%s)"; mkdir -p "$K"
timeout 112 node atlas3d/kadry_scen.mjs "$1" "$K" $3 & timeout 112 node atlas3d/kadry_scen.mjs "$1" "$K" $4 & wait
python3 - "$K" "$2" <<'P'
import sys,glob,re
from PIL import Image
k,wy=sys.argv[1:3]; f=sorted(glob.glob(f'{k}/*_s*_t*.jpg'),key=lambda p:[float(x) for x in re.findall(r's(\d+)_t([\d.]+)\.jpg',p)[-1]])
W,H,kol=400,711,min(5,max(1,len(f)))
im=Image.new('RGB',(W*kol,H*((len(f)+kol-1)//kol)))
for i,p in enumerate(f): im.paste(Image.open(p).resize((W,H)),(i%kol*W,i//kol*H))
im.save(wy+'/_a.png'); print(len(f),'kadrów')
P
