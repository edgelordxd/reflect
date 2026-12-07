# Right half split into 4 parts by thin wavy cut lines, each wave with its own peak (2026-12-07).
# Usage: python3 scripts/gen-wave-cuts.py OUTDIR [wavecut|wavecut-more|wavecut-23|wavecut-fix|wavecut-b|wavecut-22]   (needs OUTDIR/profile-split-b-black.svg)
import re, sys, json
from math import exp, sin, pi
out = sys.argv[1]
X0, X1 = 112, 190           # right half spans about x 113.5..187
def f(v): return f'{v:.2f}'

def hline(y0, amp, xp, w=14):          # horizontal line with one smooth peak at xp
    pts = [(x / 2, y0 - amp * exp(-((x / 2 - xp) / w) ** 2)) for x in range(2 * X0 - 4, 2 * X1 + 4)]
    return 'M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in pts)
def hsine(y0, amp, periods, phase):    # horizontal sine across the half
    pts = [(x / 2, y0 + amp * sin(2 * pi * periods * (x / 2 - X0) / (X1 - X0) + phase)) for x in range(2 * X0 - 4, 2 * X1 + 4)]
    return 'M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in pts)
def vline(x0, amp, yp, w=22):          # vertical line with one smooth peak at yp
    pts = [(x0 + amp * exp(-((y / 2 - yp) / w) ** 2), y / 2) for y in range(40, 420)]
    return 'M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in pts)
def vsine(x0, amp, periods, phase):
    pts = [(x0 + amp * sin(2 * pi * periods * (y / 2 - 20) / 180 + phase), y / 2) for y in range(40, 420)]
    return 'M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in pts)


from math import sqrt, cos
def btop(x):                            # top edge of the shoulders at x
    t = 1 - ((x - 110) / 66) ** 2
    return 190 - 62 * sqrt(t) if t > 0 else 190
def prop(t, amp, xp, w=12):             # line at fraction t of local shoulder height, bump scaled by local height
    pts = []
    for i in range(2 * X0 - 4, 2 * X1 + 4):
        x = i / 2; top, bot = btop(x), 197; h = max(bot - top, 0)
        pts.append((x, top + t * h - amp * h / 60 * exp(-((x - xp) / w) ** 2)))
    return 'M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in pts)
def contour(k, amp, xp, w=10):          # shrunken copy of the shoulder curve with one bump
    pts = []
    for i in range(0, 181):
        a = pi * i / 360                # quarter ellipse from top (x=110) to side
        x = 110 + 66 * k * sin(a); y = 197 - (197 - 128) * k * cos(a)
        pts.append((x, y - amp * exp(-((x - xp) / w) ** 2)))
    pts = [(108, pts[0][1])] + pts + [(pts[-1][0] + 30, pts[-1][1])]
    return 'M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in pts)

