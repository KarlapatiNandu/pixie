// Design lab checks: contrast, ramp distinctness, mascot completeness, copy length. Run: node design-lab/check.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
require('./palettes.js'); require('./mascots.js'); require('./layouts.js');
const { P, contrast, delta } = globalThis.PixiePalettes, { MOODS, LIST, svg } = globalThis.PixieMascots, L = globalThis.PixieLayouts;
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
console.log(bad ? `${bad} of ${n} checks failed` : `All ${n} checks passed`);
process.exit(bad ? 1 : 0);
