(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const C = (x, y, r, c) => `<circle class="${c}" cx="${x}" cy="${y}" r="${r}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // A run or a call on a time line: a circle with its letter.
  const dot = (x, y, s, c) => C(x, y, 12, c) + T(x, y + 5, s, 'd-text d-mid');
  const ticks = (x, list, y, unit = '') => list.map(t => T(x(t), y, t.toLocaleString('en-GB') + unit, 'd-dim d-small d-mid')).join('');
  // Stepper: time line of the five calls, a flag for the timer, three boxes with the state.
  const sx = t => 60 + t * 0.3;
  const calls = [[0, 'a'], [200, 'b'], [400, 'c'], [1200, 'd'], [1400, 'e']];
  const fr = (now, seen, from, to, runs, state, note, k = 'd-dim') => `${L('M40 60 H700')}${ticks(sx, [0, 500, 1000, 1500, 2000], 24)}${T(700, 24, 'ms', 'd-dim d-small d-end')}
    ${calls.slice(0, seen).map(([t, s]) => dot(sx(t), 60, s, 'f-blue')).join('')}${to ? `${L(`M${sx(from)} 90 H${sx(to)}`, ' d-dash')}${C(sx(to), 90, 5, 'f-yellow')}${T(sx(to) + 12, 95, 'timer ' + to.toLocaleString('en-GB'), 'd-warn d-small')}` : ''}
    ${runs.map(([t, s]) => dot(sx(t), 122, s, 'f-green')).join('')}${T(40, 127, runs.length ? '' : 'no run yet', S)}
    ${['timer', 'lastCall', 'args'].map((n, i) => B(40 + i * 224, 150, 212, 34, i ? 'f-grey' : 'f-yellow', [n + ': ' + state[i], M])).join('')}${T(360, 210, 'now ' + now.toLocaleString('en-GB') + ' ms: ' + note, k + ' d-mid')}`;

  registerGuide('debounce-throttle-full', {
    schema: 2,
    id: 'debounce-throttle-full', track: 'js', order: 13, level: 'Medium',
    title: 'Implement debounce and throttle, with cancel, flush and leading/trailing options',
    concepts: ['javascript', 'debounce', 'throttle', 'closures'],
    verified: '2026-12-25',
    goal: 'Henrik tunes pianos and writes a note about each one on the site `tuner.example`. The note saves itself while Henrik types, and a label above the long list of appointments follows the scrolling. The first needs debounce, the second needs throttle. By the end of this guide you will be able to write **both from one design**, with leading, trailing, `maxWait`, `cancel`, `flush` and `pending`, and say what happens in the cases where most answers break: a single call, a call made inside `fn`, an error, a changed clock and a hidden tab.',
    question: ['Implement debounce and throttle, with cancel, flush and leading/trailing options.'],
    ask: [
      'Write `debounce(fn, wait, { leading, trailing, maxWait })` with **`cancel`**, **`flush`** and **`pending`**.',
      'Write `throttle(fn, wait, { leading, trailing })`. Can it **share the code**?',
      'What happens with **one single call** when both edges are on? And when both are off?',
      'How do you use it in **React**, and how do you make sure that the last words are saved?'
    ],
    plain: 'Something happens far more often than you want to react to it. Build one small machine that decides when to react, that never loses the last value, and that can be stopped or hurried from outside.',
    expects: [
      'That you see throttle as **debounce with a longest waiting time**, and not as a second algorithm.',
      'That the **latest arguments** and `this` win, and that one call never runs `fn` twice.',
      'That you **tidy up before you call `fn`**, so that errors and nested calls do no harm.',
      'That you can say when to **cancel** and when to **flush** at the end of a page.',
      'That you test it with a **pretend clock** and know where well-known libraries differ.'
    ],
    words: [
      ['Debounce', 'Run `fn` after the calls have been quiet for `wait` milliseconds.'],
      ['Throttle', 'Run `fn` at most once in each period of `wait` milliseconds while the calls go on.'],
      ['Burst', 'A group of calls with gaps shorter than `wait`.'],
      ['Leading edge', 'The first call of a burst. With `leading: true`, `fn` runs right there.'],
      ['Trailing edge', 'The end of the quiet time. With `trailing: true`, `fn` runs there with the latest values.'],
      ['`maxWait`', 'The longest time that a waiting call may be put off, however busy it is.'],
      ['Pending', 'A call has been made and `fn` has not run for it yet.'],
      ['`cancel`', 'Forget the pending call.'],
      ['`flush`', 'Run the pending call now, instead of later.'],
      ['Re-entrant call', 'A call to the debounced function from inside `fn` itself.'],
      ['Monotonic clock', 'A clock that never goes back. `performance.now()` is one, `Date.now()` is not.'],
      ['Animation frame', 'One new picture on the screen. Many screens show 60 in a second.'],
      ['Hidden tab', 'A tab that you cannot see at the moment. Browsers slow down its timers.'],
      ['Fake timers', 'A pretend clock for tests, which you move forward by hand.']
    ],
    prereqs: [['debounce', 'the basic version, built step by step from one timer'], ['closures', 'why the returned function remembers its timer'], ['this-rules', 'why the outer function must not be an arrow']],
    analogy: {
      title: 'the apprentice with the notebook',
      paras: [
        'Henrik calls out remarks while working inside a piano, and an apprentice writes them into the diary. The apprentice has one kitchen clock and two rules. Rule one: "If Henrik has been quiet for a while, write down the last remark." Rule two: "If Henrik talks and talks, write something down anyway, when the last entry is too long ago."',
        'With both rules, this is debounce with `maxWait`. Take rule one away and only the second is left: an entry in a steady rhythm for as long as Henrik talks. This is throttle. So the apprentice does not need two trainings, only **one clock, one remembered remark and two questions**. "Forget that" is `cancel`. "Write it down now, we are leaving" is `flush`. And whoever leaves the house without saying either loses the last remark.'
      ]
    },
    figures: [
      {
        id: 'rules', viewBox: '0 0 720 262', title: 'Two questions decide everything',
        desc: 'On the left, a call stores its arguments, its this value and the time. On the right, the timer wakes up. Both ask two questions. Has it been quiet, that is, is now minus lastCall at least wait? Has it waited too long, that is, is now minus lastRun at least maxWait? If one answer is yes, fn may run. Debounce asks the first question, and the second only if maxWait is set. Throttle asks only the second, with maxWait equal to wait.',
        caption: 'Debounce and throttle differ only in **which question they ask**.',
        svg: `${B(12, 20, 170, 74, 'f-blue', ['a call arrives', 'd-bold'], ['store args, this, time', S])}${B(12, 124, 170, 74, 'f-yellow', ['the timer wakes', 'd-bold'], ['nothing to store', S])}
          ${L('M182 57 H204 V161 H182')}${A('M204 57 H224')}${A('M204 161 H224')}
          ${B(232, 20, 292, 74, 'f-grey', ['quiet for long enough?', 'd-text'], ['now - lastCall &gt;= wait', M])}${B(232, 124, 292, 74, 'f-grey', ['put off for too long?', 'd-text'], ['now - lastRun &gt;= maxWait', M])}
          ${A('M524 57 L578 96', '-good')}${A('M524 161 L578 122', '-good')}${B(586, 72, 122, 74, 'f-green', ['fn may run', 'd-bold'], ['one yes is enough', S])}
          ${T(12, 228, 'debounce: the first question, and the second if maxWait is set', 'd-text')}${T(12, 250, 'throttle: only the second question, with maxWait = wait', 'd-text')}`
      },
      {
        id: 'edges', viewBox: '0 0 720 268', title: 'The same five calls, four settings',
        desc: 'A time line from 0 to 2,000 milliseconds with calls a, b, c, d and e at 0, 200, 400, 1,200 and 1,400. The wait is 500. Debounce runs at 900 with c and at 1,900 with e. Debounce with both edges runs at 0 with a, 900 with c, 1,200 with d and 1,900 with e. Throttle runs at 0 with a, 500 with c, 1,200 with d and 1,700 with e. Throttle without the leading edge runs at 500 with c and 1,700 with e.',
        caption: 'Wait 500 ms. Whatever the setting, the last value **e** always arrives as long as the trailing edge is on.',
        svg: (() => { const x = t => 210 + t * 0.235; return `${ticks(x, [0, 500, 1000, 1500, 2000], 20)}${T(12, 20, 'milliseconds', S)}${[['calls', [[0, 'a'], [200, 'b'], [400, 'c'], [1200, 'd'], [1400, 'e']], 'f-blue'], ['debounce', [[900, 'c'], [1900, 'e']], 'f-green'], ['debounce, both edges', [[0, 'a'], [900, 'c'], [1200, 'd'], [1900, 'e']], 'f-green'], ['throttle', [[0, 'a'], [500, 'c'], [1200, 'd'], [1700, 'e']], 'f-orange'], ['throttle, no leading', [[500, 'c'], [1700, 'e']], 'f-orange']].map(([n, r, k], i) => { const y = 50 + i * 48; return `${T(12, y + 5, n, 'd-text')}${L(`M190 ${y} H700`)}${r.map(([t, s]) => dot(x(t), y, s, k)).join('')}`; }).join('')}`; })()
      },
      {
        id: 'max', viewBox: '0 0 720 196', title: 'Typing without a pause',
        desc: 'A time line from 0 to 3,600 milliseconds. Eleven calls, a to k, come every 300 milliseconds from 0 to 3,000. Debounce with a wait of 500 runs once, at 3,500 with k. With maxWait 2,000 it runs at 2,000 with g and at 3,500 with k.',
        caption: 'With `maxWait: 2000`, a crash in the middle costs Henrik **about two seconds** of typing at most, not the whole note.',
        svg: (() => { const x = t => 150 + t * 0.153; return `${ticks(x, [0, 1000, 2000, 3000], 20)}${T(12, 20, 'milliseconds', S)}${T(12, 61, 'calls', 'd-text')}${L('M130 56 H708')}${'abcdefghijk'.split('').map((s, i) => dot(x(i * 300), 56, s, 'f-blue')).join('')}
          ${T(12, 111, 'only wait 500', 'd-text')}${L('M130 106 H708')}${dot(x(3500), 106, 'k', 'f-red')}${T(x(1500), 100, 'nothing is saved for 3.5 seconds', 'd-bad d-mid')}
          ${T(12, 161, 'maxWait 2000', 'd-text')}${L('M130 156 H708')}${dot(x(2000), 156, 'g', 'f-green')}${dot(x(3500), 156, 'k', 'f-green')}`; })()
      },
      {
        id: 'gap', viewBox: '0 0 720 196', title: 'A gap of 11 milliseconds',
        desc: 'A time line from 0 to 250 milliseconds with calls a, b and c at 0, 10 and 111. The wait of the throttle is 100. In lodash the function runs at 0 with a, at 100 with b and at 111 with c, so the last two runs are only 11 milliseconds apart. The version of this guide runs at 0, 100 and 200.',
        caption: 'Same calls, wait 100 ms. The question "was it quiet?" lets lodash run **again after 11 ms**.',
        svg: (() => { const x = t => 170 + t * 2.1; return `${ticks(x, [0, 50, 100, 150, 200, 250], 20)}${T(12, 20, 'milliseconds', S)}${[['calls', [[0, 'a'], [10, 'b'], [111, 'c']], 'f-blue'], ['lodash throttle', [[0, 'a'], [100, 'b'], [111, 'c']], 'f-red'], ['this guide', [[0, 'a'], [100, 'b'], [200, 'c']], 'f-green']].map(([n, r, k], i) => { const y = 56 + i * 50; return `${T(12, y + 5, n, 'd-text')}${L(`M150 ${y} H708`)}${r.map(([t, s]) => dot(x(t), y, s, k)).join('')}`; }).join('')}`; })()
      },
      {
        id: 'clock', viewBox: '0 0 720 214', title: 'Somebody sets the clock back by one hour',
        desc: 'Two calls at 0 and 100 milliseconds with a wait of 500, and at 200 the clock of the computer goes back by one hour. Three rows. Code that compares Date.now without a check waits one more hour, until 3,600,600. lodash notices that time went backwards and runs at 500, a little early. Code with performance.now runs at 600, as planned.',
        caption: 'Measure gaps with `performance.now()`. The clock on the wall **may jump**.',
        svg: `${B(12, 14, 696, 44, 'f-grey', ['calls at 0 and 100 ms, wait 500, the clock goes back one hour at 200 ms', 'd-text'])}
          ${[['Date.now(), no check', 'runs after one hour, at 3,600,600 ms', 'f-red'], ['Date.now() with a check, as in lodash', 'runs at 500 ms, 100 ms early', 'f-yellow'], ['performance.now()', 'runs at 600 ms, as planned', 'f-green']].map(([a, b, k], i) => `${T(12, 96 + i * 48, a, 'd-text')}${B(330, 73 + i * 48, 378, 36, k, b)}`).join('')}`
      }
    ],
    steppers: [{
      id: 'timer', viewBox: '0 0 720 222', title: 'One lazy timer for five calls',
      desc: 'Seven frames with the calls a to e at 0, 200, 400, 1,200 and 1,400 milliseconds and a wait of 500. The timer is not restarted by each call. It wakes at 500, sees that the last call was at 400, and sets itself for 900. There fn runs with c. The second burst sets a timer for 1,700, which moves itself to 1,900, where fn runs with e.',
      svg: `<g class="step-frame" data-caption="Step 1: call a arrives at 0 ms. No timer is running, so this is a new burst. The arguments and the time are stored, and a timer is set for 500.">${fr(0, 1, 0, 500, [], ['set for 500', '0', 'a'], 'a burst begins')}</g>
        <g class="step-frame" data-caption="Step 2: calls b and c arrive at 200 and 400 ms. They only overwrite args and lastCall. The timer is left alone: nothing is cleared, and no new one is made.">${fr(400, 3, 0, 500, [], ['set for 500', '400', 'c'], 'only two variables change')}</g>
        <g class="step-frame" data-caption="Step 3: the timer wakes at 500 and asks: how long has it been quiet? Only 100 ms, because c came at 400. So it sets itself again, for the missing 400 ms.">${fr(500, 3, 500, 900, [], ['set for 900', '400', 'c'], 'quiet for 100 of 500 ms, not yet', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: the timer wakes at 900. Now it has been quiet for 500 ms. The arguments are taken out, the burst is closed, and fn runs with c.">${fr(900, 3, 0, 0, [[900, 'c']], ['none', '400', 'empty'], 'quiet for 500 ms, fn runs with c', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: call d opens a new burst at 1,200 with a timer for 1,700. Call e at 1,400 only overwrites the stored values.">${fr(1400, 5, 1200, 1700, [[900, 'c']], ['set for 1,700', '1,400', 'e'], 'the second burst')}</g>
        <g class="step-frame" data-caption="Step 6: the timer wakes at 1,700. The last call was 300 ms ago, so 200 ms are missing. It sets itself for 1,900.">${fr(1700, 5, 1700, 1900, [[900, 'c']], ['set for 1,900', '1,400', 'e'], 'quiet for 300 of 500 ms, not yet', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: at 1,900 fn runs with e. Five calls, two runs. With five calls the lazy timer saves little, but with a thousand calls in ten seconds it was set 22 times instead of 1,000 times.">${fr(1900, 5, 0, 0, [[900, 'c'], [1900, 'e']], ['none', '1,400', 'empty'], 'quiet for 500 ms, fn runs with e', 'd-good')}</g>`
    }],
    bigPicture: [
      'The guide "Debounce" builds the simple version: clear the timer, set a new one. For a search field that is enough. This guide starts where an interviewer goes on: "Good. Now throttle, with the same options." Many people then begin a second function, with new mistakes.',
      { figure: 'rules' },
      'There is a better answer. Store the last call and its time. Then let **two questions** decide whether `fn` may run. Everything else is a small addition to this core.'
    ],
    stepsIntro: ['The letters `a`, `b`, `c` in this guide stand for versions of Henrik\'s note, one for each input event. The diary uses `wait` 500 and `maxWait` 2000, the label above the list uses a throttle of 100 ms.'],
    steps: [
      {
        title: 'let the timer be lazy',
        body: [
          'The simple version calls `clearTimeout` and `setTimeout` for **every** call. It works, but it has no place for the second question. So turn it round: a call only writes down its values and the time. The timer looks at them when it wakes.',
          { stepper: 'timer' },
          'When the timer wakes too early, it works out what is missing: the end of the quiet time is `lastCall + wait`, the end of the patience is `lastRun + maxWait`, and the **nearer** of the two is the next appointment. This one line, `Math.min(…)`, serves debounce and throttle.'
        ]
      },
      {
        title: 'choose the edges, and run once for one call',
        body: [
          { figure: 'edges' },
          'With `leading`, `fn` runs at the first call of a burst. With `trailing`, it runs at the end. The classic mistake is with both: Henrik clicks once and `fn` runs twice, at the start and at the end.',
          'No extra flag is needed against this. `run` **takes the arguments out** before it calls `fn`. If no second call comes, there are no arguments at the end, and `close` has nothing to run.',
          { table: { title: 'The four combinations', head: ['`leading`', '`trailing`', 'What it is good for'], rows: [['no', 'yes', 'The normal debounce: saving, searching'], ['yes', 'no', 'React at once and ignore the rest: a double click'], ['yes', 'yes', 'The normal throttle: quick to start, and the last value arrives'], ['no', 'no', 'Never runs: a mistake, so the code here throws an error']], note: 'A `wait` of 0 is allowed. Three calls in a row then make debounce run once, right after the current code. A throttle with 0 runs every time.' } }
        ]
      },
      {
        title: 'add patience, and throttle is finished',
        body: [
          'A debounce that waits for silence never runs if there is no silence. Henrik types without a pause for three seconds, and nothing is safe until the end.',
          { figure: 'max' },
          '`maxWait` limits the time since the last run. Now set `maxWait` to the same value as `wait`, and switch on the leading edge. A throttle appears: it runs at the start, then once in each period, and once more at the end. lodash builds its `throttle` in exactly this way.',
          'But there is a trap in the first question. For a throttle, silence says nothing. Look at calls at 0, 10 and 111 with a wait of 100.',
          { figure: 'gap' },
          'The run at 100 belongs to the call at 10. At 111, the last **call** is 101 ms old, so lodash sees a new burst and runs again, although the last **run** was 11 ms ago. Its documentation promises "at most once per every wait milliseconds". For a label this hardly matters. For a service that allows one request per second, it does. So `isDue` skips the first question when `maxWait` equals `wait`.'
        ]
      },
      {
        title: 'give it cancel, flush and pending',
        body: [
          { table: { title: 'What happens to the waiting note?', head: ['Method', 'Pending call', 'Use it when'], rows: [['`cancel()`', 'is thrown away', 'the result is no longer wanted: an empty search field, an old label'], ['`flush()`', 'runs now', 'the work must not be lost: Henrik leaves the page'], ['`pending()`', 'stays', 'you want to show "not saved yet"']], note: 'All three do nothing bad if nothing is waiting.' } },
          '`pending` must answer the question "would `flush` run something?". A running timer is not enough for that. After a leading run the timer is still on, but there is no work left. So the code asks for arguments, not for a timer.',
          'After `cancel`, the next call counts as the very first one. A throttle may then run at once, even if the last run was a moment ago. The same goes for `flush`: whoever calls it wants to break the rhythm.',
          '**The return value** is the result of the last run, as in lodash, and for a trailing debounce the first calls return `undefined`. So do not build on it. If `fn` is async, the caller gets the promise of an older save.'
        ]
      },
      {
        title: 'tidy up first, then call fn',
        body: [
          '`fn` is foreign code. It may throw, and it may call the debounced function again. Both cases are harmless if the inner state is finished **before** `fn` starts. Read `run` and `close` with this in mind: timer off, arguments out, time noted, and only then `fn.apply`.',
          'Suppose saving fails and `fn` calls `later(note)` again. If `close` emptied the arguments **after** the call of `fn`, it would delete this new note. With the right order it is simply the first call of a new burst.',
          'And errors? On the leading edge the error goes to the caller. On the trailing edge there is no caller, only a timer, so it becomes an uncaught error. In a browser you see it in the console, and Node ends the process if nobody listens. A `try` around the debounced call catches nothing. It belongs **inside** `fn`.'
        ]
      },
      {
        title: 'use a clock that cannot jump',
        body: [
          'The design compares times, so ask where they come from. `Date.now()` is the clock of the computer. It is corrected through the network, and people can change it.',
          { figure: 'clock' },
          'The figure shows real results under a pretend clock. The row without a check is the debounce in `es-toolkit/compat` 1.54.0. lodash-es 4.18.1 has a check for "time went backwards". With `performance.now()` the question does not come up, because this clock never goes back.',
          { callout: { kind: 'version', paras: ['`performance.now()` has a weakness too. MDN notes that on systems other than Windows it seems to stand still while the computer sleeps. For half a second this does not matter. For "remind me in eight hours", store a date.'] } }
        ]
      },
      {
        title: 'put it into the page',
        body: [
          '**React.** `const later = debounce(save, 500)` in the body of a component makes a new function, with a new timer, in every render. Nothing is ever put off together. In a test, five letters made five saves. Create it **once**, in an effect or at the top of a file, and tidy up in the cleanup.',
          'At the end of the component, a search calls `cancel` and a diary calls `flush`. Pass the id of the piano as an **argument**, together with the text. Then a late save still carries the right piano, even if Henrik has already opened the next one.',
          '**Hidden tabs.** Browsers slow down timers there. In Chrome 159, timers of 100 ms fired about once a second in a hidden tab. A closed tab runs no timers at all. So `flush` when `visibilitychange` reports `hidden`. MDN calls this the last event that a page can observe reliably. Send that save with `fetch` and `keepalive: true`, which allows up to 64 KiB.',
          '**Painting.** If you only want to draw, use `requestAnimationFrame` instead of a number of milliseconds: many calls, one drawing in the next frame. In hidden tabs it pauses, so never save with it. For `scroll` it brings nothing, because the browser sends that event at most once per frame anyway. In a test, 165,000 changes of the scroll position in one second gave 51 events in 51 frames, and a throttle of 100 ms made 11 runs of them.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The order in which I would write it in an interview' },
      { ordered: ['The simple debounce with `this` and the latest arguments. Say what is missing.', 'Store `lastCall` and `lastRun`, and write `isDue` with the two questions.', '`run`, `close` and the lazy timer.', 'Leading, trailing, and the case of one single call.', '`cancel`, `flush`, `pending`.', '`throttle` in one line, and then the traps: nested calls, errors, clock, hidden tab.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: whether to write it at all, what the server must be able to stand, which tool the browser already has, and how you notice that it works.',
    staffPoints: [
      { title: 'Know your library before you replace it', body: [
        'This version was run next to lodash-es 4.18.1 on many thousand random patterns, with `cancel`, `flush`, nested calls and errors. As a debounce it never differed as long as `maxWait` was at least twice the `wait`. As a throttle it differs on purpose, and matched the `throttle` of es-toolkit 1.54.0 instead.',
        { callout: { kind: 'warn', paras: ['lodash looks at whether an option is **present**. `{ maxWait: undefined }` turns a debounce of 300 ms into a throttle, and `{ trailing: undefined }` switches the trailing edge off. Such objects appear easily when a wrapper passes its own options on. The version here treats `undefined` as "not given".'] } }
      ] },
      { title: 'Fewer saves are not ordered saves', body: [
        'Two saves can be on their way at once, and the older one may reach the database last. An `AbortController` helps little here, since the server may already have worked on the request. Send a version number with each note, and let the server refuse an older one. Or start the next save only when the last one has been answered.',
        'A save should also say "set the note to this" and never "add this", because the same text can be sent twice.'
      ] },
      { title: 'Ask whether you need a throttle at all', body: [
        'The label "You are in April" could also come from an `IntersectionObserver`, which reports only changes and needs no scroll event. If you want to react when the scrolling has **ended**, there is the event `scrollend`, available in all current browsers since December 2025. What does not run needs no slowing down.'
      ] },
      { title: 'Choose the numbers from the damage', body: [
        '"How much may Henrik lose?" gives `maxWait`. "How many saves can the server take?" gives `wait`. Then watch both: saves per editing session, and the age of unsaved text when a page is hidden. If the second number is often high, people leave quickly, and the flush is the most important line of all.'
      ] }
    ],
    walks: [
      { label: 'rate-limit.mjs: debounce and throttle from one design', lang: 'js',
        code: `// rate-limit.mjs: debounce and throttle, one design
export function debounce(fn, wait = 0, options = {}) {
  const { leading = false, trailing = true, now = () => performance.now() } = options;
  const maxWait = Math.max(options.maxWait ?? Infinity, wait);
  if (typeof fn !== 'function') throw new TypeError('fn must be a function');
  if (!leading && !trailing) throw new TypeError('leading and trailing are both off');

  let timer, lastCall, lastRun, args, self, result;

  function isDue(time) {
    if (lastCall === undefined || time - lastRun >= maxWait) return true;
    return maxWait > wait && time - lastCall >= wait;   // a throttle ignores silence
  }
  function start(time) {
    const end = Math.min(lastCall + wait, lastRun + maxWait);
    timer = setTimeout(onTimer, end - time);
  }
  function onTimer() {
    const time = now();
    if (isDue(time)) close(time);
    else start(time);
  }
  function close(time) {
    clearTimeout(timer);
    timer = undefined;
    if (trailing && args) run(time);
    else args = self = undefined;
  }
  function run(time) {
    const a = args, s = self;
    args = self = undefined;   // first tidy up, then call fn
    lastRun = time;
    result = fn.apply(s, a);
  }

  function debounced(...list) {
    const time = now(), due = isDue(time), open = timer !== undefined;
    args = list;
    self = this;
    lastCall = time;
    if (!open) {
      if (due) lastRun = time;
      start(time);
      if (due && leading) run(time);
    } else if (due && maxWait < Infinity) {
      clearTimeout(timer);     // the timer is late, the page was busy
      lastRun = time;
      start(time);
      run(time);
    }
    return result;
  }
  debounced.cancel = () => {
    clearTimeout(timer);
    timer = lastCall = args = self = undefined;
  };
  debounced.flush = () => {
    if (timer !== undefined) close(now());
    return result;
  };
  debounced.pending = () => trailing && args !== undefined;
  return debounced;
}

export function throttle(fn, wait = 0, { leading = true, trailing = true, now } = {}) {
  return debounce(fn, wait, { leading, trailing, now, maxWait: wait });
}`,
        notes: [
          '`isDue` holds the two questions. A missing `maxWait` becomes `Infinity`, so the second answer is always no. For a throttle, `maxWait > wait` is false, and only the second question counts.',
          '`timer !== undefined` means that a burst is open. The first branch of `debounced` opens one. The second is for a busy page: the time has passed, but the timer has had no chance to run yet.',
          '`debounced` is a normal function, so it receives the `this` of the caller. `run` hands it on.',
          '`throttle` is one line. The methods come with it for free.'
        ] },
      { label: 'NoteEditor.jsx: the diary in React', lang: 'jsx',
        code: `// NoteEditor.jsx: one saver for as long as the editor is on the page
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { debounce } from './rate-limit.mjs';

export function NoteEditor({ piano, saveNote }) {
  const [text, setText] = useState(piano.note);
  const saver = useRef(null);
  const save = useEffectEvent((id, value) => saveNote(id, value));

  useEffect(() => {
    const later = debounce((id, value) => save(id, value), 500, { maxWait: 2000 });
    const onHide = () => {
      if (document.visibilityState === 'hidden') later.flush();
    };
    saver.current = later;
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      later.flush();
    };
  }, []);

  function onChange(event) {
    setText(event.target.value);
    saver.current(piano.id, event.target.value);
  }
  return (
    <label>
      Note for {piano.place}
      <textarea value={text} onChange={onChange} />
    </label>
  );
}`,
        notes: [
          'The debounced function is made in the effect, once per mounted editor, and not while rendering. Strict Mode mounts twice in development. The first saver is flushed while it is empty, which does nothing.',
          '`useEffectEvent` (React 19.2 and later) always calls the newest `saveNote`. With `saveNote` as a dependency, a parent that passes a new function in each render would flush after every letter.',
          'The parent writes `<NoteEditor key={piano.id} … />`. A new piano means a new editor, and the old one flushes its last words in the cleanup.',
          'It was run with React 19.3.1 in jsdom, with and without Strict Mode: typing, changing the piano, hiding the page, closing the editor.'
        ] },
      { label: 'marker.mjs: the label above the list, and one paint per frame', lang: 'js',
        code: `// marker.mjs: the label above the list, and a helper for painting
import { throttle } from './rate-limit.mjs';

export function watchList(list, label, rowHeight) {
  const update = throttle(() => {
    const first = Math.floor(list.scrollTop / rowHeight);
    label.textContent = 'You are in ' + list.children[first].dataset.month;
  }, 100);
  list.addEventListener('scroll', update);
  return () => {
    list.removeEventListener('scroll', update);
    update.cancel();
  };
}

// Many calls in one frame, one paint with the latest value.
export function oncePerFrame(paint) {
  let frame, latest;
  function ask(value) {
    latest = value;
    frame ??= requestAnimationFrame(() => {
      frame = undefined;
      paint(latest);
    });
  }
  ask.cancel = () => {
    cancelAnimationFrame(frame);
    frame = undefined;
  };
  return ask;
}`,
        notes: [
          'The position is read inside `update`, not when the event arrives. So the trailing run always shows where the list has really stopped.',
          'The returned function removes the listener **and** cancels. A label that is gone needs no last run.',
          '`oncePerFrame` is the smallest relative of throttle. `frame ??=` asks for a frame only if none has been asked for. It suits messages from a socket or several sources that change one drawing.',
          'Again `frame` is emptied before `paint` is called, for the same reason as in `run`.'
        ] },
      { label: 'rate-limit.test.mjs: the cases that break most versions', lang: 'js',
        code: `// rate-limit.test.mjs: a pretend clock, so no test really waits
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { debounce, throttle } from './rate-limit.mjs';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

// Calls the function at the given times and returns [time, value] of each run.
function play(make, wait, options, times) {
  const start = performance.now(), runs = [];
  const f = make(v => runs.push([performance.now() - start, v]), wait, options);
  times.forEach((t, i) => {
    vi.advanceTimersByTime(t - (performance.now() - start));
    f('abcdefghijk'[i]);
  });
  vi.advanceTimersByTime(60_000);
  return runs;
}
const note = [0, 200, 400, 1200, 1400];

test('one call with both edges runs once', () => {
  expect(play(debounce, 500, { leading: true }, [0])).toEqual([[0, 'a']]);
});

test('debounce keeps the last value of each burst', () => {
  expect(play(debounce, 500, {}, note)).toEqual([[900, 'c'], [1900, 'e']]);
});

test('maxWait saves in the middle of long typing', () => {
  const steady = Array.from({ length: 11 }, (_, i) => i * 300);
  expect(play(debounce, 500, { maxWait: 2000 }, steady)).toEqual([[2000, 'g'], [3500, 'k']]);
});

test('throttle never runs twice within the wait', () => {
  expect(play(throttle, 100, {}, [0, 10, 111])).toEqual([[0, 'a'], [100, 'b'], [200, 'c']]);
});

test('a call made inside fn is kept for later', () => {
  const seen = [];
  const f = debounce(v => { seen.push(v); if (v === 1) f(2); }, 500);
  f(1);
  vi.advanceTimersByTime(500);
  expect(seen).toEqual([1]);
  vi.advanceTimersByTime(500);
  expect(seen).toEqual([1, 2]);
});

test('cancel forgets, flush runs now, pending tells the difference', () => {
  const save = vi.fn(), later = debounce(save, 500);
  later('A4 low');
  later.cancel();
  later('A4 at 438 Hz');
  expect(later.pending()).toBe(true);
  later.flush();
  expect(later.pending()).toBe(false);
  vi.advanceTimersByTime(60_000);
  expect(save.mock.calls).toEqual([['A4 at 438 Hz']]);
});`,
        notes: [
          'Vitest also replaces `performance.now()`, so the times in the code and in the test come from the same pretend clock. All six tests passed with Vitest 5.1.2.',
          '`play` returns the **time and value** of each run. A test that only counts runs would accept a run at the wrong moment or with the first text.',
          'The fifth test finds the wrong order in `close`. The fourth fails with the throttle of lodash.'
        ] }
    ],
    demos: [
      {
        title: 'One core, every setting',
        intro: 'The code of this guide runs here with a pretend clock. Choose the calls and the settings, and see when `fn` runs and with which value.',
        markup: `<div class="demo-controls"><label>Calls <select class="dt-calls"><option value="note">a note with one pause</option><option value="long">long typing, no pause</option><option value="one">one single call</option><option value="late">calls at 0, 10 and 111</option></select></label><label>Helper <select class="dt-kind"><option value="debounce">debounce</option><option value="throttle">throttle</option><option value="lodash">throttle, lodash rule</option></select></label><label>Edges <select class="dt-edge"><option value="trailing">trailing</option><option value="leading">leading</option><option value="both">both</option></select></label><label>wait <select class="dt-wait"><option value="100">100 ms</option><option value="500" selected>500 ms</option></select></label><label>maxWait (debounce) <select class="dt-max"><option value="">none</option><option value="2000">2000 ms</option></select></label><label>At 1,450 ms <select class="dt-act"><option value="">nothing</option><option value="cancel">cancel()</option><option value="flush">flush()</option></select></label></div>
          <div class="demo-stage"><div class="dt-lines" aria-hidden="true"></div><table><thead><tr><th scope="col">fn runs at</th><th scope="col">with</th></tr></thead><tbody class="dt-rows"></tbody></table></div><p class="demo-readout dt-read" aria-live="polite"></p>`,
        css: '.dt-lines{min-width:420px}.dt-line{position:relative;height:34px;margin:0 20px 6px 70px;border-bottom:1px solid #64748b}.dt-line b{position:absolute;left:-70px;top:8px;font-size:.85rem}.dt-line i{position:absolute;bottom:3px;width:22px;height:22px;margin-left:-11px;border-radius:50%;text-align:center;line-height:22px;font-style:normal;font-size:.8rem;background:#1d4ed8;color:#fff}.dt-line.is-run i{background:#15803d}:root[data-theme="light"] .dt-line i{background:#bfdbfe;color:#0f172a}:root[data-theme="light"] .dt-line.is-run i{background:#bbf7d0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const patterns = { note: [0, 200, 400, 1200, 1400], long: Array.from({ length: 11 }, (_, i) => i * 300), one: [0], late: [0, 10, 111] };
          function simulate(times, wait, maxWait, leading, trailing, lodash, action) {
            let clock = 0, id = 0, queue = []; const runs = [];
            const setT = (f, ms) => { queue.push({ id: ++id, at: clock + Math.max(0, ms), f }); return id; }, clearT = x => { queue = queue.filter(t => t.id !== x); };
            const tick = to => { for (;;) { queue.sort((a, b) => a.at - b.at || a.id - b.id); if (!queue.length || queue[0].at > to) break; const t = queue.shift(); clock = t.at; t.f(); } clock = to; };
            let timer, lastCall, lastRun, args;
            const isDue = t => lastCall === undefined || t - lastRun >= maxWait || ((lodash || maxWait > wait) && t - lastCall >= wait);
            const start = t => { timer = setT(onTimer, Math.min(lastCall + wait, lastRun + maxWait) - t); };
            const run = t => { const a = args; args = undefined; lastRun = t; runs.push([t, a]); };
            const close = t => { clearT(timer); timer = undefined; if (trailing && args) run(t); else args = undefined; };
            const onTimer = () => { if (isDue(clock)) close(clock); else start(clock); };
            const call = v => { const t = clock, due = isDue(t); args = v; lastCall = t; if (timer === undefined) { if (due) lastRun = t; start(t); if (due && leading) run(t); } };
            const todo = times.map((t, i) => [t, () => call('abcdefghijk'[i])]);
            if (action) todo.push([1450, () => { if (action === 'cancel') { clearT(timer); timer = lastCall = args = undefined; } else if (timer !== undefined) close(clock); }]);
            todo.sort((a, b) => a[0] - b[0]).forEach(([t, f]) => { tick(t); f(); }); tick(1e6);
            return runs;
          }
          const say = n => n.toLocaleString('en-GB');
          function draw() {
            const times = patterns[$('.dt-calls').value], kind = $('.dt-kind').value, wait = Number($('.dt-wait').value), edge = $('.dt-edge').value;
            const maxWait = kind === 'debounce' ? Number($('.dt-max').value) || Infinity : wait;
            const runs = simulate(times, wait, maxWait, edge !== 'trailing', edge !== 'leading', kind === 'lodash', $('.dt-act').value);
            const end = Math.max(times[times.length - 1], ...runs.map(r => r[0]), 200);
            const line = (name, list, cls) => G.el('div', { class: 'dt-line' + cls }, G.el('b', {}, name), list.map(([t, s]) => G.el('i', { style: 'left:' + (t / end * 100).toFixed(1) + '%' }, s)));
            G.put($('.dt-lines'), line('calls', times.map((t, i) => [t, 'abcdefghijk'[i]]), ''), line('runs', runs, ' is-run'));
            G.put($('.dt-rows'), runs.map(([t, s]) => G.el('tr', {}, G.el('td', {}, say(t) + ' ms'), G.el('td', {}, s))));
            const gaps = runs.slice(1).map((r, i) => r[0] - runs[i][0]), last = 'abcdefghijk'[times.length - 1], lost = !runs.length || runs[runs.length - 1][1] !== last;
            G.put($('.dt-read'), times.length + (times.length === 1 ? ' call, ' : ' calls, ') + runs.length + (runs.length === 1 ? ' run.' : ' runs.') + (gaps.length ? ' Shortest gap between runs: ' + say(Math.min(...gaps)) + ' ms.' : '') + (lost ? ' The last value, ' + last + ', never arrived.' : ' The last value, ' + last + ', arrived.'));
          }
          root.querySelectorAll('select').forEach(s => s.addEventListener('change', draw)); draw();
        },
        read: 'Try three things. Set both edges and one single call: one run. Take long typing with and without `maxWait`. Then choose the calls at 0, 10 and 111 with a wait of 100 and both edges, and compare the two throttles: the shortest gap is 100 ms in one and 11 ms in the other.'
      },
      {
        title: 'Henrik\'s page, with a real clock',
        intro: 'Type a note, then stop, or leave before the half second is over. Below it, scroll through the 240 appointments of a year with and without the throttle.',
        markup: `<div class="demo-controls"><label>Note for the school piano <textarea class="tn-text" rows="2" cols="34"></textarea></label><button type="button" class="tn-flush">Leave with flush()</button><button type="button" class="tn-cancel">Leave with cancel()</button></div>
          <div class="demo-stage"><p>Saved in the diary: <strong class="tn-saved">nothing</strong></p><p>pending(): <code class="tn-pend">false</code>, input events: <span class="tn-in">0</span>, saves: <span class="tn-out">0</span></p></div><p class="demo-readout tn-read" aria-live="polite"></p>
          <div class="demo-controls"><label>Label above the list <select class="tn-how"><option value="throttle">throttle, 100 ms</option><option value="each">on every scroll event</option></select></label></div>
          <div class="demo-stage"><p><strong class="tn-label">You are in January</strong>, scroll events: <span class="tn-ev">0</span>, label updates: <span class="tn-up">0</span></p><div class="tn-list" tabindex="0" role="region" aria-label="Appointments"></div></div>`,
        css: '.tn-list{height:160px;overflow:auto;border:1px solid #64748b;border-radius:8px}.tn-list div{height:32px;line-height:32px;padding:0 10px;box-sizing:border-box}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function debounce(fn, wait, { leading = false, trailing = true, maxWait = Infinity } = {}) {
            let timer, lastCall, lastRun, args; const now = () => performance.now();
            const isDue = t => lastCall === undefined || t - lastRun >= maxWait || (maxWait > wait && t - lastCall >= wait);
            const start = t => { timer = setTimeout(() => { const n = now(); if (isDue(n)) close(n); else start(n); }, Math.min(lastCall + wait, lastRun + maxWait) - t); };
            const run = t => { const a = args; args = undefined; lastRun = t; fn(...a); };
            const close = t => { clearTimeout(timer); timer = undefined; if (trailing && args) run(t); else args = undefined; };
            const f = (...a) => { const t = now(), due = isDue(t); args = a; lastCall = t; if (timer === undefined) { if (due) lastRun = t; start(t); if (due && leading) run(t); } else if (due && maxWait < Infinity) { clearTimeout(timer); lastRun = t; start(t); run(t); } };
            f.cancel = () => { clearTimeout(timer); timer = lastCall = args = undefined; }; f.flush = () => { if (timer !== undefined) close(now()); }; f.pending = () => trailing && args !== undefined;
            return f;
          }
          let ins = 0, outs = 0, saved = '';
          const show = text => { G.put($('.tn-pend'), String(later.pending())); G.put($('.tn-in'), ins); G.put($('.tn-out'), outs); G.put($('.tn-saved'), saved || 'nothing'); if (text) G.put($('.tn-read'), text); };
          const later = debounce(text => { outs++; saved = text; show('Saved.'); }, 500, { maxWait: 2000 });
          $('.tn-text').addEventListener('input', e => { ins++; later(e.target.value); show('Not saved yet.'); });
          $('.tn-flush').addEventListener('click', () => { const had = later.pending(); later.flush(); show(had ? 'The last words were saved in time.' : 'Nothing was waiting, so nothing was saved.'); });
          $('.tn-cancel').addEventListener('click', () => { const had = later.pending(); later.cancel(); show(had ? 'The last words are lost: the diary still has the older text.' : 'Nothing was waiting, so nothing was lost.'); });
          const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], list = $('.tn-list');
          G.put(list, Array.from({ length: 240 }, (_, i) => G.el('div', {}, 'Appointment ' + (i + 1) + ', ' + months[Math.floor(i / 20)])));
          let events = 0, ups = 0;
          const update = () => { ups++; G.put($('.tn-label'), 'You are in ' + months[Math.min(11, Math.floor(list.scrollTop / 32 / 20))]); G.put($('.tn-up'), ups); };
          const slow = debounce(update, 100, { leading: true, maxWait: 100 });
          list.addEventListener('scroll', () => { events++; G.put($('.tn-ev'), events); if ($('.tn-how').value === 'throttle') slow(); else update(); });
          $('.tn-how').addEventListener('change', () => { slow.cancel(); events = ups = 0; G.put($('.tn-ev'), 0); G.put($('.tn-up'), 0); });
          show('Type something.');
        },
        read: 'Type a word and press "Leave with cancel()" within half a second: the diary keeps the older text. With `flush()` the last words are saved. In the list, the label ends in the right month in both settings, but the throttle needs far fewer updates while you scroll.'
      }
    ],
    mistakes: [
      { wrong: 'Throttle is a different algorithm, so I write a second function with its own timer.', right: 'It is the same core with `maxWait` equal to `wait`. One design means one set of tests.' },
      { wrong: 'With both edges on, a single click runs `fn` at the start and at the end.', right: 'The leading run takes the arguments with it. At the end there is no work left, so it stays at one run.' },
      { wrong: 'I set `args = undefined` after calling `fn`. The order does not matter.', right: 'If `fn` calls the debounced function again, this line deletes the new call. Tidy up first, then call.' },
      { wrong: 'In the cleanup I always call `cancel`, to be safe.', right: 'For a search, yes. For a draft, this throws away the last words. There you need `flush`, and a flush when the page is hidden.' },
      { wrong: 'I wrap `later(note)` in `try` and `catch`, so errors in saving are handled.', right: 'The trailing run starts from a timer, long after your `try` has ended. Handle the error inside `fn`.' },
      { wrong: 'I throttle the scroll handler with `requestAnimationFrame`.', right: 'Scroll events already come at most once per frame. It saves nothing. Use a longer period, or an observer.' },
      { wrong: 'My tests count the runs, and the count is right, so it works.', right: 'Check the time and the value of each run too. A throttle that runs after 11 ms, or with the first text, can have the right count.' }
    ],
    say: [
      'I would write one core for both. Each call stores its arguments, its `this` and the time. One timer wakes up and asks two questions: has it been quiet for `wait`, and is the last run longer ago than `maxWait`? If one answer is yes, `fn` may run.',
      'Debounce is this core with an optional `maxWait`. Throttle is the same with `maxWait` equal to `wait` and the leading edge on. There I ignore the question about silence, since otherwise two runs can be closer together than the wait.',
      'I take the arguments out before I call `fn`. That gives me three things: a single call with both edges runs once, a nested call is not lost, and an error leaves the state clean. `cancel` forgets, `flush` runs now, and `pending` says whether there is work, not whether there is a timer.',
      'In the page I create the function once, not in each render. A search cancels in the cleanup, a draft flushes there and also when the page becomes hidden. I use `performance.now()`, because the system clock can jump, and I test times and values with fake timers.'
    ],
    follow: [
      ['Why not simply use lodash?', 'In a product I usually would use a library that is already there. But I would know three things about it: options with the value `undefined` count as given, the throttle can run twice within the wait, and there is no `pending`. es-toolkit has a stricter throttle, with other option names. A short, tested file of our own is fine too, but then we have to look after it.'],
      ['Should the debounced function return a promise?', 'It is tempting, because then callers could `await` the save. But what happens to the promises of the calls that were skipped? They could all get the result of the next run, or be rejected, or stay open for ever. The last is a trap. I would report the state separately instead, with "saving", "saved" and "failed" next to the note.'],
      ['How do you debounce a value instead of a function in React?', 'A small hook keeps a second state and sets it in a timer. For a search this is often simpler. For saving I prefer the function, since I need `flush`. `useDeferredValue` is a different tool: it lets urgent renders go first, but it has no fixed waiting time and does not reduce requests by itself.'],
      ['What changes when many notes are open at the same time?', 'One debounced function has one memory for one call. If two notes share it, the text of the second overwrites the text of the first, and the first is never saved. So each note gets its own, for example in a `Map` from the id to its saver. When a note is closed, flush its saver and delete it from the map, or the map grows without end.'],
      ['How would you test this in the browser?', 'The logic is covered by the unit tests with a pretend clock. In the browser I test the wiring, with one or two cases: type, switch to another tab, and check that the request was sent. Then: type, change the piano at once, and check that the text arrived at the first one.']
    ],
    quiz: [
      ['Calls at 0, 200 and 400 ms, `wait` 500, both edges on. When does `fn` run?', 'Twice: at 0 with the first value and at 900 with the third. The second value is never used.'],
      ['The same calls with a throttle of 500 and both edges?', 'At 0 and at 500. The throttle does not wait for silence, so the third value arrives 400 ms sooner.'],
      ['A leading-only debounce has just run, and its timer is still on. What should `pending()` say?', '`false`. No call is waiting, and `flush` would run nothing.'],
      ['`debounce(save, 300, { maxWait: settings.maxWait })`, and the setting is missing. What happens in lodash?', 'The option is present with the value `undefined`. lodash turns that into the shortest possible value, 300, and the debounce behaves like a throttle.'],
      ['The timer wakes at 500, the last call was at 450, `wait` is 500 and there is no `maxWait`. What now?', 'It sets itself again for 450 ms, until 950. It has been quiet for only 50 ms.'],
      ['`fn` throws in a trailing run. Does the next call still work?', 'Yes. The timer and the arguments were tidied up before `fn` started, so the next call opens a normal new burst.'],
      ['Henrik types and closes the tab after 200 ms. The code flushes only in the React cleanup. Is the note saved?', 'No. Closing a tab does not unmount the component. Listen to `visibilitychange` as well.']
    ],
    takeaways: [
      'Debounce asks "was it quiet?", throttle asks "is the last run long enough ago?".',
      'Throttle is debounce with `maxWait` equal to `wait` and the leading edge on.',
      'Let one timer check the stored times when it wakes, instead of restarting it for each call.',
      'Take out the arguments before calling `fn`: one call runs once, nested calls survive, errors do no harm.',
      '`cancel` for results that nobody wants, `flush` for work that must not be lost.',
      '`pending` means that work is waiting, not that a timer is running.',
      'Compare times with `performance.now()`, because the system clock can jump.',
      'In React create the function once, and flush a draft in the cleanup and when the page is hidden.'
    ],
    related: ['debounce', 'throttle-leading-trailing', 'closures', 'intersection', 'cancellation-abort-backpressure'],
    staff: [
      'Test your version against a library with random calls before you replace it, and know each difference.',
      'Give every save a version number, because fewer requests are not ordered requests.',
      'Look first for an event that comes less often: an observer, or `scrollend`.',
      'Derive `maxWait` from how much work a person may lose, and measure unsaved time when pages are hidden.'
    ],
    sources: [
      ['lodash Docs: debounce and throttle', 'https://lodash.com/docs/4.18.1#debounce'],
      ['es-toolkit Docs: throttle', 'https://es-toolkit.dev/reference/function/throttle.html'],
      ['MDN: setTimeout, reasons for longer delays', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout'],
      ['MDN: performance.now()', 'https://developer.mozilla.org/en-US/docs/Web/API/Performance/now'],
      ['MDN: the visibilitychange event', 'https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event'],
      ['MDN: the scroll event', 'https://developer.mozilla.org/en-US/docs/Web/API/Document/scroll_event'],
      ['React Docs: useEffectEvent', 'https://react.dev/reference/react/useEffectEvent']
    ],
    portal: {
      good: [
        'One core for both: store the latest arguments and times, let one timer ask "quiet for `wait`?" and "last run longer ago than `maxWait`?". Throttle is `maxWait` equal to `wait` plus the leading edge.',
        'Take the arguments out before calling `fn`, so one call runs once and nested calls survive. `cancel` drops a search, `flush` saves a draft, also on `visibilitychange`.'
      ],
      code: { lang: 'js', tags: ['javascript', 'debounce', 'throttle'], src: "function throttle(fn, wait = 0, { leading = true, trailing = true } = {}) {\n  return debounce(fn, wait, { leading, trailing, maxWait: wait });\n}" }
    }
  });
})();
