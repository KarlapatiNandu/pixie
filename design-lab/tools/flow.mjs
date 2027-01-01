/* Uses the Pilot tab like a person would and checks what can't be seen in the data: layout, taps, keyboard, motion, Reduce Motion.
 *   node design-lab/tools/flow.mjs [--query blanks=column]
 * A new design round adds its own flow here. Data and copy are checked by check.mjs. */
import { parseArgs } from 'node:util';
import { browser, sleep } from './browser.mjs';

const { values: o } = parseArgs({ options: { query: { type: 'string', default: '' } } });
let run = 0, failed = 0;
const ok = (fine, what) => { run++; if (!fine) { failed++; console.error('✗', what); } };
const noErrors = b => ok(!b.errors.length, `console: ${b.errors[0]}`);

/* ── every scene, at both text sizes: tap targets, names for VoiceOver, nothing sticking out ── */
const SCENES = ['one', 'several', 'over', 'sheet', 'log', 'locked', 'reply', 'ready', 'report', 'good', 'slacked', 'gaps', 'blank', 'unrolling', 'noreport',
  'projects', 'none', 'project', 'fresh', 'newproject', 'taken', 'unnamed', 'rename', 'remove', 'fetching', 'lost'];
function problems() {                                    // runs inside the page
  const out = [], screen = document.querySelector('.screen').getBoundingClientRect(), scope = document.querySelector('.overlay .sheet') || document.querySelector('.base');
  const name = e => (e.getAttribute('aria-label') || e.textContent).trim();
  for (const b of scope.querySelectorAll('button')) {
    const r = b.getBoundingClientRect();
    if (r.width && (r.width < 43.5 || r.height < 43.5)) out.push(`small: ${name(b).slice(0, 30)} ${Math.round(r.width)}×${Math.round(r.height)}`);
    if (!name(b)) out.push(`no name: ${b.className}`);
  }
  for (const e of document.querySelectorAll('.base .scroll,.base .body')) if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'hidden') out.push(`scrolls sideways: ${e.className}`);
  for (const e of scope.querySelectorAll('h2,h3,b,small,em,p,time')) {
    if (e.closest('svg,.tip,.rows .what,.ghost')) continue;
    const r = e.getBoundingClientRect();
    if (r.width && (r.right > screen.right + 1 || r.left < screen.left - 1)) out.push(`off screen: ${e.textContent.slice(0, 30)}`);
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push('the page scrolls sideways');
  return out;
}
async function layout(big) {
  const b = await browser({ dpr: 1, query: o.query });
  for (const scene of SCENES) { await b.open(scene, `big=${big}`); await sleep(450); const found = await b.js(`(${problems})()`); ok(!found.length, `${scene}${big ? ', larger text' : ''}: ${found.join(' | ')}`); }
  noErrors(b); await b.close();
}

/* ── notification → report → answer two hours → Today → Projects → new, rename, delete ── */
async function wholeDay() {
  const b = await browser({ dpr: 1, query: o.query });
  await b.open('ready'); await sleep(200); await b.tap('[data-act=unlock]'); await sleep(200);
  ok(!(await b.has('.lanes')) && await b.has('.island2.big'), 'locked: Face ID comes first');
  await sleep(1100); ok(await b.has('.lanes'), 'then the report opens');
  await sleep(3000); ok(await b.text('.lanes li b') === '5h 10m', `totals count up to the right number: ${await b.text('.lanes li b')}`);
  ok(await b.js('document.querySelector(".say2").getAttribute("aria-label").length > 5'), 'VoiceOver gets the verdict as one sentence');
  const [fps, worst] = await b.js('new Promise(r => { let n = 0, worst = 0, t0 = performance.now(), last = t0; const f = t => { worst = Math.max(worst, t - last); last = t; n++; t - t0 < 1500 ? requestAnimationFrame(f) : r([n / 1.5, worst]); }; requestAnimationFrame(f); })');
  console.log(`report: ${fps.toFixed(0)} fps, slowest frame ${worst.toFixed(0)} ms`);

  await b.js('document.querySelector(".scroll").scrollTop = 120'); await b.tap('.left'); await sleep(450); ok(await b.text('.sheet h2') === '13:00–14:00', 'Answer starts with the oldest hour');
  await b.type('Cleaned the kitchen for 20 minutes'); await b.key('Enter'); await sleep(200); ok(await b.text('.sheet h2') === '17:00–18:00', 'then the next');
  await b.type('gym for 25 minutes'); await b.key('Enter'); await sleep(400);
  ok(!(await b.has('.sheet')) && await b.has('.lanes'), 'back on the report'); ok(await b.js('document.querySelector(".scroll").scrollTop') > 60, 'the scroll position survives');
  await sleep(5000); ok(await b.text('.lanes li b') === '5h 35m' && !(await b.has('.left')), `the answers are counted and the row is gone: ${await b.text('.lanes li b')}`);
  await b.key('Escape'); await sleep(300); ok(await b.has('.dial'), 'Escape closes the report'); ok(/Every hour/.test(await b.text('.foot')), 'Today knows every hour is answered');

  await b.tap('[data-act=projects]'); await sleep(900); ok(await b.has('.plist') && !(await b.has('.ghost')), 'the Projects tab opens and leaves nothing behind');
  await b.tap('[data-act=newproject]'); await sleep(400); ok(await b.js('document.activeElement.tagName') === 'TEXTAREA', 'the keyboard is ready');
  await b.type('maths'); await b.key('Enter'); await sleep(150); ok(/already have/.test(await b.text('.sheet header p')) && await b.js('document.activeElement.tagName') === 'TEXTAREA', 'a taken name says so and keeps the field');
  await b.js('document.querySelector("textarea").select()'); await b.type('Thesis'); await b.key('Enter'); await sleep(900); ok(await b.text('.plist li b') === 'Thesis', 'the new project is on top');
  await b.tap('.plist li:first-child button'); await sleep(900); ok(await b.text('.one1 h2') === 'Thesis', 'its page opens');
  await b.tap('[data-act=rename]'); await sleep(400); for (let i = 0; i < 9; i++) await b.key('Tab'); ok(await b.js('!!document.activeElement.closest(".sheet")'), 'Tab stays inside the sheet');
  await b.tap('[data-act=askremove]'); await sleep(300); ok(/logs stay/.test(await b.text('.ask2')), 'deleting asks first');
  await b.tap('[data-act=remove]'); await sleep(800); ok(await b.has('.plist') && await b.js('[...document.querySelectorAll(".plist b")].every(x => x.textContent !== "Thesis")'), 'and removes it');
  await b.tap('.plist li:first-child button'); await sleep(500); await b.key('Escape'); await sleep(700); ok(await b.has('.plist'), 'Escape goes back to the list');
  noErrors(b); await b.close();
}

