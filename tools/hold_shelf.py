"""Draws the Hold Shelf that stacks up in the enquiry on the Casegoods page, into _includes/hold-shelf.html.
Sizes come from Casegoods' own spec sheet and assembly manual (1,174 mm wide, 7 columns, in two offset rows). It's a simple view, not a making drawing.
Every .drop piece has data-at (0 to 1), the moment when it lands. Run: python3 tools/hold_shelf.py"""
W, DEEP, SHEET, FOOT, BAYS = 1174, 384, 6, 82, [450, 350, 275, 250]
FAR, EYE, S = 6000, 2200, .25                     # distance to the eye, its height, and px per mm at the front edge
def at(x, y, z):
    k = FAR * S / (FAR + y); return W * S / 2 + (x - W / 2) * k, (EYE - z) * k
TOP = at(0, DEEP, FOOT + sum(BAYS) + SHEET * 5)[1] - 10
n = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')
def pt(x, y, z): a, b = at(x, y, z); return a, b - TOP
ROWS = [(352, [217, 587, 957]), (32, [32, 402, 772, 1142])]  # the back row first, so that the front one covers it
def post(x, y, lo, hi, foot=False):
    k = FAR * S / (FAR + y); X, b = pt(x, y, lo); _, t = pt(x, y, hi); r, s, h = 25.5 * k, 7.5 * k, 20 * k; e = r * (EYE - lo) / (FAR + y)
    if foot:
        q, c = 12.5 * k, 12 * k
        return f'M{n(X-q)} {n(b)}V{n(b-c)}H{n(X-s)}V{n(t+h)}Q{n(X-s)} {n(t+.4)} {n(X-r)} {n(t)}H{n(X+r)}Q{n(X+s)} {n(t+.4)} {n(X+s)} {n(t+h)}V{n(b-c)}H{n(X+q)}V{n(b)}Z'
    return (f'M{n(X-r)} {n(b)}Q{n(X-s)} {n(b-.4)} {n(X-s)} {n(b-h)}V{n(t+h)}Q{n(X-s)} {n(t+.4)} {n(X-r)} {n(t)}H{n(X+r)}Q{n(X+s)} {n(t+.4)} {n(X+s)} {n(t+h)}V{n(b-h)}'
            f'Q{n(X+s)} {n(b-.4)} {n(X+r)} {n(b)}A{n(r)} {n(e)} 0 0 1 {n(X-r)} {n(b)}Z')
layers, z, ticks = [], 0, []
def posts(lo, hi, foot=False): layers.append([('post', post(x, y, lo, hi, foot)) for y, xs in ROWS for x in xs])
def sheet(lo):
    c = [pt(0, 0, lo + SHEET), pt(0, DEEP, lo + SHEET), pt(W, DEEP, lo + SHEET), pt(W, 0, lo + SHEET)]; d = pt(0, 0, lo)[1]
    p = 'M' + 'L'.join(f'{n(a)} {n(b)}' for a, b in c) + 'Z' + f'M{n(c[0][0])} {n(c[0][1])}V{n(d)}H{n(c[3][0])}V{n(c[3][1])}Z'
    layers.append([('sheet', p)])
posts(0, FOOT, True); z = FOOT; sheet(z); z += SHEET
for b in BAYS: ticks.append((z, z + b, b)); posts(z, z + b); z += b; sheet(z); z += SHEET
out, step = [], 1 / len(layers)
for i, l in enumerate(layers):
    for j, (c, d) in enumerate(l): out.append(f'<path class="drop {c}" data-at="{(i + j / len(l) * .8) * step:.3f}" d="{d}"/>')
x = W * S + 16
for lo, hi, b in ticks:
    a, c = pt(0, 0, lo)[1], pt(0, 0, hi)[1]
    out.append(f'<path class="size" d="M{n(x-4)} {n(a)}h8M{n(x-4)} {n(c)}h8M{n(x)} {n(a)}V{n(c)}"/><text x="{n(x+11)}" y="{n((a+c)/2+4.5)}">{b}</text>')
a, c = pt(0, 0, 0)[1], pt(0, 0, z)[1]
out.append(f'<path class="size" d="M-20 {n(a)}h8M-20 {n(c)}h8M-16 {n(a)}V{n(c)}"/><text x="-26" y="{n((a+c)/2+4.5)}" text-anchor="end">{z:,}</text>')
open('_includes/hold-shelf.html', 'w').write(f'<svg viewBox="-66 0 {n(x+44+66)} {n(a+6)}" preserveAspectRatio="xMinYMid" role="img" aria-label="{{{{ include.alt | escape }}}}">' + ''.join(out) + '</svg>\n')
print(z, 'mm tall', len(out))
