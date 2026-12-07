# Draws the logo: a profile split in two halves, every corner rounded.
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

def ring(t):
    # Outline of the right half, t px wide: its shape minus the same shape shrunk by t.
    if not t: return ''
    inner_half = half.replace(f'stroke-width="{2*r}"', f'stroke-width="{2*r-2*t}"')
    return f'''  <mask id="o"><g transform="translate(220 0) scale(-1 1)"><g fill="#fff" stroke="#fff">{half}</g><g fill="#000" stroke="#000">{inner_half}</g></g></mask>
  <rect width="220" height="220" fill="#141414" mask="url(#o)"/>
'''

# Right half as a "copy": the same half, drawn as wavy lines clipped by a mask of its shape.
def waves_svg(stroke, step, amp, wl, name, outline=0):
    lines = []
    y = 30 + step / 2
    while y < 200:
        pts = [f"M{100} {y:.1f}"]
        x = 100
        while x < 210:
            pts.append(f"q{wl/4:.1f} {-amp} {wl/2:.1f} 0 t{wl/2:.1f} 0")
            x += wl
        lines.append(f'<path d="{" ".join(pts)}"/>')
        y += step
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220">
  <defs><mask id="m"><g fill="#fff" stroke="#fff" transform="translate(220 0) scale(-1 1)">{half}</g></mask></defs>
  <g fill="#141414" stroke="#141414">{half}</g>
  <g mask="url(#m)" fill="none" stroke="#141414" stroke-width="{stroke}" stroke-linecap="round">{''.join(lines)}</g>
{ring(outline)}</svg>
'''
    open(f'{out}/{name}', 'w').write(svg)

waves_svg(3.5, 9, 3, 24, 'profile-waves-1.svg')   # thin and dense
waves_svg(5.5, 13, 4, 30, 'profile-waves-2.svg')  # medium
waves_svg(8, 18, 5, 36, 'profile-waves-3.svg')    # bold
waves_svg(4, 12, 3.5, 28, 'profile-waves-4.svg', outline=4)  # medium-thin with outline

# Big irregular waves (user, 2026-12-07): 3-5 thick waves, each with its own amplitude, length and thickness.
import random
def smooth(pts):
    # Catmull-Rom through points -> cubic Bezier path
    d = f"M{pts[0][0]:.1f} {pts[0][1]:.1f}"
    for i in range(len(pts) - 1):
        p0 = pts[i - 1] if i else pts[i]; p1, p2 = pts[i], pts[i + 1]; p3 = pts[i + 2] if i + 2 < len(pts) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}"
    return d

def big_waves(split, seed, name):
    # split = (waves in the head, waves in the shoulders): bands follow each part so the silhouette stays readable.
    rnd = random.Random(seed)
    parts = [(hy - R, hy + R, split[0]), (by - ry, by, split[1])]
    lines = []
    for top, bottom, n in parts:
        step = (bottom - top) / n
        for k in range(n):
            y0 = top + step * (k + .5) + rnd.uniform(-step * .08, step * .08)
            amp = rnd.uniform(step * .14, step * .24)
            wl = rnd.uniform(56, 84)
            phase = rnd.uniform(0, 1)
            width = rnd.uniform(step * .42, step * .56)
            pts, x, sgn = [], 96 - phase * wl / 2, rnd.choice([-1, 1])
            while x < 232:
                pts.append((x, y0 + sgn * amp * rnd.uniform(.75, 1.15)))
                x += wl / 2 * rnd.uniform(.8, 1.2); sgn = -sgn
            lines.append(f'<path d="{smooth(pts)}" stroke-width="{width:.1f}"/>')
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220">
  <defs>
    <mask id="m"><g fill="#fff" stroke="#fff" transform="translate(220 0) scale(-1 1)">{half}</g></mask>
    <!-- rounds the corners where the waves are cut by the silhouette: blur, then sharpen the alpha back -->
    <filter id="round" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.6"/><feComponentTransfer><feFuncA type="linear" slope="14" intercept="-6"/></feComponentTransfer></filter>
  </defs>
  <g fill="#141414" stroke="#141414">{half}</g>
  <g filter="url(#round)"><g mask="url(#m)" fill="none" stroke="#141414" stroke-linecap="round">{''.join(lines)}</g></g>
</svg>
'''
    open(f'{out}/{name}', 'w').write(svg)

