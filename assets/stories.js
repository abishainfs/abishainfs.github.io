// Scroll drawings: one simple idea per project, drawn with lines as you scroll. The words are in _data/stories.yml.
// Each story is a function that sets up its lines for a given size and returns draw(p), where p goes from 0 to 1.
(() => {
  const NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion:reduce)');
  const clamp = v => Math.max(0, Math.min(1, v)), mix = (a, b, t) => a + (b - a) * t;
  const ease = (v, a, b) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const f = n => n.toFixed(1), rad = d => d * Math.PI / 180;
  const line = pts => pts.map((q, i) => (i ? 'L' : 'M') + f(q[0]) + ' ' + f(q[1])).join('');
  // A smooth line through a few points.
  const curve = (p, shut) => {
    const n = p.length, at = i => shut ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
    let d = `M${f(p[0][0])} ${f(p[0][1])}`;
    for (let i = 0; i < (shut ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2);
      d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
    }
    return d + (shut ? 'Z' : '');
  };
  const pen = svg => (name, cls, attrs = {}, words) => {
    const e = document.createElementNS(NS, name);
    if (cls) e.setAttribute('class', cls);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (words != null) e.textContent = words;
    svg.append(e); return e;
  };
  const show = (e, o) => { e.style.opacity = o; e.style.visibility = o > .003 ? '' : 'hidden'; };
  const camera = (yaw, pitch, size, cx, cy) => {
    const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch);
    return ([x, y, z]) => { const r = -x * b + z * a; return [cx + (x * a + z * b) * size, cy - (y * c - r * d) * size]; };
  };

  const stories = {
    // A ray, a paper shelter, ribs and a seat, all drawn with the same net of lines.
    wing(add, W, H, small) {
      const U = 34, V = 9, size = Math.min(W * .44, H * .66);
      const ray = (t, s, w) => {
        const x = (t - .5) * 2, a = Math.abs(x), c = .95 * Math.pow(1 - Math.pow(a, 1.15), 1.05) + .012;
        return [x, .42 * Math.sin(w - a * 1.9) * Math.pow(a, 1.35) + .05 * Math.sin(w * .8 - s * 3) + .09 * Math.max(0, 1 - a * 5) * Math.sin(s * Math.PI), .34 * Math.pow(a, 1.6) + (s - .5) * c];
      };
      const shelter = (t, s, i) => { const a = Math.PI * (.04 + .92 * t), r = (i % 2 ? .78 : .69) * (1 - .22 * Math.abs(s - .5)); return [-Math.cos(a) * r, Math.sin(a) * r - .32, (s - .5) * 1.05]; };
      const marks = [[.15, 144.7, 'carefree'], [.4, 123, 'relaxed'], [.63, 116, 'casual'], [.82, 108, 'alert']];
      const lean = t => { let k = 0; while (k < 2 && t > marks[k + 1][0]) k++; const a = marks[k], b = marks[k + 1]; return mix(a[1], b[1], clamp((t - a[0]) / (b[0] - a[0]))); };
      const place = t => { // where each rib stands, and which way it faces
        if (t < .5) { const a = rad(mix(62, 268, t / .5)); return [-.56 + .4 * Math.cos(a), .02 + .4 * Math.sin(a), -Math.cos(a), -Math.sin(a)]; }
        const k = (t - .5) / .5; return [mix(-.574, 1.06, k), mix(-.38, -.1, k) - .1 * Math.sin(k * Math.PI), mix(.03, .12, k), 1];
      };
      const seat = (t, s) => {
        const [x, z, dx, dz] = place(t), w = mix(1, .3, ease(t, .42, 1)) * mix(.8, 1, ease(t, 0, .12)), k = rad(180 - lean(t));
        const back = .27 * w, front = .3 * w, h = .17;
        const u = s < .5 ? [front * (1 - s / .5), h - .035 * w * Math.sin(s / .5 * Math.PI)] : [-(s - .5) / .5 * back * Math.cos(k), h + (s - .5) / .5 * back * Math.sin(k)];
        return [x + dx * u[0], u[1] - .16, z + dz * u[0]];
      };
      const tail = add('path', 'thin'), ribs = Array.from({ length: U }, () => add('path')), rods = Array.from({ length: V }, () => add('path', 'hot'));
      const signs = marks.map(m => ({ t: m[0], l: add('path', 'hot thick'), a: add('text', 'hot-ink', { 'text-anchor': 'middle' }, m[1] + '°'), b: add('text', 'quiet', { 'text-anchor': 'middle' }, m[2]) }));
      return p => {
        const see = camera(mix(rad(-24), rad(-8), ease(p, .42, .6)), mix(rad(34), rad(30), ease(p, .42, .6)), size, W * .5, H * mix(.5, .56, ease(p, .4, .6))), w = 1.2 + p * 34;
        const net = ribs.map((e, i) => {
          const t = i / (U - 1), one = ease(p, .2 + t * .05, .3 + t * .05), two = ease(p, .42 + t * .08, .54 + t * .08);
          return Array.from({ length: V }, (_, j) => {
            const s = j / (V - 1), a = ray(t, s, w), b = shelter(t, s, i), c = seat(t, s);
            return see(a.map((v, k) => mix(mix(v, b[k], one), c[k], two)));
          });
        });
        ribs.forEach((e, i) => { e.setAttribute('d', curve(net[i])); show(e, mix(1, .32, ease(p, .68, .8))); });
        const rod = mix(mix(.55, .9, ease(p, .22, .34)) * (1 - ease(p, .42, .5)), 1, ease(p, .66, .8));
        rods.forEach((e, j) => { e.setAttribute('d', (p > .22 && p < .5 ? line : curve)(net.map(r => r[j]))); show(e, rod); });
        tail.setAttribute('d', curve([0, .33, .66, 1].map(k => see([Math.sin(k * 5 + w * .5) * .03 * k, 0, .4 + k * .95])))); show(tail, 1 - ease(p, .19, .25));
        signs.forEach((g, i) => {
          const on = ease(p, .82 + i * .025, .88 + i * .025), q = [0, .5, 1].map(s => see(seat(g.t, s))), side = [-1, -1, 1, 1][i];
          g.l.setAttribute('d', line(q));
          const x = i ? q[2][0] : q[1][0] - (small ? 4 : 10), y = i ? q[2][1] - (small ? 26 : 34) : q[1][1] + (small ? 24 : 34);
          g.a.setAttribute('x', x); g.a.setAttribute('y', y); g.b.setAttribute('x', x); g.b.setAttribute('y', y + (small ? 13 : 17));
          [g.l, g.a, g.b].forEach(e => show(e, on));
        });
      };
    },

    // The capsule, sliced out of the real chair and swept along every part of it. Painted on a canvas, from back to front, so that it can have a surface.
    drift(add, W, H, small, data, svg) {
      const stage = svg.parentNode, box = svg.getBoundingClientRect(), home = stage.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
      const cv = stage.querySelector('canvas') || stage.insertBefore(document.createElement('canvas'), svg), c = cv.getContext('2d');
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = `position:absolute;pointer-events:none;left:${box.left - home.left}px;top:${box.top - home.top}px;width:${W}px;height:${H}px`;
      c.lineJoin = c.lineCap = 'round';
      const fit = Math.min(W / (small ? 700 : 760), H / 1010), HOT = [240, 74, 0], word = add('text', 'hot-ink', { 'text-anchor': 'middle' }, '60 × 20 mm');
      // Which way is out, and how much light each little face gets.
      const cross = (a, b, d) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; return [n[0] / l, n[1] / l, n[2] / l]; };
      const mid = q => q.reduce((s, v) => [s[0] + v[0] / q.length, s[1] + v[1] / q.length, s[2] + v[2] / q.length], [0, 0, 0]);
      const light = part => {
        const L = part.loops, K = L[0].length; let out = 0;
        part.n = L.slice(0, -1).map((q, i) => { const m = mid(q); return q.map((a, k) => { const n = cross(a, q[(k + 1) % K], L[i + 1][k]); out += n[0] * (a[0] - m[0]) + n[1] * (a[1] - m[1]) + n[2] * (a[2] - m[2]); return n; }); });
        if (out < 0) part.n.forEach(r => r.forEach(n => { n[0] *= -1; n[1] *= -1; n[2] *= -1; }));
        return part;
      };
      const tips = [data.back[0], data.back.at(-1)], near = [data.back[1], data.back.at(-2)], back = light({ loops: data.back.map(q => q.map(v => [...v])), every: 2, rings: [6, 26, 47, 68, 88], tail: 16 });
      const legs = data.legs.map(l => light({ loops: l, every: 1, rings: [6], tail: 7 }));
      const frame = data.frame.map((l, i) => light({ loops: l, every: 1, rings: [[8], [6], [6], [4]][i], tail: 6 }));
      const real = data.seat, wide = 226, half = real.map(q => Math.max(...q.map(v => Math.abs(v[0])))), seat = light({ loops: real.map(q => q.map(v => [...v])), every: 1, rings: [4], tail: 6 });
      let was = '';
      const shape = (cut, bend) => {
        const now = cut.toFixed(3) + bend.toFixed(3); if (now === was) return; was = now;
        real.forEach((q, i) => q.forEach((v, k) => { const o = seat.loops[i][k]; o[0] = v[0] + clampTo(v[0] / 30) * (wide - half[i]) * (1 - cut); o[1] = v[1]; o[2] = mix(530 + data.flat[i][k], v[2], bend); }));
        light(seat);
      };
      const clampTo = v => Math.max(-1, Math.min(1, v)), sun = [.62, -.3, .72];
      const tone = Array.from({ length: 33 }, (_, i) => { const t = i / 32; return [mix(158, 253, t), mix(151, 250, t), mix(143, 246, t)]; });
      const css = (a, b, t) => `rgb(${Math.round(mix(a[0], b[0], t))},${Math.round(mix(a[1], b[1], t))},${Math.round(mix(a[2], b[2], t))})`;
      return p => {
        const out = ease(p, .06, .18), u = ease(p, .09, .26) * .42 + ease(p, .21, .46) * .58, whole = ease(p, .46, .6);
        const turn = rad(-34 * ease(p, .06, .18) - 128 * ease(p, .18, .44) - 44 * ease(p, .46, .68) - 125 * ease(p, .84, .99)), tilt = rad(mix(0, mix(26, 17, whole), out));
        const zoom = mix(Math.min(W, 620) / 130, mix(fit * (small ? 1.02 : 1.18), fit, whole), out), eye = [mix(270, mix(150, 0, ease(p, .18, .36)), out), mix(-277, 10, out), mix(650, mix(690, 385, whole), out)];
        const A = Math.cos(turn), B = Math.sin(turn), C = Math.cos(tilt), D = Math.sin(tilt);
        const see = v => { const x = v[0] - eye[0], y = v[2] - eye[2], z = -(v[1] - eye[1]), r = z * A - x * B; return [W / 2 + (x * A + z * B) * zoom, H / 2 - (y * C - r * D) * zoom, y * D + r * C]; };
        const front = n => n[2] * D + (-n[1] * A - n[0] * B) * C, faces = [];
        const sweep = (part, go, calm = 0) => {
          if (go <= 0) return;
          const L = part.loops, at = go * (L.length - 1), end = Math.min(L.length - 1, Math.ceil(at)), K = L[0].length, t = at - (end - 1), hot = (1 - ease(go, .93, 1)) * (1 - calm);
          const P = []; for (let i = 0; i <= end; i++) P.push((i < end ? L[i] : L[end].map((v, k) => v.map((e, j) => mix(L[end - 1][k][j], e, t)))).map(see));
          for (let i = 0; i < end; i++) for (let k = 0; k < K; k++) {
            const n = part.n[i][k]; if (front(n) < (part === seat ? -.5 : -.3)) continue;
            const j = (k + 1) % K, a = P[i][k], b = P[i][j], d = P[i + 1][j], e = P[i + 1][k];
            const lit = Math.max(0, n[0] * sun[0] + n[1] * sun[1] + n[2] * sun[2]), warm = clamp(1 - (at - i) / part.tail) * hot;
            faces.push([(a[2] + b[2] + d[2] + e[2]) / 4, a, b, d, e, Math.round((.22 + .78 * Math.pow(lit, .8)) * 32), warm, i % part.every === 0 ? 1 : 0, part.rings.includes(i) ? 1 : 0]);
          }
          [[0, 0], [end, 1]].forEach(([i, lead]) => {
            const q = L[i], w = L[i ? i - 1 : 1], m = mid(q), o = mid(w), v = [m[0] - o[0], m[1] - o[1], m[2] - o[2]], l = Math.hypot(...v) || 1;
            if (front(v.map(e => e / l)) < 0) { if (lead && hot) faces.push([Math.max(...P[i].map(e => e[2])) + 1, P[i], hot, 0]); return; }
            faces.push([P[i].reduce((s, e) => s + e[2], 0) / K + (part === seat ? -8 : 3), P[i], lead ? hot : part === back ? 1 - ease(p, .06, .14) : 0, 1]);
          });
        };
        // The arm is a full capsule until just before its very end, so that's where the cut is.
        const tip = ease(p, .3, .44); [back.loops[0], back.loops.at(-1)].forEach((q, e) => q.forEach((v, k) => v.forEach((_, j) => v[j] = mix(near[e][k][j] + (j === 1 ? -.5 : 0), tips[e][k][j], tip))));
        const cut = ease(p, .75, .8), bend = ease(p, .8, .88);
        sweep(back, Math.max(u, .0001));
        legs.forEach((l, j) => sweep(l, ease(p, .47 + j * .022, .58 + j * .022)));
        frame.forEach((l, j) => sweep(l, ease(p, .57 + j * .014, .65 + j * .014)));
        const slab = ease(p, .665, .745); if (slab > 0) { shape(cut, bend); sweep(seat, slab); }
        faces.sort((a, b) => a[0] - b[0]);
        c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
        const thin = Math.max(.35, Math.min(.8, zoom * .9));
        for (const q of faces) {
          if (q.length === 4) { // the end of a capsule
            const z = q[1], h = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.beginPath(); c.moveTo(...h(z.at(-1), z[0])); z.forEach((v, i) => c.quadraticCurveTo(v[0], v[1], ...h(v, z[(i + 1) % z.length]))); c.closePath();
            if (q[3]) { c.fillStyle = css([222, 217, 210], [255, 214, 190], q[2]); c.fill(); }
            c.strokeStyle = css([190, 185, 180], HOT, q[2]); c.lineWidth = mix(.6, 2.2, q[2]); c.stroke(); continue;
          }
          const [, a, b, d, e, l, warm, rib, ring] = q;
          c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath();
          c.fillStyle = c.strokeStyle = css(tone[l], [255, 186, 150], warm * .55); c.lineWidth = .7; c.fill(); c.stroke();
          if (ring || rib) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.strokeStyle = ring ? 'rgb(240,74,0)' : css([176, 170, 162], HOT, warm); c.lineWidth = ring ? 2 : mix(thin, 1.1, warm); c.stroke(); }
        }
        const off = Math.min(1, cut * 4) * (1 - ease(p, .8, .84)); // what the board was before it got cut
        if (off > .01) { c.globalAlpha = off; c.setLineDash([4, 4]); c.lineWidth = 1; c.strokeStyle = '#8b8680'; c.beginPath(); [[-wide, -319, 538], [wide, -319, 538], [wide, 118, 538], [-wide, 118, 538]].map(see).forEach((v, i) => i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])); c.closePath(); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
        word.setAttribute('x', W / 2); word.setAttribute('y', H * .5 + zoom * 10 + 34); show(word, 1 - ease(p, .06, .1));
      };
    },

    // The same plate, filled from two different places.
    mould(add, W, H, small) {
      const gap = small ? 22 : W * .12, s = Math.min((W - gap) / 2 - (small ? 4 : 30), H * .56), top = small ? 34 : 40, uid = 'm' + Math.random().toString(36).slice(2, 7);
      const plates = [0, 1].map(n => {
        const x = W / 2 + (n ? gap / 2 : -gap / 2 - s), y = top, r = s * .2, g = n ? [x + s / 2, y + s / 2] : [x, y + s / 2];
        const box = b => { const q = b * s * .055, m = s / 2; return `M${f(x + r)} ${f(y)}Q${f(x + m)} ${f(y - q)} ${f(x + s - r)} ${f(y)}Q${f(x + s)} ${f(y)} ${f(x + s)} ${f(y + r)}Q${f(x + s + q * 1.5)} ${f(y + m)} ${f(x + s)} ${f(y + s - r)}Q${f(x + s)} ${f(y + s)} ${f(x + s - r)} ${f(y + s)}Q${f(x + m)} ${f(y + s + q)} ${f(x + r)} ${f(y + s)}Q${f(x)} ${f(y + s)} ${f(x)} ${f(y + s - r)}Q${f(x + q * .4)} ${f(y + m)} ${f(x)} ${f(y + r)}Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)}Z`; };
        const clip = add('clipPath', '', { id: uid + n }), hole = document.createElementNS(NS, 'path'); clip.append(hole);
        const flow = add('circle', 'fill', { cx: g[0], cy: g[1], 'clip-path': `url(#${uid}${n})` });
        const far = n ? s * .7 : s * 1.12, rings = Array.from({ length: n ? 6 : 9 }, (_, i, a) => add('circle', 'hot', { cx: g[0], cy: g[1], r: far * (i + 1) / ((n ? 6 : 9) + .4), 'clip-path': `url(#${uid}${n})` }));
        const was = add('path', 'thin', { d: box(0) }), edge = add('path', 'thick');
        for (let i = 1; i < 8; i++) for (let j = 1; j < 8; j++) add('circle', 'dots', { cx: x + s * i / 8, cy: y + s * j / 8, r: small ? .9 : 1.3 });
        [[.5, .1], [.5, .9], [.1, .5], [.9, .5], [.2, .2], [.8, .2], [.2, .8], [.8, .8]].forEach(([a, b]) => add('circle', 'boss', { cx: x + s * a, cy: y + s * b, r: s * .032 }));
        const name = add('text', 'quiet', { x, y: y - 14 }, n ? (small ? 'from the centre' : 'filled from the centre') : (small ? 'from the side' : 'filled from the side'));
        const gate = add('path', 'hot thick', { d: n ? `M${g[0] - 5} ${g[1]}h10M${g[0]} ${g[1] - 5}v10` : `M${g[0] - (small ? 6 : 26)} ${g[1]}H${g[0]}` });
        // The mould, cut open.
        const yy = y + s + (small ? 44 : 50), h = Math.min(s * .24, (H - yy - 6) / 2), m = yy + h, cut = [];
        cut.push(add('path', '', { d: `M${x} ${yy}h${s}v${h}h${-s}Z` }), add('path', '', { d: `M${x} ${m}h${s}v${h}h${-s}Z` }));
        cut.push(add('path', 'thick', { d: `M${x + s * .14} ${m - s * .05}V${m}Q${x + s / 2} ${m + s * .035} ${x + s * .86} ${m}V${m - s * .05}` }));
        const label = add('text', 'quiet', { x, y: yy - 10 }, small ? 'the mould, cut open' : 'the mould, cut open'), bore = add('path', 'hot bore'), end = n ? [x + s / 2, m + s * .012] : [x + s * .14, m];
        cut.push(label);
        return { x, y, far, g, box, hole, flow, rings, was, edge, gate, name, cut, bore, n, from: n ? [x + s / 2, yy] : [x, m], end };
      });
      return p => plates.forEach(q => {
        const on = q.n ? ease(p, .48, .53) : 1, fill = q.n ? ease(p, .54, .7) : ease(p, .08, .3), bow = q.n ? 0 : ease(p, .32, .42);
        q.hole.setAttribute('d', q.box(bow)); q.edge.setAttribute('d', q.box(bow)); show(q.was, bow);
        q.flow.setAttribute('r', fill * q.far); show(q.flow, .3 * (fill > 0));
        q.rings.forEach(r => show(r, ease(fill * q.far, +r.getAttribute('r') - 6, +r.getAttribute('r') + 6) * .7)); show(q.gate, q.n ? on : ease(p, .03, .08));
        const cut = ease(p, .74, .8); q.cut.forEach(e => show(e, cut));
        const b = ease(p, .82, q.n ? .94 : .86); q.bore.setAttribute('d', line([q.from, [mix(q.from[0], q.end[0], b), mix(q.from[1], q.end[1], b)]])); show(q.bore, b > 0 ? 1 : 0);
        q.edge.style.opacity = q.n ? mix(.35, 1, on) : 1;
      });
    },

    // Looking from the foot of the bed: a body, a mattress, and what holds the cushions.
    night(add, W, H, small) {
      const cx = W / 2, w = Math.min(W * .86, 620), y = H * .64, h = Math.min(H * .2, 96), k = w / 620;
      const sling = add('path', 'thick'), board = add('path', 'hot thick'), clash = add('path', 'hot thick');
      const bed = add('path', 'thick'), cuts = [add('path'), add('path')], sheet = add('path', 'hot thick'), knobs = Array.from({ length: 17 }, () => add('circle', 'hot full'));
      const cush = [add('path', 'pillow'), add('path', 'pillow')], fins = [add('path', 'hot thick'), add('path', 'hot thick')], body = add('path', 'body thick'), was = add('path', 'thin');
      const T = (x, yy, t, c = 'quiet', a = 'middle') => add('text', c, { x, y: yy, 'text-anchor': a }, t);
      const tm = T(cx, y + h * .62, 'mattress'), ts = T(cx, y - 200 * k - (small ? 16 : 6), 'hoist sling'), tb = T(cx - w * .3, y - 14, 'turning aid', 'hot-ink'), tf = T(cx + 114 * k, y + h + 24, 'fin', 'hot-ink'), tw = T(cx + 114 * k, y + h + 24, 'the old cut'), tk = T(cx, y + h + 26, 'sheet with raised connectors', 'hot-ink');
      const blob = (x, yy, a, b, r) => { const c = Math.cos(r), s = Math.sin(r); return curve(Array.from({ length: 12 }, (_, i) => { const t = i / 12 * Math.PI * 2, u = Math.cos(t) * a, v = Math.sin(t) * b * (Math.sin(t) > 0 ? .86 : 1); return [x + u * c - v * s, yy + u * s + v * c]; }), true); };
      const pillow = (x, dir, yy) => { const a = 58 * k, b = 78 * k; return `M${f(x)} ${f(yy)}h${f(dir * a)}Q${f(x + dir * (a + 10 * k))} ${f(yy - b * .55)} ${f(x + dir * a * .8)} ${f(yy - b)}Q${f(x + dir * a * .3)} ${f(yy - b * .92)} ${f(x + dir * 4 * k)} ${f(yy - b * .3)}Z`; };
      return p => {
        const first = 1 - ease(p, .2, .26), turn = ease(p, .05, .14) * first, slots = ease(p, .24, .3) * (1 - ease(p, .6, .66)), grow = mix(ease(p, .43, .54) * (1 - ease(p, .6, .66)), 1, ease(p, .8, .92)), sh = ease(p, .64, .72);
        const a = mix(74, 104, grow) * k, b = mix(44, 52, grow) * k, lift = b * .86;
        bed.setAttribute('d', `M${f(cx - w / 2)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`);
        body.setAttribute('d', blob(cx, y - lift - turn * 14 * k, a, b, turn * rad(15)));
        was.setAttribute('d', blob(cx, y - 44 * .86 * k, 74 * k, 44 * k, 0)); show(was, grow);
        board.setAttribute('d', line([[cx - 112 * k, y - 3 - turn * 34 * k], [cx + 112 * k, y - 3 + 0]])); show(board, first * ease(p, .03, .07));
        const top = y - 190 * k; sling.setAttribute('d', `M${f(cx - 26 * k)} ${f(top)}Q${f(cx - 150 * k)} ${f(y - 70 * k)} ${f(cx - 70 * k)} ${f(y - 8)}Q${f(cx)} ${f(y + 5)} ${f(cx + 70 * k)} ${f(y - 8)}Q${f(cx + 150 * k)} ${f(y - 70 * k)} ${f(cx + 26 * k)} ${f(top)}M${f(cx - 40 * k)} ${f(top)}h${f(80 * k)}`); show(sling, first);
        const q = 8 * k + 2, z = [cx - 76 * k, y - 10]; clash.setAttribute('d', `M${f(z[0] - q)} ${f(z[1] - q)}l${f(2 * q)} ${f(2 * q)}m0 ${f(-2 * q)}l${f(-2 * q)} ${f(2 * q)}`); show(clash, first * ease(p, .12, .16));
        const near = mix(84, mix(84, 116, grow), Math.max(ease(p, .43, .5), sh)) * k, hold = ease(p, .24, .32), drop = mix(-60, 0, hold) * k, late = ease(p, .43, .54) * (1 - ease(p, .6, .66)), press = -26 * k * ease(p, .62, .67) * (1 - ease(p, .72, .78));
        [-1, 1].forEach((d, i) => {
          const x = cx + d * near; cush[i].setAttribute('d', pillow(x, d, y + drop + press - late * 16 * k)); show(cush[i], hold);
          const c = cx + d * (84 + 30) * k; cuts[i].setAttribute('d', `M${f(c - 3)} ${f(y)}v${f(h * .5)}h6v${f(-h * .5)}`); show(cuts[i], slots);
          const fx = x + d * 30 * k; fins[i].setAttribute('d', `M${f(fx)} ${f(y + drop - late * 16 * k - 16 * k)}v${f(h * .46 + 16 * k)}`); show(fins[i], slots);
        });
        const sy = y - 3; sheet.setAttribute('d', `M${f(cx - w / 2 * sh)} ${f(sy)}H${f(cx + w / 2 * sh)}`); show(sheet, sh > 0 ? 1 : 0);
        knobs.forEach((e, i) => { const x = cx + (i - 8) * w / 17.5; e.setAttribute('cx', x); e.setAttribute('cy', sy - 4 * k); e.setAttribute('r', 4.6 * k + .6); show(e, Math.abs(i - 8) > 1 ? ease(p, .66 + Math.abs(i - 8) * .006, .7 + Math.abs(i - 8) * .006) : 0); });
        show(ts, first); show(tb, first * ease(p, .05, .1)); show(tf, slots * (1 - late)); show(tw, late); show(tk, sh);
      };
    }
  };

  const needs = {
    drift: async () => (await fetch('/assets/drift.json?4')).json()
  };
  window.stories = root => root.querySelectorAll('.story').forEach(box => {
    const stage = box.querySelector('.stage'), svg = box.querySelector('svg'), says = [...box.querySelectorAll('.says li')], make = stories[box.dataset.story];
    if (!make) return;
    const stops = box.dataset.stops.split(' ').map(Number);
    if (!still.matches) box.classList.add('runs');
    box.classList.add('drawn');
    let draw, data, size = '', v = -1, due = 0;
    const measure = () => {
      const r = svg.getBoundingClientRect(), now = Math.round(r.width) + 'x' + Math.round(r.height);
      if (!r.width || now === size || (needs[box.dataset.story] && !data)) return;
      size = now; svg.replaceChildren(); svg.setAttribute('viewBox', `0 0 ${Math.round(r.width)} ${Math.round(r.height)}`);
      draw = make(pen(svg), r.width, r.height, r.width < 560, data, svg); v = -1;
    };
    if (needs[box.dataset.story]) { const near = new IntersectionObserver(async e => { if (!e.at(-1).isIntersecting) return; near.disconnect(); try { data = await needs[box.dataset.story](); measure(); still.matches ? draw?.(1) : wake(); } catch { box.classList.remove('runs', 'drawn'); says.forEach(e => e.style.opacity = 1); } }, { rootMargin: '1500px' }); near.observe(box); }
    if (still.matches) { const once = () => { measure(); draw && draw(1); }; new ResizeObserver(once).observe(svg); once(); return; }
    const top = () => parseFloat(getComputedStyle(stage).top) || 0;
    const step = () => {
      due = 0;
      if (!box.isConnected) { off(); return; }
      if (!draw) return;
      const b = box.getBoundingClientRect();
      if (b.bottom < -200 || b.top > innerHeight + 200) { if (v >= 0) return; }
      const to = clamp((top() - b.top) / Math.max(1, b.height - stage.offsetHeight));
      v = v < 0 ? to : v + (to - v) * .14;
      if (Math.abs(to - v) < .0006) v = to;
      draw(v);
      says.forEach((e, i) => { const a = stops[i] || 0, z = i + 1 < says.length ? stops[i + 1] : 9; e.style.opacity = (i ? ease(v, a, a + .03) : 1) * (1 - ease(v, z - .03, z)); });
      if (v !== to) wake();
    };
    function wake() { due ||= requestAnimationFrame(step); }
    const watch = new ResizeObserver(() => { measure(); wake(); });
    const off = () => { watch.disconnect(); removeEventListener('scroll', wake, true); };
    addEventListener('scroll', wake, { passive: true, capture: true });
    watch.observe(svg); measure(); wake();
  });
})();
