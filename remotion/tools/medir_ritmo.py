"""Mede o ritmo visual de um vídeo: quantas vezes a tela muda de verdade e quanto tempo fica parada.
Uso: python3 tools/medir_ritmo.py ../videos/arquivo.mp4 [limiar=6]
Mudança = diferença média > limiar entre quadros (amostra a cada 0,1 s, imagem reduzida; a legenda sozinha quase não conta)."""
import cv2, sys, numpy as np
arq = sys.argv[1]; lim = float(sys.argv[2]) if len(sys.argv) > 2 else 6
cap = cv2.VideoCapture(arq); fps = cap.get(5); prev = None; i = 0; ev = []
while True:
    ok, f = cap.read()
    if not ok: break
    if i % 3 == 0:
        g = cv2.resize(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), (108, 192)).astype(float)
        if prev is not None and np.abs(g - prev).mean() > lim: ev.append(i / fps)
        prev = g
    i += 1
dur = i / fps; m = []
for t in ev:
    if not m or t - m[-1] > 0.3: m.append(t)
gaps = np.diff([0] + m + [dur]); ini = [0] + m
print(f'{arq}: {dur:.0f} s · {len(m)} mudanças · intervalo médio {gaps.mean():.1f} s · '
      f'{(gaps > 1.5).sum()} trechos parados > 1,5 s ({100 * gaps[gaps > 1.5].sum() / dur:.0f}% do vídeo)')
for a, g in sorted(zip(ini, gaps), key=lambda x: -x[1])[:8]:
    if g > 1.5: print(f'  parado de {a:5.1f} s a {a + g:5.1f} s ({g:.1f} s)')
