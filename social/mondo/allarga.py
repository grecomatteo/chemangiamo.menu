"""«Allarga» in trattoria: la scaletta dell'episodio e i fotogrammi.

    node social/crea.mjs 12 voci                        scrive quando parla chi, e quanto forte
    <python con bpy> social/mondo/allarga.py            fa i fotogrammi (circa mezz'ora la prima volta)
    <python con bpy> social/mondo/allarga.py finale     gli stessi, più nitidi: circa un'ora
    <python con bpy> social/mondo/allarga.py prova      un fotogramma piccolo per inquadratura, a metà; con `prova 0.9` quasi alla fine

Dodici pose al secondo, come un pupazzo animato a passo uno. Una posa già fatta non si rifà: nome del file = pose e inquadratura.
"""
import glob
import hashlib
import json
import math
import os
import sys
import time

import bpy
from bpy_extras.object_utils import world_to_camera_view

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
import trattoria as t  # noqa: E402
from telefono import Phone  # noqa: E402

FPS = 12
TRY = 'prova' in sys.argv
MOMENT = next((float(arg) for arg in sys.argv[1:] if arg[0].isdigit()), 0.5)
only = [arg for arg in sys.argv[1:] if arg not in ('prova', 'finale') and not arg[0].isdigit()]
WIDTH, HEIGHT, SAMPLES = (810, 1440, 12) if 'finale' in sys.argv else (270, 480, 12) if TRY else (648, 1152, 12)
OUT = os.path.join(t.HERE, '..', '.uscita', 'mondo', 'allarga')
os.makedirs(OUT, exist_ok=True)
VOICES = json.load(open(os.path.join(OUT, 'voci.json')))


began = 0


def talk(who, now):
    """Quanto è aperta la bocca, a scatti: poche posizioni, come le bocche di ricambio dei pupazzi. `now` parte dall'inizio della ripresa."""
    now += began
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


SIDE = dict(mo_at=(-1.55, -0.2, 0, 0.42), pi_at=(1.5, 0.2, 0, -0.3))
WIDE = dict(at=(0, -16.2, 4.7), aim=(0, 0, 2.75), focal=35, stop=0.17, focus=(0, -0.8, 1.8))


def apre(now):
    return dict(pi=dict(look=(0, 0.35), mouth=talk('pidieffe', now), arms=(-0.6, 0.1 + 0.5 * ease(now, 0.1, 0.3)), nod=5 + (3 if talk('pidieffe', now) > 0.5 else 0)))


def formiche(now):
    near = ease(now, 0, 0.35)
    return dict(mo=dict(look=(0.9, 0.55), mouth=talk('mo', now), mood='scettico', arms=(-0.8, 0.35), lean=11 * near), mo_move=(-1.2 * (1 - near), 0, 0),
                pi=dict(look=(-0.8, 0.1), mood='scettico', arms=(-0.8, -0.6), blink=blink(now, 0.9)))


def rag(now):
    return dict(mo=dict(look=(-0.75 + 0.5 * ease(now, 0.2, 0.3), 0.15), mouth=talk('mo', now) * 0.8, mood='scettico', arms=(-0.8, -0.8), nod=7, blink=blink(now, 0.7)))


def u(now):
    return dict(mo=dict(look=(0.8, 0.1), mouth=max(0.25, talk('mo', now)), mood='stupito', arms=(-0.8, -0.2), nod=3))


