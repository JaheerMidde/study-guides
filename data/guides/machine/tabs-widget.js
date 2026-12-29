(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('tabs-widget', {
    schema: 3,
    id: 'tabs-widget',
    track: 'machine',
    order: 8,
    level: 'Easy',
    title: 'Tabs',
    concepts: ['react', 'accessibility', 'aria', 'keyboard', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '30 min', needs: ['Click and arrow keys change the tab', 'Only the active tab is in the Tab order', 'Tab and panel are connected', 'Panels keep or lose their state on purpose'], hints: ['Keep one id in state: the active tab.', 'The roles are `tablist`, `tab` and `tabpanel`. Connect each tab to its panel with ids.', 'Only the active tab has `tabIndex={0}`, the others have `-1`. The arrow keys move the focus and the choice.'] },
    goal: 'After this guide you can build tabs that work with the arrow keys, and you can explain why only one of them can be reached with the Tab key.',
    ask: ['Build tabs. A **click** and the **arrow keys** must change the page.', 'Which **roles and attributes** does each part need, and where does the **Tab key** go?', 'Should a tab open when it gets the focus, or only on **Enter**?', 'What happens to half-typed **text** when the user changes the tab?'],
    plain: 'Three buttons at the top, and below them always one page. How do I build this, also for the keyboard?',
    start: {
      know: 'You know state, `map` and refs in React.',
      need: 'Careful with one word: the **Tab key** is the key on the keyboard. A **tab** is a button at the top. We write "Tab key" when we mean the key.'
    },
    words: [
      ['tablist', 'The row with all tabs.'], ['tab', 'One of the buttons in it.'], ['tabpanel', 'The page that belongs to a tab.'], ['aria-selected', 'Says which tab is active.'], ['tabindex', 'Decides whether the Tab key stops at an element.'], ['Roving tabindex', 'Only one element of a group can be reached with the Tab key.'], ['Automatic activation', 'The page changes as soon as a tab gets the focus.'], ['Manual activation', 'The page changes only on Enter or Space.']
    ],
    big: [
      'You need only one state: the id of the active tab. The page shows what belongs to it.',
      { figure: 'parts' },
      'The part that most people forget is the keyboard. For a screen reader user, tabs are **one** thing and not three buttons:',
      { ordered: ['The Tab key goes to the **active** tab.', 'The arrow keys go from tab to tab.', 'The next press of the Tab key goes into the page below.'] }
    ],
    lesson: [
      {
        title: 'The simple version',
        body: [
          { word: ['tab', 'At first only a normal button.'] },
          { word: ['tabpanel', 'At first only a normal `<div>`.'] },
          { lines: { lang: 'jsx', rows: [
            ['function Tabs({ tabs }) {', '`tabs`: `[{ id, label, content }]`'],
            ['  const [active, setActive] = useState(tabs[0].id);', 'The only state: the id of the active one.'],
            ['  const current = tabs.find(t => t.id === active);', 'Calculated, not stored.'],
            ['  return (', 'What is on the page:'],
            ['    <>', 'The frame.'],
            ['      {tabs.map(t => (', 'One button for each tab.'],
            ['        <button key={t.id} onClick={() => setActive(t.id)}>{t.label}</button>', 'A click makes it the active one.'],
            ['      ))}', 'The end of the list.'],
            ['      <div>{current.content}</div>', 'The page.'],
            ['    </>', 'The end of the frame.'],
            ['  );', 'The end.'],
            ['}', 'The end of the component.']
          ] } },
          { think: { q: 'Why store the id and not the position (0, 1, 2)?', a: 'If a tab is added or removed, the position suddenly means another tab. The id still fits.' } }
        ]
      },
      {
        title: 'Roles and connections',
        body: [
          { word: ['tablist', 'The role for the row. It also needs a name.'] },
          { word: ['aria-selected', '`true` for the active one, `false` for all others.'] },
          { table: { title: 'What each part needs', head: ['Part', 'Attributes'], rows: [['The row', '`role="tablist"`, `aria-label`'], ['A button', '`role="tab"`, `aria-selected`, `aria-controls` with the id of its page'], ['The page', '`role="tabpanel"`, `aria-labelledby` with the id of its tab']] } },
          'Then a screen reader says: "Delivery, tab, selected, 1 of 3". The user knows at once how many there are.',
          'Tab and page point to each other, so both need an id. You make them with `useId`, so that they are unique.',
          { think: { q: 'Is `aria-selected` or `aria-expanded` right here?', a: '`aria-selected`. One out of several is chosen. `aria-expanded` is for things that open and close, such as in an accordion.' } }
        ]
      },
      {
        title: 'One stop for the Tab key',
        body: [
          { word: ['tabindex', '`0` means: the Tab key stops here. `-1` means: only code can put the focus here.'] },
          { word: ['Roving tabindex', 'The active tab has 0, all others have -1. If another one becomes active, the 0 moves along.'] },
          { figure: 'keys' },
          { lines: { lang: 'jsx', rows: [
            ['tabIndex={t.id === active ? 0 : -1}', 'One line on each button.']
          ] } },
          'Why all this? With ten tabs, a keyboard user would have to press the Tab key ten times to get to the page. So it is one press.',
          { think: { q: 'What goes wrong if you add only `tabindex` and forget the arrow keys?', a: 'The other tabs can then not be reached with the keyboard at all. Both belong together.' } }
        ]
      },
      {
        title: 'The arrow keys',
        body: [
          'At the end it goes on at the beginning. For this you need a small calculation with the remainder `%`:',
          { play: { id: 'wrap', title: 'Try it: going round', task: 'Three tabs: 0, 1, 2. Guess all four results. Why is `+ n` necessary?', js: "const n = 3;\n\nconst right = i => (i + 1) % n;\nconst left = i => (i - 1 + n) % n;\n\nconsole.log(right(0));\nconsole.log(right(2));\nconsole.log(left(1));\nconsole.log(left(0));" } },
          { lines: { lang: 'jsx', rows: [
            ['function onKeyDown(event) {', 'On the row. The key press bubbles up from the button.'],
            ['  const i = tabs.findIndex(t => t.id === active);', 'Where are we?'],
            ['  const next = {', 'Which key leads where?'],
            ['    ArrowRight: (i + 1) % tabs.length,', 'One to the right, after the last one the first.'],
            ['    ArrowLeft: (i - 1 + tabs.length) % tabs.length,', 'One to the left.'],
            ['    Home: 0,', 'To the first one.'],
            ['    End: tabs.length - 1', 'To the last one.'],
            ['  }[event.key];', 'Look up the pressed key.'],
            ['  if (next === undefined) return;', 'Another key: do nothing.'],
            ['  event.preventDefault();', 'Home and End would otherwise scroll the page.'],
            ['  setActive(tabs[next].id);', 'Activate it,'],
            ['  buttons.current[next].focus();', 'and put the focus on it. `buttons` is a ref with all buttons.'],
            ['}', 'The end.']
          ] } },
          { think: { q: 'What happens without the last line?', a: 'The page changes, but the focus stays on the old button. The screen reader does not read the new one, and the next arrow key looks strange.' } }
        ]
      },
      {
        title: 'At once or on Enter?',
        body: [
          { word: ['Automatic activation', 'What we have built: the arrow key also opens the page. This is quick and pleasant.'] },
          { word: ['Manual activation', 'The arrow key moves only the focus. Enter or Space opens the page.'] },
          { table: { title: 'Which one?', head: ['The page', 'Activation'], rows: [['Is already there', 'Automatic'], ['Must be loaded first', 'Manual. Otherwise each arrow key starts a request.']] } },
          'For the manual kind you need a second state: which tab has the focus. `tabIndex={0}` then belongs to this one.',
          { demo: 0 },
          { think: { q: 'With the manual kind, do you need code for Enter and Space?', a: 'No. They are real buttons, so the browser makes a click out of it, and `onClick` runs.' } }
        ]
      },
      {
        title: 'What happens to the content?',
        body: [
          'In a page there is a form. The user types half a message, changes the tab and comes back. Is the text still there?',
          { table: { title: 'Two ways', head: ['Code', 'What happens'], rows: [['`<div key={active}>{current.content}</div>`', 'Only one page exists. When it goes, its state is **lost**.'], ['All pages, the inactive ones with `hidden`', 'Everything **stays**, but all pages are there from the beginning.']] } },
          'Both are right in some cases. The important thing is that you decide **on purpose** and say it in the interview. For forms: keep them. For large pages: draw a page when it is opened for the first time, and keep it from then on.',
          { think: { q: 'What do you use if the tabs should have an address of their own, such as `/settings/profile`?', a: 'Then they are not tabs but a navigation. Use links in a `<nav>` with `aria-current="page"`. The Back button then works too.' } }
        ]
      },
      {
        title: 'Tabs that one can close',
        body: [
          'In an editor or a browser, a tab has a small cross. The state then changes from a fixed list to a list that can shrink. One question decides everything: **which tab is active afterwards**, and where is the focus?',
          { play: { id: 'close', title: 'Try it: who takes over?', task: 'Guess all four results. What must the page show if the last tab is closed?', js: "function close(state, id) {\n  const i = state.ids.indexOf(id);\n  const ids = state.ids.filter(x => x !== id);\n  if (id !== state.active) return { ids, active: state.active };   // another one: nothing changes\n  return { ids, active: ids[i] ?? ids[i - 1] ?? null };             // right neighbour, else left, else none\n}\n\nconst start = { ids: ['a', 'b', 'c'], active: 'b' };\nconsole.log('close b:', close(start, 'b').active);\nconsole.log('close a:', close(start, 'a').active);\nconsole.log('close c, active c:', close({ ...start, active: 'c' }, 'c').active);\nconsole.log('close the only one:', close({ ids: ['a'], active: 'a' }, 'a').active);" } },
          { lines: { title: 'Why ids[i]?', lang: 'js', rows: [
            ['state.ids.indexOf(id)', 'The place **before** removing. Afterwards you no longer know it.'],
            ['ids[i]', 'In the shorter list, the right neighbour has moved up to exactly this place.'],
            ['?? ids[i - 1]', 'There was none on the right: take the left one.'],
            ['?? null', 'No tab left. Show something for this case.']
          ] } },
          '**The cross must not be a button inside the button.** A `<button>` in a `<button>` is not allowed in HTML, and inside `role="tab"` a screen reader does not find it. Put the cross **beside** the tab in the row, for the mouse, with `tabIndex={-1}` and a name such as "Close Reviews".',
          'For the keyboard there is the **Delete** key on the focused tab. This is what the W3C recommends. Say so to the user, for example with `aria-description="Press Delete to close"`.',
          'After closing, put the **focus** on the new active tab. Otherwise it is lost with the removed button, and the next Tab key begins at the top of the page.',
          { think: { q: 'The user closes a tab with half-typed text. What do you do?', a: 'Do not delete it silently. Ask only if there is something unsaved, or offer "Undo" for a few seconds, as browsers do with Ctrl+Shift+T.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A tab that cannot be used', body: [
        'Use `aria-disabled="true"` and let the arrow keys still stop there. So the user learns that it exists. At a click, nothing happens.'
      ] },
      { title: 'The page itself in the Tab order', body: [
        'If there is nothing in the page that can take the focus, for example only text, give the `tabpanel` a `tabIndex={0}`. Otherwise keyboard users jump over it.'
      ] },
      { title: 'Tabs below each other', body: [
        'If the tabs are vertical, set `aria-orientation="vertical"` and use arrow up and down.'
      ] },
      { title: 'Remembering the active tab', body: [
        'With `?tab=reviews` in the address, the user can share the link and reload the page. Then the URL is the owner of the state.'
      ] }
    ],
    walk: [
      'The finished component with automatic activation. The pages keep their content:',
      { code: { label: 'Tabs.jsx', lang: 'jsx', src: "function Tabs({ tabs, label }) {\n  const [active, setActive] = useState(tabs[0].id);\n  const buttons = useRef([]);\n  const base = useId();\n\n  function onKeyDown(event) {\n    const i = tabs.findIndex(t => t.id === active);\n    const next = {\n      ArrowRight: (i + 1) % tabs.length,\n      ArrowLeft: (i - 1 + tabs.length) % tabs.length,\n      Home: 0,\n      End: tabs.length - 1\n    }[event.key];\n    if (next === undefined) return;\n    event.preventDefault();\n    setActive(tabs[next].id);\n    buttons.current[next].focus();\n  }\n\n  return (\n    <div>\n      <div role=\"tablist\" aria-label={label} onKeyDown={onKeyDown}>\n        {tabs.map((t, i) => (\n          <button\n            key={t.id} type=\"button\" role=\"tab\"\n            ref={el => { buttons.current[i] = el; }}\n            id={`${base}-tab-${t.id}`}\n            aria-controls={`${base}-panel-${t.id}`}\n            aria-selected={t.id === active}\n            tabIndex={t.id === active ? 0 : -1}\n            onClick={() => setActive(t.id)}\n          >\n            {t.label}\n          </button>\n        ))}\n      </div>\n      {tabs.map(t => (\n        <div\n          key={t.id} role=\"tabpanel\" tabIndex={0}\n          id={`${base}-panel-${t.id}`}\n          aria-labelledby={`${base}-tab-${t.id}`}\n          hidden={t.id !== active}\n        >\n          {t.content}\n        </div>\n      ))}\n    </div>\n  );\n}", notes: [
        '**One state**: `active`. `aria-selected`, `tabIndex` and `hidden` are calculated from it.',
        '**`buttons`** is a ref with a list of the real buttons, so that we can move the focus.',
        '**All pages are drawn**, and `hidden` hides the inactive ones. So typed text stays.',
        '**The order for the interview:** click, roles, then `tabIndex` and arrow keys together.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', run: true, height: 150, task: 'The click works. Add the arrow keys to `keydown`, with going round at the end.', html: "<div role=\"tablist\" aria-label=\"Product\">\n  <button role=\"tab\" id=\"t0\" aria-controls=\"p0\" aria-selected=\"true\">Details</button>\n  <button role=\"tab\" id=\"t1\" aria-controls=\"p1\" aria-selected=\"false\" tabindex=\"-1\">Reviews</button>\n  <button role=\"tab\" id=\"t2\" aria-controls=\"p2\" aria-selected=\"false\" tabindex=\"-1\">Delivery</button>\n</div>\n<div role=\"tabpanel\" id=\"p0\" aria-labelledby=\"t0\">A blue pen.</div>\n<div role=\"tabpanel\" id=\"p1\" aria-labelledby=\"t1\" hidden>Very good.</div>\n<div role=\"tabpanel\" id=\"p2\" aria-labelledby=\"t2\" hidden>Two days.</div>\n\n<script>\nconst tabs = [...document.querySelectorAll('[role=tab]')];\n\nfunction activate(i) {\n  tabs.forEach((t, k) => {\n    t.setAttribute('aria-selected', k === i);\n    t.tabIndex = k === i ? 0 : -1;\n    document.getElementById(t.getAttribute('aria-controls')).hidden = k !== i;\n  });\n  tabs[i].focus();\n}\n\ntabs.forEach((t, i) => {\n  t.addEventListener('click', () => activate(i));\n  t.addEventListener('keydown', event => {\n    // your code\n  });\n});\n</script>", solution: "<div role=\"tablist\" aria-label=\"Product\">\n  <button role=\"tab\" id=\"t0\" aria-controls=\"p0\" aria-selected=\"true\">Details</button>\n  <button role=\"tab\" id=\"t1\" aria-controls=\"p1\" aria-selected=\"false\" tabindex=\"-1\">Reviews</button>\n  <button role=\"tab\" id=\"t2\" aria-controls=\"p2\" aria-selected=\"false\" tabindex=\"-1\">Delivery</button>\n</div>\n<div role=\"tabpanel\" id=\"p0\" aria-labelledby=\"t0\">A blue pen.</div>\n<div role=\"tabpanel\" id=\"p1\" aria-labelledby=\"t1\" hidden>Very good.</div>\n<div role=\"tabpanel\" id=\"p2\" aria-labelledby=\"t2\" hidden>Two days.</div>\n\n<script>\nconst tabs = [...document.querySelectorAll('[role=tab]')];\n\nfunction activate(i) {\n  tabs.forEach((t, k) => {\n    t.setAttribute('aria-selected', k === i);\n    t.tabIndex = k === i ? 0 : -1;\n    document.getElementById(t.getAttribute('aria-controls')).hidden = k !== i;\n  });\n  tabs[i].focus();\n}\n\ntabs.forEach((t, i) => {\n  t.addEventListener('click', () => activate(i));\n  t.addEventListener('keydown', event => {\n    const n = tabs.length;\n    if (event.key === 'ArrowRight') activate((i + 1) % n);\n    if (event.key === 'ArrowLeft') activate((i - 1 + n) % n);\n  });\n});\n</script>" } }
    ],
    mistakes: [
      { wrong: 'Every tab can be reached with the Tab key.', right: 'Only the active one. The arrow keys do the rest.' },
      { wrong: 'Changing the page with an arrow key, but not the focus.', right: 'Move both, or the user loses their place.' },
      { wrong: '`(i - 1) % n` for going left.', right: 'At 0 this gives -1. Write `(i - 1 + n) % n`.' },
      { wrong: 'Tabs for the main menu of a website.', right: 'These are links to pages. Use `<nav>`.' },
      { wrong: 'Losing typed text without thinking about it.', right: 'Decide on purpose: keep the page with `hidden`, or drop it.' },
      { wrong: 'A cross as a button inside the tab button.', right: 'Put it beside the tab, and support the Delete key.' }
    ],
    say: [
      'I store only the id of the active tab. The row has the role tablist, each button the role tab with aria-selected, and each page the role tabpanel. Tab and page are connected by ids.',
      'Only the active tab has tabindex 0, the others have minus one. So the Tab key stops once, and the arrow keys, Home and End move between the tabs. I move the focus along.',
      'If the content is already there, I open it as soon as the tab has the focus. If it must be loaded, only on Enter. And I decide on purpose whether the hidden pages keep their state.'
    ],
    follow: [
      ['When would you not use tabs?', 'When the user wants to compare the contents, when each page has an address of its own, or on a phone with many tabs. Then an accordion or links are better.'],
      ['How do you test the arrow keys?', 'Put the focus on the first tab, press arrow right, and check which tab is selected, has the focus, and which page is visible.'],
      ['The active tab is removed. What now?', 'I choose the neighbour. I check this while drawing: if the stored id no longer exists, I take the first tab.'],
      ['How do you load the page only when it is needed?', 'I remember which tabs have already been opened, and draw only those. After that they stay.'],
      ['How do you close a tab?', 'With a button beside it and with the Delete key. If it was the active one, the right neighbour takes over, otherwise the left one, and gets the focus.']
    ],
    quiz: [
      ['What is stored?', 'The id of the active tab.'],
      ['Which `tabindex` does an inactive tab have?', '-1.'],
      ['Which attribute marks the active tab?', '`aria-selected="true"`.'],
      ['Three tabs, the last one is active, arrow right. Which one comes?', 'The first one.'],
      ['When is manual activation better?', 'When the page must be loaded first.'],
      ['How do you keep the typed text of a hidden page?', 'Do not remove it. Hide it with `hidden`.'],
      ['The active tab is closed. Which one becomes active?', 'The right neighbour. If there is none, the left one.']
    ],
    takeaways: [
      'One state: the id of the active tab.',
      '`tablist`, `tab`, `tabpanel`, connected by ids.',
      'One stop for the Tab key, arrow keys inside.',
      'Move the focus along with the arrow keys.',
      'Decide on purpose whether hidden pages keep their content.'
    ],
    figures: [
      {
        id: 'parts', viewBox: '0 0 360 180', title: 'The parts',
        desc: 'At the top a tablist with three tabs, the first one is active. Below it the tabpanel that belongs to it.',
        caption: 'One row, one active tab, one visible page.',
        svg: `<rect class="f-grey" x="6" y="6" width="348" height="66" rx="10"/>${B(16, 16, 104, 46, 'f-green', 'Details', 'selected')}${B(128, 16, 104, 46, 'f-blue', 'Reviews')}${B(240, 16, 104, 46, 'f-blue', 'Delivery')}${A('M68 74 V96')}${B(6, 100, 348, 66, 'f-green', 'tabpanel', 'the page for Details')}`
      },
      {
        id: 'keys', viewBox: '0 0 360 190', title: 'Where the keys go',
        desc: 'The Tab key comes from above to the active tab and goes on into the page. Arrow keys go left and right between the tabs.',
        caption: 'The Tab key: into the group, and out again. Arrow keys: inside it.',
        svg: `${B(16, 50, 100, 44, 'f-blue', '-1')}${B(130, 50, 100, 44, 'f-green', '0', 'active')}${B(244, 50, 100, 44, 'f-blue', '-1')}${A('M180 14 V46')}${T(228, 28, 'Tab key', 'd-text d-mid')}${A('M180 98 V138')}${T(228, 122, 'Tab key', 'd-text d-mid')}${A('M128 72 H120')}${A('M232 72 H240')}${B(16, 142, 328, 40, 'f-grey', 'page')}`
      }
    ],
    demos: [
      {
        title: 'Automatic and manual',
        intro: 'Click on a tab, and then use the arrow keys, Home and End. In the manual mode, press Enter to open.',
        markup: `<div class="demo-controls"><label>Activation <select class="tb-k"><option value="a">automatic</option><option value="m">manual</option></select></label></div><div class="demo-stage"><div role="tablist" aria-label="Product" class="tb-l"></div><div role="tabpanel" id="tb-panel" class="tb-p" tabindex="0"></div><p>Requests: <b class="tb-n">1</b></p></div><p class="demo-readout tb-r" aria-live="polite"></p>`,
        css: '.tb-l{display:flex;gap:6px;flex-wrap:wrap}.tb-l [aria-selected=true]{border-color:var(--accent);font-weight:700}.tb-p{padding:12px 4px}',
        js(root, G) {
          const $ = s => root.querySelector(s), D = [['Details', 'A blue pen.'], ['Reviews', 'Very good.'], ['Delivery', 'Two days.']]; let active = 0, stop = 0, n = 1;
          const bs = D.map(([t], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.id = 'tb-t' + i; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'tb-panel'); b.addEventListener('click', () => { stop = i; open(i); }); $('.tb-l').append(b); return b; });
          function draw() { bs.forEach((b, i) => { b.setAttribute('aria-selected', i === active); b.tabIndex = i === stop ? 0 : -1; }); $('.tb-p').textContent = D[active][1]; $('.tb-p').setAttribute('aria-labelledby', 'tb-t' + active); $('.tb-n').textContent = n; }
          function open(i) { if (i !== active) n++; active = i; draw(); G.put($('.tb-r'), D[i][0] + ' is open.'); }
          $('.tb-l').addEventListener('keydown', e => { const k = { ArrowRight: (stop + 1) % 3, ArrowLeft: (stop + 2) % 3, Home: 0, End: 2 }[e.key]; if (k === undefined) return; e.preventDefault(); stop = k; if ($('.tb-k').value === 'a') open(k); else { draw(); G.put($('.tb-r'), D[k][0] + ' has the focus. Press Enter to open it.'); } bs[k].focus(); });
          $('.tb-k').addEventListener('change', () => { stop = active; n = 1; draw(); G.put($('.tb-r'), 'Click on a tab and use the arrow keys.'); }); draw(); G.put($('.tb-r'), 'Click on a tab and use the arrow keys.');
        },
        read: 'Go from the first tab to the last one with the arrow keys, and compare the number of requests in both modes.'
      }
    ],
    prereqs: [['react-basics', 'state and props'], ['usestate-vs-useref', 'reaching a real element'], ['accessibility-basics', 'names, roles and focus']],
    related: ['tabs-compound-components', 'accordion', 'todo-list', 'controlled-vs-uncontrolled', 'keyboard-navigation-focus'],
    staff: [
      'Compute the selected tab from the wanted id and the present list; never repair it in an effect.',
      'Treat the address as untrusted input and choose push or replace on purpose.',
      'Decide per panel what survives a switch, and write it in the data.',
      'Write tests that name focus and selection separately.'
    ],
    sources: [
      ['W3C ARIA APG: Tabs pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/tabs/'],
      ['W3C ARIA APG: developing a keyboard interface', 'https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/'],
      ['MDN: the tab role', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/tab_role'],
      ['React Docs: Activity', 'https://react.dev/reference/react/Activity'],
      ['React Docs: useState, storing information from previous renders', 'https://react.dev/reference/react/useState'],
      ['React Docs: ref callbacks', 'https://react.dev/reference/react-dom/components/common'],
      ['React Docs: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore'],
      ['MDN: popstate', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/popstate_event']
    ],
    portal: { good: ['`tablist` > buttons with `role="tab"`, `aria-selected`, `aria-controls`; panels labelled by their tabs. One `tabindex="0"`, arrows wrap, Home and End.', 'Automatic or manual activation by the cost of a panel; keep or drop panel state on purpose; links instead of tabs for real pages.'], code: { lang: 'jsx', tags: ['react', 'accessibility', 'machine coding'], src: '<button role="tab" aria-selected={tab.id === selected} aria-controls={panelId} tabIndex={tab.id === stop ? 0 : -1}>{tab.label}</button>' } },
  });
})();
