// Opens projects in an overlay, lets About be brought forward, runs galleries and enlarges images.
// Without this file every link still works as an ordinary page.
(() => {
  const root = document.documentElement, main = document.querySelector('main'), about = document.getElementById('about');
  const overlay = document.getElementById('overlay'), body = overlay.querySelector('.overlay-body');
  const zoomed = document.getElementById('zoomed'), aboutBtn = document.querySelector('.about-toggle');
  const homeTitle = document.title, homeUrl = location.href, narrow = matchMedia('(max-width:760px)');
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  let steps = 0, opener = null, timer = 0; // steps: overlay pages added to the browser history

  function focusAbout(on) {
    root.classList.toggle('on-about', on);
    aboutBtn.setAttribute('aria-pressed', on);
  }
  async function show(url) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw 0;
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
      const project = doc.querySelector('.project');
      if (!project) throw 0;
      clearTimeout(timer); overlay.classList.remove('closing');
      body.replaceChildren(document.adoptNode(project));
      galleries(body); papers(body); arrive(body);
      document.title = doc.title;
      if (!overlay.open) overlay.show();
      overlay.scrollTop = 0;
      overlay.querySelector('.close').focus({ preventScroll: true });
      root.classList.add('reading'); root.style.overflow = 'hidden';
      main.inert = true; about.inert = narrow.matches;
      focusAbout(false);
      return true;
    } catch { location.href = url; return false; }
  }
  function hide() {
    steps = 0; document.title = homeTitle;
    if (!overlay.open || overlay.classList.contains('closing')) return;
    overlay.classList.add('closing');
    root.classList.remove('reading'); root.style.overflow = '';
    main.inert = about.inert = false; focusAbout(false);
    timer = setTimeout(() => {
      overlay.classList.remove('closing'); overlay.close();
      body.replaceChildren(); // also stops any video
      if (opener) opener.focus({ preventScroll: true });
    }, 250);
  }
  // Rolls of tracing paper: drag with the mouse, swipe, use the arrow keys or the two arrows.
  function papers(root) {
    root.querySelectorAll('.paper').forEach(p => {
      let from = null, v = 0, last = 0, glide = 0;
      const pull = by => { cancelAnimationFrame(glide); p.scrollBy({ left: by * p.clientWidth, behavior: still.matches ? 'auto' : 'smooth' }); };
      const fig = p.parentNode;
      fig.querySelector('.prev').onclick = () => pull(-1);
      fig.querySelector('.nxt').onclick = () => pull(1);
      p.addEventListener('pointerdown', e => {
        if (e.pointerType !== 'mouse' || e.button) return;
        cancelAnimationFrame(glide); from = { x: e.clientX, at: p.scrollLeft }; last = e.clientX; v = 0;
        p.setPointerCapture(e.pointerId); p.classList.add('pulling');
      });
      p.addEventListener('pointermove', e => { if (!from) return; p.scrollLeft = from.at - (e.clientX - from.x); v = last - e.clientX; last = e.clientX; });
      const drop = () => {
        if (!from) return;
        from = null; p.classList.remove('pulling');
        const run = () => { v *= .94; p.scrollLeft += v; if (Math.abs(v) > .5) glide = requestAnimationFrame(run); };
        if (!still.matches) run();
      };
      p.addEventListener('pointerup', drop); p.addEventListener('pointercancel', drop);
    });
  }
  // Galleries: a slow cross-fade that rests while you point at it, and stops for good once you use the arrows.
  function galleries(root) {
    root.querySelectorAll('.gallery').forEach(g => {
      const slides = [...g.querySelectorAll('.slides a')], says = g.querySelector('.says'), count = g.querySelector('.count');
      if (slides.length < 2) return;
      const base = says.textContent;
      let at = 0, seen = false, resting = false, own = still.matches, x = null;
      g.classList.add('live'); g.querySelector('.steps').hidden = false;
      g.go = (n, quick) => {
        at = (n + slides.length) % slides.length;
        g.classList.toggle('quick', !!quick);
        slides.forEach((s, i) => s.classList.toggle('now', i === at));
        says.textContent = slides[at].dataset.caption || (slides.some(s => s.dataset.caption) ? '' : base);
        count.textContent = `${at + 1}/${slides.length}`;
        slides[(at + 1) % slides.length].querySelector('img').loading = 'eager';
      };
      const step = d => { own = true; g.go(at + d, true); };
      g.querySelector('.prev').onclick = () => step(-1);
      g.querySelector('.nxt').onclick = () => step(1);
      g.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') resting = true; });
      g.addEventListener('pointerleave', () => resting = false);
      g.addEventListener('focusin', () => resting = true);
      g.addEventListener('focusout', () => resting = false);
      g.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); step(d); } });
      const box = g.querySelector('.slides');
      box.addEventListener('touchstart', e => x = e.touches[0].clientX, { passive: true });
      box.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x; if (Math.abs(d) > 40) { e.preventDefault(); step(d < 0 ? 1 : -1); } });
      new IntersectionObserver(e => seen = e.at(-1).isIntersecting, { threshold: .4 }).observe(g);
      const tick = setInterval(() => {
        if (!g.isConnected) return clearInterval(tick);
        const ready = slides[(at + 1) % slides.length].querySelector('img').complete;
        if (seen && ready && !resting && !own && !zoomed.open && !document.hidden) g.go(at + 1);
      }, 3600);
      g.go(0);
    });
  }

  // Enlarged images: the picture grows from its place on the page, and arrows move through the rest.
  const big = zoomed.querySelector('img'), ease = 'cubic-bezier(.2,.7,.2,1)';
  let set = [], here = 0;
  function put(i) {
    here = (i + set.length) % set.length;
    const a = set[here], thumb = a.querySelector('img');
    big.src = a.href; big.alt = thumb.alt;
    const cap = a.dataset.caption || a.closest('figure').querySelector('figcaption:not(.gallery figcaption)')?.textContent || '';
    zoomed.querySelector('.says').textContent = cap;
    zoomed.querySelector('.count').textContent = `${here + 1}/${set.length}`;
    zoomed.querySelector('.steps').hidden = set.length < 2;
  }
  // How to move the enlarged image so that it sits exactly over the small one.
  function over(a) {
    const s = a.querySelector('img').getBoundingClientRect(), b = big.getBoundingClientRect();
    if (!s.width || s.bottom < 0 || s.top > innerHeight) return null;
    const w = big.naturalWidth || s.width, h = big.naturalHeight || s.height, k = Math.min(b.width / w, b.height / h);
    const scale = Math.max(s.width / (w * k), s.height / (h * k));
    return { transform: `translate(${s.x + s.width / 2 - b.x - b.width / 2}px,${s.y + s.height / 2 - b.y - b.height / 2}px) scale(${scale})`, opacity: .2 };
  }
  async function enlarge(a) {
    const scope = overlay.open ? body : main;
    set = [...scope.querySelectorAll('a.zoom')]; put(set.indexOf(a));
    zoomed.showModal();
    await big.decode().catch(() => {});
    zoomed.classList.add('up');
    const from = over(a);
    if (from && !still.matches) big.animate([from, { transform: 'none', opacity: 1 }], { duration: 420, easing: ease });
  }
  async function turn(d) {
    await big.animate({ opacity: 0 }, { duration: still.matches ? 0 : 140, fill: 'forwards' }).finished;
    put(here + d); await big.decode().catch(() => {});
    big.getAnimations().forEach(x => x.cancel());
    big.animate({ opacity: [0, 1] }, { duration: still.matches ? 0 : 260 });
  }
  async function shrink() {
    if (!zoomed.classList.contains('up')) return zoomed.close();
    zoomed.classList.remove('up');
    const a = set[here], g = a.closest('.live');
    if (g) g.go([...g.querySelectorAll('.slides a')].indexOf(a), true);
    const to = over(a) || { opacity: 0 };
    to.opacity = 0;
    await big.animate(to, { duration: still.matches ? 0 : 300, easing: ease, fill: 'forwards' }).finished;
    zoomed.close(); big.getAnimations().forEach(x => x.cancel());
  }
  zoomed.addEventListener('cancel', e => { e.preventDefault(); shrink(); });
  zoomed.addEventListener('click', e => {
    if (e.target.closest('.prev')) turn(-1);
    else if (e.target.closest('.nxt')) turn(1);
    else if (!e.target.closest('.under')) shrink();
  });
  zoomed.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && set.length > 1) turn(d); });
  let sx = null;
  zoomed.addEventListener('touchstart', e => sx = e.touches.length === 1 ? e.touches[0].clientX : null, { passive: true });
  zoomed.addEventListener('touchend', e => { const d = sx === null ? 0 : e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50 && set.length > 1) { e.preventDefault(); turn(d < 0 ? 1 : -1); } });

  const leave = () => steps ? history.go(-steps) : hide();

  document.addEventListener('click', async e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    const zoom = e.target.closest('a.zoom'), link = e.target.closest('a[data-overlay],a[href^="/work/"]:not([data-plain])');
    if (zoomed.open) return;
    if (e.target.closest('.about-toggle')) return focusAbout(!root.classList.contains('on-about'));
    if (about.contains(e.target)) { if (overlay.open) focusAbout(true); return; }
    focusAbout(false);
    if (zoom) {
      e.preventDefault();
      enlarge(zoom);
    } else if (link) {
      // On a project's own page, "next" is a normal link.
      if (!overlay.open && document.querySelector('main .project')) return;
      e.preventDefault();
      if (!overlay.open) opener = link;
      if (await show(link.href)) { steps++; history.pushState({ steps }, '', link.href); }
    } else if (overlay.open && e.target.closest('.overlay .close, .overlay .back')) {
      e.preventDefault(); leave();
    }
  });
  // Pictures that are still loading fade in once they arrive, instead of appearing with a jolt.
  function arrive(root) {
    if (still.matches) return;
    root.querySelectorAll('main img, .overlay-body img, .project img').forEach(i => {
      if (i.complete || i.closest('.slides') || i.classList.contains('peek')) return;
      i.classList.add('wait');
      const done = () => { i.classList.add('came'); i.classList.remove('wait'); };
      i.addEventListener('load', done, { once: true }); i.addEventListener('error', done, { once: true });
    });
  }
  galleries(document); papers(document); arrive(document);
  about.addEventListener('focusin', e => { if (overlay.open && e.target !== aboutBtn) focusAbout(true); });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || zoomed.open) return;
    if (root.classList.contains('on-about')) focusAbout(false);
    else if (overlay.open) leave();
  });
  addEventListener('popstate', async e => {
    if (location.hash && !e.state) return;
    if (zoomed.open) shrink();
    if (e.state && e.state.steps) { steps = e.state.steps; await show(location.href); }
    else if (location.href === homeUrl) hide();
    else location.reload();
  });
})();

