"""
#009 refeito com os personagens do Tripo (Lauro e Piá com boca e rosto, Cusco) num areal do Pampa em 3D.
Usa a mesma direção do tools/v09_3d.py (src/data/v09/cena3d.json): falas, gestos, rostos, bocas, piscadas, selo e quadros 2D.

Uso (dentro de remotion/):
    python3 tools/v09_tripo.py lauro.blend pia.blend cusco.fbx out/v09_tripo [quadros de teste: 0,300]  [--de N --ate M]
Grava out/v09_tripo/fNNNN.jpg (540x960, 24 fps). Depois:
    ffmpeg -framerate 24 -i out/v09_tripo/f%04d.jpg -vf scale=1080:1920 -c:v libx264 -crf 18 -pix_fmt yuv420p public/video/v09_3d.mp4
"""
import bpy, bmesh, sys, os, math, json, random, time
from mathutils import Vector, Quaternion, Matrix, noise
BL_L, BL_P, FBX_C, OUT = sys.argv[1:5]
extra = sys.argv[5:]
SO = None; DE, ATE = 0, None
k = 0
while k < len(extra):
    if extra[k] == '--de': DE = int(extra[k + 1]); k += 2
    elif extra[k] == '--ate': ATE = int(extra[k + 1]); k += 2
    else: SO = [int(x) for x in extra[k].split(',')]; k += 1
os.makedirs(OUT, exist_ok=True)
FPS = 24
C = json.load(open('src/data/v09/cena3d.json'))
DUR = C['duracao']; nF = int(DUR * FPS)
random.seed(9)

