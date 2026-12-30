"""«Due tavoli»: lo schermo è diviso in due, sopra Mo con Pidieffe, sotto Mo con il nostro menu sul telefono.

    node social/crea.mjs 13 voci                       scrive quando parla chi, e quanto forte
    <python con bpy> social/mondo/due_tavoli.py        fa i fotogrammi (circa un'ora la prima volta)
    <python con bpy> social/mondo/due_tavoli.py prova  tre fotogrammi piccoli per inquadratura
    <python con bpy> social/mondo/due_tavoli.py prova sporge a=0.2,1   solo quell'inquadratura, a quei secondi

Come «Allarga»: dodici pose al secondo, e una posa già fatta non si rifà.
"""
import hashlib
import json
import math
import os
import sys
import time

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
import trattoria as t  # noqa: E402

FPS = 12
TRY = 'prova' in sys.argv
only = [arg for arg in sys.argv[1:] if arg != 'prova' and not arg.startswith('a=')]
MOMENTS = [float(part) for arg in sys.argv if arg.startswith('a=') for part in arg[2:].split(',')]
# Quanti pixel del fotogramma per ogni pixel del video, e quanto è pulita la luce.
SCALE, SAMPLES = (0.3, 8) if TRY else (0.75, 14)
# I due riquadri: le misure sono quelle di video.ts.
TOP, BOTTOM, OVER, FULL = (1080, 940), (1080, 980), (1080, 1400), (1080, 1920)
OUT = os.path.join(t.HERE, '..', '.uscita', 'mondo', 'due-tavoli')
SCREENS = os.path.join(t.HERE, '..', 'schermate')
os.makedirs(OUT, exist_ok=True)
VOICES = json.load(open(os.path.join(OUT, 'voci.json')))


def talk(who, now):
    """Quanto è aperta la bocca, a scatti: poche posizioni, come le bocche di ricambio dei pupazzi."""
    for line in VOICES:
        if line['who'] == who and line['from'] <= now < line['to']:
            level = line['level'][int((now - line['from']) * 30): int((now - line['from']) * 30) + 3]
            loud = max(level or [0])
            return 0.0 if loud < 0.08 else min(0.9, 0.2 + math.ceil(loud * 4) / 4 * 0.7)
    return 0.0


def ease(now, start, length):
    x = min(1, max(0, (now - start) / length))
    return 1 - (1 - x) ** 3


def hop(now, start, length):
    x = (now - start) / length
    return 4 * x * (1 - x) if 0 < x < 1 else 0


def blink(now, *times):
    return max([1.0 if at <= now < at + 0.17 else 0.0 for at in times])


def mix(a, b, amount):
    return tuple(x + (y - x) * amount for x, y in zip(a, b)) if isinstance(a, tuple) else a + (b - a) * amount


# --- Gli oggetti del tavolo di sotto -------------------------------------------------------------

def slab(name, width, height, radius, depth, mat, parent, y=0.0):
    """Una lastra con gli angoli tondi, in piedi: il telefono, o solo il suo schermo se `depth` è zero."""
    outline = []
    for cx, cz, start in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(13):
            a = math.radians(start + i * 7.5)
            outline.append((cx * (width / 2 - radius) + radius * math.cos(a), cz * (height / 2 - radius) + radius * math.sin(a)))
    count = len(outline)
    mesh = bpy.data.meshes.new(name)
    if depth:
        mesh.from_pydata([(x, side * depth / 2, z) for side in (-1, 1) for x, z in outline], [],
                         [tuple(range(count)), tuple(range(2 * count - 1, count - 1, -1))] + [(i, i + count, (i + 1) % count + count, (i + 1) % count) for i in range(count)])
    else:
        mesh.from_pydata([(x, 0, z) for x, z in outline], [], [tuple(range(count))])
        uv = mesh.uv_layers.new()
        for corner in mesh.polygons[0].loop_indices:
            x, z = outline[mesh.loops[corner].vertex_index]
            uv.data[corner].uv = (x / width + 0.5, z / height + 0.5)
    item = t.add(name, mesh, mat, parent, (0, y, 0), smooth=False)
    if depth:
        soft = item.modifiers.new('bordo', 'BEVEL')
        soft.width, soft.segments, soft.limit_method = 0.035, 4, 'ANGLE'
    return item


