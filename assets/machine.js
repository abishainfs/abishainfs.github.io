// Welcome to the Machine (section kind "machine"): the factory is dark, a lamp follows the pointer, and five switches send water down the hoses that are already in the drawing. Words and places are in _data/machine.yml.
(() => {
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  window.machines = root => root.querySelectorAll('.machine:not(.runs)').forEach(box => {
    const floor = box.querySelector('.floor'), dark = box.querySelector('.dark'), says = box.querySelector('.says p'), lights = box.querySelector('.lights'), all = [...box.querySelectorAll('.switch')], slips = [...box.querySelectorAll('.slips figure')], hoses = [...box.querySelectorAll('path')];
    box.classList.add('runs', 'off');
    let at = { x: 12, y: 30, r: 15 }, to = { ...at }, due = 0, seen = false, held = false, idle = 0, t0 = 0;
    const done = new Set(), size = () => innerWidth <= 760 ? 24 : 15;
    const paint = now => {
      due = 0; if (!box.isConnected) return;
      t0 ||= now; const drift = held || still.matches ? 0 : 1, s = (now - t0) / 1000;
      const x = to.x + drift * Math.sin(s * .55) * 5, y = to.y + drift * Math.sin(s * .83) * 4;
      at.x += (x - at.x) * .09; at.y += (y - at.y) * .09; at.r += (to.r - at.r) * .06;
      dark.style.setProperty('--x', at.x.toFixed(2) + '%'); dark.style.setProperty('--y', at.y.toFixed(2) + '%'); dark.style.setProperty('--r', (at.r * floor.clientWidth / 100).toFixed(1) + 'px');
      if (seen && box.classList.contains('off') && (!still.matches || Math.abs(x - at.x) + Math.abs(y - at.y) + Math.abs(to.r - at.r) > .05)) wake();
    };
    const wake = () => { due ||= requestAnimationFrame(paint); };
    // If you stand still for too long, it takes some of the light away.
    const busy = () => { clearTimeout(idle); to.r = size(); if (!still.matches) idle = setTimeout(() => { if (!seen || !box.classList.contains('off')) return; to.r = size() * .55; if (done.size < all.length) says.textContent = box.dataset.idle; }, 14000); };
    const move = e => { const r = floor.getBoundingClientRect(); held = true; to.x = (e.clientX - r.left) / r.width * 100; to.y = (e.clientY - r.top) / r.height * 100; busy(); wake(); };
    floor.addEventListener('pointermove', move); floor.addEventListener('pointerdown', move);
    floor.addEventListener('pointerleave', () => { held = false; });
    const light = on => { box.classList.toggle('off', !on); lights.textContent = on ? 'lights out' : 'lights on'; lights.setAttribute('aria-pressed', on); if (!on) { busy(); wake(); } };
    lights.addEventListener('click', () => light(box.classList.contains('off')));
    all.forEach((b, i) => b.addEventListener('click', e => {
      all.forEach(o => o.setAttribute('aria-pressed', o === b)); slips.forEach((s, j) => s.classList.toggle('now', i === j)); slips[i].classList.add('seen'); hoses.forEach((h, j) => h.classList.toggle('flows', i === j));
      done.add(i); b.classList.add('done'); box.classList.add('open'); says.textContent = b.dataset.says;
      const [x, y] = b.dataset.look.split(' '); held = false; to.x = x / 20; to.y = y / 15; busy(); wake();
      if (done.size === all.length && box.classList.contains('off')) setTimeout(() => { light(true); hoses.forEach(h => h.classList.add('flows')); says.textContent = box.dataset.end; }, still.matches ? 0 : 4200);
    }));
    slips.forEach((s, i) => s.querySelector('button').addEventListener('click', () => { all[i].click(); const r = floor.getBoundingClientRect(); if (r.top < 0) floor.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' }); }));
    new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; if (seen) { busy(); wake(); } else clearTimeout(idle); }).observe(floor);
    paint(0);
  });
})();
