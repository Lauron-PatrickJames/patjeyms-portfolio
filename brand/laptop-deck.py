"""Draws src/assets/laptop-deck.svg: the keyboard half of the laptop, seen from the front. Run: python brand/laptop-deck.py"""
W, H, TOP, LIP = 1000, 112, 465, 11
S1 = 500 / TOP
A = 1 - 1 / S1

def at(u, v):
    """u: -1..1 across, v: 0 (hinge) .. 1 (front edge) -> x, y on the page"""
    s = 1 / (1 - A * v)
    return 500 + u * TOP * s, (s - 1) / (S1 - 1) * H

def quad(u0, v0, u1, v1, r=0.0):
    """four-sided shape with slightly rounded corners"""
    c = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]
    d = ''
    for i, p in enumerate(c):
        a, b = c[i - 1], c[(i + 1) % 4]
        def toward(q):
            n = ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2) ** .5
            k = min(r / n, .4)
            return p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k
        s, e = toward(a), toward(b)
        d += f'{"L" if d else "M"}{s[0]:.1f} {s[1]:.1f}Q{p[0]:.1f} {p[1]:.1f} {e[0]:.1f} {e[1]:.1f}'
    return d + 'Z'

ROWS = [
    ([1] * 14, [''] * 14, .55),
    ([1] * 13 + [1.6], list('`1234567890-=') + [''], 1),
    ([1.6] + [1] * 13, [''] + list('QWERTYUIOP[]\\'), 1),
    ([1.85] + [1] * 11 + [1.75], [''] + list("ASDFGHJKL;'") + [''], 1),
    ([2.35] + [1] * 10 + [2.25], [''] + list('ZXCVBNM,./') + [''], 1),
    ([1, 1, 1, 1.3, 5.6, 1.3, 1, 1.2, 1.2], [''] * 9, 1),
]
U, V0, V1, GU, GV = .8, .1, .63, .011, .016
out, letters = [], []
unit = (V1 - V0) / sum(r[2] for r in ROWS)
v = V0
for widths, names, h in ROWS:
    u, k = -U, 2 * U / sum(widths)
    for w, name in zip(widths, names):
        mine = name and name in 'PAT'
        a, b, c, d = u + GU / 2, v + GV / 2, u + w * k - GU / 2, v + h * unit - GV / 2
        out.append(f'<path d="{quad(a, b, c, d, 2.2)}" fill="{"#ffe27a" if mine else "#2e2c29"}"/>')
        if name:
            x, y = at((a + c) / 2, d - .012)
            letters.append(f'<text x="{x:.1f}" y="{y - 1.6:.1f}" fill="{"#24211c" if mine else "#a9a49b"}"{" font-weight=\"700\"" if mine else ""}>{name.replace("&", "&amp;")}</text>')
        u += w * k
    v += h * unit

x0, y0 = at(-1, 1); x1, _ = at(1, 1)
body = quad(-1, 0, 1, 1)
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H + LIP}">
<defs>
<linearGradient id="m" x2="0" y2="1"><stop stop-color="#a8a398"/><stop offset=".16" stop-color="#cbc6bb"/><stop offset="1" stop-color="#e2ded4"/></linearGradient>
<linearGradient id="l" x2="0" y2="1"><stop stop-color="#f3f0e8"/><stop offset=".18" stop-color="#bdb8ac"/><stop offset="1" stop-color="#8b867b"/></linearGradient>
<linearGradient id="t" x2="1" y2="1"><stop stop-color="#d3cec3"/><stop offset="1" stop-color="#dfdbd1"/></linearGradient>
</defs>
<path d="{body}" fill="url(#m)"/>
<path d="M0 {H}H1000V{H + 2}Q1000 {H + LIP} 984 {H + LIP}H16Q0 {H + LIP} 0 {H + 2}Z" fill="url(#l)"/>
<path d="M432 {H}H568Q566 {H + 5} 556 {H + 5}H444Q434 {H + 5} 432 {H}Z" fill="#8f8a7f"/>
<path d="{quad(-.72, .0, .72, .035)}" fill="#35322e"/>
<path d="{quad(-U - .012, V0 - .014, U + .012, V1 + .014, 5)}" fill="#8f8a7f"/>
{"".join(out)}
<g font-family="system-ui, sans-serif" font-size="7" text-anchor="middle">{"".join(letters)}</g>
<path d="{quad(-.27, .69, .27, .955, 5)}" fill="url(#t)" stroke="#a39e92" stroke-width=".9"/>
</svg>
'''
open('src/assets/laptop-deck.svg', 'w', encoding='utf8', newline='\n').write(svg)
