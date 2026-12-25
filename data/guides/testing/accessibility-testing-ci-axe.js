(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the page with its stops on the left, the dialog on the right, the focus is the orange one.
  const page = ['Help', 'Name', 'Date', 'Choose a seat', 'Timetable', 'Prices', 'Book'];
  const fr = (key, at, open, dat, verdict, line, k = 'd-good') => `${T(14, 24, 'the page', S)}${page.map((n, i) => B(14 + (i % 4) * 106, 34 + Math.floor(i / 4) * 42, 100, 34, i === at ? 'f-orange' : 'f-grey', [n, i === at ? 'd-bold d-small' : R])).join('')}${T(470, 24, open ? 'dialog, open' : 'dialog, closed', S)}${B(470, 34, 236, 76, open ? 'f-blue' : 'f-none', '')}${open ? ['Window', 'Aisle'].map((n, i) => B(484 + i * 108, 54, 100, 36, i === dat ? 'f-orange' : 'f-grey', [n, i === dat ? 'd-bold d-small' : R])).join('') : ''}${B(14, 132, 170, 40, 'f-yellow', [key, M])}${A('M184 152 H216')}${B(220, 132, 486, 40, k === 'd-bad' ? 'f-red' : 'f-green', [verdict, R])}${T(360, 200, line, 'd-dim d-small d-mid')}`;

  registerGuide('accessibility-testing-ci-axe', {
    schema: 2,
    id: 'accessibility-testing-ci-axe', track: 'testing', order: 5, level: 'Hard',
    title: 'Accessibility testing in CI: axe, keyboard tests and what automation cannot see',
    concepts: ['testing', 'accessibility', 'playwright', 'ci'],
    verified: '2026-12-25',
    goal: 'Corriewick Ferries has an accessibility test in CI. It has been green for a year. Then Hester telephones. Hester has a tremor, cannot use a mouse, and has just tried for 20 minutes to book a crossing: "I can open the seat plan. But then I press Tab, and I am somewhere behind it." Leander looks at the test. It found nothing, because it was never asked this question. By the end of this guide you will be able to set up three kinds of check that each find something different. You will know what no machine finds. And you will be able to begin in an old project without 500 red messages.',
    question: ['How do you test accessibility automatically in CI, and what do you do about the faults that no tool can find? How do you begin in an old project which is already full of them?'],
    ask: [
      'The tool says "0 faults". **What do you know now**, and what not?',
      'Why should it run in a **real browser**?',
      'How do you test that somebody **without a mouse** gets through?',
      'There are 500 old faults. **What do you do on the first day?**'
    ],
    plain: 'How do you make sure that people who use a keyboard, a screen reader or large type can use your page, and that it stays that way with each change?',
    expects: [
      'That you say: a green tool does **not** mean accessible.',
      'That you test **states**, not just the page as it loads.',
      'That you write **keyboard tests**, especially for dialogs.',
      'That you have a list for old faults that can only get **shorter**.',
      'That **people** test, and that you know what they should look at.'
    ],
    words: [
      ['axe', 'A widely used tool that checks a finished page against rules, such as "each picture has an alternative text".'],
      ['WCAG', 'The international guidelines. Levels A, AA and AAA. Laws usually require AA.'],
      ['Screen reader', 'A program that reads the page out loud, such as NVDA, JAWS or VoiceOver.'],
      ['Accessibility tree', 'What the browser tells a screen reader about the page: role, name, state.'],
      ['Role and name', '"button" and "Book". Each thing one can operate needs both.'],
      ['Focus', 'The place in the page at which the keyboard is at the moment.'],
      ['Trap', 'A place that Tab does not get out of any more.'],
      ['Contrast', 'How clearly text stands out from its background. 4.5 is required for normal text.'],
      ['`incomplete`', 'With axe: places where it is not sure itself. A person has to look.'],
      ['Live region', 'A place whose changes a screen reader reads out by itself, such as `role="alert"`.'],
      ['Ratchet', 'A list of old faults which can only get shorter.']
    ],
    prereqs: [['keyboard-navigation-focus', 'how focus is supposed to behave'], ['semantic-html-landmarks', 'roles and names'], ['playwright-flaky-e2e', 'tests in the real browser']],
    analogy: {
      title: 'the new station',
      paras: [
        'A station is to be opened. First comes an inspector with a list and a tape measure: is the door 90 centimetres wide? Does each lift have a button? Is the sign large enough? This is quick, exact and important. The inspector finds many things.',
        'Then somebody goes through the station in a wheelchair, from the street to the train. Only now does it turn out that the lift stops at a mezzanine, behind which there are three steps. Each single part was according to the rules. And a third person who cannot see comes along and says: "Each sign can be felt. But they all say *exit*." No tape measure in the world finds that out. You need all three. And the tape measure is no substitute for the other two, only because it is the cheapest.'
      ]
    },
    figures: [
      {
        id: 'three', viewBox: '0 0 720 226', title: 'Fifteen faults, three ways of looking',
        desc: 'On the booking page, fifteen faults were switched on one at a time. Rules found 5: missing alternative text, button without a name, field without a label, wrong reference, weak contrast. The keyboard found 7: div instead of button, focus behind the dialog, Tab leaves the dialog, Escape, focus lost, trap, links all called more. 3 were found only by a person: alternative text is a file name, error is not announced, order differs from the screen.',
        caption: 'Counted by a test. The faults were chosen by me, and the rules are a small imitation of axe. So the **proportions** say nothing about your page, but the **kinds** do.',
        svg: `${[['rules', '5', 'f-green', ['no alternative text', 'button without a name', 'field without a label', 'label points to nothing', 'grey text too weak']], ['keyboard', '7', 'f-blue', ['div instead of a button', 'focus behind the dialog', 'Tab leaves the dialog', 'Escape does nothing', 'focus lost afterwards', 'trap in the date field', 'links all called "more"']], ['only a person', '3', 'f-yellow', ['alt="ferry_final2.jpg"', 'error is not announced', 'order differs from the', 'one on the screen']]].map(([n, c, f, l], i) => `${B(14 + i * 235, 14, 222, 36, f, [`${n}: ${c}`, 'd-bold d-small'])}${l.map((t, j) => T(26 + i * 235, 76 + j * 22, t, R)).join('')}`).join('')}`
      },
      {
        id: 'states', viewBox: '0 0 720 178', title: 'One page is many pages',
        desc: 'The booking page as it loads, with the dialog open, with error messages, in dark mode, and with 400 per cent zoom. Most tests only check the first.',
        caption: 'The tool only sees what is there at this moment. A closed dialog is not there.',
        svg: `${[['as it loads', 'usually tested', 'f-green'], ['dialog open', 'Hester was here', 'f-red'], ['with errors', 'red text on pink?', 'f-red'], ['dark', 'other colours', 'f-yellow'], ['zoom 400 %', 'does it all fit?', 'f-yellow']].map(([a, b, c], i) => `${B(14 + i * 141, 30, 128, 70, c, [a, 'd-bold d-small'])}${T(78 + i * 141, 128, b, S + ' d-mid')}`).join('')}${T(360, 162, 'bring the page into each state, then check', 'd-good d-small d-mid')}`
      },
      {
        id: 'stops', viewBox: '0 0 720 190', title: 'The page, seen by the Tab key',
        desc: 'Seven stops in a row: button Help, textbox Name, textbox Date, button Choose a seat, link Timetable, link Prices, button Book. Below the faulty version: the fourth is missing, and two are called more.',
        caption: 'Seven lines of text in the repository. Whoever reads them out loud notices most things themselves.',
        svg: `${[['good', ['button Help', 'field Name', 'field Date', 'button Choose a seat', 'link Timetable', 'link Prices', 'button Book'], []], ['faulty', ['button Help', 'field Name', 'field Date', '?', 'link more', 'link more', 'button Book'], [3, 4, 5]]].map(([n, l, bad], r) => `${T(14, 28 + r * 92, n, S)}${l.map((t, i) => { const [a, ...b] = t.split(' '); return B(14 + i * 100, 38 + r * 92, 92, 48, bad.includes(i) ? 'f-red' : 'f-grey', [a, R], ...(b.length ? [[b.join(' '), b.join(' ').length > 10 ? S : R]] : [])); }).join('')}`).join('')}`
      },
      {
        id: 'ratchet', viewBox: '0 0 720 190', title: 'The first day with 500 old faults',
        desc: 'Known list: 500 entries, for example label at #name. A pull request brings a new fault: stops. A pull request repairs one: the test demands that it be taken off the list. 500, 460, 310, 0.',
        caption: 'Nobody has to repair anything on the first day. But from the first day, nothing gets worse.',
        svg: `${B(14, 20, 200, 70, 'f-grey', ['list of old faults', 'd-bold d-small'], ['500 lines', R])}${B(280, 14, 190, 40, 'f-red', ['one more?  stop', R])}${B(280, 62, 190, 40, 'f-green', ['one fewer?  shorten', R])}${A('M214 46 H276', '-bad')}${A('M214 70 L276 80', '-good')}${A('M470 82 H512', '-good')}${B(516, 62, 190, 40, 'f-green', ['499 lines', R])}${[500, 460, 310, 120, 0].map((n, i) => `<rect class="f-orange" x="${60 + i * 130}" y="${172 - n / 12}" width="60" height="${Math.max(1, n / 12)}" rx="3"/>${T(130 + i * 130, 170, String(n), R)}`).join('')}`
      },
      {
        id: 'layers', viewBox: '0 0 720 186', title: 'Who looks when',
        desc: 'While writing: a linter, seconds. With each pull request: rules in the browser and keyboard tests, minutes. With each new kind of component: a person with keyboard and screen reader, half an hour. Twice a year: people who need it every day.',
        caption: 'From left to right it gets more expensive, rarer and more honest.',
        svg: `${[['while writing', 'linter, role queries', 'seconds', 'f-green'], ['each pull request', 'axe and keyboard', 'minutes', 'f-green'], ['new component', 'you, eyes closed', 'half an hour', 'f-blue'], ['twice a year', 'people who need it', 'a day', 'f-yellow']].map(([a, b, c, f], i) => `${B(14 + i * 176, 30, 164, 100, f, [a, 'd-bold d-small'], [b, R], [c, S])}${i < 3 ? A(`M${178 + i * 176} 80 H${187 + i * 176}`) : ''}`).join('')}${T(360, 164, 'no layer replaces the one after it', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [{
      id: 'dialog', viewBox: '0 0 720 214', title: 'The dialog test, key by key',
      desc: 'Seven frames. 1: Focus on Choose a seat. 2: Enter opens, focus on Window. 3: Tab to Aisle. 4: Tab back to Window. 5: Shift Tab to Aisle; in the faulty version to Book. 6: Escape closes. 7: focus back on Choose a seat.',
      svg: `<g class="step-frame" data-caption="Step 1: the test puts the focus on the button. It remembers: from here it began.">${fr('start', 3, false, -1, 'remember: "Choose a seat"', 'no mouse anywhere in this test')}</g>
        <g class="step-frame" data-caption="Step 2: Enter opens the dialog. The focus has to go into it at once. With Hester it stayed behind, on the button that was now covered.">${fr('Enter', -1, true, 0, 'focus is in the dialog: right', 'fault 1: the focus stays behind it')}</g>
        <g class="step-frame" data-caption="Step 3: Tab goes on to the next seat.">${fr('Tab', -1, true, 1, 'still in the dialog: right', 'each stop is written down, with role and name')}</g>
        <g class="step-frame" data-caption="Step 4: on the last button, Tab goes round to the first. The page behind it is not to be reached as long as the dialog is open.">${fr('Tab', -1, true, 0, 'round again: right, but only in a dialog', 'on an ordinary page this would be a trap')}</g>
        <g class="step-frame" data-caption="Step 5: now backwards. My first test had left this out, and one fault went through: forwards everything was fine, backwards one landed on Book, behind the dialog.">${fr('Shift+Tab', 6, true, -1, 'lands on "Book", behind the dialog', 'fault 2: only seen when going backwards', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 6: Escape closes the dialog. Everybody expects this, not only people without a mouse.">${fr('Escape', -1, false, -1, 'dialog is closed: right', 'and where is the focus now?')}</g>
        <g class="step-frame" data-caption="Step 7: the focus is back on the button from which we came. If it is lost, somebody has to begin at the very top, with 40 presses of Tab.">${fr('afterwards', 3, false, -1, 'back on "Choose a seat": right', 'fault 3: afterwards the focus is nowhere')}</g>`
    }],
    bigPicture: [
      'A tool such as axe checks single things: does this picture have an alternative text? Is this contrast sufficient? It does this very well, and its makers take care that it does not complain wrongly. By their own account it finds 57 % of the faults on average. This is a lot for something that costs a minute. And it is a clear statement about the rest.',
      { figure: 'three' },
      'A green tick therefore does not mean "accessible". It means: "The things that a machine can measure are fine." Hester\'s problem was not a thing, it was a **way**. And ways one has to walk.'
    ],
    stepsIntro: ['Leander builds the booking page of Corriewick Ferries. Sybil is blind and tests it twice a year with a screen reader. The code of this guide has six tests. For this I built the page with fifteen faults that can be switched on one at a time, and imitated the Tab key, since there was no real browser here. The Playwright file with axe was not run. axe itself was not installed, and its place was taken by five simple rules of mine.'],
    steps: [
      {
        title: 'let the tool see each state',
        body: [
          { figure: 'states' },
          'axe checks what is in the page **right now**. The dialog that nobody has opened is not checked. So for each important page there is a small list of states, and for each a function that brings the page there.',
          'And it belongs in a real browser. The makers themselves write that the contrast rule does not work in jsdom: there are no real colours there and no layout. In a test for a component, jsdom is still good for roles and names, since it only takes milliseconds.',
          'The answer contains a second list which is often overlooked: `incomplete`. These are places where axe is not sure, such as text on a photo. Write them into the report. Otherwise "not sure" silently becomes "fine".'
        ]
      },
      {
        title: 'walk through the page with Tab',
        body: [
          { figure: 'stops' },
          'The test presses Tab until the end, and at each stop writes down role and name. From this comes a list that everybody can read. "button, field, field, link, link, button": what is that field in third place called? Where has the seat plan gone?',
          'It finds things that no rule finds. A `<div>` with a click looks like a button, but Tab goes past it. The rules say nothing, since a `<div>` is not forbidden. And at a trap, the test says where it is stuck: "stuck on textbox Date".',
          'Read the list **out loud** once. "Link more, link more, link more" is only noticed in this way. After that it is in the repository, and a machine compares it with each change. In Playwright, `toMatchAriaSnapshot` does the same for the whole tree, including headings and pictures.'
        ]
      },
      {
        title: 'test the dialog once, for all',
        body: [
          { stepper: 'dialog' },
          'Dialogs are the place where most goes wrong. What they should be able to do is always the same: focus in, stay in, Escape, focus back. So this is **one** function, and each dialog in the house calls it with a single line.',
          'Going backwards is part of it. My first version only pressed Tab. The dialog was the last thing in the document, and after its last button one left the page, as on any page. Only Shift+Tab showed that one ends up behind the dialog.',
          { callout: { kind: 'staff', paras: ['Even better than testing for it is not building it: `<dialog>` with `showModal()` brings most of this along. The test is still worth it. It shows that nobody has built in something of their own on top.'] } }
        ]
      },
      {
        title: 'calculate contrast where the colours are',
        body: [
          'Colours are decided in one place, in the list of the design system. So contrast can be tested there, without a browser, in a millisecond. Write down which text colour may stand on which background, and calculate.',
          'The limits are 4.5 for normal text and 3 for large text. Round **down** when showing the value: `#777777` on white has 4.478. Many tools show "4.5", and yet it does not pass. `#767676` with 4.54 is the lightest grey that does.',
          'In the browser, axe then only has to find what goes around the list, such as text on pictures.'
        ]
      },
      {
        title: 'put the old faults on a list',
        body: [
          { figure: 'ratchet' },
          'On the first day there are 500 messages. If CI is red because of this, somebody switches it off by the evening. So write all of them into a file, as "rule and place". From then on, only what is **not** on it stops a pull request.',
          'And if a fault is gone, the test demands that the line be deleted. That sounds petty, but otherwise the same fault could come back a month later unnoticed, because it is still on the list.',
          'Do not write whole pieces of HTML into the list. These change all the time for other reasons. Rule and selector are enough, and this is also what the makers of Playwright recommend.'
        ]
      },
      {
        title: 'look yourself, for half an hour',
        body: [
          'Three faults remained that no test found. `alt="ferry_final2.jpg"` is an alternative text, so the rule is satisfied. An error message that appears in red, but is not read out, is perfectly visible. And if CSS puts "Book" at the top, while Tab only gets there at the end, both orders are correct in themselves.',
          'So for each new kind of component there is half an hour with your own hands. Put the mouse away. Switch on the screen reader that is in each computer anyway: VoiceOver on a Mac, the narrator in Windows, or NVDA free of charge. Close your eyes and book a crossing.',
          { table: { title: 'What only a person notices', head: ['Question', 'How to find out'], rows: [
            ['Does the alternative text help?', 'Read it out without the picture'],
            ['Do I notice that something has happened?', 'Screen reader, eyes closed'],
            ['Does the order make sense?', 'Tab, with a finger on the screen'],
            ['Can I read it at 400 %?', 'Zoom, and look for sideways scrolling'],
            ['Is there enough time?', 'Do everything very slowly for once'],
            ['Do I understand the error message?', 'Ask somebody who does not know the page']
          ] } }
        ]
      },
      {
        title: 'ask people who need it',
        body: [
          { figure: 'layers' },
          'After half an hour with a screen reader you are a beginner with a screen reader. Sybil has been using one for twenty years, at a speed at which you understand nothing. Sybil jumps from heading to heading, and never hears your carefully written introduction.',
          'So invite people twice a year, pay them for it, and watch. Do not help. At Corriewick, the first hour with Sybil brought four faults to light that nobody in the team would have thought of. The worst: the seat plan announced each of 180 seats one after the other.',
          'Afterwards ask of each finding: "Could a machine find this from now on?" If so, it becomes a test. In this way the list of the machine gets longer with each visit, and the people can look at more important things.'
        ]
      }
    ],
    stepsAfter: [
      'In an interview, the first sentence decides. "We have axe in CI" is the beginning of an answer. "axe finds the measurable part, for the ways we have keyboard tests, and for the sense of it we have people" is the whole of it. Then an example of each kind that the other two do not find.',
      'And tell how you would begin in an old project. The list with the 500 faults, which can only get shorter, shows that you have not only read the rules but have been in a team with a deadline.'
    ],
    staffIntro: 'A staff-level answer adds four things: where the lever is, what the law requires, how to avoid false certainty, and how the topic remains when the one person who cares leaves.',
    staffPoints: [
      { title: 'The lever is in the design system', body: [
        'Of the 500 faults, 380 came from 9 components. If the date field is repaired **once**, it is right on 60 pages. So sort the list not by page but by component, and begin at the top. The tests for dialog, menu, tabs and date field lie with the components, and each version is only released if they are green. The teams then only have to test what they put together themselves.',
        { callout: { kind: 'staff', paras: ['The reverse is true as well: a fault in the design system is a fault on all pages at once. So for a new version, half an hour with a screen reader is not a luxury. It is the cheapest half hour in the whole company.'] } }
      ] },
      { title: 'What the law wants', body: [
        'In the European Union, since June 2025 many online shops and services for consumers have had to be accessible. Other countries have rules of their own. A test report by axe is no proof for this, since most of the criteria need a judgement by a person. What helps: an honest statement of what is still missing and by when it will be repaired, and an address at which somebody answers. Hester telephoned because there was a number. Talk to your legal department about what exactly applies to you.'
      ] },
      { title: 'Beware of the number', body: [
        'If the management gets a chart with "accessibility: 98 %", a danger arises. Somebody will optimise the number and not the page. An empty `alt` on an important picture makes the rule green, and the page worse. So report ways and not points: "Can one book a crossing, change it and cancel it, with the keyboard alone? With a screen reader? At 400 %?" Nine boxes, green or red. Everybody understands this, and it cannot be embellished.'
      ] },
      { title: 'So that it remains', body: [
        'In many companies it depends on one person. When they leave, it is over after half a year. What remains are things that work by themselves: the test in CI, the function for dialogs, the line "tried without a mouse" in the template for pull requests, the date with Sybil in the calendar. And one habit that costs nothing: whoever shows a new function to the others shows it with the keyboard. At the second demonstration, everybody notices by themselves when something is missing.'
      ] }
    ],
    walks: [
      { label: 'walk.js: where does Tab stop?', lang: 'js',
        code: `// Walks through the page with the Tab key and writes down where it stops.
//   driver.press(key), driver.focused(): { id, role, name } or null when nothing has the focus
export async function walk(driver, { key = 'Tab', max = 200 } = {}) {
  const stops = [];
  for (let i = 0; i < max; i++) {
    await driver.press(key);
    const at = await driver.focused();
    if (!at) return { stops, end: 'left the page' };                 // to the address bar: good
    const last = stops.at(-1);
    if (last?.id === at.id) return { stops, end: \`stuck on \${at.role} "\${at.name}"\` };
    if (stops.some(s => s.id === at.id)) return { stops, end: 'round again' };   // fine in a dialog only
    stops.push(at);
  }
  return { stops, end: 'no end' };
}

export const say = ({ stops }) => stops.map(s => \`\${s.role} "\${s.name}"\`);`,
        notes: [
          '`driver` is a small intermediate piece. In Playwright, `press` is simply `page.keyboard.press`, and `focused` asks the page for `document.activeElement`.',
          'Some browsers skip links with Tab by default, such as Safari on the Mac. So run this test in Chromium or Firefox.'
        ] },
      { label: 'dialog.js: for each dialog in the house', lang: 'js',
        code: `// What every dialog in the house has to be able to do. One function, for all of them.
import { walk } from './walk.js';

export async function checkDialog(driver, { openWith }) {
  const wrong = [], need = (ok, text) => { if (!ok) wrong.push(text); };

  await driver.focus(openWith);
  const before = await driver.focused();
  await driver.press('Enter');
  const first = await driver.focused();
  need(first?.inDialog, 'opening does not move the focus into the dialog');

  if (first?.inDialog) {
    for (const key of ['Tab', 'Shift+Tab']) {                        // backwards as well!
      await driver.focusId(first.id);
      const { stops } = await walk(driver, { key });
      need(stops.every(s => s.inDialog), \`\${key} leaves the dialog while it is open\`);
      need(stops.some(s => s.role === 'button'), \`\${key} reaches no button\`);
    }
  }
  await driver.press('Escape');
  need(!await driver.dialogOpen(), 'Escape does not close it');
  need((await driver.focused())?.id === before.id, 'the focus does not go back to the button');
  return wrong;
}`,
        notes: [
          'The function collects all faults and does not stop at the first one. Whoever repairs something sees at once what else is missing.',
          'With `aria-modal="true"`, screen readers often leave the dialog with keys of their own. This test does not see that. `inert` on the rest of the page helps.'
        ] },
      { label: 'ratchet.js and contrast.js', lang: 'js',
        code: `// Old faults are on a list. New ones stop the pull request. The list can only get shorter.
export const mark = (rule, node) => \`\${rule} | \${node.target.flat().join(' ')}\`;

export function compare(results, known) {
  const now = new Set(results.violations.flatMap(v => v.nodes.map(n => mark(v.id, n))));
  return {
    fresh: [...now].filter(m => !known.includes(m)),               // stop
    gone: known.filter(m => !now.has(m)),                          // take them off the list
    ask: results.incomplete.map(v => \`\${v.id}: \${v.nodes.length} places a person has to look at\`),
  };
}

// Contrast of two colours, as WCAG calculates it. Runs without a browser, over the list of colours.
const light = hex => {
  const [r, g, b] = hex.match(/[0-9a-f]{2}/gi).map(x => parseInt(x, 16) / 255)
    .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => {
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// pairs: [{ text: '#767676', on: '#ffffff', large: false, name: 'hint' }]
export const tooWeak = pairs => pairs
  .map(p => ({ ...p, is: contrast(p.text, p.on), needs: p.large ? 3 : 4.5 }))
  .filter(p => p.is < p.needs)
  .map(p => \`\${p.name}: \${(Math.floor(p.is * 100) / 100).toFixed(2)} instead of \${p.needs}\`);`,
        notes: [
          '`compare` takes the answer of axe as it is. `target` can be nested if the place is in an iframe.',
          'With transparent colours you first have to calculate what the mixture results in.'
        ] },
      { label: 'booking.spec.js: with axe in the browser', lang: 'js',
        code: `import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { compare } from './ratchet.js';
import known from './known-faults.json' with { type: 'json' };

const states = {                                                  // not only the page as it loads
  start: async () => {},
  dialog: page => page.getByRole('button', { name: 'Choose a seat' }).click(),
  errors: page => page.getByRole('button', { name: 'Book' }).click(),
};

for (const [name, bring] of Object.entries(states)) {
  test(\`booking, \${name}: no new faults\`, async ({ page }) => {
    await page.goto('/book');
    await bring(page);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    const { fresh, gone, ask } = compare(results, known[name] ?? []);
    test.info().annotations.push(...ask.map(description => ({ type: 'look at this', description })));
    expect(fresh, 'new faults').toEqual([]);
    expect(gone, 'repaired: take them off the list').toEqual([]);
  });
}

test('booking: what a screen reader is told', async ({ page }) => {
  await page.goto('/book');
  await expect(page.getByRole('main')).toMatchAriaSnapshot(\`
    - heading "Book a crossing" [level=1]
    - img "The ferry at the pier"
    - button "Help"
    - textbox "Name"
    - textbox "Date"
    - button "Choose a seat"
    - link "Timetable"
    - link "Prices"
    - button "Book"
  \`);
});`,
        notes: [
          'This file was only checked for its form and not run.',
          'If a rule does not fit in one place, exclude this rule at this place, with a reason. `exclude()` switches off **all** rules there.',
          'The snapshot is a text that belongs in the review. If a line changes, somebody should ask: "Is that what we want people to hear?"'
        ] }
    ],
    demos: [
      {
        title: 'Which check finds it?',
        intro: 'Build faults into the booking page and see who notices them.',
        markup: `<div class="demo-controls ax-faults"></div><div class="demo-stage"><ul class="ax-list"></ul></div><p class="demo-readout ax-read" aria-live="polite"></p>`,
        css: '.ax-faults{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:6px}.ax-list{margin:0;padding-left:20px;font-size:14px;display:grid;gap:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s), faults = [['picture without alternative text', 'rules'], ['grey text too weak', 'rules'], ['div instead of a button', 'keyboard'], ['focus stays behind the dialog', 'keyboard'], ['trap in the date field', 'keyboard'], ['alternative text is a file name', 'person'], ['error is not announced', 'person']]; const boxes = faults.map(([n]) => { const b = G.el('input', { type: 'checkbox' }); b.addEventListener('change', show); return [b, G.el('label', {}, b, ' ' + n)]; }); G.put($('.ax-faults'), boxes.map(b => b[1]));
          function show() { const on = faults.filter((_, i) => boxes[i][0].checked), n = k => on.filter(f => f[1] === k).length, line = (k, name) => `${name}: ${n(k) ? `${n(k)} found, ${on.filter(f => f[1] === k).map(f => f[0]).join(', ')}` : 'green'}`; G.put($('.ax-list'), [line('rules', 'Rules'), line('keyboard', 'Keyboard tests'), line('person', 'Half an hour by a person')].map(t => G.el('li', {}, t)));
            G.put($('.ax-read'), !on.length ? 'All green, and for once it is true.' : !n('rules') && !n('keyboard') ? 'CI is green. The page is not accessible.' : !n('rules') ? 'With rules alone, CI would be green.' : 'CI is red.'); }
          show();
        },
        read: 'Tick only the last two. That is the situation in which people say: "But our test is green!"'
      },
      {
        title: 'Contrast',
        intro: 'Choose a grey on white. The demo calculates as WCAG does.',
        markup: `<div class="demo-controls"><label>Grey value <input type="range" class="cr-g" min="60" max="190" value="154"></label><label><input type="checkbox" class="cr-l"> large text</label></div>
          <div class="demo-stage cr-stage"><span class="cr-text">Next crossing 14:20</span></div><p class="demo-readout cr-read" aria-live="polite"></p>`,
        css: '.cr-stage{background:#fff;padding:18px;border-radius:8px}.cr-text{font-size:16px}.cr-text.cr-big{font-size:26px}',
        js(root, G) {
          const $ = s => root.querySelector(s), light = v => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
          function show() { const g = +$('.cr-g').value, large = $('.cr-l').checked, is = 1.05 / (light(g) + 0.05), needs = large ? 3 : 4.5, hex = '#' + g.toString(16).padStart(2, '0').repeat(3), t = $('.cr-text'); t.style.color = hex; t.classList.toggle('cr-big', large); G.put($('.cr-read'), `${hex} on white: ${(Math.floor(is * 100) / 100).toFixed(2)}. ${is >= needs ? 'Enough' : 'Not enough'}, ${needs} is needed.`); }
          $('.cr-g').addEventListener('input', show); $('.cr-l').addEventListener('change', show); show();
        },
        read: 'Look for the border: 118 passes, 119 does not. Your eye does not see any difference between the two.'
      }
    ],
    mistakes: [
      { wrong: '"axe is green, so we are accessible."', right: 'By its own account it finds a bit more than half on average. Ways and meaning are missing.' },
      { wrong: 'Only checking the page as it loads.', right: 'Open the dialog, produce the errors, switch to dark. Then check.' },
      { wrong: 'Testing contrast in jsdom.', right: 'It does not work there. In the browser, or by calculation over the list of colours.' },
      { wrong: 'Testing the dialog only with Tab.', right: 'Shift+Tab too, Escape, and where the focus is afterwards.' },
      { wrong: 'Ignoring `incomplete`.', right: 'It means "not sure", not "fine". Show it to a person.' },
      { wrong: 'Turning CI red on the first day because of 500 old faults.', right: 'Put them on a list that can only get shorter.' },
      { wrong: 'Filling `alt` so that the rule is satisfied.', right: 'Say what the picture is for here. Or `alt=""` if it is decoration.' }
    ],
    say: [
      'I have three layers. Rules, with axe in the real browser, on each important state of the page, such as an open dialog and error messages. Keyboard tests for the ways. And people for the meaning. A green axe run only says that the measurable part is fine.',
      'For the keyboard, I have a function that presses Tab through the page and writes down role and name at each stop. This list is in the repository. For dialogs there is one shared check: focus in, stays in, also backwards, Escape closes, focus goes back.',
      'In an old project, the known faults go on a list by rule and place. New ones stop the pull request, repaired ones have to be taken off. So nothing gets worse from day one, and nobody has to repair 500 things first.',
      'What no machine finds: whether an alternative text helps, whether one notices a change with a screen reader, whether the order makes sense. For this there is half an hour by hand for each new component, and twice a year people who use a screen reader every day.'
    ],
    follow: [
      ['Does a test with `getByRole` not already cover this?', 'A good part of it, and for free. If `getByRole(\'button\', { name: \'Book\' })` finds something, it has the right role and a name. A `<div>` with a click would not be found. So write all tests like this, and use `data-testid` only as a last resort. What it does not show: whether one can get there with Tab, whether the focus gets lost, whether the contrast is sufficient. It checks the thing, not the way to it.'],
      ['How do you test that an error message is read out?', 'Partly. One can check that the element has `role="alert"` or `aria-live` **before** the text comes in, and that the text really changes. The best known mistake, inserting the live region together with the text, is found in this way. But whether NVDA reads it out at the right moment, or swallows it because something else is being announced, only shows in reality. There are ways to operate real screen readers automatically. For a design system this may be worth it, for a single page rarely.'],
      ['How many browsers and screen readers?', 'Rules and keyboard: in one browser with each pull request, in the others once a night. By hand: the two combinations which your visitors use most. Frequently these are NVDA with Chrome or Firefox on Windows, and VoiceOver with Safari on the iPhone. Many forget the phone. Yet it is precisely there that swiping instead of Tab works quite differently.'],
      ['What do you do with a fault in a foreign component?', 'First look whether it is on their list and whether a newer version repairs it. If not, report it, with the smallest possible example. Until then you have three choices: work around it from outside, replace this component, or put it on your list with a date. What does not work: "That is not ours." For Hester it is your page. And when choosing the next library, spend the half hour with keyboard and screen reader **before** you build it in.'],
      ['Is it not slower to do it like this?', 'The rules take one or two seconds per state, the walk with Tab less. For 20 important pages with three states each, this is one to two minutes, side by side. What really takes time is the repairing, and this gets cheaper the earlier it is found. A missing name while writing: one minute. The same after a year on 60 pages, with a letter from a lawyer: you can work that out for yourself.']
    ],
    quiz: [
      ['axe reports 0 violations. What does this say about the seat plan dialog that is closed at the moment?', 'Nothing. It only checks what is in the page right now.'],
      ['Why does the rule check say nothing about a `<div>` with a click?', 'A `<div>` is not forbidden. Only the walk with Tab shows that one never gets there.'],
      ['Which four things does each dialog have to be able to do?', 'Focus goes in, stays in (in both directions), Escape closes, focus goes back to the button.'],
      ['`#777777` on white has 4.478. Is this enough for normal text?', 'No, 4.5 is needed. Many tools round it up when showing it.'],
      ['A known fault has been repaired. Why does the test turn red?', 'The line has to come off the list. Otherwise the fault could come back unnoticed.'],
      ['Give an example of something only a person finds.', 'An alternative text that is a file name, an error that is not announced, or an order that makes no sense.'],
      ['Where do you begin with 500 faults?', 'With the components of the design system. A few of them usually cause most of the faults.']
    ],
    takeaways: [
      'Green means: the measurable part is fine.',
      'Three layers: rules, ways, people.',
      'Check each state, not only the start.',
      'Tab through the page and read the list out loud.',
      'Dialog: in, stay, also backwards, Escape, back.',
      '`incomplete` means: a person has to look.',
      'Old faults on a list that only gets shorter.',
      'Each finding by a person: could a machine do it next time?'
    ],
    related: ['keyboard-navigation-focus', 'semantic-html-landmarks', 'playwright-flaky-e2e', 'contract-tests-visual-regression', 'mfe-design-system-distribution'],
    staff: [
      'Sort faults by component, not by page.',
      'Report ways, not points.',
      'A telephone number helps more than a certificate.',
      'Show new functions with the keyboard.'
    ],
    sources: [
      ['axe-core', 'https://github.com/dequelabs/axe-core'],
      ['Playwright: Accessibility testing', 'https://playwright.dev/docs/accessibility-testing'],
      ['Playwright: Aria snapshots', 'https://playwright.dev/docs/aria-snapshots'],
      ['W3C: WCAG 2.2', 'https://www.w3.org/TR/WCAG22/'],
      ['W3C: Dialog (Modal) Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/'],
      ['MDN: dialog element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog'],
      ['European Commission: European accessibility act', 'https://commission.europa.eu/strategy-and-policy/policies/justice-and-fundamental-rights/disability/european-accessibility-act-eaa_en']
    ],
    portal: {
      good: [
        'Three layers. **Rules**: axe in a real browser on each **state** (dialog open, errors, dark); it finds 57 % on average by its own account, and `incomplete` means a person has to look. **Ways**: press Tab through the page, write down role and name; one shared dialog check (focus in, stays in, also with Shift+Tab, Escape, focus back). **People**: does the alternative text help, is a change announced, does the order make sense?',
        'Old project: put known faults on a list as rule + selector; new ones stop the pull request, repaired ones must be removed. Contrast can be calculated over the design tokens without a browser (4.5, large text 3, never round up). Begin with the design system: a few components cause most faults.'
      ],
      code: { lang: 'js', tags: ['a11y', 'axe', 'playwright', 'keyboard'], src: "// Tab through the page and write down where it stops\nexport async function walk(page, { key = 'Tab', max = 200 } = {}) {\n  const stops = [];\n  for (let i = 0; i < max; i++) {\n    await page.keyboard.press(key);\n    const at = await page.evaluate(() => {\n      const e = document.activeElement;\n      if (!e || e === document.body) return null;\n      window.__n ??= new WeakMap(); window.__c ??= 0;\n      if (!window.__n.has(e)) window.__n.set(e, ++window.__c);\n      return { id: window.__n.get(e), tag: e.tagName, text: (e.ariaLabel ?? e.textContent).trim() };\n    });\n    if (!at) return { stops, end: 'left the page' };           // good\n    if (stops.at(-1)?.id === at.id) return { stops, end: 'stuck' };\n    if (stops.some(s => s.id === at.id)) return { stops, end: 'round again' };  // dialog only\n    stops.push(at);\n  }\n  return { stops, end: 'no end' };\n}" }
    }
  });
})();
