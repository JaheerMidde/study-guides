(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('contract-tests-visual-regression', {
    schema: 3,
    id: 'contract-tests-visual-regression',
    track: 'testing',
    order: 6,
    level: 'Hard',
    title: 'Contract tests and visual regression: catching what unit tests miss',
    concepts: ['testing', 'api', 'css', 'devops'],
    verified: '2026-12-29',
    goal: 'After this guide you can close two gaps that ordinary tests leave open: an interface that has quietly changed, and a page that suddenly looks different.',
    ask: ['Who builds the API, and when do they release?', 'Who else uses it?', 'Is there a design system?', 'How often do your end-to-end tests waver?'],
    plain: 'All 800 tests are green. Then the release: the prices are missing on the page. The team of the server has renamed `price` to `amount`. Your tests noticed nothing, since they use a **pretended** answer in which it is still called `price`. In the same week the "Buy" button slips behind the picture. This, too, was not noticed: to the test it is there and can be clicked. Two gaps, two kinds of test.',
    start: {
      know: 'You know what a mock is: a pretended answer in a test.',
      need: 'Two simple ideas. First: write down what the page needs from the server, and let **the server** check it. Second: take a **picture** and compare it with the approved one. Both are simple in principle. The work lies in keeping them quiet, so that they are only red if something is really wrong.'
    },
    words: [
      ['Mock', 'A pretended answer in a test.'], ['Consumer', 'Anyone who uses an interface, so the page.'], ['Provider', 'Anyone who offers it, so the server.'], ['Contract', 'What the page needs from the answer, written down.'], ['Breaking change', 'A change after which someone else no longer works.'], ['Expand and contract', 'First add the new, move everybody, then remove the old.'], ['Reference picture', 'The approved picture.'], ['Visual regression', 'It suddenly looks different, without intention.'], ['Noise', 'Differences that mean nothing.'], ['Mask', 'An area that is not compared.']
    ],
    big: [
      { figure: 'gaps' },
      { ordered: ['What a mock does not notice.', 'The contract.', 'Change without breaking.', 'Pictures, and why they waver.', 'Make it quiet.', 'Who approves?'] }
    ],
    lesson: [
      {
        title: 'What a mock does not notice',
        body: [
          { word: ['Mock', 'It is **your idea** of the answer, written down on some day. If the real one changes, the mock stays as it is. And the test stays green.'] },
          { play: { id: 'mock', title: 'Try it: green, and yet broken', js: "const show = product => product.name + ': ₹' + product.price;\nconst mock = { name: 'Pen', price: 120 };                    // written half a year ago\nconst real = { name: 'Pen', amount: 120 };                   // since yesterday\nconsole.log('test:', show(mock) === 'Pen: ₹120' ? 'green' : 'red');\nconsole.log('page:', show(real));", task: 'Would TypeScript have found this? Where do the types of the answer come from?' } },
          { word: ['Consumer', 'So your page is the consumer.'] },
          { word: ['Provider', 'And the server is the provider. Both have their own tests, and both are green. The mistake lies **between** them.'] },
          { think: { q: 'An end-to-end test with the real server would find it. Why not only write such ones?', a: 'They are slow, need everything running, and waver. And they only find it when **both** are finished. It should be noticed before the server is released.' } }
        ]
      },
      {
        title: 'The contract',
        body: [
          { word: ['Contract', 'Write down the request and the shape of the answer. But only what the page really **reads**:'] },
          { code: { label: 'contract', lang: 'js', src: "{ request: 'GET /products/7',\n  given: 'product 7 exists',\n  answer: { name: 'Pen', price: 120 } }      // the values are examples, only their kind counts" } },
          'From it arises on the one hand the mock for your tests. On the other hand it goes to the team of the server, and **their** pipeline starts the real server and compares:',
          { stepper: 'both' },
          { play: { id: 'diff', title: 'Try it: compare', js: "const kind = v => v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v;\nfunction differences(shape, value, path = 'answer') {\n  if (kind(shape) !== kind(value)) return [path + ': ' + kind(value) + ' instead of ' + kind(shape)];\n  if (Array.isArray(shape)) return value.flatMap((v, i) => differences(shape[0], v, path + '[' + i + ']'));\n  if (kind(shape) === 'object') return Object.keys(shape).flatMap(k => differences(shape[k], value[k], path + '.' + k));\n  return [];                                                  // the value itself does not matter\n}\nconst contract = { name: 'Pen', price: 120 };\nconsole.log(differences(contract, { name: 'Bag', price: 900, colour: 'red' }));\nconsole.log(differences(contract, { name: 'Bag', amount: 900 }));\nconsole.log(differences(contract, { name: 'Bag', price: '900' }));", task: 'The first answer has an additional field `colour`. Why is this not a fault?' } },
          'So the server team sees **before** the release: "the page of the shop needs `answer.price`". The one who breaks something notices it.',
          { think: { q: 'Why not simply copy the whole answer with its 40 fields into the contract?', a: 'Then any change to a field that nobody reads would be a dispute. Only what is used belongs in it.' } }
        ]
      },
      {
        title: 'Change without breaking',
        body: [
          { word: ['Breaking change', 'Renaming or removing a field, or changing its kind: after this, old pages no longer work. **Adding** is nearly always all right.'] },
          { word: ['Expand and contract', 'And if it has to be renamed? In three steps, each of which works by itself:'] },
          { ordered: ['The server delivers **both**: `price` and `amount`.', 'All pages move over to `amount`. Their contracts change.', 'When no contract mentions `price` any more, it is removed.'] },
          { play: { id: 'who', title: 'Try it: who still needs it?', js: "const contracts = {\n  shop: { name: '', price: 0 }, app: { name: '', amount: 0 }, invoice: { price: 0, date: '' },\n};\nconst needs = field => Object.keys(contracts).filter(c => field in contracts[c]);\nconst remove = field => { const n = needs(field); return n.length ? 'not yet, needed by: ' + n.join(', ') : 'can go'; };\nconsole.log('price:', remove('price'));\ncontracts.shop = { name: '', amount: 0 }; contracts.invoice = { amount: 0, date: '' };\nconsole.log('price after moving:', remove('price'));\nconsole.log('stock:', remove('stock'));", task: 'Without contracts: how would you find out who still needs `price`?' } },
          { think: { q: 'And open pages from yesterday?', a: 'They still run the old code. So leave the old field for some days longer, even if all contracts are already new.' } }
        ]
      },
      {
        title: 'Pictures, and why they waver',
        body: [
          { word: ['Visual regression', 'Now the second gap. The test finds the button and clicks it. That it lies under the picture and is invisible to people, it does not notice.'] },
          { word: ['Reference picture', 'So a picture is taken once, and someone approves it. In each run a new one is made and compared, pixel by pixel.'] },
          { word: ['Noise', 'And then it is red every day, although nothing has changed: another computer draws letters a bit differently, a date is in the page, an animation is running.'] },
          { play: { id: 'percent', title: 'Try it: no percentage fits', js: "const cases = [\n  { what: 'noise: other computer', pixels: 1331 }, { what: 'noise: cursor blinks', pixels: 32 },\n  { what: 'FAULT: ₹ is missing', pixels: 578 }, { what: 'FAULT: button gone', pixels: 9400 }, { what: 'FAULT: grey too light', pixels: 210 },\n];\nconst total = 60000;\nfor (const limit of [0, 1, 2.5]) {\n  const red = cases.filter(c => c.pixels / total * 100 > limit);\n  console.log('limit', limit + ' %:', red.map(c => c.what).join(' | ') || 'nothing');\n}", task: 'Find a limit at which all faults are red and no noise. Is there one?' } },
          'There is none. Anyone who sets the limit at 2.5 percent has peace, and overlooks the missing currency sign. So you have to **remove the noise**, and not put up with it.',
          { think: { q: 'How would you find out whether a test wavers?', a: 'Run it ten times without any change. If it is red even once, it is noise. Do this before you put it in the pipeline.' } }
        ]
      },
      {
        title: 'Make it quiet',
        body: [
          { table: { title: 'What makes the noise, and what helps', head: ['Noise', 'Remedy'], rows: [
            ['other fonts on another computer', 'always in the same container'],
            ['date, time', 'a fixed clock'],
            ['animations, blinking cursor', 'switch off'],
            ['font not loaded yet', 'wait for `document.fonts.ready`'],
            ['data differ', 'fixed data from the mock'],
            ['advertising, foreign widget', 'mask it']
          ] } },
          { word: ['Mask', 'A masked area is painted over in one colour before comparing. Use it sparingly, since behind it one is blind.'] },
          { lines: { title: 'shot', lang: 'js', rows: [
            ['await page.clock.setFixedTime(new Date(\'2027-01-15T10:00:00Z\'));', 'Stop the clock at a fixed time. So dates on the page always look the same.'],
            ['await page.goto(\'/product/7\');', 'Open the page.'],
            ['await page.evaluate(() => document.fonts.ready);', 'Wait until the fonts are loaded.'],
            ['await expect(page).toHaveScreenshot(\'product.png\', {', 'Take a picture and compare it with the stored one.'],
            ['  animations: \'disabled\',', 'Stop all animations.'],
            ['  mask: [page.getByTestId(\'advert\')],', 'Cover the advert, because it is different each time.'],
            ['  maxDiffPixels: 0,', 'Not a single pixel may differ.'],
            ['});', '']
          ] } },
          'Then the limit can be **zero**. And rather take many small pictures of single components than a few of whole pages: if a component changes, you see directly which one.',
          { demo: 0 },
          { think: { q: 'Why should the approved picture not come from your laptop?', a: 'Because the pipeline runs on another system and draws the letters differently. So the reference must come from the same container.' } }
        ]
      },
      {
        title: 'Who approves?',
        body: [
          'The new header is intentionally blue now. So 30 pictures are red. This is not a mistake but a **question**: "Is it meant to look like this?"',
          'A person looks at old and new side by side in the pull request, and approves. Only then do the new ones become the reference.',
          { play: { id: 'approve', title: 'Try it: group before looking', js: "const changed = [\n  ...Array.from({ length: 28 }, (_, i) => ({ page: 'page ' + (i + 1), area: 'header', pixels: 4200 })),\n  { page: 'basket', area: 'header', pixels: 4200 }, { page: 'basket', area: 'total', pixels: 310 },\n];\nconst groups = Object.groupBy(changed, c => c.area + ', ' + c.pixels + ' pixels');\nfor (const [what, all] of Object.entries(groups)) console.log(all.length + ' x', what, all.length === 1 ? ' <- LOOK HERE: ' + all[0].page : '');", task: 'What would have happened if someone had pressed \"approve all 30\"?' } },
          'The most dangerous command is `--update-snapshots`, typed because it was red. Then the fault becomes the reference, and from now on the test protects the fault.',
          { demo: 1 },
          { think: { q: 'With contracts and pictures, do you still need end-to-end tests?', a: 'A few: signing in, buying, paying. They check that everything really works together. But five instead of fifty.' } }
        ]
      },
      {
        title: 'Where do both belong in the pipeline?',
        body: [
          'You now know the two tools. When do they run, and who gets the bad news? If this is unclear, they are soon switched off.',
          { table: { title: 'Who, when, what?', head: ['Test', 'Runs at', 'Is red when', 'Who acts?'], rows: [
            ['contract, side of the page', 'each pull request of the page', 'the page asks for something that the contract does not contain', 'the page team'],
            ['contract, side of the server', 'each pull request of the server', 'an answer no longer fits', '**the server team, before the release**'],
            ['"may I release?"', 'directly before a release', 'the other side does not have the fitting version yet', 'the one who releases'],
            ['pictures', 'each pull request of the page', 'something looks different', 'a person looks at it']
          ] } },
          'The third line is often forgotten. Both sides are green, each with the **newest** contract. But the server that is running today is from last week. So before releasing, ask: "Does my version fit the one that is running there **now**?" With Pact this question is called `can-i-deploy`.',
          { play: { id: 'deploy', title: 'Try it: may I release?', task: 'The server goes live with version 13. What does the second line say now?', js: "const checked = [                                              // which versions were tested together?\n  { shop: 41, server: 12, ok: true },\n  { shop: 42, server: 12, ok: false },                         // 42 needs `amount`, the old server only has `price`\n  { shop: 42, server: 13, ok: true },\n];\nconst live = { server: 12 };                                   // what is running at the moment\nfunction mayRelease(shop) {\n  const hit = checked.find(c => c.shop === shop && c.server === live.server);\n  if (!hit) return 'NO: never tested together';\n  return hit.ok ? 'yes' : 'NO: does not fit server ' + live.server + '. Release the server first.';\n}\nfor (const v of [41, 42, 43]) console.log('shop', v, '->', mayRelease(v));" } },
          'So the order of releases is no longer a matter of luck or of memory.',
          { think: { q: 'Which side is released first if a new field is added?', a: 'The server. It then delivers the old and the new field. The page follows and uses the new one. When removing, it is the other way round.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Contract or common description?', body: [
        'If there is an OpenAPI file, types and mocks can be generated from it, and the server can be checked against it. This is simpler. But it does not say **who** needs which field. For removing, only contracts help.'
      ] },
      { title: 'Not only the good case', body: [
        'Also write contracts for errors: "given: product 7 is sold out". In practice these find the most, because hardly anybody tries them.'
      ] },
      { title: 'Tools', body: [
        'Pact is the best known for contracts. Pictures can be taken by Playwright itself. Services such as Chromatic or Percy offer the container and the page for approving.'
      ] },
      { title: 'What a picture does not see', body: [
        'What is underneath, what happens on hover, what a screen reader reads. And states that you have not photographed.'
      ] }
    ],
    walk: [
      'One contract, two uses:',
      { code: { label: 'contract.js', lang: 'js', src: "export const contracts = [\n  { consumer: 'shop', given: 'product 7 exists', request: '/products/7', status: 200, answer: { name: 'Pen', price: 120, tags: ['new'] } },\n  { consumer: 'shop', given: 'no product 999', request: '/products/999', status: 404, answer: { code: 'not-found' } },\n];\n\nconst kind = v => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);\n\nexport function differences(shape, value, path = 'answer') {\n  if (kind(shape) !== kind(value)) return [`${path}: ${kind(value)} instead of ${kind(shape)}`];\n  if (Array.isArray(shape)) return value.flatMap((v, i) => differences(shape[0], v, `${path}[${i}]`));\n  if (kind(shape) === 'object') return Object.keys(shape).flatMap(k => differences(shape[k], value[k], `${path}.${k}`));\n  return [];\n}\n\n// use 1, on the side of the page: the mock comes from the contract\nexport function mockFetch(list = contracts) {\n  return async address => {\n    const hit = list.find(c => c.request === address);\n    if (!hit) throw new Error(`No contract for ${address}`);              // nobody may invent an answer\n    return new Response(JSON.stringify(hit.answer), { status: hit.status });\n  };\n}\n\n// use 2, in the pipeline of the server: ask the real one\nexport async function verify(list, { prepare, ask }) {\n  const report = [];\n  for (const c of list) {\n    await prepare(c.given);                                               // put product 7 into the test database\n    const res = await ask(c.request);\n    const bad = res.status === c.status ? differences(c.answer, await res.json()) : [`status ${res.status} instead of ${c.status}`];\n    report.push(...bad.map(b => `${c.consumer}, \"${c.given}\": ${b}`));\n  }\n  return report;                                                          // empty: may be released\n}" } },
      'And comparing pictures, in its simplest form:',
      { code: { label: 'compare.js', lang: 'js', src: "// a, b: { width, height, data } with 4 numbers for each pixel\nexport function compare(a, b, masks = []) {\n  if (a.width !== b.width || a.height !== b.height) return { changed: Infinity, area: null };\n  let changed = 0, area = null;\n  for (let y = 0; y < a.height; y++)\n    for (let x = 0; x < a.width; x++) {\n      if (masks.some(m => x >= m.x && x < m.x + m.w && y >= m.y && y < m.y + m.h)) continue;\n      const i = (y * a.width + x) * 4;\n      if ([0, 1, 2, 3].every(c => a.data[i + c] === b.data[i + c])) continue;\n      changed++;\n      area = area\n        ? { x1: Math.min(area.x1, x), y1: Math.min(area.y1, y), x2: Math.max(area.x2, x), y2: Math.max(area.y2, y) }\n        : { x1: x, y1: y, x2: x, y2: y };\n    }\n  return { changed, area };                                               // the area says where to look\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['if (!hit) throw …', 'So there is no mock without a contract.'],
        ['`${c.consumer}, …`', 'Say whom it concerns.'],
        ['Object.keys(shape)', 'Only the fields that are in the contract. More are allowed.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Writing mocks by hand and trusting them.', right: 'Make them from a contract that the real server is checked against.' },
      { wrong: 'Only the page runs the contract.', right: 'It has to run in the pipeline of the server, before the release.' },
      { wrong: 'Renaming a field in one step.', right: 'Add, move over, remove.' },
      { wrong: '"2.5 percent may differ."', right: 'Remove the noise and set the limit to zero.' },
      { wrong: '`--update-snapshots`, because it is red.', right: 'Look at each picture first.' }
    ],
    say: [
      'Unit tests have two gaps: a mock only tests my idea of the server, and a test does not see how it looks. For the first I use contracts, for the second pictures.',
      'The contract is written by the team of the page, with only the fields that it reads. The mock comes from it, and the pipeline of the server checks the real answer against it. So anyone who breaks something notices it before the release.',
      'Pictures need quiet: the same container, a fixed clock, no animations, fonts loaded. Then the limit can be zero. A percentage does not separate noise from faults.',
      'A changed picture is a question that a person answers. And a few real tests through the whole system remain, for signing in and paying.'
    ],
    follow: [
      ['Is TypeScript not enough?', 'It checks your code against your types. But nobody checks at run time whether the server keeps to them. Zod does this in the page, though only when the fault has already reached the visitor.'],
      ['How do you begin with the server team?', 'With one single request, the one that broke last time. Show the message that would have appeared. Mostly the next contracts are then wanted.'],
      ['How many pictures?', 'Each component of the design system in its states, light and dark, and about ten whole pages. More than a few hundred nobody looks at any more.'],
      ['Can an AI judge the pictures?', 'For sorting beforehand, yes. The approval stays with a person, since only they know whether the change is intended.'],
      ['When do contract tests run?', 'At each pull request on both sides, and once more before a release: does my version fit the one that is running at the moment?']
    ],
    quiz: [
      ['Why does a mock not notice a renamed field?', 'It is only your idea of the answer.'],
      ['Where is the contract checked?', 'In the pipeline of the server, against the real answer.'],
      ['Which fields belong in it?', 'Only those that the page reads.'],
      ['How do you rename a field safely?', 'Add the new one, move everybody over, remove the old one.'],
      ['Why does no percentage help with pictures?', 'Some faults are smaller than the noise.'],
      ['What is dangerous about `--update-snapshots`?', 'The fault becomes the reference.'],
      ['A new field is needed. Who goes live first, page or server?', 'The server. The page can only use what is already there.']
    ],
    takeaways: [
      'A mock is only an idea.',
      'Anyone who breaks it should notice it.',
      'Adding is all right, removing needs three steps.',
      'Remove noise, do not tolerate it.',
      'A changed picture is a question.'
    ],
    figures: [
      {
        id: 'gaps', viewBox: '0 0 360 180', title: 'Two gaps',
        desc: 'Unit tests green; server between; look; contract closes one; picture other.',
        caption: 'The page itself is tested. What is missing lies between it and the server, and between it and the eye.',
        svg: `${B(4, 56, 90, 60, 'f-grey', 'server')}${B(134, 56, 92, 60, 'f-green', 'page', 'tests green')}${B(266, 56, 90, 60, 'f-grey', 'eye')}${A('M96 86 H130')}${A('M228 86 H262')}${T(113, 34, 'contract', 'd-bold d-mid')}${T(245, 34, 'picture', 'd-bold d-mid')}<path class="d-line d-dash" d="M113 42 V76"/><path class="d-line d-dash" d="M245 42 V76"/>${T(113, 148, 'is it still', 'd-dim d-small d-mid')}${T(113, 164, 'called price?', 'd-dim d-small d-mid')}${T(245, 148, 'can you', 'd-dim d-small d-mid')}${T(245, 164, 'see it?', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'both', viewBox: '0 0 360 150', title: 'One contract, two pipelines',
        desc: 'Contract written; mock; server check ok; server renamed red.',
        svg: frames([[0, 'The team of the page writes down: I need name and price.'], [1, 'In the tests of the page, the mock comes from this contract.'], [2, 'In the pipeline of the server, the real answer is compared with it. It fits.'], [3, 'Someone renames price. The pipeline of the SERVER turns red, before the release.']].map(([n, t]) => [t, `${B(125, 6, 110, 52, 'f-yellow', 'contract', 'name, price')}${n >= 1 ? A('M130 60 L84 88') + B(10, 92, 120, 50, 'f-green', 'page', 'mock: price') : ''}${n >= 2 ? A('M230 60 L276 88') + B(230, 92, 120, 50, n === 3 ? 'f-red' : 'f-green', 'server', n === 3 ? 'real: amount' : 'real: price') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Noise or fault?',
        intro: 'The test wavers. Switch the noise off, and see how small the limit can become.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="ns" value="1331"> same container</label><label><input type="checkbox" class="ns" value="640"> fixed clock</label><label><input type="checkbox" class="ns" value="32"> no blinking cursor</label><label>Limit in pixels <input type="range" class="ns-l" min="0" max="2200" step="20" value="2100"></label></div><div class="demo-stage"><p>Without any change: <b class="ns-a"></b></p><p>₹ is missing (578 pixels): <b class="ns-b"></b></p><p>Button gone (9,400 pixels): <b class="ns-c"></b></p></div><p class="demo-readout ns-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const noise = [...root.querySelectorAll('.ns:not(:checked)')].reduce((s, x) => s + +x.value, 0), l = +$('.ns-l').value; const a = noise > l, b = noise + 578 > l, c = noise + 9400 > l; G.put($('.ns-a'), a ? 'red (false alarm)' : 'green'); G.put($('.ns-b'), b ? 'red' : 'green (overlooked!)'); G.put($('.ns-c'), c ? 'red' : 'green (overlooked!)'); G.put($('.ns-r'), 'Noise: up to ' + noise + ' pixels, limit: ' + l + '. ' + (a ? 'Soon nobody looks any more.' : !b ? 'Quiet, but blind to small faults.' : noise ? 'It works today. On a day with less noise a small fault slips through.' : 'Now each red picture means something.')); }
          root.addEventListener('input', draw); draw();
        },
        read: 'Only without noise is there a limit at which everything is right: zero.'
      },
      {
        title: 'Does this break anybody?',
        intro: 'The page reads `name` and `price` (a number). The server team wants to change something.',
        markup: `<div class="demo-stage"><b class="bc-q"></b></div><div class="demo-controls"><button type="button" data-a="0">All right</button><button type="button" data-a="1">Breaks the page</button><button type="button" class="bc-n">Next</button></div><p class="demo-readout bc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['A new field: weight', 0, 'More is always allowed.'], ['price is now "120" instead of 120', 1, 'Text instead of a number. Adding up gives "12090".'], ['The field stock is removed', 0, 'This page does not read it. Another one perhaps does: look at its contract.'], ['price can now be null, "on request"', 1, 'The page writes "₹null". The contract needs a second case.'], ['The value of price is now 130', 0, 'Values may change. Only the kind counts.'], ['The answer is now a list', 1, 'The shape is a different one.']]; let at = 0;
          const draw = () => { G.put($('.bc-q'), Q[at][0]); G.put($('.bc-r'), 'Change ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.bc-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'It breaks. ' : 'All right. ')) + w); });
          $('.bc-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The function in section 6 decides exactly like this.'
      }
    ],
    prereqs: [['playwright-network-mocking', 'pretended answers in tests'], ['playwright-flaky-e2e', 'why tests waver'], ['accessibility-testing-ci-axe', 'what else tests do not see']],
    related: ['playwright-network-mocking', 'playwright-flaky-e2e', 'accessibility-testing-ci-axe', 'mfe-independent-deploys-canaries', 'mfe-remote-entry-contracts'],
    staff: [
      'Begin with the interface that broke last.',
      'In return, remove most of the tests through the whole system.',
      'Ask: does it fit the versions that are live now?',
      'Red picture tests: at least one in three a real fault.'
    ],
    sources: [
      ['Pact: Introduction', 'https://docs.pact.io/'],
      ['Martin Fowler: Consumer-Driven Contracts (Ian Robinson)', 'https://martinfowler.com/articles/consumerDrivenContracts.html'],
      ['Martin Fowler: Parallel Change (Danilo Sato)', 'https://martinfowler.com/bliki/ParallelChange.html'],
      ['Playwright: Visual comparisons', 'https://playwright.dev/docs/test-snapshots'],
      ['Playwright: Clock', 'https://playwright.dev/docs/clock'],
      ['OpenAPI Specification', 'https://spec.openapis.org/oas/latest.html'],
      ['MDN: Proxy', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy']
    ],
    portal: {
      good: ['A mock is only **your idea** of the answer. A contract with only the fields that the page reads delivers the mock **and** is checked in the pipeline of the server against the real answer: `answer.price: undefined instead of number`, before the release. More fields are fine. Rename = add, move over, remove, and the contracts say who still needs the old one.', 'Pictures: another computer changes more pixels than a missing currency sign, so **no percentage** separates noise from faults. Same container, fixed clock, no animations, fonts loaded, then limit 0. Many small pictures of components, a few pages. A person approves each change, never `--update-snapshots` blindly.'],
      code: { lang: 'js', tags: ['contract', 'mock', 'visual regression', 'testing'], src: "const kind = v => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);\n\n// what differs between the contract and the real answer? More fields are fine\nexport function differences(shape, value, path = 'answer') {\n  if (kind(shape) !== kind(value)) return [`${path}: ${kind(value)} instead of ${kind(shape)}`];\n  if (Array.isArray(shape))\n    return value.flatMap((v, i) => differences(shape[0], v, `${path}[${i}]`));\n  if (kind(shape) === 'object')\n    return Object.keys(shape).flatMap(k => differences(shape[k], value[k], `${path}.${k}`));\n  return [];                                    // the example value itself does not matter\n}\n\ndifferences({ name: 'Pen', price: 120 }, { name: 'Bag', amount: 900 });\n// ['answer.price: undefined instead of number']" }
    }
  });
})();
