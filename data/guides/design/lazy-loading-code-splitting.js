(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('lazy-loading-code-splitting', {
    schema: 3,
    id: 'lazy-loading-code-splitting',
    track: 'design',
    order: 10,
    level: 'Easy',
    title: 'Lazy loading and code splitting: what to defer, and how',
    concepts: ['performance', 'bundling', 'react', 'architecture'],
    verified: '2026-12-29',
    goal: 'After this guide you can decide what a page loads at once and what it loads later, and you can write both in code.',
    ask: ['What do **code splitting** and **lazy loading** mean, and why do they make a page faster?', 'What would you load **later**, and what must come **at once**?', 'What do you show while a part is loading, and when it **never arrives**?', 'How do you **measure** that it was worth it?'],
    plain: 'Your app has 40 pages. Somebody opens only the first one. Why should the browser load the code of all 40?',
    start: {
      know: 'You know `import`, and that a tool such as Vite makes the finished files. You have split React routes. New here is everything else that can wait: pictures, parts of a page, libraries.',
      need: 'JavaScript is expensive **three times**: it must be loaded, read and run. A picture of the same size only has to be loaded and shown. So the most gain is in the JavaScript.'
    },
    words: [
      ['Bundle', 'The finished file into which the tool packs your code.'], ['Chunk', 'One piece, if there are several files.'], ['Code splitting', 'Cutting the bundle into pieces.'], ['Lazy loading', 'Loading something only when it is needed.'], ['Dynamic import', '`import()` as a function: load this module now.'], ['Suspense', 'React shows something else while a part is loading.'], ['Preload', 'Load in advance what will probably come soon.'], ['LCP', 'When the largest visible thing appears.'],
      ['Vendor chunk', 'A file of its own for libraries that rarely change.'],
      ['Side effect of a module', 'Something that happens just because a file is imported.']
    ],
    big: [
      { figure: 'cut' },
      'Two words that belong together: **code splitting** cuts the code into pieces, **lazy loading** fetches a piece only when it is needed.',
      { table: { title: 'At once or later?', head: ['At once', 'Later'], rows: [['Everything in the first visible part', 'Other pages'], ['The largest picture at the top', 'Pictures further down'], ['The main button', 'A window that opens only on a click'], ['', 'Large libraries: charts, editors, PDF']] } }
    ],
    lesson: [
      {
        title: 'Measure first',
        body: [
          { word: ['Bundle', 'Look into the folder `dist` after `npm run build`. Vite prints the sizes.'] },
          'Open DevTools, press Ctrl + Shift + P and type "Coverage". It shows how much of the loaded code has **not** been used. More than half is quite usual.',
          'Write down two numbers before you change anything: the size of the JavaScript at the first visit, and the LCP on a slowed-down phone.',
          { think: { q: 'The bundle is 90 KB. Is code splitting worth it?', a: 'Hardly. Look at large pictures or a slow server first. Splitting pays when there is much to split.' } }
        ]
      },
      {
        title: 'import() as a function',
        body: [
          'You know the normal `import` at the top. It says: I **always** need this.',
          { word: ['Dynamic import', 'This one says: load it **now**, at this moment. It gives a promise.'] },
          { code: { label: 'only on a click', lang: 'js', src: "button.addEventListener('click', async () => {\n  const { makePdf } = await import('./pdf.js');\n  makePdf();\n});", notes: ['At the first click the file is loaded. At the second one it is already there.'] } },
          { word: ['Chunk', 'When Vite sees `import()`, it makes a file of its own out of `pdf.js` and everything that only this module needs.'] },
          { word: ['Code splitting', 'So you do not have to set up anything. The place where you write `import()` is the cut.'] },
          { play: { id: 'once', title: 'Try it: loaded only once', wait: 500, js: "// a pretend import(), so that you can see when it loads\nlet cache;\nfunction load() {\n  if (!cache) {\n    console.log('…loading pdf.js');\n    cache = new Promise(done => setTimeout(() => done({ makePdf: n => 'PDF ' + n }), 100));\n  }\n  return cache;\n}\n\nasync function click(n) {\n  const { makePdf } = await load();\n  console.log(makePdf(n));\n}\n\nasync function main() {\n  await click(1);\n  await click(2);\n}\n\nmain();", task: 'The browser remembers a loaded module in the same way. Call `click(3)` as well. Is it loaded again?' } },
          { think: { q: 'Somewhere else in the app there is a normal `import { makePdf } from \'./pdf.js\'`. What happens?', a: 'Then the module is in the main bundle after all, and the split brings nothing. One normal import is enough to spoil it.' } }
        ]
      },
      {
        title: 'lazy and Suspense in React',
        body: [
          { word: ['Lazy loading', 'For components, React has the function `lazy`.'] },
          { word: ['Suspense', 'It needs a `fallback`: what is shown in the meantime.'] },
          { code: { label: 'a page is loaded later', lang: 'jsx', src: "import { lazy, Suspense } from 'react';\n\nconst Report = lazy(() => import('./Report.jsx'));\n\nfunction App() {\n  const [open, setOpen] = useState(false);\n  return (\n    <>\n      <button onClick={() => setOpen(true)}>Show report</button>\n      {open && (\n        <Suspense fallback={<p>Loading the report…</p>}>\n          <Report />\n        </Suspense>\n      )}\n    </>\n  );\n}", notes: ['**`lazy` stands outside** of the component. Inside, it would be a new component at each render.', '**`Report.jsx` needs a `export default`**.'] } },
          'Next.js splits by page by itself. For single parts there is `dynamic(() => import(…))`.',
          { demo: 0 },
          { think: { q: 'What is the best first place to cut?', a: 'Between the pages (routes). Nobody needs the code of the settings while reading the start page.' } }
        ]
      },
      {
        title: 'CSS and fonts too',
        body: [
          'Code splitting is not only about JavaScript. If `Report.jsx` imports a file `report.css`, Vite also makes a CSS file of its own out of it. It is loaded together with the chunk, and the component waits until it is there. So nothing flashes without a design.',
          'For this, the CSS must be imported **in the component** that needs it. Everything that you import in `main.jsx` goes into the large file at the beginning.',
          'Fonts already load lazily by themselves. The browser reads `@font-face` but only fetches the file when a letter on the page needs it. Two lines make it better still:',
          { lines: { title: 'A font in small pieces', lang: 'css', rows: [
            ['@font-face {', 'Describes one font file.'],
            ["  font-family: 'Inter';", 'Its name in your CSS.'],
            ["  src: url('/inter-latin.woff2') format('woff2');", 'WOFF2 is the smallest format, and all browsers know it.'],
            ['  unicode-range: U+0000-00FF;', 'Only load it if the page contains one of these letters. A second rule can name the file for Hindi.'],
            ['  font-display: swap;', 'Show the text at once in another font, and exchange it later.'],
            ['}', 'The end.']
          ] } },
          'So a visitor who reads only English never loads the file for Hindi. This is code splitting for fonts.',
          'For the one font in your main heading it is the other way round. It is visible at once, so order it early: `<link rel="preload" as="font" type="font/woff2" crossorigin href="/inter-latin.woff2">`.',
          { think: { q: 'Why does a preloaded font sometimes load twice?', a: '`crossorigin` is missing in the `<link>`. Fonts are always fetched in the CORS mode. If the two requests do not match, the browser cannot use the first file.' } }
        ]
      },
      {
        title: 'What must not wait',
        body: [
          { word: ['LCP', 'Good is up to 2.5 seconds.'] },
          'The most frequent mistake: too much is loaded later. If something is visible **at once**, then lazy loading makes it **slower**, because the browser finds it later.',
          { table: { title: 'Pictures', head: ['Where?', 'How?'], rows: [['The large one at the top', '`<img … fetchpriority="high">`, never `loading="lazy"`'], ['Further down', '`<img … loading="lazy" width="400" height="300">`']] } },
          '`width` and `height` keep the space free. Without them, the text jumps down when the picture arrives.',
          { play: { id: 'img', title: 'Try it: space for a picture', height: 150, task: 'The grey box keeps the place. Remove the line with `aspect-ratio`. When the picture came later, the text would jump.', html: "<style>\n  .photo {\n    background: lightgrey;\n    width: 160px;\n    aspect-ratio: 4 / 3;\n  }\n</style>\n\n<div class=\"photo\"></div>\n<p>The text below</p>" } },
          { think: { q: 'You split every small button into a chunk of its own. Is that good?', a: 'No. Each piece is a request, needs a loading state and can fail. Cut only at large things that are seldom used.' } }
        ]
      },
      {
        title: 'The libraries in a file of their own',
        body: [
          'You change one word in your own code. The hash of the main file changes, and every visitor loads all 500 KB again, although 400 KB of it are React and other libraries that have not changed.',
          { word: ['Vendor chunk', '"Vendor" means supplier: code of others. It gets a file of its own. If you change only your code, its name stays, and the browser takes it from the cache.'] },
          { code: { label: 'vite.config.js', lang: 'js', src: "export default {\n  build: {\n    rolldownOptions: {\n      output: {\n        codeSplitting: {\n          groups: [{ name: 'vendor', test: /node_modules\\/(react|react-dom|react-router)\\// }]\n        }\n      }\n    }\n  }\n};", notes: ['**`test`** looks at the path of each file. All that fits goes into the file `vendor`.', 'In older projects you find `rollupOptions` with `manualChunks`. It is the same idea with older names.'] } },
          { play: { id: 'cache', title: 'Try it: what is loaded after a release?', task: 'How much do you save if you release once per month and not each week?', js: "const own = 100, libraries = 400;            // KB\nconst releases = 4;                          // per month, mostly only your own code\nconst libraryUpdates = 1;\n\nconst together = releases * (own + libraries);\nconst split = releases * own + libraryUpdates * libraries;\nconsole.log('one file:     ', together, 'KB per visitor and month');\nconsole.log('vendor chunk: ', split, 'KB per visitor and month');" } },
          'The **first** visit does not become smaller by this. It only helps people who come back. So first remove what nobody needs, and then think about the vendor chunk.',
          'Take only what **every** page needs. If you put the chart library in as well, it is loaded at the start page again, and your splitting was for nothing.',
          'Vite makes shared chunks by itself: if two pages use the same module, it gets a file of its own and is not packed twice.',
          { think: { q: 'Why not one chunk for each library?', a: 'Then there would be many small files. Each one needs a request and compresses worse. Put together what changes together.' } }
        ]
      },
      {
        title: 'Why does unused code stay in?',
        body: [
          'You import one function out of a hundred, and all hundred land in the bundle. The tool can remove unused code, but only if it is **sure** that nothing breaks.',
          { word: ['Side effect of a module', 'Some files do something as soon as they are imported: add a style, change `Array.prototype`, register something on `window`. If the tool left such a file out, the page would break.'] },
          { lines: { title: 'The same import, two files', lang: 'js', rows: [
            ['export const add = (a, b) => a + b;', 'Only a definition. If nobody uses it, it can go.'],
            ["window.version = '1.2';", 'Runs at the import. The tool does not dare to leave this file out.']
          ] } },
          'A library can say in its `package.json`: "none of my files does such a thing". Then the tool may remove whole files that nobody uses:',
          { code: { label: 'package.json of a library', lang: 'json', src: "{\n  \"name\": \"nice-buttons\",\n  \"sideEffects\": [\"**/*.css\"]\n}", notes: ['This says: only the CSS files do something when they are imported. All others may be left out.'] } },
          'If your own shared code has this line and somebody forgets the CSS, all styles are missing in the finished build, although everything looks right during development. So be careful with a plain `false`.',
          'How do you find such cases? Use a tool that draws the content of the bundle as areas, such as `rollup-plugin-visualizer`. A large area that you do not recognise is where you begin.',
          { think: { q: "`import { debounce } from 'lodash'` brings the whole library. Why?", a: 'The old package is not written as ES modules, so the tool cannot see which parts are used. Take `lodash-es`, or import `lodash/debounce` directly.' } }
        ]
      },
      {
        title: 'Not making people wait',
        body: [
          'After a click, the piece is only now loaded. The user waits. The trick: load it a little **earlier**.',
          { word: ['Preload', 'For example when the mouse moves over the button. Until the click, there are often 200 to 300 ms.'] },
          { code: { label: 'load in advance', lang: 'jsx', src: "const loadReport = () => import('./Report.jsx');\nconst Report = lazy(loadReport);\n\n<button\n  onMouseEnter={loadReport}\n  onFocus={loadReport}\n  onClick={() => setOpen(true)}\n>\n  Show report\n</button>", notes: ['**`onFocus`** for people who use the keyboard.', 'Loading twice does no harm: the browser remembers the module.'] } },
          { figure: 'early' },
          { think: { q: 'On a phone there is no "mouse over". What then?', a: 'Load it when the page is quiet, for example with `requestIdleCallback`, or when the button comes into view.' } }
        ]
      },
      {
        title: 'When the piece does not come',
        body: [
          'A normal bundle is there or not. With pieces, **one** of them can fail in the middle of use. Perhaps there is no network. Or a new version was published, and the old file is gone.',
          'So put an error boundary around it:',
          { code: { label: 'with an error message', lang: 'jsx', src: "<ErrorBoundary fallback={<p>Could not be loaded. <button onClick={() => location.reload()}>Reload the page</button></p>}>\n  <Suspense fallback={<p>Loading the report…</p>}>\n    <Report />\n  </Suspense>\n</ErrorBoundary>", notes: ['Without this, an error would remove the whole app from the page.', '`ErrorBoundary` comes from the package `react-error-boundary`, or you write it yourself.'] } },
          'In addition, keep the files of the last versions on the server for some weeks. Then this happens far less often.',
          { demo: 1 },
          { think: { q: 'How do you check at the end whether it was worth it?', a: 'Compare the two numbers from the beginning: size of the JavaScript and LCP. If they are not better, take the change back.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Tree shaking', body: [
        'This is something else: the tool removes code that **nobody** uses. Splitting moves code that **somebody** uses, but not yet. You need both.'
      ] },
      { title: 'Chains', body: [
        'A piece can itself load other pieces. Then you wait for one after the other. Vite adds the necessary preloads by itself for direct dependencies. Look at the Network tab to see whether there are still stairs.'
      ] },
      { title: 'Videos and maps', body: [
        'A YouTube video in an `<iframe>` brings along a lot of JavaScript. Better show only a picture with a play button, and load the video on a click.'
      ] },
      { title: 'Server Components', body: [
        'The best piece is the one that never comes to the browser. In Next.js, Server Components send only HTML and no code of their own.'
      ] }
    ],
    walk: [
      'Splitting by pages with React Router. This is usually the largest gain with the least work:',
      { code: { label: 'App.jsx', lang: 'jsx', src: "import { lazy, Suspense } from 'react';\nimport { BrowserRouter, Routes, Route, Link } from 'react-router';\nimport Home from './Home.jsx';\n\nconst loadAccount = () => import('./Account.jsx');\nconst Account = lazy(loadAccount);\nconst Admin = lazy(() => import('./Admin.jsx'));\n\nexport default function App() {\n  return (\n    <BrowserRouter>\n      <nav>\n        <Link to=\"/\">Home</Link>\n        <Link to=\"/account\" onMouseEnter={loadAccount} onFocus={loadAccount}>Account</Link>\n      </nav>\n\n      <Suspense fallback={<main><p>Loading…</p></main>}>\n        <Routes>\n          <Route path=\"/\" element={<Home />} />\n          <Route path=\"/account\" element={<Account />} />\n          <Route path=\"/admin\" element={<Admin />} />\n        </Routes>\n      </Suspense>\n    </BrowserRouter>\n  );\n}", notes: [
        '**`Home` is imported normally**, because it is the first page.',
        '**`Account` and `Admin`** become files of their own.',
        '**The navigation is outside of `Suspense`**, so it stays visible while a page is loading.',
        '**`loadAccount`** on the link: the page is often already there at the click.'
      ] } }
    ],
    mistakes: [
      { wrong: '`loading="lazy"` on all pictures.', right: 'Not on the large one at the top. It would come later.' },
      { wrong: 'Splitting every component.', right: 'Only pages and large parts that are seldom used.' },
      { wrong: '`lazy` inside a component.', right: 'Outside, at the top of the file.' },
      { wrong: 'No plan for a failed piece.', right: 'An error boundary with a button for reloading.' },
      { wrong: 'Splitting and not measuring.', right: 'Compare the size and the LCP before and after.' },
      { wrong: 'A vendor chunk with all libraries, also with those of one single page.', right: 'Only what every page needs. The rest stays in the chunk of its page.' },
      { wrong: '`sideEffects: false` although the package contains CSS.', right: 'List the CSS files, otherwise the styles are missing in the build.' }
    ],
    say: [
      'Code splitting cuts the bundle into pieces, lazy loading fetches a piece only when it is needed. So the first visit loads less JavaScript, which must also be read and run.',
      'I split first by page, then at large parts behind a click, such as an editor. What is visible at once stays in the main file, and the largest picture is never loaded lazily.',
      'I plan the waiting time with Suspense and prefetch the chunk on hover. For failures there is an error boundary. And I measure before and after.'
    ],
    follow: [
      ['Is it still necessary with HTTP/2?', 'Yes. Many files are cheaper there, but unused code must still be loaded, read and run.'],
      ['What is the difference between `preload` and `prefetch`?', '`preload`: this page needs it soon, so quickly. `prefetch`: perhaps the next page needs it, so only when there is time.'],
      ['How do you load a component with `export function` using `lazy`?', "`lazy` wants a default export. So: `import('./X').then(m => ({ default: m.X }))`."],
      ['How do you prevent the bundle from growing again?', 'With a limit in the build. If the main file becomes larger than, for example, 170 KB, the build fails.'],
      ['What does a vendor chunk bring?', 'The libraries keep their file name when only my code changes. So returning visitors take them from the cache. The first visit does not become smaller.'],
      ['What does `sideEffects` in `package.json` mean?', 'It tells the bundler which files do something at the import. All others may be left out if nobody uses them.']
    ],
    quiz: [
      ['What does `import()` return?', 'A promise with the module.'],
      ['What decides where a chunk begins?', 'The place where `import()` is written.'],
      ['Which component shows something during the loading?', '`Suspense` with `fallback`.'],
      ['Should the largest picture at the top have `loading="lazy"`?', 'No.'],
      ['What is the best first cut?', 'Between the pages.'],
      ['What do you need for a piece that does not come?', 'An error boundary.'],
      ['Does the browser load every font in `@font-face`?', 'No, only when the page has text that needs it and fits `unicode-range`.']
    ],
    takeaways: [
      'JavaScript costs three times: loading, reading, running.',
      '`import()` makes a file of its own and loads it when needed.',
      'First by page, then at large parts behind a click.',
      'What is visible at once must not wait.',
      'Suspense for waiting, error boundary for failure, and measure.'
    ],
    figures: [
      {
        id: 'cut', viewBox: '0 0 360 180', title: 'One file or several',
        desc: 'Before: one bundle with 600 KB. After: a main file with 150 KB at once, and settings, chart and PDF later.',
        caption: 'Green comes at once. Grey comes only if somebody needs it.',
        svg: `${T(8, 20, 'before', 'd-bold')}${B(8, 30, 344, 42, 'f-red', 'app.js  600 KB')}${T(8, 104, 'after', 'd-bold')}${B(8, 114, 92, 54, 'f-green', 'main', '150 KB')}${B(108, 114, 76, 54, 'f-grey', 'settings', '90 KB')}${B(192, 114, 76, 54, 'f-grey', 'chart', '200 KB')}${B(276, 114, 76, 54, 'f-grey', 'PDF', '160 KB')}`
      },
      {
        id: 'early', viewBox: '0 0 360 170', title: 'Loading in advance',
        desc: 'Without: the loading begins at the click, then the user waits. With: loading begins when the mouse is over the button, and at the click only little is left.',
        caption: 'The loading takes the same time. Only the waiting becomes shorter.',
        svg: `${T(8, 20, 'at the click', 'd-bold')}${B(150, 30, 160, 34, 'f-red', 'loading')}${T(8, 98, 'with the mouse over it', 'd-bold')}${B(30, 108, 160, 34, 'f-green', 'loading')}<path class="d-line d-dash" fill="none" d="M150 26 V80 M150 104 V146"/>${T(150, 162, 'click', 'd-dim d-small d-mid')}`
      }
    ],
    demos: [
      {
        title: 'What is worth splitting?',
        intro: 'Tick what should be loaded later. 100 people open the start page.',
        markup: `<div class="demo-controls"><label><input type="checkbox" value="0"> settings, 90 KB, 5 of 100 need it</label><label><input type="checkbox" value="1"> chart, 200 KB, 10 of 100</label><label><input type="checkbox" value="2"> search field, 8 KB, 95 of 100</label><label><input type="checkbox" value="3"> PDF, 160 KB, 2 of 100</label></div><div class="demo-stage"><p>First visit loads: <b class="ls-k"></b> KB</p></div><p class="demo-readout ls-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), S = [90, 200, 8, 160];
          function draw() { const on = [...root.querySelectorAll('input')].filter(i => i.checked).map(i => +i.value), kb = 142 + S.reduce((a, s, i) => a + (on.includes(i) ? 0 : s), 0); G.put($('.ls-k'), kb); G.put($('.ls-r'), on.includes(2) ? 'The search field is small, and nearly everybody needs it. Splitting it makes 95 people wait and saves 8 KB.' : kb <= 150 ? 'Good: everything large and rare comes later.' : on.length ? 'Better. What else is large and seldom needed?' : 'Everybody loads everything.'); }
          for (const i of root.querySelectorAll('input')) i.addEventListener('change', draw); draw();
        },
        read: 'Large and rare: split. Small or often needed: leave it.'
      },
      {
        title: 'Click on a slow network',
        intro: 'Choose what happens, then click "Show report".',
        markup: `<div class="demo-controls"><label>Case <select class="lc-c"><option value="ok">it works</option><option value="fail">the file is missing</option><option value="bad">missing, without an error boundary</option></select></label><button type="button" class="lc-b">Show report</button></div><div class="demo-stage"><p class="lc-s">The app</p></div><p class="demo-readout lc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let t;
          $('.lc-b').addEventListener('click', () => { clearTimeout(t); const c = $('.lc-c').value; $('.lc-s').textContent = 'The app. Loading the report…'; G.put($('.lc-r'), 'Suspense shows the fallback.'); t = setTimeout(() => { $('.lc-s').textContent = c === 'ok' ? 'The app. Report: 42 sales today' : c === 'fail' ? 'The app. Could not be loaded. [Reload the page]' : ''; G.put($('.lc-r'), c === 'ok' ? 'The piece is there.' : c === 'fail' ? 'The error boundary catches it. The rest of the app stays.' : 'React has removed the whole app. The page is white.'); }, 900); });
          $('.lc-c').addEventListener('change', () => { clearTimeout(t); $('.lc-s').textContent = 'The app'; G.put($('.lc-r'), 'Now click.'); });
          G.put($('.lc-r'), 'Click on "Show report".');
          return () => clearTimeout(t);
        },
        read: 'The third case is what users see if you forget the error boundary.'
      }
    ],
    prereqs: [['npm-bundlers', 'what a bundler does'], ['async-js', 'promises and `await`'], ['performance-basics', 'LCP and measuring']],
    related: ['react-lazy-code-splitting', 'lcp-38s-nextjs-pdp', 'critical-rendering-path', 'vite-dev-vs-prod', 'tame-third-party-scripts'],
    staff: [
      'Choose cuts from how many visits use a part and how soon.',
      'Treat keeping old chunks as part of every release.',
      'Count failed imports, with the release of the open page.',
      'Enforce a size budget in the build, and remove code before you split it.'
    ],
    sources: [
      ['esbuild: API, code splitting', 'https://esbuild.github.io/api/#splitting'],
      ['Vite: building for production, load error handling', 'https://vite.dev/guide/build'],
      ['Vite: features, build optimisations', 'https://vite.dev/guide/features'],
      ['MDN: import()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import'],
      ['MDN: rel=modulepreload', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/modulepreload'],
      ['web.dev: browser-level image lazy loading', 'https://web.dev/articles/browser-level-image-lazy-loading'],
      ['web.dev: the effect of lazy loading on LCP', 'https://web.dev/articles/lcp-lazy-loading'],
      ['web.dev: optimise Cumulative Layout Shift', 'https://web.dev/articles/optimize-cls'],
      ['web.dev: content-visibility', 'https://web.dev/articles/content-visibility'],
      ['Chrome DevTools: the Coverage panel', 'https://developer.chrome.com/docs/devtools/coverage'],
      ['webstatus.dev: lazy-loading images and iframes', 'https://webstatus.dev/features/loading-lazy'],
      ['MDN: unicode-range', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@font-face/unicode-range'],
      ['webpack: Tree Shaking and sideEffects', 'https://webpack.js.org/guides/tree-shaking/']
    ],
    portal: {
      good: ['Defer what is not needed now: split with `import()` by route and at heavy features, keep the first screen and the LCP picture eager, and lazy load media below the fold with sizes.', 'Plan the side effects: preload to avoid waterfalls, reserve space, handle a failed import and releases, and prove the gain with measurements and a budget.'],
      code: { lang: 'js', tags: ['performance', 'bundling'], src: "button.addEventListener('click', async () => {\n  const { makePdf } = await import('./pdf.js'); // its own chunk\n  makePdf();\n});" }
    }
  });
})();
