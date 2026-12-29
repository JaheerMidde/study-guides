// The practice box of coding guides: a timer, hints one at a time, and a score sheet.
// render3.js draws the box, and this file fills it in the app. Static pages keep the hints and a link.
const SCORE = [
  ['It works', 'Everything on the list above does what it should.'],
  ['State', 'Only what cannot be calculated is stored, and nothing is stored twice.'],
  ['Keyboard', 'Everything works without a mouse, and the focus never gets lost.'],
  ['Edge cases', 'Empty, wrong, late and failed: each case has an answer.'],
  ['Spoken', 'You said out loud what you do, why, and what it costs.']
];
// Mock rounds with `build.kind: 'talk'` are spoken, so they are scored differently.
const TALK_SCORE = [
  ['Right', 'Your answers were correct, and you said openly what you did not know.'],
  ['Clear', 'The point came first, then a reason or an example, then you stopped.'],
  ['Words', 'You used the technical terms, and could explain each of them.'],
  ['Depth', 'You named causes, limits and prices, and had an answer to "Why?".'],
  ['Time', 'Every part got its turn, and nothing took twice as long as planned.']
];
const MARKS = ['No', 'Partly', 'Yes'];

const practiceBox = (g, minutes = parseInt(g.build.time, 10)) => `<div class="card practice"><h3>Practise against the clock</h3>
  <p>${g.build.kind === 'talk'
    ? 'Start the clock, and go to the steps below. Read each question, answer it aloud, and only then open the model answer. Fill in the score sheet at the end.'
    : 'Read the list above, start the clock, and build it in an empty project or an online editor. Talk while you work, as you would with an interviewer. Read the steps of this guide afterwards.'}</p>
  <div data-practice="${g.id}" data-minutes="${minutes}"${g.build.kind === 'talk' ? ' data-kind="talk"' : ''}></div>
  ${g.build.hints ? `<p><b>${g.build.kind === 'talk' ? 'Before you start, or when you are stuck:' : 'Stuck for more than five minutes?'}</b> Open one hint, and go on alone.</p>
  ${g.build.hints.map((h, i) => `<details class="qa"><summary>Hint ${i + 1} of ${g.build.hints.length}</summary><p>${rich(h)}</p></details>`).join('')}` : ''}</div>`;

// 'score:<id>' holds "<five marks from 0 to 2>:<minutes>:<date>", for example "22120:41:2026-12-29".
const scoreOf = id => {
  const m = store.get('score:' + id).match(/^([0-2]{5}):(\d+):(\d{4}-\d\d-\d\d)$/);
  return m && { marks: [...m[1]].map(Number), minutes: Number(m[2]), date: m[3] };
};
const total = marks => marks.reduce((a, b) => a + b, 0);

function mountPractice(root) {
  if (!root || root.firstChild) return;
  const { el, put } = Guide, id = root.dataset.practice, limit = Number(root.dataset.minutes) * 6e4;
  const talk = root.dataset.kind === 'talk', rows = talk ? TALK_SCORE : SCORE;
  let banked = 0, startedAt = null, timer, said = '';
  const time = () => banked + (startedAt === null ? 0 : Date.now() - startedAt);
  const clock = el('b', { class: 'practice-clock' });
  const news = el('p', { class: 'muted', role: 'status' });
  const last = el('p', { class: 'muted' });
  const start = el('button', { type: 'button', onclick: toggle }), again = el('button', { type: 'button', onclick: reset }, 'Reset');
  const two = n => String(n).padStart(2, '0');

  function draw() {
    if (!root.isConnected) return clearInterval(timer);
    const left = limit - time(), s = Math.ceil(Math.abs(left) / 1000);
    clock.textContent = `${left < 0 ? '+' : ''}${two(Math.floor(s / 60))}:${two(s % 60)}`;
    clock.classList.toggle('over', left < 0);
    start.textContent = startedAt === null ? (banked ? 'Go on' : 'Start the clock') : 'Pause';
    // Only the moments that matter are announced, not every second.
    const say = left < 0 ? 'The time is over. Finish the line you are on, then fill in the score sheet.'
      : left <= limit / 6 ? (talk ? 'Little time left. Come to the end of your answer, and keep some minutes for your questions.' : 'Little time left. Make sure that what you have works, and say what is still missing.')
      : left <= limit / 2 ? (talk ? 'Half of the time is over. Compare with the plan of the round.' : 'Half of the time is over. The main case should work by now.')
      : banked || startedAt !== null ? (talk ? 'Answer aloud, as if somebody sat in front of you.' : 'Say your plan out loud before you write the first line.') : '';
    if (say !== said) news.textContent = said = say;
  }
  function toggle() {
    if (startedAt === null) { startedAt = Date.now(); timer = setInterval(draw, 500); }
    else { banked = time(); startedAt = null; clearInterval(timer); }
    draw();
  }
  function reset() { clearInterval(timer); banked = 0; startedAt = null; draw(); }
  function drawLast() {
    const s = scoreOf(id);
    last.textContent = s ? `Your last try: ${total(s.marks)} of 10${s.minutes ? ` in ${s.minutes} minutes` : ''}, on ${s.date}.` : '';
  }
  const sheet = el('form', { onsubmit(e) {
    e.preventDefault();
    const marks = rows.map((_, i) => new FormData(sheet).get('mark' + i)), sum = total(marks.map(Number));
    if (startedAt !== null) toggle();
    const d = new Date(), date = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
    const ok = store.set('score:' + id, `${marks.join('')}:${Math.round(time() / 6e4)}:${date}`);
    drawLast();
    result.textContent = `${sum} of 10. ${sum >= 8 ? 'This would pass most rounds.' : sum >= 5 ? 'Good start. Read the steps for the rows with "No" or "Partly", then try again in a few days.' : 'Read the guide first, and build it again tomorrow without looking.'}${ok ? '' : ' It could not be saved, because this browser blocks storage.'}`;
  } }, rows.map(([name, what], i) => el('fieldset', { class: 'practice-row' }, el('legend', {}, el('b', {}, name), ' ' + what),
    MARKS.map((m, v) => el('label', {}, el('input', { type: 'radio', name: 'mark' + i, value: String(v), required: true }), ' ' + m)))),
  el('button', { type: 'submit' }, 'Save my score'));
  const result = el('p', { role: 'status' });
  put(root, el('p', { class: 'practice-bar' }, clock, start, again), news,
    el('details', { class: 'qa' }, el('summary', {}, 'Score sheet: how did it go?'), sheet, result), last);
  draw();
  drawLast();
}
