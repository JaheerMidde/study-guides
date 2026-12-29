(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('accessible-modal-component', {
    schema: 3,
    id: 'accessible-modal-component',
    track: 'machine',
    order: 23,
    level: 'Hard',
    title: 'Accessible Modal Dialog (focus trap, inert background, stacking)',
    concepts: ['react', 'accessibility', 'dialog', 'focus management', 'portals', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '60 min', needs: ['Focus moves in, stays in and returns', 'Background is inert and does not scroll', 'Escape and backdrop close it', 'Modals on top of modals'], hints: ['Which value decides whether the dialog is open: the `open` prop, or the state inside the browser\'s `<dialog>`? Let only one of them decide.', 'Call `showModal()` in a layout effect when `open` becomes true, and `close()` in the cleanup of that effect.', 'Listen for the `cancel` event, which Escape triggers. Prevent it and call `onClose`, so that the parent decides.'] },
    goal: 'After this guide you can build a `<Modal>` for React that stays in step with the browser, can lie above others, and survives the second press of Escape.',
    ask: ['May I use `<dialog>`, or should I build the trap by hand?', 'Can modals open on top of each other?', 'Should a click beside it close it?', 'Can something be running (saving) while it is open?'],
    plain: 'You want to write `<Modal open={open} onClose={…}>`. React says whether it is open. But the browser also wants a say: with Escape it closes the window **by itself**. Then React thinks "open", and the browser says "closed". The button that opens it does nothing any more. How do you keep both in step?',
    start: {
      know: 'You know `<dialog>` with `showModal()`, and effects in React. Two earlier guides covered the dialog itself. New here is the React component around it, with several windows.',
      need: 'There must be **one** boss. In React this is the state in the parent. So the component translates in both directions: if the state changes, it tells the browser. If the browser wants to close, it **asks** the parent.'
    },
    words: [
      ['Controlled', 'The parent holds the state, the component only asks for changes.'], ['showModal', 'Opens the dialog in the top layer.'], ['cancel', 'Event: the browser wants to close, for example with Escape.'], ['close', 'Event: it is closed.'], ['Layout effect', 'An effect that runs before the picture is shown.'], ['Backdrop click', 'A click beside the window.'], ['Stack', 'Several windows on top of each other.'], ['Scroll lock', 'The page behind does not scroll.'], ['inert', 'Not usable.'], ['StrictMode', 'Runs effects twice in development, to find mistakes.']
    ],
    big: [
      { figure: 'both' },
      { ordered: ['The state opens and closes.', 'Escape becomes a question.', 'If the browser closes nevertheless.', 'Recognise a click beside it.', 'Several on top of each other.', 'By hand, without `<dialog>`.'] }
    ],
    lesson: [
      {
        title: 'The state opens and closes',
        body: [
          { word: ['Controlled', 'The parent has `open`. The modal has no state of its own. It only says: "Somebody wants to close me."'] },
          { word: ['Layout effect', 'Opening is a call to the browser, so it belongs in an effect. `useLayoutEffect` runs before the picture appears, so nothing flickers:'] },
          { word: ['showModal', 'Opens it. The cleanup function closes it again:'] },
          { code: { label: 'first version', lang: 'jsx', src: "function Modal({ open, title, onClose, children }) {\n  const ref = useRef(null);\n\n  useLayoutEffect(() => {\n    if (!open) return;\n    const dialog = ref.current;\n    dialog.showModal();\n    return () => dialog.close();\n  }, [open]);\n\n  return (\n    <dialog ref={ref} aria-label={title}>\n      <h2>{title}</h2>\n      {children}\n      <button onClick={onClose}>Close</button>\n    </dialog>\n  );\n}" } },
          { lines: { title: 'Look at the button', lang: 'jsx', rows: [
            ['onClick={onClose}', 'It asks the parent.'],
            ['not: ref.current.close()', 'Then the browser would be closed, and the state still `true`.']
          ] } },
          { think: { q: 'Why does the cleanup also help if the whole component is removed?', a: 'React runs it then as well, while the element is still there. So the dialog closes properly, and the focus goes back.' } }
        ]
      },
      {
        title: 'What `showModal()` does for you',
        body: [
          'One line does a surprising amount of work. If you know these points, you can later also build it by hand, and you know what is missing if somebody uses a `<div>`:',
          { table: { title: 'The work of the browser', head: ['Duty', 'What happens'], rows: [
            ['in front of everything', 'the dialog goes into the top layer. No `z-index` is needed.'],
            ['the rest is blocked', 'everything outside is inert: no click, no focus, not read out'],
            ['focus in', 'the first control in the dialog gets the focus, or the one with `autofocus`'],
            ['Escape', 'sends `cancel`, then closes'],
            ['focus back', 'after closing, the element that had it before gets it again'],
            ['area behind it', '`::backdrop`, which you can colour'],
            ['role', 'a screen reader says "dialog" and its name']
          ] } },
          'One thing it does **not** do: the page behind it can still be scrolled with the wheel. That is why there is the CSS line with `html:has(dialog:modal)`.',
          'And there are three ways to open a dialog. They look alike and are very different:',
          { table: { title: 'Three ways', head: ['Way', 'In front of everything?', 'Rest blocked?'], rows: [
            ['`dialog.showModal()`', 'yes', '**yes**'],
            ['`dialog.show()`', 'no', 'no'],
            ['the attribute `open` in the HTML', 'no', 'no']
          ] } },
          'So `<dialog open={open}>` in React looks nice and is wrong for a modal. It shows the box, but the page behind it stays usable, and Escape does nothing.',
          { think: { q: 'Somebody opens with `show()` and puts a dark `<div>` behind it. What is missing?', a: 'With Tab one reaches the page behind the dark area, a screen reader reads it, and Escape does not work. It only looks like a modal.' } }
        ]
      },
      {
        title: 'Escape becomes a question',
        body: [
          { word: ['cancel', 'With Escape the browser first fires `cancel`, and then closes by itself. You can prevent this and ask the parent instead:'] },
          { code: { label: 'on the dialog', lang: 'jsx', src: "onCancel={event => {\n  if (event.target !== event.currentTarget) return;     // came from an inner one\n  event.preventDefault();                               // do not close by yourself\n  onClose('escape');                                    // ask\n}}" } },
          'Now the parent decides. If something is being saved right now, it simply does nothing, and the window stays open.',
          { stepper: 'ask' },
          { think: { q: 'Why does `onClose` get a reason such as `\'escape\'`?', a: 'So the parent can decide differently: with the "x" close at once, with Escape and unsaved text ask first.' } }
        ]
      },
      {
        title: 'Where should the focus go?',
        body: [
          'By default the first button gets the focus. Often this is the cross for closing. Is this good? It depends on what is in the window:',
          { table: { title: 'Focus at the beginning', head: ['Content', 'Best place', 'Why'], rows: [
            ['a form', 'the first field', 'one can type at once'],
            ['"Really delete?"', 'the button "Cancel"', 'Enter by accident does no harm'],
            ['a long text to read', 'the heading, with `tabIndex={-1}`', 'a screen reader begins at the top, and the page does not jump down']
          ] } },
          'In React, `autoFocus` on a field works differently from the HTML attribute. React calls `focus()` itself when the element is created. If the content is only created when the dialog opens, this fits.',
          { lines: { title: 'focus on the heading', lang: 'jsx', rows: [
            ['<h2 id={titleId} tabIndex={-1} autoFocus>{title}</h2>', '`tabIndex={-1}`: may have the focus, but is not a stop for Tab.']
          ] } },
          'And the way back? After closing, the browser gives the focus to the button that opened it. But what if this button does **not exist any more**? You delete a row with the "Delete" button in this very row. Then the focus falls to the beginning of the page.',
          { play: { id: 'back', title: 'Try it: where does the focus go?', task: 'Delete the last row (`c`). Where does the focus go then?', js: "// Which element gets the focus after the dialog has closed?\nfunction focusAfter(rows, deleted) {\n  const i = rows.indexOf(deleted);\n  const left = rows.filter(r => r !== deleted);\n  if (left.length === 0) return 'the heading of the list';       // nothing is left\n  return 'the button in row ' + (left[i] ?? left.at(-1));       // the next one, or the last one\n}\nconsole.log('b deleted:   ', focusAfter(['a', 'b', 'c'], 'b'));\nconsole.log('c deleted:   ', focusAfter(['a', 'b', 'c'], 'c'));\nconsole.log('only one row:', focusAfter(['a'], 'a'));" } },
          'The dialog cannot know this. So the parent decides it, after it has removed the row.',
          { think: { q: 'Why is "Cancel" the better start for "Really delete?"', a: 'Many people press Enter quickly when a window appears. The first button should then not destroy anything.' } }
        ]
      },
      {
        title: 'If the browser closes nevertheless',
        body: [
          'Browsers protect people from windows that cannot be left. If Escape is pressed **twice in a row**, the second one can no longer be prevented. The window is gone, without a question.',
          { word: ['close', 'But this event always comes. So use it as a safety net:'] },
          { play: { id: 'sync', title: 'Try it: in step or not', js: "function run(withNet) {\n  let state = true, browser = true;            // both open\n  const onClose = () => { state = false; };\n  const closedByBrowser = () => { browser = false; if (withNet && state && !browser) onClose(); };\n\n  closedByBrowser();                           // second Escape\n  const press = () => { if (state) return 'nothing happens (React: already open)'; state = browser = true; return 'opens'; };\n  return 'state ' + state + ', browser ' + browser + ' | button \"Open\": ' + press();\n}\nconsole.log('without a net:', run(false));\nconsole.log('with onClose: ', run(true));", task: 'Why does the button do nothing in the first case, although it calls `setOpen(true)`?' } },
          { word: ['StrictMode', 'One detail: in development React opens, closes and opens once more. The event `close` of this comes **late**, when the window has long been open again. So check whether it is **really** closed: `!event.currentTarget.open`.'] },
          { think: { q: 'So which condition stands in `onClose` of the dialog?', a: '`if (open && !event.currentTarget.open) onClose(\'browser\')`: the state says open, the browser says closed. Only then is there something to report.' } }
        ]
      },
      {
        title: 'A click beside it',
        body: [
          { word: ['Backdrop click', 'The dark surface belongs to the dialog. So a click there has the `<dialog>` itself as its target. If you put the content into a `<div>` that fills everything, you can tell the two apart.'] },
          'But there is a trap: somebody marks text in a field, pulls the mouse out and lets go **outside**. The browser reports a click on the dialog. The window closes, and the text is gone. So remember where the press **began**:',
          { play: { id: 'press', title: 'Try it: where did it begin?', js: "function createBackdrop(close) {\n  let began = null;\n  return {\n    down: place => { began = place; },\n    click: place => { if (place === 'outside' && began === 'outside') close(); },\n  };\n}\nconst b = createBackdrop(() => console.log('  -> closes'));\n\nconsole.log('a real click outside');\nb.down('outside'); b.click('outside');\nconsole.log('marked text and let go outside');\nb.down('inside'); b.click('outside');\nconsole.log('click inside');\nb.down('inside'); b.click('inside');", task: 'And if somebody presses outside and lets go inside? What should happen?' } },
          'Newer browsers can do this by themselves: `<dialog closedby="any">`. As long as Safari does not know it, you need your own version.',
          { think: { q: 'With which modals should a click beside it **not** close?', a: 'With forms and with questions that need an answer. One wrong click would be too expensive.' } }
        ]
      },
      {
        title: 'Several on top of each other',
        body: [
          { word: ['Stack', 'A form is open, and "Discard?" opens above it. With `<dialog>` this works by itself: the last one is on top, the first one becomes inert. Escape reaches only the topmost one.'] },
          'But React has a peculiarity: it passes events upwards through the **components**. If the inner window lies in the outer one in JSX, the outer one also receives its `cancel` and `close`. Hence the line `if (event.target !== event.currentTarget) return`.',
          { word: ['Scroll lock', 'The usual way: remember `body.style.overflow`, set `hidden`, put it back when closing. With two windows the order goes wrong, and the page can never be scrolled again. One line of CSS knows it better:'] },
          { code: { label: 'modal.css', lang: 'css', src: "html:has(dialog:modal) { overflow: hidden; }" } },
          { demo: 0 },
          { think: { q: 'Why can this CSS line never get stuck?', a: 'It remembers nothing. As long as some modal dialog is open, it applies, and otherwise not.' } }
        ]
      },
      {
        title: 'By hand',
        body: [
          'Some interviewers say: "Now without `<dialog>`." Then you do the duties of the browser yourself:',
          { word: ['inert', 'Keep a list of the open windows. After each change: everything except the topmost one becomes inert.'] },
          { play: { id: 'hand', title: 'Try it: the stack by hand', js: "const page = { name: 'page', inert: false };\nconst stack = [];\nfunction update() {\n  const all = [page, ...stack], top = all.at(-1);\n  for (const part of all) part.inert = part !== top;\n  console.log(all.map(p => p.name + (p.inert ? ' (inert)' : ' (usable)')).join(' | '));\n}\nconst open = name => { stack.push({ name, inert: false }); update(); };\nconst close = () => { stack.pop(); update(); /* only now: set the focus back */ };\n\nupdate();\nopen('form');\nopen('discard?');\nclose();\nclose();", task: 'Where in `open` would you remember `document.activeElement`?' } },
          { lines: { title: 'The remaining duties', lang: 'text', rows: [
            ['a portal to the end of <body>', 'so that no overflow cuts it off'],
            ['role="dialog" aria-modal="true" aria-labelledby', 'name and role'],
            ['Escape: only the topmost one', 'one listener for all, not one per window'],
            ['closing: first remove inert, then focus', 'an inert button cannot take the focus']
          ] } },
          { demo: 1 },
          { think: { q: 'Which of the two versions do you take for real work?', a: '`<dialog>`. The version by hand shows in the interview that you know **what** it does for you.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Something is being saved', body: [
        'Give the parent the say: `onClose={() => { if (!saving) setOpen(false); }}`. Show it as well, for example by a button "Saving …". And if the browser closes nevertheless, go on saving and report the result on the page.'
      ] },
      { title: 'Open from everywhere', body: [
        'With a provider and `if (await confirm(\'Delete?\')) …`. Handy for short questions. Inside it is the same component. For windows with a form, stay with ordinary state.'
      ] },
      { title: 'The back button on the phone', body: [
        'Many expect that "Back" closes the window. Android with Chrome does this for `<dialog>` by itself. For large windows a separate address is often better.'
      ] },
      { title: 'Content only when open', body: [
        '`{open && children}` draws the content only when it is needed. In this way a form in it also begins empty each time.'
      ] }
    ],
    walk: [
      'The finished component:',
      { code: { label: 'Modal.jsx', lang: 'jsx', src: "import { useId, useLayoutEffect, useRef } from 'react';\n\nexport function Modal({ open, title, onClose, closeOnBackdrop = false, children }) {\n  const ref = useRef(null);\n  const beganOutside = useRef(false);\n  const id = useId();\n\n  useLayoutEffect(() => {\n    if (!open) return;\n    const dialog = ref.current;\n    if (!dialog.open) dialog.showModal();\n    return () => dialog.close();\n  }, [open]);\n\n  const self = event => event.target === event.currentTarget;       // not from an inner modal\n\n  return (\n    <dialog\n      ref={ref}\n      aria-labelledby={id}\n      onCancel={event => {\n        if (!self(event)) return;\n        event.preventDefault();\n        onClose('escape');\n      }}\n      onClose={event => {\n        if (self(event) && open && !event.currentTarget.open) onClose('browser');\n      }}\n      onPointerDown={event => { beganOutside.current = self(event); }}\n      onClick={event => {\n        if (closeOnBackdrop && self(event) && beganOutside.current) onClose('backdrop');\n      }}\n    >\n      {open && (\n        <div className=\"modal-body\">\n          <h2 id={id}>{title}</h2>\n          {children}\n        </div>\n      )}\n    </dialog>\n  );\n}" } },
      { lines: { title: 'And the CSS that belongs to it', lang: 'css', rows: [
        ['dialog { padding: 0; border: 0; }', 'Otherwise its own edge would count as "outside".'],
        ['.modal-body { padding: 24px; }', 'The content fills the window completely.'],
        ['dialog::backdrop { background: rgb(0 0 0 / 0.5); }', '`::backdrop` is the area behind an open dialog. The browser creates it. Here it becomes black, half transparent.'],
        ['html:has(dialog:modal) { overflow: hidden; }', 'Scroll lock.']
      ] } },
      'This is how it is used, with a question above a form:',
      { code: { label: 'EditProduct.jsx', lang: 'jsx', src: "import { useState } from 'react';\n\nexport function EditProduct() {\n  const [open, setOpen] = useState(false);\n  const [asking, setAsking] = useState(false);\n  const [text, setText] = useState('');\n\n  const tryToClose = () => { if (text) setAsking(true); else setOpen(false); };\n  const discard = () => { setAsking(false); setOpen(false); setText(''); };\n\n  return (\n    <>\n      <button onClick={() => setOpen(true)}>Edit</button>\n      <Modal open={open} title=\"Edit the bag\" onClose={tryToClose}>\n        <label>Name <input value={text} onChange={e => setText(e.target.value)} /></label>\n        <button onClick={tryToClose}>Close</button>\n        <Modal open={asking} title=\"Discard the changes?\" onClose={() => setAsking(false)}>\n          <button onClick={() => setAsking(false)}>Go on editing</button>\n          <button onClick={discard}>Discard</button>\n        </Modal>\n      </Modal>\n    </>\n  );\n}" } }
    ],
    mistakes: [
      { wrong: 'Closing with `ref.current.close()` in the button.', right: 'Ask the parent. It is the only boss.' },
      { wrong: 'Only `onCancel` and no `onClose` on the dialog.', right: 'If the browser closes by itself, React does not notice.' },
      { wrong: '"A click on the dialog is a click outside."', right: 'Only if the press also began there.' },
      { wrong: 'Remember `overflow` and put it back.', right: 'Gets stuck with two windows. CSS with `:has(dialog:modal)`.' },
      { wrong: 'First the focus, then remove `inert`.', right: 'The other way round.' },
      { wrong: '`<dialog open={open}>` for a modal.', right: 'The attribute only shows the box. Only `showModal()` blocks the rest and puts it in front.' }
    ],
    say: [
      'I build on `<dialog>`, because `showModal()` brings the top layer, inert page, focus and Escape. The component is controlled: `open` comes from the parent, and everything else only calls `onClose`.',
      'The interesting part is that two sides know whether it is open. With `cancel` I prevent the closing and ask. And I listen to `close`, in case the browser closes by itself, for example with a second Escape.',
      'Several windows work by themselves. I only have to check `target` against `currentTarget`, because React passes the events up through the components.',
      'Without `<dialog>` I keep a stack, make everything except the topmost one inert, and set the focus back only afterwards.'
    ],
    follow: [
      ['Do you need a portal with `<dialog>`?', 'No, the top layer already lifts it above everything. By hand yes, otherwise an `overflow` or `transform` further up spoils it.'],
      ['How do you test it?', 'With real keys in a browser: Escape once and twice, two windows, marking text and pulling out, Escape while saving. jsdom cannot do much of this.'],
      ['Why not `autoFocus` in React?', 'React sets the focus itself but does not write the attribute. `showModal()` therefore takes the first button. I write the attribute `autofocus` through a ref, or set the focus after opening.'],
      ['How do you animate the closing?', 'With CSS: `transition` on `display` and `overlay` with `allow-discrete`. The content must then remain until the end, so not `{open && …}` alone.'],
      ['What does `showModal()` do that a `<div>` does not?', 'Top layer, the rest is inert, focus in and back, Escape, a backdrop and the role. What it does not do: lock the scrolling of the page.'],
      ['Where does the focus go if the button that opened the dialog is gone?', 'The parent sets it: to the next row, the last row, or the heading of the list.']
    ],
    quiz: [
      ['Who decides whether it is open?', 'The state in the parent.'],
      ['What do you do with `cancel`?', 'Prevent it and ask the parent.'],
      ['What is `onClose` on the dialog for?', 'For the case that the browser closes by itself.'],
      ['Why remember where the press began?', 'Marking text and letting go outside is not a click beside it.'],
      ['Why compare `target` and `currentTarget`?', 'Events of an inner modal also reach the outer one in React.'],
      ['What comes first when closing by hand?', 'Remove `inert`, then set the focus.'],
      ['Is the page behind a modal dialog locked against scrolling?', 'Not by itself. One CSS line does it: `html:has(dialog:modal) { overflow: hidden; }`.']
    ],
    takeaways: [
      'One boss: the state.',
      'The browser asks, the parent decides.',
      'A net for closing without a question.',
      'A click has a beginning and an end.',
      'CSS for the scroll lock.'
    ],
    figures: [
      {
        id: 'both', viewBox: '0 0 360 180', title: 'Two directions',
        desc: 'State open tells browser: showModal, close. Browser tells parent: cancel, close, via onClose.',
        caption: 'To the right: orders. To the left: only questions.',
        svg: `${B(6, 50, 110, 70, 'f-blue', 'state', 'in the parent')}${B(244, 50, 110, 70, 'f-green', 'dialog', 'in the browser')}${A('M116 68 H238')}${T(180, 58, 'showModal, close', 'd-dim d-small d-mid')}${A('M244 104 H122')}${T(180, 128, 'cancel, close', 'd-dim d-small d-mid')}${T(180, 22, 'orders', 'd-bold d-mid')}${T(180, 162, 'questions: onClose(reason)', 'd-bold d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'ask', viewBox: '0 0 360 150', title: 'Escape, step by step',
        desc: 'Escape, cancel prevented, parent asked, state false, effect closes.',
        svg: frames([['Escape', 'cancel', 'The browser says: I would like to close.'], ['prevented', 'onClose("escape")', 'The component stops it and asks the parent.'], ['parent', 'open = false', 'The parent agrees. (Or it does not, then nothing happens.)'], ['effect', 'dialog.close()', 'The cleanup function closes it. State and browser are the same.']].map(([a, b, t], i) => [t, `${B(20, 40, 130, 54, 'f-blue', a)}${A('M150 67 H184')}${B(190, 40, 156, 54, i === 3 ? 'f-green' : 'f-yellow', b)}`]))
      }
    ],
    demos: [
      {
        title: 'The stuck page',
        intro: 'Two windows. Both remember overflow and put it back.',
        markup: `<div class="demo-controls"><button type="button" class="sl-a">Open A</button><button type="button" class="sl-b">Open B above it</button><button type="button" class="sl-ca">Close A</button><button type="button" class="sl-cb">Close B</button><button type="button" class="sl-r">Begin again</button></div><div class="demo-stage"><p>By remembering: <b class="sl-1"></b></p><p>With CSS :has(): <b class="sl-2"></b></p></div><p class="demo-readout sl-t" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let o, mem;
          function draw(t) { const n = Object.keys(mem).length; G.put($('.sl-1'), o === 'hidden' ? 'page locked' : 'page scrolls'); G.put($('.sl-2'), n ? 'page locked' : 'page scrolls'); G.put($('.sl-t'), t + (n === 0 && o === 'hidden' ? ' No window is open, and nevertheless the page is locked for ever!' : '')); }
          const open = k => () => { if (k in mem) return; mem[k] = o; o = 'hidden'; draw(k + ' remembers "' + (mem[k] || 'free') + '" and locks.'); };
          const close = k => () => { if (!(k in mem)) return; o = mem[k]; delete mem[k]; draw(k + ' puts back "' + (o || 'free') + '".'); };
          function reset() { o = ''; mem = {}; draw('No window is open.'); }
          $('.sl-a').addEventListener('click', open('A')); $('.sl-b').addEventListener('click', open('B')); $('.sl-ca').addEventListener('click', close('A')); $('.sl-cb').addEventListener('click', close('B')); $('.sl-r').addEventListener('click', reset); reset();
        },
        read: 'Open A, open B, close A, close B. In React this order comes about if both are removed at once.'
      },
      {
        title: 'What does the browser take off your hands?',
        intro: 'With dialog and showModal(): who does it?',
        markup: `<div class="demo-stage"><b class="wd-q"></b></div><div class="demo-controls"><button type="button" data-a="0">The browser</button><button type="button" data-a="1">I do</button><button type="button" class="wd-n">Next</button></div><p class="demo-readout wd-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['Tab stays in the window', 0, 'The page is inert.'], ['The window has a name', 1, 'aria-labelledby with the heading.'], ['The focus goes back to the button', 0, 'As long as the button still exists.'], ['The page behind does not scroll', 1, 'One line of CSS.'], ['Two windows on top of each other', 0, 'The top layer is a stack.'], ['React learns that it was closed', 1, 'The event close, passed on to the parent.']]; let at = 0;
          function draw() { G.put($('.wd-q'), Q[at][0]); G.put($('.wd-r'), 'Duty ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.wd-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'You do. ' : 'The browser. ')) + w); });
          $('.wd-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The hard half is done by the browser. By hand all six would be yours.'
      }
    ],
    prereqs: [['accessible-modal-dialog-element', 'what the native element does'], ['custom-modal-overlay', 'the same without React'], ['keyboard-navigation-focus', 'how focus works']],
    related: ['accessible-modal-dialog-element', 'custom-modal-overlay', 'toast-notification-system', 'dropdown-menu-button', 'star-rating'],
    staff: [
      'Few properties, and the title is required.',
      'If it has an identity, put it into the address.',
      'Never wait for `transitionend` to change the state.',
      'Give libraries the dialog as their container.'
    ],
    sources: [
      ['HTML standard: the dialog element', 'https://html.spec.whatwg.org/multipage/interactive-elements.html#the-dialog-element'],
      ['WAI: Dialog (Modal) Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/'],
      ['MDN: dialog', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog'],
      ['MDN: inert', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert'],
      ['React: useLayoutEffect', 'https://react.dev/reference/react/useLayoutEffect'],
      ['React: createPortal', 'https://react.dev/reference/react-dom/createPortal'],
      ['React: StrictMode', 'https://react.dev/reference/react/StrictMode']
    ],
    portal: {
      good: ['Controlled `<Modal open onClose>` on `<dialog>`: a layout effect calls `showModal()`, its cleanup `close()`. `onCancel` prevents and asks the parent. `onClose` reports only if `open` is true and the dialog is really closed (second Escape, StrictMode).', 'React passes `cancel` and `close` up through the components, so compare `target` and `currentTarget`. A click outside must also have begun outside. Scroll lock with CSS `html:has(dialog:modal)`. By hand: a stack, `inert` on all but the topmost.'],
      code: { lang: 'jsx', tags: ['react', 'accessibility', 'dialog', 'machine coding'], src: "useLayoutEffect(() => {\n  if (!open) return;\n  const dialog = ref.current;\n  dialog.showModal();\n  return () => dialog.close();\n}, [open]);\n\n<dialog ref={ref} aria-labelledby={id}\n  onCancel={e => { if (e.target !== e.currentTarget) return; e.preventDefault(); onClose('escape'); }}\n  onClose={e => { if (e.target === e.currentTarget && open && !e.currentTarget.open) onClose('browser'); }}>\n  {open && <div><h2 id={id}>{title}</h2>{children}</div>}\n</dialog>" }
    }
  });
})();
