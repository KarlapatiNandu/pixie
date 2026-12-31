/* Pixie design lab: three Today layouts over one shared sample day.
 * Each mood is a real moment of that day, so the mascot's line always matches what is on screen. */
(function (root) {
  'use strict';
  const M = () => root.PixieMascots, C = () => root.PixiePalettes;
  const ICON = {
    bowl: 'M4 11h16a8 8 0 0 1-16 0ZM9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4', broom: 'M14 4l-4 8M7 12l7 3-2 5-8-3ZM8 17l1-3', book: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1ZM12 6v13',
    cup: 'M5 8h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4ZM16 10h2a2 2 0 0 1 0 5h-2M8 3v2M12 3v2', code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14', play: 'M4 6h16v12H4ZM10.5 9.5v5l4-2.5Z', phone: 'M8 3h8v18H8ZM11 18h2',
    gym: 'M8 12h8M6 7v10M3 9.5v5M18 7v10M21 9.5v5', tv: 'M4 7h16v11H4ZM9 3l3 4 3-4', page: 'M6 3h9l3 3v15H6ZM9 11h6M9 15h6', ask: 'M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 17.5v.1',
    sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 3v2M12 19v2M3 12h2M19 12h2', grid: 'M4 4h7v7H4ZM13 4h7v7h-7ZM4 13h7v7H4ZM13 13h7v7h-7Z', bars: 'M5 20v-7M12 20V5M19 20v-11', folder: 'M3 6h6l2 2h10v11H3Z', gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2', plus: 'M12 5v14M5 12h14', send: 'M12 19V5M6 11l6-6 6 6'
  };
  const icon = (n, z = 20) => `<svg class="i" width="${z}" height="${z}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;

  /* slot = ramp slot, role = ScoreRole. Totals read the role only (ADR 0002). */
  const BUCKETS = {
    productive: { label: 'Productive', slot: 0, role: 'productive' }, relax: { label: 'Relaxation', slot: 1, role: 'restorative' }, essentials: { label: 'Essentials', slot: 2, role: 'neutral' }, slack: { label: 'Slacking', slot: 3, role: 'wasteful' },
    fitness: { label: 'Fitness', slot: 4, role: 'productive' }, social: { label: 'Social', slot: 5, role: 'restorative' }, learning: { label: 'Learning', slot: 6, role: 'productive' }
  };
  const h = (a, b = 0) => a * 60 + b;
  const DAY = [
    { at: h(6), min: 45, t: 'Shower, breakfast', b: 'essentials', i: 'bowl' }, { at: h(7), min: null, t: 'Tidied the room', b: 'essentials', i: 'broom' },
    { at: h(8), min: 100, t: 'Maths, chapter 2', b: 'productive', i: 'book' }, { at: h(9, 40), min: 20, t: 'Coffee on the balcony', b: 'relax', i: 'cup' },
    { at: h(10), min: 60, t: 'Timeline screen', b: 'productive', i: 'code', p: 'Pixie app' }, { at: h(11), min: 60, t: 'Fixed the timeline', b: 'productive', i: 'code', p: 'Pixie app' },
    { at: h(12), min: 45, t: 'Lunch', b: 'essentials', i: 'bowl' }, { at: h(13), min: 60, gap: true },
    { at: h(14), min: 55, t: '“Research” on YouTube', b: 'slack', i: 'play', unsure: true }, { at: h(15), min: 60, t: 'Quick break', b: 'slack', i: 'phone' }, { at: h(16), min: 60, t: 'Still on the break', b: 'slack', i: 'phone' },
    { at: h(17), min: 60, gap: true }, { at: h(18), min: 50, t: 'Gym, legs', b: 'fitness', i: 'gym' }, { at: h(19), min: 45, t: 'Dinner', b: 'essentials', i: 'bowl' },
    { at: h(20), min: 80, t: 'Series with flatmates', b: 'social', i: 'tv' }, { at: h(21, 20), min: 40, t: 'Read 20 pages', b: 'learning', i: 'page' }
  ];
  const NOW = { supervising: h(11), pleased: h(12), suspicious: h(15), disappointed: h(18), roasting: h(17), sleepy: h(22) };
  const clock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const dur = m => (m < 60 ? `${m}m` : m % 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m / 60}h`);

  function day(mood) {
    const now = NOW[mood];
    let entries = DAY.filter(e => e.at + (e.min || 0) <= now);
    let due = null;
    if (mood === 'supervising') { entries = entries.filter(e => e.at < h(10)); due = h(10); }   // the hour being asked about
    const sum = r => entries.reduce((a, e) => a + (e.b && BUCKETS[e.b].role === r ? e.min || 0 : 0), 0);
    return { now, due, entries, worked: sum('productive'), rested: sum('restorative'), neutral: sum('neutral'), slacked: sum('wasteful'),
      unspecified: entries.filter(e => e.b && e.min === null).length, unaccounted: entries.filter(e => e.gap).reduce((a, e) => a + e.min, 0) };
  }
  const col = e => `var(--b${BUCKETS[e.b].slot})`;
  const line = o => M().LIST[o.mascot].lines[o.mood][o.spice];

  const island = (o, d) => `<div class="island"><span class="ii">${M().svg(o.mascot, o.mood, { mini: true, label: false })}</span><span class="it">${d.due ? '1h due' : dur(d.worked)}</span></div>`;
  const status = d => `<div class="status"><b>${clock(d.now)}</b><span><svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><path d="M1 8h2v3H1zM5.5 6h2v5h-2zM10 3.5h2V11h-2zM14.5 1h2v10h-2z" fill="currentColor"/></svg><svg width="25" height="12" viewBox="0 0 25 12" aria-hidden="true"><rect x=".5" y=".5" width="21" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".5"/><rect x="2" y="2" width="15" height="8" rx="2" fill="currentColor"/><path d="M23 4v4c1-.3 1.5-1 1.5-2S24 4.3 23 4Z" fill="currentColor" opacity=".6"/></svg></span></div>`;
  const nav = on => `<div class="nav">${[['sun', 'Today'], ['grid', 'Calendar'], ['bars', 'Stats'], ['folder', 'Projects']].map(([i, l]) => `<span class="${l === on ? 'on' : ''}">${icon(i, 22)}<em>${l}</em></span>`).join('')}</div>`;
  const dueCard = d => d.due ? `<div class="due"><div><small>${clock(d.due)}–${clock(d.due + 60)}</small><b>What did you do?</b></div><span class="logb">Log</span></div>` : '';

  const parts = e => [e.p, e.min === null ? 'no duration' : dur(e.min)].filter(Boolean).join(' · ');

  function capsule(o, d) {
    const week = [['M', 26, [5, 2, 2, 1]], ['T', 27, [4, 2, 2, 3]], ['W', 28, [6, 2, 2, 0]], ['T', 29, null], ['F', 30], ['S', 31], ['S', 1]];
    const rows = d.entries.map(e => {
      const hgt = e.min ? Math.max(48, Math.round(e.min * 1.15)) : 48;
      if (e.gap) return `<li class="gap" style="--h:${hgt}px"><time>${clock(e.at)}</time><i class="cap"></i><div><b>Unaccounted</b><small>${dur(e.min)} · tap to fill in</small></div></li>`;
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

  function mascotFirst(o, d) {
    const R = 146, cx = 160, a0 = 135, sweep = 270, len = 2 * Math.PI * R * sweep / 360;
    const arc = (at, min, c, w = 14, x = '') => { const p = (at - h(6)) / 960, q = min / 960; return `<circle cx="${cx}" cy="${cx}" r="${R}" pathLength="360" transform="rotate(${a0} ${cx} ${cx})" style="stroke:${c};stroke-width:${w}" stroke-dasharray="${Math.max(.1, q * sweep - 1.2)} 360" stroke-dashoffset="${-(p * sweep + .6)}" ${x}/>`; };
    const at = (m, r) => { const t = (a0 + (m - h(6)) / 960 * sweep) * Math.PI / 180; return [cx + r * Math.cos(t), cx + r * Math.sin(t)]; };
    const [nx, ny] = at(d.now, R);
    const dial = `<svg class="dial" viewBox="0 0 320 320" role="img" aria-label="Day dial: worked ${dur(d.worked)}, slacked ${dur(d.slacked)}, unaccounted ${dur(d.unaccounted)}">${arc(h(6), 960, 'var(--s2)')}${d.entries.map(e => e.gap ? arc(e.at, e.min, 'var(--dim)', 3) : e.min ? arc(e.at, e.min, col(e)) : arc(e.at, 60, col(e), 4)).join('')}<circle cx="${nx}" cy="${ny}" r="9" style="fill:var(--ink);stroke:var(--bg);stroke-width:4"/>${[6, 10, 14, 18, 22].map(k => { const [x, y] = at(k * 60, R - 21); return `<text x="${x}" y="${y + 4}">${String(k).padStart(2, '0')}</text>`; }).join('')}</svg>`;
    const list = d.entries.slice(d.due ? -2 : -4).reverse();
    return `<div class="top"><div><small>Thursday 29 October</small></div><span class="tbs">${['grid', 'bars', 'folder'].map(i => `<span class="tb">${icon(i, 21)}</span>`).join('')}</span></div>
      <div class="hero">${dial}<span class="m">${M().svg(o.mascot, o.mood, { still: o.still })}</span></div>
      <p class="verdict">${line(o)}</p>
      <div class="tri"><span style="--c:var(--b0)"><b>${dur(d.worked)}</b><small>worked</small></span><span style="--c:var(--b1)"><b>${dur(d.rested)}</b><small>rested</small></span><span style="--c:var(--b3)"><b>${dur(d.slacked)}</b><small>slacked</small></span></div>
      <ul class="feed">${list.map(e => e.gap ? `<li class="g"><i>${icon('ask', 18)}</i><b>Unaccounted</b><small>${clock(e.at)} · ${dur(e.min)}</small></li>` : `<li style="--c:${col(e)}"><i>${icon(e.i, 18)}</i><b>${e.t}</b><small>${parts(e)}</small></li>`).join('')}</ul>
      <div class="ask"><span>${d.due ? `What did you do, ${clock(d.due)}–${clock(d.due + 60)}?` : 'Log what you’re doing'}</span><i>${icon('send', 20)}</i></div>`;
  }

  const LIST = {
    capsule: { name: 'Capsule timeline', note: 'The day as a vertical story, newest first. Block height is time spent.', best: 'Best for reading back what happened.', cost: 'Long days need scrolling.', draw: capsule },
    board: { name: 'Hour board', note: 'Sixteen tiles, one per tracked hour. Holes are obvious.', best: 'Best for spotting an hour you never logged.', cost: 'Descriptions are one tap away.', draw: board },
    mascot: { name: 'Mascot first', note: 'The mascot sits inside a dial of your day and gives its verdict.', best: 'Best personality, and the log field is always in reach.', cost: 'Shows the least history.', draw: mascotFirst }
  };
  function render(o) {
    const d = day(o.mood);
    return `<div class="phone" style="${C().vars(o.palette)}"><div class="screen l-${o.layout}">${status(d)}${island(o, d)}<div class="body">${LIST[o.layout].draw(o, d)}</div><span class="homebar"></span></div></div>`;
  }
  root.PixieLayouts = { LIST, BUCKETS, render, day, line, clock, dur, icon };
})(typeof window !== 'undefined' ? window : globalThis);
