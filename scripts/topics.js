// Stops a rewrite from losing a topic without anybody noticing.
//
// scripts/topics.json lists, for each guide, the topics that it has to cover:
//   "page-load": { "HTTP methods": "\\bPATCH\\b", … }
// The value is a pattern that must be found in the guide's text (not in its code for drawings and demos).
// It can also be a list of patterns. Then every one of them must be found.
// Topics under "gaps" are known to be missing. They do not fail, and they move up when a guide covers them.
//
//   node scripts/topics.js            check every guide (npm run build and npm run lint do this)
//   node scripts/topics.js page-load  one guide, with its open gaps
//   node scripts/topics.js --gaps     every open gap
//   node scripts/topics.js --update   move the gaps that are now covered to the topics that must stay
//
// To drop a topic on purpose, delete its line from topics.json in the same commit, so that the diff shows it.
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), LIST = path.join(__dirname, 'topics.json');

// Links, ids, sources and drawing code would find words that no reader sees explained.
const SKIP = new Set(['id', 'track', 'order', 'level', 'schema', 'concepts', 'verified', 'sources', 'related', 'prereqs', 'staff', 'portal', 'svg', 'css', 'viewBox']);
function textOf(value) {
  if (typeof value === 'string') return value;
  if (!value || typeof value !== 'object') return '';
  return (Array.isArray(value) ? value : Object.entries(value).filter(([k]) => !SKIP.has(k)).map(([, v]) => v)).map(textOf).join('\n');
}
const covers = (text, find) => [].concat(find).every(p => new RegExp(p, 'i').test(text));

const guides = new Map(), ctx = { esc: String, rich: String, registerGuide: (id, g) => guides.set(id, g) };
vm.createContext(ctx);
const dir = path.join(ROOT, 'data', 'guides');
for (const t of fs.readdirSync(dir)) for (const f of fs.readdirSync(path.join(dir, t)).filter(f => f.endsWith('.js'))) vm.runInContext(fs.readFileSync(path.join(dir, t, f), 'utf8'), ctx, { filename: f });

const list = JSON.parse(fs.readFileSync(LIST, 'utf8')), args = process.argv.slice(2), picks = args.filter(a => !a.startsWith('--'));
const lost = [], filled = [], open = [];
let kept = 0;
for (const [id, { topics, gaps = {} }] of Object.entries(list)) {
  if (picks.length && !picks.includes(id)) continue;
  if (!guides.has(id)) { lost.push(`${id}: the whole guide is gone`); continue; }
  const text = textOf(guides.get(id));
  for (const [name, find] of Object.entries(topics)) covers(text, find) ? kept++ : lost.push(`${id}: ${name}`);
  for (const [name, find] of Object.entries(gaps)) covers(text, find) ? filled.push([id, name]) : open.push(`${id}: ${name}`);
}
for (const id of guides.keys()) if (!list[id] && !picks.length) lost.push(`${id}: has no topics in scripts/topics.json`);

if (args.includes('--update') && filled.length) {
  for (const [id, name] of filled) { list[id].topics[name] = list[id].gaps[name]; delete list[id].gaps[name]; if (!Object.keys(list[id].gaps).length) delete list[id].gaps; }
  fs.writeFileSync(LIST, JSON.stringify(list, null, 1) + '\n');
}
if (args.includes('--gaps') || picks.length) open.forEach(g => console.log(`   gap      ${g}`));
if (filled.length) console.log(`${filled.length} gaps are covered now${args.includes('--update') ? ' and must stay from here on' : '; run node scripts/topics.js --update'}:\n${filled.map(f => '   filled   ' + f.join(': ')).join('\n')}`);
if (lost.length) console.error(`LOST: these topics were in a guide and are not any more.\n${lost.map(l => '   lost     ' + l).join('\n')}`);
console.log(`Topics: ${kept} covered, ${open.length} open gaps, ${lost.length} lost`);
process.exitCode = lost.length ? 1 : 0;
