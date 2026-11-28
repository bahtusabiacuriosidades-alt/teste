"""
Quadros da HQ "Causos do Lauro" em 3D: personagens do Tripo (public/3d/tripo/*_anim.glb) posados osso por osso
na frente do galpão, render Cycles em 1080x1350 (4:5).

Uso (dentro de remotion/):
    python3 tools/hq_cena.py <quadro> <saida.png> [escala_%] [normal|albedo|ids]
Para o cartoon: renderizar normal e albedo e juntar com tools/hq_cartoon.py.
Quadros definidos em QUADROS (capa, ...).
Convenções (tools/spec3d/personagens.json): Z para cima, personagem olha para -Y, esquerda dele = +X.
Rotações em graus nos eixos do esqueleto: X+ inclina para a frente (braço X- levanta à frente),
braço.L Y- abre para o lado (R espelhado com Y+).
"""
import bpy, sys, math
from mathutils import Vector, Quaternion, Matrix

QUADRO, OUT = sys.argv[1], sys.argv[2]
PCT = int(sys.argv[3]) if len(sys.argv) > 3 else 100
X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)
ESC = {'lauro': 1.30, 'guria': 0.96, 'pia': 1.0, 'cusco': 0.47}

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c) + (1,)


def mat(name, cor, rough=0.6, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(cor); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    return m


def personagem(nome, pos, rotz_deg, rots, rosto=None):
    antes = set(sc.objects)
    bpy.ops.import_scene.gltf(filepath=f'public/3d/tripo/{nome}_anim.glb')
    novos = [o for o in sc.objects if o not in antes]
    arm = [o for o in novos if o.type == 'ARMATURE'][0]
    body = [o for o in novos if o.type == 'MESH' and o.parent == arm][0]
    for o in novos:
        if o.type == 'MESH' and o.parent is None:
            o.hide_render = True; o.hide_viewport = True
    arm.animation_data_clear() if arm.animation_data else None
    s = ESC[nome]
    arm.scale = (s, s, s); arm.rotation_euler = (0, 0, math.radians(rotz_deg)); arm.location = Vector(pos)
    rest = {b.name: b.matrix_local.to_quaternion() for b in arm.data.bones}
    for pb in arm.pose.bones:
        q = Quaternion()
        for axis, deg in rots.get(pb.name, []):
            q = Quaternion(Vector(axis), math.radians(deg)) @ q
        r = rest[pb.name]
        pb.rotation_mode = 'QUATERNION'
        pb.rotation_quaternion = r.inverted() @ q @ r
    if 'quadril_z' in rots:
        arm.location.z += rots['quadril_z'] * s
    if body.data.shape_keys:
        for kb in body.data.shape_keys.key_blocks[1:]:
            kb.value = 0.0
    if rosto and body.data.shape_keys:
        for k, v in rosto.items():
            body.data.shape_keys.key_blocks[k].value = v
    return arm, body


def dedos(c, lados=('L', 'R')):
    r = {}
    for sd in lados:
        r[f'dedos1.{sd}'] = [(X, c)]; r[f'dedos2.{sd}'] = [(X, c * 1.1)]
    return r


def cuia(parent_arm, bone, offset, rot, s=1.0):
    """cuia de porongo com bocal de prata, erva e bomba, presa ao osso"""
    objs = []
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=32, ring_count=16)
    o = bpy.context.object; o.scale = (0.062, 0.062, 0.072); o.data.materials.append(mat('porongo', '#5C3A21', 0.45))
    bpy.ops.object.shade_smooth(); objs.append(o)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.05, minor_radius=0.009, location=(0, 0, 0.05))
    o = bpy.context.object; o.data.materials.append(mat('prata', '#C9CCD1', 0.25, 1.0)); bpy.ops.object.shade_smooth(); objs.append(o)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.046, depth=0.004, location=(0, 0, 0.052))
    o = bpy.context.object; o.data.materials.append(mat('erva', '#6E8B3D', 0.9)); objs.append(o)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.0045, depth=0.13, location=(0.018, 0, 0.09), rotation=(0, math.radians(18), 0))
    o = bpy.context.object; o.data.materials.append(bpy.data.materials['prata']); objs.append(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join()
    c = bpy.context.object; c.name = 'cuia'
    c.scale = (s, s, s)
    if parent_arm is not None:
        c.parent = parent_arm; c.parent_type = 'BONE'; c.parent_bone = bone
        bpy.context.view_layer.update()
        c.matrix_parent_inverse = Matrix.Identity(4)
        pb = parent_arm.pose.bones[bone]
        # posição desejada no espaço do esqueleto -> converte para o espaço do osso (relativo à ponta)
        mw = parent_arm.matrix_world @ pb.matrix @ Matrix.Translation((0, pb.length, 0))
        c.matrix_world = Matrix.Translation(parent_arm.matrix_world @ Vector(offset)) @ Matrix.Rotation(math.radians(rot[0]), 4, 'X') @ Matrix.Rotation(math.radians(rot[1]), 4, 'Y') @ Matrix.Scale(s * ESC.get('cusco', 1), 4)
    return c


def cenario(galpao=True):
    w = bpy.data.worlds.new('ceu'); sc.world = w; w.use_nodes = True; nt = w.node_tree
    sky = nt.nodes.new('ShaderNodeTexSky'); sky.sky_type = 'MULTIPLE_SCATTERING'
    EL, AZ = math.radians(11), math.radians(215)
    sky.sun_elevation = EL; sky.sun_rotation = AZ; sky.altitude = 200; sky.air_density = 1.4
    nt.links.new(sky.outputs['Color'], nt.nodes['Background'].inputs['Color'])
    nt.nodes['Background'].inputs['Strength'].default_value = 0.12
    sol = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN')); sc.collection.objects.link(sol)
    sol.data.energy = 4.0; sol.data.color = (1.0, 0.82, 0.62); sol.data.angle = math.radians(2)
    d = Vector((-math.sin(AZ), -math.cos(AZ), -math.tan(EL))).normalized()
    sol.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    # luz de preenchimento suave vinda da câmera (tipo estúdio de animação)
    ar = bpy.data.objects.new('fill', bpy.data.lights.new('fill', 'AREA')); sc.collection.objects.link(ar)
    ar.data.energy = 260; ar.data.size = 4; ar.data.color = (1.0, 0.9, 0.8)
    ar.location = (1.2, -4.5, 2.4); ar.rotation_euler = (Vector((0, 0, 0.6)) - ar.location).to_track_quat('-Z', 'Y').to_euler()
    rim = bpy.data.objects.new('rim', bpy.data.lights.new('rim', 'AREA')); sc.collection.objects.link(rim)
    rim.data.energy = 120; rim.data.size = 2; rim.data.color = (1.0, 0.7, 0.4)
    rim.location = (-2.5, 2.5, 2.2); rim.rotation_euler = (Vector((0, 0, 0.6)) - rim.location).to_track_quat('-Z', 'Y').to_euler()
    # chão de terra batida com capim nas bordas
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 10, 0))
    ch = bpy.context.object; m = bpy.data.materials.new('chao'); m.use_nodes = True; nt = m.node_tree
    tex = nt.nodes.new('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value = 0.35
    rp = nt.nodes.new('ShaderNodeValToRGB')
    rp.color_ramp.elements[0].color = srgb('#6B4A2B'); rp.color_ramp.elements[1].color = srgb('#5E6B2A')
    nt.links.new(tex.outputs['Fac'], rp.inputs['Fac']); nt.links.new(rp.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
    nt.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1
    ch.data.materials.append(m)
    if galpao:
        antes = set(sc.objects)
        bpy.ops.import_scene.gltf(filepath='public/3d/cenario/galpao.glb')
        ms = [o for o in sc.objects if o not in antes and o.type == 'MESH']
        for o in ms:
            o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix.Identity(4)
        ob = ms[0]
        vs = [v.co for o in ms for v in o.data.vertices]
        mn = Vector([min(v[i] for v in vs) for i in range(3)]); mx = Vector([max(v[i] for v in vs) for i in range(3)])
        T = Matrix.Scale(1 / (mx.z - mn.z), 4) @ Matrix.Translation(-Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mn.z)))
        for o in ms:
            o.data.transform(T); o.scale = (3.4,) * 3; o.rotation_euler = (0, 0, math.radians(-12)); o.location = (0.6, 4.2, -0.02)


