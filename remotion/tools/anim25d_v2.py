"""Clipe "Céu, Sol, Sul" · versão 2 animada sem IA, música inteira, com CADA PERSONAGEM se mexendo por conta própria.

Usa os rótulos de tools/separa_personagens.py (cNN_rot.png: 1..N = um personagem ou pedaço). Cada rótulo ganha um
movimento próprio (fase, balanço, respiração, pulo no ritmo, cabeça que acompanha) e os movimentos são misturados
num campo de deslocamento suave (pesos borrados), pra duas figuras encostadas não rasgarem na emenda.
Fundo: buraco tapado (inpaint) + capim no vento. Câmera: zoom lento, direção alternada por cena.

Uso: python3 tools/anim25d_v2.py saida.mp4 [--de SEG] [--ate SEG]
"""
import sys, json, subprocess, math
import numpy as np, cv2

W, H, FPS = 1080, 1920, 30
TL = json.load(open('src/data/m01/timeline.json'))
LET = json.load(open('src/data/m01/letra.json'))
BEATS = np.array(TL['beats'])
DUR = TL['dur'] + 0.3
XF = 0.35


def palavra(txt, depois):
    for v in LET:
        for l in v['l']:
            for w in l:
                if w['s'] >= depois - 0.05 and w['w'].lower().replace(',', '').replace('.', '') == txt:
                    return w['s']
    return depois


CEU, AMOR1, HORIZ, AMOR2 = palavra('céu', 41), palavra('amor', 47), palavra('horizontes', 73), palavra('amor', 113)
CENAS = [(0, 0), (6.75, 1), (13.05, 2), (19.9, 3), (26.0, 4), (32.6, 5), (41.1, 6), (CEU - 0.15, 7), (47.1, 8), (AMOR1 - 0.4, 9),
         (53.1, 10), (60.2, 9), (66.3, 10), (72.9, 11), (HORIZ - 0.2, 12), (79.9, 13), (86.1, 14), (93.1, 7), (99.2, 5),
         (107.07, 15), (113.3, 8), (AMOR2 - 0.4, 9), (120.1, 6), (126.2, 10), (133.2, 15)]
MODO = {0: 'walk', 1: 'walk', 2: 'hop', 3: 'calm', 4: 'sway', 5: 'calm', 6: 'hop', 7: 'calm', 8: 'sway', 9: 'sway',
        10: 'dance', 11: 'hop', 12: 'calm', 13: 'calm', 14: 'hop', 15: 'dance'}


def beat_ph(t):
    i = max(0, np.searchsorted(BEATS, t, side='right') - 1)
    a = BEATS[i]; b = BEATS[i + 1] if i + 1 < len(BEATS) else a + 0.536
    return i, (0.0 if t < a else min(1.0, (t - a) / (b - a)))


