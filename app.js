const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// Inline marks: `code`, ``code with ` inside``, **bold**, *italic* and ***both***. Code is set aside first, so a * inside it stays as it is.
const italic = s => s.replace(/(^|[^\w*])\*(?![\s*])([^*\n]*[^*\s])\*(?![\w*])/g, '$1<em>$2</em>');
const rich = s => {
  const code = [];
  const text = esc(s).replace(/(?<!`)(`+)(?!`)([\s\S]+?)(?<!`)\1(?!`)/g, (_, ticks, c) =>
    `\x00${code.push(ticks.length > 1 ? c.replace(/^ (?=`)|(?<=`) $/g, '') : c) - 1}\x00`);
  return italic(text.replace(/\*\*(?=\S)((?:(?!\*\*)[^\n])+\*?)\*\*(?!\*)/g, (_, b) => `<b>${italic(b)}</b>`))
    .replace(/\x00(\d+)\x00/g, (_, i) => `<code>${code[i]}</code>`);
};
// The same text without marks, for attributes such as aria-label.
const plain = s => esc(String(s).replace(/`|\*\*/g, ''));

// localStorage can be blocked (private windows), so never let it break a page.
const store = {
  get(k) { try { return localStorage.getItem(k) || ''; } catch { return ''; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} }
};

const guidesIn = t => GUIDES.filter(g => g.track === t.id);
const link = (g, i) => `<a class="tile" href="#/guide/${g.id}">
  <span class="levels">${i !== undefined ? `<span class="tag step">${i}</span>` : ''}<span class="tag ${g.level}">${g.level}</span>${store.get('done:' + g.id) ? ' ✅' : ''}</span>
  <div>${rich(g.title)}</div></a>`;

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const levels = list => ['Easy', 'Medium', 'Hard'].map(l => {
  const n = list.filter(x => x.level === l).length;
  return n ? `<span class="tag ${l}">${n} ${l}</span>` : '';
}).join('');

function guidesHome() {
  const done = GUIDES.filter(g => store.get('done:' + g.id)).length, all = questions();
  const full = GUIDES.filter(g => g.fullDepth).length;
  return `<h1>Beginner study guides</h1>
  <p class="muted">Interview topics explained from zero: the words first, then a plain explanation, a picture,
  a worked example, a demo and a short spoken answer. ${all.length} questions in ${TRACKS.length} topics,
  ${GUIDES.length} with a guide (${full} at full depth). You have finished ${done}.</p>
  <div class="card"><h3>How to use these guides</h3><ol>
    <li>Follow the topic order below, or jump to what your interview needs.</li>
    <li>Read <b>Words you need first</b> before the explanation.</li>
    <li>In each demo, guess the result <i>before</i> you move a control.</li>
    <li>Answer the check questions without peeking.</li>
    <li>Say the interview answer out loud, in your own words.</li></ol></div>
  <div class="card"><h3>Suggested path</h3><ol>
    ${PATH.map(([b, t]) => `<li><b>${b}</b> ${t}</li>`).join('')}</ol></div>
  <p><a href="#/concepts">Browse all guides by concept</a></p>
  <div class="grid topics">${TRACKS.map(t => {
    const list = all.filter(x => x.track === t);
    return `<a class="tile" href="#/track/${t.id}"><span class="levels">${levels(list)}<span class="tag step">${esc(t.step)}</span></span>
    <b class="name">${esc(t.name)}</b><small>${rich(t.blurb)}</small>
    <span class="count">${plural(list.length, 'question')} available</span></a>`;
  }).join('')}</div>`;
}

function track(id) {
  const t = TRACKS.find(x => x.id === id);
  if (!t) return notFound();
  const rank = new Map((TRACK_ORDER[t.id] || []).map((q, i) => [q, i + 1]));
  const gs = guidesIn(t).sort((a, b) => (a.order ?? rank.get(a.title) ?? 9999) - (b.order ?? rank.get(b.title) ?? 9999));
  const rest = questions().filter(x => x.track === t && !x.guide);
  const fullOrder = [...gs.map(g => ({ title: g.title, guide: g })), ...rest.map(x => ({ title: x.q, item: x }))]
    .sort((a, b) => (rank.get(a.title) ?? a.guide?.order ?? 9999) - (rank.get(b.title) ?? b.guide?.order ?? 9999));
  const stepOf = title => rank.get(title) ?? (fullOrder.findIndex(x => x.title === title) + 1);
  return `<p><a href="#/guides">← All topics</a></p><h1>${esc(t.name)}</h1><p class="muted">${rich(t.blurb)}</p><p class="levels">${levels(questions().filter(x => x.track === t))}</p>
  <div class="grid">${gs.map((g, i) => link(g, g.order ?? rank.get(g.title) ?? i + 1)).join('')}</div>
  ${rest.length ? `<h2>More questions in study order (no full guide yet)</h2><p class="muted">Follow the step numbers across the guide tiles above and the list below (Easy → Medium → Hard).</p>${rest.map(x => card(x, stepOf(x.q))).join('')}` : ''}`;
}

const MAIN = 'main';
const GUIDE_LOADING = {};
function loadGuide(id) {
  if (GUIDE_CACHE[id]) return Promise.resolve(GUIDE_CACHE[id]);
  const stub = GUIDES.find(g => g.id === id);
  if (!stub) return Promise.resolve(null);
  if (GUIDE_LOADING[id]) return GUIDE_LOADING[id];
  GUIDE_LOADING[id] = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = `data/guides/${stub.track}/${stub.id}.js`;
    s.onload = () => GUIDE_CACHE[id] ? resolve(GUIDE_CACHE[id]) : reject(new Error(`Guide "${id}" did not register.`));
    s.onerror = () => { delete GUIDE_LOADING[id]; reject(new Error(`Could not load ${s.src}`)); };
    document.head.appendChild(s);
  });
  return GUIDE_LOADING[id];
}

