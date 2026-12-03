// Wordforge interactive playtest (Node 22, standard library only): drives the
// real game in headless Chrome over CDP and plays it with DOM clicks — start,
// a wrong forge (checks the right-place feedback), a correct forge, next
// round, and a full 8-round game to the end screen. Any console error fails.
// A solve counts only when the NEXT button appears (not from feedback text,
// which can go stale). Run with the game served:  node serve.mjs &  node playtest.mjs
import { spawn } from 'node:child_process';

const BASE = 'http://127.0.0.1:8080/?seed=11';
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

// Brute-force the current round in the page: try every tray ordering until the
// NEXT button appears (a correct forge). Tiles are captured fresh AFTER a
// clear click on every attempt: a tile captured while disabled (it was placed
// in the previous forge) ignores el.click(), so stale captures silently fail.
const SOLVE_ROUND = `(() => {
  const perms = (arr, n) => n === 0 ? [[]] : arr.flatMap((x, i) => perms(arr.filter((_, j) => j !== i), n - 1).map(r => [x, ...r]));
  const nextVisible = () => !document.getElementById('btn-next').classList.contains('hidden');
  const tryOrder = async (order) => {
    document.getElementById('btn-clear').click();
    for (const t of order) t.click();
    document.getElementById('btn-forge').click();
    await new Promise(r => setTimeout(r, 80));
    return nextVisible();
  };
  return (async () => {
    for (let attempt = 0; attempt < 2; attempt++) {
      if (nextVisible()) return true;
      // clear first so every tile is enabled, then capture the live elements
      document.getElementById('btn-clear').click();
      const tiles = [...document.querySelectorAll('#tray .tile')];
      const slots = document.querySelectorAll('#slots .slot').length;
      for (const order of perms(tiles, slots)) {
        if (await tryOrder(order)) return true;
      }
    }
    return false;
  })();
})()`;

const chrome = spawn(CHROME, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--hide-scrollbars',
  '--window-size=1280,720',
  '--remote-debugging-port=9226',
  '--user-data-dir=/tmp/wordforge-playtest-profile',
  'about:blank',
], { stdio: 'ignore' });

let failures = 0;
const check = (label, ok) => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`);
  if (!ok) failures++;
};
try {
  const version = await getJson('http://127.0.0.1:9226/json/version');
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
  const evalJs = async (expression) => {
    const { result } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId);
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails).slice(0, 500));
    return result.value;
  };
  const click = (selector) => evalJs(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return 'missing'; el.click(); return 'ok'; })()`);

  await send('Page.enable', {}, sessionId);
  await send('Runtime.enable', {}, sessionId);
  await send('Page.navigate', { url: BASE }, sessionId);
  await sleep(1200);

  check('start screen visible', await evalJs(`!document.getElementById('screen-start').classList.contains('hidden')`));
  check('start button click', (await click('#btn-start')) === 'ok');
  await sleep(300);
  check('play screen visible', await evalJs(`!document.getElementById('screen-play').classList.contains('hidden')`));
  const clue = await evalJs(`document.getElementById('clue').textContent`);
  check('clue shown: ' + clue, clue.length > 3);
  const trayCount = await evalJs(`document.querySelectorAll('#tray .tile').length`);
  check('tray has 4-5 tiles: ' + trayCount, trayCount >= 4 && trayCount <= 5);

  // Wrong forge: fill the slots with the tray tiles in tray order. That order
  // may by luck be the word itself; either outcome is checked honestly.
  await evalJs(`[...document.querySelectorAll('#tray .tile:not([disabled])')].slice(0, 3).forEach(t => t.click())`);
  await sleep(200);
  const filled = await evalJs(`document.querySelectorAll('#slots .slot.filled').length`);
  const need = await evalJs(`document.querySelectorAll('#slots .slot').length`);
  if (filled < need) await evalJs(`[...document.querySelectorAll('#tray .tile:not([disabled])')].forEach(t => t.click())`);
  await sleep(200);
  await click('#btn-forge');
  await sleep(300);
  const fb1 = await evalJs(`document.getElementById('feedback').textContent`);
  const solvedByLuck = fb1.includes('forged!');
  if (solvedByLuck) {
    console.log('NOTE first forge solved the word by luck; skipping wrong-feedback check');
  } else {
    check('wrong forge gives right-place count: ' + fb1.slice(0, 60), fb1.includes('Not that word') && /of \d parts sit in the right place/.test(fb1));
  }

  // Solve round 1 for real (skipped if the luck forge already solved it).
  const round1Solved = await evalJs(SOLVE_ROUND);
  check('round 1 solved', round1Solved === true);
  const score = await evalJs(`document.getElementById('score').textContent`);
  check('score > 0 after correct forge: ' + score, Number(score) > 0);
  check('next button appears', await evalJs(`!document.getElementById('btn-next').classList.contains('hidden')`));
  await click('#btn-next');
  await sleep(300);
  check('round advances to 2 / 8', (await evalJs(`document.getElementById('round').textContent`)) === '2 / 8');

  // Play the remaining 7 rounds the same way.
  for (let round = 2; round <= 8; round++) {
    const ok = await evalJs(SOLVE_ROUND);
    check(`round ${round} solved`, ok === true);
    await click('#btn-next');
    await sleep(300);
    if (round < 8) {
      check(`round advances to ${round + 1} / 8`, (await evalJs(`document.getElementById('round').textContent`)) === `${round + 1} / 8`);
    }
  }
  check('end screen visible', await evalJs(`!document.getElementById('screen-end').classList.contains('hidden')`));
  const endScore = await evalJs(`document.getElementById('end-score').textContent`);
  check('end score shown: ' + endScore, Number(endScore) > 0);
  check('end list has 8 words', (await evalJs(`document.querySelectorAll('#end-list div').length`)) === 8);
  check('play again works', (await click('#btn-again')) === 'ok');
  await sleep(300);
  check('back to play screen', await evalJs(`!document.getElementById('screen-play').classList.contains('hidden')`));
  check('no console error after play again', consoleErrors.length === 0);

  if (consoleErrors.length > 0) {
    console.error('console errors:', consoleErrors.join('\n'));
    failures++;
  }
  ws.close();
} finally {
  chrome.kill();
}
console.log(failures === 0 ? 'PLAYTEST ALL PASS' : `PLAYTEST ${failures} FAILURES`);
process.exitCode = failures === 0 ? 0 : 1;
