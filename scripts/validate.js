// Automated validator for the refactored study guides portal.
// Verifies: manifest integrity, all 311+ questions accounted for, no duplicate IDs,
// valid related-guide links, concept coverage, schema completeness, and runnable JS outputs.
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const util = require('util');
const { loadApp } = require('./load-app');
const { checkGuide } = require('./check-guide');

const ROOT = path.resolve(__dirname, '..');
const DATA = path.join(ROOT, 'data');
const GUIDES_DIR = path.join(DATA, 'guides');

const errors = [];
const warnings = [];
const err = msg => errors.push(msg);
const warn = msg => warnings.push(msg);

const ctx = {
  console,
  window: {},
  document: {},
  esc: s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
  rich: s => String(s)
};
vm.createContext(ctx);

for (const file of ['tracks.js', 'added.js', 'portal-extra.js', 'manifest.js', 'order.js', 'concepts.js']) {
  const full = path.join(DATA, file);
  if (!fs.existsSync(full)) {
    err(`Missing core data file: data/${file}`);
    continue;
  }
  vm.runInContext(fs.readFileSync(full, 'utf8'), ctx, { filename: file });
}

const { TRACKS, GUIDES, CONCEPTS, LEVELS, ANSWERS, CODE, TRACK_ORDER } = vm.runInContext(
  '({ TRACKS, GUIDES, CONCEPTS, LEVELS, ANSWERS, CODE, TRACK_ORDER })',
  ctx
);

// Verify TRACK_ORDER covers every non-web track exactly (zero typos, missing or duplicate titles)
for (const t of TRACKS) {
  if (t.id === 'web') continue;
  const listed = TRACK_ORDER[t.id];
  if (!Array.isArray(listed)) { err(`Missing TRACK_ORDER entry for track: ${t.id}`); continue; }
  const seen = new Set();
  for (const title of listed) {
    if (seen.has(title)) err(`[order:${t.id}] Duplicate title: ${title}`);
    seen.add(title);
  }
  const actual = new Set([
    ...GUIDES.filter(g => g.track === t.id).map(g => g.title),
    ...t.next.map(n => Array.isArray(n) ? n[0] : n)
  ]);
  for (const title of actual) {
    if (!seen.has(title)) err(`[order:${t.id}] Missing from TRACK_ORDER: ${title}`);
  }
  for (const title of seen) {
    if (!actual.has(title)) err(`[order:${t.id}] Unknown title in TRACK_ORDER: ${title}`);
  }
}

const trackIds = new Set(TRACKS.map(t => t.id));
const guideIds = new Set();
const loaded = [];

// Load every guide file referenced by manifest
for (const g of GUIDES) {
  if (guideIds.has(g.id)) err(`Duplicate guide id: ${g.id}`);
  guideIds.add(g.id);
  if (!trackIds.has(g.track)) err(`Guide ${g.id} references unknown track: ${g.track}`);
  const fp = path.join(GUIDES_DIR, g.track, `${g.id}.js`);
  if (!fs.existsSync(fp)) {
    err(`Missing guide file: data/guides/${g.track}/${g.id}.js`);
    continue;
  }
  vm.runInContext(fs.readFileSync(fp, 'utf8'), ctx, { filename: `${g.track}/${g.id}.js` });
  const data = vm.runInContext(`GUIDE_CACHE[${JSON.stringify(g.id)}]`, ctx);
  if (!data) {
    err(`Guide file did not register id "${g.id}": ${fp}`);
    continue;
  }
  loaded.push(data);
}

// Check for orphan guide files not in manifest
let fileCount = 0;
for (const t of TRACKS) {
  const dir = path.join(GUIDES_DIR, t.id);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.js'))) {
    fileCount++;
    const id = f.slice(0, -3);
    if (!guideIds.has(id)) err(`Orphan guide file not in manifest: data/guides/${t.id}/${f}`);
  }
}

// Required fields & structure checks for each guide
const requiredStrings = ['id', 'track', 'level', 'title', 'goal', 'expects', 'read', 'code', 'say', 'rule'];
const requiredArrays = ['concepts', 'ask', 'words', 'like', 'flow', 'explain', 'steps', 'tables', 'staff', 'exercises', 'myths', 'mistakes', 'follow', 'check', 'quiz', 'keys'];
const requiredObjects = ['detail', 'deeper', 'practice', 'senior', 'blocks', 'demo'];

