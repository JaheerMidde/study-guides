// Renders guides written to schema 3: the same ten sections in the same order as schema 2
// (render2.js), but told for somebody who is new to frontend: few words upfront, small steps,
// an explanation for each line of code, and questions on the way.
// Shares its helpers (v2block, v2demo, guideLink, …) with render2.js.
//
// Field reference (all text fields accept the inline marks rich() knows):
//   build      { time, needs: [string], hints: [string] }   coding guides only: practice.js adds a timer and a score sheet
//   goal       string                      one or two sentences: what you can do afterwards
//   ask        [string]                    1. the question, in parts
//   plain      string                      the same question in everyday words
//   start      { know: string, need: string }   what we take for granted, and what you need
//   words      [[term, meaning]]           2. short meanings. Each word comes back in the steps
//   big        [block]                     3. the big picture. Direct explanation: no stories, no analogies
//   lesson     [{ title, body: [block] }]  4. the steps, one small idea each
//   after      [block]                     optional, below the last step
//   deeper     [{ title, body: [block] }]  5. what a senior would add. Skipped on a first read
//   walk       [block]                     6. the whole code, and things to try
//   mistakes   [{ wrong, right }]          7.
//   say        [string]                    8. the spoken answer
//   follow     [[q, a]]
//   quiz       [[question, answer]]        9.
//   takeaways  [string]                    10.
//   figures, steppers, demos               as in schema 2. A viewBox up to 400 wide fits a phone
//   prereqs, related, sources, verified, concepts, portal, staff: as in schema 2
//
// A block is anything render2.js knows, or one of:
//   { word: [term, meaning] }              a word from section 2 again, exactly where it is needed
//   { lines: { title, lang, rows: [[code, meaning]] } }   code with an explanation for each line
//   { think: { q, a } }                    stop, guess, then open the answer
//   { play: { id, title, task, html | js, run, solution, height } }   code to change, with the result below it
//   { demo: index }                        one of g.demos, in its place in the lesson

const fitsPhone = viewBox => Number(viewBox.split(' ')[2]) <= 400;

// Two kinds of play: HTML and CSS show their result while you type. Code with scripts
// (js: plain JavaScript, or html with run: true) waits for the Run button, so that the
// reader can guess first and half-typed code never runs. Its frame may run scripts, but
// has an origin of its own: it cannot reach this page, its storage or its cookies.
function v3play(g, p) {
  const id = `play-${v2id(g, p.id)}`, code = p.js ?? p.html, kind = p.js !== undefined ? 'js' : p.run ? 'run' : 'live';
  return `<div class="play" data-play="${kind}" id="${id}"${p.solution ? ` data-solution="${esc(p.solution)}"` : ''}>
  <h3>${rich(p.title)}</h3><p>${rich(p.task)}</p>
  <label for="${id}-code">Your code</label>
  <textarea id="${id}-code" spellcheck="false" autocapitalize="off" autocomplete="off" rows="${code.split('\n').length + 1}">${esc(code)}</textarea>
  <div class="play-buttons"></div>
  <p class="play-label" id="${id}-label">${kind === 'js' ? 'Output' : 'What the browser shows'}</p>
  <iframe title="Result of your code" aria-describedby="${id}-label" sandbox="${kind === 'live' ? '' : kind === 'run' ? 'allow-scripts allow-forms' : 'allow-scripts'}"${p.height || kind === 'js' ? ` style="height:${p.height || 130}px"` : ''} srcdoc="${kind === 'live' ? esc(code) : 'Press Run.'}"></iframe></div>`;
}

function v3block(g, b) {
  if (b.word) return `<div class="new-word"><p><b>${rich(b.word[0])}:</b> ${rich(b.word[1])}</p></div>`;
  if (b.think) return `<div class="think"><p><b>Stop and think.</b> ${rich(b.think.q)}</p><details class="qa"><summary>Show the answer</summary><p>${rich(b.think.a)}</p></details></div>`;
  if (b.lines) return `<div class="lines-box">${b.lines.title ? `<p class="lines-title">${rich(b.lines.title)}</p>` : ''}<dl class="by-line">${b.lines.rows.map(([code, what]) => `<div><dt><code>${highlight.paint(code, b.lines.lang)}</code></dt><dd>${rich(what)}</dd></div>`).join('')}</dl></div>`;
  if (b.play) return v3play(g, b.play);
  if (b.demo !== undefined) return v2demo(g, g.demos[b.demo], b.demo);
  const html = v2block(g, b), drawing = b.figure ? g.figures.find(f => f.id === b.figure) : b.stepper ? g.steppers.find(s => s.id === b.stepper) : null;
  return drawing && fitsPhone(drawing.viewBox) ? html.replace('class="dg"', 'class="dg dg-fit"') : html;
}
const v3blocks = (g, list) => (list || []).map(b => v3block(g, b)).join('');

