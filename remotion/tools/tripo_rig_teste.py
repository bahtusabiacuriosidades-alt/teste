import bpy, sys, math, time
from mathutils import Vector, Quaternion, Matrix
argv = sys.argv[sys.argv.index('--') + 1:]
FBX, OUT, MODE = argv[0], argv[1], argv[2]
TIMES = [float(x) for x in argv[3].split(',')] if len(argv) > 3 else []
FPS = 24
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=FBX)
arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]
me = [o for o in bpy.data.objects if o.type == 'MESH'][0]
P = arm.pose.bones
W3 = arm.matrix_world.to_3x3().normalized()
def B(n): return P['mixamorig:' + n]
AX = {'x': Vector((1, 0, 0)), 'y': Vector((0, 1, 0)), 'z': Vector((0, 0, 1))}
def setrot(name, rots):
    pb = B(name)
    R = Quaternion()
    for ax, deg in rots:
        R = Quaternion(AX[ax], math.radians(deg)) @ R
    Bw = (W3 @ pb.bone.matrix_local.to_3x3()).to_quaternion()
    pb.rotation_mode = 'QUATERNION'
    pb.rotation_quaternion = Bw.inverted() @ R @ Bw

def sm(x):  # smoothstep 0..1
    x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
# linha do tempo (s): cada ação com entrada/saída suave
ACOES = [('andar', 0.0, 3.2), ('falar', 3.2, 6.0), ('apontar', 6.0, 8.4), ('rir', 8.4, 10.6), ('ombros', 10.6, 12.8)]
DUR = 13.6
def peso(t, a, b, f=0.35):
    return sm((t - a) / f) * sm((b - t) / f)

def dedos(lado, curl, idx=None, pol=None):
    """curl em graus para os 4 dedos; idx substitui o indicador; pol o polegar"""
    s = 1 if lado == 'Left' else -1
    for d in ('Index', 'Middle', 'Ring', 'Pinky'):
        c = idx if (d == 'Index' and idx is not None) else curl
        for k in (1, 2, 3):
            setrot(f'{lado}Hand{d}{k}', [('y', s * c * (0.8 if k == 1 else 1.0))])
    pc = curl * 0.5 if pol is None else pol
    for k in (2, 3):
        setrot(f'{lado}HandThumb{k}', [('z', -s * pc)])

