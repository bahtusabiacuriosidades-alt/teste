"""Anima as ilustrações do clipe (versão 2) em 2,5D, sem IA e sem placa de vídeo.

Para cada cena: separa os personagens do fundo (máscara do rembg em public/img/musica01/camadas/cNN_mask.png),
tapa o buraco do fundo (inpaint), e a cada quadro:
  - fundo: zoom lento + capim balançando com o vento (deslocamento senoidal, mais forte embaixo);
  - cada personagem (componente da máscara) separado: respira, balança dobrando o corpo a partir dos pés,
    quica no ritmo da música (beats do timeline.json) e anda mais rápido que o fundo (paralaxe).
Uso: python3 tools/anim25d.py saida.mp4 "c00:0:6.75:walk" "c01:6.75:13.05:walk" "c02:13.05:19.9:hop"
"""
import sys, json, subprocess, math
import numpy as np, cv2

W, H, FPS = 1080, 1920, 30
TL = json.load(open('src/data/m01/timeline.json'))
BEATS = np.array(TL['beats'])
XF = 0.35  # crossfade entre cenas


def beat_ph(t):
    i = max(0, np.searchsorted(BEATS, t, side='right') - 1)
    a = BEATS[i]; b = BEATS[i + 1] if i + 1 < len(BEATS) else a + 0.534
    return 0.0 if t < a else min(1.0, (t - a) / (b - a))


class Cena:
    def __init__(self, nome, modo):
        img = cv2.imread(f'public/img/musica01/{nome}.jpg')
        m = cv2.imread(f'public/img/musica01/camadas/{nome}_mask.png', cv2.IMREAD_GRAYSCALE)
        self.h, self.w = img.shape[:2]
        self.modo = modo
        # fundo sem os personagens (inpaint em resolução menor, colado só no buraco)
        hole = (cv2.dilate((m > 40).astype(np.uint8), np.ones((25, 25), np.uint8)) > 0).astype(np.uint8)
        sm = cv2.resize(img, (self.w // 3, self.h // 3), interpolation=cv2.INTER_AREA)
        hs = cv2.resize(hole, (self.w // 3, self.h // 3), interpolation=cv2.INTER_NEAREST)
        inp = cv2.inpaint(sm, hs * 255, 9, cv2.INPAINT_TELEA)
        inp = cv2.GaussianBlur(cv2.resize(inp, (self.w, self.h), interpolation=cv2.INTER_CUBIC), (9, 9), 0)
        hb = cv2.GaussianBlur(hole.astype(np.float32), (31, 31), 0)[..., None]
        self.bg = (img * (1 - hb) + inp * hb).astype(np.float32)
        # vento: peso maior onde é verde (capim) e mais embaixo
        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        verde = ((hsv[..., 0] > 28) & (hsv[..., 0] < 90) & (hsv[..., 1] > 60)).astype(np.float32)
        yy = np.linspace(0, 1, self.h)[:, None]
        self.vento = (cv2.GaussianBlur(verde, (21, 21), 0) * np.clip((yy - 0.45) / 0.4, 0, 1) ** 1.3).astype(np.float32)
        # personagens: um por componente grande da máscara
        alpha = m.astype(np.float32) / 255
        n, lab, st, _ = cv2.connectedComponentsWithStats((m > 40).astype(np.uint8))
        self.pers = []
        for i in range(1, n):
            x, y, w, h, area = st[i]
            if area < 4000: continue
            pad = 60
            x0, y0, x1, y1 = max(0, x - pad), max(0, y - pad), min(self.w, x + w + pad), min(self.h, y + h + pad)
            a = alpha[y0:y1, x0:x1] * (cv2.dilate((lab[y0:y1, x0:x1] == i).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0)
            self.pers.append(dict(box=(x0, y0, x1, y1), rgb=img[y0:y1, x0:x1].astype(np.float32), a=a.astype(np.float32),
                                  pes=y + h - y0, alt=h, fase=(x / self.w) * 2.1 + i * 0.7))
        self.pers.sort(key=lambda p: p['box'][3])  # quem está mais embaixo fica na frente
        self.gx, self.gy = np.meshgrid(np.arange(self.w, dtype=np.float32), np.arange(self.h, dtype=np.float32))

    def quadro(self, t, lt, dur):
        k = lt / max(dur, 1)
        # fundo com vento
        dx = (np.sin(t * 2.4 + self.gy * 0.012 + self.gx * 0.004) * 7 + np.sin(t * 4.1 + self.gx * 0.02) * 3) * self.vento
        bg = cv2.remap(self.bg, (self.gx + dx).astype(np.float32), self.gy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        out = bg.copy()
        for p in self.pers:
            x0, y0, x1, y1 = p['box']; ph, pw = p['a'].shape
            ly, lx = np.mgrid[0:ph, 0:pw].astype(np.float32)
            ac = p['fase'] + t
            sobe = np.clip((p['pes'] - ly) / p['alt'], 0, 1.3)  # 0 nos pés, 1 no alto da cabeça
            resp = 1 + 0.012 * math.sin(ac * 2.3)
            bal = 9 * math.sin(ac * 1.7) + (6 * math.sin(math.pi * 2 * beat_ph(t)) if self.modo == 'dance' else 0)
            pulo = 0.0
            if self.modo == 'walk': pulo = 10 * abs(math.sin(math.pi * beat_ph(t)))
            if self.modo == 'hop': pulo = 26 * math.sin(math.pi * beat_ph(t)) ** 2
            sx = lx - bal * sobe ** 2
            sy = p['pes'] - (p['pes'] - ly) / resp + pulo * (1 - 0.15 * sobe)
            rgb = cv2.remap(p["rgb"], sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
            a = cv2.remap(p["a"], sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)[..., None]
            reg = out[y0:y1, x0:x1]
            out[y0:y1, x0:x1] = reg * (1 - a) + rgb * a
        # câmera: zoom lento, personagens já estão na mesma camada; leve paralaxe com deslocamento
        z = 1.03 + 0.07 * (0.5 - 0.5 * math.cos(math.pi * k))
        cx, cy = self.w / 2 + 25 * (k - 0.5), self.h / 2 - 20 * (k - 0.5)
        M = np.float32([[z * W / self.w * 1.0, 0, 0], [0, z * W / self.w, 0]])
        s = z * W / self.w
        M = np.float32([[s, 0, W / 2 - cx * s], [0, s, H / 2 - cy * s]])
        return cv2.warpAffine(out, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


def main():
    saida = sys.argv[1]
    specs = []
    for s in sys.argv[2:]:
        n, a, b, modo = s.split(':'); specs.append((n, float(a), float(b), modo))
    cenas = {n: Cena(n, modo) for n, _, _, modo in specs}
    fim = specs[-1][2]
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                           '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', saida], stdin=subprocess.PIPE)
    nq = int(round(fim * FPS))
    for f in range(nq):
        t = f / FPS
        i = max(j for j, s in enumerate(specs) if s[1] <= t + 1e-6)
        n, a, b, _ = specs[i]
        fr = cenas[n].quadro(t, t - a, b - a)
        if i > 0 and t - a < XF:
            pn, pa, pb, _ = specs[i - 1]
            prev = cenas[pn].quadro(t, t - pa, pb - pa)
            k = (t - a) / XF
            fr = prev * (1 - k) + fr * k
        ff.stdin.write(np.clip(fr, 0, 255).astype(np.uint8).tobytes())
        if f % 60 == 0: print('quadro', f, '/', nq, flush=True)
    ff.stdin.close(); ff.wait()


if __name__ == '__main__':
    main()
