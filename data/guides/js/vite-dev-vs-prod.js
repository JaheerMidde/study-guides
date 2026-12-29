(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('vite-dev-vs-prod', {
    schema: 3,
    id: 'vite-dev-vs-prod',
    track: 'js',
    order: 9,
    level: 'Easy',
    title: 'What Vite does in development vs production, and why dev starts so fast',
    concepts: ['vite', 'bundlers', 'esm', 'tooling'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain why Vite starts so quickly, what the build does differently, and how to find mistakes that appear only in the build.',
    ask: ['What does the **dev server** do with your files, and why does it start so quickly?', 'What does **`vite build`** do that the dev server does not?', 'Which **faults** appear only in the production build?', 'How do you **find** a fault that you cannot reproduce in development?'],
    plain: 'My project works while I am developing. Why can it be broken after the build?',
    start: {
      know: 'You know what npm and a bundler are, and you know `import`.',
      need: 'Create a project with `npm create vite@latest` if you can. Then open the panel **Network** in the DevTools and look at the files while you read.'
    },
    words: [
      ['Vite', 'A tool that runs your project during development and builds it for users.'], ['Dev server', 'The program that you start with `npm run dev`.'], ['On demand', 'Only when somebody asks for it.'], ['Pre-bundling', 'Vite prepares the npm packages once in advance.'], ['HMR', 'A changed file is exchanged without loading the page again.'], ['Build', 'Making the finished files for users.'], ['Environment variable', 'A setting that comes from outside of the code.'], ['Base path', 'The folder of the domain in which your website is.'],
      ['Rolldown', 'The bundler inside newer versions of Vite. Older ones used esbuild and Rollup.'],
      ['Source map', 'A file that connects the shortened code with your original code.'],
      ['Code splitting', 'Dividing the finished code into files that are loaded only when needed.'],
      ['Proxy', 'A server that passes requests on to another server.'],
      ['vite preview', 'Shows the finished build on your computer.']
    ],
    big: [
      'Vite has two jobs, and it does them in two different ways:',
      { table: { title: 'Two commands', head: ['', '`vite` (dev)', '`vite build`'], rows: [['Goal', 'You see each change at once', 'The page loads quickly for users'], ['Files', 'Many single ones', 'A few, put together'], ['Shortened?', 'No, easy to read', 'Yes'], ['Where?', 'On your computer', 'On your web server']] } },
      'This is a good idea, because you and your users need different things. But there is a price: **you develop with one version, and your users get another one.** Most of the time both behave in the same way. This guide shows you when they do not.'
    ],
    lesson: [
      {
        title: 'Why the dev server starts so quickly',
        body: [
          { word: ['Vite', 'You say it like "veet". It is the French word for "quick".'] },
          { word: ['Dev server', 'It shows your project at an address such as `http://localhost:5173`.'] },
          'Older tools put **all** files together first. With a large project this could take a minute. Vite does not. It starts the server and waits.',
          { word: ['On demand', 'The browser asks for `main.tsx`. Only now does Vite prepare this file. In it there is an `import`, so the browser asks for the next one, and so on.'] },
          { figure: 'demand' },
          'So Vite prepares only what the current page needs. A page that you do not open costs nothing. This is possible because browsers understand `import` themselves.',
          { think: { q: 'Your project has 2,000 files. You open a page that uses 40 of them. How many does Vite prepare?', a: '40. The other 1,960 have to wait until a page needs them.' } }
        ]
      },
      {
        title: 'What happens to one file',
        body: [
          'The browser does not understand TypeScript and JSX. So Vite translates each file before it sends it:',
          { lines: { title: 'What you write, and what the browser gets', lang: 'js', rows: [
            ['const n: number = 5;', 'becomes `const n = 5;`. The type is only **removed**, not checked.'],
            ['<h1>Hello</h1>', 'becomes a function call that creates the element.'],
            ["import React from 'react';", 'becomes an address such as `/node_modules/.vite/deps/react.js`. The browser cannot find packages by their name.'],
            ["import './style.css';", 'becomes a small script that puts the CSS into the page.']
          ] } },
          { word: ['Pre-bundling', 'Some packages consist of hundreds of files, or are written in CommonJS. Vite makes one file out of each, one time, and stores it.'] },
          { callout: { kind: 'warn', title: 'Vite does not check types', paras: ['Your code can have type errors, and the page still runs. Your editor shows them. For the whole project, use `tsc --noEmit`.'] } },
          { think: { q: 'Why does Vite not check the types too?', a: 'It would have to read the whole project for that. Then the quick start would be gone. So this is a separate step.' } },
          '**Which tools do this work?** Vite itself is mostly an organiser. The heavy work is done by other tools, and their names come up in interviews:',
          { table: { title: 'The tools behind Vite', head: ['Name', 'What it does'], rows: [['**esbuild**', 'Very quick translation, written in Go. Older versions used it in development and for the pre-bundling.'], ['**Rollup**', 'A bundler with thorough tree shaking. Older versions used it for the build.'], ['**Rolldown**', 'A newer bundler, written in Rust. It does both jobs, with a tool named Oxc for translating and shortening.']] } },
          { word: ['Rolldown', 'Since version 8, Vite uses it for development and for the build. The settings are similar to those of Rollup.'] },
          'Why was this changed? With two different tools, the same code could behave a little differently in development and in the build. One tool for both makes such surprises rarer. The number of files is still different, so this guide stays important.'
        ]
      },
      {
        title: 'Changes without reloading',
        body: [
          { word: ['HMR', 'Hot Module Replacement. You save a file, and Vite tells the browser: exchange this one.'] },
          { ordered: ['You save `Button.tsx`.', 'Vite sends a short message to the browser.', 'The browser loads only this file again.', 'React shows the new button. The text in your form is still there.'] },
          'If Vite cannot exchange a file safely, it loads the whole page again. This happens, for example, when you change `main.tsx`.',
          { think: { q: 'After a change, the state of your component is lost. Is something broken?', a: 'No. For some changes, React has to start the component again, for example when you change its hooks.' } }
        ]
      },
      {
        title: 'What the build does',
        body: [
          { word: ['Build', '`vite build` writes the finished files into the folder `dist`.'] },
          { demo: 0 },
          { figure: 'both' },
          'Why are the files put together now? On your computer, 40 requests are no problem. Over a mobile network, each one takes time. And the browser finds the next file only after it has read the one before.',
          'The names get a part that comes from the content, for example `app-B3x9.js`. So the browser can store the file for a year. When the content changes, the name changes too.',
          { think: { q: 'Where do you look at the result of the build on your own computer?', a: 'With `npm run preview`. It shows the folder `dist`. If you only open `index.html` with a double click, it usually does not work.' } },
          { word: ['Code splitting', 'Not everything has to be in one file. Each `await import(\'./Chart.js\')` makes a file of its own, which is loaded only when this line runs.'] },
          'For a website with many pages, this helps the most. The visitor of the start page does not load the code of the settings page. Vite also does the same for the CSS of such a part.',
          { word: ['vite preview', '`npm run preview` starts a small server for the folder `dist`. It is made for looking at the result and not for real visitors.'] },
          { word: ['Source map', 'The build has names such as `t` and `n` in one long line. A `.map` file next to it says which original line each piece comes from.'] },
          '`build.sourcemap` has three useful values: `true` creates the files and links them. `\'hidden\'` creates them without the link, so that you can give them to your tool for error reports. `false` creates none. Remember: with a public source map, everybody can read your original code.'
        ]
      },
      {
        title: 'Variables from outside',
        body: [
          { word: ['Environment variable', 'For example the address of the server. It is different on your computer and on the real website.'] },
          { lines: { lang: 'js', rows: [
            ['VITE_API=https://api.example.com', 'In the file `.env.production`. The name must begin with `VITE_`.'],
            ['VITE_API=http://localhost:3000', 'In the file `.env.development`.'],
            ['import.meta.env.VITE_API', 'This is how you read it in the code.']
          ] } },
          'In the build, Vite **replaces** this expression with the value. After that, the address is a fixed text in the file. Two things follow from this:',
          { list: ['If you change the value, you must build again.', 'Everybody can read it. So never put a secret there.'] },
          { think: { q: 'The variable `API_KEY` is `undefined` in your code. Why?', a: 'The name does not begin with `VITE_`. Vite does this on purpose, so that you do not publish a secret by mistake.' } }
        ]
      },
      {
        title: 'Talking to your server: the proxy',
        body: [
          'During development, your page is on `http://localhost:5173`, and your server is on `http://localhost:3000`. Different ports are different origins, so the browser blocks the answers. You know this from the guide on security: it is CORS.',
          'On the real website, both are often on the same domain: the page on `/`, and the server on `/api`. Then there is no CORS at all. So you want the same in development:',
          { word: ['Proxy', 'The dev server receives your request, asks the real server, and gives you the answer. For the browser, everything comes from one origin.'] },
          { lines: { title: 'vite.config.js', lang: 'js', rows: [
            ['server: {', 'Settings for the dev server only.'],
            ['  proxy: {', 'Which addresses are passed on?'],
            ["    '/api': {", 'Everything that begins with `/api`.'],
            ["      target: 'http://localhost:3000',", 'To this server.'],
            ['      changeOrigin: true', 'Also changes the header `Host` to that of the target. Some servers need this.'],
            ['    }', 'The end of the rule.'],
            ['  }', 'The end of the proxy.'],
            ['}', 'The end of the settings.']
          ] } },
          'In your code you now write `fetch(\'/api/orders\')`, without a domain. This works in both worlds.',
          '**The trap:** the proxy exists only in the dev server. After the build there are only files. If `/api` gives 404 on the real website, nobody has told the web server to pass these requests on. You have to set this up there too.',
          { think: { q: 'Why does the request from the dev server to `localhost:3000` not fail because of CORS?', a: 'CORS is a rule of the browser. The dev server is a normal program and asks nobody for permission.' } }
        ]
      },
      {
        title: 'What breaks only in the build',
        body: [
          { table: { title: 'The usual suspects', head: ['What you see', 'Cause', 'Repair'], rows: [['A white page, and 404 for the scripts', 'The website is in a folder, such as `/shop/`', 'Set `base: \'/shop/\'`'], ['A picture is missing', 'The path is only a text in the code', 'Import the picture'], ['"File not found", only on the server', '`button.tsx` and `Button.tsx`', 'Write the name exactly'], ['A setting is `undefined`', 'It is missing in `.env.production`', 'Add it and build again'], ['Something is missing completely', 'The bundler thought that nobody needs it', 'Import it, or mark it as a side effect']] } },
          { word: ['Base path', 'Without a setting, Vite expects the website at the top: `https://example.com/`.'] },
          { lines: { title: 'Pictures', lang: 'jsx', rows: [
            ['<img src="/src/logo.png" />', '**Wrong.** Works in development, but the folder `src` does not exist after the build.'],
            ["import logo from './logo.png';", '**Right.** Now Vite knows about the picture.'],
            ['<img src={logo} />', '`logo` is the finished address, also after the build.']
          ] } },
          'About upper and lower case: macOS and Windows usually treat `button.tsx` and `Button.tsx` as the same file. Linux does not, and most servers run on Linux.',
          { think: { q: 'After the build, the page is white. What do you do first?', a: 'Open the DevTools. In Network you see whether files are missing (404). In the Console you see the first error.' } }
        ]
      },
      {
        title: 'Finding such a mistake',
        body: [
          { ordered: ['**Repeat it:** `npm run build` and `npm run preview`. Do you see it now?', '**Look:** first the Console, then Network.', '**Make it readable:** with `build.sourcemap` you see your own code in the DevTools, not the shortened one.', '**Compare:** which setting is different between the two?', '**Prevent it:** let a server run the build and a few tests for every pull request.'] },
          { demo: 1 },
          { think: { q: 'You cannot repeat the mistake with `preview` either. What else can be different?', a: 'The server: another folder, other headers, old files in the cache, or another operating system during the build.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Why does Vite not bundle in development too?', body: [
        'With very large projects, thousands of single requests get slow too. So the makers of Vite are working on a mode that also bundles in development. The idea stays the same: only prepare what is needed.'
      ] },
      { title: 'Modes', body: [
        '`vite build --mode staging` loads the file `.env.staging`. So you can build a test version with other settings. `import.meta.env.PROD` is true in every build, no matter which mode.'
      ] },
      { title: 'Code that is different in the two versions', body: [
        'With `if (import.meta.env.DEV) { … }` you write code only for development. The build removes it completely. Use it only for hints, because otherwise you test something different from what you publish.'
      ] },
      { title: 'Class and function names', body: [
        'The build shortens names. Code that uses `Button.name` as a text gets `t` in place of `Button`. So never build logic on the name of a function.'
      ] }
    ],
    walk: [
      'A complete configuration for a website that is in the folder `/shop/`:',
      { code: { label: 'vite.config.js', lang: 'js', src: "import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\n\nexport default defineConfig({\n  plugins: [react()],\n  base: '/shop/',\n  build: {\n    sourcemap: true\n  }\n});", notes: [
        '**`plugins`** adds what React needs: JSX and the exchange of changed components.',
        '**`base`** is put in front of all addresses: `/shop/assets/app-B3x9.js`.',
        '**`sourcemap`** creates files with which the DevTools can show your original code.'
      ] } },
      { code: { label: 'before you publish', lang: 'bash', src: 'npx tsc --noEmit\nnpm run build\nnpm run preview', notes: ['First the types, then the build, then look at the result. These three commands find most of the mistakes from this guide.'] } }
    ],
    mistakes: [
      { wrong: 'It works with `npm run dev`, so it works.', right: 'Look at the build with `npm run preview` too.' },
      { wrong: 'Vite reports type errors.', right: 'It only removes the types. Use `tsc --noEmit`.' },
      { wrong: 'A secret key in `VITE_KEY`.', right: 'The value is in the finished file, and everybody can read it.' },
      { wrong: 'Writing the path to a picture as a text.', right: 'Import the picture, or put it into the folder `public`.' },
      { wrong: 'Changing a variable on the server and expecting an effect.', right: 'The value was put in during the build. Build again.' },
      { wrong: 'The proxy from `vite.config.js` also works on the real website.', right: 'It belongs to the dev server. Set up the same rule on your web server.' },
      { wrong: 'Using `vite preview` as a real web server.', right: 'It is only for looking at the build on your own computer.' }
    ],
    say: [
      'In development, Vite does not bundle my code. It serves single ES modules, and translates each file only when the browser asks for it. Packages from npm are prepared once. That is why it starts so quickly.',
      'For production, it bundles, drops unused code, shortens everything, and gives the files names with a hash. On a real network, a few files are faster than hundreds of small ones.',
      'Because the two are different, some mistakes appear only in the build: a wrong base path, missing environment variables, paths as text, or upper and lower case. I repeat them with build and preview, and check the types with tsc.'
    ],
    follow: [
      ['Why does Vite prepare the npm packages in advance?', 'Some are in CommonJS, which the browser does not understand. Others consist of hundreds of files. One file for each package is faster.'],
      ['A variable is `undefined` only on the real website. What do you check?', 'Whether it begins with `VITE_`, whether it is set for the production mode, and whether I have built again.'],
      ['How do you prevent such mistakes?', 'A server runs `tsc`, the build and a few end-to-end tests on the finished files for each pull request.'],
      ['What is the difference between the folders `src/assets` and `public`?', 'Files in `public` are copied as they are, with the same name. Files that I import get a hash in the name and can be stored longer.'],
      ['What are esbuild, Rollup and Rolldown in connection with Vite?', 'Older versions used esbuild for quick translation in development and Rollup for the build. Since version 8, Rolldown does both, so development and build are closer to each other.'],
      ['How do you avoid CORS problems in development?', 'With `server.proxy`. The dev server passes `/api` on to my server, so the browser sees only one origin. In production, the web server needs the same rule.'],
      ['Would you publish source maps?', 'I create them, because errors are not readable without them. With `hidden` they are not linked in the public files, and I give them only to the tool for error reports.']
    ],
    quiz: [
      ['Why does the dev server start so quickly?', 'It prepares a file only when the browser asks for it.'],
      ['Who checks the types in a Vite project?', 'The editor and `tsc --noEmit`, but not Vite.'],
      ['How must an environment variable begin?', 'With `VITE_`.'],
      ['Which command shows the finished build on your computer?', '`npm run preview`.'],
      ['The scripts give 404 because the website is in `/shop/`. What do you set?', '`base: \'/shop/\'` in the configuration.'],
      ['What does HMR do?', 'It exchanges a changed file without loading the page again.'],
      ['What makes an own file in the build out of a part of your code?', 'A dynamic import, `await import(…)`.'],
      ['Does `server.proxy` work after `vite build`?', 'No. It is only for the dev server.']
    ],
    takeaways: [
      'Development: single files, prepared on demand.',
      'Build: a few small files with a hash in the name.',
      'Vite removes types and does not check them.',
      'Variables with `VITE_` end up as text in the file.',
      'Test with `build` and `preview` before you publish.',
      'A white page is often a wrong `base`.',
      'The proxy avoids CORS in development, and exists only there.',
      '`await import()` divides the build into parts that load when they are needed.'
    ],
    figures: [
      {
        id: 'demand', viewBox: '0 0 360 230', title: 'The browser asks, Vite answers',
        desc: 'Left the browser, right Vite. The browser asks for main.tsx, then for Page.tsx. A third file, Admin.tsx, is never asked for and is not prepared.',
        caption: 'Admin.tsx is not needed on this page, so Vite does not touch it.',
        svg: `${T(70, 20, 'browser', 'd-bold d-mid')}${T(290, 20, 'Vite', 'd-bold d-mid')}${B(8, 32, 124, 40, 'f-blue', 'main.tsx ?')}${A('M136 52 H220')}${B(226, 32, 126, 40, 'f-green', 'prepares it')}${B(8, 92, 124, 40, 'f-blue', 'Page.tsx ?')}${A('M136 112 H220')}${B(226, 92, 126, 40, 'f-green', 'prepares it')}${B(226, 152, 126, 60, 'f-grey d-dash', 'Admin.tsx', 'nobody asked')}`
      },
      {
        id: 'both', viewBox: '0 0 360 150', title: 'Two ways to the browser',
        desc: 'Above: many small files in development. Below: two files from the build.',
        caption: 'The same code reaches the browser in two different ways.',
        svg: `${T(8, 32, 'dev', 'd-bold')}${Array.from({ length: 8 }, (_, i) => `<rect class="f-blue" x="${64 + i * 36}" y="10" width="30" height="36" rx="5"/>`).join('')}${T(8, 112, 'build', 'd-bold')}${B(64, 82, 180, 50, 'f-green', 'app-B3x9.js')}${B(252, 82, 96, 50, 'f-yellow', 'style.css')}`
      }
    ],
    demos: [
      {
        title: 'From the source to the finished file',
        intro: 'Go through the steps of the build and watch how the code changes.',
        markup: `<div class="demo-controls"><button type="button" class="vb-n">Next step</button><button type="button" class="vb-r">Start again</button></div><div class="demo-stage"><div class="vb-c"></div></div><p class="demo-readout vb-t" aria-live="polite"></p>`,
        css: '.vb-c{font:13px/1.7 ui-monospace,Menlo,monospace;white-space:pre-wrap;overflow-wrap:anywhere;min-height:12em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const S = [
            ["// math.ts\nexport const add = (a: number, b: number) => a + b;\nexport const sub = (a: number, b: number) => a - b;\n\n// main.ts\nimport { add } from './math';\nconsole.log(add(2, 3));", 'This is your code: two files, with types.'],
            ["// math.js\nexport const add = (a, b) => a + b;\nexport const sub = (a, b) => a - b;\n\n// main.js\nimport { add } from './math';\nconsole.log(add(2, 3));", '1. Translate: the types are removed.'],
            ["const add = (a, b) => a + b;\nconst sub = (a, b) => a - b;\nconsole.log(add(2, 3));", '2. Bundle: one file, and the import is no longer needed.'],
            ["const add = (a, b) => a + b;\nconsole.log(add(2, 3));", '3. Tree shaking: nobody uses sub, so it is dropped.'],
            ["const o=(o,n)=>o+n;console.log(o(2,3));", '4. Shorten: no spaces, and short names.'],
            ["dist/assets/index-B3x9.js", '5. Write the file. The hash in the name comes from the content.']
          ];
          let at = 0;
          function draw() { G.put($('.vb-c'), S[at][0]); G.put($('.vb-t'), S[at][1]); $('.vb-n').disabled = at === S.length - 1; }
          $('.vb-n').addEventListener('click', () => { at++; draw(); }); $('.vb-r').addEventListener('click', () => { at = 0; draw(); }); draw();
        },
        read: 'In reality the build would even calculate the 5. The steps are the same in every bundler.'
      },
      {
        title: 'Development or build?',
        intro: 'Choose a problem. Do you see it with `npm run dev`?',
        markup: `<div class="demo-controls"><label>Problem <select class="wh-s"><option value="0">A typing mistake in a variable name</option><option value="1">The website is in the folder /shop/</option><option value="2">A type error</option><option value="3">import './button' but the file is Button.tsx</option><option value="4">VITE_API is missing in .env.production</option></select></label></div><div class="demo-stage"><p>With npm run dev: <b class="wh-d"></b></p><p>After the build: <b class="wh-b"></b></p></div><p class="demo-readout wh-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const R = [['you see the error', 'you see the error', 'Normal mistakes are the same in both.'], ['works', '404 for all files', 'The dev server is always at the top of the address. Set base.'], ['works', 'works', 'Neither of them checks types. Run tsc --noEmit.'], ['works on Mac and Windows', 'fails on Linux', 'There, upper and lower case make two different files.'], ['works', 'undefined', 'In development, .env.development is used. Add the value for production and build again.']];
          function draw() { const r = R[$('.wh-s').value]; G.put($('.wh-d'), r[0]); G.put($('.wh-b'), r[1]); G.put($('.wh-r'), r[2]); }
          $('.wh-s').addEventListener('change', draw); draw();
        },
        read: 'Three of these five are only visible after the build. That is why you test it before you publish.'
      }
    ],
    prereqs: [['npm-bundlers', 'npm, `package.json` and bundlers'], ['esm-vs-cjs', '`import` and `require`']],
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
      ['Vite Docs: Deploying a Static Site', 'https://vite.dev/guide/static-deploy'],
      ['Vite Docs: Server Options (proxy)', 'https://vite.dev/config/server-options']
    ],
    portal: {
      good: ['Dev serves native ES modules and transforms on request, with pre-bundled dependencies and HMR. The build bundles with Rolldown, minifies, splits and hashes.', 'Build-only faults: env variables, base path, string paths, letter case, side effects and renamed code. Check with `vite preview` and run `tsc --noEmit`.'],
      code: { lang: 'bash', tags: ['vite', 'bundlers', 'build'], src: 'vite build --base=/shop/\nvite preview          # http://localhost:4173\ntsc --noEmit          # Vite does not check types' }
    }
  });
})();
