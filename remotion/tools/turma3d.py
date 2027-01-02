"""
A turma toda em 3D na coxilha: Lauro, Guria e Piá (Tripo + rosto) e o Cusco (Tripo), com falas já gravadas.

Uso (dentro de remotion/):
    python3 tools/turma3d.py out/cenario3d/cena.blend lauro.blend guria.blend cusco.fbx out/turma3d [quadros de teste: 0,100]
- cena.blend: saída do tools/cenario3d.py (terreno, céu, galpão, araucárias e o Piá)
- lauro.blend / guria.blend: saídas do tools/tripo_rosto.py
Grava out/turma3d/fNNNN.png (540x960), timeline.json e audio.wav.
"""
import bpy, sys, os, math, json, random, time, subprocess
from mathutils import Vector, Quaternion, Matrix
sys.path.insert(0, 'tools')
from visemas import build
CENA, BL_L, BL_G, FBX_C, OUT = sys.argv[1:6]
SO = [int(x) for x in sys.argv[6].split(',')] if len(sys.argv) > 6 else None
os.makedirs(OUT, exist_ok=True)
FPS = 24
bpy.ops.wm.open_mainfile(filepath=CENA)
sc = bpy.context.scene

def sstep(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a))); return t * t * (3 - 2 * t)

terreno = bpy.data.objects['terreno']
def chao(x, y):
    ok, loc, *_ = sc.ray_cast(bpy.context.evaluated_depsgraph_get(), Vector((x, y, 50)), Vector((0, 0, -1)))
    return loc.z if ok else 0.0

# ------------------------------------------------ personagens
def anexa(path):
    with bpy.data.libraries.load(path) as (src, dst):
        dst.objects = [n for n in src.objects]
        dst.actions = [n for n in src.actions]
    for o in dst.objects:
        sc.collection.objects.link(o)
    arm = [o for o in dst.objects if o.type == 'ARMATURE'][0]
    body = [o for o in dst.objects if o.type == 'MESH' and o.data.shape_keys][0]
    return arm, body, {a.name.split('|')[1]: a for a in dst.actions}

pia_arm = [o for o in sc.objects if o.type == 'ARMATURE'][0]
pia_body = [o for o in sc.objects if o.type == 'MESH' and o.data.shape_keys][0]
P = {'pia': (pia_arm, pia_body, {a.name.split('|')[1]: a for a in bpy.data.actions})}
P['lauro'] = anexa(BL_L)
P['guria'] = anexa(BL_G)
antes = set(sc.objects)
bpy.ops.import_scene.fbx(filepath=FBX_C)
cus = [o for o in sc.objects if o not in antes]
cus_arm = [o for o in cus if o.type == 'ARMATURE'][0]
cus_act = [a for a in bpy.data.actions if 'quadruped' in a.name][0]
def achar(acts, k):
    for n, a in acts.items():
        if n.lower().startswith(k.lower()): return a
    raise SystemExit('sem ação ' + k)

# posição e tamanho (1 unidade ≈ 1,38 m): Lauro 1,75 m, Guria 1,30 m, Piá 1,35 m, Cusco ~0,65 m até a orelha
LUGAR = {'lauro': (-0.8, 4.35, 0.32, 1.30), 'guria': (0.02, 4.2, 0.0, 0.96), 'pia': (0.78, 4.3, -0.3, 1.0)}
for n, (x, y, rz, s) in LUGAR.items():
    a = P[n][0]
    base = a.get('esc0', a.scale.x); a['esc0'] = base
    a.scale = (base * s,) * 3; a.rotation_euler = (0, 0, rz); a.location = Vector((x, y, chao(x, y)))
    a.animation_data_create()
cus_arm.animation_data_create()
CUS_S = 0.47
cus_arm.scale = (cus_arm.scale.x * CUS_S,) * 3

