(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('npm-bundlers', {
    schema: 3,
    id: 'npm-bundlers',
    track: 'web',
    order: 13,
    level: 'Easy',
    title: 'npm, package.json, Node and bundlers',
    concepts: ['npm', 'node', 'bundlers', 'versions'],
    verified: '2026-12-29',
    goal: 'After this guide you can read a `package.json`, install packages in the right way, and explain what a bundler does with your code.',
    ask: ['What are **Node.js** and **npm**, and what is `package.json` for?', 'What is the difference between `dependencies` and `devDependencies`?', 'What do **`^`** and **`~`** allow, and what is the **lock file** for?', 'What is the difference between **`npm install`** and **`npm ci`**?', 'What does a **bundler** do, and how is the dev server different from a production build?'],
    plain: 'What are all these tools that I need before I can start a modern web project?',
    start: {
      know: 'You know JavaScript modules: `import` and `export`.',
      need: 'Install Node.js from its website if you want to try the commands. Choose the version with the letters LTS. npm comes with it.'
    },
    words: [
      ['Node.js', 'A program that runs JavaScript without a browser.'], ['Package', 'Code from someone else that you can use in your project.'], ['npm', 'The program that installs packages.'], ['package.json', 'The file that describes your project.'], ['Dependency', 'A package that your project needs.'], ['Version range', 'Which versions of a package are allowed.'], ['Lock file', 'The list of the exact versions that were installed.'], ['Bundler', 'A tool that puts your many files together into a few small ones.'], ['Dev server', 'A program that shows your project while you are working on it.'],
      ['Registry', 'The server from which npm downloads packages.'],
      ['Library', 'Code that you call when you need it.'],
      ['Framework', 'Code that gives your project a fixed structure and calls your code.'],
      ['TypeScript and JSX', 'Two extensions of JavaScript. A tool has to translate them.'],
      ['Minify', 'Making code smaller without changing what it does.'],
      ['Content hash', 'Letters in a file name that are calculated from its content.'],
      ['Environment variable', 'A setting that comes from outside the code.']
    ],
    big: [
      'You could write a website with three files and no tools at all. But most projects use code from others, for example React. Then two questions come up.',
      '**React** is a tool for building user interfaces. You do not need to know it yet. Here it is only an example of code that someone else wrote.',
      '**Where does the untrusted code come from?** npm downloads it. **How does it get into the browser?** A bundler puts it together with your code.',
      { figure: 'way' },
      'The files that you write are not the files that the user gets. The tools in the middle change them.'
    ],
    lesson: [
      {
        title: 'JavaScript without a browser',
        body: [
          { word: ['Node.js', 'It takes a `.js` file and runs it in the terminal. The tools for web development are written in JavaScript too, so they need Node.'] },
          { lines: { title: 'In the terminal', lang: 'bash', rows: [
            ['node --version', 'Shows which version is installed.'],
            ['node hello.js', 'Runs the file `hello.js`.']
          ] } },
          'Node can read files and start servers. But it has no page, so `document` and `window` do not exist there. In the browser it is the other way round.',
          '**Why is that so?** Both use a JavaScript engine. Chrome and Node even use the same one, called V8. The language itself is the same: variables, arrays, promises. Everything else comes from the surroundings. The browser adds the page, and Node adds files and the network.',
          'That is why code for the browser can read no files from your disk. It would be terrible if every website could do that.',
          { think: { q: 'You run a file with `document.querySelector(…)` in Node. What happens?', a: 'You get the error `document is not defined`. There is no page in Node.' } }
        ]
      },
      {
        title: 'package.json',
        body: [
          { word: ['Package', 'For example React, or a library for dates. More than a million packages are free to use.'] },
          { word: ['npm', 'It downloads packages into the folder `node_modules`.'] },
          { word: ['Registry', 'The public server where the packages are stored: registry.npmjs.org. Its website for people is npmjs.com.'] },
          'When you install a package, npm asks the registry for it, downloads a packed file, and unpacks it into `node_modules`. Then it looks at which packages **this** package needs, and gets them too. So one command can bring a hundred folders.',
          'You will hear two words for such code:',
          { word: ['Library', 'You call it when you need it. Example: `format(date)` from a library for dates.'] },
          { word: ['Framework', 'It gives your project a fixed structure and calls **your** code. Example: Next.js decides which of your files becomes which page.'] },
          { word: ['package.json', 'It holds the name of the project, its commands, and the list of packages it needs.'] },
          { lines: { title: 'package.json', lang: 'js', rows: [
            ['"name": "my-app",', 'The name of your project.'],
            ['"scripts": {', 'Short names for commands.'],
            ['  "dev": "vite",', 'You start this one with `npm run dev`.'],
            ['  "build": "vite build"', 'And this one with `npm run build`.'],
            ['},', 'The end of the commands.'],
            ['"dependencies": { "react": "^19.2.0" },', 'This project needs React.'],
            ['"devDependencies": { "vite": "^8.0.0" }', 'Vite is needed only while you work on it.']
          ] } },
          'When you get a project from others, look at `scripts` first. There you see how to start it.',
          { think: { q: 'You downloaded a project from GitHub. `npm run dev` says that Vite was not found. What is missing?', a: 'The packages. `node_modules` is not in the repository. Run `npm install` first.' } },
          '**Why does `vite` work in a script, but not in the terminal?** Many packages contain a small program. npm puts these programs into the hidden folder `node_modules/.bin`. In a script, npm looks there. In the terminal, your computer does not know this folder.',
          { lines: { title: 'npx: run a program from a package', lang: 'bash', rows: [
            ['npx vite --version', 'Runs the program from **this** project, so everybody uses the same version.'],
            ['npx cowsay hello', 'Not installed? Then npx asks you, downloads it for now, and runs it. It does not get into your project.']
          ] } },
          'Be careful with the second way. You run code from a stranger on your computer. Check the spelling of the name, because attackers publish packages with similar names.'
        ]
      },
      {
        title: 'Two kinds of dependencies',
        body: [
          { word: ['Dependency', 'A package on your list. You add it with `npm install`.'] },
          { lines: { title: 'Adding packages', lang: 'bash', rows: [
            ['npm install date-fns', 'Adds the package to `dependencies`. The program itself uses it.'],
            ['npm install --save-dev vitest', 'Adds it to `devDependencies`. Only you need it, for example for tests.'],
            ['npm uninstall date-fns', 'Removes it again.']
          ] } },
          'The question is always: does the **finished program** need this package, or do only the **developers** need it? React belongs to the first group. Tools for tests, for types and for the build belong to the second.',
          { callout: { kind: 'warn', title: 'The list does not protect anything', paras: ['The bundler does not look at these two lists. It packs whatever you `import`. A package from `devDependencies` gets into the browser too if your code imports it.'] } },
          { think: { q: 'Where do you put TypeScript?', a: 'Into `devDependencies`. It checks your code while you work. The browser never sees it.' } }
        ]
      },
      {
        title: 'Versions',
        body: [
          'A version has three numbers, for example `4.3.1`. Each number has a meaning:',
          'This rule is called **semantic versioning**, or semver. The first number (major) grows when something old no longer works. The second (minor) grows when something new is added. The third (patch) grows when a mistake is repaired.',
          { figure: 'semver' },
          { word: ['Version range', 'In `package.json` there is usually not one version but a rule for which versions are allowed.'] },
          { table: { title: 'The signs', head: ['You write', 'Allowed', 'In words'], rows: [['`^4.3.1`', '4.3.1 up to 4.x', 'New features and repairs, but nothing that breaks'], ['`~4.3.1`', '4.3.1 up to 4.3.x', 'Only repairs'], ['`4.3.1`', 'Only 4.3.1', 'Only this exact version']] } },
          { demo: 0 },
          'This works only as well as the authors keep to the meaning of the numbers. Sometimes an update breaks something although it should not.',
          { think: { q: 'You see `"react": "^19.2.0"`. Which version is installed?', a: 'You cannot know that from here. It is a rule, not a version. The exact version is in the lock file.' } }
        ]
      },
      {
        title: 'The lock file',
        body: [
          'You install a project today and get version 4.3.1. A colleague installs it next week and gets 4.4.0. Now the program works for one of you and not for the other.',
          { word: ['Lock file', 'npm writes it by itself. Its name is `package-lock.json`. It holds the exact version of **every** package, also of the packages that your packages need.'] },
          { lines: { title: 'One entry in package-lock.json', lang: 'js', rows: [
            ['"node_modules/date-fns": {', 'Which package, and in which folder it is.'],
            ['"version": "4.1.0",', 'The exact version. No `^`.'],
            ['"resolved": "https://registry.npmjs.org/…",', 'Where it was downloaded from.'],
            ['"integrity": "sha512-Ukq0owbQXx…"', 'A hash of the file, as you know it from Git. If the file was changed on the way, the hash does not fit, and npm stops.']
          ] } },
          { lines: { title: 'Two ways to install', lang: 'bash', rows: [
            ['npm install', 'Reads `package.json` and the lock file. It may change the lock file, for example when you add a package.'],
            ['npm ci', 'Installs **exactly** what is in the lock file and changes nothing. If the two files do not fit, it stops with an error.']
          ] } },
          'Use `npm install` while you work. Use `npm ci` on servers and in automatic tests, because there you want the same result every time.',
          { table: { title: 'What goes into Git?', head: ['File', 'Into Git?'], rows: [['`package.json`', 'Yes'], ['`package-lock.json`', 'Yes. Without it, others get different versions.'], ['`node_modules`', 'No. It is large, and it can be created again at any time.']] } },
          { think: { q: 'An installation fails. A colleague says: "Just delete the lock file." Is that a good idea?', a: 'No. Then npm chooses new versions for all packages at once. Find the one package that makes the problem.' } }
        ]
      },
      {
        title: 'What a bundler does',
        body: [
          'The browser cannot find a package by its name. It also does not understand TypeScript or JSX. And hundreds of small files would load slowly. A bundler solves all three problems.',
          { word: ['TypeScript and JSX', '**TypeScript** is JavaScript with types. **JSX** is a way to write HTML inside JavaScript, used by React. No browser understands them directly.'] },
          '**Why would many files be slow?** You know it from the first guide. The browser finds a file only when it reads the `import`. That file imports the next one, and so on. Each level costs at least one round trip. With ten levels and 100 ms, that is one second of waiting.',
          { word: ['Bundler', 'It starts with one file, follows every `import`, and writes a few finished files. Vite is a well-known tool that does this.'] },
          { ordered: ['**Follow the imports:** which files belong to the program?', '**Translate:** TypeScript and JSX become normal JavaScript.', '**Leave out:** functions that nobody imports are dropped. This is called **tree shaking**.', '**Make it small:** spaces and long names are removed. This is called **minifying**.', '**Give new names:** `app.js` becomes for example `app-B3x9.js`. The letters come from the content.'] },
          { stepper: 'bundle' },
          'Why the strange names? The browser may keep such a file for a year. When you change the code, the file gets a new name, and so the browser loads the new version.',
          { word: ['Minify', 'Remove spaces and comments, and shorten names. `const totalPrice = 5` can become `let a=5`. The code does the same, but it is much smaller.'] },
          { word: ['Content hash', 'The letters in `app-B3x9.js`. The bundler calculates them from the content of the file.'] },
          'So the name changes **only** when the content changes. If you repair one page, only its file gets a new name. The visitor keeps all the other files from the cache.',
          'The HTML file is the exception. It keeps its name, because visitors open it by its address. It contains the new names. So the browser has to ask every time whether the HTML is still current. In the first guide, this was `no-cache`.',
          { table: { title: 'Two rules for the cache', head: ['File', 'Header', 'Why'], rows: [['`app-B3x9.js`', '`max-age=31536000, immutable`', 'This content never changes under this name'], ['`index.html`', '`no-cache`', 'It must always name the newest files']] } },
          { think: { q: 'You import one function from a package with 200 functions. Does the user load all 200?', a: 'Normally not. Tree shaking leaves out what you do not use. It works only when the package is written with `import` and `export`.' } }
        ]
      },
      {
        title: 'Dev server and build',
        body: [
          { word: ['Dev server', 'You start it with `npm run dev`. It shows every change in the browser at once.'] },
          { table: { title: 'Two different things', head: ['', '`npm run dev`', '`npm run build`'], rows: [['For whom?', 'For you, while you work', 'For your users'], ['Goal', 'Fast changes', 'Small files'], ['Result', 'Runs in memory', 'A folder, usually `dist`'], ['Files', 'Many, easy to read', 'Few, shortened']] } },
          'You put the folder `dist` on the server and not your source files. Because both ways work differently, always test the build before you publish: `npm run build`, then `npm run preview`.',
          { callout: { kind: 'warn', title: 'There are no secrets in a bundle', paras: ['Everything in the bundle is sent to the browser, and everybody can read it. So never put a password or a secret key into frontend code, also not through a `.env` file.'] } },
          { think: { q: 'It works with `npm run dev`. Can you publish it?', a: 'Not yet. Run the build and look at the result with `npm run preview`. The build does work that the dev server leaves out.' } },
          { word: ['Environment variable', 'A setting that comes from outside the code, for example the address of the server. In a project, such settings are often kept in a file called `.env`.'] },
          'Why do you need that? The same code runs in several places. On your computer it should talk to a test server, and for your users to the real one. So the address does not belong in the code.',
          { lines: { title: '.env', lang: 'bash', rows: [
            ['VITE_API_URL=https://test.example.com', 'With Vite, only names that begin with `VITE_` get into the browser code.'],
            ['import.meta.env.VITE_API_URL', 'This is how you read it in your JavaScript. During the build, the value itself is written into the file.']
          ] } }
        ]
      }
    ],
    deeper: [
      { title: 'Two kinds of modules: ES modules and CommonJS', body: [
        'JavaScript got `import` and `export` only in 2015. Node existed before that and had its own way: `const fs = require(\'fs\')` and `module.exports = …`. That older way is called **CommonJS**. The newer one is called **ES modules**, or ESM.',
        'You still meet both. With `"type": "module"` in `package.json`, Node treats the `.js` files of your project as ES modules. For new projects, take ES modules.',
        'It matters for the size too. `import` sits at the top of a file and cannot change while the program runs. So a bundler can see beforehand what is used. `require` can appear anywhere, even in an `if`. That is why tree shaking works badly with it.'
      ] },
      { title: 'exports: the front door of a package', body: [
        'In its own `package.json`, a package can say which files others may use. The field is called `exports`:',
        { lines: { lang: 'js', rows: [
          ['"exports": {', 'The list of the public entrances.'],
          ['  ".": "./dist/index.js",', 'For `import … from \'my-lib\'`.'],
          ['  "./button": "./dist/button.js"', 'For `import … from \'my-lib/button\'`.'],
          ['}', 'Everything else is private.']
        ] } },
        'If you import another file, you get the error `ERR_PACKAGE_PATH_NOT_EXPORTED`. That is on purpose. The authors can change their inner files without breaking your project.'
      ] },
      { title: 'Versions that begin with 0', body: [
        'Before 1.0.0, everything may still change. So `^` is stricter here: `^0.3.1` allows only `0.3.x`. Many people are surprised that such a package does not get updated.'
      ] },
      { title: 'Peer dependencies', body: [
        'A **plugin** is a package that extends another one. A plugin for React says: "I need React, but I use the one that you have." That is a **peer dependency**. So there is only one React in the project and not two.'
      ] },
      { title: 'Packages can be dangerous', body: [
        'A package can run its own script during the installation, called `postinstall`. Attackers use this. The script has the same rights as you. It can read your files and your keys. So install few packages, check the name for typing mistakes, and use the lock file. `npm audit` reports known problems, but it cannot know new ones.'
      ] },
      { title: 'Loading code later', body: [
        'With `const page = await import(\'./settings.js\')` you load a file only when it is needed. The bundler makes a separate file from it. This is called **code splitting**, and it makes the first load smaller.'
      ] }
    ],
    walk: [
      'This is how a new project starts. Each command do you thing:',
      { code: { label: 'terminal', lang: 'bash', src: 'npm create vite@latest my-app\ncd my-app\nnpm install\nnpm run dev\n\n# later: add a package\nnpm install date-fns\ngit add package.json package-lock.json\ngit commit -m "Add date-fns"\n\n# before publishing\nnpm run build\nnpm run preview', notes: [
        '**`npm create`** downloads a template and asks which kind of project you want.',
        '**`npm run dev`** prints an address such as `http://localhost:5173`. `localhost` is your own computer.',
        '**After adding a package**, both files go into Git, so that everybody gets the same versions.'
      ] } },
      { play: { id: 'range', title: 'Write it yourself: compare versions', task: 'The code should say which version is newer. It is wrong for `4.10.0`, because it compares texts. Repair it: split each version at the dots and compare the numbers.', js: "function isNewer(a, b) {\n  return a > b;\n}\n\nconsole.log(isNewer('4.3.1', '4.3.0'));\nconsole.log(isNewer('4.10.0', '4.9.0'));", solution: "function isNewer(a, b) {\n  const x = a.split('.').map(Number);\n  const y = b.split('.').map(Number);\n  for (let i = 0; i < 3; i++) {\n    if (x[i] !== y[i]) return x[i] > y[i];\n  }\n  return false;\n}\n\nconsole.log(isNewer('4.3.1', '4.3.0'));\nconsole.log(isNewer('4.10.0', '4.9.0'));" } }
    ],
    mistakes: [
      { wrong: '`^4.3.0` means that version 4.3.0 is installed.', right: 'It is a rule. The lock file has the exact version.' },
      { wrong: 'Putting `node_modules` into Git.', right: 'Put `package.json` and the lock file into Git. The folder can be created again.' },
      { wrong: 'Deleting the lock file when something fails.', right: 'That changes all versions at once. Look for the one package.' },
      { wrong: 'My key is safe in `.env`.', right: 'If the frontend code uses it, it is in the bundle, and everybody can read it.' },
      { wrong: 'It works in development, so the build works too.', right: 'Test the build with `npm run preview` before you publish.' },
      { wrong: 'Installing a tool for the whole computer with `npm install -g`.', right: 'Then everybody has another version. Install it in the project and run it with `npx` or a script.' },
      { wrong: 'Giving `index.html` a long time in the cache.', right: 'Then visitors see the old page with the old file names. Only files with a hash in the name may stay for a year.' }
    ],
    say: [
      'Node runs JavaScript outside the browser, and npm installs packages. The file package.json lists what the project needs: dependencies for the program itself, and devDependencies for the tools.',
      'The caret allows new minor versions and repairs, and the tilde allows only repairs. The lock file stores the exact versions. On a build server I use npm ci, because it installs exactly those.',
      'A bundler follows the imports, translates TypeScript and JSX, drops unused code, and makes the files small. The dev server is made for fast changes, and the build is made for users. Everything in the bundle is public.'
    ],
    follow: [
      ['What are peer dependencies?', 'A package says: I need this library, but the project should bring it. So there is only one copy of it.'],
      ['How do you solve a conflict in the lock file?', 'First I repair `package.json`. Then I run `npm install`, which writes a correct lock file. I do not edit it by hand.'],
      ['Are npm, yarn and pnpm the same?', 'They do the same job with the same `package.json`. Each has its own lock file. A project should use only one of them.'],
      ['Why is the bundle large although you import only one function?', 'Maybe the package is written in the old CommonJS style, so tree shaking does not work. I look at the bundle with an analysis tool.'],
      ['What is `npx`?', 'It runs a program from a package. If the package is in the project, it uses exactly this version. If not, it downloads it for this one time.'],
      ['Why do built files have names such as `app-B3x9.js`?', 'The letters are a hash of the content. So the browser may keep the file for a long time. When the content changes, the name changes, and the browser loads the new file.'],
      ['What is the difference between a library and a framework?', 'I call a library when I need it. A framework gives the structure and calls my code. A library for dates is an example of the first, and Next.js of the second.']
    ],
    quiz: [
      ['Which command installs exactly the versions from the lock file?', '`npm ci`.'],
      ['Which versions does `~2.4.0` allow?', '2.4.0 and all other 2.4.x, but not 2.5.0.'],
      ['Does a test tool belong to `dependencies` or `devDependencies`?', '`devDependencies`.'],
      ['Why does the name of a built file contain strange letters?', 'They come from the content. A new content gives a new name, so the browser never uses an old file.'],
      ['What is tree shaking?', 'Leaving out code that nobody imports.'],
      ['Where do you see how a project is started?', 'In `scripts` in the `package.json`.'],
      ['Where does npm get the packages from?', 'From the registry, a public server.'],
      ['You change one line in one file and build again. Which built files get a new name?', 'Only those whose content has changed. The `index.html` keeps its name, but contains the new names.'],
      ['What is the `integrity` line in the lock file for?', 'It is a hash of the package. npm checks with it that the downloaded file is exactly the expected one.']
    ],
    takeaways: [
      'Node runs JavaScript, and npm installs packages.',
      '`package.json` describes the project. The lock file has the exact versions.',
      '`^` allows features and repairs, `~` only repairs.',
      '`npm install` while working, `npm ci` on servers.',
      'A bundler follows imports and makes small files for the browser.',
      'Test the build before you publish, and never put secrets into it.',
      '`npx` runs a program from a package, in the version of your project.',
      'A hash in the file name lets the browser keep files for a year and still get every change.'
    ],
    figures: [
      {
        id: 'way', viewBox: '0 0 360 220', title: 'From your files to the browser',
        desc: 'At the top your files and the packages from npm. Arrows lead from both to the bundler. An arrow leads from the bundler to small files, and those go to the browser.',
        caption: 'Your code and the packages go in. A few small files come out.',
        svg: `${B(10, 8, 160, 56, 'f-blue', 'your files')}${B(190, 8, 160, 56, 'f-purple', 'packages', 'from npm')}${A('M90 66 L140 92')}${A('M270 66 L220 92')}${B(90, 96, 180, 44, 'f-yellow', 'bundler')}${A('M180 142 V164')}${B(60, 168, 240, 44, 'f-green', 'small files for the browser')}`
      },
      {
        id: 'semver', viewBox: '0 0 360 130', title: 'The three numbers of a version',
        desc: 'The version 4.3.1. The 4 is major: something breaks. The 3 is minor: new features. The 1 is patch: repairs.',
        caption: 'The further left the number changes, the more careful you have to be.',
        svg: `${B(10, 10, 100, 56, 'f-red', '4')}${B(130, 10, 100, 56, 'f-yellow', '3')}${B(250, 10, 100, 56, 'f-green', '1')}${T(120, 60, '.', 'd-bold d-mid')}${T(240, 60, '.', 'd-bold d-mid')}${T(60, 92, 'major', 'd-bold d-mid')}${T(180, 92, 'minor', 'd-bold d-mid')}${T(300, 92, 'patch', 'd-bold d-mid')}${T(60, 114, 'can break code', 'd-dim d-small d-mid')}${T(180, 114, 'new features', 'd-dim d-small d-mid')}${T(300, 114, 'repairs', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'bundle', viewBox: '0 0 360 180', title: 'What happens during the build',
      desc: 'Five pictures. The bundler starts at main, follows the imports to three more files, translates them, drops an unused function, and writes one small file.',
      svg: frames([
        ['The bundler begins with main.tsx. This is the entry file.', B(110, 20, 140, 48, 'f-blue', 'main.tsx')],
        ['It reads the imports and finds the other files. unused.ts is imported by nobody.', B(110, 10, 140, 44, 'f-blue', 'main.tsx') + A('M140 56 L70 88') + A('M180 56 V88') + B(8, 92, 110, 44, 'f-blue', 'Page.tsx') + B(125, 92, 110, 44, 'f-purple', 'react') + B(242, 92, 110, 44, 'f-grey d-dash', 'unused.ts')],
        ['TypeScript and JSX are translated into JavaScript.', B(8, 50, 140, 60, 'f-blue', '.tsx', 'types, JSX') + A('M152 80 H204') + B(210, 50, 140, 60, 'f-green', '.js', 'for the browser')],
        ['Code that nobody uses is left out, and the rest is shortened.', B(8, 30, 170, 100, 'f-grey', '300 kB') + A('M182 80 H224') + B(230, 55, 100, 50, 'f-green', '90 kB')],
        ['The result is written to the folder dist. The letters in the name come from the content.', B(60, 20, 240, 40, 'f-green', 'dist/index.html') + B(60, 68, 240, 40, 'f-green', 'dist/app-B3x9.js') + B(60, 116, 240, 40, 'f-green', 'dist/style-k81Q.css')]
      ])
    }],
    demos: [
      {
        title: 'Which version is allowed?',
        intro: 'Choose a rule from `package.json`, and see which of the published versions npm may install.',
        markup: `<div class="demo-controls"><label>Rule <select class="sv-r"><option>^4.3.1</option><option>~4.3.1</option><option>4.3.1</option><option>^0.3.1</option></select></label></div><div class="demo-stage"><ul class="sv-l"></ul></div><p class="demo-readout sv-t" aria-live="polite"></p>`,
        css: '.sv-l{columns:2;padding:0;list-style:none;margin:0}.sv-l .no{opacity:.55}',
        js(root, G) {
          const $ = s => root.querySelector(s), V = ['0.3.1', '0.3.9', '0.4.0', '4.3.0', '4.3.1', '4.3.7', '4.9.0', '5.0.0'];
          const W = { '^4.3.1': '4.9.0. Everything below 5.0.0 is allowed.', '~4.3.1': '4.3.7. Only the last number may grow.', '4.3.1': '4.3.1. Nothing else is allowed.', '^0.3.1': '0.3.9. Before version 1, the caret allows only repairs.' };
          function ok(rule, v) {
            const c = rule[0], base = rule.replace(/^\D/, '').split('.').map(Number), x = v.split('.').map(Number);
            if (!/\D/.test(c)) return rule === v;
            if (x[0] !== base[0]) return false;
            if (c === '~' || base[0] === 0) return x[1] === base[1] && x[2] >= base[2];
            return x[1] > base[1] || (x[1] === base[1] && x[2] >= base[2]);
          }
          function draw() {
            const r = $('.sv-r').value; $('.sv-l').replaceChildren();
            for (const v of V) { const li = document.createElement('li'), y = ok(r, v); li.textContent = (y ? '✓ ' : '✗ ') + v + (y ? ' allowed' : ' no'); if (!y) li.className = 'no'; $('.sv-l').append(li); }
            G.put($('.sv-t'), 'npm takes the newest allowed version: ' + W[r]);
          }
          $('.sv-r').addEventListener('change', draw); draw();
        },
        read: 'This is why two people can get different versions from the same `package.json`. Only the lock file prevents that.'
      }
    ],
    prereqs: [['js-basics', 'functions and values'], ['js-objects-arrays', 'modules with `import` and `export`'], ['git-basics', 'what a repository is']],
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
      ['Vite: Building for production', 'https://vite.dev/guide/build'],
      ['npm: npx', 'https://docs.npmjs.com/cli/commands/npx'],
      ['Node.js: Packages', 'https://nodejs.org/api/packages.html'],
      ['Vite: Env variables and modes', 'https://vite.dev/guide/env-and-mode']
    ],
    portal: { good: ['Node runs JavaScript outside the browser, and npm installs packages and runs scripts. `dependencies` are needed by the program, `devDependencies` by the tools. `^` and `~` are ranges; the lock file records the exact versions, and `npm ci` installs them.', 'A bundler follows imports, drops unused code, splits at `import()`, minifies and hashes file names. Everything in the bundle is public.'], code: { lang: 'bash', tags: ['npm', 'node', 'bundlers', 'versions'], src: 'npm install date-fns\nnpm install --save-dev vite\ngit add package.json package-lock.json\n\n# on a fresh copy or a build server\nnpm ci\nnpm run build' } },
  });
})();
