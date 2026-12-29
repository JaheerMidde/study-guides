(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mock-react-round', {
    schema: 3,
    id: 'mock-react-round',
    track: 'rapid',
    order: 19,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Mock round: React, 45 minutes',
    concepts: ['mock interview', 'react', 'hooks', 'revision'],
    build: { kind: 'talk', time: '45 min', needs: ['Four concept questions, about two minutes each', 'One component with mistakes: find and explain them', 'One task: write the hook `useUndo` and use it', 'Two questions about performance and structure'], hints: ['Use the words of React: trigger, render, reconcile, commit, effect.', 'Mistakes: read the component from top to bottom and ask at each hook what happens at the second render.', '`useUndo`: keep past, present and future in one state, and change them in one step.'] },
    goal: 'After this round you can explain React with its own words, find mistakes in other people\'s components, and write a hook under time pressure.',
    ask: ['Which **words** does an interviewer expect for a render?', 'How do you **read** an unknown component for mistakes?', 'How do you design a **hook** so that others can use it?', 'How do you answer "Is it **fast enough**?"'],
    plain: 'In a React round, nobody asks for definitions for long. "Why does this render twice?" "What is wrong here?" "Write me a hook." You need explanations that go to the cause.',
    start: {
      know: 'You have finished the React stage and the output questions on React.',
      need: 'Speak aloud, with the clock running. For the task you need an editor with React, for example a new Vite project. Prepare it before you start the clock.'
    },
    words: [
      ['Trigger', 'What starts a render: a state change here or in a parent, or a changed context.'], ['Render', 'React calls the component and gets a new description of the page.'], ['Reconciliation', 'React compares the new description with the last one, by type and key.'], ['Commit', 'React writes the differences into the DOM.'], ['Effect', 'Code that runs after the commit to connect with something outside of React.'], ['Custom hook', 'A function beginning with `use` that combines other hooks and returns something useful.']
    ],
    big: [
      { stepper: 'words' },
      { ordered: ['**0 to 3:** hello.', '**3 to 13:** four concept questions.', '**13 to 21:** find the mistakes.', '**21 to 38:** write `useUndo`.', '**38 to 45:** performance, structure, your questions.'] }
    ],
    lesson: [
      { title: 'Four concept questions (10 minutes)', body: [
        { word: ['Trigger', 'Begin each explanation here: what started the render?'] },
        { word: ['Render', 'Must be pure: no requests, no changes to things outside.'] },
        { word: ['Reconciliation', 'Same type at the same place, or same key: the state stays. Otherwise it is thrown away.'] },
        { word: ['Commit', 'Only here does the DOM change. Then the browser paints.'] },
        { think: { q: '1. What happens between `setCount(1)` and the new number on the screen?', a: 'The update is put into a queue. React renders the component with the new state, reconciles the result with the last one, and commits only the differences to the DOM. Layout effects run, the browser paints, then normal effects run. **Follow-up: does a render always change the DOM?** No, if nothing differs, nothing is committed.' } },
        { think: { q: '2. Why do keys matter?', a: 'They tell React which element of a list is which one. With the index as the key, state stays at the position and lands on the wrong row after sorting or deleting. **Follow-up: when is the index fine?** If the list never changes its order and the rows have no state.' } },
        { word: ['Effect', 'For synchronising with something outside. Not for calculating.'] },
        { think: { q: '3. When do you need `useEffect`, and when not?', a: 'For connections, timers, listeners, and requests without a library. Not for values that can be calculated from props or state, and not for reactions to a click, which belong in the handler. **Follow-up: why does it run twice in development?** StrictMode tests whether the cleanup is right.' } },
        { think: { q: '4. Controlled or uncontrolled fields?', a: 'Controlled: React state is the truth, good for checks while typing and dependent fields. Uncontrolled: the DOM keeps the value, and I read it when sending, for example with `FormData`. This is less code and fewer renders. **Follow-up: why does the warning about switching appear?** The value was `undefined` first and then a text.' } }
      ] },
      { title: 'Find the mistakes (8 minutes)', body: [
        'Four mistakes are hidden here. Find them aloud, and say for each one what a person would notice.',
        { code: { label: 'Timer.jsx, with mistakes', lang: 'jsx', src: 'function Timer({ tasks, onTick }) {\n  const [seconds, setSeconds] = useState(0);\n  const [open, setOpen] = useState([]);\n\n  useEffect(() => {\n    setInterval(() => {\n      setSeconds(seconds + 1);\n      onTick(seconds);\n    }, 1000);\n  }, []);\n\n  useEffect(() => {\n    setOpen(tasks.filter(t => !t.done));\n  }, [tasks]);\n\n  return (\n    <section>\n      <p>{seconds} s</p>\n      {open.length && <ul>{open.map((t, i) => <li key={i}><input defaultValue={t.title} /></li>)}</ul>}\n    </section>\n  );\n}' } },
        { think: { q: 'Which four did you find?', a: '**1.** The interval has a stale closure, so the number stays at 1. **2.** It is never cleared. **3.** `open` is derived state in an effect: one extra render. **4.** `key={i}` with an uncontrolled field: after finishing a task, the texts are in the wrong rows. ' } },
        { play: { id: 'stale', title: 'Try it: why the number stays at 1', wait: 400, task: 'Use the updater form instead: `set(n => n + 1)`. Which snapshot does the callback need then?', js: 'let state = 0;\nconst set = next => { state = typeof next === \'function\' ? next(state) : next; };\nfunction render() {\n  const seconds = state;                       // the snapshot of this render\n  return () => set(seconds + 1);               // the callback of the interval\n}\nconst tick = render();                         // the effect ran once, with []\ntick(); tick(); tick();\nconsole.log(state);' } }
      ] },
      { title: 'The task: useUndo (17 minutes)', body: [
        '"Write a hook `useUndo(initial)`. It returns the present value, `set`, `undo`, `redo`, `canUndo` and `canRedo`. Then show it with a text field."',
        { word: ['Custom hook', 'Say its interface first, before you write the inside.'] },
        { ordered: ['**Ask:** Is there a limit for the steps? *100 is enough.* What happens to redo after a new change? *It is deleted.*', '**State:** `{ past: [], present, future: [] }`, in one object, because the three always change together.', '**Write** `set`, then `undo`, then `redo` as its mirror image.', '**Try it** with the text field: type, undo, undo, redo, type.'] },
        { play: { id: 'undo', title: 'The rules, without React', task: 'Add the limit of 100 steps to `set`. Which end of `past` do you cut?', js: 'const set = (s, value) => Object.is(value, s.present) ? s : { past: [...s.past, s.present], present: value, future: [] };\nconst undo = s => s.past.length ? { past: s.past.slice(0, -1), present: s.past.at(-1), future: [s.present, ...s.future] } : s;\nconst redo = s => s.future.length ? { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1) } : s;\n\nlet s = { past: [], present: \'\', future: [] };\ns = set(s, \'a\'); s = set(s, \'ab\'); s = undo(s);\nconsole.log(s);\ns = redo(s); console.log(s.present);\ns = undo(s); s = set(s, \'ac\'); console.log(s.future.length, s.past);' } },
        { think: { q: 'Which follow-ups come here?', a: '"Should each letter be one step?" Group letters that follow within half a second. "What if two components use it?" Each has its own history, because a hook shares logic and not state. "Are `undo` and `set` stable?" `dispatch` from `useReducer` is, so wrap them in `useCallback` with it.' } }
      ] },
      { title: 'Performance and structure (4 minutes)', body: [
        { think: { q: '5. The page feels slow while typing. How do you proceed?', a: 'I record it with the React Profiler: which components render, and which one takes long? Then in this order: move the state down to where it is used, pass expensive parts as `children`, virtualise long lists, use `useDeferredValue`, and only then `memo`. Afterwards I measure again.' } },
        { think: { q: '6. How do you divide a large component?', a: 'By reasons to change. Data loading goes into a hook, independent areas into components with few props, pure calculations into functions that can be tested without React. I do not divide by number of lines. If two parts always change together, they stay together.' } }
      ] },
      { title: 'Score yourself', body: [
        { table: { title: 'What the interviewer writes down', head: ['', 'Weak', 'Strong'], rows: [['words', '"it updates"', 'render, reconcile, commit'], ['mistakes', 'names the line', 'names line, effect for people, repair'], ['hook', 'writes at once', 'interface, state, then code'], ['effects', 'everywhere', 'only for things outside'], ['performance', '"use memo"', 'measure, move state, then memo']] } },
        { think: { q: 'You found only two mistakes. How do you train this?', a: 'Take one component from your work or from an open project each day, and go through a list: What happens at the second render? What after leaving? What if the list is empty, or sorted? What if the request fails? After two weeks you see these places by themselves.' } }
      ] }
    ],
    deeper: [
      { title: 'Five spare questions', body: [
        { ordered: ['What does `useRef` have that `useState` does not?', 'Why does a context change render so many components?', 'What does an error boundary not catch?', 'What do `Suspense` and `use` do together?', 'What is the difference between `useMemo`, `useCallback` and `memo`?'] }
      ] },
      { title: 'Three spare hooks', body: [
        '`useLocalStorage(key, initial)`, which also reacts to other tabs. `useOnlineStatus()` with `useSyncExternalStore`. `usePrevious(value)`. For each: say the interface first, then the cleanup, then the test.'
      ] },
      { title: 'If the company uses an older React', body: [
        'Ask for the version. Before 18, updates in timers and promises were not batched. Before 19, `ref` needed `forwardRef`, and forms had no Actions. Class components still exist in many projects, so know the names `componentDidMount` and `componentWillUnmount`.'
      ] },
      { title: 'Showing that you have worked with it', body: [
        'One concrete experience is worth more than three definitions. Prepare two: a mistake with an effect that you searched for a long time, and a render problem that you solved with the Profiler. Each in one minute, with the cause and what you changed.'
      ] }
    ],
    walk: [
      'A complete solution for the task. Compare yours only after the clock has stopped:',
      { code: { label: 'useUndo.jsx', lang: 'jsx', src: 'const LIMIT = 100;\n\nfunction reducer(s, action) {\n  switch (action.type) {\n    case \'set\':\n      if (Object.is(action.value, s.present)) return s;\n      return { past: [...s.past, s.present].slice(-LIMIT), present: action.value, future: [] };\n    case \'undo\':\n      if (s.past.length === 0) return s;\n      return { past: s.past.slice(0, -1), present: s.past.at(-1), future: [s.present, ...s.future] };\n    case \'redo\':\n      if (s.future.length === 0) return s;\n      return { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1) };\n    default:\n      return s;\n  }\n}\n\nfunction useUndo(initial) {\n  const [s, dispatch] = useReducer(reducer, { past: [], present: initial, future: [] });\n  return {\n    value: s.present,\n    set: useCallback(value => dispatch({ type: \'set\', value }), []),\n    undo: useCallback(() => dispatch({ type: \'undo\' }), []),\n    redo: useCallback(() => dispatch({ type: \'redo\' }), []),\n    canUndo: s.past.length > 0,\n    canRedo: s.future.length > 0\n  };\n}\n\nfunction Note() {\n  const { value, set, undo, redo, canUndo, canRedo } = useUndo(\'\');\n  return (\n    <div>\n      <label>Note <input value={value} onChange={e => set(e.target.value)} /></label>\n      <button type="button" onClick={undo} disabled={!canUndo}>Undo</button>\n      <button type="button" onClick={redo} disabled={!canRedo}>Redo</button>\n    </div>\n  );\n}', notes: ['**One reducer**, because past, present and future change together. With three `useState` calls, a forgotten one would be a mistake.', '**The guards** return the same object. Then React does not render at all.', '**`slice(-LIMIT)`** keeps the newest steps and forgets the oldest.', '**`canUndo` is derived** and not stored.'] } }
    ],
    mistakes: [
      { wrong: '"React updates the DOM when I call `setState`."', right: 'It schedules a render. The commit changes the DOM.' },
      { wrong: 'Three states for past, present and future.', right: 'One reducer.' },
      { wrong: 'Answering "slow" with `useMemo`.', right: 'First the Profiler.' },
      { wrong: 'Only naming a mistake.', right: 'Also say what people notice, and the repair.' }
    ],
    say: [
      'A state update triggers a render. React calls the component, reconciles the result with the previous tree by type and key, and commits only the differences. Effects run after the commit.',
      'This effect only derives state from props. I would compute it during rendering, which removes a render and a moment with stale data.',
      'For useUndo I would use one reducer with past, present and future, because those three always change together. A new change clears the future.',
      'For performance I profile first, then move state down, and use memo only when a component often renders with the same props.'
    ],
    follow: [
      ['May I use a library in the task?', 'Ask. For a hook such as this one, they want to see your code. For a date picker nobody minds.'],
      ['Should I write TypeScript?', 'If the job uses it and you are quick with it, yes. Otherwise write JavaScript, and say the types of the interface aloud.'],
      ['What if the interviewer says something wrong?', 'Ask politely: "I remember it differently, can we try it?" A small test decides it. This is a normal situation in a team, and you show how you deal with it.'],
      ['How much testing do they expect?', 'At least name the cases: undo at the beginning, redo after a new change, the same value twice. If there is time, write one test for the reducer, since it needs no DOM.']
    ],
    quiz: [
      ['In which phase does the DOM change?', 'In the commit.'],
      ['What does React compare during reconciliation?', 'Type and key.'],
      ['What happens to `future` after a new change?', 'It is emptied.'],
      ['Why was the number stuck at 1?', 'The callback kept the value of the first render.'],
      ['What is the first step for a slow page?', 'Measure with the Profiler.']
    ],
    takeaways: [
      'Trigger, render, reconcile, commit, effect.',
      'Mistake, consequence, repair.',
      'Interface first, then the hook.',
      'State that changes together stays together.',
      'Measure before `memo`.'
    ],
    figures: [
      { id: 'undo', viewBox: '0 0 360 130', title: 'Three parts of one state', desc: 'past, present, future; undo moves to the left, redo to the right.', caption: 'Undo and redo only move one value across the border. A new change empties the right side.',
        svg: `${B(4, 40, 120, 48, 'f-blue', 'past', "'', 'a'")}${B(134, 40, 92, 48, 'f-yellow', 'present', "'ab'")}${B(236, 40, 120, 48, 'f-grey', 'future', "'abc'")}${A('M130 26 H80')}${T(105, 18, 'undo', 'd-dim d-small d-mid')}${A('M230 26 H280')}${T(255, 18, 'redo', 'd-dim d-small d-mid')}` }
    ],
    after: [{ figure: 'undo' }],
    steppers: [
      { id: 'words', viewBox: '0 0 360 120', title: 'The words for every React answer', desc: 'trigger, render, reconcile, commit, effect.',
        svg: frames([['trigger', '`setCount(1)` is called. React plans a render.'], ['render', 'React calls the component. It returns a new description.'], ['reconcile', 'React compares it with the last one, by type and key.'], ['commit', 'Only the differences go into the DOM.'], ['effect', 'The browser paints, and then the effects run.']].map(([s, t]) => [t, `${['trigger', 'render', 'reconcile', 'commit', 'effect'].map((x, i, l) => B(3 + i * 72, 36, 67, 46, x === s ? 'f-yellow' : i < l.indexOf(s) ? 'f-green' : 'f-grey', x)).join('')}`])) }
    ],
    demos: [],
    prereqs: [['react-rapid-fire', 'short answers'], ['output-react', 'reading React code'], ['useeffect-deps-cleanup', 'effects'], ['refactor-form-usereducer', 'a reducer'], ['custom-hooks-debounce-fetch', 'writing hooks'], ['react-profiler-slow-device-list', 'the Profiler']],
    related: ['react-rapid-fire', 'output-react', 'text-editor-undo-redo', 'mock-javascript-round', 'mock-machine-coding-round'],
    staff: ['Speak about the borders between server data, URL and local state.', 'Name how you would introduce a rule in the team, for example with a lint rule.', 'Say what you would test in the hook, and what not.'],
    sources: [
      ['React: Render and commit', 'https://react.dev/learn/render-and-commit'],
      ['React: You might not need an effect', 'https://react.dev/learn/you-might-not-need-an-effect'],
      ['React: Reusing logic with custom hooks', 'https://react.dev/learn/reusing-logic-with-custom-hooks']
    ],
    portal: { good: ['Explain every React question with trigger, render, reconcile, commit, effect. For mistakes name line, consequence and repair: stale closure, missing cleanup, derived state in an effect, index keys.', '`useUndo`: one reducer with past, present and future; a new change empties the future; guards return the same object. Performance: Profiler, move state down, then `memo`.'], code: { lang: 'jsx', tags: ['mock interview', 'react'], src: 'function reducer(s, action) {\n  switch (action.type) {\n    case \'set\': return Object.is(action.value, s.present) ? s\n      : { past: [...s.past, s.present].slice(-100), present: action.value, future: [] };\n    case \'undo\': return !s.past.length ? s\n      : { past: s.past.slice(0, -1), present: s.past.at(-1), future: [s.present, ...s.future] };\n    case \'redo\': return !s.future.length ? s\n      : { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1) };\n  }\n}' } }
  });
})();