def make_phone():
    """Un telefono in piedi contro la bottiglia. Lo schermo è una schermata vera del menu di prova."""
    phone = t.empty('telefono')
    body = t.empty('telefono-corpo', phone, (0, 0, 1.72))
    body.rotation_euler = (math.radians(-9), 0, 0)
    slab('scocca', 1.72, 3.44, 0.27, 0.17, t.material('scocca', '0d0c0b', 0.25, Coat_Weight=0.8), body)
    lit = bpy.data.materials.new('schermo')
    lit.use_nodes = True
    nodes, links = lit.node_tree.nodes, lit.node_tree.links
    shader, picture = nodes['Principled BSDF'], nodes.new('ShaderNodeTexImage')
    shader.inputs['Base Color'].default_value = (0.004, 0.004, 0.004, 1)
    shader.inputs['Roughness'].default_value = 0.12
    # La sala schiarisce i neri: un po' di contrasto in più rende i colori veri del menu.
    curve = nodes.new('ShaderNodeGamma')
    curve.inputs['Gamma'].default_value = 1.35
    links.new(picture.outputs['Color'], curve.inputs['Color'])
    links.new(curve.outputs['Color'], shader.inputs['Emission Color'])
    slab('schermo', 1.6, 1.6 * 844 / 390, 0.21, 0, lit, body, -0.0875)
    phone['light'] = 1.0
    return phone, picture, shader


def screen(scroll=0.0, sheet=0.0):
    """La schermata del telefono: il menu scorre sotto la barra fissa, poi sale la scheda del piatto."""
    file = os.path.join(OUT, f'schermo-{round(scroll)}-{round(sheet * 100)}.png')
    if not os.path.exists(file):
        page, open_ = (Image.open(os.path.join(SCREENS, f'nonna-dritta-{name}.webp')).convert('RGB') for name in ('menu', 'penne'))
        made = Image.new('RGB', page.size, page.getpixel((770, 900)))
        made.paste(page.crop((0, 270, 780, 1688)), (0, 270 - round(scroll * 2)))
        made.paste(page.crop((0, 0, 780, 270)), (0, 0))
        if sheet:
            made = Image.blend(made, Image.new('RGB', page.size, '#0a0805'), 0.5 * sheet)
            made.paste(open_.crop((0, 572, 780, 1688)), (0, round(1688 - 1116 * sheet)))
        made.save(file)
    return bpy.data.images.load(file, check_existing=True)


def make_bread():
    basket = t.empty('cestino')
    wicker = t.wood('vimini', '6b3f17', 'c08a4a', 3.0, 0.8)
    for i in range(7):
        ring = t.turned(f'vimini{i}', [(0.78 + i * 0.045, i * 0.115), (0.86 + i * 0.045, i * 0.115 + 0.055), (0.78 + i * 0.045, i * 0.115 + 0.12)], wicker, basket)
        ring.rotation_euler = (0, 0, i * 0.4)
    t.turned('fondo', [(0, 0.02), (0.8, 0.02), (1.0, 0.72), (0, 0.55)], t.material('tovagliolo-cestino', 'f3ead8', 0.9), basket)
    # Quattro panini con la crosta dorata e il taglio in cima.
    crust, cut = t.material('crosta', 'b06a26', 0.62, bump=0.55, bump_scale=5, Coat_Weight=0.15), t.material('taglio', 'ecca8c', 0.9, bump=0.8, bump_scale=16)
    for i, (x, y, z, turn) in enumerate([(-0.45, 0.25, 0.86, 0.5), (0.5, 0.28, 0.86, -0.6), (0.02, -0.32, 0.92, 0.1), (0.05, 0.2, 1.3, 1.2)]):
        roll = t.empty(f'panino{i}', basket, (x, y, z))
        roll.rotation_euler = (-0.2, 0.1 * (i - 1), turn)
        t.ball(f'panino-crosta{i}', 0.54, crust, roll, scale=(1.15, 0.86, 0.72))
        t.ball(f'panino-taglio{i}', 0.42, cut, roll, (0, -0.16, 0.1), (1.05, 0.28, 0.7)).rotation_euler = (0.75, 0.25, 0)
    return basket