def sstep(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ================================================= cenário: areal no meio do campo (Alegrete)
def mascara(x, y):  # 1 = areia, 0 = campo
    r = math.hypot(x * 0.75, (y - 9.5) * 0.62)
    n = noise.noise(Vector((x / 7, y / 7, 2.0))) * 0.45 + noise.noise(Vector((x / 2.5, y / 2.5, 7.0))) * 0.18
    return max(0.0, min(1.0, 1.45 - r / 5.2 + n))
def altura(x, y):
    m = mascara(x, y)
    duna = 1.15 * max(0, noise.noise(Vector((x / 4.5, y / 3.2, 3.0))) + 0.25) + 0.12 * noise.noise(Vector((x / 1.7, y / 1.3, 9.0)))
    r = math.hypot(x, y - 6)
    coxilha = (1.6 * noise.noise(Vector((x / 40, y / 40, 0.3))) + 0.6) * sstep(14, 40, r)
    plano = sstep(1.6, 4.5, math.hypot(x, (y - 4.1) * 1.3))  # chão plano onde a turma fica
    return duna * m * plano + coxilha
me = bpy.data.meshes.new('terreno'); bm = bmesh.new()
bmesh.ops.create_grid(bm, x_segments=240, y_segments=240, size=130)
for v in bm.verts:
    v.co.y += 80; v.co.z = altura(v.co.x, v.co.y)
bm.to_mesh(me); bm.free()
attr = me.color_attributes.new('mascara', 'FLOAT_COLOR', 'POINT')
for i, v in enumerate(me.vertices):
    m = mascara(v.co.x, v.co.y); attr.data[i].color = (m, m, m, 1)
terreno = bpy.data.objects.new('terreno', me); sc.collection.objects.link(terreno)
for p in me.polygons: p.use_smooth = True
mt = bpy.data.materials.new('chao'); mt.use_nodes = True; nt = mt.node_tree; N = nt.nodes; L = nt.links
bsdf = N['Principled BSDF']; bsdf.inputs['Roughness'].default_value = 0.95
at = N.new('ShaderNodeAttribute'); at.attribute_name = 'mascara'
# areia: bege com ondinhas do vento
nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 0.6
rs = N.new('ShaderNodeValToRGB'); rs.color_ramp.elements[0].color = (0.42, 0.27, 0.13, 1); rs.color_ramp.elements[1].color = (0.66, 0.46, 0.25, 1)
L.new(nz.outputs['Fac'], rs.inputs['Fac'])
wave = N.new('ShaderNodeTexWave'); wave.inputs['Scale'].default_value = 2.2; wave.inputs['Distortion'].default_value = 4
bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.15
L.new(wave.outputs['Fac'], bump.inputs['Height'])
# campo: verde-palha do Pampa
nz2 = N.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = 0.15
rg = N.new('ShaderNodeValToRGB'); rg.color_ramp.elements[0].color = (0.09, 0.15, 0.03, 1); rg.color_ramp.elements[1].color = (0.3, 0.32, 0.09, 1)
L.new(nz2.outputs['Fac'], rg.inputs['Fac'])
mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0.35; mr.inputs['From Max'].default_value = 0.6
L.new(at.outputs['Fac'], mr.inputs['Value'])
mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'
L.new(mr.outputs['Result'], mix.inputs['Factor']); L.new(rg.outputs['Color'], mix.inputs['A']); L.new(rs.outputs['Color'], mix.inputs['B'])
cam_d = N.new('ShaderNodeCameraData'); fog = N.new('ShaderNodeMapRange'); fog.inputs['From Min'].default_value = 30; fog.inputs['From Max'].default_value = 150
L.new(cam_d.outputs['View Distance'], fog.inputs['Value'])
mix2 = N.new('ShaderNodeMix'); mix2.data_type = 'RGBA'; mix2.inputs['B'].default_value = (0.62, 0.55, 0.5, 1)
L.new(fog.outputs['Result'], mix2.inputs['Factor']); L.new(mix.outputs['Result'], mix2.inputs['A'])
L.new(mix2.outputs['Result'], bsdf.inputs['Base Color'])
mbump = N.new('ShaderNodeMath'); mbump.operation = 'MULTIPLY'
L.new(mr.outputs['Result'], mbump.inputs[0]); mbump.inputs[1].default_value = 0.15
L.new(mbump.outputs[0], bump.inputs['Strength']); L.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
terreno.data.materials.append(mt)

# capim em touceiras só no campo (fora da areia)
lm = bpy.data.meshes.new('lamina'); bm = bmesh.new()
base = []
for k5 in range(5):
    a = k5 * 2 * math.pi / 5 + random.uniform(-0.3, 0.3); h = random.uniform(0.09, 0.17); inc = random.uniform(0.15, 0.4)
    dx, dy = math.cos(a), math.sin(a); w = 0.008
    base.append([(-dy * w, dx * w, 0), (dy * w, -dx * w, 0), (dx * inc * h, dy * inc * h, h)])
cm = bpy.data.meshes.new('capim'); bm = bmesh.new()
cnt = 0
while cnt < 45000:
    x = random.uniform(-9, 9); y = random.uniform(-1, 22)
    if mascara(x, y) > 0.3 + random.uniform(-0.1, 0.1): continue
    z = altura(x, y); r = random.uniform(0, 6.3); e = random.uniform(0.4, 0.9); c, sn = math.cos(r), math.sin(r)
    for tri in base:
        vs = [bm.verts.new((x + (px * c - py * sn) * e, y + (px * sn + py * c) * e, z + pz * e)) for px, py, pz in tri]
        bm.faces.new(vs)
    cnt += 1
bm.to_mesh(cm); bm.free()
capim = bpy.data.objects.new('capim', cm); sc.collection.objects.link(capim)
mg = bpy.data.materials.new('capim'); mg.use_nodes = True; ng = mg.node_tree
tc = ng.nodes.new('ShaderNodeTexNoise'); tc.inputs['Scale'].default_value = 3.0
rp = ng.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color = (0.07, 0.13, 0.02, 1); rp.color_ramp.elements[1].color = (0.36, 0.34, 0.1, 1)
ng.links.new(tc.outputs['Fac'], rp.inputs['Fac']); ng.links.new(rp.outputs['Color'], ng.nodes['Principled BSDF'].inputs['Base Color'])
capim.data.materials.append(mg)
# arbustos baixos (vassourinha) espalhados na borda do areal
mb = bpy.data.materials.new('arbusto'); mb.use_nodes = True
mb.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.08, 0.12, 0.04, 1)
for k5 in range(40):
    while True:
        x = random.uniform(-14, 14); y = random.uniform(3, 30)
        if 0.15 < mascara(x, y) < 0.5 and math.hypot(x, y - 4) > 3: break
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=random.uniform(0.15, 0.4), location=(x, y, altura(x, y) + 0.05))
    o = bpy.context.object; o.scale.z = 0.6; o.data.materials.append(mb)
    for p in o.data.polygons: p.use_smooth = True
    o.modifiers.new('d', 'DISPLACE').strength = 0.08

