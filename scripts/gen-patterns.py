# 30 particle patterns for the right half of the logo (exploration sheet, 2026-12-07).
# Each pattern returns ('fill', svg) = black pieces, or ('cut', svg) = gap lines cut out of a solid half.
import re, sys, json, random
from math import sin, cos, pi, sqrt, atan2, radians, hypot
out = sys.argv[1]
G = 2.4                     # gap between pieces, in logo units (logo is 220 wide)
X0, X1, Y0, Y1 = 112, 182, 34, 196
HC, BC = (110, 79), (110, 190)   # head and shoulders centres

def f(v): return f'{v:.2f}'
def poly(pts): return '<polygon points="' + ' '.join(f'{f(x)},{f(y)}' for x, y in pts) + '"/>'
def rect(x, y, w, h, rx=0): return f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" rx="{f(rx)}"/>'
def circ(x, y, r): return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}"/>' if r > .3 else ''
def grid(step, stepy=None, offset_rows=False):
    stepy = stepy or step
    j = 0; y = Y0 - stepy
    while y < Y1 + stepy:
        x = X0 - step + ((step / 2) if offset_rows and j % 2 else 0)
        while x < X1 + step:
            yield x, y, j
            x += step
        y += stepy; j += 1

def regular(cx, cy, r, n, rot=0): return [(cx + r * cos(rot + 2 * pi * k / n), cy + r * sin(rot + 2 * pi * k / n)) for k in range(n)]

def clip(polyg, a, b, c):   # keep a*x + b*y <= c
    res = []
    for i in range(len(polyg)):
        p, q = polyg[i], polyg[(i + 1) % len(polyg)]
        fp, fq = a * p[0] + b * p[1] - c, a * q[0] + b * q[1] - c
        if fp <= 0: res.append(p)
        if fp * fq < 0:
            t = fp / (fp - fq); res.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
    return res

P = {}
def pat(name):
    def deco(fn): P[name] = fn; return fn
    return deco

@pat('Пиксели')
def _(): return 'fill', ''.join(rect(x + G/2, y + G/2, 14 - G, 14 - G) for x, y, _ in grid(14))
@pat('Скруглённые квадраты')
def _(): return 'fill', ''.join(rect(x + G/2, y + G/2, 14 - G, 14 - G, 4) for x, y, _ in grid(14))
@pat('Точки')
def _(): return 'fill', ''.join(circ(x, y, (13 - G) / 2) for x, y, _ in grid(13, 13 * sqrt(3) / 2, True))
@pat('Полутон: точки тают к краю')
def _():
    s = 10; return 'fill', ''.join(circ(x, y, max(0, (s - G) / 2 * (1.25 - (x - X0) / (X1 - X0) * .9))) for x, y, _ in grid(s, s * sqrt(3) / 2, True))
@pat('Пиксели растворяются')
def _():
    s = 12; return 'fill', ''.join(rect(x + (s - w) / 2, y + (s - w) / 2, w, w, 1.5) for x, y, _ in grid(s) for w in [max(0, (s - G) * (1.15 - (x - X0) / (X1 - X0) * .85))])
@pat('Подсолнух (Фибоначчи)')
def _():
    out_ = ''
    for (cx, cy), n, scale in [(HC, 70, 4.6), (BC, 160, 5.6)]:
        for k in range(1, n):
            r = scale * sqrt(k); a = k * 2.39996
            out_ += circ(cx + r * cos(a), cy + r * sin(a), min(3.6, .9 + .045 * r))
    return 'fill', out_
@pat('Кольца-сегменты')
def _():
    cuts = ''
    for (cx, cy), rmax in [(HC, 40), (BC, 70)]:
        for r in range(10, rmax, 10): cuts += circ(cx, cy, r).replace('/>', ' fill="none"/>')
        for k, rr in enumerate(range(10, rmax, 10)):
            n = max(3, int(rr / 5))
            for i in range(n):
                a = -pi / 2 + pi * i / n + (k % 2) * pi / n / 2
                cuts += f'<line x1="{f(cx + rr * cos(a))}" y1="{f(cy + rr * sin(a))}" x2="{f(cx + (rr + 10) * cos(a))}" y2="{f(cy + (rr + 10) * sin(a))}"/>'
    return 'cut', cuts
