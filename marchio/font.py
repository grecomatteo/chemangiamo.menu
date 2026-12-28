"""Disegna le lettere di Che Mangiamo e ne ricava il font e gli SVG del logo.

Serve solo per cambiare il disegno: pip install fonttools==4.69.1 brotli, poi python marchio/font.py
Ogni lettera è alta 130 e larga w: i tagli restano uguali quando la lettera si allarga,
quindi due disegni (100% e 300%) bastano per un font variabile in larghezza.
"""
from pathlib import Path

from fontTools.cu2qu import curves_to_quadratic
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib.tables.TupleVariation import TupleVariation

PUBLIC = Path(__file__).parent.parent / 'public'
YELLOW, BLACK = '#FFCD12', '#15120E'
H, S, R = 130, 13, 44   # altezza, taglio, raggio
T = S * .88             # tagli orizzontali, più sottili per sembrare uguali
GAP = 9                 # spazio tra le lettere e tra le righe del blocco
UNIT = 89.4             # larghezza di riferimento al 100%
UP = 700 / H            # unità del font per unità di disegno
WIDEST = 3


# --- Forme: una lista di contorni; un punto è (x, y), una curva è (x1, y1, x2, y2, x, y)
def rounded(x, y, w, h, tl=0, tr=0, br=0, bl=0, right=()):
    """Rettangolo con angoli morbidi; `right` aggiunge punti sul lato destro, dall'alto in basso."""
    k = .42
    c = [(x + tl, y), (x + w - tr, y)]
    if tr: c.append((x + w - tr * k, y, x + w, y + tr * k, x + w, y + tr))
    c += list(right) + [(x + w, y + h - br)]
    if br: c.append((x + w, y + h - br * k, x + w - br * k, y + h, x + w - br, y + h))
    c.append((x + bl, y + h))
    if bl: c.append((x + bl * k, y + h, x, y + h - bl * k, x, y + h - bl))
    c.append((x, y + tl))
    if tl: c.append((x, y + tl * k, x + tl * k, y, x + tl, y))
    return c