def piatto(now):
    x = -7.5 + 15.5 * min(1, now / 1.75)
    here = max(-1, min(1, (x + 1.5) / 4))
    there = max(-1, min(1, (x - 1.5) / 4))
    after = now >= 1.75
    slow = ease(now, 2.3, 0.5)
    proud = 1.5 <= now < 2.9
    return dict(plate=(x, 3.4, 5.1 + 0.08 * math.sin(now * 9)),
                mo=dict(look=((0.9, -0.2) if now < 2.3 else (0.9 - 0.9 * slow, -0.2 + 0.2 * slow)) if after else (here, -0.85), mouth=max(talk('mo', now), 0.3 if 0.5 < now < 1.7 else 0), mood='scettico' if now > 2.3 else 'contento',
                        arms=(-0.6, 0.7) if now < 1.6 else (-0.8, -0.8), nod=-7 if not after else 0, blink=blink(now, 2.9)), mo_turn=-0.42 * slow,
                pi=dict(look=(there, -0.8) if not proud and not after else (-0.75, 0), mouth=talk('pidieffe', now), arms=(-0.7, 0.9 if proud else -0.6), nod=-4 if proud else 0, mood='contento' if proud else 'scettico', blink=blink(now, 2.0)))


def telefono(now):
    """Il telefono cade dall'alto, si accende, e tutti e due si girano a guardarlo."""
    fall = min(1, now / 0.25)
    jolt = hop(now, 0.25, 0.25)
    on = now >= 0.42
    return dict(phone=(0, -1.6, 7 * (1 - fall ** 2), 0), screen=dict(on=1.0 if on else 0.0, scroll=0.0),
                mo=dict(look=(0.8, 0.25 if fall == 1 else -0.8), mouth=0.45 if on else 0, mood='stupito' if on else 'scettico', arms=(-0.5, 0.2 if on else -0.7), lean=6 * ease(now, 0.4, 0.3)), mo_move=(0, 0, 0.35 * jolt),
                pi=dict(look=(-0.85, 0.2 if fall == 1 else -0.8), mood='scettico' if not on else 'stupito', arms=(-0.7, -0.7), lean=-5 * ease(now, 0.4, 0.3)), pi_move=(0, 0, 0.35 * jolt))


def schermo(now):
    slow = min(1, max(0, (now - 0.15) / 0.65))
    return dict(phone=(0, 0, 0, 0), screen=dict(on=1.0, scroll=slow * slow * (3 - 2 * slow)))


def tocca(now):
    up = ease(now, 0.1, 0.25)
    away = ease(now, 0.75, 0.3)
    joy = hop(now, 1.1, 0.4) + 0.6 * hop(now, 1.5, 0.35)
    return dict(phone=(0.8, -0.22, 0, -0.1), screen=dict(on=1.0, card=ease(now, 0.42, 0.35)),
                mo=dict(look=(0.9, -0.15) if now < 1.05 else (0.15, 0.05), mouth=max(talk('mo', now), 0.35 if 0.75 < now < 1.1 else 0), arms=(-0.4 + 1.3 * away, -0.7 + 1.65 * up - 0.75 * away), lean=6 * up - 6 * away, squash=1 + 0.08 * joy), mo_move=(0.12 * up - 0.3 * away, 0, 0.45 * joy))


def foto(now):
    near = ease(now, 0.05, 0.45)
    return dict(phone=(-0.72, -0.5, 0, 0.1), screen=dict(on=1.0, card=1.0),
                pi=dict(look=(-0.9, 0.05) if now < 1.25 else (0, 0), mouth=talk('pidieffe', now), mood='scettico' if now > 1.25 else 'contento', arms=(-0.2, -0.7), lean=-6 * near, blink=blink(now, 0.55, 1.4)), pi_move=(0.7 * (1 - near), 0, 0))


SIDES = dict(mo_at=(-2.0, 0.2, 0, 0.42), pi_at=(2.0, 0.2, 0, -0.38))
NOBODY = dict(mo_at=(-9, 6, 0, 0), pi_at=(9, 6, 0, 0))

