"""Pôster que "gruda" na parede no momento certo, acompanhando a câmera.

- rastreia o quadro da parede (mesmo método do quadro_na_parede.py) para saber onde está a parede em cada quadro;
- no instante T0 o pôster entra voando (grande e girado), bate na parede com quique e som de "plaft";
- fica torto, com fitas adesivas e sombra, e segue o movimento da câmera até o fim.
Uso: python3 poster_na_parede.py <video.mp4> <imagem> <saida.mp4> <frame_ref> <x> <y> <w> <h> <T0>
"""
import sys, subprocess, math
import cv2, numpy as np

VID, IMG, OUT = sys.argv[1:4]
REF, X, Y, Wc, Hc = map(int, sys.argv[4:9])
T0 = float(sys.argv[9])
PAD, OK, HOLD = 22, 0.65, 40
SCALE = 1.18          # pôster um pouco maior que a tela do quadro (cobre a moldura)
ANG = -4.0            # inclinação final (graus)
FLY = 0.35            # duração do voo até a parede (s)
SR = 48000

cap = cv2.VideoCapture(VID); frames = []
while True:
    ok, f = cap.read()
    if not ok: break
    frames.append(f)
H, W = frames[0].shape[:2]; fps = cap.get(cv2.CAP_PROP_FPS) or 24
g = lambda im: cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
tpl = frames[REF][Y - PAD:Y + Hc + PAD, X - PAD:X + Wc + PAD]

# --- rastreio do quadro (só a partir de um pouco antes de T0)
start = max(0, int((T0 - 1.0) * fps))
sc = np.zeros(len(frames)); pos = np.zeros((len(frames), 3)); prev = None
for i in range(start, len(frames)):
    best = (-1, None)
    for s in np.linspace(0.8, 1.25, 10):
        t = cv2.resize(tpl, None, fx=s, fy=s)
        r = cv2.matchTemplate(g(frames[i]), g(t), cv2.TM_CCOEFF_NORMED)
        if prev is not None:
            yy, xx = np.mgrid[0:r.shape[0], 0:r.shape[1]]
            r = r - 0.0005 * np.hypot(xx - prev[0], yy - prev[1])
        _, mx, _, loc = cv2.minMaxLoc(r)
        if mx > best[0]: best = (mx, (loc[0], loc[1], s))
    sc[i] = best[0]; pos[i] = best[1]
    if best[0] > OK: prev = best[1]
use = sc > OK; sm = pos.copy()
for i in range(len(pos)):
    a, b = max(0, i - 3), min(len(pos), i + 4)
    ok = use[a:b]
    if ok.any(): sm[i] = pos[a:b][ok].mean(axis=0)
last = -999
for i in range(len(sc)):
    if sc[i] > OK: last = i
    elif last >= 0 and i - last <= HOLD: use[i] = True; sm[i] = sm[last]

# --- pôster: imagem com borda branca, fitas adesivas
img = cv2.imread(IMG)
def poster(w, h):
    s = max(w / img.shape[1], h / img.shape[0])
    r = cv2.resize(img, (int(img.shape[1] * s) + 1, int(img.shape[0] * s) + 1), interpolation=cv2.INTER_AREA)
    y0 = (r.shape[0] - h) // 2; x0 = (r.shape[1] - w) // 2
    pic = r[y0:y0 + h, x0:x0 + w]
    b = max(4, int(w * 0.05))
    p = np.full((h + 2 * b, w + 2 * b, 3), (238, 244, 247), np.uint8)   # papel branco-creme
    p[b:b + h, b:b + w] = pic
    a = np.full(p.shape[:2], 255, np.uint8)
    # fitas adesivas nos cantos de cima
    tw, th = int(p.shape[1] * 0.38), max(6, int(p.shape[1] * 0.12))
    for cx, ang in ((int(p.shape[1] * 0.12), 35), (int(p.shape[1] * 0.88), -35)):
        tape = np.zeros_like(a); box = cv2.boxPoints(((cx, int(b * 0.6)), (tw, th), ang)).astype(np.int32)
        cv2.fillPoly(tape, [box], 170)
        p = np.where(tape[..., None] > 0, (p * 0.45 + np.array((175, 220, 235)) * 0.55).astype(np.uint8), p)
        a = np.maximum(a, tape)
    return p, a

