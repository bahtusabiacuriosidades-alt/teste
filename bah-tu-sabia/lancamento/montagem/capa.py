"""Capa do lançamento: título "BAH TU SABIA" + selo "A TURMA GANHOU VIDA" sobre a imagem da turma.
A imagem do Grok quase não tem céu acima do chapéu do Lauro, então o topo é estendido com o próprio
fundo desfocado e o título fica ACIMA das cabeças. Gera a capa 9:16 (Reels/TikTok) e 4:5 (feed)."""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np

SRC, OUTDIR = sys.argv[1], sys.argv[2]
# deslocamento vertical da imagem em cada formato (ajuste conforme a imagem)
TOP916 = int(sys.argv[3]) if len(sys.argv) > 3 else 200
TOP45 = int(sys.argv[4]) if len(sys.argv) > 4 else -118
F = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
MOST, MARROM, CREME, ESCURO = (217, 160, 33), (74, 46, 31), (244, 239, 230), (43, 26, 16)

im = Image.open(SRC).convert("RGB")
a = np.asarray(im).astype(int)
rows = np.where(a.mean(axis=(1, 2)) > 12)[0]
im = im.crop((0, rows.min() + 2, im.width, rows.max() - 2))      # tira as faixas pretas do print

def compor(W, H, s, top):
    """fundo = imagem desfocada cobrindo tudo; frente = imagem na escala s com bordas suaves."""
    k = max(W / im.width, H / im.height) * 1.08
    bg = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS)
    bg = bg.crop((0, 0, W, H)) if bg.width >= W else bg
    bg = bg.crop(((bg.width - W) // 2, 0, (bg.width - W) // 2 + W, H)).filter(ImageFilter.GaussianBlur(28))
    fg = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
    # máscara: borda suave no topo (e nas laterais se a imagem for mais estreita que a tela)
    yy, xx = np.mgrid[0:fg.height, 0:fg.width]
    fe = 150
    mk = np.ones(fg.size[::-1])
    if top > 0: mk = np.minimum(mk, yy / fe)
    if fg.width < W: mk = np.minimum(mk, np.minimum(xx, fg.width - 1 - xx) / fe)
    m = Image.fromarray((np.clip(mk, 0, 1) * 255).astype(np.uint8))
    out = bg.copy(); out.paste(fg, ((W - fg.width) // 2, top), m)
    return out

def titulo(base, y, linhas, size, pill_size):
    W, H = base.size
    base = base.convert("RGBA")
    d = ImageDraw.Draw(base)
    for ln in linhas:
        f = ImageFont.truetype(F, size)
        x = (W - d.textlength(ln, font=f)) / 2
        sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(sh).text((x + 7, y + 11), ln, font=f, fill=(0, 0, 0, 160), stroke_width=int(size * 0.07), stroke_fill=(0, 0, 0, 160))
        base = Image.alpha_composite(base, sh.filter(ImageFilter.GaussianBlur(9)))
        d = ImageDraw.Draw(base)
        d.text((x, y), ln, font=f, fill=MOST, stroke_width=int(size * 0.07), stroke_fill=ESCURO)
        y += int(size * 0.98)
    f2 = ImageFont.truetype(F, pill_size)
    txt = "A TURMA GANHOU VIDA"
    tw = d.textlength(txt, font=f2); ph = int(pill_size * 1.75); pw = tw + int(pill_size * 1.4)
    px, py = (W - pw) / 2, y + int(pill_size * 0.35)
    d.rounded_rectangle((px, py, px + pw, py + ph), radius=int(pill_size * 0.45), fill=MARROM + (245,), outline=MOST, width=max(5, pill_size // 8))
    d.text((W / 2, py + ph / 2), txt, font=f2, fill=CREME, anchor="mm")
    return base.convert("RGB")

# 9:16 — turma inteira (chapéu do Lauro ~600 px, pés antes do fim), topo vira céu desfocado
c = compor(1080, 1920, 1.0, TOP916)
titulo(c, 70, ["BAH TU", "SABIA"], 180, 56).save(f"{OUTDIR}/capa-reels-9x16.jpg", quality=95)
# 4:5 — largura cheia (sem emenda nas laterais): do chapéu do Lauro até o Cusco
c = compor(1080, 1350, 1.0, TOP45)
titulo(c, 34, ["BAH TU SABIA"], 118, 46).save(f"{OUTDIR}/capa-feed-4x5.jpg", quality=95)
print("ok", im.size)
