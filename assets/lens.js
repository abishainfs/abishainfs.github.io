// Question Lens. A set of questions is drawn as a cast net, seen from above.
// Each question reaches in a direction (what it is about), and as far as it leaves room for an answer. Plain rules, no AI, and nothing is sent anywhere.
(() => {
  const lens = document.querySelector('.lens'), raw = document.getElementById('lens-data'); if (!lens || !raw) return;
  const data = JSON.parse(raw.textContent), $ = (s, r = lens) => r.querySelector(s), $$ = (s, r = lens) => [...r.querySelectorAll(s)];
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const button = (cls, text, does) => { const b = make('button', cls, text); b.type = 'button'; b.addEventListener('click', does); return b; };
  const still = matchMedia('(prefers-reduced-motion:reduce)'), pulls = Object.fromEntries(data.pulls.map(p => [p.id, p]));
  const dirs = data.directions, TAU = Math.PI * 2; dirs.forEach((d, i) => d.at = -Math.PI / 2 + i * TAU / 6);
  const say = { day: 'a particular day', usual: 'an ordinary day', people: 'other people', wish: 'what they’d like', why: 'the reasons', feel: 'how it feels' };

  // === Reading a question ===
  const about = {
    day: /\b(?:last (?:time|week|weekend|night|month|(?:mon|tues|wednes|thurs|fri|satur|sun)day)|yesterday|this morning|today|(?:the )?first (?:time|day|morning|week|night)|the (?:day|morning|moment|night|week) (?:when|you|that|after|before)|when did|a time|happened|nearly|did you (?:do|eat|say|go|first))\b/i,
    usual: /\b(?:usual(?:ly)?|normal(?:ly)?|typical(?:ly)?|ordinary|every ?day|each (?:day|week|morning)|often|routine|how do you|what do you (?:do|use|eat|tell|say|call|talk)|do you (?:do|use|go|have)|at home|weekends?|keep doing)\b/i,
    people: /\b(?:who|whom|whose|anyone|anybody|someone|somebody|family|husband|wife|partner|mother|father|son|daughter|child(?:ren)?|friends?|neighbours?|colleagues?|carers?|other people|patients?|nurses?|doctors?|therapists?|staff)\b/i,
    wish: /\b(?:would|could|wish|want|imagine|ideal(?:ly)?|dream|hope|better|improve|support(?:ed)? more|possible|should|need|what do you think|opinion)\b/i,
    why: /\b(?:why|what (?:makes|made)|reasons?|decid\w*|ch(?:oo|o)se|motivat\w+|led (?:you )?to|because|stop(?:s|ped)? you|keeps? you|help(?:s|ed)? you)\b/i,
    feel: /\b(?:feel(?:s|ings?)?|felt|like for you|was it like|is it like|enjoy\w*|worr\w+|afraid|scared|calm|best|worst|hardest|favou?rite|difficult|hard|easy|frustrat\w+|happy|sad|lonely|proud|miss|comfortable|boring|love|hate|describe)\b/i,
  };
  const closed = /^\W*(?:(?:and|so|but|ok(?:ay)?|well|maybe)[, ]+)?(?:do|does|did|is|are|was|were|have|has|had|can|could|would|will|should|may|might|don['’]?t|didn['’]?t|isn['’]?t|wouldn['’]?t|aren['’]?t|haven['’]?t)\b(?! you (?:please )?(?:tell|walk|describe|show|take|explain|talk)\b)/i;
  const inviting = /\b(?:tell me|walk me|talk me|take me|show me|describe|explain)\b/i;
  const rules = [
    ['leading', /(?<!\b(?:why|what|how|when|who|where) )\b(?:wouldn|don|isn|aren|didn|shouldn|couldn)['’]?t (?:you|it|they|that|this)\b/i],
    ['leading', /\b(?:do|don['’]?t|would) you (?:not )?(?:agree|think (?:that )?(?:it|this|that|we|a|an|the)\b[^?,.]{0,30}?\b(?:better|good|great|helps?|helpful|useful|easier|nice|should))\b/i],
    ['leading', /\b(?:would|could|might|will|does|did) (?:it|that|this|an? [\w-]+(?: [\w-]+)?|the [\w-]+) (?:be )?(?:help(?:ful)?|useful|better|easier|nice|good)\b/i],
    ['leading', /\b(?:obviously|surely|of course|clearly|right\?|correct\?)|\bsupport(?:ed)? more\b/i],
    ['imagined', /\b(?:if (?:you|we|there|it|they) (?:could|had|were|was|would|can|find|made|gave|got|have)|imagine(?: that)?|in an ideal world|ideally|magic wand|your dream|your ideal)\b/i],
    ['imagined', /\bwould you (?:ever )?(?:use|like|want|buy|pay|prefer|try|wear|recommend|download|consider)\b/i],
    ['highlight', /\b(?:the|your|their|his|her) (?:best|worst|hardest|easiest|biggest|favou?rite|most [\w-]+|least [\w-]+)(?: (?!of\b|for\b|when\b|to\b|in\b|about\b)[\w-]+)?/i],
    ['stayed', /\b(?:com(?:e|ing) back|keep (?:coming|going|doing)|still (?:come|use|go)|since you (?:started|joined)|stay(?:ed)?|continue)\b/i],
    ['polite', /\b(?:coming here|like it here|happy (?:with|here)|satisfied|(?:our|the) (?:team|staff|service|care|care you)|how helpful|(?:did|do) we)\b/i],
    ['presumed', /\b(?:how (?:difficult|hard|helpful|useful|easy|important|happy|satisfied|comfortable|bad|good)(?: (?:do|did|does|is|was|are|were)\b)?|why (?:do|did|does|don['’]?t|didn['’]?t|doesn['’]?t|haven['’]?t|won['’]?t) (?:you|they|he|she))\b/i],
    ['presumed', /\b(?:motivates|motivated|frustrates|frustrating|frustrated|annoying|annoys|worries|scares|stops|prevents|struggles?|struggling|suffer(?:s|ing)?|painful|pain points?|burden|difficult(?:y|ies)|challenges?|problems?|boring|do you wish)(?: (?:you|them|him|her)\b)?/i],
    ['presumed', /\b(?:always|never|every ?body|every ?one|nobody|no one|all (?:the )?(?:patients|people|nurses|users|staff|carers|parents|students))\b/i],
    ['ourwords', /\b(?:the )?(?:journeys?|touch ?points?|stakeholders?|systems?|interfaces?|interventions?|prototypes?|pathways?|compliance|compliant|adherence|onboarding|solutions?|engage(?:ment|d)?|intake|workflows?|user experience|ux|personas?|insights?|co-?creat\w+|co-?design\w*|discharge|transitions?|usability|holistic|empower\w*|rehabilitation programme)\b/i],
    ['ownhabits', /\b(?:I|we) (?:usually |always |often |sometimes |also |really |personally )?(?:think|believe|feel|find|noticed|use|like|love|listen|do|know|hate|prefer|guess|assume|read|eat|sleep|walk|go|take|try|have)\b(?= )|\b(?:for me|personally|in my case|in my experience|like me)\b/i],
    ['secondhand', /\b(?:does|do|did|is|are|would|has|have|can) (?:your|the|his|her|their) (?:mother|father|mum|mom|dad|son|daughter|child|children|kids?|husband|wife|partner|parents?|family|patients?|colleagues?|nurses?|residents?|students?|clients?|team|carers?)\b|\bfrom (?:your|the|other) (?:colleagues?|patients?|nurses?|team|residents?|parents?|students?)\b|\bdo you wish (?:the )?(?:patients?|residents?|students?|people)\b/i],
    ['heavy', /\b(?:die|dying|death|dead|died|suicid\w*|abus\w*|divorce\w*|depress\w*|lonely|loneliness|afraid|ashamed|embarrass\w*|sexual\w*|sex|money|income|debts?|salary|weight|cry|cried|trauma\w*|grief|griev\w*|addict\w*|incontinen\w*|diagnos\w*)\b/i],
    ['double', /[?]\s*[^?]*[?]|(?:,\s*)?\b(?:and|or) (?:maybe |also |then )?(?:we can |what|how|why|when|where|who|which|do|does|did|is|are|was|were|can|could|would|should|something)\b/i],
    ['yesno', closed],
  ];
  function read(text) {
    const hits = [];
    for (const [id, find] of rules) {
      const m = find.exec(text); if (!m) continue;
      let from = m.index, to = from + m[0].length;
      if (id === 'double' && m[0].startsWith('?')) from += m[0].match(/^\?\s*/)[0].length;
      while (from < to && /[\s,.]/.test(text[from])) from++;
      while (to > from && /[\s,.]/.test(text[to - 1])) to--;
      if (id === 'yesno' && (inviting.test(text) || (/^\W*(?:maybe|if)\b/i.test(text)))) continue;
      if (hits.some(h => h.id === id)) continue;
      const over = hits.some(h => from < h.to && to > h.from);
      hits.push({ id, from, to, over }); // "over" shares its words with an earlier one, so it isn't marked twice
    }
    let to = dirs.map(d => d.id).filter(d => about[d].test(text));
    if (/\bpatients?\b/i.test(text) && to.length > 2) to = to.filter(d => d !== 'people');
    if (!to.length) to = [/\b(?:did|was|were)\b/i.test(text) ? 'day' : 'usual'];
    to = to.slice().sort((a, b) => weight(text, a) - weight(text, b)).slice(0, 2);
    const has = id => hits.some(h => h.id === id);
    let far = .62;
    if (inviting.test(text)) far = 1;
    else if (closed.test(text)) far = /,?\s(?:what|how|why)\b/i.test(text) ? .66 : .42;
    else if (/\bhow (?:much|many|often|long|old|far)\b/i.test(text)) far = .5;
    else if (/\b(?:what|how|why)\b/i.test(text)) far = .86;
    if (has('leading') && far > .5) far *= .84;
    return { text, hits, dirs: to, far, open: far >= .8, has };
  }
  const weight = (t, d) => { const i = about[d].exec(t); const base = { day: -40, why: -20, feel: -10, usual: 0, wish: 10, people: 15 }[d]; return base + (i ? i.index / 10 : 0); };

  // What makes up for a pull? Returns the question in the same net that does, or -1.
  function held(id, i, set) {
    const me = set[i], near = q => q.dirs.some(d => me.dirs.includes(d)), find = f => set.findIndex((q, j) => j !== i && f(q));
    if (id === 'yesno') return find(q => q.open && near(q));
    if (id === 'leading') return find(q => (q.open || q.far >= .8) && !q.has('leading') && !q.has('imagined') && (near(q) || /exactly|leave|keep|don['’]t change/i.test(q.text)));
    if (id === 'double') return find(q => q.open && !q.has('double') && near(q));
    if (id === 'imagined') return find(q => q.dirs.includes('day') || q.dirs.includes('usual') && !q.has('yesno'));
    if (id === 'presumed') return find(q => q.open && !q.has('presumed') && !q.has('leading') && (near(q) || /\bdescribe|if (?:at all|any)/i.test(q.text)));
    if (id === 'highlight') return find(q => !q.has('highlight') && (q.dirs.includes('day') || q.dirs.includes('usual')));
    if (id === 'ourwords') return find(q => /\b(?:what do you call|your own words|mean to you|how would you (?:describe|explain))\b/i.test(q.text));
    if (id === 'ownhabits') return find(q => q.open && q.dirs.includes('usual') && !q.has('ownhabits'));
    if (id === 'secondhand') return find(q => /\b(?:you|your)\b.*\b(?:yourself|seen)\b/i.test(q.text));
    if (id === 'stayed') return find(q => /\b(?:stop(?:ped)?|nearly|almost|gave up|give up|before you (?:came|started)|not (?:come|go))\b/i.test(q.text));
    if (id === 'polite') return find(q => /\b(?:way home|at home|else|complain\w*|chang(?:e|ed)|missing|annoy\w*|leave out)\b/i.test(q.text));
    if (id === 'heavy') return i >= 2 ? 0 : -1;
    return -1;
  }

  // === The nets ===
  const clean = s => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, 600);
  const examples = data.nets.map(n => ({ who: n.who, about: n.about, also: n.also, qs: n.questions.map(q => q.ask), came: n.questions.map(q => q.came), example: true, cast: true }));
  let mine = [];
  const tidy = n => n && typeof n.who === 'string' && Array.isArray(n.qs) ? { who: clean(n.who).slice(0, 60), qs: n.qs.filter(q => typeof q === 'string').map(clean).filter(Boolean).slice(0, 40), cast: n.cast !== false, ...(Array.isArray(n.came) && { came: n.came.map(c => c == null ? null : clean(c)), about: clean(n.about), also: clean(n.also) }) } : null;
  try { mine = JSON.parse(localStorage.questionNets || '[]').map(tidy).filter(Boolean).slice(0, 12); } catch {}
  const save = () => { try { localStorage.questionNets = JSON.stringify(mine); } catch {} };
  const all = () => [...mine, ...examples];
  let net = null, set = [], picked = -1, facing = null;

  const pack = n => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([n.who, ...n.qs])))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  function unpack(s) {
    try {
      const a = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
      if (!Array.isArray(a)) return null; const n = tidy({ who: a[0], qs: a.slice(1) }); return n && n.qs.length ? n : null;
    } catch { return null; }
  }

  // === Drawing the net ===
  // The mesh is made of real knots: each one is pulled towards its place and by its neighbours, so the net swings open, overshoots a little and comes to rest. Then nothing moves.
  const sea = $('.sea'), canvas = $('canvas', sea), ctx = canvas.getContext('2d'), N = 60, RINGS = 10, A = 180, M = (RINGS + 1) * N, STEP = 1 / 120;
  const px = new Float32Array(M), py = new Float32Array(M), vx = new Float32Array(M), vy = new Float32Array(M), tx = new Float32Array(M), ty = new Float32Array(M);
  let W = 0, R = 0, colour = {}, frame = 0, last = 0, since = 9, live = null, knots = [];
  const gap = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  const ring = k => (k / RINGS) ** .85, angle = (k, n) => (n + (k % 2) / 2) / N * TAU, clamp = x => x < 0 ? 0 : x > 1 ? 1 : x, ease = x => 1 - (1 - clamp(x)) ** 3;
  // What they could tell you: a still grid of dots, and the net lands on some of them.
  const dots = []; for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) if (Math.hypot(x, y) <= 10.2) dots.push({ x: x * .1, y: y * .1, in: 0 });

  function shape(list) { // how far a net reaches, all the way around
    const out = new Float32Array(A).fill(.17);
    list.forEach(q => q.dirs.forEach((d, n) => { const at = place(q, list, d); for (let a = 0; a < A; a++) { const g = gap(a / A * TAU, at) / .5; out[a] = Math.max(out[a], q.far * (n ? .8 : 1) * Math.exp(-g * g * g * g * .5 - g * g * .28)); } }));
    return out;
  }
  function place(q, list, d) { // questions in the same direction stand next to each other
    const there = list.filter(x => x.dirs[0] === d), i = there.indexOf(q), at = dirs.find(x => x.id === d).at;
    return i < 0 ? at : at + (i - (there.length - 1) / 2) * Math.min(.3, .72 / Math.max(1, there.length));
  }
  const reach = (arr, th) => { const x = ((th / TAU) % 1 + 1) % 1 * A, i = Math.floor(x), f = x - i; return arr[i % A] * (1 - f) + arr[(i + 1) % A] * f; };
  const cords = list => list.map((q, i) => ({ at: place(q, list, q.dirs[0]), also: q.dirs.slice(1).map(d => dirs.find(x => x.id === d).at), lean: q.has('leading') && held('leading', i, list) < 0 ? 1 : 0, dashed: q.has('imagined') }));
  function aim(st, u, th) { // where a point of the net belongs, with the furthest a question can reach as 1
    let a = th; const r = reach(st.goal, th) * (.05 + .95 * u);
    for (const k of st.knots) if (k.lean) { const g = gap(th, k.at); a -= g * .72 * Math.exp(-g * g / .16) * u; }
    return [Math.cos(a) * r, Math.sin(a) * r];
  }
  const still_ = { off: () => [0, 0] }; // a net at rest, for the pictures
  const moving = { off(k, n) { const i = k * N + (n + N) % N; return [px[i] - tx[i], py[i] - ty[i]]; } };
  function spot(st, now, u, th) { // the same point, wherever the net is at this moment
    const [x, y] = aim(st, u, th), f = Math.min(RINGS - .001, RINGS * u ** (1 / .85)), k = Math.floor(f); let dx = 0, dy = 0;
    for (const [q, w] of [[k, 1 - f + k], [k + 1, f - k]]) { const s = ((th / TAU) % 1 + 1) % 1 * N - (q % 2) / 2, n = Math.floor(s), e = s - n, a = now.off(q, n), b = now.off(q, n + 1); dx += w * (a[0] * (1 - e) + b[0] * e); dy += w * (a[1] * (1 - e) + b[1] * e); }
    return [x + dx, y + dy];
  }
  const within = (edge, x, y) => { let c = false; for (let i = 0, j = edge.length - 1; i < edge.length; j = i++) { const [a, b] = edge[i], [d, e] = edge[j]; if (b > y !== e > y && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };

  function colours() { const c = getComputedStyle(document.documentElement); for (const k of ['ink', 'quiet', 'line', 'link', 'bg']) colour[k] = c.getPropertyValue('--' + k).trim(); if (!colour.link || colour.link.startsWith('var')) colour.link = getComputedStyle($('.nets .quiet')?.nextSibling || $('h1 a')).color; }
  function size() {
    const w = sea.clientWidth; if (!w) return; const dpr = Math.min(3, devicePixelRatio || 1);
    W = w; R = w * (w < 460 ? .345 : .385); canvas.width = W * dpr; canvas.height = W * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    $$('.dir').forEach(b => { const d = dirs.find(x => x.id === b.dataset.dir), far = R * (w < 460 ? 1.2 : 1.13) + 8; b.style.left = 50 + Math.cos(d.at) * far / W * 100 + '%'; b.style.top = 50 + Math.sin(d.at) * far / W * 100 + '%'; });
    if (live) draw();
  }
  // Paints a net on any canvas: the one on the page while it moves, and the pictures people take with them.
  function paint(c, w, r, st, now, o = {}) {
    const X = v => w / 2 + v * r, to = p => [X(p[0]), X(p[1])], thick = Math.max(1, w / 620);
    c.lineJoin = c.lineCap = 'round'; c.globalAlpha = 1;
    const edge = []; for (let n = 0; n < N; n++) { const t = st.rest[RINGS * N + n], f = now.off(RINGS, n); edge.push([t[0] + f[0], t[1] + f[1]]); }
    for (const d of dots) {
      const goal = st.folded ? 0 : +within(edge, d.x, d.y); if (now === moving && !still.matches && !o.done) d.in += (goal - d.in) * .22; else if (now === moving) d.in = goal;
      const v = now === moving ? d.in : goal; if (now === moving && Math.abs(goal - v) > .02) o.busy = true;
      c.globalAlpha = .5 + .5 * v; c.fillStyle = v > .5 ? colour.link : colour.quiet; c.beginPath(); c.arc(X(d.x), X(d.y), (1 + 1.15 * v) * thick, 0, TAU); c.fill();
    }
    c.globalAlpha = 1; c.strokeStyle = colour.line; c.lineWidth = thick; // the other nets, only their edges
    for (const e of st.others || []) { c.beginPath(); for (let a = 0; a <= A; a++) { const th = a / A * TAU; c.lineTo(X(Math.cos(th) * e[a % A]), X(Math.sin(th) * e[a % A])); } c.stroke(); }
    const p = []; for (let k = 0; k <= RINGS; k++) { p[k] = []; for (let n = 0; n < N; n++) { const t = st.rest[k * N + n], f = now.off(k, n); p[k][n] = [X(t[0] + f[0]), X(t[1] + f[1])]; } }
    c.strokeStyle = colour.ink; c.lineWidth = .8 * thick;
    for (let k = 0; k < RINGS; k++) {
      c.beginPath(); for (let n = 0; n < N; n++) { const a = p[k][n], b = p[k + 1][k % 2 ? n : (n + N - 1) % N], d = p[k + 1][k % 2 ? (n + 1) % N : n]; c.moveTo(...b); c.lineTo(...a); c.lineTo(...d); }
      c.globalAlpha = .14 + .46 * (k / RINGS); c.stroke();
    }
    // The rope along the edge, with its weights
    c.globalAlpha = 1; c.lineWidth = 1.4 * thick; c.beginPath();
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], e = edge.map(to); c.moveTo(...mid(e[e.length - 1], e[0])); e.forEach((q, i) => c.quadraticCurveTo(...q, ...mid(q, e[(i + 1) % e.length]))); c.closePath(); c.stroke();
    c.fillStyle = colour.ink; for (let n = 0; n < e.length; n += 2) { c.beginPath(); c.arc(...e[n], 1.9 * thick, 0, TAU); c.fill(); }
    // The cords bend with the mesh they lie on
    const cord = th => { c.beginPath(); for (let k = 0; k <= RINGS; k++) c.lineTo(...to(spot(st, now, ring(k) * .97, th))); c.stroke(); };
    const on = o.picked ?? -1, pair = o.tied ?? -1; c.strokeStyle = colour.link;
    st.knots.forEach((k, i) => {
      c.globalAlpha = on > -1 && on !== i && pair !== i ? .25 : 1;
      if (on === i) { c.lineWidth = 1.6 * thick; k.also.forEach(cord); }
      c.lineWidth = (on === i ? 2.4 : 1.2) * thick; c.setLineDash(k.dashed ? [5 * thick, 4 * thick] : []); cord(k.at); c.setLineDash([]);
      [k.x, k.y] = to(spot(st, now, .97, k.at));
    });
    if (on > -1 && pair > -1) { const a = st.knots[on], b = st.knots[pair], h = w / 2; c.globalAlpha = 1; c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo(h + ((a.x + b.x) / 2 - h) * .5, h + ((a.y + b.y) / 2 - h) * .5, b.x, b.y); c.setLineDash([2, 5]); c.lineWidth = 2.2; c.stroke(); c.setLineDash([]); }
    c.globalAlpha = 1;
  }
  function settle(st) { st.rest = []; for (let k = 0; k <= RINGS; k++) for (let n = 0; n < N; n++) st.rest.push(aim(st, ring(k), angle(k, n))); return st; }
  function draw(done) { // done: nothing is still on its way, so the dots go straight to their colour
    if (!W || !live) return false; ctx.clearRect(0, 0, W, W); const o = { done, picked: live.folded ? -1 : picked, tied };
    paint(ctx, W, R, live, moving, o); knots.forEach(k => { k.b.style.left = k.x / W * 100 + '%'; k.b.style.top = k.y / W * 100 + '%'; }); return !!o.busy;
  }
  // Thrown from the bottom left, turning. It opens round in the air, far side first, and then sinks into the shape of the questions.
  const FROM = [-1.02, 1.08], FIRST = -Math.PI / 4;
  function step() {
    since += STEP; const thrown = since < 2.1, sink = (x => x * x * (3 - 2 * x))(clamp((since - .72) / 1.05)), go = ease(since / .62), cx = FROM[0] * (1 - go), cy = FROM[1] * (1 - go) - Math.sin(Math.PI * clamp(since / .62)) * .16, turn = 2.1 * (1 - ease((since - .05) / 1.5)), co = Math.cos(turn), si = Math.sin(turn);
    let most = 0;
    for (let k = 0; k <= RINGS; k++) for (let n = 0; n < N; n++) {
      const i = k * N + n, r = live.rest[i]; let x = r[0], y = r[1];
      if (thrown) { const late = (1 - Math.cos(angle(k, n) - FIRST)) * .13 + (1 - k / RINGS) * .07, s = .07 + .93 * ease((since - .03 - late) / .8), a = angle(k, n), o = .84 * ring(k) * (1 - sink); x = x * sink + Math.cos(a) * o; y = y * sink + Math.sin(a) * o; [x, y] = [cx + (x * co - y * si) * s, cy + (x * si + y * co) * s]; }
      tx[i] = x; ty[i] = y;
    }
    for (let k = 0; k <= RINGS; k++) for (let n = 0; n < N; n++) {
      const i = k * N + n, l = k * N + (n + N - 1) % N, m = k * N + (n + 1) % N, u = k < RINGS ? i + N : i, d = k ? i - N : i, ex = px[i] - tx[i], ey = py[i] - ty[i], stiff = 150 - 60 * (k / RINGS);
      const ax = -stiff * ex + 230 * ((px[l] - tx[l] + px[m] - tx[m] + px[u] - tx[u] + px[d] - tx[d]) / 4 - ex) - 10 * vx[i], ay = -stiff * ey + 230 * ((py[l] - ty[l] + py[m] - ty[m] + py[u] - ty[u] + py[d] - ty[d]) / 4 - ey) - 10 * vy[i];
      vx[i] += ax * STEP; vy[i] += ay * STEP; most = Math.max(most, Math.abs(vx[i]) + Math.abs(vy[i]) + Math.abs(ex) + Math.abs(ey));
    }
    for (let i = 0; i < M; i++) { px[i] += vx[i] * STEP; py[i] += vy[i] * STEP; }
    return thrown || most > .004;
  }
  function rest() { for (let i = 0; i < M; i++) { [px[i], py[i]] = [tx[i], ty[i]] = live.rest[i]; vx[i] = vy[i] = 0; } since = 9; }
  let owed = 0, land = 0;
  function tick(t) {
    frame = 0; const late = t - last; last = t; let busy = true; if (late > 300) { rest(); draw(true); return; } // a page in the background, or a very slow computer: just show the net
    owed = Math.min(.4, owed + late / 1000); // in real time, also when few frames come through
    while (owed >= STEP) { busy = step(); owed -= STEP; }
    // While it flies, the pictures are drawn from where it belongs in the end, so the difference is measured from there too.
    for (let i = 0; i < M; i++) { tx[i] = live.rest[i][0]; ty[i] = live.rest[i][1]; }
    const more = draw(); if ((busy || more) && !document.hidden) frame = requestAnimationFrame(tick); else if (!busy) { rest(); draw(true); }
  }
  function go() { if (!live) return; if (still.matches || document.hidden) { cancelAnimationFrame(frame); frame = 0; rest(); draw(true); } else { clearTimeout(land); land = setTimeout(() => { if (frame) { cancelAnimationFrame(frame); frame = 0; rest(); draw(true); } }, 4500); if (!frame) { last = performance.now(); owed = 0; frame = requestAnimationFrame(tick); } } } // whatever happens, it lands
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else go(); });
  still.addEventListener('change', go);
  addEventListener('beforeprint', () => { cancelAnimationFrame(frame); frame = 0; if (live) { rest(); draw(true); } });
  new ResizeObserver(size).observe(sea);
  new MutationObserver(() => { colours(); draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  let tied = -1;
  const edges = n => (n.example ? examples.filter(x => x !== n) : mine.filter(x => x !== n && x.cast && x.qs.length)).map(x => shape(x.qs.map(read)));
  function lay(thrown) { // put the current net in the water
    $$('.knot').forEach(k => k.remove()); const first = !live;
    sea.classList.toggle('folded', !net.cast);
    live = settle(net.cast ? { goal: shape(set), knots: cords(set), others: edges(net) } : { goal: new Float32Array(A).fill(.12 + Math.min(.12, .012 * set.length)), knots: [], others: [], folded: true });
    knots = live.knots; knots.forEach((k, i) => {
      k.b = button('knot', i + 1, () => { pick(picked === i ? -1 : i); if (picked > -1 && matchMedia('(max-width:760px)').matches) $$('.asked>li')[i].scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' }); }); k.b.setAttribute('aria-label', `Question ${i + 1}: ${set[i].text}`); sea.append(k.b);
    });
    if (first) rest();
    if (thrown && net.cast && !still.matches) { since = 0; owed = 0; for (let i = 0; i < M; i++) { px[i] = FROM[0] + live.rest[i][0] * .07; py[i] = FROM[1] + live.rest[i][1] * .07; vx[i] = vy[i] = 0; } }
    $$('.dir').forEach(b => { const n = set.filter(q => q.dirs.includes(b.dataset.dir)).length; b.classList.toggle('empty', net.cast && !n); b.setAttribute('aria-pressed', facing === b.dataset.dir); b.disabled = !net.cast; });
    go();
  }

  // === The words next to it ===
  const box = $('.nets'), write = $('.write'), side = $('.read'), who = $('#who'), many = $('#many'), one = $('#one'), haul = $('.haul'), verdict = $('.verdict'), addOne = $('.more-form [type=submit]');
  function tabs() {
    box.textContent = '';
    const row = (label, list) => { if (!list.length) return; const g = make('div'); if (label) g.append(make('span', 'quiet', label)); list.forEach(n => { const b = button('', n.who || 'a new net', () => open(n, true)); b.setAttribute('aria-pressed', n === net); g.append(b); }); box.append(g); };
    row(mine.length ? 'yours' : '', mine);
    const start = button('new', mine.length ? '+ another net' : 'cast your own', fresh); (mine.length ? box.lastChild : box).append(start);
    row('examples', examples);
  }
  function fresh() { const empty = mine.find(n => !n.qs.length && !n.who); if (!empty) { if (mine.length >= 12) mine.shift(); mine.push({ who: '', qs: [], cast: false }); } open(empty || mine[mine.length - 1]); who.focus(); }
  function open(n, thrown) { net = n; picked = -1; tied = -1; facing = null; one.value = ''; addOne.disabled = true; show(thrown); }
  function show(thrown) {
    set = net.qs.map(read); tabs(); lens.classList.toggle('writing', !net.cast); write.hidden = net.cast; side.hidden = !net.cast;
    if (net.cast) rows(); else { who.value = net.who; many.value = net.qs.join('\n'); $('.go').disabled = !net.qs.length; tall(many); }
    lay(thrown); sum();
  }
  const letter = (cls, l) => { const s = make('span', cls, l); return s; };
  function marked(q) { const f = document.createDocumentFragment(); let at = 0; q.hits.filter(h => !h.over).sort((a, b) => a.from - b.from).forEach(h => { f.append(q.text.slice(at, h.from), make('mark', '', q.text.slice(h.from, h.to))); at = h.to; }); f.append(q.text.slice(at)); return f; }
  function rows() {
    $('.who').textContent = net.who || 'Somebody'; $('.about-who').textContent = net.about || '';
    const ol = $('.asked'); ol.textContent = '';
    set.forEach((q, i) => {
      const li = make('li', picked === i ? 'on' : ''), ask = button('ask', null, () => pick(picked === i ? -1 : i)), words = make('span', 'words-of');
      ask.setAttribute('aria-expanded', picked === i); picked === i ? words.append(marked(q)) : words.textContent = q.text;
      ask.append(letter('no', net.came ? 'Q' + (i + 1) : i + 1), words); li.append(ask);
      if (net.came) { const a = make('p', 'came' + (net.came[i] ? '' : ' none')); a.append(letter('no', net.came[i] == null ? '' : 'A'), make('span', '', net.came[i] == null ? '' : net.came[i] || 'I have no answer to this one in my notes.')); if (net.came[i] != null) li.append(a); }
      if (picked === i) li.append(detail(q, i));
      else if (q.hits.length) { const p = make('p', 'tags'); q.hits.forEach((h, n) => { const ok = held(h.id, i, set) > -1; p.append(n ? ', ' : '', make('span', ok ? 'ok' : 'loose', pulls[h.id].name.toLowerCase())); }); li.append(p); }
      ol.append(li);
    });
    if (net.also) { const li = make('li', 'also'), a = make('p', 'came'); a.append(letter('no', 'A'), make('span', '', net.also)); li.append(make('p', 'tags', 'and nobody had asked about this'), a); ol.append(li); }
  }
  function detail(q, i) {
    const d = make('div', 'detail');
    if (!q.hits.length) d.append(make('p', 'quiet', 'Nothing pulls at this one, as far as the words go.'));
    q.hits.forEach(h => {
      const p = pulls[h.id], by = held(h.id, i, set), r = make('div', 'pull'), g = make('div', 'patch'), w = make('div'); g.innerHTML = patch(h.id);
      const n = make('p', 'named'); n.append(make('b', '', p.name)); w.append(n);
      const br = make('p'), sl = make('p'); br.append(make('span', 'quiet', 'brings in '), p.brings); sl.append(make('span', 'quiet', 'lets slip '), p.slips); w.append(br, sl);
      if (by > -1) { const b = make('p', 'by'); b.append(h.id === 'heavy' ? 'There are lighter questions before it.' : 'Question ', h.id === 'heavy' ? '' : button('', by + 1, () => pick(by)), h.id === 'heavy' ? '' : ' makes up for it.'); w.append(b); }
      else w.append(starter(p.start, 'to make up for it'));
      r.append(g, w); d.append(r);
    });
    const act = make('p', 'act'); act.append(button('', 'change it', () => { one.value = q.text; own(); net.qs.splice(i, 1); if (net.came) net.came.splice(i, 1); keep(); picked = tied = -1; show(); ready(); }), button('', 'take it out', () => { own(); net.qs.splice(i, 1); if (net.came) net.came.splice(i, 1); keep(); picked = tied = -1; show(); one.focus({ preventScroll: true }); }));
    d.append(act); return d;
  }
  const starter = (text, label) => { const b = button('starter', null, () => { one.value = text + ' '; ready(); }); b.append(make('span', '', text + ' …')); b.title = label; return b; };
  function ready() { tall(one); addOne.disabled = !one.value.trim(); one.focus(); one.setSelectionRange(one.value.length, one.value.length); one.scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' }); }
  function own() { if (!net.example) return; net = { ...net, qs: [...net.qs], came: [...net.came], example: false }; mine.push(net); if (mine.length > 12) mine.shift(); } // changing an example makes it yours, so nothing you write gets lost
  const keep = () => save();
  function pick(i) { picked = i; facing = null; tied = -1; if (i > -1) for (const h of set[i].hits) { const b = held(h.id, i, set); if (b > -1) { tied = b; break; } } rows(); knots.forEach((k, j) => k.b.setAttribute('aria-pressed', j === i)); $$('.dir').forEach(b => b.setAttribute('aria-pressed', false)); sum(); go(); }
  const or = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' or ' + l[l.length - 1];
  function tells(list) { // where a net reaches furthest, and where it doesn't get to
    const best = dirs.map(d => ({ d, far: Math.max(0, ...list.filter(q => q.dirs.includes(d.id)).map(q => q.far * (q.dirs[0] === d.id ? 1 : .8))) }));
    return { none: best.filter(b => !b.far).map(b => b.d), top: best.slice().sort((a, b) => b.far - a.far)[0].d };
  }
  function sum() { // what the net does, above it, and what you could add, under it
    haul.textContent = verdict.textContent = ''; const p = (box, ...c) => { const e = make('p'); e.append(...c); box.append(e); return e; };
    lens.classList.toggle('blank', !net.cast || !set.length);
    if (!net.cast) return p(verdict, set.length ? `${set.length} ${set.length === 1 ? 'question' : 'questions'} in the net so far.` : 'The net is still folded up.');
    if (!set.length) return p(verdict, 'There’s nothing in this net yet.');
    if (facing) {
      const qs = set.map((q, i) => q.dirs.includes(facing) ? i : -1).filter(i => i > -1), d = dirs.find(x => x.id === facing);
      if (qs.length) { const e = p(verdict, qs.length > 1 ? 'Questions ' : 'Question '); qs.forEach((i, n) => e.append(n ? (n === qs.length - 1 ? ' and ' : ', ') : '', button('', i + 1, () => pick(i)))); e.append(` ${qs.length > 1 ? 'reach' : 'reaches'} towards ${say[facing]}.`); }
      else p(verdict, `Nobody is asking about ${say[facing]}.`);
      p(haul, 'To reach it, you could ask').className = 'quiet'; haul.append(starter(d.start, 'to reach it')); return;
    }
    const { top, none } = tells(set);
    const loose = set.reduce((n, q, i) => n + q.hits.filter(h => held(h.id, i, set) < 0).length, 0);
    p(verdict, 'This net reaches furthest towards ', make('b', '', say[top.id]), '. ', none.length ? `It doesn’t get to ${or(none.map(d => say[d.id]))}.` : 'There is something in every direction.');
    if (none.length) { p(haul, 'To reach further, you could ask').className = 'quiet'; none.slice(0, 3).forEach(d => haul.append(starter(d.start, 'to reach ' + say[d.id]))); }
    else p(haul, loose ? 'Some of the questions still have nothing to make up for them. Open one that has purple under it to see what you could ask.' : 'And for every way a question pulls, there is another one that makes up for it.');
  }
  $$('.dir').forEach(b => b.addEventListener('click', () => { const was = facing === b.dataset.dir; pick(-1); facing = was ? null : b.dataset.dir; $$('.dir').forEach(x => x.setAttribute('aria-pressed', facing === x.dataset.dir)); sum(); }));

  // === Writing ===
  const lines = t => t.split(/\n+/).map(l => clean(l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, ''))).filter(Boolean);
  const tall = f => { f.style.height = 'auto'; f.style.height = f.scrollHeight + 2 + 'px'; };
  function jot() { delete net.came; delete net.also; delete net.about; net.who = clean(who.value).slice(0, 60); net.qs = lines(many.value).slice(0, 40); set = net.qs.map(read); $('.go').disabled = !set.length; save(); tabs(); lay(); sum(); tall(many); }
  who.addEventListener('input', jot); many.addEventListener('input', jot);
  who.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); many.focus(); } });
  write.addEventListener('submit', e => { e.preventDefault(); if (!lines(many.value).length) return; jot(); net.cast = true; save(); show(true); $('.read h2').tabIndex = -1; $('.read h2').focus({ preventScroll: true }); if (matchMedia('(max-width:760px)').matches) sea.scrollIntoView({ block: 'start', behavior: still.matches ? 'auto' : 'smooth' }); });
  $('.toss').addEventListener('click', () => { if (net.qs.length && !confirm('Throw this net away, with everything in it?')) return; mine = mine.filter(n => n !== net); save(); open(mine[mine.length - 1] || examples[0], true); });
  $('.rewrite').addEventListener('click', () => { if (net.example) { mine.push({ who: net.who, qs: [...net.qs], cast: false }); net = mine[mine.length - 1]; } net.cast = false; save(); picked = tied = -1; show(); many.focus(); });
  $('.more-form').addEventListener('submit', e => { e.preventDefault(); const l = lines(one.value); if (!l.length) return; own(); net.qs.push(...l); net.qs = net.qs.slice(0, 40); one.value = ''; tall(one); addOne.disabled = true; keep(); picked = tied = -1; facing = null; show(); one.focus({ preventScroll: true }); });
  one.addEventListener('input', () => { addOne.disabled = !one.value.trim(); tall(one); });
  one.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('.more-form').requestSubmit(); } });
  $('.link').addEventListener('click', async e => { const b = e.currentTarget; let ok = true; try { await navigator.clipboard.writeText(location.origin + location.pathname + '#net=' + pack(net)); } catch { ok = false; } b.textContent = ok ? 'copied' : 'couldn’t copy'; setTimeout(() => b.textContent = 'copy a link', 1600); });
  $('.paper-out').addEventListener('click', () => { pick(-1); requestAnimationFrame(() => print()); });

  // === Taking it with you ===
  function snap(n, w) { // a net at rest, with its numbers and directions, as a canvas of its own
    const list = n.qs.map(read), st = settle({ goal: shape(list), knots: cords(list), others: edges(n) }), c = document.createElement('canvas'), x = c.getContext('2d'), f = getComputedStyle(lens).fontFamily, r = w * .355, s = w / 620;
    c.width = c.height = w; x.fillStyle = '#fff'; x.fillRect(0, 0, w, w); paint(x, w, r, st, still_);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    st.knots.forEach((k, i) => { x.beginPath(); x.arc(k.x, k.y, 14 * s, 0, TAU); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = x.fillStyle = colour.link; x.lineWidth = s; x.stroke(); x.font = `600 ${16 * s}px ${f}`; x.fillText(i + 1, k.x, k.y + s); });
    dirs.forEach(d => { const no = !list.some(q => q.dirs.includes(d.id)), side = Math.abs(Math.cos(d.at)) > .3; x.font = `${no ? 'italic ' : ''}400 ${17 * s}px ${f}`; x.fillStyle = no ? colour.quiet : colour.ink; const words = side ? d.name.split(/ (?=\S+$)/) : [d.name]; words.forEach((l, i) => x.fillText(l, w / 2 + Math.cos(d.at) * r * 1.2, w / 2 + Math.sin(d.at) * r * 1.1 + (i - (words.length - 1) / 2) * 20 * s)); });
    return c;
  }
  const today = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const told = list => { const { top, none } = tells(list); return `This net reaches furthest towards ${say[top.id]}. ` + (none.length ? `It doesn’t get to ${or(none.map(d => say[d.id]))}.` : 'There is something in every direction.'); };
  function save_as(blob, name) { const a = make('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  const file = s => 'question-lens-' + (s || 'net').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  function poster(n) { // one net with its questions, on one picture
    const w = 1400, pad = 70, col = 600, z = 2, f = getComputedStyle(lens).fontFamily, list = n.qs.map(read), c = document.createElement('canvas'), x = c.getContext('2d'); let y;
    const write = (font, fill, text, left, wide, high) => { x.font = font.replace('$', f); x.fillStyle = fill; let line = ''; for (const word of text.split(' ')) { if (line && x.measureText(line + ' ' + word).width > wide) { x.fillText(line, left, y); y += high; line = word; } else line = line ? line + ' ' + word : word; } x.fillText(line, left, y); y += high; };
    const run = () => {
      x.setTransform(z, 0, 0, z, 0, 0); x.fillStyle = '#fff'; x.fillRect(0, 0, w, c.height); x.textBaseline = 'alphabetic'; y = pad + 34;
      write('400 44px $', colour.link, 'Question Lens', pad, col, 40); write('400 20px $', colour.quiet, [n.who || 'Somebody', n.about, today()].filter(Boolean).join(', '), pad, col, 28); y += 14; write('400 23px $', colour.ink, told(list), pad, col, 32); y += 24;
      list.forEach((q, i) => {
        x.fillStyle = colour.line; x.fillRect(pad, y - 26, col, 1); y += 10; x.font = `600 22px ${f}`; x.fillStyle = colour.link; x.fillText(i + 1, pad, y);
        write('400 24px $', colour.ink, q.text, pad + 40, col - 40, 32); if (n.came?.[i]) write('400 19px $', colour.ink, n.came[i], pad + 40, col - 40, 27);
        const by = q.hits.map(h => { const b = held(h.id, i, list), p = pulls[h.id].name.toLowerCase(); return b < 0 ? p : h.id === 'heavy' ? p + ' (lighter ones come first)' : `${p} (${b + 1} makes up for it)`; }); if (by.length) write('400 18px $', q.hits.some(h => held(h.id, i, list) < 0) ? colour.link : colour.quiet, by.join(', '), pad + 40, col - 40, 26); y += 20;
      });
      return y;
    };
    c.width = 10; c.height = 10; const high = Math.max(run() + 40, 820); c.width = w * z; c.height = Math.min(16000, high * z); run();
    x.drawImage(snap(n, 1240), pad + col + 40, pad, 620, 620); x.font = `400 16px ${f}`; x.fillStyle = colour.quiet; x.fillText(location.host + '/question-lens', pad + col + 60, pad + 670);
    return c;
  }
  function album(list) { // all the nets in one page that opens anywhere, also without internet
    const d = document.implementation.createHTMLDocument('Question Lens, ' + today()), el = (t, s, to) => { const e = d.createElement(t); if (s != null) e.textContent = s; to.append(e); return e; };
    const meta = d.createElement('meta'); meta.setAttribute('charset', 'utf-8'); d.head.prepend(meta); d.documentElement.lang = 'en-GB'; const v = d.createElement('meta'); v.name = 'viewport'; v.content = 'width=device-width'; d.head.append(v);
    el('style', `body{max-width:46rem;margin:3rem auto;padding:0 1.2rem;color:#262626;font:18px/1.5 Newsreader,"Iowan Old Style",Georgia,serif}h1{color:#8555f4;font-weight:400}h2{margin:0;font-size:1.5rem;font-weight:400}section{margin:3rem 0;padding-top:1.5rem;border-top:1px solid #d4d4d4}img{display:block;width:100%;max-width:34rem;margin:1rem auto}li{margin:0 0 1.6rem;padding-left:.4rem;font-size:1.2rem;break-inside:avoid}li p{margin:.3rem 0 0;font-size:1rem}li::marker{color:#8555f4}.q{color:#6e6e6e}.a{color:#8555f4}@media print{body{margin:0}section{break-before:page;border:0}section:first-of-type{break-before:auto}}`, d.head);
    el('h1', 'Question Lens', d.body); el('p', today(), d.body).className = 'q';
    list.forEach(n => {
      const qs = n.qs.map(read), s = el('section', null, d.body); el('h2', n.who || 'Somebody', s); el('p', told(qs), s); const i = el('img', null, s); i.src = snap(n, 1240).toDataURL('image/png'); i.alt = told(qs); const ol = el('ol', null, s);
      qs.forEach((q, j) => { const li = el('li', q.text, ol); if (n.came?.[j]) el('p', n.came[j], li); q.hits.forEach(h => { const p = pulls[h.id], by = held(h.id, j, qs); el('p', `${p.name}: brings in ${p.brings}, and lets slip ${p.slips}.`, li).className = 'q'; const a = el('p', by < 0 ? `To make up for it: ${p.start} …` : h.id === 'heavy' ? 'There are lighter questions before it.' : `Question ${by + 1} makes up for it.`, li); a.className = by < 0 ? 'a' : 'q'; }); });
    });
    el('p', 'Made with Question Lens, ' + location.host + '/question-lens', d.body).className = 'q';
    return new Blob(['<!doctype html>\n' + d.documentElement.outerHTML], { type: 'text/html' });
  }
  const takeaway = $('.takeaway'), opens = $('.export');
  opens.addEventListener('click', () => { takeaway.hidden = !takeaway.hidden; opens.setAttribute('aria-expanded', !takeaway.hidden); });
  $('.as-picture').addEventListener('click', async () => { await document.fonts.ready; poster(net).toBlob(b => save_as(b, file(net.who) + '.png')); });
  $('.as-page').addEventListener('click', async () => { await document.fonts.ready; const own = mine.filter(n => n.cast && n.qs.length); save_as(album(net.example ? [net] : own), net.example ? file(net.who) + '.html' : 'question-lens-session.html'); });

  // === Twelve pieces of net, drawn by hand, each pulled in its own way ===
  const FISH = 'M245 218C285 160 335 139 397 139C500 139 560 205 560 287C560 370 480 420 397 420C330 420 285 392 247 357C238 348 228 350 222 362C208 390 182 408 160 407C146 406 142 396 147 380C152 345 165 335 188 310C197 300 197 296 189 284C172 260 155 245 143 225C130 198 140 178 158 178C180 178 200 208 222 230C231 238 239 230 245 218ZM484 300A32 32 0 1 0 420 300A32 32 0 1 0 484 300Z';
  function patch(id) {
    let seed = [...id].reduce((s, c) => s * 31 + c.charCodeAt(0) | 0, 7); const any = (a = 0, b = 1) => { seed = seed * 1664525 + 1013904223 | 0; return a + (seed >>> 0) / 4294967296 * (b - a); }; // the same hand every time
    const line = (pts, cls = '') => `<path${cls && ` class="${cls}"`} stroke-width="${any(.75, 1.35).toFixed(2)}" opacity="${any(.62, 1).toFixed(2)}" d="${pts}"/>`;
    const net = (o = {}) => {
      const { gap = 11, bend = (x, y) => [x, y], turn = 0, r = 44, cx = 50, cy = 50, keep = () => true } = o; let all = '';
      for (const s of [1, -1]) for (let c = -13; c <= 13; c++) {
        const off = c * gap + any(-.8, .8), tilt = any(-.02, .02), p1 = any(0, 6), p2 = any(0, 6), rr = r + any(-2.2, 1.2), a = (45 * s + turn) * Math.PI / 180 + tilt; let d = '', pen = false;
        for (let u = -66; u <= 66; u += 3) { const v = off + Math.sin(u * .09 + p1) * .55 + Math.sin(u * .27 + p2) * .25, [X, Y] = bend(50 + u * Math.cos(a) - v * Math.sin(a), 50 + u * Math.sin(a) + v * Math.cos(a)), ok = (X - cx) ** 2 + (Y - cy) ** 2 < rr * rr && keep(X, Y); if (ok) d += (pen ? 'L' : 'M') + X.toFixed(1) + ' ' + Y.toFixed(1); pen = ok; }
        if (d) all += line(d);
      }
      return all;
    };
    const loop = (x, y, r, cls = '') => [0, 1].map(() => { const from = any(0, 6), p = any(0, 6), w = r * .012 + .25; let d = ''; for (let i = 0; i <= 50; i++) { const t = from + i / 47 * TAU, q = r + Math.sin(t * 2 + p) * w + Math.sin(t * 3 + p * 2) * w * .6 + (i / 50 - .5) * w; d += (i ? 'L' : 'M') + (x + Math.cos(t) * q).toFixed(1) + ' ' + (y + Math.sin(t) * q).toFixed(1); } return line(d, cls); }).join('');
    const f = (x, y, s, cls, flip = 1) => `<path class="${cls}" fill-rule="evenodd" transform="translate(${x} ${y}) rotate(${any(-5, 5).toFixed(1)}) scale(${.068 * s * flip} ${.068 * s}) translate(-355 -285)" d="${FISH}"/>`;
    const pull = (tx, ty, much, wide) => (x, y) => { const g = much * Math.exp(-((x - tx) ** 2 + (y - ty) ** 2) / wide); return [x + (tx - x) * g, y + (ty - y) * g]; };
    const art = {
      yesno: () => net({ gap: 5, r: 30 }) + loop(50, 50, 30) + f(50, 50, 1.3, 'out'),
      leading: () => net({ gap: 10, bend: pull(74, 32, .8, 1500) }) + f(74, 32, .85, 'in'),
      double: () => net({ gap: 13 }) + `<g class="second">${net({ gap: 13, turn: 17 })}</g>`,
      imagined: () => `<g class="dashed">${net({ gap: 13 })}</g>` + f(50, 50, 1.4, 'ghost'),
      presumed: () => net() + f(34, 35, .95, 'in') + f(65, 64, .95, 'in', -1),
      highlight: () => net({ gap: 9, bend: (x, y) => { const g = Math.exp(-((x - 50) ** 2) / 90); return [x + (50 - x) * g * .35, y + 14 - 38 * g * clamp((95 - y) / 60)]; }, keep: (x, y) => y > 46 - 34 * Math.exp(-((x - 50) ** 2) / 70) }) + f(50, 14, .5, 'in'),
      ourwords: () => net({ gap: 12, keep: x => x < 44 }) + `<g class="second">${net({ gap: 7, keep: x => x > 56 })}</g>`,
      ownhabits: () => net({ gap: 12, keep: (x, y) => y > 53 }) + line('M7 51Q30 49.6 52 51.2T93 50.6') + f(50, 32, 1.1, 'in') + `<g transform="matrix(1 0 0 -1 0 102)">${f(50, 32, 1.1, 'ghost')}</g>`,
      secondhand: () => net({ gap: 7, r: 21, cx: 38, cy: 57 }) + loop(38, 57, 21) + line('M23 72L12 83') + f(73, 28, .8, 'out') + '<path class="dashed" d="M54 43L63 35"/>',
      stayed: () => net({ keep: (x, y) => (x - 67) ** 2 + (y - 60) ** 2 > 330 }) + f(33, 36, .85, 'in') + f(68, 61, .85, 'out'),
      polite: () => { const top = x => 62 - 26 * ((x - 50) / 45) ** 2; return net({ gap: 9, bend: (x, y) => [x, y + 10 - 20 * ((x - 50) / 45) ** 2], keep: (x, y) => y > top(x) }) + line('M8 40Q50 84 92 40') + f(34, 29, .62, 'in') + f(66, 29, .62, 'in', -1); },
      heavy: () => net({ gap: 9, bend: (x, y) => { const g = Math.exp(-((x - 50) ** 2) / 220); return [x + (50 - x) * g * .55, y + 26 * g * Math.max(0, y / 100)]; }, keep: (x, y) => y > 18 }) + f(50, 80, .95, 'in'),
    }[id];
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><g filter="url(#pencil)">${loop(50, 50, 47)}${art ? art() : ''}</g></svg>`;
  }
  function patches() { $$('.patch[data-patch]').forEach(e => { if (!e.firstChild) e.innerHTML = patch(e.dataset.patch); }); }

  colours(); patches(); lens.classList.add('runs');
  function arrive() {
    const m = /^#net=([\w-]+)$/.exec(location.hash);
    if (m) { const n = unpack(m[1]); history.replaceState(null, '', location.pathname); if (n) { const same = mine.find(o => pack(o) === pack(n)); if (!same) { if (mine.length >= 12) mine.shift(); mine.push(n); save(); } return open(same || n, true); } }
    if (location.hash === '#new') return fresh();
    open(mine[mine.length - 1] || examples[0], true);
  }
  addEventListener('hashchange', () => { if (/^#(?:net=|new$)/.test(location.hash)) arrive(); });
  size(); arrive();
  lens.reads = read; // handy for trying out the rules in the console
  lens.holds = held;
})();
