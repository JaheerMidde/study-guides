(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('dropdown-menu-button', {
    schema: 3,
    id: 'dropdown-menu-button',
    track: 'machine',
    order: 12,
    level: 'Medium',
    title: 'Dropdown Menu Button',
    concepts: ['react', 'accessibility', 'menu button', 'focus management', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '35 min', needs: ['Opens by click and keyboard', 'Arrow keys, Home, End and Escape', 'Closes on outside click', 'Focus returns to the button'], hints: ['Keep `open` in state, and hold a ref to the button and to the menu.', 'On opening, move the focus to the first item. On Escape and after a choice, move it back to the button.', 'Listen for `pointerdown` on the document while the menu is open. Ignore presses inside the wrapper.'] },
    goal: 'After this guide you can build a button that opens a menu, with the right keys and a focus that never gets lost.',
    ask: ['Build an **"Actions"** button that opens a menu: Edit, Copy, Delete.', 'Where is the **focus** when the menu opens, and where when it closes?', 'Which **keys** does the menu need?', 'How do you close it with a **click outside**?'],
    plain: 'A button with three dots, and a small list opens. You have used it a thousand times. What must it be able to do?',
    start: {
      know: 'You know `useState`, `useRef`, `useEffect` and the focus.',
      need: 'Showing and hiding is easy. The work lies in the **keyboard** and in the **focus**. This is exactly what is tested in an interview.'
    },
    words: [
      ['Menu button', 'A button that opens a list of commands.'], ['role="menu"', 'Tells a screen reader: here are commands.'], ['role="menuitem"', 'One command in the menu.'], ['aria-expanded', 'Is it open or closed?'], ['aria-haspopup', 'The button opens a menu.'], ['Type-ahead', 'Press "d", and the focus jumps to "Delete".'], ['Click outside', 'Close when someone presses somewhere else.'], ['Top layer', 'A layer above everything, never cut off.'], ['Disclosure', 'A button that shows normal content, such as links.'],
      ['Context menu', 'The menu of the right mouse button or of a long press.'],
      ['Virtual anchor', 'A point without an element, at which a menu is opened.']
    ],
    big: [
      { stepper: 'focus' },
      { table: { title: 'What the menu must be able to do', head: ['What the user does', 'What happens'], rows: [['click, Enter, Space, arrow down on the button', 'opens, focus on the first item'], ['arrow down, arrow up', 'next, previous, round and round'], ['Home, End', 'first, last'], ['a letter', 'next item that begins with it'], ['Escape', 'closes, focus back to the button'], ['choose an item', 'closes, focus back, command runs'], ['Tab, click outside', 'closes, the focus is **not** brought back']] } }
    ],
    lesson: [
      {
        title: 'Is it really a menu?',
        body: [
          { word: ['Menu button', 'It opens **commands**: something is done with them. Edit, copy, delete.'] },
          { word: ['Disclosure', 'If the list contains **links** to other pages, it is no menu in this sense. Then a button with `aria-expanded` and a normal list of links are enough. Tab works by itself there.'] },
          { table: { title: 'Which pattern?', head: ['Content', 'Pattern'], rows: [['commands', 'menu button (this guide)'], ['links', 'disclosure'], ['choose one value', '`<select>`']] } },
          { think: { q: 'The navigation of a website folds open. Is it `role="menu"`?', a: 'No, these are links. With `role="menu"`, screen reader users would expect arrow keys and other behaviour.' } }
        ]
      },
      {
        title: 'Button and list',
        body: [
          { word: ['aria-haspopup', 'Says in advance that a menu opens.'] },
          { word: ['aria-expanded', 'Changes between `true` and `false`. The screen reader says "expanded" or "collapsed".'] },
          { word: ['role="menu"', 'On the element around the commands.'] },
          { word: ['role="menuitem"', 'On each command. They are buttons with `tabIndex={-1}`, because the arrow keys move between them, not Tab.'] },
          { code: { label: 'the structure', lang: 'jsx', src: "<button aria-haspopup=\"menu\" aria-expanded={open} onClick={…}>Actions</button>\n{open && (\n  <div role=\"menu\" aria-label=\"Actions\">\n    <button role=\"menuitem\" tabIndex={-1}>Edit</button>\n    <button role=\"menuitem\" tabIndex={-1}>Delete</button>\n  </div>\n)}" } },
          { think: { q: 'A list with 20 rows, and each has an "Actions" button. What does a blind person hear?', a: '"Actions, Actions, Actions …" So give each one its own name: `aria-label="Actions for Pen"`.' } }
        ]
      },
      {
        title: 'Take the focus along',
        body: [
          'When the menu opens, the focus must go to the first item. Otherwise the arrow keys scroll the page.',
          { code: { label: 'after opening', lang: 'jsx', src: "useLayoutEffect(() => {\n  if (open) menuRef.current.querySelector('[role=menuitem]').focus();\n}, [open]);" } },
          'Why in an effect? In the click function, the menu does not exist yet. Only after rendering is it in the DOM.',
          'When it closes, the focused item disappears. Then the focus would fall to the beginning of the page. So we bring it back to the button **before** that.',
          { figure: 'exits' },
          { demo: 0 },
          { think: { q: 'Someone clicks into a text field beside the menu. Should the focus go back to the button?', a: 'No! The person wanted to go to the text field. In this case only close.' } }
        ]
      },
      {
        title: 'Why not `useEffect`?',
        body: [
          'The guide uses `useLayoutEffect` here. The two hooks look the same. The difference is **when** they run:',
          { ordered: ['React has changed the page. The menu is now in the DOM, but nobody has seen it yet.', '`useLayoutEffect` runs. The browser waits.', 'The browser paints. Now you see the menu.', '`useEffect` runs.'] },
          { table: { title: 'Which one?', head: ['Task', 'Hook', 'Why'], rows: [
            ['move the focus into the menu', 'layout effect', 'otherwise the menu is visible for a moment without a focus, and a quick arrow key goes nowhere'],
            ['measure and place it', 'layout effect', 'otherwise it flickers at the wrong place first'],
            ['listen to clicks outside', 'effect', 'it does not matter if this begins a moment later'],
            ['load data', 'effect', 'painting should not wait for it']
          ] } },
          'The price: everything in a layout effect delays the picture. So only quick things belong there, never a long calculation.',
          { think: { q: 'You measure in `useEffect` and then set the position. What does the user see?', a: 'The menu appears at the top left for one picture, then it jumps to its place. This is the flicker.' } }
        ]
      },
      {
        title: 'The keys in the menu',
        body: [
          { lines: { title: 'One function for all of them', lang: 'jsx', rows: [
            ['const items = [...menu.querySelectorAll("[role=menuitem]")]', 'All items as an array.'],
            ['const now = items.indexOf(document.activeElement)', 'Where are we?'],
            ['ArrowDown: (now + 1) % items.length', 'After the last one, the first.'],
            ['ArrowUp: (now - 1 + items.length) % items.length', 'Before the first one, the last.'],
            ['Home: 0, End: items.length - 1', 'Beginning and end.']
          ] } },
          { word: ['Type-ahead', 'In long menus one presses the first letter. Look for the next item **after** the current one that begins with it.'] },
          { play: { id: 'ahead', title: 'Try it: the next item with this letter', js: "function nextWith(letter, names, now) {\n  for (let step = 1; step <= names.length; step++) {\n    const i = (now + step) % names.length;\n    if (names[i].toLowerCase().startsWith(letter.toLowerCase())) return i;\n  }\n  return now;                       // nothing found: stay\n}\n\nconst names = ['Edit', 'Copy', 'Create a link', 'Delete'];\nconsole.log(names[nextWith('c', names, 0)]);   // Copy\nconsole.log(names[nextWith('c', names, 1)]);   // Create a link\nconsole.log(names[nextWith('c', names, 2)]);   // Copy again\nconsole.log(names[nextWith('x', names, 0)]);   // nothing with x: Edit", task: 'Why does the loop begin with `step = 1` and not with 0?' } },
          { think: { q: 'Why does the arrow key need `preventDefault()`?', a: 'Otherwise the page scrolls at the same time.' } }
        ]
      },
      {
        title: 'Close with a click outside',
        body: [
          { word: ['Click outside', 'As long as the menu is open, we listen to the whole document:'] },
          { lines: { title: 'only while it is open', lang: 'jsx', rows: [
            ['useEffect(() => {', 'We need an effect, because we listen to something outside React.'],
            ['  if (!open) return;', 'While the menu is closed, there is nothing to listen for.'],
            ['  function onPointerDown(event) {', 'Called for each press of a mouse, a finger or a pen, anywhere on the page.'],
            ['    if (!wrapperRef.current.contains(event.target)) setOpen(false);', '`contains` asks whether the pressed element lies inside our wrapper. If not, close.'],
            ['  }', ''],
            ['  document.addEventListener(\'pointerdown\', onPointerDown);', 'Listen on the whole document.'],
            ['  return () => document.removeEventListener(\'pointerdown\', onPointerDown);', 'The cleanup function. It removes the listener as soon as the menu closes or disappears.'],
            ['}, [open]);', 'Run again only when `open` changes.']
          ] } },
          'The wrapper contains the button **and** the menu. This is important: if the button counted as "outside", `pointerdown` would close the menu, and the following `click` would open it again.',
          { demo: 1 },
          { think: { q: 'Why is the listener only there while the menu is open?', a: 'With 100 rows, 100 listeners would otherwise react to every click on the page.' } }
        ]
      },
      {
        title: 'The menu of the right mouse button',
        body: [
          'In a file list, a right click opens a menu for exactly this file. "Can your component do this too?" Nearly everything stays the same: roles, arrow keys, closing. Three things are different.',
          { word: ['Context menu', 'The event `contextmenu` comes with a right click, with the menu key of a keyboard, with Shift+F10, and with a long press on many phones.'] },
          '**First: the place.** There is no button to which the menu belongs. It opens at the mouse.',
          { word: ['Virtual anchor', 'A point that you describe yourself: `event.clientX` and `event.clientY`. Your placing function treats it like a button with the size 0.'] },
          '**Second: the edge.** Near the lower edge the menu must open upwards, and near the right edge to the left.',
          { play: { id: 'corner', title: 'Try it: place it at the mouse', task: 'Click near the right edge: x = 950. What does the function do?', js: "function placeAt(x, y, menu, screen) {\n  const left = x + menu.width <= screen.width ? x : x - menu.width;      // enough room on the right?\n  const top = y + menu.height <= screen.height ? y : y - menu.height;    // enough room below?\n  return { left: Math.max(0, left), top: Math.max(0, top) };             // never outside\n}\nconst menu = { width: 200, height: 160 }, screen = { width: 1000, height: 600 };\nconsole.log('in the middle:', placeAt(300, 200, menu, screen));\nconsole.log('bottom right: ', placeAt(980, 590, menu, screen));\nconsole.log('narrow window:', placeAt(100, 50, menu, { width: 250, height: 600 }));" } },
          '**Third: the focus.** After closing it goes back to the element on which was clicked, here the row of the file. So this row must be focusable, with `tabIndex={0}` or a button in it.',
          { lines: { title: 'the event', lang: 'jsx', rows: [
            ['<tr tabIndex={0} onContextMenu={event => {', 'The row can have the focus, and it listens to the right click.'],
            ['  event.preventDefault();', 'The menu of the browser does not open.'],
            ['  const byMouse = event.button === 2;', '2 is the right mouse button. With the keyboard it is another number.'],
            ['  const box = event.currentTarget.getBoundingClientRect();', 'Where is the row on the screen?'],
            ['  openAt(byMouse ? event.clientX : box.left + 20, byMouse ? event.clientY : box.bottom);', 'With the keyboard there is no useful mouse position. Then open below the row.'],
            ['}}>', 'The cells of the row follow.']
          ] } },
          { callout: { kind: 'warn', title: 'Never the only way', paras: ['Many people do not know that a right click does something, and on an iPhone the event does not come in a web page. So each row also needs a visible "Actions" button with the same commands.'] } },
          'And do not take the browser menu away everywhere. People need it for "Copy" and "Open in a new tab". So only on the rows, never on the whole page. With Shift and a right click, Firefox still shows its own menu.',
          { think: { q: 'Someone opens the context menu on row 3 and then right-clicks on row 7. What must happen?', a: 'The first menu closes and a new one opens at the second place, for file 7. The listener for clicks outside closes the first, because `pointerdown` comes before `contextmenu`.' } }
        ]
      },
      {
        title: 'When the menu is cut off',
        body: [
          'If the button is in a table with `overflow: hidden`, the menu is cut off at the edge. A larger `z-index` does not help.',
          { word: ['Top layer', 'With the attribute `popover` the menu lies above everything:'] },
          { code: { label: 'with popover', lang: 'jsx', src: "<div role=\"menu\" popover=\"manual\" ref={menuRef}>…</div>\n\nuseLayoutEffect(() => {\n  if (open) menuRef.current.showPopover();\n}, [open]);" } },
          'It then no longer lies next to the button by itself. You have to place it, with CSS anchor positioning or with a library such as Floating UI.',
          { think: { q: 'What does a library such as Radix or React Aria do for you?', a: 'Everything in this guide, and tested in many browsers. In a real project you will often use one. In an interview you show that you know what it does.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A submenu', body: [
        'Right arrow opens it, left arrow goes back. It is difficult to use with a mouse and on a phone. First ask whether the menu can be shorter.'
      ] },
      { title: 'Items with a tick', body: [
        'For "Show prices" on or off there is `role="menuitemcheckbox"` with `aria-checked`.'
      ] },
      { title: 'Open with hover?', body: [
        'Better not. On touch screens there is no hover, and with the mouse menus open by accident.'
      ] },
      { title: 'A dangerous command', body: [
        'Put "Delete" at the end, with a line before it. And ask, or offer "Undo".'
      ] }
    ],
    walk: [
      'The complete component:',
      { code: { label: 'MenuButton.jsx', lang: 'jsx', src: "function MenuButton({ label, items }) {\n  const [open, setOpen] = useState(null);      // null, 'first' or 'last'\n  const wrapperRef = useRef(null);\n  const buttonRef = useRef(null);\n  const menuRef = useRef(null);\n\n  const rows = () => [...menuRef.current.querySelectorAll('[role=menuitem]')];\n\n  useLayoutEffect(() => {\n    if (open) rows().at(open === 'last' ? -1 : 0).focus();\n  }, [open]);\n\n  useEffect(() => {\n    if (!open) return;\n    function onPointerDown(event) {\n      if (!wrapperRef.current.contains(event.target)) setOpen(null);\n    }\n    document.addEventListener('pointerdown', onPointerDown);\n    return () => document.removeEventListener('pointerdown', onPointerDown);\n  }, [open]);\n\n  function closeToButton() {\n    buttonRef.current.focus();      // first the focus, then close\n    setOpen(null);\n  }\n\n  function onButtonKeyDown(event) {\n    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;\n    event.preventDefault();\n    setOpen(event.key === 'ArrowDown' ? 'first' : 'last');\n  }\n\n  function onMenuKeyDown(event) {\n    const list = rows();\n    const now = list.indexOf(document.activeElement);\n    const go = i => { event.preventDefault(); list[(i + list.length) % list.length].focus(); };\n\n    if (event.key === 'ArrowDown') go(now + 1);\n    else if (event.key === 'ArrowUp') go(now - 1);\n    else if (event.key === 'Home') go(0);\n    else if (event.key === 'End') go(-1);\n    else if (event.key === 'Escape') closeToButton();\n    else if (event.key === 'Tab') closeToButton();     // the browser then goes on from the button\n    else if (event.key.length === 1 && event.key !== ' ') {\n      const after = [...list.slice(now + 1), ...list.slice(0, now + 1)];\n      after.find(row => row.textContent.toLowerCase().startsWith(event.key.toLowerCase()))?.focus();\n    }\n  }\n\n  return (\n    <div ref={wrapperRef} className=\"menu-button\">\n      <button\n        ref={buttonRef}\n        type=\"button\"\n        aria-haspopup=\"menu\"\n        aria-expanded={open !== null}\n        onClick={() => setOpen(open ? null : 'first')}\n        onKeyDown={onButtonKeyDown}\n      >\n        {label}\n      </button>\n      {open && (\n        <div ref={menuRef} role=\"menu\" aria-label={label} onKeyDown={onMenuKeyDown}>\n          {items.map(item => (\n            <button\n              key={item.label}\n              type=\"button\"\n              role=\"menuitem\"\n              tabIndex={-1}\n              onClick={() => { closeToButton(); item.onSelect(); }}\n            >\n              {item.label}\n            </button>\n          ))}\n        </div>\n      )}\n    </div>\n  );\n}", notes: [
        '**`open` remembers how it was opened.** With arrow up, the focus goes to the last item.',
        '**`rows()` reads the DOM.** So we need no list of refs, and no state for the active item. The focus itself is the state.',
        '**`closeToButton` before `onSelect`:** if the command opens a dialog, the dialog remembers the button as the place to return to.',
        '**Tab:** the focus first goes to the button, and then the browser moves it on by itself. So the order is right.'
      ] } },
      'How to use it, and the necessary CSS:',
      { code: { label: 'App.jsx', lang: 'jsx', src: "function App() {\n  return (\n    <MenuButton\n      label=\"Actions for Pen\"\n      items={[\n        { label: 'Edit', onSelect: () => console.log('edit') },\n        { label: 'Copy', onSelect: () => console.log('copy') },\n        { label: 'Delete', onSelect: () => console.log('delete') },\n      ]}\n    />\n  );\n}" } },
      { code: { label: 'menu.css', lang: 'css', src: ".menu-button { position: relative; display: inline-block; }\n.menu-button [role=menu] {\n  position: absolute; top: 100%; left: 0; z-index: 1;\n  display: grid; min-width: 10rem; background: white; border: 1px solid gray;\n}\n.menu-button [role=menuitem] { text-align: left; padding: 8px; }\n.menu-button [role=menuitem]:focus { background: lightblue; outline: 2px solid navy; }" } }
    ],
    mistakes: [
      { wrong: 'The menu opens, the focus stays on the button.', right: 'Move it to the first item, in a layout effect.' },
      { wrong: 'When closing, only `setOpen(false)`.', right: 'The focus would be lost. First back to the button.' },
      { wrong: 'After a click outside, the focus goes back to the button.', right: 'Then you take it away from where the person wanted to go.' },
      { wrong: 'The button counts as "outside".', right: 'Then it closes and opens again at once. Check the wrapper.' },
      { wrong: '`role="menu"` for the navigation.', right: 'Links need no menu role. Use a disclosure.' },
      { wrong: 'Commands that are only in the context menu.', right: 'Offer the same ones on a visible button. Phones and many people do not know the right click.' }
    ],
    say: [
      'First I ask what is in it. These are commands, so I build a menu button. For links I would use a simple button with a list.',
      'When it opens, the focus goes to the first item. Arrow keys go round and round, Home, End and letters jump. Escape and choosing bring the focus back to the button. A click outside only closes.',
      'The button has aria-haspopup and aria-expanded, the items have tabindex -1. If a parent cuts the menu off, I use a popover in the top layer.'
    ],
    follow: [
      ['Why no state for the active item?', 'The focus is already this state. A second copy could differ from it.'],
      ['What would you test?', 'After each way of closing: where is the focus? And the arrow keys at both ends.'],
      ['A list with 200 rows and 200 menus: is that slow?', 'No. A closed menu renders only one button, and the listener is only there while it is open.'],
      ['Why `pointerdown` and not `click`?', 'It closes at the moment of pressing, as on a normal computer. And it also works if the press ends in a scroll.'],
      ['How do you build a context menu from it?', 'The same menu, opened by `contextmenu` with `preventDefault()`, placed at the mouse position or below the row for the keyboard. After closing, the focus goes back to the row. And there is always a visible button too.']
    ],
    quiz: [
      ['Where does the focus go when the menu opens?', 'To the first item, with arrow up to the last one.'],
      ['Where after Escape?', 'Back to the button.'],
      ['And after a click outside?', 'It is not moved. Only close.'],
      ['Which `tabIndex` do the items have?', '-1, because the arrow keys move between them.'],
      ['What does `aria-expanded` say?', 'Whether the menu is open.'],
      ['When is `role="menu"` wrong?', 'If the list contains links.'],
      ['Which event opens a context menu?', '`contextmenu`. It also comes with the menu key and Shift+F10, not only with the mouse.']
    ],
    takeaways: [
      'Commands: menu. Links: disclosure. Value: select.',
      'The focus goes in, and back out again.',
      'Click outside: only close.',
      'The wrapper contains button and menu.',
      'Cut off? Top layer.'
    ],
    figures: [
      {
        id: 'exits', viewBox: '0 0 360 190', title: 'Four ways out',
        desc: 'From the open menu: Escape and choosing lead back to the button. Tab goes to the next element after the button. Click outside leaves the focus where the click was.',
        caption: 'Ask for each way out: where does the person want to go?',
        svg: `${B(8, 66, 104, 56, 'f-yellow', 'open menu')}${A('M112 78 L198 34')}${T(120, 36, 'Escape', 'd-dim d-small')}${B(202, 8, 150, 44, 'f-green', 'button', 'choose, too')}${A('M112 94 H198')}${T(152, 88, 'Tab', 'd-dim d-small d-mid')}${B(202, 72, 150, 44, 'f-blue', 'next element', 'after the button')}${A('M112 110 L198 154')}${T(96, 168, 'click outside', 'd-dim d-small')}${B(202, 136, 150, 44, 'f-blue', 'where you clicked')}`
      }
    ],
    steppers: [
      {
        id: 'focus', viewBox: '0 0 360 200', title: 'The way of the focus',
        desc: 'Button has the focus. Opens: Edit has it. Arrow down: Copy. Escape: menu gone, button has it again.',
        svg: frames([
          ['The focus is on the button. You press Enter.', `${B(8, 10, 150, 44, 'f-yellow', 'Actions', 'focus')}`],
          ['The menu opens. The focus goes to the first item.', `${B(8, 10, 150, 44, 'f-grey', 'Actions')}${B(8, 62, 150, 40, 'f-yellow', 'Edit', 'focus')}${B(8, 106, 150, 40, 'f-grey', 'Copy')}${B(8, 150, 150, 40, 'f-grey', 'Delete')}`],
          ['Arrow down: the next item. After the last one comes the first again.', `${B(8, 10, 150, 44, 'f-grey', 'Actions')}${B(8, 62, 150, 40, 'f-grey', 'Edit')}${B(8, 106, 150, 40, 'f-yellow', 'Copy', 'focus')}${B(8, 150, 150, 40, 'f-grey', 'Delete')}`],
          ['Escape: the menu is gone, the focus is back on the button. You are where you were.', `${B(8, 10, 150, 44, 'f-yellow', 'Actions', 'focus')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'The finished menu',
        intro: 'Use it with the keyboard: Tab, Enter, arrow keys, "d", Escape.',
        markup: `<div class="demo-stage mb-s"><div class="mb-w"><button type="button" class="mb-b" aria-haspopup="menu" aria-expanded="false">Actions</button><div class="mb-m" role="menu" aria-label="Actions" hidden><button type="button" role="menuitem" tabindex="-1">Edit</button><button type="button" role="menuitem" tabindex="-1">Copy</button><button type="button" role="menuitem" tabindex="-1">Delete</button></div></div></div><p class="demo-readout mb-r" aria-live="polite">The menu is closed.</p>`,
        css: `.mb-s{min-height:170px}.mb-w{display:inline-block;position:relative}.mb-m{position:absolute;top:100%;left:0;display:grid;min-width:150px;background:var(--card);border:1px solid var(--line);border-radius:8px;z-index:1}.mb-m[hidden]{display:none}.mb-m button{text-align:left;padding:8px;border:0;background:none;color:var(--text)}.mb-m button:focus{background:var(--accent);color:var(--card);outline:none}`,
        js(root, G) {
          const b = root.querySelector('.mb-b'), m = root.querySelector('.mb-m'), r = root.querySelector('.mb-r'), rows = [...m.children];
          const open = i => { m.hidden = false; b.setAttribute('aria-expanded', 'true'); rows.at(i).focus(); G.put(r, 'Open. The focus is on "' + rows.at(i).textContent + '".'); };
          const close = (back, t) => { if (back) b.focus(); m.hidden = true; b.setAttribute('aria-expanded', 'false'); G.put(r, t); };
          b.addEventListener('click', () => m.hidden ? open(0) : close(true, 'Closed.'));
          b.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); open(0); } if (e.key === 'ArrowUp') { e.preventDefault(); open(-1); } });
          m.addEventListener('keydown', e => { const n = rows.indexOf(document.activeElement), go = i => { e.preventDefault(); const x = rows[(i + rows.length) % rows.length]; x.focus(); G.put(r, 'Focus: ' + x.textContent); }; if (e.key === 'ArrowDown') go(n + 1); else if (e.key === 'ArrowUp') go(n - 1); else if (e.key === 'Home') go(0); else if (e.key === 'End') go(-1); else if (e.key === 'Escape') close(true, 'Escape: the focus is back on the button.'); else if (e.key === 'Tab') close(true, 'Tab: closed, and on to the next element.'); else { const i = rows.findIndex(x => x.textContent.toLowerCase().startsWith(e.key.toLowerCase())); if (i >= 0 && e.key.length === 1 && e.key !== ' ') go(i); } });
          for (const x of rows) x.addEventListener('click', () => close(true, x.textContent + ' was chosen. The focus is back on the button.'));
          document.addEventListener('pointerdown', e => { if (!m.hidden && !b.parentElement.contains(e.target)) close(false, 'Click outside: only closed.'); });
        },
        read: 'Read the line below: it says where the focus is.'
      },
      {
        title: 'Which pattern?',
        intro: 'What do you build?',
        markup: `<div class="demo-stage"><b class="wp-q"></b></div><div class="demo-controls"><button type="button" data-a="m">Menu button</button><button type="button" data-a="d">Button with a list of links</button><button type="button" data-a="s">select</button><button type="button" class="wp-n">Next</button></div><p class="demo-readout wp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['Three dots beside a file: rename, move, delete', 'm', 'Commands for this file.'], ['"Products" in the header, below it five pages', 'd', 'These are links. Tab and Enter work by themselves.'], ['Choose a country in an address', 's', 'One value out of many. The browser has a ready element for this.'], ['Export as PDF or as CSV', 'm', 'Two commands.']]; let at = 0;
          function draw() { G.put($('.wp-q'), Q[at][0]); G.put($('.wp-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.wp-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'No. ') + Q[at][2]));
          $('.wp-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'The content decides, not the look.'
      }
    ],
    prereqs: [['keyboard-navigation-focus', 'focus, Tab and arrow keys'], ['accordion', 'a button with `aria-expanded`'], ['z-index-stacking-contexts', 'why something is cut off or lies behind']],
    related: ['tabs-widget', 'autocomplete-build', 'custom-modal-overlay', 'z-index-stacking-contexts', 'keyboard-navigation-focus'],
    staff: [
      'Start from `popover="auto"` in new code, and know what it leaves to you: roles, keys, first focus.',
      'Prefer undo to a question for dangerous commands, and keep them away from harmless ones.',
      'Offer items as data first; move to parts when groups and icons arrive.',
      'Test the focus after every exit, and listen once with a screen reader.'
    ],
    sources: [
      ['W3C ARIA APG: Menu button pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/'],
      ['W3C ARIA APG: Menu and menubar pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/menubar/'],
      ['MDN: Using the Popover API', 'https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using'],
      ['HTML Standard: the popover attribute', 'https://html.spec.whatwg.org/multipage/popover.html'],
      ['MDN: position-area', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/position-area'],
      ['MDN: position-try-fallbacks', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/position-try-fallbacks'],
      ['Web platform status: anchor positioning', 'https://webstatus.dev/features/anchor-positioning'],
      ['React Docs: useLayoutEffect', 'https://react.dev/reference/react/useLayoutEffect']
    ],
    portal: {
      good: ['Button with `aria-haspopup="menu"` and `aria-expanded`; `role="menu"` with `menuitem` buttons (`tabIndex={-1}`); focus in on open, back to the button on Escape and choice, Tab goes on.', 'Press outside closes without moving the focus and ignores the button; popover in the top layer against clipping; links are a disclosure, not a menu.'],
      code: { lang: 'jsx', tags: ['react', 'accessibility', 'focus'], src: "useLayoutEffect(() => {\n  if (open) rows().at(open === 'last' ? -1 : 0).focus();\n}, [open]);\n\nfunction closeToButton() {\n  buttonRef.current.focus();   // first the focus, then close\n  setOpen(null);\n}" }
    }
  });
})();
