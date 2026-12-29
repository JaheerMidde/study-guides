// Reads data/guides/<track>/*.js and writes two files:
//   data/manifest.js      titles, levels and topics. Small, loaded before the first view.
//   data/portal-index.js  answers, code and search words. Loaded right after it.
// With --check it writes nothing and fails if either file is out of date.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { missingDepth } = require('./depth');

const DATA = path.resolve(__dirname, '..', 'data');
const GUIDES_DIR = path.join(DATA, 'guides');

const guides = [];
const ctx = { console, esc: String, rich: String, registerGuide: (id, data) => guides.push(data) };
vm.createContext(ctx);
const run = file => vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: path.relative(DATA, file) });

run(path.join(DATA, 'tracks.js'));
const trackIds = vm.runInContext('TRACKS.map(t => t.id)', ctx);
for (const dir of fs.readdirSync(GUIDES_DIR, { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  if (!trackIds.includes(dir.name)) console.warn(`Warning: folder "${dir.name}" is not a track in tracks.js`);
  for (const f of fs.readdirSync(path.join(GUIDES_DIR, dir.name)).filter(f => f.endsWith('.js'))) run(path.join(GUIDES_DIR, dir.name, f));
}
run(path.join(DATA, 'study-order.js'));
const stages = vm.runInContext('STUDY_ORDER', ctx);
const place = new Map(stages.flatMap(([, ids]) => ids).map((id, i) => [id, i]));
const orderErrors = guides.filter(g => !place.has(g.id)).map(g => `${g.id} is not in data/study-order.js`);
if (place.size !== stages.reduce((n, [, ids]) => n + ids.length, 0)) orderErrors.push('data/study-order.js names a guide twice');
for (const id of place.keys()) if (!guides.some(g => g.id === id)) orderErrors.push(`data/study-order.js names an unknown guide: ${id}`);
for (const g of guides) for (const [id] of g.prereqs || []) if (place.get(id) > place.get(g.id)) orderErrors.push(`${g.id} comes before ${id}, which it builds on`);
if (orderErrors.length) { console.error(orderErrors.join('\n')); process.exit(1); }
guides.sort((a, b) => place.get(a.id) - place.get(b.id));

// Extracts a crisp, balanced one-line card description from a guide's `goal`.
function makeSummary(goal) {
  if (!goal) return '';
  let s = String(goal).trim()
    .replace(/^You will (?:be able to |know |understand )/i, '')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ');
  // Remove trailing "The running example is ..." clause if a full sentence precedes it.
  s = s.replace(/\s+The running example is [^.]+(?:\.[^.]*)*\.?$/i, '');
  // Trim to the first complete sentence when reasonable (skipping dots inside backticks or abbreviations).
  const firstSentence = (() => {
    let inCode = false;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === '`') inCode = !inCode;
      if (!inCode && ch === '.' && (i === s.length - 1 || /\s/.test(s[i + 1]))) {
        const before = s.slice(Math.max(0, i - 4), i + 1);
        if (/(?:e\.g\.|i\.e\.|vs\.|etc\.|St\.)$/i.test(before)) continue;
        if (i >= 40) return s.slice(0, i + 1);
      }
    }
    return s;
  })();
  s = firstSentence.trim();
  const MAX = 148;
  if (s.length > MAX) {
    // Cut at the last clause boundary (comma/semicolon/dash) or word boundary outside backticks and parens.
    let bestClause = -1;
    let bestSpace = -1;
    let inCode = false;
    let paren = 0;
    for (let i = 0; i < Math.min(s.length, MAX); i++) {
      const ch = s[i];
      if (ch === '`') inCode = !inCode;
      else if (!inCode && ch === '(') paren++;
      else if (!inCode && ch === ')' && paren > 0) paren--;
      if (!inCode && paren === 0) {
        if (i >= 55 && (ch === ',' || ch === ';' || ch === ':' || ch === '—')) {
          bestClause = i;
        } else if (i >= 70 && ch === ' ') {
          bestSpace = i;
        }
      }
    }
    let cut = bestClause >= 55 ? bestClause : bestSpace;
    // Fall back to any space before MAX outside backticks (even inside parens if clause never closed).
    if (cut < 50) {
      inCode = false;
      for (let i = 0; i < MAX; i++) {
        if (s[i] === '`') inCode = !inCode;
        if (!inCode && s[i] === ' ') cut = i;
      }
    }
    s = (cut > 0 ? s.slice(0, cut) : s.slice(0, MAX)).replace(/[,;:\s—–-]+$/, '');
    // Avoid dangling trailing connector words after cutting.
    s = s.replace(/\s+(?:and|or|to|of|in|for|with|by|a|an|the|plus|—|mastering|covering|including)$/i, '').replace(/[,;:\s—–-]+$/, '');
    // Close unclosed paren cleanly only if truncated inside one.
    if ((s.match(/\(/g) || []).length > (s.match(/\)/g) || []).length) s = s.replace(/\s*\([^)]*$/, '').replace(/[,;:\s—–-]+$/, '');
    s += '…';
  }
  // Balance stray backticks if any remained.
  if ((s.match(/`/g) || []).length % 2 === 1) s = s.replace(/`([^`]*)$/, '$1');
  // Capitalize first letter (avoid touching lowercase code tokens like `useEffect` or `var`).
  if (/^[a-z]/.test(s)) s = s[0].toUpperCase() + s.slice(1);
  // Ensure ending punctuation.
  if (!/[.!?…]$/.test(s)) s += '.';
  return s;
}

const tags = g => [...new Set([...(g.portal.code?.tags || []), ...g.concepts])];
const stubs = guides.map(g => ({
  id: g.id, track: g.track, order: g.order, level: g.level, title: g.title,
  summary: makeSummary(g.goal),
  concepts: g.concepts, tags: tags(g),
  ...(g.build ? { time: g.build.time } : {}),
  ...(missingDepth(g).length ? {} : { fullDepth: true })
}));

// Schema 2 keeps the spoken answer as paragraphs and has no `explain`; flatten both for the index.
const sayOf = g => Array.isArray(g.say) ? g.say.join(' ') : g.say;
const explainOf = g => g.lesson?.flatMap(p => p.body.flatMap(b => typeof b === 'string' ? b : b.word || [])) || g.explain || g.steps.flatMap(s => (s.body || s.paras || []).filter(b => typeof b === 'string'));
const index = Object.fromEntries(guides.map(g => {
  const code = g.portal.code || (g.walks ? { lang: g.walks[0].lang, src: g.walks[0].code } : { lang: g.blocks.main[0], src: g.code });
  const entry = {
    say: sayOf(g), ask: g.ask, good: g.portal.good, staff: g.staff,
    ...(g.build ? { needs: g.build.needs } : {}),
    code: { lang: code.lang, src: code.src }
  };
  // Search looks for single words, so keep each word once and only if the card does not already contain it.
  const shown = [g.title, sayOf(g), ...g.ask, ...g.portal.good, ...g.staff, code.src].join(' ').toLowerCase();
  const rest = [g.goal, ...g.words.flat(), ...explainOf(g)].join(' ').toLowerCase().replace(/[`*"“”()]/g, ' ');
  entry.more = [...new Set(rest.split(/\s+/))].filter(w => w.length > 1 && !shown.includes(w)).join(' ');
  return [g.id, entry];
}));

const lines = (open, rows, close) => `${open}\n${rows.join(',\n')}\n${close}\n`;
const note = '// Written by scripts/build-manifest.js. Do not edit by hand.\n';
const output = {
  'manifest.js': note + 'const GUIDE_CACHE = {};\nconst registerGuide = (id, data) => { GUIDE_CACHE[id] = data; };\n'
    + 'let PORTAL_INDEX = null;\nconst registerIndex = data => { PORTAL_INDEX = data; };\n'
    + lines('const GUIDES = [', stubs.map(s => JSON.stringify(s)), '];')
    + `// The stages of the one-by-one order: [name, number of guides, who needs it].\nconst STAGES = ${JSON.stringify(stages.map(([name, ids, note]) => [name, ids.length, note]))};\n`,
  'portal-index.js': note + lines('registerIndex({', Object.entries(index).map(([id, e]) => `${JSON.stringify(id)}:${JSON.stringify(e)}`), '});')
};

const check = process.argv.includes('--check');
let stale = false;
for (const [name, text] of Object.entries(output)) {
  const file = path.join(DATA, name);
  const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text;
  if (check && !same) { stale = true; console.log(`data/${name} is out of date. Run: npm run build`); }
  if (!check && !same) fs.writeFileSync(file, text);
  if (!check) console.log(`data/${name}: ${Math.round(Buffer.byteLength(text) / 1024)} KB${same ? ' (unchanged)' : ''}`);
}
if (check && !stale) console.log('Generated files are up to date.');
else if (!check) console.log(`${guides.length} guides, ${stubs.filter(s => s.fullDepth).length} at full depth`);
process.exitCode = stale ? 1 : 0;
