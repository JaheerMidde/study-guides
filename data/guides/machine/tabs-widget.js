(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  const NAMES = ['Knots', 'Weather', 'Harbour rules', 'Night sailing'];
  // One stepper frame: four tabs with their tabindex, the panel, and where the focus is (0 to 3, 'panel' or none).
  const fr = (sel, focus, key, note) => `${T(12, 20, 'key: ' + key, 'd-warn')}${NAMES.map((n, i) => { const x = 12 + i * 177, off = i === 3; return `${B(x, 34, 165, 46, i === sel ? 'f-green' : off ? 'f-none d-dash' : 'f-grey', [n, off ? 'd-dim' : 'd-text'])}${focus === i ? `<rect class="f-none d-line d-dash" x="${x - 5}" y="29" width="175" height="56" rx="11"/>` : ''}${T(x + 82, 104, 'tabindex ' + (i === (focus === 'panel' || focus === null ? sel : focus) ? '0' : '-1'), 'd-mono d-small d-mid')}`; }).join('')}
    ${B(12, 118, 696, 44, 'f-blue', ['panel: ' + NAMES[sel], 'd-bold'])}${focus === 'panel' ? '<rect class="f-none d-line d-dash" x="7" y="113" width="706" height="54" rx="11"/>' : ''}${T(360, 190, note, 'd-dim d-mid')}`;

  registerGuide('tabs-widget', {
    schema: 2,
    id: 'tabs-widget', track: 'machine', order: 8, level: 'Easy',
    title: 'Tabs',
    concepts: ['react', 'accessibility', 'aria', 'keyboard', 'machine coding'],
    build: {
      time: '30 min',
      needs: [
        'Click and arrow keys change the tab',
        'Only the active tab is in the Tab order',
        'Tab and panel are connected',
        'Panels keep or lose their state on purpose'
      ]
    },
    verified: '2026-12-24',
    goal: 'A sailing school puts its course online in three pages, Knots, Weather and Harbour rules, with a fourth page that is still locked. By the end of this guide you will be able to build the tabs for it in React in 30 minutes: clicks and arrow keys, one Tab stop, each tab connected to its panel, a note that survives a change of page because you decided so, and tests that prove the focus.',
    question: ['Tabs.'],
    ask: [
      'Build the course pages as tabs. A **click** and the **arrow keys** must change the page.',
      'Which **roles and attributes** does each part need, and where does the **Tab key** go?',
      'Should a tab open when it gets the focus, or only on **Enter**?',
      'What happens to a half typed **note** when the learner changes the tab?'
    ],
    plain: 'Several pages share one space, and a row of labels picks which one you see. Make it work without a mouse, and be clear about what is remembered when you switch.',
    expects: [
      'That you know the roles **`tablist`, `tab` and `tabpanel`** and the attributes that connect them.',
      'That only one tab is in the **Tab order**, and the arrows move inside the list.',
      'That you can say why you chose **automatic or manual** activation.',
      'That the state of a panel is kept or thrown away **on purpose**.',
      'That you can tell **tabs from navigation links**.'
    ],
    words: [
      ['Tab list', 'The row (or column) of labels. In the HTML it has `role="tablist"`.'],
      ['Tab', 'One label in the row. A button with `role="tab"`.'],
      ['Tab panel', 'The box with the content of one tab. It has `role="tabpanel"`.'],
      ['Selected tab', 'The tab whose panel is shown. It has `aria-selected="true"`.'],
      ['Focus', 'The one element that receives the keys you press.'],
      ['Tab order', 'The order in which the Tab key moves through a page.'],
      ['`tabindex`', 'An HTML attribute. `0` puts an element into the Tab order, `-1` leaves it out but lets a script focus it.'],
      ['Roving tabindex', 'In a group, only one item has `tabindex="0"`. It changes as you move.'],
      ['Automatic activation', 'A tab opens as soon as an arrow key moves the focus to it.'],
      ['Manual activation', 'Arrows only move the focus. Enter or Space opens the tab.'],
      ['Unmount', 'React removes a component and forgets its state.'],
      ['`Activity`', 'A React component that hides its children and keeps their state.'],
      ['Right to left', 'The writing direction of languages such as Arabic and Hebrew. The layout is mirrored.'],
      ['Query parameter', 'The part of an address after the `?`, such as `?page=weather`.']
    ],
    prereqs: [['react-basics', 'how state and props work'], ['accessibility-basics', 'what names, roles and focus are for'], ['state', 'why the new value of state shows only in the next render']],
    analogy: {
      title: 'the logbook with coloured markers',
      paras: [
        'The sailing school keeps one thick logbook with coloured markers on its side: Knots, Weather, Harbour rules. You see all the markers at once, but only one part of the book is open. To go to another part, you take the book once and run your thumb along the markers. You do not put the book down and pick it up again for every marker.',
        'That is the **Tab key and the arrows**. One press of Tab takes you to the book, the arrows move along the markers, and the next Tab goes into the open page. There is also a sheet of paper inside the Knots part, with your own notes. If somebody tears the page out each time you turn away, your notes are gone. If it stays in the book, they are there when you come back. You must **choose** which of the two you want.'
      ]
    },
    figures: [
      {
        id: 'parts', viewBox: '0 0 720 236', title: 'The parts and their links',
        desc: 'A tab list with four tabs: Knots, selected; Weather; Harbour rules; and Night sailing, disabled. Below it is the panel of Knots. An arrow from the Knots tab to the panel is labelled aria-controls, and an arrow from the panel back to the tab is labelled aria-labelledby.',
        caption: 'Each tab **points to** its panel, and each panel takes its **name** from its tab.',
        svg: `<rect class="f-none d-dash" x="12" y="30" width="696" height="70" rx="10"/>${T(24, 22, 'role="tablist" aria-label="Course pages"', M)}${NAMES.map((n, i) => B(24 + i * 171, 42, 159, 46, i === 0 ? 'f-green' : i === 3 ? 'f-none d-dash' : 'f-grey', [n, i === 3 ? 'd-dim' : 'd-text'])).join('')}
          ${B(12, 162, 696, 64, 'f-blue', ['role="tabpanel"', M], ['This week: the bowline and the cleat hitch.', 'd-text'])}${A('M132 88 V158', '-good')}${A('M154 162 V92')}${T(122, 132, 'aria-controls', 'd-mono d-small d-end')}${T(164, 132, 'aria-labelledby', 'd-mono d-small')}${T(694, 132, 'role="tab", aria-selected="true" on Knots', 'd-mono d-small d-end')}`
      },
      {
        id: 'tabstop', viewBox: '0 0 720 190', title: 'Where the Tab key goes',
        desc: 'Four boxes in a row joined by arrows labelled Tab: the link before the tabs, the selected tab Knots with tabindex 0, the open panel, and the next control after it. Below the selected tab are the other tabs with tabindex minus 1, reached only with the arrow keys.',
        caption: 'The list counts as **one stop** for Tab. The arrows do the rest.',
        svg: `${B(12, 30, 130, 52, 'f-grey', ['link before', 'd-text'])}${B(202, 30, 130, 52, 'f-green', ['Knots', 'd-bold'], ['tabindex 0', M])}${B(392, 30, 130, 52, 'f-blue', ['panel', 'd-bold'], ['of Knots', 'd-text'])}${B(582, 30, 126, 52, 'f-grey', ['next control', 'd-text'])}
          ${A('M142 56 H198')}${A('M332 56 H388')}${A('M522 56 H578')}${T(170, 46, 'Tab', 'd-dim d-small d-mid')}${T(360, 46, 'Tab', 'd-dim d-small d-mid')}${T(550, 46, 'Tab', 'd-dim d-small d-mid')}
          ${A('M267 84 V126', '-good')}${T(280, 108, 'arrow keys', 'd-good')}${['Weather', 'Harbour rules', 'Night sailing'].map((n, i) => B(130 + i * 160, 130, 148, 46, 'f-none d-dash', [n, 'd-dim'], ['tabindex -1', 'd-mono d-small'])).join('')}`
      },
      {
        id: 'keys', viewBox: '0 0 720 224', title: 'Which arrow means next?',
        desc: 'A table of three layouts. Horizontal left to right: next is ArrowRight, previous is ArrowLeft. Horizontal right to left: next is ArrowLeft, previous is ArrowRight. Vertical: next is ArrowDown, previous is ArrowUp. Home goes to the first tab and End to the last in all three.',
        caption: 'The keys follow what the learner **sees**, not the order in the code.',
        svg: `${T(300, 24, 'next tab', 'd-dim d-mid')}${T(470, 24, 'previous tab', 'd-dim d-mid')}${T(630, 24, 'first / last', 'd-dim d-mid')}${[['left to right', '→', '←'], ['right to left', '←', '→'], ['vertical list', '↓', '↑']].map(([a, b, c], i) => `${T(12, 70 + i * 62, a, 'd-bold')}${B(226, 42 + i * 62, 148, 48, 'f-green', [b + (i < 2 ? ' arrow' : ' arrow'), 'd-text'])}${B(396, 42 + i * 62, 148, 48, 'f-grey', [c + ' arrow', 'd-text'])}${B(564, 42 + i * 62, 132, 48, 'f-blue', ['Home / End', M])}`).join('')}`
      },
      {
        id: 'keep', viewBox: '0 0 720 230', title: 'What stays when you leave a panel?',
        desc: 'A table of three ways. Unmount: typed text is lost and effects stop. Hidden attribute only: typed text stays and effects keep running. Activity with mode hidden: typed text stays and effects stop until the panel is shown again.',
        caption: 'Ask two questions: must the **input** survive, and may the **background work** go on?',
        svg: `${T(360, 24, 'typed note', 'd-dim d-mid')}${T(580, 24, 'timers and other effects', 'd-dim d-mid')}${[['{open && content}', ['lost', 'f-red'], ['stop', 'f-green']], ['hidden only', ['kept', 'f-green'], ['keep running', 'f-orange']], ['&lt;Activity&gt;', ['kept', 'f-green'], ['stop, restart later', 'f-green']]].map(([name, a, b], i) => `${T(12, 68 + i * 62, name, i === 1 ? 'd-bold' : 'd-mono d-bold')}${B(270, 40 + i * 62, 180, 48, a[1], a[0])}${B(480, 40 + i * 62, 200, 48, b[1], b[0])}`).join('')}`
      },
      {
        id: 'links', viewBox: '0 0 720 214', title: 'Tabs or links?',
        desc: 'Left: tabs. One page, the content is swapped in place, the arrows move between tabs, roles tablist and tab. Right: links. Each item has its own address and loads its own page, the Tab key visits every link, a nav element with aria-current on the present one.',
        caption: 'If each item is **its own page**, it is a link, even when it looks like a tab.',
        svg: `${T(180, 26, 'tabs', 'd-title d-mid')}${T(540, 26, 'links', 'd-title d-mid')}${L('M360 10 V204')}
          ${B(20, 42, 320, 44, 'f-green', ['one page, content swaps', 'd-text'])}${B(20, 96, 320, 44, 'f-grey', ['role="tablist" and "tab"', M])}${B(20, 150, 320, 44, 'f-grey', ['arrows move, one Tab stop', 'd-text'])}
          ${B(380, 42, 320, 44, 'f-blue', ['each item has its own address', 'd-text'])}${B(380, 96, 320, 44, 'f-grey', ['&lt;nav&gt;, &lt;a&gt;, aria-current="page"', M])}${B(380, 150, 320, 44, 'f-grey', ['Tab visits every link', 'd-text'])}`
      }
    ],
    steppers: [{
      id: 'walk', viewBox: '0 0 720 200', title: 'A visit with the keyboard only',
      desc: 'Seven frames with four tabs, their tabindex values and the panel. The tabs activate automatically. The learner presses Tab, then the right arrow four times, the last time wrapping from Night sailing to Knots, then Tab again into the panel. On the disabled tab the focus moves but the selection stays on Harbour rules.',
      svg: `<g class="step-frame" data-caption="Step 1: the page has loaded. Knots is selected and is the only tab with tabindex 0. The focus is somewhere else.">${fr(0, null, 'none', 'selected: Knots')}</g>
        <g class="step-frame" data-caption="Step 2: the learner presses Tab. The focus enters the list on the selected tab, which here is Knots.">${fr(0, 0, 'Tab', 'focus: Knots')}</g>
        <g class="step-frame" data-caption="Step 3: Right arrow. The focus and the selection move to Weather together, and the tabindex 0 moves with them.">${fr(1, 1, '→', 'focus and selection: Weather')}</g>
        <g class="step-frame" data-caption="Step 4: Right arrow again. Harbour rules gets the focus and opens.">${fr(2, 2, '→', 'focus and selection: Harbour rules')}</g>
        <g class="step-frame" data-caption="Step 5: Right arrow. Night sailing is disabled but still gets the focus, so the learner can find out that it exists. The selection does not move.">${fr(2, 3, '→', 'focus: Night sailing, selected: Harbour rules')}</g>
        <g class="step-frame" data-caption="Step 6: Right arrow on the last tab wraps to the first one. Knots opens again.">${fr(0, 0, '→', 'wrapped to Knots')}</g>
        <g class="step-frame" data-caption="Step 7: the learner presses Tab. The focus leaves the list and lands on the panel, not on the next tab.">${fr(0, 'panel', 'Tab', 'focus: the panel of Knots')}</g>`
    }],
    bigPicture: [
      'The course has three pages that learners read on the quay: **Knots**, **Weather** and **Harbour rules**. A fourth, **Night sailing**, is shown but locked until lesson 6. On the Knots page there is a field, "My practice note". A learner types "bowline ok", looks at the weather, and comes back. Is the note still there? That is a question for you, and not for React.',
      { figure: 'parts' },
      'Clicking is the easy part: one piece of state says which tab is selected. The work of this task is in the **keyboard**, in the **links between the parts** and in deciding what stays.',
      'A finished guide in this site, `tabs-compound-components`, designs tabs as a family of components that teams arrange freely. This guide is the other job: one component, data in, built under a clock.'
    ],
    stepsIntro: [
      'Spend your 30 minutes in this order: state and click (5), roles and ids (5), keys and focus (10), state of the panels (5), tests or questions (5). After the first five minutes something already works.'
    ],
    steps: [
      {
        title: 'agree what you are building',
        body: [
          'Ask three questions before you type. Does a change of tab load data, or is everything on the page already? Must the pages be linkable? May a panel forget what was typed? The answers choose between automatic and manual activation, local state and the address, and unmounting and hiding.',
          'Then fix the data: an array of tabs, each with an `id`, a `label`, a `content`, and two optional flags, `disabled` and `keep`. Use the id as the value of the state, and not the position. A position silently means another page when a tab is added or removed.'
        ]
      },
      {
        title: 'connect the parts with roles and ids',
        body: [
          'The row is a `div` with `role="tablist"` and a name, from `aria-label` or from a visible heading with `aria-labelledby`. Each tab is a `button` with `role="tab"`, `aria-selected` and `aria-controls`. Each panel is a `div` with `role="tabpanel"` and `aria-labelledby`.',
          'All ids come from `useId` plus the tab id, so two sets of tabs on one page do not collide. Render **all** panel boxes, and hide the ones that are not selected. Then every `aria-controls` points at an element that exists.',
          'Set `aria-selected` to `false` on the other tabs, and do not leave it out. A screen reader can then say "Weather, tab, not selected, 2 of 4", in words like these.'
        ]
      },
      {
        title: 'give the list one Tab stop',
        body: [
          'Without extra work, each button is a stop of its own. With eight tabs, a keyboard user presses Tab eight times to get past them. The pattern asks for one stop: the selected tab has `tabindex="0"`, all others `-1`.',
          { figure: 'tabstop' },
          'In **manual** mode there is a trap. Say Weather is selected, the learner arrows left to Knots and then presses Tab. If `tabindex="0"` stayed on Weather, the next Tab would land on the Weather **tab**, which comes after Knots, and not on the panel. So our component lets the `0` **follow the focus** while the focus is inside the list, and returns it to the selected tab when the focus leaves. Then Tab always goes out, and Shift+Tab comes back to the selected tab.',
          'The panel itself gets `tabindex="0"`. The pattern asks for this when the panel holds nothing that can take the focus, or when its first content is not such an element. The Knots panel starts with a sentence, so a keyboard user can now reach the text and scroll it.'
        ]
      },
      {
        title: 'move with the arrows',
        body: [
          'On a horizontal list, Right goes to the next tab and Left to the previous one, and both **wrap** at the ends. Home goes to the first tab and End to the last. The pattern marks Home and End as optional, and they cost two lines. Call `preventDefault` for the keys you handle, or the page scrolls as well. Leave every other key alone.',
          { stepper: 'walk' },
          'Also leave keys alone when Alt, Ctrl or Command is held. Alt+Left is "back" in many browsers, and your tabs must not take it.',
          'A **vertical** list sets `aria-orientation="vertical"` and uses Down and Up. It does not take Left and Right, and a horizontal list does not take Up and Down, so that the page can still scroll.',
          'In a **right to left** page the row is mirrored: the next tab is on the left. So swap the two arrows. The W3C pattern does not say this in words; it follows from "next" meaning next on screen. Read the direction from the element with `getComputedStyle(element).direction`, which also works when a parent sets `dir="rtl"`.',
          { figure: 'keys' }
        ]
      },
      {
        title: 'choose automatic or manual activation',
        body: [
          'With **automatic** activation an arrow moves the focus and opens the tab. It is quick and it is the recommendation of the pattern, **as long as the panel appears without noticeable delay**. Our course text is already on the page, so this is the default.',
          'With **manual** activation the arrows only move the focus, and Enter or Space opens. Choose it when opening costs something: a request to the server, a large chart, or a new entry in the browser history. Otherwise a learner who arrows from Knots to Harbour rules starts the work for Weather on the way.',
          'You do not need code for Enter and Space. A button turns both into a click, and the click selects the tab. So manual mode is only one `if` in the key handler.',
          'A **disabled** tab needs care. With the `disabled` attribute the button cannot be focused, and a screen reader user who moves with the keys may never learn that "Night sailing" exists. With `aria-disabled="true"` it stays in the arrow order, is announced as unavailable, and your click handler ignores it. The W3C guidance leaves this choice to you; for a locked page of a course, discoverable is the better one.'
        ]
      },
      {
        title: 'decide what each panel remembers',
        body: [
          'This step is where many solutions are wrong by accident. There are three honest choices.',
          { figure: 'keep' },
          '**Unmount**: render only `{open && content}`. It is cheap, and everything inside is new on every visit. That is right for Weather, where you want fresh text.',
          '**Keep it in the page** with `hidden`: the typed note stays, but timers, subscriptions and video continue behind your back.',
          '**Activity**: `<Activity mode={open ? \'visible\' : \'hidden\'}>` hides the children, keeps their state and their DOM, and runs the cleanup of their effects. When the panel is shown again, the effects start again. Our Knots page has `keep: true`, so the note survives.',
          { callout: { kind: 'version', paras: ['`Activity` is in React 19.2 and later. In hidden mode React also renders the children before the first visit, with a low priority, and starts no effects then. Elements with their own behaviour, such as `video`, keep playing unless a cleanup stops them.'] } },
          'Say the choice aloud: "Knots holds input, so I keep it. The other pages are plain text, so I let them go."'
        ]
      },
      {
        title: 'handle change: removed tabs and addresses',
        body: [
          'The list of tabs can change. The school withdraws Weather while it is selected. Now your state holds an id that no longer exists, and no panel shows. Do not repair this in an effect. Work out the selected tab while rendering: if the wanted id is gone, take the tab that now stands at the **same position**, and if there is none or it is disabled, one before it. This is the order that the pattern gives for closing tabs.',
          'If the removed tab had the focus, the browser moves the focus to the page body. A component that lets users close tabs should therefore focus the neighbour first, usually on the Delete key, which the pattern lists as optional.',
          'For **linkable** tabs, keep the page in the address, as in `?page=weather`. The component then becomes controlled: it gets `value` and reports with `onSelect`. An unknown value must not break it, and the same fallback takes care of that.',
          { figure: 'links' },
          { table: { title: 'Where should the selected tab live?', head: ['Place', 'Survives reload?', 'Can be shared?', 'Use when'], rows: [['Component state', 'no', 'no', 'small switches inside a page'], ['Query parameter', 'yes', 'yes', 'the page is worth a link'], ['Separate pages with links', 'yes', 'yes', 'each item loads its own data and is a page']], note: 'In the last row you do not use the tab roles at all.' } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'The keys, compared with the pattern' },
      { table: { title: 'What the component does with each key', head: ['Key', 'The APG pattern', 'This component'], rows: [['Tab', 'enters on the active tab, then leaves the list', 'same, with the roving tabindex'], ['Left, Right', 'previous and next, wrapping', 'same, swapped in right to left'], ['Up, Down', 'for vertical lists', 'same'], ['Enter, Space', 'open the tab in manual mode', 'the button click'], ['Home, End', 'optional', 'done'], ['Delete', 'optional, closes a tab', 'not built'], ['Shift+F10', 'opens the menu of a tab, if it has one', 'our tabs have no menu']], note: 'Read from the W3C page on 2026-12-24.' } }
    ],
    staffIntro: 'A senior answer adds four things: the state is derived and never repaired, the address is treated as input, the cost of a panel is chosen, and the tests follow the focus.',
    staffPoints: [
      { title: 'Derive, do not synchronise', body: [
        'The selected id that you render is computed from two things: what somebody asked for, and what exists now. An effect that "fixes" the state after the render shows one broken frame and can loop with a parent that holds the value.',
        { callout: { kind: 'staff', paras: ['The component calls its own setter during rendering to remember the last position. React allows this for the state of the same component, behind a condition. It then renders again before it goes on. Use it rarely and comment it.'] } }
      ] },
      { title: 'The address is input from outside', body: [
        'Anybody can type `?page=zzz`. The component must show something sensible, and the fallback does. With `pushState`, each opened tab is a step in the history, so the Back button walks through the tabs. With `replaceState` it leaves the page at once. Choose with the product owner. With automatic activation and `pushState`, a few arrow presses fill the history, so the version with the address uses manual activation.',
        'The server does not see `window`, so the third argument of `useSyncExternalStore` gives the server its value. In a framework with a router, use the router instead of `history`.'
      ] },
      { title: 'Cost and loading', body: [
        'If a panel fetches data, keep the request state inside the panel, so that the tabs stay responsive. Show the loading state in the panel, not on the tab.',
        'For many heavy panels, keep only the ones that were visited. For a few light ones, the simple code is better.'
      ] },
      { title: 'Test the focus, not the classes', body: [
        'Find tabs by role and name, press keys, and check which element has the focus and which tab is selected. These two are different things, and each test should name the one it means.',
        'A simulated browser has no layout. The mirrored order in a right to left page must be looked at once in a real browser.'
      ] }
    ],
    walks: [
      { label: 'Tabs.jsx: the complete component', lang: 'jsx',
        code: `// Tabs.jsx: one Tab stop, arrow keys, state kept on purpose
import { Activity, useId, useRef, useState } from 'react';

export function nextIndex(key, i, count, { vertical, rtl }) {
  const forward = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
  const back = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
  if (key === forward) return (i + 1) % count;
  if (key === back) return (i - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}

// the first tab that may be opened, from \`from\` on, then before it
function nearest(tabs, from) {
  const after = tabs.findIndex((t, i) => i >= from && !t.disabled);
  return after >= 0 ? after : tabs.findLastIndex(t => !t.disabled);
}

export function Tabs({
  tabs,
  label,
  value,
  onSelect,
  defaultValue = tabs[0].id,
  activation = 'automatic',
  orientation = 'horizontal'
}) {
  const [own, setOwn] = useState({ id: defaultValue, index: 0 });
  const [focusId, setFocusId] = useState(null);
  const buttons = useRef(new Map());
  const base = useId();

  const wanted = value ?? own.id;
  let index = tabs.findIndex(t => t.id === wanted && !t.disabled);
  if (index < 0) index = nearest(tabs, Math.min(own.index, tabs.length - 1));
  const selected = tabs[index].id;
  if (own.id !== selected || own.index !== index) setOwn({ id: selected, index });
  const stop = tabs.some(t => t.id === focusId) ? focusId : selected;

  function select(tab) {
    if (tab.disabled || tab.id === selected) return;
    setOwn({ id: tab.id, index: tabs.indexOf(tab) });
    onSelect?.(tab.id);
  }

  function onKeyDown(e, i) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const next = nextIndex(e.key, i, tabs.length, {
      vertical: orientation === 'vertical',
      rtl: getComputedStyle(e.currentTarget).direction === 'rtl'
    });
    if (next === null) return;
    e.preventDefault();
    buttons.current.get(tabs[next].id).focus();
    if (activation === 'automatic') select(tabs[next]);
  }

  function onBlur(e) {
    if (!e.currentTarget.contains(e.relatedTarget)) setFocusId(null);
  }

  return (
    <div className={\`tabs tabs-\${orientation}\`}>
      <div role="tablist" aria-label={label} aria-orientation={orientation} onBlur={onBlur}>
        {tabs.map((tab, i) => (
          <button
            key={tab.id}
            ref={node => {
              buttons.current.set(tab.id, node);
              return () => buttons.current.delete(tab.id);
            }}
            type="button"
            role="tab"
            id={\`\${base}-tab-\${tab.id}\`}
            aria-controls={\`\${base}-panel-\${tab.id}\`}
            aria-selected={tab.id === selected}
            aria-disabled={tab.disabled || undefined}
            tabIndex={tab.id === stop ? 0 : -1}
            onFocus={() => setFocusId(tab.id)}
            onClick={() => select(tab)}
            onKeyDown={e => onKeyDown(e, i)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map(tab => {
        const open = tab.id === selected;
        return (
          <div
            key={tab.id}
            role="tabpanel"
            id={\`\${base}-panel-\${tab.id}\`}
            aria-labelledby={\`\${base}-tab-\${tab.id}\`}
            tabIndex={0}
            hidden={!open}
          >
            {tab.keep ? (
              <Activity mode={open ? 'visible' : 'hidden'}>{tab.content}</Activity>
            ) : (
              open && tab.content
            )}
          </div>
        );
      })}
    </div>
  );
}`,
        notes: [
          '`nextIndex` is plain arithmetic. Adding `count` before `%` keeps the result positive when you go left from the first tab. `null` means "not my key".',
          '`value ?? own.id` makes the component controlled when a parent passes `value`. The lines after it are the fallback for a tab that was removed, disabled or misspelt.',
          'The `ref` function stores each button under its id and removes it again, using the cleanup that React 19 allows. Braces matter here: a ref function may return only a cleanup function or nothing.',
          '`stop` is the one tab with `tabIndex={0}`. It follows the focus inside the list and falls back to the selected tab.'
        ] },
      { label: 'Course.jsx and tabs.css: the parent and the look', lang: 'jsx',
        code: `// Course.jsx: the three pages of the sailing course, and one locked page
import { Tabs } from './Tabs';
import './tabs.css';

export const pages = [
  {
    id: 'knots',
    label: 'Knots',
    keep: true,
    content: (
      <>
        <p>This week: the bowline and the cleat hitch.</p>
        <label>My practice note <input /></label>
      </>
    )
  },
  { id: 'weather', label: 'Weather', content: <p>Force 4 means 11 to 16 knots of wind.</p> },
  { id: 'rules', label: 'Harbour rules', content: <p>Inside the harbour: 4 knots at most.</p> },
  { id: 'night', label: 'Night sailing', disabled: true, content: <p>Opens after lesson 6.</p> }
];

export function Course() {
  return <Tabs label="Course pages" tabs={pages} />;
}

/* tabs.css
[role='tablist'] { display: flex; gap: 4px; border-bottom: 2px solid #8a94a6; }
[role='tab'] {
  min-height: 44px; padding: 8px 14px; font: inherit; color: inherit;
  background: none; border: 0; border-bottom: 4px solid transparent;
  cursor: pointer;
}
[role='tab'][aria-selected='true'] { border-bottom-color: currentColor; font-weight: 700; }
[role='tab'][aria-disabled='true'] { opacity: 0.55; cursor: default; }
[role='tab']:focus-visible, [role='tabpanel']:focus-visible {
  outline: 3px solid #2b6cb0; outline-offset: -3px;
}
[role='tabpanel'] { padding: 12px; }

.tabs-vertical { display: flex; align-items: flex-start; }
.tabs-vertical [role='tablist'] {
  flex-direction: column; border-bottom: 0; border-inline-end: 2px solid #8a94a6;
}
.tabs-vertical [role='tab'] {
  text-align: start; border-bottom: 0; border-inline-start: 4px solid transparent;
}
.tabs-vertical [role='tab'][aria-selected='true'] { border-inline-start-color: currentColor; }
*/`,
        notes: [
          'The data lives outside the component, so it is the same array on every render.',
          'The CSS selects by role and state, so a tab cannot look selected without saying it. The selected tab has a line **and** bold text, so it does not depend on colour.',
          '`border-inline-start` and `text-align: start` mirror themselves in a right to left page. `left` would not. The CSS belongs in its own file; it is shown in a comment here to keep the two together.'
        ] },
      { label: 'Tabs.test.jsx: keys, focus and what stays', lang: 'jsx',
        code: `// Tabs.test.jsx: keys, focus and what stays on the page
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test } from 'vitest';
import { Tabs } from './Tabs';
import { pages } from './Course';

afterEach(cleanup);

const tab = name => screen.getByRole('tab', { name });
const selected = () => screen.getByRole('tab', { selected: true }).textContent;
const focused = () => document.activeElement.textContent;
const setup = props => {
  render(<Tabs label="Course pages" tabs={pages} {...props} />);
  return userEvent.setup();
};

test('arrows wrap and select, Tab goes to the panel', async () => {
  const user = setup();
  await user.tab();
  expect(focused()).toBe('Knots');
  await user.keyboard('{ArrowLeft}');       // wraps to the last tab
  expect(focused()).toBe('Night sailing');
  expect(selected()).toBe('Knots');         // it is disabled
  await user.keyboard('{Home}{ArrowRight}');
  expect(selected()).toBe('Weather');
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole('tabpanel', { name: 'Weather' }));
});

test('manual: arrows only move the focus', async () => {
  const user = setup({ activation: 'manual' });
  await user.tab();
  await user.keyboard('{ArrowRight}{ArrowRight}');
  expect(focused()).toBe('Harbour rules');
  expect(selected()).toBe('Knots');
  await user.keyboard('{Enter}');
  expect(selected()).toBe('Harbour rules');
});

test('manual: Tab leaves the list, Shift+Tab comes back to the selected tab', async () => {
  const user = setup({ activation: 'manual', defaultValue: 'weather' });
  await user.tab();
  await user.keyboard('{ArrowLeft}');
  await user.tab();
  expect(document.activeElement.getAttribute('role')).toBe('tabpanel');
  await user.tab({ shift: true });
  expect(focused()).toBe('Weather');
});

test('the note stays on the Knots page', async () => {
  const user = setup();
  await user.type(screen.getByRole('textbox'), 'bowline ok');
  await user.click(tab('Weather'));
  await user.click(tab('Knots'));
  expect(screen.getByRole('textbox').value).toBe('bowline ok');
});

test('when the open tab is removed, the next one opens', async () => {
  const user = userEvent.setup();
  const { rerender } = render(<Tabs label="Course pages" tabs={pages} />);
  await user.click(tab('Weather'));
  rerender(<Tabs label="Course pages" tabs={pages.filter(p => p.id !== 'weather')} />);
  expect(selected()).toBe('Harbour rules');
  rerender(<Tabs label="Course pages" tabs={pages.filter(p => !['weather', 'rules'].includes(p.id))} />);
  expect(selected()).toBe('Knots');        // only a disabled tab follows
});

test('right to left: the left arrow goes forward', async () => {
  const user = userEvent.setup();
  render(<div style={{ direction: 'rtl' }}><Tabs label="Course pages" tabs={pages} /></div>);
  await user.tab();
  await user.keyboard('{ArrowLeft}');
  expect(selected()).toBe('Weather');
});`,
        notes: [
          'These six tests passed with Vitest 5 and React 19.3.1 in jsdom, also with Strict Mode switched on. The keys were then tried again in Chrome.',
          'Two helpers, `selected` and `focused`, keep the difference clear in every test.',
          'jsdom has no layout, so the right to left test proves only the key swap, not the picture.'
        ] },
      { label: 'CourseInUrl.jsx: the open page is part of the address', lang: 'jsx',
        code: `// CourseInUrl.jsx: the open page is part of the address
import { useSyncExternalStore } from 'react';
import { Tabs } from './Tabs';
import { pages } from './Course';

const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener('popstate', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', listener);
  };
}

const readPage = () => new URLSearchParams(location.search).get('page') ?? 'knots';

function goTo(id) {
  const url = new URL(location.href);
  url.searchParams.set('page', id);
  history.pushState(null, '', url);
  listeners.forEach(listener => listener());
}

export function CourseInUrl() {
  const page = useSyncExternalStore(subscribe, readPage, () => 'knots');
  return (
    <Tabs label="Course pages" tabs={pages} value={page} onSelect={goTo} activation="manual" />
  );
}`,
        notes: [
          'The address is the only source of truth. There is no second copy in state that could disagree.',
          '`popstate` fires for Back and Forward, but not for your own `pushState`. That is why `goTo` calls the listeners itself.',
          'Activation is manual, so that arrowing along the row does not add one history entry per tab. In Chrome, Enter on Weather gave `?page=weather`, and Back showed Knots again.'
        ] }
    ],
    demos: [
      {
        title: 'The course pages, for your keyboard',
        intro: 'The same component, rebuilt in plain JavaScript. Press Tab to reach the tabs, then use the arrows, Home and End. Type a note on the Knots page and switch away.',
        markup: `<div class="demo-controls"><label>Activation <select class="tb-act"><option value="automatic">automatic</option><option value="manual">manual</option></select></label><label>Layout <select class="tb-lay"><option value="h">left to right</option><option value="rtl">right to left</option><option value="v">vertical</option></select></label><label class="tb-check"><input type="checkbox" class="tb-keep" checked> keep the note</label></div>
          <div class="demo-stage"><div class="tb-root"><div class="tb-list" role="tablist" aria-label="Course pages"></div><div class="tb-panels"></div></div></div><p class="demo-readout tb-read" aria-live="polite"></p>`,
        css: '.tb-check{flex-direction:row!important;align-items:center;gap:6px!important}.tb-list{display:flex;flex-wrap:wrap;gap:4px;border-bottom:2px solid #4a5368}.tb-list button{min-height:44px;padding:8px 12px;font:inherit;color:inherit;background:none;border:0;border-block-end:4px solid transparent;cursor:pointer}.tb-list [aria-selected="true"]{border-color:#7c9cff;font-weight:700}.tb-list [aria-disabled="true"]{opacity:.55;cursor:default}.tb-list button:focus-visible,.tb-panels>div:focus-visible{outline:3px solid #7c9cff;outline-offset:-3px}.tb-panels>div{padding:10px}.tb-v{display:flex;align-items:flex-start;gap:8px}.tb-v .tb-list{flex-direction:column;border-bottom:0}:root[data-theme="light"] .tb-list{border-color:#c3cad8}:root[data-theme="light"] .tb-list [aria-selected="true"]{border-color:#2b4fc7}:root[data-theme="light"] .tb-list button:focus-visible,:root[data-theme="light"] .tb-panels>div:focus-visible{outline-color:#2b4fc7}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const data = [['knots', 'Knots', 'This week: the bowline and the cleat hitch.'], ['weather', 'Weather', 'Force 4 means 11 to 16 knots of wind.'], ['rules', 'Harbour rules', 'Inside the harbour: 4 knots at most.'], ['night', 'Night sailing', 'Opens after lesson 6.']];
          const uid = 'tb' + Math.random().toString(36).slice(2, 7), tabs = [];
          let sel = 0;
          const note = () => G.el('label', {}, 'My practice note ', G.el('input', { type: 'text' }));
          const say = focus => G.put($('.tb-read'), (focus === null ? '' : 'Focus: ' + data[focus][1] + '. ') + 'Selected: ' + data[sel][1] + '.');
          function show() {
            tabs.forEach(({ btn, panel, field }, i) => {
              btn.setAttribute('aria-selected', String(i === sel)); btn.tabIndex = i === sel ? 0 : -1; panel.hidden = i !== sel;
              if (i === 0 && i === sel && !field.firstChild) field.appendChild(note());
              if (i === 0 && i !== sel && !$('.tb-keep').checked) G.put(field);
            });
          }
          function select(i) { if (i === 3) return; sel = i; show(); }
          function key(e, i) {
            if (e.altKey || e.ctrlKey || e.metaKey) return;
            const lay = $('.tb-lay').value;
            const fwd = lay === 'v' ? 'ArrowDown' : lay === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
            const back = lay === 'v' ? 'ArrowUp' : lay === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
            const next = e.key === fwd ? (i + 1) % 4 : e.key === back ? (i + 3) % 4 : e.key === 'Home' ? 0 : e.key === 'End' ? 3 : null;
            if (next === null) return;
            e.preventDefault();
            tabs[next].btn.focus();
            if ($('.tb-act').value === 'automatic') select(next);
            tabs.forEach((t, j) => { t.btn.tabIndex = j === next ? 0 : -1; });
            say(next);
          }
          data.forEach(([id, label, text], i) => {
            const btn = G.el('button', { type: 'button', role: 'tab', id: uid + id + 't', 'aria-controls': uid + id + 'p', 'aria-disabled': i === 3 ? 'true' : null, onclick: () => { select(i); say(i); }, onkeydown: e => key(e, i) }, label);
            const field = G.el('div', {});
            const panel = G.el('div', { role: 'tabpanel', id: uid + id + 'p', 'aria-labelledby': uid + id + 't', tabindex: '0' }, G.el('p', {}, text), field);
            tabs.push({ btn, panel, field });
            $('.tb-list').appendChild(btn); $('.tb-panels').appendChild(panel);
          });
          $('.tb-list').addEventListener('focusout', e => { if (!$('.tb-list').contains(e.relatedTarget)) show(); });
          $('.tb-lay').addEventListener('change', () => {
            const lay = $('.tb-lay').value;
            $('.tb-root').className = 'tb-root' + (lay === 'v' ? ' tb-v' : '');
            $('.tb-root').dir = lay === 'rtl' ? 'rtl' : 'ltr';
            $('.tb-list').setAttribute('aria-orientation', lay === 'v' ? 'vertical' : 'horizontal');
          });
          show(); say(null);
        },
        read: 'In manual mode the readout can show one tab as focused and another as selected. Untick "keep the note", type a note, open Weather and come back: the field is empty. Night sailing takes the focus but never opens.'
      },
      {
        title: 'Remove the open page',
        intro: 'Select a page, then remove it. The demo applies the fallback rule of the component: the tab at the same place, else the nearest one before it.',
        markup: `<div class="demo-controls"><label>Open page <select class="rm-pick"></select></label><button type="button" class="rm-go">Remove the open page</button><button type="button" class="rm-reset">Restore all</button></div>
          <div class="demo-stage"><p class="rm-row"></p></div><p class="demo-readout rm-read" aria-live="polite"></p>`,
        css: '.rm-row span{display:inline-block;margin:0 6px 6px 0;padding:6px 10px;border:1px solid #4a5368;border-radius:6px}.rm-row .is-on{border:3px solid #7c9cff;font-weight:700}.rm-row .is-off{opacity:.55;border-style:dashed}:root[data-theme="light"] .rm-row span{border-color:#c3cad8}:root[data-theme="light"] .rm-row .is-on{border-color:#2b4fc7}',
        js(root, G) {
          const $ = s => root.querySelector(s), ALL = ['Knots', 'Weather', 'Harbour rules', 'Night sailing'];
          let tabs, index;
          const off = n => n === 'Night sailing';
          const nearest = from => { const after = tabs.findIndex((t, i) => i >= from && !off(t)); if (after >= 0) return after; for (let i = tabs.length - 1; i >= 0; i--) if (!off(tabs[i])) return i; return -1; };
          function draw(text) {
            G.clear($('.rm-pick'));
            tabs.forEach((n, i) => { if (!off(n)) $('.rm-pick').appendChild(G.el('option', { value: String(i), selected: i === index }, n)); });
            G.put($('.rm-row'), tabs.map((n, i) => G.el('span', { class: i === index ? 'is-on' : off(n) ? 'is-off' : null }, n + (i === index ? ' (open)' : ''))));
            $('.rm-go').disabled = tabs.filter(n => !off(n)).length < 2;
            G.put($('.rm-read'), text);
          }
          function reset() { tabs = ALL.slice(); index = 1; draw('Weather is open.'); }
          $('.rm-pick').addEventListener('change', e => { index = Number(e.target.value); draw(tabs[index] + ' is open.'); });
          $('.rm-go').addEventListener('click', () => {
            const gone = tabs.splice(index, 1)[0];
            index = nearest(Math.min(index, tabs.length - 1));
            draw('Removed ' + gone + '. Now open: ' + tabs[index] + '.' + ($('.rm-go').disabled ? ' Only one page that can open is left.' : ''));
          });
          $('.rm-reset').addEventListener('click', reset);
          reset();
        },
        read: 'Remove Weather: Harbour rules moves into its place and opens. Remove Harbour rules next: only the locked Night sailing follows, so the rule steps back to Knots. The button stops at one page that can open, because the component needs at least one.'
      }
    ],
    mistakes: [
      { wrong: 'Every tab is a normal button, and Tab walks through them.', right: 'Use roving tabindex: one stop for the list, arrows inside it.' },
      { wrong: 'I keep the number of the selected tab.', right: 'Keep the id. A number points to another page when a tab is added or removed.' },
      { wrong: 'I render only the selected panel box.', right: 'Then `aria-controls` of the other tabs points nowhere. Render every box and hide it; render the content only when needed.' },
      { wrong: 'Opening on focus is always fine.', right: 'Only if the panel appears at once. For requests or history entries, use manual activation.' },
      { wrong: 'A `useEffect` picks a new tab when the old one is removed.', right: 'Work it out during the render. An effect shows a broken frame first.' },
      { wrong: 'Hidden panels stop their timers.', right: '`hidden` only hides. Unmount, or use `Activity`, which cleans up effects.' },
      { wrong: 'The site menu at the top is a set of tabs.', right: 'Items with their own address are links in a `nav`, with `aria-current="page"`.' }
    ],
    say: [
      'I keep one piece of state, the id of the selected tab, and pass the tabs as data. The list has role tablist and a label, each button is a tab with aria-selected and aria-controls, and each panel is labelled by its tab.',
      'Only one tab is in the Tab order. Arrows move and wrap, Home and End jump, and I swap the arrows in right to left and use Up and Down when vertical. Tab then goes into the panel.',
      'Opening follows the focus, because the content is already here. If a tab loaded data, I would switch to manual activation, where Enter or Space opens.',
      'For state I decide per panel: the page with the note is wrapped in Activity, the others unmount. If the list changes I work out the selected tab while rendering, and for links I move the value into the address.'
    ],
    follow: [
      ['Why not use radio buttons and CSS only?', 'Radio buttons have the right arrow behaviour, but they tell a screen reader that you are choosing a value in a form, not switching between panels. You would still have to hide and show the panels, and the names would be wrong. For a choice that is sent with a form, radios are right. For pages of content, use tabs.'],
      ['How would you add closing tabs?', 'A close button next to the label cannot sit inside the tab, because the content of a tab is read as plain text. I would support the Delete key on the tab, as the pattern lists, and offer closing in a menu or a separate button outside the list. After closing, I move the focus to the following tab, else the preceding one.'],
      ['What changes for a tab list that does not fit the screen?', 'I let the list scroll sideways and make sure that the focused tab scrolls into view, which `focus()` does by default. I would not hide tabs in a "more" menu unless design asks, because that changes the keyboard model.'],
      ['Should the panels be rendered on the server?', 'The selected one, yes. A hidden `Activity` is left out of the server HTML, so text that search engines must see should not depend on it. If each page matters for search, separate pages with links are the better design.'],
      ['How do you test that only one tab is in the Tab order?', 'With the keyboard, as a user would: press Tab and check the focused name, press Tab again and check that the panel has the focus. That covers it without reading `tabindex` in the test.']
    ],
    quiz: [
      ['The focus is on the last tab, Night sailing, and the learner presses Right. Where is the focus, and what is selected?', 'On Knots, and Knots is selected, because the list wraps and activation is automatic.'],
      ['Manual mode. Knots is selected, the learner presses Right twice. Which panel is shown?', 'Knots. The focus is on Harbour rules, but nothing opens until Enter or Space.'],
      ['Which tab has `tabindex="0"` in the question above?', 'Harbour rules, while the focus is in the list. When the focus leaves, it returns to Knots.'],
      ['The page is right to left. Which key goes to the next tab?', 'The left arrow, because the next tab stands on the left.'],
      ['A panel has a running wind timer and you only add `hidden`. What happens when the learner leaves it?', 'The timer keeps running. Use `Activity` or unmount the content if it must stop.'],
      ['Weather is selected and is removed from the data. What opens?', 'Harbour rules, which now stands at the same position.'],
      ['Each course page gets its own address and loads its own data from the server. Do you still use `role="tab"`?', 'No. Use links in a `nav` and mark the present one with `aria-current="page"`.']
    ],
    takeaways: [
      'Keep the id of the selected tab; derive the rest.',
      'tablist, tab and tabpanel are joined by `aria-controls` and `aria-labelledby`.',
      'One tab has `tabindex="0"`; arrows move inside the list and wrap.',
      'Swap the arrows for right to left, use Up and Down for vertical lists.',
      'Automatic activation for instant panels, manual for slow ones.',
      'A disabled tab can stay focusable with `aria-disabled`.',
      'Decide per panel: unmount, hide, or hide with `Activity`.',
      'Items with their own address are links, not tabs.'
    ],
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
    portal: {
      good: [
        '`tablist` > buttons with `role="tab"`, `aria-selected`, `aria-controls`; panels labelled by their tabs. One `tabindex="0"`, arrows wrap, Home and End.',
        'Automatic or manual activation by the cost of a panel; keep or drop panel state on purpose; links instead of tabs for real pages.'
      ],
      code: { lang: 'jsx', tags: ['react', 'accessibility', 'machine coding'], src: "<button role=\"tab\" aria-selected={tab.id === selected} aria-controls={panelId} tabIndex={tab.id === stop ? 0 : -1}>{tab.label}</button>" }
    }
  });
})();
