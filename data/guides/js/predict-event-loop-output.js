(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the scratchpad with three columns.
  const col = (x, w, k, title, items) => `${T(x + w / 2, 50, title, 'd-bold d-mid')}<rect class="${k}" x="${x}" y="60" width="${w}" height="150" rx="8"/>${items.map((s, i) => T(x + 12, 82 + i * 19, s, 'd-small')).join('')}`;
  const fr = (printed, micro, tasks, note, k = 'd-dim') => `${T(360, 22, 'pressNext(42): the scratchpad', 'd-dim d-mid')}${col(12, 260, 'f-grey', 'printed', printed)}${col(288, 200, 'f-green', 'microtasks', micro)}${col(504, 204, 'f-blue', 'tasks and frames', tasks)}${T(360, 234, note, k + ' d-mid')}`;
  const P1 = ['press 42', 'executor: lock the counter'], P2 = [...P1, 'async: start saving', 'press handler ends'];

  registerGuide('predict-event-loop-output', {
    schema: 2,
    id: 'predict-event-loop-output', track: 'js', order: 24, level: 'Hard',
    title: 'Predict the exact output: microtasks, tasks, rAF, MessageChannel, and Node phases',
    concepts: ['javascript', 'event-loop', 'microtasks', 'node'],
    verified: '2026-12-25',
    goal: 'A post office queue screen logged "unlock the counter" before "update the count" on some days and after it on others, and a test that predicted the order passed in one Node file and failed in another. Nothing was random: every line followed a rule. By the end of this guide you will be able to trace any mix of sync code, promises, `await`, timers, messages and animation frames on paper, say which parts of the order the standards fix and which they leave open, and apply the different rules of Node, including the one that changed between CommonJS and ES modules.',
    question: ['Predict the exact output: microtasks, tasks, rAF, MessageChannel, and Node phases.'],
    ask: [
      'Trace a snippet with sync code, a `new Promise` executor, `await`, `queueMicrotask`, `setTimeout(0)` and `requestAnimationFrame`.',
      'Why can a `MessageChannel` message run sooner than a nested `setTimeout(0)`?',
      'In Node, compare `process.nextTick`, `Promise.then`, `setTimeout(0)` and `setImmediate`.',
      'Does `requestAnimationFrame` run before or after `setTimeout(0)`?'
    ],
    plain: 'JavaScript does one thing at a time and keeps several waiting lists. In what order does it take jobs from those lists, which orders are promised, and which depend on the browser, the machine or the kind of file?',
    expects: [
      'That you trace with a **written table**: printed output, microtasks, tasks.',
      'That you spot the **sync traps**: the executor, an async function before its first `await`, the expression after `await`.',
      'That you drain **all** microtasks, including new ones, before the next task.',
      'That you say where the standards leave the order **open**: tasks from different sources, frames, Node\'s top-level timer race.',
      'That you know Node\'s extra queue, `process.nextTick`, and that **ES modules** run promise jobs first.'
    ],
    words: [
      ['Call stack', 'The functions running right now. Nothing waiting can run until it is empty.'],
      ['Task', 'A unit of work the event loop picks one at a time: a timer, a click, a message. Older texts say macrotask.'],
      ['Task source', 'Where a task comes from, such as timers or posted messages. Each source feeds its own queue.'],
      ['Microtask', 'A small job that runs as soon as the stack is empty, before the next task: `then` callbacks, `queueMicrotask`, the rest of an `async` function after `await`.'],
      ['Microtask checkpoint', 'The moment the browser runs every waiting microtask, and every one those add, until none is left.'],
      ['Executor', 'The function passed to `new Promise(fn)`. It runs at once, synchronously.'],
      ['Settled', 'A promise that is fulfilled or rejected. Its `then` callbacks are queued only then.'],
      ['Rendering opportunity', 'A moment when the browser can show a new frame, about every 16.7 ms at 60 Hz. Hidden tabs get fewer or none.'],
      ['`requestAnimationFrame` (rAF)', 'Asks for a callback just before the next frame is drawn.'],
      ['`MessageChannel`', 'Two connected ports. A message posted on one arrives as a task on the other.'],
      ['Timer clamping', 'The HTML rule that a nested `setTimeout` waits at least 4 ms once timers are nested more than five deep.'],
      ['`process.nextTick`', 'A Node queue that runs before promise jobs whenever Node drains its queues, in CommonJS code.'],
      ['`setImmediate`', 'A Node callback for the check phase, right after Node has handled I/O.'],
      ['Libuv phases', 'The fixed order in which Node\'s loop handles timers, I/O, `setImmediate` and close events.']
    ],
    prereqs: [['event-loop', 'how tasks, microtasks and rendering take turns, with a long job'], ['async-js', 'promises and `await` at the first level'], ['promise-combinators', 'how promises settle and chain']],
    analogy: {
      title: 'the post office counter',
      paras: [
        'A clerk serves one customer at a time and never stops in the middle. While serving, the clerk may note small follow-ups on a sticky pad: "stamp this", "print a receipt". Before calling the next ticket, the clerk clears the whole pad, including notes added while clearing it. Then the next ticket is called. The pad is the microtask queue; the tickets are tasks.',
        'But there are several ticket machines: one for parcels, one for pensions, one for the window cleaner\'s reminders. Which machine the clerk calls from next is the office\'s choice, and on a busy day parcels might jump ahead. Every hour or so the notice board is redrawn, but only between customers. So the order inside the pad is fixed, the order between machines is not, and the board changes **between** customers, never during one. That is all you need to predict output, and to know when not to.'
      ]
    },
    figures: [
      {
        id: 'loop', viewBox: '0 0 720 242', title: 'One turn of the browser\'s event loop',
        desc: 'Four boxes in a row: one task, such as a click or a timer; then all microtasks until the queue is empty; then render, only if a frame is due, which means animation frame callbacks, style, layout and paint; then the next task. An arrow leads back to the start.',
        caption: 'Run **one** task, then **every** microtask, then maybe a frame. The frame is optional each turn, which is why rAF has no fixed place next to timers.',
        svg: `${B(12, 60, 150, 64, 'f-blue', ['one task', 'd-bold'], ['a click, a timer', S])}${A('M162 92 H190')}${B(198, 60, 170, 64, 'f-green', ['all microtasks', 'd-bold'], ['until the queue is empty', S])}${A('M368 92 H396')}
          ${B(404, 60, 150, 64, 'f-purple', ['render?', 'd-bold'], ['only if a frame is due', S])}${A('M554 92 H582')}${B(590, 60, 118, 64, 'f-grey', ['next task'])}
          ${L('M479 124 V150', ' d-dash')}${B(404, 152, 150, 46, 'f-purple', ['rAF, style, layout, paint', R])}
          ${A('M649 124 V220 H87 V130')}${T(360, 238, 'and round again', 'd-dim d-small d-mid')}`
      },
      {
        id: 'queues', viewBox: '0 0 720 262', title: 'The queues when the handler has finished',
        desc: 'Four columns after the sync part of pressNext(42). Printed so far: press 42, executor lock the counter, async start saving, press handler ends. Microtask queue: then ticket called, microtask update the count, async saved. Task queues: timers holds send analytics; posted messages holds play chime. Frame list: draw Now serving.',
        caption: 'Microtasks wait in **one** queue, in order. Tasks wait in **separate** queues per source, and the frame waits for a rendering opportunity.',
        svg: `${T(112, 28, 'printed so far', 'd-dim d-mid')}${T(312, 28, 'microtask queue', 'd-dim d-mid')}${T(482, 28, 'task queues', 'd-dim d-mid')}${T(640, 28, 'frame list', 'd-dim d-mid')}
          ${B(12, 40, 200, 200, 'f-grey', ['press 42', R], ['executor: lock', R], ['async: start saving', R], ['press handler ends', R])}
          ${B(232, 40, 160, 200, 'f-green', ['1. then: called', R], ['2. microtask: count', R], ['3. async: saved', R])}
          ${B(412, 40, 140, 92, 'f-blue', ['timers', S], ['send analytics', R])}${B(412, 148, 140, 92, 'f-blue', ['posted messages', S], ['play chime', R])}
          ${B(572, 40, 136, 200, 'f-purple', ['when a frame', S], ['is due:', S], ['draw "Now serving"', R])}`
      },
      {
        id: 'chains', viewBox: '0 0 720 210', title: 'Two promise chains take turns',
        desc: 'Two chains, A then B and C then D, both starting from a resolved promise. They run in the order A, C, B, D. B is queued only when A has run, by which time C is already waiting, so C runs first. The same holds for D after C.',
        caption: 'A `then` callback is queued when its promise **settles**, not when `.then` is written. So chains **interleave**: A C B D.',
        svg: `${['1st', '2nd', '3rd', '4th'].map((n, i) => T(110 + i * 170, 192, n, 'd-dim d-mid')).join('')}
          ${T(12, 70, 'chain 1', 'd-bold')}${T(12, 150, 'chain 2', 'd-bold')}
          ${B(70, 46, 80, 44, 'f-green', ['A', 'd-bold'])}${B(410, 46, 80, 44, 'f-green', ['B', 'd-bold'])}${A('M150 68 H402', '-good')}${T(276, 60, 'queued when A ran', 'd-good d-small d-mid')}
          ${B(240, 126, 80, 44, 'f-blue', ['C', 'd-bold'])}${B(580, 126, 80, 44, 'f-blue', ['D', 'd-bold'])}${A('M320 148 H572')}${T(446, 140, 'queued when C ran', 'd-dim d-small d-mid')}`
      },
      {
        id: 'node', viewBox: '0 0 720 262', title: 'Node\'s loop and its two extra queues',
        desc: 'Five phases in a row: timers for setTimeout, pending for some system errors, poll for I/O callbacks, check for setImmediate, close for close events, and back to timers. Below: after every callback, Node runs the nextTick queue and then the promise queue. In an ES module the first drain runs promises first.',
        caption: 'An I/O callback runs in **poll**, and **check** comes next, so inside it `setImmediate` always beats `setTimeout(0)`. At the top level, either can win.',
        svg: `${[['timers', 'setTimeout'], ['pending', 'system errors'], ['poll', 'I/O callbacks'], ['check', 'setImmediate'], ['close', 'close events']].map(([a, b], i) => `${B(12 + i * 144, 40, 120, 60, i === 2 ? 'f-orange' : i === 3 ? 'f-green' : 'f-blue', [a, 'd-bold'], [b, S])}${i < 4 ? A(`M${132 + i * 144} 70 H${150 + i * 144}`) : ''}`).join('')}
          ${A('M648 100 V130 H72 V106')}${T(360, 124, 'round again', 'd-dim d-small d-mid')}
          ${B(12, 156, 330, 70, 'f-green', ['after every callback:', 'd-bold'], ['1. nextTick queue, 2. promise queue', R])}${B(378, 156, 330, 70, 'f-yellow', ['in an ES module, the first drain:', 'd-bold'], ['promise queue, then nextTick', R])}
          ${T(360, 250, 'measured in Node 24.24.0', 'd-dim d-small d-mid')}`
      },
      {
        id: 'clamp', viewBox: '0 0 720 214', title: 'Ten nested timers against ten messages',
        desc: 'Two bars on one time scale. Ten setTimeout(0) calls, each started from the one before: the first six have no minimum delay, the seventh to tenth must each wait at least 4 ms, so at least 16 ms in total. Ten messages posted one after another through a MessageChannel: no minimum delay. Node has no 4 ms rule; there setTimeout(0) means 1 ms.',
        caption: 'The HTML Standard adds **at least 4 ms** to each timer nested more than five deep. Messages have no such floor. Bars show the minimum, to scale.',
        svg: `${T(12, 60, 'setTimeout(0) x 10', 'd-bold')}<rect class="f-blue" x="210" y="40" width="4" height="30" rx="2"/>${[0, 1, 2, 3].map(i => `<rect class="f-orange" x="${214 + i * 120}" y="40" width="120" height="30" rx="2"/>${T(274 + i * 120, 60, 'timer ' + (7 + i), 'd-small d-mid')}`).join('')}
          ${T(12, 120, 'MessageChannel x 10', 'd-bold')}<rect class="f-green" x="210" y="100" width="4" height="30" rx="2"/>${T(224, 120, 'no minimum', 'd-small')}
          ${L('M210 150 H700')}${[0, 4, 8, 12, 16].map(ms => `${L(`M${210 + ms * 30} 146 V154`)}${T(210 + ms * 30, 172, ms + ' ms', 'd-dim d-small d-mid')}`).join('')}
          ${T(360, 204, 'timers 1 to 6: no floor; 7 to 10: at least 4 ms each', 'd-dim d-mid')}`
      }
    ],
    steppers: [{
      id: 'trace', viewBox: '0 0 720 246', title: 'Tracing pressNext(42) on paper',
      desc: 'Seven frames of a three-column scratchpad: printed, microtasks, tasks and frames. 1: press 42 and the executor print; then ticket called is queued; the timer is queued. 2: the handler finishes, adding the count microtask, the async continuation, the message task and the frame. 3: then ticket called runs and queues then unlock at the end. 4: count and async saved run. 5: then unlock runs; the microtask queue is empty. 6: one task runs, the timer or the message, in either order. 7: the frame runs when a rendering opportunity comes, before, between or after the tasks.',
      svg: `<g class="step-frame" data-caption="Step 1: sync code runs top to bottom. press 42 prints. setTimeout queues a timer task. The executor of new Promise runs at once and prints, and resolve() queues the first then callback.">${fr(P1, ['then: ticket called'], ['timer: analytics'], 'the executor runs now, its then later')}</g>
        <g class="step-frame" data-caption="Step 2: queueMicrotask adds a job. The async function prints until its first await, then pauses and queues its continuation. postMessage adds a message task, rAF adds a frame callback, and the handler ends.">${fr(P2, ['then: ticket called', 'microtask: count', 'async: saved'], ['timer: analytics', 'message: chime', 'frame: when due'], 'the stack is empty: start draining')}</g>
        <g class="step-frame" data-caption="Step 3: the first microtask runs and prints. Its promise settles, which queues the second then at the END of the queue, behind the two jobs already waiting.">${fr([...P2, 'then: ticket 42 called'], ['microtask: count', 'async: saved', 'then: unlock'], ['timer: analytics', 'message: chime', 'frame: when due'], 'a new microtask joins the back of the queue')}</g>
        <g class="step-frame" data-caption="Step 4: the count job and the async continuation run, in the order they were queued.">${fr([...P2, 'then: ticket 42 called', 'microtask: update the count', 'async: saved'], ['then: unlock'], ['timer: analytics', 'message: chime', 'frame: when due'], 'first in, first out')}</g>
        <g class="step-frame" data-caption="Step 5: the last microtask runs. Only now is the queue empty, so only now may the loop move on.">${fr([...P2.slice(1), 'then: ticket 42 called', 'microtask: update the count', 'async: saved', 'then: unlock'], [], ['timer: analytics', 'message: chime', 'frame: when due'], 'all of this was fixed by the standard', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: one task runs. The timer and the message come from different task sources, and the browser may choose either queue first. Write both answers.">${fr(['… microtasks done', 'timer or message', '(either may be first)'], [], ['the other one', 'frame: when due'], 'from here the order is the browser\'s choice', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: the frame callback runs at the next rendering opportunity. That may be before the first task, between the two, or after both. In a hidden tab it may not come for a long time.">${fr(['… microtasks done', 'tasks in some order', 'frame: draw Now serving'], [], [], 'rAF: only when a frame is due', 'd-warn')}</g>`
    }],
    bigPicture: [
      'Every output puzzle uses the same loop. Run the current script to the end. Run every microtask, including those added while draining. Pick one task. In a browser, maybe draw a frame. Repeat. The skill is to keep the queues on paper and to know which choices the standards leave to the browser or to Node.',
      { figure: 'loop' },
      'The microtask part is fully defined by the ECMAScript and HTML standards, so you can always give an exact answer for it. The task part is defined only within one source: two timers run in order, but a timer and a message do not have to. Frames come when the browser can draw. A strong answer gives the fixed order exactly and names the open points, instead of guessing them.'
    ],
    stepsIntro: ['The puzzle comes from the queue screen at Ashby Post Office, `queue.example`. When Mr Okafor at counter 3 presses "Next customer", `pressNext(42)` locks the counter, saves the ticket, updates the count, plays a chime, draws "Now serving 42" and sends analytics. Bea, the developer, traced its log. Node results come from Node 24.24.0; browser rules come from the HTML Standard, because no browser was run for this guide.'],
    steps: [
      {
        title: 'write the scratchpad before you answer',
        body: [
          'Draw three columns: what has printed, the microtask queue, the task queues. Walk the code line by line. Each scheduling call adds a line to a column; each `console.log` in sync code adds to the first column at once. Do not jump ahead to "the timer will run last": write it down and let the rules move it.',
          { figure: 'queues' },
          'This is the state when the sync part of `pressNext(42)` has finished. Four lines are printed, three microtasks wait in one queue, and two tasks wait in two separate queues, with a frame callback waiting for its moment. Everything after this point is reading the columns in the right order.'
        ]
      },
      {
        title: 'catch the three sync traps',
        body: [
          'The executor of `new Promise(fn)` runs **at once**, so "executor: lock the counter" prints before the handler ends. An `async` function runs synchronously **until its first `await`**, so "async: start saving" prints in the sync part too. And the expression after `await` is evaluated before the pause, so `await saveTicket(ticket)` calls `saveTicket` right away; only the code after it waits.',
          'A fourth trap hides in `.then`. Writing `p.then(cb)` does not queue `cb`. It queues `cb` when `p` settles, or at once if `p` has already settled. A chain of three `then`s puts one callback in the queue at a time, which is the source of most wrong answers.'
        ]
      },
      {
        title: 'drain microtasks completely, and in order',
        body: [
          { stepper: 'trace' },
          'Microtasks run first in, first out, and a microtask that adds a microtask adds it to the **back**. So in step 3 "then: unlock" waits behind the two jobs already queued, and prints last of the four. That is why the log said "update the count" before "unlock the counter": Bea\'s guess of "then, then" was wrong, not the screen.',
          { figure: 'chains' },
          '`await` costs one microtask turn when its value is a native promise or a plain value. An `async` function that **returns** a promise costs two extra turns before its caller\'s `then` runs, because the engine must adopt the inner promise. In Node 24 a `then` on `async () => Promise.resolve("p")` ran after two other `then`s that had started in the same turn. The guide on promise internals explains those turns step by step.'
        ]
      },
      {
        title: 'know what the standard leaves to the browser',
        body: [
          'Within one task source the order is fixed: two timers with the same delay run in the order they were set, and two messages run in the order they were posted. Between sources it is not. The HTML Standard says the event loop picks a task queue "in an implementation-defined manner", so a browser may run a waiting message before an earlier timer, and many give user input priority.',
          { figure: 'clamp' },
          'Timers also have a floor. Once timers are nested more than five deep, a delay below 4 ms becomes 4 ms. Ten nested `setTimeout(0)` calls therefore take at least 16 ms, while ten messages posted one after another have no floor. That is why schedulers that split long work into small pieces have used `MessageChannel` to yield, and why newer code prefers `scheduler.yield()` where it exists.'
        ]
      },
      {
        title: 'place animation frames correctly',
        body: [
          'A `requestAnimationFrame` callback runs in the rendering step, which happens only when the browser has a **rendering opportunity**: about every 16.7 ms on a 60 Hz screen, less often under load, and rarely or never in a hidden tab. So the frame in `pressNext` may run before the timer, between the timer and the message, or after both. "rAF always runs before `setTimeout(0)`" and "rAF always runs after it" are both wrong.',
          'What is fixed: all microtasks of the current task finish before any frame, every frame callback queued before the frame starts runs in that frame, and a frame callback that queues another `requestAnimationFrame` gets the **next** frame. If a change must appear on screen before something else happens, wait for a frame and then for a task after it, rather than counting on one order.'
        ]
      },
      {
        title: 'switch to Node\'s rules when the code runs there',
        body: [
          { figure: 'node' },
          'Node has no frames and no 4 ms clamp; `setTimeout(0)` means 1 ms. It has two extra pieces. `process.nextTick` callbacks run before promise jobs whenever Node drains its queues, which it does after **every** callback, also between two timers. And `setImmediate` runs in the check phase, straight after the poll phase that handles I/O.',
          'So inside an I/O callback, such as the one `fs.readFile` calls, `setImmediate` always runs before `setTimeout(0)`: 100 runs out of 100 in Node 24. At the top level of a script there is a race. Whether 1 ms has passed when the loop first checks its timers depends on the machine, and here `setTimeout` won 5 of 100 runs and `setImmediate` 95. Never let a test depend on that order.'
        ]
      },
      {
        title: 'check whether the file is CommonJS or an ES module',
        body: [
          'Bea\'s test predicted "nextTick, then, queueMicrotask". It passed in `order.cjs` and failed after the file was renamed to `order.mjs`. In Node 24.24.0, the CommonJS file printed `nextTick then queueMicrotask`; the same lines in an ES module printed `then queueMicrotask nextTick`.',
          'The reason is how an ES module runs. Node evaluates it as part of a promise-based job, so when the top-level code finishes, Node is already draining promise jobs, and the ones you queued join that drain before Node returns to its nextTick queue. Inside later callbacks, nextTick comes first again: in an ES module, a timer callback that queued both printed the nextTick job before the `then`.',
          { callout: { kind: 'version', paras: ['The Node documentation describes this ES module difference. The exact behaviour has changed between Node versions, so the output here is from Node 24.24.0 only. A test that asserts the order of `nextTick` against promise jobs is testing Node, not your code.'] } }
        ]
      }
    ],
    staffIntro: 'A staff-level answer adds four points: why production code should not depend on these orders, how to yield properly, how to test timing without flakiness, and how to talk about the open cases.',
    staffPoints: [
      { title: 'Know the rules, then design so they do not matter', body: [
        'The queue screen\'s bug was not the order itself. It was code that **relied** on an order nobody had written down: the count update assumed the counter was already unlocked. The fix was to make the dependency explicit, `await unlock(); updateCount();`, so the order is in the code and not in the loop.',
        'Use the puzzle skills to read and debug. Use explicit `await`, events and state to build. If two steps must happen in an order, one should wait for the other.'
      ] },
      { title: 'Yield on purpose', body: [
        'Long work blocks clicks and frames. Splitting it needs a way to give the loop a turn. `setTimeout(0)` works but hits the 4 ms floor after five nested calls, `MessageChannel` avoids the floor, and `scheduler.yield()` lets the browser run pending input first and then continue your work at a higher priority than other tasks.',
        { callout: { kind: 'version', paras: ['`scheduler.yield()` support differs between browsers; check the current support table before you depend on it, and keep a fallback. None of the three gives a frame by itself; if you need the screen updated, wait for an animation frame and a task after it.'] } }
      ] },
      { title: 'Test timing with a fake clock, not with sleeps', body: [
        'A test that waits 10 ms and hopes the timer ran is flaky on a busy machine. Test runners such as Vitest and Jest can replace timers with a fake clock you move by hand, and `await`ing a resolved promise flushes microtasks.',
        'Keep in mind that fake timers replace only what they replace: a test that passes with fake `setTimeout` says nothing about the real order of a `MessageChannel` message or a frame. Test those paths in a real browser.'
      ] },
      { title: 'Say "this part is not fixed" with confidence', body: [
        'Interviewers often ask for one exact output, including a timer against a message or a frame. The strong answer gives the fixed part exactly, then says which two orders are possible and why, citing the rule: separate task sources, rendering opportunities, Node\'s top-level timer race.',
        'That answer shows more understanding than a confident guess. If pressed for "what Chrome usually does", say what you have seen and that it is an observation, not a guarantee.'
      ] }
    ],
    walks: [
      { label: 'press-next.js: the handler, with its exact answer', lang: 'js',
        code: `// press-next.js: what the "Next customer" button runs at counter 3 (browser)
function pressNext(ticket) {
  console.log(\`press \${ticket}\`);
  setTimeout(() => console.log('timer: send analytics'), 0);
  const { port1, port2 } = new MessageChannel();
  port1.onmessage = () => console.log('message: play chime');
  port2.postMessage(ticket);
  requestAnimationFrame(() => console.log('frame: draw "Now serving"'));
  new Promise(resolve => { console.log('executor: lock the counter'); resolve(ticket); })
    .then(t => console.log(\`then: ticket \${t} called\`))
    .then(() => console.log('then: unlock the counter'));
  queueMicrotask(() => console.log('microtask: update the count'));
  (async () => { console.log('async: start saving'); await saveTicket(ticket); console.log('async: saved'); })();
  console.log('press handler ends');
}
const saveTicket = async t => t;   // the real one writes to IndexedDB

pressNext(42);

// Fixed by the standards (the first nine lines also ran in Node 24 with the
// browser-only parts removed):
// press 42
// executor: lock the counter
// async: start saving
// press handler ends
// then: ticket 42 called
// microtask: update the count
// async: saved
// then: unlock the counter
// Then, in an order the browser chooses:
// timer: send analytics / message: play chime / frame: draw "Now serving"`,
        notes: [
          'Four lines are sync: the first log, the executor, the async function up to its `await`, and the last log. `saveTicket` is called in the sync part too.',
          'Four microtasks follow. "unlock the counter" is last, because it is queued only when the first `then` has run, behind the two jobs already waiting.',
          'The timer, the message and the frame are written as a set, not a sequence. A different browser, or the same one under load, may print them in another order.'
        ] },
      { label: 'order.cjs and order.mjs: the same lines, two answers', lang: 'js',
        code: `// order.cjs, then the same file saved as order.mjs. Run: node order.cjs; node order.mjs
const log = [];
process.nextTick(() => log.push('nextTick'));
Promise.resolve().then(() => log.push('then'));
queueMicrotask(() => log.push('queueMicrotask'));
setTimeout(() => { log.push('timeout'); }, 0);
setImmediate(() => { log.push('immediate'); });
setTimeout(() => console.log(log.join(' ')), 20);

// Output in Node 24.24.0:
// node order.cjs   nextTick then queueMicrotask immediate timeout
// node order.mjs   then queueMicrotask nextTick immediate timeout`,
        notes: [
          'In CommonJS, Node drains the nextTick queue first, then the promise queue, which holds both the `then` and the `queueMicrotask` job.',
          'In an ES module, the top-level code finishes while Node is already running promise jobs, so `then` and `queueMicrotask` go first.',
          'The `immediate timeout` ending is one run, not a rule: at the top level, `setTimeout(0)` and `setImmediate` race, as the next walk measures.'
        ] },
      { label: 'race.cjs and io.cjs: setTimeout(0) against setImmediate, 100 runs each', lang: 'js',
        code: `// race.cjs: at the top level of a script
setTimeout(() => process.stdout.write('T'), 0);
setImmediate(() => process.stdout.write('I'));

// io.cjs: inside an I/O callback
require('fs').readFile(__filename, () => {
  setTimeout(() => process.stdout.write('T'), 0);
  setImmediate(() => process.stdout.write('I'));
});

// Count each order over 100 runs (shell):
// for i in $(seq 1 100); do node race.cjs; echo; done | sort | uniq -c
//
// Measured with Node 24.24.0 on one machine:
// race.cjs   TI 5 times, IT 95 times
// io.cjs     TI 0 times, IT 100 times`,
        notes: [
          'At the top level, the timer is due only once 1 ms has passed. If the loop reaches the timers phase sooner, it skips them, goes on to check, and `setImmediate` wins. On another machine the split will differ.',
          'Inside the `readFile` callback the loop is in the poll phase, and check comes next, so `setImmediate` wins every time. This is the one order between the two that Node documents as fixed.'
        ] },
      { label: 'ticks.mjs: chains, await and a returned promise', lang: 'js',
        code: `// ticks.mjs: how many microtask turns each form takes. Run: node ticks.mjs
const out = [];
Promise.resolve().then(() => out.push('A')).then(() => out.push('B'));
Promise.resolve().then(() => out.push('C')).then(() => out.push('D'));
await new Promise(r => setTimeout(r, 5));
console.log('two chains:', out.join(' '));
out.length = 0;

async function plain() { out.push('plain start'); await undefined; out.push('plain after await'); }
async function giveValue() { return 'v'; }
async function givePromise() { return Promise.resolve('p'); }
plain();
giveValue().then(() => out.push('value returned'));
givePromise().then(() => out.push('promise returned'));
Promise.resolve().then(() => out.push('m1')).then(() => out.push('m2')).then(() => out.push('m3'));
out.push('sync end');
await new Promise(r => setTimeout(r, 5));
console.log('await ticks:', out.join(' | '));

// Output in Node 24.24.0:
// two chains: A C B D
// await ticks: plain start | sync end | plain after await | value returned | m1 | m2 | promise returned | m3`,
        notes: [
          'The chains interleave because each `then` callback is queued only when the one before it has run.',
          '`await undefined` and returning a plain value each take one turn, so their lines appear right after the sync part, before `m1`.',
          'Returning a promise from an `async` function adds two turns for adopting it, so "promise returned" lands after `m2`. Count turns like this before you trust an answer that depends on them.'
        ] }
    ],
    demos: [
      {
        title: 'Trace pressNext(42) in three places',
        intro: 'Step through the handler with the scratchpad. Choose where it runs: the browser, or Node with `setImmediate` in place of the message and `process.nextTick` in place of `queueMicrotask`, as CommonJS or as an ES module. The steps follow the rules in this guide; they are not live.',
        markup: `<div class="demo-controls"><label>Runs in <select class="tr-env"><option value="browser">a browser</option><option value="cjs">Node, CommonJS</option><option value="esm">Node, ES module</option></select></label><button type="button" class="tr-next">Next step</button><button type="button" class="tr-again">Start again</button></div>
          <div class="demo-stage"><p>Step <strong class="tr-n"></strong></p><table><thead><tr><th scope="col">Printed</th><th scope="col">Microtasks</th><th scope="col">Tasks</th></tr></thead><tbody><tr><td class="tr-out"></td><td class="tr-micro"></td><td class="tr-task"></td></tr></tbody></table></div><p class="demo-readout tr-read" aria-live="polite"></p>`,
        css: '.tr-out,.tr-micro,.tr-task{vertical-align:top;font-size:.9rem;white-space:pre-line}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const sync = ['press 42', 'executor: lock the counter', 'async: start saving', 'press handler ends'];
          const plans = {
            browser: { micro: ['then: ticket 42 called', 'microtask: update the count', 'async: saved', 'then: unlock the counter'], tasks: ['timer: send analytics', 'message: play chime', 'frame: draw "Now serving"'], end: 'The timer, the message and the frame now run in an order the browser chooses.' },
            cjs: { micro: ['nextTick: update the count', 'then: ticket 42 called', 'async: saved', 'then: unlock the counter'], tasks: ['timer: send analytics', 'immediate: play chime'], end: 'At the top level, the timer and setImmediate race. Inside an I/O callback setImmediate would always be first.' },
            esm: { micro: ['then: ticket 42 called', 'async: saved', 'then: unlock the counter', 'nextTick: update the count'], tasks: ['timer: send analytics', 'immediate: play chime'], end: 'The first drain of an ES module runs promise jobs before nextTick, so update the count moved to the end.' }
          };
          let n;
          function draw() {
            const p = plans[$('.tr-env').value], steps = 2 + p.micro.length;
            const out = n === 0 ? sync.slice(0, 2) : [...sync, ...p.micro.slice(0, Math.max(0, n - 1))];
            const waiting = n === 0 ? [p.micro[0]] : p.micro.slice(Math.max(0, n - 1));
            G.put($('.tr-n'), (n + 1) + ' of ' + (steps + 1));
            G.put($('.tr-out'), out.join('\n')); G.put($('.tr-micro'), n >= steps ? '(empty)' : waiting.join('\n'));
            G.put($('.tr-task'), n >= steps ? p.tasks.join('\n') + '\n(order open)' : p.tasks.join('\n'));
            $('.tr-next').disabled = n >= steps;
            G.put($('.tr-read'), n === 0 ? 'Sync code is running. The executor has printed; its then waits for the stack to empty.' : n === 1 ? 'The handler has ended. Now every microtask runs, in order.' : n >= steps ? p.end : 'Ran: ' + p.micro[n - 2] + '.');
          }
          $('.tr-next').addEventListener('click', () => { n++; draw(); });
          $('.tr-again').addEventListener('click', () => { n = 0; draw(); });
          $('.tr-env').addEventListener('change', () => { n = 0; draw(); });
          n = 0; draw();
        },
        read: 'Run it once for each place. The four sync lines never change. In Node CommonJS the nextTick job jumps to the front; in an ES module it falls to the back.'
      },
      {
        title: 'Build a puzzle and run it in this browser',
        intro: 'Pick four lines. The demo writes down the order the rules predict, then really runs the four lines in your browser and records what happened.',
        markup: `<div class="demo-controls"><label>Line 1 <select class="bp-s"></select></label><label>Line 2 <select class="bp-s"></select></label><label>Line 3 <select class="bp-s"></select></label><label>Line 4 <select class="bp-s"></select></label><button type="button" class="bp-run">Predict and run</button></div>
          <div class="demo-stage"><p>Predicted: <strong class="bp-pred"></strong></p><p>This browser: <strong class="bp-real"></strong></p></div><p class="demo-readout bp-read" aria-live="polite"></p>`,
        css: '.bp-real,.bp-pred{font-variant-numeric:tabular-nums}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const kinds = [['log', 'console.log (sync)', 0], ['micro', 'queueMicrotask', 1], ['then', 'Promise.resolve().then', 1], ['await', 'await in an async function', 1], ['timeout', 'setTimeout(…, 0)', 2], ['message', 'MessageChannel message', 2], ['frame', 'requestAnimationFrame', 2]];
          const start = [0, 4, 1, 5];
          root.querySelectorAll('.bp-s').forEach((s, i) => G.put(s, kinds.map((k, j) => G.el('option', { value: String(j), selected: j === start[i] }, k[1]))));
          let runId = 0;
          function run() {
            const id = ++runId;
            const picks = [...root.querySelectorAll('.bp-s')].map((s, i) => [i + 1, kinds[Number(s.value)]]);
            const pred = [0, 1, 2].map(rank => picks.filter(p => p[1][2] === rank).map(p => p[0]));
            const open = pred[2].length > 1;
            G.put($('.bp-pred'), [...pred[0], ...pred[1]].join(', ') + (pred[2].length ? (pred[0].length + pred[1].length ? ', then ' : '') + (open ? '{' + pred[2].join(', ') + '} in an open order' : pred[2][0]) : ''));
            const real = [];
            let left = picks.length;
            const done = n => { real.push(n); if (--left === 0) finish(); };
            for (const [n, [k]] of picks) {
              if (k === 'log') done(n);
              else if (k === 'micro') queueMicrotask(() => done(n));
              else if (k === 'then') Promise.resolve().then(() => done(n));
              else if (k === 'await') (async () => { await null; done(n); })();
              else if (k === 'timeout') setTimeout(() => done(n), 0);
              else if (k === 'message') { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); done(n); }; c.port2.postMessage(0); }
              else if (k === 'frame') requestAnimationFrame(() => done(n));
            }
            G.put($('.bp-real'), 'running…');
            function finish() {
              if (id !== runId) return;   // a newer run has started
              G.put($('.bp-real'), real.join(', '));
              const fixed = [...pred[0], ...pred[1]].join(',') === real.slice(0, pred[0].length + pred[1].length).join(',');
              G.put($('.bp-read'), (fixed ? 'The fixed part matched the rules. ' : 'The fixed part did not match: please tell the author. ') + (open ? 'The tasks and frames ran in this order this time; run again or switch tabs and it may change.' : ''));
            }
          }
          $('.bp-run').addEventListener('click', run);
          G.put($('.bp-read'), 'Choose four lines and press the button.');
        },
        read: 'Put a timer, a message and a frame in one puzzle and run it a few times. The sync and microtask lines always match the prediction. The rest follows your browser and its frame timing, which is exactly what the rules say.'
      }
    ],
    mistakes: [
      { wrong: 'The function passed to `new Promise` runs later, like a `then`.', right: 'The executor runs at once, synchronously. Only the `then` callbacks wait.' },
      { wrong: 'Writing `.then(cb)` puts `cb` in the queue.', right: '`cb` is queued when the promise settles. That is why two chains interleave as A C B D.' },
      { wrong: 'All microtasks that exist now run before the next task, and new ones wait.', right: 'New microtasks join the same drain. The loop moves on only when the queue is empty.' },
      { wrong: '`requestAnimationFrame` always runs right after the current task.', right: 'It runs at the next rendering opportunity, which may come after several tasks, or much later in a hidden tab.' },
      { wrong: 'A timer always runs before a message posted after it.', right: 'They come from different task sources, and the browser chooses between queues. Only order within one source is fixed.' },
      { wrong: 'In Node, `process.nextTick` always runs before promise callbacks.', right: 'In CommonJS and inside later callbacks, yes. In the first drain of an ES module, promise jobs ran first in Node 24.' },
      { wrong: 'Our test proves the order, so the code may rely on it.', right: 'Rely on explicit `await` and events. A test of event loop order tests the platform, and it breaks when the platform or the file type changes.' }
    ],
    say: [
      'I trace with a table: printed output, microtasks, tasks. Sync code runs first, including the executor of new Promise, an async function up to its first await, and the expression after await. Then every microtask runs, first in, first out, including ones added during the drain; a then callback is queued only when its promise settles, so chains interleave.',
      'Then the loop takes one task. Order is fixed within a task source, such as two timers, but not between sources, so a timer and a MessageChannel message can come in either order. Nested timers get a 4 ms floor after five levels, which messages do not. requestAnimationFrame runs only at a rendering opportunity, so it has no fixed place next to timers.',
      'In Node there are no frames, setTimeout of 0 means 1 ms, nextTick drains before promise jobs after every callback, and setImmediate runs in the check phase, so it wins inside an I/O callback and races at the top level. In an ES module, the first drain runs promise jobs before nextTick.',
      'In real code I do not rely on any of these orders. If one step needs another, it awaits it.'
    ],
    follow: [
      ['Why do microtasks exist at all, instead of just tasks?', 'They let promise code continue as soon as possible, before the browser does anything else, so a chain of `then`s sees a consistent state and no rendering or input slips in between. The cost is that a microtask that keeps adding microtasks can block the page as surely as a long loop.'],
      ['Can microtasks starve rendering?', 'Yes. The loop does not leave the microtask checkpoint until the queue is empty, so a `then` that always queues another `then` keeps the page from drawing or reacting to clicks. A long task does the same; the cure is to yield with a task, not with a microtask.'],
      ['Is `setTimeout(fn, 0)` ever really zero?', 'It is never faster than the current task and its microtasks. After five levels of nesting the HTML Standard makes it at least 4 ms, browsers throttle timers in background tabs further, and Node turns 0 into 1 ms.'],
      ['Where does `await` put the rest of the function?', 'In the microtask queue, once the awaited value settles. For a native promise or a plain value that is one turn. A thenable that is not a native promise takes longer, because the engine must call its `then` first.'],
      ['How would you test code that uses timers?', 'With a fake clock in the test runner, advancing time by hand and flushing microtasks with an awaited resolved promise. For behaviour that depends on real frames or real message order, I add a small browser test, because fake timers do not model those.']
    ],
    quiz: [
      ['`setTimeout(() => log("T"), 0); Promise.resolve().then(() => log("P")); log("S");` Output?', '`S P T`. Sync first, then the microtask, then the task.'],
      ['`new Promise(r => { log(1); r(); }).then(() => log(3)); log(2);` Output?', '`1 2 3`. The executor runs synchronously.'],
      ['Two chains, `A.then(B)` and `C.then(D)`, both start from resolved promises. Order?', '`A C B D`. B is queued only when A has run, behind C.'],
      ['In a browser, does `requestAnimationFrame` run before a `setTimeout(0)` set in the same task?', 'Not necessarily. It depends on when the next rendering opportunity comes.'],
      ['In Node CommonJS: `Promise.resolve().then(() => log("P")); process.nextTick(() => log("N"));` Output?', '`N P`. The nextTick queue drains first.'],
      ['The same two lines at the top of an ES module in Node 24?', '`P N`. The first drain of a module runs promise jobs before nextTick.'],
      ['Inside a `fs.readFile` callback: `setTimeout(t, 0); setImmediate(i);` Which runs first?', '`i`, always. Check comes right after poll, where the callback ran.']
    ],
    takeaways: [
      'Trace with a table: printed, microtasks, tasks.',
      'The executor, an async function up to its first `await`, and the expression after `await` all run synchronously.',
      'A `then` callback is queued when its promise settles, so chains interleave.',
      'All microtasks, new ones included, run before the next task.',
      'Order is fixed within one task source, not between sources; nested timers get a 4 ms floor after five levels.',
      'rAF runs only at a rendering opportunity, so it has no fixed place next to timers.',
      'In Node, nextTick comes before promise jobs after every callback, except in the first drain of an ES module; `setImmediate` wins inside I/O and races at the top level.',
      'Know the orders to debug; never rely on them in production code.'
    ],
    related: ['promise-internals', 'async-errors-boundaries', 'cancellation-abort-backpressure', 'debounce-throttle-full', 'async-await-waterfalls'],
    staff: [
      'Make dependencies explicit with `await` and events, so no step relies on event loop order.',
      'Yield long work with `scheduler.yield()` where supported, or `MessageChannel`, and wait for a frame when the screen must update.',
      'Test timers with a fake clock, and test frames and messages in a real browser.',
      'In interviews, give the fixed order exactly and name the open points with their rules.'
    ],
    sources: [
      ['HTML Standard: event loop processing model', 'https://html.spec.whatwg.org/multipage/webappapis.html#event-loop-processing-model'],
      ['HTML Standard: timers (the nesting level rule)', 'https://html.spec.whatwg.org/multipage/timers-and-user-prompts.html#timers'],
      ['HTML Standard: rendering opportunity', 'https://html.spec.whatwg.org/multipage/webappapis.html#rendering-opportunity'],
      ['MDN: Using microtasks in JavaScript with queueMicrotask()', 'https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide'],
      ['Node.js: The Node.js event loop', 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick'],
      ['Node.js: Understanding process.nextTick()', 'https://nodejs.org/en/learn/asynchronous-work/understanding-processnexttick'],
      ['Node.js docs: process.nextTick() and queueMicrotask()', 'https://nodejs.org/api/process.html#when-to-use-queuemicrotask-vs-processnexttick']
    ],
    portal: {
      good: [
        'Sync first (executor, async fn up to its first `await`), then every microtask FIFO including new ones (`then` queues on settle, so chains interleave), then one task; order is fixed within a task source only; rAF waits for a rendering opportunity.',
        'Node: nextTick before promise jobs after every callback (but promise jobs first in an ES module\'s first drain), `setImmediate` wins inside I/O and races at the top level; never rely on these orders in app code.'
      ],
      code: { lang: 'js', tags: ['javascript', 'event-loop', 'microtasks', 'node'], src: "setTimeout(() => log('T'), 0);\nnew Promise(r => { log('E'); r(); }).then(() => log('P1')).then(() => log('P2'));\nqueueMicrotask(() => log('Q'));\nlog('S');\n// E S P1 Q P2 T" }
    }
  });
})();