# ------------------------------------------------ roteiro (segundos)
FALAS = [  # quem, vídeo de origem, início, fim, quando entra
    ('lauro', 'v06', 0.0, 2.66, 0.4),
    ('guria', 'v06', 2.83, 4.93, 3.3),
    ('lauro', 'v09', 50.923, 52.692, 7.2),
]
T_LAT = 9.55      # latido do Cusco (selo)
DUR = 13.4
# corpo: (início, ação, quadro inicial da ação, repete?)
CORPO = {
    'lauro': [(0.0, 'complain_02', 20, True), (3.1, 'standing_relax', 0, True), (5.4, 'laugh_01', 0, False), (7.0, 'greet_03', 40, False), (9.9, 'clap', 60, True)],
    'guria': [(0.0, 'idle', 0, True), (3.2, 'frightened', 0, False), (5.3, 'laugh_01', 10, False), (7.2, 'idle', 80, True), (9.9, 'cheer', 60, True)],
    'pia':   [(0.0, 'idle', 30, True), (5.2, 'laugh_01', 0, False), (7.4, 'idle', 120, True), (9.9, 'clap', 40, True)],
}
ROSTO = {
    'alegre': {'sorriso': 0.45, 'olhos_apertar': 0.35}, 'curioso': {'sobr_sobe_d': 0.8, 'sobr_sobe_e': 0.3},
    'surpresa': {'sobr_sobe_d': 1, 'sobr_sobe_e': 1, 'arregalar': 1},
    'rindo': {'sorriso': 0.6, 'olhos_apertar': 1, 'sobr_sobe_d': 0.3, 'sobr_sobe_e': 0.3, 'abrir': 0.4, 'largo': 0.3},
    'maroto': {'sobr_sobe_d': 1, 'sorriso': 0.5, 'piscar_e': 0.3, 'piscar_d': 0.3},
    'piscadela': {'piscar_d': 0.85, 'sorriso': 0.55, 'sobr_sobe_e': 0.6},
}
EXPR = {
    'lauro': [(0.0, 'maroto'), (3.1, 'alegre'), (5.3, 'rindo'), (7.0, 'maroto'), (9.9, 'rindo'), (12.2, 'piscadela')],
    'guria': [(0.0, 'curioso'), (3.2, 'surpresa'), (5.3, 'rindo'), (7.2, 'curioso'), (9.9, 'rindo')],
    'pia':   [(0.0, 'curioso'), (5.2, 'rindo'), (7.4, 'curioso'), (9.6, 'surpresa'), (10.1, 'rindo')],
}
nF = int(DUR * FPS)
WR = {v: (json.load(open(f'src/data/{v}/words.json')), json.load(open(f'src/data/{v}/rms.json'))) for v in ('v06', 'v09')}
boca = {n: [None] * nF for n in P}
for quem, v, a, b, s in FALAS:
    fr, _, _ = build(WR[v][0], WR[v][1], [(a, b)], 0.0)
    for k in range(int((b - a) * FPS) + 1):
        j = int(round(k / FPS * 30)); i = int(s * FPS) + k
        if j < len(fr) and i < nF: boca[quem][i] = fr[j]
random.seed(11)
pisca = {n: set() for n in P}
for n in P:
    t = random.uniform(0.6, 1.8)
    while t < DUR:
        pisca[n].add(int(t * FPS)); t += random.uniform(2.4, 4.2)

def expr_em(n, t):
    seg = EXPR[n]; cur = seg[0][1]; prev = cur; t0 = 0
    for ts, e in seg:
        if t >= ts: prev, cur, t0 = cur, e, ts
    q = sstep(0, 0.3, t - t0)
    A, B = ROSTO[prev], ROSTO[cur]
    return {k: A.get(k, 0) * (1 - q) + B.get(k, 0) * q for k in set(A) | set(B)}

# ------------------------------------------------ pose por quadro, com mistura de 0,35 s entre ações
def pose_de(arm, act, fr):
    arm.animation_data.action = act
    sc.frame_set(int(fr)); sc.frame_set(int(fr))
    return {pb.name: pb.matrix_basis.copy() for pb in arm.pose.bones}

def corpo_em(n, t):
    arm, body, acts = P[n]
    seg = CORPO[n]
    idx = max(i for i, s in enumerate(seg) if t >= s[0])
    def quadro(i):
        t0, nome, f0, rep = seg[i]
        act = achar(acts, nome); L = act.frame_range[1]
        f = f0 + (t - t0) * FPS
        return act, (f % L if rep else min(f, L - 1))
    act, f = quadro(idx)
    A = pose_de(arm, act, f)
    q = sstep(0, 0.35, t - seg[idx][0])
    if idx > 0 and q < 1:
        pa, pf = quadro(idx - 1)
        B = pose_de(arm, pa, pf)
        for k in A:
            la, ra, sa = B[k].decompose(); lb, rb, sb = A[k].decompose()
            A[k] = Matrix.LocRotScale(la.lerp(lb, q), ra.slerp(rb, q), sa.lerp(sb, q))
    arm.animation_data.action = None
    for pb in arm.pose.bones:
        pb.matrix_basis = A[pb.name]

# Cusco: entra trotando pela direita, para na frente do Lauro, late, abana o rabo
C0, C1 = Vector((2.5, 3.3)), Vector((0.42, 3.3))
T_IN0, T_IN1 = 7.05, 9.35
cus_arm.rotation_euler = (0, 0, math.radians(-90))  # cabeça para -X (andando para a esquerda da tela)
CL = cus_act.frame_range[1]
def gira(pb, eixo, graus):
    W3 = cus_arm.matrix_world.to_3x3().normalized()
    Bw = (W3 @ pb.bone.matrix_local.to_3x3()).to_quaternion()
    R = Quaternion(eixo, math.radians(graus))
    pb.rotation_mode = 'QUATERNION'
    pb.rotation_quaternion = (Bw.inverted() @ R @ Bw) @ pb.rotation_quaternion
