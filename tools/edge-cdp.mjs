// Drives headless Microsoft Edge over the DevTools protocol (Node's built-in WebSocket, nothing installed):
//   node tools/edge-cdp.mjs gpu                      report the WebGL renderer Edge is using
//   node tools/edge-cdp.mjs shots                    write screenshots/*.jpg from the game's ?shot= modes
//   node tools/edge-cdp.mjs playtest                 play the room start to finish through window.__game
// Edge runs on the laptop's GPU (ANGLE on D3D11, high-performance adapter), with a throwaway profile,
// and is killed with its whole process tree at the end.

import { spawn, execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 9333;
const GAME_PORT = 8765;
const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const mode = process.argv[2] ?? 'gpu';

const SHOTS = [
  ['01-cover.jpg', '?shot=cover&seed=1958'],
  ['02-keypad-mirror.jpg', '?shot=keypad&seed=1958'],
  ['03-proof-dial.jpg', '?shot=proof&seed=1958'],
  ['04-ending.jpg', '?shot=end&seed=1958'],
];
const MAX_BYTES = 256 * 1024;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return await r.json();
    } catch {
      // not up yet
    }
    await sleep(250);
  }
  throw new Error(`no answer from ${url}`);
}

function connect(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let id = 0;
  const pending = new Map();
  const listeners = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    } else listeners.forEach((fn) => fn(msg));
  };
  const opened = new Promise((r) => { ws.onopen = r; });
  return {
    opened,
    send(method, params = {}, sessionId) {
      const msg = { id: ++id, method, params };
      if (sessionId) msg.sessionId = sessionId;
      ws.send(JSON.stringify(msg));
      return new Promise((resolve, reject) => pending.set(msg.id, { resolve, reject }));
    },
    on(fn) { listeners.push(fn); },
    close() { ws.close(); },
  };
}

async function main() {
  const profile = mkdtempSync(join(tmpdir(), 'edge-sir-'));
  const server = spawn(process.execPath, [join(repo, 'serve.ts'), '--port', String(GAME_PORT)], { stdio: 'ignore' });
  const edge = spawn(EDGE, [
    '--headless=new',
    '--use-angle=d3d11',
    '--force_high_performance_gpu',
    '--enable-gpu',
    '--ignore-gpu-blocklist',
    '--enable-gpu-rasterization',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    '--window-size=1280,800',
    '--hide-scrollbars',
    '--mute-audio',
    '--no-first-run',
    '--no-default-browser-check',
    'about:blank',
  ], { stdio: 'ignore' });
  console.log(`edge pid ${edge.pid}, server pid ${server.pid}`);
  let cdp;
  try {
    const version = await getJson(`http://127.0.0.1:${PORT}/json/version`);
    cdp = connect(version.webSocketDebuggerUrl);
    await cdp.opened;
    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, p) => cdp.send(m, p, sessionId);
    const errors = [];
    cdp.on((msg) => {
      if (msg.sessionId !== sessionId) return;
      if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text);
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
      if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') errors.push(`${msg.params.entry.text} ${msg.params.entry.url ?? ''}`);
    });
    await s('Page.enable');
    await s('Runtime.enable');
    await s('Log.enable');
    await s('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    const evaluate = async (expression) => {
      const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    };
    const open = async (query) => {
      await s('Page.navigate', { url: `http://127.0.0.1:${GAME_PORT}/${query}` });
      for (let i = 0; i < 80; i++) {
        await sleep(100);
        try {
          if (await evaluate('Boolean(window.__game && window.__game.ready)')) break;
        } catch {
          // page still loading
        }
      }
      await sleep(400);
    };

    await s('Page.navigate', { url: 'about:blank' });
    const renderer = await evaluate(`(() => {
      const gl = document.createElement('canvas').getContext('webgl');
      if (!gl) return 'no webgl';
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    })()`);
    console.log(`WebGL renderer: ${renderer}`);
    if (!/NVIDIA/i.test(renderer)) console.log('WARNING: not running on the NVIDIA GPU');

    if (mode === 'shots') {
      for (const [name, query] of SHOTS) {
        await open(query);
        let quality = 88;
        let buf;
        do {
          const { data } = await s('Page.captureScreenshot', { format: 'jpeg', quality, clip: { x: 0, y: 0, width: 1280, height: 800, scale: 1 } });
          buf = Buffer.from(data, 'base64');
          quality -= 4;
        } while (buf.length > MAX_BYTES - 2048 && quality > 40);
        writeFileSync(join(repo, 'screenshots', name), buf);
        console.log(`${name}: ${buf.length} bytes (jpeg q${quality + 4})`);
      }
    }
    if (mode === 'playtest') {
      await open('?new&seed=4242');
      const report = await evaluate(`(${playthrough.toString()})()`);
      console.log(JSON.stringify(report, null, 2));
      const { data } = await s('Page.captureScreenshot', { format: 'jpeg', quality: 80 });
      writeFileSync(join(tmpdir(), 'sir-playtest-end.jpg'), Buffer.from(data, 'base64'));
    }
    if (mode === 'labels') {
      // every label must stand clear of every other label and of every other lock, clue or tool
      for (const q of ['?new&seed=7', '?shot=cover&seed=1958']) {
        await open(q);
        const bad = await evaluate(`(() => {
          const g = window.__game;
          g.step(0.05);
          const p = g.state.pillRects;
          const spots = g.hotspots.filter((h) => h.main);
          const over = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
          const out = [];
          for (let i = 0; i < p.length; i++) {
            for (let j = i + 1; j < p.length; j++) if (over(p[i], p[j])) out.push(p[i].id + ' x ' + p[j].id);
            for (const h of spots) if (h.id !== p[i].id && over(p[i], h.rect)) out.push(p[i].id + ' covers ' + h.id);
          }
          return { labels: p.length, problems: out };
        })()`);
        console.log(q, JSON.stringify(bad));
      }
    }
    if (mode === 'peek') {
      // peek <folder> <query> [<query>...]: quick pictures for looking at, one browser session
      const [folder = tmpdir(), ...queries] = process.argv.slice(3);
      for (const [i, q] of (queries.length ? queries : ['?new&seed=1']).entries()) {
        const [query, script] = q.split('::'); // "?query::script" runs the script before the picture
        await open(query);
        if (script) console.log('  script ->', await evaluate(script));
        await sleep(script ? 300 : 0);
        const { data } = await s('Page.captureScreenshot', { format: 'jpeg', quality: 85 });
        const out = join(folder, `peek-${i + 1}.jpg`);
        writeFileSync(out, Buffer.from(data, 'base64'));
        console.log(`${q} -> ${out} (${statSync(out).size} bytes)`);
      }
    }
    console.log(errors.length ? `PAGE ERRORS:\n${errors.join('\n')}` : 'no page errors');
  } finally {
    try { cdp?.close(); } catch { /* closed */ }
    for (const pid of [edge.pid, server.pid]) {
      if (pid) spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' });
    }
    await sleep(500);
    try { rmSync(profile, { recursive: true, force: true }); } catch { /* edge may still hold a file */ }
    console.log('edge and server closed');
  }
}

