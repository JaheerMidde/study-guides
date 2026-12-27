// Renders guides written to schema 3: lessons for somebody who is new to frontend.
// Order on the page: the lesson, one small part at a time, then practice, a recap,
// and only at the very end what an interview adds.
// Shares its helpers (v2block, v2demo, guideLink, …) with render2.js.
//
// Field reference (all text fields accept the inline marks rich() knows):
//   goal       string                      one or two sentences: what you can do afterwards
//   start      { know: string, need: string }   what we take for granted, and what you need
//   lesson     [{ title, body: [block] }]  each part becomes a section of its own
//   practice   [block]                     one exercise that uses everything
//   words      [[term, meaning]]           a recap. Each word is explained in the lesson first
//   takeaways  [string]
//   quiz       [[question, answer]]
//   interview  { say: [string], follow: [[q, a]], deeper: [{ title, body: [block] }] }
//   figures, steppers, demos               as in schema 2. A viewBox up to 400 wide fits a phone
//   prereqs, related, sources, verified, concepts, portal, staff, ask, say: as in schema 2
//
// A block is anything render2.js knows, or one of:
//   { word: [term, meaning] }              a new word, exactly where it is needed
//   { lines: { title, lang, rows: [[code, meaning]] } }   code with an explanation for each line
//   { think: { q, a } }                    stop, guess, then open the answer
//   { mix: { wrong, right } }              a mix-up that nearly everybody has at first
//   { play: { id, title, task, html, solution } }   code to change, with the result below it
//   { demo: index }                        one of g.demos, in its place in the lesson

const fitsPhone = viewBox => Number(viewBox.split(' ')[2]) <= 400;

function v3play(g, p) {
  const id = `play-${v2id(g, p.id)}`;
  return `<div class="play" data-play id="${id}"${p.solution ? ` data-solution="${esc(p.solution)}"` : ''}>
  <h3>${rich(p.title)}</h3><p>${rich(p.task)}</p>
  <label for="${id}-code">Your code</label>
  <textarea id="${id}-code" spellcheck="false" autocapitalize="off" autocomplete="off" rows="${p.html.split('\n').length + 1}">${esc(p.html)}</textarea>
  <div class="play-buttons"></div>
  <p class="play-label" id="${id}-label">What the browser shows</p>
  <iframe title="Result of your code" aria-describedby="${id}-label" sandbox="" srcdoc="${esc(p.html)}"></iframe></div>`;
}

function v3block(g, b) {
  if (b.word) return `<div class="new-word"><p><b>New word: ${rich(b.word[0])}</b> ${rich(b.word[1])}</p></div>`;
  if (b.think) return `<div class="think"><p><b>Stop and think.</b> ${rich(b.think.q)}</p><details class="qa"><summary>Show the answer</summary><p>${rich(b.think.a)}</p></details></div>`;
  if (b.mix) return `<div class="pair callout callout-bad"><h4>Easy to mix up</h4><p><span class="wrong">Not</span> ${rich(b.mix.wrong)}</p><p><span class="right">But</span> ${rich(b.mix.right)}</p></div>`;
  if (b.lines) return `<div class="lines-box">${b.lines.title ? `<p class="lines-title">${rich(b.lines.title)}</p>` : ''}<dl class="by-line">${b.lines.rows.map(([code, what]) => `<div><dt><code>${highlight.paint(code, b.lines.lang)}</code></dt><dd>${rich(what)}</dd></div>`).join('')}</dl></div>`;
  if (b.play) return v3play(g, b.play);
  if (b.demo !== undefined) return v2demo(g, g.demos[b.demo], b.demo);
  const html = v2block(g, b), drawing = b.figure ? g.figures.find(f => f.id === b.figure) : b.stepper ? g.steppers.find(s => s.id === b.stepper) : null;
  return drawing && fitsPhone(drawing.viewBox) ? html.replace('class="dg"', 'class="dg dg-fit"') : html;
}
const v3blocks = (g, list) => (list || []).map(b => v3block(g, b)).join('');

function sections3(g) {
  const s = [];
  const first = `${g.prereqs?.length ? `<p>If you have not read ${g.prereqs.map(([id]) => guideLink(id).replace(/ <span.*$/, '')).join(' and ')} yet, start there.</p>` : ''}
    <div class="callout callout-tip"><h4>Before you start</h4><p>${rich(g.start.know)}</p><p>${rich(g.start.need)}</p></div>`;
  g.lesson.forEach((part, i) => s.push([rich(part.title), (i ? '' : first) + v3blocks(g, part.body)]));
  if (g.practice) s.push(['Now you try', v3blocks(g, g.practice)]);
  s.push(['What you know now', `<div class="callout callout-tip keys"><ul>${items(g.takeaways)}</ul></div>
    <h3>The words of this guide, in one place</h3><dl class="words glossary">${g.words.map(([w, d]) => `<div><dt>${rich(w)}</dt><dd>${rich(d)}</dd></div>`).join('')}</dl>`]);
  s.push(['Check yourself', `${quizBox(g)}<p>Answer in your head first, then open it. If one is wrong, that is normal. Go back to that part and read it once more.</p><p><button data-answers>Show all answers</button></p>
    ${g.quiz.map(([q, a], i) => `<details class="quiz"><summary><b class="q-num">Q${i + 1}</b> ${rich(q)}</summary><h4>Answer</h4><p>${rich(a)}</p></details>`).join('')}`]);
  s.push(['For interviews: skip this the first time', `<p>Come back here when the lesson above feels easy. Nothing below is needed for the next guide.</p>
    <details class="deep"><summary>How to answer the question out loud</summary>${g.interview.say.map(p => `<p>${rich(quoteWrap(p))}</p>`).join('')}</details>
    ${g.interview.deeper.map(d => `<details class="deep"><summary>Going deeper: ${rich(d.title)}</summary>${v3blocks(g, d.body)}</details>`).join('')}
    <h3>Questions that often follow</h3>${g.interview.follow.map(([q, a]) => `<details class="qa"><summary>${rich(q)}</summary><p>${rich(a)}</p></details>`).join('')}`]);
  s.push(['Where to go next', `${g.related?.length ? `<ul>${g.related.map(id => `<li>${guideLink(id)}</li>`).join('')}</ul>` : ''}
    <div class="callout callout-version"><h4>Check the source</h4><p>The facts in this guide were checked against these pages on <b>${longDate(g.verified)}</b>. If they have changed since, trust the pages:</p>
    <ul>${g.sources.map(([name, url]) => `<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${rich(name)}</a></li>`).join('')}</ul></div>
    ${guideConceptLinks(g)}<p><a href="#/concepts">Browse all guides by concept</a></p>`]);
  return s;
}
