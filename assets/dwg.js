// The Drift drawing file, as line work that you can move around in (section kind "dwg"). The lines come out of his DWG. They are only in assets/locked/drift-dwg.bin, encrypted, and open with the password at /drawing-file/; the stops and their words are in _data/dwg.yml.
(() => {
  const still = matchMedia('(prefers-reduced-motion:reduce)'), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const inks = { line: '#ece0c8', hatch: '#4fcf9c', hidden: '#a99f8c', centre: '#767167', thin: '#8a8372', frame: '#d9b95c', dims: '#8fc4d6', floor: '#e0506e' }, order = ['centre', 'thin', 'hatch', 'hidden', 'floor', 'dims', 'frame', 'line'];
  const TILE = 1500;

  function build(data) {
    const [x0, y0] = data.box, layers = {};
    for (const part of ['rough', 'fine']) for (const [name, lines] of Object.entries(data[part].d)) {
      const q = data[part].q, tiles = layers[name] ||= new Map();
      for (const l of lines) {
        let x = l[0], y = l[1], a = x, b = y, c = x, d = y; const pts = [x, y];
        for (let i = 2; i < l.length; i += 2) { x += l[i]; y += l[i + 1]; pts.push(x, y); a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y); }
        const key = Math.floor((a + c) / 2 / q / TILE) + ',' + Math.floor((b + d) / 2 / q / TILE);
        let t = tiles.get(key); if (!t) tiles.set(key, t = { p: new Path2D(), a: 1e9, b: 1e9, c: -1e9, d: -1e9 });
        for (let i = 0; i < pts.length; i += 2) t.p[i ? 'lineTo' : 'moveTo'](x0 + pts[i] / q, y0 + pts[i + 1] / q);
        t.a = Math.min(t.a, x0 + a / q); t.b = Math.min(t.b, y0 + b / q); t.c = Math.max(t.c, x0 + c / q); t.d = Math.max(t.d, y0 + d / q);
      }
    }
    return layers;
  }

  async function open(fig) {
    const stage = fig.querySelector('.sheetview'), cv = stage.querySelector('canvas'), c = cv.getContext('2d'), stops = JSON.parse(fig.querySelector('script').textContent), at = fig.querySelector('.where'), says = fig.querySelector('.stop'), count = fig.querySelector('.n');
    const data = await (await fetch(fig.dataset.lines)).json(), layers = build(data), off = new Set(), box = data.box;
    let W = 0, H = 0, D = 1, v = null, to = null, n = 0, due = 0, mouse = null, run = 0;
    const fit = ([a, b, c2, d], pad = .92) => ({ x: (a + c2) / 2, y: (b + d) / 2, s: Math.min(W / (c2 - a), H / (d - b)) * pad });
    const least = () => fit(box, .96).s, most = 9;
    function paint() {
      due = 0; if (!v) return;
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#3b3b3e'; c.fillRect(0, 0, cv.width, cv.height);
      const k = v.s * D, l = v.x - W / 2 / v.s, r = v.x + W / 2 / v.s, b = v.y - H / 2 / v.s, t = v.y + H / 2 / v.s;
      c.setTransform(k, 0, 0, -k, cv.width / 2 - v.x * k, cv.height / 2 + v.y * k); c.lineJoin = 'round';
      const far = v.s < .12;
      for (const name of order) {
        if (off.has(name === 'centre' ? 'thin' : name) || !layers[name]) continue;
        c.strokeStyle = inks[name]; c.lineWidth = (far ? .55 : name === 'line' ? 1.15 : .85) / v.s; c.globalAlpha = far && name !== 'line' && name !== 'frame' ? .5 : 1;
        for (const q of layers[name].values()) if (q.a < r && q.c > l && q.b < t && q.d > b) c.stroke(q.p);
      }
      c.globalAlpha = 1;
      if (!off.has('dims')) { c.fillStyle = inks.dims; for (const p of data.tips) { c.beginPath(); for (let i = 0; i < p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); c.fill(); } }
      c.setTransform(D, 0, 0, D, 0, 0); c.textBaseline = 'alphabetic';
      for (const [x, y, h, a, how, ink, words] of data.text) {
        const size = h * v.s * 1.38; if (size < 5 || off.has(ink) || x < l - 200 || x > r + 200 || y < b - 200 || y > t + 200) continue;
        c.save(); c.translate((x - l) * v.s, (t - y) * v.s); c.rotate(-a); c.font = `${size}px Inter,Helvetica,sans-serif`; c.fillStyle = inks[ink]; c.textAlign = ['right', 'left', 'center'][how % 3];
        const rows = words.split('\n'), up = Math.floor((how - 1) / 3), first = up === 0 ? h * v.s : up === 1 ? h * v.s / 2 - (rows.length - 1) * size * .6 : -(rows.length - 1) * size * 1.2;
        rows.forEach((w, i) => c.fillText(w, 0, first + i * size * 1.2)); c.restore();
      }
      if (mouse) {
        const { x, y } = mouse; c.strokeStyle = '#ffffffb0'; c.lineWidth = 1; c.beginPath();
        c.moveTo(0, y); c.lineTo(x - 5, y); c.moveTo(x + 5, y); c.lineTo(W, y); c.moveTo(x, 0); c.lineTo(x, y - 5); c.moveTo(x, y + 5); c.lineTo(x, H); c.rect(x - 5, y - 5, 10, 10); c.stroke();
        at.textContent = `${(l + x / v.s).toFixed(1)}, ${(t - y / v.s).toFixed(1)}`;
      } else at.textContent = '';
    }
    const draw = () => { due ||= requestAnimationFrame(paint); };
    // Going somewhere: out first when it's far, then in, like flying over the sheet.
    function fly(g, quick) {
      cancelAnimationFrame(run); if (quick || still.matches || !v) { v = g; return draw(); }
      const a = { ...v }, d = Math.hypot(g.x - a.x, g.y - a.y), low = Math.min(a.s, g.s), wide = d ? Math.min(low, Math.max(W * .8 / d, least())) : low, dip = Math.max(0, Math.log(low / wide)), t0 = performance.now(), long = clamp(900 + 500 * (dip + Math.abs(Math.log(g.s / a.s))), 700, 2600);
      const step = now => {
        const p = clamp((now - t0) / long, 0, 1), e = p * p * p * (p * (6 * p - 15) + 10), s = Math.exp(Math.log(a.s) + (Math.log(g.s) - Math.log(a.s)) * e - dip * Math.sin(Math.PI * e));
        v = { x: a.x + (g.x - a.x) * e, y: a.y + (g.y - a.y) * e, s }; paint(); if (p < 1) run = requestAnimationFrame(step);
      };
      run = requestAnimationFrame(step);
    }
    function stop(i, quick) { n = (i + stops.length) % stops.length; to = n; says.textContent = stops[n].text; count.textContent = `${n + 1}/${stops.length}`; fly(fit(stops[n].box), quick); }
    function zoom(f, x = W / 2, y = H / 2) {
      cancelAnimationFrame(run); const s = clamp(v.s * f, least() * .8, most), X = v.x + (x - W / 2) / v.s, Y = v.y - (y - H / 2) / v.s;
      v = { s, x: X - (x - W / 2) / s, y: Y + (y - H / 2) / s }; to = null; keep(); draw();
    }
    const keep = () => { v.x = clamp(v.x, box[0], box[2]); v.y = clamp(v.y, box[1], box[3]); };
    const size = () => {
      const r = stage.getBoundingClientRect(); if (!r.width || (r.width === W && r.height === H)) return;
      const s = v && r.width / W; W = r.width; H = r.height; D = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D);
      if (to !== null) stop(to, true); else { v.s *= s; draw(); }
    };
    to = 0; new ResizeObserver(size).observe(stage); size(); fig.classList.add('on');

    const fingers = new Map(); let gap = 0;
    const place = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener('pointerdown', e => { cancelAnimationFrame(run); cv.setPointerCapture(e.pointerId); fingers.set(e.pointerId, place(e)); gap = 0; });
    cv.addEventListener('pointermove', e => {
      const p = place(e), o = fingers.get(e.pointerId); if (e.pointerType === 'mouse') mouse = p;
      if (o) {
        fingers.set(e.pointerId, p); const all = [...fingers.values()];
        v.x -= (p.x - o.x) / v.s / all.length; v.y += (p.y - o.y) / v.s / all.length; to = null; keep();
        if (all.length === 2) { const g = Math.hypot(all[0].x - all[1].x, all[0].y - all[1].y); if (gap) zoom(g / gap, (all[0].x + all[1].x) / 2, (all[0].y + all[1].y) / 2); gap = g; }
      }
      draw();
    });
    const up = e => { fingers.delete(e.pointerId); gap = 0; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', () => { mouse = null; draw(); });
    cv.addEventListener('dblclick', e => { const p = place(e); zoom(1.8, p.x, p.y); });
    // The wheel only zooms with a pinch or Ctrl, or in full screen, so the page itself still scrolls.
    cv.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey && !document.fullscreenElement) return; e.preventDefault(); const p = place(e); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0025)), p.x, p.y); }, { passive: false });
    cv.addEventListener('keydown', e => { const m = 60 / v.s, k = { ArrowLeft: [-m, 0], ArrowRight: [m, 0], ArrowUp: [0, m], ArrowDown: [0, -m] }[e.key]; if (k) { e.preventDefault(); e.stopPropagation(); v.x += k[0]; v.y += k[1]; to = null; keep(); draw(); } else if (e.key === '+' || e.key === '=') zoom(1.4); else if (e.key === '-') zoom(1 / 1.4); });
    fig.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.go) stop(n + +d.go); else if (d.by) zoom(+d.by); else if (d.layer) { const was = off.has(d.layer); was ? off.delete(d.layer) : off.add(d.layer); b.setAttribute('aria-pressed', was); draw(); }
      else if ('full' in d) document.fullscreenElement ? document.exitFullscreen() : fig.requestFullscreen?.();
    });
    if (!fig.requestFullscreen) fig.querySelector('[data-full]').hidden = true;
  }
  window.dwgs = root => root.querySelectorAll('.dwg:not([data-seen])').forEach(fig => {
    fig.dataset.seen = ''; const near = new IntersectionObserver(e => { if (!e.at(-1).isIntersecting) return; near.disconnect(); open(fig).catch(() => fig.classList.add('flat')); }, { rootMargin: '900px' }); near.observe(fig);
  });
})();
