(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('resizable-split-pane', {
    schema: 3,
    id: 'resizable-split-pane',
    track: 'extras',
    order: 10,
    level: 'Hard',
    title: 'Resizable split pane: pointer and keyboard',
    concepts: ['dom', 'accessibility', 'events', 'ui'],
    verified: '2026-12-29',
    goal: 'After this guide you can build two panes with a bar in between that can be moved with mouse, finger and keyboard.',
    ask: ['Side by side, or one above the other?', 'What are the smallest sizes?', 'Should the size still be there after a reload?', 'Can a pane be closed altogether?'],
    plain: 'On the left a list, on the right a text, and a thin bar in between that you can drag. It sounds like ten lines. But if the hand is quick, the bar loses it. If the window becomes narrower, one side disappears. If a map is on the right, everything jerks. And anyone who has no mouse cannot move it at all. How do you get this right?',
    start: {
      know: 'You know CSS Grid and the pointer events (`pointerdown`, `pointermove`, `pointerup`).',
      need: 'Your code changes only **one number**: the size of the first pane in percent. The limits belong in the CSS. And the bar is a real control with a role, a value and keys.'
    },
    words: [
      ['Pane', 'One of the two areas.'], ['Bar', 'The handle in between.'], ['minmax()', 'Smallest and largest size of a grid column.'], ['fr', 'A share of the room that is left.'], ['Pointer capture', 'All further events of this pointer go to the bar.'], ['Grabbing point', 'Where exactly the bar was grabbed.'], ['pointercancel', 'The system has taken the pointer away.'], ['separator', 'The role of the bar for screen readers.'], ['hidden', 'Not visible and not reachable.'],
      ['Logical direction', '"Start" and "end" of the line, not left and right.']
    ],
    big: [
      { figure: 'grid' },
      { ordered: ['The grid does the work.', 'From the hand to the number.', 'Hold on to the pointer.', 'One end for everything.', 'Do not draw the contents.', 'Keys, role, closing.'] }
    ],
    lesson: [
      {
        title: 'The grid does the work',
        body: [
          { word: ['Pane', 'Three columns: first pane, bar, second pane. All sizes stand in one line of CSS:'] },
          { word: ['minmax()', 'The first column has the wished size, but never less than 120 pixels.'] },
          { word: ['fr', 'The last column takes what is left, but not less than 160 pixels.'] },
          { play: { id: 'grid', title: 'Try it: a number is enough', html: '<label>Size <input type="range" min="0" max="100" value="40" id="s"></label>\n<div class="split" id="box"><div>List</div><i></i><div>Text</div></div>\n<p id="o"></p>\n<style>\n.split { display: grid; grid-template-columns: minmax(120px, var(--size)) 8px minmax(160px, 1fr); height: 90px; --size: 40%; }\n.split div { background: #8883; padding: 8px } .split i { background: #888 }\n</style>\n<script>\ns.oninput = () => {\n  box.style.setProperty("--size", s.value + "%");\n  o.textContent = "wish: " + s.value + " %, really: " + box.firstElementChild.offsetWidth + " px";\n};\ns.oninput();\n</script>', run: true, height: 230, task: 'Move to 0 and to 100. Who stops the size, JavaScript or CSS?' } },
          'What you store is a **wish**: "40 percent". If the window becomes narrow, CSS makes less of it. If it becomes wide again, the wish still applies. So you need no `resize` listener.',
          { think: { q: 'Why percent and not pixels?', a: 'A pane of 600 pixels is a third on a large screen and everything on a small one. A share fits both.' } }
        ]
      },
      {
        title: 'From the hand to the number',
        body: [
          'The first idea: size = position of the pointer. Then the bar **jumps** when pressed, because nobody hits its edge exactly.',
          { word: ['Grabbing point', 'So remember when pressing: where was the pointer, how wide was the pane? After that only the **way** since then counts:'] },
          { play: { id: 'way', title: 'Try it: no jump', js: "const box = { left: 50, width: 800 };\nconst start = { x: 373, width: 320 };                 // pane is 320 wide, edge at 370, grabbed at 373\n\nconst simple = x => x - box.left;\nconst better = x => start.width + (x - start.x);\nconst percent = w => (Math.min(box.width, Math.max(0, w)) / box.width * 100).toFixed(1) + ' %';\n\nfor (const x of [373, 374, 453]) console.log('pointer', x, '| simple', simple(x), '| better', better(x), percent(better(x)));", task: 'At 373 the hand has not moved yet. Which version changes the size already?' } },
          { think: { q: 'Why measure only once, when pressing?', a: 'Reading a size after changing one forces the browser to calculate the layout at once. With each movement this would be expensive, and the start does not change anyway.' } }
        ]
      },
      {
        title: 'Hold on to the pointer',
        body: [
          'The bar is 8 pixels wide. A quick hand is 60 pixels further on in one step, outside of the bar. If you only listen on the bar, it no longer hears anything.',
          { word: ['Pointer capture', '`setPointerCapture` says: all events of this pointer come to me until it is let go, no matter where it is. Even over an `<iframe>`, which would otherwise swallow them.'] },
          { lines: { title: 'When pressing', lang: 'js', rows: [
            ['if (e.button !== 0) return;', 'Only the main button.'],
            ['e.currentTarget.setPointerCapture(e.pointerId);', 'From now on everything comes to the bar.'],
            ['drag.current = { x: e.clientX, from: pane.offsetWidth, … };', 'Measure once.']
          ] } },
          'In the CSS of the bar, `touch-action: none` has to be there too. Otherwise a finger scrolls the page. And `user-select: none` for the panes while dragging, so that no text is marked.',
          { stepper: 'drag' },
          { think: { q: 'People used to put the listener on `document`. What is worse about that?', a: 'It must be removed again in every case, and it does not work over an `<iframe>`. Capture ends by itself.' } }
        ]
      },
      {
        title: 'One end for everything',
        body: [
          'A drag can end in four ways:',
          { table: { title: 'The four ends', head: ['Event', 'What then?'], rows: [
            ['`pointerup`', 'keep and save'],
            ['Escape', 'back to the old size'],
            ['`pointercancel`', 'back: the system took over'],
            ['`lostpointercapture`', 'comes after each of the others, too']
          ] } },
          { word: ['pointercancel', 'For example if a call comes in on the phone. Anyone who forgets it has a bar that sticks to the pointer.'] },
          'Some come one after the other. So write **one** function that does nothing the second time:',
          { play: { id: 'end', title: 'Try it: it ends only once', js: "let drag = { old: 40, next: 62 }, size = 62;\nfunction end(keep, why) {\n  if (!drag) return console.log(why + ': already over');\n  const d = drag;\n  drag = null;\n  size = keep ? d.next : d.old;\n  console.log(why + ':', keep ? 'saved ' + size : 'back to ' + size);\n}\nend(true, 'pointerup');\nend(false, 'lostpointercapture');\ndrag = { old: 62, next: 10 };\nend(false, 'Escape');\nend(false, 'lostpointercapture');", task: 'Remove the first line of the function. What does `lostpointercapture` do to the saved size?' } },
          { think: { q: 'Why save only at the end and not with each movement?', a: 'Writing to `localStorage` stops the page each time. And after Escape, the old value would be gone.' } }
        ]
      },
      {
        title: 'Do not draw the contents',
        body: [
          'With each movement the size changes, so the component is drawn. If the long list and the text are drawn with it, it jerks.',
          'The solution is quite simple: get both contents **from outside**, as props:',
          { code: { label: 'From outside', lang: 'jsx', src: "<SplitPane first={<LongList />} second={<Article />} />" } },
          'If `SplitPane` changes its own state, `first` and `second` are still exactly the same elements. React sees this and skips them.',
          { play: { id: 'same', title: 'Try it: the same element', js: "let drawn = 0;\nconst LongList = () => { drawn++; };\nlet before;\nfunction show(element) { if (element !== before) { element.type(); before = element; } }   // React in one line\n\nconst first = { type: LongList };                                  // made outside, once\nfor (let i = 0; i < 200; i++) show(first);\nconsole.log('from outside:', drawn, 'times');\n\ndrawn = 0;\nfor (let i = 0; i < 200; i++) show({ type: LongList });            // made again inside each time\nconsole.log('inside:      ', drawn, 'times');", task: 'Where else can you save `memo` with this trick?' } },
          { demo: 0 },
          { think: { q: 'React draws nothing in the panes, and yet it jerks. Why?', a: 'The browser has to arrange the contents again for each width. If that is too much, only move a line while dragging, and change the size at the end.' } }
        ]
      },
      {
        title: 'Even less work: past React',
        body: [
          'With the trick with the props, React no longer draws the panes. But `SplitPane` itself still runs at each movement, up to 120 times per second. Usually that is fine. If you measure and it is too much, go one step further: do not use state **while** dragging.',
          { lines: { title: 'write directly', lang: 'jsx', rows: [
            ['function onPointerMove(e) {', 'Runs very often.'],
            ['  if (!drag.current) return;', 'Nobody is dragging.'],
            ['  const size = sizeAfterMove({ ...drag.current, x: e.clientX });', 'Calculate as before.'],
            ["  box.current.style.setProperty('--size', size + '%');", 'Write only the CSS variable. The grid follows, and React does not know about it.'],
            ['  drag.current.size = size;', 'Remember it for the end.'],
            ['}', 'The end.'],
            ['function finish(keep) {', 'At the end, once.'],
            ['  setSize(keep ? drag.current.size : drag.current.fromPercent);', 'Now React learns the result, and draws once.'],
            ['}', 'The end.']
          ] } },
          { table: { title: 'Two kinds of work', head: ['', 'React', 'The browser'], rows: [
            ['at each movement, with state', 'runs `SplitPane`', 'layout of both panes'],
            ['at each movement, past React', 'nothing', 'layout of both panes']
          ] } },
          'You see: the layout remains in both cases. The panes really become wider and narrower, so all lines of text have to be broken again. With a very long text this is the larger part. Then help the browser: `contain: strict` on the panes, or `content-visibility: auto` on the long sections in them.',
          'Another way out: while dragging, only move a thin line, and change the panes when letting go. This is less pretty, but it never jerks.',
          { think: { q: 'If the value is only in the CSS, what is wrong with `aria-valuenow`?', a: 'It is old while dragging. This does not matter, because nobody listens to it at that moment. At the end React sets it to the right value.' } }
        ]
      },
      {
        title: 'Keys, role, closing',
        body: [
          { word: ['separator', 'If the bar can be focused, `role="separator"` is a control with a value, like a slider:'] },
          { lines: { title: 'The bar', lang: 'jsx', rows: [
            ['role="separator" tabIndex={0}', 'A bar that can be reached.'],
            ['aria-label="Size of the list"', 'A name.'],
            ['aria-valuenow={Math.round(size)}', 'The value. 0 and 100 are the ends by default.'],
            ['aria-controls={firstId}', 'What it changes.'],
            ['aria-orientation="vertical"', 'The **bar** is vertical. Therefore left and right move it.']
          ] } },
          { table: { title: 'Keys', head: ['Key', 'Effect'], rows: [
            ['left, right', 'by 5 percent'],
            ['Home, End', 'smallest, largest'],
            ['Enter', 'close and open again']
          ] } },
          { word: ['hidden', 'A closed pane needs more than the width 0. Otherwise one still lands in it with Tab, without seeing anything. The attribute `hidden` takes it out completely, and the state in it is kept.'] },
          { word: ['Bar', 'And make the area for the hand large: a line of 2 pixels may be drawn, but 24 pixels should react.'] },
          { demo: 1 },
          { think: { q: 'After closing with Enter, where is the focus?', a: 'Still on the bar. It stays visible at the edge, so that the pane can be opened again.' } }
        ]
      },
      {
        title: 'In a page from right to left',
        body: [
          'In Arabic and Hebrew, the first pane stands on the **right**. The grid turns round by itself: columns are counted from the start of the line, and with `dir="rtl"` this is on the right. You change nothing in the CSS.',
          'But the **calculation** does not turn round. `clientX` always counts from the left edge of the window. If the hand moves 50 pixels to the left, the first pane must become **larger** there:',
          { play: { id: 'rtl', title: 'Try it: one factor turns everything', task: 'What do Home and End do in a mirrored page? Must they be turned round too?', js: "const limit = n => Math.min(100, Math.max(0, n));\n\nfunction sizeAfterMove({ from, startX, x, width, rtl }) {\n  const moved = (x - startX) * (rtl ? -1 : 1);                 // to the left counts as \"more\" there\n  return limit((from + moved) / width * 100);\n}\nfunction sizeAfterKey(size, key, rtl) {\n  const step = { ArrowLeft: -5, ArrowRight: 5 }[key] ?? 0;\n  return limit(size + step * (rtl ? -1 : 1));\n}\nconst drag = { from: 400, startX: 600, x: 550, width: 1000 };  // the hand goes 50 pixels to the left\nconsole.log('left to right:', sizeAfterMove({ ...drag, rtl: false }), '%');\nconsole.log('right to left:', sizeAfterMove({ ...drag, rtl: true }), '%');\nconsole.log('arrow left:   ', sizeAfterKey(40, 'ArrowLeft', false), 'or', sizeAfterKey(40, 'ArrowLeft', true));" } },
          { word: ['Logical direction', 'The bar follows the **hand** and the **arrow**. The size counts from the start of the line. In between stands one factor, 1 or -1.'] },
          'Where do you learn the direction? Not from the language of the app, because a single part of the page can be mirrored too. Ask the element itself, when pressing:',
          { lines: { title: 'ask the element', lang: 'js', rows: [
            ["const rtl = getComputedStyle(bar).direction === 'rtl';", 'What applies at this place, wherever it was set.'],
            ['drag.current = { startX: e.clientX, from: pane.offsetWidth, rtl };', 'Remember it with the rest. It does not change during a drag.']
          ] } },
          { table: { title: 'What turns round by itself, what does not?', head: ['Thing', 'By itself?'], rows: [
            ['order of the grid columns', 'yes'],
            ['`margin-inline-start`, `inset-inline-start`', 'yes'],
            ['`left`, `margin-left`, `translateX`', '**no**'],
            ['`clientX`, `offsetLeft`', '**no**, always from the left'],
            ['cursor `col-resize`', 'the same in both directions']
          ] } },
          'With one pane **above** the other nothing changes. Up and down are the same everywhere.',
          { think: { q: 'How do you test this without knowing Arabic?', a: 'Write `dir="rtl"` on the element in the developer tools, and pull the bar. The text stays English, but the layout turns round.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Contents that react to the width', body: [
        'If the pane becomes narrow, its contents should be arranged differently, although the window is wide. For this there are container queries: `container-type: inline-size` on the pane.'
      ] },
      { title: 'Remembering the size without a flash', body: [
        'If the server draws the page, it does not know the value in `localStorage`. The bar then jumps after loading. A cookie or a tiny script in the `<head>` that sets `--size` prevents this.'
      ] },
      { title: 'Three panes', body: [
        'Two of these, one inside the other, are the easiest solution. The outer one divides left from the rest, the inner one divides the rest.'
      ] },
      { title: 'One above the other', body: [
        'The same with rows instead of columns, `clientY`, up and down, and `aria-orientation="horizontal"`. On narrow screens, better no bar at all but one below the other.'
      ] }
    ],
    walk: [
      'The CSS holds the limits:',
      { code: { label: 'split.css', lang: 'css', src: ".split { display: grid; grid-template-columns: minmax(120px, var(--size)) 8px minmax(160px, 1fr); height: 100%; }\n.split > div { overflow: auto; min-width: 0; }\n.split.closed { grid-template-columns: 0 8px 1fr; }\n.bar { position: relative; cursor: col-resize; touch-action: none; background: ButtonBorder; }\n.bar::after { content: ''; position: absolute; inset: 0 -8px; }     /* 24 px for the hand */\n.bar:focus-visible { outline: 3px solid Highlight; }\n.split.dragging > div { user-select: none; }" } },
      'And the component:',
      { code: { label: 'SplitPane.jsx', lang: 'jsx', src: "import { useId, useRef, useState } from 'react';\n\nconst limit = n => Math.min(100, Math.max(0, n));\n\nexport function SplitPane({ first, second, label, start = 30, onSave }) {\n  const [size, setSize] = useState(start);\n  const [closed, setClosed] = useState(false);\n  const [dragging, setDragging] = useState(false);\n  const id = useId(), pane = useRef(null), drag = useRef(null);\n\n  function onPointerDown(e) {\n    if (e.button !== 0 || closed) return;\n    e.currentTarget.setPointerCapture(e.pointerId);\n    const total = e.currentTarget.parentElement.offsetWidth;          // measure once\n    drag.current = { x: e.clientX, from: pane.current.offsetWidth, total, old: size, next: size };\n    setDragging(true);\n  }\n  function onPointerMove(e) {\n    const d = drag.current;\n    if (!d) return;\n    d.next = limit((d.from + e.clientX - d.x) / d.total * 100);       // the way, not the position\n    setSize(d.next);\n  }\n  function end(keep) {                                                // may come several times\n    const d = drag.current;\n    if (!d) return;\n    drag.current = null;\n    setDragging(false);\n    setSize(keep ? d.next : d.old);\n    if (keep && d.next !== d.old) onSave?.(d.next);\n  }\n  function onKeyDown(e) {\n    if (e.key === 'Escape') { end(false); return; }\n    if (e.key === 'Enter') { setClosed(!closed); return; }\n    const next = { ArrowLeft: size - 5, ArrowRight: size + 5, Home: 0, End: 100 }[e.key];\n    if (next === undefined || closed) return;\n    e.preventDefault();\n    setSize(limit(next));\n    onSave?.(limit(next));\n  }\n\n  return (\n    <div className={`split ${closed ? 'closed' : ''} ${dragging ? 'dragging' : ''}`} style={{ '--size': size + '%' }}>\n      <div id={id} ref={pane} hidden={closed}>{first}</div>\n      <div\n        className=\"bar\" role=\"separator\" tabIndex={0} aria-label={label} aria-controls={id}\n        aria-orientation=\"vertical\" aria-valuenow={closed ? 0 : Math.round(size)}\n        style={{ gridColumn: 2 }}\n        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={() => end(true)}\n        onPointerCancel={() => end(false)} onLostPointerCapture={() => end(false)} onKeyDown={onKeyDown}\n      />\n      <div>{second}</div>\n    </div>\n  );\n}" } },
      { lines: { title: 'What to notice', lang: 'jsx', rows: [
        ["'--size': size + '%'", 'The only thing that React changes.'],
        ['gridColumn: 2', 'If the first pane is `hidden`, the bar would otherwise slip into its column.'],
        ['drag.current = null', 'With this, each further end is without effect.'],
        ['{first}, {second}', 'Come from outside, so they are not drawn while dragging.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Size = position of the pointer.', right: 'Start plus the way since then.' },
      { wrong: '`mousemove` on the thin bar.', right: 'Pointer events with capture.' },
      { wrong: 'Only `pointerup` ends it.', right: 'Also Escape, `pointercancel`, `lostpointercapture`.' },
      { wrong: 'Calculating the limits in JavaScript when the window changes.', right: '`minmax()`. The wish stays as it is.' },
      { wrong: 'A closed pane has the width 0.', right: 'It has `hidden`.' },
      { wrong: 'Calculating with `clientX` in a mirrored page.', right: 'The bar runs against the hand. Multiply the movement and the arrow keys by -1 if `direction` is `rtl`.' }
    ],
    say: [
      'It is a grid with three columns, and I change only one number, the wished size in percent. The smallest sizes are in the CSS with `minmax`, so a wish is not lost if the window becomes narrow.',
      'For dragging I take pointer events with capture. I measure once when pressing, and after that only the way counts, so nothing jumps.',
      'All ends go into one function that is without effect the second time. It is saved once, at the end.',
      'The contents come as props, so React does not draw them while dragging. The bar is a `separator` with a value, arrow keys, Home, End and Enter. A closed pane gets `hidden`.'
    ],
    follow: [
      ['Is `resize: horizontal` in CSS not enough?', 'For a quick tool perhaps. But it only gives a small corner, no keys, and no event to save.'],
      ['Should `pointermove` be slowed down?', 'Browsers send it at most once per picture already, and React collects changes. I would only do it if a measurement shows something.'],
      ['How do you test it?', 'The keys and the ends with Testing Library. The real dragging with Playwright, since only a real browser has sizes: press, move, let go outside of the bar, and compare the widths.'],
      ['What if there is an editor in it that has to know its size?', 'It should watch its own box with a `ResizeObserver`. Then it does not have to know anything of the bar.'],
      ['What do you change for Arabic?', 'Nothing in the grid, it turns round by itself. The movement and the arrow keys get the factor -1. I read the direction from the element with `getComputedStyle`.']
    ],
    quiz: [
      ['What does the code change?', 'One number, the size of the first pane.'],
      ['Where are the smallest sizes?', 'In the CSS, with `minmax()`.'],
      ['Why does the bar jump with the simple calculation?', 'It was not grabbed exactly at its edge.'],
      ['What does `setPointerCapture` do?', 'All events of the pointer go to the bar.'],
      ['Why are the panes not drawn?', 'They come from outside and are the same elements.'],
      ['Which orientation does a bar have that is moved left and right?', '`vertical`, because the bar itself is upright.'],
      ['From where does `clientX` count in a page from right to left?', 'Still from the left edge of the window.']
    ],
    takeaways: [
      'One number, the rest is CSS.',
      'Count the way, not the position.',
      'Capture the pointer.',
      'One end for all cases.',
      'A bar is a control with keys.'
    ],
    figures: [
      {
        id: 'grid', viewBox: '0 0 360 160', title: 'Three columns',
        desc: 'First pane with minmax and size, 8px bar, second pane with 1fr.',
        caption: 'Only the number `--size` changes. The grid pays attention to the smallest sizes.',
        svg: `${B(8, 12, 130, 90, 'f-blue', 'first pane', '--size, e.g. 40 %')}<rect class="f-yellow" x="142" y="12" width="12" height="90" rx="4"/>${B(158, 12, 194, 90, 'f-grey', 'second pane', '1fr: what is left')}${T(73, 126, 'min. 120 px', 'd-dim d-small d-mid')}${T(148, 146, 'bar, 8 px', 'd-dim d-small d-mid')}${L('M148 104 V132')}${T(255, 126, 'min. 160 px', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'drag', viewBox: '0 0 360 140', title: 'One drag',
        desc: 'Press at 373, move to 453, let go outside.',
        svg: frames([[150, 153, 'pressed: remember 373 and 320 px', 'Press: pointer at 373, pane 320 wide.'], [180, 183, 'way + 80, so 400 px', 'Move by 80 to the right: 320 + 80 = 400. The same place of the bar stays under the hand.'], [180, 183, 'let go: save 50 %', 'Let go: save once. 400 of 800 pixels are 50 percent.']].map(([x, p, t, c]) => [c, `<rect class="f-blue" x="10" y="10" width="${x - 14}" height="80" rx="6"/><rect class="f-yellow" x="${x}" y="10" width="10" height="80" rx="3"/><rect class="f-grey" x="${x + 14}" y="10" width="${336 - x}" height="80" rx="6"/><circle class="f-red" cx="${p + 4}" cy="54" r="7"/>${T(180, 120, t, 'd-dim d-small d-mid')}`]))
      }
    ],
    demos: [
      {
        title: 'With and without the trap',
        intro: 'Drag the bar. Switch on the simple versions and see what changes.',
        markup: `<div class="demo-stage"><div class="sp-b"><div class="sp-1">List</div><div class="sp-h" role="separator" tabindex="0" aria-label="Size of the list" aria-orientation="vertical" aria-valuenow="40"></div><div class="sp-2">Text</div></div></div><div class="demo-controls"><label><input type="checkbox" class="sp-j"> size = position of the pointer</label><label><input type="checkbox" class="sp-c"> without capture</label></div><p class="demo-readout sp-r" aria-live="polite"></p>`,
        css: `.sp-b{--s:40%;display:grid;grid-template-columns:minmax(60px,var(--s)) 14px minmax(80px,1fr);height:130px;border:1px solid var(--line);user-select:none}.sp-b>div{padding:8px;overflow:hidden}.sp-b .sp-h{padding:0;background:var(--accent);cursor:col-resize;touch-action:none}`,
        js(root, G) {
          const $ = s => root.querySelector(s), h = $('.sp-h'), b = $('.sp-b'); let d = null, s = 40;
          function set(n, t) { s = Math.min(100, Math.max(0, n)); b.style.setProperty('--s', s + '%'); h.setAttribute('aria-valuenow', Math.round(s)); G.put($('.sp-r'), (t ? t + ' ' : '') + 'Wish ' + Math.round(s) + ' %, really ' + $('.sp-1').offsetWidth + ' px.'); }
          h.addEventListener('pointerdown', e => { if (!$('.sp-c').checked) h.setPointerCapture(e.pointerId); else if (h.hasPointerCapture(e.pointerId)) h.releasePointerCapture(e.pointerId); const r = b.getBoundingClientRect(); d = { x: e.clientX, f: $('.sp-1').offsetWidth, w: r.width, l: r.left, o: s }; });
          h.addEventListener('pointermove', e => { if (d) set(($('.sp-j').checked ? e.clientX - d.l : d.f + e.clientX - d.x) / d.w * 100); });
          h.addEventListener('pointerup', () => { if (d) { d = null; set(s, 'Let go.'); } }); h.addEventListener('pointercancel', () => { if (d) { const o = d.o; d = null; set(o, 'Taken away.'); } });
          h.addEventListener('keydown', e => { if (e.key === 'Escape' && d) { const o = d.o; d = null; return set(o, 'Escape: back.'); } const n = { ArrowLeft: s - 5, ArrowRight: s + 5, Home: 0, End: 100 }[e.key]; if (n !== undefined) { e.preventDefault(); set(n); } }); set(40);
        },
        read: 'Without capture: drag quickly, let go beside the bar, and come back. It still sticks to the pointer.'
      },
      {
        title: 'The window becomes narrower',
        intro: 'Someone has set 60 percent. Then the window changes.',
        markup: `<div class="demo-controls"><label>Window <input type="range" class="nw-w" min="260" max="900" value="800"></label></div><div class="demo-stage"><p>The wish stays, CSS limits it: <b class="nw-a"></b></p><p>Size overwritten each time: <b class="nw-b"></b></p></div><p class="demo-readout nw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let low = 480;
          function draw() { const w = +$('.nw-w').value, room = w - 8 - 160, a = Math.max(120, Math.min(w * .6, room)); low = Math.max(120, Math.min(low, room)); G.put($('.nw-a'), Math.round(a) + ' px'); G.put($('.nw-b'), Math.round(low) + ' px'); G.put($('.nw-r'), 'Window ' + w + ' px. ' + (Math.abs(a - low) > 5 ? 'The second one has forgotten the 60 percent.' : 'Both are the same.')); }
          $('.nw-w').addEventListener('input', draw); draw();
        },
        read: 'Go to the narrowest window, and then back again. Only one of the two finds the old size.'
      }
    ],
    prereqs: [['js-dom-events', 'pointer events'], ['keyboard-navigation-focus', 'what can be reached with Tab'], ['kanban-board', 'another thing to be dragged']],
    related: ['js-dom-events', 'keyboard-navigation-focus', 'kanban-board', 'text-editor-undo-redo', 'choosing-state-management'],
    staff: [
      'Several panes: a list of sizes, or nested views.',
      'Percent for halves, pixels for a menu.',
      'From right to left, turn the way and the arrows round.',
      'The size belongs to the device.'
    ],
    sources: [
      ['W3C APG: Window Splitter Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/'],
      ['MDN: setPointerCapture', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture'],
      ['MDN: lostpointercapture', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/lostpointercapture_event'],
      ['MDN: minmax()', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/minmax'],
      ['MDN: separator role', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/separator_role'],
      ['W3C: Understanding 2.5.8 Target Size', 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html'],
      ['MDN: hidden', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/hidden']
    ],
    portal: {
      good: ['Grid `minmax(120px, var(--size)) 8px minmax(160px, 1fr)`. The code only stores a wish in percent, CSS keeps the limits, and the wish applies again when the window becomes wider.', 'Pointer capture, measure once, size = start + way. One end function for `pointerup`, Escape, `pointercancel` and `lostpointercapture`. The panes come as props, so they are not drawn. The bar is a `separator` with value and keys, a closed pane is `hidden`.'],
      code: { lang: 'jsx', tags: ['pointer events', 'accessibility', 'css grid', 'machine coding'], src: "function onPointerDown(e) {\n  e.currentTarget.setPointerCapture(e.pointerId);\n  drag.current = { x: e.clientX, from: pane.current.offsetWidth, total: box.offsetWidth, old: size, next: size };\n}\nfunction onPointerMove(e) {\n  const d = drag.current;\n  if (d) setSize(d.next = limit((d.from + e.clientX - d.x) / d.total * 100));\n}\nfunction end(keep) {            // pointerup, Escape, pointercancel, lostpointercapture\n  const d = drag.current;\n  if (!d) return;               // already over\n  drag.current = null;\n  setSize(keep ? d.next : d.old);\n  if (keep) onSave(d.next);\n}" }
    }
  });
})();