const extras = g => ({
  ...g,
  more: g.more || {},
  detail: g.detail || {},
  tables: g.tables || [],
  moreKeys: g.moreKeys || [],
  demos: g.demos || [],
  code: g.blocks
});

const walkthrough = (g, e) => `<p>${rich(e.code.intro)}</p>${e.code.blocks.map((b, i) => {
  const x = b === MAIN ? { lang: e.code.main[0], title: e.code.main[1], src: g.code, notes: e.walk } : b;
  return `<div class="block code"><div class="codebar"><span>${esc(x.lang)}</span><span class="what">${i + 1} of ${e.code.blocks.length}: ${rich(x.title)}</span><button data-copy>Copy</button></div><pre><code>${esc(x.src)}</code></pre></div>
    ${x.cont ? '<p class="muted">This block needs the one above it.</p>' : ''}${x.out === undefined ? '' : `<p><b>Output:</b></p><pre class="result"><samp>${esc(x.out)}</samp></pre>`}
    <div class="notes">${x.notes.map(n => `<p>${rich(n)}</p>`).join('')}</div>`;
}).join('')}`;
const sources = list => list ? `<div class="block good"><h4>Check the source</h4><p>This guide has not been compared line by line with official documents. These are the pages to trust if they disagree:</p><ul>${list.map(([name, url]) => `<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${rich(name)}</a></li>`).join('')}</ul></div>` : '';

const named = points => `<ul>${points.map(([name, text]) => `<li><b>${rich(name)}.</b> ${rich(text)}</li>`).join('')}</ul>`;
const senior = q => `${(q.groups || []).map(([title, points]) => `<h3>${rich(title)}</h3>${named(points)}`).join('')}
  <h3>${esc(q.check || 'What to measure')}</h3><ul>${q.measure.map(m => `<li>${rich(m)}</li>`).join('')}</ul>
  ${q.code ? `<div class="block code"><div class="codebar"><span>${esc(q.code.lang)}</span><button data-copy>Copy</button></div><pre><code>${esc(q.code.src)}</code></pre></div>${q.code.see ? `<p><b>You should see:</b> ${rich(q.code.see)}</p>` : ''}` : ''}
  <div class="block staff"><h4>What seniors add</h4><p>${rich(q.add)}</p></div>`;

