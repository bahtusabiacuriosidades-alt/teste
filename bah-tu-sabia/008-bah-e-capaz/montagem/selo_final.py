"""Final "Aprovado pelo Cusco": o selo em HD carimba a tela sobre o último quadro do clipe.

Uso: python3 selo_final.py <selo_verde.png|jpg> <ultimo_quadro.png> <saida.mov> [duracao]
- recorta o fundo verde do selo (com remoção do reflexo verde nas bordas);
- o selo entra grande e girado, bate no centro com quique, tremor e flash;
- brilho dourado passa pelo selo; fundo escurece um pouco; fade no fim;
- gera também o som: "tum" do carimbo + "plim" do brilho.
"""
import sys, math, subprocess, os, tempfile
import numpy as np
from PIL import Image, ImageFilter, ImageDraw, ImageEnhance

SEAL, BG, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
DUR = float(sys.argv[4]) if len(sys.argv) > 4 else 3.4
FPS, W, H = 24, 720, 1280
CX, CY = 360, 610          # centro do selo na tela
SEAL_W = 700               # largura final da imagem do selo
T_IN, T_HIT = 0.0, 0.30    # selo começa a cair e bate
SR = 48000

# ---------- recorte do verde ----------
s = np.asarray(Image.open(SEAL).convert("RGB")).astype(np.float32)
r, g, b = s[..., 0], s[..., 1], s[..., 2]
spill = g - np.maximum(r, b)
alpha = np.clip(1.0 - (spill - 40) / 60.0, 0, 1)          # verde forte -> transparente
g2 = np.where(spill > 0, np.maximum(r, b) + spill * 0.15, g)  # tira o reflexo verde
rgba = np.dstack([r, g2, b, alpha * 255]).clip(0, 255).astype(np.uint8)
seal = Image.fromarray(rgba, "RGBA")
seal = seal.crop(seal.getbbox())
k = SEAL_W / seal.width
seal = seal.resize((SEAL_W, int(seal.height * k)), Image.LANCZOS)
sw, sh = seal.size
# centro do círculo do selo (a fita fica embaixo): ~44% da altura
seal_cy = int(sh * 0.43)

# sombra do selo
shadow = Image.new("RGBA", seal.size, (0, 0, 0, 0))
shadow.putalpha(seal.getchannel("A").point(lambda a: int(a * 0.55)))
shadow = shadow.filter(ImageFilter.GaussianBlur(18))

bg0 = Image.open(BG).convert("RGB").resize((W, H), Image.LANCZOS)

def ease_out_back(x, s=1.9):
    x -= 1
    return x * x * ((s + 1) * x + s) + 1