HAND = ('palmo', 'dito', 'polso', 'polsino', 'manica')


# --- Le pose -------------------------------------------------------------------------------------

# Sopra Mo sta a destra: quando scavalca il bordo non copre il Mo di sotto, che sta a sinistra.
SIDE = dict(mo_at=(1.75, -0.2, 0, -0.4), pi_at=(-1.65, 0.2, 0, 0.28))
# Il tavolo di sopra: i piedi arrivano al bordo del riquadro, sopra le teste resta posto per i sottotitoli.
HIGH = dict(at=(0, -13, 3.5), aim=(0, 0, 2.95), focal=46, stop=0.2, focus=(0, -0.8, 1.8))
LOW = dict(at=(0, -13, 3.6), aim=(0, 0, 2.0), focal=47, stop=0.2, focus=(0, -0.8, 1.8))


def cerca(now):
    """Sopra: Mo cerca le penne sul foglio, Pidieffe se lo guarda soddisfatto."""
    scan = math.sin(now * 5.2) * 0.12
    return dict(mo=dict(look=(-0.8 + scan, 0.45 + 0.35 * math.sin(now * 3.1)), mood='scettico', arms=(-0.1, -0.5), lean=-7 * ease(now, 0.5, 0.4), nod=3, blink=blink(now, 1.5)),
                pi=dict(look=(0.75, 0.05), arms=(0.2 + 0.4 * math.sin(now * 4), -0.6), nod=-3, blink=blink(now, 0.8, 2.2)))


def allarga(now):
    loud = talk('pidieffe', now + 3)
    return dict(pi=dict(look=(0.5 - 0.5 * ease(now, 0.1, 0.3), 0.3), mouth=loud, arms=(0.2 + 0.6 * ease(now, 0.1, 0.3), -0.5), nod=5 + (3 if loud > 0.5 else 0)),
                mo=dict(look=(-0.9, 0.35), mood='scettico', arms=(-0.5, -0.8), lean=-8, blink=blink(now, 0.8)))


def destra(now):
    loud = talk('pidieffe', now + 6.95)
    return dict(pi=dict(look=(0.1 + 0.8 * ease(now, 0.35, 0.25), 0.1), mouth=loud, arms=(-0.7, -0.4 + 1.2 * ease(now, 0.1, 0.25)), lean=6 * ease(now, 0.3, 0.3)),
                mo=dict(look=(-0.9 + 1.7 * ease(now, 0.5, 0.3), 0.2 - 0.3 * ease(now, 0.5, 0.3)), mouth=0 if now < 0.6 else 0.3, mood='scettico' if now < 0.6 else 'stupito', arms=(-0.6, -0.8), lean=-5))


def sporge(now):
    """Mo sente il profumo, scavalca il bordo del riquadro e guarda di sotto."""
    step = ease(now, 0.05, 0.5)
    back = ease(now, 3.3, 0.3)
    glare = now >= 3.3
    loud = talk('mo', now + 9.9) if now < 1.9 else 0
    look = (-0.9, -0.1) if glare else (0.1 * math.sin(now * 2.4), 0.62 * step)
    mood = 'scettico' if glare else 'stupito' if 0.2 < now < 0.5 else 'contento'
    drool = 0.3 if 1.75 < now < 2.0 or 2.95 < now < 3.3 else 0
    return dict(mo=dict(look=look, mouth=max(loud, drool), mood=mood, arms=(-0.95, 0.3) if not glare else (-0.3, -0.6), nod=17 * step - 14 * back, blink=blink(now, 0.75, 2.4)),
                mo_move=(-0.3 * step, -2.1 * step, 0.7 * hop(now, 0.05, 0.4)), mo_turn=0.3 * step - 0.7 * back,
                pi=dict(look=(0.8, 0.5 * step), mood='scettico', arms=(-0.8 if not glare else 0.6, -0.8), blink=blink(now, 1.2, 2.8), nod=4 * step))


NEAR = dict(mo_at=(-1.55, -0.2, 0, 0.36), phone_at=(1.45, 0.1, 0, -0.16))


