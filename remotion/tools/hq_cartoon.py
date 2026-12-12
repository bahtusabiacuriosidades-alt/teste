"""
Transforma o render 3D da HQ em cartoon: cores chapadas, sombra em degraus (cel shading) e contorno de tinta.

Uso (dentro de remotion/):
    python3 tools/hq_cartoon.py <normal.png> <albedo.png> <ids.png> <saida.png>
Os três vêm de tools/hq_cena.py (modos normal, albedo e ids, mesma escala).
"""
import sys, cv2, numpy as np

N = cv2.imread(sys.argv[1]).astype(np.float32) / 255
A = cv2.imread(sys.argv[2]).astype(np.float32) / 255
ID = cv2.imread(sys.argv[3]).astype(np.int32)
OUT = sys.argv[4]
h, w = N.shape[:2]
s = w / 1080
k = lambda n: max(3, int(n * s) | 1)

# ---------- 0) máscara dos personagens: tudo que não é céu nem as duas maiores peças (chão e galpão)
q = (ID // 32).reshape(-1, 3)
cores, inv, cnt = np.unique(q, axis=0, return_inverse=True, return_counts=True)
ordem = np.argsort(-cnt)
fundo_ids = [i for i in ordem[:3]]                      # céu (preto), chão e galpão
pers = ~np.isin(inv.reshape(h, w), fundo_ids)
pers = cv2.dilate(pers.astype(np.uint8), np.ones((k(5), k(5)), np.uint8)).astype(bool)

# ---------- 1) cores chapadas a partir do albedo (sem luz)
a8 = (A * 255).astype(np.uint8)
leve = a8.copy()
for _ in range(2):
    leve = cv2.bilateralFilter(leve, k(7), 30, 5 * s)   # personagens: só alisa a textura, preserva o rosto
a8 = cv2.medianBlur(a8, k(5))            # some com as emendas finas da textura
flat = a8
for _ in range(3):
    flat = cv2.bilateralFilter(flat, k(9), 45, 9 * s)
flat = cv2.pyrMeanShiftFiltering(flat, int(14 * s), 30)
Z = flat.reshape(-1, 3).astype(np.float32)
_, lab, cen = cv2.kmeans(Z, 32, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 12, 1.0), 2, cv2.KMEANS_PP_CENTERS)
flat = cen[lab.flatten()].reshape(flat.shape).astype(np.float32) / 255
flat = cv2.medianBlur((flat * 255).astype(np.uint8), k(5)).astype(np.float32) / 255
Zp = leve.reshape(-1, 3).astype(np.float32)
_, lab2, cen2 = cv2.kmeans(Zp[pers.reshape(-1)], 40, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 12, 1.0), 2, cv2.KMEANS_PP_CENTERS)
lp = np.zeros((h * w,), np.int32); lp[pers.reshape(-1)] = lab2.flatten()
leve_q = cen2[lp].reshape(h, w, 3).astype(np.float32) / 255
flat = np.where(pers[..., None], leve_q, flat)

# ---------- 2) luz em 3 degraus (sombra, meio-tom, luz)
lumA = cv2.GaussianBlur(A.mean(2), (0, 0), 2 * s); lumN = cv2.GaussianBlur(N.mean(2), (0, 0), 2 * s)
luz = np.clip(lumN / np.maximum(lumA, 0.04), 0, 2.5)
luz = luz / max(np.percentile(luz, 70), 1e-3)          # normaliza: a maior parte fica "na luz"
niveis = np.select([luz < 0.5, luz < 0.82], [0.68, 0.86], 1.04).astype(np.float32)
niveis = cv2.medianBlur((niveis * 200).astype(np.uint8), k(7)).astype(np.float32) / 200
toon = flat * niveis[..., None]
sombra = (niveis < 0.8)[..., None]
toon = np.where(sombra, toon * np.array([1.10, 0.98, 0.94], np.float32), toon)   # sombra puxando pro roxo
hsv = cv2.cvtColor(np.clip(toon, 0, 1), cv2.COLOR_BGR2HSV)
hsv[..., 1] = np.clip(hsv[..., 1] * 1.25, 0, 1); hsv[..., 2] = np.clip(hsv[..., 2] * 1.06, 0, 1)
toon = cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR)

# ---------- 3) traço
IDm = cv2.medianBlur(ID.astype(np.uint8), 3).astype(np.int32)   # tira o pontilhado (dither)
dif = lambda a, b: np.abs(a - b).sum(-1) > 24
borda = np.zeros((h, w), np.uint8)
borda[:, 1:] |= dif(IDm[:, 1:], IDm[:, :-1]); borda[1:, :] |= dif(IDm[1:, :], IDm[:-1, :])
silh = cv2.dilate(borda, np.ones((k(4), k(4)), np.uint8))
# linhas internas finas onde a cor chapada muda bastante (dobras de roupa, olhos, boca)
L = cv2.cvtColor((flat * 255).astype(np.uint8), cv2.COLOR_BGR2GRAY)
inner = cv2.Canny(L, 40, 110) * pers.astype(np.uint8)   # traço interno só nos personagens
inner = (cv2.dilate(inner, np.ones((2, 2), np.uint8)) > 0).astype(np.float32) * 0.55
tinta = np.clip(silh.astype(np.float32) + inner, 0, 1)
tinta = cv2.GaussianBlur(tinta, (0, 0), 0.6 * s)[..., None]
res = toon * (1 - tinta) + np.array([0.09, 0.07, 0.08], np.float32) * tinta
cv2.imwrite(OUT, np.clip(res * 255, 0, 255).astype(np.uint8))
print('OK', OUT)
