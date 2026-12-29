(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('debounce', {
    schema: 3,
    id: 'debounce',
    track: 'vanilla',
    order: 1,
    level: 'Easy',
    title: 'Implement debounce',
    concepts: ['async', 'performance', 'closures'],
    verified: '2026-12-29',
    goal: 'After this guide you can write `debounce` from an empty file, explain every line of it, and answer the usual follow-up questions.',
    ask: ['Write `debounce` from scratch, and explain what each line does.', 'How do you pass **`this` and the arguments** on to `fn`?', 'How would you add **`cancel`**, **`flush`**, the **leading** and **trailing** edge, and **`maxWait`**?', 'How is debounce different from **throttle**, and what does debounce **not** solve?'],
    plain: 'A function is called very often in a short time. How do I run it only once, when it gets quiet again?',
    start: {
      know: 'You know `setTimeout` and what a closure is.',
      need: 'This is one of the most frequent coding questions. Do not learn it by heart. Build it step by step, and at the end you can write it without help.'
    },
    words: [
      ['Debounce', 'Wait until the calls have stopped, and then run once.'], ['Timer', 'A function that is planned for later with `setTimeout`.'], ['Wait time', 'How long it must be quiet.'], ['Rest parameters', '`...args` collects all arguments in one array.'], ['cancel', 'Forget the planned call.'], ['flush', 'Run the planned call now.'], ['Leading edge', 'The beginning of a series of calls.'], ['Trailing edge', 'The end of a series of calls.'], ['Throttle', 'Run at most once in each period.'],
      ['maxWait', 'The longest time that a series of calls may delay the function.']
    ],
    big: [
      'A user types "react" into a search field. The event `input` fires five times. Without protection you send five requests, although only the last one matters.',
      '`debounce` takes your function and gives you a new one. You can call the new one as often as you like. It waits until nobody has called it for a while, for example 300 ms. Only then does it run your function, once:',
      { figure: 'line' },
      'The trick is a timer that is **started again at every call**. As long as new calls arrive, the time never runs out.'
    ],
    lesson: [
      {
        title: 'The idea with one timer',
        body: [
          { word: ['Debounce', '`debounce(fn, 300)` does not run anything. It returns a new function.'] },
          { word: ['Timer', '`setTimeout` returns a number. With this number, `clearTimeout` can cancel the plan.'] },
          { word: ['Wait time', 'For typing, 200 to 300 ms are usual.'] },
          { lines: { title: 'The first version', lang: 'js', rows: [
            ['function debounce(fn, wait) {', 'Gets the function and the time.'],
            ['  let timer;', 'The memory between the calls. This is a closure.'],
            ['  return () => {', 'The new function. It is called very often.'],
            ['    clearTimeout(timer);', 'Cancel the old plan. At the first call there is none, and that is fine.'],
            ['    timer = setTimeout(fn, wait);', 'Make a new plan.'],
            ['  };', 'The end of the new function.'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'first', wait: 500, title: 'Try it', task: 'Guess how often "run" appears. Then change the wait time to 50.', js: "function debounce(fn, wait) {\n  let timer;\n  return () => {\n    clearTimeout(timer);\n    timer = setTimeout(fn, wait);\n  };\n}\n\nconst go = debounce(() => console.log('run'), 200);\n\ngo();\ngo();\ngo();\nconsole.log('called three times');" } },
          { think: { q: 'Why does `timer` stand outside of the returned function?', a: 'It must survive from one call to the next. If it stood inside, every call would have a new, empty `timer`, and nothing would ever be cancelled.' } }
        ]
      },
      {
        title: 'Passing on the arguments',
        body: [
          'The search needs the text. So the new function must pass on what it gets:',
          { word: ['Rest parameters', 'In the brackets of a function, `...args` collects. At a call, `fn(...args)` hands them out again.'] },
          { lines: { lang: 'js', rows: [
            ['return function (...args) {', 'A normal function, so that it has its own `this`.'],
            ['  clearTimeout(timer);', 'As before.'],
            ['  timer = setTimeout(() => {', 'An arrow function: it takes `this` from the line above.'],
            ['    fn.apply(this, args);', 'Runs `fn` with the right `this` and all arguments.'],
            ['  }, wait);', 'After the wait time.'],
            ['};', 'The end.']
          ] } },
          'Why not write `return (...args) => …`? An arrow function has no `this` of its own. If somebody uses the new function as a method of an object, `this` would be wrong. This is a popular question.',
          { play: { id: 'args', wait: 500, title: 'Try it', task: 'Which text does the search get? Run it, and explain why the others are lost.', js: "function debounce(fn, wait) {\n  let timer;\n  return function (...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() => {\n      fn.apply(this, args);\n    }, wait);\n  };\n}\n\nconst search = debounce(text => console.log('search:', text), 200);\n\nsearch('r');\nsearch('re');\nsearch('react');" } },
          { think: { q: 'What does the new function return?', a: '`undefined`. The result of `fn` does not exist yet at this time. It comes only after the wait time.' } }
        ]
      },
      {
        title: 'Try it with a real field',
        body: [
          { demo: 0 },
          'Type quickly, and then slowly. When your pauses are longer than the wait time, more searches are sent.',
          { think: { q: 'What is the disadvantage of a long wait time?', a: 'The user waits longer for the result. 1000 ms saves many requests, but it feels slow. So choose the time for the user and not only for the server.' } }
        ]
      },
      {
        title: 'cancel and flush',
        body: [
          'Often the interviewer asks for more. Two functions are useful:',
          { word: ['cancel', 'The user closes the page or empties the field. The planned search should not happen any more.'] },
          { word: ['flush', 'The user presses Enter. Do not wait, search now.'] },
          { lines: { title: 'Added to the new function', lang: 'js', rows: [
            ['function debounced(...args) { … }', 'Now the new function has a name, so that you can attach something to it.'],
            ['debounced.cancel = () => {', 'A function is an object too. It can have properties.'],
            ['  clearTimeout(timer);', 'Cancel the plan.'],
            ['  timer = undefined;', 'Remember: nothing is planned.'],
            ['};', 'The end.'],
            ['return debounced;', 'Return the function with its additions.']
          ] } },
          'For `flush` you must also remember the last arguments. You see the complete version in the section with the complete example.',
          { think: { q: 'A component disappears from the page, but its debounced function still has a plan. What can go wrong?', a: 'It runs later and wants to change something that no longer exists. So call `cancel()` when you clean up.' } }
        ]
      },
      {
        title: 'At the beginning or at the end?',
        body: [
          { word: ['Trailing edge', 'The normal case: run at the end, after the pause.'] },
          { word: ['Leading edge', 'Run at once at the first call, and then ignore all others until there is a pause.'] },
          { figure: 'edges' },
          'Search needs the end, because only then is the text complete. A button "Send" needs the beginning: the user wants a reaction at once, and a double click should not send twice.',
          { word: ['Throttle', 'Something different: the function runs **regularly**, for example every 100 ms, as long as calls arrive.'] },
          { table: { title: 'Debounce or throttle?', head: ['Situation', 'Choose', 'Why'], rows: [['Search while typing', 'debounce', 'Only the finished text counts'], ['Saving a text automatically', 'debounce', 'Save after a pause'], ['Showing the scroll position', 'throttle', 'It should move along during the scrolling'], ['Dragging something', 'throttle', 'Regular updates']] } },
          { think: { q: 'A user types without a pause for a minute. How often does debounce save the text?', a: 'Not once, until there is a pause. For this case, lodash has the option `maxWait`: after this time it runs at the latest.' } }
        ]
      },
      {
        title: 'Adding leading, trailing and maxWait',
        body: [
          'This is the usual second part of the interview. Do not begin with the code. Say first which cases there are:',
          { ordered: ['**The first call of a series.** With `leading`, run now.', '**Every further call.** Remember the arguments, and start the timer again.', '**The pause is over.** With `trailing`, run with the last arguments. But only if there was a call that has not run yet.'] },
          'The second half of the third point is the trap. With `leading` **and** `trailing`, a single call must not run twice. So we need a memory for "something is still open": `lastArgs`.',
          { word: ['maxWait', 'If calls keep coming without a pause, run after this time at the latest.'] },
          { play: { id: 'options', wait: 900, title: 'Try it', task: 'Predict each output first. Then set `maxWait: 150` in the second line of `save` and look at the difference.', js: "function debounce(fn, wait, { leading = false, trailing = true, maxWait } = {}) {\n  let timer;\n  let maxTimer;\n  let lastThis;\n  let lastArgs;\n\n  function run() {\n    const args = lastArgs;\n    lastArgs = undefined;\n    fn.apply(lastThis, args);\n  }\n\n  function finish() {\n    clearTimeout(timer);\n    clearTimeout(maxTimer);\n    timer = maxTimer = undefined;\n    if (trailing && lastArgs) run();\n    lastArgs = undefined;\n  }\n\n  return function (...args) {\n    const isFirst = timer === undefined;\n    lastThis = this;\n    lastArgs = args;\n    if (isFirst && leading) run();\n\n    clearTimeout(timer);\n    timer = setTimeout(finish, wait);\n    if (maxWait !== undefined && maxTimer === undefined) {\n      maxTimer = setTimeout(finish, maxWait);\n    }\n  };\n}\n\nconst click = debounce(n => console.log('click', n), 100, { leading: true, trailing: false });\nclick(1);\nclick(2);\n\nconst save = debounce(n => console.log('save', n), 100, {});\n[0, 60, 120, 180, 240].forEach(t => setTimeout(() => save(t), t));", solution: "function debounce(fn, wait, { leading = false, trailing = true, maxWait } = {}) {\n  let timer;\n  let maxTimer;\n  let lastThis;\n  let lastArgs;\n\n  function run() {\n    const args = lastArgs;\n    lastArgs = undefined;\n    fn.apply(lastThis, args);\n  }\n\n  function finish() {\n    clearTimeout(timer);\n    clearTimeout(maxTimer);\n    timer = maxTimer = undefined;\n    if (trailing && lastArgs) run();\n    lastArgs = undefined;\n  }\n\n  return function (...args) {\n    const isFirst = timer === undefined;\n    lastThis = this;\n    lastArgs = args;\n    if (isFirst && leading) run();\n\n    clearTimeout(timer);\n    timer = setTimeout(finish, wait);\n    if (maxWait !== undefined && maxTimer === undefined) {\n      maxTimer = setTimeout(finish, maxWait);\n    }\n  };\n}\n\nconst click = debounce(n => console.log('click', n), 100, { leading: true, trailing: false });\nclick(1);\nclick(2);\n\nconst save = debounce(n => console.log('save', n), 100, { maxWait: 150 });\n[0, 60, 120, 180, 240].forEach(t => setTimeout(() => save(t), t));" } },
          '**Read it in three parts.** `run` calls your function and marks the call as done. `finish` ends a series. The returned function handles each call: remember, perhaps run at once, start the timer again.',
          '**Why is `maxTimer` not started again at each call?** That is exactly its purpose. It begins at the first call of a series and does not care about the others.',
          { think: { q: 'What happens with `{ leading: false, trailing: false }`?', a: 'The function never runs. That makes no sense, so a good version reports it as an error.' } }
        ]
      },
      {
        title: 'What debounce does not solve',
        body: [
          'Debounce makes fewer requests. But two problems are still there:',
          { ordered: ['**The order of the answers.** You search for "re" and later for "react". If the first answer is slower, it arrives last and replaces the right result. Cancel the old request with an `AbortController`.', '**One function for two fields.** They share the timer, so one cancels the other. Create one debounced function for each field.'] },
          'And one typical mistake: `debounce` is called **inside** the listener.',
          { lines: { lang: 'js', rows: [
            ["input.addEventListener('input', () => debounce(search, 300)());", '**Wrong.** Every event creates a new function with a new timer. All of them run.'],
            ['const later = debounce(search, 300);', '**Right.** Create it once,'],
            ["input.addEventListener('input', () => later(input.value));", 'and then only call it.']
          ] } },
          { think: { q: 'In React you write `const later = debounce(search, 300)` in the component. What happens?', a: 'At every render, a new function with a new timer is created. So the old one is never cancelled. You must keep it between the renders, for example with `useMemo` or `useRef`.' } }
        ]
      }
    ],
    deeper: [
      { title: 'maxWait', body: [
        'You remember the time of the first call in a series. At each new call you calculate how much time is left until `maxWait`, and take the smaller of the two values for the timer. So the function runs at the latest after this time, also without a pause.'
      ] },
      { title: 'What if wait is 0?', body: [
        'The function still runs later, after the current code. So several calls in the same piece of code become one. This is sometimes useful, but most people do not expect it.'
      ] },
      { title: 'Testing it', body: [
        'A test should not really wait for 300 ms. Test tools can replace the clock: with `vi.useFakeTimers()` and `vi.advanceTimersByTime(300)` in Vitest, the time passes at once.'
      ] },
      { title: 'Use a library or write it yourself?', body: [
        'In the interview you write it yourself. In a project, `debounce` from lodash is a good choice, because it is tested and has all the options. But for the simple case, eight lines of your own are enough.'
      ] }
    ],
    walk: [
      'The complete version with `cancel` and `flush`:',
      { code: { label: 'debounce.js', lang: 'js', src: "function debounce(fn, wait) {\n  let timer;\n  let lastThis;\n  let lastArgs;\n\n  function run() {\n    timer = undefined;\n    fn.apply(lastThis, lastArgs);\n  }\n\n  function debounced(...args) {\n    lastThis = this;\n    lastArgs = args;\n    clearTimeout(timer);\n    timer = setTimeout(run, wait);\n  }\n\n  debounced.cancel = () => {\n    clearTimeout(timer);\n    timer = undefined;\n  };\n\n  debounced.flush = () => {\n    if (timer === undefined) return;\n    clearTimeout(timer);\n    run();\n  };\n\n  return debounced;\n}", notes: [
        '**`lastThis` and `lastArgs`** remember the newest call, because `flush` needs them too.',
        '**`run`** first sets `timer` to `undefined`. So `flush` knows later that nothing is planned any more.',
        '**`flush`** does nothing when there is no plan. Otherwise your function would run twice.'
      ] } },
      { play: { id: 'own', wait: 700, title: 'Write it yourself', task: 'Write `debounce` without looking. The output should be `saved: abc`, exactly once.', js: "function debounce(fn, wait) {\n  // your code\n}\n\nconst save = debounce(text => console.log('saved:', text), 100);\n\nsave('a');\nsetTimeout(() => save('ab'), 50);\nsetTimeout(() => save('abc'), 100);", solution: "function debounce(fn, wait) {\n  let timer;\n  return function (...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn.apply(this, args), wait);\n  };\n}\n\nconst save = debounce(text => console.log('saved:', text), 100);\n\nsave('a');\nsetTimeout(() => save('ab'), 50);\nsetTimeout(() => save('abc'), 100);" } }
    ],
    mistakes: [
      { wrong: 'Creating `let timer` inside the returned function.', right: 'It must be outside, in the closure. Otherwise nothing is ever cancelled.' },
      { wrong: '`setTimeout(fn(...args), wait)`', right: 'This calls `fn` at once. Write `setTimeout(() => fn(...args), wait)`.' },
      { wrong: 'Calling `debounce` in the listener or in every render.', right: 'Create the function once, and use the same one each time.' },
      { wrong: 'Using debounce for scrolling effects.', right: 'Nothing would happen until the scrolling stops. Use throttle.' },
      { wrong: 'Debounce guarantees that the answers arrive in the right order.', right: 'It does not. Cancel the old request as well.' }
    ],
    say: [
      'debounce returns a new function that shares a timer in a closure. Each call cancels the old timer and starts a new one. So the original function runs only when there has been no call for the wait time.',
      'I return a normal function with rest parameters, and use an arrow function in the timer. So this and the arguments are passed on correctly with apply.',
      'Useful additions are cancel for cleaning up, flush for running at once, and the leading edge for buttons. For regular updates such as scrolling I use throttle. For a search I also cancel the old request, because debounce does not keep the answers in order.'
    ],
    follow: [
      ['Where do you create the debounced function in React?', 'Once per component, for example with `useMemo`, and I call `cancel` in the cleanup. Often it is simpler to debounce the value with an own hook.'],
      ['What does the debounced function return?', 'Nothing useful, because `fn` has not run yet. lodash returns the result of the last run.'],
      ['How do you make a version with the leading edge?', 'If no timer is running, I call `fn` at once. Then I start the timer, and it only marks the end of the pause.'],
      ['Why not limit the requests on the server?', 'The server should do that too, for its own protection. But the browser saves the request completely.']
    ],
    quiz: [
      ['What happens to the timer at every call?', 'It is cancelled and started again.'],
      ['`debounce(fn, 300)` is called at 0, 100 and 200 ms. When does `fn` run?', 'At 500 ms, once.'],
      ['Why an arrow function inside `setTimeout`?', 'It takes `this` from the function around it.'],
      ['Which is right for a search field: leading or trailing?', 'Trailing. Only then is the text complete.'],
      ['Which is right for showing the scroll position?', 'Throttle.'],
      ['What is `cancel` for?', 'So that a planned call does not happen any more, for example when the component disappears.'],
      ['With `leading` and `trailing`, there is only one call. How often does the function run?', 'Once, at the beginning. For the end, there must have been a further call.']
    ],
    takeaways: [
      'Debounce waits for a pause and then runs once.',
      'The heart of it: `clearTimeout`, then `setTimeout`.',
      'The timer lives in a closure, outside of the returned function.',
      'Pass on `this` and the arguments with `fn.apply(this, args)`.',
      'Create the debounced function once.',
      'Debounce for the end of typing, throttle for regular updates.',
      'With options: remember the last arguments, so that a single call never runs twice.'
    ],
    figures: [
      {
        id: 'line', viewBox: '0 0 360 150', title: 'Five calls, one run',
        desc: 'A time line with five calls close together. After the last one there is a pause of 300 ms, and then the function runs once.',
        caption: 'Each call starts the waiting again. After the pause, the function runs.',
        svg: `${L('M14 90 H346')}${['r', 'e', 'a', 'c', 't'].map((c, i) => `<circle class="f-blue" cx="${30 + i * 32}" cy="90" r="7"/>` + T(30 + i * 32, 118, c)).join('')}${B(168, 40, 126, 30, 'f-yellow', '300 ms pause')}${A('M306 40 V80')}<circle class="f-green" cx="306" cy="90" r="9"/>${T(306, 30, 'run', 'd-bold d-mid')}${T(94, 74, 'calls', 'd-dim d-small d-mid')}`
      },
      {
        id: 'edges', viewBox: '0 0 360 200', title: 'Trailing, leading and throttle',
        desc: 'Three time lines with the same calls. Trailing runs after the last one. Leading runs at the first one. Throttle runs several times in between, at regular distances.',
        caption: 'Blue points are calls, green points are runs.',
        svg: ['trailing', 'leading', 'throttle'].map((n, r) => T(6, 35 + r * 64, n, 'd-bold') + L(`M92 ${30 + r * 64} H350`) + Array.from({ length: 8 }, (_, i) => `<circle class="f-blue" cx="${104 + i * 20}" cy="${30 + r * 64}" r="5"/>`).join('') + (r === 0 ? [320] : r === 1 ? [104] : [104, 164, 224]).map(x => `<circle class="f-green" cx="${x}" cy="${30 + r * 64}" r="9"/>`).join('')).join('')
      }
    ],
    demos: [
      {
        title: 'How many searches are sent?',
        intro: 'Type into the field and compare the two numbers.',
        markup: `<div class="demo-controls"><label>Search <input class="db-i" autocomplete="off"></label><label>Wait time <select class="db-w"><option value="100">100 ms</option><option value="300" selected>300 ms</option><option value="1000">1000 ms</option></select></label></div><div class="demo-stage"><p>Without debounce: <b class="db-a">0</b> requests</p><p>With debounce: <b class="db-b">0</b> requests</p></div><p class="demo-readout db-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let t, a = 0, b = 0;
          $('.db-i').addEventListener('input', () => {
            G.put($('.db-a'), ++a); clearTimeout(t);
            t = setTimeout(() => { if (!root.isConnected) return; G.put($('.db-b'), ++b); G.put($('.db-r'), 'Search sent: "' + $('.db-i').value + '"'); }, +$('.db-w').value);
          });
          G.put($('.db-r'), 'Nothing sent yet.');
        },
        read: 'The more quickly you type, the more requests are saved. The result comes later by exactly the wait time.'
      }
    ],
    prereqs: [['closures', 'why `timer` survives between the calls'], ['async-js', '`setTimeout` and requests'], ['this-rules', '`apply`, and `this` in arrow functions']],
    related: ['throttle-leading-trailing', 'custom-hooks-debounce-fetch', 'fix-fetch-race', 'async-js', 'debounce-throttle-full'],
    staff: [
      'Choose the wait from how your own users type, and remember it is added to every answer.',
      'Know where your version and lodash differ before you replace one with the other.',
      'Flush pending saves when the page is hidden, and do not trust a timer to save the last words.',
      'Say that abort stops the browser from using an answer, not always the server from making it.'
    ],
    sources: [
      ['lodash Docs: debounce and throttle', 'https://lodash.com/docs/4.18.1#debounce'],
      ['MDN: setTimeout', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout'],
      ['MDN: AbortController', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController'],
      ['Node.js Docs: mock timers', 'https://nodejs.org/api/test.html#class-mocktimers']
    ],
    portal: { good: ['One timer in a closure, restarted on every call; `fn.apply(this, args)` from an arrow function; `cancel`, `flush`, the two edges and `maxWait`.', 'Debounce waits for silence, throttle runs at a steady rate. For a search, also abort the old request and create the function once.'], code: { lang: 'js', tags: ['async', 'performance', 'closures'], src: 'function debounce(fn, wait) {\n  let timer;\n  return function (...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn.apply(this, args), wait);\n  };\n}' } },
  });
})();