@pat('Лучи')
def _():
    cuts = ''
    for (cx, cy), n in [(HC, 9), (BC, 11)]:
        for i in range(1, n):
            a = -pi / 2 + pi * i / n
            cuts += f'<line x1="{f(cx)}" y1="{f(cy)}" x2="{f(cx + 120 * cos(a))}" y2="{f(cy + 120 * sin(a))}"/>'
    return 'cut', cuts
@pat('Вороной')
def _():
    rnd = random.Random(4); pts = [(rnd.uniform(X0 - 8, X1 + 8), rnd.uniform(Y0 - 8, Y1 + 8)) for _ in range(46)]
    out_ = ''
    for i, p in enumerate(pts):
        cell = [(X0 - 20, Y0 - 20), (X1 + 20, Y0 - 20), (X1 + 20, Y1 + 20), (X0 - 20, Y1 + 20)]
        for j, q in enumerate(pts):
            if i == j: continue
            a, b = q[0] - p[0], q[1] - p[1]; d = hypot(a, b)
            mx, my = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2
            cell = clip(cell, a / d, b / d, (a * mx + b * my) / d - G / 2)
            if not cell: break
        if len(cell) > 2: out_ += poly(cell)
    return 'fill', out_
@pat('Трюше: четверти кругов')
def _():
    rnd = random.Random(2); s = 16; out_ = ''
    for x, y, _ in grid(s):
        r = s / 2 - G / 2
        corners = [(x, y), (x + s, y + s)] if rnd.random() < .5 else [(x + s, y), (x, y + s)]
        for cx, cy in corners: out_ += circ(cx, cy, r)
    return 'fill', out_
@pat('Чешуя')
def _():
    s = 14; cuts = ''
    for x, y, j in grid(s, s / 2, True):
        cuts += f'<path d="M{f(x - s/2)} {f(y)} A{s/2} {s/2} 0 0 0 {f(x + s/2)} {f(y)}" fill="none"/>'
    return 'cut', cuts
@pat('Ёлочка')
def _():
    # classic herringbone: 2x1 bricks, staircase strips, rotated 45 deg
    u = 7.5; out_ = ''
    for m in range(-12, 12):
        for k in range(-30, 30):
            ox, oy = 2 * m, -2 * m
            for (x, y, w, h) in [(k, k, 2, 1), (k, k + 1, 1, 2)]:
                X, Y = (x + ox) * u, (y + oy) * u
                if abs(X) > 260 or abs(Y) > 260: continue
                out_ += rect(X + G/2, Y + G/2, w * u - G, h * u - G, 1.2)
    return 'fill', f'<g transform="translate(140 110) rotate(45)">{out_}</g>'
