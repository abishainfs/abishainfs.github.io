// Opens projects in an overlay, lets About be brought forward, runs galleries and enlarges images.
// Without this file every link still works as an ordinary page.
(() => {
  const root = document.documentElement, main = document.querySelector('main'), about = document.getElementById('about');
  const overlay = document.getElementById('overlay'), body = overlay.querySelector('.overlay-body');
  const zoomed = document.getElementById('zoomed'), aboutBtn = document.querySelector('.about-toggle');
  const homeTitle = document.title, homeUrl = location.href, narrow = matchMedia('(max-width:760px)');
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  let steps = 0, opener = null, timer = 0; // steps: overlay pages added to the browser history

  function focusAbout(on) { if (!about) return; // a page that stands alone has no about column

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
      galleries(body); papers(body); reels(body); orders(body); rooms(body); locks(body); window.stories?.(body); window.dwgs?.(body); window.machines?.(body); window.clips?.(body); arrive(body);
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
      // The first time it comes into view, the paper slides a little and back, to show that it moves.
      let touched = still.matches;
      ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(t => p.addEventListener(t, () => touched = true, { passive: true }));
      const peek = new IntersectionObserver(e => {
        if (!e.at(-1).isIntersecting) return;
        peek.disconnect();
        setTimeout(() => { if (touched || p.scrollLeft > 4) return; p.scrollTo({ left: 110, behavior: 'smooth' }); setTimeout(() => { if (!touched) p.scrollTo({ left: 0, behavior: 'smooth' }); }, 900); }, 500);
      }, { threshold: .7 });
      peek.observe(p);
      p.addEventListener('pointerup', drop); p.addEventListener('pointercancel', drop);
    });
  }
  // One strip of pictures: swipe, or use the arrows.
  function reels(root) {
    root.querySelectorAll('.reel').forEach(g => {
      const run = g.querySelector('.run'), prev = g.querySelector('.prev'), nxt = g.querySelector('.nxt');
      const go = d => run.scrollBy({ left: d * run.clientWidth * .8, behavior: still.matches ? 'auto' : 'smooth' });
      const ends = () => { prev.disabled = run.scrollLeft < 4; nxt.disabled = run.scrollLeft > run.scrollWidth - run.clientWidth - 4; };
      prev.onclick = () => go(-1); nxt.onclick = () => go(1);
      run.addEventListener('scroll', ends, { passive: true }); new ResizeObserver(ends).observe(run);
    });
  }
  // One enquiry on the Casegoods page. Scrolling draws a thread from each phrase, through one person, to the team that needed it.
  function orders(root) {
    root.querySelectorAll('.order').forEach(box => {
      if (still.matches) return;
      const stage = box.querySelector('.stage'), svg = box.querySelector('.strings'), me = box.querySelector('.me');
      const rows = [...box.querySelectorAll('.row[data-from]')], late = [...box.querySelectorAll('.row:not([data-from])')], sketch = box.querySelector('.sketch'), drops = [...sketch.querySelectorAll('.drop')], sizes = sketch.querySelectorAll('.size,text'), said = sketch.querySelectorAll('.agreed'), says = [...box.querySelectorAll('.says li')], reply = box.querySelectorAll('.reply'), told = [...box.querySelector('.client').children].filter(e => e !== sketch);
      const NS = 'http://www.w3.org/2000/svg', add = (n, c) => { const e = document.createElementNS(NS, n); if (c) e.setAttribute('class', c); svg.append(e); return e; };
      box.classList.add('runs');
      const post = add('path', 'post');
      const known = rows.filter(r => !r.dataset.ask), asked = rows.filter(r => r.dataset.ask);
      const threads = rows.map(r => {
        const ask = !!r.dataset.ask, i = (ask ? asked : known).indexOf(r), n = (ask ? asked : known).length;
        return { r, ask, from: box.querySelector(`[data-p="${r.dataset.from}"]`), path: add('path', ask ? 'ask' : ''), dot: add('circle', ask ? 'ask' : ''),
          at: ask ? .56 + i / n * .13 : .1 + i / n * .32, last: r.querySelector('.set'), open: r.querySelector('.open') };
      });
      const ease = (v, a, b) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
      function measure() {
        const s = stage.getBoundingClientRect(), one = narrow.matches;
        if (!s.width) return;
        const c = box.querySelector('.client').getBoundingClientRect(), t = box.querySelector('.teams').getBoundingClientRect();
        const x = one ? 0 : (c.right + t.left) / 2 - s.left, y = one ? (c.bottom + t.top) / 2 - s.top : 0;
        const order = threads.map(k => { const q = [...k.from.getClientRects()]; return { k, q: one ? q[0] : q.at(-1), w: k.r.getBoundingClientRect() }; });
        const gap = one ? 2.3 : 15, mid = (t.top + t.bottom) / 2 - s.top;
        order.forEach(({ k, q, w }, i) => {
          const ay = q.bottom - s.top - (one ? 0 : 1) + (i % 3) * (one ? 1.2 : 2), by = w.top + w.height / 2 - s.top;
          if (one) {
            const m = 2 + i * gap, a = q.right - s.left, b = w.left - s.left + 9;
            k.d = `M${a} ${ay}H${m + 8}Q${m} ${ay} ${m} ${ay + 8}V${by - 8}Q${m} ${by} ${m + 8} ${by}H${b}`;
            k.dot.setAttribute('cx', m); k.dot.setAttribute('cy', y);
          } else {
            const a = q.left - s.left, e = c.right - s.left + 6, m = mid + (i - (order.length - 1) / 2) * gap, b = w.left - s.left + 26, h = (x - e) * .55;
            k.d = `M${a} ${ay}H${e}C${e + h} ${ay} ${x - h} ${m} ${x} ${m}C${x + h} ${m} ${t.left - s.left - h * .4} ${by} ${t.left - s.left} ${by}H${b}`;
            k.dot.setAttribute('cx', x); k.dot.setAttribute('cy', m);
          }
          k.dot.setAttribute('r', one ? 1.9 : 2.6);
          k.path.setAttribute('d', k.d); k.len = k.path.getTotalLength(); k.path.style.strokeDasharray = k.len;
        });
        const half = order.length * gap / 2 + 8;
        post.setAttribute('d', one ? `M-3 ${y}H${order.length * gap + 6}` : `M${x} ${mid - half}V${mid + half}`);
        me.style.left = (one ? order.length * gap + 36 : x) + 'px'; me.style.top = (one ? y - 11 : mid - half - 28) + 'px';
        me.style.whiteSpace = 'nowrap';
      }
      let v = -1, due = 0;
      function draw(all) {
        const p = all / .62; // the threads take the first part, the drawing for the client the rest
        threads.forEach(k => {
          const on = ease(p, k.at, k.at + .12), back = ease(p, .76, .84);
          // What was known runs from the client. What was missing runs back to them.
          k.path.style.strokeDashoffset = k.ask ? -k.len * (1 - on) : k.len * (1 - on);
          k.path.style.visibility = on > .002 ? '' : 'hidden';
          k.dot.style.opacity = ease(on, .4, .6);
          if (k.ask) { k.open.style.opacity = ease(p, .46, .53) * (1 - back); k.last.style.opacity = back; }
          else k.last.style.opacity = ease(on, .75, 1);
        });
        stage.style.setProperty('--faded', (ease(p, .1, .3) * 100).toFixed(0) + '%');
        reply.forEach(e => e.style.opacity = ease(p, .68, .76));
        const gone = ease(all, .6, .65), yes = ease(all, .87, .91);
        told.forEach(e => { if (gone || !e.classList.contains('reply')) e.style.opacity = 1 - gone; });
        svg.style.opacity = me.style.opacity = 1 - gone;
        sketch.style.opacity = ease(all, .64, .67); sketch.style.visibility = all > .64 ? 'visible' : 'hidden';
        drops.forEach(l => { const a = .66 + l.dataset.at * .145, on = ease(all, a, a + .022); l.style.opacity = Math.min(1, on * 2); l.style.transform = `translateY(${((on - 1) * 46).toFixed(1)}px)`; }); // the shelf is put together from the feet up
        sizes.forEach((l, i) => l.style.opacity = ease(all, .82 + i * .003, .845 + i * .003));
        said.forEach(e => e.style.opacity = yes);
        late.forEach(e => { e.querySelector('.open').style.opacity = ease(all, .64, .68) * (1 - yes); e.querySelector('.set').style.opacity = yes; });
        const stop = [0, .13, .48, .97, 1.4, 9];
        says.forEach((e, i) => e.style.opacity = (i ? ease(p, stop[i], stop[i] + .035) : 1) * (1 - ease(p, stop[i + 1] - .035, stop[i + 1])));
      }
      const top = () => parseFloat(getComputedStyle(stage).top) || 0;
      const want = () => { const b = box.getBoundingClientRect(); return Math.max(0, Math.min(1, (top() - b.top) / Math.max(1, b.height - stage.offsetHeight))); };
      function step() {
        due = 0;
        if (!box.isConnected) { off(); return; }
        const w = want(); v = v < 0 ? w : v + (w - v) * .16;
        if (Math.abs(w - v) < .0008) v = w;
        draw(v);
        if (v !== w) due = requestAnimationFrame(step);
      }
      const wake = () => due ||= requestAnimationFrame(step);
      const again = () => { measure(); wake(); };
      const watch = new ResizeObserver(again);
      const off = () => { watch.disconnect(); removeEventListener('scroll', wake, true); };
      addEventListener('scroll', wake, { passive: true, capture: true });
      watch.observe(stage); measure(); wake();
      if (document.fonts) document.fonts.ready.then(again);
    });
  }
  // Galleries: a slow cross-fade that rests while you point at it, and stops for good once you use the arrows.
  // A page behind a password. What's in assets/locked/ is encrypted, so the password never leaves the browser (see tools/lock.py).
  function locks(root) {
    root.querySelectorAll('form[data-lock]').forEach(f => {
      const name = f.dataset.lock, note = f.querySelector('[role=status]'), input = f.querySelector('input'), button = f.querySelector('button');
      async function open(word, quiet) {
        button.disabled = true; note.textContent = quiet ? '' : 'Opening…';
        try {
          const res = await fetch(`/assets/locked/${name}.bin`); if (!res.ok) throw new Error('fetch');
          const raw = new Uint8Array(await res.arrayBuffer()), s = crypto.subtle;
          const base = await s.importKey('raw', new TextEncoder().encode(word.trim().toLowerCase()), 'PBKDF2', false, ['deriveKey']);
          const key = await s.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: raw.slice(0, 16), iterations: 600000 }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
          const data = new Uint8Array(await s.decrypt({ name: 'AES-GCM', iv: raw.slice(16, 28) }, key, raw.slice(28)));
          const n = new DataView(data.buffer).getUint32(0), head = JSON.parse(new TextDecoder().decode(data.slice(4, 4 + n))), at = {};
          let o = 4 + n; head.files.forEach(x => { at[x.path] = URL.createObjectURL(new Blob([data.slice(o, o + x.size)], { type: x.type })); o += x.size; });
          const box = f.parentNode; if (!box) return;
          const t = document.createElement('template'); t.innerHTML = head.pages[f.dataset.page];
          t.content.querySelectorAll('[data-href]').forEach(a => a.href = at[a.dataset.href]);
          t.content.querySelectorAll('[data-src]').forEach(i => { i.src = at[i.dataset.src]; i.removeAttribute('loading'); });
          t.content.querySelectorAll('[data-file]').forEach(x => x.dataset.lines = at[x.dataset.file]);
          box.replaceChildren(t.content); galleries(box); papers(box); window.dwgs?.(box);
          try { sessionStorage.setItem('lock-' + name, word); } catch {}
          if (!quiet) { const first = box.querySelector('a.zoom'); first?.focus({ preventScroll: true }); }
        } catch (e) {
          button.disabled = false; if (quiet) return;
          note.textContent = e.message === 'fetch' ? 'It didn’t load. Please try again.' : 'That’s not it. Try once more?'; input.select();
        }
      }
      f.addEventListener('submit', e => { e.preventDefault(); if (input.value.trim()) open(input.value); });
      let kept; try { kept = sessionStorage.getItem('lock-' + name); } catch {}
      if (kept) open(kept, true);
    });
  }

  // The pencil drawing: the piece under the pointer gets darker, a click goes to its text.
  function rooms(root) {
    root.querySelectorAll('.room').forEach(r => {
      const links = [...r.querySelectorAll('ul a')], layers = [...r.querySelectorAll('.layer')], ids = a => a.dataset.layers.split(' ');
      const light = a => {
        r.classList.toggle('on', !!a);
        links.forEach(l => l.classList.toggle('lit', l === a));
        [...layers, ...r.querySelectorAll('.desk path')].forEach(l => l.classList.toggle('lit', !!a && ids(a).includes(l.dataset.id)));
      };
      const of = t => t.dataset?.id && links.find(a => ids(a).includes(t.dataset.id));
      r.querySelector('svg').addEventListener('pointerover', e => { if (e.pointerType === 'mouse') light(of(e.target)); });
      r.querySelector('svg').addEventListener('pointerleave', () => light());
      r.querySelector('svg').addEventListener('click', e => of(e.target)?.click());
      links.forEach(a => {
        a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') light(a); });
        a.addEventListener('pointerleave', () => light());
        a.addEventListener('focus', () => { if (a.matches(':focus-visible')) light(a); }); a.addEventListener('blur', () => light());
        const to = a.getAttribute('href');
        if (to[0] === '#') a.addEventListener('click', e => {
          e.preventDefault(); const at = r.parentNode.querySelector(to); if (!at) return;
          at.tabIndex = -1; at.focus({ preventScroll: true });
          at.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        });
      });
      const w = r.querySelector('.wide-paper'); if (w.scrollWidth > w.clientWidth) w.scrollLeft = (w.scrollWidth - w.clientWidth) * .42;
    });
  }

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
  const big = new Image(), ease = 'cubic-bezier(.2,.7,.2,1)';
  zoomed.prepend(big);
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
    const was = root.style.overflow; root.style.overflow = 'hidden'; // the page behind stays where it is
    zoomed.addEventListener('close', () => { if (!overlay.open) root.style.overflow = was; }, { once: true });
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

  // Clicking around inside a live prototype adds to the browser history too, so counting steps back would no longer be right.
  const leave = () => {
    if (steps && body.querySelector('iframe[data-used]')) { hide(); history.pushState(null, '', homeUrl); }
    else if (steps) history.go(-steps); else hide();
  };
  // A working prototype in a phone frame. It only loads once someone asks for it.
  function start(a) {
    const f = document.createElement('iframe');
    f.src = a.dataset.embed || a.href; f.title = a.dataset.live + ', a working prototype'; f.dataset.used = '';
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');
    const box = document.createElement('div'); box.className = 'handset on'; box.append(f);
    // `screen` and `edge`: how wide the screen of the prototype is, and the empty border its player leaves around it, which is cut off.
    const wide = +a.dataset.screen || 390, edge = +a.dataset.edge || 0;
    if (a.dataset.screen) { f.style.width = wide + 2 * edge + 'px'; f.style.height = Math.round(wide * 844 / 390) + 2 * edge + 'px'; }
    const fit = () => { const s = box.clientWidth / wide; f.style.transform = `translate(${-edge * s}px,${-edge * s}px) scale(${s})`; };
    new ResizeObserver(fit).observe(box);
    box.style.backgroundImage = `url("${a.querySelector('img').currentSrc}")`; // stays behind until the page has loaded
    a.replaceWith(box); fit(); f.focus({ preventScroll: true });
  }

  // The CV can open in the about column, so that the work stays where it is. On a phone it is always a page.
  async function beside(a) {
    const was = about.querySelector('.beside');
    if (was) { was.remove(); a.removeAttribute('aria-expanded'); return; }
    try {
      const sheet = new DOMParser().parseFromString(await (await fetch(a.href)).text(), 'text/html').querySelector('.sheet');
      if (!sheet || about.querySelector('.beside')) return;
      const box = document.createElement('div'); box.className = 'beside';
      box.innerHTML = `<p class="bar"><a class="small" href="${a.getAttribute('href')}">open as a page</a><button type="button" class="shut" aria-label="Close the CV" title="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 2.5l11 11M13.5 2.5l-11 11"/></svg></button></p>`;
      box.querySelector('button').onclick = () => { box.remove(); a.removeAttribute('aria-expanded'); a.focus({ preventScroll: true }); };
      box.append(sheet); about.append(box); a.setAttribute('aria-expanded', 'true');
      box.scrollIntoView({ block: 'nearest' }); about.scrollTo({ top: box.offsetTop - 90, behavior: still.matches ? 'auto' : 'smooth' });
    } catch { location.href = a.href; }
  }

  document.addEventListener('click', async e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    const zoom = e.target.closest('a.zoom'), link = e.target.closest('a[data-overlay],a[href^="/work/"]:not([data-plain])');
    if (zoomed.open) return;
    const live = e.target.closest('a[data-live]');
    if (live && !narrow.matches) { e.preventDefault(); return start(live); }
    const drawing = e.target.closest('.stage:not(.on)'), three = drawing ? drawing.parentNode.querySelector('.start') : e.target.closest('.start[data-start]'); // a 3D model: nothing of it loads before this
    if (three) { if (three.disabled) return; three.disabled = true; import(three.dataset.start).then(m => m.open(three.closest('.model'))).catch(() => { three.disabled = false; }); return; }
    if (e.target.closest('.about-toggle')) return focusAbout(!root.classList.contains('on-about'));
    const cv = e.target.closest('.about nav a[href$="/cv/"]');
    if (cv && !narrow.matches && root.classList.contains('cv-side') && !document.querySelector('main .sheet')) { e.preventDefault(); if (overlay.open) focusAbout(true); return beside(cv); }
    if (about?.contains(e.target) && !link) { if (overlay.open) focusAbout(true); return; } // projects named in the about column open on top, like everywhere else
    focusAbout(false);
    if (zoom) {
      e.preventDefault();
      enlarge(zoom);
    } else if (link) {
      // On a project's own page, "next" is a normal link.
      if (!overlay.open && document.querySelector('main .project')) return;
      e.preventDefault();
      if (!overlay.open) opener = link;
      // "Next" takes the place of the project you were in, so that one step back closes it. A link inside a text can be stepped back from.
      const on = overlay.open && steps && link.closest('.next');
      if (await show(link.href)) { if (!on) steps++; history[on ? 'replaceState' : 'pushState']({ steps }, '', link.href); }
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
  galleries(document); papers(document); reels(document); orders(document); rooms(document); locks(document); window.stories?.(document); window.dwgs?.(document); window.machines?.(document); arrive(document);
  about?.addEventListener('focusin', e => { if (overlay.open && e.target !== aboutBtn) focusAbout(true); });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || zoomed.open || document.querySelector('.reader')) return;
    if (root.classList.contains('on-about')) focusAbout(false);
    else if (overlay.open) leave();
  });
  let ignore = false;
  const bare = u => u.split('#')[0];
  addEventListener('popstate', async e => {
    if (ignore) { ignore = false; return; }
    if (zoomed.open) { shrink(); ignore = true; history.forward(); return; } // back only closes the picture, and the project stays
    if (e.state && e.state.steps) { steps = e.state.steps; await show(location.href); }
    else if (overlay.open && bare(location.href) === bare(homeUrl)) hide();
    else if (location.hash) return;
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
    if (on.size === 1) question.textContent = 'This one isn’t tied to anything, and that’s okay.';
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
if (document.documentElement.classList.contains('hue-shift') || document.querySelector('.switches')) {
  let due = 0;
  const line = () => { due = 0; const all = [...document.querySelectorAll('a,.card h2,.threads button,.everything')], left = all.map(e => e.getBoundingClientRect().left); all.forEach((e, i) => e.style.setProperty('--gx', -Math.round(left[i]) + 'px')); };
  const soon = () => due ||= requestAnimationFrame(line);
  line(); soon(); addEventListener('load', soon); addEventListener('resize', soon);
  if (document.fonts) document.fonts.ready.then(soon);
  new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
}

// The small switches at the bottom of the page. The choice is remembered in this browser only.
{
const root = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)');
const mark = () => document.querySelectorAll('.switches button').forEach(b => b.setAttribute('aria-pressed', b.dataset.set.split(' ').every(c => root.classList.contains(c))));
document.querySelectorAll('.switches button').forEach(b => b.addEventListener('click', () => {
  const sets = b.dataset.set.split(' ');
  const change = () => {
    const at = b.getBoundingClientRect().top;
    sets.forEach(set => {
      [...root.classList].filter(c => c.startsWith(set.split('-')[0] + '-')).forEach(c => root.classList.remove(c));
      root.classList.add(set);
    });
    const tab = sets.find(s => s.startsWith('icon-')), icon = document.getElementById('icon');
    if (tab) icon.href = icon.href.replace(/[a-z]+\.png/, tab.slice(5) + '.png');
    mark(); dispatchEvent(new Event('resize'));
    const hold = () => scrollBy({ top: b.getBoundingClientRect().top - at, behavior: 'instant' }); // the switch stays under your finger
    hold(); document.fonts?.ready.then(hold);
  };
  try { const kept = JSON.parse(localStorage.look || '{}'); sets.forEach(set => kept[set.split('-')[0]] = set); localStorage.look = JSON.stringify(kept); } catch {}
  if (!document.startViewTransition || still.matches) return change();
  root.classList.add('swap'); document.startViewTransition(change).finished.finally(() => root.classList.remove('swap'));
}));
mark();
const drawer = document.querySelector('.switches'); // stays open from page to page, so that looks can be compared
if (drawer) {
  try { drawer.open = sessionStorage.drawer === '1'; } catch {}
  drawer.addEventListener('toggle', () => { try { sessionStorage.drawer = drawer.open ? '1' : ''; } catch {} });
}
}

// All work: the small picture under the about text is only fetched when a row is pointed at.
if (matchMedia('(hover:hover) and (min-width:761px) and (min-height:761px)').matches) document.querySelectorAll('.index [data-peek]').forEach(r => r.addEventListener('pointerenter', () => {
  const i = new Image(); i.className = 'peek'; i.alt = ''; i.src = r.dataset.peek;
  i.decode().catch(() => {}).then(() => { r.append(i); i.getBoundingClientRect(); i.classList.add('in'); });
}, { once: true }));
// A film: a still until somebody presses play, and only then the player from Vimeo.
document.addEventListener('click', e => {
  const a = e.target.closest('[data-film]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  const f = document.createElement('iframe');
  f.src = `https://player.vimeo.com/video/${a.dataset.film}?autoplay=1&dnt=1&title=0&byline=0&portrait=0&color=8555f4`;
  f.title = a.getAttribute('aria-label').replace(/^Play /, ''); f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true;
  a.replaceWith(f); f.focus();
});
// The shelf of publications: show one kind.
document.addEventListener('click', e => {
  const b = e.target.closest('[data-shelf]'); if (!b) return;
  const box = b.closest('.shelf'), want = b.dataset.shelf;
  box.querySelectorAll('[data-shelf]').forEach(o => o.setAttribute('aria-pressed', o === b));
  box.querySelectorAll('.book').forEach(k => k.hidden = want !== 'all' && k.dataset.kind !== want);
});
// Short silent clips play only while they can be seen, and not at all for people who prefer less motion.
{
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  window.clips = root => root.querySelectorAll('.clip video').forEach(v => {
    if (still.matches) { v.controls = true; return; }
    new IntersectionObserver(e => e.at(-1).isIntersecting ? v.play().catch(() => v.controls = true) : v.pause(), { threshold: .35 }).observe(v);
  });
  window.clips(document);
}

// A booklet on Drive (or a PDF kept here) opens in a window on top of the page. On a phone, a PDF kept here is opened by the phone itself.
document.addEventListener('click', e => {
  const a = e.target.closest('a[href*="drive.google.com/file/d/"],a[href$=".pdf"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.closest('.reader')) return;
  const drive = a.href.includes('drive.google.com');
  if (!drive && !matchMedia('(min-width:761px) and (hover:hover)').matches) return;
  e.preventDefault();
  const name = (a.closest('.book') && ['b', '.quiet'].map(q => a.closest('.book').querySelector(q).textContent.replace(', PDF', '')).join(', ')) || a.closest('li')?.querySelector('a').textContent || a.textContent;
  const d = document.createElement('dialog'); d.className = 'reader'; d.setAttribute('aria-label', name);
  d.innerHTML = '<p class="bar"><b></b><a class="small"></a><button type="button" aria-label="Close" title="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 2.5l11 11M13.5 2.5l-11 11"/></svg></button></p><iframe allow="fullscreen" allowfullscreen></iframe>';
  d.querySelector('b').textContent = name;
  const out = d.querySelector('a'); out.href = a.href; out.target = '_blank'; out.rel = 'noopener'; out.textContent = drive ? 'open in Drive' : 'open the PDF';
  const page = d.querySelector('iframe'); page.title = name; page.src = drive ? a.href.replace(/\/view.*/, '/preview') : a.href;
  d.querySelector('button').onclick = () => d.close();
  d.addEventListener('click', x => { if (x.target === d) d.close(); });
  const was = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
  d.addEventListener('close', () => { d.remove(); document.documentElement.style.overflow = was; a.focus({ preventScroll: true }); });
  document.body.append(d); d.showModal();
});

// Links that leave the site open in a new tab, also his notes. Set at the moment of the click, so that it works for whatever the overlay brings in.
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href]');
  if (a && /^https?:$/.test(a.protocol) && a.host !== location.host && !a.target) { a.target = '_blank'; a.rel = 'noopener'; }
}, true);
