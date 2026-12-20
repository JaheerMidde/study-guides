// Step-through diagrams and the quiz. Both are drawn from guide data.

// ---------------------------------------------------------------- Step-through
// stepper = { at, title, frames, and either
//   lanes: ['Call stack', …]                       each frame: { caption, lanes: [[items], …] }
//   boxes: { id: ['Text', column, row] }, arrows   each frame: { caption, on, gone, hide, text, arrows } }
const BOX = { w: 150, h: 58, gapX: 52, gapY: 40 };
const wrap = (text, size = 19) => {
  const lines = [''];
  for (const word of String(text).split(' ')) {
    if (lines.at(-1) && (lines.at(-1) + ' ' + word).length > size) lines.push(word);
    else lines[lines.length - 1] = (lines.at(-1) + ' ' + word).trim();
  }
  return lines;
};
function boxFrame(s, f, n) {
  const hidden = new Set(f.hide || []), on = new Set(f.on || []), gone = new Set(f.gone || []);
  const at = id => ({ x: s.boxes[id][1] * (BOX.w + BOX.gapX) + 4, y: s.boxes[id][2] * (BOX.h + BOX.gapY) + 4 });
  const cells = Object.values(s.boxes);
  const width = (Math.max(...cells.map(b => b[1])) + 1) * (BOX.w + BOX.gapX) - BOX.gapX + 8;
  const height = (Math.max(...cells.map(b => b[2])) + 1) * (BOX.h + BOX.gapY) - BOX.gapY + 8;
  const line = ([from, to, label = '']) => {
    const a = at(from), b = at(to), mid = { x: BOX.w / 2, y: BOX.h / 2 };
    const dx = b.x - a.x, dy = b.y - a.y;
    // Start and end at the edge of each box that faces the other one.
    const side = Math.abs(dx) / (BOX.w + BOX.gapX) >= Math.abs(dy) / (BOX.h + BOX.gapY) && dx;
    const x1 = a.x + mid.x + (side ? Math.sign(dx) * mid.x : 0), y1 = a.y + mid.y + (side ? 0 : Math.sign(dy) * mid.y);
    const x2 = b.x + mid.x - (side ? Math.sign(dx) * (mid.x + 6) : 0), y2 = b.y + mid.y - (side ? 0 : Math.sign(dy) * (mid.y + 6));
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#${n})"/>${label ? `<text class="label" x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 6}">${esc(label)}</text>` : ''}`;
  };
  const shown = Object.entries(s.boxes).filter(([id]) => !hidden.has(id));
  return `<div class="scroll plain" tabindex="0" role="group" aria-label="Diagram"><svg viewBox="0 0 ${width} ${height}" style="min-width:${Math.min(width, 560)}px;max-width:${width * 1.15}px" aria-hidden="true">
    <defs><marker id="${n}" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z"/></marker></defs>
    ${(f.arrows || s.arrows || []).filter(([a, b]) => !hidden.has(a) && !hidden.has(b)).map(line).join('')}
    ${shown.map(([id, [text]]) => {
      const { x, y } = at(id), lines = wrap(f.text?.[id] ?? text);
      return `<g class="box${on.has(id) ? ' on' : ''}${gone.has(id) ? ' gone' : ''}"><rect x="${x}" y="${y}" width="${BOX.w}" height="${BOX.h}" rx="9"/>${lines.map((l, i) => `<text x="${x + BOX.w / 2}" y="${y + BOX.h / 2 + 5 + (i - (lines.length - 1) / 2) * 16}">${esc(l)}</text>`).join('')}</g>`;
    }).join('')}</svg></div>`;
}
const laneFrame = (s, f) => `<div class="lanes">${s.lanes.map((name, i) => `<div><b>${rich(name)}</b>${(f.lanes[i] || []).map(x => `<span>${rich(x)}</span>`).join('') || '<em>empty</em>'}</div>`).join('')}</div>`;

const stepper = s => `<figure class="card stepper"><b>${rich(s.title)}</b>
  ${s.frames.map((f, i) => `<div class="frame"${i ? ' hidden' : ''}>${s.lanes ? laneFrame(s, f) : boxFrame(s, f, `tip-${i}`)}<p><b>${i + 1} of ${s.frames.length}.</b> ${rich(f.caption)}</p></div>`).join('')}
  <div class="controls"><button data-step="-1" disabled>Previous</button><button data-step="1">Next</button><button data-step="0" disabled>Restart</button></div>
  <p class="sr" aria-live="polite"></p></figure>`;