const phase = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
// Each file starts where its request started, on one shared time scale.
const waterfall = w => {
  const end = ([, start, ...parts]) => parts.reduce((t, [, ms]) => t + ms, start), max = Math.max(...w.rows.map(end));
  const names = [...new Set(w.rows.flatMap(r => r.slice(2).map(([name]) => name)))];
  return `<figure class="card bars"><b>${rich(w.title)}</b>
    ${w.rows.map(r => `<div class="fall"><code>${esc(r[0])}</code><div class="lane"><div class="bar-row" style="margin-left:${r[1] / max * 100}%;width:${(end(r) - r[1]) / max * 100}%">${r.slice(2).map(([name, ms]) => `<div class="${phase(name)}" style="flex:${ms}"><span class="sr">${esc(name)} ${ms} ms</span></div>`).join('')}</div></div><span>${end(r)} ms</span></div>`).join('')}
    <div class="bar-row key">${names.map(n => `<div class="${phase(n)}">${esc(n)}</div>`).join('')}</div>
    <figcaption>${rich(w.read)}</figcaption></figure>`;
};
const practice = p => `${p.waterfall ? waterfall(p.waterfall) : ''}<h3>${rich(p.title)}</h3>${named(p.points)}`;
const more = m => `${m.paragraphs.map(p => `<p>${rich(p)}</p>`).join('')}
  <figure class="card"><b>${rich(m.layers.title)}</b><div class="flow">${m.layers.rows.map(([name, text]) => `<div><b>${rich(name)}</b><small>${rich(text)}</small></div>`).join('')}</div><figcaption>${rich(m.layers.read)}</figcaption></figure>`;

// Stacked bars on one shared scale.
const bars = b => {
  const total = row => row[1].reduce((sum, [, ms]) => sum + ms, 0), max = Math.max(...b.rows.map(total));
  return `<figure class="card bars"><b>${rich(b.title)}</b>${b.rows.map(r => `<p>${rich(r[0])}: <b>${total(r)} ms</b></p>
    <div class="bar-row" style="width:${total(r) / max * 100}%">${r[1].map(([name, ms]) => `<div class="${phase(name)}" style="flex:${ms}">${esc(name)}</div>`).join('')}</div>`).join('')}
    <figcaption>${rich(b.read)}</figcaption></figure>`;
};
// Keep the practice box on the page even if its position is past the last item.
const place = (after, list) => Math.min(Math.max(0, after ?? list.length - 1), list.length - 1);
const deeper = e => `<p>A first answer says what happens. A senior answer also says what it costs, how it breaks and what you do then.</p>
  ${e.staff.map((p, i) => `<h3>${rich(e.deeper.titles[i])}</h3><p>${rich(p)}</p>${i === 0 && e.detail.bars ? bars(e.detail.bars) : ''}${i === place(e.practice.after, e.staff) ? practice(e.practice) : ''}${e.practice.more && i === place(e.practice.more.after, e.staff) ? more(e.practice.more) : ''}`).join('')}
  ${table(e.senior.layers || { title: 'What can go wrong', head: ['Problem', 'How you notice', 'What you do'], rows: e.deeper.fails, note: 'Naming a failure before you are asked is one of the clearest senior signals.' })}
  ${senior(e.senior)}${sources(e.sources)}`;
