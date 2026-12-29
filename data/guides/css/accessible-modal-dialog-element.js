(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('accessible-modal-dialog-element', {
    schema: 3,
    id: 'accessible-modal-dialog-element',
    track: 'css',
    order: 16,
    level: 'Hard',
    title: 'Accessible modal: <dialog>, inert, focus trap and focus return',
    concepts: ['accessibility', 'dialog', 'inert', 'focus management', 'html', 'css'],
    verified: '2026-12-29',
    goal: 'After this guide you can open a dialog that works for everybody, and say what the browser does for you and what is left for you.',
    ask: ['Must the person answer first, or may they go on using the page?', 'Which answer is the harmless one?', 'What happens to typed text if someone presses Escape?'],
    plain: 'You press "Delete", and a window asks: "Really?" With the mouse it works. But someone with a keyboard presses Tab and lands **behind** the window. Someone with a screen reader does not notice at all that something has opened. What is missing?',
    start: {
      know: 'You know that Tab moves the focus, and that a screen reader reads the page out. The first modal guide built one by hand. New here is what the browser does for you, and where the traps are.',
      need: 'A modal window means: **first this, then the rest**. For the eyes a dark background is enough. For the keyboard and the screen reader the page behind must really be **closed**. HTML has an element that does almost all of it: `<dialog>`.'
    },
    words: [
      ['Modal', 'The rest of the page is closed until there is an answer.'], ['dialog', 'The HTML element for a window.'], ['showModal', 'Opens it as a modal.'], ['Top layer', 'A level above everything, without `z-index`.'], ['Backdrop', 'The surface behind it: `::backdrop`.'], ['inert', 'Not usable: no focus, no click, not read out.'], ['Focus trap', 'Code that keeps Tab inside a window.'], ['Focus return', 'Afterwards the focus is where it was before.'], ['returnValue', 'Which button was pressed.'], ['Accessible name', 'What the screen reader calls the window.'],
      ['alertdialog', 'The role for a dialog that interrupts and demands an answer.']
    ],
    big: [
      { figure: 'layers' },
      { ordered: ['Open it with `showModal()`.', 'What the browser closes behind it.', 'Give it a name.', 'Where does the focus go?', 'And back again.', 'Which answer, and all ways out.'] }
    ],
    lesson: [
      {
        title: 'Open it with showModal',
        body: [
          { word: ['Modal', 'The window asks something, and the page has to wait.'] },
          { word: ['dialog', 'Is invisible at first. There are three ways to open it, and only one of them is modal:'] },
          { word: ['showModal', 'The right one:'] },
          { table: { title: 'Three ways', head: ['', 'Visible', 'Page behind closed', 'Escape'], rows: [
            ['`dialog.showModal()`', 'yes', '**yes**', '**yes**'],
            ['`dialog.show()`', 'yes', 'no', 'no'],
            ['`<dialog open>`', 'yes', 'no', 'no']
          ] } },
          { play: { id: 'open', title: 'Try it: a real dialog', height: 230, run: true, html: "<button id=\"open\">Delete the bag</button>\n<a href=\"#x\">A link behind it</a>\n\n<dialog id=\"box\" aria-labelledby=\"question\">\n  <h2 id=\"question\">Delete the bag?</h2>\n  <form method=\"dialog\">\n    <button value=\"keep\">Keep</button>\n    <button value=\"delete\">Delete</button>\n  </form>\n</dialog>\n\n<script>\n  const box = document.querySelector('#box');\n  document.querySelector('#open').onclick = () => box.showModal();\n</script>", task: 'Open it and press Tab several times. Can you reach the link? Then change `showModal` to `show`.' } },
          { think: { q: 'Someone writes `<dialog open={isOpen}>` in React. What is wrong?', a: 'It becomes visible but never modal. `showModal()` must be called, in an effect.' } }
        ]
      },
      {
        title: 'What is closed behind it',
        body: [
          { word: ['Top layer', 'The browser lifts the dialog onto a level of its own, above everything. No `z-index` and no `overflow: hidden` can cover it or cut it off.'] },
          { word: ['Backdrop', 'The surface behind it can be styled: `dialog::backdrop { background: rgb(0 0 0 / 0.5) }`.'] },
          { word: ['inert', 'And the whole rest of the page becomes unusable: no click, no Tab, no reading out. There is also an attribute of this name that you can put on any element.'] },
          { word: ['Focus trap', 'So you do not need the usual code that catches Tab and sends it round in a circle. That code has many holes. `inert` has none.'] },
          { stepper: 'inert' },
          'Only one thing remains open: the page behind can still be **scrolled**. One line of CSS prevents it:',
          { code: { label: 'dialog.css', lang: 'css', src: "html:has(dialog:modal) { overflow: hidden; }\ndialog::backdrop { background: rgb(0 0 0 / 0.5); }" } },
          { think: { q: 'What does `aria-modal="true"` on a `<div>` do?', a: 'It only **tells** the screen reader that the rest is closed. Tab goes on into the page anyway. The closing itself is done by `showModal()` or `inert`.' } }
        ]
      },
      {
        title: 'Give it a name',
        body: [
          { word: ['Accessible name', 'When it opens, the screen reader says: "Dialog", and then the name. Without a name you hear only "Dialog", and does not know what for.'] },
          'So connect it with its heading:',
          { lines: { title: 'A good question', lang: 'html', rows: [
            ['<dialog aria-labelledby="question">', 'The name is in the element with this id.'],
            ['  <h2 id="question">Delete the bag?</h2>', 'The whole question, not "Are you sure?".'],
            ['  <p>The order remains.</p>', 'What happens, in one sentence.'],
            ['  <button>Keep</button> <button>Delete</button>', 'The buttons say what they do. Not "Yes" and "No".']
          ] } },
          { think: { q: 'Why is "OK / Cancel" bad for the question "Cancel the order?"', a: 'Does "Cancel" cancel the order or the question? With "Keep the order" and "Cancel the order" nobody has to think.' } }
        ]
      },
      {
        title: 'A question that must be answered: alertdialog',
        body: [
          'There are two kinds of windows. One offers something: a form, details, a picture. The other one **interrupts**: "Delete the order?", "You will be logged out in one minute". For the second one there is a role of its own:',
          { word: ['alertdialog', '`<dialog role="alertdialog">`. The screen reader then announces it as urgent, and it reads the **description** at once, not only the name.'] },
          { lines: { title: 'With name and description', lang: 'html', rows: [
            ['<dialog role="alertdialog"', 'Something that interrupts and needs an answer.'],
            ['  aria-labelledby="q" aria-describedby="why">', 'The name **and** the explanation. With this role both are expected.'],
            ['  <h2 id="q">Delete the order?</h2>', 'The question.'],
            ['  <p id="why">This cannot be undone.</p>', 'The consequence. Is read out immediately.'],
            ['  <button autofocus>Keep it</button>', 'The harmless answer gets the focus.'],
            ['  <button>Delete</button>', 'The dangerous one, named by its action.'],
            ['</dialog>', 'The end.']
          ] } },
          { table: { title: 'Which role?', head: ['Window', 'Role'], rows: [
            ['edit a profile, look at a picture', '`dialog` (comes by itself)'],
            ['"Delete?", "Unsaved changes"', '`alertdialog`'],
            ['"Saved", a small message', 'no dialog at all: `role="status"`'],
            ['"Connection lost"', '`role="alert"`, also without a dialog']
          ] } },
          'A click beside an `alertdialog` should **not** close it. The person might not even have noticed the question. Escape stays allowed and means the harmless answer.',
          'And do not use it too often. If every small thing asks "Are you sure?", people press "Yes" without reading. For things that can be undone, "Deleted. Undo" is better than a question.',
          { think: { q: 'You want to ask before someone leaves a form that is not saved. Which role, and which first focus?', a: '`alertdialog`, because it interrupts, and "Keep editing" gets the focus. Name the other one "Leave without saving".' } }
        ]
      },
      {
        title: 'Where does the focus go?',
        body: [
          'When it opens, `showModal()` puts the focus on the **first** element that can take it. Often this is not the best one. With `autofocus` you choose it yourself:',
          { table: { title: 'The first focus', head: ['Window', 'Put it on'], rows: [
            ['dangerous question', 'the **harmless** button ("Keep")'],
            ['form', 'the first field'],
            ['long text', 'the heading, with `tabindex="-1"`, so that reading begins at the top']
          ] } },
          { demo: 0 },
          { think: { q: 'Someone presses Enter twice quickly on "Delete". What happens if "Delete" in the dialog has the focus?', a: 'The second Enter confirms at once. The bag is gone before anybody has read the question. Therefore the focus on "Keep".' } }
        ]
      },
      {
        title: 'And back again',
        body: [
          { word: ['Focus return', 'When closing, the browser puts the focus back on the button that opened the dialog. So one goes on where one was.'] },
          'But if exactly this button no longer exists? You have deleted the row, together with its button. Then the focus falls to the beginning of the page, and someone with a keyboard has to go through everything again. Choose the next place yourself:',
          { play: { id: 'next', title: 'Try it: which row gets the focus?', js: "function nextFocus(rows, deleted) {\n  const index = rows.indexOf(deleted);\n  const left = rows.filter(r => r !== deleted);\n  return left[index] ?? left.at(-1) ?? 'the heading of the list';      // the next, the previous, or the heading\n}\nconsole.log(nextFocus(['Pen', 'Bag', 'Book'], 'Bag'));\nconsole.log(nextFocus(['Pen', 'Bag', 'Book'], 'Book'));\nconsole.log(nextFocus(['Pen'], 'Pen'));", task: 'Why is the heading a good place if the list is empty?' } },
          { think: { q: 'After deleting, a small message says "Deleted". Where must it stand so that a screen reader reads it?', a: 'In an area with `role="status"` on the page, and only **after** the dialog has closed. While it is open, the page is inert, and nothing is read out there.' } }
        ]
      },
      {
        title: 'Which answer, and all ways out',
        body: [
          { word: ['returnValue', 'With `<form method="dialog">` each button closes the dialog, and its `value` is afterwards in `dialog.returnValue`:'] },
          { lines: { title: 'delete.js', lang: 'js', rows: [
            ['function ask(dialog) {', 'The function gets the `<dialog>` element and gives back a promise with the answer.'],
            ['  dialog.returnValue = \'\';', '`returnValue` keeps the last answer, even after closing. So empty it first.'],
            ['  dialog.showModal();', 'Opens the dialog in the top layer, with the rest of the page blocked.'],
            ['  return new Promise(done => {', 'The promise stays open as long as the dialog is open.'],
            ['    dialog.addEventListener(\'close\', () => done(dialog.returnValue), { once: true });', '`close` is fired for every way out: button, Escape or code. `once` removes the listener after the first call.'],
            ['  });', ''],
            ['}', ''],
            ['if (await ask(box) === \'delete\') deleteBag();', '`await` waits for the answer. Only the exact word `delete` deletes something.']
          ] } },
          'Why the first line? With **Escape** the old answer remains. Anyone who pressed "Delete" yesterday and Escape today would otherwise delete today as well.',
          { ordered: ['a button in the dialog', 'Escape (event `cancel`, then `close`)', 'a click beside it, if you allow it: `<dialog closedby="any">`', 'the back gesture on Android'] },
          'All of them end in the event `close`. So do your work there, not in the individual buttons.',
          { demo: 1 },
          { think: { q: 'A long form is in the dialog. How do you protect the typed text from Escape?', a: 'Do not lock Escape: the second press in a row closes anyway. Better save a draft while typing and bring it back when opening.' } }
        ]
      }
    ],
    deeper: [
      { title: 'And without `<dialog>`?', body: [
        'Then by hand: the window beside the main area, the main area gets `inert`, the window `role="dialog"`, `aria-modal="true"` and a name. Remember the focus, listen to Escape. When closing **first** take `inert` away, then set the focus.'
      ] },
      { title: 'Without JavaScript', body: [
        'Current browsers know `<button command="show-modal" commandfor="box">`. That is enough for a window with information.'
      ] },
      { title: 'Dialog or popover?', body: [
        'A popover (`popover` attribute) is **not** modal: for menus, tips and pickers. The rest of the page stays usable, and a click beside it closes it.'
      ] },
      { title: 'Animating', body: [
        'Opening: `@starting-style`. Closing: `transition: display 0.2s allow-discrete, overlay 0.2s allow-discrete`, so that it remains visible until the end.'
      ] }
    ],
    walk: [
      'Everything together: a list from which you can delete.',
      { play: { id: 'list', title: 'The whole example', height: 330, run: true, html: "<style>\n  html:has(dialog:modal) { overflow: hidden; }\n  dialog { border-radius: 8px; max-width: 280px; }\n  dialog::backdrop { background: rgb(0 0 0 / 0.5); }\n</style>\n<h1 tabindex=\"-1\">Products</h1>\n<ul></ul>\n<p role=\"status\"></p>\n\n<dialog aria-labelledby=\"q\">\n  <h2 id=\"q\"></h2>\n  <form method=\"dialog\">\n    <button value=\"keep\" autofocus>Keep</button>\n    <button value=\"delete\">Delete</button>\n  </form>\n</dialog>\n\n<script>\n  const $ = s => document.querySelector(s), box = $('dialog');\n  let rows = ['Pen', 'Bag', 'Book'];\n\n  function draw() {\n    $('ul').replaceChildren(...rows.map(name => {\n      const li = document.createElement('li'), b = document.createElement('button');\n      b.textContent = 'Delete ' + name;\n      b.onclick = () => ask(name);\n      li.append(name + ' ', b);\n      return li;\n    }));\n  }\n  function ask(name) {\n    $('#q').textContent = 'Delete ' + name + '?';\n    box.returnValue = '';\n    box.showModal();\n    box.addEventListener('close', () => {\n      if (box.returnValue !== 'delete') return;\n      const i = rows.indexOf(name);\n      rows = rows.filter(r => r !== name);\n      draw();\n      const buttons = [...document.querySelectorAll('ul button')];\n      (buttons[i] ?? buttons.at(-1) ?? $('h1')).focus();      // the old button is gone\n      $('[role=status]').textContent = name + ' deleted.';\n    }, { once: true });\n  }\n  draw();\n</script>", task: 'Use only the keyboard: Tab, Enter, Escape. Delete all three and watch where the focus goes.' } },
      { lines: { title: 'What you added, what the browser does', lang: 'text', rows: [
        ['browser', 'Top layer, closed page, first focus, Escape, focus back.'],
        ['you', 'Name, harmless first button, no scrolling, focus after deleting, message, empty returnValue.']
      ] } }
    ],
    mistakes: [
      { wrong: '`<dialog open>` or `show()`.', right: 'Not modal. Use `showModal()`.' },
      { wrong: '`aria-modal="true"` keeps the focus inside.', right: 'It is only information. `showModal()` or `inert` do it.' },
      { wrong: 'Relying on `returnValue` being empty after Escape.', right: 'It keeps the last answer. Reset it before opening.' },
      { wrong: 'After deleting, the focus is nowhere.', right: 'Set it to the next row.' },
      { wrong: '"Are you sure?" with "Yes" and "No".', right: 'The whole question, and buttons that say what they do.' },
      { wrong: '`role="alertdialog"` for an ordinary form.', right: 'It announces something urgent. Forms and details are a normal `dialog`.' }
    ],
    say: [
      'A modal has five duties: the focus goes in, the name is read out, the page behind is closed, Escape works, and afterwards the focus is where it was.',
      'I take `<dialog>` with `showModal()`. Then the browser does most of it: top layer, inert page, Escape and focus back.',
      'I add a name with `aria-labelledby`, the first focus on the harmless button, and no scrolling behind it.',
      'Two traps: `returnValue` survives Escape, so I reset it. And if the button that opened it was deleted, I set the focus myself.'
    ],
    follow: [
      ['Should a click beside it close the window?', 'With information yes. With a question that needs an answer, or with a form, rather not: a wrong click loses the work.'],
      ['How do you test it?', 'With the keyboard only, then with a screen reader. Automatically with Playwright: open, press Tab ten times, the focus must always be in the dialog.'],
      ['May a dialog open another one?', 'Yes, the last one lies on top, and the first one becomes inert as well. But mostly it is a sign that the first one wants too much.'],
      ['When do you not use a modal at all?', 'If you can undo it. "Deleted. Undo" is quicker for everybody than a question each time.'],
      ['What is the difference between `dialog` and `alertdialog`?', '`alertdialog` interrupts and demands an answer, for example before deleting. The screen reader also reads the description at once. It needs a name and a description.']
    ],
    quiz: [
      ['Which of the three ways is modal?', 'Only `showModal()`.'],
      ['What does `inert` do?', 'No focus, no click, not read out.'],
      ['Which button gets the first focus with a dangerous question?', 'The harmless one.'],
      ['Why reset `returnValue`?', 'After Escape the old answer is still in it.'],
      ['Where does the focus go if the button is gone?', 'To the next row, chosen by you.'],
      ['What must you still prevent yourself?', 'Scrolling of the page behind.'],
      ['Which attribute points to the explanation in an `alertdialog`?', '`aria-describedby`.']
    ],
    takeaways: [
      '`showModal()`, not `open`.',
      'The page behind is really closed.',
      'A name and clear buttons.',
      'First focus on the harmless one.',
      'Know where the focus goes afterwards.'
    ],
    figures: [
      {
        id: 'layers', viewBox: '0 0 360 180', title: 'Three levels',
        desc: 'Page inert below, backdrop, dialog in the top layer.',
        caption: 'The dialog lies above everything. The page below cannot be reached by any way.',
        svg: `<rect class="f-grey d-dash" x="10" y="98" width="240" height="70" rx="8"/>${T(130, 128, 'page', 'd-bold d-mid')}${T(130, 148, 'inert: no Tab, no click', 'd-dim d-small d-mid')}<rect class="f-grey" x="40" y="54" width="240" height="38" rx="8"/>${T(160, 78, 'backdrop', 'd-dim d-small d-mid')}${B(90, 8, 240, 40, 'f-green', 'dialog in the top layer')}`
      }
    ],
    steppers: [
      {
        id: 'inert', viewBox: '0 0 360 160', title: 'Where does Tab go?',
        desc: 'Closed: menu, delete, link. Open with showModal: keep, delete inside only. Closed: back at delete button.',
        svg: frames([[0, 'Before: Tab goes through the page. The focus is on "Delete bag".'], [1, 'Open: the page is inert. Tab only reaches the two buttons in the dialog.'], [2, 'Closed: the focus is back where it was.']].map(([n, t]) => [t, `${B(6, 20, 110, 40, n === 1 ? 'f-grey d-dash' : 'f-grey', 'menu')}${B(124, 20, 112, 40, n === 1 ? 'f-grey d-dash' : 'f-yellow', 'Delete bag')}${B(244, 20, 110, 40, n === 1 ? 'f-grey d-dash' : 'f-grey', 'link')}${n === 1 ? `<rect class="f-green" x="60" y="78" width="240" height="70" rx="8"/>` + B(74, 92, 100, 42, 'f-yellow', 'Keep') + B(186, 92, 100, 42, 'f-grey', 'Delete') : T(180, 110, n ? 'focus back' : 'focus here', 'd-dim d-small d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'The second Enter',
        intro: 'Someone presses Enter twice quickly on "Delete".',
        markup: `<div class="demo-controls"><label>First focus in the dialog <select class="se-f"><option value="0">Delete</option><option value="1">Keep</option></select></label><button type="button" class="se-g">Press Enter twice</button></div><div class="demo-stage"><b class="se-o"></b></div><p class="demo-readout se-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const show = (o, r) => { G.put($('.se-o'), o); G.put($('.se-r'), r); };
          $('.se-g').addEventListener('click', () => { show('Dialog is open', 'First Enter: the question appears.'); setTimeout(() => $('.se-f').value === '0' ? show('Deleted', 'Second Enter: it was on "Delete". Nobody has read the question.') : show('Kept', 'Second Enter: it was on "Keep". Nothing has happened.'), 700); });
          const r = () => show('The bag is in the list', 'The focus is on the button of the page.'); $('.se-f').addEventListener('change', r); r();
        },
        read: 'The question only protects if the quick answer is the harmless one.'
      },
      {
        title: 'What is in returnValue?',
        intro: 'Open the dialog several times and answer differently.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="rv-c"> reset before opening</label><button type="button" data-a="delete">Open, then Delete</button><button type="button" data-a="keep">Open, then Keep</button><button type="button" data-a="">Open, then Escape</button></div><div class="demo-stage"><p>returnValue: <code class="rv-o"></code></p></div><p class="demo-readout rv-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let v = '';
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { if ($('.rv-c').checked) v = ''; const old = v; if (b.dataset.a) v = b.dataset.a; G.put($('.rv-o'), "'" + v + "'"); G.put($('.rv-r'), v === 'delete' ? (b.dataset.a ? 'Deletes, as wanted.' : 'Deletes, although Escape was pressed! The answer is from last time.') : old && !b.dataset.a ? 'An old answer, this time harmless.' : 'Nothing is deleted.'); });
          G.put($('.rv-o'), "''"); G.put($('.rv-r'), 'Not opened yet.');
        },
        read: 'First Delete, then Escape, without the tick. That is the mistake that nobody finds when trying it once.'
      }
    ],
    prereqs: [['keyboard-navigation-focus', 'how the focus moves'], ['z-index-stacking-contexts', 'why z-index is not enough'], ['custom-modal-overlay', 'the same window by hand']],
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
      ['web-platform-tests: tests for returnValue', 'https://github.com/web-platform-tests/wpt/blob/master/html/semantics/interactive-elements/the-dialog-element/dialog-return-value.html'],
      ['W3C APG: Alert and Message Dialogs', 'https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/']
    ],
    portal: {
      good: ['`showModal()` gives you the top layer, an inert page, focus in, Escape and focus back. `show()` and the attribute `open` are not modal. You add a name (`aria-labelledby`), a harmless first focus, and no scrolling behind it.', '`returnValue` survives Escape, so reset it before opening. If the button that opened it was deleted, set the focus to the next row. All ways out end in the event `close`.'],
      code: { lang: 'html', tags: ['accessibility', 'dialog', 'inert', 'focus'], src: "<dialog id=\"box\" aria-labelledby=\"q\">\n  <h2 id=\"q\">Delete the bag?</h2>\n  <form method=\"dialog\">\n    <button value=\"keep\" autofocus>Keep</button>\n    <button value=\"delete\">Delete</button>\n  </form>\n</dialog>\n<script>\n  box.returnValue = '';                 // the old answer would survive Escape\n  box.showModal();                      // not show(), not the attribute open\n  box.addEventListener('close', () => { if (box.returnValue === 'delete') deleteBag(); }, { once: true });\n</script>" }
    }
  });
})();
