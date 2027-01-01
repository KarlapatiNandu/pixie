/* Pixie design lab: the pages around Today. End-of-day report and Projects (docs/specs/pilot-screens-2.md).
 * Everything here turns data into HTML. What a tap does lives in screens.js. */
(function (root) {
  'use strict';
  const L = root.PixieLayouts, { icon, esc, clock, dur, col, BUCKETS } = L, M = () => root.PixieMascots;
  const btn = (act, cls, inner, attr = '') => `<button type="button" class="${cls}" data-act="${act}" ${attr}>${inner}</button>`;
  const shell = (o, d, cls, inner) => `${L.status(d)}${L.island(o, d)}<div class="body page ${cls}">${inner}</div>`;
  const pixie = (mood, cls = 'px') => `<span class="${cls}" ${/^perch/.test(cls) ? 'data-fly="pixie"' : ''}>${M().svg('pixie', mood, { label: false })}</span>`;
  const perch = name => pixie('supervising', `perch ${/[A-Zbdfhiklt0-9]/.test(name.slice(-3)) ? 'tall' : ''}`);     // feet on the last letters, tall or not
  const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
  const total = logs => logs.reduce((a, l) => a + (l.min || 0), 0);

  /* ── End-of-day report: the ring from Today, laid flat ── */
  const LANES = [['worked', 'Worked', 'productive'], ['rested', 'Rested', 'restorative'], ['neutral', 'Neutral', 'neutral'], ['slacked', 'Slacked', 'wasteful']];
  const W = 270, MID = 14 * 60, HANG = -28;
  let LH = 48, blanks = 'hang', large = false;
  /* Larger text needs taller lanes. blanks: 'hang' keeps unaccounted hours above the water, 'column' draws them across all lanes. The user picks one. */
  const setup = o => { large = !!o.big; LH = o.big ? 60 : 48; blanks = o.blanks || 'hang'; };
  const lane = e => LANES.findIndex(l => l[2] === BUCKETS[e.b].role);   // the score role decides, never the bucket's name (ADR 0002)
  const mix = (a, b, t) => a + (b - a) * t;

  const home = e => (e.gap ? (blanks === 'hang' ? HANG : LH * 2) : lane(e) * LH + LH / 2);

  /* One block of the day. Without a pose it's the finished picture. motion.js gives it a pose on the way there, so the two can't drift apart.
   * u bends Today's ring (radius r, top at org) into a straight strip at height `strip`; y is where the block floats, dx how far it's still off to the side; half is half its height. */
  function shape(e, { u = 1, r = 138, org = { x: 0, y: 0 }, y = home(e), strip = 0, dx = 0, half = e.gap ? (blanks === 'hang' ? 13 : LH * 2 - 3) : 12 } = {}) {
    const perMin = mix(r * 1.5 * Math.PI, W, u) / 960, bend = (1 - u) / r, x0 = mix(org.x, W / 2, u) + dx, y0 = u < 1 ? mix(org.y, strip, u) : y, thick = u < 1 ? mix(14, e.gap ? 13 : 12, u) : half;
    const at = (m, n) => {
      const s = (m - MID) * perMin;
      return bend < 1e-5 ? [x0 + s, y0 + n] : [x0 + Math.sin(s * bend) * (1 / bend - n), y0 + 1 / bend - Math.cos(s * bend) * (1 / bend - n)];
    };
    const f = p => p.map(n => n.toFixed(1)).join(' ');
    const pad = (e.gap && blanks === 'hang' ? mix(2.2, .9, u) : 2.2) / perMin, a = e.at + pad, b = Math.max(a + .5, e.at + (e.min ?? 60) - pad), up = [], down = [];
    for (let i = 0; i <= 6; i++) { const m = mix(a, b, i / 6); up.push(f(at(m, -thick))); down.unshift(f(at(m, thick))); }
    let seams = '';                                     // blank hours side by side are one raft, with a seam at every hour
    if (e.gap && blanks === 'hang') for (let m = e.at + 60; m < e.at + e.min; m += 60) seams += `M${f(at(m, -thick))}L${f(at(m, thick))}`;
    return `M${up.concat(down).join('L')}Z${seams}`;
  }

  /* What the report draws: every sorted log, and every blank hour. An hour that's being sorted stays blank until Pixie is done with it.
   * Blank hours next to each other become one. */
  const marks = d => d.entries.map(e => (e.pending ? { at: e.at, min: 60, gap: true } : e)).reduce((out, e) => {
    const last = out.at(-1);
    if (e.gap && last?.gap && last.at + last.min === e.at) out[out.length - 1] = { ...last, min: last.min + e.min }; else out.push(e);
    return out;
  }, []);

  const sea = deep => `<svg class="sea" width="402" height="${deep}" viewBox="0 0 402 ${deep}" data-deep="${deep}" aria-hidden="true"><defs><linearGradient id="deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="d0"/><stop offset=".45" class="d1"/><stop offset=".92" class="d2"/></linearGradient></defs>
    <path class="back" d="M0-4H402V60H0Z"/><path class="front" fill="url(#deep)" d="M0 0H402V${deep}H0Z"/><path class="edge" d="M0 0H402"/>${'<circle class="bub" r="0"/>'.repeat(14)}</svg>`;

  function lanes(d) {
    const done = marks(d);
    const said = LANES.filter(l => d[l[0]]).map(l => `${l[1].toLowerCase()} ${dur(d[l[0]])}`).concat(d.open.length ? `${plural(d.open.length, 'hour')} unaccounted: ${d.open.map(clock).join(', ')}` : []).join(', ');
    const drawn = done.map((e, k) => `<path data-e="${k}" class="${e.gap ? 'gone' : e.min === null ? 'blk untimed' : 'blk'}" ${e.gap ? '' : `style="--c:${col(e)}"`} d="${shape(e)}"/>`).join('');
    const asks = done.filter(e => e.gap).map(e => `<text class="qm ${e.min > 60 ? 'raft' : ''}" data-at="${e.at}" x="${((e.at + e.min / 2 - 360) / 960 * W).toFixed(1)}" y="${home(e) + (blanks === 'hang' ? 5 : 6)}">?</text>`).join('');
    const H = LH * 4;
    return `<section class="lanes ${blanks}" style="--lh:${LH}px" role="img" aria-label="Your day from 6 to 22: ${said}">
      ${sea(LH * 4 + 40)}
      <ul aria-hidden="true">${LANES.map(l => { const has = d[l[0]] || done.some(e => !e.gap && BUCKETS[e.b].role === l[2]); return `<li class="${has ? '' : 'nil'}"><span>${l[1]}</span>${d[l[0]] ? `<b data-lane="${LANES.indexOf(l)}">${dur(d[l[0]])}</b>` : ''}</li>`; }).join('')}</ul>
      <div aria-hidden="true"><svg class="flat" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LANES.map((_, i) => `<path class="rail" d="M0 ${i * LH + LH / 2}H${W}"/>`).join('')}${drawn}${asks}</svg>
      <p class="axis">${[6, 10, 14, 18, 22].map(n => `<span style="left:${(n - 6) / 16 * 100}%">${String(n).padStart(2, '0')}</span>`).join('')}</p></div><span class="tip" hidden aria-hidden="true"></span></section>`;
  }

  /* Which kind of day was it? Limits are for the prototype; the real ones get their own ADR. */
  function kind(d) {
    if (!d.entries.some(e => !e.gap)) return 'blank';
    if (d.open.length >= 6) return 'gaps';
    if (d.worked >= 300 && d.slacked <= 60) return 'good';
    return d.slacked > d.worked ? 'slacked' : 'mixed';
  }
  const MOOD = { blank: 'sleepy', gaps: 'suspicious', good: 'pleased', slacked: 'disappointed', mixed: 'supervising' };
  const verdict = (d, spice = 1) => ({ kind: kind(d), mood: MOOD[kind(d)], line: M().MORE.verdict[kind(d)][spice] });

  function leftover(d) {
    const n = d.open.length, u = d.unspecified, note = u ? `${plural(u, 'log')} ${u === 1 ? 'has' : 'have'} no time` : '';
    if (!n) return note ? `<p class="aside">${note}</p>` : '';
    return btn('ask', 'left', `<span><b>${plural(n, 'hour')} unaccounted</b>${note ? `<small>${note}</small>` : ''}</span><em>Answer</em>`);
  }

  const tasks = (list, alone) => `<ul class="tasks">${list.map(l => `<li><span>${esc(l.t)}</span>${alone ? '' : `<em>${l.min === null ? 'no time' : dur(l.min)}</em>`}</li>`).join('')}</ul>`;
  function byProject(entries) {
    const out = new Map();
    entries.filter(e => e.p && !e.gap).forEach(e => out.set(e.p, (out.get(e.p) || []).concat(e)));
    return [...out];
  }

  /* rows: the Day log's rows, morning first. They come from screens.js, so both lists stay the same. */
  function report(o, d, rows, spice) {
    const v = verdict(d, spice), busy = d.entries.some(e => e.pending), mood = d.state === 'failed' ? 'suspicious' : busy ? 'writing' : d.state ? 'supervising' : v.mood;
    const line = d.state === 'failed' ? 'Couldn’t open your report.' : d.state ? M().MORE.unroll : busy ? M().MORE.sorting : v.line, mine = byProject(d.entries);
    const head = `<div class="top">${btn('today', 'tb back', icon('close', 20), 'aria-label="Close the report"')}<small>Thursday 29 October</small><i></i></div>`;
    let word = 0;                                       // each line's break is set by hand, unless large text makes a line too long for it
    const said2 = line.split('\n'), broken = large && said2.some(l => l.length > 20) ? [said2.join(' ')] : said2;
    const said = `<h2 class="say2" tabindex="-1" aria-label="${line.replace('\n', ' ')}">${broken.map(l => `<span class="ln" aria-hidden="true">${l.split(' ').map(w => `<span style="--i:${word++}">${w}</span>`).join(' ')}</span>`).join('')}</h2>`;
    const top = `${pixie(mood)}${said}`;
    if (d.state) return shell(o, d, 'rep', `${head}<div class="scroll ${d.state}">${top}</div>${d.state === 'failed' ? `<div class="foot">${btn('reopen', 'retry', 'Try again')}</div>` : ''}`);
    /* Nothing logged: no lanes, just open water with Pixie asleep on it. */
    if (v.kind === 'blank') return shell({ ...o, mood }, d, 'rep', `${head}<div class="scroll adrift">${said}<div class="drift">${pixie(mood)}${sea(560)}</div>${leftover(d)}</div>`);
    return shell({ ...o, mood }, d, 'rep', `${head}<div class="scroll">${top}${lanes(d)}${leftover(d)}
      ${mine.length ? `<section><h3>Projects</h3>${mine.map(([n, l]) => `<div class="proj"><p><b>${esc(n)}</b>${total(l) ? `<em>${dur(total(l))}</em>` : ''}</p>${tasks(l, l.length === 1 && l[0].min)}</div>`).join('')}</section>` : ''}
      <section><h3>The whole day</h3><ol class="rows flat">${rows}</ol></section></div>`);
  }

  /* ── Projects ── */
  const DAY_OF = ago => (ago === 0 ? 'today' : ago === 1 ? 'yesterday' : L.date(ago).toLocaleDateString('en-GB', ago < 7 ? { weekday: 'long' } : { day: 'numeric', month: 'long' }));
  /* All of a project's tasks, newest first. Today's come from the day's own logs. */
  const history = (p, name) => p.entries.filter(e => e.p === name).map(e => ({ ago: 0, t: e.t, min: e.min })).reverse().concat((p.projects.find(x => x.name === name)?.past || []).map(([ago, t, min]) => ({ ago, t, min })));
  const ranked = p => p.projects.map((x, i) => ({ i, name: x.name, logs: history(p, x.name) })).sort((a, b) => (a.logs[0]?.ago ?? -1) - (b.logs[0]?.ago ?? -1) || total(b.logs) - total(a.logs));
  const size = min => (min >= 600 ? 'xl' : min >= 240 ? 'l' : 'm');     // the name itself shows how much time went in

  function projects(o, d, p) {
    const list = ranked(p), none = !list.length;
    const body = p.state === 'failed' ? `<div class="mid2">${pixie('suspicious', 'px')}<p>Couldn’t open your projects.</p></div>`
      : p.state ? `<div class="mid2 wait">${pixie('supervising', 'px')}<p>${M().MORE.projects}</p></div>`
      : none ? `<div class="mid2">${pixie('supervising', 'px')}<p>${M().MORE.noProjects}</p></div>`
      : `<ul class="plist">${list.map((x, n) => `<li data-in="${esc(x.name)}">${btn('project', size(total(x.logs)), `<span><span class="nm"><b data-fly="${esc(x.name)}">${esc(x.name)}</b>${n ? '' : perch(x.name)}</span><small>${x.logs.length ? `${esc(x.logs[0].t)} · ${DAY_OF(x.logs[0].ago)}` : 'Nothing here yet'}</small></span>${total(x.logs) ? `<em>${dur(total(x.logs))}</em>` : ''}`, `data-v="${x.i}"`)}</li>`).join('')}</ul>`;
    const foot = p.state === 'failed' ? btn('reopen', 'retry', 'Try again') : p.state ? '' : btn('newproject', 'ask', `<span><b>New project</b></span><i>${icon('plus', 22)}</i>`);
    return shell(o, d, 'pro', `<div class="top"><h2 tabindex="-1" data-in>Projects</h2></div><div class="scroll">${body}</div>${foot ? `<div class="foot">${foot}</div>` : ''}${L.tabbar({ live: true }, 'Projects')}`);
  }

  /* Four weeks as 28 thin bars. Bar: time. Ring: worked on it, but without a time. Speck: nothing. */
  function strip(logs) {
    const days = Array.from({ length: 28 }, (_, k) => logs.filter(l => l.ago === 27 - k)), top = Math.max(...days.map(total), 1), step = 362 / 28, active = days.filter(x => x.length).length;
    const marks = days.map((x, k) => {
      const cx = (k + .5) * step, m = total(x), hgt = Math.max(6, m / top * 48), now = k === 27 ? 'now' : '', say = `data-k="${k}" data-min="${m}" data-say="<b>${L.date(27 - k).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</b> ${m ? dur(m) : 'no time'}"`;
      return m ? `<rect ${say} class="${now}" x="${(cx - 3.5).toFixed(1)}" y="${(52 - hgt).toFixed(1)}" width="7" height="${hgt.toFixed(1)}" rx="3"/>` : x.length ? `<circle ${say} class="ring ${now}" cx="${cx.toFixed(1)}" cy="48" r="3"/>` : `<circle class="none1" cx="${cx.toFixed(1)}" cy="50.5" r="1.5"/>`;
    }).join('');
    const d0 = L.date(27).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
    return `<div class="strip" data-in role="img" aria-label="Worked on ${active} of the last 28 days"><svg viewBox="0 0 362 54" aria-hidden="true">${marks}</svg><p aria-hidden="true"><span>${d0}</span><span>Today</span></p><span class="tip" hidden aria-hidden="true"></span></div>`;
  }

  function project(o, d, p) {
    const x = p.projects[p.project], logs = history(p, x.name), days = [...new Set(logs.map(l => l.ago))], first = days.at(-1);
    const since = logs.length ? `${total(logs) ? `<b data-min="${total(logs)}">${dur(total(logs))}</b> ` : ''}since ${first ? L.date(first).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : 'today'}` : 'Nothing here yet';
    return shell(o, d, 'one1', `<div class="top">${btn('projects', 'tb back', icon('prev', 20), 'aria-label="All projects"')}<i></i>${btn('rename', 'tb', icon('pen', 20), 'aria-label="Rename or delete"')}</div>
      <div class="scroll"><div class="nm"><h2 tabindex="-1" data-fly="${esc(x.name)}">${esc(x.name)}</h2>${perch(x.name)}</div><p class="since" data-in>${since}</p>
      ${logs.length ? `${strip(logs)}<ol class="diary">${days.map(a => `<li data-in><p><b>${L.date(a).getDate()}</b><small>${L.date(a).toLocaleDateString('en-GB', { weekday: 'short' })}</small></p>${tasks(logs.filter(l => l.ago === a))}</li>`).join('')}</ol>`
        : `<p class="hint2">Say “${esc(x.name)}” in a log and it lands here.</p>`}</div>`);
  }

  root.PixiePages = { LANES, lane, shape, lanes, marks, verdict, kind, report, projects, project, history, ranked, strip, total, byProject, setup, home, W, HANG, get LH() { return LH; }, get hang() { return blanks === 'hang'; } };
})(typeof window !== 'undefined' ? window : globalThis);
