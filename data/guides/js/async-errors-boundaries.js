(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('async-errors-boundaries', {
    schema: 3,
    id: 'async-errors-boundaries',
    track: 'js',
    order: 26,
    level: 'Hard',
    title: 'Errors across async boundaries: lost stack traces, swallowed failures and finally overrides',
    concepts: ['javascript', 'async', 'errors', 'observability'],
    verified: '2026-12-29',
    goal: 'After this guide you can find the places where async code swallows errors, pass errors on without losing the cause, and catch what is left over.',
    ask: ['Is an error **lost**, or is it only unclear where it comes from?', 'Is it about React? Then handlers and drawing are two different cases.', 'Where do the reports arrive: console, monitoring tool, server log?', 'Who should see the error: the user, us, or both?'],
    plain: 'A customer says: "I press Save and nothing happens." The console is empty, and so is the error report. Somewhere on the way the error has disappeared. Where does this happen, and how do you prevent it?',
    start: {
      know: 'You know `try/catch`, `await`, and that a promise can fail.',
      need: 'An error travels upwards until someone catches it. In async code this way has **gaps**. There are only about five of them, and you can learn them.'
    },
    words: [
      ['Stack trace', 'The list of functions that led to the error.'], ['Swallowed error', 'One that nobody notices.'], ['Floating promise', 'A promise nobody waits for.'], ['cause', 'The original error inside a new one.'], ['AggregateError', 'One error with several inside.'], ['Error boundary', 'A React component that catches errors while drawing.'], ['Safety net', 'A listener for everything that nobody caught.'], ['Request id', 'A number that connects browser and server.']
    ],
    big: [
      { figure: 'way' },
      { ordered: ['What a stack trace can show.', 'Five places where errors disappear.', 'Pass on with `cause`.', 'Several errors at once.', 'What React catches and what not.', 'The last net.'] }
    ],
    lesson: [
      {
        title: 'What the stack trace shows',
        body: [
          { word: ['Stack trace', 'When an `Error` is made, JavaScript writes down who has called whom at this moment. This list is `error.stack`.'] },
          'In async code the caller has often long finished. Then he is missing in the list. With one exception: Chrome and Node remember the way across `await`:',
          { lines: { title: 'Who is in the list?', lang: 'text', rows: [
            ['at readJson (api.js:12)', 'Here it happened.'],
            ['at async save (orders.js:30)', 'Waited with `await`. Is noted.'],
            ['at async onSave (Form.jsx:18)', 'And who was waiting for this one.']
          ] } },
          'With `then` callbacks and `setTimeout`, this way is missing. One more reason to write `await`.',
          { think: { q: 'Why does `throw \'Not found\'` cost you so much?', a: 'Only an `Error` has a stack trace. With a text you know **what**, but never **where**.' } }
        ]
      },
      {
        title: 'Five places where errors disappear',
        body: [
          { word: ['Swallowed error', 'All five look harmless when reading:'] },
          { table: { title: 'The five gaps', head: ['Code', 'What happens'], rows: [
            ['`try { return load(); } catch …`', 'the promise leaves the `try` before it fails'],
            ['`finally { return x; }`', 'the `return` replaces the error'],
            ['`catch {}`', 'thrown away on purpose'],
            ['`list.forEach(async …)`', 'nobody waits'],
            ['`load();` without `await`', 'nobody waits here either']
          ] } },
          { word: ['Floating promise', 'The last two are of this kind. The lint rule `no-floating-promises` from typescript-eslint finds them.'] },
          'The first gap in slow motion:',
          { stepper: 'ret' },
          { play: { id: 'gaps', title: 'Try it: which one reports?', js: "const load = async () => { throw new Error('no network'); };\n\nasync function a() { try { return load(); } catch { return 'a: caught'; } }\nasync function b() { try { return await load(); } catch { return 'b: caught'; } }\nasync function c() { try { await load(); } finally { return 'c: all fine?'; } }\n\nasync function main() {\n  for (const f of [a, b, c]) {\n    try { console.log(await f()); } catch (error) { console.log(f.name + ': only noticed outside'); }\n  }\n}\nmain();", task: 'Which of the three is the most dangerous, and why?' } },
          { demo: 0 },
          { think: { q: 'What is so bad about c?', a: 'It reports success although there was an error. In a and b at least someone finds out.' } }
        ]
      },
      {
        title: 'Pass on with the cause',
        body: [
          'At the bottom it says "Failed to fetch". For the person reading the report this is not enough: **what** was being loaded? So you add something, and pass it on.',
          { word: ['cause', 'The new error says what you wanted to do, and the old one is inside it, complete with its stack trace:'] },
          { play: { id: 'cause', title: 'Try it: with and without cause', js: "async function request() {\n  const error = new Error('answer 503');\n  error.status = 503;\n  throw error;\n}\nasync function saveOrder(id) {\n  try {\n    await request();\n  } catch (error) {\n    throw new Error('Order ' + id + ' could not be saved', { cause: error });\n  }\n}\n\nsaveOrder(17).catch(error => {\n  let step = error, depth = 0;\n  while (step) {\n    console.log('  '.repeat(depth++) + step.message, step.status ?? '');\n    step = step.cause;\n  }\n});", task: 'Write `\'…\' + error.message` instead of `cause`. What is lost?' } },
          'Do not wrap on every level. Only where you **know something** that is not in there yet.',
          { think: { q: 'How does the page above find out whether it was a 503, so that it can offer "Try again"?', a: 'With `error.cause.status`. Or better: an error class of your own, such as `class NetworkError extends Error`, that you can ask for with `instanceof`.' } },
          '**Your own error class** is the cleaner way if the page has to decide something:',
          { lines: { lang: 'js', rows: [
            ['class NetworkError extends Error {', 'A kind of its own.'],
            ['  constructor(message, { status, cause } = {}) {', 'Message, and what the page needs for its decision.'],
            ['    super(message, { cause });', 'The normal part: message, stack trace and cause.'],
            ["    this.name = 'NetworkError';", 'So that the report says more than "Error".'],
            ['    this.status = status;', 'For the decision.'],
            ['  }', 'The end of the constructor.'],
            ['}', 'The end.'],
            ['if (error instanceof NetworkError && error.status >= 500) …', 'The page asks for the **kind** and never compares texts.']
          ] } },
          'Never decide by the text of the message. Someone corrects a typing mistake in it, and your `if` silently stops working.'
        ]
      },
      {
        title: 'Several at once',
        body: [
          'Ten pictures are uploaded, three fail. With `Promise.all` you see only the first error. So wait for all of them and then collect:',
          { word: ['AggregateError', 'One error with a list `errors`:'] },
          { play: { id: 'many', title: 'Try it: upload three', js: "const upload = async name => {\n  if (name.endsWith('.gif')) throw new Error(name + ' is not allowed');\n  return name;\n};\n\nasync function uploadAll(names) {\n  const results = await Promise.allSettled(names.map(upload));\n  const failed = results.filter(r => r.status === 'rejected').map(r => r.reason);\n  if (failed.length) throw new AggregateError(failed, failed.length + ' of ' + names.length + ' failed');\n  return results.map(r => r.value);\n}\n\nuploadAll(['a.png', 'b.gif', 'c.gif']).catch(error => {\n  console.log(error.message);\n  error.errors.forEach(e => console.log('-', e.message));\n});", task: 'What happens to a.png? Is it uploaded?' } },
          { think: { q: 'When would `Promise.all` be the right choice?', a: 'If the whole is worthless as soon as one part is missing, for example product **and** price.' } }
        ]
      },
      {
        title: 'What React catches',
        body: [
          { word: ['Error boundary', 'Shows a replacement when a component throws **while drawing**. Handlers and timers do not run while drawing. So it does not see their errors.'] },
          { table: { title: 'Who catches it?', head: ['Where', 'Boundary?'], rows: [
            ['while drawing', 'yes'],
            ['promise with `use()`', 'yes'],
            ['action inside `startTransition`', 'yes'],
            ['click handler', 'no'],
            ['`setTimeout`, `then`', 'no']
          ] } },
          'So there are two ways for a handler. If the page can go on, keep the error in the state and show it beside the button. If it makes no sense without the result, hand it over to the boundary:',
          { lines: { title: 'both ways', lang: 'jsx', rows: [
            ['// 1. show it beside the button', 'The first way.'],
            ['async function onSave() {', 'Runs on a click on "Save".'],
            ['  setError(null);', 'Remove the message of the last attempt.'],
            ['  try {', 'From here on, watch for errors.'],
            ['    await saveOrder(order);', '`await` is important. Without it, `catch` would never see the error.'],
            ['  } catch (error) {', 'We get here if saving has failed.'],
            ['    report(error);', 'Tell the monitoring tool, so that **you** find out about it.'],
            ['    setError(\'Not saved. Your entries are still here.\');', 'Tell the user. The form and everything typed in it remain.'],
            ['  }', ''],
            ['}', ''],
            ['// 2. an error in it goes to the nearest boundary', 'The second way.'],
            ['const [isPending, startTransition] = useTransition();', '`startTransition` runs work in the background. `isPending` says whether it is still running.'],
            ['const onOpen = () => startTransition(async () => {', 'The click starts the work. React watches the promise of this function.'],
            ['  setOrder(await loadOrder(id));', 'If `loadOrder` fails, React passes the error to the nearest error boundary. Here there is no `try`, on purpose.'],
            ['});', '']
          ] } },
          { think: { q: 'Saving fails. Boundary or message beside the button?', a: 'Message. The boundary would throw away the whole form, together with what someone has typed.' } }
        ]
      },
      {
        title: 'The last net',
        body: [
          { word: ['Safety net', 'Whatever nobody caught arrives at the window. You need **both** events:'] },
          { code: { label: 'nets.js', lang: 'js', src: "addEventListener('error', event => report(event.error));\naddEventListener('unhandledrejection', event => report(event.reason));" } },
          'Not everything that arrives there is an `Error`. So turn it into one first:',
          { play: { id: 'normal', title: 'Try it: make an Error of anything', js: "function toError(value) {\n  if (value instanceof Error) return value;\n  if (typeof value === 'string') return new Error(value);\n  return new Error('Thrown: ' + JSON.stringify(value), { cause: value });\n}\n\nfor (const thrown of [new Error('real'), 'only a text', { code: 7 }, null]) {\n  console.log(toError(thrown).message);\n}", task: 'What would `value.message` have done with `null`?' } },
          { word: ['Request id', 'And one more thing: give each request a random number (`X-Request-Id`), and let the server write it down as well. Then you find the matching line in the server log for each report from the browser.'] },
          { think: { q: 'If there are nets, why do we still need the `catch` in the handler?', a: 'The net tells **you**. The user sees nothing of it. Only the handler can say "Not saved" in the right place.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Cancelled is not a mistake', body: [
        'If you stop a request yourself, it fails with an `AbortError`. Neither report it nor show it: `if (error.name === \'AbortError\') return;`'
      ] },
      { title: 'Readable traces in the live version', body: [
        'The live code is shortened. Upload source maps to the monitoring tool, one set per release. Otherwise you read `a.js:1:48213`.'
      ] },
      { title: 'Longer traces', body: [
        'V8 keeps only ten lines. `Error.stackTraceLimit = 30` gives more while searching for a mistake.'
      ] },
      { title: '`using` and clearing up', body: [
        'If the work **and** the clearing up fail, `SuppressedError` keeps both. With an ordinary `finally` the second one hides the first.'
      ] }
    ],
    walk: [
      'The whole way in one example: from the request to the message.',
      { play: { id: 'whole', title: 'From the bottom to the top', js: "class HttpError extends Error {\n  constructor(status, requestId) {\n    super('answer ' + status);\n    this.name = 'HttpError';\n    this.status = status;\n    this.requestId = requestId;\n  }\n}\n\nconst server = async () => ({ ok: false, status: 503 });          // pretended\n\nasync function post(url, data) {\n  const requestId = Math.random().toString(16).slice(2, 10);\n  const answer = await server(url, data, { 'X-Request-Id': requestId });\n  if (!answer.ok) throw new HttpError(answer.status, requestId);\n  return answer;\n}\n\nasync function saveOrder(order) {\n  try {\n    return await post('/orders', order);\n  } catch (error) {\n    throw new Error('Order ' + order.id + ' could not be saved', { cause: error });\n  }\n}\n\nasync function onSave() {\n  try {\n    await saveOrder({ id: 17 });\n  } catch (error) {\n    const again = error.cause?.status >= 500;\n    console.log('REPORT  ', error.message, '|', error.cause?.message, '| id', error.cause?.requestId.length, 'characters');\n    console.log('MESSAGE ', again ? 'Not saved. Please try again in a moment.' : 'Not saved. Please check your entries.');\n  }\n}\nonSave();", task: 'Let the server answer with 422. Which message appears then?' } },
      { lines: { title: 'Who does what', lang: 'text', rows: [
        ['post', 'Knows the network. Turns a bad answer into an error with a status.'],
        ['saveOrder', 'Knows what it was about. Adds the number of the order.'],
        ['onSave', 'Knows the user. Reports, and shows a message.']
      ] } }
    ],
    mistakes: [
      { wrong: '`return load()` in a `try`.', right: '`return await load()`.' },
      { wrong: '`return` in a `finally`.', right: 'Only clear up there.' },
      { wrong: '`forEach` with an async function.', right: '`for … of` with `await`, or `Promise.all(list.map(…))`.' },
      { wrong: '`new Error(\'Failed: \' + error.message)`', right: '`{ cause: error }`' },
      { wrong: '"The error boundary catches it."', right: 'Not in handlers and timers.' }
    ],
    say: [
      'In async code an error disappears in five places: `return` without `await` in a `try`, `return` in a `finally`, an empty `catch`, `forEach` with async, and calls nobody waits for.',
      'When I pass an error on, I say what I wanted to do and put the original in as `cause`. So nothing is lost.',
      'In React a boundary only sees drawing. I handle errors in handlers myself, so that the form remains.',
      'And at the bottom there are two nets, `error` and `unhandledrejection`, with a request id that is also in the server log.'
    ],
    follow: [
      ['Should every function catch errors?', 'No. Only where I can add something, change something, or tell the user something. Everywhere else I let them pass.'],
      ['Why does Chrome keep the way across `await`, but not across `then`?', 'With `await` the function continues later, so the engine knows it and who is waiting for it. With `then` it only has a loose function.'],
      ['How do you find swallowed errors in old code?', 'With lint rules: `no-floating-promises`, `no-unsafe-finally`, `no-empty`. They find most of them within minutes.'],
      ['What belongs in an error report?', 'Message, stack trace, the chain of causes, version, page, request id. No personal data.'],
      ['How does the page know whether "Try again" makes sense?', 'By the kind of the error and its status, for example a `NetworkError` with 500 or more. I never compare the message text.']
    ],
    quiz: [
      ['Why does `catch` not run with `try { return load(); }`?', 'The promise has already left the `try`.'],
      ['What does `return` in `finally` do?', 'It replaces the result, even an error.'],
      ['What is `cause` for?', 'It keeps the original error inside the new one.'],
      ['Does an error boundary see errors in `onClick`?', 'No.'],
      ['Which two events catch the rest?', '`error` and `unhandledrejection`.'],
      ['How do you get all errors of several uploads?', '`allSettled` and an `AggregateError`.'],
      ['Why an error class of your own?', 'So that code can ask for the kind with `instanceof`, and does not have to compare texts.']
    ],
    takeaways: [
      'Write `await`, and `return await` in a `try`.',
      'No promise without someone who waits.',
      'Pass on with `cause`.',
      'Handlers tell the user, nets tell you.'
    ],
    figures: [
      {
        id: 'way', viewBox: '0 0 360 210', title: 'The way of an error',
        desc: 'request throws, saveOrder adds, onSave shows. What nobody catches falls into the net below.',
        caption: 'Each level does only what it can do. The net at the bottom is for the rest.',
        svg: `${B(110, 6, 150, 42, 'f-green', 'onSave', 'tells the user')}${A('M185 74 V52')}${B(110, 76, 150, 42, 'f-blue', 'saveOrder', 'adds: order 17')}${A('M185 144 V122')}${B(110, 146, 150, 42, 'f-red', 'request', 'answer 503')}${B(276, 76, 78, 42, 'f-grey d-dash', 'no catch')}${A('M315 118 V146')}${B(276, 150, 78, 38, 'f-yellow', 'net')}`
      }
    ],
    steppers: [
      {
        id: 'ret', viewBox: '0 0 360 160', title: 'return with and without await',
        desc: 'Without await: promise leaves try, fails later outside. With await: fails inside try, catch runs.',
        svg: frames([[0, 1, 'Without await: the promise is handed out at once. The try is over.'], [0, 2, 'Then it fails, outside. The catch is no longer there.'], [1, 1, 'With await: the function waits inside the try.'], [1, 2, 'Now it fails, and the catch runs.']].map(([w, n, t]) => [t, `${B(16, 30, 170, 76, 'f-grey d-dash', '')}${T(28, 24, 'try', 'd-dim d-small')}${B(w ? 36 : 226, 48, 118, 42, n === 1 ? 'f-blue' : 'f-red', n === 1 ? 'promise' : 'error')}${!w ? A('M150 68 H222') : ''}${T(180, 136, w ? (n === 2 ? 'catch runs' : 'return await load()') : (n === 2 ? 'catch does not run' : 'return load()'), 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Which gap is it?',
        intro: 'Read the line and choose what happens to the error.',
        markup: `<div class="demo-stage"><code class="wg-q"></code></div><div class="demo-controls"><button type="button" data-a="0">Caught here</button><button type="button" data-a="1">Goes to the caller</button><button type="button" data-a="2">Disappears here</button><button type="button" class="wg-n">Next</button></div><p class="demo-readout wg-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['Caught here', 'Goes to the caller', 'Disappears here']; const Q = [['try { return save(); } catch { warn(); }', 1, 'Only await would keep it in the try.'], ['try { await save(); } catch { warn(); }', 0, 'This is how it should be.'], ['try { await save(); } finally { busy = false; }', 1, 'finally clears up, and the error goes on. That is fine.'], ['try { await save(); } finally { return null; }', 2, 'The return covers up the error.'], ['orders.forEach(async o => await save(o));', 2, 'forEach ignores the promises. It ends up in the net at best.'], ['await Promise.all(orders.map(save));', 1, 'The first error arrives at anyone who is waiting.']]; let at = 0;
          function draw() { G.put($('.wg-q'), Q[at][0]); G.put($('.wg-r'), 'Line ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wg-r'), (+b.dataset.a === a ? 'Right. ' : N[a] + '. ') + w); });
          $('.wg-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: '"Goes to the caller" is often exactly right. Only "disappears" is never right.'
      }
    ],
    prereqs: [['predict-event-loop-output', 'which code runs when'], ['async-await-waterfalls', 'waiting one after the other or at the same time']],
    related: ['promise-internals', 'cancellation-abort-backpressure', 'async-await-waterfalls', 'find-memory-leak', 'typed-event-emitter'],
    staff: [
      'Define a small error taxonomy at the API layer so the UI branches on types, not message text.',
      'Separate expected errors (show and count) from unexpected ones (report with the full chain).',
      'Decide in one `report()` helper what may leave the browser, and rate-limit identical reports.',
      'Keep lint rules for floating promises, async `forEach` and unsafe `finally`, and watch the share of generic messages.'
    ],
    sources: [
      ['MDN: Error.prototype.cause', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error/cause'],
      ['MDN: AggregateError', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AggregateError'],
      ['V8: Stack trace API', 'https://v8.dev/docs/stack-trace-api'],
      ['React docs: Catching rendering errors with an error boundary', 'https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary'],
      ['React docs: createRoot error options', 'https://react.dev/reference/react-dom/client/createRoot#parameters'],
      ['MDN: Window unhandledrejection event', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/unhandledrejection_event'],
      ['ESLint: no-unsafe-finally', 'https://eslint.org/docs/latest/rules/no-unsafe-finally'],
      ['typescript-eslint: no-floating-promises', 'https://typescript-eslint.io/rules/no-floating-promises/']
    ],
    portal: {
      good: ['V8 keeps async callers in the stack across `await` only. `try { return p }`, `return` in `finally`, an empty `catch`, `forEach(async)` and floating promises swallow or replace errors.', 'Wrap with `{ cause }`, group with `AggregateError`, turn thrown non-errors into errors. A boundary catches drawing, `use()` and transitions only. Two nets: `error` and `unhandledrejection`, with a request id that the server logs as well.'],
      code: { lang: 'js', tags: ['javascript', 'async', 'errors', 'observability'], src: "async function saveOrder(order) {\n  try {\n    return await post('/orders', order);              // await, or the catch never runs\n  } catch (error) {\n    throw new Error(`Order ${order.id} could not be saved`, { cause: error });\n  }\n}\nasync function uploadAll(names) {\n  const results = await Promise.allSettled(names.map(upload));\n  const failed = results.filter(r => r.status === 'rejected').map(r => r.reason);\n  if (failed.length) throw new AggregateError(failed, `${failed.length} of ${names.length} failed`);\n}\naddEventListener('error', e => report(e.error));\naddEventListener('unhandledrejection', e => report(e.reason));" }
    }
  });
})();
