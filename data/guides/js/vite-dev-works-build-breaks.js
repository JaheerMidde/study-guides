(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('vite-dev-works-build-breaks', {
    schema: 3,
    id: 'vite-dev-works-build-breaks',
    track: 'js',
    order: 29,
    level: 'Hard',
    title: 'Works in vite dev, breaks in vite build: interop, env leaks, dynamic imports and minification',
    concepts: ['vite', 'bundlers', 'esm', 'debugging'],
    verified: '2026-12-25',
    goal: 'After this guide you know the usual reasons why something works while developing and breaks in the finished version, and you catch them before the release.',
    ask: ['What exactly is broken: a white page, a missing file, a wrong value?', 'Does it also happen with `vite preview` on your own computer?', 'Was a package or Vite itself updated?', 'Which version of Vite? A lot changed with version 8.'],
    plain: 'On your computer everything works. After the release a page is white, a file is missing, a check suddenly answers "no". The code is the same. So the difference must lie in what happens **between** your code and the browser.',
    start: {
      know: 'You start with `npm run dev` and build with `npm run build`.',
      need: 'These are two different machines. The first one hands out your files as they are. The second one **reads everything in advance**, puts it together, replaces values and shortens names. Every mistake in this guide comes from one of these four things.'
    },
    words: [
      ['Dev server', 'Hands out single files while developing.'], ['Production build', 'The finished files in `dist`.'], ['Dynamic import', '`import(…)`: load only when needed.'], ['import.meta.glob', 'Vite collects all files that match a pattern.'], ['import.meta.env', 'Settings from the `.env` files.'], ['Static replacement', 'The name is replaced by its value while building.'], ['Minification', 'Shortens names and removes spaces.'], ['Interop', 'How old and new kinds of modules work together.'], ['vite preview', 'Shows the finished version on your computer.']
    ],
    big: [
      { figure: 'two' },
      { table: { title: 'Four differences, four kinds of mistakes', head: ['The build…', 'Then this breaks'], rows: [['reads everything in advance', 'imports whose path is only calculated while running'], ['writes in settings', 'secrets become public'], ['shortens names', 'code that asks for a name'], ['puts files together', 'order, and old packages']] } }
    ],
    lesson: [
      {
        title: 'First reproduce it',
        body: [
          { word: ['vite preview', 'Do not search on the live site. Build on your own computer and look at the result there:'] },
          { code: { label: 'terminal', lang: 'text', src: "npm run build\nnpx vite preview        shows dist, not your source code" } },
          { word: ['Dev server', 'If it is broken here as well, it comes from the **build**. If it works, it comes from the server, the settings there, or an old cache.'] },
          { word: ['Production build', 'For searching, build once with `build.minify: false` and `build.sourcemap: true`. Then you can read the code and the error message.'] },
          { think: { q: '`npm run dev` broken, `npm run build` fine. Is that also possible?', a: 'Yes, more rarely. Mostly the store of prepared packages is out of date then. `npx vite --force` makes it anew.' } }
        ]
      },
      {
        title: 'Files that nobody sees',
        body: [
          { word: ['Dynamic import', 'The build must know in advance which files are needed. With a fixed text it does. With a variable it does not:'] },
          { lines: { title: 'Does the build find the file?', lang: 'js', rows: [
            ["import('./forms/pen.js')", 'Yes. A fixed path.'],
            ['import(`./forms/${name}.js`)', 'Yes. Folder and ending are fixed: it takes along all that match.'],
            ['import(path)', '**No.** Can be anything.']
          ] } },
          'While developing the third one works as well: the server simply hands out the file when it is asked for. In `dist` it does not exist, and you get a 404.',
          'Vite warns about it. Whoever writes `/* @vite-ignore */` has switched off the warning but not solved the problem.',
          { word: ['import.meta.glob', 'The cleanest way. You get a list of all files and can check whether the wanted one is in it:'] },
          { code: { label: 'forms.js', lang: 'js', src: "const forms = import.meta.glob('./forms/*.js');\n// { './forms/pen.js': () => import('./forms/pen.js'), './forms/bag.js': … }\n\nexport async function loadForm(name) {\n  const load = forms['./forms/' + name + '.js'];\n  if (!load) throw new Error('No form for ' + name);\n  return (await load()).default;\n}" } },
          { demo: 0 },
          { think: { q: 'What is the second advantage of the list, apart from the build?', a: 'Safety. If `name` comes from the address, nobody can load an arbitrary file with it. Only what is in the list is possible.' } }
        ]
      },
      {
        title: 'Settings are written in',
        body: [
          { word: ['import.meta.env', 'In `.env` you write `VITE_API=https://api.example.com`, and in the code you read `import.meta.env.VITE_API`.'] },
          { word: ['Static replacement', 'While building, Vite replaces this place by the text. Afterwards the value is **in the JavaScript**, readable by everybody.'] },
          { stepper: 'env' },
          'Two things follow from this:',
          { ordered: ['**No secrets** with `VITE_`. A key for a payment service belongs on the server, never here.', 'The value is fixed at the **building** and not at the starting. Whoever changes `.env` on the server changes nothing.'] },
          'And a trap: `import.meta.env[name]` with a variable. The build cannot know which one is meant, so it writes in **all** of them.',
          { think: { q: 'Somebody has built in a secret key, and it was live for one hour. Is it enough to remove it?', a: 'No. Regard it as known: make a new key and switch off the old one. Files are stored in many places.' } }
        ]
      },
      {
        title: 'Names are not reliable',
        body: [
          { word: ['Minification', 'From `class NetworkError` comes `class a`. Your code does not notice, unless it **asks for the name**:'] },
          { play: { id: 'names', title: 'Try it: before and after shortening', js: "class NetworkError extends Error {}\nclass t extends Error {}                    // the same class after shortening\n\nfor (const Kind of [NetworkError, t]) {\n  const error = new Kind('offline');\n  console.log(\n    'name:', error.constructor.name === 'NetworkError',\n    '| instanceof:', error instanceof Kind,\n  );\n}\n\n// or give it a name that is a text: texts are not shortened\nclass PaymentError extends Error { name = 'PaymentError'; }\nconsole.log(new PaymentError('x').name);", task: 'Which of the three ways would you take if the error comes from another package?' } },
          'The same goes for `function.name`, for example when somebody registers functions by their name.',
          { think: { q: 'There is a setting that keeps names. Why not simply switch it on?', a: 'It makes the files larger, and the code still relies on something invisible. As an emergency exit it is fine, for example for a package that needs it.' } }
        ]
      },
      {
        title: 'Old packages',
        body: [
          { word: ['Interop', 'Many packages are still written in the old form (`module.exports = …`). If you import them with `import x from`, it must be decided what `x` is: the whole object, or its part `default`?'] },
          'Different tools have decided this differently. The typical sign:',
          { lines: { title: 'Typical messages', lang: 'text', rows: [
            ['x is not a function', '`x` is `{ default: f }` and not `f`.'],
            ['x.default is not a function', 'The other way round.'],
            ["does not provide an export named 'y'", 'The part is not recognised as an export.']
          ] } },
          'Since version 8, Vite uses the same tool for developing and building (Rolldown), so there are fewer differences. But the **decision itself** has changed for some packages. That is why one looks closely after an update.',
          { play: { id: 'interop', title: 'Try it: a guard', js: "const pick = m => typeof m === 'function' ? m : m.default;\n\nconst way1 = n => 'Rs ' + n;                       // import gives the function\nconst way2 = { default: n => 'Rs ' + n };          // import gives the object around it\n\nconsole.log(pick(way1)(5), pick(way2)(5));", task: 'This is a bandage. What would be a real solution?' } },
          { think: { q: 'So what would be the real solution?', a: 'A newer version of the package, one in the ES form, or another package. The guard only until then, with a comment.' } }
        ]
      },
      {
        title: 'Catch it before the release',
        body: [
          'All these mistakes have one thing in common: whoever only tests `npm run dev` never sees them. So test **the finished version** in the pipeline:',
          { ordered: ['Build **once**.', 'Search `dist` for secrets.', 'Start it with `vite preview`.', 'Open **every** page with Playwright, and fail on any error in the console.', 'Release exactly **these** files, do not build again.'] },
          { demo: 1 },
          { think: { q: 'Why not build again for the release?', a: 'Then you would release something that nobody has tested. A package or a setting might have changed in the meantime.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Different settings without a new build', body: [
        'If the same files are to run in the test and the live environment, load the settings while running, for example from `/config.json`. Then they are not in the code.'
      ] },
      { title: 'Case matters', body: [
        '`import \'./Button.jsx\'` for a file `button.jsx` works on most Macs and Windows computers, and fails on the Linux build server. Not a mistake of Vite, but the same feeling.'
      ] },
      { title: 'Side effects removed', body: [
        'If a package says `"sideEffects": false` and nevertheless does something when loaded, the build removes it. While developing it is there.'
      ] },
      { title: 'The base path', body: [
        'If the page is not at `/` but at `/shop/`, the build needs `base: \'/shop/\'`. Otherwise all files are looked for in the wrong place.'
      ] }
    ],
    walk: [
      'A small test that opens every page of the finished version:',
      { code: { label: 'smoke.spec.js (Playwright)', lang: 'js', src: "import { test, expect } from '@playwright/test';\n\nfor (const path of ['/', '/cart', '/orders', '/forms/pen']) {\n  test('finished version: ' + path, async ({ page }) => {\n    const problems = [];\n    page.on('pageerror', error => problems.push(error.message));\n    page.on('response', r => { if (r.status() >= 400) problems.push(r.status() + ' ' + r.url()); });\n\n    await page.goto(path);\n    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();\n    expect(problems).toEqual([]);\n  });\n}" } },
      { code: { label: 'playwright.config.js', lang: 'js', src: "export default {\n  webServer: {\n    command: 'npx vite preview --port 4173',      // dist, not the source code\n    url: 'http://localhost:4173',\n  },\n  use: { baseURL: 'http://localhost:4173' },\n};" } },
      { lines: { title: 'Which mistake does it find?', lang: 'text', rows: [
        ['pageerror', 'White page: order, interop, names.'],
        ['status >= 400', 'Missing files: imports the build has not seen.'],
        ['heading visible', 'Something was really drawn.']
      ] } },
      'And the search for secrets, one line in the pipeline:',
      { code: { label: 'pipeline', lang: 'text', src: "npm run build\n! grep -rE \"sk_live_|SECRET|PRIVATE KEY\" dist        stops if something is found\nnpx playwright test" } }
    ],
    mistakes: [
      { wrong: '`import(path)` with a free variable.', right: 'A template with a fixed folder and ending, or `import.meta.glob`.' },
      { wrong: '`/* @vite-ignore */` as a solution.', right: 'It only hides the warning.' },
      { wrong: 'A secret in `VITE_…`.', right: 'Everything there is public.' },
      { wrong: '`error.constructor.name === \'…\'`', right: '`instanceof`, or a `name` as a text.' },
      { wrong: 'Testing only `npm run dev`.', right: 'Test the finished files, and release exactly these.' }
    ],
    say: [
      'Developing and building are two machines. The first hands out files, the second reads everything in advance, writes in settings, shortens names and puts files together. Each mistake of this kind comes from one of these.',
      'First I reproduce it with `vite build` and `vite preview`, without shortening.',
      'The classics: an import with a calculated path, a secret in a `VITE_` setting, a check of a class name, an old package.',
      'And so that it does not happen again, the pipeline builds once, opens every page of the finished version, and releases exactly these files.'
    ],
    follow: [
      ['Why does Vite not simply bundle while developing as well?', 'It would have to begin again with each change. That is why it hands out single files: starting is then quick, no matter how large the app is.'],
      ['How do you read an error from shortened code?', 'With source maps. For the live version I upload them to the monitoring tool instead of making them public.'],
      ['What do you do after a large update of Vite?', 'Read the notes, run all tests on the finished version, and compare the bundle report before and after.'],
      ['Which settings may be public?', 'Everything the browser needs anyway: address of the API, public keys, switches. The question is: "May a stranger read this?"']
    ],
    quiz: [
      ['How do you look at the finished version on your computer?', '`vite build`, then `vite preview`.'],
      ['Why does `import(path)` fail after the build?', 'The build does not know which file is meant, so it is missing in `dist`.'],
      ['Who can read `VITE_KEY`?', 'Everybody. It is in the JavaScript.'],
      ['Why does `constructor.name` break?', 'Names are shortened.'],
      ['What does "x is not a function" with an old package suggest?', 'The import gives the object around it, not the function.'],
      ['Why build only once?', 'So that exactly what was tested is released.']
    ],
    takeaways: [
      'Two machines, four differences.',
      'Reproduce with preview.',
      'Paths must be recognisable in advance.',
      'VITE_ means public.',
      'Test the finished files.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 190', title: 'Two machines',
        desc: 'Dev: file by file, on request. Build: read all, replace, shorten, combine, dist.',
        caption: 'Whatever happens in the lower row, you never see while developing.',
        svg: `${T(8, 20, 'npm run dev', 'd-dim d-small')}${B(8, 28, 100, 46, 'f-blue', 'your files')}${A('M108 51 H244')}${T(176, 44, 'one by one', 'd-dim d-small d-mid')}${B(248, 28, 104, 46, 'f-green', 'browser')}${T(8, 106, 'npm run build', 'd-dim d-small')}${['read all', 'write in', 'shorten', 'combine'].map((s, i) => B(8 + i * 88, 114, 80, 46, 'f-yellow', s)).join('')}`
      }
    ],
    steppers: [
      {
        id: 'env', viewBox: '0 0 360 170', title: 'The way of a setting',
        desc: '.env VITE_API. Code import.meta.env.VITE_API. Built: the text https://api.example.com. Everybody can read it.',
        svg: frames([[1, 'In the file .env there is a value.'], [2, 'Your code reads it with import.meta.env.'], [3, 'While building, this place is replaced by the text itself.'], [4, 'The file is sent to every visitor. Everybody can open it and read the value.']].map(([n, t]) => [t, `${B(6, 14, 160, 46, 'f-grey', '.env', 'VITE_API=https:...')}${n > 1 ? B(194, 14, 160, 46, 'f-blue', 'your code', 'env.VITE_API') : ''}${n > 2 ? A('M86 60 V92') + A('M274 60 V92') + B(60, 96, 240, 50, n === 4 ? 'f-red' : 'f-yellow', 'dist/index.js', n === 4 ? 'public: https://api.example.com' : 'https://api.example.com') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Is the file in dist?',
        intro: 'There are forms/pen.js and forms/bag.js. Which imports survive the build?',
        markup: `<div class="demo-controls"><label>In the brackets of the import <select class="fd-i"><option value="0">'./forms/pen.js'</option><option value="1">\`./forms/\${name}.js\`</option><option value="2">path</option><option value="3">/* @vite-ignore */ in front of path</option><option value="4">a glob: './forms/*.js'</option></select></label></div><div class="demo-stage"><p>Developing: <b class="fd-a"></b></p><p>Finished: <b class="fd-b"></b></p></div><p class="demo-readout fd-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const R = [['works', 'pen.js', 'A fixed path. Only this one file is taken along.'], ['works', 'pen.js and bag.js', 'The build takes all files that match the pattern.'], ['works, with a warning', 'nothing: 404', 'The build cannot know what path is.'], ['works, without a warning', 'nothing: 404', 'The same mistake, only quieter.'], ['works', 'pen.js and bag.js', 'And you have a list in which you can look.']];
          function draw() { const [a, b, r] = R[$('.fd-i').value]; G.put($('.fd-a'), a); G.put($('.fd-b'), b); G.put($('.fd-r'), r); }
          $('.fd-i').addEventListener('change', draw); draw();
        },
        read: 'In the first line everything works. That is exactly why nobody notices it before the release.'
      },
      {
        title: 'Which difference is it?',
        intro: 'Works while developing, breaks afterwards. What is the reason?',
        markup: `<div class="demo-stage"><b class="wd-q"></b></div><div class="demo-controls"><button type="button" data-a="0">Reads in advance</button><button type="button" data-a="1">Writes in settings</button><button type="button" data-a="2">Shortens names</button><button type="button" data-a="3">Combines files</button><button type="button" class="wd-n">Next</button></div><p class="demo-readout wd-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const N = ['It reads everything in advance', 'It writes in settings', 'It shortens names', 'It combines files']; const Q = [['404 for forms/pen.js', 0, 'The path was calculated only while running.'], ['The live site calls the test server', 1, 'The value was fixed when building, with the wrong .env.'], ['The network error is shown as "unknown error"', 2, 'Somebody compares constructor.name.'], ['Cannot access P before initialization', 3, 'Another order in the shared file: a circle of imports.'], ['A secret key is found in the page', 1, 'It began with VITE_.']]; let at = 0;
          function draw() { G.put($('.wd-q'), Q[at][0]); G.put($('.wd-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wd-r'), (+b.dataset.a === a ? 'Right. ' : N[a] + '. ') + w); });
          $('.wd-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'If you can assign the symptom, you already know where to look.'
      }
    ],
    prereqs: [['vite-dev-vs-prod', 'what Vite does in development and in the build'], ['esm-vs-cjs', 'old and new kinds of modules'], ['esm-cycles-tdz-prod', 'when the order changes in the build']],
    related: ['vite-dev-vs-prod', 'esm-cycles-tdz-prod', 'esm-vs-cjs', 'vitest-sonarqube-coverage', 'npm-bundlers'],
    staff: [
      'Make code independent of dev/build differences instead of trying to make dev match production.',
      'Gate releases on the built artefact and deploy exactly what was tested.',
      'Review every new `VITE_` variable as public and scan bundles for secrets.',
      'Upgrade the build toolchain in its own change, with bundle diffs and full built-app tests.'
    ],
    sources: [
      ['Vite: Env variables and modes', 'https://vite.dev/guide/env-and-mode'],
      ['Vite: Features, dynamic import', 'https://vite.dev/guide/features#dynamic-import'],
      ['Vite: Glob import', 'https://vite.dev/guide/features#glob-import'],
      ['Vite: Migration from v7', 'https://vite.dev/guide/migration'],
      ['Vite: Building for production', 'https://vite.dev/guide/build'],
      ['Rolldown: keepNames', 'https://rolldown.rs/reference/OutputOptions.keepNames'],
      ['MDN: import()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import']
    ],
    portal: {
      good: ['Dev hands out single files on request; the build emits only imports it can analyse, writes `VITE_` values into the code (all of them on a dynamic read), shortens names, and combines files.', 'Template imports with a fixed folder and ending, or `import.meta.glob`; no secrets in `VITE_`; `instanceof` instead of `constructor.name`; look at old packages after an update. Build once, open every page of the finished version, release these files.'],
      code: { lang: 'js', tags: ['vite', 'bundlers', 'esm', 'debugging'], src: "const forms = import.meta.glob('./forms/*.js');          // the build sees every file\n\nexport async function loadForm(name) {\n  const load = forms[`./forms/${name}.js`];\n  if (!load) throw new Error(`No form for ${name}`);\n  return (await load()).default;\n}\n\nclass NetworkError extends Error { name = 'NetworkError'; }  // a text is not shortened\nif (error instanceof NetworkError) showOffline();" }
    }
  });
})();