def importa(path, pos, esc, rotz, afunda=0.02):
    antes = set(sc.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    novos = [o for o in sc.objects if o not in antes]
    malhas = [o for o in novos if o.type == 'MESH']
    for o in malhas:
        o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix.Identity(4)
    for o in novos:
        if o.type != 'MESH': bpy.data.objects.remove(o)
    ob = malhas[0]
    vs = [v.co for v in ob.data.vertices]
    mn = Vector([min(v[i] for v in vs) for i in range(3)]); mx = Vector([max(v[i] for v in vs) for i in range(3)])
    ob.data.transform(Matrix.Scale(1 / (mx.z - mn.z), 4) @ Matrix.Translation(-Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mn.z))))
    ob.scale = (esc,) * 3; ob.rotation_euler = (0, 0, rotz)
    ob.location = Vector((pos[0], pos[1], altura(pos[0], pos[1]) - afunda * esc))
importa('public/3d/cenario/galpao.glb', (-9.5, 26), 3.4, math.radians(-15))
mc = bpy.data.materials.new('moirao'); mc.use_nodes = True
mc.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.16, 0.09, 0.045, 1)
ma = bpy.data.materials.new('arame'); ma.use_nodes = True
ma.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.35, 0.35, 0.33, 1)
pts = []
for k5 in range(16):
    x = -11 + k5 * 1.6; y = 12.5 + 0.4 * math.sin(k5 * 0.7); z = altura(x, y)
    enterra = 0.45 * mascara(x, y)  # a areia engole a cerca
    bpy.ops.mesh.primitive_cylinder_add(radius=0.045, depth=0.95, location=(x, y, z + 0.4 - enterra), vertices=8)
    o = bpy.context.object; o.rotation_euler = (random.uniform(-0.12, 0.12), random.uniform(-0.12, 0.12), 0); o.data.materials.append(mc)
    pts.append(Vector((x, y, z - enterra)))
for hz in (0.32, 0.55, 0.78):
    for a5, b5 in zip(pts[:-1], pts[1:]):
        va, vb = a5 + Vector((0, 0, hz)), b5 + Vector((0, 0, hz))
        bpy.ops.mesh.primitive_cylinder_add(radius=0.005, depth=(vb - va).length, location=(va + vb) / 2, vertices=5)
        o = bpy.context.object; o.rotation_euler = (vb - va).to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(ma)

# céu de tarde e sol
w = bpy.data.worlds.new('ceu'); sc.world = w; w.use_nodes = True; nt = w.node_tree
sky = nt.nodes.new('ShaderNodeTexSky'); sky.sky_type = 'MULTIPLE_SCATTERING'
SUN_EL, SUN_AZ = math.radians(22), math.radians(215)
try:
    sky.sun_elevation = SUN_EL; sky.sun_rotation = SUN_AZ; sky.altitude = 200
except Exception as ex:
    print('ceu', ex)
