# App icon: the split profile on the app's pastel background (blob colours from tokens.css), rounded tile.
import re, sys
out = sys.argv[1]
def inner(name):
    s = open(f'{out}/{name}').read()
    body = re.search(r'<svg[^>]*>(.*)</svg>', s, re.S).group(1)
    return re.sub(r'<metadata.*?</metadata>', '', body, flags=re.S)  # drop metadata the file store may add
# Same six blobs as the app, a bit richer than the app (halfway to saturated) for a small icon.
blobs = [('#a396ff', 18, 12, 52), ('#77c8ff', 88, 30, 48), ('#ffa8d3', 30, 82, 52), ('#9be6bc', 88, 90, 44), ('#ffdc78', 60, 50, 32), ('#ffb27e', 6, 55, 36)]
def icon(profile, rounded=True):
    grads = ''.join(f'<radialGradient id="b{i}" cx="{x}%" cy="{y}%" r="{r}%"><stop offset="0" stop-color="{c}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>' for i, (c, x, y, r) in enumerate(blobs))
    layers = ''.join(f'<rect width="1024" height="1024" fill="url(#b{i})"/>' for i in range(len(blobs)))
    rx = ' rx="230"' if rounded else ''
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>{grads}<clipPath id="t"><rect width="1024" height="1024"{rx}/></clipPath></defs>
  <g clip-path="url(#t)"><rect width="1024" height="1024" fill="#e9e8fb"/>{layers}</g>
  <g transform="translate(72 48) scale(4)">{inner(profile)}</g>
</svg>
'''
for prof, suffix in [('profile-split-b.svg', ''), ('profile-split-b-black.svg', '-black'), ('profile-waves-1.svg', '-waves-1'), ('profile-waves-2.svg', '-waves-2'), ('profile-waves-3.svg', '-waves-3'), ('profile-waves-4.svg', '-waves-4'), ('profile-bigwaves-3.svg', '-bigwaves-3'), ('profile-bigwaves-4.svg', '-bigwaves-4'), ('profile-bigwaves-5.svg', '-bigwaves-5'), ('profile-cloud-1.svg', '-cloud-1'), ('profile-cloud-2.svg', '-cloud-2')]:
    open(f'{out}/app-icon{suffix}.svg', 'w').write(icon(prof))
    open(f'{out}/app-icon{suffix}-square.svg', 'w').write(icon(prof, rounded=False))  # iOS/Android round the corners themselves

# Glass copy (2026-12-07): left half solid black, right half is liquid glass over the same background:
# the background shows through blurred and lighter, with a white highlight along the edge and a soft shadow.
def glass_icon(rounded=True):
    s = open(f'{out}/profile-split-b-black.svg').read()
    halfp = re.search(r'<path d="[^"]*" stroke-width="[^"]*" stroke-linejoin="round"/>', s).group(0)
    inner_hl = halfp.replace('stroke-width="14"', 'stroke-width="9"')
    grads = ''.join(f'<radialGradient id="b{i}" cx="{x}%" cy="{y}%" r="{r}%"><stop offset="0" stop-color="{c}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>' for i, (c, x, y, r) in enumerate(blobs))
    layers = ''.join(f'<rect width="1024" height="1024" fill="url(#b{i})"/>' for i in range(len(blobs)))
    T = 'translate(72 48) scale(4)'
    M = f'{T} translate(220 0) scale(-1 1)'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>{grads}
    <clipPath id="t"><rect width="1024" height="1024"{' rx="230"' if rounded else ''}/></clipPath>
    <g id="bg"><rect width="1024" height="1024" fill="#e9e8fb"/>{layers}</g>
    <mask id="glass"><g transform="{M}" fill="#fff" stroke="#fff">{halfp}</g></mask>
    <mask id="edge"><g transform="{M}"><g fill="#fff" stroke="#fff">{halfp}</g><g fill="#000" stroke="#000">{inner_hl}</g></g></mask>
    <filter id="blur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="28"/></filter>
    <filter id="shadow" filterUnits="userSpaceOnUse" x="-100" y="-100" width="420" height="420"><feGaussianBlur stdDeviation="18"/></filter>
    <linearGradient id="hl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity=".8"/></linearGradient>
  </defs>
  <g clip-path="url(#t)">
    <use href="#bg"/>
    <g transform="{M}" opacity=".18" filter="url(#shadow)"><g transform="translate(0 6)" fill="#28285a" stroke="#28285a">{halfp}</g></g>
    <g mask="url(#glass)"><use href="#bg" filter="url(#blur)"/><rect width="1024" height="1024" fill="#fff" opacity=".42"/></g>
    <g transform="{T}" fill="#141414" stroke="#141414">{halfp}</g>
  </g>
</svg>
'''
open(f'{out}/app-icon-glass.svg', 'w').write(glass_icon())
open(f'{out}/app-icon-glass-square.svg', 'w').write(glass_icon(False))  # iOS and Android round corners themselves

