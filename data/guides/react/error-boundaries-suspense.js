(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('error-boundaries-suspense', {
    schema: 3,
    id: 'error-boundaries-suspense',
    track: 'react',
    order: 19,
    level: 'Medium',
    title: 'Compose Error Boundaries and Suspense so one broken widget does not blank the page',
    concepts: ['react', 'errors', 'suspense', 'resilience'],
    verified: '2026-12-29',
    goal: 'After this guide you can protect a page so that one broken part does not take everything with it, and offer a proper "Try again".',
    ask: ['Why does **one** error in a component make the **whole** page white?', 'What does an **error boundary** not catch?', 'Does `<ErrorBoundary>` stand around `<Suspense>`, or the other way round?', 'How do you build a "Try again" that really works?'],
    plain: 'One box on the page has an error. Why is the whole page gone, and how do you prevent it?',
    start: {
      know: 'You know components, `try … catch`, and that loading data can fail.',
      need: 'We draw borders around parts of the page. Inside such a border there are three states: **not ready yet**, **failed** and **there**. For the first two React has its own tools.'
    },
    words: [
      ['Error boundary', 'A component that catches errors from the parts below it.'], ['Fallback', 'What is shown instead.'], ['Suspense', 'Shows a fallback as long as something below it is not ready.'], ['To suspend', 'A component says: I have to wait.'], ['Reset', 'Put the boundary back, so that it tries again.'], ['resetKeys', 'Values at whose change the boundary resets itself.'], ['Blast radius', 'How much of the page is lost at one error.']
    ],
    big: [
      { figure: 'blast' },
      { table: { title: 'Two questions, two tools', head: ['Question', 'Tool', 'Shows'], rows: [['Is it not ready yet?', '`<Suspense>`', 'grey bars, a spinner'], ['Has it failed?', '`<ErrorBoundary>`', 'a message and "Try again"']] } }
    ],
    lesson: [
      {
        title: 'Why everything goes white',
        body: [
          'A component reads `user.address.city`, but `address` is missing. It throws an error while rendering. React has no HTML for it.',
          'If nobody catches the error, React removes the **whole** app. This is done on purpose: a half page could show wrong things, for example the balance of another account.',
          { word: ['Blast radius', 'How far does the damage reach? Without a border: everything. With one border around each box: only this box.'] },
          { think: { q: 'Why does `try { return <Reviews /> } catch …` not help?', a: '`<Reviews />` only describes what should be there. React calls the component **later**. By then your `try` is long over.' } }
        ]
      },
      {
        title: 'Build the boundary',
        body: [
          { word: ['Error boundary', 'It is the only thing for which you still need a **class** today. There is no hook for it.'] },
          { lines: { title: 'The smallest version', lang: 'jsx', rows: [
            ['class ErrorBoundary extends Component {', 'A component as a class.'],
            ['  state = { error: null };', 'At the beginning everything is fine.'],
            ['  static getDerivedStateFromError(error) {', 'React calls this if something below throws.'],
            ['    return { error };', 'The new state.'],
            ['  }', 'The end of this method.'],
            ['  componentDidCatch(error, info) { report(error, info); }', 'The place for reporting it.'],
            ['  render() {', 'What is shown:'],
            ['    return this.state.error ? <p>…failed</p> : this.props.children;', 'Fallback or the normal content.'],
            ['  }', 'The end of this method.'],
            ['}', 'The end of the class.']
          ] } },
          { word: ['Fallback', 'Say what is missing and what one can do: "The reviews cannot be shown at the moment. Try again." Not: "Something went wrong."'] },
          'In projects you usually take the package `react-error-boundary`. It is exactly this class, with a few extras.',
          { think: { q: 'What is the difference between the two methods?', a: '`getDerivedStateFromError` decides what is shown. It must only calculate. `componentDidCatch` comes later and may do something, such as reporting.' } }
        ]
      },
      {
        title: 'What it does not catch',
        body: [
          'A boundary catches errors **while rendering** (and in effects). It does not catch:',
          { ordered: ['Errors in **event handlers**, such as `onClick`.', 'Errors in `setTimeout` and in promises that nobody reads.', 'Errors on the **server**.', 'Errors in the boundary **itself**. For this you need another one further out.'] },
          { demo: 0 },
          'In a handler use `try … catch` and show the message **near the button**. That is better for the user anyway: the page is still there, only the saving has failed.',
          { think: { q: 'Why does React not remove the page if an `onClick` fails?', a: 'The page is already finished and still right. The error does not make the display wrong.' } }
        ]
      },
      {
        title: 'Report errors in one place',
        body: [
          'Each boundary can report in `componentDidCatch`. But then somebody forgets it in one of twenty boundaries. And errors that **no** boundary catches never get there. Since React 19 you can say it once, where the app starts:',
          { lines: { title: 'main.jsx', lang: 'jsx', rows: [
            ["createRoot(document.getElementById('root'), {", 'The second argument takes settings.'],
            ['  onCaughtError(error, info) {', 'A boundary has caught it. Only one part of the page is affected.'],
            ["    report('part', error, info.componentStack);", '`report` is your own function, which sends it to a service.'],
            ['  },', 'The end.'],
            ['  onUncaughtError(error, info) {', '**Nobody** has caught it. The page is white.'],
            ["    report('whole page', error, info.componentStack);", 'This one is urgent.'],
            ['  },', 'The end.'],
            ['  onRecoverableError(error, info) {', 'React has helped itself, for example after HTML that did not match.'],
            ["    report('repaired', error, info.componentStack);", 'The user noticed little. But look at it, if it comes often.'],
            ['  }', 'The end.'],
            ['}).render(<App />);', 'Start as always.']
          ] } },
          '`componentStack` is the way through your components: `at Price, at ProductCard, at Page`. The normal stack trace shows only functions, often with shortened names. This one tells you **which place on the page** it was.',
          { table: { title: 'How urgent is it?', head: ['Function', 'What does the visitor see?', 'What do you do?'], rows: [
            ['`onUncaughtError`', 'a white page', 'alarm, at any time'],
            ['`onCaughtError`', 'a message in one part', 'look at it today'],
            ['`onRecoverableError`', 'mostly nothing', 'collect, and look at it once a week']
          ] } },
          'Errors in `onClick` and in timers do not arrive here, because React has nothing to do with them. For these there are `window.addEventListener(\'error\', …)` and `\'unhandledrejection\'`. Tools such as Sentry register all of this for you.',
          { think: { q: 'Is `onCaughtError` a replacement for the boundary?', a: 'No. It only **reports**. What the visitor sees instead of the broken part is still decided by the boundary.' } }
        ]
      },
      {
        title: 'Suspense for waiting',
        body: [
          { word: ['Suspense', 'It shows a fallback as long as something **below** it is waiting.'] },
          { word: ['To suspend', 'A component waits if it calls `use(promise)` with an unfinished promise, or if its code is still being loaded with `lazy`.'] },
          { code: { label: 'waiting with use', lang: 'jsx', src: "function Reviews({ promise }) {\n  const reviews = use(promise);   // waits here\n  return <ul>{reviews.map(r => <li key={r.id}>{r.text}</li>)}</ul>;\n}" } },
          'In `Reviews` there is no `if (loading)`. The component is written as if the data were already there.',
          'And if the promise **fails**? Then `use` throws the error, and it goes past Suspense to the nearest error boundary. So the order follows:',
          { code: { label: 'boundary outside, Suspense inside', lang: 'jsx', src: "<ErrorBoundary>\n  <Suspense fallback={<GreyBars />}>\n    <Reviews promise={promise} />\n  </Suspense>\n</ErrorBoundary>" } },
          { think: { q: 'What would happen the other way round, with Suspense outside?', a: 'It would work. But when the content waits again after a reset, the outer Suspense would hide the boundary too. Inside, only the smallest possible place waits.' } }
        ]
      },
      {
        title: 'One failure from beginning to end',
        body: [
          { stepper: 'life' },
          'The other boxes of the page notice nothing of all this.',
          { think: { q: 'How large should the grey bars be?', a: 'About as large as the later content. Otherwise the page jumps when the data arrives.' } }
        ]
      },
      {
        title: 'A "Try again" that works',
        body: [
          { word: ['Reset', 'Setting `error` to `null` is only half of it. The boundary shows the content again. But the **cause** is still there: the same failed promise. So it fails again at once.'] },
          'First remove the cause, then reset:',
          { ordered: ['Create a **new** promise (send the request again).', 'Set `error` back to `null`.'] },
          { word: ['resetKeys', 'And if the user goes to another product? The boundary stays mounted and still shows the old error. Give it a `key` with the product id. Then React creates it anew.'] },
          { code: { label: 'a new product, a new boundary', lang: 'jsx', src: "<ErrorBoundary key={productId}>…</ErrorBoundary>" } },
          { demo: 1 },
          { think: { q: 'Where do you put boundaries on a product page?', a: 'One around the whole app as a last safety net, one per page, and one around each independent box, such as reviews and recommendations. **Not** between things that belong together: a price without its total is worse than a clear error.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Never create the promise in the render', body: [
        '`use(fetch(…))` directly in the component creates a **new** promise at every render, and so it waits for ever. It must come from outside: from a parent, a cache, a library or a server component.'
      ] },
      { title: 'With TanStack Query', body: [
        '`useSuspenseQuery` waits and throws exactly as described here. `QueryErrorResetBoundary` helps with the "Try again", because it also throws away the stored error.'
      ] },
      { title: 'In Next.js', body: [
        'There you do not write the class yourself: a file `error.tsx` is the boundary of a page, and `loading.tsx` is its Suspense.'
      ] },
      { title: 'Report it', body: [
        'With boundaries, errors become quieter: nobody complains about a white page any more. So send every caught error to a service such as Sentry, together with the name of the box.'
      ] }
    ],
    walk: [
      'All together: a boundary with "Try again", and a box that uses it.',
      { code: { label: 'ErrorBoundary.jsx', lang: 'jsx', src: "class ErrorBoundary extends Component {\n  state = { error: null };\n\n  static getDerivedStateFromError(error) {\n    return { error };\n  }\n\n  componentDidCatch(error, info) {\n    this.props.onError?.(error, info);\n  }\n\n  retry = () => {\n    this.props.onRetry?.();\n    this.setState({ error: null });\n  };\n\n  render() {\n    if (!this.state.error) return this.props.children;\n    return (\n      <div role=\"alert\">\n        <p>{this.props.title} cannot be shown at the moment.</p>\n        <button onClick={this.retry}>Try again</button>\n      </div>\n    );\n  }\n}" } },
      { code: { label: 'ReviewsBox.jsx', lang: 'jsx', src: "function Reviews({ promise }) {\n  const reviews = use(promise);\n  return <ul>{reviews.map(r => <li key={r.id}>{r.text}</li>)}</ul>;\n}\n\nfunction ReviewsBox({ load }) {\n  const [promise, setPromise] = useState(load);\n\n  return (\n    <section>\n      <h2>Reviews</h2>\n      <ErrorBoundary title=\"The reviews\" onRetry={() => setPromise(load())}>\n        <Suspense fallback={<p>Loading reviews…</p>}>\n          <Reviews promise={promise} />\n        </Suspense>\n      </ErrorBoundary>\n    </section>\n  );\n}", notes: [
        '**`useState(load)`** calls `load` once and keeps the promise. So it is the same at every render.',
        '**`onRetry`** creates a new promise first. Then the boundary resets itself.',
        '**The heading** stands outside. It stays visible even if the content fails.'
      ] } }
    ],
    mistakes: [
      { wrong: 'One boundary around the app is enough.', right: 'Then the message is prettier, but everything is still gone. Protect individual parts.' },
      { wrong: 'It also catches errors in `onClick`.', right: 'No. Use `try … catch` there.' },
      { wrong: 'Suspense shows its fallback if loading fails.', right: 'Only while waiting. Errors go to the boundary.' },
      { wrong: '"Try again" only sets the error to `null`.', right: 'The same failed promise throws at once again. Create a new one.' },
      { wrong: 'After changing the page, the error is gone.', right: 'The boundary stays mounted. Give it a `key`.' }
    ],
    say: [
      'If a component throws while rendering and nobody catches it, React unmounts the whole tree, so that nothing wrong is displayed. An error boundary limits the damage to one part.',
      'It does not catch handlers, timers, the server and itself. In handlers I use try and catch.',
      'The boundary stands outside, Suspense inside: waiting and failing are two different questions. For "Try again" I first create a new request and then reset the boundary. A key resets it when the content changes.'
    ],
    follow: [
      ['Write the class yourself, or take a package?', '`react-error-boundary`. But I can explain what is inside, because it is only about twenty lines.'],
      ['Should every failed request end in a boundary?', 'No. "No results" or "wrong password" are normal answers. The boundary is for what makes it impossible to show the part.'],
      ['How do you test it?', 'Render a component that throws, and check that the message appears and the rest of the page remains. Then press "Try again".'],
      ['Why do I see the error twice in development?', 'React tries to render once more before it gives up, and it also logs the error. In the finished version this looks quieter.'],
      ['Where do you report rendering errors?', 'At the root, with `onCaughtError`, `onUncaughtError` and `onRecoverableError` of `createRoot`. So no boundary can forget it. In addition the global `error` and `unhandledrejection` events.']
    ],
    quiz: [
      ['What does React do with an uncaught error while rendering?', 'It removes the whole app.'],
      ['Which method decides what is shown?', '`getDerivedStateFromError`.'],
      ['Name two things that a boundary does not catch.', 'Event handlers and timers. Also the server and itself.'],
      ['Who shows something while waiting?', '`<Suspense>`'],
      ['Which one stands outside?', 'The error boundary.'],
      ['What must happen first at "Try again"?', 'The cause must go: a new request.'],
      ['Which function is called if no boundary catches the error?', '`onUncaughtError`.']
    ],
    takeaways: [
      'Without a border, one error takes everything with it.',
      'Boundary = failed, Suspense = not ready yet.',
      'Boundary outside, Suspense inside.',
      'Handlers need `try … catch`.',
      'Try again: new promise, then reset.',
      'Report once at the root, and separate caught from uncaught.'
    ],
    figures: [
      {
        id: 'blast', viewBox: '0 0 360 190', title: 'The same error, with and without borders',
        desc: 'Left without a boundary: the whole page is lost. Right with a boundary per box: only the reviews are lost.',
        caption: 'One border around each independent part.',
        svg: `${T(86, 18, 'without', 'd-bold d-mid')}${B(8, 28, 156, 150, 'f-red', 'white page')}${T(274, 18, 'with borders', 'd-bold d-mid')}${B(196, 28, 156, 150, 'f-grey', '')}${B(206, 38, 136, 38, 'f-green', 'product')}${B(206, 84, 136, 38, 'f-red', 'reviews', 'Try again')}${B(206, 130, 136, 38, 'f-green', 'similar')}`
      }
    ],
    steppers: [
      {
        id: 'life', viewBox: '0 0 360 170', title: 'The life of one box',
        desc: 'Waiting: Suspense shows grey bars. The promise fails: boundary shows a message. Try again: waiting again. Then the content.',
        svg: frames([
          ['Reviews calls use(promise) and has to wait. Suspense shows its fallback.', `${B(8, 8, 344, 120, 'f-blue', '')}${T(20, 28, 'ErrorBoundary', 'd-dim d-small d-text')}${B(24, 38, 312, 80, 'f-yellow', 'Loading reviews…', 'Suspense')}`],
          ['The promise fails. use throws. The error passes Suspense and reaches the boundary.', `${B(8, 8, 344, 120, 'f-red', 'The reviews cannot be shown', 'ErrorBoundary: Try again')}`],
          ['The user presses "Try again". A new promise, the boundary resets itself: waiting again.', `${B(8, 8, 344, 120, 'f-blue', '')}${T(20, 28, 'ErrorBoundary', 'd-dim d-small d-text')}${B(24, 38, 312, 80, 'f-yellow', 'Loading reviews…', 'Suspense')}`],
          ['This time it works. The content is there.', `${B(8, 8, 344, 120, 'f-blue', '')}${T(20, 28, 'ErrorBoundary', 'd-dim d-small d-text')}${B(24, 38, 312, 80, 'f-green', '3 reviews', 'content')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Who catches it?',
        intro: 'Where does this error go?',
        markup: `<div class="demo-stage"><b class="wc-q"></b></div><div class="demo-controls"><button type="button" data-a="b">Error boundary</button><button type="button" data-a="t">try … catch of my own</button><button type="button" data-a="s">Suspense</button><button type="button" class="wc-n">Next</button></div><p class="demo-readout wc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['A component reads user.address.city, and address is missing', 'b', 'An error while rendering.'], ['Saving in onClick fails', 't', 'Handlers do not belong to rendering.'], ['use(promise), and the promise is rejected', 'b', 'use throws the error while rendering.'], ['use(promise), and the promise is not finished yet', 's', 'That is no error, only waiting.'], ['An error inside setTimeout', 't', 'It runs outside of React.'], ['useEffect throws an error', 'b', 'Effects are covered too.']]; let at = 0;
          function draw() { G.put($('.wc-q'), Q[at][0]); G.put($('.wc-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.wc-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'No. ') + Q[at][2]));
          $('.wc-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The question: does it happen while React is rendering?'
      },
      {
        title: 'Try again, but properly',
        intro: 'The first request has failed. The server is working again now. Which "Try again" helps?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="ta-c"> Send a new request</label><button type="button" class="ta-b">Try again</button><button type="button" class="ta-x">From the beginning</button></div><div class="demo-stage"><p>Box: <b class="ta-s"></b></p></div><p class="demo-readout ta-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let t;
          const reset = () => { clearTimeout(t); G.put($('.ta-s'), 'The reviews cannot be shown.'); G.put($('.ta-r'), 'Press "Try again", first without the tick.'); };
          $('.ta-b').addEventListener('click', () => { clearTimeout(t); if (!$('.ta-c').checked) { G.put($('.ta-s'), 'The reviews cannot be shown.'); G.put($('.ta-r'), 'The boundary was reset, but it read the same failed promise. Failed again at once.'); return; } G.put($('.ta-s'), 'Loading reviews…'); G.put($('.ta-r'), 'A new promise. Suspense takes over.'); t = setTimeout(() => { G.put($('.ta-s'), '3 reviews'); G.put($('.ta-r'), 'It worked.'); }, 900); });
          $('.ta-x').addEventListener('click', reset); reset(); return () => clearTimeout(t);
        },
        read: 'A promise ends only once. A failed one stays failed for ever.'
      }
    ],
    prereqs: [['what-causes-rerender', 'what rendering means'], ['fix-fetch-race', 'how loading can go wrong'], ['async-js', 'promises and errors']],
    related: ['react-lazy-code-splitting', 'use-hook-suspense', 'async-errors-boundaries', 'mfe-fault-isolation-degradation', 'frontend-error-monitoring', 'class-lifecycle-hooks'],
    staff: [
      'Before you isolate a part, ask whether the page is still true without it. Prices and totals fail together.',
      'Report from the root with `onCaughtError` and `onUncaughtError`, and add the name of the card so that the owner is alerted.',
      'Trigger each boundary on purpose in a test, and design its fallback like any other page.',
      'Remember that an error on the server inside Suspense is tried again in the browser before the boundary shows anything.'
    ],
    sources: [
      ['React Docs: Catching rendering errors with an Error Boundary', 'https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary'],
      ['React Docs: Suspense', 'https://react.dev/reference/react/Suspense'],
      ['React Docs: createRoot, error options', 'https://react.dev/reference/react-dom/client/createRoot'],
      ['react-error-boundary', 'https://github.com/bvaughn/react-error-boundary'],
      ['Next.js Docs: error.js', 'https://nextjs.org/docs/app/api-reference/file-conventions/error'],
      ['React Docs: createRoot, error handlers', 'https://react.dev/reference/react-dom/client/createRoot']
    ],
    portal: {
      good: ['Boundary outside, Suspense inside: waiting shows the skeleton, and a failure shows a message with a retry in this one box.', 'It misses handlers, timers, the server and itself. Reset with a `key` or `resetKeys`, and create a new request before you retry.'],
      code: { lang: 'jsx', tags: ['react', 'errors', 'suspense'], src: "<ErrorBoundary key={id} title=\"The reviews\" onRetry={() => setPromise(load())}>\n  <Suspense fallback={<GreyBars />}><Reviews promise={promise} /></Suspense>\n</ErrorBoundary>" }
    }
  });
})();