big_waves((1, 2), 7, 'profile-bigwaves-3.svg')
big_waves((2, 2), 11, 'profile-bigwaves-4.svg')
big_waves((2, 3), 5, 'profile-bigwaves-5.svg')

# Cloud copy (user reference, 2026-12-07): the right half keeps its place but its edge is made of puffy
# lobes with thin curls cut inside, the technique of a stylised cloud. All corners rounded by the same filter.
from math import cos, sin, radians
def cloud(name, lobe_r, head_lobes, body_lobes, curls):
    cr = c + g  # right half starts here
    def circles(cx0, cy0, rx0, ry0, angles, rr):
        return ''.join(f'<circle cx="{cx0 + (rx0 - rr*.55) * sin(radians(a)):.1f}" cy="{cy0 - (ry0 - rr*.55) * cos(radians(a)):.1f}" r="{rr:.1f}"/>' for a in angles)
    head_core = f'<circle cx="{cx}" cy="{hy}" r="{R - lobe_r*.45:.1f}"/>'
    head = head_core + circles(cx, hy, R, R, head_lobes, lobe_r * .8)
    body_core = f'<ellipse cx="{cx}" cy="{by}" rx="{rx - lobe_r*.5:.1f}" ry="{ry - lobe_r*.5:.1f}"/>'
    body = body_core + circles(cx, by, rx, ry, body_lobes, lobe_r) + f'<rect x="{cx}" y="{by - lobe_r*1.2:.1f}" width="{rx - lobe_r*.5:.1f}" height="{lobe_r*1.2:.1f}" rx="{r}"/>'
    curl_paths = ''.join(f'<path d="{d}"/>' for d in curls)
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220">
  <defs>
    <clipPath id="rh"><rect x="{cr - g/2 + .5:.1f}" y="0" width="120" height="{hy + R + 4}"/></clipPath>
    <clipPath id="rb"><rect x="{cr - g/2 + .5:.1f}" y="{by - ry - 4}" width="120" height="{ry + 4}"/></clipPath>
    <mask id="cut"><rect width="220" height="220" fill="#fff"/><g fill="none" stroke="#000" stroke-width="5" stroke-linecap="round">{curl_paths}</g></mask>
    <filter id="round" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.6"/><feComponentTransfer><feFuncA type="linear" slope="14" intercept="-6"/></feComponentTransfer></filter>
  </defs>
  <g fill="#141414" stroke="#141414">{half}</g>
  <g fill="#141414" filter="url(#round)"><g mask="url(#cut)">
    <g clip-path="url(#rh)">{head}</g>
    <g clip-path="url(#rb)">{body}</g>
  </g></g>
</svg>
'''
    open(f'{out}/{name}', 'w').write(svg)

cloud('profile-cloud-1.svg', 22, [20, 95, 165], [18, 52, 84],
      ['M128 70 A10 10 0 1 0 140 84 A5 5 0 1 0 133 80', 'M138 152 A11 11 0 1 0 152 168 A5 5 0 1 0 145 163'])
cloud('profile-cloud-2.svg', 17, [10, 60, 115, 165], [12, 38, 62, 86],
      ['M126 66 A9 9 0 1 0 137 79 A4 4 0 1 0 131 75', 'M128 150 A10 10 0 1 0 141 164 A5 5 0 1 0 135 159', 'M156 166 A8 8 0 1 0 166 178'])

# Pieces for the animated logo in the app (public/logo): left half, right half mask, right half edge ring.
import os
def piece(name, body):
    os.makedirs('public/logo', exist_ok=True)
    open(f'public/logo/{name}', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220">{body}</svg>\n')
M = 'transform="translate(220 0) scale(-1 1)"'
piece('left.svg', f'<g fill="#141414" stroke="#141414">{half}</g>')
piece('right-mask.svg', f'<g {M} fill="#fff" stroke="#fff">{half}</g>')
inner3 = half.replace(f'stroke-width="{2*r}"', f'stroke-width="{2*r-8}"')
piece('right-ring.svg', f'<defs><mask id="o"><g {M}><g fill="#fff" stroke="#fff">{half}</g><g fill="#000" stroke="#000">{inner3}</g></g></mask></defs><rect width="220" height="220" fill="#fff" mask="url(#o)"/>')