/** Runs inside the page: plays the whole room through clicks on the real screen coordinates. */
function playthrough() {
  const g = window.__game;
  const R = g.layout.room;
  const centre = (id) => {
    const h = { stick: [452, 76], tin: [794, 395], knife: [852, 405], apron: [870, 220], padlock: [200, 300], safe: [90, 420], forme: [460, 362], lever: [650, 285], door: [766, 240], journal: [890, 395], basket: [706, 470] }[id];
    return [h[0] * R.s + R.x, h[1] * R.s + R.y];
  };
  const clickSpot = (id) => g.click(...centre(id));
  const slotOf = (item) => g.state.inv.indexOf(item);
  const hold = (item) => {
    const i = slotOf(item);
    if (i < 0) throw new Error(`no ${item} in inventory: ${g.state.inv}`);
    if (g.state.hand !== i) {
      g.key('Escape');
      g.key(String(i + 1));
    }
  };
  const clickSlot = (item) => ((r) => g.click(r.x + r.w / 2, r.y + r.h / 2))(g.layout.slot(slotOf(item)));
  const log = [];
  const note = (what) => log.push(`${what} | solved=${g.state.solved.join(',')} | inv=${g.state.inv.join(',')} | caption=${g.state.caption.text.slice(0, 70)}`);
  clickSpot('tin'); note('tin bare');
  clickSpot('knife'); note('take knife');
  hold('knife'); clickSpot('tin'); note('knife on tin');
  hold('key_inky'); clickSpot('padlock'); note('inky key on padlock');
  clickSpot('apron'); note('apron');
  hold('key_inky'); clickSlot('rag'); note('combine key+rag');
  hold('key'); clickSpot('padlock'); note('key on padlock');
  g.step(1);
  clickSpot('stick'); note('stick with mirror');
  g.key('Escape');
  clickSpot('safe');
  for (const d of g.state.puzzle.code) g.key(String(d));
  g.key('Enter');
  g.step(1.5); g.key('Escape'); note('safe code');
  clickSpot('safe'); note('search safe');
  hold('roller'); clickSpot('tin'); note('ink roller');
  hold('sort'); clickSpot('forme'); note('set sort');
  hold('roller_inked'); clickSpot('forme'); note('ink forme');
  hold('paper'); clickSpot('forme'); note('paper');
  clickSpot('lever'); note('pull');
  g.key('Escape');
  clickSpot('door');
  for (const ch of g.state.puzzle.word) g.key(ch);
  g.key('Enter'); note('dial forward');
  g.key('ArrowLeft'); g.key('ArrowLeft'); g.key('ArrowLeft'); g.key('ArrowLeft');
  for (const ch of g.state.puzzle.reversed) g.key(ch);
  g.key('Enter'); g.step(1.5); g.key('Escape'); note('dial reversed');
  clickSpot('door'); g.step(0.5); note('exit');
  return { ended: g.state.ended, solved: g.state.solved.length, memory: g.state.memory.length, timeLeft: 900 - g.state.elapsed, log };
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
