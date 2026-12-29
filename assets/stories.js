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

    // The capsule, sliced out of the real chair and swept along the arm and the back as loose capsules. Then the chair turns, and the legs are swept in the same way. It all stays loose until the frame and the seat come in, and only then does it become one solid chair. The solid one is painted whole on a second canvas and laid over the loose one, so nothing shows through while it fades in.
    drift(add, W, H, small, data, svg) {
      const stage = svg.parentNode, box = svg.getBoundingClientRect(), home = stage.getBoundingClientRect(), dpr = Math.max(2, Math.min(3, devicePixelRatio || 1));
      const cv = stage.querySelector('canvas') || stage.insertBefore(document.createElement('canvas'), svg); let c = cv.getContext('2d'), sheet = document.createElement('canvas'), ground = cv.getContext('2d'), over = sheet.getContext('2d');
      cv.width = sheet.width = Math.round(W * dpr); cv.height = sheet.height = Math.round(H * dpr); cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = `position:absolute;pointer-events:none;left:${box.left - home.left}px;top:${box.top - home.top}px;width:${W}px;height:${H}px`;
      let paper = '#fff'; for (let e = stage; e; e = e.parentElement) { const b = getComputedStyle(e).backgroundColor; if (b && !/, 0\)$|transparent/.test(b)) { paper = b; break; } }
      const fit = Math.min(W / (small ? 700 : 760), H / 1010), word = add('text', 'hot-ink light', { 'text-anchor': 'middle' }, '60 × 20 mm');
      const mid = q => q.reduce((s, v) => [s[0] + v[0] / q.length, s[1] + v[1] / q.length, s[2] + v[2] / q.length], [0, 0, 0]);
      const between = (p, q, t) => p.map((v, k) => [mix(v[0], q[k][0], t), mix(v[1], q[k][1], t), mix(v[2], q[k][2], t)]);
      // A part is a row of capsules, set at even distances whatever the bend.
      const part = (L, gap, keeps = []) => {
        const C = L.map(mid), D = [0];
        for (let i = 1; i < C.length; i++) D.push(D[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1], C[i][2] - C[i - 1][2]));
        const all = D.at(-1), at = d => { let i = 1; while (i < D.length - 1 && D[i] < d) i++; return between(L[i - 1], L[i], clamp((d - D[i - 1]) / (D[i] - D[i - 1] || 1))); };
        const n = Math.round(all / gap), q = Array.from({ length: n + 1 }, (_, i) => at(all * i / n)), keep = [0], must = keeps.map(r => Math.round(r * n));
        // For the solid chair, leave out every capsule that a straight line would pass through anyway, so that long edges are one stroke.
        for (let a = 0; a < n;) {
          let b = a + 1;
          while (b < n && !must.includes(b)) { let off = 0; for (let i = a + 1; i <= b; i++) { const t = (i - a) / (b + 1 - a), m = between(q[a], q[b + 1], t); m.forEach((v, k) => { off = Math.max(off, Math.hypot(v[0] - q[i][k][0], v[1] - q[i][k][1], v[2] - q[i][k][2])); }); } if (off > .45) break; b++; }
          keep.push(b); a = b;
        }
        return { all, at, q, s: keep.map(i => q[i]), d: keep.map(i => all * i / n), marks: must.map(i => keep.indexOf(i)) };
      };
      // The front legs go up into the armrest, so that the armrest closes over them.
      const reach = l => { const a = l.at(-2), b = l.at(-1); if (b[0][2] > 640) return l; const t = 16 / (b[0][2] - a[0][2]); return [...l, b.map((v, k) => v.map((x, i) => x + (x - a[k][i]) * t))]; };
      // The side rails go into the back legs, so they stop at the face of the leg.
      const short = l => { const y = q => mid(q)[1], i = l.findIndex(q => y(q) > 126); return i < 1 ? l : [...l.slice(0, i), between(l[i - 1], l[i], (126 - y(l[i - 1])) / (y(l[i]) - y(l[i - 1])))]; };
      // The seat has few capsules near its corners, so the bend between them is rounded off.
      const round = l => [l[0], ...l.slice(1).flatMap((b, i) => [between(l[i], b, .25), between(l[i], b, .75)]), l.at(-1)];
      const back = part(data.back.slice(1, -1), 11, [.13, .5, .87]), legs = data.legs.map(l => part(reach(l), 20, [.42])), frame = data.frame.map((l, i) => part(i === 1 || i === 2 ? short(l) : l, 30)), seat = part(round(data.seat), 12);
      // The shape around a set of points. Each point remembers which capsule it came from.
      const wrap = pts => {
        const s = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = a => { const h = []; for (const v of a) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (v[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (v[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(v); } h.pop(); return h; };
        return [...half(s), ...half(s.reverse())];
      };
      const poly = q => { q.forEach((v, i) => i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])); c.closePath(); };
      const soft = q => { const n = q.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.moveTo(...m(q[n - 1], q[0])); q.forEach((v, i) => c.quadraticCurveTo(v[0], v[1], ...m(v, q[(i + 1) % n]))); c.closePath(); };
      const keys = [[0, -180], [.05, -180], [.17, -214], [.3, -214], [.44, -166], [.58, -330], [.8, -338], [1, -322]];
      const spin = p => { let i = 1; while (i < keys.length - 1 && p > keys[i][0]) i++; const a = keys[i - 1], b = keys[i]; return mix(a[1], b[1], ease(p, a[0], b[0])); };
      const css = (t, a) => `rgba(${Math.round(mix(120, 240, t))},${Math.round(mix(116, 74, t))},${Math.round(mix(112, 0, t))},${a})`, ink = '#3a3835', hot = '#f04a00';
      [ground, over].forEach(k => k.lineJoin = k.lineCap = 'round');
      return p => {
        const u = ease(p, .06, .24) * .3 + ease(p, .2, .44) * .7, whole = ease(p, .22, .4), pan = ease(p, .27, .47), out = ease(p, .04, .17), solid = ease(p, .7, .77), sit = ease(p, .8, .89);
        const turn = rad(spin(p)), tilt = rad(mix(0, mix(30, 18, whole), out)), zoom = mix(Math.min(W, 620) / 130, mix(fit * (small ? 1.3 : 2.1), fit, whole), out);
        const head = mid(back.at(u * back.all)), eye = [mix(head[0], 0, pan), mix(head[1], -30, pan), mix(head[2], 385, pan * pan)];
        const A = Math.cos(turn), S = Math.sin(turn), C = Math.cos(tilt), D = Math.sin(tilt);
        const see = v => { const x = v[0] - eye[0], y = v[2] - eye[2], z = -(v[1] - eye[1]), r = z * A - x * S; return [W / 2 + (x * A + z * S) * zoom, H / 2 - (y * C - r * D) * zoom, y * D + r * C]; };
        const stroke = (how, w) => { c.strokeStyle = how; c.lineWidth = w; c.stroke(); }, deep = q => q.reduce((s, v) => s + v[2], 0) / q.length;
        // The part of a capsule that faces us, once it belongs to a solid shape.
        const facing = (o, i, way) => {
          const a = o.s[i].map(see), b = o.s[Math.max(0, i - 1)].map(see), d = o.s[Math.min(o.s.length - 1, i + 1)].map(see), n = a.length, on = a.map((v, k) => { const j = (k + 1) % n; return (((a[j][0] - v[0]) * (d[k][1] - b[k][1]) - (a[j][1] - v[1]) * (d[k][0] - b[k][0])) * way) > 0; });
          for (let k = 0; k < n; k++) if (on[k]) { if (!on[(k + n - 1) % n]) c.moveTo(a[k][0], a[k][1]); c.lineTo(a[(k + 1) % n][0], a[(k + 1) % n][1]); }
        };
        // Which way round the capsules of a part were drawn.
        const way = o => { if (o.way) return o.way; const a = o.q[0], b = o.q[1], m = mid(a), n = a.length; let s = 0; a.forEach((v, k) => { const w = a[(k + 1) % n], x = [w[0] - v[0], w[1] - v[1], w[2] - v[2]], y = [b[k][0] - v[0], b[k][1] - v[1], b[k][2] - v[2]]; s += (x[1] * y[2] - x[2] * y[1]) * (v[0] - m[0]) + (x[2] * y[0] - x[0] * y[2]) * (v[1] - m[1]) + (x[0] * y[1] - x[1] * y[0]) * (v[2] - m[2]); }); return o.way = s > 0 ? -1 : 1; };
        // A solid part: every piece gets a thick outline and is then filled, together with its neighbours, so that one clean line is left around all of it.
        const tube = (o, go, bare) => {
          if (go <= 0) return;
          const n = o.s.length - 1; let last = 1; while (last < n && o.d[last] < go * o.all) last++; const P = o.s.slice(0, last).map(q => q.map(see)); P.push(o.at(go * o.all).map(see));
          const hull = P.slice(1).map((q, i) => ({ i, h: wrap([...P[i], ...q]), z: deep(P[i]) + deep(q) })), ends = [0, P.length - 1], near = ends.map(i => deep(P[i]) > deep(P[i ? i - 1 : 1]));
          const cap = (k, j) => { const moving = go < .999 && k; if (!moving && (bare || !near[j])) return; c.beginPath(); if (near[j]) { soft(P[k]); c.fill(); } else { const a = { s: [o.at(Math.max(0, go * o.all - 6)), o.at(go * o.all)] }; facing(a, 1, way(o)); } stroke(moving ? hot : ink, moving ? 1.6 : 1.15); };
          c.fillStyle = paper;
          // Only the back can stand in front of itself, so it is painted from far to near. Everything else is one shape.
          if (o !== back) { c.beginPath(); hull.forEach(a => poly(a.h)); stroke(ink, 2.3); c.beginPath(); hull.forEach(a => poly(a.h)); c.fill('nonzero'); ends.forEach(cap); }
          else hull.slice().sort((a, b) => a.z - b.z).forEach(s => {
            c.beginPath(); poly(s.h); stroke(ink, 2.3);
            c.beginPath(); for (let k = -3; k <= 3; k++) { const a = hull[s.i + k]; if (a && a.z <= s.z) poly(a.h); } c.fill('nonzero');
            ends.forEach((k, j) => { if (s.i === (k ? k - 1 : 0)) cap(k, j); });
          });
          o.marks.forEach(k => { if (k < P.length - 1) { c.beginPath(); facing(o, k, way(o)); stroke(hot, 1.4); } });
        };
        const far = [2, 3], close = [0, 1], byDepth = a => a.slice().sort((x, y) => see(mid(legs[x].q[0]))[2] - see(mid(legs[y].q[0]))[2]);
        // A loose part: the capsule in front covers the ones behind it, and the colour fades the further back they are.
        const loose = (o, go, cool) => {
          if (go <= 0) return;
          const d = go * o.all, n = o.q.length - 1, row = [];
          for (let i = 0; i <= n && o.all * i / n < d - 5; i++) row.push({ q: o.q[i].map(see), t: clamp(1 - (d - o.all * i / n) / 260) });
          row.push({ q: o.at(d).map(see), t: 1, now: true });
          row.map(r => ({ ...r, z: deep(r.q) })).sort((a, b) => a.z - b.z).forEach(r => { const t = r.t * r.t * cool; c.beginPath(); soft(r.q); c.fillStyle = paper; c.fill(); stroke(css(r.now ? cool : t, r.now ? 1 : mix(.62, .95, t)), r.now ? mix(.9, 1.8, cool) : mix(.9, 1.15, t)); });
        };
        c = ground;         c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
        if (solid < 1) {
          const leg = j => { const k = close.includes(j) ? j * .5 : 1 + (j - 2) * .5; loose(legs[j], ease(p, .53 + k * .02, .66 + k * .02), 1 - ease(p, .66 + k * .02, .71)); };
          byDepth(far).forEach(leg); byDepth(close).forEach(leg); loose(back, u, 1 - ease(p, .43, .5));
        }
        if (solid > 0) {
          c = over; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
          byDepth(far).forEach(j => tube(legs[j], 1, true));
          const side = ease(p, .76, .82); [1, 2].forEach(k => tube(frame[k], side, true)); tube(frame[0], ease(p, .7, .79), true);
          tube(seat, sit, true);
          // The top edge of the seat, wherever its side faces us, so that you can see how thick it is.
          if (sit > 0) { const h = seat.q[0].length / 2, k = Math.floor(sit * (seat.q.length - 1)), e = seat.q.slice(0, k + 1), r = [...e.map(q => q[0]).reverse(), ...e.map(q => q[h])]; c.beginPath(); let on = false; r.forEach((v, i) => { const w = r[i + 1]; if (!w) return; const x = w[0] - v[0], y = w[1] - v[1], f = (-y * -S + x * -A) * -1 / (Math.hypot(x, y) || 1) < -.12; if (f) { if (!on) c.moveTo(...see([v[0], v[1], v[2] + 7]).slice(0, 2)); c.lineTo(...see([w[0], w[1], w[2] + 7]).slice(0, 2)); } on = f; }); stroke(ink, 1); }
          byDepth(close).forEach(j => tube(legs[j], 1, true)); tube(back, 1);
          c = ground; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = solid; c.drawImage(sheet, 0, 0); c.restore();
        }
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
      const a = plates[0], note = add('text', 'hot-ink', { x: a.x + s, y: a.y - 14, 'text-anchor': 'end' }, 'exaggerated');
      return p => { show(note, ease(p, .33, .4)); plates.forEach(q => {
        const on = q.n ? ease(p, .48, .53) : 1, fill = q.n ? ease(p, .54, .7) : ease(p, .08, .3), bow = q.n ? 0 : ease(p, .32, .42);
        q.hole.setAttribute('d', q.box(bow)); q.edge.setAttribute('d', q.box(bow)); show(q.was, bow);
        q.flow.setAttribute('r', fill * q.far); show(q.flow, .3 * (fill > 0));
        q.rings.forEach(r => show(r, ease(fill * q.far, +r.getAttribute('r') - 6, +r.getAttribute('r') + 6) * .7)); show(q.gate, q.n ? on : ease(p, .03, .08));
        const cut = ease(p, .74, .8); q.cut.forEach(e => show(e, cut));
        const b = ease(p, .82, q.n ? .94 : .86); q.bore.setAttribute('d', line([q.from, [mix(q.from[0], q.end[0], b), mix(q.from[1], q.end[1], b)]])); show(q.bore, b > 0 ? 1 : 0);
        q.edge.style.opacity = q.n ? mix(.35, 1, on) : 1;
      }); };
    },

    // The corner of the Drift chair, from his drawing sheet. Every view draws itself line by line, and at the end the whole sheet is there. The lines are in assets/corner.json: no dimensions and no real scale, on purpose.
    corner(add, W, H, small, data, svg) {
      const stage = svg.parentNode, box = svg.getBoundingClientRect(), home = stage.getBoundingClientRect(), dpr = Math.max(2, Math.min(3, devicePixelRatio || 1));
      const cv = stage.querySelector('canvas') || stage.insertBefore(document.createElement('canvas'), svg), c = cv.getContext('2d');
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = `position:absolute;pointer-events:none;left:${box.left - home.left}px;top:${box.top - home.top}px;width:${W}px;height:${H}px`;
      const how = { grid: [.2, .8], line: [1, 1.7], thin: [.45, .9], hidden: [.6, .9], hatch: [.5, .9] };
      const views = data.map(v => ({ box: v.box, lines: v.lines.map(([kind, ...l]) => { const at = [0]; for (let i = 2; i < l.length; i += 2) at.push(at.at(-1) + Math.hypot(l[i] - l[i - 2], l[i + 1] - l[i - 1])); return { kind, l, at, all: at.at(-1) }; }) }));
      const fit = ([a, b, d, e], pad) => ({ x: (a + d) / 2, y: (b + e) / 2, s: Math.min(W / (d - a), H / (e - b)) * pad });
      const whole = fit([Math.min(...views.map(v => v.box[0])), Math.min(...views.map(v => v.box[1])), Math.max(...views.map(v => v.box[2])), Math.max(...views.map(v => v.box[3]))], .97);
      const stops = [0, .19, .35, .51, .67, .83], cams = [...views.map(v => { const g = fit(v.box, small ? .94 : .8); return { ...g, s: Math.min(g.s, whole.s * (small ? 4 : 2.6)) }; }), whole];
      c.lineJoin = c.lineCap = 'round';
      return p => {
        let i = 0; while (i < stops.length - 1 && p >= stops[i + 1] - .035) i++;
        const a = cams[Math.max(0, i - 1)], b = cams[i], t = i ? ease(p, stops[i] - .035, stops[i] + (i === 5 ? .09 : .045)) : 1, s = Math.exp(mix(Math.log(a.s), Math.log(b.s), t)), x = mix(a.x, b.x, t), y = mix(a.y, b.y, t);
        const purple = getComputedStyle(svg).getPropertyValue('--purple').trim() || '#8555f4';
        c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.strokeStyle = purple;
        views.forEach((v, k) => {
          const g = clamp((p - stops[k] + (k ? 0 : .02)) / .135), n = v.lines.length, here = i === 5 ? (k === 4 ? 1 : t) : k === i ? 1 : k === i - 1 ? 1 - t : 0; if (g <= 0 || here <= 0) return;
          v.lines.forEach((q, j) => {
            const d = clamp((g - .72 * j / n) / .28) * q.all; if (d <= 0) return;
            const [alpha, w] = how[q.kind]; c.globalAlpha = alpha * here; c.lineWidth = w; c.setLineDash(q.kind === 'hidden' ? [4, 4] : []); c.beginPath();
            for (let m = 0; m < q.at.length; m++) {
              let X = q.l[m * 2], Y = q.l[m * 2 + 1]; const past = q.at[m] > d;
              if (past) { const u = (d - q.at[m - 1]) / (q.at[m] - q.at[m - 1] || 1); X = mix(q.l[m * 2 - 2], X, u); Y = mix(q.l[m * 2 - 1], Y, u); }
              c[m ? 'lineTo' : 'moveTo'](W / 2 + (X - x) * s, H / 2 + (Y - y) * s); if (past) break;
            }
            c.stroke();
          });
        });
        c.globalAlpha = 1;
      };
    },

    // One table top, photographed from above while it was being made. Every photo is lined up on the same boards, so the table stays still and everything around it changes.
    table(add, W, H, small, data) {
      const k = Math.min(W / 1200, H / 800), all = data.map(m => add('image', '', { href: m.src, width: 1200 * k, height: 800 * k, x: 0, y: (H - 800 * k) / 2 }));
      return p => {
        const at = p * (all.length - 1) * 1.02, i = Math.min(all.length - 1, Math.floor(at)), t = ease(at - i, .45, 1);
        all.forEach((e, j) => show(e, j === i ? 1 : j === i + 1 ? t : 0));
      };
    },

    // The ReGo baton opens, and what is inside it turns into the vase. 180 transparent pictures, drawn in code. On a narrow screen the picture moves closer to whatever is happening.
    baton(add, W, H, small, data, svg) {
      const stage = svg.parentNode, box = svg.getBoundingClientRect(), home = stage.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), all = data.all, n = all.length;
      const cv = stage.querySelector('canvas') || stage.insertBefore(document.createElement('canvas'), svg), c = cv.getContext('2d');
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.setAttribute('aria-hidden', 'true'); c.imageSmoothingQuality = 'high';
      cv.style.cssText = `position:absolute;pointer-events:none;left:${box.left - home.left}px;top:${box.top - home.top}px;width:${W}px;height:${H}px`;
      const close = [[0, 1.04, 800, 600], [.4, 1.04, 800, 600], [.59, 1, 820, 600], [.66, 1.2, 640, 560], [.72, 1.55, 700, 560], [.8, 2.1, 810, 610], [1.01, 2.1, 810, 610]];
      const nearest = i => { for (let k = 0; k < n; k++) for (const j of [i - k, i + k]) if (all[j]) return all[j]; };
      let last = 0;
      const draw = p => {
        last = p; const m = nearest(Math.round(p * (n - 1))); if (!m) return;
        let k = 0; while (k < close.length - 2 && p > close[k + 1][0]) k++;
        const a = close[k], b = close[k + 1], t = ease(p, a[0], b[0]), narrow = W / 1600 < H / 1200, fit = Math.min(W / 1600, H / 1200);
        const s = narrow ? Math.min(H / 1200, fit * mix(a[1], b[1], t)) : fit, x = narrow ? mix(a[2], b[2], t) : 800, y = narrow ? mix(a[3], b[3], t) : 600;
        c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.drawImage(m, W / 2 - x * s, H / 2 - y * s, 1600 * s, 1200 * s);
      };
      data.fresh = () => draw(last);
      return draw;
    }
  };

  const needs = {
    // Every sixteenth picture first, so that it can be scrolled at once, and the rest after that. Phones get half of them.
    baton: async () => {
      const step = innerWidth < 700 ? 2 : 1, n = 180 / step, data = { all: Array(n) }, order = [...new Set([n - 1, ...[16, 8, 4, 2, 1].flatMap(g => Array.from({ length: Math.ceil(n / g) }, (_, i) => i * g))])];
      const get = async i => { const m = new Image(); m.src = `/assets/frames/baton/${String(i === n - 1 ? 179 : i * step).padStart(3, '0')}.webp`; await m.decode(); data.all[i] = m; };
      await Promise.all(order.splice(0, Math.ceil(n / 16) + 1).map(get));
      Promise.all(Array.from({ length: 6 }, async () => { while (order.length) { try { await get(order.shift()); } catch {} } })).then(() => data.fresh?.());
      return data;
    },
    corner: async () => (await fetch('/assets/corner.json?1')).json(),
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
