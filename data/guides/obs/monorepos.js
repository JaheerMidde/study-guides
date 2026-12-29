(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('monorepos', {
    schema: 3,
    id: 'monorepos',
    track: 'obs',
    order: 6,
    level: 'Hard',
    title: 'Monorepos: workspaces, task graphs, remote caching and keeping boundaries clean',
    concepts: ['monorepo', 'tooling', 'architecture', 'ci'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain when several projects belong in one repository, and how a tool avoids building everything each time.',
    ask: ['When is a **monorepo** worth it, and when is it not?', 'Why is a second build finished in a second?', 'What must be in the key of a cache, and what happens if something is missing?', 'How do you stop everything from depending on everything?'],
    plain: 'You have a shop, an admin page, and a package with buttons that both use. In three repositories, a new button means: change it, publish a new version, update it in the shop, update it in the admin page. If all three are in **one** repository, it is one change. That is called a monorepo. But then a new question appears: does every small change now build and test everything? This guide shows how tools avoid that, and what can go wrong.',
    start: {
      know: 'You know that a project has a `package.json` with its dependencies, and that a CI runs builds and tests after each push.',
      need: 'A picture in your head: **boxes with arrows**. Each project is a box. An arrow means "uses". From this picture alone, a tool can work out the order, and what a change affects.'
    },
    words: [
      ['Monorepo', 'Several projects in one repository.'], ['Package', 'One of these projects, with its own `package.json`.'], ['Workspace', 'A feature of npm or pnpm that links the packages with each other.'], ['Graph', 'The boxes with arrows: who uses whom.'], ['Task', 'Something one can run for a package: build, test, lint.'], ['Cache key', 'A short value made from everything that influences a result.'], ['Hit', 'The key is known, so the stored result is used.'], ['Remote cache', 'A store for results that is shared by all computers.'], ['Affected', 'Changed, or using something that has changed.'], ['Strict mode', 'A task sees only the environment variables that were named.'], ['CODEOWNERS', 'A file that says who has to agree to changes in which folder.'],
      ['turbo prune', 'Cuts out of the repository only what one app needs.'],
      ['Project references', 'TypeScript checks package after package and remembers the finished ones.']
    ],
    big: [
      { figure: 'graph' },
      { ordered: ['Is it worth it?', 'Link the packages: workspaces.', 'The graph gives the order.', 'Remember instead of calculating: the cache.', 'The wrong hit.', 'Walls between the packages.'] }
    ],
    lesson: [
      {
        title: 'Is it worth it?',
        body: [
          { word: ['Monorepo', 'One repository for several projects. It does not mean **one program**: shop and admin page are still built and released separately.'] },
          { word: ['Package', 'Each project is a folder with its own `package.json`, for example `apps/shop`, `apps/admin` and `packages/ui`.'] },
          { table: { title: 'What speaks for it, and what against', head: ['For', 'Against'], rows: [
            ['a change to `ui` and to all its users is **one** step, tested together', 'the CI needs a tool, otherwise it becomes slow'],
            ['no versions to publish and to update', 'access rights for single folders are difficult'],
            ['the same tools and rules for everybody', 'someone has to look after it']
          ] } },
          'So the question to decide by is: **how often do changes touch several parts at once?** Look at the last 50 changes. If it is often, a monorepo saves a lot. If the projects only share a logo, separate repositories are simpler.',
          { think: { q: '"Google has a monorepo, so we should have one." What do you answer?', a: 'Large companies also have large teams for the tools around it. What counts is whether **our** changes often belong together.' } }
        ]
      },
      {
        title: 'Link the packages',
        body: [
          { word: ['Workspace', 'With this, npm or pnpm knows that several packages live in the repository. A dependency is then not downloaded, but linked to the folder next door.'] },
          { code: { label: 'apps/shop/package.json', lang: 'json', src: "{\n  \"name\": \"shop\",\n  \"dependencies\": {\n    \"ui\": \"workspace:*\",\n    \"react\": \"19.2.0\"\n  }\n}" } },
          { lines: { title: 'What it means', lang: 'json', rows: [
            ['"ui": "workspace:*"', 'Take the package `ui` from this repository, always in its present state. This way of writing is from pnpm.'],
            ['"react": "19.2.0"', 'This one comes from the internet, as usual.']
          ] } },
          'In the shop you write `import { Button } from \'ui\'`, exactly as with any other package. If you change the button, the shop sees it at once. Nothing has to be published.',
          'There is **one** lockfile for the whole repository. So everybody has the same versions, and a security update is done in one place.',
          { think: { q: 'The shop uses `zod`, but it is only listed in the `package.json` of `ui`. It works by chance. Is this a problem?', a: 'Yes. As soon as `ui` does not need `zod` any more, the shop breaks. Each package has to name what it uses. pnpm is strict here and reports it.' } }
        ]
      },
      {
        title: 'The graph gives the order',
        body: [
          { word: ['Graph', 'From all the `package.json` files, the tool draws the picture with the arrows: `shop` uses `ui`, `ui` uses `utils`.'] },
          { word: ['Task', 'If you want to build the shop, `ui` has to be ready first, and before that `utils`. What does not depend on each other can run at the same time.'] },
          { play: { id: 'order', title: 'Try it: work out the order', js: "const uses = {\n  shop: ['ui', 'api'],\n  admin: ['ui'],\n  ui: ['utils'],\n  api: ['utils'],\n  utils: [],\n};\nfunction order(uses) {\n  const done = new Set(), groups = [];\n  while (done.size < Object.keys(uses).length) {\n    const ready = Object.keys(uses).filter(p => !done.has(p) && uses[p].every(d => done.has(d)));\n    if (!ready.length) throw new Error('a circle!');\n    ready.forEach(p => done.add(p));\n    groups.push(ready);\n  }\n  return groups;\n}\norder(uses).forEach((g, i) => console.log(i + 1, 'at the same time:', g.join(', ')));", task: 'Let `utils` use `shop`. What happens, and why is there no way out?' } },
          { word: ['Affected', 'The same picture answers a second question: if `ui` changes, whom does it concern? `ui` itself, and everybody who uses it, directly or indirectly. Follow the arrows **backwards**.'] },
          { play: { id: 'affected', title: 'Try it: who is affected?', js: "const uses = { shop: ['ui', 'api'], admin: ['ui'], ui: ['utils'], api: ['utils'], utils: [] };\nfunction affected(changed) {\n  const hit = new Set([changed]);\n  let before;\n  do {\n    before = hit.size;\n    for (const p in uses) if (uses[p].some(d => hit.has(d))) hit.add(p);\n  } while (hit.size > before);\n  return [...hit];\n}\nfor (const p of ['admin', 'ui', 'utils']) console.log(p, 'changed ->', affected(p).join(', '));", task: 'Which package should change as rarely as possible? How do you see it?' } },
          { think: { q: 'After a change to `admin`, does CI have to test the shop?', a: 'No. Nothing in the shop uses `admin`. This is how even a large repository stays quick.' } }
        ]
      },
      {
        title: 'Remember instead of calculating',
        body: [
          'A build with the same input has the same output. So why calculate it twice? A task runner such as Turborepo or Nx stores the result.',
          { word: ['Cache key', 'To know whether the input is "the same", it makes a short value from everything that influences the result:'] },
          { list: ['the files of the package', 'the keys of the packages that it uses', 'the lockfile', 'the command, such as `vite build`', 'the environment variables that you name'] },
          { word: ['Hit', 'If this key is already known, the tool takes the stored files and prints the stored output. The build does not run at all.'] },
          { stepper: 'cache' },
          { play: { id: 'key', title: 'Try it: a small task runner', js: "const hash = s => { let h = 5381; for (const c of s) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h.toString(16).slice(0, 6); };   // a toy, not a real one\nconst repo = {\n  utils: { files: 'add()', uses: [] },\n  ui:    { files: 'Button', uses: ['utils'] },\n  shop:  { files: 'Shop', uses: ['ui'] },\n  admin: { files: 'Admin', uses: ['ui'] },\n};\nconst store = new Set();\nconst key = p => hash('vite build|' + repo[p].files + '|' + repo[p].uses.map(key).join());\nfunction buildAll() {\n  for (const p of Object.keys(repo)) {\n    const k = key(p);\n    console.log(p.padEnd(6), k, store.has(k) ? 'from the store' : 'BUILD');\n    store.add(k);\n  }\n  console.log('---');\n}\nbuildAll();\nbuildAll();\nrepo.admin.files = 'Admin, new title';\nbuildAll();\nrepo.utils.files = 'add(), sub()';\nbuildAll();", task: 'Why is everything built again at the end, although only `utils` has changed?' } },
          { word: ['Remote cache', 'This store can also be shared. If CI has built `ui` already, your laptop just fetches the result.'] },
          { think: { q: 'A test sometimes fails, but by chance it was green. What does the cache do?', a: 'It stores "green", and the test does not run again until something changes. So the unreliable test is only hidden. It still has to be repaired.' } }
        ]
      },
      {
        title: 'TypeScript in many packages',
        body: [
          'The repository has 40 packages. In the editor, "Go to definition" takes five seconds, and `tsc` checks everything again each time. How does TypeScript learn the packages?',
          { word: ['Project references', 'Each package has its own `tsconfig.json` and says on which others it depends. Then TypeScript checks one after the other, and remembers what is finished.'] },
          { code: { label: 'packages/ui/tsconfig.json', lang: 'json', src: "{\n  \"compilerOptions\": { \"composite\": true, \"declaration\": true, \"outDir\": \"dist\" },\n  \"references\": [{ \"path\": \"../utils\" }]\n}", notes: ['`composite` is the condition: "This package can be checked by itself." `declaration` makes `.d.ts` files, which only contain the types.'] } },
          'With `tsc --build` it looks for the order itself. If nothing in `utils` has changed, it is not checked again. And for `shop` it is enough to read the small `.d.ts` files of `ui`, and not all the source code.',
          { table: { title: 'Three ways to share types', head: ['Way', 'Good', 'Not so good'], rows: [
            ['the source code directly: `"exports": "./src/index.ts"`', 'nothing to build, changes are visible at once', 'the app checks everything again, slow in very large repositories'],
            ['`.d.ts` files with references', 'quick, clear borders', 'the references have to be kept in step with `package.json`'],
            ['`.d.ts` files, and Turborepo builds them', 'one order for everything', 'after a change `ui` must first be built']
          ] } },
          'For up to about twenty packages the first way is usually the most pleasant one. Only when the editor becomes slow, references are worth it.',
          { think: { q: 'The references say something else than `package.json`. What happens?', a: 'TypeScript then checks in the wrong order or does not see a change. So let a tool keep both in step, or have CI compare them.' } }
        ]
      },
      {
        title: 'A small container for one app',
        body: [
          'The shop should go into a Docker image. The simple way is `COPY . .`. This copies **all** 40 packages. The image becomes huge. And worse: Docker remembers each step, but only if its files are the same. If anybody changes anything in any package, everything is installed again.',
          { word: ['turbo prune', '`turbo prune shop --docker` makes a folder `out` with only the packages that `shop` needs, and a shortened lockfile. It even divides it into two parts.'] },
          { lines: { title: 'Dockerfile', lang: 'dockerfile', rows: [
            ['FROM node:24-slim AS cut', 'First stage: only cut.'],
            ['COPY . .', 'Here everything goes in once. This stage does not end up in the result.'],
            ['RUN npx turbo prune shop --docker', 'Makes `out/json` (only the `package.json` files) and `out/full` (the source code).'],
            ['FROM node:24-slim AS build', 'Second stage: build.'],
            ['COPY --from=cut /out/json/ .', 'First **only** the package files.'],
            ['RUN corepack enable && pnpm install --frozen-lockfile', 'Docker remembers this step as long as no `package.json` changes.'],
            ['COPY --from=cut /out/full/ .', 'Only now the source code. It changes with each commit.'],
            ['RUN pnpm turbo build --filter=shop', 'Build only the shop.']
          ] } },
          { play: { id: 'prune', title: 'Try it: what does an app need?', task: 'Prune for `admin`. Which package is in both images?', js: "const uses = { shop: ['ui', 'cart'], admin: ['ui', 'charts'], ui: ['utils'], cart: ['utils'], charts: [], utils: [], docs: ['ui'] };\nfunction prune(app) {\n  const need = new Set(), todo = [app];\n  while (todo.length) {\n    const name = todo.pop();\n    if (need.has(name)) continue;                          // already seen\n    need.add(name);\n    todo.push(...uses[name]);\n  }\n  return [...need].sort();\n}\nconsole.log('shop needs:', prune('shop').join(', '));\nconsole.log('left out:  ', Object.keys(uses).filter(n => !prune('shop').includes(n)).join(', '));" } },
          "The gain is twofold: the image is small, and a change in `charts` no longer makes the shop's image new.",
          'The trick with the two parts works without a monorepo too: first copy `package.json` and the lockfile, install, then copy the source code. So a changed line of text does not lead to a new installation.',
          { think: { q: 'Why is the finished image even smaller if one adds a third stage?', a: 'The build stage contains compilers and test tools. In the third stage you copy only the finished files and what is needed for running.' } }
        ]
      },
      {
        title: 'The wrong hit',
        body: [
          'The danger of this idea: if something that influences the result is **missing from the key**, the tool believes that nothing has changed. It delivers an old, wrong result, quickly and in green.',
          'The classic example is an environment variable. The address of the payment service is written into the page while building. On the test system it is another one than on the live system.',
          { demo: 0 },
          { word: ['Strict mode', 'Against this helps: a task gets to see only those variables that you have named. If one is missing from the list, the build sees `undefined` and fails visibly. That is much better than a wrong hit.'] },
          { lines: { title: 'turbo.json', lang: 'json', rows: [
            ['"build": {', 'For the task `build`:'],
            ['  "dependsOn": ["^build"],', '`^` means: first the build of all packages that this one uses.'],
            ['  "outputs": ["dist/**"],', 'These files are stored.'],
            ['  "env": ["PAY_URL"]', 'This variable belongs in the key.'],
            ['}', 'The end of `"build":`.']
          ] } },
          'And the shared store needs protection. If every laptop can write into it, a wrong or manipulated result can reach the live site. So: everybody may read, but **only CI on the main branch writes**.',
          { think: { q: 'What do you look at first if the live site shows the test address, although the build was green?', a: 'Whether the build ran at all or came from the store. If it came from the store: which variable is missing from the key?' } }
        ]
      },
      {
        title: 'Walls between the packages',
        body: [
          'In one repository it is very easy to import anything from anywhere. After a year, everything depends on everything, and then every change affects everything. So set up rules on the first day:',
          { ordered: ['**One door per package.** With `exports` in the `package.json` only certain files can be reached from outside. What is inside may change at any time.', '**Apps never import apps.** What two apps share becomes a package.', '**Packages never import apps.** The arrows only point downwards.', '**No package called `shared` for everything.** Cut by subject: `ui`, `dates`, `api`.'] },
          { play: { id: 'walls', title: 'Try it: check the rules', js: "const uses = {\n  'apps/shop': ['packages/ui', 'apps/admin'],\n  'apps/admin': ['packages/ui'],\n  'packages/ui': ['packages/utils', 'apps/shop'],\n  'packages/utils': [],\n};\nfor (const [from, list] of Object.entries(uses))\n  for (const to of list)\n    if (to.startsWith('apps/')) console.log('not allowed:', from, '->', to);", task: 'Which two arrows have to go? What would you do with the code that is needed there?' } },
          { word: ['CODEOWNERS', 'And each folder has an owner. The file says who has to look at a change: `/packages/ui/ @design-system`. Otherwise everybody changes the button, and nobody feels responsible.'] },
          { demo: 1 },
          { think: { q: 'Why is one large package `shared` so expensive?', a: 'Because everybody uses it. Each small change in it affects every app, so everything is built and tested again. The cache then hardly helps any more.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Which tool?', body: [
        'With a handful of packages, pnpm alone is enough: it links, keeps to the order, and `--filter "...[origin/main]"` takes only what is affected. For a cache you need a runner. Turborepo is small and does mainly this. Nx can do more, such as rules for walls and generators, and wants more say in return.'
      ] },
      { title: 'Releasing separately', body: [
        'One repository does not mean one release. Each app goes live by itself. The graph says which ones are affected, and only these are released.'
      ] },
      { title: 'Packages for others', body: [
        'If someone outside the repository uses `ui` too, it does need versions. A tool such as Changesets collects a short note with each change, and makes the version number and the list of changes from them.'
      ] },
      { title: 'Not everybody may see everything', body: [
        'Anyone who can read the repository can read all of it. If a partner may see only one app, this app needs a repository of its own. A folder with rights of its own does not exist in Git.'
      ] }
    ],
    walk: [
      'The heart of a task runner, in a few lines: order, affected, and the key.',
      { code: { label: 'graph.js', lang: 'js', src: "// packages: { name: { uses: ['ui'], files: '...', env: ['PAY_URL'] } }\nexport function order(packages) {\n  const done = new Set(), groups = [];\n  const left = new Set(Object.keys(packages));\n  while (left.size) {\n    const ready = [...left].filter(p => packages[p].uses.every(d => done.has(d)));\n    if (!ready.length) throw new Error(`a circle: ${[...left].join(', ')}`);\n    for (const p of ready) { done.add(p); left.delete(p); }\n    groups.push(ready);                           // these can run at the same time\n  }\n  return groups;\n}\n\nexport function affected(packages, changed) {\n  const hit = new Set(changed);\n  for (const group of order(packages))            // in this order one pass is enough\n    for (const p of group) if (packages[p].uses.some(d => hit.has(d))) hit.add(p);\n  return hit;\n}" } },
      { code: { label: 'cache.js', lang: 'js', src: "import { createHash } from 'node:crypto';\nimport { order } from './graph.js';\n\nexport function keys(packages, { command, lockfile, env }) {\n  const result = {};\n  for (const p of order(packages).flat()) {\n    const { files, uses, env: names = [] } = packages[p];\n    const input = JSON.stringify([\n      command, lockfile, files,\n      [...names].sort().map(n => [n, env[n] ?? null]),     // only the named variables\n      [...uses].sort().map(d => [d, result[d]])            // the keys of the packages it uses\n    ]);\n    result[p] = createHash('sha256').update(input).digest('hex').slice(0, 12);\n  }\n  return result;\n}\n\n// store: { get(key), set(key, value) }   build(name, env) -> result\nexport async function run(packages, options, store, build) {\n  const all = keys(packages, options), log = {};\n  for (const group of order(packages)) {\n    await Promise.all(group.map(async p => {\n      if (await store.get(all[p]) !== undefined) { log[p] = 'hit'; return; }\n      const names = packages[p].env ?? [];\n      const seen = Object.fromEntries(names.map(n => [n, options.env[n]]));   // strict: nothing else\n      const result = await build(p, seen);\n      if (options.mayWrite) await store.set(all[p], result);                 // only CI on the main branch\n      log[p] = 'built';\n    }));\n  }\n  return log;\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['[d, result[d]]', 'If `utils` changes, the key of `ui` changes too, and so on upwards.'],
        ['env[n] ?? null', 'A missing variable also belongs in the key.'],
        ['seen', 'The build does not get the other variables at all. So it cannot use one by accident.'],
        ['options.mayWrite', 'Reading for everybody, writing only for CI.']
      ] } }
    ],
    mistakes: [
      { wrong: 'A monorepo because large companies have one.', right: 'Count how often changes touch several parts.' },
      { wrong: 'A variable that the build uses is not named.', right: 'Name it, and leave strict mode on.' },
      { wrong: 'A package called `shared` for everything.', right: 'Cut by subject. Otherwise each change affects everybody.' },
      { wrong: 'Importing files from the inside of a package.', right: 'One door with `exports`.' },
      { wrong: 'Every laptop writes into the shared store.', right: 'Only CI on the main branch.' },
      { wrong: 'Releasing everything together.', right: 'Each app by itself. The graph says which ones are affected.' },
      { wrong: '`COPY . .` before `install` in the Dockerfile.', right: 'Then each changed line leads to a new installation. First the package files, then install, then the source code.' }
    ],
    say: [
      'I choose a monorepo if the apps share code and often change together. Then a change to a button and to its users is one step, tested together. If they share almost nothing, separate repositories are simpler.',
      'Workspaces link the packages. From the `package.json` files comes a graph. It gives the order of the builds, and it says what a change affects.',
      'For each task there is a key made from its files, the keys of the packages it uses, the lockfile, the command and the named variables. If the key is known, the stored result is used.',
      'The danger is the wrong hit, if a variable is missing from the key. So strict mode, and only CI on the main branch writes into the shared store. And walls from the first day, otherwise everything soon depends on everything.'
    ],
    follow: [
      ['How do you move three repositories into one?', 'One after the other. Git can bring along the history with `git subtree` or `filter-repo`. First link only the packages, then share tools, and only at the end add a cache.'],
      ['How large may it become?', 'For normal teams, Git copes well for a long time. If fetching becomes slow, Git can fetch only a part (`--filter=blob:none`, sparse checkout).'],
      ['How do you prevent CI from taking longer and longer?', 'Run only what is affected, use the cache, and look at which package affects many others. That one is split or kept stable.'],
      ['Do all packages need the same version of React?', 'Apps can differ for a time. But a shared `ui` should name React as a `peerDependency`, so that each app brings exactly one.'],
      ['How do you build a small Docker image out of a monorepo?', '`turbo prune` cuts out only the packages that the app needs. First I copy the package files and install, then the source code, so that Docker can remember the installation.'],
      ['What are project references good for?', 'TypeScript checks package by package with `tsc --build`, skips what has not changed, and only reads the small type files of the others.']
    ],
    quiz: [
      ['Does a monorepo mean one release for everything?', 'No. Each app is released by itself.'],
      ['What does the graph tell you?', 'The order of the builds, and what a change affects.'],
      ['What belongs in the key?', 'Files, keys of the used packages, lockfile, command, and named variables.'],
      ['What is a wrong hit?', 'The store delivers an old result, because something was missing from the key.'],
      ['Who may write into the shared store?', 'Only CI on the main branch.'],
      ['May an app import another app?', 'No. What they share becomes a package.'],
      ['Why are the package files copied before the source code?', 'They change rarely. So Docker can keep the slow step "install".']
    ],
    takeaways: [
      'Worth it if parts change together.',
      'Boxes and arrows give the order.',
      'Same key, same result.',
      'What is missing from the key is a wrong hit.',
      'Walls from the first day.'
    ],
    figures: [
      {
        id: 'graph', viewBox: '0 0 360 200', title: 'Who uses whom?',
        desc: 'shop and admin use ui, shop uses api, both use utils.',
        caption: 'The arrows mean "uses". You build from the bottom to the top, and a change spreads in the same direction.',
        svg: `${B(40, 8, 110, 42, 'f-green', 'shop')}${B(210, 8, 110, 42, 'f-green', 'admin')}${B(8, 80, 110, 42, 'f-blue', 'api')}${B(170, 80, 110, 42, 'f-blue', 'ui')}${B(90, 152, 120, 42, 'f-yellow', 'utils')}${A('M82 54 L66 76')}${A('M118 54 L196 76')}${A('M258 54 L234 76')}${A('M76 126 L122 148')}${A('M214 126 L172 148')}`
      }
    ],
    steppers: [
      {
        id: 'cache', viewBox: '0 0 360 170', title: 'Same key, same result',
        desc: 'Input, key and store.',
        svg: frames([
          ['The first build. The key is new, so the build runs, and the result is stored.', 'k1', 'build runs', 'f-yellow', 'k1: result'],
          ['Again, without a change. The key is the same. The result comes from the store.', 'k1', 'from store', 'f-green', 'k1: result'],
          ['One line is changed. That gives another key, so the build runs.', 'k2', 'build runs', 'f-yellow', 'k1 and k2'],
          ['The change is taken back. The old key is there again, and so is its result.', 'k1', 'from store', 'f-green', 'k1 and k2']
        ].map(([t, k, what, c, st]) => [t, B(4, 20, 110, 50, 'f-blue', 'files', 'lockfile, env') + A('M118 45 H138') + B(142, 20, 76, 50, 'f-grey', k, 'the key') + A('M222 45 H238') + B(242, 20, 114, 50, c, what) + B(100, 108, 160, 48, 'f-grey', st, 'the store')]))
      }
    ],
    demos: [
      {
        title: 'A wrong hit',
        intro: 'The page gets the payment address while building. Build for test, then for live.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="mr-n"> PAY_URL is named in the key</label><button type="button" data-e="test">Build for test</button><button type="button" data-e="live">Build for live</button><button type="button" class="mr-x">Empty the store</button></div><div class="demo-stage"><b class="mr-p"></b></div><p class="demo-readout mr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let store = {};
          const clear = () => { store = {}; G.put($('.mr-p'), 'Nothing built yet'); G.put($('.mr-r'), 'The store is empty.'); };
          for (const b of root.querySelectorAll('[data-e]')) b.addEventListener('click', () => { const e = b.dataset.e, k = 'files' + ($('.mr-n').checked ? '+' + e : ''), hit = k in store; if (!hit) store[k] = 'pay.' + e; const got = store[k]; G.put($('.mr-p'), 'The page pays at: ' + got); G.put($('.mr-r'), (hit ? 'From the store, in 0.1 seconds. ' : 'Built, in 40 seconds. ') + (got === 'pay.' + e ? 'The address is right.' : 'WRONG address for ' + e + '. Everything is green all the same.')); });
          $('.mr-x').addEventListener('click', clear); $('.mr-n').addEventListener('change', clear); clear();
        },
        read: 'The cache did nothing wrong. It was only told too little.'
      },
      {
        title: 'How far does a change reach?',
        intro: 'Compare one large shared package with several small ones.',
        markup: `<div class="demo-controls"><label>Cut <select class="ms-w"><option value="0">one package: shared</option><option value="1">by subject: ui, dates, api</option></select></label><label>Changed <select class="ms-c"><option value="ui">a button</option><option value="dates">a date format</option><option value="api">a request</option></select></label></div><div class="demo-stage"><ul class="ms-l"></ul></div><p class="demo-readout ms-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), U = { shop: ['ui', 'api', 'dates'], admin: ['ui', 'api'], blog: ['ui'], calendar: ['ui', 'dates'], jobs: ['api'] };
          const draw = () => { const one = $('.ms-w').value === '0', c = $('.ms-c').value; let n = 0; $('.ms-l').replaceChildren(...Object.keys(U).map(a => { const hit = one || U[a].includes(c); n += hit; const li = document.createElement('li'); li.textContent = a + ': ' + (hit ? 'build and test again' : 'nothing to do'); if (hit) li.style.fontWeight = 'bold'; return li; })); G.put($('.ms-r'), n + ' of 5 apps are affected.' + (one ? ' The tool only sees: shared has changed.' : '')); };
          $('.ms-w').addEventListener('change', draw); $('.ms-c').addEventListener('change', draw); draw();
        },
        read: 'Small packages by subject are the cheapest way to speed up CI.'
      }
    ],
    prereqs: [['bundlers', 'what a build does'], ['shipping-safely', 'releasing the parts separately']],
    related: ['bundlers', 'shipping-safely', 'gitlab-ci-mfe-pipeline', 'design-system-component-library', 'mfe-design-system-distribution'],
    staff: [
      'Every month: how many packages does an average change affect?',
      'Anyone who writes to the cache writes to the live page.',
      'Once a night, everything without the cache.',
      'Exceptions only with a date.'
    ],
    sources: [
      ['Turborepo: Caching', 'https://turborepo.dev/docs/crafting-your-repository/caching'],
      ['Turborepo: Using environment variables', 'https://turborepo.dev/docs/crafting-your-repository/using-environment-variables'],
      ['Turborepo: Configuring turbo.json', 'https://turborepo.dev/docs/reference/configuration'],
      ['pnpm: Workspaces', 'https://pnpm.io/workspaces'],
      ['Nx: Enforce module boundaries', 'https://nx.dev/docs/features/enforce-module-boundaries'],
      ['Node.js: Packages, exports', 'https://nodejs.org/api/packages.html'],
      ['GitHub: About code owners', 'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners']
    ],
    portal: {
      good: ['Worth it if parts **change together**: one change instead of release, update, wait. Workspaces link (`workspace:*`), the **graph** gives the order and what is affected, the **key** (own files, keys of the used packages, lockfile, command, named variables) decides what does not run. If a variable is missing from the key, test and live are the same, and the store delivers the wrong address in green: name it, strict mode, only CI on main writes.', '**Walls** from the first day: one door (`exports`), apps never import apps, packages never import apps, owners in CODEOWNERS, no large `shared` (then every change affects everybody). Each app is released by itself. Costs: someone has to look after it, and rights for single folders do not exist in Git.'],
      code: { lang: 'js', tags: ['monorepo', 'cache', 'graph', 'ci'], src: "// Who is ready? Groups run at the same time.\nfunction order(packages) {\n  const done = new Set(), groups = [], left = new Set(Object.keys(packages));\n  while (left.size) {\n    const ready = [...left].filter(p => packages[p].uses.every(d => done.has(d)));\n    if (!ready.length) throw new Error(`a circle: ${[...left].join(', ')}`);\n    ready.forEach(p => { done.add(p); left.delete(p); });\n    groups.push(ready);\n  }\n  return groups;\n}\n\n// Changed, and everybody who uses it, directly or indirectly\nfunction affected(packages, changed) {\n  const hit = new Set(changed);\n  for (const g of order(packages)) for (const p of g) if (packages[p].uses.some(d => hit.has(d))) hit.add(p);\n  return hit;\n}\n\n// The key: command + lockfile + own files + named variables + keys of the used packages.\n// Something missing here = a wrong hit: quick, green and wrong.\n\n// turbo.json\n// { \"tasks\": { \"build\": { \"dependsOn\": [\"^build\"], \"outputs\": [\"dist/**\"], \"env\": [\"PAY_URL\"] } } }" }
    }
  });
})();
