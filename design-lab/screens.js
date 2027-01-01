/* Pixie design lab: the clickable pilot. Log sheet, Day log, notification reply, and what every tap does (docs/specs/pilot-screens-1.md and -2.md).
 * The top half is plain state and HTML, so check.mjs can test it without a browser. mount() at the bottom makes it clickable. */
(function (root) {
  'use strict';
  const MO = root.PixieMotion, L = root.PixieLayouts, G = root.PixiePages, { icon, esc, clock, dur, hours, BUCKETS } = L, h = (x, m = 0) => x * 60 + m;
  const M = () => root.PixieMascots;
  const CHIPS = [[15, '15m'], [30, '30m'], [45, '45m'], [60, 'Full hour'], ['custom', 'Custom']];
  const SAMPLES = { [h(10)]: 'Built the timeline screen for Pixie', [h(13)]: 'Cleaned the kitchen and did the dishes', [h(17)]: 'Walked to the gym for 25 minutes', now: 'Reading chapter 4 of the maths book', name: 'Thesis draft' };

  /* ── state ── */
  const upTo = now => L.DAY.filter(e => e.at + (e.min || 0) <= now).map(e => ({ ...e }));
  const gap = at => ({ at, min: 60, gap: true });
  const at = (now, mood, more) => ({ now, mood, entries: upTo(now), over: null, slot: null, text: '', chip: null, custom: 20, drafts: {}, lock: null, stack: 1, page: 'today', project: 0, projects: L.PROJECTS.map(x => ({ ...x })), ...more });
  const one = more => { const p = at(h(11), 'supervising', more); p.entries = p.entries.filter(e => e.at < h(10)).concat(gap(h(10))); return p; };
  const two = more => at(h(18), 'disappointed', more);
  const night = (entries, more) => at(h(22), 'sleepy', { page: 'report', entries: entries.map(e => ({ ...e })), ...more });
  const swap = (from, to, list) => L.DAY.filter(e => e.at < from || e.at >= to).concat(list).sort((a, b) => a.at - b.at);
  const GOOD = swap(h(13), h(18), [
    { at: h(13), min: 60, t: 'Exercises from chapter 2', c: 'Maths', b: 'learning', i: 'book', p: 'Maths' }, { at: h(14), min: 90, t: 'Day log for Pixie', c: 'Coding', b: 'productive', i: 'code', p: 'Pixie app' },
    { at: h(15, 30), min: 25, t: 'Scrolled for a bit', c: 'Phone', b: 'slack', i: 'phone' }, { at: h(16), min: null, t: 'Sketched the report', c: 'Design', b: 'productive', i: 'pen', p: 'Pixie app' }, { at: h(17), min: 50, t: 'Called home', c: 'Family', b: 'social', i: 'cup' }]);
  const SLOW = L.DAY.filter(e => ![h(10), h(11), h(13), h(17), h(18)].includes(e.at)).concat([
    { at: h(10), min: 60, t: 'Videos in bed', c: 'YouTube', b: 'slack', i: 'play' }, { at: h(11), min: 60, t: 'More videos', c: 'YouTube', b: 'slack', i: 'play' }, { at: h(13), min: 60, t: 'Scrolled', c: 'Phone', b: 'slack', i: 'phone' },
    gap(h(17)), { at: h(18), min: 40, t: 'Game', c: 'Games', b: 'slack', i: 'play' }]).sort((a, b) => a.at - b.at);
  const HOLES = L.DAY.filter(e => [h(6), h(8), h(12), h(19)].includes(e.at)).concat([h(7), h(10), h(11), h(13), h(14), h(15), h(16), h(17), h(18), h(20), h(21)].map(gap)).sort((a, b) => a.at - b.at);
  const BLANK = Array.from({ length: 16 }, (_, k) => gap(h(6 + k)));
  const files = more => at(h(12), 'pleased', { page: 'projects', ...more });
  const naming = (p, more) => Object.assign(nameIt(p, null), more);
  const asking = (p, more) => Object.assign(open(p, summary(p).open[0]), more);

  const SCENES = {
    one: ['Today', 'One hour open', () => one()],
    several: ['Today', 'Two hours open', () => two()],
    done: ['Today', 'All answered', () => at(h(12), 'pleased')],
    sorting: ['Today', 'Sorting a log', () => { const p = at(h(12), 'pleased'); Object.assign(p.entries.at(-1), { b: null, pending: true, i: 'page' }); return p; }],
    morning: ['Today', 'Morning', () => at(h(6), 'supervising', { entries: [], line: M().MORE.morning })],
    over: ['Today', 'Day over', () => at(h(22), 'sleepy')],
    reminders: ['Today', 'Reminders off', () => one({ remindersOff: true })],
    opening: ['Today', 'Opening', () => at(h(11), 'supervising', { entries: [], state: 'opening', line: M().MORE.opening })],
    failed: ['Today', 'Couldn’t open', () => at(h(11), 'suspicious', { entries: [], state: 'failed' })],

    sheet: ['Log sheet', 'Empty', () => asking(two())],
    chip: ['Log sheet', 'Time chosen', () => asking(two(), { text: SAMPLES[h(13)], chip: 45 })],
    custom: ['Log sheet', 'Custom time', () => asking(two(), { text: SAMPLES[h(13)], chip: 'custom' })],
    typed: ['Log sheet', 'Time typed', () => asking(two(), { text: 'Cleaned the kitchen for 20 minutes, then called home for half an hour' })],
    edit: ['Log sheet', 'Editing', () => { const p = two(); return edit(p, p.entries.findIndex(e => e.at === h(16))); }],
    unsaved: ['Log sheet', 'Couldn’t save', () => asking(two(), { text: SAMPLES[h(13)], chip: 45, error: true })],

    log: ['Day log', 'Full day', () => two({ over: 'log' })],
    logempty: ['Day log', 'Empty', () => at(h(6), 'supervising', { entries: [], line: M().MORE.morning, over: 'log' })],

    locked: ['Notification', 'Locked', () => one({ lock: 'locked' })],
    face: ['Notification', 'Face ID', () => one({ lock: 'face' })],
    reply: ['Notification', 'Reply', () => asking(one({ lock: 'reply' }))],
    replycustom: ['Notification', 'Custom time', () => asking(one({ lock: 'reply' }), { chip: 'custom', text: SAMPLES[h(10)] })],
    stack: ['Notification', 'After re-sends', () => one({ lock: 'locked', stack: 3 })],
    ready: ['Notification', 'Report ready', () => night(L.DAY, { page: 'today', lock: 'locked', note: 'report' })],

    report: ['Report', 'Mixed day', () => night(L.DAY)],
    good: ['Report', 'Good day', () => night(GOOD)],
    slacked: ['Report', 'Slacked day', () => night(SLOW)],
    gaps: ['Report', 'Mostly unaccounted', () => night(HOLES)],
    blank: ['Report', 'Nothing logged', () => night(BLANK)],
    unrolling: ['Report', 'Opening', () => night([], { state: 'opening' })],
    noreport: ['Report', 'Couldn’t open', () => night([], { state: 'failed' })],

    projects: ['Projects', 'List', () => files()],
    none: ['Projects', 'None yet', () => files({ projects: [] })],
    project: ['Projects', 'One project', () => files({ page: 'project' })],
    fresh: ['Projects', 'Without logs', () => { const p = files({ page: 'project' }); p.projects.push({ name: 'Thesis', past: [] }); p.project = p.projects.length - 1; return p; }],
    newproject: ['Projects', 'New', () => naming(files())],
    taken: ['Projects', 'Name in use', () => naming(files(), { text: 'pixie app', error: 'taken' })],
    unnamed: ['Projects', 'Couldn’t save', () => naming(files(), { text: 'Thesis', error: 'save' })],
    rename: ['Projects', 'Edit', () => nameIt(files({ page: 'project' }), 0)],
    remove: ['Projects', 'Delete', () => Object.assign(files({ page: 'project' }), { over: 'remove' })],
    fetching: ['Projects', 'Opening', () => files({ state: 'opening', entries: [] })],
    lost: ['Projects', 'Couldn’t open', () => files({ state: 'failed', entries: [] })]
  };
  const make = id => SCENES[id][2]();
  const summary = p => ({ ...L.summary(p.entries, p.now), state: p.state, remindersOff: p.remindersOff, fresh: p.fresh, asking: p.slot ?? undefined, line: p.entries.some(e => e.pending) ? M().MORE.sorting : p.line });

  /* A typed time beats a chip (ADR 0018). */
  const TIME = /half an hour|(\d+(?:\.\d+)?|an)\s*(hours?|hrs?|h|minutes?|mins?|m)\b/gi;
  function typed(text) {
    let sum = 0;
    for (const [all, n, unit] of text.matchAll(TIME)) sum += /^half/i.test(all) ? 30 : (/^an$/i.test(n) ? 1 : +n) * (/^h/i.test(unit) ? 60 : 1);
    return Math.round(sum) || null;
  }
  const marked = text => { let out = '', i = 0; for (const m of text.matchAll(TIME)) { out += esc(text.slice(i, m.index)) + `<mark>${esc(m[0])}</mark>`; i = m.index + m[0].length; } return out + esc(text.slice(i)); };
  const shown = p => (p.lock ? esc(p.text) : marked(p.text));   // iOS draws the notification's text field, so nothing can be highlighted there
  const minutes = p => typed(p.text) ?? (p.chip === 'custom' ? p.custom : p.chip);

  /* ── what a tap does ── */
  function open(p, slot) {
    const d = p.drafts[slot] || {};
    return Object.assign(p, { slot, text: d.text || '', chip: d.chip ?? null, custom: d.custom || 20, editing: null, error: false, over: p.lock ? null : 'sheet' });
  }
  function edit(p, index) {
    const e = p.entries[index], known = CHIPS.some(c => c[0] === e.min);
    return Object.assign(p, { slot: e.at, text: e.t, chip: e.min === null ? null : known ? e.min : 'custom', custom: known ? 20 : e.min || 20, editing: e, error: false, over: 'sheet' });
  }
  /* Naming a project: index is null for a new one. */
  const nameIt = (p, index) => Object.assign(p, { over: 'name', naming: index, text: index === null ? '' : p.projects[index].name, error: false });
  function saveName(p) {
    const name = p.text.trim(), old = p.projects[p.naming]?.name;
    if (!name) return 'nothing';
    if (p.projects.some((x, i) => i !== p.naming && x.name.toLowerCase() === name.toLowerCase())) { p.error = 'taken'; return 'taken'; }
    if (old === undefined) p.projects.push({ name, past: [] });
    else { p.projects[p.naming].name = name; p.entries.forEach(e => { if (e.p === old) e.p = name; }); }
    p.text = ''; close(p);
    return 'done';
  }
  function remove(p) {                            // the logs stay, they just belong to no project
    const { name } = p.projects[p.project];
    p.entries.forEach(e => { if (e.p === name) delete e.p; });
    p.projects.splice(p.project, 1);
    return Object.assign(close(p), { page: 'projects', project: 0 });
  }
  function close(p) {
    if (p.slot !== null && !p.editing) p.drafts[p.slot] = { text: p.text, chip: p.chip, custom: p.custom };
    return Object.assign(p, { over: null, slot: null, editing: null, error: false });
  }
  const pick = (p, c) => Object.assign(p, { chip: p.chip === c ? null : c });
  const step = (p, by) => Object.assign(p, { custom: Math.min(60, Math.max(5, (Math.round(p.custom / 5) + by / 5) * 5)) });
  function send(p) {
    const text = p.text.trim();
    if (!text) return 'nothing';
    const wasOpen = p.entries.findIndex(e => e.gap && e.at === p.slot), e = { at: p.slot, min: minutes(p), t: text[0].toUpperCase() + text.slice(1), b: null, i: 'page', pending: true };
    if (p.editing) p.entries[p.entries.indexOf(p.editing)] = e;
    else if (wasOpen >= 0) p.entries[wasOpen] = e;
    else p.entries.push(e);
    p.entries.sort((a, b) => a.at - b.at);
    delete p.drafts[p.slot];
    p.fresh = p.slot;
    const left = summary(p).open;
    if (!left.length && p.now < h(22)) { p.mood = 'pleased'; p.line = M().MORE.answered; }
    if (wasOpen >= 0 && left.length && !p.lock) { open(p, left[0]); return 'next'; }
    p.text = ''; close(p); p.drafts = {};
    if (p.lock) { p.lock = left.length ? 'locked' : 'quiet'; p.stack = 1; }
    return 'done';
  }
  /* Stand-in for the analyzer (slice 03): a few keywords, for show only. */
  const WORDS = [[/youtube|scroll|reels|instagram/i, 'slack', 'phone', 'Phone'], [/gym|run|walk/i, 'fitness', 'gym', 'Exercise'], [/lunch|dinner|breakfast|\bate\b/i, 'essentials', 'bowl', 'Food'], [/clean|kitchen|shower|laundry/i, 'essentials', 'broom', 'Chores'], [/friend|call|home/i, 'social', 'cup', 'Social'], [/read|chapter|stud/i, 'learning', 'book', 'Reading'], [/break|rest|nap/i, 'relax', 'cup', 'Break'], [/./, 'productive', 'code', 'Work']];
  const settle = (p, only = p.entries) => only.filter(e => e.pending).forEach(e => { const w = WORDS.find(x => x[0].test(e.t)); Object.assign(e, { b: w[1], i: w[2], c: w[3], pending: false, p: inProject(p, e.t) }); });
  /* A log lands in a project when it says the project's name, or its first word ("for Pixie"). The real matching is slice 05. */
  const inProject = (p, text) => p.projects.find(x => [x.name, x.name.split(' ')[0]].some(n => n.length > 3 && ` ${text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ')} `.includes(` ${n.toLowerCase()} `)))?.name;

  /* ── parts shared by the sheet and the notification: same order, same words ── */
  const chips = p => `<div class="chips ${!p.lock && typed(p.text) ? 'dim' : ''}" role="group" aria-label="How long?">${CHIPS.map(([v, l]) => `<button type="button" data-act="chip" data-v="${v}" aria-pressed="${p.chip === v}">${l}</button>`).join('')}</div>
    ${p.chip === 'custom' ? `<div class="step"><button type="button" data-act="step" data-v="-5" aria-label="5 minutes less">−5</button><b role="status">${p.custom} min</b><button type="button" data-act="step" data-v="5" aria-label="5 minutes more">+5</button></div>` : ''}`;
  const field = (p, label, hint = 'What did you do?', act = 'Log') => `<div class="field"><div class="grow"><div class="mirror" aria-hidden="true">${shown(p)}&#8203;</div><textarea rows="1" inputmode="none" aria-label="${label}" placeholder="${hint}" autocomplete="off" spellcheck="false">${esc(p.text)}</textarea></div>
    ${p.lock ? `<button type="button" class="logbtn" data-act="send" ${p.text.trim() ? '' : 'disabled'}>Log</button>` : `<button type="button" class="send" data-act="send" aria-label="${p.error === true || p.error === 'save' ? 'Try again' : act}" ${p.text.trim() ? '' : 'disabled'}>${icon(p.error === true || p.error === 'save' ? 'retry' : 'send', 20)}</button>`}</div>`;
  const keys = `<button type="button" class="keys" data-act="keys" aria-label="Type a sample answer">${['qwertyuiop', 'asdfghjkl', '⇧zxcvbnm⌫'].map(r => `<span>${[...r].map(k => `<i class="${/[⇧⌫]/.test(k) ? 'fn' : ''}">${k}</i>`).join('')}</span>`).join('')}<span><i class="fn">123</i><i class="space">space</i><i class="fn go">return</i></span></button>`;

  /* Information only: today's latest project and its time. It can't be tapped (docs/specs/pilot-screens-2.md). */
  function latest(p) {
    const name = p.entries.filter(e => e.p).at(-1)?.p, min = G.total(p.entries.filter(e => e.p === name));
    return name ? `${esc(name)} · ${min ? `${dur(min)} today` : 'today'}` : '';
  }

  function sheet(p) {
    const left = summary(p).open, isNow = !p.editing && !left.includes(p.slot), more = left.length - 1;
    const title = isNow ? 'Right now' : hours(p.slot, p.editing?.min > 60 ? p.editing.min : 60);
    const sub = p.error ? 'Couldn’t save. Your text is still here.' : p.editing ? 'Editing this log' : isNow ? hours(p.slot) : more > 0 ? `${more} more after this` : latest(p);
    return `<div class="scrim" data-act="close"></div><section class="sheet" role="dialog" aria-modal="true" aria-label="Log ${title}">
      <header><button type="button" class="tb" data-act="close" aria-label="Close">${icon('close', 20)}</button><div class="slide"><h2>${title}</h2>${sub ? `<p role="status" class="${p.error ? 'bad' : ''}">${sub}</p>` : ''}</div></header>
      <div class="slide body2">${chips(p)}${field(p, `What did you do, ${title}?`)}</div>${keys}</section>`;
  }

  function nameSheet(p) {
    const title = p.naming === null ? 'New project' : 'Edit project';
    const sub = p.error === 'taken' ? 'You already have that one.' : p.error ? 'Couldn’t save. The name is still here.' : 'Say its name in a log and it lands here.';
    return `<div class="scrim" data-act="close"></div><section class="sheet" role="dialog" aria-modal="true" aria-label="${title}">
      <header><button type="button" class="tb" data-act="close" aria-label="Close">${icon('close', 20)}</button><div><h2>${title}</h2><p role="status" class="${p.error ? 'bad' : ''}">${sub}</p></div></header>
      <div class="body2 naming">${field(p, 'Project name', 'Name', 'Save')}${p.naming === null ? '' : '<button type="button" class="drop" data-act="askremove">Delete project</button>'}</div>${keys}</section>`;
  }
  const removeSheet = p => `<div class="scrim" data-act="close"></div><section class="sheet ask2" role="alertdialog" aria-modal="true" aria-label="Delete ${esc(p.projects[p.project].name)}?">
      <h2>Delete ${esc(p.projects[p.project].name)}?</h2><p>Its logs stay.</p><button type="button" class="wide bad" data-act="remove">Delete project</button><button type="button" class="wide" data-act="close">Keep it</button></section>`;

  const pop = name => `<span class="pop" role="status">${name}</span>`;
  /* The day's logs, morning first. The Day log turns them around; the report doesn't. */
  function rowsOf(p) {
    const d = summary(p);
    const what = (e, name) => `<button type="button" class="what" data-act="what" data-v="${e.at}" data-name="${name}" aria-label="What is this icon?"></button>${p.what === e.at ? pop(name) : ''}`;
    const lit = e => (p.focus === e.at ? 'lit' : '');
    return p.entries.map((e, k) => e.gap
      ? `<li><button type="button" class="row hole2 ${lit(e)}" data-act="answer" data-v="${e.at}"><time>${clock(e.at)}</time><i>${icon('ask', 18)}</i><span><b>${d.over ? 'Unaccounted' : 'Open hour'}</b><small>Tap to answer</small></span></button>${what(e, 'Not answered')}</li>`
      : `<li><button type="button" class="row ${lit(e)}" data-act="edit" data-v="${k}" style="--c:${L.col(e)}"><time>${clock(e.at)}</time><i class="${e.min === null ? 'untimed' : ''}">${icon(e.i, 18)}</i><span><b>${esc(e.t)}</b><small>${e.pending ? 'Sorting…' : BUCKETS[e.b].label + (e.unsure ? '?' : '') + (e.p ? ` · ${e.p}` : '')}</small></span><em>${e.min === null ? 'no time' : dur(e.min)}</em></button>${what(e, e.pending ? 'Sorting…' : e.c)}</li>`);
  }
  function dayLog(p) {
    const d = summary(p), none = !p.entries.length, rows = rowsOf(p).reverse().join('');
    return `<div class="scrim" data-act="close"></div><section class="sheet tall" role="dialog" aria-modal="true" aria-label="Today’s log">
      <header><button type="button" class="tb" data-act="close" aria-label="Close">${icon('close', 20)}</button><div><h2>Today’s log</h2></div></header>
      <ol class="rows">${d.over ? '' : `<li><button type="button" class="row nowrow" data-act="now"><time>Now</time><i>${icon('pen', 18)}</i><span><b>Log what you’re doing</b></span></button></li>`}${rows}</ol>
      ${none ? `<div class="none"><span>${M().svg('pixie', 'supervising', { label: false })}</span><p>Nothing logged yet.</p></div>` : ''}</section>`;
  }

  function lockScreen(p) {
    const d = summary(p), slot = d.open[0], lines = M().MORE.lock, held = p.lock === 'reply';
    const note = p.note ? `<span class="ap">${M().svg('pixie', 'supervising', { mini: true, label: false })}</span><span class="tx"><b>Your report is ready.</b><span>${M().MORE.notes}</span></span><small>now</small>` : slot === undefined ? '' : `<span class="ap">${M().svg('pixie', 'supervising', { mini: true, label: false })}</span><span class="tx"><b>What did you do, <span class="nb">${hours(slot)}?</span></b><span>${lines[p.stack > 1 ? 2 : 0]}</span></span><small>now</small>`;
    return `<div class="wall2"></div><div class="status lk"><b></b>${L.status(d).match(/<span>.*<\/span>/)[0]}</div><div class="island2 ${p.lock === 'face' ? 'big' : ''}">${p.lock === 'face' ? icon('face', 44) : icon(p.lock === 'locked' ? 'lock' : 'unlock', 15)}</div>
      <div class="clock" ${held ? 'aria-hidden="true"' : ''}><p>Thursday 29 October</p><b>${clock(p.now + (p.stack > 1 ? 4 : 0))}</b></div>
      ${!note || held ? '' : `<button type="button" class="nt ${p.stack > 1 ? 'stacked' : ''}" data-act="unlock" ${p.lock === 'face' ? 'aria-label="Waiting for Face ID"' : ''}>${note}</button>`}
      ${held ? `<div class="scrim blur" data-act="relock"></div><section class="held" role="dialog" aria-modal="true" aria-label="Reply to Pixie"><div class="card"><div class="nt">${note}</div>${chips(p)}</div>${field(p, 'What did you do?')}${keys}</section>`
        : `<div class="corner">${icon('torch', 22)}${icon('camera', 22)}</div>`}`;
  }

  const LOOK = { mascot: 'pixie', palette: 'water', layout: 'mascot' };   // the pilot has one look (ADR 0017)
  const today = (p, spice = 1) => L.app({ ...LOOK, mood: p.entries.some(e => e.pending) ? 'writing' : p.mood, spice, live: true }, summary(p));
  const PAGES = {
    today, report: (p, spice = 1) => G.report({ ...LOOK, mood: 'sleepy' }, summary(p), rowsOf(p).join(''), spice),
    projects: p => G.projects({ ...LOOK, mood: p.mood }, summary(p), p), project: p => G.project({ ...LOOK, mood: p.mood }, summary(p), p)
  };
  const page = (p, spice) => PAGES[p.page](p, spice);
  const SHEETS = { sheet, log: dayLog, name: nameSheet, remove: removeSheet };
  const overlay = p => (p.over ? SHEETS[p.over](p) : '');
  const html = (p, spice) => (p.lock ? lockScreen(p) : page(p, spice) + overlay(p));

  /* ── the clickable phone ── */
  const ORDER = ['today', 'report', 'projects', 'project'];
  function mount(host, id, { spice = 1, toast = () => {}, big = false, blanks = 'hang' } = {}) {
    G.setup({ big, blanks });
    let p = make(id), timers = [], popTimer, shownPage, play = { play: 'open', grow: true }, stopMotion = () => {};
    host.innerHTML = L.frame(LOOK, 'l-mascot', '<div class="base"></div><div class="overlay"></div>');
    const base = host.querySelector('.base'), overlayEl = host.querySelector('.overlay'), $ = q => host.querySelector(q);
    const after = (ms, f) => timers.push(setTimeout(() => host.contains(base) && f(), ms));
    const paintBase = () => {
      const had = base.contains(document.activeElement) && document.activeElement.dataset.act;   // a repaint must not lose the keyboard's place
      const from = shownPage, top = $('.base .scroll')?.scrollTop; shownPage = p.lock ? 'lock' : p.page + p.project;
      base.innerHTML = p.lock ? lockScreen(p) : page(p, spice); base.inert = !!p.over;
      stopMotion(); stopMotion = () => {};
      if (!p.lock && !p.state && p.page === 'report') stopMotion = MO.sea(base, summary(p), play);
      if (!p.lock && p.page === 'project') stopMotion = MO.strip(base, play);
      play = {};
      if (top && from === shownPage) $('.base .scroll').scrollTop = top;       // logging from the report must not throw you back to the top
      if (had && !p.over) base.querySelector(`[data-act="${had}"]`)?.focus({ preventScroll: true });
    };
    function paintOver(anim = '') { overlayEl.className = `overlay ${anim}`; overlayEl.innerHTML = p.lock ? '' : overlay(p); grow(); }
    /* Going somewhere: names and Pixie fly to their new place. Opening the report takes Today's ring along. */
    function go(name, more) {
      const before = MO.snap(base), ring = $('.base .hero')?.getBoundingClientRect(), dir = ORDER.indexOf(name) < ORDER.indexOf(p.page) ? -1 : 1;
      Object.assign(p, { page: name, state: null, ...more });
      play = name === 'report' ? { play: 'open', from: ring && { x: ring.x + ring.width / 2, y: ring.y + ring.height / 2, r: ring.width * 138 / 320 } } : { grow: true };
      paint(); if (name === 'report') MO.liftOff(base, before); else MO.travel(base, before, dir);
      base.querySelector(name === 'today' ? '.hero' : 'h2')?.focus({ preventScroll: true });
    }
    const focusText = () => { const t = $('textarea'); if (t) { t.focus({ preventScroll: true }); t.setSelectionRange(t.value.length, t.value.length); } };
    const grow = () => { const t = $('textarea'), m = $('.mirror'); if (t) m.scrollTop = t.scrollTop = t.scrollHeight; };
    const paint = anim => { paintBase(); paintOver(anim); };

    function typing() {
      const t = $('textarea'); p.text = t.value;
      $('.mirror').innerHTML = shown(p) + '&#8203;';
      $('.chips')?.classList.toggle('dim', !p.lock && !!typed(p.text));
      $('[data-act=send]').disabled = !p.text.trim();
      $('.mirror').scrollTop = t.scrollTop;
    }
    function repaintChips(focus) {           // keeps the text field, its caret and the keyboard as they are
      const old = $('.chips'); old.nextElementSibling?.matches('.step') && old.nextElementSibling.remove();
      old.insertAdjacentHTML('afterend', chips(p)); old.remove();
      $(focus)?.focus({ preventScroll: true });
    }
    function shut() {
      const s = $('.overlay .sheet'); close(p); base.inert = false;
      if (!s || MO.calm()) { paint(); } else { paintBase(); overlayEl.className = 'overlay bye'; after(260, () => { if (!p.over) paintOver(); }); }
      ($('.base .left') || $('.base .ask') || $('.base .back') || $('.base .hero')).focus({ preventScroll: true });
      if (p.owed) { const mine = p.owed; p.owed = null; after(500, () => sorted(mine)); }
    }
    function named() {
      const r = saveName(p);
      const before = MO.snap(base);
      if (r === 'taken') { paintOver(); focusText(); } else if (r === 'done') { shut(); MO.travel(base, before, 1, false); }
    }
    function submit() {
      if (p.over === 'name') return named();
      p.error = false;
      const fromLock = !!p.lock, r = send(p);
      if (r === 'nothing') return;
      if (r === 'next') { paintBase(); paintOver('swap'); focusText(); }
      else if (fromLock) { paint(); toast('Logged from the notification. The re-sends stop.'); }
      else shut();
      const mine = summary(p).entries.filter(e => e.pending);
      after(p.page === 'report' ? 1400 : 2400, () => sorted(mine));      // 2400 ms: one full loop of Pixie writing it down. In the report the delivery is the show, so it starts sooner
    }
    /* In the report, Pixie only delivers what you can see: not behind a sheet, and not when you have scrolled past the water. */
    function sorted(mine) {
      const here = p.page === 'report' && !p.lock;
      if (here && p.over) { p.owed = mine; return; }
      settle(p, mine);
      if (p.entries.some(e => e.pending)) return;
      const s = $('.base .scroll'), near = here && s.scrollTop < 300;
      if (near) play = { play: 'drop', fresh: mine.map(e => e.at) };
      p.fresh = undefined; if (!p.lock) paintBase();
      if (near) $('.base .scroll').scrollTo({ top: 0, behavior: MO.calm() ? 'auto' : 'smooth' });
    }
    const start = () => { paint('hello'); focusText(); };
    const DO = {
      ask: () => { const o = summary(p).open; open(p, o.length ? o[0] : p.now); start(); },
      now: () => { open(p, p.now); start(); }, answer: v => { open(p, +v); start(); }, edit: v => { edit(p, +v); start(); },
      daylog: (v, e) => {
        if (p.state) return;
        const box = $('.dial').getBoundingClientRect(), k = 320 / box.width;
        p.focus = v ? +v : e?.detail ? L.blockAt(summary(p), (e.clientX - box.x) * k, (e.clientY - box.y) * k) : null;   // e.detail is 0 for the keyboard
        p.over = 'log'; p.what = null; paint('hello');
        const row = $('.lit'), list = $('.rows');
        if (row) list.scrollTop = row.parentElement.offsetTop - list.offsetTop - (list.clientHeight - row.offsetHeight) / 2; (row || $('.overlay .tb')).focus({ preventScroll: true });
      },
      what: (v, e, b) => {                       // added in place, so the list doesn't move and the highlight doesn't replay
        const same = p.what === +v; clearTimeout(popTimer); $('.pop')?.remove(); p.what = same ? null : +v;
        if (same) return;
        b.insertAdjacentHTML('afterend', pop(b.dataset.name)); popTimer = setTimeout(() => { p.what = null; $('.pop')?.remove(); }, 2200);
      },
      close: shut, send: submit,
      chip: v => { pick(p, v === 'custom' ? v : +v); repaintChips(`[data-act=chip][data-v="${v}"]`); }, step: v => { step(p, +v); repaintChips(`[data-act=step][data-v="${v}"]`); },
      keys: () => { const t = $('textarea'), words = (p.over === 'name' ? SAMPLES.name : SAMPLES[p.slot] || SAMPLES.now).split(' '), n = t.value.trim() ? t.value.trim().split(/\s+/).length : 0; if (n < words.length) { t.value = words.slice(0, n + 1).join(' '); typing(); } t.focus({ preventScroll: true }); },
      unlock: () => { const go = () => { if (p.note) { Object.assign(p, { lock: null, note: null, page: 'report' }); play = { play: 'open' }; return paint(); } p.lock = 'reply'; open(p, summary(p).open[0]); paint(); focusText(); }; if (p.lock === 'face') return go(); p.lock = 'face'; paint(); after(900, () => p.lock === 'face' && go()); },
      relock: () => { close(p); p.lock = 'locked'; paint(); },
      reload: () => { p = make('opening'); paint(); after(1200, () => { p = make('one'); paint(); }); },
      reminders: () => { p.remindersOff = false; paint(); toast('In the app this opens iPhone Settings.'); },
      fix: () => toast('Fixing a bucket is drawn with slice 03.'), settings: () => toast('Settings comes in a later round.'), tab: () => toast('This tab comes in a later round.'),
      today: () => p.page !== 'today' && go('today'), report: () => go('report'), projects: () => p.page !== 'projects' && go('projects'), project: v => go('project', { project: +v }),
      reopen: () => { const back = p.page; p.state = 'opening'; paint(); after(1200, () => { p = make(back); play = { play: 'open', grow: true }; paint(); }); },
      newproject: () => { nameIt(p, null); start(); }, rename: () => { nameIt(p, p.project); start(); },
      askremove: () => { p.over = 'remove'; p.text = ''; paintOver(); $('.ask2 .wide:last-child').focus({ preventScroll: true }); }, remove: () => { const before = MO.snap(base); remove(p); paint(); MO.travel(base, before, -1); $('.base h2').focus({ preventScroll: true }); }
    };
    host.onclick = e => { const b = e.target.closest('[data-act]'); if (b) DO[b.dataset.act](b.dataset.v, e, b); };
    host.oninput = e => { if (e.target.matches('textarea')) typing(); };
    host.onkeydown = e => {
      if (e.key === 'Escape' && (p.over || p.lock === 'reply')) { e.preventDefault(); return DO[p.over ? 'close' : 'relock'](); }
      if (e.key === 'Escape' && !p.lock && ['report', 'project'].includes(p.page)) { e.preventDefault(); return DO[p.page === 'report' ? 'today' : 'projects'](); }
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.target.matches('textarea')) { e.preventDefault(); return submit(); }
      if (e.key !== 'Tab' || !(p.over || p.lock === 'reply')) return;      // keep Tab inside the open sheet
      const all = [...$(p.over ? '.overlay .sheet' : '.held').querySelectorAll('button:not(:disabled),textarea')], edge = e.shiftKey ? all[0] : all.at(-1);
      if (document.activeElement === edge) { e.preventDefault(); (e.shiftKey ? all.at(-1) : all[0]).focus(); }
    };
    let y = null;                               // swipe the sheet's header down to close
    host.onpointerdown = e => { y = e.target.closest('.sheet header') ? e.clientY : null; };
    host.onpointerup = e => { if (y !== null && e.clientY - y > 60 && p.over) shut(); y = null; };
    paint();
    return () => { stopMotion(); timers.forEach(clearTimeout); };
  }

  root.PixieScreens = { SCENES, make, html, summary, open, edit, close, pick, step, send, settle, nameIt, saveName, remove, latest, typed, marked, minutes, mount };
})(typeof window !== 'undefined' ? window : globalThis);
