"""
Coxilha em 3D (teste): terreno com morros, capim, céu de pôr do sol, cerca, galpão e araucárias do Tripo,
com o Piá (Tripo + rosto) caminhando e a câmera girando em volta.

Uso (dentro de remotion/):
    python3 tools/cenario3d.py pia_rig_rosto.blend out/cenario3d [quadros: 0,60,120 para teste]
Precisa de public/3d/cenario/{galpao,araucaria}.glb. Grava out/cenario3d/fNNNN.png (540x960).
Escala: 1 unidade ≈ 1,38 m (o Piá tem 0,98 de altura ≈ 1,35 m).
"""
import bpy, bmesh, sys, os, math, random, time
from mathutils import Vector, Matrix, noise
BL, OUT = sys.argv[1], sys.argv[2]
SO = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else None
os.makedirs(OUT, exist_ok=True)
FPS, DUR = 24, 9.0
bpy.ops.wm.open_mainfile(filepath=BL)
sc = bpy.context.scene
arm = [o for o in sc.objects if o.type == 'ARMATURE'][0]
body = [o for o in sc.objects if o.type == 'MESH'][0]
KB = body.data.shape_keys.key_blocks
ACT = {a.name.split('|')[1]: a for a in bpy.data.actions}
def achar(k):
    return [v for n, v in ACT.items() if n.lower().startswith(k.lower())][0]
random.seed(3)

def sstep(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)

# ------------------------------------------------ terreno: plano perto do Piá, coxilhas em volta
def altura(x, y):
    r = math.hypot(x, y - 6)
    h = 2.2 * noise.noise(Vector((x / 38, y / 38, 0.3))) + 0.9 * noise.noise(Vector((x / 14, y / 14, 1.7)))
    h = max(h, -0.6) + 0.5
    return h * sstep(9, 30, r) + 0.04 * noise.noise(Vector((x / 2, y / 2, 5)))

me = bpy.data.meshes.new('terreno'); bm = bmesh.new()
N, L = 220, 260.0
bmesh.ops.create_grid(bm, x_segments=N, y_segments=N, size=L / 2)
for v in bm.verts:
    v.co.y += 90  # o terreno se estende mais para trás
    v.co.z = altura(v.co.x, v.co.y)
bm.to_mesh(me); bm.free()
terreno = bpy.data.objects.new('terreno', me); sc.collection.objects.link(terreno)
for p in me.polygons: p.use_smooth = True

def mat_campo():
    m = bpy.data.materials.new('campo'); m.use_nodes = True
    nt = m.node_tree; N_ = nt.nodes; Lk = nt.links
    bsdf = N_['Principled BSDF']; bsdf.inputs['Roughness'].default_value = 0.95
    tex = N_.new('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value = 0.08
    tex2 = N_.new('ShaderNodeTexNoise'); tex2.inputs['Scale'].default_value = 1.5
    ramp = N_.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (0.05, 0.13, 0.02, 1); ramp.color_ramp.elements[1].color = (0.22, 0.3, 0.06, 1)
    mix = N_.new('ShaderNodeMath'); mix.operation = 'MULTIPLY_ADD'; mix.inputs[1].default_value = 0.35
    Lk.new(tex2.outputs['Fac'], mix.inputs[0]); Lk.new(tex.outputs['Fac'], mix.inputs[2])
    Lk.new(mix.outputs[0], ramp.inputs['Fac'])
    # neblina pela distância da câmera (morros ao longe ficam azulados)
    cam = N_.new('ShaderNodeCameraData')
    fog = N_.new('ShaderNodeMapRange'); fog.inputs['From Min'].default_value = 25; fog.inputs['From Max'].default_value = 140
    Lk.new(cam.outputs['View Distance'], fog.inputs['Value'])
    mixc = N_.new('ShaderNodeMix'); mixc.data_type = 'RGBA'
    mixc.inputs['B'].default_value = (0.55, 0.42, 0.36, 1)
    Lk.new(fog.outputs['Result'], mixc.inputs['Factor']); Lk.new(ramp.outputs['Color'], mixc.inputs['A'])
    Lk.new(mixc.outputs['Result'], bsdf.inputs['Base Color'])
    return m
terreno.data.materials.append(mat_campo())

# caminho de chão batido por onde o Piá anda
pm = bpy.data.meshes.new('trilha'); bm = bmesh.new()
bmesh.ops.create_grid(bm, x_segments=4, y_segments=40, size=1)
for v in bm.verts:
    v.co.x *= 0.45 + 0.1 * math.sin(v.co.y * 3); v.co.y = v.co.y * 9 + 4
    v.co.x += 0.6 * math.sin(v.co.y / 5); v.co.z = altura(v.co.x, v.co.y) + 0.006
bm.to_mesh(pm); bm.free()
trilha = bpy.data.objects.new('trilha', pm); sc.collection.objects.link(trilha)
mt = bpy.data.materials.new('terra'); mt.use_nodes = True
mt.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.2, 0.11, 0.05, 1)
mt.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1
trilha.data.materials.append(mt)