# nome: (inizio, durata, pose, dove stanno, inquadratura)
SHOTS = {
    'apre': (0, 1.5, apre, dict(mo_at=(-9, 6, 0, 0), pi_at=(0, 0, 0, 0.05)), dict(at=(0, -8.6, 2.9), aim=(0, 0, 2.35), focal=35, stop=0.13, focus=(0, -0.4, 2.1))),
    'formiche': (1.5, 1.5, formiche, dict(mo_at=(-1.1, -0.9, 0, 0.7), pi_at=(1.35, 0.3, 0, -0.35)), dict(at=(-0.4, -12.2, 3.2), aim=(0, 0, 2.35), focal=35, stop=0.14, focus=(-0.6, -1.2, 1.9))),
    'rag': (4.3, 0.8, rag, dict(mo_at=(0, 0, 0, 0), pi_at=(9, 6, 0, 0)), dict(at=(0, -8.4, 2.3), aim=(0, 0, 2.2), focal=35, stop=0.11, focus=(0, -0.9, 1.9))),
    'u': (6.05, 0.7, u, dict(mo_at=(0, 0, 0, 0), pi_at=(9, 6, 0, 0)), dict(at=(0, -7.6, 2.4), aim=(0, 0, 2.25), focal=35, stop=0.11, focus=(0, -0.9, 1.9))),
    'piatto': (6.75, 2.95, piatto, SIDE, dict(WIDE, aim=(0, 0, 3.1))),
    'telefono': (9.7, 1.25, telefono, SIDES, dict(at=(0, -14.4, 3.3), aim=(0, 0, 2.35), focal=35, stop=0.16, focus=(0, -1.6, 1.8))),
    'schermo': (10.95, 1.35, schermo, NOBODY, dict(at=(0, -5.25, 2.35), aim=(0, 0, 2.2), focal=35, stop=0.12, focus=(0, 0, 1.8))),
    'tocca': (12.3, 2.0, tocca, dict(mo_at=(-1.05, 0, 0, 0.12), pi_at=(9, 6, 0, 0)), dict(at=(-0.42, -10.6, 2.8), aim=(-0.42, 0, 2.3), focal=35, stop=0.16, focus=(0, -0.6, 1.9))),
    'foto': (14.3, 1.7, foto, dict(mo_at=(-9, 6, 0, 0), pi_at=(1.28, 0.1, 0, -0.2)), dict(at=(0.2, -9.9, 2.7), aim=(0.2, 0, 2.25), focal=35, stop=0.15, focus=(0, -0.5, 1.9))),
}

scene = bpy.context.scene
t.setup(scene, WIDTH, HEIGHT, SAMPLES)
mo, pidieffe, lens = t.make_mo(), t.make_pidieffe(), t.camera(scene)
plate = t.build_room()
t.build_light(scene)
phone = Phone('nonna-dritta', 318)


def put(who, at, move=(0, 0, 0), turn=0):
    who.root.location = [a + b for a, b in zip(at[:3], move)]
    who.root.rotation_euler = (0, 0, at[3] + turn)


def pose(state, places):
    put(mo, places['mo_at'], state.get('mo_move', (0, 0, 0)), state.get('mo_turn', 0))
    put(pidieffe, places['pi_at'], state.get('pi_move', (0, 0, 0)))
    mo.pose(**state.get('mo', {}))
    pidieffe.pose(**state.get('pi', {}))
    plate.location = state.get('plate', (0, 80, 0))
    *phone.root.location, phone.root.rotation_euler[2] = state.get('phone', (0, 80, 0, 0))
    if 'screen' in state:
        phone.show(**state['screen'])
    bpy.context.view_layer.update()


def zone(state):
    """Il pezzo di schermo che questa posa può cambiare, ombre comprese."""
    spots = []
    depth = bpy.context.evaluated_depsgraph_get()
    groups = [who.root for who in (mo, pidieffe)] + ([plate] if 'plate' in state else []) + ([phone.root] if 'phone' in state else [])
    for group in groups:
        for item in group.children_recursive:
            if item.type == 'EMPTY' or item.hide_render:
                continue
            solid = item.evaluated_get(depth)
            spots += [world_to_camera_view(scene, lens, solid.matrix_world @ t.Vector(corner)) for corner in solid.bound_box]
    spots = [spot for spot in spots if spot.z > 0 and -0.6 < spot.x < 1.6]
    return (min(s.x for s in spots) - 0.04, max(s.x for s in spots) + 0.04, min(s.y for s in spots) - 0.05, max(s.y for s in spots) + 0.03)


