(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('tooltip', {
    schema: 3,
    id: 'tooltip',
    track: 'machine',
    order: 13,
    level: 'Medium',
    title: 'Tooltip (flip, shift, hover and focus)',
    concepts: ['react', 'accessibility', 'positioning', 'popover', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '40 min', needs: ['Appears on hover and focus', 'Moves to the other side when space is short', 'Escape closes it', 'Connected with aria-describedby'], hints: ['Store hover and focus separately. The tooltip is open if one of them is true.', 'Escape closes it, and the pointer may move onto it.', 'Write the placement as a pure function: above, below if there is no room, and shifted into the screen.'] },
    goal: 'After this guide you can build a small hint that appears on hover and focus, stays on the screen, and can be closed with Escape.',
    ask: ['Build a **tooltip** for a button that shows only an icon.', 'Why must it also open on **focus**, not only on **hover**?', 'What do **flip** and **shift** mean?', 'What does **not** belong into a tooltip?'],
    plain: 'You move the mouse onto an icon, and a small text appears. How do you build it so that everybody can use it?',
    start: {
      know: 'You know `useState`, `useRef`, `useLayoutEffect` and events.',
      need: 'Two questions are hidden in it. **When** is it open? And **where** does it stand? We answer them one after the other.'
    },
    words: [
      ['Tooltip', 'A small text that explains an element.'], ['Hover', 'The mouse is on the element.'], ['aria-label', 'The name of an element for screen readers.'], ['aria-describedby', 'Points to a text that explains the element.'], ['Delay', 'Wait a moment before something opens or closes.'], ['Flip', 'Change to the other side if there is no space.'], ['Shift', 'Move along the edge so that nothing sticks out.'], ['Top layer', 'Above everything, never cut off.']
    ],
    big: [
      { figure: 'parts' },
      { ordered: ['The button gets its own name.', 'Open on hover **and** on focus.', 'A short delay.', 'Escape closes.', 'Calculate the place: flip and shift.'] }
    ],
    lesson: [
      {
        title: 'First the name of the button',
        body: [
          { word: ['Tooltip', 'It **adds** something. It never replaces the name of the button.'] },
          { word: ['aria-label', 'A button with only an icon has no text. A screen reader says "button", nothing else. So give it a name:'] },
          { code: { label: 'name and explanation', lang: 'jsx', src: "<button aria-label=\"Copy\" aria-describedby=\"tip-1\"><CopyIcon /></button>\n<div role=\"tooltip\" id=\"tip-1\">Copies the link</div>" } },
          { word: ['aria-describedby', 'Connects the two. The screen reader says: "Copy, button. Copies the link."'] },
          'Only text belongs into a tooltip. No links and no buttons: nobody can reach them with the keyboard. For that, take a popover that opens on click.',
          { think: { q: 'Is the HTML attribute `title` not enough?', a: 'It appears only with the mouse, late, and you cannot design it. With the keyboard and on a phone it never appears.' } }
        ]
      },
      {
        title: 'Two reasons to be open',
        body: [
          { word: ['Hover', 'The mouse is on the button.'] },
          'Anyone who uses the keyboard has no mouse. So **focus** is the second reason. We store both separately:',
          { code: { label: 'when is it open?', lang: 'jsx', src: "const [hover, setHover] = useState(false);\nconst [focus, setFocus] = useState(false);\nconst [dismissed, setDismissed] = useState(false);   // closed with Escape\n\nconst open = (hover || focus) && !dismissed;" } },
          'Why not only one `open`? Imagine the focus is on the button, and the mouse passes over it. With one value, leaving with the mouse would close it, although the focus is still there.',
          { demo: 0 },
          { think: { q: 'When must `dismissed` become `false` again?', a: 'As soon as mouse and focus come again. Otherwise it would never open again.' } }
        ]
      },
      {
        title: 'The three rules of the standard',
        body: [
          'There is an official list of rules for accessible pages, WCAG. Rule 1.4.13 is about exactly this: content that appears with hover or focus. It asks for three things, and interviewers like to hear all three:',
          { table: { title: 'Rule 1.4.13', head: ['Word', 'Meaning', 'In our component'], rows: [
            ['dismissible', 'you can close it without moving the mouse', 'Escape sets `dismissed`'],
            ['hoverable', 'the mouse can move onto it', 'short delay on closing, listeners on the wrapper'],
            ['persistent', 'it stays until one leaves it', 'no timer that closes it after three seconds']
          ] } },
          'Why "hoverable"? Some people enlarge the screen by 400 %. They see only a small part and move the picture with the mouse. If the tooltip closed as soon as the mouse left the button, they could never read it.',
          'And "persistent": a tooltip that closes after three seconds is gone before a slow reader has finished.',
          { play: { id: 'reasons', title: 'Try it: play through the events', task: "Add the event `['click', …]`: many tooltips close on a click. What do you set?", js: "let hover = false, focus = false, dismissed = false;\nconst open = () => (hover || focus) && !dismissed;\n\nconst events = [\n  ['mouse onto the button', () => { hover = true; }],\n  ['Tab to the button',     () => { focus = true; }],\n  ['mouse away',            () => { hover = false; }],\n  ['Escape',                () => { dismissed = true; }],\n  ['Tab to the next one',   () => { focus = false; }],\n  ['nobody there: forget the Escape', () => { if (!hover && !focus) dismissed = false; }],\n  ['mouse onto the button', () => { hover = true; }],\n];\nfor (const [name, act] of events) { act(); console.log(name.padEnd(34), open() ? 'OPEN' : 'closed'); }" } },
          { think: { q: 'Without the sixth event, what would happen at the seventh?', a: 'The tooltip would stay closed for ever, because the old Escape still counts.' } }
        ]
      },
      {
        title: 'Wait a moment',
        body: [
          { word: ['Delay', 'Without a delay, tooltips flash everywhere while the mouse crosses the page. So: open only after about 400 milliseconds. On **focus** open at once.'] },
          'Closing also needs a short delay of about 150 milliseconds. Then you can move the mouse from the button **onto the tooltip**, for example to read it with a screen magnifier.',
          { lines: { title: 'one timer for both directions', lang: 'jsx', rows: [
            ['const timer = useRef(null);', 'One timer for both directions. A ref keeps it between the renders.'],
            ['function later(value, ms) {', 'Shows or hides the tooltip after a pause.'],
            ['  clearTimeout(timer.current);', 'Cancel what was planned before.'],
            ['  timer.current = setTimeout(() => setHover(value), ms);', 'Plan the new change and remember the timer.'],
            ['}', ''],
            ['// on the wrapper around button and tooltip:', 'These two lines belong to an element around both parts.'],
            ['onPointerEnter={() => later(true, 400)}', 'Show it after 400 milliseconds. So nothing flickers while the mouse only passes by.'],
            ['onPointerLeave={() => later(false, 150)}', 'Hide it after 150 milliseconds. This is enough time to move the mouse from the button to the tooltip.']
          ] } },
          { think: { q: 'Why `clearTimeout` at the beginning?', a: 'If you leave and come back quickly, the timer for closing is still running. It has to be cancelled.' } }
        ]
      },
      {
        title: 'Escape closes',
        body: [
          'A tooltip can cover something. So you must be able to get rid of it without moving the mouse. The key for this is Escape.',
          { lines: { title: 'listen on the document', lang: 'jsx', rows: [
            ['useEffect(() => {', 'The keyboard listener is outside React, so we use an effect.'],
            ['  if (!open) return;', 'Listen only while the tooltip is visible.'],
            ['  function onKeyDown(event) {', 'Called for each key press on the page.'],
            ['    if (event.key === \'Escape\') setDismissed(true);', 'On Escape, remember that the user does not want to see it now.'],
            ['  }', ''],
            ['  document.addEventListener(\'keydown\', onKeyDown);', 'Listen on the whole document.'],
            ['  return () => document.removeEventListener(\'keydown\', onKeyDown);', 'Remove the listener again when it closes.'],
            ['}, [open]);', 'Only `open` decides whether we listen.']
          ] } },
          { think: { q: 'Why on the document and not on the button?', a: 'If the mouse has opened it, the focus is somewhere else. Then the button would not hear the key.' } }
        ]
      },
      {
        title: 'Where does it stand? Flip and shift',
        body: [
          'We want it above the button, in the middle. But at the edge of the screen this does not work.',
          { word: ['Flip', 'If there is no space above, put it below.'] },
          { word: ['Shift', 'If it sticks out to the left or right, move it back in.'] },
          { stepper: 'place' },
          'This is pure calculation. So write it as a function without React. Then you can test it with numbers:',
          { play: { id: 'place', title: 'Try it: the calculation', js: "function place(button, tip, screen, gap = 8) {\n  // from above, or flip to below\n  const above = button.top - gap - tip.height;\n  const top = above >= gap ? above : button.bottom + gap;\n\n  // middle, then shift into the screen\n  const middle = button.left + button.width / 2 - tip.width / 2;\n  const left = Math.max(gap, Math.min(middle, screen.width - tip.width - gap));\n  return { left, top };\n}\n\nconst tip = { width: 120, height: 30 };\nconst screen = { width: 360 };\n\nconsole.log('middle', place({ left: 160, top: 200, bottom: 240, width: 40 }, tip, screen));\nconsole.log('top   ', place({ left: 160, top: 10, bottom: 50, width: 40 }, tip, screen));\nconsole.log('right ', place({ left: 310, top: 200, bottom: 240, width: 40 }, tip, screen));", task: 'Try a button at the far left: `left: 5`.' } },
          { think: { q: 'If the tooltip is shifted, what must happen to its small arrow?', a: 'It must still point to the middle of the button. So it is calculated from the button, not from the tooltip.' } }
        ]
      },
      {
        title: 'Measure before it is seen',
        body: [
          'For the calculation you need the size of the tooltip. It is only known once it is in the DOM. So: draw, measure, move, and only then show. `useLayoutEffect` runs exactly in between.',
          { word: ['Top layer', 'With `popover="manual"` and `showPopover()` the tooltip lies above everything, and no parent with `overflow: hidden` cuts it off.'] },
          { demo: 1 },
          { think: { q: 'And on a phone, where there is no hover?', a: 'There a tooltip practically does not exist. So nothing important may stand only there. Better: write the text visibly beside it.' } }
        ]
      },
      {
        title: 'Where does "in front of everything" come from?',
        body: [
          'A tooltip in a table is cut off at the edge, although it has `z-index: 9999`. This confuses many people. Two different rules of CSS play together here:',
          { ordered: ['**Cutting off.** An element with `overflow: hidden` or `auto` cuts off everything inside it that sticks out. `z-index` does not change this. It only decides who lies in front, not who is cut.', '**Groups.** Some properties, for example `transform` or `opacity` below 1, make a closed group (a "stacking context"). Inside, a `z-index` counts only within this group. 9999 in a group that lies at the back is still at the back.'] },
          { table: { title: 'Three ways out', head: ['Way', 'How', 'What is the price?'], rows: [
            ['portal', 'draw the tooltip at the end of `<body>`, with `createPortal`', 'it is far from the button in the page, so ids must connect them'],
            ['`position: fixed`', 'counts from the window and is not cut off', 'a parent with `transform` breaks it'],
            ['top layer', '`popover="manual"` and `showPopover()`', 'you must place it yourself']
          ] } },
          'The top layer is a level above the whole page. No `z-index` and no `overflow` reaches it. The browser itself uses it for `<dialog>`. So today it is the best way.',
          { play: { id: 'cut', title: 'Try it: cut off or not', task: 'Give the box `overflow: visible`. Then the first one is complete too.', html: "<style>\n  .box { overflow: hidden; border: 1px solid #888; padding: 30px 10px 6px; position: relative; height: 40px; }\n  .tip { position: absolute; top: -8px; background: #333; color: white; padding: 6px; z-index: 9999; }\n  [popover] { inset: auto; margin: 0; background: #333; color: white; border: 0; padding: 6px; }\n</style>\n<div class=\"box\"><span class=\"tip\">z-index 9999, but cut off</span>first</div>\n<br>\n<div class=\"box\" id=\"box\">second <div popover=\"manual\" id=\"tip2\">top layer, complete</div></div>\n<script>\n  tip2.showPopover();\n  const r = box.getBoundingClientRect();\n  tip2.style.left = r.left + 10 + 'px';\n  tip2.style.top = r.top - 8 + 'px';\n</script>" } },
          { think: { q: 'A tooltip with `position: fixed` stands in a wrong place, but only inside one card. What do you look for?', a: 'A `transform`, `filter` or `perspective` on the card or above it. Then "fixed" counts from this element and not from the window.' } }
        ]
      }
    ],
    deeper: [
      { title: 'CSS can place it by itself', body: [
        'With anchor positioning you write `position-area: top` and `position-try-fallbacks: flip-block`. The browser then does the flip. Check whether all your browsers know it.'
      ] },
      { title: 'Ready libraries', body: [
        'Floating UI does the calculation, Radix and React Aria the whole behaviour. In an interview you should know what they do.'
      ] },
      { title: 'The first one slowly, the next ones quickly', body: [
        'In a toolbar with ten icons, the first tooltip has a delay. If you then move to the neighbour, it can open at once. For this a common timer is needed.'
      ] },
      { title: 'A disabled button', body: [
        'A `disabled` button gets neither focus nor mouse events in some browsers. With `aria-disabled="true"` the tooltip can still explain why it does not work.'
      ] }
    ],
    walk: [
      'The complete component:',
      { code: { label: 'Tooltip.jsx', lang: 'jsx', src: "function place(button, tip, screen, gap = 8) {\n  const above = button.top - gap - tip.height;\n  const top = above >= gap ? above : button.bottom + gap;\n  const middle = button.left + button.width / 2 - tip.width / 2;\n  const left = Math.max(gap, Math.min(middle, screen.width - tip.width - gap));\n  return { left, top };\n}\n\nfunction IconButton({ label, tip, icon, onClick }) {\n  const id = useId();\n  const [hover, setHover] = useState(false);\n  const [focus, setFocus] = useState(false);\n  const [dismissed, setDismissed] = useState(false);\n  const open = (hover || focus) && !dismissed;\n\n  const timer = useRef(null);\n  const buttonRef = useRef(null);\n  const tipRef = useRef(null);\n\n  function later(value, ms) {\n    clearTimeout(timer.current);\n    timer.current = setTimeout(() => {\n      if (value) setDismissed(false);\n      setHover(value);\n    }, ms);\n  }\n  useEffect(() => () => clearTimeout(timer.current), []);\n\n  useEffect(() => {\n    if (!open) return;\n    function onKeyDown(event) {\n      if (event.key === 'Escape') setDismissed(true);\n    }\n    document.addEventListener('keydown', onKeyDown);\n    return () => document.removeEventListener('keydown', onKeyDown);\n  }, [open]);\n\n  useLayoutEffect(() => {\n    if (!open) return;\n    const tipElement = tipRef.current;\n    tipElement.showPopover?.();\n    const { left, top } = place(\n      buttonRef.current.getBoundingClientRect(),\n      tipElement.getBoundingClientRect(),\n      { width: document.documentElement.clientWidth },\n    );\n    tipElement.style.left = left + 'px';\n    tipElement.style.top = top + 'px';\n  }, [open, tip]);\n\n  return (\n    <span onPointerEnter={() => later(true, 400)} onPointerLeave={() => later(false, 150)}>\n      <button\n        ref={buttonRef}\n        type=\"button\"\n        aria-label={label}\n        aria-describedby={open ? id : undefined}\n        onFocus={() => { setDismissed(false); setFocus(true); }}\n        onBlur={() => setFocus(false)}\n        onClick={onClick}\n      >\n        {icon}\n      </button>\n      {open && <div ref={tipRef} id={id} role=\"tooltip\" popover=\"manual\">{tip}</div>}\n    </span>\n  );\n}", notes: [
        '**The wrapper** gets the mouse events. The tooltip lies inside it, so moving onto it does not count as leaving.',
        '**`showPopover?.()`** with a question mark: if a browser does not know it, the tooltip still appears.',
        '**No state for the place.** It is written directly to the element. So React does not have to render a second time.',
        '**The last cleanup** clears the timer if the component disappears.'
      ] } },
      { code: { label: 'tooltip.css', lang: 'css', src: "[role=tooltip] {\n  position: fixed;     /* the numbers count from the window */\n  inset: auto;         /* switch off the centring of popover */\n  margin: 0;\n  padding: 4px 8px;\n  background: #222; color: white; border: 0; border-radius: 4px;\n}" } }
    ],
    mistakes: [
      { wrong: 'The tooltip is the name of the icon button.', right: 'The button needs its own `aria-label`.' },
      { wrong: 'Only `onMouseEnter`.', right: 'Focus must open it as well.' },
      { wrong: 'One single value `open`.', right: 'Hover and focus separately, otherwise one closes the other.' },
      { wrong: 'A link inside the tooltip.', right: 'It cannot be reached. Take a popover that opens on click.' },
      { wrong: 'It disappears by itself after three seconds.', right: 'Some people read slowly. It stays until one leaves or presses Escape.' }
    ],
    say: [
      'I separate two questions: when is it open, and where does it stand. The button has its own name, the tooltip is only a description with aria-describedby.',
      'Hover and focus are two reasons that I store separately, Escape is a third value. The mouse waits 400 milliseconds, the focus opens at once, and closing has a short delay, so that you can move onto the tooltip.',
      'The place is calculated by a pure function: above, otherwise flip to below, and shift into the screen. I measure in useLayoutEffect, before anything is seen. On a phone there is no hover, so nothing important stands only there.'
    ],
    follow: [
      ['How do you test the place?', 'The pure function with numbers: middle, top edge, left and right edge. No browser is needed for this.'],
      ['What happens when the page is scrolled?', 'The tooltip would stand still. Simplest: close it on scrolling. Libraries follow the button.'],
      ['Tooltip or popover: what is the difference?', 'A tooltip is only text and opens on hover and focus. A popover opens on click and may contain buttons and links.'],
      ['Can you do it with CSS only?', 'Showing on `:hover` and `:focus-visible` yes. But Escape and shifting at the edge need more.'],
      ['Which rules must content on hover follow?', 'WCAG 1.4.13: it can be closed with Escape, the mouse can move onto it, and it stays until one leaves it.'],
      ['Why does `z-index` not help when a tooltip is cut off?', '`overflow` cuts, `z-index` only sorts. I take the top layer with `popover`, or a portal.']
    ],
    quiz: [
      ['Why does the icon button need an `aria-label`?', 'Otherwise it has no name for screen readers.'],
      ['Which two reasons open the tooltip?', 'Hover and focus.'],
      ['What does flip do?', 'It changes to the other side if there is no space.'],
      ['What does shift do?', 'It moves the tooltip along the edge into the screen.'],
      ['Where do we listen for Escape?', 'On the document.'],
      ['Why `useLayoutEffect`?', 'So that it is measured and placed before it can be seen.'],
      ['Does a tooltip with `position: fixed` always count from the window?', 'No. If a parent has `transform` or `filter`, it counts from this parent.']
    ],
    takeaways: [
      'Name for the button, tooltip only as an addition.',
      'Hover and focus, stored separately.',
      'Escape always closes.',
      'The place is a pure function.',
      'Nothing important only in the tooltip.'
    ],
    figures: [
      {
        id: 'parts', viewBox: '0 0 360 170', title: 'The parts',
        desc: 'Above the button is the tooltip with role tooltip. The button has an aria-label. The arrow aria-describedby leads from the button to the tooltip.',
        caption: 'The name belongs to the button. The tooltip explains it.',
        svg: `${B(60, 10, 160, 40, 'f-grey', 'Copies the link')}${T(290, 34, 'role=tooltip', 'd-dim d-small d-mid')}${A('M140 100 V54')}${T(230, 82, 'aria-describedby', 'd-dim d-small d-mid')}${B(90, 104, 100, 48, 'f-yellow', 'icon')}${T(270, 132, 'aria-label: Copy', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'place', viewBox: '0 0 360 200', title: 'Middle, flip, shift',
        desc: 'Normal: above the button. At the top edge: below it. At the right edge: moved to the left.',
        svg: frames([
          ['There is enough space: above the button, in the middle.', `${B(6, 6, 348, 188, 'f-grey', '')}${B(120, 60, 120, 34, 'f-green', 'tooltip')}${B(156, 104, 48, 40, 'f-yellow', '')}`],
          ['The button is at the top edge. Above it there is no space: flip to below.', `${B(6, 6, 348, 188, 'f-grey', '')}${B(156, 14, 48, 40, 'f-yellow', '')}${B(120, 64, 120, 34, 'f-green', 'tooltip')}`],
          ['The button is at the right edge. In the middle it would stick out.', `${B(6, 6, 348, 188, 'f-grey', '')}${B(298, 104, 48, 40, 'f-yellow', '')}${B(262, 60, 96, 34, 'f-red', 'tooltip')}`],
          ['So shift it to the left, until it fits.', `${B(6, 6, 348, 188, 'f-grey', '')}${B(298, 104, 48, 40, 'f-yellow', '')}${B(226, 60, 120, 34, 'f-green', 'tooltip')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Two reasons and Escape',
        intro: 'Switch the reasons on and off.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="tw-h"> mouse is on it</label><label><input type="checkbox" class="tw-f"> focus is on it</label><button type="button" class="tw-e">Escape</button></div><div class="demo-stage"><p>Tooltip: <b class="tw-o"></b></p></div><p class="demo-readout tw-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let no = false;
          function draw() { const h = $('.tw-h').checked, f = $('.tw-f').checked, o = (h || f) && !no; G.put($('.tw-o'), o ? 'open' : 'closed'); G.put($('.tw-r'), no && (h || f) ? 'Closed with Escape, although a reason is still there.' : h && f ? 'Two reasons. If one goes, it stays open.' : h ? 'Reason: the mouse.' : f ? 'Reason: the focus.' : 'No reason to be open.'); }
          for (const s of ['.tw-h', '.tw-f']) $(s).addEventListener('change', e => { if (e.target.checked) no = false; draw(); });
          $('.tw-e').addEventListener('click', () => { no = true; draw(); }); draw();
        },
        read: 'Tick both, then remove one. With a single value it would now be closed.'
      },
      {
        title: 'Flip and shift',
        intro: 'Move the button (yellow) and watch the tooltip.',
        markup: `<div class="demo-controls"><label>From left <input type="range" class="fs-x" min="0" max="220" value="100"></label><label>From top <input type="range" class="fs-y" min="0" max="120" value="60"></label></div><div class="demo-stage"><div class="fs-s"><div class="fs-t">tooltip</div><div class="fs-b"></div></div></div><p class="demo-readout fs-r" aria-live="polite"></p>`,
        css: `.fs-s{position:relative;width:260px;max-width:100%;height:160px;border:1px solid var(--line);border-radius:8px}.fs-b,.fs-t{position:absolute;box-sizing:border-box}.fs-b{width:40px;height:36px;border-radius:8px;background:#e0a92e}.fs-t{width:100px;height:26px;border-radius:6px;background:var(--accent);color:var(--card);text-align:center;font-size:14px;line-height:26px}`,
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const W = 260, x = +$('.fs-x').value, y = +$('.fs-y').value, above = y - 6 - 26; const flip = above < 4, top = flip ? y + 36 + 6 : above, mid = x + 20 - 50, left = Math.max(4, Math.min(mid, W - 104)); $('.fs-b').style.cssText = 'left:' + x + 'px;top:' + y + 'px'; $('.fs-t').style.cssText = 'left:' + left + 'px;top:' + top + 'px'; G.put($('.fs-r'), (flip ? 'Flip: no space above, so below. ' : 'Above. ') + (left !== mid ? 'Shift: moved by ' + Math.abs(left - mid) + ' px.' : 'In the middle.')); }
          root.addEventListener('input', draw); draw();
        },
        read: 'Go into the corners: there both happen at once.'
      }
    ],
    prereqs: [['uselayouteffect-tooltip-flicker', 'why you measure before the picture is shown'], ['dropdown-menu-button', 'the top layer'], ['accessibility-basics', 'names and roles']],
    related: ['uselayouteffect-tooltip-flicker', 'dropdown-menu-button', 'accessibility-basics', 'z-index-stacking-contexts', 'custom-modal-overlay'],
    staff: [
      'Ask first whether a visible word would do the job better than a bubble.',
      'Keep one bubble open at a time on a toolbar, and drop the delay for the second one.',
      'Watch `popover="hint"`, `interestfor` and anchor positioning: they replace most of this code.',
      'Test the place with numbers, the behaviour with a false clock, and the look once by eye.'
    ],
    sources: [
      ['W3C: WCAG 2.2, Content on Hover or Focus (1.4.13)', 'https://www.w3.org/TR/WCAG22/#content-on-hover-or-focus'],
      ['W3C ARIA APG: Tooltip pattern (work in progress)', 'https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/'],
      ['W3C: WAI-ARIA, tooltip role', 'https://w3c.github.io/aria/#tooltip'],
      ['MDN: Using the Popover API', 'https://developer.mozilla.org/en-US/docs/Web/API/Popover_API/Using'],
      ['MDN: Element.getBoundingClientRect()', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect'],
      ['MDN: :focus-visible', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:focus-visible'],
      ['Web platform status: popover=hint', 'https://webstatus.dev/features/popover-hint'],
      ['React Docs: useLayoutEffect', 'https://react.dev/reference/react/useLayoutEffect']
    ],
    portal: {
      good: ['The control has its own name; the tooltip is only a description (`aria-describedby`) and holds nothing that can be pressed. Open on hover (short delay) and focus (at once), Escape closes, the pointer may move onto it.', 'Place it with a pure function: above, flip below, shift into the screen; measure in a layout effect, top layer against clipping.'],
      code: { lang: 'jsx', tags: ['react', 'accessibility', 'positioning'], src: "const open = (hover || focus) && !dismissed;   // two reasons, one veto\n\nfunction place(button, tip, screen, gap = 8) {\n  const above = button.top - gap - tip.height;\n  const top = above >= gap ? above : button.bottom + gap;                 // flip\n  const middle = button.left + button.width / 2 - tip.width / 2;\n  const left = Math.max(gap, Math.min(middle, screen.width - tip.width - gap)); // shift\n  return { left, top };\n}" }
    }
  });
})();