# Alternative (2026-12-07): white tile, left half black, right half filled with the app's flowing colours.
def white_icon(palette, base, rounded=True):
    s = open(f'{out}/profile-split-b-black.svg').read()
    halfp = re.search(r'<path d="[^"]*" stroke-width="[^"]*" stroke-linejoin="round"/>', s).group(0)
    grads = ''.join(f'<radialGradient id="w{i}" cx="{x}%" cy="{y}%" r="{r}%"><stop offset="0" stop-color="{c}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>' for i, (c, x, y, r) in enumerate(palette))
    layers = ''.join(f'<rect x="108" y="30" width="78" height="166" fill="url(#w{i})"/>' for i in range(len(palette)))
    rx = ' rx="230"' if rounded else ''
    T = 'translate(72 48) scale(4)'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>{grads}<mask id="rh"><g transform="translate(220 0) scale(-1 1)" fill="#fff" stroke="#fff">{halfp}</g></mask></defs>
  <rect width="1024" height="1024"{rx} fill="#fff"/>
  <g transform="{T}">
    <g fill="#141414" stroke="#141414">{halfp}</g>
    <g mask="url(#rh)"><rect x="108" y="30" width="78" height="166" fill="{base}"/>{layers}</g>
  </g>
</svg>
'''
# blob positions are inside the half's box: top = head, bottom = shoulders
soft = [('#a396ff', 30, 12, 70), ('#77c8ff', 90, 35, 60), ('#ffa8d3', 20, 75, 70), ('#9be6bc', 95, 92, 60), ('#ffdc78', 55, 52, 45), ('#ffb27e', 10, 45, 45)]
rich = [('#8c7bff', 30, 12, 70), ('#4fb8ff', 90, 35, 60), ('#ff86c2', 20, 75, 70), ('#6fdc9f', 95, 92, 60), ('#ffd04d', 55, 52, 45), ('#ff9a5c', 10, 45, 45)]
open(f'{out}/app-icon-white-soft.svg', 'w').write(white_icon(soft, '#e9e8fb'))
open(f'{out}/app-icon-white.svg', 'w').write(white_icon(rich, '#dcd8fb'))
open(f'{out}/app-icon-white-square.svg', 'w').write(white_icon(rich, '#dcd8fb', False))

# Particles (2026-12-07): right half black too, but made of many identical small pieces with hairline gaps.
from math import sqrt as _sqrt
def hexagon(cx, cy, r):
    pts = ' '.join(f'{cx + r * __import__("math").cos(__import__("math").radians(60 * k + 30)):.2f},{cy + r * __import__("math").sin(__import__("math").radians(60 * k + 30)):.2f}' for k in range(6))
    return f'<polygon points="{pts}"/>'
def patterns(g=0.9, k=1.0):
    P = {}
    def sq(s, rx=0): return f'<pattern id="p" width="{s}" height="{s}" patternUnits="userSpaceOnUse"><rect x="{g/2}" y="{g/2}" width="{s-g}" height="{s-g}" rx="{rx}"/></pattern>'
    P['1 · пиксели 8'] = sq(8*k)
    P['2 · пиксели 12'] = sq(12*k)
    P['3 · мелкие пиксели 5'] = sq(5*k)
    P['4 · скруглённые квадраты'] = sq(10*k, 2.6*k)
    def circles(d):
        h = d * _sqrt(3) / 2; r = (d - g) / 2
        return f'<pattern id="p" width="{d}" height="{2*h:.2f}" patternUnits="userSpaceOnUse"><circle cx="{d/2}" cy="{h/2:.2f}" r="{r}"/><circle cx="0" cy="{1.5*h:.2f}" r="{r}"/><circle cx="{d}" cy="{1.5*h:.2f}" r="{r}"/></pattern>'
    P['5 · точки 8'] = circles(8*k)
    P['6 · точки 12'] = circles(12*k)
    def hexes(R):
        w = R * _sqrt(3); h = R * 1.5; r = R - g / 1.7
        return f'<pattern id="p" width="{w:.2f}" height="{2*h:.2f}" patternUnits="userSpaceOnUse">{hexagon(w/2, R, r)}{hexagon(0, R + h, r)}{hexagon(w, R + h, r)}{hexagon(w/2, R + 2*h, r)}{hexagon(w/2, R - 2*h + 2*h - 2*h, r)}</pattern>'
    P['7 · соты'] = hexes(6.5*k)
    def tris(s):
        h = s * _sqrt(3) / 2; o = g * .9
        up = f'<polygon points="{o},{h-o/2:.2f} {s/2},{o:.2f} {s-o},{h-o/2:.2f}"/>'
        dn = f'<polygon points="{s/2+o},{o/2:.2f} {s*1.5-o},{o/2:.2f} {s},{h-o:.2f}"/>'
        dn0 = f'<polygon points="{-s/2+o},{o/2:.2f} {s/2-o},{o/2:.2f} {0},{h-o:.2f}"/>'
        row2 = f'<g transform="translate({s/2} {h:.2f})">{up}{dn}{dn0}</g><g transform="translate({-s/2} {h:.2f})">{up}</g>'
        return f'<pattern id="p" width="{s}" height="{2*h:.2f}" patternUnits="userSpaceOnUse">{up}{dn}{dn0}{row2}</pattern>'
    P['8 · треугольники'] = tris(12*k)
    def diamonds(s):
        q = s / 2; o = g * .75
        d = lambda cx, cy: f'<polygon points="{cx},{cy-q+o} {cx+q-o},{cy} {cx},{cy+q-o} {cx-q+o},{cy}"/>'
        return f'<pattern id="p" width="{s}" height="{s}" patternUnits="userSpaceOnUse">{d(q, q)}{d(0, 0)}{d(s, 0)}{d(0, s)}{d(s, s)}</pattern>'
    P['9 · ромбы'] = diamonds(11*k)
    def bricks(w, h, rx=0):
        b = lambda x, y: f'<rect x="{x+g/2}" y="{y+g/2}" width="{w-g}" height="{h-g}" rx="{rx}"/>'
        return f'<pattern id="p" width="{w}" height="{2*h}" patternUnits="userSpaceOnUse">{b(0, 0)}{b(-w/2, h)}{b(w/2, h)}</pattern>'
    P['10 · кирпичики'] = bricks(14*k, 7*k)
    P['11 · скруглённые кирпичики'] = bricks(12*k, 6*k, 2.5*k)
    P['12 · вертикальные капли'] = bricks(6*k, 14*k, 3*k)
    return P

def particle_icon(pattern, rounded=True):
    s = open(f'{out}/profile-split-b-black.svg').read()
    halfp = re.search(r'<path d="[^"]*" stroke-width="[^"]*" stroke-linejoin="round"/>', s).group(0)
    grads = ''.join(f'<radialGradient id="b{i}" cx="{x}%" cy="{y}%" r="{r}%"><stop offset="0" stop-color="{c}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>' for i, (c, x, y, r) in enumerate(blobs))
    layers = ''.join(f'<rect width="1024" height="1024" fill="url(#b{i})"/>' for i in range(len(blobs)))
    rx = ' rx="230"' if rounded else ''
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>{grads}<clipPath id="t"><rect width="1024" height="1024"{rx}/></clipPath>
    <mask id="rh"><g transform="translate(220 0) scale(-1 1)" fill="#fff" stroke="#fff">{halfp}</g></mask>
    <g fill="#141414">{pattern}</g></defs>
  <g clip-path="url(#t)"><rect width="1024" height="1024" fill="#e9e8fb"/>{layers}</g>
  <g transform="translate(72 48) scale(4)">
    <g fill="#141414" stroke="#141414">{halfp}</g>
    <rect x="100" y="20" width="100" height="190" fill="url(#p)" mask="url(#rh)"/>
  </g>
</svg>
'''
import json
for tag, args in [('', {}), ('-big', {'g': 2.4, 'k': 1.8})]:
    names = []
    for n, (label, pat) in enumerate(patterns(**args).items(), 1):
        open(f'{out}/app-icon-particles{tag}-{n}.svg', 'w').write(particle_icon(pat))
        names.append(label)
    json.dump(names, open(f'{out}/particles{tag}.json', 'w'), ensure_ascii=False)
