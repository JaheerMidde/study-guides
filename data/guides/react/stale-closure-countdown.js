(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('stale-closure-countdown', {
    schema: 3,
    id: 'stale-closure-countdown',
    track: 'react',
    order: 12,
    level: 'Medium',
    title: 'Debug a stale closure: a countdown that never goes below 59',
    concepts: ['react', 'hooks', 'closures', 'debugging'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain why a timer in React works with an old value, and you know two good repairs.',
    ask: ['Why does this countdown drop from `60` to `59` and stay stuck at `59` forever?', 'Compare `setCount(c => c - 1)` with adding `[count]` to the dependency list.', 'What if the interval also needs to call an `onFinish()` prop?', 'What does `useEffectEvent` (React 19.2) do?'],
    plain: 'The timer runs, but the number no longer changes. What does the timer see?',
    start: {
      know: 'You know `useState`, `useEffect` with its list, and that a function remembers variables.',
      need: 'We go through the bug second by second. Afterwards you will recognise it everywhere: in timers, listeners and subscriptions.'
    },
    words: [
      ['Stale closure', 'A function that still sees old values.'], ['Snapshot', 'The values of one render. They never change.'], ['Dependency list', 'The second argument of `useEffect`: when should it run again?'], ['Updater function', '`setCount(c => c - 1)`: React passes in the current value.'], ['Cleanup', 'The function that an effect returns.'], ['Effect Event', 'A function that always sees the newest values, without restarting the effect.'], ['Drift', 'A timer slowly becomes inaccurate.']
    ],
    big: [
      { code: { label: 'the bug', lang: 'jsx', src: "function Countdown() {\n  const [count, setCount] = useState(60);\n\n  useEffect(() => {\n    const id = setInterval(() => setCount(count - 1), 1000);\n    return () => clearInterval(id);\n  }, []);\n\n  return <p>{count}</p>;\n}" } },
      { figure: 'stuck' },
      'The timer works every second. But each time it calculates `60 - 1`, because it knows only the `count` of the **first** render.'
    ],
    lesson: [
      {
        title: 'Each render has its own count',
        body: [
          { word: ['Snapshot', '`count` is not a box whose content changes. At each render the function runs again, and there is a **new** constant `count`.'] },
          { play: { id: 'snap', title: 'Try it: two renders, two values', wait: 100, js: "function render(count) {\n  const show = () => console.log('I see', count);\n  return show;\n}\n\nconst fromRender1 = render(60);\nconst fromRender2 = render(59);\n\nfromRender1();\nfromRender2();\nfromRender1();", task: 'Call `fromRender1` ten more times. Does its answer ever change?' } },
          'A function keeps the variables from the place where it was created. The function from render 1 will see 60 for ever.',
          { think: { q: '`count` is declared with `const`. How can the number on the page then change at all?', a: 'React calls the component again, and this time `useState` returns another value. It is a new constant with the same name.' } }
        ]
      },
      {
        title: 'What the timer sees',
        body: [
          { word: ['Dependency list', 'The empty list `[]` says: run this effect only after the first render. So the interval is created once, with the function from render 1.'] },
          { stepper: 'ticks' },
          { word: ['Stale closure', '"Stale" means no longer fresh. The function is right, but its values are old.'] },
          { think: { q: 'How do you prove in one minute that the timer has not stopped?', a: 'Write `console.log(count)` into the callback. It prints 60 every second. So it runs, but with the old value.' } }
        ]
      },
      {
        title: 'First repair: add count to the list',
        body: [
          { code: { label: 'works, but …', lang: 'jsx', src: "useEffect(() => {\n  const id = setInterval(() => setCount(count - 1), 1000);\n  return () => clearInterval(id);\n}, [count]);" } },
          { word: ['Cleanup', 'Now the effect runs after each change. The cleanup clears the old interval, and a new one with the new `count` is created.'] },
          'The numbers are right. But after every change of `count`, the cleanup clears the interval and the effect creates a new one. Each new interval begins its 1,000 ms only after the render, so small delays add up and the countdown runs a little slow.',
          { think: { q: 'What would happen without the cleanup?', a: 'The old intervals would keep running. After a few seconds there would be many of them, and the number would jump wildly.' } }
        ]
      },
      {
        title: 'Better: do not read count at all',
        body: [
          { word: ['Updater function', 'Instead of a value, you give React a **calculation**. React puts in the current value itself.'] },
          { lines: { title: 'The difference', lang: 'jsx', rows: [
            ['setCount(count - 1)', '"Set it to 59." You calculate, with your old `count`.'],
            ['setCount(c => c - 1)', '"Make it one less." React calculates, with the current value.']
          ] } },
          { code: { label: 'the good repair', lang: 'jsx', src: "useEffect(() => {\n  const id = setInterval(() => {\n    setCount(c => Math.max(0, c - 1));\n  }, 1000);\n  return () => clearInterval(id);\n}, []);" } },
          'Now the empty list is **true**: the effect really uses nothing that changes. The linter is satisfied too.',
          { demo: 0 },
          { think: { q: 'Why does `setCount` not have to stand in the list?', a: 'React promises that `setCount` is the same function at every render. It cannot become old.' } }
        ]
      },
      {
        title: 'Stop at zero, and report it',
        body: [
          'The timer should end at 0 and call `onFinish()`. The tempting place is the updater. But an updater must only calculate: React may call it twice, and in StrictMode it does so on purpose.',
          'So derive a value, and react in an effect:',
          { code: { label: 'stop at zero', lang: 'jsx', src: "const running = count > 0;\n\nuseEffect(() => {\n  if (!running) return;\n  const id = setInterval(() => setCount(c => c - 1), 1000);\n  return () => clearInterval(id);\n}, [running]);" } },
          '`running` changes only **once**, from true to false. So the interval is cleared exactly once.',
          { word: ['Effect Event', 'And `onFinish`? It comes from the parent and is mostly new at every render. If it stood in the list, the effect would always restart. `useEffectEvent` solves this:'] },
          { lines: { title: 'useEffectEvent', lang: 'jsx', rows: [
            ['const finish = useEffectEvent(() => onFinish());', 'Always sees the newest `onFinish`.'],
            ['useEffect(() => { … finish(); }, [running]);', '`finish` does **not** belong in the list.']
          ] } },
          { think: { q: 'What did people do before React 19.2?', a: 'They kept the newest function in a ref: `ref.current = onFinish` in an effect, and called `ref.current()` in the timer.' } }
        ]
      },
      {
        title: 'A second is not always a second',
        body: [
          { word: ['Drift', 'Browsers slow down timers in hidden tabs. If you count ticks, your countdown is then wrong.'] },
          'For a real countdown, do not count. Remember the **end time**, and calculate the difference with the clock at every tick:',
          { play: { id: 'clock', title: 'Try it: end time instead of ticks', wait: 700, js: "const endAt = Date.now() + 500;\nconst left = () => Math.max(0, Math.ceil((endAt - Date.now()) / 100));\n\nconsole.log('start', left());\n\nsetTimeout(() => console.log('after a long pause', left()), 320);\nsetTimeout(() => console.log('end', left()), 520);", task: 'The timer did not tick in the pause. Why is the number right all the same?' } },
          { think: { q: 'Where should the end time come from if it is about money, for example "reserved for 10 minutes"?', a: 'From the server. The clock on the device of the user can be wrong, and the server decides in the end.' } }
        ]
      },
      {
        title: 'Find it: three questions',
        body: [
          'This bug hides behind many faces. You can find it with three questions that you ask of each function in a component:',
          { ordered: ['**When is it created?** In which render?', '**When does it run?** In the same render, or much later?', '**Which values from the component does it read?** Can they have changed in between?'] },
          { table: { title: 'Who runs later?', head: ['Place', 'Runs', 'Danger'], rows: [
            ['directly in the component', 'at once', 'none'],
            ['`onClick={() => …}`', 'later, but it is created again at each render', 'hardly any'],
            ['after an `await` in a handler', 'seconds later', '**yes**, for everything that you read after the `await`'],
            ['`setInterval`, `addEventListener` with `[]`', 'as long as the component exists', '**yes**'],
            ['a function in `useCallback` or `useMemo`', 'until a dependency changes', '**yes**, if one is missing']
          ] } },
          'The third row surprises many people. Here nobody has forgotten a list:',
          { play: { id: 'await', title: 'Try it: old after the await', wait: 400, task: 'The user types on while the draft is being saved. Which text does the last line see? Repair it with a ref.', js: "let text = 'Hel';                                // the state of React\nconst pause = ms => new Promise(done => setTimeout(done, ms));\n\nfunction render() {\n  const seen = text;                             // the snapshot of this render\n  return async function save() {\n    console.log('saving:', seen);\n    await pause(100);\n    console.log('saved. Is it still the same?', seen === text ? 'yes' : 'no, now it is ' + text);\n  };\n}\n\nconst save = render();\nsave();\nsetTimeout(() => { text = 'Hello Asha'; }, 50);  // the user types on" } },
          'Here the old value is not always wrong. For "What did I save?" the snapshot is even right. It is wrong for "What applies **now**?". So decide for each reading which of the two you mean.',
          { think: { q: 'After saving you call `setText(\'\')` to empty the field. What happens to what was typed in the meantime?', a: 'It is lost. Better: `setText(t => t === seen ? \'\' : t)`. So the field is only emptied if nothing has been added.' } }
        ]
      }
    ],
    deeper: [
      { title: 'The same bug elsewhere', body: [
        '`window.addEventListener` in an effect with `[]`, a WebSocket handler, a debounced function, a `setTimeout` after an `await`. Everywhere a function lives longer than its render.'
      ] },
      { title: 'Do not switch off the linter', body: [
        'The rule `exhaustive-deps` reports exactly this bug: "count is missing". Anyone who switches off the line switches off the warning, not the mistake.'
      ] },
      { title: 'A ref for count?', body: [
        'The timer would then see the right value. But changing a ref does not render, so the page would not change. For what is displayed, you need state.'
      ] },
      { title: 'When useEffectEvent is wrong', body: [
        'If the effect **should** restart, for example with a new `roomId`, the value belongs in the list. The Effect Event is only for "call this, but do not react to it".'
      ] }
    ],
    walk: [
      'The complete countdown: end time, one interval, and a report at the end.',
      { code: { label: 'Countdown.jsx', lang: 'jsx', src: "function Countdown({ endAt, onFinish }) {\n  const secondsLeft = () => Math.max(0, Math.ceil((endAt - Date.now()) / 1000));\n  const [left, setLeft] = useState(secondsLeft);\n\n  const tick = useEffectEvent(() => setLeft(secondsLeft()));\n  const finish = useEffectEvent(() => onFinish?.());\n  const running = left > 0;\n\n  useEffect(() => {\n    if (!running) {\n      finish();\n      return;\n    }\n    const id = setInterval(tick, 250);\n    return () => clearInterval(id);\n  }, [running]);\n\n  return <p role=\"timer\">{left} seconds left</p>;\n}", notes: [
        '**`secondsLeft`** always calculates from the clock. A missed tick does no harm.',
        '**`useState(secondsLeft)`** gets the function, so it is calculated only at the first render.',
        '**250 ms:** checked more often than displayed. Then the display is never visibly late.',
        '**`setLeft`** with the same number does not cause a new render.'
      ] } },
      { demo: 1 }
    ],
    mistakes: [
      { wrong: 'The timer has stopped.', right: 'It runs every second and always calculates 60 - 1.' },
      { wrong: 'State is slow, so the timer does not get the new value.', right: 'It is not about time. The function sees the values of its render for ever.' },
      { wrong: 'Switching off the linter warning.', right: 'It is the bug report. Use an updater function.' },
      { wrong: 'Calling `onFinish` in the updater.', right: 'An updater only calculates. Report in an effect.' },
      { wrong: 'One tick is exactly one second.', right: 'Not in a hidden tab. Calculate from an end time.' }
    ],
    say: [
      'It stops at 59, not at 60. So the timer runs, and the first tick was right. The callback comes from render 1 and sees count 60 for ever, because the empty list never creates it again. That is a stale closure.',
      'With count in the list it works, but the timer is rebuilt every second. I prefer the updater function, because then the callback reads nothing from the render.',
      'For onFinish I use an Effect Event, not the updater. And for a real countdown I keep an end time and calculate from the clock, because hidden tabs slow down timers.'
    ],
    follow: [
      ['How would you test this?', 'With fake timers: turn the clock 60 seconds forward, and expect 0 and exactly one call of `onFinish`.'],
      ['Does the bug also exist in class components?', 'Hardly, because `this.state` always leads to the newest state. There you have the reverse problem: a value can change while you are still working with it.'],
      ['What is the difference between `useRef` and `useEffectEvent`?', 'Both give the newest value. The Effect Event needs no upkeep, and the linter knows it.'],
      ['Would `useReducer` help too?', 'Yes. `dispatch({ type: \'tick\' })` reads nothing from the render, and the reducer gets the current state.']
    ],
    quiz: [
      ['Which `count` does the callback in the first version see?', '60, the one from render 1.'],
      ['What does `setCount(c => c - 1)` do differently?', 'React puts in the current value.'],
      ['What happens with `[count]` in the list?', 'The interval is cleared and created again every second.'],
      ['May an updater call `onFinish`?', 'No, it must only calculate.'],
      ['Does an Effect Event belong in the dependency list?', 'No.'],
      ['Why an end time instead of counting ticks?', 'Because timers are slowed down in hidden tabs.']
    ],
    takeaways: [
      'Each render has its own values, and functions keep them.',
      'If the next state depends on the last one: updater function.',
      'The linter warning is the bug report.',
      '`useEffectEvent` for newest values without a restart.',
      'A countdown calculates from an end time.'
    ],
    figures: [
      {
        id: 'stuck', viewBox: '0 0 360 190', title: 'The timer holds on to render 1',
        desc: 'Render 1 has count 60 and creates the timer. Render 2 has count 59. The timer still points to render 1.',
        caption: 'New renders come, but the timer still asks the first one.',
        svg: `${B(8, 14, 150, 48, 'f-blue', 'render 1', 'count = 60')}${B(8, 74, 150, 48, 'f-grey', 'render 2', 'count = 59')}${B(8, 134, 150, 48, 'f-grey', 'render 3', 'never comes')}${B(232, 14, 120, 48, 'f-yellow', 'timer', '60 - 1')}${A('M232 38 H162')}${T(292, 84, 'asks render 1', 'd-dim d-small d-mid')}${T(292, 100, 'every second', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'ticks', viewBox: '0 0 360 130', title: 'Second by second',
        desc: 'Tick 1: 60 minus 1 is 59, the page shows 59. Tick 2: again 60 minus 1 is 59, nothing changes.',
        svg: frames([
          ['Start. The page shows 60. The timer remembers count = 60.', `${B(8, 24, 104, 48, 'f-yellow', 'timer', 'count = 60')}${B(248, 24, 104, 48, 'f-blue', '60', 'page')}`],
          ['Tick 1: setCount(60 - 1). The page shows 59.', `${B(8, 24, 104, 48, 'f-yellow', 'timer', 'count = 60')}${A('M112 48 H244')}${T(180, 38, 'setCount(59)', 'd-text d-mid')}${B(248, 24, 104, 48, 'f-green', '59', 'page')}`],
          ['Tick 2: the timer still has 60. Again setCount(60 - 1).', `${B(8, 24, 104, 48, 'f-yellow', 'timer', 'count = 60')}${A('M112 48 H244')}${T(180, 38, 'setCount(59)', 'd-text d-mid')}${B(248, 24, 104, 48, 'f-red', '59', 'page')}`],
          ['React sees: it is already 59. No new render. And so on for ever.', `${B(8, 24, 104, 48, 'f-yellow', 'timer', 'count = 60')}${A('M112 48 H244')}${T(180, 38, 'setCount(59)', 'd-text d-mid')}${B(248, 24, 104, 48, 'f-red', '59', 'stuck')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Three versions side by side',
        intro: 'Let one second pass and compare.',
        markup: `<div class="demo-controls"><button type="button" class="sc-t">One second passes</button><button type="button" class="sc-x">Start again</button></div><div class="demo-stage"><p>count - 1 with []: <b class="sc-a"></b></p><p>count - 1 with [count]: <b class="sc-b"></b>, timers created: <b class="sc-n"></b></p><p>c =&gt; c - 1 with []: <b class="sc-c"></b>, timers created: <b>1</b></p></div><p class="demo-readout sc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let s = 0;
          function draw() { $('.sc-a').textContent = s ? 59 : 60; $('.sc-b').textContent = 60 - s; $('.sc-n').textContent = 1 + s; $('.sc-c').textContent = 60 - s; G.put($('.sc-r'), s === 0 ? 'All three show 60.' : s === 1 ? 'Still no difference!' : 'The first one is stuck. The second one is right, but has built ' + (1 + s) + ' timers.'); }
          $('.sc-t').addEventListener('click', () => { if (s < 60) s++; draw(); }); $('.sc-x').addEventListener('click', () => { s = 0; draw(); }); draw();
        },
        read: 'After one second everything looks right. So always test at least two.'
      },
      {
        title: 'Counting ticks or looking at the clock?',
        intro: '60 seconds. For part of the time the tab is hidden, and the browser lets only one tick per minute through.',
        markup: `<div class="demo-controls"><label>Hidden for <input type="range" class="dr-h" min="0" max="50" step="5" value="30"> <span class="dr-v"></span> s</label></div><div class="demo-stage"><p>After 60 real seconds, counting ticks: <b class="dr-a"></b> left</p><p>With an end time: <b class="dr-b">0</b> left</p></div><p class="demo-readout dr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const h = +$('.dr-h').value; $('.dr-v').textContent = h; $('.dr-a').textContent = h; G.put($('.dr-r'), h ? 'The counted version is ' + h + ' seconds behind.' : 'Without a pause both are right.'); }
          $('.dr-h').addEventListener('input', draw); draw();
        },
        read: 'A strongly simplified calculation. The exact brake differs between browsers, but the clock is always right.'
      }
    ],
    prereqs: [['closures', 'what a function remembers'], ['useeffect-deps-cleanup', 'when an effect runs'], ['usestate-vs-useref', 'state and refs']],
    related: ['strictmode-double-effects', 'rules-of-hooks', 'react-19-2-activity-compiler', 'hydration-mismatch-production', 'countdown-timer'],
    staff: [
      'Take time from the clock and the deadline from the server: hidden tabs and sleeping laptops deliver ticks late or not at all.',
      'Keep updater functions pure, because React may call them again and StrictMode does so on purpose.',
      'Tie the interval to one boolean such as `isRunning`, so that it is created once and cleared once.',
      'Treat a silenced `exhaustive-deps` warning as a defect, and use `useEffectEvent` for meaning rather than convenience.'
    ],
    sources: [
      ['React Docs: State as a Snapshot', 'https://react.dev/learn/state-as-a-snapshot'],
      ['React Docs: useState (updater functions)', 'https://react.dev/reference/react/useState'],
      ['React Docs: useEffectEvent', 'https://react.dev/reference/react/useEffectEvent'],
      ['Chrome for Developers: timer throttling in Chrome 88', 'https://developer.chrome.com/blog/timer-throttling-in-chrome-88'],
      ['MDN: setInterval', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setInterval']
    ],
    portal: { good: ['The empty array keeps the callback from render 1, where `count` is 60, so every tick stores 59.', 'Fix it with a pure `setCount(c => Math.max(0, c - 1))`, call `onFinish` through `useEffectEvent` or a ref, and show `endAt - Date.now()`.'], code: { lang: 'jsx', tags: ['react', 'hooks', 'closures'], src: 'const id = setInterval(() => {\n  setCount(c => Math.max(0, c - 1)); // React supplies the current value\n}, 1000);' } },
  });
})();
