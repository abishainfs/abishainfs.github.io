// The almirah: things he loves, hidden around the site as links to /almirah/#name.
// Following one shows it on the spot and puts it in the cupboard. What you have found is remembered in this browser only.
// Without this file the links go to /almirah/, where every door is open.
(() => {
  const got = () => { try { return JSON.parse(localStorage.almirah || '[]'); } catch { return []; } };
  const keep = ids => { try { localStorage.almirah = JSON.stringify([...new Set(ids)]); } catch {} };
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const shelf = document.querySelector('ul.almirah');

  // The marks on other pages
  const id = a => a.hash.slice(1);
  function mark(root) {
    const found = got();
    root.querySelectorAll?.('a[href*="/almirah/#"]').forEach(a => {
      a.classList.toggle('found', found.includes(id(a)));
      if (a.textContent.trim() === '°') a.setAttribute('aria-label', 'Something small is hidden here');
    });
  }
  let things, card, from;
  async function open(a) {
    try {
      things ||= new DOMParser().parseFromString(await (await fetch('/almirah/')).text(), 'text/html').querySelectorAll('ul.almirah>li');
      const li = [...things].find(x => x.id === id(a)); if (!li) throw 0;
      const fresh = !got().includes(li.id);
      keep([...got(), li.id]); mark(document); shut();
      const n = got().filter(x => [...things].some(t => t.id === x)).length;
      card = document.createElement('aside'); card.className = 'peekaboo'; card.setAttribute('role', 'dialog'); card.tabIndex = -1;
      card.append(...li.querySelector('.thing').cloneNode(true).childNodes);
      card.setAttribute('aria-label', card.querySelector('h2').textContent);
      const p = document.createElement('p'); p.className = 'count quiet';
      p.innerHTML = `${fresh ? 'You found one! ' : ''}${n} of ${things.length} in <a href="/almirah/">the almirah</a>`;
      card.append(p); document.body.append(card);
      const r = [...a.getClientRects()].at(-1), w = card.offsetWidth, h = card.offsetHeight, pad = 14;
      const below = r.bottom + 10 + h < innerHeight || r.top < h + 24;
      card.style.left = Math.max(pad, Math.min(innerWidth - w - pad, r.left - 24)) + 'px';
      card.style.top = Math.max(pad, Math.min(innerHeight - h - pad, below ? r.bottom + 10 : r.top - h - 10)) + 'px';
      from = a; card.focus({ preventScroll: true });
    } catch { location.href = a.href; }
  }
  function shut(back) {
    if (!card) return;
    const c = card; card = null; c.classList.add('gone'); setTimeout(() => c.remove(), still.matches ? 0 : 180);
    if (back) from?.focus({ preventScroll: true });
  }
  document.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    const a = e.target.closest('a[href*="/almirah/#"]');
    if (a && !shelf) { e.preventDefault(); e.stopPropagation(); return open(a); }
    if (card && !card.contains(e.target)) shut();
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && card) { e.stopPropagation(); shut(true); } }, true);
  addEventListener('scroll', e => { if (card && !card.contains(e.target)) shut(); }, { passive: true, capture: true });
  mark(document);
  new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && mark(n)))).observe(document.getElementById('overlay') || document.body, { childList: true, subtree: true });

  // The cupboard itself
  if (!shelf) return;
  const doors = [...shelf.children], tally = document.querySelector('.tally');
  if (location.hash && doors.some(d => '#' + d.id === location.hash)) keep([...got(), location.hash.slice(1)]);
  function count() {
    const n = doors.filter(d => d.classList.contains('open')).length;
    tally.querySelector('span').textContent = n === doors.length ? 'That’s all of them!' : n ? `${n} of ${doors.length} found` : `None of the ${doors.length} found yet`;
    tally.querySelector('button').hidden = n === doors.length;
  }
  function swing(d) { d.classList.add('open'); d.querySelector('.thing').inert = false; d.querySelector('.stuck').textContent = ''; d.querySelector('.push')?.remove(); }
  doors.forEach((d, i) => {
    const way = d.querySelector('.way'), n = d.dataset.arch, no = d.querySelector('.no').textContent;
    // Two leaves, each showing half of the same drawing
    ['l', 'r'].forEach((side, x) => way.insertAdjacentHTML('beforeend', `<div class="leaf ${side}" aria-hidden="true"><svg viewBox="${x * 50} 0 50 160"><use class="wood" href="#arch${n}"/><use class="panel" href="#front${n}"/><path d="M50 4.5V160"/><circle class="ring" cx="${x ? 54.6 : 45.4}" cy="101.5" r="1.7"/></svg></div>`));
    way.insertAdjacentHTML('beforeend', `<span class="plate" lang="gu" aria-hidden="true">${no}</span><button type="button" class="push" aria-label="Door ${i + 1}, closed"></button>`);
    d.insertAdjacentHTML('beforeend', '<p class="stuck" aria-live="polite"></p>');
    way.querySelector('.push').onclick = () => {
      d.querySelector('.stuck').innerHTML = `It’s stuck. Try <a href="${d.dataset.where}">${d.dataset.hint}</a>.`;
      if (!still.matches) way.querySelectorAll('.leaf').forEach((l, x) => { const s = x ? 1 : -1; l.animate({ transform: ['none', `rotateY(${s * 7}deg)`, 'none', `rotateY(${s * 4}deg)`, 'none'] }, { duration: 460, easing: 'ease-out' }); });
    };
    d.querySelector('.thing').inert = true;
  });
  shelf.classList.add('has-doors');
  const mine = doors.filter(d => got().includes(d.id));
  setTimeout(() => { mine.forEach((d, i) => setTimeout(() => { swing(d); count(); }, still.matches ? 0 : i * 110)); }, 350);
  count();
  tally.querySelector('button').onclick = () => doors.forEach((d, i) => setTimeout(() => { swing(d); count(); }, still.matches ? 0 : i * 70));
})();
