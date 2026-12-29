(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('accessibility-testing-ci-axe', {
    schema: 3,
    id: 'accessibility-testing-ci-axe',
    track: 'testing',
    order: 5,
    level: 'Hard',
    title: 'Accessibility testing in CI: axe, keyboard tests and what automation cannot see',
    concepts: ['testing', 'accessibility', 'playwright', 'ci'],
    verified: '2026-12-29',
    goal: 'After this guide you can check in the pipeline whether a page can be used without a mouse and with a screen reader, and you can say what such a check does not see.',
    ask: ['Which pages and states are the most important?', 'Is there a design system?', 'How many old faults are there?', 'Are there already tests in a real browser?'],
    plain: 'A tool reports: "0 accessibility faults". Then somebody who cannot use a mouse opens the page. With the Tab key they reach the menu, open the dialog, and are **trapped**: no key leads out again. The tool did not notice, since each single element was correct. So what does "0 faults" mean? And how do you find the rest, without testing everything by hand before each release?',
    start: {
      know: 'You know that a `<button>` can be reached with Tab, and that screen readers read a page aloud.',
      need: 'Think in three layers. **Rules** can be checked by a program: is there a name, is the contrast enough? **Ways** can be checked by a test: do I get there with the keyboard, and out again? **Meaning** can only be judged by a person: does this text help?'
    },
    words: [
      ['axe', 'A program that checks a page for about a hundred rules.'], ['WCAG', 'The international rules for accessible pages.'], ['Screen reader', 'Reads the page aloud.'], ['Accessibility tree', 'What the screen reader gets from the page: roles and names.'], ['Role and name', 'For example: button, "Buy".'], ['Focus', 'The element on which the keyboard is right now.'], ['Focus trap', 'The focus stays inside, for example in a dialog.'], ['Contrast', 'How clearly the text differs from the background.'], ['incomplete', 'axe is not sure: a person has to look.'], ['Ratchet', 'The number of faults may only go down.'],
      ['AA', 'The usual level of WCAG. A and AA together are what laws ask for.'],
      ['Forced colours', 'A setting of Windows. The person chooses the colours, and the page loses its own.'],
      ['Not obscured', 'The focused element is not hidden behind something.']
    ],
    big: [
      { figure: 'three' },
      { ordered: ['What axe checks.', 'Check each state.', 'Walk through with Tab.', 'The dialog.', 'Old faults.', 'What only people see.'] }
    ],
    lesson: [
      {
        title: 'What axe checks',
        body: [
          { word: ['Screen reader', 'It does not see your page. It gets a list from the browser:'] },
          { word: ['Accessibility tree', 'In it stands for each element only the most important.'] },
          { word: ['Role and name', 'So "button, Buy" or "link, Help". If the name is missing, one only hears "button".'] },
          { word: ['axe', 'It goes through the finished page and checks rules for this. Each with a clear answer:'] },
          { play: { id: 'rules', title: 'Try it: four small rules', js: "const page = [\n  { tag: 'button', text: 'Buy' }, { tag: 'button', text: '', icon: 'heart' },\n  { tag: 'img', alt: undefined }, { tag: 'img', alt: '' }, { tag: 'input', label: null }, { tag: 'div', onclick: true, text: 'Menu' },\n];\nconst rules = {\n  'button without a name': e => e.tag === 'button' && !e.text && !e.label,\n  'picture without alt': e => e.tag === 'img' && e.alt === undefined,\n  'field without a label': e => e.tag === 'input' && !e.label,\n};\nfor (const [name, broken] of Object.entries(rules)) page.filter(broken).forEach(e => console.log('FAULT', name, JSON.stringify(e)));\nconsole.log('not found: the div that can be clicked, but not reached with Tab');", task: 'Why is `alt=\"\"` no fault? What does it say to the screen reader?' } },
          { word: ['WCAG', 'The rules come from this standard. According to its makers, axe finds on average a bit more than half of all faults. The other half it does not even suspect.'] },
          { word: ['incomplete', 'The result also has a second list with this name: places at which axe is not sure, such as text on a photo.'] },
          { think: { q: 'The first list is empty, `incomplete` has five entries. May one say "no faults"?', a: 'No. "Not sure" does not mean "all right". A person has to look at the five places.' } }
        ]
      },
      {
        title: 'A, AA and AAA',
        body: [
          'Somebody asks: "Are we AA?" What does this mean? WCAG has about 85 rules, and each has a level:',
          { table: { title: 'Three levels', head: ['Level', 'How strict?', 'Examples'], rows: [
            ['A', 'the minimum. Without it some people cannot use the page at all.', 'alternative text, everything works with the keyboard'],
            ['AA', 'what nearly all laws and contracts ask for. **A is included.**', 'contrast 4.5 to 1, target size 24 pixels, focus not hidden'],
            ['AAA', 'very strict. Hardly possible for a whole website.', 'contrast 7 to 1, sign language for videos']
          ] } },
          { word: ['AA', 'So "WCAG 2.2 AA" means: all rules of the levels A and AA in version 2.2, from the year 2023. Each new version contains the old rules and adds some.'] },
          'In axe each rule has labels, "tags". You choose which ones should run:',
          { lines: { title: 'which rules?', lang: 'js', rows: [
            ['const result = await new AxeBuilder({ page })', 'Take the present page.'],
            ["  .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])", 'All versions up to 2.2. `wcag22aa` **alone** would only check the few new rules.'],
            ['  .analyze();', 'Now check.']
          ] } },
          'That is a popular trap: somebody writes only `wcag22aa`, and is happy about zero faults.',
          'And how do the tools differ? Nearly all of them have the same engine inside:',
          { table: { title: 'Tools compared', head: ['Tool', 'Engine', 'Good for'], rows: [
            ['axe in tests', 'axe', 'each state in your tests. **The best base.**'],
            ['Lighthouse', 'axe, a part of the rules', 'a quick look at one page, with points'],
            ['pa11y', 'HTML CodeSniffer, or axe', 'going through a long list of addresses at night'],
            ['browser extension (axe, WAVE)', 'axe, or its own', 'looking for yourself while building']
          ] } },
          'So do not install three of them. They find nearly the same, and you have three lists. Take axe in the tests, and at most pa11y for content pages that editors write.',
          { think: { q: 'Lighthouse shows 100 points for accessibility. What does this prove?', a: 'That a part of the automatic rules is fulfilled, in the state after loading. Dialogs, menus, errors and the keyboard were not checked.' } }
        ]
      },
      {
        title: 'Check each state',
        body: [
          'Many teams only check the page as it loads. But the dialog is closed then, and there are no error messages. So bring the page into each important state first, and then check:',
          { lines: { title: 'With Playwright', lang: 'js', rows: [
            ["await page.goto('/basket');", 'Open the page. This is the first state.'],
            ["await check(page);", 'State 1: loaded.'],
            ["await page.getByRole('button', { name: 'Pay' }).click();", 'Send the empty form.'],
            ["await expect(page.getByRole('alert')).toBeVisible();", 'Wait until the state is there.'],
            ["await check(page);", 'State 2: with error messages.']
          ] } },
          { word: ['Contrast', 'And in a **real** browser. Contrast can only be checked where colours are really calculated. In jsdom there is no layout.'] },
          { play: { id: 'contrast', title: 'Try it: calculate contrast', js: "const light = hex => {\n  const [r, g, b] = hex.match(/\\w\\w/g).map(x => parseInt(x, 16) / 255).map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);\n  return 0.2126 * r + 0.7152 * g + 0.0722 * b;\n};\nconst contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };\nfor (const [t, bg] of [['#777777', '#ffffff'], ['#767676', '#ffffff'], ['#ffffff', '#e8590c'], ['#1a1a1a', '#ffd43b']]) {\n  const c = contrast(t, bg);\n  console.log(t, 'on', bg, c.toFixed(2), c >= 4.5 ? 'enough' : c >= 3 ? 'only for large text' : 'too little');\n}", task: 'The first two greys look the same. Why must one not round 4.48 up to 4.5?' } },
          'This calculation can also be run directly over the list of colours of your design system, without any page. So a bad pair does not even get in.',
          { think: { q: 'Which states does nearly every page have?', a: 'Loaded, loading, empty, with errors, dialog or menu open, and dark. That is six checks and not one.' } }
        ]
      },
      {
        title: 'Walk through with Tab',
        body: [
          { word: ['Focus', 'With Tab, the focus jumps from one operable element to the next. With this one can check: does one reach everything? In a sensible order?'] },
          { stepper: 'walk' },
          'A test can press Tab until it comes out at the end, and write down each stop: role and name. This list goes into the repository.',
          { play: { id: 'tabs', title: 'Try it: write down the stops', js: "const page = [\n  { role: 'link', name: 'Home' }, { role: 'button', name: 'Search', hidden: false }, { role: null, name: 'Menu (a div)' },\n  { role: 'textbox', name: 'Email' }, { role: 'button', name: '' }, { role: 'button', name: 'Pay' },\n];\nconst stops = page.filter(e => e.role).map(e => e.role + ' \"' + e.name + '\"');\nconst expected = ['link \"Home\"', 'button \"Search\"', 'button \"Menu\"', 'textbox \"Email\"', 'button \"Pay\"'];\nconsole.log(stops.join('\\n'));\nconsole.log('missing:', expected.filter(x => !stops.includes(x)));\nconsole.log('without a name:', stops.filter(x => x.endsWith('\"\"')).length);", task: 'Would axe have found the missing menu? Compare with step 1.' } },
          'If somebody builds a new button out of a `<div>`, it does not appear in the list. If somebody changes the order, one sees it in the pull request. That is worth more than a hundred rules.',
          { think: { q: 'The test presses Tab 200 times and never gets out. What does this mean?', a: 'Somewhere the focus is trapped and goes round in circles. The test should then say at which stop it began to repeat itself.' } }
        ]
      },
      {
        title: 'Is the focus really to be seen?',
        body: [
          'The list of stops is right. But can a person **see** where they are? Two things can go wrong, and axe finds neither of them reliably.',
          '**First: there is no frame.** Somebody has written `outline: none`. A test can compare two pictures of the button, with and without focus. If they are equal, one sees nothing.',
          '**Second: something lies in front of it.** A sticky header or a cookie banner covers the element that has the focus.',
          { word: ['Not obscured', 'Rule 2.4.11 of WCAG 2.2, level AA: an element with the focus must not be **completely** covered by something from your own page.'] },
          'In a test, ask at the middle of the element: "Who lies on top here?"',
          { lines: { title: 'is it covered?', lang: 'js', rows: [
            ['const covered = await page.evaluate(() => {', 'Runs in the page.'],
            ['  const el = document.activeElement, box = el.getBoundingClientRect();', 'Who has the focus, and where?'],
            ['  const points = [[0.5, 0.5], [0.1, 0.1], [0.9, 0.9]];', 'Middle and two corners.'],
            ['  return points.every(([x, y]) => {', 'Only if **all** are covered, the rule is broken.'],
            ['    const top = document.elementFromPoint(box.x + box.width * x, box.y + box.height * y);', 'The uppermost element at this point.'],
            ['    return !el.contains(top) && !top?.contains(el);', 'Neither the element itself, nor something in it, nor its parent: so something foreign lies there.'],
            ['  });', 'The end.'],
            ['});', 'The end.'],
            ['expect(covered).toBe(false);', 'Ask this after each press of Tab.']
          ] } },
          'The repair is one line of CSS: `html { scroll-padding-top: 80px; }`. When the browser scrolls to a focused element, it leaves this much room at the top, exactly as high as the header.',
          { play: { id: 'hidden', title: 'Try it: who lies in front?', task: 'Press Tab until a link hides under the bar. Then write `scroll-padding-top: 50px` into the box.', html: "<style>\n  #box { height: 130px; overflow: auto; border: 1px solid #888; position: relative; }\n  #bar { position: sticky; top: 0; height: 40px; background: #333; color: white; padding: 4px; box-sizing: border-box; }\n  #box a { display: block; padding: 8px; }\n</style>\n<div id=\"box\"><div id=\"bar\">sticky bar</div>\n<a href=\"#1\">Link 1</a><a href=\"#2\">Link 2</a><a href=\"#3\">Link 3</a><a href=\"#4\">Link 4</a><a href=\"#5\">Link 5</a><a href=\"#6\">Link 6</a></div>\n<p id=\"say\">Go forwards with Tab, then backwards with Shift + Tab.</p>\n<script>\n  box.addEventListener('focusin', e => setTimeout(() => {\n    const r = e.target.getBoundingClientRect(), b = bar.getBoundingClientRect();\n    say.textContent = e.target.textContent + (r.bottom <= b.bottom + 1 ? ': COMPLETELY hidden' : r.top < b.bottom ? ': partly hidden' : ': visible');\n  }, 50));\n</script>" } },
          { think: { q: 'Why does it happen mostly with Shift + Tab?', a: 'Backwards the browser scrolls upwards, only as far as necessary. The element then lies exactly at the upper edge, under the bar.' } }
        ]
      },
      {
        title: 'Settings of people: less movement, other colours',
        body: [
          'Some people change their system. Your page should respect it, and your tests should try it out. In Playwright this is one line each:',
          { word: ['Forced colours', 'In Windows one can choose "contrast themes". The browser then **replaces** your colours by a few chosen ones. Backgrounds and shadows disappear.'] },
          { lines: { title: 'two settings', lang: 'js', rows: [
            ["await page.emulateMedia({ reducedMotion: 'reduce' });", 'As if the person had switched off animations.'],
            ["await page.emulateMedia({ forcedColors: 'active' });", 'As if a contrast theme were switched on.'],
            ["await expect(page).toHaveScreenshot('basket-contrast.png');", 'A picture, because this is about looks.']
          ] } },
          { table: { title: 'What breaks with forced colours?', head: ['Built like this', 'What happens', 'Repair'], rows: [
            ['a switch only out of background colours', 'invisible', 'a border, may be `transparent`: it gets a colour there'],
            ['an icon as a background picture', 'often without contrast', 'an inline SVG with `currentColor`'],
            ['focus frame as `box-shadow`', '**gone**', 'a real `outline`'],
            ['a chosen row only with another background', 'not to be told apart', 'in addition a border, or a tick']
          ] } },
          'A nice trick follows from the third line: `outline: 2px solid transparent` next to the shadow. Normally one does not see it. With forced colours it appears.',
          'For less movement you can test more than a picture: is the animation really off?',
          { lines: { title: 'no movement?', lang: 'js', rows: [
            ["const moving = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length);", 'How many animations are running at the moment?'],
            ['expect(moving).toBe(0);', 'With "reduce" there should be none.']
          ] } },
          '"Reduce" does not mean "nothing may ever change". A dialog may appear, but it should not fly in. For some people, large movements cause dizziness and nausea.',
          { think: { q: 'Do you need a complete second set of pictures for each setting?', a: 'No. Three or four pages with the most components are enough. Best is the page of your design system on which every component stands once.' } }
        ]
      },
      {
        title: 'The dialog',
        body: [
          { word: ['Focus trap', 'In an open dialog it is right that the focus stays inside. But one has to get out as well. Five things, always the same:'] },
          { ordered: ['After opening, the focus is **inside**.', 'Tab stays inside.', '`Shift + Tab` as well (this is forgotten most often).', '`Escape` closes it.', 'Then the focus is **back** on the button that opened it.'] },
          { play: { id: 'dialog', title: 'Try it: a dialog with a mistake', js: "const inside = ['close', 'name', 'save'];\nfunction press(at, key) {                                    // this dialog has a mistake\n  const i = inside.indexOf(at);\n  if (key === 'Tab') return inside[(i + 1) % inside.length];\n  if (key === 'Shift+Tab') return i === 0 ? 'link in the page behind' : inside[i - 1];\n  if (key === 'Escape') return 'button that opened it';\n}\nfunction check(start) {\n  const bad = [];\n  for (const key of ['Tab', 'Shift+Tab']) {\n    let at = start;\n    for (let i = 0; i < 6 && inside.includes(at); i++) at = press(at, key);\n    if (!inside.includes(at)) bad.push(key + ' leads to: ' + at);\n  }\n  if (press(start, 'Escape') !== 'button that opened it') bad.push('Escape');\n  return bad.length ? bad : 'all right';\n}\nconsole.log(check('close'));", task: 'Correct one line in `press`, so that the check says \"all right\".' } },
          'Write this check **once** as a function, and call it for each dialog. And better still: use one dialog in the design system, or the element `<dialog>` with `showModal()`. Then nearly all of this comes by itself.',
          { demo: 0 },
          { think: { q: 'Why is it worst if the focus is lost after closing?', a: 'It is then at the beginning of the page. Somebody without a mouse has to press Tab thirty times to get back to where they were.' } }
        ]
      },
      {
        title: 'Old faults',
        body: [
          'You switch the check on: 500 faults. If the pipeline now turns red, nobody can release any more, and by the evening the check is switched off again.',
          { word: ['Ratchet', 'So write down the known ones as a list: rule and place. New ones stop the pull request. Repaired ones **must** be taken off. So it can only get better:'] },
          { play: { id: 'ratchet', title: 'Try it: only better', js: "const known = ['label | #email', 'contrast | .hint', 'name | .heart'];\nfunction check(found) {\n  const fresh = found.filter(f => !known.includes(f)), gone = known.filter(k => !found.includes(k));\n  if (fresh.length) return 'RED, new: ' + fresh.join(', ');\n  if (gone.length) return 'RED, repaired, please take off the list: ' + gone.join(', ');\n  return 'green';\n}\nconsole.log(check(['label | #email', 'contrast | .hint', 'name | .heart']));\nconsole.log(check(['label | #email', 'contrast | .hint', 'name | .heart', 'name | .share']));\nconsole.log(check(['label | #email', 'name | .heart']));", task: 'Why is the third case also red, although something has become better?' } },
          'Where to begin? Group by rule and component. Mostly ten components cause 400 of the 500 faults. One corrected heart button takes away 80.',
          { think: { q: 'Why is a list by place better than a number such as "500 allowed"?', a: 'With a number, somebody could repair one fault and build in a new one, and it stays green.' } }
        ]
      },
      {
        title: 'What only people see',
        body: [
          'All green. And nevertheless: the alternative text says "image1.jpg". There is one, so axe is satisfied. But it helps nobody.',
          { table: { title: 'Who finds it?', head: ['Question', 'Who'], rows: [
            ['Is there an alternative text?', 'program'],
            ['Does it **help**?', 'person'],
            ['Can the button be reached?', 'keyboard test'],
            ['Is it clear what happens after pressing?', 'person'],
            ['Is an error message **announced** at the right moment?', 'person with a screen reader']
          ] } },
          'So take half an hour by hand for each new component. Put the mouse away and switch on the screen reader (VoiceOver on the Mac, NVDA on Windows). Do the task with closed eyes. Then enlarge the page to 200 percent.',
          'And twice a year ask people who need it every day. They find in ten minutes what the team has not seen in a year.',
          { demo: 1 },
          { think: { q: 'Somebody writes "accessible, tested with axe" on the website. What do you say?', a: 'That it is only true for the part that can be measured. Better: "checked by program and keyboard, and with these people on this day".' } }
        ]
      }
    ],
    deeper: [
      { title: 'Announcing changes', body: [
        'If text appears without a reload, a screen reader notices only if the element has `role="status"` or `role="alert"`, and was there **before** the text. A test can check both.'
      ] },
      { title: 'Tests with getByRole', body: [
        'Whoever looks for elements with `getByRole(\'button\', { name: \'Buy\' })` checks role and name along the way in **every** test. This costs nothing and finds a lot.'
      ] },
      { title: 'In the editor already', body: [
        '`eslint-plugin-jsx-a11y` reports a picture without `alt` while you are typing. It sees only one file, not the finished page. So it does not replace axe, but it is quicker.'
      ] },
      { title: 'Is it a duty?', body: [
        'In many countries yes, in the EU for shops since June 2025. But the better reason is a simple one: about one in six people lives with a disability. They want to buy something, too.'
      ] }
    ],
    walk: [
      'Three helpers that each test can use:',
      { code: { label: 'a11y.js', lang: 'js', src: "import AxeBuilder from '@axe-core/playwright';\n\n// 1. rules: returns 'rule | place'\nexport async function faults(page) {\n  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();\n  return violations.flatMap(v => v.nodes.map(n => `${v.id} | ${n.target.join(' ')}`)).sort();\n}\n\nexport function ratchet(found, known) {\n  const fresh = found.filter(f => !known.includes(f)), gone = known.filter(k => !found.includes(k));\n  return [...fresh.map(f => `new: ${f}`), ...gone.map(g => `repaired, take it off: ${g}`)];\n}\n\n// 2. ways: press Tab and write down where it stops\nexport async function walk(page, { key = 'Tab', max = 200 } = {}) {\n  const stops = [], seen = new Set();\n  for (let i = 0; i < max; i++) {\n    await page.keyboard.press(key);\n    const at = await page.evaluate(() => {\n      const e = document.activeElement;\n      if (!e || e === document.body) return null;\n      e.dataset.stop ??= String(document.querySelectorAll('[data-stop]').length);\n      return { id: e.dataset.stop, text: `${e.getAttribute('role') ?? e.localName} \"${(e.ariaLabel ?? e.textContent ?? '').trim()}\"` };\n    });\n    if (!at) return { stops, end: 'out at the end' };                       // good for a page\n    if (seen.has(at.id)) return { stops, end: `round again at ${at.text}` };  // good for a dialog\n    seen.add(at.id);\n    stops.push(at.text);\n  }\n  return { stops, end: 'too many' };\n}\n\n// 3. the dialog: always the same five things\nexport async function checkDialog(page, opener) {\n  const dialog = page.getByRole('dialog'), bad = [];\n  const inside = () => dialog.evaluate(d => d.contains(document.activeElement));\n  await opener.focus();\n  await page.keyboard.press('Enter');\n  await dialog.waitFor();\n  if (!await inside()) bad.push('focus is not inside');\n  for (const key of ['Tab', 'Shift+Tab'])\n    for (let i = 0; i < 20; i++) {\n      await page.keyboard.press(key);\n      if (!await inside()) { bad.push(`${key} leads out`); break; }\n    }\n  await page.keyboard.press('Escape');\n  if (await dialog.isVisible()) bad.push('Escape does not close');\n  if (!await opener.evaluate(o => o === document.activeElement)) bad.push('focus is not back');\n  return bad;\n}" } },
      'And a test that uses them:',
      { code: { label: 'basket.spec.js', lang: 'js', src: "test('basket can be used without a mouse', async ({ page }) => {\n  await page.goto('/basket');\n  expect(ratchet(await faults(page), known.basket)).toEqual([]);\n  expect(await walk(page)).toMatchSnapshot('basket-stops.json');\n  expect(await checkDialog(page, page.getByRole('button', { name: 'Delete' }))).toEqual([]);\n});" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['wcag22aa', 'Say which rules count. Otherwise a new version of axe suddenly finds more.'],
        ["`${v.id} | ${n.target}`", 'Rule and place. So one recognises the same fault again.'],
        ["['Tab', 'Shift+Tab']", 'Both directions.']
      ] } }
    ],
    mistakes: [
      { wrong: '"axe is green, so we are accessible."', right: 'Only the measurable part is. Ways and meaning are missing.' },
      { wrong: 'Checking only the loaded page.', right: 'Also dialog, errors, empty, dark.' },
      { wrong: 'Testing contrast in jsdom.', right: 'In a real browser, or calculated over the colours.' },
      { wrong: 'Testing the dialog only with Tab.', right: 'Also `Shift + Tab`, `Escape`, and where the focus is afterwards.' },
      { wrong: 'Switching the pipeline to red because of 500 old faults.', right: 'Put them on a list that only gets shorter.' },
      { wrong: "`withTags(['wcag22aa'])` alone.", right: 'That checks only the few new rules of 2.2. Name all versions from `wcag2a` on.' }
    ],
    say: [
      'I have three layers. Rules, by axe in a real browser and in each important state. Ways, by tests with the keyboard. And meaning, by people.',
      'For the keyboard, a function presses Tab and writes down role and name of each stop. The list is in the repository. For dialogs there is one shared check: focus inside, stays inside, also backwards, Escape, focus back.',
      'Old faults are on a list by rule and place. New ones stop the pull request, and repaired ones have to be taken off.',
      'What no program finds: whether a text helps, and whether a change is announced at the right moment. For this there is half an hour by hand for each new component, and people who use a screen reader every day.'
    ],
    follow: [
      ['Where do you begin in a large company?', 'With the design system. Ten components are on every page. If they are right, most faults are gone, and new pages are right from the beginning.'],
      ['Does all this take long in the pipeline?', 'axe needs about a second for each state. Twenty states are a third of a minute, in parallel even less.'],
      ['Can one test with a real screen reader automatically?', 'There are tools for it (such as Guidepup). For a design system it can be worth it, for a single page rarely.'],
      ['What about faults in a foreign widget?', 'Report them to the maker, and put them on your list with a reason. For the visitor it is **your** page. So check it before you buy the next one.'],
      ['What does "WCAG 2.2 AA" mean?', 'All rules of the levels A and AA up to version 2.2. This is what most laws and contracts ask for.'],
      ['How do you test that the focus is not hidden?', 'After each Tab I ask with `elementFromPoint` whether something foreign lies on top. The usual repair is `scroll-padding-top`.'],
      ['Axe, Lighthouse or pa11y?', 'All three mostly use the same engine. Axe belongs in the tests, because there I can check each state.']
    ],
    quiz: [
      ['What does a screen reader get from the page?', 'Role and name of each element.'],
      ['Roughly how much does axe find?', 'A bit more than half.'],
      ['What does `incomplete` mean?', 'Not sure, a person has to look.'],
      ['Which five things does one check in a dialog?', 'Focus inside, Tab, Shift+Tab, Escape, focus back.'],
      ['How do you handle 500 old faults?', 'A list by rule and place that can only get shorter.'],
      ['What can only a person judge?', 'Whether a text helps and whether the order makes sense.'],
      ['Which focus frame disappears with forced colours?', 'One made with `box-shadow`. A real `outline` stays.']
    ],
    takeaways: [
      'Zero faults is a beginning.',
      'Check states, not pages.',
      'Put the mouse away.',
      'One dialog, one check.',
      'People judge the meaning.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 170', title: 'Three layers',
        desc: 'Rules program every pull request; ways test; meaning people.',
        caption: 'The further to the right, the rarer and the more expensive, and the closer to what really helps.',
        svg: `${B(6, 14, 108, 62, 'f-blue', 'rules', 'axe')}${B(126, 14, 108, 62, 'f-yellow', 'ways', 'keyboard')}${B(246, 14, 108, 62, 'f-green', 'meaning', 'people')}${[['name, contrast,', 'label'], ['reach, order,', 'in and out'], ['does it help?', 'is it clear?']].map(([a, b], i) => T(60 + i * 120, 102, a, 'd-dim d-small d-mid') + T(60 + i * 120, 120, b, 'd-dim d-small d-mid')).join('')}${['each change', 'each change', 'new parts'].map((x, i) => T(60 + i * 120, 154, x, 'd-text d-small d-mid')).join('')}`
      }
    ],
    steppers: [
      {
        id: 'walk', viewBox: '0 0 360 130', title: 'Press Tab',
        desc: 'Home, Search, skip Menu div, Pay.',
        svg: frames([[0, 'Tab: the focus is on the link "Home".'], [1, 'Tab: on the button "Search".'], [3, 'Tab: on "Pay". The menu was skipped! It is a div that only reacts to the mouse.'], [4, 'Tab: out at the end. The list has three stops, but four were expected.']].map(([n, t]) => [t, `${['Home', 'Search', 'Menu', 'Pay'].map((x, i) => (i === n ? `<rect class="f-green" x="${3 + i * 90}" y="33" width="84" height="54" rx="10"/>` : '') + B(8 + i * 90, 38, 74, 44, i === 2 && n > 2 ? 'f-red' : i === n ? 'f-green' : 'f-grey', x)).join('')}${T(180, 116, n === 4 ? 'out' : 'stop ' + (n + (n === 3 ? 0 : 1)), 'd-dim d-small d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'Try it without a mouse',
        intro: 'Click into the field, and then use only Tab and Enter. Which button can you not reach?',
        markup: `<div class="demo-stage"><p><label>Start here <input class="nm-i" size="10"></label></p><p class="nm-b"><button type="button" class="nm-x">Save</button> <span class="nm-x nm-d">Delete</span> <button type="button" class="nm-x">Send</button></p></div><div class="demo-controls"><label><input type="checkbox" class="nm-f"> repair it</label></div><p class="demo-readout nm-r" aria-live="polite"></p>`,
        css: `.nm-d{display:inline-block;padding:4px 10px;border:1px solid var(--line);border-radius:8px;cursor:pointer;background:var(--card)}`,
        js(root, G) {
          const $ = s => root.querySelector(s); const d = $('.nm-d');
          for (const b of root.querySelectorAll('.nm-x')) { b.addEventListener('click', () => G.put($('.nm-r'), b.textContent + ' pressed.')); b.addEventListener('focus', () => G.put($('.nm-r'), 'Focus on: ' + b.textContent)); }
          d.addEventListener('keydown', e => { if (e.key === 'Enter' && d.tabIndex === 0) d.click(); });
          $('.nm-f').addEventListener('change', e => { if (e.target.checked) { d.tabIndex = 0; d.setAttribute('role', 'button'); } else { d.removeAttribute('tabindex'); d.removeAttribute('role'); } G.put($('.nm-r'), e.target.checked ? 'Now it can be reached. A real button would have been simpler.' : 'Broken again.'); });
          G.put($('.nm-r'), 'Press Tab.');
        },
        read: 'With the mouse, all three work. This is why the team does not notice it.'
      },
      {
        title: 'Who finds this fault?',
        intro: 'Program, keyboard test, or only a person?',
        markup: `<div class="demo-stage"><b class="ff-q"></b></div><div class="demo-controls"><button type="button" data-a="0">axe</button><button type="button" data-a="1">Keyboard test</button><button type="button" data-a="2">A person</button><button type="button" class="ff-n">Next</button></div><p class="demo-readout ff-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = ['axe', 'the keyboard test', 'a person']; const Q = [['A field has no label.', 0, 'A clear rule.'], ['The alternative text is "image1.jpg".', 2, 'There is one. Whether it helps, a program cannot know.'], ['One does not get out of the calendar any more.', 1, 'The Tab test goes round in circles.'], ['Grey text on white, 3.9 to 1.', 0, 'That can be calculated.'], ['A button made of a div is skipped.', 1, 'It is missing in the list of stops.'], ['The error message appears, but nobody hears it.', 2, 'A test can check the role, but the right moment is only heard.']]; let at = 0;
          const draw = () => { G.put($('.ff-q'), Q[at][0]); G.put($('.ff-r'), 'Fault ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.ff-r'), (+b.dataset.a === a ? 'Right. ' : 'It is ' + N[a] + '. ') + w); });
          $('.ff-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Two each. If one layer is missing, a third of the faults stays.'
      }
    ],
    prereqs: [['keyboard-navigation-focus', 'how the focus should behave'], ['semantic-html-landmarks', 'roles and names'], ['playwright-flaky-e2e', 'tests in a real browser']],
    related: ['keyboard-navigation-focus', 'semantic-html-landmarks', 'playwright-flaky-e2e', 'contract-tests-visual-regression', 'mfe-design-system-distribution', 'accessibility-rapid-fire'],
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
      good: ['Three layers. **Rules**: axe in a real browser in each **state** (dialog open, errors, dark). It finds a bit more than half, and `incomplete` means that a person has to look. **Ways**: press Tab, write down role and name of each stop, and one shared check for dialogs (focus inside, Tab, Shift+Tab, Escape, focus back). **Meaning**: people.', 'Old faults go on a list by rule and place: new ones stop the pull request, repaired ones must be taken off. Contrast can be calculated over the colours of the design system (4.5, large text 3, never round up). Begin with the design system, since a few components cause most faults.'],
      code: { lang: 'js', tags: ['a11y', 'axe', 'playwright', 'keyboard'], src: "// always the same five things, for each dialog\nexport async function checkDialog(page, opener) {\n  const dialog = page.getByRole('dialog'), bad = [];\n  const inside = () => dialog.evaluate(d => d.contains(document.activeElement));\n  await opener.focus();\n  await page.keyboard.press('Enter');\n  await dialog.waitFor();\n  if (!await inside()) bad.push('focus is not inside');\n  for (const key of ['Tab', 'Shift+Tab'])\n    for (let i = 0; i < 20; i++) {\n      await page.keyboard.press(key);\n      if (!await inside()) { bad.push(`${key} leads out`); break; }\n    }\n  await page.keyboard.press('Escape');\n  if (await dialog.isVisible()) bad.push('Escape does not close');\n  if (!await opener.evaluate(o => o === document.activeElement)) bad.push('focus is not back');\n  return bad;\n}" }
    }
  });
})();
