(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('react-profiler-slow-device-list', {
    schema: 3,
    id: 'react-profiler-slow-device-list',
    track: 'react',
    order: 22,
    level: 'Medium',
    title: 'Use the React Profiler to find and fix a slow, re-rendering device list',
    concepts: ['react', 'performance', 'devtools', 'profiling'],
    verified: '2026-12-29',
    goal: 'After this guide you can record a slow React page, read the picture, and repair exactly the cause instead of guessing.',
    ask: ['How do you use the **React Profiler** with a slow list?', 'How do you tell "renders **needlessly**" from "is really **slow**"?', 'Why do you measure in a **profiling build** and not in development?', 'What are the four usual causes in a list?'],
    plain: 'Ticking a box in a long list takes a noticeable time. How do you find out why, instead of guessing?',
    start: {
      know: 'You know what a render is, and you have heard of `memo`.',
      need: 'The Profiler is a recorder. You start it, do **one** thing, stop, and look at which components worked and for how long.'
    },
    words: [
      ['Profiler', 'A tab in the React DevTools that records renders.'], ['Commit', 'One finished change of the page. One click should mean one commit.'], ['Flame graph', 'A picture in which each component is a bar.'], ['Ranked chart', 'The components sorted by time.'], ['Self time', 'The time of a component without its children.'], ['Profiling build', 'A finished build that can still be measured.'], ['memo', 'Skips a component if its props are the same.'], ['Shallow comparison', 'Compares each prop with `Object.is`.']
    ],
    big: [
      { figure: 'flame' },
      { ordered: ['**Record:** one single action.', '**Count:** how many commits, how many components?', '**Decide:** too often, or too slow?', '**Repair** one thing, and record again.'] }
    ],
    lesson: [
      {
        title: 'Record properly',
        body: [
          { word: ['Profiler', 'Install the browser extension "React Developer Tools". Then there is a tab "Profiler" in the DevTools.'] },
          { ordered: ['Settings (cog wheel): switch on "Record why each component rendered".', 'Press the round button.', 'Do **exactly one** thing: tick one box.', 'Press the button again.'] },
          'Why only one thing? Otherwise you have twenty commits and do not know which belongs to what.',
          { word: ['Profiling build', 'In development, React does additional checks, and StrictMode calls everything twice. The times are then too high. For **who** and **why** this does not matter. For **how long** build with `react-dom/profiling`.'] },
          { think: { q: 'Your computer is fast. How do you see what a user with a cheap phone experiences?', a: 'In the Performance panel, slow down the processor four or six times. Then what takes 5 ms with you takes 30 ms.' } }
        ]
      },
      {
        title: 'Read the picture',
        body: [
          { word: ['Commit', 'At the top right you see small bars, one per commit. For one click there should be **one**. If there are two, an effect often sets a state once more.'] },
          { word: ['Flame graph', 'Each bar is a component, its children are below it. **Grey** means: did not render. Coloured: did render, the more yellow, the longer.'] },
          { word: ['Ranked chart', 'The same as a ranking list. The slowest is at the top.'] },
          { word: ['Self time', 'At the bar of `App` it says "0.2ms of 180ms". The second number is with all children. Only the **first** one is `App` itself.'] },
          { demo: 0 },
          { think: { q: '`App` needs 180 ms, itself 0.2 ms. Is `App` the problem?', a: 'No. The time is in its children. Go further down.' } }
        ]
      },
      {
        title: 'Read the reason',
        body: [
          'Click on a coloured bar. On the right it says "Why did this render?". There are only a handful of answers, and each one points to another place in the code:',
          { table: { title: 'From the reason to the place', head: ['It says', 'It means', 'Look at'], rows: [
            ['The parent component rendered', 'no reason of its own', 'Is `memo` missing? Can the state move down?'],
            ['Props changed: (onToggle)', '`memo` compares, and this prop was new', 'where the parent creates this function'],
            ['Hook 2 changed', 'its own second hook has a new value', 'count the hooks in the component from the top'],
            ['Context changed', 'the value of a provider is new', 'the `value` of the provider'],
            ['This is the first time the component rendered', 'it is new', 'With an existing row: the `key` changes!']
          ] } },
          'The last line is the most dangerous. If it stands beside **every** row after each click, then the rows are not rendered again but **built from scratch**. This is far more expensive, and typed text is lost. The reason is a random `key`, or a component that is defined inside another one.',
          { play: { id: 'why', title: 'Try it: find the reason yourself', task: 'Which of the props is new? Then compare `device` by its content instead: is that a good idea?', js: "function whyDidItRender(before, after) {\n  const names = new Set([...Object.keys(before), ...Object.keys(after)]);\n  const changed = [...names].filter(n => !Object.is(before[n], after[n]));\n  return changed.length ? 'props changed: ' + changed.join(', ') : 'the parent rendered';\n}\n\nconst device = { id: 1, name: 'Printer' };\nconst toggle = () => {};\n\nconsole.log(whyDidItRender({ device, toggle }, { device, toggle }));\nconsole.log(whyDidItRender({ device, toggle }, { device, toggle: () => {} }));\nconsole.log(whyDidItRender({ device, toggle }, { device: { ...device }, toggle }));" } },
          { think: { q: 'It says "Hook 3 changed". The component has a `useState`, a `useCart()` of your own, and a `useMemo`. Which one is hook 3?', a: 'You cannot say it at once. A hook of your own counts with all hooks **inside** it. If `useCart` contains two, hook 3 is the second one in `useCart`. The Components tab shows the hooks as a tree.' } }
        ]
      },
      {
        title: 'Too often or too slow?',
        body: [
          'This is the most important question, because the two have different repairs:',
          { table: { title: 'Two different illnesses', head: ['', 'Too often', 'Too slow'], rows: [['What you see', 'many bars, each small', 'one bar, long'], ['Example', '500 rows × 0.3 ms = 150 ms', 'one table with 150 ms'], ['What helps', '`memo`, move the state down', 'do less, calculate less, fewer rows'], ['What does not help', 'a faster function', '`memo`, if it really has to render']] } },
          'So always multiply. 0.3 ms sounds harmless. But with 500 rows it is noticeable.',
          { stepper: 'decide' },
          { think: { q: 'From what time on does a click feel slow?', a: 'Up to about 100 ms it feels immediate. For INP, 200 ms until the next picture is the limit for "good". And React is only one part of it.' } }
        ]
      },
      {
        title: 'The four usual suspects',
        body: [
          { word: ['memo', '`memo(Row)` skips a row if its props are the same. The first three causes break exactly this.'] },
          { word: ['Shallow comparison', 'Each prop is compared with the old one. A **new** function or a **new** object is different, even if it looks the same.'] },
          { ordered: ['**New function or object in the row:** `onToggle={() => toggle(d.id)}` or `style={{ … }}`. `memo` is useless then.', '**State too high up:** the text of the search field lies in `App`, so every letter renders everything.', '**Context value new each time:** all readers render.', '**An effect sets state:** one click, two commits.'] },
          { play: { id: 'memo', title: 'Try it: what does memo see?', wait: 100, js: "function sameProps(a, b) {\n  return Object.keys(a).every(key => Object.is(a[key], b[key]));\n}\n\nconst device = { id: 1, name: 'Printer' };\nconst toggle = id => {};\n\nconst inline = () => ({ device, onToggle: () => toggle(device.id) });\nconst stable = () => ({ device, onToggle: toggle });\n\nconsole.log('inline function, skipped?', sameProps(inline(), inline()));\nconsole.log('stable function, skipped?', sameProps(stable(), stable()));", task: 'Add `style: { color: \'red\' }` to `stable`. What happens? How do you repair it?' } },
          { think: { q: 'How does the row know its id if you pass `toggle` directly?', a: 'It calls it itself: `onToggle(device.id)`. So all rows can share one single function.' } }
        ]
      },
      {
        title: 'Repair one thing',
        body: [
          { lines: { title: 'before', lang: 'jsx', rows: [
            ['{devices.map(d => (', 'Go through all devices.'],
            ['  <DeviceRow', 'One row for each device.'],
            ['    key={d.id}', 'The id as the key: right.'],
            ['    device={d}', 'The same object as before: right.'],
            ['    checked={checked.has(d.id)}', '`true` or `false`: right.'],
            ['    onToggle={() => toggle(d.id)}', 'A new function at each render. This breaks `memo`.'],
            ['    style={{ padding: 8 }}', 'A new object at each render. This breaks it too.'],
            ['  />', ''],
            ['))}', '']
          ] } },
          { code: { label: 'after', lang: 'jsx', src: "const DeviceRow = memo(function DeviceRow({ device, checked, onToggle }) { … });\n\nconst toggle = useCallback(id => {\n  setChecked(old => {\n    const next = new Set(old);\n    if (!next.delete(id)) next.add(id);\n    return next;\n  });\n}, []);\n\n{devices.map(d => (\n  <DeviceRow key={d.id} device={d} checked={checked.has(d.id)} onToggle={toggle} />\n))}" } },
          { lines: { title: 'Three changes', lang: 'text', rows: [
            ['memo', 'The row may be skipped.'],
            ['useCallback with []', '`toggle` always stays the same function. That works because `setChecked` gets a calculation and `checked` is not read.'],
            ['checked={…}', 'A simple true or false. It changes only for the one row.']
          ] } },
          'Then record again. Now 499 rows must be grey and one coloured.',
          { think: { q: 'Why not simply write `useMemo` and `useCallback` everywhere as a precaution?', a: 'Each one costs a comparison and makes the code harder to read. The recording tells you where it is worth it. And the React Compiler can do much of it automatically.' } }
        ]
      },
      {
        title: 'If React is fast and it is still slow',
        body: [
          'The Profiler sees only React. After that the browser still has to calculate the layout and draw. For this, open the **Performance** panel and record the same click.',
          { table: { title: 'What you see there', head: ['Colour', 'Means', 'Often because of'], rows: [['yellow', 'JavaScript', 'your code, or someone else\'s script'], ['purple', 'styles and layout', 'too many elements, reading sizes in a loop'], ['green', 'painting', 'large shadows, blur']] } },
          'With thousands of rows the answer is then no longer `memo`, but: **fewer elements**, so pages or a virtual list.',
          { demo: 1 },
          { think: { q: 'How do you show in the pull request that your change helps?', a: 'With two recordings of the same action, before and after, and the two numbers. "It feels faster" is not proof.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Measure in the code', body: [
        'There is also a component `<Profiler id="list" onRender={report}>`. It reports each render as numbers. With it you can measure individual parts for some of your users.'
      ] },
      { title: 'React Compiler', body: [
        'It inserts the memoising itself, and would have repaired the new function in the row. It does not repair state that sits too high, effects that set state, or 10,000 rows.'
      ] },
      { title: 'So that it stays fast', body: [
        'Watch the INP of real users for this page. A test that counts renders of one component can also help, but only for really critical places.'
      ] },
      { title: '"Highlight updates"', body: [
        'In the settings of the React DevTools you can switch on frames around everything that renders. If the whole list flashes while you type into the search field, you have found it already.'
      ] }
    ],
    walk: [
      'The repaired list as a whole:',
      { code: { label: 'DeviceList.jsx', lang: 'jsx', src: "const DeviceRow = memo(function DeviceRow({ device, checked, onToggle, onRender }) {\n  onRender?.(device.id);\n  return (\n    <li>\n      <label>\n        <input type=\"checkbox\" checked={checked} onChange={() => onToggle(device.id)} />\n        {device.name}\n      </label>\n    </li>\n  );\n});\n\nfunction DeviceList({ devices, onRender }) {\n  const [checked, setChecked] = useState(() => new Set());\n\n  const toggle = useCallback(id => {\n    setChecked(old => {\n      const next = new Set(old);\n      if (!next.delete(id)) next.add(id);\n      return next;\n    });\n  }, []);\n\n  return (\n    <section>\n      <p role=\"status\">{checked.size} selected</p>\n      <ul>\n        {devices.map(d => (\n          <DeviceRow\n            key={d.id}\n            device={d}\n            checked={checked.has(d.id)}\n            onToggle={toggle}\n            onRender={onRender}\n          />\n        ))}\n      </ul>\n    </section>\n  );\n}", notes: [
        '**`onRender`** is here only for counting in a test. Leave it out in your project.',
        '**`() => onToggle(device.id)`** inside the row is harmless: `<input>` has no `memo`.',
        '**`checked.size`** is derived, not a second state. So there is no second commit.'
      ] } }
    ],
    mistakes: [
      { wrong: '`App` with 180 ms is slow.', right: 'That includes all children. Look at the self time.' },
      { wrong: 'Measuring times in development.', right: 'They are too high. Use a profiling build.' },
      { wrong: 'The rows have `memo`, so they are fine.', right: 'One new function as a prop is enough to defeat it.' },
      { wrong: '0.3 ms per row does not matter.', right: 'With 500 rows it is 150 ms. Always multiply.' },
      { wrong: 'React needs only 8 ms, so the page is fast.', right: 'Layout and painting are not in it. Look at the Performance panel too.' }
    ],
    say: [
      'I record exactly one action, with the processor slowed down, and for times in a profiling build. First I count the commits, then I look at who rendered and at the self time.',
      'Then I decide: too often or too slow. Too often in a list is mostly an unstable reference, a new function or object that defeats memo, state that sits too high, a new context value, or an effect that sets state. Too slow means: do less.',
      'I change one thing and record again. The other rows must be grey now. If React is fast and the page is still slow, I go to the Performance panel.'
    ],
    follow: [
      ['The recording shows 40 needless renders, but the page feels fast. What do you do?', 'Nothing. Needless is not automatically bad. I repair what the user notices.'],
      ['How do you repair "state too high up"?', 'Move it down into the component that needs it, for example the search field. Or pass the expensive part as `children`.'],
      ['How do you find a problem that only a customer has?', 'Ask for their device and their amount of data, and rebuild both: slowed processor, as many rows.'],
      ['When is `useMemo` right here?', 'For an expensive calculation, such as sorting 5,000 entries, and for objects that go to a `memo` component.']
    ],
    quiz: [
      ['What does grey mean in the flame graph?', 'This component did not render.'],
      ['What is self time?', 'The time without the children.'],
      ['Why a profiling build?', 'Because development makes everything slower.'],
      ['One click, two commits. What do you suspect?', 'An effect that sets a state.'],
      ['Why does `onToggle={() => …}` defeat `memo`?', 'It is a new function at every render.'],
      ['Where do you see layout and painting?', 'In the Performance panel.']
    ],
    takeaways: [
      'Measure first, then repair.',
      'One action, one recording.',
      'Too often or too slow? Two different repairs.',
      'Stable props, otherwise `memo` is useless.',
      'Record again and compare.'
    ],
    figures: [
      {
        id: 'flame', viewBox: '0 0 360 200', title: 'How to read a flame graph',
        desc: 'App at the top, below it Header grey and List yellow, below List four rows, all yellow.',
        caption: 'Grey did not render. All four rows did, although only one box was ticked.',
        svg: `${B(8, 8, 344, 40, 'f-blue', 'App', '0.2 ms of 180 ms')}${B(8, 54, 90, 40, 'f-grey', 'Header', 'skipped')}${B(104, 54, 248, 40, 'f-yellow', 'List', '4 ms of 178 ms')}${[0, 1, 2, 3].map(i => B(104 + i * 63, 100, 58, 40, 'f-red', 'Row', '0.3 ms')).join('')}${T(228, 164, '… and 496 more', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'decide', viewBox: '0 0 360 200', title: 'From the recording to the repair',
        desc: 'How many commits, who rendered, needed or not, then the repair.',
        svg: frames([
          ['One tick was recorded. How many commits? One. Good.', `${B(100, 8, 160, 40, 'f-green', 'commits: 1')}`],
          ['Who rendered? All 500 rows. Did they all have to? No, only one has changed.', `${B(100, 8, 160, 40, 'f-green', 'commits: 1')}${A('M180 48 V60')}${B(100, 64, 160, 40, 'f-red', '500 rows', 'needed: 1')}`],
          ['So "too often". What does the reason say? "Props changed: onToggle".', `${B(100, 8, 160, 40, 'f-green', 'commits: 1')}${A('M180 48 V60')}${B(100, 64, 160, 40, 'f-red', '500 rows', 'needed: 1')}${A('M180 104 V116')}${B(100, 120, 160, 40, 'f-yellow', 'too often', 'onToggle is new')}`],
          ['The repair: one stable function. In the next recording, 499 rows are grey.', `${B(100, 8, 160, 40, 'f-green', 'commits: 1')}${A('M180 48 V60')}${B(100, 64, 160, 40, 'f-green', '1 row', 'needed: 1')}${A('M180 104 V116')}${B(100, 120, 160, 40, 'f-green', 'repaired')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Which bar is guilty?',
        intro: 'You see the numbers from three recordings. Where do you look?',
        markup: `<div class="demo-stage"><p class="fg-q" style="white-space:pre-wrap;font-family:ui-monospace,monospace"></p></div><div class="demo-controls"><button type="button" data-a="often">Too often</button><button type="button" data-a="slow">Too slow</button><button type="button" data-a="commit">Too many commits</button><button type="button" class="fg-n">Next</button></div><p class="demo-readout fg-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['Commits: 1\nRow x 400, each 0.4 ms\nOnly 1 row has changed', 'often', '160 ms in total. Give the rows stable props and memo.'], ['Commits: 1\nSalesTable x 1, self 140 ms\nIt has really changed', 'slow', 'It has to render, so memo does not help. Calculate less, or show fewer rows.'], ['Commits: 3\nForm x 3, each 5 ms\nOne letter was typed', 'commit', 'Two effects each set a state. Calculate the values while rendering.']]; let at = 0;
          function draw() { G.put($('.fg-q'), Q[at][0]); G.put($('.fg-r'), 'Recording ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.fg-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'Look again. ') + Q[at][2]));
          $('.fg-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'First the commits, then number times time, then the question whether it was needed.'
      },
      {
        title: 'Multiply',
        intro: 'How long does the tick take if all rows render?',
        markup: `<div class="demo-controls"><label>Rows <input type="range" class="mu-n" min="10" max="2000" step="10" value="500"> <span class="mu-v"></span></label><label><input type="checkbox" class="mu-m"> memo with stable props</label><label><input type="checkbox" class="mu-s"> Phone, 4 times slower</label></div><div class="demo-stage"><p>Rendering: <b class="mu-t"></b> ms</p></div><p class="demo-readout mu-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const n = +$('.mu-n').value, f = $('.mu-s').checked ? 4 : 1; $('.mu-v').textContent = n; const t = ($('.mu-m').checked ? 0.3 + n * 0.002 : n * 0.3) * f; $('.mu-t').textContent = t.toFixed(1); G.put($('.mu-r'), t < 50 ? 'Nobody notices this.' : t < 200 ? 'Noticeable, above all together with layout and painting.' : 'Clearly slow.'); }
          for (const c of ['.mu-n', '.mu-m', '.mu-s']) $(c).addEventListener('input', draw); draw();
        },
        read: 'Assumed: 0.3 ms per row, 0.002 ms for a skipped one. Real numbers come only from your recording.'
      }
    ],
    prereqs: [['what-causes-rerender', 'the causes of a render'], ['memo-usememo-usecallback', 'how `memo` compares'], ['devtools', 'where the panels are']],
    related: ['memo-usememo-usecallback', 'what-causes-rerender', 'virtualisation', 'inp-5000-filter-optimization', 'react-19-2-activity-compiler'],
    staff: [
      'Set a goal in the language of users first, such as "visible within 100 ms", and stop when you have reached it.',
      'Attach recordings from before and after to the change, and reject optimisations that move nothing.',
      'Compare `actualDuration` with `baseDuration` to see whether memoisation works, in a profiling build only.',
      'Name the limit of the repair: beyond some number of rows, only showing fewer helps.'
    ],
    sources: [
      ['React Docs: Profiler', 'https://react.dev/reference/react/Profiler'],
      ['React Docs: React Performance tracks and profiling builds', 'https://react.dev/reference/dev-tools/react-performance-tracks'],
      ['React Docs: React Developer Tools', 'https://react.dev/learn/react-developer-tools'],
      ['Chrome DevTools: Performance panel', 'https://developer.chrome.com/docs/devtools/performance']
    ],
    portal: { good: ['Record one action, count the commits, and separate "too often" from "too slow" with self time and the recorded reason.', 'In lists look for inline functions and objects that defeat `memo`, state that sits too high, and effects that set state. Then record again.'], code: { lang: 'jsx', tags: ['react', 'performance', 'devtools'], src: '<DeviceRow key={d.id} device={d} checked={checkedIds.has(d.id)} onToggle={toggle} />\n// not onToggle={() => toggle(d.id)}: a new function defeats memo in every row' } },
  });
})();
