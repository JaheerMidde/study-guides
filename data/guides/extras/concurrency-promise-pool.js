(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('concurrency-promise-pool', {
    schema: 3,
    id: 'concurrency-promise-pool',
    track: 'extras',
    order: 7,
    level: 'Medium',
    title: 'A concurrency-limited promise pool (mapLimit)',
    concepts: ['async', 'promises', 'performance', 'algorithms'],
    verified: '2026-12-29',
    goal: 'After this guide you can work through a long list of requests so that only a few run at the same time, and the results are still in the right order.',
    ask: ['Write **`mapLimit(items, limit, task)`**: at most `limit` tasks at once, results in the order of the items.', 'Why is it slower to work in **groups** with `Promise.all`?', 'What happens to the others if **one fails**?', 'What about an empty list, and a limit of 0?'],
    plain: 'You want to upload 200 pictures. One after the other takes too long, all at once overloads everything. How do you always upload exactly five?',
    start: {
      know: 'You know `async` functions, `await` and `Promise.all`.',
      need: 'The trick is surprising: you do not control the tasks, you start **workers**. Each worker takes the next task as soon as it has finished one. Five workers, so never more than five tasks.'
    },
    words: [
      ['Concurrency', 'How many tasks are running at the same time.'], ['Limit', 'The highest allowed number.'], ['Pool', 'A fixed number of workers that share the work.'], ['Worker', 'Here: an async loop that takes one task after the other.'], ['In flight', 'Started, but not finished yet.'], ['Fail fast', 'Stop at the first error.'], ['Settle', 'A promise has ended, with success or with an error.'], ['AbortSignal', 'The sign for running tasks to stop.'],
      ['Rate limit', 'So many calls **per time**, for example 10 per second.'],
      ['Token bucket', 'A counter that refills slowly. Each call takes one token out of it.']
    ],
    big: [
      { stepper: 'pool' },
      { table: { title: 'Three ways for nine tasks', head: ['Way', 'At the same time', 'Problem'], rows: [['one after the other', '1', 'slow'], ['`Promise.all` for all', '9', 'overloads server and browser'], ['pool with 3 workers', 'always 3', 'none']] } }
    ],
    lesson: [
      {
        title: 'Why a limit?',
        body: [
          { word: ['Concurrency', '`Promise.all(items.map(upload))` starts **all** at once. `map` calls the function immediately for every item. `Promise.all` only waits.'] },
          { word: ['Limit', 'Reasons for a limit: the server allows only a certain number, the memory gets full, or a slow connection is divided among too many.'] },
          { play: { id: 'all', title: 'Try it: count what is running', wait: 200, js: "let running = 0, most = 0;\nasync function task(name) {\n  running++;\n  most = Math.max(most, running);\n  await new Promise(resolve => setTimeout(resolve, 10));\n  running--;\n  return name.toUpperCase();\n}\n\nasync function main() {\n  const items = ['a', 'b', 'c', 'd', 'e', 'f'];\n  const results = await Promise.all(items.map(task));\n  console.log(results.join(' '), '| at the same time:', most);\n}\nmain();", task: 'Replace `Promise.all` by a loop with `await task(item)`. How many are running at the same time now?' } },
          { think: { q: 'Does it help to write `await Promise.all(...)` later in the code?', a: 'No. The tasks begin with `map`, not with `await`.' } }
        ]
      },
      {
        title: 'Groups are simple, but slow',
        body: [
          'The first idea is often: always three together, wait, the next three.',
          { figure: 'groups' },
          'Each group is as slow as its **slowest** task. The other two places stand empty and wait.',
          { demo: 0 },
          { think: { q: 'When are groups just as good?', a: 'If all tasks take equally long. With real requests this is never so.' } }
        ]
      },
      {
        title: 'Workers that take the next one',
        body: [
          { word: ['Pool', 'All workers share **one** number: which task is next?'] },
          { word: ['Worker', 'Each one is a small loop: take the number, do the task, write down the result, again.'] },
          { play: { id: 'pool', title: 'Try it: mapLimit', wait: 300, js: "async function mapLimit(items, limit, task) {\n  const results = new Array(items.length);\n  let next = 0;\n\n  async function worker() {\n    while (next < items.length) {\n      const i = next++;                       // take a number\n      results[i] = await task(items[i], i);   // result at its place\n    }\n  }\n\n  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));\n  return results;\n}\n\nlet running = 0, most = 0;\nasync function task(ms) {\n  running++; most = Math.max(most, running);\n  await new Promise(resolve => setTimeout(resolve, ms));\n  running--;\n  return ms;\n}\n\nmapLimit([50, 10, 30, 10, 20, 10], 2, task).then(results => {\n  console.log(results.join(' '), '| at the same time:', most);\n});", task: 'Set the limit to 3, to 1 and to 100. What does `most` show?' } },
          { lines: { title: 'The three important lines', lang: 'js', rows: [
            ['const i = next++;', 'Read the number and increase it **in one step**, before any `await`. So two workers never get the same one.'],
            ['results[i] = …', 'Not `push`! The place comes from the item, not from the speed.'],
            ['Promise.all(workers)', 'Finished when all workers have nothing left to do.']
          ] } },
          { think: { q: 'Can two workers read the same number at the same moment?', a: 'No. JavaScript do you thing after the other. Another worker can only continue at an `await`.' } }
        ]
      },
      {
        title: 'Follow the time',
        body: [
          'To explain a pool well, draw a line for each worker. Six tasks with the durations 3, 1, 1, 2, 1, 1 and two workers:',
          { table: { title: 'Who works when?', head: ['Time', 'Worker A', 'Worker B'], rows: [
            ['0 to 1', 'task 1', 'task 2'],
            ['1 to 2', 'task 1', 'task 3'],
            ['2 to 3', 'task 1', 'task 4'],
            ['3 to 4', 'task 5', 'task 4'],
            ['4 to 5', 'task 6', 'finished']
          ] } },
          'Nobody has planned this. Each worker simply takes the next number as soon as it is free. The one with the long task takes fewer, and the other takes more. This happens by itself.',
          { play: { id: 'compare', title: 'Try it: groups against workers', task: 'Give the long task the last place in the list. Which one wins now, and by how much?', js: "const durations = [3, 1, 1, 2, 1, 1];\nfunction inGroups(list, size) {                          // each group waits for its slowest\n  let time = 0;\n  for (let i = 0; i < list.length; i += size) time += Math.max(...list.slice(i, i + size));\n  return time;\n}\nfunction withWorkers(list, count) {                      // who is free first takes the next one\n  const freeAt = Array(count).fill(0);\n  for (const d of list) {\n    const w = freeAt.indexOf(Math.min(...freeAt));\n    freeAt[w] += d;\n  }\n  return Math.max(...freeAt);\n}\nconsole.log('one after the other:', durations.reduce((a, b) => a + b));\nconsole.log('groups of 2:        ', inGroups(durations, 2));\nconsole.log('2 workers:          ', withWorkers(durations, 2));" } },
          'And why does each result land in the right place, although task 3 is finished before task 1? Because the worker remembers its number: `results[i] = …`. The order in which things finish does not matter.',
          { think: { q: 'What is the shortest possible time for these six tasks with very many workers?', a: '3, the duration of the longest one. More than six workers bring nothing.' } }
        ]
      },
      {
        title: 'When one fails',
        body: [
          { word: ['Fail fast', 'If one task throws an error, `Promise.all` fails at once. But attention: the **other workers go on**, and start further tasks, although nobody needs the results any more.'] },
          { word: ['AbortSignal', 'So we tell them. No new starts, and the running requests get the signal and stop:'] },
          { lines: { title: 'stop the others', lang: 'js', rows: [
            ['const controller = new AbortController();', 'One controller for all workers together.'],
            ['async function worker() {', 'Several of these workers run at the same time.'],
            ['  while (next < items.length && !controller.signal.aborted) {', 'Take a new item only if there is one left **and** nobody has stopped the work.'],
            ['    const i = next++;', 'Take the next number and count up at once. So no two workers get the same item.'],
            ['    try {', 'A task can fail, so watch it.'],
            ['      results[i] = await task(items[i], controller.signal);', 'Do the work. The task gets the signal, so that it can cancel its own request.'],
            ['    } catch (error) {', 'One task has failed.'],
            ['      controller.abort();', 'Tell everybody: running requests are cancelled, and the loops end.'],
            ['      throw error;', 'Pass the error on, so that the whole call fails with it.'],
            ['    }', ''],
            ['  }', ''],
            ['}', '']
          ] } },
          { word: ['Settle', 'Sometimes this is wrong: with 200 pictures, 199 should not fail because of one. Then collect both, as `Promise.allSettled` does:'] },
          { lines: { title: 'a report for each item', lang: 'js', rows: [
            ['const report = await mapLimit(files, 5, async file => {', 'Upload all files, but never more than 5 at the same time.'],
            ['  try {', 'Watch each file separately.'],
            ['    return { ok: true, value: await upload(file) };', 'It worked. We do not give back the bare value, but a small report.'],
            ['  } catch (error) {', 'This upload has failed.'],
            ['    return { ok: false, error };', 'It failed. The error goes into the report too, and is not thrown. So the other files go on.'],
            ['  }', ''],
            ['});', ''],
            ['const failed = files.filter((_, i) => !report[i].ok);', '`_` is the file, which we do not need here. We look at the report with the same position and keep the failed files.']
          ] } },
          { think: { q: 'Loading the parts of a page, or uploading pictures: when do you stop at the first error?', a: 'With the page, if it cannot be shown without this part. With pictures, go on and report at the end.' } }
        ]
      },
      {
        title: 'Which limit?',
        body: [
          { word: ['In flight', 'More is not always faster. From a certain number on, the requests only share the same connection.'] },
          { ordered: ['Start with **4 to 6** for one server.', 'Does the server say 429 (too many)? Then fewer.', 'Measure with 2, 4, 8, and take the smallest number that is still fast.'] },
          'And check the input: a limit of 0 would start **no** worker, and the function would return an empty result without an error. So better throw one:',
          { code: { label: 'at the beginning of the function', lang: 'js', src: "if (!(limit >= 1)) throw new RangeError('limit must be at least 1');" } },
          { demo: 1 },
          { think: { q: 'Why `!(limit >= 1)` and not `limit < 1`?', a: 'If someone hands over `undefined` or `NaN`, every comparison is `false`. The form with `!` also catches this.' } }
        ]
      },
      {
        title: '"At the same time" is not "per second"',
        body: [
          'Many servers write in their rules: "at most 10 requests **per second**". A pool with a limit of 5 does not promise this. Two different things are limited:',
          { table: { title: 'Two kinds of limit', head: ['', 'Concurrency', 'Rate'], rows: [
            ['question', 'how many are running **now**?', 'how many begin **per second**?'],
            ['analogy in the code', 'free places', 'a clock'],
            ['protects', 'memory, connections', 'the rule of a service, costs'],
            ['answer of the server if it is too much', 'becomes slow', '429, "Too Many Requests"']
          ] } },
          'Calculate it: with 5 places, and each request takes 100 milliseconds, you send 50 per second. If each takes 2 seconds, only 2.5 per second. So with the same pool you are far above or far below the rule, depending on how fast the server is.',
          { word: ['Rate limit', 'So many calls per time. The server counts them, and refuses the rest.'] },
          { word: ['Token bucket', 'The usual way to keep to it. A bucket holds, for example, 10 tokens. Each call takes one. Every 100 milliseconds a new one comes. If the bucket is empty, the call waits.'] },
          { play: { id: 'bucket', title: 'Try it: five at once, then slowly', task: 'Set `size` to 1. What changes in the first line?', js: "function createBucket({ size, everyMs }) {\n  let tokens = size, last = 0;\n  return function startTime(now) {                       // when may this call begin?\n    tokens = Math.min(size, tokens + (now - last) / everyMs);   // refill for the time that has passed\n    last = now;\n    tokens -= 1;\n    return tokens >= 0 ? now : now + -tokens * everyMs;  // not enough: wait until the token is there\n  };\n}\nconst startTime = createBucket({ size: 3, everyMs: 100 });\nconsole.log(Array.from({ length: 7 }, () => startTime(0) + ' ms').join(', '));   // seven calls at once\nconsole.log('after a pause of 2 seconds:', startTime(2000) + ' ms');" } },
          'The first three begin at once, because the bucket was full. After that one begins every 100 milliseconds. So short peaks are allowed, but on average the rule holds.',
          'In real work you often need **both**: the bucket decides when a call may begin, and the pool decides how many are running. And if a 429 comes anyway, look at the header `Retry-After`. It says how many seconds you should wait.',
          { think: { q: 'Three tabs of the same page are open. Each keeps to 10 per second. What does the server see?', a: '30 per second. A limit in the browser is only politeness. The real one is always on the server.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A limit for single calls', body: [
        'Sometimes there is no list, but calls come from everywhere. Then you need `const limit = createLimit(5)` and `limit(() => fetch(url))`, with a queue inside. The package `p-limit` does this.'
      ] },
      { title: 'Not faster calculating', body: [
        'A pool helps as long as tasks **wait**. Calculations still run one after the other on one thread. For those take Web Workers.'
      ] },
      { title: 'Show progress', body: [
        'Count in the task: `done++` and update the display. "37 of 200" is much better than a spinning circle.'
      ] },
      { title: 'forEach does not wait', body: [
        '`items.forEach(async …)` starts all at once, waits for nobody, and errors disappear. Use `for…of` with `await`, or the pool.'
      ] }
    ],
    walk: [
      'The complete function with check, stopping and test:',
      { play: { id: 'full', title: 'mapLimit, complete', wait: 400, js: "async function mapLimit(items, limit, task) {\n  if (!(limit >= 1)) throw new RangeError('limit must be at least 1');\n  const results = new Array(items.length);\n  const controller = new AbortController();\n  let next = 0;\n\n  async function worker() {\n    while (next < items.length && !controller.signal.aborted) {\n      const i = next++;\n      try {\n        results[i] = await task(items[i], i, controller.signal);\n      } catch (error) {\n        controller.abort();\n        throw error;\n      }\n    }\n  }\n\n  const count = Math.min(limit, items.length);\n  await Promise.all(Array.from({ length: count }, worker));\n  return results;\n}\n\nconst wait = ms => new Promise(resolve => setTimeout(resolve, ms));\n\nasync function main() {\n  console.log('order:', await mapLimit([30, 5, 15], 2, async ms => { await wait(ms); return ms; }));\n  console.log('empty:', await mapLimit([], 3, async () => 1));\n\n  const started = [];\n  try {\n    await mapLimit([1, 2, 3, 4, 5, 6], 2, async n => {\n      started.push(n);\n      await wait(5);\n      if (n === 2) throw new Error('number 2 failed');\n    });\n  } catch (error) { console.log(error.message, '| started:', started.join(' ')); }\n\n  try { await mapLimit([1], 0, async () => 1); } catch (error) { console.log(error.message); }\n}\nmain();", task: 'Remove `controller.abort()`. Print `started` once more after 100 ms. What has been started for nothing?' } },
      { lines: { title: 'What you should be able to explain', lang: 'js', rows: [
        ['Math.min(limit, items.length)', 'Not more workers than tasks.'],
        ['Array.from({ length: count }, worker)', 'Calls `worker` as often as needed. Each call returns a promise.'],
        ['controller.signal', 'Handed to the task. With `fetch(url, { signal })` it stops at once.']
      ] } }
    ],
    mistakes: [
      { wrong: '`Promise.all` limits how many are running.', right: 'It only waits. `map` has already started all of them.' },
      { wrong: 'Groups of three with `Promise.all`.', right: 'Each group waits for its slowest task. A pool fills a free place at once.' },
      { wrong: '`results.push(await task(item))`', right: 'Then the order depends on the speed. Write to `results[i]`.' },
      { wrong: 'After an error everything stops by itself.', right: 'The other workers go on. Give them a signal.' },
      { wrong: 'A limit of 0 means "no limit".', right: 'It would start nothing. Throw an error, and take `Infinity` for "no limit".' }
    ],
    say: [
      'I start as many async loops as the limit allows. They share one number. Each loop takes the next number, waits for its task, and writes the result at this place. So a free place is filled at once, and the order is right.',
      'Groups with Promise.all are simpler, but each one waits for its slowest task.',
      'If one fails, I stop new starts and give a signal to the running ones. For uploads I rather collect a report per item. I check the limit, and begin with four to six for one server.'
    ],
    follow: [
      ['How do you test that it is never more than the limit?', 'With a counter in the task: increase at the start, reduce at the end, and remember the highest value.'],
      ['How would you give the results as soon as they arrive?', 'With a callback per result, or as an async generator with `for await`.'],
      ['Would you use a package?', 'In a project yes: `p-limit` or `p-map` are small and tested. In an interview you show that you understand it.'],
      ['Does the browser not have a limit of its own?', 'Yes, with HTTP/1.1 about six connections per server. With HTTP/2 there can be a hundred requests at once, so you must do it yourself.'],
      ['What is the difference between a concurrency limit and a rate limit?', 'The first limits how many run at the same moment, the second how many begin per second. With quick answers, a pool of 5 can still send 50 per second. For a rate I use a token bucket.']
    ],
    quiz: [
      ['When do the tasks of `Promise.all(items.map(task))` start?', 'At once, all of them, through `map`.'],
      ['Why are groups slower than a pool?', 'Each group waits for its slowest task.'],
      ['What do the workers share?', 'The number of the next task.'],
      ['Why `results[i]` and not `push`?', 'So that the order of the items remains.'],
      ['What happens to the other workers after an error?', 'They go on, unless you stop them.'],
      ['Does a pool make calculations faster?', 'No. It is still one thread.'],
      ['The server says 429. Is a smaller pool always the right answer?', 'Not necessarily. 429 is about calls per time. Look at `Retry-After`, and use a rate limit.']
    ],
    takeaways: [
      'Start workers, not tasks.',
      '`next++` before the `await`.',
      'Results at their place.',
      'After an error: stop the others, or collect a report.',
      'Check the limit.'
    ],
    figures: [
      {
        id: 'groups', viewBox: '0 0 360 200', title: 'Groups and pool',
        desc: 'Above groups of three: after the short tasks there are gaps. Below the pool: no gaps, finished earlier.',
        caption: 'The same six tasks with three places. The gaps above are lost time.',
        svg: `${T(8, 18, 'groups', 'd-bold')}${B(8, 26, 150, 20, 'f-blue', '')}${B(8, 48, 50, 20, 'f-blue', '')}${B(8, 70, 40, 20, 'f-blue', '')}${B(162, 26, 60, 20, 'f-green', '')}${B(162, 48, 130, 20, 'f-green', '')}${B(162, 70, 40, 20, 'f-green', '')}${L('M294 22 V94')}${T(300, 62, 'finished', 'd-dim d-small')}${T(8, 118, 'pool', 'd-bold')}${B(8, 126, 150, 20, 'f-blue', '')}${B(8, 148, 50, 20, 'f-blue', '')}${B(62, 148, 130, 20, 'f-green', '')}${B(8, 170, 40, 20, 'f-blue', '')}${B(52, 170, 60, 20, 'f-green', '')}${B(116, 170, 40, 20, 'f-green', '')}${L('M194 122 V194')}${T(200, 162, 'finished', 'd-dim d-small')}`
      }
    ],
    steppers: [
      {
        id: 'pool', viewBox: '0 0 360 170', title: 'Two workers, five tasks',
        desc: 'Worker A takes 1, B takes 2. B is finished first and takes 3. A finished, takes 4. And so on.',
        svg: frames([[['1', '2'], ['3', '4', '5'], [], 'Two workers start. Each takes the next task: 1 and 2.'], [['1', '3'], ['4', '5'], ['2'], 'Task 2 was short. Worker B immediately takes 3, without waiting for A.'], [['4', '3'], ['5'], ['1', '2'], 'Task 1 is finished. Worker A takes 4.'], [['4', '5'], [], ['1', '2', '3'], 'Worker B takes the last one. After that there is nothing left, and both loops end.']].map(([run, wait, done, t]) => [t, `${T(8, 18, 'waiting', 'd-dim d-small')}${wait.map((n, i) => B(8 + i * 34, 28, 28, 34, 'f-grey', n)).join('')}${T(130, 18, 'running (at most 2)', 'd-dim d-small')}${run.map((n, i) => B(130 + i * 56, 28, 48, 60, 'f-yellow', n, 'AB'[i])).join('')}${T(262, 18, 'finished', 'd-dim d-small')}${done.map((n, i) => B(262 + i * 32, 28, 28, 34, 'f-green', n)).join('')}${T(180, 130, 'next = ' + (5 - wait.length), 'd-text d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Groups against the pool',
        intro: 'Nine tasks of different lengths, three places. Roll new lengths.',
        markup: `<div class="demo-controls"><button type="button" class="gv-b">New lengths</button></div><div class="demo-stage"><p>Tasks (seconds): <b class="gv-t"></b></p><p>One after the other: <b class="gv-a"></b> s</p><p>Groups of three: <b class="gv-g"></b> s</p><p>Pool with three: <b class="gv-p"></b> s</p></div><p class="demo-readout gv-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run(t) { const sum = t.reduce((a, b) => a + b); let g = 0; for (let i = 0; i < 9; i += 3) g += Math.max(...t.slice(i, i + 3)); const w = [0, 0, 0]; for (const x of t) { w.sort((a, b) => a - b); w[0] += x; } const p = Math.max(...w); $('.gv-t').textContent = t.join(' '); $('.gv-a').textContent = sum; $('.gv-g').textContent = g; $('.gv-p').textContent = p; G.put($('.gv-r'), p < g ? 'The pool is ' + (g - p) + ' seconds faster than the groups.' : 'This time the pool is not faster, but it rarely is slower.'); }
          $('.gv-b').addEventListener('click', () => run(Array.from({ length: 9 }, () => 1 + Math.floor(Math.random() * 6)))); run([5, 1, 1, 1, 6, 1, 2, 1, 4]);
        },
        read: 'The more different the lengths are, the bigger the advantage.'
      },
      {
        title: 'One fails',
        intro: 'Ten tasks, limit 3. Task 4 fails. What happens then?',
        markup: `<div class="demo-controls"><label>Way <select class="of-s"><option value="0">stop at the first error, without a signal</option><option value="1">stop at the first error, with a signal</option><option value="2">report for each item</option></select></label></div><div class="demo-stage"><p>Started: <b class="of-a"></b></p><p>You receive: <b class="of-b"></b></p></div><p class="demo-readout of-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const A = [['all 10', 'only the error', 'The other workers do not know about it. They work for nothing.'], ['6', 'only the error', 'Those that were running are cancelled, no new ones begin.'], ['all 10', '9 results and 1 error', 'Good for uploads: offer to try the one again.']];
          function draw() { const a = A[$('.of-s').value]; G.put($('.of-a'), a[0]); G.put($('.of-b'), a[1]); G.put($('.of-r'), a[2]); }
          $('.of-s').addEventListener('change', draw); draw();
        },
        read: 'Ask: can someone use a part of the results?'
      }
    ],
    prereqs: [['promise-all-allsettled-polyfills', 'how `Promise.all` waits and fails'], ['async-js', '`async` and `await`'], ['cancellation-abort-backpressure', 'stopping with a signal']],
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
      good: ['`min(limit, items)` async workers share `next++`; results go to `results[i]`. A freed place is refilled at once, while groups wait for their slowest task.', 'On failure abort a shared signal, so no new task starts and running tasks can stop; or collect a report for each item. Validate the limit. One thread, so only for waiting work.'],
      code: { lang: 'js', tags: ['async', 'promises', 'performance'], src: "async function mapLimit(items, limit, task) {\n  if (!(limit >= 1)) throw new RangeError('limit must be at least 1');\n  const results = new Array(items.length);\n  let next = 0;\n\n  async function worker() {\n    while (next < items.length) {\n      const i = next++;                      // before any await\n      results[i] = await task(items[i], i);  // at its place\n    }\n  }\n  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));\n  return results;\n}" }
    }
  });
})();
