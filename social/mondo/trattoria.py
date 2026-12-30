"""La trattoria di Mo e Pidieffe in tre dimensioni: oggetti, luci e personaggi. Un'unità vale circa 5 cm.

I personaggi stanno sul tavolo, grandi come una bottiglietta. Le misure ripetono quelle di mascotte.ts (100 pixel = 1 unità).
"""
import math
import os
import random

import bmesh
import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
HDRI = os.path.join(bpy.utils.resource_path('LOCAL'), 'datafiles', 'studiolights', 'world', 'interior.exr')
INK, WHITE, YELLOW, TOMATO, TONGUE = '15120e', 'f7f4ee', 'ffcd12', 'd8301c', 'f08a78'


def rgb(code):
    """Da colore web a colore lineare."""
    return tuple((c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4) for c in (int(code[i:i + 2], 16) / 255 for i in (0, 2, 4))) + (1,)


def material(name, color=None, rough=0.5, image=None, bump=0.0, bump_scale=60, **inputs):
    found = bpy.data.materials.get(name)
    if found:
        return found
    made = bpy.data.materials.new(name)
    made.use_nodes = True
    nodes, links = made.node_tree.nodes, made.node_tree.links
    shader = nodes['Principled BSDF']
    shader.inputs['Roughness'].default_value = rough
    if color:
        shader.inputs['Base Color'].default_value = rgb(color)
    for key, value in inputs.items():
        shader.inputs[key.replace('_', ' ')].default_value = value
    if image:
        picture = nodes.new('ShaderNodeTexImage')
        picture.image = image
        links.new(picture.outputs['Color'], shader.inputs['Base Color'])
    if bump:
        noise = nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value = bump_scale
        noise.inputs['Detail'].default_value = 8
        relief = nodes.new('ShaderNodeBump')
        relief.inputs['Strength'].default_value = bump
        relief.inputs['Distance'].default_value = 0.05
        where = nodes.new('ShaderNodeTexCoord')
        links.new(where.outputs['Object'], noise.inputs['Vector'])
        links.new(noise.outputs['Fac'], relief.inputs['Height'])
        links.new(relief.outputs['Normal'], shader.inputs['Normal'])
    return made