# head spans y ~42..116, shoulders ~128..197; the neck gap already separates them
SETS = {
 'wavecut': [
    ('3 волны, пики в разных местах', 2.2, [hline(66, 9, 124), hline(96, 13, 140), hline(160, 18, 156)]),
    ('3 волны, пик растёт сверху вниз', 2.2, [hline(70, 6, 132), hline(98, 11, 132), hline(166, 20, 140)]),
    ('3 синусоиды, разная высота', 2.2, [hsine(68, 4, 1, 0), hsine(96, 7, 1, 1.2), hsine(162, 10, 1, 2.4)]),
    ('2 волны + разрыв шеи = 4 части', 2.2, [hline(84, 12, 128), hline(164, 20, 150)]),
    ('2 синусоиды + шея = 4 части', 2.2, [hsine(82, 6, 1.2, 0.3), hsine(162, 11, 0.9, 2.0)]),
    ('Тоньше линия, 3 волны', 1.6, [hline(66, 9, 124), hline(96, 13, 140), hline(160, 18, 156)]),
    ('Вертикально: 3 волны, разные пики', 2.2, [vline(132, 5, 70), vline(150, 9, 120), vline(168, 13, 165)]),
    ('Вертикально: 3 синусоиды', 2.2, [vsine(131, 3, 1.5, 0), vsine(149, 5, 1.2, 1.5), vsine(167, 7, 1, 3)]),
 ],
 'wavecut-more': [   # 2026-12-07 11:37: "add 2-3 more lines"
    ('4 + 2 линии (4 волны)', 2.2, [hline(66, 8, 126), hline(94, 12, 142), hline(150, 10, 136), hline(176, 18, 160)]),
    ('4 + 3 линии (5 волн)', 2.2, [hline(62, 7, 124), hline(84, 12, 140), hline(104, 8, 132), hline(152, 11, 136), hline(178, 18, 162)]),
    ('4 + 3, пики лесенкой', 2.2, [hline(64, 5, 122), hline(86, 9, 130), hline(106, 12, 138), hline(150, 15, 146), hline(176, 19, 156)]),
    ('1 + 2 линии (5 волн)', 2.2, [hline(60, 7, 124), hline(80, 11, 142), hline(100, 14, 130), hline(150, 9, 150), hline(176, 18, 140)]),
    ('1 + 3 линии (6 волн)', 2.0, [hline(58, 6, 124), hline(76, 10, 140), hline(94, 13, 128), hline(108, 6, 146), hline(152, 12, 138), hline(176, 19, 158)]),
    ('6 волн, тоньше линия', 1.6, [hline(58, 6, 124), hline(76, 10, 140), hline(94, 13, 128), hline(108, 6, 146), hline(152, 12, 138), hline(176, 19, 158)]),
    ('5 синусоид, разная высота', 2.2, [hsine(62, 3, 1, 0), hsine(84, 6, 1, 1), hsine(104, 4, 1.3, 2), hsine(150, 7, 0.9, 0.6), hsine(176, 10, 1, 2.2)]),
    ('Вертикально: 5 волн', 2.0, [vline(124, 4, 60), vline(138, 7, 100), vline(152, 10, 150), vline(166, 6, 120), vline(178, 9, 175)]),
 ],
 'wavecut-23': [   # 2026-12-07 11:39: head 2 lines, shoulders 3, slightly wider gap
    ('Лесенка пиков, зазор 2.8', 2.8, [hline(68, 6, 124), hline(94, 10, 136), hline(146, 12, 132), hline(165, 16, 146), hline(184, 20, 160)]),
    ('Лесенка пиков, зазор 3.2', 3.2, [hline(68, 6, 124), hline(94, 10, 136), hline(146, 12, 132), hline(165, 16, 146), hline(184, 20, 160)]),
    ('Лесенка пиков, зазор 3.6', 3.6, [hline(68, 6, 124), hline(94, 10, 136), hline(146, 12, 132), hline(165, 16, 146), hline(184, 20, 160)]),
    ('Пики вразнобой, зазор 3.2', 3.2, [hline(66, 9, 140), hline(96, 7, 124), hline(146, 9, 152), hline(166, 15, 130), hline(184, 18, 158)]),
    ('Пики по диагонали, зазор 3.2', 3.2, [hline(68, 8, 122), hline(94, 10, 134), hline(148, 12, 128), hline(167, 15, 142), hline(185, 18, 156)]),
    ('Мягкие синусоиды, зазор 3.2', 3.2, [hsine(68, 3, 1, 0.2), hsine(94, 5, 1, 1.4), hsine(146, 4, 1, 0.4), hsine(165, 6, 1, 1.6), hsine(184, 8, 1, 2.8)]),
 ],
 'wavecut-fix': [   # 2026-12-07 11:41: keep variant 1 head; fix shoulder waves nearly touching on the right
    ('Было: вариант 1', 2.8, [hline(68, 6, 124), hline(94, 10, 136), hline(146, 12, 132), hline(165, 16, 146), hline(184, 20, 160)]),
    ('Пики в плечах ниже', 2.8, [hline(68, 6, 124), hline(94, 10, 136), hline(148, 6, 132), hline(166, 8, 144), hline(184, 10, 156)]),
    ('Пики сдвинуты к центру', 2.8, [hline(68, 6, 124), hline(94, 10, 136), hline(148, 9, 124), hline(167, 12, 132), hline(185, 15, 140)]),
    ('Линии разведены шире', 2.8, [hline(68, 6, 124), hline(94, 10, 136), hline(142, 8, 128), hline(164, 11, 140), hline(188, 13, 152)]),
    ('Волны по форме плеча', 2.8, [hline(68, 6, 124), hline(94, 10, 136), prop(.28, 7, 128), prop(.55, 10, 138), prop(.80, 13, 150)]),
    ('Волны по форме плеча, лесенка', 2.8, [hline(68, 6, 124), hline(94, 10, 136), prop(.25, 5, 126), prop(.52, 9, 136), prop(.78, 14, 146)]),
    ('Контуры плеча с пиком', 2.8, [hline(68, 6, 124), hline(94, 10, 136), contour(.82, 5, 130), contour(.58, 7, 136), contour(.34, 9, 124)]),
    ('Узкие пики, не доходят до края', 2.8, [hline(68, 6, 124), hline(94, 10, 136), hline(148, 10, 128, 8), hline(166, 13, 140, 8), hline(184, 16, 152, 8)]),
    ('Средняя волна вниз', 2.8, [hline(68, 6, 124), hline(94, 10, 136), hline(144, 9, 130), hline(162, -7, 140), hline(182, 14, 152)]),
 ],
 'wavecut-b': [   # 2026-12-07 11:44: variant B, shoulder waves with the same curve as the head waves
    ('B как было', 2.8, [hline(68, 6, 124), hline(94, 10, 136), hline(148, 9, 124), hline(167, 12, 132), hline(185, 15, 140)]),
    ('B1: пики 6 / 8 / 10, как в голове', 2.8, [hline(68, 6, 124), hline(94, 10, 136), hline(148, 6, 124), hline(167, 8, 130), hline(185, 10, 136)]),
    ('B2: чередуются 6 / 10 / 8', 2.8, [hline(68, 6, 124), hline(94, 10, 136), hline(147, 6, 124), hline(166, 10, 136), hline(185, 8, 128)]),
    ('B3: 6 / 10 / 10, ровный шаг', 2.8, [hline(68, 6, 124), hline(94, 10, 136), hline(146, 6, 124), hline(166, 10, 136), hline(186, 10, 130)]),
    ('C с той же кривой', 2.8, [hline(68, 6, 124), hline(94, 10, 136), hline(143, 6, 124), hline(165, 8, 132), hline(188, 10, 140)]),
    ('B1, пики правее', 2.8, [hline(68, 6, 124), hline(94, 10, 136), hline(148, 6, 128), hline(167, 8, 136), hline(185, 10, 144)]),
 ],
 'wavecut-22': [   # 2026-12-07 11:45: B1 with 2 lines in the shoulders too
    ('Как в голове: 6 / 10', 2.8, [hline(68, 6, 124), hline(94, 10, 136), hline(154, 6, 124), hline(177, 10, 136)]),
    ('Ниже пики: 6 / 8', 2.8, [hline(68, 6, 124), hline(94, 10, 136), hline(154, 6, 124), hline(177, 8, 132)]),
    ('Продолжают голову: 8 / 10', 2.8, [hline(68, 6, 124), hline(94, 10, 136), hline(154, 8, 128), hline(177, 10, 140)]),
    ('Шире расставлены', 2.8, [hline(68, 6, 124), hline(94, 10, 136), hline(150, 6, 124), hline(180, 10, 136)]),
 ],
}
prefix = sys.argv[2] if len(sys.argv) > 2 else 'wavecut'
V = SETS[prefix]

