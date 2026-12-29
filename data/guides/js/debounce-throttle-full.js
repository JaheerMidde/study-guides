(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('debounce-throttle-full', {
    schema: 3,
    id: 'debounce-throttle-full',
    track: 'js',
    order: 13,
    level: 'Medium',
    title: 'Implement debounce and throttle, with cancel, flush and leading/trailing options',
    concepts: ['javascript', 'debounce', 'throttle', 'closures'],
    verified: '2026-12-29',
    goal: 'After this guide you can write the complete debounce and throttle that interviewers ask for, with all options, and use them in React.',
    ask: ['Write `debounce(fn, wait, { leading, trailing, maxWait })` with **`cancel`**, **`flush`** and **`pending`**.', 'Write `throttle(fn, wait, { leading, trailing })`. Can it **share the code**?', 'What happens with **one single call** when both edges are on?', 'How do you use it in **React** so that the last input is not lost?'],
    plain: 'You know the short debounce with one timer. What is missing in it for real use?',
    start: {
      know: 'You have read the easy guide about debounce: one timer that is set again at every call.',
      need: 'We extend this small function step by step. Each option answers one question: run at the **beginning**? at the **end**? at the **latest** when? And: how do I stop it?'
    },
    words: [
      ['Debounce', 'Wait until it has been quiet for a while, then run once.'], ['Throttle', 'Run at most once in each period.'], ['Burst', 'Many calls shortly after each other.'], ['Leading edge', 'The beginning of a burst.'], ['Trailing edge', 'The end of a burst.'], ['maxWait', 'At the latest after this time it runs, even if it is not quiet.'], ['cancel', 'Forget what is waiting.'], ['flush', 'Run now what is waiting.'], ['pending', 'Is something waiting?'],
      ['Frame throttle', 'A throttle that runs once per picture on the screen.']
    ],
    big: [
      { figure: 'edges' },
      { table: { title: 'What do you use when?', head: ['Task', 'Take'], rows: [['Search while typing', 'debounce, trailing'], ['Save a draft', 'debounce, trailing, with `maxWait` and `flush`'], ['Prevent a double click', 'debounce or throttle, only leading'], ['Position while scrolling', 'throttle, both edges']] } }
    ],
    lesson: [
      {
        title: 'The basis: remember the last call',
        body: [
          { word: ['Burst', 'Somebody types "pen": three calls within a moment.'] },
          { word: ['Debounce', 'Out of these three calls becomes one, with the last text.'] },
          { play: { id: 'base', title: 'Try it: the basic version', wait: 300, js: "function debounce(fn, wait) {\n  let timer;\n  return function (...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn.apply(this, args), wait);\n  };\n}\n\nconst search = debounce(text => console.log('searching for', text), 100);\nsearch('p');\nsearch('pe');\nsearch('pen');", task: 'Which values would you see without debounce?' } },
          'For the options we change one thing: we keep `args` **outside** of the timer. Then other functions such as `flush` can reach them too.',
          { think: { q: 'Why `fn.apply(this, args)` and not simply `fn(args)`?', a: '`args` is a list, so it must be spread again. And `this` should be the one with which the function was called, for example if it is a method.' } }
        ]
      },
      {
        title: 'Both edges',
        body: [
          { word: ['Leading edge', 'Good for buttons: react at once, ignore the rest.'] },
          { word: ['Trailing edge', 'Good for searching: wait for the last letter.'] },
          'How do we know that a call is the **first** of a burst? No timer is running yet: `timer === undefined`.',
          'And now the favourite trap of interviewers: both edges are on, and there is only **one** call. Should it run twice? No, once. The trick: take the arguments out **before** you run. Then nothing is left for the end.',
          { lines: { title: 'The most important function', lang: 'js', rows: [
            ['function run() {', ''],
            ['  const a = args, s = self;', 'Take out what is waiting.'],
            ['  args = self = undefined;', 'Tidy up **first**. Now nothing is waiting any more.'],
            ['  if (a) fn.apply(s, a);', 'Only then run, and only if there was something.'],
            ['}', '']
          ] } },
          { demo: 0 },
          { think: { q: 'Why tidy up **before** calling `fn`? Could it not be done afterwards?', a: '`fn` could itself call the debounced function again. If you tidied up afterwards, you would delete this new call.' } }
        ]
      },
      {
        title: 'maxWait: at the latest now',
        body: [
          { word: ['maxWait', 'Somebody types for ten minutes without a pause. With a pure debounce, nothing would be saved for ten minutes.'] },
          'So there is a second timer. It is set only at the **first** call of a burst and is not set again. Whichever timer is due first wins.',
          { figure: 'max' },
          { think: { q: 'A draft: `wait` 500, `maxWait` 2000. How much text can be lost at most if the computer crashes?', a: 'About two seconds of typing. Without `maxWait` everything since the last pause.' } }
        ]
      },
      {
        title: 'cancel, flush and pending',
        body: [
          { word: ['cancel', 'For results that nobody wants any more: the search field was closed.'] },
          { word: ['flush', 'For work that must not be lost: the draft is saved now, because the page is being closed.'] },
          { word: ['pending', 'For the display: "not saved yet".'] },
          'Here is the whole function. Read it with the explanations you already know:',
          { play: { id: 'full', title: 'The complete debounce', wait: 700, js: "function debounce(fn, wait = 0, { leading = false, trailing = true, maxWait } = {}) {\n  let timer, maxTimer, args, self;\n\n  function run() {\n    const a = args, s = self;\n    args = self = undefined;\n    if (a) fn.apply(s, a);\n  }\n  function stop() {\n    clearTimeout(timer);\n    clearTimeout(maxTimer);\n    timer = maxTimer = undefined;\n  }\n  function close() {\n    stop();\n    if (trailing) run();\n    else args = self = undefined;\n  }\n\n  function debounced(...list) {\n    const first = timer === undefined;\n    args = list;\n    self = this;\n    clearTimeout(timer);\n    timer = setTimeout(close, wait);\n    if (first && maxWait !== undefined) maxTimer = setTimeout(close, maxWait);\n    if (first && leading) run();\n  }\n\n  debounced.cancel = () => { stop(); args = self = undefined; };\n  debounced.flush = () => { if (timer !== undefined) close(); };\n  debounced.pending = () => args !== undefined;\n  return debounced;\n}\n\nconst log = name => value => console.log(name + ':', value);\n\nconst both = debounce(log('both edges'), 50, { leading: true });\nboth('a');\n\nconst draft = debounce(log('draft'), 100);\ndraft('Hello');\nconsole.log('waiting?', draft.pending());\ndraft.flush();\nconsole.log('waiting?', draft.pending());\n\nconst gone = debounce(log('gone'), 50);\ngone('x');\ngone.cancel();\n\nconst long = debounce(log('maxWait'), 100, { maxWait: 250 });\nlet n = 0;\nconst t = setInterval(() => { long(++n); if (n === 8) clearInterval(t); }, 50);", task: 'How often does "maxWait" appear, although the calls come every 50 ms without a pause? Remove `maxWait` and compare.' } },
          { think: { q: 'Which one belongs in the cleanup for a search, and which for a draft?', a: 'Search: `cancel`, nobody wants the result. Draft: `flush`, otherwise the last words are lost.' } }
        ]
      },
      {
        title: 'Throttle',
        body: [
          { word: ['Throttle', 'It does not ask "is it quiet?" but "is the last run long enough ago?"'] },
          'The timer here means "**pause**". While it is running, nothing may run. We only remember the last call:',
          { play: { id: 'thr', title: 'The complete throttle', wait: 700, js: "function throttle(fn, wait = 0, { leading = true, trailing = true } = {}) {\n  let timer, args, self;\n\n  function run() {\n    const a = args, s = self;\n    args = self = undefined;\n    fn.apply(s, a);\n  }\n  function startPause() {\n    timer = setTimeout(endPause, wait);\n  }\n  function endPause() {\n    timer = undefined;\n    if (trailing && args) {\n      startPause();\n      run();\n    } else {\n      args = self = undefined;\n    }\n  }\n\n  function throttled(...list) {\n    args = list;\n    self = this;\n    if (timer !== undefined) return;\n    startPause();\n    if (leading) run();\n  }\n  throttled.cancel = () => { clearTimeout(timer); timer = args = self = undefined; };\n  return throttled;\n}\n\nconst move = throttle(x => console.log('position', x), 100);\nlet x = 0;\nconst t = setInterval(() => { move(++x); if (x === 9) clearInterval(t); }, 30);", task: 'Nine calls, but how many runs? The last position is always there. Set `trailing: false` and look at the last value.' } },
          'After a run at the end, `startPause()` begins a **new** pause. So two runs are never closer together than `wait`.',
          { think: { q: 'Why is the trailing edge important when scrolling?', a: 'Without it, the last position could be missing, and the display would show a place where the user no longer is.' } }
        ]
      },
      {
        title: 'Once per picture: throttle with requestAnimationFrame',
        body: [
          'Which `wait` is right for something that moves on the screen? With 100 ms it jumps. With 5 ms you calculate several positions that nobody ever sees, because the screen shows only about 60 pictures per second.',
          { word: ['Frame throttle', 'Do not guess a number. Let the browser say when the next picture comes, with `requestAnimationFrame`.'] },
          { lines: { lang: 'js', rows: [
            ['function onFrame(fn) {', 'No `wait` is needed.'],
            ['  let id, args;', 'The planned picture, and the last arguments.'],
            ['  function run() {', 'Called directly before the next picture.'],
            ['    id = undefined;', 'Nothing is planned any more.'],
            ['    fn(...args);', 'Run with the **newest** values.'],
            ['  }', 'The end of run.'],
            ['  function throttled(...list) {', 'Called as often as events arrive.'],
            ['    args = list;', 'Always remember the newest.'],
            ['    id ??= requestAnimationFrame(run);', 'Plan only if nothing is planned yet.'],
            ['  }', 'The end.'],
            ['  throttled.cancel = () => { cancelAnimationFrame(id); id = undefined; };', 'For the cleanup.'],
            ['  return throttled;', 'The new function.'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'raf', title: 'Try it', run: true, height: 190, task: 'Move the pointer over the box. Compare the two numbers. On a mouse with many reports per second, the difference is large.', html: "<div id=\"box\" style=\"height:120px;border:2px solid gray;position:relative;touch-action:none\">\n  <b id=\"dot\" style=\"position:absolute\">o</b>\n</div>\n<p id=\"out\">move here</p>\n\n<script>\nfunction onFrame(fn) {\n  let id, args;\n  function run() { id = undefined; fn(...args); }\n  return (...list) => { args = list; id ??= requestAnimationFrame(run); };\n}\n\nlet events = 0;\nlet runs = 0;\n\nconst move = onFrame((x, y) => {\n  runs++;\n  dot.style.transform = `translate(${x}px, ${y}px)`;\n  out.textContent = `${events} events, ${runs} runs`;\n});\n\nbox.addEventListener('pointermove', event => {\n  events++;\n  move(event.offsetX, event.offsetY);\n});\n</script>" } },
          '**What does this do better than a timer?** It fits every screen: 60, 90 or 120 pictures per second. It runs at the right moment, before style and layout. And it rests in a hidden tab.',
          '**What does it not do?** It does not limit work that takes long. If `fn` needs 40 ms, every picture is late. And for requests to a server, 60 times per second is far too often. Use a normal throttle there.',
          { think: { q: 'Why do we store the arguments, and not simply ignore all calls until the picture comes?', a: 'Then the **first** position would be shown, and it is already old. The user expects the newest one.' } }
        ]
      },
      {
        title: 'In React',
        body: [
          'The typical mistake: creating the function in the component. At **each** render a new one arises with a timer of its own, and nothing is held back:',
          { code: { label: 'wrong', lang: 'jsx', src: "function Search() {\n  const [text, setText] = useState('');\n  const search = debounce(load, 300);   // new at every render!\n  …\n}" } },
          'So we need a hook that creates it only once, always calls the newest function, and runs what is waiting at the end. You find it in the code walkthrough.',
          'For a **search** there is a simpler way: debounce the **value** and not the function. A small `useDebouncedValue` hook does this, and `useDeferredValue` helps if only the drawing is slow.',
          { think: { q: 'The user types and immediately closes the tab. Does the cleanup of the effect run?', a: 'No, the page is simply gone. So listen for `visibilitychange` as well, and call `flush` when the page is hidden.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Sharing the code', body: [
        'Throttle can be seen as a debounce with `maxWait` equal to `wait` and the leading edge on. Lodash does it like this. With a simple version, however, two runs can come closer together than `wait`. Two short functions are easier to explain.'
      ] },
      { title: 'Clocks that jump', body: [
        'Some versions compare times with `Date.now()`. If the clock of the computer is set, this goes wrong. `performance.now()` only runs forward.'
      ] },
      { title: 'Errors in fn', body: [
        'The trailing run comes from a timer. A `try` around `search(text)` does not catch anything, because it is long over. Handle errors inside `fn`.'
      ] },
      { title: 'What about the return value?', body: [
        'The caller cannot get a result, because `fn` runs only later. Better show a state: "saving", "saved", "failed".'
      ] }
    ],
    walk: [
      'The hook for React, with everything from the last step:',
      { code: { label: 'useDebouncedCallback.js', lang: 'jsx', src: "import { useEffect, useRef, useState } from 'react';\nimport { debounce } from './debounce.js';\n\nexport function useDebouncedCallback(fn, wait, options) {\n  const latest = useRef(fn);\n  useEffect(() => { latest.current = fn; });\n\n  const [debounced] = useState(() =>\n    debounce((...args) => latest.current(...args), wait, options));\n\n  useEffect(() => {\n    const onHide = () => {\n      if (document.visibilityState === 'hidden') debounced.flush();\n    };\n    document.addEventListener('visibilitychange', onHide);\n    return () => {\n      document.removeEventListener('visibilitychange', onHide);\n      debounced.flush();\n    };\n  }, [debounced]);\n\n  return debounced;\n}", notes: [
        '**`latest`** always contains the newest function, so that it sees the newest state.',
        '**`useState(() => …)`** creates the debounced function exactly once.',
        '**`flush`** in two cases: the component disappears, or the page is hidden.'
      ] } },
      { code: { label: 'Note.jsx', lang: 'jsx', src: "export function Note({ save }) {\n  const [text, setText] = useState('');\n  const saveLater = useDebouncedCallback(save, 500, { maxWait: 2000 });\n\n  return (\n    <label>\n      Note\n      <textarea\n        value={text}\n        onChange={event => {\n          setText(event.target.value);\n          saveLater(event.target.value);\n        }}\n      />\n    </label>\n  );\n}", notes: ['**`setText`** runs at once, so typing feels normal. Only **saving** waits.'] } },
      { demo: 1 }
    ],
    mistakes: [
      { wrong: 'With both edges, one call runs twice.', right: 'Take the arguments out before running. Then it runs once.' },
      { wrong: 'Tidying up after `fn`.', right: 'Before it. Otherwise a new call from inside `fn` is lost.' },
      { wrong: 'Always `cancel` in the cleanup.', right: 'For a draft `flush`, otherwise the last words are gone.' },
      { wrong: 'Creating the function at each render.', right: 'Once, with `useState(() => …)` or in an effect.' },
      { wrong: 'Throttle without the trailing edge for positions.', right: 'Then the last position is missing.' }
    ],
    say: [
      'Debounce waits until it is quiet, throttle runs at most once per period. I keep the last arguments outside of the timer, so that flush and cancel can reach them.',
      'Before I run, I take the arguments out. So a single call with both edges runs only once, and a nested call is not lost. With maxWait there is a second timer that is not set again.',
      'In throttle the timer means pause, and after a run at the end a new pause begins. In React I create the function once, and call flush in the cleanup and when the page is hidden, so that no draft is lost.'
    ],
    follow: [
      ['Why not simply take lodash?', 'In a product, gladly, if it is already there. In the interview they want to see whether you understand it. And I should know what `flush` and `maxWait` do.'],
      ['How do you test it without waiting?', 'With fake timers: `vi.useFakeTimers()` and `vi.advanceTimersByTime(500)`.'],
      ['What if both edges are switched off?', 'Then it never runs. I would throw an error, because it is surely a mistake.'],
      ['How do you prevent an old search answer from overwriting a new one?', 'Debounce does not solve that. For this I cancel the old request with an `AbortController`.'],
      ['When do you use `requestAnimationFrame` in place of a throttle with a time?', 'For everything that changes the picture: position, size, drawing. It runs once per picture, with the newest values. For requests or saving I use a time.']
    ],
    quiz: [
      ['Which edge for a search while typing?', 'The trailing one.'],
      ['Both edges, one call. How often does it run?', 'Once.'],
      ['Which timer is set again at each call: `wait` or `maxWait`?', 'Only that of `wait`.'],
      ['What does `flush` do?', 'It runs at once what is waiting.'],
      ['What does the timer mean in throttle?', 'A pause in which nothing runs.'],
      ['Where do you create the function in React?', 'Once, not at each render.'],
      ['How often does a frame throttle run on a screen with 120 pictures per second?', 'At most 120 times per second, once per picture.']
    ],
    takeaways: [
      'Debounce: "was it quiet?" Throttle: "long enough ago?"',
      'First take out the arguments, then run.',
      '`maxWait` is a second timer that is not set again.',
      '`cancel` for a search, `flush` for a draft.',
      'In React only one function for the whole time.',
      'For movements: `requestAnimationFrame` with the newest arguments, and no guessed time.'
    ],
    figures: [
      {
        id: 'edges', viewBox: '0 0 360 200', title: 'When does it run?',
        desc: 'Five calls in a burst. Debounce leading runs at the first, trailing after the pause at the end. Throttle runs regularly.',
        caption: 'Grey: calls. Green: runs.',
        svg: `${T(8, 30, 'calls', 'd-bold')}${[0, 1, 2, 3, 4].map(i => `<circle class="f-grey" cx="${110 + i * 34}" cy="25" r="8"/>`).join('')}${T(8, 74, 'leading', 'd-bold')}<circle class="f-green" cx="110" cy="69" r="9"/>${T(8, 118, 'trailing', 'd-bold')}<circle class="f-green" cx="310" cy="113" r="9"/><path class="d-line d-dash" fill="none" d="M246 113 H298"/>${T(272, 104, 'wait', 'd-dim d-small d-mid')}${T(8, 162, 'throttle', 'd-bold')}${[110, 178, 246].map(x => `<circle class="f-green" cx="${x}" cy="157" r="9"/>`).join('')}${T(330, 190, 'time', 'd-dim d-small d-mid')}${A('M110 186 H306')}`
      },
      {
        id: 'max', viewBox: '0 0 360 150', title: 'Two timers',
        desc: 'The wait timer is set again at each call. The maxWait timer runs through from the first call and wins in the end.',
        caption: 'If nobody pauses, the lower timer decides.',
        svg: `${T(8, 34, 'wait', 'd-bold')}${[0, 1, 2, 3].map(i => B(92 + i * 46, 14, 42, 30, 'f-blue', '')).join('')}${B(276, 14, 60, 30, 'f-grey', '…')}${T(8, 88, 'maxWait', 'd-bold')}${B(92, 68, 184, 30, 'f-yellow', '')}<path class="d-line d-dash" fill="none" d="M276 6 V120"/>${T(276, 138, 'runs here', 'd-bold d-mid')}`
      }
    ],
    demos: [
      {
        title: 'Click quickly',
        intro: 'Choose the edges, click several times in a row, then wait. The pause is 600 ms.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="de-l"> leading</label><label><input type="checkbox" class="de-t" checked> trailing</label><button type="button" class="de-b">Click me</button></div><div class="demo-stage"><p>Calls: <b class="de-c">0</b>, runs: <b class="de-r">0</b></p></div><p class="demo-readout de-o" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let t, c = 0, r = 0, args;
          const run = where => { if (args === undefined) return false; const a = args; args = undefined; r++; $('.de-r').textContent = r; G.put($('.de-o'), 'Runs at the ' + where + ' with call number ' + a + '.'); return true; };
          $('.de-b').addEventListener('click', () => { const first = t === undefined; c++; $('.de-c').textContent = c; args = c; clearTimeout(t); t = setTimeout(() => { t = undefined; if (!$('.de-t').checked) { args = undefined; G.put($('.de-o'), 'The burst is over. Trailing is off, so nothing runs.'); } else if (!run('end')) G.put($('.de-o'), 'The burst is over. The only call has already run, so not a second time.'); }, 600); if (first && $('.de-l').checked) run('beginning'); });
          G.put($('.de-o'), 'Click several times.');
          return () => clearTimeout(t);
        },
        read: 'Switch both on and click only once. It runs once, not twice.'
      },
      {
        title: 'Your draft',
        intro: 'Type. It is saved 800 ms after the last letter.',
        markup: `<div class="demo-controls"><label>Note <input class="dr-i"></label><button type="button" class="dr-x">Close with flush</button><button type="button" class="dr-c">Close with cancel</button></div><div class="demo-stage"><p>Saved: <b class="dr-s">nothing yet</b></p></div><p class="demo-readout dr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let t;
          const save = () => { clearTimeout(t); t = undefined; $('.dr-s').textContent = $('.dr-i').value || 'empty text'; };
          $('.dr-i').addEventListener('input', () => { clearTimeout(t); G.put($('.dr-r'), 'pending: true'); t = setTimeout(() => { save(); G.put($('.dr-r'), 'Saved. pending: false'); }, 800); });
          $('.dr-x').addEventListener('click', () => { const w = t !== undefined; if (w) save(); G.put($('.dr-r'), w ? 'flush has saved the last letters.' : 'Nothing was waiting.'); });
          $('.dr-c').addEventListener('click', () => { const w = t !== undefined; clearTimeout(t); t = undefined; G.put($('.dr-r'), w ? 'cancel has thrown away the last letters.' : 'Nothing was waiting.'); });
          G.put($('.dr-r'), 'Type something and quickly press one of the buttons.');
          return () => clearTimeout(t);
        },
        read: 'Try both ways of closing directly after typing.'
      }
    ],
    prereqs: [['debounce', 'the short version with one timer'], ['closures', 'why the function remembers its timer'], ['this-rules', 'what `this` is']],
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
      good: ['Keep the latest arguments outside the timer and take them out before calling `fn`, so one call runs once and nested calls survive. `maxWait` is a second timer that is not restarted.', 'Throttle treats the timer as a pause and starts a new one after a trailing run. `cancel` drops a search, `flush` saves a draft, also on `visibilitychange`.'],
      code: { lang: 'js', tags: ['javascript', 'debounce', 'throttle'], src: "function run() {\n  const a = args, s = self;\n  args = self = undefined;   // tidy up first\n  if (a) fn.apply(s, a);\n}" }
    }
  });
})();
