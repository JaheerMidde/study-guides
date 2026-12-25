(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: the list, the dialog, and the value that stays behind.
  const fr = (rows, q, val, note, k = 'd-dim') => `${T(14, 22, 'orders', S)}${['cuckoo clock', 'station clock', 'pocket watch'].map((n, i) => B(12, 32 + i * 38, 170, 30, rows[i] === 'x' ? 'f-none' : rows[i] === 'f' ? 'f-blue' : rows[i] === 'b' ? 'f-red' : 'f-grey', [rows[i] === 'x' || rows[i] === 'b' ? 'removed' : n, rows[i] === 'x' ? S : R])).join('')}${T(224, 22, 'dialog', S)}${q ? B(222, 32, 236, 106, 'f-blue', [q[0], 'd-bold d-small'], [q[1], R]) : B(222, 32, 236, 106, 'f-none', ['closed', S])}${T(500, 22, 'returnValue', M)}${B(498, 32, 200, 40, val[1], [val[0], 'd-mono d-small d-bold'])}${T(498, 112, note, k + ' d-small')}`;

  registerGuide('accessible-modal-dialog-element', {
    schema: 2,
    id: 'accessible-modal-dialog-element', track: 'css', order: 16, level: 'Hard',
    title: 'Accessible modal: <dialog>, inert, focus trap and focus return',
    concepts: ['accessibility', 'dialog', 'inert', 'focus management', 'html', 'css'],
    verified: '2026-12-25',
    goal: 'In the workshop for old clocks, somebody removes one order. Then they open the question for the next order, change their mind and press Escape. The second order is gone as well. The page used the native `<dialog>` element, and still there were bugs in it. By the end of this guide you will be able to list what a modal owes its users, say which of these things the browser does and which are yours, and avoid the traps that remain: an old answer, a focus that falls into nothing, and a dialog in React that is not modal at all.',
    question: ['What must an accessible modal do, how much of it do `<dialog>` and `inert` give you, and what is left for you?'],
    ask: [
      'What must a modal do for people with a **keyboard** and with a **screen reader**?',
      'What is the difference between `showModal()`, `show()` and the attribute `open`?',
      'What does `inert` do, and why is it better than a hand-made **focus trap**?',
      'Where does the focus go when the dialog opens, and where when it closes?'
    ],
    plain: 'A question lies on top of the page, and first it has to be answered. How do you make sure that everybody finds the question, nobody gets lost behind it, and everybody lands where they were before?',
    expects: [
      'That you start with the **list of duties**: focus in, page behind it closed, name, a way out, focus back.',
      'That you use `showModal()` and know that `show()` and `open` are **not modal**.',
      'That you add a **name**, a good first focus and a visible way out.',
      'That you think of the button that **no longer exists** when the dialog closes.',
      'That you know what Escape does, and that you **cannot always stop** it.'
    ],
    words: [
      ['Modal', 'As long as it is open, the rest of the page cannot be used.'],
      ['`<dialog>`', 'The HTML element for a window on the page.'],
      ['`showModal()`', 'Opens it as a modal one.'],
      ['`show()`', 'Opens it as a normal box. The page behind it stays usable.'],
      ['Top layer', 'A layer above the whole page. No `z-index` reaches it.'],
      ['`::backdrop`', 'The dimmed area directly behind the dialog.'],
      ['`inert`', 'Nothing inside can be clicked or reached with Tab, and screen readers skip it.'],
      ['Focus trap', 'Tab goes round in a circle inside the window. Built by hand, it is a piece of JavaScript.'],
      ['Focus return', 'After closing, the focus stands where it was before.'],
      ['Accessible name', 'What the screen reader says about an element first.'],
      ['`returnValue`', 'A string on the dialog: which button closed it.'],
      ['`cancel`', 'The event before closing with Escape. It can be stopped, but not twice in a row.'],
      ['`closedby`', 'An attribute: may Escape close it, may a click outside close it?'],
      ['Popover', 'A small box in the top layer that is not modal, for example a menu.']
    ],
    prereqs: [['keyboard-navigation-focus', 'how the focus moves'], ['z-index-stacking-contexts', 'why z-index is not enough'], ['custom-modal-overlay', 'the same window by hand']],
    analogy: {
      title: 'the question at the counter of the clock workshop',
      paras: [
        'Winnie repairs old clocks. If a customer wants to cancel an order, she stops everything, puts the pen down, looks at them and says: "Shall I really cancel the cuckoo clock?" For this moment there is nothing else. When the answer is there, she takes up the pen exactly where it lay. That is a modal: one question, a clear way out, and then back to the old place.',
        'Two things can still go wrong. Winnie writes the answer "yes" on a slip of paper and forgets to throw it away. The next customer says nothing and leaves, and she reads the old slip. Or: the pen lay on the order that has just been thrown into the bin. She reaches for it, and there is nothing.'
      ]
    },
    figures: [
      {
        id: 'duties', viewBox: '0 0 720 262', title: 'Who does what?',
        desc: 'The duties of a modal in two columns. With showModal the browser does: above everything, page behind it closed, focus in, Escape closes, focus back to the button. You do: a name, the right first focus, a visible way out, a new place for the focus if the button is gone, no scrolling behind it.',
        caption: 'The browser took over the **hard** half. The other half needs knowledge of your page, and only you have that.',
        svg: `${T(180, 24, 'the browser, with showModal()', 'd-good d-bold d-small d-mid')}${T(540, 24, 'you', 'd-bold d-small d-mid d-accent')}${['above everything else', 'the page behind it is closed', 'focus goes in', 'Escape closes', 'focus goes back to the button'].map((t, i) => B(20, 38 + i * 44, 320, 34, 'f-green', [t, R])).join('')}${['a name', 'the right first focus', 'a visible button to close it', 'a new place, if the button is gone', 'no scrolling behind it'].map((t, i) => B(380, 38 + i * 44, 320, 34, 'f-blue', [t, R])).join('')}`
      },
      {
        id: 'top', viewBox: '0 0 720 232', title: 'Above everything',
        desc: 'Side view of the layers. At the bottom the page, above it a header with z-index 9999 and a toast message with z-index 99999, all of them in the page and inert. Above that the backdrop and at the very top the dialog, both in the top layer.',
        caption: 'Even the biggest `z-index` stays **in the page**. Your messages, too: they are covered and cannot be clicked.',
        svg: `${B(150, 184, 420, 34, 'f-grey', ['page', R])}${B(150, 142, 250, 34, 'f-grey', ['header, z-index: 9999', M])}${B(410, 142, 160, 34, 'f-orange', ['message, 99999', M])}${L('M20 128 H700', 'd-line d-dash')}${T(700, 121, 'top layer', S + ' d-end')}${T(700, 146, 'page: all of it inert', S + ' d-end')}${B(130, 78, 460, 34, 'f-purple', ['::backdrop', M])}${B(230, 22, 260, 46, 'f-blue', ['dialog', 'd-bold'])}`
      },
      {
        id: 'three', viewBox: '0 0 720 234', title: 'Three ways to open, one of them modal',
        desc: 'The attribute open and the method show give a box in the page: no top layer, no backdrop, the page stays usable, Escape does nothing. Only showModal gives the top layer, a backdrop, a closed page and Escape.',
        caption: 'They look alike on the first glance. With the **Tab key** you notice the difference after two seconds.',
        svg: `${['above everything', 'page closed', 'Escape', 'focus goes in'].map((t, i) => T(14, 72 + i * 42, t, R)).join('')}${[['open', ['no', 'no', 'no', 'no']], ['show()', ['no', 'no', 'no', 'yes']], ['showModal()', ['yes', 'yes', 'yes', 'yes']]].map(([n, v], c) => `${T(250 + c * 180, 32, n, 'd-mono d-bold d-small d-mid')}${v.map((t, i) => B(170 + c * 180, 48 + i * 42, 160, 36, t === 'yes' ? 'f-green' : 'f-red', [t, 'd-bold d-small'])).join('')}`).join('')}`
      },
      {
        id: 'back', viewBox: '0 0 720 230', title: 'Where does the focus go?',
        desc: 'Above: the button opens the dialog, the focus goes in, and after Escape it goes back to the same button. Below: the button opens the dialog, the answer is remove, the row with the button is removed, and the focus falls to the body. The remedy is to set it to the button of the next row.',
        caption: 'The browser brings the focus back to a **button**. If you delete this button, you have to say where to go.',
        svg: `${B(14, 24, 150, 46, 'f-grey', ['Remove', 'd-bold d-small'], ['cuckoo clock', S])}${A('M164 47 H216')}${B(220, 24, 150, 46, 'f-blue', ['dialog', 'd-bold d-small'])}${A('M370 47 H502', '-good')}${T(436, 40, 'Escape', S + ' d-mid')}${B(506, 24, 200, 46, 'f-green', ['the same button', 'd-bold d-small'])}
          ${B(14, 122, 150, 46, 'f-grey', ['Remove', 'd-bold d-small'], ['cuckoo clock', S])}${A('M164 145 H216')}${B(220, 122, 150, 46, 'f-blue', ['dialog', 'd-bold d-small'])}${A('M370 145 H502', '-bad')}${T(436, 138, 'the row is gone', S + ' d-mid')}${B(506, 100, 200, 46, 'f-red', ['nowhere: body', 'd-bold d-small'])}${B(506, 160, 200, 46, 'f-green', ['button of the next row', 'd-bold d-small'])}${A('M370 160 L502 183', '-good')}${T(404, 204, 'you decide', 'd-good d-small d-mid')}`
      },
      {
        id: 'ways', viewBox: '0 0 720 226', title: 'Four ways out, one door',
        desc: 'Escape first fires cancel, then the dialog closes, and returnValue is not touched. A button in a form with method dialog sets returnValue to its value. dialog.close with a value sets it, too. A click outside only works with closedby any, and goes the same way as Escape. All of them end in the event close.',
        caption: 'Put your code into `close`. **All** ways lead through it, also the ones you have not thought of.',
        svg: `${[['Escape', 'cancel first', 'stays as it was', 'f-orange'], ['click outside', 'needs closedby, cancel first', 'stays as it was', 'f-orange'], ['button in the form', 'method=dialog', 'the value of the button', 'f-green'], ['close("keep")', 'your code', 'what you pass', 'f-green']].map(([a, b, c, k], i) => `${B(12, 28 + i * 48, 150, 38, 'f-grey', [a, i === 3 ? M : R])}${T(176, 52 + i * 48, b, S)}${B(376, 28 + i * 48, 176, 38, k, [c, R])}${A(`M552 ${47 + i * 48} L604 ${95 + i * 12}`)}`).join('')}${T(464, 18, 'returnValue', M + ' d-mid')}${B(608, 82, 98, 64, 'f-blue', ['close', 'd-mono d-bold'])}`
      }
    ],
    steppers: [{
      id: 'slip', viewBox: '0 0 720 160', title: 'The order that nobody removed',
      desc: 'Seven frames with the list of orders, the dialog and returnValue. 1: list, value empty. 2: dialog for the cuckoo clock. 3: remove, value remove. 4: cuckoo clock gone. 5: dialog for the station clock, value still remove. 6: Escape, station clock is removed too. 7: with a reset before opening, the station clock stays.',
      svg: `<g class="step-frame" data-caption="Step 1: three orders are in the list. The dialog is closed. Nobody has answered anything yet, and returnValue is an empty string.">${fr(['', '', ''], null, ["''", 'f-grey'], 'no answer yet')}</g>
        <g class="step-frame" data-caption="Step 2: Winnie presses Remove at the cuckoo clock. The dialog opens with showModal, and the focus stands on Keep it.">${fr(['f', '', ''], ['Remove the cuckoo clock?', 'focus on: Keep it'], ["''", 'f-grey'], 'the page behind it is closed')}</g>
        <g class="step-frame" data-caption="Step 3: she presses Remove. The button stands in a form with method dialog, so the dialog closes and its value is written into returnValue.">${fr(['f', '', ''], null, ["'remove'", 'f-yellow'], 'the answer is on the slip')}</g>
        <g class="step-frame" data-caption="Step 4: the event close is fired, the code reads remove and takes the row out of the list. That is right. But the value stays where it is.">${fr(['x', '', ''], null, ["'remove'", 'f-yellow'], 'nobody throws the slip away')}</g>
        <g class="step-frame" data-caption="Step 5: some time later, she opens the question for the station clock. The method showModal does not reset the value. The old answer is still there.">${fr(['x', 'f', ''], ['Remove the station clock?', 'focus on: Keep it'], ["'remove'", 'f-orange'], 'an old answer to a new question', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: she changes her mind and presses Escape. Escape gives no answer, so returnValue is not touched. The code reads remove, and the station clock is gone.">${fr(['x', 'b', ''], null, ["'remove'", 'f-red'], 'removed without a yes', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 7: the remedy is one line before opening: dialog.returnValue is set to an empty string. Now Escape means what everybody expects: nothing happens.">${fr(['x', 'f', ''], null, ["''", 'f-green'], 'reset before opening: it stays', 'd-good')}</g>`
    }],
    bigPicture: [
      'Somebody who sees the page has it easy: the page gets dark, a box is there, everything is clear. Somebody who only hears it gets none of this. The screen reader has to say that there is a question. The page behind it must not go on talking. And afterwards, the person must not stand at the beginning of the page again. All duties of a modal come from these three sentences.',
      { figure: 'duties' },
      'In the past, all of this was handwork: big numbers for `z-index`, a script that catches the Tab key, `aria-hidden` on everything else. Today `showModal()` does it, in all current browsers. So most of the interview is about the right column.'
    ],
    stepsIntro: ['The workshop is called Pendle Street Clocks. Winnie works on the clocks, Osric on the page. In the list of orders, each row has a button to remove it, and one dialog asks for all of them. The rules in this guide were read in the **HTML standard** itself. For the tests, the steps of the standard were rebuilt in a small copy, because the test environment knows no `showModal()`, and all scripts ran on it. A real browser and a real screen reader were not used. The first demo is a real dialog, in **your** browser.'],
    steps: [
      {
        title: 'open it with showModal',
        body: [
          { figure: 'three' },
          'There are three ways to make a dialog visible, and only `showModal()` makes it modal. With `show()` or the attribute `open`, it is a box like any other: the Tab key goes on into the page behind it.',
          'This is the most common mistake in React: `<dialog open={isOpen}>` looks natural, and it works on the first glance. But it is never modal. And if you take the attribute away from a modal dialog, the standard describes what happens: no `close` event, and the page stays blocked behind an invisible window. So always use the methods.'
        ]
      },
      {
        title: 'understand what is closed behind it',
        body: [
          { figure: 'top' },
          '`showModal()` puts the dialog into the top layer. There, it lies above everything, no matter which `z-index` or `overflow` its parents have. And the browser makes the rest of the page **inert**: no click, no focus, no text for the screen reader.',
          'That is why you need no focus trap. There is nothing left outside that could be reached. From the last button, Tab goes to the bar of the browser and then back into the dialog. This is right: nobody should be locked in completely. Some scripts keep Tab in a circle inside the window, as the older pattern describes. Both are accepted.',
          'Inert also means your own things. A message "Saved" in the corner of the page is dark, cannot be clicked, and is not read out. If something has to be said while the dialog is open, say it **in** the dialog.'
        ]
      },
      {
        title: 'give it a name',
        body: [
          'When the dialog opens, a screen reader says something like: "Remove the order for the cuckoo clock?, dialog, Keep it, button". The first part comes only if you connect it: `aria-labelledby` with the id of the heading. Without it, one hears only "dialog".',
          'Write the question itself into the heading. "Are you sure?" says nothing when it is read alone. "Remove the order for the cuckoo clock?" does. And the buttons should say what they do: "Remove" and "Keep it", not "Yes" and "No".',
          'For an urgent warning, there is `role="alertdialog"`. For a normal question, you do not need it.'
        ]
      },
      {
        title: 'choose the first focus',
        body: [
          'Without your help, the first thing that can be focused gets the focus. Often this is the cross in the corner, or a link in the middle of the text. With `autofocus`, you choose.',
          { table: { title: 'Where to begin', head: ['Kind of dialog', 'First focus', 'Why'], rows: [
            ['something is deleted', 'the harmless button', 'one Enter too many does no damage'],
            ['a form', 'the first field', 'you can type at once'],
            ['long text', 'the heading, with `tabindex="-1"`', 'reading begins at the top and not at the last button'],
            ['only a message', 'the button to close', 'there is nothing else to do']
          ] } },
          { callout: { kind: 'warn', paras: ['In React, `autoFocus` does **not** write the attribute. React calls `focus()` once, when the element is created. At this moment, the dialog is still closed, so nothing happens. Then `showModal()` takes the first button it finds. In a test with React 19.3.1, the focus landed on "Remove" instead of "Keep it". Remedy: put the harmless button first, or set the attribute yourself with a `ref`.'] } },
          'A dialog that opens by itself, without a click, is a bad surprise for everybody who is typing at this moment: the focus is taken away, and the next Enter hits a button nobody has read. So open it only as an answer to something the person has done.'
        ]
      },
      {
        title: 'bring the focus home',
        body: [
          { figure: 'back' },
          'When a modal dialog closes, the browser puts the focus back on the element that had it before. This is written in the standard, you do not have to do it. It happens **before** the event `close`.',
          'But then your code comes and removes the row. The button in it is gone, and so is the focus. With a keyboard, one starts again at the top of the page. With a screen reader, one hears nothing at all. So choose a new place: the button of the next row, or the heading of the list if it was the last one.',
          'The same applies to a menu: if "Remove" was an entry in a menu that is closed now, the focus has to go to the button that opens the menu.'
        ]
      },
      {
        title: 'throw away the old answer',
        body: [
          { stepper: 'slip' },
          'A form with `method="dialog"` is very practical. Its buttons close the dialog, without any script, and the value of the button is in `returnValue`.',
          'But this value **stays**. Escape does not change it, and `showModal()` does not reset it. If one dialog is used several times, the last answer is still there. In the test, the second order was removed after Escape. One line before opening is enough: `dialog.returnValue = \'\'`.',
          'And read the value in a strict way: do something only if it is exactly `\'remove\'`. Never write "if it is not keep, then delete".'
        ]
      },
      {
        title: 'know all ways out',
        body: [
          { figure: 'ways' },
          'Escape, the back gesture on Android, a click outside, a button, your code: everything ends in `close`. So there is one place for what comes afterwards.',
          'Before Escape closes the dialog, `cancel` is fired, and you can stop it with `preventDefault()`, for example because of an unsaved text. But the browser protects its users: if they press Escape twice in a row without doing anything in between, the second time it cannot be stopped. So never rely on it. Keep a draft of the text.',
          'A click on the dark area does nothing by default. If you want it, there is the attribute `closedby="any"`, in Chrome since version 134, Firefox 141 and Safari 27.3. For a long form, do not use it: one wrong click, and everything seems lost. With `closedby="none"`, Escape does nothing either. Then you need a very good reason.'
        ]
      }
    ],
    stepsAfter: ['Osric tested the page without a mouse: Tab to the button, Enter, Escape, look where the focus is. Then remove, look again. Then the last row of the list. It takes two minutes, and it finds more than any automatic check.'],
    staffIntro: 'A staff-level answer adds four points: when no modal is needed at all, the component for everybody, windows on windows, and what can be tested automatically.',
    staffPoints: [
      { title: 'The best question is no question', body: [
        'After the tenth "Are you sure?", people press Enter without reading. If something can be undone, do it at once and offer "Undo" for a while. The question is for things that really cannot be brought back, such as the message to the customer.',
        'Also, much of what is shown in a modal is a page. If it has its own address, somebody can share it, and the back button works. Frameworks can show such an address as a window over the list.'
      ] },
      { title: 'One component for everybody', body: [
        'The traps of this guide are small, but there are many of them. So they belong into **one** component: `showModal()` in an effect, a name as a required property, the reset of the value, the place for the focus. Then teams only write the content.',
        { callout: { kind: 'staff', paras: ['Make the name a required property in TypeScript. A dialog without a name then does not get past the editor. That is worth more than a page in the wiki.'] } }
      ] },
      { title: 'A window on a window', body: [
        'A second dialog can lie on top of the first one. The browser manages this well: the top one is usable, the first one is inert, and Escape closes only the top one. For people it is still confusing. Mostly a line in the first dialog is better: "Not saved yet. Save or throw away?"',
        'Menus and hints **inside** a dialog are popovers. A popover that stands in the dialog also gets into the top layer and stays usable. If it stands somewhere at the end of the body, as many libraries do it, it is inert. This is the reason why some select boxes do not react in a native dialog.'
      ] },
      { title: 'What can be tested?', body: [
        'A tool such as axe finds a missing name. It does not find out whether the focus lands in the right place. For this you need tests in a real browser with real keys: open with Enter, press Escape, compare the focused element. Three such tests for the component are enough.',
        'jsdom, on which many unit tests run, had no `showModal()` in version 31.3, the one used here. A test there often checks a stand-in that you have written yourself. And once per release, somebody should listen to it with a real screen reader.'
      ] }
    ],
    walks: [
      { label: 'the page of the orders', lang: 'html',
        code: `<h1 tabindex="-1">Orders</h1>

<ul class="orders">
  <li data-clock="cuckoo clock">
    12, cuckoo clock
    <button type="button" data-remove>Remove<span class="sr-only"> cuckoo clock</span></button>
  </li>
  <!-- station clock, pocket watch ... -->
</ul>

<!-- one dialog for the whole list -->
<dialog id="remove" aria-labelledby="remove-title">
  <h2 id="remove-title">Remove the order?</h2>
  <p>The customer gets a message. This cannot be undone.</p>
  <form method="dialog">
    <button value="keep" autofocus>Keep it</button>
    <button value="remove">Remove</button>
  </form>
</dialog>`,
        notes: [
          'The heading of the page has `tabindex="-1"`, so that a script can set the focus there. It does not become a stop for the Tab key by this.',
          'The dialog itself must have no `tabindex`. The standard forbids it.'
        ] },
      { label: 'orders.js, as it ran in the test', lang: 'js',
        code: `const dialog = document.querySelector('#remove');
const title = dialog.querySelector('h2');
const list = document.querySelector('.orders');
let row = null;

list.addEventListener('click', event => {
  const button = event.target.closest('button[data-remove]');
  if (!button) return;
  row = button.closest('li');
  title.textContent = \`Remove the order for the \${row.dataset.clock}?\`;
  dialog.returnValue = '';            // forget the last answer
  dialog.showModal();
});

dialog.addEventListener('close', () => {
  if (dialog.returnValue !== 'remove') return;      // the browser gave the focus back

  const next = row.nextElementSibling ?? row.previousElementSibling;
  row.remove();                                     // and the button with the focus is gone
  (next?.querySelector('button') ?? document.querySelector('h1')).focus();
});

// remove the cuckoo clock, then open the station clock and press Escape
//   as written                 station clock stays      focus: its Remove button
//   without the reset          station clock is GONE
//   without the last line      after the first removal, the focus is on body`,
        notes: [
          'The three lines at the end are results of the test, on the rebuilt steps of the standard.',
          'In a real page, the request to the server comes before `row.remove()`. If it fails, the row stays and an error message appears.'
        ] },
      { label: 'modal.css', lang: 'css',
        code: `dialog {
  inline-size: min(100% - 2rem, 32rem);
  max-block-size: calc(100dvh - 2rem);   /* small screens and big text */
  overflow: auto;
  border: 1px solid;                     /* still visible with forced colours */
  border-radius: 12px;
}
dialog::backdrop { background: rgb(0 0 0 / .55); }

/* the page behind it is inert, but the wheel can still scroll it */
html:has(dialog:modal) { overflow: hidden; scrollbar-gutter: stable; }

/* never write this: a closed dialog would be visible
   dialog { display: grid; }
   write it for the open one */
dialog[open] { display: grid; gap: 1rem; }

@media (prefers-reduced-motion: no-preference) {
  dialog {
    opacity: 0; translate: 0 12px;
    transition: opacity .16s, translate .16s,
                overlay .16s allow-discrete, display .16s allow-discrete;
  }
  dialog[open] { opacity: 1; translate: 0 0; }
  @starting-style { dialog[open] { opacity: 0; translate: 0 12px; } }
}`,
        notes: [
          '`display: grid` directly on `dialog` is a classic: it overrides the `display: none` of the closed state.',
          '`@starting-style` makes the opening movement possible, in Chrome since 117, Firefox 129 and Safari 17.5. `overlay` is known only to Chrome and its relatives so far. Elsewhere, the closing movement may look different or be missing, and nothing breaks.'
        ] },
      { label: 'Dialog.jsx: one component for everybody', lang: 'jsx',
        code: `import { useEffect, useId, useRef } from 'react';

export function Dialog({ open, title, onClose, children }) {
  const ref = useRef(null);
  const id = useId();

  useEffect(() => {
    const el = ref.current;
    if (open && !el.open) {
      el.returnValue = '';
      el.querySelector('[data-first-focus]')?.setAttribute('autofocus', '');
      el.showModal();
    }
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onClose={e => { if (e.target === e.currentTarget) onClose(e.currentTarget.returnValue); }}
    >
      <h2 id={id}>{title}</h2>
      {children}
    </dialog>
  );
}

// <Dialog open={open} title="Remove the cuckoo clock?" onClose={answer => { ... }}>
//   <form method="dialog">
//     <button value="remove">Remove</button>
//     <button value="keep" data-first-focus>Keep it</button>
//   </form>
// </Dialog>`,
        notes: [
          'There is no `open` attribute in the JSX, on purpose. The effect calls the methods instead.',
          'After Escape, the dialog is closed, but the state in React still says `open`. That is why `onClose` must set it to false. If you forget this, the button does nothing the next time.',
          'The comparison of `target` and `currentTarget` ignores the `close` events of a second dialog inside: React passes them on to the outer one, though in the DOM they do not bubble.'
        ] }
    ],
    demos: [
      {
        title: 'The orders, with a real dialog',
        intro: 'This is a real dialog of your browser. Remove one order. Then open the question for the next one and press Escape. Then switch the reset on and try it again.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="od-reset"> forget the last answer before opening</label><label><input type="checkbox" class="od-focus" checked> set the focus after removing</label><button type="button" class="od-again">Start again</button></div>
          <div class="demo-stage"><ul class="od-list"></ul></div>
          <dialog class="od-dialog" aria-labelledby="od-title"><h3 id="od-title">Remove the order?</h3><p>The customer gets a message.</p><form method="dialog"><button value="keep" autofocus>Keep it</button> <button value="remove">Remove</button></form></dialog>
          <p class="demo-readout od-read" aria-live="polite"></p>`,
        css: '.od-list{list-style:none;margin:0;padding:0}.od-list li{display:flex;justify-content:space-between;align-items:center;min-height:44px;gap:12px}.od-list button:focus{outline:3px solid #7cc4ff;outline-offset:2px}.od-dialog{border:1px solid var(--line);border-radius:12px;background:var(--card);color:inherit;max-width:min(90vw,26rem);padding:18px 20px}.od-dialog::backdrop{background:rgb(0 0 0/.55)}.od-dialog h3{margin:0 0 .4em}:root[data-theme="light"] .od-list button:focus{outline-color:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s), dialog = $('.od-dialog'), list = $('.od-list'); let row = null, how = 'Escape';
          const say = t => G.put($('.od-read'), t);
          function start() {
            G.put(list, ''); dialog.returnValue = '';
            for (const n of ['cuckoo clock', 'station clock', 'pocket watch', 'tower clock']) {
              const b = G.el('button', { type: 'button' }, 'Remove ' + n), li = G.el('li', {}, G.el('span', {}, n), b); li.dataset.clock = n; list.append(li);
              b.addEventListener('click', () => {
                if (typeof dialog.showModal !== 'function') { say('This browser does not know showModal().'); return; }
                row = li; how = 'Escape'; G.put($('#od-title'), `Remove the order for the ${n}?`); if ($('.od-reset').checked) dialog.returnValue = ''; dialog.showModal();
              });
            }
            say('Remove an order.');
          }
          for (const b of dialog.querySelectorAll('button')) b.addEventListener('click', () => { how = '"' + b.textContent + '"'; });
          dialog.addEventListener('close', () => {
            const value = dialog.returnValue, name = row.dataset.clock; let text = `You pressed ${how}. returnValue is '${value}'. `;
            if (value === 'remove') {
              const next = row.nextElementSibling || row.previousElementSibling; row.remove();
              text += how === 'Escape' ? `The ${name} is gone, though nobody said yes!` : `The ${name} is removed.`;
              if ($('.od-focus').checked) (next ? next.querySelector('button') : $('.od-again')).focus();
            } else text += `The ${name} stays.`;
            const a = document.activeElement; say(text + ' Focus: ' + (!a || a === document.body ? 'nowhere (body).' : '"' + a.textContent.trim() + '".'));
          });
          $('.od-again').addEventListener('click', start); start();
        },
        read: 'Use only the keyboard. Look at the blue outline: where is it after each step? Then switch the second box off.'
      },
      {
        title: 'What does your window do by itself?',
        intro: 'Choose how the window is made. The list shows which duties are fulfilled without any further script.',
        markup: `<div class="demo-controls"><label>Made with <select class="ds-way"><option value="div">a div with z-index</option><option value="aria">a div with role and aria-modal</option><option value="open">dialog with the attribute open</option><option value="show">dialog.show()</option><option value="modal">dialog.showModal()</option></select></label><label><input type="checkbox" class="ds-inert"> inert on the rest of the page</label><label><input type="checkbox" class="ds-name"> aria-labelledby</label></div>
          <div class="demo-stage"><ul class="ds-list"></ul></div><p class="demo-readout ds-read" aria-live="polite"></p>`,
        css: '.ds-list{list-style:none;margin:0;padding:0}.ds-list li{padding:4px 0}.ds-ok{color:#7fe0a8;font-weight:700}.ds-no{color:#ff9d9d;font-weight:700}:root[data-theme="light"] .ds-ok{color:#11683a}:root[data-theme="light"] .ds-no{color:#a11d1d}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() {
            const w = $('.ds-way').value, modal = w === 'modal', inert = $('.ds-inert').checked;
            const rows = [['Lies above everything', modal], ['Page behind it cannot be reached', modal || inert], ['Is called a dialog', w !== 'div'], ['Has a name', $('.ds-name').checked && w !== 'div'], ['Focus goes in', modal || w === 'show'], ['Escape closes it', modal], ['Focus goes back', modal || w === 'show']];
            G.put($('.ds-list'), rows.map(([t, ok]) => G.el('li', {}, G.el('span', { class: ok ? 'ds-ok' : 'ds-no' }, ok ? 'yes: ' : 'no: '), t)));
            const n = rows.filter(r => !r[1]).length;
            G.put($('.ds-read'), n ? `${n} of 7 are left for you.` + (w === 'aria' && !inert ? ' aria-modal only tells the screen reader something. The Tab key does not care.' : '') : 'All 7 are done. Now think about the first focus, scrolling, and the old answer.');
          }
          for (const s of ['.ds-way', '.ds-inert', '.ds-name']) $(s).addEventListener('change', run);
          run();
        },
        read: 'Begin with the div and count. Then take showModal() and see what is still missing.'
      }
    ],
    mistakes: [
      { wrong: '`<dialog open={isOpen}>` in React.', right: 'This is never modal. Call `showModal()` and `close()` in an effect.' },
      { wrong: '`aria-modal="true"` keeps the focus inside.', right: 'It is only information for screen readers. `showModal()` or `inert` close the page.' },
      { wrong: 'After Escape, `returnValue` is empty.', right: 'It keeps the last answer. Reset it before opening.' },
      { wrong: 'The browser brings the focus back, so I have nothing to do.', right: 'Not if the button is gone. Then you choose the next place.' },
      { wrong: 'With `preventDefault()` in `cancel`, nobody can leave.', right: 'The second Escape in a row cannot be stopped. Keep a draft.' },
      { wrong: 'A message in the corner of the page tells them that it is saved.', right: 'It is behind the dialog and inert. Say it in the dialog.' },
      { wrong: 'A title "Are you sure?" is enough.', right: 'Ask the whole question, and write on the buttons what they do.' }
    ],
    say: [
      'A modal has five duties. The focus goes in and the name is read out. The page behind it cannot be reached. There is a visible way out, and Escape works. And afterwards, the focus stands where it was before.',
      'I use the dialog element and open it with showModal. Then the browser puts it into the top layer, makes the rest of the page inert, sets the focus, closes on Escape and brings the focus back. So I need no focus trap and no z-index. Show and the attribute open do not do this.',
      'What I add: aria-labelledby with the question as the heading, the first focus on the harmless button, and no scrolling behind it. If the row with the button gets deleted, I set the focus to the next row, because otherwise it falls to the body.',
      'Two traps I know: returnValue keeps the last answer, also after Escape, so I reset it before opening. And in React, autoFocus does not write the attribute, so showModal focuses the first button. If I cannot use dialog, I put inert on the rest of the page and do the other duties by hand.'
    ],
    follow: [
      ['How do you build it without `<dialog>`?', 'The window is a sibling of the main area, not inside it. When it opens, the main area gets `inert`, and the window gets `role="dialog"`, `aria-modal="true"` and a name. I remember `document.activeElement`, set the focus inside, listen to Escape, and take everything back when closing. The order matters: first take `inert` away, then set the focus, because an inert element cannot have it.'],
      ['How do you protect an unsaved form?', 'With `cancel`, I can stop the first Escape and show a line in the dialog: "Not saved yet". But I do not rely on it, because a second Escape in a row closes in any case. So I write a draft to `sessionStorage` while typing and bring it back when opening. Then nothing is lost, whatever happens.'],
      ['What is the difference to a popover?', 'A popover also lies in the top layer, but it is not modal: the page stays usable, and a click outside closes it. Right for menus, hints and suggestions. A dialog is right for a question that has to be answered first. Both can be used together: a menu inside a dialog is a popover in it.'],
      ['Why not simply use a library?', 'That is often a good decision, especially for menus and select boxes. For a modal, the native element has become so good that a small component is enough. If a library is there already, I check two things: does it use `inert` or `<dialog>`, and where does the focus go when the button has disappeared?'],
      ['Can a dialog be opened without JavaScript?', 'Yes, in current browsers: a button with `command="show-modal"` and `commandfor="remove"`. It closes with `command="close"` or a form with `method="dialog"`. For a simple information window, this is enough. As soon as something should happen after the answer, you need the event `close` anyway.']
    ],
    quiz: [
      ['Which method makes a dialog modal?', '`showModal()`. Neither `show()` nor the attribute `open`.'],
      ['Why do you need no focus trap with it?', 'The rest of the page is inert, so nothing outside can get the focus.'],
      ['Remove one order, open the next, press Escape. What is in `returnValue`?', 'Still `\'remove\'`, if you did not reset it.'],
      ['The row with the button is deleted. Where is the focus?', 'On the body, so nowhere. You have to set it to the next row or to the heading.'],
      ['In which event do you put what comes after the answer?', 'In `close`, because all ways out lead through it.'],
      ['A header has `z-index: 9999`. Does it lie above the dialog?', 'No. The dialog lies in the top layer, above the whole page.'],
      ['What does `autoFocus` do in React in a closed dialog?', 'Nothing. The attribute is not written, and `showModal()` takes the first element.']
    ],
    takeaways: [
      '`showModal()`, not `show()`, not `open`.',
      'Top layer, inert page, Escape and focus come from the browser.',
      'You give the name, the first focus and the visible way out.',
      'If the button is gone, set the focus somewhere useful.',
      'Reset `returnValue` before each opening.',
      'All ways out end in `close`. Put the code there.',
      'Escape can be stopped once, not twice. Keep a draft.',
      'If something can be undone, do not ask at all.'
    ],
    related: ['custom-modal-overlay', 'accessible-modal-component', 'keyboard-navigation-focus', 'semantic-html-landmarks', 'toast-notification-system'],
    staff: [
      'Offer "Undo" instead of a question wherever it is possible.',
      'One component, with the name as a required property.',
      'Put popovers inside the dialog, or they are inert.',
      'Three tests with real keys for the component, and once a real screen reader.'
    ],
    sources: [
      ['HTML standard: the dialog element', 'https://html.spec.whatwg.org/multipage/interactive-elements.html#the-dialog-element'],
      ['HTML standard: inert subtrees', 'https://html.spec.whatwg.org/multipage/interaction.html#inert-subtrees'],
      ['WAI: Dialog (Modal) Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/'],
      ['MDN: dialog', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog'],
      ['MDN: the event cancel', 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/cancel_event'],
      ['MDN: inert', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert'],
      ['web-platform-tests: tests for returnValue', 'https://github.com/web-platform-tests/wpt/blob/master/html/semantics/interactive-elements/the-dialog-element/dialog-return-value.html']
    ],
    portal: {
      good: [
        '`showModal()` gives you the top layer, an inert page, focus in, Escape and focus back. `show()` and the `open` attribute are not modal. You add `aria-labelledby`, a safe first focus, a visible close button and a scroll lock.',
        'Traps: `returnValue` survives Escape and reopening, so reset it before `showModal()`. If the opener was deleted, move focus yourself. React `autoFocus` does not write the attribute. A second Escape in a row cannot be prevented.'
      ],
      code: { lang: 'html', tags: ['accessibility', 'dialog', 'inert', 'focus'], src: "<dialog id=\"remove\" aria-labelledby=\"t\">\n  <h2 id=\"t\">Remove the cuckoo clock?</h2>\n  <form method=\"dialog\">\n    <button value=\"keep\" autofocus>Keep it</button>\n    <button value=\"remove\">Remove</button>\n  </form>\n</dialog>\n<script>\n  dialog.returnValue = '';\n  dialog.showModal();\n  dialog.addEventListener('close', () => { if (dialog.returnValue === 'remove') remove(); });\n</script>" }
    }
  });
})();