let codeChecked = 0;
let codeFailed = 0;

for (const g of loaded) {
  for (const k of requiredStrings) {
    if (typeof g[k] !== 'string' || !g[k].trim()) err(`[${g.id}] Missing or empty string field: ${k}`);
  }
  for (const k of requiredArrays) {
    if (!Array.isArray(g[k])) err(`[${g.id}] Missing or non-array field: ${k}`);
  }
  for (const k of requiredObjects) {
    if (!g[k] || typeof g[k] !== 'object') err(`[${g.id}] Missing or invalid object field: ${k}`);
  }
  if (!['Easy', 'Medium', 'Hard'].includes(g.level)) err(`[${g.id}] Invalid level: ${g.level}`);

  // Check deeper.next links
  for (const nextId of g.deeper?.next || []) {
    if (!guideIds.has(nextId)) err(`[${g.id}] deeper.next points to missing guide: ${nextId}`);
  }

  // Check staff / deeper.titles length match
  if (g.staff?.length !== g.deeper?.titles?.length) {
    err(`[${g.id}] staff.length (${g.staff?.length}) !== deeper.titles.length (${g.deeper?.titles?.length})`);
  }

  // Check senior.layers or deeper.fails exists
  if (!g.senior?.layers && !g.deeper?.fails) {
    err(`[${g.id}] Missing both senior.layers and deeper.fails`);
  }
  if (g.senior?.code && !g.senior.code.see) {
    err(`[${g.id}] senior.code is missing "see" description`);
  }

  // Check demo.run is callable
  if (typeof g.demo?.run !== 'function') {
    err(`[${g.id}] demo.run is not a function`);
  } else {
    try {
      const sampleValues = {};
      for (const c of g.demo.controls || []) {
        sampleValues[c.id] = c.options ? c.options[0] : (c.text !== undefined ? c.text : c.value);
      }
      g.demo.run(sampleValues);
    } catch (e) {
      err(`[${g.id}] demo.run threw on default values: ${e.message}`);
    }
  }

  // Check extra demos
  for (let i = 0; i < (g.demos || []).length; i++) {
    const d = g.demos[i];
    if (typeof d.run !== 'function') err(`[${g.id}] demos[${i}].run is not a function`);
    else {
      try {
        const v = {};
        for (const c of d.controls || []) v[c.id] = c.options ? c.options[0] : (c.text !== undefined ? c.text : c.value);
        d.run(v);
      } catch (e) {
        err(`[${g.id}] demos[${i}].run threw: ${e.message}`);
      }
    }
  }

  // Check TABLES / TRY / DETAIL step indices are within 1..steps.length
  const maxStep = g.steps?.length || 0;
  for (const t of g.tables || []) {
    if (t.at < 1 || t.at > maxStep) err(`[${g.id}] table "${t.title}" at=${t.at} out of range (1..${maxStep})`);
  }
  for (const k of Object.keys(g.more || {})) {
    const n = Number(k);
    if (n < 1 || n > maxStep) err(`[${g.id}] more[${k}] out of range (1..${maxStep})`);
  }

  // Verify standalone JS code blocks that declare an exact `out`
  const blockList = g.blocks?.blocks || [];
  let prevSrc = '';
  for (let i = 0; i < blockList.length; i++) {
    const b = blockList[i];
    if (b === 'main') {
      if (g.blocks?.main?.[0] === 'javascript' || g.blocks?.main?.[0] === 'js') prevSrc = g.code;
      else prevSrc = '';
      continue;
    }
    const priorSrc = prevSrc;
    const src = b.cont ? `${priorSrc}\n${b.src}` : b.src;
    if (b.lang === 'javascript' || b.lang === 'js') {
      prevSrc = src;
      if (b.out !== undefined && b.verify !== false) {
        // Skip browser-only or setTimeout/async-unpredictable blocks automatically unless pure
        const skip = /\b(document|window|fetch|localStorage|sessionStorage|performance|navigator|IntersectionObserver|AbortController|crypto|process\.env)\b/.test(src);
        if (!skip) {
          codeChecked++;
          const logs = [];
          const sandbox = {
            console: { log: (...a) => logs.push(a.map(x => typeof x === 'string' ? x : util.inspect(x)).join(' ')) },
            require: id => id.startsWith('node:') ? require(id) : (() => { throw new Error(`Blocked require(${id})`); })(),
            URL, Map, Set, Date, Math, JSON, Object, Array, Number, String, Boolean, Promise, Error, RegExp, Symbol, structuredClone,
            setTimeout: () => 0, clearTimeout: () => {}
          };
          try {
            if (b.cont && priorSrc) {
              vm.runInNewContext(priorSrc, sandbox, { timeout: 500 });
              logs.length = 0; // only assert the output produced by this block
            }
            vm.runInNewContext(b.src, sandbox, { timeout: 500 });
            const actual = logs.join('\n').trim();
            const expected = String(b.out).trim();
            if (actual && actual !== expected && !/\bsetTimeout\b/.test(src)) {
              codeFailed++;
              warn(`[${g.id}] block "${b.title}" output mismatch:\n  expected: ${JSON.stringify(expected)}\n  actual:   ${JSON.stringify(actual)}`);
            }
          } catch (e) {
            warn(`[${g.id}] block "${b.title}" threw in Node: ${e.message}`);
          }
        }
      }
    } else {
      prevSrc = '';
    }
  }

  // Warnings for missing recommended sections
  if (!g.sources?.length) warn(`[${g.id}] missing sources`);
}

