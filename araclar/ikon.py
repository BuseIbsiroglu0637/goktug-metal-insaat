"""Simgeler ve paylaşım görseli: python ikon.py <1024 px simge.png> <acilis.webp> <çıktı klasörü>"""
import sys, os
from PIL import Image
simge, acilis, cik = sys.argv[1:4]; os.makedirs(cik, exist_ok=True); m = Image.open(simge).convert('RGB')
# küçük boylarda kenar payı azaltılır ki işaret okunsun
def boy(n, pay): k = m.crop((pay, pay, m.width - pay, m.height - pay)); return k.resize((n, n), Image.LANCZOS)
boy(512, 0).save(f'{cik}/ikon-512.png', optimize=True); boy(180, 0).save(f'{cik}/ikon-180.png', optimize=True)
kucuk = {n: boy(n, p) for n, p in ((16, 190), (32, 165), (48, 120))}; kucuk[48].save(f'{cik}/favicon.ico', sizes=[(n, n) for n in kucuk], append_images=[kucuk[16], kucuk[32]])
g = Image.open(acilis).convert('RGB'); y = round(g.width * 630 / 1200); ust = round((g.height - y) * .42)
g.crop((0, ust, g.width, ust + y)).resize((1200, 630), Image.LANCZOS).save(f'{cik}/paylas.jpg', quality=84, optimize=True, progressive=True, subsampling=0)
for d in sorted(os.listdir(cik)): print(d, os.path.getsize(f'{cik}/{d}'))
