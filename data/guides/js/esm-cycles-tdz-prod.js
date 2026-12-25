(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the five modules, each with a state class, plus a note.
  const mods = (st, note, k = 'd-dim', head = 'booking page in vite dev: the browser runs native modules') => {
    const pos = { booking: [20, 40], header: [20, 110], rent: [270, 110], sizes: [520, 110], committee: [520, 40] };
    return `${T(360, 22, head, 'd-dim d-mid')}${A('M90 84 V106')}${A('M162 132 H266')}${L('M412 124 H516')}${L('M516 142 H412')}${A('M590 84 V106')}
      ${Object.entries(pos).map(([n, [x, y]]) => B(x, y, 140, 44, st[n] ? st[n][0] : 'f-grey', [n + '.js', M], ...(st[n] ? [[st[n][1], S]] : []))).join('')}${T(360, 188, note, k + ' d-mid')}`;
  };

  registerGuide('esm-cycles-tdz-prod', {
    schema: 2,
    id: 'esm-cycles-tdz-prod', track: 'js', order: 28, level: 'Hard',
    title: '"Cannot access X before initialization" only in the production build: ESM cycles and evaluation order',
    concepts: ['javascript', 'esm', 'bundlers', 'tdz'],
    verified: '2026-12-25',
    goal: 'An allotment society\'s booking page worked in `vite dev` and passed its tests, then crashed in production with `ReferenceError: Cannot access \'r\' before initialization`. Nothing in the booking code had changed: a second page, used once a year by the committee, had been added to the build. By the end of this guide you will be able to trace the order in which ES modules run, say exactly which exports can be used across an import cycle, explain why one shared chunk can turn a working page into a broken one, recognise the same bug when a build reports it as a `TypeError`, and remove cycles so that every order works.',
    question: ['Why does a module crash with "Cannot access X" only in the production build? ESM cycles and evaluation order.'],
    ask: [
      'In what **order** do ES modules run, and what happens when the graph has a **cycle**?',
      'Which exports can a module use from a module that has **not run yet**?',
      'Why can a cycle work in `vite dev` and in tests, and crash **only** in `vite build`?',
      'How do you **find** cycles in a large codebase and remove them for good?'
    ],
    plain: 'When two files import each other, one of them has to run first, and it may reach for something the other has not created yet. Which one runs first depends on where the program starts, and a production build can change where that is.',
    expects: [
      'That you can trace **depth-first, post-order** evaluation, and see which module in a cycle runs first.',
      'That you know `const`, `let`, `class` and `export default` expressions are in the **TDZ** until their line runs, and `function` declarations are not.',
      'That you can explain how a **shared chunk** fixes one order for every page, and how entries and chunking change it.',
      'That you recognise the bug under other messages: a minified name, or a `TypeError` once a bundler turns `const` into `var`.',
      'That you break cycles with a **leaf module** and keep them out with a lint rule or graph check in CI.'
    ],
    words: [
      ['ES module (ESM)', 'A file that uses `import` and `export`. Each module runs once; every importer shares its exports.'],
      ['Module graph', 'All modules reachable from an entry, joined by their imports.'],
      ['Import cycle', 'A loop in the graph: A imports B, and B, directly or through others, imports A.'],
      ['Linking', 'The step before any code runs, in which every import is connected to the export it names.'],
      ['Evaluation', 'Running a module\'s top-level code. Dependencies run before the module that imports them.'],
      ['Post-order', 'Visiting a module\'s imports first and the module itself last; this is the order modules run in.'],
      ['Live binding', 'An imported name is a view of the exporter\'s variable, not a copy. It shows the current value.'],
      ['Temporal dead zone (TDZ)', 'The time between a `let`, `const` or `class` binding being created and its line running. Reading it then throws.'],
      ['Top-level read', 'Using an imported value while the module is first running, rather than later inside a function.'],
      ['Entry', 'A module where loading starts: a page\'s script, a test file, a story.'],
      ['Chunk', 'One output file of a bundler, holding the code of one or more modules in a fixed order.'],
      ['Shared chunk', 'A chunk holding modules that several entries use, loaded by each of them.'],
      ['Leaf module', 'A module that imports nothing from your app, so it cannot be part of a cycle.'],
      ['Barrel file', 'An `index.js` that re-exports many modules; a common hidden source of cycles.']
    ],
    prereqs: [['execution-context-tdz', 'the temporal dead zone and hoisting'], ['esm-vs-cjs', 'how ES modules differ from CommonJS'], ['vite-dev-vs-prod', 'what changes between vite dev and vite build']],
    analogy: {
      title: 'two committee members who each need the other\'s notes',
      paras: [
        'The rent officer cannot write the rent list until the plot officer has written down the plot sizes. The plot officer\'s leaflet quotes the rent, but only when somebody reads it later. If the plot officer starts first, writes the sizes and hands over, everything works. If the rent officer is asked first, they open an empty notebook and stop.',
        'The meeting\'s agenda decides who goes first. In development, the booking page set the agenda; in production, both pages shared one agenda, written once, and it put the rent officer first. The real fix is to put the plot sizes on a card of their own that both officers can read at any time.'
      ]
    },
    figures: [
      {
        id: 'graph', viewBox: '0 0 720 230', title: 'The allotment site\'s module graph',
        desc: 'The booking page imports header.js, then sizes.js. header.js imports rent.js. rent.js imports sizes.js and sizes.js imports rent.js: a cycle. The committee page imports sizes.js directly. rent.js reads PLOT_SIZES while it first runs; sizes.js only calls rentFor later, inside describe.',
        caption: 'One cycle, two ways in. The booking page enters through `rent.js`; the committee page enters through `sizes.js`. Only one of those is safe.',
        svg: `${B(20, 16, 170, 48, 'f-blue', ['booking.js', M], ['booking page', S])}${B(530, 16, 170, 48, 'f-blue', ['committee.js', M], ['rent review page', S])}
          ${B(20, 112, 170, 48, 'f-grey', ['header.js', M], ['banner with rent', S])}${B(275, 112, 170, 48, 'f-orange', ['rent.js', M], ['reads PLOT_SIZES now', S])}${B(530, 112, 170, 48, 'f-orange', ['sizes.js', M], ['calls rentFor later', S])}
          ${A('M105 64 V108')}${A('M190 136 H271')}${A('M445 128 H526')}${A('M530 146 H449')}${A('M615 64 V108')}${A('M190 40 Q400 70 560 108')}
          ${T(487, 186, 'cycle', 'd-bad d-mid')}${T(360, 214, 'arrows point from the importer to the module it imports', 'd-dim d-small d-mid')}`
      },
      {
        id: 'order', viewBox: '0 0 720 236', title: 'Link everything, then run depth-first, post-order',
        desc: 'Two phases. Linking: every import is wired to its export, and every const and class binding exists but is uninitialised. Evaluation for the booking page: booking visits header, header visits rent, rent visits sizes, sizes would visit rent but rent is already in progress, so sizes runs first, then rent, then header, then booking. Numbers 1 to 4 show the run order: sizes, rent, header, booking.',
        caption: 'Dependencies run first. In a cycle, the module you reached **last** runs **first**, before the module that imports it has finished.',
        svg: `${B(12, 16, 696, 44, 'f-grey', ['1. linking: every import points at its export; const and class bindings exist, uninitialised (TDZ)', R])}
          ${T(360, 88, '2. evaluation for the booking page', 'd-title d-mid')}
          ${[['booking.js', '4th'], ['header.js', '3rd'], ['rent.js', '2nd'], ['sizes.js', '1st']].map(([n, o], i) => `${B(12 + i * 178, 104, 160, 56, i === 3 ? 'f-green' : 'f-blue', [n, M], ['runs ' + o, S])}${i < 3 ? A(`M${172 + i * 178} 132 H${186 + i * 178}`) : ''}`).join('')}
          ${A('M626 160 Q540 210 450 164', ' d-dash')}${T(560, 218, 'sizes imports rent: already in progress, skip', 'd-dim d-small d-mid')}`
      },
      {
        id: 'survive', viewBox: '0 0 720 262', title: 'What can be used before its module has run',
        desc: 'A table from Node 24, where rent.js uses an export of sizes.js at its top level before sizes.js has run. A const object, a let number, a class, a function that reads a const of its module, and an export default object all throw ReferenceError. A function declaration and an export default function return 250. Reading the const later, inside a function called after both modules ran, returns 250.',
        caption: 'Function declarations are created during linking, so they work; everything else waits for its line. A function only helps if what **it** reads is ready too.',
        svg: `${[['export const PLOT_SIZES = {…}', false], ['export let RATE = 0.14', false], ['export class Plot {…}', false], ['export function plotSize()', true], ['function that reads a const', false], ['export default { … }', false], ['export default function ()', true], ['const, read later in a function', true]]
            .map(([t, ok], i) => { const x = 12 + (i % 2) * 354, y = 14 + Math.floor(i / 2) * 60; return B(x, y, 342, 48, ok ? 'f-green' : 'f-red', [t, 'd-mono d-small'], [ok ? 'works: 250' : 'ReferenceError', ok ? 'd-good d-small' : 'd-bad d-small']); }).join('')}`
      },
      {
        id: 'chunk', viewBox: '0 0 720 250', title: 'One shared chunk, one order for every page',
        desc: 'Left: in the build, sizes.js and rent.js are used by both pages, so they go into one shared chunk, and the bundler writes rent.js code before sizes.js code. Right, results of running the built booking page: Vite 7 with Rollup 4 crashed in both input orders; Vite 8 with Rolldown worked with the booking page listed first and crashed with the committee page listed first.',
        caption: 'Natively each page decides the order. In a build, the shared chunk is written **once**, and its order may be the committee page\'s, not the booking page\'s.',
        svg: `${T(180, 24, 'shared chunk (built)', 'd-title d-mid')}<rect class="f-grey" x="12" y="36" width="336" height="190" rx="8"/>
          ${B(28, 50, 304, 74, 'f-red', ['// src/plots/rent.js', M], ['RENT = … PLOT_SIZES.full …', M], ['reads sizes too early', S])}${B(28, 136, 304, 74, 'f-orange', ['// src/plots/sizes.js', M], ['PLOT_SIZES = { full: 250 … }', M], ['set only now', S])}
          ${T(540, 24, 'built booking page', 'd-title d-mid')}
          ${[['Vite 7, booking first', 'f-red', 'ReferenceError'], ['Vite 7, committee first', 'f-red', 'ReferenceError'], ['Vite 8, booking first', 'f-green', 'works'], ['Vite 8, committee first', 'f-red', 'TypeError']].map(([a, k, b], i) => B(380, 38 + i * 48, 328, 40, k, [a + ': ' + b, R])).join('')}`
      },
      {
        id: 'faces', viewBox: '0 0 720 222', title: 'One bug, three messages',
        desc: 'The same cycle reported three ways. Native modules in Node or the browser: a ReferenceError naming PLOT_SIZES. Vite 7 minified build: a ReferenceError naming r. Vite 8 build and Vitest 5: TypeError, Cannot read properties of undefined, reading full, because the bundled code uses var or a module object instead of a const binding.',
        caption: 'Search for the message you were given **and** for these two: a minified name hides the variable, and a `TypeError` hides the TDZ.',
        svg: `${[['native ES modules', 'ReferenceError', "Cannot access 'PLOT_SIZES'", 'before its line ran'], ['Vite 7, minified', 'ReferenceError', "Cannot access 'r'", 'name lost to minifying'], ['Vite 8 build, Vitest 5', 'TypeError', 'Cannot read properties', "of undefined (reading 'full')"]].map(([a, b, c, d], i) => `${T(124 + i * 236, 28, a, 'd-title d-mid')}${B(12 + i * 236, 42, 224, 120, 'f-red', [b, 'd-bold'], [c, 'd-mono d-small'], [d, 'd-mono d-small'])}`).join('')}
          ${T(360, 196, 'source maps turn the minified name back into PLOT_SIZES; the TypeError needs you to know the pattern', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'trace', viewBox: '0 0 720 200', title: 'From a working booking page to a broken build',
      desc: 'Seven frames over the five modules. 1: in vite dev the booking page loads booking, header, rent and sizes; nothing has run yet, all const bindings are in the TDZ. 2: sizes.js runs first, because it was reached last; PLOT_SIZES is set. 3: rent.js runs and reads PLOT_SIZES: 35 and 18 pounds. 4: header and booking run; the page shows Plots from 18 pounds a year. 5: the committee page enters through sizes.js, so rent.js runs first and throws; nobody opened it in development. 6: the build puts rent and sizes in one shared chunk in rent-first order; the booking page now throws ReferenceError Cannot access r. 7: after moving the data into a leaf module, every page and every build order works.',
      svg: `<g class="step-frame" data-caption="Step 1: in vite dev the browser loads booking.js and follows its imports: header.js, rent.js, sizes.js. Everything is linked, but no code has run, so PLOT_SIZES and RENT are still in the temporal dead zone.">${mods({ booking: ['f-blue', 'loading'], header: ['f-blue', 'loading'], rent: ['f-blue', 'linked, TDZ'], sizes: ['f-blue', 'linked, TDZ'] }, 'linked, nothing has run yet')}</g>
        <g class="step-frame" data-caption="Step 2: evaluation is post-order. sizes.js was reached last; its own import of rent.js points back at a module already in progress, so sizes.js runs first and sets PLOT_SIZES.">${mods({ booking: ['f-blue', 'waiting'], header: ['f-blue', 'waiting'], rent: ['f-blue', 'waiting'], sizes: ['f-green', 'ran: sizes set'] }, 'the module reached last runs first', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: rent.js runs and reads PLOT_SIZES at its top level. It is ready, so RENT becomes 35 pounds for a full plot and 18 pounds for a half plot.">${mods({ booking: ['f-blue', 'waiting'], header: ['f-blue', 'waiting'], rent: ['f-green', 'ran: £35, £18'], sizes: ['f-green', 'ran'] }, 'the top-level read finds a value', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: header.js builds its banner, Plots from 18 pounds a year, and booking.js renders the list. The booking page works in dev and in its test.">${mods({ booking: ['f-green', 'ran: page shown'], header: ['f-green', 'ran: banner'], rent: ['f-green', 'ran'], sizes: ['f-green', 'ran'] }, 'booking page works', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: the committee page imports sizes.js directly. Now rent.js is reached last and runs first, before PLOT_SIZES exists: ReferenceError. The page is opened once a year at the rent review, and nobody opened it in development.">${mods({ committee: ['f-blue', 'entry'], sizes: ['f-blue', 'waiting'], rent: ['f-red', 'reads TDZ: throws'] }, 'the other way into the cycle is broken', 'd-bad', 'committee page in vite dev')}</g>
        <g class="step-frame" data-caption="Step 6: the build sees that both pages use sizes.js and rent.js and writes them into one shared chunk, rent.js first. The built booking page loads that chunk and throws a ReferenceError for the minified name r.">${mods({ booking: ['f-red', 'never renders'], header: ['f-grey', 'not reached'], rent: ['f-red', 'chunk: runs first'], sizes: ['f-orange', 'chunk: too late'], committee: ['f-red', 'also broken'] }, 'one shared chunk, the wrong order for both pages', 'd-bad', 'vite build: one shared chunk')}</g>
        <g class="step-frame" data-caption="Step 7: the plot sizes and the rate move into plot-data.js, which imports nothing. rent.js and sizes.js both import it, the cycle is gone, and every page works in dev, in tests, and in Vite 7 and Vite 8 builds in either order.">${mods({ booking: ['f-green', 'works'], header: ['f-green', 'works'], rent: ['f-green', 'imports plot-data'], sizes: ['f-green', 'imports plot-data'], committee: ['f-green', 'works'] }, 'no cycle: every order is safe', 'd-good', 'after the fix: plot-data.js is a leaf')}</g>`
    }],
    bigPicture: [
      'ES modules load in two phases. First the engine reads every module in the graph and **links** each import to its export. No code runs, but every exported `const`, `let` and `class` binding already exists, uninitialised, and every `function` declaration is already a working function. Then it **evaluates**: it walks the graph depth-first from the entry and runs each module after its imports, so dependencies run first.',
      { figure: 'graph' },
      'A cycle breaks the promise that dependencies run first. When the walk meets a module that is already in progress, it skips it, so somebody in the cycle runs before a module it imports. If that module only uses the other\'s exports later, inside functions, nothing happens. If it uses them at its top level, it reads a binding still in the temporal dead zone and throws. Which module runs first depends on where the walk entered the cycle, and that depends on the entry: the page, the test file, or the bundler\'s chunks.'
    ],
    stepsIntro: ['The app is `plots.example`, the booking site of the Thornbury Allotment Society: 250 m² full plots at £35 a year and 125 m² half plots at £18. Wanjiru, the society\'s secretary, uses a second page, the rent review, once a year. Callum maintains the code. Native behaviour was run in Node 24.24.0, which evaluates ES modules the same way a browser does in `vite dev`; builds were run with Vite 7.3.8 (Rollup 4.71.1), Vite 8.4.6 (Rolldown 1.6.0) and Vitest 5.1.2.'],
    steps: [
      {
        title: 'trace the evaluation order by hand',
        body: [
          { figure: 'order' },
          'Start at the entry and follow imports in the order they are written. When a module has no unvisited imports left, it runs. For the booking page that gives `sizes.js`, then `rent.js`, then `header.js`, then `booking.js`. The module you reached last inside the cycle, `sizes.js`, ran first, even though `rent.js` was imported earlier.',
          'This is the whole trick of reading cycles: **the side you enter from runs last**. The booking page enters through `rent.js` (by way of `header.js`), so `sizes.js` runs first and is ready when `rent.js` reads it. The committee page enters through `sizes.js`, so `rent.js` runs first and finds nothing.'
        ]
      },
      {
        title: 'know which exports survive a cycle',
        body: [
          { figure: 'survive' },
          'Linking creates every binding, but only function declarations get their value then. In Node 24, a top-level use of an exported `const` object, a `let` number, a `class` and an `export default { … }` object all threw a `ReferenceError` before their module had run; an `export function` and an `export default function` returned 250. The error for the default object named the importer\'s local name, `sizes`, not the exporter\'s.',
          'Two warnings. A function declaration only helps if what it reads is ready: one that returns a `const` of its own module threw just the same. And turning `export const x = () => …` into `export function x()` only moves the problem if the function is called at the top level. The robust rule is simpler: in a cycle, **never use an imported value at the top level**.'
        ]
      },
      {
        title: 'follow the bug from dev to the production build',
        body: [
          { stepper: 'trace' },
          'Nothing in the booking code changed. What changed was that the committee page became a second build input. A bundler puts modules that several entries use into a shared chunk, and a chunk is a single file with a single order. The two pages need opposite orders, so at least one of them must be wrong, and in the measured builds the booking page was the one that broke.',
          'Vitest did not catch it either. The test for the booking page imported `booking.js` and passed. A test that imported `sizes.js` directly, as the committee page does, failed, but as a `TypeError`, not a `ReferenceError`, because Vitest\'s module runner reads imports from module objects rather than through live `const` bindings.'
        ]
      },
      {
        title: 'see why the build order changes, and when',
        body: [
          { figure: 'chunk' },
          'In the measured builds, Vite 7 with Rollup 4.71.1 wrote `rent.js` before `sizes.js` in the shared chunk and broke the booking page whichever page was listed first in `build.rollupOptions.input`. Vite 8 with Rolldown 1.6.0 followed the first input: with the booking page first, both pages worked, even the committee page that was broken in dev; with the committee page first, both crashed. Reordering the config "fixes" it, until the next change.',
          'Rolldown documents a second, related change: without `output.strictExecutionOrder`, a module in an entry chunk runs after the shared chunks the entry imports, even when the entry imports it first. A small test with a `setup.js` that sets a global before a shared module reads it showed exactly that in both Rollup and Rolldown, and `strictExecutionOrder: true` restored the source order in Vite 8 at the cost of extra wrapper code. It fixed the booking page here, but it cannot fix the committee page, whose own source order is wrong.',
          { callout: { kind: 'version', paras: ['Vite 8 replaced Rollup with Rolldown for production builds. Chunk order, warnings and option names differ between the two, so recheck cycle-related behaviour after the upgrade rather than assuming it carried over.'] } }
        ]
      },
      {
        title: 'recognise the bug under other messages',
        body: [
          { figure: 'faces' },
          'With minification, Vite 7\'s error said `Cannot access \'r\' before initialization`: the variable had been renamed. A source map turns `r` back into `PLOT_SIZES`. Vite 8\'s output declared the same variables with `var`, so reading too early gave `undefined` and the crash came one step later: `TypeError: Cannot read properties of undefined (reading \'full\')`. When the early read was a plain number instead of an object, Rolldown inlined the constant and the bug did not show at all in that build, while Vite 7 still threw.',
          'So a `TypeError` about `undefined` on a value that is clearly defined in its own file deserves the same question as a TDZ error: did this module run before the one it imports?'
        ]
      },
      {
        title: 'break the cycle so every order works',
        body: [
          'Three refactors cover almost every case. **Extract a leaf**: move the shared data, here `PLOT_SIZES` and `RATE`, into `plot-data.js`, which imports nothing; both modules import it and the cycle is gone. **Invert the dependency**: if `sizes.js` only needs rents to format text, pass `rentFor` in as an argument, or move `describe` into a module above both. **Defer the read**: compute `RENT` inside a function or a lazily cached getter, so nothing is read at the top level.',
          'After extracting `plot-data.js`, the booking page and the committee page worked natively, in Vitest, and in Vite 7 and Vite 8 builds, minified or not, with either page listed first. That is the test of a real fix: it does not depend on the order.',
          { callout: { kind: 'warn', paras: ['Barrel files make cycles easy to create without noticing: `sizes.js` importing from `./index.js` imports every sibling the barrel re-exports. Inside a package, import siblings by their own path, and keep barrels for the package\'s public entry.'] } }
        ]
      },
      {
        title: 'keep cycles out with a check in CI',
        body: [
          'Neither Vite 7 nor Vite 8 printed a warning for this cycle in the measured builds; plain Rollup did. Do not rely on the build. `madge --circular src` (madge 8.0.0) reported `plots/rent.js > plots/sizes.js`, and the ESLint rule `import-x/no-cycle` (eslint-plugin-import-x 4.20.4) reported both files. Either can fail a pull request.',
          'For a codebase that already has many cycles, start by recording the current list and failing only on new ones, then remove the old ones, starting with any that do top-level reads. A cycle where every cross-reference is inside functions is harmless today, but it is one refactor away from this bug.'
        ]
      }
    ],
    staffIntro: 'A staff-level answer adds four points: why dev and prod can never be made to match fully, layering rules that prevent cycles, how to test every entry, and how to roll out a cycle ban in a large codebase.',
    staffPoints: [
      { title: 'Dev and prod will never run modules the same way', body: [
        'The dev server runs native modules per page; the build merges them into chunks; tests start from each test file; Storybook from each story. Each is a different entry into the same graph. Any code whose correctness depends on which module runs first is code that works in some of those and not others.',
        'So the goal is not to make the build match dev. It is to make the graph order-independent: no cycles with top-level reads, and no top-level side effects that other modules rely on.'
      ] },
      { title: 'Use layers that only point one way', body: [
        'A simple layering, such as data and types at the bottom, then domain logic, then UI, with imports allowed only downward, makes cycles impossible by construction. Leaf modules for constants and types are the cheapest part of it.',
        { callout: { kind: 'staff', paras: ['Rules such as `import-x/no-restricted-paths` or dependency-cruiser can encode the layers, so a wrong-direction import fails review before it becomes a cycle.'] } }
      ] },
      { title: 'Smoke-test every entry of the production build', body: [
        'The committee page was broken from the day it was written, and nobody opened it. A smoke test that loads every built page and checks for a console error would have caught both bugs before release.',
        'Run it against the real `vite build` output, minified, because that is the order users get.'
      ] },
      { title: 'Roll out a cycle ban gradually', body: [
        'Turning on `no-cycle` in a large repository often reports hundreds of cycles. Record them, fail on new ones, and track the count down. Fix first the cycles that cross package or layer boundaries and those with top-level reads.',
        'Watch the cost: `no-cycle` walks the graph for every file. Limit its depth, or run madge once per pull request, if linting becomes slow.'
      ] }
    ],
    walks: [
      { label: 'the allotment site before: a cycle with a top-level read', lang: 'js',
        code: `// src/plots/sizes.js
import { rentFor } from './rent.js';
export const PLOT_SIZES = { full: 250, half: 125 };              // square metres
export function describe(kind) { return \`\${kind} plot, \${PLOT_SIZES[kind]} m², £\${rentFor(kind)} a year\`; }

// src/plots/rent.js
import { PLOT_SIZES } from './sizes.js';
export const RATE = 0.14;                                          // £ per m² per year
export const RENT = { full: Math.round(PLOT_SIZES.full * RATE), half: Math.round(PLOT_SIZES.half * RATE) };
export function rentFor(kind) { return RENT[kind]; }

// src/header.js
import { RENT } from './plots/rent.js';
export const banner = \`Plots from £\${RENT.half} a year\`;

// src/booking.js (index.html)
import { banner } from './header.js';
import { describe } from './plots/sizes.js';
globalThis.page = [banner, describe('full'), describe('half')];

// src/committee.js (committee/index.html, the yearly rent review)
import { describe } from './plots/sizes.js';
globalThis.page = ['Rent review', describe('full')];

// vite.config.js: the committee page was added as a second input
// build: { rollupOptions: { input: { committee: 'committee/index.html', main: 'index.html' } } }`,
        notes: [
          '`rent.js` and `sizes.js` import each other. `sizes.js` only calls `rentFor` inside `describe`, later; `rent.js` reads `PLOT_SIZES.full` while it first runs.',
          'The booking page enters the cycle through `header.js` and `rent.js`, so `sizes.js` runs first and the page works natively. The committee page enters through `sizes.js` and throws natively.',
          'Natively, run in Node 24: booking printed "Plots from £18 a year | full plot, 250 m², £35 a year | half plot, 125 m², £18 a year"; committee threw `ReferenceError: Cannot access \'PLOT_SIZES\' before initialization`.'
        ] },
      { label: 'cycles.mjs: which exports can be used before their module runs', lang: 'js',
        code: `// cycles.mjs: what rent.js can use from sizes.js while sizes.js has not run yet.
// sizes.js imports rent.js, so rent.js runs first. Run: node cycles.mjs
import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const cases = [
  // [name, what sizes.js exports, what rent.js does with it at its top level]
  ['const object',           'export const PLOT_SIZES = { full: 250 };',            'PLOT_SIZES.full'],
  ['let number',             'export let RATE = 0.14;',                              'RATE * 250'],
  ['class',                  'export class Plot { size() { return 250; } }',         'new Plot().size()'],
  ['function declaration',   'export function plotSize() { return 250; }',           'plotSize()'],
  ['function that reads a const', 'const FULL = 250;\\nexport function plotSize() { return FULL; }', 'plotSize()'],
  ['export default object',  'export default { full: 250 };',                        'sizes.full'],
  ['export default function','export default function () { return 250; }',          'sizes()'],
  ['read later, in a function', 'export const PLOT_SIZES = { full: 250 };',          'LATER PLOT_SIZES.full'],
];
for (const [name, exported, use] of cases) {
  const dir = 'pairs/' + name.replace(/\\W+/g, '-'); fs.mkdirSync(dir, { recursive: true });
  const id = exported.includes('default') ? 'sizes' : exported.match(/(?:const|let|class|function) (\\w+)\\b(?![\\s\\S]*(?:const|let|class|function) \\w+)/)[1];
  const imp = exported.includes('default') ? \`import sizes from './sizes.js';\` : \`import { \${id} } from './sizes.js';\`;
  const later = use.startsWith('LATER ');
  fs.writeFileSync(\`\${dir}/sizes.js\`, \`import { result } from './rent.js';\\n\${exported}\\nexport { result };\\n\`);
  fs.writeFileSync(\`\${dir}/rent.js\`, \`\${imp}\\nexport const result = \${later ? \`() => \${use.slice(6)}\` : use};\\n\`);
  const out = execFileSync(process.execPath, ['--input-type=module', '-e',
    \`try { const { result } = await import('./\${dir}/sizes.js'); console.log(typeof result === 'function' ? 'called after both ran: ' + result() : result); } catch (e) { console.log(e.constructor.name + ': ' + e.message); }\`]).toString().trim();
  console.log(name.padEnd(29), out);
}

// Output in Node 24.24.0:
// const object                  ReferenceError: Cannot access 'PLOT_SIZES' before initialization
// let number                    ReferenceError: Cannot access 'RATE' before initialization
// class                         ReferenceError: Cannot access 'Plot' before initialization
// function declaration          250
// function that reads a const   ReferenceError: Cannot access 'FULL' before initialization
// export default object         ReferenceError: Cannot access 'sizes' before initialization
// export default function       250
// read later, in a function     called after both ran: 250`,
        notes: [
          'Each case writes a two-file cycle in which `rent.js` runs first and uses an export of `sizes.js` immediately, then imports it in a fresh Node process.',
          'Only function declarations, named or default, are usable before their module runs, because linking creates them. A function that reads its own module\'s `const` fails one step later.',
          'Moving the read into a function that is called after both modules have run is the only variant that works for every kind of export.'
        ] },
      { label: 'check-builds.mjs: run the built booking page from Vite 7 and Vite 8', lang: 'js',
        code: `// check-builds.mjs: build both pages with Vite 7 and Vite 8, in both input orders,
// then run the JavaScript each built page loads. Run: node check-builds.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const vite = { 7: './vite7/node_modules/.bin/vite', 8: './vite8/node_modules/.bin/vite' };
function runPage(dir, html) {
  const src = readFileSync(\`\${dir}/\${html}\`, 'utf8').match(/src="([^"]+)"/)[1];
  const code = \`globalThis.page = null; import('./\${dir}\${src}').then(() => console.log(page[0] + ' | ' + page[1]), e => console.log(e.constructor.name + ': ' + e.message))\`;
  return execFileSync(process.execPath, ['-e', code]).toString().trim();
}
for (const v of [7, 8]) for (const first of ['booking', 'committee']) for (const minify of [false, true]) {
  const order = first === 'booking' ? ['main', 'committee'] : ['committee', 'main'];
  const dir = \`out/v\${v}-\${first}-first\${minify ? '-min' : ''}\`;
  const opts = v === 7 ? 'rollupOptions' : 'rolldownOptions';
  writeFileSync('build.config.js', \`import { resolve } from 'node:path';
const html = { main: resolve(import.meta.dirname, 'index.html'), committee: resolve(import.meta.dirname, 'committee/index.html') };
export default { logLevel: 'silent', build: { minify: \${minify}, modulePreload: { polyfill: false }, outDir: '\${dir}', emptyOutDir: true,
  \${opts}: { input: { \${order[0]}: html.\${order[0]}, \${order[1]}: html.\${order[1]} } } } };\`);
  execFileSync(vite[v], ['build', '-c', 'build.config.js']);
  console.log(\`Vite \${v}, \${first} listed first\${minify ? ', minified' : ''}: booking -> \${runPage(dir, 'index.html')}\`);
}

// Output (Vite 7.3.8 with Rollup 4.71.1, Vite 8.4.6 with Rolldown 1.6.0, Node 24.24.0):
// Vite 7, booking listed first: booking -> ReferenceError: Cannot access 'PLOT_SIZES' before initialization
// Vite 7, booking listed first, minified: booking -> ReferenceError: Cannot access 'r' before initialization
// Vite 7, committee listed first: booking -> ReferenceError: Cannot access 'PLOT_SIZES' before initialization
// Vite 7, committee listed first, minified: booking -> ReferenceError: Cannot access 'r' before initialization
// Vite 8, booking listed first: booking -> Plots from £18 a year | full plot, 250 m², £35 a year
// Vite 8, booking listed first, minified: booking -> Plots from £18 a year | full plot, 250 m², £35 a year
// Vite 8, committee listed first: booking -> TypeError: Cannot read properties of undefined (reading 'full')
// Vite 8, committee listed first, minified: booking -> TypeError: Cannot read properties of undefined (reading 'full')`,
        notes: [
          'The script builds the real two-page app eight ways and runs the booking page\'s built JavaScript in Node, which needs no browser because the page only sets a variable.',
          'Vite 7 broke the booking page every time, and minification hid the name. Vite 8 depended on which input came first, and reported a `TypeError` instead.',
          'The built shared chunk shows why: both versions wrote `// src/plots/rent.js` above `// src/plots/sizes.js` in the failing builds.'
        ] },
      { label: 'after: a leaf module, and a check that fails on new cycles', lang: 'js',
        code: `// src/plots/plot-data.js: leaf module, plain data, imports nothing
export const PLOT_SIZES = { full: 250, half: 125 };              // square metres
export const RATE = 0.14;                                          // £ per m² per year

// src/plots/rent.js
import { PLOT_SIZES, RATE } from './plot-data.js';
export const RENT = { full: Math.round(PLOT_SIZES.full * RATE), half: Math.round(PLOT_SIZES.half * RATE) };
export function rentFor(kind) { return RENT[kind]; }

// src/plots/sizes.js
import { PLOT_SIZES } from './plot-data.js';
import { rentFor } from './rent.js';
export { PLOT_SIZES };
export function describe(kind) { return \`\${kind} plot, \${PLOT_SIZES[kind]} m², £\${rentFor(kind)} a year\`; }

// eslint.config.js
import importX from 'eslint-plugin-import-x';
export default [{ files: ['src/**/*.js'], plugins: { 'import-x': importX }, rules: { 'import-x/no-cycle': 'error' } }];

// package.json scripts, run in CI on every pull request
// "lint:cycles": "madge --circular --extensions js src"

// Results after the change (Node 24.24.0, Vitest 5.1.2, madge 8.0.0, ESLint 9.39.5):
// native booking:   Plots from £18 a year | full plot, 250 m², £35 a year | half plot, 125 m², £18 a year
// native committee: Rent review | full plot, 250 m², £35 a year
// check-builds.mjs: all 8 builds -> Plots from £18 a year | full plot, 250 m², £35 a year
// vitest run:       Test Files 2 passed (2)
// madge:            No circular dependency found!
// eslint:           no problems (before the change: "Dependency cycle detected" in rent.js and sizes.js)`,
        notes: [
          '`plot-data.js` imports nothing, so it can run first in any order. `rent.js` now depends only on it, and `sizes.js` depends on both, one way: there is no cycle left.',
          'Every entry works in every tool and every build order, which is how you know the fix does not depend on luck.',
          'Before the change, madge printed "1) plots/rent.js > plots/sizes.js" and ESLint reported the cycle in both files, while neither Vite build printed any warning.'
        ] }
    ],
    demos: [
      {
        title: 'Which module runs first?',
        intro: 'Pick the page that starts loading and the order the two imports are written in. The demo walks the graph depth-first, post-order, as an engine does, and shows each module as it runs and whether the top-level read in rent.js finds a value.',
        markup: `<div class="demo-controls"><label>Entry <select class="mo-entry"><option value="booking">booking.js (header first)</option><option value="committee">committee.js (sizes first)</option><option value="test">a test that imports sizes.js</option></select></label><label>rent.js reads PLOT_SIZES <select class="mo-read"><option value="top">at its top level</option><option value="later">inside a function, later</option></select></label><button type="button" class="mo-run">Walk the graph</button></div>
          <div class="demo-stage"><ol class="mo-steps"></ol></div><p class="demo-readout mo-read-out" aria-live="polite"></p>`,
        css: '.mo-steps li.is-bad{color:#f87171}.mo-steps li.is-good{color:#4ade80}:root[data-theme="light"] .mo-steps li.is-bad{color:#b91c1c}:root[data-theme="light"] .mo-steps li.is-good{color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const graph = { 'booking.js': ['header.js', 'sizes.js'], 'committee.js': ['sizes.js'], 'test.js': ['sizes.js'], 'header.js': ['rent.js'], 'rent.js': ['sizes.js'], 'sizes.js': ['rent.js'] };
          function walk(entry) {
            const state = {}, order = [], notes = [];
            (function visit(m, from) {
              if (state[m] === 'running') { notes.push(`${from} imports ${m}: already in progress, skipped`); return; }
              if (state[m] === 'done') return;
              state[m] = 'running';
              for (const d of graph[m]) visit(d, m);
              state[m] = 'done'; order.push(m);
            })(entry, null);
            return { order, notes };
          }
          function run() {
            const entry = { booking: 'booking.js', committee: 'committee.js', test: 'test.js' }[$('.mo-entry').value], lazy = $('.mo-read').value === 'later';
            const { order, notes } = walk(entry);
            const ready = new Set(); let failed = false;
            const items = [];
            notes.forEach(n => items.push(G.el('li', {}, n)));
            for (const m of order) {
              if (failed) { items.push(G.el('li', {}, `${m}: never runs`)); continue; }
              if (m === 'rent.js' && !lazy && !ready.has('sizes.js')) { failed = true; items.push(G.el('li', { class: 'is-bad' }, 'rent.js runs: reads PLOT_SIZES before sizes.js ran: ReferenceError')); continue; }
              ready.add(m);
              items.push(G.el('li', { class: m === 'rent.js' ? 'is-good' : '' }, m === 'rent.js' ? (lazy ? 'rent.js runs: defines a function, reads nothing yet' : 'rent.js runs: PLOT_SIZES is ready, RENT = £35 and £18') : `${m} runs`));
            }
            G.put($('.mo-steps'), items);
            G.put($('.mo-read-out'), failed ? `Run order ${order.join(', ')}. rent.js ran before sizes.js, so its top-level read threw.` : `Run order ${order.join(', ')}. ${lazy ? 'Nothing reads at the top level, so any order works.' : 'sizes.js ran before rent.js, so the read found a value.'}`);
          }
          $('.mo-run').addEventListener('click', run); $('.mo-entry').addEventListener('change', run); $('.mo-read').addEventListener('change', run);
          run();
        },
        read: 'The booking page runs sizes.js first and works. The committee page and a test of sizes.js enter on the other side, so rent.js runs first and throws, unless the read is moved into a function.'
      },
      {
        title: 'One shared chunk for two pages',
        intro: 'This demo runs the shared chunk\'s code in your browser in the order the bundler wrote it, using real const or var declarations, then runs the booking page. Change the order and the declaration kind and see which error, if any, the page gets.',
        markup: `<div class="demo-controls"><label>Shared chunk order <select class="ch-order"><option value="rent">rent.js code first (the failing builds)</option><option value="sizes">sizes.js code first</option></select></label><label>Bundler declares variables with <select class="ch-kind"><option value="const">const (Rollup, Vite 7)</option><option value="var">var (Rolldown, Vite 8)</option></select></label><label>Code layout <select class="ch-fix"><option value="cycle">cycle: sizes and rent</option><option value="leaf">fixed: plot-data.js leaf first</option></select></label><button type="button" class="ch-run">Run the booking page</button></div>
          <div class="demo-stage"><p><code class="ch-code"></code></p><p>Booking page: <strong class="ch-out"></strong></p></div><p class="demo-readout ch-read" aria-live="polite"></p>`,
        css: '.ch-code{white-space:pre-wrap;display:block;font-size:.82rem}.ch-out.is-bad{color:#f87171}:root[data-theme="light"] .ch-out.is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() {
            const order = $('.ch-order').value, kind = $('.ch-kind').value, leaf = $('.ch-fix').value === 'leaf';
            const data = `${kind} PLOT_SIZES = { full: 250, half: 125 }; ${kind} RATE = 0.14;`;
            const rent = `${kind} RENT = { full: Math.round(PLOT_SIZES.full * RATE), half: Math.round(PLOT_SIZES.half * RATE) };`;
            const sizes = leaf ? 'function describe(k) { return k + " plot, £" + RENT[k] + " a year"; }' : `${kind} PLOT_SIZES = { full: 250, half: 125 }; function describe(k) { return k + " plot, " + PLOT_SIZES[k] + " m², £" + RENT[k] + " a year"; }`;
            const rentPart = leaf ? rent : `${kind} RATE = 0.14; ${rent}`;
            const parts = leaf ? [data, order === 'rent' ? rentPart : sizes, order === 'rent' ? sizes : rentPart] : (order === 'rent' ? [rentPart, sizes] : [sizes, rentPart]);
            const body = parts.join('\n') + '\nreturn "Plots from £" + RENT.half + " a year | " + describe("full");';
            G.put($('.ch-code'), parts.join('\n'));
            let out, bad = false;
            try { out = new Function(body)(); } catch (e) { out = e.name + ': ' + e.message; bad = true; }
            G.put($('.ch-out'), out); $('.ch-out').classList.toggle('is-bad', bad);
            G.put($('.ch-read'), bad ? (out.startsWith('ReferenceError') ? 'The const was still in the temporal dead zone: the shared chunk ran rent before sizes.' : 'With var the early read gives undefined, so the crash moves one step on and becomes a TypeError.') : leaf ? 'The data comes first and depends on nothing, so either order of the other two works.' : 'This order happens to match what the booking page needs. Another entry can change it.');
          }
          for (const s of ['.ch-order', '.ch-kind', '.ch-fix']) $(s).addEventListener('change', run);
          $('.ch-run').addEventListener('click', run);
          run();
        },
        read: 'Rent first with const gives the ReferenceError; with var it becomes a TypeError. Sizes first works, but only by luck. The leaf layout works in every combination.'
      }
    ],
    mistakes: [
      { wrong: 'Modules run in the order their import lines appear.', right: 'They run depth-first, post-order: a module\'s imports run before it. In a cycle, the module reached last runs first.' },
      { wrong: 'If it works in `vite dev`, the build runs modules in the same order.', right: 'The build merges modules into chunks. A shared chunk has one order for every page, and it may not be the one your page needs.' },
      { wrong: 'Changing `export const fn = () => …` to `export function fn()` fixes cycles.', right: 'It helps only if the function reads nothing that is still uninitialised. Remove the top-level use, or the cycle.' },
      { wrong: 'A `TypeError: Cannot read properties of undefined` cannot be a TDZ problem.', right: 'Bundlers that emit `var`, and Vitest\'s module runner, turn the TDZ read into `undefined`. Check for a cycle.' },
      { wrong: 'Reordering the build inputs fixed it.', right: 'It changed which page gets which order. A fix should work in every order: remove the cycle.' },
      { wrong: 'The build would warn about a dangerous cycle.', right: 'Neither Vite 7 nor Vite 8 printed a warning in these builds. Use madge or `import-x/no-cycle` in CI.' },
      { wrong: 'Barrel files are harmless convenience.', right: 'Importing a sibling through `./index.js` imports every module the barrel re-exports, which creates hidden cycles.' }
    ],
    say: [
      'ES modules link first, so every import is connected and const and class bindings exist but are uninitialised. Then they evaluate depth-first, post-order from the entry. In a cycle, the module reached last runs first, before something it imports has run.',
      'If that module reads an import at its top level, it hits the temporal dead zone and throws a ReferenceError. Function declarations are created at link time, so they survive, but only if what they read is ready.',
      'It can work in dev and break in production because the entry differs: dev starts from each page, tests from each test file, and the build writes shared modules into one chunk with one order for all pages. A second page entering the cycle from the other side can flip it. Minification hides the name, and bundlers that emit var turn it into a TypeError.',
      'I fix it structurally, usually by extracting a leaf module with the shared data, or by inverting the dependency, and I check that every entry works in every build order. Then madge or import-x no-cycle in CI stops new cycles.'
    ],
    follow: [
      ['How is this different in CommonJS?', 'CommonJS has no linking phase. `require` runs the module and returns its `module.exports` object; in a cycle you get the partly filled object, so you see `undefined` instead of a TDZ error. ES modules fail loudly, which is better, but the cause is the same.'],
      ['Can top-level await change the order?', 'Yes. A module with top-level `await` pauses its own evaluation, and modules that do not depend on it can run in the meantime. Inside a cycle this makes the order even harder to reason about, which is another reason to keep cycles out.'],
      ['Why does `export default function` survive but `export default { }` does not?', 'A default function declaration is hoisted and created at link time like any function declaration. A default expression is evaluated when its line runs, and until then the default binding is uninitialised.'],
      ['What does `strictExecutionOrder` in Rolldown do?', 'It wraps modules so their bodies run in source order regardless of which chunk they land in, at the cost of extra code. It makes the build follow the entry\'s own order; it cannot fix an entry whose own order is wrong.'],
      ['How do you find which module ran first in a production crash?', 'Map the minified name back with source maps, then read the built shared chunk: the `// src/...` comments or the order of declarations show which module\'s code comes first. Then check the graph with madge for the cycle that makes that order matter.']
    ],
    quiz: [
      ['`a.js` imports `b.js`, `b.js` imports `a.js`, and the entry imports `a.js`. Which body runs first?', '`b.js`. It is reached last; its import of `a.js` is skipped because `a.js` is in progress.'],
      ['In that cycle, `b.js` reads `export const X` from `a.js` at its top level. What happens?', '`ReferenceError: Cannot access \'X\' before initialization`.'],
      ['What if `X` were an `export function X()`?', 'It works: function declarations are created during linking.'],
      ['Why can two pages need different orders from one shared chunk?', 'Each page enters the cycle from a different side, and a chunk has only one order.'],
      ['A production error says `Cannot access \'r\' before initialization`. What is `r`?', 'A minified variable name. Source maps map it back to the original.'],
      ['Which tool reported this cycle in CI without a build: Vite, madge or Vitest?', 'madge (and the ESLint rule `import-x/no-cycle`).'],
      ['What is the most robust fix?', 'Extract the shared data into a leaf module that imports nothing, so the cycle disappears.']
    ],
    takeaways: [
      'ES modules link first, then run depth-first, post-order from the entry.',
      'In a cycle, the module reached last runs first.',
      'Only function declarations are usable before their module has run.',
      'Different entries, such as pages, tests and shared chunks, enter a cycle from different sides.',
      'A shared chunk fixes one order for every page that uses it.',
      'Minified names and `var` output disguise the bug as other errors.',
      'Fix with a leaf module or an inverted dependency, so every order works.',
      'Check for cycles in CI; do not expect the build to warn.'
    ],
    related: ['execution-context-tdz', 'esm-vs-cjs', 'vite-dev-works-build-breaks', 'vite-dev-vs-prod', 'npm-bundlers'],
    staff: [
      'Make the module graph order-independent rather than trying to make dev match prod.',
      'Enforce one-way layers so cycles cannot form, with leaf modules for data and types.',
      'Smoke-test every entry of the minified production build.',
      'Record existing cycles, fail on new ones, and remove top-level-read cycles first.'
    ],
    sources: [
      ['ECMAScript: Cyclic Module Records', 'https://tc39.es/ecma262/#sec-cyclic-module-records'],
      ['MDN: JavaScript modules', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules'],
      ['MDN: Temporal dead zone', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let#temporal_dead_zone_tdz'],
      ['Rolldown: strictExecutionOrder', 'https://rolldown.rs/reference/OutputOptions.strictExecutionOrder'],
      ['Vite: Building for production', 'https://vite.dev/guide/build'],
      ['madge', 'https://github.com/pahen/madge'],
      ['eslint-plugin-import-x: no-cycle', 'https://github.com/un-ts/eslint-plugin-import-x/blob/master/docs/rules/no-cycle.md']
    ],
    portal: {
      good: [
        'ES modules link, then run depth-first post-order; in a cycle the module reached last runs first, and a top-level read of a `const`, `let` or `class` export throws; function declarations survive.',
        'Dev, tests and builds enter the graph differently; a shared chunk has one order for every page, and builds can disguise the bug as a minified name or a `TypeError`. Extract a leaf module and check cycles in CI.'
      ],
      code: { lang: 'js', tags: ['javascript', 'esm', 'bundlers', 'tdz'], src: "// plot-data.js: imports nothing, so it can run first in any order\nexport const PLOT_SIZES = { full: 250, half: 125 };\nexport const RATE = 0.14;" }
    }
  });
})();
