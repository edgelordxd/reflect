# Final wave logo: right half cut by 2+2 wavy lines, every sharp corner of each piece rounded (2026-12-07).
# Usage: python3 scripts/gen-wave-rounded.py OUTDIR   (needs OUTDIR/profile-split-b-black.svg)
import re, sys, json
from math import exp
from shapely.geometry import Point, box, LineString
from shapely import affinity
out = sys.argv[1]
cx, g, r = 110, 7, 7
xl = cx + g / 2 + r                          # inset right half starts here
SW = 2.8                                     # cut width
def f(v): return f'{v:.2f}'

def part(geom, ymax=400): return geom.intersection(box(xl, -100, 400, ymax)).buffer(r, 64)
head = part(Point(cx + g / 2, 79).buffer(30, 256))
body = part(affinity.scale(Point(cx, 190).buffer(1, 256), 59, 55), 183)

def wave(y0, amp, xp, w=14):
    return LineString([(x / 4, y0 - amp * exp(-((x / 4 - xp) / w) ** 2)) for x in range(400, 800)])
LINES = [wave(68, 6, 124), wave(94, 10, 136), wave(154, 6, 124), wave(177, 10, 136)]

def pieces(rr):
    cut = LINES[0].buffer(SW / 2, 32)
    for l in LINES[1:]: cut = cut.union(l.buffer(SW / 2, 32))
    res = []
    for shape in (head, body):
        d = shape.difference(cut)
        for p in getattr(d, 'geoms', [d]):
            q = p.buffer(-rr, 64).buffer(rr, 64) if rr else p
            for p2 in getattr(q, 'geoms', [q]):
                if p2.area > 1: res.append(p2)
    return res
def path(p): return 'M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in p.simplify(.04).exterior.coords) + ' Z'

logo = open(f'{out}/profile-split-b-black.svg').read()
halfp = re.search(r'<path d="[^"]*" stroke-width="[^"]*" stroke-linejoin="round"/>', logo).group(0)
blobs = [('#a396ff', 18, 12, 52), ('#77c8ff', 88, 30, 48), ('#ffa8d3', 30, 82, 52), ('#9be6bc', 88, 90, 44), ('#ffdc78', 60, 50, 32), ('#ffb27e', 6, 55, 36)]
grads = ''.join(f'<radialGradient id="b{i}" cx="{x}%" cy="{y}%" r="{rr}%"><stop offset="0" stop-color="{c}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>' for i, (c, x, y, rr) in enumerate(blobs))
layers = ''.join(f'<rect width="1024" height="1024" fill="url(#b{i})"/>' for i in range(len(blobs)))
V = [('Без скругления', 0), ('Скругление 1.5', 1.5), ('Скругление 2.5', 2.5), ('Скругление 3.5', 3.5), ('Скругление 2', 2)]
names = []
for n, (name, rr) in enumerate(V, 1):
    glyph = f'<g fill="#141414" stroke="#141414">{halfp}</g><g fill="#141414">' + ''.join(f'<path d="{path(p)}"/>' for p in pieces(rr)) + '</g>'
    open(f'{out}/waveround-{n}.svg', 'w').write(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>{grads}<clipPath id="t"><rect width="1024" height="1024" rx="230"/></clipPath></defs>
  <g clip-path="url(#t)"><rect width="1024" height="1024" fill="#e9e8fb"/>{layers}</g>
  <g transform="translate(72 48) scale(4)">{glyph}</g>
</svg>
''')
    open(f'{out}/waveround-{n}-glyph.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220">{glyph}</svg>\n')
    names.append(name)
json.dump(names, open(f'{out}/waveround.json', 'w'), ensure_ascii=False)
print(names)
