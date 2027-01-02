"""Separa cada personagem da máscara do rembg (cNN_mask.png) em rótulos próprios, mesmo quando eles se encostam.
Para cada mancha da máscara procura os "miolos" (torso/cabeça) pela distância até a borda, em vários níveis, e usa
o nível que encontra mais miolos grandes; depois divide a mancha entre eles (watershed). Saída: cNN_rot.png (0 = fundo, 1..N)."""
import sys, cv2, numpy as np

def separa(img, m, minseed=1800):
    b = (m > 128).astype(np.uint8)
    b = cv2.morphologyEx(b, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(b)
    markers = np.zeros(b.shape, np.int32); k = 2
    for i in range(1, n):
        if st[i, 4] < 3000: continue
        comp = (lab == i).astype(np.uint8)
        dist = cv2.distanceTransform(comp, cv2.DIST_L2, 5); mx = dist.max()
        best = None
        for f in (0.3, 0.38, 0.46, 0.54, 0.62, 0.7):
            s = (dist > f * mx).astype(np.uint8)
            ns, sl, sst, _ = cv2.connectedComponentsWithStats(s)
            good = [j for j in range(1, ns) if sst[j, 4] >= minseed]
            if best is None or len(good) > len(best[0]): best = (good, sl)
        good, sl = best
        if not good: markers[comp > 0] = 0; continue
        for j in good: markers[sl == j] = k; k += 1
    markers[b == 0] = 1
    cv2.watershed(img, markers)
    out = markers - 1; out[(b == 0) | (out < 1)] = 0
    # junta pedaços empilhados (cabeça em cima do corpo = a mesma pessoa): sobreposição horizontal grande
    changed = True
    while changed:
        changed = False
        ids = [i for i in np.unique(out) if i > 0]
        box = {}
        for i in ids:
            ys, xs = np.where(out == i); box[i] = (xs.min(), xs.max(), ys.min(), ys.max(), len(xs))
        for a in ids:
            for c in ids:
                if a >= c: continue
                ax0, ax1, ay0, ay1, aa = box[a]; cx0, cx1, cy0, cy1, ca = box[c]
                ov = min(ax1, cx1) - max(ax0, cx0)
                if ov <= 0: continue
                if ov / min(ax1 - ax0 + 1, cx1 - cx0 + 1) > 0.6:
                    # e se encostam
                    da = cv2.dilate((out == a).astype(np.uint8), np.ones((7, 7), np.uint8))
                    if (da & (out == c)).any():
                        out[out == c] = a; changed = True; break
            if changed: break
    ids = [i for i in np.unique(out) if i > 0]
    res = np.zeros_like(out)
    for j, i in enumerate(ids): res[out == i] = j + 1
    return res.astype(np.uint8), len(ids)

if __name__ == '__main__':
    for n in sys.argv[1:]:
        img = cv2.imread(f'public/img/musica01/{n}.jpg'); m = cv2.imread(f'public/img/musica01/camadas/{n}_mask.png', 0)
        r, k = separa(img, m)
        cv2.imwrite(f'public/img/musica01/camadas/{n}_rot.png', r); print(n, k)
