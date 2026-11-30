"""Coloca uma imagem dentro do quadro em branco da parede do galpão, acompanhando a câmera.

- rastreia o quadro (com a moldura) em cada quadro do vídeo, por template matching em várias escalas;
- suaviza a posição no tempo;
- a imagem só substitui os pixels creme da tela: o que passar na frente (mão, cuia, orelha do Cusco) fica por cima.
Uso: python3 quadro_na_parede.py <video.mp4> <imagem> <saida.mp4> <frame_ref> <x> <y> <w> <h>
     (frame_ref e x,y,w,h: um quadro em que a tela aparece limpa e o retângulo da tela nele)
"""
import sys, subprocess
import cv2, numpy as np

VID, IMG, OUT = sys.argv[1:4]
REF, X, Y, Wc, Hc = map(int, sys.argv[4:9])
PAD = 22                                  # moldura de madeira em volta da tela entra no modelo
OK = 0.65                                 # nota mínima para confiar na posição encontrada
HOLD = 20                                 # quadros em que mantém a última posição boa (quando algo tampa o quadro)

cap = cv2.VideoCapture(VID)
frames = []
while True:
    ok, f = cap.read()
    if not ok: break
    frames.append(f)
H, W = frames[0].shape[:2]
fps = cap.get(cv2.CAP_PROP_FPS) or 24

ref = frames[REF]
tpl = ref[Y - PAD:Y + Hc + PAD, X - PAD:X + Wc + PAD]
g = lambda im: cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)

# 1) rastreio
track = []
prev = None
for i, f in enumerate(frames):
    best = (-1, None)
    for s in np.linspace(0.8, 1.25, 10):
        t = cv2.resize(tpl, None, fx=s, fy=s)
        if t.shape[0] >= H or t.shape[1] >= W: continue
        r = cv2.matchTemplate(g(f), g(t), cv2.TM_CCOEFF_NORMED)
        if prev is not None:                       # procura perto da posição anterior
            px, py, ps = prev
            yy, xx = np.mgrid[0:r.shape[0], 0:r.shape[1]]
            r = r - 0.0005 * np.hypot(xx - px, yy - py)
        _, mx, _, loc = cv2.minMaxLoc(r)
        if mx > best[0]: best = (mx, (loc[0], loc[1], s))
    score, (lx, ly, s) = best
    track.append((score, lx, ly, s))
    if score > OK: prev = (lx, ly, s)

sc = np.array([t[0] for t in track])
pos = np.array([[t[1], t[2], t[3]] for t in track], float)
k = 7                                               # suavização (média móvel)
sm = pos.copy()
for i in range(len(pos)):
    a, b = max(0, i - k // 2), min(len(pos), i + k // 2 + 1)
    ok = sc[a:b] > OK
    if ok.any(): sm[i] = pos[a:b][ok].mean(axis=0)
# mantém a última posição boa por alguns quadros quando o quadro é tampado
use = sc > OK
last = -999
for i in range(len(sc)):
    if use[i]: last = i
    elif i - last <= HOLD and last >= 0: use[i] = True; sm[i] = sm[last]
nxt = 10**9                                         # e também para trás (logo antes de o quadro ser achado)
for i in range(len(sc) - 1, -1, -1):
    if sc[i] > OK: nxt = i
    elif not use[i] and nxt - i <= HOLD: use[i] = True; sm[i] = sm[nxt]

# 2) imagem a inserir: recorte "cover" na proporção da tela, tom levemente quente
img = cv2.imread(IMG)
def cover(im, w, h):
    s = max(w / im.shape[1], h / im.shape[0])
    r = cv2.resize(im, (int(im.shape[1] * s) + 1, int(im.shape[0] * s) + 1), interpolation=cv2.INTER_AREA)
    y0 = (r.shape[0] - h) // 2; x0 = (r.shape[1] - w) // 2
    return r[y0:y0 + h, x0:x0 + w]

out = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-",
                        "-i", VID, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-crf", "14", "-preset", "fast",
                        "-pix_fmt", "yuv420p", "-c:a", "copy", "-shortest", OUT], stdin=subprocess.PIPE)
ins = 0
for i, f in enumerate(frames):
    f = f.copy()
    if use[i]:
        lx, ly, s = sm[i]
        x0 = int(round(lx + PAD * s)); y0 = int(round(ly + PAD * s))
        w = int(round(Wc * s)); h = int(round(Hc * s))
        x1, y1 = min(W, x0 + w), min(H, y0 + h)
        if x1 - x0 > 10 and y1 - y0 > 10:
            roi = f[y0:y1, x0:x1]
            hsv = cv2.cvtColor(roi, cv2.COLOR_BGR2HSV)
            m = cv2.inRange(hsv, (10, 55, 205), (22, 130, 255))           # pixels da tela creme
            m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
            m = cv2.GaussianBlur(m, (3, 3), 0).astype(float)[..., None] / 255
            pic = cover(img, w, h)[:y1 - y0, :x1 - x0]
            # leve sombra interna para parecer quadro pendurado
            vg = np.ones(pic.shape[:2], float)
            e = max(3, int(min(pic.shape[:2]) * 0.06))
            for j in range(e):
                v = 0.75 + 0.25 * j / e
                vg[j, :] *= v; vg[-1 - j, :] *= v; vg[:, j] *= v; vg[:, -1 - j] *= v
            pic = (pic * vg[..., None]).astype(np.uint8)
            f[y0:y1, x0:x1] = (roi * (1 - m) + pic * m).astype(np.uint8)
            ins += 1
    out.stdin.write(f.tobytes())
out.stdin.close(); out.wait()
print(f"quadros com a imagem: {ins}/{len(frames)}  (score médio {sc[sc>OK].mean():.2f})")
first = next((i for i in range(len(sc)) if use[i]), None)
print("primeiro quadro com a tela:", first, f"({first / fps:.2f}s)" if first is not None else "")
