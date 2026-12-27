(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('async-js', {
    schema: 3,
    id: 'async-js',
    track: 'web',
    order: 10,
    level: 'Easy',
    title: 'Asynchronous JavaScript: callbacks, promises, async/await and fetch',
    concepts: ['async', 'promises', 'fetch', 'errors'],
    verified: '2026-12-24',
    goal: 'After this guide you can load data without blocking the page, use `async` and `await`, and handle errors in the right way.',
    ask: ['Why does JavaScript **not wait** for a slow answer, and what are **callbacks**?', 'What is a **promise**, and what do `then`, `catch` and `finally` do?', 'How do `async`/`await` and **error handling** work with `fetch`?', 'What is the difference between running requests **one after another** and **at the same time**, and what is a **microtask**?'],
    plain: 'How do I work with something that takes time, such as data from a server?',
    start: {
      know: 'You know functions, objects and arrays, and you have seen a callback, for example with `addEventListener`.',
      need: 'Watch the **order** of the output lines in this guide. The order is what asynchronous code is about.'
    },
    words: [
      ['Synchronous', 'One line after the other. The next line waits for the one before.'], ['Asynchronous', 'Something is started now, and its result comes later.'], ['Callback', 'A function that is called later, when the result is there.'], ['Promise', 'An object for a result that comes later.'], ['async function', 'A function in which you may use `await`.'], ['await', 'Wait here for the result of a promise.'], ['Request', 'A question to a server.'], ['Status code', 'A number that says how the request ended.'], ['Microtask', 'A small job that runs directly after the current code.']
    ],
    big: [
      'Your code runs on one **thread**. That means: it does only one thing at a time. The same thread also draws the page and reacts to clicks. If your code waited two seconds for a server, the whole page would be frozen for two seconds.',
      'So JavaScript does not wait. It starts the slow work, goes on with the next line, and comes back when the result is there:',
      { figure: 'block' },
      'There are three ways to say what should happen with the result: callbacks, promises, and `async`/`await`. Each one was invented to make the one before easier to read.'
    ],
    lesson: [
      {
        title: 'Later, not now',
        body: [
          { word: ['Synchronous', 'The normal case. Line 2 starts when line 1 is finished.'] },
          { word: ['Asynchronous', 'The work is only started. The program goes on at once.'] },
          'The simplest example is `setTimeout`. It runs a function after some time:',
          { lines: { lang: 'js', rows: [
            ["console.log('1');", 'Runs first.'],
            ['setTimeout(() => {', 'Starts a timer. The function in it is a callback. It does not run now.'],
            ["  console.log('2');", 'Runs when the time is over.'],
            ['}, 1000);', 'The time in milliseconds. 1000 is one second.'],
            ["console.log('3');", 'Runs directly after the start of the timer.']
          ] } },
          { word: ['Callback', 'You give a function away, and it is called later.'] },
          { play: { id: 'timeout', wait: 1200, title: 'Try it', task: 'In which order do the numbers appear? Then change 1000 to 0. Does the order change?', js: "console.log('1');\n\nsetTimeout(() => {\n  console.log('2');\n}, 1000);\n\nconsole.log('3');", solution: "console.log('1');\n\nsetTimeout(() => {\n  console.log('2');\n}, 0);\n\nconsole.log('3');" } },
          { think: { q: 'Even with 0 milliseconds, the 2 comes last. Why?', a: 'A callback has to wait until the current code is completely finished. Only then does JavaScript have time for it.' } }
        ]
      },
      {
        title: 'Promises',
        body: [
          'With many callbacks inside each other, code becomes hard to read. So JavaScript has an object for a result that is not there yet.',
          { word: ['Promise', 'It has one of three states: **pending** (still running), **fulfilled** (there is a result) or **rejected** (there is an error).'] },
          { figure: 'states' },
          'It can change only once. After that, the state stays the same.',
          { lines: { lang: 'js', rows: [
            ['loadUser()', 'Starts the work and gives you a promise at once.'],
            ['  .then(user => console.log(user))', 'If it worked: run this with the result.'],
            ['  .catch(error => console.log(error))', 'If there was an error: run this.'],
            ["  .finally(() => console.log('done'));", 'Runs in both cases.']
          ] } },
          'In this guide, the function `loadUser` only pretends to load something. It waits for half a second and then gives a result. You do not have to understand its first lines yet.',
          { play: { id: 'then', wait: 700, title: 'Try it', task: 'Run it. Then change `true` to `false`, so that the loading fails.', js: "const works = true;\n\nfunction loadUser() {\n  return new Promise((resolve, reject) => {\n    setTimeout(() => {\n      if (works) resolve({ name: 'Asha' });\n      else reject(new Error('No connection'));\n    }, 500);\n  });\n}\n\nloadUser()\n  .then(user => console.log('Result:', user.name))\n  .catch(error => console.log('Error:', error.message))\n  .finally(() => console.log('done'));\n\nconsole.log('The page still works.');", solution: "const works = false;\n\nfunction loadUser() {\n  return new Promise((resolve, reject) => {\n    setTimeout(() => {\n      if (works) resolve({ name: 'Asha' });\n      else reject(new Error('No connection'));\n    }, 500);\n  });\n}\n\nloadUser()\n  .then(user => console.log('Result:', user.name))\n  .catch(error => console.log('Error:', error.message))\n  .finally(() => console.log('done'));\n\nconsole.log('The page still works.');" } },
          { think: { q: 'Why does "The page still works." appear first?', a: '`loadUser()` only starts the work. The function in `then` runs half a second later. Until then, the program goes on.' } }
        ]
      },
      {
        title: 'async and await',
        body: [
          'With `await`, asynchronous code looks like normal code. Today you will write nearly everything this way.',
          { word: ['async function', 'You write `async` before the function. It always returns a promise.'] },
          { word: ['await', 'The **function** stops here until the promise has a result. The page does not stop.'] },
          { lines: { lang: 'js', rows: [
            ['async function show() {', 'Only here inside may you use `await`.'],
            ['  const user = await loadUser();', 'Wait for the result. `user` is the object, not the promise.'],
            ['  console.log(user.name);', 'Runs when the user is loaded.'],
            ['}', 'The end of the function.'],
            ['show();', 'Starts it.']
          ] } },
          { play: { id: 'await', wait: 700, title: 'Try it', task: 'Guess the order. Then remove the word `await` and look at the output.', js: "const loadUser = () => new Promise(resolve => setTimeout(() => resolve({ name: 'Asha' }), 500));\n\nasync function show() {\n  console.log('Loading…');\n  const user = await loadUser();\n  console.log(user.name);\n}\n\nshow();\nconsole.log('After show()');" } },
          { think: { q: 'Without `await`, the output is `undefined`. Why?', a: 'Then `user` is the promise itself. A promise has no property `name`. A forgotten `await` is the most common mistake with asynchronous code.' } }
        ]
      },
      {
        title: 'Handling errors',
        body: [
          'A server can be offline, and a phone can lose its connection. So an error is a normal case here. With `await`, you use `try` and `catch`:',
          { lines: { lang: 'js', rows: [
            ['try {', 'Try to run this block.'],
            ['  const user = await loadUser();', 'If the promise is rejected, JavaScript jumps to `catch`.'],
            ['  show(user);', 'Runs only when there was no error.'],
            ['} catch (error) {', 'The error arrives here.'],
            ["  showMessage('Could not load the user.');", 'Tell the user what happened.'],
            ['} finally {', 'Runs in both cases.'],
            ['  hideSpinner();', 'For example: remove the loading sign.'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'try', wait: 700, title: 'Try it', task: 'The loading fails. Change the code so that the user sees the text "Please try again."', js: "const loadUser = () => new Promise((resolve, reject) => setTimeout(() => reject(new Error('No connection')), 500));\n\nasync function show() {\n  try {\n    const user = await loadUser();\n    console.log(user.name);\n  } catch (error) {\n    console.log('Error:', error.message);\n  } finally {\n    console.log('done');\n  }\n}\n\nshow();", solution: "const loadUser = () => new Promise((resolve, reject) => setTimeout(() => reject(new Error('No connection')), 500));\n\nasync function show() {\n  try {\n    const user = await loadUser();\n    console.log(user.name);\n  } catch (error) {\n    console.log('Please try again.');\n  } finally {\n    console.log('done');\n  }\n}\n\nshow();" } },
          { think: { q: 'Why does `console.log(user.name)` not run?', a: 'The error happened in the line before. JavaScript leaves the `try` block at once and goes to `catch`.' } }
        ]
      },
      {
        title: 'Loading data with fetch',
        body: [
          { word: ['Request', 'Your page asks a server for something. The browser has the function `fetch` for this.'] },
          { word: ['Status code', '200 means: all right. 404 means: not found. 500 means: an error on the server.'] },
          { lines: { lang: 'js', rows: [
            ["const response = await fetch('/api/user');", 'Sends the request. `response` has the status and the headers.'],
            ['if (!response.ok) {', '`ok` is true for the status codes from 200 to 299.'],
            ["  throw new Error('Status ' + response.status);", 'Creates an error, so that the program goes to `catch`.'],
            ['}', 'The end of the check.'],
            ['const user = await response.json();', 'Reads the body and turns the JSON text into an object. This takes time too, so it needs `await`.']
          ] } },
          { callout: { kind: 'warn', title: 'fetch does not fail at 404', paras: ['`fetch` is rejected only when **no** answer arrives. An answer with 404 or 500 is an answer for `fetch`, so there is no error. That is why you must check `response.ok` yourself.'] } },
          { demo: 0 },
          { think: { q: 'Why are there two `await`s, one for `fetch` and one for `json()`?', a: 'The status arrives first, and the body can come much later. The first `await` waits for the start of the answer, and the second one for all the data.' } }
        ]
      },
      {
        title: 'One after another, or at the same time',
        body: [
          'You need two things: the user and the news. Each takes half a second. Compare:',
          { lines: { title: 'One after another: 1 second', lang: 'js', rows: [
            ['const user = await loadUser();', 'Waits for half a second.'],
            ['const news = await loadNews();', 'Starts only now, and waits for half a second more.']
          ] } },
          { lines: { title: 'At the same time: half a second', lang: 'js', rows: [
            ['const [user, news] = await Promise.all([', 'Waits until all promises in the list are fulfilled.'],
            ['  loadUser(),', 'Starts at once.'],
            ['  loadNews()', 'Starts at once too.'],
            [']);', 'The results come in the same order as in the list.']
          ] } },
          { figure: 'parallel' },
          { play: { id: 'all', wait: 1200, title: 'Try it', task: 'Look at the time. Then load both at the same time with `Promise.all`.', js: "const load = name => new Promise(resolve => setTimeout(() => resolve(name), 500));\n\nasync function run() {\n  const start = Date.now();\n\n  const user = await load('user');\n  const news = await load('news');\n\n  console.log(user, news);\n  console.log('about', Math.round((Date.now() - start) / 100) * 100, 'ms');\n}\n\nrun();", solution: "const load = name => new Promise(resolve => setTimeout(() => resolve(name), 500));\n\nasync function run() {\n  const start = Date.now();\n\n  const [user, news] = await Promise.all([load('user'), load('news')]);\n\n  console.log(user, news);\n  console.log('about', Math.round((Date.now() - start) / 100) * 100, 'ms');\n}\n\nrun();" } },
          'With `Promise.all`, **one** error is enough and you get no result at all. If you want to show the parts that worked, use `Promise.allSettled`. It waits for all of them and tells you for each one how it ended.',
          { think: { q: 'First you load a user, and then the orders of this user. Can you do both at the same time?', a: 'No. You need the id of the user for the second request. Only work that does not depend on each other can run at the same time.' } }
        ]
      },
      {
        title: 'In which order does it run?',
        body: [
          'This question is popular in interviews. Guess the order before you run it:',
          { play: { id: 'order', title: 'Try it', task: 'Write down your order first.', js: "console.log('A');\n\nsetTimeout(() => console.log('B'), 0);\n\nPromise.resolve().then(() => console.log('C'));\n\nconsole.log('D');" } },
          'The rule has three parts:',
          { ordered: ['First, all the current code runs to its end: A and D.', 'Then come **all microtasks**: C.', 'Then comes the next task, for example a timer: B.'] },
          { word: ['Microtask', 'The function in a `then`, and the code after an `await`. It runs before the next timer or click.'] },
          { figure: 'order' },
          { think: { q: 'A click and a finished promise are both waiting. Which one comes first?', a: 'The code of the promise, because it is a microtask. The click is a task, and it comes after all microtasks.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A time limit', body: [
        '`fetch` has no time limit of its own that you can rely on. Give it one:',
        { code: { label: 'after 5 seconds, stop', lang: 'js', src: "const response = await fetch('/api/user', {\n  signal: AbortSignal.timeout(5000)\n});" } },
        'After 5 seconds the promise is rejected with a `TimeoutError`, and you can show a message.'
      ] },
      { title: 'The wrong answer arrives last', body: [
        'A user types "re" and then "react" into a search field. If the answer for "re" is slower, it arrives last and replaces the right result. So stop the old request before you start a new one, with an `AbortController`.'
      ] },
      { title: 'await in a loop', body: [
        '`forEach` does not wait for `await`. Use `for…of` if the steps must run one after another. Use `Promise.all(list.map(load))` if they can run at the same time.'
      ] },
      { title: 'return await inside try', body: [
        'If you write `try { return load(); } catch …`, the error is **not** caught here. The function has already ended when the promise is rejected. Inside a `try`, write `return await load();`.'
      ] }
    ],
    walk: [
      'This is how a complete function for loading data looks. You can use it as a pattern.',
      { code: { label: 'load-user.js', lang: 'js', src: "async function getJson(url) {\n  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });\n  if (!response.ok) {\n    throw new Error(`Status ${response.status}`);\n  }\n  return response.json();\n}\n\nasync function showUser() {\n  output.textContent = 'Loading…';\n  try {\n    const user = await getJson('/api/user');\n    output.textContent = user.name;\n  } catch (error) {\n    output.textContent = 'Could not load the user. Please try again.';\n    console.error(error);\n  }\n}", notes: [
        '**`getJson`** does the general work: send, check the status, read the data. You can use it for every address.',
        '**`showUser`** handles the three things a user can see: loading, the result, and an error.',
        '**The user** gets a friendly text. The exact error goes to the console, for you.'
      ] } },
      { play: { id: 'own', wait: 700, title: 'Write it yourself', task: 'Load all three names at the same time and show them in one array. Tip: `Promise.all` takes an array of promises, and `map` makes one.', js: "const load = id => new Promise(resolve => setTimeout(() => resolve('user ' + id), 300));\nconst ids = [1, 2, 3];\n\nasync function run() {\n  // your code\n}\n\nrun();", solution: "const load = id => new Promise(resolve => setTimeout(() => resolve('user ' + id), 300));\nconst ids = [1, 2, 3];\n\nasync function run() {\n  const names = await Promise.all(ids.map(id => load(id)));\n  console.log(names);\n}\n\nrun();" } }
    ],
    mistakes: [
      { wrong: '`const user = loadUser();`', right: '`const user = await loadUser();`. Without `await` you have the promise and not the user.' },
      { wrong: '`fetch` did not fail, so everything is fine.', right: 'A 404 does not count as an error for `fetch`. Check `response.ok`.' },
      { wrong: '`await` freezes the page.', right: 'Only this function waits. The page and all other code go on.' },
      { wrong: 'Writing `await` in front of every request, one below the other.', right: 'If they do not depend on each other, use `Promise.all`.' },
      { wrong: 'No `catch` and no `try`.', right: 'The user sees nothing, and only the console reports an "unhandled rejection". Handle the error in every case.' }
    ],
    say: [
      'JavaScript runs my code on one thread, so slow work must not block it. I start the work and say what should happen later. A promise stands for the result. It is pending first, and then fulfilled or rejected, only once.',
      'With async and await I write it like normal code. await pauses only that function and not the page. I catch errors with try and catch. With fetch I also check response.ok, because a 404 does not reject the promise.',
      'Requests that do not depend on each other I start together with Promise.all. For the order: first the current code, then all microtasks such as promises, then the next task such as a timer.'
    ],
    follow: [
      ['What happens when a rejected promise has no handler?', 'The browser reports an unhandled rejection in the console. The code after it does not run, and the user sees nothing.'],
      ['Is `await` faster than `then`?', 'No. It is the same mechanism in another form. What makes code faster is starting independent requests together.'],
      ['What are `Promise.race` and `Promise.any`?', '`race` takes the first promise that ends, also when it ends with an error. `any` takes the first one that is **fulfilled**.'],
      ['Can you use `await` outside a function?', 'Yes, at the top level of a module. In a normal script you cannot.']
    ],
    quiz: [
      ['Which three states does a promise have?', 'Pending, fulfilled and rejected.'],
      ['What does an `async` function return?', 'Always a promise.'],
      ['A server answers with 500. Does `await fetch(url)` throw an error?', 'No. `response.ok` is false, and you have to check it.'],
      ['Three independent requests take 1 second each. How long do they take with `Promise.all`?', 'About 1 second.'],
      ['What comes first: `setTimeout(f, 0)` or `Promise.resolve().then(f)`?', 'The promise, because it is a microtask.'],
      ['What is the difference between `Promise.all` and `Promise.allSettled`?', '`all` fails as soon as one promise fails. `allSettled` waits for all and reports each result.']
    ],
    takeaways: [
      'JavaScript starts slow work and goes on. The result comes later.',
      'A promise is pending, then fulfilled or rejected, only once.',
      '`await` pauses the function, not the page.',
      'Handle errors with `try` and `catch`.',
      'With `fetch`, always check `response.ok`.',
      'Start independent requests together with `Promise.all`.',
      'Order: current code, microtasks, next task.'
    ],
    figures: [
      {
        id: 'block', viewBox: '0 0 360 190', title: 'JavaScript does not wait',
        desc: 'Two time lines. If the code waited, the page would be frozen during the request. In reality the request runs next to the code, and the page goes on working.',
        caption: 'The request runs outside your code. When it is finished, your code gets the result.',
        svg: `${T(10, 22, 'If it waited:', 'd-text')}${B(10, 32, 70, 40, 'f-blue', 'start')}${B(84, 32, 186, 40, 'f-red', 'page is frozen')}${B(274, 32, 76, 40, 'f-green', 'result')}${T(10, 108, 'What really happens:', 'd-text')}${B(10, 118, 70, 32, 'f-blue', 'start')}${B(84, 118, 186, 32, 'f-grey', 'clicks still work')}${B(274, 118, 76, 32, 'f-green', 'result')}${B(84, 154, 186, 30, 'f-yellow', 'request')}`
      },
      {
        id: 'states', viewBox: '0 0 360 160', title: 'The states of a promise',
        desc: 'Pending on the left. An arrow leads to fulfilled, another one to rejected.',
        caption: 'then gets the result, and catch gets the error.',
        svg: `${B(10, 52, 116, 56, 'f-yellow', 'pending')}${B(214, 10, 136, 56, 'f-green', 'fulfilled', 'then')}${B(214, 94, 136, 56, 'f-red', 'rejected', 'catch')}${A('M130 70 L208 40')}${A('M130 90 L208 120')}`
      },
      {
        id: 'parallel', viewBox: '0 0 360 200', title: 'One after another, or together',
        desc: 'Above, user and news one after the other, together 1 second. Below, user and news at the same time, together half a second.',
        caption: 'Together is only possible when the second request does not need the result of the first.',
        svg: `${T(10, 22, 'one await after the other', 'd-text')}${B(10, 32, 168, 34, 'f-blue', 'user')}${B(182, 32, 168, 34, 'f-green', 'news')}${T(350, 86, '1 s', 'd-bold d-end')}${T(10, 116, 'Promise.all', 'd-text')}${B(10, 126, 168, 30, 'f-blue', 'user')}${B(10, 160, 168, 30, 'f-green', 'news')}${T(190, 164, '0.5 s', 'd-bold')}`
      },
      {
        id: 'order', viewBox: '0 0 360 100', title: 'What runs when',
        desc: 'Three boxes from left to right: the current code with A and D, then the microtasks with C, then the next task with B.',
        caption: 'All microtasks come before the next task.',
        svg: `${B(6, 20, 104, 60, 'f-blue', 'code', 'A, D')}${B(128, 20, 104, 60, 'f-purple', 'microtasks', 'C')}${B(250, 20, 104, 60, 'f-grey', 'next task', 'B')}${A('M112 50 H124')}${A('M234 50 H246')}`
      }
    ],
    demos: [
      {
        title: 'What does fetch do with this answer?',
        intro: 'Choose what the server does, and whether your code checks `response.ok`.',
        markup: `<div class="demo-controls"><label>The server <select class="fe-s"><option value="200">answers with 200</option><option value="404">answers with 404</option><option value="0">does not answer (offline)</option></select></label><label><input type="checkbox" class="fe-c"> Code checks response.ok</label></div><div class="demo-stage"><p>The promise from fetch is <b class="fe-p"></b></p><p>The user sees: <b class="fe-u"></b></p></div><p class="demo-readout fe-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const s = $('.fe-s').value, c = $('.fe-c').checked;
            G.put($('.fe-p'), s === '0' ? 'rejected' : 'fulfilled');
            G.put($('.fe-u'), s === '200' ? 'the data' : s === '0' || c ? 'an error message' : 'a broken page');
            G.put($('.fe-r'), s === '200' ? 'Everything is fine, with or without the check.' : s === '0' ? 'No answer at all. Only now does fetch itself fail, and catch gets the error.' : c ? 'The code sees that ok is false and throws an error. catch can show a message.' : 'fetch did not fail, so the code goes on. It treats the error page as data. This is the trap.');
          }
          for (const s of ['.fe-s', '.fe-c']) $(s).addEventListener('change', draw); draw();
        },
        read: 'Try 404 with and without the check. That one line makes the difference.'
      }
    ],
    prereqs: [['js-basics', 'functions and variables'], ['js-objects-arrays', 'objects, arrays and callbacks'], ['dom-events', 'code that runs later, after an event']],
    related: ['dom-events', 'devtools', 'event-loop', 'promise-combinators', 'async-await-waterfalls'],
    staff: [
      'Cancel old requests, so that a late answer cannot overwrite a newer one.',
      'Retry only errors that can go away, and never blindly a request that changes data.',
      'Limit how many requests run at once.',
      'Design loading, data, empty and error states for every request.'
    ],
    sources: [
      ['MDN: Window: fetch()', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch'],
      ['MDN: Promise', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise'],
      ['MDN: await', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await'],
      ['MDN: AbortSignal.timeout()', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static'],
      ['MDN: Using microtasks', 'https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide'],
      ['web.dev status: AbortSignal.timeout()', 'https://webstatus.dev/features/abortsignal-timeout']
    ],
    portal: {
      good: ['JavaScript does not block: slow work returns a promise, and `await` pauses only that function. Check `response.ok`, because `fetch` does not reject on 404.', 'Start independent requests together with `Promise.all` or `allSettled`, give them a time limit, and remember that microtasks run before the next task.'],
      code: { lang: 'js', tags: ['async', 'promises', 'fetch', 'errors'], src: "async function getJson(url) {\n  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });\n  if (!response.ok) throw new Error(`Status ${response.status}`);\n  return response.json();\n}\n\nconst [user, news] = await Promise.all([getJson('/api/user'), getJson('/api/news')]);" }
    }
  });
})();
