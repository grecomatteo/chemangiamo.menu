"""I personaggi da soli, senza girare un video.

    <python con bpy> social/mondo/personaggi.py           foto di controllo: insieme, in primo piano, in mezzo schermo
    <python con bpy> social/mondo/personaggi.py ritagli   Mo senza sfondo, da mettere sulle grafiche (ritagli/*.webp)
"""
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
bpy.ops.wm.read_factory_settings(use_empty=True)
import trattoria as t  # noqa: E402

CUTS = 'ritagli' in sys.argv
OUT = os.path.join(t.HERE, 'ritagli') if CUTS else os.path.join(t.HERE, '..', '.uscita', 'mondo', 'personaggi')
WIDTH = 720 if CUTS else 640

scene = bpy.context.scene
t.setup(scene, WIDTH, WIDTH, 48 if CUTS else 14)
mo, pidieffe, lens = t.make_mo(), t.make_pidieffe(), t.camera(scene)
if not CUTS:
    t.build_room().location = (0, 80, 0)
t.build_light(scene)


def shoot(name, height=1.0):
    scene.render.resolution_y = round(WIDTH * height)
    scene.render.filepath = os.path.join(OUT, f'{name}.{"webp" if CUTS else "jpg"}')
    bpy.ops.render.render(write_still=True)


if CUTS:
    scene.render.film_transparent = True
    scene.render.image_settings.file_format, scene.render.image_settings.color_mode, scene.render.image_settings.quality = 'WEBP', 'RGBA', 88
    pidieffe.root.location = (0, -60, 0)
    lens.data.dof.use_dof = False
    # Senza la luce calda della sala il giallo deve essere proprio quello del marchio.
    scene.view_settings.view_transform, scene.view_settings.look, scene.view_settings.exposure = 'Standard', 'None', 0.1
    t.material('tovagliolo').node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = t.rgb(t.YELLOW)
    # Quadrato di 4 unità, con i piedi sul bordo in basso.
    t.frame(lens, at=(0, -14, 2.3), aim=(0, 0, 1.92), focal=82)
    arms = (0.35, 0.1)
    for name, pose in {
        'mo-guarda': dict(look=(-0.8, 0.1)),
        'mo-mezza-bocca': dict(look=(0.6, 0.3), mouth=0.45),
        'mo-bocca-aperta': dict(look=(0.8, 0.3), mouth=0.95),
        'mo-contento': dict(look=(0, 0.1)),
        'mo-occhi-chiusi': dict(blink=1.0),
    }.items():
        mo.pose(arms=arms, **pose)
        shoot(name)
else:
    pidieffe.root.location, pidieffe.root.rotation_euler = (1.5, 0.2, 0), (0, 0, -0.3)
    pidieffe.pose(look=(-0.8, 0), mood='scettico', arms=(-0.8, -0.6))
    mo.root.location, mo.root.rotation_euler = (-1.45, -0.2, 0), (0, 0, 0.36)
    mo.pose(look=(0.7, 0.1), mouth=0.75, arms=(0.6, 0.2))
    t.frame(lens, at=(0, -13.4, 3.4), aim=(0, 0, 2.1), focal=35, stop=0.17, focus=(0, -0.8, 1.8))
    shoot('insieme', 4 / 3)
    t.frame(lens, at=(0, -10.6, 3), aim=(0, 0, 1.8), focal=35, stop=0.17, focus=(0, -0.8, 1.8))
    shoot('mezzo-schermo', 900 / 1080)
    pidieffe.root.location = (0, -60, 0)
    mo.root.location, mo.root.rotation_euler = (0, 0, 0), (0, 0, 0.12)
    mo.pose(look=(0, 0.05), arms=(0.2, -0.6))
    t.frame(lens, at=(0, -7.6, 2.4), aim=(0, 0, 1.75), focal=35, stop=0.12, focus=(0, -0.9, 1.9))
    shoot('da-solo')
