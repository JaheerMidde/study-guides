(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('useeffect-deps-cleanup', {
    schema: 3,
    id: 'useeffect-deps-cleanup',
    track: 'react',
    order: 6,
    level: 'Easy',
    title: 'useEffect: the dependency array, cleanup, and when you do not need an effect',
    concepts: ['react', 'hooks', 'effects', 'async'],
    verified: '2026-12-29',
    goal: 'After this guide you can write an effect that starts and stops correctly, and you notice when you do not need one.',
    ask: ['Explain how `useEffect`\'s dependency array works (no array vs `[]` vs `[a, b]`).', 'When exactly does a `useEffect` cleanup function run?', 'Why shouldn\'t you silence the `exhaustive-deps` ESLint rule?', 'Give 3 examples of code people mistakenly put inside `useEffect` that shouldn\'t be there.'],
    plain: 'My component should talk to something outside of React, such as a timer or a server. When does this code run, and how do I stop it again?',
    start: {
      know: 'You know state and what causes a render.',
      need: 'Think of an effect as a pair: **start** and **stop**. If you always write both, you avoid most mistakes.'
    },
    words: [
      ['Effect', 'Code that runs after the render and connects something outside of React.'], ['Setup', 'The part of the effect that starts something.'], ['Cleanup', 'The function that stops it again.'], ['Dependency', 'A value from the component that the effect uses.'], ['Dependency array', 'The list at the end that says when the effect runs again.'], ['Stale value', 'An old value that a function still holds.'], ['Race', 'Two answers come in the wrong order.'], ['exhaustive-deps', 'The lint rule that checks the list.'],
      ['useSyncExternalStore', 'A hook for reading a value that lives outside of React and changes by itself.']
    ],
    big: [
      'A component should only calculate what the page looks like. But sometimes it needs more: a timer, a listener on the window, a connection to a server. This belongs in an effect.',
      { figure: 'life' },
      { lines: { title: 'The form of every effect', lang: 'jsx', rows: [
        ['useEffect(() => {', 'Runs **after** React has changed the page.'],
        ['  start(id);', 'Setup: start something.'],
        ['  return () => stop(id);', 'Cleanup: a function that stops it again.'],
        ['}, [id]);', 'Run again only when `id` has changed.']
      ] } }
    ],
    lesson: [
      {
        title: 'A first effect',
        body: [
          { word: ['Effect', 'It connects your component with something that React does not control.'] },
          { word: ['Setup', 'Here we register a listener on the window.'] },
          { word: ['Cleanup', 'Here we remove it.'] },
          { lines: { lang: 'jsx', rows: [
            ['const [width, setWidth] = useState(window.innerWidth);', 'State, because the page shows it.'],
            ['useEffect(() => {', 'After the first render:'],
            ['  const update = () => setWidth(window.innerWidth);', 'A function with a name, so that we can remove it.'],
            ["  window.addEventListener('resize', update);", 'Start.'],
            ["  return () => window.removeEventListener('resize', update);", 'Stop.'],
            ['}, []);', 'The effect uses no value from the component. So once is enough.']
          ] } },
          { think: { q: 'What happens without the cleanup, when the component appears and disappears ten times?', a: 'Ten listeners are on the window, and all of them still run. This is a memory leak.' } }
        ]
      },
      {
        title: 'The list at the end',
        body: [
          { word: ['Dependency array', 'After each render, React compares its values with those of the last render.'] },
          { table: { title: 'The three forms', head: ['You write', 'The effect runs'], rows: [['no list at all', 'After **every** render'], ['`[]`', 'Only after the first one'], ['`[a, b]`', 'After the first one, and whenever `a` or `b` is different']] } },
          { demo: 0 },
          'React compares with `Object.is`. An object or a function that is created in the component is new at each render. If it is in the list, the effect runs every time.',
          { think: { q: '`useEffect(() => { … }, [{ id: 5 }])`. How often does it run?', a: 'After every render, because the object is a new one each time. Use the simple value: `[5]` or `[id]`.' } }
        ]
      },
      {
        title: 'You do not choose the list',
        body: [
          { word: ['Dependency', 'Every value from the component that you use in the effect: props, state and what you calculate from them.'] },
          'Many people think of the list as "when should it run?". That is wrong. The question is "which values does the effect use?". **All of them** must be in the list.',
          { word: ['Stale value', 'If one is missing, the effect continues to work with the old value.'] },
          { lines: { title: 'The classic mistake', lang: 'jsx', rows: [
            ['useEffect(() => {', 'Is supposed to count every second.'],
            ['  const t = setInterval(() => setCount(count + 1), 1000);', '`count` is always 0 here: the value of the first render.'],
            ['  return () => clearInterval(t);', 'The cleanup is right.'],
            ['}, []);', '`count` is missing. The page stops at 1.']
          ] } },
          'With `setCount(c => c + 1)`, the effect no longer needs `count`. Then the empty list is right. So you change the **code** and not only the list.',
          { word: ['exhaustive-deps', 'This rule finds missing values. If you switch it off with a comment, you hide a real mistake.'] },
          { play: { id: 'stale', title: 'Try it: an old value', task: 'A function remembers the value of its render. Change `add` so that it uses the newest value.', js: "let state = 0;\nconst setState = v => { state = typeof v === 'function' ? v(state) : v; };\n\nfunction render() {\n  const count = state;\n  return () => setState(count + 1);\n}\n\nconst add = render();\nadd();\nadd();\nadd();\nconsole.log(state);", solution: "let state = 0;\nconst setState = v => { state = typeof v === 'function' ? v(state) : v; };\n\nfunction render() {\n  return () => setState(c => c + 1);\n}\n\nconst add = render();\nadd();\nadd();\nadd();\nconsole.log(state);" } },
          { think: { q: 'Does the function `setCount` have to be in the list?', a: 'No. React promises that it is always the same one. The same is true for a ref.' } }
        ]
      },
      {
        title: 'When does the cleanup run?',
        body: [
          'At two times, and the first one is often forgotten:',
          { ordered: ['**Before the effect runs again**, because a dependency has changed. It gets the **old** values.', '**When the component disappears.**'] },
          { stepper: 'chat' },
          'The cleanup sees the values of its own render. That is right: the connection to room 1 must be closed with the number 1.',
          { think: { q: '`id` changes from 1 to 2. In which order do they run: render, cleanup, setup?', a: 'Render with 2, cleanup with 1, setup with 2.' } }
        ]
      },
      {
        title: 'In which order do parent and child run?',
        body: [
          'Suppose a parent and a child both have an effect. Which one comes first? Many people guess the parent. It is the **child**.',
          { play: { id: 'order', title: 'Try it: down, then up', task: 'Read the order. Then add a second child.', js: "const child = { name: 'Child', children: [] };\nconst parent = { name: 'Parent', children: [child] };\n\nconst effects = [];\nfunction render(c) {\n  console.log('render ', c.name);\n  c.children.forEach(render);                 // first deeper …\n  effects.push(c.name);                       // … and only then is this one finished\n}\n\nrender(parent);\nconsole.log('--- the page is changed ---');\neffects.forEach(name => console.log('effect ', name));" } },
          'Rendering goes from the top to the bottom: the parent must run first, because only then is it known which children exist. An effect belongs to a **finished** component. And the parent is only finished when all its children are.',
          { table: { title: 'The whole order', head: ['When', 'Order'], rows: [
            ['Render', 'parent, then child'],
            ['Effects at the start', 'child, then parent'],
            ['`id` changes, both depend on it', '**all** cleanups (child, parent), then all setups (child, parent)'],
            ['Several effects in one component', 'in the order in which they are written']
          ] } },
          'The third row is important: first everything old is stopped, and only then does anything new start. So the old connection of one component never meets the new one of another.',
          'What follows from this? In the effect of the parent, the children are already on the page, so it can measure them. But an effect of the **child** must not rely on something that the parent only prepares in its own effect. It does not exist yet.',
          { think: { q: 'The parent creates a map in an effect, and the child adds a marker in its effect. The marker fails. Why?', a: 'The effect of the child runs first, and the map does not exist yet. Put the map into the state of the parent, and render the child only once it is there.' } }
        ]
      },
      {
        title: 'Loading data',
        body: [
          'A request is an effect too, and it has a trap. The user clicks on Asha and then quickly on Ravi. The answer for Asha is slow and comes **last**. Then the page shows Asha, although Ravi was chosen.',
          { word: ['Race', 'Nobody promises you the order of the answers.'] },
          { lines: { lang: 'jsx', rows: [
            ['useEffect(() => {', 'Runs for each user.'],
            ['  let ignore = false;', 'A flag for this one run.'],
            ['  loadUser(id).then(user => {', 'Start the request.'],
            ['    if (!ignore) setUser(user);', 'Use the answer only if it is still wanted.'],
            ['  });', 'The end of the request.'],
            ['  return () => { ignore = true; };', 'When `id` changes: ignore this answer.'],
            ['}, [id]);', 'Load again for every new `id`.']
          ] } },
          { demo: 1 },
          'With an `AbortController`, you can also cancel the request itself. In larger apps, a library such as TanStack Query does all this for you.',
          { think: { q: 'Why may the function in `useEffect` not be `async`?', a: 'An `async` function always returns a promise. But React expects a cleanup function or nothing. So write an async function **inside** and call it.' } }
        ]
      },
      {
        title: 'You often do not need an effect',
        body: [
          'This is the most important step. Effects are for things **outside of React**. These three cases do not belong there:',
          { table: { title: 'Without an effect', head: ['What you want', 'Wrong', 'Right'], rows: [['Calculate something', 'An effect sets `fullName`', '`const fullName = a + b` in the component'], ['React to a click', 'An effect waits for `sent === true`', 'Do it in the click function'], ['Reset the state for another user', 'An effect sets everything back', '`key={user.id}`']] } },
          'An effect that only sets state renders twice, and for a short moment the user sees the old value.',
          { think: { q: 'After the click on "Buy" you want to show a message. Effect or click function?', a: 'The click function. You know exactly there that someone has clicked. In an effect you only see that a value is different, and not why.' } }
        ]
      },
      {
        title: 'Subscribing to something outside: useSyncExternalStore',
        body: [
          'In the first example an effect listened to the window and copied its width into the state. This works, but there is a gap: between the first render and the effect the value may already have changed, and you miss it.',
          { word: ['useSyncExternalStore', 'It is made for exactly this case: a value lives **outside** of React and changes by itself. You tell React how to subscribe and how to read. React does the rest.'] },
          { lines: { title: 'Is the browser online?', lang: 'jsx', rows: [
            ['function subscribe(callback) {', 'React hands over a function. Call it whenever something has changed.'],
            ["  window.addEventListener('online', callback);", 'The browser reports that the network is back.'],
            ["  window.addEventListener('offline', callback);", 'Or gone.'],
            ['  return () => {', 'And a function for stopping, as in an effect.'],
            ["    window.removeEventListener('online', callback);", 'Stop the first one.'],
            ["    window.removeEventListener('offline', callback);", 'Stop the second one.'],
            ['  };', 'The end of the cleanup.'],
            ['}', 'The end.'],
            ['const online = useSyncExternalStore(', 'In the component:'],
            ['  subscribe,', 'How to listen. Written **outside** of the component, so that it stays the same function.'],
            ['  () => navigator.onLine,', 'How to read the value now.'],
            ['  () => true', 'What applies on the server, where there is no `navigator`.'],
            [');', 'The end.']
          ] } },
          'React reads the value during the render, compares it after each report, and renders only if it is different. It also checks directly after the first render whether something has changed in the meantime. So the gap is closed.',
          '**One trap:** the reading function must return the **same** value as long as nothing has changed. `() => ({ online: navigator.onLine })` creates a new object each time. React believes that something has changed, and never stops rendering.',
          'Libraries such as Zustand and Redux use this hook inside. You write it yourself for things of the browser: the online state, `matchMedia`, or the history.',
          { think: { q: 'When is an effect with `setState` still right for a subscription?', a: 'If the values come as **events** and there is nothing that you could read at any time, for example messages of a chat. There you collect them in the state.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Twice in development', body: [
        'With `StrictMode`, React runs setup, cleanup and setup again at the start. So you see at once whether your cleanup is right. This does not happen in the finished app. Do not work around it with a ref. Repair the cleanup.'
      ] },
      { title: 'useLayoutEffect', body: [
        'It runs after React has changed the page, but **before** the user sees it. You need it when you measure an element and then move something. For everything else, take `useEffect`, because it does not hold up the page.'
      ] },
      { title: 'The newest value, without running again', body: [
        'Sometimes an effect needs a value but should not run again because of it, for example the theme in a message at connecting. In React 19.2 there is `useEffectEvent` for this. The function always sees the newest values and does not belong in the list.'
      ] },
      { title: 'Chains of effects', body: [
        'One effect sets `a`, another one reacts to `a` and sets `b`, a third one reacts to `b`. Each step is a render of its own, and nobody can follow the order. Calculate everything in one place, usually in the event function.'
      ] }
    ],
    walk: [
      'A complete component that loads data and shows all states:',
      { code: { label: 'UserCard.jsx', lang: 'jsx', src: "function UserCard({ id }) {\n  const [user, setUser] = useState(null);\n  const [error, setError] = useState(null);\n\n  useEffect(() => {\n    const controller = new AbortController();\n\n    async function load() {\n      try {\n        const res = await fetch(`/api/users/${id}`, { signal: controller.signal });\n        if (!res.ok) throw new Error('Status ' + res.status);\n        setUser(await res.json());\n      } catch (err) {\n        if (err.name !== 'AbortError') setError(err.message);\n      }\n    }\n\n    load();\n    return () => controller.abort();\n  }, [id]);\n\n  if (error) return <p role=\"alert\">{error}</p>;\n  if (!user) return <p>Loading…</p>;\n  return <h2>{user.name}</h2>;\n}\n\n// used like this, so that each user starts fresh:\n// <UserCard key={id} id={id} />", notes: [
        '**`load`** is an async function inside the effect.',
        '**`controller.abort()`** cancels the request when `id` changes or the component disappears.',
        '**`AbortError`** is no real error, because we cancelled it ourselves.',
        '**The `key`** makes sure that the old user and an old error are gone when another one is chosen.'
      ] } }
    ],
    mistakes: [
      { wrong: 'Leaving out a value, so that the effect runs less often.', right: 'It then works with old values. Change the code so that it does not need the value.' },
      { wrong: 'No cleanup for a timer, a listener or a connection.', right: 'Anyone who starts something also stops it.' },
      { wrong: '`useEffect(async () => { … })`', right: 'Write an async function inside and call it.' },
      { wrong: 'An effect that calculates state from other state.', right: 'Calculate it directly in the component.' },
      { wrong: 'An effect without a list that sets state.', right: 'This can become an endless loop: render, effect, set, render.' },
      { wrong: 'An effect of the child uses something that the parent creates in its effect.', right: 'Child effects run first. Pass it down through the state.' }
    ],
    say: [
      'An effect connects my component with something outside of React. It runs after the commit. Without a dependency array it runs after every render, with an empty one only at the start, and otherwise when one of the values is different.',
      'The cleanup runs before the effect runs again, with the old values, and when the component disappears. So I always write start and stop as a pair.',
      'I do not choose the dependencies. It contains every value from the component that the effect uses. If I do not like how often it runs, I change the code. And for calculated values, clicks and resetting state I use no effect at all.'
    ],
    follow: [
      ['How do you stop an old answer from overwriting a new one?', 'With an `ignore` flag that the cleanup sets, or with an `AbortController`.'],
      ['What is the difference between `useEffect` and `useLayoutEffect`?', 'The second one runs before the user sees the page. I need it only for measuring and moving.'],
      ['An effect needs an object from the props, and runs every time. What do you do?', 'I take the simple values out of it, and put those in the list: `const { id } = options`.'],
      ['How do you load data without an effect?', 'With a library such as TanStack Query, or on the server if the framework can do it.'],
      ['In which order do effects of parent and child run?', 'The child first, then the parent, because an effect runs when a component is finished. At a change, all cleanups come before all new setups.'],
      ['What is `useSyncExternalStore` for?', 'For reading a value outside of React that changes by itself. I give it a subscribe and a read function. It closes the gap between the first render and the effect.']
    ],
    quiz: [
      ['What does `[]` mean?', 'The effect runs only after the first render.'],
      ['Which values does the cleanup see?', 'Those of the render in which it was created, so the old ones.'],
      ['Which values belong in the list?', 'All values from the component that the effect uses.'],
      ['Why does the counter with `setCount(count + 1)` and `[]` stop at 1?', 'The function always sees the `count` of the first render, so 0.'],
      ['You want to show the sum of a list. Do you need an effect?', 'No. Calculate it in the component.'],
      ['What runs first when `id` changes: the cleanup or the new setup?', 'The cleanup.'],
      ['Whose effect runs first, that of the parent or of the child?', 'That of the child.'],
      ['What must the read function of `useSyncExternalStore` never do?', 'Return a new object each time, although nothing has changed.']
    ],
    takeaways: [
      'An effect is for things outside of React.',
      'Setup starts, cleanup stops. Always as a pair.',
      'The list contains all values that the effect uses.',
      'The cleanup runs before each new run and at the end.',
      'For requests: ignore or cancel old answers.',
      'Calculating, clicks and resetting do not need an effect.'
    ],
    figures: [
      {
        id: 'life', viewBox: '0 0 360 160', title: 'The life of an effect',
        desc: 'From left to right: the component appears, setup. id changes: cleanup of the old one, setup of the new one. The component disappears: cleanup.',
        caption: 'For each setup there is exactly one cleanup.',
        svg: `${T(56, 18, 'appears', 'd-dim d-small d-mid')}${T(180, 18, 'id changes', 'd-dim d-small d-mid')}${T(304, 18, 'disappears', 'd-dim d-small d-mid')}${B(6, 30, 100, 48, 'f-green', 'setup 1')}${B(130, 30, 100, 48, 'f-red', 'cleanup 1')}${B(130, 100, 100, 48, 'f-green', 'setup 2')}${B(254, 100, 100, 48, 'f-red', 'cleanup 2')}${A('M110 54 H126')}${A('M180 80 V96')}${A('M234 124 H250')}`
      }
    ],
    steppers: [
      {
        id: 'chat', viewBox: '0 0 360 130', title: 'A chat room with an effect',
        desc: 'Five steps: room 1 appears and connects. The room changes to 2: first close 1, then open 2. At the end close 2.',
        svg: frames([
          ['The component appears with `room = 1`. React shows the page, and then the effect runs.', `${B(20, 30, 140, 60, 'f-blue', 'page', 'room 1')}${B(200, 30, 140, 60, 'f-green', 'connect(1)')}${A('M164 60 H196')}`],
          ['The user chooses room 2. React renders and changes the page.', `${B(20, 30, 140, 60, 'f-yellow', 'page', 'room 2')}${B(200, 30, 140, 60, 'f-grey', 'open: 1')}`],
          ['The cleanup of the old render runs. It still knows `room = 1`.', `${B(20, 30, 140, 60, 'f-blue', 'page', 'room 2')}${B(200, 30, 140, 60, 'f-red', 'close(1)')}${A('M164 60 H196')}`],
          ['The setup runs with the new value.', `${B(20, 30, 140, 60, 'f-blue', 'page', 'room 2')}${B(200, 30, 140, 60, 'f-green', 'connect(2)')}${A('M164 60 H196')}`],
          ['The component disappears. The last cleanup runs.', `${B(20, 30, 140, 60, 'f-grey', 'page', 'gone')}${B(200, 30, 140, 60, 'f-red', 'close(2)')}${A('M164 60 H196')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'When does the effect run?',
        intro: 'The effect uses `id`. Choose the list and press the buttons.',
        markup: `<div class="demo-controls"><label>List <select class="ue-d"><option value="n">none</option><option value="e">[]</option><option value="i">[id]</option></select></label><button type="button" class="ue-i">Change id</button><button type="button" class="ue-t">Change something else</button><button type="button" class="ue-r">Start again</button></div><div class="demo-stage"><ol class="ue-l"></ol></div><p class="demo-readout ue-o" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let id, ran;
          const log = t => { const li = document.createElement('li'); li.textContent = t; $('.ue-l').append(li); if ($('.ue-l').children.length > 9) $('.ue-l').firstChild.remove(); };
          function render(changed) {
            const d = $('.ue-d').value, run = ran === null || d === 'n' || (d === 'i' && changed); log('render, id = ' + id);
            if (run) { if (ran !== null) log('cleanup, id = ' + ran); ran = id; log('setup, id = ' + id); }
            G.put($('.ue-o'), run ? 'The effect ran.' : (ran !== id ? 'The effect was skipped, and it still works with id = ' + ran + '. This is a stale value.' : 'The effect was skipped.'));
          }
          function reset() { id = 1; ran = null; $('.ue-l').replaceChildren(); render(true); }
          $('.ue-i').addEventListener('click', () => { id++; render(true); }); $('.ue-t').addEventListener('click', () => render(false));
          $('.ue-r').addEventListener('click', reset); $('.ue-d').addEventListener('change', reset); $('.ue-d').value = 'i'; reset();
        },
        read: 'With `[]` the effect does not notice the new `id`. This is exactly what the lint rule warns you about.'
      },
      {
        title: 'Two answers in the wrong order',
        intro: 'The answer for Asha takes 2 seconds, the one for Ravi half a second. Click on Asha and then at once on Ravi.',
        markup: `<div class="demo-controls"><button type="button" class="rc-a">Asha</button><button type="button" class="rc-b">Ravi</button><label><input type="checkbox" class="rc-i"> with ignore flag</label></div><div class="demo-stage"><p>Chosen: <b class="rc-c">nobody</b></p><p>Shown: <b class="rc-s">nobody</b></p></div><p class="demo-readout rc-r" aria-live="polite">Click on Asha, then on Ravi.</p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let run = 0, chosen = '';
          function load(name, ms) {
            const mine = ++run; chosen = name; G.put($('.rc-c'), name); G.put($('.rc-r'), 'Loading ' + name + '…');
            setTimeout(() => {
              if ($('.rc-i').checked && mine !== run) { G.put($('.rc-r'), 'The old answer for ' + name + ' came late and was ignored.'); return; }
              G.put($('.rc-s'), name); G.put($('.rc-r'), name === chosen ? 'The page shows the right person.' : 'The late answer for ' + name + ' has overwritten the right one!');
            }, ms);
          }
          $('.rc-a').addEventListener('click', () => load('Asha', 2000)); $('.rc-b').addEventListener('click', () => load('Ravi', 500));
        },
        read: 'On your own fast computer you hardly ever see this mistake. Users with a slow connection do.'
      }
    ],
    prereqs: [['react-basics', 'components, state and events'], ['what-causes-rerender', 'why a component renders'], ['async-js', 'code that finishes later']],
    related: ['stale-closure-countdown', 'fix-fetch-race', 'strictmode-double-effects', 'uselayouteffect-tooltip-flicker', 'custom-hooks-debounce-fetch', 'class-lifecycle-hooks'],
    staff: [
      'Leave server data to a framework or a query library, and keep effects for connections, timers and widgets.',
      'Take option objects apart and depend on strings and numbers, so that callers can pass inline objects safely.',
      'Use `useEffectEvent` (React 19.2) to read a current value without reacting to it, not to hide a real dependency.',
      'Put each effect in a custom hook named after what it keeps in step, and make `exhaustive-deps` an error.'
    ],
    sources: [
      ['React Docs: Synchronizing with Effects', 'https://react.dev/learn/synchronizing-with-effects'],
      ['React Docs: You Might Not Need an Effect', 'https://react.dev/learn/you-might-not-need-an-effect'],
      ['React Docs: useEffect', 'https://react.dev/reference/react/useEffect'],
      ['React Docs: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore']
    ],
    portal: {
      good: ['The array lists what the effect reads: none means every render, `[]` once per mount, `[a]` when `a` differs. Cleanup runs before each new run and on removal.', 'Do not use effects for calculated values, reactions to clicks, or resetting state. Guard requests with an ignore flag.'],
      code: { lang: 'jsx', tags: ['react', 'hooks', 'effects'], src: 'useEffect(() => {\n  const connection = connect(roomId);\n  return () => connection.close(); // runs with the old roomId\n}, [roomId]);' }
    }
  });
})();
