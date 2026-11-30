"""Animação "Seguir": cartão do canal com botão que é tocado e vira "SEGUINDO ✓".
Gera um vídeo com transparência (qtrle) para sobrepor ao teaser.
Uso: python3 animacao_seguir.py <selo.jpg> <saida.mov> [duracao]
"""
import sys, math, subprocess, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

SELO, OUT = sys.argv[1], sys.argv[2]
D = float(sys.argv[3]) if len(sys.argv) > 3 else 3.5
FPS, W, H = 24, 720, 1280
F = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
FB = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"
MOST, MARROM, CREME, ESCURO = (217, 160, 33), (74, 46, 31), (244, 239, 230), (43, 26, 16)
CX, CY, CW, CH = 360, 128, 650, 170           # cartão centrado no topo (acima do chapéu do Lauro)
T_TAP = 1.25                                    # instante do toque

# foto de perfil: o selo do Cusco, sem o verde, recortado em círculo
s = np.asarray(Image.open(SELO).convert("RGB")).astype(float)
spill = s[..., 1] - np.maximum(s[..., 0], s[..., 2])
alpha = np.clip(1 - (spill - 40) / 60, 0, 1)
selo = Image.fromarray(np.dstack([s, alpha * 255]).clip(0, 255).astype(np.uint8), "RGBA")
selo = selo.crop(selo.getbbox())
side = min(selo.size); selo = selo.crop((0, 0, side, side))
AV = 118
av = selo.resize((AV, AV), Image.LANCZOS)
ring = Image.new("RGBA", (AV + 12, AV + 12), (0, 0, 0, 0))
ImageDraw.Draw(ring).ellipse((0, 0, AV + 11, AV + 11), fill=MOST + (255,))
mask = Image.new("L", (AV, AV), 0); ImageDraw.Draw(mask).ellipse((0, 0, AV - 1, AV - 1), fill=255)
inner = Image.new("RGBA", (AV, AV), CREME + (255,)); inner.alpha_composite(av)
ring.paste(inner, (6, 6), mask)

def ease_back(x, k=1.8):
    x -= 1; return x * x * ((k + 1) * x + k) + 1