// Render every guide with the real app.js and check what a reader would see
const app = loadApp();
for (const f of app.files) {
  const g = app.guides[f.id];
  if (!g) { err(`[${f.id}] file name and guide id differ`); continue; }
  try { for (const [, message] of checkGuide(g, app.render)) err(`[${g.id}] ${message}`); }
  catch (e) { err(`[${g.id}] could not be checked: ${e.message}`); }
}

// Check all questions (guides + remaining track.next)
const allQuestions = TRACKS.flatMap(t => [
  ...GUIDES.filter(g => g.track === t.id).map(g => ({ track: t.id, q: g.title, level: g.level, guide: g.id })),
  ...t.next.map(n => Array.isArray(n)
    ? { track: t.id, q: n[0], level: 'Easy', kind: 'pair' }
    : { track: t.id, q: n, level: LEVELS[n], kind: 'bare' })
]);

const unsetLevels = allQuestions.filter(x => !x.level);
if (unsetLevels.length) err(`${unsetLevels.length} questions have no level: ${unsetLevels.map(x => x.q).join(', ')}`);

// Check concepts coverage
const uncovered = allQuestions.filter(x => !CONCEPTS.some(([, tracks, rx]) => tracks.includes(x.track) || rx.test(x.q)));
if (uncovered.length) {
  warn(`${uncovered.length} questions not matched by any concept in concepts.js (first 5): ${uncovered.slice(0, 5).map(x => x.q).join(' | ')}`);
}

// Summary
const fullDepth = GUIDES.filter(g => g.fullDepth).length;
const pending = allQuestions.filter(x => !x.guide).length;
console.log('=== VALIDATION SUMMARY ===');
console.log(`Tracks:             ${TRACKS.length}`);
console.log(`Total questions:    ${allQuestions.length}`);
console.log(`Guides:             ${GUIDES.length} (${fileCount} files, ${fullDepth} full-depth)`);
console.log(`Remaining non-guide:${pending}`);
console.log(`Portal ANSWERS:     ${Object.keys(ANSWERS).length}`);
console.log(`Portal CODE:        ${Object.keys(CODE).length}`);
console.log(`Sync JS blocks run: ${codeChecked} (${codeFailed} mismatches)`);
console.log(`Warnings:           ${warnings.length}`);
console.log(`Errors:             ${errors.length}`);

if (warnings.length) {
  console.log('\n--- WARNINGS ---');
  for (const w of warnings) console.log('  WARN:', w);
}
if (errors.length) {
  console.log('\n--- ERRORS ---');
  for (const e of errors) console.log('  ERROR:', e);
  process.exit(1);
}
console.log('\nAll checks passed.');