frames = int(DUR * FPS)
tmp = tempfile.mkdtemp()
for i in range(frames):
    t = i / FPS
    # fundo: zoom lento, tremor no impacto, escurece e desfoca de leve depois do carimbo
    z = 1 + 0.04 * t / DUR
    shake = 0
    if T_HIT <= t < T_HIT + 0.18:
        shake = int(10 * math.sin((t - T_HIT) * 90) * (1 - (t - T_HIT) / 0.18))
    bgw, bgh = int(W * z), int(H * z)
    bg = bg0.resize((bgw, bgh), Image.LANCZOS).crop(((bgw - W) // 2, int((bgh - H) * CY / H), (bgw - W) // 2 + W, int((bgh - H) * CY / H) + H))
    dk = min(max((t - T_HIT) / 0.4, 0), 1)
    if dk > 0:
        bg = ImageEnhance.Brightness(bg).enhance(1 - 0.35 * dk)
        bg = bg.filter(ImageFilter.GaussianBlur(3 * dk))
    frame = bg.convert("RGBA")

    # selo: cai grande e girado, bate com quique
    if t >= T_IN:
        p = min((t - T_IN) / (T_HIT - T_IN), 1)
        if t < T_HIT:
            sc = 2.4 - 1.4 * (p ** 2); ang = -16 * (1 - p); op = min(p * 3, 1)
        else:
            q = min((t - T_HIT) / 0.35, 1)
            sc = 0.9 + 0.1 * ease_out_back(q); ang = 0; op = 1
        sc *= 1 + 0.015 * math.sin(max(t - T_HIT - 0.35, 0) * 3)   # respira
        nw, nh = max(1, int(sw * sc)), max(1, int(sh * sc))
        im = seal.resize((nw, nh), Image.BICUBIC).rotate(ang, resample=Image.BICUBIC, expand=True)
        sd = shadow.resize((nw, nh), Image.BICUBIC).rotate(ang, resample=Image.BICUBIC, expand=True)
        if op < 1:
            im.putalpha(im.getchannel("A").point(lambda a: int(a * op)))
        ox = CX + shake - im.width // 2
        oy = CY - int(seal_cy * sc) - (im.height - nh) // 2
        frame.alpha_composite(sd, (ox + 10, oy + 22))
        frame.alpha_composite(im, (ox, oy))

        # brilho dourado passando dentro do selo
        for t0, wid, a in ((T_HIT + 0.55, 90, 120), (T_HIT + 0.70, 34, 150), (T_HIT + 1.9, 70, 90)):
            u = (t - t0) / 0.6
            if 0 <= u <= 1:
                glow = Image.new("RGBA", im.size, (0, 0, 0, 0))
                d = ImageDraw.Draw(glow)
                x = -im.width * 0.5 + u * im.width * 2.0
                d.polygon([(x, -50), (x + wid, -50), (x + wid - im.height * 0.5, im.height + 50), (x - im.height * 0.5, im.height + 50)],
                          fill=(255, 248, 220, a))
                glow = glow.filter(ImageFilter.GaussianBlur(10))
                mask = im.getchannel("A")
                glow.putalpha(Image.fromarray(np.minimum(np.asarray(glow.getchannel("A")), np.asarray(mask))))
                frame.alpha_composite(glow, (ox, oy))

    # flash no impacto
    if T_HIT <= t < T_HIT + 0.12:
        fl = Image.new("RGBA", (W, H), (255, 245, 220, int(150 * (1 - (t - T_HIT) / 0.12))))
        frame.alpha_composite(fl)
    # fade final
    fo = min(max((t - (DUR - 0.5)) / 0.5, 0), 1)
    if fo > 0:
        frame = Image.blend(frame.convert("RGB"), Image.new("RGB", (W, H)), fo).convert("RGBA")
    frame.convert("RGB").save(f"{tmp}/f{i:04d}.png")

# ---------- som: "tum" do carimbo + "plim" ----------
n = int(DUR * SR); tt = np.arange(n) / SR; au = np.zeros(n)
h0 = int(T_HIT * SR); th = tt[h0:] - T_HIT
au[h0:] += 0.9 * np.sin(2 * np.pi * (55 + 60 * np.exp(-th * 25)) * th) * np.exp(-th * 9)       # tum grave
rng = np.random.default_rng(1)
au[h0:h0 + int(0.05 * SR)] += 0.35 * rng.standard_normal(int(0.05 * SR)) * np.exp(-np.arange(int(0.05 * SR)) / SR * 60)
for f0, dt in ((2093, 0.55), (2637, 0.62), (3136, 0.69)):                                       # plim do brilho
    s0 = int((T_HIT + dt) * SR); ts_ = tt[s0:] - (T_HIT + dt)
    au[s0:] += 0.12 * np.sin(2 * np.pi * f0 * ts_) * np.exp(-ts_ * 6)
au = np.clip(au, -1, 1)
pcm = (np.repeat(au[:, None], 2, axis=1) * 32767).astype("<i2").tobytes()
open(f"{tmp}/a.raw", "wb").write(pcm)

subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", f"{tmp}/f%04d.png",
                "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", f"{tmp}/a.raw",
                "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-pix_fmt", "yuv420p",
                "-c:a", "pcm_s16le", "-shortest", OUT], check=True)
subprocess.run(["rm", "-rf", tmp])
