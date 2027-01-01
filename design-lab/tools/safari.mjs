/* The same lab in iPhone Safari, on the simulator: does it work there, and is it smooth?
 *   node design-lab/tools/safari.mjs [simulator name or UDID, default "iPhone 16 Pro"]
 * A small test page drives the lab from inside Safari and reports back to this script. It only listens on this Mac (127.0.0.1).
 * It starts the simulator if it's off, and turns it off again afterwards. */
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { OUT, sleep } from './browser.mjs';

const LAB = join(import.meta.dirname, '..'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const SCENES = ['good', 'slacked', 'gaps', 'blank', 'none', 'fresh', 'rename', 'remove', 'ready'];

/* Runs inside Safari. */
async function inSafari(scenes) {
  const frame = document.querySelector('iframe'), wait = ms => new Promise(r => setTimeout(r, ms)), say = text => fetch('/say', { method: 'POST', body: text });
  const ok = (fine, what) => say((fine ? 'ok ' : 'FAIL ') + what), $ = q => frame.contentDocument.querySelector(q), text = q => $(q)?.textContent;
  const tap = q => { const e = $(q); if (e) e.click(); else ok(false, `nothing to tap: ${q}`); };
  const open = async (scene, ms) => {
    await new Promise(r => { frame.onload = r; frame.src = `/index.html?${Math.random()}#tab=pilot&scene=${scene}`; });
    frame.contentWindow.addEventListener('error', e => ok(false, `error: ${e.message}`)); await wait(ms);
  };
  const smooth = (what, ms) => new Promise(done => {
    let n = 0, worst = 0, t0, last; const w = frame.contentWindow;
    const f = t => { if (t0 === undefined) t0 = t; else { n++; worst = Math.max(worst, t - last); } last = t; if (t - t0 < ms) w.requestAnimationFrame(f); else done(say(`${what}: ${Math.round(n / (t - t0) * 1000)} fps, slowest frame ${Math.round(worst)} ms`)); };
    w.requestAnimationFrame(f);
  });
  const answer = async words => {
    const field = $('textarea'), w = frame.contentWindow; field.value = words; field.dispatchEvent(new w.InputEvent('input', { bubbles: true })); await wait(80);
    field.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  };
  try {
    await open('over', 900); tap('[data-act=report]'); await smooth('opening the report', 2600); await wait(1200);
    await ok(text('.lanes li b') === '5h 10m', 'the report adds up'); await say('PHOTO report'); await wait(1500);
    tap('.left'); await wait(500); await ok(text('.sheet h2') === '13:00–14:00', 'Answer starts with the oldest hour');
    await answer('Cleaned the kitchen for 20 minutes'); await wait(400); await answer('gym for 25 minutes'); await wait(300);
    await smooth('delivering two hours', 4800); await ok(text('.lanes li b') === '5h 35m', 'the answers are counted');
    await open('projects', 900); tap('.plist li:nth-child(2) button'); await smooth('opening a project', 1400); await wait(400);
    await ok(text('.one1 h2') === 'Maths', 'the project opens'); await say('PHOTO project'); await wait(1500);
    for (const scene of scenes) { await open(scene, 350); await ok($('.screen')?.innerHTML.length > 800 && frame.contentDocument.documentElement.scrollWidth <= frame.contentWindow.innerWidth + 1, `${scene} is drawn and doesn't scroll sideways`); }
  } catch (e) { await ok(false, `stopped: ${e.message}`); }
  await say('END');
}
const PAGE = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>html,body{margin:0;height:100%;background:#050d18}iframe{border:0;width:100%;height:100%}</style><iframe></iframe><script>(${inSafari})(${JSON.stringify(SCENES)})</script>`;

const simctl = (...args) => execFileSync('xcrun', ['simctl', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const wanted = process.argv[2] || 'iPhone 16 Pro', devices = Object.entries(JSON.parse(simctl('list', 'devices', 'available', '-j')).devices).sort(([a], [b]) => b.localeCompare(a, 'en', { numeric: true })).flatMap(([, list]) => list);
const phone = devices.find(d => d.udid === wanted || d.name === wanted);
if (!phone) { console.error(`No simulator called "${wanted}". See: xcrun simctl list devices`); process.exit(1); }
const wasOn = phone.state === 'Booted';
if (!wasOn) { simctl('boot', phone.udid); simctl('bootstatus', phone.udid, '-b'); }

let passed = 0, failed = 0, finish;
const finished = new Promise(r => { finish = r; });
const server = createServer((request, response) => {
  const path = new URL(request.url, 'http://x').pathname;
  if (request.method === 'POST') {
    let said = ''; request.on('data', part => { said += part; }); request.on('end', () => {
      response.writeHead(204).end();
      if (said === 'END') return finish();
      if (said.startsWith('PHOTO ')) { mkdirSync(OUT, { recursive: true }); return simctl('io', phone.udid, 'screenshot', join(OUT, `safari-${said.slice(6)}.png`)); }
      if (said.startsWith('ok ')) passed++; else { if (said.startsWith('FAIL ')) failed++; console.log(said); }
    });
    return;
  }
  if (path === '/test') return response.writeHead(200, { 'Content-Type': 'text/html' }).end(PAGE);
  const file = normalize(join(LAB, path));
  let body; try { body = file.startsWith(LAB) ? readFileSync(file) : undefined; } catch { /* not there: 404 below */ }
  if (body) response.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'text/plain', 'Cache-Control': 'no-store' }).end(body); else response.writeHead(404).end();
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
simctl('openurl', phone.udid, `http://localhost:${server.address().port}/test`);
const inTime = await Promise.race([finished.then(() => true), sleep(100_000).then(() => false)]);
server.closeAllConnections(); server.close(); if (!wasOn) spawnSync('xcrun', ['simctl', 'shutdown', phone.udid]);
if (!inTime) console.error('Safari did not finish in time.');
console.log(failed || !inTime ? `${failed} checks failed in Safari, ${passed} passed` : `All ${passed} checks passed in Safari`, `· pictures: ${OUT}`); process.exit(failed || !inTime ? 1 : 0);
