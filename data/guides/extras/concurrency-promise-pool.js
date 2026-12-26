(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // Bars on three presses. Each entry: press, start, end, number of the basket.
  const bars = (list, x, y, u, f = () => 'f-blue') => list.map(([p, a, b, n]) => B(x + a * u, y + p * 30, (b - a) * u - 3, 26, f(n), [String(n + 1), 'd-small'])).join('');
  const pool = [[0, 0, 6, 0], [1, 0, 2, 1], [2, 0, 1, 2], [2, 1, 2, 3], [1, 2, 4, 4], [2, 2, 3, 5], [2, 3, 8, 6], [1, 4, 5, 7], [1, 5, 7, 8]];
  const groups = [[0, 0, 6, 0], [1, 0, 2, 1], [2, 0, 1, 2], [0, 6, 7, 3], [1, 6, 8, 4], [2, 6, 7, 5], [0, 8, 13, 6], [1, 8, 9, 7], [2, 8, 10, 8]];
  // One stepper frame: waiting baskets, three presses, results.
  const fr = (what, next, presses, done, note) => `${T(12, 22, what, 'd-warn')}${T(12, 54, 'waiting', S)}${Array.from({ length: 6 }, (_, i) => i < next ? '' : B(12 + (i - next) * 38, 62, 32, 32, 'f-grey', [String(i + 1), 'd-small'])).join('')}${T(250, 54, 'three presses', S)}${presses.map((p, i) => B(250 + i * 76, 62, 68, 48, p ? 'f-blue' : 'f-none d-dash', [p || 'free', p ? 'd-bold' : 'd-small'])).join('')}${T(500, 54, 'results', S)}${Array.from({ length: 6 }, (_, i) => B(500 + i * 35, 62, 30, 32, done.includes(i + 1) ? 'f-green' : 'f-none d-dash', [done.includes(i + 1) ? String(i + 1) : '', 'd-small'])).join('')}${T(12, 142, note, 'd-dim')}`;

  registerGuide('concurrency-promise-pool', {
    schema: 2,
    id: 'concurrency-promise-pool', track: 'extras', order: 7, level: 'Medium',
    title: 'A concurrency-limited promise pool (mapLimit)',
    concepts: ['async', 'promises', 'performance', 'algorithms'],
    verified: '2026-12-25',
    goal: 'It is apple day in the village. Forty families bring baskets, and there are three presses. After that, Tilda uploads 400 photos of the day, and with `Promise.all` all 400 uploads begin in the same moment. The Wi-Fi of the village hall gives up. By the end of this guide you will be able to write `mapLimit`: it keeps exactly three tasks running, gives the results in the right order, stops at the first failure or goes on in spite of it, and can be stopped from outside.',
    question: ['A concurrency-limited promise pool (mapLimit).'],
    ask: [
      'Write `mapLimit(items, limit, task)`: at most `limit` tasks at once, results in the **order of the items**.',
      'Why is it slower to cut the list into **groups** and wait for each group with `Promise.all`?',
      'What happens to the others when **one task fails**?',
      'How do you handle an **empty** list, more places than items, and a limit of **0**?'
    ],
    plain: 'There is much to do, but only a few things may happen at the same time. As soon as one is finished, the next one begins.',
    expects: [
      'That a free place is filled **at once**, and that you can explain what groups lose.',
      'That results go to the **number of the item** and not to the end of a list.',
      'That you take the number **before** the first `await`.',
      'That a failure stops the start of new tasks, and that you say what happens to running ones.',
      'That a limit of 0 is an error, and not a promise that never ends.'
    ],
    words: [
      ['Concurrency', 'How many tasks are running in the same period of time.'],
      ['Pool', 'A fixed number of places. A task needs a place to run.'],
      ['Worker', 'Here: an async loop that does one task after the other. It is not a Web Worker.'],
      ['In flight', 'Started, and not finished yet.'],
      ['Fail fast', 'End everything at the first error.'],
      ['To settle', 'A promise settles when it succeeds or fails.'],
      ['`Promise.all`', 'Waits for all, and fails at the first failure.'],
      ['`Promise.allSettled`', 'Waits for all and says of each one how it went.'],
      ['`Promise.race`', 'Takes the first one that settles, whichever it is.'],
      ['`AbortSignal`', 'An object that tells running work to stop.'],
      ['Race condition', 'A mistake that appears only when things happen in a certain order.'],
      ['Backpressure', 'Slowing down the source when the receiver cannot keep up.'],
      ['Iterable', 'Something that you can walk through with `for … of`, such as a list or a `Set`.'],
      ['Unhandled rejection', 'A promise that fails while nobody is listening.']
    ],
    prereqs: [
      ['promise-all-allsettled-polyfills', 'how `Promise.all` waits and fails'],
      ['async-js', 'async functions and what `await` gives away'],
      ['cancellation-abort-backpressure', 'stopping running work with a signal']
    ],
    analogy: {
      title: 'three presses on apple day',
      paras: [
        'Three presses stand in the yard, and forty families wait with their baskets. The bad way: three families go in, and the next three must wait until **all** three are ready. The Holm family has brought half a ton, so two presses stand still for an hour. The good way: as soon as a press is free, the next family goes to it.',
        'Each family gets a **number** at the gate, and the bottles are put on the shelf at this number. So it does not matter who is ready first. And if a press breaks and the day is over, somebody calls "Nobody comes in any more!" The families at the other two presses hear it, too, and can stop. If nobody calls, they press on for a day that has ended.'
      ]
    },
    figures: [
      {
        id: 'gantt', viewBox: '0 0 720 262', title: 'The same nine baskets, groups against a pool',
        desc: 'Two time charts for three presses and nine baskets that take 6, 2, 1, 1, 2, 1, 5, 1 and 2 minutes. In groups of three the work ends after 13 minutes with large gaps. With a pool it ends after 8 minutes.',
        caption: 'Groups: **13** minutes. Pool: **8**. One after the other it would be 21.',
        svg: `${T(12, 24, 'groups of three', 'd-bold')}${bars(groups, 60, 34, 48, () => 'f-yellow')}${T(12, 154, 'pool with three places', 'd-bold')}${bars(pool, 60, 164, 48, () => 'f-green')}${L('M684 30 V122')}${T(676, 24, '13 min', 'd-bad d-end')}${L('M444 160 V252')}${T(452, 154, '8 min', 'd-good')}`
      },
      {
        id: 'workers', viewBox: '0 0 720 218', title: 'Three loops and one shared number',
        desc: 'The variable next stands at 5. Three workers each run a loop: take a number, do the task, write the result at this number. They all take from the same variable.',
        caption: 'There is no manager. Each worker **takes the next number** itself until there is none left.',
        svg: `${B(290, 8, 140, 48, 'f-yellow', ['next = 5', 'd-mono d-bold'])}${[0, 1, 2].map(i => `${B(20 + i * 240, 104, 200, 62, 'f-blue', ['worker ' + (i + 1), 'd-bold'], [['doing item 2', 'doing item 3', 'doing item 4'][i], S])}${A(`M${330 + i * 30} 60 L${130 + i * 230} 100`)}`).join('')}${T(480, 36, 'const i = next++', M)}${T(360, 200, 'results[i] = await task(list[i], i)', 'd-mono d-mid')}`
      },
      {
        id: 'number', viewBox: '0 0 720 190', title: 'Take the number before the first await',
        desc: 'Two cases. Bad: two workers read next as 5, both await something, both add one afterwards, and both do item 5. Good: the first worker reads 5 and sets 6 in the same step without await, the second gets 6.',
        caption: 'Between two lines without `await`, nobody else can run. **Across** an `await`, everybody can.',
        svg: `${T(12, 24, 'number, await, then + 1', 'd-bad')}${B(12, 38, 150, 38, 'f-grey', ['worker 1: 5', M])}${B(12, 88, 150, 38, 'f-grey', ['worker 2: 5', M])}${A('M164 57 H206')}${A('M164 107 H206')}${B(210, 62, 120, 40, 'f-red', ['item 5 twice', 'd-small'])}${T(12, 160, 'and item 6 is never done', S)}
          ${T(380, 24, 'number + 1 in one step', 'd-good')}${B(380, 38, 150, 38, 'f-grey', ['worker 1: 5', M])}${B(380, 88, 150, 38, 'f-grey', ['worker 2: 6', M])}${A('M532 57 H574')}${A('M532 107 H574')}${B(578, 38, 120, 38, 'f-green', 'item 5')}${B(578, 88, 120, 38, 'f-green', 'item 6')}`
      },
      {
        id: 'fail', viewBox: '0 0 720 212', title: 'One basket is bad: two ways to go on',
        desc: 'Fail fast: item 2 fails, items 1 and 3 get a stop signal, items 4 to 6 never begin, the caller gets the error. Settled: item 2 fails, all others go on, and the caller gets a list with five successes and one failure.',
        caption: 'Does the caller need **all** results, or as many as possible? This decides, not taste.',
        svg: `${T(12, 24, 'mapLimit: all or nothing', 'd-bold')}${[['1', 'f-yellow', 'stopped'], ['2', 'f-red', 'fails'], ['3', 'f-yellow', 'stopped'], ['4', 'f-none d-dash', 'never'], ['5', 'f-none d-dash', 'never'], ['6', 'f-none d-dash', 'never']].map(([n, f, t], i) => `${B(12 + i * 82, 36, 72, 36, f, [n, 'd-bold'])}${T(48 + i * 82, 90, t, S + ' d-mid')}`).join('')}${A('M508 54 H546')}${B(550, 36, 158, 36, 'f-red', ['throws the error', 'd-small'])}
          ${T(12, 134, 'mapLimitSettled: as many as possible', 'd-bold')}${['1', '2', '3', '4', '5', '6'].map((n, i) => `${B(12 + i * 82, 146, 72, 36, i === 1 ? 'f-red' : 'f-green', [n, 'd-bold'])}${T(48 + i * 82, 200, i === 1 ? 'fails' : 'done', S + ' d-mid')}`).join('')}${A('M508 164 H546')}${B(550, 146, 158, 36, 'f-green', ['a list with 6 reports', 'd-small'])}`
      },
      {
        id: 'queue', viewBox: '0 0 720 190', title: 'The queue that you do not see',
        desc: 'With HTTP/1.1 a browser opens six connections to one server. If a page starts 400 requests at once, six run and 394 wait inside of the browser. A time limit of 8 seconds that was started with the request runs also while the request waits. With a pool, a request starts its time limit only when it has a place.',
        caption: 'Without a pool, the clock of request 400 runs **while it waits** in the browser.',
        svg: `${B(12, 30, 150, 60, 'f-red', ['400 fetch calls', 'd-bold'], ['all clocks run', S])}${A('M164 60 H202')}${B(206, 30, 220, 60, 'f-grey', ['394 wait in the browser', 'd-text'], ['with HTTP/1.1', S])}${A('M428 60 H466')}${B(470, 30, 238, 60, 'f-yellow', ['6 connections', 'd-bold'], ['many end with "too slow"', S])}
          ${B(12, 118, 150, 60, 'f-green', ['a pool of 6', 'd-bold'], ['6 clocks run', S])}${A('M164 148 H466', '-good')}${B(470, 118, 238, 60, 'f-green', ['6 connections', 'd-bold'], ['each has its full time', S])}`
      }
    ],
    steppers: [{
      id: 'yard', viewBox: '0 0 720 154', title: 'Six baskets, three presses',
      desc: 'Seven frames with the waiting baskets, the three presses and the results. Baskets 1, 2 and 3 begin. Basket 3 is ready first and 4 takes its place. Then 2 is ready and 5 begins, 4 is ready and 6 begins. Then nothing waits any more, the presses become free, and at the end all six results are in order.',
      svg: `<g class="step-frame" data-caption="Step 1: six baskets have a number. The limit is 3, so three workers are made.">${fr('before the start', 0, ['', '', ''], [], 'min(3, 6) = 3 workers')}</g>
        <g class="step-frame" data-caption="Step 2: each worker takes a number and begins. Basket 1 is a large one.">${fr('three begin', 3, ['1', '2', '3'], [], 'next is 3 now: the first basket that waits has the index 3')}</g>
        <g class="step-frame" data-caption="Step 3: basket 3 is ready first. Its result goes to place 3, and the same worker takes basket 4 at once.">${fr('3 is ready, 4 begins', 4, ['1', '2', '4'], [3], 'the first result is at the third place')}</g>
        <g class="step-frame" data-caption="Step 4: basket 2 is ready, and 5 begins. Basket 1 is still in its press and is in nobody's way.">${fr('2 is ready, 5 begins', 5, ['1', '5', '4'], [2, 3], 'nobody waits for basket 1')}</g>
        <g class="step-frame" data-caption="Step 5: 4 is ready, and the last one begins.">${fr('4 is ready, 6 begins', 6, ['1', '5', '6'], [2, 3, 4], 'nothing waits any more')}</g>
        <g class="step-frame" data-caption="Step 6: 5 and 6 are ready. Their workers find no more number and end. This is the only time when presses stand still.">${fr('5 and 6 are ready', 6, ['1', '', ''], [2, 3, 4, 5, 6], 'two workers have ended')}</g>
        <g class="step-frame" data-caption="Step 7: at last basket 1. The third worker ends, Promise.all is content, and the results stand in the order of the baskets.">${fr('1 is ready', 6, ['', '', ''], [1, 2, 3, 4, 5, 6], 'order of the items, not of the finish')}</g>`
    }],
    bigPicture: [
      '`Promise.all(photos.map(upload))` looks like one careful step. But `map` calls the function 400 times **at once**, and `Promise.all` only waits. It limits nothing.',
      'The first idea for a limit is to cut the list into groups. It works, and it wastes time, because each group is as slow as its slowest member.',
      { figure: 'gantt' },
      'A pool has no groups. It has **places**. The task in interviews is always this one, under many names: `mapLimit`, `asyncPool`, `p-map`, "at most three downloads". The core has ten lines. The questions after it are about failure and stopping, and most of this guide is about them.'
    ],
    stepsIntro: [
      'We begin with the core and then add one demand after the other. The finished file has 50 lines.'
    ],
    steps: [
      {
        title: 'let workers take numbers',
        body: [
          { figure: 'workers' },
          'A **worker** is an async function with a loop: take the next number, do the task, write the result, begin again. Start three of them, and wait for all three with `Promise.all`. That is the whole trick.',
          'A place becomes free when `await` comes back. In the same moment the loop goes on and takes the next item. So there is no list of running promises, no `Promise.race` in a circle, and nothing to remove.',
          'How many workers? `Math.min(limit, list.length)`. With two items and a limit of 50, 48 workers would find nothing to do. For an empty list there is no worker, `Promise.all([])` succeeds at once, and the result is `[]`.',
          'This is not about threads. All three workers run in the same thread and take turns at each `await`. For work that keeps the processor busy, such as making pictures smaller, a pool of promises does not help at all. For that you need Web Workers.'
        ]
      },
      {
        title: 'take the number in one step',
        body: [
          '`const i = next++` reads and adds in one step. In JavaScript nothing can come in between, because another worker runs only when this one reaches an `await`.',
          { figure: 'number' },
          'If you put an `await` between reading and adding, for example to ask a server for the next number, two workers can get the same one. Many people have learned "JavaScript has no race conditions". It has them, across each `await`.'
        ]
      },
      {
        title: 'put results where they belong',
        body: [
          { stepper: 'yard' },
          '`results[i] = …` and never `results.push(…)`. With `push`, the list has the order of the finish: today right, tomorrow wrong, because one upload was slower.',
          'Make the list with its full length at the beginning, `new Array(list.length)`. Then its length is right in every moment, also if somebody looks at it early.',
          'And copy the items first, with `[...items]`. Then a `Set` works as well, and it does no harm if somebody adds a photo to the original list while the pool is running.'
        ]
      },
      {
        title: 'refuse a senseless limit',
        body: [
          'What happens with a limit of 0? No worker starts, `Promise.all([])` succeeds, and the caller gets 400 empty places. No error, no upload. Other versions wait for ever. So check the limit at the beginning and throw a `RangeError`.',
          '`NaN` and the text "3" come from forms and settings, and they must be refused, too. `Infinity` is allowed. It means "no limit", and is useful in tests.'
        ]
      },
      {
        title: 'say what a failure means',
        body: [
          { figure: 'fail' },
          'Tilda makes a poster from nine photos. If one is missing, there is no poster. So the first failure ends everything. This is `mapLimit`.',
          '`Promise.all` fails at once, but it stops **nobody**. Without more code, the other two workers go on, and upload 300 photos for a poster that will never exist. So the worker that fails tells the others, and they look at it before each new number.',
          'The tasks that are running get the same signal as their third argument. `fetch` can use it and ends its request. A task that ignores it simply runs to its end, and its result is thrown away.',
          'The archive is different. It takes what it gets. There `mapLimitSettled` never fails because of one task. It gives a list of reports, in the same form as `Promise.allSettled`. It is only a small coat around `mapLimit`: each task catches its own error and turns it into a report.'
        ]
      },
      {
        title: 'let somebody stop it from outside',
        body: [
          'Tilda closes the window with the upload. The caller passes a signal, and `AbortSignal.any` joins it with our own. So there is one signal for the tasks, whoever has pulled it.',
          'But what if a task does not listen? Then `Promise.all` would wait for it, perhaps for a minute. So we let two things race: all workers, or the stop from outside. The caller is free at once.',
          'And at the end we tidy up. The signal of the caller can live much longer than this one list. We gave `addEventListener` a signal of its own, and pulling it in `finally` takes the listener away.',
          'What about a task that never ends? One request that hangs keeps its place for ever, and three of them stop the whole pool, without any error. The pool cannot know how long a task may take. So give each task its own time limit, for example with `AbortSignal.timeout`, joined with the signal that the pool passes in. The guide on `retry` shows this for one request.',
          'One question is always good here: what about unhandled rejections? If two tasks fail, `Promise.all` reports the first one, but it also **listens** to the others. So the second failure does not appear in the console. In our comparison with the package `p-map`, 400 random runs left none.'
        ]
      },
      {
        title: 'choose the number',
        body: [
          { figure: 'queue' },
          'For requests to one server, 3 to 6 is a good beginning. With HTTP/1.1, browsers open at most six connections to one server anyway, and everything else waits in a queue that you cannot see. With HTTP/2 and HTTP/3 many more requests share one connection. Then the **server** sets the limit, and it says so with 429.',
          'A pool also makes time limits honest. If you start 400 requests with a time limit of 8 seconds each, all clocks run at once, and the last ones die in the queue. In a pool, a clock starts when the request does.',
          'Measure with real files. If the total time does not get better from 4 to 8, take 4. It is kinder to the server, and the other requests of your page need room, too.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'In which order to write it in an interview' },
      { list: [
        'First the worker loop, the shared number and `Promise.all` over the workers. This works after five minutes, and you can run it.',
        'Then the check of the limit and the empty list. Say why `Math.min` is there.',
        'Then ask: "What shall happen if one fails?" Most interviewers have been waiting for this question. Write the flag that stops new starts, and explain that `Promise.all` alone does not do that.',
        'Then the signal for running tasks, and the stop from outside.',
        'At the end, tell in two sentences how you would test it: a task with known times, a false clock, and a list of the starting times.'
      ] },
      'If the time is over after the third point, you still have a complete and correct function. Whoever begins with the signals often has nothing that runs.',
      { h3: 'Four ways to do many things' },
      { table: { title: 'Nine baskets from the first picture', head: ['Way', 'Time', 'At the same time', 'Good when'], rows: [['`for … of` with `await`', '21 min', '1', 'one needs the result of the one before'], ['groups with `Promise.all`', '13 min', 'at most 3, with gaps', 'the server takes groups, such as 100 ids in one request'], ['pool', '8 min', '3, until nothing is left', 'nearly always'], ['`Promise.all` alone', '6 min', '9', 'you have a handful, and you know that it stays a handful']], note: 'The last way is the quickest one in this table, because we have assumed that nine presses are as quick as three. A real server is not.' } }
    ],
    staffIntro: 'A senior answer adds four things: tries inside of the pool, one pool for the whole page, very long lists, and what the person sees.',
    staffPoints: [
      { title: 'Trying again inside of a place', body: [
        'If you put `retry` around each upload, its pauses take up a place. That can be good: when the server is busy, the whole pool becomes slower by itself. But three photos with long pauses can hold up 397 others.',
        'The other way is to collect the failed ones and send them in a second round, as `fillArchive` makes possible with its list `again`. I prefer this one for large numbers, because the first round is done quickly and the person sees progress.'
      ] },
      { title: 'One pool for the page, not one for each call', body: [
        'If three parts of the page each use `mapLimit` with 3, nine requests are running. For a limit that holds for everybody, make **one** limiter and let all of them use it: `const slow = createLimit(3)`, and then `slow(() => fetch(…))`. The package `p-limit` has this form.',
        { callout: { kind: 'staff', paras: ['Then a new question appears: who goes first? 400 photos stand in the queue, and Tilda opens a page that needs one small request. A queue with two levels, "now" and "later", is often enough.'] } }
      ] },
      { title: 'A list that does not fit into memory', body: [
        'With a million rows, do not make a list first. Let the workers share an **iterator** and take the next item from it when a place is free. The source is then read only as quickly as the work goes on. This is backpressure, and you get it for free. The results must not stay in memory either: write each one away in the task.'
      ] },
      { title: 'What the person sees', body: [
        'Say how many are done, and do not say how many percent of the time is left: files have different sizes. Report the number with a text such as "120 of 400", not more often than once in a second for screen readers. At the end, name the failed ones and give **one** button for all of them. And if the page is closed in the middle, the next visit should know what is there already.'
      ] }
    ],
    walks: [
      { label: 'pool.js: mapLimit and mapLimitSettled', lang: 'js',
        code: `// pool.js: many tasks, but only \`limit\` of them at the same time
export async function mapLimit(items, limit, task, { signal } = {}) {
  if (!(limit === Infinity || (Number.isInteger(limit) && limit >= 1))) {
    throw new RangeError('limit must be a whole number from 1');
  }
  signal?.throwIfAborted();
  const list = [...items];
  const results = new Array(list.length);
  const failed = new AbortController();
  const stop = signal ? AbortSignal.any([signal, failed.signal]) : failed.signal;
  let next = 0;                                   // shared by all workers

  async function worker() {
    while (next < list.length && !stop.aborted) {
      const i = next++;                           // take a number before any await
      try {
        results[i] = await task(list[i], i, stop);
      } catch (error) {
        failed.abort(error);                      // nobody starts anything new
        throw error;
      }
    }
  }

  const stopped = new Promise((_, reject) => {    // do not wait for tasks that ignore the signal
    signal?.addEventListener('abort', () => reject(signal.reason), { once: true, signal: failed.signal });
  });
  const workers = Array.from({ length: Math.min(limit, list.length) }, worker);
  try {
    await Promise.race([Promise.all(workers), stopped]);
    return results;
  } finally {
    failed.abort();                               // also takes the listener away
  }
}

// Never fails because of one task: every place says how it went
export const mapLimitSettled = (items, limit, task, options) =>
  mapLimit(items, limit, async (item, i, stop) => {
    try {
      return { status: 'fulfilled', value: await task(item, i, stop) };
    } catch (reason) {
      return { status: 'rejected', reason };
    }
  }, options);`,
        notes: [
          '`failed.abort(error)` stands in the `catch` of the worker and not further out. So even a task that throws at once, without any `await`, stops the next worker before it takes a number.',
          '`stopped` never succeeds. It only fails, if the caller stops the work. In all other cases the race is decided by the workers.',
          'The task gets `stop` and not the signal of the caller. It hears both reasons.',
          '`return { status, … }` in `mapLimitSettled` means: for `mapLimit` every task succeeds. So all rules about order and limit are the same.'
        ] },
      { label: 'upload.js: two wishes, two functions', lang: 'js',
        code: `// upload.js: the photos of the apple day
import { mapLimit, mapLimitSettled } from './pool.js';

// The label needs every photo: one failure ends it all
export const makePoster = (photos, send, signal) => mapLimit(photos, 3, send, { signal });

// The archive takes what it gets: the rest can be sent again
export async function fillArchive(photos, send, { signal, onDone = () => {} } = {}) {
  let done = 0;
  const report = await mapLimitSettled(photos, 3, async (photo, i, stop) => {
    try {
      return await send(photo, i, stop);
    } finally {
      onDone(++done, photos.length);
    }
  }, { signal });
  return {
    saved: report.filter(entry => entry.status === 'fulfilled').length,
    again: photos.filter((_, i) => report[i].status === 'rejected')
  };
}`,
        notes: [
          '`onDone` stands in `finally`, so failed photos are counted as well. Otherwise the display stops at 397 of 400, and Tilda waits.',
          '`again` holds the photos themselves. A "Try again" button calls the same function with this list.'
        ] },
      { label: 'pool.test.js: who started when', lang: 'js',
        code: `// @vitest-environment node
// pool.test.js
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { mapLimit, mapLimitSettled } from './pool.js';
import { fillArchive } from './upload.js';

const wait = ms => new Promise(done => setTimeout(done, ms));

// A task that takes \`ms\` and writes down when it began and how many were running
function press() {
  const log = { started: [], running: 0, most: 0 };
  log.task = async (ms, i) => {
    log.started.push([i, Date.now()]);
    log.most = Math.max(log.most, ++log.running);
    await wait(Math.abs(ms));
    log.running--;
    if (ms < 0) throw new Error(\`basket \${i}\`);
    return \`juice \${i}\`;
  };
  return log;
}

beforeEach(() => vi.useFakeTimers({ now: 0 }));
afterEach(() => vi.useRealTimers());

async function finish(promise) {
  let end;
  const settled = promise.then(value => ({ value }), error => ({ error })).then(r => { end = Date.now(); return r; });
  await vi.runAllTimersAsync();
  return { ...(await settled), end };
}

describe('mapLimit', () => {
  test('never more than the limit, and the results in the order of the items', async () => {
    const log = press();
    const { value } = await finish(mapLimit([300, 100, 200, 50, 10], 2, log.task));
    expect(value).toEqual(['juice 0', 'juice 1', 'juice 2', 'juice 3', 'juice 4']);
    expect(log.most).toBe(2);
  });

  test('a free place is taken at once, not when the whole group is done', async () => {
    const log = press();
    const { end } = await finish(mapLimit([600, 100, 100, 100, 100, 100], 2, log.task));
    expect(log.started).toEqual([[0, 0], [1, 0], [2, 100], [3, 200], [4, 300], [5, 400]]);
    expect(end).toBe(600);                                   // groups of two would need 800
  });

  test('nothing to do, more places than work, no limit', async () => {
    expect((await finish(mapLimit([], 3, press().task))).value).toEqual([]);
    const log = press();
    await finish(mapLimit([10, 10], 50, log.task));
    expect(log.most).toBe(2);
    expect((await finish(mapLimit(new Set([1, 2, 3]), Infinity, press().task))).value.length).toBe(3);
  });

  test('a wrong limit is an error and not an endless wait', async () => {
    for (const bad of [0, -1, 1.5, NaN, undefined, '3']) {
      await expect(mapLimit([1], bad, press().task)).rejects.toThrow(RangeError);
    }
  });

  test('after the first failure nothing new begins', async () => {
    const log = press();
    const { error, end } = await finish(mapLimit([200, -50, 10, 10], 2, log.task));
    expect([error.message, end]).toEqual(['basket 1', 50]);
    expect(log.started.length).toBe(2);
  });

  test('the running tasks are told to stop', async () => {
    let told;
    const { error } = await finish(mapLimit(['slow', 'bad'], 2, async (item, i, stop) => {
      if (item === 'bad') { await wait(10); throw new Error('broken'); }
      await new Promise(done => stop.addEventListener('abort', done));
      told = stop.reason.message;
    }));
    expect([error.message, told]).toEqual(['broken', 'broken']);
  });

  test('a task that throws at once, before any await', async () => {
    const task = vi.fn(() => { throw new Error('at once'); });
    expect((await finish(mapLimit([1, 2, 3], 3, task))).error.message).toBe('at once');
    expect(task).toHaveBeenCalledTimes(1);
  });

  test('a stop from outside ends it, also if the tasks do not listen', async () => {
    const stop = new AbortController();
    const log = press();
    setTimeout(() => stop.abort(), 70);
    const { error, end } = await finish(mapLimit([100, 100, 100, 100], 2, log.task, { signal: stop.signal }).catch(e => {
      throw Object.assign(new Error(e.name), { at: Date.now() });
    }));
    expect([error.message, error.at]).toEqual(['AbortError', 70]);
    expect(log.started.length).toBe(2);
    expect(end).toBe(70);
  });
});

test('mapLimitSettled goes on and reports each one', async () => {
  const { value } = await finish(mapLimitSettled([10, -10, 10], 2, press().task));
  expect(value.map(entry => entry.status)).toEqual(['fulfilled', 'rejected', 'fulfilled']);
  expect(value[1].reason.message).toBe('basket 1');
});

test('the archive counts, and says what to send again', async () => {
  const progress = [];
  const { value } = await finish(fillArchive([10, -20, 30, -5], press().task, { onDone: (n, all) => progress.push(\`\${n}/\${all}\`) }));
  expect(value).toEqual({ saved: 2, again: [-20, -5] });
  expect(progress).toEqual(['1/4', '2/4', '3/4', '4/4']);
});`,
        notes: [
          'These 10 tests passed with Vitest 5.1.2 on Node 24.',
          'The helper writes down when each task began. The line with `[[0, 0], [1, 0], [2, 100], …]` proves the difference to groups: number 2 begins when number 1 is ready.',
          'With a false clock the test needs no time, and the numbers are exact.'
        ] },
      { label: 'times.mjs: the numbers of the first picture', lang: 'js',
        code: `// times.mjs: nine baskets, three presses
const minutes = [6, 2, 1, 1, 2, 1, 5, 1, 2];
const presses = 3;

let groups = 0;
for (let i = 0; i < minutes.length; i += presses) {
  groups += Math.max(...minutes.slice(i, i + presses));   // as slow as the slowest
}

const free = Array(presses).fill(0);                      // when is each press free?
for (const time of minutes) {
  const first = free.indexOf(Math.min(...free));
  free[first] += time;
}

const alone = minutes.reduce((sum, time) => sum + time);
console.log({ alone, groups, pool: Math.max(...free), everything: Math.max(...minutes) });`,
        notes: [
          'It prints `{ alone: 21, groups: 13, pool: 8, everything: 6 }`.',
          'The best possible time with three presses is 21 / 3 = 7. The pool needs 8, because the long basket number 7 comes late. If you know the lengths, begin with the long ones.'
        ] }
    ],
    demos: [
      {
        title: 'Groups or a pool',
        intro: 'Each number is a task, and its length is the time. Change the limit or shuffle the tasks. Both charts have the same scale.',
        markup: `<div class="demo-controls"><label>Limit <input type="range" class="pg-limit" min="1" max="6" value="3"></label><label>Tasks <input type="range" class="pg-n" min="4" max="24" value="12"></label><button type="button" class="pg-mix">Shuffle</button><button type="button" class="pg-long">Long ones first</button></div>
          <div class="demo-stage"><p class="pg-t">Groups</p><div class="pg-a" aria-hidden="true"></div><p class="pg-t">Pool</p><div class="pg-b" aria-hidden="true"></div></div><p class="demo-readout pg-read" aria-live="polite"></p>`,
        css: '.pg-t{margin:6px 0 2px;font-weight:600}.pg-a svg,.pg-b svg{display:block;width:100%;height:auto}.pg-a rect{fill:#b45309}.pg-b rect{fill:#15803d}.pg-a text,.pg-b text{fill:#fff;font:12px system-ui,sans-serif;text-anchor:middle}',
        js(root, G) {
          const $ = s => root.querySelector(s), shape = (tag, at, text) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); Object.entries(at).forEach(([k, v]) => e.setAttribute(k, v)); if (text) e.textContent = text; return e; };
          let tasks = [6, 2, 1, 1, 2, 1, 5, 1, 2, 3, 1, 4].map((t, i) => ({ t, n: i + 1 }));
          function groups(list, k) { const out = []; let at = 0; for (let i = 0; i < list.length; i += k) { const g = list.slice(i, i + k); g.forEach((x, p) => out.push([p, at, x])); at += Math.max(...g.map(x => x.t)); } return [out, at]; }
          function pool(list, k) { const free = Array(k).fill(0), out = []; list.forEach(x => { const p = free.indexOf(Math.min(...free)); out.push([p, free[p], x]); free[p] += x.t; }); return [out, Math.max(...free)]; }
          function chart(el, bars, k, scale) { const s = shape('svg', { viewBox: '0 0 720 ' + (k * 26 + 4), 'aria-hidden': 'true' }); bars.forEach(([p, at, x]) => { s.append(shape('rect', { x: at * scale, y: p * 26, width: x.t * scale - 2, height: 22, rx: 4 })); if (x.t * scale > 16) s.append(shape('text', { x: (at + x.t / 2) * scale, y: p * 26 + 15 }, String(x.n))); }); G.put(el, s); }
          function draw() {
            const k = +$('.pg-limit').value, n = +$('.pg-n').value; while (tasks.length < n) tasks.push({ t: 1 + Math.floor(Math.random() ** 2 * 7), n: tasks.length + 1 }); const list = tasks.slice(0, n);
            const [a, ta] = groups(list, k), [b, tb] = pool(list, k), scale = 720 / Math.max(ta, tb); chart($('.pg-a'), a, k, scale); chart($('.pg-b'), b, k, scale);
            const sum = list.reduce((x, y) => x + y.t, 0); G.put($('.pg-read'), 'Groups: ' + ta + ' minutes. Pool: ' + tb + '. One after the other: ' + sum + '. Never less than ' + Math.max(Math.ceil(sum / k), ...list.map(x => x.t)) + ' with ' + k + ' places.');
          }
          const order = f => { const n = +$('.pg-n').value, head = tasks.slice(0, n); f(head); tasks = [...head, ...tasks.slice(n)]; draw(); };
          $('.pg-mix').addEventListener('click', () => order(l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } }));
          $('.pg-long').addEventListener('click', () => order(l => l.sort((a, b) => b.t - a.t))); $('.pg-limit').addEventListener('input', draw); $('.pg-n').addEventListener('input', draw); draw();
        },
        read: 'With a limit of 1 both are the same. The more the tasks differ in length, the more the groups lose. "Long ones first" helps groups, because then similar ones stand together, and often it helps the pool a little as well.'
      },
      {
        title: 'Upload twelve photos',
        intro: 'Choose what a failure means, choose the photo that fails, and press Start. You can press Stop in the middle.',
        markup: `<div class="demo-controls"><label>Function <select class="up-mode"><option value="fast">mapLimit, first failure ends it</option><option value="all">mapLimitSettled, goes on</option></select></label><label>Broken photo <select class="up-bad"></select></label><label>Limit <input type="range" class="up-limit" min="1" max="6" value="3"></label></div>
          <div class="demo-controls"><button type="button" class="up-go">Start</button><button type="button" class="up-stop" aria-disabled="true">Stop</button></div><div class="demo-stage"><ol class="up-list" aria-label="Photos"></ol></div><p class="demo-readout up-read" aria-live="polite">Nothing has started yet.</p>`,
        css: '.up-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;list-style:none;margin:0;padding:0}.up-list li{padding:8px;border:2px dashed #64748b;border-radius:8px;text-align:center;font-size:.9rem}.up-list .is-run{border:2px solid #60a5fa}.up-list .is-ok{border:2px solid #4ade80}.up-list .is-bad{border:4px double #f87171}:root[data-theme="light"] .up-list .is-run{border-color:#1d4ed8}:root[data-theme="light"] .up-list .is-ok{border-color:#15803d}:root[data-theme="light"] .up-list .is-bad{border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), N = 12; let outer = null; const cells = Array.from({ length: N }, () => G.el('li', {})); $('.up-list').append(...cells);
          ['none', ...Array.from({ length: N }, (_, i) => String(i + 1))].forEach(v => $('.up-bad').append(G.el('option', { value: v, selected: v === '5' }, v)));
          const state = (i, c, t) => { cells[i].className = c; G.put(cells[i], 'photo ' + (i + 1), G.el('br'), t); }, blank = () => cells.forEach((_, i) => state(i, '', 'waits')); blank();
          const sleep = (ms, signal) => new Promise((ok, no) => { const stop = () => { clearTimeout(t); no(signal.reason); }, t = setTimeout(() => { signal.removeEventListener('abort', stop); ok(); }, ms); if (signal.aborted) stop(); else signal.addEventListener('abort', stop, { once: true }); });
          async function upload(i, signal) { state(i, 'is-run', 'uploads'); try { await sleep(400 + ((i * 7) % 5) * 250, signal); if ($('.up-bad').value === String(i + 1)) throw new Error('photo ' + (i + 1) + ' is broken'); state(i, 'is-ok', 'done'); } catch (e) { state(i, 'is-bad', signal.aborted ? 'stopped' : 'failed'); throw e; } }
          async function mapLimit(n, limit, task, signal) {
            const failed = new AbortController(), stop = AbortSignal.any([signal, failed.signal]); let next = 0;
            const worker = async () => { while (next < n && !stop.aborted) { const i = next++; try { await task(i, stop); } catch (e) { failed.abort(e); throw e; } } };
            await Promise.all(Array.from({ length: Math.min(limit, n) }, worker)); signal.throwIfAborted();
          }
          $('.up-go').addEventListener('click', async () => {
            if (outer) return; outer = new AbortController(); const { signal } = outer; blank(); $('.up-stop').setAttribute('aria-disabled', 'false'); $('.up-go').setAttribute('aria-disabled', 'true'); G.put($('.up-read'), 'Running…'); let text, bad = 0;
            const all = $('.up-mode').value === 'all', task = all ? (i, s) => upload(i, s).catch(e => { if (s.aborted) throw e; bad++; }) : upload;
            try { await mapLimit(N, +$('.up-limit').value, task, signal); text = all ? 'It ends normally, with ' + bad + ' failure' + (bad === 1 ? '' : 's') + ' in the report.' : 'It ends normally with all results.'; } catch (e) { text = signal.aborted ? 'Stopped by you.' : 'It throws: ' + e.message + '.'; }
            await new Promise(r => setTimeout(r, 20)); if (!root.isConnected) return; const count = c => cells.filter(x => x.classList.contains(c)).length;
            G.put($('.up-read'), text + ' Done: ' + count('is-ok') + ', failed or stopped: ' + count('is-bad') + ', never started: ' + (N - count('is-ok') - count('is-bad')) + '.'); outer = null; $('.up-stop').setAttribute('aria-disabled', 'true'); $('.up-go').setAttribute('aria-disabled', 'false');
          });
          $('.up-stop').addEventListener('click', () => outer && outer.abort());
        },
        read: 'With the first function, photo 5 ends everything: the two that are running are stopped, and the later ones never start. With the second one, only photo 5 is missing at the end.'
      }
    ],
    mistakes: [
      { wrong: '`Promise.all` limits the number of running tasks.', right: 'It only waits. `map` has started all of them before `Promise.all` is even called.' },
      { wrong: 'I cut the list into groups of three.', right: 'It is correct, but each group waits for its slowest member. A pool fills a free place at once.' },
      { wrong: '`results.push(await task(item))`', right: 'Then the order depends on the speed. Write to `results[i]`.' },
      { wrong: 'After an error everything stops by itself.', right: '`Promise.all` fails, but the other workers go on. Tell them, with a signal that they look at.' },
      { wrong: 'I use `forEach` with an async function.', right: '`forEach` waits for nobody and hides the errors. Use a loop or a pool.' },
      { wrong: 'A limit of 0 means "no limit".', right: 'Then a mistake in the settings opens the gate completely. Throw an error, and use `Infinity` for "no limit".' },
      { wrong: 'With a pool, my heavy calculation runs in parallel.', right: 'It is still one thread. A pool helps while tasks **wait**. For calculation use Web Workers.' }
    ],
    say: [
      'I start `min(limit, items)` async loops that share one number. Each loop takes the next number, awaits the task and writes the result at this number. So a free place is filled at once, and the order is right.',
      'Groups with `Promise.all` are simpler, but each group is as slow as its slowest task. In my example with nine tasks it was 13 minutes against 8.',
      'If one task fails, I stop the start of new ones and pass a signal to the running ones. A second function goes on and gives a report for each item, like `allSettled`. It depends on whether the caller can use a part of the results.',
      'I check the limit, because 0 would silently do nothing. A signal from outside ends it at once, also if a task does not listen. For the number I begin with 3 to 6 for one server and measure.'
    ],
    follow: [
      ['Write `createLimit(n)` instead, as in `p-limit`.', 'It keeps a counter and a queue. A call returns a promise. If a place is free, I start the task, otherwise I put its start function into the queue. When a task has settled, I take the next one out. The workers are gone, because the tasks come one by one from different places. `mapLimit` can then be written in one line with it.'],
      ['How do you add a pause between the starts, such as five in a second?', 'That is a different limit: a **rate** and not a number at the same time. A task of 10 milliseconds in a pool of 3 still makes 300 requests in a second. I would let each start wait for a ticket, and new tickets come every 200 milliseconds. Both limits can be used together.'],
      ['Can you give the results as soon as they come?', 'Yes, as an async generator that yields `{ index, value }` in the order of the finish. The caller uses `for await` and can show each photo at once. If the caller leaves the loop, the generator must stop the pool, and `finally` in the generator is the place for it.'],
      ['How do you know that there is no unhandled rejection?', 'Every promise that can fail must have a listener. The workers have `Promise.all`, and `Promise.all` and `stopped` have `Promise.race`. I also tested it: many random runs with several failures, and a listener for `unhandledRejection` that must never be called.'],
      ['Would you use a package?', 'In a project, yes: `p-map` for lists and `p-limit` for a limit that is shared. They are small and well tested. I still want to be able to write the ten lines, because I must understand what happens to running tasks after a failure. That is also the first thing that I look up in their description.']
    ],
    quiz: [
      ['There are 400 items and a limit of 3. How many workers are started?', 'Three. Each one takes about a third of the items, but nobody decides which.'],
      ['Five tasks take 6, 1, 1, 1 and 1 seconds, the limit is 2. When is the pool ready?', 'After 6 seconds. One worker has the long one, the other one does the four short ones in the meantime.'],
      ['And in groups of two?', 'After 8 seconds: 6, then 1, then 1.'],
      ['Task 3 is finished before task 1. Where is its result?', 'At place 3 of the results, or index 2. Place 1 is still empty.'],
      ['The limit is 3, and the second task fails while 1 and 3 are running. What about task 4?', 'With `mapLimit` it never starts. With `mapLimitSettled` it takes the free place.'],
      ['What does `mapLimit([], 3, task)` give?', 'An empty list, at once. No worker is started.'],
      ['Why is `next++` safe with three workers?', 'All of them run in one thread. A worker can be interrupted only at an `await`, and there is none between reading and adding.']
    ],
    takeaways: [
      'A few async loops that share one number are a pool.',
      'Take the number before the first `await`.',
      'Write results to the index of the item.',
      'A free place is filled at once; groups wait for the slowest.',
      'After a failure, tell the others: no new starts, and a signal for the running ones.',
      'If parts of the result are useful, report on each item and go on.',
      'A limit must be at least 1, and `Infinity` means no limit.',
      'A pool helps with waiting, not with calculation.'
    ],
    related: ['promise-all-allsettled-polyfills', 'cancellation-abort-backpressure', 'retry-backoff-jitter', 'async-js', 'custom-event-emitter'],
    staff: [
      'One shared limiter for the page, with a fast lane for what the person is waiting for.',
      'Send failed items in a second round, so that their pauses do not hold up the rest.',
      'For very long sources share an iterator, and do not collect the results.',
      'A limit on the number at the same time is not a limit on requests per second.'
    ],
    sources: [
      ['MDN: Promise.all()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all'],
      ['MDN: Promise.allSettled()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled'],
      ['MDN: AbortSignal.any()', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/any_static'],
      ['MDN: Connection management in HTTP/1.x', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Connection_management_in_HTTP_1.x'],
      ['p-map on GitHub', 'https://github.com/sindresorhus/p-map'],
      ['p-limit on GitHub', 'https://github.com/sindresorhus/p-limit']
    ],
    portal: {
      good: [
        '`min(limit, items)` async workers share `next++`, results go to `results[i]`; a freed place is refilled at once (8 against 13 minutes for groups in the example).',
        'On failure abort a shared signal so nobody starts anew and running tasks can stop; settled variant wraps each task; validate the limit; race against the outer signal; one thread, so only for waiting work.'
      ],
      code: { lang: 'js', tags: ['async', 'promises', 'performance'], src: "async function mapLimit(items, limit, task) {\n  if (!(limit >= 1)) throw new RangeError('limit must be at least 1');\n  const list = [...items], results = new Array(list.length);\n  const failed = new AbortController();\n  let next = 0;\n\n  async function worker() {\n    while (next < list.length && !failed.signal.aborted) {\n      const i = next++;                 // before any await\n      try {\n        results[i] = await task(list[i], i, failed.signal);\n      } catch (error) {\n        failed.abort(error);            // no new starts, tell the running ones\n        throw error;\n      }\n    }\n  }\n  await Promise.all(Array.from({ length: Math.min(limit, list.length) }, worker));\n  return results;\n}" }
    }
  });
})();
