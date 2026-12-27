// Turns the line drawing of a model (section kind "model") into the model itself, once someone asks for it.
// The viewer is Google's <model-viewer>, kept in assets/vendor. The words are in the page, the places in _data/models.
const still = matchMedia('(prefers-reduced-motion:reduce)');
const deg = Math.PI / 180, metres = v => v.map(n => n.toFixed(4) + 'm').join(' ');

export async function open(fig) {
  const { src, viewer, decoder, m } = JSON.parse(fig.querySelector('script').textContent);
  const stage = fig.querySelector('.stage'), start = fig.querySelector('.start'), tools = fig.querySelector('.tools p');
  const says = fig.querySelector('[role=status]'), word = start.querySelector('span'), first = word.textContent;
  const apart = tools.querySelector('.apart'), home = tools.querySelector('.home'), notes = [...fig.querySelectorAll('details')];
  start.disabled = true; word.textContent = 'loading'; says.textContent = 'Loading the model';

  const mv = document.createElement('model-viewer');
  try {
    self.ModelViewerElement = Object.assign(self.ModelViewerElement || {}, { meshoptDecoderLocation: new URL(decoder, location.href).href, minimumRenderScale: .6 });
    await import(new URL(viewer, location.href).href);
    const orbit = c => `${c.theta ?? c[0]}deg ${c.phi ?? c[1]}deg ${m.camera.radius}m`;
    for (const [k, v] of Object.entries({
      src, alt: stage.querySelector('img').alt, 'camera-controls': '', 'touch-action': 'pan-y', 'interaction-prompt': 'none', 'disable-tap': '', 'disable-pan': '', loading: 'eager',
      'shadow-intensity': '.35', 'shadow-softness': '1', exposure: '.95', 'tone-mapping': 'neutral', 'interpolation-decay': '60',
      'min-field-of-view': '1deg', 'max-field-of-view': '60deg', 'min-camera-orbit': `auto 25deg ${m.camera.radius}m`, 'max-camera-orbit': `auto 98deg ${m.camera.radius}m`,
      'camera-orbit': orbit(m.camera), 'camera-target': metres(m.camera.target), 'field-of-view': m.camera.fov + 'deg',
    })) mv.setAttribute(k, v);
    mv.append(Object.assign(document.createElement('div'), { slot: 'progress-bar' }));
    mv.addEventListener('progress', e => { const p = Math.round(e.detail.totalProgress * 100); if (start.isConnected && p < 100) word.textContent = `loading ${p}%`; });

    // The numbers, as buttons that sit on the model.
    const dots = new Map();
    notes.forEach((d, i) => {
      const p = m.points.find(p => p.at === d.dataset.at), b = document.createElement('button');
      b.type = 'button'; b.className = 'dot'; b.slot = 'hotspot-' + p.at; b.dataset.position = metres(p.position); b.dataset.normal = p.normal.join(' '); b.dataset.visibilityAttribute = 'visible';
      b.innerHTML = `<i>${i + 1}</i>`; b.setAttribute('aria-label', `${i + 1}, ${d.querySelector('summary').textContent.replace(/^\s*\d+/, '').trim()}`); b.setAttribute('aria-expanded', d.open);
      b.onclick = () => { d.open = !d.open; }; dots.set(d, b); mv.append(b);
    });
    const loaded = new Promise((ok, no) => { mv.addEventListener('load', ok, { once: true }); mv.addEventListener('error', no, { once: true }); });
    stage.prepend(mv); await loaded;

    // <model-viewer> widens the angle for tall windows. Undo that, so that the first frame lies exactly on the drawing.
    const wide = Math.tan(mv.getFieldOfView() * deg / 2) / Math.tan(m.camera.fov * deg / 2), lens = f => 2 * Math.atan(Math.tan(f * deg / 2) / wide) / deg + 'deg';
    mv.minFieldOfView = lens(2); mv.maxFieldOfView = lens(m.apart.fov * 1.12); mv.fieldOfView = lens(m.camera.fov);
    mv.animationName = 'apart'; await mv.updateComplete; mv.play({ repetitions: 1 }); mv.pause(); mv.currentTime = 0; mv.jumpCameraToGoal();

    let open = 0, way = 0, run = 0; // open: 0 whole, 1 apart
    const ease = x => x * x * x * (x * (6 * x - 15) + 10), shown = () => notes.find(d => d.open);
    const placed = (p, t) => { const [a, b] = p.when, k = ease(Math.min(1, Math.max(0, (t - a) / (b - a)))); return p.position.map((v, i) => v + p.move[i] * k); };
    function look(c, at, fov) {
      mv.interpolationDecay = 170; // unhurried when it moves by itself, close to the hand when someone drags
      mv.cameraTarget = metres(at); mv.cameraOrbit = orbit(c); mv.fieldOfView = lens(fov);
      if (still.matches) mv.updateComplete.then(() => mv.jumpCameraToGoal());
    }
    function go() {
      const d = shown(), p = d && m.points.find(p => p.at === d.dataset.at), all = way ? m.apart : m.camera;
      dots.forEach((b, n) => b.setAttribute('aria-expanded', n === d));
      if (p) look(p.orbit, placed(p, way).map((v, i) => v + p.aim[i]), p.fov * (way ? 1.5 : 1)); else look(all, all.target, all.fov);
    }
    function pose(t) {
      open = t; mv.currentTime = Math.min(t, .9999) * mv.duration;
      m.points.forEach(p => mv.updateHotspot({ name: 'hotspot-' + p.at, position: metres(placed(p, t)), normal: p.normal.join(' ') }));
    }
    apart.onclick = () => {
      way = way ? 0 : 1; apart.setAttribute('aria-pressed', !!way); apart.textContent = way ? 'put it back' : 'take it apart';
      cancelAnimationFrame(run); go();
      if (still.matches) return pose(way);
      let last = performance.now();
      const step = now => { if (!mv.isConnected) return; const by = Math.min(100, now - last) / 1000 / m.seconds; last = now; pose(way ? Math.min(1, open + by) : Math.max(0, open - by)); if (open !== way) run = requestAnimationFrame(step); };
      run = requestAnimationFrame(step);
    };
    home.onclick = () => { const d = shown(); if (d) d.open = false; else go(); };
    notes.forEach(d => d.addEventListener('toggle', () => { if (d.open) notes.forEach(o => { if (o !== d) o.open = false; }); go(); }));
    mv.addEventListener('pointerdown', e => { if (!e.target.closest('.dot')) mv.interpolationDecay = 60; });
    // The wheel scrolls the page, as everywhere else. With ctrl, or a pinch on a trackpad, it zooms.
    stage.addEventListener('wheel', e => { if (!e.ctrlKey) e.stopPropagation(); else mv.interpolationDecay = 60; }, { capture: true, passive: true });

    await new Promise(r => setTimeout(r, 120));
    const held = document.activeElement === start || document.activeElement === document.body; // a disabled button loses the focus
    stage.classList.add('on'); start.hidden = true; tools.hidden = false; says.textContent = 'The model is ready';
    if (held) apart.focus({ preventScroll: true });
    if (shown()) go();
  } catch (e) {
    mv.remove(); start.disabled = false; word.textContent = first; says.textContent = 'The model could not be loaded here';
    start.querySelector('small').textContent = 'did not load, try again';
  }
}
