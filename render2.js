// Renders guides written to schema 2 (the style contract). A guide opts in with
// `schema: 2`; every other guide keeps the original renderer in app.js.
// Uses rich, esc, plain, codeBox, items, GUIDES, quizBox, guideConceptLinks and
// longDate from app.js and learn.js. Those are looked up when a guide is drawn,
// so this file can load before them.
//
// Field reference (all text fields accept the inline marks rich() knows):
//   question   [string | {list: [..]}]  the portal question, verbatim
//   ask        [string]                 its numbered parts (kept from schema 1)
//   plain      string                   the "In everyday words" paraphrase
//   expects    [string]                 "That you…" bullets
//   words      [[term, definition]]
//   prereqs    [[id, reason]]           "Builds on" and "Read first" links
//   analogy    { title, paras: [2] }
//   bigPicture [block]                  section 3 after the analogy
//   figures    [{ id, title, desc, caption, viewBox, svg }]
//   steppers   [{ id, title, desc, viewBox, svg }]  frames are <g class="step-frame" data-caption="…">
//   steps      [{ title, body: [block] }]           or { title, paras, table, code, callout, figure, stepper }
//   stepsAfter [block]
//   staffIntro string                   section 5 opening sentence
//   staffPoints [{ title, body: [block] }]
//   walks      [{ label, lang, code, notes: [] }]
//   demos      [{ title, intro, markup, css, js: function (root, Guide) {}, read }]
//   mistakes   [{ wrong, right }]
//   say        [string]                 the spoken script, one string per paragraph
//   follow     [[question, answer]]
//   quiz       [[question, answer]]
//   takeaways  [string]
//   related    [id]
//   sources, verified, concepts, portal, staff, runner: as in schema 1
//
// A block is a string (a paragraph) or one of:
//   { figure: id } { stepper: id } { table: {title, head, rows, note} }
//   { code: {label, lang, src, notes} } { callout: {kind, title, paras} } { list: [..] } { ordered: [..] }

const V2_CALLOUT = {
  staff: ['callout-staff', 'Staff lens'],
  version: ['callout-version', 'Version check'],
  warn: ['callout-warn', 'The one rule'],
  tip: ['callout-tip', 'Tip'],
  say: ['callout-interview', 'Say this out loud'],
  bad: ['callout-bad', 'Watch out'],
  analogy: ['callout-analogy', 'Everyday analogy'],
  checking: ['callout-staff', 'What the interviewer is really checking']
};

// Steppers and figures get ids that are unique on the page: <guide>-<id>.
const v2id = (g, id) => `${g.id}-${id}`.replace(/[^a-zA-Z0-9_-]/g, '-');
const paras = list => (list || []).map(p => `<p>${rich(p)}</p>`).join('');
const unattr = s => String(s).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

function v2callout(c) {
  const [cls, title] = V2_CALLOUT[c.kind] || V2_CALLOUT.tip;
  return `<div class="callout ${cls}"><h4>${rich(c.title || title)}</h4>${paras(c.paras)}${c.list ? `<ul>${items(c.list)}</ul>` : ''}</div>`;
}