def sfoglia(now):
    """Sotto: Mo scorre il nostro menu con un dito."""
    scroll = 158 * ease(now, 1.5, 0.7)
    swipe = hop(now, 1.4, 0.5)
    return dict(mo=dict(look=(0.85, 0.05 + 0.25 * math.sin(now * 2)), arms=(-0.3 + 0.12 * math.sin(now * 5), 0.15 + 0.8 * swipe), lean=5 * ease(now, 0.3, 0.4), blink=blink(now, 0.9, 2.7), mouth=0.35 if 2.3 < now < 2.9 else 0,
                        squash=1 + 0.05 * hop(now, 2.3, 0.35)), mo_move=(0.3 * swipe, 0, 0.35 * hop(now, 2.3, 0.35)),
                phone=(scroll, 0))


def tocca(now):
    reach = ease(now, 0.1, 0.3) - ease(now, 1.0, 0.3)
    loud = talk('mo', now + 4)
    glad = now > 1.25
    up = hop(now, 1.3, 0.45)
    return dict(mo=dict(look=(0.85, 0.05) if not glad else (0.25, -0.05), mouth=loud, arms=(0.0 if not glad else 0.9, -0.6 + 1.25 * reach if not glad else 0.8), lean=4 * reach, squash=1 + 0.08 * up - (0.07 if 1.75 <= now < 1.85 else 0), blink=blink(now, 2.05)),
                mo_move=(0.62 * reach, -0.15 * reach, 0.6 * up), phone=(158, ease(now, 0.6, 0.35)))


FED = dict(mo_at=(-1.35, 0.3, 0, 0.12), phone_at=(2.5, 1.7, 0, -0.3))


def pane(now):
    """Il telefono si spegne: ha finito il suo lavoro. Arriva il pane."""
    slide = ease(now, 0.55, 0.55)
    munch = now > 1.35
    return dict(mo=dict(look=(0.8, 0.1) if now < 0.5 else (0.9 - 0.4 * slide, 0.1 + 0.6 * slide), mouth=(0.55 if 1.0 < now < 1.35 else 0.12 + 0.22 * (int(now * 6) % 2)) if now > 1.0 else 0, arms=(-0.2 + 0.7 * hop(now, 1.0, 0.5), -0.5 + 0.9 * hop(now, 1.0, 0.5)), blink=blink(now, 0.35, 1.8),
                        squash=1 - (0.03 * (int(now * 6) % 2) if munch else 0)), phone=(158, 1) if now < 0.25 else None,
                bread=(mix(7.5, 1.55, slide), -1.55, 0.25 * hop(now, 1.1, 0.2)))


REST, DIP, BITE = ((-1.75, -0.95, 1.2), (0, -0.05, 1)), ((-1.35, -1.75, 2.1), (0.62, -0.25, -0.85)), ((-1.15, -1.55, 1.35), (0.62, 0.32, 0.55))
FORKFULS = (0.95, 2.95)


def mangia(now):
    """Arriva il piatto e Mo ci dà dentro. A bocca piena risponde al Mo di sopra."""
    land = ease(now, 0, 0.5)
    fork, loaded, chew = REST, False, False
    for start in FORKFULS:
        x = now - start
        if x < 0:
            continue
        if x < 0.25:
            fork = tuple(mix(a, b, ease(x, 0, 0.22)) for a, b in zip(REST, DIP))
        elif x < 0.6:
            fork, loaded = tuple(mix(a, b, ease(x, 0.27, 0.25)) for a, b in zip(DIP, BITE)), True
        else:
            fork, loaded, chew = tuple(mix(a, b, ease(x, 0.65, 0.3)) for a, b in zip(BITE, REST)), False, x < 1.5
    loud = talk('mo', now + 8.8) if now > 2 else 0
    wide = any(0.32 <= now - start < 0.68 for start in FORKFULS)
    up = 1.75 < now < 4.35
    beat = int(now * 6) % 2
    return dict(mo=dict(look=(0.05, 0.75) if not up else (0.6, -0.85), mouth=0.8 if wide else max(loud * 0.75, 0.1 + 0.2 * beat if chew or 1.55 < now < 2.95 else 0), arms=(0, -0.55), nod=5 if 0.2 < now - FORKFULS[0] < 0.5 else 0,
                        squash=1 - 0.03 * beat * (chew or loud > 0), blink=blink(now, 1.7, 2.5, 4.4)), fork=fork, loaded=loaded,
                bread=(1.55, -1.55, 0), plate=(mix(-8.5, -1.3, land), -2.15, 0.02 + 0.25 * hop(now, 0.45, 0.2)))


