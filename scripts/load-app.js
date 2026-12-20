// Loads the real data files and app.js in Node with a tiny fake page,
// so the scripts can render exactly what the browser renders.
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DATA = path.join(ROOT, 'data');
const GUIDES_DIR = path.join(DATA, 'guides');

const element = () => ({
  dataset: {}, style: {}, value: '', innerHTML: '', textContent: '', outerHTML: '', hidden: false,
  classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
  addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, focus() {}, click() {}, remove() {}, matches: () => false, childElementCount: 0,
  setAttribute() {}, removeAttribute() {}, getAttribute: () => null, appendChild() {}, append() {},
  querySelector: () => null, querySelectorAll: () => [], closest: () => null, scrollIntoView() {},
  getBoundingClientRect: () => ({ top: 0 })
});

// The scripts index.html loads, in the same order.
const pageScripts = () => [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')
  .matchAll(/<script[^>]*\ssrc="([^"?]+)/g)].map(m => m[1]);

function loadApp() {
  const document = {
    ...element(), title: '', body: element(), head: element(),
    documentElement: { ...element(), scrollHeight: 0 },
    getElementById: element, querySelector: element, createElement: element
  };
  const saved = new Map();
  const ctx = {
    console, document, location: { hash: '' }, innerHeight: 0, scrollY: 0,
    localStorage: {
      getItem: k => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, String(v)), removeItem: k => saved.delete(k),
      key: i => [...saved.keys()][i] ?? null, get length() { return saved.size; }
    },
    addEventListener() {}, scrollTo() {}, matchMedia: () => ({ matches: false, addEventListener() {} }),
    setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame: () => 0, navigator: {}, getSelection: element,
    Event: class {}, URL, Blob: class {}, structuredClone
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const file of pageScripts()) vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), ctx, { filename: file });
  vm.runInContext(fs.readFileSync(path.join(DATA, 'portal-index.js'), 'utf8'), ctx, { filename: 'portal-index.js' });
  const get = code => vm.runInContext(code, ctx);
  const files = [];
  for (const dir of fs.readdirSync(GUIDES_DIR, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    for (const f of fs.readdirSync(path.join(GUIDES_DIR, dir.name)).filter(x => x.endsWith('.js')).sort()) {
      const file = path.join(GUIDES_DIR, dir.name, f);
      vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: `${dir.name}/${f}` });
      files.push({ track: dir.name, id: f.slice(0, -3), file });
    }
  }
  return { ctx, get, files, guides: get('GUIDE_CACHE'), render: get('guide') };
}

module.exports = { loadApp, ROOT, DATA, GUIDES_DIR };
