"""
Boca e expressões para um personagem que veio do Tripo JÁ COM ESQUELETO (FBX, ossos do padrão Mixamo e animações).
Reaproveita a boca (corte, interior, 8 formas) e o rosto (8 formas) do personagem3d.py.

Uso (dentro de remotion/):
    python3 tools/tripo_rosto.py pia_rig entrada.fbx saida.blend
Medidas em tools/spec3d/personagens.json (chave pia_rig). Saída: .blend com esqueleto, todas as animações do Tripo
e 16 shape keys (abrir, largo, redondo, apertar, fv, sorriso, labio_cima, labio_baixo, piscar_d, piscar_e,
sobr_sobe_d, sobr_sobe_e, sobr_franze, sobr_triste, arregalar, olhos_apertar).
"""
import sys, math, json
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix
from scipy.spatial import cKDTree

nome, src, dst = sys.argv[-3], sys.argv[-2], sys.argv[-1]
cfg = json.load(open('tools/spec3d/personagens.json'))[nome]
XC, ZC, HW, CURV = cfg['boca']['xc'], cfg['boca']['zc'], cfg['boca']['hw'], cfg['boca']['curva']
K = HW / 0.046
SUBDIV = cfg.get('subdiv', 1)
HEAD = cfg['cabeca_osso']


def zc(x):
    t = np.clip((np.asarray(x, dtype=float) - XC) / HW, -1.0, 1.0)
    return ZC + CURV * t * t


def sstep(a, b, t):
    t = np.clip((np.asarray(t, dtype=float) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
bpy.ops.import_scene.fbx(filepath=src)
arm = [o for o in scene.objects if o.type == 'ARMATURE'][0]
body = [o for o in scene.objects if o.type == 'MESH'][0]
# coordenadas do mundo direto na malha (Z para cima, frente para -Y); o modificador de armadura continua valendo
Mw = body.matrix_world.copy()
body.data.transform(Mw)
body.matrix_world = Matrix.Identity(4)
bpy.context.view_layer.objects.active = body
for o in scene.objects:
    o.select_set(o == body)

bm = bmesh.new()
bm.from_mesh(body.data)
bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=2e-4)
# frente do rosto na linha da boca
cand = [v.co.y for v in bm.verts if abs(v.co.x - XC) < 0.006 and ZC - 0.004 < v.co.z < ZC + 0.002]
YF = min(cand)
print(nome, 'frente da boca Y =', round(YF, 4), 'K =', round(K, 3))


def in_mouth_box(c):
    return abs(c.x - XC) < HW * 2.0 and abs(c.z - ZC) < HW * 1.4 and c.y < YF + 0.03 * K


edges = set()
for f in bm.faces:
    if in_mouth_box(f.calc_center_median()):
        edges.update(f.edges)
bmesh.ops.subdivide_edges(bm, edges=list(edges), cuts=SUBDIV, use_grid_fill=True)
bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])


def face_side(f):
    c = f.calc_center_median()
    if abs(c.x - XC) > HW or c.y > YF + 0.02 * K or abs(c.z - float(zc(c.x))) > 0.012 * K:
        return 0
    return 1 if c.z > float(zc(c.x)) else -1


side = {f: face_side(f) for f in bm.faces}
cut = []
for e in bm.edges:
    if len(e.link_faces) != 2:
        continue
    a, b = e.link_faces
    if side[a] * side[b] == -1:
        mid = (e.verts[0].co + e.verts[1].co) / 2
        if abs(mid.x - XC) < HW - 0.003 * K:
            cut.append(e)
cut_pos = np.array([tuple(v.co) for e in cut for v in e.verts]) if cut else np.zeros((0, 3))
bmesh.ops.split_edges(bm, edges=cut)
cut_tree = cKDTree(cut_pos) if len(cut_pos) else None
upper, lower = set(), set()
for v in bm.verts:
    if not v.is_boundary or abs(v.co.x - XC) > HW or abs(v.co.z - float(zc(v.co.x))) > 0.012 * K:
        continue
    if cut_tree is None or cut_tree.query(tuple(v.co))[0] > 1e-7:
        continue  # borda de outra peça (bigode, etc.): não é lábio
    s = sum(side.get(f, 0) for f in v.link_faces)
    if s == 0:
        continue
    v.co.z = float(zc(v.co.x))
    (upper if s > 0 else lower).add(v)
bm.verts.index_update()
UPPER = [v.index for v in upper]
LOWER = [v.index for v in lower]
YL = float(np.median([v.co.y for v in (upper | lower)])) if (upper or lower) else YF  # profundidade real dos lábios
print('profundidade dos lábios YL =', round(YL, 4))
print('linha da boca: arestas', len(cut), '| lábio de cima', len(UPPER), '| de baixo', len(LOWER))
bm.to_mesh(body.data)
bm.free()