nt.links.new(sky.outputs['Color'], nt.nodes['Background'].inputs['Color'])
nt.nodes['Background'].inputs['Strength'].default_value = 0.08
sol = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN')); sc.collection.objects.link(sol)
sol.data.energy = 4.0; sol.data.color = (1.0, 0.85, 0.66); sol.data.angle = math.radians(1.5)
dx, dy = math.sin(SUN_AZ), math.cos(SUN_AZ)
sol.rotation_euler = Vector((-dx, -dy, -math.tan(SUN_EL))).normalized().to_track_quat('-Z', 'Y').to_euler()
fill = bpy.data.objects.new('ceu_luz', bpy.data.lights.new('ceu_luz', 'SUN')); sc.collection.objects.link(fill)
fill.data.energy = 0.5; fill.data.color = (0.7, 0.8, 1.0); fill.rotation_euler = (math.radians(35), 0, math.radians(25))

# ================================================= personagens
def anexa(path):
    with bpy.data.libraries.load(path) as (src, dst):
        dst.objects = [n for n in src.objects]; dst.actions = [n for n in src.actions]
    for o in dst.objects: sc.collection.objects.link(o)
    arm = [o for o in dst.objects if o.type == 'ARMATURE'][0]
    body = [o for o in dst.objects if o.type == 'MESH' and o.data.shape_keys][0]
    return arm, body, {a.name.split('|')[1]: a for a in dst.actions}
P = {'lauro': anexa(BL_L), 'pia': anexa(BL_P)}
antes = set(sc.objects)
bpy.ops.import_scene.fbx(filepath=FBX_C)
cus_arm = [o for o in sc.objects if o not in antes and o.type == 'ARMATURE'][0]
cus_act = [a for a in bpy.data.actions if 'quadruped' in a.name][0]
def achar(acts, k):
    for n, a in acts.items():
        if n.lower().startswith(k.lower()): return a
    raise SystemExit('sem ação ' + k)
ESC = {'lauro': 1.30, 'pia': 1.0}
POS = {'lauro': Vector((-0.42, 4.1)), 'pia': Vector((0.42, 4.1))}
YAW = {'lauro': 0.38, 'pia': -0.38}
for n in P:
    a = P[n][0]; a.scale = (a.scale.x * ESC[n],) * 3; a.animation_data_create()
cus_arm.scale = (cus_arm.scale.x * 0.47,) * 3; cus_arm.animation_data_create()
def chao(x, y):
    return altura(x, y)

# gestos antigos -> animações do Tripo
MAPA = {
    'lauro': {'andar': 'walk', 'bah': 'complain_02', 'ouvir': 'standing_relax', 'apontar': 'greet_03', 'rir': 'laugh_01',
              'sermao': 'complain_01', 'ombros': 'complain_02', 'cintura': 'wait', 'parado': 'idle'},
    'pia': {'andar': 'walk', 'bah': 'afraid', 'ouvir': 'idle', 'apontar': 'Child points', 'rir': 'laugh_01',
            'ombros': 'Child shrugs', 'cintura': 'fold_arms', 'parado': 'idle'},
}
FALAR = {'lauro': ['standing_relax', 'agree', 'complain_02', 'standing_relax', 'agree'], 'pia': ['Child talks']}
OUVIR = {'lauro': 'standing_relax', 'pia': 'idle'}
LENTO, CALMA = 0.7, 0.5
UMA_VEZ = {'afraid', 'greet_03', 'Child points', 'Child shrugs', 'laugh_01'}
# linha do tempo de corpo por personagem: lista de (início, ação)
seg = {}
for n in P:
    falas = [f for f in C['falas'] if f['quem'] == n]
    lst = []; nf = 0
    for i in range(nF):
        t = i / FPS
        acao = None
        for d in C['direcao'][n]:
            if d['s'] <= t < d['e'] and d['acao']:
                acao = (MAPA[n][d['acao']], d['s']); break
        if acao is None:
            f = next((f for f in falas if f['s'] <= t < f['e']), None)
            if f:
                k5 = falas.index(f); acao = (FALAR[n][k5 % len(FALAR[n])], f['s'])
            else:
                acao = (OUVIR[n], None)
        if not lst or lst[-1][1] != acao[0] or (acao[1] is not None and lst[-1][2] != acao[1]):
            lst.append((t, acao[0], acao[1]))
    seg[n] = lst
