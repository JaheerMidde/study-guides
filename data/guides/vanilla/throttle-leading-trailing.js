(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // A call or a run on a time line: a circle with the degrees.
  const dot = (x, y, s, c) => `<circle class="${c}" cx="${x}" cy="${y}" r="13"/>` + T(x, y + 5, s, 'd-text d-mid');
  const ticks = (x, list, y) => list.map(t => T(x(t), y, t.toLocaleString('en-GB'), 'd-dim d-small d-mid')).join('');
  const calls = [[0, 5], [80, 10], [150, 15], [240, 20], [330, 30], [900, 10], [960, 0]];
  // Stepper: calls on top, the timer as a dashed line, the runs, and three boxes with the memory.
  const sx = t => 84 + t * 0.5;
  const fr = (now, seen, timer, runs, state, note, k = 'd-dim') => `${ticks(sx, [0, 200, 400, 900, 1100], 24)}${T(708, 24, 'ms', 'd-dim d-small d-end')}
    ${T(12, 61, 'calls', 'd-text')}${L('M66 56 H708')}${calls.slice(0, seen).map(([t, s]) => dot(sx(t), 56, s, 'f-blue')).join('')}
    ${timer ? `${L(`M${sx(timer[0])} 90 H${sx(timer[1])}`, ' d-dash')}<circle class="f-yellow" cx="${sx(timer[1])}" cy="90" r="5"/>${T(sx(timer[1]) + 12, 95, 'timer for ' + timer[1].toLocaleString('en-GB'), 'd-warn d-small')}` : ''}
    ${T(12, 129, 'runs', 'd-text')}${L('M66 124 H708')}${runs.map(([t, s]) => dot(sx(t), 124, s, 'f-green')).join('')}
    ${['lastRun', 'timer', 'args'].map((n, i) => B(12 + i * 234, 154, 222, 34, i === 1 ? 'f-yellow' : 'f-grey', [n + ': ' + state[i], M])).join('')}${T(360, 214, 'now ' + now.toLocaleString('en-GB') + ' ms: ' + note, k + ' d-mid')}`;

  registerGuide('throttle-leading-trailing', {
    schema: 2,
    id: 'throttle-leading-trailing', track: 'vanilla', order: 2, level: 'Medium',
    title: 'Throttle (leading / trailing, cancel)',
    concepts: ['async', 'performance', 'closures'],
    verified: '2026-12-25',
    goal: 'Bram steers a model boat on a pond with a slider on a phone. The slider produces about 100 values a second, and the slow radio link can carry only five. By the end of this guide you will be able to write `throttle` **alone, from four lines to the finished version**, as in a 20 minute interview: the first value at once, the last value for certain, both edges as options, and `cancel`. You will also prove it with a clock of your own.',
    question: ['Throttle (leading / trailing, cancel)'],
    ask: [
      'Implement `throttle(fn, wait)` so that `fn` runs **at most once in each period** of `wait` milliseconds.',
      'Add the options **`leading`** and **`trailing`**. Which value gets lost without the trailing edge?',
      'Add **`cancel()`**. May the next call run at once after it?',
      'Compare your version with one built on **`setInterval`** or on time stamps alone. How would you **test** it?'
    ],
    plain: 'Something changes a hundred times a second, but you may pass on only five of these changes. Which five do you choose, so that the start feels quick and the last one is never missing?',
    expects: [
      'That you begin with a **small version that works** and say aloud what it still loses.',
      'That a call that comes too early waits for the **remaining time**, and not for a whole new period.',
      'That the waiting call always carries the **latest** arguments and `this`.',
      'That you decide on purpose what **`cancel`** does to the limit.',
      'That you know what a throttle in the browser **cannot protect**: the other side.'
    ],
    words: [
      ['Throttle', 'Let a function run at most once in each period of time, however often it is called.'],
      ['Rate limit', 'The rule behind it: so many in so much time. Here it is one message per 200 milliseconds.'],
      ['Wait', 'The length of the period in milliseconds.'],
      ['Window', 'The period after a run in which no second run may start.'],
      ['Leading edge', 'The start of a window. With `leading: true`, the first call runs at once.'],
      ['Trailing edge', 'The end of a window. With `trailing: true`, the latest call runs there.'],
      ['Remaining time', 'How long the present window still lasts. In the code it is called `left`.'],
      ['Time stamp', 'A stored moment, here the time of the last run.'],
      ['Queue', 'A line of messages that are waiting. The first one in is the first one out.'],
      ['`cancel`', 'Forget the call that is waiting.'],
      ['Nested call', 'A call to the throttled function from inside `fn` itself.'],
      ['Pretend clock', 'A clock for tests that you move by hand, so that nothing really waits.'],
      ['`??=`', 'Assign only if the variable is still `undefined` or `null`.'],
      ['Status 429', 'The answer "Too Many Requests" of a server.']
    ],
    prereqs: [['debounce', 'the simpler neighbour, with one timer in a closure'], ['closures', 'why the returned function remembers the last run'], ['this-rules', 'why the returned function must not be an arrow']],
    analogy: {
      title: 'the ferryman of the messages',
      paras: [
        'Imagine a small rowing boat that carries notes across the pond. Only one note fits into it. On the bank, somebody writes new notes much faster than the boat can travel. If every note has to be carried, a pile grows, and the other side reads very old notes. So the rower makes a rule: **"I keep only the newest note. When I am back, I take that one."**',
        'The first note leaves at once, because the boat is there. That is the leading edge. While the boat is away, each new note replaces the one before. When the boat is back, the newest leaves. That is the trailing edge. A rower without this second habit simply sends away everybody who comes during a trip. Then **the very last note stays on the bank**. "Forget the note" is `cancel`. It tears up the paper, but it does not bring the boat back any sooner.'
      ]
    },
    figures: [
      {
        id: 'queue', viewBox: '0 0 720 196', title: 'Two seconds of steering, without and with a throttle',
        desc: 'A time line from 0 to 40 seconds, drawn to scale. The slider moves for 2 seconds and makes 200 values. Without a throttle, the station sends all 200, five a second, and the boat has finished after 40 seconds. With a throttle of 200 milliseconds, 11 messages are sent and the boat has finished after about 2 seconds.',
        caption: 'Sending everything does not make the boat exact. It makes it **late by up to 38 seconds**.',
        svg: (() => { const x = s => 150 + s * 13; return `${[0, 10, 20, 30, 40].map(s => T(x(s), 20, s + ' s', 'd-dim d-small d-mid')).join('')}${L('M150 28 V182', ' d-dash')}${L('M670 28 V182', ' d-dash')}
          ${T(12, 61, 'the slider', 'd-text')}<rect class="f-blue" x="${x(0)}" y="42" width="26" height="28" rx="4"/>${T(x(2) + 12, 61, '2 seconds, 200 values', 'd-text')}
          ${T(12, 109, 'boat, all values', 'd-text')}<rect class="f-red" x="${x(0)}" y="90" width="520" height="28" rx="4"/>${T(x(20), 109, '200 messages, five a second', 'd-text d-mid')}
          ${T(12, 157, 'boat, throttled', 'd-text')}<rect class="f-green" x="${x(0)}" y="138" width="27" height="28" rx="4"/>${T(x(2) + 12, 157, '11 messages, and the boat has caught up', 'd-text')}`; })()
      },
      {
        id: 'left', viewBox: '0 0 720 252', title: 'How long is the rest of the window?',
        desc: 'A time line from 0 to 400 milliseconds with runs at 0, 200 and 400. Four calls come too early. The call at 80 has 120 milliseconds left until 200. The call at 150 has 50 left until 200. The call at 240 has 160 left until 400. The call at 330 has 70 left until 400.',
        caption: '`left = lastRun + wait - now`. The **first** early call of a window sets the timer, and the later ones only change the value.',
        svg: (() => { const x = t => 176 + t * 1.25; return `${[0, 200, 400].map(t => T(x(t), 20, t + ' ms', 'd-dim d-small d-mid') + L(`M${x(t)} 28 V206`, ' d-dash')).join('')}
          ${[[80, 10, 200], [150, 15, 200], [240, 20, 400], [330, 30, 400]].map(([t, v, end], i) => { const y = 52 + i * 42; return `${T(12, y + 5, `${v} degrees at ${t}`, 'd-text')}<rect class="${i % 2 ? 'f-grey' : 'f-yellow'}" x="${x(t)}" y="${y - 14}" width="${(end - t) * 1.25}" height="28" rx="4"/>${T(x((t + end) / 2), y + 5, (end - t) + ' ms', 'd-text d-mid')}`; }).join('')}
          ${T(12, 236, 'yellow: sets the timer', 'd-warn')}${T(250, 236, 'grey: the timer is already set, only the value changes', 'd-dim')}`; })()
      },
      {
        id: 'edges', viewBox: '0 0 720 272', title: 'Seven calls and the four combinations',
        desc: 'A time line from 0 to 1,100 milliseconds. The calls are 5, 10, 15, 20 and 30 degrees at 0, 80, 150, 240 and 330, then 10 and 0 degrees at 900 and 960. With both edges, fn runs at 0 with 5, 200 with 15, 400 with 30, 900 with 10 and 1,100 with 0. With the leading edge only, it runs at 0 with 5, 240 with 20 and 900 with 10. With the trailing edge only, it runs at 200 with 15, 400 with 30 and 1,100 with 0. With both edges off it never runs.',
        caption: 'Bram ends on **0 degrees**, but with the leading edge alone the boat keeps **10** and goes round in circles.',
        svg: (() => { const x = t => 176 + t * 0.45; return `${ticks(x, [0, 200, 400, 900, 1100], 20)}${T(12, 20, 'milliseconds', S)}${[['the slider', calls, 'f-blue'], ['both edges', [[0, 5], [200, 15], [400, 30], [900, 10], [1100, 0]], 'f-green'], ['leading only', [[0, 5], [240, 20], [900, 10]], 'f-red'], ['trailing only', [[200, 15], [400, 30], [1100, 0]], 'f-green']].map(([n, r, k], i) => { const y = 50 + i * 48; return `${T(12, y + 5, n, 'd-text')}${L(`M152 ${y} H708`)}${r.map(([t, s]) => dot(x(t), y, s, k)).join('')}`; }).join('')}
          ${T(12, 247, 'both off', 'd-text')}${B(152, 226, 556, 34, 'f-grey', ['never runs, so the code throws a TypeError at the start', 'd-text'])}`; })()
      },
      {
        id: 'cancel', viewBox: '0 0 720 262', title: 'The stop button at 360 milliseconds',
        desc: 'A time line from 200 to 420 milliseconds. The last run was at 200 with 15 degrees, and 30 degrees are waiting for 400. At 360 Bram presses stop. Row one, stop without cancel: 30 degrees are sent at 400, after the stop. Row two, stop with cancel: nothing follows. Then Bram moves the slider to 25 degrees at 380. Row three, the limit is kept: 25 is sent at 400. Row four, the limit is forgotten: 25 is sent at 380, only 180 milliseconds after the last run.',
        caption: '`cancel` must remove the waiting 30. Whether it also **opens the window** is a decision: this guide keeps the limit.',
        svg: (() => { const x = t => 262 + (t - 200) * 1.95; return `${ticks(x, [200, 360, 380, 400], 20)}${T(12, 20, 'milliseconds', S)}${L(`M${x(360)} 30 V218`, ' d-dash')}${[['stop, no cancel', [[400, 30, 'f-red']]], ['stop with cancel', []], ['then 25, limit kept', [[400, 25, 'f-green']]], ['then 25, limit forgotten', [[380, 25, 'f-red']]]].map(([n, r], i) => { const y = 50 + i * 48; return `${T(12, y + 5, n, 'd-text')}${L(`M236 ${y} H708`)}${dot(x(200), y, 15, 'f-grey')}${r.map(([t, s, k]) => dot(x(t), y, s, k)).join('')}`; }).join('')}${T(x(360), 240, 'stop', 'd-bad d-mid')}`; })()
      },
      {
        id: 'phones', viewBox: '0 0 720 226', title: 'Two phones, one boat',
        desc: 'Two phones each have a correct throttle and send five messages a second. Together ten messages a second reach the station. The station has a rate limit of five. The station no longer queues what is too much. Five go on to the boat, and five are refused with status 429 and the header Retry-After.',
        caption: 'Each throttle keeps its own promise. Only the station sees **the sum**.',
        svg: `${B(12, 24, 176, 62, 'f-blue', ['Bram\'s phone', 'd-bold'], ['throttle, 5 a second', S])}${B(12, 134, 176, 62, 'f-blue', ['a second phone', 'd-bold'], ['throttle, 5 a second', S])}
          ${A('M188 55 L292 96')}${A('M188 165 L292 126')}${B(300, 72, 190, 78, 'f-yellow', ['the station', 'd-bold'], ['10 a second arrive', 'd-text'], ['5 a second allowed', S])}
          ${A('M490 96 L562 60', '-good')}${B(570, 24, 138, 62, 'f-green', ['the boat', 'd-bold'], ['5 a second', S])}${A('M490 126 L562 160', '-bad')}${B(570, 134, 138, 62, 'f-red', ['status 429', 'd-bold'], ['Retry-After', M])}`
      }
    ],
    steppers: [{
      id: 'seven', viewBox: '0 0 720 226', title: 'Seven calls, one timer at a time',
      desc: 'Seven frames with the calls 5, 10, 15, 20, 30, 10 and 0 degrees and a wait of 200 milliseconds. The first call runs at once. The second sets a timer for the rest of the window. The third only replaces the value. At 200 the timer runs fn with 15. The calls at 240 and 330 share one timer, which runs fn at 400 with 30. After a long pause the call at 900 runs at once, and the last call runs at 1,100 with 0.',
      svg: `<g class="step-frame" data-caption="Step 1: the slider moves to 5 degrees at 0 ms. There has been no run yet, so nothing is left to wait for. fn runs at once, and lastRun is 0.">${fr(0, 1, null, [[0, 5]], ['0', 'none', 'empty'], 'the first value goes out at once', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 2: 10 degrees at 80 ms. The window lasts until 200, so 120 ms are left. The value is stored, and a timer is set for exactly this rest.">${fr(80, 2, [80, 200], [[0, 5]], ['0', 'set for 200', '10'], 'left = 0 + 200 - 80 = 120', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: 15 degrees at 150 ms. A timer is already set, so the call only replaces the stored value. The 10 is gone, and that is what we want.">${fr(150, 3, [80, 200], [[0, 5]], ['0', 'set for 200', '15'], 'only the value changes')}</g>
        <g class="step-frame" data-caption="Step 4: the timer wakes at 200 ms. The code first empties timer and args and stores the time. Then it calls fn with 15. A new window begins.">${fr(200, 3, null, [[0, 5], [200, 15]], ['200', 'none', 'empty'], 'the window ends, the latest value runs', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: 20 degrees at 240 ms sets a timer for the remaining 160 ms. 30 degrees at 330 ms replaces the 20. Bram lets go of the slider.">${fr(330, 5, [240, 400], [[0, 5], [200, 15]], ['200', 'set for 400', '30'], 'two calls share one timer', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: at 400 ms the timer runs fn with 30. The boat now does exactly what the slider shows. No timer is set any more, so nothing happens during the pause.">${fr(400, 5, null, [[0, 5], [200, 15], [400, 30]], ['400', 'none', 'empty'], 'the last value has arrived', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: after the pause, 10 degrees at 900 ms runs at once, because the window closed long ago. 0 degrees at 960 ms waits for 140 ms and runs at 1,100. Seven calls, five runs, and the last value has arrived.">${fr(1100, 7, null, [[0, 5], [200, 15], [400, 30], [900, 10], [1100, 0]], ['1,100', 'none', 'empty'], 'the boat goes straight on', 'd-good')}</g>`
    }],
    bigPicture: [
      'Bram moves the slider for two seconds. The phone makes about 200 values. (A real slider in Chrome 159 gave 205 events in a test.) The radio station on the bank sends one message in 200 milliseconds, and it puts everything that comes too early into a queue.',
      { figure: 'queue' },
      'Dropping values is right here, because an old rudder position is worth nothing. For the messages of a chat, a throttle would be the wrong tool.',
      'The question is only **which** values to drop. A good throttle drops those in the middle and keeps the first and the last.'
    ],
    stepsIntro: ['We build the function in the order for an interview: after each step, something works. The same seven calls go with us: 5, 10, 15, 20 and 30 degrees at 0, 80, 150, 240 and 330 ms, then a pause, then 10 and 0 degrees at 900 and 960 ms. The wait is 200.'],
    steps: [
      {
        title: 'keep the limit with four lines',
        body: [
          'The smallest throttle stores one time stamp. If the last run was less than `wait` ago, it returns. If not, it notes the time and calls `fn`. This is version 1 in the first walk.',
          'Two details are worth saying aloud. The returned function is a **normal** function, so `this` reaches `fn`. And `lastRun` begins with `-Infinity`, not with 0. `performance.now()` counts from the start of the page, so with 0 a touch in the first 200 ms after loading would be refused, although nothing has run yet.',
          'Now play the seven calls. 5 degrees run at 0. 10 and 15 come too early. 20 degrees run at 240, 30 comes too early, 10 runs at 900, and the final 0 comes too early. **The slider shows 0, the boat has 10**, and no event will ever correct this, since Bram is not moving the slider any more. Say it before the interviewer does: "This version keeps the limit and loses the last value."'
        ]
      },
      {
        title: 'let the last value wait for the rest of the window',
        body: [
          'A call that comes too early must not be thrown away. It has to wait, but how long? Not a whole new period, only until the present window closes.',
          { figure: 'left' },
          'So we compute `left = lastRun + wait - now`. If it is 0 or less, the window has closed and `fn` may run. If it is more, we store the arguments and set a timer for `left` milliseconds. If a timer is already set, we store the arguments and do nothing else. `timer ??= setTimeout(…)` says exactly this.',
          { stepper: 'seven' },
          'Compare this with debounce. Debounce moves the timer with **every** call, so it waits as long as somebody keeps calling. Throttle never moves it.'
        ]
      },
      {
        title: 'make both edges optional',
        body: [
          'Not every use wants both runs.',
          { figure: 'edges' },
          '**Leading only.** An early call returns at once and is not stored. This fits when a repeat brings nothing new, such as a horn button on the boat. For a position it is wrong, as we have seen.',
          '**Trailing only.** The first call does not run. It opens a window of its own and waits for its end. This fits when the first value is often useless.',
          'One **single** call with both edges on runs once, because only a call that comes too early sets a timer.',
          'With both edges off, nothing would ever run. A silent function is hard to find in a big app, so the code throws a `TypeError` when the throttle is made.'
        ]
      },
      {
        title: 'check the pause and the exact limit',
        body: [
          'After a **long pause**, `left` is a negative number, for instance -300 at 900 ms. So the first call runs at once. Nothing had to be reset.',
          'A **short** pause is different. Suppose the last run was a trailing one at 400, and Bram touches the slider again at 500. The window lasts until 600, so this call waits.',
          '**Exactly at the limit**, `left` is 0, and the call may run.',
          'What if the page was busy and the timer is late? If a new event is handled before it, `left` is negative, so `run` starts at once with the newest value and removes the late timer. If the timer comes first, the event waits for the next window. Both ways the gap stays at 200 or more.',
          { callout: { kind: 'version', paras: ['Real timers are not exact. MDN says that the delay is converted to a whole number, so 119.6 would become 119. That is why the code uses `Math.ceil`. In a test in Node 26, some gaps were still up to half a millisecond too short, with es-toolkit too. If the other side counts strictly, choose a wait that is a few milliseconds longer.'] } }
        ]
      },
      {
        title: 'add cancel, and decide about the limit',
        body: [
          'Bram sees a duck in front of the boat and presses "Stop" at 360 ms. At this moment 30 degrees are still waiting for 400. Without `cancel`, the stop is sent and the rudder turns **after** it.',
          { figure: 'cancel' },
          '`cancel` removes the timer and the stored call. But should it also forget `lastRun`? Libraries often do. The page of es-toolkit says that after `cancel` "the next call runs immediately". For a label on the screen this is fine. For the radio it breaks the promise: a run at 200, a cancel at 360 and a run at 380 are only 180 ms apart, and a program that calls `cancel` often could send without any limit.',
          'The version here **keeps** `lastRun`. "Forget what is waiting" and "allow more than before" are two different wishes. If your interviewer wants both, it is one more line: `lastRun = -Infinity`.',
          'Call `cancel` too when this part of the page disappears.'
        ]
      },
      {
        title: 'expect trouble inside fn',
        body: [
          '`fn` is code that you do not know. Two things can happen in it, and one habit covers both: `run` **first tidies up and then calls** `fn`.',
          '**`fn` calls the throttled function again**, perhaps because the radio asks for a repeat. `lastRun` is already set, so this nested call is too early. It is stored and runs one window later. If the tidying came after `fn`, it would delete the arguments of the nested call, and its timer would then call `fn` with nothing. In a trial with the wrong order, the boat received `undefined` degrees.',
          '**`fn` throws.** On the leading edge, the error goes to the caller. In the timer there is no caller, so it becomes an uncaught error. In both cases the next call still works, because timer and arguments are already empty. The failed run counts for the limit, because the message may have been half sent.',
          'And `this`? It is stored together with the arguments and belongs to the latest call. With `boat.steer = throttle(…)`, `fn` sees `boat` also when the timer makes the call.'
        ]
      },
      {
        title: 'compare the designs, then prove yours',
        body: [
          { table: { title: 'Four designs, the same seven calls', head: ['Design', 'Runs (ms: degrees)', 'What is wrong with it'], rows: [
            ['time stamp only', '0: 5, 240: 20, 900: 10', 'The last value is lost.'],
            ['timer only, a full `wait` from the first early call', '200: 15, 440: 30, 1,100: 0', 'The first value is late, and so is the rhythm.'],
            ['`setInterval` that sends the newest value', '200: 15, 400: 30, 1,000: 0', 'The first value is late, and it wakes up for ever.'],
            ['time stamp and remaining time', '0: 5, 200: 15, 400: 30, 900: 10, 1,100: 0', 'Nothing for this job, but it has the most lines.']
          ], note: 'In ten seconds the interval woke up 50 times for three runs. The last design used three timers.' } },
          'The interval fits when a game sends its state all the time anyway. But you must stop it by hand.',
          'To **test** a throttle, replace the clock. The last walk contains a pretend one in about 20 lines, so you need no test library. Then check the time **and** the value of each run, and not only how many there are.',
          { callout: { kind: 'warn', paras: ['The mock timers of `node:test` move `setTimeout` and `Date`, but in Node 26.15.1 they did not move `performance.now()`. A throttle that measures with it then never sees any time pass.'] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What to say while typing' },
      { table: { title: 'A plan for 20 minutes', head: ['Minutes', 'Write', 'Say'], rows: [
        ['0 to 2', 'the name and the arguments', '"May the first call run at once? Must the last one arrive?"'],
        ['2 to 5', 'version 1 with the time stamp', '"The limit holds. The last value is still lost, I fix that next."'],
        ['5 to 10', '`left`, the timer, `run`', '"I wait for the rest of the window, and I tidy up before I call `fn`."'],
        ['10 to 14', 'the two options and `cancel`', '"`cancel` drops the waiting call. I keep the limit, unless you want it differently."'],
        ['14 to 20', 'a time line of calls, played by hand', '"One call, a call at the limit, a nested call, an error."']
      ], note: 'After minute 10 you already have a correct throttle with both edges.' } }
    ],
    staffIntro: 'A staff-level answer adds four points: who really enforces the limit, how to replace a library safely, where the number comes from, and when a fixed rhythm is the wrong idea.',
    staffPoints: [
      { title: 'A throttle is good manners, not protection', body: [
        { figure: 'phones' },
        'The throttle lives in one page. A second phone, a second tab or a small script does not share it. So the station needs a **rate limit of its own**, and it should refuse what is too much instead of letting the queue grow. Over HTTP it answers with status 429, and `Retry-After` can say how long to wait.',
        'Both are needed. The client must also handle the 429: wait as long as asked, and then send the **newest** value, not the refused one.'
      ] },
      { title: 'Compare with a library before you replace it', body: [
        'The finished code was run beside the `throttle` of es-toolkit 1.54.0 under a pretend clock, on many thousand random patterns with nested calls and errors. The runs were the same. Three differences remain, and each has a reason.',
        { table: { title: 'Where this version and es-toolkit differ', head: ['Situation', 'This version', 'es-toolkit 1.54.0'], rows: [
          ['a call soon after `cancel`', 'waits for the rest of the window', 'opens a new window at once'],
          ['the page was busy and the timer is late', 'asks the clock, so the window is closed', 'the window stays open until its timer has run'],
          ['both edges off', 'throws a `TypeError`', 'never runs, without a message']
        ], note: 'It also has `flush` and an `AbortSignal`, and it names the edges in a list: `edges: [\'leading\']`.' } },
        'The second row comes from another design. es-toolkit uses no clock. Each run sets a timer, and while this timer exists, the window is open. This is elegant, but with the leading edge alone a call can be refused although its 200 ms have passed.'
      ] },
      { title: 'Take the number from the other side', body: [
        'Why 200? Because the link carries five messages a second. Measure how long one message takes, then add a small margin.',
        'Then watch the **age of a value** when it reaches the rudder. If this age grows while Bram steers, there is a queue somewhere, and the wait is too short.'
      ] },
      { title: 'When answers vary, let the answer set the rhythm', body: [
        'A throttle limits how often something **starts**. If one message suddenly takes 600 ms, a wait of 200 lets three run at once, and they may arrive in the wrong order.',
        'Then a different rule is better: keep the newest value, and send it when the previous message has been **answered**. It needs a time limit, so that one lost answer does not stop the steering for ever.'
      ] }
    ],
    walks: [
      { label: 'throttle-first.mjs: the four lines, and the last value saved', lang: 'js',
        code: `// throttle-first.mjs: version 1, the limit holds, but the end gets lost
export function throttle1(fn, wait) {
  let lastRun = -Infinity;
  return function (...args) {
    if (performance.now() - lastRun < wait) return;
    lastRun = performance.now();
    fn.apply(this, args);
  };
}

// version 2: what comes too early waits for the rest of the window
export function throttle2(fn, wait) {
  let lastRun = -Infinity, timer, args, self;
  function run() {
    const a = args, s = self;
    clearTimeout(timer);
    timer = args = self = undefined;
    lastRun = performance.now();
    fn.apply(s, a);
  }
  return function (...list) {
    args = list;
    self = this;
    const left = lastRun + wait - performance.now();
    if (left <= 0) run();
    else timer ??= setTimeout(run, Math.ceil(left));
  };
}`,
        notes: [
          '`throttle1` is a complete answer to "at most once in 200 ms". Its whole memory is one number.',
          '`throttle2` differs in one idea: too early means "wait", not "go away". Each call overwrites `args` and `self`.',
          '`run` is called directly and by the timer. Its `clearTimeout` matters only if a late timer is still waiting.',
          'With the seven calls, version 1 ended with 10 degrees and version 2 with 0.'
        ] },
      { label: 'throttle.mjs: the finished version', lang: 'js',
        code: `// throttle.mjs: at most one run in each period of wait milliseconds
export function throttle(fn, wait, { leading = true, trailing = true } = {}) {
  if (!leading && !trailing) throw new TypeError('leading and trailing are both off');

  let lastRun = -Infinity;   // no run yet
  let timer, args, self;     // the appointment, and the call that waits

  function run() {
    const a = args, s = self;
    clearTimeout(timer);
    timer = args = self = undefined;   // first tidy up, then call fn
    lastRun = performance.now();
    fn.apply(s, a);
  }

  function throttled(...list) {
    const left = lastRun + wait - performance.now();
    if (left > 0 && !trailing) return;   // too early, and nothing may wait
    args = list;
    self = this;
    if (left <= 0 && leading) run();
    else timer ??= setTimeout(run, left > 0 ? Math.ceil(left) : wait);
  }

  throttled.cancel = () => {
    clearTimeout(timer);
    timer = args = self = undefined;   // lastRun stays, so the limit stays
  };
  return throttled;
}`,
        notes: [
          'The first line inside `throttled` asks the only question: how much of the window is left?',
          'Too early without a trailing edge: return, and store nothing.',
          'The last line covers two cases. If `left` is more than 0, the call waits for the rest. If the window is closed but `leading` is off, the call opens a window and waits for the full `wait`.',
          'The function returns nothing, because a waiting call has no result yet.'
        ] },
      { label: 'steering.mjs: the slider, the stop button and the radio', lang: 'js',
        code: `// steering.mjs: the slider, the stop button and the radio
import { throttle } from './throttle.mjs';

export function connect(slider, stopButton, radio) {
  const steer = throttle(degrees => radio.send({ rudder: degrees }), 200);

  function onInput() {
    steer(slider.valueAsNumber);
  }
  function onStop() {
    steer.cancel();                        // a waiting value must not follow
    slider.value = 0;
    radio.send({ motor: 0, rudder: 0 });   // not throttled: safety goes first
  }
  slider.addEventListener('input', onInput);
  stopButton.addEventListener('click', onStop);

  return function disconnect() {
    slider.removeEventListener('input', onInput);
    stopButton.removeEventListener('click', onStop);
    steer.cancel();
  };
}`,
        notes: [
          '`throttle` is called **once**, when the page is connected. Inside `onInput` it would make a new throttle for each value, and each would let its first call through.',
          'The value is read in `onInput` and handed on as a number. The throttle keeps the number, not the event.',
          '`onStop` shows the order: first cancel, then send. The stop itself goes past the throttle. A message that is a matter of safety must not wait behind a rudder position.',
          '`disconnect` removes the listeners and cancels. In Chrome 159, no message was sent after it.'
        ] },
      { label: 'throttle.test.mjs: a pretend clock and six tests', lang: 'js',
        code: `// throttle.test.mjs: run it with "node --test". No test really waits.
import test from 'node:test';
import assert from 'node:assert/strict';
import { throttle } from './throttle.mjs';

// A pretend clock. It takes the place of the timers and of performance.now.
function pretendClock(t) {
  let time = 0, id = 0;
  const jobs = new Map();
  t.mock.method(performance, 'now', () => time);
  t.mock.method(globalThis, 'setTimeout', (job, delay) => {
    jobs.set(++id, { job, at: time + delay });
    return id;
  });
  t.mock.method(globalThis, 'clearTimeout', key => { jobs.delete(key); });

  return function goTo(target) {
    for (;;) {
      const next = [...jobs].sort((a, b) => a[1].at - b[1].at)[0];
      if (!next || next[1].at > target) break;
      jobs.delete(next[0]);
      time = Math.max(time, next[1].at);
      next[1].job();
    }
    time = target;
  };
}

const slider = [[0, 5], [80, 10], [150, 15], [240, 20], [330, 30], [900, 10], [960, 0]];

// Plays the calls and returns [time, value] of every run.
function play(t, options, calls = slider) {
  const goTo = pretendClock(t), runs = [];
  const steer = throttle(v => runs.push([performance.now(), v]), 200, options);
  for (const [at, value] of calls) { goTo(at); steer(value); }
  goTo(10_000);
  return runs;
}

test('both edges: quick start, and the last value arrives', t => {
  assert.deepEqual(play(t), [[0, 5], [200, 15], [400, 30], [900, 10], [1100, 0]]);
});
test('leading only: the last value is lost', t => {
  assert.deepEqual(play(t, { trailing: false }), [[0, 5], [240, 20], [900, 10]]);
});
test('trailing only: every window starts with a wait', t => {
  assert.deepEqual(play(t, { leading: false }), [[200, 15], [400, 30], [1100, 0]]);
});
test('one call runs once, and a call exactly at the limit may run', t => {
  assert.deepEqual(play(t, {}, [[0, 5]]), [[0, 5]]);
  assert.deepEqual(play(t, {}, [[0, 5], [200, 10]]), [[0, 5], [200, 10]]);
});
test('cancel forgets the waiting value and keeps the limit', t => {
  const goTo = pretendClock(t), runs = [];
  const steer = throttle(v => runs.push([performance.now(), v]), 200);
  steer(5); goTo(80); steer(10);
  steer.cancel(); goTo(120); steer(0);
  goTo(10_000);
  assert.deepEqual(runs, [[0, 5], [200, 0]]);
});
test('a call inside fn waits, and an error does not block the next call', t => {
  const goTo = pretendClock(t), runs = [];
  const steer = throttle(v => {
    runs.push([performance.now(), v]);
    if (v === 5) steer(6);
    if (v === 6) throw new Error('radio is off');
  }, 200);
  steer(5);
  assert.throws(() => goTo(200), /radio is off/);
  steer(7); goTo(10_000);
  assert.deepEqual(runs, [[0, 5], [200, 6], [400, 7]]);
});`,
        notes: [
          '`pretendClock` keeps a list of jobs with their times. `goTo(400)` runs all jobs up to 400 in the right order and sets the time for each one. After each test, `t.mock.method` puts the real functions back.',
          '`play` returns the time and the value of every run. The first three tests are the rows of the figure with the seven calls.',
          'The fifth test fixes the decision about `cancel`. If somebody later resets `lastRun` there, the expected 200 becomes 120 and the test fails.',
          'All six tests passed with Node 26.15.1, in less than a tenth of a second.'
        ] }
    ],
    demos: [
      {
        title: 'Steer the boat',
        intro: 'The station sends five messages a second and puts the rest into a queue. Play Bram\'s movement, two seconds with 200 values that end at 30 degrees, or move the slider yourself. Then change the throttle and compare where the boat ends.',
        markup: `<div class="demo-controls"><label>Throttle <select class="rb-mode"><option value="none">none, send every value</option><option value="leading">leading only</option><option value="trailing">trailing only</option><option value="both">both edges</option></select></label><button type="button" class="rb-play">Play Bram's movement</button><label>Rudder <input type="range" class="rb-slider" min="-45" max="45" step="1" value="0"></label></div>
          <div class="demo-stage"><div class="rb-pond"></div><p>Slider: <strong class="rb-want">0</strong> degrees, boat: <strong class="rb-has">0</strong> degrees</p><p>Values: <span class="rb-in">0</span>, given to the station: <span class="rb-out">0</span>, waiting in the queue: <strong class="rb-wait">0</strong></p></div><p class="demo-readout rb-read" aria-live="polite"></p>`,
        css: '.rb-pond svg{display:block;width:100%;max-width:420px;height:auto}.rb-water{fill:#164e63}.rb-hull{fill:#fbbf24}.rb-rudder{stroke:#f87171;stroke-width:7;stroke-linecap:round}.rb-goal{stroke:#e2e8f0;stroke-width:2;stroke-dasharray:4 4}:root[data-theme="light"] .rb-water{fill:#bae6fd}:root[data-theme="light"] .rb-hull{fill:#b45309}:root[data-theme="light"] .rb-rudder{stroke:#b91c1c}:root[data-theme="light"] .rb-goal{stroke:#0f172a}',
        js(root, G) {
          const $ = s => root.querySelector(s), slider = $('.rb-slider');
          function throttle(fn, wait, { leading = true, trailing = true } = {}) {
            let lastRun = -Infinity, timer, args;
            function run() { const a = args; clearTimeout(timer); timer = args = undefined; lastRun = performance.now(); fn(...a); }
            function throttled(...list) {
              const left = lastRun + wait - performance.now();
              if (left > 0 && !trailing) return;
              args = list;
              if (left <= 0 && leading) run(); else timer ??= setTimeout(run, left > 0 ? Math.ceil(left) : wait);
            }
            throttled.cancel = () => { clearTimeout(timer); timer = args = undefined; };
            throttled.waits = () => timer !== undefined;
            return throttled;
          }
          const rudder = G.el('svg:line', { class: 'rb-rudder', x1: 90, y1: 60, x2: 40, y2: 60 }), goal = G.el('svg:line', { class: 'rb-goal', x1: 90, y1: 60, x2: 30, y2: 60 });
          G.put($('.rb-pond'), G.el('svg:svg', { viewBox: '0 0 420 120', role: 'img', 'aria-labelledby': 'rb-t rb-d' }, G.el('svg:title', { id: 'rb-t' }, 'The boat from above'), G.el('svg:desc', { id: 'rb-d' }, 'The thick line is the rudder of the boat, the dashed line is the position of the slider.'), G.el('svg:rect', { class: 'rb-water', x: 0, y: 0, width: 420, height: 120, rx: 10 }), G.el('svg:path', { class: 'rb-hull', d: 'M90 36 H260 Q330 40 360 60 Q330 80 260 84 H90 Z' }), goal, rudder));
          let queue = [], busy = null, want = 0, has = 0, ins = 0, outs = 0, player = null, playing = false, steer, said = '';
          const say = text => { if (text !== said) { said = text; G.put($('.rb-read'), text); } };
          function draw() {
            G.put($('.rb-want'), want); G.put($('.rb-has'), has); G.put($('.rb-in'), ins); G.put($('.rb-out'), outs); G.put($('.rb-wait'), queue.length);
            rudder.setAttribute('transform', 'rotate(' + has + ' 90 60)'); goal.setAttribute('transform', 'rotate(' + want + ' 90 60)');
            if (playing) say('Bram is moving the slider.');
            else if (!ins) say('Play the movement, or move the slider.');
            else if (queue.length) say('The slider stands still, but the station still works through old values.');
            else if (steer.waits && steer.waits()) say('The last value waits for the end of the window.');
            else say(has === want ? 'The boat does what the slider shows.' : 'Nothing is waiting any more, and the boat has the wrong angle: the last value was lost.');
          }
          function pump() { if (busy || !queue.length) return; has = queue.shift(); busy = setTimeout(() => { busy = null; pump(); draw(); }, 200); }
          const send = v => { outs++; queue.push(v); pump(); draw(); };
          function reset() {
            clearInterval(player); clearTimeout(busy); if (steer && steer.cancel) steer.cancel();
            busy = null; queue = []; playing = false; ins = outs = want = has = 0; slider.value = 0;
            const m = $('.rb-mode').value; steer = m === 'none' ? send : throttle(send, 200, { leading: m !== 'trailing', trailing: m !== 'leading' }); draw();
          }
          function move(v) { want = v; ins++; steer(v); }
          slider.addEventListener('input', () => { if (playing) { clearInterval(player); playing = false; } move(Number(slider.value)); draw(); });
          $('.rb-play').addEventListener('click', () => {
            reset(); playing = true; const start = performance.now(); let i = 0;
            player = setInterval(() => {
              const due = Math.min(200, Math.floor((performance.now() - start) / 10) + 1);
              while (i < due) { move(Math.round(30 * Math.sin(4.5 * Math.PI * i / 199))); i++; }
              slider.value = want; if (i === 200) { clearInterval(player); playing = false; } draw();
            }, 10);
          });
          $('.rb-mode').addEventListener('change', reset); reset();
        },
        read: 'Without a throttle the queue grows, and the boat repeats old movements for more than half a minute. With "leading only" the queue stays empty, but the boat normally ends at a wrong angle. With "trailing only" and "both edges" it ends at 30 degrees, at most a moment after the slider.'
      },
      {
        title: 'The memory of the throttle',
        intro: 'Here the clock stands still until you move it. Make a call, move the time, and watch the memory. Or play the seven calls of this guide.',
        markup: `<div class="demo-controls"><label>Edges <select class="nb-edge"><option value="both">both</option><option value="leading">leading only</option><option value="trailing">trailing only</option></select></label><button type="button" class="nb-call">Call with the next value</button><button type="button" class="nb-40">+40 ms</button><button type="button" class="nb-200">+200 ms</button><button type="button" class="nb-cancel">cancel()</button><button type="button" class="nb-seven">Play the seven calls</button><button type="button" class="nb-reset">Start again</button></div>
          <div class="demo-stage"><p>Now: <strong class="nb-now"></strong>, wait: 200 ms, next value: <strong class="nb-next"></strong></p><table><thead><tr><th scope="col">Variable</th><th scope="col">Value</th></tr></thead><tbody class="nb-state"></tbody></table><p>Calls: <span class="nb-calls"></span></p><p>Runs: <strong class="nb-runs"></strong></p></div><p class="demo-readout nb-read" aria-live="polite"></p>`,
        css: '.nb-state td{font-family:ui-monospace,Menlo,Consolas,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s), values = [5, 10, 15, 20, 30, 10, 0], say = n => n.toLocaleString('en-GB');
          let time, k, lastRun, timer, args, runs, calls;
          const lead = () => $('.nb-edge').value !== 'trailing', trail = () => $('.nb-edge').value !== 'leading';
          function run() { const a = args; timer = args = undefined; lastRun = time; runs.push([time, a]); }
          function goTo(t) { let text = ''; if (timer !== undefined && timer <= t) { time = timer; run(); text = 'The timer woke at ' + say(time) + ' and fn ran with ' + runs[runs.length - 1][1] + '.'; } time = t; return text; }
          function call(v) {
            const left = lastRun + 200 - time; calls.push([time, v]);
            if (left > 0 && !trail()) return 'Too early: ' + left + ' ms are left. Without a trailing edge the value ' + v + ' is dropped.';
            args = v;
            if (left <= 0 && lead()) { run(); return 'The window is closed, so fn runs at once with ' + v + '.'; }
            if (timer !== undefined) return 'The timer is already set for ' + say(timer) + '. Only the stored value changes, to ' + v + '.';
            timer = time + (left > 0 ? left : 200); return left > 0 ? 'Too early: ' + left + ' ms are left. The value ' + v + ' waits, and the timer is set for ' + say(timer) + '.' : 'The leading edge is off. The value ' + v + ' opens a window and waits for 200 ms.';
          }
          const list = l => l.length ? l.map(([t, v]) => say(t) + ' ms: ' + v).join(', ') : 'none';
          function draw(text) {
            const left = lastRun + 200 - time;
            G.put($('.nb-now'), say(time) + ' ms'); G.put($('.nb-next'), values[k % 7]); G.put($('.nb-calls'), list(calls)); G.put($('.nb-runs'), list(runs));
            G.put($('.nb-state'), [['lastRun', lastRun === -Infinity ? '-Infinity' : say(lastRun)], ['left', left > 0 ? say(left) : left === -Infinity ? '-Infinity, may run' : say(left) + ', may run'], ['timer', timer === undefined ? 'none' : 'set for ' + say(timer)], ['args', args === undefined ? 'empty' : String(args)]].map(([n, v]) => G.el('tr', {}, G.el('th', { scope: 'row' }, n), G.el('td', {}, v))));
            G.put($('.nb-read'), text);
          }
          function reset() { time = k = 0; lastRun = -Infinity; timer = args = undefined; runs = []; calls = []; }
          const pass = ms => draw(goTo(time + ms) || 'Time passed, and no timer woke up.');
          $('.nb-call').addEventListener('click', () => { const text = call(values[k % 7]); k++; draw(text); });
          $('.nb-40').addEventListener('click', () => pass(40)); $('.nb-200').addEventListener('click', () => pass(200));
          $('.nb-cancel').addEventListener('click', () => { const had = args !== undefined; timer = args = undefined; draw(had ? 'The waiting value is gone. lastRun stays, so the limit still holds.' : 'Nothing was waiting.'); });
          $('.nb-seven').addEventListener('click', () => {
            reset(); [0, 80, 150, 240, 330, 900, 960].forEach((t, i) => { goTo(t); call(values[i]); k++; }); goTo(1200);
            const last = runs[runs.length - 1][1]; draw('Seven calls, ' + runs.length + ' runs. The slider ends at 0, the boat at ' + last + '.' + (last ? ' The last value was lost.' : ''));
          });
          const again = () => { reset(); draw('Nothing has happened yet.'); };
          $('.nb-reset').addEventListener('click', again); $('.nb-edge').addEventListener('change', again); again();
        },
        read: 'Make a call, move on by 40 ms and make two more calls. The first of the two sets the timer, the second only changes the stored value. Then press cancel() and call again before the 200 ms are over: the value still has to wait. "Play the seven calls" shows the rows of the figure with the four combinations.'
      }
    ],
    mistakes: [
      { wrong: 'For each early call I clear the timer and set a new one.', right: 'That is debounce. While Bram keeps moving the slider, nothing would be sent. A throttle leaves the timer alone and changes only the stored value.' },
      { wrong: 'Early calls can be dropped. The next event will come soon anyway.', right: 'There is no next event after the last one. Without the trailing edge the boat keeps a wrong angle until somebody touches the slider again.' },
      { wrong: 'An early call sets a timer for `wait` milliseconds.', right: 'It must wait for the rest of the window. With a full `wait`, the call at 240 would run at 440 instead of 400.' },
      { wrong: 'I start with `lastRun = 0`, which means "long ago".', right: 'With `performance.now()`, 0 is the moment when the page was opened. A quick first touch would be refused. Use `-Infinity`.' },
      { wrong: 'I store the first early arguments, since that call has waited longest.', right: 'The newest value is the one that the slider shows. Overwrite the arguments and `this` with every call.' },
      { wrong: 'After `cancel` everything is as new, so the next call may run at once.', right: 'That is a decision and not a law. If the limit protects something, keep `lastRun`, or `cancel` becomes a way around the limit.' },
      { wrong: 'The app is throttled to five a second, so the server cannot get more than that.', right: 'Each page counts only its own calls. Two phones send ten. The server needs its own limit, and the page must handle a 429.' }
    ],
    say: [
      'I would first ask two things: may the first call run at once, and must the last value arrive? For a slider the answer is yes twice, so I want both edges by default.',
      'I start with the time stamp version. It is four lines and keeps the limit, but it loses the last value. So a call that comes too early stores its arguments and sets one timer for the remaining time, which is last run plus wait minus now. Later calls only replace the arguments.',
      'Before I call fn, I empty the timer and the arguments and note the time. Then a nested call simply waits for the next window, and an error does not leave a broken state. Cancel removes the waiting call. I keep the time of the last run, because cancel should not open a hole in the limit, but I would check that with you.',
      'I test with a pretend clock and compare the time and value of each run. And I would add that this protects only one page. The other side still needs its own rate limit.'
    ],
    follow: [
      ['Could you build this on top of debounce?', 'Yes, with a longest waiting time equal to the wait. The guide on debounce and throttle in one design does it. If only throttle is asked for, this version is shorter and easier to explain. In a product I would not keep both designs side by side.'],
      ['How would you add flush?', 'If `args` is set, `flush` calls `run`, and that is all. But it sends before the window is over, so each `flush` may break the limit. For saving a text at the end of a page this is right. For the radio I would leave it out.'],
      ['Should the throttled function return the result of fn?', 'lodash returns the result of the last run. For every call that waits, that is an old value. I prefer to return nothing, so that nobody builds on it. If the caller needs an answer, `fn` itself should handle it.'],
      ['Is `requestAnimationFrame` a better throttle?', 'For drawing, often yes, because it follows the screen. For the radio, no. Frames usually come 60 times a second or more, which is far too often here. The right clock is the one of the slower partner: the screen for painting, the link for sending.'],
      ['What if the arguments should be collected and not replaced?', 'Then it is no longer a throttle but a batch. Store a list, and give the whole list to `fn` at the end of the window. This fits for counting events or for chat messages. Only the line that stores the arguments changes. The list needs an upper limit.']
    ],
    quiz: [
      ['Wait 200, both edges, calls at 0 and exactly at 200. How many runs?', 'Two, at 0 and at 200. The window is closed as soon as the full 200 ms have passed.'],
      ['Trailing only. The last run was at 400, and a call comes at 500. When does it run?', 'At 600. The window after the run at 400 lasts for 200 ms, and the call waits for its rest.'],
      ['Both edges, one single call. Does `fn` run twice?', 'No, once. Only a call that comes too early sets a timer, and there was none.'],
      ['Runs at 0 and 200, 30 degrees wait for 400, `cancel()` at 360, a new call with 25 at 380. What does this version do?', 'It runs at 400 with 25. The 30 is forgotten, the limit is not. A version that resets `lastRun` would run at 380.'],
      ['`fn` throws on the leading edge at 0. When can the next call run?', 'At 200 at the earliest. The failed run counts, because the time was noted before `fn` was called.'],
      ['A run at 0, and a call at 80 set the timer for 200. Then the page is frozen from 100 to 500. At 500 the browser handles a new event with 20 degrees before the timer. What is sent?', 'Only 20, at 500. The window closed long ago, so `run` starts at once and removes the late timer.'],
      ['A colleague writes `throttle(send, 200)(value)` inside the listener. What goes wrong?', 'Each event makes a new throttle with an empty memory, and its first call runs at once. All 200 values are sent.']
    ],
    takeaways: [
      'A throttle lets a function run at most once per window and drops values in the middle.',
      'The time stamp version is four lines long, and it loses the last value.',
      'An early call waits for `lastRun + wait - now`, not for a full period.',
      'Later early calls replace the arguments and leave the timer alone.',
      'Tidy up before calling `fn`, so that nested calls and errors do no harm.',
      'Decide whether `cancel` keeps the limit, and say so.',
      'Test the time and the value of each run with a pretend clock.',
      'A throttle in the page never replaces a rate limit on the other side.'
    ],
    related: ['debounce-throttle-full', 'debounce', 'event-loop', 'closures', 'cancellation-abort-backpressure'],
    staff: [
      'Give the receiving side its own limit, and handle status 429 with `Retry-After` in the client.',
      'Run your version beside a library on random calls, and be able to explain every difference.',
      'Derive the wait from the measured time of one message, and watch the age of the values that arrive.',
      'If the time per message varies, send the newest value when the last answer has come.'
    ],
    sources: [
      ['MDN Glossary: Throttle', 'https://developer.mozilla.org/en-US/docs/Glossary/Throttle'],
      ['MDN: setTimeout, delays and their limits', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout'],
      ['MDN: performance.now()', 'https://developer.mozilla.org/en-US/docs/Web/API/Performance/now'],
      ['MDN: 429 Too Many Requests', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429'],
      ['es-toolkit Docs: throttle', 'https://es-toolkit.dev/reference/function/throttle.html'],
      ['Node.js Docs: mocking in the test runner', 'https://nodejs.org/api/test.html#mocking']
    ],
    portal: {
      good: [
        'Compute `left = lastRun + wait - now`. If it is 0 or less, run at once. If not, store the latest arguments and set one timer for the rest, so the last value always arrives.',
        'Tidy up before calling `fn`, let `cancel` drop the waiting call but keep `lastRun`, and remember that the server still needs its own rate limit.'
      ],
      code: { lang: 'js', tags: ['async', 'performance', 'closures'], src: "const left = lastRun + wait - performance.now();\nif (left > 0 && !trailing) return;\nargs = list;\nself = this;\nif (left <= 0 && leading) run();\nelse timer ??= setTimeout(run, left > 0 ? Math.ceil(left) : wait);" }
    }
  });
})();
