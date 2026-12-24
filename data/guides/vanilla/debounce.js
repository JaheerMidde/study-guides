(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // A time axis to scale. x(t) gives the place of time t in milliseconds.
  const axis = (y, x, max, step) => L(`M${x(0)} ${y} H${x(max)}`) + Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => L(`M${x(i * step)} ${y} v6`) + T(x(i * step), y + 22, i * step + (i * step === 0 ? ' ms' : ''), S + ' d-mid')).join('');
  const dot = (x, y, c) => `<circle class="${c}" cx="${x}" cy="${y}" r="7"/>`;
  const keys = [[0, 'h'], [120, 'e'], [240, 'r'], [600, 'o'], [720, 'n']];
  // One stepper frame: what was typed, the timer, what debounce remembers, what was sent.
  const fr = (time, typed, timer, kept, sent, note, k = 'd-dim') => `${T(360, 22, time, 'd-bold d-mid')}
    ${[['in the search field', typed, 'f-blue'], ['timer', timer, 'f-yellow'], ['remembered text', kept, 'f-purple'], ['sent to the server', sent, 'f-green']].map(([head, val, c], i) => `${T(97 + i * 176, 56, head, S + ' d-mid')}${B(16 + i * 176, 68, 162, 64, c, [val, M])}`).join('')}${T(360, 170, note, k + ' d-mid')}`;

  registerGuide('debounce', {
    schema: 2,
    id: 'debounce', track: 'vanilla', order: 1, level: 'Easy',
    title: 'Implement debounce',
    concepts: ['async', 'performance', 'closures'],
    verified: '2026-12-24',
    goal: 'A bird-watching club has a long list of sightings on its website. When a member types in the search field, the page asks the server for matches. Without care, every single key press sends a request. By the end of this guide you will be able to write `debounce` from an empty file, step by step, with cancel, flush, the two edges and a maximum wait, say how it differs from throttle, and test it without waiting for a real clock.',
    question: ['Implement `debounce(fn, wait)`.'],
    ask: [
      'Write `debounce` from scratch, and explain what each line does.',
      'How do you pass **`this` and the arguments** on to `fn`?',
      'How would you add **`cancel`**, **`flush`**, the **leading** and **trailing** edge, and **`maxWait`**?',
      'How is debounce different from **throttle**, and what does debounce **not** solve?'
    ],
    plain: 'A function is being asked to run again and again. Wait until the asking stops for a short time, and then run it once, with the latest values.',
    expects: [
      'That you keep **one timer** in a closure and restart it on every call.',
      'That the last call\'s **arguments and `this`** reach `fn`.',
      'That you can say what happens with a **cancel**, a **flush** and the two **edges**.',
      'That you know a debounced search can still show **an old answer**.',
      'That you can **test** it with a fake clock instead of real waiting.'
    ],
    words: [
      ['Debounce', 'Wait until the calls have been quiet for some milliseconds, then run the function once.'],
      ['Throttle', 'Run the function at most once in each period of time, while the calls go on.'],
      ['Wait', 'The length of the quiet time, in milliseconds. 1000 milliseconds are one second.'],
      ['Burst', 'A group of calls that come close together, with gaps shorter than the wait.'],
      ['Timer', 'An order to the browser: run this function after at least so many milliseconds. `setTimeout` makes one.'],
      ['`clearTimeout`', 'Takes back a timer that has not run yet.'],
      ['Closure', 'A function together with the variables of the place where it was made. It can still use them later.'],
      ['Argument', 'A value you hand to a function when you call it.'],
      ['`this`', 'A hidden value that says on which object a function was called.'],
      ['Leading edge', 'The start of a burst, the moment of its first call.'],
      ['Trailing edge', 'The end of a burst, after the quiet time has passed.'],
      ['Higher-order function', 'A function that takes a function and gives back a new one. `debounce` is one.'],
      ['Abort', 'Stop a request that is still on its way. An `AbortController` does this.'],
      ['Fake timers', 'A pretend clock in a test. You move it forward by hand.']
    ],
    prereqs: [['js-basics', 'functions, variables and `if`'], ['async-js', 'timers, promises and `fetch`']],
    analogy: {
      title: 'the warden at the hide',
      paras: [
        'At the bird hide by the lake, the club warden writes the day\'s sightings on a board. People come in one after another and shout out what they saw. If the warden rubbed out and rewrote the board after every word, she would do nothing but write. So she keeps the latest version in her head and starts a short count. Each new shout starts the count again. Only when it has been quiet for a moment does she write, and she writes **the latest** version.',
        'This is debounce. The shouts are key presses, the count is the timer, and writing on the board is the request to the server. Two things go with it. If nobody ever stops shouting, the board stays empty, so she needs a longest time after which she writes anyway: this is `maxWait`. And if she sends a runner to the library with an old question, the old answer may come back **after** the new one. Debounce does not stop that. You have to stop the old runner yourself.'
      ]
    },
    figures: [
      {
        id: 'quiet', viewBox: '0 0 720 208', title: 'Five key presses, two requests',
        desc: 'A time line from 0 to 1100 milliseconds. Keys h, e, r at 0, 120 and 240. Keys o and n at 600 and 720. With a wait of 300 milliseconds, each key starts a new count. The first request, for her, goes out at 540. The second, for heron, goes out at 1020.',
        caption: 'With a wait of 300 ms the function runs **only after a quiet time**, so five keys give two requests.',
        svg: (() => { const x = t => 150 + t * 0.5; return `${T(12, 40, 'key presses', 'd-bold')}${keys.map(([t, k]) => dot(x(t), 36, 'f-blue') + T(x(t), 20, k, 'd-mono d-mid')).join('')}
          ${T(12, 100, 'quiet count', 'd-bold')}<rect class="f-yellow" x="${x(240)}" y="84" width="150" height="24" rx="4"/>${T(x(390), 101, 'last 300 ms', 'd-small d-text d-mid')}<rect class="f-yellow" x="${x(720)}" y="84" width="150" height="24" rx="4"/>${T(x(870), 101, 'last 300 ms', 'd-small d-text d-mid')}
          ${T(12, 144, 'requests', 'd-bold')}${dot(x(540), 140, 'f-green')}${T(x(540), 164, 'her at 540', 'd-small d-good d-mid')}${dot(x(1020), 140, 'f-green')}${T(x(1020), 164, 'heron at 1020', 'd-small d-good d-mid')}${axis(176, x, 1100, 100)}`; })()
      },
      {
        id: 'throttle', viewBox: '0 0 720 210', title: 'The same keys, debounce and throttle',
        desc: 'A time line from 0 to 1100 milliseconds with the five key presses at 0, 120, 240, 600 and 720. Debounce with a wait of 300 runs at 540 with her and at 1020 with heron. Throttle with a period of 300 runs at 0 with h, at 300 with her, at 600 with hero and at 900 with heron.',
        caption: 'Debounce runs **after a pause**. Throttle runs **during** the typing, at most once every 300 ms.',
        svg: (() => { const x = t => 160 + t * 0.48; return `${T(12, 40, 'keys', 'd-bold')}${keys.map(([t, k]) => dot(x(t), 36, 'f-blue') + T(x(t), 20, k, 'd-mono d-mid')).join('')}
          ${T(12, 94, 'debounce 300', 'd-bold')}${[[540, 'her'], [1020, 'heron']].map(([t, s]) => dot(x(t), 90, 'f-green') + T(x(t), 116, s, 'd-mono d-good d-mid')).join('')}
          ${T(12, 144, 'throttle 300', 'd-bold')}${[[0, 'h'], [300, 'her'], [600, 'hero'], [900, 'heron']].map(([t, s]) => dot(x(t), 140, 'f-orange') + T(x(t), 166, s, 'd-mono d-warn d-mid')).join('')}${axis(178, x, 1100, 100)}`; })()
      },
      {
        id: 'edges', viewBox: '0 0 720 240', title: 'Which end of the burst runs',
        desc: 'Three rows on a time line from 0 to 1100 milliseconds with the same keys and a wait of 300. Trailing only, the normal way, runs at 540 with her and at 1020 with heron. Leading only runs at 0 with h and at 600 with hero. Both runs at 0, 540, 600 and 1020.',
        caption: 'Trailing uses the **last** text of a burst. Leading reacts **at once**, but with the first text.',
        svg: (() => { const x = t => 160 + t * 0.48; const row = (y, name, runs, c) => T(12, y + 5, name, 'd-bold') + runs.map(([t, s]) => dot(x(t), y, c) + T(x(t), y + 24, s, 'd-mono d-small d-mid')).join(''); return `${keys.map(([t, k]) => dot(x(t), 30, 'f-blue') + T(x(t), 16, k, 'd-mono d-mid')).join('')}${T(12, 35, 'keys', 'd-bold')}
          ${row(68, 'trailing', [[540, 'her'], [1020, 'heron']], 'f-green')}${row(118, 'leading', [[0, 'h'], [600, 'hero']], 'f-orange')}${row(168, 'both', [[0, 'h'], [540, 'her'], [600, 'hero'], [1020, 'heron']], 'f-purple')}${axis(210, x, 1100, 100)}`; })()
      },
      {
        id: 'max', viewBox: '0 0 720 184', title: 'When the typing never pauses',
        desc: 'A time line from 0 to 1400 milliseconds. A member types kingfisher, one letter every 120 milliseconds, from 0 to 1080. Plain debounce with a wait of 300 runs only once, at 1380. With maxWait 1000 it runs at 1000 with kingfishe and again at 1380 with kingfisher.',
        caption: 'Without `maxWait`, typing with short gaps can **put off the run for ever**.',
        svg: (() => { const x = t => 170 + t * 0.37; return `${T(12, 40, 'keys', 'd-bold')}${'kingfisher'.split('').map((k, i) => dot(x(i * 120), 36, 'f-blue') + T(x(i * 120), 20, k, 'd-mono d-mid')).join('')}
          ${T(12, 90, 'wait 300', 'd-bold')}${dot(x(1380), 86, 'f-green')}${T(x(1380), 112, '1380', 'd-small d-good d-mid')}
          ${T(12, 136, 'with maxWait', 'd-bold')}${dot(x(1000), 132, 'f-orange')}${T(x(1000), 118, '1000 kingfishe', 'd-small d-warn d-mid')}${dot(x(1380), 132, 'f-green')}${axis(152, x, 1400, 200)}`; })()
      },
      {
        id: 'late', viewBox: '0 0 720 208', title: 'The older answer arrives last',
        desc: 'A time line from 0 to 1600 milliseconds. The request for her is sent at 540 and its answer arrives at 1440. The request for heron is sent at 1020 and its answer arrives at 1220. The answer for her arrives after the answer for heron, so a page that shows whatever arrives would end with the list for her.',
        caption: 'Debounce sent only two requests, and still the page **can end up wrong**. The old request has to be aborted.',
        svg: (() => { const x = t => 130 + t * 0.35; return `${T(12, 46, 'her', M)}<rect class="f-red" x="${x(540)}" y="28" width="${900 * 0.35}" height="28" rx="4"/>${T(x(990), 47, '900 ms', 'd-small d-text d-mid')}${T(x(540), 74, 'sent 540', S + ' d-mid')}${T(x(1440), 74, 'answer 1440', 'd-small d-bad d-mid')}
          ${T(12, 116, 'heron', M)}<rect class="f-green" x="${x(1020)}" y="98" width="${200 * 0.35}" height="28" rx="4"/>${T(x(1120), 117, '200 ms', 'd-small d-text d-mid')}${T(x(1020), 144, 'sent 1020', S + ' d-mid')}${T(x(1220) + 34, 144, 'answer 1220', 'd-small d-good d-mid')}
          ${axis(164, x, 1600, 200)}`; })()
      }
    ],
    steppers: [{
      id: 'timer', viewBox: '0 0 720 190', title: 'One timer, typing heron',
      desc: 'Seven frames follow the five keys with a wait of 300 milliseconds. Each frame shows the text in the search field, the time at which the timer will fire, the text that debounce remembers, and what has been sent to the server. The timer is moved on every key press. It fires at 540 with her and at 1020 with heron.',
      svg: `<g class="step-frame" data-caption="Step 1: at 0 ms the member types h. There is no timer yet, so debounce starts one that will fire at 300 ms, and remembers the text.">${fr('0 ms', 'h', 'fires at 300', '"h"', 'nothing', 'the count has begun')}</g>
        <g class="step-frame" data-caption="Step 2: at 120 ms comes e, before the timer fired. debounce clears it and starts a new one for 420 ms. The old text is forgotten.">${fr('120 ms', 'he', 'fires at 420', '"he"', 'nothing', 'the count starts again')}</g>
        <g class="step-frame" data-caption="Step 3: at 240 ms comes r. Again the timer is moved, now to 540 ms. Three keys, and nothing has been sent.">${fr('240 ms', 'her', 'fires at 540', '"her"', 'nothing', 'three keys, no request')}</g>
        <g class="step-frame" data-caption="Step 4: at 540 ms the field has been quiet for 300 ms. The timer fires and sends her. debounce forgets the text and the timer.">${fr('540 ms', 'her', 'none', 'empty', '"her"', 'the burst is over', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: at 600 ms the member goes on with o. This is the first call of a new burst, so a new timer starts, for 900 ms.">${fr('600 ms', 'hero', 'fires at 900', '"hero"', '"her"', 'a second burst begins')}</g>
        <g class="step-frame" data-caption="Step 6: at 720 ms comes n. The timer moves to 1020 ms and the text is now heron.">${fr('720 ms', 'heron', 'fires at 1020', '"heron"', '"her"', 'hero was never sent')}</g>
        <g class="step-frame" data-caption="Step 7: at 1020 ms the timer fires and sends heron. Five keys gave two requests, one for each pause.">${fr('1020 ms', 'heron', 'none', 'empty', '"her", "heron"', '2 requests for 5 keys', 'd-good')}</g>`
    }],
    bigPicture: [
      'The member is called Ingrid. She types `heron` to find the grey heron sightings. She types h, e and r at 0, 120 and 240 ms, thinks for a moment, then types o at 600 ms and n at 720 ms.',
      'Without debounce, the page asks the server five times: for `h`, `he`, `her`, `hero` and `heron`. Four of these answers are thrown away at once. With a wait of 300 ms, the page asks only when Ingrid stops.',
      { figure: 'quiet' },
      'The first pause, from 240 to 600 ms, is longer than 300 ms, so `her` is sent. That is correct: debounce cannot know that she was not finished. It only knows that nothing arrived for 300 ms.',
      'Debounce is useful wherever many events arrive and only the last one matters: a search field, a form that saves itself, or a window that is being resized and needs a new drawing only at the end.'
    ],
    stepsIntro: ['We build one function in seven small steps. Each step starts with what is still wrong. The numbers come from Ingrid\'s five keys.'],
    steps: [
      {
        title: 'wait until it is quiet',
        body: [
          'Start with the smallest version. `debounce` takes a function `fn` and a `wait`, and gives back a new function. The new function does not run `fn`. It only sets a timer, and before that it clears the old one.',
          { stepper: 'timer' },
          'The important point is where the variable `timer` lives. It is declared inside `debounce` and outside the returned function. So every call of the returned function sees the **same** `timer`. This is the closure. If `timer` were declared inside the returned function, each call would get its own, nothing would be cleared, and all five keys would send a request, only 300 ms later.',
          '`clearTimeout` with `undefined`, on the very first call, does nothing and causes no error. So no `if` is needed.'
        ]
      },
      {
        title: 'pass on the arguments and this',
        body: [
          'The first version calls `fn` with no values. The search needs the text, so we collect the arguments with `...args` and give them to `fn` later. Each call overwrites the pending ones with a new timer, so `fn` always gets the **latest** values.',
          'The second thing is `this`. If the debounced function is a method, `field.search()`, then `this` is `field`, and `fn` should see it too. `setTimeout(fn, wait)` loses it: the timer makes the call, so in a browser `fn` sees the `window` object instead of `field`.',
          'Two choices together solve it. The returned function is a **normal** function, not an arrow, so it receives the caller\'s `this`. Inside, the timer callback is an **arrow** function, which keeps that `this`. Then `fn.apply(this, args)` calls `fn` with both.',
          { callout: { kind: 'warn', paras: ['A delayed handler cannot rely on `event.currentTarget`. The browser sets it back to `null` when the event has been dispatched. Read what you need from the event before you wait, or use `event.target`, as the search function in this guide does.'] } }
        ]
      },
      {
        title: 'add cancel and flush',
        body: [
          'A debounced function has a pending job that nobody can reach. Two jobs are common. Ingrid clears the field: the pending search must not run. Ingrid presses Enter: the search should run **now**, not after 300 ms.',
          '**`cancel()`** clears the timer and forgets the remembered arguments. **`flush()`** clears the timer and runs the pending job at once. If nothing is pending, `flush` does nothing.',
          'These are methods on the returned function: `debounced.cancel = …`. A function is an object in JavaScript, so it can carry other functions.',
          'Call `cancel` also when the page part with the field goes away. Otherwise a timer may fire later and write into a list that is no longer there.'
        ]
      },
      {
        title: 'choose the edge',
        body: [
          'So far `fn` runs at the **end** of a burst. This is the trailing edge. Sometimes you want the opposite: react to the first call at once and ignore the rest. A button that sends a form is the usual example. Two quick clicks should send once.',
          { figure: 'edges' },
          'With `leading: true`, `fn` runs when the first call of a burst arrives, that is, when no timer is running. With `trailing: true` it runs at the end. When both are on, a **single** call must run only once, not at both ends. We get this for free: running `fn` forgets the remembered arguments, so at the end there is nothing left to do.',
          { table: { title: 'What the options do with Ingrid\'s keys, wait 300 ms', head: ['Options', 'Runs', 'Text each time'], rows: [['`{}` (trailing)', '2', 'her, heron'], ['`{ leading: true, trailing: false }`', '2', 'h, hero'], ['`{ leading: true }`', '4', 'h, her, hero, heron'], ['`{ leading: false, trailing: false }`', '0', 'none']], note: 'The last row is a mistake in use, not a feature.' } }
        ]
      },
      {
        title: 'put a ceiling on the wait',
        body: [
          'A debounced function runs only after a pause. If there is no pause, it does not run. Someone who types `kingfisher` with 120 ms between the letters gives a wait of 300 ms no chance until they stop.',
          { figure: 'max' },
          '`maxWait` is a second timer. It starts with the first call of a burst and is **not** restarted by later calls. When it fires, `fn` runs with the latest arguments, and the timer starts again. The quiet timer still works as before.',
          'With `maxWait: 1000`, the letters up to 960 ms are sent at 1000 ms as `kingfishe`, and the whole word goes out at 1380 ms. A search shows something after one second at the latest, even for a fast typist.',
          'A `maxWait` shorter than `wait` makes no sense, so the code raises it to `wait`. lodash does the same.'
        ]
      },
      {
        title: 'know the difference from throttle',
        body: [
          'Debounce waits for silence. Throttle does not. It lets the function run at most once in each period, **while** the calls go on. With a period of 300 ms and the same keys, throttle runs four times, starting with the first key.',
          { figure: 'throttle' },
          'Which to choose is a question of what the user needs. A search box wants debounce, since half-typed words are useless. A progress bar that follows the scroll position wants throttle, since it must move while the finger moves.',
          { table: { title: 'Debounce or throttle', head: ['Situation', 'Choose', 'Reason'], rows: [['Search while typing', 'debounce', 'only the finished word matters'], ['Saving a draft', 'debounce with `maxWait`', 'save after a pause, but not too late'], ['Scroll position indicator', 'throttle', 'it must move during the scroll'], ['Window resize redraw', 'either', 'debounce if the redraw is costly']] } },
          'In lodash, `throttle` is built from `debounce`: it sets `maxWait` to the same value as `wait`, and runs on both edges. The finished guide on throttle shows how to write it.'
        ]
      },
      {
        title: 'see what debounce does not solve',
        body: [
          'Debounce reduces the number of requests. It says nothing about the order of the **answers**. In our search, `her` matches many records and takes 900 ms on the server. `heron` takes 200 ms.',
          { figure: 'late' },
          'The answer for `heron` arrives at 1220 ms and the older answer for `her` at 1440 ms. If the page shows whatever arrives, Ingrid sees the list for `her` while the field says `heron`.',
          'The repair is an `AbortController`. Before each new request, call `abort()` on the previous one. The old `fetch` then fails with an `AbortError`, which the code ignores. The search walk below also checks `signal.aborted` before it shows the list, so that a request which cannot be stopped is still not shown.',
          'A second question is **where to create** the debounced function. Make it **once** for each search field and keep it. If you write `debounce(search, 300)(text)` inside the event listener, each key creates a new function with its own timer. Nothing is ever cleared, and the five keys send five requests, each 300 ms late.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Checklist before you say you are finished' },
      { ordered: ['One timer, kept outside the returned function.', 'A normal function outside, an arrow inside: `this` and the arguments reach `fn`.', '`cancel` and `flush` both handle the case that nothing is pending.', 'With both edges on, one call runs `fn` once.', 'For a search: abort the old request.', 'The function is created once, not on every event.'] }
    ],
    staffIntro: 'A stronger answer adds four points: how long to wait, how the version compares with a library, what a browser does to timers, and what should happen on a slow or changing connection.',
    staffPoints: [
      { title: 'Choose the wait from the situation, not from habit', body: [
        '300 ms is a common starting point, and it is only that. The wait should be **longer than the usual gap** between two key presses, or the function runs in the middle of words. But it is also added to every search, so a long wait makes the page feel slow.',
        'So look at real typing: log the gaps between key presses on your own page, with no text in the log, and choose a value a little above most of them. A fast typist on a desktop and a slow one on a phone differ a lot. If the search is cheap and local, a short wait or none may be best.'
      ] },
      { title: 'Compare with the library before you rely on your own', body: [
        'lodash `debounce` has the same options: `leading`, `trailing` (default `true`) and `maxWait`, plus `cancel` and `flush`. The version here was run next to lodash 4.18.1 with a fake clock, on 4,000 random bursts for each of five option sets, and the times and texts of every run matched.',
        { callout: { kind: 'version', paras: ['They do **not** match everywhere. They differed in some random cases when `flush` was used together with `leading` or `maxWait`, when `trailing: false` was combined with `maxWait`, and when `maxWait` was not longer than `wait`. lodash also returns the last result of `fn`; this version returns nothing.'] } },
        'In production code, a tested library is a good choice. Writing it yourself is the interview exercise, and it lets you read the library\'s options with understanding.'
      ] },
      { title: 'Timers are not exact', body: [
        '`setTimeout` promises **at least** the delay, not exactly it. A busy page runs the callback later. Browsers also slow down timers in tabs that are in the background: MDN says Firefox on desktop uses a minimum of 1 second there, and Chrome has several levels of slowing.',
        'For a search this hardly matters. For saving a draft it can: if the user closes the tab, a pending timer is lost. Call `flush()` when the page is hidden, using the `visibilitychange` event, and do not rely on a timer to save the last words.'
      ] },
      { title: 'Ask what the request costs', body: [
        'Debounce saves requests, but the right number depends on the server and the user. You can also require a minimum of two or three letters, keep earlier answers in a cache, and show a "searching" text while waiting.',
        'When the answers come slowly, aborting the old request also saves bandwidth, although the server may still do the work it has started. Say this in the interview: abort stops the browser from **using** the answer, not always the server from **making** it.'
      ] }
    ],
    walks: [
      { label: 'debounce-first.js: the first two versions', lang: 'js',
        code: `// debounce-first.js: version 1, only waits
function debounce(fn, wait) {
  let timer;
  return function () {
    clearTimeout(timer);
    timer = setTimeout(fn, wait);   // no arguments, wrong this
  };
}

// version 2, passes on what it was given
function debounce2(fn, wait) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
}`,
        notes: [
          '`let timer` sits between the two functions. Every call of the returned function reads and writes this one variable.',
          'In version 1, `setTimeout(fn, wait)` calls `fn` later with none of the values of the call.',
          '`...args` gathers all arguments into an array. The arrow function has no `this` of its own, so it uses the `this` of the outer normal function.',
          'If the inner function of version 2 were written as `function () { fn.apply(this, args) }`, `this` would be wrong again.'
        ] },
      { label: 'debounce.mjs: the complete version', lang: 'js',
        code: `// debounce.mjs
export function debounce(fn, wait, { leading = false, trailing = true, maxWait } = {}) {
  let timer, maxTimer, lastArgs, lastThis;
  if (maxWait !== undefined) maxWait = Math.max(maxWait, wait);

  function invoke() {
    if (lastArgs === undefined) return;
    const args = lastArgs, context = lastThis;
    lastArgs = lastThis = undefined;
    fn.apply(context, args);
  }

  function stopTimers() {
    clearTimeout(timer);
    clearTimeout(maxTimer);
    timer = maxTimer = undefined;
  }

  function quiet() {
    stopTimers();
    if (trailing) invoke();
    lastArgs = lastThis = undefined;
  }

  function maxReached() {
    maxTimer = setTimeout(maxReached, maxWait);
    if (trailing) invoke();
  }

  function debounced(...args) {
    const firstOfBurst = timer === undefined;
    lastArgs = args;
    lastThis = this;
    clearTimeout(timer);
    timer = setTimeout(quiet, wait);
    if (maxWait !== undefined && maxTimer === undefined) {
      maxTimer = setTimeout(maxReached, maxWait);
    }
    if (firstOfBurst && leading) invoke();
  }

  debounced.cancel = () => {
    stopTimers();
    lastArgs = lastThis = undefined;
  };
  debounced.flush = () => {
    if (timer !== undefined) quiet();
  };
  return debounced;
}`,
        notes: [
          '`invoke` runs the pending job once. It takes the arguments out first, so the same job cannot run twice.',
          '`quiet` is the end of a burst. It stops both timers, runs the trailing call if asked to, and forgets the rest.',
          '`maxReached` starts the next ceiling before it runs `fn`. So even if `fn` throws, the timers stay correct.',
          '`timer === undefined` means that no burst is going on. Only then can the leading call happen.',
          'The third parameter uses default values, so `debounce(search, 300)` works without options.'
        ] },
      { label: 'search.mjs: the field on the sightings page', lang: 'js',
        code: `// search.mjs
import { debounce } from './debounce.mjs';

export function createSearch({ fetchSightings, show, showError, wait = 300 }) {
  let controller;

  async function search(text) {
    controller?.abort();
    controller = new AbortController();
    const { signal } = controller;
    try {
      const list = await fetchSightings(text, signal);
      if (!signal.aborted) show(text, list);
    } catch (error) {
      if (!signal.aborted) showError(error);
    }
  }

  const later = debounce(search, wait);

  return {
    onInput(event) {
      const text = event.target.value.trim();
      if (text !== '') return later(text);
      later.cancel();
      controller?.abort();
      show('', []);
    },
    submit: () => later.flush()
  };
}`,
        notes: [
          '`createSearch` is called **once** for the field. Its debounced function `later` and its `controller` live as long as the field does.',
          '`fetchSightings` would be something like `fetch(\'/sightings?q=\' + encodeURIComponent(text), { signal })` followed by a check of `response.ok` and `response.json()`.',
          'The text is read **when the key is pressed**, not later, so the debounced function gets a plain string.',
          'An empty field cancels the pending search, aborts the running one and shows an empty list.',
          'Wire it up with `field.addEventListener(\'input\', api.onInput)` and call `api.submit()` when the form is sent.'
        ] },
      { label: 'debounce.test.mjs: a fake clock', lang: 'js',
        code: `// debounce.test.mjs: run with  node --test debounce.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { debounce } from './debounce.mjs';

function setup(t, wait, options) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const fn = t.mock.fn();
  const type = debounce(fn, wait, options);
  const tick = ms => t.mock.timers.tick(ms);
  const texts = () => fn.mock.calls.map(c => c.arguments[0]);
  return { fn, type, tick, texts };
}

test('runs once, after the quiet time, with the last text', t => {
  const { type, tick, texts } = setup(t, 300);
  type('h'); tick(120); type('he'); tick(120); type('her');
  tick(299);
  assert.deepEqual(texts(), []);
  tick(1);
  assert.deepEqual(texts(), ['her']);
});

test('maxWait runs during long typing', t => {
  const { type, tick, texts } = setup(t, 300, { maxWait: 1000 });
  for (let i = 1; i <= 10; i++) {
    type('kingfisher'.slice(0, i));
    tick(i < 10 ? 120 : 300);
  }
  assert.deepEqual(texts(), ['kingfishe', 'kingfisher']);
});

test('cancel forgets, flush runs at once', t => {
  const { type, tick, texts } = setup(t, 300);
  type('owl'); type.cancel(); tick(1000);
  type('wren'); type.flush(); tick(1000);
  assert.deepEqual(texts(), ['wren']);
});

test('keeps this', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const field = {
    name: 'sightings',
    seen: null,
    search: debounce(function () { this.seen = this.name; }, 300)
  };
  field.search();
  t.mock.timers.tick(300);
  assert.equal(field.seen, 'sightings');
});`,
        notes: [
          '`t.mock.timers.enable` replaces `setTimeout` with a pretend one for this test. `tick(ms)` moves the pretend time forward.',
          'The first test checks the exact edge: nothing at 299 ms, the run at 300 ms after the last key.',
          'The third test proves two things at once: `owl` never runs, and `flush` runs `wren` without waiting.',
          'All four tests passed with Node 26. Jest and Vitest offer the same idea under the name fake timers.'
        ] }
    ],
    demos: [
      {
        title: 'The key-press lab',
        intro: 'Choose what is typed and how debounce is set. The table shows each time `fn` runs, calculated with a pretend clock.',
        markup: `<div class="demo-controls"><label>Typing <select class="db-type"><option value="heron">heron, with a pause</option><option value="kingfisher">kingfisher, no pause</option></select></label><label>Wait <select class="db-wait"><option value="150">150 ms</option><option value="300" selected>300 ms</option><option value="500">500 ms</option></select></label><label>Edge <select class="db-edge"><option value="trail">trailing</option><option value="lead">leading</option><option value="both">both</option></select></label><label>maxWait <select class="db-max"><option value="">none</option><option value="1000">1000 ms</option></select></label></div>
          <div class="demo-stage"><p class="db-keys"></p><table><thead><tr><th scope="col">fn runs at</th><th scope="col">with the text</th></tr></thead><tbody class="db-rows"></tbody></table></div><p class="demo-readout db-read" aria-live="polite"></p>`,
        css: '.db-keys{font-family:ui-monospace,Menlo,monospace;font-size:.9em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const typing = { heron: [0, 120, 240, 600, 720], kingfisher: [0, 120, 240, 360, 480, 600, 720, 840, 960, 1080] };
          function simulate(word, times, wait, edge, maxWait) {
            const leading = edge !== 'trail', trailing = edge !== 'lead', runs = [];
            let now = 0, id = 0, timers = [];
            const set = (f, ms) => { timers.push({ id: ++id, at: now + ms, f }); return id; };
            const clear = x => { timers = timers.filter(t => t.id !== x); };
            const advance = to => { for (;;) { timers.sort((a, b) => a.at - b.at || a.id - b.id); if (!timers.length || timers[0].at > to) break; const t = timers.shift(); now = t.at; t.f(); } now = to; };
            let timer, maxTimer, kept;
            const invoke = () => { if (kept === undefined) return; const text = kept; kept = undefined; runs.push([now, text]); };
            const quiet = () => { clear(timer); clear(maxTimer); timer = maxTimer = undefined; if (trailing) invoke(); kept = undefined; };
            const maxReached = () => { maxTimer = set(maxReached, maxWait); if (trailing) invoke(); };
            times.forEach((t, i) => {
              advance(t);
              const first = timer === undefined;
              kept = word.slice(0, i + 1); clear(timer); timer = set(quiet, wait);
              if (maxWait && maxTimer === undefined) maxTimer = set(maxReached, maxWait);
              if (first && leading) invoke();
            });
            advance(100000);
            return runs;
          }
          function draw() {
            const word = $('.db-type').value, times = typing[word], wait = Number($('.db-wait').value), max = Number($('.db-max').value) || 0;
            const runs = simulate(word, times, wait, $('.db-edge').value, max && Math.max(max, wait));
            G.put($('.db-keys'), 'Keys at (ms): ' + times.join(', '));
            G.put($('.db-rows'), runs.map(([t, s]) => G.el('tr', {}, G.el('td', {}, t + ' ms'), G.el('td', {}, s))));
            G.put($('.db-read'), times.length + ' key presses, fn ran ' + runs.length + (runs.length === 1 ? ' time.' : ' times.'));
          }
          root.querySelectorAll('select').forEach(s => s.addEventListener('change', draw));
          draw();
        },
        read: 'Start with `heron` at 300 ms: two runs. Raise the wait to 500 ms and only one is left, because the pause of 360 ms is now inside the burst. Then try `kingfisher` with and without `maxWait`.'
      },
      {
        title: 'The answer that comes too late',
        intro: 'A pretend server answers short words slowly (900 ms) and longer ones fast (200 ms). Press the button to type like Ingrid, or type yourself. Then switch the abort off and compare.',
        markup: `<div class="demo-controls"><label>Search sightings <input class="ab-in" type="text" autocomplete="off"></label><label><input class="ab-on" type="checkbox" checked> abort the old request</label><button type="button" class="ab-go">Type heron like Ingrid</button></div>
          <div class="demo-stage"><p>On screen: <strong class="ab-shown">nothing yet</strong></p><ol class="ab-log"></ol></div><p class="demo-readout ab-read" aria-live="polite"></p>`,
        css: '.ab-log{margin:0;padding-left:1.4em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const birds = ['Grey heron', 'Herring gull', 'Night heron', 'Reed warbler', 'Little owl', 'Wren'];
          let timer, controller, typingTimers = [], lines = [];
          const log = text => { lines.push(text); G.put($('.ab-log'), lines.slice(-8).map(l => G.el('li', {}, l))); };
          const server = (text, signal) => new Promise((resolve, reject) => {
            const ms = text.length <= 3 ? 900 : 200;
            const id = setTimeout(() => resolve(birds.filter(b => b.toLowerCase().includes(text.toLowerCase()))), ms);
            signal?.addEventListener('abort', () => { clearTimeout(id); reject(new DOMException('aborted', 'AbortError')); });
          });
          async function search(text) {
            if ($('.ab-on').checked) controller?.abort();
            controller = new AbortController();
            const signal = $('.ab-on').checked ? controller.signal : undefined;
            log('sent "' + text + '"');
            try {
              const found = await server(text, signal);
              if (signal?.aborted) return;
              log('answer for "' + text + '"');
              G.put($('.ab-shown'), found.length + (found.length === 1 ? ' sighting' : ' sightings') + ' for "' + text + '": ' + (found.join(', ') || 'none'));
              const field = $('.ab-in').value.trim();
              G.put($('.ab-read'), field === text ? 'The list matches the field.' : 'Wrong: the field says "' + field + '", the list is for "' + text + '".');
            } catch (e) { if (e.name === 'AbortError') log('aborted "' + text + '"'); }
          }
          const later = text => { clearTimeout(timer); timer = setTimeout(() => search(text), 300); };
          function onInput() { const t = $('.ab-in').value.trim(); if (t) later(t); else { clearTimeout(timer); controller?.abort(); G.put($('.ab-shown'), 'nothing yet'); } }
          function ingrid() {
            typingTimers.forEach(clearTimeout); clearTimeout(timer); controller?.abort();
            lines = []; G.put($('.ab-log')); G.put($('.ab-shown'), 'nothing yet'); G.put($('.ab-read'), 'Typing…'); $('.ab-in').value = '';
            typingTimers = [[0, 'h'], [120, 'he'], [240, 'her'], [600, 'hero'], [720, 'heron']].map(([at, v]) => setTimeout(() => { $('.ab-in').value = v; onInput(); }, at));
          }
          $('.ab-in').addEventListener('input', onInput); $('.ab-go').addEventListener('click', ingrid);
          G.put($('.ab-read'), 'Press the button.');
        },
        read: 'With the abort on, the log shows that the request for `her` is aborted when `heron` is sent, and the list is for `heron`. With the abort off, the answer for `her` arrives last and replaces the right list.'
      }
    ],
    mistakes: [
      { wrong: 'I declare `let timer` inside the returned function.', right: 'Then each call gets a new variable and clears nothing. Declare it in `debounce`, outside.' },
      { wrong: 'I write the returned function as an arrow function.', right: 'An arrow has no `this` of its own, so a method loses its object. Use a normal function outside and an arrow for the timer.' },
      { wrong: 'I call `debounce(search, 300)` inside the event listener.', right: 'Each event makes a new timer and nothing is ever cleared. Create the function once and reuse it.' },
      { wrong: 'With `leading` and `trailing` on, one click runs `fn` twice.', right: 'A burst of one call runs once. The leading call takes the arguments, so the end has nothing left.' },
      { wrong: 'Debounce makes sure the screen shows the latest search.', right: 'It only limits how often you ask. A slow old answer can still arrive last. Abort the old request.' },
      { wrong: 'A timer of 300 ms fires exactly after 300 ms.', right: 'It fires after at least 300 ms. A busy page or a background tab makes it later.' },
      { wrong: 'I test it with real `setTimeout` and a `sleep` in the test.', right: 'The test is slow and sometimes fails for no reason. Use fake timers and move the clock yourself.' }
    ],
    say: [
      'Debounce means: run the function after the calls have been quiet for some time. I keep one timer in a closure. Every call clears it and starts a new one, and the latest arguments and `this` are remembered.',
      'The returned function is a normal function so that it receives `this`, and I call `fn.apply(this, args)` from an arrow function inside the timer. I add `cancel` and `flush`, then `leading` and `trailing`, and if long typing matters a `maxWait` with a second timer.',
      'Debounce differs from throttle: debounce waits for silence, throttle runs at a steady rate while the events go on. For a search field I use debounce.',
      'I would also say what it does not solve. Answers can come back out of order, so I abort the previous request with an `AbortController`. And I test with fake timers, checking the exact moment before and after the wait.'
    ],
    follow: [
      ['Where would you create the debounced function in a component?', 'Once for each instance, and keep it between renders, for example with `useMemo` or `useRef` in React. A new function on every render would have a new timer each time. When the component is removed, call `cancel`. In React it is often simpler to debounce the value instead, which the finished guide on custom hooks shows.'],
      ['What should `debounce` return?', 'The new function cannot give back the result of `fn` at the time of the call, because `fn` has not run. lodash returns the result of the last run that happened. A version that returns a promise is possible, but then you must say what happens to the promises of the calls that were replaced. The trade-off is convenience against clear rules.'],
      ['What if `wait` is 0?', 'The function still runs later, not at once, because a timer of 0 ms runs after the current code. So calls made one after another in the same piece of code are merged into one. That is sometimes useful, but `queueMicrotask` or a frame request may fit better for drawing.'],
      ['Two search fields on one page share one debounced function. What happens?', 'They share the timer. Typing in the second field cancels the pending search of the first. Create one debounced function for each field.'],
      ['Why not debounce on the server instead?', 'The server cannot see the pause between key presses before the request arrives. It can limit how often a client asks, which is rate limiting, and that protects it. The browser debounce saves the request from being sent at all. They do different jobs.']
    ],
    quiz: [
      ['Calls arrive at 0, 200 and 400 ms with a wait of 300 ms. When does `fn` run?', 'Once, at 700 ms. Each gap is 200 ms, shorter than the wait, so the timer is moved each time, and it fires 300 ms after the last call.'],
      ['With `leading: true` and `trailing: true`, a button is clicked once. How often does `fn` run?', 'Once, at the click. The leading run takes the arguments, so nothing is left for the end of the quiet time.'],
      ['Ingrid types with a wait of 500 ms: keys at 0, 120, 240, 600, 720 ms. How many requests?', 'One, at 1220 ms with `heron`. The pause of 360 ms is shorter than 500 ms.'],
      ['Why does `setTimeout(fn, wait)` lose `this`?', 'The timer calls `fn` later as a plain function, not as a method of the object. An arrow function that calls `fn.apply(this, args)` keeps it.'],
      ['The search for `her` takes 900 ms and the one for `heron` 200 ms. Both are sent. What does the page show at the end without abort?', 'The list for `her`, because it arrives at 1440 ms, after `heron` at 1220 ms.'],
      ['A field saves a draft with `debounce(save, 2000)`. The user types for a minute with no pause of 2 seconds. When is it saved?', 'Not before they stop. Add `maxWait` so that it is saved at least every so often.'],
      ['Your test calls the debounced function and checks `fn` at once. It has not run. Is that a bug?', 'No. With trailing only, `fn` runs after the wait. Move the fake clock forward by the wait, then check.']
    ],
    takeaways: [
      'Debounce runs a function after the calls have been quiet for `wait` milliseconds.',
      'The timer lives outside the returned function, so all calls share it.',
      'Use a normal function outside and an arrow inside, then pass `this` and the arguments with `apply`.',
      '`cancel` forgets the pending job, and `flush` runs it now.',
      '`maxWait` stops continuous typing from putting off the run for ever.',
      'Throttle runs during the events, debounce after them.',
      'Debounce does not order the answers: abort the old request.',
      'Create the debounced function once, and test it with fake timers.'
    ],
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
    portal: {
      good: [
        'One timer in a closure, restarted on every call; `fn.apply(this, args)` from an arrow function; `cancel`, `flush`, the two edges and `maxWait`.',
        'Debounce waits for silence, throttle runs at a steady rate. For a search, also abort the old request and create the function once.'
      ],
      code: { lang: 'js', tags: ['async', 'performance', 'closures'], src: "function debounce(fn, wait) {\n  let timer;\n  return function (...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn.apply(this, args), wait);\n  };\n}" }
    }
  });
})();
