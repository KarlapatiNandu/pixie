// Design lab checks: contrast, ramp distinctness, mascot completeness, copy length. Run: node design-lab/check.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
require('./palettes.js'); require('./mascots.js'); require('./layouts.js'); require('./pages.js'); require('./motion.js'); require('./screens.js');
const { P, contrast, delta } = globalThis.PixiePalettes, { MOODS, LIST, svg } = globalThis.PixieMascots, L = globalThis.PixieLayouts, S = globalThis.PixieScreens, { MORE } = globalThis.PixieMascots;
let bad = 0, n = 0;
const ok = (cond, msg) => { n++; if (!cond) { bad++; console.log('FAIL', msg); } };
for (const [id, p] of Object.entries(P)) {
  for (const t of ['ink', 'mid', 'dim']) for (const s of ['bg', 's1', 's2']) ok(contrast(p[t], p[s]) >= 4.5, `${id}: ${t} on ${s} ${contrast(p[t], p[s]).toFixed(2)} < 4.5`);
  for (const s of ['bg', 's1']) ok(contrast(p.accent, p[s]) >= 4.5, `${id}: accent on ${s} ${contrast(p.accent, p[s]).toFixed(2)}`);
  ok(contrast(p.on, p.accent) >= 4.5, `${id}: text on accent ${contrast(p.on, p.accent).toFixed(2)}`);
  p.ramp.forEach((c, i) => {
    ok(contrast(c, p.s1) >= 4.5, `${id}: slot ${i} label on card ${contrast(c, p.s1).toFixed(2)}`);
    ok(contrast(p.bg, c) >= 4.5, `${id}: icon on slot ${i} ${contrast(p.bg, c).toFixed(2)}`);
    p.ramp.slice(i + 1).forEach((d, k) => { const j = i + 1 + k, min = j < 4 ? .12 : .06; ok(delta(c, d) >= min, `${id}: slots ${i}/${j} too close ${delta(c, d).toFixed(3)} < ${min}`); });
  });
}
for (const [id, m] of Object.entries(LIST)) for (const mood of MOODS) {
  for (const mini of [false, true]) { const x = svg(id, mood, { mini }); ok(x.length > 400 && !/undefined|NaN/.test(x), `${id}/${mood} mini=${mini} is broken`); }
  ok(m.lines[mood]?.length === 3, `${id}/${mood} needs gentle, sarcastic and savage lines`);
  m.lines[mood]?.forEach(l => ok(l.length < 70, `${id}/${mood} line is ${l.length} chars: ${l}`));
}
for (const id of Object.keys(LIST)) ok(new Set(MOODS.map(m => svg(id, m, { mini: true }).replace(/mc\d+|aria-label="[^"]*"/g, ''))).size === 6, `${id}: two moods look identical at island size`);
for (const mood of MOODS) {
  const d = L.day(mood);
  ok(d.entries.every(e => e.at + (e.min || 0) <= d.now), `${mood}: day has entries in the future`);
  for (const id of Object.keys(L.LIST)) ok(!/undefined|NaN/.test(L.render({ layout: id, mascot: 'audit', palette: 'mint', mood, spice: 1 })), `layout ${id}/${mood} is broken`);
}
// ── pilot screens (docs/specs/pilot-screens-1.md) ──
const water = P.water, text = html => html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ');
for (const id of Object.keys(S.SCENES)) {
  const html = S.html(S.make(id)), t = text(html);
  ok(!/undefined|NaN|null/.test(html), `pilot/${id} is broken`);
  ok(!/\bskip|\blater\b|not now|snooze|dismiss/i.test(html), `pilot/${id} offers a way out (ADR 0018)`);
  ok((html.match(/data-block/g) || []).length <= 7, `pilot/${id}: more than 7 blocks on Today`);
  ok(S.make(id).now >= 1320 || !/unaccounted/i.test(html), `pilot/${id} says unaccounted before the day is over`);
  if (S.make(id).lock) {
    ok(!/worked|slacked|rested|Maths|Coffee|Research/i.test(html), `pilot/${id} shows something about the day on the Lock Screen (ADR 0020)`);
    ok(S.make(id).lock === 'reply' || !/<textarea|data-act="(chip|send)"/.test(html), `pilot/${id}: can be answered while locked (ADR 0020)`);
  }
  if (/class="chips/.test(html)) ok(html.indexOf('class="chips') < html.indexOf('class="field') && html.indexOf('class="field') < html.indexOf('class="keys'), `pilot/${id}: order must be chips, field, keyboard`);
  if (id === 'several') ok((html.match(/class="hole /g) || []).length === 2 && (html.match(/class="ic"/g) || []).length >= 9, 'several: the dial needs icons and two open hours');
  if (id === 'several') ok(/2 hours open/.test(t) && /13:00–14:00/.test(t), 'several: must count the open hours and ask about the oldest');
}
MORE.lock.forEach(l => { ok(l.length < 70, `lock line too long: ${l}`); ok(!/\d|two|three|couch|research|break|scroll|work/i.test(l), `lock line gives something away: ${l}`); });
for (const s of [water.bg, water.s2]) for (const c of [water.ink, water.mid]) ok(contrast(c, s) >= 3, 'open-hour dashes are too faint');
for (const [a, b, what] of [[water.bg, water.ink, 'chosen chip'], [water.dim, water.s2, 'dimmed chip'], [water.ramp[3], water.s1, 'error text'], [water.accent, water.bg, 'typed time'], [water.accent, water.s2, 'current tab']]) ok(contrast(a, b) >= 4.5, `${what}: ${contrast(a, b).toFixed(2)} < 4.5`);
{ // two open hours in a row, oldest first
  const p = S.make('several'); S.open(p, S.summary(p).open[0]);
  ok(p.slot === 780 && p.chip === null, 'starts with the oldest hour and no time chosen');
  ok(S.send(p) === 'nothing' && S.summary(p).open.length === 2, 'an empty answer must not count');
  p.text = 'half an answer'; S.pick(p, 30); S.close(p); ok(S.summary(p).open.length === 2, 'closing must keep the hour open');
  S.open(p, 780); ok(p.text === 'half an answer' && p.chip === 30, 'closing must keep the text and the time');
  ok(S.send(p) === 'next' && p.slot === 1020 && p.text === '' && p.chip === null, 'the next hour follows straight away, blank');
  ok(p.entries.find(e => e.at === 780).min === 30, 'the chosen time is saved');
  p.text = 'gym for 25 minutes'; S.pick(p, 60); ok(S.send(p) === 'done' && p.over === null && !S.summary(p).open.length, 'the last answer closes the sheet');
  ok(p.entries.find(e => e.at === 1020).min === 25, 'a typed time beats a chip');
  S.settle(p); ok(p.entries.every(e => e.b), 'every log gets a bucket');
}
{ const p = S.make('one'); S.open(p, 600); p.text = 'something'; S.send(p); ok(p.entries.find(e => e.at === 600).min === null, 'no time given stays unspecified'); }
{ const p = S.make('several'), n = p.entries.length; S.open(p, p.now); p.text = 'reading'; ok(S.send(p) === 'done' && p.entries.length === n + 1 && S.summary(p).open.length === 2, 'logging now leaves open hours open'); }
{ const p = S.make('edit'), n = p.entries.length; p.text = 'Actually worked'; S.send(p); ok(p.entries.length === n && p.entries.some(e => e.t === 'Actually worked'), 'editing replaces the log'); }
{ const p = S.make('custom'); for (let i = 0; i < 20; i++) S.step(p, 5); ok(p.custom === 60, 'custom stops at 60'); for (let i = 0; i < 20; i++) S.step(p, -5); ok(p.custom === 5, 'custom stops at 5'); S.pick(p, 'custom'); ok(p.chip === null, 'tapping a chosen chip clears it'); }
for (const [t, m] of [['maths for 40 minutes', 40], ['an hour of chess', 60], ['half an hour', 30], ['1.5h run and 20m nap', 110], ['read chapter 4', null], ['5 emails', null]]) ok(S.typed(t) === m, `"${t}" should read as ${m}, got ${S.typed(t)}`);
{ // tapping the dial finds the block under the finger
  const d = S.summary(S.make('several')), hit = (m, r = 138) => { const a = (135 + (m - 360) / 960 * 270) * Math.PI / 180; return L.blockAt(d, 160 + r * Math.cos(a), 160 + r * Math.sin(a)); };
  for (const [m, at] of [[380, 360], [450, 420], [590, 580], [740, 720], [800, 780], [1050, 1020]]) ok(hit(m) === at, `a tap at minute ${m} should find ${at}, got ${hit(m)}`);
  ok(hit(1200) === null && hit(740, 40) === null, 'hours to come and Pixie are not blocks');
  ok(hit(740, 110) === 720 && hit(740, 168) === 720, 'a tap just beside the ring still counts');
  const p = S.make('log'); p.focus = 720; p.what = 720; const html = S.html(p);
  ok((html.match(/ lit"/g) || []).length === 1 && />Lunch<\/span>/.test(html), 'the tapped row is lit and its icon is explained');
}
// ── report and projects (docs/specs/pilot-screens-2.md) ──
const G = globalThis.PixiePages, dayOf = id => S.summary(S.make(id)), sumMin = l => l.reduce((a, e) => a + (e.min || 0), 0);
for (const [id, kind] of [['report', 'mixed'], ['good', 'good'], ['slacked', 'slacked'], ['gaps', 'gaps'], ['blank', 'blank']]) {
  const p = S.make(id), d = S.summary(p), html = S.html(p), marks = G.marks(d);
  ok(G.kind(d) === kind, `${id}: should read as a ${kind} day, got ${G.kind(d)}`);
  G.LANES.forEach(([key], n) => ok(sumMin(marks.filter(e => !e.gap && G.lane(e) === n)) === d[key], `${id}: the ${key} lane doesn't add up to its blocks`));
  ok(sumMin(marks.filter(e => e.gap)) === d.unaccounted && d.unaccounted === d.open.length * 60, `${id}: blank columns must cover exactly the unaccounted hours`);
  ok(marks.filter(e => e.gap).every(e => G.home(e) + 13 < 0) && !marks.some((e, k) => e.gap && marks[k + 1]?.gap && e.at + e.min === marks[k + 1].at), `${id}: blank hours hang above the water, neighbours as one raft`);
  G.setup({ blanks: 'column' }); const cols = G.marks(d); ok(sumMin(cols.filter(e => e.gap)) === d.unaccounted && !cols.some((e, k) => e.gap && cols[k + 1]?.gap && e.at + e.min === cols[k + 1].at), `${id}: as columns, neighbouring blank hours become one`); ok(!/undefined|NaN/.test(S.html(p)), `${id} is broken with columns`); G.setup({});
  ok((html.match(/<em>Answer<\/em>/g) || []).length === (d.open.length ? 1 : 0), `${id}: one Answer button, only when something is blank`);
  ok(/class="lanes /.test(html) === (kind !== 'blank') && /class="drift"/.test(html) === (kind === 'blank'), `${id}: lanes for a logged day, open water for an empty one`);
  ok(!/class="tabbar"/.test(html), `${id}: the report has no tab bar`);
  if (kind !== 'blank') ok(new RegExp(`aria-label="Your day from 6 to 22: [^"]+"`).test(html), `${id}: VoiceOver needs the day in words`);
}
for (const [kind, lines] of Object.entries(MORE.verdict)) { ok(lines.length === 3, `verdict ${kind} needs three spice levels`); lines.forEach(l => { ok(l.length < 70, `verdict too long: ${l}`); ok(l.split('\n').length === 2 && l.split('\n').every(x => x.length <= 27), `verdict needs two lines that fit: ${l}`); ok(!/\d/.test(l), `verdict repeats a number: ${l}`); ok(!/\bwast|\bmissing\b/i.test(l), `verdict calls blank hours wasted or missing: ${l}`); }); }
ok(G.kind(dayOf('gaps')) === 'gaps' && dayOf('gaps').slacked === 0, 'unaccounted hours must never count as slacked');
for (const id of Object.keys(S.SCENES)) { const p = S.make(id); if (p.now < 1320) ok(!/data-act="report"/.test(S.html(p)), `${id}: no way into the report before the day is over`); }
ok(/data-act="report"/.test(S.html(S.make('over'))) && /Reminders are off/.test(S.html(Object.assign(S.make('over'), { remindersOff: true }))), 'over: the row is the report, unless reminders are off');
{ const t = text(S.html(S.make('ready'))); ok(/Your report is ready/.test(t) && !/\d+h|\d+m\b|Maths|Pixie app|project/i.test(t), 'the report notification must say nothing about the day'); }
{ // finished picture and motion come from one function, so a pose with nothing changed must equal the still
  const e = dayOf('report').entries.find(x => x.b); ok(G.shape(e) === G.shape(e, { u: 1, dx: 0 }), 'the still and the motion drift apart');
  for (const u of [0, .3, .7, .999]) ok(!/NaN|Infinity/.test(G.shape(e, { u, r: 146, org: { x: 90, y: -200 }, strip: -46 })), `the unrolling breaks at ${u}`);
}
{ // lane names sit on the brightest water
  const mixHex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * t + parseInt(b.slice(i, i + 2), 16) * (1 - t)).toString(16).padStart(2, '0')).join(''), top = mixHex(water.accent, water.s2, .16);
  for (const c of [water.ink, water.mid]) ok(contrast(c, top) >= 4.5, `lane names on the water: ${contrast(c, top).toFixed(2)} < 4.5`);
  for (let i = 0; i < 7; i++) ok(contrast(water.ramp[i], top) >= 3, `bucket ${i} disappears at the surface`);
}
{ // an hour that is being sorted stays blank until Pixie dunks it
  const p = S.make('report'); S.open(p, 780); p.text = 'nap'; S.send(p); ok(G.marks(S.summary(p)).some(e => e.gap && e.at === 780), 'a log in the making must not leave a hole');
}
{ // answering from the report
  const p = S.make('report'), before = S.summary(p); S.open(p, before.open[0]); p.text = 'Worked on the Pixie report for 45 minutes'; ok(S.send(p) === 'next', 'the next blank hour follows');
  p.text = 'nap'; S.pick(p, 30); S.send(p); S.settle(p); const d = S.summary(p);
  ok(p.page === 'report' && p.over === null && !d.open.length, 'answering ends back on the report');
  ok(d.worked === before.worked + 45 && p.entries.find(e => e.at === 780).p === 'Pixie app', 'the answer counts, and lands in the project it names');
}
{ // projects
  const p = S.make('projects');
  for (const x of G.ranked(p)) ok(G.total(x.logs) === sumMin(x.logs) && x.logs.every((l, k) => !k || l.ago >= x.logs[k - 1].ago), `${x.name}: total or order is off`);
  ok(G.ranked(p).some(x => x.logs.some(l => l.min === null)), 'the samples need a task without a time');
  S.nameIt(p, null); p.text = '  '; ok(S.saveName(p) === 'nothing', 'a project needs a name');
  p.text = 'MATHS'; ok(S.saveName(p) === 'taken' && p.over === 'name' && /already have/.test(S.html(p)), 'the same name twice must say so');
  p.text = 'Thesis'; ok(S.saveName(p) === 'done' && p.over === null && p.projects.length === 4, 'a new project is saved');
  S.nameIt(p, 0); p.text = 'Gremlin'; ok(S.saveName(p) === 'done' && p.entries.some(e => e.p === 'Gremlin') && !p.entries.some(e => e.p === 'Pixie app'), 'renaming takes its logs along');
  const n = p.entries.length; Object.assign(p, { page: 'project', project: 0 }); S.remove(p); ok(p.entries.length === n && !p.entries.some(e => e.p === 'Gremlin') && p.page === 'projects', 'deleting keeps the logs');
  ok(S.html(S.make('fresh')).includes('lands here') && !/class="strip"/.test(S.html(S.make('fresh'))), 'a project without logs explains itself and has no strip');
  const evil = S.make('projects'); S.nameIt(evil, null); evil.text = '<img src=x>'; S.saveName(evil); ok(!/<img/.test(S.html(evil)), 'project names must be escaped'); Object.assign(evil, { page: 'project', project: 3 }); ok(!/<img/.test(S.html(evil)), 'project names must be escaped on their page');
}
{ const p = S.make('one'); S.open(p, 600); ok(S.latest(p) === 'Maths · 1h 40m today' && S.html(p).includes(S.latest(p)), 'the log sheet shows the latest project'); ok(!S.html(S.make('reply')).includes('Maths'), 'the notification reply does not'); ok(/1 more after this/.test(S.html(S.make('sheet'))) && !/h today/.test(S.html(S.make('sheet'))), 'one line under the title, never two'); }
ok(L.DAY.every(e => e.gap || e.c), 'every sample log needs a category name');
{ const w = svg('pixie', 'holding'); ok(!/undefined|NaN/.test(w) && (w.match(/m-look/g) || []).length === 2 && /m-shadow/.test(w), 'Pixie cannot hold an hour'); }
{ const { T } = globalThis.PixieMotion, long = n => T.fly + T.lift + T.hold + T.slam + .08 + (n - 1) * Math.min(T.hop[1], Math.max(T.hop[0], T.hops / Math.max(1, n - 1))) + T.stop + T.home; ok(long(1) < 1.7 && long(2) < 2.3 && long(11) < 3, 'delivering answers takes too long'); }
{ const g1 = G.shape({ at: 780, min: 60, gap: true }), g3 = G.shape({ at: 780, min: 180, gap: true }); ok((g1.match(/M/g) || []).length === 1 && (g3.match(/M/g) || []).length === 3, 'a raft of three blank hours needs two seams'); }
{ const w = svg('pixie', 'writing'); ok(!/undefined|NaN/.test(w) && /m-write/.test(w) && (w.match(/m-ink/g) || []).length === 3, 'Pixie cannot write'); }
ok(!/<img/.test(S.marked('<img src=x> 20m')), 'typed text must be escaped');
console.log(bad ? `${bad} of ${n} checks failed` : `All ${n} checks passed`);
process.exit(bad ? 1 : 0);
