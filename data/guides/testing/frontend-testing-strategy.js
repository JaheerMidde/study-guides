(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('frontend-testing-strategy', {
    schema: 3,
    id: 'frontend-testing-strategy',
    track: 'testing',
    order: 2,
    level: 'Medium',
    title: 'A testing strategy for a frontend: pyramid, trophy and what to test where',
    concepts: ['testing', 'architecture', 'devops', 'quality'],
    verified: '2026-12-29',
    goal: 'After this guide you can plan which tests a frontend needs, what each kind finds, and what runs when.',
    ask: ['What is the difference between the **pyramid** and the **trophy**? Which one do you follow?', 'Which faults does **no** test with a pretended API find?', 'What runs for each **pull request**, what at night, and what after the release?', 'The team has 400 slow browser tests, and nobody trusts them. What do you do **first**?'],
    plain: 'You can test a small function, a whole component, or the complete website in a real browser. Where should most of the tests be, and why not simply test everything in the browser?',
    start: {
      know: 'You have seen a simple test with `expect(…).toBe(…)`, and you know React components. The guide before decided for one feature. New here is the plan for a whole project.',
      need: 'There are several kinds of tests. Each finds other faults and costs a different amount. A strategy only means: for each kind of fault, choose the **cheapest** test that finds it.'
    },
    words: [
      ['Static check', 'Types and lint rules: they find faults without running the program.'], ['Unit test', 'Tests one small function on its own.'], ['Component test', 'Shows a part of the page and operates it like a person.'], ['End-to-end test', 'Operates the complete website in a real browser. Short: E2E.'], ['Contract test', 'Checks whether the API really answers as we assume.'], ['Mock', 'A stand-in, for example a pretended API.'], ['Flaky test', 'Sometimes green, sometimes red, although nothing has changed.'], ['Pipeline', 'The checks that run automatically for each change.'], ['Smoke test', 'A few quick checks after the release: is it alive?'],
      ['Storybook', 'A workshop: each component alone, in all its states.'],
      ['Preview environment', 'A copy of the website for one pull request, with its own address.']
    ],
    big: [
      { figure: 'trophy' },
      { table: { title: 'What does each kind cost and find?', head: ['Kind', 'Time per test', 'Finds'], rows: [['static checks', 'almost nothing', 'wrong names, forgotten cases'], ['unit', '1 ms', 'mistakes in calculations'], ['component', '50 ms', 'buttons that do nothing, missing messages'], ['E2E', '10 s', 'parts that do not fit together']] } }
    ],
    lesson: [
      {
        title: 'Start with the faults',
        body: [
          'Do not ask "how many tests do we need?", but "**which faults do we have, and what finds them?**". For each fault choose the cheapest test that would have noticed it.',
          { word: ['Static check', 'TypeScript and ESLint find a whole class of faults at once while you type.'] },
          { code: { label: 'found by TypeScript', lang: 'ts', src: "type Product = { name: string; price: number };\nfunction label(p: Product) { return p.naem + ': ' + p.price; }\n//                                    ^^^^ Property 'naem' does not exist" } },
          'So the first measure is often not a test at all, but `"strict": true` in TypeScript.',
          { demo: 0 },
          { think: { q: 'Why not test everything with E2E? It is the closest to reality.', a: 'It is slow and fails for many reasons: network, time, other data. And if it is red, you do not know where the fault is.' } }
        ]
      },
      {
        title: 'Unit tests for rules',
        body: [
          { word: ['Unit test', 'Good for functions with rules: calculating a price, checking a date, sorting.'] },
          { play: { id: 'unit', title: 'Try it: a rule and its tests', js: "// 10 percent off from 3 pieces on\nconst total = (price, count) => price * count * (count >= 3 ? 0.9 : 1);\n\nfunction test(name, actual, expected) {\n  console.log(actual === expected ? 'ok  ' : 'FAIL', name, actual);\n}\n\ntest('two pieces', total(100, 2), 200);\ntest('three pieces: exactly at the border', total(100, 3), 270);\ntest('none', total(100, 0), 0);", task: 'Change `>=` to `>`. Which test notices it? And which one would not?' } },
          'The most important tests stand **at the border**: 2, 3 and 0, not 7 and 12.',
          { think: { q: 'Do you need a unit test for `const fullName = first + \' \' + last`?', a: 'No. There is hardly a rule in it, and a component test sees the name anyway.' } }
        ]
      },
      {
        title: 'Component tests: the largest part',
        body: [
          { word: ['Component test', 'Shows a whole part of the page, for example a form, and operates it: type, click, read what is there.'] },
          { word: ['Mock', 'Only the network is pretended. Everything else is real: components, hooks, state.'] },
          { code: { label: 'a component test', lang: 'jsx', src: "test('shows a message when saving fails', async () => {\n  server.use(http.post('/api/orders', () => new HttpResponse(null, { status: 500 })));\n  render(<OrderForm />);\n\n  await userEvent.type(screen.getByLabelText('Name'), 'Asha');\n  await userEvent.click(screen.getByRole('button', { name: 'Order' }));\n\n  expect(await screen.findByRole('alert')).toHaveTextContent('did not work');\n});" } },
          'Such a test finds a lot: a button without a function, a missing message, a label that does not belong to its field. And it stays green when you tidy up the code inside.',
          { think: { q: 'Why not pretend the child components as well?', a: 'Then you no longer test whether they fit together. And that is where most faults are.' } }
        ]
      },
      {
        title: 'See each state: Storybook',
        body: [
          'A button has normal, pressed, disabled and loading. An order list has empty, one, a thousand and an error. How do you look at all of them without clicking through the whole app each time?',
          { word: ['Storybook', 'A program that shows your components **alone**, outside of the app. For each state you write a small example, a "story".'] },
          { code: { label: 'OrderList.stories.jsx', lang: 'jsx', src: "import { OrderList } from './OrderList';\n\nexport default { component: OrderList };                                  // which component?\n\nexport const Empty = { args: { orders: [] } };                            // each export is one state\nexport const One = { args: { orders: [{ id: 1, name: 'Pen' }] } };\nexport const LongName = { args: { orders: [{ id: 2, name: 'A very long name '.repeat(8) }] } };", notes: ['`args` are the props. In Storybook you can change them with the mouse and see the result at once.'] } },
          'At first this is only for looking. But the same stories can do more:',
          { table: { title: 'One story, four uses', head: ['Use', 'What happens'], rows: [
            ['looking', 'designers see all states without starting the app'],
            ['component test', 'the story is drawn, and a `play` function clicks and checks'],
            ['picture test', 'each story is photographed and compared'],
            ['accessibility', 'axe runs over each story']
          ] } },
          'So you describe a state **once**. That is the reason why many teams use it: not for the pretty catalogue but because nobody has to prepare the data four times.',
          'The price: another tool with its own settings and updates. For an app with ten components it is not worth it. For a design system it nearly always is.',
          { think: { q: 'Which story do people forget most often?', a: 'The unpleasant ones: empty, very long text, error, and everything from right to left. Exactly these break in real life.' } }
        ]
      },
      {
        title: 'Two blind spots',
        body: [
          'All component tests are green, and the page is still broken. How can that be?',
          { ordered: ['**The real API** is different from the pretended one. `price` is now called `amount`.', '**The real look**: a banner covers the button. The test environment has no layout.'] },
          { word: ['Contract test', 'Against the first: it asks the real API (or its description) and compares the shape with the example in our tests.'] },
          { play: { id: 'contract', title: 'Try it: compare the shape', js: "const example = { id: 1, name: 'Pen', price: 20 };        // from our component tests\nconst real = { id: 7, name: 'Bag', amount: 900 };          // from the real API\n\nfunction differences(ours, theirs) {\n  const found = [];\n  for (const key of Object.keys(ours)) {\n    if (!(key in theirs)) found.push(key + ' is missing');\n    else if (typeof ours[key] !== typeof theirs[key]) found.push(key + ' has another type');\n  }\n  return found;\n}\n\nconsole.log(differences(example, real));", task: 'What if the API only adds a new field? Is this a fault for us?' } },
          'Against the second: a few **pictures** of important pages, compared automatically with the last version, and the E2E tests from the next step.',
          { think: { q: 'If the API is described with types, do you still need the contract test?', a: 'If the types are generated automatically from the description of the server, it does the work. Types written by hand are only an assumption.' } }
        ]
      },
      {
        title: 'Speed and accessibility are tests too',
        body: [
          '"It works" is not enough. The page can work and take nine seconds, or be impossible to use with a keyboard. Both can be measured automatically, and both slowly get worse if nobody looks.',
          { table: { title: 'Three automatic guards', head: ['Guard', 'What does it stop?', 'Where?'], rows: [
            ['axe', 'a button without a name, too little contrast', 'in component tests and in the important journeys'],
            ['limit for the bundle', 'somebody adds a library of 300 kB for one function', 'at each pull request, in seconds'],
            ['Lighthouse CI', 'the page becomes slower', 'at the preview of the pull request']
          ] } },
          { play: { id: 'budget', title: 'Try it: a limit for the size', task: 'Somebody adds 60 kB. Which message would you like to read?', js: "const limits = { 'checkout.js': 120, 'home.js': 90 };                 // kB, compressed\nconst now = { 'checkout.js': 128, 'home.js': 74 };\nconst before = { 'checkout.js': 97, 'home.js': 75 };\n\nfor (const [file, max] of Object.entries(limits)) {\n  const grown = now[file] - before[file];\n  const text = `${file}: ${now[file]} of ${max} kB (${grown >= 0 ? '+' : ''}${grown})`;\n  console.log(now[file] > max ? 'RED   ' + text + '. What came in? Look at the bundle report.' : 'green ' + text);\n}" } },
          'A measured **time** wavers: today 2.1 seconds, tomorrow 2.4, with the same code. A **size** in kB is always the same. So let the size stop the pull request, and let the time only warn. Otherwise you have built a flaky test.',
          { think: { q: 'Lighthouse gives 96 points for accessibility. Is this enough as a test?', a: 'No. It checks only a part, and only the page as it is after loading. It does not open the menu and does not press a single key.' } }
        ]
      },
      {
        title: 'Few journeys in the browser',
        body: [
          { word: ['End-to-end test', 'Real browser, real server, real database. For the 5 to 15 journeys on which everything depends: log in, search, buy.'] },
          { word: ['Flaky test', 'The enemy of these tests. If each single one is right 99.5 percent of the time, that sounds good. Calculate it:'] },
          { play: { id: 'flaky', title: 'Try it: how often is everything green?', js: "for (const tests of [10, 100, 400]) {\n  const green = 0.995 ** tests;\n  console.log(tests + ' tests:', Math.round(green * 100) + ' % of the runs are completely green');\n}", task: 'What happens to the trust of a team if every second red light means nothing?' } },
          { ordered: ['Take a flaky test out of the main run at once.', 'Give it an owner and a date.', 'Repair it or delete it. Do not simply repeat it until it is green.'] },
          { think: { q: 'A fault reached the customers. Do you add an E2E test?', a: 'First ask which cheaper test would have found it. Often it is a component or unit test.' } }
        ]
      },
      {
        title: 'What runs when?',
        body: [
          { word: ['Pipeline', 'What stops a change must be **quick** and **reliable**. Everything else runs later.'] },
          { stepper: 'when' },
          { table: { title: 'The plan', head: ['When', 'What', 'How long'], rows: [['while typing', 'types, lint, tests of the open file', 'seconds'], ['pull request', 'types, all unit and component tests, the most important journeys', 'under 10 minutes'], ['at night', 'all browsers, pictures, slow tests', 'an hour is fine'], ['after the release', 'smoke tests, numbers from real visitors', 'minutes']] } },
          { word: ['Smoke test', 'After the release: does the start page load, does the login work? Wrong settings only show themselves in the real environment.'] },
          { demo: 1 },
          { think: { q: 'Why is a run of 47 minutes a problem?', a: 'Nobody waits. People start something else, collect changes, and put in large pieces at once, which are harder to check.' } }
        ]
      },
      {
        title: 'A copy for each pull request',
        body: [
          'Reading code is good. **Trying it out** is better. Many services build a complete copy of the website for each pull request:',
          { word: ['Preview environment', 'A copy under its own address, for example `pr-412.example.dev`. It is made at each push and disappears when the pull request is closed.'] },
          'What is it good for?',
          { ordered: ['The designer looks at the real thing and not at a picture.', 'The E2E tests run against it. So they test exactly what will be released, with a real build.', 'The support team can say: "Yes, this was the problem."'] },
          'The difficult part is the **server**. Three possibilities:',
          { table: { title: 'Which server does the preview use?', head: ['Way', 'Good', 'Not so good'], rows: [
            ['the shared test server', 'simple', 'all previews share the data. Tests disturb each other.'],
            ['an own server with an own database', 'real and separate', 'expensive, slow to start'],
            ['pretended answers (MSW)', 'quick, always the same', 'does not test the server']
          ] } },
          'Two rules for safety: a preview never talks to the **real** database. And it is protected by a login or at least forbidden for search engines, because unfinished prices and names can be seen there.',
          { think: { q: 'The preview is green, the release is broken. How can this be?', a: 'The settings differ: other environment variables, another CDN, real data with strange content. So the smoke tests after the release stay necessary.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Pyramid or trophy?', body: [
        'The **pyramid** has most unit tests at the bottom, the **trophy** most component tests in the middle. For pages with a lot of operation the trophy fits, for an app full of calculations the pyramid. The name is not important, the reason is.'
      ] },
      { title: 'What coverage says', body: [
        '"85 percent coverage" only says that these lines **were run**. It does not say that anybody checked the result. Use it to find untested places, not as a goal.'
      ] },
      { title: 'Do the tests notice anything?', body: [
        'Put a fault in on purpose: turn a `>` around. If everything stays green, a test is missing. Tools such as Stryker do this automatically.'
      ] },
      { title: 'Tests before the code', body: [
        'For a rule and for a reported fault it is good: first the red test, then the code. For a page whose look is still being found, it is rather in the way.'
      ] }
    ],
    walk: [
      'We go through one feature, a discount code in the cart, and assign each fault to the cheapest test:',
      { table: { title: 'Discount code: who finds it?', head: ['Possible fault', 'Cheapest test'], rows: [['`discuont` instead of `discount`', 'types'], ['10 percent is calculated wrongly', 'unit'], ['the button "Apply" does nothing', 'component'], ['no message with an invalid code', 'component'], ['the API calls the field differently', 'contract'], ['a banner covers the button', 'E2E or picture'], ['the address of the API is wrong in the settings', 'smoke test after the release']] } },
      'You can try out this kind of thinking. The program below puts faults into a function and looks who notices:',
      { play: { id: 'mutate', title: 'Do my tests notice faults?', js: "const right = (price, percent) => Math.max(0, price - price * percent / 100);\n\nconst faults = {\n  'plus instead of minus':  (price, percent) => Math.max(0, price + price * percent / 100),\n  'percent forgotten':      (price, percent) => Math.max(0, price - percent),\n  'no lower limit':         (price, percent) => price - price * percent / 100,\n};\n\nconst tests = [\n  ['10 percent of 100', f => f(100, 10) === 90],\n  ['0 percent',         f => f(100, 0) === 100],\n];\n\nconsole.log('right version:', tests.every(([, check]) => check(right)) ? 'all green' : 'red');\nfor (const [name, broken] of Object.entries(faults)) {\n  const noticed = tests.filter(([, check]) => !check(broken)).map(([n]) => n);\n  console.log(name.padEnd(24), noticed.length ? 'noticed by: ' + noticed.join(', ') : 'NOT NOTICED');\n}", task: 'Two faults are not noticed. Add two tests that find them. Tip: 10 percent of 200, and 150 percent.' } },
      'So a test that is green proves little at first. A test that becomes **red** at the right moment is valuable.'
    ],
    mistakes: [
      { wrong: 'For every fault a browser test.', right: 'The cheapest kind that would have found it.' },
      { wrong: 'All component tests are green, so the API fits.', right: 'They use your example. Only a contract test compares it.' },
      { wrong: 'Repeating flaky tests until they are green.', right: 'Take them out, repair or delete them.' },
      { wrong: '85 percent coverage, so we are safe.', right: 'Coverage does not say whether anybody looked at the result.' },
      { wrong: 'Everything runs with every pull request.', right: 'What is quick and reliable stops a change. The rest runs at night.' },
      { wrong: 'A measured loading time as a hard limit in the pipeline.', right: 'It wavers and turns red without a reason. Limit the size in kB, and let the time only warn.' }
    ],
    say: [
      'I start with the faults that we really have, and choose the cheapest kind of test for each. For most frontends this gives the trophy: strict types, unit tests for rules, most of all component tests, and few browser tests.',
      'Component tests pretend only the network. So they have two blind spots: the real API and the real look. For these there are contract tests and a few pictures.',
      'In the browser I test 5 to 15 important journeys. A pull request is finished in under ten minutes. The rest runs at night, and after the release come smoke tests. Flaky tests are taken out at once.'
    ],
    follow: [
      ['400 slow browser tests that nobody trusts. What do you do first?', 'Take the flaky ones out, so that red means something again. Then keep the 15 most important journeys, and replace the others one after the other by component tests.'],
      ['Who writes the tests?', 'Whoever writes the code. A separate team notices faults too late and does not know the code.'],
      ['How do you convince somebody who says there is no time for tests?', 'With the faults of the last month: what did they cost, and which test would have found them? Start with one important place.'],
      ['Do you test components from a library again?', 'No. Only what you do with them.'],
      ['What is Storybook good for in tests?', 'Each state of a component is described once. From this come the catalogue, component tests, pictures and accessibility checks.'],
      ['What do you test on a preview environment?', 'The most important journeys against the real build, and people look at it. It never uses real customer data.']
    ],
    quiz: [
      ['By what do you choose the kind of test?', 'The cheapest one that finds the fault.'],
      ['What is pretended in a component test?', 'Only the network.'],
      ['Which two things does a component test not see?', 'The real API and the real look.'],
      ['How many E2E tests are sensible?', 'About 5 to 15 important journeys.'],
      ['What do you do with a flaky test?', 'Take it out, repair or delete it.'],
      ['What does coverage not say?', 'Whether the result was checked.'],
      ['Why does the bundle size make a better limit than the loading time?', 'It is the same at each run. A time wavers.']
    ],
    takeaways: [
      'Think from the fault.',
      'The cheapest test that finds it.',
      'Most in the middle: components.',
      'Cover the two blind spots.',
      'Quick and reliable before everything.'
    ],
    figures: [
      {
        id: 'trophy', viewBox: '0 0 360 200', title: 'The trophy',
        desc: 'From the bottom: static checks, a wide base. Then a few unit tests. Then the widest part, component tests. On top few E2E tests.',
        caption: 'The width shows how many tests there are. Most are in the middle.',
        svg: `${B(130, 6, 100, 38, 'f-red', 'E2E')}${B(30, 52, 300, 48, 'f-green', 'Component tests')}${B(100, 108, 160, 38, 'f-yellow', 'Unit tests')}${B(60, 154, 240, 38, 'f-blue', 'Types and lint')}`
      }
    ],
    steppers: [
      {
        id: 'when', viewBox: '0 0 360 150', title: 'The way of a change',
        desc: 'While typing, pull request, night, after the release. Each station has its own checks.',
        svg: frames([[0, 'types, lint', 'While typing: you see mistakes after seconds.'], [1, 'all quick tests', 'Pull request: in under ten minutes. If this is red, nothing goes on.'], [2, 'browsers, pictures', 'At night: everything slow. In the morning somebody looks at it.'], [3, 'smoke tests', 'After the release: does it work in reality?']].map(([k, x, t]) => [t, `${['Typing', 'PR', 'Night', 'Live'].map((n, i) => B(6 + i * 90, 24, 78, 44, i === k ? 'f-yellow' : i < k ? 'f-green' : 'f-grey', n) + (i < 3 ? L('M' + (84 + i * 90) + ' 46 H' + (96 + i * 90)) : '')).join('')}${T(180, 108, x, 'd-bold d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Who finds the fault?',
        intro: 'Choose a fault. The marked kind is the cheapest one that notices it.',
        markup: `<div class="demo-controls"><label>Fault <select class="wf-f"><option value="0">a name is misspelt in the code</option><option value="1">the discount starts at 4 instead of 3</option><option value="2">the button is not connected</option><option value="3">the API has renamed a field</option><option value="4">a banner covers the button</option></select></label></div><div class="demo-stage"><ul class="wf-u"></ul></div><p class="demo-readout wf-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const K = ['types', 'unit test', 'component test', 'contract test', 'E2E']; const F = [['11101', 'Already while typing.'], ['01101', 'A test exactly at the border, with 3 pieces.'], ['00101', 'Press the button and look what happens.'], ['00011', 'Component tests stay green: they use our own example.'], ['00001', 'Only a real browser has a layout.']];
          function draw() { const [b, r] = F[+$('.wf-f').value], first = b.indexOf('1'); $('.wf-u').replaceChildren(...K.map((n, i) => { const e = document.createElement('li'); e.textContent = n + ': ' + (b[i] === '1' ? 'finds it' + (i === first ? ' (cheapest)' : '') : 'green, notices nothing'); return e; })); G.put($('.wf-r'), r); }
          $('.wf-f').addEventListener('change', draw); draw();
        },
        read: 'E2E finds everything, but it is the slowest. So it is the last choice, not the first.'
      },
      {
        title: 'How long does a pull request wait?',
        intro: 'Choose how many tests there are. Eight run at the same time.',
        markup: `<div class="demo-controls"><label>Component tests (0.05 s) <input type="range" min="0" max="2000" step="100" value="800" class="hl-c"></label><label>E2E tests (10 s) <input type="range" min="0" max="400" step="5" value="15" class="hl-e"></label></div><div class="demo-stage"><b class="hl-o"></b></div><p class="demo-readout hl-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const c = +$('.hl-c').value, e = +$('.hl-e').value; const m = 1.5 + (c * 0.05 + e * 10) / 8 / 60; G.put($('.hl-o'), c + ' component, ' + e + ' E2E: about ' + m.toFixed(1) + ' minutes'); G.put($('.hl-r'), 'Completely green by chance: ' + Math.round(0.995 ** e * 100) + ' % of the runs' + (m > 10 ? '. Too slow for a pull request.' : '.')); }
          root.addEventListener('input', draw); draw();
        },
        read: '2,000 component tests hardly matter. 200 E2E tests do.'
      }
    ],
    prereqs: [['test-what', 'risk, the levels of tests, and edge cases'], ['react-basics', 'components, state and events'], ['frontend-api-client', 'where the page talks to the server']],
    related: ['test-what', 'rtl-jest-vitest-behaviour', 'mock-network-msw', 'contract-tests-visual-regression', 'accessibility-testing-ci-axe'],
    staff: [
      'Decide each week who repairs red.',
      'Set a limit for flaky tests, and stop building when it is reached.',
      'Delete tests that have never found anything.',
      'Count minutes, false alarms and faults found by guests, and nothing else.'
    ],
    sources: [
      ['Kent C. Dodds: The Testing Trophy and Testing Classifications', 'https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications'],
      ['Martin Fowler: Test Pyramid', 'https://martinfowler.com/bliki/TestPyramid.html'],
      ['Ham Vocke: The Practical Test Pyramid', 'https://martinfowler.com/articles/practical-test-pyramid.html'],
      ['web.dev: Pyramid or Crab? Find a testing strategy that fits', 'https://web.dev/articles/ta-strategies'],
      ['Playwright: Best practices', 'https://playwright.dev/docs/best-practices'],
      ['Playwright: Sharding', 'https://playwright.dev/docs/test-sharding'],
      ['Vitest: Command line interface', 'https://vitest.dev/guide/cli'],
      ['Stryker: What is mutation testing?', 'https://stryker-mutator.io/docs/']
    ],
    portal: {
      good: ['Start from real faults and pick the cheapest kind that finds each. Trophy for most apps: strict types, unit for rules, most in component tests (only the network pretended), 5 to 15 E2E journeys. Blind spots: contract tests for the real API, pictures for the look.', 'Pull request under 10 minutes and reliable: 400 tests at 99.5 % each are all green in only 13 % of the runs. Take flaky ones out, with owner and date. Rest at night, smoke tests after the release. Put faults in to see whether tests notice; coverage does not tell.'],
      code: { lang: 'js', tags: ['testing', 'strategy'], src: "// which kind is the cheapest that finds the fault?\nconst PLAN = [\n  ['a name is misspelt',                       'types'],\n  ['discount starts at 4 instead of 3',        'unit'],\n  ['button is not connected',                  'component'],\n  ['error message is missing',                 'component'],\n  ['API has renamed a field',                  'contract'],     // component tests stay green\n  ['a banner covers the button',               'E2E or picture'],\n  ['wrong API address in the live settings',   'smoke test']\n];\n\n// why few browser tests: how often is a run completely green?\nconst allGreen = (tests, each = 0.995) => each ** tests;\nallGreen(15);    // 0.93\nallGreen(400);   // 0.13" }
    }
  });
})();
