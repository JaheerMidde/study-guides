(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: three rows of packages; st: colour per package; a line and a verdict below.
  const NODES = [['web', 250, 16], ['office', 430, 16], ['foyer', 590, 16], ['seats', 340, 84], ['ui', 250, 152], ['dates', 500, 152]];
  const EDGES = [['M284 84 V50', 0], ['M284 152 V50', 0], ['M370 84 L330 50', 0], ['M420 84 L450 50', 0], ['M320 152 L360 118', 0], ['M520 152 L440 118', 0], ['M570 152 L628 50', 0]];
  const fr = (st, words, line, k = 'd-dim') => `${EDGES.slice(1).map(([p]) => A(p)).join('')}${NODES.map(([n, x, y]) => B(x, y, 104, 34, { g: 'f-green', r: 'f-red', b: 'f-blue', y: 'f-yellow', o: 'f-orange' }[(st[n] ?? '')] ?? 'f-grey', [n, M])).join('')}${words.map((w, i) => T(14, 34 + i * 20, w, 'd-small')).join('')}${T(360, 214, line, k + ' d-small d-mid')}`;

  registerGuide('monorepos', {
    schema: 2,
    id: 'monorepos', track: 'obs', order: 6, level: 'Hard',
    title: 'Monorepos: workspaces, task graphs, remote caching and keeping boundaries clean',
    concepts: ['monorepo', 'tooling', 'architecture', 'ci'],
    verified: '2026-12-26',
    goal: 'The theatre in Tarnwick has three programs: ticket sales on the web, the box office, and the screens in the foyer. They were in four repositories, and renaming one property of a button took nine days. Now everything is in one house, and that takes an afternoon. But one Friday the build of the ticket page is finished after one second, and for 50 minutes the theatre sells tickets into its own trial system. By the end of this guide you will be able to say when one repository is worth it, how the speed comes about, why exactly this speed can be dangerous, and how to stop the rooms from growing into each other.',
    question: ['How would you organise several apps and shared packages in one repository, so that builds stay fast and the parts stay separate?'],
    ask: [
      'When is a **monorepo** worth it, and when is it not?',
      'Why is a second build finished in a second?',
      'What must be in the key of a cache, and what happens if something is missing?',
      'How do you stop everything from depending on everything?'
    ],
    plain: 'Several programs share parts. If each has its own repository, a change to a part has to travel from one to the next. If all of them are together, it is one step. But then every change could rebuild everything, and everybody can reach everywhere. How do you keep the advantage without the two disadvantages?',
    expects: [
      'That you name the reason: things that **change together**.',
      'That you explain graph and key, and not only names of tools.',
      'That you know the wrong cache hit, and what it does.',
      'That you set up walls: a public door, a direction, owners.',
      'That you name the costs honestly.'
    ],
    words: [
      ['Monorepo', 'One repository with several programs and packages. It says nothing about how they are released.'],
      ['Package', 'A folder with its own package.json, such as ui or web.'],
      ['Workspace', 'The packages in one repository which the package manager links with each other.'],
      ['Graph', 'The map of who uses whom.'],
      ['Task', 'Something that can be run for a package: build, test, lint.'],
      ['Cache key', 'A short number calculated from everything that can change the result.'],
      ['Hit', 'The key is known, so the stored result is taken.'],
      ['Remote cache', 'A store shared by everybody and by CI.'],
      ['Affected', 'What has changed, and everything that uses it, directly or not.'],
      ['Strict mode', 'A task sees only the variables that are named for it.'],
      ['CODEOWNERS', 'A file that says who has to look at which folders.']
    ],
    prereqs: [['bundlers', 'what a build does'], ['gitlab-ci-mfe-pipeline', 'stages and jobs in CI'], ['shipping-safely', 'releasing the parts separately']],
    analogy: {
      title: 'three workshops under one roof',
      paras: [
        'A joiner, a painter and an electrician used to work in three villages. If the joiner made the doors two centimetres narrower, the others heard of it by post. Now they are under one roof. The joiner calls across the hall, everybody adjusts at once, and what one of them has already cut lies on a shelf with a label, so nobody cuts it twice.',
        'But two things have to be right. The **label** must say everything that matters. If it says "door, 80 cm" but not "for outside", somebody will one day hang an indoor door in the rain, very quickly. And there must be **walls** with doors in them. Without walls, the painter takes screws out of the electrician’s drawer. It works well for a year. After that nobody can tidy a drawer any more.'
      ]
    },
    figures: [
      {
        id: 'nine', viewBox: '0 0 720 200', title: 'Renaming a property of the button',
        desc: 'Above, four repositories: ui released, then web, office, foyer updated one after the other over nine days. Below, one repository: one change with everything, one afternoon.',
        caption: 'This is the actual reason for a monorepo. If you never have such changes, you do not need one.',
        svg: `${T(14, 26, 'four repositories', 'd-bold d-small')}${[['ui 4.0', 'Mon', 'f-blue'], ['web', 'Tue', 'f-yellow'], ['office', 'Fri', 'f-yellow'], ['foyer', 'forgotten', 'f-red'], ['foyer', 'day 9', 'f-yellow']].map(([a, b, c], i) => `${B(14 + i * 142, 38, 122, 44, c, [a, M], [b, S])}${i < 4 ? A(`M${136 + i * 142} 60 H${152 + i * 142}`) : ''}`).join('')}${T(14, 122, 'one repository', 'd-bold d-small')}${B(14, 134, 264, 44, 'f-green', ['ui, web, office, foyer', M], ['one change, tested together', S])}${T(300, 160, 'one afternoon', 'd-good d-small')}`
      },
      {
        id: 'key', viewBox: '0 0 720 214', title: 'What the key is made of',
        desc: 'Five things flow into the key of web: own files, keys of the packages it uses, lockfile, command, named variables. Below: the variable that was missing.',
        caption: 'The key of web contains the key of seats, and that one contains the key of ui. This is how a change travels upwards by itself.',
        svg: `${[['own files', 'src, package.json'], ['those it uses', 'their keys'], ['lockfile', 'exact versions'], ['command', 'node build.mjs'], ['variables', 'PAY_URL=...']].map(([a, b], i) => `${B(14 + i * 141, 20, 128, 54, i === 4 ? 'f-red' : 'f-blue', [a, 'd-bold d-small'], [b, S])}${A(`M${78 + i * 141} 74 V104`, i === 4 ? '-bad' : '')}`).join('')}${B(14, 108, 692, 38, 'f-green', ['key of web: 9f2c41d07be3a815', M])}${T(360, 176, 'on the Friday the last arrow was missing:', 'd-bad d-small d-mid')}${T(360, 196, 'trial and live had the same key, and so the same result', 'd-bad d-small d-mid')}`
      },
      {
        id: 'shared', viewBox: '0 0 720 208', title: 'One drawer for everything, or five small ones',
        desc: '24 packages. With one package shared, a change to a date function affects all 25. With five topics, 6 of 29.',
        caption: 'Calculated with `affected` from the example. The folder is not larger or smaller. It is merely divided up.',
        svg: `${T(14, 30, 'one package "shared"', 'd-bold d-small')}<g>${Array.from({ length: 25 }, (_, i) => `<rect class="f-red" x="${200 + (i % 25) * 20}" y="16" width="15" height="22" rx="3"/>`).join('')}</g>${T(200, 62, 'one changed line: all 25 are built', 'd-bad d-small')}${T(14, 112, 'five by topic', 'd-bold d-small')}<g>${Array.from({ length: 25 }, (_, i) => `<rect class="${i < 6 ? 'f-green' : 'f-grey'}" x="${200 + i * 20}" y="98" width="15" height="22" rx="3"/>`).join('')}${Array.from({ length: 4 }, (_, i) => `<rect class="f-grey" x="${200 + i * 20}" y="126" width="15" height="22" rx="3"/>`).join('')}</g>${T(300, 142, 'the same line in "money": 6 of 29', 'd-good d-small')}${T(360, 188, 'names that attract everything: shared, common, utils, helpers', 'd-dim d-small d-mid')}`
      },
      {
        id: 'walls', viewBox: '0 0 720 204', title: 'Which arrows are allowed',
        desc: 'Apps above, packages below. Allowed: from an app down to a package through its door. Forbidden: app to app, package to app, past the door into the inside.',
        caption: 'Tried out with pnpm 10.28 and Node 24: the way past the door and the use of a package that is not listed both fail by themselves.',
        svg: `${B(60, 20, 120, 40, 'f-blue', ['web', M])}${B(300, 20, 120, 40, 'f-blue', ['office', M])}${B(60, 134, 200, 50, 'f-grey', ['ui', M], ['door: exports', S])}${A('M100 60 V130', '-good')}${T(90, 100, 'yes', 'd-good d-small d-end')}${A('M180 40 H296', '-bad')}${T(238, 32, 'no', 'd-bad d-small d-mid')}${A('M250 134 L340 64', '-bad')}${T(316, 104, 'no', 'd-bad d-small')}${T(450, 36, 'app to app: what they share', 'd-small')}${T(450, 54, 'becomes a package', 'd-small')}${T(450, 96, 'package to app: turned round', 'd-small')}${T(450, 142, 'ui/src/button: past the door,', 'd-small')}${T(450, 160, 'Node refuses it', 'd-small')}`
      },
      {
        id: 'who', viewBox: '0 0 720 178', title: 'Who may write on the shelf?',
        desc: 'CI on the main branch reads and writes. CI for a pull request and laptops read only. Below: a bad result on the shelf is used by everybody.',
        caption: 'Everybody who may write to the cache can put something into the live build. Treat it like the key to the server.',
        svg: `${B(14, 24, 200, 52, 'f-green', ['CI, main branch', 'd-bold d-small'], ['reads and writes', S])}${B(14, 100, 200, 52, 'f-grey', ['laptops, pull requests', 'd-bold d-small'], ['only read', S])}${B(330, 52, 180, 72, 'f-yellow', ['shared cache', 'd-bold'], ['key, result', M])}${A('M214 42 L326 74', '-good')}${A('M326 88 L218 62', '-good')}${A('M326 104 L218 124')}${T(530, 82, 'a wrong result here', 'd-bad d-small')}${T(530, 100, 'is taken by everybody', 'd-bad d-small')}`
      }
    ],
    steppers: [{
      id: 'house', viewBox: '0 0 720 226', title: 'A change goes through the house',
      desc: 'Seven frames with six packages: web, office and foyer above, seats in the middle, ui and dates below. Which are built, which come from the cache.',
      svg: `<g class="step-frame" data-caption="Step 1: the map. An arrow goes from a part to the one that uses it. web uses ui and seats, office only seats, foyer only dates. It is read out of the package.json files, nobody draws it.">${fr({}, ['who uses whom:', 'arrow upwards'], 'six packages, six arrows, read out of the files')}</g>
        <g class="step-frame" data-caption="Step 2: the first build. In three groups: first dates and ui, then seats and foyer, then web and office. Whatever is in one group runs at the same time.">${fr({ ui: 'b', dates: 'b', seats: 'y', foyer: 'y', web: 'o', office: 'o' }, ['1: ui, dates', '2: seats, foyer', '3: web, office'], 'six times built')}</g>
        <g class="step-frame" data-caption="Step 3: build again, without a change. All the keys are the same. Six results are copied from the shelf, nothing runs.">${fr({ ui: 'g', dates: 'g', seats: 'g', foyer: 'g', web: 'g', office: 'g' }, ['all six:', 'from the cache'], 'nothing built, the same result', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: Lorenzo changes the button in ui. Its key changes, therefore that of seats, therefore those of web and office. dates and foyer stay as they are.">${fr({ ui: 'o', seats: 'o', web: 'o', office: 'o', dates: 'g', foyer: 'g' }, ['new: ui, seats,', 'web, office'], 'four built, two from the cache')}</g>
        <g class="step-frame" data-caption="Step 5, Friday, 5 pm: first the build for the trial system, then the one for the live page. Only PAY_URL is different. It is not in the key, and nobody has said so.">${fr({ web: 'r', ui: 'g', dates: 'g', seats: 'g', foyer: 'g', office: 'g' }, ['PAY_URL=live', 'key: unchanged', 'web: 1 second'], 'web comes from the cache, with the address of the trial system', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: the variable is named. Now trial and live have different keys, and exactly one package is built anew.">${fr({ web: 'o', ui: 'g', dates: 'g', seats: 'g', foyer: 'g', office: 'g' }, ['env: PAY_URL', 'is part of the key'], 'only web is built, with the right address', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: and so that it cannot be forgotten, a task sees only what is named. Without the entry the address is now missing, and the build fails on the spot, not on Friday evening.">${fr({ web: 'r' }, ['strict:', 'PAY_URL is', 'not visible'], 'loud and early instead of quiet and late', 'd-good')}</g>`
    }],
    bigPicture: [
      'A monorepo decides only **where the code is**. It is not one large program, and nothing has to be released together. The theatre still releases the foyer screens once a month and the ticket page every day.',
      { figure: 'nine' },
      'The reason is always the same: things that change together should be able to change in one step. For that you pay with two problems that separate repositories do not have. Everything could be built every time. And everybody can reach everywhere. The rest of this guide is about these two.'
    ],
    stepsIntro: ['The theatre and its people are invented. The programs are not: a small runner that reads the graph, calculates keys, really builds six packages in real folders, and keeps the results. It has ten tests. What is said about workspaces was tried with pnpm 10.28 and Node 24. Turborepo and Nx were not run here. What is said about them comes from their documentation.'],
    steps: [
      {
        title: 'ask first whether you need it',
        body: [
          'One question is enough: **how often does one change touch several of the repositories?** Look through the last three months. At the theatre it was 14 times, and each time it took between three and nine days. That is a reason.',
          'If two teams only have the logo in common, it is not. Then a small published package is better. Each has its own pace, its own access rights, its own CI, for free.',
          { table: { title: 'What changes', head: ['', 'One repository', 'Several'], rows: [
            ['A change to several parts', 'one step, tested together', 'release, update, wait'],
            ['Versions of React', 'can be one', 'drift apart'],
            ['Time in CI', 'needs graph and cache', 'small by itself'],
            ['Walls', 'have to be built', 'are there already'],
            ['Access only for some', 'difficult', 'simple'],
            ['Somebody has to look after it', 'yes, really', 'each a little']
          ] } }
        ]
      },
      {
        title: 'link the packages: workspaces',
        body: [
          '`apps/` holds what is released, `packages/` what they share. The package manager links them: in `node_modules` of `web` there is a link to the folder `packages/ui`. If you change the button, `web` sees it at once, without a release.',
          'Write `"@tarnwick/ui": "workspace:*"`. That means: **only** the neighbour, never something with the same name from the internet. If the package is published, pnpm writes the real version there. In the trial it became `1.4.0`.',
          'Something pleasant with pnpm: `web` could not use `dates`, since it is not in its `package.json`. "Cannot find package". So the graph stays honest, and the graph is what everything else is built on.'
        ]
      },
      {
        title: 'the graph gives the order',
        body: [
          { stepper: 'house' },
          '`web` can only be built when `ui` and `seats` are finished. `order` makes groups of this: whoever has no open predecessor runs now, all at the same time. In Turborepo you write `"dependsOn": ["^build"]`. The little roof means: first the same task in the packages that I use.',
          'If there is a circle, there is no order. `seats` uses `ui`, and `ui` uses `seats`: which one first? `order` then stops and names those involved. The cure is nearly always a third package, with that which both need.',
          'The same graph gives `affected`: what has changed, everything that uses it, everything that uses that. For a pull request only this has to be tested.'
        ]
      },
      {
        title: 'the key: remember instead of compute',
        body: [
          { figure: 'key' },
          'For each task the runner calculates a short number from everything that can influence the result. If it is known, it copies the result. That is the reason why the second build takes a second. It is not faster. It does **not take place**.',
          'With a shared store, this also applies between people. What CI has built in the morning nobody has to build in the afternoon. In a large house that is where most of the time is saved.',
          'It is only correct if the build gives the same result for the same things. So: no date in the output, no "last built by". Otherwise the results differ without a reason, and you stop trusting the thing.'
        ]
      },
      {
        title: 'the wrong hit, and how to prevent it',
        body: [
          'On Friday Sibyl built the ticket page twice, first for the trial system and then live. The difference was a single variable, `PAY_URL`. The build puts it into the page. But the variable was not in the key. So for the runner it was the same job, and it took what was there. For 50 minutes customers bought tickets that did not exist.',
          'A wrong hit is **worse than a slow build**, since everything looks good: green, quick, and wrong. Two things help.',
          '**Name it**: in Turborepo under `env`. **And make forgetting impossible**: the task sees only variables that are named. This is called strict mode and is the default in Turborepo. Then the address is missing, and the build breaks while you are sitting in front of it. Whoever switches it off with `--env-mode=loose` gets the Friday back.',
          { callout: { kind: 'warn', paras: ['An even better way for addresses: do not put them into the build at all. Build once, and let the page receive its address when it starts. Then trial and live are the same files, and what you tested is really what goes live.'] } }
        ]
      },
      {
        title: 'build walls, as long as it is easy',
        body: [
          { figure: 'walls' },
          'In four repositories nobody could take a file from another team. Now it is one line, and the editor even suggests it. Three rules, from the first day.',
          '**One door**: `exports` in `package.json`. Whoever wants `@tarnwick/ui/src/button.js` gets `ERR_PACKAGE_PATH_NOT_EXPORTED` from Node. Then `ui` may tidy up inside as it likes. **One direction**: apps use packages, never the other way round, and never another app. Nx has tags and a lint rule for this, `walls.js` shows the idea. **An owner** for each folder, in `CODEOWNERS`.',
          { figure: 'shared' },
          'And watch out for the package called `shared`. At the theatre everything that nobody could place landed there. After a year, each change to it built all 25 packages, and the cache was useless although it worked perfectly. Divide it by topic: `money`, `dates`, `forms`.'
        ]
      },
      {
        title: 'protect the shelf, and give somebody the job',
        body: [
          { figure: 'who' },
          'Only CI on the main branch writes to the shared cache. Laptops and pull requests read. Otherwise a build from a branch that nobody has looked at can end up in the live page.',
          'And somebody has to look after the house: updates of the tools, time in CI, the graph, moves. With ten people that is an afternoon a week. With a hundred it is a team. If nobody is found for it, that is an honest reason to stay with several repositories.'
        ]
      }
    ],
    stepsAfter: [
      'In an interview begin with the reason, and with a number if you can: "14 changes in three months touched more than one repository." Then graph, key, walls. And tell the wrong hit: it shows that you have not only read the advantages.',
      'Then a cost, without being asked: "Somebody has to look after it, and access rights for single folders are difficult."'
    ],
    staffIntro: 'At staff level it is about the state of the house over years: who may write to the cache, how the graph grows, how one moves in, and whether it is still worth it.',
    staffPoints: [
      { title: 'Watch the graph, not only the minutes', body: [
        'The time in CI is a late signal. The early one is: **how many packages are affected by an average change?** If this number grows from 4 to 11 while the house has hardly grown, walls are dissolving somewhere. Look at the package that most others use, and ask whether it is one topic. Show the number every month in the same place, next to the hit rate and the time of a typical pull request, middle and slowest twentieth.',
        { callout: { kind: 'staff', paras: ['A falling hit rate mostly has one of three causes: something changing is in the key (a commit number as a variable is the classic one), something changing is in the output, or a package has become a hub. Check in this order. The first is found in five minutes.'] } }
      ] },
      { title: 'The cache is part of the supply chain', body: [
        'What is in the shared cache goes live without being built again. So apply the same rules as for the server: a key for writing only in CI on protected branches, separate stores for untrusted branches, and a way to throw everything away in one go. Turborepo can sign the results, but its documentation says expressly that this is not a security measure: it checks whether the content is undamaged. For the live build of something with payments you can also simply build without the cache. It costs a few minutes a day.'
      ] },
      { title: 'One version, on purpose', body: [
        'The best and most tiring property: everybody is on the same version of React. The best, since there are no two copies in one page and no "it works with us". Tiring, since an update has to work for everybody at once. Do it with a catalog of versions in one place, with a program that changes the code, and in small steps: first allow both ways, then move folder by folder, then forbid the old one. If one team stays behind for good reasons, give it an exception **with a date**.'
      ] },
      { title: 'Moving in, and moving out', body: [
        'Move one repository at a time, with its history, and leave the old CI running until the new one gives the same results for a week. Then close the old one for writing on the same day, or else there will be two truths. Start with the part that most others use, mostly the design system, since that brings the advantage immediately. And think of the way back: a package with a door, its own tests and no arrows upwards can be moved out again in a day. If that would no longer be possible, the walls are already gone.'
      ] }
    ],
    walks: [
      { label: 'graph.js: reading the map, order, affected', lang: 'js',
        code: `import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Every folder under apps/ and packages/ with its package.json: that is the graph.
export function readHouse(root) {
  const house = {};
  for (const area of ['apps', 'packages']) for (const folder of readdirSync(join(root, area))) {
    const dir = join(root, area, folder);
    const { name, dependencies = {}, scripts = {}, env = [] } = JSON.parse(readFileSync(join(dir, 'package.json')));
    const uses = Object.keys(dependencies).filter(d => dependencies[d].startsWith('workspace:'));
    house[name] = { name, area, dir, uses, build: scripts.build, env };
  }
  return house;
}

// Groups: everything in one group can run at the same time.
export function order(house) {
  const done = new Set(), groups = [], left = new Set(Object.keys(house));
  while (left.size) {
    const ready = [...left].filter(n => house[n].uses.every(d => done.has(d)));
    if (!ready.length) throw new Error(\`a circle: \${[...left].join(', ')}\`);
    ready.forEach(n => { done.add(n); left.delete(n); });
    groups.push(ready);
  }
  return groups;
}

// What has changed, and everybody who uses it, and everybody who uses THAT.
export function affected(house, changed) {
  const hit = new Set(changed);
  for (const group of order(house)) for (const n of group) {
    if (house[n].uses.some(d => hit.has(d))) hit.add(n);
  }
  return hit;
}`,
        notes: [
          'Only entries with `workspace:` are arrows. React from outside is in the lockfile instead.',
          '`affected` goes through the groups from below. So one pass is enough.'
        ] },
      { label: 'key.js: what must not be missing', lang: 'js',
        code: `import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const filesOf = dir => readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter(f => f.isFile()).map(f => join(f.parentPath, f.name))
  .filter(f => !/[\\\\/](dist|node_modules)[\\\\/]/.test(f)).sort();

// EVERYTHING that can change the result. What is missing here gives a wrong hit.
export function keyOf(pkg, { root, env, keys }) {
  const h = createHash('sha256'), add = (what, value) => h.update(JSON.stringify([what, value]));
  add('command', pkg.build);
  add('lockfile', readFileSync(join(root, 'lockfile'), 'utf8'));
  for (const file of filesOf(pkg.dir)) add(relative(pkg.dir, file), readFileSync(file, 'utf8'));
  for (const name of [...pkg.env].sort()) add(\`env \${name}\`, env[name] ?? null);
  for (const used of [...pkg.uses].sort()) add(\`uses \${used}\`, keys[used]);
  return h.digest('hex').slice(0, 16);
}`,
        notes: [
          'Without the line with `uses`, web would not notice that the button has changed. In a test this is found at once.',
          'The key contains the **name** of a variable too. Otherwise two swapped values would give the same key.'
        ] },
      { label: 'run.js: build or fetch', lang: 'js',
        code: `import { exec } from 'node:child_process';
import { cpSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { order } from './graph.js';
import { keyOf } from './key.js';

export async function build(house, { root, store, env = {}, mayWrite = true, strict = true }) {
  const keys = {}, report = {};
  for (const group of order(house)) await Promise.all(group.map(async name => {
    const pkg = house[name], out = join(pkg.dir, 'dist');
    const key = keys[name] = keyOf(pkg, { root, env, keys }), kept = join(store, \`\${name}-\${key}\`);
    rmSync(out, { recursive: true, force: true });                      // no leftovers
    if (existsSync(kept)) { cpSync(kept, out, { recursive: true }); report[name] = 'from the cache'; return; }
    // strict: the command sees only the variables that are part of the key
    const visible = strict ? Object.fromEntries(pkg.env.map(n => [n, env[n]])) : env;
    await promisify(exec)(pkg.build, { cwd: pkg.dir, env: { PATH: process.env.PATH, ...visible } });
    if (mayWrite) cpSync(out, kept, { recursive: true });
    report[name] = 'built';
  }));
  return report;
}`,
        notes: [
          '`strict` is one line. It turns a quiet mistake into a loud one.',
          'The output is deleted first. Otherwise remains of an old build would lie in it, and would be stored with it.'
        ] },
      { label: 'walls.js and package.json: doors and directions', lang: 'js',
        code: `// imports: [{ from: 'web', file, what: '@tarnwick/ui/src/button' }]
export function walls(house, imports, scope = '@tarnwick/') {
  const found = [];
  for (const { from, file, what } of imports) {
    const say = why => found.push(\`\${file}: \${why}\`);
    if (/^(\\.\\.\\/)+(apps|packages)\\//.test(what)) { say('climbs over the wall, use the name'); continue; }
    if (!what.startsWith(scope)) continue;
    const [name, ...deep] = what.slice(scope.length).split('/');
    const target = house[scope + name];
    if (!target) { say(\`\${what} does not exist\`); continue; }
    if (target.area === 'apps') say(\`\${name} is an app, nobody may import it\`);
    else if (deep.length) say(\`\${what} goes through the window, use \${scope}\${name}\`);
    if (!house[from].uses.includes(target.name)) say(\`\${target.name} is not in the package.json\`);
  }
  return found;
}

/* packages/ui/package.json
{ "name": "@tarnwick/ui", "exports": { ".": "./src/index.js" } }

   apps/web/package.json
{ "name": "@tarnwick/web", "dependencies": { "@tarnwick/ui": "workspace:*" } }

   turbo.json: the same ideas in Turborepo (not run here)
{ "tasks": { "build": { "dependsOn": ["^build"], "outputs": ["dist/**"], "env": ["PAY_URL"] },
             "test":  { "dependsOn": ["^build"] } } } */`,
        notes: [
          'In real life use the lint rule of Nx or a similar tool. The messages should say what to do **instead**.',
          '`exports` works without any tool. Node and the bundlers check it.'
        ] }
    ],
    demos: [
      {
        title: 'What has to be built?',
        intro: 'The house of the theatre. Change something and build. What has not changed comes from the shelf.',
        markup: `<div class="demo-controls"><label>Changed <select class="ho-c"><option value="ui">ui</option><option value="dates">dates</option><option value="seats">seats</option><option value="foyer">foyer</option><option value="web">web</option></select></label><button type="button" class="ho-go">Change it and build</button><button type="button" class="ho-no">Build without a change</button></div>
          <div class="demo-stage"><p class="ho-out"></p></div><p class="demo-readout ho-read" aria-live="polite"></p>`,
        css: '.ho-out{margin:0;font:14px ui-monospace,monospace;white-space:pre-wrap}',
        js(root, G) {
          const $ = s => root.querySelector(s), uses = { ui: [], dates: [], seats: ['ui', 'dates'], foyer: ['dates'], web: ['ui', 'seats'], office: ['seats'] }, version = { ui: 1, dates: 1, seats: 1, foyer: 1, web: 1, office: 1 }, shelf = new Set();
          const key = n => `${n}${version[n]}(${uses[n].map(key).join()})`;
          function build() { const lines = [], names = Object.keys(uses); let made = 0; for (const n of names) { const k = key(n), hit = shelf.has(k); shelf.add(k); if (!hit) made++; lines.push(`${n.padEnd(7)}${hit ? 'from the cache' : 'BUILT'}`); } G.put($('.ho-out'), lines.join('\n')); G.put($('.ho-read'), `${made} built, ${names.length - made} from the cache.`); }
          $('.ho-go').addEventListener('click', () => { version[$('.ho-c').value]++; build(); }); $('.ho-no').addEventListener('click', build); build();
        },
        read: 'A change to `ui` builds four, one to `foyer` only one. Nobody has written down who is affected. It follows from the keys.'
      },
      {
        title: 'The Friday, once again',
        intro: 'First build for the trial system, then live. Which address is in the page?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="fr-n"> PAY_URL is named (part of the key)</label><label><input type="checkbox" class="fr-s"> strict: only named variables are visible</label></div>
          <div class="demo-controls"><button type="button" class="fr-t">Build for trial</button><button type="button" class="fr-l">Build for live</button></div>
          <p class="demo-readout fr-read" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let shelf = new Map();
          function build(url) { const named = $('.fr-n').checked, strict = $('.fr-s').checked, k = named ? `web|${url}` : 'web'; if (!named && strict) return G.put($('.fr-read'), 'The build fails: PAY_URL is not known. You notice it now and name the variable.'); const hit = shelf.has(k); if (!hit) shelf.set(k, url); const got = shelf.get(k); G.put($('.fr-read'), `Ordered: ${url}. ${hit ? 'From the cache in 1 second' : 'Built in 40 seconds'}. In the page: ${got}. ${got === url ? 'Right.' : 'WRONG, and everything is green.'}`); }
          function reset() { shelf = new Map(); G.put($('.fr-read'), 'The shelf is empty. Build for trial, then for live.'); }
          $('.fr-t').addEventListener('click', () => build('trial')); $('.fr-l').addEventListener('click', () => build('live')); for (const s of ['.fr-n', '.fr-s']) $(s).addEventListener('change', reset); reset();
        },
        read: 'Without both ticks: trial, then live, and the wrong address is in the page. The first tick cures it, the second one makes sure that somebody notices.'
      }
    ],
    mistakes: [
      { wrong: 'A monorepo, because large companies have one.', right: 'Count how often changes touch several parts.' },
      { wrong: 'A variable that the build uses is not named.', right: 'Name it, and leave strict mode on.' },
      { wrong: 'A package called `shared` for everything.', right: 'By topic. Otherwise each change affects everybody.' },
      { wrong: 'Fetching files from the inside of a package.', right: 'One door with `exports`.' },
      { wrong: 'Apps that import each other.', right: 'What they share becomes a package.' },
      { wrong: 'Every laptop writes to the shared cache.', right: 'Only CI on the main branch writes.' },
      { wrong: 'Everything is released together, since it is together.', right: 'Each app at its own pace. The graph says which are affected.' }
    ],
    say: [
      'I choose a monorepo when apps share code and often change together. Then a change to the button and to all the apps that use it is one step, tested together. If they only share a logo, separate repositories are simpler.',
      'The packages are linked by workspaces. From the package.json files comes a graph, and it gives the order of the builds and what is affected by a change. For each task there is a key, made from its files, the keys of the packages it uses, the lockfile, the command and the named variables. If the key is known, the stored result is taken.',
      'The danger is the wrong hit. If a variable that ends up in the page is missing from the key, trial and live are the same, and the cache delivers the wrong address, quickly and in green. So strict mode, in which a task sees only what is named, and only CI on the main branch may write to the shared store.',
      'The second danger is walls that dissolve. One door per package with exports, apps never import apps, packages never import apps, an owner for each folder, and no large shared package. And somebody has to look after it. I would say that from the beginning.'
    ],
    follow: [
      ['How do you release only what has changed?', 'With the same graph. After merging, one asks for the affected apps, and only for those the release job starts. Each app has its own release and its own rollback. Two things to watch: compare with the **last released state** and not with the last commit, or else a change is lost if a job failed in between. And some things affect everything although they are in no package, such as the CI file itself or the base image. They have to be declared as global, otherwise the graph considers them harmless.'],
      ['Turborepo, Nx, or only pnpm?', 'With a handful of packages pnpm is enough. It links, runs in the right order, and with `pnpm --filter "...[origin/main]"` it takes only what has changed and those who use it. In my trial, a change in ui ran ui and web and nothing else. What is missing is the cache. That is when a runner is worth it. Turborepo is small and does mostly this. Nx does more: rules for walls, generators, automatic updates, and wants more say in return. I would not decide by speed but by whether you want the additional things and whether somebody will look after them.'],
      ['A test sometimes fails. What does the cache do with that?', 'Failed runs are not stored, so they are repeated. But a test which only sometimes goes well becomes invisible once it has passed: green stays green until a file changes. That is pleasant, and hides the wobbling. So for such tests keep a count of repetitions, and run everything without the cache once every night. That finds two things: wobbling tests, and results that depend on something which is not in the key. The second kind is the more valuable find.'],
      ['Who sees what? A partner is only supposed to see one app.', 'Here one repository is weak. With Git, whoever may read sees everything. Subfolders cannot be locked, CODEOWNERS only regulates who has to agree. If a partner or an outside company needs access to a part, that part belongs in its own repository, or is copied there automatically. This also applies to secrets and legally separate things. If access rights are a main requirement, that alone decides the question, and no tool repairs it.'],
      ['How large may it become?', 'For ordinary web teams it is not Git that sets the limit, but people and CI. With tens of thousands of files, the editor and `git status` become slow. Then help: fetch only the folders you need, and leave out old history. Later there are tools such as Bazel, which describe every single step exactly and also build on other machines, but demand a lot of upkeep. Before that, one should ask an easier question: is everything in here still something that changes together? A house may also have two houses next to it.']
    ],
    quiz: [
      ['When is a monorepo worth it?', 'When parts are shared and often change together.'],
      ['What does "affected" mean?', 'What has changed, and everything that uses it, directly or through others.'],
      ['What belongs in the key?', 'Own files, keys of the used packages, lockfile, command and named variables.'],
      ['Why was the ticket page selling into the trial system?', 'PAY_URL was not in the key. Trial and live were the same job for the cache.'],
      ['What does strict mode do?', 'A task sees only named variables. Forgotten ones make the build fail at once.'],
      ['How does `exports` protect a package?', 'It is the only door. Other paths are refused by Node with an error.'],
      ['Why is one large shared package bad?', 'Every change to it affects everybody. In the example 25 of 25 instead of 6 of 29.']
    ],
    takeaways: [
      'For what changes together.',
      'The graph gives the order.',
      'The key decides what does not run.',
      'What is missing from the key gives a wrong hit.',
      'Strict mode makes forgetting loud.',
      'One door for each package.',
      'No large shared package.',
      'Somebody must look after the house.'
    ],
    related: ['bundlers', 'shipping-safely', 'gitlab-ci-mfe-pipeline', 'design-system-component-library', 'mfe-design-system-distribution'],
    staff: [
      'Every month: how many packages does an average change affect?',
      'Whoever writes to the cache writes to the live page.',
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
      good: [
        'Worth it if parts **change together**: one change instead of release, update, wait. Workspaces link (`workspace:*`), the **graph** gives order and what is affected, the **key** (own files, keys of the used packages, lockfile, command, named variables) decides what does not run. If a variable is missing from the key, trial and live are the same, and the cache delivers the wrong address in green: name it, strict mode, only CI on main writes.',
        '**Walls** from the first day: one door (`exports`), apps never import apps, packages never import apps, owners in CODEOWNERS, no large `shared` (one change affects 25 of 25 instead of 6 of 29). Each app is released by itself. Costs: somebody has to look after it, access rights for single folders are difficult.'
      ],
      code: { lang: 'js', tags: ['monorepo', 'cache', 'graph', 'ci'], src: "// Who is ready? Groups run at the same time.\nfunction order(house) {\n  const done = new Set(), groups = [], left = new Set(Object.keys(house));\n  while (left.size) {\n    const ready = [...left].filter(n => house[n].uses.every(d => done.has(d)));\n    if (!ready.length) throw new Error(`a circle: ${[...left].join(', ')}`);\n    ready.forEach(n => { done.add(n); left.delete(n); });\n    groups.push(ready);\n  }\n  return groups;\n}\n\n// Changed, and everybody who uses it, and everybody who uses THAT.\nfunction affected(house, changed) {\n  const hit = new Set(changed);\n  for (const g of order(house)) for (const n of g) if (house[n].uses.some(d => hit.has(d))) hit.add(n);\n  return hit;\n}\n\n// The key: command + lockfile + own files + named variables + keys of the used packages.\n// Something missing here = a wrong hit: quick, green and wrong.\n\n// turbo.json\n// { \"tasks\": { \"build\": { \"dependsOn\": [\"^build\"], \"outputs\": [\"dist/**\"], \"env\": [\"PAY_URL\"] } } }" }
    }
  });
})();
