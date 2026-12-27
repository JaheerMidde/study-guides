// The one definition of a full-depth guide, in two layers (plan section 7).
//   1. Presence floors: counts read from the guide data. build-manifest.js uses these.
//   2. Style lint: rules checked on the prerendered page, so they see what a reader sees.
//
// Run it after `npm run build`:
//   node scripts/depth.js                     every guide, summary per track
//   node scripts/depth.js react               one track, every failure listed
//   node scripts/depth.js react/props-vs-state
//   node scripts/depth.js --fixture scripts/fixtures/contract-fixture.js --html scripts/fixtures/out
//   node scripts/depth.js --verbose           list every failing guide
// Exit code 1 if any selected guide has an error. Warnings never fail.

// Floors sit at about the reference set's 25th percentile; targets at its median.
const FLOOR = {
  words: 10, steps: 6, pairs: 6, quiz: 6, follow: 4, takeaways: 6,
  figures: 3, walks: 2, demos: 1, sources: 1
};
const TARGET = { words: 14, figures: 5, walks: 4 };
const PROSE_WORDS = 3500; // below this a guide is flagged, not failed
const LONG_PARAGRAPH = 120;

// Schema 3 guides are lessons for beginners. They are measured by how gently they go, not by how much is in them.
const LESSON_FLOOR = { parts: 5, pairs: 4, thinks: 4, hands: 2, pictures: 2, quiz: 5, takeaways: 4, words: 5, sources: 1 };
const LESSON_NAMES = { parts: 'steps', pairs: 'wrong/right pairs', thinks: '"stop and think" questions', hands: 'things to try (play or demo)', pictures: 'pictures', quiz: 'quiz questions', takeaways: 'takeaways', words: 'words in the list', sources: 'sources' };
const LESSON_PARAGRAPH = 55, LESSON_SENTENCE = 24;

const size = list => list?.length || 0;
const lessonBlocks = g => [...g.big, ...g.lesson.flatMap(p => p.body), ...(g.after || []), ...g.walk];
// Schema 1 guides are counted with their old fields, so the numbers stay comparable.
const counts = g => g.schema === 2 ? {
  words: size(g.words), steps: size(g.steps), pairs: size(g.mistakes), quiz: size(g.quiz),
  follow: size(g.follow), takeaways: size(g.takeaways), figures: size(g.figures),
  walks: size(g.walks), demos: size(g.demos), sources: size(g.sources)
} : {
  words: size(g.words), steps: size(g.steps), pairs: size(g.myths), quiz: size(g.check) + size(g.quiz),
  follow: Math.max(0, size(g.follow) - 1), takeaways: size(g.keys) + size(g.moreKeys), figures: 0,
  walks: size(g.blocks?.blocks), demos: 0, sources: size(g.sources)
};

const NAMES = {
  words: 'glossary words', steps: 'steps', pairs: 'wrong/right pairs', quiz: 'quiz questions',
  follow: 'follow-up questions', takeaways: 'takeaways', figures: 'diagram figures',
  walks: 'code walk units', demos: 'demos', sources: 'sources'
};

// What a guide still needs. An empty list means it is full depth.
const missingDepth = g => {
  if (g.schema === 3) {
    const has = k => lessonBlocks(g).filter(b => b[k] !== undefined).length;
    const n = { parts: size(g.lesson), pairs: size(g.mistakes), thinks: has('think'), hands: has('play') + has('demo'), pictures: has('figure') + has('stepper'), quiz: size(g.quiz), takeaways: size(g.takeaways), words: size(g.words), sources: size(g.sources) };
    return Object.keys(LESSON_FLOOR).filter(k => n[k] < LESSON_FLOOR[k]).map(k => `${n[k]} of ${LESSON_FLOOR[k]} ${LESSON_NAMES[k]}`);
  }
  const c = counts(g);
  return Object.keys(FLOOR).filter(k => c[k] < FLOOR[k]).map(k => `${c[k]} of ${FLOOR[k]} ${NAMES[k]}`);
};

