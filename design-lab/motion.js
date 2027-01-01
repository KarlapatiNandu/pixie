/* Pixie design lab: the moving parts of the report and Projects (docs/specs/pilot-screens-2.md).
 * The HTML from pages.js is always the finished picture. This file only plays the way there, so Reduce Motion simply skips it. */
(function (root) {
  'use strict';
  const L = root.PixieLayouts, G = root.PixiePages, { dur, clock, hours, esc } = L, { W } = G;
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches || document.documentElement.classList.contains('paused');
  const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = t => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), part = (t, a, b) => ease(clamp((t - a) / (b - a)));
  const zoom = el => el.closest('.screen').getBoundingClientRect().width / 402;      // the lab scales the phone to fit the window

  function loop(step) {
    let on = true, last;
    const f = now => { if (!on) return; const dt = Math.min(.032, (now - (last ?? now - 16)) / 1000); last = now; if (step(dt) !== false) requestAnimationFrame(f); else on = false; };
    requestAnimationFrame(f);
    return { stop: () => { on = false; }, running: () => on };
  }

  /* All the timing in one place, in seconds. The app copies this table (docs/specs/pilot-screens-2.md). */
  const T = {
    wake: .16, tide: [.04, .8], unroll: [.18, .95], drops: [1, 1.62],          // opening the report
    fly: .46, lift: .28, hold: .1, slam: .12, stop: .1, home: .46,             // delivering an answered hour
    hops: 1.1, hop: [.12, .42]                                                  // every further hour is a hop: together at most `hops`, each within `hop`
  };
  const LIFT = -60, SMALL = .62;                        // how high Pixie lifts an hour (pt), and Pixie's size up there

  /* ── the sea ──
   * play: 'open' takes Today's ring, unrolls it and drops the whole day in. 'drop' is an answered hour: Pixie flies over and dunks it. Anything else just floats.
   * from: where Today's ring was, so the report's ring starts exactly there. */
  const STRIP = -62, SEA_W = 402, COLS = 68, STEP = SEA_W / (COLS - 1), LEFT = 112;   // LEFT: how far the lanes sit from the screen's edge
  const FLOAT = [{ k: 95, c: 7, bob: 2.4 }, { k: 60, c: 8, bob: 1.8 }, { k: 42, c: 8, bob: 1.2 }, { k: 26, c: 7, bob: .6 }];     // work is buoyant, slacking is heavy

  /* A line of little springs: push one and the ripple runs along the surface. */
  function water(svg) {
    const high = new Float32Array(COLS), speed = new Float32Array(COLS), deep = +svg.dataset.deep, [surf, back, edge] = ['.front', '.back', '.edge'].map(q => svg.querySelector(q));
    const dots = [...svg.querySelectorAll('.bub')].map(el => ({ el, on: false })), bubbles = dots.slice(0, 5), spray = dots.slice(5);
    let t = 0;
    /* Down where it hits, up on both sides, and nothing in total: water gets pushed aside, it doesn't disappear. */
    const push = new Float32Array(COLS);
    function splash(x, power) {
      let mean = 0;
      for (let i = 0; i < COLS; i++) { const far = ((i * STEP - x) / 17) ** 2; push[i] = (1 - 2 * far) * Math.exp(-far); mean += push[i] / COLS; }
      for (let i = 0; i < COLS; i++) speed[i] += power * (push[i] - mean);
    }
    const at = x => { const i = clamp(x / STEP, 0, COLS - 1.01), k = Math.floor(i), f = i - k; return high[k] * (1 - f) + high[k + 1] * f + 1.9 * Math.sin(x * .021 + t * 1.25) + 1.1 * Math.sin(x * .047 - t * 1.7); };
    function bubble(x, y, size) { const b = bubbles.find(k => !k.on); if (b) Object.assign(b, { on: true, y, x0: x, size, phase: Math.random() * 6 }); }
    /* Drops thrown up by a hard landing. */
    function burst(x, count, power) { for (let i = 0; i < count; i++) { const b = spray.find(k => !k.on); if (!b) return; const side = (i / Math.max(1, count - 1) - .5) * 2; Object.assign(b, { on: true, x: x + side * 9, y: -4, vx: side * (60 + Math.random() * 50), vy: -power * (1 - Math.abs(side) * .35) * (.8 + Math.random() * .35), size: 1.6 + Math.random() * 2 }); b.el.classList.add('spray'); } }
    function step(dt) {
      t += dt;
      for (let pass = 0; pass < 2; pass++) for (let i = 0; i < COLS; i++) speed[i] += ((high[Math.max(0, i - 1)] + high[Math.min(COLS - 1, i + 1)] - 2 * high[i]) * 240 - high[i] * 16 - speed[i] * 1.5) * dt;
      for (let i = 0; i < COLS; i++) high[i] = clamp(high[i] + speed[i] * dt, -18, 18);
      let line = '', far = '';
      for (let i = 0; i < COLS; i++) { const x = i * STEP, go = i ? 'L' : 'M'; line += `${go}${x.toFixed(1)} ${at(x).toFixed(2)}`; far += `${go}${x.toFixed(1)} ${(-4 + 2.6 * Math.sin(x * .017 - t * .9 + 2) - high[i] * .35).toFixed(2)}`; }
      edge.setAttribute('d', line); surf.setAttribute('d', `${line}V${deep}H0Z`); back.setAttribute('d', `${far}V60H0Z`);
      for (const b of bubbles) if (b.on) {
        b.y -= (26 + b.size * 9) * dt; const x = b.x0 + 3 * Math.sin(t * 3 + b.phase);
        if (b.y < G.LH * 2) b.on = false;                // gone before the lanes above, so nobody reads a bubble as data
        b.el.setAttribute('cx', x.toFixed(1)); b.el.setAttribute('cy', b.y.toFixed(1)); b.el.setAttribute('r', b.on ? b.size.toFixed(1) : 0);
      }
      for (const b of spray) if (b.on) {
        b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.y > at(b.x) && b.vy > 0) { b.on = false; splash(b.x, 24); }
        b.el.setAttribute('cx', b.x.toFixed(1)); b.el.setAttribute('cy', b.y.toFixed(1)); b.el.setAttribute('r', b.on ? b.size.toFixed(1) : 0);
      }
    }
    return { splash, at, bubble, burst, step };
  }

  /* Nothing logged: Pixie sleeps on the water and rides every wave you make. */
  function drift(page) {
    const box = page.querySelector('.drift'), svg = box.querySelector('.sea'), px = box.querySelector('.px'), w = water(svg);
    page.querySelector('.rep').classList.add('told');
    if (calm()) return () => {};
    let snore = 1, t = 0, tilt = 0;
    const run = loop(dt => {
      if (calm()) return false;
      t += dt; w.step(dt); const y = w.at(201); tilt += ((w.at(236) - w.at(166)) * .55 - tilt) * Math.min(1, dt * 7);
      px.style.transform = `translate(${4 * Math.sin(t * .5)}px,${y * 1.3}px) rotate(${tilt}deg)`;
      if (t > snore) { snore = t + 2.4; for (let i = 0; i < 3; i++) w.bubble(178 + Math.random() * 46, 40 + i * 12, 1.4 + Math.random() * 2); }
    });
    let last = null;
    const touch = ev => { const q = svg.getBoundingClientRect(), x = (ev.clientX - q.x) / q.width * 402; if (last === null || Math.abs(x - last) > 5) w.splash(x, last === null ? 340 : 100); last = x; };
    box.addEventListener('pointerdown', ev => { last = null; touch(ev); }); box.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' || ev.buttons) touch(ev); });
    return run.stop;
  }

  function sea(page, d, { play, from, fresh = [] } = {}) {
    const box = page.querySelector('.lanes'), rep = page.querySelector('.rep');
    if (!box) return page.querySelector('.drift') ? drift(page) : () => {};
    const H = G.LH * 4, svg = box.querySelector('.flat'), tide = box.querySelector('.sea'), w = water(tide), { splash, bubble, burst, at: surface } = w, px = page.querySelector('.px'), tip = box.querySelector('.tip'), sums = [...box.querySelectorAll('li b')];
    const still = calm(), full = play === 'open' && !still, dunk = play === 'drop' && !still, list = G.marks(d);
    const blocks = [...svg.querySelectorAll('[data-e]')].map(el => {
      const e = list[el.dataset.e], turn = dunk ? fresh.indexOf(e.at) : -1, home = G.home(e), falls = full || turn >= 0;
      /* state: 'strip' waits up there, 'hung' is a blank hour above the water, 'held' is in Pixie's hands, 'fall' is in the air, 'in' floats in its lane. */
      return { el, e, n: e.gap ? null : G.lane(e), home, turn, ask: svg.querySelector(`[data-at="${e.at}"]`), y: turn >= 0 ? G.HANG : full ? STRIP : home, v: 0, grow: full ? 0 : 1, gv: 0, state: turn >= 0 ? 'hung' : full ? 'strip' : 'in', landed: !falls, size: 1, go: mix(...T.drops, (e.at - 360) / 960) };
    });
    const blankOf = e => ({ at: e.at, min: 60, gap: true });
    const midX = e => LEFT + (e.at + (e.min ?? 60) / 2 - 360) / 960 * W, z = zoom(box), a = svg.getBoundingClientRect(), pad = px.getBoundingClientRect();
    const visits = blocks.filter(b => b.turn >= 0).sort((i, j) => i.e.at - j.e.at);
    visits.forEach(b => {                                // still blank until Pixie gets there
      b.el.setAttribute('class', 'gone'); b.ask = svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'text'));
      b.ask.setAttribute('class', 'qm'); b.ask.textContent = '?'; b.ask.setAttribute('x', midX(blankOf(b.e)) - LEFT);
    });
    let org, r = 146, start = null;
    if (full) {
      const c = from || { x: pad.x + pad.width / 2, y: pad.y + pad.height / 2 + 96 * z, r: 146 * z };
      r = c.r / z; org = { x: (c.x - a.x) / z, y: (c.y - a.y) / z - r };
      start = { x: (c.x - pad.x - pad.width / 2) / z, y: (c.y - pad.y - pad.height / 2) / z - 7, s: 190 / 132 };
      rep.classList.add('rolling', 'hush', 'curtain');
    }
    if (dunk) rep.classList.add('hush');
    const isle = page.querySelector('.island .it'), mini = page.querySelector('.island .ii');
    const showSums = () => sums.forEach(b => { const n = +b.dataset.lane, m = blocks.reduce((t, k) => t + (k.n === n && k.landed ? k.e.min || 0 : 0), 0); b.textContent = m ? dur(m) : ''; if (dunk && !n && isle) isle.textContent = b.textContent; });
    if (full || dunk) showSums();

    /* Pixie must not give the verdict away: it wakes up with its everyday face, watches, and only then makes up its mind. */
    const busy = d.entries.some(e => e.pending), mine = [px.innerHTML, mini?.innerHTML];
    let looks = [], ears = [];
    function face(mood) {                                // no mood: the one that belongs to the verdict
      px.innerHTML = mood ? root.PixieMascots.svg('pixie', mood, { label: false }) : mine[0];
      if (mini) mini.innerHTML = mood && mood !== 'holding' ? root.PixieMascots.svg('pixie', mood, { mini: true, label: false }) : mood ? mini.innerHTML : mine[1];
      looks = [...px.querySelectorAll('.m-look')]; ears = [...px.querySelectorAll('.m-ear')];
    }
    let asleep = full && !!from;
    if (!busy && (full || dunk)) face(asleep ? 'sleepy' : 'supervising');
    if (full || dunk) px.classList.add('aloft');

    /* Eyes follow whatever falls. Work perks the ears up, slacking makes Pixie flinch. */
    const own = { x: (pad.x + pad.width / 2 - a.x) / z, y: (pad.y + pad.height / 2 - a.y) / z }, look = { x: 0, y: 0 }, ear = { a: 0, v: 0 }, duck = { a: 0, v: 0 };
    let prey = null;
    function feel(n) { ear.v += [420, 150, 70, -760][n]; duck.v += n === 3 ? 2.6 : n === 0 ? -.7 : .5; }
    function watch(dt) {
      prey = blocks.findLast(b => b.state === 'fall' || b.state === 'held') || (blocks.some(b => !b.e.gap && !b.landed) ? prey : null);
      const to = prey ? { x: clamp((midX(prey.e) - LEFT - own.x) / 120, -1, 1) * 6.5, y: clamp((prey.y - own.y) / 130, -1, 1) * 6 } : { x: 0, y: 0 }, k = Math.min(1, dt * 16);
      look.x += (to.x - look.x) * k; look.y += (to.y - look.y) * k;
      ear.v += (-190 * ear.a - 21 * ear.v) * dt; ear.a = clamp(ear.a + ear.v * dt, -46, 26); duck.v += (-240 * duck.a - 14 * duck.v) * dt; duck.a = clamp(duck.a + duck.v * dt, -.12, .2);
      looks.forEach(el => { el.style.transform = `translate(${look.x.toFixed(2)}px,${look.y.toFixed(2)}px)`; }); ears.forEach(el => { el.style.transform = `rotate(${ear.a.toFixed(1)}deg)`; });
    }

    let t = 0, told = !(full || dunk), held = null, nextBubble = 2;
    /* A delivery: fly over, grab the first hour, lift it, slam it in. Every other hour is a hop that treads it under. Then home. */
    const count = visits.length, hop = clamp(T.hops / Math.max(1, count - 1), ...T.hop), lifted = T.fly + T.lift, drop = lifted + T.hold, slam = drop + T.slam;
    const tread = k => slam + .08 + k * hop, leave = (count > 1 ? tread(count - 1) : slam) + T.stop, back = leave + T.home;
    const over = (b, feet) => ({ x: Math.min(midX(blankOf(b.e)) - LEFT, feet ? 252 : 999) - own.x, y: G.HANG - (feet ? 46 : 17) - own.y, s: SMALL });
    const settleIn = (b, v) => { b.state = 'fall'; b.v = v; b.size = 0; b.hard = v; b.ask?.remove(); b.ask = null; b.el.setAttribute('class', b.e.min === null ? 'blk untimed' : 'blk'); };
    const lob = (i, j, f, high, spin = 16) => `translate(${mix(i.x, j.x, f)}px,${mix(i.y, j.y, f) - high * Math.sin(Math.PI * f)}px) scale(${mix(i.s, j.s, f)}) rotate(${Math.sign(j.x - i.x) * spin * Math.sin(Math.PI * f)}deg)`;
    const HOME = { x: 0, y: 0, s: 1 };
    let pose = 0, wears = 'supervising';
    const wear = mood => { if (mood !== wears) { wears = mood; face(mood); } }, feels = b => wear(b.n === 0 ? 'pleased' : 'supervising');      // glad about work, and only about work
    function deliver() {
      const b = visits[0], at0 = over(b, false);
      if (t < T.fly) { px.style.transform = lob(HOME, at0, ease(t / T.fly), 34); return; }
      if (pose === 0) { pose = 1; wear('holding'); b.state = 'held'; b.ask?.remove(); b.ask = null; b.el.setAttribute('class', b.e.min === null ? 'blk untimed' : 'blk'); }
      if (t < slam) {
        const q = clamp((t - T.fly) / T.lift), rise = 1 + 2.7 * (q - 1) ** 3 + 1.7 * (q - 1) ** 2, down = clamp((t - drop) / T.slam) ** 2, y = t < drop ? LIFT * rise : mix(LIFT, 20, down);
        b.y = G.HANG + y; px.style.transform = `translate(${at0.x}px,${at0.y + y}px) scale(${SMALL * (1 - .1 * down)},${SMALL * (1 + .16 * down)}) rotate(${t < drop ? 5 * Math.sin(t * 46) * q : 0}deg)`;
        return;
      }
      if (pose === 1) { pose = 2; settleIn(b, 820); feels(b); }
      const n = clamp(Math.ceil((t - slam - .08) / hop), 1, count - 1), prev = k => (k ? over(visits[k], true) : { ...at0, y: at0.y + 14 });
      visits.forEach((v, k) => { if (k && v.state === 'hung' && t >= tread(k)) { settleIn(v, 640); feels(v); } });
      if (t > leave) wear('supervising');
      if (count > 1 && t < tread(count - 1)) { px.style.transform = lob(prev(n - 1), prev(n), clamp((t - (n > 1 ? tread(n - 1) : slam)) / (n > 1 ? hop : hop + .08)), 12 + 50 * hop, 10); return; }
      const last = prev(count - 1);
      px.style.transform = t < leave ? `translate(${last.x}px,${last.y}px) scale(${SMALL * 1.14},${SMALL * .84})` : t < back ? lob(last, HOME, ease((t - leave) / T.home), 30) : '';
    }
    function pixie(dt) {
      if (full) {
        const k = 1 - part(t, ...T.unroll), low = 1 - part(t, ...T.tide);
        tide.style.transform = low > .001 ? `translateY(${540 * low}px)` : '';           // the tide comes in
        if (asleep && t > T.wake) { asleep = false; if (!busy) face('supervising'); px.classList.add('wake'); }
        if (!told) watch(dt);
        px.style.transform = k > .001 ? `translate(${start.x * k}px,${start.y * k}px) scale(${1 + (start.s - 1) * k})` : told ? '' : `translateY(${duck.a * 40}px) rotate(${look.x * .9}deg) scale(${1 + duck.a * .6},${1 - duck.a})`;
      } else if (dunk && count && !told) { if (pose !== 1) watch(dt); deliver(); }
    }

    /* Blank hours side by side stay one raft while Pixie takes them away one by one. The first one draws for all of them. */
    function raftsOf() {
      const out = new Map(); let lead = null;
      blocks.filter(b => b.state === 'hung' || (b.e.gap && G.hang)).sort((i, j) => i.e.at - j.e.at).forEach(b => {
        const min = b.e.gap ? b.e.min : 60, r = lead && out.get(lead);
        if (r && r.at + r.min === b.e.at) { r.min += min; out.set(b, null); } else { lead = b; out.set(b, { at: b.e.at, min, gap: true }); }
      });
      return out;
    }

    function step(dt) {
      t += dt; w.step(dt); pixie(dt);
      const u = full ? part(t, ...T.unroll) : 1, rafts = dunk ? raftsOf() : null;
      for (const b of blocks) {
        const x = midX(b.e), top = surface(x), still2 = b.e.gap && G.hang;
        if (b.state === 'strip' && t >= b.go) b.state = b.e.gap ? 'in' : 'fall';
        if (b.state === 'fall') {
          b.v += 1700 * dt; b.y += b.v * dt;
          if (b.y + 8 > top) { b.state = 'in'; splash(x, b.hard ? b.hard * .62 : 210 + 4 * Math.min(100, b.e.min || 20)); if (b.hard) burst(x, b.hard > 700 ? 7 : 3, b.hard * .42); feel(b.n); b.v *= .5; }
        } else if (b.state === 'hung' || (b.state === 'in' && still2)) {          // blank hours hover: not in the water, so not judged
          const aim = G.HANG + 2.4 * Math.sin(t * 1.9 + b.e.at * .006) + (held === b ? -5 : 0);
          b.v += (-80 * (b.y - aim) - 9 * b.v) * dt; b.y += b.v * dt; b.grow = clamp(b.grow + dt * 3);
        } else if (b.state === 'in' && b.e.gap) {
          b.gv += (-70 * (b.grow - 1) - 11 * b.gv) * dt; b.grow += b.gv * dt;
        } else if (b.state === 'in') {
          const f = FLOAT[b.n], aim = b.home + f.bob * Math.sin(t * 1.4 + b.e.at * .013) + (held === b ? -7 : 0);
          b.v += (-f.k * (b.y - aim) - f.c * b.v) * dt; b.y += b.v * dt;
          if (!b.landed && Math.abs(b.y - b.home) < 16) { b.landed = true; showSums(); if (b.n === 3) bubble(x, b.y - 12, 2); }
        }
        if (b.size < 1 && b.state !== 'held') b.size = Math.min(1, b.size + dt * 6);          // from the blank hour's width to its own
        const column = b.e.gap && !G.hang, g = clamp(b.grow, 0, 1.06), y = column ? mix(STRIP, H / 2, g) : b.y;
        const raft = rafts?.get(b);
        b.el.setAttribute('d', raft === null ? '' : G.shape(raft ? raft : b.state === 'held' ? { ...b.e, min: 60 } : b.size < 1 ? { ...b.e, min: mix(60, b.e.min ?? 60, b.size) } : b.e, { u, r, org, strip: STRIP, y, half: column ? mix(11, H / 2 - 3, g) : b.state === 'hung' ? 13 : undefined }));
        b.el.classList.toggle('held', held === b);
        if (b.ask) {
          if (raft) { b.ask.setAttribute('x', midX(raft) - LEFT); b.ask.classList.toggle('raft', raft.min > 60); }
          b.ask.style.opacity = raft === null ? 0 : full ? clamp(b.grow * 1.6 - .6) : 1; if (!column) b.ask.setAttribute('y', b.y + 5); }
      }
      if (t > nextBubble) { const low = blocks.filter(b => b.n === 3 && b.landed); nextBubble = t + 1.4 + Math.random() * 2; if (low.length) { const b = low[Math.floor(Math.random() * low.length)]; bubble(midX(b.e) + (Math.random() - .5) * 12, b.y - 14, 1.4 + Math.random() * 1.2); } }
      if (full && t > 1.2) rep.classList.remove('rolling');
      if (!told && t > .6 && blocks.every(b => b.e.gap || b.landed) && (full || t > back)) tell();
      if (calm()) { finish(); return false; }
    }
    function tell() { told = true; px.style.transform = ''; px.classList.remove('aloft', 'wake'); if (!busy) { face(); px.classList.add('wake'); } rep.classList.remove('hush', 'rolling', 'curtain'); rep.classList.add('told'); if (full) rep.classList.add('risen'); }
    /* A tap during the show skips to the end of it. */
    function finish() {
      asleep = false; t = Math.max(t, 20); blocks.forEach(b => { if (b.turn >= 0 && b.ask) { b.el.setAttribute('class', b.e.min === null ? 'blk untimed' : 'blk'); b.ask?.remove(); b.ask = null; } Object.assign(b, { state: 'in', y: b.home, v: 0, grow: 1, size: 1, landed: true }); b.el.setAttribute('d', G.shape(b.e)); if (b.ask) b.ask.style.opacity = 1; });
      px.style.transform = tide.style.transform = ''; showSums(); tell();
    }
    const run = still ? null : loop(step);
    rep.addEventListener('pointerdown', () => { if (!told) finish(); });

    /* A finger on the water: it ripples, and the log under it says its name. */
    let lastX = null;
    const touch = ev => {
      const q = svg.getBoundingClientRect(), x = (ev.clientX - q.x) / z, m = 360 + x / W * 960;
      const b = blocks.map(k => ({ k, off: Math.max(k.e.at - m, m - k.e.at - (k.e.min ?? 60), 0) })).sort((i, j) => i.off - j.off)[0];
      if (lastX === null || Math.abs(x - lastX) > 5) { splash(x + LEFT, lastX === null ? 260 : 80); lastX = x; }
      if (!b || b.off > 12 || x < -14 || x > W + 14) return lift();
      held = b.k; const e = b.k.e, cx = midX(e);
      tip.innerHTML = e.gap ? `<b>${hours(e.at, e.min)}</b> unaccounted` : `<b>${esc(e.t)}</b> ${clock(e.at)}`;
      tip.hidden = false; const half = tip.offsetWidth / 2; tip.style.left = `${clamp(cx, half + 10, SEA_W - half - 10)}px`; tip.style.top = `${(e.gap ? (G.hang ? G.HANG - 20 : 4) : b.k.home - 24) - tip.offsetHeight}px`;
    };
    const lift = () => { held = null; lastX = null; tip.hidden = true; };
    box.addEventListener('pointerdown', touch);
    box.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' || ev.buttons) touch(ev); });
    ['pointerleave', 'pointerup', 'pointercancel'].forEach(k => box.addEventListener(k, ev => { if (k !== 'pointerup' || ev.pointerType !== 'mouse') lift(); }));
    return () => run?.stop();
  }

  /* ── the month strip: bars rise like a wave, and swell under a finger ── */
  function strip(page, { grow = true } = {}) {
    const box = page.querySelector('.strip');
    if (!box) return () => {};
    const bars = [...box.querySelectorAll('rect')].map((el, n) => ({ el, n, k: +el.dataset.k, min: +el.dataset.min, s: grow && !calm() ? 0 : 1, v: 0 })), svg = box.querySelector('svg'), tip = box.querySelector('.tip'), sum = page.querySelector('.since b');
    const marks = [...box.querySelectorAll('[data-k]')];
    let t = 0, at = null, run, most = 5;
    const draw = () => {
      bars.forEach(b => { b.el.style.transform = `scaleY(${Math.max(.02, b.s).toFixed(3)})`; });
      if (sum && grow) { const n = Math.round(bars.reduce((a, b) => a + b.min * clamp(b.s), 0) / 5) * 5; most = t > 1.5 ? +sum.dataset.min : Math.max(most, Math.min(+sum.dataset.min, n)); sum.textContent = dur(most); }
    };
    const step = dt => {
      t += dt; let busy = t < 1.6;
      bars.forEach(b => {
        const aim = t < .16 + b.n * .045 && grow ? 0 : 1 + (at === null ? 0 : .42 * Math.exp(-(((b.k - at) / 2.2) ** 2)));
        b.v += (-210 * (b.s - aim) - 15 * b.v) * dt; b.s += b.v * dt; if (Math.abs(b.s - aim) + Math.abs(b.v) > .004) busy = true;
      });
      draw(); return busy || at !== null;
    };
    const wake = () => { if (!calm() && !run?.running()) run = loop(step); };
    if (grow && !calm()) { draw(); wake(); }
    const touch = ev => {
      const q = svg.getBoundingClientRect(), z = q.width / 362; at = clamp((ev.clientX - q.x) / z / (362 / 28) - .5, 0, 27);
      const near = marks.map(m => ({ m, off: Math.abs(+m.dataset.k - at) })).sort((a, b) => a.off - b.off)[0];
      marks.forEach(m => m.classList.toggle('hot', m === near.m)); tip.hidden = false; tip.innerHTML = near.m.dataset.say;
      const half = tip.offsetWidth / 2; tip.style.left = `${clamp((+near.m.dataset.k + .5) * 362 / 28, half - 10, 372 - half)}px`; wake();
    };
    const lift = () => { at = null; tip.hidden = true; marks.forEach(m => m.classList.remove('hot')); wake(); };
    box.addEventListener('pointerdown', touch);
    box.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' || ev.buttons) touch(ev); });
    ['pointerleave', 'pointerup', 'pointercancel'].forEach(k => box.addEventListener(k, ev => { if (k !== 'pointerup' || ev.pointerType !== 'mouse') lift(); }));
    return () => run?.stop();
  }

  /* ── from one page to the next: whatever exists on both (a project's name, Pixie) travels, the rest makes room ── */
  const SPRING = 'linear(0,.009,.037 2.3%,.153 5%,.653 13.6%,.852 18%,.985 22.6%,1.03 25.2%,1.056 28%,1.066 31.2%,1.061 35%,1.016 47.6%,.999 56%,.996 66%,1)';
  const snap = base => ({ ghost: base.cloneNode(true), top: base.querySelector('.scroll')?.scrollTop || 0, at: new Map([...base.querySelectorAll('[data-fly]')].map(el => [el.dataset.fly, { box: el.getBoundingClientRect(), font: parseFloat(getComputedStyle(el).fontSize), w: el.offsetWidth }])) });
  const hide = el => { el.style.visibility = 'hidden'; };
  function ghostOf(base, before, above) {
    const g = before.ghost; g.className = 'base ghost'; g.inert = true; g.setAttribute('aria-hidden', 'true'); g.querySelectorAll('.status,.island').forEach(hide);
    base[above ? 'after' : 'before'](g); const s = g.querySelector('.scroll'); if (s) s.scrollTop = before.top;
    setTimeout(() => g.remove(), 420);
    return g;
  }
  const away = (el, to, ms, delay = 0, easing = 'ease-in') => el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: to }], { duration: ms, delay, easing, fill: 'both' });

  /* Today to report: the ring stays (motion.sea takes it over), its icons fade, and everything below drops away. */
  function liftOff(base, before) {
    if (calm()) return;
    const g = ghostOf(base, before, true), z = zoom(base), [was, is] = [g, base].map(x => x.querySelector('.top small')), left = el => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().x; };
    g.querySelectorAll('.dial path:not(.ic):not(.now),.hero .m').forEach(hide);
    is.animate([{ transform: `translateX(${(left(was) - left(is)) / z}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1,.4,1)' }); hide(was);          // the date slides to the middle
    base.querySelector('.top .tb').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 170, fill: 'backwards' });
    [...g.querySelector('.body').children].forEach((el, i, all) => (el.querySelector('.hero') ? away(el, 'none', 230) : i ? away(el, 'translateY(90px)', 200, (all.length - 1 - i) * 16) : away(el, 'none', 180)));   // the bottom goes first, before the water gets there
  }

  function travel(base, before, dir = 1, leave = true) {
    if (calm()) return;
    const z = zoom(base), bar = base.querySelector('.tabbar'), room = base.querySelector('.scroll');
    if (room) { room.classList.add('flying'); setTimeout(() => room.classList.remove('flying'), 860); }          // Pixie jumps higher than the list begins
    if (leave) {
      const g = ghostOf(base, before), old = g.querySelector('.tabbar');
      g.querySelectorAll('[data-fly]').forEach(el => { if (base.querySelector(`[data-fly="${CSS.escape(el.dataset.fly)}"]`)) hide(el); });
      [...g.querySelector('.body').children].forEach(el => { if (el !== old) away(el, `translateX(${-24 * dir}px)`, 90, 0, 'ease-out'); });          // gone before a name flies across them
      if (old) bar ? hide(old) : away(old, 'translateY(96px)', 260);
      if (bar && !old) bar.animate([{ transform: 'translateY(110px)' }, { transform: 'none' }], { duration: 560, easing: SPRING });
      base.querySelectorAll('.page .top .tb').forEach(el => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 170, fill: 'backwards' }));
    }
    base.querySelectorAll('[data-fly]').forEach(el => {
      const o = before.at.get(el.dataset.fly), n = el.getBoundingClientRect(), isPixie = el.dataset.fly === 'pixie';
      if (!o) return;
      const s = isPixie ? o.w / el.offsetWidth : o.font / parseFloat(getComputedStyle(el).fontSize), dx = (o.box.x - n.x) / z, dy = (o.box.y - n.y) / z;
      if (Math.abs(dx) + Math.abs(dy) < 1 && Math.abs(s - 1) < .01) return;
      el.style.transformOrigin = '0 0';
      el.animate([{ transform: `translate(${dx}px,${dy}px) scale(${s})` }, { transform: 'none' }], { duration: 780, easing: SPRING });
      if (isPixie) el.firstElementChild.animate([{ transform: 'none' }, { transform: `translateY(${-clamp((n.y - base.getBoundingClientRect().y) / z - 60, 12, 34)}px) rotate(${dx > 0 ? 14 : -14}deg) scale(1.12)`, offset: .38 }, { transform: 'translateY(0) scale(1.08,.86)', offset: .74 }, { transform: 'none' }], { duration: 820, easing: 'ease-in-out' });
    });
    const known = [...base.querySelectorAll('[data-in]')].filter(el => leave || !before.at.has(el.dataset.in));
    known.forEach((el, i) => { const fly = el.querySelector('[data-fly]'), flying = fly && before.at.has(fly.dataset.fly); el.animate([{ opacity: flying ? 1 : 0, transform: flying ? 'none' : `translate(${26 * dir}px,18px)` }, { opacity: 1, transform: 'none' }], { duration: 620, delay: (leave ? 90 : 0) + Math.min(i, 9) * 45, easing: SPRING, fill: 'backwards' }); });
  }

  root.PixieMotion = { sea, strip, snap, travel, liftOff, calm, STRIP, T };
})(typeof window !== 'undefined' ? window : globalThis);