def rect(x0, y0, x1, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
def slot(x, y0, y1): return rounded(x - S * .55, y0, S * 1.1, y1 - y0, 5, 5, 5, 5)
def turn(shapes, w): return [[tuple(w - v if i % 2 == 0 else H - v for i, v in enumerate(p)) for p in c] for c in shapes]


def notch(w, y, depth, half):
    """Rientro morbido sul lato destro, tra le due pance di B, 3, 8 e R."""
    return [(w, y - half), (w, y - half * .4, w - depth * .4, y, w - depth, y), (w - depth * .4, y, w, y + half * .4, w, y + half)]


def C(w): return [rounded(0, 0, w, H, R, R, R, R, [(w, 65 - T * .85), (w * .44, 65 - T * .85), (w * .44, 65 + T * .85), (w, 65 + T * .85)])]
def O(w): return [rounded(0, 0, w, H, R, R, R, R), slot(w / 2, H * .27, H * .73)]
def I(w): return [rect(0, 0, w, H)]
def L(w): return [[(0, 0), (w * .58, 0), (w * .58, H * .68), (w, H * .68), (w, H), (0, H)]]
def D(w): return [rounded(0, 0, w, H, 0, R, R, 0), slot(w * .5, H * .27, H * .73)]


def H_(w):
    a, b = w / 2 - S / 2, w / 2 + S / 2
    return [[(0, 0), (a, 0), (a, H * .4), (b, H * .4), (b, 0), (w, 0), (w, H), (b, H), (b, H * .6), (a, H * .6), (a, H), (0, H)]]


def arms(w, *ys):
    out = []
    for y in ys: out += [(w, y - T / 2), (w * .44, y - T / 2), (w * .44, y + T / 2), (w, y + T / 2)]
    return out


def E_(w): return [[(0, 0), (w, 0), *arms(w, H * .29, H * .71), (w, H), (0, H)]]
def F(w): return [[(0, 0), (w, 0), *arms(w, H * .30), (w, H * .64), (w * .58, H * .64), (w * .58, H), (0, H)]]


def M(w):
    m, a = w / 2, w * .29
    return [[(0, 0), (m - S * 1.15, 0), (m, H * .44), (m + S * 1.15, 0), (w, 0), (w, H), (w - a + S / 2, H), (w - a + S / 2, H * .36),
             (w - a - S * .85, H), (a + S * .85, H), (a - S / 2, H * .36), (a - S / 2, H), (0, H)]]


def N(w):
    x, y = w * .64 + S * .35, w * .36 - S * .35
    return [[(0, 0), (w * .5 - S * .1, 0), (x, H * .56), (x, 0), (w, 0), (w, H), (w * .5 + S * .1, H), (y, H * .44), (y, H), (0, H)]]


def A(w):
    m, t = w / 2, w * .2
    return [[(t, 0), (w - t, 0), (w, H), (m + S * .8, H), (m + S * .8, H * .78), (m - S * .8, H * .78), (m - S * .8, H), (0, H)],
            [(m - S * .42, H * .27), (m + S * .42, H * .27), (m + S * .75, H * .55), (m - S * .75, H * .55)]]


def G(w):
    x, y0, y1 = w * .44, H * .36, H * .70
    inside = [(w, y0 - T / 2), (x, y0 - T / 2), (x, y1), (w * .64, y1), (w * .64, y1 - T), (x + S, y1 - T), (x + S, y0 + T / 2), (w, y0 + T / 2)]
    return [rounded(0, 0, w, H, R, 40, 20, R, inside)]


def B(w): return [rounded(0, 0, w, H, 0, 32, 32, 0, notch(w, H / 2, 9, 16)), rect(w * .42, H * .29 - T / 2, w * .68, H * .29 + T / 2), rect(w * .42, H * .71 - T / 2, w * .68, H * .71 + T / 2)]
def J(w): return [[(w * .42, 0), (w, 0), (w, H - 38), (w, H - 16, w - 16, H, w - 38, H), (38, H), (16, H, 0, H - 16, 0, H - 38), (0, H * .56), (w * .42, H * .56)]]


def K(w):
    x = w * .5
    return [[(0, 0), (x, 0), (x, H * .38), (x + S * 1.3, 0), (w, 0), (w - S * 1.5, H / 2), (w, H), (x + S * 1.3, H), (x, H * .62), (x, H), (0, H)]]


def P(w): return [[(0, 0), (w - 36, 0), (w - 15, 0, w, 15, w, 36), (w, H * .70 - 34), (w, H * .70 - 14, w - 14, H * .70, w - 34, H * .70), (w * .56, H * .70), (w * .56, H), (0, H)], rect(w * .42, H * .35 - T / 2, w * .68, H * .35 + T / 2)]
def Q(w): return [[*rounded(0, 0, w, H, R, R, 0, R)[:3], (w, H + 18), (w * .60, H + 18), (w * .50, H), *rounded(0, 0, w, H, R, R, 0, R)[4:]], slot(w / 2, H * .27, H * .73)]


def R_(w):
    m = w / 2
    body = rounded(0, 0, w, H, 0, 34, 0, 0, notch(w, H * .60, 9, 15))
    i = body.index((0, H))
    return [body[:i] + [(m + S * .8, H), (m + S * .8, H * .72), (m - S * .8, H * .72), (m - S * .8, H)] + body[i:], rect(w * .42, H * .31 - T / 2, w * .68, H * .31 + T / 2)]


def snake(w, tl, tr, br, bl):
    y0, y1 = H * .335, H * .665
    c = rounded(0, 0, w, H, tl, tr, br, bl, [(w, y0 - T / 2), (w * .42, y0 - T / 2), (w * .42, y0 + T / 2), (w, y0 + T / 2)])
    left = [(0, y1 + T / 2), (w * .58, y1 + T / 2), (w * .58, y1 - T / 2), (0, y1 - T / 2)]
    i = next(i for i, p in enumerate(c) if p == (0, tl) and i > 4)
    return [c[:i] + left + c[i:]]


def S_(w): return snake(w, R, 36, R, 36)
def five(w): return snake(w, 0, 0, R, 36)
def two(w): return [[tuple(w - v if i % 2 == 0 else v for i, v in enumerate(p)) for p in c] for c in snake(w, R, 36, 0, 0)]
def T_(w): return [[(0, 0), (w, 0), (w, H * .34), (w * .78, H * .34), (w * .78, H), (w * .22, H), (w * .22, H * .34), (0, H * .34)]]


def U(w):
    m, c = w / 2, rounded(0, 0, w, H, 0, 0, R, R)
    return [[c[0], (m - S / 2, 0), (m - S / 2, H * .62), (m + S / 2, H * .62), (m + S / 2, 0)] + c[1:]]


def V(w): return [[(0, 0), (w / 2 - S * .9, 0), (w / 2, H * .58), (w / 2 + S * .9, 0), (w, 0), (w * .79, H), (w * .21, H)]]
def W(w): return turn(M(w), w)
def X(w): return [[(0, 0), (w / 2 - S, 0), (w / 2, H * .30), (w / 2 + S, 0), (w, 0), (w - S * 1.3, H / 2), (w, H), (w / 2 + S, H), (w / 2, H * .70), (w / 2 - S, H), (0, H), (S * 1.3, H / 2)]]
def Y(w): return [[(0, 0), (w / 2 - S, 0), (w / 2, H * .36), (w / 2 + S, 0), (w, 0), (w, H * .30), (w * .77, H * .62), (w * .77, H), (w * .23, H), (w * .23, H * .62), (0, H * .30)]]
def Z(w): return [[(0, 0), (w, 0), (w, H * .36), (w * .60, H * .67), (w, H * .67), (w, H), (0, H), (0, H * .64), (w * .40, H * .33), (0, H * .33)]]
def one(w): return [[(w * .30, 0), (w, 0), (w, H), (w * .30, H), (w * .30, H * .40), (0, H * .40), (0, H * .14)]]


def three(w):
    c = rounded(0, 0, w, H, 24, 32, 32, 24, notch(w, H / 2, 9, 16))
    i = next(i for i, p in enumerate(c) if p == (0, 24) and i > 4)
    cuts = []
    for y in (H * .71, H * .29): cuts += [(0, y + T / 2), (w * .56, y + T / 2), (w * .56, y - T / 2), (0, y - T / 2)]
    return [c[:i] + cuts + c[i:]]


def four(w): return [[(0, 0), (w * .40, 0), (w * .40, H * .44), (w * .40 + S, H * .44), (w * .40 + S, 0), (w, 0), (w, H), (w * .44, H), (w * .44, H * .76), (0, H * .76)]]
def six(w): return [rounded(0, 0, w, H, R, 34, R, R, arms(w, H * .32)), rect(w * .42, H * .68 - T / 2, w * .64, H * .68 + T / 2)]
def seven(w): return [[(0, 0), (w, 0), (w, H * .36), (w * .70, H), (w * .16, H), (w * .44, H * .36), (0, H * .36)]]


def eight(w):
    c = rounded(0, 0, w, H, 32, 32, 32, 32, notch(w, H / 2, 9, 16))
    i = next(i for i, p in enumerate(c) if p == (0, 32) and i > 4)
    left = [tuple(w - v if i % 2 == 0 else H - v for i, v in enumerate(p)) for p in notch(w, H / 2, 9, 16)]
    return [c[:i] + left + c[i:], rect(w * .37, H * .29 - T / 2, w * .63, H * .29 + T / 2), rect(w * .37, H * .71 - T / 2, w * .63, H * .71 + T / 2)]


def euro(w):
    c = rounded(w * .12, 0, w * .88, H, R, 0, 0, R, arms(w, H * .29, H * .71))
    i = next(i for i, p in enumerate(c) if p == (w * .12, R) and i > 4)
    return [c[:i] + [(w * .12, H * .62), (0, H * .62), (0, H * .38), (w * .12, H * .38)] + c[i:]]


def question(w):
    y, e = H * .335, H * .70
    return [[(34, 0), (w - 40, 0), (w - 17, 0, w, 17, w, 40), (w, e - 34), (w, e - 14, w - 14, e, w - 34, e), (w * .72, e), (w * .72, H * .70), (w * .26, H * .70), (w * .26, y + T / 2),
             (w * .52, y + T / 2), (w * .52, y - T / 2), (0, y - T / 2), (0, 34), (0, 14, 14, 0, 34, 0)], rect(w * .26, H * .77, w * .72, H)]


D_ = 32  # lato del punto
def dot(y): return lambda w: [rect(0, y, w, y + D_)]
def comma(y): return lambda w: [[(0, y), (w, y), (w, y + D_), (w * .55, y + D_ + 20), (w * .1, y + D_ + 20), (w * .35, y + D_), (0, y + D_)]]
def both(*parts): return lambda w: [c for part in parts for c in part(w)]
def exclaim(w): return [[(0, 0), (w, 0), (w * .88, H * .70), (w * .12, H * .70)], rect(w * .04, H * .77, w * .96, H)]
def bar(y0, y1): return lambda w: [rect(0, y0, w, y1)]
def plus(w): return [[(w * .32, 34), (w * .68, 34), (w * .68, 53), (w, 53), (w, 77), (w * .68, 77), (w * .68, 96), (w * .32, 96), (w * .32, 77), (0, 77), (0, 53), (w * .32, 53)]]
def slash(w): return [[(w * .55, 0), (w, 0), (w * .45, H), (0, H)]]
def guillemet(w): return [[(x + w * .22, 28), (x + w * .50, 28), (x + w * .28, 65), (x + w * .50, 102), (x + w * .22, 102), (x, 65)] for x in (0, w * .50)]


def accent(shape, acute=False):
    def draw(w):
        m, s = w / 2, -1 if acute else 1
        mark = [(m - 26 * s, -42), (m + 6 * s, -42), (m + 22 * s, -11), (m - 6 * s, -11)]
        return [*shape(w), mark if s == 1 else mark[::-1]]
    return draw


# carattere: (disegno, larghezza al 100% in UNIT, si allarga?)
GLYPHS = {
    'A': (A, 1.02), 'B': (B, 1.02), 'C': (C, 1.02), 'D': (D, 1.02), 'E': (E_, .86), 'F': (F, .84), 'G': (G, 1.05), 'H': (H_, 1), 'I': (I, .5),
    'J': (J, .90), 'K': (K, 1.04), 'L': (L, .82), 'M': (M, 1.3), 'N': (N, 1.02), 'O': (O, 1.02), 'P': (P, .98), 'Q': (Q, 1.02), 'R': (R_, 1.02), 'S': (S_, 1.0),
    'T': (T_, .94), 'U': (U, 1), 'V': (V, 1.02), 'W': (W, 1.3), 'X': (X, 1.04), 'Y': (Y, 1.02), 'Z': (Z, .92),
    '0': (O, 1.02), '1': (one, .66), '2': (two, .98), '3': (three, .98), '4': (four, 1.0), '5': (five, .98), '6': (six, 1.0), '7': (seven, .92), '8': (eight, 1.0), '9': (lambda w: turn(six(w), w), 1.0),
    '€': (euro, 1.0), '?': (question, .96), '+': (plus, .74), '/': (slash, .70), '«': (guillemet, .96), '»': (lambda w: turn(guillemet(w), w), .96),
    '-': (bar(54, 76), .5), '–': (bar(54, 76), .8), '.': (dot(H - D_), .36), ',': (comma(H - D_), .36), ':': (both(dot(20), dot(H - D_)), .36), ';': (both(dot(20), comma(H - D_)), .36),
    '!': (exclaim, .42), '’': (comma(0), .36), '·': (dot(49), .36),
    'À': (accent(A), 1.02), 'È': (accent(E_), .86), 'É': (accent(E_, True), .86), 'Ì': (accent(I), .5), 'Ò': (accent(O), 1.02), 'Ù': (accent(U), 1),
}
FIXED = set('.,:;!’·')  # la punteggiatura non si allarga
KERN = {'A V': -14, 'V A': -14, 'A T': -12, 'T A': -12, 'A Y': -14, 'Y A': -14, 'L T': -22, 'L V': -16, 'L Y': -20, 'F A': -10, 'P A': -12, 'T O': -4, 'V O': -4}


# --- SVG
def path(shapes, dx=0, dy=0):
    n = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')
    out = ''
    for c in shapes:
        for i, p in enumerate(c):
            q = ' '.join(n(v + (dx if j % 2 == 0 else dy)) for j, v in enumerate(p))
            out += ('M' if i == 0 else 'C' if len(p) == 6 else 'L') + q
        out += 'Z'
    return out


def line(text, width, y=0, gap=GAP):
    """Una riga di lettere larga esattamente `width`."""
    unit = (width - gap * (len(text) - 1)) / sum(GLYPHS[c][1] for c in text)
    x, out = 0, ''
    for c in text:
        shape, factor = GLYPHS[c]
        out += path(shape(factor * unit), x, y)
        x += factor * unit + gap
    return out


def write_svgs():
    size = H * 4 + GAP * 3
    block = ''.join(line(row, size, i * (H + GAP)) for i, row in enumerate(('CHE', 'MAN', 'GIA', 'MO')))
    single = path(rounded_c())
    folder = PUBLIC / 'marchio'
    folder.mkdir(exist_ok=True)

    def save(name, w, h, d, fill='currentColor', back='', move=(0, 0), scale=1):
        moved = f' transform="translate({move[0]:g} {move[1]:g}) scale({scale:g})"' if back else ''
        (folder / name).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:g} {h:g}"><title>Che Mangiamo</title>{back}<path fill="{fill}" fill-rule="evenodd"{moved} d="{d}"/></svg>\n')

    for suffix, color in (('', BLACK), ('-giallo', YELLOW), ('-bianco', '#FFFFFF')):
        save(f'scritta{suffix}.svg', 1090, H, line('CHEMANGIAMO', 1090), color)
        save(f'blocco{suffix}.svg', size, size, block, color)
        save(f'c{suffix}.svg', 200, 200, single, color)
    square = lambda radius: f'<rect width="512" height="512" rx="{radius}" fill="{YELLOW}"/>'
    for name, part, radius in (('icona-app.svg', .72, 0), ('profilo-social.svg', .60, 0)):
        save(name, 512, 512, block, BLACK, square(radius), (256 * (1 - part),) * 2, 512 * part / size)
    save('anteprima.svg', 1200, 630, block, BLACK, f'<rect width="1200" height="630" fill="{YELLOW}"/>', (390, 105), 420 / size)
    save('icona-browser.svg', 512, 512, single, BLACK, square(96), (76, 76), 1.8)


