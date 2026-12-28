"""Prepara immagini per social e stampa con le lettere del logo.

    pip install fonttools==4.69.1 brotli uharfbuzz==0.57.0
    python marchio/post.py storia giallo "STASERA/CHE/MANGIAMO?" "La risposta è già sul telefono." -o storia.svg

Ogni riga divisa da / riempie la larghezza, come nel logo. Il secondo testo è facoltativo.
Crea lo SVG, con le lettere già convertite in tracciati, e il PNG accanto. Regole in docs/marchio.md.
"""
import argparse
import html
import subprocess
from io import BytesIO
from pathlib import Path

import uharfbuzz as hb
from fontTools.misc.transform import Transform
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

from font import BLACK, FIXED, GAP, GLYPHS, H, PUBLIC, UNIT, WIDEST, YELLOW, line, path

# nome: (larghezza, altezza, margine ai lati, spazio libero sopra, spazio libero sotto)
FORMATS = {
    'post': (1080, 1350, 90, 90, 90),
    'quadrato': (1080, 1080, 84, 84, 84),
    'storia': (1080, 1920, 90, 270, 380),
    'link': (1200, 630, 72, 64, 64),
}
# nome: (fondo, scritte)
COLORS = {'giallo': (YELLOW, BLACK), 'nero': (BLACK, YELLOW), 'bianco': ('#FFFFFF', BLACK)}
SPACE = 28  # tra due parole della stessa riga
ACCENT = 42  # quanto sporge un accento sopra la lettera


def row(text, width, height):
    """Una riga larga `width` e alta circa `height`: se le lettere sarebbero troppo strette o larghe cambia l'altezza."""
    unknown = sorted(set(text) - set(GLYPHS) - {' '})
    if unknown: raise SystemExit(f'Mancano nel font: {" ".join(unknown)}')
    stretchy = sum(GLYPHS[c][1] for c in text if c != ' ' and c not in FIXED)
    fixed = sum(SPACE if c == ' ' else GLYPHS[c][1] * UNIT if c in FIXED else 0 for c in text) + GAP * (len(text) - 1)
    natural = lambda stretch: fixed + stretchy * UNIT * stretch
    scale = min(height / H, width / natural(1))
    scale = max(scale, width / natural(WIDEST))
    unit = (width / scale - fixed) / stretchy
    x, shapes = 0, []
    for c in text:
        if c == ' ':
            x += SPACE + GAP
            continue
        shape, factor = GLYPHS[c]
        w = factor * (UNIT if c in FIXED else unit)
        shapes.append(path(shape(w), x, 0))
        x += w + GAP
    accent = ACCENT * scale if set(text) & set('ÀÈÉÌÒÙ') else 0
    return ''.join(shapes), scale, accent


def block(lines, width, room):
    """Le righe una sull'altra, il più alte possibile dentro `room`. Se non basta, il blocco si stringe."""
    def build(w, height):
        y, out = 0, []
        for i, text in enumerate(lines):
            d, scale, accent = row(text, w, height)
            y += accent + (GAP * w / 548 if i else 0)
            out.append((d, scale, y))
            y += H * scale
        return out, y

    low, high = 1, room
    for _ in range(30):
        middle = (low + high) / 2
        if build(width, middle)[1] > room: high = middle
        else: low = middle
    # Oltre un terzo della larghezza le lettere sembrano colonne: meglio lasciare aria.
    rows, tall = build(width, min(low, width * .34))
    if tall > room:
        width *= room / tall
        rows = build(width, 1)[0]
    return rows


def paragraph(text, width, size):
    """Testo in Hanken Grotesk 600, a capo da solo, convertito in tracciati."""
    font = instantiateVariableFont(TTFont(PUBLIC / 'fonts' / 'hanken-grotesk.woff2'), {'wght': 600})
    font.flavor = None
    data = BytesIO()
    font.save(data)
    glyphs, order, shaper = font.getGlyphSet(), font.getGlyphOrder(), hb.Font(hb.Face(data.getvalue()))
    scale = size / font['head'].unitsPerEm

    def shape(words):
        buffer = hb.Buffer()
        buffer.add_str(words)
        buffer.guess_segment_properties()
        hb.shape(shaper, buffer)
        return buffer.glyph_infos, buffer.glyph_positions

    rows = []
    for word in text.split():
        longer = f'{rows[-1]} {word}' if rows else word
        if rows and sum(p.x_advance for p in shape(longer)[1]) * scale <= width: rows[-1] = longer
        else: rows.append(word)
    pen = SVGPathPen(glyphs, ntos=lambda v: f'{v:.1f}'.rstrip('0').rstrip('.'))
    for i, words in enumerate(rows):
        x = 0
        for info, position in zip(*shape(words)):
            moved = Transform(scale, 0, 0, -scale, (x + position.x_offset) * scale, size * (.75 + i * 1.3))
            glyphs[order[info.codepoint]].draw(TransformPen(pen, moved))
            x += position.x_advance
    return pen.getCommands(), size * (1.3 * len(rows) - .3)


def compose(size, color, lines, text=''):
    width, height, side, top, bottom = FORMATS[size]
    back, ink = COLORS[color]
    inner = width - side * 2
    sign = inner * .4  # la firma in basso
    sign_height = sign * H / 1090
    space = 44 if height > 700 else 28
    small, small_height = paragraph(text, inner * .86, 56 if height > 700 else 34) if text else ('', 0)
    end = height - bottom - sign_height
    above = end - space - small_height  # dove comincia il testo, sopra la firma
    room = above - space - top
    rows = block(lines, inner, room)
    parts = [f'<path transform="translate({side} {top + y:.1f}) scale({scale:.4f})" d="{d}"/>' for d, scale, y in rows]
    if text: parts.append(f'<path fill-rule="nonzero" transform="translate({side} {above:.1f})" d="{small}"/>')
    parts.append(f'<path transform="translate({side} {end:.1f}) scale({sign / 1090:.4f})" d="{line("CHEMANGIAMO", 1090)}"/>')
    title = html.escape(' '.join(lines))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}"><title>{title}</title>'
            f'<path fill="{back}" d="M0 0H{width}V{height}H0Z"/><g fill="{ink}" fill-rule="evenodd">{"".join(parts)}</g></svg>\n')


if __name__ == '__main__':
    options = argparse.ArgumentParser(description='Immagini per social con le lettere del logo.')
    options.add_argument('formato', choices=FORMATS)
    options.add_argument('colore', choices=COLORS)
    options.add_argument('titolo', help='righe divise da /')
    options.add_argument('testo', nargs='?', default='')
    options.add_argument('-o', '--file', default='post.svg')
    chosen = options.parse_args()
    lines = [part.strip().upper().replace("'", '’') for part in chosen.titolo.split('/') if part.strip()]
    target = Path(chosen.file).with_suffix('.svg')
    target.write_text(compose(chosen.formato, chosen.colore, lines, chosen.testo))
    subprocess.run(['node', Path(__file__).parent / 'immagini.mjs', target, str(FORMATS[chosen.formato][0])], check=True)
    print(target, target.with_suffix('.png'))
