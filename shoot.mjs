// Wordforge screenshot driver (Node 22, standard library only): drives local
// headless Chrome over CDP, opens each scene in shots.json, waits until the
// game raises window.__shotReady, and saves a real render as a JPEG.
// Run with the game served first:  node serve.mjs &  node shoot.mjs
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const REPO = new URL('./', import.meta.url).pathname;
const SHOTS = JSON.parse(readFileSync(REPO + 'shots.json', 'utf8'));
const BASE = 'http://127.0.0.1:8080/';
const CHROME = process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch { /* chrome still starting */ }
    await sleep(250);
  }
  throw new Error('no response from ' + url);
}

const chrome = spawn(CHROME, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--hide-scrollbars',
  '--window-size=1280,720',
  '--remote-debugging-port=9225',
  '--user-data-dir=/tmp/wordforge-chrome-profile',
  'about:blank',
], { stdio: 'ignore' });

let failures = 0;
try {
  const version = await getJson('http://127.0.0.1:9225/json/version');
  const ws = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let nextId = 1;
  const pending = new Map();
  const consoleErrors = [];
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(JSON.stringify(msg.params.exceptionDetails).slice(0, 500));
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push(JSON.stringify(msg.params.args).slice(0, 500));
    }
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    const envelope = { id, method, params };
    if (sessionId) envelope.sessionId = sessionId;
    ws.send(JSON.stringify(envelope));
  });

  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const sendPage = (method, params = {}) => send(method, params, sessionId);

  await sendPage('Page.enable');
  await sendPage('Runtime.enable');
  await sendPage('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });

  for (const shot of SHOTS) {
    consoleErrors.length = 0;
    await sendPage('Page.navigate', { url: BASE + shot.query });
    // wait for the game to raise its ready flag
    let ready = false;
    for (let i = 0; i < 40; i++) {
      await sleep(250);
      const { result } = await sendPage('Runtime.evaluate', { expression: 'window.__shotReady === true', returnByValue: true });
      if (result.value) { ready = true; break; }
    }
    if (!ready) {
      console.error(`shot ${shot.name}: game never raised __shotReady`);
      failures++;
      continue;
    }
    await sleep(300);
    const { data } = await sendPage('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
    const outPath = REPO + 'screenshots/' + shot.name;
    writeFileSync(outPath, Buffer.from(data, 'base64'));
    console.log(`wrote ${outPath}`);
    if (consoleErrors.length > 0) {
      console.error(`shot ${shot.name}: console errors:`, consoleErrors.join('\n'));
      failures++;
    }
  }
  ws.close();
} finally {
  chrome.kill();
}
process.exitCode = failures === 0 ? 0 : 1;
