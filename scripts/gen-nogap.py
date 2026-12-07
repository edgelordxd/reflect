# Preview only (2026-12-07): the final wave icon with a thinner middle gap and with no gap at all.
# Usage: python3 scripts/gen-nogap.py OUTDIR
import sys
from math import exp
from shapely.geometry import Point, box, LineString
from shapely import affinity
from shapely.ops import unary_union
out = sys.argv[1]
r, SW, RR = 7, 2.8, 2
def f(v): return f'{v:.2f}'
def wave(y0, amp, xp, x0):
    return LineString([(x / 4, y0 - amp * exp(-((x / 4 - xp) / 14) ** 2)) for x in range(int(x0 * 4), 800)])
WAVES = [(68, 6, 124), (94, 10, 136), (154, 6, 124), (177, 10, 136)]
ellipse = affinity.scale(Point(110, 190).buffer(1, 256), 59, 55)

def glyph(g):
    if g == 0:   # one solid silhouette, waves cut only into the right half
        shape = unary_union([Point(110, 79).buffer(30, 256), ellipse.intersection(box(0, 0, 400, 183))]).buffer(r, 64)
        x0 = 111
    else:        # two halves split by a vertical gap g, as in the final icon (g = 7)
        xl = 110 + g / 2 + r
        right = unary_union([Point(110 + g / 2, 79).buffer(30, 256).intersection(box(xl, 0, 400, 400)),
                             ellipse.intersection(box(xl, 0, 400, 183))]).buffer(r, 64)
        shape = unary_union([right, affinity.scale(right, -1, 1, origin=(110, 0))])
        x0 = 110 + g / 2 - 1   # start inside the gap so only the right half is cut
    cut = unary_union([wave(*w, x0).buffer(SW / 2, 32) for w in WAVES])
    d = shape.difference(cut).buffer(-RR, 64).buffer(RR, 64)
    ps = getattr(d, 'geoms', [d])
    def ring(c): return 'M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in c) + ' Z'
    return ''.join(f'<path fill-rule="evenodd" d="{ring(p.simplify(.04).exterior.coords)}{"".join(ring(i.coords) for i in p.simplify(.04).interiors)}"/>' for p in ps)

blobs = [('#a396ff', 18, 12, 52), ('#77c8ff', 88, 30, 48), ('#ffa8d3', 30, 82, 52), ('#9be6bc', 88, 90, 44), ('#ffdc78', 60, 50, 32), ('#ffb27e', 6, 55, 36)]
grads = ''.join(f'<radialGradient id="b{i}" cx="{x}%" cy="{y}%" r="{rr}%"><stop offset="0" stop-color="{c}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>' for i, (c, x, y, rr) in enumerate(blobs))
layers = ''.join(f'<rect width="1024" height="1024" fill="url(#b{i})"/>' for i in range(len(blobs)))
GAPS = [int(a) for a in sys.argv[2:]] or [7, 3, 0]
for name, g in [(f'gap{g}' if g else 'nogap', g) for g in GAPS]:
    open(f'{out}/wave-{name}.svg', 'w').write(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>{grads}<clipPath id="t"><rect width="1024" height="1024" rx="230"/></clipPath></defs>
  <g clip-path="url(#t)"><rect width="1024" height="1024" fill="#e9e8fb"/>{layers}</g>
  <g transform="translate(72 48) scale(4)" fill="#141414">{glyph(g)}</g>
</svg>
''')
print('ok')