function sections3(g) {
  const s = [], prereqs = g.prereqs || [];
  const spoken = g.say.join(' ').split(/\s+/).length;
  s.push(['The question in plain English', `<div class="card question-box"><ol class="steps">${items(g.ask)}</ol></div>${g.build ? `
    ${g.build.kind === 'talk' ? `<h3>What this round asks of you</h3><ul>${items(g.build.needs)}</ul><p>The whole round takes about ${esc(g.build.time)}.</p>` : `<h3>What you should build</h3><ul>${items(g.build.needs)}</ul><p>In an interview you have about ${esc(g.build.time)} for this. When you do it for the first time, take as long as you like.</p>`}${practiceBox(g)}` : ''}
    <p>In everyday words: <em>${rich(quoteWrap(g.plain))}</em></p>
    <div class="callout callout-tip"><h4>Before you start</h4><p>${rich(g.start.know)}</p><p>${rich(g.start.need)}</p>${prereqs.length ? `<p>It helps to read ${prereqs.map(([id]) => guideLink(id).replace(/ <span.*$/, '')).join(' and ')} first.</p>` : ''}</div>`]);
  s.push(['Words you need first', `<p>Just read them once. You do not have to remember them, because each one comes back in the steps below.</p>
    <dl class="words glossary">${g.words.map(([w, d]) => `<div><dt>${rich(w)}</dt><dd>${rich(d)}</dd></div>`).join('')}</dl>`]);
  s.push(['The big picture', v3blocks(g, g.big)]);
  s.push(['Step-by-step explanation', `${g.lesson.map((st, i) => `<h3>Step ${i + 1}: ${rich(st.title)}</h3>${v3blocks(g, st.body)}`).join('')}${v3blocks(g, g.after)}`]);
  s.push(['Going deeper', `<p>You can skip this part the first time. Come back when the steps above feel easy.</p>
    ${g.deeper.map(d => `<h3>${rich(d.title)}</h3>${v3blocks(g, d.body)}`).join('')}`]);
  s.push(['Code walkthrough and live demo', v3blocks(g, g.walk)]);
  s.push(['Common mistakes and misconceptions', g.mistakes.map(m => `<div class="pair callout callout-bad"><p><span class="wrong">Wrong</span> ${rich(m.wrong)}</p><p><span class="right">Right</span> ${rich(m.right)}</p></div>`).join('')]);
  s.push(['Saying it in the interview', `<div class="script callout callout-interview"><h4>Say this out loud</h4><p class="muted">About ${Math.round(spoken / 150 * 12) * 5} seconds at a calm pace. Use your own words, not these.</p>${g.say.map(p => `<p>${rich(quoteWrap(p))}</p>`).join('')}</div>
    <h3>Likely follow-up questions</h3>${g.follow.map(([q, a]) => `<details class="qa"><summary>${rich(q)}</summary><p>${rich(a)}</p></details>`).join('')}`]);
  s.push(['Check your understanding', `${quizBox(g)}<p>Answer in your head first, then open it. If one is wrong, that is normal. Go back to that step and read it once more.</p><p><button data-answers>Show all answers</button></p>
    ${g.quiz.map(([q, a], i) => `<details class="quiz"><summary><b class="q-num">Q${i + 1}</b> ${rich(q)}</summary><h4>Answer</h4><p>${rich(a)}</p></details>`).join('')}`]);
  s.push(['Key takeaways', `<div class="callout callout-tip keys"><ul>${items(g.takeaways)}</ul></div>
    <div class="callout callout-version"><h4>Check the source</h4><p>The facts in this guide were checked against these pages on <b>${longDate(g.verified)}</b>. If they have changed since, trust the pages:</p>
    <ul>${g.sources.map(([name, url]) => `<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${rich(name)}</a></li>`).join('')}</ul></div>
    <div class="callout callout-tip keep-learning"><h4>Keep learning</h4>
    ${g.related?.length ? `<p><b>Related guides</b></p><ul>${g.related.map(id => `<li>${guideLink(id)}</li>`).join('')}</ul>` : ''}
    ${guideConceptLinks(g)}<p><a href="#/concepts">Browse all guides by concept</a></p></div>`]);
  return s;
}