// Threads page: strings between connected projects. Drag a project and the ones tied to it follow, then settle.
(() => {
  const map = document.querySelector('.map');
  if (!map) return;
  const NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion:reduce)');
  const svg = map.querySelector('svg'), list = map.querySelector('ul'), rows = new Map();
  const question = document.querySelector('.question'), prompt = question.textContent, buttons = [...document.querySelectorAll('.threads button')];
  const all = document.querySelector('.everything'), small = matchMedia('(max-width:760px)');
  // How each kind of string behaves: 3 is taut, 1 is slack. carry = how much of a pull is passed on.
  const KIND = { 3: { stiff: .42, damp: .84, carry: .5 }, 2: { stiff: .16, damp: .9, carry: .24 }, 1: { stiff: .035, damp: .965, carry: .08 } };
  const make = n => svg.appendChild(document.createElementNS(NS, n));
  map.querySelectorAll('li').forEach(li => {
    const note = li.querySelector('.note');
    rows.set(li.dataset.p, { li, note, text: note.textContent, x: 0, y: 0, vx: 0, vy: 0, links: [] });
  });
  const links = JSON.parse(map.dataset.links).filter(l => rows.has(l.from) && rows.has(l.to));
  links.forEach(l => { l.path = make('path'); l.a = rows.get(l.from); l.b = rows.get(l.to); l.a.links.push(l); l.b.links.push(l); l.s = l.v = 0; l.pull = l.pull || 2; l.kind = KIND[l.pull]; l.path.classList.add('p' + l.pull); });
  // A project with more links gets a bigger dot.
  rows.forEach(r => { r.dot = make('circle'); r.dot.setAttribute('r', 1.8 + r.links.length * .45); const g = document.createElement('i'); g.className = 'grip'; r.li.prepend(g); });
  let left = 0, held = null, running = false, picked = null;

  function measure() {
    left = list.offsetLeft - 9;
    const h = map.clientHeight;
    rows.forEach(r => r.home = list.offsetTop + r.li.offsetTop + r.li.offsetHeight / 2);
    links.forEach(l => l.reach = Math.max(10, (left - 6) * Math.sqrt(Math.abs(l.a.home - l.b.home) / h)));
    paint();
  }
  function paint() {
    rows.forEach(r => {
      r.dot.setAttribute('cx', left + r.x); r.dot.setAttribute('cy', r.home + r.y);
      r.li.style.transform = r.x || r.y ? `translate(${r.x}px,${r.y}px)` : '';
    });
    links.forEach(l => {
      const x1 = left + l.a.x, y1 = l.a.home + l.a.y, x2 = left + l.b.x, y2 = l.b.home + l.b.y;
      if (l.pull === 3) { // pulled straight over a peg
        const px = Math.min(x1, x2) - l.reach - l.s, py = (y1 + y2) / 2, c = 7 / Math.max(14, Math.hypot(px - x1, py - y1));
        l.path.setAttribute('d', `M${x1} ${y1}L${px + (x1 - px) * c} ${py + (y1 - py) * c}Q${px} ${py} ${px + (x2 - px) * c} ${py + (y2 - py) * c}L${x2} ${y2}`);
        return;
      }
      const k = (l.reach + l.s) * 4 / 3, sag = l.pull === 1 ? Math.min(84, 34 + Math.abs(y2 - y1) * .2) + l.s * 1.5 : 0;
      l.path.setAttribute('d', `M${x1} ${y1}C${x1 - k} ${y1 + sag} ${x2 - k} ${y2 + sag} ${x2} ${y2}`);
    });
  }
  function frame() {
    let busy = !!held;
    rows.forEach(r => {
      if (r === held) return;
      let px = 0, py = 0;
      r.links.forEach(l => { const o = l.a === r ? l.b : l.a; if (o === held) { px = o.x * l.kind.carry; py = o.y * l.kind.carry; } });
      r.vx = (r.vx + (px - r.x) * .07) * .86; r.vy = (r.vy + (py - r.y) * .07) * .86;
      r.x += r.vx; r.y += r.vy;
      if (Math.abs(r.vx) + Math.abs(r.vy) + Math.abs(px - r.x) + Math.abs(py - r.y) > .05) busy = true;
      else if (!held) r.x = r.y = r.vx = r.vy = 0;
    });
    links.forEach(l => {
      l.v = (l.v - l.s * l.kind.stiff - (l.a.vx + l.b.vx) * .12) * l.kind.damp; l.s += l.v;
      if (Math.abs(l.v) + Math.abs(l.s) > .05) busy = true; else l.s = l.v = 0;
    });
    paint();
    if (busy) requestAnimationFrame(frame); else running = false;
  }
  function wake() { if (!running) { running = true; requestAnimationFrame(frame); } }
  function pluck(l, by) { if (!still.matches) { l.v += by; wake(); } }

  function light(on, isLink, why) {
    const any = on.size > 0;
    list.classList.toggle('lit', any); svg.classList.toggle('lit', any);
    rows.forEach((r, p) => { r.li.classList.toggle('on', on.has(p)); r.dot.classList.toggle('on', any && on.has(p)); r.note.textContent = why && why[p] || r.text; });
    const only = any && small.matches && (picked || buttons.some(b => b.getAttribute('aria-pressed') === 'true'));
    list.classList.toggle('only', !!only); svg.classList.toggle('only', !!only); all.hidden = !only;
    links.forEach((l, i) => { const yes = any && isLink(l); if (yes && !l.path.classList.contains('on')) pluck(l, i % 2 ? 2.4 : -2.4); l.path.classList.toggle('on', yes); });
  }
  function thread() {
    if (picked) return project(picked);
    const b = buttons.find(b => b.getAttribute('aria-pressed') === 'true');
    question.textContent = b ? b.dataset.question : prompt;
    const on = new Set(b ? b.dataset.projects.split(' ') : []);
    light(on, l => on.has(l.from) && on.has(l.to));
  }
  function project(p) {
    const on = new Set([p]), why = {};
    links.forEach(l => { const o = l.from === p ? l.to : l.to === p ? l.from : null; if (o) { on.add(o); why[o] = l.why; } });
    light(on, l => l.from === p || l.to === p, why);
    if (on.size === 1) question.textContent = 'Not tied to anything. That’s okay.';
    else question.textContent = picked ? 'Tap it again to open it.' : prompt;
  }
  function press(b) {
    picked = null;
    const was = b.getAttribute('aria-pressed') === 'true';
    buttons.forEach(x => x.setAttribute('aria-pressed', x === b && !was));
    thread();
  }
  buttons.forEach(b => b.addEventListener('click', () => press(b)));
  rows.forEach((r, p) => {
    let start = null, moved = false, touch = false;
    r.li.addEventListener('pointerenter', e => e.pointerType === 'mouse' && !held && project(p));
    r.li.addEventListener('focusin', () => project(p));
    r.li.addEventListener('focusout', thread);
    r.li.addEventListener('dragstart', e => e.preventDefault());
    r.li.addEventListener('pointerdown', e => {
      moved = false;
      touch = e.pointerType === 'touch';
      if (e.button) return;
      start = { x: e.clientX - r.x, y: e.clientY - r.y, id: e.pointerId };
    });
    r.li.addEventListener('pointermove', e => {
      if (!start) return;
      const x = e.clientX - start.x, y = e.clientY - start.y;
      const dx = Math.abs(x - r.x), dy = Math.abs(y - r.y);
      // On a phone, sideways pulls the project and up or down scrolls the page.
      if (!held && (touch && !e.target.closest('.grip') ? dx < 8 || dx < dy : dx + dy < 6)) return;
      if (!held) { if (touch && !picked) project(p); held = r; moved = true; r.li.setPointerCapture(start.id); r.li.classList.add('held'); }
      r.vx = x - r.x; r.vy = y - r.y; r.x = x; r.y = y; wake();
    });
    const drop = () => {
      if (held === r) { held = null; r.li.classList.remove('held'); if (still.matches) { rows.forEach(q => q.x = q.y = q.vx = q.vy = 0); links.forEach(l => l.s = l.v = 0); paint(); } else wake(); }
      start = null;
    };
    r.li.addEventListener('pointerup', drop);
    r.li.addEventListener('pointercancel', drop);
    r.li.addEventListener('pointerleave', () => { if (!held) start = null; });
    r.li.addEventListener('click', e => { 
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; }
      if (!touch || !small.matches) return;
      if (picked !== p) { // first tap shows what it is tied to
        e.preventDefault(); e.stopPropagation();
        buttons.forEach(b => b.setAttribute('aria-pressed', false));
        picked = p; project(p); top();
      } else if (!e.target.closest('a')) r.li.querySelector('a').click();
    }, true);
  });
  const top = () => { const y = document.querySelector('.threads').getBoundingClientRect().top; if (y < 0) scrollBy({ top: y, behavior: still.matches ? 'auto' : 'smooth' }); };
  all.addEventListener('click', () => { picked = null; buttons.forEach(b => b.setAttribute('aria-pressed', false)); thread(); });
  list.addEventListener('pointerleave', () => { if (!held) thread(); });
  // Slack strings swing when the page scrolls.
  let was = scrollY;
  addEventListener('scroll', () => { const by = Math.max(-30, Math.min(30, scrollY - was)); was = scrollY; if (!still.matches) { links.forEach(l => { if (l.pull < 3) l.v += by * (l.pull === 1 ? .05 : .02); }); wake(); } }, { passive: true });
  new ResizeObserver(measure).observe(map);
  const start = buttons.find(b => '#' + b.id === location.hash);
  if (start) press(start);
})();

// Deep dives: the plumb line gets longer as you read down.
{
const root = document.documentElement, plumb = document.querySelector('.plumb');
if (plumb) {
  let due = 0;
  const measure = () => { due = 0; plumb.style.setProperty('--down', Math.min(1, scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4)); };
  addEventListener('scroll', () => due ||= requestAnimationFrame(measure), { passive: true });
  addEventListener('resize', measure); measure();
}
}

// Gradient text: line every link up with one gradient as wide as the window.
if (document.documentElement.classList.contains('gradient')) {
  let due = 0;
  const line = () => { due = 0; const all = [...document.querySelectorAll('a,.card h2,.threads button,.everything')], left = all.map(e => e.getBoundingClientRect().left); all.forEach((e, i) => e.style.setProperty('--gx', -Math.round(left[i]) + 'px')); };
  const soon = () => due ||= requestAnimationFrame(line);
  line(); soon(); addEventListener('load', soon); addEventListener('resize', soon);
  if (document.fonts) document.fonts.ready.then(soon);
  new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
}