class Cena:
    def __init__(self, n):
        nome = f'c{n:02d}'
        img = cv2.imread(f'public/img/musica01/{nome}.jpg')
        m = cv2.imread(f'public/img/musica01/camadas/{nome}_mask.png', cv2.IMREAD_GRAYSCALE)
        rot = cv2.imread(f'public/img/musica01/camadas/{nome}_rot.png', cv2.IMREAD_GRAYSCALE)
        self.h, self.w = img.shape[:2]
        self.modo = MODO[n]
        hole = (cv2.dilate((m > 40).astype(np.uint8), np.ones((31, 31), np.uint8)) > 0).astype(np.uint8)
        sm = cv2.resize(img, (self.w // 3, self.h // 3), interpolation=cv2.INTER_AREA)
        hs = cv2.resize(hole, (self.w // 3, self.h // 3), interpolation=cv2.INTER_NEAREST)
        inp = cv2.inpaint(sm, hs * 255, 9, cv2.INPAINT_TELEA)
        inp = cv2.GaussianBlur(cv2.resize(inp, (self.w, self.h), interpolation=cv2.INTER_CUBIC), (9, 9), 0)
        hb = cv2.GaussianBlur(hole.astype(np.float32), (31, 31), 0)[..., None]
        self.bg = (img * (1 - hb) + inp * hb).astype(np.float32)
        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        verde = ((hsv[..., 0] > 28) & (hsv[..., 0] < 90) & (hsv[..., 1] > 60)).astype(np.float32)
        yy = np.linspace(0, 1, self.h)[:, None]
        self.vento = (cv2.GaussianBlur(verde, (21, 21), 0) * np.clip((yy - 0.45) / 0.4, 0, 1) ** 1.3 * (1 - hb[..., 0])).astype(np.float32)
        self.fg = img.astype(np.float32)
        self.alpha = (m.astype(np.float32) / 255)
        # cada rótulo: caixa, pés, altura e peso borrado (pra misturar os movimentos sem rasgar)
        self.lab = []
        ids = [i for i in np.unique(rot) if i > 0]
        acc = np.zeros((self.h, self.w), np.float32)
        for j, i in enumerate(ids):
            mk = (rot == i).astype(np.float32)
            ys, xs = np.where(mk > 0)
            if len(xs) < 800: continue
            wgt = cv2.GaussianBlur(mk, (0, 0), 18)
            acc += wgt
            hgt = ys.max() - ys.min() + 1
            self.lab.append(dict(w=wgt, pes=float(ys.max()), alt=float(hgt), cx=float(xs.mean()), j=j,
                                 peq=hgt < 0.16 * self.h, x0=max(0, xs.min() - 60), x1=min(self.w, xs.max() + 60),
                                 y0=max(0, ys.min() - 80), y1=min(self.h, ys.max() + 60)))
        self.acc = np.maximum(acc, 1e-3)
        self.gx, self.gy = np.meshgrid(np.arange(self.w, dtype=np.float32), np.arange(self.h, dtype=np.float32))
        self.n = n

    def campo(self, t):
        dx = np.zeros((self.h, self.w), np.float32); dy = np.zeros_like(dx)
        bi, bp = beat_ph(t)
        for L in self.lab:
            y0, y1, x0, x1 = L['y0'], L['y1'], L['x0'], L['x1']
            gy = self.gy[y0:y1, x0:x1]
            sobe = np.clip((L['pes'] - gy) / L['alt'], 0, 1.3)
            fase = L['j'] * 1.37 + L['cx'] / self.w * 2.0
            par = (bi // 2 + L['j']) % 2 == 0  # personagens alternam a batida: não pulam todos juntos
            amp = 0.6 if self.modo == 'calm' else 1.0
            bal = amp * (5 * math.sin(t * (0.8 + 0.12 * (L['j'] % 3)) + fase))
            resp = 0.007 * math.sin(t * 1.3 + fase)
            pulo = 0.0
            bp2 = ((bi % 2) + bp) / 2  # meio passo por batida: tudo mais lento
            if self.modo == 'walk': pulo = 5 * abs(math.sin(math.pi * bp2))
            if self.modo == 'hop': pulo = (11 if par else 6) * math.sin(math.pi * bp2) ** 2
            if self.modo == 'dance':
                bal += 6 * math.sin(math.pi * (bi + bp) / 2 + fase)
                pulo = (8 if par else 4) * math.sin(math.pi * bp2) ** 2
            if self.modo == 'sway': pulo = 3 * math.sin(math.pi * bp2) ** 2
            if L['peq']:  # bicho pequeno (o Cusco, pássaros): quica mais rápido
                pulo = 7 * abs(math.sin(math.pi * (bi + bp))) * (0.4 if self.modo == 'calm' else 1)
                bal *= 0.5
            cabeca = np.clip((sobe - 0.7) / 0.3, 0, 1) * 3 * math.sin(math.pi * (bi + bp) * 0.25 + fase)  # a cabeça acompanha o ritmo
            ldx = bal * sobe ** 2 + cabeca
            ldy = -(L['pes'] - gy) * resp - pulo * (1 - 0.15 * sobe)
            wgt = L['w'][y0:y1, x0:x1]
            dx[y0:y1, x0:x1] += ldx * wgt
            dy[y0:y1, x0:x1] += ldy * wgt
        return dx / self.acc, dy / self.acc

    def quadro(self, t, lt, dur, idx):
        k = lt / max(dur, 1)
        vdx = (np.sin(t * 1.4 + self.gy * 0.012 + self.gx * 0.004) * 4 + np.sin(t * 2.3 + self.gx * 0.02) * 1.5) * self.vento
        bg = cv2.remap(self.bg, (self.gx + vdx).astype(np.float32), self.gy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        dx, dy = self.campo(t)
        mx, my = (self.gx - dx).astype(np.float32), (self.gy - dy).astype(np.float32)
        fg = cv2.remap(self.fg, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        a = cv2.remap(self.alpha, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)[..., None]
        out = bg * (1 - a) + fg * a
        d = idx % 4
        z0, z1 = (1.15, 1.03) if d % 2 else (1.03, 1.15)
        e = 0.5 - 0.5 * math.cos(math.pi * k)
        z = z0 + (z1 - z0) * e
        cx = self.w / 2 + (1 if d < 2 else -1) * 28 * (e - 0.5)
        cy = self.h / 2 + (1 if d in (1, 2) else -1) * 30 * (e - 0.5)
        s = z * W / self.w
        M = np.float32([[s, 0, W / 2 - cx * s], [0, s, H / 2 - cy * s]])
        return cv2.warpAffine(out, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


def main():
    saida = sys.argv[1]
    de = float(sys.argv[sys.argv.index('--de') + 1]) if '--de' in sys.argv else 0
    ate = float(sys.argv[sys.argv.index('--ate') + 1]) if '--ate' in sys.argv else DUR
    cache = {}

    def cena(n):
        if n not in cache:
            if len(cache) >= 3: cache.pop(next(iter(cache)))
            cache[n] = Cena(n)
        return cache[n]

    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                           '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', saida], stdin=subprocess.PIPE)
    f0, f1 = int(round(de * FPS)), int(round(ate * FPS))
    for f in range(f0, f1):
        t = f / FPS
        i = max(j for j, c in enumerate(CENAS) if c[0] <= t + 1e-6)
        a, n = CENAS[i]; b = CENAS[i + 1][0] if i + 1 < len(CENAS) else DUR
        fr = cena(n).quadro(t, t - a, b - a, i)
        if i > 0 and t - a < XF:
            pa, pn = CENAS[i - 1]
            prev = cena(pn).quadro(t, t - pa, a - pa, i - 1)
            k = (t - a) / XF
            fr = prev * (1 - k) + fr * k
        ff.stdin.write(np.clip(fr, 0, 255).astype(np.uint8).tobytes())
        if f % 150 == 0: print('quadro', f, '/', f1, flush=True)
    ff.stdin.close(); ff.wait()


if __name__ == '__main__':
    main()
