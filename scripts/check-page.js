// Opens prerendered guide pages in headless Chrome, straight from file://, with
// the network switched off, and checks that they work: no script errors, no
// network requests, every diagram labelled, steppers step, demos mount, and the
// diagram palette changes with the theme. Optional extra checks per page run in
// the page and must return { ok, notes }.
//
//   node scripts/check-page.js guides/react/props-vs-state.html [more pages…]
//   node scripts/check-page.js page.html --extra checks.js --shots out-dir
// checks.js exports { "<page file name>": "async () => { …; return { ok, notes } }" }.
// Needs Google Chrome. Uses Node's built-in WebSocket and fetch; no packages.
const fs = require('fs'), path = require('path'), os = require('os');
const { spawn } = require('child_process');

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const args = process.argv.slice(2);
const valueOf = flag => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : null; };
const extra = valueOf('--extra') ? require(path.resolve(valueOf('--extra'))) : {};
const shots = valueOf('--shots');
const pages = args.filter((a, i) => !a.startsWith('--') && !['--extra', '--shots'].includes(args[i - 1]));

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function launch() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-page-'));
  const chrome = spawn(CHROME, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run',
    '--no-default-browser-check', '--disable-extensions', '--window-size=1280,900',
    // Network off: every host resolves to nothing and any proxy use goes nowhere.
    '--host-resolver-rules=MAP * ~NOTFOUND', '--proxy-server=127.0.0.1:9', 'about:blank'
  ], { stdio: 'ignore' });
  const portFile = path.join(dir, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !fs.existsSync(portFile); i++) await sleep(100);
  const port = fs.readFileSync(portFile, 'utf8').split('\n')[0];
  return { chrome, dir, port };
}

function connect(url) {
  const ws = new WebSocket(url);
  let id = 0;
  const waiting = new Map(), listeners = [];
  ws.onmessage = e => {
    const msg = JSON.parse(e.data);
    if (msg.id && waiting.has(msg.id)) { const { resolve, reject } = waiting.get(msg.id); waiting.delete(msg.id); msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result); }
    else listeners.forEach(fn => fn(msg));
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => { const n = ++id; waiting.set(n, { resolve, reject }); ws.send(JSON.stringify({ id: n, method, params })); });
  return new Promise(r => { ws.onopen = () => r({ send, on: fn => listeners.push(fn), close: () => ws.close() }); });
}

// Runs in the page. Generic checks for any schema 2 guide.
const GENERIC = `(async () => {
  const notes = [], fail = [];
  const q = s => [...document.querySelectorAll(s)];
  const art = document.querySelector('article');
  notes.push('sections: ' + q('article > section > h2').length + ' (' + q('article > section > h2').map(h => h.textContent.replace(/^\\d+/, '')).join(' | ') + ')');
  const figs = q('figure.diagram'), svgs = q('article svg:not([aria-hidden="true"])');
  notes.push('diagram figures: ' + figs.length + ', visible SVGs: ' + svgs.length);
  for (const s of svgs) {
    const ids = (s.getAttribute('aria-labelledby') || '').split(' ');
    const t = document.getElementById(ids[0]), d = document.getElementById(ids[1]);
    if (s.getAttribute('role') !== 'img' || !t || !d || !t.textContent.trim() || !d.textContent.trim()) fail.push('SVG without role/title/desc: ' + (t ? t.textContent : '?'));
    const r = s.getBoundingClientRect();
    if (r.width < 200 || r.height < 40) fail.push('SVG too small to read: ' + (t ? t.textContent : '?') + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
  }
  // Text overflowing its SVG viewBox is a drawing bug.
  for (const s of svgs) {
    const vb = s.viewBox.baseVal;
    for (const tx of s.querySelectorAll('text')) {
      if (getComputedStyle(tx).display === 'none' || tx.closest('[style*="display: none"]')) continue;
      const b = tx.getBBox();
      if (b.width && (b.x < vb.x - 1 || b.x + b.width > vb.x + vb.width + 1 || b.y < vb.y - 1 || b.y + b.height > vb.y + vb.height + 1))
        fail.push('text outside viewBox in "' + s.querySelector('title').textContent + '": "' + tx.textContent.slice(0, 40) + '"');
    }
  }
  for (const f of figs) if (!f.querySelector('figcaption')) fail.push('figure without caption');
  for (const st of q('[data-stepper]')) {
    const name = st.querySelector('.stepper-head b').textContent;
    if (!st.classList.contains('is-ready')) { fail.push('stepper not initialised: ' + name); continue; }
    const frames = [...st.querySelectorAll('.step-frame')];
    const visible = () => frames.findIndex(f => getComputedStyle(f).display !== 'none');
    const [back, next, again] = st.querySelectorAll('.stepper-controls button');
    const seen = [st.querySelector('.stepper-caption').textContent];
    if (visible() !== 0 || !back.disabled) fail.push('stepper does not start at frame 1: ' + name);
    for (let i = 1; i < frames.length; i++) { next.click(); seen.push(st.querySelector('.stepper-caption').textContent); if (visible() !== i) fail.push('stepper frame ' + (i + 1) + ' not shown: ' + name); }
    if (!next.disabled) fail.push('Next still enabled on the last frame: ' + name);
    back.click(); if (visible() !== frames.length - 2) fail.push('Previous did not go back: ' + name);
    again.click(); if (visible() !== 0) fail.push('Restart did not reset: ' + name);
    if (new Set(seen).size !== frames.length) fail.push('stepper captions repeat: ' + name);
    notes.push('stepper "' + name + '": ' + frames.length + ' frames stepped through, Previous and Restart work');
  }
  // Schema 1 step-through figures (learn.js) on static pages.
  for (const st of q('figure.card.stepper')) {
    const frames = [...st.querySelectorAll('.frame')], next = st.querySelector('[data-step="1"]');
    next.click();
    const ok = frames[1] && !frames[1].hidden && frames[0].hidden;
    if (!ok) fail.push('schema 1 stepper Next does nothing: ' + st.querySelector('b').textContent);
    else notes.push('schema 1 stepper "' + st.querySelector('b').textContent + '": Next moves to frame 2');
    st.querySelector('[data-step="0"]').click();
  }
  for (const d of q('.demo')) {
    const name = d.querySelector('.demo-head h3').textContent;
    if (d.getAttribute('data-mounted') !== '1') fail.push('demo not mounted: ' + name);
    if (d.querySelector('[role=alert]')) fail.push('demo threw: ' + d.querySelector('[role=alert]').textContent);
    if (d.querySelector('.demo-nojs')) fail.push('no-JS note still showing: ' + name);
    for (const b of d.querySelectorAll('button')) if (!b.textContent.trim() && !b.getAttribute('aria-label')) fail.push('unlabelled button in ' + name);
    for (const c of d.querySelectorAll('input, select')) if (!c.labels || !c.labels.length) { if (!c.getAttribute('aria-label')) fail.push('control without label in ' + name); }
    notes.push('demo "' + name + '" mounted');
  }
  const pre = q('article pre');
  notes.push('code blocks: ' + pre.length + ', all followed by a walk-note: ' + pre.every(p => p.nextElementSibling && p.nextElementSibling.classList.contains('walk-note')));
  const btn = document.querySelector('[data-answers]');
  if (btn) { btn.click(); const open = q('.quiz').every(x => x.open); btn.click(); if (!open) fail.push('Show all answers did not open every quiz answer'); else notes.push('Show all answers opens all ' + q('.quiz').length + ' quiz answers'); }
  const w = document.documentElement.scrollWidth;
  if (w > innerWidth + 1) fail.push('page scrolls sideways: ' + w + 'px wide in a ' + innerWidth + 'px window');
  return { ok: !fail.length, notes, fail };
})()`;

