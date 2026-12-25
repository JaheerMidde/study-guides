(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  const ITEMS = ['Print label', 'Move to kiln', 'Rename', 'Reserve glaze', 'Throw away'];
  // One stepper frame: two menu buttons, the open menu, and a dashed ring around the focus (0 to 4, 'a', 'b').
  const fr = (key, open, focus, note) => { const ring = (x, y, w, h) => `<rect class="f-none d-line d-dash" x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 10}" rx="10"/>`;
    return `${T(12, 22, 'key: ' + key, 'd-warn')}${B(12, 40, 210, 38, open ? 'f-green' : 'f-blue', ['Actions for Blue bowl', 'd-text'])}${focus === 'a' ? ring(12, 40, 210, 38) : ''}
    ${B(480, 40, 210, 38, 'f-blue', ['Actions for Tall vase', 'd-text'])}${focus === 'b' ? ring(480, 40, 210, 38) : ''}
    ${open ? ITEMS.map((s, i) => `<rect class="${i === focus ? 'f-green' : i === 3 ? 'f-none d-dash' : 'f-grey'}" x="242" y="${40 + i * 34}" width="180" height="30" rx="4"/>${T(256, 60 + i * 34, s, i === focus ? 'd-bold' : i === 3 ? 'd-dim' : 'd-text')}`).join('') : T(332, 120, 'menu closed', 'd-dim d-mid')}
    ${T(12, 112, 'aria-expanded', 'd-mono d-small')}${T(12, 132, open ? 'true' : 'false', open ? 'd-mono d-good' : 'd-mono d-dim')}${T(12, 172, 'focus:', 'd-dim')}${T(12, 194, note, 'd-text')}`; };

  registerGuide('dropdown-menu-button', {
    schema: 2,
    id: 'dropdown-menu-button', track: 'machine', order: 12, level: 'Medium',
    title: 'Dropdown Menu Button',
    concepts: ['react', 'accessibility', 'menu button', 'focus management', 'machine coding'],
    build: {
      time: '35 min',
      needs: [
        'Opens by click and keyboard',
        'Arrow keys, Home, End and Escape',
        'Closes on outside click',
        'Focus returns to the button'
      ]
    },
    verified: '2026-12-25',
    goal: 'In a shared pottery studio, a web page lists the pots that wait for the kiln. Each pot has a button "Actions" with five things to do. Somebody opens the menu with the keyboard, presses Escape, and the focus is gone. By the end of this guide you will be able to build this menu in 35 minutes: opened by click and keys, moved through with arrows and letters, closed in six ways, and with a focus that is never lost.',
    question: ['Dropdown menu button.'],
    ask: [
      'Build an "Actions" button for each pot. It opens a **menu** with five actions.',
      'Where is the **focus** when the menu opens, and where when it closes?',
      'Which **keys** does the menu need?',
      'How do you close it with a **press outside**, and how do you stop a parent from **cutting it off**?'
    ],
    plain: 'A button hides a short list of commands. It should open and close when people expect it, work with the keyboard alone, and always leave you at a sensible place on the page.',
    expects: [
      'That you know the **menu button pattern**: `aria-haspopup`, `aria-expanded`, `menu`, `menuitem`.',
      'That the **focus** goes into the menu, and that you decide for each way of closing where it goes next.',
      'That a click on the button **closes** an open menu and does not open it again.',
      'That the menu is not cut off by a parent with **`overflow: hidden`**.',
      'That you can say when a list of links is **not** a menu.'
    ],
    words: [
      ['Menu button', 'A button that opens a menu of commands.'],
      ['`role="menu"`', 'The role for a list of commands, as in a desktop program. Not for the links of a website.'],
      ['`role="menuitem"`', 'One command in the menu.'],
      ['`aria-haspopup`', 'Tells a screen reader that the button opens something, here a menu.'],
      ['`aria-expanded`', 'Says whether this thing is open now.'],
      ['Focus', 'The one element that receives the keys you press.'],
      ['Type-ahead', 'You press a letter, and the focus jumps to the next item that begins with it.'],
      ['Wrapping', 'After the last item the arrow goes back to the first one.'],
      ['Light dismiss', 'To close something by pressing anywhere outside of it.'],
      ['`pointerdown`', 'The event at the moment when a mouse, a finger or a pen goes down.'],
      ['Clipping', 'A parent cuts off everything that reaches beyond its edges.'],
      ['Top layer', 'A layer above the whole page. No parent can cut off or cover what is in it.'],
      ['Popover', 'An HTML feature that puts an element into the top layer.'],
      ['Disclosure', 'A plain button that shows and hides some content. No menu roles.']
    ],
    prereqs: [
      ['tabs-widget', 'arrow keys and one Tab stop, in an easier component'],
      ['accordion', 'the disclosure button, which is often the better choice'],
      ['keyboard-navigation-focus', 'what the focus is and how it gets lost']
    ],
    analogy: {
      title: 'the drawer under the workbench',
      paras: [
        'In the studio, each workbench has a drawer with tools. You pull it open and your hand goes **in**. You feel your way from one tool to the next, take one, and push the drawer shut. Then your hand is back at the bench, where you were working. If you change your mind, you push the drawer shut with empty hands, and you are at the same place.',
        'Now picture a bad drawer. You open it, but your hand stays outside, and you must walk round the bench to reach in. Or you shut it, and when you look up you are standing at the front door of the studio. That is a menu without **focus management**: opening does not take the focus in, and closing drops it to the top of the page. Most of the work in this guide is about the hand, not about the drawer.'
      ]
    },
    figures: [
      {
        id: 'parts', viewBox: '0 0 720 214', title: 'The parts and their attributes',
        desc: 'Left: a button with aria-haspopup menu and aria-expanded true. An arrow labelled aria-controls leads from it to a box with role menu. The menu is named by the button through aria-labelledby. It contains five items with role menuitem and tabindex minus 1. The fourth item has aria-disabled true.',
        caption: 'The button says **what** opens and **whether** it is open. The items are not in the Tab order.',
        svg: `${B(12, 44, 240, 44, 'f-green', ['Actions for Blue bowl', 'd-bold'])}${T(12, 112, 'aria-haspopup="menu"', M)}${T(12, 134, 'aria-expanded="true"', M)}
          <rect class="f-none d-dash" x="452" y="12" width="256" height="194" rx="10"/>${T(464, 32, 'role="menu"', M)}${ITEMS.map((s, i) => `<rect class="${i === 3 ? 'f-none d-dash' : 'f-grey'}" x="464" y="${40 + i * 32}" width="232" height="28" rx="4"/>${T(476, 59 + i * 32, s, i === 3 ? 'd-dim' : 'd-text')}`).join('')}${T(684, 155, 'aria-disabled', 'd-mono d-small d-end')}
          ${A('M254 58 H446')}${T(350, 50, 'aria-controls', 'd-mono d-small d-mid')}${A('M450 78 H258')}${T(350, 96, 'aria-labelledby', 'd-mono d-small d-mid')}${T(442, 190, 'each: role="menuitem", tabindex="-1"', 'd-mono d-small d-end')}`
      },
      {
        id: 'close', viewBox: '0 0 720 268', title: 'Six ways to close, three places for the focus',
        desc: 'Left column: Escape, choosing an item, and a click on the button all lead to the menu button. Tab leads to the control after the button. A press outside and the opening of another menu lead to the place that was pressed.',
        caption: 'Ask for each way out: **where does the person want to be now?**',
        svg: `${['Escape', 'an item was chosen', 'click on the button', 'Tab', 'a press outside', 'another menu button'].map((s, i) => B(12, 10 + i * 42, 230, 34, i < 3 ? 'f-green' : i === 3 ? 'f-yellow' : 'f-blue', s)).join('')}
          ${B(470, 50, 238, 44, 'f-green', ['back on the button', 'd-bold'])}${B(470, 132, 238, 44, 'f-yellow', ['the control after the button', 'd-bold'])}${B(470, 196, 238, 44, 'f-blue', ['where the press was', 'd-bold'])}
          ${A('M244 27 L466 62')}${A('M244 69 L466 72')}${A('M244 111 L466 84')}${A('M244 153 H466')}${A('M244 195 L466 212')}${A('M244 237 L466 224')}`
      },
      {
        id: 'double', viewBox: '0 0 720 190', title: 'Why the menu closes and opens again',
        desc: 'Two rows. In the first row, the listener on the document treats the button as outside: pointerdown closes the menu, then the click finds it closed and opens it. In the second row, the listener ignores the button: pointerdown does nothing, and the click closes the menu.',
        caption: 'The button is **neither inside nor outside**. Its own click handler decides.',
        svg: `${T(12, 24, 'the button counts as outside', 'd-bad')}${['pointerdown', 'listener closes', 'click', 'opens again'].map((s, i) => `${B(12 + i * 178, 36, 160, 42, i % 2 ? 'f-red' : 'f-grey', s)}${i < 3 ? A(`M${173 + i * 178} 57 H${187 + i * 178}`) : ''}`).join('')}
          ${T(12, 116, 'the listener ignores the button', 'd-good')}${['pointerdown', 'nothing', 'click', 'closes'].map((s, i) => `${B(12 + i * 178, 128, 160, 42, i % 2 ? 'f-green' : 'f-grey', s)}${i < 3 ? A(`M${173 + i * 178} 149 H${187 + i * 178}`) : ''}`).join('')}`
      },
      {
        id: 'layer', viewBox: '0 0 720 230', title: 'Cut off, or in the top layer',
        desc: 'Left: a list with overflow hidden. The menu opens below the button inside the list, and only two of its five items are visible; the other three are cut off at the edge of the list. Right: the same list, but the menu is in the top layer above the page, so all five items are visible beyond the edge.',
        caption: 'A higher `z-index` does **not** help against clipping. The top layer does.',
        svg: `${[0, 366].map((x, k) => `${T(x + 12, 22, k ? 'popover: top layer' : 'position: absolute', k ? 'd-good' : 'd-bad')}<rect class="f-none d-dash" x="${x + 12}" y="32" width="330" height="106" rx="8"/>${B(x + 24, 42, 190, 28, 'f-blue', ['Actions for Egg cup', 'd-text'])}${ITEMS.map((s, i) => k || i < 2 ? `<rect class="${k ? 'f-green' : 'f-grey'}" x="${x + 24}" y="${76 + i * 30}" width="190" height="27" rx="4"/>${T(x + 36, 95 + i * 30, s)}` : '').join('')}`).join('')}
          ${T(224, 128, 'edge of the list', S)}${T(24, 164, '3 items are cut off', 'd-bad')}${T(592, 128, 'edge of the list', S)}`
      },
      {
        id: 'which', viewBox: '0 0 720 208', title: 'Menu, disclosure or select?',
        desc: 'Three columns. Commands such as print, rename, throw away: menu button with role menu. Links to other pages: a disclosure button with a list of links. A value for a form, such as the glaze: a select element.',
        caption: 'Decide by what the rows **are**: commands, links or values.',
        svg: `${[['commands', 'Print, Rename, Throw away', 'f-green', 'menu button', 'role="menu"'], ['links', 'Courses, Prices, Contact', 'f-blue', 'button + list of links', 'aria-expanded'], ['one value', 'Glaze: matt, clear, blue', 'f-purple', 'select', '&lt;select&gt;']].map(([a, b, c, d, e], i) => { const x = 12 + i * 238; return `${B(x, 14, 220, 66, 'f-grey', [a, 'd-bold'], [b, S])}${A(`M${x + 110} 82 V118`)}${B(x, 122, 220, 66, c, [d, 'd-bold'], [e, M])}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'walk', viewBox: '0 0 720 216', title: 'One visit to the menu, with the keys only',
      desc: 'Seven frames with two menu buttons and the menu of the first. A dashed ring shows the focus. Enter opens the menu and the focus goes to the first item. Down goes to the second. The letter r goes to Rename and then to Reserve glaze, which is locked. Escape closes and returns to the button. Up arrow opens at the last item. Tab closes and goes on to the next button.',
      svg: `<g class="step-frame" data-caption="Step 1: Enter on the button opens the menu. The focus moves in, to the first item. Without this move the arrows would scroll the page.">${fr('Enter', true, 0, 'Print label')}</g>
        <g class="step-frame" data-caption="Step 2: Down arrow goes to the next item. On the last item it would go back to the first one.">${fr('↓', true, 1, 'Move to kiln')}</g>
        <g class="step-frame" data-caption="Step 3: the letter r jumps to the next item that begins with r, which is Rename.">${fr('r', true, 2, 'Rename')}</g>
        <g class="step-frame" data-caption="Step 4: r again goes on to Reserve glaze. This item is locked, because the bowl is not fired yet. It can have the focus, so that people learn that it exists, but Enter does nothing.">${fr('r', true, 3, 'Reserve glaze')}</g>
        <g class="step-frame" data-caption="Step 5: Escape closes the menu. Nothing has happened to the bowl, and the focus is back on the button.">${fr('Esc', false, 'a', 'the button')}</g>
        <g class="step-frame" data-caption="Step 6: Up arrow on the button opens the menu at its end. This is quick when the wanted command stands last.">${fr('↑', true, 4, 'Throw away')}</g>
        <g class="step-frame" data-caption="Step 7: Tab does not walk through the items. It closes the menu and goes on to the next control on the page.">${fr('Tab', false, 'b', 'the next button')}</g>`
    }],
    bigPicture: [
      'The studio has a shelf with pots that wait to be fired. The page shows three: **Blue bowl**, **Tall vase** and **Egg cup**. For each pot there are five commands: Print label, Move to kiln, Rename, Reserve glaze and Throw away. Five buttons for each pot would be fifteen buttons, so the commands go into a menu.',
      { figure: 'parts' },
      'Drawing the menu takes five minutes. The rest of the time goes into two questions: **where is the focus**, and **what closes the menu**. Interviewers test exactly these two, with the keyboard, in front of you.',
      { figure: 'close' }
    ],
    stepsIntro: [
      'A plan for 35 minutes: ask and choose the pattern (3), button and menu with a click (7), focus in and out (8), keys (8), press outside (4), clipping (5). If you are short of time, say the last part instead of building it.'
    ],
    steps: [
      {
        title: 'make sure that it is a menu',
        body: [
          'The word "dropdown" is used for three different things. So ask first: are the rows **commands**, **links** or **values**?',
          { figure: 'which' },
          'A `role="menu"` makes a promise. Screen reader users expect the behaviour of a desktop program: arrows move, letters jump, Tab leaves. Some screen readers also switch to another mode in which all keys go to the page. For the links in the header of a website this promise is wrong. There, use a button with `aria-expanded` and an ordinary list of links, and let Tab walk through it.',
          'Our rows are commands, so a menu is right. Ask two more things: can a command be locked at times (yes, a glaze needs a fired pot), and can a command remove the pot itself (yes). The second answer matters later.'
        ]
      },
      {
        title: 'open and close with a real button',
        body: [
          'Use a `button` element. It can have the focus, and Enter and Space already turn into a click. Add `aria-haspopup="menu"` and `aria-expanded`. Give each button a full name, "Actions for Blue bowl". With three buttons called "Actions", a person who hears only the names cannot tell them apart.',
          'The state is one value. We need open or closed, and when it opens, whether the first or the last item gets the focus. So `open` is `false`, `\'first\'` or `\'last\'`. A click and Down open at the first item, Up opens at the last.',
          'Down and Up need `preventDefault()`, or the page scrolls as well.'
        ]
      },
      {
        title: 'take the focus in',
        body: [
          'When the menu opens, its first item must get the focus. In React the menu does not exist yet while your click handler runs. It appears after the next render. So move the focus in an effect that depends on `open`. We use `useLayoutEffect`, because it runs before the browser paints, and nobody sees a menu without a marked item.',
          'Each item is a `button` with `role="menuitem"` and `tabIndex={-1}`: a script can focus it, and the Tab key skips it.',
          'Notice what is **missing** from our state: a number for the active item. The browser already knows it. `document.activeElement` is the item with the focus, and a second copy in the state could only disagree with it. This is different from an autocomplete box, where the focus must stay in the text and you need the number.'
        ]
      },
      {
        title: 'give the menu its keys',
        body: [
          'One `onKeyDown` on the menu is enough, because key events rise from the item to its parent. Find the items, find the one with the focus, and work out the next one.',
          { stepper: 'walk' },
          'Adding `list.length` before `%` keeps the number positive when you go up from the first item. **Home** and **End** go to the ends. For **letters**, start to search one place after the present item and go round. So pressing "r" several times visits all items with r: Rename, Reserve glaze, Rename.',
          'Ignore keys with Ctrl, Alt or Command. Ctrl+R should reload the page and not jump to "Rename".',
          'You write nothing for **Enter and Space**, because the items are buttons. If you had used `div` elements, you would now need code for both.',
          { table: { title: 'Compared with the W3C pattern', head: ['Key', 'The pattern', 'Our menu'], rows: [['Enter, Space on the button', 'open, focus on the first item', 'same'], ['Down, Up on the button', 'optional: open at the first, at the last', 'done'], ['Down, Up in the menu', 'move; wrapping is optional', 'same, with wrapping'], ['Home, End', 'needed only without wrapping', 'done'], ['Letters', 'optional', 'one letter at a time'], ['Escape', 'close, focus back to the button', 'same'], ['Tab, Shift+Tab', 'leave and close', 'same'], ['Left, Right', 'for submenus and menu bars', 'not built']], note: 'Read from the W3C pages on 2026-12-25.' } }
        ]
      },
      {
        title: 'decide for each exit where the focus goes',
        body: [
          'If the item with the focus is removed from the page, the browser has nothing to give the focus to, and it falls back to the `body`. The next Tab then may start far away from where the person was. So move the focus **before** the menu disappears.',
          '**Escape** and a **chosen item**: back to the button. **Tab**: put the focus on the button too, but do not prevent the default action. The browser then makes its normal Tab step from the button, and lands on the next pot. The same trick is right for Shift+Tab.',
          'The order matters when a command does more. Our `run` first returns the focus and closes, and **then** calls the action. If "Rename" opens a dialog, the dialog remembers our button as the place to come back to. The other way round, it would remember an item that no longer exists.',
          'And what if the command removes the button? After "Throw away" the pot and its menu button are gone. Only the page knows a good place, so the page moves the focus: here to the heading of the shelf, which has `tabIndex={-1}`. A `role="status"` line says "Egg cup thrown away".',
          { callout: { kind: 'warn', paras: ['Never let the element with the focus disappear. Move the focus first, then remove it.'] } }
        ]
      },
      {
        title: 'close on a press outside',
        body: [
          'While the menu is open, listen to `pointerdown` on the `document`. If the target is not in the menu, close. This event covers mouse, finger and pen. Do **not** move the focus here: the person has just pressed somewhere, perhaps into a text field, and the focus belongs there.',
          { figure: 'double' },
          'The button is a special case. If the listener treats it as outside, one click closes the menu on `pointerdown` and opens it again on `click`. On the screen it looks as if the button could not close the menu. So the listener leaves the button alone.',
          'Add the listener only while the menu is open, and remove it in the cleanup of the effect. A page with 200 pots then has one listener at most, not 200.'
        ]
      },
      {
        title: 'lift it out of its parents',
        body: [
          'The list of pots has rounded corners and therefore `overflow: hidden`. A menu with `position: absolute` is cut off at its edge. A higher `z-index` changes nothing, because this is not a question of who lies on top.',
          { figure: 'layer' },
          'The attribute `popover` solves it. `showPopover()` puts the element into the **top layer**, above the whole page and outside of every clipping parent. It stays where it is in the DOM, so React events and the reading order do not change. Before popovers, people moved the menu to the end of the `body` with a portal.',
          'We use `popover="manual"`: the browser only lifts the menu, and we decide when it closes. With `popover="auto"` the browser also closes it on Escape and on a press outside. Our CSS then places it with **anchor positioning**: `position-area` puts it below the button, and `position-try-fallbacks` turns it upwards when there is no room below. The call `showPopover({ source: button })` tells the browser which element is the anchor.',
          { callout: { kind: 'version', paras: ['Popovers work in all current browsers since January 2025. The whole set of anchor positioning is new in all of them since 8 December 2026, and its basic parts since January 2026 (webstatus data). For older browsers, set `top` and `left` yourself from `getBoundingClientRect()`, or use a library such as Floating UI. We ran the logic of this component in jsdom, which has no popovers, and have not looked at the position in a real browser.'] } }
        ]
      }
    ],
    stepsAfter: [],
    staffIntro: 'A senior answer adds four things: what the platform can take over, how dangerous commands are handled, what the API of a shared component looks like, and how you test focus.',
    staffPoints: [
      { title: 'What `popover="auto"` takes over, and what it does not', body: [
        'With `popover="auto"` and `popovertarget` on the button, the browser opens and closes the menu, closes it on Escape and on a press outside, and tells assistive technology whether it is open. It even handles the special case of the button.',
        'It does **not** set `aria-haspopup`, it does not give the menu a role, and arrows, letters and the first focus are still yours. If React also needs to know the state, listen to `onToggle`.',
        { callout: { kind: 'staff', paras: ['In new code I would start from `popover="auto"` and add the keys. In an interview I build the closing by hand once, because it shows that I know what the browser is doing for me.'] } }
      ] },
      { title: 'Dangerous commands', body: [
        '"Throw away" stands next to harmless commands, and one arrow press too many reaches it. Put it last, after a separator (an element with `role="separator"`, which the arrows skip). Do not rely on red colour alone.',
        'Better than a question "Are you sure?" is an **undo** for some seconds. People click a question away without reading it. If it cannot be undone, ask, and name the pot in the question.'
      ] },
      { title: 'The API of a shared menu', body: [
        'We pass the items as data. This is short and hard to use wrongly. When teams want icons, groups and checkboxes, the data grows more and more fields. Then parts are better: `<Menu>`, `<MenuItem>`, `<MenuSeparator>`, with the keys in the parent.',
        'Our keyboard code reads the items from the DOM. So it would work with parts, too, and with items that appear later. Libraries such as Radix UI and React Aria offer finished menus of this kind. For a product I would take one, and I would know what to check in it.'
      ] },
      { title: 'Test the focus after each exit', body: [
        'Each test asks two questions: is the menu open, and which element has the focus? A test that only checks the first one passes while the focus is lost.',
        'Then put the mouse away and use the page for five minutes. And listen once with a screen reader. Automatic checks find a missing name, but not a menu that opens without being announced.'
      ] }
    ],
    walks: [
      { label: 'MenuButton.jsx: the complete component', lang: 'jsx',
        code: `// MenuButton.jsx: a button that opens a menu of actions
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

export function MenuButton({ label, items }) {
  const [open, setOpen] = useState(false);        // false, 'first' or 'last'
  const button = useRef(null);
  const menu = useRef(null);
  const id = useId();
  const rows = () => [...menu.current.querySelectorAll('[role="menuitem"]')];

  // Opened: put the menu on top of the page and the focus into it.
  useLayoutEffect(() => {
    if (!open) return;
    menu.current.showPopover({ source: button.current });
    rows().at(open === 'last' ? -1 : 0).focus();
  }, [open]);

  // While it is open, a press anywhere else closes it.
  useEffect(() => {
    if (!open) return;
    function onDown(e) {
      const inside = menu.current.contains(e.target) || button.current.contains(e.target);
      if (!inside) setOpen(false);                // the focus goes where the press went
    }
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  function closeToButton() {
    button.current.focus();
    setOpen(false);
  }

  function onButtonKey(e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    setOpen(e.key === 'ArrowUp' ? 'last' : 'first');
  }

  function onMenuKey(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Tab') return closeToButton();  // no preventDefault: Tab goes on from the button
    const list = rows();
    const at = list.indexOf(document.activeElement);
    let next = null;
    if (e.key === 'ArrowDown') next = (at + 1) % list.length;
    else if (e.key === 'ArrowUp') next = (at - 1 + list.length) % list.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = list.length - 1;
    else if (e.key === 'Escape') {
      e.preventDefault();                         // a dialog around it stays open
      return closeToButton();
    } else if (e.key.length === 1 && e.key !== ' ') {
      const letter = e.key.toLowerCase();
      for (let step = 1; step <= list.length && next === null; step++) {
        const i = (at + step) % list.length;
        if (list[i].textContent.toLowerCase().startsWith(letter)) next = i;
      }
    }
    if (next === null) return;
    e.preventDefault();
    list[next].focus();
  }

  function run(item) {
    if (item.disabled) return;
    closeToButton();                              // first the focus, then the action
    item.onSelect();
  }

  return (
    <div className="menu-button">
      <button
        ref={button}
        id={\`\${id}-button\`}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open !== false}
        aria-controls={open ? \`\${id}-menu\` : undefined}
        onClick={() => (open ? closeToButton() : setOpen('first'))}
        onKeyDown={onButtonKey}
      >
        {label}
      </button>
      {open && (
        <div
          ref={menu}
          id={\`\${id}-menu\`}
          role="menu"
          aria-labelledby={\`\${id}-button\`}
          popover="manual"
          onKeyDown={onMenuKey}
        >
          {items.map(item => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              tabIndex={-1}
              aria-disabled={item.disabled || undefined}
              onClick={() => run(item)}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}`,
        notes: [
          '`rows()` asks the DOM for the items at the moment of the key press. There is no list of refs that could be out of date.',
          'The layout effect opens the popover first and moves the focus second. An element that is not displayed cannot take the focus.',
          '`return closeToButton()` for Tab comes before everything else and calls no `preventDefault()`. That one missing line is what lets Tab go on.',
          'In `run`, a locked item returns early, and the menu stays open. The person can read the item and go on.'
        ] },
      { label: 'Shelf.jsx: the page, and the pot that disappears', lang: 'jsx',
        code: `// Shelf.jsx: the pots that wait for the kiln, each with its own menu
import { useRef, useState } from 'react';
import { MenuButton } from './MenuButton';
import './menu.css';

const START = [
  { id: 1, name: 'Blue bowl', fired: false },
  { id: 2, name: 'Tall vase', fired: true },
  { id: 3, name: 'Egg cup', fired: false }
];

export function Shelf() {
  const [pots, setPots] = useState(START);
  const [said, setSaid] = useState('');
  const heading = useRef(null);

  function throwAway(pot) {
    heading.current.focus();                      // the button is about to go
    setPots(old => old.filter(p => p.id !== pot.id));
    setSaid(\`\${pot.name} thrown away\`);
  }

  const actions = pot => [
    { label: 'Print label', onSelect: () => setSaid(\`Label for \${pot.name} printed\`) },
    { label: 'Move to kiln', onSelect: () => setSaid(\`\${pot.name} moved to the kiln\`) },
    { label: 'Rename', onSelect: () => setSaid(\`Rename \${pot.name}\`) },
    { label: 'Reserve glaze', disabled: !pot.fired, onSelect: () => setSaid('Glaze reserved') },
    { label: 'Throw away', onSelect: () => throwAway(pot) }
  ];

  return (
    <section>
      <h2 ref={heading} tabIndex={-1}>Waiting for the kiln</h2>
      <ul className="shelf">
        {pots.map(pot => (
          <li key={pot.id}>
            {pot.name} <MenuButton label={\`Actions for \${pot.name}\`} items={actions(pot)} />
          </li>
        ))}
      </ul>
      <p role="status">{said}</p>
    </section>
  );
}`,
        notes: [
          '`throwAway` moves the focus to the heading before the state changes. `tabIndex={-1}` makes the heading ready for this, and it stays out of the Tab order.',
          'The menu knows nothing about pots. It gets a label and a list of items, and the page decides what each command does.'
        ] },
      { label: 'menu.css: under the button, or above it', lang: 'css',
        code: `/* menu.css */
.shelf { overflow: hidden; }                      /* this would cut off an ordinary box */
.menu-button { display: inline-block; }
.menu-button [role='menu'] {
  margin: 4px 0; padding: 4px; border: 1px solid GrayText; border-radius: 6px;
  background: Canvas; color: CanvasText;
  inset: auto;                                    /* undo the centring of popovers */
  position-area: block-end span-inline-end;       /* below the button, same start edge */
  position-try-fallbacks: flip-block, flip-inline;
}
.menu-button [role='menuitem'] {
  display: block; width: 100%; min-height: 40px; padding: 8px 12px;
  border: 0; background: none; color: inherit; font: inherit; text-align: start;
}
.menu-button [role='menuitem']:focus { background: Highlight; color: HighlightText; }
.menu-button [aria-disabled='true'] { color: GrayText; }`,
        notes: [
          'Browsers centre a popover with `inset: 0` and `margin: auto`. Both must be undone before you can place it yourself.',
          '`start` and `end` instead of left and right: in a right to left page the menu lines up with the other edge of the button.',
          '`:focus` and not `:focus-visible`: in a menu the marked item must always be visible, also after a click with the mouse.'
        ] },
      { label: 'MenuButton.test.jsx: open or closed, and where is the focus?', lang: 'jsx',
        code: `// MenuButton.test.jsx: every test asks two things: is it open, and who has the focus?
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, expect, test } from 'vitest';
import { Shelf } from './Shelf';

beforeAll(() => {                                  // jsdom has no popovers, but it hides them
  HTMLElement.prototype.showPopover = function () { this.style.display = 'block'; };
});

const setup = () => { render(<Shelf />); return userEvent.setup(); };
const button = name => screen.getByRole('button', { name: \`Actions for \${name}\` });
const focused = () => document.activeElement.textContent;
const isOpen = () => screen.queryByRole('menu') !== null;

test('a click opens it on the first item, the arrows go round', async () => {
  const user = setup();
  await user.click(button('Blue bowl'));
  expect(button('Blue bowl').getAttribute('aria-expanded')).toBe('true');
  expect(focused()).toBe('Print label');
  await user.keyboard('{ArrowUp}');
  expect(focused()).toBe('Throw away');
  await user.keyboard('{ArrowDown}{ArrowDown}');
  expect(focused()).toBe('Move to kiln');
});

test('up arrow on the button starts at the end, letters jump', async () => {
  const user = setup();
  await user.tab();
  await user.keyboard('{ArrowUp}');
  expect(focused()).toBe('Throw away');
  await user.keyboard('r');
  expect(focused()).toBe('Rename');
  await user.keyboard('r');
  expect(focused()).toBe('Reserve glaze');
});

test('Escape and Enter come back to the button', async () => {
  const user = setup();
  await user.click(button('Tall vase'));
  await user.keyboard('{Escape}');
  expect(isOpen()).toBe(false);
  expect(document.activeElement).toBe(button('Tall vase'));
  await user.keyboard('{Enter}{Enter}');          // open, then Print label
  expect(screen.getByRole('status').textContent).toBe('Label for Tall vase printed');
  expect(document.activeElement).toBe(button('Tall vase'));
});

test('Tab closes it and goes on to the next pot', async () => {
  const user = setup();
  await user.click(button('Blue bowl'));
  await user.tab();
  expect(isOpen()).toBe(false);
  expect(document.activeElement).toBe(button('Tall vase'));
});

test('a press on another menu button changes the menu', async () => {
  const user = setup();
  await user.click(button('Blue bowl'));
  await user.click(button('Egg cup'));
  expect(screen.getAllByRole('menu')).toHaveLength(1);
  expect(button('Egg cup').getAttribute('aria-expanded')).toBe('true');
});

test('a locked item can be found but does nothing', async () => {
  const user = setup();
  await user.click(button('Blue bowl'));
  await user.click(screen.getByRole('menuitem', { name: 'Reserve glaze' }));
  expect(isOpen()).toBe(true);
  expect(screen.getByRole('status').textContent).toBe('');
});

test('after throwing a pot away the focus is not lost', async () => {
  const user = setup();
  await user.click(button('Egg cup'));
  await user.keyboard('{End}{Enter}');
  expect(screen.queryByRole('button', { name: 'Actions for Egg cup' })).toBe(null);
  expect(focused()).toBe('Waiting for the kiln');
});`,
        notes: [
          'These seven tests passed with Vitest 5.1.2, React 19.3.1 and jsdom 31.3.0. The small `showPopover` at the top stands in for the real one: jsdom knows that a closed popover is hidden, but cannot open it.',
          'The fourth test is the one that most menus fail: Tab from inside the menu must land on the next pot.',
          '`user.click` sends the whole chain of events, `pointerdown` included. With a bare `fireEvent.click` the special case of the button would never be tested.'
        ] }
    ],
    demos: [
      {
        title: 'The shelf, for your keyboard',
        intro: 'The same menu in plain JavaScript. Open it with Enter, Down or Up. Try the arrows, Home, End, the letter r, Escape and Tab. The line below shows where the focus is.',
        markup: `<div class="demo-controls"><label class="mn-check"><input type="checkbox" class="mn-back" checked> bring the focus back when the menu closes</label><button type="button" class="mn-reset">All pots back</button></div>
          <div class="demo-stage mn-stage"><h4 class="mn-head" tabindex="-1">Waiting for the kiln</h4><ul class="mn-shelf"></ul></div><p class="demo-readout mn-read" aria-live="polite"></p>`,
        css: '.mn-check{flex-direction:row!important;align-items:center;gap:6px!important}.mn-stage{min-height:22rem}.mn-head{margin:0 0 8px}.mn-shelf{list-style:none;margin:0;padding:0}.mn-shelf li{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin:0;padding:6px 0}.mn-shelf li>span{min-width:6rem}.mn-wrap{position:relative}.mn-wrap>button{min-height:40px;padding:6px 12px;font:inherit}.mn-menu{position:absolute;z-index:3;inset-inline-start:0;top:calc(100% + 4px);min-width:13rem;padding:4px;border:1px solid #4a5368;border-radius:8px;background:#1a1f2b}.mn-menu button{display:block;width:100%;min-height:38px;padding:6px 10px;border:0;border-radius:4px;background:none;color:inherit;font:inherit;text-align:start;cursor:pointer}.mn-menu button:focus{background:#2b3f7a;color:#fff;outline:2px solid #7c9cff}.mn-menu [aria-disabled="true"]{opacity:.6}:root[data-theme="light"] .mn-menu{background:#fff;border-color:#c3cad8}:root[data-theme="light"] .mn-menu button:focus{background:#2b4fc7;outline-color:#2b4fc7}',
        js(root, G) {
          const $ = s => root.querySelector(s), uid = 'mn' + Math.random().toString(36).slice(2, 7);
          let pots, open = null, news = '';
          const say = () => { const a = document.activeElement; const where = !a || a === document.body ? 'nowhere (the body)' : root.contains(a) ? a.textContent.trim() || 'a control of the demo' : 'outside the demo'; G.put($('.mn-read'), (open ? 'Open. ' : 'Closed. ') + 'Focus: ' + where + '.' + (news ? ' ' + news : '')); };
          const later = () => setTimeout(say, 0);
          function close(back) { if (!open) return; const o = open; open = null; if (back && $('.mn-back').checked) o.btn.focus(); o.btn.setAttribute('aria-expanded', 'false'); o.btn.removeAttribute('aria-controls'); o.menu.remove(); later(); }
          function show(btn, pot, at) {
            close(false); news = '';
            const items = [['Print label', () => { news = 'Label for ' + pot + ' printed.'; }], ['Move to kiln', () => { news = pot + ' moved to the kiln.'; }], ['Rename', () => { news = 'Here a dialog would ask for the new name.'; }], ['Reserve glaze', null], ['Throw away', () => { news = pot + ' thrown away.'; if ($('.mn-back').checked) $('.mn-head').focus(); pots = pots.filter(p => p !== pot); draw(); }]];
            const menu = G.el('div', { class: 'mn-menu', role: 'menu', id: uid + 'm', 'aria-labelledby': btn.id }, items.map(([label, act]) => G.el('button', { type: 'button', role: 'menuitem', tabindex: '-1', 'aria-disabled': act ? null : 'true', onclick: () => { if (!act) return; close(true); act(); say(); } }, label)));
            menu.addEventListener('keydown', key);
            btn.parentNode.appendChild(menu); btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-controls', uid + 'm');
            open = { btn, menu }; menu.children[at === 'last' ? items.length - 1 : 0].focus(); say();
          }
          function key(e) {
            if (e.altKey || e.ctrlKey || e.metaKey) return;
            if (e.key === 'Tab') { close(true); return; }
            const list = [...open.menu.children], at = list.indexOf(document.activeElement); let next = null;
            if (e.key === 'ArrowDown') next = (at + 1) % list.length; else if (e.key === 'ArrowUp') next = (at - 1 + list.length) % list.length; else if (e.key === 'Home') next = 0; else if (e.key === 'End') next = list.length - 1;
            else if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
            else if (e.key.length === 1 && e.key !== ' ') for (let k = 1; k <= list.length && next === null; k++) if (list[(at + k) % list.length].textContent.toLowerCase().startsWith(e.key.toLowerCase())) next = (at + k) % list.length;
            if (next === null) return;
            e.preventDefault(); list[next].focus(); say();
          }
          function draw() {
            G.put($('.mn-shelf'), pots.map((pot, i) => { const btn = G.el('button', { type: 'button', id: uid + 'b' + i, 'aria-haspopup': 'menu', 'aria-expanded': 'false', onclick: () => open && open.btn === btn ? close(true) : show(btn, pot, 'first'), onkeydown: e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); show(btn, pot, e.key === 'ArrowUp' ? 'last' : 'first'); } } }, 'Actions for ' + pot); return G.el('li', {}, G.el('span', {}, pot), G.el('div', { class: 'mn-wrap' }, btn)); }));
            if (!pots.length) $('.mn-shelf').appendChild(G.el('li', {}, 'The shelf is empty.'));
          }
          document.addEventListener('pointerdown', e => { if (open && !open.menu.contains(e.target) && !open.btn.contains(e.target)) close(false); });
          root.addEventListener('focusin', later); root.addEventListener('focusout', later);
          const reset = () => { close(false); news = ''; pots = ['Blue bowl', 'Tall vase', 'Egg cup']; draw(); say(); };
          $('.mn-reset').addEventListener('click', reset); reset();
        },
        read: 'Untick the box, open a menu and press Escape: the item with the focus is removed, and the line says "nowhere (the body)". With the tick, Escape brings you back to the button, and "Throw away" takes you to the heading, because the button is gone.'
      },
      {
        title: 'Which list cuts the menu off?',
        intro: 'The dashed box is a list with `overflow: hidden`. Choose how the menu is shown and open it.',
        markup: `<div class="demo-controls"><label>The menu is <select class="cl-how"><option value="abs">position: absolute</option><option value="z">position: absolute, z-index: 9999</option><option value="pop">a popover in the top layer</option></select></label></div>
          <div class="demo-stage cl-stage"><div class="cl-list"><button type="button" class="cl-go" aria-expanded="false">Commands for Egg cup</button><div class="cl-menu"></div></div></div><p class="demo-readout cl-read" aria-live="polite">The menu is closed.</p>`,
        css: '.cl-stage{min-height:17rem}.cl-list{position:relative;overflow:hidden;height:7.5rem;padding:10px;border:2px dashed #8791a7;border-radius:12px}.cl-go{min-height:40px;padding:6px 12px;font:inherit}.cl-menu{position:absolute;margin:0;top:58px;left:10px;width:12rem;padding:4px;border:1px solid #4a5368;border-radius:8px;background:#1a1f2b;color:inherit}.cl-menu[hidden]{display:none}.cl-menu p{margin:0;padding:6px 10px}:root[data-theme="light"] .cl-menu{background:#fff;border-color:#c3cad8}',
        js(root, G) {
          const $ = s => root.querySelector(s), menu = $('.cl-menu'), go = $('.cl-go'), can = typeof menu.showPopover === 'function';
          let open = false;
          G.put(menu, ['Print label', 'Move to kiln', 'Rename', 'Reserve glaze', 'Throw away'].map(s => G.el('p', {}, s)));
          function close() { if (menu.hasAttribute('popover')) { if (can && open) menu.hidePopover(); menu.removeAttribute('popover'); } menu.hidden = true; menu.style.cssText = ''; open = false; go.setAttribute('aria-expanded', 'false'); G.put($('.cl-read'), 'The menu is closed.'); }
          function show() {
            const how = $('.cl-how').value;
            menu.hidden = false; open = true; go.setAttribute('aria-expanded', 'true');
            if (how === 'z') menu.style.zIndex = '9999';
            if (how === 'pop') {
              if (!can) { G.put($('.cl-read'), 'This browser has no popovers.'); return; }
              const r = go.getBoundingClientRect();
              menu.setAttribute('popover', 'manual'); menu.style.inset = 'auto'; menu.style.top = (r.bottom + window.scrollY + 4) + 'px'; menu.style.left = (r.left + window.scrollX) + 'px'; menu.showPopover();
            }
            const edge = $('.cl-list').getBoundingClientRect().bottom;
            const seen = how === 'pop' ? 5 : [...menu.children].filter(p => p.getBoundingClientRect().bottom <= edge).length;
            G.put($('.cl-read'), 'Open. You can read ' + seen + ' of 5 commands' + (seen < 5 ? '. The rest is cut off at the dashed line.' : '.'));
          }
          go.addEventListener('click', () => open ? close() : show());
          $('.cl-how').addEventListener('change', close);
          close();
        },
        read: 'The first two choices look the same: a high `z-index` changes the order of layers, and clipping is not about layers. Only the popover leaves the dashed box. This small demo has no keyboard support inside the menu; the one above has it.'
      }
    ],
    mistakes: [
      { wrong: 'The menu opens and the focus stays on the button.', right: 'Then the arrows scroll the page. Move the focus to the first item in a layout effect.' },
      { wrong: 'On close I only set the state to false.', right: 'The item with the focus disappears and the focus falls to the body. Move it to the button first.' },
      { wrong: 'My listener closes on every press outside the menu.', right: 'The button is outside the menu, too. It closes on the press and opens on the click. Leave the button out.' },
      { wrong: 'After a press outside I put the focus back on the button.', right: 'You take it away from the field that the person has just pressed. Only close.' },
      { wrong: 'Tab moves from item to item.', right: 'In a menu the arrows do that. Tab closes the menu and leaves.' },
      { wrong: 'The navigation of our website is a `role="menu"`.', right: 'Links are not commands. Use a button with `aria-expanded` and a list of links.' },
      { wrong: 'It is cut off, so I raise the `z-index`.', right: 'Clipping ignores `z-index`. Use a popover in the top layer, or a portal.' }
    ],
    say: [
      'First I ask what the rows are. These are commands, so I build the menu button pattern. For links I would use a disclosure, and for a value a select.',
      'The button has aria-haspopup and aria-expanded. The popup has role menu, and the items are buttons with role menuitem and tabindex minus one. When it opens, a layout effect moves the focus to the first item, or to the last if somebody pressed the up arrow.',
      'Arrows move and wrap, Home and End jump, letters jump to a name. Escape and choosing an item bring the focus back to the button. Tab closes and goes on from the button. A press outside only closes, because the focus belongs to the new place. My listener ignores the button, or the menu would close and open again.',
      'To avoid clipping I put the menu into the top layer with the popover attribute and place it with anchor positioning. And I test the focus after every way of closing.'
    ],
    follow: [
      ['How would you add a submenu?', 'The item gets `aria-haspopup="menu"` and its own `aria-expanded`. Right arrow opens the submenu and moves into its first item, Left arrow or Escape goes back to the parent item. In a right to left page the two arrows change places. I would first ask whether the menu can be shorter, because submenus are hard to hit with a mouse and slow with a screen reader.'],
      ['Should hovering open the menu?', 'No. A finger cannot hover, and a mouse passes over buttons by accident. Opening on a click works for everybody. Inside an open menu, desktop programs let the marked item follow the mouse. If design wants that, I move the focus on `pointermove`, so that there is still only one marked item.'],
      ['How do menu items with a tick work, such as "Show fired pots"?', 'They have `role="menuitemcheckbox"` and `aria-checked`. For one choice out of several there is `menuitemradio`. The pattern allows Space to change the tick without closing the menu, which is handy when people set several of them.'],
      ['Why not keep the active item in the React state?', 'I would need it if the focus stayed on the menu and I pointed with `aria-activedescendant`, which the pattern also allows. With real focus on the items, the browser holds this information, sends the right events and scrolls the item into view. A copy in the state would cause renders and could be wrong.'],
      ['What if there are 200 pots with a menu each?', 'Our component renders the menu only while it is open, and adds the listener only then, so 200 closed menus are 200 buttons. That is fine. If the page still is slow, I would use one shared menu for the list and tell it which pot was pressed.']
    ],
    quiz: [
      ['The focus is on "Throw away", the last item, and somebody presses Down. Where does it go?', 'To "Print label", the first item, because the arrows wrap.'],
      ['The menu of the blue bowl is open. Somebody clicks into the search field of the page. What happens to the focus?', 'It goes into the search field. The menu only closes and does not pull the focus back.'],
      ['One click on the button closes the menu, and it is open again at once. What is wrong?', 'The listener on the document treats the button as outside. It closes on `pointerdown`, and the click opens again.'],
      ['Why does `run` return the focus before it calls `onSelect`?', 'So that an action that opens a dialog finds the button as the place to come back to, and not an item that is about to disappear.'],
      ['The focus is on "Rename" and somebody presses r twice. Where does it end?', 'On "Rename" again: the first press goes to "Reserve glaze", the second one goes round.'],
      ['Which key press needs no code of yours, and why?', 'Enter and Space on an item. The items are buttons, and a button turns both into a click.'],
      ['The menu is cut off at the edge of a card. Does `z-index: 9999` help?', 'No. The card clips it. The menu must leave the card, by way of the top layer or a portal.']
    ],
    takeaways: [
      'First ask whether the rows are commands, links or values. Only commands make a menu.',
      'Opening moves the focus into the menu; the arrows, Home, End and letters move it there.',
      'Decide for each way of closing where the focus goes.',
      'Move the focus before you remove the element that has it.',
      'The listener for a press outside must leave the button alone.',
      'After a press outside, close and do not touch the focus.',
      'The popover attribute lifts the menu above every clipping parent.',
      'With real focus on the items you need no state for the active one.'
    ],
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
      good: [
        'Button with `aria-haspopup="menu"` and `aria-expanded`; `role="menu"` with `menuitem` buttons (`tabIndex={-1}`); focus in on open, back to the button on Escape and choice, Tab goes on.',
        'Press outside closes without moving the focus and ignores the button; popover in the top layer against clipping; links are a disclosure, not a menu.'
      ],
      code: { lang: 'jsx', tags: ['react', 'accessibility', 'focus'], src: "useLayoutEffect(() => {\n  if (!open) return;\n  menu.current.showPopover({ source: button.current });\n  rows().at(open === 'last' ? -1 : 0).focus();\n}, [open]);\n\nfunction closeToButton() {\n  button.current.focus();   // first the focus, then the removal\n  setOpen(false);\n}" }
    }
  });
})();
