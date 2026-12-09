# Draws the base logo: a profile split in two halves, every corner rounded.
# Writes OUTDIR/profile-split-b-black.svg, the input of gen-wave-rounded.py (which cuts the waves into the right half).
# Each half is drawn r px inside its outline and stroked 2r with round joins, which rounds all corners.
import sys
from math import sqrt
out = sys.argv[1] if len(sys.argv) > 1 else '.'
cx, g, r = 110, 7, 7          # centre, gap between halves, corner radius
hy, R = 79, 37                 # head
by, rx, ry = 190, 66, 62       # shoulders: bottom, half-width, height
c = cx - g / 2
hr = R - r; h = sqrt(hr * hr - r * r)
head = f"M{c-r:.2f} {hy-h:.2f} A{hr} {hr} 0 0 0 {c-r:.2f} {hy+h:.2f} Z"
rxp, ryp = rx - r, ry - r; base = by - r
xl = cx - rxp * sqrt(1 - (r / ryp) ** 2)
yt = by - ryp * sqrt(1 - ((cx - (c - r)) / rxp) ** 2)
body = f"M{c-r:.2f} {base:.2f} L{c-r:.2f} {yt:.2f} A{rxp} {ryp} 0 0 0 {xl:.2f} {base:.2f} Z"
half = f'<path d="{head} {body}" stroke-width="{2*r}" stroke-linejoin="round"/>'
def svg(right_opacity):
    op = f' opacity="{right_opacity}"' if right_opacity < 1 else ''
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220">
  <g fill="#141414" stroke="#141414">{half}</g>
  <g fill="#141414" stroke="#141414"{op} transform="translate(220 0) scale(-1 1)">{half}</g>
</svg>
'''
open(f'{out}/profile-split-b.svg', 'w').write(svg(.45))
open(f'{out}/profile-split-b-black.svg', 'w').write(svg(1))
