(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('accessibility-rapid-fire', {
    schema: 3,
    id: 'accessibility-rapid-fire',
    track: 'rapid',
    order: 16,
    verified: '2026-12-29',
    level: 'Medium',
    title: 'Accessibility rapid-fire: 15 quick questions',
    concepts: ['accessibility', 'html', 'aria', 'revision'],
    goal: 'After this guide you can answer 15 short questions about accessibility, name the right element for each case, and say how you test.',
    ask: ['**Basics:** Whom does accessibility help? What is WCAG?', '**Names:** Where does the name of a button come from?', '**ARIA:** When do you need it, and when is it harmful?', '**Keyboard:** What happens to the focus in a dialog?', '**Testing:** What do automatic tools find, and what not?'],
    plain: 'Accessibility is asked in more and more interviews, often in passing: "How would someone use this without a mouse?" Anyone who has a precise answer stands out.',
    start: {
      know: 'You know semantic HTML, forms with labels, and the focus.',
      need: 'Most answers begin with the same sentence: "Take the right HTML element first." ARIA comes only where HTML has nothing suitable.'
    },
    words: [
      ['WCAG', 'Web Content Accessibility Guidelines: the international rules, with the levels A, AA and AAA.'], ['Accessible name', 'What a screen reader reads as the name of an element.'], ['Role', 'What an element is: button, link, checkbox.'], ['ARIA', 'Attributes that tell assistive technology about role, name and state. They change nothing about the behaviour.'], ['Focus trap', 'The Tab key stays within a dialog.'], ['Live region', 'An area whose changes are read out without moving the focus.'], ['Landmark', 'A named area of the page such as `main` or `nav`, to which you can jump.'], ['Roving tabindex', 'Only one element of a group can be reached with Tab. Arrow keys move within the group.']
    ],
    big: [
      { figure: 'three' },
      { table: { title: 'The 15 questions', head: ['Basics', 'ARIA and keyboard', 'Practice'], rows: [['1. Whom does it help?', '6. The first rule of ARIA', '11. Contrast and colour'], ['2. WCAG', '7. `div` with `onClick`', '12. Error messages'], ['3. Accessible name', '8. `tabindex`', '13. Changes without reloading'], ['4. Alt texts', '9. Dialog', '14. Motion and zoom'], ['5. Headings, landmarks', '10. Menu, tabs, combobox', '15. How do you test?']] } }
    ],
    lesson: [
      { title: 'Basics: questions 1 and 2', body: [
        { think: { q: '1. Whom does accessibility help?', a: 'People who cannot see, hear or use a mouse, permanently or for a time: blind people, someone with a broken arm, someone in bright sunlight. About one in six people lives with a significant disability. It also helps search engines and everybody who likes to use the keyboard.' } },
        { word: ['WCAG', 'Version 2.2 is the current one. Most laws ask for level AA. The four principles: perceivable, operable, understandable, robust.'] },
        { think: { q: '2. What is WCAG, and which level do you aim for?', a: 'The rules of the W3C with testable criteria. I aim for AA of version 2.2, because contracts and laws such as the European Accessibility Act are based on this level. AAA is not intended as a goal for whole sites.' } }
      ] },
      { title: 'Names and structure: questions 3 to 5', body: [
        { word: ['Accessible name', 'For a button it is its text. For a field it is its `label`. `aria-label` replaces both.'] },
        { word: ['Role', '`<button>` has the role button by itself, `<a href>` the role link.'] },
        { play: { id: 'name', title: 'Try it: which name is read out?', task: 'Give the last button a name. What is better: `aria-label` or visible text?', js: '// a strongly simplified form of the real calculation\nfunction accessibleName(el, byId = {}) {\n  if (el.labelledby) return el.labelledby.split(\' \').map(id => byId[id]).join(\' \');\n  if (el.label) return el.label;                 // aria-label\n  if (el.htmlLabel) return el.htmlLabel;         // <label for>\n  if (el.text) return el.text;                   // content of a button or link\n  return el.title ?? \'(no name)\';\n}\nconsole.log(accessibleName({ text: \'Save\' }));\nconsole.log(accessibleName({ text: \'×\', label: \'Close\' }));\nconsole.log(accessibleName({ labelledby: \'a b\', text: \'Delete\' }, { a: \'Delete\', b: \'Blue bag\' }));\nconsole.log(accessibleName({ text: \'\' }));' } },
        { think: { q: '3. How does an icon button get its name?', a: 'Best through visible text. Otherwise with visually hidden text in the button or `aria-label="Close"`, and the icon itself gets `aria-hidden="true"`. `title` alone is not enough: it does not appear on touch screens and is read unreliably.' } },
        { think: { q: '4. What makes a good alt text?', a: 'It says what the picture does **here**. A product photo: "Blue leather bag with a long strap". A picture inside a link: the target. A decorative picture gets `alt=""`, which means "skip it". Leaving `alt` out is a mistake, because then many screen readers read the file name.' } },
        { word: ['Landmark', '`header`, `nav`, `main`, `footer`. Screen readers can list them.'] },
        { think: { q: '5. Why are headings important?', a: 'Many blind people do not read a page from the top. They jump from heading to heading. So: one `h1`, no level left out, and the level comes from the structure and not from the font size. Plus a "Skip to content" link as the first element.' } }
      ] },
      { title: 'ARIA: questions 6 and 7', body: [
        { word: ['ARIA', '`role`, `aria-expanded`, `aria-describedby` and so on. It is a promise to assistive technology that your code must keep.'] },
        { think: { q: '6. What is the first rule of ARIA?', a: 'Do not use ARIA if an HTML element does it already. `<button>` instead of `<div role="button">`. Wrong ARIA is worse than none, because it says something untrue. I use it for states such as `aria-expanded` and for patterns without an element, such as tabs.' } },
        { play: { id: 'div', title: 'Try it: a false button', height: 150, task: 'Use Tab, Enter and Space. What does the `div` lack? Write down everything you would have to add.', html: '<style>.b { display: inline-block; padding: 8px 14px; border: 1px solid; border-radius: 6px; margin: 4px; cursor: pointer; }</style>\n<div class="b" onclick="out.textContent = \'div was clicked\'">Save (div)</div>\n<button class="b" onclick="out.textContent = \'button was clicked\'">Save (button)</button>\n<p id="out" role="status">Nothing yet</p>' } },
        { think: { q: '7. What is wrong with `<div onClick>`?', a: 'No role, no focus, no reaction to Enter and Space, no `disabled`. To repair it, I would need `role`, `tabindex`, two key handlers and states. `<button>` has all of that. And for going to another page, I use a link and not a button.' } }
      ] },
      { title: 'Keyboard: questions 8 to 10', body: [
        { word: ['Roving tabindex', 'The active tab has `tabindex="0"`, all others -1.'] },
        { think: { q: '8. What do `tabindex` 0, -1 and 5 mean?', a: '0: reachable in the natural order. -1: not with Tab, but with `focus()` from a script, for example a heading after a change of page. Positive numbers change the order for the whole page, and I never use them. The order in the HTML should be right.' } },
        { word: ['Focus trap', 'With `showModal()`, the page behind the dialog becomes inert, so that nobody can reach it.'] },
        { think: { q: '9. What must happen to the focus in a modal dialog?', a: 'On opening, it goes into the dialog. While it is open, it does not leave it for the page behind. Escape closes it. On closing, it returns to the button that opened it. `<dialog>` with `showModal()` does nearly all of this. It also needs a name through `aria-labelledby`.' } },
        { think: { q: '10. How do keys work in tabs, menus and comboboxes?', a: 'One Tab press into the group, one out, and arrow keys within. In tabs the focus moves with roving tabindex. In a combobox the focus stays in the text field, and `aria-activedescendant` points to the marked option. I look up the exact keys in the ARIA Authoring Practices.' } }
      ] },
      { title: 'Practice: questions 11 to 15', body: [
        { think: { q: '11. Which contrast is needed, and what about colour?', a: 'Text 4.5 to 1, large text and controls 3 to 1. Colour must never be the only sign: an error also gets text or an icon, and a link within a text gets an underline. I check it with the colour picker in the DevTools.' } },
        { think: { q: '12. How do you build an accessible error message?', a: 'The text stands beside the field and is connected with `aria-describedby`. The field gets `aria-invalid="true"`. After sending, the focus goes to the first wrong field. The text says how to repair it: "Enter a date after today", not "Invalid".' } },
        { word: ['Live region', '`role="status"` waits politely, `role="alert"` interrupts. It must already be in the page before the text arrives.'] },
        { think: { q: '13. A search shows "12 results" without reloading. How does a blind person notice it?', a: 'Through a live region: an element with `role="status"` that is always there and gets the new text. After changing pages in an SPA, I also set `document.title` and move the focus to the heading, because otherwise nothing is announced.' } },
        { think: { q: '14. What about motion and zoom?', a: 'I respect `prefers-reduced-motion`, and nothing flashes more than three times per second. At a zoom of 400 per cent, the content must still work without scrolling sideways. So `rem` instead of `px` for text, and never `user-scalable=no`. Targets are at least 24 by 24 pixels.' } },
        { think: { q: '15. How do you test accessibility?', a: 'Automatically with axe in the tests and in the pipeline: that finds roughly a third to a half of the problems. Then by hand: only the keyboard, 200 per cent zoom, and a screen reader such as NVDA or VoiceOver for the main paths. Best of all with people who use such tools every day.' } }
      ] }
    ],
    deeper: [
      { title: 'Browse mode and focus mode', body: [
        'Screen readers have two modes. For reading, the arrow keys move through the text. In a form or a widget, the keys go to the page. A wrong role can switch into the second mode, and suddenly people can no longer read. This is one reason why `role="application"` is nearly always a mistake.'
      ] },
      { title: 'Hiding in four ways', body: [
        '`display: none` and `hidden`: gone for everybody. `aria-hidden="true"`: visible, but not read out, and never on something that can have the focus. "Visually hidden" with CSS: read out, but not visible. `inert`: visible, but neither usable nor read out.'
      ] },
      { title: 'Disabled buttons', body: [
        'A button with `disabled` cannot get the focus, so a screen reader may not find it, and nobody learns why it does not work. Often it is better to leave it active and show what is missing after the click. While something is being sent, `aria-disabled` keeps the focus.'
      ] },
      { title: 'Accessible names and voice control', body: [
        'People who control their computer by voice say what they see: "Click Save". If the `aria-label` is "Store document", nothing happens. So the visible text must be part of the accessible name.'
      ] }
    ],
    walk: [
      'A typical task: "Make this accessible." Before, and after:',
      { code: { label: 'before', lang: 'html', src: '<div class="field">Email <input class="err"></div>\n<div class="btn" onclick="send()"><img src="send.svg"></div>\n<div class="msg red"></div>' } },
      { code: { label: 'after', lang: 'html', src: '<label for="email">Email</label>\n<input id="email" type="email" autocomplete="email"\n       aria-invalid="true" aria-describedby="email-error">\n<p id="email-error">Enter an address with an @.</p>\n\n<button type="submit"><img src="send.svg" alt=""> Send</button>\n<p role="status"></p>', notes: ['**The label** gives the field a name and makes the text clickable.', '**`aria-describedby`** reads the error together with the field.', '**`alt=""`**: the text "Send" says it already.', '**`role="status"`** is in the page from the beginning and is filled later.', '**Of 5 improvements, only 3 are ARIA.** The rest is normal HTML.'] } }
    ],
    mistakes: [
      { wrong: '`<div role="button">`', right: '`<button>`' },
      { wrong: '`outline: none` without a replacement.', right: 'A clearly visible `:focus-visible`.' },
      { wrong: '"Lighthouse says 100, so it is accessible."', right: 'Tools find only a part. Test with the keyboard and a screen reader.' },
      { wrong: 'A placeholder instead of a label.', right: 'A visible label. The placeholder disappears while typing.' }
    ],
    say: [
      'I start with semantic HTML, because native elements bring role, name, state and keyboard support. ARIA only fills the gaps, and wrong ARIA is worse than none.',
      'For a modal, focus moves in, stays in, and returns to the trigger. Escape closes it, and it has an accessible name.',
      'Dynamic changes go into a live region, and after a route change I move the focus and update the title.',
      'I test with axe in CI, then manually with the keyboard, zoom and a screen reader, and I aim for WCAG 2.2 level AA.'
    ],
    follow: [
      ['How do you convince a team that has no time?', 'With shared components: anyone who uses our dialog and our field gets it for free. Then a check in the pipeline, and one main path tested by hand per release. Repairing it later costs far more.'],
      ['What do you do with a designer whose grey is too light?', 'I show the measured value and two alternatives that nearly look the same. 4.5 to 1 is a rule and not a matter of taste.'],
      ['How do you make a drag and drop board accessible?', 'Buttons or a menu "Move to …" do the same without a mouse. WCAG 2.2 demands an alternative to dragging. A live region says where the card is now.'],
      ['Which screen reader do you test with?', 'NVDA with Firefox or Chrome on Windows, and VoiceOver with Safari on the Mac and on the iPhone. If I have time for only one, I ask which one our users have.']
    ],
    quiz: [
      ['What is the first rule of ARIA?', 'Do not use it if an HTML element does the job.'],
      ['Which contrast does normal text need for AA?', '4.5 to 1.'],
      ['What does `alt=""` mean?', 'The picture is decoration and is skipped.'],
      ['Where does the focus go after closing a dialog?', 'Back to the button that opened it.'],
      ['Which `tabindex` values are fine?', '0 and -1.'],
      ['Which role announces "12 results" politely?', '`status`']
    ],
    takeaways: [
      'The right element first.',
      'Name, role, state.',
      'Everything works with the keyboard.',
      'Announce changes.',
      'Tools and then yourself.'
    ],
    figures: [
      { id: 'three', viewBox: '0 0 360 130', title: 'What a screen reader needs from every control', desc: 'Name, role, state, for example Notifications, switch, on.', caption: '"Notifications, switch, on." If one of the three is missing, people have to guess.',
        svg: `${B(4, 24, 110, 60, 'f-green', 'name', 'Notifications')}${B(125, 24, 110, 60, 'f-blue', 'role', 'switch')}${B(246, 24, 110, 60, 'f-yellow', 'state', 'on')}${T(180, 112, 'native elements bring role and state', 'd-dim d-small d-mid')}` }
    ],
    steppers: [
      { id: 'dialog', viewBox: '0 0 360 150', title: 'The focus and a dialog', desc: 'Focus on button, into dialog, tab circles, escape returns.',
        svg: frames([[0, 'The focus is on "Delete". The person presses Enter.'], [1, 'The dialog opens, and the focus moves into it, here onto "Cancel".'], [2, 'Tab goes to the next button in the dialog. The page behind cannot be reached.'], [3, 'Escape closes the dialog, and the focus is on "Delete" again. Nobody loses their place.']].map(([n, t]) => [t, `${B(20, 96, 100, 40, n === 0 || n === 3 ? 'f-yellow' : 'f-grey', 'Delete')}${n === 1 || n === 2 ? `<rect class="d-box" fill="none" x="150" y="10" width="200" height="90" rx="10"/>${T(250, 34, 'Delete the bag?', 'd-bold d-mid')}${B(162, 48, 84, 38, n === 1 ? 'f-yellow' : 'f-grey', 'Cancel')}${B(254, 48, 84, 38, n === 2 ? 'f-yellow' : 'f-grey', 'Delete')}` : ''}`])) }
    ],
    after: [{ stepper: 'dialog' }],
    demos: [],
    prereqs: [['accessibility-basics', 'names, roles and focus'], ['semantic-html-landmarks', 'elements with a meaning'], ['keyboard-navigation-focus', 'the focus'], ['accessible-modal-dialog-element', '`<dialog>`'], ['accessibility-testing-ci-axe', 'automatic checks']],
    related: ['semantic-html-landmarks', 'keyboard-navigation-focus', 'accessible-modal-component', 'accessibility-testing-ci-axe', 'html-css-browser-rapid-fire'],
    staff: ['Speak about a process: components, checks, an audit, and people responsible.', 'Know the law of your market, at least by name.', 'Say which problem you would repair first: the one that blocks a main path.'],
    sources: [
      ['W3C: WCAG 2.2', 'https://www.w3.org/TR/WCAG22/'],
      ['W3C: ARIA Authoring Practices Guide', 'https://www.w3.org/WAI/ARIA/apg/'],
      ['W3C: Using ARIA', 'https://www.w3.org/TR/using-aria/'],
      ['MDN: ARIA live regions', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions']
    ],
    portal: { good: ['Native elements first: they bring role, state and keyboard. Every control needs a name, a role and a state; wrong ARIA is worse than none. `tabindex` only 0 or -1. Contrast 4.5 to 1.', 'Dialog: focus in, stays, Escape, back to the trigger. Errors with `aria-invalid` and `aria-describedby`, changes through `role="status"`. Test with axe, then keyboard, zoom and a screen reader. Goal: WCAG 2.2 AA.'], code: { lang: 'html', tags: ['accessibility', 'revision'], src: '<button aria-label="Close"><svg aria-hidden="true">…</svg></button>\n\n<button aria-expanded="false" aria-controls="menu">Menu</button>\n\n<label for="mail">Email</label>\n<input id="mail" aria-invalid="true" aria-describedby="mail-error">\n<p id="mail-error">Enter an address with an @.</p>\n\n<p role="status"></p>                       <!-- there from the start, filled later -->\n\n<dialog aria-labelledby="title"><h2 id="title">Delete the bag?</h2>…</dialog>' } }
  });
})();