# ------------------------------------------------------------ interior da boca
def srgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def material(name, color, rough):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Base Color'].default_value = (*color, 1)
    return m


parts = []


def ellipsoid(name, center, radii, mat, bend=0.0):
    me2 = bpy.data.meshes.new(name)
    b2 = bmesh.new()
    bmesh.ops.create_uvsphere(b2, u_segments=24, v_segments=12, radius=1.0)
    for v in b2.verts:
        x, y, z = v.co.x * radii[0], v.co.y * radii[1], v.co.z * radii[2]
        y += bend * x * x
        v.co = Vector((center[0] + x, center[1] + y, center[2] + z))
    b2.to_mesh(me2); b2.free()
    ob = bpy.data.objects.new(name, me2)
    scene.collection.objects.link(ob)
    ob.data.materials.append(mat)
    for p in ob.data.polygons:
        p.use_smooth = True
    parts.append(ob)


ellipsoid('boca_fundo', (XC, YL + 0.032 * K, ZC - 0.006 * K), (HW * 0.88, 0.024 * K, 0.024 * K), material('boca', srgb('3A1512'), 0.9))
ellipsoid('dentes_cima', (XC, YL + 0.0075 * K, float(zc(XC)) + 0.0032 * K), (HW * 0.7, 0.0028 * K, 0.0038 * K), material('dentes', srgb('EEE7DA'), 0.35), bend=6.0 / K)
ellipsoid('dentes_baixo', (XC, YL + 0.009 * K, float(zc(XC)) - 0.0042 * K), (HW * 0.64, 0.0026 * K, 0.0034 * K), bpy.data.materials['dentes'], bend=6.0 / K)
ellipsoid('lingua', (XC, YL + 0.026 * K, ZC - 0.012 * K), (HW * 0.6, 0.02 * K, 0.006 * K), material('lingua', srgb('B4535A'), 0.6))

# peças sempre atrás da pele
bc = np.zeros(len(body.data.vertices) * 3); body.data.vertices.foreach_get('co', bc); bc = bc.reshape(-1, 3)
bn = np.zeros(len(body.data.vertices) * 3); body.data.vertex_normals.foreach_get('vector', bn); bn = bn.reshape(-1, 3)
sel = (np.abs(bc[:, 0] - XC) < HW * 2.6) & (np.abs(bc[:, 2] - ZC) < HW * 2.2) & (bn[:, 1] < -0.2)
tree = cKDTree(bc[sel][:, [0, 2]]); sy = bc[sel][:, 1]
MARGIN = {'boca_fundo': 0.006, 'lingua': 0.006}  # os dentes ficam fixos atrás dos lábios (sem empurrar ponto a ponto)
for ob in [o for o in parts if o.name in MARGIN]:
    pc = np.zeros(len(ob.data.vertices) * 3); ob.data.vertices.foreach_get('co', pc); pc = pc.reshape(-1, 3)
    for kk, ids in enumerate(tree.query_ball_point(pc[:, [0, 2]], 0.006 * K)):
        if ids:
            lim = sy[ids].min() + MARGIN[ob.name] * K
            if pc[kk, 1] < lim:
                pc[kk, 1] = lim
    ob.data.vertices.foreach_set('co', pc.ravel())

n_body = len(body.data.vertices)
ranges = {}
start = n_body
for ob in parts:
    ranges[ob.name] = (start, start + len(ob.data.vertices))
    start += len(ob.data.vertices)
bpy.ops.object.select_all(action='DESELECT')
for ob in parts:
    ob.select_set(True)
body.select_set(True)
bpy.context.view_layer.objects.active = body
bpy.ops.object.join()
body.data.update()
body = bpy.context.view_layer.objects.active

# ------------------------------------------------------------ formas de boca (shape keys)
co = np.zeros(len(body.data.vertices) * 3); body.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
x, y, z = co[:, 0], co[:, 1], co[:, 2]
isbody = np.arange(len(co)) < n_body
lx = np.abs(x - XC)
zl = zc(x)
below = z < zl - 1e-6
above = ~below
wj = isbody * below * (1 - sstep(0.06 * K, 0.118 * K, lx)) * sstep(ZC - 0.0875 * K, ZC - 0.06 * K, z) * (1 - sstep(YF + 0.105 * K, YF + 0.165 * K, y))
cl = np.array([XC - HW, float(zc(XC - HW))]); cr = np.array([XC + HW, float(zc(XC + HW))])
dL = np.hypot(x - cl[0], z - cl[1]); dR = np.hypot(x - cr[0], z - cr[1])
front_ok = (y < YF + 0.022 * K) & isbody
corner = np.maximum(1 - sstep(0, 0.022 * K, dL), 1 - sstep(0, 0.022 * K, dR)) * (y < YF + 0.035 * K) * isbody
wj = np.maximum(wj, above * corner * 0.25 * isbody)
wj[LOWER] = 1.0
for nm in ('dentes_baixo', 'lingua'):
    a0, a1 = ranges[nm]; wj[a0:a1] = 1.0