// ---------------------------------------------------------------- Layer 2: style lint on the rendered page
const decode = s => s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const strip = (html, tags) => tags.reduce((s, t) => s.replace(new RegExp(`<${t}\\b[\\s\\S]*?</${t}>`, 'g'), ' '), html);
const textOf = html => decode(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const all = (s, re) => s.match(re)?.length || 0;

// The reader-facing article: no TOC, no notes box, no page chrome.
const articleOf = page => {
  const m = page.match(/<article[^>]*>([\s\S]*)<\/article>/);
  return (m ? m[1] : page).replace(/<div class="notes-section">[\s\S]*?<\/div>/, ' ');
};
const proseOf = article => textOf(strip(article, ['svg', 'pre', 'script', 'style', 'code', 'textarea', 'option', 'text']));

// color-mix is the name of a CSS function (it stands in a guide title), so it is not a spelling.
const US = /\b(?!color-mix\b)\w*(sanitiz|behavior|optimiz|initializ|organiz|color|center)\w*/gi;

// A lesson explains each word before it leans on it, and keeps paragraphs and sentences short.
function lintLesson(g, errors, warnings) {
  const said = [];
  const clean = t => t.replace(/`[^`]*`/g, 'code').replace(/\*\*/g, '');
  for (const b of lessonBlocks(g)) {
    if (b.word) said.push(b.word[0].toLowerCase());
    for (const text of typeof b === 'string' ? [b] : b.think ? [b.think.q, b.think.a] : b.lines ? b.lines.rows.map(r => r[1]) : []) {
      const n = clean(text).split(/\s+/).length;
      if (n > LESSON_PARAGRAPH) errors.push(`paragraph of ${n} words (limit ${LESSON_PARAGRAPH}): "${text.slice(0, 50)}…"`);
      for (const one of clean(text).split(/(?<=[.?!])\s+/)) if (one.split(/\s+/).length > LESSON_SENTENCE) warnings.push(`sentence of ${one.split(/\s+/).length} words: "${one.slice(0, 60)}…"`);
    }
  }
  for (const [w] of g.words) if (!said.includes(w.toLowerCase())) errors.push(`"${w}" is in the word list, but no { word } block brings it back where it is needed`);
}

function lintPage(page, g) {
  const errors = [], warnings = [];
  const article = articleOf(page);
  // The stepper caption list repeats the captions for readers without JavaScript; it is not extra prose.
  const prose = textOf(strip(article, ['svg', 'pre', 'script', 'style']).replace(/<ol class="stepper-captions">[\s\S]*?<\/ol>/g, ' '));
  const words = prose.split(' ').length;

  // Presence, as rendered.
  const seen = {
    figures: all(article, /<figure class="diagram"/g),
    steppers: all(article, /data-stepper/g),
    demos: all(article, /<div class="demo"/g),
    walks: all(article, /<div class="walk"/g),
    pairs: all(article, /<span class="wrong"/g),
    quiz: all(article, /<details class="quiz"/g),
    follow: all(article, /<details class="qa"/g),
    words: all(article, /<dt>/g),
    takeaways: all((article.match(/class="callout callout-tip keys"><ul>([\s\S]*?)<\/ul>/) || [, ''])[1], /<li>/g)
  };
  if (g.schema === 3) lintLesson(g, errors, warnings);
  else for (const k of ['figures', 'demos', 'walks', 'pairs', 'quiz', 'follow', 'words', 'takeaways']) {
    if (seen[k] < FLOOR[k]) errors.push(`page shows ${seen[k]} of ${FLOOR[k]} ${NAMES[k]}`);
  }
  if (g.schema !== 3 && seen.figures < TARGET.figures && seen.figures >= FLOOR.figures) warnings.push(`${seen.figures} diagram figures (target ${TARGET.figures})`);
  if (g.schema !== 3 && seen.walks < TARGET.walks && seen.walks >= FLOOR.walks) warnings.push(`${seen.walks} walk units (target ${TARGET.walks})`);
  if (g.schema !== 3 && seen.words < TARGET.words && seen.words >= FLOOR.words) warnings.push(`${seen.words} glossary words (target ${TARGET.words})`);
  if (g.schema !== 3 && words < PROSE_WORDS) warnings.push(`${words} prose words (flag below ${PROSE_WORDS})`);

  // Punctuation and spelling.
  const dashes = all(textOf(strip(article, ['script'])), /\u2014/g) + all(JSON.stringify(g) + String(g.demos?.map(d => d.js) || ''), /\u2014/g);
  if (dashes) errors.push(`${dashes} em dashes (page and data together)`);
  // The page prints its own id (for example "...-optimization"); an id is an address, not prose.
  // "before initialization" is the browser's own error message, and it stands in one guide's title.
  const us = [...new Set(proseOf(article).split(g.id).join(' ').split('before initialization').join(' ').match(US) || [])];
  if (us.length) errors.push(`US spelling outside code: ${us.join(', ')}`);

  // Diagrams: every SVG a reader is meant to see has role, title and desc; every figure a caption.
  for (const svg of article.match(/<svg\b[\s\S]*?<\/svg>/g) || []) {
    const open = svg.match(/<svg[^>]*>/)[0];
    if (/aria-hidden="true"/.test(open)) continue;
    const label = (open.match(/aria-label="Dependency map/) && 'roadmap') || (open.match(/viewBox="([^"]*)"/) || [, '?'])[1];
    if (!/role="img"/.test(open)) errors.push(`SVG (${label}) has no role="img"`);
    if (!/<title[\s>]/.test(svg)) errors.push(`SVG (${label}) has no <title>`);
    if (!/<desc[\s>]/.test(svg)) errors.push(`SVG (${label}) has no <desc>`);
    if (/style="[^"]*#[0-9a-f]{3,6}|fill="#|stroke="#/i.test(svg)) errors.push(`SVG (${label}) uses inline hex colour; use the f-* and d-* classes`);
  }
  for (const fig of article.match(/<figure class="diagram"[\s\S]*?<\/figure>/g) || []) {
    if (!/<figcaption>/.test(fig)) errors.push('a diagram figure has no <figcaption>');
  }

  // Code is never bare: every <pre> has a label and a .walk-note straight after it.
  const pres = [...article.matchAll(/<pre\b([^>]*)>[\s\S]*?<\/pre>\s*(<div class="walk-note">)?/g)];
  const bare = pres.filter(m => !m[2]).length, unlabelled = pres.filter(m => !/data-label="/.test(m[1])).length;
  if (bare) errors.push(`${bare} <pre> without a .walk-note after it`);
  if (unlabelled) errors.push(`${unlabelled} <pre> without data-label`);

  // Demos: hand-built, no innerHTML, no network.
  for (const d of g.demos || []) {
    const src = String(d.js) + (d.markup || '') + (d.css || '');
    if (/\.(innerHTML|outerHTML)\s*[+]?=|insertAdjacentHTML|document\.write/.test(src)) errors.push(`demo "${d.title}" writes HTML strings (innerHTML or similar)`);
    if (/https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(src) || /\bfetch\(|import\(|XMLHttpRequest|WebSocket/.test(src)) errors.push(`demo "${d.title}" reaches the network`);
  }
  // Inline scripts on the page must parse.
  for (const [, code] of page.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    try { new Function(code); } catch (e) { errors.push(`inline script does not parse: ${e.message}`); }
  }

  // No remote resources. Links a reader clicks are fine; things the page loads are not.
  const remote = [...page.matchAll(/<(\w+)\b[^>]*\s(src|href)="(https?:[^"]*)"/g)].filter(([, tag, attr]) => !(tag === 'a' && attr === 'href'));
  if (remote.length) errors.push(`loads remote resources: ${remote.map(m => m[3]).join(', ')}`);
  if (/url\(\s*['"]?https?:/.test(page)) errors.push('CSS loads a remote url()');

  // Paragraph length.
  for (const [, p] of article.matchAll(/<p>([\s\S]*?)<\/p>/g)) {
    const n = textOf(p).split(' ').length;
    if (n > LONG_PARAGRAPH) warnings.push(`paragraph of ${n} words: "${textOf(p).slice(0, 60)}…"`);
  }
  return { errors, warnings, words, seen };
}

module.exports = { FLOOR, TARGET, counts, missingDepth, lintPage, articleOf, proseOf };

// ---------------------------------------------------------------- Command line
if (require.main === module) {
  const fs = require('fs'), vm = require('vm'), path = require('path');
  const ROOT = path.resolve(__dirname, '..');
  const args = process.argv.slice(2);
  const valueOf = flag => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : null; };
  const htmlRoot = path.resolve(valueOf('--html') || path.join(ROOT, 'guides'));
  const fixture = valueOf('--fixture');
  const verbose = args.includes('--verbose');
  const picks = args.filter((a, i) => !a.startsWith('--') && !['--html', '--fixture'].includes(args[i - 1]));

  const guides = [];
  const ctx = { esc: String, rich: String, registerGuide: (id, data) => guides.push(data) };
  vm.createContext(ctx);
  const dataDir = path.join(ROOT, 'data', 'guides');
  const files = fixture ? [path.resolve(fixture)]
    : fs.readdirSync(dataDir).flatMap(t => fs.readdirSync(path.join(dataDir, t)).filter(f => f.endsWith('.js')).map(f => path.join(dataDir, t, f)));
  for (const f of files) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });

  const known = new Set(fs.readdirSync(dataDir).flatMap(t => fs.readdirSync(path.join(dataDir, t))).map(f => f.replace(/\.js$/, '')));
  const chosen = guides.filter(g => !picks.length || picks.some(p => p === g.track || p === `${g.track}/${g.id}` || p === g.id));
  const detail = verbose || fixture || (picks.length && chosen.length <= 40);
  let failed = 0;
  const byTrack = {};
  for (const g of chosen) {
    const file = path.join(htmlRoot, g.track, `${g.id}.html`);
    const data = missingDepth(g).map(m => `data has ${m}`);
    // A link to a guide that does not exist renders as a dead link.
    if (g.schema >= 2) for (const id of [...(g.prereqs || []).map(p => p[0]), ...(g.related || [])]) if (!known.has(id)) data.push(`links to an unknown guide: ${id}`);
    const page = fs.existsSync(file) ? lintPage(fs.readFileSync(file, 'utf8'), g) : { errors: [`no prerendered page at ${path.relative(ROOT, file)}; run npm run build`], warnings: [], words: 0 };
    const errors = [...data, ...page.errors];
    const t = byTrack[g.track] ||= { pass: 0, fail: 0 };
    if (errors.length) { failed++; t.fail++; } else t.pass++;
    if (detail) {
      console.log(`${errors.length ? 'FAIL' : 'PASS'}  ${g.track}/${g.id}  (schema ${g.schema || 1}, ${page.words} prose words)`);
      errors.forEach(e => console.log(`   error    ${e}`));
      page.warnings.forEach(w => console.log(`   warning  ${w}`));
    }
  }
  if (!detail) for (const [t, n] of Object.entries(byTrack)) console.log(`${t.padEnd(13)} ${String(n.pass).padStart(3)} pass ${String(n.fail).padStart(3)} fail`);
  console.log(`${chosen.length} guides checked: ${chosen.length - failed} pass, ${failed} fail`);
  process.exitCode = failed ? 1 : 0;
}