def place(f, p, a, cx, cy, scale, ang, alpha=1.0):
    """desenha o pôster (com sombra) centrado em cx,cy com escala e rotação."""
    hp, wp = p.shape[:2]
    M = cv2.getRotationMatrix2D((wp / 2, hp / 2), ang, scale)
    M[0, 2] += cx - wp / 2; M[1, 2] += cy - hp / 2
    warped = cv2.warpAffine(p, M, (W, H), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0))
    am = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_LINEAR, borderValue=0).astype(float) / 255 * alpha
    sh = cv2.GaussianBlur(np.roll(np.roll(am, int(8 * scale), 0), int(5 * scale), 1), (0, 0), 6 * scale) * 0.45
    out = f.astype(float) * (1 - sh[..., None])
    out = out * (1 - am[..., None]) + warped.astype(float) * am[..., None]
    return out.clip(0, 255).astype(np.uint8)

def ease_back(x, s=1.7):
    x -= 1; return x * x * ((s + 1) * x + s) + 1

writer = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-",
                           "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-pix_fmt", "yuv420p", OUT + ".video.mp4"], stdin=subprocess.PIPE)
PW, PH = int(Wc * SCALE), int(Hc * SCALE)
P, A = poster(PW, PH)
land_frame = None
for i, f in enumerate(frames):
    t = i / fps
    if t >= T0 and use[i]:
        lx, ly, s = sm[i]
        cx = lx + (PAD + Wc / 2) * s; cy = ly + (PAD + Hc / 2) * s
        u = (t - T0) / FLY
        if u < 1:      # voando até a parede
            e = ease_back(min(max(u, 0), 1))
            sc_ = s * (2.6 - 1.6 * e); ang = ANG - 22 * (1 - e)
            cx_ = cx + (360 - cx) * (1 - e) * 0.6; cy_ = cy + (420 - cy) * (1 - e) * 0.6
            f = place(f, P, A, cx_, cy_, sc_, ang, min(1, u * 3))
        else:          # grudado, com um pequeno "squash" logo depois de bater
            if land_frame is None: land_frame = i
            q = (t - T0 - FLY) / 0.18
            sq = 1 + 0.06 * math.sin(min(q, 1) * math.pi) if q < 1 else 1
            f = place(f, P, A, cx, cy, s * sq, ANG)
    writer.stdin.write(f.tobytes())
writer.stdin.close(); writer.wait()

# --- som de "plaft" na batida + áudio original
dur = len(frames) / fps
n = int(dur * SR); au = np.zeros(n)
t_hit = T0 + FLY * 0.85; h0 = int(t_hit * SR); L = int(0.25 * SR)
rng = np.random.default_rng(3); tt = np.arange(L) / SR
noise = rng.standard_normal(L)
lp = np.zeros(L); acc = 0
for k in range(L): acc += 0.25 * (noise[k] - acc); lp[k] = acc
plaft = (lp * np.exp(-tt * 28) * 1.6 + 0.6 * np.sin(2 * np.pi * 120 * tt) * np.exp(-tt * 30))
au[h0:h0 + L] += plaft[:max(0, n - h0)]
au = np.clip(au, -1, 1)
pcm = (np.repeat(au[:, None], 2, axis=1) * 32767).astype("<i2").tobytes()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", OUT + ".plaft.wav"], input=pcm, check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", OUT + ".video.mp4", "-i", VID, "-i", OUT + ".plaft.wav", "-filter_complex",
                "[1:a]aresample=48000[o];[o][2:a]amix=inputs=2:normalize=0:duration=first[a]", "-map", "0:v", "-map", "[a]",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", OUT], check=True)
print("pôster grudou no quadro", land_frame, f"({land_frame / fps:.2f}s)" if land_frame else "")
