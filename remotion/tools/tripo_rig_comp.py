import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
FR, BG, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
FPS = 24
def font(sz):
    try:
        f = ImageFont.truetype('/home/user/teste/remotion/public/fonts/montserrat-latin.woff2', sz); f.set_variation_by_axes([900]); return f
    except Exception:
        return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', sz)
F1, F2, F3 = font(62), font(34), font(30)
ACOES = [('1 · CAMINHAR', 0.0, 3.2), ('2 · FALAR GESTICULANDO', 3.2, 6.0), ('3 · APONTAR', 6.0, 8.4), ('4 · RIR', 8.4, 10.6), ('5 · DAR DE OMBROS', 10.6, 12.8)]
bg = Image.open(BG).convert('RGBA').resize((1080, 1920))
MUST = (217, 160, 33)
def chip(d, cx, y, txt, f, fill, col, pad=(34, 18)):
    w = d.textlength(txt, font=f); h = f.size
    d.rounded_rectangle([cx - w / 2 - pad[0], y, cx + w / 2 + pad[0], y + h + 2 * pad[1]], radius=(h + 2 * pad[1]) // 2, fill=fill, outline=(255, 255, 255, 230), width=4)
    d.text((cx - w / 2, y + pad[1] - h * 0.08), txt, font=f, fill=col)
fs = sorted(glob.glob(f'{FR}/f*.png'))
for i, fp in enumerate(fs):
    t = i / FPS
    im = bg.copy()
    ch = Image.open(fp).resize((1080, 1920), Image.LANCZOS)
    im.alpha_composite(ch)
    d = ImageDraw.Draw(im)
    chip(d, 540, 270, 'TESTE · ESQUELETO DO TRIPO', F2, (20, 16, 12, 225), (255, 255, 255))
    for nome, a, b in ACOES:
        if a <= t < b:
            k = min(1, (t - a) / 0.2)
            y = 360 - int((1 - k) * 30)
            chip(d, 540, y, nome, F1, MUST + (255,), (30, 27, 24))
    chip(d, 540, 1600, 'Piá · animação feita por mim no esqueleto do Tripo', F3, (20, 16, 12, 200), (255, 255, 255), pad=(26, 14))
    im.convert('RGB').save(f'{OUT}/c{i:04d}.jpg', quality=92)
print(len(fs))
