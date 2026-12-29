(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('state', {
    schema: 3,
    id: 'state',
    track: 'modern-react',
    order: 1,
    level: 'Easy',
    title: 'Why did my state not update immediately?',
    concepts: ['react', 'state management', 'rendering', 'useState'],
    verified: '2026-12-29',
    goal: 'After this guide you can predict what `useState` does, and you never again wonder why the old value is in the console.',
    ask: ['Why does `console.log(count)` right after `setCount(count + 1)` show the **old** number?', 'Why does calling `setCount(count + 1)` twice add only **one**?', 'When do you need an **updater function**, and when is it not enough?', 'Why does the page not change after `items.push(...)`?'],
    plain: 'I have called `setCount`, but the variable `count` is still the same. Why?',
    start: {
      know: 'You know components, `useState` and click functions. You know what state is. New here is when exactly a new value becomes visible.',
      need: 'Please predict what each example shows before you read the answer. This topic is about exactly this skill.'
    },
    words: [
      ['State', 'A value that React remembers for a component.'], ['Render', 'React calls your component.'], ['Snapshot', 'The values that belong to one render. They never change.'], ['Setter', 'The function that asks React for a new value, such as `setCount`.'], ['Queue', 'The list of changes that React works through before the next render.'], ['Updater', 'A function that gets the newest value: `c => c + 1`.'], ['Batching', 'React collects several changes and renders once.'], ['Mutate', 'To change an existing object or list.']
    ],
    big: [
      'The whole guide in one sentence: **`setCount` does not change your variable. It asks React to call the component again, with a new value.**',
      { stepper: 'click' },
      'The click function that is running belongs to the old render. It keeps its old `count` until the end.'
    ],
    lesson: [
      {
        title: 'Each render has its own values',
        body: [
          { word: ['State', 'React keeps it outside of your component.'] },
          { word: ['Render', 'At each one, `useState` gives you the current value.'] },
          { word: ['Snapshot', 'In this one call, `count` is a constant. You even write `const`.'] },
          { lines: { lang: 'jsx', rows: [
            ['const [count, setCount] = useState(0);', 'In this render, `count` is 0.'],
            ['function add() {', 'This function belongs to this render.'],
            ['  setCount(count + 1);', 'Means `setCount(1)`: please render again with 1.'],
            ['  console.log(count);', 'Shows **0**. `count` is a constant of this render.'],
            ['}', 'The end.']
          ] } },
          'If you need the new value at once, calculate it first: `const next = count + 1; setCount(next); save(next);`',
          { think: { q: 'Would it help to wait, for example with `await setCount(1)`?', a: 'No. `setCount` returns nothing that you could wait for. And also after waiting, the function still has its old constant.' } }
        ]
      },
      {
        title: 'The setter puts something in a queue',
        body: [
          { word: ['Setter', 'It only gives React a task.'] },
          { word: ['Queue', 'React collects the tasks while your function runs.'] },
          { word: ['Batching', 'Only when your function is finished does React render, once for all tasks.'] },
          { lines: { lang: 'jsx', rows: [
            ['setCount(count + 1);', '`count` is 0: "set it to 1".'],
            ['setCount(count + 1);', '`count` is still 0: again "set it to 1".'],
            ['', 'The result is 1 and not 2.']
          ] } },
          { demo: 0 },
          { think: { q: 'A click function calls `setName`, `setAge` and `setOpen`. How often does React render?', a: 'Once, with all three new values.' } }
        ]
      },
      {
        title: 'The updater gets the newest value',
        body: [
          { word: ['Updater', 'You give the setter a **function** in place of a value. React calls it with the value that is current at that moment.'] },
          { lines: { lang: 'jsx', rows: [
            ['setCount(c => c + 1);', '"Take the newest value and add 1": 0 becomes 1.'],
            ['setCount(c => c + 1);', 'The same again: 1 becomes 2.'],
            ['', 'The result is 2.']
          ] } },
          { play: { id: 'queue', title: 'Try it: how React works through the queue', task: 'This is a small model of the queue. Guess the three results, and then make up your own queue.', js: "function run(state, queue) {\n  for (const step of queue) {\n    state = typeof step === 'function' ? step(state) : step;\n  }\n  return state;\n}\n\nconst count = 0;\nconst plusOne = c => c + 1;\n\nconsole.log(run(count, [count + 1, count + 1]));\nconsole.log(run(count, [plusOne, plusOne]));\nconsole.log(run(count, [count + 5, plusOne]));" } },
          'The rule: if the new value depends on the old one, take the updater. If not, write the value directly: `setOpen(false)`.',
          { think: { q: 'The updater gives you the newest value. Can you send it to the server in the updater?', a: 'No. An updater must only calculate, because React may call it twice. Send it in the click function, with a value that you calculated before.' } }
        ]
      },
      {
        title: 'Old values after waiting',
        body: [
          'A function keeps its values also when it continues much later:',
          { lines: { lang: 'jsx', rows: [
            ['async function add() {', 'Runs at a click.'],
            ['  await save();', 'Takes 2 seconds. In this time the user clicks two more times.'],
            ['  setCount(count + 1);', 'All three functions have `count` = 0. The result is 1.'],
            ['}', 'The end.']
          ] } },
          'With `setCount(c => c + 1)` the result is 3. It is the same with `setTimeout` and `setInterval`.',
          { demo: 1 },
          { think: { q: 'When is even the updater not enough?', a: 'When you want to **read** the newest value after waiting, without changing it. Then you also keep it in a ref, or you ask the server again.' } }
        ]
      },
      {
        title: 'Do not change lists and objects',
        body: [
          { word: ['Mutate', 'React does not see this.'] },
          'React compares the old and the new value with `Object.is`. With a list, only the address counts. After `push`, it is still the same address.',
          { figure: 'address' },
          { table: { title: 'What to write', head: ['You want to', 'Not', 'But'], rows: [['add', '`items.push(x)`', '`setItems([...items, x])`'], ['remove', '`items.splice(i, 1)`', '`setItems(items.filter(i => i.id !== id))`'], ['change', '`items[0].done = true`', '`setItems(items.map(i => i.id === id ? { ...i, done: true } : i))`'], ['change an object', "`user.name = 'Ravi'`", "`setUser({ ...user, name: 'Ravi' })`"], ['sort', '`items.sort()`', '`setItems(items.toSorted())`']] } },
          { think: { q: '`items.push(x); setItems([...items]);` works. Is it good?', a: 'The page changes, because the list is new. But you have also changed the old list, which other parts of the app may still use. Write `[...items, x]` directly.' } }
        ]
      },
      {
        title: 'Changing something deep inside',
        body: [
          'Often the state is an object with more objects in it: a person with an address, a cart with lines. You want to change only the city. Each level **on the way** to the city needs a copy:',
          { lines: { title: 'One field, three levels', lang: 'jsx', rows: [
            ['setUser({', 'A new outer object, so that React notices something.'],
            ['  ...user,', 'Take over everything else: name, age.'],
            ['  address: {', 'A new address as well. It is on the way.'],
            ['    ...user.address,', 'Take over street and pin code.'],
            ["    city: 'Pune'", 'Only this is really new.'],
            ['  }', 'The end of the address.'],
            ['});', 'The end.']
          ] } },
          "What if you forget the inner copy and write `user.address.city = 'Pune'`? Then the old and the new user share the **same** address. A part of the page that compares the address sees no change and stays old.",
          { play: { id: 'share', title: 'Try it: what is shared?', task: 'Which of the three comparisons would a `memo` component use for `address`?', js: "const user = { name: 'Asha', address: { city: 'Goa', street: 'MG Road' } };\n\nconst wrong = { ...user };\nwrong.address.city = 'Pune';                       // the inner object is still the old one\nconsole.log('old user now says:', user.address.city);\n\nuser.address.city = 'Goa';                         // put it back\nconst right = { ...user, address: { ...user.address, city: 'Pune' } };\nconsole.log('old:', user.address.city, ' new:', right.address.city);\nconsole.log('address is new:', user.address !== right.address);" } },
          'With four levels this becomes hard to read. Two ways out:',
          { list: ['**Flatten the state.** Store lines in one object by id, `{ 7: {…}, 8: {…} }`. Then there is only one level on the way.', "**Take the library Immer.** You write `draft.address.city = 'Pune'` in a function, and it makes the necessary copies by itself."] },
          { think: { q: 'You copy with `structuredClone(user)` and then change the city. Does it work?', a: 'Yes, but it copies **everything**, also what has not changed. All parts look new, so every `memo` component renders again. For large states this is slow.' } }
        ]
      },
      {
        title: 'The first value',
        body: [
          'The value in `useState(…)` counts only at the first render. After that, React ignores it.',
          { lines: { lang: 'jsx', rows: [
            ['useState(loadFromStorage())', 'The function runs at **every** render, and the result is thrown away.'],
            ['useState(() => loadFromStorage())', 'With an arrow function, React calls it only at the first render.'],
            ['useState(props.name)', 'Only the first name. Later changes of the prop do not arrive.']
          ] } },
          { think: { q: 'Why is `useState(loadFromStorage)` without brackets also right?', a: 'You pass the function itself, and React calls it once.' } }
        ]
      },
      {
        title: 'How long does a state live?',
        body: [
          'React does not store the state under the name of your variable. It stores it under the **place** of the component in the tree. As long as the same component stands at the same place, the state stays.',
          { table: { title: 'Kept or lost?', head: ['What happens', 'The state'], rows: [
            ['the component renders again, with other props', 'stays'],
            ['it is removed: `{open && <Form />}` with `open` = false', 'is gone for ever'],
            ['at the same place there is now another component', 'is gone'],
            ['the `key` changes', 'is gone, the component begins again']
          ] } },
          'The first row surprises people. A form shows `<Editor person={person} />`. You choose another person, but the text field still contains the name of the first one. React says: same component, same place, so I keep the state.',
          'The cure is one word: `<Editor key={person.id} person={person} />`. Another key means another component for React. It starts from the beginning, with the first value of the new person.',
          { think: { q: 'You want to keep the text of a form although it is hidden for a moment. What do you do?', a: 'Do not remove it but hide it, for example with `hidden`. Or keep the state one level higher, in a component that stays.' } }
        ]
      },
      {
        title: 'What does not belong into the state?',
        body: [
          'Beginners put everything into the state. Then two values can say different things. Ask of each value: **can I calculate it from something that is already there?**',
          { lines: { title: 'Too much state', lang: 'jsx', rows: [
            ['const [items, setItems] = useState([]);', 'Right: nobody else knows the list.'],
            ['const [count, setCount] = useState(0);', 'Too much: it is always `items.length`.'],
            ['const [total, setTotal] = useState(0);', 'Too much: it can be calculated from `items`.']
          ] } },
          'With three states you must change three things at every place. If one is forgotten, the page shows "3 items" above a list of four. Write `const count = items.length` in the component. It is calculated again at each render and can never be wrong.',
          'Is that not slow? For a few thousand entries it takes less than a millisecond. Only for really expensive calculations take `useMemo`.',
          { table: { title: 'Where does it belong?', head: ['The value', 'Place'], rows: [
            ['the user has typed it or chosen it', 'state'],
            ['can be calculated from state or props', 'a normal variable'],
            ['changes, but the page need not show it (a timer id)', '`useRef`'],
            ['should be in a shared link (filter, page number)', 'the address'],
            ['comes from the server', 'a query library or the server component']
          ] } },
          { think: { q: 'A list and the selected entry: do you store the entry or its id?', a: 'The id. If you stored the whole entry, there would be two copies of it. After a change in the list, the selected one would still show the old text.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Is setState asynchronous?', body: [
        'People often say so, but it is not exact. The setter runs at once and only notes the task. React renders a little later. The important point is another one: the variable in the current render never changes, no matter how long you wait.'
      ] },
      { title: 'flushSync', body: [
        '`flushSync(() => setItems(next))` makes React change the page at once. You need this rarely, for example to scroll to a new row directly afterwards. The variable stays old here too.'
      ] },
      { title: 'One state or several?', body: [
        'Put values that always change together into one object. Keep the others separate. If the changes get complicated, collect them in one place with `useReducer`.'
      ] },
      { title: 'Batching everywhere', body: [
        'Since React 18, React also collects changes in timers and after an `await`. Before, this only worked in React event functions. After each `await`, a new group begins.'
      ] }
    ],
    walk: [
      'A small shopping list with all rules from this guide:',
      { code: { label: 'ShoppingList.jsx', lang: 'jsx', src: "function ShoppingList() {\n  const [items, setItems] = useState([]);\n  const [text, setText] = useState('');\n\n  function add(event) {\n    event.preventDefault();\n    if (!text.trim()) return;\n    const next = [...items, { id: crypto.randomUUID(), text }];\n    setItems(next);\n    setText('');\n    localStorage.setItem('items', JSON.stringify(next));\n  }\n\n  function remove(id) {\n    setItems(list => list.filter(item => item.id !== id));\n  }\n\n  return (\n    <form onSubmit={add}>\n      <label>\n        Item <input value={text} onChange={e => setText(e.target.value)} />\n      </label>\n      <button>Add</button>\n      <ul>\n        {items.map(item => (\n          <li key={item.id}>\n            {item.text}{' '}\n            <button type=\"button\" onClick={() => remove(item.id)}>Remove</button>\n          </li>\n        ))}\n      </ul>\n    </form>\n  );\n}", notes: [
        '**`next`** is calculated first, because we need it twice: for the state and for storing. `items` would still be the old list there.',
        '**`setItems` and `setText`** cause only one render together.',
        '**`remove`** uses an updater, because the new list depends on the old one.',
        '**Nothing is changed in place**: `[...items, …]` and `filter` create new lists.'
      ] } }
    ],
    mistakes: [
      { wrong: 'Reading the variable directly after the setter.', right: 'It still has the old value. Calculate the new one before.' },
      { wrong: '`setCount(count + 1)` in a loop or after an `await`.', right: 'Use `setCount(c => c + 1)`.' },
      { wrong: '`items.push(x); setItems(items);`', right: 'The same list, so no render. Make a new one.' },
      { wrong: '`onClick={add()}`', right: 'This calls the function during the render. Write `onClick={add}`.' },
      { wrong: '`useState(expensive())`', right: 'It runs at each render. Write `useState(() => expensive())`.' },
      { wrong: 'Storing a sum or a filtered list as a state of its own.', right: 'Calculate it while rendering. Then it can never contradict the list.' },
      { wrong: 'Copying only the outer object when something inside changes.', right: 'Copy each level on the way to the change.' }
    ],
    say: [
      'State is a snapshot. Each render has its own constants. The setter does not change my variable. It queues an update and triggers a new render, and only there do I see the new value.',
      'React batches several setters into one render. Two times count plus one gives only one more, because both see the same count. With an updater function, each gets the result of the one before.',
      'React compares with Object.is. So I never mutate arrays and objects, but create new ones. If I need the new value at once, I calculate it in a variable before I set it.'
    ],
    follow: [
      ['Is `setState` asynchronous?', 'It notes the task at once, and React renders a little later. You cannot wait for it, and the variable of the current render never changes.'],
      ['How do you do something after the page has changed?', 'If it follows from a click, I do it in the click function with the calculated value. If I need the finished page, in an effect.'],
      ['What happens if I set the same value again?', 'Normally nothing. React may call the component once more, but skips the children.'],
      ['When do you use `useReducer`?', 'When there are many kinds of changes, or when the next state depends on several values.'],
      ['When is the state of a component lost?', 'When it is removed, when another component stands at its place, or when its `key` changes. New props alone do not reset it.'],
      ['What should not be state?', 'Everything that I can calculate from props or other state. Two sources for one fact will differ at some time.']
    ],
    quiz: [
      ['`count` is 3. `setCount(4); console.log(count);` What is shown?', '3.'],
      ['`count` is 0. Three times `setCount(count + 1)` in one click. What is the result?', '1.'],
      ['And three times `setCount(c => c + 1)`?', '3.'],
      ['How often does React render after three setters in one function?', 'Once.'],
      ['How do you add an item to a list in the state?', '`setItems([...items, item])`.'],
      ['Why does `user.name = \'Ravi\'; setUser(user)` do nothing?', 'It is the same object, so React sees no change.'],
      ['How do you reset a component from outside?', 'Give it a new `key`.']
    ],
    takeaways: [
      'The setter does not change your variable. It asks for a new render.',
      'In one render, all values are constant.',
      'New value from the old one: `setCount(c => c + 1)`.',
      'Need the new value at once? Calculate it in a variable first.',
      'Never change lists and objects in place.'
    ],
    figures: [
      {
        id: 'address', viewBox: '0 0 360 200', title: 'The same list or a new one?',
        desc: 'Left: after push, old and new point to the same list, no render. Right: with spread, there is a second list, React renders.',
        caption: 'React does not look into the list. It only asks: is it the same one?',
        svg: `${T(86, 18, 'push', 'd-bold d-mid')}${B(6, 30, 72, 36, 'f-grey', 'old')}${B(94, 30, 72, 36, 'f-grey', 'new')}${A('M46 70 L72 98')}${A('M126 70 L100 98')}${B(16, 102, 140, 42, 'f-yellow', 'list')}${T(86, 176, 'same: no render', 'd-text d-mid')}${T(274, 18, '[...items, x]', 'd-bold d-mid')}${B(194, 30, 72, 36, 'f-grey', 'old')}${B(282, 30, 72, 36, 'f-grey', 'new')}${A('M230 70 V98')}${A('M318 70 V98')}${B(194, 102, 72, 42, 'f-yellow', 'list')}${B(282, 102, 72, 42, 'f-green', 'list 2')}${T(274, 176, 'different: render', 'd-text d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'click', viewBox: '0 0 360 150', title: 'What happens at a click',
        desc: 'Four steps: render 1 with count 0, the click asks for 1, the function ends with the old count, render 2 with count 1.',
        svg: frames([
          ['Render 1. In it, `count` is 0. The click function is created here too.', `${B(20, 40, 140, 60, 'f-blue', 'render 1', 'count = 0')}`],
          ['You click. `setCount(1)` puts a task into the queue of React.', `${B(20, 40, 140, 60, 'f-blue', 'render 1', 'count = 0')}${B(200, 40, 140, 60, 'f-yellow', 'queue', 'set to 1')}${A('M164 70 H196')}`],
          ['The click function continues. `console.log(count)` shows 0, because it belongs to render 1.', `${B(20, 40, 140, 60, 'f-yellow', 'render 1', 'log: 0')}${B(200, 40, 140, 60, 'f-grey', 'queue', 'set to 1')}`],
          ['The function is finished. React calls the component again. In render 2, `count` is 1.', `${B(20, 40, 140, 60, 'f-grey', 'render 1', 'count = 0')}${B(200, 40, 140, 60, 'f-green', 'render 2', 'count = 1')}${A('M164 70 H196')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Three times plus one',
        intro: 'Choose what is written in the click function, three times. Then click.',
        markup: `<div class="demo-controls"><label>Code <select class="q3-k"><option value="v">setCount(count + 1)</option><option value="u">setCount(c =&gt; c + 1)</option></select></label><button type="button" class="q3-g">Click</button><button type="button" class="q3-z">Back to 0</button></div><div class="demo-stage"><p>On the page: <b class="q3-n"></b></p><ol class="q3-l"></ol></div><p class="demo-readout q3-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let count = 0;
          function draw(t) { G.put($('.q3-n'), count); G.put($('.q3-r'), t); }
          $('.q3-g').addEventListener('click', () => {
            const old = count, up = $('.q3-k').value === 'u', out = []; let s = count;
            for (let i = 0; i < 3; i++) { const before = s; s = up ? s + 1 : old + 1; out.push(up ? before + ' becomes ' + s : 'set to ' + old + ' + 1 = ' + s); }
            count = s; $('.q3-l').replaceChildren(...out.map(t => { const li = document.createElement('li'); li.textContent = t; return li; }));
            draw(up ? 'Each step got the result of the one before: 3 more.' : 'All three used the same old count (' + old + '): only 1 more.');
          });
          $('.q3-z').addEventListener('click', () => { count = 0; $('.q3-l').replaceChildren(); draw('Click.'); }); draw('What do you expect?');
        },
        read: 'The list shows the queue of React. In the first case, it contains the same task three times.'
      },
      {
        title: 'Clicking while something is waiting',
        intro: 'Each click waits 1.5 seconds and then adds 1. Click three times quickly.',
        markup: `<div class="demo-controls"><label>After waiting <select class="aw-k"><option value="v">setCount(count + 1)</option><option value="u">setCount(c =&gt; c + 1)</option></select></label><button type="button" class="aw-g">Click</button></div><div class="demo-stage"><p>count: <b class="aw-n">0</b></p><p>Clicks: <b class="aw-c">0</b></p></div><p class="demo-readout aw-r" aria-live="polite">Click three times quickly.</p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let count = 0, clicks = 0, open = 0;
          $('.aw-g').addEventListener('click', () => {
            const seen = count, up = $('.aw-k').value === 'u'; clicks++; open++; G.put($('.aw-c'), clicks); G.put($('.aw-r'), 'This click remembers count = ' + seen + '.');
            setTimeout(() => { count = up ? count + 1 : seen + 1; open--; G.put($('.aw-n'), count); if (!open) G.put($('.aw-r'), count === clicks ? 'All clicks were counted.' : clicks + ' clicks, but count is ' + count + '. The clicks used an old value.'); }, 1500);
          });
          $('.aw-k').addEventListener('change', () => { count = clicks = 0; G.put($('.aw-n'), 0); G.put($('.aw-c'), 0); G.put($('.aw-r'), 'Started again. Click three times quickly.'); });
        },
        read: 'This mistake appears only with fast clicking or a slow server. In your own test, everything looks right.'
      }
    ],
    prereqs: [['react-basics', 'components, props, state and events'], ['js-objects-arrays', 'spread, `map` and `filter` make new lists and objects']],
    related: ['what-causes-rerender', 'usestate-vs-useref', 'stale-closure-countdown', 'refactor-form-usereducer', 'rules-of-hooks', 'props-vs-state'],
    staff: [
      'Store as little state as possible and calculate the rest.',
      'Treat the browser copy of server data as possibly old.',
      'Guard slow actions against double clicks and late answers.',
      'Check limits on the server as well as in the browser.'
    ],
    sources: [
      ['React Docs: State as a Snapshot', 'https://react.dev/learn/state-as-a-snapshot'],
      ['React Docs: Queueing a Series of State Updates', 'https://react.dev/learn/queueing-a-series-of-state-updates'],
      ['React Docs: useState', 'https://react.dev/reference/react/useState'],
      ['React Docs: flushSync', 'https://react.dev/reference/react-dom/flushSync'],
      ['React Docs: Updating Objects in State', 'https://react.dev/learn/updating-objects-in-state'],
      ['React Docs: Updating Arrays in State', 'https://react.dev/learn/updating-arrays-in-state'],
      ['React Docs: You Might Not Need an Effect', 'https://react.dev/learn/you-might-not-need-an-effect']
    ],
    portal: {
      good: ['State is a snapshot per render; the setter queues a new render, so the current handler still sees the old value.', 'Use an updater for changes built on the old value, calculate the new value in a variable when needed now, and never mutate state.'],
      code: { lang: 'jsx', tags: ['react', 'state', 'useState'], src: "setItems(list => [...list, 'Pen']);\nsetItems(list => [...list, 'Bag']); // both are added" }
    }
  });
})();
