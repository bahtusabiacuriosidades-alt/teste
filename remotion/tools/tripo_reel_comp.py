"""Junta os quadros da vitrine do Tripo com o fundo e os rótulos.  Uso: python3 tools/tripo_reel_comp.py out/tripo_reel fundo.png"""
import sys, glob, os, json
from PIL import Image, ImageDraw, ImageFont
OUT, BG = sys.argv[1], sys.argv[2]
T = json.load(open(f'{OUT}/timeline.json')); FPS = T['fps']
os.makedirs(f'{OUT}/comp', exist_ok=True)
def font(sz):
    f = ImageFont.truetype('public/fonts/montserrat-latin.woff2', sz); f.set_variation_by_axes([900]); return f
F1, F2, F3 = font(54), font(34), font(28)
bg = Image.open(BG).convert('RGBA').resize((1080, 1920))
MUST = (217, 160, 33)
def chip(d, cx, y, txt, f, fill, col, pad=(34, 18)):
    w = d.textlength(txt, font=f); h = f.size
    d.rounded_rectangle([cx - w / 2 - pad[0], y, cx + w / 2 + pad[0], y + h + 2 * pad[1]], radius=(h + 2 * pad[1]) // 2, fill=fill, outline=(255, 255, 255, 230), width=4)
    d.text((cx - w / 2, y + pad[1] - h * 0.08), txt, font=f, fill=col)
for i in range(T['quadros']):
    t = i / FPS
    im = bg.copy()
    im.alpha_composite(Image.open(f'{OUT}/fr/f{i:04d}.png').resize((1080, 1920), Image.LANCZOS))
    d = ImageDraw.Draw(im)
    chip(d, 540, 270, 'TRIPO + ROSTO · PIÁ', F2, (20, 16, 12, 225), (255, 255, 255))
    for nome, a, b in T['rotulos']:
        if a <= t < b:
            k = min(1, (t - a) / 0.2)
            chip(d, 540, 360 - int((1 - k) * 30), nome, F1, MUST + (255,), (30, 27, 24))
    chip(d, 540, 1600, 'Corpo: animações do Tripo · Rosto: boca e expressões', F3, (20, 16, 12, 200), (255, 255, 255), pad=(26, 14))
    im.convert('RGB').save(f'{OUT}/comp/c{i:04d}.jpg', quality=92)
print('ok', T['quadros'])