def rounded_c():
    """La C da sola, quadrata: taglio e raggio più grandi per le misure piccole."""
    return [rounded(0, 0, 200, 200, 66, 66, 66, 66, [(200, 85), (84, 85), (84, 115), (200, 115)])]


# --- Font
def area(c):
    pts = [p[-2:] for p in c]
    return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(pts, pts[1:] + pts[:1]))


def outlines(shape, widths):
    """Gli stessi contorni alle due larghezze, con le curve convertite insieme così i punti corrispondono."""
    pens = [TTGlyphPen(None) for _ in widths]
    masters = [[[tuple((v + GAP / 2) * UP if i % 2 == 0 else (H - v) * UP for i, v in enumerate(p)) for p in c] for c in shape(w)] for w in widths]
    for n in range(len(masters[0])):
        contours = [m[n] for m in masters]
        # il primo contorno è pieno, un contorno dentro di lui è un buco
        solid = n == 0 or not inside(contours[0], masters[0][0])
        if (area(contours[0]) < 0) != solid: contours = [backwards(c) for c in contours]
        for pen, c in zip(pens, contours): pen.moveTo(c[0][-2:])
        for i in range(1, len(contours[0]) + 1):
            seg = [c[i % len(c)] for c in contours]
            if len(seg[0]) == 2:
                if i < len(contours[0]):
                    for pen, p in zip(pens, seg): pen.lineTo(p)
                continue
            before = [c[i - 1][-2:] for c in contours]
            quads = curves_to_quadratic([[b, p[:2], p[2:4], p[4:]] for b, p in zip(before, seg)], [1] * len(widths))
            for pen, q in zip(pens, quads): pen.qCurveTo(*q[1:])
        for pen in pens: pen.closePath()
    return [pen.glyph(dropImpliedOnCurves=False) for pen in pens]


