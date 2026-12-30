"""Foto dei personaggi, per controllarli prima di girare un video.

    <python con bpy> social/mondo/personaggi.py                 tutti i vestiti di Mo in prova
    <python con bpy> social/mondo/personaggi.py tovagliolo 640  un vestito solo, largo 640

Per ogni vestito: insieme a Pidieffe, da solo in primo piano, e nel mezzo schermo di un video diviso in due.
"""
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
import trattoria as t  # noqa: E402

OUT = os.path.join(t.HERE, '..', '.uscita', 'mondo', 'personaggi')
WIDTH = next((int(arg) for arg in sys.argv[1:] if arg.isdigit()), 400)
looks = [look for look in t.LOOKS if look in sys.argv] or list(t.LOOKS)
AWAY = (0, -60, 0)

scene = bpy.context.scene
t.setup(scene, WIDTH, WIDTH, 14)
mos, pidieffe, lens = {look: t.make_mo(look) for look in looks}, t.make_pidieffe(), t.camera(scene)
t.build_room().location = (0, 80, 0)
t.build_light(scene)


def shoot(name, height):
    scene.render.resolution_y = round(WIDTH * height)
    scene.render.filepath = os.path.join(OUT, f'{name}.jpg')
    bpy.ops.render.render(write_still=True)


def together():
    pidieffe.root.location, pidieffe.root.rotation_euler = (1.5, 0.2, 0), (0, 0, -0.3)
    pidieffe.pose(look=(-0.8, 0), mood='scettico', arms=(-0.8, -0.6))
    mo.root.location, mo.root.rotation_euler = (-1.45, -0.2, 0), (0, 0, 0.36)
    mo.pose(look=(0.7, 0.1), mouth=0.75, arms=(0.6, 0.2))


for look in looks:
    for other in mos.values():
        other.root.location = AWAY
    mo = mos[look]
    together()
    t.frame(lens, at=(0, -13.4, 3.4), aim=(0, 0, 2.1), focal=35, stop=0.17, focus=(0, -0.8, 1.8))
    shoot(f'{look}-insieme', 4 / 3)
    t.frame(lens, at=(0, -10.6, 3), aim=(0, 0, 1.8), focal=35, stop=0.17, focus=(0, -0.8, 1.8))
    shoot(f'{look}-mezzo-schermo', 900 / 1080)
    pidieffe.root.location = AWAY
    mo.root.location, mo.root.rotation_euler = (0, 0, 0), (0, 0, 0.12)
    mo.pose(look=(0, 0.05), arms=(0.2, -0.6))
    t.frame(lens, at=(0, -7.6, 2.4), aim=(0, 0, 1.75), focal=35, stop=0.12, focus=(0, -0.9, 1.9))
    shoot(f'{look}-da-solo', 1)
