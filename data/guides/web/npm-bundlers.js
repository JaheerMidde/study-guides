(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small', s0 = 'd-small d-text', m0 = 'd-mono d-small';
  // One stepper frame: the command on top, four places in a row, and a note below.
  const fr = (cmd, lit, note) => {
    const box = (i, x, title, a, b) => B(x, 46, 166, 92, lit.includes(i) ? 'f-yellow' : 'f-grey', [title, 'd-bold d-small'], [a, m0], [b, S]);
    return `${T(360, 24, cmd, 'd-mono d-mid')}${box(0, 8, 'package.json', '"^4.3.0"', 'the wishes')}${box(1, 188, 'lock file', '4.3.0', 'the exact answer')}${box(2, 368, 'node_modules', 'the code', 'never in Git')}${box(3, 548, 'dist', 'built files', 'for visitors')}${B(100, 160, 520, 44, 'f-blue', [note, s0])}`; };
  // Coloured cells for the version table.
  const cell = (x, y, ok, v) => B(x, y, 86, 32, ok ? 'f-green' : 'f-grey', [v, ok ? m0 : 'd-mono d-small d-faint']);

  registerGuide('npm-bundlers', {
    schema: 2,
    id: 'npm-bundlers', track: 'web', order: 13, level: 'Easy',
    title: 'npm, package.json, Node and bundlers',
    concepts: ['npm', 'node', 'bundlers', 'versions'],
    verified: '2026-12-24',
    goal: 'Noor is building a small website for the Seaview Kite Festival on 12 June 2027. It shows a countdown and, on request, a map of the kite field. She uses two libraries that other people wrote, and a tool that packs everything up. By the end of this guide you will be able to read her `package.json`, say which versions her project will really install and why, and explain what happens between her source files and the files that reach a visitor\'s phone.',
    question: ['npm, package.json, Node and bundlers.'],
    ask: [
      'What are **Node.js** and **npm**, and what is `package.json` for?',
      'What is the difference between `dependencies` and `devDependencies`?',
      'What do **`^`** and **`~`** allow, and what is the **lock file** for?',
      'What is the difference between **`npm install`** and **`npm ci`**?',
      'What does a **bundler** do, and how is the dev server different from a production build?'
    ],
    plain: 'My website uses other people\'s code. How do I fetch it, keep it at known versions, and turn everything into a few small files for the browser?',
    expects: [
      'That you know which parts run on **your computer** and which run in the **visitor\'s browser**.',
      'That you can **read a version range** and know that the lock file decides what is installed.',
      'That you treat a new package as **code from a stranger** that you are letting in.',
      'That you can describe the **module graph**, tree shaking and code splitting in plain words.',
      'That you know that everything sent to the browser is **public**.'
    ],
    words: [
      ['Node.js', 'A program that runs JavaScript outside a browser, on your computer or on a server.'],
      ['npm', 'The tool that comes with Node for installing packages and running project commands. Also the name of the public registry.'],
      ['Package', 'A folder of code that somebody published so that others can install it.'],
      ['Registry', 'The server from which packages are downloaded.'],
      ['`package.json`', 'The file that describes your project: its name, its commands and the packages it needs.'],
      ['Dependency', 'A package your project needs. It often needs further packages itself.'],
      ['`node_modules`', 'The folder into which npm unpacks all packages.'],
      ['Version range', 'A rule such as `^4.3.0` that says which versions are acceptable.'],
      ['Lock file', '`package-lock.json`: the exact version and checksum of every installed package.'],
      ['Install script', 'A command that a package asks to run on your computer while it is being installed.'],
      ['Bundler', 'A tool that follows your imports and produces the files to publish.'],
      ['Tree shaking', 'Leaving out exported code that nobody uses.'],
      ['Code splitting', 'Putting part of the code into a separate file that is fetched only when needed.'],
      ['Minifying', 'Making code shorter for machines: no spaces or comments, shorter names.']
    ],
    prereqs: [['js-basics', 'functions, values and `import` statements'], ['html-basics', 'how a page loads its script and style files']],
    analogy: {
      title: 'the kite kit',
      paras: [
        'Noor does not make the string or the carbon rods herself. She writes a **shopping list**: "rods, 8 mm, any batch from this series". The shop gives her a **receipt** with the exact batch number of everything, including the glue that came inside the kit. With the receipt, Felix can buy exactly the same things next month, even if newer batches are on the shelf.',
        'Then comes the workshop. Saws and clamps stay there. What goes to the field is only the finished kite, folded small, with the spare parts in a second bag that somebody opens only if needed. `package.json` is the list, the lock file is the receipt, the bundler is the workshop, and the second bag is code splitting.'
      ]
    },
    figures: [
      {
        id: 'who', viewBox: '0 0 720 224', title: 'What runs where',
        desc: 'On the left, Noor\'s laptop, where Node runs npm and Vite. They turn the source files and node_modules into the folder dist. In the middle, a web server holds the files of dist. On the right, the visitor\'s phone, where the browser runs the built JavaScript. There is no Node on the phone.',
        caption: '**Node runs the tools.** The browser runs the result. A visitor needs neither Node nor npm.',
        svg: `${T(165, 22, 'Noor’s laptop (Node)', 'd-title d-mid')}${B(12, 36, 306, 176, 'f-none')}${B(24, 52, 130, 66, 'f-blue', ['your source', 'd-bold'], ['src, index.html', S])}${B(24, 134, 130, 66, 'f-grey', ['node_modules', 'd-bold d-small'], ['other people’s code', S])}${B(192, 94, 112, 66, 'f-orange', ['npm run build', m0], ['Vite', S])}${A('M154 90 L190 114')}${A('M154 166 L190 142')}
          ${A('M304 127 H390', '-good')}${T(348, 114, 'dist', m0 + ' d-mid')}${T(456, 22, 'web server', 'd-title d-mid')}${B(392, 94, 128, 66, 'f-green', ['built files', 'd-bold'], ['html, js, css', S])}${A('M520 127 H578', '-good')}${T(644, 22, 'visitor', 'd-title d-mid')}${B(580, 70, 128, 114, 'f-purple', ['browser', 'd-bold'], ['on a phone', S], ['no Node here', S])}`
      },
      {
        id: 'ranges', viewBox: '0 0 720 250', title: 'Which versions does a range accept?',
        desc: 'A table of releases of date-fns: 4.3.0, 4.3.1, 4.4.0, 4.9.0 and 5.0.0. Of these, 4.3.1, 4.9.0 and 5.0.0 are imagined. The range 4.3.0 accepts only 4.3.0. The tilde range accepts 4.3.0 and 4.3.1. The caret range accepts everything below 5.0.0. Below, for esbuild with caret 0.28.2: 0.28.2 and 0.28.9 are accepted, 0.29.0 and 1.0.0 are not.',
        caption: 'Green means allowed. Below 1.0.0 the caret is much **stricter**: the middle number may not change.',
        svg: `${[['4.3.0', [1, 0, 0, 0, 0]], ['~4.3.0', [1, 1, 0, 0, 0]], ['^4.3.0', [1, 1, 1, 1, 0]]].map(([r, f], i) => `${T(12, 56 + i * 40, r, M)}${['4.3.0', '4.3.1', '4.4.0', '4.9.0', '5.0.0'].map((v, j) => cell(110 + j * 96, 36 + i * 40, f[j], v)).join('')}`).join('')}
          ${T(12, 22, 'date-fns (4.3.1, 4.9.0 and 5.0.0 are imagined)', S)}${L('M12 168 H708')}${T(12, 190, 'esbuild, a version below 1.0.0', S)}${T(12, 224, '^0.28.2', M)}${['0.28.2', '0.28.9', '0.29.0', '1.0.0'].map((v, j) => cell(110 + j * 96, 204, j < 2, v)).join('')}`
      },
      {
        id: 'lock', viewBox: '0 0 720 250', title: 'The range is a wish, the lock file is the answer',
        desc: 'package.json says caret 4.3.0 for date-fns. With the lock file, which says 4.3.0, npm ci on Felix\'s laptop installs 4.3.0, the same as on Noor\'s. Without a lock file, npm install picks the newest version in the range, which is 4.4.0.',
        caption: 'The same `package.json` can give **two different results**. The committed lock file removes the surprise.',
        svg: `${B(12, 92, 170, 66, 'f-blue', ['package.json', 'd-bold'], ['"date-fns": "^4.3.0"', m0])}${B(264, 28, 200, 66, 'f-green', ['package-lock.json', 'd-bold'], ['date-fns 4.3.0', m0])}${B(264, 164, 200, 66, 'f-red', ['no lock file', 'd-bold'], ['newest in range', S])}
          ${A('M182 108 L262 68', '-good')}${A('M182 142 L262 188', '-bad')}${B(548, 28, 160, 66, 'f-green', ['Felix: npm ci', m0], ['installs 4.3.0', 'd-good d-small'])}${B(548, 164, 160, 66, 'f-red', ['npm install', m0], ['installs 4.4.0', 'd-bad d-small'])}${A('M464 61 H546', '-good')}${A('M464 197 H546', '-bad')}`
      },
      {
        id: 'graph', viewBox: '0 0 720 262', title: 'The module graph of the festival site',
        desc: 'index.html loads main.js. main.js imports countdown.js, which imports date-fns, and it imports style.css. main.js also has a dynamic import of map.js, which imports leaflet and the leaflet style sheet. The files imported directly form the first chunk, index JavaScript of 3.50 kilobytes. The files behind the dynamic import form the map chunk of 148.91 kilobytes.',
        caption: 'A normal `import` puts code into the **first file**. A dynamic `import()` starts a **second one**.',
        svg: `<rect class="f-none d-dash" x="6" y="30" width="540" height="100" rx="10"/><rect class="f-none d-dash" x="6" y="160" width="540" height="96" rx="10"/>${T(558, 72, 'index-qn6_rMhN.js', m0)}${T(558, 90, '3.50 kB, at once', S)}${T(558, 200, 'map-R1m5fXlj.js', m0)}${T(558, 218, '148.91 kB, on click', S)}
          ${B(20, 58, 110, 40, 'f-blue', ['main.js', m0])}${B(182, 40, 130, 36, 'f-blue', ['countdown.js', m0])}${B(182, 86, 130, 36, 'f-green', ['style.css', m0])}${B(364, 40, 130, 36, 'f-grey', ['date-fns', m0])}${B(182, 190, 130, 40, 'f-purple', ['map.js', m0])}${B(364, 172, 130, 36, 'f-grey', ['leaflet', m0])}${B(364, 214, 130, 36, 'f-green', ['leaflet.css', m0])}
          ${A('M130 70 L180 60')}${A('M130 86 L180 102')}${A('M312 58 H362')}<path class="d-arrow d-dash" d="M75 98 V210 H180"/>${T(86, 148, 'import() on click', S)}${A('M312 202 L362 192')}${A('M312 218 L362 230')}`
      },
      {
        id: 'size', viewBox: '0 0 720 214', title: 'JavaScript needed to show the countdown',
        desc: 'Three bars drawn to scale. With the map split off: 3.50 kilobytes. With all of date-fns imported: 75.33 kilobytes. With the map imported at the top: 150.47 kilobytes.',
        caption: 'Measured builds of the same site, **drawn to scale**. Two small lines of code decide most of the weight.',
        svg: `${[['map loaded on click', 3.50, 'f-green'], ['all of date-fns imported', 75.33, 'f-orange'], ['map imported at the top', 150.47, 'f-red']].map(([a, kb, k], i) => { const w = +(kb * 3.2).toFixed(1), y = 20 + i * 66; return `${T(12, y, a, s0)}<rect class="${k}" x="12" y="${y + 10}" width="${w}" height="28"/>${T(22 + w, y + 29, kb.toFixed(2) + ' kB', M)}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'journey', viewBox: '0 0 720 212', title: 'From Noor\'s laptop to a visitor\'s phone',
      desc: 'Seven frames with four places: package.json, the lock file, node_modules and dist. Noor installs packages, commits, Felix runs npm ci, starts the dev server, builds, and finally a visitor loads the built files.',
      svg: `<g class="step-frame" data-caption="Step 1: Noor runs npm install date-fns. npm downloads the package and writes the range into package.json.">${fr('npm install date-fns', [0, 2], 'the range is the newest version with a ^ in front')}</g>
        <g class="step-frame" data-caption="Step 2: the lock file records the exact version and a checksum for every package, including the packages of packages.">${fr('(the same command)', [1], '4.3.0, plus its address and checksum')}</g>
        <g class="step-frame" data-caption="Step 3: she commits package.json and the lock file together. node_modules is listed in .gitignore.">${fr('git add package.json package-lock.json', [0, 1], 'small text files travel; the downloaded code does not')}</g>
        <g class="step-frame" data-caption="Step 4: Felix clones the project and runs npm ci. npm builds node_modules exactly as the lock file says.">${fr('npm ci   (on Felix’s laptop)', [1, 2], 'date-fns 4.3.0, although 4.4.0 exists')}</g>
        <g class="step-frame" data-caption="Step 5: npm run dev starts Vite. It serves the source files one by one, transforming each when the browser asks for it. No dist folder is involved.">${fr('npm run dev', [2], 'a local server for working, not for publishing')}</g>
        <g class="step-frame" data-caption="Step 6: npm run build follows the imports and writes small files with a hash in their names into dist.">${fr('npm run build', [2, 3], 'index-qn6_rMhN.js, map-R1m5fXlj.js and more')}</g>
        <g class="step-frame" data-caption="Step 7: the files of dist are put on a web server. A visitor gets 3.50 kB of JavaScript, and the map code only after pressing the button.">${fr('a visitor opens the site', [3], 'browser loads index.html, then the files it names')}</g>`
    }],
    bigPicture: [
      'JavaScript was made for browsers. **Node.js** runs it outside them, so build tools can be written in JavaScript too. **npm** installs those tools and the libraries, and runs the project\'s commands.',
      { figure: 'who' },
      'Keep this split in mind. Noor\'s tools may use her disk and her network. The visitor gets only the files that the build produced, and can read every byte of them.',
      { stepper: 'journey' }
    ],
    stepsIntro: ['Every command output and file size below comes from a real build of the festival site, with Node 26.15.1, npm 11.21.3 and Vite 8.4.6 on a Mac.', { callout: { kind: 'version', paras: ['On 24 December 2026, Node 26 is the current long term support line and ships npm 11. npm 12 is already published and installs separately. Vite 8 needs Node 20.19 or newer in line 20, or 22.12 or newer. Check the official pages before you rely on any of these numbers.'] } }],
    steps: [
      {
        title: 'run JavaScript without a browser',
        body: [
          'Noor\'s countdown is a plain function: it takes a date and returns a sentence. Nothing in it needs a page. So she can try it in the terminal. A file `scripts/days.js` imports the function, gives it 1 May 2027 and prints the result. `node scripts/days.js` answers `42 days to go`.',
          'Node has no `document` and no buttons, because there is no page. It can read files, open network connections and start programs, which a web page may not. That is why tools run in Node, and why you should care **whose** code you run there.',
          'npm arrives together with Node. It does three jobs: it downloads packages from the registry, it keeps the record of which ones your project needs, and it runs your project\'s commands.'
        ]
      },
      {
        title: 'read package.json and use its scripts',
        body: [
          'Every npm project has a `package.json`. You can create one with `npm init`. Noor\'s has a name, a version, the line `"private": true` (so that it can never be published by accident), `"type": "module"` (so that Node reads `.js` files as modules with `import`), a `scripts` section and two lists of packages.',
          { table: { title: 'The scripts of the festival site', head: ['Command', 'Runs', 'For'], rows: [['`npm run dev`', '`vite`', 'a local server while writing'], ['`npm run build`', '`vite build`', 'the files to publish, in `dist`'], ['`npm run preview`', '`vite preview`', 'looking at `dist` locally'], ['`npm run widget`', '`esbuild …`', 'one small file that other village sites can embed']] } },
          'A script is a short name for a longer command. Its other benefit: while it runs, the folder `node_modules/.bin` is on the search path. So `vite` is found although it is not installed on the whole computer, and everyone on the project uses the same version of it.',
          '**`npx`** runs a package\'s command directly, as in `npx vite --version`. If the package is installed in the project, that copy runs. If it is not, npx offers to download it and run it, and asks first. Read that question: a typing mistake in a name can fetch somebody else\'s package.'
        ]
      },
      {
        title: 'separate what the site needs from what the workshop needs',
        body: [
          '`npm install date-fns` adds a package to **`dependencies`**. `npm install --save-dev vite` adds it to **`devDependencies`**. The first list is for code that your program needs when it runs. The second is for tools used only to develop, test and build.',
          'Noor\'s lists are short: `date-fns` and `leaflet` in the first, `vite` and `esbuild` in the second. Yet on her Mac `node_modules` holds 20 packages, about 87 MB, because packages have dependencies of their own. The lock file even lists 71: 55 of them are builds for particular operating systems and processors, and her Mac downloads only the few that fit it.',
          'A surprise for many: **this split does not decide what is in the browser bundle.** The bundler follows the imports. If `main.js` imported something from a dev dependency, it would be packed; a dependency that nothing imports is not. The split matters on a server, where `npm ci --omit=dev` installs only the first list, and for a library, because people who install your library get its dependencies but not its dev dependencies.',
          { callout: { kind: 'warn', paras: ['A build server needs the dev dependencies, because the build tools are in them. If the variable `NODE_ENV` is `production` while installing, npm skips them, and the build fails with "command not found".'] } }
        ]
      },
      {
        title: 'read a version range',
        body: [
          'Package versions usually follow **semantic versioning**: `MAJOR.MINOR.PATCH`, as in `4.3.0`. A patch release fixes bugs, a minor release adds features, and a major release may break your code. It is a promise by the author, not a guarantee.',
          'In `package.json` you normally write a range, not one version. `npm install` writes a caret, `^`, by itself.',
          { figure: 'ranges' },
          { table: { title: 'The three forms you will meet', head: ['Written', 'Means', 'In words'], rows: [['`4.3.0`', 'exactly 4.3.0', 'this one only'], ['`~4.3.0`', '`>=4.3.0 <4.4.0`', 'bug fixes only'], ['`^4.3.0`', '`>=4.3.0 <5.0.0`', 'fixes and new features'], ['`^0.28.2`', '`>=0.28.2 <0.29.0`', 'below 1.0.0, fixes only'], ['`^0.0.3`', '`>=0.0.3 <0.0.4`', 'exactly this one']] } },
          'The last two rows surprise people. Before version 1.0.0, an author may break things in any release, so the caret holds the **first number that is not zero** still.'
        ]
      },
      {
        title: 'lock the exact versions',
        body: [
          'Noor started the site when 4.3.0 was the newest date-fns. Her `package.json` says `^4.3.0`, and `package-lock.json` says `4.3.0`, with the download address and a checksum called `integrity`. Since then 4.4.0 has appeared.',
          { figure: 'lock' },
          'Run `npm install` in a project with a lock file that fits `package.json`, and it keeps the locked versions. New releases come in only when you ask. `npm outdated` shows what you could get: for date-fns it prints Current 4.3.0, Wanted 4.4.0 (the newest inside your range) and Latest 4.4.0. `npm update date-fns` then installs 4.4.0 and rewrites the lock file.',
          '**`npm ci`** is for build servers and fresh copies. It deletes `node_modules`, installs exactly what the lock file says, and never changes either file. If somebody edited `package.json` without updating the lock file, it stops. Change leaflet to `~1.8.0` while the lock file has 1.9.4, and it reports: "`npm ci` can only install packages when your package.json and package-lock.json … are in sync."',
          'So commit the lock file, keep `node_modules` out of Git, and read lock file changes in a pull request like other changes.'
        ]
      },
      {
        title: 'see what the bundler does',
        body: [
          'A browser can load modules by itself. But a site with libraries would then fetch hundreds of small files, and without extra setup it cannot find a package by its bare name, such as `date-fns`. A **bundler** solves both. Vite 8 uses a bundler called Rolldown.',
          'It starts at `index.html`, finds `main.js`, and follows every `import`. What it finds is the **module graph**. Noor\'s build reports "314 modules transformed": mostly the many small files of date-fns.',
          { figure: 'graph' },
          '**Tree shaking.** `countdown.js` also exports a function `packingList` that nobody imports. It is missing from the built file. Of date-fns, only what `differenceInCalendarDays` needs survives. This works because `import` and `export` can be read without running the code. It fails when you ask for everything: `import * as dates from \'date-fns\'` followed by `window.dates = dates` makes the first file 75.33 kB instead of 3.50 kB.',
          '**Code splitting.** The map library is large, and many visitors only want the date. `await import(\'./map.js\')` inside the click handler tells the bundler to make a second file.',
          { figure: 'size' },
          '**Minifying and compressing.** Without minifying, the first file is 13.31 kB and the map file 243.59 kB. With it, 3.50 and 148.91. A server can also compress what it sends: with gzip, the first file is 1.67 kB.',
          '**Hashes in file names.** In `index-qn6_rMhN.js`, the last part is calculated from the content. Change the countdown text and the name changes to `index-Cocr42yH.js`, while the map file keeps its name. So a server can let browsers keep these files for a year, as long as `index.html`, which names them, is checked every time.'
        ]
      },
      {
        title: 'keep the dev server and the build apart',
        body: [
          '`npm run dev` and `npm run build` do different things, and the difference explains many "it worked on my machine" moments.',
          { table: { title: 'Two ways of running the same source', head: ['Question', 'Dev server', 'Production build'], rows: [['What is served?', 'Your files, one by one', 'Bundled files from `dist`'], ['When is work done?', 'When the browser asks for a file', 'All at once, before publishing'], ['Minified?', 'No', 'Yes'], ['Unused code removed?', 'No, `packingList` is there', 'Yes'], ['After you save a file', 'The page updates at once', 'Nothing, until you build again']] } },
          'For libraries, the dev server does pack each into a single file in advance. It also strips the types from TypeScript files **without checking them**, so run the type checker separately.',
          'Never publish with the dev server. Before publishing, run `npm run build` and look at the result with `npm run preview`, which is also only a local tool.',
          { callout: { kind: 'warn', paras: ['**A built website has no secrets.** Vite copies every environment variable that starts with `VITE_` into the code as plain text when the code uses it. A test with `VITE_MAP_KEY=demo-map-key-123` put that string into the built file. A variable without the prefix, `MAIL_KEY`, came out as `undefined`. Keys that must stay secret belong on a server.'] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Packages are code from strangers' },
      'Installing a package can run its **install scripts** on your computer, with your rights, before you have used a single line of it. Attackers have published bad versions of real packages and look-alike names for exactly this reason.',
      '`esbuild` has a harmless one, `postinstall: node install.js`. npm 11.21.3 ran such scripts and warned that they were "not yet covered by allowScripts". npm 12 **blocks** the scripts of dependencies until you approve them. You review the list with `npm install-scripts ls` and approve with `npm install-scripts approve esbuild`, which records the package and version in `package.json`.',
      { h3: 'Before you add a package' },
      { ordered: ['Do you need it? Ten lines of your own can be better.', 'Check the exact name, the age, how often it is downloaded and who maintains it.', 'Look at its own dependencies. Each is another stranger.', 'Check the size it adds to the build.', 'Run `npm audit` for **known** problems. It cannot detect a new attack.'] }
    ],
    staffIntro: 'A staff-level answer is about many people and many builds: make installs repeatable, limit what strangers can do, watch the size, and keep upgrades routine.',
    staffPoints: [
      { title: 'Make every build repeatable', body: [
        'Commit the lock file, use `npm ci` in the build, and pin the Node version, for example with `"engines"` in `package.json` or a version file that the team\'s tools read. Then a build that fails today and passed yesterday has one fewer possible cause.',
        { callout: { kind: 'staff', paras: ['`engines` only warns by default. If the version must be enforced, set `engine-strict` in the project\'s `.npmrc`, or check it in the build.'] } }
      ] },
      { title: 'Reduce what an attack can reach', body: [
        'A bad package version is usually found and removed quickly. So a rule that you do not install releases younger than a few days helps; npm has a setting for this, `min-release-age`.',
        'Keep publishing keys and cloud keys away from the machine that installs packages, or give the build only short-lived ones. Then a malicious script finds little to steal.'
      ] },
      { title: 'Give size a budget', body: [
        'The difference between 3.50 kB and 150.47 kB was one line. Nobody notices it in review unless a number is shown. Record the size of the first load in the build, and fail it when it passes an agreed limit.',
        'Measure what a visitor needs first, not only the total. Splitting does not remove code; it moves it to the moment it is wanted.'
      ] },
      { title: 'Upgrade a little, often', body: [
        'A project left alone for two years faces several major upgrades at once. A tool such as Dependabot or Renovate opens a small pull request for each new version, and your tests judge it.',
        'This only works if the tests are good enough to trust. Read the change notes for major versions, and remember that even a patch can break something.'
      ] }
    ],
    walks: [
      { label: 'package.json: the description of the project', lang: 'json',
        code: `{
  "name": "kite-festival",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "widget": "esbuild src/widget.js --bundle --minify --outfile=public/widget.js"
  },
  "dependencies": {
    "date-fns": "^4.3.0",
    "leaflet": "^1.9.4"
  },
  "devDependencies": {
    "esbuild": "^0.28.2",
    "vite": "^8.4.6"
  }
}`,
        notes: [
          'JSON allows no comments and no comma after the last item.',
          '`npm install <name>` edits the two lists for you. If you edit them by hand, run `npm install` so that the lock file follows.',
          'Vite copies the folder `public` into `dist` unchanged, so `widget.js` keeps a fixed name.'
        ] },
      { label: 'src/main.js and src/countdown.js: what is loaded when', lang: 'js',
        code: `// src/main.js
import { countdownText } from './countdown.js';
import './style.css';

const line = document.querySelector('#countdown');
line.textContent = countdownText(new Date());

document.querySelector('#show-map').addEventListener('click', async () => {
  const { showMap } = await import('./map.js');
  showMap('map');
});

// src/countdown.js
import { differenceInCalendarDays } from 'date-fns';

export const festival = new Date(2027, 5, 12); // 12 June 2027

export function countdownText(today) {
  const days = differenceInCalendarDays(festival, today);
  if (days > 1) return \`\${days} days to go\`;
  if (days === 1) return 'Tomorrow!';
  return days === 0 ? 'Today!' : 'See you next year';
}`,
        notes: [
          'Months are counted from 0 in a JavaScript `Date`, so 5 is June.',
          'The two imports at the top of `main.js` go into the first file. The `import()` inside the click handler starts the second.',
          'Importing a CSS file is something the bundler understands. Plain Node does not.'
        ] },
      { label: 'terminal: the lock file at work', lang: 'bash',
        code: `npm ci
# added 20 packages, and audited 21 packages
npm ls date-fns
# └── date-fns@4.3.0

npm outdated
# Package   Current  Wanted  Latest
# date-fns    4.3.0   4.4.0   4.4.0

npm update date-fns
npm ls date-fns
# └── date-fns@4.4.0`,
        notes: [
          'The output is shortened.',
          '"Wanted" is the newest version that your range allows. "Latest" is the newest that the author has published as stable.',
          'After the update, `package.json` still said `^4.3.0`. Only the lock file changed, which is why the lock file belongs in Git.'
        ] },
      { label: 'terminal: a production build', lang: 'bash',
        code: `npm run build
# ✓ 314 modules transformed.
# dist/index.html                  0.51 kB │ gzip:  0.33 kB
# dist/assets/index-C6tGTWDR.css   0.02 kB │ gzip:  0.04 kB
# dist/assets/map-vh-t_kPv.css    15.09 kB │ gzip:  6.36 kB
# dist/assets/index-qn6_rMhN.js    3.50 kB │ gzip:  1.67 kB
# dist/assets/map-R1m5fXlj.js    148.91 kB │ gzip: 43.34 kB

npm run preview`,
        notes: [
          '1 kB is 1,000 bytes here. Sizes and hashes will differ on your project.',
          'The map files are listed, but a visitor downloads them only after the click.',
          'Publish the folder `dist`, not the folder with your source and `node_modules`.'
        ] }
    ],
    demos: [
      {
        title: 'Which version does the range accept?',
        intro: 'Choose a range from the festival project, or a form you have seen elsewhere. Then type a version and see whether it fits.',
        markup: `<div class="demo-controls"><label>Range <select class="nr-range"><option>^4.3.0</option><option>~4.3.0</option><option>4.3.0</option><option>^1.9.4</option><option>^0.28.2</option><option>~0.28.2</option><option>^0.0.3</option></select></label><label>A version <input class="nr-ver" value="4.4.0" size="10" spellcheck="false"></label></div>
          <p class="demo-readout nr-read" aria-live="polite"></p><div class="demo-stage"><div class="nr-row"></div></div>`,
        css: '.nr-row{display:flex;flex-wrap:wrap;gap:6px}.nr-v{border:1px solid #64748b;border-radius:6px;padding:3px 9px;font-family:ui-monospace,Menlo,monospace;font-size:.85rem;opacity:.65}.nr-v.nr-yes{border-color:#22c55e;border-width:2px;opacity:1;font-weight:700}:root[data-theme="light"] .nr-v.nr-yes{border-color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const sample = ['0.0.3', '0.0.4', '0.28.2', '0.28.9', '0.29.0', '1.0.0', '1.9.4', '1.10.0', '2.0.0', '4.2.1', '4.3.0', '4.3.1', '4.4.0', '4.9.0', '5.0.0'];
          const parse = v => /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(v) ? v.split('.').map(Number) : null;
          const cmp = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
          function bounds(range) {
            const sign = /^[\^~]/.test(range) ? range[0] : '', low = parse(range.slice(sign.length));
            if (!sign) return [low, null];
            const [a, b, c] = low;
            const high = sign === '~' ? [a, b + 1, 0] : a > 0 ? [a + 1, 0, 0] : b > 0 ? [0, b + 1, 0] : [0, 0, c + 1];
            return [low, high];
          }
          const fits = (v, range) => { const [low, high] = bounds(range); return high ? cmp(v, low) >= 0 && cmp(v, high) < 0 : cmp(v, low) === 0; };
          function draw() {
            const range = $('.nr-range').value, text = $('.nr-ver').value.trim(), v = parse(text), [low, high] = bounds(range);
            const rule = high ? 'at least ' + low.join('.') + ' and below ' + high.join('.') : 'exactly ' + low.join('.');
            G.put($('.nr-read'), range + ' means ' + rule + '. ' + (v ? text + ': ' + (fits(v, range) ? 'allowed.' : 'not allowed.') : 'Type a version as three numbers, such as 4.4.0.'));
            G.put($('.nr-row'), sample.map(s => G.el('span', { class: 'nr-v' + (fits(parse(s), range) ? ' nr-yes' : '') }, s)));
          }
          $('.nr-range').addEventListener('change', draw); $('.nr-ver').addEventListener('input', draw); draw();
        },
        read: 'The demo applies the rules for plain version numbers, without pre-releases such as `5.0.0-alpha.0`. Its answers were compared with the `semver` package that npm itself uses. The row of versions is a sample; bold ones fit the range.'
      },
      {
        title: 'What does the visitor download?',
        intro: 'These are four real builds of the festival site. Pick one, then press the button as a visitor would.',
        markup: `<div class="demo-controls"><label>Build <select class="nb-kind"><option value="split">as written</option><option value="static">map imported at the top</option><option value="all">all of date-fns imported</option><option value="raw">not minified</option></select></label><button type="button" class="nb-map">Show the map</button></div>
          <div class="demo-stage"><ul class="nb-files"></ul></div><p class="demo-readout nb-read" aria-live="polite"></p>`,
        css: '.nb-files{list-style:none;margin:0;padding:0}.nb-files li{display:flex;flex-wrap:wrap;gap:4px 12px;justify-content:space-between;border:1px solid #64748b;border-radius:8px;padding:5px 10px;margin:0 0 5px;font-family:ui-monospace,Menlo,monospace;font-size:.85rem}.nb-files li.nb-later{border-style:dashed;opacity:.65}.nb-files li.nb-got{border-color:#22c55e;border-width:2px}:root[data-theme="light"] .nb-files li.nb-got{border-color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const builds = {
            split: [[['index-qn6_rMhN.js', 3.50], ['index-C6tGTWDR.css', 0.02]], [['map-R1m5fXlj.js', 148.91], ['map-vh-t_kPv.css', 15.09]]],
            static: [[['index-B8YwPa5r.js', 150.47], ['index-BeM1rW6g.css', 15.12]], []],
            all: [[['index-CRBdE4Dm.js', 75.33], ['index-C6tGTWDR.css', 0.02]], [['map-zyO68LLz.js', 148.44], ['map-vh-t_kPv.css', 15.09]]],
            raw: [[['index-WG2vmBHN.js', 13.31], ['index-BhfHDPo_.css', 0.03]], [['map-CktmZmAE.js', 243.59], ['map-DvTUgzRd.css', 19.37]]]
          };
          let clicked = false;
          function draw() {
            const [first, later] = builds[$('.nb-kind').value], got = clicked ? [...first, ...later] : first;
            const li = (f, isLater) => G.el('li', { class: isLater && !clicked ? 'nb-later' : 'nb-got' }, G.el('span', {}, f[0]), G.el('span', {}, f[1].toFixed(2) + ' kB' + (isLater && !clicked ? ', not fetched yet' : '')));
            G.put($('.nb-files'), first.map(f => li(f, false)), later.map(f => li(f, true)));
            const js = got.filter(f => f[0].endsWith('.js')).reduce((n, f) => n + f[1], 0);
            G.put($('.nb-read'), 'JavaScript fetched so far: ' + js.toFixed(2) + ' kB. ' + (clicked ? (later.length ? 'The click fetched the map files.' : 'The click fetched nothing new: the map code came at the start.') : 'The map has not been asked for.'));
          }
          $('.nb-kind').addEventListener('change', () => { clicked = false; draw(); }); $('.nb-map').addEventListener('click', () => { clicked = true; draw(); }); draw();
        },
        read: 'The names and sizes were copied from real Vite 8.4.6 builds; the demo does not build anything. Sizes are before gzip. It leaves out `index.html` and the map tiles, which are pictures from another server.'
      }
    ],
    mistakes: [
      { wrong: '`^4.3.0` means that I have version 4.3.0.', right: 'It is a range. The lock file says which version you have.' },
      { wrong: 'I delete the lock file whenever an install fails.', right: 'That picks new versions for everything. Find the conflicting package and change only that.' },
      { wrong: 'What is in `devDependencies` can never reach the browser.', right: 'The bundler follows imports, not lists. Whatever is imported is packed.' },
      { wrong: 'My API key is safe in `.env`.', right: 'A `VITE_` variable that the code uses ends up as text in the published file.' },
      { wrong: 'It runs with `npm run dev`, so it is ready.', right: 'The build does different work. Build and preview before publishing.' },
      { wrong: '`npm audit` reports nothing, so the packages are safe.', right: 'It knows published problems only. A fresh attack is not yet in its list.' },
      { wrong: 'I commit `node_modules`, so that everyone has the same code.', right: 'Commit the lock file and run `npm ci`. The folder is large and partly differs per operating system.' }
    ],
    say: [
      'Node runs JavaScript outside the browser, and npm installs packages and runs scripts. package.json describes the project, with runtime packages in dependencies and tools in devDependencies.',
      'A caret allows newer minor and patch versions, a tilde only patches, and below 1.0 the caret is strict. The lock file records what was really installed, so I commit it and use npm ci in the build.',
      'A bundler follows the imports from the entry point, removes unused code, minifies, splits at dynamic imports and puts content hashes in the names. The dev server skips most of that for speed.',
      'Every package is code I am trusting, and everything in the bundle is public, so I keep secrets on a server.'
    ],
    follow: [
      ['What are peer dependencies?', 'A package uses them to say "I need you to have this library, and I will use yours". A plugin for a framework does this, so that there is one copy of the framework and not two.'],
      ['How does Node find `import \'date-fns\'`?', 'It looks for a folder of that name in `node_modules`, first next to the file and then in parent folders. The package\'s own `package.json` says which file to load. A browser does not do this, which is one reason for bundling.'],
      ['What do you do with a merge conflict in the lock file?', 'I settle `package.json` first, then run `npm install`, which can solve conflict markers in the lock file. I check the diff and run the tests. I do not merge the file by hand.'],
      ['Are `npm`, `yarn` and `pnpm` the same?', 'They install from the same kind of registry and read `package.json`, but each has its own lock file and folder layout. A project should use one and commit only its lock file.'],
      ['Why did my bundle stay large although I import one function?', 'Some packages are written in the older CommonJS style, or run code just by being imported, and then the bundler cannot safely drop things. I look at the built files with a size analysing tool and check the package.']
    ],
    quiz: [
      ['The range is `~1.9.4`. Is `1.10.0` allowed?', 'No. A tilde allows only patches: below 1.10.0.'],
      ['Is `0.29.0` allowed by `^0.28.2`?', 'No. Below 1.0.0 the caret keeps the first non-zero number, here 28.'],
      ['`package.json` says `^4.3.0`, the lock file says 4.3.0, and 4.4.0 exists. What does `npm ci` install?', '4.3.0. `npm ci` follows the lock file.'],
      ['Somebody changes a range in `package.json` so that the locked version no longer fits, and commits only that file. What happens in the build?', '`npm ci` stops with an error that the two files are not in sync.'],
      ['Noor imports the map at the top of `main.js`. What changes for a visitor who never wants the map?', 'They download it anyway: 150.47 kB of JavaScript instead of 3.50 kB.'],
      ['Why do the built files have a hash in their names?', 'The name changes when the content changes, so browsers may keep old files for a long time without ever showing outdated code.'],
      ['Is `VITE_MAIL_PASSWORD` a good place for a mail password?', 'No. If the code uses it, it is written into the public JavaScript. A server must hold it.']
    ],
    takeaways: [
      'Node runs the tools. The browser gets the built files.',
      '`package.json` states wishes; the lock file records the answer.',
      '`^` allows minor and patch updates, `~` patch updates, and below 1.0.0 both are tight.',
      'Commit the lock file and use `npm ci` in builds.',
      'The bundler follows imports: unused code goes, `import()` splits.',
      'Build and preview before publishing; the dev server is only for working.',
      'Everything in the bundle is public.',
      'Every package is a stranger: check it, and watch its install scripts.'
    ],
    related: ['git-basics', 'ts-basics', 'vite-dev-vs-prod', 'supply-chain-third-party-sri', 'react-lazy-code-splitting'],
    staff: [
      'Repeatable builds: lock file, `npm ci` and a pinned Node version.',
      'Limit install scripts, very new releases and the secrets a build can see.',
      'Set a size budget for the first load.',
      'Upgrade in small automatic pull requests that tests can judge.'
    ],
    sources: [
      ['npm Docs: package.json', 'https://docs.npmjs.com/cli/v11/configuring-npm/package-json'],
      ['npm Docs: npm ci', 'https://docs.npmjs.com/cli/v11/commands/npm-ci'],
      ['npm Docs: approve-scripts (npm 12)', 'https://docs.npmjs.com/cli/v12/commands/npm-approve-scripts'],
      ['node-semver: the version ranges', 'https://github.com/npm/node-semver#ranges'],
      ['Node.js: releases', 'https://nodejs.org/en/about/previous-releases'],
      ['Vite: Getting started', 'https://vite.dev/guide/'],
      ['Vite: Building for production', 'https://vite.dev/guide/build']
    ],
    portal: {
      good: [
        'Node runs JavaScript outside the browser, and npm installs packages and runs scripts. `dependencies` are needed by the program, `devDependencies` by the tools. `^` and `~` are ranges; the lock file records the exact versions, and `npm ci` installs them.',
        'A bundler follows imports, drops unused code, splits at `import()`, minifies and hashes file names. Everything in the bundle is public.'
      ],
      code: { lang: 'bash', tags: ['npm', 'node', 'bundlers', 'versions'], src: 'npm install date-fns\nnpm install --save-dev vite\ngit add package.json package-lock.json\n\n# on a fresh copy or a build server\nnpm ci\nnpm run build' }
    }
  });
})();
