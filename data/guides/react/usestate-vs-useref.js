(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('usestate-vs-useref', {
    schema: 3,
    id: 'usestate-vs-useref',
    track: 'react',
    order: 3,
    level: 'Easy',
    title: 'useState vs useRef: which one, and why a ref does not re-render',
    concepts: ['react', 'hooks', 'dom', 'rendering'],
    verified: '2026-12-29',
    goal: 'After this guide you can choose between state, a ref and a normal variable, and explain why a ref does not change the page.',
    ask: ['What is the difference between `useState` and `useRef`?', 'Why doesn\'t mutating `ref.current` trigger a re-render?', 'Why is `useRef(0)` better than a plain `let count = 0` inside a component?', 'What are the dangers of reading or writing `ref.current` during render?'],
    plain: 'A component should remember something. When do I take `useState`, and when `useRef`?',
    start: {
      know: 'You know `useState`, and you know that a component is called again at every render.',
      need: 'Ask one question for each value: **does the user see it?** This question answers nearly everything in this guide.'
    },
    words: [
      ['State', 'A remembered value. When it changes, React renders again.'], ['Ref', 'A remembered value. When it changes, React does not notice.'], ['current', 'The property of a ref that holds the value.'], ['Render', 'React calls your component.'], ['Snapshot', 'The values that belong to one render.'], ['DOM element', 'A real element on the page.'], ['Mutate', 'To change something that exists.'],
      ['useImperativeHandle', 'Decides what a parent gets when it puts a ref on your component.']
    ],
    big: [
      'At every render, your component function runs from the beginning. Its normal variables are created anew each time. If something should survive, React must keep it for you. There are two ways:',
      { figure: 'three' },
      '**State** is for everything that is shown. **A ref** is for things that the component needs, but that nobody sees, for example the number of a timer.'
    ],
    lesson: [
      {
        title: 'A normal variable is not enough',
        body: [
          { word: ['Render', 'Each time, the function starts again at the top.'] },
          { lines: { title: 'This does not work', lang: 'jsx', rows: [
            ['function Counter() {', 'The component.'],
            ['  let count = 0;', 'Is created again at every render, always with 0.'],
            ['  return <button onClick={() => count++}>{count}</button>;', 'The click changes the variable, but React does not know about it.'],
            ['}', 'The button always shows 0.']
          ] } },
          'There are two problems here: the variable is **forgotten**, and React does **not notice** the change. A ref solves only the first one. State solves both.',
          { think: { q: 'What about a variable outside of the component, at the top of the file?', a: 'It survives. But all instances of the component share it, and React still does not notice changes. So it is only good for constants.' } }
        ]
      },
      {
        title: 'State: remembered and shown',
        body: [
          { word: ['State', '`setCount` tells React two things: here is the new value, and please render again.'] },
          { word: ['Snapshot', 'In one render, `count` always has the same value. The new value exists only in the next render.'] },
          { lines: { lang: 'jsx', rows: [
            ['const [count, setCount] = useState(0);', 'The value, and the function for changing it.'],
            ['setCount(count + 1);', 'React renders again, and the page shows the new number.']
          ] } },
          { think: { q: 'After `setCount(5)`, the next line is `console.log(count)`. What does it show?', a: 'The old value. This render keeps its snapshot.' } }
        ]
      },
      {
        title: 'Ref: remembered, but silent',
        body: [
          { word: ['Ref', '`useRef(0)` gives you an object: `{ current: 0 }`. It is the same object in every render.'] },
          { word: ['current', 'You read and write it like any property.'] },
          { word: ['Mutate', 'This is allowed here. With state it is not.'] },
          { lines: { lang: 'jsx', rows: [
            ['const clicks = useRef(0);', 'The ref, with the start value 0.'],
            ['clicks.current = clicks.current + 1;', 'A normal assignment. The value is there **at once**.'],
            ['console.log(clicks.current);', 'Shows the new value.']
          ] } },
          { figure: 'box' },
          'Why does React not render again? Because `clicks.current = …` is only a normal assignment to an object. No React function is called. So React cannot know about it.',
          { demo: 0 },
          { think: { q: 'You show `{clicks.current}` in the JSX. Why is the number on the page sometimes old?', a: 'The page changes only at a render. If you change the ref and nothing else happens, the old number stays. If something else causes a render, the number suddenly jumps.' } }
        ]
      },
      {
        title: 'Use 1: things that nobody sees',
        body: [
          'A typical case is the number of a timer. You need it to stop the timer. The user never sees it:',
          { lines: { lang: 'jsx', rows: [
            ['const timer = useRef(null);', 'No timer yet.'],
            ['function start() {', 'At a click on Start:'],
            ['  timer.current = setInterval(tick, 1000);', 'Remember the number.'],
            ['}', 'The end.'],
            ['function stop() {', 'At a click on Stop:'],
            ['  clearInterval(timer.current);', 'Here you need it again.'],
            ['}', 'The end.']
          ] } },
          'It would also work with state. But every start and every stop would cause a render in which nothing changes. And somebody who reads the code would think that the number is shown somewhere.',
          { think: { q: 'Which of these belong in a ref? A timer number, the text of an error message, the last value that you sent to the server.', a: 'The timer number and the last sent value. The error message is shown, so it is state.' } }
        ]
      },
      {
        title: 'Use 2: reaching a real element',
        body: [
          { word: ['DOM element', 'Sometimes you need the real one: to set the focus, to scroll to it, or to measure its size.'] },
          { lines: { lang: 'jsx', rows: [
            ['const input = useRef(null);', 'At first it is empty.'],
            ['return <input ref={input} />;', 'React puts the real element into `input.current`, as soon as it is on the page.'],
            ['input.current.focus();', 'In a click function or an effect: put the cursor into the field.']
          ] } },
          'During the first render, `input.current` is still `null`, because the element does not exist yet. So use it only in functions for events and in effects.',
          { callout: { kind: 'warn', title: 'Do not work around React', paras: ['Focus, scrolling, measuring and videos are fine. But do not change texts or classes through a ref. React does not know about it, and overwrites your change at some time.'] } },
          { think: { q: 'After a click on "Edit" the field should appear and have the focus. Why does `input.current.focus()` directly after `setEditing(true)` not work?', a: 'The field does not exist yet. It appears only after the next render. Set the focus in an effect, or use `autoFocus`.' } }
        ]
      },
      {
        title: 'A ref on your own component',
        body: [
          'A parent can put a `ref` on an `<input>`. Can it also do this on your component `<SearchField>`? Yes, but then you have to decide **what** it gets.',
          'The simplest way: take `ref` as a prop, and pass it on to the input. Then the parent holds the real element, and can do anything with it: focus it, but also change its colour or delete it.',
          { word: ['useImperativeHandle', 'Instead of the element, you hand out a small object with only the functions that you allow. "Imperative" means: the parent gives an order, "focus!", instead of describing what should be there.'] },
          { lines: { title: 'SearchField.jsx', lang: 'jsx', rows: [
            ['function SearchField({ ref }) {', 'Since React 19, `ref` is a normal prop.'],
            ['  const input = useRef(null);', 'Our own ref on the real element. It stays inside.'],
            ['  useImperativeHandle(ref, () => ({', 'What `ref.current` of the parent will contain:'],
            ['    focus() { input.current.focus(); },', 'The first allowed order.'],
            ["    clear() { input.current.value = ''; }", 'The second one.'],
            ['  }), []);', 'The dependency list. The object uses no changing values, so it is empty.'],
            ['  return <input ref={input} />;', 'The real element.'],
            ['}', 'The end.']
          ] } },
          { lines: { title: 'In the parent', lang: 'jsx', rows: [
            ['const search = useRef(null);', 'A ref as always.'],
            ['<SearchField ref={search} />', 'Now on our own component.'],
            ['search.current.focus();', 'Works.'],
            ["search.current.style.color = 'red';", '**Error.** The object has only `focus` and `clear`. That is the purpose.']
          ] } },
          '**Use it rarely.** Whatever can be described belongs in a prop: `<Dialog open={open} />` and not `dialog.current.open()`. With a prop you see in the state what is on the page. An order leaves no trace there. Good cases are focus, scrolling, and playing a video.',
          'Before React 19, a component did not get `ref` as a prop. It had to be wrapped: `forwardRef((props, ref) => …)`. You still see this in many projects.',
          { think: { q: 'A colleague writes `form.current.setEmail(…)` with `useImperativeHandle`. What do you say?', a: 'The email is data. It belongs in a state that is passed down as a prop. With the order, two places know the email, and they can contradict each other.' } }
        ]
      },
      {
        title: 'Not during the render',
        body: [
          'Do not read or write `ref.current` directly in the body of the component. There are two reasons:',
          { ordered: ['**Reading:** the page then depends on a value that React does not watch. It can be out of date.', '**Writing:** React may call your component several times, or stop a render and begin again. Then your counter is wrong. In development, `StrictMode` does this on purpose.'] },
          { lines: { lang: 'jsx', rows: [
            ['renders.current++;', '**Not here**, directly in the component.'],
            ['useEffect(() => { renders.current++; });', 'Here it is fine: the effect runs after the render.']
          ] } },
          'There is one exception: creating something expensive once. `if (ref.current === null) ref.current = new Player();` is allowed, because the result is always the same.',
          { think: { q: 'Why is reading state during the render no problem?', a: 'React knows about each change of the state and renders again. So the page always fits.' } }
        ]
      }
    ],
    deeper: [
      { title: 'The latest value in an old function', body: [
        'A function in a timer sees the state of the render in which it was created. If it needs the newest value, you can also keep it in a ref, and read `ref.current` in the timer. The object is the same in every render, so the value is always current.'
      ] },
      { title: 'A function as a ref', body: [
        '`<div ref={node => { … }} />` calls your function when the element appears. This is useful when it appears late. Since React 19, the function can return a cleanup, as in an effect.'
      ] },
      { title: 'ref in your own component', body: [
        'Since React 19, `ref` is a normal prop: `function Field({ ref }) { return <input ref={ref} />; }`. Before that you needed `forwardRef`.'
      ] },
      { title: 'A ref in the dependency list', body: [
        '`[ref]` does nothing, because the object is always the same. `[ref.current]` does not work reliably, because a change causes no render. If an effect should run when a value changes, this value belongs in the state.'
      ] }
    ],
    walk: [
      'A stopwatch uses both. The seconds are shown, the timer number is not:',
      { code: { label: 'Stopwatch.jsx', lang: 'jsx', src: "function Stopwatch() {\n  const [seconds, setSeconds] = useState(0);\n  const timer = useRef(null);\n\n  function start() {\n    if (timer.current !== null) return;\n    timer.current = setInterval(() => {\n      setSeconds(s => s + 1);\n    }, 1000);\n  }\n\n  function stop() {\n    clearInterval(timer.current);\n    timer.current = null;\n  }\n\n  useEffect(() => stop, []);\n\n  return (\n    <>\n      <p>{seconds} s</p>\n      <button onClick={start}>Start</button>\n      <button onClick={stop}>Stop</button>\n    </>\n  );\n}", notes: [
        '**`seconds`** is state, because the user sees it.',
        '**`timer`** is a ref. `start` writes it, and `stop` reads it.',
        '**`if (timer.current !== null) return`** prevents a second timer when somebody clicks Start twice. This works, because a ref has the new value at once.',
        '**`setSeconds(s => s + 1)`** always gets the newest value, although the function in the timer is old.',
        '**The effect** stops the timer when the component disappears.'
      ] } },
      { demo: 1 }
    ],
    mistakes: [
      { wrong: 'Showing `ref.current` in the JSX.', right: 'The page does not follow it. What is shown belongs in the state.' },
      { wrong: '`let count = 0` in the component.', right: 'It starts at 0 in every render. Use state or a ref.' },
      { wrong: 'State for a timer number.', right: 'It works, but causes renders without a reason. Use a ref.' },
      { wrong: 'Writing a ref during the render.', right: 'Do it in an event function or in an effect.' },
      { wrong: 'Changing texts on the page through a ref.', right: 'Change the state and let React do it.' },
      { wrong: '`useImperativeHandle` to push data into a child.', right: 'Data goes down as props. Orders are only for focus, scrolling and playing.' }
    ],
    say: [
      'Both survive a render. When I change state with its setter, React renders again. When I change ref.current, nothing happens, because it is only a normal assignment to an object.',
      'If the user sees the value, I take state. If only my code needs it, such as a timer number, or if I need a real element for focus or measuring, I take a ref.',
      'I do not read or write refs during the render, because React may repeat a render, and the page would depend on a value that React does not watch. I use them in event functions and in effects.'
    ],
    follow: [
      ['Is a ref faster than state?', 'It causes no render, so yes. But that is no reason to use it for something that is shown. Then the page would be wrong.'],
      ['How do you show the previous value of a prop?', 'If I need it on the page, I keep it in the state. For a log in an effect, a ref is fine.'],
      ['Is a ref only for DOM elements?', 'No. It can hold any value. Elements are only the best-known use.'],
      ['When is `ref.current` set for an element?', 'After React has changed the page, before the effects run. When the element is removed, it becomes `null` again.'],
      ['What is `useImperativeHandle` for?', 'If a parent puts a ref on my component, I hand out a small object with the allowed functions, such as `focus`, instead of the real element. I use it rarely.']
    ],
    quiz: [
      ['Which one causes a render when it changes: state or a ref?', 'State.'],
      ['What does `useRef(5)` return?', 'An object: `{ current: 5 }`.'],
      ['The number of likes is shown. State or ref?', 'State.'],
      ['You need the number of a `setTimeout` to cancel it. State or ref?', 'Ref.'],
      ['`count.current++` and then `console.log(count.current)`. Old or new value?', 'New. A ref changes at once.'],
      ['How do you set the focus on a field?', 'Give it a `ref`, and call `ref.current.focus()` in an event function or an effect.'],
      ['What does `ref.current` of the parent contain with `useImperativeHandle`?', 'The object that my function returns, not the DOM element.']
    ],
    takeaways: [
      'State: remembered, and React renders again.',
      'Ref: remembered, but React does not notice.',
      'Does the user see it? Then state.',
      'Refs for timers, for values in the background, and for real elements.',
      'Read and write refs only in event functions and effects.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 190', title: 'Three kinds of memory',
        desc: 'A table with three rows. let: is forgotten, no render. useRef: survives, no render. useState: survives, renders again.',
        caption: 'State does both. A ref only remembers.',
        svg: `${T(166, 18, 'survives?', 'd-dim d-small d-mid')}${T(288, 18, 'renders again?', 'd-dim d-small d-mid')}${[['let', 'no', 'no', 'f-red', 'f-red'], ['useRef', 'yes', 'no', 'f-green', 'f-red'], ['useState', 'yes', 'yes', 'f-green', 'f-green']].map(([n, a, b, x, y], i) => B(6, 28 + i * 54, 92, 46, 'f-blue', n) + B(108, 28 + i * 54, 116, 46, x, a) + B(232, 28 + i * 54, 120, 46, y, b)).join('')}`
      },
      {
        id: 'box', viewBox: '0 0 360 160', title: 'The same object in every render',
        desc: 'Three renders. Each has its own count from the state. All three point to the same ref object.',
        caption: 'Each render has its own state value. The ref is one object for all of them.',
        svg: `${[0, 1, 2].map(i => B(6 + i * 122, 8, 104, 54, 'f-blue', 'render ' + (i + 1), 'count = ' + i)).join('')}${B(100, 108, 160, 44, 'f-yellow', '{ current: … }')}${A('M58 64 L140 104')}${A('M180 64 V104')}${A('M302 64 L220 104')}`
      }
    ],
    demos: [
      {
        title: 'State and ref side by side',
        intro: 'Both buttons add 1. Watch what the page shows, and when.',
        markup: `<div class="demo-controls"><button type="button" class="sr-s">setCount(count + 1)</button><button type="button" class="sr-r">ref.current++</button></div><div class="demo-stage"><p>State on the page: <b class="sr-a"></b></p><p>Ref on the page: <b class="sr-b"></b></p><p>Real value in the ref: <b class="sr-c"></b></p><p>Renders: <b class="sr-d"></b></p></div><p class="demo-readout sr-t" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let s = 0, r = 0, shown = 0, n = 1;
          function draw(t) { G.put($('.sr-a'), s); G.put($('.sr-b'), shown); G.put($('.sr-c'), r); G.put($('.sr-d'), n); G.put($('.sr-t'), t); }
          $('.sr-s').addEventListener('click', () => { const old = shown; s++; n++; shown = r; draw('React rendered. ' + (old !== r ? 'Now the ref on the page jumped from ' + old + ' to ' + r + ' too.' : 'The new number is on the page.')); });
          $('.sr-r').addEventListener('click', () => { r++; draw('The ref is ' + r + ' now, but there was no render. The page still shows ' + shown + '.'); });
          draw('Click the right button three times, and then the left one.');
        },
        read: 'The ref on the page only catches up when something else causes a render. That is why you never show a ref.'
      },
      {
        title: 'State, ref or normal variable?',
        intro: 'Decide for each value.',
        markup: `<div class="demo-stage"><b class="rw-q"></b></div><div class="demo-controls"><button type="button" data-a="state">State</button><button type="button" data-a="ref">Ref</button><button type="button" data-a="normal variable">Normal variable</button><button type="button" class="rw-n">Next</button></div><p class="demo-readout rw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['The text of an error message', 'state', 'The user sees it.'], ['The number of a running timer', 'ref', 'Only Stop needs it. Nobody sees it.'], ['The sum of all prices', 'normal variable', 'You calculate it again at every render. It does not have to be remembered.'], ['The video element, to press play', 'ref', 'You need the real element.'], ['Is the menu open?', 'state', 'The page looks different.'], ['The last text that was sent to the server', 'ref', 'You only compare with it, and do not show it.']];
          let at = 0;
          function draw() { G.put($('.rw-q'), Q[at][0]); G.put($('.rw-r'), 'Question ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.rw-r'), (b.dataset.a === a ? 'Right. ' : 'Not quite, it is: ' + a + '. ') + w); });
          $('.rw-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'First ask: can I calculate it? Then: does the user see it? Only if both are no do you need a ref.'
      }
    ],
    prereqs: [['react-basics', '`useState` and events'], ['props-vs-state', 'what counts as state']],
    related: ['stale-closure-countdown', 'useeffect-deps-cleanup', 'uselayouteffect-tooltip-flicker', 'what-causes-rerender', 'zustand-cross-user-ssr-leak', 'state', 'props-vs-state', 'use-imperative-handle-refs'],
    staff: [
      'In React 19 a component receives `ref` as a prop. For shared components, expose a small set of actions instead of the raw element.',
      'Use a ref callback when the element may appear late, because an effect with an empty list runs only once.',
      'Never keep per-user values in a module variable: on a server, one copy of the module serves many visitors.',
      'A ref can carry the latest value to a callback held by another library; inside effects, prefer `useEffectEvent`.'
    ],
    sources: [
      ['React Docs: useRef', 'https://react.dev/reference/react/useRef'],
      ['React Docs: Manipulating the DOM with Refs', 'https://react.dev/learn/manipulating-the-dom-with-refs'],
      ['React Docs: useState', 'https://react.dev/reference/react/useState'],
      ['React Docs: common components (ref callbacks)', 'https://react.dev/reference/react-dom/components/common']
    ],
    portal: {
      good: ['Changing state asks React to render. Changing `ref.current` is an ordinary assignment that React never hears about.', 'If the screen depends on it, use state. Use refs for timer ids, handles and DOM elements, and only in handlers and effects.'],
      code: { lang: 'jsx', tags: ['react', 'hooks', 'dom'], src: 'const [seconds, setSeconds] = useState(0); // shown on the page\nconst timer = useRef(null);                // only Stop needs it' }
    }
  });
})();
