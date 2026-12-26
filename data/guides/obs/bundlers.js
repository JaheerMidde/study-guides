(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l]; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const S = 'd-dim d-small', M = 'd-mono d-small', no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // The graph of the shop. Each frame gives a class to every file: main, index, waltz, polka, money, sound, editor, punch.
  const box = [['main', 12, 84], ['index', 170, 16], ['money', 170, 84], ['sound', 170, 152], ['editor', 328, 152], ['waltz', 328, 16], ['polka', 486, 16], ['punch', 486, 152]];
  const graph = (f, sub = {}) => `${A('M144 96 L164 52')}${A('M144 104 H164')}${A('M144 112 L164 160')}${A('M78 128 V206 H394 V196', ' d-dash')}${A('M302 36 H322')}${A('M236 60 V72 H552 V62')}${A('M394 148 V104 H308')}${A('M460 172 H480')}${box.map(([n, x, y]) => B(x, y, 128, 40, f[n] ?? no, [n + '.js', M], ...(sub[n] ? [[sub[n], S]] : []))).join('')}`;
  const fr = (f, note, sub) => graph(f, sub) + T(12, 246, note);
  const seen = { main: bl, index: bl, waltz: bl, polka: bl, money: bl, sound: bl, editor: bl, punch: bl };

  registerGuide('bundlers', {
    schema: 2,
    id: 'bundlers', track: 'obs', order: 5, level: 'Medium',
    title: 'How bundlers work: module graphs, tree shaking, code splitting and reading a bundle report',
    concepts: ['bundlers', 'performance', 'tooling', 'modules'],
    verified: '2026-12-26',
    goal: 'Ulrike and Bastien build music boxes. In their shop you choose a tune and can also punch one yourself. One waltz can be heard on the first page, but the browser fetches **forty** tunes. By the end of this guide you will have built a small bundler yourself, you will know in which cases unused code stays in the file nevertheless, how to cut an app into pieces, and how to find the reason for every kilobyte.',
    question: ['What does a bundler do?', 'Your bundle has grown by 300 KB. How do you find out why?'],
    ask: [
      'Which tool: Vite, webpack, or something in a framework?',
      'Is it about the **first** page or about all of it?',
      'Are we building an app or a package for others?',
      'What do we compare with? Is there a report from last week?',
      'Do we count compressed or not?'
    ],
    plain: 'They want to see that you have a picture in your head: a **map** of files. From it follows everything else. Tree shaking is crossing out on the map, code splitting is cutting it up, and a report is looking at it.',
    expects: [
      'Start at one file, follow all imports, build a graph.',
      'Tree shaking crosses out what nobody asks for.',
      'It fails with **side effects** and with old modules.',
      '`import()` is the place for cutting.',
      'A hash in the name, so that files can be kept for a year.',
      'Ask "who brings this in?", not only "how large is it?".',
      'A budget in the pipeline.'
    ],
    words: [
      ['Module', 'A file that imports and exports.'],
      ['Bundler', 'Makes few files for the browser out of many modules.'],
      ['Entry', 'The file at which it starts.'],
      ['Module graph', 'The map: who imports whom.'],
      ['Chunk', 'A file that comes out.'],
      ['Tree shaking', 'Leaving out what nobody uses.'],
      ['Side effect', 'What a file does merely by being loaded.'],
      ['Pure', 'A call that one may leave out if its result is not needed.'],
      ['CommonJS', 'The old kind of modules in Node, with `require`.'],
      ['Barrel', 'An `index.js` that only passes on what is in other files.'],
      ['Dynamic import', '`import()`: fetch only when it is needed.'],
      ['Minify', 'Shorten names and drop spaces.'],
      ['Content hash', 'A piece of the name that changes only with the content.'],
      ['Bundle report', 'A picture of what is in the files and how large it is.']
    ],
    prereqs: [
      ['npm-bundlers', 'packages and a first build'],
      ['react-lazy-code-splitting', 'loading parts of an app later'],
      ['performance-basics', 'why every kilobyte costs time']
    ],
    analogy: {
      title: 'the travelling theatre loads its van',
      paras: [
        'A small theatre goes on tour. Nobody carries the whole store to the van. One starts with the **play**: it needs a king and a door. The king needs a crown, the door needs hinges. So a list grows by itself, and whatever is on no list stays in the store. That is the module graph, and staying behind is tree shaking.',
        'Two things go wrong. In the store there are closed boxes labelled "all sorts of props". You need one sword from it, but as nobody knows what depends on what, the **whole box** comes along. These are the old modules and those with side effects. And the big dragon appears only in the second act. It travels in a second van, which one calls when it is needed. That is `import()`.'
      ]
    },
    figures: [
      {
        id: 'steps', viewBox: '0 0 720 170', title: 'Five steps in a bundler',
        desc: 'Read: what does the file import and export. Follow: build the graph. Mark: what is used. Cut: at import(). Write: shorten, hash in the name.',
        caption: 'Vite, webpack, esbuild and Rollup differ in speed and in comfort. These five steps are in all of them.',
        svg: `${[['read', 'imports, exports', bl], ['follow', 'build the graph', bl], ['mark', 'what is used?', ye], ['cut', 'at import()', ok], ['write', 'shorten, hash', ok]].map(([a, b, f], i) => B(12 + i * 142, 34, 128, 64, f, [a, 'd-bold'], [b, S]) + (i < 4 ? A(`M${142 + i * 142} 66 H${152 + i * 142}`) : '')).join('')}${T(12, 134, 'If you can draw the graph, you can explain the other three.', 'd-small')}`
      },
      {
        id: 'sizes', viewBox: '0 0 720 324', title: 'One tune is needed, forty are in the package',
        desc: 'Kilobytes with esbuild, Rolldown and webpack. Plain data: 0.6 each. Made by a function: 24.0, 23.8, 23.8. With sideEffects false: 0.7, 0.6, 0.7. Marked as pure: 0.7 each. CommonJS with one object: 24.2, 23.8, 23.8. CommonJS with exports: 24.2, 0.7, 0.8. Import star with a fixed name: 0.6 each. Import star with a name worked out later: 24.1, 24.1, 24.2.',
        caption: 'Really built, minified, in kB. A single line in the package.json makes the difference between 24 and 0.7.',
        svg: `${['esbuild', 'Rolldown', 'webpack'].map((t, i) => T(450 + i * 96, 20, t, S + ' d-mid')).join('')}${[['plain data', '0.6', '0.6', '0.6'], ['made by a function', '24.0', '23.8', '23.8'], ['… + sideEffects: false', '0.7', '0.6', '0.7'], ['… or marked /* @__PURE__ */', '0.7', '0.7', '0.7'], ['CommonJS, all.waltz = …', '24.2', '23.8', '23.8'], ['CommonJS, exports.waltz = …', '24.2', '0.7', '0.8'], ['import * as all, all.waltz', '0.6', '0.6', '0.6'], ['import * as all, all[name]', '24.1', '24.1', '24.2']].map(([n, ...v], j) => T(12, 50 + j * 37, n, 'd-small') + v.map((x, i) => B(406 + i * 96, 30 + j * 37, 88, 31, Number(x) > 5 ? bad : ok, [x, 'd-small'])).join('')).join('')}`
      },
      {
        id: 'cut', viewBox: '0 0 720 200', title: 'A cut that is none',
        desc: 'Editor only with import(): start 0.1 kB, later 6.7 kB. Editor with import() and also with a plain import: one single file, 7.0 kB.',
        caption: 'One plain import anywhere in the start is enough, and the second van is empty. Rolldown prints a warning for it.',
        svg: `${T(12, 22, 'only import(\'./editor.js\')', 'd-mono d-small')}${B(12, 32, 120, 50, ok, ['start', S], ['0.1 kB', 'd-bold'])}${A('M136 57 H210', ' d-dash')}${B(218, 32, 300, 50, gr, ['later, on a click', S], ['6.7 kB', 'd-bold'])}${T(12, 116, 'and somewhere: import { version } from \'./editor.js\'', 'd-mono d-small')}${B(12, 126, 506, 50, bad, ['start', S], ['7.0 kB', 'd-bold'])}${T(534, 156, 'nothing left for later', 'd-small')}`
      },
      {
        id: 'hash', viewBox: '0 0 720 196', title: 'Why is there a number in the name?',
        desc: 'Before: main-b9fcece9, editor-9b5df4c0 and a large package. After a change for the editor: editor-ea39b2f5, and main has a new name too, main-8419b463, because it knows the name of the editor. The large package keeps its name and need not be fetched again.',
        caption: 'The first two pairs are real names from our bundler. So a file with a hash may be kept for a year. Only the HTML must always be asked for anew.',
        svg: `${T(12, 22, 'yesterday', S)}${T(12, 112, 'today: one change in punch.js', S)}${[['main-b9fcece9.js', 'main-8419b463.js'], ['editor-9b5df4c0.js', 'editor-ea39b2f5.js'], ['a large package', 'the same name']].map(([a, b], i) => B(12 + i * 236, 32, 224, 40, gr, [a, M]) + B(12 + i * 236, 122, 224, 40, i < 2 ? ye : ok, [b, M])).join('')}${T(24, 181, 'knows the editor by name', S)}${T(260, 181, 'contains punch.js', S)}${T(496, 181, 'still in the cache', S)}`
      },
      {
        id: 'report', viewBox: '0 0 720 232', title: 'A bundle report, and the three questions to it',
        desc: 'An example. Rectangles in proportion: charts 180, dates 70 twice, tunes 24, react 60, own code 40. Marked: charts, needed only on one page. Dates twice. Tunes, forty although one is needed.',
        caption: 'An example. The area is the size. Look first for the large ones, then for the same name twice.',
        svg: `${B(12, 12, 282, 191, bad, ['charts 180 kB', 'd-bold'], ['only on the statistics page', S])}${B(298, 12, 216, 93, ye, ['dates 3.x', 'd-bold'], ['70 kB', S])}${B(298, 109, 216, 94, ye, ['dates 4.x', 'd-bold'], ['70 kB', S])}${B(518, 12, 190, 90, gr, ['react', 'd-bold'], ['60 kB', S])}${B(518, 106, 190, 58, gr, ['our code', 'd-bold'], ['40 kB', S])}${B(518, 168, 190, 35, bad, ['tunes 24 kB', 'd-small'])}${T(12, 224, '1. Needed here?  charts', 'd-small')}${T(298, 224, '2. There twice?  dates', 'd-small')}${T(518, 224, '3. All of it?  tunes', 'd-small')}`
      }
    ],
    steppers: [{
      id: 'walk', viewBox: '0 0 720 258', title: 'Our bundler walks through the shop',
      desc: 'Seven frames over a graph of eight files. main imports index, money and sound, and later editor. index passes on waltz and polka. editor needs money and punch. Polka is crossed out. editor and punch go into a second file, money stays in the first.',
      svg: `<g class="step-frame" data-caption="Step 1: it reads only main.js. There are three imports in it and one import().">${fr({ main: bl }, 'More is not known yet. The other files are only names.')}</g>
        <g class="step-frame" data-caption="Step 2: it opens the three files. index.js is a barrel: it only passes on what lies in other files.">${fr({ main: bl, index: bl, money: bl, sound: bl }, 'In each file it asks the same: what do you want, what do you offer?')}</g>
        <g class="step-frame" data-caption="Step 3: the graph is complete. Eight files, and the dotted line is an import().">${fr(seen, 'The map. Everything from now on is crossing out and cutting.')}</g>
        <g class="step-frame" data-caption="Step 4: what is used? main wants waltz and euro. Nobody asks for polka.">${fr({ ...seen, waltz: ok, money: ok, polka: bad, index: ok, main: ok }, 'From money.js only euro stays. dollar is left out.', { polka: 'nobody asks', waltz: 'used', money: 'only euro' })}</g>
        <g class="step-frame" data-caption="Step 5: nobody takes a name from sound.js. But it does something when it is loaded. So it has to stay.">${fr({ ...seen, waltz: ok, money: ok, polka: no, index: ok, main: ok, sound: ye }, 'That is a side effect. The bundler may not guess whether it matters.', { sound: 'does something' })}</g>
        <g class="step-frame" data-caption="Step 6: the cut at import(). Editor and punch go into a second file. money is already in the first.">${fr({ main: ok, index: ok, waltz: ok, money: ok, sound: ok, polka: no, editor: ye, punch: ye }, 'Green: loaded at once. Yellow: only when somebody opens the editor.')}</g>
        <g class="step-frame" data-caption="Step 7: two files are written. Each name contains a hash of the content.">${fr({ main: ok, index: ok, waltz: ok, money: ok, sound: ok, polka: no, editor: ye, punch: ye }, 'main-b9fcece9.js and editor-9b5df4c0.js. Polka is in neither.')}</g>`
    }],
    bigPicture: [
      'A browser can load modules by itself, without any tool. But it only learns of an import when the file with it has arrived. With ten steps one below the other, that is ten journeys to the server. And the forty tunes would come along in forty files.',
      { figure: 'steps' },
      'So a program reads everything beforehand. That it makes **few** files out of many is almost the least important part. What matters is the map that comes into being on the way. Whoever has it can see what is superfluous and where one can cut.'
    ],
    stepsIntro: ['We build one. It knows only relative files and named imports, but it really does all five steps, and the result runs.'],
    steps: [
      {
        title: 'draw the map',
        body: [
          { stepper: 'walk' },
          'For this the files are not run but only **read**. That works because `import` and `export` stand at the top and have fixed names. With `require` one could also write `require(name + \'.js\')`, and nobody would know beforehand what that means.'
        ]
      },
      {
        title: 'cross out what nobody asks for',
        body: [
          'We begin with the names that `main.js` uses and follow them. What has been reached is kept. What has not been reached is left out: whole files (`polka.js`) and single functions (`dollar`).',
          'Strictly speaking, one does not shake the dead leaves off the tree. One **collects** the living ones, and the rest is never packed.'
        ]
      },
      {
        title: 'know when it does not work',
        body: [
          { figure: 'sizes' },
          'The second line is the most common case. `export const waltz = tune(\'waltz\', […])` calls a function. It might do something important, so all forty stay. With `"sideEffects": false` in the `package.json` the author promises: these files only offer something. Then they may go.',
          'And a surprise: `import * as all` is **not** bad by itself. Only `all[name]`, with a name that is not known until later, keeps everything.'
        ]
      },
      {
        title: 'cut where people wait anyway',
        body: [
          { figure: 'cut' },
          'Good places: a new page, a dialogue, an editor, a map. Bad places: every small button. Each piece is a journey of its own, and too many pieces make the app slow again.',
          'And do not let pieces fetch one another in a chain. If you know that the editor will need `punch`, both should come at the same time. A bundler does this by itself when they lie in the same piece.'
        ]
      },
      {
        title: 'write names that may be kept',
        body: [
          { figure: 'hash' },
          'This is also why one keeps large, quiet packages in a file of their own: they change once a month, your code every day.'
        ]
      },
      {
        title: 'read the report with three questions',
        body: [
          { figure: 'report' },
          'Is it needed on **this** page? Is it there twice, in two versions? Do we take a whole package for a single function? Only after that ask about the rest.',
          'Take the compressed size for the way through the network. But remember the uncompressed one as well: that is what a telephone has to read and run.'
        ]
      },
      {
        title: 'find the way that leads to it',
        body: [
          'No file is in the bundle without a reason. There is always a chain of imports that leads to it. Our `why` prints it: `main.js > editor.js > punch.js`. In webpack you find it under "reasons", for npm packages `npm why dates` helps.',
          'In 300 new kilobytes there is mostly **one** new import. So compare the reports of the two versions first, and only then look for the chain.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Which tool does what?' },
      { table: { title: 'Known names, end of 2026', head: ['Tool', 'What for', 'Good to know'], rows: [['Vite 8', 'most new apps', 'builds with Rolldown, serves single modules while developing'], ['webpack 5', 'many existing apps', 'very many settings and plug-ins'], ['Turbopack', 'Next.js', 'comes with the framework'], ['esbuild', 'small tools, quick builds', 'very quick, fewer possibilities for cutting'], ['Rollup, Rolldown', 'packages for others', 'clean, readable output']] } },
      { h3: 'Barrels: handy, but watch out' },
      'An `index.js` that passes on everything makes imports short. With clean modules it costs nothing in the finished file, as our first line shows. But it has two other prices. While developing and testing, **all** files behind it are read, even if you need only one. And if one of them has a side effect, everybody who touches the barrel gets it. So inside your own app, import directly from the file. For a package that others use, offer one barrel, and set `sideEffects`.',
      { callout: { kind: 'staff', paras: ['To "the bundle grew by 300 KB" answer with an order and not with a tool: "First compare the two reports, then ask who brings it in, then decide whether it is needed on this page at all. And afterwards a budget in the pipeline, so that the next time a person is asked before it goes out."'] } }
    ],
    staffIntro: 'One clean-up brings a good week. What lasts is a habit in the team that keeps the size in view.',
    staffPoints: [
      { title: 'A budget that asks, not one that forbids', body: [
        'In every pull request a line appears: "start page +14 kB, compressed, because of `dates`". Over 5 kB it needs a sentence of explanation, over 30 kB somebody from outside the team looks at it. It is no ban. It turns an accident into a decision. In most cases one sentence is enough for people to notice it themselves.'
      ] },
      { title: 'Work out what it means for people', body: [
        'Nobody is moved by "300 kB". I turn it round: on a middling phone in a mobile network this is about a second until the page answers, and that concerns 40 percent of our visitors. The numbers I take from our own measuring and not from the internet. Then somebody from outside development can also say whether the chart is worth it.'
      ] },
      { title: 'Whoever writes packages is responsible for others', body: [
        'If we have a components package of our own, its `package.json` decides over the size of ten apps. So: only modern modules, `sideEffects` set correctly (CSS files are listed there as an exception!), no work at the top level. And a test like the one above: build an app with one component and look whether the other ninety are missing.'
      ] },
      { title: 'Do not change the tool in order to save size', body: [
        'In our table all three tools give nearly the same in seven of eight lines. What differs is the source. So a change from webpack to something else is worthwhile for speed while building, or because nobody maintains the settings any more. For the visitors it hardly changes anything. I say this beforehand, or else the disappointment comes afterwards.'
      ] }
    ],
    walks: [
      { label: 'pack.js: a bundler to read', lang: 'js',
        code: `// pack.js: a bundler in a hundred lines. It knows relative files, named imports and import()
import { parse } from 'acorn';
import { createHash } from 'node:crypto';
import { posix } from 'node:path';

const walk = (node, visit) => { if (!node || typeof node.type !== 'string') return; visit(node); for (const value of Object.values(node)) for (const child of [value].flat()) if (child?.type) walk(child, visit); };
const namesIn = node => { const names = new Set(); walk(node, n => n.type === 'Identifier' && names.add(n.name)); return names; };
const QUIET = new Set(['Literal', 'TemplateLiteral', 'ArrowFunctionExpression', 'FunctionExpression', 'ArrayExpression', 'ObjectExpression']);
const isQuiet = node => {                                            // may it be left out, if nobody uses it?
  let quiet = true; walk(node, n => { if (['CallExpression', 'NewExpression', 'AssignmentExpression', 'MemberExpression', 'SpreadElement'].includes(n.type)) quiet = false; });
  return ['ArrowFunctionExpression', 'FunctionExpression'].includes(node.type) || (quiet && QUIET.has(node.type));
};

// 1. Read one file: what does it want, what does it offer, what does it do by itself?
function read(file, code) {
  const find = path => posix.join(posix.dirname(file), path);
  const module = { file, wants: [], later: [], offers: new Map(), parts: [] };
  for (const node of parse(code, { ecmaVersion: 'latest', sourceType: 'module' }).body) {
    if (node.type === 'ImportDeclaration') { module.wants.push({ from: find(node.source.value), names: node.specifiers.map(s => [s.imported.name, s.local.name]) }); continue; }
    if (node.type === 'ExportNamedDeclaration' && node.source) { for (const s of node.specifiers) module.offers.set(s.exported.name, { from: find(node.source.value), name: s.local.name }); continue; }
    const inner = node.type === 'ExportNamedDeclaration' ? node.declaration : node;
    const makes = inner.declarations?.map(d => d.id.name) ?? (inner.type === 'FunctionDeclaration' ? [inner.id.name] : []);
    if (inner !== node) for (const name of makes) module.offers.set(name, { name });
    walk(inner, n => n.type === 'ImportExpression' && module.later.push(find(n.source.value)));
    const quiet = inner.type === 'FunctionDeclaration' || (makes.length > 0 && inner.declarations.every(d => isQuiet(d.init)));
    module.parts.push({ code: code.slice(inner.start, inner.end), makes, needs: namesIn(inner), quiet, kept: false });
  }
  return module;
}

export function pack(files, entry, { quietFiles = () => false } = {}) {
  const graph = new Map();
  const get = file => { if (!graph.has(file)) { if (!files[file]) throw new Error(\`\${file} not found\`); graph.set(file, read(file, files[file])); } return graph.get(file); };

  // 2. Follow what is used. A name is only kept if somebody asks for it.
  function wake(file) {                                              // the file runs: everything that is not quiet stays
    const module = get(file); if (module.awake) return; module.awake = true;
    for (const { from } of module.wants) if (!quietFiles(from)) wake(from);
    for (const { from } of module.offers.values()) if (from && !quietFiles(from)) wake(from);
    for (const part of module.parts) if (!part.quiet) keep(module, part);
  }
  function keep(module, part) {
    if (part.kept) return; part.kept = true;
    for (const name of part.needs) need(module, name);
  }
  function need(module, name) {                                      // made here, or fetched from another file?
    for (const part of module.parts) if (part.makes.includes(name)) keep(module, part);
    for (const { from, names } of module.wants) for (const [theirs, ours] of names) if (ours === name) ask(from, theirs);
  }
  function ask(file, name) {
    const module = get(file), offer = module.offers.get(name);
    if (!offer) throw new Error(\`\${file} does not export \${name}\`);
    (module.asked ??= new Set()).add(name); wake(file);
    if (offer.from) ask(offer.from, offer.name); else need(module, name);
  }
  const begin = file => { for (const name of get(file).offers.keys()) ask(file, name); wake(file); };

  // 3. Cut at import(). What the first file already has is not sent twice.
  const starts = [entry]; begin(entry);
  for (let i = 0; i < starts.length; i++) for (const module of [...graph.values()]) if (module.awake) for (const file of module.later) if (!starts.includes(file)) { starts.push(file); begin(file); }
  const reach = (file, seen = new Set()) => {                        // in the order in which the files must run
    if (seen.has(file)) return seen; const module = get(file);
    for (const other of [...module.wants.map(w => w.from), ...[...module.offers.values()].map(o => o.from)]) if (other && get(other).awake) reach(other, seen);
    return seen.add(file);
  };
  const first = reach(entry), chunks = starts.map(start => ({ start, files: [...reach(start)].filter(f => start === entry || !first.has(f)) }));

  // 4. Write. Each file becomes a function, and the name of a chunk contains a hash of what is in it.
  const out = {}, names = {};
  const text = ({ file, wants, offers, parts, asked = new Set() }) => {
    const kept = parts.filter(p => p.kept), used = new Set(kept.flatMap(p => [...p.needs]));
    const lines = wants.filter(w => get(w.from).awake).map(({ from, names }) => { const mine = names.filter(([, ours]) => used.has(ours)); return \`\${mine.length ? \`const { \${mine.map(([a, b]) => (a === b ? a : \`\${a}: \${b}\`)).join(', ')} } = \` : ''}use('\${from}');\`; });
    const back = [...offers].filter(([name]) => asked.has(name)).map(([name, o]) => (o.from ? \`\${name}: use('\${o.from}').\${o.name}\` : name));
    return \`  '\${file}': () => {\\n    \${[...lines, ...kept.map(p => p.code.replace(/import\\(['"](.+?)['"]\\)/g, (_, path) => \`later('\${posix.join(posix.dirname(file), path)}')\`)), \`return { \${back.join(', ')} };\`].join('\\n    ')}\\n  },\`;
  };
  for (const { start, files: own } of chunks.toReversed()) {
    const body = \`Object.assign(globalThis.box ??= {}, {\\n\${own.map(f => text(get(f))).join('\\n')}\\n});\\n\`;
    const runtime = start !== entry ? '' : \`const ready = {}, chunks = \${JSON.stringify(names)};\\nglobalThis.use = file => ready[file] ??= box[file]();\\nglobalThis.later = file => (box[file] ? Promise.resolve() : import('./' + chunks[file])).then(() => use(file));\\nuse('\${entry}');\\n\`;
    const code = body + runtime, name = \`\${posix.basename(start, '.js')}-\${createHash('sha256').update(code).digest('hex').slice(0, 8)}.js\`;
    names[start] = name; out[name] = code;
  }
  return { out, graph, main: names[entry] };
}
// "Who brings this file in?" The question that every bundle report should answer
export function why(graph, entry, target) {
  const ways = [[entry]], seen = new Set([entry]);
  for (const way of ways) {
    if (way.at(-1) === target) return way.join(' > ');
    const module = graph.get(way.at(-1));
    for (const next of [...module.wants.map(w => w.from), ...[...module.offers.values()].map(o => o.from), ...module.later]) if (next && graph.has(next) && !seen.has(next)) { seen.add(next); ways.push([...way, next]); }
  }
  return null;
}`,
        notes: [
          'Part 1 only reads. `acorn` turns the text into a tree, and nothing is run.',
          'In part 2, `ask`, `need` and `keep` call one another. That is the whole of tree shaking.',
          '`quietFiles` plays the role of `sideEffects: false`.',
          'It cannot do default exports, packages, CSS or import cycles. For real work, take a real one.'
        ] },
      { label: 'shop.js: eight small files', lang: 'js',
        code: `// shop.js: the source files of the music box shop, as text
export const files = {
  'main.js': \`import { waltz } from './tunes/index.js';
import { euro } from './money.js';
import './sound.js';
export const title = 'Music box: ' + waltz.name + ', ' + euro(4900);
export const openEditor = () => import('./editor.js');\`,
  'tunes/index.js': \`export { waltz } from './waltz.js';
export { polka } from './polka.js';\`,
  'tunes/waltz.js': \`export const waltz = { name: 'Waltz', notes: [0, 4, 7] };\`,
  'tunes/polka.js': \`export const polka = { name: 'Polka', notes: [0, 2, 4] };\`,
  'money.js': \`export const euro = cents => (cents / 100).toFixed(2) + ' EUR';
export const dollar = cents => '$' + (cents / 100).toFixed(2);\`,
  'sound.js': \`globalThis.started = (globalThis.started ?? 0) + 1;\`,
  'editor.js': \`import { euro } from './money.js';
import { punch } from './punch.js';
export const price = holes => euro(holes * 5);
export const strip = notes => punch(notes);\`,
  'punch.js': \`export const punch = notes => notes.map(n => '.'.repeat(n) + 'o').join('|');
export const mend = strip => strip.replaceAll('x', 'o');\`,
};`,
        notes: ['As text in one object, so that everything can be seen in one place.', 'Nobody asks for `polka`, `dollar` and `mend`. `sound.js` does something by itself.'] },
      { label: 'pack.test.js: the result really runs', lang: 'js',
        code: `// @vitest-environment node
// pack.test.js
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { pack, why } from './pack.js';
import { files } from './shop.js';

const { out, main, graph } = pack(files, 'main.js');
const all = Object.values(out).join('\\n');

test('two files come out: the start, and what is loaded later', () => {
  expect(Object.keys(out).map(name => name.replace(/-[0-9a-f]{8}/, '')).sort()).toEqual(['editor.js', 'main.js']);
});
test('what nobody uses is gone, down to single functions', () => {
  expect(all).toMatch(/Waltz/); expect(all).toMatch(/euro/); expect(all).toMatch(/punch/);
  expect(all).not.toMatch(/Polka/); expect(all).not.toMatch(/dollar/); expect(all).not.toMatch(/mend/);
});
test('a file that does something by itself stays, although nobody takes a name from it', () => { expect(out[main]).toMatch(/started/); });
test('what the start already has does not lie in the second file again', () => {
  const editor = Object.entries(out).find(([name]) => name.startsWith('editor'))[1];
  expect([editor.includes("'money.js': "), editor.includes("'punch.js': ")]).toEqual([false, true]);
});
test('the result runs', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'pack-'));
  for (const [name, code] of Object.entries(out)) await writeFile(join(dir, name.replace('.js', '.mjs')), code.replace(/(-[0-9a-f]{8})\\.js/g, '$1.mjs'));
  await import(/* @vite-ignore */ join(dir, main.replace('.js', '.mjs')));
  expect([use('main.js').title, globalThis.started, box['editor.js']]).toEqual(['Music box: Waltz, 49.00 EUR', 1, undefined]);
  const editor = await use('main.js').openEditor();
  expect([editor.price(30), editor.strip([0, 2])]).toEqual(['1.50 EUR', 'o|..o']);
});
test('a change in the editor changes the names, a second build of the same does not', () => {
  const again = pack(files, 'main.js'), changed = pack({ ...files, 'punch.js': files['punch.js'].replace("'|'", "'-'") }, 'main.js');
  expect(Object.keys(again.out)).toEqual(Object.keys(out));
  expect(Object.keys(changed.out).filter(name => name in out)).toEqual([]);      // the start knows the name of the editor, so it changes too
});
test('one call is enough to keep a tune, unless we promise that the file is quiet', () => {
  const loud = { ...files, 'tunes/polka.js': \`export const polka = tune('Polka');\\nfunction tune(name) { return { name }; }\` };
  const text = options => Object.values(pack(loud, 'main.js', options).out).join('');
  expect([text().includes('Polka'), text({ quietFiles: f => f.startsWith('tunes/') }).includes('Polka')]).toEqual([true, false]);
});
test('who brings it in?', () => {
  expect(why(graph, 'main.js', 'punch.js')).toBe('main.js > editor.js > punch.js');
  expect(() => pack({ 'a.js': \`import { x } from './b.js'; x();\`, 'b.js': 'export const y = 1;' }, 'a.js')).toThrow('b.js does not export x');
});`,
        notes: [
          'All 8 tests passed, with Vitest 5.1 and Node 24.',
          'The fifth test writes the two files to the disk, loads the first one, and only then the editor.'
        ] },
      { label: 'sizes.js: eight ways, three tools', lang: 'js',
        code: `// sizes.js: one tune is used, forty are in the package. What ends up in the file?
import { build as esbuild } from 'esbuild';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { rolldown } from 'rolldown';
import webpack from 'webpack';

const NAMES = Array.from({ length: 40 }, (_, i) => (i === 7 ? 'waltz' : \`tune\${i}\`));
const notes = i => JSON.stringify(Array.from({ length: 200 }, (_, k) => (k * 7 + i * 13) % 97));
const WAYS = {
  'plain data, import { waltz }': { body: (n, i) => \`export const \${n} = \${notes(i)};\` },
  'made by a function': { body: (n, i) => \`import { tune } from './tune.js';\\nexport const \${n} = tune('\${n}', \${notes(i)});\` },
  '… and sideEffects: false': { body: (n, i) => \`import { tune } from './tune.js';\\nexport const \${n} = tune('\${n}', \${notes(i)});\`, pkg: { sideEffects: false } },
  '… or marked as PURE': { body: (n, i) => \`import { tune } from './tune.js';\\nexport const \${n} = /* @__PURE__ */ tune('\${n}', \${notes(i)});\` },
  'CommonJS, all.waltz = …': { cjs: 'all' },
  'CommonJS, exports.waltz = …': { cjs: 'exports' },
  'import * as all, all.waltz': { body: (n, i) => \`export const \${n} = \${notes(i)};\`, use: \`import * as all from 'tunes';\\nplay(all.waltz);\` },
  'import * as all, all[name]': { body: (n, i) => \`export const \${n} = \${notes(i)};\`, use: \`import * as all from 'tunes';\\nplay(all[location.hash.slice(1)]);\` },
};
async function write({ body, pkg = {}, cjs, use = \`import { waltz } from 'tunes';\\nplay(waltz);\` }) {
  const root = await mkdtemp(join(tmpdir(), 'musicbox-')), lib = join(root, 'node_modules/tunes');
  await mkdir(lib, { recursive: true });
  await writeFile(join(lib, 'package.json'), JSON.stringify({ name: 'tunes', version: '1.0.0', main: 'index.js', ...(cjs ? {} : { type: 'module' }), ...pkg }));
  await writeFile(join(lib, 'tune.js'), \`export const tune = (name, notes) => ({ name, notes, length: notes.length });\`);
  if (cjs) await writeFile(join(lib, 'index.js'), \`\${cjs === 'all' ? 'const all = module.exports = {};' : ''}\\n\${NAMES.map((n, i) => \`\${cjs}.\${n} = \${notes(i)};\`).join('\\n')}\`);
  else {
    await writeFile(join(lib, 'index.js'), NAMES.map(n => \`export { \${n} } from './\${n}.js';\`).join('\\n'));
    await Promise.all(NAMES.map((n, i) => writeFile(join(lib, \`\${n}.js\`), body(n, i))));
  }
  await writeFile(join(root, 'shop.js'), use);
  return root;
}
const TOOLS = {
  async esbuild(root) { return (await esbuild({ entryPoints: [join(root, 'shop.js')], bundle: true, minify: true, format: 'esm', write: false, logLevel: 'silent' })).outputFiles[0].text; },
  async rolldown(root) { const b = await rolldown({ input: join(root, 'shop.js'), logLevel: 'silent' }); return (await b.generate({ minify: true })).output[0].code; },
  async webpack(root) {
    await new Promise((done, fail) => webpack({ mode: 'production', context: root, entry: './shop.js', output: { path: join(root, 'out'), filename: 'shop.js' }, performance: false }, (error, stats) => (error || stats.hasErrors() ? fail(error ?? new Error(stats.toString())) : done())));
    return readFile(join(root, 'out/shop.js'), 'utf8');
  },
};
console.log('one tune alone:', JSON.stringify(notes(7)).length, 'bytes');
for (const [way, options] of Object.entries(WAYS)) {
  const root = await write(options), sizes = [];
  for (const [tool, run] of Object.entries(TOOLS)) sizes.push(\`\${tool} \${((await run(root)).length / 1000).toFixed(1).padStart(5)} kB\`);
  console.log(way.padEnd(32), sizes.join('   '));
}`,
        notes: [
          'With esbuild 0.28.2, Rolldown 1.6.0 and webpack 5.114.4. One tune alone has 581 bytes.',
          'Run it again with your own package instead of the tunes. That takes ten minutes and often explains a lot.'
        ] }
    ],
    demos: [
      {
        title: 'What comes along?',
        intro: 'The shop needs one tune out of forty, each 0.6 kB. Choose how the package is written and how you import.',
        markup: `<div class="demo-controls"><label>In the package <select class="bu-m"><option value="plain">plain data</option><option value="call">made by a function</option><option value="cjs">old module, module.exports = all</option></select></label><label>Your import <select class="bu-i"><option value="named">import { waltz }</option><option value="star">import * as all, all.waltz</option><option value="dyn">import * as all, all[name]</option></select></label><label><input type="checkbox" class="bu-s"> "sideEffects": false</label></div><div class="demo-stage"><div class="bu-grid" aria-hidden="true"></div></div><p class="demo-readout bu-read" aria-live="polite"></p>`,
        css: '.bu-grid{display:grid;grid-template-columns:repeat(10,1fr);gap:4px}.bu-grid span{height:22px;border-radius:4px;border:1px dashed #64748b}.bu-grid .bu-in{background:#f87171;border-style:solid;border-color:#f87171}.bu-grid .bu-use{background:#4ade80;border-style:solid;border-color:#4ade80}html[data-theme="light"] .bu-grid .bu-in{background:#b91c1c}html[data-theme="light"] .bu-grid .bu-use{background:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const m = $('.bu-m').value, i = $('.bu-i').value, quiet = $('.bu-s').checked;
            const why = i === 'dyn' ? 'The name is only known when the page runs. So all of them must be there.' : m === 'cjs' ? 'All tunes hang on one object that is filled while running. The tool does not dare to take it apart' + (quiet ? ', and the promise does not help within one file.' : '.') : m === 'call' && !quiet ? 'Each file calls a function when it is loaded. That could be important, so everything stays.' : null;
            G.put($('.bu-grid'), ...Array.from({ length: 40 }, (_, k) => G.el('span', { class: k === 7 ? 'bu-use' : why ? 'bu-in' : '' })));
            G.put($('.bu-read'), (why ? 'All 40 come along, about 24 kB. ' + why : 'Only the waltz, about 0.6 kB. ' + (m === 'call' ? 'The author has promised that the files do nothing by themselves.' : 'Nobody asks for the other 39, and they do nothing.')));
          }
          for (const s of ['.bu-m', '.bu-i', '.bu-s']) $(s).addEventListener('change', draw); draw();
        },
        read: 'Choose "made by a function" and then set the tick. It is one line in a file that hardly anybody looks at.'
      },
      {
        title: 'Seven lines from a report',
        intro: 'You are looking for unnecessary kilobytes. What do you do with each finding?',
        markup: `<div class="demo-stage"><p><b class="bq-q"></b></p><p class="bq-a"></p></div><div class="demo-controls bq-kinds"></div><div class="demo-controls"><button type="button" class="bq-next">Next finding</button></div><p class="demo-readout bq-read" aria-live="polite"></p>`,
        css: '.bq-a{min-height:3em}',
        js(root, G) {
          const $ = s => root.querySelector(s), kinds = ['Load it later', 'Take less of it', 'Only one version', 'Leave it'];
          const Q = [['A chart package of 180 kB in the start file. Charts are only on the statistics page.', 0, 'Cut at the page, with a dynamic import.'], ['A date package in version 3 and in version 4.', 2, 'Find out with npm why who wants the old one, and bring that up to date.'], ['A package with 200 functions, 70 kB. We use one.', 1, 'Another import, another package, or ten lines of your own.'], ['react-dom, on every page.', 3, 'It is needed. Put it into a quiet file that stays in the cache.'], ['The text editor for reviews, 90 kB. One visitor in fifty writes one.', 0, 'Fetch it when somebody clicks into the field, or shortly before.'], ['All 600 flags of the world as SVG in the code. We deliver to four countries.', 1, 'Import four. Or use files that the browser fetches one by one.'], ['A helper of 0.4 kB is in two pieces.', 3, 'It is cheaper to have it twice than to make a third file for it.']];
          let i = 0, right = 0, done = false;
          function show() { done = false; if (i >= Q.length) { G.put($('.bq-q'), 'Finished.'); G.put($('.bq-a'), right + ' of 7 right.'); G.put($('.bq-read'), 'Needed here? There twice? All of it for one function?'); G.put($('.bq-next'), 'Once more'); return; } G.put($('.bq-next'), 'Next finding'); G.put($('.bq-q'), Q[i][0]); G.put($('.bq-a'), ''); G.put($('.bq-read'), 'Finding ' + (i + 1) + ' of 7.'); }
          G.put($('.bq-kinds'), ...kinds.map((w, k) => { const b = G.el('button', { type: 'button' }, w); b.addEventListener('click', () => { if (done || i >= Q.length) return; done = true; const ok = Q[i][1] === k; if (ok) right++; G.put($('.bq-a'), Q[i][2]); G.put($('.bq-read'), (ok ? 'Yes: ' : 'I would say: ') + kinds[Q[i][1]].toLowerCase() + '.'); }); return b; }));
          $('.bq-next').addEventListener('click', () => { if (i >= Q.length) { i = 0; right = 0; show(); return; } if (!done) { G.put($('.bq-read'), 'First decide.'); return; } i++; show(); }); show();
        },
        read: 'Two of the seven may stay. Not every rectangle in a report is a task.'
      }
    ],
    mistakes: [
      { wrong: '"Tree shaking removes everything that is not used."', right: 'Only what certainly does nothing when it is loaded.' },
      { wrong: 'Work at the top level of a package file.', right: 'Offer functions, or set `sideEffects`.' },
      { wrong: 'Setting `"sideEffects": false` although a file loads CSS.', right: 'List such files, or the styles will be missing.' },
      { wrong: '`import()` and a plain import of the same file.', right: 'One of the two. Heed the warning of the tool.' },
      { wrong: 'Cutting out every button.', right: 'Pages, and heavy things that are rarely needed.' },
      { wrong: 'Looking only at the size.', right: 'Ask who brings it in.' },
      { wrong: 'Measuring in the development mode.', right: 'Always the finished build, compressed.' }
    ],
    say: [
      'A bundler starts at one file, follows all imports and builds a graph. After that it marks what is used, cuts at `import()` and writes files with a hash in the name.',
      'Tree shaking needs modules whose imports are fixed, and files that do nothing when they are loaded. A single function call at the top level can keep a whole package.',
      'I cut at pages first, and then at heavy things that few people need.',
      'If the bundle has grown, I compare two reports, look for the chain of imports, and then ask whether this page needs it at all.'
    ],
    follow: [
      ['Why is Vite so quick while developing?', 'It does not build the whole app beforehand. It starts a server and hands out each module when the browser asks for it, because browsers understand `import` themselves. Packages are put together once and kept. If you change a file, only this module is replaced. For production it still bundles, because hundreds of single requests would be slow for real visitors. There is a trial mode that bundles while developing too, since very large apps start more quickly that way.'],
      ['How do you avoid a chain of requests with lazy pages?', 'The chain is: HTML, start, router, page, data. First, let the start of the page and its data begin at the same time, as routers with loaders do. Second, fetch a piece beforehand when it becomes likely, for example when the pointer comes near the link. Third, `modulepreload` in the HTML for pieces that are certainly needed. Bundlers write these hints themselves for the pieces that belong together.'],
      ['How do Server Components change this?', 'They move the border. What only runs on the server does not appear in the graph for the browser: the package that turns Markdown into HTML may weigh a megabyte, and nobody downloads it. In return, `"use client"` becomes the most important line for the size. Everything that such a file imports goes along. So I place it as far out as possible, at the button and not at the page.'],
      ['When does one build no bundle at all?', 'For a small page with a few modules, one can do without. An import map in the HTML says where packages lie, and with HTTP/2 or 3 ten files are no problem. The limit comes with depth: each step in the graph is a journey if one does not name the files beforehand. And without a tool there is no tree shaking and no shortening. For internal tools that is often fine.'],
      ['What does a source map have to do with this?', 'After shortening, `engravingPrice` is called `r`, and everything stands in one line. The bundler knows where each piece came from and can write that down as a source map. I need it in two places: for the report, which can then assign the bytes to the files, and for error messages from production. For visitors it does not have to be public.']
    ],
    quiz: [
      ['What is the first thing a bundler builds?', 'The module graph: from the entry along all imports.'],
      ['`export const waltz = tune(\'waltz\', …)` is not used. Why may it stay nevertheless?', 'Because `tune` is called while loading and could have an effect.'],
      ['Which line in the `package.json` helps?', '`"sideEffects": false`, if it is true.'],
      ['Is `import * as all` always bad?', 'No. With `all.waltz` it is as good as a named import. Only `all[name]` keeps everything.'],
      ['Why does an `import()` sometimes make no file of its own?', 'Because the same module is also imported plainly in the start.'],
      ['Why does `main` get a new hash when only the editor changes?', 'It contains the name of the editor file, and this has changed.'],
      ['Which three questions do you put to a report?', 'Needed here? There twice? A whole package for one function?']
    ],
    takeaways: [
      'First the graph.',
      'Collect the living, do not shake.',
      'Side effects keep files.',
      'sideEffects: false is a promise.',
      'Cut at pages.',
      'A hash allows long keeping.',
      'Ask who brings it in.',
      'A budget asks a person.'
    ],
    related: ['npm-bundlers', 'react-lazy-code-splitting', 'use-client-bundle-bloat', 'performance-basics', 'monorepos'],
    staff: [
      'Turn an accident into a decision.',
      'Seconds for people, not kilobytes.',
      'Your own package decides for ten apps.',
      'The source matters more than the tool.'
    ],
    sources: [
      ['webpack: tree shaking', 'https://webpack.js.org/guides/tree-shaking/'],
      ['esbuild: tree shaking', 'https://esbuild.github.io/api/#tree-shaking'],
      ['Rolldown: documentation', 'https://rolldown.rs/'],
      ['Vite: why Vite', 'https://vite.dev/guide/why.html'],
      ['MDN: import()', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import'],
      ['web.dev: code splitting', 'https://web.dev/articles/reduce-javascript-payloads-with-code-splitting']
    ],
    portal: {
      good: [
        'Read (imports, exports), follow (module graph), mark (used names, side effects), cut (import()), write (minify, content hash). Tree shaking keeps top-level calls unless `sideEffects: false` or `/* @__PURE__ */`; `all[name]` and CommonJS objects keep everything; `import *` with fixed names is fine.',
        'import() plus a static import of the same file = no chunk. Report: needed on this page, twice, whole package for one function; then find the import chain. Budget in the pull request, compressed size for the network, full size for the CPU.'
      ],
      code: { lang: 'js', tags: ['bundlers', 'performance'], src: "// kept, although nobody uses it: a call at the top level might do something\nexport const waltz = tune('waltz', [0, 4, 7]);\n// may be left out: marked as pure, or the package.json says \"sideEffects\": false\nexport const polka = /* @__PURE__ */ tune('polka', [0, 2, 4]);\n\n// a file of its own, fetched on a click, and a little earlier when the pointer comes near\nconst loadEditor = () => import('./Editor.jsx');          // no plain import of Editor.jsx anywhere in the start\nconst Editor = lazy(loadEditor);\n<button onPointerEnter={loadEditor} onClick={() => setOpen(true)}>Punch your own tune</button>\n\n// who brings it in? the shortest chain of imports\nfunction why(graph, entry, target) {\n  const ways = [[entry]], seen = new Set([entry]);\n  for (const way of ways) {\n    if (way.at(-1) === target) return way.join(' > ');\n    for (const next of graph.get(way.at(-1)) ?? []) if (!seen.has(next)) { seen.add(next); ways.push([...way, next]); }\n  }\n}" }
    }
  });
})();
