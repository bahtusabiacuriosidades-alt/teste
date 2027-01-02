"""
Render 3D da HQ -> estilo "ilustração de gibi": pintura suave, cores um pouco apagadas e traço de nanquim.
Uso (dentro de remotion/): python3 tools/hq_ilustra.py <normal.png> <ids.png> <saida.png>
"""
import sys, cv2, numpy as np
N = cv2.imread(sys.argv[1]); ID = cv2.imread(sys.argv[2]).astype(np.int32); OUT = sys.argv[3]
h, w = N.shape[:2]; s = w / 1080
k = lambda n: max(3, int(n * s) | 1)

# máscara dos personagens (tudo menos as 3 maiores áreas do mapa de objetos: céu, chão, galpão)
q = (ID // 32).reshape(-1, 3)
_, inv, cnt = np.unique(q, axis=0, return_inverse=True, return_counts=True)
pers = ~np.isin(inv.reshape(h, w), np.argsort(-cnt)[:3])

# 1) pintura: alisa a textura mantendo as formas (fundo mais forte, personagens mais leve)
fundo = cv2.stylization(N, sigma_s=60, sigma_r=0.45)
pers_img = cv2.stylization(N, sigma_s=25, sigma_r=0.25)
pint = np.where(pers[..., None], pers_img, fundo).astype(np.float32) / 255

# 2) paleta de gibi: menos saturação, sombras levemente frias, luz levemente creme
hsv = cv2.cvtColor(pint, cv2.COLOR_BGR2HSV)
hsv[..., 1] *= np.where(pers, 0.92, 0.72)
pint = cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR)
lum = pint.mean(2, keepdims=True)
pint = pint * (1 - 0.18 * (1 - lum)) + np.array([0.06, 0.02, 0.0], np.float32) * (1 - lum) * 0.5
pint = pint * 0.94 + np.array([0.86, 0.9, 0.93], np.float32) * 0.06

# 3) nanquim: silhueta dos objetos (grossa nos personagens) + linhas internas finas
IDm = cv2.medianBlur(ID.astype(np.uint8), 3).astype(np.int32)
dif = lambda a, b: np.abs(a - b).sum(-1) > 24
b = np.zeros((h, w), np.uint8)
b[:, 1:] |= dif(IDm[:, 1:], IDm[:, :-1]); b[1:, :] |= dif(IDm[1:, :], IDm[:-1, :])
perto = cv2.dilate(pers.astype(np.uint8), np.ones((k(9),) * 2, np.uint8)) > 0
silh = np.maximum(cv2.dilate(b, np.ones((k(3),) * 2, np.uint8)) * perto, b)
g = cv2.cvtColor((pint * 255).astype(np.uint8), cv2.COLOR_BGR2GRAY)
g = cv2.bilateralFilter(g, k(7), 30, 7)
ed = cv2.Canny(g, 35, 90)
inner = np.where(pers, ed > 0, cv2.Canny(cv2.GaussianBlur(g, (0, 0), 1.5 * s), 30, 80) > 0).astype(np.float32)
inner = cv2.GaussianBlur(inner, (0, 0), 0.5 * s) * np.where(pers, 0.85, 0.55)
tinta = np.clip(silh.astype(np.float32) + inner, 0, 1)
tinta = cv2.GaussianBlur(tinta, (0, 0), 0.55 * s)[..., None]
res = pint * (1 - tinta) + np.array([0.12, 0.10, 0.11], np.float32) * tinta

# 4) leve textura de papel
rng = np.random.default_rng(3)
papel = cv2.GaussianBlur(rng.normal(0, 1, (h, w)).astype(np.float32), (0, 0), 1.2) * 0.018
res = res + papel[..., None]
cv2.imwrite(OUT, np.clip(res * 255, 0, 255).astype(np.uint8)); print('OK', OUT)
