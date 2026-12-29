(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('use-transition-deferred', {
    schema: 3,
    id: 'use-transition-deferred',
    track: 'modern-react',
    order: 2,
    level: 'Medium',
    title: 'useTransition and useDeferredValue: keeping typing responsive',
    concepts: ['react', 'concurrent rendering', 'useTransition', 'useDeferredValue', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you know how a field stays fast although a large list behind it renders slowly, and which of the two hooks fits.',
    ask: ['What is the difference between an **urgent** update and a **transition**?', 'What happens to a **half-finished** render when the next letter comes?', 'When `useTransition`, when `useDeferredValue`? Why do both need `memo`?', 'How does this differ from a **debounce**?'],
    plain: 'You type into a search field, and each letter appears late, because the list below has to be rebuilt. How do you give the letter priority?',
    start: {
      know: 'You know state, renders and `memo`.',
      need: 'Until now, all state changes were equally important. Now we learn to tell React: "This one at once, that one when there is time."'
    },
    words: [
      ['Main thread', 'The one worker of the browser. It can do only one thing at a time.'], ['Urgent update', 'Must be visible at once: typing, clicking.'], ['Transition', 'An update that may wait and may be interrupted.'], ['startTransition', 'Marks updates as a transition.'], ['isPending', 'True as long as the transition is running.'], ['useDeferredValue', 'Gives a copy of a value that may lag behind.'], ['Interruptible', 'React can stop in the middle and do something more important first.'], ['memo', 'Skips a component if its props are the same.']
    ],
    big: [
      { figure: 'lanes' },
      'Both hooks do the same in the end: they split one render into **two**. The first is small and urgent. The second is large and may wait.',
      { table: { title: 'Which one?', head: ['Situation', 'Hook'], rows: [['You call the setter yourself', '`useTransition`'], ['You only receive the value, for example as a prop', '`useDeferredValue`']] } }
    ],
    lesson: [
      {
        title: 'Why the letter waits',
        body: [
          { word: ['Main thread', 'JavaScript, layout and painting share one worker. As long as React renders a list for 200 ms, the browser cannot show a letter.'] },
          { lines: { title: 'one state for both', lang: 'jsx', rows: [
            ['function Search({ products }) {', 'The component gets all products.'],
            ['  const [text, setText] = useState(\'\');', 'One single state for the field and the list.'],
            ['  return (', ''],
            ['    <>', ''],
            ['      <input value={text} onChange={e => setText(e.target.value)} />', 'The field shows `text`. Each key press changes it and starts a render.'],
            ['      <ProductList products={products} query={text} />', 'The slow list uses the same `text`. So it renders at each key press too.'],
            ['    </>', ''],
            ['  );', ''],
            ['}', '']
          ] } },
          'One change of `text`, one render: field **and** list together. The field must wait until the list is ready.',
          { word: ['Urgent update', 'What the user does directly must be visible at once. The list may come a moment later. Nobody minds that.'] },
          { think: { q: 'What should you try first, before you use one of these hooks?', a: 'To make the list itself faster: fewer rows, pages, no expensive calculation. The hooks do not make anything faster, they only change the order.' } }
        ]
      },
      {
        title: 'useTransition: two states',
        body: [
          { word: ['Transition', 'We split it: `text` for the field, `query` for the list. Only `query` is set as a transition.'] },
          { word: ['startTransition', 'Everything you set inside it may wait.'] },
          { lines: { title: 'separated', lang: 'jsx', rows: [
            ['const [text, setText] = useState(\'\');', 'The text in the field. It must always be up to date.'],
            ['const [query, setQuery] = useState(\'\');', 'The search term for the list. It may lag behind a little.'],
            ['const [isPending, startTransition] = useTransition();', '`startTransition` marks a change as "not urgent". `isPending` says whether it is still being worked on.'],
            ['function change(event) {', 'Called for each key press.'],
            ['  const next = event.target.value;', 'Read the new text.'],
            ['  setText(next);', 'The urgent change: the letter appears at once.'],
            ['  startTransition(() => setQuery(next));', 'The change that may wait. If a new letter arrives, React stops this work and begins again with the new text.'],
            ['}', ''],
            ['<input value={text} onChange={change} />', 'The field uses the urgent state.'],
            ['<ProductList products={products} query={query} />', 'The list uses the other one.']
          ] } },
          { word: ['isPending', 'Show with it that something is coming, for example the list a little paler: `style={{ opacity: isPending ? 0.6 : 1 }}`.'] },
          '**Important:** never put the state of the **field** into the transition. React would show the old text again, and letters would get lost.',
          { think: { q: 'How many renders do you letter cause now?', a: 'Two: one urgent with the new `text`, then one for the list with the new `query`. (And `isPending` is set in the first.)' } }
        ]
      },
      {
        title: 'What does "interruptible" mean?',
        body: [
          { word: ['Interruptible', 'React renders a transition in small portions. After about 5 ms it looks: is there something more important?'] },
          { stepper: 'inter' },
          'If a new letter comes, React throws the half-finished list away and begins again with the newer word. So intermediate results that nobody wants to see are never finished.',
          'The limit: React can pause only **between** components. One single component that calculates for 200 ms cannot be interrupted.',
          { demo: 0 },
          { think: { q: 'Is the total amount of work smaller?', a: 'No, rather larger, because started renders are thrown away. It only **feels** faster, because the field reacts at once.' } }
        ]
      },
      {
        title: 'Build it yourself: work in small portions',
        body: [
          'What React does inside is no magic. Work that can be paused looks like this: do a little, look at the clock, give the browser its turn, go on.',
          { play: { id: 'slices', title: 'Try it: a long calculation with breaks', task: 'Set `portion` to 1000. What happens to the letter?', js: "const portion = 5;                                       // milliseconds\nconst pause = () => new Promise(done => setTimeout(done, 0));\nconst busy = ms => { const end = performance.now() + ms; while (performance.now() < end); };\n\nasync function renderList(rows, isOutdated) {\n  let since = performance.now();\n  for (let i = 0; i < rows; i++) {\n    busy(1);                                             // draw one row\n    if (performance.now() - since > portion) {\n      await pause();                                     // the browser may do something else\n      if (isOutdated()) return 'thrown away after ' + (i + 1) + ' rows';\n      since = performance.now();\n    }\n  }\n  return 'finished';\n}\n\nlet word = 'p';\nsetTimeout(() => { word = 'pe'; console.log('letter arrived'); }, 20);\nrenderList(60, () => word !== 'p').then(result => console.log('list for \"p\":', result));" } },
          'React does the same with **components** in place of rows. After each one it can pause. That is why a single component with a loop of 200 ms cannot be interrupted: there is no gap in it at which React could look at the clock.',
          'For such a component you have the same two remedies as here: divide the work into small components, or move the calculation into a web worker.',
          { think: { q: 'Why may React throw away a half-finished render without any harm?', a: 'Rendering only calculates. Nothing has been changed on the page yet. This is why a component must not change anything outside while rendering: it could run and then be thrown away.' } }
        ]
      },
      {
        title: 'Without memo it does not work',
        body: [
          'This is the part that is most often forgotten. In the urgent render, `Search` runs from the beginning. And with it all its children, also the slow list!',
          { word: ['memo', 'Only if the list is wrapped in `memo`, can React skip it in the first render, because `query` is still the old one.'] },
          { lines: { title: 'What happens in the urgent render', lang: 'text', rows: [
            ['without memo', 'field: new. List: is rendered as well, 200 ms. Nothing gained.'],
            ['with memo', 'field: new. List: same props, skipped. Ready in 1 ms.']
          ] } },
          { code: { label: 'necessary', lang: 'jsx', src: "const ProductList = memo(function ProductList({ products, query }) {\n  const hits = products.filter(p => p.name.toLowerCase().includes(query.toLowerCase()));\n  return <ul>{hits.map(p => <li key={p.id}>{p.name}</li>)}</ul>;\n});" } },
          'If the project uses the React Compiler, it does this for you.',
          { think: { q: 'The list also gets `onSelect={() => …}`. Does `memo` still help?', a: 'No, the function is new every time. Then you need `useCallback`, or the compiler.' } }
        ]
      },
      {
        title: 'useDeferredValue: when you only receive the value',
        body: [
          { word: ['useDeferredValue', 'You are the list, and `query` comes as a prop. You cannot change the setter. So you make a copy that may lag behind.'] },
          { lines: { title: 'in the receiving component', lang: 'jsx', rows: [
            ['function Results({ query, products }) {', 'The component receives `query` from outside. It has no influence on how it is set.'],
            ['  const slowQuery = useDeferredValue(query);', 'A copy of the value that may lag behind.'],
            ['  const isOld = query !== slowQuery;', 'As long as the two differ, the list still shows the old result.'],
            ['  return (', ''],
            ['    <div style={{ opacity: isOld ? 0.6 : 1 }}>', 'So we make it paler during this time.'],
            ['      <ProductList products={products} query={slowQuery} />', 'The slow list gets the late value. It must be wrapped in `memo`, otherwise it renders with the old value too.'],
            ['    </div>', ''],
            ['  );', ''],
            ['}', '']
          ] } },
          'First render: `slowQuery` is still the old value, the `memo` list is skipped. Then a second render in the background with the new one.',
          'Here you calculate "outdated" yourself: the two values are different.',
          { think: { q: 'Which one would you take if you could use both?', a: '`useTransition` if you also want `isPending` or change several states. `useDeferredValue` if it should be only one line.' } }
        ]
      },
      {
        title: 'Not the same as a debounce',
        body: [
          { table: { title: 'Two different tools', head: ['', 'Debounce', 'Transition'], rows: [['Waits for a fixed time', 'yes, e.g. 300 ms', 'no, begins at once'], ['On a fast device', 'still waits', 'practically no delay'], ['Can the work be interrupted?', 'no', 'yes'], ['Fewer requests', '**yes**', '**no**'], ['Good for', 'requests to the server', 'expensive rendering']] } },
          'So for a search on the server: debounce. For a search in 5,000 products that are already there: transition. Sometimes both.',
          'Transitions also help with **loading**: if a component inside one waits (Suspense), the old page stays visible instead of a spinner. That is how routers change pages.',
          { demo: 1 },
          { think: { q: 'After an `await` inside `startTransition` you call another setter. Is it still a transition?', a: 'No, the mark is lost after the first `await`. Write `startTransition(() => …)` around it again.' } }
        ]
      },
      {
        title: 'The third one: useOptimistic',
        body: [
          'There is one more hook that belongs to transitions. Think of a "like". The request runs in a transition, so the page would only change when the answer has come. But the user wants to see something at once.',
          { word: ['useOptimistic', 'You show a **guess** while the transition is running. When it is finished, React throws the guess away and shows the real state.'] },
          { lines: { title: 'A guess in three lines', lang: 'jsx', rows: [
            ['const [shown, setShown] = useOptimistic(liked);', 'Shows `liked`, as long as nothing is running.'],
            ['startTransition(async () => {', 'The work begins. The transition lasts until the function is finished.'],
            ['  setShown(true);', 'The guess. It is visible **at once**, although we are in a transition.'],
            ['  await sendLike();', 'Wait for the server.'],
            ['  startTransition(() => setLiked(true));', 'The real state. After an `await`, the mark is needed again.'],
            ['});', 'Now the guess disappears, and `liked` counts.']
          ] } },
          'Notice how the three hooks fit together:',
          { table: { title: 'Three hooks around one transition', head: ['Hook', 'What does it show in the meantime?'], rows: [
            ['`useTransition`', 'the **old** state, and `isPending`'],
            ['`useDeferredValue`', 'the **old** value, until the new one is ready'],
            ['`useOptimistic`', 'already the **expected** new state']
          ] } },
          'If the request fails, you never call `setLiked`. The guess disappears, and the heart is empty again. You only have to show the message yourself.',
          { play: { id: 'guess', title: 'Try it: a guess that is taken back', task: 'Let the first request fail as well. What does the last line show?', js: "let real = { likes: 10 };\nconst show = (text, value) => console.log(text.padEnd(16), value);\n\nasync function like(send) {\n  const guess = real.likes + 1;\n  show('at once:', guess);                       // the guess\n  try {\n    real = { likes: await send() };              // the truth from the server\n  } catch {\n    show('message:', 'could not be saved');\n  }\n  show('afterwards:', real.likes);               // the guess is gone in any case\n}\n\nlike(async () => 11).then(() => like(async () => { throw new Error('offline'); }));" } },
          { think: { q: 'Why must `setShown` be called inside a transition or an action?', a: 'React needs to know when the guess ends. It ends together with the transition. Without one, it would have no end, and React warns.' } }
        ]
      }
    ],
    deeper: [
      { title: 'How does React know what is important?', body: [
        'Inside, React works with "lanes". Clicks and typing are in a fast lane, transitions in a slow one. If something arrives in the fast lane, it is served first.'
      ] },
      { title: 'Start value for useDeferredValue', body: [
        'Since React 19 there is a second argument: `useDeferredValue(query, \'\')`. At the first render it uses this start value, so that the page appears quickly.'
      ] },
      { title: 'Measuring', body: [
        'Always look in a finished build with a slowed-down processor. In development everything is slower, and on a fast computer you do not see the problem.'
      ] },
      { title: 'Actions', body: [
        'Since React 19, `startTransition` also accepts async functions. `isPending` stays true until they are finished. Forms use exactly this.'
      ] }
    ],
    walk: [
      'The complete search. Compare the two marked lines with the first version:',
      { code: { label: 'Search.jsx', lang: 'jsx', src: "const ProductList = memo(function ProductList({ products, query, onRender }) {\n  onRender?.(query);\n  const word = query.trim().toLowerCase();\n  const hits = products.filter(p => p.name.toLowerCase().includes(word));\n  return (\n    <>\n      <p role=\"status\">{hits.length} products</p>\n      <ul>{hits.map(p => <li key={p.id}>{p.name}</li>)}</ul>\n    </>\n  );\n});\n\nfunction Search({ products, onRender }) {\n  const [text, setText] = useState('');\n  const [query, setQuery] = useState('');\n  const [isPending, startTransition] = useTransition();\n\n  function change(event) {\n    const next = event.target.value;\n    setText(next);\n    startTransition(() => setQuery(next));\n  }\n\n  return (\n    <section>\n      <label>Search <input value={text} onChange={change} /></label>\n      <div aria-busy={isPending} style={{ opacity: isPending ? 0.6 : 1 }}>\n        <ProductList products={products} query={query} onRender={onRender} />\n      </div>\n    </section>\n  );\n}", notes: [
        '**`setText`** is outside, **`setQuery`** inside the transition.',
        '**`memo`** around the list. Without it, everything would be in vain.',
        '**`aria-busy`** tells a screen reader that the area is still changing.',
        '**`onRender`** is only for counting in a test.'
      ] } }
    ],
    mistakes: [
      { wrong: 'A transition makes the list faster.', right: 'It makes it interruptible. The work is the same.' },
      { wrong: 'Putting the text of the field into the transition too.', right: 'The field needs an urgent state, otherwise letters get lost.' },
      { wrong: 'Forgetting `memo`.', right: 'Then the slow list renders in the urgent render too.' },
      { wrong: 'Now we send fewer requests.', right: 'No. For this you need a debounce.' },
      { wrong: '`useDeferredValue` waits for a fixed time.', right: 'It begins at once, and can be interrupted.' },
      { wrong: 'Calling the function of `useOptimistic` outside of an action or a transition.', right: 'Put it into `startTransition` or the `action` of a form. Otherwise the guess has no end.' }
    ],
    say: [
      'If one letter changes the field and a slow list, both render together, and the letter has to wait. I separate the two: the input is an urgent update, the query for the list becomes a transition.',
      'If I own the setter, I take useTransition. If I only receive the value, useDeferredValue. React then renders the list in the background, and if a new letter comes, it throws the half-finished one away.',
      'This works only if the list is skipped in the urgent render, so with memo or the compiler. It saves neither work nor requests. So first I make the list smaller, and for requests I use a debounce.'
    ],
    follow: [
      ['The field still stutters. Where do you look?', 'Is `memo` missing? Is there a new prop each time? Is one single component slow? And is it really React, or the layout of thousands of elements?'],
      ['Can you use both at once?', 'For the same value it makes no sense. One of them is enough.'],
      ['Why does the old list stay, and not a spinner?', 'React shows a transition only when it is ready. Until then the last finished picture stays.'],
      ['Since which version?', 'Since React 18, with `createRoot`.'],
      ['What does `useOptimistic` have to do with transitions?', 'The guess is shown exactly as long as the transition runs. Then the real state counts again, whether it has changed or not.']
    ],
    quiz: [
      ['Which state must never be in a transition?', 'That of a controlled field.'],
      ['What does React do with a half-finished transition when a new letter comes?', 'It throws it away and begins again.'],
      ['Why does the slow list need `memo`?', 'So that it is skipped in the urgent render.'],
      ['When `useDeferredValue`?', 'If you only receive the value and do not set it yourself.'],
      ['Does a transition save requests?', 'No.'],
      ['Where can React pause?', 'Between two components, not in the middle of one.'],
      ['Can React interrupt one component that calculates for 200 ms?', 'No, it only pauses **between** components.']
    ],
    takeaways: [
      'First the letter, then the list.',
      'Own setter: `useTransition`. Received value: `useDeferredValue`.',
      '`memo` always belongs to it.',
      'Other order, not less work.',
      'Requests: debounce.'
    ],
    figures: [
      {
        id: 'lanes', viewBox: '0 0 360 200', title: 'One render or two',
        desc: 'Before: letter and list together, the letter appears after 200 ms. After: letter at once, the list follows.',
        caption: 'The time is the same. But the letter is there at once.',
        svg: `${T(8, 18, 'before', 'd-bold')}${B(8, 28, 290, 40, 'f-red', 'letter + list')}${T(326, 53, 'seen', 'd-bold d-mid')}${T(8, 104, 'after', 'd-bold')}${B(8, 114, 60, 40, 'f-green', 'letter')}${B(74, 114, 224, 40, 'f-yellow', 'list, in the background')}${A('M38 154 V178')}${T(48, 188, 'seen', 'd-bold d-text')}${A('M298 154 V178')}${T(298, 194, 'seen', 'd-bold d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'inter', viewBox: '0 0 360 170', title: 'A letter comes in between',
        desc: 'React renders the list for p. Then e is typed. The half list for p is thrown away, pe is shown in the field, then the list for pe is rendered.',
        svg: frames([
          ['"p" is typed. The field shows it at once.', `${B(8, 14, 100, 46, 'f-green', 'p', 'field')}${B(130, 14, 222, 46, 'f-grey', 'list', 'still the old one')}`],
          ['In the background, React begins with the list for "p". One third is done.', `${B(8, 14, 100, 46, 'f-green', 'p', 'field')}${B(130, 14, 222, 46, 'f-grey', '')}${B(130, 14, 74, 46, 'f-yellow', 'list p')}`],
          ['"e" is typed. More important! React stops, and shows "pe" in the field.', `${B(8, 14, 100, 46, 'f-green', 'pe', 'field')}${B(130, 14, 222, 46, 'f-grey', '')}${B(130, 14, 74, 46, 'f-red', 'list p')}${T(130, 100, 'thrown away, nobody needs it', 'd-text')}`],
          ['Now the list for "pe". Nothing comes in between, so it is finished and shown.', `${B(8, 14, 100, 46, 'f-green', 'pe', 'field')}${B(130, 14, 222, 46, 'f-green', 'list pe', 'finished')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Feel the difference',
        intro: 'We block the browser on purpose, as a slow list would. Type quickly.',
        markup: `<div class="demo-controls"><label>Search <input class="tr-i" autocomplete="off"></label><label><input type="checkbox" class="tr-c"> With a transition (in small portions)</label></div><div class="demo-stage"><p>List for: <b class="tr-l">nothing yet</b></p></div><p class="demo-readout tr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let job = 0, t, thrown = 0;
          const burn = ms => { const e = performance.now() + ms; while (performance.now() < e); };
          $('.tr-i').addEventListener('input', () => { const v = $('.tr-i').value, me = ++job; clearTimeout(t); if (!$('.tr-c').checked) { burn(150); $('.tr-l').textContent = v || 'nothing'; G.put($('.tr-r'), 'Blocked for 150 ms. Your next letter had to wait.'); return; } let part = 0; const step = () => { if (me !== job) return; burn(5); if (++part < 30) t = setTimeout(step); else { $('.tr-l').textContent = v || 'nothing'; G.put($('.tr-r'), 'Done in 30 small portions. Lists thrown away: ' + thrown + '.'); } }; if (part === 0 && $('.tr-r').textContent.startsWith('Working')) thrown++; G.put($('.tr-r'), 'Working in portions…'); t = setTimeout(step); });
          G.put($('.tr-r'), 'First without, then with the tick.');
          return () => clearTimeout(t);
        },
        read: 'This demo rebuilds the idea with timers. React does it more cleverly, but it feels the same.'
      },
      {
        title: 'Debounce or transition?',
        intro: 'What does this case need?',
        markup: `<div class="demo-stage"><b class="dt-q"></b></div><div class="demo-controls"><button type="button" data-a="deb">Debounce</button><button type="button" data-a="tra">Transition</button><button type="button" data-a="non">Neither</button><button type="button" class="dt-n">Next</button></div><p class="demo-readout dt-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = { deb: 'a debounce', tra: 'a transition', non: 'neither' };
          const Q = [['Each letter sends a request to the server', 'deb', 'Fewer requests: only waiting helps.'], ['Filter 5,000 products that are already loaded', 'tra', 'The rendering is slow, not the network.'], ['Filter 20 names', 'non', 'This is fast in any case.'], ['Switch to a tab with a large chart', 'tra', 'The old tab stays usable until the new one is ready.'], ['Save a draft while typing', 'deb', 'One request after the pause is enough.']]; let at = 0;
          function draw() { G.put($('.dt-q'), Q[at][0]); G.put($('.dt-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.dt-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'I would take ' + N[Q[at][1]] + '. ') + Q[at][2]));
          $('.dt-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Ask: what is slow, the network or the rendering?'
      }
    ],
    prereqs: [['usestate-vs-useref', 'what a state change does'], ['memo-usememo-usecallback', 'when `memo` skips'], ['event-loop', 'why the browser cannot do two things at once']],
    related: ['inp-5000-filter-optimization', 'memo-usememo-usecallback', 'use-hook-suspense', 'debounce-throttle-full', 'virtualisation', 'fiber-concurrent-rendering'],
    staff: [
      'Make the slow part smaller first. Interrupting is for what remains.',
      'Count renders in development, measure time in production.',
      'Test the order of the commits, because the final result looks right even without `memo`.',
      'Decide as a team what is urgent, and never let people act on a stale value without a hint.'
    ],
    sources: [
      ['React Docs: useTransition', 'https://react.dev/reference/react/useTransition'],
      ['React Docs: useDeferredValue', 'https://react.dev/reference/react/useDeferredValue'],
      ['React Docs: startTransition', 'https://react.dev/reference/react/startTransition'],
      ['React Docs: Suspense', 'https://react.dev/reference/react/Suspense'],
      ['web.dev: Interaction to Next Paint (INP)', 'https://web.dev/articles/inp'],
      ['React Docs: useOptimistic', 'https://react.dev/reference/react/useOptimistic']
    ],
    portal: {
      good: ['Keep the text of the field urgent and set the word for the slow part in `startTransition`, or defer a received value with `useDeferredValue`. React renders it in pieces and restarts when a new letter comes.', 'Both hooks need `memo` around the slow part. They change the order, not the amount of work or the number of requests.'],
      code: { lang: 'jsx', tags: ['react', 'useTransition', 'performance'], src: "function change(event) {\n  const next = event.target.value;\n  setText(next);                          // urgent: the field\n  startTransition(() => setQuery(next));  // may wait: the list\n}" }
    }
  });
})();