const FILL = `(() => { const r = document.querySelector('.dg .f-blue, .dg .f-green'); return r ? getComputedStyle(r).fill + ' / ' + getComputedStyle(r).stroke : 'none'; })()`;

async function check(port, file) {
  const res = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' });
  const target = await res.json();
  const cdp = await connect(target.webSocketDebuggerUrl);
  const problems = [], requests = [];
  cdp.on(m => {
    if (m.method === 'Runtime.exceptionThrown') problems.push('exception: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') problems.push('console.error: ' + m.params.args.map(a => a.value ?? a.description).join(' '));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') problems.push('log: ' + m.params.entry.text);
    if (m.method === 'Network.requestWillBeSent') requests.push(m.params.request.url);
  });
  await Promise.all(['Runtime.enable', 'Log.enable', 'Network.enable', 'Page.enable'].map(x => cdp.send(x)));
  const evaluate = async expr => (await cdp.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.value;
  const url = 'file://' + path.resolve(file);
  const load = async () => { await cdp.send('Page.navigate', { url }); for (let i = 0; i < 50 && await evaluate('document.readyState') !== 'complete'; i++) await sleep(100); await sleep(200); };

  const out = { file, notes: [], fail: [] };
  for (const [theme, width] of [['dark', 1280], ['light', 1280], ['dark', 390]]) {
    await cdp.send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 500 });
    await load();
    await evaluate(`localStorage.setItem('theme', ${JSON.stringify(theme === 'light' ? 'light' : '')}); localStorage.getItem('theme') || localStorage.removeItem('theme')`);
    await load();
    const label = `${theme} ${width}px`;
    out.notes.push(`${label}: diagram fill/stroke = ${await evaluate(FILL)}`);
    const g = await evaluate(GENERIC);
    if (theme === 'dark' && width === 1280) out.notes.push(...g.notes);
    out.fail.push(...g.fail.map(f => `${label}: ${f}`));
    const name = path.basename(file);
    if (extra[name] && width === 1280 && theme === 'dark') {
      await load();
      const x = await evaluate(`(${extra[name]})()`);
      out.notes.push(...(x?.notes || []).map(n => 'demo check: ' + n));
      if (!x?.ok) out.fail.push('demo check failed: ' + JSON.stringify(x?.fail || x));
    }
    if (shots) {
      fs.mkdirSync(shots, { recursive: true });
      const { data } = await cdp.send('Page.captureScreenshot', { captureBeyondViewport: true, format: 'png' });
      fs.writeFileSync(path.join(shots, `${path.basename(file, '.html')}-${theme}-${width}.png`), Buffer.from(data, 'base64'));
    }
  }
  const remote = [...new Set(requests.filter(u => !/^(file|data|about|chrome|blob):/.test(u)))];
  if (remote.length) out.fail.push('network requests: ' + remote.join(', '));
  out.notes.push(`requests made: ${requests.length}, all file:, data: or blob: URLs: ${!remote.length}`);
  out.fail.push(...[...new Set(problems)]);
  cdp.close();
  return out;
}

(async () => {
  const { chrome, dir, port } = await launch();
  let failed = 0;
  try {
    for (const file of pages) {
      const r = await check(port, file);
      console.log(`\n${r.fail.length ? 'FAIL' : 'PASS'}  ${r.file}`);
      r.notes.forEach(n => console.log('   ' + n));
      r.fail.forEach(f => console.log('   FAIL ' + f));
      if (r.fail.length) failed++;
    }
  } finally {
    const gone = new Promise(r => chrome.once('exit', r));
    chrome.kill();
    await gone;
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
  process.exitCode = failed ? 1 : 0;
})();