def inside(c, outer):
    x, y = (sum(p[-2] for p in c) / len(c), sum(p[-1] for p in c) / len(c))
    pts, hit = [p[-2:] for p in outer], False
    for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
        if (y0 > y) != (y1 > y) and x < (x1 - x0) * (y - y0) / (y1 - y0) + x0: hit = not hit
    return hit


def backwards(c):
    """Percorre il contorno al contrario; il punto di partenza resta lo stesso."""
    out = [c[0][-2:]]
    for i in range(len(c), 0, -1):
        p, before = c[i % len(c)], c[i - 1][-2:]
        out.append((*p[2:4], *p[:2], *before) if len(p) == 6 else before)
    if len(out[-1]) == 2: out.pop()
    else: out[0] = out.pop()
    return out


def write_font():
    order, cmap, glyphs, metrics, deltas = ['.notdef', 'space'], {32: 'space', 0xA0: 'space'}, {}, {}, {}
    glyphs['.notdef'] = glyphs['space'] = TTGlyphPen(None).glyph()
    metrics['.notdef'], metrics['space'] = (500, 0), (round(36 * UP), 0)
    for char, (shape, factor) in GLYPHS.items():
        name = f'uni{ord(char):04X}'
        order.append(name)
        cmap[ord(char)] = name
        if char.isalpha(): cmap[ord(char.lower())] = name
        widths = [factor * UNIT, factor * UNIT * (1 if char in FIXED else WIDEST)]
        thin, wide = outlines(shape, widths)
        glyphs[name] = thin
        advance = [round((w + GAP) * UP) for w in widths]
        metrics[name] = (advance[0], min(x for x, _ in thin.coordinates))
        moves = [(b[0] - a[0], b[1] - a[1]) for a, b in zip(thin.coordinates, wide.coordinates)]
        deltas[name] = [TupleVariation({'wdth': (0, 1, 1)}, moves + [(0, 0), (advance[1] - advance[0], 0), (0, 0), (0, 0)])]
    cmap[ord("'")] = cmap[ord('’')]
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=940, descent=-140)
    fb.setupNameTable({'familyName': 'Che Mangiamo', 'styleName': 'Regular'})
    fb.setupOS2(sTypoAscender=940, sTypoDescender=-140, usWinAscent=940, usWinDescent=140, sCapHeight=700, sxHeight=700, usWeightClass=900, fsSelection=0xC0, version=4)
    fb.setupPost()
    fb.setupFvar([('wdth', 100, 100, 100 * WIDEST, 'Larghezza')], [])
    fb.setupGvar(deltas)
    pair = lambda k: ' '.join(f'uni{ord(c):04X}' for c in k.split())
    addOpenTypeFeaturesFromString(fb.font, 'languagesystem DFLT dflt; languagesystem latn dflt; feature kern {' + ''.join(f'pos {pair(k)} {round(v * UP)};' for k, v in KERN.items()) + '} kern;')
    fb.font.flavor = 'woff2'
    fb.save(PUBLIC / 'fonts' / 'che-mangiamo.woff2')


if __name__ == '__main__':
    write_svgs()
    write_font()
