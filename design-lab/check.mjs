// Design lab checks: contrast, ramp distinctness, mascot completeness, copy length. Run: node design-lab/check.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
require('./palettes.js'); require('./mascots.js'); require('./layouts.js'); require('./screens.js');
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
ok(L.DAY.every(e => e.gap || e.c), 'every sample log needs a category name');
{ const w = svg('pixie', 'writing'); ok(!/undefined|NaN/.test(w) && /m-write/.test(w) && (w.match(/m-ink/g) || []).length === 3, 'Pixie cannot write'); }
ok(!/<img/.test(S.marked('<img src=x> 20m')), 'typed text must be escaped');
console.log(bad ? `${bad} of ${n} checks failed` : `All ${n} checks passed`);
process.exit(bad ? 1 : 0);