@pat('Плетение')
def _():
    s = 16; out_ = ''
    for x, y, j in grid(s):
        horiz = (int((x - X0) // s) + j) % 2 == 0
        for k in range(3):
            if horiz: out_ += rect(x + G/2, y + k * s / 3 + G/2, s - G, s / 3 - G, 1)
            else: out_ += rect(x + k * s / 3 + G/2, y + G/2, s / 3 - G, s - G, 1)
    return 'fill', out_
@pat('Октагоны и ромбы')
def _():
    s = 18; out_ = ''; r = s / 2 / cos(pi / 8)
    for x, y, _ in grid(s):
        out_ += poly(regular(x, y, r - G / 1.4, 8, pi / 8))
        out_ += poly(regular(x + s / 2, y + s / 2, (s - 2 * r * sin(pi / 8) * 1) * .0 + (s / 2 - r * cos(pi / 8)) * sqrt(2) + 4.2 - G, 4, pi / 4))
    return 'fill', out_
@pat('Кубики (ромбилль)')
def _():
    R = 10; w = R * sqrt(3); out_ = ''
    for x, y, j in grid(w, 1.5 * R, True):
        c = (x, y); hexp = regular(x, y, R, 6, -pi / 2)
        for a, b, d in [(0, 1, 2), (2, 3, 4), (4, 5, 0)]:
            quad = [c, hexp[a], hexp[b], hexp[d]]
            cx_, cy_ = sum(p[0] for p in quad) / 4, sum(p[1] for p in quad) / 4
            k = 1 - G / 9
            out_ += poly([(cx_ + (p[0] - cx_) * k, cy_ + (p[1] - cy_) * k) for p in quad])
    return 'fill', out_
@pat('Треугольники')
def _():
    s = 18; h = s * sqrt(3) / 2; out_ = ''
    j = 0; y = Y0 - h
    while y < Y1 + h:
        x = X0 - s + (s / 2 if j % 2 else 0)
        while x < X1 + s:
            for tri in ([(x, y + h), (x + s / 2, y), (x + s, y + h)], [(x + s / 2, y), (x + s * 1.5, y), (x + s, y + h)]):
                cx_, cy_ = sum(p[0] for p in tri) / 3, sum(p[1] for p in tri) / 3; k = 1 - G / 4.5
                out_ += poly([(cx_ + (p[0] - cx_) * k, cy_ + (p[1] - cy_) * k) for p in tri])
            x += s
        y += h; j += 1
    return 'fill', out_
@pat('Тетрис')
def _():
    rnd = random.Random(7); s = 11; cols = int((X1 - X0) / s) + 3; rows = int((Y1 - Y0) / s) + 3
    owner = [[-1] * cols for _ in range(rows)]; pid = 0
    shapes = [[(0, 0), (1, 0)], [(0, 0), (0, 1)], [(0, 0), (1, 0), (0, 1)], [(0, 0), (1, 0), (2, 0)], [(0, 0), (0, 1), (0, 2)], [(0, 0), (1, 0), (1, 1)], [(0, 0), (1, 0), (0, 1), (1, 1)], [(0, 0)]]
    for r in range(rows):
        for c in range(cols):
            if owner[r][c] != -1: continue
            for sh in rnd.sample(shapes, len(shapes)) + [[(0, 0)]]:
                if all(0 <= r + dy < rows and 0 <= c + dx < cols and owner[r + dy][c + dx] == -1 for dx, dy in sh):
                    for dx, dy in sh: owner[r + dy][c + dx] = pid
                    pid += 1; break
    out_ = ''
    for r in range(rows):
        for c in range(cols):
            o = owner[r][c]; x = X0 - s + c * s; y = Y0 - s + r * s
            l = 0 if c > 0 and owner[r][c - 1] == o else G / 2; rr = 0 if c < cols - 1 and owner[r][c + 1] == o else G / 2
            t = 0 if r > 0 and owner[r - 1][c] == o else G / 2; b = 0 if r < rows - 1 and owner[r + 1][c] == o else G / 2
            out_ += rect(x + l, y + t, s - l - rr + .3, s - t - b + .3)
    return 'fill', out_
@pat('QR-модули')
def _():
    rnd = random.Random(11); s = 9; out_ = ''
    for x, y, _ in grid(s):
        if rnd.random() < .78: out_ += rect(x + G/2, y + G/2, s - G, s - G, 1)
    for fx, fy in [(118, 50), (118, 150)]:
        out_ += f'<rect x="{fx}" y="{fy}" width="24" height="24" rx="4" fill="#141414"/>'
    return 'fill', out_
@pat('Капсулы')
def _(): return 'fill', ''.join(rect(x + G/2, y + G/2, 9 - G, 20 - G, (9 - G) / 2) for x, y, _ in grid(9, 20, False) for _ in [0] if True for x in [x + (4.5 if int((y - Y0) // 20) % 2 else 0)])
@pat('Морзе: штрихи разной длины')
def _():
    rnd = random.Random(5); h = 8; out_ = ''; y = Y0 - h
    while y < Y1 + h:
        x = X0 - rnd.uniform(0, 14)
        while x < X1 + 10:
            w = rnd.choice([8, 8, 14, 22, 30]); out_ += rect(x + G/2, y + G/2, w - G, h - G, (h - G) / 2); x += w
        y += h
    return 'fill', out_
@pat('Спираль')
def _():
    cuts = ''
    for (cx, cy), turns, step in [(HC, 5, 8), (BC, 8, 9)]:
        d = ''; 
        for k in range(0, int(turns * 60)):
            a = k / 60 * 2 * pi; r = step * a / (2 * pi) + 2
            d += ('M' if k == 0 else 'L') + f'{f(cx + r * cos(a))} {f(cy + r * sin(a))} '
        cuts += f'<path d="{d}" fill="none"/>'
    return 'cut', cuts
@pat('Шевроны')
def _():
    cuts = ''
    for k in range(-6, 26):
        y = Y0 + k * 9; d = f'M{X0 - 10} {y}'
        x = X0 - 10
        while x < X1 + 10: d += f' L{f(x + 8)} {f(y - 6)} L{f(x + 16)} {f(y)}'; x += 16
        cuts += f'<path d="{d}" fill="none"/>'
    for x in range(int(X0), int(X1) + 16, 16): cuts += f'<line x1="{x}" y1="{Y0-20}" x2="{x}" y2="{Y1+20}"/>'
    return 'cut', cuts
@pat('Диагональные плашки')
def _():
    cuts = ''
    for k in range(-30, 30): cuts += f'<line x1="{X0 + k * 10}" y1="{Y0 - 10}" x2="{X0 + k * 10 + 180}" y2="{Y0 + 170}"/>'
    for k in range(-30, 40): cuts += f'<line x1="{X0 + k * 22}" y1="{Y0 - 10}" x2="{X0 + k * 22 - 180}" y2="{Y0 + 170}"/>'
    return 'cut', cuts
@pat('Мишень (полярная сетка)')
def _():
    cuts = ''
    for (cx, cy), rmax, n in [(HC, 40, 6), (BC, 70, 8)]:
        for r in range(12, rmax, 12): cuts += circ(cx, cy, r).replace('/>', ' fill="none"/>')
        for i in range(1, n):
            a = -pi / 2 + pi * i / n; cuts += f'<line x1="{f(cx)}" y1="{f(cy)}" x2="{f(cx + 100 * cos(a))}" y2="{f(cy + 100 * sin(a))}"/>'
    return 'cut', cuts
@pat('Соты')
def _():
    R = 8; w = R * sqrt(3)
    return 'fill', ''.join(poly(regular(x, y, R - G / 1.7, 6, pi / 6 + pi / 2)) for x, y, _ in grid(w, 1.5 * R, True))
@pat('Мондриан')
def _():
    rnd = random.Random(3); rects = [(X0, Y0, X1 - X0, Y1 - Y0)]; out_ = []
    while rects:
        x, y, w, h = rects.pop()
        if (w < 22 and h < 22) or (w * h < 500 and rnd.random() < .5): out_.append(rect(x + G/2, y + G/2, w - G, h - G, 1.5)); continue
        if w > h: k = rnd.uniform(.35, .65) * w; rects += [(x, y, k, h), (x + k, y, w - k, h)]
        else: k = rnd.uniform(.35, .65) * h; rects += [(x, y, w, k), (x, y + k, w, h - k)]
    return 'fill', ''.join(out_)
@pat('Пузыри разного размера')
def _():
    rnd = random.Random(9); circles = []
    for _ in range(5000):
        x, y = rnd.uniform(X0 - 4, X1 + 4), rnd.uniform(Y0 - 4, Y1 + 4)
        r = min([hypot(x - cx, y - cy) - cr - G for cx, cy, cr in circles] + [10])
        if r > 2.2: circles.append((x, y, r))
    return 'fill', ''.join(circ(x, y, r) for x, y, r in circles)
@pat('Крестики (греческий крест)')
def _():
    s = 7; out_ = ''
    for i in range(-10, 14):
        for j in range(-10, 30):
            cx, cy = X0 + (2 * i - j) * s, Y0 + (i + 2 * j) * s
            if not (X0 - 30 < cx < X1 + 30 and Y0 - 30 < cy < Y1 + 30): continue
            a = s / 2 - G / 2; b = 1.5 * s - G / 2
            out_ += poly([(cx - a, cy - b), (cx + a, cy - b), (cx + a, cy - a), (cx + b, cy - a), (cx + b, cy + a), (cx + a, cy + a), (cx + a, cy + b), (cx - a, cy + b), (cx - a, cy + a), (cx - b, cy + a), (cx - b, cy - a), (cx - a, cy - a)])
    return 'fill', out_
@pat('Звёзды и кресты')
def _():
    s = 20; out_ = ''
    for x, y, _ in grid(s):
        star = []
        for k in range(16):
            r = (s / 2 - G / 2) if k % 2 == 0 else s / 2 * .62
            a = pi / 8 * k; star.append((x + r * cos(a), y + r * sin(a)))
        out_ += poly(star)
        cx, cy = x + s / 2, y + s / 2; a = 2.2; b = 6.2
        out_ += poly([(cx - a, cy - b), (cx + a, cy - b), (cx + a, cy - a), (cx + b, cy - a), (cx + b, cy + a), (cx + a, cy + a), (cx + a, cy + b), (cx - a, cy + b), (cx - a, cy + a), (cx - b, cy + a), (cx - b, cy - a), (cx - a, cy - a)])
    return 'fill', out_
@pat('Лепестки')
def _():
    s = 14; out_ = ''
    for x, y, j in grid(s, s, True):
        out_ += f'<path d="M{f(x)} {f(y - s/2 + G/2)} Q{f(x + s/2 - G/2)} {f(y)} {f(x)} {f(y + s/2 - G/2)} Q{f(x - s/2 + G/2)} {f(y)} {f(x)} {f(y - s/2 + G/2)} Z"/>'
    return 'fill', out_

# ---------- render ----------
logo = open(f'{out}/profile-split-b-black.svg').read()
halfp = re.search(r'<path d="[^"]*" stroke-width="[^"]*" stroke-linejoin="round"/>', logo).group(0)
blobs = [('#a396ff', 18, 12, 52), ('#77c8ff', 88, 30, 48), ('#ffa8d3', 30, 82, 52), ('#9be6bc', 88, 90, 44), ('#ffdc78', 60, 50, 32), ('#ffb27e', 6, 55, 36)]
grads = ''.join(f'<radialGradient id="b{i}" cx="{x}%" cy="{y}%" r="{r}%"><stop offset="0" stop-color="{c}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>' for i, (c, x, y, r) in enumerate(blobs))
layers = ''.join(f'<rect width="1024" height="1024" fill="url(#b{i})"/>' for i in range(len(blobs)))
M = 'transform="translate(220 0) scale(-1 1)"'
names = []
for n, (name, fn) in enumerate(P.items(), 1):
    kind, body = fn()
    if kind == 'fill':
        right = f'<mask id="m"><g {M} fill="#fff" stroke="#fff">{halfp}</g></mask>', f'<g fill="#141414" mask="url(#m)">{body}</g>'
    else:
        right = f'<mask id="m"><g {M} fill="#fff" stroke="#fff">{halfp}</g><g fill="none" stroke="#000" stroke-width="{G}" stroke-linecap="round">{body}</g></mask>', f'<rect x="100" y="20" width="100" height="190" fill="#141414" mask="url(#m)"/>'
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>{grads}<clipPath id="t"><rect width="1024" height="1024" rx="230"/></clipPath>{right[0]}</defs>
  <g clip-path="url(#t)"><rect width="1024" height="1024" fill="#e9e8fb"/>{layers}</g>
  <g transform="translate(72 48) scale(4)"><g fill="#141414" stroke="#141414">{halfp}</g>{right[1]}</g>
</svg>
'''
    open(f'{out}/pattern-{n:02d}.svg', 'w').write(svg); names.append(name)
json.dump(names, open(f'{out}/patterns.json', 'w'), ensure_ascii=False)
print(len(names))