def cusco_em(t):
    u = sstep(T_IN0, T_IN1, t) if t < T_IN1 else 1.0
    # passada: a velocidade segue o trote (para no fim)
    lin = max(0.0, min(1.0, (t - T_IN0) / (T_IN1 - T_IN0)))
    pos = C0.lerp(C1, 1 - (1 - lin) ** 1.6) if t > T_IN0 else C0
    andando = T_IN0 - 0.3 < t < T_IN1 + 0.15
    cus_arm.animation_data.action = cus_act
    fr = ((t - T_IN0) * FPS * 1.15) % CL if andando else 0
    sc.frame_set(int(fr))
    M = {pb.name: pb.matrix_basis.copy() for pb in cus_arm.pose.bones}
    cus_arm.animation_data.action = None
    for pb in cus_arm.pose.bones: pb.matrix_basis = M[pb.name]
    cus_arm.location = Vector((pos.x, pos.y, chao(pos.x, pos.y)))
    pb = cus_arm.pose.bones
    if not andando:
        # vira a cabeça para a câmera e abana o rabo
        gira(pb['tripo::Head_0'], Vector((0, 0, 1)), 35 * sstep(T_IN1, T_IN1 + 0.4, t))
        w = 28 * math.sin((t - T_IN1) * 2 * math.pi * 3.2)
        for k in range(3): gira(pb[f'tripo::Tail_{k}'], Vector((0, 0, 1)), w * 0.5)
    # latido: cabeça sobe e desce rápido
    for tl in (T_LAT, T_LAT + 0.32):
        if tl <= t < tl + 0.28:
            gira(pb['tripo::Head_0'], Vector((1, 0, 0)), 14 * math.sin((t - tl) / 0.28 * math.pi))
    cus_arm.hide_render = t < T_IN0 - 0.4

# ------------------------------------------------ câmera e render
cam = sc.camera
cam.data.lens = 35
sc.cycles.samples = 12
alvo0 = Vector((0.0, 4.0, chao(0, 4.2) + 0.5))
t_ini = time.time()
quadros = SO if SO is not None else range(nF)
for i in quadros:
    t = i / FPS
    for n in P:
        corpo_em(n, t)
        kb = P[n][1].data.shape_keys.key_blocks
        for k in kb[1:]: k.value = 0
        for k, v in expr_em(n, t).items():
            if k in kb: kb[k].value = v
        if boca[n][i]:
            for k in ('abrir', 'largo', 'redondo', 'apertar', 'fv', 'labio_cima', 'labio_baixo'):
                kb[k].value = boca[n][i].get(k, 0)
            kb['sorriso'].value = min(kb['sorriso'].value, 0.25)
        for d, v in ((0, 0.5), (1, 0.85), (2, 0.85), (3, 0.4)):
            if i - d in pisca[n] and kb['piscar_d'].value < 0.5:
                kb['piscar_d'].value = kb['piscar_e'].value = v
    cusco_em(t)
    u = t / DUR
    ang = math.radians(-8 + 16 * sstep(0, 1, u))
    d = 4.5 - 0.8 * sstep(0, 1, u)
    cam.location = alvo0 + Vector((math.sin(ang) * d, -math.cos(ang) * d, 0.2))
    cam.rotation_euler = (alvo0 + Vector((0, 0, 0.12)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = f'{OUT}/f{i:04d}.png'
    bpy.ops.render.render(write_still=True)
    if i % 24 == 0: print('quadro', i, nF, round(time.time() - t_ini), flush=True)

# ------------------------------------------------ áudio
if SO is None:
    inp, flt = [], []
    for k, (quem, v, a, b, s) in enumerate(FALAS):
        inp += ['-ss', str(a), '-t', str(b - a), '-i', f'public/audio/{v}_voz.mp3']; ms = int(s * 1000)
        flt.append(f'[{k}:a]aformat=sample_rates=44100:channel_layouts=stereo,afade=t=in:d=0.02,afade=t=out:st={b - a - 0.05:.3f}:d=0.05,adelay={ms}|{ms}[v{k}]')
    sfx = [('vento', 0.0, 0.25), ('boing', 3.3, 0.3), ('patinhas', T_IN0, 0.35), ('latido_cusco2', T_LAT - 0.05, 0.8),
           ('aplauso', 9.95, 0.3), ('plim', DUR - 0.7, 0.3)]
    n = len(FALAS)
    for j, (nm, at, vol) in enumerate(sfx):
        inp += ['-i', f'public/sfx/{nm}.wav']; ms = int(at * 1000)
        flt.append(f'[{n + j}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume={vol},adelay={ms}|{ms}[s{j}]')
    k = n + len(sfx)
    inp += ['-t', str(DUR), '-i', 'public/audio/v07_musica.mp3']
    flt.append(f'[{k}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.45,afade=t=in:d=0.5,afade=t=out:st={DUR - 1.3:.2f}:d=1.3[m]')
    flt.append(''.join(f'[v{x}]' for x in range(n)) + ''.join(f'[s{j}]' for j in range(len(sfx))) + f'[m]amix=inputs={k + 1}:normalize=0,atrim=0:{DUR:.3f}[o]')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *inp, '-filter_complex', ';'.join(flt), '-map', '[o]', f'{OUT}/audio.wav'], check=True)
print('ok', nF)
