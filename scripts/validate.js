// Checks the guides themselves: complete fields, working links between guides,
// a gap-free study order, and the page each guide produces (see check-guide.js).
const { loadApp } = require('./load-app');
const { checkGuide } = require('./check-guide');
const { missingDepth } = require('./depth');

const { files, guides, get, render } = loadApp();
const [TRACKS, GUIDES, CONCEPTS] = ['TRACKS', 'GUIDES', 'CONCEPTS'].map(get);
const errors = [];
const err = (id, text) => errors.push(`[${id}] ${text}`);

const trackIds = new Set(TRACKS.map(t => t.id));
const ids = new Set(), titles = new Set();
const text = ['id', 'track', 'level', 'title', 'goal', 'expects', 'read', 'code', 'say', 'rule'];
const lists = ['concepts', 'ask', 'words', 'like', 'flow', 'explain', 'steps', 'tables', 'staff', 'exercises', 'myths', 'mistakes', 'follow', 'check', 'quiz', 'keys'];
const objects = ['detail', 'deeper', 'practice', 'senior', 'blocks', 'demo', 'portal'];
const known = new Set(files.map(f => f.id));

for (const f of files) {
  const g = guides[f.id];
  if (!g) { err(f.id, 'the file name and the guide id differ'); continue; }
  if (ids.has(g.id)) err(g.id, 'this id is used twice');
  if (titles.has(g.title)) err(g.id, `this title is used twice: ${g.title}`);
  ids.add(g.id); titles.add(g.title);
  if (g.track !== f.track || !trackIds.has(g.track)) err(g.id, `track "${g.track}" does not match its folder "${f.track}"`);
  const bad = [
    ...text.filter(k => typeof g[k] !== 'string' || !g[k].trim()),
    ...lists.filter(k => !Array.isArray(g[k]) || !g[k].length),
    ...objects.filter(k => !g[k] || typeof g[k] !== 'object')
  ];
  if (bad.length) { err(g.id, `missing or wrong: ${bad.join(', ')}`); continue; }
  if (!['Easy', 'Medium', 'Hard'].includes(g.level)) err(g.id, `unknown level: ${g.level}`);
  for (const id of [...g.deeper.next, ...(g.prereqs || [])]) if (!known.has(id)) err(g.id, `links to a guide that does not exist: ${id}`);
  if (g.staff.length !== g.deeper.titles.length) err(g.id, `${g.staff.length} staff answers but ${g.deeper.titles.length} titles`);
  if (!g.senior.layers && !g.deeper.fails) err(g.id, 'needs senior.layers or deeper.fails');
  if (g.senior.code && !g.senior.code.see) err(g.id, 'senior.code has no "see"');
  for (const t of g.tables) if (!(t.at >= 1 && t.at <= g.steps.length)) err(g.id, `table "${t.title}" is at step ${t.at} of ${g.steps.length}`);
  for (const n of Object.keys(g.more || {})) if (!(n >= 1 && n <= g.steps.length)) err(g.id, `more[${n}] is past the last step`);
  const missing = missingDepth(g);
  if (missing.length) err(g.id, `not at full depth: ${missing.join(', ')}`);
  try { for (const [, message] of checkGuide(g, render, get)) err(g.id, message); }
  catch (e) { err(g.id, `could not be checked: ${e.message}`); }
}

// Study order: 1, 2, 3… in every track, with no gap and no repeat.
for (const t of TRACKS) {
  const orders = files.filter(f => f.track === t.id).map(f => guides[f.id]?.order).sort((a, b) => a - b);
  orders.forEach((n, i) => { if (n !== i + 1) errors.push(`[${t.id}] study order has a gap or repeat near ${i + 1}`); });
}
for (const g of GUIDES) if (!CONCEPTS.some(([, tracks, rx]) => tracks.includes(g.track) || rx.test(g.title))) err(g.id, 'no concept in concepts.js covers this title');
if (GUIDES.length !== files.length) errors.push(`The manifest lists ${GUIDES.length} guides, but there are ${files.length} files. Run: npm run build`);

errors.forEach(e => console.log('ERROR', e));
console.log(`${TRACKS.length} tracks, ${files.length} guides, ${errors.length} errors`);
process.exitCode = errors.length ? 1 : 0;
