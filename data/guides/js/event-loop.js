(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: what runs, what waits in three places, and the console.
  const fr = (run, micro, task, frame, log, note, k = 'd-dim') => {
    const col = (x, w, name, c, items) => `${T(x + w / 2, 22, name, 'd-bold d-mid')}${B(x, 32, w, 78, items.length ? c : 'f-grey', ...(items.length ? items.map(i => [i, M]) : [['empty', S]]))}`;
    return `${col(12, 178, 'running now', 'f-blue', run)}${col(202, 166, 'microtasks', 'f-orange', micro)}${col(380, 156, 'tasks', 'f-purple', task)}${col(548, 160, 'next frame', 'f-green', frame)}
      ${T(12, 138, 'console', 'd-bold')}${B(12, 146, 696, 40, 'f-grey')}${T(26, 171, log || '(nothing yet)', log ? M : S)}${T(360, 212, note, k + ' d-mid')}`;
  };
  // The time axis of the figure "pieces": 0.5 units for one millisecond.
  const X = ms => 150 + ms * 0.5;

  registerGuide('event-loop', {
    schema: 2,
    id: 'event-loop', track: 'js', order: 10, level: 'Medium',
    title: 'What is the event loop?',
    concepts: ['async', 'performance', 'event-loop', 'microtasks'],
    verified: '2026-12-25',
    goal: 'Joris presents The Request Hour on a small local radio station. The studio page shows the requests of the listeners and a clock. Joris presses one button, and for a whole second the clock stands still and the next click seems to be lost. By the end of this guide you will be able to say what runs next and why, when the page is drawn, what `setTimeout(fn, 0)` really promises, and how to cut long work into pieces so that the page stays alive.',
    question: ['What is the event loop?'],
    ask: [
      'What is the difference between a **task** and a **microtask**, and when exactly does each of them run?',
      'Where do **drawing** and `requestAnimationFrame` fit in?',
      'What does **`setTimeout(fn, 0)`** guarantee, and what does it not?',
      'How do you keep a page **responsive** during heavy work?'
    ],
    plain: 'A page has one worker for almost everything: your code, the clicks and the picture. Who decides what this worker does next, and what can you do if one job takes too long?',
    expects: [
      'That you know that a running function is **never interrupted** by a click or a timer.',
      'That you say "**one task**, then **all microtasks**", and know that there is more than one task queue.',
      'That you can name the moment of the microtask checkpoint: **when the call stack is empty**, not "at the end of the task".',
      'That you do not promise a **fixed order** between a timer and a frame.',
      'That you connect the theory to a real page: long tasks, late clicks and **INP**.'
    ],
    words: [
      ['Main thread', 'The one worker of the page. It runs your code, handles clicks and prepares the picture.'],
      ['Call stack', 'The list of functions that are running now. The newest is on top. When the last one returns, the stack is empty.'],
      ['Task', 'One unit of work that the event loop starts, such as a click with its listeners, or one timer callback.'],
      ['Task source', 'The kind of place where a task comes from: user input, timers, network and others.'],
      ['Task queue', 'Tasks that wait. A browser has several, and it may choose between them.'],
      ['Microtask', 'A small job that must run very soon: a `then` handler, or the rest of an `async` function after `await`.'],
      ['Microtask checkpoint', 'The moment when the browser empties the microtask queue completely.'],
      ['Run to completion', 'A function that has started runs to its end or to its `await`.'],
      ['Frame', 'One new picture of the page. Often 60 in a second, so one about every 16.7 ms.'],
      ['Rendering opportunity', 'A moment when the browser is able to show a new frame.'],
      ['Long task', 'A task that keeps the main thread busy for more than 50 ms.'],
      ['Yield', 'To give the thread back voluntarily and continue in a later task.'],
      ['Starvation', 'Something waits for ever, because something else always goes first.'],
      ['INP', 'Interaction to Next Paint: how long people wait from a click, tap or key press to the next frame. Good is 200 ms or less.']
    ],
    prereqs: [['async-js', 'callbacks, promises and `await`, which this guide takes for granted'], ['dom-events', 'how a click finds its listeners'], ['performance-basics', 'what INP measures and how it is collected']],
    analogy: {
      title: 'one person in the studio',
      paras: [
        'On Saturday evening Joris is alone in the studio. There is a tray for the telephone, a tray for letters, and an egg timer for the news. The rule is to take **one** thing from **one** of the trays and finish it. During a talk with a listener, nobody can cut in. But if small notes were written during the call, **all** of them are done before the next thing is taken. And if a note leads to another note, that one is done as well.',
        'Between two things Joris looks up and moves the hands of the big clock on the wall. That is the picture that everybody sees. Now somebody wants all 8,000 records in the cellar looked through. If this is done in one go, the telephone rings and the clock stands still. So Joris takes one shelf, comes up, looks around, and goes down again. Or somebody else is sent.'
      ]
    },
    figures: [
      {
        id: 'loop', viewBox: '0 0 720 276', title: 'One turn of the event loop',
        desc: 'On the left four queues of tasks, by source: user input, timers, network and messages. The loop takes one task from one of them and runs it on the call stack. Then it runs all microtasks until none is left. Then the browser may draw a frame, if one is due. An arrow leads back to the start.',
        caption: '**One** task, then **all** microtasks, then perhaps a frame. Which queue comes first is decided by the browser.',
        svg: `${T(106, 24, 'tasks that wait, by source', 'd-dim d-mid')}${[['user input', 'Joris clicks'], ['timers', 'setTimeout'], ['network', 'a new request'], ['messages', 'from a worker']].map(([a, b], i) => B(12, 36 + i * 48, 188, 40, 'f-purple', [`${a}: ${b}`, 'd-small'])).join('')}
          ${A('M200 128 H246')}${B(254, 86, 134, 84, 'f-blue', ['one task', 'd-bold'], ['on the call stack', S])}${A('M388 128 H412')}${B(420, 86, 134, 84, 'f-orange', ['all microtasks', 'd-bold'], ['until none is left', S])}${A('M554 128 H578')}${B(586, 86, 122, 84, 'f-green', ['a frame', 'd-bold'], ['only if one is due', S])}
          ${T(321, 74, '1', 'd-dim d-mid')}${T(487, 74, '2', 'd-dim d-mid')}${T(647, 74, '3', 'd-dim d-mid')}${A('M647 170 V240 H321 V178')}${T(484, 262, 'and again, as long as the page is open', 'd-dim d-mid')}`
      },
      {
        id: 'listeners', viewBox: '0 0 720 250', title: 'When exactly do the microtasks run?',
        desc: 'Two rows. In the first, Joris clicks with the mouse. The listener list runs, the stack is empty, its microtask runs, then the listener counter runs, then its microtask. In the second, a script calls read.click(). The script stays on the call stack during both listeners, so both microtasks have to wait until the script has ended.',
        caption: 'The checkpoint comes when the **call stack is empty**. During `read.click()` it is not, because the calling script still stands on it.',
        svg: `${T(12, 24, 'Joris clicks with the mouse', 'd-title')}${B(12, 38, 140, 46, 'f-blue', ['listener list'])}${B(160, 38, 150, 46, 'f-orange', ['its microtask'])}${B(318, 38, 160, 46, 'f-blue', ['listener counter'])}${B(486, 38, 150, 46, 'f-orange', ['its microtask'])}
          ${L('M156 34 V96', 'd-line d-dash')}${L('M482 34 V96', 'd-line d-dash')}${T(156, 112, 'stack empty', 'd-good d-mid d-small')}${T(482, 112, 'stack empty', 'd-good d-mid d-small')}
          ${T(12, 152, 'a script calls read.click()', 'd-title')}${B(12, 166, 140, 38, 'f-blue', ['listener list'])}${B(160, 166, 160, 38, 'f-blue', ['listener counter'])}${B(12, 208, 330, 30, 'f-grey', ['the script that called click()', 'd-small'])}${B(354, 166, 140, 46, 'f-orange', ['microtask list'])}${B(502, 166, 180, 46, 'f-orange', ['microtask counter'])}${L('M348 160 V226', 'd-line d-dash')}${T(356, 236, 'stack empty', 'd-good d-small')}`
      },
      {
        id: 'clamp', viewBox: '0 0 720 262', title: 'What setTimeout(fn, 0) really does',
        desc: 'Left: bars for the wait before each of twelve nested timers with a delay of 0, measured in Chrome 159. The first six wait less than 0.1 milliseconds, all later ones about 4.5 milliseconds. Right: an interval of 100 milliseconds in a tab. Visible: 10 ticks a second. Hidden: 1 tick a second. Hidden for more than about a minute: no tick in the next 30 seconds.',
        caption: 'Left, drawn to scale: a timer that starts a timer that starts a timer is slowed to **4 ms or more**. Right: a **hidden** tab is slowed far more.',
        svg: `${T(180, 22, 'wait before each nested timer, in ms', 'd-dim d-mid')}${[4, 2, 0].map(v => `${L(`M44 ${200 - v * 32} H350`, 'd-line d-dash')}${T(34, 205 - v * 32, String(v), 'd-dim d-end')}`).join('')}${Array.from({ length: 12 }, (_, i) => { const v = i < 6 ? 0.06 : 4.5; return `<rect class="${i < 6 ? 'f-green' : 'f-red'}" x="${50 + i * 25}" y="${200 - v * 32}" width="18" height="${v * 32}"/>${T(59 + i * 25, 220, String(i + 1), 'd-dim d-small d-mid')}`; }).join('')}${T(125, 246, 'under 0.1 ms', 'd-good d-mid d-small')}${T(272, 246, 'about 4.5 ms', 'd-bad d-mid d-small')}
          ${L('M374 12 V250')}${T(548, 22, 'an interval of 100 ms', 'd-dim d-mid')}${[['tab visible', '10 ticks a second', 'f-green'], ['tab hidden', '1 tick a second', 'f-yellow'], ['hidden for over a minute', 'no tick in 30 seconds', 'f-red']].map(([a, b, k], i) => B(394, 40 + i * 68, 308, 56, k, [a, 'd-bold'], [b, S])).join('')}`
      },
      {
        id: 'pieces', viewBox: '0 0 720 316', title: 'The same second of work, four ways',
        desc: 'Four rows on a time axis from 0 to 1,100 milliseconds. A yellow mark shows the click at 100 in each. Row one, all at once: one block to 1,000, the click is answered at 1,000. Row two, await Promise.resolve between the pieces: the same block, the click is answered at 1,000. Row three, setTimeout 0 between pieces of 40: finished at 1,094, the click is answered at 120. Row four, scheduler.yield between pieces of 40: finished at 1,000, the click is answered at 120.',
        caption: 'Drawn to scale, measured in Chrome 159. Pausing in **microtasks** changes nothing. Pausing in **tasks** answers the click at the end of the current piece.',
        svg: `${[0, 250, 500, 750, 1000].map(t => `${[0, 1, 2, 3].map(r => L(`M${X(t)} ${38 + r * 64} v38`, 'd-line d-dash')).join('')}${T(X(t), 306, (t === 1000 ? '1,000' : t) + ' ms', 'd-dim d-small d-mid')}`).join('')}
          ${[['all at once', 'click answered at 1,000', 'f-red', 'd-bad'], ['Promise.resolve()', 'click answered at 1,000', 'f-red', 'd-bad'], ['setTimeout 0', 'click answered at 120, finished at 1,094', 'f-blue', 'd-good'], ['scheduler.yield()', 'click answered at 120, finished at 1,000', 'f-blue', 'd-good']].map(([n, note, k, c], i) => { const y = 44 + i * 64, step = [0, 40, 43.94, 40][i]; const bars = i === 0 ? `<rect class="${k}" x="${X(0)}" y="${y}" width="500" height="26"/>` : Array.from({ length: 25 }, (_, j) => `<rect class="${k}" x="${(X(j * step)).toFixed(2)}" y="${y}" width="${i === 1 ? 20 : i === 2 ? 19.2 : 19.2}" height="26"/>`).join(''); return `${T(140, y + 18, n, 'd-mono d-small d-end')}${bars}${T(X(0), y + 44, note, c + ' d-small')}`; }).join('')}
          ${[0, 1, 2, 3].map(r => T(X(100), 41 + r * 64, '▼', 'd-warn d-small d-mid')).join('')}${T(X(100) + 14, 20, 'Joris clicks at 100 ms', 'd-warn d-small d-mid')}`
      },
      {
        id: 'node', viewBox: '0 0 720 226', title: 'The loop in Node: the same idea, in phases',
        desc: 'Four boxes in a circle. Poll: file and network callbacks. Check: setImmediate. Close callbacks. Timers: setTimeout and setInterval. An arrow leads from timers back to poll. Below: after each single callback, first the nextTick queue is emptied, then the microtasks.',
        caption: 'After a file callback the loop reaches **check** before **timers**. So inside such a callback, `setImmediate` always comes before `setTimeout(fn, 0)`.',
        svg: `${[['poll', 'files, network', 'f-blue'], ['check', 'setImmediate', 'f-green'], ['close', 'close events', 'f-grey'], ['timers', 'setTimeout', 'f-purple']].map(([a, b, k], i) => `${B(12 + i * 182, 30, 150, 66, k, [a, 'd-bold'], [b, S])}${i < 3 ? A(`M${162 + i * 182} 63 H${186 + i * 182}`) : ''}`).join('')}${A('M633 96 V124 H87 V104')}${T(360, 144, 'and around again', 'd-dim d-mid')}${B(12, 162, 696, 46, 'f-orange', ['after each single callback: first all nextTick callbacks, then all microtasks', 'd-text'])}`
      }
    ],
    steppers: [{
      id: 'click', viewBox: '0 0 720 224', title: 'One click on Read, seven moments',
      desc: 'Seven frames with four places: running now, microtasks, tasks and next frame, and the console below. The click listener logs 1, registers a timer, a frame callback and a microtask, logs 2 and reaches await. The stack is empty. Both microtasks run, 3 and then 4. Then the timer and the frame callback run, in an order that is not fixed.',
      svg: `<g class="step-frame" data-caption="Step 1: Joris clicks on Read. The browser takes this task and calls the listener. Its first line logs at once.">${fr(['click listener'], [], [], [], '1 click', 'a task has started')}</g>
        <g class="step-frame" data-caption="Step 2: setTimeout and requestAnimationFrame run nothing now. They only hand over a function. The timer callback waits as a task, the other one waits for the next frame.">${fr(['click listener'], [], ['timer'], ['frame'], '1 click', 'handed over, not run')}</g>
        <g class="step-frame" data-caption="Step 3: queueMicrotask puts a function into the microtask queue. The listener goes on and logs its last line before await.">${fr(['click listener'], ['3 microtask'], ['timer'], ['frame'], '1 click, 2 before await', 'the listener still has the thread')}</g>
        <g class="step-frame" data-caption="Step 4: at await the listener is left. The rest of it becomes a microtask and joins the end of that queue. Now the call stack is empty.">${fr([], ['3 microtask', 'rest of listener'], ['timer'], ['frame'], '1 click, 2 before await', 'stack empty: the checkpoint begins', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: the microtasks run in the order in which they arrived. The one from queueMicrotask was first.">${fr(['3 microtask'], ['rest of listener'], ['timer'], ['frame'], '1 click, 2 before await, 3 microtask', 'the oldest microtask first')}</g>
        <g class="step-frame" data-caption="Step 6: the rest of the listener runs. If it added a new microtask now, that one would run as well, before any timer and before any frame.">${fr(['rest of listener'], [], ['timer'], ['frame'], '1 click, 2 before await, 3 microtask, 4 after await', 'only now is the checkpoint over')}</g>
        <g class="step-frame" data-caption="Step 7: the timer and the frame callback are left. Nobody promises which is first. After a real click in Chrome 159 it was the frame in 15 of 15 runs. Started from a timer, it was the timer in 25 of 25.">${fr(['timer or frame'], [], [], [], '1, 2, 3, 4, then timer and frame in either order', 'do not build on this order', 'd-bad')}</g>`
    }],
    bigPicture: [
      'JavaScript in a page runs on one thread. The same thread also handles input and prepares most of the picture. The **event loop** decides what comes next. It is not a part of the JavaScript language. The HTML standard describes it for browsers, and Node has its own.',
      { figure: 'loop' },
      'In one sentence: take **one** task, run it to its end, empty the microtask queue, draw a frame if one is due, and start again.'
    ],
    stepsIntro: ['Tarn Valley Radio has an archive of 8,000 recordings. The button "Suggest the next song" gives each of them points against the requests of tonight. In our test page this takes 1,000 ms. All orders were tried in Chrome 159 and Node 26.15.1.'],
    steps: [
      {
        title: 'see why nothing can cut in',
        body: [
          'Joris presses "Suggest the next song". The listener calls `findNextSong`, and this calls `score` 8,000 times. As long as one of these functions stands on the **call stack**, the thread is taken.',
          'After 100 ms Joris clicks on "Read" beside the request of Beth. The listener needs the same thread. So the click becomes a **task** and waits. In the test page it was answered 900 ms later.',
          'This rule is called **run to completion**, and it is also a gift. Between two lines of your function, no other code of the page can change your variables. The price is that a long function makes everybody wait.'
        ]
      },
      {
        title: 'do not say "the" task queue',
        body: [
          'Many drawings show one single waiting line. In the standard, each task has a **source**, for example user input, timers or the network. A browser may have several queues, and it chooses the queue itself. It must only keep the order **inside** one source.',
          'You can see this. In a test, 30 timers with 20 ms of work each were waiting, all of them due. Then a real click came. Chrome ran the click directly after the timer that was just running, and before the 25 older timers.',
          'So never build on the order between a timer, a message, an answer from the network and a click.',
          { table: { title: 'Where does it wait?', head: ['You write', 'It waits as', 'It runs'], rows: [['a normal line, or code before the first `await`', 'nothing, it runs now', 'at once'], ['`then`, `catch`, `finally`, code after `await`', 'microtask', 'as soon as the call stack is empty'], ['`queueMicrotask`, `MutationObserver`', 'microtask', 'the same'], ['`setTimeout`, `setInterval`', 'task (timers)', 'not before the delay is over'], ['a real click or key press', 'task (user input)', 'soon, Chrome prefers it'], ['`requestAnimationFrame`', 'list of the next frame', 'just before the browser draws']], note: 'The microtask queue is **not** one of the task queues. The loop never chooses it.' } }
        ]
      },
      {
        title: 'know the exact moment of the microtasks',
        body: [
          { stepper: 'click' },
          'An `async` function does not run in the background. It runs like any other function up to its first `await`. Then the rest is put aside, and it returns as a **microtask** once the awaited promise has settled. `await null` settles at once, but the rest still has to wait for the checkpoint.',
          'People often say that microtasks run "after the task". That is only half of it: they run whenever a callback has ended and the **call stack is empty**. If one button has two listeners, a real click empties the queue **between** them.',
          { figure: 'listeners' },
          'If a script calls `read.click()` or `dispatchEvent`, the script itself still stands on the stack while the listeners run. So there is no checkpoint until it has finished. A test that calls `click()` can therefore see another order than the user. A tool that sends real input, such as Playwright, shows the true one.'
        ]
      },
      {
        title: 'learn when the page is drawn',
        body: [
          'The page is not drawn after each change. When you write `status.textContent`, only the document in memory changes. The browser shows it at the next **rendering opportunity**. On a screen with 60 frames a second this is at most every 16.7 ms, and it can only be **between** tasks, never in the middle of one.',
          'Just before it draws, the browser runs the callbacks from `requestAnimationFrame`. Then it calculates style and layout and paints. So this is the right place for anything that moves with each frame, such as a clock hand.',
          'A classic mistake: the code sets the text "Searching the archive…" and starts the heavy work in the next line. Nobody ever sees the text, because the frame comes after the work. `await scheduler.yield()` or `setTimeout(fn, 0)` in between does not help reliably. In 20 tries with each, no frame came before the code went on.',
          'If a text **must** be visible first, wait for the frame itself: `requestAnimationFrame`, and in it a `setTimeout`. The first runs before the drawing, and the second lets the drawing happen. In the same test this worked in 20 of 20 tries. But a hidden tab has no frames, so there this waits until the tab is visible again.'
        ]
      },
      {
        title: 'read setTimeout(fn, 0) correctly',
        body: [
          '`setTimeout(fn, 0)` means: put `fn` into the queue for timers, **not before** 0 ms have passed. If the thread is busy for 200 ms, the callback comes after 200 ms.',
          { figure: 'clamp' },
          'If a timer starts a timer, and this one starts another, the browser counts the depth. The standard says that from a nesting level above 5 the delay is **at least 4 ms**. In Chrome 159 this began with the seventh timer in the chain. `setInterval` is counted in the same way.',
          'And a hidden tab is slowed down on purpose, to save the battery. Chrome then looks at the timers only once a second, and after a while only once a minute. An article by Chrome from 2021 names five minutes for this. In our test with Chrome 159 the ticks stopped after about one minute, and none came in the next 30 seconds.',
          'So a timer is a wish and not a clock. For the time since the start of the show, do not count ticks. Remember the start and subtract: `performance.now() - start`.'
        ]
      },
      {
        title: 'yield in a way that helps',
        body: [
          'Cut the second of work into pieces of about 40 ms, and give the thread back after each one. The question is **how** to pause. `await Promise.resolve()` looks like a pause, but the rest comes back as a microtask, before any click and any frame.',
          { figure: 'pieces' },
          'This is **starvation**. A chain of microtasks that always adds another one never lets the loop go on. In a test, such a chain ran for half a second. Not one timer fired and not one frame was drawn, although each single step was tiny.',
          'Real pauses need a new **task**. `scheduler.yield()` is made for this: it continues in front of other waiting work. `setTimeout` works everywhere, but the 4 ms add up. Here 1,000 became 1,094 ms.',
          { table: { title: 'What gets a turn while the search runs? (Chrome 159, pieces of 40 ms)', head: ['Pause', 'Click waits', 'Frames', 'Other timers'], rows: [['none, or `await Promise.resolve()`', '900 ms', 'none', 'none'], ['`setTimeout(resolve, 0)`', '40 ms at most', 'after each piece', 'yes'], ['`scheduler.yield()`', '40 ms at most', 'about every 120 ms', '**none until the end**'], ['`scheduler.postTask` with priority `background`', '40 ms at most', 'after each piece', 'yes']], note: 'Third row: continuing first also means before timers and messages. A clock that lives from `setInterval` stands still during such a loop.' } },
          { callout: { kind: 'version', paras: ['`scheduler.yield()` is in Chrome and Edge since version 129 and in Firefox since 142. Safari has neither `yield` nor `postTask` (web platform status, 25 December 2026). So write a fallback with `setTimeout`. The table is from Chrome only.'] } }
        ]
      },
      {
        title: 'choose the right medicine and prove it',
        body: [
          'Cutting is the **second** idea. The first is to do less: can the points be prepared when a request arrives, and not when Joris clicks?',
          'The third is a **web worker**: a second thread with its own event loop. It cannot touch the page, and data go to it as a copy. For 8,000 small objects the copy took about 1.4 ms in the test, so it is cheap here. While a worker calculated for 800 ms, the page drew 48 frames. Pieces are better if the work needs the document.',
          'Then prove it. Record with the **Performance** panel of the browser tools while you press the button and click on "Read". Tasks over 50 ms are marked there.',
          'For real users the number is **INP**. It has three parts: the wait until the listener starts, the work of the listeners, and the time until the next frame. Our search spoils the first part for **other** clicks. So the slow interaction in a report is often not the guilty one.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'When the page stands still' },
      { ordered: ['Is there one long task? Record it and read its name in the panel.', 'Can the work be avoided, made smaller or prepared earlier?', 'Does it need the document? If not, move it to a worker.', 'If it does, cut it into pieces under 50 ms, and pause with a task and not with a microtask.', 'What must the user see first? Wait for a frame before the work starts.', 'What may change during the pauses? Cancel the old run, or work on a copy.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: how Node differs, what you lose when a function pauses, how to choose the size of the pieces, and who pays for the thread in a large app.',
    staffPoints: [
      { title: 'Node has the same idea in other clothes', body: [
        { figure: 'node' },
        'Node draws nothing, so it has no frames. Its loop goes through **phases**, each with its own queue. After each single callback, Node first empties the queue of `process.nextTick`, and then the microtasks.',
        'In the main script, the order of `setTimeout(fn, 0)` and `setImmediate` is not fixed. In 40 runs the timer was first 34 times. Inside a file callback, `setImmediate` was first in all runs. The documentation calls `process.nextTick` legacy today and recommends `queueMicrotask`. A chain of `nextTick` calls starves the loop just like microtasks do, and on a server this stops **all** visitors.'
      ] },
      { title: 'A pause gives away your protection', body: [
        'Without `await`, nothing could change during the search. With pauses, a new request can arrive in the middle. Then some recordings have points for the old list and some for the new one.',
        { callout: { kind: 'staff', paras: ['I treat every `await` as a place where the world may have changed. Work on a **snapshot** of the input, give each run an `AbortSignal`, and check it after each pause.'] } }
      ] },
      { title: 'The size of a piece is a decision', body: [
        'Small pieces answer faster, but each pause costs time, with `setTimeout` more than 4 ms. Measure the **time** and not the number of items, because an old phone needs longer for each one. A budget of 40 ms stays below the limit for a long task, and the click still has time for its own work within 200 ms.',
        'If the page needs its timers and messages during the work, use `postTask` with the priority `background` in Chrome, or a `setTimeout` now and then.'
      ] },
      { title: 'The thread belongs to everybody', body: [
        'In a large app, many teams and foreign scripts share one main thread, and each has "only 80 ms". So the thread needs a budget.',
        'Collect INP in the field together with the name of the element, and give the number to one owner.'
      ] }
    ],
    walks: [
      { label: 'order.js: one click, four kinds of "later"', lang: 'js',
        code: `// order.js: one click, four kinds of "later"
const read = document.querySelector('#read');

read.addEventListener('click', async () => {
  console.log('1 click');
  setTimeout(() => console.log('timer'), 0);
  requestAnimationFrame(() => console.log('frame'));
  queueMicrotask(() => console.log('3 microtask'));
  console.log('2 before await');
  await null;
  console.log('4 after await');
});`,
        notes: [
          'These are the seven moments of the stepper. `1`, `2`, `3`, `4` come in this order in every browser, because the standards fix it.',
          '`timer` and `frame` have no number on purpose. In Chrome 159, after a real click, `frame` came first in all of our runs. Another browser or a busy moment can turn this round.',
          '`await null` waits for nothing, and still the last line comes after `3 microtask`, because it joins the end of the same queue.'
        ] },
      { label: 'listeners.js: two listeners on one button', lang: 'js',
        code: `// listeners.js: two listeners on one button
const read = document.querySelector('#read');

for (const name of ['list', 'counter']) {
  read.addEventListener('click', () => {
    console.log(name);
    Promise.resolve().then(() => console.log(\`\${name}: microtask\`));
  });
}`,
        notes: [
          'A click with the mouse, or Enter on the focused button: `list`, `list: microtask`, `counter`, `counter: microtask`. The stack is empty after the first listener.',
          'The line `read.click()` in a script: `list`, `counter`, `list: microtask`, `counter: microtask`. The script stands on the stack the whole time.',
          'So if `counter` reads something that a promise handler of `list` has set, it works for the user and fails in a test with `click()`.'
        ] },
      { label: 'pieces.js: the search that lets clicks through', lang: 'js',
        code: `// pieces.js: the same search, in pieces of about 40 ms
const nextTask = () => new Promise(resolve => setTimeout(resolve, 0));
const yieldToPage = () => globalThis.scheduler?.yield?.() ?? nextTask();
const afterNextFrame = () => new Promise(resolve => {
  requestAnimationFrame(() => setTimeout(resolve, 0));
});

async function findNextSong(songs, score, { budget = 40, signal } = {}) {
  let best = null;
  let bestPoints = -Infinity;
  let pieceStart = performance.now();
  signal?.throwIfAborted();

  for (const song of songs) {
    const points = score(song);
    if (points > bestPoints) [best, bestPoints] = [song, points];
    if (performance.now() - pieceStart >= budget) {
      await yieldToPage();
      signal?.throwIfAborted();
      pieceStart = performance.now();
    }
  }
  return best;
}

let running;

async function suggest(archive, score, status) {
  running?.abort();
  running = new AbortController();
  const { signal } = running;
  try {
    status.textContent = 'Searching the archive…';
    await afterNextFrame();
    const song = await findNextSong(archive, score, { signal });
    status.textContent = song ? \`Next: \${song.title}\` : 'The archive is empty.';
  } catch (error) {
    if (signal.aborted) return;
    status.textContent = 'The search failed. Please try again.';
    throw error;
  }
}`,
        notes: [
          '`yieldToPage` takes `scheduler.yield()` where it exists. In Safari the expression before `??` is `undefined`, and the timer takes over.',
          'The loop looks at the **time**. A slow phone then makes more pauses, and not longer pieces.',
          'After each pause the signal is checked. A second press on the button aborts the first run, so that an old result can never overwrite a new one.',
          'An error in `score` is shown to Joris and thrown again, so that your error report sees it. A cancelled run stays silent.'
        ] },
      { label: 'phases.cjs: the fixed order inside a file callback in Node', lang: 'js',
        code: `// phases.cjs: inside a file callback, the order is fixed
const { readFile } = require('node:fs');

readFile('requests.json', error => {
  if (error) throw error;
  console.log('1 file read');
  setTimeout(() => console.log('5 timer'), 0);
  setImmediate(() => console.log('4 immediate'));
  Promise.resolve().then(() => console.log('3 microtask'));
  process.nextTick(() => console.log('2 nextTick'));
});`,
        notes: [
          'The output is 1, 2, 3, 4, 5, although the lines stand in another order. Node 26.15.1 printed this in 20 of 20 runs.',
          'The callback runs in the phase **poll**. The next stop is **check**, and the timers come later.',
          'Without `readFile`, in the main script, `4` and `5` can change places from run to run.',
          'In an ES module, code after a top-level `await` already runs as a microtask. There, a microtask comes before `nextTick`.'
        ] }
    ],
    demos: [
      {
        title: 'The studio page with a real second of work',
        intro: 'This demo really keeps your browser busy for one second. Press "Suggest the next song", and then click quickly on "Read the request of Beth". Compare the four kinds of pause.',
        markup: `<div class="demo-controls"><label>Pause after each 40 ms <select class="st-how"><option value="none">no pause, all at once</option><option value="promise">await Promise.resolve()</option><option value="timeout">setTimeout 0</option><option value="yield">scheduler.yield()</option></select></label><button type="button" class="st-go">Suggest the next song</button><button type="button" class="st-read">Read the request of Beth</button></div>
          <div class="demo-stage"><div class="st-track" aria-hidden="true"><div class="st-hand"></div></div><table><tbody><tr><th scope="row">Search</th><td class="st-job">not started</td></tr><tr><th scope="row">Frames during the search</th><td class="st-frames">0</td></tr><tr><th scope="row">Ticks of a 50 ms timer</th><td class="st-ticks">0</td></tr><tr><th scope="row">Your last click on Read</th><td class="st-click">none yet</td></tr></tbody></table></div><p class="demo-readout st-out" aria-live="polite"></p>`,
        css: '.st-track{position:relative;height:14px;border-radius:7px;background:rgba(124,156,255,.18);margin-bottom:.8em;overflow:hidden}.st-hand{position:absolute;top:0;left:0;width:14px;height:14px;border-radius:7px;background:#7c9cff}:root[data-theme="light"] .st-hand{background:#3355cc}',
        js(root, G) {
          const $ = s => root.querySelector(s), put = (s, t) => G.put($(s), t); let busy = false, frames = 0, ticks = 0;
          const spin = ms => { const end = performance.now() + ms; while (performance.now() < end); };
          const task = () => new Promise(r => setTimeout(r, 0));
          const hasYield = !!(globalThis.scheduler && globalThis.scheduler.yield);
          const pause = { none: null, promise: () => Promise.resolve(), timeout: task, yield: () => hasYield ? globalThis.scheduler.yield() : task() };
          (function draw() { if (!root.isConnected) return; if (busy) { frames++; } const w = $('.st-track').clientWidth - 14; $('.st-hand').style.left = (performance.now() % 2000) / 2000 * w + 'px'; requestAnimationFrame(draw); })();
          async function search() {
            if (busy) return; busy = true; frames = ticks = 0; const how = $('.st-how').value, wait = pause[how]; put('.st-job', 'running'); put('.st-click', 'none yet');
            const timer = setInterval(() => ticks++, 50); const start = performance.now(); let piece = start;
            for (let i = 0; i < 1000; i++) { spin(1); if (wait && performance.now() - piece >= 40) { await wait(); piece = performance.now(); } }
            const ms = Math.round(performance.now() - start); const f = frames, t = ticks; clearInterval(timer); busy = false;
            put('.st-job', 'finished after ' + ms + ' ms'); put('.st-frames', String(f)); put('.st-ticks', String(t));
            put('.st-out', how === 'none' || how === 'promise' ? 'No frame and no tick: the page stood still for the whole search.' : how === 'yield' && !hasYield ? 'Your browser has no scheduler.yield(), so the timer was used instead.' : f + ' frames and ' + t + ' ticks got a turn between the pieces.');
          }
          $('.st-go').addEventListener('click', search);
          $('.st-read').addEventListener('click', e => { put('.st-click', 'answered after ' + Math.max(0, Math.round(performance.now() - e.timeStamp)) + ' ms'); });
          put('.st-out', 'Watch the moving dot while the search runs.');
        },
        read: 'With the first two, the dot stops and your click waits until the end. With the other two, the click is answered after one piece at most. In Chrome 159, `scheduler.yield()` lets clicks and some frames through, but the row with the timer shows 0.'
      },
      {
        title: 'Your click against the click of a script',
        intro: 'The button "Read" has two listeners, `list` and `counter`. Each one logs its name and adds a microtask. Press it yourself. Then let a script press it, and compare the order.',
        markup: `<div class="demo-controls"><button type="button" class="ck-read">Read</button><button type="button" class="ck-script">Let a script call read.click()</button></div>
          <div class="demo-stage"><ol class="ck-log"></ol></div><p class="demo-readout ck-out" aria-live="polite"></p>`,
        css: '.ck-log{margin:0;padding-left:1.6em;min-height:6.5em}.ck-log .is-micro{color:#fbbf24}:root[data-theme="light"] .ck-log .is-micro{color:#92400e}',
        js(root, G) {
          const $ = s => root.querySelector(s), read = $('.ck-read'); let rows = [];
          const show = real => { G.put($('.ck-log'), rows.map(r => G.el('li', { class: r.includes('microtask') ? 'is-micro' : null }, r))); G.put($('.ck-out'), real ? 'A real click: the stack was empty after the first listener, so its microtask ran before the second.' : 'A click from a script: the script was still on the stack, so both microtasks had to wait.'); };
          read.addEventListener('click', e => { rows = ['list']; const real = e.isTrusted; Promise.resolve().then(() => rows.push('list: microtask')); setTimeout(() => show(real), 0); });
          read.addEventListener('click', () => { rows.push('counter'); Promise.resolve().then(() => rows.push('counter: microtask')); });
          $('.ck-script').addEventListener('click', () => read.click());
          G.put($('.ck-out'), 'Nothing has been pressed yet.');
        },
        read: 'Both ways run the same listeners and microtasks. Only the order differs. Enter on the focused button "Read" counts as a real click.'
      }
    ],
    mistakes: [
      { wrong: '`setTimeout(fn, 0)` runs `fn` immediately after the current line.', right: 'It runs in a later task: after the rest of your code, after all microtasks, and after whatever the browser takes first.' },
      { wrong: 'There is one queue, first in, first out.', right: 'The browser chooses between several queues. In Chrome a click overtook 25 older timers.' },
      { wrong: 'Microtasks run at the end of the task.', right: 'They run whenever the call stack is empty. Between two listeners of a real click this is already the case.' },
      { wrong: 'An `async` function runs in the background.', right: 'It runs on the main thread, and up to the first `await` without any pause. A heavy loop in it freezes the page.' },
      { wrong: 'I put `await Promise.resolve()` into the loop, so the page can breathe.', right: 'That is a microtask. No click and no frame gets a turn. Pause with a new task.' },
      { wrong: '`requestAnimationFrame` always comes before `setTimeout(fn, 0)`.', right: 'It depends on when the next frame is due. We saw both orders in the same browser.' },
      { wrong: 'It is cut into pieces now, so we are done.', right: 'Record it again, press the button twice, test the fallback in Safari, and watch INP in the field.' }
    ],
    say: [
      'JavaScript in a page runs on one thread, and a function runs to completion. The event loop decides what comes next. It takes one task, for example a click or a timer callback, runs it, then empties the whole microtask queue, and then the browser may draw a frame.',
      'There is not one task queue. Tasks have sources, and the browser may prefer user input. Microtasks are promise handlers and the code after await. They run as soon as the call stack is empty, so even between two listeners of a real click, but not during element.click() from a script.',
      'setTimeout with 0 is a minimum and not a promise. Nested timers get at least 4 milliseconds, and hidden tabs are slowed down a lot.',
      'So a long function blocks clicks and frames, and a chain of microtasks does the same. I first try to do less. Then I move pure calculation into a worker, or I cut the work into pieces of about 40 milliseconds with scheduler.yield and a setTimeout fallback, because Safari does not have it. I prove it with a recording and with INP from real users.'
    ],
    follow: [
      ['Why does the browser not simply interrupt a long function?', 'Then other code could change your variables between two of your lines, and every program would need locks. The price is that you must take care of the length yourself. Workers give real parallel work, and they share no normal objects.'],
      ['When would you use `queueMicrotask` in your own code?', 'Rarely. It is useful if several changes in one function should lead to one follow-up action, still before the next frame. For heavy work it is the wrong tool, because it blocks everything else.'],
      ['Is `scheduler.yield()` always better than `setTimeout`?', 'It has no 4 ms penalty, and it continues before other waiting work, so the job finishes sooner. That is also its danger. In our test in Chrome, timers and messages waited until the whole job was done. And Safari needs the fallback anyway.'],
      ['Why was the click only slow for some users?', 'They clicked while the long task was running, or their device is much slower. So I record with a slowed processor, click **during** the work, and look in the field data for a long input delay.'],
      ['Does `requestIdleCallback` solve this?', 'It runs work when the browser has nothing else to do, and it tells you how much time is left. This is good for things nobody waits for. It does not cut a long function for you. If the page is never idle, the callback comes late.']
    ],
    quiz: [
      ['A handler sets `status.textContent = \'Searching\'`, then runs 1,000 ms of code, then sets `\'Done\'`. What does Joris see?', 'Only "Done", after a second. Both changes happen in one task, and the browser draws after it.'],
      ['A `then` handler adds another `then` handler to a settled promise. A timer is already due. Which runs first?', 'The new handler. The checkpoint goes on until the queue is empty, new entries included.'],
      ['A script calls `read.click()` and logs `end` in the next line. Do the microtasks of the listeners come before `end`?', 'No. The script is still on the call stack. They run after `end`, when the script has finished.'],
      ['A clock counts the ticks of `setInterval(tick, 1000)`. The tab was hidden for 20 minutes. What does it show?', 'Far too little. Hidden tabs get fewer ticks. Subtract the start time from the present time.'],
      ['The search has 25 pieces of 40 ms. How long can a click wait before its listener starts?', 'Until the end of the running piece, so about 40 ms at most. Without pieces it could be the full second.'],
      ['In Node, `setImmediate` and `setTimeout(fn, 0)` are called inside a `readFile` callback. Which runs first?', '`setImmediate`. After the poll phase comes check, and the timers come later.'],
      ['The field report says that "Read" has a bad INP. Its listener takes 3 ms. Where do you look?', 'At the input delay: something else had the thread when the click came, here the search.']
    ],
    takeaways: [
      'One thread runs your code, the clicks and most of the drawing. A running function is never interrupted.',
      'The loop takes one task, then empties the microtask queue, then draws a frame if one is due.',
      'There are several task sources, and the browser chooses. Do not build on the order between them.',
      'The microtask checkpoint comes when the call stack is empty, also between the listeners of a real click.',
      '`setTimeout(fn, 0)` is a minimum: nested timers get at least 4 ms, and hidden tabs far more.',
      'An endless chain of microtasks freezes a page just like an endless loop.',
      'Cut long work into pieces under 50 ms and pause with a task: `scheduler.yield()`, with `setTimeout` as a fallback.',
      'After each pause the world may have changed: work on a copy and check an `AbortSignal`.'
    ],
    related: ['predict-event-loop-output', 'promise-internals', 'inp-5000-filter-optimization', 'promise-combinators', 'stopwatch-laps'],
    staff: [
      'Treat every `await` as a place where data may change: snapshot the input and cancel old runs.',
      'Measure pieces in time and not in items, so that slow devices pause more often.',
      'Know that a loop with `scheduler.yield()` can hold back timers and messages in Chrome.',
      'Give the main thread a budget and an owner, and collect INP with the name of the element.'
    ],
    sources: [
      ['HTML Standard: event loops and the microtask checkpoint', 'https://html.spec.whatwg.org/multipage/webappapis.html#event-loops'],
      ['HTML Standard: timers and the nesting level', 'https://html.spec.whatwg.org/multipage/timers-and-user-prompts.html#timers'],
      ['MDN: In depth, microtasks and the JavaScript runtime environment', 'https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide/In_depth'],
      ['MDN: Scheduler.yield()', 'https://developer.mozilla.org/en-US/docs/Web/API/Scheduler/yield'],
      ['Web platform status: Scheduler API', 'https://webstatus.dev/features/scheduler'],
      ['web.dev: long tasks', 'https://web.dev/articles/optimize-long-tasks'],
      ['Chrome: timer throttling in hidden tabs', 'https://developer.chrome.com/blog/timer-throttling-in-chrome-88'],
      ['Node.js: event loop, timers and process.nextTick()', 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick']
    ],
    portal: {
      good: [
        'One task, then all microtasks, then a frame if one is due. The microtask checkpoint comes as soon as the call stack is empty.',
        '`setTimeout(fn, 0)` is only a minimum. Cut long work into pieces and pause with a task (`scheduler.yield()` or `setTimeout`), never with a microtask.'
      ],
      code: { lang: 'js', tags: ['async', 'performance', 'event-loop'], src: "const nextTask = () => new Promise(resolve => setTimeout(resolve, 0));\nconst yieldToPage = () => globalThis.scheduler?.yield?.() ?? nextTask();" }
    }
  });
})();
