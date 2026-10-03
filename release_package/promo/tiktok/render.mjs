// Frame renderer for film.html: headless Chrome over the DevTools protocol.
//
//   node render.mjs --lang ru                     every frame -> build/ru/frames
//   node render.mjs --lang ru --times 1.2,9.8     just those moments -> build/ru/preview
//
// Also writes build/<lang>/sfx.json: the sound cues the scenes declared, so
// the mix is cut from the same source as the picture.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, existsSync, mkdtempSync, statSync } from 'node:fs';
import { resolve, dirname, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const ROOT = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf(name); return i < 0 ? fallback : args[i + 1]; };
const lang = opt('--lang', 'ru');
const times = opt('--times', '');
const W = 1080, H = 1920;
const out = resolve(ROOT, 'build', lang, times ? 'preview' : 'frames');
mkdirSync(out, { recursive: true });

const chromePath = ['C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);
const profile = mkdtempSync(resolve(tmpdir(), 'sn-tiktok-'));
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.ttf': 'font/ttf' };
const server = createServer((req, res) => {
  const p = resolve(ROOT, '.' + decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT + sep)) { res.writeHead(403); res.end(); return; }
  try { const data = readFileSync(p); res.writeHead(200, { 'Content-Type': mime[extname(p)] || 'application/octet-stream' }); res.end(data); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/film.html?lang=${lang}&t=0`;
const chrome = spawn(chromePath, ['--headless=new', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
  '--force-device-scale-factor=1', '--remote-debugging-port=0', '--user-data-dir=' + profile,
  `--window-size=${W},${H}`, url], { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true });
let diag = ''; chrome.stderr.on('data', (b) => { diag = (diag + b).slice(-8000); });
let ws;
try {
  const portFile = resolve(profile, 'DevToolsActivePort');
  for (let i = 0; i < 150 && !existsSync(portFile); i++) await pause(200);
  if (!existsSync(portFile)) throw Error('Chrome did not start: ' + diag);
  let port = 0;
  for (let i = 0; i < 40 && !port; i++) { try { port = Number(readFileSync(portFile, 'utf8').split('\n')[0]); } catch {} if (!port) await pause(150); }
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  ws = new WebSocket(targets.find((v) => v.type === 'page').webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pending = new Map(); const errors = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails);
    if (pending.has(m.id)) { const q = pending.get(m.id); pending.delete(m.id); m.error ? q.reject(Error(JSON.stringify(m.error))) : q.resolve(m.result); }
  };
  const call = (method, params = {}) => new Promise((res, rej) => { const n = ++id; pending.set(n, { resolve: res, reject: rej }); ws.send(JSON.stringify({ id: n, method, params })); });
  const evaluate = async (expression) => {
    const r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw Error(JSON.stringify(r.exceptionDetails));
    return r.result?.value;
  };
  await call('Runtime.enable');
  await call('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  let ready = false;
  for (let i = 0; i < 200; i++) {
    const r = await evaluate('({ready: !!window.FILM, error: window.FILM_ERROR || null})');
    if (r.error) throw Error(r.error);
    if (r.ready) { ready = true; break; }
    await pause(150);
  }
  if (!ready) throw Error('Film never became ready ' + JSON.stringify(errors));
  const meta = await evaluate('({duration: FILM.duration, fps: FILM.fps, sfx: FILM.sfx})');
  writeFileSync(resolve(ROOT, 'build', lang, 'sfx.json'), JSON.stringify(meta.sfx, null, 1));
  const count = Math.round(meta.duration * meta.fps);
  const list = times ? times.split(',').map(Number) : Array.from({ length: count }, (_, i) => i / meta.fps);
  const resume = args.includes('--resume');
  const start = Date.now(); let done = 0;
  for (let i = 0; i < list.length; i++) {
    const name = times ? `t-${list[i].toFixed(2)}.png` : `${String(i).padStart(5, '0')}.png`;
    const path = resolve(out, name);
    if (resume && existsSync(path) && statSync(path).size > 10000) continue;
    await evaluate(`FILM.seek(${list[i]})`);
    const shot = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, optimizeForSpeed: true });
    writeFileSync(path, Buffer.from(shot.data, 'base64')); done++;
    if (errors.length) throw Error('Page error ' + JSON.stringify(errors));
    if (i % 60 === 0 || i === list.length - 1) {
      const rate = done / ((Date.now() - start) / 1000);
      console.log(`${i + 1}/${list.length}  ${rate.toFixed(1)} fps`);
    }
  }
  writeFileSync(resolve(out, 'complete.json'), JSON.stringify({ frames: list.length, fps: meta.fps, duration: meta.duration }));
  console.log('RENDER COMPLETE', out);
} finally {
  if (ws) ws.close();
  chrome.kill();
  server.close();
}