# Piá e Lauro entram caminhando
ENTRA = {'lauro': (0.0, 2.6, Vector((-0.42 - 0.77 * 2.6, 4.1))), 'pia': (0.9, 3.3, Vector((0.42 + 0.51 * 2.4, 4.1)))}

def pose_de(arm, act, fr, sem_raiz=False):
    arm.animation_data.action = act
    sc.frame_set(int(fr))
    M = {pb.name: pb.matrix_basis.copy() for pb in arm.pose.bones}
    if sem_raiz:  # tira o avanço do quadril (o objeto anda pelo caminho)
        hb = arm.pose.bones['mixamorig:Hips']; R = hb.bone.matrix_local.to_3x3()
        l, r, s = M[hb.name].decompose(); la = R @ l; la.x = 0; la.y = 0
        M[hb.name] = Matrix.LocRotScale(R.inverted() @ la, r, s)
    return M
def quadro_de(n, idx, t):
    t0, nome, _ = seg[n][idx]
    act = achar(P[n][2], nome); Lf = act.frame_range[1]
    f = (t - t0) * FPS
    if n == 'lauro' and nome != 'walk': f *= LENTO  # Lauro mais calmo
    if nome == 'walk' or nome not in UMA_VEZ: f = f % Lf
    else: f = min(f, Lf - 1)
    return act, f, nome == 'walk'
def corpo(n, t):
    arm = P[n][0]
    idx = max(i for i, s in enumerate(seg[n]) if t >= s[0])
    act, f, w = quadro_de(n, idx, t); A = pose_de(arm, act, f, w)
    q = sstep(0, 0.35, t - seg[n][idx][0])
    if idx > 0 and q < 1:
        pa, pf, pw = quadro_de(n, idx - 1, t); B = pose_de(arm, pa, pf, pw)
        for k5 in A:
            la, ra, sa = B[k5].decompose(); lb, rb, sb = A[k5].decompose()
            A[k5] = Matrix.LocRotScale(la.lerp(lb, q), ra.slerp(rb, q), sa.lerp(sb, q))
    # Lauro mais sério: gesto amortecido, puxado para o parado (menos o andar e o apontar do selo)
    nome_at = seg[n][idx][1]
    if n == 'lauro' and nome_at not in ('walk', 'greet_03'):
        ia = achar(P[n][2], 'idle'); I = pose_de(arm, ia, (t * FPS * LENTO) % ia.frame_range[1])
        for k5 in A:
            la, ra, sa = A[k5].decompose(); lb, rb, sb = I[k5].decompose()
            A[k5] = Matrix.LocRotScale(la.lerp(lb, CALMA), ra.slerp(rb, CALMA), sa.lerp(sb, CALMA))
    arm.animation_data.action = None
    for pb in arm.pose.bones: pb.matrix_basis = A[pb.name]
    # posição e giro
    t0, t1, p0 = ENTRA[n]
    if t < t1:
        u = max(0.0, (t - t0) / (t1 - t0)); pos = p0.lerp(POS[n], u)
        yaw = math.radians(90) if n == 'lauro' else math.radians(-90)
        if t > t1 - 0.5: yaw = yaw + (YAW[n] - yaw) * sstep(t1 - 0.5, t1, t)
    else:
        pos = POS[n]; yaw = YAW[n]
    arm.location = Vector((pos.x, pos.y, chao(pos.x, pos.y))); arm.rotation_euler = (0, 0, yaw)