def finale(now):
    """Il nostro menu a tutto schermo; dietro, Mo ha quasi finito."""
    beat = int(now * 6) % 2
    return dict(mo=dict(look=(0.75, 0.35) if now < 1.2 else (0.1, 0), mouth=0.1 + 0.2 * beat if now < 1.3 else 0, arms=(0.5 + 0.2 * math.sin(now * 8), 0.75 * ease(now, 1.2, 0.25) - 0.4), squash=1 - 0.03 * beat * (now < 1.3), blink=blink(now, 1.15)),
                phone=(158 * ease(now, 0.15, 0.45), ease(now, 0.95, 0.35)))


# nome: (inizio, durata, pose, dove stanno, inquadratura, misura, che cosa si muove oltre a Mo e Pidieffe)
SHOTS = {
    'cerca': (0, 3, cerca, SIDE, HIGH, TOP, ()),
    'allarga': (3, 1.25, allarga, dict(mo_at=(3.0, 0.6, 0, -0.55), pi_at=(-0.35, -0.6, 0, 0.05)), dict(HIGH, at=(-0.2, -10.5, 3.2), aim=(-0.2, 0, 2.6), focus=(-0.3, -1, 2)), TOP, ()),
    'destra': (6.95, 1.05, destra, SIDE, HIGH, TOP, ()),
    'sporge': (9.9, 3.85, sporge, SIDE, dict(HIGH, stop=0.45, focus=(0, -2.4, 1.8)), OVER, ()),
    'sfoglia': (0, 4, sfoglia, NEAR, LOW, BOTTOM, ('phone',)),
    'tocca': (4, 2.4, tocca, NEAR, dict(LOW, at=(0.35, -11, 3.3), aim=(0.35, 0, 2.05), focus=(0.6, -0.6, 1.8)), BOTTOM, ('phone',)),
    'pane': (6.4, 2.4, pane, FED, LOW, BOTTOM, ('phone', 'bread')),
    'mangia': (8.8, 4.95, mangia, FED, dict(LOW, at=(-0.1, -13, 4.4), aim=(0, 0, 1.85)), BOTTOM, ('plate',)),
    'finale': (13.75, 2.1, finale, dict(mo_at=(-1.5, 0.9, 0, 0.35), phone_at=(0.62, -2.4, 0, -0.05)), dict(at=(0, -9.6, 2.9), aim=(0, -2.4, 1.72), focal=43, stop=0.4, focus=(0.6, -2.5, 1.8)), FULL, ('phone',)),
}

scene = bpy.context.scene
t.setup(scene, 100, 100, SAMPLES)
mo, pidieffe, lens = t.make_mo(), t.make_pidieffe(), t.camera(scene)
lens.data.sensor_fit, lens.data.sensor_width = 'HORIZONTAL', 24
plate = t.build_room()
t.build_light(scene)
(phone, picture, glow), bread = make_phone(), make_bread()
plate.scale = (0.62,) * 3
for item in plate.children:
    # Qui il piatto si posa sul tavolo: il cameriere non serve.
    item.hide_render = item.name.startswith(HAND)
# Lo stesso locale ha gli stessi prezzi: quelli del menu di prova che si vede sul telefono.
bpy.data.objects['Penne al ragù-prezzo'].data.body = '10,00'
bpy.data.objects['Bruschetta al pomodoro-prezzo'].data.body = '6,00'
morsel = bpy.data.objects.new('boccone', bpy.data.meshes['penna'])
scene.collection.objects.link(morsel)
morsel.parent, morsel.location, morsel.rotation_euler = mo.hands[0], (0, -0.1, 1.62), (0.2, 0.15, 0.5)
oil = bpy.data.objects['olio']
OIL = oil.location.copy()
AWAY = (0, 80, 0)
groups = {'phone': phone, 'bread': bread, 'plate': plate}


def put(who, at, move=(0, 0, 0), turn=0):
    who.location = [a + b for a, b in zip(at[:3], move)]
    who.rotation_euler = (0, 0, at[3] + turn)


