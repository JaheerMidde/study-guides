(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: dev column, build column, and a verdict line.
  const fr = (title, dev, build, note, k = 'd-dim') => `${T(360, 22, title, 'd-title d-mid')}${T(186, 48, 'vite dev', 'd-bold d-mid')}${T(534, 48, 'vite build + preview', 'd-bold d-mid')}
    ${B(12, 60, 348, 90, dev[0], ...dev[1])}${B(372, 60, 336, 90, build[0], ...build[1])}${T(360, 184, note, k + ' d-mid')}`;

  registerGuide('vite-dev-works-build-breaks', {
    schema: 2,
    id: 'vite-dev-works-build-breaks', track: 'js', order: 29, level: 'Hard',
    title: 'Works in vite dev, breaks in vite build: interop, env leaks, dynamic imports and minification',
    concepts: ['vite', 'bundlers', 'esm', 'debugging'],
    verified: '2026-12-25',
    goal: 'A sailing club\'s race entry site worked on every developer\'s machine, and the release went wrong four ways: the Laser entry form never loaded, the fee calculator broke after a Vite upgrade, the error tracker grouped every form error under a class called `w`, and a security review found a live payment key in the public JavaScript. By the end of this guide you will be able to explain what `vite dev` and `vite build` do differently, reproduce each of these failures, fix them so that dev and build agree, and add a check to CI that runs the built app before anyone else does.',
    question: ['Works in vite dev, breaks in vite build: interop, env leaks, dynamic imports and minification.'],
    ask: [
      'What does `vite dev` do **differently** from `vite build`, and why can an app work in one and not the other?',
      'Why can `import(path)` work in dev and fail after the build?',
      'Which values from `.env` end up in the **public bundle**, and how does one line put all of them there?',
      'Why do `constructor.name` checks break in production, and how do you **test the built app** in CI?'
    ],
    plain: 'The development server and the production build are two different programs that read the same code. Most of the time they agree. When they do not, the app works for the people writing it and fails for the people using it.',
    expects: [
      'That you can describe dev as serving **unbundled modules on demand** and build as **bundling, replacing and minifying** ahead of time.',
      'That you know dynamic imports must be **statically analysable** for the build to emit the files they load.',
      'That you treat every `VITE_` variable as **public**, and know what a dynamic `import.meta.env[key]` does to the bundle.',
      'That you know minification renames classes and functions, and have a fix that does not rely on names.',
      'That you can explain how **CommonJS interop** changed in Vite 8, and run the **built** app in CI.'
    ],
    words: [
      ['Dev server', '`vite dev`: serves each source file as a native ES module when the browser asks for it, without bundling your code.'],
      ['Production build', '`vite build`: follows imports ahead of time, bundles them into chunks, replaces constants and minifies.'],
      ['Rolldown', 'The bundler Vite 8 uses for both dependency pre-bundling in dev and the production build. Vite 7 used esbuild and Rollup.'],
      ['Dependency pre-bundling', 'Vite converting packages in `node_modules`, including CommonJS ones, into ES modules before serving them in dev.'],
      ['CommonJS interop', 'How a bundler answers `import x from "cjs-package"` when the package uses `module.exports`.'],
      ['`__esModule`', 'A flag that compiled CommonJS packages set to say "my real default export is `exports.default`".'],
      ['`import.meta.env`', 'The object holding Vite\'s environment values: `MODE`, `DEV`, `PROD`, `BASE_URL` and every variable starting with `VITE_`.'],
      ['Static replacement', 'The build writing a value directly into the code where `import.meta.env.VITE_X` appeared.'],
      ['Analysable dynamic import', 'An `import()` whose possible targets the build can work out from the code, such as a template string with a fixed folder and extension.'],
      ['`import.meta.glob`', 'A Vite function that lists matching files at build time and returns a loader for each.'],
      ['`/* @vite-ignore */`', 'A comment that silences Vite\'s warning about an import it cannot analyse. It does not make the build include the file.'],
      ['Minification', 'Shrinking code for production, which includes renaming local variables, functions and classes to short names.'],
      ['`keepNames`', 'A bundler option that preserves the `name` of functions and classes after minifying, at some cost in size.'],
      ['`vite preview`', 'A local server for the built `dist` folder, so tests can run against what users get.']
    ],
    prereqs: [['vite-dev-vs-prod', 'what Vite does in development and in production'], ['esm-vs-cjs', 'ES modules, CommonJS and interop'], ['esm-cycles-tdz-prod', 'module order changes in production builds']],
    analogy: {
      title: 'the club\'s rehearsal and race day',
      paras: [
        'In rehearsal, the race officer fetches whatever they need from the clubhouse the moment they need it: the Laser form, the tide table, the old fee sheet. On race day, everything that will be used has been packed into the committee boat in the morning. Anything nobody wrote on the packing list stays ashore.',
        'Four things go wrong on race day that never went wrong in rehearsal: a form that was fetched by asking "whatever is called Laser" was never packed, the new fee sheet was read a different way, every name tag was shortened to save space, and somebody packed the treasurer\'s bank details because they put "pack the whole folder" instead of "pack the race date".'
      ]
    },
    figures: [
      {
        id: 'two', viewBox: '0 0 720 250', title: 'Two programs read the same code',
        desc: 'Left, vite dev: the browser asks for main.js, the server transforms that one file and sends it, then the browser asks for each import, including files picked at run time; dependencies are pre-bundled; nothing is minified. Right, vite build: the bundler follows every import it can see ahead of time, writes chunks, replaces import.meta.env values, minifies, and anything it could not see is not in dist.',
        caption: 'Dev answers requests as they come. Build decides **in advance** what exists, what each value is and what everything is called.',
        svg: `${T(180, 24, 'vite dev', 'd-title d-mid')}${T(540, 24, 'vite build', 'd-title d-mid')}
          ${[['browser asks for each file', 'even ones chosen at run time'], ['one file transformed per request', 'your code stays unbundled'], ['packages pre-bundled', 'CommonJS turned into ESM'], ['nothing minified', 'names stay as written']].map(([a, b], i) => B(12, 38 + i * 52, 336, 44, 'f-blue', [a, R], [b, S])).join('')}
          ${[['imports followed ahead of time', 'only what it can see'], ['chunks written to dist', 'unseen files are missing'], ['env values written into code', 'replaced or inlined'], ['minified', 'names shortened']].map(([a, b], i) => B(372, 38 + i * 52, 336, 44, 'f-orange', [a, R], [b, S])).join('')}`
      },
      {
        id: 'imports', viewBox: '0 0 720 270', title: 'Which dynamic imports the build can follow',
        desc: 'Five ways to load the Laser form. A template string with a fixed folder and extension: works in dev and build. import.meta.glob of the forms folder: works in both. A string built by concatenation: works in dev; the build cannot analyse it, the file is not emitted. The same with the vite-ignore comment: dev warning gone, build still fails. A fully variable path: works in dev, fails in build.',
        caption: 'Measured with Vite 7.3.8 and 8.4.6: only the forms the build can **see** were written to `dist`. The warning appears in the dev terminal, never in the build.',
        svg: `${T(310, 22, 'import form', 'd-bold d-mid')}${T(560, 22, 'dev', 'd-bold d-mid')}${T(660, 22, 'build', 'd-bold d-mid')}
          ${[['import(`./forms/${boat}.js`)', true, true], ["import.meta.glob('./forms/*.js')", true, true], ["import('./forms/' + boat + '.js')", true, false], ['import(/* @vite-ignore */ path)', true, false], ['import(userChoice)', true, false]]
            .map(([c, d, b], i) => { const y = 34 + i * 42; return `${B(12, y, 500, 36, 'f-grey', [c, 'd-mono d-small'])}${B(520, y, 80, 36, d ? 'f-green' : 'f-red', [d ? 'works' : 'fails', R])}${B(620, y, 88, 36, b ? 'f-green' : 'f-red', [b ? 'works' : 'missing', R])}`; }).join('')}
          ${T(360, 262, 'the vite-ignore comment only hides the dev warning', 'd-warn d-small d-mid')}`
      },
      {
        id: 'env', viewBox: '0 0 720 244', title: 'What .env puts into the public bundle',
        desc: 'The .env file has VITE_RACE_DAY, VITE_PAYMENTS_SECRET and RESULTS_DB_PASSWORD. With only static access to import.meta.env.VITE_RACE_DAY, the bundle contains the race date only. With one dynamic access, import.meta.env[key], the build inlines the whole env object, so the payment secret is in the bundle too. RESULTS_DB_PASSWORD has no VITE_ prefix and never appears.',
        caption: 'Every `VITE_` value is public. A single dynamic `import.meta.env[key]` makes the build write **all** of them into the bundle.',
        svg: `${B(12, 16, 220, 120, 'f-grey', ['.env', 'd-bold'], ['VITE_RACE_DAY', 'd-mono d-small'], ['VITE_PAYMENTS_SECRET', 'd-mono d-small'], ['RESULTS_DB_PASSWORD', 'd-mono d-small'])}
          ${A('M232 60 H300')}${A('M232 110 H300')}
          ${B(304, 16, 404, 72, 'f-green', ['only import.meta.env.VITE_RACE_DAY', 'd-mono d-small'], ['bundle: "2027-04-03", nothing else', R])}
          ${B(304, 100, 404, 72, 'f-red', ['plus one import.meta.env[key]', 'd-mono d-small'], ['bundle: the whole env object, secret included', R])}
          ${T(360, 204, 'RESULTS_DB_PASSWORD has no VITE_ prefix: it never reached the bundle in any build', 'd-good d-small d-mid')}${T(360, 228, 'Vite 7.3.8 and 8.4.6, checked with grep over dist', 'd-dim d-small d-mid')}`
      },
      {
        id: 'names', viewBox: '0 0 720 222', title: 'Names after minifying',
        desc: 'class EntryForm and function validateEntry. In dev their names are EntryForm and validateEntry. In the Vite 7 build they became x and z, in the Vite 8 build w and T. With keepNames, set through esbuild options in Vite 7 and Rolldown output options in Vite 8, the names stayed, and the entry chunk grew by about 520 and 575 bytes.',
        caption: 'Production names are whatever the minifier picked. Compare with `instanceof` or an explicit property, or turn on `keepNames` for the right bundler.',
        svg: `${[['vite dev', 'EntryForm', 'validateEntry', 'f-green'], ['Vite 7 build', 'x', 'z', 'f-red'], ['Vite 8 build', 'w', 'T', 'f-red'], ['with keepNames', 'EntryForm', 'validateEntry', 'f-green']].map(([h, a, b, k], i) => `${T(96 + i * 176, 26, h, 'd-title d-mid')}${B(12 + i * 176, 40, 168, 110, k, ['class name', S], [a, M], ['function name', S], [b, M])}`).join('')}
          ${T(360, 178, 'Vite 7: esbuild.keepNames, about +520 bytes', 'd-dim d-small d-mid')}${T(360, 200, 'Vite 8: build.rolldownOptions.output.keepNames, about +575 bytes', 'd-dim d-small d-mid')}`
      },
      {
        id: 'interop', viewBox: '0 0 720 240', title: 'One CommonJS package, two answers',
        desc: 'The package babel-fee sets __esModule and exports.default. In a project whose package.json says type module: Vite 7 gave the function in dev and build; Vite 8 gave the whole exports object in dev and build, so calling it threw a TypeError. Without type module, or with legacy.inconsistentCjsInterop, Vite 8 gave the function. Plain module.exports = function worked everywhere.',
        caption: 'Vite 8 made dev and build agree, following Node\'s rule for ES modules importing CommonJS. A package that worked in Vite 7 can throw in **both** after the upgrade.',
        svg: `${B(12, 16, 696, 40, 'f-grey', ['exports.__esModule = true; exports.default = entryFee', 'd-mono d-small'])}
          ${[['Vite 7, dev and build', 'f-green', 'entryFee(\'Laser\') = 12'], ['Vite 8, type: module', 'f-red', 'TypeError: not a function'], ['Vite 8, no type: module', 'f-green', '12'], ['Vite 8, legacy.inconsistentCjsInterop', 'f-green', '12']].map(([a, k, b], i) => B(12 + (i % 2) * 354, 72 + Math.floor(i / 2) * 76, 342, 64, k, [a, 'd-bold d-small'], [b, 'd-mono d-small'])).join('')}
          ${T(360, 232, 'import babelFee from \'babel-fee\'; babelFee(\'Laser\')', 'd-mono d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'release', viewBox: '0 0 720 200', title: 'One release, four surprises',
      desc: 'Seven frames comparing dev and the built site. 1: dev, every page works for Ines. 2: the Laser form: dev fetches forms/Laser.js on demand; the build never emitted it. 3: the fee: after the Vite 8 upgrade, both dev and build throw, because the CommonJS default import changed. 4: names: dev reports EntryForm, the build reports w. 5: env: dev exposes values in memory; the built bundle contains the payment key. 6: the fixes: glob import, interop guard, explicit name, static env with no secret. 7: CI builds, runs the built pages and greps dist for secrets before release.',
      svg: `<g class="step-frame" data-caption="Step 1: Ines runs vite dev. The race entry page loads, the fee shows 12 pounds for a Laser, the Laser form opens, and the console is clean. Nothing here runs the code the way users will.">${fr('the release candidate', ['f-green', [['every page works', 'd-bold'], ['fee £12, Laser form opens', R]]], ['f-grey', [['not run yet', S]]], 'dev only proves the dev server works')}</g>
        <g class="step-frame" data-caption="Step 2: the form loader builds a path with string concatenation and has a vite-ignore comment. Dev fetched forms/Laser.js when asked. The build could not see which forms might be needed and emitted none of them, so the request fails.">${fr('the Laser entry form', ['f-green', [['import(path)', M], ['server sends forms/Laser.js', R]]], ['f-red', [['forms/Laser.js missing', 'd-bold'], ['never written to dist', R]]], 'the build only emits imports it can see', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 3: the fee comes from an old CommonJS package compiled by Babel. After the upgrade to Vite 8, the default import is the whole exports object in a type module project, in dev and build alike: TypeError, not a function.">${fr('the entry fee, after upgrading to Vite 8', ['f-red', [['babelFee is not a function', 'd-mono d-small']]], ['f-red', [['(0 , m.default) is', 'd-mono d-small'], ['not a function', 'd-mono d-small']]], 'Vite 8 agrees with itself, not with Vite 7', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: the error tracker groups form errors by err.constructor.name and the form code checks form.constructor.name. In dev the name is EntryForm; in the Vite 8 build it is w, so the check fails and every report says w.">${fr('names in error reports', ['f-green', [['EntryForm', M]]], ['f-red', [['w', M], ['minifier renamed it', R]]], 'never branch on a minified name', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: a lookup helper read import.meta.env[key] to fetch settings by name. The build answered by writing the whole env object into the bundle, including VITE_PAYMENTS_SECRET, a live payment key that should never have had the VITE_ prefix.">${fr('environment values', ['f-grey', [['values in the dev server', R], ['not published', S]]], ['f-red', [['sk_live key in', 'd-bold'], ['assets/index-….js', M]]], 'anything prefixed VITE_ is published', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: the fixes. Forms load through import.meta.glob, the fee uses a guard that accepts either interop, EntryForm carries an explicit static name, settings use static import.meta.env.VITE_RACE_DAY, and the payment key moved to the server and was rotated.">${fr('after the fixes', ['f-green', [['same result', 'd-bold'], ['fee £12, Laser form', R]]], ['f-green', [['same result', 'd-bold'], ['no secret in dist', R]]], 'dev and build now agree, in Vite 7 and Vite 8', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: CI now runs vite build, serves dist with vite preview, opens each page in a browser test, fails on console errors, and greps dist for anything that looks like a key. Problems show up in the pull request, not on race day.">${fr('in CI, before release', ['f-grey', [['dev server not used', S]]], ['f-green', [['build, preview, test', 'd-bold'], ['grep dist for secrets', R]]], 'test what users get', 'd-good')}</g>`
    }],
    bigPicture: [
      '`vite dev` and `vite build` share a config and plugins, but they do different jobs. Dev waits for the browser to ask for a file, transforms that one file, and sends it; your own code is never bundled, values in `import.meta.env` are an object in memory, and nothing is renamed. Build reads the whole program ahead of time and produces a fixed set of files in which every value and every name has been decided.',
      { figure: 'two' },
      'So the questions to ask about a prod-only bug are always the same. Could the build **see** everything the code loads? Did it **replace** a value differently from the dev server? Did **minifying** change something the code relies on? Did a **dependency** get converted differently? And did the **order** of modules change, which the guide on ESM cycles covers. Vite 8 removed one big source of differences by using Rolldown for both dev pre-bundling and the build, but dev is still unbundled and the build still replaces and minifies.'
    ],
    stepsIntro: ['The site is `sail.example/club/`, the race entry page of the Saltmarsh Sailing Club, served under the base path `/club/`. Bram, the race officer, opens entries for the race on 3 April 2027; a Laser entry costs £12, other classes £10. Ines maintains the code. Each case below was run through the real dev server (modules fetched from it and run in Node 24.24.0) and through the real build, with Vite 7.3.8 and Vite 8.4.6.'],
    steps: [
      {
        title: 'reproduce the difference, not the symptom',
        body: [
          'A bug that only appears in production is first a question about which of the two programs is right. Build the app, serve it with `vite preview`, and open it with the browser console open; if it fails there, it is a build difference, not a server or hosting problem. Then cut the failing code down to a small file and compare what the dev server sends for it with what ends up in `dist`.',
          'Turn off minification for that comparison (`build.minify: false`) so the output is readable, but remember to test the minified build too, because minifying is one of the differences. Source maps (`build.sourcemap: \'hidden\'` uploaded to the error tracker) make the production stack traces readable without publishing your source.'
        ]
      },
      {
        title: 'follow the release through dev and build',
        body: [
          { stepper: 'release' },
          'None of the four problems could have been found by using the site in dev, because dev did nothing wrong. Each one is a decision the build makes ahead of time: which files to emit, which value to write, which name to keep, and how to read a CommonJS package. The next four steps take them one at a time.'
        ]
      },
      {
        title: 'make every dynamic import visible to the build',
        body: [
          { figure: 'imports' },
          'The form loader computed `const path = \'./forms/\' + boat + \'.js\'` and called `import(path)`. In dev the browser asked the server for `/club/src/forms/Laser.js` and got it. The build cannot run your code, so it cannot know that `path` might be `./forms/Laser.js`; it emitted no form files at all, and the built page failed with a missing module. In the Node run, the error was `Cannot find module …/dist/assets/forms/Laser.js`; a browser reports a failed fetch for the same file.',
          'Vite warned about it, but only in the dev server\'s terminal, and the warning text suggested `/* @vite-ignore */` "if this is intended". Someone had added it. The build printed nothing. The fix is to write the import so the build can list the candidates: a template string with a fixed folder and extension, `import(\`./forms/${boat}.js\`)`, or `import.meta.glob(\'./forms/*.js\')`, which also lets you reject an unknown class with a clear message.',
          { callout: { kind: 'warn', paras: ['Treat `/* @vite-ignore */` as a promise that the file will exist at that URL at run time, for example a plugin loaded from a CDN. It never means "include this file in the build".'] } }
        ]
      },
      {
        title: 'treat every VITE_ value as public',
        body: [
          { figure: 'env' },
          'Vite exposes only variables whose names start with `VITE_` to client code, and the build writes their values into the JavaScript. That is the whole design: they are configuration for the browser, so anyone can read them. `VITE_PAYMENTS_SECRET` was published because of its name, not because of a bug.',
          'How much gets published depends on how the code reads it. With only static reads like `import.meta.env.VITE_RACE_DAY`, the Vite 7 and Vite 8 bundles contained the race date and no other value. One dynamic read, `import.meta.env[key]`, made both builds inline the entire env object, including the payment key. Contrary to a common claim, the dynamic read did not return `undefined`: it worked in dev and build, which is exactly why nobody noticed. `RESULTS_DB_PASSWORD`, without the prefix, never appeared in any build.',
          'Keep secrets on the server, rotate any key that was ever in a bundle, and add a CI step that greps `dist` for key patterns. For values that change per deployment, load a small runtime config file instead of rebuilding.'
        ]
      },
      {
        title: 'stop relying on names that the minifier changes',
        body: [
          { figure: 'names' },
          'Minifiers rename local functions and classes because the names are not needed to run the code. In the measured builds, `EntryForm` became `x` with Vite 7 and `w` with Vite 8, and `validateEntry` became `z` and `T`. Code that checked `form.constructor.name === \'EntryForm\'` failed, and the error tracker grouped every report under `w`.',
          'Compare with `instanceof`, or give the class an explicit property such as `static kind = \'EntryForm\'` that the minifier leaves alone. If you really need `.name`, turn on `keepNames`, but for the bundler that actually minifies: `esbuild.keepNames` worked for Vite 7 and did nothing in Vite 8, while `build.rolldownOptions.output.keepNames` worked for Vite 8 and did nothing in Vite 7. Each added a little over 500 bytes to this small entry chunk, about 12%.'
        ]
      },
      {
        title: 'check CommonJS dependencies after a Vite upgrade',
        body: [
          { figure: 'interop' },
          'The fee calculator came from `babel-fee`, an old package compiled from ES modules to CommonJS by Babel: it sets `__esModule` and puts the function on `exports.default`. Vite 7 answered `import babelFee from \'babel-fee\'` with the function, in dev and in build. Vite 8, in a project whose `package.json` says `"type": "module"`, answered with the whole exports object, in dev and in build, so `babelFee(\'Laser\')` threw a `TypeError`. Without `"type": "module"`, or with `legacy.inconsistentCjsInterop: true`, Vite 8 returned the function again.',
          'Vite 8\'s types describe the old behaviour as inconsistent, because Vite 7\'s dev pre-bundling (esbuild) and build (Rollup\'s CommonJS plugin) could answer differently for some packages. With the three package shapes tried here they agreed; the upgrade, not dev against build, is what changed the answer. The durable fixes are a package with a real ES module build, or a small guard: `typeof m === \'function\' ? m : m.default`.'
        ]
      },
      {
        title: 'run the built app in CI',
        body: [
          'Every problem above was visible the moment the built site ran. So make CI do that: `vite build`, then `vite preview` or the real container, then a browser test that opens each page, including rarely used ones, and fails on any console error or failed request. Add the grep for secrets over `dist`, and keep a short list of lint rules for the patterns that bit you, such as banning `@vite-ignore` without a comment explaining why.',
          'After any Vite or bundler upgrade, rerun the same checks and read the changelog\'s migration notes: Vite 8\'s switch to Rolldown changed CommonJS interop, the default minifier and option names such as `rolldownOptions`.'
        ]
      }
    ],
    staffIntro: 'A staff-level answer adds four points: dev parity as a non-goal, a release gate built on the real artefact, ownership of configuration, and upgrade discipline for the build toolchain.',
    staffPoints: [
      { title: 'Do not try to make dev identical to production', body: [
        'Dev is fast because it does not bundle, replace or minify. Making it do those things would make it slow, and the differences would just move. Accept that dev is for writing code and the build is the product.',
        'What you can do is make the code independent of the differences: analysable imports, no secrets in client variables, no logic on names, explicit interop. Each rule removes one class of surprise for good.'
      ] },
      { title: 'Gate releases on the built artefact', body: [
        'The same `dist` that passes CI should be the one deployed: build once, test it, promote it. Rebuilding for production after testing a staging build reintroduces the risk, especially when environment values are baked in at build time.',
        { callout: { kind: 'staff', paras: ['Runtime configuration, a small JSON file fetched at start-up, lets one artefact serve staging and production. It also keeps per-environment values out of the bundle.'] } }
      ] },
      { title: 'Own the configuration and its secrets', body: [
        'Decide who may add a `VITE_` variable and review every new one as a public value. Scan bundles for key patterns in CI, and when a key is found, rotate it first and remove it second, because the old bundle may be cached by browsers and CDNs.',
        'Keep source maps out of the public site, but upload them to the error tracker, so minified stacks are readable by you and nobody else.'
      ] },
      { title: 'Upgrade the build toolchain on purpose', body: [
        'A major Vite version can change the bundler, the minifier, interop rules and option names. Upgrade in its own pull request, diff the bundle (size and chunk list), and run the full built-app tests.',
        'Pin the versions, and record known behaviour, like the CommonJS interop change, in the repository so the next upgrade starts from it.'
      ] }
    ],
    walks: [
      { label: 'race entry, before: four build-only problems in one file', lang: 'js',
        code: `// src/main.js (before): Saltmarsh Sailing Club race entry, sail.example/club/
import babelFee from 'babel-fee';                    // CommonJS: __esModule + exports.default

export const entryFee = boatClass => babelFee(boatClass);      // £12 Laser, £10 others

export function loadForm(boatClass) {
  const path = './forms/' + boatClass + '.js';
  return import(/* @vite-ignore */ path);            // "fixed" the dev warning
}

class EntryForm { /* fields, validation */ }
export function isEntryForm(form) {
  return form.constructor.name === 'EntryForm';     // also used to group error reports
}

export function setting(name) {
  return import.meta.env['VITE_' + name];            // setting('RACE_DAY'), setting('PAYMENTS_SECRET')
}

// .env
// VITE_RACE_DAY=2027-04-03
// VITE_PAYMENTS_SECRET=sk_live_…        <- a live payment key with a public prefix
// RESULTS_DB_PASSWORD=…

// vite.config.js
// export default { base: '/club/' }`,
        notes: [
          'Every line works in `vite dev`: the server sends whichever form is asked for, Vite 7 unwraps the Babel default export, names are untouched, and env values are an object in memory.',
          'The build cannot list the forms, so none are emitted. A minified build renames `EntryForm`. The dynamic `import.meta.env[...]` makes the build inline every `VITE_` value, and one of them is a secret.',
          'After upgrading to Vite 8 in this `"type": "module"` project, `babelFee` became the exports object, in dev and build.'
        ] },
      { label: 'probe.js: the same checks through the dev server and the build', lang: 'js',
        code: `// probe.js: each line records what one pattern gives. The harness serves this file with
// vite dev (fetching every module from the dev server and running it in Node 24.24.0, as a
// browser would) and runs the built dist/assets/index-*.js, for Vite 7.3.8 and Vite 8.4.6.
import legacyFee from 'legacy-fee';                  // module.exports = function
import babelFee from 'babel-fee';                    // __esModule + exports.default
const out = {}, tryIt = (k, f) => { try { out[k] = f(); } catch (e) { out[k] = e.constructor.name + ': ' + e.message; } };
tryIt('legacy default()', () => legacyFee('Laser'));
tryIt('babel default()', () => babelFee('Laser'));
const key = 'VITE_RACE_DAY';
tryIt('env dynamic', () => import.meta.env[key]);
class EntryForm {}
function validateEntry() {}
tryIt('class name', () => EntryForm.name);
tryIt('function name', () => validateEntry.name);
const boat = ['La', 'ser'].join('');
const tpl = import(\`./forms/\${boat}.js\`).then(m => m.form, e => e.message);
const path = './forms/' + boat + '.js';
const opaque = import(/* @vite-ignore */ path).then(m => m.form, e => e.message);
globalThis.done = Promise.all([tpl, opaque]).then(([a, b]) => { out.template = a; out.opaque = b; globalThis.out = out; });

// Results (project with "type": "module", base '/club/'):
//                       Vite 7 dev      Vite 7 build    Vite 8 dev                      Vite 8 build
// legacy default()      12              12              12                              12
// babel default()       12              12              TypeError: babelFee is not      TypeError: (0 , p.default)
//                                                       a function                      is not a function
// env dynamic           2027-04-03      2027-04-03      2027-04-03                      2027-04-03
// class name            EntryForm       C               EntryForm                       S
// function name         validateEntry   V               validateEntry                   C
// template import       Laser entry form (all four)
// opaque import         Laser entry     Cannot find     Laser entry form                Cannot find module
//                       form            module …/dist/assets/forms/Laser.js (both builds)`,
        notes: [
          'The harness used the real dev server for the dev columns: it fetched each module exactly as Vite served it to a browser, then ran them, so the interop and env code are Vite\'s own output.',
          'Dev and build disagree on names and on the opaque import in both versions. Vite 7 and Vite 8 disagree on the Babel-style default import, but each version agrees with itself.',
          'The minified letters depend on the code around them: in the full race entry app the same class became `x` and `w`. The dynamic env read returned the date everywhere; its cost is in the bundle, as the next walk shows.'
        ] },
      { label: 'checking dist for secrets and names', lang: 'bash',
        code: `# After vite build, from the project folder (Vite 8.4.6 shown; Vite 7.3.8 gave the same answers)
$ grep -rl 'sk_live_' dist
dist/assets/index-am1fWM-e.js

$ grep -o 'VITE_PAYMENTS_SECRET:[^,]*' dist/assets/index-*.js
VITE_PAYMENTS_SECRET:\`sk_live_saltmarsh_12345\`

$ grep -rl 'RESULTS_DB_PASSWORD\\|never-in-the-bundle' dist || echo 'not in dist'
not in dist

# The same project with the dynamic import.meta.env[key] line removed:
$ grep -rl 'sk_live_' dist || echo 'not in dist'
not in dist
$ grep -rl '2027-04-03' dist
dist/assets/index-ls9uoE12.js

# keepNames, Vite 7 (esbuild.keepNames) and Vite 8 (build.rolldownOptions.output.keepNames):
#   class name EntryForm, function name validateEntry
#   entry chunk 4,325 -> 4,845 bytes (Vite 7), 4,884 -> 5,459 bytes (Vite 8)
# Swapped options (esbuild.keepNames in Vite 8, rolldown keepNames in Vite 7): names still minified`,
        notes: [
          'The payment key was in the entry chunk because one helper read `import.meta.env` dynamically; the build wrote the whole object, keys and values, into the code.',
          'Without that line, only the value that was read statically reached `dist`. A variable without the `VITE_` prefix never did.',
          '`keepNames` works only when set for the bundler that minifies in that Vite version, which changed between 7 and 8.'
        ] },
      { label: 'race entry, after: the build sees what dev sees', lang: 'js',
        code: `// src/main.js (after): Saltmarsh Sailing Club race entry
import feeModule from 'babel-fee';
const entryFee = typeof feeModule === 'function' ? feeModule : feeModule.default;   // either interop

const forms = import.meta.glob('./forms/*.js');                   // the build sees every form file
function loadForm(boatClass) {
  const load = forms[\`./forms/\${boatClass}.js\`];
  if (!load) return Promise.reject(new Error(\`No entry form for \${boatClass}\`));
  return load().then(m => m.form);
}

class EntryForm { static kind = 'EntryForm'; }                    // explicit name, survives minifying
const raceDay = import.meta.env.VITE_RACE_DAY;                     // static access, public value only

const out = { fee: entryFee('Laser'), kind: new EntryForm().constructor.kind, raceDay };
globalThis.done = Promise.all([loadForm('Laser'), loadForm('Mirror').catch(e => e.message)])
  .then(([laser, mirror]) => { out.laser = laser; out.mirror = mirror; globalThis.out = out; });

// .env now holds only VITE_RACE_DAY=2027-04-03; the payment key lives on the server and was rotated.
// CI: vite build && vite preview, a browser test per page, and grep -rl 'sk_live_' dist must find nothing.

// Result in Vite 7 dev, Vite 7 build, Vite 8 dev and Vite 8 build (all four identical):
// fee 12 | kind EntryForm | raceDay 2027-04-03 | laser Laser entry form | mirror No entry form for Mirror
// grep for sk_live_ over dist: no match in either build`,
        notes: [
          '`import.meta.glob` gives the build a list of loaders, so every form is emitted, and an unknown class gets a clear error instead of a failed request.',
          'The guard accepts both interop answers, so the code works on Vite 7 and Vite 8 alike; switching to a package with a real ES module build would remove the guard.',
          'An explicit static property replaces the name check, and the env read is static and public. All four runs printed the same line.'
        ] }
    ],
    demos: [
      {
        title: 'Can the build see this import?',
        intro: 'Choose how the form loader writes its import. The demo applies the rules Vite documents for analysing dynamic imports to that expression and shows what dev and build do with it, as measured with Vite 7 and 8.',
        markup: `<div class="demo-controls"><label>Import written as <select class="di-form"><option value="tpl">import&#40;\`./forms/\${boat}.js\`)</option><option value="glob">import.meta.glob('./forms/*.js')</option><option value="concat">import&#40;'./forms/' + boat + '.js')</option><option value="ignore">import&#40;/* @vite-ignore */ path)</option><option value="deep">import&#40;\`./\${folder}/\${boat}.js\`)</option><option value="noext">import&#40;\`./forms/\${boat}\`)</option></select></label></div>
          <div class="demo-stage"><p>Dev: <strong class="di-dev"></strong></p><p>Build: <strong class="di-build"></strong></p><p>Warning: <strong class="di-warn"></strong></p></div><p class="demo-readout di-read" aria-live="polite"></p>`,
        css: '.di-build.is-bad{color:#f87171}.di-build.is-good{color:#4ade80}:root[data-theme="light"] .di-build.is-bad{color:#b91c1c}:root[data-theme="light"] .di-build.is-good{color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const expr = { tpl: '`./forms/${boat}.js`', glob: "glob('./forms/*.js')", concat: "'./forms/' + boat + '.js'", ignore: '/* @vite-ignore */ path', deep: '`./${folder}/${boat}.js`', noext: '`./forms/${boat}`' };
          // Vite's documented rules for a variable dynamic import: a template string, starting with ./ or ../,
          // with a fixed folder before the first variable, and a file extension at the end.
          function analyse(e) {
            if (e.startsWith('glob(')) return { ok: true, why: 'import.meta.glob lists the matching files at build time.' };
            const ignored = e.includes('@vite-ignore');
            if (!e.startsWith('`')) return { ok: false, warn: !ignored, why: ignored ? 'The comment hides the warning; the build still cannot tell which file this is.' : 'Not a template string, so the build cannot work out the candidates.' };
            const body = e.slice(1, -1);
            if (!/^\.\.?\//.test(body)) return { ok: false, warn: true, why: 'It must start with ./ or ../ so the files are relative to this module.' };
            if (/^\.\.?\/\$\{/.test(body)) return { ok: false, warn: true, why: 'The folder itself is a variable, so the build would have to include every folder. Vite requires a fixed folder.' };
            if (!/\.[a-z]+$/.test(body)) return { ok: false, warn: true, why: 'There is no file extension, so the build cannot tell which files match.' };
            return { ok: true, why: 'A fixed folder and extension let the build list ./forms/*.js and emit each one.' };
          }
          function run() {
            const k = $('.di-form').value, r = analyse(expr[k]);
            G.put($('.di-dev'), 'works: the server sends whichever file is asked for');
            G.put($('.di-build'), r.ok ? 'works: every candidate is emitted' : 'fails: the form file is not in dist');
            $('.di-build').classList.toggle('is-bad', !r.ok); $('.di-build').classList.toggle('is-good', r.ok);
            G.put($('.di-warn'), r.ok ? 'none' : r.warn ? 'in the dev terminal only' : 'none, hidden by the comment');
            G.put($('.di-read'), r.why);
          }
          $('.di-form').addEventListener('change', run);
          run();
        },
        read: 'Every form works in dev. Only the template string with a fixed folder and extension, and import.meta.glob, survive the build; the vite-ignore comment just removes the warning.'
      },
      {
        title: 'What does the bundle contain?',
        intro: 'Tick the ways your code reads environment values. The demo performs the replacement Vite\'s build does, static reads become their value and any other use of import.meta.env becomes the whole object, and shows the resulting code.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="ev-static" checked> import.meta.env.VITE_RACE_DAY</label><label><input type="checkbox" class="ev-dyn"> import.meta.env[key]</label><label><input type="checkbox" class="ev-log"> console.log(import.meta.env)</label><label><input type="checkbox" class="ev-prefix" checked> secret named VITE_PAYMENTS_SECRET (untick: PAYMENTS_SECRET)</label></div>
          <div class="demo-stage"><p>Bundle:</p><div class="ev-out" tabindex="0" role="region" aria-label="Bundle code"></div><p>Secret in bundle: <strong class="ev-secret"></strong></p></div><p class="demo-readout ev-read" aria-live="polite"></p>`,
        css: '.ev-out{white-space:pre-wrap;font-family:ui-monospace,monospace;font-size:.8rem}.ev-secret.is-bad{color:#f87171}:root[data-theme="light"] .ev-secret.is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() {
            const env = { BASE_URL: '/club/', MODE: 'production', DEV: false, PROD: true };
            const file = { VITE_RACE_DAY: '2027-04-03', RESULTS_DB_PASSWORD: 'never-in-the-bundle' };
            file[$('.ev-prefix').checked ? 'VITE_PAYMENTS_SECRET' : 'PAYMENTS_SECRET'] = 'sk_live_saltmarsh_12345';
            for (const [k, v] of Object.entries(file)) if (k.startsWith('VITE_')) env[k] = v;   // only VITE_ reaches client code
            const src = [];
            if ($('.ev-static').checked) src.push('const raceDay = import.meta.env.VITE_RACE_DAY;');
            if ($('.ev-dyn').checked) src.push('const value = import.meta.env[key];');
            if ($('.ev-log').checked) src.push('console.log(import.meta.env);');
            const whole = JSON.stringify(env);
            const out = src.map(line => line
              .replace(/import\.meta\.env\.(\w+)/g, (m, k) => k in env ? JSON.stringify(env[k]) : 'undefined')
              .replace(/import\.meta\.env/g, whole));
            const code = out.join('\n') || '// no env reads';
            G.put($('.ev-out'), code);
            const leaked = code.includes('sk_live_');
            G.put($('.ev-secret'), leaked ? 'yes' : 'no'); $('.ev-secret').classList.toggle('is-bad', leaked);
            G.put($('.ev-read'), leaked ? 'The whole env object was written into the bundle, and the secret came with it because its name starts with VITE_.' : $('.ev-prefix').checked && !($('.ev-dyn').checked || $('.ev-log').checked) ? 'Only values read statically are written, but the secret is still one dynamic read away from being published.' : 'Without the VITE_ prefix the secret never reaches client code.');
          }
          for (const s of ['.ev-static', '.ev-dyn', '.ev-log', '.ev-prefix']) $(s).addEventListener('change', run);
          run();
        },
        read: 'With only the static read, the bundle holds the race date. Tick the dynamic read and the whole object, secret included, appears. Untick the VITE_ prefix and the secret disappears whatever the code does.'
      }
    ],
    mistakes: [
      { wrong: 'If it works in `vite dev`, the build will work.', right: 'Dev serves files on demand and does not replace or minify. Run the built app, with `vite preview`, before trusting it.' },
      { wrong: '`/* @vite-ignore */` fixes the dynamic import warning.', right: 'It only hides the warning. Write a template string with a fixed folder and extension, or use `import.meta.glob`.' },
      { wrong: '`import.meta.env[key]` returns `undefined` in the build.', right: 'In Vite 7.3.8 and 8.4.6 it returned the value, by inlining the whole env object, every `VITE_` value included.' },
      { wrong: 'A secret in `.env` is safe because the file is not committed.', right: 'Any variable with the `VITE_` prefix is written into the public JavaScript. Keep secrets on the server and rotate leaked ones.' },
      { wrong: '`err.constructor.name` is a stable way to identify a class.', right: 'Minifiers rename classes. Use `instanceof`, an explicit property, or `keepNames` set for the right bundler.' },
      { wrong: 'Vite 8 behaves like Vite 7 for CommonJS packages.', right: 'Vite 8 aligned dev and build on Node-style interop; Babel-style defaults can come back as the exports object.' },
      { wrong: 'Testing the staging build is enough; production can be rebuilt.', right: 'Env values are baked in at build time. Build once, test that artefact, and deploy the same one.' }
    ],
    say: [
      'Vite dev serves each source file as a native module on request and pre-bundles dependencies, without bundling my code, replacing values or minifying. Vite build reads everything ahead of time, emits chunks, writes env values into the code and minifies. Prod-only bugs come from those decisions.',
      'The common ones are dynamic imports the build cannot analyse, so the file is never emitted; env handling, where every VITE_ value is public and a dynamic import.meta.env read inlines all of them; minification renaming classes so name checks fail; CommonJS interop, which changed in Vite 8; and module order in chunks.',
      'I fix them in the code so they cannot recur: template-string or glob imports, static env reads with no secrets, instanceof or explicit names instead of constructor.name, and a guard or an ESM package for interop.',
      'And I make CI build once, serve dist with vite preview, run browser tests on every page, grep dist for secrets, and deploy that same artefact, rerunning everything after a bundler upgrade.'
    ],
    follow: [
      ['Why did Vite 8 switch to Rolldown for both dev and build?', 'Vite 7 used esbuild to pre-bundle dependencies in dev and Rollup for the build, and the two could convert some CommonJS packages differently. Vite 8 uses Rolldown for both, so dependencies are converted the same way in dev and build. Your own code is still unbundled in dev.'],
      ['How would you load a plugin from a CDN that the build should not include?', 'That is the legitimate use of `/* @vite-ignore */`: an absolute URL the browser will fetch at run time. Document why it is there, and make sure the URL exists in every environment, because the build will not check it.'],
      ['How do you get per-environment configuration without rebuilding?', 'Serve a small `config.json` next to the app, fetch it at start-up, and keep only build-independent defaults in `VITE_` variables. One artefact then serves staging and production.'],
      ['What would you look at first when a production stack trace is unreadable?', 'Whether source maps were generated and uploaded to the error tracker for that exact release, and whether the error is grouped by something minified, like a class name.'],
      ['How do you find which dependency broke after an upgrade?', 'Build with `minify: false`, compare the bundles from both versions for the failing import, and check how the package is published: `main` only, `__esModule`, or a real `module` or `exports` entry for ES modules.']
    ],
    quiz: [
      ['Does `vite dev` bundle your own source files?', 'No. It serves each one as a native ES module when the browser asks for it.'],
      ['`import(\'./forms/\' + boat + \'.js\')` works in dev. What happens in the build?', 'The build cannot analyse it, emits no form files, and the import fails at run time.'],
      ['Which `.env` variables can client code read?', 'Those whose names start with `VITE_`, plus Vite\'s own values such as `MODE`.'],
      ['The code contains one `import.meta.env[key]`. What does the built bundle contain?', 'The whole env object: every `VITE_` value and Vite\'s own values.'],
      ['Why does `form.constructor.name === "EntryForm"` fail in production?', 'The minifier renamed the class, to `w` in the Vite 8 build measured here.'],
      ['Which option keeps names in a Vite 8 build?', '`build.rolldownOptions.output.keepNames: true`.'],
      ['What should CI test before a release?', 'The built app: `vite build`, then `vite preview` or the real container, with browser tests and a secrets scan over `dist`.']
    ],
    takeaways: [
      'Dev serves files on demand; build decides ahead of time what exists, what values are and what things are called.',
      'Write dynamic imports the build can analyse, or use `import.meta.glob`.',
      '`/* @vite-ignore */` silences a warning; it never adds a file to the build.',
      'Every `VITE_` value is public; one dynamic `import.meta.env` read publishes all of them.',
      'Do not branch on `.name`; minifiers rename classes and functions.',
      'Set `keepNames` for the bundler your Vite version actually uses.',
      'Vite 8 changed CommonJS interop; check old packages after upgrading.',
      'Build once, test the built app in CI, and deploy that same artefact.'
    ],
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
      good: [
        'Dev serves unbundled modules on demand; build emits only imports it can analyse, writes `VITE_` values into code (all of them on a dynamic `import.meta.env` read) and minifies names.',
        'Use template-string or `import.meta.glob` imports, keep secrets out of `VITE_`, avoid `.name` checks, guard CommonJS defaults after Vite 8, and test the built app in CI.'
      ],
      code: { lang: 'js', tags: ['vite', 'bundlers', 'esm', 'debugging'], src: "const forms = import.meta.glob('./forms/*.js');\nconst load = forms[`./forms/${boatClass}.js`];\nif (!load) throw new Error(`No entry form for ${boatClass}`);\nconst { form } = await load();" }
    }
  });
})();