const table = t => `<h4>${rich(t.title)}</h4><div class="scroll" tabindex="0" role="region" aria-label="${plain(t.title)}"><table>
  <thead><tr>${t.head.map(h => h ? `<th scope="col">${rich(h)}</th>` : '<td></td>').join('')}</tr></thead>
  <tbody>${t.rows.map(([first, ...rest]) => `<tr><th scope="row">${rich(first)}</th>${rest.map(c => `<td>${rich(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <p>${rich(t.note)}</p>`;
// An HTTP message, one coloured row per part: first line, headers, blank line, body.
const message = text => {
  const [head, ...body] = text.split('\n\n');
  const row = (kind, line) => `<div class="${kind}">${esc(line)}</div>`;
  return `<div class="http" tabindex="0">${head.split('\n').map((l, i) => row(i ? 'header' : 'first', l)).join('')}
    ${row('blank', '(blank line: headers end here)')}${row('body', body.join('\n\n') || '(no body)')}</div>
    <p class="muted">Blue: first line. Green: headers. Grey: blank line. Orange: body.</p>`;
};

// A message diagram. Each arrow covers the lanes between sender and receiver.
const diagram = q => `<figure class="card seq" style="--lanes:${q.lanes.length}">
  <div class="row lanes">${q.lanes.map(l => `<b>${rich(l)}</b>`).join('')}</div>
  ${q.rows.map(([group, from, to, text], i) => {
    const left = Math.min(from, to), span = Math.abs(from - to);
    return `${i === 0 || q.rows[i - 1][0] !== group ? `<div class="group">${rich(group)}</div>` : ''}
    <div class="row"><div class="msg${to < from ? ' back' : ''}" style="grid-column:${left + 1} / span ${span + 1};--half:calc(50% / ${span + 1})"><span class="sr">${esc(q.lanes[from])} to ${esc(q.lanes[to])}:</span> ${rich(text)}</div></div>`;
  }).join('')}<figcaption>${rich(q.read)}</figcaption></figure>`;
const stepDetail = (d, n) => `${d.points?.[n] ? `<ol>${items(d.points[n])}</ol>` : ''}
  ${d.raw?.[n] ? `${message(d.raw[n].text)}${bullets(d.raw[n].notes)}` : ''}
  ${d.code?.[n] ? `<div class="block code"><div class="codebar"><span>${esc(d.code[n].lang)}</span><button data-copy>Copy</button></div><pre><code>${esc(d.code[n].src)}</code></pre></div>` : ''}
  ${d.cards?.[n] ? `<figure class="card"><div class="flow plain">${d.cards[n].rows.map(([big, name, text]) => `<div><b>${rich(big)}</b><br><strong>${rich(name)}</strong><small>${rich(text)}</small></div>`).join('')}</div><figcaption>${rich(d.cards[n].read)}</figcaption></figure>` : ''}
  ${d.seq?.at === n ? diagram(d.seq) : ''}`;
const tryIt = m => !m ? '' : `${m.how ? `<div class="block try code"><h4>Try it now</h4><p>${rich(m.how)}</p>
  ${m.code ? `<div class="codebar"><span>${esc(m.lang)}</span><button data-copy>Copy</button></div><pre><code>${esc(m.code)}</code></pre>` : ''}
  ${m.out ? `<p class="muted">You should see:</p><pre class="result">${esc(m.out)}</pre>` : ''}<p>${rich(m.see)}</p></div>` : ''}
  ${m.trade ? `<p><b>Trade-off:</b> ${rich(m.trade)}</p>` : ''}`;
const bullets = list => `<ul>${items(list)}</ul>`;

// The ten numbered sections of a guide. The outline is built from the same list.
// 150 words a minute is a calm speaking pace.
const spoken = (say, [more, ...questions]) => `<div class="block good"><p class="muted">About ${Math.round((say + ' ' + more).split(/\s+/).length / 150 * 12) * 5} seconds at a calm pace. Use your own words, not these.</p><p>${rich(say)}</p><p>${rich(more)}</p></div>
  <h3>Likely follow-up questions</h3>${questions.map(([q, a]) => `<details><summary>${rich(q)}</summary><p>${rich(a)}</p></details>`).join('')}`;

const sections = (g, e) => [
  ['The question in plain English', `<div class="card"><ol>${items(e.ask)}</ol></div>
    <div class="block staff"><h4>What a hiring team expects</h4><p>${rich(e.expects)}</p></div>`],
  ['Words you need first', `<p>Read these in order the first time, because later words lean on earlier ones. Come back when one slips.</p>
    <dl class="words">${g.words.map(([w, d]) => `<div><dt>${rich(w)}</dt><dd>${rich(d)}</dd></div>`).join('')}</dl>`],
  ['The big picture', `<div class="block like"><h4>Everyday analogy: ${rich(e.like[0])}</h4><p>${rich(e.like[1])}</p>
    <ul>${e.like[2].map(([a, b]) => `<li><b>${rich(a)}</b> ${rich(b)}</li>`).join('')}</ul></div>
    <figure class="card"><div class="flow${e.plain ? ' plain' : ''}">${g.flow.map((x, i) => `<div>${e.plain ? '' : `<b>${i + 1}</b> `}${rich(x)}${e.who ? `<small>${rich(e.who[i])}</small>` : ''}</div>`).join('')}</div>
    <figcaption>${rich(e.read)}</figcaption></figure>`],
  ['Step-by-step explanation', g.explain.map(p => `<p>${rich(p)}</p>`).join('')
    + e.steps.map(([h, what, why, parts], i) => `<h3>Step ${i + 1}: ${rich(h)}</h3>
      <p><b>What:</b> ${rich(what)} <b>Why:</b> ${rich(why)}</p>
      ${parts ? `<figure class="card parts">${parts.map(([text, label, note]) => `<div><code>${esc(text)}</code><b>${rich(label)}</b><small>${rich(note)}</small></div>`).join('')}</figure>` : ''}${stepDetail(e.detail, i + 1)}${e.tables.filter(t => t.at === i + 1).map(table).join('')}${tryIt(e.more[i + 1])}`).join('')
    + `<div class="card"><p><b>What this gives you:</b> ${rich(e.detail.gives)}</p><p><b>What it does not:</b> ${rich(e.detail.not)}</p></div>`],
  ['Going deeper: the staff-level view', deeper(e)],
  ['Code walkthrough and live demo', `${walkthrough(g, e)}<div class="card"><h3>Live demo</h3><div id="demo"></div></div>
    ${e.demos.map((d, i) => `<div class="card"><h3>${esc(d.title)}</h3><div id="demo${i + 1}"></div><p class="muted">${rich(d.read)}</p></div>`).join('')}
    <h3>Try it yourself</h3><p>Do these without looking back. Write your answer down before you open ours.</p>
    ${e.exercises.map(([title, task, hint, answer], i) => `<div class="exercise"><h4>Exercise ${i + 1}: ${rich(title)}</h4><p><b>Task:</b> ${rich(task)}</p>
      <details><summary>Show a hint</summary><p>${rich(hint)}</p></details><details><summary>Show the answer</summary><p>${rich(answer)}</p></details></div>`).join('')}`],
  ['Common mistakes and misconceptions', `${e.myths.map(([myth, truth]) => `<div class="myth"><p><b>Myth:</b> ${rich(myth)}</p><p><b>Reality:</b> ${rich(truth)}</p></div>`).join('')}<h3>Mistakes to avoid</h3>${bullets(g.mistakes)}`],
  ['Saying it in the interview', spoken(g.say, e.follow)],
  ['Check your understanding', `<p>Answer in your head first, then open it. If you were wrong, read that step again.</p><p><button data-answers>Show all answers</button></p>
    ${[...g.check, ...e.quiz].map(([q, a], i) => `<details class="quiz"><summary><b class="q-num">Q${i + 1}</b> ${rich(q)}</summary><h4>Answer</h4><p>${rich(a)}</p></details>`).join('')}`],
  ['Key takeaways', `<div class="block good keys">${bullets([...e.keys, ...e.moreKeys])}<p><b>The one rule to remember:</b> ${rich(e.rule)}</p></div>
    <div class="block good"><h4>Keep learning</h4><p><b>Related guides</b></p><ul>${e.deeper.next.map(id => GUIDES.find(x => x.id === id)).map(x => `<li><a href="#/guide/${x.id}">${rich(x.title)}</a> <span class="tag ${x.level}">${x.level}</span></li>`).join('')}</ul><p><a href="#/concepts">Browse all guides by concept</a></p></div>`]
];

function guide(id) {
  const stub = GUIDES.find(x => x.id === id);
  if (!stub) return notFound();
  const g = GUIDE_CACHE[id];
  if (!g) return `<p class="muted">Loading guide…</p>`;
  const ordered = TRACKS.flatMap(guidesIn);
  const at = ordered.findIndex(x => x.id === id);
  const prev = ordered[at - 1], next = ordered[at + 1];
  const t = TRACKS.find(x => x.id === g.track);
  const e = extras(g);
  const parts = sections(g, e);
  const words = parts.map(p => p[1]).join(' ').replace(/<[^>]+>/g, ' ').split(/\s+/).length;
  return `<div class="portal guide"><aside aria-label="On this page"><small>On this page</small>
    ${parts.map(([h], i) => `<button data-jump="${i + 1}">${h}</button>`).join('')}</aside><article>
  <p class="muted"><a href="#/guides">Guides</a> / <a href="#/track/${t.id}">${esc(t.name)}</a> / ${esc(g.id)}</p>
  <p><span class="tag ${g.level}">${g.level}</span><span class="tag">About ${Math.ceil(words / 200)} min read</span>${g.concepts.map(c => `<a class="tag" href="#/concepts">${esc(c)}</a>`).join('')}</p>
  <h1>${rich(g.title)}</h1>
  <p class="muted">${rich(e.goal)}</p>
  ${parts.map(([h, body], i) => `<section id="s${i + 1}"><h2><span class="num">${i + 1}</span>${h}</h2>${body}</section>`).join('')}
  <h2>My notes</h2><textarea id="notes" data-id="${g.id}" aria-label="My notes">${esc(store.get('notes:' + g.id))}</textarea>
  <p><button id="done" data-id="${g.id}">${store.get('done:' + g.id) ? '✅ Finished (undo)' : 'Mark as finished'}</button></p>
  <nav class="pager" aria-label="More guides">${prev ? `<a href="#/guide/${prev.id}"><small>Previous</small>${rich(prev.title)}</a>` : ''}${next ? `<a class="next" href="#/guide/${next.id}"><small>Next</small>${rich(next.title)}</a>` : ''}</nav></article></div>`;
}

// Mark the section being read: the last one whose top has passed under the header.
function markSection() {
  const all = [...document.querySelectorAll('article section')];
  if (!all.length) return;
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const now = atEnd ? all.at(-1) : all.filter(x => x.getBoundingClientRect().top < 170).at(-1) || all[0];
  document.querySelectorAll('[data-jump]').forEach(b => {
    if ('s' + b.dataset.jump === now.id) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', markSection, { passive: true });

function mountDemo(demo, name = 'demo') {
  const box = document.getElementById(name);
  const [target, choices] = demo.presets || ['', []];
  box.innerHTML = choices.map(([label, value]) => `<button data-preset="${esc(value)}">${rich(label)}</button> `).join('') + demo.controls.map(c => {
    const id = name + '-' + c.id;
    let input;
    if (c.options) input = `<select id="${id}">${c.options.map(o => `<option value="${esc(o)}">${plain(o)}</option>`).join('')}</select>`;
    else if (c.text !== undefined) input = `<input id="${id}" type="text" value="${esc(c.text)}">`;
    else input = `<input id="${id}" type="range" min="${c.min}" max="${c.max}" step="${c.step || 1}" value="${c.value}"><output></output>`;
    return `<div class="control"><label for="${id}">${rich(c.label)}</label>${input}</div>`;
  }).join('') + '<div class="out" aria-live="polite"></div>';

  const run = () => {
    const values = {};
    demo.controls.forEach(c => {
      const el = document.getElementById(name + '-' + c.id);
      values[c.id] = el.type === 'range' ? Number(el.value) : el.value;
      if (el.type === 'range') el.nextElementSibling.textContent = el.value;
    });
    box.querySelector('.out').innerHTML = demo.run(values);
  };
  box.addEventListener('input', run);
  box.addEventListener('click', e => {
    if (e.target.dataset.preset === undefined) return;
    const control = document.getElementById(name + '-' + target);
    if (!control) return;
    control.value = e.target.dataset.preset;
    run();
  });
  run();
}

// Portal: every question in one list. A question is a guide, a [question, answer] pair, or a bare question.
let _questionsCache = null;
const questions = () => {
  if (_questionsCache) return _questionsCache;
  _questionsCache = TRACKS.flatMap(t => [
    ...guidesIn(t).map(g => ({ track: t, q: g.title, a: g.say, level: g.level, guide: g.id, tags: g.concepts, code: { lang: g.track === 'css' || g.track === 'styling' ? 'css' : 'example', src: g.code }, _search: g.searchText })),
    ...t.next.map(n => Array.isArray(n) ? { track: t, q: n[0], a: n[1], level: 'Easy' } : { track: t, q: n, level: LEVELS[n] })
  ]).map(x => {
    const full = ANSWERS[x.guide || x.q];
    const c = CODE[x.guide || x.q];
    const merged = { ...x, full, ...(c && { code: c, tags: c.tags }) };
    if (!merged._search) {
      merged._search = [merged.q, merged.a, merged.track.name, merged.code?.src, ...(merged.tags || []).map(t => '#' + t), ...Object.values(merged.full || {}).flat()].join(' ').toLowerCase();
    }
    return merged;
  });
  return _questionsCache;
};
const items = list => list.map(i => `<li>${rich(i)}</li>`).join('');
const card = (x, step) => `<details class="q"><summary>${step !== undefined ? `<span class="tag step">${step}</span>` : ''}<span class="tag">${esc(x.track.name)}</span>${x.level ? `<span class="tag ${x.level}">${x.level}</span>` : ''}
  <b class="name">${rich(x.q)}</b></summary>
  ${x.full ? `<div class="block"><h4>Question</h4><ol>${items(x.full.ask)}</ol></div>` : ''}
  ${x.guide ? `<a class="block open" href="#/guide/${x.guide}"><b>Open the study guide →</b> <small>Diagram, live demo and check questions</small></a>` : ''}
  ${x.a ? `<div class="block good"><h4>Good answer</h4><p>${rich(x.a)}</p>${x.full?.good ? `<ul>${items(x.full.good)}</ul>` : ''}</div>`
    : '<p class="muted">No answer written yet. Try it yourself first.</p>'}
  ${x.full ? `<div class="block staff"><h4>Staff-level answer <span class="tag">What seniors add</span></h4><ul>${items(x.full.staff)}</ul></div>` : ''}
  ${x.code ? `<div class="block code"><h4>Code implementation</h4><div class="codebar"><span>${esc(x.code.lang)}</span><button data-copy>Copy</button></div><pre><code>${esc(x.code.src)}</code></pre></div>` : ''}
  ${x.tags ? `<p class="hash">${x.tags.map(t => '#' + esc(t.replace(/ /g, '-'))).join(' ')}</p>` : ''}</details>`;

function portalList(id, query = '') {
  const all = questions();
  const hit = all.filter(x => (!id || x.track.id === id) && (!query || x._search.includes(query)));
  document.getElementById('count').textContent = `${hit.length} of ${all.length}`;
  return `<p class="muted">${plural(hit.length, 'question')}</p>${hit.map(x => card(x)).join('') || '<p>No matches.</p>'}`;
}

function portal(id) {
  const t = TRACKS.find(x => x.id === id);
  if (id && !t) return notFound();
  const all = questions();
  const item = (href, name, n, on) => `<a href="${href}"${on ? ' aria-current="page"' : ''}>${esc(name)}<span>${n}</span></a>`;
  return `<aside aria-label="Categories">${document.querySelector('.bar .brand').outerHTML}
    ${item('#/', 'All questions', all.length, !id)}<small>Categories</small>
    <div class="cats">${TRACKS.map(x => item('#/portal/' + x.id, x.name, all.filter(q => q.track === x).length, x === t)).join('')}</div>
    <a class="to-guides" href="#/guides"><b>Beginner study guides</b><span>Topics, question counts and difficulty</span></a>
    <p class="loaded"><b>${all.length}</b> questions loaded<br>Press <kbd>/</kbd> to search · <kbd>Esc</kbd> to clear</p></aside>
  <section><h1>${t ? esc(t.name) : 'All questions'}</h1><div id="list">${portalList(id)}</div></section>`;
}

function concepts() {
  const all = questions();
  // A question without a guide opens in the question list: #/portal/<track>/<its place in that track>.
  const href = x => x.guide ? '#/guide/' + x.guide : `#/portal/${x.track.id}/${all.filter(y => y.track === x.track).indexOf(x)}`;
  const line = x => `<li><a href="${href(x)}">${rich(x.q)}</a> <span class="tag ${x.level}">${x.level}</span><span class="tag">${esc(x.track.name)}</span>${x.guide ? '<span class="tag full">Full guide</span>' : ''}</li>`;
  return `<h1>Browse by concept</h1>
  <p class="muted">The same idea comes up in several topics. Pick a concept to see every question about it, in topic order.</p>
  <div class="concepts">${CONCEPTS.map(([name, tracks, titles]) => {
    const list = all.filter(x => tracks.includes(x.track.id) || titles.test(x.q));
    return `<h2>${esc(name)} <small>${list.length}</small></h2><ul>${list.map(line).join('')}</ul>`;
  }).join('')}</div>`;
}

function results(q) {
  const hit = GUIDES.filter(g => (g.searchText || JSON.stringify([g.title, g.concepts, g.say]).toLowerCase()).includes(q));
  return `<h1>${hit.length} result${hit.length === 1 ? '' : 's'}</h1><div class="grid">${hit.map(g => link(g)).join('')}</div>`;
}

const notFound = () => '<h1>Page not found</h1><p><a href="#/">Back to all questions</a></p>';
let _routeToken = 0;

function route() {
  const token = ++_routeToken;
  const [, page = '', id = '', place] = location.hash.split('/');
  const pages = { '': portal, guides: guidesHome, track, guide, concepts, portal };
  document.body.classList.toggle('home', page === '' || page === 'portal');
  document.body.classList.toggle('wide', page === 'guide');
  if (page === 'guide' && GUIDES.find(x => x.id === id) && !GUIDE_CACHE[id]) {
    app.innerHTML = `<div class="card"><p class="muted">Loading guide…</p></div>`;
    loadGuide(id).then(() => {
      if (token !== _routeToken) return;
      renderGuidePage(id);
    }).catch(err => {
      if (token !== _routeToken) return;
      app.innerHTML = `<div class="card"><h1>Could not load guide</h1><p>${esc(err.message)}</p><p class="muted">Try a hard refresh (Cmd+Shift+R) or open in Chrome/via <code>python3 -m http.server 4173</code>.</p><p><a href="#/guides">← Back to study guides</a></p></div>`;
    });
    return;
  }
  if (page === 'guide' && GUIDE_CACHE[id]) {
    renderGuidePage(id);
    return;
  }
  app.innerHTML = (pages[page] || notFound)(id);
  window.scrollTo(0, 0);
  const asked = page === 'portal' && place && document.querySelectorAll('#list details')[place];
  if (asked) { asked.open = true; asked.scrollIntoView({ block: 'center' }); }
  markSection();
}

function renderGuidePage(id) {
  app.innerHTML = guide(id);
  const g = GUIDE_CACHE[id];
  if (g) [g.demo, ...(g.demos || [])].forEach((d, i) => mountDemo(d, i ? 'demo' + i : 'demo'));
  window.scrollTo(0, 0);
  markSection();
}

app.addEventListener('input', e => {
  if (e.target.id === 'notes') store.set('notes:' + e.target.dataset.id, e.target.value);
});
app.addEventListener('click', e => {
  if (e.target.dataset.answers !== undefined) {
    const all = [...document.querySelectorAll('.quiz')], open = all.some(d => !d.open);
    all.forEach(d => { d.open = open; });
  }
  if (e.target.dataset.jump) document.getElementById('s' + e.target.dataset.jump).scrollIntoView();
  if (e.target.dataset.copy !== undefined) {
    const code = e.target.closest('.code').querySelector('code');
    const say = text => { e.target.textContent = text; setTimeout(() => { e.target.textContent = 'Copy'; }, 1500); };
    Promise.resolve().then(() => navigator.clipboard.writeText(code.textContent)).then(() => say('Copied'), () => {
      getSelection().selectAllChildren(code); // clipboard blocked: select it so the reader can copy
      say('Selected');
    });
  }
  if (e.target.id !== 'done') return;
  const key = 'done:' + e.target.dataset.id;
  store.set(key, store.get(key) ? '' : '1');
  e.target.textContent = store.get(key) ? '✅ Finished (undo)' : 'Mark as finished';
});
app.addEventListener('toggle', () => {
  const button = document.querySelector('[data-answers]');
  if (button) button.textContent = document.querySelector('.quiz:not([open])') ? 'Show all answers' : 'Hide all answers';
}, true);
document.querySelector('.tools').addEventListener('click', e => {
  if (e.target.dataset.open !== undefined) document.querySelectorAll('#list details').forEach(d => { d.open = !!e.target.dataset.open; });
});
let _searchTimer;
document.getElementById('search').addEventListener('input', e => {
  clearTimeout(_searchTimer);
  const q = e.target.value.trim().toLowerCase();
  _searchTimer = setTimeout(() => {
    const list = document.getElementById('list');
    if (list) list.innerHTML = portalList(location.hash.split('/')[2], q);
    else if (q) app.innerHTML = results(q); else route();
  }, 60);
});
document.addEventListener('keydown', e => {
  const box = document.getElementById('search');
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { e.preventDefault(); box.focus(); }
  if (e.key === 'Escape' && e.target === box) { box.value = ''; box.dispatchEvent(new Event('input')); }
});
window.addEventListener('hashchange', () => { document.getElementById('search').value = ''; route(); });
route();