def pose(state, places):
    put(mo.root, places.get('mo_at', (*AWAY, 0)), state.get('mo_move', (0, 0, 0)), state.get('mo_turn', 0))
    put(pidieffe.root, places.get('pi_at', (*AWAY, 0)))
    mo.pose(**state.get('mo', {}))
    pidieffe.pose(**state.get('pi', {}))
    hand, arm = mo.hands[0], mo.arms[0]
    hand.rotation_euler = (0, 0, 0)
    morsel.hide_render = not state.get('loaded')
    if 'fork' in state:
        # Il braccio della forchetta va dove serve, non solo su e giù.
        where, way = (Vector(part) for part in state['fork'])
        hand.location = where
        hand.rotation_euler = way.to_track_quat('Z', 'Y').to_euler()
        shoulder = Vector((-1.0, 0, 1.3))
        elbow = shoulder.lerp(where, 0.55) + Vector((-0.35, 0, -0.25))
        for spot, point in zip(arm.data.splines[0].points, (shoulder, shoulder.lerp(elbow, 0.5), elbow, where)):
            spot.co = (*point, 1)
    put(phone, places.get('phone_at', (*AWAY, 0)))
    if 'phone_at' in places:
        x, y, *_ = places['phone_at']
        oil.location = (x + 0.15, y + 1.15, 0)
    else:
        oil.location = OIL
    shown = state.get('phone')
    glow.inputs['Emission Strength'].default_value = 2.6 if shown else 0
    if shown:
        picture.image = screen(*shown)
    bread.location = state.get('bread', AWAY)
    plate.location = state.get('plate', AWAY)
    bpy.context.view_layer.update()


def zone(places, moving):
    """Il pezzo di riquadro che questa posa può cambiare, ombre comprese."""
    spots = []
    depth = bpy.context.evaluated_depsgraph_get()
    roots = [who.root for who, key in ((mo, 'mo_at'), (pidieffe, 'pi_at')) if key in places] + [groups[name] for name in moving]
    for root in roots:
        for item in root.children_recursive:
            if item.type == 'EMPTY' or item.hide_render:
                continue
            solid = item.evaluated_get(depth)
            spots += [world_to_camera_view(scene, lens, solid.matrix_world @ Vector(corner)) for corner in solid.bound_box]
    spots = [spot for spot in spots if spot.z > 0 and -0.6 < spot.x < 1.6]
    return (min(s.x for s in spots) - 0.05, max(s.x for s in spots) + 0.05, min(s.y for s in spots) - 0.06, max(s.y for s in spots) + 0.03)


def rounded(value):
    if isinstance(value, dict):
        return {key: rounded(item) for key, item in sorted(value.items())}
    if isinstance(value, (tuple, list)):
        return [rounded(item) for item in value]
    return round(value, 2) if isinstance(value, float) else value


code = hashlib.sha1(open(os.path.join(t.HERE, 'trattoria.py'), 'rb').read()).hexdigest()[:6]


def shoot(path, area=None):
    scene.render.use_border = scene.render.use_crop_to_border = bool(area)
    if area:
        scene.render.border_min_x, scene.render.border_max_x, scene.render.border_min_y, scene.render.border_max_y = area
    scene.render.filepath = path
    began = time.time()
    bpy.ops.render.render(write_still=True)
    print(f'{os.path.basename(path)} {time.time() - began:.0f} s', flush=True)


EDGE = 1 - TOP[1] / OVER[1]
others = []


def cutout(path):
    """Solo Mo, ritagliato, nella striscia che esce dal riquadro di sopra: così scavalca davvero il bordo."""
    mine = set(mo.root.children_recursive)
    hidden = [item for item in scene.objects if item.type not in ('EMPTY', 'LIGHT', 'CAMERA') and item not in mine and item.visible_camera]
    for item in hidden:
        item.visible_camera = False
    scene.render.film_transparent = True
    settings = scene.render.image_settings
    settings.file_format, settings.color_mode = 'PNG', 'RGBA'
    # Un filo sopra il bordo, così le due parti combaciano.
    shoot(path, (0, 1, 0, EDGE))
    settings.file_format, settings.color_mode = 'JPEG', 'RGB'
    scene.render.film_transparent = False
    for item in hidden:
        item.visible_camera = True


