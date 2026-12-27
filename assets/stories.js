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

    // The capsule, sliced out of the real chair and swept along every part of it. Lines only. What's behind stays hidden, with a small depth map that is never drawn.
    drift(add, W, H, small, data, svg) {
      const stage = svg.parentNode, box = svg.getBoundingClientRect(), home = stage.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
      const cv = stage.querySelector('canvas') || stage.insertBefore(document.createElement('canvas'), svg), c = cv.getContext('2d');
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = `position:absolute;pointer-events:none;left:${box.left - home.left}px;top:${box.top - home.top}px;width:${W}px;height:${H}px`;
      const fit = Math.min(W / (small ? 700 : 760), H / 1010), word = add('text', 'hot-ink light', { 'text-anchor': 'middle' }, '60 × 20 mm');
      const mid = q => q.reduce((s, v) => [s[0] + v[0] / q.length, s[1] + v[1] / q.length, s[2] + v[2] / q.length], [0, 0, 0]);
      const between = (p, q, t) => p.map((v, k) => [mix(v[0], q[k][0], t), mix(v[1], q[k][1], t), mix(v[2], q[k][2], t)]);
      // A part is a row of capsules. Its lines sit at even distances, whatever the bend.
      const part = (L, gap, rings = [], tail = 6) => {
        const K = L[0].length, C = L.map(mid), D = [0]; let out = 0;
        for (let i = 1; i < C.length; i++) D.push(D[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1], C[i][2] - C[i - 1][2]));
        const at = d => { let i = 1; while (i < D.length - 1 && D[i] < d) i++; return i - 1 + (d - D[i - 1]) / (D[i] - D[i - 1] || 1); };
        const loop = u => { const i = Math.min(L.length - 2, Math.floor(u)); return between(L[i], L[i + 1], u - i); };
        const n = L.slice(0, -1).map((q, i) => q.map((a, k) => {
          const b = q[(k + 1) % K], d = L[i + 1][k], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
          const r = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = C[i]; out += r[0] * (a[0] - m[0]) + r[1] * (a[1] - m[1]) + r[2] * (a[2] - m[2]); return r;
        }));
        if (out < 0) n.forEach(r => r.forEach(v => { v[0] *= -1; v[1] *= -1; v[2] *= -1; }));
        const all = D.at(-1), count = gap ? Math.round(all / gap) : 0, ribs = [];
        for (let i = 0; count && i <= count; i++) { const d = all * i / count; ribs.push({ d, q: loop(at(d)), ring: false }); }
        rings.forEach(r => { const near = ribs.reduce((a, e) => Math.abs(e.d - r * all) < Math.abs(a.d - r * all) ? e : a); near.ring = true; });
        return { L, K, n, D, all, at, loop, ribs, tail: tail * (gap || 1) };
      };
      const B = data.back, body = B.slice(1, -1), back = part(body, 22, [.13, .3, .5, .7, .87], 9);
      const legs = data.legs.map(l => part(l, 44, [.42], 6)), frame = data.frame.map(l => part(l, 40, [.5], 4)), seat = part(data.seat, 0);
      const Q = .5, w = Math.ceil(W * Q), h = Math.ceil(H * Q), Z = new Float32Array(w * h);
      const tri = (a, b, d) => { // one triangle of the depth map
        const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], d[0]) * Q)), x1 = Math.min(w - 1, Math.ceil(Math.max(a[0], b[0], d[0]) * Q)), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], d[1]) * Q)), y1 = Math.min(h - 1, Math.ceil(Math.max(a[1], b[1], d[1]) * Q));
        const ax = a[0] * Q, ay = a[1] * Q, ux = b[0] * Q - ax, uy = b[1] * Q - ay, vx = d[0] * Q - ax, vy = d[1] * Q - ay, det = ux * vy - uy * vx; if (Math.abs(det) < 1e-6) return;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const px = x + .5 - ax, py = y + .5 - ay, s = (px * vy - py * vx) / det, t = (ux * py - uy * px) / det;
          if (s < -.002 || t < -.002 || s + t > 1.002) continue;
          const z = a[2] + s * (b[2] - a[2]) + t * (d[2] - a[2]), i = y * w + x; if (z > Z[i]) Z[i] = z;
        }
      };
      const seen = (x, y, z, slack) => { // allowed to look a pixel around, so that outlines don't break up
        const i = Math.floor(x * Q), j = Math.floor(y * Q); if (i < 1 || j < 1 || i > w - 2 || j > h - 2) return true;
        const o = j * w + i; return z >= Math.min(Z[o], Z[o - 1], Z[o + 1], Z[o - w], Z[o + w]) - slack;
      };
      const trace = (q, slack) => { // adds the part of a line that can be seen to the current path
        let pen = false;
        for (let i = 0; i < q.length; i++) {
          const a = q[Math.max(0, i - 1)], b = q[i], k = i ? Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)) : 1;
          for (let j = 1; j <= k; j++) { const t = j / k, x = mix(a[0], b[0], t), y = mix(a[1], b[1], t); if (!seen(x, y, mix(a[2], b[2], t), slack)) { pen = false; continue; } pen ? c.lineTo(x, y) : c.moveTo(x, y); pen = true; }
        }
      };
      const keys = [[0, -180], [.05, -180], [.17, -214], [.3, -214], [.46, -166], [.66, -196], [.82, -202], [.97, -330]];
      const spin = p => { let i = 1; while (i < keys.length - 1 && p > keys[i][0]) i++; const a = keys[i - 1], b = keys[i]; return mix(a[1], b[1], ease(p, a[0], b[0])); };
      const css = t => `rgb(${Math.round(mix(150, 240, t))},${Math.round(mix(146, 74, t))},${Math.round(mix(141, 0, t))})`;
      c.lineJoin = c.lineCap = 'round';
      return p => {
        const u = ease(p, .06, .24) * .3 + ease(p, .2, .46) * .7, whole = ease(p, .22, .4), pan = ease(p, .27, .47), out = ease(p, .04, .17);
        const turn = rad(spin(p)), tilt = rad(mix(0, mix(30, 18, whole), out)), zoom = mix(Math.min(W, 620) / 130, mix(fit * (small ? 1.3 : 2.1), fit, whole), out);
        const head = mid(back.loop(Math.min(back.at(u * back.all), body.length - 1.001))), eye = [mix(head[0], 0, pan), mix(head[1], -30, pan), mix(head[2], 385, pan * pan)];
        const A = Math.cos(turn), S = Math.sin(turn), C = Math.cos(tilt), D = Math.sin(tilt);
        const see = v => { const x = v[0] - eye[0], y = v[2] - eye[2], z = -(v[1] - eye[1]), r = z * A - x * S; return [W / 2 + (x * A + z * S) * zoom, H / 2 - (y * C - r * D) * zoom, y * D + r * C]; };
        const front = n => n[2] * D + (-n[1] * A - n[0] * S) * C > 0, work = [];
        const add3 = (o, go, drop = 0) => {
          if (go <= 0) return;
          const L = o.L, dist = go * o.all, at = Math.min(L.length - 1, o.at(dist)), end = Math.min(L.length - 1, Math.max(1, Math.ceil(at))), lift = q => drop ? q.map(v => [v[0], v[1], v[2] + drop]) : q;
          const P = []; for (let i = 0; i < end; i++) P.push(lift(L[i]).map(see));
          P.push(lift(o.loop(Math.min(at, L.length - 1.0001))).map(see));
          const F = o.n.slice(0, end).map(r => r.map(front));
          for (let i = 0; i < end; i++) for (let k = 0; k < o.K; k++) if (F[i][k]) { const j = (k + 1) % o.K; tri(P[i][k], P[i][j], P[i + 1][j]); tri(P[i][k], P[i + 1][j], P[i + 1][k]); }
          [P[0], P[end]].forEach(q => { const m = mid(q); q.forEach((v, k) => tri(m, v, q[(k + 1) % o.K])); });
          work.push({ o, go, dist, P, F, end, lift });
        };
        Z.fill(-1e9);
        add3(back, Math.max(u, .002));
        legs.forEach((l, j) => add3(l, ease(p, .47 + j * .022, .59 + j * .022)));
        frame.forEach((l, j) => add3(l, ease(p, .59 + j * .014, .67 + j * .014)));
        const sit = ease(p, .69, .78); if (sit > 0) add3(seat, 1, 90 * (1 - sit));
        c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
        work.forEach(({ o, go, dist, P, F, end, lift }) => {
          const hot = 1 - ease(go, .94, 1), slab = o === seat, ink = slab ? sit : 1;
          o.ribs.forEach(r => {
            if (r.d > dist - 1 || r.d < 1 || r.d > o.all - 1) return;
            const warm = r.ring ? 1 : clamp(1 - (dist - r.d) / o.tail) * hot, q = r.q.map(see); q.push(q[0]);
            c.beginPath(); trace(q, 5); c.strokeStyle = css(warm); c.lineWidth = r.ring ? 1.5 : mix(.7, 1.1, warm); c.stroke();
          });
          if (slab) { // two rims, 16 mm apart
            const drop = 90 * (1 - sit), l = o.L, side = [...l.map(e => e[0]), ...l.map(e => e[o.K / 2]).reverse()]; side.push(side[0]);
            c.globalAlpha = ink; c.strokeStyle = '#3a3835'; c.lineWidth = 1;
            [7.5, -7.5].forEach(z => { c.beginPath(); trace(side.map(v => see([v[0], v[1], v[2] + z + drop])), z > 0 ? 14 : 1); c.stroke(); }); c.globalAlpha = 1; return;
          }
          c.beginPath(); // the outline
          for (let k = 0; k < o.K; k++) { let run = [];
            for (let i = 0; i < end; i++) { if (F[i][k] !== F[i][(k + o.K - 1) % o.K]) { if (!run.length) run.push(P[i][k]); run.push(P[i + 1][k]); } else if (run.length) { trace(run, 6); run = []; } }
            if (run.length) trace(run, 6);
          }
          for (let i = 1; i < end; i++) for (let k = 0; k < o.K; k++) if (F[i][k] !== F[i - 1][k]) trace([P[i][k], P[i][(k + 1) % o.K]], 6);
          if (!slab) { const q = [...P[0], P[0][0]]; trace(q, 5); if (go > .999) trace([...P[end], P[end][0]], 5); }
          c.globalAlpha = ink; c.strokeStyle = '#3a3835'; c.lineWidth = 1; c.stroke(); c.globalAlpha = 1;
          if (hot > .01 && go < 1) { c.beginPath(); const q = P[end]; if (o !== back) { trace([...q, q[0]], 5); c.strokeStyle = css(1); c.lineWidth = 1.6 * hot; c.stroke(); return; } const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.moveTo(...m(q.at(-1), q[0])); q.forEach((v, i) => c.quadraticCurveTo(v[0], v[1], ...m(v, q[(i + 1) % q.length]))); c.closePath(); c.globalAlpha = hot; c.strokeStyle = css(1); c.lineWidth = 1.6; c.stroke(); c.globalAlpha = 1; }
        });
        word.setAttribute('x', W / 2); word.setAttribute('y', H * .5 + zoom * 10 + 34); show(word, 1 - ease(p, .04, .08));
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

    // One table top, photographed from above while it was being made. Every photo is lined up on the same boards, so the table stays still and everything around it changes.
    table(add, W, H, small, data) {
      const k = Math.min(W / 1200, H / 800), all = data.map(m => add('image', '', { href: m.src, width: 1200 * k, height: 800 * k, x: 0, y: (H - 800 * k) / 2 }));
      return p => {
        const at = p * (all.length - 1) * 1.02, i = Math.min(all.length - 1, Math.floor(at)), t = ease(at - i, .45, 1);
        all.forEach((e, j) => show(e, j === i ? 1 : j === i + 1 ? t : 0));
      };
    }
  };

  const needs = {
    drift: async () => (await fetch('/assets/drift.json?6')).json(),
    table: () => Promise.all(Array.from({ length: 11 }, async (_, i) => { const m = new Image(); m.src = `/assets/frames/table/${String(i).padStart(2, '0')}.webp`; await m.decode(); return m; }))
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
