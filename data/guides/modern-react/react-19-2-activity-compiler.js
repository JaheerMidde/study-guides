(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('react-19-2-activity-compiler', {
    schema: 3,
    id: 'react-19-2-activity-compiler',
    track: 'modern-react',
    order: 7,
    level: 'Hard',
    title: 'Activity, useEffectEvent and the React Compiler: what changed in React 19.2',
    concepts: ['react', 'react 19.2', 'activity', 'useEffectEvent', 'react compiler', 'performance'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain what `<Activity>`, `useEffectEvent` and the React Compiler are for, and where each of them surprises people.',
    ask: ['Should something hidden keep its state, or begin again?', 'Does the effect restart for a reason, or only because it reads a value?', 'Is the code of the app free of breaches of the React rules?', 'Which version of React do we have?'],
    plain: 'Three small annoyances: you change the tab, and the half-written text is gone. An effect connects again although only the volume has changed. And the code is full of `useMemo` and `useCallback`. React has a new answer for each of them. What do they do, and what do they not do?',
    start: {
      know: 'You know state, effects with their dependencies, and what `memo` is for.',
      need: '`Activity` hides without forgetting. `useEffectEvent` lets an effect read a value without restarting. The compiler remembers intermediate results for you. These are three separate things that have nothing to do with each other.'
    },
    words: [
      ['Mount', 'The component comes onto the page.'], ['Unmount', 'It is removed, and its state is lost.'], ['Activity', 'Hides a part and keeps its state.'], ['Effect', 'Code that connects with something outside of React.'], ['Dependencies', 'The list at which the effect restarts.'], ['Effect Event', 'A function that always sees the newest values.'], ['Stale value', 'An old value that a function still remembers.'], ['React Compiler', 'A build step that adds remembering by itself.'], ['Memoise', 'Remember a result instead of calculating it again.'], ['Pure', 'The same input gives the same result, and nothing else changes.'],
      ['cacheSignal', 'A signal in server components. It says that nobody needs the result of a `cache` any more.'],
      ['Performance Tracks', 'Own lines of React in the Performance panel of Chrome.']
    ],
    big: [
      { figure: 'three' },
      { ordered: ['Activity: hide without forgetting.', 'What surprises people about it.', 'useEffectEvent: read without restarting.', 'What it is not for.', 'The compiler: what it really does.', 'What it skips, and what it breaks.'] }
    ],
    lesson: [
      {
        title: 'Hide without forgetting',
        body: [
          'So far there were two ways to hide a tab, and both have a disadvantage:',
          { word: ['Mount', '`{tab === \'note\' && <Note />}`: when the tab is opened, the component comes onto the page.'] },
          { word: ['Unmount', 'When it is left, it is removed. The typed text is **gone**.'] },
          '`display: none` keeps everything, but the effects keep running: a timer ticks, a connection stays open, although nobody is looking.',
          { word: ['Activity', 'Takes the best of both:'] },
          { code: { label: 'Tabs.jsx', lang: 'jsx', src: "import { Activity } from 'react';\n\n<Activity mode={tab === 'note' ? 'visible' : 'hidden'}>\n  <Note />\n</Activity>" } },
          { table: { title: 'The three ways', head: ['', 'State', 'Effects'], rows: [
            ['`{open && …}`', 'lost', 'stopped'],
            ['`display: none`', 'kept', 'go on'],
            ['`<Activity>`', 'kept', 'stopped']
          ] } },
          { demo: 0 },
          { think: { q: 'A live chart sits in a hidden Activity. Does it go on fetching data?', a: 'No. When hiding, the cleanup function of the effect runs, and the connection is closed. When it becomes visible, the effect starts again.' } }
        ]
      },
      {
        title: 'What surprises people',
        body: [
          'The hidden part is **still in the page**, only invisible. From this follow three surprises:',
          { ordered: ['**Forms:** hidden fields are sent along. A hidden field with `required` prevents sending, and nobody sees why.', '**Videos:** a video continues with its sound. Stop it in the cleanup of a layout effect.', '**Memory:** ten hidden tabs are ten finished parts of the page. Use it for a few, not for a hundred.'] },
          'It can also **prepare** something: if a part is hidden from the start, React draws it in the background with low priority. When someone opens it, it is there at once:',
          { code: { label: 'prepare the next page', lang: 'jsx', src: "<Activity mode={step === 2 ? 'visible' : 'hidden'}>\n  <Payment />          {/* is already drawn while step 1 is being filled in */}\n</Activity>" } },
          { think: { q: 'When would you deliberately not use `Activity`?', a: 'If the part should begin again each time, such as a sign-in form, or if it is large and nobody comes back to it.' } }
        ]
      },
      {
        title: 'Read without restarting',
        body: [
          { word: ['Effect', 'Connects with something outside: a chat room, a timer, a sensor.'] },
          { word: ['Dependencies', 'If one of these values changes, the effect stops and starts again. For the room that is right: another room, another connection.'] },
          'But look at `muted` here:',
          { code: { label: 'the problem', lang: 'jsx', src: "useEffect(() => {\n  const connection = connect(room);\n  connection.on('message', m => { if (!muted) beep(); });\n  return () => connection.close();\n}, [room, muted]);            // mute: disconnect and connect again!" } },
          { word: ['Stale value', 'If you leave `muted` out of the list, the function remembers the value from the beginning forever. It beeps although it is muted:'] },
          { play: { id: 'stale', title: 'Try it: which value does the function see?', js: "// a render is a function call with its own values\nlet listeners = [];\nlet newest;                                   // like an Effect Event\n\nfunction render(muted) {\n  newest = () => muted ? 'silent' : 'beep';\n  if (listeners.length === 0) {               // the effect runs only the first time\n    const old = () => muted ? 'silent' : 'beep';\n    listeners.push(['old value:   ', old], ['effect event:', () => newest()]);\n  }\n}\nconst message = () => listeners.forEach(([name, f]) => console.log(name, f()));\n\nrender(false); message();\nrender(true);                                 // pressed \"mute\"\nmessage();", task: 'Why does the first listener still beep after muting?' } },
          { word: ['Effect Event', '`useEffectEvent` gives you a function that always sees the newest values, and that does **not** belong in the list:'] },
          { code: { label: 'the solution', lang: 'jsx', src: "const onMessage = useEffectEvent(() => { if (!muted) beep(); });\n\nuseEffect(() => {\n  const connection = connect(room);\n  connection.on('message', () => onMessage());\n  return () => connection.close();\n}, [room]);                   // only another room connects again" } },
          { stepper: 'event' },
          { think: { q: 'How do you recognise what is a dependency and what is only read?', a: 'Ask: should the effect **start again** if this changes? Room: yes. Mute: no, it is only needed when a message comes.' } }
        ]
      },
      {
        title: 'What it is not for',
        body: [
          'It is tempting to silence the warning of the linter with it. That hides real mistakes:',
          { lines: { title: 'Right or wrong?', lang: 'jsx', rows: [
            ['const load = useEffectEvent(() => fetchUser(id));', '**Wrong.** With another `id` it must be loaded again!'],
            ['const onVisit = useEffectEvent(url => log(url, cart.length));', 'Right. The visit counts, the number of things is only noted.'],
            ['<button onClick={onVisit}>', '**Not allowed.** Only from effects.']
          ] } },
          'The rules: call it only from an effect. Never hand it on to other components. Do not put it into the list of dependencies. The linter checks this.',
          { think: { q: 'Previously people did this with a ref: `ref.current = fn` in the drawing. Why is the new way better?', a: 'Writing into a ref while drawing breaks the rules, and an aborted drawing leaves a wrong function behind. React sets the Effect Event at the right moment.' } }
        ]
      },
      {
        title: 'Three smaller things of 19.2',
        body: [
          '**See what React is doing.** In the Performance panel of Chrome, React now draws lines of its own:',
          { word: ['Performance Tracks', 'The track "Scheduler" shows **which kind** of work is running: "Blocking" for clicks and typing, "Transition" for what may wait. The track "Components" shows which components were drawn and which effects ran, and for how long.'] },
          'So you see at a glance whether a letter in the search field waits for a transition, or whether an effect sets state and causes a second round. Before, you had to guess this from function names. It works with the development or the profiling build.',
          '**Stop work that nobody needs.** On the server, `cache(fn)` remembers a result during one drawing. But if the visitor closes the page, the database goes on calculating.',
          { word: ['cacheSignal', 'Gives you an `AbortSignal`. It fires when the drawing is finished or was broken off. Hand it to `fetch`, and the request is cancelled.'] },
          { lines: { title: 'In a data function', lang: 'js', rows: [
            ["import { cache, cacheSignal } from 'react';", 'Both only for server components.'],
            ['const getPrices = cache(async id => {', 'Remember it during this one drawing.'],
            ['  const answer = await fetch(API + id, { signal: cacheSignal() });', 'Break off if nobody is waiting any more.'],
            ['  return answer.json();', 'Only comes this far if someone still needs it.'],
            ['});', 'The end.']
          ] } },
          { play: { id: 'signal', title: 'Try it: break off useless work', task: 'Let the visitor stay. What is printed then?', js: "const query = (name, ms, signal) => new Promise((done, fail) => {\n  const timer = setTimeout(() => { console.log(name, 'calculated to the end'); done(name); }, ms);\n  signal?.addEventListener('abort', () => { clearTimeout(timer); console.log(name, 'broken off'); fail(signal.reason); });\n});\n\nconst drawing = new AbortController();\nquery('without signal', 60).catch(() => {});\nquery('with signal   ', 60, drawing.signal).catch(() => {});\nsetTimeout(() => { console.log('visitor has gone'); drawing.abort(); }, 20);" } },
          '**Draw the frame today and the rest later.** This is the third one, and it needs a step of its own.',
          { think: { q: 'Does `cacheSignal()` also work in a client component?', a: 'It exists there but gives `null`. It belongs to the server, where a drawing has a clear end.' } }
        ]
      },
      {
        title: 'Draw a page in two parts: prerender and resume',
        body: [
          'A product page is the same for everybody, except for the cart at the top right. It would be nice to draw everything else **in advance** and to put it on the CDN. React 19.2 can stop in the middle and go on later.',
          { ordered: ['While building: `prerender(<App />)`. Whatever is waiting in a `Suspense` when you stop, remains open.', 'You get two things: the finished **frame** as HTML (`prelude`), and a note about the open places (`postponed`).', 'The frame goes to the CDN, the note into a store.', 'At the visit: the frame is sent at once. Then `resume(<App />, postponed)` draws only the open places.'] },
          { lines: { title: 'Both halves', lang: 'js', rows: [
            ['const stop = new AbortController();', 'With this we end the first part.'],
            ['setTimeout(() => stop.abort(), 50);', 'Whatever is not ready after 50 ms stays open. (Next.js decides this more cleverly.)'],
            ['const { prelude, postponed } = await prerender(<App />, { signal: stop.signal });', 'From `react-dom/static`.'],
            ['await save(prelude, postponed);', 'The frame for the CDN, the note as JSON.'],
            ['const rest = await resume(<App />, await loadPostponed());', 'Later, at the visit. From `react-dom/server`.']
          ] } },
          { play: { id: 'resume', title: 'Try it: a frame and its holes', task: 'Which part takes 300 ms, and who has to wait for it?', js: "const page = ['<header>', { hole: 'cart' }, '</header>', '<h1>Bag</h1>'];\n\nconst prelude = page.map(p => typeof p === 'string' ? p : '<i>…</i>').join('');            // while building\nconst postponed = page.filter(p => typeof p !== 'string').map(p => p.hole);\n\nconsole.log('from the CDN, at once:', prelude);\nconst resume = async holes => { await new Promise(done => setTimeout(done, 30)); return holes.map(h => h + ' = 3 things'); };\nresume(postponed).then(rest => console.log('later, from the server:', rest.join()));" } },
          'You will hardly ever call these functions yourself. They are the ground on which Next.js builds: this is how partial prerendering with Cache Components works. But now you can explain what happens there.',
          { think: { q: 'Why must the frame not contain anything about the visitor?', a: 'It is drawn once and sent to everybody. That is why Next.js stops the build if someone reads a cookie outside of a `Suspense`.' } }
        ]
      },
      {
        title: 'The compiler: what it does',
        body: [
          { word: ['Memoise', 'Remember a result and take it again if the input is the same. So far you wrote this by hand: `useMemo`, `useCallback`, `memo`.'] },
          { word: ['React Compiler', 'Reads your components while **building** and inserts this remembering. You go on writing ordinary code:'] },
          { play: { id: 'compiled', title: 'Try it: what the compiler makes of it', js: "let work = 0;\nconst expensiveFilter = (list, word) => { work++; return list.filter(p => p.includes(word)); };\n\n// what you write\nconst plain = props => expensiveFilter(props.list, props.word).join(', ');\n\n// roughly what comes out\nconst cache = [];\nfunction compiled(props) {\n  if (cache[0] !== props.list || cache[1] !== props.word) {\n    cache[0] = props.list; cache[1] = props.word;\n    cache[2] = expensiveFilter(props.list, props.word).join(', ');\n  }\n  return cache[2];\n}\n\nconst list = ['Pen', 'Pencil', 'Bag'];\nfor (const draw of [plain, compiled]) {\n  work = 0;\n  for (const theme of ['light', 'dark', 'light']) draw({ list, word: 'Pen', theme });\n  console.log(draw.name, '- calculated', work, 'times');\n}", task: 'Change `word` in the second round. How often is it then calculated?' } },
          'It is a **separate** tool and not part of React 19.2. It is entered in the build, and also works with React 17 and 18.',
          'It is not magic: a slow request or too much JavaScript remains slow. It only saves repeated drawing.',
          { think: { q: 'Does the compiler make the first loading quicker?', a: 'No, there is nothing to remember yet. The code even gets a little larger. It helps with interactions.' } }
        ]
      },
      {
        title: 'What it skips and breaks',
        body: [
          { word: ['Pure', 'The compiler relies on the rules: components are pure. The same input, the same result, and nothing from other sites is changed.'] },
          'If it **sees** a breach, it leaves the component as it is, without an error. So you do not notice that nothing was gained. The linter `eslint-plugin-react-hooks` shows these places.',
          'What it **cannot see** is worse: objects that change inside while remaining the same object.',
          { play: { id: 'mutate', title: 'Try it: changed from the inside', js: "// remembers as long as the object is the SAME\nlet seen, result;\nconst total = cart => { if (seen !== cart) { seen = cart; result = cart.items.length; } return result; };\n\nconst cart = { items: ['Pen'] };\nconsole.log('at first:', total(cart));\n\ncart.items.push('Bag');                       // changed from the inside\nconsole.log('after push:', total(cart), '(wrong!)');\n\nconst next = { ...cart, items: [...cart.items] };        // a new object\nconsole.log('with a copy:', total(next));", task: 'Without the compiler this app perhaps worked by chance. Why?' } },
          'So introduce it step by step: first switch on the linter, then one folder, run the tests, look, then the next one. `"use no memo"` at the top of a component excludes it for the time being.',
          { demo: 1 },
          { think: { q: 'May you now delete all `useMemo`?', a: 'Not all at once. Some are there so that an effect does not restart. New code without them, old ones one by one.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Does the compiler replace `memo`?', body: [
        'Mostly the effect is similar, but not the same. In a list of 200 cards, each card function may still run, although its content is taken from memory. Measure with the Profiler.'
      ] },
      { title: 'Activity and Suspense', body: [
        'If a hidden part waits for data, nobody sees a placeholder. It loads in the background. This only works with data that are read through `use` or a framework, not with an effect.'
      ] },
      { title: 'Activity in Next.js', body: [
        'With Cache Components, Next.js puts visited pages into a hidden Activity. That is why inputs are still there after Back.'
      ] },
      { title: 'And in tests?', body: [
        'A hidden part is in the DOM. `getByText` finds it, `toBeVisible` says no. `getByRole` ignores hidden things by default.'
      ] }
    ],
    walk: [
      'All three together in one small app:',
      { code: { label: 'Workspace.jsx', lang: 'jsx', src: "import { Activity, useEffect, useEffectEvent, useState } from 'react';\n\nexport function Note() {\n  const [text, setText] = useState('');\n  return <textarea aria-label=\"Note\" value={text} onChange={e => setText(e.target.value)} />;\n}\n\nexport function Room({ room, muted, connect, beep }) {\n  const onMessage = useEffectEvent(() => { if (!muted) beep(); });\n  useEffect(() => {\n    const connection = connect(room, () => onMessage());\n    return () => connection.close();\n  }, [room, connect]);\n  return <p>Room {room}</p>;\n}\n\nexport function Workspace({ connect, beep }) {\n  const [tab, setTab] = useState('room');\n  const [muted, setMuted] = useState(false);\n  return (\n    <>\n      <button onClick={() => setTab('room')}>Room</button>\n      <button onClick={() => setTab('note')}>Write</button>\n      <label><input type=\"checkbox\" checked={muted} onChange={() => setMuted(m => !m)} /> Mute</label>\n      <Activity mode={tab === 'room' ? 'visible' : 'hidden'}>\n        <Room room=\"general\" muted={muted} connect={connect} beep={beep} />\n      </Activity>\n      <Activity mode={tab === 'note' ? 'visible' : 'hidden'}>\n        <Note />\n      </Activity>\n    </>\n  );\n}" } },
      { lines: { title: 'What happens when?', lang: 'text', rows: [
        ['Mute', 'No new connection. The next message stays silent.'],
        ['Tab "Write"', 'The room is hidden, and its connection closed.'],
        ['back to "Room"', 'Connects again.'],
        ['"Write" again', 'The text is still there.']
      ] } },
      'And how the compiler is switched on, here in Next.js:',
      { code: { label: 'next.config.js', lang: 'js', src: "export default {\n  reactCompiler: { compilationMode: 'annotation' },     // at first only files with \"use memo\"\n};\n// later: reactCompiler: true" } }
    ],
    mistakes: [
      { wrong: '"Activity is another way of writing `display: none`."', right: 'It also stops the effects.' },
      { wrong: '"Hidden means not in the page."', right: 'The elements are there. Hidden fields are sent along.' },
      { wrong: 'Silencing the linter with `useEffectEvent`.', right: 'Only for values that are not supposed to restart it.' },
      { wrong: '"React 19.2 contains the compiler."', right: 'It is a build step of its own.' },
      { wrong: '"No error from the compiler, so everything is right."', right: 'It silently skips, and does not see changed objects.' },
      { wrong: 'Expecting the Performance Tracks in the normal finished build.', right: 'They need the development or the profiling build of React.' }
    ],
    say: [
      '`Activity` hides a part, keeps its state and stops its effects. I use it for tabs with half-written inputs, and to prepare the next step.',
      '`useEffectEvent` is for values that an effect reads but that should not restart it. Test question: should it start again if this changes?',
      'The compiler adds memoisation at build time. It relies on pure components, silently skips code that breaks the rules, and does not see mutated objects.',
      'I introduce it folder by folder: first the linter, then tests, then measure.'
    ],
    follow: [
      ['How do you find out whether a component was compiled?', 'In the React DevTools it has a small "Memo" with a star. In addition the build can list the skipped ones.'],
      ['What would you check with a table library before switching on the compiler?', 'Whether it hands out objects that change inside while staying the same. Then the table no longer updates. For the time being I exclude these components.'],
      ['Can `Activity` harm the speed?', 'Hidden parts are still updated when their props change, only with low priority. With large parts you can notice this.'],
      ['Is a ref with the newest function now wrong?', 'It works, if it is set in a layout effect. `useEffectEvent` is the finished and checked form of it.'],
      ['What do `prerender` and `resume` do?', '`prerender` draws the page in advance and stops at open `Suspense` parts. `resume` fills in these parts later, at the visit. This is the basis of partial prerendering.'],
      ['What is `cacheSignal` for?', 'On the server it tells a running request that the drawing is over, so that it can be cancelled.']
    ],
    quiz: [
      ['What does Activity do with effects?', 'It cleans them up when hiding and starts them when showing.'],
      ['Are hidden form fields sent along?', 'Yes.'],
      ['From where may you call an Effect Event?', 'Only from effects.'],
      ['Which question decides about dependencies?', 'Should the effect start again if this changes?'],
      ['When does the compiler work?', 'While building.'],
      ['What does the compiler do with a component that breaks a rule?', 'It silently leaves it as it is.'],
      ['What is `postponed`?', 'The note about the places that were still open when the prerendering stopped.']
    ],
    takeaways: [
      'Activity: state stays, effects stop.',
      'Effect Event: read the newest, do not restart.',
      'Not a tool against the linter.',
      'The compiler remembers for you, if you are pure.',
      'Introduce it in small steps.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 180', title: 'Three tools, three problems',
        desc: 'Text lost on tab change: Activity. Effect restarts: useEffectEvent. useMemo everywhere: compiler.',
        caption: 'They came at about the same time but have nothing to do with each other.',
        svg: [['typed text is gone', 'Activity', 'f-blue'], ['effect restarts', 'useEffectEvent', 'f-green'], ['useMemo everywhere', 'Compiler', 'f-yellow']].map(([a, b, c], i) => `${T(8, 34 + i * 56, a, 'd-text')}${A(`M172 ${30 + i * 56} H198`)}${B(204, 10 + i * 56, 148, 40, c, b)}`).join('')
      }
    ],
    steppers: [
      {
        id: 'event', viewBox: '0 0 360 160', title: 'What restarts the connection?',
        desc: 'Room general connected. Mute: connection stays, function sees muted. Room changes: reconnect.',
        svg: frames([['general', 'connected', 'beep', 'f-green', 'The effect has connected. A message makes a sound.'], ['general', 'still the same', 'silent', 'f-green', 'Mute: the connection stays. Only the Effect Event sees the new value.'], ['offers', 'connected again', 'silent', 'f-yellow', 'Another room: this is in the list, so the effect starts again. Rightly.']].map(([r, s, b, c, t]) => [t, `${B(20, 40, 150, 60, c, 'room ' + r, s)}${A('M170 70 H214')}${B(220, 40, 120, 60, b === 'beep' ? 'f-blue' : 'f-grey', b, 'on message')}`]))
      }
    ],
    demos: [
      {
        title: 'Change the tab and come back',
        intro: 'Type something, hide it and show it again. The clock is an effect.',
        markup: `<div class="demo-controls"><label>Way <select class="aw-w"><option value="0">{open && …}</option><option value="1">display: none</option><option value="2" selected>Activity</option></select></label><button type="button" class="aw-t">Hide</button></div><div class="demo-stage"><label class="aw-l">Text <input class="aw-i" type="text"></label></div><p class="demo-readout aw-r" aria-live="off"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let open = true, ticks = 0, on = true;
          function draw() { $('.aw-l').style.visibility = open ? 'visible' : 'hidden'; G.put($('.aw-t'), open ? 'Hide' : 'Show'); G.put($('.aw-r'), 'Ticks of the effect: ' + ticks + (on ? ' (running)' : ' (stopped)')); }
          $('.aw-t').addEventListener('click', () => { const w = $('.aw-w').value; open = !open; if (!open && w === '0') { $('.aw-i').value = ''; ticks = 0; } on = open || w === '1'; draw(); });
          $('.aw-w').addEventListener('change', () => { open = true; on = true; ticks = 0; $('.aw-i').value = ''; draw(); });
          const id = setInterval(() => { if (!root.isConnected) return clearInterval(id); if (on) { ticks++; draw(); } }, 700); draw();
        },
        read: 'Way 1 loses the text. Way 2 goes on ticking unseen. Way 3 does neither.'
      },
      {
        title: 'Does it belong in the list?',
        intro: 'An effect reads this value. Dependency, or Effect Event?',
        markup: `<div class="demo-stage"><b class="dl-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Dependency</button><button type="button" data-a="1">Effect Event</button><button type="button" class="dl-n">Next</button></div><p class="demo-readout dl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['Loads a person. Value: the id', 0, 'Another id, another person: load again.'], ['Connects to a chat. Value: the theme for the message', 1, 'Nobody wants to reconnect because of a color.'], ['Counts page visits. Value: the address', 0, 'A new address is a new visit.'], ['Counts page visits. Value: things in the cart', 1, 'It is only noted. A change in the cart is no visit.'], ['A timer. Value: the interval in seconds', 0, 'Another interval needs a new timer.'], ['A timer. Value: the step by which it counts', 1, 'The next tick simply takes the newest step.']]; let at = 0;
          function draw() { G.put($('.dl-q'), Q[at][0]); G.put($('.dl-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.dl-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'Effect Event. ' : 'Dependency. ')) + w); });
          $('.dl-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Always the same question: should it start again if this changes?'
      }
    ],
    prereqs: [['state', 'state and drawing'], ['choosing-state-management', 'who is drawn again, and why'], ['use-transition-deferred', 'updates with low priority']],
    related: ['choosing-state-management', 'use-transition-deferred', 'react19-forms-actions', 'react-context-rerenders', 'use-hook-suspense'],
    staff: [
      'Print the skipped components in the build, with the reason, and let the number only go down.',
      'Run the tests with and without the compiler: a difference is a broken rule.',
      'Decide for each hidden part whether it may load data in advance.',
      'Say which version you speak about, and read the list of changes for Activity before you update.'
    ],
    sources: [
      ['React 19.2 release notes', 'https://react.dev/blog/2025/10/01/react-19-2'],
      ['React: Activity', 'https://react.dev/reference/react/Activity'],
      ['React: useEffectEvent', 'https://react.dev/reference/react/useEffectEvent'],
      ['React Compiler 1.0', 'https://react.dev/blog/2025/10/07/react-compiler-1'],
      ['React Compiler: Introduction', 'https://react.dev/learn/react-compiler/introduction'],
      ['React Compiler: Incremental adoption', 'https://react.dev/learn/react-compiler/incremental-adoption'],
      ['React: Rules of React', 'https://react.dev/reference/rules'],
      ['React changelog', 'https://github.com/facebook/react/blob/main/CHANGELOG.md'],
      ['React Docs: cacheSignal', 'https://react.dev/reference/react/cacheSignal'],
      ['React Docs: resume', 'https://react.dev/reference/react-dom/server/resume']
    ],
    portal: {
      good: ['`<Activity mode="hidden">` keeps state and DOM but cleans up the effects. Hidden form fields are still sent. `useEffectEvent` gives an effect the newest values without being a dependency. The test: should the effect start again if this changes?', 'The compiler is a build step that memoises inside components. It relies on pure components, silently skips rule breakers, and cannot see objects that change inside. Switch it on folder by folder with the linter.'],
      code: { lang: 'jsx', tags: ['react', 'activity', 'useEffectEvent', 'react compiler'], src: "const onMessage = useEffectEvent(() => { if (!muted) beep(); });     // always the newest muted\nuseEffect(() => {\n  const connection = connect(room, () => onMessage());\n  return () => connection.close();\n}, [room]);                                                          // mute does not reconnect\n\n<Activity mode={tab === 'note' ? 'visible' : 'hidden'}>\n  <Note />                                                           {/* text stays, effects stop */}\n</Activity>" }
    }
  });
})();