def card_image(u_tap):
    """cartão inteiro (antes/depois do toque). u_tap: 0 = SEGUIR, 1 = SEGUINDO."""
    c = Image.new("RGBA", (CW + 40, CH + 40), (0, 0, 0, 0))
    sh = Image.new("RGBA", c.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((26, 30, CW + 26, CH + 30), 34, fill=(0, 0, 0, 120))
    c.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)))
    d = ImageDraw.Draw(c)
    d.rounded_rectangle((20, 20, CW + 20, CH + 20), 34, fill=MARROM + (240,), outline=MOST, width=6)
    c.alpha_composite(ring, (40, 20 + (CH - AV - 12) // 2))
    d.text((190, 62), "Bah tu sabia", font=ImageFont.truetype(F, 46), fill=CREME)
    d.text((192, 118), "curiosidades gaúchas", font=ImageFont.truetype(FB, 27), fill=MOST)
    return c

def button(state, press):
    """botão SEGUIR / SEGUINDO ✓ com 'afundar' no toque."""
    bw, bh = 196, 74
    b = Image.new("RGBA", (bw + 10, bh + 10), (0, 0, 0, 0)); d = ImageDraw.Draw(b)
    if state == 0:
        d.rounded_rectangle((5, 5, bw + 5, bh + 5), 37, fill=MOST, outline=ESCURO, width=4)
        d.text((bw / 2 + 5, bh / 2 + 5), "SEGUIR", font=ImageFont.truetype(F, 34), fill=ESCURO, anchor="mm")
    else:
        d.rounded_rectangle((5, 5, bw + 5, bh + 5), 37, fill=CREME, outline=MOST, width=4)
        d.text((bw / 2 + 5, bh / 2 + 5), "SEGUINDO ✓", font=ImageFont.truetype(F, 28), fill=MARROM, anchor="mm")
    if press != 1: b = b.resize((int(b.width * press), int(b.height * press)), Image.LANCZOS)
    return b

def finger(scale=1.0):
    """'dedo' de toque: círculo branco com contorno (como o indicador de toque do celular)."""
    r = int(34 * scale); im = Image.new("RGBA", (2 * r + 8, 2 * r + 8), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse((4, 4, 2 * r + 4, 2 * r + 4), fill=(255, 255, 255, 215), outline=(60, 40, 20, 200), width=4)
    return im

BX, BY = CX - CW // 2 + CW - 120, CY             # centro do botão
rng = np.random.default_rng(5)
confetti = [(rng.uniform(0, 2 * math.pi), rng.uniform(220, 520), rng.choice([0, 1, 2])) for _ in range(26)]
cols = [MOST, CREME, (226, 98, 60)]

tmp = tempfile.mkdtemp()
N = int(D * FPS)
for i in range(N):
    t = i / FPS
    fr = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    # entrada (0–0.35 s) e saída (últimos 0.25 s)
    e = ease_back(min(t / 0.35, 1)) if t < 0.35 else 1.0
    out = max(0.0, (t - (D - 0.25)) / 0.25)
    state = 1 if t >= T_TAP + 0.05 else 0
    card = card_image(state)
    btn = button(state, 0.9 if T_TAP <= t < T_TAP + 0.12 else 1.0)
    card.alpha_composite(btn, (BX - (CX - CW // 2 - 20) - btn.width // 2, BY - (CY - CH // 2 - 20) - btn.height // 2))
    sc = 0.6 + 0.4 * e
    cw, ch = int(card.width * sc), int(card.height * sc)
    card = card.resize((cw, ch), Image.LANCZOS)
    if out > 0:
        a = card.getchannel("A").point(lambda v: int(v * (1 - out))); card.putalpha(a)
    fr.alpha_composite(card, (CX - cw // 2, CY - ch // 2))
    # dedo: entra de baixo à direita, toca, sai
    if 0.55 <= t < T_TAP + 0.45:
        if t < T_TAP:
            u = (t - 0.55) / (T_TAP - 0.55); u = 1 - (1 - u) ** 3
            fx, fy, fs = BX + 170 * (1 - u), BY + 260 * (1 - u), 1.0
        else:
            u = (t - T_TAP) / 0.45
            fx, fy, fs = BX + 60 * u, BY + 90 * u, 0.85 if t < T_TAP + 0.12 else 1.0
        fg = finger(fs)
        if t >= T_TAP + 0.25: fg.putalpha(fg.getchannel("A").point(lambda v: int(v * max(0, 1 - (t - T_TAP - 0.25) / 0.2))))
        fr.alpha_composite(fg, (int(fx - fg.width / 2), int(fy - fg.height / 2)))
    # onda do toque e confetes
    if T_TAP <= t < T_TAP + 0.5:
        u = (t - T_TAP) / 0.5; r = int(40 + 110 * u)
        rg = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(rg).ellipse((BX - r, BY - r, BX + r, BY + r), outline=MOST + (int(220 * (1 - u)),), width=6)
        fr.alpha_composite(rg)
    if T_TAP <= t < T_TAP + 0.9:
        u = (t - T_TAP) / 0.9
        d = ImageDraw.Draw(fr)
        for ang, sp, c in confetti:
            x = BX + math.cos(ang) * sp * u; y = BY + math.sin(ang) * sp * u + 260 * u * u
            rr = 7 * (1 - u) + 2
            d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=cols[c] + (int(255 * (1 - u)),))
    fr.save(f"{tmp}/f{i:04d}.png")

subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", f"{tmp}/f%04d.png", "-c:v", "qtrle", "-pix_fmt", "argb", OUT], check=True)
subprocess.run(["rm", "-rf", tmp])
print("ok", OUT, f"{D}s, toque em {T_TAP}s")
