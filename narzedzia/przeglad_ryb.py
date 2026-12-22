"""Plansza zdjęcie | model | głowa dla wszystkich ryb: python3 narzedzia/przeglad_ryb.py <katalog> (karty: node atlas3d/render_ryby.mjs)"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageOps
import numpy as np
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 24); S = sys.argv[1]
R = {'szczupak': 'szczupak_miarka', 'okon': 'okon_bok_podwodny', 'ploc': 'ploc_podwodna', 'ukleja': 'ukl_wegry', 'leszcz': 'leszcz_mata', 'karp': 'karp_mata', 'lin': 'lin_podbierak', 'karas': 'karas_zloty', 'klen': 'klen_wanienka', 'wzdrega': 'wzdrega_miarka',
     'bolen': 'bolen_karton', 'brzana': 'brzana_biale', 'pstrag': 'wzory/pstrag_ilustracja', 'sum': 'sum_zwir', 'losos': 'losos_106'}
def wys(a, b, im):
    w, h = im.size; k = min(a / w, b / h); return im.resize((max(1, int(w * k)), max(1, int(h * k))), 3)
K = list(R)
for n in range(0, 15, 5):
    o = Image.new('RGB', (1900, 5 * 360), '#efe8d8'); d = ImageDraw.Draw(o)
    for i, g in enumerate(K[n:n + 5]):
        y = i * 360; z = Image.open(f'assets/ryby/{R[g]}.png').convert('RGBA'); z = z.crop(z.split()[3].getbbox())
        if g in ('okon', 'ploc', 'ukleja', 'leszcz', 'karas', 'klen', 'wzdrega', 'bolen', 'brzana', 'pstrag', 'losos'): z = ImageOps.mirror(z)
        z = wys(700, 300, z); o.paste(z, (10, y + 45), z)
        c = Image.open(f'atlas3d/out/karta_karta_ryba_{g}.png').convert('RGB'); b = c.crop((40, 140, 1330, 620)); a = np.array(b).astype(int); m = abs(a - a[2, 2]).max(2) > 12
        ys, xs = np.nonzero(m); b = wys(750, 300, b.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))); o.paste(b, (730, y + 45))
        o.paste(c.crop((1380, 140, 1880, 620)).resize((370, 355)), (1520, y + 3)); d.text((10, y + 8), g.upper(), font=F, fill='#241726'); d.line((0, y, 1900, y), fill='#999')
    o.save(f'{S}/pl{n // 5}.jpg', quality=90)
