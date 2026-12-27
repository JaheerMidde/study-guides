(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('gitlab-ci-mfe-pipeline', {
    schema: 3,
    id: 'gitlab-ci-mfe-pipeline',
    track: 'js',
    order: 35,
    level: 'Hard',
    title: 'Design a fast, trustworthy GitLab CI pipeline for a micro-frontend repository',
    concepts: ['ci', 'gitlab-ci', 'micro-frontends', 'architecture'],
    verified: '2026-12-25',
    goal: 'After this guide you can design a pipeline for a repository with several small apps: only what is affected is built, each app is released on its own, and going back takes seconds.',
    ask: ['How many apps are in the repository, and how many people work on it?', 'How long does it take now, and what takes longest?', 'Are the apps released together or one by one?', 'How does the page know which version of an app it should load?'],
    plain: 'One repository, five small apps that together form one website. A team changes one word in the shopping basket, and everything is built and tested: 40 minutes. How do you make this quick, without releasing something broken?',
    start: {
      know: 'You know that a pipeline consists of jobs, and that a large website can be divided into several apps (micro-frontends).',
      need: 'The quickest job is the one that does not run. So the main question is: **what can this change affect at all?** After that come speed, releasing and going back.'
    },
    words: [
      ['Micro-frontend', 'A part of the website that a team releases on its own.'], ['Shell', 'The frame that loads the parts.'], ['Monorepo', 'Several apps in one repository.'], ['Affected', 'Can behave differently because of this change.'], ['needs', 'This job waits only for these others.'], ['Critical path', 'The longest chain of jobs. It decides about the duration.'], ['Child pipeline', 'A pipeline that another one starts.'], ['Contract', 'What two apps expect of each other.'], ['Pointer file', 'A small file that says: this version is live.'], ['Rollback', 'Go back to the previous version.']
    ],
    big: [
      { figure: 'way' },
      { ordered: ['Find out what is affected.', 'Compare with what is **live**.', 'Shorten the longest chain.', 'Check whether the parts fit together.', 'Release one app.', 'Go back.'] }
    ],
    lesson: [
      {
        title: 'What is affected?',
        body: [
          { word: ['Monorepo', 'In our repository there are apps (`cart`, `search`, `orders`) and shared packages (`ui`, `money`).'] },
          { word: ['Micro-frontend', 'Each app is built and released on its own.'] },
          { word: ['Shell', 'The shell is the frame with the menu. It fetches the right app for each page.'] },
          { word: ['Affected', 'If somebody changes `money`, everything is affected that uses `money`, also **indirectly**. So one follows the arrows backwards:'] },
          { play: { id: 'affected', title: 'Try it: who is affected?', js: "const uses = {                       // who uses what\n  shell: ['ui'], cart: ['ui', 'money'], search: ['ui'], orders: ['money'],\n  ui: [], money: ['numbers'], numbers: [],\n};\nconst apps = ['shell', 'cart', 'search', 'orders'];\nconst folderOf = file => /^(?:apps|packages)\\/([^/]+)\\//.exec(file)?.[1];\n\nfunction affected(files) {\n  const found = new Set();\n  for (const file of files) {\n    const name = folderOf(file);\n    if (!name) return [...apps];                     // belongs to nobody: better all\n    found.add(name);\n  }\n  for (const name of found) {                        // also visits those added meanwhile\n    for (const [user, list] of Object.entries(uses)) if (list.includes(name)) found.add(user);\n  }\n  return apps.filter(a => found.has(a));\n}\n\nconsole.log(affected(['apps/search/Box.jsx']));\nconsole.log(affected(['packages/numbers/round.js']));\nconsole.log(affected(['package-lock.json']));", task: 'Why does the last one affect everything, although it belongs to no app?' } },
          'The most important line is `return [...apps]`. **If you do not know, build everything.** One time too many costs minutes, one time too few costs a broken page.',
          { think: { q: 'Would it not be enough to look at folders with `rules: changes`?', a: 'It sees only the folder itself. That `cart` is affected by a change in `packages/money` would have to be entered by hand, and at some point somebody forgets it.' } }
        ]
      },
      {
        title: 'Compare with what?',
        body: [
          '"What has changed?" always means: compared with **what**?',
          'In a merge request that is simple: with the main branch. But on the main branch itself many take the commit before. That is wrong:',
          { stepper: 'live' },
          'So on main compare with the version that is **live**. Then a change is not lost if a release fails in between.',
          { think: { q: 'How does the pipeline know what is live?', a: 'It asks. For each app there is a small file with the version that is live at the moment, together with its commit. More about this in step 5.' } }
        ]
      },
      {
        title: 'Shorten the longest chain',
        body: [
          { word: ['Critical path', 'Jobs that do not depend on each other run at the same time. So the sum does not count, but the **longest chain**.'] },
          { word: ['needs', 'Normally all jobs of a stage wait for all of the stage before. With `needs` a job waits only for those it really needs:'] },
          { play: { id: 'path', title: 'Try it: where is the time?', js: "const jobs = {\n  install:     { min: 2, needs: [] },\n  buildCart:   { min: 3, needs: ['install'] },\n  buildSearch: { min: 6, needs: ['install'] },\n  testCart:    { min: 9, needs: ['buildCart'] },\n  testSearch:  { min: 4, needs: ['buildSearch'] },\n  lint:        { min: 1, needs: ['install'] },\n};\n\nconst end = name => jobs[name].min + Math.max(0, ...jobs[name].needs.map(end));\nconst last = Object.keys(jobs).toSorted((a, b) => end(b) - end(a))[0];\n\nconst path = [last];\nwhile (jobs[path[0]].needs.length) path.unshift(jobs[path[0]].needs.toSorted((a, b) => end(b) - end(a))[0]);\n\nconsole.log('sum of all:', Object.values(jobs).reduce((s, j) => s + j.min, 0), 'minutes');\nconsole.log('waiting:   ', end(last), 'minutes');\nconsole.log('chain:     ', path.join(' > '));", task: 'Make `buildSearch` twice as quick. How much sooner is the pipeline finished?' } },
          'So work in this order. **Leave out** what is not affected. Let nobody **wait** unnecessarily. Only then **divide** the longest link, mostly the browser tests.',
          { demo: 0 },
          { think: { q: 'When do more machines help?', a: 'Only if jobs are standing in line because no machine is free. The longest chain does not become shorter by it.' } }
        ]
      },
      {
        title: 'A script writes the pipeline',
        body: [
          { word: ['Child pipeline', 'With five apps you do not want to write twenty jobs by hand. The first job works out what is affected and writes a file with exactly these jobs. The second one starts it:'] },
          { code: { label: '.gitlab-ci.yml', lang: 'yaml', src: "plan:\n  stage: plan\n  variables: { GIT_DEPTH: \"0\" }\n  script: [node ci/plan.mjs > child.yml]\n  artifacts: { paths: [child.yml] }\n\napps:\n  stage: run\n  needs: [plan]\n  trigger:\n    include: [{ artifact: child.yml, job: plan }]\n    strategy: depend              # red in there means red here" } },
          'If nothing is affected, for example with a change to the README, the script writes one tiny job that says "nothing to do". An empty pipeline would be an error.',
          { think: { q: 'Must one build this oneself?', a: 'No. Nx and Turborepo calculate what is affected and also remember results that are already there. The idea behind it is the same, and this is what is asked in the interview.' } }
        ]
      },
      {
        title: 'Do the parts fit together?',
        body: [
          { word: ['Contract', 'Your tests run with code from **one** commit. But a visitor receives a mixture: the new `cart`, with the `shell` from last week. Do they still fit?'] },
          'So before releasing, compare with what is live: are all functions there that the shell calls? Do the shared packages fit, such as React?',
          { play: { id: 'contract', title: 'Try it: fits or does not fit', js: "const shellNeeds = { cart: ['mount', 'unmount'], search: ['mount', 'unmount'] };      // live\n\nfunction check(app, exports, react, liveReact) {\n  const missing = shellNeeds[app].filter(name => !exports.includes(name));\n  if (missing.length) return 'STOP: ' + missing.join(', ') + ' is missing';\n  if (react.split('.')[0] !== liveReact.split('.')[0]) return 'STOP: React ' + react + ' against ' + liveReact;\n  return 'fits';\n}\n\nconsole.log(check('cart', ['mount', 'unmount', 'resize'], '19.3.0', '19.2.1'));\nconsole.log(check('cart', ['mount', 'destroy'], '19.3.0', '19.2.1'));\nconsole.log(check('search', ['mount', 'unmount'], '20.0.0', '19.2.1'));", task: '`unmount` was renamed to `destroy`. How can one do this without a moment in which something is broken?' } },
          { think: { q: 'So how does one rename?', a: 'In three releases: first offer both names, then change the shell, then remove the old one.' } }
        ]
      },
      {
        title: 'Release and go back',
        body: [
          'Build **once**, and put the result in a folder with a name of its own: `/cart/8f3a1c/`. Old folders stay. Nothing is overwritten.',
          { word: ['Pointer file', 'What is live is decided by a tiny file: `/cart/live.json` with `{ "version": "8f3a1c", "commit": "0030491" }`. Releasing means: change this file.'] },
          { word: ['Rollback', 'Going back means: write the old name in it again. That takes seconds, because nothing has to be built.'] },
          { demo: 1 },
          'But this is only half of it: the bad code is still in the main branch. The next release would bring it back. So afterwards undo the commit (`git revert`).',
          { think: { q: 'Why a file for each app and not one for all?', a: 'If two teams release at the same moment, both read the common file, change their line and write it back. The second one overwrites the first.' } }
        ]
      }
    ],
    deeper: [
      { title: 'One after the other when releasing', body: [
        'With `resource_group: cart` GitLab never runs two releases of the same app at the same time. Otherwise an older one could overtake a newer one.'
      ] },
      { title: 'Try out before the merge', body: [
        'Put the new version into its folder without changing the pointer. With a parameter in the address, the team loads the live page with this one new app. For strangers this must be locked.'
      ] },
      { title: 'Merge train', body: [
        'Two changes, each green on its own, can be broken together. A merge train tests them in the order in which they will arrive in main.'
      ] },
      { title: 'Several repositories instead?', body: [
        'Then there is no question about "affected", and each team is free. But a change to a shared package has to be carried into each one separately. If shared code changes often, one repository is more pleasant.'
      ] }
    ],
    walk: [
      'The script that writes the pipeline:',
      { code: { label: 'ci/plan.mjs', lang: 'js', src: "import { execSync } from 'node:child_process';\nimport { affected, apps } from './affected.mjs';\n\nconst onMain = process.env.CI_COMMIT_BRANCH === process.env.CI_DEFAULT_BRANCH;\nconst changedSince = commit =>\n  execSync('git diff --name-only ' + commit + '...HEAD').toString().trim().split('\\n').filter(Boolean);\n\nasync function isAffected(app) {\n  if (!onMain) return affected(changedSince('origin/main')).includes(app);\n  const live = await fetch('https://static.example.com/' + app + '/live.json').then(a => a.ok ? a.json() : null);\n  if (!live) return true;                                  // never released, or unknown\n  return affected(changedSince(live.commit)).includes(app);\n}\n\nconst list = [];\nfor (const app of apps) if (await isAffected(app)) list.push(app);\n\nconst jobs = list.map(app => `\nbuild ${app}:\n  script: [npm ci, npm run build -w ${app}]\n  artifacts: { paths: [apps/${app}/dist] }\n\ntest ${app}:\n  needs: [build ${app}]\n  script: [npm ci, npm test -w ${app}]\n${onMain ? `\nrelease ${app}:\n  needs: [test ${app}]\n  resource_group: ${app}\n  script: [node ci/check-contract.mjs ${app}, node ci/release.mjs ${app}]` : ''}`);\n\nconsole.log(jobs.join('\\n') || 'nothing:\\n  script: [echo \"nothing affected\"]');" } },
      { lines: { title: 'The decisions in it', lang: 'js', rows: [
        ['onMain ? … live.commit', 'On main compare with what is live, for each app separately.'],
        ['if (!live) return true', 'Unknown means: build.'],
        ['needs: [build …]', 'Each app has a chain of its own. `cart` does not wait for `search`.'],
        ['resource_group', 'Never two releases of the same app at the same time.']
      ] } },
      'And releasing, in the right order:',
      { code: { label: 'ci/release.mjs, in words', lang: 'text', src: "1. Calculate the hash of apps/cart/dist            8f3a1c\n2. Upload to /cart/8f3a1c/                          store for ever, never overwrite\n3. Open one of the files as a test                  really there?\n4. Write /cart/live.json                            store for a few seconds only\n5. Open the page and check it. Red? Write the old name back." } }
    ],
    mistakes: [
      { wrong: 'Only looking at the folder of the app.', right: 'Follow the arrows, also through shared packages.' },
      { wrong: '"Belongs to nobody, so nothing to build."', right: 'Unknown means everything.' },
      { wrong: 'Comparing with the previous commit on main.', right: 'With the one that is live.' },
      { wrong: 'More machines as the first idea.', right: 'First less work, then the longest chain.' },
      { wrong: 'Gone back, so finished.', right: 'Undo the commit as well.' }
    ],
    say: [
      'I begin with what a change can affect: from the changed files through the shared packages to the apps. What I cannot assign counts as "everything".',
      'On main I compare with the version that is live, not with the commit before. So nothing is lost if a release fails.',
      'For speed I look at the longest chain: leave out, let nobody wait, divide the slowest link.',
      'Each app is built once into a folder of its own, checked against the live versions of the others, and released by changing one tiny file. Going back is the same step in the other direction.'
    ],
    follow: [
      ['Would you take Nx or Turborepo?', 'With more than a handful of packages yes. Above all because of the common store: what a colleague has already built, nobody builds again.'],
      ['How do you know that the calculation of "affected" is right?', 'Once every night everything is built and tested. If something turns red there that was not affected during the day, there is a hole.'],
      ['How does the pipeline stay quick after a year?', 'With a limit, for example ten minutes, and a chart that everybody sees. Without a number it creeps up again.'],
      ['Two teams release at the same time. What can go wrong?', 'Each tested with the old version of the other. That is why the contract check happens directly before writing the pointer.']
    ],
    quiz: [
      ['What is affected if a shared package changes?', 'Everything that uses it, also indirectly.'],
      ['What does an unknown file mean?', 'Build everything.'],
      ['With what do you compare on main?', 'With the version that is live.'],
      ['What decides how long you wait?', 'The longest chain.'],
      ['What happens when releasing?', 'A tiny file receives the name of the new folder.'],
      ['What belongs to going back, apart from the file?', 'Undoing the commit.']
    ],
    takeaways: [
      'The quickest job does not run.',
      'Do not know? Then everything.',
      'Compare with live.',
      'Build once, release with one small file.',
      'Go back, then undo.'
    ],
    figures: [
      {
        id: 'way', viewBox: '0 0 360 190', title: 'The way of a change',
        desc: 'Changed files, plan: what is affected, build only cart, test, check against live, pointer file.',
        caption: 'The upper row decides, the lower row releases.',
        svg: `${B(4, 14, 100, 54, 'f-grey', 'change', 'which files?')}${A('M104 41 H124')}${B(128, 14, 104, 54, 'f-yellow', 'plan', 'affected: cart')}${A('M232 41 H252')}${B(256, 14, 100, 54, 'f-blue', 'build cart', 'once')}${A('M306 68 V112')}${B(256, 116, 100, 54, 'f-blue', 'test cart')}${A('M256 143 H236')}${B(128, 116, 104, 54, 'f-yellow', 'fits?', 'against live')}${A('M128 143 H108')}${B(4, 116, 100, 54, 'f-green', 'live.json', 'new name')}`
      }
    ],
    steppers: [
      {
        id: 'live', viewBox: '0 0 360 180', title: 'Previous commit or live version?',
        desc: 'A live. B changes cart, release fails. C changes search. Compared with B only search. Compared with live A cart and search.',
        svg: frames([[1, 'Commit A is live.'], [2, 'Commit B changes the cart. But the release fails, for example because of the network.'], [3, 'Commit C changes the search. Compared with B, only the search is affected. The cart is forgotten.'], [4, 'Compared with A, which is live, both are affected. The change to the cart is made up for.']].map(([n, t]) => [t, `${[['A', 'live', 'f-green'], ['B', 'cart, failed', 'f-red'], ['C', 'search', 'f-blue']].slice(0, Math.min(n, 3)).map(([h, s, c], i) => B(8 + i * 120, 24, 104, 54, c, h, s) + (i ? A(`M${i * 120 - 8} 51 H${4 + i * 120}`) : '')).join('')}${n > 2 ? T(180, 140, n === 3 ? 'C against B: search' : 'C against A: cart, search', 'd-bold d-mid') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'What brings how much?',
        intro: 'Five apps, each with 3 minutes to build and 9 to test. One app is changed.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="wh-a"> build only what is affected</label><label><input type="checkbox" class="wh-n"> with needs</label><label>Tests divided among <input type="range" class="wh-s" min="1" max="4" value="1"> machines</label><label>Machines at the same time <input type="range" class="wh-m" min="1" max="10" value="3"></label></div><div class="demo-stage"><b class="wh-o"></b></div><p class="demo-readout wh-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function plan(n, needs, s, m) { const free = Array(m).fill(0); const take = (from, d) => { free.sort((a, b) => a - b); const st = Math.max(from, free[0]); free[0] = st + d; return st + d; }; const b = Array.from({ length: n }, () => take(0, 3)); const all = Math.max(...b); let end = 0; for (const x of b) for (let i = 0; i < s; i++) end = Math.max(end, take(needs ? x : all, 9 / s)); return end; }
          function draw() { const a = $('.wh-a').checked, n = $('.wh-n').checked, s = +$('.wh-s').value, m = +$('.wh-m').value; const t = plan(a ? 1 : 5, n, s, m); G.put($('.wh-o'), 'waiting: ' + t.toFixed(1) + ' minutes'); G.put($('.wh-r'), (a ? 'One app instead of five. ' : 'All five, although only one was changed. ') + 'Without any limit on machines it would be ' + (3 + 9 / s).toFixed(1) + '.'); }
          for (const e of root.querySelectorAll('input')) e.addEventListener('input', draw); draw();
        },
        read: 'Tick the first box, and compare it with ten machines without the box.'
      },
      {
        title: 'Release and go back',
        intro: 'Three versions of the cart are stored. Which one is live?',
        markup: `<div class="demo-controls"><button type="button" class="rg-n">Release a new version</button><button type="button" class="rg-b">Go back</button></div><div class="demo-stage"><p>stored: <b class="rg-s"></b></p><p>live.json: <b class="rg-l"></b></p></div><p class="demo-readout rg-r" aria-live="polite">v3 is live.</p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let count = 3, live = 3;
          function draw() { G.put($('.rg-s'), Array.from({ length: Math.min(count, 5) }, (_, i) => 'v' + (count - Math.min(count, 5) + 1 + i)).join(', ')); G.put($('.rg-l'), 'v' + live); }
          $('.rg-n').addEventListener('click', () => { count++; live = count; draw(); G.put($('.rg-r'), 'v' + live + ' was built, stored and entered. The others are still there.'); });
          $('.rg-b').addEventListener('click', () => { if (live > Math.max(1, count - 4)) live--; draw(); G.put($('.rg-r'), 'v' + live + ' is live again. Nothing was built. Do not forget to undo the commit in main.'); });
          draw();
        },
        read: 'Going back needs only one tiny file, because nothing was ever overwritten.'
      }
    ],
    prereqs: [['monorepos', 'several packages in one repository'], ['playwright-gitlab-ci', 'jobs, artefacts and dividing in GitLab'], ['mfe-remote-entry-contracts', 'how a shell loads an app']],
    related: ['playwright-gitlab-ci', 'sonarqube-quality-gates-security', 'mfe-independent-deploys-canaries', 'mfe-remote-entry-contracts', 'monorepos'],
    staff: [
      'Run the full pipeline each night, and treat everything it finds that the short one missed as a bug in the pipeline.',
      'Keep the key for the CDN in release jobs on the protected branch only, and have changes to the pipeline reviewed.',
      'Give each app its own environment and its own lock, so that releases do not disturb each other.',
      'Name an owner for the waiting time of a merge request, and show the number every week.'
    ],
    sources: [
      ['GitLab: CI/CD YAML reference, rules:changes, needs, trigger, interruptible', 'https://docs.gitlab.com/ci/yaml/'],
      ['GitLab: Downstream pipelines, dynamic child pipelines', 'https://docs.gitlab.com/ci/pipelines/downstream_pipelines/'],
      ['GitLab: Resource groups', 'https://docs.gitlab.com/ci/resource_groups/'],
      ['GitLab: Deployment safety, outdated deployment jobs', 'https://docs.gitlab.com/ci/environments/deployment_safety/'],
      ['GitLab: Merge trains', 'https://docs.gitlab.com/ci/pipelines/merge_trains/'],
      ['GitLab: Caching, cache key names and protected branches', 'https://docs.gitlab.com/ci/caching/'],
      ['npm: Workspaces', 'https://docs.npmjs.com/cli/v11/using-npm/workspaces']
    ],
    portal: {
      good: ['Affected = changed files, through shared packages, to the apps; an unknown file means everything. On main compare with the **live** commit per app. A plan job writes a child pipeline with one `needs` chain per app. Less work first, then the critical path, then more runners.', 'Build once into a content-hashed folder, check the contract against live versions, release by writing one pointer file per app. Roll back by writing the old name, then revert the commit.'],
      code: { lang: 'yaml', tags: ['ci', 'gitlab-ci', 'micro-frontends', 'architecture'], src: "plan:\n  stage: plan\n  variables: { GIT_DEPTH: \"0\" }\n  script: [node ci/plan.mjs > child.yml]      # only the affected apps, one chain each\n  artifacts: { paths: [child.yml] }\n\napps:\n  stage: run\n  needs: [plan]\n  trigger:\n    include: [{ artifact: child.yml, job: plan }]\n    strategy: depend                          # red in there means red here" }
    }
  });
})();