# ------------------------------------------------ capim (instâncias) perto da câmera
lm = bpy.data.meshes.new('lamina'); bm = bmesh.new()
for k in range(5):
    a = k * 2 * math.pi / 5 + random.uniform(-0.3, 0.3); h = random.uniform(0.09, 0.17); inc = random.uniform(0.15, 0.4)
    dx, dy = math.cos(a), math.sin(a); w = 0.008
    v1 = bm.verts.new((-dy * w, dx * w, 0)); v2 = bm.verts.new((dy * w, -dx * w, 0)); v3 = bm.verts.new((dx * inc * h, dy * inc * h, h))
    bm.faces.new((v1, v2, v3))
bm.to_mesh(lm); bm.free()
lamina = bpy.data.objects.new('lamina', lm); sc.collection.objects.link(lamina); lamina.hide_render = True
mg = bpy.data.materials.new('capim'); mg.use_nodes = True; nt = mg.node_tree
oi = nt.nodes.new('ShaderNodeObjectInfo'); rp = nt.nodes.new('ShaderNodeValToRGB')
rp.color_ramp.elements[0].color = (0.12, 0.25, 0.04, 1); rp.color_ramp.elements[1].color = (0.45, 0.48, 0.14, 1)
nt.links.new(oi.outputs['Random'], rp.inputs['Fac']); nt.links.new(rp.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
nt.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.8
lamina.data.materials.append(mg)
# tufos de capim espalhados de verdade na malha (de pé, inclinados, mais densos perto da trilha)
cm = bpy.data.meshes.new('capim'); bm = bmesh.new()
base = [[tuple(lm.vertices[i].co) for i in p.vertices] for p in lm.polygons]
uv_rand = []
for k in range(80000):
    x = random.uniform(-8, 8); y = random.uniform(-3, 20)
    xt = 0.6 * math.sin(y / 5)
    if abs(x - xt) < 0.55 and random.random() < 0.85:
        continue  # a trilha fica mais limpa
    z = altura(x, y); r = random.uniform(0, 2 * math.pi); e = random.uniform(0.35, 0.8)
    c, sn = math.cos(r), math.sin(r)
    for tri in base:
        vs = [bm.verts.new((x + (px * c - py * sn) * e, y + (px * sn + py * c) * e, z + pz * e)) for px, py, pz in tri]
        bm.faces.new(vs)
bm.to_mesh(cm); bm.free()
capim = bpy.data.objects.new('capim', cm); sc.collection.objects.link(capim)
mg2 = bpy.data.materials.new('capim2'); mg2.use_nodes = True; nt = mg2.node_tree
tc = nt.nodes.new('ShaderNodeTexNoise'); tc.inputs['Scale'].default_value = 3.0
rp = nt.nodes.new('ShaderNodeValToRGB')
rp.color_ramp.elements[0].color = (0.05, 0.13, 0.02, 1); rp.color_ramp.elements[1].color = (0.22, 0.28, 0.06, 1)
nt.links.new(tc.outputs['Fac'], rp.inputs['Fac']); nt.links.new(rp.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
nt.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.7
capim.data.materials.append(mg2)

# ------------------------------------------------ céu e sol de fim de tarde
w = bpy.data.worlds.new('ceu'); sc.world = w; w.use_nodes = True; nt = w.node_tree
sky = nt.nodes.new('ShaderNodeTexSky'); sky.sky_type = 'MULTIPLE_SCATTERING'
SUN_EL, SUN_AZ = math.radians(9), math.radians(200)
try:
    sky.sun_elevation = SUN_EL; sky.sun_rotation = SUN_AZ; sky.altitude = 200; sky.air_density = 1.4
except Exception as ex:
    print('ceu', ex)
nt.links.new(sky.outputs['Color'], nt.nodes['Background'].inputs['Color'])
nt.nodes['Background'].inputs['Strength'].default_value = 0.09
sol = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN')); sc.collection.objects.link(sol)
sol.data.energy = 4.2; sol.data.color = (1.0, 0.72, 0.45); sol.data.angle = math.radians(1.5)
# direção do sol (de onde vem a luz): sun_rotation conta a partir de +Y no sentido horário visto de cima
dirx, diry = math.sin(SUN_AZ), math.cos(SUN_AZ)
sol.rotation_euler = (Vector((-dirx, -diry, -math.tan(SUN_EL))).normalized()).to_track_quat('-Z', 'Y').to_euler()
fill = bpy.data.objects.new('ceu_luz', bpy.data.lights.new('ceu_luz', 'SUN')); sc.collection.objects.link(fill)
fill.data.energy = 0.35; fill.data.color = (0.7, 0.8, 1.0); fill.rotation_euler = (math.radians(30), 0, math.radians(20))

# ------------------------------------------------ modelos do Tripo
def importa(path, pos, esc, rotz):
    """importa o .glb, junta numa malha só com 1 de altura, base no chão e centro em x/y; esc = altura final"""
    antes = set(sc.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    novos = [o for o in sc.objects if o not in antes]
    malhas = [o for o in novos if o.type == 'MESH']
    for o in malhas:
        o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix.Identity(4)
    for o in novos:
        if o.type != 'MESH': bpy.data.objects.remove(o)
    ob = malhas[0]
    if len(malhas) > 1:
        bpy.ops.object.select_all(action='DESELECT')
        for o in malhas: o.select_set(True)
        bpy.context.view_layer.objects.active = ob; bpy.ops.object.join()
    vs = [v.co for v in ob.data.vertices]
    mn = Vector([min(v[i] for v in vs) for i in range(3)]); mx = Vector([max(v[i] for v in vs) for i in range(3)])
    h = mx.z - mn.z
    ob.data.transform(Matrix.Scale(1 / h, 4) @ Matrix.Translation(-Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mn.z))))
    ob.scale = (esc, esc, esc); ob.rotation_euler = (0, 0, rotz)
    ob.location = Vector((pos[0], pos[1], altura(pos[0], pos[1]) - 0.02 * esc))
    return [ob]
GAL = 'public/3d/cenario/galpao.glb'; ARA = 'public/3d/cenario/araucaria.glb'
importa(GAL, (-4.8, 8.5), 3.4, math.radians(-28))
base_ara = importa(ARA, (5.5, 14), 9.0, 0.4)
for (x, y, e, r) in [(-11, 22, 12, 1.3), (15, 30, 13, 2.2), (-3, 38, 11, 0.8), (26, 48, 14, 3.0), (-22, 44, 12.5, 4.1), (8, 60, 15, 5.5), (-40, 70, 14, 1.9)]:
    for o in base_ara:
        if o.type == 'MESH':
            c = o.copy(); sc.collection.objects.link(c)
            c.scale = (e, e, e); c.rotation_euler = (0, 0, r); c.location = Vector((x, y, altura(x, y) - 0.2))

# cerca de madeira (moirões + 3 fios de arame) ao lado da trilha
mc = bpy.data.materials.new('moirao'); mc.use_nodes = True
mc.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.16, 0.09, 0.045, 1)
ma = bpy.data.materials.new('arame'); ma.use_nodes = True
ma.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.35, 0.35, 0.33, 1); ma.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0.8
pts = []
for k in range(22):
    y = -6 + k * 1.9; x = 2.6 + 0.15 * math.sin(k)
    z = altura(x, y)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.04, depth=0.95, location=(x, y, z + 0.4), vertices=8)
    o = bpy.context.object; o.rotation_euler = (random.uniform(-0.05, 0.05), random.uniform(-0.05, 0.05), 0); o.data.materials.append(mc)
    pts.append((x, y, z))