def rounded(value):
    if isinstance(value, dict):
        return {key: rounded(item) for key, item in sorted(value.items())}
    if isinstance(value, (tuple, list)):
        return [rounded(item) for item in value]
    return round(value, 2) if isinstance(value, float) else value


code = hashlib.sha1(b''.join(open(os.path.join(t.HERE, f'{name}.py'), 'rb').read() for name in ('trattoria', 'telefono'))).hexdigest()[:6]


def shoot(path, area=None):
    scene.render.use_border = scene.render.use_crop_to_border = bool(area)
    if area:
        scene.render.border_min_x, scene.render.border_max_x, scene.render.border_min_y, scene.render.border_max_y = area
    scene.render.filepath = path
    clock = time.time()
    bpy.ops.render.render(write_still=True)
    print(f'{os.path.basename(path)} {time.time() - clock:.0f} s', flush=True)


index = {}
for name, (start, length, act, places, look) in SHOTS.items():
    if only and name not in only:
        continue
    t.frame(lens, **look)
    began = start
    times = [length * MOMENT] if TRY else [i / FPS for i in range(math.ceil(length * FPS))]
    states = [act(now) for now in times]
    base = None
    if not TRY:
        areas = []
        for state in states:
            pose(state, places)
            areas.append(zone(state))
        # A pixel interi, così il ritaglio combacia con la foto di base.
        snap = lambda value, size: min(size, max(0, round(value * size))) / size
        still = (snap(min(a[0] for a in areas), WIDTH), snap(max(a[1] for a in areas), WIDTH), snap(min(a[2] for a in areas), HEIGHT), snap(max(a[3] for a in areas), HEIGHT))
    files = []
    for state in states:
        tag = hashlib.sha1(json.dumps([rounded(state), rounded(places), rounded(look), WIDTH, SAMPLES], sort_keys=True).encode()).hexdigest()[:10]
        file = f'{name}-{code}-{tag}.jpg'
        base = base or file
        files.append([file, base])
        if not os.path.exists(os.path.join(OUT, file)):
            pose(state, places)
            shoot(os.path.join(OUT, file), None if file == base else still)
    index[name] = {'base': base, 'area': None if TRY else still, 'frames': [None if file == base else file for file, base in files]}
    if TRY:
        os.replace(os.path.join(OUT, files[0][0]), os.path.join(OUT, f'prova-{name}.jpg'))

# Il foglio da vicinissimo: tre foto che il video ingrandisce e fa scorrere. «rag» sta sempre a metà e a un terzo dall'alto.
if not only or 'foglio' in only:
    pose({'pi': {'mood': 'scettico'}}, dict(mo_at=(-9, 6, 0, 0), pi_at=(0, 0, 0, 0)))
    word, last = pidieffe.words['rag'], pidieffe.words['ù']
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
    seen = word.dimensions.x * 1.13
    for name, width, wide in (('foglio-1', 2.3, 1), ('foglio-2', 0.42, 1), ('foglio-3', seen, 5)):
        tall = width * 16 / 9
        scene.render.resolution_x, scene.render.resolution_y = WIDTH * wide, HEIGHT
        lens.data.sensor_fit = 'VERTICAL'
        lens.data.ortho_scale = tall
        center = (x, -4, z - tall * (0.5 - 0.33))
        t.frame(lens, center, (center[0], 0, center[2]))
        file = os.path.join(OUT, f'{"prova-" if TRY else ""}{name}.jpg')
        if not os.path.exists(file):
            shoot(file)
if not TRY and not only:
    json.dump({'fps': FPS, 'shots': index}, open(os.path.join(OUT, 'indice.json'), 'w'))
