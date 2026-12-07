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
    <rect width="1024" height="1024" fill="url(#hl)" mask="url(#edge)" opacity=".95"/>
    <g transform="{T}" fill="#141414" stroke="#141414">{halfp}</g>
  </g>
</svg>
'''
open(f'{out}/app-icon-glass.svg', 'w').write(glass_icon())
open(f'{out}/app-icon-glass-square.svg', 'w').write(glass_icon(False))  # iOS and Android round corners themselves
