(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the browser asks on the left, the dev server answers on the right, the log of files below.
  const fr = (ask, work, log, c = 'f-blue') => `${B(20, 16, 220, 56, 'f-grey', ['browser', 'd-bold'], [ask, 'd-small d-mono'])}${B(420, 16, 280, 56, c, ['dev server', 'd-bold'], [work, 'd-small d-text'])}${A('M240 32 H418')}${A('M420 58 H242', '-good')}
    <rect class="f-none" x="20" y="92" width="680" height="142" rx="8"/>${T(36, 116, 'files the browser has received:', 'd-dim')}${log.map((l, i) => T(i < 4 ? 36 : 380, 142 + (i % 4) * 24, l, 'd-mono d-small')).join('')}`;

  registerGuide('vite-dev-vs-prod', {
    schema: 2,
    id: 'vite-dev-vs-prod', track: 'js', order: 9, level: 'Easy',
    title: 'What Vite does in development vs production, and why dev starts so fast',
    concepts: ['vite', 'bundlers', 'esm', 'tooling'],
    verified: '2026-12-24',
    goal: 'Larkhill Planetarium has a small website with a button that opens a star map. On the developer\'s laptop it works. After the release the map does not open, the address of the show list is empty, and a picture is missing. You will learn what Vite does when you run the dev server and when you build, why the two are not the same, and how to find a fault that only appears in the build.',
    question: ['Vite: what it does in development and in a production build.'],
    ask: [
      'What does the **dev server** do with your files, and why does it start so quickly?',
      'What does **`vite build`** do that the dev server does not?',
      'Which **faults** appear only in the production build?',
      'How do you **find** a fault that you cannot reproduce in development?'
    ],
    plain: 'You write a web page with a tool that has two modes. In one mode it serves your files while you work, and in the other it packs them for visitors. Why do the two modes differ, and what goes wrong between them?',
    expects: [
      'That you can say the dev server serves **native ES modules** and transforms **on request**.',
      'That you know **dependency pre-bundling** and what it is for.',
      'That you can list what the build adds: **bundling, minifying, splitting, hashes**.',
      'That you can name **real differences** between the two, such as environment variables or the base path.',
      'That you check the build with **`vite preview`** before a release.'
    ],
    words: [
      ['Dev server', 'A program that serves your files to the browser while you work.'],
      ['Build', 'The step that turns your files into the small set you put on a web server.'],
      ['ES module', 'A file that uses `import` and `export`, which browsers understand.'],
      ['Transform', 'To rewrite a file, for example to turn TypeScript into JavaScript.'],
      ['Dependency', 'A package that your code uses, from the `node_modules` folder.'],
      ['Pre-bundling', 'Preparing the dependencies once, before the dev server serves them.'],
      ['HMR', 'Hot module replacement: swapping one changed file in a running page.'],
      ['Bundle', 'Many files joined into fewer files.'],
      ['Minify', 'To make code smaller by removing spaces and shortening names.'],
      ['Code splitting', 'Putting code into separate files that load only when needed.'],
      ['Hash', 'A short string made from a file\'s content, put into its name.'],
      ['Mode', 'A name such as `development` or `production` that chooses settings.'],
      ['Base path', 'The folder of the web address under which the site is served.'],
      ['Tree shaking', 'Removing exported code that no file uses.']
    ],
    prereqs: [['npm-bundlers', 'what npm packages and a bundler are'], ['esm-vs-cjs', '`import` against `require`'], ['js-basics', 'functions, objects and `const`']],
    analogy: {
      title: 'a rehearsal and the printed programme',
      paras: [
        'In a **rehearsal** at the planetarium, the presenter fetches each slide from the drawer only when it is needed, and if one slide is wrong she swaps just that one. Nothing is prepared in advance, so the rehearsal starts at once.',
        'The **printed programme** for visitors is another thing. It is laid out once, cut down to what is needed and printed in full. It is fast to read, but a mistake that nobody saw in the rehearsal is now on every copy. The dev server is the rehearsal, and the build is the programme. So before you hand out the programme, read it once yourself.'
      ]
    },
    figures: [
      {
        id: 'ways', viewBox: '0 0 720 250', title: 'Two ways to deliver the same site',
        desc: 'Top: in development the browser asks for each source file and the dev server transforms it at that moment. Bottom: the build reads all files at once, joins and minifies them, and writes a dist folder that any web server can serve.',
        caption: 'Development works **file by file, on demand**. The build works **on everything at once**.',
        svg: `${T(14, 24, 'npm run dev', 'd-bold d-mono')}${B(14, 36, 180, 60, 'f-grey', ['your files', 'd-text'], ['unchanged', S])}${A('M194 66 H268')}${B(270, 36, 200, 60, 'f-blue', ['dev server', 'd-text'], ['transform on request', S])}${A('M470 66 H526')}${B(528, 36, 178, 60, 'f-green', ['browser', 'd-text'], ['one request per file', S])}
          ${L('M14 130 H706')}${T(14, 158, 'npm run build', 'd-bold d-mono')}${B(14, 172, 180, 60, 'f-grey', ['all your files', 'd-text'], ['and packages', S])}${A('M194 202 H268')}${B(270, 172, 200, 60, 'f-orange', ['Rolldown', 'd-text'], ['bundle and minify', S])}${A('M470 202 H526')}${B(528, 172, 178, 60, 'f-green', ['dist folder', 'd-mono'], ['static files', S])}`
      },
      {
        id: 'prebundle', viewBox: '0 0 720 220', title: 'Pre-bundling a CommonJS package',
        desc: 'The package suncalc version 1.9.0 is written as CommonJS, about 9.1 kilobytes. Before serving it, Vite converts it once into an ES module stored in node_modules/.vite/deps. The browser imports that file. The source file in main.ts says import SunCalc from suncalc.',
        caption: 'The browser cannot run CommonJS, so Vite **converts it once** and keeps the result.',
        svg: `${B(14, 60, 190, 90, 'f-orange', ['suncalc 1.9.0', 'd-bold'], ['CommonJS, 9.1 kB', S], ['node_modules/suncalc', 'd-mono d-small'])}${A('M204 105 H258', '-good')}${T(231, 92, 'once', 'd-dim d-small d-mid')}${B(260, 60, 230, 90, 'f-blue', ['ES module', 'd-bold'], ['.vite/deps/suncalc.js', 'd-mono d-small'])}${A('M490 105 H544')}${B(546, 60, 160, 90, 'f-green', ['browser', 'd-bold'], ['imports it', S])}${T(360, 196, 'cached until the lock file or the config changes', 'd-dim d-mid')}`
      },
      {
        id: 'sizes', viewBox: '0 0 720 250', title: 'What the build of the planetarium writes',
        desc: 'Five bars drawn to scale. The index JavaScript file is 6.55 kilobytes, the HTML file 0.43, the star map JavaScript file 0.34, the index CSS 0.11 and the star map CSS 0.10.',
        caption: 'The star map is in **its own two files**, fetched only when the button is pressed. Sizes are before compression.',
        svg: `${[['index-….js', 6.55, 'f-blue'], ['index.html', 0.43, 'f-grey'], ['starmap-….js', 0.34, 'f-green'], ['index-….css', 0.11, 'f-blue'], ['starmap-….css', 0.10, 'f-green']].map(([n, k, c], i) => { const y = 18 + i * 42, w = Math.round(k / 6.55 * 480); return `${T(14, y + 20, n, 'd-mono d-small')}<rect class="${c}" x="150" y="${y}" width="${w}" height="30" rx="3"/>${T(150 + w + 10, y + 20, k.toFixed(2) + ' kB', 'd-dim d-small')}`; }).join('')}`
      },
      {
        id: 'env', viewBox: '0 0 720 220', title: 'The same line, two answers',
        desc: 'The source line reads import.meta.env.VITE_SHOWS_URL. The dev server takes the value from .env.development, which holds /shows.json. The build looks in .env.production, which does not exist, so the built code holds undefined.',
        caption: 'The value is **written into the code at build time**. A missing file gives `undefined`, with no error.',
        svg: `${B(130, 14, 460, 46, 'f-grey', ['import.meta.env.VITE_SHOWS_URL', M])}${A('M260 60 L190 108', '-good')}${A('M460 60 L530 108', '-bad')}${B(30, 110, 320, 80, 'f-green', ['dev: .env.development', M], ['"/shows.json"', 'd-mono d-good'])}${B(370, 110, 320, 80, 'f-red', ['build: no .env.production', M], ['undefined', 'd-mono d-bad'])}`
      },
      {
        id: 'case', viewBox: '0 0 720 200', title: 'A file name that only the laptop forgives',
        desc: 'The file is called starmap.ts but the code imports StarMap. On a Mac with its usual disk, which ignores the case of letters, the build succeeds. On a case-sensitive disk, as on most Linux servers, the build fails with could not resolve StarMap.',
        caption: 'The same code, the same command: **only the disk differs**.',
        svg: `${B(20, 20, 330, 64, 'f-grey', ['file on disk: src/starmap.ts', M])}${B(370, 20, 330, 64, 'f-orange', ['import(\'./StarMap\')', M])}${A('M360 90 L180 120', '-good')}${A('M360 90 L540 120', '-bad')}${B(20, 124, 330, 64, 'f-green', ['Mac, default disk', 'd-text'], ['build succeeds', 'd-good'])}${B(370, 124, 330, 64, 'f-red', ['case-sensitive disk', 'd-text'], ['build fails', 'd-bad'])}`
      }
    ],
    steppers: [{
      id: 'serve', viewBox: '0 0 720 244', title: 'One page load from the dev server',
      desc: 'Seven frames. The browser asks the dev server for the page, then for main.ts, then for the converted suncalc package and for the style sheet, then the client file that listens for changes. After the button is pressed it asks for starmap.ts, stars.json and starmap.css. The server transforms each only when asked.',
      svg: `<g class="step-frame" data-caption="Step 1: npm run dev. The server says it is ready in 50 ms. It has not transformed any of your files yet.">${fr('(nothing yet)', 'waits for requests', ['(none)'])}</g>
        <g class="step-frame" data-caption="Step 2: the browser asks for the page. The server sends index.html and adds a script for its own client, which will listen for changes.">${fr('GET /', 'sends the HTML', ['/', ])}</g>
        <g class="step-frame" data-caption="Step 3: the HTML names src/main.ts. The server removes the TypeScript types now, on request, and sends JavaScript.">${fr('GET /src/main.ts', 'strips the types', ['/', '/src/main.ts'])}</g>
        <g class="step-frame" data-caption="Step 4: main.ts imports suncalc and a style sheet. The package is served from the pre-bundled folder, and the CSS arrives as a small JavaScript module that adds a style tag.">${fr('GET deps/suncalc.js', 'package and CSS', ['/', '/src/main.ts', '.vite/deps/suncalc.js', '/src/theme.css'])}</g>
        <g class="step-frame" data-caption="Step 5: two client files of Vite arrive too. They keep a connection to the server, so that it can tell the page about changes. Six files so far, not counting the icon.">${fr('GET /@vite/client', 'the live connection', ['/', '/src/main.ts', '.vite/deps/suncalc.js', '/src/theme.css', '/@vite/client', 'client/env.mjs'])}</g>
        <g class="step-frame" data-caption="Step 6: the visitor presses the button. Only now does the browser ask for the star map, and only now does the server transform it.">${fr('GET starmap.ts', 'transforms it now', ['/', '/src/main.ts', '.vite/deps/suncalc.js', '/src/theme.css', '/@vite/client', 'client/env.mjs', '/src/starmap.ts'], 'f-orange')}</g>
        <g class="step-frame" data-caption="Step 7: stars.json and starmap.css follow. Nine files in all. The build would have sent five.">${fr('GET stars.json', 'JSON and CSS', ['/', '/src/main.ts', '.vite/deps/suncalc.js', '/src/theme.css', '/@vite/client', 'client/env.mjs', '/src/starmap.ts', 'stars.json + starmap.css'], 'f-orange')}</g>`
    }],
    bigPicture: [
      '**Vite** is a tool for web projects. It gives you two commands that matter here. `vite` starts a **dev server** for your own computer. `vite build` makes the files that visitors get.',
      { figure: 'ways' },
      'The two do the same job by very different routes. Speed while you work comes from doing **as little as possible**. Speed for visitors comes from doing **much work once**. Where the routes differ, a fault can hide in one and show in the other.',
      'The web guide on npm and bundlers explains why bundling exists. This guide looks at Vite in particular.'
    ],
    stepsIntro: ['The planetarium site has an `index.html`, a `main.ts` with a button, a `starmap.ts` that draws five stars from `stars.json`, two style sheets, and the package `suncalc` for the phase of the moon (99% lit on the night chosen in the code). Everything here was run with Vite 8.4.6, Node 26.15.1 and Chrome.'],
    steps: [
      {
        title: 'see why the dev server starts so quickly',
        body: [
          'An older kind of tool bundled your whole application before it showed anything. The larger the application, the longer the wait. Vite does the opposite: it starts a server and waits. When the browser asks for a file, Vite prepares **that** file.',
          'This works because browsers understand ES modules. The browser reads `main.ts`, sees an `import`, and asks for that file next. So the browser itself walks through your program, and files that no page uses are never prepared.',
          'Think of the star map. On the first visit to the dev server, `starmap.ts` is never touched unless somebody presses the button. In a build, it is processed every time, because the output must contain everything that might be asked for.',
          'The planetarium was **ready in 50 ms**. A project this small is not a fair test, since its build also took only 130 ms. The difference shows on large projects.',
          { callout: { kind: 'version', paras: ['The Vite documentation says that a mode which bundles during development too is being explored, because very large projects make many requests. This guide describes the usual unbundled dev server of Vite 8.'] } }
        ]
      },
      {
        title: 'watch a file being prepared on request',
        body: [
          { stepper: 'serve' },
          'For a TypeScript file, **transform** means: remove the types and keep the JavaScript. Vite uses the Oxc transformer for this. It works on one file at a time and never checks the types.',
          'Imports of packages are rewritten too. A browser cannot understand `import SunCalc from \'suncalc\'`, because `suncalc` is not an address. Vite changes it to a path such as `/node_modules/.vite/deps/suncalc.js?v=1b052dc0`.',
          'The package `suncalc` shows why this matters. It is written in the older CommonJS style, with `module.exports`, which a browser cannot run. The developer does not notice, because Vite converts it before the browser ever sees it.',
          'Those files come from **dependency pre-bundling**. Before serving, Vite converts each package once, with Rolldown. This does two jobs: it turns CommonJS packages into ES modules, and it joins packages made of hundreds of small files into one, so the browser does not make hundreds of requests.',
          { figure: 'prebundle' },
          'The result is kept in `node_modules/.vite` and reused. Vite runs the step again when the lock file or the config changes. If a package seems stale, start with `vite --force`. The browser also keeps these files for a long time, and the `?v=` value changes when the version does.'
        ]
      },
      {
        title: 'understand hot module replacement',
        body: [
          'While the server runs, it watches your files. When you save one, the page is told over an open connection, and only the changed module is sent again. This is **HMR**.',
          'What HMR can do depends on the code. In a test, a change to `theme.css` turned the background green with the star map still open: one request, no reload. A change to `starmap.ts` or `stars.json` **reloaded the whole page**, and the map closed.',
          'The reason is that a module can only be swapped if somebody says how to use the new one. CSS does this by itself. Frameworks such as React and Vue add this for components, through their Vite plugins, so that the state on the screen survives. Plain modules like these have no such handling.',
          'A reload is not a fault. It only means that your state is lost. And HMR exists **only** in development: the built site has none of it.'
        ]
      },
      {
        title: 'see what the build does',
        body: [
          '`vite build` reads all files and packages, joins them with **Rolldown**, and writes the `dist` folder. Then it **minifies**: the Oxc minifier for JavaScript and Lightning CSS for styles. It removes unused exports (**tree shaking**) and writes a hash into every file name.',
          { figure: 'sizes' },
          'The dynamic `import(\'./starmap\')` made a **split**: the star map and its CSS are separate files. So the first visit needs less, and the map arrives when asked for. In the browser the built page needed **3 files** (page, JavaScript, CSS) and then **2** more, against 6 and 3 in development. A missing favicon is left out of these counts.',
          'The **hash** is for caching. A file name such as `index-Dmn21vYM.js` can be stored by the browser for a year, because a changed file gets a new name. The HTML that names it must not be cached like that, or visitors keep asking for files that no longer exist.',
          'You can see the effect of minifying in the star map file: the five stars are inside it as data, the function and its variables are called `t` and `e`, and the line breaks are gone. The names you export stay, here `drawStarMap`, so that other files can find them.',
          'Vite bundles for production because thousands of separate files would be slow over a real network. It does not do this in development, because on your own computer the requests are cheap.'
        ]
      },
      {
        title: 'keep environment variables and modes apart',
        body: [
          'Only variables whose names start with **`VITE_`** reach your code, through `import.meta.env`. Everything else is hidden from the browser. Files named `.env.development` and `.env.production` apply to their **mode**, and `vite` uses `development` while `vite build` uses `production`.',
          { figure: 'env' },
          'The build **replaces** the expression with the value. In the planetarium, the show list address was only in `.env.development`, so the built code held `undefined`. Nothing warned about it. Add the variable to `.env.production`, or set it in the build service.',
          'A value that is missing is a quiet fault, because a request to `undefined` is still a request. The page may ask for an address called `/undefined` and get the HTML page back. So fail early: check at start-up that each variable you need is set, and show a clear message if it is not.',
          'Two more facts help. Values are always **strings**. And `import.meta.env.DEV` follows `NODE_ENV`, not the mode: `vite build --mode development` read `.env.development` and reported the mode `development`, but `DEV` was still `false`. Never put a secret into a `VITE_` variable, because it ends up in files that anyone can read.'
        ]
      },
      {
        title: 'check the addresses of files',
        body: [
          'Three faults of the planetarium are about **addresses**. First, the **base path**. The site lives at `/planetarium/`, but the build assumes `/`. The page arrived and both its CSS and JavaScript failed with 404, so the screen stayed almost empty. Build with `vite build --base=/planetarium/`, or set `base` in `vite.config.js`. For your own strings, use `import.meta.env.BASE_URL`.',
          'Second, **strings that are not imports**. `img.src = \'./src/assets/moon.svg\'` works on the dev server, which serves your source folder. In the build there is no `src` folder, so the picture failed to load. The preview server even answered with status 200 and the HTML page, so no 404 appeared. Write `import moonUrl from \'./assets/moon.svg\'` and use the variable, or put the file into `public/`.',
          'Third, an import **built from a variable**, such as `import(\'./\' + name + \'.ts\')` marked with `@vite-ignore`, is left alone. It worked in development and failed in the build with "Failed to fetch dynamically imported module". Write the path as a literal, or use `import.meta.glob`.',
          'File name **case** is a fourth. The laptop\'s disk ignores the difference between `StarMap` and `starmap`.',
          { figure: 'case' },
          'The server that builds usually does care. So check that imports match the file names exactly.'
        ]
      },
      {
        title: 'look for code that changes its meaning',
        body: [
          'The build also **changes** code, and some code depends on what changes.',
          { table: { title: 'Faults reproduced in the planetarium', head: ['In the code', 'Dev', 'Build', 'Repair'], rows: [['`import \'./constellations\'` with `"sideEffects": false` in `package.json`', 'list filled', 'list missing', 'list that file in `sideEffects`'], ['`new Planet().constructor.name`', '`"Planet"`', '`"c"`', 'do not rely on names, or `keepNames`'], ['`const count: number = "nine"`', 'runs', 'runs', '`tsc --noEmit` before the build']] } },
          'The first row is **tree shaking**. `"sideEffects": false` promises that importing a file does nothing by itself. The file only filled a global list, so the build believed the promise and dropped it. The dev server does not shake trees.',
          'The second is **minifying**. The class name became one letter. If a registry or a log relies on names, that breaks only in production. The Rolldown option `output.keepNames` keeps them, at some cost in size (the main file grew from 6.97 kB to 8.00 kB here).',
          'The third is not a difference at all, which is why it is dangerous: neither mode checks types. Add `"build": "tsc --noEmit && vite build"` so that a type error stops the release. `tsc` on this file printed `error TS2322: Type \'string\' is not assignable to type \'number\'.`'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Find a fault that only appears in the build' },
      'Do not guess from the dev server. Reproduce the fault first.',
      { ordered: ['Run `vite build`, then `vite preview`. It serves `dist` on `http://localhost:4173`.', 'Open the browser tools. Look at the Console and the Network panel for failed requests, also ones that answer 200 with HTML.', 'Build again with `--minify false --sourcemap` to read the output.', 'Check the variables: `--mode` chooses the `.env` files.', 'Compare with the real server: base path, case of names and what the host does for unknown addresses.'] },
      '`vite preview` is for checking on your own computer. The documentation says it is not meant as a production server.',
      { h3: 'Styles and packages' },
      'CSS is injected as style tags in development and written to files in the build. Which rule wins depends on the **order** in which files are loaded, and with split chunks that order can depend on what the visitor clicked. Check styles in the built page, and do not rely on one file overriding another by chance. CommonJS packages from `node_modules` are converted in both modes. A package linked from your own workspace is not pre-bundled, so its CommonJS can fail on the dev server.'
    ],
    staffIntro: 'A stronger answer says how a team stops these faults before a release.',
    staffPoints: [
      { title: 'Test the build, not the dev server', body: [
        'Run the end-to-end tests against `vite preview` or a copy of the real host, with the real base path. A test that only opens the dev server cannot find any fault in this guide.',
        { callout: { kind: 'staff', paras: ['A small smoke test that opens the built page, presses the main buttons and fails on any console error catches most of these faults in seconds.'] } }
      ] },
      { title: 'Build on a machine like the server', body: [
        'A Mac or Windows disk forgives a wrong letter case. Let the build run on a Linux machine in your pipeline, and let a failing build stop the release.',
        'Use the same Node version there as on your computer. Vite 8 needs Node 20.19 or newer in the 20 line, or 22.12 and up.'
      ] },
      { title: 'Cache the two kinds of file differently', body: [
        'Hashed files may be cached for a long time. The HTML should be checked on every visit. If old HTML points at removed files, a visitor sees errors after a release.',
        { callout: { kind: 'version', paras: ['Vite documents the `vite:preloadError` event for the case where a lazy file of an older release is gone. It was not tried here.'] } }
      ] },
      { title: 'Keep the config small and explicit', body: [
        'Each option such as `keepNames` or `sideEffects` changes the output. Write down why it is there.',
        'Read the output of the build. A file that suddenly grows is often a package imported in the wrong way.'
      ] }
    ],
    walks: [
      { label: 'the project: main.ts and starmap.ts', lang: 'ts',
        code: `// src/main.ts
import SunCalc from 'suncalc';
import './theme.css';

const moon = SunCalc.getMoonIllumination(new Date('2026-12-24T20:00:00Z'));
document.querySelector('#moon')!.textContent =
  \`Moon tonight: \${Math.round(moon.fraction * 100)}% lit\`;

document.querySelector('#open')!.addEventListener('click', async () => {
  const { drawStarMap } = await import('./starmap');
  drawStarMap(document.querySelector<HTMLDivElement>('#map')!);
});

// src/starmap.ts
import stars from './data/stars.json';
import './starmap.css';

export function drawStarMap(target: HTMLDivElement) {
  target.replaceChildren(...stars.map(star => {
    const item = document.createElement('span');
    item.className = 'star';
    item.textContent = \`\${star.name} (\${star.magnitude})\`;
    return item;
  }));
}`,
        notes: [
          'The `!` after `querySelector` is TypeScript for "this is not null". It is removed with the types.',
          'The `import()` inside the click handler is what makes the build split the star map into its own files.',
          '`suncalc` 1.9.0 is a CommonJS package, chosen to show pre-bundling.'
        ] },
      { label: 'what the dev server really sends for main.ts', lang: 'js',
        code: `const SunCalc = __vite__cjsImport0_suncalc;import __vite__cjsImport0_suncalc from "/node_modules/.vite/deps/suncalc.js?v=1b052dc0";
import "/src/theme.css";
const moon = SunCalc.getMoonIllumination(new Date("2026-12-24T20:00:00Z"));
document.querySelector("#moon").textContent = \`Moon tonight: \${Math.round(moon.fraction * 100)}% lit\`;
document.querySelector("#open").addEventListener("click", async () => {
	const { drawStarMap } = await import("/src/starmap.ts");
	drawStarMap(document.querySelector("#map"));
});`,
        notes: [
          'Fetched from the running server. The types and the `!` marks are gone, but the code is still readable.',
          'The package name became a path to the pre-bundled file, and the extension `.ts` was added to the lazy import.',
          'The odd first line is how Vite reads the default export of a converted CommonJS package.'
        ] },
      { label: 'what the build prints and writes', lang: 'bash',
        code: `$ npx vite build
vite v8.4.6 building client environment for production...
transforming...
✓ 10 modules transformed.
dist/index.html                   0.43 kB │ gzip: 0.27 kB
dist/assets/starmap-DDtO2u9J.css  0.10 kB │ gzip: 0.11 kB
dist/assets/index-D_Nygq70.css    0.11 kB │ gzip: 0.12 kB
dist/assets/starmap-rbwVB2tK.js   0.34 kB │ gzip: 0.23 kB
dist/assets/index-Dmn21vYM.js     6.55 kB │ gzip: 3.18 kB
✓ built in 130ms

$ cat dist/assets/starmap-rbwVB2tK.js
var e=[{name:\`Sirius\`,magnitude:-1.46},{name:\`Vega\`,magnitude:.03}, …];
function t(t){t.replaceChildren(...e.map(e=>{ … }))}export{t as drawStarMap};`,
        notes: [
          'The `…` marks lines cut here; the real file is one line of 342 bytes.',
          'The JSON data is inside the JavaScript file, and the names are one letter long.',
          '`gzip` is the size after compression, which is close to what travels if the server compresses.'
        ] },
      { label: 'check.ts: the faults, one per line', lang: 'ts',
        code: `// src/check.ts, with "sideEffects": false in package.json
import './constellations';          // fills window.constellations

class Planet { }
const count: number = "nine";       // a type error

export async function report() {
  const name = 'starmap';
  const img = new Image();
  img.src = './src/assets/moon.svg';
  return {
    env: import.meta.env.VITE_SHOWS_URL,
    list: (window as any).constellations,
    className: new Planet().constructor.name,
    picture: await new Promise(r => { img.onload = () => r('loaded'); img.onerror = () => r('failed'); }),
    lazy: await import(/* @vite-ignore */ './' + name + '.ts').then(() => 'loaded', () => 'failed')
  };
}

// dev:   env "/shows.json", list Orion and Lyra, "Planet", loaded, loaded
// build: env undefined,     list undefined,      "c",      failed, failed`,
        notes: [
          'The two comment lines at the end are the results measured in Chrome, on the dev server and on `vite preview`.',
          'All of these passed `vite build` with no error. Only `tsc --noEmit` reports the type error.',
          'With the repairs from the steps above, the built page gave the same results as development.'
        ] }
    ],
    demos: [
      {
        title: 'What does the browser ask for?',
        intro: 'These are the real request lists of the planetarium, recorded in Chrome, without the missing icon. Load the page, then open the map, in each mode.',
        markup: `<div class="demo-controls"><label>Mode <select class="rq-mode"><option value="dev">npm run dev</option><option value="build">vite build and vite preview</option></select></label><button type="button" class="rq-load">Load the page</button><button type="button" class="rq-open">Open the star map</button></div>
          <div class="demo-stage"><ol class="rq-list"></ol></div><p class="demo-readout rq-read" aria-live="polite"></p>`,
        css: '.rq-list{margin:0;padding-left:1.4em;font-family:ui-monospace,monospace;font-size:13px;overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const data = {
            dev: { load: ['/', '/src/main.ts', '/node_modules/.vite/deps/suncalc.js', '/src/theme.css', '/@vite/client', '/node_modules/vite/dist/client/env.mjs'], open: ['/src/starmap.ts', '/src/data/stars.json?import', '/src/starmap.css'] },
            build: { load: ['/', '/assets/index-D_Nygq70.css', '/assets/index-Dmn21vYM.js'], open: ['/assets/starmap-DDtO2u9J.css', '/assets/starmap-rbwVB2tK.js'] }
          };
          let shown = [], loaded = false, opened = false;
          function draw(text) { G.put($('.rq-list'), shown.map(f => G.el('li', {}, f))); G.put($('.rq-read'), text); $('.rq-open').disabled = !loaded || opened; }
          function reset() { shown = []; loaded = false; opened = false; draw('Nothing loaded yet.'); }
          $('.rq-load').addEventListener('click', () => { const d = data[$('.rq-mode').value]; shown = d.load.slice(); loaded = true; opened = false; draw(shown.length + ' files for the page.'); });
          $('.rq-open').addEventListener('click', () => { const d = data[$('.rq-mode').value]; shown = shown.concat(d.open); opened = true; draw(d.open.length + ' more for the star map, ' + shown.length + ' in all.'); });
          $('.rq-mode').addEventListener('change', reset);
          reset();
        },
        read: 'In development the page needs 6 files and the map 3 more, 9 in all. The built page needs 3 and then 2, 5 in all. Development asks for your files by their real names, and the build asks for hashed names in /assets.'
      },
      {
        title: 'Will it work after the build?',
        intro: 'Pick a line from the planetarium code and see what happened on the dev server, on the built page, and after the repair.',
        markup: `<div class="demo-controls"><label>Line of code <select class="ft-line"><option value="env">read VITE_SHOWS_URL</option><option value="list">import './constellations'</option><option value="name">constructor.name</option><option value="img">img.src = './src/assets/moon.svg'</option><option value="lazy">a lazy import built from a variable</option><option value="type">a type error</option></select></label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Where</th><th scope="col">Result</th></tr></thead><tbody class="ft-rows"></tbody></table></div><p class="demo-readout ft-read" aria-live="polite"></p>`,
        css: '.ft-rows .is-bad{color:#f87171;font-weight:700}:root[data-theme="light"] .ft-rows .is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const cases = {
            env: ['"/shows.json"', 'undefined', '"/shows.json"', 'Add the variable to .env.production.', true],
            list: ['Orion, Lyra', 'undefined', 'Orion, Lyra', 'Name the file in "sideEffects".', true],
            name: ['"Planet"', '"c"', '"Planet"', 'keepNames keeps class names.', true],
            img: ['loaded', 'failed', 'loaded', 'Import the picture and use the variable.', true],
            lazy: ['loaded', 'failed', 'loaded', 'Write the path as a literal.', true],
            type: ['runs, no warning', 'runs, no warning', 'tsc stops the release', 'Run tsc --noEmit before vite build.', false]
          };
          function show() {
            const [dev, build, fixed, how, differs] = cases[$('.ft-line').value];
            G.put($('.ft-rows'), [['dev server', dev, false], ['built page', build, differs], ['after the repair', fixed, false]].map(([w, r, bad]) => G.el('tr', {}, G.el('th', { scope: 'row' }, w), G.el('td', { class: bad ? 'is-bad' : null }, r))));
            G.put($('.ft-read'), (differs ? 'Only the build fails. ' : 'Both modes accept it. ') + how);
          }
          $('.ft-line').addEventListener('change', show);
          show();
        },
        read: 'Five of the lines behave on the dev server and fail in the built page, which is marked in red. The type error is different: both modes accept it, so only a separate type check finds it.'
      }
    ],
    mistakes: [
      { wrong: 'It works on the dev server, so the release is fine.', right: 'The build is a different process. Run `vite build` and `vite preview` first.' },
      { wrong: 'Vite checks my TypeScript.', right: 'It only removes the types. Run `tsc --noEmit` yourself.' },
      { wrong: 'Any variable in `.env` is available in the browser.', right: 'Only names starting with `VITE_`, and they are public in the built files.' },
      { wrong: '`--mode development` gives a development build.', right: 'It changes the mode and the `.env` files, but `DEV` still follows `NODE_ENV`.' },
      { wrong: 'I can build file paths as strings.', right: 'Import the file, or use `public/`, so that the build knows about it.' },
      { wrong: '`vite preview` is how to run the site in production.', right: 'It is only for checking the build on your computer.' },
      { wrong: 'HMR keeps my state in any file.', right: 'Only where a module accepts the update. Other changes reload the page.' }
    ],
    say: [
      'In development, Vite serves native ES modules and transforms each file when the browser asks for it, so it starts quickly. Dependencies are pre-bundled once, which converts CommonJS and cuts many small files into few. HMR swaps changed modules without a full reload where it can.',
      'vite build bundles everything with Rolldown, minifies with Oxc and Lightning CSS, splits at dynamic imports, tree shakes and hashes file names for caching.',
      'The faults that only show in the build are mostly about environment variables, the base path, strings that are not imports, letter case, side effects dropped by tree shaking, and names changed by minifying. Vite never checks types.',
      'To find one, I build, run vite preview, look at the console and network panel, build without minifying with source maps if I need to, and compare with the real host.'
    ],
    follow: [
      ['Why is pre-bundling needed?', 'Browsers cannot run CommonJS, and some packages are made of hundreds of small files. Vite converts and joins them once, so that dev stays fast. The result is cached in `node_modules/.vite`.'],
      ['Why does Vite bundle for production but not in development?', 'On a real network, many nested imports mean many round trips. On your own computer the requests are cheap, and preparing files on demand starts faster.'],
      ['A variable is `undefined` only in production. What do you check?', 'That it starts with `VITE_`, that it is set for the production mode, and that it is not read through a computed name. The value is replaced at build time, so a change needs a new build.'],
      ['The built site shows a white page. Where do you look?', 'At the console and the network panel. Failed requests for scripts usually mean a wrong base path or a removed old file. An error in the code may come from code that behaves differently after minifying.'],
      ['How do you keep this from happening again?', 'Test the built site in the pipeline, run `tsc --noEmit` there, build on Linux, and use the real base path.']
    ],
    quiz: [
      ['Why does the dev server start before looking at all your files?', 'It prepares a file only when the browser asks for it.'],
      ['What happened to `starmap.ts` in the build?', 'It became its own file, loaded when the button is pressed, because it is imported with `import()`.'],
      ['The star map is reloaded away each time you edit `starmap.ts`. Why?', 'No module says how to accept the new version, so Vite reloads the page.'],
      ['The site is served from `/planetarium/` and the page is blank. What is missing?', 'The base path: build with `--base=/planetarium/`.'],
      ['A registry uses class names and fails only in production. Why?', 'Minifying renamed the classes. Do not depend on names, or keep them.'],
      ['`vite build --mode development` is run. What is `import.meta.env.DEV`?', '`false`. It follows `NODE_ENV`, which is production for a build.'],
      ['Where does `vite preview` serve from?', 'From the `dist` folder, at `http://localhost:4173` by default.']
    ],
    takeaways: [
      'Dev serves your files one by one and transforms on request.',
      'Dependencies are converted and cached before dev serves them.',
      'HMR swaps modules in dev only, and sometimes reloads instead.',
      'The build bundles, minifies, splits and hashes.',
      '`VITE_` variables are public and written in at build time.',
      'Base path, letter case and string paths break only after deploying.',
      'Vite does not check types.',
      'Check the built site with `vite preview`.'
    ],
    related: ['vite-dev-works-build-breaks', 'npm-bundlers', 'esm-vs-cjs', 'page-load', 'performance-basics'],
    staff: [
      'Run end-to-end tests against the built site with the real base path.',
      'Build on Linux so that letter case faults stop the release.',
      'Cache hashed files long and the HTML briefly.',
      'Keep a type check in the build command.'
    ],
    sources: [
      ['Vite Docs: Why Vite', 'https://vite.dev/guide/why'],
      ['Vite Docs: Dependency Pre-Bundling', 'https://vite.dev/guide/dep-pre-bundling'],
      ['Vite Docs: Env Variables and Modes', 'https://vite.dev/guide/env-and-mode'],
      ['Vite Docs: Building for Production', 'https://vite.dev/guide/build'],
      ['Vite Docs: Features (TypeScript, CSS)', 'https://vite.dev/guide/features'],
      ['Vite Docs: Deploying a Static Site', 'https://vite.dev/guide/static-deploy']
    ],
    portal: {
      good: [
        'Dev serves native ES modules and transforms on request, with pre-bundled dependencies and HMR. The build bundles with Rolldown, minifies, splits and hashes.',
        'Build-only faults: env variables, base path, string paths, letter case, side effects and renamed code. Check with `vite preview` and run `tsc --noEmit`.'
      ],
      code: { lang: 'bash', tags: ['vite', 'bundlers', 'build'], src: "vite build --base=/planetarium/\nvite preview          # http://localhost:4173\ntsc --noEmit          # Vite does not check types" }
    }
  });
})();
