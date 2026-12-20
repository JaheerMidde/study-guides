// Drives one headless Chrome with a throwaway profile. No packages needed.
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const CHROME = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(p => p && fs.existsSync(p));

async function openBrowser() {
  if (!CHROME) throw new Error('Chrome not found. Set CHROME to its path.');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'portal-check-'));
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--no-first-run', '--disable-ipc-flooding-protection', '--no-default-browser-check', '--disable-gpu', '--disable-dev-shm-usage',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    '--hide-scrollbars', ...(process.env.CI ? ['--no-sandbox', '--disable-setuid-sandbox'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let chromeLog = '';
  chrome.stderr.on('data', d => { chromeLog = (chromeLog + d).slice(-4000); });
  const url = await new Promise((resolve, reject) => {
    const onData = d => { const m = (chromeLog + d).match(/ws:\/\/\S+/); if (m) { chrome.stderr.off('data', onData); resolve(m[0]); } };
    chrome.stderr.on('data', onData);
    chrome.once('exit', code => reject(new Error(`Chrome exited (${code}): ${chromeLog.slice(-400)}`)));
  });
  const socket = new WebSocket(url);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const waiting = new Map(), listeners = new Map();
  chrome.once('exit', code => {
    const err = new Error(`Chrome exited unexpectedly (code ${code}): ${chromeLog.slice(-400)}`);
    for (const { reject } of waiting.values()) reject(err);
    waiting.clear();
  });
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { if (!waiting.has(m.id)) return; const { resolve, reject } = waiting.get(m.id); waiting.delete(m.id); m.error ? reject(new Error(m.error.message)) : resolve(m.result); }
    else listeners.get(m.sessionId)?.(m);
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${method} took longer than 30 seconds`)), 30000);
    const settle = f => value => { clearTimeout(timer); f(value); };
    waiting.set(++id, { resolve: settle(resolve), reject: settle(reject) });
    socket.send(JSON.stringify({ id, method, params, sessionId }));
  });

  async function newPage({ width = 1440, height = 900, mobile = false } = {}) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const call = (method, params) => send(method, params, sessionId);
    const errors = [];
    const events = new Map();
    listeners.set(sessionId, m => {
      if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
      if (m.method === 'Page.javascriptDialogOpening') { page.dialogs.push(m.params.message); call('Page.handleJavaScriptDialog', { accept: page.acceptDialogs }); }
      events.get(m.method)?.(m.params);
    });
    await Promise.all([call('Runtime.enable'), call('Page.enable')]);
    const page = {
      errors, call, dialogs: [], acceptDialogs: true,
      size: (w, h, m = false) => call('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: m }),
      // Runs code in the page and waits for its result, promises included.
      async run(code) {
        const r = await call('Runtime.evaluate', { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true });
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
        return r.result.value;
      },
      async open(address) {
        const loaded = new Promise(resolve => events.set('Page.loadEventFired', resolve));
        const { loaderId, errorText } = await call('Page.navigate', { url: address });
        if (errorText) throw new Error(`${errorText}: ${address}`);
        if (loaderId) await loaded; // no loaderId: only the part after # changed, so nothing loads
      },
      // Resolves as soon as the condition is true, and fails after ten seconds.
      until: condition => page.run(`const end = performance.now() + 10000;
        while (!(${condition})) { if (performance.now() > end) throw new Error('never true: ' + ${JSON.stringify(condition)}); await new Promise(r => setTimeout(r, 10)); }`),
      async key(key, extra = {}) {
        for (const type of ['keyDown', 'keyUp']) await call('Input.dispatchKeyEvent', { type, key, code: key, ...(type === 'keyDown' && extra.text ? { text: extra.text } : {}), windowsVirtualKeyCode: extra.code || 0 });
      },
      async shot(file) { fs.writeFileSync(file, Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64')); }
    };
    await page.size(width, height, mobile);
    return page;
  }
  const close = async () => {
    const exited = new Promise(resolve => chrome.once('exit', resolve));
    await send('Browser.close').catch(() => {});
    await exited;
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  };
  return { newPage, close };
}

module.exports = { openBrowser };
