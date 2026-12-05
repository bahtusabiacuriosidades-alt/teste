"""
Render (Blender/Cycles, fundo transparente) da vitrine do Tripo com rosto.
Uso:  python3 tools/tripo_reel_render.py personagem.blend out/tripo_reel [quadros: 0,100,200 para teste]
Lê out/tripo_reel/timeline.json (tools/tripo_reel.py) e grava out/tripo_reel/fr/fNNNN.png (540x960).
"""
import bpy, sys, os, math, json, time
from mathutils import Vector
BL, OUT = sys.argv[1], sys.argv[2]
SO = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else None
T = json.load(open(f'{OUT}/timeline.json'))
os.makedirs(f'{OUT}/fr', exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=BL)
sc = bpy.context.scene
arm = [o for o in sc.objects if o.type == 'ARMATURE'][0]
body = [o for o in sc.objects if o.type == 'MESH'][0]
KB = body.data.shape_keys.key_blocks
ACT = {a.name.split('|')[1]: a for a in bpy.data.actions}
def achar(k):
    for n, a in ACT.items():
        if n.lower().startswith(k.lower()): return a
    raise SystemExit('sem ação ' + k)
arm.animation_data_create()
hips = arm.pose.bones['mixamorig:Hips']
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.rotation_euler = (math.radians(87.5), 0, 0); cam.data.lens = 60
PLANO = {'inteiro': (3.0, 0.52, 0.12), 'medio': (1.55, 0.64, 0.06)}  # distância, altura, shift
def sun(rot, e, cor):
    l = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); l.data.energy = e; l.data.color = cor; l.data.angle = math.radians(6)
    l.rotation_euler = [math.radians(a) for a in rot]; sc.collection.objects.link(l)
sun((50, 0, -35), 3.2, (1.0, 0.9, 0.78)); sun((70, 0, 140), 1.2, (0.75, 0.85, 1.0)); sun((80, 0, 0), 0.6, (1, 0.95, 0.9))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.85, 0.8, 0.75, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.55
bpy.ops.mesh.primitive_plane_add(size=40); bpy.context.object.is_shadow_catcher = True
sc.render.film_transparent = True; sc.render.use_persistent_data = True
sc.render.engine = 'CYCLES'; sc.cycles.samples = 10; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
sc.render.resolution_x = 1080; sc.render.resolution_y = 1920; sc.render.resolution_percentage = 50
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
def hxy():
    p = arm.matrix_world @ hips.head
    return Vector((p.x, p.y, 0))
def sm(x):
    x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
# por quadro: clipe, quadro da ação, câmera (com transição de 0,5 s entre planos)
seq = []
for ci, c in enumerate(T['clipes']):
    for k in range(c['n']):
        seq.append((ci, k))
FPS = T['fps']; TR = int(0.5 * FPS)
def plano(i):
    ci, k = seq[i]
    cur = PLANO[T['clipes'][ci]['plano']]
    if ci > 0 and k < TR:
        prev = PLANO[T['clipes'][ci - 1]['plano']]
        q = sm(k / TR)
        return tuple(prev[j] * (1 - q) + cur[j] * q for j in range(3))
    return cur
alvo = None
t0 = time.time()
quadros = SO if SO is not None else range(len(seq))
for i in quadros:
    ci, k = seq[i]
    c = T['clipes'][ci]
    if arm.animation_data.action is not achar(c['acao']):
        arm.animation_data.action = achar(c['acao'])
    sc.frame_set(c['ini']); h0 = hxy()
    sc.frame_set(c['ini'] + k); h = hxy()
    pos = h0 + (h - h0) * c['segue']
    alvo = pos if alvo is None or k == 0 and c['segue'] == 0 and False else pos
    d, zc, sh = plano(i)
    cam.location = Vector((pos.x, pos.y - d, zc)); cam.data.shift_y = sh
    for kb in KB[1:]:
        kb.value = 0.0
    for nm, v in T['rosto'][i].items():
        if nm in KB: KB[nm].value = v
    sc.render.filepath = f'{OUT}/fr/f{i:04d}.png'
    bpy.ops.render.render(write_still=True)
    if i % 24 == 0: print('quadro', i, len(seq), round(time.time() - t0), flush=True)