for hz in (0.32, 0.55, 0.78):
    for a, b in zip(pts[:-1], pts[1:]):
        va, vb = Vector((a[0], a[1], a[2] + hz)), Vector((b[0], b[1], b[2] + hz))
        bpy.ops.mesh.primitive_cylinder_add(radius=0.004, depth=(vb - va).length, location=(va + vb) / 2, vertices=5)
        o = bpy.context.object; o.rotation_euler = (vb - va).to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(ma)

# ------------------------------------------------ Piá: caminha pela trilha, para e acena
arm.animation_data_create()
hips = arm.pose.bones['mixamorig:Hips']
arm.location = Vector((0, 4.2, altura(0, 4.2)))
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = 35; cam.data.clip_end = 600
sc.render.engine = 'CYCLES'; sc.cycles.samples = 16; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
sc.render.resolution_x = 1080; sc.render.resolution_y = 1920; sc.render.resolution_percentage = 50
sc.render.use_persistent_data = True; sc.render.film_transparent = False
sc.view_settings.view_transform = 'AgX'
for lk in ('AgX - Punchy', 'AgX - Medium High Contrast'):
    try:
        sc.view_settings.look = lk; break
    except Exception:
        pass
print('look', sc.view_settings.look)
ALEGRE = {'sorriso': 0.45, 'olhos_apertar': 0.3}
nF = int(DUR * FPS)
WALK_N = 150   # 6,25 s de caminhada
piscadas = {int(t * FPS) for t in (1.1, 3.9, 6.6, 8.2)}
t0 = time.time()
for i in (SO if SO is not None else range(nF)):
    t = i / FPS
    if i < WALK_N:
        arm.animation_data.action = achar('child walks'); sc.frame_set(i)
    else:
        arm.animation_data.action = achar('greet_01'); sc.frame_set(min(i - WALK_N, 80))
    p = arm.matrix_world @ hips.head
    # câmera gira em volta do Piá (de -35° a +25°), baixa, olhando para o peito dele
    u = sstep(0, DUR, t)
    ang = math.radians(-35 + 60 * u)
    d = 3.4 - 0.6 * u
    alvo = Vector((p.x, p.y, altura(p.x, p.y) + 0.55))
    cam.location = alvo + Vector((math.sin(ang) * d, -math.cos(ang) * d, 0.05 + 0.25 * (1 - u)))
    cam.rotation_euler = (alvo + Vector((0, 0, 0.25)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    for kb in KB[1:]: kb.value = 0
    for k, v in ALEGRE.items(): KB[k].value = v
    for dd, vv in ((0, 0.5), (1, 0.85), (2, 0.85), (3, 0.4)):
        if i - dd in piscadas: KB['piscar_d'].value = KB['piscar_e'].value = vv
    sc.render.filepath = f'{OUT}/f{i:04d}.png'; bpy.ops.render.render(write_still=True)
    if i % 24 == 0: print('quadro', i, nF, round(time.time() - t0), flush=True)
bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/cena.blend')
