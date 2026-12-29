import json, sys, glob, re, os
from PIL import Image
lin = [(v / 255 / 12.92 if v / 255 <= .04045 else ((v / 255 + .055) / 1.055) ** 2.4) for v in range(256)]
L = lambda r, g, b: .2126 * lin[r] + .7152 * lin[g] + .0722 * lin[b]
sys.stdout.reconfigure(encoding='utf-8'); en = sys.argv[1]; KON = os.environ.get('KON', '_calisma/kon'); kotu = {}
for j in sorted(glob.glob(f'{KON}/{en}-*.json')):
    im = Image.open(j[:-5] + '.png').convert('RGB'); W, H = im.size; durak = os.path.basename(j)[len(en) + 1:-5]
    for y in json.load(open(j, encoding='utf-8')):
        k = (max(0, int(y['x'])), max(0, int(y['y'])), min(W, int(y['x'] + y['w'])), min(H, int(y['y'] + y['h'])))
        if k[2] <= k[0] or k[3] <= k[1]: continue
        r = im.crop(k); r = r.resize((max(1, r.width // 4), max(1, r.height // 4)), Image.BOX)
        z = sorted(L(*p) for p in r.getdata()); p98 = z[int(len(z) * .98)] if len(z) > 1 else z[0]
        f = [int(float(x)) for x in re.findall(r'[\d.]+', y['renk'])[:3]]; o = (L(*f) + .05) / (p98 + .05)
        sinir = 3 if y['px'] >= 24 or (y['px'] >= 18.66 and y['kal'] >= 700) else 4.5
        if y['ad'] not in kotu or o / sinir < kotu[y['ad']][0] / kotu[y['ad']][2]: kotu[y['ad']] = (round(o, 2), durak, sinir)
for a, (o, s, l) in kotu.items(): print(en, f'{a:16} en düşük {o:5}  sınır {l}  {"UYGUN" if o >= l else "DÜŞÜK"}  (durak {s})')
