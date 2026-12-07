# Pattern 2 (rounded squares) refined: only whole squares, none cut by the silhouette edge.
# Usage: python3 scripts/gen-squares.py OUTDIR   (needs OUTDIR/profile-split-b-black.svg from gen-logo.py)
import re, sys, json
from shapely.geometry import Point, box
from shapely import affinity
out = sys.argv[1]
G = 2.4
cx, g, r = 110, 7, 7
hy, R = 79, 37
by, rx, ry = 190, 66, 62
xl = cx + g / 2 + r                         # inset half starts here (mirrored right half)
def f(v): return f'{v:.2f}'

def part(geom):
    return geom.intersection(box(xl, -100, 400, by - r)).buffer(r, 64)
head = part(Point(cx + g / 2, hy).buffer(R - r, 256))   # head circle of each half sits g/2 off centre
body = part(affinity.scale(Point(cx, by).buffer(1, 256), rx - r, ry - r))

def fit(shape, s, rr, ox, oy, taken=()):
    inner = shape.buffer(-rr, 64) if rr else shape
    xmin, ymin, xmax, ymax = shape.bounds
    sq = []
    y = ymin - s + (oy % s)
    while y < ymax:
        x = xmin - s + (ox % s)
        while x < xmax:
            a, b, w = x + G / 2, y + G / 2, s - G
            if inner.contains(box(a + rr, b + rr, a + w - rr, b + w - rr)) and not any(box(a, b, a + w, b + w).intersects(t) for t in taken):
                sq.append((a, b, w))
            x += s
        y += s
    return sq

def best(shape, s, rr, xs_fixed=None):
    bestv = None
    steps = [i * s / 12 for i in range(12)]
    for ox in ([xs_fixed] if xs_fixed is not None else steps):
        for oy in steps:
            sq = fit(shape, s, rr, ox, oy)
            v = (len(sq), sum(w * w for *_, w in sq))
            if bestv is None or v > bestv[0]: bestv = (v, sq, ox, oy)
    return bestv

def variant(s, rr, mode, small=False):
    ox0 = xl + 0                                       # columns start at the inner edge of the half
    if mode == 'one':                                  # one grid for both parts
        bv = None
        for oy in [i * s / 12 for i in range(12)]:
            sq = fit(head, s, rr, ox0, oy) + fit(body, s, rr, ox0, oy)
            v = (len(sq), sum(w * w for *_, w in sq))
            if bv is None or v > bv[0]: bv = (v, sq)
        sq = bv[1]
    else:                                              # each part aligned on its own
        sq = best(head, s, rr, ox0)[1] + best(body, s, rr, ox0)[1]
    if small:                                          # fill edge gaps with whole half-size squares
        taken = [box(a - G / 2 + .01, b - G / 2 + .01, a + w + G / 2 - .01, b + w + G / 2 - .01) for a, b, w in sq]
        hs, hr = s / 2, max(rr / 2, 1.2)
        extra = []
        # use the same grid as the big squares, subdivided, so small ones line up
        for shp in (head, body):
            ys = sorted({b for a, b, w in sq})
            oy = (ys[0] - G / 2) if ys else 0
            extra += fit(shp, hs, hr, ox0, oy, taken)
        sq += [(a, b, w, hr) for a, b, w in extra]
    return [(t + (rr,)) if len(t) == 3 else t for t in sq]

V = [
    ('Шаг 14, одна сетка', 14, 4, 'one', False),
    ('Шаг 14, голова и плечи выровнены отдельно', 14, 4, 'sep', False),
    ('Шаг 12, мельче', 12, 3.5, 'sep', False),
    ('Шаг 16, крупнее', 16, 4.5, 'sep', False),
    ('Шаг 14 + маленькие квадраты по краю', 14, 4, 'sep', True),
    ('Шаг 16 + маленькие квадраты по краю', 16, 4.5, 'sep', True),
]

