(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('output-react', {
    schema: 3,
    id: 'output-react',
    track: 'rapid',
    order: 11,
    verified: '2026-12-29',
    level: 'Hard',
    title: 'Output questions 6: React renders, state and effects (12 snippets)',
    concepts: ['react', 'state', 'effects', 'rendering', 'output questions'],
    goal: 'After this guide you can say what 12 small React components log and show, how often they render, and why.',
    ask: ['Which **snapshot** of the state does this function see?', 'Are the updates **batched** into one render?', 'In which order do render, layout effect and effect run, and when does the **cleanup** run?', 'Does React **keep** the state of this component, or create a new one?'],
    plain: 'A button calls `setCount(count + 1)` three times, and the number goes up by one. A child logs before its parent. A timer shows an old number. What are the rules behind this?',
    start: {
      know: 'You know components, `useState`, `useEffect` and `memo`.',
      need: 'Think of a render as a photo: the function runs once, and all variables in it belong to this one run. All snippets are for React 19 without StrictMode. StrictMode runs components and effects twice in development, so say this first in an interview.'
    },
    words: [
      ['Render', 'React calls the component function to find out what the page should look like.'], ['Commit', 'React changes the DOM so that it matches the result of the render.'], ['Snapshot', 'The values of props and state in one render. They never change within this render.'], ['Batching', 'React collects several state updates and renders once for all of them.'], ['Updater function', 'A function given to the setter: `c => c + 1`. It gets the newest value.'], ['Effect', 'Code that runs after the commit.'], ['Cleanup', 'The function that an effect returns. It runs before the effect runs again, and when the component is removed.'], ['Bail out', 'React skips the work because the new state is the same as the old one.']
    ],
    big: [
      { stepper: 'cycle' },
      { ordered: ['**Render:** the component functions run, the parent before its children.', '**Commit:** React changes the DOM.', '**Layout effects** run, children before their parent. After this the browser paints.', '**Effects** run, children before their parent. On an update, all cleanups run before all new effects.'] },
      'This order answers half of the questions. The other half is answered by one sentence: the variables of a render never change.'
    ],
    lesson: [
      { title: 'State is a snapshot', body: [
        { word: ['Snapshot', '`count` is an ordinary `const`. `setCount` does not change it. It asks React for a new render, and only there is a new `count`.'] },
        { code: { label: 'Question 1: one click. What does it log, and what does the button show?', lang: 'jsx', src: 'function Counter() {\n  const [count, setCount] = useState(0);\n  function add() {\n    setCount(count + 1);\n    setCount(count + 1);\n    setCount(count + 1);\n    console.log(count);\n  }\n  return <button onClick={add}>{count}</button>;\n}', notes: ['Replace `count` in the function by its value in this render, and read it again.'] } },
        { think: { q: 'Your answer?', a: 'It logs 0, and the button shows 1. In this render, `count` is 0 everywhere. So the click says "set it to 1" three times. The variable itself never changes, so the log still shows 0.' } },
        { word: ['Updater function', 'React puts the updates into a queue. A function in this queue gets the result of the one before it.'] },
        { code: { label: 'Question 2: the button is clicked once, count starts at 0', lang: 'jsx', src: 'function add() {\n  setCount(count + 5);\n  setCount(c => c + 1);\n  setCount(c => c * 2);\n  setCount(count + 1);\n  setCount(c => c + 10);\n}', notes: ['Work through the queue from top to bottom, with a current value that starts at 0.'] } },
        { think: { q: 'Your answer?', a: '11. The queue gives 5, then 6, then 12. Then `count + 1` replaces everything with 1, because `count` is still 0 in this render. The last function makes 11 out of it.' } },
        { play: { id: 'queue', title: 'Try it: the queue in plain JavaScript', task: 'This is how React works through the queue. Predict the result for `[5, c => c + 1, 7]` as well.', js: 'function process(start, queue) {\n  return queue.reduce((now, next) => typeof next === \'function\' ? next(now) : next, start);\n}\nconst count = 0;\nconsole.log(process(count, [count + 1, count + 1, count + 1]));\nconsole.log(process(count, [c => c + 1, c => c + 1, c => c + 1]));\nconsole.log(process(count, [count + 5, c => c + 1, c => c * 2, count + 1, c => c + 10]));' } }
      ] },
      { title: 'Batching and later code', body: [
        { word: ['Batching', 'React waits until the event handler has finished, and then renders once. Since React 18 this also holds in timers and after an `await`.'] },
        { code: { label: 'Question 3: how many times is "render" logged after the click?', lang: 'jsx', src: 'function Form() {\n  const [a, setA] = useState(0);\n  const [b, setB] = useState(0);\n  console.log(\'render\', a, b);\n  async function save() {\n    setA(1);\n    setB(1);\n    await Promise.resolve();\n    setA(2);\n    setB(2);\n  }\n  return <button onClick={save}>Save</button>;\n}', notes: ['Count one render for each group of updates that ends with a break in the code.'] } },
        { think: { q: 'Your answer?', a: 'Two times: "render 1 1" and "render 2 2". The first two updates are batched. The `await` ends this part of the function, so React can render. The two updates after it form a second batch.' } },
        { code: { label: 'Question 4: three clicks within one second. What appears after three seconds?', lang: 'jsx', src: 'function Delayed() {\n  const [count, setCount] = useState(0);\n  function add() {\n    setCount(count + 1);\n    setTimeout(() => console.log(count), 3000);\n  }\n  return <button onClick={add}>{count}</button>;\n}', notes: ['Each click runs the `add` of the render that is on the page at this moment.'] } },
        { think: { q: 'Your answer?', a: '0, 1, 2. Each timer callback closes over the `count` of its own render. To log the newest value instead, keep it in a ref, and read `ref.current` in the timer.' } },
        { play: { id: 'photo', title: 'Try it: a render is a function call', task: 'Call `render(3)` as well, and click it. Which value does each click see?', js: 'function render(count) {\n  return { click: () => console.log(\'this render has\', count) };\n}\nconst first = render(0);\nconst second = render(1);\nsecond.click();\nfirst.click();' } }
      ] },
      { title: 'The order of render and effects', body: [
        { word: ['Render', 'The parent function runs first. It returns elements for its children, and then React calls them.'] },
        { word: ['Commit', 'All DOM changes are made in one go, when every component of this update has been rendered.'] },
        { word: ['Effect', 'Effects run from the inside to the outside: a child is ready before its parent.'] },
        { code: { label: 'Question 5: what is logged at the first render?', lang: 'jsx', src: 'function Child() {\n  console.log(\'child render\');\n  useEffect(() => { console.log(\'child effect\'); }, []);\n  useLayoutEffect(() => { console.log(\'child layout\'); }, []);\n  return null;\n}\nfunction Parent() {\n  console.log(\'parent render\');\n  useEffect(() => { console.log(\'parent effect\'); }, []);\n  useLayoutEffect(() => { console.log(\'parent layout\'); }, []);\n  return <Child />;\n}', notes: ['The order of the hooks inside a component does not matter between the two kinds of effects.'] } },
        { think: { q: 'Your answer?', a: 'parent render, child render, child layout, parent layout, child effect, parent effect. Rendering goes down the tree. Both kinds of effects go up. All layout effects run before the first normal effect.' } },
        { word: ['Cleanup', 'It belongs to the render in which it was created, so it sees the values of this render.'] },
        { code: { label: 'Question 6: the component renders with id 1, then with id 2, then it is removed', lang: 'jsx', src: 'function Room({ id }) {\n  useEffect(() => {\n    console.log(\'open\', id);\n    return () => console.log(\'close\', id);\n  }, [id]);\n  return null;\n}', notes: ['Write one line for each of the three moments.'] } },
        { think: { q: 'Your answer?', a: 'open 1, then close 1 and open 2, then close 2. The cleanup runs before the next effect, with the **old** id. This is what makes a subscription safe: exactly the one that was opened is closed again.' } }
      ] },
      { title: 'Dependencies', body: [
        'React compares each value in the dependency list with the one of the last render, using `Object.is`. No list means: after every render. An empty list means: only once.',
        { code: { label: 'Question 7: how often does the effect run when a click changes `n`?', lang: 'jsx', src: 'function List() {\n  const [n, setN] = useState(0);\n  const options = { size: 10 };\n  useEffect(() => {\n    console.log(\'effect\');\n  }, [options]);\n  return <button onClick={() => setN(n + 1)}>{n}</button>;\n}', notes: ['Ask for the dependency: is it the same object as in the last render?'] } },
        { think: { q: 'Your answer?', a: 'After every render, so once at the start and once per click. The object literal creates a new object in each render, and two objects are never equal by reference. Move it out of the component, or into the effect, or depend on `options.size`.' } },
        { code: { label: 'Question 8: which number does the page show after five seconds?', lang: 'jsx', src: 'function Clock() {\n  const [s, setS] = useState(0);\n  useEffect(() => {\n    const id = setInterval(() => setS(s + 1), 1000);\n    return () => clearInterval(id);\n  }, []);\n  return <p>{s}</p>;\n}', notes: ['The effect runs once. Which `s` does its callback know?'] } },
        { think: { q: 'Your answer?', a: '1, and it stays there. The interval callback was created in the first render, where `s` is 0. So it says "set it to 1" every second. This is a stale closure. The repair is the updater function: `setS(s => s + 1)`.' } }
      ] },
      { title: 'Who renders again?', body: [
        'If a component renders, all its children render too, unless they are wrapped in `memo` and their props are the same.',
        { code: { label: 'Question 9: which logs appear at each click?', lang: 'jsx', src: 'const A = memo(function A({ onPick }) { console.log(\'A\'); return null; });\nconst B = memo(function B({ size }) { console.log(\'B\'); return null; });\nfunction C() { console.log(\'C\'); return null; }\n\nfunction App() {\n  const [n, setN] = useState(0);\n  return (\n    <>\n      <button onClick={() => setN(n + 1)}>{n}</button>\n      <A onPick={() => {}} />\n      <B size={3} />\n      <C />\n    </>\n  );\n}', notes: ['Compare the props of each child with those of the last render.'] } },
        { think: { q: 'Your answer?', a: 'A and C. `A` has `memo`, but gets a new function in each render, so its props differ. `B` gets the same number and is skipped. `C` has no `memo`, so it always renders with its parent. The React Compiler would keep the function and the elements stable by itself.' } },
        { word: ['Bail out', 'React compares the new state with the old one by `Object.is`. If they are the same, it does not render the children.'] },
        { code: { label: 'Question 10: does the list on the page get longer?', lang: 'jsx', src: 'function Names() {\n  const [names, setNames] = useState([\'Asha\']);\n  function add() {\n    names.push(\'Ravi\');\n    setNames(names);\n  }\n  return <button onClick={add}>{names.join(\', \')}</button>;\n}', notes: ['Is the value that the setter gets a new one?'] } },
        { think: { q: 'Your answer?', a: 'No. `push` changes the array in place, and `setNames` gets the same reference. React sees no change and bails out. The new name lies in memory and appears only if something else causes a render. Write `setNames([...names, "Ravi"])`.' } }
      ] },
      { title: 'Identity: position and key', body: [
        'React keeps the state of a component as long as the same component type stands at the same **position** in the tree, with the same `key`.',
        { code: { label: 'Question 11: "draft" was typed for Asha. What does the field show for Ravi?', lang: 'jsx', src: 'function Note({ person }) {\n  const [text, setText] = useState(\'\');\n  return <input aria-label={person} value={text} onChange={e => setText(e.target.value)} />;\n}\nfunction App() {\n  const [person, setPerson] = useState(\'Asha\');\n  return (\n    <>\n      <button onClick={() => setPerson(\'Ravi\')}>Ravi</button>\n      <Note person={person} />\n    </>\n  );\n}', notes: ['Is the `Note` for Ravi a new component for React?'] } },
        { think: { q: 'Your answer?', a: 'Still "draft". The same type stands at the same position, so React only changes the prop and keeps the state. With `<Note key={person} … />`, each person gets a component of their own, and the field is empty.' } },
        { code: { label: 'Question 12: a click changes `on`. What happens to the text in the input?', lang: 'jsx', src: 'function App() {\n  const [on, setOn] = useState(false);\n  function Box() { return <input defaultValue="" />; }\n  return (\n    <>\n      <button onClick={() => setOn(!on)}>Toggle</button>\n      <Box />\n    </>\n  );\n}', notes: ['Where is `Box` created, and how often?'] } },
        { think: { q: 'Your answer?', a: 'It disappears. `Box` is a new function in each render of `App`, so for React it is a different component type each time. React removes the old one with its DOM and creates a new one. Always define components at the top level of the file.' } }
      ] }
    ],
    deeper: [
      { title: 'What StrictMode changes', body: [
        'In development, StrictMode calls each component function twice and runs each effect as setup, cleanup, setup when the component appears. So question 6 would begin with "open 1, close 1, open 1". In production this does not happen. It finds effects without a proper cleanup.'
      ] },
      { title: 'Setting state during a render', body: [
        'If a component calls its own setter while rendering, React throws away the result and calls the function again at once, before the children. This is allowed only with a condition, for example to reset something when a prop changes. Without a condition it is an endless loop, and React stops with "Too many re-renders".'
      ] },
      { title: 'flushSync', body: [
        '`flushSync(() => setCount(1))` forces the render and the commit inside this line. After it, the DOM is new, but the variable `count` in the running function is still the old one. You need it rarely, for example to scroll to a row that has just been added.'
      ] },
      { title: 'Transitions change the order', body: [
        'Updates inside `startTransition` have a lower priority. React renders the urgent updates first and can interrupt the render of the transition. So a component can log a render that never reaches the page. That is why a render must be pure.'
      ] }
    ],
    walk: [
      'One component with everything in it. First render, then one click:',
      { code: { label: 'Mixed.jsx', lang: 'jsx', src: 'function Mixed() {\n  const [n, setN] = useState(0);\n  console.log(\'render\', n);\n  useEffect(() => {\n    console.log(\'effect\', n);\n    return () => console.log(\'cleanup\', n);\n  }, [n]);\n  useLayoutEffect(() => { console.log(\'layout\', n); });\n  return <button onClick={() => { setN(c => c + 1); console.log(\'click\', n); }}>{n}</button>;\n}', notes: ['**First render:** render 0, layout 0, effect 0.', '**The click:** "click 0", because the handler still belongs to the first render.', '**The new render:** render 1, layout 1, cleanup 0, effect 1. The cleanup sees the old value.', '**The layout effect** has no dependency list, so it runs after every render. It has no cleanup.'] } },
      { figure: 'order' }
    ],
    mistakes: [
      { wrong: '"`setCount` changes `count`."', right: 'It asks for a new render. The variable of this render stays the same.' },
      { wrong: '"Three setters mean three renders."', right: 'They are batched into one.' },
      { wrong: '"The parent effect runs first."', right: 'Rendering goes from the parent to the child, effects from the child to the parent.' },
      { wrong: 'Changing an array in the state and setting it again.', right: 'Create a new array. The same reference means no render.' },
      { wrong: 'Defining a component inside another one.', right: 'Define it at the top level, or its state is lost with every render.' }
    ],
    say: [
      'Each render has its own snapshot of props and state. Setting state does not change the variable, it queues an update, and React batches the updates of an event into one render. If the next value depends on the previous one, I use an updater function.',
      'The order is render from parent to child, then the commit, then layout effects and effects from child to parent. On an update the cleanup runs first, with the values of the old render.',
      'React keeps the state of a component by its type, position and key. So a changed key resets it, and a component that is defined inside another one loses its state on every render.'
    ],
    follow: [
      ['Why does React batch updates?', 'To avoid renders that nobody would see, and to avoid a half-updated page. If a handler sets three states, the user should see all three changes at once.'],
      ['How do you read the new state directly after setting it?', 'I calculate it first: `const next = count + 1; setCount(next); save(next);`. An effect is the right place only if something outside React has to be synchronised.'],
      ['Does `memo` prevent every render?', 'No. A component still renders when its own state changes or when a context that it reads changes. `memo` only compares the props that come from the parent.'],
      ['What does a render cost?', 'React calls the function and compares the result with the last one. The DOM is changed only where something differs. So a render is not a DOM update, and most renders are cheap. I measure with the Profiler before I optimise.']
    ],
    quiz: [
      ['`setN(n + 1); setN(n + 1);` with `n` as 4. What is the next value?', '5. Both say "set it to 5".'],
      ['Which effect runs first, that of the child or that of the parent?', 'That of the child.'],
      ['Which value does a cleanup see?', 'The one of the render in which it was created.'],
      ['How does React compare dependencies?', 'With `Object.is`, one by one.'],
      ['How do you reset the state of a component from outside?', 'Give it a different `key`.'],
      ['What does StrictMode do to effects in development?', 'It runs setup, cleanup and setup again when the component appears.']
    ],
    takeaways: [
      'One render, one snapshot.',
      'Several updates, one render.',
      'Render goes down, effects go up, cleanup comes first.',
      'Same reference, no render.',
      'State lives at a position with a type and a key.'
    ],
    figures: [
      { id: 'order', viewBox: '0 0 360 190', title: 'The log of the mixed component', desc: 'First render: render 0, layout 0, effect 0. After the click: click 0, render 1, layout 1, cleanup 0, effect 1.', caption: 'On the right, the cleanup still belongs to the first render.',
        svg: `${T(86, 18, 'first render', 'd-bold d-mid')}${T(268, 18, 'after the click', 'd-bold d-mid')}${['render 0', 'layout 0', 'effect 0'].map((s, i) => B(16, 28 + i * 32, 140, 26, i ? 'f-green' : 'f-blue', s)).join('')}${['click 0', 'render 1', 'layout 1', 'cleanup 0', 'effect 1'].map((s, i) => B(198, 28 + i * 32, 140, 26, ['f-grey', 'f-blue', 'f-green', 'f-yellow', 'f-green'][i], s)).join('')}` }
    ],
    steppers: [
      { id: 'cycle', viewBox: '0 0 360 130', title: 'From setState to the page', desc: 'Update is queued, render, commit, layout effects, paint, effects.',
        svg: frames([[0, 'A setter puts an update into the queue. The current function runs on with its old values.'], [1, 'React calls the component functions, the parent before its children. The result is only a description.'], [2, 'React compares it with the last result and changes the DOM where something differs.'], [3, 'Layout effects run, before the browser paints. They can still measure and correct.'], [4, 'The browser paints, and then the effects run: first all cleanups, then the new effects.']].map(([n, t]) => [t, `${['queue', 'render', 'commit', 'layout', 'effects'].map((s, i) => B(4 + i * 71, 40, 66, 46, i === n ? 'f-yellow' : i < n ? 'f-green' : 'f-grey', s)).join('')}`])) }
    ],
    demos: [],
    prereqs: [['usestate-vs-useref', 'state and refs'], ['useeffect-deps-cleanup', 'dependencies and cleanup'], ['stale-closure-countdown', 'old values in a closure'], ['what-causes-rerender', 'what causes a render'], ['virtual-dom-reconciliation-keys', 'position and key'], ['output-scope-closures', 'closures and the way to answer']],
    related: ['what-causes-rerender', 'stale-closure-countdown', 'strictmode-double-effects', 'virtual-dom-reconciliation-keys', 'react-rapid-fire', 'fiber-concurrent-rendering'],
    staff: ['Say at the beginning: React version, StrictMode or not, compiler or not.', 'Separate render and commit in every sentence. Many candidates mix them up.', 'Finish with the repair, not with the output.'],
    sources: [
      ['React: State as a snapshot', 'https://react.dev/learn/state-as-a-snapshot'],
      ['React: Queueing a series of state updates', 'https://react.dev/learn/queueing-a-series-of-state-updates'],
      ['React: Preserving and resetting state', 'https://react.dev/learn/preserving-and-resetting-state'],
      ['React: useEffect', 'https://react.dev/reference/react/useEffect'],
      ['React: Render and commit', 'https://react.dev/learn/render-and-commit']
    ],
    portal: { good: ['Each render has its own snapshot. Setters queue updates, React batches them into one render, and an updater function gets the newest value.', 'Render goes from parent to child, layout effects and effects from child to parent, and a cleanup runs first with the old values. State is kept by type, position and key.'], code: { lang: 'jsx', tags: ['react', 'state', 'effects', 'output'], src: 'function add() {              // count is 0 in this render\n  setCount(count + 1);        // "set it to 1"\n  setCount(count + 1);        // "set it to 1" again\n  setCount(c => c + 1);       // gets 1, gives 2\n  console.log(count);         // still 0\n}                             // one render, count is 2' } }
  });
})();
