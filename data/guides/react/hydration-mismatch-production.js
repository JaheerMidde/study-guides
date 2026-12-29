(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('hydration-mismatch-production', {
    schema: 3,
    id: 'hydration-mismatch-production',
    track: 'react',
    order: 32,
    level: 'Hard',
    title: 'Triage a hydration mismatch that only happens in production for some users',
    concepts: ['react', 'ssr', 'hydration', 'nextjs', 'debugging'],
    verified: '2026-12-29',
    goal: 'After this guide you can say why server and browser draw something different, reproduce the mistake on your own computer, and choose the right repair.',
    ask: ['How many people see it, and what do they have in common: country, time, language?', 'Is the message only in the console, or does the page flicker?', 'Does the page come from a cache?', 'Since which release?'],
    plain: 'In the error report it says: "Hydration failed because the server rendered text didn\'t match the client." On your computer this never happens, and with most visitors neither. Only some people in India, in the late evening. What is going on?',
    start: {
      know: 'You know that Next.js draws a page on the server first, and that React then takes over in the browser.',
      need: 'The same component runs **twice**: once on the server, once in the browser. Both times the same must come out. If a component uses something that is **different** there, such as the time zone, the results differ.'
    },
    words: [
      ['SSR', 'The server draws the page as HTML.'], ['Hydration', 'React connects itself with this HTML in the browser.'], ['Mismatch', 'Server and browser have drawn something different.'], ['First client render', 'The first drawing in the browser. It is the one that is compared.'], ['Suspense', 'A border. An error only affects what lies inside.'], ['Time zone', 'Decides which hour and which day it is.'], ['UTC', 'The time zone in which servers usually run.'], ['Locale', 'Language and country, such as `en-IN`.'], ['CDN', 'Keeps finished pages near the visitors.'], ['suppressHydrationWarning', 'Says: a difference is all right here.']
    ],
    big: [
      { figure: 'twice' },
      { ordered: ['What is compared, and what happens then?', 'Why do you not see it yourself?', 'Group the reports.', 'Reproduce it.', 'The right repair for each cause.', 'Prevent the next one.'] }
    ],
    lesson: [
      {
        title: 'What is compared?',
        body: [
          { word: ['SSR', 'The server runs your components and sends finished HTML. So the visitor sees something quickly.'] },
          { word: ['Hydration', 'Then the browser loads the JavaScript. React draws **the same thing once more** and compares: does it fit the HTML that is already there? Then it only attaches the listeners.'] },
          { word: ['First client render', 'Only this very first drawing is compared. Whatever changes afterwards is allowed.'] },
          { word: ['Mismatch', 'If something is different, React throws away the HTML of this part and builds it again.'] },
          { word: ['Suspense', 'How large the part is, is decided by the nearest `Suspense` border. Without one it is the whole page. The visitor sees a flicker and waits longer.'] },
          { think: { q: 'React repairs it by itself. So can you leave it?', a: 'No. The whole advantage of the server is lost, and the page flickers. And often there is a real mistake behind it, such as a wrong date.' } }
        ]
      },
      {
        title: 'What does React check, and what not?',
        body: [
          'React does not compare two pages letter by letter. While drawing for the first time, it goes through the existing elements like a list and asks at each one: is this what I expect?',
          { table: { title: 'What happens at a difference?', head: ['Difference', 'What does React do?'], rows: [
            ['another text', 'reports an error and builds this part again'],
            ['another element (`<div>` in place of `<p>`)', 'the same'],
            ['an attribute such as `className` or `style`', '**only a warning while developing. It is not repaired.**'],
            ['one more element from an extension in `<head>` or `<body>`', 'is skipped since React 19']
          ] } },
          'The third row is treacherous. If the server writes `class="light"` and the browser expects `class="dark"`, the old class **stays**. In the finished version there is no message. The page simply looks wrong until this value changes the next time.',
          { play: { id: 'walk', title: 'Try it: compare like React', task: 'Exchange the two entries in `server`. How many parts are reported now?', js: "const server = [{ tag: 'h1', cls: 'title light', text: 'Orders' }, { tag: 'time', cls: '', text: '27 Dec' }];\nconst client = [{ tag: 'h1', cls: 'title dark', text: 'Orders' }, { tag: 'time', cls: '', text: '28 Dec' }];\n\nclient.forEach((want, i) => {\n  const have = server[i];\n  if (have.tag !== want.tag || have.text !== want.text) {\n    console.log(want.tag, '-> build again:', have.text, '/', want.text);\n  } else if (have.cls !== want.cls) {\n    console.log(want.tag, '-> class stays \"' + have.cls + '\", nobody says anything');\n  }\n});" } },
          'Why does React not simply check everything? It would cost time on every page, for a mistake that should not exist. Attributes are the largest part of the HTML, so it leaves them out.',
          { think: { q: 'A visitor sees the light design although "dark" is stored. There is no error in the reports. What do you suspect?', a: 'A class that was different at the hydration. React has kept the one from the server. Set the class before drawing, with a small script in the head, or read it from a cookie on the server.' } }
        ]
      },
      {
        title: 'Why do you not see it yourself?',
        body: [
          'On your computer server and browser are **the same machine**: the same clock, the same time zone, the same language. So the same always comes out.',
          { word: ['UTC', 'In live operation the server stands somewhere else and mostly runs in UTC. That is world time, 5½ hours behind India.'] },
          { word: ['Time zone', 'So for an order in the late evening, two different days come out:'] },
          { play: { id: 'zone', title: 'Try it: which day is it?', js: "const show = (time, timeZone) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone }).format(new Date(time));\n\nfor (const time of ['2027-03-05T10:00:00Z', '2027-03-05T20:00:00Z']) {\n  const server = show(time, 'UTC'), browser = show(time, 'Asia/Kolkata');\n  console.log('server: ', server, '| browser:', browser);\n}", task: 'Show only the day, without the time. For which of the two do server and browser then agree?' } },
          'If only the day is shown, there is a difference only for orders after 18:30 UTC. That is why it concerns few people and only at certain hours.',
          { think: { q: 'So what does "only some, only in the evening" tell you?', a: 'Think of time zones first. The pattern in the reports is the best clue there is.' } }
        ]
      },
      {
        title: 'Group the reports',
        body: [
          'So do not read the code first, but the reports. What do the affected people have in common?',
          { table: { title: 'Pattern and suspicion', head: ['Pattern', 'Suspicion'], rows: [
            ['certain countries, certain hours', 'time zone'],
            ['certain languages', 'numbers, dates, sorting'],
            ['only signed-in people', '`localStorage`, cookie, theme'],
            ['one browser, many different places', 'an extension changes the page'],
            ['suddenly many, all with the same page', 'the CDN delivers a foreign page']
          ] } },
          { play: { id: 'group', title: 'Try it: find the pattern', js: "const reports = [\n  { country: 'IN', hour: 19 }, { country: 'IN', hour: 20 }, { country: 'IN', hour: 22 }, { country: 'IN', hour: 21 },\n  { country: 'JP', hour: 16 }, { country: 'JP', hour: 23 }, { country: 'GB', hour: 23 },\n];\nconst offset = { IN: 5.5, JP: 9, GB: 0 };      // hours ahead of UTC\n\nfor (const r of reports) {\n  const otherDay = r.hour + offset[r.country] >= 24;\n  console.log(r.country, r.hour + ':00 UTC', otherDay ? 'already the next day there' : 'the same day: another cause!');\n}", task: 'One report does not fit. What would you look at in this case?' } },
          { think: { q: 'How does the hour get into the report?', a: 'Send along the time and `Intl.DateTimeFormat().resolvedOptions().timeZone`. In Next.js you get the error itself through `onRecoverableError` or your monitoring tool.' } }
        ]
      },
      {
        title: 'Reproduce it',
        body: [
          'Now make the two machines different on purpose. Change only **one** thing at a time:',
          { code: { label: 'terminal', lang: 'text', src: "npm run build\nTZ=UTC npm start                 the server now runs in UTC" } },
          { lines: { title: 'date.spec.js (Playwright)', lang: 'js', rows: [
            ['test.use({ timezoneId: \'Asia/Kolkata\', locale: \'en-IN\' });', 'The test browser pretends to be in India. The server runs in UTC, so the dates can differ.'],
            ['test(\'no hydration error for late orders\', async ({ page }) => {', 'This test looks for the hydration error.'],
            ['  const errors = [];', 'A list for everything that goes wrong.'],
            ['  page.on(\'console\', m => { if (m.type() === \'error\') errors.push(m.text()); });', 'Collect error messages from the console.'],
            ['  page.on(\'pageerror\', e => errors.push(e.message));', 'And errors that nobody caught.'],
            ['  await page.goto(\'/orders/late\');', 'An order from 8 PM in UTC. In India it is already the next day.'],
            ['  await page.getByRole(\'heading\').waitFor();', 'Wait until the page is there.'],
            ['  expect(errors.filter(t => /hydrat|418|425/i.test(t))).toEqual([]);', 'Keep only messages about hydration, also in their short form with a number. There must be none.'],
            ['});', '']
          ] } },
          'In the finished version React shows only a number, for example "Minified React error #418". With the development version you get the full text and the place.',
          { think: { q: 'Why is `npm run dev` with another time zone in the browser enough for searching?', a: 'It is, and you even get the better message. Only for checking the cache and the finished build do you need the real build.' } }
        ]
      },
      {
        title: 'Find the place from a report',
        body: [
          'In the finished version the message has only a number: `Minified React error #418`. The text behind it is on the page `react.dev/errors/418`. The important numbers:',
          { table: { title: 'The numbers', head: ['Number', 'Meaning'], rows: [
            ['418', 'the HTML from the server did not fit'],
            ['423', 'an error during the hydration, the whole page was drawn again in the browser'],
            ['425', 'older React: the text did not fit']
          ] } },
          'But **which** component? For this you need two things in your report. First the stack of components, which React hands over:',
          { lines: { title: 'Report it', lang: 'js', rows: [
            ['hydrateRoot(document, <App />, {', 'In Next.js the framework makes this call. Your monitoring tool hooks in there.'],
            ['  onRecoverableError(error, info) {', 'React has helped itself. This is exactly our case.'],
            ['    report({', 'Your own function.'],
            ['      message: error.message,', 'The number.'],
            ['      where: info.componentStack,', 'The way through the components: `at OrderDate at OrderList`.'],
            ['      zone: Intl.DateTimeFormat().resolvedOptions().timeZone,', 'The time zone of the visitor.'],
            ['      language: navigator.language,', 'And the language.'],
            ['      hour: new Date().getUTCHours()', 'And the hour, for grouping.'],
            ['    });', 'Send it.'],
            ['  }', 'The end.'],
            ['});', 'The end.']
          ] } },
          'In the finished code the names are shortened to `a` and `b`. So upload the **source maps** to your monitoring tool. It then translates them back. Do not make them public on the server, or everybody can read your code.',
          { think: { q: 'The stack names a component from a library, for example a date field. What do you do?', a: 'Look for a setting for the start value or the time zone. If there is none, draw this component only after hydration, with a placeholder of the same size.' } }
        ]
      },
      {
        title: 'The right repair',
        body: [
          { word: ['Locale', 'Decide first: which value is the **right** one? From this follows the repair.'] },
          { ordered: ['**One zone for all.** Shop in India, all times in Indian time: write `timeZone: \'Asia/Kolkata\'` and the language explicitly. The simplest, if it fits.', '**The zone of the visitor, from the server.** Remember it in a cookie, and let the server use it.', '**First neutral, then right.** Draw UTC or nothing at first, and change after hydration.'] },
          'For the third one there is a clean way in React:',
          { code: { label: 'OrderDate.jsx', lang: 'jsx', src: "'use client';\nimport { useSyncExternalStore } from 'react';\n\nconst nothing = () => () => {};\nexport const useHydrated = () => useSyncExternalStore(nothing, () => true, () => false);\n\nexport function OrderDate({ time }) {\n  const hydrated = useHydrated();\n  const timeZone = hydrated ? undefined : 'UTC';          // undefined: the zone of the visitor\n  const text = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone }).format(new Date(time));\n  return <time dateTime={time}>{text}</time>;\n}" } },
          { lines: { title: 'What does useSyncExternalStore do here?', lang: 'jsx', rows: [
            ['() => false', 'The value on the server, **and** for the first drawing in the browser. So both fit.'],
            ['() => true', 'The value afterwards. React draws once more, quite normally.']
          ] } },
          { stepper: 'repair' },
          { demo: 0 },
          { think: { q: 'What is wrong with `typeof window !== \'undefined\' ? local : utc`?', a: 'On the server it gives one thing, in the first drawing in the browser at once the other. That is exactly the mismatch.' } }
        ]
      },
      {
        title: 'Hiding, and preventing',
        body: [
          { word: ['suppressHydrationWarning', 'Switches off the check for **one** element. React then keeps the text of the server, even if it is wrong. All right for a clock that is updated anyway. Not all right for the date of an order.'] },
          { word: ['CDN', 'And one more special case: a cache delivers the page of another visitor, for example with another language. Then the code is right, but the **page** is the wrong one. Look at whether language or cookie belong to the key of the cache.'] },
          'So that it does not come back, three things:',
          { ordered: ['A helper `formatDate(time, timeZone)` that **demands** the zone, and a lint rule against `toLocaleString()` without arguments.', 'The browser test in another time zone, as above.', 'An alarm if the number of hydration errors of a page rises.'] },
          { demo: 1 },
          { think: { q: 'After the repair there are no more errors in the first two hours. Finished?', a: 'Wait a whole day. The mistake only occurs in the evening. Compare the same countries at the same hours.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Wrong HTML', body: [
        'A `<div>` in a `<p>` is not allowed. The browser rearranges it while reading, and React finds something else than expected. This happens with everybody, always.'
      ] },
      { title: 'Browser extensions', body: [
        'They add attributes or elements, for example password managers. React 19 ignores unknown things in `<head>` and `<body>`. The rest you cannot repair, only sort out of the reports.'
      ] },
      { title: 'The dark theme', body: [
        'It lies in `localStorage`, and the server does not know it. Remember it in a cookie, or set the class with a tiny script in the head, before anything is drawn.'
      ] },
      { title: '`Math.random()` and ids', body: [
        'Both sides roll different numbers. For ids there is `useId`, which gives the same on both sides.'
      ] }
    ],
    walk: [
      'The most frequent causes, each with its repair:',
      { table: { title: 'Cause and repair', head: ['In the component', 'Better'], rows: [
        ['`new Date().toLocaleString()`', 'fixed zone and language, or after hydration'],
        ['`Math.random()`, `Date.now()`', '`useId`, or hand over the value from the server'],
        ['`localStorage.getItem(…)`', 'cookie, or after hydration'],
        ['`window.innerWidth < 600 ? …`', 'CSS with media queries'],
        ['`<p><div>…</div></p>`', 'correct HTML']
      ] } },
      { play: { id: 'model', title: 'A small model of hydration', js: "// one component, two surroundings\nconst surroundings = {\n  server: { zone: 'UTC', hydrated: false },\n  first: { zone: 'Asia/Kolkata', hydrated: false },     // first drawing in the browser\n  after: { zone: 'Asia/Kolkata', hydrated: true },\n};\nconst day = (time, timeZone) => new Date(time).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone });\n\nconst components = {\n  careless: (time, s) => day(time, s.zone),\n  fixed: time => day(time, 'Asia/Kolkata'),\n  twoSteps: (time, s) => day(time, s.hydrated ? s.zone : 'UTC'),\n};\n\nconst late = '2027-03-05T20:00:00Z';\nfor (const [name, draw] of Object.entries(components)) {\n  const [server, first, after] = Object.values(surroundings).map(s => draw(late, s));\n  console.log(name.padEnd(9), 'server', server, '| first', first, server === first ? 'fits' : 'MISMATCH', '| then', after);\n}", task: 'Which of the three shows the right day in the end, and which one flickers for a moment?' } },
      { lines: { title: 'How to choose', lang: 'text', rows: [
        ['fixed', 'If one zone is right for all. No flicker, no additional drawing.'],
        ['twoSteps', 'If each visitor should see their own time. For a moment UTC is shown.'],
        ['cookie', 'The same result without a flicker, from the second visit on.']
      ] } }
    ],
    mistakes: [
      { wrong: '"Only in live operation, so the build is broken."', right: 'The code is the same. The **surroundings** are different.' },
      { wrong: '`typeof window` in the drawing.', right: '`useSyncExternalStore`, or an effect afterwards.' },
      { wrong: '`suppressHydrationWarning` on the whole page.', right: 'Only on one element, and only if a wrong value does no harm.' },
      { wrong: 'Switching off SSR for the page.', right: 'Repair the one input.' },
      { wrong: '"Quiet for two hours, so repaired."', right: 'Wait for a whole day.' },
      { wrong: 'Expecting an error report for a wrong `className` after hydration.', right: 'React keeps the class from the server without a message in the finished version. Compare both yourself in a test.' }
    ],
    say: [
      'Hydration means: React renders in the browser once more and attaches itself to the HTML from the server. The first client render must match.',
      'If only some people see a mistake, I look for something that is different with them: time zone, language, stored data, extensions, or a wrong page from the cache. So I group the reports first.',
      'I reproduce it with a server in UTC and a browser in another zone.',
      'Then I repair the input: fixed zone, zone from a cookie, or first neutral and right after hydration. I hide the warning only where a difference does no harm.'
    ],
    follow: [
      ['Does the zone in a cookie disturb caching?', 'Yes, the page then depends on the visitor. For a page that is the same for all, I therefore prefer the way after hydration.'],
      ['When do you switch off SSR for a component?', 'If it cannot run on the server at all, such as a map. With `dynamic(…, { ssr: false })` and a placeholder of the same size.'],
      ['How do you limit the damage at once?', 'With a `Suspense` around the affected component. Then only this small part is built again and not the whole page.'],
      ['Which error number belongs to it?', 'In the finished version for example 418. React links to a page with the full text.'],
      ['Does React repair a different attribute at the hydration?', 'No. It only warns while developing. The attribute from the server stays until the value changes. Texts and elements are built again.']
    ],
    quiz: [
      ['What does React compare?', 'The HTML from the server with the first drawing in the browser.'],
      ['Why do you not see it on your own computer?', 'Server and browser are the same machine there.'],
      ['What suggests "only in the evening"?', 'The time zone.'],
      ['Why does `typeof window` not help?', 'It gives different results on both sides.'],
      ['When is `suppressHydrationWarning` all right?', 'If the value of the server may remain.'],
      ['How do you test it?', 'Server in UTC, browser in another time zone.'],
      ['What does React error 418 mean?', 'The HTML from the server did not fit the first drawing in the browser.']
    ],
    takeaways: [
      'One component, two surroundings.',
      'Only the first drawing must fit.',
      'Look for the pattern in the reports.',
      'Make the input the same, or change it afterwards.',
      'Test in another time zone.'
    ],
    figures: [
      {
        id: 'twice', viewBox: '0 0 360 190', title: 'The same component, twice',
        desc: 'Server in UTC draws 5 Mar. Browser in Kolkata draws 6 Mar. Comparison: mismatch, built again.',
        caption: 'The code is the same. The clock on the wall is another one.',
        svg: `${B(110, 6, 140, 40, 'f-grey', '20:00 UTC')}${A('M140 46 L96 72')}${A('M220 46 L264 72')}${B(10, 76, 150, 50, 'f-blue', '5 Mar', 'server: UTC')}${B(200, 76, 150, 50, 'f-yellow', '6 Mar', 'browser: Kolkata')}${A('M96 126 L140 146')}${A('M264 126 L220 146')}${B(110, 148, 140, 36, 'f-red', 'mismatch')}`
      }
    ],
    steppers: [
      {
        id: 'repair', viewBox: '0 0 360 160', title: 'First neutral, then right',
        desc: 'Server: 5 Mar UTC. First drawing in the browser: also 5 Mar UTC, fits. After hydration: 6 Mar local.',
        svg: frames([[1, 'The server draws with UTC, because it does not know the visitor.'], [2, 'The first drawing in the browser also uses UTC. Both fit.'], [3, 'Now React has taken over. It draws once more, with the zone of the visitor.']].map(([n, t]) => [t, `${B(6, 40, 104, 54, 'f-blue', '5 Mar', 'server')}${n > 1 ? A('M110 67 H124') + B(128, 40, 104, 54, 'f-green', '5 Mar', 'first drawing') + T(118, 28, 'fits', 'd-dim d-small d-mid') : ''}${n > 2 ? A('M232 67 H246') + B(250, 40, 104, 54, 'f-yellow', '6 Mar', 'afterwards') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Do both draw the same?',
        intro: 'Choose what stands in the component, and where the visitor lives.',
        markup: `<div class="demo-controls"><label>Component shows <select class="ds-c"><option value="0">day, without a zone</option><option value="1">day, zone Asia/Kolkata</option><option value="2">day, UTC first, local afterwards</option><option value="3">a random number</option></select></label><label>Visitor in <select class="ds-z"><option value="Asia/Kolkata">Pune</option><option value="Europe/London">London</option><option value="America/New_York">New York</option></select></label><label>Order at (hour UTC) <input type="range" class="ds-h" min="0" max="23" value="20"></label></div><div class="demo-stage"><p>Server: <b class="ds-s"></b></p><p>Browser, first drawing: <b class="ds-b"></b></p></div><p class="demo-readout ds-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const c = +$('.ds-c').value, z = $('.ds-z').value, h = +$('.ds-h').value; const d = zone => new Date(Date.UTC(2027, 0, 15, h)).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: zone }); const s = [d('UTC'), d('Asia/Kolkata'), d('UTC'), '0.417'][c], b = [d(z), d('Asia/Kolkata'), d('UTC'), '0.862'][c]; G.put($('.ds-s'), s); G.put($('.ds-b'), b); G.put($('.ds-r'), (s === b ? 'They fit at ' : 'Mismatch at ') + h + ':00 UTC. ' + (c === 2 ? 'Afterwards ' + d(z) + ' is shown.' : c === 0 && s === b ? 'Only by chance: try another hour.' : c === 3 ? 'With everybody, always.' : '')); }
          for (const e of root.querySelectorAll('select, input')) e.addEventListener('input', draw); draw();
        },
        read: 'With the first component, look for the hour at which Pune tips over, and then New York.'
      },
      {
        title: 'What is the cause?',
        intro: 'Read the pattern in the reports.',
        markup: `<div class="demo-stage"><b class="wp-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Time zone</button><button type="button" data-a="1">Stored data</button><button type="button" data-a="2">Cache</button><button type="button" data-a="3">Wrong HTML</button><button type="button" class="wp-n">Next</button></div><p class="demo-readout wp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['Time zone', 'Stored data', 'Cache', 'Wrong HTML']; const Q = [['With everybody, on every visit, also on your computer', 3, 'For example a div in a p.'], ['Only people who have chosen the dark theme', 1, 'The server cannot read localStorage.'], ['Only from India, only after 18:30 UTC', 0, 'There it is already the next day.'], ['German visitors sometimes see an English page', 2, 'The language is missing in the key of the cache.'], ['Only from the second visit on', 1, 'The first visit has stored something that changes the drawing.']]; let at = 0;
          function draw() { G.put($('.wp-q'), Q[at][0]); G.put($('.wp-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wp-r'), (+b.dataset.a === a ? 'Right. ' : N[a] + '. ') + w); });
          $('.wp-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Each pattern points to one single suspicion. That saves hours of reading code.'
      }
    ],
    prereqs: [['react-basics', 'components, state and effects'], ['rendering-modes', 'what the server draws and when'], ['useeffect-deps-cleanup', 'effects run only in the browser']],
    related: ['zustand-cross-user-ssr-leak', 'use-client-bundle-bloat', 'app-router-rendering', 'dates-time-zones', 'cdn-cache-key'],
    staff: [
      'Remove hidden inputs for good: one `formatDate` helper that requires a locale and a time zone, plus a lint rule against `toLocaleString()` in components.',
      'Count recoverable hydration errors per route and release, and alert on a jump after a deploy.',
      'Decide locale, currency and experiment group once on the server, and pass the result down.',
      'Design the page and its cache together: personal HTML stays out of shared caches, and varied HTML needs the right cache key.'
    ],
    sources: [
      ['React Docs: hydrateRoot', 'https://react.dev/reference/react-dom/client/hydrateRoot'],
      ['React Docs: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore'],
      ['React Blog: React 19 (hydration error diffs)', 'https://react.dev/blog/2024/12/05/react-19'],
      ['Next.js Docs: Text content does not match server-rendered HTML', 'https://nextjs.org/docs/messages/react-hydration-error']
    ],
    portal: {
      good: ['React compares the server HTML with the **first** drawing in the browser and rebuilds up to the nearest Suspense border if they differ. "Only some users" points to time zone, locale, stored data, extensions, or a wrong page from the cache.', 'Group the reports, reproduce with `TZ=UTC` and another browser zone, then make the input explicit (zone, locale), send it in a cookie, or switch after hydration. `typeof window` in the drawing causes the mismatch. `suppressHydrationWarning` only for one harmless element.'],
      code: { lang: 'jsx', tags: ['react', 'ssr', 'hydration'], src: "const nothing = () => () => {};\n// false on the server and in the first drawing, true afterwards\nexport const useHydrated = () => useSyncExternalStore(nothing, () => true, () => false);\n\nexport function OrderDate({ time }) {\n  const timeZone = useHydrated() ? undefined : 'UTC';         // undefined: zone of the visitor\n  const text = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone }).format(new Date(time));\n  return <time dateTime={time}>{text}</time>;\n}" }
    }
  });
})();