def pose(t):
    acc = {}  # bone -> list
    def add(n, ax, d):
        acc.setdefault(n, []).append((ax, d))
    root = Vector((0, 0, 0))
    # base: braços relaxados, respiração
    br = math.sin(t * 2 * math.pi / 3.2)
    for s, L in ((1, 'Left'), (-1, 'Right')):
        add(L + 'Arm', 'y', s * 16); add(L + 'ForeArm', 'x', -10)
    add('Spine1', 'x', -1.2 * br)
    fc = {'Left': 25, 'Right': 25}; idx = {'Left': None, 'Right': None}; pol = {'Left': None, 'Right': None}
    # ANDAR (vem caminhando em direção à câmera)
    w = peso(t, *ACOES[0][1:], f=0.25)
    if w > 0:
        ph = 2 * math.pi * t / 0.9
        for s, L, o in ((1, 'Left', 0), (-1, 'Right', math.pi)):
            sw = math.sin(ph + o)
            add(L + 'UpLeg', 'x', w * -24 * sw)
            add(L + 'Leg', 'x', w * 42 * max(0, math.sin(ph + o + 1.3)) + w * 6)
            add(L + 'Foot', 'x', w * -10 * sw)
            add(L + 'Arm', 'x', w * 20 * sw)
            add(L + 'ForeArm', 'x', w * -12)
        add('Spine', 'z', w * 4 * math.sin(ph)); add('Hips', 'z', -w * 5 * math.sin(ph))
        root.z += w * 0.012 * abs(math.cos(ph))
        add('Spine2', 'x', w * -3)
    # posição: anda de longe até o centro
    root.y += -0.55 * (1 - sm(t / 3.2)) * 0 + 0.9 * (1 - sm((t - 0.0) / 3.2))
    # FALAR gesticulando com as duas mãos
    w = peso(t, *ACOES[1][1:])
    if w > 0:
        g = math.sin(2 * math.pi * t * 1.6)
        g2 = math.sin(2 * math.pi * t * 1.1 + 1)
        for s, L, o in ((1, 'Left', 0), (-1, 'Right', 1.7)):
            add(L + 'Arm', 'x', w * (-22 + 8 * math.sin(2 * math.pi * t * 1.3 + o)))
            add(L + 'Arm', 'y', w * s * -6)
            add(L + 'ForeArm', 'x', w * (-62 + 14 * math.sin(2 * math.pi * t * 1.6 + o)))
            add(L + 'Hand', 'z', w * s * 55)
            add(L + 'Hand', 'x', w * 10 * g2)
            fc[L] = 25 - 15 * w
        add('Head', 'x', w * 5 * g); add('Head', 'z', w * 6 * g2); add('Spine2', 'z', w * 3 * g2)
    # APONTAR com a mão esquerda (lado direito da tela), olhando pra onde aponta
    w = peso(t, *ACOES[2][1:])
    if w > 0:
        add('LeftArm', 'x', w * -78); add('LeftArm', 'y', w * -26); add('LeftArm', 'z', w * 18)
        add('LeftForeArm', 'x', w * 4)
        add('LeftHand', 'z', w * 70)
        fc['Left'] = 25 + 60 * w; idx['Left'] = 25 * (1 - w); pol['Left'] = 25 + 30 * w
        add('Head', 'z', w * 22); add('Head', 'x', w * -6); add('Spine1', 'z', w * 7)
        add('RightArm', 'y', w * -4)
    # RIR: corpo pra trás, ombros tremendo, mãos na barriga
    w = peso(t, *ACOES[3][1:])
    if w > 0:
        sh = math.sin(2 * math.pi * t * 6.5)
        add('Spine', 'x', w * (-7 + 2.5 * sh)); add('Spine2', 'x', w * -5); add('Head', 'x', w * (-12 + 4 * sh))
        for s, L in ((1, 'Left'), (-1, 'Right')):
            add(L + 'Arm', 'x', w * 2); add(L + 'Arm', 'y', w * s * 2)
            add(L + 'ForeArm', 'x', w * -52); add(L + 'ForeArm', 'z', w * -s * 62)
            add(L + 'Hand', 'z', w * s * 30)
            add(L + 'Shoulder', 'y', w * -s * 6 * (0.5 + 0.5 * sh))
            fc[L] = 25 + 10 * w
        root.z += w * 0.004 * sh
    # DAR DE OMBROS: palmas pra cima, cabeça inclinada
    w = peso(t, *ACOES[4][1:])
    if w > 0:
        for s, L in ((1, 'Left'), (-1, 'Right')):
            add(L + 'Shoulder', 'y', w * -s * 14)
            add(L + 'Arm', 'x', w * -12); add(L + 'Arm', 'y', w * s * -8)
            add(L + 'ForeArm', 'x', w * -80); add(L + 'ForeArm', 'y', w * s * 22)
            add(L + 'Hand', 'z', w * s * 85)
            fc[L] = 25 - 18 * w
        add('Head', 'y', w * 12); add('Head', 'x', w * 4)
    for n, l in acc.items():
        setrot(n, l)
    for L in ('Left', 'Right'):
        dedos(L, fc[L], idx[L], pol[L])
    return root

sc = bpy.context.scene
# luz e câmera (fim de tarde, como o FundoCoxilha)
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (0, -3.0, 0.52); cam.rotation_euler = (math.radians(87.5), 0, 0); cam.data.lens = 60; cam.data.shift_y = 0.12
def sun(rot, e, cor):
    l = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); l.data.energy = e; l.data.color = cor; l.data.angle = math.radians(6)
    l.rotation_euler = [math.radians(a) for a in rot]; sc.collection.objects.link(l)
sun((50, 0, -35), 3.2, (1.0, 0.9, 0.78)); sun((70, 0, 140), 1.2, (0.75, 0.85, 1.0))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.85, 0.8, 0.75, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 0.55
bpy.ops.mesh.primitive_plane_add(size=20); chao = bpy.context.object; chao.is_shadow_catcher = True
sc.render.film_transparent = True
sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
sc.render.resolution_x = 1080; sc.render.resolution_y = 1920
sc.render.resolution_percentage = 50 if MODE == 'anim' else 30
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
base = arm.location.copy()
def apply(t):
    r = pose(t)
    arm.location = base + r
    bpy.context.view_layer.update()
if MODE == 'stills':
    for tt in TIMES:
        apply(tt); sc.render.filepath = f'{OUT}/s_{tt:05.2f}.png'; bpy.ops.render.render(write_still=True)
else:
    n = int(DUR * FPS); t0 = time.time()
    for i in range(n):
        apply(i / FPS); sc.render.filepath = f'{OUT}/f{i:04d}.png'; bpy.ops.render.render(write_still=True)
        if i % 24 == 0: print('quadro', i, n, round(time.time() - t0), flush=True)
