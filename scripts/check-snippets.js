// Runs every JavaScript sample that promises an output in its own Node process.
// Usage: node scripts/check-snippets.js [guide files]
const { execFile } = require('child_process');
const os = require('os');
const path = require('path');
const { loadApp } = require('./load-app');

const { files, guides } = loadApp();
const only = new Set(process.argv.slice(2).map(f => path.basename(f, '.js')));
const isJs = lang => /^(js|javascript)$/.test(lang);
const browserOnly = /\b(document|window|customElements|HTMLElement|localStorage|sessionStorage|navigator|IntersectionObserver|EventSource|caches|self)\b/;
// Compare words and punctuation, not the way Node wraps long objects or the invisible spaces Intl uses.
const tidy = s => s.replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ').trim();

const jobs = [];
let skipped = 0;
const add = job => browserOnly.test(job.src) ? skipped++ : jobs.push(job);
for (const f of files) {
  if (only.size && !only.has(f.id)) continue;
  const g = guides[f.id];
  let before = isJs(g.blocks.main[0]) ? g.code : '';
  for (const b of g.blocks.blocks) {
    if (b === 'main') continue;
    const src = b.cont ? `${before}\nconsole.log('\\x01');\n${b.src}` : b.src;
    if (b.out !== undefined && isJs(b.lang)) add({ id: g.id, at: b.title, src, out: b.out });
    before = isJs(b.lang) ? (b.cont ? `${before}\n${b.src}` : b.src) : '';
  }
  for (const [n, m] of Object.entries(g.more || {})) if (m.out && isJs(m.lang)) add({ id: g.id, at: `step ${n}`, src: m.code, out: m.out });
  // Senior samples may be fragments, so only compare the ones that run: "see" must mention the first line printed.
  if (isJs(g.senior.code?.lang)) add({ id: g.id, at: 'senior code', src: g.senior.code.src, see: g.senior.code.see });
  // In a quiz about output, the first option is the right one, so it must be what the code prints.
  for (const [i, q] of (g.runner || []).entries()) if (q.code && !q.words && isJs(q.lang || 'js')) add({ id: g.id, at: `quiz ${i + 1}`, src: q.code, out: q.options[0] });
  for (const x of g.edge || []) if (x.out !== undefined && isJs(x.lang || 'js')) add({ id: g.id, at: `edge case "${x.q}"`, src: x.code, out: x.out });
}

const total = jobs.length;
let bad = 0;
const next = () => {
  const job = jobs.shift();
  if (!job) return;
  return new Promise(done => execFile(process.execPath, ['-e', job.src], { timeout: 10000 }, (error, stdout) => {
    const got = stdout.split('\x01').pop();
    const ok = job.see === undefined ? tidy(got) === tidy(job.out)
      : Boolean(error) || tidy(job.see).includes(tidy(got.split('\n')[0]));
    if (!ok) {
      bad++;
      const why = error && !got.trim() ? (String(error.message).match(/\w*Error: .*/) || [error.message])[0] : `printed ${JSON.stringify(got.trim())}, expected ${JSON.stringify((job.out ?? job.see).trim())}`;
      console.log(`[${job.id}] ${job.at}: ${why}`);
    }
    done();
  })).then(next);
};
Promise.all(Array.from({ length: Math.max(2, Math.floor(os.availableParallelism() / 2)) }, next)).then(() => {
  console.log(`Snippets run: ${total}, browser-only (not run): ${skipped}, problems: ${bad}`);
  process.exitCode = bad ? 1 : 0;
});
