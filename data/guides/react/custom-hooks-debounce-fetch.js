(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('custom-hooks-debounce-fetch', {
    schema: 3,
    id: 'custom-hooks-debounce-fetch',
    track: 'react',
    order: 14,
    level: 'Medium',
    title: 'Write custom hooks: useDebouncedValue and a small, correct useFetch',
    concepts: ['react', 'hooks', 'async', 'patterns'],
    verified: '2026-12-29',
    goal: 'After this guide you can write two small hooks of your own, for a search that waits and for loading data without a race.',
    ask: ['Write `useDebouncedValue(value, delay)`.', 'Write a small, correct `useFetch(url)` with loading, error, data and `url = null`.', 'Why do `options` as an object lead to an **endless loop**?', 'When do you stop building your own `useFetch` and take TanStack Query?'],
    plain: 'How do you take logic out of a component, so that others can use it with one line?',
    start: {
      know: 'You know `useState` and `useEffect` with cleanup, and you have seen the fetch race. You have written debounce as a function. New here is debounce as a hook, with a value instead of a call.',
      need: 'A **custom hook** is nothing magic: a normal function that calls other hooks. We build two and join them into a search.'
    },
    words: [
      ['Custom hook', 'Your own function that uses hooks. Its name begins with `use`.'], ['Debounce', 'Wait until it has been quiet for a moment.'], ['Delay', 'How long you wait, in milliseconds.'], ['Status', 'One word for the state: idle, loading, ok or error.'], ['Derived value', 'Something that you calculate instead of storing it.'], ['Object identity', 'Two objects with the same content are still two objects.'], ['Cache', 'A store for answers that you already have.']
    ],
    big: [
      { figure: 'flow' },
      { code: { label: 'how it should look at the end', lang: 'jsx', src: "const [text, setText] = useState('');\nconst term = useDebouncedValue(text, 300);\nconst { status, data } = useFetch(term ? '/api/search?q=' + encodeURIComponent(term) : null);" } },
      'Three lines, and each has one task: what the user types, what we search for, and what comes back.'
    ],
    lesson: [
      {
        title: 'What is a custom hook?',
        body: [
          { word: ['Custom hook', 'If two components contain the same hooks and the same logic, take them out into a function.'] },
          { lines: { title: 'before and after', lang: 'jsx', rows: [
            ['// in every component again', 'The old way: these lines are repeated in each component.'],
            ['const [width, setWidth] = useState(window.innerWidth);', 'The width of the window as a state.'],
            ['useEffect(() => {', 'Listening to the window is something outside React, so it needs an effect.'],
            ['  const update = () => setWidth(window.innerWidth);', 'Read the new width and store it. This starts a render.'],
            ['  window.addEventListener(\'resize\', update);', 'Call it whenever the size changes.'],
            ['  return () => window.removeEventListener(\'resize\', update);', 'Stop listening when the component disappears.'],
            ['}, []);', ''],
            ['// taken out', 'The new way: the same lines, taken out into a function.'],
            ['function useWindowWidth() {', 'Its name begins with `use`, because it calls hooks.'],
            ['  … the same lines …', 'Nothing inside has changed.'],
            ['  return width;', 'The component only needs the width, so this is all we give back.'],
            ['}', ''],
            ['const width = useWindowWidth();', 'Any component now gets the width with one line.']
          ] } },
          'Important: components share the **code**, not the state. Each component that calls the hook gets a `width` of its own.',
          { think: { q: 'Why must the name begin with `use`?', a: 'So that the linter knows that the rules of hooks apply: only at the top level, always in the same order.' } }
        ]
      },
      {
        title: 'useDebouncedValue',
        body: [
          { word: ['Debounce', 'The user types "pen". We do not want to search for "p", "pe" and "pen", but only once at the end.'] },
          { word: ['Delay', '300 ms is a good value for a search: short enough for people, long enough between two letters.'] },
          { lines: { title: 'The complete hook', lang: 'jsx', rows: [
            ['function useDebouncedValue(value, delay) {', 'Takes the value that changes quickly, and the time in milliseconds.'],
            ['  const [debounced, setDebounced] = useState(value);', 'A second copy that lags behind.'],
            ['  useEffect(() => {', 'After each change of the value …'],
            ['    const id = setTimeout(() => setDebounced(value), delay);', '… set a timer.'],
            ['    return () => clearTimeout(id);', 'If the next letter comes, the old timer is cleared **before**.'],
            ['  }, [value, delay]);', 'Run again if one of the two changes.'],
            ['  return debounced;', 'The calm value. The component gets it like any other.'],
            ['}', 'The end.']
          ] } },
          { stepper: 'type' },
          { think: { q: 'What would happen without `clearTimeout`?', a: 'Every letter would arrive, only 300 ms later. That is a delay and not a debounce.' } }
        ]
      },
      {
        title: 'One status instead of three states',
        body: [
          'Many people begin with `data`, `loading` and `error` as three states. Then nonsense is possible: `loading` and `error` at the same time.',
          { word: ['Status', 'One object with one word is clearer:'] },
          { table: { title: 'The four states', head: ['Status', 'Meaning', 'With it'], rows: [['`idle`', 'nothing requested (`url` is `null`)', ''], ['`loading`', 'on its way', ''], ['`ok`', 'arrived', '`data`'], ['`error`', 'failed', '`error`']] } },
          'Why allow `null` at all? Because you may not write `if (term) useFetch(…)`. Hooks must always run. So you always call it, and say with `null`: "nothing to do at the moment".',
          { think: { q: 'Where does "idle" appear in the search?', a: 'When the field is empty. Then you show a hint, not a spinner and not "no results".' } }
        ]
      },
      {
        title: 'useFetch',
        body: [
          'Now everything you know from the fetch race comes in: a controller per run, `response.ok`, and a check before each setter.',
          { lines: { title: 'first version', lang: 'jsx', rows: [
            ['function useFetch(url) {', 'The hook gets the address, or `null` if there is nothing to load.'],
            ['  const [result, setResult] = useState({ url: null });', 'One state for the answer, together with the address it belongs to.'],
            ['  useEffect(() => {', 'Loading happens in an effect, after the drawing.'],
            ['    if (!url) return;', 'No address: nothing to do.'],
            ['    const controller = new AbortController();', 'One controller for this request.'],
            ['    const { signal } = controller;', 'Take the signal out of the controller. It says whether the request was cancelled.'],
            ['    async function load() {', 'An effect function must not be `async` itself. So we write an `async` function inside it.'],
            ['      try {', 'Loading can fail, so watch for errors.'],
            ['        const response = await fetch(url, { signal });', 'The signal makes the request cancellable.'],
            ['        if (!response.ok) throw new Error(\'Status \' + response.status);', '`fetch` does not treat 404 or 500 as an error. We do.'],
            ['        const data = await response.json();', 'Read the data.'],
            ['        if (!signal.aborted) setResult({ url, status: \'ok\', data });', 'Store it only if this request was not cancelled in the meantime.'],
            ['      } catch (error) {', 'The network has failed, or we threw the error ourselves.'],
            ['        if (!signal.aborted) setResult({ url, status: \'error\', error });', 'A cancelled request ends here too. We ignore it.'],
            ['      }', ''],
            ['    }', ''],
            ['    load();', 'Start.'],
            ['    return () => controller.abort();', 'When the address changes or the component disappears, cancel the old request.'],
            ['  }, [url]);', 'Run again for each new address.'],
            ['  if (!url) return { status: \'idle\' };', 'Without an address, the hook is "idle", which means that it has nothing to do.'],
            ['  if (result.url !== url) return { status: \'loading\' };', 'The stored answer belongs to another address. So the right one is still on its way.'],
            ['  return result;', 'It fits: give back the result.'],
            ['}', '']
          ] } },
          { word: ['Derived value', 'Look at the end: `loading` is stored nowhere. We compare: does the stored answer belong to the address asked for? If not, we are loading.'] },
          'This also avoids a small lie: directly after a change, the hook never returns the **old** data for the new address.',
          { think: { q: 'Why does `setResult({ status: \'loading\' })` not stand at the beginning of the effect?', a: 'It would cause one more render, and between the two the old data would be visible for a moment. Comparing is simpler and always right.' } }
        ]
      },
      {
        title: 'The trap with options',
        body: [
          'Now someone wants headers: `useFetch(url, { headers: { … } })`. The linter demands `options` in the list. And then the page sends requests without end.',
          { word: ['Object identity', '`{ a: 1 } === { a: 1 }` is false. In JSX a **new** object is created at every render.'] },
          { play: { id: 'same', title: 'Try it: the same, but not equal', wait: 100, js: "let last;\nlet requests = 0;\n\nfunction render() {\n  const options = { headers: { lang: 'en' } };\n  const changed = !Object.is(last, options);\n  if (changed) { requests++; last = options; }\n}\n\nfor (let i = 0; i < 5; i++) render();\nconsole.log('requests:', requests);", task: 'Move `const options` in front of the function `render`. How many requests now?' } },
          { ordered: ['Render: a new `options` object.', 'The effect sees a change and loads.', 'The answer calls `setResult`: a new render.', 'Back to 1.'] },
          'Three ways out: pass only simple values (`useFetch(url, language)`), create the object **outside** the component, or, best, put headers into one shared `api` function.',
          { think: { q: 'Would switching off the linter rule help?', a: 'The loop would be gone. But then the hook would no longer react if the headers really change. You would have swapped one mistake for another.' } }
        ]
      },
      {
        title: 'When to stop',
        body: [
          { word: ['Cache', 'Our `useFetch` has none. Two components with the same address send two requests. Going back in the browser loads everything again.'] },
          { table: { title: 'What is still missing', head: ['Wish', 'Our hook', 'TanStack Query'], rows: [['No race', 'yes', 'yes'], ['Cache', 'no', 'yes'], ['One request for several components', 'no', 'yes'], ['Try again after an error', 'no', 'yes'], ['Refresh in the background', 'no', 'yes']] } },
          'You could build all this. But then you have written a library. As soon as you want the second point from the list, take a finished one.',
          'So that the change is easy later: components should not call `useFetch` directly, but hooks such as `useProductSearch(term)`. Then you only replace the inside.',
          { demo: 0 },
          { think: { q: 'Why do interviewers ask for `useFetch` all the same?', a: 'It shows in 20 lines whether you understand effects, cleanup, races and object identity.' } }
        ]
      },
      {
        title: 'What happens on the server?',
        body: [
          'With Next.js and similar frameworks, your component also runs on the **server**, to create the first HTML. This is called SSR (server-side rendering). There is no browser there: no `window`, no `localStorage`, no screen. Two things follow for hooks of your own.',
          '**First: effects do not run on the server.** So `useFetch` loads nothing there. The HTML contains only "Loading…". The data is only requested when the JavaScript has arrived in the browser. The visitor waits twice: for the page, and then for the data.',
          'That is the real reason why, in such a project, you load data in the server component or in a library that supports SSR, and not in an effect.',
          '**Second: what you read during the render must exist everywhere.**',
          { lines: { title: 'useWindowWidth on the server', lang: 'jsx', rows: [
            ['useState(window.innerWidth)', '**Crash** on the server: `window is not defined`.'],
            ["useState(typeof window === 'undefined' ? 0 : window.innerWidth)", 'No crash. But the server writes 0 and the browser calculates 1280. The two do not match, and React reports a **hydration mismatch**.'],
            ['useSyncExternalStore(subscribe, () => window.innerWidth, () => 0)', 'Right. The third function gives the value for the server **and** for the first render in the browser. Only then does the real one come.']
          ] } },
          'The rule: the **first** render in the browser must give exactly the same as the server. Everything that only the browser knows comes afterwards.',
          'For a width there is something even simpler: CSS. A media query knows the width before any JavaScript runs, and nothing jumps.',
          { think: { q: 'Does `useDebouncedValue` need a change for the server?', a: 'No. It returns the start value at the first render, on the server and in the browser. The timer is in an effect and only starts in the browser.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Debounce the value or the function?', body: [
        'Debouncing the value is easier in React: no function that must stay the same over all renders. For saving, where the last call must not be lost, a debounced function with `flush` is better.'
      ] },
      { title: 'And useDeferredValue?', body: [
        'It helps if **drawing** is slow. It does not wait for a fixed time and does not save any requests. So for requests: debounce.'
      ] },
      { title: 'encodeURIComponent', body: [
        'If someone searches for "pen & bag", the `&` would begin a new parameter. `encodeURIComponent` makes `%26` out of it. Or take `URLSearchParams`.'
      ] },
      { title: 'How do you test hooks?', body: [
        '`renderHook` from React Testing Library calls a hook without a component of its own. With fake timers you check: after 299 ms the old value, after 300 ms the new one.'
      ] }
    ],
    walk: [
      'Both hooks and the search that uses them:',
      { code: { label: 'hooks.jsx', lang: 'jsx', src: "function useDebouncedValue(value, delay) {\n  const [debounced, setDebounced] = useState(value);\n  useEffect(() => {\n    const id = setTimeout(() => setDebounced(value), delay);\n    return () => clearTimeout(id);\n  }, [value, delay]);\n  return debounced;\n}\n\nfunction useFetch(url) {\n  const [result, setResult] = useState({ url: null });\n\n  useEffect(() => {\n    if (!url) return;\n    const controller = new AbortController();\n    const { signal } = controller;\n\n    async function load() {\n      try {\n        const response = await fetch(url, { signal });\n        if (!response.ok) throw new Error('Status ' + response.status);\n        const data = await response.json();\n        if (!signal.aborted) setResult({ url, status: 'ok', data });\n      } catch (error) {\n        if (!signal.aborted) setResult({ url, status: 'error', error });\n      }\n    }\n    load();\n    return () => controller.abort();\n  }, [url]);\n\n  if (!url) return { status: 'idle' };\n  if (result.url !== url) return { status: 'loading' };\n  return result;\n}" } },
      { code: { label: 'Search.jsx', lang: 'jsx', src: "function Search() {\n  const [text, setText] = useState('');\n  const term = useDebouncedValue(text.trim(), 300);\n  const { status, data } = useFetch(\n    term ? '/api/search?q=' + encodeURIComponent(term) : null\n  );\n\n  return (\n    <section>\n      <label>Search <input type=\"search\" value={text} onChange={e => setText(e.target.value)} /></label>\n      <p role=\"status\">\n        {status === 'idle' && 'Type a product name.'}\n        {status === 'loading' && 'Searching…'}\n        {status === 'error' && 'The search is not available at the moment.'}\n        {status === 'ok' && data.length + ' results'}\n      </p>\n      {status === 'ok' && <ul>{data.map(p => <li key={p.id}>{p.name}</li>)}</ul>}\n    </section>\n  );\n}", notes: [
        '**The field gets `text`**, not `term`. Otherwise the letters would appear late.',
        '**`trim()`**: a space at the end does not start a new search.',
        '**`role="status"`**: a screen reader reads out the result.'
      ] } },
      { demo: 1 }
    ],
    mistakes: [
      { wrong: 'With a debounce there is no race.', right: 'Two requests can still overlap. `useFetch` must cancel the older one.' },
      { wrong: 'The same hook means the same state.', right: 'Only the same code. Each component has its own state.' },
      { wrong: '`if (term) useFetch(url)`', right: 'Always call it, and pass `null`.' },
      { wrong: 'An object as a dependency.', right: 'It is new at every render. Use simple values.' },
      { wrong: 'The field shows the delayed value.', right: 'The field needs the immediate one, only the request uses the delayed one.' },
      { wrong: 'Reading `window` or `localStorage` in the start value of `useState`.', right: 'It does not exist on the server. Read it in an effect, or with `useSyncExternalStore` and a value for the server.' }
    ],
    say: [
      'useDebouncedValue keeps a second copy and updates it with a timer in an effect. The cleanup clears the timer, so that only the last value gets through.',
      'useFetch takes an address or null. Each run has its own AbortController, checks response.ok, and stores the address together with the answer. Loading is derived: the stored address does not match the current one.',
      'I avoid objects as dependencies, because they are new at every render. And as soon as I need a cache or shared requests, I take TanStack Query.'
    ],
    follow: [
      ['How can the user try again after an error?', 'Return a function `retry` that increases a counter, and put the counter into the dependency list.'],
      ['Would you build in `onSuccess`?', 'Better not. The component sees the result and can react. Otherwise you have the next function as a dependency.'],
      ['Why not `useEffect(async () => …)`?', 'An effect must return a cleanup or nothing. An async function returns a promise.'],
      ['What about `use(promise)` in React 19?', 'It reads a promise with Suspense. But the promise must come from outside or from a cache. If you create it during the render, a new one arises each time.'],
      ['Does `useFetch` work with server rendering?', 'It does not crash, but effects do not run on the server. So the HTML contains only the loading state, and the data comes late. There I load on the server.']
    ],
    quiz: [
      ['What makes a function a custom hook?', 'It calls other hooks, and its name begins with `use`.'],
      ['Which line makes a debounce out of a delay?', '`return () => clearTimeout(id);`'],
      ['What does `url = null` mean?', 'Nothing to load at the moment.'],
      ['How do we recognise "loading"?', 'The stored address is not the current one.'],
      ['Why does `{ headers }` in the call lead to a loop?', 'A new object arises at every render, and the effect starts again.'],
      ['When do you take TanStack Query?', 'As soon as you need a cache, shared requests or retries.'],
      ['Do effects run during server rendering?', 'No, only in the browser.']
    ],
    takeaways: [
      'A custom hook shares code, not state.',
      'Debounce: timer plus `clearTimeout` in the cleanup.',
      'One status, and derive "loading".',
      'Simple values in the dependency list.',
      'Do not rebuild a library.'
    ],
    figures: [
      {
        id: 'flow', viewBox: '0 0 360 200', title: 'From the letter to the result',
        desc: 'Input text goes to useDebouncedValue, which gives term after 300 ms, then useFetch, which gives status and data.',
        caption: 'Each hook has one single task.',
        svg: `${B(8, 14, 130, 46, 'f-blue', 'text', 'at every key')}${A('M138 37 H206')}${T(172, 28, '300 ms', 'd-dim d-small d-mid')}${B(210, 14, 142, 46, 'f-yellow', 'term', 'when it is quiet')}${A('M281 60 V88')}${B(210, 92, 142, 46, 'f-yellow', 'useFetch', 'request')}${A('M210 115 H142')}${B(8, 92, 130, 46, 'f-green', 'status, data', 'for the page')}${T(180, 180, 'p, pe, pen: three keys, one request', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'type', viewBox: '0 0 360 130', title: 'Someone types "pe"',
        desc: 'p sets a timer. e clears it and sets a new one. After 300 ms of quiet the debounced value becomes pe.',
        svg: frames([
          ['The field is empty, no timer.', `${B(8, 20, 104, 48, 'f-blue', '""', 'value')}${B(128, 20, 104, 48, 'f-grey', 'timer', 'none')}${B(248, 20, 104, 48, 'f-grey', '""', 'debounced')}`],
          ['"p" is typed. The effect sets a timer for "p".', `${B(8, 20, 104, 48, 'f-blue', '"p"', 'value')}${B(128, 20, 104, 48, 'f-yellow', 'timer', 'for "p"')}${B(248, 20, 104, 48, 'f-grey', '""', 'debounced')}`],
          ['"e" follows quickly. First the cleanup clears the old timer, then a new one is set.', `${B(8, 20, 104, 48, 'f-blue', '"pe"', 'value')}${B(128, 20, 104, 48, 'f-yellow', 'timer', 'for "pe"')}${B(248, 20, 104, 48, 'f-grey', '""', 'debounced')}`],
          ['300 ms of quiet. The timer rings, and only "pe" gets through.', `${B(8, 20, 104, 48, 'f-blue', '"pe"', 'value')}${B(128, 20, 104, 48, 'f-grey', 'timer', 'done')}${B(248, 20, 104, 48, 'f-green', '"pe"', 'debounced')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Own hook or library?',
        intro: 'What would you choose?',
        markup: `<div class="demo-stage"><b class="ol-q"></b></div><div class="demo-controls"><button type="button" data-a="own">A small hook of my own</button><button type="button" data-a="lib">TanStack Query</button><button type="button" data-a="none">Neither</button><button type="button" class="ol-n">Next</button></div><p class="demo-readout ol-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = { own: 'a small hook', lib: 'TanStack Query', none: 'neither' };
          const Q = [['An interview task, 30 minutes', 'own', 'They want to see what you understand.'], ['The user profile is needed in the header, in the menu and on the page', 'lib', 'One request for all three, and a cache.'], ['A page in Next.js that shows an article', 'none', 'A server component loads the data directly, without an effect.'], ['A tiny internal page with one single request', 'own', 'A library would be more than the page itself.'], ['A list that should refresh when the window is active again', 'lib', 'It is built in.']]; let at = 0;
          function draw() { G.put($('.ol-q'), Q[at][0]); G.put($('.ol-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.ol-r'), (b.dataset.a === Q[at][1] ? 'I would do that too. ' : 'I would take ' + N[Q[at][1]] + '. ') + Q[at][2]));
          $('.ol-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'How many wishes from the table do you have? From two on, take the library.'
      },
      {
        title: 'Count the requests',
        intro: 'Type a word. How many requests would there be with and without a debounce of 400 ms?',
        markup: `<div class="demo-controls"><label>Search <input class="cr-i"></label></div><div class="demo-stage"><p>Without debounce: <b class="cr-a">0</b> requests</p><p>With debounce: <b class="cr-b">0</b> requests</p></div><p class="demo-readout cr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let a = 0, b = 0, t;
          $('.cr-i').addEventListener('input', () => { $('.cr-a').textContent = ++a; clearTimeout(t); G.put($('.cr-r'), 'Waiting until it is quiet…'); t = setTimeout(() => { $('.cr-b').textContent = ++b; G.put($('.cr-r'), 'Now the search for "' + $('.cr-i').value + '" would start.'); }, 400); });
          G.put($('.cr-r'), 'Type quickly, then slowly.');
          return () => clearTimeout(t);
        },
        read: 'If you type slowly, both numbers are the same. That is why you still need the protection against the race.'
      }
    ],
    prereqs: [['useeffect-deps-cleanup', 'effect and cleanup'], ['fix-fetch-race', 'why late answers are dangerous'], ['rules-of-hooks', 'why hooks always have to run']],
    related: ['fix-fetch-race', 'useeffect-deps-cleanup', 'rules-of-hooks', 'tanstack-query-mfe', 'debounce-throttle-full', 'throttle-leading-trailing', 'debounce'],
    staff: [
      'Hide `useFetch` behind hooks named after the product, so that a later move to a library touches a handful of files.',
      'Accept strings and numbers in shared hooks, and build objects inside the effect.',
      'Treat the delay as a product setting: measure typing speed, server time and cost per search.',
      'Two components with the same address are two requests. That is the signal to switch to a shared cache.'
    ],
    sources: [
      ['React Docs: Reusing Logic with Custom Hooks', 'https://react.dev/learn/reusing-logic-with-custom-hooks'],
      ['React Docs: useEffect, fetching data', 'https://react.dev/reference/react/useEffect#fetching-data-with-effects'],
      ['React Docs: useDeferredValue', 'https://react.dev/reference/react/useDeferredValue'],
      ['MDN: encodeURIComponent()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent']
    ],
    portal: { good: ['`useDebouncedValue`: state plus a timer in an effect on `[value, delay]`, with `clearTimeout` as the cleanup.', '`useFetch(url)`: skip on `null`, abort in the cleanup, check `res.ok` and `signal.aborted`, and store the address with the result.'], code: { lang: 'jsx', tags: ['react', 'hooks', 'async'], src: 'useEffect(() => {\n  const id = setTimeout(() => setDebounced(value), delay);\n  return () => clearTimeout(id); // without this it is only a delay\n}, [value, delay]);' } },
  });
})();
