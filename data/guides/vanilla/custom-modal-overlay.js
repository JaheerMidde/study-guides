(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('custom-modal-overlay', {
    schema: 3,
    id: 'custom-modal-overlay',
    track: 'vanilla',
    order: 7,
    level: 'Medium',
    title: 'Custom Modal Overlay (native DOM, accessible)',
    concepts: ['dom', 'accessibility', 'focus', 'events'],
    verified: '2026-12-29',
    goal: 'After this guide you can build a modal window that works with mouse, keyboard and screen reader, and you know when `<dialog>` does the work for you.',
    ask: ['Build an accessible **modal** with plain HTML, CSS and JavaScript.', 'What does **`<dialog>`** with `showModal()` give you, and what is left for you to do?', 'How do you keep the **keyboard** inside, and where does the **focus** go afterwards?', 'How do you close on a click outside, but **not** if someone drags out of a text field?'],
    plain: 'A window opens over the page, and you must answer it first. What must be right so that everybody can use it?',
    start: {
      know: 'You can write HTML and CSS, and register listeners.',
      need: 'Showing a box is easy. The difficult part is what you **do not see**: where is the keyboard, what does a screen reader say, what happens to the page behind?'
    },
    words: [
      ['Modal', 'A window that blocks the page behind it until it is closed.'], ['Backdrop', 'The dark layer behind the window.'], ['Focus', 'The element that receives the keyboard input.'], ['Focus trap', 'Tab stays inside the window.'], ['inert', 'An attribute: this part cannot be used.'], ['Top layer', 'A layer of the browser above everything else.'], ['Opener', 'The button that opened the window.'], ['Accessible name', 'What a screen reader reads out as the title.'],
      ['allow-discrete', 'Lets a property that has no steps in between, such as display, take part in a transition.']
    ],
    big: [
      { figure: 'parts' },
      { table: { title: 'What a good modal does', head: ['When', 'What'], rows: [['Opening', 'move the focus into the window'], ['While open', 'Tab stays inside, the page behind is blocked and does not scroll'], ['Closing', 'with a button, with Escape, perhaps with a click outside'], ['Afterwards', 'the focus returns to the button that opened it']] } }
    ],
    lesson: [
      {
        title: 'Start with <dialog>',
        body: [
          { word: ['Modal', 'HTML has its own element for it: `<dialog>`. With `showModal()` it opens as a modal.'] },
          { play: { id: 'native', title: 'Try it: the native dialog', html: '<button id="open">Delete…</button>\n\n<dialog id="box" aria-labelledby="t">\n  <h2 id="t">Delete the product?</h2>\n  <form method="dialog">\n    <button value="no">Cancel</button>\n    <button value="yes">Delete</button>\n  </form>\n</dialog>\n<p id="out" aria-live="polite"></p>\n\n<style>\n  dialog { border: 1px solid #888; border-radius: 8px; padding: 1rem; }\n  dialog::backdrop { background: rgb(0 0 0 / .5); }\n</style>\n<script>\nconst box = document.querySelector(\'#box\');\ndocument.querySelector(\'#open\').addEventListener(\'click\', () => {\n  box.returnValue = \'no\';\n  box.showModal();\n});\nbox.addEventListener(\'close\', () => {\n  document.querySelector(\'#out\').textContent = \'Answer: \' + box.returnValue;\n});\n<\/script>', run: true, height: 260, task: 'Open it and press Tab several times, then Escape. Where is the focus afterwards?' } },
          { word: ['Top layer', 'The browser puts it above everything else. No `z-index` is needed.'] },
          { word: ['Backdrop', 'You style the dark layer with `::backdrop`.'] },
          { lines: { title: 'What you get for nothing', lang: 'text', rows: [
            ['focus in', 'It moves into the window when opening.'],
            ['the page behind', 'It cannot be clicked or reached with Tab.'],
            ['Escape', 'closes it.'],
            ['focus back', 'It returns to the button.'],
            ['method="dialog"', 'A button closes the window, and its `value` becomes `returnValue`.']
          ] } },
          { think: { q: 'Why do we set `returnValue = \'no\'` before opening?', a: 'The old answer remains otherwise. If you answer "yes" and next time close with Escape, "yes" would still be there.' } }
        ]
      },
      {
        title: 'What is still missing',
        body: [
          { word: ['Accessible name', '`aria-labelledby="t"` connects the window with its heading. Without it, a screen reader only says "dialog".'] },
          { ordered: ['**The name:** `aria-labelledby`.', '**Scrolling:** the page behind can still be scrolled. With CSS: `html:has(dialog[open]) { overflow: hidden; }`.', '**Click outside:** does nothing at first. You can switch it on.', '**Unsaved text:** Escape closes without asking.'] },
          'The first focus also deserves a thought. For a dangerous question, put `autofocus` on **Cancel**. Anyone who presses Enter too quickly then deletes nothing.',
          { think: { q: 'Which element should get the focus in a window with a form?', a: 'Mostly the first field. For a long text, rather the heading (with `tabindex="-1"`), so that reading begins at the top.' } },
          '**How a screen reader gets to the name.** A screen reader does not read the HTML. The browser builds a second tree for it, the **accessibility tree**, with a role and a name for each part. `<dialog>` gives the role "dialog". The name comes from the element to which `aria-labelledby` points.',
          'So when the window opens, the user hears "Delete the product?, dialog". Without the name it is only "dialog", and nobody knows what is being asked.'
        ]
      },
      {
        title: 'Built by hand: the box',
        body: [
          'In interviews people often ask: "and without `<dialog>`?" Then you must do everything from the list yourself. First the structure:',
          { code: { label: 'the structure', lang: 'html', src: "<body>\n  <main>… the page …</main>\n\n  <div class=\"backdrop\">\n    <div role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"t\" tabindex=\"-1\">\n      <h2 id=\"t\">Delete the product?</h2>\n      <button>Cancel</button>\n      <button>Delete</button>\n    </div>\n  </div>\n</body>" } },
          { lines: { title: 'The attributes', lang: 'html', rows: [
            ['role="dialog"', 'Tells the screen reader what it is.'],
            ['aria-modal="true"', 'Everything else is blocked. This is only an **announcement**, it blocks nothing.'],
            ['aria-labelledby="t"', 'The name.'],
            ['tabindex="-1"', 'The box can receive the focus by script if there is no button.']
          ] } },
          'The window stands directly in `<body>`, **beside** the page and not inside it. You will see why in the next step.',
          { think: { q: 'Why does `aria-modal` alone not help keyboard users?', a: 'It changes only what a screen reader announces. Tab still wanders into the page behind.' } }
        ]
      },
      {
        title: 'Block the page, hold the focus',
        body: [
          { word: ['inert', '`main.inert = true` blocks everything in it: no click, no Tab, invisible for the screen reader. Therefore the window must stand beside it.'] },
          { word: ['Focus', '`box.querySelector(\'button\').focus()` moves it in.'] },
          { word: ['Focus trap', 'After the last button, Tab should go to the first one again. So we handle only the **two ends**:'] },
          { stepper: 'trap' },
          { lines: { title: 'Only the ends', lang: 'js', rows: [
            ["const all = [...box.querySelectorAll('button, input, a[href], select, textarea')]", 'Search again at every Tab, because fields can appear or disappear.'],
            ["  .filter(el => !el.disabled);", 'Leave out what is switched off. It cannot get the focus.'],
            ['if (e.shiftKey && document.activeElement === all[0])', 'Backwards at the first one …'],
            ['  { e.preventDefault(); all.at(-1).focus(); }', '… jump to the last one.'],
            ['if (!e.shiftKey && document.activeElement === all.at(-1))', 'Forwards at the last one …'],
            ['  { e.preventDefault(); all[0].focus(); }', '… jump to the first one.']
          ] } },
          { think: { q: 'Why not handle every Tab yourself?', a: 'The browser knows the right order, also for groups of radio buttons. Only at the ends does it need help.' } }
        ]
      },
      {
        title: 'Close it without an accident',
        body: [
          'Escape is simple. The click outside has a trap: someone marks text in a field, drags too far, and releases the mouse **outside**. The browser then reports a click on the backdrop, and the window with all the text is gone.',
          { figure: 'drag' },
          'So remember where the button was **pressed**. Close only if both, pressing and releasing, were on the backdrop:',
          { code: { label: 'close.js', lang: 'js', src: "let pressedOutside = false;\n\nbackdrop.addEventListener('pointerdown', e => {\n  pressedOutside = e.target === backdrop;\n});\nbackdrop.addEventListener('click', e => {\n  if (e.target === backdrop && pressedOutside) close();\n});" } },
          { demo: 0 },
          { think: { q: 'Should a window with a long form close on a click outside at all?', a: 'Better not. The gain is small, and the loss can be large. At least ask first if something has been typed.' } }
        ]
      },
      {
        title: 'Tidy up in the right order',
        body: [
          { word: ['Opener', 'Before opening, remember who had the focus: `const opener = document.activeElement`.'] },
          'When closing, the order counts:',
          { ordered: ['Remove the listeners.', 'Remove the window.', '`main.inert = false`.', 'Allow scrolling again.', '**Only now** `opener.focus()`.'] },
          'If you call `focus()` before `inert = false`, nothing happens: an element in an inert part cannot receive the focus.',
          { think: { q: 'The opener was the delete button of a row, and the row is now gone. Where should the focus go?', a: 'To a sensible place nearby: the next row or the heading of the list. Otherwise it lands at the very top of the page.' } }
        ]
      },
      {
        title: 'Animation when closing',
        body: [
          'Fading **in** is easy: the box is on the page, and a CSS animation runs. Fading **out** is the interesting part. `remove()` takes the box away at once, so there is nothing left that could fade.',
          'The solution by hand has three steps: **mark** the box as closing, **wait** until its animation is over, and only then **remove** it.',
          { play: { id: 'fade', title: 'Try it: fade in and out', run: true, height: 230, task: 'Close it and watch it fade. Then remove the line with `await`.', html: "<button id=\"open\">Open</button>\n\n<style>\n  .box { position: fixed; inset: 0; margin: auto; width: 180px; height: 110px; padding: 1rem;\n         background: Canvas; color: CanvasText; border: 1px solid #888; border-radius: 8px;\n         animation: come .3s; }\n  .box.closing { animation: go .3s forwards; }\n  @keyframes come { from { opacity: 0; transform: translateY(12px); } }\n  @keyframes go { to { opacity: 0; transform: translateY(12px); } }\n  @media (prefers-reduced-motion: reduce) { .box, .box.closing { animation: none; } }\n</style>\n<script>\nconst opener = document.querySelector('#open');\n\nopener.addEventListener('click', () => {\n  const box = document.createElement('div');\n  box.className = 'box';\n  box.innerHTML = '<p>Finished?</p><button>Close</button>';\n  document.body.append(box);\n  const button = box.querySelector('button');\n  button.focus();\n\n  button.addEventListener('click', async () => {\n    opener.focus();                       // usable again at once\n    box.inert = true;                     // a second click does nothing\n    box.classList.add('closing');         // 1. mark\n    await Promise.allSettled(box.getAnimations().map(a => a.finished));   // 2. wait\n    box.remove();                         // 3. remove\n    console.log('removed');\n  });\n});\n</script>" } },
          { lines: { title: 'The line with await', lang: 'js', rows: [
            ['box.getAnimations()', 'A list of all animations and transitions that are running on this element.'],
            ['a.finished', 'A promise for each one. It is fulfilled when the animation has ended.'],
            ['Promise.allSettled(…)', 'Wait for all of them. `allSettled`, because the promise **fails** if an animation is cancelled, and the box must go then as well.'],
            ['an empty list', 'If there is no animation, it is finished at once. So this also works for people who have switched off motion.']
          ] } },
          '**Why not `setTimeout(remove, 300)`?** Then the time stands in two places, in the CSS and in the script. Someone changes one of them, and the box disappears too early or hangs around. The event `animationend` has another trap: without an animation it **never** comes, and the box stays for ever.',
          'Note the order: unlock the page and return the focus **at once**, not only after the animation. The user should not have to wait for a decoration.',
          '**With `<dialog>`** there is a way in CSS alone. The difficulty is that `close()` sets `display: none` at once, and `display` has no steps in between:',
          { word: ['allow-discrete', 'Tells the browser: switch `display` only at the **end** of the transition when closing. Until then the window stays visible and can fade.'] },
          { code: { label: 'dialog.css', lang: 'css', src: "dialog {\n  opacity: 0;\n  transition: opacity .3s, display .3s allow-discrete, overlay .3s allow-discrete;\n}\ndialog[open] {\n  opacity: 1;\n}\n@starting-style {\n  dialog[open] { opacity: 0; }\n}", notes: ['**`dialog`** without `[open]` is the closed state, to which it fades.', '**`overlay`** keeps the window in the top layer until the end. The browser controls this property. You may only name it in the transition.', '**`@starting-style`** says from where the opening begins. A transition needs an old value, and a new element has none.', 'A browser that does not know one of these lines leaves it out. Then the window appears or disappears at once, and everything still works.'] } },
          { think: { q: 'Someone presses "Delete", and while the window is fading out, presses again. What happens?', a: 'With `box.inert = true` nothing. Without this line, the second click would count, and perhaps two orders to delete are sent.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Several windows', body: [
        'With `<dialog>` it works by itself: Escape closes only the top one. By hand you need a list of the open windows, and only the last one may react. Better: avoid windows over windows.'
      ] },
      { title: 'closedby', body: [
        'New: `<dialog closedby="any">` closes on a click outside, without a script. Not every browser knows it yet. So check it, and keep a close button in any case.'
      ] },
      { title: 'Popover instead of modal', body: [
        'For a small menu or a hint, the page need not be blocked. For this there is the attribute `popover`. It is also in the top layer, but does not block anything.'
      ] },
      { title: 'Is a window needed at all?', body: [
        '"Really delete?" is clicked away without reading. Often it is friendlier to delete at once and offer "Undo" for a few seconds.'
      ] }
    ],
    walk: [
      'The complete version by hand. Open it and use only the keyboard:',
      { play: { id: 'full', title: 'A modal by hand', html: '<main>\n  <button id="open">Delete…</button>\n  <a href="#x">A link behind it</a>\n  <p id="out" aria-live="polite"></p>\n</main>\n\n<style>\n  .backdrop { position: fixed; inset: 0; display: grid; place-items: center; background: rgb(0 0 0 / .5); }\n  .box { background: Canvas; color: CanvasText; padding: 1rem; border-radius: 8px; }\n</style>\n<script>\nfunction openModal(title) {\n  return new Promise(resolve => {\n    const opener = document.activeElement;\n    const main = document.querySelector(\'main\');\n    const backdrop = document.createElement(\'div\');\n    backdrop.className = \'backdrop\';\n    backdrop.innerHTML = `\n      <div class="box" role="dialog" aria-modal="true" aria-labelledby="t">\n        <h2 id="t"></h2>\n        <button data-answer="no">Cancel</button>\n        <button data-answer="yes">Delete</button>\n      </div>`;\n    backdrop.querySelector(\'#t\').textContent = title;\n    document.body.append(backdrop);\n    main.inert = true;\n    document.documentElement.style.overflow = \'hidden\';\n    backdrop.querySelector(\'button\').focus();\n\n    function close(answer) {\n      backdrop.remove();\n      main.inert = false;\n      document.documentElement.style.overflow = \'\';\n      opener.focus();\n      resolve(answer);\n    }\n\n    backdrop.addEventListener(\'keydown\', e => {\n      if (e.key === \'Escape\') return close(\'no\');\n      if (e.key !== \'Tab\') return;\n      const all = [...backdrop.querySelectorAll(\'button:not(:disabled)\')];\n      const end = e.shiftKey ? all[0] : all.at(-1);\n      if (document.activeElement !== end) return;\n      e.preventDefault();\n      (e.shiftKey ? all.at(-1) : all[0]).focus();\n    });\n\n    let outside = false;\n    backdrop.addEventListener(\'pointerdown\', e => { outside = e.target === backdrop; });\n    backdrop.addEventListener(\'click\', e => {\n      if (e.target.dataset.answer) close(e.target.dataset.answer);\n      else if (e.target === backdrop && outside) close(\'no\');\n    });\n  });\n}\n\ndocument.querySelector(\'#open\').addEventListener(\'click\', async () => {\n  const answer = await openModal(\'Delete the product?\');\n  document.querySelector(\'#out\').textContent = \'Answer: \' + answer;\n});\n<\/script>', run: true, height: 260, task: 'Remove `main.inert = true`. Can you still reach the link behind it with the mouse?' } },
      { lines: { title: 'Read along', lang: 'js', rows: [
        ['return new Promise(…)', 'Anyone who opens the window can write `await openModal(…)` and gets the answer.'],
        ['textContent = title', 'Never put foreign text into `innerHTML`.'],
        ['close(…)', 'One single way out for all buttons, keys and clicks.'],
        ['listeners on backdrop', 'They disappear together with it.']
      ] } },
      { demo: 1 }
    ],
    mistakes: [
      { wrong: 'A dark layer with a high `z-index` is a modal.', right: 'The page behind can still be used with the keyboard. You need `inert` or `showModal()`.' },
      { wrong: '`aria-modal="true"` blocks the page.', right: 'It only announces it.' },
      { wrong: 'Closing at every click on the backdrop.', right: 'Check also where the mouse was pressed.' },
      { wrong: 'First `opener.focus()`, then tidying up.', right: 'First `inert = false`, then the focus.' },
      { wrong: '`dialog.show()` for a modal.', right: '`show()` opens it without blocking. Use `showModal()`.' },
      { wrong: '`setTimeout(remove, 300)` for fading out.', right: 'Wait for the animation itself: `getAnimations()` and `finished`. It is also right if there is none.' }
    ],
    say: [
      'In a project I use `<dialog>` with showModal. It gives me the top layer, the blocked page, Escape, and the focus going in and back. I add a name and block scrolling.',
      'By hand, the window stands beside the page in body, with role dialog, aria-modal and a name. The page becomes inert, the focus moves in, and I handle Tab only at the two ends.',
      'There is a single close function. It does the cleanup, removes `inert`, and only then returns the focus. For a click outside I check pressing and releasing, so that nobody loses text while marking it.'
    ],
    follow: [
      ['How do you test it?', 'With the keyboard: open with Enter, Tab once around, Escape, and check where the focus is. This also works as an automatic test in Playwright.'],
      ['And in React?', 'The same `<dialog>`, with a ref and `showModal()` in an effect. For a window of your own, `createPortal` puts it into `body`.'],
      ['Why should the function return a promise?', 'Then the code reads like a question: `if (await confirm(…))`. Cancelling is a normal answer, not an error.'],
      ['The page jumps when scrolling is blocked. Why?', 'The scrollbar disappears, and the page becomes wider. `scrollbar-gutter: stable` keeps the space free.'],
      ['How do you animate the closing of a modal?', 'I mark it as closing, wait for `getAnimations()` with `finished`, and only then remove it. The focus goes back at once. With `<dialog>` it also works in CSS, with `allow-discrete` and `@starting-style`.']
    ],
    quiz: [
      ['Which method opens a `<dialog>` as a modal?', '`showModal()`'],
      ['What does `inert` do?', 'It blocks clicks, focus and screen readers for this part.'],
      ['Where does the focus go after closing?', 'Back to the opener.'],
      ['At which two places do you handle Tab?', 'At the first and at the last element.'],
      ['Why remember `pointerdown`?', 'So that dragging out of a field does not close the window.'],
      ['What must happen before `opener.focus()`?', '`inert` must be switched off.'],
      ['Why can you not simply call `remove()` for fading out?', 'The element is gone at once, and nothing is left to fade.'],
      ['What is the danger of `animationend`?', 'Without an animation it never comes, for example if the user has switched off motion.']
    ],
    takeaways: [
      'First choice: `<dialog>` and `showModal()`.',
      'Always give it a name.',
      'Focus in, held, and back again.',
      '`inert` really blocks, `aria-modal` only announces.',
      'One close function, with the right order.',
      'Fading out: mark, wait, remove. The focus goes back at once.'
    ],
    figures: [
      {
        id: 'parts', viewBox: '0 0 360 210', title: 'The parts of a modal',
        desc: 'The page at the back is inert. Above it lies the backdrop, and in the middle the window with title and two buttons.',
        caption: 'From back to front: page, backdrop, window.',
        svg: `${B(8, 8, 250, 180, 'f-grey', '')}${T(20, 28, 'page (inert)', 'd-dim d-small d-text')}${B(28, 40, 210, 134, 'f-blue', '')}${T(40, 58, 'backdrop', 'd-dim d-small d-text')}${B(54, 68, 158, 90, 'f-yellow', '')}${T(133, 92, 'Delete it?', 'd-bold d-mid')}${B(62, 112, 68, 34, 'f-green', 'Cancel')}${B(136, 112, 68, 34, 'f-red', 'Delete')}${T(272, 84, 'role', 'd-text')}${T(272, 104, 'name', 'd-text')}${T(272, 124, 'focus inside', 'd-text')}${T(272, 144, 'Escape', 'd-text')}`
      },
      {
        id: 'drag', viewBox: '0 0 360 170', title: 'Pressed inside, released outside',
        desc: 'The mouse is pressed in the text field inside the window and released on the backdrop. The browser reports a click on the backdrop.',
        caption: 'This must not close the window.',
        svg: `${B(8, 8, 344, 154, 'f-blue', '')}${T(20, 28, 'backdrop', 'd-dim d-small d-text')}${B(40, 38, 180, 112, 'f-yellow', '')}${T(56, 60, 'window', 'd-dim d-small d-text')}${B(56, 72, 146, 40, 'f-grey', 'my long text')}${A('M204 90 L286 76')}${T(290, 62, 'released', 'd-bold d-mid')}${T(130, 138, 'pressed', 'd-bold d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'trap', viewBox: '0 0 360 130', title: 'Tab goes round in a circle',
        desc: 'Focus on the field, then on Cancel, then on Save. At the next Tab it jumps to the field again.',
        svg: frames([
          ['The window opens. The focus is on the first field.', `${B(8, 24, 108, 48, 'f-green', 'field', 'focus')}${B(126, 24, 108, 48, 'f-grey', 'Cancel')}${B(244, 24, 108, 48, 'f-grey', 'Save')}`],
          ['Tab: the browser moves it to Cancel. We do nothing.', `${B(8, 24, 108, 48, 'f-grey', 'field')}${B(126, 24, 108, 48, 'f-green', 'Cancel', 'focus')}${B(244, 24, 108, 48, 'f-grey', 'Save')}`],
          ['Tab: on to Save. This is the last one.', `${B(8, 24, 108, 48, 'f-grey', 'field')}${B(126, 24, 108, 48, 'f-grey', 'Cancel')}${B(244, 24, 108, 48, 'f-green', 'Save', 'focus')}`],
          ['Tab at the last one: now we step in and jump to the first.', `${A('M298 76 V104 H62 V78')}${B(8, 24, 108, 48, 'f-green', 'field', 'focus')}${B(126, 24, 108, 48, 'f-grey', 'Cancel')}${B(244, 24, 108, 48, 'f-grey', 'Save')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Does it close?',
        intro: 'Where is the mouse pressed, and where is it released?',
        markup: `<div class="demo-controls"><label>Pressed <select class="dc-d"><option value="in">inside, in the text field</option><option value="out">on the backdrop</option></select></label><label>Released <select class="dc-u"><option value="out">on the backdrop</option><option value="in">inside, in the text field</option></select></label></div><div class="demo-stage"><p>Simple version: <b class="dc-a"></b></p><p>Careful version: <b class="dc-b"></b></p></div><p class="demo-readout dc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const d = $('.dc-d').value, u = $('.dc-u').value, a = d === 'out' || u === 'out', b = d === 'out' && u === 'out'; G.put($('.dc-a'), a ? 'closes' : 'stays open'); G.put($('.dc-b'), b ? 'closes' : 'stays open'); G.put($('.dc-r'), a !== b ? 'Here the simple version would lose your text.' : b ? 'A real click outside. Closing is right.' : 'Everything happened inside.'); }
          $('.dc-d').addEventListener('change', draw); $('.dc-u').addEventListener('change', draw); draw();
        },
        read: 'If pressing and releasing are at different places, the browser reports the click on the element that contains both: the backdrop.'
      },
      {
        title: 'Native or by hand?',
        intro: 'Who takes care of it if you use showModal()?',
        markup: `<div class="demo-stage"><b class="nh-q"></b></div><div class="demo-controls"><button type="button" data-a="browser">The browser</button><button type="button" data-a="me">I do</button><button type="button" class="nh-n">Next</button></div><p class="demo-readout nh-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['The page behind cannot be used', 'browser', 'showModal() makes everything else inert.'], ['The window has a name', 'me', 'Use aria-labelledby with the heading.'], ['Escape closes it', 'browser', 'It is built in. Listen to close to react to it.'], ['The page behind does not scroll', 'me', 'One line of CSS with overflow: hidden.'], ['The focus goes back to the button', 'browser', 'It remembers who had it before.'], ['Asking before typed text is lost', 'me', 'Listen to the event cancel and call preventDefault().']]; let at = 0;
          function draw() { G.put($('.nh-q'), Q[at][0]); G.put($('.nh-r'), 'Point ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.nh-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'No. ') + Q[at][2]));
          $('.nh-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Three of six are done by the browser. That is why it is the first choice.'
      }
    ],
    prereqs: [['accessibility-basics', 'focus and names'], ['js-dom-events', 'targets and `preventDefault`'], ['event-delegation-helper', 'one listener for several buttons']],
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
      ['Web platform status: dialog closedby', 'https://webstatus.dev/features/dialog-closedby'],
      ['MDN: Element.getAnimations()', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/getAnimations'],
      ['MDN: @starting-style', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@starting-style']
    ],
    portal: { good: ['Start with `<dialog>` and `showModal()`: top layer, inert page, focus in and back, Escape. Add a name, the scroll lock, `closedby` and a question before text is lost.', 'By hand: `inert` on the other children of `body`, Tab only at the two ends, press and release both on the backdrop, and on closing first `inert` off, then the focus.'], code: { lang: 'js', tags: ['dom', 'accessibility', 'focus'], src: 'function close(answer = null) {\n  if (!stack.includes(me)) return;\n  stack.pop();\n  listeners.abort();\n  backdrop.remove();\n  for (const el of silenced) el.inert = false; // before the focus\n  if (!stack.length) unlockScroll();\n  (opener.isConnected ? opener : fallback()).focus();\n  resolve(answer);\n}' } },
  });
})();
