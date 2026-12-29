(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('take-home-project', {
    schema: 3,
    id: 'take-home-project',
    track: 'extras',
    order: 42,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'The take-home project: plan it, build it, defend it',
    concepts: ['interview rounds', 'project structure', 'testing', 'communication'],
    build: { time: '4 hours', needs: ['Everything the task names works', 'It starts with two commands on another computer', 'Loading, empty and error states, keyboard, a few tests', 'A README with decisions, limits and next steps'], hints: ['Copy each sentence of the task into a list. Mark what is demanded, what is a wish, and what is unclear.', 'Build one narrow path through everything first: load, show, change, save. Then make it wider.', 'Keep the last hour for errors, tests and the README. Reviewers read this first.'] },
    goal: 'After this guide you can finish a take-home task in a limited time, so that someone who reads it for fifteen minutes wants to talk to you.',
    ask: ['What do reviewers look at **first**?', 'How do you decide what to **leave out**?', 'Which **tests** are worth it in four hours?', 'What are you asked in the **conversation** afterwards?'],
    plain: 'You get a task by email: "Build a small app that lists products, with search and favourites. Please do not spend more than four hours." There is nobody you can ask while you work, and no clock on the wall. What makes a good submission?',
    start: {
      know: 'You know how to build a small app with React or Next.js, and how to test a component.',
      need: 'Take the time limit seriously. The question behind the task is: "How does this person work when nobody is watching?" A small thing that is finished answers it better than a large one that is half done.'
    },
    words: [
      ['Scope', 'What belongs to the task and what does not.'], ['Vertical slice', 'A narrow path through all layers that already works: data, state, page.'], ['README', 'The text file that people open first in a project.'], ['Trade-off', 'A decision in which you gain one thing and give up another.'], ['Smoke test', 'A short test of the most important path: does it start, and does the main thing work?'], ['Boilerplate', 'Code that a tool generates, and that says nothing about you.'],
      ['Definition of done', 'A short list that says when something is really finished.']
    ],
    big: [
      { figure: 'time' },
      { table: { title: 'What is read, and in which order', head: ['Minute', 'The reviewer', 'So you need'], rows: [['1', 'opens the README', 'how to start it, what it can do'], ['2 to 3', 'starts it', 'two commands, no error, no key that is missing'], ['4 to 7', 'clicks, types nonsense, switches off the network', 'empty, loading and error states'], ['8 to 13', 'opens three or four files', 'clear names, small components, logic apart'], ['14 to 15', 'looks at tests and commits', 'a few good tests, understandable steps']] } }
    ],
    lesson: [
      {
        title: 'Read the task like a contract',
        body: [
        { word: ['Scope', 'Divide every sentence into: must, may, unclear.'] },
        { play: { id: 'scope', title: 'Try it: a list of requirements', task: 'Add "Nice to have: dark mode" as a wish. How many must be finished before you begin with it?', js: 'const list = [\n  { text: \'shows products from the API\', kind: \'must\', done: true },\n  { text: \'search by name\', kind: \'must\', done: true },\n  { text: \'favourites survive a reload\', kind: \'must\', done: false },\n  { text: \'sorting\', kind: \'may\', done: false },\n  { text: \'search on the server or in the browser?\', kind: \'unclear\', done: false }\n];\nconst open = kind => list.filter(x => x.kind === kind && !x.done).map(x => x.text);\nconsole.log(\'finish first:\', open(\'must\'));\nconsole.log(\'decide and write down:\', open(\'unclear\'));\nconsole.log(open(\'must\').length ? \'no extras yet\' : \'now the wishes\');' } },
        { think: { q: 'Something is unclear. Do you ask, or decide?', a: 'If it changes the whole solution, ask once, with all questions in one short mail. Otherwise decide, and write the decision into the README: "I search in the browser, because there are only 100 products. With 10,000, I would search on the server." This shows more than a question.' } }
        ]
      },
      {
        title: 'A narrow path first',
        body: [
        { word: ['Vertical slice', 'After the first hour: products are loaded, one can be marked as a favourite, and this survives a reload. It is ugly, but complete.'] },
        { stepper: 'slice' },
        { word: ['Boilerplate', 'Use a generator such as Vite or `create-next-app`, and delete everything you do not need: the logo, the sample page, unused packages.'] },
        { think: { q: 'What is the danger if you build layer by layer: first all types, then all components, then the data?', a: 'You notice only at the end that something does not fit together. If the time is over, you have perfect types and nothing to click. With a slice, you can stop at any moment and still hand in something that works.' } }
        ]
      },
      {
        title: 'A plan for four hours',
        body: [
          '"Four hours" sounds like a lot. Without a plan, three of them go into the first feature. Divide the time beforehand, and write the end of each part on a piece of paper:',
          { table: { title: 'Four hours', head: ['Time', 'What', 'You are finished when …'], rows: [
            ['0:00 to 0:20', 'read, write a list, questions', 'each requirement is a line with "must" or "nice"'],
            ['0:20 to 0:35', 'empty project, first commit', 'it starts, one test runs'],
            ['0:35 to 1:35', 'the narrow path', 'you can load, see and click, still ugly'],
            ['1:35 to 2:30', 'the other "must" lines', 'each one works in the simplest way'],
            ['2:30 to 3:10', 'the edges: empty, loading, error, keyboard', 'you have switched off the network once'],
            ['3:10 to 3:35', 'tests for the main path', 'they are green, and red if you break something'],
            ['3:35 to 4:00', 'README, tidy up, start it fresh in another folder', 'someone else could start it']
          ] } },
          { play: { id: 'plan', title: 'Try it: what if you are late?', task: 'It is 2:00, and only half of the "must" lines work. Which line do you cut?', js: "const plan = [['plan', 20], ['set up', 15], ['narrow path', 60], ['other musts', 55], ['edges', 40], ['tests', 25], ['README and check', 25]];\nconst spent = { 'narrow path': 95 };                    // it took longer than planned\nlet time = 0;\nfor (const [name, minutes] of plan) {\n  time += spent[name] ?? minutes;\n  const over = time > 240;\n  console.log(`${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}`, name, over ? '<- after the end! Cut something BEFORE this' : '');\n}" } },
          'The last part is the one that must never be cut. A project without a README that does not start is not looked at any further. So if you are late, cut features and not the end.',
          'And decide beforehand what you do when the time is up. For example: "I stop after four hours and write down what is missing." This is honest, and most companies like it better than a weekend of secret extra work.',
          { think: { q: 'After two hours you notice that your structure is wrong. Do you begin again?', a: 'Almost never. Finish it and write in the README what you would do differently. A finished project with an honest sentence beats a half-finished better one.' } }
        ]
      },
      {
        title: 'Structure that can be read quickly',
        body: [
        { lines: { title: 'Enough for a small app', lang: 'text', rows: [
          ['src/api.js', 'All requests, with checks of the answer. The only file that knows addresses.'],
          ['src/favourites.js', 'Pure functions and the storage. No React in it, so it is easy to test.'],
          ['src/useProducts.js', 'A hook: data, loading, error.'],
          ['src/ProductList.jsx', 'The page part. Gets data, shows them.'],
          ['src/ProductList.test.jsx', 'The test beside the file that it tests.']
        ] } },
        'More folders are not better. A reviewer should guess correctly where something is.',
        { think: { q: 'Should you use Redux, a design system or a monorepo to show what you can do?', a: 'No. Tools without a reason count against you, because people see how you would decide in the team. Choose the simplest thing that is enough, and write in the README from which point on you would take something larger.' } }
        ]
      },
      {
        title: 'The edges',
        body: [
        'Every submission shows the good case. The difference lies here:',
        { ordered: ['**Empty:** no result for the search, no favourites yet.', '**Loading:** something with the size of the content, so that nothing jumps.', '**Error:** a message and a way to try again.', '**Keyboard:** all functions can be reached, and the focus is visible.', '**Narrow window:** 360 pixels wide, nothing sticks out.', '**Broken storage:** a private window or strange data in `localStorage` do not crash the app.'] },
        { play: { id: 'store', title: 'Try it: storage that cannot crash', task: 'Give `load` the text `{"a":1}`. What should come out, and what does come out?', js: 'function load(text) {\n  try {\n    const data = JSON.parse(text);\n    return Array.isArray(data) ? data.filter(x => typeof x === \'string\') : [];\n  } catch {\n    return [];\n  }\n}\nconsole.log(load(\'["a","b"]\'));\nconsole.log(load(\'["a",5,null]\'));\nconsole.log(load(\'not json\'), load(null));' } },
        { think: { q: 'Why does `load(null)` work without a special case?', a: '`localStorage.getItem` gives `null` if nothing was stored. `JSON.parse(null)` turns it into the text "null" and returns `null`. This is not an array, so the function returns an empty list. Write a test for it, because nobody sees this at first glance.' } }
        ]
      },
      {
        title: 'A few good tests',
        body: [
        { word: ['Smoke test', 'One test that uses the app like a person: products appear, search, mark one, it is in the favourites.'] },
        { ordered: ['One test for the main path.', 'One for the error: the request fails, the message appears, "Try again" works.', 'Some small ones for pure functions with edge cases.'] },
        'That is enough for four hours. Test what a person notices, and not the inside: no test should break because you rename a state.',
        { think: { q: 'You have no time for tests. What do you do?', a: 'Write one for the main path anyway: ten lines. Then list in the README which ones you would add next. No test at all is a frequent reason for rejection, while missing completeness is not.' } }
        ]
      },
      {
        title: 'Check it with fresh eyes',
        body: [
          'Before you send it, change your role. You are now the reviewer, tired, with nine other projects to read. Go through your own work with this list:',
          { word: ['Definition of done', 'A short list, written **before** the end. It protects you from the feeling "it is nearly finished", which can last for days.'] },
          { ordered: ['**Clone it into a new folder** and follow your own README word by word. This finds the missing file and the forgotten package.', '**Read every file once from top to bottom**, as in a code review. Delete `console.log`, commented-out code and unused files.', '**Look at the names.** `data2`, `handleStuff` and `temp` are quickly replaced and stand out badly.', '**Use it without a mouse** for one minute.', '**Look for your own keys and personal data** in the code and in the history of Git.'] },
          { play: { id: 'done', title: 'Try it: a check by program', task: 'Which of these can no program check for you?', js: "const files = {\n  'src/api.js': \"const KEY = 'sk_live_123';\\nexport const load = () => fetch('/api');\",\n  'src/List.jsx': \"console.log(data2);\\n// const old = 1;\\nexport default List;\",\n  'README.md': '# Products\\n\\nnpm install\\nnpm run dev',\n};\nconst rules = [[/console\\.log/, 'console.log left'], [/sk_live|api_key|password\\s*=/i, 'looks like a SECRET'], [/^\\s*\\/\\/ (const|let|return|if)/m, 'commented-out code'], [/\\b(data2|temp|foo|handleStuff)\\b/, 'weak name']];\nfor (const [file, text] of Object.entries(files)) for (const [pattern, message] of rules) if (pattern.test(text)) console.log(file.padEnd(14), message);\nif (!/node/i.test(files['README.md'])) console.log('README.md     ', 'which version of Node?');" } },
          'If a key has been in a commit, deleting the line is not enough. It remains in the history. Make it invalid at the provider and create a new one.',
          'Then sleep on it if there is time, and read the README once more in the morning. Most people find something in the first two minutes.',
          { think: { q: 'You find a small mistake an hour after sending it. What do you do?', a: 'Write one line: "I have seen that the search ignores capital letters. The correction is in the last commit." Do not change anything secretly. Finding your own mistakes makes a good impression.' } }
        ]
      },
      {
        title: 'README and commits',
        body: [
        { word: ['README', 'One screen: start it, what it does, decisions, what is missing, time used.'] },
        { word: ['Trade-off', '"I keep the favourites in `localStorage`. It is simple and works without an account. The price: they exist only in this browser."'] },
        'Commit in steps that make sense: "Load and show products", "Add search", "Handle errors". One single commit "done" hides how you work.',
        { think: { q: 'You used code from an AI assistant or from another project. Do you say so?', a: 'Yes, in one sentence. If the task does not mention AI, ask before you begin. In the conversation, you must be able to explain and change every line. Anyone who hides it is usually found out there.' } }
        ]
      }
    ],
    deeper: [
      { title: 'The conversation afterwards', body: [
        'Expect three kinds of questions. "Why did you do it like this?" Name the alternative and the reason. "What if there were 100,000 products?" Go through the layers: server, transfer, list, state. "Please add X now." They want to see whether you find your way in your own code. Read it again on the evening before.'
      ] },
      { title: 'When a task is too much', body: [
        'Four hours are usual, a weekend is not. If the task is much larger, you may say so politely, suggest a smaller part, or ask for another form of interview. If it looks like a real feature of the company, ask how the result will be used.'
      ] },
      { title: 'Put it online?', body: [
        'A running version helps the reviewer, if it costs you ten minutes and the company has not forbidden it. Do not publish the text of the task, and no keys. Many companies ask you to keep the repository private.'
      ] },
      { title: 'Accessibility as a sign', body: [
        'Many submissions fail at simple things: a heart without a name, a search field without a label. Run Lighthouse or axe once at the end. It takes two minutes. If you mention in the README that you tested with the keyboard, the reviewer will try it.'
      ] }
    ],
    walk: [
      'A README that answers all questions of the reviewer. Copy the structure, not the words:',
      { code: { label: 'README.md', lang: 'text', src: '# Product list\n\nnpm install\nnpm run dev        (Node 22 or newer)\nnpm test\n\n## What it does\nLists products, searches by name, keeps favourites after a reload.\n\n## Decisions\n- Search runs in the browser: there are 100 products. From about 2,000 I would ask the server.\n- Favourites are in localStorage: no account needed, but only in this browser.\n- No state library: two hooks are enough here.\n\n## Tests\nMain path, failed request, and the storage functions with broken data.\n\n## Not done\n- Sorting (a wish in the task). I would add it to the URL together with the search.\n- Pictures are not optimised.\n\n## Time\nAbout 4 hours: 1 plan and slice, 2 features and states, 1 tests and README.', notes: ['**The commands come first.** Try them in a new folder before you send it.', '**Each decision has a reason and a limit.** These are the questions of the next conversation.', '**"Not done"** shows that you noticed it. Otherwise the reviewer believes that you forgot it.'] } },
      { list: ['Before sending: clone it into an empty folder, and start it as described.', 'Search for `console.log`, `TODO` and unused files.', 'Is there a key or a password in the code or in the history?', 'Use it once with the keyboard only, and once without a network.'] }
    ],
    mistakes: [
      { wrong: 'Ten features, and none of them finished.', right: 'Everything demanded, complete and tidy. Then stop.' },
      { wrong: 'Secretly using twenty hours.', right: 'Keep to the limit, and say what you would do next.' },
      { wrong: 'A generated README with the text of the tool.', right: 'One screen in your own words.' },
      { wrong: 'Only the good case.', right: 'Empty, loading, error, keyboard, narrow window.' },
      { wrong: 'Forgetting your own code before the conversation.', right: 'Read it again, and think of three improvements.' },
      { wrong: 'Working until the last minute on a feature, and then writing the README in a hurry.', right: 'Keep the last 25 minutes free: README, a fresh start in another folder, tidying up.' }
    ],
    say: [
      'I started by splitting the brief into must-haves, nice-to-haves and open questions, and I wrote my assumptions into the README.',
      'Then I built a vertical slice, so there was always something that worked, and extended it. The last hour was reserved for error states, tests and documentation.',
      'I kept the stack small on purpose. For this size, two hooks are enough. I would add server-side search and a query library once the data grows.',
      'With more time, I would first do the sorting in the URL, then image optimisation, and an end-to-end test for the main path.'
    ],
    follow: [
      ['What would you change for 100,000 products?', 'The server searches, sorts and returns pages with a cursor. The search goes into the URL and is debounced. The list renders only visible rows. The favourites are stored as ids on the server.'],
      ['Which part are you not happy with?', 'Name something real, with the reason and the repair. "The hook does loading and caching. I would separate them." "Everything is fine" sounds as if you had not looked again.'],
      ['Why did you not use TypeScript?', 'If the job uses it, take it. If you left it out, say honestly why, for example the time, and show with comments or JSDoc that you think in types.'],
      ['How would you bring this into production?', 'A pipeline that runs lint, types and tests, a preview for each pull request, error reporting, and a small measurement of loading time. Then release in steps.'],
      ['How did you divide your time?', 'Have the answer ready: about a quarter for the narrow path, a quarter for the other requirements, a third for edges and tests, the rest for README and checking. And say what you left out on purpose.']
    ],
    quiz: [
      ['What does a reviewer open first?', 'The README.'],
      ['What do you do with an unclear requirement?', 'Decide, and write the reason down. Ask only if it changes everything.'],
      ['What is a vertical slice?', 'A narrow path through all layers that already works.'],
      ['Which test do you write if there is time for only one?', 'The one for the main path.'],
      ['What do you do directly before sending?', 'Clone it into an empty folder and start it as the README says.'],
      ['You are running late. What do you cut?', 'A feature. Never the README, the check in a fresh folder, or the test of the main path.']
    ],
    takeaways: [
      'Must, may, unclear.',
      'One narrow path first.',
      'The edges make the difference.',
      'A few tests, as a person would use it.',
      'README: start, decisions, limits.'
    ],
    figures: [
      { id: 'time', viewBox: '0 0 360 130', title: 'Four hours', desc: 'Half an hour plan, one hour slice, one and a half hours features and states, one hour tests and README.', caption: 'The last hour is fixed. If something takes longer, leave out a wish and not the README.',
        svg: `${B(4, 30, 46, 56, 'f-yellow', 'plan')}${B(54, 30, 84, 56, 'f-green', 'slice')}${B(142, 30, 126, 56, 'f-blue', 'features', 'and edges')}${B(272, 30, 84, 56, 'f-purple', 'tests', 'README')}${['0', '0:30', '1:30', '3:00', '4:00'].map((s, i) => T([14, 52, 140, 270, 340][i], 110, s, 'd-dim d-small d-mid')).join('')}` }
    ],
    steppers: [
      { id: 'slice', viewBox: '0 0 360 160', title: 'Always something that works', desc: 'First a narrow slice through data, state and page, then more slices beside it.',
        svg: frames([[1, 'After the first hour: products are loaded and shown. All three layers exist, and it works.'], [2, 'The second slice: the search. The app works again.'], [3, 'The third one: favourites that survive a reload. If the time were over now, you could send it.']].map(([n, t]) => [t, `${['page', 'state', 'data'].map((s, r) => T(6, 38 + r * 48, s, 'd-dim d-small') + [0, 1, 2].map(c => B(56 + c * 100, 12 + r * 48, 92, 40, c < n ? 'f-green' : 'f-grey d-dash', c < n ? ['load', 'search', 'favourites'][c] : '')).join('')).join('')}`])) }
    ],
    demos: [],
    prereqs: [['job-board', 'loading, states and errors'], ['rtl-jest-vitest-behaviour', 'tests as a person uses the app'], ['git-basics', 'commits'], ['ai-assisted-coding-round', 'working with an assistant openly']],
    related: ['rtl-jest-vitest-behaviour', 'job-board', 'ai-assisted-coding-round', 'debugging-unknown-code-round', 'frontend-testing-strategy'],
    staff: ['The README is a small design document. Write it as one.', 'Name the risks of your solution yourself.', 'Show what you would not build, and why.'],
    sources: [
      ['GitHub Docs: About the repository README file', 'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes'],
      ['Testing Library: Guiding principles', 'https://testing-library.com/docs/guiding-principles'],
      ['Vite: Getting started', 'https://vite.dev/guide/']
    ],
    portal: { good: ['Split the brief into must, may and unclear, build a vertical slice first, and reserve the last quarter of the time for error states, tests and the README.', 'README: commands, what it does, decisions with reasons and limits, what is not done, time used. A test for the main path and one for a failed request. Start it once from an empty folder.'], code: { lang: 'jsx', tags: ['take-home', 'testing'], src: 'test(\'search and mark a favourite\', async () => {\n  render(<App loadProducts={async () => [{ id: \'a\', name: \'Pen\' }, { id: \'b\', name: \'Bag\' }]} />);\n  await userEvent.type(await screen.findByLabelText(\'Search\'), \'pen\');\n  expect(screen.queryByText(\'Bag\')).not.toBeInTheDocument();\n  await userEvent.click(screen.getByRole(\'button\', { name: \'Add Pen to favourites\' }));\n  expect(screen.getByRole(\'button\', { name: \'Remove Pen from favourites\' })).toBeVisible();\n});' } }
  });
})();
