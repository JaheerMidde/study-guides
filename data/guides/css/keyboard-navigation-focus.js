(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('keyboard-navigation-focus', {
    schema: 3,
    id: 'keyboard-navigation-focus',
    track: 'css',
    order: 11,
    level: 'Medium',
    title: 'Keyboard navigation: skip links, focus order and :focus-visible',
    concepts: ['accessibility', 'keyboard', 'focus', 'skip links', 'focus-visible', 'css'],
    verified: '2026-12-29',
    goal: 'After this guide you can build a page that works completely with the keyboard: right order, visible focus, and no lost focus.',
    ask: ['What decides the **order** of the Tab key?', 'How do you build a **skip link**?', 'What is the difference between **`:focus`** and **`:focus-visible`**?', 'Where does the focus go when its element **disappears**?'],
    plain: 'Put your mouse away and try to use your page with the keyboard only. Does it work?',
    start: {
      know: 'You know HTML elements such as `<button>`, `<a>` and `<input>`.',
      need: 'Many people do not use a mouse: because of an illness, because they are blind, or because the keyboard is faster. For all of them the browser has the **focus**. It shows where the next key press goes.'
    },
    words: [
      ['Focus', 'The element that receives the keys at the moment.'], ['Tab stop', 'An element that Tab stops at.'], ['Focus ring', 'The frame around the element with the focus.'], ['DOM order', 'The order of the elements in the HTML.'], ['tabindex', 'Decides whether an element can receive the focus.'], ['Skip link', 'A link at the beginning that jumps over the menu.'], ['Roving tabindex', 'A group has only one tab stop. The arrow keys move inside it.'], ['Keyboard trap', 'You get in, but not out again.'],
      ['Shortcut', 'A key that triggers something directly, for example `/` for the search.']
    ],
    big: [
      { figure: 'keys' },
      { table: { title: 'The keys that people expect', head: ['Key', 'Effect'], rows: [['Tab', 'to the next element'], ['Shift + Tab', 'back'], ['Enter', 'follow a link, press a button'], ['Space', 'press a button, tick a box'], ['Arrow keys', 'inside a group: menu, tabs, radio buttons'], ['Escape', 'close']] } }
    ],
    lesson: [
      {
        title: 'What can receive the focus?',
        body: [
          { word: ['Focus', 'Exactly one element has it, or none. In JavaScript you find it with `document.activeElement`.'] },
          { word: ['Tab stop', 'By itself this works for links with `href`, buttons and form fields. **Not** for `<div>` and `<span>`.'] },
          { code: { label: 'the most common mistake', lang: 'html', src: "<div class=\"button\" onclick=\"save()\">Save</div>    <!-- cannot be reached -->\n<button onclick=\"save()\">Save</button>            <!-- Tab, Enter and Space work -->" } },
          { word: ['tabindex', 'With it you change this. There are only two useful values:'] },
          { table: { title: 'tabindex', head: ['Value', 'Effect'], rows: [['`0`', 'reachable with Tab, at its place in the order'], ['`-1`', 'only by JavaScript with `.focus()`'], ['`1` and more', 'jumps before everything else. **Never use it**']] } },
          { think: { q: 'Should every heading get `tabindex="0"`, so that screen readers find it?', a: 'No. Screen readers read text without focus. Only things that can be **operated** need a tab stop.' } }
        ]
      },
      {
        title: 'The order comes from the HTML',
        body: [
          { word: ['DOM order', 'Tab follows the order in the HTML, not what you see. With `order`, `row-reverse` or `position`, CSS changes only the picture.'] },
          { play: { id: 'order', title: 'Try it: press Tab', html: "<div class=\"row\">\n  <button>First in the HTML</button>\n  <button>Second</button>\n  <button>Third</button>\n</div>\n\n<style>\n  .row { display: flex; gap: 8px; flex-direction: row-reverse; justify-content: flex-end; }\n  button:focus-visible { outline: 3px solid orange; outline-offset: 2px; }\n</style>", task: 'Click beside the buttons, then press Tab. The focus goes from right to left. Repair it by removing one property.', height: 90 } },
          'So put the elements into the HTML in the order in which one reads them.',
          { think: { q: 'A design shows the picture on the left and the button on the right, on phones the other way round. What do you do?', a: 'Choose one sensible order for the HTML. If only a picture changes places, that is harmless, because it is no tab stop.' } }
        ]
      },
      {
        title: 'A skip link',
        body: [
          { word: ['Skip link', 'Before the content there is often a menu with 20 links. Nobody wants to press Tab 20 times on every page.'] },
          { play: { id: 'skip', title: 'The skip link', html: "<a class=\"skip\" href=\"#content\">Skip to content</a>\n<nav><a href=\"#\">Home</a> <a href=\"#\">Products</a> <a href=\"#\">Help</a></nav>\n<main id=\"content\" tabindex=\"-1\">\n  <h1>Products</h1>\n  <button>Buy</button>\n</main>\n\n<style>\n  .skip { position: absolute; left: 8px; top: -60px; background: black; color: white; padding: 8px; }\n  .skip:focus { top: 8px; }\n  h1 { font-size: 1.2rem; }\n</style>", task: 'Click into the empty area at the top, then press Tab once.', height: 170 } },
          { lines: { title: 'The important parts', lang: 'html', rows: [
            ['first element in the body', 'So that it is the first tab stop.'],
            ['top: -60px', 'Invisible at first. Not with `display: none`, otherwise it could not be focused.'],
            ['.skip:focus { top: 8px }', 'As soon as it has the focus, it appears.'],
            ['tabindex="-1" on main', 'So that the focus really moves there.']
          ] } },
          { think: { q: 'How do you test whether it works?', a: 'Press Enter on it, and then Tab **once**. If you land on "Buy", it is right.' } }
        ]
      },
      {
        title: 'Show where the focus is',
        body: [
          { word: ['Focus ring', 'Without it, nobody knows where they are. Never write `outline: none` without a replacement.'] },
          { table: { title: 'Three selectors', head: ['Selector', 'When?'], rows: [['`:focus`', 'always when the element has the focus, also after a click'], ['`:focus-visible`', 'when the ring is useful: after the keyboard, and in text fields'], ['`:focus-within`', 'when something **inside** has the focus']] } },
          { code: { label: 'a ring that can be seen everywhere', lang: 'css', src: ":focus-visible {\n  outline: 3px solid white;\n  box-shadow: 0 0 0 6px black;    /* second colour around it */\n}\n\n:root {\n  scroll-padding-top: 80px;       /* height of a sticky header */\n}" } },
          'The two colours make sure that it can be seen on light and dark backgrounds. `scroll-padding-top` prevents the sticky header from covering the element.',
          { demo: 0 },
          { think: { q: 'Why not only `box-shadow`?', a: 'In the high contrast mode of Windows, shadows are removed. The `outline` remains.' } }
        ]
      },
      {
        title: 'Groups: one stop, then arrow keys',
        body: [
          { word: ['Roving tabindex', 'A toolbar with 12 buttons should not be 12 tab stops. One button has `tabindex="0"`, all others `-1`. The arrow keys move the 0.'] },
          { stepper: 'roving' },
          { play: { id: 'toolbar', title: 'A small toolbar', html: "<div role=\"toolbar\" aria-label=\"Text\">\n  <button tabindex=\"0\">Bold</button>\n  <button tabindex=\"-1\">Italic</button>\n  <button tabindex=\"-1\">Link</button>\n</div>\n<p><button>After it</button></p>\n\n<script>\n  const bar = document.querySelector('[role=toolbar]');\n  const buttons = [...bar.querySelectorAll('button')];\n\n  bar.addEventListener('keydown', event => {\n    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];\n    if (!step) return;\n    event.preventDefault();\n    const now = buttons.indexOf(document.activeElement);\n    const next = buttons[(now + step + buttons.length) % buttons.length];\n    for (const b of buttons) b.tabIndex = b === next ? 0 : -1;\n    next.focus();\n  });\n</script>", run: true, task: 'Tab into the group, move with the arrow keys, and press Tab again. Then add Home and End.', height: 110 } },
          { think: { q: 'You leave the group and come back. On which button do you land?', a: 'On the last one, because it still has `tabindex="0"`. That is pleasant.' } }
        ]
      },
      {
        title: 'Shortcuts: useful and dangerous',
        body: [
          'Large apps have keys of their own: `/` jumps into the search, `?` shows a help, `Ctrl + K` opens a list of commands. For people who use the keyboard this saves a lot. But one can do a lot of damage with it.',
          'HTML has an attribute for it: `accesskey="s"`. Better **do not use** it. Each browser needs other additional keys, it collides with keys of the screen reader, and nobody sees that it exists.',
          { word: ['Shortcut', 'Better write a listener of your own. It needs three checks:'] },
          { lines: { title: 'A careful shortcut', lang: 'js', rows: [
            ["document.addEventListener('keydown', event => {", 'Listens on the whole page.'],
            ["  if (event.target.closest('input, textarea, select, [contenteditable]')) return;", '**1.** Somebody is typing. Then "/" is simply a letter.'],
            ['  if (event.ctrlKey || event.metaKey || event.altKey) return;', '**2.** Leave combinations to the browser, for example Ctrl + F.'],
            ["  if (event.key !== '/') return;", '**3.** Only our key. `key` is the character, no matter where it lies on the keyboard.'],
            ['  event.preventDefault();', 'Otherwise the "/" would land in the field.'],
            ["  document.querySelector('#search').focus();", 'Do it.'],
            ['});', 'The end.']
          ] } },
          { play: { id: 'keys', title: 'Try it: a shortcut that does not disturb', task: 'Press "/" outside of the field. Then type "1/2" in the field: does the shortcut disturb you?', html: "<label>Search <input id=\"search\"></label>\n<p id=\"info\">Click here and press \"/\"</p>\n<script>\n  document.addEventListener('keydown', event => {\n    if (event.target.closest('input, textarea')) return;\n    if (event.ctrlKey || event.metaKey || event.altKey || event.key !== '/') return;\n    event.preventDefault();\n    document.querySelector('#search').focus();\n  });\n</script>" } },
          'The accessibility rules (WCAG 2.1.4) demand one more thing. If a shortcut is only a **single letter**, people must be able to switch it off or change it. The reason: whoever controls the computer by voice says "send mail", and the page understands s, e, n, d.',
          'And show your shortcuts: a list under `?`, and small labels in the menu. A key that nobody knows helps nobody.',
          { think: { q: 'Your app uses "Ctrl + S" for saving. Is that all right?', a: 'Yes, if it really saves, because people expect exactly this. Never take a browser key for something else, for example Ctrl + W or Ctrl + F.' } }
        ]
      },
      {
        title: 'Never lose the focus',
        body: [
          'If the element with the focus is removed, the focus falls to `<body>`. The next Tab begins at the top of the page again. For somebody with a screen reader, everything suddenly goes silent.',
          { table: { title: 'Where to?', head: ['What disappears', 'New place of the focus'], rows: [['a dialog', 'back to the button that opened it'], ['a deleted row', 'the next row, or the heading of the list'], ['a page (without reloading)', 'the heading of the new page']] } },
          { word: ['Keyboard trap', 'The opposite mistake: an element that you cannot leave. A dialog may hold the focus, but Escape must close it.'] },
          { demo: 1 },
          { think: { q: 'A button gets `disabled` while saving, and it has the focus. What happens?', a: 'In some browsers the focus is lost. For a short time `aria-disabled="true"` is better, and you ignore the click.' } }
        ]
      }
    ],
    deeper: [
      { title: 'inert', body: [
        'With the attribute `inert` a whole area can no longer be reached: not by Tab, not by click, not by screen reader. A modal `<dialog>` does this with the page behind it by itself.'
      ] },
      { title: 'Safari on the Mac', body: [
        'There, Tab jumps over links by default. This is a setting of the user, not a mistake of your page.'
      ] },
      { title: 'aria-activedescendant', body: [
        'In a search box with suggestions, the focus must stay in the text field. Then this attribute points to the marked suggestion.'
      ] },
      { title: 'Visible is not enough', body: [
        'The WCAG rules demand among other things: everything reachable by keyboard, a sensible order, a visible focus, and that it is not completely covered.'
      ] }
    ],
    walk: [
      'Delete a row, and keep the focus. This is often forgotten:',
      { play: { id: 'remove', title: 'A list with a "Remove" button', html: "<h2 tabindex=\"-1\">Cart</h2>\n<ul>\n  <li>Pen <button>Remove pen</button></li>\n  <li>Bag <button>Remove bag</button></li>\n  <li>Book <button>Remove book</button></li>\n</ul>\n<p role=\"status\"></p>\n\n<script>\n  const list = document.querySelector('ul');\n\n  list.addEventListener('click', event => {\n    const button = event.target.closest('button');\n    if (!button) return;\n    const row = button.closest('li');\n    const next = row.nextElementSibling ?? row.previousElementSibling;\n\n    const target = next ? next.querySelector('button') : document.querySelector('h2');\n    target.focus();                 // first move the focus\n    row.remove();                   // then remove\n    document.querySelector('[role=status]').textContent = button.textContent.replace('Remove ', '') + ' removed';\n  });\n</script>", run: true, task: 'Remove all three rows with the keyboard only. Then delete the line with `target.focus()` and try again.', height: 220 } },
      { lines: { title: 'The three decisions', lang: 'js', rows: [
        ['nextElementSibling ?? previousElementSibling', 'The next row. If there is none, the previous one.'],
        ['… : document.querySelector(\'h2\')', 'If the list is empty, the heading.'],
        ['role="status"', 'Says to screen readers what has happened.']
      ] } },
      'And how to test: with real key presses, not with `.focus()`.',
      { code: { label: 'keyboard.spec.js', lang: 'js', src: "test('skip link leads to the content', async ({ page }) => {\n  await page.goto('/products');\n  await page.keyboard.press('Tab');\n  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();\n  await page.keyboard.press('Enter');\n  await page.keyboard.press('Tab');\n  await expect(page.getByRole('main').getByRole('button').first()).toBeFocused();\n});" } }
    ],
    mistakes: [
      { wrong: '`<div onclick>` as a button.', right: 'Take `<button>`. It brings focus, Enter and Space along.' },
      { wrong: '`tabindex="1"` for something important.', right: 'It destroys the order of the page. Only 0 and -1.' },
      { wrong: '`outline: none`, because the ring is ugly.', right: 'Design a ring of your own with `:focus-visible`.' },
      { wrong: 'Changing the order with CSS.', right: 'Tab follows the HTML. Change it there.' },
      { wrong: 'Removing an element that has the focus.', right: 'First move the focus, then remove.' },
      { wrong: 'A shortcut with a single letter that also fires while somebody is typing.', right: 'Check first whether the focus is in a field, and let people switch it off.' },
      { wrong: 'Using `accesskey`.', right: 'It collides with the browser and the screen reader. Use a careful listener and a visible list.' }
    ],
    say: [
      'I check three things: can I reach everything, do I see where I am, and does the order make sense? The order comes from the HTML, so I do not rearrange buttons with CSS, and use no positive tabindex.',
      'The first element is a skip link that appears with the focus. Its target has tabindex -1. The ring is designed with :focus-visible, with an outline and a second colour.',
      'Groups get one tab stop and arrow keys. And before I remove an element with the focus, I move the focus to a sensible place.'
    ],
    follow: [
      ['The designer does not want a ring. What do you say?', 'With `:focus-visible` mouse users do not see it on buttons. For keyboard users it is indispensable, and the rules demand it.'],
      ['Does this matter on phones?', 'Yes. Many connect a keyboard, or use switches and screen readers that rely on the same order.'],
      ['When do you set the focus with JavaScript?', 'Only if something has happened that the user started: open a dialog, delete a row, show an error. Never for no reason.'],
      ['How do you test it quickly?', 'Put the mouse away, and use the page once completely with Tab, Shift+Tab, Enter and Escape.'],
      ['What do you look out for with keyboard shortcuts?', 'Not while typing in a field, no keys of the browser, single letters must be switched off if wanted, and there is a visible list of them.']
    ],
    quiz: [
      ['What decides the Tab order?', 'The order in the HTML.'],
      ['What does `tabindex="-1"` mean?', 'It can only be focused by JavaScript, not with Tab.'],
      ['Which selector shows the ring only when it is useful?', '`:focus-visible`'],
      ['Why must a skip link not have `display: none`?', 'Then it could not receive the focus.'],
      ['How many tab stops does a toolbar need?', 'One.'],
      ['Where does the focus go after a dialog is closed?', 'Back to the button that opened it.'],
      ['Why is `accesskey` hardly used?', 'Every browser needs other additional keys, and it collides with screen readers.']
    ],
    takeaways: [
      'Real buttons and links do almost everything by themselves.',
      'HTML order = Tab order.',
      'Always show the focus.',
      'Groups: one stop, then arrow keys.',
      'First move the focus, then remove.'
    ],
    figures: [
      {
        id: 'keys', viewBox: '0 0 360 170', title: 'The way of the Tab key',
        desc: 'Skip link, then the menu links, then the content. The skip link jumps directly to the content.',
        caption: 'With the skip link it is two key presses instead of twenty.',
        svg: `${B(8, 60, 82, 44, 'f-green', 'Skip link')}${A('M90 82 H112')}${B(116, 60, 106, 44, 'f-grey', 'Menu', '20 links')}${A('M222 82 H252')}${B(256, 60, 96, 44, 'f-blue', 'Content')}${L('M49 60 V24 H304')}${A('M304 24 V56')}${T(176, 18, 'Enter', 'd-bold d-mid')}${T(176, 136, 'Tab, Tab, Tab …', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'roving', viewBox: '0 0 360 160', title: 'The 0 moves',
        desc: 'Three buttons with tabindex 0, -1, -1. After the right arrow the second one has 0. Tab leaves the group.',
        svg: frames([
          ['Tab enters the group. It stops at the button with the 0.', `${B(8, 30, 100, 56, 'f-yellow', 'Bold', 'tabindex 0')}${B(130, 30, 100, 56, 'f-grey', 'Italic', '-1')}${B(252, 30, 100, 56, 'f-grey', 'Link', '-1')}${T(58, 116, 'focus', 'd-bold d-mid')}`],
          ['Right arrow: Bold gets -1, Italic gets 0 and the focus.', `${B(8, 30, 100, 56, 'f-grey', 'Bold', '-1')}${A('M108 58 H126')}${B(130, 30, 100, 56, 'f-yellow', 'Italic', 'tabindex 0')}${B(252, 30, 100, 56, 'f-grey', 'Link', '-1')}${T(180, 116, 'focus', 'd-bold d-mid')}`],
          ['Tab leaves the group. Link is skipped, because it has -1. Italic keeps the 0 for the next visit.', `${B(8, 30, 100, 56, 'f-grey', 'Bold', '-1')}${B(130, 30, 100, 56, 'f-green', 'Italic', 'tabindex 0')}${B(252, 30, 100, 56, 'f-grey', 'Link', '-1')}${T(180, 128, 'focus is after the group', 'd-bold d-mid')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Compare the rings',
        intro: 'Click on the buttons, and then go through them with Tab.',
        markup: `<div class="demo-stage fr-s"><button type="button" class="fr-a">:focus</button><button type="button" class="fr-b">:focus-visible</button><button type="button" class="fr-c">outline: none</button></div><p class="demo-readout fr-r" aria-live="polite">Which one shows a ring after a mouse click?</p>`,
        css: `.fr-s{display:flex;flex-wrap:wrap;gap:16px}.fr-s button{padding:10px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--text)}.fr-s .fr-a:focus,.fr-s .fr-b:focus-visible{outline:3px solid var(--accent);outline-offset:3px}.fr-s .fr-b:focus:not(:focus-visible){outline:none}.fr-s .fr-c:focus,.fr-s .fr-c:focus-visible{outline:none}`,
        js(root, G) {
          const r = root.querySelector('.fr-r'); let mouse = false;
          root.addEventListener('pointerdown', () => { mouse = true; }); root.addEventListener('keydown', () => { mouse = false; });
          root.addEventListener('focusin', e => { const c = e.target.className; G.put(r, c === 'fr-a' ? 'Ring always, also after a click.' : c === 'fr-b' ? (mouse ? 'Clicked with the mouse: no ring needed.' : 'With the keyboard: the ring is there.') : 'You are here, but nobody can see it.'); });
        },
        read: 'The third button is the mistake that most pages have.'
      },
      {
        title: 'Where should the focus go?',
        intro: 'Choose the best place.',
        markup: `<div class="demo-stage"><b class="wf-q"></b></div><div class="demo-controls"><button type="button" data-a="b">Button that opened it</button><button type="button" data-a="n">Next row</button><button type="button" data-a="h">Heading</button><button type="button" class="wf-n">Next</button></div><p class="demo-readout wf-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['A dialog is closed', 'b', 'So you go on where you were.'], ['Row 3 of 8 is deleted', 'n', 'The way through the list goes on.'], ['The last row of a list is deleted, the list is empty', 'h', 'There is no row any more. The heading says where you are.'], ['A click on a link changes the page without reloading', 'h', 'A screen reader then reads the name of the new page.']]; let at = 0;
          function draw() { G.put($('.wf-q'), Q[at][0]); G.put($('.wf-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.wf-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'Another place is better. ') + Q[at][2]));
          $('.wf-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Ask yourself: what would the person want to do next?'
      }
    ],
    prereqs: [['accessibility-basics', 'who uses the keyboard'], ['semantic-html-landmarks', 'why a real `<button>` is better'], ['css-layout', 'Flexbox and position']],
    related: ['accessibility-basics', 'semantic-html-landmarks', 'custom-modal-overlay', 'tabs-compound-components', 'z-index-stacking-contexts'],
    staff: [
      'Shortcuts with one letter need a switch, and never the only way to a function.',
      'One rule for the ring in the design system, and a lint rule against `outline: none`.',
      'A test finds missing, covered and trapped. People find what makes no sense.',
      'Calculate `scroll-padding` from the heights of everything that floats.'
    ],
    sources: [
      ['MDN: tabindex', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/tabindex'],
      ['MDN: :focus-visible', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:focus-visible'],
      ['W3C APG: Developing a Keyboard Interface', 'https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/'],
      ['W3C: Understanding 2.4.11 Focus Not Obscured (Minimum)', 'https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum'],
      ['W3C: Understanding 2.4.13 Focus Appearance', 'https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance'],
      ['W3C: Understanding 2.1.4 Character Key Shortcuts', 'https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts'],
      ['Chrome for Developers: Keyboard focusable scrollers', 'https://developer.chrome.com/blog/keyboard-focusable-scrollers'],
      ['Web Platform Status: reading-flow', 'https://webstatus.dev/features/reading-flow'],
      ['Web Platform Status: focusgroup', 'https://webstatus.dev/features/focusgroup'],
      ['Apple: Keyboard shortcuts in Safari on Mac', 'https://support.apple.com/en-gb/guide/safari/cpsh003/mac']
    ],
    portal: {
      good: ['The Tab order follows the HTML, not CSS. Skip link first, with a target that has `tabindex="-1"`. Never a positive `tabindex`. One stop per toolbar with a roving tabindex.', 'Style `:focus-visible` with an `outline` (it survives forced colours) and a second colour. With a sticky header set `scroll-padding-top`. Test with real keys in both directions.'],
      code: { lang: 'css', tags: ['accessibility', 'focus', 'keyboard'], src: ":root { scroll-padding-top: 80px; }   /* height of the sticky header */\n:focus-visible { outline: 3px solid white; box-shadow: 0 0 0 6px black; }\n.skip { position: absolute; top: -60px; }\n.skip:focus { top: 8px; }" }
    }
  });
})();
