(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('react-lazy-code-splitting', {
    schema: 3,
    id: 'react-lazy-code-splitting',
    track: 'react',
    order: 20,
    level: 'Medium',
    title: 'Route-level code splitting with React.lazy: loading states, prefetch and chunk errors',
    concepts: ['react', 'performance', 'bundlers', 'routing'],
    verified: '2026-12-29',
    goal: 'After this guide you can split an app into parts that are loaded only when needed, without spinners flashing and without errors after a release.',
    ask: ['Why do you first split by **pages**?', 'Why must `lazy()` stand at the **top of the file** and never in a component?', 'What do you do if a file no longer exists after a **new release**?', 'How do pages open **at once** all the same?'],
    plain: 'Why should someone who only wants to log in download the code of the whole app?',
    start: {
      know: 'You know `import`, and that a bundler joins all files into one. You have seen `<Suspense>`.',
      need: 'The code of an app grows with every feature. We cut it into pieces, and load each piece only at the moment in which someone needs it.'
    },
    words: [
      ['Bundle', 'The joined code of the app.'], ['Chunk', 'One piece of the split code, a file of its own.'], ['Code splitting', 'Cutting the bundle into chunks.'], ['Dynamic import', '`import(\'./x.js\')` as a function. It loads when it is called.'], ['React.lazy', 'Makes a component out of a dynamic import.'], ['Prefetch', 'Load before the click.'], ['Transition', 'A change that may wait, so the old page stays visible.'], ['Chunk error', 'A chunk could not be loaded.']
    ],
    big: [
      { figure: 'split' },
      { code: { label: 'the smallest example', lang: 'jsx', src: "import { lazy, Suspense } from 'react';\n\nconst Statistics = lazy(() => import('./Statistics.jsx'));\n\n<Suspense fallback={<p>Loading…</p>}>\n  <Statistics />\n</Suspense>" } },
      'Two changes: `import` became a function, and `<Suspense>` shows something while the file is on its way.'
    ],
    lesson: [
      {
        title: 'Two kinds of import',
        body: [
          { word: ['Bundle', 'With `import X from \'./x.js\'` at the top, the file always comes along, whether it is needed or not.'] },
          { word: ['Dynamic import', '`import(\'./x.js\')` with brackets is a call. It gives a promise and loads only now.'] },
          { word: ['Chunk', 'When the bundler sees such a call, it automatically creates a separate file.'] },
          { play: { id: 'dyn', title: 'Try it: load only once, and only when needed', wait: 300, js: "const loadStatistics = (() => {\n  let promise;\n  return () => promise ??= new Promise(done => {\n    console.log('…the file is being downloaded');\n    setTimeout(() => done({ default: () => 'Statistics page' }), 50);\n  });\n})();\n\nasync function main() {\n  console.log('app started');\n  const first = await loadStatistics();\n  console.log(first.default());\n  const second = await loadStatistics();\n  console.log('second time:', second.default());\n}\nmain();", task: 'The real `import()` behaves exactly like this: how often is the file downloaded?' } },
          { think: { q: 'Why does the component stand under `default`?', a: '`import()` gives all exports of the file. `export default` is found under `default`. `lazy` expects exactly this.' } }
        ]
      },
      {
        title: 'Where do you cut?',
        body: [
          { word: ['Code splitting', 'Good places are those where the user expects a short wait anyway.'] },
          { ordered: ['**Pages.** A change of page. This brings the most, with the least work.', '**Heavy things behind a click:** an editor, a map, a chart library.', '**Rare things:** the admin area, the export.'] },
          'Do **not** cut the start page. The browser would first load the main file and run it, and only then discover that it needs another one.',
          'And do not cut tiny components. Each chunk is a request of its own, with its own waiting.',
          { demo: 0 },
          { think: { q: 'How do you find out what makes your bundle so big?', a: 'With a bundle analyser, for example `vite-bundle-visualizer`. It draws a box for each package. Often one single library makes up half.' } }
        ]
      },
      {
        title: 'What does a cut bring? Calculate it',
        body: [
          'Before you cut, estimate. Two things cost time: **downloading** the bytes, and **running** them. The second one is often forgotten. Every kilobyte of JavaScript must be read and translated by the browser, on the processor of the visitor.',
          { play: { id: 'cost', title: 'Try it: how long does the start take?', task: 'Take out the chart library (180 KB) into a chunk of its own. What does the slow phone gain?', js: "const kb = 520;                         // compressed size of the main file\n\nconst devices = [\n  { name: 'laptop, WLAN     ', mbit: 50, msPerKb: 0.3, trip: 20 },\n  { name: 'phone, 4G        ', mbit: 9, msPerKb: 1.0, trip: 80 },\n  { name: 'cheap phone, 3G  ', mbit: 1.6, msPerKb: 3.0, trip: 300 },\n];\n\nfor (const d of devices) {\n  const load = d.trip + kb * 8 / (d.mbit * 1000) * 1000;\n  const run = kb * d.msPerKb;\n  console.log(d.name, 'load', Math.round(load), 'ms + run', Math.round(run), 'ms =', ((load + run) / 1000).toFixed(1), 's');\n}" } },
          'The numbers are rough, but the picture is right: on your laptop you notice nothing, and on a cheap phone it is several seconds. So never judge by your own computer.',
          'The other side of the calculation: anyone who opens the page with the chart has to wait for **one more trip**. It is worth it if many people never see the chart. If nearly everybody opens it, you have only moved the wait.',
          { table: { title: 'Worth it?', head: ['Part', 'Size', 'Who needs it?', 'Cut?'], rows: [
            ['Chart library', '180 KB', '1 of 20', '**Yes**'],
            ['Text editor', '250 KB', 'only when editing', '**Yes**'],
            ['A button', '1 KB', 'everybody', 'No. The request costs more than the button.'],
            ['Menu at the top', '15 KB', 'everybody, at once', 'No']
          ] } },
          { think: { q: 'A colleague makes 60 chunks out of 60 small components. What do you see in the Network tab?', a: 'A staircase of requests. Each chunk needs a trip, and some only learn from the previous one which file comes next. Small files also compress worse than one large one.' } }
        ]
      },
      {
        title: 'lazy only at the top of the file',
        body: [
          { word: ['React.lazy', 'It gives a component. If you call it **inside** another component, a new one is created at every render.'] },
          { lines: { title: 'wrong and right', lang: 'jsx', rows: [
            ['// wrong', ''],
            ['function App() {', 'The component runs again at each render.'],
            ['  const Statistics = lazy(() => import(\'./Statistics.jsx\'));', 'So each render makes a **new** lazy component.'],
            ['  return <Statistics />;', 'React sees another type each time and builds everything from the beginning.'],
            ['}', ''],
            ['// right', ''],
            ['const Statistics = lazy(() => import(\'./Statistics.jsx\'));', 'Once, when the file is loaded.'],
            ['function App() {', 'Now the component only uses it.'],
            ['  return <Statistics />;', 'The type stays the same, and so does the state inside.'],
            ['}', '']
          ] } },
          'For React a new component type means: throw away the old one, with all its state, and start from the beginning. Typed text disappears, and the spinner flashes at every render.',
          { think: { q: 'Your file exports `export function Statistics()` without `default`. What do you do?', a: 'Turn it round: `lazy(() => import(\'./Statistics.jsx\').then(m => ({ default: m.Statistics })))`.' } }
        ]
      },
      {
        title: 'No flashing spinner',
        body: [
          'At a click on a new page, Suspense would remove the old page at once and show a spinner. If the file comes after 80 ms, the page flashes. This looks slower than it is.',
          { word: ['Transition', '`startTransition` tells React: "This change may wait." The old page stays until the new one is ready.'] },
          { code: { label: 'the old page stays', lang: 'jsx', src: "const [isPending, startTransition] = useTransition();\n\nfunction go(next) {\n  startTransition(() => setPage(next));\n}\n\n<nav aria-busy={isPending}>…</nav>" } },
          'With `isPending` you can show a thin bar at the top. React Router and Next.js already do this by themselves.',
          { word: ['Prefetch', 'Even better: begin **before** the click. Between hovering over a link and clicking there are often 200 ms.'] },
          { lines: { title: 'Load on hovering', lang: 'jsx', rows: [
            ["const loadStatistics = () => import('./Statistics.jsx');", 'The function has a name of its own.'],
            ['const Statistics = lazy(loadStatistics);', 'The component, made from this function.'],
            ['<a onPointerEnter={loadStatistics}', 'The mouse is coming.'],
            ['   onFocus={loadStatistics} …>', 'The same for the keyboard.']
          ] } },
          { stepper: 'time' },
          { think: { q: 'What happens at the second call of `loadStatistics`?', a: 'Nothing new. The browser remembers modules. You get the same promise.' } }
        ]
      },
      {
        title: 'After a release: the file is gone',
        body: [
          'Your chunks are called `Statistics-a1b2.js`. The letters come from the content. After a release the file is called `Statistics-c3d4.js`.',
          { word: ['Chunk error', 'Someone has had the tab open since yesterday. Their old main file asks for `a1b2`, which no longer exists. Error: `Failed to fetch dynamically imported module`.'] },
          { ordered: ['**Keep old files** on the server for a few days. Then hardly anybody notices.', 'Send the **HTML** with `Cache-Control: no-cache`, so that it always knows the newest names.', 'If it happens all the same: **reload the page once**. The new HTML knows the new names.'] },
          '"Once" is important. If the server is really broken, a page that always reloads would never stop. So remember it in `sessionStorage`.',
          { demo: 1 },
          { think: { q: 'Why does a simple "Try again" button not help here?', a: '`lazy` remembers the failed attempt. And the old file does not come back. Only new HTML helps.' } }
        ]
      },
      {
        title: 'Look at the whole picture',
        body: [
          'Each lazy page needs three things around it: `<Suspense>` for the waiting, an error boundary for the failing, and a transition for the change.',
          { code: { label: 'around all pages', lang: 'jsx', src: "<ErrorBoundary key={path}>\n  <Suspense fallback={<PageSkeleton />}>\n    <Page />\n  </Suspense>\n</ErrorBoundary>" } },
          'And **measure**: is the main file smaller? Is LCP better with real users? How many chunk errors are there after a release? A limit in the CI ("main file at most 170 KB") prevents it from quietly growing again.',
          { think: { q: 'The main file is 60 % smaller, but LCP has not changed. How can that be?', a: 'Perhaps the script was not the bottleneck, but a large picture or a slow server. First measure what really delays it.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Avoid a chain', body: [
        'If the lazy page itself loads another lazy component, and this one then loads data, three waits follow one after the other. Start loading the data together with the code, for example in the loader of the router.'
      ] },
      { title: 'Shared libraries', body: [
        'If two pages use the same chart library, the bundler makes a common chunk out of it by itself. It is then loaded only once.'
      ] },
      { title: 'With server rendering', body: [
        '`lazy` with Suspense also works on the server. In Next.js, each page is split automatically. For components that need `window`, there is `next/dynamic` with `ssr: false`.'
      ] },
      { title: 'Preloading everything?', body: [
        'After the start, when the browser has nothing to do, you can load the most important pages with `requestIdleCallback`. Not all of them, or you waste the data volume of your users.'
      ] }
    ],
    walk: [
      'A small app with two pages. The loader function reloads once if a chunk is missing:',
      { code: { label: 'lazyPage.jsx', lang: 'jsx', src: "function loadOnce(load, reload = () => window.location.reload()) {\n  return async () => {\n    try {\n      const module = await load();\n      sessionStorage.removeItem('reloaded');\n      return module;\n    } catch (error) {\n      if (sessionStorage.getItem('reloaded')) throw error;\n      sessionStorage.setItem('reloaded', 'yes');\n      reload();\n      return new Promise(() => {});\n    }\n  };\n}", notes: [
        '**It worked:** remove the note, so that the next release may reload once again.',
        '**Second failure:** throw the error. The error boundary shows a message.',
        '**`new Promise(() => {})`** never ends. So Suspense keeps waiting until the page has reloaded, and no error flashes.'
      ] } },
      { code: { label: 'App.jsx', lang: 'jsx', src: "function createApp({ loadStatistics, Home }) {\n  const Statistics = lazy(loadStatistics);\n\n  return function App() {\n    const [page, setPage] = useState('home');\n    const [isPending, startPageChange] = useTransition();\n    const go = next => startPageChange(() => setPage(next));\n\n    return (\n      <>\n        <nav aria-busy={isPending}>\n          <button onClick={() => go('home')}>Home</button>\n          <button\n            onClick={() => go('statistics')}\n            onPointerEnter={loadStatistics}\n            onFocus={loadStatistics}\n          >\n            Statistics\n          </button>\n        </nav>\n        <Suspense fallback={<p>Loading…</p>}>\n          {page === 'home' ? <Home /> : <Statistics />}\n        </Suspense>\n      </>\n    );\n  };\n}", notes: [
        '**`createApp`** is here only so that the example can be tested. In your project `lazy` simply stands at the top of the file.',
        '**`Home`** is imported normally, because it is needed at once.'
      ] } }
    ],
    mistakes: [
      { wrong: 'The more chunks, the better.', right: 'Each one is a request with a wait. Split pages and heavy things.' },
      { wrong: 'Making the start page lazy as well.', right: 'Then it needs one step more. Import it normally.' },
      { wrong: '`lazy()` inside a component.', right: 'A new type at every render. The state is lost.' },
      { wrong: 'Reloading at every chunk error.', right: 'At most once. Otherwise there is an endless loop.' },
      { wrong: 'A spinner at every change of page.', right: 'With a transition the old page stays until the new one is ready.' }
    ],
    say: [
      'I start with the pages. There the user expects a short wait, and each page brings a lot of code that others do not need. Then come heavy libraries behind a click. The start page stays in the main file.',
      'I call lazy at the top of the file, because inside a component it would create a new type at every render. Around it I put Suspense and an error boundary.',
      'So that it feels instant, I load on hover and focus, and change the page in a transition. After a release I keep old files for some days, and reload once at most if a chunk is missing.'
    ],
    follow: [
      ['How large should a chunk be?', 'There is no fixed number. Below about 20 KB a chunk of its own is hardly worth it.'],
      ['What is the difference between `prefetch` and `preload`?', '`preload`: I need it now, on this page. `prefetch`: probably for the next page, with low priority.'],
      ['How do you test the chunk error?', 'Block the file in the DevTools (Network, "Block request URL") and click on the page.'],
      ['Does `lazy` also split the CSS?', 'With most bundlers, yes: the CSS that only this page imports lands in a file of its own.']
    ],
    quiz: [
      ['What does `import(\'./x.js\')` return?', 'A promise for the module.'],
      ['Where do you split first?', 'At the pages.'],
      ['Why not call `lazy` in a component?', 'At every render there would be a new type, and the state would be lost.'],
      ['How do you prevent a flashing spinner?', 'With a transition, and by loading earlier.'],
      ['Why is a chunk missing after a release?', 'The file name has changed, and the old tab asks for the old one.'],
      ['How often may you reload automatically?', 'Once.']
    ],
    takeaways: [
      'Split pages and heavy things, not the start page.',
      '`lazy` at the top of the file.',
      'Load at hover and focus, change in a transition.',
      'Keep old chunks for a few days, and reload once at most.',
      'Measure before and after.'
    ],
    figures: [
      {
        id: 'split', viewBox: '0 0 360 200', title: 'One large file or several small ones',
        desc: 'Before: one file with home, statistics, editor and admin. After: main with home is loaded at once, the others only when needed.',
        caption: 'At the start only the green part is loaded.',
        svg: `${T(8, 20, 'before', 'd-bold')}${B(8, 30, 344, 44, 'f-red', 'home + statistics + editor + admin', 'all at the start')}${T(8, 112, 'after', 'd-bold')}${B(8, 122, 92, 52, 'f-green', 'home', 'at once')}${B(108, 122, 86, 52, 'f-grey d-dash', 'statistics', 'later')}${B(202, 122, 70, 52, 'f-grey d-dash', 'editor', 'later')}${B(280, 122, 72, 52, 'f-grey d-dash', 'admin', 'later')}`
      }
    ],
    steppers: [
      {
        id: 'time', viewBox: '0 0 360 150', title: 'Waiting after the click',
        desc: 'Without prefetch the download starts at the click and the user waits 300 ms. With prefetch it starts at hover, 200 ms earlier, so only 100 ms remain.',
        svg: frames([
          ['Without prefetching: the download begins only at the click. The user waits for the whole time.', `${T(8, 30, 'hover', 'd-dim d-small d-text')}${T(130, 30, 'click', 'd-dim d-small d-text')}${L('M12 40 V120')}${L('M132 40 V120')}${B(132, 56, 180, 40, 'f-red', 'download 300 ms')}${T(222, 130, 'the user waits 300 ms', 'd-text d-mid')}`],
          ['With prefetching: the download begins at the hover.', `${T(8, 30, 'hover', 'd-dim d-small d-text')}${T(130, 30, 'click', 'd-dim d-small d-text')}${B(12, 56, 180, 40, 'f-green', 'download 300 ms')}${L('M12 40 V120')}${L('M132 40 V54')}${L('M132 98 V120')}${T(222, 130, 'the user waits 100 ms', 'd-text d-mid')}`],
          ['And with a transition, the old page stays visible in the short rest. It feels instant.', `${B(12, 20, 180, 40, 'f-blue', 'old page', 'still visible')}${B(200, 20, 150, 40, 'f-green', 'new page')}${T(190, 100, 'no spinner in between', 'd-text d-mid')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Split or not?',
        intro: 'Would you put this into a chunk of its own?',
        markup: `<div class="demo-stage"><b class="sp-q"></b></div><div class="demo-controls"><button type="button" data-a="yes">Split</button><button type="button" data-a="no">Leave it in the main file</button><button type="button" class="sp-n">Next</button></div><p class="demo-readout sp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['The settings page', 'yes', 'A page of its own that few people open.'], ['A button with an icon, 1 KB', 'no', 'The request would cost more than it saves.'], ['The start page', 'no', 'It is needed at once.'], ['A text editor with 400 KB behind the button "Edit"', 'yes', 'Heavy and behind a click. A perfect case.'], ['The header that is on every page', 'no', 'Everybody needs it at once.']]; let at = 0;
          function draw() { G.put($('.sp-q'), Q[at][0]); G.put($('.sp-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.sp-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'I would not. ') + Q[at][2]));
          $('.sp-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Two questions: is it large? And is it not needed at once?'
      },
      {
        title: 'A tab from yesterday',
        intro: 'There was a release over night. Now the user clicks on "Statistics".',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="yt-k"> Old files are kept</label><label><input type="checkbox" class="yt-r"> Reload once</label><label><input type="checkbox" class="yt-d"> The server is broken</label><button type="button" class="yt-b">Click on Statistics</button></div><p class="demo-readout yt-o" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          $('.yt-b').addEventListener('click', () => { const k = $('.yt-k').checked, r = $('.yt-r').checked, d = $('.yt-d').checked; G.put($('.yt-o'), d ? (r ? 'Failed, reloaded once, failed again. Now the page shows a message. No endless loop.' : 'Failed. The error boundary shows a message.') : k ? 'The old file still exists. The page opens, and the user notices nothing.' : r ? 'The file is gone. The page reloads once, gets the new names, and works.' : 'The file is gone. The user sees an error until they reload by hand.'); });
          G.put($('.yt-o'), 'Choose the protection and click.');
        },
        read: 'Keeping old files is the best protection. Reloading is the second net.'
      }
    ],
    prereqs: [['error-boundaries-suspense', 'waiting and failing'], ['npm-bundlers', 'what a bundler does'], ['core-web-vitals-lcp-inp-cls', 'why the first load counts']],
    related: ['error-boundaries-suspense', 'lazy-loading-code-splitting', 'use-client-bundle-bloat', 'lighthouse-ci-pipeline', 'vite-dev-works-build-breaks'],
    staff: [
      'State who gains and who pays: kilobytes saved for the many, one more wait for the few.',
      'Look for chains of lazy parts, and start the chunk and its data together at the click.',
      'Plan for two versions at once after each release, in the files and in the API.',
      'Let CI fail when the first load grows, because one careless import undoes the cut.'
    ],
    sources: [
      ['React Docs: lazy', 'https://react.dev/reference/react/lazy'],
      ['React Docs: Suspense, preventing already revealed content from hiding', 'https://react.dev/reference/react/Suspense#preventing-already-revealed-content-from-hiding'],
      ['Vite Docs: Load Error Handling', 'https://vite.dev/guide/build.html#load-error-handling'],
      ['MDN: import()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import']
    ],
    portal: { good: ['Split at pages and heavy libraries, not at the first page. Call `lazy` at the top of the file, load on hover and focus, and switch in a transition.', 'After a release old tabs miss their files: keep these for some days, and reload once at most, guarded by `sessionStorage`.'], code: { lang: 'jsx', tags: ['react', 'performance', 'bundlers'], src: 'const loadStats = () => import(\'./Statistics\');\nconst Statistics = lazy(loadStats); // once, at the top of the file\n// <a onPointerEnter={loadStats} onFocus={loadStats} …>' } },
  });
})();
