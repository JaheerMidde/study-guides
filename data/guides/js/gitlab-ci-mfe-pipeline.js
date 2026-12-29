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
    verified: '2026-12-29',
    goal: 'After this guide you can design a pipeline for a repository with several small apps: only what is affected is built, each app is released on its own, and going back takes seconds.',
    ask: ['How many apps are in the repository, and how many people work on it?', 'How long does it take now, and what takes longest?', 'Are the apps released together or one by one?', 'How does the page know which version of an app it should load?'],
    plain: 'One repository, five small apps that together form one website. A team changes one word in the shopping basket, and everything is built and tested: 40 minutes. How do you make this quick, without releasing something broken?',
    start: {
      know: 'You know that a pipeline consists of jobs, and that a large website can be divided into several apps (micro-frontends).',
      need: 'The quickest job is the one that does not run. So the main question is: **what can this change affect at all?** After that come speed, releasing and going back.'
    },
    words: [
      ['Micro-frontend', 'A part of the website that a team releases on its own.'], ['Shell', 'The frame that loads the parts.'], ['Monorepo', 'Several apps in one repository.'], ['Affected', 'Can behave differently because of this change.'], ['needs', 'This job waits only for these others.'], ['Critical path', 'The longest chain of jobs. It decides about the duration.'], ['Child pipeline', 'A pipeline that another one starts.'], ['Contract', 'What two apps expect of each other.'], ['Pointer file', 'A small file that says: this version is live.'], ['Rollback', 'Go back to the previous version.'],
      ['Cache', 'Files that a later pipeline may use again, if they are still there.'],
      ['Artefact', 'A result that a job hands on. The next job relies on it.'],
      ['Preview environment', 'The new version under an address of its own, before the merge.'],
      ['Smoke test', 'A very short test: does it work at all?']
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
          { word: ['Affected', 'If someone changes `money`, everything is affected that uses `money`, also **indirectly**. So one follows the arrows backwards:'] },
          { play: { id: 'affected', title: 'Try it: who is affected?', js: "const uses = {                       // who uses what\n  shell: ['ui'], cart: ['ui', 'money'], search: ['ui'], orders: ['money'],\n  ui: [], money: ['numbers'], numbers: [],\n};\nconst apps = ['shell', 'cart', 'search', 'orders'];\nconst folderOf = file => /^(?:apps|packages)\\/([^/]+)\\//.exec(file)?.[1];\n\nfunction affected(files) {\n  const found = new Set();\n  for (const file of files) {\n    const name = folderOf(file);\n    if (!name) return [...apps];                     // belongs to nobody: better all\n    found.add(name);\n  }\n  for (const name of found) {                        // also visits those added meanwhile\n    for (const [user, list] of Object.entries(uses)) if (list.includes(name)) found.add(user);\n  }\n  return apps.filter(a => found.has(a));\n}\n\nconsole.log(affected(['apps/search/Box.jsx']));\nconsole.log(affected(['packages/numbers/round.js']));\nconsole.log(affected(['package-lock.json']));", task: 'Why does the last one affect everything, although it belongs to no app?' } },
          'The most important line is `return [...apps]`. **If you do not know, build everything.** One time too many costs minutes, one time too few costs a broken page.',
          { think: { q: 'Would it not be enough to look at folders with `rules: changes`?', a: 'It sees only the folder itself. That `cart` is affected by a change in `packages/money` would have to be entered by hand, and at some point someone forgets it.' } }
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
        title: 'Do not do the same work twice: caching',
        body: [
          'Each job begins on an empty machine. So each one downloads the same 800 packages again. With ten jobs, this happens ten times per push.',
          { word: ['Cache', 'After the job, GitLab puts a folder aside. The next pipeline gets it back. If it is missing, everything still works, only slower.'] },
          { word: ['Artefact', 'A **result**, for example `dist`. The following job relies on it. If it is missing, this job fails.'] },
          'Beginners mix up the two. The question is: is it only for speed, or does someone **need** it? Speed is the cache, need is the artefact.',
          { code: { label: '.gitlab-ci.yml', lang: 'yaml', src: "default:\n  cache:\n    key:\n      files: [package-lock.json]\n    paths: [.npm/]\n    policy: pull\n\ninstall:\n  stage: .pre\n  cache:\n    key:\n      files: [package-lock.json]\n    paths: [.npm/]\n    policy: pull-push\n  script: [npm ci --cache .npm --prefer-offline]", notes: ['**`key: files`**: GitLab calculates a name from the content of the lock file. As long as nothing changes there, the same store is used. After a change there is a new one.', '**`policy: pull`**: only fetch. Without it, every job would also pack and upload the folder at the end, which often takes longer than what you save.', '**`policy: pull-push`** in one single job: it fills the store.'] } },
          '**Why `.npm` and not `node_modules`?** `npm ci` deletes `node_modules` at the beginning. So this store would be thrown away at once. `.npm` contains the downloaded packages, and `npm ci` only has to unpack them.',
          { table: { title: 'What is worth storing?', head: ['What', 'Name depends on'], rows: [['Downloaded packages', 'the lock file'], ['Browsers for Playwright', 'the version of Playwright (or use the ready image)'], ['Results of Nx or Turborepo', 'the content of the source files. The tool does this itself.']] } },
          '**The danger:** a store with a wrong name delivers old things. Then something is green or red, and nobody understands why. If it feels like that, clear the cache once and look whether the result changes.',
          { think: { q: 'Someone uses the name of the branch as the key. What happens with each new branch?', a: 'It starts with an empty store and downloads everything. The packages depend on the lock file and not on the branch, so that is the right key.' } }
        ]
      },
      {
        title: 'A script writes the pipeline',
        body: [
          { word: ['Child pipeline', 'With five apps you do not want to write twenty jobs by hand. The first job works out what is affected and writes a file with exactly these jobs. The second one starts it:'] },
          { lines: { title: '.gitlab-ci.yml', lang: 'yaml', rows: [
            ['plan:', 'The first job. It only decides what has to be done.'],
            ['  stage: plan', 'A stage is a phase of the pipeline. All jobs of one phase run before the next phase begins.'],
            ['  variables: { GIT_DEPTH: "0" }', '`0` means: fetch the whole Git history. The script needs it to compare with `main`.'],
            ['  script: [node ci/plan.mjs > child.yml]', 'Our script prints a finished pipeline as text, and `>` writes it into a file.'],
            ['  artifacts: { paths: [child.yml] }', 'An artifact is a file that GitLab keeps for later jobs.'],
            ['apps:', 'The second job. It starts the pipeline that was just written.'],
            ['  stage: run', 'It belongs to the second phase.'],
            ['  needs: [plan]', 'Wait for `plan`, because the file comes from there.'],
            ['  trigger:', '`trigger` starts another pipeline, the child pipeline.'],
            ['    include: [{ artifact: child.yml, job: plan }]', 'Its description is the file from the job `plan`.'],
            ['    strategy: depend', 'Wait for the child and take over its result. If something is red there, it is red here too.']
          ] } },
          'If nothing is affected, for example with a change to the README, the script writes one tiny job that says "nothing to do". An empty pipeline would be an error.',
          { think: { q: 'Must one build this yourself?', a: 'No. Nx and Turborepo calculate what is affected and also remember results that are already there. The idea behind it is the same, and this is what is asked in the interview.' } }
        ]
      },
      {
        title: 'When a job is red for no reason',
        body: [
          'A pipeline is only useful if people believe it. If it is red once in ten times without reason, everybody simply presses "Retry". Then they also press it when it is right.',
          'How bad is one percent? It sounds like little. But a pipeline is only green if **all** jobs are:',
          { play: { id: 'flaky', title: 'Try it: the small numbers multiply', task: 'From how many jobs on is every second pipeline red, with 2 percent?', js: "const chance = (jobs, percent) => 1 - (1 - percent / 100) ** jobs;\nfor (const percent of [0.5, 1, 2]) console.log(percent + ' % per job:', [5, 20, 40].map(jobs => `${jobs} jobs -> ${Math.round(chance(jobs, percent) * 100)} % red`).join(', '));" } },
          'With 40 jobs at 1 percent, a third of all pipelines is red without any mistake in the code. So first find out **what** kind of failure it was:',
          { table: { title: 'Three kinds', head: ['Kind', 'How you recognise it', 'What you do'], rows: [
            ['the machine', 'network, full disk, runner disappeared', 'repeat automatically: `retry: { max: 2, when: [runner_system_failure, stuck_or_timeout_failure] }`'],
            ['a flaky test', 'green when repeated, without a change', 'set it aside, with a name and a date, and repair it'],
            ['a real mistake', 'red again', 'stop']
          ] } },
          'The line with `when` is decisive. A plain `retry: 2` repeats **everything**, also real mistakes. It hides flaky tests, and each red pipeline takes three times as long.',
          'And measure it: how many jobs became green when repeated without a new commit? Look at this list once a week. The first three entries usually cause most of the trouble.',
          { think: { q: 'A colleague wants to delete a flaky test. Do you agree?', a: 'First ask what it protects. If it is important, set it aside for at most two weeks and repair it. Often it is flaky because the page really has a race. Then it was right.' } }
        ]
      },
      {
        title: 'Do the parts fit together?',
        body: [
          { word: ['Contract', 'Your tests run with code from **one** commit. But a visitor receives a mixture: the new `cart`, with the `shell` from last week. Do they still fit?'] },
          'So before releasing, compare with what is live: are all functions there that the shell calls? Do the shared packages fit, such as React?',
          { play: { id: 'contract', title: 'Try it: fits or does not fit', js: "const shellNeeds = { cart: ['mount', 'unmount'], search: ['mount', 'unmount'] };      // live\n\nfunction check(app, exports, react, liveReact) {\n  const missing = shellNeeds[app].filter(name => !exports.includes(name));\n  if (missing.length) return 'STOP: ' + missing.join(', ') + ' is missing';\n  if (react.split('.')[0] !== liveReact.split('.')[0]) return 'STOP: React ' + react + ' against ' + liveReact;\n  return 'fits';\n}\n\nconsole.log(check('cart', ['mount', 'unmount', 'resize'], '19.3.0', '19.2.1'));\nconsole.log(check('cart', ['mount', 'destroy'], '19.3.0', '19.2.1'));\nconsole.log(check('search', ['mount', 'unmount'], '20.0.0', '19.2.1'));", task: '`unmount` was renamed to `destroy`. How can you do this without a moment in which something is broken?' } },
          { think: { q: 'So how do you rename?', a: 'In three releases: first offer both names, then change the shell, then remove the old one.' } }
        ]
      },
      {
        title: 'Look for holes before the merge',
        body: [
          'A pipeline can also look for security problems. There are three kinds of scans, and each one sees something else:',
          { table: { title: 'Three scans', head: ['Scan', 'Looks at', 'Finds, for example'], rows: [
            ['**Dependencies** (`npm audit`)', 'the versions in the lock file', 'a package with a known hole'],
            ['**Secrets** (Secret Detection, Gitleaks)', 'the changed lines and the history', 'a key for the CDN in the code'],
            ['**Own code** (SAST, for "static application security testing")', 'your source code, without running it', '`innerHTML` with text from outside']
          ] } },
          { code: { label: '.gitlab-ci.yml', lang: 'yaml', src: "include:\n  - template: Jobs/SAST.gitlab-ci.yml\n  - template: Jobs/Secret-Detection.gitlab-ci.yml\n\naudit:\n  needs: []\n  script: [npm audit --omit=dev --audit-level=high]", notes: ['**`include: template`** takes over ready jobs that come with GitLab.', '**`needs: []`**: waits for nobody and starts at once. So it does not make the chain longer.', '**`--omit=dev`**: only packages that reach the visitor. **`--audit-level=high`**: red only from "high" on.'] } },
          '**What should stop the merge?** Secrets always, because each minute counts there. For packages, only high ones that reach the visitor. Otherwise a new entry in a list on Sunday night blocks everybody on Monday, although nobody has changed anything.',
          'So run the scan for packages also **every night** on main. A hole becomes known without any change of yours. If you only look at merge requests, you miss it in an app that nobody touches at the moment.',
          { think: { q: 'The ready GitLab jobs find something, but the pipeline is green. Why?', a: 'They are allowed to fail, and their result is a report. It has to be read, or a rule has to stop the merge. A scan that nobody reads protects nobody.' } }
        ]
      },
      {
        title: 'Look at it before the merge: preview environments',
        body: [
          'A reviewer reads the code, but does not see that the button has slipped. So put each merge request on the network, under an address of its own.',
          { word: ['Preview environment', 'GitLab calls it a **review app**. For each branch there is a copy of the page, with a link in the merge request. After the merge it disappears.'] },
          { code: { label: '.gitlab-ci.yml', lang: 'yaml', src: "preview cart:\n  needs: [build cart]\n  script: [node ci/upload.mjs cart preview/$CI_COMMIT_REF_SLUG]\n  environment:\n    name: preview/$CI_COMMIT_REF_SLUG\n    url: https://$CI_COMMIT_REF_SLUG.preview.example.com\n    on_stop: stop preview\n    auto_stop_in: 1 week\n  rules:\n    - if: $CI_PIPELINE_SOURCE == \"merge_request_event\"\n\nstop preview:\n  variables: { GIT_STRATEGY: none }\n  script: [aws s3 rm --recursive s3://previews/$CI_COMMIT_REF_SLUG]\n  environment:\n    name: preview/$CI_COMMIT_REF_SLUG\n    action: stop\n  rules:\n    - if: $CI_PIPELINE_SOURCE == \"merge_request_event\"\n      when: manual\n      allow_failure: true", notes: ['**`CI_COMMIT_REF_SLUG`** is the name of the branch, made fit for an address: small letters, and hyphens instead of other characters.', '**`environment: url`** puts the button "View app" into the merge request.', '**`on_stop`** and **`auto_stop_in`** clear up: when the branch is deleted, or after a week. Without them you pay for old copies for ever.', '**`GIT_STRATEGY: none`**: do not fetch the code. The branch is perhaps already deleted. So the job may only use commands that need no file from the repository.', '**`allow_failure: true`**: a job that waits for a click must not block the merge.'] } },
          'With micro-frontends there is a peculiarity: only **one** app is new. The preview takes the live shell and the other live apps, and only `cart` from the branch. So you see exactly the mixture that the visitor gets.',
          '**Safety:** a preview is unfinished code. So protect it with a sign-in, tell search engines not to list it (`X-Robots-Tag: noindex`), and connect it to test data, never to real customers.',
          { think: { q: 'The preview works, but the sign-in there fails. What do you suspect?', a: 'The address. The sign-in service has a list of allowed addresses, and the cookie belongs to another domain. A fixed domain for all previews, entered once, helps.' } }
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
          { think: { q: 'Why a file for each app and not one for all?', a: 'If two teams release at the same moment, both read the common file, change their line and write it back. The second one overwrites the first.' } },
          '**Which file may the browser keep?** Releasing over a pointer file only works if the storing times are right. There are two kinds of files:',
          { table: { title: 'Two kinds, two headers', head: ['File', '`Cache-Control`', 'Why'], rows: [
            ['`/cart/8f3a1c/cart.js`', '`public, max-age=31536000, immutable`', 'The name changes with the content. So one year is no risk.'],
            ['`/cart/live.json`, `index.html`', '`no-cache`', 'Always the same name. The browser must **ask** each time whether there is something new.']
          ] } },
          '`no-cache` does not mean "do not store". It means "ask before you use it". Mostly the server only answers `304 Not Modified`, and that is a few bytes.',
          'The classic mistake is the reverse: `index.html` is stored for one day. Then visitors still load the old file names after the release. And if someone has deleted the old folders, they get a white page. So: old folders stay for some weeks.',
          { word: ['Smoke test', 'After the release, a few seconds of checking on the **real** page. The name comes from electronics: switch it on, and see whether smoke rises.'] },
          { lines: { title: 'smoke.spec.js, runs after the pointer was changed', lang: 'js', rows: [
            ["const live = await request.get('/cart/live.json');", 'Ask the pointer.'],
            ['expect((await live.json()).version).toBe(process.env.VERSION);', 'Is really the **new** version live? Otherwise we would test the old one.'],
            ["page.on('pageerror', e => errors.push(e.message));", 'Collect errors in the page.'],
            ["await page.goto('/cart');", 'Open it like a visitor.'],
            ["await expect(page.getByRole('heading', { name: 'Your cart' })).toBeVisible();", 'The app was loaded and drawn.'],
            ['expect(errors).toEqual([]);', 'And no error.']
          ] } },
          'Keep it to three or four checks that only **read**. No test order on the real page. If it is red, the job writes the old name back by itself. Nobody has to be awake for it.'
        ]
      },
      {
        title: 'Two releases at the same second',
        body: [
          'Two changes to `cart` are merged, A and one minute later B. Both pipelines run. B is quicker and writes the pointer file first. Then A is finished and writes **its** version over it. Now the older one is live, and nobody notices it.',
          { play: { id: 'race', title: 'Try it: who writes last?', task: 'Remove the check. What is live at the end?', js: "let live = { commit: 1 };\nconst history = [1, 2, 3];                                  // order on main\nconst isNewer = (a, b) => history.indexOf(a) > history.indexOf(b);\nfunction release(commit, checked) {\n  if (checked && !isNewer(commit, live.commit)) return console.log('commit', commit, '-> skipped,', live.commit, 'is newer');\n  live = { commit };\n  console.log('commit', commit, '-> live');\n}\nrelease(3, true);      // B was quicker\nrelease(2, true);      // A comes late\nconsole.log('live:', live);" } },
          'GitLab has two settings for this, and you need both:',
          { lines: { title: 'The release job', lang: 'yaml', rows: [
            ['release cart:', 'One for each app.'],
            ['  resource_group: cart', 'Only **one** job of this group runs at a time. Others wait. Different apps do not wait for each other.'],
            ['  environment: production', 'GitLab remembers what was released when.'],
            ['  interruptible: false', 'A newer pipeline must not cancel this job in the middle of the release.'],
            ['  script: [node ci/release.mjs cart]', 'Inside, check once more whether what is live is older.']
          ] } },
          'In addition there is the project setting "Prevent outdated deployment jobs". It refuses a release if a newer one has already run. The own check in the script remains anyway: it also protects if someone presses an old job by hand.',
          'The build jobs, on the other hand, should be `interruptible: true`. If someone pushes again, the old pipeline of the merge request is of no use to anyone. This saves a lot of machine time.',
          { think: { q: 'Someone wants to go back to the old version on purpose. Does the check not prevent this?', a: 'It would. So going back is a job of its own. It writes the old name deliberately, with a reason. And it stops automatic releases of this app until the mistake has been repaired.' } }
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
      { wrong: 'Gone back, so finished.', right: 'Undo the commit as well.' },
      { wrong: 'Storing `node_modules` in the cache.', right: '`npm ci` deletes it first. Store `.npm`.' },
      { wrong: 'Handing `dist` on in the cache.', right: 'The cache may be empty. A result that is needed is an artefact.' },
      { wrong: '`index.html` or `live.json` with a long storing time.', right: '`no-cache`. Only files with a hash in the name may stay for a year.' },
      { wrong: '`retry: 2` for every job.', right: 'It hides flaky tests and real mistakes. Only repeat if the machine was to blame.' },
      { wrong: 'Two releases of one app at the same time.', right: '`resource_group` lets them run one after the other, and a check skips the older one.' }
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
      ['Two teams release at the same time. What can go wrong?', 'Each tested with the old version of the other. That is why the contract check happens directly before writing the pointer.'],
      ['Cache or artefact?', 'The cache is only for speed and may be missing. An artefact is a result on which the next job relies.'],
      ['Which `Cache-Control` do you give your files?', 'One year and `immutable` for files with a hash in the name, `no-cache` for the HTML and the pointer file.'],
      ['What do you check after the release?', 'Whether the new version is really live, whether the most important page is drawn, and whether there are errors. Only reading. If it is red, the pointer goes back by itself.'],
      ['Which security scans belong in the pipeline?', 'Secrets, packages and the own code. Secrets always stop the merge. The packages are checked every night as well, because holes become known without a change of ours.'],
      ['How do you deal with a pipeline that is red at random?', 'Separate the kinds: repeat machine failures automatically, set flaky tests aside with a name and a date, never repeat real mistakes. And measure what became green without a change.'],
      ['How do you prevent an older version from overwriting a newer one?', 'One release per app at a time with `resource_group`, and before writing I compare whether what is live is older.']
    ],
    quiz: [
      ['What is affected if a shared package changes?', 'Everything that uses it, also indirectly.'],
      ['What does an unknown file mean?', 'Build everything.'],
      ['With what do you compare on main?', 'With the version that is live.'],
      ['What decides how long you wait?', 'The longest chain.'],
      ['What happens when releasing?', 'A tiny file receives the name of the new folder.'],
      ['What belongs to going back, apart from the file?', 'Undoing the commit.'],
      ['Why is `node_modules` in the cache useless with `npm ci`?', '`npm ci` deletes this folder first.'],
      ['What does `Cache-Control: no-cache` mean?', 'Store it, but ask the server before each use.'],
      ['What removes a preview environment again?', '`on_stop`, and `auto_stop_in` after a fixed time.'],
      ['What must a smoke test check first?', 'That the new version is really live.'],
      ['40 jobs, each red at random in 1 percent. How often is the pipeline red?', 'In about a third of the cases.']
    ],
    takeaways: [
      'The quickest job does not run.',
      'Do not know? Then everything.',
      'Compare with live.',
      'Build once, release with one small file.',
      'Go back, then undo.',
      'Cache for speed, artefact for results.',
      'Hash in the name: one year. Fixed name: always ask.',
      'After the release, check the real page for a few seconds, and go back by yourself.'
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
      ['npm: Workspaces', 'https://docs.npmjs.com/cli/v11/using-npm/workspaces'],
      ['GitLab: Review apps', 'https://docs.gitlab.com/ci/review_apps/'],
      ['GitLab: Static Application Security Testing', 'https://docs.gitlab.com/user/application_security/sast/'],
      ['MDN: Cache-Control', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control']
    ],
    portal: {
      good: ['Affected = changed files, through shared packages, to the apps; an unknown file means everything. On main compare with the **live** commit per app. A plan job writes a child pipeline with one `needs` chain per app. Less work first, then the critical path, then more runners.', 'Build once into a content-hashed folder, check the contract against live versions, release by writing one pointer file per app. Roll back by writing the old name, then revert the commit.'],
      code: { lang: 'yaml', tags: ['ci', 'gitlab-ci', 'micro-frontends', 'architecture'], src: "plan:\n  stage: plan\n  variables: { GIT_DEPTH: \"0\" }\n  script: [node ci/plan.mjs > child.yml]      # only the affected apps, one chain each\n  artifacts: { paths: [child.yml] }\n\napps:\n  stage: run\n  needs: [plan]\n  trigger:\n    include: [{ artifact: child.yml, job: plan }]\n    strategy: depend                          # red in there means red here" }
    }
  });
})();
