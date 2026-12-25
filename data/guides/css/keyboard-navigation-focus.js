(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const R = (x, y, w, h, c) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`;
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the page as a sketch. at = the part that has the focus, keys = number of keys so far.
  const fr = (key, at, keys, note, k = 'd-dim', done = 0) => {
    const c = n => n === at ? 'f-yellow' : 'f-grey';
    return `${T(12, 24, key, 'd-bold')}${T(708, 24, keys + (keys === 1 ? ' key' : ' keys'), 'd-bold d-end')}
    ${at === 'skip' ? B(12, 38, 180, 34, 'f-yellow', 'Skip to the catalogue') : B(12, 38, 180, 34, 'f-green', 'Fennel Row')}${B(200, 38, 508, 34, 'f-green', ['header: 8 stops with links, a menu and the search', 'd-small'])}
    ${B(12, 84, 180, 34, c('h1'), 'Seed catalogue')}${B(200, 84, 508, 34, 'f-none')}${['All', 'Beans', 'Flowers', 'Herbs', 'Roots'].map((n, i) => B(206 + i * 100, 89, 94, 24, i === 0 ? c('bar') : 'f-grey', [n, 'd-small'])).join('')}
    ${['Marigold', 'Chives', 'Runner bean'].map((n, i) => B(12 + i * 236, 130, 112, 38, c('a' + i), n) + B(130 + i * 236, 130, 106, 38, i === 2 && done ? 'f-yellow' : c('b' + i), [i === 2 && done ? 'Borrowed' : 'Borrow', 'd-small'])).join('')}${T(360, 196, note, k + ' d-mid')}`;
  };

  registerGuide('keyboard-navigation-focus', {
    schema: 2,
    id: 'keyboard-navigation-focus', track: 'css', order: 11, level: 'Medium',
    title: 'Keyboard navigation: skip links, focus order and :focus-visible',
    concepts: ['accessibility', 'keyboard', 'focus', 'skip links', 'focus-visible', 'css'],
    verified: '2026-12-25',
    goal: 'Desta has a broken wrist and uses the catalogue of a seed library with one hand on the keyboard. Borrowing the runner bean takes 18 presses of the Tab key, no ring shows where the focus is, and two packets hide under the header. By the end of this guide you will know what is in the Tab order, how to halve the way with a skip link and one stop per toolbar, how to draw a ring that is visible on every background, where the focus goes when its element disappears, and how to test this with real keys.',
    question: ['Make this page fully usable with the keyboard: skip links, focus order and :focus-visible.'],
    ask: [
      'What decides the **order** of the Tab key, and why is a positive `tabindex` a mistake?',
      'How do you build a **skip link** that really moves the focus?',
      'What is the difference between **`:focus`**, **`:focus-visible`** and **`:focus-within`**?',
      'Where does the focus go when its element **disappears**?'
    ],
    plain: 'Put the mouse into a drawer. Can you still reach everything, in a sensible order, and do you always see where you are?',
    expects: [
      'That you know **what gets a Tab stop** by itself, and what does not.',
      'That you keep the **order in the HTML** the same as the order on the screen.',
      'That you replace the ring and never only **remove** it.',
      'That you check whether the focused element is **covered** by a sticky header.',
      'That you test with **real key presses** and not with `element.focus()`.'
    ],
    words: [
      ['Focus', 'The mark on the one element that receives the keys.'],
      ['Tab stop', 'An element on which the Tab key halts.'],
      ['Tab order', 'The order of these stops. Shift and Tab together go backwards.'],
      ['Focus ring', 'The visible frame around the element with the focus.'],
      ['Focusable', 'Able to receive the focus, by key, by click, or only by script.'],
      ['`tabindex`', 'The attribute that puts an element into the Tab order or takes it out.'],
      ['Skip link', 'A link at the very top that jumps over the header.'],
      ['DOM order', 'The order in which elements stand in the HTML.'],
      ['Starting point', 'The place from which the browser looks for the next stop.'],
      ['Composite widget', 'Several controls that belong together, such as a toolbar.'],
      ['Roving tabindex', 'Only one control of the group has `0`, the others have `-1`, and the `0` moves along.'],
      ['Forced colours', 'A mode of the system that replaces the colours of a page with a few strong ones.'],
      ['Keyboard trap', 'A place that the keyboard can enter but not leave.'],
      ['WCAG', 'The guidelines for accessible web content. Level A is the minimum, AA the usual goal, AAA the strictest.']
    ],
    prereqs: [['accessibility-basics', 'who uses the keyboard, and the first test without a mouse'], ['semantic-html-landmarks', 'why a real `<button>` brings its keys with it'], ['css-layout', 'flex and grid, which can change the visible order']],
    analogy: {
      title: 'a guided walk through a garden',
      paras: [
        'A visitor walks through a botanical garden along numbered posts. The posts are the **Tab stops**, and the visitor can only go to the next or the previous one. If post 7 stands beside post 2, the walk becomes a zigzag. If somebody has taken the lamp away, the visitor stands in the dark. And if the way to the roses leads past 15 posts at the entrance every day, a side gate is a kindness.',
        'The side gate is the **skip link**. The lamp is the **focus ring**. The numbers are the order in your **HTML**, and not the order in which the flower beds happen to lie. And when a bed is dug up while the visitor stands in it, somebody has to lead them to the next one. That is your script.'
      ]
    },
    figures: [
      {
        id: 'count', viewBox: '0 0 720 214', title: 'Keys from the top of the page to the runner bean',
        desc: 'Two rows of small boxes, one box for each key. Before: 18 keys, of which 7 are in the header, 5 in the filters, and 6 in the packets. After: 9 keys, of which 2 are for the skip link, 1 for the filters and 6 for the packets.',
        caption: 'Counted with real key presses in Chrome 159. The six keys for the packets are the same. What **disappears** is the way there.',
        svg: `${[['before: 18 keys', [['header', 7, 'f-red'], ['filters', 5, 'f-orange'], ['packets', 6, 'f-green']], 44], ['after: 9 keys', [['skip link', 2, 'f-blue'], ['', 1, 'f-orange'], ['packets', 6, 'f-green']], 134]].map(([t, ps, y]) => { let x = 12; return T(12, y - 14, t, 'd-bold') + ps.map(([n, k, c]) => { const s = x; const out = Array.from({ length: k }, (_, i) => R(s + i * 38, y, 32, 32, c)).join('') + T(s + (k * 38 - 6) / 2, y + 52, n, 'd-dim d-small d-mid'); x += k * 38; return out; }).join(''); }).join('')}${T(110, 208, 'filters: one stop', 'd-dim d-small d-mid')}${L('M108 170 V194', ' d-dash')}`
      },
      {
        id: 'orders', viewBox: '0 0 720 226', title: 'What the eye sees, and what the Tab key does',
        desc: 'Two sketches of the page. Left, before: the box Due back stands on the left of the packets because of CSS order minus 1, but it comes last in the HTML. The numbers show the Tab order: filters 1, packets 2, and Due back 3, so the way goes back to the left at the end. Right, after: the box stands on the right and also comes last. The numbers follow the eye.',
        caption: 'CSS moves boxes, but **not the Tab order**. The repair is in the HTML, or in giving up the move.',
        svg: `${T(170, 22, 'before: order: -1', 'd-bad d-mono d-mid')}${B(12, 38, 104, 150, 'f-red', ['3', 'd-title'], ['Due back', 'd-small'])}${B(128, 38, 200, 46, 'f-grey', ['1  filters', 'd-text'])}${B(128, 96, 200, 92, 'f-grey', ['2  packets', 'd-text'])}${A('M228 188 V206 H64 V192', '-bad')}
          ${L('M360 10 V214', ' d-dash')}${T(550, 22, 'after: as in the HTML', 'd-good d-mid')}${B(392, 38, 200, 46, 'f-grey', ['1  filters', 'd-text'])}${B(392, 96, 200, 92, 'f-grey', ['2  packets', 'd-text'])}${B(604, 38, 104, 150, 'f-green', ['3', 'd-title'], ['Due back', 'd-small'])}`
      },
      {
        id: 'contrast', viewBox: '0 0 720 262', title: 'One ring, three backgrounds',
        desc: 'Bars drawn to scale for the contrast between ring and background. The blue ring reaches 5.2 on the white page, but only 1.8 on the dark green header and 2.4 around an amber button. The ring with two colours, white and nearly black, reaches 18.9 on white, 9.1 on green and 8.8 on amber. A dashed line marks the minimum of 3.',
        caption: 'With white **and** nearly black, one of the two always stands out. Even on the worst grey it is more than 4 to 1.',
        svg: `${[['white page', 5.17, 18.88], ['dark green header', 1.76, 9.11], ['amber button', 2.41, 8.79]].map(([n, a, b], i) => `${T(12, 60 + i * 70, n, 'd-bold')}${R(170, 36 + i * 70, a * 26, 22, a < 3 ? 'f-red' : 'f-blue')}${T(Math.max(258, 180 + a * 26), 52 + i * 70, 'blue ' + a.toFixed(1), a < 3 ? 'd-bad d-small' : 'd-small d-text')}${R(170, 62 + i * 70, b * 26, 22, 'f-green')}${T(258, 78 + i * 70, 'two colours ' + b.toFixed(1), 'd-small d-text')}`).join('')}${L('M248 24 V232', ' d-dash')}${T(248, 250, 'minimum 3 : 1', 'd-warn d-small d-mid')}`
      },
      {
        id: 'sticky', viewBox: '0 0 720 232', title: 'Going back with Shift and Tab',
        desc: 'Two windows with a sticky header of 72 pixels at the top. Left, before: the packet Broad bean was scrolled to the upper edge, its button lies at 20 pixels and so completely under the header. Right, after: with scroll-padding-top of 88 pixels, the same button is visible below the header.',
        caption: 'The browser does scroll to the element. It just does not know about the **header** in front of it.',
        svg: `${[['without scroll-padding', 0], ['scroll-padding-top: 88px', 1]].map(([t, ok], i) => { const x = 12 + i * 366; return `${T(x + 165, 22, t, (ok ? 'd-good' : 'd-bad') + (i ? ' d-mono' : '') + ' d-mid')}<rect class="f-none" x="${x}" y="34" width="330" height="186" rx="8"/>${ok ? '' : B(x + 200, 54, 118, 40, 'f-yellow', 'Borrow')}<rect class="f-green" x="${x}" y="34" width="330" height="72" rx="8"${ok ? '' : ' fill-opacity="1"'}/>${T(x + 14, 60, 'sticky header, 72 px', 'd-bold')}${ok ? B(x + 200, 122, 118, 40, 'f-yellow', 'Borrow') + T(x + 14, 148, 'Broad bean', 'd-text') : T(x + 14, 86, 'Broad bean is behind it', 'd-bad d-small')}${B(x + 200, ok ? 172 : 150, 118, 40, 'f-grey', 'Borrow')}${T(x + 14, ok ? 198 : 176, 'Parsley', 'd-text')}`; }).join('')}`
      },
      {
        id: 'widgets', viewBox: '0 0 720 224', title: 'Two ways to have one stop for many',
        desc: 'Left, roving tabindex: three buttons All, Beans and Flowers with tabindex minus 1, 0 and minus 1. The real focus is on Beans. Right, aria-activedescendant: the focus stays on the search field, whose attribute names the option Beans in the list below. The list only looks as if the option had the focus.',
        caption: 'Left the **focus** moves. Right only a **name** moves, and you draw the frame and scroll yourself.',
        svg: `${T(170, 24, 'roving tabindex', 'd-bold d-mid')}${[['All', '-1'], ['Beans', '0'], ['Flowers', '-1']].map(([n, t], i) => B(12 + i * 110, 60, 100, 66, i === 1 ? 'f-yellow' : 'f-grey', n, ['tabindex=' + t, 'd-mono d-small'])).join('')}${A('M170 164 V132', '-good')}${T(170, 184, 'document.activeElement', 'd-mono d-small d-mid')}
          ${L('M360 10 V214', ' d-dash')}${T(550, 24, 'aria-activedescendant', 'd-bold d-mid')}${B(392, 40, 316, 46, 'f-yellow', ['input  aria-activedescendant="o2"', 'd-mono d-small'])}${['o1  Beetroot', 'o2  Beans', 'o3  Broad bean'].map((n, i) => B(470, 98 + i * 32, 238, 28, i === 1 ? 'f-blue' : 'f-grey', [n, 'd-small'])).join('')}${A('M430 86 V144 H462')}${T(392, 214, 'the focus stays in the field', 'd-dim d-small')}`
      }
    ],
    steppers: [{
      id: 'way', viewBox: '0 0 720 210', title: 'The repaired way to the runner bean',
      desc: 'Seven frames with a sketch of the page: the header, the heading, the filters and three packets. The part with the focus is yellow. The first Tab shows the skip link. Enter moves the focus to the heading. One Tab goes to the filters, one to the first packet, five more to the button Borrow of the runner bean. Enter borrows it, and the focus stays on the button.',
      svg: `<g class="step-frame" data-caption="Step 1: the page has loaded. Nothing has the focus yet, and the starting point is the top of the page.">${fr('nothing pressed', '', 0, 'the header has 8 stops, and Desta wants to get past them')}</g>
        <g class="step-frame" data-caption="Step 2: the first Tab. The skip link was outside the window. Now it has the focus and slides into view, so everybody can see what Enter would do.">${fr('Tab', 'skip', 1, 'visible only while it has the focus', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 3: Enter follows the link. The heading has tabindex -1, so it can receive the focus. The ring shows where the page goes on.">${fr('Enter', 'h1', 2, 'the whole header has been skipped', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 4: Tab goes on from the heading. The five filters are one stop. With the arrow keys Desta could go from filter to filter, but the runner bean is near.">${fr('Tab', 'bar', 3, 'one stop, and the arrow keys inside it')}</g>
        <g class="step-frame" data-caption="Step 5: the next Tab leaves the filters at once, whichever one was active. The first packet is reached.">${fr('Tab', 'a0', 4, 'each packet has two stops: the link and the button')}</g>
        <g class="step-frame" data-caption="Step 6: five more presses go through Marigold and Chives to the button of the runner bean. Together that is nine keys instead of eighteen.">${fr('Tab, five times', 'b2', 9, 'the order is the order of the HTML, and of the screen')}</g>
        <g class="step-frame" data-caption="Step 7: Enter borrows the packet. The button stays in the page and now says Borrowed. So the focus stays as well, and Desta can go on from here.">${fr('Enter', 'b2', 10, 'nothing disappears under the hands', 'd-good', 1)}</g>`
    }],
    bigPicture: [
      'Desta works with one hand. Others never use a mouse: people whose hands shake, people with a screen reader, and people who are simply faster with keys. Three questions decide whether a page works. Can I **get** everywhere? Do I **see** where I am? Does the order make **sense**?',
      { figure: 'count' },
      'The browser answers most of this for you, as long as the HTML is honest. Nearly every mistake on this page was added by hand: a `tabindex`, an `outline: none`, an `order: -1`. So the work is mostly taking things away.'
    ],
    stepsIntro: ['The page is the catalogue of the Fennel Row Seed Library. Magda looks after the code. Everything below was tried in Chrome 159 with real key events. What is said about Safari comes from the documentation.'],
    steps: [
      {
        title: 'know what stands in the queue',
        body: [
          'This is what the Tab key did on a test page.',
          { table: { title: 'Does the Tab key stop here?', head: ['Element', 'Stop?', 'Good to know'], rows: [['`<a href>`, `<button>`, `<select>`, `<textarea>`, `<summary>`', 'yes', 'an `<a>` without `href` is no stop'], ['`disabled`', 'no', '`aria-disabled="true"` stays a stop'], ['radio buttons with the same `name`', 'one for the group', 'the chosen one, or the first'], ['`<input type="date">`', 'four', 'day, month, year and the calendar'], ['box with `overflow: auto`', 'yes, if nothing in it is focusable', 'so that the arrow keys can scroll it'], ['`tabindex="0"`', 'yes', 'at its place in the HTML'], ['`tabindex="-1"`', 'no', 'click and `focus()` still work'], ['`opacity: 0`', 'yes', 'an invisible stop: take `visibility: hidden`']] } },
          'The scrolling box is newer. Chrome does this since version 132, and only if the box has no `tabindex` and nothing focusable inside.',
          'A `tabindex` above 0 does not mean "a little earlier". It means "before **everything** that has none". Somebody had given the search field a 1. So the first Tab jumped into the middle of the header, and the second one back to the logo. Use only 0 and -1.',
          { callout: { kind: 'version', paras: ['Safari on the Mac stops only at fields and pop-up menus by default. Option and Tab together also reach links. A setting under "Advanced" swaps the two ("Press Tab to highlight each item on a web page").'] } }
        ]
      },
      {
        title: 'let the eye and the key go the same way',
        body: [
          'The box "Due back" comes last in the HTML. With `order: -1` it was moved to the left, where people see it first.',
          { figure: 'orders' },
          'In the test, none of these changed the Tab order: `order`, `row-reverse`, a place in a grid, `position: absolute`. They move only the picture.',
          'The rule is therefore: write the HTML in the order in which it should be read, and use CSS for the distances. If the box must be first for the eye, it must be first in the HTML.',
          'There is a new property for layouts that arrange themselves. With `reading-flow: flex-visual` on the container, the Tab key followed the visible order, also with `row-reverse`. For grids there is `grid-rows`. But only Chrome and Edge have it, since version 137 (May 2025). Elsewhere the old jump remains. So it is no excuse for a wrong HTML.'
        ]
      },
      {
        title: 'build the side gate',
        body: [
          'The header has eight stops, on every page. A **skip link** is the first link in `<body>`. It stays outside the window until it gets the focus.',
          { stepper: 'way' },
          'Three details decide whether it works. First, move it away with `transform`, never with `display: none`. In the test, the first Tab went straight past such a link.',
          'Second, the target needs `tabindex="-1"`. Without it, Chrome moved only the **starting point**: the next Tab was right, but nothing had the focus and there was no ring. With it, the heading had the focus, and a screen reader can read it out.',
          'Third, look at your router. If a script catches all clicks on links and only scrolls to the target, the focus stays on the skip link. The next Tab goes to the logo in the header. The script has to call `focus()` on the target.'
        ]
      },
      {
        title: 'show where the focus is',
        body: [
          'The old CSS had `*:focus { outline: none }`, because somebody did not like the ring after a mouse click. Three selectors are easy to mix up.',
          { list: ['`:focus` matches the element that has the focus, always.', '`:focus-visible` matches only if the browser thinks that a ring helps.', '`:focus-within` matches every **parent** of the focused element too. It can highlight the card.'] },
          { table: { title: 'Does `:focus-visible` match?', head: ['How the focus came', 'button, link, checkbox', 'text field, `<select>`'], rows: [['Tab key', 'yes', 'yes'], ['mouse click', 'no', 'yes'], ['script, after a mouse click', 'no', 'yes'], ['script, after a key', 'yes', 'yes'], ['script while the page loads', 'yes', 'yes'], ['mouse click, then any letter key', 'yes', 'yes']], note: 'Chrome 159. The standard gives browsers freedom here. `focus({ focusVisible: true })` decides it by hand.' } },
          'So style `:focus-visible` and leave `:focus` alone.',
          'A blue ring looks good on white and vanishes on the dark green header. Two colours solve it: a white `outline`, and around it a dark `box-shadow`.',
          { figure: 'contrast' },
          'Why not only the shadow? Because of **forced colours**. In this mode the system removes shadows. In the test, a ring made only of `box-shadow` disappeared, and the `outline` was still there in a colour of the system. If a design needs a ring without an outline, write `outline: 3px solid transparent` and not `none`: the mode gives it a colour.'
        ]
      },
      {
        title: 'keep the focus in sight',
        body: [
          'Desta goes back with Shift and Tab, and at the packet "Broad bean" the ring is gone. The page has scrolled, and the button lies **under the sticky header**.',
          { figure: 'sticky' },
          'On the way back through twelve packets, this happened to two of them, with both of their stops. On the way down it never happened, because there the browser scrolls to the lower edge. The repair is one line: `scroll-padding-top` on the root element, as high as the header plus a little air. For a cookie bar at the bottom there is `scroll-padding-bottom`.',
          { table: { title: 'The criteria of WCAG 2.2 for this page', head: ['Number and name', 'Level', 'In one sentence'], rows: [['2.1.1 Keyboard', 'A', 'everything works with the keyboard'], ['2.1.2 No Keyboard Trap', 'A', 'where you can go in, you can get out'], ['2.4.1 Bypass Blocks', 'A', 'repeated parts can be skipped'], ['2.4.3 Focus Order', 'A', 'the order keeps the meaning'], ['2.4.7 Focus Visible', 'AA', 'you can see where the focus is'], ['2.4.11 Focus Not Obscured (Minimum)', 'AA', 'the element is not **entirely** covered'], ['2.4.13 Focus Appearance', 'AAA', 'as large as a frame of 2 px, and a change of 3 to 1']], note: '2.4.11 and 2.4.13 are new in version 2.2. How well the ring stands out at level AA is a matter of 1.4.11 Non-text Contrast: 3 to 1.' } }
        ]
      },
      {
        title: 'give a group one stop',
        body: [
          'Five filters were five stops. In a **toolbar** the Tab key goes to the group, and the arrow keys go through it. The guide on tabs shows the same in React.',
          { figure: 'widgets' },
          'With a **roving tabindex**, the real focus moves. The browser scrolls to it and draws the ring. With **`aria-activedescendant`**, the focus stays in one place, and only the attribute changes. In the test the list did not scroll, and the option did not match `:focus`. You have to do both. So take the second way only when somebody has to go on typing, as in a search field with suggestions.',
          'Chrome and Edge can do it alone since version 150 (June 2026): `<div focusgroup="toolbar">`. In the test it made one stop, handled the arrow keys, jumped over a disabled button, and remembered the last place. For other browsers you still need the script.',
          'The menu "Seeds" opened only on **hover**. Its links did not exist for Desta. Make it a `<button>` with `aria-expanded` that opens on a click, and let Escape close it. Opening on hover as well is allowed, but then WCAG 1.4.13 (AA) applies: the pointer must be able to move into the menu, and there must be a way to dismiss it without moving the mouse.'
        ]
      },
      {
        title: 'never let the focus fall',
        body: [
          'After a click on "Borrow", the old page removed the packet, together with the button that had the focus.',
          { table: { title: 'What happens to the focus?', head: ['The focused button', '`activeElement`', 'The next Tab'], rows: [['is removed, `hidden`, `inert` or `disabled`', '`body`', 'goes on nearby'], ['gets `aria-disabled="true"`', 'stays', 'goes on normally'], ['is moved with `append()`', '`body`', 'goes on nearby'], ['is moved with `moveBefore()`', 'stays', 'goes on from the new place']], note: 'Chrome 159. `moveBefore()` is missing in Safari.' } },
          'Chrome remembers the place for the next Tab. But until then there is no ring, a screen reader may lose its place, and Enter does nothing.',
          'The best repair is to let nothing disappear. The button stays and says "Borrowed". If the card must go, decide where the focus goes: to the **link** of the next card, or to the heading if there is none. Not to the next "Borrow" button. In the test, a held Enter key then borrowed four packets instead of one.',
          'A change of route in a single-page app is the same problem in large. Move it to the new `<h1>` with `tabindex="-1"`, and change the title of the document. For dialogs, see the guide on the modal overlay.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Five minutes without a mouse' },
      { ordered: ['Click into the address bar and press Tab. Does a skip link appear?', 'Go to the end. Do you see the ring at every stop, and does it go the way your eye goes?', 'Go back with Shift and Tab. Is something hidden under the header?', 'Open every menu, and close it with Escape.', 'Remove something, and press Tab again. Where are you?'] }
    ],
    staffIntro: 'A senior answer adds four points: shortcuts, one place for the ring, what a test can see, and everything that floats.',
    staffPoints: [
      { title: 'Shortcuts are a promise with a price', body: [
        'A key such as `/` for the search is a gift for some. For somebody who dictates to the computer, a spoken word can turn into ten single letters, and each one does something. So WCAG 2.1.4 (level A) says: shortcuts with a single character can be switched off or changed, or they work only while their element has the focus.',
        { callout: { kind: 'staff', paras: ['Before I add one, I check three things in the handler: is somebody typing in a field, is a text being composed with an input method, and is Ctrl, Alt or Meta held? And I never put a function **only** on a shortcut. With one hand, a combination of three keys is hard.'] } }
      ] },
      { title: 'The ring belongs to the design system', body: [
        'If each team draws its own ring, one of them forgets the dark background. So there is one rule for `:focus-visible` in the base styles. A lint rule can forbid `outline: none`.',
        'A component with `overflow: hidden` can cut the ring off. There, a negative `outline-offset` puts it inside.'
      ] },
      { title: 'Know what the test cannot see', body: [
        'The test below finds a missing outline, a covered element and a trap. When the line with `scroll-padding-top` was taken out, it named the four stops under the header. It does not find a ring with too little contrast, or an order that makes no sense.',
        { callout: { kind: 'staff', paras: ['So I want two things in the definition of done: the test for the most important way, and five minutes with the keyboard by a person.'] } }
      ] },
      { title: 'Everything that floats is a suspect', body: [
        'Headers, cookie bars, chat buttons: each of them can lie on top of the focused element. Which one wins is a question of stacking contexts, and the guide on z-index explains them.',
        'I would keep the heights of such bars in custom properties and calculate `scroll-padding` from them. Then a second line in the header does not bring the mistake back.'
      ] }
    ],
    walks: [
      { label: 'catalogue.html: the order is right without any CSS', lang: 'html', code: `<!doctype html>
<html lang="en">
<title>Seed catalogue, Fennel Row Seed Library</title>
<meta name="viewport" content="width=device-width">
<link rel="stylesheet" href="focus.css">

<a class="skip" href="#catalogue">Skip to the catalogue</a>
<header>
  <a href="#home">Fennel Row</a>
  <nav aria-label="Main">
    <div>
      <button type="button" class="open-menu" aria-expanded="false" aria-controls="kinds">Seeds</button>
      <ul id="kinds" hidden>
        <li><a href="#beans">Beans</a></li>
        <li><a href="#flowers">Flowers</a></li>
      </ul>
    </div>
    <a href="#swap">Swap days</a>
    <a href="#save">Saving seeds</a>
    <a href="#hours">Opening times</a>
  </nav>
  <form role="search"><input type="search" aria-label="Search for a seed"><button>Search</button></form>
  <a href="#box">My box</a>
</header>

<main>
  <h1 id="catalogue" tabindex="-1">Seed catalogue</h1>
  <div role="toolbar" aria-label="Kind of plant" class="filters">
    <button type="button" aria-pressed="true">All</button>
    <button type="button" aria-pressed="false">Beans</button>
    <button type="button" aria-pressed="false">Flowers</button>
    <button type="button" aria-pressed="false">Herbs</button>
    <button type="button" aria-pressed="false">Roots</button>
  </div>
  <p role="status"></p>
  <ul class="packets">
    <li class="packet"><a href="#marigold">Marigold</a> <button type="button" class="borrow" aria-label="Borrow Marigold">Borrow</button></li>
    <li class="packet"><a href="#chives">Chives</a> <button type="button" class="borrow" aria-label="Borrow Chives">Borrow</button></li>
    <li class="packet"><a href="#runner">Runner bean</a> <button type="button" class="borrow" aria-label="Borrow Runner bean">Borrow</button></li>
    <!-- nine more packets -->
  </ul>
</main>
<aside aria-label="Due back"><a href="#renew">Renew: Beetroot</a></aside>

<script type="module" src="page.js"></script>
</html>`,
        notes: [
          'The skip link is the very first element. Its target is the heading.',
          'The menu is a button and a list with `hidden`. While it is closed, its links are no Tab stops.',
          'Each "Borrow" button has the name of its plant in `aria-label`. It begins with the visible word, so that somebody who dictates can say it.',
          'The box "Due back" stands last, in the HTML and on the screen. `page.js` calls the functions of the third walk and marks a packet as borrowed.'
        ] },
      { label: 'focus.css: ring, skip link and header', lang: 'css', code: `/* focus.css */
:root { scroll-padding-top: 88px; }          /* the header, and a little air */
header { position: sticky; top: 0; height: 72px; background: #14532d; }

/* Two colours: one of them stands out on every background */
:focus-visible {
  outline: 3px solid #fff;
  box-shadow: 0 0 0 6px #111;
}

/* Outside the window, but never display: none */
.skip {
  position: absolute; left: 12px; top: 12px; z-index: 2;
  padding: 8px 12px; background: #fff; color: #111;
  transform: translateY(-300%);
}
.skip:focus { transform: none; }

/* The card shows that something in it has the focus */
.packet:focus-within { background: #ecfdf5; }`,
        notes: [
          'The `outline` lies directly around the element and is 3 pixels wide. The shadow is 6 pixels wide, and so 3 pixels of it can be seen outside.',
          
          'The skip link uses `:focus` and not `:focus-visible`. It must be visible in every case, also if a script puts the focus there.',
          '`:focus-within` colours the whole card. This is an extra, in addition to the ring.'
        ] },
      { label: 'keys.js: what the browser does not do by itself', lang: 'js', code: `// keys.js: what the browser does not do by itself

// One Tab stop for the whole toolbar, arrow keys inside it
export function roving(bar) {
  const items = () => [...bar.querySelectorAll('button:not(:disabled)')].filter(b => b.checkVisibility());
  const setStop = one => items().forEach(b => { b.tabIndex = b === one ? 0 : -1; });

  bar.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;   // Alt+Left belongs to the browser
    const list = items(), at = list.indexOf(document.activeElement);
    const forward = getComputedStyle(bar).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const to = { ArrowRight: at - 1, ArrowLeft: at - 1, [forward]: at + 1, Home: 0, End: list.length - 1 }[e.key];
    if (at < 0 || to === undefined) return;
    e.preventDefault();
    list[(to + list.length) % list.length].focus();
  });
  bar.addEventListener('focusin', e => setStop(e.target));          // also after a click
  setStop(items()[0]);
}

// A button that opens a list of links. Escape closes it and goes back.
export function menu(button, list) {
  const box = button.parentElement;
  const show = open => { list.hidden = !open; button.setAttribute('aria-expanded', open); };
  button.addEventListener('click', () => show(list.hidden));
  box.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !list.hidden) { button.focus(); show(false); }
  });
  box.addEventListener('focusout', e => {
    if (e.relatedTarget && !box.contains(e.relatedTarget)) show(false);
  });
  document.addEventListener('click', e => { if (!box.contains(e.target)) show(false); });
}

// Removes a card. If the focus was in it, the focus goes to the next one.
export function removeCard(card, heading) {
  const inside = card.contains(document.activeElement);
  const near = card.nextElementSibling ?? card.previousElementSibling;
  card.remove();
  if (inside) (near?.querySelector('a') ?? heading).focus();
}`,
        notes: [
          '`roving` reads the buttons anew for each key. A hidden or disabled filter is not visited. In a page that is read from right to left, the arrows change their roles.',
          'It leaves combinations with Ctrl, Alt, Meta and Shift alone.',
          'In `menu`, the focus goes back to the button **before** the list is hidden.',
          '`removeCard` moves the focus only if it was in the card. Nobody is pulled out of the search field while a card disappears.'
        ] },
      { label: 'keyboard.test.mjs: with real keys', lang: 'js', code: `// keyboard.test.mjs: real key presses, in the order of the reader
import { test, expect } from '@playwright/test';

const press = async (page, ...keys) => { for (const k of keys) await page.keyboard.press(k); };

// What does somebody see who has just pressed Tab?
const look = page => page.evaluate(() => {
  const el = document.activeElement;
  if (el === document.body) return null;                                 // past the last stop
  const r = el.getBoundingClientRect(), s = getComputedStyle(el);
  const hit = (x, y) => el.contains(document.elementFromPoint(r.left + r.width * x, r.top + r.height * y));
  return {
    name: el.getAttribute('aria-label') ?? el.textContent.trim(),
    ring: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2,
    seen: hit(.5, .5) || hit(.1, .2) || hit(.9, .8)
  };
});

test.beforeEach(({ page }) => page.goto(process.env.SEEDS_URL ?? 'http://localhost:3000/'));

test('nine keys to borrow the runner bean', async ({ page }) => {
  await press(page, 'Tab');
  await expect(page.getByRole('link', { name: 'Skip to the catalogue' })).toBeFocused();
  await press(page, 'Enter');
  await expect(page.getByRole('heading', { name: 'Seed catalogue' })).toBeFocused();
  await press(page, 'Tab', 'Tab', 'Tab', 'Tab', 'Tab', 'Tab', 'Tab');
  await expect(page.getByRole('button', { name: 'Borrow Runner bean' })).toBeFocused();
  await press(page, 'Enter');
  await expect(page.getByRole('status')).toHaveText('Runner bean is in your box.');
  await expect(page.getByRole('button', { name: 'Borrowed: Runner bean' })).toBeFocused();
});

for (const key of ['Tab', 'Shift+Tab']) {
  test(\`every stop is visible, and there is a way out (\${key})\`, async ({ page }) => {
    await press(page, key);
    const first = await look(page), stops = [first];
    for (let i = 0; i < 80; i++) {
      await press(page, key);
      const stop = await look(page);
      if (!stop || stop.name === first.name) break;
      stops.push(stop);
    }
    expect(stops.length).toBeGreaterThan(10);
    expect(stops.length).toBeLessThan(81);                               // no trap
    expect(stops.filter(s => !s.ring || !s.seen)).toEqual([]);
  });
}`,
        notes: [
          'Run with Playwright 1.66 and Chrome 159: the new page passed all three tests, the old one failed all three.',
          '`keyboard.press` sends a real key event through the browser. `element.focus()` would skip the Tab order, which is exactly what we want to test.',
          '`elementFromPoint` answers the question "what lies on top here?". If it is the header, the focused element is covered.',
          'The way back is a test of its own. Without it, the two packets under the header would not have been found.'
        ] }
    ],
    demos: [
      {
        title: 'Walk through the page yourself',
        intro: 'This is a small copy of the catalogue with real controls. Press the button "Start here", then use only Tab, Shift and Tab, Enter and the arrow keys. Every stop is written down. Then switch the repairs on.',
        markup: `<div class="demo-controls"><label class="kw-check"><input type="checkbox" class="kw-skip"> skip link</label><label class="kw-check"><input type="checkbox" class="kw-one"> filters are one stop</label><label class="kw-check"><input type="checkbox" class="kw-order"> HTML in the visible order</label><label class="kw-check"><input type="checkbox" class="kw-ring"> focus ring</label><button type="button" class="kw-start">Start here</button></div>
          <div class="demo-stage"><div class="kw-page" role="group" aria-label="Small copy of the catalogue"></div><p class="kw-log"></p></div><p class="demo-readout kw-read" aria-live="polite"></p>`,
        css: '.demo-controls .kw-check{flex-direction:row;align-items:center;gap:6px}.kw-page{border:1px solid var(--line);border-radius:8px;padding:8px}.kw-page .kw-bar{display:flex;flex-wrap:wrap;gap:6px;padding:6px 0}.kw-page .kw-body{display:flex;gap:10px}.kw-page .kw-due{border:1px dashed var(--line);border-radius:8px;padding:8px}.kw-page .kw-c{font:inherit;font-size:.85rem;padding:4px 8px;border:1px solid var(--line);border-radius:6px;background:transparent;color:inherit}.kw-page.no-ring .kw-c:focus,.kw-page.no-ring h4:focus{outline:none}.kw-page.has-ring .kw-c:focus-visible,.kw-page.has-ring h4:focus-visible{outline:3px solid #fff;box-shadow:0 0 0 6px #111}.kw-page h4{margin:4px 0}.kw-page .kw-jump{position:absolute;opacity:0}.kw-page .kw-jump:focus{position:static;opacity:1}',
        js(root, G) {
          const $ = s => root.querySelector(s), page = $('.kw-page'), on = c => $('.kw-' + c).checked; let log = [];
          const c = (name, extra = {}) => G.el('button', Object.assign({ type: 'button', class: 'kw-c' }, extra), name);
          function build() {
            log = [];
            const head = G.el('h4', { tabindex: '-1' }, 'Seed catalogue');
            const jump = c('Skip to the catalogue', { class: 'kw-c kw-jump', onclick: () => head.focus() });
            const header = G.el('div', { class: 'kw-bar' }, ['Fennel Row', 'Swap days', 'Saving seeds', 'Opening times', 'My box'].map(n => c(n)));
            const bar = G.el('div', { class: 'kw-bar', role: on('one') ? 'toolbar' : 'group', 'aria-label': 'Kind of plant' }, ['All', 'Beans', 'Flowers', 'Herbs'].map((n, i) => c(n, on('one') && i ? { tabindex: '-1' } : {})));
            if (on('one')) bar.addEventListener('keydown', e => {
              const l = [...bar.children], at = l.indexOf(e.target), to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: l.length - 1 }[e.key];
              if (at < 0 || to === undefined || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return; e.preventDefault(); const next = l[(to + l.length) % l.length]; l.forEach(b => { b.tabIndex = b === next ? 0 : -1; }); next.focus();
            });
            const packets = G.el('div', {}, ['Marigold', 'Chives', 'Runner bean'].map(n => G.el('div', { class: 'kw-bar' }, c('Borrow ' + n))));
            const due = G.el('div', { class: 'kw-due', style: on('order') ? null : 'order:-1' }, c('Renew: Beetroot'));
            // "Due back" is always seen first. Only its place in the HTML changes.
            G.put(page, on('skip') ? jump : null, header, head, bar, G.el('div', { class: 'kw-body' }, on('order') ? [due, packets] : [packets, due]));
            page.className = 'kw-page ' + (on('ring') ? 'has-ring' : 'no-ring'); show();
          }
          // Keys from the start to the runner bean, counted from the real Tab stops in the HTML.
          function keys() {
            const all = [...page.querySelectorAll('.kw-c')].filter(b => b.tabIndex >= 0), goal = all.findIndex(b => b.textContent === 'Borrow Runner bean');
            if (!on('skip')) return goal + 1;
            const h = page.querySelector('h4'), from = all.findIndex(b => h.compareDocumentPosition(b) & 4); return 2 + goal - from + 1;
          }
          function show() {
            G.put($('.kw-log'), log.length ? 'Your way: ' + log.join(', ') : 'Your way: nothing yet.');
            G.put($('.kw-read'), 'To "Borrow Runner bean" it takes ' + keys() + ' keys.' + (on('ring') ? '' : ' And you do not see where you are.'));
          }
          page.addEventListener('focusin', e => { log.push(e.target.textContent); if (log.length > 14) log.shift(); show(); });
          ['skip', 'one', 'order', 'ring'].forEach(n => $('.kw-' + n).addEventListener('change', build));
          $('.kw-start').addEventListener('click', () => { build(); $('.kw-start').focus(); });
          build();
        },
        read: 'The box "Renew: Beetroot" always stands on the left. Without the third repair, the Tab key visits it last. With it, the count goes **up** by one, because the box now really comes before the packets. The right order is not always the shortest.'
      },
      {
        title: 'When does the ring appear?',
        intro: 'Give the focus to one of the three controls: with the mouse, with the Tab key, or with the script button. The browser itself says which selectors match.',
        markup: `<div class="demo-controls"><label>Background <select class="rg-bg"><option value="#ffffff">white page</option><option value="#14532d" selected>dark green header</option><option value="#f59e0b">amber</option></select></label><label>Ring <select class="rg-ring"><option value="blue">blue outline</option><option value="two">white and nearly black</option><option value="none">outline: none</option></select></label><button type="button" class="rg-script">Focus the button by script</button></div>
          <div class="demo-stage"><div class="rg-box"><button type="button" class="rg-t rg-b">Borrow</button><input class="rg-t" type="text" aria-label="Search for a seed" value="bean"><input class="rg-t" type="checkbox" aria-label="Only beans"></div></div><p class="demo-readout rg-read" aria-live="polite"></p><p class="rg-con"></p>`,
        css: '.rg-box{display:flex;flex-wrap:wrap;gap:26px;align-items:center;padding:24px;border-radius:8px}.rg-box .rg-t{font:inherit;color:#111;background:#fff;border:1px solid #6b7280;border-radius:6px;padding:6px 12px}.rg-box .rg-t:focus{outline:none;box-shadow:none}.rg-box[data-ring="blue"] .rg-t:focus-visible{outline:3px solid #2563eb;outline-offset:1px}.rg-box[data-ring="two"] .rg-t:focus-visible{outline:3px solid #fff;box-shadow:0 0 0 6px #111}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.rg-box'), names = ['the button', 'the text field', 'the checkbox'], all = [...root.querySelectorAll('.rg-t')]; let how = 'the keyboard';
          const lum = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
          const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
          function look() {
            const bg = $('.rg-bg').value, ring = $('.rg-ring').value; box.style.background = bg; box.dataset.ring = ring;
            const r = ring === 'none' ? 0 : ring === 'blue' ? ratio('#2563eb', bg) : Math.max(ratio('#ffffff', bg), ratio('#111111', bg));
            G.put($('.rg-con'), ring === 'none' ? 'There is no ring, whatever the selector says.' : 'Contrast between the ring and this background: ' + r.toFixed(2) + ' to 1. ' + (r >= 3 ? 'Enough: at least 3 to 1.' : 'Too little: 3 to 1 is needed.'));
          }
          function tell(el) { G.put($('.rg-read'), 'Focus on ' + names[all.indexOf(el)] + ', by ' + how + '. :focus matches, :focus-visible ' + (el.matches(':focus-visible') ? 'matches' : 'does not match') + '.'); }
          root.addEventListener('pointerdown', () => { how = 'the mouse or a finger'; }); root.addEventListener('keydown', () => { how = 'the keyboard'; });
          box.addEventListener('focusin', e => tell(e.target));
          $('.rg-script').addEventListener('click', () => { how = how === 'the keyboard' ? 'a script, after a key' : 'a script, after a click'; all[0].focus(); });
          $('.rg-bg').addEventListener('change', look); $('.rg-ring').addEventListener('change', look); look(); G.put($('.rg-read'), 'Nothing in the box has the focus yet.');
        },
        read: 'Press the script button once with the mouse and once with Enter. The script is the same, and the ring appears only the second time.'
      }
    ],
    mistakes: [
      { wrong: 'The search is important, so it gets `tabindex="1"`.', right: 'Then it comes before everything on the page, also before the skip link.' },
      { wrong: '`tabindex="0"` on all headings and texts makes the page accessible.', right: 'It only makes the way longer. Screen readers read text without it. Only things that can be operated need a stop.' },
      { wrong: 'With `:focus-visible` a click on a field shows no ring.', right: 'On text fields it matches after a click too, because you are about to type there.' },
      { wrong: 'The ring is a `box-shadow`, that looks nicer.', right: 'In forced colours, shadows are removed. Keep an `outline`, and add the shadow to it.' },
      { wrong: 'The skip link scrolls to the content, so it works.', right: 'Scrolling is not enough. Press Tab once more. If you land in the header, the focus has not moved.' },
      { wrong: '`disabled` is right for every button that cannot be used now.', right: 'If the button has the focus, it falls to `body`. For a short time, use `aria-disabled` and ignore the click.' },
      { wrong: 'All focus tests are green, so we are done.', right: 'If they call `focus()`, they have never tested the Tab order. Send real keys, forwards and backwards.' }
    ],
    say: [
      'I check three things: can I reach everything, do I see where I am, and does the order make sense? The Tab order follows the HTML. CSS such as `order` or `row-reverse` changes only the picture, so I keep the HTML in the visible order and never use a positive tabindex.',
      'The first element is a skip link that becomes visible on focus. Its target has tabindex -1, so that the focus really moves there. With a sticky header I set scroll-padding, because otherwise a focused element can be completely covered, and that fails WCAG 2.4.11.',
      'For the ring I style `:focus-visible`. It matches after a key press, but not on a button after a mouse click. I use an outline with a second colour around it, so it can be seen on every background, and the outline survives forced colours.',
      'Groups such as a toolbar get one stop with a roving tabindex. When a focused element disappears, I decide where the focus goes. And I test with real key presses in both directions: is there an outline, is the element covered, and is there a way out?'
    ],
    follow: [
      ['Should a skip link lead to `<main>` or to the heading?', 'Both are right if the target can receive the focus. With `<main>`, the ring goes around a very large area. With the heading, it is small and clear. Two or three skip links are fine. Ten are a second menu.'],
      ['Is `aria-disabled` always better than `disabled`?', 'No. `disabled` stops the click, the sending of the form and the focus, without a script. With `aria-disabled` you have to do this yourself. I use it when the button has the focus at that moment, or when people should find out that the function exists.'],
      ['Do phones need any of this?', 'Yes. People connect a keyboard to a tablet, or use a switch, which often works like the Tab key. Screen readers on phones also have a focus, but it follows the order of the HTML by swiping. A right order in the HTML helps all three.'],
      ['How do you deal with a design that wants no ring at all?', 'I ask what disturbs them. It is often the ring after a mouse click, and `:focus-visible` has solved that. Then I offer to design the ring with them. Without one, the page fails WCAG 2.4.7 (AA).'],
      ['What about a trap on purpose, as in a dialog?', 'A modal dialog may keep the Tab key inside, as long as Escape or a button leads out. That is no trap in the sense of WCAG 2.1.2, which is about places that you cannot leave with the keyboard. Real traps are usually accidents, such as an editor that uses Tab for indenting.']
    ],
    quiz: [
      ['The buttons A, B with `tabindex="3"`, C and D with `tabindex="1"` stand in the HTML in this order. Where does Tab go?', 'D, B, A, C. Positive numbers come first, from small to large. Then the others follow in the order of the HTML.'],
      ['A flex row has `flex-direction: row-reverse` with the buttons A, B, C. What does the eye see, and what does Tab do?', 'The eye sees C, B, A from left to right. Tab goes A, B, C, so from right to left. `reading-flow: flex-visual` repairs it in Chrome and Edge only.'],
      ['Desta clicks a button with a finger, and a script puts the focus on a text field. Is there a ring?', 'Yes. On text fields `:focus-visible` matches however the focus came.'],
      ['A focused button is removed. A colleague says that Chrome goes on nearby, so all is well. Is it?', 'No. Until the next Tab the focus is on `body`: no ring, Enter does nothing, and a screen reader may lose its place. Move the focus yourself.'],
      ['The page has a header of 60 pixels at the top and a cookie bar of 80 at the bottom. What do you write?', '`scroll-padding: 68px 0 88px` on the root element, so both heights plus a little air.'],
      ['In a search field with suggestions, the arrow keys go through the list. Roving tabindex or `aria-activedescendant`?', '`aria-activedescendant`. The focus must stay in the field, so that typing goes on. You draw the mark and scroll the list yourself.'],
      ['Your test calls `button.focus()` and finds an outline. What does it not prove?', 'That the button can be reached with Tab, that it is reached in the right order, and that no header covers it.']
    ],
    takeaways: [
      'The Tab order is the order of the HTML. CSS moves only the picture.',
      'Use `tabindex` only with 0 and -1.',
      'A skip link needs a target that can receive the focus.',
      'Style `:focus-visible`, and never remove a ring without a replacement.',
      'Two colours make a ring visible everywhere. The `outline` survives forced colours.',
      'With a sticky header, set `scroll-padding`, and test the way back.',
      'A group is one stop, with the arrow keys inside it.',
      'If the focused element goes, you decide where the focus goes.'
    ],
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
      good: [
        'The Tab order follows the HTML, not CSS. Skip link first, with a target that has `tabindex="-1"`. Never a positive `tabindex`. One stop per toolbar with a roving tabindex.',
        'Style `:focus-visible` with an `outline` (it survives forced colours) and a second colour. With a sticky header set `scroll-padding-top` (WCAG 2.4.11). Test with real keys in both directions.'
      ],
      code: { lang: 'css', tags: ['accessibility', 'focus', 'keyboard'], src: ":root { scroll-padding-top: 88px; }   /* height of the sticky header and a little air */\n:focus-visible { outline: 3px solid #fff; box-shadow: 0 0 0 6px #111; }\n.skip { position: absolute; transform: translateY(-300%); }\n.skip:focus { transform: none; }" }
    }
  });
})();
