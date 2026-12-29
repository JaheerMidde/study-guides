(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('react-rapid-fire', {
    schema: 3,
    id: 'react-rapid-fire',
    track: 'rapid',
    order: 5,
    level: 'Medium',
    title: 'React rapid-fire: 15 quick questions (keys, batching, refs, effects, Context and more)',
    concepts: ['react', 'hooks', 'revision'],
    verified: '2026-12-29',
    goal: 'After this guide you can answer 15 short React questions, each in about twenty seconds, and connect them all by one simple picture.',
    ask: ['**Drawing:** What makes a component render? What is a key for? What is batching?', '**State:** Why does the value not change at once? State or ref? How do I reset?', '**Effects:** When do I need one, when not? What is the cleanup? Why does it run twice?', '**Sharing:** What does Context cost? What do two components share through a hook?', '**Care:** When does `memo` help? What does an error boundary not catch? Controlled or not?'],
    plain: 'The quick round on React. Fifteen questions, almost all of which come from **one** process: something changes, React draws, compares and corrects the page.',
    start: {
      know: 'You have written components with `useState` and `useEffect`.',
      need: 'Do not learn 15 answers by heart. Learn the process in the picture below. Then you can derive most of the answers.'
    },
    words: [
      ['Render', 'React calls your component function.'], ['Commit', 'React changes the page.'], ['Reconciliation', 'Comparing the new result with the old one.'], ['Key', 'The name by which React recognises an element of a list.'], ['Batching', 'Several changes, but drawn only once.'], ['Updater', 'A function for the new value: `n => n + 1`.'], ['Ref', 'A box that remembers something without drawing.'], ['Effect', 'Code that runs after drawing and connects something outside.'], ['Cleanup', 'The function that undoes an effect.'], ['Context', 'A value for all components below.'], ['Error boundary', 'Shows a replacement if something throws while drawing.'], ['Controlled', 'React holds the value of an input.'],
      ['Suspense', 'Shows a replacement as long as something inside is still loading.'],
      ['Server Component', 'A component that runs only on the server. Its code never reaches the browser.'],
      ['Portal', 'Draws a component at another place in the page.'],
      ['Reducer', 'A function that calculates the new state from the old state and an action.'],
      ['Hydration', 'React connects itself with HTML that the server has already sent.']
    ],
    big: [
      { figure: 'line' },
      { table: { title: 'The 15 questions', head: ['Drawing and state', 'Effects and sharing', 'Care'], rows: [['1. What triggers a render?', '8. When an effect?', '13. When does `memo` help?'], ['2. Render or commit?', '9. The cleanup', '14. Error boundary'], ['3. Key', '10. Why twice?', '15. Controlled or not?'], ['4. Batching', '11. Context', ''], ['5. State not at once', '12. Hooks share what?', ''], ['6. State or ref?', '', ''], ['7. Resetting', '', '']] } },
      'Read each question, answer aloud, and only then read on.'
    ],
    lesson: [
      {
        title: 'Drawing: questions 1 to 4',
        body: [
          { word: ['Render', '**1. What makes a component render?** Three things: its own state changes, its **parent** renders, or a context that it reads changes. Changed props alone are not a reason: they come only through the parent.'] },
          { word: ['Commit', '**2. Render or commit?** Rendering is calculating: React calls the function. Committing is changing the page. Many renders end without a commit, because nothing is different.'] },
          { word: ['Reconciliation', 'In between, React compares: same type at the same place? Then the element stays with its state.'] },
          { word: ['Key', '**3. What is a key for?** So that React recognises an element of a list, even if it moves. Take the id from the data. The position is only fine if the list never changes.'] },
          { word: ['Batching', '**4. What is batching?** Several `setState` calls in a row are collected and drawn **once**. Since React 18 also after an `await` and in timers.'] },
          { demo: 0 },
          { think: { q: 'The parent renders, the props of the child are the same. Does the child render?', a: 'Yes, by default. Only `memo` or the React Compiler skips it.' } }
        ]
      },
      {
        title: 'State: questions 5 to 7',
        body: [
          '**5. Why does the value not change at once?** Each render has its own fixed values, like a photo. `setCount` orders a new photo. In the old one everything stays as it was.',
          { word: ['Updater', 'If the new value depends on the old one, hand in a function: `setCount(n => n + 1)`.'] },
          { play: { id: 'queue', title: 'Try it: how React works through the orders', js: "function run(count, orders) {\n  let value = count;\n  for (const order of orders) {\n    value = typeof order === 'function' ? order(value) : order;\n  }\n  return value;\n}\n\nconst count = 0;      // the photo of this render\nconsole.log(run(count, [count + 1, count + 1, count + 1]));\nconsole.log(run(count, [n => n + 1, n => n + 1, n => n + 1]));\nconsole.log(run(count, [count + 5, n => n + 1]));", task: 'What comes out with `[n => n + 1, 42, n => n + 1]`?' } },
          { word: ['Ref', '**6. State or ref?** Do people see it? State. Do you only have to remember it, for example the id of a timer? A ref. Changing a ref draws nothing.'] },
          '**7. How do I reset a component?** Give it another `key`: `<Form key={user.id} />`. For another key React builds a new component, with fresh state.',
          { think: { q: 'Why not reset with an effect that empties all fields when `user.id` changes?', a: 'First the old values would be drawn, and then once more. And if a field is added, someone forgets it. The key does it all at once.' } }
        ]
      },
      {
        title: 'State with rules: question 16',
        body: [
          '**16. useState or useReducer?** `useState` for single values. `useReducer` if several values change together, or if the next state follows rules.',
          { word: ['Reducer', 'A pure function `(state, action) => newState`. The component only says **what happened**. The reducer decides what follows from it.'] },
          { play: { id: 'reducer', title: 'Try it: without React', task: 'Add the action `clear`. What must it not do?', js: "function cart(state, action) {\n  switch (action.type) {\n    case 'added':   return { ...state, [action.id]: (state[action.id] ?? 0) + 1 };\n    case 'removed': { const { [action.id]: gone, ...rest } = state; return rest; }\n    default: throw new Error('unknown action: ' + action.type);\n  }\n}\nconst actions = [{ type: 'added', id: 'pen' }, { type: 'added', id: 'pen' }, { type: 'added', id: 'bag' }, { type: 'removed', id: 'bag' }];\nconsole.log(actions.reduce(cart, {}));" } },
          'The last line shows where the name comes from: it is the same as with `reduce`. And because the function is pure, you can test it without React.',
          { think: { q: 'Which mistake do people often make in a reducer?', a: 'They change the old state: `state.pen++; return state`. React compares the reference, sees the same object and does not draw.' } }
        ]
      },
      {
        title: 'Effects: questions 8 to 10',
        body: [
          { word: ['Effect', '**8. When do I need an effect?** Only to connect something **outside** React: a connection, a timer, a browser function. If something can be calculated from props and state, calculate it in the component. If it belongs to a click, put it in the handler.'] },
          { word: ['Cleanup', '**9. What is the cleanup?** The returned function. It runs before each new run of the effect, and at the end. It undoes what the effect has done.'] },
          { stepper: 'effect' },
          '**10. Why does it run twice?** Only in development with StrictMode: React mounts, tidies up and mounts again. If something goes wrong then, the cleanup is missing. So it is a help and no mistake.',
          { think: { q: '`useEffect(() => setTotal(price * count), [price, count])`: what is wrong?', a: 'It is not needed. `const total = price * count;` is enough, without the second drawing and without a moment with the wrong number.' } }
        ]
      },
      {
        title: 'Sharing: questions 11 and 12',
        body: [
          { word: ['Context', '**11. What does Context cost?** Each component that reads it renders at each change of the value, even through `memo`. So put values that change often and rarely into separate contexts, and keep the object stable.'] },
          '**12. What do two components share through a hook?** Only the **logic**, not the state. Each call of `useCounter()` has its own number. Anyone who wants to share the value lifts it up or takes a context or store.',
          { think: { q: 'Two components call the same `useFetch(\'/api/user\')`. How many requests are there?', a: 'Two, with a hook written by yourself. Only a library with a common cache makes one out of it.' } }
        ]
      },
      {
        title: 'Care: questions 13 to 15',
        body: [
          '**13. When does memo help?** If a component is expensive, its parent renders often **and** its props stay the same. A new object or a new function in the props spoils it. So first measure, and first try to move state further down.',
          { word: ['Error boundary', '**14. What does an error boundary not catch?** It catches errors while drawing and in effects. **Not** in event handlers and **not** in promises. There you need `try/catch`.'] },
          { word: ['Controlled', '**15. Controlled or uncontrolled?** Controlled: `value` and `onChange`, React has the last word. Uncontrolled: `defaultValue`, the browser holds the value, and you read it when sending. Controlled if you want to react to each letter.'] },
          { demo: 1 },
          { think: { q: 'An input has `value={name}` but no `onChange`. What happens?', a: 'You cannot type anything in it. React always sets it back to `name`, and warns about it in the console.' } }
        ]
      },
      {
        title: 'Loading and the server: 17 to 20',
        body: [
          { word: ['Suspense', '`<Suspense fallback={<Spinner />}>`. If something inside is not ready yet, React shows the fallback, and later the content. It works with `lazy`, with `use(promise)` and with data from frameworks. **Not** with a `fetch` in an effect.'] },
          { lines: { title: 'lazy and Suspense', lang: 'jsx', rows: [
            ["const Chart = lazy(() => import('./Chart.jsx'));", 'The code of the chart becomes a file of its own. It is only loaded when it is drawn. Write this **outside** the component.'],
            ['<Suspense fallback={<p>Loading the chart …</p>}>', 'The nearest Suspense above it decides what you see meanwhile.'],
            ['  <Chart data={data} />', 'Is drawn as soon as the file is there.'],
            ['</Suspense>', 'The end.']
          ] } },
          { word: ['Portal', '`createPortal(children, document.body)`. The dialog lies in another place in the **page**, so that no `overflow: hidden` cuts it off. In the **React tree** it stays where it is: context and events work as before.'] },
          { word: ['Hydration', 'The server has sent finished HTML. React goes through it, builds its own picture of it and attaches the events. If both do not match, you get a warning, for example with `Date.now()` in the output.'] },
          { word: ['Server Component', "Runs only on the server, may read the database directly, and sends its result. No `useState`, no `onClick`. With `'use client'` at the top of a file, the part for the browser begins."] },
          { table: { title: 'Which one do you use?', head: ['Need', 'Server or client?'], rows: [
            ['read data and show it', 'server'],
            ['click, type, state, effect', 'client'],
            ['a large library that only formats text', 'server: the visitor does not load it'],
            ['`localStorage`, size of the window', 'client']
          ] } },
          'A frequent mistake in the answer: "Client Components run only in the browser." No. They are **also** drawn on the server for the first HTML, and then become alive in the browser.',
          { think: { q: 'A click in a portal: does it reach the `onClick` of the React parent, although the element lies in the `body`?', a: 'Yes. Events rise along the React tree and not along the page. Sometimes this is a surprise: the click in the dialog also triggers the card in which it is written.' } }
        ]
      },
      {
        title: 'Practise it',
        body: [
          'Each answer in two sentences: **what it is, and when I use it**. Then stop.',
          { lines: { title: 'An example', lang: 'text', rows: [
            ['"What is a key for?"', 'The question.'],
            ['"React uses it to recognise an element of a list, even if it moves."', 'What it is.'],
            ['"I take the id from the data, because with the index the state can end up at the wrong row."', 'Use, and the typical mistake.'],
            ['…', 'Stop. The interviewer asks if they want more.']
          ] } },
          'If you do not know an answer, go back to the picture at the top: trigger, draw, compare, change, effect. Where in this line does the question belong?',
          { think: { q: 'Try it with "Why is `ref.current` empty during the first render?"', a: 'The element comes into being only at the commit. While drawing it does not exist yet. In an effect, that is after the commit, it is there.' } }
        ]
      }
    ],
    deeper: [
      { title: 'useLayoutEffect', body: [
        'Runs after the change of the page but **before** the browser paints. Only for measuring something and correcting it at once, for example the position of a tooltip.'
      ] },
      { title: 'The React Compiler', body: [
        'It does what one used to write by hand with `memo`, `useMemo` and `useCallback`. The rules stay the same: pure components, no changed props.'
      ] },
      { title: 'Endless effects', body: [
        'If an effect sets state and depends on an object that is new with each drawing, it runs in circles. Make a single value the dependency, or build the object inside the effect.'
      ] },
      { title: 'Rendering is not bad', body: [
        'A render that changes nothing usually takes less than a millisecond. Only care about it when you can feel it, or the Profiler shows it.'
      ] }
    ],
    walk: [
      'A small component with six of the fifteen mistakes in it. Interviewers like to give such a thing: "What would you say in a review?" First look for yourself:',
      { code: { label: 'what is wrong here?', lang: 'jsx', src: "function Room({ roomId, messages }) {\n  const [unread, setUnread] = useState(0);\n  const [count, setCount] = useState(0);\n\n  useEffect(() => { setCount(messages.length); });\n\n  useEffect(() => {\n    const chat = connect(roomId);\n    chat.onMessage(() => setUnread(unread + 1));\n  }, [roomId]);\n\n  return (\n    <ul>\n      {messages.map((m, i) => <li key={i}>{m.text}</li>)}\n      <li>{count} messages, {unread} unread</li>\n    </ul>\n  );\n}" } },
      { lines: { title: 'The answers', lang: 'text', rows: [
        ['setCount(messages.length)', 'Question 8: calculate it. No state and no effect.'],
        ['useEffect(…) without a list', 'It runs after every drawing.'],
        ['connect without a cleanup', 'Question 9: at each change of room one more connection stays open.'],
        ['setUnread(unread + 1)', 'Question 5: always the photo with 0. It never gets beyond 1.'],
        ['key={i}', 'Question 3: use the id of the message.'],
        ['unread when the room changes', 'Question 7: it keeps the number of the old room.']
      ] } },
      { code: { label: 'repaired', lang: 'jsx', src: "function Room({ roomId, messages, connect }) {\n  const [unread, setUnread] = useState(0);\n\n  useEffect(() => {\n    const chat = connect(roomId);\n    chat.onMessage(() => setUnread(n => n + 1));\n    return () => chat.close();\n  }, [roomId, connect]);\n\n  return (\n    <>\n      <ul>{messages.map(m => <li key={m.id}>{m.text}</li>)}</ul>\n      <p>{messages.length} messages, {unread} unread</p>\n    </>\n  );\n}\n\n// for each room a fresh one\nconst Page = ({ roomId, ...rest }) => <Room key={roomId} roomId={roomId} {...rest} />;" } }
    ],
    mistakes: [
      { wrong: '"A component renders when its props change."', right: 'When its state, its parent or a context it reads changes.' },
      { wrong: '`key={index}` in a list that moves.', right: '`key={item.id}`' },
      { wrong: '`setN(n + 1)` three times.', right: '`setN(n => n + 1)` three times.' },
      { wrong: 'An effect that calculates a sum.', right: 'One line in the component.' },
      { wrong: 'Switching StrictMode off because it runs twice.', right: 'Write the missing cleanup.' },
      { wrong: '"The boundary catches all errors."', right: 'Handlers and promises need `try/catch`.' }
    ],
    say: [
      'A component renders because of its own state, its parent or a context. The page changes only where the result is different.',
      'Each render sees a photo of the state. If I build on the old value, I hand in a function.',
      'An effect connects something outside React. If I can calculate it while drawing, I do not need one.',
      'memo helps only if the props really stay the same. So I measure first, and often it is enough to move the state down.'
    ],
    follow: [
      ['How do you avoid that Context draws too much?', 'Several small contexts, a stable value, or for values that change often a store with selectors.'],
      ['When useLayoutEffect and not useEffect?', 'Only if I measure something and have to correct it before anybody sees it.'],
      ['Is an index as a key always wrong?', 'No. If the list never moves and the rows have no state, it is fine. As soon as one sorts, filters or deletes, it is wrong.'],
      ['How would you explain to a junior why the effect runs endlessly?', '"Look at the list of dependencies. Which of these is new with each drawing? Mostly it is an object or a function."'],
      ['What is the difference between SSR and Server Components?', 'SSR makes the first HTML out of all components, and afterwards the browser needs their code. Server Components stay on the server for good, their code is never sent. Both are often used together.'],
      ['When `useReducer`?', 'When several values change together or the steps follow rules. The rules then stand in one pure function that I can test without React.'],
      ['What is hydration?', 'React takes over HTML from the server: it connects the existing elements with components and attaches the events. The output has to be the same on both sides.']
    ],
    quiz: [
      ['Which three things trigger a render?', 'Own state, the parent, a context.'],
      ['What does another key do?', 'It throws the old component away and builds a new one.'],
      ['What is a ref for?', 'To remember something without drawing.'],
      ['When does the cleanup run?', 'Before each new run of the effect, and at the end.'],
      ['Do two components share state through the same hook?', 'No, only the logic.'],
      ['What does an error boundary not catch?', 'Errors in handlers and in promises.'],
      ['Does Suspense show its fallback for a `fetch` in a `useEffect`?', 'No. React knows nothing of it. It works with `lazy`, `use` and frameworks that support it.'],
      ['Where does a portal lie, in the React tree or in the page?', 'In the page somewhere else, in the React tree at its old place.']
    ],
    takeaways: [
      'Trigger, draw, compare, change, effect.',
      'Each render is a photo.',
      'Seen: state. Remembered: ref. Can be calculated: a variable.',
      'An effect connects something outside, and tidies up.',
      'First measure, then `memo`.',
      'Suspense shows a replacement while something loads. An error boundary shows one when something breaks.',
      'Server Components send a result, Client Components send code.'
    ],
    figures: [
      {
        id: 'line', viewBox: '0 0 360 180', title: 'One process explains almost everything',
        desc: 'Trigger: state, parent, context. Draw: call the function. Compare: type and key. Change: only the differences. Effect: cleanup first.',
        caption: 'With each question ask yourself: at which of the five places does it belong?',
        svg: `${B(4, 10, 102, 54, 'f-yellow', '1 trigger', 'state, parent')}${A('M106 37 H125')}${B(129, 10, 102, 54, 'f-blue', '2 draw', 'call function')}${A('M231 37 H250')}${B(254, 10, 102, 54, 'f-blue', '3 compare', 'type and key')}${A('M305 64 V100')}${B(254, 104, 102, 54, 'f-green', '4 change', 'the page')}${A('M254 131 H235')}${B(129, 104, 102, 54, 'f-green', '5 effect', 'cleanup first')}`
      }
    ],
    steppers: [
      {
        id: 'effect', viewBox: '0 0 360 170', title: 'An effect from the beginning to the end',
        desc: 'Mount with room A: connect A. Room changes to B: cleanup A, connect B. Leave: cleanup B.',
        svg: frames([[['connect A'], 'The component appears with room A. After drawing, the effect connects.'], [['connect A', 'close A'], 'The room changes to B. First the cleanup of the **old** effect runs.'], [['connect A', 'close A', 'connect B'], 'Then the effect runs with the new room.'], [['connect A', 'close A', 'connect B', 'close B'], 'The component disappears. The last cleanup runs. For each connect there is one close.']].map(([l, t]) => [t.replace(/\*\*/g, ''), l.map((s, i) => { const x = 6 + (i % 2) * 180, y = 14 + Math.floor(i / 2) * 76; return B(x, y, 164, 50, s[1] === 'o' ? 'f-green' : 'f-red', s); }).join('')]))
      }
    ],
    demos: [
      {
        title: 'Is it drawn?',
        intro: 'A parent with a child. Choose what happens.',
        markup: `<div class="demo-controls"><label>It happens <select class="id-s"><option value="0">state in the child changes</option><option value="1">state in the parent changes, props of the child the same</option><option value="2">the same, but the child has memo</option><option value="3">memo, but a new function in the props</option><option value="4">memo, but it reads a context that changes</option><option value="5">ref.current is changed in the child</option></select></label></div><div class="demo-stage"><p>parent: <b class="id-p"></b></p><p>child: <b class="id-c"></b></p></div><p class="demo-readout id-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const D = [[0, 1, 'State draws its own component and everything below it, never upwards.'], [1, 1, 'The child is drawn as well. Same props do not matter without memo.'], [1, 0, 'memo compares the props: all the same, skipped.'], [1, 1, 'A function written in the parent is new each time. memo has compared for nothing.'], [0, 1, 'Context goes through memo.'], [0, 0, 'A ref only remembers. Nothing is drawn.']];
          function draw() { const [p, c, w] = D[+$('.id-s').value]; G.put($('.id-p'), p ? 'is drawn' : 'stays'); G.put($('.id-c'), c ? 'is drawn' : 'stays'); G.put($('.id-r'), w); }
          $('.id-s').addEventListener('change', draw); draw();
        },
        read: 'Without the React Compiler. With it, the fourth case is mostly solved by itself.'
      },
      {
        title: 'Who catches the error?',
        intro: 'Where does it throw?',
        markup: `<div class="demo-stage"><b class="ce-q"></b></div><div class="demo-controls"><button type="button" data-a="1">Error boundary</button><button type="button" data-a="0">I need try/catch</button><button type="button" class="ce-n">Next</button></div><p class="demo-readout ce-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['while drawing: user.name, and user is null', 1, 'While drawing. This is exactly what it is there for.'], ['in an onClick', 0, 'The page stays as it is. Only the console shows it, if you do nothing.'], ['in a useEffect, directly', 1, 'Effects belong to it as well.'], ['after an await in a handler', 0, 'By then React has long been finished with this.'], ['in setTimeout', 0, 'It runs outside React.']]; let at = 0;
          function draw() { G.put($('.ce-q'), Q[at][0]); G.put($('.ce-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.ce-r'), (+b.dataset.a === a ? 'Right. ' : 'Not here. ') + w); });
          $('.ce-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'In a transition, React 19 also hands errors to the boundary. In a normal handler it does not.'
      }
    ],
    prereqs: [['react-basics', 'components, props and state'], ['state', 'useState'], ['useeffect-deps-cleanup', 'effects']],
    related: ['virtual-dom-reconciliation-keys', 'useeffect-deps-cleanup', 'memo-usememo-usecallback', 'react-context-rerenders', 'js-rapid-fire', 'mock-react-round'],
    staff: [
      'Say since which version it holds.',
      'Profiler first, then move state, then memo.',
      'Each eslint-disable needs a reason.',
      'Search for bugs along the five stations.'
    ],
    sources: [
      ['React: Render and Commit', 'https://react.dev/learn/render-and-commit'],
      ['React: State as a Snapshot', 'https://react.dev/learn/state-as-a-snapshot'],
      ['React: Queueing a Series of State Updates', 'https://react.dev/learn/queueing-a-series-of-state-updates'],
      ['React: You Might Not Need an Effect', 'https://react.dev/learn/you-might-not-need-an-effect'],
      ['React: Preserving and Resetting State', 'https://react.dev/learn/preserving-and-resetting-state'],
      ['React: memo', 'https://react.dev/reference/react/memo'],
      ['React: StrictMode', 'https://react.dev/reference/react/StrictMode']
    ],
    portal: {
      good: ['One line for everything: trigger (state, parent, context), draw, compare (key + type), commit (only the differences), effect (cleanup first). Batching everywhere since 18; one render = one snapshot, updater for n + 1; keys from the data; a new key resets.', 'Seen = state, remembered = ref, can be calculated = variable, outside React = effect + cleanup. Context draws every reader, even through memo; memo needs the same props; boundary: drawing and effects, not handlers or promises; StrictMode twice = test of the cleanup.'],
      code: { lang: 'jsx', tags: ['react', 'hooks'], src: "const total = price * count;                            // calculate it, no effect\n\nsetN(n + 1); setN(n + 1);                               // +1: the same photo twice\nsetN(n => n + 1); setN(n => n + 1);                     // +2: two orders, one render\n\n{messages.map(m => <li key={m.id}>{m.text}</li>)}       // the id from the data\n<Room key={roomId} roomId={roomId} />                   // another room: start again\n\nconst timer = useRef(null);                             // remembered, not seen\n\nuseEffect(() => {\n  const chat = connect(roomId);\n  return () => chat.close();                            // before each new run and at the end\n}, [roomId]);\n\nconst onRemove = useCallback(id => remove(id), [remove]);   // only useful together with memo\nconst Row = memo(function Row({ item, onRemove }) { return <li onClick={() => onRemove(item.id)}>{item.name}</li>; });\n\nasync function save() {                                 // a boundary does not catch this\n  try { await api.save(form); } catch (error) { setError(error); }\n}\n\n<input value={code} onChange={e => setCode(e.target.value.toUpperCase())} />   // React has the last word" }
    }
  });
})();
