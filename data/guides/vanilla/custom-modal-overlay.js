(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the page, the first dialog, the second dialog. State: [fill, line, second line].
  const fr = (key, page, one, two, note, k = 'd-dim') => `${T(12, 22, key, 'd-bold')}${[['the page', page], ['first dialog', one], ['second dialog', two]].map(([n, v], i) => { const x = 12 + i * 236; return `${T(x + 112, 48, n, 'd-dim d-mid')}${v ? B(x, 58, 224, 74, v[0], [v[1], 'd-bold'], [v[2], S]) : `<rect class="f-none d-dash" x="${x}" y="58" width="224" height="74" rx="6"/>${T(x + 112, 100, 'not there', 'd-faint d-small d-mid')}`}`; }).join('')}${T(360, 164, note, k + ' d-mid')}`;

  registerGuide('custom-modal-overlay', {
    schema: 2,
    id: 'custom-modal-overlay', track: 'vanilla', order: 7, level: 'Medium',
    title: 'Custom Modal Overlay (native DOM, accessible)',
    concepts: ['dom', 'accessibility', 'focus', 'events'],
    verified: '2026-12-25',
    goal: 'Ilse brings a jigsaw puzzle back to the puzzle library. Before it goes on the shelf, the page asks one question on top of everything else: are all the pieces there? A dimmed page and a white box are made in five minutes. The rest is what interviewers look at: where the focus goes, what Escape does, and what is left behind. By the end of this guide you will be able to say when `<dialog>` is enough, build the same thing by hand with a promise for the answer, and prove both with a real keyboard.',
    question: ['Custom Modal Overlay (native DOM, accessible).'],
    ask: [
      'Build an accessible **modal** with the native DOM, without a library.',
      'What does **`<dialog>`** with `showModal()` give you, and what does it leave to you?',
      'How do you keep **Tab** inside, and where does the **focus** go afterwards?',
      'How do you close on a click outside, but **not** when somebody drags out of a text field?'
    ],
    plain: 'A small window asks something, and until it is answered, the page behind it rests. How do you build this so that it works with a mouse, with a keyboard and with a screen reader, and leaves no trace?',
    expects: [
      'That you **begin with `<dialog>`** and can say what it does for you.',
      'That the page behind is really **inert**, and not only dimmed.',
      'That focus goes in, stays in, and comes **back**, also if the opener has gone.',
      'That Escape and a click outside do not **throw away** what somebody has typed.',
      'That after closing **nothing remains**: no listener, no `inert`, no scroll lock.'
    ],
    words: [
      ['Modal', 'A window that must be answered or closed before you can use the rest of the page.'],
      ['Backdrop', 'The dimmed area between the page and the window.'],
      ['`<dialog>`', 'The HTML element for such windows. `showModal()` opens it as a modal.'],
      ['Top layer', 'A place of the browser above the whole page. No `z-index` reaches it.'],
      ['`inert`', 'An attribute. The element and everything in it cannot be clicked, focused or read by a screen reader.'],
      ['`aria-modal`', 'Tells assistive technology that only this window counts now. It changes no behaviour.'],
      ['Accessible name', 'What a screen reader calls an element. For a dialog it is usually the heading.'],
      ['Opener', 'The button that opened the window.'],
      ['Tab stop', 'An element that you reach with the Tab key.'],
      ['Focus return', 'Putting the focus back to the opener when the window closes.'],
      ['Scroll lock', 'The page behind does not move while the window is open.'],
      ['Stack', 'The list of open windows. The last one is on top.'],
      ['`closedby`', 'An attribute of `<dialog>`: which actions of the user may close it.'],
      ['APG', 'The ARIA Authoring Practices Guide of the W3C. It describes keys and roles for common widgets.']
    ],
    prereqs: [['accessibility-basics', 'focus, names, and a first native dialog'], ['js-dom-events', 'targets, bubbling and `preventDefault`'], ['event-delegation-helper', 'one listener for a whole list']],
    analogy: {
      title: 'the card on the counter',
      paras: [
        'At the counter, a volunteer puts a card in front of Ilse: "Are all the pieces there?" As long as the card lies there, nothing else happens. The shelves are behind a cord, and the next visitor waits. When Ilse has answered, the card is taken away, the cord is opened, and Ilse stands at exactly the same place as before.',
        'A bad modal forgets one of these things. The card is there, but the cord is missing, so somebody walks past it to the shelves (Tab goes into the page behind). Or the card is gone and the cord still hangs there (the page no longer scrolls). Or Ilse is suddenly standing outside the front door and has to queue again (the focus has jumped to the top of the page). **Clearing it away** is the real work.'
      ]
    },
    figures: [
      {
        id: 'gives', viewBox: '0 0 720 300', title: 'What showModal() does, and what is left for you',
        desc: 'Two columns. Left, done by the browser: above everything in the top layer; page behind is inert, also for elements added later; focus goes into the dialog; Escape closes it; focus returns to the opener; the backdrop as a pseudo element; role dialog and modal. Right, still your job: a name through aria-labelledby; closing on a click outside, with closedby any; stop the page from scrolling; ask before a note is lost; a place for the focus if the opener has gone; an answer as a promise; the test with a keyboard.',
        caption: 'The left column is the hard part, and it is **free**. That is why `<dialog>` is the first answer.',
        svg: `${T(182, 22, 'the browser does it', 'd-good d-bold d-mid')}${T(538, 22, 'still your job', 'd-warn d-bold d-mid')}${[['above everything: top layer', 'a name: aria-labelledby'], ['page behind inert, also new elements', 'click outside: closedby=any'], ['focus goes into the dialog', 'the page still scrolls: lock it'], ['Escape closes it', 'ask before a note is lost'], ['focus returns to the opener', 'the opener has gone: another place'], ['::backdrop', 'the answer as a promise'], ['role dialog, and modal', 'test it with a real keyboard']].map(([a, b], i) => `${B(12, 34 + i * 38, 340, 31, 'f-green', [a, 'd-text'])}${B(368, 34 + i * 38, 340, 31, 'f-yellow', [b, 'd-text'])}`).join('')}`
      },
      {
        id: 'layers', viewBox: '0 0 720 266', title: 'Who may be used?',
        desc: 'A table of the four children of body in two situations. With one dialog open: header inert, main inert, first dialog usable, second dialog not there. With two dialogs open: header inert, main inert, first dialog inert, second dialog usable.',
        caption: 'Only the **topmost** window is alive. When it closes, exactly the ones that it switched off come back.',
        svg: `${T(12, 24, 'children of body', 'd-dim')}${T(330, 24, 'one dialog open', 'd-dim d-mid')}${T(586, 24, 'two dialogs open', 'd-dim d-mid')}${[['header', 'inert', 'inert'], ['main', 'inert', 'inert'], ['first dialog', 'usable', 'inert'], ['second dialog', 'not there', 'usable']].map(([n, a, b], i) => { const y = 38 + i * 56, k = v => v === 'usable' ? 'f-green' : v === 'inert' ? 'f-grey' : 'f-none', t = v => v === 'usable' ? 'd-bold' : v === 'inert' ? 'd-dim' : 'd-faint'; return `${T(12, y + 28, n, 'd-bold')}${B(210, y, 240, 44, k(a), [a, t(a)])}${B(466, y, 240, 44, k(b), [b, t(b)])}`; }).join('')}`
      },
      {
        id: 'ring', viewBox: '0 0 720 208', title: 'Tab goes round',
        desc: 'Three Tab stops in a row: the note field, Cancel, and Give it back. Between them the browser moves the focus itself. From the last one, Tab goes back to the first one, and from the first one, Shift and Tab goes to the last one. Only these two moves are done by our code.',
        caption: 'Grey moves belong to the browser. Our code does only the **two green ones**, at the ends.',
        svg: `${[['the note', 'f-blue'], ['Cancel', 'f-blue'], ['Give it back', 'f-blue']].map(([t, k], i) => B(60 + i * 220, 78, 160, 48, k, [t, 'd-bold'])).join('')}${A('M220 102 H272')}${A('M440 102 H492')}
          ${A('M580 78 V40 H140 V70', '-good')}${T(360, 30, 'Tab on the last one', 'd-good d-mid')}${A('M140 126 V166 H580 V134', '-good')}${T(360, 186, 'Shift + Tab on the first one', 'd-good d-mid')}`
      },
      {
        id: 'drag', viewBox: '0 0 720 232', title: 'Pressed inside, released outside',
        desc: 'Left, a picture: a dimmed backdrop with a white box in it. Somebody presses the mouse in the text field, pulls to the left to select the text, and lets go on the backdrop. Right, the three events. Pointerdown has the note as its target. Pointerup has the backdrop. Click has the backdrop as well, because it goes to the nearest common parent of the two.',
        caption: 'The `click` alone looks like a click on the backdrop. Only **press and release together** tell the truth.',
        svg: `${B(12, 14, 316, 200, 'f-grey')}${T(26, 36, 'backdrop', 'd-dim d-small')}${B(120, 54, 190, 124, 'f-blue')}${T(215, 78, 'Is it complete?', 'd-bold d-mid')}${B(134, 90, 162, 50, 'f-none')}${T(146, 109, 'two pieces of sky', 'd-small d-text')}
          ${A('M274 126 H58', '-bad')}<circle class="f-yellow" cx="274" cy="126" r="6"/>${T(272, 160, 'press', 'd-warn d-small d-mid')}${T(66, 148, 'release', 'd-bad d-small d-mid')}
          ${[['pointerdown', 'the note', 'f-blue'], ['pointerup', 'the backdrop', 'f-grey'], ['click', 'the backdrop', 'f-red']].map(([a, b, k], i) => `${T(356, 62 + i * 56, a, M)}${A(`M456 ${57 + i * 56} H490`)}${B(498, 36 + i * 56, 210, 42, k, [b, 'd-text'])}`).join('')}${T(708, 212, 'the common parent of note and backdrop', 'd-bad d-small d-end')}`
      },
      {
        id: 'close', viewBox: '0 0 720 228', title: 'Clearing away, in the right order',
        desc: 'Six steps in a row: take the dialog off the stack, abort all listeners, remove the box, switch inert off, release the scroll lock, give the focus back; and then the promise gets the answer. Below, the wrong order: focus before inert is switched off. Focus on an inert element does nothing, so the focus stays on body.',
        caption: '`focus()` on an inert element does nothing and says nothing. So **first** `inert`, **then** the focus.',
        svg: `${[['off the', 'stack'], ['listeners', 'aborted'], ['box', 'removed'], ['inert', 'off'], ['scroll', 'free'], ['focus', 'back']].map(([a, b], i) => `${B(12 + i * 119, 34, 101, 56, i === 3 || i === 5 ? 'f-green' : 'f-blue', [a, 'd-bold'], [b, 'd-text'])}${T(62 + i * 119, 24, String(i + 1), 'd-dim d-small d-mid')}${i < 5 ? A(`M${113 + i * 119} 62 H${124 + i * 119}`) : ''}`).join('')}${T(708, 116, 'then: resolve(answer)', 'd-mono d-good d-end')}
          ${L('M12 134 H708', 'd-line d-dash')}${T(12, 160, 'the wrong way round', 'd-bad d-bold')}${B(12, 172, 200, 44, 'f-red', ['opener.focus()', M])}${A('M212 194 H236', '-bad')}${B(244, 172, 230, 44, 'f-red', ['still inert: nothing happens', 'd-small'])}${A('M474 194 H498', '-bad')}${B(506, 172, 202, 44, 'f-red', ['focus is on body', 'd-text'])}`
      }
    ],
    steppers: [{
      id: 'visit', viewBox: '0 0 720 180', title: 'Ilse gives Harbour at Dawn back',
      desc: 'Seven frames with three areas: the page, the first dialog and the second dialog. Enter on the button opens the first dialog, and the page becomes inert. Ilse types a note and presses Escape. A second dialog asks whether to throw the note away, and the first one becomes inert. Escape closes only the second one, and the focus is back in the note. Ilse gives the puzzle back, the first dialog closes, and the page is alive again. The row and its button disappear, so the focus goes to the heading of the list.',
      svg: `<g class="step-frame" data-caption="Step 1: the focus is on the button Give back Harbour at Dawn. Ilse presses Enter.">${fr('Enter', ['f-yellow', 'button has the focus', '3 puzzles in the list'], null, null, 'no dialog is open')}</g>
        <g class="step-frame" data-caption="Step 2: the first dialog is on the page. Everything else has become inert, the scrolling is locked, and the focus has moved into the note.">${fr('the dialog opens', ['f-grey', 'inert', 'cannot scroll'], ['f-yellow', 'note has the focus', 'Is Harbour at Dawn complete?'], null, 'one dialog in the stack')}</g>
        <g class="step-frame" data-caption="Step 3: Ilse types a note and presses Escape by mistake. The dialog does not close at once. It asks mayClose first, and there is text in the field.">${fr('Escape', ['f-grey', 'inert', 'cannot scroll'], ['f-yellow', 'two pieces of sky', 'mayClose() is asked'], null, 'closing now would lose the note', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: a second dialog lies on top. Now the first one is inert as well. The focus is on Keep writing, the choice that destroys nothing.">${fr('a second question', ['f-grey', 'inert', 'cannot scroll'], ['f-grey', 'inert', 'two pieces of sky'], ['f-yellow', 'Keep writing', 'Throw your note away?'], 'two dialogs in the stack')}</g>
        <g class="step-frame" data-caption="Step 5: Escape again. Only the topmost dialog hears it. It closes, the first one is alive again, and the focus is back in the note, with all its text.">${fr('Escape', ['f-grey', 'inert', 'cannot scroll'], ['f-yellow', 'note has the focus', 'two pieces of sky'], null, 'one key press closes one dialog', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: Tab, Tab, Enter on Give it back. The dialog clears itself away and puts the focus back on the button. Then the promise is fulfilled with the note.">${fr('Enter on Give it back', ['f-yellow', 'button has the focus', 'alive, can scroll'], null, null, '{ missing: "two pieces of sky" }', 'd-mono')}</g>
        <g class="step-frame" data-caption="Step 7: the code of the page removes the row, and the button goes with it. The focus would fall to body. So the page puts it on the heading of the list, and a status line says what has happened.">${fr('the row disappears', ['f-yellow', 'heading has the focus', '2 puzzles in the list'], null, null, 'whoever removes the opener also moves the focus', 'd-good')}</g>`
    }],
    bigPicture: [
      'A modal is a promise in both senses. The page promises the user: "Answer this, and then everything is as before." And the code gets a `Promise` with the answer.',
      { figure: 'gives' },
      'So the first sentence in the interview is: "In a real project I take `<dialog>` with `showModal()`." The second is: "I can build it by hand, and then I have to do the left column myself." This guide does both. The React component is the subject of "Accessible Modal Dialog (focus trap, inert background, stacking)".'
    ],
    stepsIntro: ['The page of the library Corner Piece shows three puzzles to give back: Harbour at Dawn, Forty Owls and Night Train. Each row has a button. What is said here about keys, focus and scrolling was tried in Chrome 159, with real key presses and a real mouse.'],
    steps: [
      {
        title: 'know what `<dialog>` does, and where it stops',
        body: [
          'With `showModal()` the browser puts the element into the **top layer**. A header with `z-index: 9999` stays below it, and a parent with `overflow: hidden` cannot cut it off. The rest of the page is inert, and this includes elements that are added later.',
          'Three gaps remain. The page behind **still scrolls**: with the wheel over the backdrop, it moved by 200 pixels in the test. A click outside does **nothing**, unless you write `closedby="any"`. And if the opener is removed while the dialog is open, the focus ends on `body`.',
          'You may listen to the event `cancel` and prevent it, for example to ask about an unsaved note. But a page cannot lock anybody in. In Chrome 159, Escape could be prevented twice, and the third press closed the dialog.',
          { callout: { kind: 'version', paras: ['`<dialog>` has worked in all big browsers since March 2022, `inert` since April 2023. `closedby` is new: Chrome 134 (March 2025), Firefox 141 (July 2025) and Safari 27.3 since 14 December 2026. For older versions you need the few lines from step 5.'] } }
        ]
      },
      {
        title: 'give the box a role, a name and a place',
        body: [
          'Now by hand. The box needs `role="dialog"`, `aria-modal="true"` and a **name**. The name comes from the visible heading through `aria-labelledby`. Each dialog gets its own `id`.',
          'The place matters as well. We append the backdrop as the **last child of `body`**. Inside the row of the puzzle, a parent with `transform` or `overflow` could move it or cut it off, and it would be in the part of the page that we are about to switch off.',
          { figure: 'layers' },
          'Then every other child of `body` becomes `inert`. The code remembers **which ones it changed**, because something may have been inert before.',
          { callout: { kind: 'warn', paras: ['`aria-modal="true"` alone is only a statement. Tab and mouse still reach the page behind. The APG says: use it only if the page really prevents this and also covers the rest visibly.'] } }
        ]
      },
      {
        title: 'choose the first focus on purpose',
        body: [
          'The focus must go into the dialog. Otherwise somebody with a keyboard is still standing in the page behind, and a screen reader announces nothing. The usual target is the first control, and for our note that is right.',
          'It is not always right. If the question is "Throw your note away?", the focus belongs on the button that does the least damage. If the dialog holds a long text, the first control may be far down, and the beginning scrolls out of sight. Then focus the heading, with `tabindex="-1"`.',
          'So the code looks for `[data-first]`, then for the first Tab stop, and then takes the box itself. The box has `tabindex="-1"`: it can receive focus from code, but it is no Tab stop. This is for our `<div>` only. On a `<dialog>`, MDN says that `tabindex` must not be used. There you mark an element with `autofocus`.'
        ]
      },
      {
        title: 'let Tab go round, in both directions',
        body: [
          { figure: 'ring' },
          'The page is inert, so Tab cannot reach it. Why then a key handler? After the last button, the browser goes to its own bar with the address, and then back. A native `<dialog>` does the same. The APG wants Tab to go from the last element to the first, so we add it.',
          'The list of Tab stops is made **anew for each key press**. A button may have been switched off a second ago. And if the focused element has disappeared, the next Tab brings the focus back into the box. For this the listener has to sit on `document`: a key press on `body` never passes through the box.',
          { table: { title: 'Compared with the APG pattern, point by point', head: ['APG', 'Our version', '`<dialog>` in Chrome 159'], rows: [['Focus moves into the dialog', 'yes', 'yes, or to `autofocus`'], ['Tab: next one, last to first', 'yes', 'passes through the bar of the browser'], ['Shift + Tab: the same backwards', 'yes', 'passes through the bar of the browser'], ['Escape closes', 'yes, asks if there is a note', 'yes'], ['Focus back to the opener', 'yes', 'yes'], ['Opener gone: a logical place', 'yes, `fallback`', 'your job'], ['A visible button that closes', 'Cancel', 'your job'], ['Role, modal, name', 'yes', 'the name is your job'], ['`aria-describedby`, optional', 'left out, the content is a form', 'your job']], note: 'One known gap of our version is explained in the section "Going deeper".' } }
        ]
      },
      {
        title: 'close it without an accident',
        body: [
          'There are three ways out: a button, Escape, and a click on the backdrop. The last two can happen **by mistake**, so both go through `dismiss()`, which asks `mayClose` first.',
          { figure: 'drag' },
          'The click outside has a trap. Somebody selects the text in the note, pulls the mouse to the left and lets go on the backdrop. The browser sends the `click` to the nearest **common parent**, and this is the backdrop. A check for `event.target === backdrop` closes the dialog, and the text is gone. Pressed outside and released inside gives the same `click`. So we remember where the pointer was pressed **and** where it was released. `closedby="any"` follows the same rule.',
          'If there is a note, `mayClose` opens a second dialog. Now two listeners sit on `document`, but only the topmost dialog answers.',
          { stepper: 'visit' },
          'Two small checks are easy to forget. If the key is held down, `event.repeat` is true, and one long Escape should not close both dialogs. If `event.defaultPrevented` is true, somebody inside has already used the key, for example an open list of suggestions.'
        ]
      },
      {
        title: 'lock the scrolling without a jump',
        body: [
          '`overflow: hidden` on the root element stops the page, and the scroll position stays. But where scrollbars take up room, the bar disappears. In the test it was 15 pixels wide, and the text in the middle jumped by 7.5 pixels.',
          'The old remedy is a `padding-right` of the same width on `body`. That holds the text, but a header with `position: fixed` still jumped by the full 15 pixels. `scrollbar-gutter: stable` is better: the browser keeps the room free, and neither of them moved.',
          'Set it only if there **is** a scrollbar. On a short page it would create an empty strip, and with it the jump that you wanted to avoid. And lock only once: the second dialog finds the page already locked, and only the last one to close may open it again.'
        ]
      },
      {
        title: 'clear everything away, in the right order',
        body: [
          { figure: 'close' },
          'All listeners belong to one `AbortController`. A single `abort()` removes them. After opening and closing 200 times, `document` had no listener left.',
          'The focus is the last step but one. First the page has to be alive again. Then we try the opener, and if it has gone, the `fallback`. After each attempt the code checks `document.activeElement`, because `focus()` never reports a failure.',
          'The opener is better **passed in** than guessed. In Safari, a click on a button does not give it the focus, as MDN describes, and `document.activeElement` is then `body`.',
          'One case remains outside. Ilse gives the puzzle back, the dialog returns the focus correctly, and **then** the page removes the row with the button. The dialog cannot know this. Whoever removes the opener moves the focus.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Two minutes with the keyboard' },
      { ordered: ['Open it with Enter. Where is the focus?', 'Press Tab ten times, then Shift + Tab ten times. Does it leave the box?', 'Type something and press Escape. Is the text safe?', 'Select text with the mouse and let go outside. Is the dialog still there?', 'Close it. Is the focus on the opener, and does the page scroll again?', 'Finish the task so that the opener disappears. Where is the focus now?'] }
    ],
    staffIntro: 'A staff-level answer adds four points: which part of the code is the real wall, when a modal is the wrong idea, how movement fits in, and what a test can prove.',
    staffPoints: [
      { title: '`inert` is the wall, the key handler is a courtesy', body: [
        'A list of Tab stops written by hand is never complete. Media players, `iframe`s and elements with a shadow tree have rules of their own. A group of radio buttons is **one** stop for the browser, but several entries in our list. With such a group at the very end, Tab did not go round in the test. It went through the browser bar.',
        { callout: { kind: 'staff', paras: ['That is acceptable, because nothing behind the dialog can be reached. If the wall were the key handler, the same gap would open the whole page. So I check first that the background is inert, and I treat the ring as polish.'] } },
        'Our wall has a gap too. If another script adds an element to `body` while the dialog is open, it is not inert. With `<dialog>` it is.'
      ] },
      { title: 'Often no modal is needed', body: [
        'A modal interrupts. It is right if nothing can go on without the answer. For our question, a small form in the row would do as well.',
        'And before you ask "Are you sure?", think about an **undo**. People learn to confirm without reading. A line "Harbour at Dawn is back. Undo" often helps more.'
      ] },
      { title: 'Movement only for those who want it', body: [
        'The animation stands inside `@media (prefers-reduced-motion: no-preference)`. With the setting for less motion, no animation ran in the test. Closing has none at all.',
        'If you want one, do the clearing first. Give back focus and scrolling at once, make the leaving box inert, and remove it when the animation ends. Never let the answer wait for `animationend`: without an animation, this event does not come.'
      ] },
      { title: 'Test with real keys', body: [
        'A simulated DOM has no layout, and a made-up `keydown` event does not move the focus. So a test there checks your handler and not the behaviour. Use a real browser. Of four mistakes that were built into `modal.js` on purpose, the five tests below found three. The fourth, a `close` that may run twice, needs a test of its own.',
        'A tool such as axe finds a missing name, and it reported nothing for our dialog. But it cannot see that a note is lost, or tell you how the dialog **sounds**. For that you need a screen reader.'
      ] }
    ],
    walks: [
      { label: 'modal.js: the window, made by hand', lang: 'js', code: `// modal.js: one question on top of the page, and a promise for the answer
const stack = []; // the open dialogs, the topmost one last
let page = null; // what the page looked like before the first dialog
let count = 0;

function tabStops(box) {
  const all = box.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]');
  return [...all].filter(el =>
    el.tabIndex >= 0 && !el.matches(':disabled') && !el.closest('[inert]') && el.checkVisibility());
}

function lockScroll() {
  const root = document.documentElement;
  page = { overflow: root.style.overflow, gutter: root.style.scrollbarGutter };
  if (window.innerWidth > root.clientWidth) root.style.scrollbarGutter = 'stable';
  root.style.overflow = 'hidden';
}

function unlockScroll() {
  const root = document.documentElement;
  root.style.overflow = page.overflow;
  root.style.scrollbarGutter = page.gutter;
}

export function openModal({ title, fill, mayClose, opener = document.activeElement, fallback }) {
  return new Promise(resolve => {
    const listeners = new AbortController();
    const { signal } = listeners;

    const heading = document.createElement('h2');
    heading.id = \`modal-title-\${++count}\`;
    heading.textContent = title;
    const box = document.createElement('div');
    box.className = 'modal-box';
    box.tabIndex = -1;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', heading.id);
    box.append(heading);
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.append(box);

    const me = { close };
    let silenced = [];

    function close(answer = null) {
      if (!stack.includes(me)) return;
      while (stack.at(-1) !== me) stack.at(-1).close();
      stack.pop();
      listeners.abort();
      backdrop.remove();
      for (const el of silenced) el.inert = false; // first this, then the focus
      if (!stack.length) unlockScroll();
      for (const el of [opener, fallback?.()]) {
        if (!el?.isConnected || el === document.body) continue;
        el.focus();
        if (document.activeElement === el) break;
      }
      resolve(answer);
    }

    async function dismiss() {
      if (!mayClose || await mayClose()) close();
    }

    fill(box, close);

    document.addEventListener('keydown', event => {
      if (stack.at(-1) !== me || event.defaultPrevented || event.isComposing) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        if (!event.repeat) dismiss();
      } else if (event.key === 'Tab') {
        const here = document.activeElement;
        const stops = tabStops(box);
        const side = event.shiftKey
          ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING;
        const more = stops.some(el => here.compareDocumentPosition(el) & side);
        if (more && box.contains(here)) return; // the browser does it
        event.preventDefault();
        (event.shiftKey ? stops.at(-1) : stops[0])?.focus();
      }
    }, { signal });

    let pressed, released;
    backdrop.addEventListener('pointerdown', e => { pressed = e.target; }, { signal });
    backdrop.addEventListener('pointerup', e => { released = e.target; }, { signal });
    backdrop.addEventListener('click', () => {
      if (pressed === backdrop && released === backdrop) dismiss();
      pressed = released = null;
    }, { signal });

    if (!stack.length) lockScroll();
    silenced = [...document.body.children].filter(el => !el.inert);
    for (const el of silenced) el.inert = true;
    document.body.append(backdrop);
    stack.push(me);
    (box.querySelector('[data-first]') ?? tabStops(box)[0] ?? box).focus();
  });
}`,
        notes: [
          '`fill` is called before anything on the page changes. If it throws, the promise rejects, and the page is untouched.',
          '`silenced` holds only those children of `body` that were not inert before. For a second dialog, the first backdrop is among them.',
          'The first line of the key handler lets three cases go: this is not the topmost dialog, somebody has already used the key, or a character is being typed with an input method.',
          'For Tab, the code asks whether there is another stop on this side of the focus. If so, the browser does the move. Only at the ends does our code step in.',
          '`close` may be called twice, because the first line finds the dialog no longer in the stack. If a lower dialog is closed from code, the ones above it are closed first, without an answer.',
          '`close()` without a value means "cancelled" and gives `null`.'
        ] },
      { label: 'modal.css: dimmed, readable, calm', lang: 'css', code: `/* modal.css: the dimmed page, the box, and movement only for those who want it */
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgb(0 0 0 / 0.6);
}

.modal-box {
  box-sizing: border-box;
  width: min(100%, 420px);
  max-height: 100%;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 20px;
  border: 1px solid;
  border-radius: 8px;
  color: #111;
  background: #fff;
}

@media (prefers-reduced-motion: no-preference) {
  .modal-box { animation: modal-in 160ms ease-out; }
}

@keyframes modal-in {
  from { opacity: 0; transform: translateY(12px); }
}`,
        notes: [
          'The box may not become higher than the window. If the text is long, the box scrolls and not the page.',
          'The border looks unnecessary. It is there for people who use a forced colour scheme, where backgrounds are replaced and a border remains.',
          '`z-index` competes with all the others on the page. The top layer does not have this problem.'
        ] },
      { label: 'give-back.js: the question of the puzzle library', lang: 'js', code: `// give-back.js: a borrower brings a puzzle back
import { openModal } from './modal.js';

function el(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

const throwAway = () => openModal({
  title: 'Throw your note away?',
  fill(box, close) {
    box.append(
      el('button', { type: 'button', onclick: () => close(false) }, 'Keep writing'),
      el('button', { type: 'button', onclick: () => close(true) }, 'Throw it away'));
  }
});

export function askPieces(puzzle, opener) {
  const note = el('textarea', { rows: 3 });
  return openModal({
    title: \`Is \${puzzle} complete?\`,
    opener,
    fallback: () => document.querySelector('#loans-title'),
    mayClose: () => note.value.trim() === '' || throwAway(),
    fill(box, close) {
      box.append(
        el('label', {}, 'Which pieces are missing? Leave it empty if none are.', note),
        el('button', { type: 'button', onclick: () => close() }, 'Cancel'),
        el('button', { type: 'button', onclick: () => close({ missing: note.value.trim() }) }, 'Give it back'));
    }
  });
}

document.querySelector('#loans')?.addEventListener('click', async event => {
  const button = event.target.closest('button');
  if (!button) return;
  const row = button.closest('li');
  const answer = await askPieces(row.dataset.puzzle, button);
  if (!answer) return; // cancelled: the focus is already back on the button
  row.remove();
  document.querySelector('#loans-title').focus();
  document.querySelector('#status').textContent = answer.missing
    ? \`\${row.dataset.puzzle} is back, missing: \${answer.missing}\`
    : \`\${row.dataset.puzzle} is back and complete\`;
});`,
        notes: [
          '`mayClose` gives `true` for an empty note. Otherwise it gives the promise of the second dialog. Escape there means `null`, so "do not close".',
          'In `throwAway`, the harmless button comes first and gets the focus.',
          'The title is set with `textContent`. The name of a puzzle comes from data, and it must never become HTML.',
          'After `await` stands the part that only the page can know: the row disappears, the heading takes the focus (it has `tabindex="-1"`), and the status line speaks.'
        ] },
      { label: 'native-question.html: the same question with the native element', lang: 'html', code: `<!-- native-question.html: the same question with the native element -->
<dialog id="back" aria-labelledby="back-title">
  <form method="dialog">
    <h2 id="back-title"></h2>
    <label>Which pieces are missing? Leave it empty if none are.
      <textarea name="missing" rows="3"></textarea></label>
    <button value="cancel">Cancel</button>
    <button value="ok">Give it back</button>
  </form>
</dialog>

<style>
  dialog::backdrop { background: rgb(0 0 0 / 0.6); }
  :root:has(dialog:modal) { overflow: hidden; scrollbar-gutter: stable; }
</style>

<script type="module">
  const dialog = document.querySelector('#back');
  const form = dialog.querySelector('form');

  function askPieces(puzzle) {
    dialog.querySelector('h2').textContent = \`Is \${puzzle} complete?\`;
    form.reset();
    dialog.returnValue = ''; // Escape leaves the old value in place
    dialog.showModal();
    return new Promise(resolve => {
      dialog.addEventListener('close', () => {
        const yes = dialog.returnValue === 'ok';
        resolve(yes ? { missing: form.elements.missing.value.trim() } : null);
      }, { once: true });
    });
  }
</script>`,
        notes: [
          '`method="dialog"` closes the dialog and puts the `value` of the pressed button into `returnValue`. No click handler is needed.',
          '`returnValue` has to be emptied first. Escape does not change it, and yesterday\'s "ok" would count again.',
          'The scroll lock is one rule in CSS. It ends by itself when no modal dialog is open. If the page is too short to scroll, leave out `scrollbar-gutter`, or the text jumps by the same 7.5 pixels.',
          'For the question about the note, listen to `cancel`, prevent it, and open a second `<dialog>`.'
        ] },
      { label: 'modal.spec.js: a real keyboard and a real mouse', lang: 'js', code: `// modal.spec.js: a real keyboard and a real mouse
import { test, expect } from '@playwright/test';

const opener = page => page.getByRole('button', { name: 'Give back Harbour at Dawn' });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await opener(page).focus();
  await page.keyboard.press('Enter');
});

test('Tab goes round in both directions', async ({ page }) => {
  await expect(page.getByRole('textbox')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: 'Give it back' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('textbox')).toBeFocused();
});

test('Escape closes, and the page is as before', async ({ page }) => {
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(opener(page)).toBeFocused();
  await expect(page.locator('[inert]')).toHaveCount(0);
});

test('a drag out of the box does not close it', async ({ page }) => {
  const box = await page.getByRole('dialog').boundingBox();
  await page.mouse.move(box.x + 40, box.y + 40);
  await page.mouse.down();
  await page.mouse.move(5, 5);
  await page.mouse.up();
  await expect(page.getByRole('dialog')).toBeVisible();
});

test('Escape does not throw a note away', async ({ page }) => {
  await page.keyboard.type('two pieces of sky');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Keep writing' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('textbox')).toHaveValue('two pieces of sky');
  await expect(page.getByRole('textbox')).toBeFocused();
});

test('the row is gone, the focus is not lost', async ({ page }) => {
  await page.getByRole('button', { name: 'Give it back' }).click();
  await expect(opener(page)).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
});`,
        notes: [
          'The tests use roles and names, as a screen reader would. If the button loses its name, they fail.',
          'All five pass with Playwright 1.66.1 and Chrome 159. Without the line that switches `inert` off, three fail. With a check of the `click` alone, the drag test fails.',
          '`toBeFocused` asks where the focus really is.'
        ] }
    ],
    demos: [
      {
        title: 'The counter of the puzzle library',
        intro: 'This is the hand-made version, on this very page. Open it with the keyboard, type a note, press Escape. Then switch one of the three parts off and try again. The list under the buttons shows where the focus went.',
        markup: `<div class="demo-controls jm-switches" role="group" aria-label="Parts of the modal"><label class="jm-check"><input type="checkbox" class="jm-inert" checked> the page behind is inert</label><label class="jm-check"><input type="checkbox" class="jm-ring" checked> Tab goes round</label><label class="jm-check"><input type="checkbox" class="jm-return" checked> the focus comes back</label></div>
          <div class="demo-stage"><h4 class="jm-title" tabindex="-1">Puzzles to give back</h4><ul class="jm-list"></ul><button type="button" class="jm-reset">All three again</button><p>Focus: <span class="jm-log">nothing yet</span></p></div><p class="demo-readout jm-read" aria-live="polite"></p>`,
        css: '.jm-switches .jm-check{flex-direction:row;align-items:center}.jm-title{margin:0 0 .4em}.jm-list{list-style:none;padding:0;margin:0 0 8px}.jm-list li{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;min-height:44px}.jm-backdrop{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:16px;background:rgb(0 0 0/.6)}.jm-box{box-sizing:border-box;width:min(100%,420px);max-height:100%;overflow:auto;overscroll-behavior:contain;padding:18px 20px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:inherit}.jm-box h2{margin:0 0 .5em;font-size:1.2rem}.jm-box textarea{display:block;width:100%;box-sizing:border-box;margin:6px 0 12px;font:inherit}.jm-box button{margin:0 8px 0 0}@media (prefers-reduced-motion:no-preference){.jm-box{animation:jm-in .16s ease-out}}@keyframes jm-in{from{opacity:0;transform:translateY(12px)}}',
        js(root, G) {
          const $ = s => root.querySelector(s), puzzles = [['Harbour at Dawn', '1,000'], ['Forty Owls', '500'], ['Night Train', '750']], stack = []; let count = 0, trail = [], locked = null;
          const nameOf = el => !el || el === document.body ? 'outside the page' : stack.length && !el.closest('.jm-backdrop') ? 'the page behind!' : el.tagName === 'TEXTAREA' ? 'note' : (el.textContent || el.tagName).trim().slice(0, 30);
          const track = () => { const n = nameOf(document.activeElement); if (trail.at(-1) !== n) trail.push(n); G.put($('.jm-log'), trail.slice(-9).join(' > ')); };
          const stops = box => [...box.querySelectorAll('button, textarea')].filter(el => !el.matches(':disabled') && !el.closest('[inert]'));
          function open({ title, fill, mayClose, opener = document.activeElement, fallback }) {
            return new Promise(resolve => {
              const ac = new AbortController(), id = 'jm-title-' + (++count), box = G.el('div', { class: 'jm-box', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': id, tabindex: '-1' }, G.el('h2', { id }, title)), back = G.el('div', { class: 'jm-backdrop' }, box), me = { close }; let off = [], pressed, released;
              function close(answer = null) {
                if (!stack.includes(me)) return; while (stack.at(-1) !== me) stack.at(-1).close(); stack.pop(); ac.abort(); back.remove(); off.forEach(el => { el.inert = false; });
                if (!stack.length) { const r = document.documentElement; r.style.overflow = locked[0]; r.style.scrollbarGutter = locked[1]; }
                if ($('.jm-return').checked) for (const el of [opener, fallback && fallback()]) { if (!el || !el.isConnected) continue; el.focus({ preventScroll: true }); if (document.activeElement === el) break; }
                track(); resolve(answer);
              }
              const dismiss = async () => { if (!mayClose || await mayClose()) close(); };
              fill(box, close);
              document.addEventListener('keydown', e => {
                if (stack.at(-1) !== me || e.defaultPrevented || e.isComposing) return;
                if (e.key === 'Escape') { e.preventDefault(); if (!e.repeat) dismiss(); return; }
                if (e.key !== 'Tab' || !$('.jm-ring').checked) return; const list = stops(box), here = document.activeElement, side = e.shiftKey ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING;
                if (!box.contains(here) || !list.some(el => here.compareDocumentPosition(el) & side)) { e.preventDefault(); (e.shiftKey ? list.at(-1) : list[0]).focus(); }
              }, { signal: ac.signal });
              document.addEventListener('keyup', track, { signal: ac.signal });
              back.addEventListener('pointerdown', e => { pressed = e.target; }, { signal: ac.signal }); back.addEventListener('pointerup', e => { released = e.target; }, { signal: ac.signal });
              back.addEventListener('click', () => { if (pressed === back && released === back) dismiss(); pressed = released = null; }, { signal: ac.signal });
              if (!stack.length) { const r = document.documentElement; locked = [r.style.overflow, r.style.scrollbarGutter]; if (window.innerWidth > r.clientWidth) r.style.scrollbarGutter = 'stable'; r.style.overflow = 'hidden'; }
              if ($('.jm-inert').checked) { off = [...document.body.children].filter(el => !el.inert); off.forEach(el => { el.inert = true; }); }
              document.body.append(back); stack.push(me); (stops(box)[0] || box).focus(); track();
            });
          }
          const button = (text, onclick) => G.el('button', { type: 'button', onclick }, text);
          const throwAway = () => open({ title: 'Throw your note away?', fill: (box, close) => box.append(button('Keep writing', () => close(false)), button('Throw it away', () => close(true))) });
          async function give(name, opener) {
            const note = G.el('textarea', { rows: 3 }); trail = [];
            const answer = await open({ title: 'Is ' + name + ' complete?', opener, fallback: () => $('.jm-title'), mayClose: () => note.value.trim() === '' || throwAway(), fill: (box, close) => box.append(G.el('label', {}, 'Which pieces are missing? Leave it empty if none are.', note), button('Cancel', () => close()), button('Give it back', () => close({ missing: note.value.trim() }))) });
            const back = $('.jm-return').checked;
            if (!answer) { G.put($('.jm-read'), 'Cancelled, the answer is null. ' + (back ? 'The focus is back on the button.' : 'The focus was not given back: the next Tab starts from somewhere else.')); return; }
            opener.closest('li').remove(); if (back) $('.jm-title').focus({ preventScroll: true }); track();
            G.put($('.jm-read'), name + (answer.missing ? ' is back, missing: ' + answer.missing + '.' : ' is back and complete.') + (back ? ' The button has gone, so the focus is on the heading.' : ' The button has gone, and the focus with it.'));
          }
          function draw() { G.put($('.jm-list'), puzzles.map(([n, c]) => G.el('li', {}, G.el('span', {}, c + ' pieces'), G.el('button', { type: 'button', onclick: e => give(n, e.currentTarget) }, 'Give back ' + n)))); }
          $('.jm-reset').addEventListener('click', () => { draw(); G.put($('.jm-read'), 'Three puzzles are waiting.'); }); draw(); G.put($('.jm-read'), 'Three puzzles are waiting. Open one with Enter.');
        },
        read: 'Switch off "the page behind is inert" and "Tab goes round", and press Tab a few times: the list then says "the page behind!". With only one of the two switched off, Tab still does not reach it.'
      },
      {
        title: 'Three rules for a click outside',
        intro: 'Press, move and release with a mouse in the picture, or choose the two places and press "Play". Three rules judge the same movement. The third one is the one in our code.',
        markup: `<div class="demo-controls"><label>Press <select class="dr-press"><option value="note">in the note</option><option value="back">on the backdrop</option></select></label><label>Release <select class="dr-release"><option value="back">on the backdrop</option><option value="note">in the note</option></select></label><button type="button" class="dr-play">Play</button></div>
          <div class="demo-stage"><div class="dr-back"><div class="dr-box">two pieces of sky, one of the harbour wall</div></div><table><thead><tr><th scope="col">Rule</th><th scope="col">Closes?</th></tr></thead><tbody class="dr-rows"></tbody></table></div><p class="demo-readout dr-read" aria-live="polite"></p>`,
        css: '.dr-back{padding:34px 60px;background:rgb(0 0 0/.55);border-radius:8px;margin-bottom:10px}.dr-box{padding:16px;border-radius:8px;border:1px solid var(--line);background:var(--card)}.dr-rows .is-bad{color:#f87171;font-weight:700}:root[data-theme="light"] .dr-rows .is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), back = $('.dr-back'), rules = [['only the target of click', (p, r, c) => c === 'back'], ['the press was outside too', (p, r, c) => c === 'back' && p === 'back'], ['press and release outside', (p, r) => p === 'back' && r === 'back']]; let pressed = null, released = null;
          const where = el => el === back ? 'back' : 'note', words = { back: 'the backdrop', note: 'the note' };
          function judge(p, r, c) {
            const wanted = p === 'back' && r === 'back';
            G.put($('.dr-rows'), rules.map(([n, rule]) => { const yes = rule(p, r, c); return G.el('tr', {}, G.el('th', { scope: 'row' }, n), G.el('td', { class: yes !== wanted ? 'is-bad' : null }, (yes ? 'closes' : 'stays open') + (yes !== wanted ? ', the note is lost' : ''))); }));
            G.put($('.dr-read'), 'Pressed on ' + words[p] + ', released on ' + words[r] + '. The click arrives at ' + words[c] + '.');
          }
          back.addEventListener('pointerdown', e => { pressed = where(e.target); }); back.addEventListener('pointerup', e => { released = where(e.target); });
          back.addEventListener('click', e => { if (pressed && released) judge(pressed, released, where(e.target)); pressed = released = null; });
          const play = () => { const p = $('.dr-press').value, r = $('.dr-release').value; judge(p, r, p === r ? p : 'back'); };
          $('.dr-play').addEventListener('click', play); play();
        },
        read: 'The middle rule is a common repair. It is right for selecting text, and still wrong for the opposite direction: pressed outside, released in the note.'
      }
    ],
    mistakes: [
      { wrong: 'A dimmed background and a high `z-index` make a modal.', right: 'The page behind must be inert, the focus must move in, and Escape must work.' },
      { wrong: '`aria-modal="true"` keeps people inside the dialog.', right: 'It only informs assistive technology. Keyboard and mouse still reach the page. `inert` or `showModal()` stops them.' },
      { wrong: 'On `click`, I check that the target is the backdrop.', right: 'After pressing inside and releasing outside, the target is the backdrop as well. Check press and release.' },
      { wrong: 'I collect the first and the last button when the dialog opens.', right: 'Fields appear, and buttons get disabled. Make the list again for each Tab.' },
      { wrong: 'I call `opener.focus()` first, then I tidy up.', right: 'The opener is still inert, and `focus()` does nothing. First switch `inert` off, then set the focus.' },
      { wrong: '`<dialog>` does everything, so I have nothing to do.', right: 'It has no name, the page still scrolls, a click outside does nothing without `closedby`, and nobody asks about an unsaved note.' },
      { wrong: 'It works with my mouse, so it is finished.', right: 'Do the two minutes with the keyboard, add tests in a real browser, and listen to it once with a screen reader.' }
    ],
    say: [
      'In a project I use the dialog element with showModal. The browser puts it into the top layer, makes the rest inert, moves the focus in and back, and closes on Escape. I add a name, the scroll lock, closing on a click outside if it is wanted, and the question about unsaved text.',
      'If I build it by hand, I append a backdrop with a box at the end of body. The box gets role dialog, aria-modal and aria-labelledby. All other children of body become inert, and I remember which ones I changed. The focus goes to the first useful control. On Tab, I only handle the two ends of the list.',
      'Escape and the click outside go through one function that may ask first. For the click I check where the pointer was pressed and where it was released. With several dialogs, a stack decides that only the top one reacts.',
      'On closing I abort all listeners, remove the box, switch inert off, release the scrolling, and only then give the focus back, to the opener or to a sensible other place. The function returns a promise, and cancelling gives null. I test this in a real browser with real keys.'
    ],
    follow: [
      ['Why does cancelling give `null` and not a rejection?', 'Because nothing has failed. The user has given an answer, and the answer is "no". With a rejection, every caller would need `try` and `catch` for a normal case. The price is that callers must check for `null`.'],
      ['What if the user goes to another page of a single-page app while the dialog is open?', 'Then the dialog must close too, or a locked and inert page remains. I would give `openModal` a `signal`. When the route changes, the app aborts it, and the dialog closes with `null`.'],
      ['Could you use the Popover API instead?', 'For a menu or a hint, yes. A popover is also in the top layer and closes on a click outside. But it does not make the page inert, so it is not a modal. If the page has to wait for the answer, take `showModal()`.'],
      ['Would you allow closing by a click outside at all?', 'It depends on the content. For a picture or a hint it is comfortable. For a form it is a risk, and the gain is small, because there is a Cancel button and Escape. If I allow it, I ask about unsaved text.'],
      ['How do you put this into an old app with many different modals?', 'Not all at once. I would first build one `openModal` on top of `<dialog>` and use it for new code. Then I replace the old ones, the most used first, with one set of keyboard tests for all of them. For a while there are two styles.']
    ],
    quiz: [
      ['Ilse opens the dialog, and Tab goes to a link in the header. `aria-modal` is set. What is missing?', '`inert` on the rest of the page. `aria-modal` informs screen readers and does not stop the keyboard.'],
      ['Pressed on the backdrop, released in the note. Where does the `click` arrive, and should the dialog close?', 'At the backdrop, the common parent. It should stay open, because the release was inside.'],
      ['The dialog closes, and the focus is on `body`, although the code calls `opener.focus()`. Name two possible reasons.', 'The opener was still inert at that moment, or it has left the page or is disabled. `focus()` is silent in all these cases.'],
      ['Two dialogs are open, and Ilse presses Escape once. What must happen?', 'Only the upper one closes. The focus goes back to where it was in the lower one. A held key must not close the second one.'],
      ['You prevent `cancel` on a `<dialog>` for ever. Is Ilse locked in?', 'No. In Chrome 159 the third Escape closed it all the same. Use `cancel` to ask a question, and not to forbid leaving.'],
      ['After opening, the text in the middle moves a little to the right. Why?', 'The scrollbar has disappeared, and the page is wider. Reserve the room with `scrollbar-gutter: stable`, but only if there was a scrollbar.'],
      ['The question is "Delete 40 puzzles?". Which button gets the first focus?', 'Cancel, or whatever does the least damage. Somebody who presses Enter too quickly should lose nothing.']
    ],
    takeaways: [
      'Start with `<dialog>` and `showModal()`. Build by hand only to learn, or if you must.',
      'You still add a name, a scroll lock, `closedby`, and a question before typed text is lost.',
      '`inert` keeps people out of the page. The Tab handler only connects the two ends.',
      'Choose the first focus on purpose, and take the harmless button for dangerous questions.',
      'A click outside counts only if press **and** release were on the backdrop.',
      'Only the topmost dialog reacts, and one key press closes one dialog.',
      'Switch `inert` off before you give the focus back, and have a second place if the opener has gone.',
      'Return a promise: a value for an answer, `null` for cancelling.'
    ],
    related: ['accessibility-basics', 'accessible-modal-component', 'accessible-modal-dialog-element', 'keyboard-navigation-focus', 'js-dom-events'],
    staff: [
      'Offer one shared function on top of `<dialog>`, so that focus, Escape and clearing away are solved once.',
      'Ask whether a modal is needed at all: an undo is often kinder than a question.',
      'Check that the page behind is inert before you polish the Tab order.',
      'Keep a small set of keyboard tests in a real browser and run it against every dialog of the app.'
    ],
    sources: [
      ['ARIA Authoring Practices Guide: Dialog (Modal) Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/'],
      ['HTML specification: the dialog element', 'https://html.spec.whatwg.org/multipage/interactive-elements.html#the-dialog-element'],
      ['MDN: The dialog element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog'],
      ['MDN: The inert attribute', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert'],
      ['MDN: The button element, with the note on clicking and focus', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button'],
      ['MDN: scrollbar-gutter', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scrollbar-gutter'],
      ['Web platform status: dialog closedby', 'https://webstatus.dev/features/dialog-closedby']
    ],
    portal: {
      good: [
        'Start with `<dialog>` and `showModal()`: top layer, inert page, focus in and back, Escape. Add a name, the scroll lock, `closedby` and a question before text is lost.',
        'By hand: `inert` on the other children of `body`, Tab only at the two ends, press and release both on the backdrop, and on closing first `inert` off, then the focus.'
      ],
      code: { lang: 'js', tags: ['dom', 'accessibility', 'focus'], src: "function close(answer = null) {\n  if (!stack.includes(me)) return;\n  stack.pop();\n  listeners.abort();\n  backdrop.remove();\n  for (const el of silenced) el.inert = false; // before the focus\n  if (!stack.length) unlockScroll();\n  (opener.isConnected ? opener : fallback()).focus();\n  resolve(answer);\n}" }
    }
  });
})();