# rosto: pesos por quadro (pré-calculados e suavizados)
DEF = {'sorriso': 0.18}
rosto = {n: [] for n in P}
for n in P:
    cur = dict(DEF)
    for i in range(nF):
        t = i / FPS
        alvo = dict(DEF)
        for d in C['direcao'][n]:
            if d['s'] <= t < d['e']: alvo = dict(d['rosto']); break
        ks = set(cur) | set(alvo)
        cur = {k5: cur.get(k5, 0) + (alvo.get(k5, 0) - cur.get(k5, 0)) * 0.25 for k5 in ks}
        w5 = dict(cur)
        b = C['boca'][n][min(int(round(t * 30)), len(C['boca'][n]) - 1)]
        if b:
            for k5 in ('abrir', 'largo', 'redondo', 'apertar', 'fv', 'labio_cima', 'labio_baixo'): w5[k5] = b.get(k5, 0)
            w5['sorriso'] = min(w5.get('sorriso', 0), 0.25) + b.get('sorriso', 0)
        for tp in C['piscadas'][n]:
            dd = t - tp
            if 0 <= dd < 0.17 and w5.get('piscar_d', 0) < 0.5:
                v = 0.85 * math.sin(dd / 0.17 * math.pi); w5['piscar_d'] = max(w5.get('piscar_d', 0), v); w5['piscar_e'] = max(w5.get('piscar_e', 0), v)
        rosto[n].append(w5)

# Cusco: chega quando o Lauro chama, para entre os dois, late (selo), vai para o lado do Piá e late de novo no fim
CU = C['cusco']; SELO = C['selo']
(a0, a1, _, _), (b0, b1, _, _) = CU['trechos']
PA, PB, PC = Vector((2.6, 3.25)), Vector((0.0, 3.25)), Vector((0.62, 3.3))
CL = cus_act.frame_range[1]
def gira(pb, eixo, graus):
    W3 = cus_arm.matrix_world.to_3x3().normalized()
    Bw = (W3 @ pb.bone.matrix_local.to_3x3()).to_quaternion()
    pb.rotation_mode = 'QUATERNION'
    pb.rotation_quaternion = (Bw.inverted() @ Quaternion(eixo, math.radians(graus)) @ Bw) @ pb.rotation_quaternion
def cusco(t):
    cus_arm.hide_render = t < a0 - 0.3
    if t < a1:
        u = max(0.0, (t - a0) / (a1 - a0)); pos = PA.lerp(PB, 1 - (1 - u) ** 1.5); yaw = -90; andando = True
    elif t < b0:
        pos = PB; yaw = -90 + 90 * sstep(a1, a1 + 0.5, t); andando = False
    elif t < b1:
        u = (t - b0) / (b1 - b0); pos = PB.lerp(PC, sstep(0, 1, u)); yaw = 75 * (1 - sstep(b1 - 0.4, b1, t)); andando = True
    else:
        pos = PC; yaw = -20; andando = False
    cus_arm.animation_data.action = cus_act
    sc.frame_set(int(((t - a0) * FPS * 1.15) % CL) if andando else 0)
    M = {pb.name: pb.matrix_basis.copy() for pb in cus_arm.pose.bones}
    cus_arm.animation_data.action = None
    for pb in cus_arm.pose.bones: pb.matrix_basis = M[pb.name]
    cus_arm.location = Vector((pos.x, pos.y, chao(pos.x, pos.y))); cus_arm.rotation_euler = (0, 0, math.radians(yaw))
    bpy.context.view_layer.update()
    pb = cus_arm.pose.bones
    if not andando:
        ww = 28 * math.sin(t * 2 * math.pi * 3.2)
        for k5 in range(3): gira(pb[f'tripo::Tail_{k5}'], Vector((0, 0, 1)), ww * 0.5)
    for tl in [x for l0 in CU['latidos'] for x in (l0, l0 + 0.32)]:
        if tl <= t < tl + 0.28:
            gira(pb['tripo::Head_0'], Vector((1, 0, 0)), 14 * math.sin((t - tl) / 0.28 * math.pi))