logo = open(f'{out}/profile-split-b-black.svg').read()
halfp = re.search(r'<path d="[^"]*" stroke-width="[^"]*" stroke-linejoin="round"/>', logo).group(0)
blobs = [('#a396ff', 18, 12, 52), ('#77c8ff', 88, 30, 48), ('#ffa8d3', 30, 82, 52), ('#9be6bc', 88, 90, 44), ('#ffdc78', 60, 50, 32), ('#ffb27e', 6, 55, 36)]
grads = ''.join(f'<radialGradient id="b{i}" cx="{x}%" cy="{y}%" r="{rr}%"><stop offset="0" stop-color="{c}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>' for i, (c, x, y, rr) in enumerate(blobs))
layers = ''.join(f'<rect width="1024" height="1024" fill="url(#b{i})"/>' for i in range(len(blobs)))
names = []
for n, (name, s, rr, mode, small) in enumerate(V, 1):
    sq = variant(s, rr, mode, small)
    body_svg = ''.join(f'<rect x="{f(a)}" y="{f(b)}" width="{f(w)}" height="{f(w)}" rx="{f(q)}"/>' for a, b, w, q in sq)
    glyph = f'<g fill="#141414" stroke="#141414">{halfp}</g><g fill="#141414">{body_svg}</g>'
    open(f'{out}/squares-{n}.svg', 'w').write(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>{grads}<clipPath id="t"><rect width="1024" height="1024" rx="230"/></clipPath></defs>
  <g clip-path="url(#t)"><rect width="1024" height="1024" fill="#e9e8fb"/>{layers}</g>
  <g transform="translate(72 48) scale(4)">{glyph}</g>
</svg>
''')
    open(f'{out}/squares-{n}-glyph.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220">{glyph}</svg>\n')
    names.append(f'{name} ({len(sq)} шт.)')
json.dump(names, open(f'{out}/squares.json', 'w'), ensure_ascii=False)
print(names)

# ---- v2: edge pieces follow the silhouette, every corner rounded (no hard cuts) ----
from shapely.ops import unary_union
def mosaic(shape, s, rr, ox, oy, merge=0.4):
    xmin, ymin, xmax, ymax = shape.bounds
    cells = {}
    y = ymin - s + (oy % s); j = 0
    while y < ymax:
        x = xmin - s + (ox % s); i = 0
        while x < xmax:
            p = shape.intersection(box(x, y, x + s, y + s))
            if p.area > .5: cells[(i, j)] = p
            x += s; i += 1
        y += s; j += 1
    small = sorted([k for k, p in cells.items() if p.area < merge * s * s], key=lambda k: cells[k].area)
    for k in small:
        if k not in cells or cells[k].area >= merge * s * s: continue
        nb = [(k[0] + a, k[1] + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if (k[0] + a, k[1] + b) in cells]
        if not nb: continue
        t = max(nb, key=lambda n: cells[k].intersection(cells[n].buffer(.01)).length)
        cells[t] = unary_union([cells[t], cells[k]]).buffer(.01).buffer(-.01); del cells[k]
    out_ = []
    for p in cells.values():
        q = p.buffer(-G / 2, join_style='mitre').buffer(-rr).buffer(rr, 32)
        for g_ in getattr(q, 'geoms', [q]):
            if g_.area > 2: out_.append(g_)
    return out_
def path(p): return 'M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in p.exterior.coords) + ' Z'
def best_mosaic(shape, s, rr):
    bv = None
    for oy in [i * s / 8 for i in range(8)]:
        pcs = mosaic(shape, s, rr, xl - G / 2 - r, oy)
        v = min(p.area for p in pcs)
        if bv is None or v > bv[0]: bv = (v, pcs)
    return bv[1]
V2 = [('Шаг 14', 14, 4), ('Шаг 12', 12, 3.5), ('Шаг 16', 16, 4.5), ('Шаг 11, мелко', 11, 3)]
names2 = []
for n, (name, s, rr) in enumerate(V2, 1):
    pcs = best_mosaic(head, s, rr) + best_mosaic(body, s, rr)
    glyph = f'<g fill="#141414" stroke="#141414">{halfp}</g><g fill="#141414">' + ''.join(f'<path d="{path(p)}"/>' for p in pcs) + '</g>'
    open(f'{out}/mosaic-{n}.svg', 'w').write(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>{grads}<clipPath id="t"><rect width="1024" height="1024" rx="230"/></clipPath></defs>
  <g clip-path="url(#t)"><rect width="1024" height="1024" fill="#e9e8fb"/>{layers}</g>
  <g transform="translate(72 48) scale(4)">{glyph}</g>
</svg>
''')
    open(f'{out}/mosaic-{n}-glyph.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220">{glyph}</svg>\n')
    names2.append(name)
json.dump(names2, open(f'{out}/mosaic.json', 'w'), ensure_ascii=False)
print(names2)