function moveStep(button) {
  const figure = button.closest('.stepper'), frames = [...figure.querySelectorAll('.frame')];
  const by = Number(button.dataset.step), now = frames.findIndex(f => !f.hidden);
  const next = by ? Math.min(Math.max(0, now + by), frames.length - 1) : 0;
  frames.forEach((f, i) => { f.hidden = i !== next; });
  const [back, forward, restart] = figure.querySelectorAll('[data-step]');
  back.disabled = restart.disabled = next === 0;
  forward.disabled = next === frames.length - 1;
  figure.querySelector('[aria-live]').textContent = frames[next].querySelector('p').textContent;
  // A button that just switched off would drop the keyboard focus.
  if (button.disabled) (by > 0 ? back : forward).focus();
}

// ---------------------------------------------------------------- Quiz
// runner = [{ q, code?, lang?, options: [right answer, others…], why }]. The options are shuffled on screen.
const shuffle = list => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
const quizBox = g => g.runner ? `<div class="card quiz-run" id="quiz-run"><h3>Quiz: ${g.runner.length} questions</h3><p>Choose an answer to see at once whether it is right, and why.</p><p><button data-quiz="start">Start the quiz</button></p></div>` : '';

let quiz = null;
function drawQuiz(root, focus) {
  const { list, at, picked } = quiz, total = list.length;
  const dots = `<ol class="dots" aria-label="Progress">${list.map((x, i) => `<li class="${picked[i] === undefined ? '' : picked[i] === x.options[0] ? 'right' : 'wrong'}${i === at ? ' now' : ''}"><span class="sr">Question ${i + 1}: ${picked[i] === undefined ? 'open' : picked[i] === x.options[0] ? 'right' : 'wrong'}</span></li>`).join('')}</ol>`;
  if (at === total) {
    const missed = list.filter((x, i) => picked[i] !== x.options[0]), score = total - missed.length;
    root.innerHTML = `${dots}<h3 tabindex="-1">You got ${score} of ${total}</h3>
      <p>${score === total ? 'Everything right. Come back in a few days and see if it stays.' : 'Read the ones you missed, then try only those again.'}</p>
      ${missed.map(x => `<div class="myth"><p>${rich(x.q)}</p>${x.code ? `<pre><code>${highlight.paint(x.code, x.lang || 'js')}</code></pre>` : ''}<p><b>Answer:</b> ${answer(x, x.options[0])}</p><p>${rich(x.why)}</p></div>`).join('')}
      <p>${missed.length ? '<button data-quiz="missed">Try the missed ones again</button> ' : ''}<button data-quiz="start">Start again</button></p>`;
  } else {
    const x = list[at], mine = picked[at], done = mine !== undefined;
    root.innerHTML = `${dots}<h3 tabindex="-1">Question ${at + 1} of ${total}</h3><p class="quiz-q">${rich(x.q)}</p>
      ${x.code ? `<pre tabindex="0"><code>${highlight.paint(x.code, x.lang || 'js')}</code></pre>` : ''}
      <div class="options">${quiz.order[at].map((o, i) => `<button data-pick="${i}"${done ? ' aria-disabled="true"' : ''} class="${done && o === x.options[0] ? 'right' : done && o === mine ? 'wrong' : ''}">${answer(x, o)}${done && o === x.options[0] ? ' <span>✓ right answer</span>' : done && o === mine ? ' <span>✗ your answer</span>' : ''}</button>`).join('')}</div>
      <div role="status">${done ? `<p class="verdict"><b>${mine === x.options[0] ? 'Right.' : 'Not quite.'}</b> ${rich(x.why)}</p>` : ''}</div>
      ${done ? `<p><button data-quiz="next">${at + 1 === total ? 'See your score' : 'Next question'}</button></p>` : ''}`;
  }
  if (focus) root.querySelector(focus)?.focus();
}
// Answers about printed output are shown exactly as printed.
const answer = (x, o) => x.code && !x.words ? `<code class="lines">${esc(o)}</code>` : rich(o);
function startQuiz(list) { quiz = { list, at: 0, picked: [], order: list.map(x => shuffle(x.options)) }; }
function quizClick(button, guide) {
  const root = document.getElementById('quiz-run'), { quiz: act, pick } = button.dataset;
  if (act === 'start') startQuiz(shuffle(guide.runner));
  if (act === 'missed') startQuiz(quiz.list.filter((x, i) => quiz.picked[i] !== x.options[0]));
  if (act === 'next') quiz.at++;
  if (pick !== undefined) {
    if (quiz.picked[quiz.at] !== undefined) return;
    quiz.picked[quiz.at] = quiz.order[quiz.at][pick];
  }
  drawQuiz(root, pick !== undefined ? '[data-quiz=next]' : 'h3');
}
