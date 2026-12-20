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
guides.sort((a, b) => trackIds.indexOf(a.track) - trackIds.indexOf(b.track) || a.order - b.order);

const tags = g => [...new Set([...(g.portal.code?.tags || []), ...g.concepts])];
const stubs = guides.map(g => ({
  id: g.id, track: g.track, order: g.order, level: g.level, title: g.title, concepts: g.concepts, tags: tags(g),
  ...(g.build ? { time: g.build.time } : {}),
  ...(missingDepth(g).length ? {} : { fullDepth: true })
}));

const index = Object.fromEntries(guides.map(g => {
  const code = g.portal.code || { lang: g.blocks.main[0], src: g.code };
  const entry = {
    say: g.say, ask: g.ask, good: g.portal.good, staff: g.staff,
    ...(g.build ? { needs: g.build.needs } : {}),
    code: { lang: code.lang, src: code.src }
  };
  // Search looks for single words, so keep each word once and only if the card does not already contain it.
  const shown = [g.title, g.say, ...g.ask, ...g.portal.good, ...g.staff, code.src].join(' ').toLowerCase();
  const rest = [g.goal, ...g.words.flat(), ...g.explain].join(' ').toLowerCase().replace(/[`*"“”()]/g, ' ');
  entry.more = [...new Set(rest.split(/\s+/))].filter(w => w.length > 1 && !shown.includes(w)).join(' ');
  return [g.id, entry];
}));

const lines = (open, rows, close) => `${open}\n${rows.join(',\n')}\n${close}\n`;
const note = '// Written by scripts/build-manifest.js. Do not edit by hand.\n';
const output = {
  'manifest.js': note + 'const GUIDE_CACHE = {};\nconst registerGuide = (id, data) => { GUIDE_CACHE[id] = data; };\n'
    + 'let PORTAL_INDEX = null;\nconst registerIndex = data => { PORTAL_INDEX = data; };\n'
    + lines('const GUIDES = [', stubs.map(s => JSON.stringify(s)), '];'),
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
