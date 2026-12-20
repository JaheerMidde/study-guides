// Problems in one guide that only show once it is on the page.
// Each problem is [kind, message]; validate.js reports them as errors.
const VOID = new Set(['input', 'br', 'hr', 'img', 'meta', 'link', 'path', 'line', 'rect', 'circle', 'ellipse', 'polyline', 'polygon', 'use']);
const decode = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const count = (s, re) => (s.match(re) || []).length;

// Text a reader sees outside code, where Markdown marks must never appear.
const prose = html => decode(html
  .replace(/<(pre|code|samp|textarea|script)\b[^>]*>[\s\S]*?<\/\1>/g, ' ')
  .replace(/<[^>]+>/g, ''));

function nesting(html) {
  const open = [];
  for (const [, close, tag, rest] of html.matchAll(/<(\/?)([a-z][a-z0-9]*)\b((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi)) {
    if (VOID.has(tag.toLowerCase()) || rest.endsWith('/')) continue;
    if (!close) open.push(tag);
    else if (open.pop() !== tag) return `</${tag}> closes the wrong tag`;
  }
  return open.length ? `<${open.at(-1)}> is never closed` : '';
}

function marks(html) {
  const text = prose(html);
  const found = text.match(/.{0,30}\*\*.{0,30}/) || text.match(/.{0,20}(?:^|[\s(])\*[A-Za-z'"][^*\n]{0,60}\*(?=$|[\s).,;:!?]).{0,10}/) || text.match(/.{0,30}`.{0,30}/);
  return found ? found[0].trim() : '';
}

// Every value a control can start at or be moved to.
function demoInputs(demo) {
  const values = demo.controls.map(c => c.options || (c.text !== undefined ? [c.text] : [...new Set([c.value, c.min, c.max])]));
  const base = Object.fromEntries(demo.controls.map((c, i) => [c.id, values[i][0]]));
  return [base, ...demo.controls.flatMap((c, i) => values[i].slice(1).map(v => ({ ...base, [c.id]: v })))];
}

function checkGuide(g, render, get) {
  const out = [], add = (kind, text) => out.push([kind, text]);
  const steps = g.steps.length;

  const inRange = (at, what) => { if (at !== undefined && !(at >= 0 && at < g.staff.length)) add('practice', `${what} is ${at}, but the last staff item is ${g.staff.length - 1}`); };
  inRange(g.practice.after, 'practice.after');
  inRange(g.practice.more?.after, 'practice.more.after');
  if (g.who && g.who.length !== g.flow.length) add('who', `${g.flow.length} flow boxes but ${g.who.length} labels`);
  if (g.flow.some(x => /^\W*\d+\.\s/.test(x))) add('flow', 'flow text starts with its own number');
  g.steps.forEach((s, i) => { if (!s[1] || !s[2]) add('step', `step ${i + 1} has no ${s[1] ? 'reason' : 'text'}`); });
  for (const [n, m] of Object.entries(g.more || {})) {
    if (!m.how && !m.trade) add('example', `more[${n}] is empty`);
    if (m.src || m.notes) add('example', `more[${n}] uses src/notes; the page reads code/see`);
    if (m.how && !m.see) add('example', `more[${n}] has no "see"`);
  }
  const at = (n, what) => { if (!(n >= 1 && n <= steps)) add('detail', `${what} is at step ${n}, but there are ${steps} steps`); };
  for (const k of ['points', 'raw', 'code', 'cards']) for (const n of Object.keys(g.detail[k] || {})) at(Number(n), `detail.${k}`);
  for (const k of ['seq', 'stepper']) if (g.detail[k]) at(g.detail[k].at, `detail.${k}`);

  const st = g.detail.stepper;
  if (st) {
    if (st.frames.length < 3) add('stepper', 'a step-through needs at least 3 frames');
    for (const [i, f] of st.frames.entries()) {
      const used = [...(f.on || []), ...(f.gone || []), ...(f.hide || []), ...Object.keys(f.text || {}), ...(f.arrows || st.arrows || []).flatMap(a => a.slice(0, 2))];
      const unknown = st.boxes && used.find(id => !st.boxes[id]);
      if (unknown) add('stepper', `frame ${i + 1} uses an unknown box: ${unknown}`);
      if (st.lanes && f.lanes?.length !== st.lanes.length) add('stepper', `frame ${i + 1} needs ${st.lanes.length} lanes`);
      if (!f.caption) add('stepper', `frame ${i + 1} has no caption`);
      for (const [id, [text]] of Object.entries(st.boxes || {})) {
        const lines = get('wrap')(f.text?.[id] ?? text);
        if (lines.length > 3 || lines.some(l => l.length > 21)) add('stepper', `the text in box "${id}" does not fit: ${lines.join(' / ')}`);
      }
    }
  }
  if (g.runner) {
    if (g.runner.length !== 15) add('quiz', `${g.runner.length} questions instead of 15`);
    g.runner.forEach((q, i) => {
      if (!q.q || !q.why) add('quiz', `question ${i + 1} has no ${q.q ? 'reason' : 'text'}`);
      if (q.options.length < 3 || new Set(q.options).size !== q.options.length) add('quiz', `question ${i + 1} needs 3 or more different options`);
    });
  }
  if (g.scenario && !(g.scenario.title && g.scenario.text?.length && g.scenario.asks?.length)) add('scenario', 'needs title, text and asks');
  if (g.verified && !/^\d{4}-\d\d-\d\d$/.test(g.verified)) add('verified', 'must be a date like 2026-12-20');

  let html = '';
  try { html = render(g.id); } catch (e) { add('render', `the page crashes: ${e.message}`); return out; }
  const mark = marks(html), broken = nesting(html);
  if (mark) add('marks', `raw Markdown on the page: "${mark}"`);
  if (broken) add('nesting', broken);
  // Links to other guides show their titles, so leave those out.
  const own = html.replace(/<nav class="pager"[\s\S]*?<\/nav>/g, '').replace(/<a href="#\/guide\/[\s\S]*?<\/a>/g, '');
  // Colouring code must never change its text.
  const paint = get('highlight.paint');
  const samples = [[g.blocks.main[0], g.code], ...g.blocks.blocks.filter(b => b !== 'main').map(b => [b.lang, b.src]), ...Object.values(g.more || {}).filter(m => m.code).map(m => [m.lang, m.code])];
  for (const [lang, src] of samples) if (decode(paint(src, lang).replace(/<\/?span[^>]*>/g, '')) !== src) add('colour', `colouring changes this ${lang} code: ${src.slice(0, 40)}`);
  const source = JSON.stringify(g) + [g.demo, ...(g.demos || [])].map(d => String(d.run)).join('');
  for (const word of ['undefined', '[object Object]', 'NaN']) {
    const re = new RegExp(word.replace(/[[\]]/g, '\\$&'), 'g');
    if (count(own, re) > count(source, re)) add('undefined', `"${word}" appears on the page but not in the guide`);
  }
  [g.demo, ...(g.demos || [])].forEach((demo, i) => {
    for (const values of demoInputs(demo)) {
      let shown;
      try { shown = demo.run(values); } catch (e) { add('demo', `demo ${i + 1} crashes with ${JSON.stringify(values)}: ${e.message}`); break; }
      const bad = marks(String(shown)) || nesting(String(shown));
      if (bad) { add('demo', `demo ${i + 1} shows "${bad}"`); break; }
      if (/\bundefined\b|\bNaN\b/.test(shown) && !/undefined|NaN/.test(String(demo.run))) { add('demo', `demo ${i + 1} shows undefined or NaN`); break; }
    }
    const [target, choices] = demo.presets || [];
    if (choices && !demo.controls.some(c => c.id === target)) add('demo', `demo ${i + 1} presets point to missing control "${target}"`);
  });
  return out;
}

module.exports = { checkGuide, marks, nesting };
