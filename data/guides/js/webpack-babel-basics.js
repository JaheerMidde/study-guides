(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('webpack-babel-basics', {
    schema: 3,
    id: 'webpack-babel-basics',
    track: 'js',
    order: 42,
    level: 'Easy',
    title: 'Webpack and Babel basics: entry, loaders, plugins and transpiling',
    concepts: ['tooling', 'bundling', 'build'],
    verified: '2026-12-29',
    goal: 'After this guide you can read a webpack config, explain entry, output, loaders, plugins and mode, say what Babel does and how it differs from a polyfill, and compare webpack with Vite.',
    ask: ['What does a **bundler** do, and why do we need one?', 'What is the difference between a **loader** and a **plugin**?', 'What does **Babel** do, and what is a **polyfill**?', 'When would you pick webpack over **Vite**?'],
    plain: 'Our older app has a big `webpack.config.js` and a `babel.config.json`. Nobody on the team dares to touch them. What do they actually do?',
    start: {
      know: 'You know ES modules (`import` and `export`) and have run `npm run build` before.',
      need: 'A bundler follows your `import` lines from one start file, builds a **graph** of every module, and writes a few files the browser can load fast. Babel is a separate tool that **rewrites new syntax** into older syntax.'
    },
    words: [
      ['Entry', 'The file where webpack starts following imports. The default is `./src/index.js`.'],
      ['Output', 'Where the bundles are written. The default is `./dist/main.js`.'],
      ['Loader', 'A transform for one kind of file, such as `babel-loader` for JavaScript or `css-loader` for CSS, set in `module.rules`.'],
      ['Plugin', 'A tool that works on the whole build, such as creating the HTML page or splitting chunks.'],
      ['Transpile', 'Rewrite code into another version of the same language, such as optional chaining into older checks.'],
      ['Polyfill', 'Code that adds a missing feature at run time, such as `Array.prototype.at` in an old browser.']
    ],
    big: [
      { figure: 'pipeline' },
      'Loaders work **per file**, as each file enters the graph. Plugins see **the whole build** and can change what comes out.'
    ],
    lesson: [
      {
        title: 'Entry, output and the graph',
        body: [
          { word: ['Entry', 'From the entry, webpack reads each `import`, finds the file, reads its imports, and so on. Files that nothing imports are not in the bundle.'] },
          { word: ['Output', 'Use `[contenthash]` in file names, so a file gets a new name only when its content changes, and browsers can cache it for a long time.'] },
          { code: { label: 'webpack.config.js: the smallest useful config', lang: 'js', src: "const path = require('path');\n\nmodule.exports = {\n  entry: './src/index.js',\n  output: {\n    path: path.resolve(__dirname, 'dist'),\n    filename: '[name].[contenthash].js',\n    clean: true,                       // remove old files from dist\n  },\n  mode: 'production',                  // or 'development'\n};", notes: ['**`mode: production`** turns on minifying and tree shaking. It is also the default when no mode is set.', '**`mode: development`** builds faster and keeps code readable for debugging.'] } },
          { play: { id: 'graph', title: 'Try it: follow the imports', task: 'Add a file "unused.js" that nothing imports. Is it in the bundle?', js: "const files = {\n  'index.js': ['app.js', 'styles.css'],\n  'app.js': ['utils.js'],\n  'utils.js': [],\n  'styles.css': [],\n};\n\nfunction graph(entry) {\n  const seen = new Set();\n  const visit = f => { if (seen.has(f)) return; seen.add(f); for (const dep of files[f] || []) visit(dep); };\n  visit(entry);\n  return [...seen];\n}\n\nconsole.log('in the bundle:', graph('index.js').join(', '));" } },
          { think: { q: 'Why does `[contenthash]` help users?', a: 'Unchanged files keep their old name, so returning visitors load them from the cache. Only changed files download again.' } }
        ]
      },
      {
        title: 'Loaders',
        body: [
          { word: ['Loader', 'A rule has a `test` that matches file names and a `use` that names the loaders. When several loaders are listed, they run from the **last to the first**.'] },
          { code: { label: 'module.rules', lang: 'js', src: "module: {\n  rules: [\n    { test: /\\.[jt]sx?$/, exclude: /node_modules/, use: 'babel-loader' },\n    { test: /\\.css$/, use: ['style-loader', 'css-loader'] },\n    { test: /\\.(png|svg|jpg)$/, type: 'asset/resource' },\n  ],\n},", notes: ['**css-loader** reads the CSS and its imports. **style-loader** then puts it into the page. Right to left.', '**`exclude: /node_modules/`** saves time, because most packages are already built.', '**Asset modules** (`type: \'asset/resource\'`) copy images and give you their URL, without an extra loader.'] } },
          { think: { q: 'You write `use: [\'css-loader\', \'style-loader\']`. What goes wrong?', a: 'style-loader runs first on raw CSS and css-loader then gets JavaScript it does not expect, so the build fails or styles do not appear. The order matters.' } }
        ]
      },
      {
        title: 'Plugins',
        body: [
          { word: ['Plugin', 'Plugins are created with `new` and listed in `plugins`. They hook into the build at many points.'] },
          { table: { title: 'Plugins you will often see', head: ['Plugin', 'What it does'], rows: [['HtmlWebpackPlugin', 'writes `index.html` with script tags for the hashed bundles'], ['MiniCssExtractPlugin', 'puts CSS in its own files for production, instead of inside JavaScript'], ['DefinePlugin', 'replaces names such as `process.env.API_URL` with values at build time'], ['webpack-bundle-analyzer', 'draws which packages make the bundle large']] } },
          'Code splitting needs no plugin. A dynamic `import(\'./Chart.js\')` makes webpack put that module in its own chunk, loaded only when needed.',
          { think: { q: 'Why is DefinePlugin dangerous for secrets?', a: 'Whatever it puts in is written into the JavaScript that every visitor downloads. Never put a secret key there.' } }
        ]
      },
      {
        title: 'Babel: new syntax, old browsers',
        body: [
          { word: ['Transpile', 'Babel reads your code, changes syntax that your target browsers do not understand, and writes it out again. It also turns JSX and TypeScript into plain JavaScript.'] },
          { code: { label: 'babel.config.json', lang: 'json', src: "{\n  \"presets\": [\n    [\"@babel/preset-env\", { \"useBuiltIns\": \"usage\", \"corejs\": \"3.40\" }],\n    [\"@babel/preset-react\", { \"runtime\": \"automatic\" }],\n    \"@babel/preset-typescript\"\n  ]\n}", notes: ['**preset-env** reads your browser list, such as `browserslist` in package.json, and changes only what those browsers need.', '**`useBuiltIns: usage`** adds core-js polyfills only for features your code uses.', 'Set **corejs** to the version you installed.'] } },
          { word: ['Polyfill', 'Syntax such as `a?.b` can be rewritten. A missing function such as `structuredClone` cannot, so a polyfill must add it at run time.'] },
          { play: { id: 'transpile', title: 'Try it: transpile or polyfill?', task: 'Add "top-level await" and "Promise.withResolvers". Which kind is each?', js: "const features = [\n  ['optional chaining  a?.b', 'syntax'],\n  ['arrow functions', 'syntax'],\n  ['Array.prototype.at', 'built-in'],\n  ['class fields', 'syntax'],\n  ['structuredClone', 'built-in'],\n];\n\nfor (const [name, kind] of features) {\n  console.log(name.padEnd(26), kind === 'syntax' ? 'Babel rewrites it' : 'needs a polyfill such as core-js');\n}" } },
          { think: { q: 'Your browser list only has the last two versions of modern browsers. What does preset-env do to optional chaining?', a: 'Nothing. Those browsers support it, so the code stays as written and the bundle stays small.' } }
        ]
      },
      {
        title: 'Webpack or Vite?',
        body: [
          { stepper: 'compare' },
          { list: ['**Vite** serves files to the browser as ES modules in development, so the dev server starts almost at once. For production it bundles with its own bundler.', '**webpack** bundles in development too, which is slower to start, but it has the largest set of plugins and loaders and powers many older projects.', '**Module Federation** for micro-frontends started in webpack, and many teams with it stay on webpack.', 'Many new projects pick Vite. Many large existing projects keep webpack, or move step by step.'] },
          { think: { q: 'Your team has a working webpack setup with custom loaders. Should you switch to Vite to "be modern"?', a: 'Only if there is a real gain, such as slow dev start or hard upkeep, and you have checked that each custom loader has a replacement.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Tree shaking', body: [
        'In production mode, webpack removes exports that nothing imports. It needs ES modules, and a package must mark files without side effects with `"sideEffects": false` in package.json.'
      ] },
      { title: 'Source maps', body: [
        'The `devtool` option, such as `source-map`, writes files that map the bundle back to your source, so errors show your own lines.'
      ] }
    ],
    walk: [
      'Read an unknown config from top to bottom:',
      { lines: { title: 'Reading webpack.config.js', lang: 'text', rows: [
        ['entry', 'Where does the graph start? One page or several?'],
        ['output', 'Where do files go, and are names hashed?'],
        ['module.rules', 'Which file types are handled, by which loaders, in which order?'],
        ['plugins', 'What happens to the whole build: HTML, CSS files, env values?'],
        ['mode and devtool', 'Production or development, and which source maps?'],
        ['resolve, devServer, optimization', 'Aliases, the local server, and how chunks are split.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Thinking Babel adds missing functions.', right: 'Babel rewrites syntax. Polyfills add functions.' },
      { wrong: 'Loaders in the wrong order.', right: 'They run from last to first.' },
      { wrong: 'Secrets in DefinePlugin.', right: 'Everything there ends up in the public bundle.' },
      { wrong: 'File names without a hash.', right: 'Use `[contenthash]` for long caching.' },
      { wrong: 'Running Babel over all of node_modules.', right: 'Exclude it unless a package really needs it.' }
    ],
    say: [
      'Webpack starts at the entry, follows every import to build a module graph, and writes bundles to the output, with content hashes for caching. Loaders transform single files as they enter the graph and run from last to first, while plugins work on the whole build, such as writing the HTML or extracting CSS.',
      'Babel transpiles newer syntax, JSX and TypeScript for the browsers in our browser list, and polyfills from core-js add missing built-in functions.',
      'Vite starts much faster in development by serving ES modules, so I would choose it for new projects, but webpack still makes sense for big existing setups or ones that depend on its loaders or Module Federation.'
    ],
    follow: [
      ['What does `mode: production` turn on?', 'Minifying, tree shaking and other optimisations.'],
      ['How do you split a big library into its own chunk?', 'Use a dynamic import, or set `optimization.splitChunks`.'],
      ['Do you still need Babel with TypeScript?', 'Not always. tsc, esbuild or SWC can also turn TypeScript into JavaScript. Babel only removes types and does not type-check.'],
      ['What is browserslist?', 'A shared list of target browsers that Babel, PostCSS and others read.']
    ],
    quiz: [
      ['What is the default entry?', '`./src/index.js`.'],
      ['What is the default output?', '`./dist/main.js`.'],
      ['In which order do loaders run?', 'From the last in the list to the first.'],
      ['Loader or plugin: writing index.html?', 'A plugin, HtmlWebpackPlugin.'],
      ['Babel or polyfill: `structuredClone`?', 'A polyfill.'],
      ['Why `[contenthash]`?', 'File names change only when content changes, so caching works.']
    ],
    takeaways: [
      'Entry, graph, output.',
      'Loaders per file, last to first.',
      'Plugins for the whole build.',
      'Babel rewrites syntax, polyfills add functions.',
      'Vite for new projects, webpack where it already works.'
    ],
    figures: [
      {
        id: 'pipeline', viewBox: '0 0 360 150', title: 'How webpack builds',
        desc: 'From the entry, files enter the graph through loaders. Plugins then work on the whole build and write the output bundles.',
        caption: 'Loaders change files. Plugins change the build.',
        svg: `${B(5, 20, 80, 50, 'f-blue', 'entry')}${A('M88 45 H98')}${B(100, 20, 90, 50, 'f-yellow', 'loaders', 'per file')}${A('M193 45 H203')}${B(205, 20, 70, 50, 'f-grey', 'graph')}${A('M278 45 H288')}${B(290, 20, 65, 50, 'f-green', 'output')}${B(150, 90, 180, 46, 'f-blue', 'plugins', 'whole build')}${A('M240 88 V74')}`
      }
    ],
    steppers: [
      {
        id: 'compare', viewBox: '0 0 360 120', title: 'Development start: webpack and Vite',
        desc: 'webpack bundles everything before the dev server is ready. Vite starts the server at once and lets the browser load modules as needed.',
        svg: frames([
          ['webpack builds the whole bundle first. In a big app this takes a while before the page opens.', `${B(20, 30, 320, 60, 'f-yellow', 'webpack dev', 'bundle all, then serve')}`],
          ['Vite starts the server at once. The browser asks for each module as it imports it.', `${B(20, 30, 320, 60, 'f-green', 'Vite dev', 'serve now, transform on request')}`],
          ['For production, both bundle, minify and split chunks.', `${B(20, 30, 150, 60, 'f-blue', 'webpack build')}${B(190, 30, 150, 60, 'f-blue', 'Vite build')}`]
        ])
      }
    ],
    demos: [],
    prereqs: [['vite-dev-vs-prod', 'how a dev server differs from a production build']],
    related: ['eslint-prettier-husky', 'micro-frontends-from-zero', 'lazy-loading-code-splitting', 'tsconfig-declarations'],
    staff: [
      'Write a short README for the build config, with why each loader and plugin is there.',
      'Track bundle size in CI, so growth is seen in the pull request.',
      'Keep one shared browserslist for Babel, PostCSS and tests.'
    ],
    sources: [
      ['webpack: Concepts', 'https://webpack.js.org/concepts/'],
      ['webpack: Loaders', 'https://webpack.js.org/concepts/loaders/'],
      ['Babel: @babel/preset-env', 'https://babeljs.io/docs/babel-preset-env'],
      ['Vite: Why Vite', 'https://vite.dev/guide/why']
    ],
    portal: {
      good: ['Webpack follows imports from the entry into a module graph and writes hashed bundles; loaders transform each file (last to first), plugins work on the whole build.', 'Babel transpiles syntax, JSX and TS for the browserslist targets, core-js polyfills add missing built-ins; Vite starts faster in dev, webpack stays for large existing or Module Federation setups.'],
      code: { lang: 'js', tags: ['webpack', 'tooling'], src: "module.exports = {\n  entry: './src/index.js',\n  output: { filename: '[name].[contenthash].js', clean: true },\n  module: { rules: [{ test: /\\.css$/, use: ['style-loader', 'css-loader'] }] },\n};" }
    }
  });
})();
