// Opens projects in an overlay, lets About be brought forward, and enlarges images.
// Without this file every link still works as an ordinary page.
(() => {
  const root = document.documentElement, main = document.querySelector('main'), about = document.getElementById('about');
  const overlay = document.getElementById('overlay'), body = overlay.querySelector('.overlay-body');
  const zoomed = document.getElementById('zoomed'), aboutBtn = document.querySelector('.about-toggle');
  const homeTitle = document.title, homeUrl = location.href, narrow = matchMedia('(max-width:760px)');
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
  const leave = () => steps ? history.go(-steps) : hide();

  document.addEventListener('click', async e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    const zoom = e.target.closest('a.zoom'), link = e.target.closest('a[data-overlay]');
    if (zoomed.open) return;
    if (e.target.closest('.about-toggle')) return focusAbout(!root.classList.contains('on-about'));
    if (about.contains(e.target)) { if (overlay.open) focusAbout(true); return; }
    focusAbout(false);
    if (zoom) {
      e.preventDefault();
      const img = zoomed.querySelector('img');
      img.src = zoom.href; img.alt = zoom.querySelector('img').alt;
      zoomed.showModal();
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
  about.addEventListener('focusin', e => { if (overlay.open && e.target !== aboutBtn) focusAbout(true); });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || zoomed.open) return;
    if (root.classList.contains('on-about')) focusAbout(false);
    else if (overlay.open) leave();
  });
  zoomed.addEventListener('click', () => zoomed.close());
  addEventListener('popstate', async e => {
    if (location.hash && !e.state) return;
    if (zoomed.open) zoomed.close();
    if (e.state && e.state.steps) { steps = e.state.steps; await show(location.href); }
    else if (location.href === homeUrl) hide();
    else location.reload();
  });
})();
