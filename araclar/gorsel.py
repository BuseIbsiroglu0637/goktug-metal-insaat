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
stok = re.findall(r"^  '([a-z-]+)':\s*\{.*?odak: '(\d+)% (\d+)%'", veri, re.M)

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

def stok_foto(t):
    ad, ox, oy = t[0], int(t[1]) / 100, int(t[2]) / 100
    p = f'kur/indirilen/{ad}.jpg'
    if not os.path.exists(p): return None
    im = ImageOps.exif_transpose(Image.open(p)).convert('RGB')
    enler = (480, 800, 1200) if ad.startswith('pano') else (640, 1120, 1920, 2560) if ad.startswith(('film', 'buyuk', 'kurumsal', 'cagri')) else (640, 1120, 1600, 2560)
    ws = sorted({w for w in enler if w <= im.width}) or [im.width]
    for w in ws: yaz(im, ad, w, 74, 52)
    s = {'w': ws, 'en': im.width, 'boy': im.height}
    if ad.startswith(('film', 'buyuk', 'kurumsal')):  # telefon için dikey kırpım (9:16), odak noktasına göre
        o = 9 / 16; w = min(im.width, round(im.height * o)); h = min(im.height, round(w / o))
        x = round((im.width - w) * ox); y = round((im.height - h) * oy)
        d = im.crop((x, y, x + w, y + h)); dw = sorted({v for v in (560, 900) if v < d.width} | {min(d.width, 1200)})
        for v in dw: yaz(d, ad + '-d', v, 72, 50)
        s['d'] = dw
    return ad, s

secim = set(sys.argv[1:])
with ThreadPoolExecutor(4) as h:
    for r in [*h.map(firma_foto, [t for t in isler if not secim or t[0] in secim]), *h.map(stok_foto, [t for t in stok if not secim or t[0] in secim])]:
        if r: kayit[r[0]] = r[1]
json.dump(kayit, open('kur/gorsel.json', 'w'), indent=1)
print(len(kayit), 'görsel hazır;', round(sum(os.path.getsize(os.path.join(a, f)) for a, _, b in os.walk(CIK) for f in b) / 1e6, 2), 'MB')