# ================================================= câmera (função só do tempo, suavizada)
falas = C['falas']
def quem_fala(t):
    f = next((f for f in falas if f['s'] - 0.2 <= t < f['e'] + 0.2), None)
    return f['quem'] if f else None
def em_quadro(t):
    return any(a - 0.4 <= t <= b + 0.3 for a, b in C['quadros_2d'])
raw = []
for i in range(nF):
    t = i / FPS
    q = quem_fala(t)
    x = {'lauro': -0.16, 'pia': 0.16}.get(q, 0.0)
    if t < 3.3: x = -0.1
    if a0 - 0.3 < t < b1 + 1.5: x = 0.15  # mostra o Cusco
    d = 3.7 if q else 4.0
    sh = 0.0
    if em_quadro(t): d, sh = 4.6, 0.17
    if t < 3.0: d = 4.4
    raw.append((x, d, sh))
def suave(i, k5, sig=14):
    tot = wsum = 0
    for j in range(max(0, i - 3 * sig), min(nF, i + 3 * sig + 1)):
        w5 = math.exp(-((j - i) / sig) ** 2 / 2); tot += raw[j][k5] * w5; wsum += w5
    return tot / wsum
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = 35; cam.data.clip_end = 500
# zoom no Cusco na hora do selo: chega perto, baixo, com ele inteiro na parte de baixo da tela (o selo cai no meio)
Z0, Z1 = a1 - 0.7, SELO + 1.5
def zoom(t):
    return sstep(Z0, Z0 + 0.55, t) * (1 - sstep(Z1, Z1 + 0.7, t))
def poe_camera(i):
    x, d, sh = suave(i, 0), suave(i, 1), suave(i, 2)
    t = i / FPS
    alvo = Vector((x, 4.1, chao(0, 4.1) + 0.55))
    ang = math.radians(-6 + 12 * math.sin(t / DUR * math.pi))
    loc = alvo + Vector((math.sin(ang) * d, -math.cos(ang) * d, 0.25))
    mira = alvo + Vector((0, 0, 0.1))
    z = zoom(t)
    if z > 0:
        c = Vector((PB.x, PB.y, chao(PB.x, PB.y)))
        mira_c = c + Vector((0, 0, 0.3))
        ang_c = math.radians(12 - 6 * sstep(Z0, Z1, t))  # leve giro em volta dele
        loc_c = mira_c + Vector((math.sin(ang_c) * 1.35, -math.cos(ang_c) * 1.35, 0.12))
        loc = loc.lerp(loc_c, z); mira = mira.lerp(mira_c, z); sh = sh * (1 - z) + 0.16 * z
    cam.location = loc
    cam.rotation_euler = (mira - loc).to_track_quat('-Z', 'Y').to_euler()
    cam.data.shift_y = sh

# ================================================= render
sc.render.engine = 'CYCLES'; sc.cycles.samples = 10; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 1; sc.cycles.transparent_max_bounces = 4
sc.render.resolution_x = 1080; sc.render.resolution_y = 1920; sc.render.resolution_percentage = 50
sc.render.use_persistent_data = True
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 92
sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Punchy'
except Exception: pass
quadros = SO if SO is not None else range(DE, ATE if ATE is not None else nF)
t_ini = time.time()
for i in quadros:
    t = i / FPS
    for n in P:
        corpo(n, t)
        kb = P[n][1].data.shape_keys.key_blocks
        for k5 in kb[1:]: k5.value = 0
        for k5, v in rosto[n][i].items():
            if k5 in kb: kb[k5].value = v
    cusco(t)
    poe_camera(i)
    sc.render.filepath = f'{OUT}/f{i:04d}.jpg'
    bpy.ops.render.render(write_still=True)
    if i % 48 == 0: print('quadro', i, nF, round(time.time() - t_ini), flush=True)
print('ok', nF)
