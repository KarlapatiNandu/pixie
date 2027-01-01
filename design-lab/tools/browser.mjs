/* Drives the design lab in a headless Chrome: open a scene, tap, type, photograph, film. No packages needed.
 * Needs Google Chrome (or CHROME=/path/to/chrome) and ffmpeg for the contact sheets. Pictures go to the git-ignored build/design/. */
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const LAB = pathToFileURL(resolve(import.meta.dirname, '../index.html')).href;
export const OUT = resolve(import.meta.dirname, '../../build/design');
export const WIDTH = 402, HEIGHT = 874;                  // iPhone 16 Pro, in points
export const sleep = ms => new Promise(done => setTimeout(done, ms));

/* reduce: with Reduce Motion. query: extra lab settings for every scene, such as "blanks=column". */
export async function browser({ dpr = 2, reduce = false, query = '' } = {}) {
  const profile = mkdtempSync(join(tmpdir(), 'pixie-lab-'));
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const quit = () => chrome.kill();
  process.once('exit', quit);                           // a failed run must not leave a browser behind

  const address = await new Promise((found, failed) => {
    let said = '';
    chrome.stderr.on('data', part => { said += part; const hit = said.match(/ws:\/\/([^/]+)\//); if (hit) found(hit[1]); });
    chrome.once('error', failed); chrome.once('exit', () => failed(new Error('Chrome did not start')));
  });
  let tab;
  for (let i = 0; i < 60 && !tab; i++) { tab = (await (await fetch(`http://${address}/json`)).json()).find(t => t.type === 'page'); if (!tab) await sleep(50); }
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await once(socket, 'open');

  let id = 0;
  const waiting = new Map(), listeners = {}, errors = [];
  socket.onmessage = message => {
    const m = JSON.parse(message.data);
    if (m.id) { waiting.get(m.id)?.(m); waiting.delete(m.id); return; }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(JSON.stringify(m.params.args));
    listeners[m.method]?.(m.params);
  };
  const send = (method, params = {}) => new Promise(done => { waiting.set(++id, done); socket.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: dpr, mobile: false });
  if (reduce) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });

  const js = async code => {
    const r = await send('Runtime.evaluate', { expression: code, returnByValue: true, awaitPromise: true });
    if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description);
    return r.result.result.value;
  };
  const mouse = (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: 1 });

  return {
    js, errors,
    has: selector => js(`!!document.querySelector(${JSON.stringify(selector)})`),
    text: selector => js(`document.querySelector(${JSON.stringify(selector)})?.textContent`),
    type: words => send('Input.insertText', { text: words }),
    async key(name) {
      const code = { Escape: 27, Enter: 13, Tab: 9 }[name];
      for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: name, code: name, windowsVirtualKeyCode: code, ...(name === 'Enter' && type === 'keyDown' ? { text: '\r' } : {}) });
      await sleep(60);
    },
    /* Opens one scene of the Pilot tab, with the lab's own bar out of the picture. */
    async open(scene, more = '') {
      await send('Page.navigate', { url: 'about:blank' });
      await send('Page.navigate', { url: `${LAB}#${[`tab=pilot&scene=${scene}`, more, query].filter(Boolean).join('&')}` });
      for (let i = 0; i < 50 && !(await js('!!document.querySelector("#phone .screen")').catch(() => false)); i++) await sleep(40);
      await js(`{ const s = document.createElement('style'); s.textContent = '.bar{display:none!important}main{padding-top:28px!important}'; document.head.append(s); scrollTo(0, 0); }`);
    },
    async tap(selector) {
      const at = await js(`(() => { const r = document.querySelector(${JSON.stringify(selector)})?.getBoundingClientRect(); return r && [r.x + r.width / 2, r.y + r.height / 2]; })()`);
      if (!at) throw new Error(`Nothing to tap: ${selector}`);
      await mouse('mousePressed', ...at); await mouse('mouseReleased', ...at);
    },
    async photo() {
      const r = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT, scale: 1 } });
      return Buffer.from(r.result.data, 'base64');
    },
    /* Films what follows `act` for `seconds` and returns [time, picture] pairs. */
    async film(seconds, act) {
      const frames = [];
      listeners['Page.screencastFrame'] = p => { frames.push([p.metadata.timestamp, Buffer.from(p.data, 'base64')]); send('Page.screencastFrameAck', { sessionId: p.sessionId }); };
      await send('Page.startScreencast', { format: 'jpeg', quality: 80 }); await sleep(120);
      const start = Date.now() / 1000; await act(); await sleep(seconds * 1000); await send('Page.stopScreencast');
      return frames.map(([at, picture]) => [at - start, picture]);
    },
    async close() {
      process.off('exit', quit); socket.close(); const gone = once(chrome, 'exit'); chrome.kill(); await gone;
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
  };
}

/* The frame closest to each moment. */
export const frameAt = (frames, moments) => moments.map(t => frames.reduce((a, b) => (Math.abs(b[0] - t) < Math.abs(a[0] - t) ? b : a))[1]);

/* Puts pictures side by side in one file, which is quicker to judge, and the format a critic gets. */
export function sheet(name, pictures, { columns = 6, width = 320 } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'pixie-sheet-')), height = Math.round(width * HEIGHT / WIDTH), gap = 8, file = join(OUT, `${name}.png`);
  const inputs = pictures.flatMap((picture, i) => { const f = join(dir, String(i)); writeFileSync(f, picture); return ['-i', f]; });
  const scaled = pictures.map((_, i) => `[${i}]scale=${width}:${height}[s${i}]`).join(';');
  const places = pictures.map((_, i) => `${(i % columns) * (width + gap)}_${Math.floor(i / columns) * (height + gap)}`).join('|');
  const filter = pictures.length > 1 ? `${scaled};${pictures.map((_, i) => `[s${i}]`).join('')}xstack=inputs=${pictures.length}:fill=0x444444:layout=${places}` : `[0]scale=${width}:${height}`;
  mkdirSync(OUT, { recursive: true });
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', filter, '-frames:v', '1', '-update', '1', file]);
  rmSync(dir, { recursive: true, force: true });
  return file;
}