def camera(loc, alvo, lente=35):
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.lens = lente; cam.location = Vector(loc)
    cam.rotation_euler = (Vector(alvo) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (Vector(alvo) - cam.location).length; cam.data.dof.aperture_fstop = 4.0


# ------------------------------------------------------------------ quadros
def capa():
    cenario()
    # Piá correndo atrás do Cusco: braços para cima em pânico, perna da frente erguida
    pia, _ = personagem('pia', (-0.38, 0.25, 0.0), 32, {
        'coluna': [(X, 6)], 'peito': [(X, 4), (Z, -6)], 'cabeca': [(X, -6), (Y, -6)],
        'ombro.L': [(Y, -10)], 'braco.L': [(Y, -128), (X, -20)], 'antebraco.L': [(Y, 12)], 'mao.L': [(Y, 10)],
        'ombro.R': [(Y, 10)], 'braco.R': [(Y, 118), (X, -26)], 'antebraco.R': [(Y, -12)], 'mao.R': [(Y, -10)],
        'quadril': [(X, 4)],
        'coxa.L': [(X, -62)], 'canela.L': [(X, 48)], 'pe.L': [(X, -10)],
        'coxa.R': [(X, 28)], 'canela.R': [(X, 62)], 'pe.R': [(X, 20)],
        **dedos(-10), 'quadril_z': 0.06},
        {'arregalar': 0.85, 'abrir': 0.8, 'redondo': 0.5, 'sobr_sobe_d': 1.0, 'sobr_sobe_e': 1.0})
    # Cusco agachado na "posição de brincadeira", cabeça inclinada, rabo em pé, com a cuia na boca
    cu, cb = personagem('cusco', (0.32, -0.35, 0.0), -50, {
        'quadril': [(X, -10)], 'torax': [(X, 24)], 'pescoco': [(X, -22)], 'cabeca': [(X, -10), (Y, 16)],
        'ombro.L': [(X, -48)], 'pata.L': [(X, 52)], 'ombro.R': [(X, -40)], 'pata.R': [(X, 44)],
        'coxa.L': [(X, -10)], 'coxa.R': [(X, -6)],
        'rabo1': [(X, -25), (Z, 30)], 'rabo2': [(Z, 25)], 'quadril_z': -0.05})
    bpy.context.view_layer.update()
    # cuia na boca: ponto mais à frente do focinho, um pouco abaixo
    dg = bpy.context.evaluated_depsgraph_get(); ev = cb.evaluated_get(dg)
    vs = [cb.matrix_world @ v.co for v in ev.to_mesh().vertices]
    fw = Vector((math.sin(math.radians(-50)), -math.cos(math.radians(-50)), 0))
    nariz = max(vs, key=lambda v: v.dot(fw) + 0.3 * v.z)
    ev.to_mesh_clear()
    c = cuia(None, None, None, None)
    c.scale = (0.75,) * 3
    c.location = nariz - fw * 0.05 + Vector((0, 0, -0.07))
    c.rotation_euler = (math.radians(25), math.radians(-20), math.radians(-50))
    camera((0.02, -1.75, 0.36), (0.0, 0.0, 0.5), 30)


QUADROS = {'capa': capa}
QUADROS[QUADRO]()

sc.render.engine = 'CYCLES'; sc.cycles.samples = 96; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
sc.render.resolution_x = 1080; sc.render.resolution_y = 1350; sc.render.resolution_percentage = PCT
sc.view_settings.view_transform = 'AgX'
for lk in ('AgX - Punchy', 'AgX - Medium High Contrast'):
    try:
        sc.view_settings.look = lk; break
    except Exception:
        pass
MODO = sys.argv[4] if len(sys.argv) > 4 else 'normal'
if MODO == 'albedo':
    # cores chapadas: cada material vira emissão da sua cor base (sem luz e sem sombra) + contorno Freestyle
    for m in bpy.data.materials:
        if not m.use_nodes: continue
        nt = m.node_tree; b = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
        out = next((n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'), None)
        if not b or not out: continue
        em = nt.nodes.new('ShaderNodeEmission')
        lk = b.inputs['Base Color'].links
        if lk: nt.links.new(lk[0].from_socket, em.inputs['Color'])
        else: em.inputs['Color'].default_value = b.inputs['Base Color'].default_value
        nt.links.new(em.outputs['Emission'], out.inputs['Surface'])
    sc.cycles.samples = 16
    sc.render.use_freestyle = True; sc.render.line_thickness_mode = 'ABSOLUTE'; sc.render.line_thickness = 4.5 * PCT / 100
    vl = sc.view_layers[0]; vl.use_freestyle = True
    fs = vl.freestyle_settings; fs.crease_angle = math.radians(120)
    ls = fs.linesets[0] if len(fs.linesets) else fs.linesets.new('linhas')
    ls.select_by_visibility = True; ls.select_silhouette = True; ls.select_border = True; ls.select_crease = False; ls.select_external_contour = True
    if ls.linestyle is None: ls.linestyle = bpy.data.linestyles.new('tinta')
    ls.linestyle.color = (0.04, 0.03, 0.03); ls.linestyle.thickness = 4.5 * PCT / 100
if MODO == 'ids':
    # cada objeto numa cor única, sem luz: as bordas entre cores viram o contorno do cartoon
    import random
    random.seed(7)
    sc.world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0
    for o in sc.objects:
        if o.type != 'MESH' or o.hide_render: continue
        m = bpy.data.materials.new('id_' + o.name); m.use_nodes = True; nt = m.node_tree
        for n in list(nt.nodes):
            if n.type != 'OUTPUT_MATERIAL': nt.nodes.remove(n)
        em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (random.random(), random.random(), random.random(), 1)
        nt.links.new(em.outputs['Emission'], nt.nodes['Material Output'].inputs['Surface'])
        o.data.materials.clear(); o.data.materials.append(m)
        if o.parent and o.parent.type == 'ARMATURE':
            for p in o.data.polygons: p.material_index = 0
    sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.render.filter_size = 0.01; sc.render.dither_intensity = 0
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print('OK', OUT)
