// Checks that the source links still open. Sites that refuse robots are listed, not failed.
// Usage: node scripts/check-links.js [guide files]
const path = require('path');
const { loadApp } = require('./load-app');

const { files, guides } = loadApp();
const only = new Set(process.argv.slice(2).map(f => path.basename(f, '.js')));
const links = new Map();
for (const f of files) {
  if (only.size && !only.has(f.id)) continue;
  for (const [, url] of guides[f.id].sources || []) links.set(url, [...(links.get(url) || []), f.id]);
}
const queue = [...links.keys()], dead = [], refused = [];
const visit = async url => {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0' } });
      await res.body?.cancel();
      return res.status;
    } catch (e) { if (attempt === 2) return e.cause?.code || e.name; }
  }
};
const worker = async () => {
  for (let url; (url = queue.pop());) {
    const status = await visit(url);
    if (status === 200) continue;
    ([401, 403, 429, 503].includes(status) ? refused : dead).push(`${status} ${url} (${links.get(url).join(', ')})`);
  }
};
Promise.all(Array.from({ length: 8 }, worker)).then(() => {
  if (refused.length) console.log('Refuse automatic checks, open by hand:\n  ' + refused.join('\n  '));
  if (dead.length) console.log('Broken:\n  ' + dead.join('\n  '));
  console.log(`Links: ${links.size}, broken: ${dead.length}`);
  process.exitCode = dead.length ? 1 : 0;
});