a0, a1 = ranges['boca_fundo']
wj[a0:a1] = sstep(ZC - 0.004 * K, ZC - 0.024 * K, z[a0:a1])
w_up = above * front_ok * (1 - sstep(0, 0.012 * K, z - zl)) * (1 - sstep(HW - 0.01 * K, HW + 0.006 * K, lx))
w_lo = below * front_ok * (1 - sstep(0, 0.014 * K, zl - z)) * (1 - sstep(HW - 0.01 * K, HW + 0.006 * K, lx))
w_up[UPPER] = 1.0; w_lo[LOWER] = 1.0
sideX = np.sign(x - XC)
wC = np.maximum(1 - sstep(0, 0.024 * K, dL), 1 - sstep(0, 0.024 * K, dR)) * front_ok
PIV = np.array([0.0, YF + 0.15 * K, ZC + 0.0325 * K])


def rot_x(P, ang):
    c, s = np.cos(ang), np.sin(ang)
    d = P - PIV
    return np.c_[P[:, 0], d[:, 1] * c - d[:, 2] * s + PIV[1], d[:, 1] * s + d[:, 2] * c + PIV[2]]


def add_key(name, newco):
    if body.data.shape_keys is None:
        body.shape_key_add(name='Basis')
    kk = body.shape_key_add(name=name)
    kk.data.foreach_set('co', newco.astype(np.float64).ravel())


tq = np.clip((x - XC) / HW, -1, 1)
oval = 1 - 0.85 * tq * tq * np.maximum(w_lo, 0)
J = rot_x(co, cfg['boca'].get('abrir_ang', 0.15) * wj * oval)
J[LOWER, 1] += 0.002 * K
J[:, 2] += 0.0022 * K * (1 - tq * tq) * w_up
add_key('abrir', np.where((wj[:, None] > 0) | (w_up[:, None] > 0), J, co))
Q = co.copy(); Q[:, 0] += sideX * 0.008 * K * wC; Q[:, 1] += 0.003 * K * wC; Q[:, 2] += 0.0009 * K * (w_lo - w_up)
add_key('largo', Q)
Q = co.copy(); Q[:, 0] -= sideX * 0.013 * K * wC; Q[:, 1] -= 0.007 * K * np.maximum(w_up, w_lo); Q[:, 2] += 0.0025 * K * w_up - 0.0035 * K * w_lo
add_key('redondo', Q)
Q = co.copy(); Q[:, 1] -= 0.002 * K * np.maximum(w_up, w_lo); Q[:, 2] += 0.0012 * K * w_lo - 0.0008 * K * w_up
add_key('apertar', Q)
Q = co.copy(); Q[:, 2] += 0.0035 * K * w_lo; Q[:, 1] += 0.0065 * K * w_lo
add_key('fv', Q)
Q = co.copy(); Q[:, 2] += 0.006 * K * wC; Q[:, 0] += sideX * 0.004 * K * wC; Q[:, 1] += 0.003 * K * wC
add_key('sorriso', Q)
Q = co.copy(); Q[:, 2] += 0.0045 * K * w_up; Q[:, 1] -= 0.001 * K * w_up
add_key('labio_cima', Q)
Q = co.copy(); Q[:, 2] -= 0.0055 * K * w_lo; Q[:, 1] -= 0.0015 * K * w_lo
add_key('labio_baixo', Q)

# ------------------------------------------------------------ olhos e sobrancelhas (shape keys)
RO = cfg['rosto']
face_ok = isbody & (y < YF + 0.05) & (y > YF - 0.03)  # pele da frente do rosto (sem a aba do chapéu)
_bn = np.zeros(len(body.data.vertices) * 3); body.data.vertex_normals.foreach_get('vector', _bn); _bn = _bn.reshape(-1, 3)
face_ok &= _bn[:, 1] < -0.05


def zona(c, sx, sz, a=0.75, b=1.3):
    cx, cz, hw, hh = c
    e = np.sqrt(((x - cx) / (hw * sx)) ** 2 + ((z - cz) / (hh * sz)) ** 2)
    return (1 - sstep(a, b, e)) * face_ok


