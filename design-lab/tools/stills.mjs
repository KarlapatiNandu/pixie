/* Finished screens side by side.
 *   node design-lab/tools/stills.mjs <name> <scene…> [--big] [--columns 4] [--wait 3] [--query blanks=column]
 *   node design-lab/tools/stills.mjs report report good slacked gaps blank
 * --big is larger text. --wait is how many seconds the opening animation gets. Scene names: SCENES in screens.js. */
import { parseArgs } from 'node:util';
import { browser, sheet, sleep } from './browser.mjs';

const { values: o, positionals: [name, ...scenes] } = parseArgs({ allowPositionals: true, options: { big: { type: 'boolean' }, columns: { type: 'string', default: '4' }, wait: { type: 'string', default: '3' }, query: { type: 'string', default: '' } } });
if (!scenes.length) { console.error('Usage: stills.mjs <name> <scene…> [--big] [--columns 4] [--wait 3] [--query …]'); process.exit(1); }

const pictures = [], queue = scenes.map((scene, i) => [scene, i]), errors = [];
await Promise.all(Array.from({ length: Math.min(3, scenes.length) }, async () => {        // three browsers at most, so the Mac stays usable
  const b = await browser({ query: o.query });
  for (let next = queue.shift(); next; next = queue.shift()) { await b.open(next[0], o.big ? 'big=1' : ''); await sleep(o.wait * 1000); pictures[next[1]] = await b.photo(); }
  errors.push(...b.errors); await b.close();
}));
console.log(sheet(name, pictures, { columns: +o.columns, width: 400 }));
if (errors.length) { console.error('Console errors:', errors); process.exit(1); }
