"""Un telefono in piedi sul tavolo, con un nostro menu vero acceso sullo schermo. In comune a tutti i video.

    phone = Phone('nonna-dritta', 398)       398 = quanti pixel scorre il menu fino alla sezione giusta
    phone.show(0)                            schermo spento
    phone.show(1, scroll=0.5, card=0)        acceso; `scroll` e `card` vanno da 0 a 1: il menu scorre, la scheda del piatto sale

Le schermate stanno in social/schermate, larghe 390 come sul telefono e fotografate dal menu vero:
NOME-lungo (tutta la pagina), NOME-sezione (dopo lo scorrimento) e NOME-piatto (la scheda aperta).
"""
import math
import os

import bpy
import numpy as np

import trattoria as t

SHOTS = os.path.join(t.HERE, '..', 'schermate')
WIDE, TALL = 1.42, 1.42 * 844 / 390
HEAD, SHEET, ROUND = 141, 286, 28
"""In pixel dello schermo: quanto è alta la testata ferma, da dove parte la scheda, quanto sono tondi i suoi angoli."""


def slab(name, wide, tall, radius, mat, parent, at, thick=0.0):
    """Un rettangolo con gli angoli tondi, visto di fronte."""
    outline = []
    for cx, cz, start in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for step in range(13):
            a = math.radians(start + step * 7.5)
            outline.append((cx * (wide / 2 - radius) + radius * math.cos(a), 0, cz * (tall / 2 - radius) + radius * math.sin(a)))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(outline, [], [tuple(range(len(outline)))])
    uv = mesh.uv_layers.new()
    for corner in mesh.loops:
        x, _, z = outline[corner.vertex_index]
        uv.data[corner.index].uv = (x / wide + 0.5, z / tall + 0.5)
    item = t.add(name, mesh, mat, parent, at, smooth=False)
    if thick:
        solid = item.modifiers.new('spessore', 'SOLIDIFY')
        solid.thickness, solid.offset = thick, 0
        soft = item.modifiers.new('bordo', 'BEVEL')
        soft.width, soft.segments = 0.035, 4
    return item


def picture(name):
    """Una schermata come righe di pixel, dall'alto in basso."""
    image = bpy.data.images.load(os.path.join(SHOTS, f'{name}.webp'))
    wide, tall = image.size
    pixels = np.empty(wide * tall * 4, np.float32)
    image.pixels.foreach_get(pixels)
    return pixels.reshape(tall, wide, 4)[::-1]


class Phone:
    def __init__(self, menu, scroll):
        self.long, self.section, self.dish = (picture(f'{menu}-{part}') for part in ('lungo', 'sezione', 'piatto'))
        self.scroll, self.scale = scroll, self.section.shape[1] / 390
        self.root = t.empty('telefono')
        self.body = t.empty('telefono-corpo', self.root, (0, 0, 0.06))
        self.body.rotation_euler = (math.radians(-5), 0, 0)
        middle = TALL / 2 + 0.09
        slab('telefono-scocca', WIDE + 0.12, TALL + 0.12, 0.21, t.material('scocca', '1c1c1f', 0.25, Metallic=0.7, Coat_Weight=1.0), self.body, (0, 0.1, middle), 0.18)
        self.glass = slab('telefono-schermo', WIDE, TALL, 0.15, self.lit(), self.body, (0, 0.004, middle))
        t.box('telefono-base', (0.95, 0.75, 0.16), t.wood('noce', '2a1408', '6b3a1c'), self.root, (0, 0.2, 0.08), 0.05)

    def lit(self):
        """Lo schermo fa luce da sé e i colori restano quelli del menu: l'immagine è già «sviluppata» come il resto della foto."""
        made = t.material('schermo', '050505', 0.12, Specular_IOR_Level=0.3)
        nodes, links = made.node_tree.nodes, made.node_tree.links
        film, light, path, power = (nodes.new(kind) for kind in ('ShaderNodeTexImage', 'ShaderNodeEmission', 'ShaderNodeLightPath', 'ShaderNodeMapRange'))
        self.film, self.power = film, power
        links.new(film.outputs['Color'], light.inputs['Color'])
        links.new(path.outputs['Is Camera Ray'], power.inputs['Value'])
        links.new(power.outputs['Result'], light.inputs['Strength'])
        both = nodes.new('ShaderNodeAddShader')
        links.new(nodes['Principled BSDF'].outputs['BSDF'], both.inputs[0])
        links.new(light.outputs['Emission'], both.inputs[1])
        links.new(both.outputs['Shader'], nodes['Material Output'].inputs['Surface'])
        return made

    def show(self, on=1.0, scroll=1.0, card=0.0):
        full = 2 ** -bpy.context.scene.view_settings.exposure * on
        # Alla camera arriva il colore giusto, attorno solo un po' di chiarore.
        self.power.inputs['To Max'].default_value, self.power.inputs['To Min'].default_value = full, full * 0.12
        s = self.scale
        tall = self.section.shape[0]
        if scroll >= 1:
            screen = self.section.copy()
        else:
            start = round(self.scroll * scroll * s)
            screen = self.long[start:start + tall].copy()
            screen[:round(HEAD * s)] = (self.section if scroll > 0.6 else self.long)[:round(HEAD * s)]
        if card > 0:
            screen[..., :3] *= 1 - 0.55 * min(1, card * 1.5)
            top, down = round(SHEET * s), round((1 - card) * (844 - SHEET) * s)
            sheet = self.dish[top:tall - down]
            radius = ROUND * s
            y, x = np.mgrid[0:sheet.shape[0], 0:sheet.shape[1]]
            side = np.maximum(radius - np.minimum(x, sheet.shape[1] - 1 - x), 0)
            inside = (side ** 2 + np.maximum(radius - y, 0) ** 2 <= radius ** 2)[..., None]
            screen[top + down:] = np.where(inside, sheet, screen[top + down:])
        # Un filo sotto il bianco pieno: così le scritte sottili non si perdono nel chiarore.
        screen[..., :3] *= 0.95
        screen[..., 3] = 1
        # Un'immagine nuova ogni volta: tra una foto e l'altra Blender tiene in memoria quella di prima e non vedrebbe il cambio.
        old = self.film.image
        image = bpy.data.images.new('schermo', screen.shape[1], tall)
        image.colorspace_settings.name = 'AgX Base sRGB'
        image.pixels.foreach_set(screen[::-1].ravel())
        self.film.image = image
        if old:
            bpy.data.images.remove(old)