def piscar(c, sob):
    """fecha o olho: a pálpebra de cima desce até a linha do olho; a pele acima estica até a sobrancelha (que fica parada)"""
    cx, cz, hw, hh = c
    zl = cz - 0.5 * hh               # onde as pálpebras se encontram
    zt = cz + hh                     # topo do olho
    zb = sob[1] - sob[3] * 1.2       # base da sobrancelha
    lat = (1 - sstep(1.0, 1.35, np.abs(x - cx) / hw)) * face_ok
    dz = np.zeros(len(co))
    eye = (z > zl) & (z <= zt + 0.2 * hh)
    dz[eye] = (zl + (z[eye] - zl) * 0.05) - z[eye]
    up = (z > zt + 0.2 * hh) & (z < zb)
    k = 1 - (z[up] - zt) / max(zb - zt, 1e-4)
    dz[up] = -(zt - zl) * 0.95 * np.clip(k, 0, 1) ** 1.6
    low = (z <= zl) & (z > cz - 1.6 * hh)
    dz[low] = (zl + (z[low] - zl) * 0.7) - z[low]
    Q = co.copy(); Q[:, 2] += lat * dz; Q[:, 1] -= 0.0012 * lat * (dz < 0)
    return Q


def sobrancelha(c, dz, dx_in=0.0, inner_only=0.0, sgn=1):
    cx, cz, hw, hh = c
    w = zona((cx, cz, hw, hh), 1.5, 3.2, 0.6, 1.4)
    inner = np.clip(1 - (x - cx) * sgn / hw * 0.8, 0.2, 1.8) / 1.8 if inner_only else 1.0  # 1 na ponta de dentro
    Q = co.copy()
    Q[:, 2] += dz * w * (inner if inner_only else 1.0)
    Q[:, 0] += dx_in * w * (-sgn)
    return Q


oD, oE, sD, sE = RO['olhoD'], RO['olhoE'], RO['sobrD'], RO['sobrE']
hh = (oD[3] + oE[3]) / 2
add_key('piscar_d', piscar(oD, sD))
add_key('piscar_e', piscar(oE, sE))
add_key('sobr_sobe_d', sobrancelha(sD, 0.7 * hh))
add_key('sobr_sobe_e', sobrancelha(sE, 0.7 * hh))
Q = sobrancelha(sD, -0.8 * hh, 0.2 * sD[2], 1, sgn=-1); Q2 = sobrancelha(sE, -0.8 * hh, 0.2 * sE[2], 1, sgn=1)
add_key('sobr_franze', np.where((x < 0)[:, None], Q, Q2))
Q = sobrancelha(sD, 1.1 * hh, 0, 1, sgn=-1); Q2 = sobrancelha(sE, 1.1 * hh, 0, 1, sgn=1)
add_key('sobr_triste', np.where((x < 0)[:, None], Q, Q2))
Q = co.copy()
for c in (oD, oE):
    w = zona(c, 1.25, 1.9) * (z > c[1] - 0.2 * c[3])
    Q[:, 2] += 0.35 * c[3] * w
add_key('arregalar', Q)
Q = co.copy()
for c in (oD, oE):
    w = zona(c, 1.3, 2.0) * (z < c[1])
    Q[:, 2] += 0.45 * c[3] * w * np.clip((c[1] - z) / c[3], 0, 1.5)
add_key('olhos_apertar', Q)
print('formas do rosto:', [k.name for k in body.data.shape_keys.key_blocks][9:], '| pele do rosto', int(face_ok.sum()))

# ------------------------------------------------------------ pesos dos pontos novos
# o interior da boca e qualquer ponto sem peso (criado ao recortar a boca) segue só a cabeça
g = body.vertex_groups.get(HEAD) or body.vertex_groups.new(name=HEAD)
sem = [v.index for v in body.data.vertices if v.index >= n_body or sum(e.weight for e in v.groups) < 1e-4]
for i in sem:
    for e in list(body.data.vertices[i].groups):
        body.vertex_groups[e.group].remove([i])
g.add(sem, 1.0, 'REPLACE')
print('pontos presos na cabeça:', len(sem))
if not any(m.type == 'ARMATURE' for m in body.modifiers):
    md = body.modifiers.new('Armature', 'ARMATURE'); md.object = arm
# o recorte da boca bagunça as normais importadas do FBX: limpa e deixa tudo suave
bpy.context.view_layer.objects.active = body
for o in scene.objects: o.select_set(o == body)
try:
    bpy.ops.mesh.customdata_custom_splitnormals_clear()
except Exception as ex:
    print('normais:', ex)
for p in body.data.polygons: p.use_smooth = True
body.data.update()
bpy.ops.wm.save_as_mainfile(filepath=dst)
print('salvo', dst)
