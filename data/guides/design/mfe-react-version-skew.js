(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mfe-react-version-skew', {
    schema: 3,
    id: 'mfe-react-version-skew',
    track: 'design',
    order: 27,
    level: 'Hard',
    title: 'React version skew across federated remotes: singleton negotiation and upgrade waves',
    concepts: ['microfrontends', 'react', 'bundling', 'architecture'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain why two copies of React on one page break hooks, how Module Federation chooses a copy, and how six teams move to a new React version without one large day.',
    ask: ['How many parts are there, and which React version does each one use?', 'Are they drawn in one React tree?', 'Who may decide when all update?', 'Is there a part that cannot come along?'],
    plain: 'The page works. Then the basket team releases a small update, and suddenly another part crashes: "Invalid hook call". Nobody has touched that part. The basket brought its own React along, and now there are **two** on the page. Both have the same version. How can it still be broken?',
    start: {
      know: 'You know hooks, and that in Module Federation a page loads parts from other teams at run time.',
      need: '`useState` does not know by itself which component it belongs to. It looks into a **drawer inside the `react` package**, into which the renderer puts this information. If there are two copies of the package, there are two drawers, and the renderer only fills one of them.'
    },
    words: [
      ['Shell', 'The page that loads the parts.'], ['Remote', 'A part of another team, loaded at run time.'], ['Copy', 'The same package, loaded twice. Two separate things in memory.'], ['Dispatcher', 'The drawer through which hooks find their component.'], ['Share scope', 'A common list in which all offer their packages.'], ['singleton', '"Of this package there may only be one."'], ['requiredVersion', 'Which versions a part can live with.'], ['import: false', '"I do not bring this package, I take yours."'], ['Island', 'A part with a React of its own in a box of its own.'], ['Version skew', 'The parts have different versions.']
    ],
    big: [
      { figure: 'drawers' },
      { ordered: ['See the mistake.', 'Who wins?', 'Only the shell brings React.', 'Update in waves.', 'An island for anyone who cannot come.', 'Check before it is live.'] }
    ],
    lesson: [
      {
        title: 'See the mistake',
        body: [
          { word: ['Copy', 'If a package is loaded twice, there are two independent things, like two notebooks from the same shop. What you write in one is not in the other.'] },
          { word: ['Dispatcher', '`react-dom` draws a component and puts a note into the drawer of **its** `react`: "now it is the turn of this component". `useState` looks into the drawer of the `react` from which **it** comes:'] },
          { play: { id: 'copies', title: 'Try it: two copies of the same version', js: "function makeReact(version) {                                // a tiny react package\n  const pkg = { version, drawer: null };\n  pkg.useState = start => {\n    if (!pkg.drawer) throw new Error('Invalid hook call: the drawer is empty');\n    return pkg.drawer.state(start);\n  };\n  return pkg;\n}\nfunction render(react, component) {                         // a tiny react-dom, tied to ONE react\n  react.drawer = { state: v => [v] };\n  try { return component(); } catch (e) { return e.message; } finally { react.drawer = null; }\n}\nconst A = makeReact('19.2.0'), B = makeReact('19.2.0');     // the same version, twice\nconsole.log('hook from A:', render(A, () => 'count ' + A.useState(1)[0]));\nconsole.log('hook from B:', render(A, () => 'count ' + B.useState(1)[0]));", task: 'Would it help to compare the version numbers? What would have to be compared instead?' } },
          'So the rule is: **one `react` per tree**. The same applies to everything that has a memory of its own and is used together: `react-dom`, a router, a context.',
          { think: { q: 'Can a normal app also have two copies of React?', a: 'Yes. If a library has `react` in its `dependencies` instead of `peerDependencies`. `npm ls react` shows it.' } }
        ]
      },
      {
        title: 'Who wins?',
        body: [
          { word: ['Share scope', 'In Module Federation, shell and parts write into a common list: "I could offer react 19.2.0." When someone needs it, one is chosen.'] },
          { word: ['singleton', 'With this setting there is only one for all. Which one? The **highest** version that **anybody** offers. Also one from a small part:'] },
          { play: { id: 'choose', title: 'Try it: the highest wins', js: "const num = v => v.split('.').map(Number).reduce((s, n) => s * 1000 + n, 0);\nconst highest = offers => offers.toSorted((a, b) => num(b.version) - num(a.version))[0];\n\nconst react = [{ by: 'shell', version: '19.2.0' }, { by: 'search', version: '19.2.0' }, { by: 'basket', version: '19.2.1' }];\nconst reactDom = [{ by: 'shell', version: '19.2.0' }, { by: 'search', version: '19.2.0' }];       // basket forgot it\nconst a = highest(react), b = highest(reactDom);\nconsole.log('react     from', a.by, a.version);\nconsole.log('react-dom from', b.by, b.version);\nconsole.log(a.version === b.version ? 'fits' : 'React 19: \"Incompatible React versions\", the page is empty');", task: 'Who has to notice this: the basket team, whose tests are green, or the shell?' } },
          'So a part can exchange the React of the **whole page** with an innocent small update. And since `react` and `react-dom` are chosen separately, they may no longer fit together. From React 19 on, both must have exactly the same version.',
          { word: ['requiredVersion', 'Each one can say what it can live with. With `singleton`, a wrong version only gives a warning. With `strictVersion: true` it becomes an error, so the part is missing.'] },
          { think: { q: 'Is `strictVersion` a good protection for visitors?', a: 'No. For them, a warning turns into a hole in the page. The check belongs **before** the release.' } }
        ]
      },
      {
        title: 'Read version ranges correctly',
        body: [
          'Whether two parts fit together is decided by a few characters in `package.json`. Read them aloud until they are natural:',
          { table: { title: 'What is allowed?', head: ['Written', 'Means', 'Fits 19.2.1?'], rows: [
            ['`^19.0.0`', 'from 19.0.0, below 20', 'yes'],
            ['`~19.0.0`', 'from 19.0.0, below 19.1', '**no**'],
            ['`19.0.0`', 'exactly this one', 'no'],
            ['`^18.2.0 || ^19.0.0`', 'one of both', 'yes'],
            ['`>=18`', 'everything from 18, also 25', 'yes, but a promise nobody can keep']
          ] } },
          { play: { id: 'range', title: 'Try it: does it fit?', task: 'Which range would you write for a part that has been tested with 18 and 19?', js: "const parse = v => v.split('.').map(Number);\nconst cmp = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];\nfunction one(version, range) {\n  const v = parse(version), r = parse(range.replace(/^[\\^~>=]+/, '').split('.').concat(0, 0).slice(0, 3).join('.'));\n  if (range.startsWith('^')) return v[0] === r[0] && cmp(v, r) >= 0;\n  if (range.startsWith('~')) return v[0] === r[0] && v[1] === r[1] && cmp(v, r) >= 0;\n  if (range.startsWith('>=')) return cmp(v, r) >= 0;\n  return cmp(v, r) === 0;\n}\nconst fits = (version, range) => range.split('||').some(r => one(version, r.trim()));\nfor (const range of ['^19.0.0', '~19.0.0', '19.0.0', '^18.2.0 || ^19.0.0', '>=18']) console.log(range.padEnd(20), ['18.3.1', '19.0.4', '19.2.1'].map(v => `${v}: ${fits(v, range) ? 'yes' : 'no '}`).join('   '));" } },
          'The line with `~` is the typical accident. Someone wanted to be careful. When the shell goes from 19.0 to 19.1, this part suddenly no longer "fits", although nothing would break. With `singleton` you only get a warning, with `strictVersion` an error.',
          'So the rule for shared packages: `^` with the **smallest** version that you have really tested. Not the newest one on your computer.',
          { think: { q: 'A part demands `^19.2.0`, the shell offers 19.1. What happens, and who has to do something?', a: 'The part gets 19.1 and a warning. Perhaps it uses something that only exists from 19.2 on. Either the shell updates, or the part honestly states that it can also do 19.1.' } }
        ]
      },
      {
        title: 'Only the shell brings React',
        body: [
          { word: ['import: false', 'The simplest way out: the parts do not offer React at all. They take what is there. Then only the shell decides:'] },
          { code: { label: 'federation.js', lang: 'js', src: "const packages = ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime'];\nconst all = settings => Object.fromEntries(packages.map(name => [name, settings]));\n\n// in the shell: the only one that offers it\nexport const forShell = version => all({ singleton: true, version, requiredVersion: version, eager: true });\n\n// in each part: take it, never offer it\nexport const forPart = range => all({ singleton: true, import: false, requiredVersion: range });" } },
          'Put both into a small shared package. Then no team writes this by hand, and nobody forgets `react-dom`.',
          { word: ['Shell', 'The price: without the shell a part no longer runs alone. For development each team therefore has a tiny shell of its own.'] },
          'And share **only** what must exist once. Each shared package has to be updated together. Lodash twice costs a few kilobytes, but no evening together.',
          { think: { q: 'Which packages, apart from React, must exist only once?', a: 'Those with a common memory across parts: the router, a query client that all use, the context of the design system. Everything else may be there twice.' } }
        ]
      },
      {
        title: 'Update in waves',
        body: [
          'Now all shall go to the next large React version. "On the 1st all change over" does not work with six teams. The trick: first everybody learns **both**, then only one moves.',
          { stepper: 'wave' },
          { ordered: ['Each part works through the warnings of the old version.', 'Each part runs its tests with both versions and says so: "I can do 18 and 19".', 'When all can do both, the **shell** moves alone. First for one percent of the visitors.', 'Afterwards the parts drop the old version, each when it wants.'] },
          { play: { id: 'ready', title: 'Try it: may the shell move?', js: "const parts = { search: ['18', '19'], basket: ['18', '19'], account: ['18'], product: ['18', '19'] };\nfunction mayMove(target) {\n  const missing = Object.keys(parts).filter(p => !parts[p].includes(target));\n  return missing.length ? 'no, still missing: ' + missing : 'yes, the shell alone';\n}\nconsole.log('to 19:', mayMove('19'));\nparts.account.push('19');\nconsole.log('to 19:', mayMove('19'));", task: 'What must be checked: what is in the repositories, or what is live?' } },
          'No part needs a release on the day itself. And the way back is also only one step: the shell.',
          { think: { q: 'Which code cannot do both at the same time?', a: 'Code that already uses something from the new version, such as `use()`. So new features only after step 4.' } }
        ]
      },
      {
        title: 'What do you prepare when a large version comes?',
        body: [
          '"Can both" is easily said. What does a team do for it in practice? For 18 to 19 the list looked like this, and for the next one it will be similar:',
          { ordered: ['**Switch on StrictMode and read the warnings.** Most things that disappear were announced beforehand.', '**Run the codemods**: small programs that change old spellings, for example `ReactDOM.render` into `createRoot`.', '**Check third-party packages.** They are often what holds you up. `npm ls react` shows who demands which version.', '**Test twice in the pipeline**, with both versions. As long as this is green, the part says "I can do both".'] },
          { code: { label: 'twice in the pipeline', lang: 'yaml', src: "test:\n  parallel:\n    matrix:\n      - REACT: [\"18\", \"19\"]\n  script:\n    - npm ci\n    - npm install --no-save react@$REACT react-dom@$REACT\n    - npx vitest run", notes: ['GitLab makes two jobs out of this. `--no-save` changes nothing in `package.json`.'] } },
          'And what must you **not** do yet? Use anything that only exists in the new version: `use`, `useActionState`, `ref` as an ordinary prop. That comes only when the shell has moved and nobody goes back any more. This is the third step of "expand and contract", and it is the one that is usually forgotten.',
          { table: { title: 'When may I use new things?', head: ['State', 'Allowed'], rows: [
            ['shell on 18, part can do both', 'only what both have'],
            ['shell on 19, way back still open', 'still only what both have'],
            ['shell on 19 for four weeks, no way back planned', 'the new things. The range becomes `^19.0.0`.']
          ] } },
          { think: { q: 'One third-party package does not support the new version. What are your ways?', a: 'Update it, replace it, repair it temporarily with a patch, or make this one part an island. Decide early, because usually this is the longest part of the work.' } }
        ]
      },
      {
        title: 'An island',
        body: [
          { word: ['Island', 'One team cannot come along before spring. Must all wait? No. Its part gets its **own** React and draws into a box of its own.'] },
          { word: ['Remote', 'For this it no longer hands over a component, but a function:'] },
          { play: { id: 'island', title: 'Try it: the contract of an island', js: "// what the old part offers: no component crosses the border\nfunction mount(box, props) {\n  const draw = p => { box.text = '[React 18] orders of ' + p.name; };\n  draw(props);\n  return { update: draw, unmount() { box.text = ''; } };\n}\n// what the shell does with it\nconst box = {};\nconst island = mount(box, { name: 'Asha' });\nconsole.log(box.text);\nisland.update({ name: 'Ravi' });\nconsole.log(box.text);\nisland.unmount();\nconsole.log(JSON.stringify(box.text));", task: 'What happens if the shell forgets `unmount`?' } },
          'This has a price: the visitor loads React twice (about 50 KB more). And **context does not cross** the border: theme, router, query client. All that is needed goes through `props`.',
          'So an island needs an **end date**. Otherwise it stays forever.',
          { demo: 0 },
          { think: { q: 'Why not simply make every part an island? Then nobody would ever have to agree.', a: 'With six parts, visitors would load React six times, and no part could use the context of another. As an exception it is good, as a rule too expensive.' } }
        ]
      },
      {
        title: 'Check before it is live',
        body: [
          { word: ['Version skew', 'You cannot prevent the parts from having different versions. But you can know it. So each part publishes what it can live with, and before a release the whole combination is checked.'] },
          { play: { id: 'check', title: 'Try it: check the combination', js: "const num = v => v.split('.').map(Number);\nfunction satisfies(version, range) {                        // only ^ and ||\n  return range.split('||').some(r => {\n    const [a, b, c] = num(r.trim().replace('^', '')), [x, y, z] = num(version);\n    return x === a && (y > b || (y === b && z >= c));\n  });\n}\nconst shell = '19.2.0';\nconst live = { search: '^18.3.0 || ^19.0.0', basket: '^19.0.0', account: '^18.3.0' };\nfor (const [part, range] of Object.entries(live)) console.log(part.padEnd(8), satisfies(shell, range) ? 'fits' : 'DOES NOT FIT: ' + range);", task: 'What do you do with `account`: wait, or make it an island?' } },
          'And count on the live page. React announces each renderer to a hook of the browser extension. With a small script you can also count them and report if there are more than expected.',
          { demo: 1 },
          { think: { q: 'How do you find out from which library a second React comes?', a: 'In the bundle analysis search for `react/cjs`. Or `npm ls react`. Usually it is a package that has it in its `dependencies`.' } }
        ]
      }
    ],
    deeper: [
      { title: 'On the server', body: [
        'The same rule applies there: one tree, one React. If the server puts HTML together from several apps, each app has its own, and that is fine, since only text comes out.'
      ] },
      { title: 'Import maps instead', body: [
        'With native modules, an import map in the page says where `react` lives. All parts then get the same file. This is simpler than negotiating, but each part must be built in such a way that it leaves React out.'
      ] },
      { title: 'Vue or Preact in a part', body: [
        'No problem as an island. It has its own drawer anyway. The contract is the same: `mount`, `update`, `unmount`.'
      ] },
      { title: 'React Compiler', body: [
        'Its result needs a small runtime (`react/compiler-runtime`). For React 18 there is a package of its own. If it is shared, it belongs in the same list as `react`.'
      ] }
    ],
    walk: [
      'The island, on both sides. First the part with its own React:',
      { code: { label: 'island.jsx (in the old part)', lang: 'jsx', src: "import { createRoot } from 'react-dom/client';                 // its own copy\n\nexport function createIsland(Component) {\n  return function mount(box, props) {\n    const root = createRoot(box);\n    const update = next => root.render(<Component {...next} />);\n    update(props);\n    return { update, unmount: () => root.unmount() };\n  };\n}" } },
      'And the shell, which knows only this function:',
      { code: { label: 'Island.jsx (in the shell)', lang: 'jsx', src: "import { useEffect, useRef } from 'react';\n\nexport function Island({ load, ...props }) {\n  const box = useRef(null), island = useRef(null), latest = useRef(props);\n\n  useEffect(() => {\n    latest.current = props;\n    island.current?.update(props);                             // pass on each change\n  });\n  useEffect(() => {\n    let gone = false;\n    load().then(mount => {\n      if (!gone) island.current = mount(box.current, latest.current);\n    });\n    return () => {\n      gone = true;\n      const old = island.current;\n      island.current = null;\n      queueMicrotask(() => old?.unmount());                     // not in the middle of drawing\n    };\n  }, [load]);\n  return <div ref={box} />;\n}" } },
      'And the check for the pipeline of the shell:',
      { code: { label: 'may-move.js', lang: 'jsx', src: "const parse = v => v.split('.').map(Number);\n\nexport function satisfies(version, range) {                    // ranges like ^18.3.0 || ^19.0.0\n  const [x, y, z] = parse(version);\n  return range.split('||').some(part => {\n    const [a, b, c] = parse(part.trim().replace('^', ''));\n    return x === a && (y > b || (y === b && z >= c));\n  });\n}\n\nexport function mayMove(version, liveParts) {                  // what is LIVE, not what is in the repositories\n  return liveParts\n    .filter(part => !part.island && !satisfies(version, part.react))\n    .map(part => `${part.name}@${part.version} needs react ${part.react}`);\n}" } },
      { lines: { title: 'What to notice', lang: 'jsx', rows: [
        ['mount(box, props)', 'No component and no hook crosses the border.'],
        ['latest.current', 'If the props change while loading, the island gets the newest.'],
        ['!part.island', 'Islands do not count, they have their own.']
      ] } }
    ],
    mistakes: [
      { wrong: '"We all have 19.2.0, so nobody has to share."', right: 'Two copies of the same version are two Reacts.' },
      { wrong: '`singleton: true` everywhere, and done.', right: 'The highest version wins, also from a part. Only the shell should offer it.' },
      { wrong: 'Sharing `react` and forgetting `react-dom`.', right: 'Always both. Since 19 they must match exactly.' },
      { wrong: 'One day on which all change over.', right: 'First all learn both, then the shell moves alone.' },
      { wrong: 'Sharing every library to save kilobytes.', right: 'Only what must exist once.' },
      { wrong: '`~19.0.0` for a shared package.', right: 'The next small version of the shell no longer fits. Write `^` with the smallest tested version.' },
      { wrong: 'Using new functions while going back is still possible.', right: 'Only what both versions have, until the way back is closed.' }
    ],
    say: [
      'Hooks find their component through a drawer in the `react` package that the renderer fills. If there are two copies, one drawer stays empty, and `useState` crashes. This also happens with the same version.',
      'With `singleton`, Module Federation takes the highest version that anybody offers, and separately for each package. So a small update of one part can change the React of the whole page. Therefore only the shell offers it, and the parts have `import: false`.',
      'For a large version, first all parts learn both and prove it with their tests. Then the shell moves alone, first for one percent.',
      'Anyone who cannot come along becomes an island: its own React in a box of its own, with `mount`, `update` and `unmount`. It gets an end date.'
    ],
    follow: [
      ['Why does React not put the drawer into a global place?', 'Then two different versions would fill the same drawer, and the forms inside would not fit. The clear error is better than a silent wrong result.'],
      ['How do you test a part with both versions?', 'Two jobs in the pipeline, which differ only in the installed React. The second one may fail at first. As soon as it is green, the part says that it can do both.'],
      ['What about TypeScript types?', 'The types of 18 and 19 differ. During the change, compile with the older ones, and avoid what only the newer ones know.'],
      ['Who drives such an update?', 'The platform team: it prepares the shared settings, helps with the warnings, and keeps a public list of who is ready. The parts do the work themselves.'],
      ['Which range do you write for a shared package?', '`^` with the smallest version I have tested, and during a change both large ones with `||`. Never `>=`, because nobody can promise what comes later.']
    ],
    quiz: [
      ['Why do two copies of the same version break hooks?', 'Each copy has its own drawer, and the renderer fills only one.'],
      ['Which version wins with `singleton`?', 'The highest that anybody offers.'],
      ['What does `import: false` do?', 'The part does not offer the package but takes the one that is there.'],
      ['In which order is a large update done?', 'All learn both, the shell moves, then the old one is dropped.'],
      ['What does an island offer?', '`mount`, `update` and `unmount`, no component.'],
      ['What does not cross the border of an island?', 'Context.'],
      ['Does 19.2.1 fit `~19.0.0`?', 'No. `~` only allows changes in the last number.']
    ],
    takeaways: [
      'One tree, one React.',
      'The same version is not the same copy.',
      'Only one offers it.',
      'First learn both, then move.',
      'Islands have an end date.'
    ],
    figures: [
      {
        id: 'drawers', viewBox: '0 0 360 180', title: 'Two copies, two drawers',
        desc: 'react-dom fills drawer of copy A; part uses copy B with empty drawer.',
        caption: 'The renderer only knows copy A. The hook of the part looks into copy B.',
        svg: `${B(4, 62, 88, 56, 'f-grey', 'react-dom')}${A('M94 82 L124 52')}${B(128, 12, 110, 62, 'f-green', 'react A', 'drawer: full')}${B(128, 106, 110, 62, 'f-red', 'react B', 'drawer: empty')}${A('M268 40 H242')}${A('M268 136 H242')}${B(272, 14, 82, 54, 'f-blue', 'shell')}${B(272, 110, 82, 54, 'f-blue', 'part')}`
      }
    ],
    steppers: [
      {
        id: 'wave', viewBox: '0 0 360 140', title: 'From 18 to 19',
        desc: 'All 18; parts learn both; shell 19; parts drop 18.',
        svg: frames([['18', ['18', '18', '18'], 'Everybody has 18.'], ['18', ['18 + 19', '18', '18'], 'The first part can do both. Nothing changes for visitors.'], ['18', ['18 + 19', '18 + 19', '18 + 19'], 'All can do both, each in its own time.'], ['19', ['18 + 19', '18 + 19', '18 + 19'], 'The shell moves alone. No part has to release today.'], ['19', ['19', '19', '19'], 'Afterwards each one drops 18.']].map(([s, p, t]) => [t, `${B(110, 6, 140, 50, s === '19' ? 'f-green' : 'f-yellow', 'shell', s)}${p.map((x, i) => B(8 + i * 118, 78, 108, 50, x === '18' ? 'f-grey' : x === '19' ? 'f-green' : 'f-blue', 'part ' + (i + 1), x)).join('')}`]))
      }
    ],
    demos: [
      {
        title: 'Who offers what?',
        intro: 'The shell has 19.2.0. Choose what the basket part offers.',
        markup: `<div class="demo-controls"><label>basket: react <select class="wo-r"><option value="">offers none</option><option>19.1.0</option><option>19.2.0</option><option>19.2.1</option></select></label><label>basket: react-dom <select class="wo-d"><option value="">offers none</option><option>19.1.0</option><option>19.2.0</option><option>19.2.1</option></select></label></div><div class="demo-stage"><p>react: <b class="wo-1"></b></p><p>react-dom: <b class="wo-2"></b></p></div><p class="demo-readout wo-o" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const pick = v => v && v > '19.2.0' ? [v, 'basket'] : ['19.2.0', 'shell'];
          function draw() { const a = pick($('.wo-r').value), b = pick($('.wo-d').value); G.put($('.wo-1'), a[0] + ' from the ' + a[1]); G.put($('.wo-2'), b[0] + ' from the ' + b[1]); G.put($('.wo-o'), a[0] !== b[0] ? 'Both must be equal. React 19 refuses, and the page is empty.' : a[1] === 'basket' ? 'It works, but a small part has just changed React for the whole page.' : 'The shell decides. That is how it should be.'); }
          root.addEventListener('change', draw); draw();
        },
        read: 'With "offers none" in both, nothing can go wrong. That is `import: false`.'
      },
      {
        title: 'Must it exist only once?',
        intro: 'Decide for each package.',
        markup: `<div class="demo-stage"><b class="on-q"></b></div><div class="demo-controls"><button type="button" data-a="1">Share it</button><button type="button" data-a="0">Each brings its own</button><button type="button" class="on-n">Next</button></div><p class="demo-readout on-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['react', 1, 'Hooks need the same copy as the renderer.'], ['react-dom', 1, 'It must match react exactly.'], ['lodash', 0, 'It has no memory. Twice only costs a few kilobytes.'], ['the router of the page', 1, 'If all parts read the same address through its context.'], ['zod', 0, 'It checks data and remembers nothing.'], ['a date library', 0, 'Sharing would only mean that all have to update together.']]; let at = 0;
          const draw = () => { G.put($('.on-q'), Q[at][0]); G.put($('.on-r'), 'Case ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.on-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'Share it. ' : 'Not necessary. ')) + w); });
          $('.on-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The question is always: does it have a memory that several parts use together?'
      }
    ],
    prereqs: [['mfe-remote-entry-contracts', 'how a part gets into the page'], ['mfe-fault-isolation-degradation', 'what happens if a part breaks'], ['rules-of-hooks', 'how hooks are found and counted']],
    related: ['mfe-remote-entry-contracts', 'mfe-fault-isolation-degradation', 'mfe-design-system-distribution', 'mfe-ssr-versions-hydration-cache', 'rules-of-hooks'],
    staff: [
      'One team owns the shared versions.',
      'Every night, test the live parts with the next React.',
      'Share only what must exist once.',
      'Parts are built against the version that is live.'
    ],
    sources: [
      ['React: Rules of Hooks, duplicate React', 'https://react.dev/warnings/invalid-hook-call-warning'],
      ['React: version mismatch', 'https://react.dev/warnings/version-mismatch'],
      ['React 19 upgrade guide', 'https://react.dev/blog/2024/04/25/react-19-upgrade-guide'],
      ['webpack: ModuleFederationPlugin, sharing hints', 'https://webpack.js.org/plugins/module-federation-plugin/'],
      ['webpack: Module Federation concepts', 'https://webpack.js.org/concepts/module-federation/'],
      ['React: createRoot', 'https://react.dev/reference/react-dom/client/createRoot'],
      ['MDN: import maps', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap']
    ],
    portal: {
      good: ['Hooks need the **same copy** of `react` as the renderer, the same version is not enough. `singleton` takes the highest version that anybody offers, separately per package. So only the shell offers React, and the parts use `import: false`, for `react` and `react-dom` together.', 'A large update: all parts learn both versions and prove it, then the shell moves alone, first for one percent. Anyone who cannot come along becomes an island with `mount`, `update`, `unmount`, its own React and an end date. Context does not cross.'],
      code: { lang: 'js', tags: ['module federation', 'react', 'singleton', 'upgrade'], src: "const packages = ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime'];\nconst all = settings => Object.fromEntries(packages.map(name => [name, settings]));\n\n// shell: the only one that offers React\nconst forShell = version => all({ singleton: true, version, requiredVersion: version, eager: true });\n// parts: take it, never offer it\nconst forPart = range => all({ singleton: true, import: false, requiredVersion: range });\n\n// a part that cannot come along: own React, own root\nexport function mount(box, props) {\n  const root = createRoot(box);\n  const update = next => root.render(<Orders {...next} />);\n  update(props);\n  return { update, unmount: () => root.unmount() };\n}" }
    }
  });
})();
