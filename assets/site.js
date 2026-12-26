// Opens projects in an overlay and enlarges images.
// Without this file every link still works as an ordinary page.
(() => {
  const overlay = document.getElementById('overlay'), body = overlay.querySelector('.overlay-body');
  const zoomed = document.getElementById('zoomed'), homeTitle = document.title, homeUrl = location.href;
  let steps = 0; // how many overlay pages we have added to the browser history

  async function show(url) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw 0;
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
      const project = doc.querySelector('.project');
      if (!project) throw 0;
      body.replaceChildren(document.adoptNode(project));
      document.title = doc.title;
      if (!overlay.open) overlay.showModal();
      overlay.scrollTop = 0;
      document.documentElement.style.overflow = 'hidden';
      return true;
    } catch { location.href = url; return false; }
  }
  function hide() {
    if (overlay.open) overlay.close();
    body.replaceChildren(); // also stops any video
    document.title = homeTitle;
    document.documentElement.style.overflow = '';
    steps = 0;
  }
  const leave = () => steps ? history.go(-steps) : hide();

  document.addEventListener('click', async e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    const zoom = e.target.closest('a.zoom'), link = e.target.closest('a[data-overlay]');
    if (zoom) {
      e.preventDefault();
      const img = zoomed.querySelector('img');
      img.src = zoom.href; img.alt = zoom.querySelector('img').alt;
      zoomed.showModal();
    } else if (link) {
      // On a project's own page, "next" is a normal link.
      if (!overlay.open && document.querySelector('main .project')) return;
      e.preventDefault();
      if (await show(link.href)) { steps++; history.pushState({ steps }, '', link.href); }
    } else if (overlay.open && (e.target === overlay && e.clientX > overlay.getBoundingClientRect().right || e.target.closest('.overlay .close, .overlay .back'))) {
      e.preventDefault(); leave();
    }
  });
  overlay.addEventListener('cancel', e => { if (e.target === overlay) { e.preventDefault(); leave(); } });
  zoomed.addEventListener('click', () => zoomed.close());
  addEventListener('popstate', async e => {
    if (location.hash && !e.state) return;
    if (zoomed.open) zoomed.close();
    if (e.state && e.state.steps) { steps = e.state.steps; await show(location.href); }
    else if (location.href === homeUrl) hide();
    else location.reload();
  });
})();
