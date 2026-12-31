"""Draws the proposed aluminium baton, taken apart, into _includes/drawings/baton-parts.html. 1.5 px is 1 mm.
Sizes come from his costing notes (tube 40 x 2 mm, 240 mm long). The two plugs are not to size yet: they have to be measured on a real tube. Run: python3 tools/baton.py"""
S = 1.5; cx = 150; ro, ri = 20 * S, 18 * S
out = []; a = out.append
P = lambda d, c='': a(f'<path{f" class={chr(34)}{c}{chr(34)}" if c else ""} d="{d}"/>')
def label(y, x, words, tx=232):
    a(f'<path class="lead" d="M{x} {y}H{tx-8}"/>')
    for i, w in enumerate(words): a(f'<text x="{tx}" y="{y + 4.5 + i * 17}">{w}</text>')
# the cap, with its O-ring
y = 26; P(f'M{cx-ro} {y+9}V{y+4}Q{cx-ro} {y} {cx-ro+4} {y}H{cx+ro-4}Q{cx+ro} {y} {cx+ro} {y+4}V{y+9}H{cx+ri}V{y+34}H{cx-ri}V{y+9}Z')
P(f'M{cx-ri} {y+18}h{ri*2}M{cx-ri} {y+24}h{ri*2}'); a(f'<circle class="hot" cx="{cx-ri}" cy="{y+21}" r="3"/><circle class="hot" cx="{cx+ri}" cy="{y+21}" r="3"/>')
label(y + 6, cx + ro, ['A cap that pushes in']); label(y + 21 + 5, cx + ri + 3, ['O-ring, so that it stays'])
# the tube, cut open, with the band rolled inside
t = 92; b = t + 240 * S
for s in (-1, 1):
    x0, x1 = cx + s * ri, cx + s * ro; P(f'M{x0} {t}H{x1}V{b}H{x0}Z', 'cut')
P(f'M{cx-ri} {t}H{cx+ri}M{cx-ri} {b}H{cx+ri}')
bt, bb = t + 70, t + 292; P(f'M{cx-17} {bt}Q{cx} {bt-7} {cx+17} {bt}V{bb}Q{cx} {bb+7} {cx-17} {bb}Z', 'band'); P(f'M{cx-17} {bt}Q{cx} {bt+7} {cx+17} {bt}M{cx-9} {bt+1}Q{cx} {bt-3} {cx+8} {bt+1}M{cx+9} {bt+3}V{bb+3}', 'band')
for i in range(3):  # small people, doing the exercises
    q = bt + 34 + i * 68; k = [(-9, -9, 9, -9), (-9, 4, 9, -12), (-7, 10, 9, 0)][i]
    a(f'<g class="who"><circle cx="{cx-4}" cy="{q-14}" r="4"/><path d="M{cx-4} {q-9}V{q+10}M{cx-4} {q+10}L{cx-10} {q+26}M{cx-4} {q+10}L{cx+[2,6,2][i]} {q+[26,20,26][i]}M{cx-4+k[0]} {q+k[1]}L{cx-4} {q-5}L{cx-4+k[2]} {q+k[3]}"/></g>')
label(t + 34, cx + ro, ['Aluminium tube,', '40 mm wide, 2 mm thick']); label(bt + 100, cx + 17, ['The band, rolled up,', 'with the exercises on it'])
P(f'M{cx-ro-34} {t}h12M{cx-ro-34} {b}h12M{cx-ro-28} {t}V{b}', 'size'); a(f'<text class="size" x="{cx-ro-42}" y="{(t+b)/2+4.5}" text-anchor="end">240</text>')
# the tag and the base
n = b + 34; P(f'M{cx-19} {n}h38v4h-38Z', 'hot'); label(n + 2, cx + 19, ['NFC tag, to open the website'])
e = n + 26; P(f'M{cx-ri} {e}H{cx-21}V{e+7}H{cx+21}V{e}H{cx+ri}V{e+24}H{cx+ro}V{e+30}Q{cx+ro} {e+34} {cx+ro-4} {e+34}H{cx-ro+4}Q{cx-ro} {e+34} {cx-ro} {e+30}V{e+24}H{cx-ri}Z')
label(e + 20, cx + ri, ['The base, with a place for the tag'])
P(f'M{cx} 10V{y-4}M{cx} {y+38}V{t-4}M{cx} {b+6}V{n-5}M{cx} {n+8}V{e+3}M{cx} {e+38}v12', 'axis')
open('_includes/drawings/baton-parts.html', 'w').write(f'<svg class="parts" viewBox="40 6 452 {e+50}" role="img" aria-label="{{{{ include.alt | escape }}}}">' + ''.join(out) + '</svg>\n')