function v2table(t) {
  return `${t.title ? `<h4>${rich(t.title)}</h4>` : ''}<div class="scroll" tabindex="0" role="region" aria-label="${plain(t.title || 'Table')}"><table>
  <thead><tr>${t.head.map(h => `<th scope="col">${rich(h)}</th>`).join('')}</tr></thead>
  <tbody>${t.rows.map(([first, ...rest]) => `<tr><th scope="row">${rich(first)}</th>${rest.map(c => `<td>${rich(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  ${t.note ? `<p>${rich(t.note)}</p>` : ''}`;
}

// One labelled code block with its explanation. Code is never shown bare.
const v2code = (c, cls) => `<div class="${cls}">${codeBox(c.lang, c.src ?? c.code, rich(c.label))
  .replace('<pre tabindex="0">', `<pre tabindex="0" data-label="${plain(c.label)}">`)}
  <div class="walk-note">${paras(c.notes)}</div></div>`;

function v2figure(g, f) {
  const id = v2id(g, f.id);
  return `<figure class="diagram" id="fig-${id}"><div class="dg-scroll" tabindex="0" role="region" aria-label="Diagram: ${plain(f.title)}"><svg class="dg" viewBox="${esc(f.viewBox)}" role="img" aria-labelledby="${id}-t ${id}-d" preserveAspectRatio="xMidYMid meet">
  <title id="${id}-t">${esc(f.title)}</title><desc id="${id}-d">${esc(f.desc)}</desc>${f.svg}</svg></div>
  <figcaption>${rich(f.caption)}</figcaption></figure>`;
}

function v2stepper(g, s) {
  const id = v2id(g, s.id);
  const captions = [...s.svg.matchAll(/data-caption="([^"]*)"/g)].map(m => unattr(m[1]));
  const total = captions.length;
  // Without JavaScript the last frame is shown, plus the full list of captions.
  let n = 0;
  const svg = s.svg
    .replace(/class="step-frame"/g, () => ++n === total ? 'class="step-frame is-last"' : 'class="step-frame"')
    .replace(/data-steps="([^"]*)"/g, (all, spec) => typeof Guide !== 'undefined' && !Guide.inRange(spec, total) ? `${all} data-nojs-hide` : all);
  return `<div class="svg-stepper" data-stepper id="stepper-${id}">
  <div class="stepper-head"><b>${rich(s.title)}</b> <span class="stepper-count">${total} steps</span></div>
  <div class="stepper-stage dg-scroll" tabindex="0" role="region" aria-label="Diagram: ${plain(s.title)}"><svg class="dg" viewBox="${esc(s.viewBox)}" role="img" aria-labelledby="${id}-t ${id}-d" preserveAspectRatio="xMidYMid meet">
  <title id="${id}-t">${esc(s.title)}</title><desc id="${id}-d">${esc(s.desc)}</desc>${svg}</svg></div>
  <p class="stepper-caption" aria-live="polite"></p>
  <ol class="stepper-captions">${captions.map(c => `<li>${rich(c)}</li>`).join('')}</ol>
  <div class="stepper-controls"></div></div>`;
}

function v2block(g, b) {
  if (typeof b === 'string') return `<p>${rich(b)}</p>`;
  if (b.figure) return v2figure(g, g.figures.find(f => f.id === b.figure));
  if (b.stepper) return v2stepper(g, g.steppers.find(s => s.id === b.stepper));
  if (b.table) return v2table(b.table);
  if (b.code) return v2code(b.code, 'codewalk');
  if (b.callout) return v2callout(b.callout);
  if (b.list) return `<ul>${items(b.list)}</ul>`;
  if (b.ordered) return `<ol class="steps">${items(b.ordered)}</ol>`;
  if (b.h3) return `<h3>${rich(b.h3)}</h3>`;
  return '';
}
const v2blocks = (g, list) => (list || []).map(b => v2block(g, b)).join('');
// The plan's flat step shape is turned into blocks, in reading order.
const stepBody = s => s.body || [...(s.paras || []),
  ...(s.table ? [{ table: s.table }] : []), ...(s.code ? [{ code: s.code }] : []),
  ...(s.figure ? [{ figure: s.figure }] : []), ...(s.stepper ? [{ stepper: s.stepper }] : []),
  ...(s.callout ? [{ callout: s.callout }] : [])];

const guideLink = id => {
  const x = GUIDES.find(y => y.id === id);
  return x ? `<a href="#/guide/${x.id}">${rich(x.title)}</a> <span class="tag ${x.level}">${x.level}</span>` : '';
};

function v2demo(g, d, i) {
  const id = `demo-${v2id(g, String(i + 1))}`;
  return `<div class="demo" id="${id}">
  <div class="demo-head"><h3>${rich(d.title)}</h3>${d.intro ? `<p>${rich(d.intro)}</p>` : ''}</div>
  ${d.css ? `<style>${d.css}</style>` : ''}${d.markup || ''}
  <p class="demo-nojs static-note">This demo needs JavaScript. Everything else on the page works without it.</p>
  ${d.read ? `<p class="demo-read muted">${rich(d.read)}</p>` : ''}</div>`;
}
const demoId = (g, i) => `demo-${v2id(g, String(i + 1))}`;
// A demo's code as source text, for the static page. Method shorthand needs `function` in front.
const demoSource = fn => {
  const src = String(fn);
  return /^(async\s+)?(function\b|\(|[\w$]+\s*=>)/.test(src) ? src : 'function ' + src;
};

const quoteWrap = s => /^["“]/.test(s) ? s : `“${s}”`;

function sections2(g) {
  const prereqs = g.prereqs || [];
  const s = [];
  s.push(['The question in plain English', `<div class="card question-box">${(g.question || []).map(q => q.list ? `<ul>${items(q.list)}</ul>` : `<p>${rich(q)}</p>`).join('')}
    ${g.ask?.length ? `<ol class="steps">${items(g.ask)}</ol>` : ''}</div>
    <p>In everyday words: <em>${rich(quoteWrap(g.plain))}</em></p>
    ${v2callout({ kind: 'checking', list: g.expects })}`]);
  s.push(['Words you need first', `${prereqs.length >= 3 ? `<div class="callout callout-tip"><h4>Builds on ${prereqs.length} easier guides</h4><ul>${prereqs.map(([id, why]) => `<li>${guideLink(id)}: ${rich(why)}</li>`).join('')}</ul></div>` : ''}
    <p>Read these in order the first time, because later words lean on earlier ones. Come back when one slips.</p>
    <dl class="words glossary">${g.words.map(([w, d]) => `<div><dt>${rich(w)}</dt><dd>${rich(d)}</dd></div>`).join('')}</dl>`]);
  s.push(['The big picture', `${v2callout({ kind: 'analogy', title: `Everyday analogy: ${g.analogy.title}`, paras: g.analogy.paras })}${v2blocks(g, g.bigPicture)}`]);
  s.push(['Step-by-step explanation', `${v2blocks(g, g.stepsIntro)}${g.steps.map((st, i) => `<h3>Step ${i + 1}: ${rich(st.title)}</h3>${v2blocks(g, stepBody(st))}`).join('')}${v2blocks(g, g.stepsAfter)}`]);
  s.push(['Going deeper: the staff-level answer, explained', `<p>${rich(g.staffIntro)} Here is each point in plain language.</p>
    ${g.staffPoints.map(p => `<h3>${rich(p.title)}</h3>${v2blocks(g, p.body)}`).join('')}`]);
  s.push(['Code walkthrough and live demo', `${v2blocks(g, g.walkIntro)}${g.walks.map(w => v2code(w, 'walk')).join('')}
    ${(g.demos || []).map((d, i) => v2demo(g, d, i)).join('')}`]);
  s.push(['Common mistakes and misconceptions', `${v2blocks(g, g.mistakesIntro)}${g.mistakes.map(m => `<div class="pair callout callout-bad"><p><span class="wrong">Wrong</span> ${rich(m.wrong)}</p><p><span class="right">Right</span> ${rich(m.right)}</p></div>`).join('')}`]);
  const spoken = g.say.join(' ').split(/\s+/).length;
  s.push(['Saying it in the interview', `<div class="script callout callout-interview"><h4>Say this out loud</h4><p class="muted">About ${Math.round(spoken / 150 * 12) * 5} seconds at a calm pace. Use your own words, not these.</p>${g.say.map(p => `<p>${rich(quoteWrap(p))}</p>`).join('')}</div>
    <h3>Likely follow-up questions</h3>${g.follow.map(([q, a]) => `<details class="qa"><summary>${rich(q)}</summary><p>${rich(a)}</p></details>`).join('')}`]);
  s.push(['Check your understanding', `${quizBox(g)}<p>Answer in your head first, then open it. If you were wrong, read that step again.</p><p><button data-answers>Show all answers</button></p>
    ${g.quiz.map(([q, a], i) => `<details class="quiz"><summary><b class="q-num">Q${i + 1}</b> ${rich(q)}</summary><h4>Answer</h4><p>${rich(a)}</p></details>`).join('')}`]);
  s.push(['Key takeaways', `<div class="callout callout-tip keys"><ul>${items(g.takeaways)}</ul></div>
    ${g.sources ? `<div class="callout callout-version"><h4>Check the source</h4><p>${g.verified
      ? `The facts in this guide were checked against these pages on <b>${longDate(g.verified)}</b>. If they have changed since, trust the pages:`
      : 'These are the pages to trust if this guide and they disagree:'}</p><ul>${g.sources.map(([name, url]) => `<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${rich(name)}</a></li>`).join('')}</ul></div>` : ''}
    <div class="callout callout-tip keep-learning"><h4>Keep learning</h4>
    ${prereqs.length ? `<p><b>Read first if any term here is new</b></p><ul>${prereqs.map(([id]) => `<li>${guideLink(id)}</li>`).join('')}</ul>` : ''}
    ${g.related?.length ? `<p><b>Related guides</b></p><ul>${g.related.map(id => `<li>${guideLink(id)}</li>`).join('')}</ul>` : ''}
    ${guideConceptLinks(g)}<p><a href="#/concepts">Browse all guides by concept</a></p></div>`]);
  return s;
}

// Shared arrowheads for every diagram on the page, drawn once.
const DIAGRAM_SPRITE = `<svg class="dg-sprite" aria-hidden="true" focusable="false" width="0" height="0"><defs>
  <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah" d="M0 0L10 5L0 10z"/></marker>
  <marker id="ah-good" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah-good" d="M0 0L10 5L0 10z"/></marker>
  <marker id="ah-bad" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="ah-bad" d="M0 0L10 5L0 10z"/></marker>
</defs></svg>`;

// After a schema-2 guide is on screen in the app: steppers and demos come alive.
function mountGuide2(g, scope) {
  Guide.initSteppers(scope);
  Guide.initPlays(scope);
  (g.demos || []).forEach((d, i) => Guide.mount(demoId(g, i), d.js));
}

// The script a static page needs to do the same.
const staticGuide2 = (g, runtime) => `<script>
${runtime}
Guide.initSteppers(document);
${g.schema === 3 ? 'Guide.initPlays(document);\n' : ''}${(g.demos || []).map((d, i) => `Guide.mount(${JSON.stringify(demoId(g, i))}, ${demoSource(d.js)});`).join('\n')}
</script>`;
