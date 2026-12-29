"""Görselleri siteye hazırlar (WebP + AVIF, birden çok genişlik) ve kur/gorsel.json yazar.
   Firma fotoğrafları: kaynak/img/*.jpg      Temsili görseller: kur/indirilen/<ad>.jpg (varsa)"""
import json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
CIK = 'kur/gorsel'; os.makedirs(CIK + '/is', exist_ok=True)
veri = open('kur/veri.mjs', encoding='utf-8').read()
kayit = json.load(open('kur/gorsel.json')) if os.path.exists('kur/gorsel.json') else {}
isler = re.findall(r"^  \['([a-z-]+)', (\d+), (\d+),", veri, re.M)
stok = re.findall(r"^  '([a-z-]+)':\s*\{(.*)\}", veri, re.M)

def yaz(im, yol, w, kal_w, kal_a):
    h = round(im.height * w / im.width)
    k = im if w == im.width else im.resize((w, h), Image.LANCZOS)
    k.save(f'{CIK}/{yol}-{w}.webp', quality=kal_w, method=6)
    k.save(f'{CIK}/{yol}-{w}.avif', quality=kal_a, speed=5)
    return h

def firma_foto(t):
    ad, en, boy = t[0], int(t[1]), int(t[2])
    im = ImageOps.exif_transpose(Image.open(f'kaynak/img/{ad}.jpg')).convert('RGB')
    assert im.size == (en, boy), (ad, im.size)
    ws = sorted({w for w in (360, 560) if w < en * .85} | {en})
    for w in ws: yaz(im, 'is/' + ad, w, 80, 62)
    return 'is/' + ad, {'w': ws, 'en': en, 'boy': boy}

def genislikler(ad, im):
    """Panoda fotoğraf kutusunu hem enine hem boyuna doldurur, bu yüzden genişlik kısa kenara göre seçilir."""
    if ad.startswith('pano'): e = [round(k * im.width / min(im.size)) for k in (480, 720, 960, 1440)]
    elif ad.startswith('surec'): e = [480, 800, 1200, 1600]
    else: e = [640, 1120, 1536, 1920, 2560]
    return sorted({w for w in e if w <= im.width}) or [im.width]

def kirp(im, en, boy, kenar=None):
    o = en / boy; w = min(im.width, round(im.height * o)); h = min(im.height, round(w / o))
    x = {'left': 0, 'right': im.width - w}.get(kenar, (im.width - w) // 2); y = (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))

def stok_foto(t):
    ad, ayar = t
    p = f'kur/indirilen/{ad}.jpg'
    if not os.path.exists(p): return None
    im = ImageOps.exif_transpose(Image.open(p)).convert('RGB')
    ws = genislikler(ad, im)
    for w in ws: yaz(im, ad, w, 76, 56)
    s = {'w': ws, 'en': im.width, 'boy': im.height}
    if ad.startswith(('buyuk', 'kurumsal')):  # dikey ekran için kırpım: veri.mjs'teki dik ölçüsü, yoksa ortadan kare
        m = re.search(r"dik: \[(\d+), (\d+)(?:, '(\w+)')?\]", ayar)
        d = kirp(im, int(m[1]), int(m[2]), m[3]) if m else kirp(im, 1, 1)
        s['d'] = sorted({v for v in (600, 900) if v < d.width} | {min(d.width, 1200)})
        for v in s['d']: yaz(d, ad + '-d', v, 74, 54)
    return ad, s

secim = set(sys.argv[1:])
with ThreadPoolExecutor(4) as h:
    for r in [*h.map(firma_foto, [t for t in isler if not secim or t[0] in secim]), *h.map(stok_foto, [t for t in stok if not secim or t[0] in secim])]:
        if r: kayit[r[0]] = r[1]
json.dump(kayit, open('kur/gorsel.json', 'w'), indent=1)
print(len(kayit), 'görsel hazır;', round(sum(os.path.getsize(os.path.join(a, f)) for a, _, b in os.walk(CIK) for f in b) / 1e6, 2), 'MB')