logo = open(f'{out}/profile-split-b-black.svg').read()
halfp = re.search(r'<path d="[^"]*" stroke-width="[^"]*" stroke-linejoin="round"/>', logo).group(0)
blobs = [('#a396ff', 18, 12, 52), ('#77c8ff', 88, 30, 48), ('#ffa8d3', 30, 82, 52), ('#9be6bc', 88, 90, 44), ('#ffdc78', 60, 50, 32), ('#ffb27e', 6, 55, 36)]
grads = ''.join(f'<radialGradient id="b{i}" cx="{x}%" cy="{y}%" r="{r}%"><stop offset="0" stop-color="{c}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient>' for i, (c, x, y, r) in enumerate(blobs))
layers = ''.join(f'<rect width="1024" height="1024" fill="url(#b{i})"/>' for i in range(len(blobs)))
M = 'transform="translate(220 0) scale(-1 1)"'
names = []
for n, (name, sw, lines) in enumerate(V, 1):
    cuts = ''.join(f'<path d="{d}"/>' for d in lines)
    mask = f'<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="220" height="220"><g {M} fill="#fff" stroke="#fff">{halfp}</g><g fill="none" stroke="#000" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round">{cuts}</g></mask>'
    glyph = f'<g fill="#141414" stroke="#141414">{halfp}</g><rect x="100" y="20" width="100" height="190" fill="#141414" mask="url(#m)"/>'
    open(f'{out}/{prefix}-{n}.svg', 'w').write(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <defs>{grads}<clipPath id="t"><rect width="1024" height="1024" rx="230"/></clipPath></defs>
  <g clip-path="url(#t)"><rect width="1024" height="1024" fill="#e9e8fb"/>{layers}</g>
  <g transform="translate(72 48) scale(4)"><defs>{mask}</defs>{glyph}</g>
</svg>
''')
    open(f'{out}/{prefix}-{n}-glyph.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220"><defs>{mask}</defs>{glyph}</svg>\n')
    names.append(name)
json.dump(names, open(f'{out}/{prefix}.json', 'w'), ensure_ascii=False)
print(names)
