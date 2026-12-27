"""Draws the Jessa tracing-paper roll: two stakeholder maps and the patient's journey. Run from the repository root."""
import math, random
from html import escape as e
random.seed(4)
def wob(cx, cy, r, k=1.6, n=90):
    a0 = random.random() * 6; p = []
    for i in range(n + 1):
        a = i / n * 2 * math.pi; q = r + k * math.sin(3 * a + a0) + k * .6 * math.sin(7 * a + a0 * 2)
        p.append((cx + q * math.cos(a), cy + q * math.sin(a)))
    return "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in p)
def text(x, y, lines, cls="", gap=13, anchor="middle"):
    return f'<text class="{cls}" text-anchor="{anchor}">' + "".join(f'<tspan x="{x:.0f}" y="{y + i * gap:.0f}">{e(l)}</tspan>' for i, l in enumerate(lines)) + "</text>"
def person(x, y, name, red):
    ls = name.split("/"); c = "red" if red else "ink"
    return f'<path class="dot {c}" d="{wob(x, y, 5.2, .35, 26)}Z"/>' + text(x, y + 18, ls, "who " + c, 11.5)
def around(names, r, start, cx=200, cy=212):
    n = len(names); return [(cx + r * math.cos(math.radians(start + 360 / n * i)), cy + r * .98 * math.sin(math.radians(start + 360 / n * i)) - 6, m) for i, m in enumerate(names)]
RED = {"patients", "family/and carers"}
def rings(mid, inner, outer, label, turn=0, spots=((178, 184), (224, 220))):
    s = "".join(f'<path class="ring" d="{wob(200, 212, r)}Z"/>' for r in (62, 128, 192))
    for x, y, m in [(*spots[0], mid[0]), (*spots[1], mid[1])] + around(inner, 100, -90 + 180 / len(inner) + turn) + around(outer, 163, -90 + turn * 1.5): s += person(x, y, m, m in RED)
    return f'<svg viewBox="0 0 400 425" role="img" aria-label="{e(label)}">{s}</svg>'
A = rings(["cardiologists/and doctors", "head nurse"], ["ward nurses", "admin nurse", "pharmacists", "heart failure/nurse", "physios", "patients", "emergency/department"], ["family/and carers", "GP", "ReGo", "cleaners", "hospital/management", "insurers"], "Stakeholder map of the ward as it works now: doctors and the head nurse in the centre, patients in the middle ring, families on the outside")
B = rings(["patients", "family/and carers"], ["cardiologists/and doctors", "head nurse", "ward nurses", "pharmacists", "heart failure/nurse", "physios", "GP"], ["admin nurse", "emergency/department", "ReGo", "cleaners", "hospital/management", "insurers"], "The same map with patients and their families in the centre, and everyone else around them", 27, ((224, 180), (180, 214)))
steps = [("On the ward", ["Monitors, bed rest,", "a bit of exercise", "in the morning."], ["And the afternoon?"]),
 ("Going home", ["Papers, medication,", "a mention of ReGo."], ["Was that", "meant for me?"]),
 ("The quiet weeks", ["Around two of them.", "Very little reaches", "you here."], ["How do I look after", "myself now?"]),
 ("Getting there", ["Plan it, confirm it,", "find a lift."], ["What if I", "can't drive?"]),
 ("First day at ReGo", ["Tests, the team,", "a plan."], ["What will it cost?"]),
 ("The sessions", ["Check, exercise,", "check again."], ["Am I getting better?"]),
 ("On your own again", ["Your own routine,", "at home."], ["Now what?"])]
X = [130, 370, 690, 1010, 1250, 1490, 1730]; Y = 212
def line(x0, x1):
    p = []; x = x0
    while x < x1: p.append((x, Y + 9 * math.sin(x / 95) + 1.3 * math.sin(x / 11))); x += 6
    return "M" + "L".join(f"{a:.1f} {b:.1f}" for a, b in p)
yy = lambda x: Y + 9 * math.sin(x / 95) + 1.3 * math.sin(x / 11)
s = f'<path class="way" d="{line(0, 520)}"/><path class="way" d="{line(862, 1880)}"/><path class="gap" d="{line(526, 858)}"/>'
for (t, what, ask), x in zip(steps, X):
    if t != "The quiet weeks": s += f'<path class="dot ink" d="{wob(x, yy(x), 5, .35, 26)}Z"/>'
    s += text(x, 92, [t], "step") + text(x, 116, what, "what", 15)
    s += text(x, 262, ask, "ask", 17)
bx = 690; by = yy(bx)
s += f'<g transform="rotate(-7 {bx} {by:.0f})"><rect class="baton" x="{bx - 62}" y="{by - 11:.0f}" width="124" height="22" rx="4"/><path class="cut" d="M{bx + 40} {by - 11:.0f}v22"/></g>'
s += f'<path class="arrow" d="M{bx - 4} 356C{bx - 30} 338 {bx - 34} 322 {bx - 26} 306m-7 8l7-9 6 9"/>' + text(bx, 372, ["So this is where", "we put the baton."], "note", 17)
J = f'<svg viewBox="0 0 1880 425" role="img" aria-label="The patient\'s journey as one line: on the ward, going home, the quiet weeks, getting there, first day at ReGo, the sessions, on your own again. The line breaks at the quiet weeks, and a red baton sits in the gap.">{s}</svg>'
open("_includes/scrolls/jessa.html", "w").write(f'''<!-- Drawn by tools/jessa_scroll.py. Change the words there and run it again. -->
<div class="lay"><div class="leaf under-leaf"><p>Who decides, the way we found it.</p>{A}</div><div class="leaf over-leaf"><p>The same people, if the patient did.</p>{B}</div></div>
<div class="leaf long">{J}</div>
''')