index = {}
for name, (start, length, act, places, look, size, moving) in SHOTS.items():
    if only and name not in only:
        continue
    wide, tall = (round(value * SCALE) for value in size)
    scene.render.resolution_x, scene.render.resolution_y = wide, tall
    t.frame(lens, **look)
    times = (MOMENTS or [length * part for part in (0.12, 0.5, 0.88)]) if TRY else [i / FPS for i in range(math.ceil(length * FPS))]
    states = [act(now) for now in times]
    if TRY:
        for i, state in enumerate(states):
            pose(state, places)
            shoot(os.path.join(OUT, f'prova-{name}-{i}.jpg'))
            if size == OVER:
                cutout(os.path.join(OUT, f'prova-{name}-{i}.png'))
        continue
    areas = []
    for state in states:
        pose(state, places)
        areas.append(zone(places, moving))
    # A pixel interi, così il ritaglio combacia con la foto di base.
    snap = lambda value, size_: min(size_, max(0, round(value * size_))) / size_
    still = (snap(min(a[0] for a in areas), wide), snap(max(a[1] for a in areas), wide), snap(min(a[2] for a in areas), tall), snap(max(a[3] for a in areas), tall))
    if size == OVER:
        still = (*still[:2], max(still[2], snap(EDGE, tall)), still[3])
    base, frames, over = None, [], []
    for state in states:
        tag = hashlib.sha1(json.dumps([rounded(state), rounded(places), rounded(look), wide, tall, still, SAMPLES], sort_keys=True).encode()).hexdigest()[:10]
        file = f'{name}-{code}-{tag}.jpg'
        base = base or file
        frames.append(None if file == base else file)
        path = os.path.join(OUT, file)
        if not os.path.exists(path):
            pose(state, places)
            shoot(path, None if file == base else still)
        if size == OVER:
            over.append(file.replace('.jpg', '.png'))
            if not os.path.exists(path.replace('.jpg', '.png')):
                pose(state, places)
                cutout(path.replace('.jpg', '.png'))
    index[name] = {'base': base, 'area': still, 'frames': frames, 'size': size, **({'over': over} if over else {})}

# Il foglio da vicinissimo: «rag» sta a metà del riquadro, al 62% dall'alto, sotto ai sottotitoli.
if not only or 'foglio' in only:
    pose({'pi': {'mood': 'scettico'}}, dict(pi_at=(0, 0, 0, 0)))
    word = pidieffe.words['rag']
    x, z = word.matrix_world.translation.x + word.dimensions.x / 2, word.matrix_world.translation.z + 0.012
    lens.data.type, lens.data.dof.use_dof = 'ORTHO', False
    # Da così vicino si vedrebbe sotto il tavolo: davanti cade la tovaglia.
    drop = t.box('tovaglia-davanti', (30, 0.1, 10), t.material('tovaglia'), at=(0, -0.7, -5), round_=0)
    uv = drop.data.uv_layers.new()
    for face in drop.data.polygons:
        for corner in face.loop_indices:
            x_, _, z_ = drop.data.vertices[drop.data.loops[corner].vertex_index].co
            uv.data[corner].uv = (x_ / 1.9, z_ / 1.9)
    scene.view_settings.exposure = 1.1
    for name, width, pages in (('foglio-1', 2.3, 1), ('foglio-2', 0.42, 1), ('foglio-3', word.dimensions.x * 1.3, 5)):
        tall = width * TOP[1] / TOP[0]
        scene.render.resolution_x, scene.render.resolution_y = round(TOP[0] * SCALE) * pages, round(TOP[1] * SCALE)
        lens.data.ortho_scale = width * pages
        center = (x, -4, z + tall * (0.62 - 0.5))
        t.frame(lens, center, (center[0], 0, center[2]))
        file = os.path.join(OUT, f'{"prova-" if TRY else ""}{name}.jpg')
        print(name, width)
        if TRY or not os.path.exists(file):
            shoot(file)
if not TRY and not only:
    json.dump({'fps': FPS, 'shots': index}, open(os.path.join(OUT, 'indice.json'), 'w'))