/* ── Pixie only delivers what you can see, and is never cut off ── */
async function deliveries() {
  const b = await browser({ dpr: 1, query: o.query }), rested = '.lanes li:nth-child(2) b', scrolled = 'document.querySelector(".scroll").scrollTop';
  await b.open('report'); await sleep(3000); await b.tap('.left'); await sleep(400); await b.type('nap for 30 minutes'); await b.tap('[data-act=send]'); await sleep(2600);
  ok(await b.text(rested) === '1h 40m', 'nothing is delivered behind the sheet');
  await b.tap('.sheet [data-act=close]'); await sleep(3200); ok(await b.text(rested) === '2h 10m' && /^1 hour/.test(await b.text('.left b')), 'closing the sheet delivers it');
  ok(await b.text('.island .it') === '5h 10m', 'the island shows the same total');
  await b.js(`${scrolled} = 9999`); const far = await b.js(scrolled);
  await b.tap('.hole2'); await sleep(400); await b.type('gym for 25 minutes'); await b.tap('[data-act=send]'); await sleep(2200);
  ok(far > 300 && await b.js(scrolled) > 200 && await b.text('.lanes li b') === '5h 35m', 'answering from the list keeps your place');
  await b.open('projects'); await sleep(500);
  const room = b.js(`new Promise(done => { let least = 1e9; const t0 = performance.now(), f = () => { const e = document.querySelector('.one1 .perch svg .m-hover'); if (e) least = Math.min(least, e.getBoundingClientRect().y - document.querySelector('.one1 .scroll').getBoundingClientRect().y); performance.now() - t0 < 1100 ? requestAnimationFrame(f) : done(least); }; f(); })`);
  await b.tap('.plist li:nth-child(2) button'); ok(await room > -2, 'Pixie is cut off on the way to a project');
  noErrors(b); await b.close();
}

async function reduceMotion() {
  const b = await browser({ dpr: 1, reduce: true, query: o.query }), picture = 'document.querySelector(".base").innerHTML';
  for (const scene of ['report', 'gaps', 'blank', 'projects', 'project']) {
    await b.open(scene); await sleep(200); const before = await b.js(picture); await sleep(500);
    ok(before === await b.js(picture) && await b.js('document.getAnimations().every(a => a.playState !== "running")'), `${scene}: something still moves with Reduce Motion`);
    ok(await b.js('[...document.querySelectorAll(".say2 span,.lanes li,.qm")].every(e => getComputedStyle(e).opacity === "1")'), `${scene}: something stays hidden with Reduce Motion`);
  }
  await b.open('over'); await b.tap('[data-act=report]'); await sleep(200); ok(await b.text('.lanes li b') === '5h 10m', 'Reduce Motion: totals are there at once');
  noErrors(b); await b.close();
}

await Promise.all([layout(0).then(reduceMotion), layout(1), wholeDay(), deliveries()]);
console.log(failed ? `${failed} of ${run} checks failed` : `All ${run} checks passed`); process.exit(failed ? 1 : 0);
