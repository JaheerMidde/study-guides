(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the page's build on the left, the agreement in the middle, the interface's build on the right.
  const fr = (l, m, r, lc, rc, dir, line, k = 'd-dim') => `${B(14, 14, 210, 84, lc, ['team of the page', 'd-bold d-small'], [l, R])}${B(270, 14, 180, 84, 'f-yellow', ['agreement', 'd-bold d-small'], [m, M])}${B(496, 14, 210, 84, rc, ['team of the interface', 'd-bold d-small'], [r, R])}${dir.includes('l') ? A('M224 56 H266') : ''}${dir.includes('L') ? A('M270 56 H228') : ''}${dir.includes('r') ? A('M450 56 H492') : ''}${dir.includes('R') ? A('M496 56 H454', '-bad') : ''}${T(360, 134, line, k + ' d-small d-mid')}`;
  const card = (x, y, bx, price, hue) => `<rect class="f-grey" x="${x}" y="${y}" width="200" height="86" rx="6"/>${T(x + 12, y + 24, 'The Lighthouse', 'd-bold d-small')}${T(x + 12, y + 42, 'Screen 2, seat C7', S)}${T(x + 72, y + 70, price, 'd-bold d-small')}<rect class="${hue}" x="${x + bx}" y="${y + 52}" width="64" height="26" rx="5"/>${T(x + bx + 32, y + 70, 'Buy', R + ' d-mid')}`;

  registerGuide('contract-tests-visual-regression', {
    schema: 2,
    id: 'contract-tests-visual-regression', track: 'testing', order: 6, level: 'Hard',
    title: 'Contract tests and visual regression: catching what unit tests miss',
    concepts: ['testing', 'api', 'css', 'devops'],
    verified: '2026-12-25',
    goal: 'The Kestrelmere cinema sells its tickets on the web. On a Friday, 412 tests are green, and both teams release. In the evening it says "C7 £NaN" on the page: Mortimer has renamed `price` to `pricePence`. That is repaired. On Saturday nobody buys anything on the phone: the button now covers the price. Again all tests are green. By the end of this guide you will be able to catch both kinds of fault before the release: with an agreement that both teams test, and with pictures that a machine compares. And you will know how to do this without the pictures raising a false alarm every day.',
    question: ['Your unit tests are green, and yet the page is broken: once because the interface has changed, once because something has slipped out of place. Which tests catch this, and how do you keep them from becoming a nuisance?'],
    ask: [
      'Why does a test with a **mock** not notice when the interface changes?',
      'Who writes the agreement, and **who runs it**?',
      'Why do two pictures of the same page **differ**?',
      'What does it cost to set the limit "2 % may differ"?'
    ],
    plain: 'Two things regularly go past normal tests: the other side changes something without anybody noticing, and something looks wrong. How do you test these two?',
    expects: [
      'That you can say **which gap** each kind of test closes.',
      'That the agreement contains only what the page **needs**.',
      'That it runs in the **build of the interface**, before the release.',
      'That you know where **noise** in pictures comes from and how it goes away.',
      'That a **person** approves a changed picture.'
    ],
    words: [
      ['Interface', 'Here: the server that answers the page with data, also called API.'],
      ['Mock', 'A made-up answer for a test, so that no real server is needed.'],
      ['Agreement', 'A file that says what the page asks and what it needs from the answer. Usually called a contract.'],
      ['Consumer', 'Whoever uses the interface, such as the page.'],
      ['Provider', 'Whoever offers it.'],
      ['Breaking change', 'A change after which somebody\'s page no longer works.'],
      ['Reference picture', 'The approved picture of how it should look.'],
      ['Tolerance', 'By how much the colour of a pixel may differ before it counts.'],
      ['Mask', 'An area in the picture that is not compared, such as a clock.'],
      ['Noise', 'Differences which are no fault.'],
      ['Expand and contract', 'First add the new one, then move everybody over, and only then remove the old one.']
    ],
    prereqs: [['playwright-network-mocking', 'mocks in tests'], ['playwright-flaky-e2e', 'why tests waver'], ['accessibility-testing-ci-axe', 'what else tests do not see']],
    analogy: {
      title: 'the door and the frame',
      paras: [
        'One firm builds doors, another builds frames. Each measures its own work very carefully. On the building site the door does not fit, because the frame maker has moved the hinges by two centimetres "to make it nicer". So both agree on **one** drawing: "The hinges are here." It hangs in both workshops, and in both, each piece is held against it before it leaves the house. How the frame is made on the inside is nobody else\'s business.',
        'And then the painter takes a photo of the finished door and compares it with the one from last month. A scratch is noticed at once. But only if the photo is taken from the same place in the same light. Whoever takes it once in the morning and once in the evening will find a hundred "differences" and soon stop looking.'
      ]
    },
    figures: [
      {
        id: 'gaps', viewBox: '0 0 720 200', title: 'Two gaps in 412 green tests',
        desc: 'Left: the page is tested against a mock made by hand, which still says price. The interface is tested by itself and says pricePence. Both green, together NaN. Right: the tests run in jsdom, where there is no layout. The button exists, has a name and can be clicked. That it lies on top of the price nobody sees.',
        caption: 'Neither team has done anything wrong. The fault lies **between** what they test.',
        svg: `${B(14, 14, 150, 60, 'f-green', ['page + mock', R], ['price: 950', M])}${B(196, 14, 150, 60, 'f-green', ['interface', R], ['pricePence: 950', M])}${T(180, 104, 'each green, together:', S + ' d-mid')}${B(90, 118, 180, 54, 'f-red', ['C7 £NaN', 'd-bold'])}${B(376, 14, 330, 60, 'f-green', ['button is there, has a name,', R], ['can be clicked', R])}${card(442, 100, 88, '£9.50', 'f-red')}`
      },
      {
        id: 'both', viewBox: '0 0 720 196', title: 'One agreement, run twice',
        desc: 'The agreement in the middle. Left: the mock for the page is made from it. Right: the real interface is started, asked, and its answer compared with it. If the interface changes something that the page needs, its own build turns red.',
        caption: 'The mock can no longer be out of date, since it comes from the same file against which the real thing is tested.',
        svg: `${B(260, 50, 200, 92, 'f-yellow', ['agreement', 'd-bold d-small'], ['GET /shows/s1/seats', M], ['id, state, price', M])}${A('M260 96 H218')}${B(14, 60, 200, 72, 'f-blue', ['build of the page', 'd-bold d-small'], ['mock is made from it', R])}${A('M460 96 H502')}${B(506, 60, 200, 72, 'f-green', ['build of the interface', 'd-bold d-small'], ['real answer is compared', R])}${T(114, 160, 'does the page work with it?', S + ' d-mid')}${T(606, 160, 'do we really deliver this?', S + ' d-mid')}${T(360, 24, 'neither needs the other to be running', 'd-good d-small d-mid')}`
      },
      {
        id: 'noise', viewBox: '0 0 720 232', title: 'Seven pictures of the same ticket',
        desc: 'Differing pixels at a tolerance of 0.1, of 62,400. Same machine: 0. Clock went on: 29. Pound sign missing: 578. Text 0.3 pixels further as on another machine: 1,331. Button covers the price: 4,296. Green slightly different: 0. Green clearly different: 4,691.',
        caption: 'Measured with real pictures. The harmless difference of another machine is **more than twice as large** as the missing pound sign.',
        svg: `${[['same machine', 0, 'f-green'], ['clock went on', 29, 'f-yellow'], ['pound sign missing', 578, 'f-red'], ['other machine, same page', 1331, 'f-yellow'], ['button covers the price', 4296, 'f-red'], ['green slightly different', 0, 'f-red'], ['green clearly different', 4691, 'f-red']].map(([n, v, c], i) => `${T(14, 28 + i * 30, n, R)}<rect class="${c}" x="230" y="${12 + i * 30}" width="${Math.max(3, v / 11.5)}" height="22" rx="3"/>${T(244 + Math.max(3, v / 11.5), 28 + i * 30, v.toLocaleString('en-GB'), 'd-bold d-small')}`).join('')}`
      },
      {
        id: 'quiet', viewBox: '0 0 720 190', title: 'Remove the noise at its source',
        desc: 'Four sources and their remedy: other machine, always the same container. Clock and random, fixed. Movement, switched off. Fonts and pictures still loading, wait. Then the limit can be zero.',
        caption: 'The alternative, a generous limit, does not remove the noise. It removes the test.',
        svg: `${[['other machine', 'always the same container'], ['clock, random, live data', 'fixed values'], ['movement, blinking cursor', 'switched off'], ['fonts still loading', 'wait for them']].map(([a, b], i) => `${B(14, 12 + i * 38, 230, 32, 'f-yellow', [a, R])}${A(`M244 ${28 + i * 38} H286`)}${B(290, 12 + i * 38, 230, 32, 'f-blue', [b, R])}`).join('')}${A('M520 86 H556', '-good')}${B(560, 40, 146, 92, 'f-green', ['limit: 0', 'd-bold'], ['pixels', R])}`
      },
      {
        id: 'which', viewBox: '0 0 720 176', title: 'Which picture is worth it?',
        desc: 'Many small pictures: each component in each state, light and dark. A few large pictures: five important pages on a phone and a desktop. None of pages whose content changes all the time.',
        caption: 'A small picture says where the fault is. A large one says that things fit together. One needs many of the first and few of the second.',
        svg: `${Array.from({ length: 24 }, (_, i) => `<rect class="f-green" x="${14 + (i % 8) * 34}" y="${30 + Math.floor(i / 8) * 34}" width="28" height="28" rx="4"/>`).join('')}${T(146, 154, 'components, all states', R + ' d-mid')}${Array.from({ length: 5 }, (_, i) => `<rect class="f-blue" x="${318 + i * 40}" y="30" width="34" height="92" rx="4"/>`).join('')}${T(414, 154, 'five important pages', R + ' d-mid')}<rect class="f-none" x="550" y="30" width="150" height="92" rx="4"/>${T(625, 82, 'news, search', S + ' d-mid')}${T(625, 154, 'not worth it', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'rename', viewBox: '0 0 720 148', title: 'Mortimer wants to rename a field',
      desc: 'Seven frames with page team, agreement and interface team. 1: agreement written. 2: interface build green. 3: rename, build red. 4: both fields. 5: page moves over. 6: agreement changed. 7: old field removed.',
      svg: `<g class="step-frame" data-caption="Step 1: Jocasta writes down what the seat plan needs: id, state and price. The mock for all tests of the page is now made from this.">${fr('needs id, state, price', 'price: 950', 'nothing new', 'f-blue', 'f-grey', 'l', 'only what the page really reads')}</g>
        <g class="step-frame" data-caption="Step 2: the file lies with the interface. There the real server is started with each build, asked, and compared. It delivers more fields than agreed. That is fine.">${fr('goes on working', 'price: 950', 'delivers it: green', 'f-grey', 'f-green', 'r', 'more fields are no problem', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: Mortimer renames price to pricePence. The tests there are green. The agreement is not: answer.seats[0].price: undefined instead of number. Mortimer sees this after two minutes, in the pull request itself.">${fr('notices nothing', 'price: 950', 'pricePence: red', 'f-grey', 'f-red', 'R', 'found by whoever caused it, before the release', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 4: so not rename, but add. The interface now delivers both, price and pricePence. All old pages go on working. It can be released at once.">${fr('goes on working', 'price: 950', 'delivers both: green', 'f-grey', 'f-green', 'r', 'expand: nobody has to wait for anybody', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: a week later, Jocasta changes the page to pricePence, and the agreement along with it. The mock changes by itself.">${fr('uses pricePence', 'pricePence: 950', 'delivers both: green', 'f-blue', 'f-green', 'lr', 'the page moves over when it suits its team')}</g>
        <g class="step-frame" data-caption="Step 6: may the old field go? Mortimer looks through all agreements: does anybody still need price? One does, the ticket machine in the foyer. So wait.">${fr('has moved over', 'machine: price', 'still delivers both', 'f-grey', 'f-yellow', 'r', 'the agreements say who still needs it', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 7: the machine has been updated. Now nobody needs price any more. The field is removed, and all agreements stay green. Nobody was called at night.">${fr('all fine', 'pricePence: 950', 'only pricePence: green', 'f-grey', 'f-green', 'r', 'contract: the old one goes last', 'd-good')}</g>`
    }],
    bigPicture: [
      'A test always answers only the question that it asks. A test of the page with a mock asks: "Does the page work if the answer looks like **this**?" It does not ask whether the answer really looks like this. And a test in jsdom asks: "Is there a button?" It does not ask where it is.',
      { figure: 'gaps' },
      'Both gaps can be closed without testing the entire system. For the first there is a file that both sides check. For the second there are pictures. Both are quick, and both have one weak spot. The agreement must not ask for too much. The picture must not be noisy.'
    ],
    stepsIntro: ['Jocasta looks after the page of the Kestrelmere cinema, Mortimer the interface. The code of this guide has seven tests. The agreement was checked against a real small server. The pictures were really drawn and compared, though by a program for SVG and not by a browser. The settings for Playwright come from its documentation.'],
    steps: [
      {
        title: 'write down what the page needs',
        body: [
          { figure: 'both' },
          'The agreement says: "I ask this. I need these fields, of this kind." The example values make it readable, and are at the same time the mock. Only the **kind** is compared: `950` stands for "a number". For a field with fixed values, `oneOf` lists those that the page knows.',
          'The most important rule: write down **only** what the page reads. If you copy the entire answer, any change breaks your agreement, even if it does not concern you. Then after a month nobody takes it seriously.',
          'So that nobody has to guess, `watch` helps. It wraps the answer and notes which fields the page really reads. With the seat plan these were `title`, `id`, `state` and `price`. `startsAt` had been on the list out of habit.'
        ]
      },
      {
        title: 'let the interface check it',
        body: [
          'And now the half that is often forgotten. The agreement is worth nothing if only the page runs it. It has to run in the build of the **interface**: start the real server, prepare the data, ask, compare.',
          'The messages say place and name: `answer.seats[0].price: undefined instead of number`, and in addition who needs it: "seat plan". Mortimer sees this in the pull request and does not have to ask anybody.',
          'For each agreement there is a sentence on what must be there, such as "a show with free seats". The interface knows how to set this up. Without it, the test would depend on what happens to be in the database, and would waver.'
        ]
      },
      {
        title: 'change something without breaking it',
        body: [
          { stepper: 'rename' },
          'Renaming is adding, moving over and removing. This takes longer than a night, but nobody has to release at the same time as somebody else. This also helps with pages that have been open since yesterday, and with the app on a phone that has not been updated.',
          'The agreements answer a question that otherwise nobody can answer: "Who still needs this field?" One looks it up and does not have to send a mail to everybody.'
        ]
      },
      {
        title: 'agreement or common description?',
        body: [
          'There is a second way: a complete description of the interface, usually in OpenAPI or GraphQL. From it types and mocks are generated, and a program compares the old and the new description with each change. This is less work if there is such a description anyway.',
          'Its weakness: it knows what is **offered**, but not what is **used**. So it warns of each removed field, even if nobody has read it for years. And it does not check by itself whether the server really does what the description says.',
          { table: { title: 'When which one?', head: ['Situation', 'Take'], rows: [
            ['One team, one repository', 'Common types are enough'],
            ['One interface, many unknown users', 'Description, and compare it with each change'],
            ['A few teams that know each other', 'Agreements by the users'],
            ['Foreign interface, such as payment', 'Check the answer at runtime, and once a night against their test system']
          ] } },
          'In all cases, check important answers in the live system too. If `price` is missing, a clear message is better than "£NaN".'
        ]
      },
      {
        title: 'take pictures, and first make it quiet',
        body: [
          { figure: 'noise' },
          'Now for the second gap. One takes a picture and compares it pixel by pixel with the approved one. The button on top of the price was 4,296 pixels. No unit test would have noticed it.',
          'But look at the fourth line. The **same** page, with the text shifted by 0.3 pixels, as happens on a different operating system, results in 1,331 pixels. The pound sign that is really missing results in 578. So if you set the limit to "2.5 % may differ" to have some peace, the missing pound sign goes through with room to spare.',
          { figure: 'quiet' },
          'So one does not raise the limit but removes the noise. Always take the pictures in the same container, including the approved ones: never from your own Mac. Fix the clock, switch off movement, wait for the fonts. Then the difference on the same machine was exactly 0.'
        ]
      },
      {
        title: 'know what a picture overlooks',
        body: [
          'The tolerance says by how much **one** pixel may differ. At 0.1, the slightly different green gave 0 pixels: the picture says "the same", although the colour of the brand is wrong. At 0.05 it was over 4,000. Playwright starts with 0.2, which is even more generous. Check colours in the list of the design system rather than in pictures.',
          'A mask covers what always changes, such as the clock. It is better to fix the clock, because behind a mask any fault can hide. If you do mask, keep it as small as possible.',
          { figure: 'which' },
          'And choose. A picture of each component in each state is small, quick and says where the fault is. Then a handful of whole pages, on a phone and on a large screen. 400 pictures of whole pages mean that a new footer turns 400 tests red.'
        ]
      },
      {
        title: 'a person approves',
        body: [
          'If a picture has changed, that is not a fault yet. It is a question: "Did you want this?" So the pull request shows three pictures: before, after, and the difference. Whoever reviews says yes or no. The new pictures are part of the pull request, like code.',
          'The most dangerous command is the one that renews all pictures. `--update-snapshots` turns everything green, no matter what is on it. If somebody runs it out of annoyance on a Friday, the covered price is the approved picture from now on. So: never in CI, and in the review nobody waves "23 pictures updated" through.',
          { callout: { kind: 'warn', paras: ['Watch **one** number: how often was a red picture test a real fault? If it is less than one out of three, people click it away without looking. Then repair the noise first, before you add new pictures.'] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, begin with the gap and not with the tool. "Mocks test my idea of the interface. An agreement tests whether the idea is right." And for the pictures: "jsdom knows no layout." If you then say why a limit of 2.5 % is a bad idea, with an example such as the pound sign, it is clear that you have been through this.',
      'And say what you would **not** test like this. The way through three systems still needs one or two real tests in the whole system. Agreements check that the parts fit each other. They do not check that the sum makes sense.'
    ],
    staffIntro: 'A staff-level answer adds four things: how one gets the other team on board, how many tests one can remove in return, how the agreements find each other, and where pictures cost more than they bring.',
    staffPoints: [
      { title: 'The other team has to want it', body: [
        'With agreements, the interface team gets red builds because of somebody else\'s file. If they only find out about it on that day, there will be trouble. Show them what they get out of it: for the first time, they can remove a field without being afraid. Begin with **one** interface that broke recently, and with a warning in place of a stop. After a month in which it was right three times, they ask for it themselves.',
        { callout: { kind: 'staff', paras: ['Agree on a rule for disputes: an agreement may only contain what the page really uses. If something else is in there, the interface team may delete it. This keeps the files short, and prevents one team from holding another one captive.'] } }
      ] },
      { title: 'What one can remove in return', body: [
        'Many companies have 200 tests that run through the whole system, take 50 minutes and fail once a day because somebody else\'s test server is down. Most of them only check whether the parts fit together. That is precisely what agreements do in seconds. At Kestrelmere, 60 tests turned into 8: buy, refund, sign in, and five that have gone wrong before. This is the calculation with which one convinces the management.'
      ] },
      { title: 'How the files find each other', body: [
        'With two teams it is enough to put the file into the other repository by pull request. With ten, one needs a place at which all agreements lie, together with the information about which version is live at the moment. Then the question before a release is: "Does my new version fit all that are **currently out there**?" There are ready-made tools for this, such as the broker by Pact. Take one only when the pull requests really become a burden.'
      ] },
      { title: 'Where pictures do not pay off', body: [
        'On pages that are rebuilt each week. With content that comes from an editorial department. With charts whose data changes. In all of these cases the picture is red because something is **supposed** to be different. One can still test a lot there without a picture: does the text overlap? Is something wider than the screen? One can ask the browser this directly, with a few lines, and the answer does not depend on how a letter is drawn.'
      ] }
    ],
    walks: [
      { label: 'contract.js: compare and make an example', lang: 'js',
        code: `// An agreement between a page and an interface: only what the page really needs.
export const oneOf = (...values) => ({ oneOf: values });
export const maybe = shape => ({ maybe: shape });               // may be missing or null
const kind = v => v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v;

// All differences between the agreement and a real answer. More fields than agreed are fine.
export function differences(shape, value, path = 'answer') {
  if (shape?.oneOf) return shape.oneOf.includes(value) ? [] : [\`\${path}: \${JSON.stringify(value)} was not agreed\`];
  if (shape?.maybe !== undefined) return value == null ? [] : differences(shape.maybe, value, path);
  if (kind(shape) !== kind(value)) return [\`\${path}: \${kind(value)} instead of \${kind(shape)}\`];
  if (Array.isArray(shape)) return value.flatMap((v, i) => differences(shape[0], v, \`\${path}[\${i}]\`));
  if (kind(shape) === 'object') return Object.keys(shape).flatMap(k => differences(shape[k], value[k], \`\${path}.\${k}\`));
  return [];                                                    // the example value itself does not matter
}

// For the tests of the page: an answer made from the agreement, not made up by hand.
export function example(shape) {
  if (shape?.oneOf) return shape.oneOf[0];
  if (shape?.maybe !== undefined) return example(shape.maybe);
  if (Array.isArray(shape)) return shape.map(example);
  if (kind(shape) === 'object') return Object.fromEntries(Object.entries(shape).map(([k, v]) => [k, example(v)]));
  return shape;
}`,
        notes: [
          'More fields than agreed are deliberately no fault. Otherwise nobody could ever add anything.',
          'An empty list is in order. That is why the sentence "a show with **free seats**" is needed: otherwise the test checks nothing at all.'
        ] },
      { label: 'agreements.js and provider.js: in the build of the interface', lang: 'js',
        code: `import { maybe, oneOf } from './contract.js';

// Written by the team of the page, lies with the team of the interface, is run by both.
export const seats = {
  who: 'seat plan', asks: 'GET /shows/s1/seats', given: 'a show with free seats',
  answer: {
    show: { title: 'The Lighthouse', startsAt: '2026-12-26T19:30:00Z' },
    seats: [{ id: 'C7', state: oneOf('free', 'held', 'sold'), price: 950, note: maybe('no view of the left') }],
  },
};

// In the build of the interface: start the real one, ask, compare with each agreement.
import { differences } from './contract.js';

export async function checkProvider(agreements, { base, prepare }) {
  const broken = [];
  for (const { who, asks, given, answer } of agreements) {
    const [method, path] = asks.split(' ');
    await prepare(given);                                       // for example: put a show in the database
    const reply = await fetch(base + path, { method });
    const wrong = reply.ok ? differences(answer, await reply.json()) : [\`status \${reply.status}\`];
    if (wrong.length) broken.push({ who, asks, wrong });
  }
  return broken;
}`,
        notes: [
          'In the tests of the page: `example(seats.answer)` is the answer of the mock.',
          'If the interface needs a sign-in, `prepare` also provides a test user.'
        ] },
      { label: 'reads.js: what does the page really read?', lang: 'js',
        code: `// Notes which fields the page really reads. So the agreement contains no wishes.
export function watch(value, path = '', seen = new Set()) {
  if (typeof value !== 'object' || value === null) return { value, seen };
  const proxy = new Proxy(value, {
    get(target, key, self) {
      const v = Reflect.get(target, key, self);
      if (typeof key === 'symbol' || (Array.isArray(target) && !/^\\d+$/.test(key))) return v;
      const here = Array.isArray(target) ? \`\${path}[]\` : path ? \`\${path}.\${key}\` : key;
      seen.add(here);
      return watch(v, here, seen).value;
    },
  });
  return { value: proxy, seen };
}`,
        notes: [
          'Use it in the tests of the page: wrap the mock, run all tests, print the list. Whatever is in the agreement and never appears here may go.',
          'If the page passes on the whole object, for instance with `{...seat}`, everything counts as read.'
        ] },
      { label: 'pixels.js and the settings for Playwright', lang: 'js',
        code: `// Compares two pictures, pixel by pixel. Both: { width, height, pixels: RGBA }
export function compare(a, b, { tolerance = 0.1, masks = [] } = {}) {
  if (a.width !== b.width || a.height !== b.height) return { same: false, why: 'other size', count: Infinity };
  let count = 0, box = null;
  for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) {
    if (masks.some(m => x >= m.x && x < m.x + m.w && y >= m.y && y < m.y + m.h)) continue;
    const i = (y * a.width + x) * 4;
    const by = Math.max(...[0, 1, 2, 3].map(c => Math.abs(a.pixels[i + c] - b.pixels[i + c]))) / 255;
    if (by <= tolerance) continue;
    count++;
    box = box ? { x0: Math.min(box.x0, x), y0: Math.min(box.y0, y), x1: Math.max(box.x1, x), y1: Math.max(box.y1, y) }
      : { x0: x, y0: y, x1: x, y1: y };
  }
  return { same: count === 0, count, share: count / (a.width * a.height), box };
}

// playwright.config.js: the same in the real browser
export default {
  use: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, reducedMotion: 'reduce' },
  expect: { toHaveScreenshot: { maxDiffPixels: 0, threshold: 0.1, animations: 'disabled' } },
};
// in the test:  await page.clock.setFixedTime('2026-12-26T14:02:00Z');
//               await page.evaluate(() => document.fonts.ready);
//               await expect(page).toHaveScreenshot('ticket.png');`,
        notes: [
          '`box` says where the difference is. That is worth more than a percentage.',
          'The second part was not run. The names of the settings come from the documentation.'
        ] }
    ],
    demos: [
      {
        title: 'What may the interface change?',
        intro: 'The page needs id, state (free, held or sold) and price as a number. Change the answer.',
        markup: `<div class="demo-controls"><label>Change <select class="ct-c"><option value="none">nothing</option><option value="more">a new field row</option><option value="value">other values</option><option value="rename">price is now called pricePence</option><option value="both">price and pricePence</option><option value="text">price as text</option><option value="state">a new state: blocked</option></select></label></div>
          <div class="demo-stage"><ul class="ct-list"></ul></div><p class="demo-readout ct-read" aria-live="polite"></p>`,
        css: '.ct-list{margin:0;padding-left:20px;font-size:14px;display:grid;gap:6px;overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s), base = { id: 'C7', state: 'free', price: 950 }, make = { none: s => s, more: s => ({ ...s, row: 'C' }), value: () => ({ id: 'A1', state: 'sold', price: 1200 }), rename: ({ price, ...s }) => ({ ...s, pricePence: price }), both: s => ({ ...s, pricePence: 950 }), text: s => ({ ...s, price: '9.50 pounds' }), state: s => ({ ...s, state: 'blocked' }) };
          function show() { const s = make[$('.ct-c').value](base), wrong = []; if (typeof s.id !== 'string') wrong.push('id'); if (!['free', 'held', 'sold'].includes(s.state)) wrong.push(`state: "${s.state}" was not agreed`); if (typeof s.price !== 'number') wrong.push(`price: ${typeof s.price} instead of number`);
            G.put($('.ct-list'), [`Answer: ${JSON.stringify(s)}`, `The page shows: ${s.id} £${(s.price / 100).toFixed(2)}, ${s.state}`, 'Test of the page with a mock made by hand: green', `Agreement in the build of the interface: ${wrong.length ? wrong.join(', ') : 'green'}`].map(t => G.el('li', {}, t))); G.put($('.ct-read'), wrong.length ? 'Stopped before the release.' : 'May go out.'); }
          $('.ct-c').addEventListener('change', show); show();
        },
        read: 'The third line is always green. That is the whole problem in one line.'
      },
      {
        title: 'Limit and noise',
        intro: 'Five differences, as measured in the guide, each in pixels of 62,400. Move the limit, or remove the noise.',
        markup: `<div class="demo-controls"><label>Up to <input type="range" class="px-l" min="0" max="5000" step="50" value="0"> <span class="px-n"></span> pixels may differ</label><label><input type="checkbox" class="px-q"> same container, clock fixed</label></div>
          <div class="demo-stage"><ul class="px-list"></ul></div><p class="demo-readout px-read" aria-live="polite"></p>`,
        css: '.px-list{margin:0;padding-left:20px;font-size:14px;display:grid;gap:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s), all = [['clock went on', 29, false], ['other machine', 1331, false], ['pound sign missing', 578, true], ['button covers the price', 4296, true], ['green clearly different', 4691, true]];
          function show() { const limit = +$('.px-l').value, quiet = $('.px-q').checked; let alarm = 0, missed = 0; G.put($('.px-n'), limit.toLocaleString('en-GB')); G.put($('.px-list'), all.map(([n, v, bad]) => { const px = quiet && !bad ? 0 : v, red = px > limit; if (red && !bad) alarm++; if (!red && bad) missed++; return G.el('li', {}, `${n}: ${px.toLocaleString('en-GB')}, ${red ? 'red' : 'green'}${red === bad ? '' : bad ? ' (overlooked!)' : ' (false alarm)'}`); })); G.put($('.px-read'), !alarm && !missed ? 'All faults found, no false alarm.' : `${alarm} false alarm${alarm === 1 ? '' : 's'}, ${missed} fault${missed === 1 ? '' : 's'} overlooked.`); }
          $('.px-l').addEventListener('input', show); $('.px-q').addEventListener('change', show); show();
        },
        read: 'Look for a limit that gets everything right, without the tick. There is none. With the tick, 0 is right.'
      }
    ],
    mistakes: [
      { wrong: 'Writing mocks by hand and trusting them.', right: 'Make them from the agreement that the real interface is checked against.' },
      { wrong: 'Copying the whole answer into the agreement.', right: 'Only the fields that the page reads. Otherwise each change is a dispute.' },
      { wrong: 'Only the page runs the agreement.', right: 'It has to run in the build of the interface, before the release.' },
      { wrong: 'Renaming a field in one step.', right: 'Add the new one, move everybody over, then remove the old one.' },
      { wrong: '"2.5 % may differ, then we have peace."', right: 'The missing pound sign was 0.9 %. Remove the noise, and set the limit to 0.' },
      { wrong: 'Approved pictures from your own computer.', right: 'Always from the same container as in CI.' },
      { wrong: '`--update-snapshots`, because it is red.', right: 'Look at each picture first. Otherwise the fault becomes the reference.' }
    ],
    say: [
      'Unit tests have two gaps. A mock only tests my idea of the interface, and jsdom knows no layout. For the first I use agreements, for the second pictures.',
      'The agreement is written by the team of the page, with only those fields that the page really reads. The mock is made from it, and the build of the interface starts the real server and compares. So whoever breaks something notices it themselves, before the release. More fields are always allowed. For renaming: add, move over, remove, and the agreements say who still needs the old one.',
      'For pictures, the most important thing is quiet. Same container, fixed clock, no movement, fonts loaded. Then the limit can be zero. A generous limit in per cent looks convenient, but real faults such as a missing currency sign are often smaller than the noise of another operating system.',
      'I take many small pictures of components and a few of whole pages. A changed picture is a question that a person answers in the pull request. And I keep a few real tests through the whole system, for the ways that earn money.'
    ],
    follow: [
      ['Isn\'t TypeScript enough?', 'Within one repository, for the most part yes: if both sides use the same type, renaming breaks the build. As soon as there are two repositories, or two release dates, the type in the page is only a claim. TypeScript never looks at the real answer. With types generated from the description of the interface it gets better, but only as good as the description. The agreement asks the real server, and that is the difference.'],
      ['How do you deal with errors, not just the good case?', 'With agreements of their own: "given: the show is sold out", "given: no show with this number". The page needs something from these answers too, for example a code by which it chooses the sentence. In practice these are the ones that find the most. Everybody tests the good case anyway. That the error message now has a different shape is usually only noticed when somebody sees a white page in the evening.'],
      ['Who pays for the pictures if they are in the repository?', 'Small pictures of components have a few kilobytes, so hundreds are no problem. With large pages it adds up, because Git keeps each version for ever. Then use Git LFS, or a service that stores them and offers a page for approving. The service also takes the pictures in its own uniform browsers, and one source of noise is gone. On the other hand, your pages leave the house. For a cinema that is fine, for a bank rarely.'],
      ['What about dark mode, languages, large type?', 'They multiply. Four widths, two colour schemes, three languages are 24 pictures per state. So do not take everything with everything. For components: each state in light and dark, and one each with a very long text and one from right to left. For the five pages: phone and desktop, light. If a component is right in all variants, the page usually is as well. And very long texts find more faults than all other languages together.'],
      ['Can one let an AI judge the pictures?', 'As help for sorting, yes: "This is probably only the footer, this looks like an overlap". It can also find things which a comparison of pixels cannot, because it does not need any approved picture. I would not leave the approval to it alone. It is sometimes confident and wrong, and it does not know that the price had to move for a legal reason. And the noise still has to go: a good judge does not help if 300 pictures are red each day.']
    ],
    quiz: [
      ['Why did 412 tests stay green, although the page showed "£NaN"?', 'The page was tested against a mock made by hand, which still had the old name.'],
      ['Where does the agreement have to run so that it helps?', 'In the build of the interface, against the real server, before the release.'],
      ['The interface delivers an additional field. Does the agreement break?', 'No. More than agreed is always fine.'],
      ['How do you find out whether a field can be removed?', 'Look whether any agreement still contains it.'],
      ['The same page on another operating system gives 1,331 different pixels, a missing pound sign 578. What follows?', 'No limit separates the two. The noise has to go, by always using the same container.'],
      ['What does a tolerance of 0.1 overlook?', 'Small differences in colour, even if they are on a large area.'],
      ['A picture test is red. What is your first step?', 'Look at the difference. Only if it was wanted is the picture renewed, in the pull request.']
    ],
    takeaways: [
      'A mock only tests your idea of the answer.',
      'One agreement, checked by both sides.',
      'Only what the page really reads.',
      'More fields are always allowed.',
      'Add, move over, remove.',
      'First make pictures quiet, then compare.',
      'A limit in per cent hides real faults.',
      'A person approves each new picture.'
    ],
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
      good: [
        'A mock tests your **idea** of the answer. An agreement (contract) with only the fields the page reads makes the mock **and** runs in the interface\'s build against the real server: `answer.seats[0].price: undefined instead of number`, before the release. More fields are fine. Rename = add, move over, remove; the agreements say who still needs the old one.',
        'Pictures: measured, another machine 1,331 px, a missing pound sign 578 px, so **no percentage limit** separates noise from faults. Same container, fixed clock, no movement, fonts loaded, then limit 0. Tolerance hides small colour changes. Many small pictures of components, a few pages; a person approves each change, never `--update-snapshots` blindly.'
      ],
      code: { lang: 'js', tags: ['contract', 'testing', 'visual', 'mock'], src: "const kind = v => v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v;\n\n// What differs between the agreement and the real answer? More fields are fine.\nexport function differences(shape, value, path = 'answer') {\n  if (kind(shape) !== kind(value)) return [`${path}: ${kind(value)} instead of ${kind(shape)}`];\n  if (Array.isArray(shape))\n    return value.flatMap((v, i) => differences(shape[0], v, `${path}[${i}]`));\n  if (kind(shape) === 'object')\n    return Object.keys(shape).flatMap(k => differences(shape[k], value[k], `${path}.${k}`));\n  return [];                                    // the example value itself does not matter\n}\n\nconst seats = { seats: [{ id: 'C7', state: 'free', price: 950 }] };   // also the mock\n// in the build of the interface:\n// expect(differences(seats, await (await fetch(url)).json())).toEqual([]);" }
    }
  });
})();
