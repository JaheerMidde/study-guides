(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('strictmode-double-effects', {
    schema: 3,
    id: 'strictmode-double-effects',
    track: 'react',
    order: 7,
    level: 'Easy',
    title: 'Why StrictMode runs effects twice in development, and what it is telling you',
    concepts: ['react', 'hooks', 'debugging', 'strictmode'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain why your effect runs twice, and repair the mistake that this shows.',
    ask: ['Why does `useEffect(() => ..., [])` run twice in development in React 18+?', 'Does `<StrictMode>` double-run effects in **production** builds?', 'What exact real-world bugs is `<StrictMode>` trying to catch?', 'What should you do when StrictMode exposes a duplicate `fetch` or duplicate `WebSocket`?'],
    plain: 'My effect has an empty list, so it should run once. Why do I see everything twice in the console?',
    start: {
      know: 'You know `useEffect` with setup and cleanup.',
      need: 'First thing to know: React is **not** broken, and neither is your code necessarily. It is a test that React runs for you.'
    },
    words: [
      ['StrictMode', 'A wrapper that makes React do extra tests during development.'], ['Development', 'The app on your computer, while you write it.'], ['Production', 'The finished app that the users get.'], ['Setup', 'The part of the effect that starts something.'], ['Cleanup', 'The part that stops it again.'], ['Pure', 'The same input always gives the same result, and nothing else is changed.'], ['Updater', 'The function in `setCount(c => c + 1)`.'],
      ['Idempotent', 'Doing it twice has the same effect as doing it once.']
    ],
    big: [
      'In a new React project, you find this in the first file:',
      { code: { label: 'main.jsx', lang: 'jsx', src: "createRoot(document.getElementById('root')).render(\n  <StrictMode>\n    <App />\n  </StrictMode>\n);" } },
      '`<StrictMode>` shows nothing on the page. It only tells React: please test all components inside more strictly. One test is this: React switches each effect on, off and on again.',
      { stepper: 'test' },
      'If start and stop fit together, you notice nothing. If the stop is missing, everything exists twice. **That is what the test should show you.**'
    ],
    lesson: [
      {
        title: 'Only during development',
        body: [
          { word: ['StrictMode', 'You can put it around the whole app or around one part.'] },
          { word: ['Development', 'With `npm run dev`. Here the tests run.'] },
          { word: ['Production', 'After `npm run build`. Here StrictMode does nothing at all.'] },
          'So your users never see the doubled effect. A test of the finished build shows this quickly: `npm run build`, and then `npm run preview`.',
          { think: { q: 'You remove `<StrictMode>`, and the effect runs only once. Is the problem solved?', a: 'Only the message is gone. If the cleanup is missing, the mistake is still in the app and will hit your users in another way.' } }
        ]
      },
      {
        title: 'What the test does',
        body: [
          { word: ['Setup', 'Runs first, as always.'] },
          { word: ['Cleanup', 'Runs directly after it, as if the component had disappeared.'] },
          'Then the setup runs again. The state is **kept** in the process. It is as if the user had left the page and come back at once.',
          { lines: { title: 'What you see in the console', lang: 'jsx', rows: [
            ['useEffect(() => {', 'An effect with an empty list.'],
            ["  console.log('start');", 'Appears two times.'],
            ["  return () => console.log('stop');", 'Appears once, between them.'],
            ['}, []);', 'The order: start, stop, start.']
          ] } },
          { demo: 0 },
          { think: { q: 'After start, stop, start: how many connections are open, if the cleanup is right?', a: 'One. And this is exactly how it should be.' } }
        ]
      },
      {
        title: 'Which mistakes it finds',
        body: [
          { lines: { title: 'A missing cleanup', lang: 'jsx', rows: [
            ['useEffect(() => {', 'Is supposed to count each second.'],
            ['  setInterval(() => setSeconds(s => s + 1), 1000);', 'Starts a timer, but nobody stops it.'],
            ['}, []);', 'In development the clock runs twice as fast: two timers.']
          ] } },
          'Why is this a real mistake, if it happens only in development? Because the same thing also happens to your users:',
          { list: ['They go to another page of the app and come back: the component appears a second time, and the old timer still runs.', 'A dependency changes: the effect runs again.', 'React can hide a part of the page and show it again, and then it switches the effects off and on. The component `<Activity>` does this.'] },
          { figure: 'two' },
          'The test just makes sure that you see it on the first day, and not after months.',
          { think: { q: 'How do you repair the timer?', a: '`const t = setInterval(…); return () => clearInterval(t);`' } }
        ]
      },
      {
        title: 'Components are called twice too',
        body: [
          { word: ['Pure', 'React may call your component as often as it likes. So it must only calculate.'] },
          { word: ['Updater', 'It is also called twice in the test. The second result is ignored.'] },
          { lines: { lang: 'jsx', rows: [
            ['const total = price * amount;', 'A calculation: no problem.'],
            ['props.items.push(newItem);', '**Not pure.** With two calls, the item is in the list twice.'],
            ['setItems(list => { list.push(x); return list; });', '**Not pure.** The updater changes the old list.'],
            ['setItems(list => [...list, x]);', 'Pure: a new list, the old one stays.']
          ] } },
          { play: { id: 'pure', title: 'Try it: called twice', task: 'Both functions are called twice, as in the test. Which one gives a wrong list? Repair it.', js: "const start = ['Pen'];\n\nfunction bad(list) {\n  list.push('Bag');\n  return list;\n}\n\nfunction good(list) {\n  return [...list, 'Bag'];\n}\n\nfunction twice(fn, list) {\n  fn(list);\n  return fn(list);\n}\n\nconsole.log(twice(good, [...start]));\nconsole.log(twice(bad, [...start]));", solution: "const start = ['Pen'];\n\nfunction bad(list) {\n  return list.concat('Bag');\n}\n\nfunction good(list) {\n  return [...list, 'Bag'];\n}\n\nfunction twice(fn, list) {\n  fn(list);\n  return fn(list);\n}\n\nconsole.log(twice(good, [...start]));\nconsole.log(twice(bad, [...start]));" } },
          { think: { q: 'Your `console.log` in the component appears twice. Must you repair something?', a: 'No. A log changes nothing in the app. With React DevTools installed, the second one is shown in grey.' } }
        ]
      },
      {
        title: 'The right repair',
        body: [
          'Ask: **what does this effect do?** The answer tells you the repair.',
          { table: { title: 'Which repair?', head: ['The effect …', 'Repair'], rows: [['opens a connection', 'Close it in the cleanup'], ['starts a timer or a listener', 'Remove it in the cleanup'], ['**loads** data', 'Cancel or ignore the first answer'], ['**sends** something, such as an order', 'Move it into the click function'], ['starts the app itself, once', 'Do it outside of the component']] } },
          { demo: 1 },
          'With loading, you still see two requests in the Network tab, and the first one is cancelled. That is fine. Reading twice does no harm.',
          'Sending is different. An order in an effect is always wrong: it should happen because somebody has clicked, and not because a component appeared.',
          { think: { q: 'A payment is sent twice in development, because it is in an effect. Could this happen to a real user?', a: 'Yes, for example when they press Back and come to the page again. It belongs in the click function.' } }
        ]
      },
      {
        title: 'What if it really is sent twice?',
        body: [
          'StrictMode shows you that a piece of code can run twice. This is not only true for effects. A user clicks twice. The phone loses the network after sending, and the app tries again. A tab is reloaded in the middle of a payment.',
          { word: ['Idempotent', 'So ask of each request: what happens if it arrives a second time? If the answer is "nothing new", it is idempotent, and you can sleep well.'] },
          { table: { title: 'Which requests may arrive twice?', head: ['Request', 'Twice?', 'Why'], rows: [
            ['`GET /orders`', 'harmless', 'only reads'],
            ['`PUT /cart` with the complete cart', 'harmless', 'the second time it writes the same again'],
            ['`DELETE /items/5`', 'harmless', 'the second time it is already gone'],
            ['`POST /orders`', '**two orders**', 'each time something new is created'],
            ['"add 1 to the number"', '**plus 2**', 'say what the number shall **be**, not by how much it changes']
          ] } },
          'For a `POST`, give each order a **key**. The browser creates it once per order and sends the same one again at each attempt. The server remembers the keys that it has already worked off:',
          { play: { id: 'key', title: 'Try it: two attempts, one order', task: 'What happens if you create the key inside `send`?', js: "const known = new Map();                       // the memory of the server\nlet number = 0;\nfunction server({ key, what }) {\n  if (known.has(key)) return known.get(key) + ' (already known)';\n  const answer = 'order ' + (++number) + ': ' + what;\n  known.set(key, answer);\n  return answer;\n}\n\nconst key = crypto.randomUUID();               // once per order\nconst send = () => server({ key, what: 'Pen' });\n\nconsole.log(send());\nconsole.log(send());                           // second attempt\nconsole.log('orders in total:', number);" } },
          'In React, the key belongs in a ref or a state that is created together with the form, and is renewed only after success. Many payment services have a header for this: `Idempotency-Key`.',
          { think: { q: 'Is it enough to lock the button after the first click?', a: 'It helps against the double click. It does not help if the answer is lost and the user reloads the page. Only the server can prevent that.' } }
        ]
      },
      {
        title: 'Do not hide the test',
        body: [
          'On the internet you find this trick. Do not use it:',
          { lines: { title: 'Wrong', lang: 'jsx', rows: [
            ['const done = useRef(false);', 'Remembers whether the effect has run.'],
            ['useEffect(() => {', 'The effect.'],
            ['  if (done.current) return;', 'The second time: do nothing.'],
            ['  done.current = true;', 'Remember it.'],
            ['  connect();', 'Runs once, but there is still no cleanup.'],
            ['}, []);', 'The mistake is now invisible.']
          ] } },
          'If you **add** a cleanup to this code later, it gets even worse. The test closes the connection, and the second setup does not open it again.',
          { think: { q: 'How do you find out quickly whether your effect is right?', a: 'Ask yourself: does start, stop, start have the same result as one start? If yes, it is right.' } }
        ]
      }
    ],
    deeper: [
      { title: 'More tests', body: [
        'StrictMode also warns about old functions of React that you should not use any more. Since React 19, it also tests refs that are functions: attach, detach, attach.'
      ] },
      { title: 'It appears twice in production too', body: [
        'Then it is not StrictMode. Look for these causes: the component is used twice on the page, its `key` changes, or a dependency is a new object at each render.'
      ] },
      { title: 'Counting page views', body: [
        'In development the view is counted twice. You can leave this, because development data should not get into the real statistics anyway. In production it is sent once per visit.'
      ] },
      { title: 'Next.js', body: [
        'With the App Router, StrictMode is on by default. You switch it with `reactStrictMode` in the file `next.config.js`. Leave it on.'
      ] }
    ],
    walk: [
      'A chat component, first with the mistake and then right:',
      { code: { label: 'before', lang: 'jsx', src: "useEffect(() => {\n  const socket = new WebSocket(url);\n  socket.onmessage = e => setMessages(list => [...list, e.data]);\n}, [url]);", notes: ['**In development** two connections are open, and every message appears twice.', '**In production** each visit to the page adds one more connection.'] } },
      { code: { label: 'after', lang: 'jsx', src: "useEffect(() => {\n  const socket = new WebSocket(url);\n  socket.onmessage = e => setMessages(list => [...list, e.data]);\n  return () => socket.close();\n}, [url]);", notes: ['**One line more**: the cleanup closes the connection.', '**In development** you see for a moment how one connection is opened and closed. After that, exactly one is open.'] } }
    ],
    mistakes: [
      { wrong: 'Removing `<StrictMode>`.', right: 'It only hides the mistake. Write the cleanup.' },
      { wrong: 'A ref `done`, so that the effect runs once.', right: 'It hides the missing cleanup. Repair the effect.' },
      { wrong: 'StrictMode makes the app slower for users.', right: 'It does nothing in the finished build.' },
      { wrong: 'Sending an order in an effect.', right: 'Do it in the click function.' },
      { wrong: 'Changing a list in the updater.', right: 'It is called twice. Return a new list.' }
    ],
    say: [
      'In development, StrictMode runs every effect as setup, cleanup, setup when a component appears. It tests whether my cleanup is right. In production this does not happen.',
      'It finds missing cleanups, such as a second timer, a second listener or a second connection. The same mistake would hit real users when they leave a page and come back. It also calls components and updaters twice to find code that is not pure.',
      'I do not hide it with a ref. I ask what the effect does: connections get a cleanup, old requests are cancelled, and sending goes into the event function.'
    ],
    follow: [
      ['How do you prove that a double request comes from StrictMode?', 'I build the app and run the finished version. If there is only one request there, it was the test.'],
      ['Why does React not simply warn about a missing cleanup?', 'It cannot know whether one is needed. Setting the title of the page needs none, a connection does. From the outside both look the same.'],
      ['Does the test also run when a dependency changes?', 'No, only when the component appears. After that, the effect runs normally: cleanup, then setup.'],
      ['Two requests in development disturb me. What can I do?', 'Usually nothing. If you use a library such as TanStack Query, it joins equal requests into one.'],
      ['How do you make a `POST` safe against sending twice?', 'With an idempotency key: created once per order and sent along at each attempt. The server works off each key only once.']
    ],
    quiz: [
      ['In which order does StrictMode run an effect at the start?', 'Setup, cleanup, setup.'],
      ['Does this happen in the finished app?', 'No.'],
      ['Your clock runs twice as fast in development. What is missing?', '`clearInterval` in the cleanup.'],
      ['Where does the code for sending an order belong?', 'In the click or submit function.'],
      ['Is the state lost between the two setups?', 'No, it is kept.'],
      ['Why is an updater called twice?', 'To find out whether it changes something, although it should only calculate.'],
      ['Which is idempotent: "set the number to 3" or "add 1"?', '"Set the number to 3."']
    ],
    takeaways: [
      'StrictMode tests: setup, cleanup, setup. Only in development.',
      'If something exists twice, the cleanup is missing.',
      'The same mistake also hits users, only later.',
      'Loading: cancel or ignore. Sending: into the click function.',
      'Do not remove StrictMode, and do not hide the test with a ref.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 170', title: 'With and without a cleanup',
        desc: 'Without a cleanup: start, start, two timers run. With a cleanup: start, stop, start, one timer runs.',
        caption: 'Only the cleanup makes sure that one is left at the end.',
        svg: `${T(8, 18, 'without a cleanup', 'd-bold')}${B(6, 28, 70, 42, 'f-green', 'start')}${B(92, 28, 70, 42, 'f-grey', 'nothing')}${B(178, 28, 70, 42, 'f-green', 'start')}${B(276, 28, 78, 42, 'f-red', '2 run')}${A('M78 49 H88')}${A('M164 49 H174')}${A('M250 49 H272')}${T(8, 102, 'with a cleanup', 'd-bold')}${B(6, 112, 70, 42, 'f-green', 'start')}${B(92, 112, 70, 42, 'f-yellow', 'stop')}${B(178, 112, 70, 42, 'f-green', 'start')}${B(276, 112, 78, 42, 'f-green', '1 runs')}${A('M78 133 H88')}${A('M164 133 H174')}${A('M250 133 H272')}`
      }
    ],
    steppers: [
      {
        id: 'test', viewBox: '0 0 360 120', title: 'The test at the start',
        desc: 'Three steps: setup opens a connection, cleanup closes it, setup opens it again.',
        svg: frames([
          ['The component appears. The setup runs: one connection is open.', `${B(20, 30, 140, 60, 'f-green', 'setup')}${B(200, 30, 140, 60, 'f-blue', 'open: 1')}${A('M164 60 H196')}`],
          ['React runs the cleanup at once, as if the component had disappeared.', `${B(20, 30, 140, 60, 'f-red', 'cleanup')}${B(200, 30, 140, 60, 'f-grey', 'open: 0')}${A('M164 60 H196')}`],
          ['The setup runs again. One connection is open, as it should be.', `${B(20, 30, 140, 60, 'f-green', 'setup')}${B(200, 30, 140, 60, 'f-blue', 'open: 1')}${A('M164 60 H196')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'A clock with and without a cleanup',
        intro: 'Show the clock, and watch how fast it runs. Hide it and show it again.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="sm-s" checked> StrictMode</label><label><input type="checkbox" class="sm-c"> with cleanup</label><button type="button" class="sm-t">Show the clock</button></div><div class="demo-stage"><p>Seconds: <b class="sm-n">0</b></p><p>Running timers: <b class="sm-r">0</b></p></div><p class="demo-readout sm-o" aria-live="polite">Show the clock.</p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let timers = [], on = false, n = 0, cleanup = null;
          const count = () => G.put($('.sm-r'), timers.length);
          function setup() { const t = setInterval(() => { if (!root.isConnected) return clearInterval(t); if (on) { n++; $('.sm-n').textContent = n; } }, 1000); timers.push(t); return $('.sm-c').checked ? () => { clearInterval(t); timers = timers.filter(x => x !== t); } : null; }
          function clear() { timers.forEach(clearInterval); timers = []; cleanup = null; on = false; n = 0; $('.sm-n').textContent = 0; $('.sm-t').textContent = 'Show the clock'; count(); }
          $('.sm-t').addEventListener('click', () => {
            if (!on) { on = true; n = 0; $('.sm-n').textContent = 0; cleanup = setup(); if ($('.sm-s').checked) { if (cleanup) cleanup(); cleanup = setup(); } $('.sm-t').textContent = 'Hide the clock'; }
            else { if (cleanup) cleanup(); on = false; $('.sm-t').textContent = 'Show the clock'; }
            count(); const k = timers.length;
            G.put($('.sm-o'), on ? (k === 1 ? 'One timer. The clock is right.' : k + ' timers count at the same time. The clock is too fast.') : (k ? 'The clock is hidden, but ' + k + ' timer(s) still run.' : 'The clock is hidden, and nothing runs any more.'));
          });
          for (const s of ['.sm-s', '.sm-c']) $(s).addEventListener('change', () => { clear(); G.put($('.sm-o'), 'Started again. Show the clock.'); });
        },
        read: 'Switch StrictMode off and leave the cleanup off. At first everything looks right. Only when you hide and show the clock again does the mistake appear.'
      },
      {
        title: 'Which repair?',
        intro: 'What do you do with this effect?',
        markup: `<div class="demo-stage"><b class="wf-q"></b></div><div class="demo-controls"><button type="button" data-a="cleanup">Add a cleanup</button><button type="button" data-a="click function">Move to the click function</button><button type="button" data-a="nothing">Leave it</button><button type="button" class="wf-n">Next</button></div><p class="demo-readout wf-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['It registers a keydown listener on the window.', 'cleanup', 'Remove the listener with the same function.'], ['It sends the order to the server.', 'click function', 'Sending belongs to the click and not to the appearing.'], ['It sets document.title.', 'nothing', 'Setting it twice has the same result.'], ['It loads the user data.', 'cleanup', 'Cancel the request, or ignore its answer.'], ['It opens a connection to a chat.', 'cleanup', 'Close it with its close function.'], ['It shows "Thank you" after the purchase.', 'click function', 'You know there that somebody has bought something.']];
          let at = 0;
          function draw() { G.put($('.wf-q'), Q[at][0]); G.put($('.wf-r'), 'Question ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wf-r'), (b.dataset.a === a ? 'Right. ' : 'Not quite: ' + a + '. ') + w); });
          $('.wf-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The question is always the same: does start, stop, start give the same result as one start?'
      }
    ],
    prereqs: [['react-basics', 'components, state and effects'], ['useeffect-deps-cleanup', 'what setup and cleanup are for'], ['what-causes-rerender', 'what a render is']],
    related: ['useeffect-deps-cleanup', 'fix-fetch-race', 'usestate-vs-useref', 'memory-leak-8hr-retail-session', 'react-19-2-activity-compiler'],
    staff: [
      'StrictMode checks your half of a contract: pure components and effects that can be stopped and started again.',
      'Important writes need a unique key that the server recognises, because users and networks repeat requests too.',
      'Bring StrictMode into an old app route by route, and put all new routes under it from the start.',
      'It tests only the first appearance, so add a mount, unmount, mount test and watch memory on long-running screens.'
    ],
    sources: [
      ['React Docs: StrictMode', 'https://react.dev/reference/react/StrictMode'],
      ['React Docs: Synchronizing with Effects', 'https://react.dev/learn/synchronizing-with-effects'],
      ['React Docs: Keeping Components Pure', 'https://react.dev/learn/keeping-components-pure']
    ],
    portal: { good: ['Development only: effects run setup, cleanup, setup, and components and updaters are called twice. Production repeats nothing.', 'Fix the cause: add a cleanup, abort old reads, move writes to handlers. Do not remove `<StrictMode>` or add a "has run" ref.'], code: { lang: 'jsx', tags: ['react', 'hooks', 'debugging'], src: 'useEffect(() => {\n  window.addEventListener(\'keydown\', onKeyDown);\n  return () => window.removeEventListener(\'keydown\', onKeyDown); // same function\n}, []);' } },
  });
})();
