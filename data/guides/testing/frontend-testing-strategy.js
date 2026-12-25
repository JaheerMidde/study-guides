(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  const no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';
  // One stepper frame: a row of stations, the active one, what happens there.
  const STATIONS = ['editor', 'pull request', 'merge', 'release', 'live'];
  const fr = (at, state, what, time, note) => `${STATIONS.map((s, i) => B(12 + i * 142, 18, 126, 36, i < at ? ok : i === at ? state : no, [s, i === at ? 'd-bold' : 'd-small'])).join('')}${STATIONS.slice(1).map((s, i) => A(`M${140 + i * 142} 36 H${151 + i * 142}`)).join('')}
    ${T(12, 92, what)}${T(12, 118, time, 'd-warn')}${T(12, 144, note, 'd-dim')}`;

  registerGuide('frontend-testing-strategy', {
    schema: 2,
    id: 'frontend-testing-strategy', track: 'testing', order: 2, level: 'Medium',
    title: 'A testing strategy for a frontend: pyramid, trophy and what to test where',
    concepts: ['testing', 'architecture', 'devops', 'quality'],
    verified: '2026-12-25',
    goal: 'The gliding club "Thermal Ridge" lets guests book a trial flight online. Its app has 412 tests that click through a real browser. They take 47 minutes, and nearly every time one of them is red without a reason. So people press "run again", and merge. Last month, the price was wrong for five days, and no test had said anything. By the end of this guide you will be able to plan the tests for a whole team: which kind finds which fault, with a small experiment to prove it, how many of each you need, when each of them runs, and how a slow, red collection becomes a quick one that people believe.',
    question: ['Design a testing strategy for a frontend app: what do you test, at which level, and when does it run?'],
    ask: [
      'What is the difference between the **pyramid** and the **trophy**? Which one do you follow?',
      'Which faults does **no** test with a pretended API find?',
      'What runs for each **pull request**, what at night, and what after the release?',
      'The team has 412 slow browser tests, and nobody trusts them. What do you do **first**?'
    ],
    plain: 'Nobody outside of the team sees a test. What people see is that the app works on Tuesday as it did on Monday. And the team sees that an answer comes in minutes, and that red means: something is really broken.',
    expects: [
      'That you start from **faults**, and choose the cheapest kind of test that finds each one.',
      'That in a frontend, most faults sit **between** the parts, so component tests get the most room.',
      'That you know the two blind spots: the **real API** and the **real look**.',
      'That there are few browser tests, for the journeys that earn the money, and why few.',
      'That a test which is sometimes red for no reason is worse than none.'
    ],
    words: [
      ['Static check', 'A program reads the code without running it: types, linting.'],
      ['Unit test', 'A test for one function, without a page.'],
      ['Component test', 'A test that shows a part of the page, clicks in it, and pretends only the network. Also called an integration test.'],
      ['Contract test', 'It checks that the real API still sends what the page expects.'],
      ['End-to-end test (E2E)', 'A real browser clicks through the real app.'],
      ['Visual test', 'It compares a picture of the page with the last good one.'],
      ['Smoke test', 'A few quick checks after a release: does it start at all?'],
      ['Pyramid', 'Many unit tests, fewer in the middle, few in the browser.'],
      ['Trophy', 'Static checks as a foot, a thick middle of component tests, few in the browser.'],
      ['Ice cream cone', 'A pyramid on its head: nearly everything is tested in the browser.'],
      ['Flaky test', 'A test that is sometimes red and sometimes green with the same code.'],
      ['Mutation test', 'You put a fault into the code on purpose and look whether a test notices.'],
      ['Shard', 'One part of the tests, on a machine of its own.'],
      ['Pipeline', 'The steps that run by themselves for each change.']
    ],
    prereqs: [
      ['test-what', 'risk, the levels of tests, and edge cases'],
      ['react-basics', 'components, state and events'],
      ['frontend-api-client', 'where the page talks to the server']
    ],
    analogy: {
      title: 'before a glider leaves the ground',
      paras: [
        'Maud flies gliders, and before a flight there are several checks. The parts have pins and holes of different sizes, so a wing **cannot** be put on the wrong way round. That is the static check: it costs nothing. Then each rudder is moved by hand: a unit test. Then comes the most useful check. Maud sits inside and moves the stick, and a **helper outside** holds the rudder and says what it does. It takes a minute, and it finds what matters: whether the **connections** are right. That is a component test.',
        'Then the radio: "Can you hear me?" The tower must answer in the same language. That is the contract. After a repair, there is one short flight around the field, and not twenty. It takes long, and it needs good weather. And in the air, Maud keeps looking at the instruments, because no check on the ground shows today\'s wind. Nobody would replace all of this by "we just fly forty times and see".'
      ]
    },
    figures: [
      {
        id: 'shapes', viewBox: '0 0 720 226', title: 'Three shapes',
        desc: 'Left the pyramid: wide unit tests, narrower component tests, narrow E2E. Middle the trophy: a foot of static checks, a small layer of unit tests, a wide layer of component tests, a narrow top of E2E. Right the ice cream cone: wide E2E at the top, narrow layers below.',
        caption: 'The width is the **number of tests**. The two on the left differ only in what is in the middle.',
        svg: `${[['pyramid', [['E2E', 60, bad], ['component', 110, ye], ['unit', 180, ok]]], ['trophy', [['E2E', 60, bad], ['component', 200, ye], ['unit', 100, ok], ['static', 150, gr]]], ['ice cream cone', [['E2E', 210, bad], ['component', 100, ye], ['unit', 56, ok]]]].map(([t, rows], c) => { const x = 122 + c * 238; return T(x, 22, t, 'd-bold d-mid') + rows.map(([n, w, f], i) => B(x - w / 2, 36 + i * 40, w, 34, f, [n, 'd-small'])).join(''); }).join('')}${T(122, 216, 'many small rules', S + ' d-mid')}${T(360, 216, 'many connections', S + ' d-mid')}${T(598, 216, 'Thermal Ridge today', S + ' d-mid')}`
      },
      {
        id: 'matrix', viewBox: '0 0 720 392', title: 'Nine faults, four layers',
        desc: 'The measured table. Wrong name of a field: found by types. Discount from 4 people: found by unit and component. People and minutes swapped, button not connected, error message missing, label without a field: only component. API renames a field: only contract. Button under a banner and wrong address of the live server: found by none of the four.',
        caption: 'The result of `matrix.mjs` further down. No layer finds everything, and **two faults get past all four**.',
        svg: `${['types', 'unit', 'component', 'contract'].map((t, i) => T(372 + i * 90, 22, t, 'd-dim d-mid')).join('')}${[['a wrong name of a field', '1000'], ['the discount begins at 4 people', '0110'], ['people and minutes swapped', '0010'], ['the button is not connected', '0010'], ['the error message is missing', '0010'], ['a label belongs to no field', '0010'], ['the API renames a field', '0001'], ['the button lies under a banner', '0000'], ['the live server has a wrong address', '0000']].map(([t, v], r) => `${T(12, 54 + r * 37, t)}${[...v].map((x, i) => B(332 + i * 90, 34 + r * 37, 80, 30, x === '1' ? ok : v === '0000' ? bad : no, [x === '1' ? 'found' : '-', x === '1' ? 'd-small' : S])).join('')}`).join('')}${T(12, 382, 'time for one run, in seconds', 'd-dim')}${['0.2', '1.1', '1.6', '0.6'].map((t, i) => T(372 + i * 90, 382, t, 'd-mono d-mid')).join('')}`
      },
      {
        id: 'flaky', viewBox: '0 0 720 206', title: 'Why few browser tests',
        desc: 'Bars: how often is the whole run green, when each test is right in 199 of 200 runs? With 12 tests 94 percent, with 50 tests 78 percent, with 200 tests 37 percent, with 400 tests 13 percent.',
        caption: 'Each single test is quite good. **Together**, 400 of them are red nearly every time.',
        svg: `${T(12, 22, 'each test is right in 199 of 200 runs. How often is the whole run green?', 'd-dim')}${[[12, 94, ok], [50, 78, ok], [200, 37, ye], [400, 13, bad]].map(([n, p, f], i) => `${T(12, 60 + i * 38, n + ' tests', 'd-bold')}${B(120, 40 + i * 38, p * 5, 30, f, p > 20 ? [p + ' %', 'd-small'] : ['', S])}${p > 20 ? '' : T(130 + p * 5, 60 + i * 38, p + ' %', 'd-small')}`).join('')}`
      },
      {
        id: 'when', viewBox: '0 0 720 232', title: 'What runs when',
        desc: 'Five columns. While typing: types and the tests of the open file, seconds. Pull request: types, all unit and component tests, contract, accessibility, six journeys in one browser, under 8 minutes. After the merge: pictures of key screens. At night: all browsers, all journeys. After the release: three smoke tests and the numbers of real visitors.',
        caption: 'The rule: what may stop a change must be **quick** and must be **right**. Everything else runs later.',
        svg: `${[['while typing', 'seconds', ['types', 'open file'], bl], ['pull request', 'under 8 minutes', ['types, linting', 'unit, component', 'contract', '6 journeys'], ok], ['after the merge', '15 minutes', ['key pictures', 'other browser'], gr], ['at night', 'an hour', ['all browsers', 'all journeys', 'slow devices'], gr], ['after release', 'minutes, then always', ['3 smoke tests', 'errors, sales'], ye]].map(([t, time, l, f], i) => `${B(8 + i * 142, 30, 134, 150, f)}${T(75 + i * 142, 20, t, 'd-bold d-mid')}${l.map((s, k) => T(75 + i * 142, 62 + k * 28, s, 'd-small d-mid')).join('')}${T(75 + i * 142, 200, time, S + ' d-mid')}`).join('')}${T(12, 224, 'Only the second column may stop a change.', 'd-dim')}`
      },
      {
        id: 'blind', viewBox: '0 0 720 186', title: 'Two places where a pretended network is blind',
        desc: 'In the middle the page. To the left the pretended API with an example answer. The real API has changed. To the right the DOM in jsdom without a look. The real browser shows a banner over the button. Below: a contract test compares the example with the real API, a picture test compares the look.',
        caption: 'All component tests stay green in both cases. So each gap needs **one** test of another kind.',
        svg: `${B(12, 28, 160, 44, gr, ['our example', 'd-bold'], ['seats: 4', M])}${A('M176 50 H266')}${B(270, 28, 180, 44, ok, ['component tests', 'd-bold'], ['green', S])}${A('M454 50 H544')}${B(548, 28, 160, 44, gr, ['DOM without a look', 'd-small'], ['button is there', S])}
          ${B(12, 112, 160, 44, bad, ['the real API', 'd-bold'], ['places: 4', M])}${A('M92 108 V78')}${T(104, 98, 'contract test', 'd-small')}${B(548, 112, 160, 44, bad, ['the real browser', 'd-bold'], ['banner over it', S])}${A('M628 108 V78')}${T(536, 98, 'picture, E2E', 'd-small d-end')}${T(12, 178, 'The page works against an example that no longer exists, in a browser that nobody has.', 'd-dim')}`
      }
    ],
    steppers: [{
      id: 'change', viewBox: '0 0 720 160', title: 'A change of the price goes live',
      desc: 'Seven frames with five stations: editor, pull request, merge, release, live. A type error in the editor, a unit test for the boundary, component tests in the pull request, a contract test turns red, six journeys pass, release to a few, the numbers of real visitors show a fault on old phones.',
      svg: `<g class="step-frame" data-caption="Step 1: Maud adds a price for children. The editor marks a wrong name before the file is saved.">${fr(0, ye, 'Property "child" does not exist. Did you mean "children"?', '0 seconds', 'The cheapest fault is the one that never leaves the editor.')}</g>
        <g class="step-frame" data-caption="Step 2: the rule has a border at 14 years. Three unit tests stand around it: 13, 14 and 15.">${fr(0, bl, 'Tests for the open file run at each save.', '1 second', 'Unit tests are for rules with many cases, and prices are such a rule.')}</g>
        <g class="step-frame" data-caption="Step 3: the pull request. Component tests book a flight for a family, with a wrong age, and with a server that fails.">${fr(1, bl, '180 component tests, on four machines', '3 minutes', 'Here most faults are found: a button, a message, a forgotten case.')}</g>
        <g class="step-frame" data-caption="Step 4: the contract test is red. The team of the API has renamed a field this morning. Nobody had said a word.">${fr(1, bad, 'flights[0].seats: expected a number, got nothing', '4 minutes', 'All other tests are green, because they use the old example.')}</g>
        <g class="step-frame" data-caption="Step 5: repaired. Six journeys run in a real browser: search, book, pay, cancel, sign in, change a booking.">${fr(1, ok, 'Six journeys, green', '7 minutes', 'The change may be merged. A person has read it as well.')}</g>
        <g class="step-frame" data-caption="Step 6: the release goes to five visitors in a hundred first. Three smoke tests ask the real address.">${fr(3, bl, 'start page, list of flights, sign-in page: all there', '1 minute', 'This is the only place where a wrong address of the server shows.')}</g>
        <g class="step-frame" data-caption="Step 7: on old phones, the bookings go down. The release is taken back, and the fault becomes a new test.">${fr(4, ye, 'Bookings on small phones: 40 % fewer', '20 minutes', 'A keyboard lay over the button. Now there is a picture test at this size.')}</g>`
    }],
    bigPicture: [
      'A strategy is an answer to one question: **where do our faults come from, and what is the cheapest way to notice each kind?** It is not a number of tests, and not a figure from a talk. Still, two figures come up in every interview.',
      { figure: 'shapes' },
      'The **pyramid** was drawn for programs with many rules: calculate, sort, decide. The **trophy** was drawn for frontends. There, a single function is seldom wrong. What is wrong is the connection: the button does not call the function, the message does not appear, the field has no name. So the middle gets thick.',
      'Both agree about the top: few tests in the browser. The **ice cream cone** is what happens without a plan. Each fault gets a new browser test, because that is easy to explain, and after two years nobody waits for them any more. The guide "What should you test?" explains the levels for one feature. Here we plan for a team.'
    ],
    stepsIntro: [
      'We start with an experiment, because it settles many discussions.'
    ],
    steps: [
      {
        title: 'put faults in, and see who notices',
        body: [
          'Take a small, typical part of your app, here the form for booking a flight. Write down the faults of the last months. Then put them in, **one at a time**, and run each layer. The script for this is short, and it runs in 15 seconds.',
          { figure: 'matrix' },
          'Look at the columns. Types cost nearly nothing and find a class of faults that nothing else needs to look for. Unit tests find the wrong rule. Component tests find the most. The contract finds one that all others miss. And the last two lines are empty: a jsdom page has no look, and a test never talks to the live server.',
          'There was one surprise. In the first version, **nobody** noticed the swapped numbers. The component test ran through this line, but it booked for three people and twenty minutes, and the result was the same both ways. One more expected price, for one person, and it was found. So a test that **runs through** a line does not mean that it **checks** it.'
        ]
      },
      {
        title: 'make the foot firm: types and rules for the code',
        body: [
          'Strict types, linting with the rules for hooks and for accessibility, and one format for all. These run in the editor, in seconds, and they are never red without a reason. It is the only layer that you cannot have too much of.',
          'Do not write tests for what the types already say. A test "price returns a number" is a waste. But types end at the network. `res.json()` can be anything, and the program believes what you write behind it. This is where the contract comes in.'
        ]
      },
      {
        title: 'give the middle the most room',
        body: [
          'A component test shows a whole part of the page: the form with its fields, its state, its request. It pretends only the **network**, at the outermost edge. Then it does what a guest does: choose a flight, type a number, press the button, read the answer.',
          'For each part, there is a small list that always fits: it works, it is loading, it is empty, the input is wrong, the server fails, somebody uses only the keyboard. This makes 5 to 15 tests for a form. Two guides after this one go into the details: React Testing Library, and pretending the network with MSW.',
          'Unit tests stay for rules with many cases: prices, dates, addresses, sorting. If you need ten component tests only to check a calculation, take the calculation out and test it alone. That is 10 milliseconds in place of ten times 150.',
          'By the way: while this guide was written, the component test found a real fault in the form. After emptying the field, "3" became "13". We had not put this one in.'
        ]
      },
      {
        title: 'close the two blind spots',
        body: [
          { figure: 'blind' },
          '**The real API.** Your tests use an example answer. If the API changes, your example does not, and all tests stay green. So check the example **and** the real answer against one description: a schema in your code, or the OpenAPI file of the other team. It is best if this test also runs in **their** pipeline. Then they notice before they rename the field.',
          '**The real look.** jsdom has no layout. A button at minus 4,000 pixels can be "clicked" there without any trouble. For this you need pictures of a few important screens, in two widths, and the journeys in a real browser. Keep the number small. Each picture asks a person "is this right?", and after 200 of them nobody looks any more.',
          'For accessibility, a machine finds a part of the faults in seconds: contrast, missing names, wrong roles. Let it run on the same screens. The rest needs a person with a keyboard and a screen reader. A Hard guide in this track is about each of the two topics.'
        ]
      },
      {
        title: 'choose the few journeys for the browser',
        body: [
          { figure: 'flaky' },
          'Tests in a real browser are the only ones that see everything together. They are also slow, and each has many reasons to be red: the network, an animation, a slow machine. Even if each one is right in 199 of 200 runs, a run with 400 of them is green only **13 times in 100**. With twelve, it is 94.',
          'So ask: which journeys, if they are broken for a day, does the head of the club call about? Find a flight, book, pay, cancel, sign in. This makes 5 to 15 for most apps. Everything else goes one layer down. "The field shows an error for 0 people" does not need a browser.',
          'Write them so that they are quiet. No fixed waiting times, but waiting for something that can be seen. Each test makes its own data. And the payment service is a test version, never the real one.'
        ]
      },
      {
        title: 'decide what runs when',
        body: [
          { figure: 'when' },
          'What stops a pull request must be **quick**, because people wait for it, and it must be **right**, because otherwise they learn to ignore it. A good aim is under 8 minutes. Whatever does not fit there runs after the merge or at night, and somebody looks at it in the morning.',
          'Three tools make it faster, in this order. Run only what the change **touches**: `vitest related` and `--only-changed` in Playwright do this. Then split the rest over several machines, for example with `--shard=1/4`. And only then buy bigger machines. After the merge, run everything once, because the first tool can be wrong.',
          'And the plan does not end with the release. Three smoke tests ask the real address. After that, the numbers of real visitors are the last layer: errors, speed, and above all bookings. The two faults that no layer found in our experiment are found here, or by a guest on the phone.'
        ]
      },
      {
        title: 'turn a cone round, without a stop',
        body: [
          { stepper: 'change' },
          'You cannot throw 412 tests away on Monday. But you can make people trust the red colour again. **First week**: every test that is red without a reason twice leaves the pull request. It goes into a second group that stops nobody, with a name and a date beside it. What nobody has repaired after two weeks is deleted.',
          '**Then**: take the ten slowest. For each, ask what it wants to find, and write this as a component test. Delete the slow one in the same change. After some weeks, the twelve journeys are left. For each **new** fault from now on, the rule is: a test at the cheapest layer that would have found it.',
          'Look at three numbers, and at no others: how many minutes until an answer, how often red without a reason, and how many faults were found by guests. The **number** of tests and the coverage in per cent are not aims. A team that is measured by coverage writes tests that run through lines, and we have just seen what that is worth.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Which fault, which layer?' },
      { table: { title: 'Always the cheapest one that would have found it', head: ['Fault', 'Layer', 'About how many'], rows: [['wrong name, wrong type, forgotten case', 'types, linting', 'all code'], ['wrong calculation at a border', 'unit', 'some dozens to hundreds'], ['button, message, label, loading, keyboard', 'component', 'the most, 5 to 15 for each part'], ['the API is different now', 'contract', 'one for each address that you call'], ['cut off, covered, wrong colour', 'pictures', '10 to 30 screens'], ['the whole journey is broken', 'E2E', '5 to 15'], ['wrong setting, old phones, a service that is down', 'smoke tests, numbers of real visitors', '3, and then always']] } },
      { callout: { kind: 'staff', paras: ['The numbers fit an app for one or two teams. If your app is mostly calculation, such as a tool for taxes, then the pyramid is right for you. The shape follows from the faults.'] } }
    ],
    staffIntro: 'A senior answer adds four things: who owns red, what tests cost, places to try things out, and what to do where there are no tests at all.',
    staffPoints: [
      { title: 'Red has an owner', body: [
        'If the main branch is red, one person stops their work and repairs it or takes the change back. Who this is, is decided for each week. Without this, red becomes a colour like any other. The same for flaky tests: a list that everybody can see, with a limit, for example five. When the sixth comes, the team repairs before it builds. "Run again" by hand must leave a trace, so that you can count it.'
      ] },
      { title: 'A test is code that you must feed', body: [
        'Each test costs time at every run, and at every change of the thing that it tests. A test that breaks whenever somebody tidies up is an expense and finds nothing. So you may **delete** tests: those that have never been red in two years for a real fault, those that check how something is built, and those that say the same as another one. Few teams do this, and all of them are glad afterwards.'
      ] },
      { title: 'A place for each change', body: [
        'If each pull request gets an address of its own where the app runs, three things become easy. The browser tests run against exactly this version. The designer looks at it before the merge. And the team that offers the API can try it with theirs. It costs some machines. Use a pretended or a small shared API behind it, and take care that no real data of guests lies there.'
      ] },
      { title: 'An old app without any tests', body: [
        'Do not begin with unit tests for old code. You would have to change it to make it testable, and without tests that is dangerous. Begin from **outside**: five journeys in the browser, some smoke tests, and good numbers from real visitors. Then you have a net. After that, whenever somebody works on a part, it gets component tests first. In a year, the parts that change have tests. The others work, and nobody touches them.'
      ] }
    ],
    walks: [
      { label: 'app/BookFlight.tsx: a small, typical part', lang: 'tsx',
        code: `import { useEffect, useState, type FormEvent } from 'react';
import { book, loadFlights, type Flight } from './api';
import { price } from './price';

const euros = (cents: number) => new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR' }).format(cents / 100);

export function BookFlight() {
  const [flights, setFlights] = useState<Flight[] | null>(null);
  const [chosen, setChosen] = useState('');
  const [typed, setTyped] = useState('1');
  const [state, setState] = useState<'open' | 'sending' | 'done' | 'failed'>('open');

  useEffect(() => { loadFlights().then(list => { setFlights(list); setChosen(list[0]?.id ?? ''); }, () => setState('failed')); }, []);

  const flight = flights?.find(f => f.id === chosen), people = Number(typed);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setState('sending');
    try { await book(chosen, people); setState('done'); } catch { setState('failed'); }
  }

  if (state === 'done') return <p role="status">See you at {flight?.time}!</p>;
  return (
    <form onSubmit={submit}>
      <label htmlFor="flight">Flight</label>
      <select id="flight" value={chosen} onChange={e => setChosen(e.target.value)}>
        {flights?.map(f => <option key={f.id} value={f.id}>{f.time}, {f.seats} seats left</option>)}
      </select>
      <label htmlFor="people">People</label>
      <input id="people" type="number" min={1} max={flight?.seats} value={typed} onChange={e => setTyped(e.target.value)} />
      {flight && people > 0 && <p>Price: {euros(price({ people, minutes: flight.minutes }))}</p>}
      <button disabled={!flight || people < 1 || state === 'sending'}>Book</button>
      {state === 'failed' && <p role="alert">That did not work. Please try again.</p>}
    </form>
  );
}`,
        notes: [
          'The field keeps the **text** that was typed, and the number is made from it. A first version stored the number at once, and the test could not empty the field.',
          '`price` and the requests live in files of their own.'
        ] },
      { label: 'tests/component.test.tsx: the thick middle', lang: 'tsx',
        code: `import { afterAll, afterEach, beforeAll, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { setupServer } from 'msw/node';
import { BookFlight } from '../app/BookFlight';
import { flightsExample } from './example';

const sent: unknown[] = [];
const server = setupServer(
  http.get('*/api/flights', () => HttpResponse.json(flightsExample)),
  http.post('*/api/bookings', async ({ request }) => { sent.push(await request.json()); return new HttpResponse(null, { status: 201 }); }),
);
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => { cleanup(); server.resetHandlers(); sent.length = 0; });
afterAll(() => server.close());

test('a family books the second flight', async () => {
  const user = userEvent.setup();
  render(<BookFlight />);
  await screen.findByRole('option', { name: /11:30/ });
  await user.selectOptions(screen.getByLabelText('Flight'), 'f2');
  await user.clear(screen.getByLabelText('People'));
  await user.type(screen.getByLabelText('People'), '3');
  expect(screen.getByText('Price: €291.60')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'Book' }));
  expect((await screen.findByRole('status')).textContent).toBe('See you at 11:30!');
  expect(sent).toEqual([{ flight: 'f2', people: 3 }]);
});

test('when the server fails, the form stays and says so', async () => {
  server.use(http.post('*/api/bookings', () => new HttpResponse(null, { status: 500 })));
  render(<BookFlight />);
  await screen.findByRole('option', { name: /11:30/ });
  expect(screen.getByText('Price: €54.00')).toBeTruthy();       // one person: people and minutes are not the same thing
  await userEvent.click(screen.getByRole('button', { name: 'Book' }));
  expect((await screen.findByRole('alert')).textContent).toMatch(/try again/);
  expect(screen.getByLabelText<HTMLInputElement>('People').value).toBe('1');
});`,
        notes: [
          'Only the network is pretended. Form, state, price and requests are the real ones.',
          'The option is called `onUnhandledFrame` since MSW 3. In version 2 it was `onUnhandledRequest`.'
        ] },
      { label: 'tests/contract.test.ts: does the example still fit?', lang: 'ts',
        code: `// @vitest-environment node
import { expect, test } from 'vitest';
import { z } from 'zod';
import { flightsExample } from './example';
import { answer } from '../server/flights';

const Flights = z.array(z.object({ id: z.string(), time: z.string().regex(/^\\d\\d:\\d\\d$/), minutes: z.number(), seats: z.number() })).min(1);

test('our example follows the contract', () => { Flights.parse(flightsExample); });
test('the real API follows it too', () => { Flights.parse(answer()); });`,
        notes: [
          'In this lab, `answer()` stands for the API of the other team. In real life, ask their test server, or compare with their OpenAPI file.',
          'The first test guards the example, the second one the world.'
        ] },
      { label: 'matrix.mjs: one fault at a time', lang: 'js',
        code: `// Put one fault at a time into a copy of the app, and see which layer notices it.
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { join } from 'node:path';

const lab = new URL('..', import.meta.url).pathname, bin = join(lab, 'node_modules/.bin/');
const FAULTS = [
  ['a wrong name of a field', 'app/BookFlight.tsx', '{f.seats} seats', '{f.seat} seats'],
  ['the discount begins at 4 people', 'app/price.ts', 'people >= 3', 'people > 3'],
  ['people and minutes swapped', 'app/BookFlight.tsx', 'price({ people, minutes: flight.minutes })', 'price({ people: flight.minutes, minutes: people })'],
  ['the button is not connected', 'app/BookFlight.tsx', ' onSubmit={submit}', ''],
  ['the error message is missing', 'app/BookFlight.tsx', "catch { setState('failed'); }", "catch { setState('open'); }"],
  ['a label belongs to no field', 'app/BookFlight.tsx', 'htmlFor="people"', ''],
  ['the API renames a field', 'server/flights.ts', 'seats: free', 'places: free'],
  ['the button lies under a banner', 'app/BookFlight.tsx', '<button disabled', '<button style={{ position: "absolute", left: -4000 }} disabled'],
  ['the live server has a wrong address', 'app/api.ts', "fetch('/api/flights')", "fetch((globalThis as any).API_BASE ?? '' + '/api/flights')"],
];
const LAYERS = {
  types: dir => [bin + 'tsc', ['-p', dir]],
  unit: dir => [bin + 'vitest', ['run', '--root', dir, '--config', join(lab, 'vitest.config.mjs'), 'unit']],
  component: dir => [bin + 'vitest', ['run', '--root', dir, '--config', join(lab, 'vitest.config.mjs'), 'component']],
  contract: dir => [bin + 'vitest', ['run', '--root', dir, '--config', join(lab, 'vitest.config.mjs'), 'contract']],
};
const run = ([command, args]) => new Promise(done => { const t = Date.now(); execFile(command, args, { cwd: lab }, error => done({ found: Boolean(error), ms: Date.now() - t })); });

const spent = {};
async function check(fault) {
  const dir = await mkdtemp(join(lab, 'try-'));
  try {
    for (const part of ['app', 'tests', 'server', 'tsconfig.json']) await cp(join(lab, 'strategy', part), join(dir, part), { recursive: true });
    if (fault) {
      const [, file, from, to] = fault, text = await readFile(join(dir, file), 'utf8');
      if (!text.includes(from)) throw new Error('nothing to replace: ' + fault[0]);
      await writeFile(join(dir, file), text.replace(from, () => to));
    }
    const row = [];
    for (const [name, layer] of Object.entries(LAYERS)) { const { found, ms } = await run(layer(dir)); (spent[name] ??= []).push(ms); row.push(found ? 'FOUND' : '-'); }
    return row;
  } finally { await rm(dir, { recursive: true }); }
}

const show = (name, row) => console.log(name.padEnd(38) + row.map(c => c.padEnd(11)).join(''));
const clean = await check(null); show('no fault', Object.keys(LAYERS)); show('', clean);
const rows = [];
for (let i = 0; i < FAULTS.length; i += 3) rows.push(...await Promise.all(FAULTS.slice(i, i + 3).map(check)));   // three at a time
FAULTS.forEach(([name], i) => show(name, rows[i]));
show('middle time, in seconds', Object.values(spent).map(l => (l.sort((a, b) => a - b)[l.length >> 1] / 1000).toFixed(1)));`,
        notes: [
          'It copies the app, changes one line, runs each layer and prints who noticed. In the end it deletes its copies.',
          'Printed with TypeScript 7.1.2, Vitest 5.1.2, Testing Library 16.3.3 for React, MSW 3.0.13 and Zod 4.6.7 on Node 24. The table in the figure above is this output.',
          'For a whole project, a tool for mutation tests such as Stryker makes hundreds of such faults by itself.',
          'No E2E and no picture tests were run here, because there was no browser. That they would find the last two faults is how those tests work, and was not measured.'
        ] },
      { label: 'flake.mjs: how often is a run green?', lang: 'js',
        code: `// If each test is right in 199 of 200 runs, how often is the whole run green?
const green = (tests, each) => (each ** tests * 100).toFixed(0) + ' %';
for (const tests of [12, 50, 200, 400]) console.log(String(tests).padStart(4), 'tests:', green(tests, 0.995), 'with 99.5 %,', green(tests, 0.9995), 'with 99.95 %');`,
        notes: ['It printed 94 %, 78 %, 37 % and 13 % for 12, 50, 200 and 400 tests with 99.5 %. With 99.95 % for each test, 400 tests are green in 82 of 100 runs.'] }
    ],
    demos: [
      {
        title: 'Which layers do you need?',
        intro: 'Switch the layers on and off. The numbers come from the experiment, those for the browser are an estimate.',
        markup: `<div class="demo-controls ts-layers"></div><div class="demo-stage"><ul class="ts-faults"></ul></div><p class="demo-readout ts-read" aria-live="polite"></p>`,
        css: '.ts-layers label{flex-direction:row!important;align-items:center;gap:6px!important}.ts-faults{list-style:none;margin:0;padding:0;display:grid;gap:6px}.ts-faults li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;border:1px solid #f87171;border-radius:8px;padding:6px 11px}.ts-faults li.ts-ok{border-color:#4ade80}:root[data-theme="light"] .ts-faults li{border-color:#b91c1c}:root[data-theme="light"] .ts-faults li.ts-ok{border-color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s), LAYERS = [['types', 0.2, true], ['unit', 1.1, true], ['component', 1.6, true], ['contract', 0.6, false], ['browser', 25, false], ['live numbers', 0, false]];
          const FAULTS = [['a wrong name of a field', [0, 4, 5]], ['the discount begins at 4 people', [1, 2]], ['people and minutes swapped', [2]], ['the button is not connected', [2, 4, 5]], ['the error message is missing', [2]], ['a label belongs to no field', [2, 4]], ['the API renames a field', [3, 4, 5]], ['the button lies under a banner', [4, 5]], ['the live server has a wrong address', [5]]];
          const boxes = LAYERS.map(([name, , on]) => { const box = G.el('input', { type: 'checkbox', onchange: () => draw() }); box.checked = on; $('.ts-layers').append(G.el('label', {}, box, ' ' + name)); return box; });
          function draw() {
            let found = 0;
            G.put($('.ts-faults'), ...FAULTS.map(([text, by]) => { const first = by.find(i => boxes[i].checked); if (first !== undefined) found++; return G.el('li', { class: first !== undefined ? 'ts-ok' : '' }, G.el('span', {}, text), G.el('strong', {}, first === undefined ? 'a guest finds it' : LAYERS[first][0])); }));
            const time = LAYERS.reduce((s, l, i) => s + (boxes[i].checked ? l[1] : 0), 0);
            G.put($('.ts-read'), found + ' of ' + FAULTS.length + ' faults found, in about ' + time.toFixed(1) + ' seconds.' + (boxes[5].checked ? ' What only the live numbers find, some guests have already seen.' : ''));
          }
          draw();
        },
        read: 'Leave only the browser on: it finds a lot, but late and slowly, and not the wrong price. Then try to reach eight of nine without the live numbers.'
      },
      {
        title: 'How often is the run red for nothing?',
        intro: 'Set the number of browser tests, and how often each one is wrong without a reason.',
        markup: `<div class="demo-controls"><label>Browser tests <input type="range" class="tq-n" min="5" max="500" step="5" value="410"></label><label>Red for nothing, each: one run in <input type="range" class="tq-e" min="50" max="2000" step="50" value="200"></label><label>Changes a day <input type="number" class="tq-c" min="1" max="100" value="15"></label></div>
          <div class="demo-stage"><div class="tq-runs"></div></div><p class="demo-readout tq-read" aria-live="polite"></p>`,
        css: '.tq-runs{display:flex;flex-wrap:wrap;gap:6px}.tq-run{width:22px;height:22px;border-radius:5px;background:#15803d}.tq-run.tq-red{background:repeating-linear-gradient(45deg,#dc2626 0 5px,#7f1d1d 5px 10px)}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const n = +$('.tq-n').value, e = +$('.tq-e').value, c = Math.min(100, Math.max(1, Math.round(+$('.tq-c').value || 1))), green = (1 - 1 / e) ** n, red = Math.round(c * (1 - green));
            G.put($('.tq-runs'), ...Array.from({ length: c }, (_, i) => G.el('span', { class: 'tq-run' + (i < red ? ' tq-red' : ''), 'aria-hidden': 'true' })));
            G.put($('.tq-read'), n + ' tests, each wrong once in ' + e + ' runs: the whole run is green in ' + Math.round(green * 100) + ' of 100 cases. On a day with ' + c + ' changes, about ' + red + ' are red for nothing.');
          }
          ['.tq-n', '.tq-e', '.tq-c'].forEach(s => $(s).addEventListener('input', draw)); draw();
        },
        read: 'Try two ways to help: fewer tests, or better ones. With 410 tests, even one mistake in 2,000 runs gives you several red ones a day.'
      }
    ],
    mistakes: [
      { wrong: 'We follow the trophy, because it is modern.', right: 'Follow your faults. An app full of calculations is better off with the pyramid.' },
      { wrong: 'All component tests are green, so the API fits.', right: 'They use your example. Only a contract test compares it with the real API.' },
      { wrong: 'For each fault, we add a browser test.', right: 'Take the cheapest layer that would have found it.' },
      { wrong: 'We have 85 % coverage, so we are safe.', right: 'Coverage says that a line was run, not that anybody looked at the result. Put a fault in and see.' },
      { wrong: 'Flaky tests get three retries, and all is green.', right: 'You hide the disturbance, and sometimes a real fault. Take them out, repair or delete them.' },
      { wrong: 'All tests run for each pull request, for safety.', right: 'After 47 minutes, nobody waits. Quick and right ones stop the change, the others run later.' },
      { wrong: 'The strategy ends with the merge.', right: 'Settings, old phones and services that are down show only live. Smoke tests and real numbers belong to it.' }
    ],
    say: [
      'I start from the faults that we really have, and choose the cheapest layer that finds each kind. For most frontends this gives the trophy: strict types, some unit tests for rules, many component tests, few browser tests.',
      'Component tests show a whole part of the page and pretend only the network. They have two blind spots, the real API and the real look. So I add contract tests and a few pictures.',
      'In the browser I test 5 to 15 journeys that earn the money. More would be slow, and with many tests a run is nearly always red for nothing.',
      'For a pull request, everything together takes under 8 minutes. The rest runs after the merge or at night, and after the release come smoke tests and the numbers of real visitors.'
    ],
    follow: [
      ['Who writes the browser tests, the developers or a separate team?', 'The developers of the feature, because they can repair both sides, and because they notice when a page is hard to test. A person with a lot of experience in testing is worth much, but not for writing everything. They look for what nobody thought of, build the tools, and watch over the plan. If a separate team writes all tests afterwards, the tests always come late, and nobody else feels responsible for red.'],
      ['How do you handle several teams with parts of one page?', 'Each team has the full set for its own part, with the others pretended. At the borders there are contracts: this part expects these values and sends these events. The journeys through the whole page belong to one named team, and there are few of them. If a team breaks a contract, its own pipeline is red, and not that of the neighbours.'],
      ['Do you need tests for components from a library of your own?', 'More than elsewhere, because one fault there appears in thirty places. Each component gets its behaviour with keyboard and mouse, the check for accessibility, and pictures of its states in light and dark. The apps that use it do not repeat this. They test only that they use it rightly.'],
      ['Would you write tests first?', 'For a fault, always: first a test that is red because of it, then the repair. For rules such as prices, often, because the cases are clear before. For a new page whose look is still changing, no. There I build a first version, and write the component tests when the behaviour is clear, but before the merge.'],
      ['How do you convince a manager who says there is no time for tests?', 'Not with coverage. I count for a month: hours for repairs after releases, hours of waiting, releases that were taken back. Then I propose one small thing, for example the five journeys that earn money, for one week of work. After a month we look at the same numbers. I also say what I would leave out: no tests for pages that nobody has changed for a year.']
    ],
    quiz: [
      ['Which layer finds that `onSubmit` was forgotten?', 'A component test, because it presses the button and looks at the result.'],
      ['The API renames `seats` to `places`. Why are the component tests green?', 'They get your example answer, and this has not changed.'],
      ['400 tests, each right in 99.5 % of the runs. How often is everything green?', 'In about 13 of 100 runs.'],
      ['In the first experiment, nobody found the swapped numbers. What was missing?', 'A case in which the result differs. The line was run, but not checked.'],
      ['Which tests may stop a pull request?', 'Those that are quick, and red only for a real reason.'],
      ['A test is red without a reason for the second time. What now?', 'Take it out of the pull request, give it a name and a date, then repair it or delete it.'],
      ['An old app has no tests. Where do you begin?', 'From outside, with a few journeys in the browser and smoke tests. Then component tests wherever somebody changes something.']
    ],
    takeaways: [
      'Start from faults, not from a figure.',
      'Choose the cheapest layer that finds each one.',
      'In a frontend, most faults are in the connections.',
      'A pretended network is blind for the real API. Add a contract.',
      'Few journeys in the browser, because small errors add up.',
      'What stops a change must be quick and right.',
      'Put a fault in, and see whether a test notices.',
      'After the release, real numbers are the last layer.'
    ],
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
      good: [
        'Start from real faults, pick the cheapest layer that catches each. Trophy for UI apps: strict types, unit for rules, most in component tests (RTL + MSW, only the network faked), 5 to 15 E2E journeys. Blind spots: contract tests for the real API, screenshots for layout.',
        'PR gate under 8 minutes and never red for nothing: 400 tests at 99.5% each are all green only 13% of the time. Quarantine flaky ones with owner and date. Nightly for the rest, smoke tests and real-user numbers after release. Seed faults to prove tests notice; coverage does not.'
      ],
      code: { lang: 'js', tags: ['testing', 'strategy'], src: "// Which layer notices which fault? Change one line at a time in a copy, run each layer.\n// (measured on a small booking form: types 0.2 s, unit 1.1 s, component 1.6 s, contract 0.6 s)\nconst FAULTS = [\n  // fault                                 cheapest layer that found it\n  ['wrong field name',                     'types'],\n  ['discount starts at 4 instead of 3',    'unit'],\n  ['two number arguments swapped',         'component'],   // only with a case where the result differs\n  ['submit handler not connected',         'component'],\n  ['error message missing',                'component'],\n  ['label not linked to its input',        'component'],\n  ['API renamed a field',                  'contract'],    // component tests stay green: they use our example\n  ['button covered by a banner',           'E2E / screenshot'],\n  ['wrong API address in production',      'smoke test after release'],\n];\n\n// Why few E2E tests: small unreliability multiplies\nconst green = (tests, each) => each ** tests;\ngreen(12, 0.995);    // 0.94\ngreen(400, 0.995);   // 0.13" }
    }
  });
})();
