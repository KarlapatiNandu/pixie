/* One animation as a strip of frames.
 *   node design-lab/tools/film.mjs <name> <scene> <what to tap, or - to reload> <seconds…> [--query blanks=column]
 *   node design-lab/tools/film.mjs opening over '[data-act=report]' .05 .2 .4 .8 1.2 1.6 2 2.4 3 */
import { parseArgs } from 'node:util';
import { browser, frameAt, sheet, sleep } from './browser.mjs';

const { values: o, positionals: [name, scene, target, ...moments] } = parseArgs({ allowPositionals: true, options: { query: { type: 'string', default: '' } } });
if (!moments.length) { console.error('Usage: film.mjs <name> <scene> <what to tap, or -> <seconds…> [--query …]'); process.exit(1); }

const b = await browser({ query: o.query }), times = moments.map(Number);
await b.open(scene); await sleep(700);
const frames = await b.film(Math.max(...times) + .2, () => (target === '-' ? b.js('location.reload()') : b.tap(target)));
console.log(sheet(name, frameAt(frames, times)), `(${frames.length} frames)`);
await b.close();
if (b.errors.length) { console.error('Console errors:', b.errors); process.exit(1); }
