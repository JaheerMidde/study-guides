(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: main branch, folders on the CDN, the pointer file, the visitor.
  const fr = (main, dirs, ptr, seen, note, k = 'd-dim') => `${T(90, 22, 'main branch', 'd-dim d-small d-mid')}${B(12, 34, 156, 92, main[0], [main[1], 'd-bold d-small'], [main[2], S])}
    ${T(272, 22, 'folders on the CDN', 'd-dim d-small d-mid')}${['a1', 'b2'].map((h, i) => B(194, 34 + i * 48, 156, 44, dirs.includes(h) ? 'f-purple' : 'f-none', dirs.includes(h) ? [`tickets/${h}/`, M] : ['', M])).join('')}
    ${T(454, 22, 'live/tickets.json', 'd-dim d-small d-mid')}${B(376, 34, 156, 92, ptr[0], [`hash: ${ptr[1]}`, 'd-mono d-small d-bold'], [ptr[2], S])}
    ${T(636, 22, 'a new visitor gets', 'd-dim d-small d-mid')}${B(558, 34, 150, 92, seen[0], [seen[1], 'd-bold d-small'], [seen[2], S])}
    ${A(ptr[1] === 'a1' ? 'M376 80 C362 80 366 56 354 56' : 'M376 80 C362 80 366 104 354 104')}${A('M532 80 H554')}${T(360, 158, note, k + ' d-mid')}`;
  // One bar in a time chart: start and end in minutes.
  const bar = (y, s, e, c, name) => `<rect class="${c}" x="${150 + s * 34}" y="${y}" width="${(e - s) * 34}" height="22" rx="4"/>${T(158 + s * 34, y + 16, name, R)}`;

  registerGuide('gitlab-ci-mfe-pipeline', {
    schema: 2,
    id: 'gitlab-ci-mfe-pipeline', track: 'js', order: 35, level: 'Hard',
    title: 'Design a fast, trustworthy GitLab CI pipeline for a micro-frontend repository',
    concepts: ['ci', 'gitlab-ci', 'micro-frontends', 'architecture'],
    verified: '2026-12-25',
    goal: 'A zoo\'s website is one repository with five small apps. Every change waited 16 minutes, even a new colour on the map. Then the team made it fast by building only what changed, and a finished fix for the ticket page was never released, with every light on green. By the end of this guide you will be able to design a pipeline that builds only what a change can affect, find what really decides the waiting time, check that a new version fits what is live, release each app on its own, and go back within seconds, and stay back.',
    question: ['Design a fast, trustworthy GitLab CI pipeline for a micro-frontend repository.'],
    ask: [
      'How do you decide **which apps** a change affects, and what do you do when you are not sure?',
      'What makes the pipeline **faster**: more runners, `needs`, or less work?',
      'How do you know that a new version fits the versions that are **live** at that moment?',
      'How do you release one app without touching the others, and how do you **go back**?'
    ],
    plain: 'Several teams keep their parts of one website in one repository. How do you test and release each part quickly, without testing everything every time, and without missing something that breaks?',
    expects: [
      'That you work with the **dependency graph** and not with folder names, and that anything unknown means "build everything".',
      'That you talk about the **longest chain** of jobs and measure it, before you ask for more machines.',
      'That you compare the main branch with **what is live** and not with the previous commit.',
      'That you build once, keep every version, and release by changing **one small file** for each app.',
      'That you check a remote against the live shell, and a new shell against all live remotes.'
    ],
    words: [
      ['Micro-frontend', 'A part of a website that one team builds and releases on its own.'],
      ['Shell and remote', 'The shell is the outer app with the menu. A remote is an app that the shell loads while the page runs.'],
      ['Monorepo', 'One repository that holds several apps and the packages they share.'],
      ['Workspace', 'A folder in the monorepo with its own `package.json`. npm links the workspaces to each other.'],
      ['Affected', 'An app is affected when the change touches it, or touches something that it uses, directly or not.'],
      ['Job and runner', 'A job is one piece of work in the pipeline. A runner is the machine that does it.'],
      ['`needs`', 'A list of jobs that this job waits for. Without it, a job waits for the whole stage before it.'],
      ['Critical path', 'The longest chain of jobs that wait for each other. No number of runners makes the pipeline shorter than this.'],
      ['Child pipeline', 'A pipeline that is started by a job of another one. Its configuration can be written by a script a moment earlier.'],
      ['Contract', 'What the shell and a remote promise each other: function names, and versions of shared packages.'],
      ['Content hash', 'A short text computed from the bytes of a file. The same bytes always give the same hash.'],
      ['Pointer', 'A small file that says which version is live. Releasing means changing it.'],
      ['Resource group', 'A GitLab lock: only one job with the same group name runs at a time.'],
      ['Merge train', 'A queue in which GitLab tests each merge request together with the ones in front of it.']
    ],
    prereqs: [['monorepos', 'workspaces and shared packages'], ['playwright-gitlab-ci', 'jobs, artifacts, shards and caches in GitLab'], ['mfe-remote-entry-contracts', 'how a shell loads a remote']],
    analogy: {
      title: 'the feeding round',
      paras: [
        'Marsh End Zoo prepares food in one kitchen for many houses. If the recipe for the otters changes, only the otters\' food has to be tasted again. If the flour changes, everything with flour in it must be tasted. And if nobody knows what was changed in the store room last night, the head keeper has all of it tasted. That is not waste, it is the only safe answer.',
        'On the wall hangs a board for each house: "today: mixture 12". A new mixture is cooked, tasted and put on the shelf first, and only then does somebody change the number on the board. If an animal gets ill, they write the old number again, because mixture 11 is still on the shelf. But they also have to change the recipe book. Otherwise the next cook makes mixture 12 again, exactly as the book says.'
      ]
    },
    figures: [
      {
        id: 'graph', viewBox: '0 0 720 290', title: 'Who uses what: the graph decides',
        desc: 'Three packages on the left: money, basket and ui. Basket uses money. Five apps on the right: tickets, shop, shell, animals and map. Tickets and shop use basket and ui. Shell and animals use ui. Map uses nothing. The packages money and basket and the apps tickets and shop are marked, because money was changed.',
        caption: 'One line in `money` was changed. No app imports `money` directly, but **tickets and shop** use it through `basket`. A rule that looks at folders would miss both.',
        svg: `${B(12, 24, 120, 50, 'f-orange', ['money', 'd-bold'], ['changed', S])}${B(200, 24, 120, 50, 'f-orange', ['basket', 'd-bold'])}${B(200, 160, 120, 50, 'f-grey', ['ui', 'd-bold'])}
          ${B(480, 10, 220, 42, 'f-orange', ['tickets: build', 'd-bold d-small'])}${B(480, 66, 220, 42, 'f-orange', ['shop: build', 'd-bold d-small'])}${B(480, 122, 220, 42, 'f-grey', ['shell: skip', R])}${B(480, 178, 220, 42, 'f-grey', ['animals: skip', R])}${B(480, 234, 220, 42, 'f-grey', ['map: skip', R])}
          ${A('M132 49 H196')}${A('M320 49 C390 49 400 31 476 31')}${A('M320 49 C390 49 400 87 476 87')}
          ${[31, 87, 143, 199].map(y => L(`M320 185 C400 185 400 ${y + (y < 100 ? 10 : 0)} 480 ${y + (y < 100 ? 10 : 0)}`)).join('')}${T(150, 262, 'map uses no shared package', 'd-dim d-small d-mid')}`
      },
      {
        id: 'chart', viewBox: '0 0 720 300', title: 'The same three ticket jobs in two pipelines',
        desc: 'Two time charts, one unit is one minute. Top: all five apps with stages on four runners. The check of tickets runs from 1 to 4, the build from 1 to 3, then nothing until minute 8 while the map is still being built, then the end-to-end tests from 8 to 14, and the pipeline ends at 16. Bottom: only tickets, with needs. The end-to-end tests start at minute 3 and end at 9.',
        caption: 'On top, the finished ticket build **waited five minutes** for the slow build of the map, an app that nobody had changed.',
        svg: `${T(14, 24, 'all five apps, with stages, 4 runners', 'd-bold d-small')}${T(14, 56, 'check', R)}${T(14, 84, 'build', R)}${T(14, 112, 'e2e', R)}
          ${bar(40, 1, 4, 'f-blue', 'tickets')}${bar(68, 1, 3, 'f-blue', 'tickets')}${bar(68, 4, 8, 'f-grey', 'map (slow)')}${bar(96, 8, 14, 'f-blue', 'tickets')}${bar(96, 14, 16, 'f-grey', '… shop')}
          <rect class="f-red d-dash" x="252" y="96" width="170" height="22" rx="4"/>${T(337, 112, 'waiting', 'd-bad d-small d-mid')}
          ${T(14, 164, 'only tickets, with needs', 'd-bold d-small')}${T(14, 196, 'check', R)}${T(14, 224, 'build', R)}${T(14, 252, 'e2e', R)}
          ${bar(180, 1, 4, 'f-green', 'tickets')}${bar(208, 1, 3, 'f-green', 'tickets')}${bar(236, 3, 9, 'f-green', 'tickets')}
          ${[0, 4, 8, 12, 16].map(m => T(150 + m * 34, 288, m + ' min', 'd-dim d-small d-mid')).join('')}${L('M150 272 H694', ' d-dash')}${T(14, 138, 'the pipeline ends at 16', S)}${T(500, 252, 'the pipeline ends at 9', S)}`
      },
      {
        id: 'times', viewBox: '0 0 720 232', title: 'What each change to the pipeline brought',
        desc: 'Two bars for each design, to scale: waiting time and runner minutes. All apps with stages: 16 minutes wait, 45 runner minutes. All apps with needs: 14 and 45. Only tickets with needs: 9 and 12. Only tickets, end-to-end tests in three parts: 5.5 and 13.5.',
        caption: '`needs` alone saved two minutes. **Less work** saved five more, and a quarter of the machine time is left. Then only the longest chain was in the way.',
        svg: `${T(14, 22, 'pipeline', 'd-bold d-small')}${T(250, 22, 'wait (blue) and runner minutes (grey)', 'd-bold d-small')}
          ${[['all apps, stages', 16, 45], ['all apps, needs', 14, 45], ['only tickets, needs', 9, 12], ['only tickets, e2e in 3 parts', 5.5, 13.5]].map(([n, w, m], i) => `${T(14, 56 + i * 48, n, R)}<rect class="f-blue" x="250" y="${36 + i * 48}" width="${w * 8.6}" height="17" rx="3"/>${T(258 + w * 8.6, 49 + i * 48, w + ' min', R)}<rect class="f-grey" x="250" y="${56 + i * 48}" width="${m * 8.6}" height="17" rx="3"/>${T(258 + m * 8.6, 69 + i * 48, String(m), S)}`).join('')}`
      },
      {
        id: 'lost', viewBox: '0 0 720 250', title: 'How a finished fix was never released',
        desc: 'Two commits on main. The first fixes tickets, but its pipeline fails because of a network problem. The second changes the map. Compared with the previous commit, only the map has changed, so only the map is released. Compared with the commit that is live, tickets and map have changed, so both are released.',
        caption: 'Comparing with **the previous commit** forgets everything that failed before. Comparing with **the live commit** forgets nothing.',
        svg: `${B(12, 20, 180, 56, 'f-green', ['live now', 'd-bold d-small'], ['tickets 1, map 1', S])}${B(270, 20, 180, 56, 'f-red', ['commit: fix tickets', 'd-bold d-small'], ['pipeline failed: network', S])}${B(528, 20, 180, 56, 'f-blue', ['commit: new map', 'd-bold d-small'], ['this pipeline', S])}
          ${A('M192 48 H266')}${A('M450 48 H524')}
          ${A('M600 80 C600 118 378 118 364 82', '-bad')}${T(482, 128, 'against the previous commit: map', 'd-bad d-small d-mid')}
          ${A('M640 80 C640 196 104 196 100 82', '-good')}${T(360, 190, 'against the live commit: tickets and map', 'd-good d-small d-mid')}
          ${T(360, 232, 'both pipelines are green; only one releases the fix', 'd-warn d-small d-mid')}`
      },
      {
        id: 'both', viewBox: '0 0 720 230', title: 'The contract check looks at what is live',
        desc: 'Left: a new build of tickets is checked against the shell that is live now. Right: a new build of the shell is checked against all four remotes that are live now. Below, the example: a shell with React 20 is refused because all four live remotes ask for React 19.',
        caption: 'A visitor never gets "everything from this commit". They get a **mix**: the new app and the versions of all others that happen to be live.',
        svg: `${B(12, 30, 140, 56, 'f-blue', ['tickets', 'd-bold'], ['new build', S])}${B(210, 30, 120, 56, 'f-green', ['shell', 'd-bold'], ['live', S])}${A('M152 58 H206')}
          ${L('M360 16 V160', ' d-dash')}
          ${B(388, 30, 120, 56, 'f-blue', ['shell', 'd-bold'], ['new build', S])}${['tickets', 'shop', 'animals', 'map'].map((n, i) => `${B(588, 10 + i * 38, 120, 32, 'f-green', [`${n}, live`, R])}${A(`M508 58 C550 58 546 ${26 + i * 38} 584 ${26 + i * 38}`)}`).join('')}
          ${B(60, 176, 600, 40, 'f-red', ['map: needs react ^19.0.0, the shell gives 20.0.0', M])}`
      }
    ],
    steppers: [{
      id: 'release', viewBox: '0 0 720 172', title: 'Release, go back, and stay back',
      desc: 'Seven frames, each with the main branch, the folders on the CDN, the pointer file and what a new visitor gets. 1: a1 is live. 2: a change is merged and folder b2 is uploaded, visitors still get a1. 3: the pointer changes to b2. 4: the pay button fails for visitors. 5: rollback, the pointer says a1 again. 6: somebody merges a map change, main still holds the bad code, and the pipeline releases b2 again. 7: the bad commit is reverted on main, so main and live agree and nothing is released.',
      svg: `<g class="step-frame" data-caption="Step 1: version a1 of the ticket app is live. The pointer file live/tickets.json says a1. The shell reads the pointer and loads the app from the folder tickets/a1.">${fr(['f-blue', 'old code', 'same as live'], ['a1'], ['f-green', 'a1', 'points to a1'], ['f-green', 'tickets a1', 'works'], 'live and main agree')}</g>
        <g class="step-frame" data-caption="Step 2: a change is merged. The pipeline builds it once, tests it, and uploads the result into a new folder. Its name comes from the content: b2. Nobody uses this folder yet, so an upload that stops half way hurts nobody.">${fr(['f-blue', 'new code', 'tests passed'], ['a1', 'b2'], ['f-green', 'a1', 'still the old one'], ['f-green', 'tickets a1', 'works'], 'uploaded, but not released')}</g>
        <g class="step-frame" data-caption="Step 3: the contract is checked once more against the live shell. Then the pointer is replaced: b2, and the previous version a1 is written next to it. This one small file is the release. No other app is touched.">${fr(['f-blue', 'new code', 'same as live'], ['a1', 'b2'], ['f-green', 'b2', 'previous: a1'], ['f-green', 'tickets b2', 'new visitors'], 'released with one small file')}</g>
        <g class="step-frame" data-caption="Step 4: the error report shows it after four minutes: on one kind of phone the pay button does nothing. No test had that phone. This will happen from time to time, whatever the pipeline looks like.">${fr(['f-blue', 'new code', 'same as live'], ['a1', 'b2'], ['f-orange', 'b2', 'previous: a1'], ['f-red', 'tickets b2', 'cannot pay'], 'now the time to go back is what counts', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 5: the rollback writes a1 into the pointer again. The folder a1 is still there, so nothing is built and nothing is tested again. The next visitor gets the old version as soon as the short cache time of the pointer is over.">${fr(['f-orange', 'new code', 'not live any more'], ['a1', 'b2'], ['f-green', 'a1', 'previous: b2'], ['f-green', 'tickets a1', 'works again'], 'back within seconds', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: one hour later somebody merges a change to the map. The pipeline compares main with what is live. For tickets they differ, because main still holds the bad code. So it releases the bad version again.">${fr(['f-red', 'new code', 'the bad code is here'], ['a1', 'b2'], ['f-red', 'b2', 'released again'], ['f-red', 'tickets b2', 'cannot pay, again'], 'the pipeline did exactly what main says', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 7: what should have followed the rollback: the commit is reverted on main. Now main and live hold the same code for tickets. The next pipeline finds nothing to release for this app, and the squad can look for the bug in peace.">${fr(['f-green', 'reverted', 'same as live'], ['a1', 'b2'], ['f-green', 'a1', 'points to a1'], ['f-green', 'tickets a1', 'works'], 'rollback first, then revert', 'd-good')}</g>`
    }],
    bigPicture: [
      'Two words in the question pull in different directions. **Fast** means doing less. **Trustworthy** means that nothing was left out. A good answer explains how you do less and can still prove that nothing is missing.',
      { figure: 'graph' },
      'The plan has four parts. Find out what a change can affect, from the graph of packages. Run only that, in the shortest chain. Check each result against what is live and not against its neighbours in the repository. Then release each app with one small file that can be changed back. The first two parts make it fast, and the last two make it safe to be fast.'
    ],
    stepsIntro: ['Marsh End Zoo runs `zoo.example`. The repository holds a shell and four remotes: tickets, shop, animals and map. They share three packages: `ui`, `basket` and `money`. Odile leads the platform squad, and Kwame leads the squad for tickets and shop. A small version of this repository was built for the guide, with npm workspaces, git and esbuild, and every script below was run in it with Node 24.24.0. The waiting times come from a **small model of a runner pool** with made-up job lengths. The GitLab files were checked against GitLab\'s own schema, but **no GitLab server was used**.'],
    steps: [
      {
        title: 'find out what a change can affect',
        body: [
          'GitLab can look at folders: `rules: changes: [apps/tickets/**/*]`. That is a good start for a small repository. But a folder rule does not know that tickets uses `basket`, and that basket uses `money`. You have to write each of these links into the rules by hand, and one day someone adds a package and forgets.',
          'The links already exist, in the `package.json` files. So let a script read them. Take the changed files, find their workspaces, then add everyone who uses these workspaces, again and again, until nothing new is found. In the first walk this takes about 30 lines. Tools such as Nx and Turborepo do the same and more. Use one of them when you have many packages.',
          'The important line is the one for **files that belong to nobody**: the lockfile, the pipeline files, the compiler settings. For them, everything is affected. When a script has to guess, it should guess "all". A build too many costs minutes. A build too few costs a broken page, and the pipeline would be green.'
        ]
      },
      {
        title: 'compare with what is live, not with the previous commit',
        body: [
          { figure: 'lost' },
          'In a merge request the question is clear: what differs from the target branch? On the main branch it is not. The GitLab documentation says that in a branch pipeline, `rules:changes` compares with the previous commit. If the pipeline of the previous commit failed, was cancelled or was never started, its changes are not looked at again.',
          'This is what happened at the zoo. The fix for the ticket page was merged, and the job failed because of a network problem. Ten minutes later a change to the map was merged. Its pipeline compared with the commit before, saw only the map, and was green. The ticket fix was on main, everybody believed it was live, and it was not.',
          'So write the commit into the pointer file of each app when you release it. On main, ask for each app: what has changed between **the commit that is live** and now? In the test repository, the first question answered "map" and the second "map, tickets". This also means that a pipeline on main may be cancelled at any time. The next one picks up what was left.'
        ]
      },
      {
        title: 'make the longest chain shorter',
        body: [
          { figure: 'chart' },
          'With stages, every job waits for the slowest job of the stage before, also when it has nothing to do with it. With `needs`, a job names the jobs it really waits for. It sounds like the big win, but look at the numbers before you promise anything.',
          { figure: 'times' },
          'In the model with four runners, `needs` alone brought the pipeline from 16 to 14 minutes. Building only tickets brought it to 9. More runners would not help any more: with 20 of them it is still 9, because install, build and end-to-end tests of tickets must run one after the other, 1 + 2 + 6 minutes. This chain is the **critical path**. Splitting the end-to-end tests into three parts made it 5.5 minutes, at the price of a little more machine time.',
          'So measure in this order. Remove work that is not needed. Then find the longest chain and shorten it. Only then buy machines, and only when jobs really wait for a free one.'
        ]
      },
      {
        title: 'let a script write the pipeline',
        body: [
          'With five apps and four jobs each, a hand-written file has 20 jobs that are almost the same. GitLab can start a **child pipeline** from a file that a job wrote a moment earlier. The first job, `plan`, computes the affected apps and writes only their jobs. The second one starts the child and, with `strategy: mirror`, takes over its result. Without a strategy, the job that starts the child is green as soon as the child exists, whatever happens in it later.',
          'A small thing that is easy to forget: a pipeline with no jobs is not valid. When only a text file has changed, the script writes one job that says "no app is affected".',
          'Give the jobs that release `interruptible: false`, and all others `true`. Then a new push cancels old tests, but never a release that has started.',
          { callout: { kind: 'version', paras: ['`strategy: mirror` was introduced in GitLab 18.2. On an older server use `strategy: depend`, which the documentation now calls "not recommended". Resource groups and child pipelines are part of the free tier. Merge trains, in the staff part, need Premium or Ultimate.'] } }
        ]
      },
      {
        title: 'check the mix that visitors will get',
        body: [
          { figure: 'both' },
          'All tests of a merge request use code from the same commit. A visitor never does. When tickets is released, it meets the shell that has been live since last week. So the contract check compares the new build with **the live versions**: does it export the functions that the shell calls, and does it accept the version of React that the shell gives?',
          'It has to work in both directions. A new remote is checked against the live shell. A new shell is checked against all live remotes. In the test repository, a shell with React 20 was refused with four lines, one for each remote that still asked for version 19. That is the right moment to learn it.',
          'Run the check twice: early, in the build job, because it is quick, and again right before the release. Between the two, another app may have been released. And do not call this "tested together". It checks names and versions. Whether the basket still adds up is a question for a few end-to-end tests, in which the new build runs inside the live shell.'
        ]
      },
      {
        title: 'build once, release with one small file',
        body: [
          'Build the app one time, keep the result as an artifact, and use exactly these bytes for the preview, the tests and the release. The folder on the CDN gets its name from the content. In the test, two builds of the same code gave the same name, 124807bb71. When a build date was written into the file, every build got a new name. So keep dates, random values and the address of the environment out of the bundle, and pass settings when the page loads.',
          { table: { title: 'Two kinds of files, two kinds of caching', head: ['File', 'Changes', 'Cache'], rows: [
            ['`tickets/124807bb71/index.js`', 'never', 'one year, `immutable`'],
            ['`live/tickets.json`', 'with every release', 'a few seconds, or ask every time']
          ], note: 'Upload the folder first and change the pointer afterwards. In the other order, some visitors are sent to a file that is not there yet.' } },
          'Use **one pointer file for each app**. With one shared file, two release jobs read it, change it and write it back, and the second one overwrites the first. In a small test, the new ticket version was simply gone. If you must share a file, all release jobs need the same `resource_group`, so that they run one after the other.'
        ]
      },
      {
        title: 'go back, and stay back',
        body: [
          { stepper: 'release' },
          'A rollback here is a change of one file, because the old folder still exists. The script checks that, writes the old hash into the pointer, and is done. In the test repository this took less than a tenth of a second. For a visitor, add the cache time of the pointer.',
          'Keep the old folders for some weeks, not only for rollbacks. Somebody who opened the page this morning still loads pieces of the old version this afternoon.',
          'Then comes the part that many teams miss. After a rollback, main and live are different, and the next pipeline does its job: it releases main again. The test showed exactly this. After the rollback the plan was "release tickets", and after a revert of the commit it was "nothing to do". So the instructions for an emergency have two lines: roll back, then revert.'
        ]
      }
    ],
    stepsAfter: ['The order in which to introduce this at work is not the order of the steps. Begin with the pointer files and the rollback, because they make every later mistake cheap. Then build only what is affected, first as a dry run next to the full pipeline.'],
    staffIntro: 'A staff-level answer adds four points: how to prove that nothing is skipped by mistake, who may release, what happens between two green merge requests, and whose job the pipeline is.',
    staffPoints: [
      { title: 'Prove that "affected" is right', body: [
        'For a few weeks, run the full pipeline as well and compare. Every app that fails there and was not on the list is a missing link. Typical ones are a file read by path, a type that is imported from another app, or an environment variable.',
        'Afterwards keep one full run each night. If it finds something that the short runs missed, treat it as a bug in the pipeline, and not only as a bug in the app.'
      ] },
      { title: 'The pipeline is a way into production', body: [
        'Whoever can change a job can use what the job can reach. So the key for the CDN must exist only in release jobs on the protected main branch, never in merge requests. Short-lived tokens for one job are better than a stored key. Files in `ci/` need a review by the platform squad.',
        { callout: { kind: 'staff', paras: ['A shared cache is part of this. By default, GitLab keeps the caches of protected and other branches apart, so that a merge request cannot leave a prepared file for the release. Do not switch that off to save a minute.'] } }
      ] },
      { title: 'Two green changes can be red together', body: [
        'One merge request renames a function in `basket`, and another one uses the old name in shop. Both are green, and main is broken after both are merged. A merge train prevents this: each merge request is tested together with those in front of it.',
        'It costs waiting time and a paid tier. Without it, keep the time between the test and the merge short, and agree that a broken main is repaired or reverted at once, before anything else.'
      ] },
      { title: 'Separate environments, separate history', body: [
        'Name the environment for each app, such as `production/tickets`. GitLab has a setting that stops outdated deployment jobs: an older one fails when a newer deployment of the same environment has started. With one environment for all apps, a release of the map can stop a slower release of tickets that has nothing to do with it.',
        'It also gives every squad its own list of releases, with its own way back. And it answers the question that is asked in every incident: what changed in the last hour?'
      ] }
    ],
    walks: [
      { label: 'ci/affected.mjs: which apps does this change touch?', lang: 'js',
        code: `// ci/affected.mjs: which apps must be built for this change?   node ci/affected.mjs <base commit>
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';

const folders = ['apps', 'packages'].flatMap(dir => readdirSync(dir).map(name => \`\${dir}/\${name}\`));
const uses = new Map(folders.map(folder => {
  const pkg = JSON.parse(readFileSync(\`\${folder}/package.json\`, 'utf8'));
  return [folder, Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })];
}));
const nameOf = folder => JSON.parse(readFileSync(\`\${folder}/package.json\`, 'utf8')).name;

export function affected(base) {
  const files = execFileSync('git', ['diff', '--name-only', \`\${base}...HEAD\`], { encoding: 'utf8' }).split('\\n').filter(Boolean);
  const hit = new Set();
  for (const file of files) {
    if (file.startsWith('docs/') || file.endsWith('.md')) continue;          // cannot change a build
    const folder = folders.find(f => file.startsWith(f + '/'));
    if (!folder) return folders.filter(f => f.startsWith('apps/'));          // lockfile, CI, unknown: build everything
    hit.add(folder);
  }
  for (const folder of hit)                                                  // a Set also visits what is added on the way
    for (const [other, names] of uses) if (names.includes(nameOf(folder))) hit.add(other);
  return [...hit].filter(f => f.startsWith('apps/')).sort();
}

if (import.meta.main) console.log(affected(process.argv[2]).join('\\n'));

// changed file                      affected apps in the test repository
// apps/map/src/index.js             apps/map
// packages/money/src/index.js       apps/shop apps/tickets                        (through basket)
// packages/ui/src/index.js          apps/animals apps/shell apps/shop apps/tickets
// package-lock.json                 all five
// docs/readme.md                    none
//
// main: the fix for tickets did not get released, then the map was changed
// node ci/affected.mjs HEAD~1             apps/map
// node ci/affected.mjs <live commit>      apps/map apps/tickets`,
        notes: [
          'The three dots in `base...HEAD` ask for the changes since the two lines of history parted. So new commits on the target branch do not count as changes of this merge request.',
          'The loop at the end adds to the set while it walks through it. JavaScript visits elements that are added on the way, so links over several packages are followed without any extra code.',
          '`import.meta.main` is true when the file was started directly. It needs a recent Node version.'
        ] },
      { label: '.gitlab-ci.yml and the script that writes the child pipeline', lang: 'yaml',
        code: `# .gitlab-ci.yml
stages: [plan, apps]

workflow:
  auto_cancel: { on_new_commit: interruptible }
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH

plan:
  stage: plan
  image: node:24
  interruptible: true
  variables: { GIT_DEPTH: "0" }          # git diff needs the history
  script: [node ci/pipeline.mjs > child.yml]
  artifacts: { paths: [child.yml] }

apps:
  stage: apps
  trigger:
    include:
      - artifact: child.yml
        job: plan
    strategy: mirror                     # this job fails when the child pipeline fails

# ---- ci/templates.yml, copied to the top of child.yml
default:
  image: node:24
  interruptible: true

.node:
  stage: test
  needs: []
  cache:
    key: { files: [package-lock.json] }
    paths: [.npm/]
  before_script: [npm ci --cache .npm --prefer-offline]

# ---- ci/pipeline.mjs
// ci/pipeline.mjs: writes the child pipeline.   node ci/pipeline.mjs > child.yml
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { affected } from './affected.mjs';

const { CI_MERGE_REQUEST_DIFF_BASE_SHA: base } = process.env;
const live = app => existsSync(\`cdn/live/\${app}.json\`) ? JSON.parse(readFileSync(\`cdn/live/\${app}.json\`, 'utf8')).commit : null;

// merge request: what does this change touch?   main: what differs from the version that is live?
const apps = base
  ? affected(base).map(folder => folder.slice(5))
  : readdirSync('apps').filter(app => !live(app) || affected(live(app)).includes(\`apps/\${app}\`));

const jobs = app => \`
check-\${app}:
  extends: .node
  script: [npm run check -w @zoo/\${app}]
build-\${app}:
  extends: .node
  script: [npm run build -w @zoo/\${app}, node ci/contract.mjs \${app}]
  artifacts: { paths: [dist/\${app}/] }
e2e-\${app}:
  extends: .node
  needs: [build-\${app}]
  script: [npm run e2e -w @zoo/\${app}]\${base ? '' : \`
release-\${app}:
  extends: .node
  needs: [check-\${app}, build-\${app}, e2e-\${app}]
  interruptible: false
  script: [node ci/contract.mjs \${app}, node ci/release.mjs \${app}]
  environment: { name: production/\${app} }
  resource_group: production/\${app}\`}
\`;

console.log(\`\${readFileSync('ci/templates.yml', 'utf8')}
\${apps.map(jobs).join('') || 'nothing-to-do:\\n  script: [echo "no app is affected"]\\n'}\`);`,
        notes: [
          'Both jobs without a `needs` list of their own take `needs: []` from the template and start at once. The end-to-end tests wait only for the build of their own app, and the release waits for all three.',
          'In the lab, the folder `cdn/` stands for the bucket behind the CDN. In real use, the plan job reads the pointer files over the network. If one cannot be read, stop with an error. Treating it as "never released" would only cost a build, but "nothing has changed" would be wrong.',
          'The parent file and three generated ones are valid against GitLab\'s schema. That checks the shape, not the behaviour.'
        ] },
      { label: 'ci/contract.mjs: does it fit what is live?', lang: 'js',
        code: `// ci/contract.mjs: does this build fit what is live right now?   node ci/contract.mjs <app>
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import semver from 'semver';

const read = path => JSON.parse(readFileSync(path, 'utf8'));
const app = process.argv[2], isShell = app === 'shell';

// contracts/tickets.json: { "exports": ["mount", "unmount"], "needs": { "react": "^19.0.0" } }
const names = isShell ? readdirSync('contracts').map(f => f.slice(0, -5)).filter(n => n !== 'shell-gives') : [app];
const gives = read(isShell ? 'contracts/shell-gives.json' : 'cdn/live/shell-gives.json');   // { "react": "19.1.0" }

const problems = [];
for (const name of names) {
  const { exports, needs } = read(\`contracts/\${name}.json\`);
  const file = isShell ? \`cdn/\${name}/\${read(\`cdn/live/\${name}.json\`).hash}/index.js\` : \`dist/\${name}/index.js\`;
  const remote = await import(pathToFileURL(resolve(file)));
  for (const fn of exports)
    if (typeof remote[fn] !== 'function') problems.push(\`\${name}: the shell calls \${fn}(), it is not in the build\`);
  for (const [pkg, range] of Object.entries(needs))
    if (!semver.satisfies(gives[pkg] ?? '0.0.0', range)) problems.push(\`\${name}: needs \${pkg} \${range}, the shell gives \${gives[pkg] ?? 'none'}\`);
}
console.log(problems.join('\\n') || \`\${app} fits\`);
process.exitCode = problems.length ? 1 : 0;

// node ci/contract.mjs tickets      tickets fits
// after unmount was renamed:        tickets: the shell calls unmount(), it is not in the build
// a shell with React 20:            animals: needs react ^19.0.0, the shell gives 20.0.0
//                                   map: needs react ^19.0.0, the shell gives 20.0.0
//                                   shop: needs react ^19.0.0, the shell gives 20.0.0
//                                   tickets: needs react ^19.0.0, the shell gives 20.0.0`,
        notes: [
          'The check loads the real build and looks at what it exports. Reading the source code would not notice a name that got lost while bundling.',
          'It loads the file in Node, so the remote must not touch `window` or `document` while it is loading, only inside `mount`. That is a good rule for remotes in any case.',
          'To upgrade React, go in small steps: each remote first says that it accepts both versions, for example `^19.0.0 || ^20.0.0`, and is released. Then the shell can change.'
        ] },
      { label: 'ci/release.mjs and ci/rollback.mjs', lang: 'js',
        code: `// ci/release.mjs: node ci/release.mjs <app>        cdn/ stands for the bucket behind cdn.zoo.example
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';

export function upload(app, bytes) {
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 10);
  const path = \`cdn/\${app}/\${hash}/index.js\`;
  if (!existsSync(path)) { mkdirSync(\`cdn/\${app}/\${hash}\`, { recursive: true }); writeFileSync(path, bytes); }
  return hash;                                    // the same bytes always get the same address
}

export function point(app, hash, commit) {        // one small file for each app: cdn/live/tickets.json
  mkdirSync('cdn/live', { recursive: true });
  const live = \`cdn/live/\${app}.json\`;
  const { previous, ...before } = existsSync(live) ? JSON.parse(readFileSync(live, 'utf8')) : {};
  writeFileSync(live + '.new', JSON.stringify({ hash, commit, previous: before }));
  renameSync(live + '.new', live);                // readers see the old file or the new one, never half
}

if (import.meta.main) {
  const app = process.argv[2];
  const hash = upload(app, readFileSync(\`dist/\${app}/index.js\`));
  point(app, hash, process.env.CI_COMMIT_SHA);
  console.log(\`\${app} -> \${hash}\`);
}

// ci/rollback.mjs: node ci/rollback.mjs <app>
import { readFileSync } from 'node:fs';
import { point } from './release.mjs';

const app = process.argv[2];
const { hash, commit } = JSON.parse(readFileSync(\`cdn/live/\${app}.json\`, 'utf8')).previous;
readFileSync(\`cdn/\${app}/\${hash}/index.js\`);       // stops here if the old files are gone
point(app, hash, commit);
console.log(\`\${app} -> \${hash}\`);

// two builds of the same code:             tickets -> 124807bb71    tickets -> 124807bb71
// two builds with the date in the bundle:  tickets -> b4821d9516    tickets -> 4ed4068abd
//
// what does the plan say?   after the commit: release-tickets    after the release: nothing-to-do
//                           after the rollback: release-tickets  after the revert:  nothing-to-do
//
// one shared pointer file, two releases at the same time:  {"tickets":"t1","map":"m2"}    tickets t2 is lost
// the same two, one after the other:                       {"tickets":"t2","map":"m2"}`,
        notes: [
          'The pointer keeps the commit next to the hash. After a rollback it holds the **old** commit again. That is why the next plan sees a difference between live and main.',
          '`renameSync` replaces a file in one step on a local disk. A bucket replaces an object as a whole, too, but has no rename: write the pointer directly, and upload the folder before it.',
          'Only one step back is stored. For more, read the list of deployments in GitLab, or keep a history file for each app.'
        ] }
    ],
    demos: [
      {
        title: 'What does this change cost?',
        intro: 'Choose the changed file, the design of the pipeline and the number of runners. The demo follows the links between the packages and then plays the jobs in a small model of a runner pool.',
        markup: `<div class="demo-controls"><label>Changed file <select class="pl-file"><option value="map">apps/map</option><option value="tickets" selected>apps/tickets</option><option value="money">packages/money</option><option value="ui">packages/ui</option><option value="all">package-lock.json</option><option value="none">docs/readme.md</option></select></label><label>Runners <input type="number" class="pl-run" min="1" max="20" value="4"></label><label><input type="checkbox" class="pl-aff"> only affected apps</label><label><input type="checkbox" class="pl-needs"> needs, not stages</label><label><input type="checkbox" class="pl-shard"> end-to-end tests in 3 parts</label></div>
          <p>Apps in the pipeline: <strong class="pl-apps"></strong></p><div class="pl-chart" aria-hidden="true"></div><p>Waiting time <strong class="pl-wait"></strong>, runner minutes <strong class="pl-min"></strong></p><p class="demo-readout pl-read" aria-live="polite"></p>`,
        css: '.pl-chart{display:grid;gap:2px;overflow-x:auto;padding:.4em 0}.pl-row{position:relative;height:1.35em;min-width:22em}.pl-job{position:absolute;top:0;height:1.25em;border-radius:4px;background:#1e3a5f;border:1px solid #60a5fa;color:#e5e7eb;font-size:.72rem;line-height:1.25em;padding:0 .3em;white-space:nowrap;box-sizing:border-box}.pl-job.is-e2e{background:#3b2a5c;border-color:#c4b5fd}:root[data-theme="light"] .pl-job{background:#dbeafe;border-color:#1d4ed8;color:#111827}:root[data-theme="light"] .pl-job.is-e2e{background:#ede9fe;border-color:#6d28d9}.demo-controls input[type="number"]{width:4.5em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const uses = { shell: ['ui'], tickets: ['ui', 'basket'], animals: ['ui'], map: [], shop: ['ui', 'basket'], basket: ['money'], ui: [], money: [] };
          const minutes = { shell: [2, 2, 4], tickets: [3, 2, 6], animals: [2, 1, 3], map: [2, 4, 3], shop: [3, 2, 5] }, all = Object.keys(minutes);
          function affected(file) {
            if (file === 'all') return all;
            if (file === 'none') return [];
            const hit = new Set([file]);
            for (const h of hit) for (const [name, list] of Object.entries(uses)) if (list.includes(h)) hit.add(name);
            return all.filter(a => hit.has(a));
          }
          function plan(apps, needs, shard) {
            const jobs = [{ name: 'install', min: 1, needs: [] }];
            for (const a of apps) jobs.push({ name: 'check ' + a, min: minutes[a][0], needs: ['install'] }, { name: 'build ' + a, min: minutes[a][1], needs: ['install'] });
            const before = jobs.slice(1).map(j => j.name);
            for (const a of apps) for (let i = 1; i <= (shard ? 3 : 1); i++)
              jobs.push({ name: 'e2e ' + a + (shard ? ' ' + i : ''), min: shard ? minutes[a][2] / 3 + 0.5 : minutes[a][2], needs: needs ? ['build ' + a] : before });
            return apps.length ? jobs : [];
          }
          function play(jobs, runners) {
            const end = new Map(), todo = [...jobs], free = Array(runners).fill(0), done = [];
            let now = 0;
            while (todo.length) {
              for (let i = 0; i < todo.length;) {
                const j = todo[i], r = free.findIndex(t => t <= now);
                if (r < 0) break;
                if (j.needs.every(n => end.has(n) && end.get(n) <= now)) { free[r] = now + j.min; end.set(j.name, now + j.min); done.push({ ...j, r, s: now }); todo.splice(i, 1); } else i++;
              }
              if (todo.length) now = Math.min(...[...end.values()].filter(t => t > now));
            }
            return { done, wait: Math.max(0, ...end.values()) };
          }
          const show = n => n.toLocaleString('en-GB', { maximumFractionDigits: 1 });
          function run() {
            const hit = affected($('.pl-file').value), apps = $('.pl-aff').checked ? hit : all;
            const jobs = plan(apps, $('.pl-needs').checked, $('.pl-shard').checked), runners = Math.min(20, Math.max(1, Math.floor(Number($('.pl-run').value)) || 1));
            const { done, wait } = play(jobs, runners), many = play(jobs, 200).wait;
            G.put($('.pl-apps'), apps.length ? apps.join(', ') : 'none');
            const rows = [...new Set(done.map(j => j.r))].sort((a, b) => a - b);
            G.put($('.pl-chart'), rows.map(r => G.el('div', { class: 'pl-row' }, done.filter(j => j.r === r).map(j => {
              const box = G.el('span', { class: 'pl-job' + (j.name.startsWith('e2e') ? ' is-e2e' : ''), title: `${j.name}: ${show(j.min)} min` }, j.name);
              box.style.left = j.s / wait * 100 + '%'; box.style.width = j.min / wait * 100 + '%'; box.style.overflow = 'hidden';
              return box;
            }))));
            G.put($('.pl-wait'), show(wait) + ' min');
            G.put($('.pl-min'), show(jobs.reduce((s, j) => s + j.min, 0)));
            const extra = apps.filter(a => !hit.includes(a)).length;
            G.put($('.pl-read'), (!apps.length ? 'Nothing to build. The child pipeline has one job that says so.'
              : wait > many + 0.01 ? `With enough runners this would take ${show(many)} min, so here jobs wait for a free runner.`
              : 'More runners would not help: this is the longest chain of jobs.') + (extra ? ` ${extra} of the apps cannot be affected by this change.` : ''));
          }
          $('.pl-run').addEventListener('input', run);
          for (const s of ['.pl-file', '.pl-aff', '.pl-needs', '.pl-shard']) $(s).addEventListener('change', run);
          run();
        },
        read: 'The job lengths are invented, and each part of a split test run needs half a minute more to start. Begin with apps/tickets and switch on one box after the other. Then try packages/money, which no app uses directly.'
      },
      {
        title: 'What will main release next?',
        intro: 'Two apps, one main branch. Commit, let pipelines pass or fail, and roll back. Then change the question that the pipeline asks.',
        markup: `<div class="demo-controls"><label>On main, compare with <select class="mr-base"><option value="prev">the previous commit</option><option value="live">the commit that is live</option></select></label><button type="button" class="mr-t">Commit to tickets</button><button type="button" class="mr-m">Commit to map</button><button type="button" class="mr-ok">Pipeline passes</button><button type="button" class="mr-bad">Pipeline fails</button><button type="button" class="mr-back">Roll back tickets</button><button type="button" class="mr-rev">Revert tickets on main</button><button type="button" class="mr-reset">Start again</button></div>
          <div class="demo-stage"><p>On main: <strong class="mr-main"></strong></p><p>Live: <strong class="mr-live"></strong></p><p>The next pipeline would release: <strong class="mr-next"></strong></p></div><p class="demo-readout mr-read" aria-live="polite"></p>`,
        css: '.demo-stage .mr-next{text-decoration:underline;text-underline-offset:.2em}',
        js(root, G) {
          const $ = s => root.querySelector(s), apps = ['tickets', 'map'];
          let history, live, before, count;
          const head = () => history.at(-1);
          const next = () => { const base = $('.mr-base').value === 'live' ? live : history.at(-2) ?? head(); return apps.filter(a => head()[a] !== base[a]); };
          const say = o => apps.map(a => `${a} ${o[a]}`).join(', ');
          function show(text) {
            const list = next(), differ = apps.filter(a => head()[a] !== live[a]);
            G.put($('.mr-main'), say(head())); G.put($('.mr-live'), say(live));
            G.put($('.mr-next'), list.length ? list.join(' and ') : 'nothing');
            const missing = differ.filter(a => !list.includes(a));
            G.put($('.mr-read'), text + (missing.length ? ` Watch out: ${missing.join(' and ')} on main is not live, and the next pipeline would not notice.` : ''));
          }
          const commit = app => { history.push({ ...head(), [app]: ++count[app] }); show(`Merged: ${app} ${count[app]}.`); };
          function reset() {
            history = [{ tickets: 1, map: 1 }]; live = { tickets: 1, map: 1 }; before = { tickets: 1, map: 1 }; count = { tickets: 1, map: 1 };
            show('Main and live agree.');
          }
          $('.mr-t').addEventListener('click', () => commit('tickets'));
          $('.mr-m').addEventListener('click', () => commit('map'));
          $('.mr-ok').addEventListener('click', () => {
            const list = next();
            for (const a of list) if (live[a] !== head()[a]) { before[a] = live[a]; live[a] = head()[a]; }
            show(list.length ? `The pipeline is green and released ${list.join(' and ')}.` : 'The pipeline is green and released nothing.');
          });
          $('.mr-bad').addEventListener('click', () => show('The pipeline failed. Nothing was released.'));
          $('.mr-back').addEventListener('click', () => { [live.tickets, before.tickets] = [before.tickets, live.tickets]; show(`Rolled back: tickets ${live.tickets} is live. Main has not changed.`); });
          $('.mr-rev').addEventListener('click', () => { history.push({ ...head(), tickets: live.tickets }); show('Main now holds the same tickets code as live.'); });
          $('.mr-base').addEventListener('change', () => show('The question has changed.'));
          $('.mr-reset').addEventListener('click', reset);
          reset();
        },
        read: 'Try this first: commit to tickets, pipeline fails, commit to map, pipeline passes. Then do the same with "the commit that is live". For the second lesson, release tickets, roll back, commit to map and let the pipeline pass.'
      }
    ],
    mistakes: [
      { wrong: '`rules: changes` for each app folder is enough.', right: 'It misses apps that use a changed package, directly or through another one. Compute the list from the dependency graph.' },
      { wrong: 'If a changed file belongs to no app, there is nothing to build.', right: 'The lockfile and the pipeline files belong to no app and can change all of them. Unknown means everything.' },
      { wrong: '`needs` makes the pipeline fast.', right: 'In the model it saved 2 of 16 minutes. Less work saved more, and then the longest chain is the limit.' },
      { wrong: 'All tests are green, so the new version fits.', right: 'They ran with code from one commit. A visitor gets the new app with the live versions of all others.' },
      { wrong: 'Build again for production, with the production settings.', right: 'Then you release bytes that nobody tested. Build once and pass the settings when the page loads.' },
      { wrong: 'One manifest file for all apps is simpler.', right: 'Two releases at the same time overwrite each other. Use one file for each app, or one lock for all.' },
      { wrong: 'After the rollback the incident is over.', right: 'Main still holds the bad code, and the next pipeline releases it again. Revert it as well.' }
    ],
    say: [
      'I would start with what a change can affect. A small script takes the changed files, finds their packages and follows the dependency graph to the apps. Files that belong to nobody, like the lockfile, mean everything. A planning job writes a child pipeline with only those apps in it.',
      'For speed I look at the longest chain and not at the number of jobs. First I remove work that is not needed, then I use needs so that an app never waits for another one, and then I split the slowest link, usually the end-to-end tests. More runners help only while jobs wait for a free one.',
      'For trust, each app is built once, into a folder that is named after its content. Before the release I check it against what is live: the functions that the shell calls, and the shared versions. A new shell is checked against all live remotes. Then the release changes one small pointer file for this app.',
      'A rollback changes that file back, so it takes seconds, and then we revert the commit. Otherwise the next pipeline releases the bad version again. On main I compare with the commit that is live and not with the previous one, so a release that failed is picked up by the next pipeline.'
    ],
    follow: [
      ['Would you use Nx or Turborepo and not your own script?', 'With more than about ten packages, yes. They know the graph, and they can also reuse results of earlier builds. The script is useful to explain the idea and for a small repository. In both cases I decide myself what we compare with, because the tool cannot know which version is live.'],
      ['Why not one repository for each micro-frontend?', 'Then there is no "affected" question, and every squad is free. But a change to a shared package needs a release and an update in every repository, and old versions stay for months. I would choose one repository while the squads change shared code often, and split when they rarely do.'],
      ['How do you test a merge request in the real page?', 'The pipeline uploads the build into its folder without touching the pointer. The live shell on a test address accepts an override, for example a cookie that says "tickets from this folder". So one new app runs with the live versions of the others, which is the mix we want to test. On the public address, such an override has to be refused.'],
      ['Two squads release at the same moment. What can go wrong?', 'With one pointer file for each app, nothing in the files. But the two new versions have never met each other. The contract check right before the release catches names and versions. For a change that needs both sides, I release in two steps, so that every version works with the old and the new neighbour.'],
      ['How do you keep the pipeline fast after a year?', 'I watch two numbers each week: how long people wait for a merge request, and how long the longest chain is for each app. When one grows by a fifth, the owner of that app gets a ticket. Without an owner, every pipeline becomes slow again, one harmless job at a time.']
    ],
    quiz: [
      ['`money` changes. `basket` uses it, and tickets and shop use `basket`. Which apps are built?', 'Tickets and shop. The graph is followed over several links.'],
      ['Only the lockfile changes. Which apps are built?', 'All. The file belongs to no app, and it can change what is installed for every one of them.'],
      ['Install 1 minute, build 2, end-to-end tests 6, check 3. With `needs` and many runners, how long is the wait?', 'Nine minutes: install, build and tests one after the other. The check runs next to them.'],
      ['On main, the pipeline for a tickets fix failed. The next commit changes the map. What does `rules:changes` see?', 'Only the map, because it compares with the previous commit. The fix is not released.'],
      ['Why is the pointer changed after the folder is uploaded?', 'Otherwise visitors are sent to files that do not exist yet.'],
      ['You put the build date into the bundle. What happens to the folder name?', 'It is new for every build, also when the code did not change. You can no longer see that two builds are the same.'],
      ['Tickets was rolled back an hour ago. Someone merges a map change. What can happen?', 'The pipeline sees that tickets on main differs from live and releases the bad version again, unless the commit was reverted.']
    ],
    takeaways: [
      'Compute what is affected from the dependency graph, and treat unknown files as "everything".',
      'On main, compare each app with the commit that is live.',
      'Remove work first, then shorten the longest chain, then add runners.',
      'A planning job can write a child pipeline that holds only the affected apps.',
      'Check a new build against the live versions, in both directions, and again right before the release.',
      'Build once, name the folder after its content, and keep old folders for weeks.',
      'Release with one pointer file for each app, so that squads cannot overwrite each other.',
      'After a rollback, revert the commit, or the next pipeline brings the problem back.'
    ],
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
      good: [
        'Compute affected apps from the dependency graph (unknown file = everything), compare main with the **live** commit, and generate a child pipeline with `needs`. Shorten the critical path before adding runners.',
        'Build once into a content-hashed folder, check the contract against live versions, release with one pointer file per app. Roll back by changing it, then revert the commit.'
      ],
      code: { lang: 'yaml', tags: ['ci', 'gitlab-ci', 'micro-frontends', 'architecture'], src: "plan:\n  script: [node ci/pipeline.mjs > child.yml]\n  artifacts: { paths: [child.yml] }\napps:\n  trigger:\n    include: [{ artifact: child.yml, job: plan }]\n    strategy: mirror" }
    }
  });
})();
