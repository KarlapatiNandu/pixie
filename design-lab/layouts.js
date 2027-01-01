/* Pixie design lab: three Today layouts over one shared sample day.
 * Each mood is a real moment of that day, so the mascot's line always matches what is on screen. */
(function (root) {
  'use strict';
  const M = () => root.PixieMascots, C = () => root.PixiePalettes;
  const ICON = {
    bowl: 'M4 11h16a8 8 0 0 1-16 0ZM9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4', broom: 'M14 4l-4 8M7 12l7 3-2 5-8-3ZM8 17l1-3', book: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1ZM12 6v13',
    cup: 'M5 8h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4ZM16 10h2a2 2 0 0 1 0 5h-2M8 3v2M12 3v2', code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14', play: 'M4 6h16v12H4ZM10.5 9.5v5l4-2.5Z', phone: 'M8 3h8v18H8ZM11 18h2',
    gym: 'M8 12h8M6 7v10M3 9.5v5M18 7v10M21 9.5v5', tv: 'M4 7h16v11H4ZM9 3l3 4 3-4', page: 'M6 3h9l3 3v15H6ZM9 11h6M9 15h6', ask: 'M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 17.5v.1',
    sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 3v2M12 19v2M3 12h2M19 12h2', grid: 'M4 4h7v7H4ZM13 4h7v7h-7ZM4 13h7v7H4ZM13 13h7v7h-7Z', bars: 'M5 20v-7M12 20V5M19 20v-11', folder: 'M3 6h6l2 2h10v11H3Z', gear: 'M4 7h8M18 7h2M15 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM4 17h2M12 17h8M9 14.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z', plus: 'M12 5v14M5 12h14', send: 'M12 19V5M6 11l6-6 6 6',
    pen: 'M4 20l1-4L16 5l3 3L8 19ZM14 7l3 3', bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15ZM10 21h4', next: 'M9 5l7 7-7 7', prev: 'M15 5l-7 7 7 7', close: 'M6 6l12 12M18 6L6 18', retry: 'M19 12a7 7 0 1 1-2-5M19 4v4h-4',
    lock: 'M6 11h12v9H6ZM9 11V8a3 3 0 0 1 6 0v3', unlock: 'M6 11h12v9H6ZM9 11V7a3 3 0 0 1 5.8-1', torch: 'M8 3h8v4l-2 3v11h-4V10L8 7ZM8 6h8', camera: 'M4 8h4l2-3h4l2 3h4v11H4ZM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z', face: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M9 9v1.5M15 9v1.5M12 9v4h-1M9 15.5a4.5 4.5 0 0 0 6 0'
  };
  const icon = (n, z = 20) => `<svg class="i" width="${z}" height="${z}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;

  /* slot = ramp slot, role = ScoreRole. Totals read the role only (ADR 0002). */
  const BUCKETS = {
    productive: { label: 'Productive', slot: 0, role: 'productive' }, relax: { label: 'Relaxation', slot: 1, role: 'restorative' }, essentials: { label: 'Essentials', slot: 2, role: 'neutral' }, slack: { label: 'Slacking', slot: 3, role: 'wasteful' },
    fitness: { label: 'Fitness', slot: 4, role: 'productive' }, social: { label: 'Social', slot: 5, role: 'restorative' }, learning: { label: 'Learning', slot: 6, role: 'productive' }
  };
  const h = (a, b = 0) => a * 60 + b;
  const DAY = [
    { at: h(6), min: 45, t: 'Shower, breakfast', c: 'Breakfast', b: 'essentials', i: 'bowl' }, { at: h(7), min: null, t: 'Tidied the room', c: 'Chores', b: 'essentials', i: 'broom' },
    { at: h(8), min: 100, t: 'Maths, chapter 2', c: 'Maths', b: 'productive', i: 'book', p: 'Maths' }, { at: h(9, 40), min: 20, t: 'Coffee on the balcony', c: 'Coffee', b: 'relax', i: 'cup' },
    { at: h(10), min: 60, t: 'Timeline screen', c: 'Coding', b: 'productive', i: 'code', p: 'Pixie app' }, { at: h(11), min: 60, t: 'Fixed the timeline', c: 'Coding', b: 'productive', i: 'code', p: 'Pixie app' },
    { at: h(12), min: 45, t: 'Lunch', c: 'Lunch', b: 'essentials', i: 'bowl' }, { at: h(13), min: 60, gap: true },
    { at: h(14), min: 55, t: '“Research” on YouTube', c: 'YouTube', b: 'slack', i: 'play', unsure: true }, { at: h(15), min: 60, t: 'Quick break', c: 'Phone', b: 'slack', i: 'phone' }, { at: h(16), min: 60, t: 'Still on the break', c: 'Phone', b: 'slack', i: 'phone' },
    { at: h(17), min: 60, gap: true }, { at: h(18), min: 50, t: 'Gym, legs', c: 'Gym', b: 'fitness', i: 'gym' }, { at: h(19), min: 45, t: 'Dinner', c: 'Dinner', b: 'essentials', i: 'bowl' },
    { at: h(20), min: 80, t: 'Series with flatmates', c: 'TV', b: 'social', i: 'tv' }, { at: h(21, 20), min: 40, t: 'Read 20 pages', c: 'Reading', b: 'learning', i: 'page' }
  ];
  /* Projects are made by hand (docs/specs/pilot-screens-2.md). past: [days ago, task, minutes or null]. Today's tasks come from the day itself; totals are always added up. */
  const PROJECTS = [
    { name: 'Pixie app', past: [[1, 'Day log rows', 75], [1, 'Named the buckets', null], [2, 'Picked the colors', 90], [3, 'Six moods for the mascot', 150], [5, 'Dial with icons', 105], [6, 'Tried three layouts', 120], [8, 'Read about notifications', 45], [9, 'Sketched ideas on paper', null], [12, 'Set up the project', 130], [13, 'Wrote the feature list', 60], [17, 'First plan', 70]] },
    { name: 'Maths', past: [[1, 'Chapter 2, first half', 60], [3, 'Exercises 1 to 12', 50], [4, 'Chapter 1 again', 45], [7, 'Chapter 1', 80], [10, 'Exercises, chapter 1', 40], [15, 'Found the old notes', null]] },
    { name: 'Portfolio site', past: [[9, 'Picked two fonts', 40], [11, 'Rough homepage', 95]] }
  ];
  const date = ago => new Date(2026, 9, 29 - ago);   // the sample day is Thursday 29 October
  const NOW = { supervising: h(11), pleased: h(12), suspicious: h(15), disappointed: h(18), roasting: h(17), sleepy: h(22) };
  const clock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const dur = m => (m < 60 ? `${m}m` : m % 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m / 60}h`);

  function day(mood) {
    const now = NOW[mood];
    let entries = DAY.filter(e => e.at + (e.min || 0) <= now);
    let due = null;
    if (mood === 'supervising') { entries = entries.filter(e => e.at < h(10)); due = h(10); }   // the hour being asked about
    return summary(entries, now, due);
  }
  /* What a Today layout needs to know. An hour is "open" until it's answered; it's "unaccounted" only once the day is over. */
  function summary(entries, now, due = null) {
    const sum = r => entries.reduce((a, e) => a + (e.b && BUCKETS[e.b].role === r ? e.min || 0 : 0), 0);
    const open = entries.filter(e => e.gap).map(e => e.at).concat(due === null ? [] : [due]).sort((a, b) => a - b), over = now >= h(22);
    return { now, due, entries, open, over, worked: sum('productive'), rested: sum('restorative'), neutral: sum('neutral'), slacked: sum('wasteful'),
      unspecified: entries.filter(e => !e.gap && e.min === null).length, unaccounted: over ? open.length * 60 : 0 };
  }
  const col = e => (e.b ? `var(--b${BUCKETS[e.b].slot})` : 'var(--dim)');   // no bucket yet: still being sorted
  const esc = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const line = o => M().LIST[o.mascot].lines[o.mood][o.spice];

  const island = (o, d) => `<div class="island"><span class="ii">${M().svg(o.mascot, o.mood, { mini: true, label: false })}</span><span class="it">${d.open.length && !d.over ? `${d.open.length}h open` : d.worked ? dur(d.worked) : ''}</span></div>`;
  const status = d => `<div class="status"><b>${clock(d.now)}</b><span><svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><path d="M1 8h2v3H1zM5.5 6h2v5h-2zM10 3.5h2V11h-2zM14.5 1h2v10h-2z" fill="currentColor"/></svg><svg width="25" height="12" viewBox="0 0 25 12" aria-hidden="true"><rect x=".5" y=".5" width="21" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".5"/><rect x="2" y="2" width="15" height="8" rx="2" fill="currentColor"/><path d="M23 4v4c1-.3 1.5-1 1.5-2S24 4.3 23 4Z" fill="currentColor" opacity=".6"/></svg></span></div>`;
  const nav = on => `<div class="nav">${[['sun', 'Today'], ['grid', 'Calendar'], ['bars', 'Stats'], ['folder', 'Projects']].map(([i, l]) => `<span class="${l === on ? 'on' : ''}">${icon(i, 22)}<em>${l}</em></span>`).join('')}</div>`;
  const dueCard = d => d.due ? `<div class="due"><div><small>${clock(d.due)}–${clock(d.due + 60)}</small><b>What did you do?</b></div><span class="logb">Log</span></div>` : '';

  const parts = e => [e.p, e.min === null ? 'no duration' : dur(e.min)].filter(Boolean).join(' · ');

  function capsule(o, d) {
    const week = [['M', 26, [5, 2, 2, 1]], ['T', 27, [4, 2, 2, 3]], ['W', 28, [6, 2, 2, 0]], ['T', 29, null], ['F', 30], ['S', 31], ['S', 1]];
    const rows = d.entries.map(e => {
      const hgt = e.min ? Math.max(48, Math.round(e.min * 1.15)) : 48;
      if (e.gap) return `<li class="gap" style="--h:${hgt}px"><time>${clock(e.at)}</time><i class="cap"></i><div><b>${d.over ? 'Unaccounted' : 'Open'}</b><small>${dur(e.min)} · tap to fill in</small></div></li>`;
      return `<li style="--h:${hgt}px;--c:${col(e)}"><time>${clock(e.at)}</time><i class="cap ${e.min === null ? 'open' : ''}">${icon(e.i, 20)}</i><div><b>${e.t}</b><small>${parts(e)}</small>${e.unsure ? '<span class="fix">Slacking? Tap to fix</span>' : ''}</div></li>`;
    }).reverse().join('');
    return `<div class="top"><div><small>Thursday</small><h2>29 October</h2></div><span class="tb">${icon('gear', 22)}</span></div>
      <div class="week">${week.map(([l, n, b]) => `<span class="${n === 29 ? 'on' : ''}"><small>${l}</small><b>${n}</b><i>${(b || (n === 29 ? [d.worked, d.rested, d.neutral, d.slacked] : [])).map((v, i) => v ? `<u style="flex:${v};background:var(--b${i})"></u>` : '').join('')}</i></span>`).join('')}</div>
      <div class="say row"><span class="m">${M().svg(o.mascot, o.mood, { still: o.still })}</span><p>${line(o)}</p></div>
      ${dueCard(d)}<div class="nowline"><b>${clock(d.now)}</b></div><ol class="tl">${rows}</ol>${nav('Today')}<span class="fab">${icon('plus', 26)}</span>`;
  }

  function board(o, d) {
    const tiles = [];
    for (let k = 6; k < 22; k++) {
      const a = k * 60, z = a + 60;
      const inside = d.entries.filter(e => (e.min === null ? e.at === a : e.at < z && e.at + e.min > a));
      const lab = `<small>${String(k).padStart(2, '0')}</small>`;
      if (d.due === a) { tiles.push(`<span class="t due2">${lab}${icon('ask', 24)}</span>`); continue; }
      if (a >= d.now) { tiles.push(`<span class="t next">${lab}</span>`); continue; }
      if (!inside.length || inside[0].gap) { tiles.push(`<span class="t gap">${lab}${icon('ask', 22)}</span>`); continue; }
      const seg = inside.map(e => e.min === null ? { e, m: 0 } : { e, m: Math.min(z, e.at + e.min) - Math.max(a, e.at) });
      const main = seg.reduce((x, y) => (y.m > x.m ? y : x));
      const open = main.e.min === null;
      tiles.push(`<span class="t ${open ? 'open' : ''}" style="--c:${col(main.e)}">${open ? '' : `<i>${seg.map(s => `<u style="height:${s.m / .6}%;background:${col(s.e)}"></u>`).join('')}</i>`}${lab}${icon(main.e.i, 22)}</span>`);
    }
    const tot = [['Worked', d.worked, 0], ['Rested', d.rested, 1], ['Neutral', d.neutral, 2], ['Slacked', d.slacked, 3]];
    const all = tot.reduce((a, t) => a + t[1], 0) || 1;
    const last = d.entries.filter(e => e.b).slice(-2).reverse();
    return `<div class="top"><div><small>Thursday 29 October</small></div><span class="tb">${icon('gear', 22)}</span></div>
      <div class="big"><div><h2>${dur(d.worked)}</h2><p>worked today</p></div><span class="m">${M().svg(o.mascot, o.mood, { still: o.still })}</span></div>
      <div class="tiles">${tiles.join('')}</div>
      <p class="quip">${line(o)}</p>
      <div class="split">${tot.map(t => t[1] ? `<u style="flex:${t[1] / all};background:var(--b${t[2]})"></u>` : '').join('')}</div>
      <div class="legend">${tot.map(t => `<span><i style="background:var(--b${t[2]})"></i><small>${t[0]}</small><b>${dur(t[1])}</b></span>`).join('')}</div>
      ${d.due ? dueCard(d) : `<ul class="feed">${last.map(e => `<li style="--c:${col(e)}"><i>${icon(e.i, 18)}</i><b>${e.t}</b><small>${parts(e)}</small></li>`).join('')}</ul>`}
      ${nav('Today')}<span class="fab">${icon('plus', 26)}</span>`;
  }

  /* ── Mascot first: the pilot's Today (docs/specs/pilot-screens-1.md). Seven blocks at most, one question. ──
   * o.live makes the controls real buttons for the Pilot tab. Elsewhere they are pictures, because the Wall puts phones inside buttons.
   * d can also carry: state ('opening' | 'failed'), remindersOff, line, fresh (the hour that was just answered). */
  const TABS = [['sun', 'Today'], ['grid', 'Calendar'], ['bars', 'Stats'], ['folder', 'Projects']];
  const hours = (a, m = 60) => `${clock(a)}–${clock(a + m)}`;
  const tap = (o, act, cls, inner, attr = '') => (o.live ? `<button type="button" class="${cls}" data-act="${act}" ${attr}>${inner}</button>` : `<span class="${cls}">${inner}</span>`);

  const R = 138, c = 160, a0 = 135, sweep = 270, deg = m => a0 + (Math.min(m, h(22)) - h(6)) / 960 * sweep;
  /* Which log or open hour sits under a tap on the dial (x and y in its 320 x 320 box)? Generous on both sides of the ring, for thumbs. */
  function blockAt(d, x, y) {
    if (Math.abs(Math.hypot(x - c, y - c) - R) > 34) return null;
    const m = h(6) + (((Math.atan2(y - c, x - c) * 180 / Math.PI - a0) % 360 + 360) % 360) / sweep * 960;
    const near = d.entries.map(e => ({ at: e.at, off: Math.max(e.at - m, m - e.at - (e.min || 60), 0) })).sort((a, b) => a.off - b.off)[0];
    return near && near.off <= 15 ? near.at : null;
  }

  /* The day as a ring of blocks, each with its icon. Solid: logged. Tinted: logged without a time. Dashed with "?": open. Faint: still to come. */
  function dial(d) {
    const W = 30, ICON_FROM = 30;   // blocks under 30 minutes are too short for an icon
    const xy = (a, r) => { const t = a * Math.PI / 180; return `${(c + r * Math.cos(t)).toFixed(2)} ${(c + r * Math.sin(t)).toFixed(2)}`; };
    const block = (m, min, cls, color = '', name = '') => {
      const a = deg(m) + 1.4, b = deg(m + min) - 1.4, o = R + W / 2 - 2, i = R - W / 2 + 2;
      if (b <= a) return '';
      const [x, y] = xy((a + b) / 2, R).split(' ');
      return `<g class="${cls}" ${color && `style="--c:${color}"`}><path d="M${xy(a, o)}A${o} ${o} 0 0 1 ${xy(b, o)}L${xy(b, i)}A${i} ${i} 0 0 0 ${xy(a, i)}Z"/>${name && min >= ICON_FROM ? `<path class="ic" transform="translate(${x - 10} ${y - 10}) scale(.84)" d="${ICON[name]}"/>` : ''}</g>`;
    };
    const ahead = []; for (let m = d.state ? h(6) : Math.ceil(d.now / 60) * 60; m < h(22); m += 60) if (!d.entries.some(e => e.at === m)) ahead.push(block(m, 60, 'ahead'));
    const said = [`worked ${dur(d.worked)}`, `slacked ${dur(d.slacked)}`, d.open.length && `${d.open.length} ${d.over ? 'unaccounted' : 'open'}: ${d.open.map(m => hours(m)).join(', ')}`].filter(Boolean).join(', ');
    return `<svg class="dial" viewBox="0 0 320 320" role="img" aria-label="Your day: ${said}">${ahead.join('')}${d.entries.filter(e => !e.gap && e.at < h(22)).map(e => block(e.at, e.min || 60, `log ${e.min ? '' : 'untimed'} ${d.fresh === e.at ? 'fresh' : ''}`, col(e), e.i)).join('')}${d.open.map((m, k) => block(m, 60, `hole ${(d.asking === undefined ? k === 0 : m === d.asking) ? 'on' : ''}`, '', 'ask')).join('')}${d.state ? '' : `<path class="now" d="M${xy(deg(d.now), R - W / 2 - 3)}L${xy(deg(d.now), R + W / 2 + 3)}"/>`}${[6, 14, 22].map(k => { const [x, y] = xy(deg(k * 60), R - W / 2 - 13).split(' '); return `<text x="${x}" y="${+y + 4}">${String(k).padStart(2, '0')}</text>`; }).join('')}</svg>`;
  }

  /* One row, one message: whatever matters most right now. */
  function oneRow(o, d) {
    if (d.remindersOff) return tap(o, 'reminders', 'one', `<i class="q">${icon('bell', 20)}</i><b>Reminders are off</b><small class="go">Turn on</small>`);
    if (d.over) return tap(o, 'report', 'one', `<i class="q">${icon('page', 20)}</i><b>Today’s report</b><small></small>${icon('next', 14)}`);
    const e = d.entries.filter(x => !x.gap).at(-1);
    if (!e) return '';
    const i = `<i style="--c:${col(e)}">${icon(e.i, 18)}</i><b>${esc(e.t)}</b>`;
    if (e.pending) return tap(o, 'daylog', 'one', `${i}<small>Sorting…</small>`);
    if (e.unsure) return tap(o, 'fix', 'one', `${i}<small class="go">${BUCKETS[e.b].label}? Tap to fix</small>`);
    return tap(o, 'daylog', 'one', `${i}<small>${e.min === null ? 'no time' : dur(e.min)}</small>${icon('next', 14)}`, `data-v="${e.at}"`);
  }

  function askBar(o, d) {
    if (d.state === 'failed') return tap(o, 'reload', 'retry', 'Try again');
    if (d.over && !d.open.length) return '<p class="full">Every hour is answered.</p>';
    const n = d.open.length, q = n ? `What did you do, <span class="nb">${hours(d.open[0])}?</span>` : 'Log what you’re doing';
    return tap(o, 'ask', `ask ${n ? 'hot' : ''}`, `<span>${n > 1 ? `<small>${n} hours ${d.over ? 'unaccounted' : 'open'}</small>` : ''}<b>${q}</b></span><i>${icon('pen', 20)}</i>`);
  }

  const GO = { Today: 'today', Projects: 'projects' };   // Calendar and Stats come in a later round
  const tabbar = (o, on) => `<div class="tabbar" data-block>${TABS.map(([i, l]) => tap(o, GO[l] || 'tab', l === on ? 'on' : '', `${icon(i, 23)}<em>${l}</em>`, l === on ? 'aria-current="page"' : '')).join('')}</div>`;

  function mascotFirst(o, d) {
    const tot = [[d.worked, 'worked', 0], [d.rested, 'rested', 1], [d.slacked, 'slacked', 3]].filter(t => t[0]);
    const blocks = [
      `<div class="top" data-block><small>Thursday 29 October</small>${tap(o, 'settings', 'tb', icon('gear', 21), 'aria-label="Settings"')}</div>`,
      `<div data-block>${tap(o, 'daylog', `hero ${d.state || ''}`, `${dial(d)}<span class="m">${M().svg(o.mascot, o.mood, { still: o.still, label: false })}</span>`)}</div>`,
      `<p class="verdict" data-block>${d.state === 'failed' ? 'Couldn’t open today’s log.' : d.line || line(o)}</p>`,
      tot.length && !d.state ? `<p class="totals" data-block>${tot.map(t => `<span><b style="color:var(--b${t[2]})">${dur(t[0])}</b> ${t[1]}</span>`).join('')}</p>` : '',
      d.state ? '' : oneRow(o, d) && `<div class="low" data-block>${oneRow(o, d)}</div>`,
      d.state === 'opening' ? '' : `<div class="foot" data-block>${askBar(o, d)}</div>`,
      tabbar(o, 'Today')
    ];
    return blocks.join('');
  }

  const LIST = {
    capsule: { name: 'Capsule timeline', note: 'The day as a vertical story, newest first. Block height is time spent.', best: 'Best for reading back what happened.', cost: 'Long days need scrolling.', draw: capsule },
    board: { name: 'Hour board', note: 'Sixteen tiles, one per tracked hour. Holes are obvious.', best: 'Best for spotting an hour you never logged.', cost: 'Descriptions are one tap away.', draw: board },
    mascot: { name: 'Mascot first', note: 'The mascot sits inside a dial of your day and gives its verdict.', best: 'Best personality, and the log field is always in reach.', cost: 'Shows the least history.', draw: mascotFirst }
  };
  const frame = (o, cls, inner) => `<div class="phone" style="${C().vars(o.palette)}"><div class="screen ${cls}">${inner}<span class="homebar"></span></div></div>`;
  const app = (o, d) => `${status(d)}${island(o, d)}<div class="body">${LIST[o.layout].draw(o, d)}</div>`;
  const render = o => frame(o, `l-${o.layout}`, app(o, day(o.mood)));
  root.PixieLayouts = { LIST, BUCKETS, DAY, PROJECTS, NOW, render, frame, app, status, island, tabbar, date, day, summary, line, col, clock, dur, hours, blockAt, icon, esc };
})(typeof window !== 'undefined' ? window : globalThis);