def wood(name, dark, light, scale=1.0, rough=0.45):
    found = bpy.data.materials.get(name)
    if found:
        return found
    made = material(name, light, rough)
    nodes, links = made.node_tree.nodes, made.node_tree.links
    where, stretch, noise, ramp = (nodes.new(kind) for kind in ('ShaderNodeTexCoord', 'ShaderNodeMapping', 'ShaderNodeTexNoise', 'ShaderNodeValToRGB'))
    stretch.inputs['Scale'].default_value = (0.25 * scale, 3 * scale, 3 * scale)
    noise.inputs['Scale'].default_value = 2
    noise.inputs['Detail'].default_value = 10
    noise.inputs['Distortion'].default_value = 0.6
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.32, 0.7
    ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = rgb(dark), rgb(light)
    links.new(where.outputs['Object'], stretch.inputs['Vector'])
    links.new(stretch.outputs['Vector'], noise.inputs['Vector'])
    links.new(noise.outputs['Fac'], ramp.inputs['Fac'])
    links.new(ramp.outputs['Color'], made.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
    return made


def add(name, mesh, mat, parent=None, at=(0, 0, 0), smooth=True):
    item = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(item)
    if mat:
        mesh.materials.append(mat)
    if smooth:
        for face in mesh.polygons:
            face.use_smooth = True
    item.parent = parent
    item.location = at
    return item


def empty(name, parent=None, at=(0, 0, 0)):
    item = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(item)
    item.parent, item.location = parent, at
    return item


def box(name, size, mat, parent=None, at=(0, 0, 0), round_=0.05, steps=5):
    x, y, z = (value / 2 for value in size)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)], [],
                     [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    item = add(name, mesh, mat, parent, at)
    if round_:
        soft = item.modifiers.new('bordo', 'BEVEL')
        soft.width, soft.segments, soft.limit_method = round_, steps, 'NONE'
    return item


def ball(name, radius, mat, parent=None, at=(0, 0, 0), scale=(1, 1, 1)):
    mesh = bpy.data.meshes.new(name)
    rings, around = 24, 40
    points = [(math.sin(math.pi * i / rings) * math.cos(2 * math.pi * j / around), math.sin(math.pi * i / rings) * math.sin(2 * math.pi * j / around), math.cos(math.pi * i / rings)) for i in range(rings + 1) for j in range(around)]
    faces = [(i * around + j, (i + 1) * around + j, (i + 1) * around + (j + 1) % around, i * around + (j + 1) % around) for i in range(rings) for j in range(around)]
    mesh.from_pydata([tuple(radius * c for c in p) for p in points], [], faces)
    mesh.validate()
    item = add(name, mesh, mat, parent, at)
    item.scale = scale
    return item


def turned(name, profile, mat, parent=None, at=(0, 0, 0), around=64):
    """Un oggetto tornito: il profilo è una lista di (raggio, altezza)."""
    mesh = bpy.data.meshes.new(name)
    points = [(r * math.cos(2 * math.pi * j / around), r * math.sin(2 * math.pi * j / around), z) for r, z in profile for j in range(around)]
    mesh.from_pydata(points, [], [(i * around + j, i * around + (j + 1) % around, (i + 1) * around + (j + 1) % around, (i + 1) * around + j) for i in range(len(profile) - 1) for j in range(around)])
    mesh.validate()
    # Le facce guardano fuori: senza, il vetro diventa nero.
    shell = bmesh.new()
    shell.from_mesh(mesh)
    bmesh.ops.remove_doubles(shell, verts=shell.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(shell, faces=shell.faces)
    shell.to_mesh(mesh)
    shell.free()
    return add(name, mesh, mat, parent, at)


def tube(name, points, width, mat, parent=None):
    """Un braccio: una curva morbida con lo spessore."""
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions, curve.bevel_depth, curve.bevel_resolution, curve.use_fill_caps = '3D', width / 2, 8, True
    line = curve.splines.new('NURBS')
    line.points.add(len(points) - 1)
    line.use_endpoint_u, line.order_u = True, 3
    for spot, point in zip(line.points, points):
        spot.co = (*point, 1)
    curve.materials.append(mat)
    item = bpy.data.objects.new(name, curve)
    bpy.context.scene.collection.objects.link(item)
    item.parent = parent
    return item


SERIF = '/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf'
BRAND = os.path.join(HERE, '..', '..', 'public', 'fonts', 'che-mangiamo.woff2')
SANS = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'


def letters(name, say, size, mat, parent, at, font=SERIF, align='LEFT'):
    """Una scritta stampata sul foglio. Sono forme vere: restano nitide anche a un millimetro."""
    curve = bpy.data.curves.new(name, 'FONT')
    curve.body, curve.size, curve.align_x, curve.font = say, size, align, bpy.data.fonts.load(font, check_existing=True)
    curve.resolution_u = 24
    curve.materials.append(mat)
    item = bpy.data.objects.new(name, curve)
    bpy.context.scene.collection.objects.link(item)
    item.parent, item.location, item.rotation_euler = parent, at, (math.pi / 2, 0, 0)
    return item


# --- I personaggi ------------------------------------------------------------------------------

class Character:
    """Le parti che si muovono. pose() accetta le stesse parole di mascotte.ts."""

    def __init__(self, name, half, eyes, eye_size, mouth, arms, front, skin=None):
        self.root, self.name, self.half = empty(name), name, half
        self.body = empty(f'{name}-corpo', self.root)
        self.rubber = skin or material('gomma', INK, 0.38, Coat_Weight=0.25, Coat_Roughness=0.3, bump=0.05, bump_scale=9)
        self.slot = None
        self.eye_spots, self.eye_size, self.mouth_spot, self.arm_spots, self.front = eyes, eye_size, mouth, arms, front
        white, black = material('occhio', 'fbf9f4', 0.12, Coat_Weight=1.0), material('pupilla', '080706', 0.08, Coat_Weight=1.0)
        self.eyes, self.pupils, self.lids = [], [], []
        for i, (x, z) in enumerate(eyes):
            self.eyes.append(ball(f'{name}-occhio{i}', eye_size, white, self.body, (x, front, z), (1, 0.55, 1)))
            self.pupils.append(ball(f'{name}-pupilla{i}', eye_size * 0.56, black, self.body, (x, front, z), (1, 0.3, 1)))
            self.lids.append(self.lid(i, x, z))
        self.arms = [tube(f'{name}-braccio{i}', [(0, 0, 0)] * 4, 0.27, self.rubber, self.body) for i in (0, 1)]
        self.hands = [ball(f'{name}-mano{i}', 0.175, self.rubber, self.body) for i in (0, 1)]

    def lid(self, i, x, z):
        """Mezza buccia nera sopra l'occhio: scende girando."""
        size = self.eye_size * 1.06
        rings, around = 14, 40
        mesh = bpy.data.meshes.new(f'{self.name}-palpebra')
        points = [(size * math.cos(math.pi * i_ / around), 0.62 * size * -math.sin(math.pi * i_ / around) * math.cos(math.pi * j / rings / 2 * 1.0), size * math.sin(math.pi * i_ / around) * math.sin(math.pi / 2 * j / rings)) for j in range(rings + 1) for i_ in range(around + 1)]
        mesh.from_pydata(points, [], [(j * (around + 1) + k, j * (around + 1) + k + 1, (j + 1) * (around + 1) + k + 1, (j + 1) * (around + 1) + k) for j in range(rings) for k in range(around)])
        item = add(mesh.name, mesh, self.rubber, self.body, (x, self.front, z))
        thick = item.modifiers.new('spessore', 'SOLIDIFY')
        thick.thickness, thick.offset = 0.03, 1
        return item

    def carve(self, target, width, height, depth):
        """La bocca è scavata davvero nel corpo: dentro ci sono denti e lingua."""
        x, z = self.mouth_spot
        self.mouth_size = (width, height)
        inside = material('bocca', TOMATO, 0.35, Coat_Weight=0.4)
        self.hole = box(f'{self.name}-bocca', (1, depth * 2, 1), inside, self.body, (x, self.front, z), 0)
        soft = self.hole.modifiers.new('bordo', 'BEVEL')
        soft.segments, soft.limit_method, soft.affect = 8, 'NONE', 'EDGES'
        self.hole_bevel = soft
        self.hole.hide_render = True
        self.hole.display_type = 'WIRE'
        cut = target.modifiers.new('bocca', 'BOOLEAN')
        cut.object, cut.operation, cut.solver = self.hole, 'DIFFERENCE', 'EXACT'
        cut.material_mode = 'TRANSFER'
        # Il bordo della bocca resta netto: senza, attorno compare un alone scuro.
        crisp = target.modifiers.new('netto', 'EDGE_SPLIT')
        crisp.split_angle = math.radians(35)
        self.depth = depth
        self.teeth = box(f'{self.name}-denti', (1, 0.12, 1), material('denti', 'fffaf0', 0.2, Coat_Weight=0.6), self.body, round_=0)
        gum = self.teeth.modifiers.new('bordo', 'BEVEL')
        gum.width, gum.segments, gum.limit_method = 0.04, 4, 'NONE'
        self.tongue = ball(f'{self.name}-lingua', 1, material('lingua', TONGUE, 0.3, Coat_Weight=0.5), self.body)
        self.smile = tube(f'{self.name}-sorriso', [(0, 0, 0)] * 4, 0.085, self.line_mat, self.body)

    def pose(self, look=(0, 0), mouth=0.0, mood='contento', blink=0.0, squash=1.0, arms=(-0.8, -0.8), lean=0.0, nod=0.0):
        self.body.scale = (2 - squash, 2 - squash, squash)
        self.body.rotation_euler = (math.radians(nod), math.radians(lean), 0)
        small = 0.4 if mood == 'stupito' else 0.56
        for i, (x, z) in enumerate(self.eye_spots):
            size = self.eye_size
            dx, dz = look[0] * size * 0.4, -look[1] * size * 0.4
            out = 0.55 * math.sqrt(max(0.05, size * size - dx * dx - dz * dz))
            self.pupils[i].location = (x + dx, self.front - out + 0.045 * size, z + dz)
            self.pupils[i].scale = (small / 0.56, 0.3, small / 0.56)
            self.pupils[i].rotation_euler = (math.atan2(dz, size) * -0.55, 0, math.atan2(dx, size) * 0.55)
            shut = max(blink, 0.52 if mood == 'scettico' else 0.0)
            # A zero la palpebra sta dietro, a uno copre tutto l'occhio.
            self.lids[i].hide_render = shut < 0.04
            self.lids[i].rotation_euler = (math.radians(-90 + 100 * shut), 0, 0)
        width, height = self.mouth_size
        x, z = self.mouth_spot
        opened = mouth > 0.06
        for part in (self.teeth, self.tongue):
            part.hide_render = not opened
        self.smile.hide_render = opened or bool(self.slot)
        if self.slot:
            # La fessura della lettera è sempre aperta: parlando si allarga e mostra denti e lingua.
            wide, tall = self.slot[0] + (width - self.slot[0]) * mouth, self.slot[1] + (height - self.slot[1]) * mouth
            self.set_hole(wide, tall)
            self.hole.location = (x, self.front, z)
            for part in (self.teeth, self.tongue):
                part.hide_render = mouth < 0.2
            self.light.hide_render = mouth >= 0.2
            self.teeth.scale, self.teeth.location = (wide * 0.68, 1, tall * 0.16), (x, self.front + 0.14, z + tall * 0.42)
            self.tongue.scale, self.tongue.location = (wide * 0.38, self.depth * 0.6, tall * 0.24), (x, self.front + self.depth * 0.62, z - tall * 0.38)
        elif opened:
            wide = width * (0.42 + 0.58 * mouth) if mood != 'stupito' else width * 0.45
            tall = 0.14 + (height - 0.14) * mouth
            self.set_hole(wide, tall)
            self.hole.location = (x, self.front, z)
            self.teeth.scale = (wide * 0.72, 1, tall * 0.2)
            self.teeth.hide_render = mood == 'stupito'
            self.teeth.location = (x, self.front + 0.14, z + tall * 0.4)
            self.tongue.scale = (wide * 0.36, self.depth * 0.6, tall * 0.26)
            self.tongue.location = (x, self.front + self.depth * 0.62, z - tall * 0.36)
        else:
            self.set_hole(0.05, 0.05)
            self.hole.location = (x, self.front + 3, z)
            y = self.front - 0.02
            half = width * 0.3
            shape = [(-0.7, 0.05), (-0.2, 0.02), (0.2, -0.02), (0.75, -0.06)] if mood == 'scettico' else [(-1, 0.1), (-0.45, -0.16), (0.45, -0.16), (1, 0.1)]
            for spot, (px, pz) in zip(self.smile.data.splines[0].points, shape):
                spot.co = (x + px * half, y, z + (pz if mood != 'scettico' else -pz), 1)
        for i, side in enumerate((-1, 1)):
            ax, az = self.arm_spots[i]
            up = (arms[i] + 1) / 2
            hand = (ax + side * 0.62, self.front * 0.45 - 0.25, az - 0.56 + 1.3 * up)
            for spot, point in zip(self.arms[i].data.splines[0].points, [(ax - side * 0.1, 0, az), (ax + side * 0.35, -0.02, az - 0.12), (ax + side * 0.6, self.front * 0.3 - 0.15, az - 0.32 + 0.5 * up), hand]):
                spot.co = (*point, 1)
            self.hands[i].location = hand

    def set_hole(self, wide, tall):
        points = self.hole.data.vertices
        for point, (sx, sy, sz) in zip(points, [(-1, -1, -1), (1, -1, -1), (1, 1, -1), (-1, 1, -1), (-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1)]):
            point.co = (sx * wide / 2, sy * self.depth, sz * tall / 2)
        self.hole_bevel.width = min(wide, tall) * 0.42
        self.hole.data.update()


LOOKS = ('tovagliolo', 'giallo', 'lettera')


def make_mo(look='tovagliolo'):
    """Tre vestiti in prova: nero col tovagliolo giallo, corpo giallo, oppure la O del logo col bordo giallo."""
    front = -0.86
    name = f'mo-{look}'
    ink = material('gomma', INK, 0.38, Coat_Weight=0.25, Coat_Roughness=0.3, bump=0.05, bump_scale=9)
    # La luce calda della sala tira il giallo verso l'arancio: qui è più freddo, così sullo schermo torna quello del marchio.
    gold = material('gomma-gialla', 'ffda00', 0.4, Coat_Weight=0.2, Coat_Roughness=0.35, bump=0.05, bump_scale=9)
    skin = gold if look == 'giallo' else ink
    letter = look == 'lettera'
    # Col tovagliolo la faccia sale, per lasciargli posto sul petto.
    apart, eyes, mouth, side = {'lettera': (0.5, 3.0, 1.62, 1.35), 'tovagliolo': (0.5, 3.0, 2.1, 1.3), 'giallo': (0.5, 2.36, 1.28, 1.22)}[look]
    tall = {'lettera': 2.6, 'tovagliolo': 2.68, 'giallo': 2.06}[look]
    who = Character(name, 1.18, [(-apart, eyes), (apart, eyes)], 0.35 if letter else 0.33, (0, mouth), [(-1.04, side), (1.04, side)], front, skin)
    who.line_mat = ink if skin == gold else material('linea-chiara', 'f7f4ee', 0.4)
    trunk = box(f'{name}-tronco', (2.36, 1.72, tall), skin, who.body, (0, 0, 0.38 + tall / 2), 0.68, 14)
    for i, (x, z) in enumerate(who.eye_spots):
        ball(f'{name}-gobba{i}', 0.48 if letter else 0.46, skin, who.body, (x, front + 0.38, z), (1, 1, 1))
        if letter:
            turned(f'{name}-bordo-occhio{i}', [(0, -0.3), (0.58, -0.3), (0.62, -0.2), (0.62, 0.2), (0.58, 0.3), (0, 0.3)], gold, who.body, (x, 0.3, z)).rotation_euler = (math.pi / 2, 0, 0)
    if letter:
        box(f'{name}-bordo', (2.68, 0.7, 2.92), gold, who.body, (0, 0.42, 1.68), 0.34, 12)
    for x in (-0.54, 0.54):
        box(f'{name}-gamba{x}', (0.44, 0.5, 0.8), ink, who.root, (x, 0, 0.4), 0.09)
    for part in who.arms + who.hands:
        part.data.materials[0] = ink
    who.carve(trunk, 1.4 if letter else 1.5, {'lettera': 1.45, 'tovagliolo': 0.98, 'giallo': 1.12}[look], 0.62)
    if letter:
        who.slot = (0.36, 1.2)
        # A bocca chiusa dalla fessura si vede il giallo, come nel logo.
        who.light = box(f'{name}-fessura', (0.5, 0.05, 1.3), gold, who.body, (0, front + 0.3, mouth), 0)
    if look == 'tovagliolo':
        dress(who)
    return who


def dress(who):
    """Il tovagliolo al collo e la forchetta in mano: chi lo vede sa già che ha fame."""
    cloth = material('tovagliolo', 'ffda00', 0.85, bump=0.35, bump_scale=30, Sheen_Weight=0.4)
    rows, cols = 26, 30
    points = []
    for j in range(rows + 1):
        down = j / rows
        for i in range(cols + 1):
            side = i / cols * 2 - 1
            half = 0.36 + 0.62 * math.sin(min(1, down / 0.42) * math.pi / 2) if down < 0.42 else 0.04 + 0.94 * max(0, 1 - (down - 0.42) / 0.58) ** 0.85
            x = side * half
            # Segue la curva del corpo ai lati e fa due pieghe morbide.
            y = -0.92 - 0.05 * down + 0.68 - math.sqrt(0.68 ** 2 - max(0, abs(x) - 0.5) ** 2) + 0.02 * math.sin(side * 8) * down
            points.append((x, y, 1.6 - down * 1.14 - 0.05 * side ** 2 * (1 - down)))
    mesh = bpy.data.meshes.new('tovagliolo')
    mesh.from_pydata(points, [], [(j * (cols + 1) + i, j * (cols + 1) + i + 1, (j + 1) * (cols + 1) + i + 1, (j + 1) * (cols + 1) + i) for j in range(rows) for i in range(cols)])
    add('tovagliolo', mesh, cloth, who.body).modifiers.new('spessore', 'SOLIDIFY').thickness = 0.05
    # «MO» ricamato: il nome, e la fine della scritta del logo.
    sign = letters('mo-ricamo', 'MO', 0.56, material('gomma'), who.body, (0, -1.01, 0.92), BRAND, 'CENTER')
    sign.data.extrude, sign.rotation_euler = 0.02, (math.radians(93), 0, 0)
    steel = material('acciaio', 'd8d8d4', 0.2, Metallic=1.0)
    hand = who.hands[0]
    tube('forchetta', [(0, -0.05, -0.55), (0, -0.05, 0.2), (0, -0.05, 0.9), (0, -0.05, 1.15)], 0.11, steel, hand)
    tube('forchetta-ponte', [(-0.21, -0.05, 1.3), (-0.15, -0.05, 1.12), (0.15, -0.05, 1.12), (0.21, -0.05, 1.3)], 0.1, steel, hand)
    for x in (-0.21, -0.07, 0.07, 0.21):
        tube(f'dente{x}', [(x, -0.05, 1.16), (x, -0.05, 1.4), (x, -0.07, 1.6), (x, -0.1, 1.72)], 0.075, steel, hand)


DISHES = [('Bruschetta al pomodoro', '8,00'), ('Lasagna al forno', '13,00'), ('Penne al ragù', '11,00'), ('Spaghetti alle vongole', '15,00'), ('Gnocchi al pesto', '12,00'), ('Risotto alla zucca', '13,00')]


def make_pidieffe():
    """Un menu plastificato di più pagine: il foglio stampato davanti, le altre pagine dietro."""
    front, half, low, high = -0.2, 1.04, 0.42, 3.22
    who = Character('pidieffe', half, [(-0.46, 2.18), (0.46, 2.18)], 0.31, (0, 1.42), [(-1.0, 1.34), (1.0, 1.34)], front)
    who.line_mat = who.rubber
    fold = 0.54
    paper, edge = material('foglio', 'fbf8f0', 0.4, Coat_Weight=0.35, Coat_Roughness=0.2, bump=0.12, bump_scale=38), material('pagine', 'efe9dc', 0.7)
    outline = [(-half, low), (half, low), (half, high - fold), (half - fold, high), (-half, high)]
    depth = 0.42
    mesh = bpy.data.meshes.new('pidieffe-foglio')
    count = len(outline)
    mesh.from_pydata([(x, front, z) for x, z in outline] + [(x, front + depth, z) for x, z in outline], [], [tuple(range(count)), tuple(range(2 * count - 1, count - 1, -1))] + [(i, i + count, (i + 1) % count + count, (i + 1) % count) for i in range(count)])
    sheet = add('pidieffe-foglio', mesh, paper, who.body, smooth=False)
    mesh.materials.append(edge)
    for i, face in enumerate(mesh.polygons):
        face.material_index = 0 if i == 0 else 1
    # Le pagine dietro, un po' fuori posto, e la copertina nera.
    pages = []
    for i in range(3):
        pages.append(box(f'pagina{i}', (2 * half - 0.02, 0.02, high - low - 0.5), edge, who.body, (0.02 * (i - 1), front + 0.12 + i * 0.1, (low + high) / 2 - 0.2 + 0.01 * i), 0.005, 1))
    box('copertina', (2 * half + 0.14, 0.09, high - low + 0.06), who.rubber, who.body, (0, front + depth + 0.03, (low + high) / 2), 0.05)
    flap = bpy.data.meshes.new('orecchia')
    flap.from_pydata([(half, front - 0.02, high - fold), (half - fold, front - 0.02, high), (half - fold + 0.05, front - 0.2, high - fold + 0.03)], [], [(0, 1, 2)])
    ear = add('orecchia', flap, who.rubber, who.body)
    ear.modifiers.new('spessore', 'SOLIDIFY').thickness = 0.03
    # Gli occhiali: due montature spesse e il ponte.
    for x, z in who.eye_spots:
        bpy.ops.mesh.primitive_torus_add(major_radius=0.385, minor_radius=0.07, major_segments=64, minor_segments=20)
        rim = bpy.context.object
        rim.data.materials.append(material('montatura', '0c0a08', 0.12, Coat_Weight=1.0))
        for face in rim.data.polygons:
            face.use_smooth = True
        rim.parent, rim.location, rim.rotation_euler = who.body, (x, front - 0.17, z), (math.pi / 2, 0, 0)
    tube('ponte', [(-0.1, front - 0.17, 2.24), (-0.04, front - 0.2, 2.3), (0.04, front - 0.2, 2.3), (0.1, front - 0.17, 2.24)], 0.1, material('montatura'), who.body)
    for part in who.lids:
        part.data.materials[0] = material('palpebra', 'e9dfcc', 0.5)
    for x in (-0.42, 0.42):
        box(f'pidieffe-gamba{x}', (0.4, 0.4, 0.62), who.rubber, who.root, (x, 0.05, 0.31), 0.09)
    who.carve(sheet, 1.06, 0.66, 0.34)
    for page in pages:
        cut = page.modifiers.new('bocca', 'BOOLEAN')
        cut.object, cut.operation, cut.solver, cut.material_mode = who.hole, 'DIFFERENCE', 'EXACT', 'TRANSFER'
    # Stampato sopra: l'etichetta PDF e sei piatti scritti piccolissimi.
    ink = material('inchiostro', '1b1814', 0.6)
    band = bpy.data.meshes.new('fascia')
    top, base = high - 0.03, 2.66
    band.from_pydata([(x, front - 0.004, z) for x, z in ((-half + 0.03, base), (half - 0.03, base), (half - 0.03, high - fold - 0.02), (half - fold - 0.02, top), (-half + 0.03, top))], [], [(0, 1, 2, 3, 4)])
    add('fascia', band, material('rosso-pdf', 'd8301c', 0.4), who.body, smooth=False)
    letters('pdf', 'PDF', 0.5, material('bianco-stampa', 'ffffff', 0.5), who.body, (-0.9, front - 0.012, 2.76), SANS)
    who.words = {}
    for i, (dish, price) in enumerate(DISHES):
        z = 0.92 - i * 0.078
        if dish == 'Penne al ragù':
            x = -0.82
            for part in ('Penne al', 'rag', 'ù'):
                who.words[part] = letters(part, part, 0.062, ink, who.body, (x, front - 0.001, z))
                bpy.context.view_layer.update()
                x += who.words[part].dimensions.x + (0.013 if part == 'Penne al' else 0.0035)
        else:
            letters(dish, dish, 0.062, ink, who.body, (-0.82, front - 0.001, z))
        letters(f'{dish}-prezzo', price, 0.062, ink, who.body, (0.84, front - 0.001, z), align='RIGHT')
        letters(f'{dish}-puntini', '.' * 46, 0.062, ink, who.body, (0.62, front - 0.001, z), align='RIGHT')
    return who


# --- La sala ------------------------------------------------------------------------------------

def bottle(name, at, glass, scale=1.0, label=None):
    item = turned(name, [(0, 0), (0.72, 0), (0.76, 0.08), (0.76, 3.4), (0.7, 3.8), (0.32, 4.6), (0.28, 5.7), (0.34, 5.72), (0.34, 5.95), (0.26, 5.98), (0, 5.98)], glass, at=at)
    item.scale = (scale,) * 3
    if label:
        paper = turned(f'{name}-etichetta', [(0.775, 1.0), (0.775, 2.6)], label, item)
        paper.location = (0, 0, 0)
    return item


def gingham():
    """La tovaglia a quadretti, disegnata punto per punto."""
    import numpy as np
    size = 256
    half = np.arange(size) < size // 2
    amount = (half[:, None].astype(float) + half[None, :]) / 2
    white, red = np.array(rgb('fbf5ea')), np.array(rgb('b3120a'))
    pixels = white + (red - white) * (amount[..., None] ** 0.8)
    pixels[..., :3] = np.where(pixels[..., :3] <= 0.0031308, pixels[..., :3] * 12.92, 1.055 * pixels[..., :3] ** (1 / 2.4) - 0.055)
    picture = bpy.data.images.new('quadretti', size, size)
    picture.pixels = pixels.ravel().tolist()
    return picture


def build_room():
    """Il tavolo in primo piano, e dietro la sala sfocata: bancone, bottiglie, lampade, un altro tavolo."""
    random.seed(4)
    mesh = bpy.data.meshes.new('tovaglia')
    cells = 120
    wave = lambda x, y: 0.02 * math.sin(x * 1.3 + 0.4 * y) + 0.014 * math.sin(y * 2.1 - x * 0.7)
    size = 15
    mesh.from_pydata([(size * (i / cells * 2 - 1), size * (j / cells * 2 - 1) * 0.62 + 1.5, wave(size * (i / cells * 2 - 1), size * (j / cells * 2 - 1))) for j in range(cells + 1) for i in range(cells + 1)], [],
                     [(j * (cells + 1) + i, j * (cells + 1) + i + 1, (j + 1) * (cells + 1) + i + 1, (j + 1) * (cells + 1) + i) for j in range(cells) for i in range(cells)])
    uv = mesh.uv_layers.new()
    for face in mesh.polygons:
        for corner in face.loop_indices:
            x, y, _ = mesh.vertices[mesh.loops[corner].vertex_index].co
            uv.data[corner].uv = (x / 1.9, y / 1.9)
    add('tovaglia', mesh, material('tovaglia', image=gingham(), rough=0.85, bump=0.25, bump_scale=45, Sheen_Weight=0.3), at=(0, 0, -0.03))

    wall = material('intonaco', 'd9a24e', 0.9, bump=0.5, bump_scale=2.2)
    box('parete', (90, 0.5, 40), wall, at=(0, 30, 6), round_=0)
    dark = wood('noce', '2a1408', '6b3a1c')
    box('boiserie', (90, 0.7, 13), dark, at=(0, 29.6, -8), round_=0.1)
    for x in range(-40, 41, 5):
        box(f'listello{x}', (0.5, 0.5, 13), dark, at=(x, 29.1, -8), round_=0.1)
    box('mensola', (34, 3, 0.5), dark, at=(-6, 28, 5), round_=0.1)
    glasses = [material('vetro-verde', '1d4a22', 0.08, Coat_Weight=1.0), material('vetro-bruno', '4a1d0c', 0.08, Coat_Weight=1.0), material('vetro-olio', 'b88a12', 0.08, Coat_Weight=1.0)]
    label = material('etichetta', 'efe4cc', 0.8)
    for i in range(15):
        bottle(f'bottiglia{i}', (-22 + i * 2.2 + random.uniform(-0.2, 0.2), 28, 5.25), random.choice(glasses), random.uniform(0.85, 1.05), label)
    # La finestra a destra, che di sera resta un rettangolo azzurro.
    box('finestra', (9, 0.2, 13), material('sera', '35598f', 0.4, Emission_Color=rgb('5f8fd0'), Emission_Strength=0.9), at=(19, 29.6, 7), round_=0)
    for shift in (-4.5, 0, 4.5):
        box(f'infisso{shift}', (0.5, 0.5, 13.4), dark, at=(19 + shift, 29.4, 7), round_=0.05)
    for z in (0.4, 7, 13.6):
        box(f'traversa{z}', (9.5, 0.5, 0.5), dark, at=(19, 29.4, z), round_=0.05)

    # Un altro tavolo, più indietro, con le sue sedie.
    red = material('tovaglia')
    cloth_far = box('tavolo-dietro', (13, 9, 0.4), red, at=(-9, 19, -3), round_=0.1)
    cloth_far.data.uv_layers.new()
    box('gonna-dietro', (13.1, 9.1, 4), material('bianco-sporco', 'e9dfcf', 0.9), at=(-9, 19, -5.1), round_=0.2)
    for x in (-15, -3.5):
        box(f'schienale{x}', (0.7, 5, 9), dark, at=(x, 19, -1.5), round_=0.3)
    bottle('bottiglia-dietro', (-8, 19, -2.8), glasses[0], 0.95, label)

    # Lampade: un cono di metallo e una lampadina calda.
    shade = material('smalto', '1f5b3a', 0.25, Coat_Weight=1.0)
    bulb = material('lampadina', 'ffd9a0', Emission_Color=rgb('ffc57a'), Emission_Strength=45)
    for i, (x, y, z) in enumerate([(-9, 19, 9.5), (7, 22, 10.5), (0.5, 9, 13.5)]):
        turned(f'lampada{i}', [(0.35, 2.2), (0.5, 1.9), (2.6, 0.1), (2.7, 0), (2.5, 0.06), (0.4, 1.75)], shade, at=(x, y, z))
        ball(f'lampadina{i}', 0.55, bulb, at=(x, y, z + 0.6))
        tube(f'filo{i}', [(x, y, z + 2), (x, y, z + 6), (x, y, z + 10), (x, y, z + 20)], 0.12, material('gomma'))

    # Sul tavolo: acqua, bicchiere, grissini, olio.
    clear = material('vetro', 'ffffff', 0.02, Transmission_Weight=1.0, IOR=1.12)
    water = material('acqua', 'f2f8fa', 0.0, Transmission_Weight=1.0, IOR=1.08)
    turned('bicchiere', [(0, 0), (0.62, 0), (0.66, 0.05), (0.82, 2.1), (0.79, 2.13), (0.76, 2.1), (0.6, 0.18), (0, 0.16)], clear, at=(-3.5, 1.7, 0))
    turned('acqua', [(0, 0.17), (0.595, 0.19), (0.7, 1.35), (0, 1.35)], water, at=(-3.5, 1.7, 0))
    bottle('olio', (3.7, 3.6, 0), glasses[2], 0.8, label)
    jar = turned('barattolo', [(0, 0), (0.6, 0), (0.63, 0.05), (0.63, 1.9), (0.59, 1.92), (0.57, 1.88), (0.57, 0.12), (0, 0.1)], clear, at=(-1.7, 4.4, 0))
    crust = material('grissino', 'dfae66', 0.8, bump=0.9, bump_scale=14)
    for i in range(11):
        a = i * 0.57
        tube(f'grissino{i}', [(-1.7 + 0.3 * math.cos(a), 4.4 + 0.3 * math.sin(a), 0.15), (-1.7 + 0.35 * math.cos(a), 4.4 + 0.35 * math.sin(a), 1.4), (-1.7 + 0.5 * math.cos(a), 4.4 + 0.5 * math.sin(a), 2.8), (-1.7 + (0.6 + 0.05 * i) * math.cos(a), 4.4 + 0.6 * math.sin(a), 4.1 + 0.16 * (i % 4))], 0.15, crust)

    return make_dish(clear)


def make_dish(_=None):
    """Un piatto di penne al ragù, portato da una mano. Si sposta muovendo il piatto intero."""
    plate = empty('piatto', at=(0, 60, 0))
    china = material('ceramica', 'f6f3ec', 0.15, Coat_Weight=1.0)
    turned('piatto-ceramica', [(0, 0), (1.2, 0), (1.3, 0.06), (1.75, 0.18), (2.4, 0.34), (2.42, 0.38), (2.36, 0.38), (1.72, 0.24), (1.4, 0.14), (0, 0.12)], china, plate, around=96)
    pasta = material('penne', 'e0761c', 0.32, Coat_Weight=0.7, Subsurface_Weight=0.15, bump=0.15, bump_scale=8)
    meat, sauce = material('ragu', '6a1f0c', 0.5, Coat_Weight=0.5, bump=1.0, bump_scale=10), material('sugo', 'a82a0c', 0.22, Coat_Weight=0.9, bump=0.4, bump_scale=5)
    ball('sugo', 1.5, sauce, plate, (0, 0, 0.42), (1, 1, 0.2))
    around, rings = 14, 2
    mesh = bpy.data.meshes.new('penna')
    # Una penna: un tubetto cavo con le punte tagliate di sbieco.
    points = [(x * 0.36 + r * math.cos(a) * 0.8, r * math.cos(a), r * math.sin(a)) for r in (0.13, 0.085) for x in (-1, 1) for a in (2 * math.pi * k / around for k in range(around))]
    ring = lambda n, k: n * around + k % around
    faces = [(ring(a, k), ring(b, k), ring(b, k + 1), ring(a, k + 1)) for a, b in ((0, 1), (1, 3), (3, 2), (2, 0)) for k in range(around)]
    mesh.from_pydata(points, [], faces)
    mesh.materials.append(pasta)
    for face in mesh.polygons:
        face.use_smooth = True
    for i in range(120):
        far = 1.42 * math.sqrt(random.random())
        a = random.uniform(0, 2 * math.pi)
        item = bpy.data.objects.new(f'penna{i}', mesh)
        bpy.context.scene.collection.objects.link(item)
        item.parent = plate
        item.location = (far * math.cos(a), far * math.sin(a), 0.2 + 0.62 * (1 - (far / 1.6) ** 2) + random.uniform(-0.05, 0.14))
        item.rotation_euler = (random.uniform(0, 6), random.uniform(-0.5, 0.5), random.uniform(0, 6))
    for i in range(46):
        far, a = 1.35 * math.sqrt(random.random()), random.uniform(0, 2 * math.pi)
        ball(f'ragu{i}', random.uniform(0.07, 0.14), meat, plate, (far * math.cos(a), far * math.sin(a), 0.36 + 0.62 * (1 - (far / 1.6) ** 2)), (1, random.uniform(0.7, 1.2), 0.8))
    leaf = material('basilico', '2f7a26', 0.4, Coat_Weight=0.4)
    for i, turn in enumerate((0.3, 2.2, 4.3)):
        ball(f'basilico{i}', 0.3, leaf, plate, (0.16 * math.cos(turn), 0.16 * math.sin(turn), 1.06), (1, 0.55, 0.12)).rotation_euler = (0.3, -0.35, turn)
    # La mano del cameriere sotto il piatto, con la manica nera e il polsino.
    skin = material('pelle', 'c98663', 0.5, Subsurface_Weight=0.2)
    ball('palmo', 0.95, skin, plate, (0.3, 0.3, -0.42), (1.15, 1, 0.45))
    for i in range(4):
        tube(f'dito{i}', [(-0.2, 0.75 - i * 0.42, -0.5), (-0.9, 0.8 - i * 0.48, -0.42), (-1.5, 0.8 - i * 0.5, -0.1)], 0.36, skin, plate)
    tube('polso', [(0.6, 0.4, -0.55), (1.4, 0.7, -0.9), (2.2, 1.0, -1.3)], 0.85, skin, plate)
    tube('polsino', [(1.8, 0.85, -1.1), (2.1, 0.97, -1.25), (2.5, 1.1, -1.45)], 1.25, material('camicia', 'f4f2ee', 0.8), plate)
    tube('manica', [(2.4, 1.08, -1.4), (4.5, 1.8, -2.6), (8, 3, -5), (12, 4, -9)], 1.55, material('giacca', '17171a', 0.85, bump=0.2, bump_scale=30), plate)
    return plate


def build_light(scene):
    world = bpy.data.worlds.new('sala')
    scene.world = world
    world.use_nodes = True
    nodes, links = world.node_tree.nodes, world.node_tree.links
    sky = nodes.new('ShaderNodeTexEnvironment')
    sky.image = bpy.data.images.load(HDRI)
    links.new(sky.outputs['Color'], nodes['Background'].inputs['Color'])
    nodes['Background'].inputs['Strength'].default_value = 0.35

    def area(name, at, aim, size, power, color):
        light = bpy.data.lights.new(name, 'AREA')
        light.size, light.energy, light.color = size, power, color
        item = bpy.data.objects.new(name, light)
        scene.collection.objects.link(item)
        item.location = at
        item.rotation_euler = (Vector(aim) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
        return item
    area('chiave', (-6, -6.5, 9), (0, 0, 1.5), 4, 900, (1, 0.86, 0.68))
    area('riempimento', (8, -8, 5), (0, 0, 1.5), 7, 260, (0.72, 0.84, 1))
    area('controluce', (3, 8, 8), (0, 0, 2), 3, 900, (1, 0.72, 0.42))
    area('parete', (-4, 20, 14), (-4, 30, 3), 8, 2600, (1, 0.74, 0.45))


def camera(scene):
    lens = bpy.data.cameras.new('camera')
    item = bpy.data.objects.new('camera', lens)
    scene.collection.objects.link(item)
    scene.camera = item
    lens.sensor_fit, lens.sensor_height = 'VERTICAL', 24
    lens.dof.use_dof = True
    return item


def frame(item, at, aim, focal=50, stop=2.8, focus=None):
    """Inquadra: dove sta la camera, cosa guarda, quanto è sfocato il resto."""
    item.location = at
    item.rotation_euler = (Vector(aim) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    item.data.lens = focal
    item.data.dof.focus_distance = (Vector(focus or aim) - Vector(at)).length
    item.data.dof.aperture_fstop = stop


def setup(scene, width, height, samples):
    scene.render.engine = 'CYCLES'
    cycles = scene.cycles
    cycles.samples, cycles.use_denoising, cycles.denoiser = samples, True, 'OPENIMAGEDENOISE'
    cycles.max_bounces, cycles.transmission_bounces, cycles.glossy_bounces, cycles.diffuse_bounces = 10, 10, 3, 2
    cycles.caustics_reflective = cycles.caustics_refractive = False
    cycles.sample_clamp_indirect = 4
    scene.render.use_persistent_data = True
    scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage = width, height, 100
    scene.render.image_settings.file_format = 'JPEG'
    scene.render.image_settings.quality = 95
    scene.view_settings.exposure = 0.35
    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Punchy'
