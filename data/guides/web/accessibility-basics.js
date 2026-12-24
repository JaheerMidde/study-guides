(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the result card, the dialog, and what the screen reader says.
  const fr = (card, dlg, say, key) => `${T(122, 20, 'result card', 'd-dim d-mid')}${T(360, 20, 'dialog', 'd-dim d-mid')}${T(598, 20, 'screen reader says', 'd-dim d-mid')}
    ${B(12, 32, 220, 130, card[0], ...card[1])}${B(250, 32, 220, 130, dlg[0], ...dlg[1])}${B(488, 32, 220, 130, 'f-purple', ...say)}${T(360, 190, key, 'd-warn d-mid')}`;

  registerGuide('accessibility-basics', {
    schema: 2,
    id: 'accessibility-basics', track: 'web', order: 4, level: 'Easy',
    title: 'Accessibility: pages everyone can use',
    concepts: ['accessibility', 'keyboard', 'dialog', 'aria'],
    verified: '2026-12-24',
    goal: 'A public library puts its catalogue online. One reader can find a book and cannot reserve it, because she does not use a mouse. Another reader, who is blind, hears "button" and has no idea which button it is. By the end of this guide you will know why this happens, how to build the page so that both can use it, and how to test your own pages.',
    question: ['Accessibility: pages everyone can use.'],
    ask: [
      'Who is helped by an accessible page, and **where do you start**?',
      'How do you make everything work with a **keyboard** only, and keep the focus visible?',
      'What does a **screen reader** need: names, text alternatives, headings and landmarks?',
      'When does **ARIA** help, when does it harm, and how do you **test**?'
    ],
    plain: 'People use web pages in very different ways. How do you build a page that still works when somebody cannot see it, cannot use a mouse, or cannot read pale text?',
    expects: [
      'That you reach for **native HTML elements** before you write any ARIA.',
      'That you can walk through a whole task with the **keyboard**, and never remove the focus outline without a replacement.',
      'That you know the **contrast** numbers: 4.5:1 for normal text, 3:1 for large text and for parts of controls.',
      'That you know a change on the screen is **silent** for a screen reader unless you announce it.',
      'That you say honestly what an **automatic tool** cannot find.'
    ],
    words: [
      ['Accessibility', 'Building things so that people with different abilities can use them on their own. Often shortened to "a11y": 11 letters stand between the a and the y.'],
      ['Screen reader', 'A program that reads the page aloud or sends it to a Braille display. Examples are NVDA, VoiceOver and TalkBack.'],
      ['WCAG', 'The Web Content Accessibility Guidelines, published by the W3C. Version 2.2 is used in this guide.'],
      ['Level AA', 'WCAG has three levels: A, AA and AAA. "AA" means that all A and AA rules are met. It is the usual target.'],
      ['Semantic element', 'An HTML element whose name says what the thing is, such as `<button>`, `<nav>` or `<h2>`.'],
      ['Accessibility tree', 'A second version of the page that the browser builds for screen readers and other tools. It holds roles, names and states.'],
      ['Role', 'What kind of thing an element is: button, link, heading, dialog and so on.'],
      ['Accessible name', 'The words by which a tool calls an element, for example "Search".'],
      ['Focus', 'The element that receives what you type. Only one element has it at a time.'],
      ['Tab order', 'The order in which focus moves when you press the Tab key.'],
      ['Landmark', 'A large area of a page with a known purpose, such as navigation or main content.'],
      ['ARIA', 'Extra HTML attributes, such as `role` and `aria-label`, that change what goes into the accessibility tree.'],
      ['Live region', 'A part of the page whose changes a screen reader announces, although the focus is somewhere else.'],
      ['Contrast ratio', 'A number from 1:1 (same colour) to 21:1 (black on white) for how much two colours differ in lightness.']
    ],
    prereqs: [['html-basics', 'elements, headings, links and images'], ['html-forms', 'inputs and labels'], ['dom-events', 'how a click or key press reaches your code']],
    analogy: {
      title: 'the library building',
      paras: [
        'Think of the library building. It has a ramp next to the steps, signs that say what each shelf holds, and a counter where somebody tells you that your book has arrived. A person in a wheelchair uses the ramp, and so does a parent with a pram.',
        'A web page needs the same three things. There must be a way in without the mouse, which is the keyboard. There must be signs that can be heard as well as seen, which are names, headings and landmarks. And somebody must **say** when something has changed, which is a live region. Painting a sign that looks like a door does not make a door. In the same way, a `<div>` that looks like a button is not a button.'
      ]
    },
    figures: [
      {
        id: 'tree', viewBox: '0 0 720 260', title: 'Two buttons that look the same',
        desc: 'At the top, a div with the class btn and the text Reserve. The browser gives a screen reader only plain text: no role, and the Tab key does not stop there. At the bottom, a real button element with the text Reserve. The screen reader gets the role button and the name Reserve, and the Tab key stops there.',
        caption: 'Both can be painted to look identical. Only the real `<button>` tells the browser **what it is**.',
        svg: `${T(160, 22, 'what you write', 'd-dim d-mid')}${T(536, 22, 'what the browser passes on', 'd-dim d-mid')}
          ${B(12, 36, 296, 90, 'f-red', ['&lt;div class="btn"&gt;', M], ['Reserve', M], ['&lt;/div&gt;', M])}${A('M312 81 H358', '-bad')}${B(364, 36, 344, 90, 'f-red', ['plain text "Reserve"', 'd-bold'], ['no role', S], ['Tab does not stop here', 'd-bad d-small'])}
          ${B(12, 150, 296, 90, 'f-green', ['&lt;button type="button"&gt;', M], ['Reserve', M], ['&lt;/button&gt;', M])}${A('M312 195 H358', '-good')}${B(364, 150, 344, 90, 'f-green', ['role: button', 'd-bold'], ['name: "Reserve"', S], ['Tab stops here, Enter works', 'd-good d-small'])}`
      },
      {
        id: 'names', viewBox: '0 0 720 300', title: 'Where a name comes from',
        desc: 'Four examples. A button with the text Reserve takes its name from the text inside. An input takes the name Title or author from its label element. A search button that holds only a picture of a magnifying glass takes the name Search from aria-label. An image of a badge takes the name Large print from its alt attribute.',
        caption: 'Every control and every meaningful picture needs **words**. Prefer words that people can see; `aria-label` is for a control that shows none.',
        svg: `${T(160, 22, 'HTML', 'd-dim d-mid')}${T(470, 22, 'name comes from', 'd-dim d-mid')}${T(640, 22, 'name', 'd-dim d-mid')}
          ${[['&lt;button&gt;Reserve&lt;/button&gt;', 'the text inside', 'Reserve', 'f-green'], ['&lt;label for="q"&gt;…', 'the &lt;label&gt;', 'Title or author', 'f-green'], ['&lt;button aria-label="Search"&gt;', 'aria-label', 'Search', 'f-yellow'], ['&lt;img alt="Large print"&gt;', 'the alt text', 'Large print', 'f-green']].map(([a, b, c, k], i) => `${B(12, 34 + i * 66, 320, 50, 'f-grey', [a, M])}${A(`M336 ${59 + i * 66} H368`)}${B(374, 34 + i * 66, 180, 50, k, b)}${A(`M558 ${59 + i * 66} H572`)}${B(576, 34 + i * 66, 132, 50, 'f-blue', [c, 'd-bold d-small'])}`).join('')}`
      },
      {
        id: 'map', viewBox: '0 0 720 330', title: 'The map that a screen reader can use',
        desc: 'On the left is the catalogue page: a header with a navigation of 14 links, a main area with the search form, a level 1 heading Results for harbour and six level 2 headings, one for each book, and a footer. On the right is what a screen reader can list: the landmarks banner, navigation, main, search and contentinfo, and the headings, one of level 1 and six of level 2.',
        caption: 'The same HTML draws the page and gives a **table of contents** for people who cannot glance at it.',
        svg: `<rect class="f-none" x="12" y="12" width="360" height="306" rx="8"/>${B(24, 24, 336, 46, 'f-blue', ['&lt;header&gt; with &lt;nav&gt;: 14 links', M])}
          <rect class="f-green" x="24" y="80" width="336" height="186" rx="8"/>${T(36, 104, '&lt;main&gt;', M)}${T(36, 130, 'search form', 'd-dim')}${T(36, 156, 'h1  Results for "harbour"', 'd-bold')}${[1, 2, 3].map(i => T(56, 156 + i * 24, ['h2  Harbour Lights', 'h2  The Old Harbour', 'h2  Harbour Birds'][i - 1])).join('')}${T(56, 254, '… 3 more h2', 'd-dim')}
          ${B(24, 276, 336, 34, 'f-grey', ['&lt;footer&gt;', M])}
          ${T(550, 40, 'landmarks', 'd-title d-mid')}${[['banner', 'from header'], ['navigation', 'from nav'], ['main', 'from main'], ['search', 'role="search"'], ['contentinfo', 'from footer']].map(([a, b], i) => `${T(440, 68 + i * 24, a, M)}${T(580, 68 + i * 24, b, 'd-dim')}`).join('')}
          ${L('M400 184 H708')}${T(550, 216, 'headings', 'd-title d-mid')}${T(440, 248, 'level 1: 1', M)}${T(440, 276, 'level 2: 6', M)}`
      },
      {
        id: 'tabs', viewBox: '0 0 720 230', title: 'How far is the first Reserve button?',
        desc: 'Two rows of key presses. Without a skip link: 14 presses of Tab for the header links, then the search field, the search button, the title link of the first book, and on press number 18 the Reserve button. With a skip link: Tab to the skip link, Enter, then four more presses of Tab for the search field, the search button, the title link and the Reserve button, which is 5 presses of Tab and one Enter.',
        caption: 'A skip link turns **18 presses of Tab** into 5 presses of Tab and one Enter.',
        svg: `${T(12, 26, 'without a skip link: 18 × Tab', 'd-bold')}${Array.from({ length: 18 }, (_, i) => B(12 + i * 39, 40, 33, 40, i < 14 ? 'f-grey' : i < 17 ? 'f-blue' : 'f-green', [String(i + 1), 'd-small d-text'])).join('')}
          ${T(281, 100, '14 header links', 'd-dim d-mid')}${T(596, 100, 'field, button, title,', 'd-dim d-mid d-small')}${T(596, 116, 'Reserve', 'd-dim d-mid d-small')}
          ${T(12, 152, 'with a skip link: 5 × Tab and 1 × Enter', 'd-bold')}${[['1 skip', 'f-yellow'], ['Enter', 'f-yellow'], ['2 field', 'f-blue'], ['3 button', 'f-blue'], ['4 title', 'f-blue'], ['5 Reserve', 'f-green']].map(([a, k], i) => `${B(12 + i * 118, 168, 100, 42, k, [a, 'd-text'])}${i < 5 ? A(`M${112 + i * 118} 189 H${128 + i * 118}`) : ''}`).join('')}`
      },
      {
        id: 'contrast', viewBox: '0 0 720 240', title: 'Four colours from the catalogue, measured',
        desc: 'A scale of contrast ratios against white from 1 to 8, with two dashed limits at 3 and at 4.5. The pale border of the search field has 1.60 and fails the limit of 3. The pale grey status text has 2.84 and fails the limit of 4.5. The grey 767676 has 4.54 and passes both. The dark grey 595959 has 7.00 and passes both.',
        caption: 'Text needs to reach the line at **4.5**. A border you need in order to find a control needs the line at **3**.',
        svg: `${L('M60 120 H690')}${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `${L(`M${60 + (n - 1) * 90} 115 V125`)}${T(60 + (n - 1) * 90, 144, String(n), 'd-dim d-mid d-small')}`).join('')}
          ${L('M240 44 V120', ' d-dash')}${L('M375 44 V120', ' d-dash')}${T(240, 22, '3:1', 'd-warn d-mid')}${T(240, 38, 'large text, controls', 'd-dim d-mid d-small')}${T(420, 22, '4.5:1', 'd-warn d-mid')}${T(420, 38, 'normal text', 'd-dim d-mid d-small')}
          ${[[115, 115, '1.60', 'f-red'], [227, 205, '2.84', 'f-red'], [379, 406, '4.54', 'f-green'], [600, 600, '7.00', 'f-green']].map(([x, tx, r, k]) => `<circle class="${k}" cx="${x}" cy="120" r="7"/>${T(tx, 92, r, 'd-bold d-mid')}`).join('')}
          ${T(115, 178, '#cccccc', 'd-mono d-mid d-small')}${T(115, 196, 'field border', 'd-bad d-mid d-small')}${T(247, 178, '#999999', 'd-mono d-mid d-small')}${T(247, 196, 'status text', 'd-bad d-mid d-small')}${T(400, 178, '#767676', 'd-mono d-mid d-small')}${T(400, 196, 'new border', 'd-good d-mid d-small')}${T(600, 178, '#595959', 'd-mono d-mid d-small')}${T(600, 196, 'new status text', 'd-good d-mid d-small')}`
      }
    ],
    steppers: [{
      id: 'reserve', viewBox: '0 0 720 200', title: 'Reserving a book without a mouse',
      desc: 'Seven frames. Focus is on the Reserve button of Harbour Lights. Enter opens a dialog and focus moves to Cancel. Tab moves to the Reserve button inside the dialog. The page behind cannot be reached. Enter closes the dialog. Focus returns to the button on the card, and its text changes to Cancel reservation. A status message announces that the book is reserved.',
      svg: `<g class="step-frame" data-caption="Step 1: Nadia has pressed Tab until the Reserve button of Harbour Lights has the focus. A clear outline shows her where she is. Tomas hears the name, which includes the book.">${fr(['f-yellow', [['Harbour Lights', 'd-bold'], ['[ Reserve ]', M], ['focus is here', 'd-warn d-small']]], ['f-grey', [['closed', 'd-dim']]], [['"Reserve Harbour', 'd-text'], ['Lights, button"', 'd-text']], 'next key: Enter')}</g>
        <g class="step-frame" data-caption="Step 2: Enter opens a dialog with showModal(). The browser moves the focus into the dialog, to the first control, which is Cancel. A screen reader announces the dialog and its title.">${fr(['f-grey', [['behind the dialog', 'd-dim']]], ['f-blue', [['Reserve this book?', 'd-bold'], ['[ Cancel ]', 'd-mono d-warn'], ['[ Reserve ]', M]]], [['"Reserve this book?', 'd-text'], ['dialog,', 'd-text'], ['Cancel, button"', 'd-text']], 'next key: Tab')}</g>
        <g class="step-frame" data-caption="Step 3: Tab moves to the Reserve button of the dialog. The outline moves with it, so Nadia can see which of the two buttons will act.">${fr(['f-grey', [['behind the dialog', 'd-dim']]], ['f-blue', [['Reserve this book?', 'd-bold'], ['[ Cancel ]', M], ['[ Reserve ]', 'd-mono d-warn']]], [['"Reserve, button"', 'd-text']], 'next key: Tab again, to see what happens')}</g>
        <g class="step-frame" data-caption="Step 4: more presses of Tab never reach the page behind the dialog, because the browser has made it inert. Escape would close the dialog without reserving.">${fr(['f-grey', [['inert', 'd-bold'], ['Tab cannot', S], ['come here', S]]], ['f-blue', [['Reserve this book?', 'd-bold'], ['[ Cancel ]', M], ['[ Reserve ]', 'd-mono d-warn']]], [['nothing from', 'd-dim'], ['the page behind', 'd-dim']], 'next key: Enter')}</g>
        <g class="step-frame" data-caption="Step 5: Enter presses Reserve. The form has method=dialog, so the dialog closes and hands the value ok to the code.">${fr(['f-grey', [['coming back', 'd-dim']]], ['f-green', [['closing', 'd-bold'], ['value: "ok"', M]]], [['…', 'd-dim']], 'the code now saves the reservation')}</g>
        <g class="step-frame" data-caption="Step 6: the browser puts the focus back on the button that opened the dialog. A screen reader names it, and the code changes its text to Cancel reservation. The button stays in the page, so the focus stays on it.">${fr(['f-yellow', [['Harbour Lights', 'd-bold'], ['[ Cancel reservation ]', M], ['focus is back', 'd-warn d-small']]], ['f-grey', [['closed', 'd-dim']]], [['"Reserve Harbour', 'd-text'], ['Lights, button"', 'd-text'], ['or already the', 'd-dim d-small'], ['new name', 'd-dim d-small']], 'Nadia does not have to start again')}</g>
        <g class="step-frame" data-caption="Step 7: the code writes a message into an element with role=status, which was on the page from the start. A screen reader reads it, and the focus does not move.">${fr(['f-green', [['Harbour Lights', 'd-bold'], ['[ Cancel reservation ]', M], ['"Harbour Lights reserved."', 'd-good d-small']]], ['f-grey', [['closed', 'd-dim']]], [['"Harbour Lights', 'd-text'], ['reserved."', 'd-text']], 'seen and heard, without moving')}</g>`
    }],
    bigPicture: [
      'You write HTML. The browser draws it on the screen and **also** builds the accessibility tree from it. A screen reader reads that tree and not your pixels.',
      { figure: 'tree' },
      'So most accessibility work is not extra work at the end. It is choosing the right element at the start. The rest of this guide follows two readers of the library: **Nadia**, who has a hand injury and uses only the keyboard, and **Tomas**, who is blind and uses a screen reader together with a keyboard.'
    ],
    stepsIntro: ['Both readers want one thing: search for `harbour`, pick the book **Harbour Lights**, and reserve it. The page shows 6 results. The first version looked fine to its builder, and neither reader could finish. We repair it in seven steps.'],
    steps: [
      {
        title: 'choose the real element',
        body: [
          'In the first version, Reserve was a `<div>` with a click handler. With a mouse it worked. With a keyboard it did not exist: the Tab key walks past a `<div>`, so Nadia could never reach it. Tomas heard the word "Reserve" as ordinary text, with no hint that it could be pressed.',
          'A `<button>` brings all of this for free. It can receive focus. Enter and Space press it. It tells the browser that its role is button.',
          'A simple rule: if it **goes somewhere**, use a link: `<a href="…">`. If it **does something**, use a `<button>`. For typing and choosing, use `<input>`, `<select>` and `<textarea>`.',
          { table: { title: 'What you need, and the element that already does it', head: ['You need', 'Use', 'You get without any script'], rows: [['An action', '`<button>`', 'focus, Enter, Space, role button'], ['A way to another page', '`<a href>`', 'focus, Enter, open in new tab, role link'], ['A text field', '`<input>` with `<label>`', 'name, typing, mobile keyboard'], ['A yes or no', '`<input type="checkbox">`', 'Space, checked state'], ['A window on top', '`<dialog>` with `showModal()`', 'focus handling, Escape, inert page']] } },
          'Add `type="button"` to a button that does not send a form. Inside a `<form>`, the default is submit.'
        ]
      },
      {
        title: 'give every control and picture its words',
        body: [
          'The search button showed only a small picture of a magnifying glass. Tomas heard "button". The element had a role and no **accessible name**.',
          { figure: 'names' },
          'The best name is text that everybody can see, such as the word on a button or a `<label>` next to a field. People who speak commands need it too: "click Search" works only if the name contains the visible word. When there is no visible text, `aria-label="Search"` gives the button a name.',
          'A `placeholder` is not a label. It vanishes as soon as you type, and it is usually pale. The library field now has `<label for="q">Title or author</label>`.',
          'Six real Reserve buttons bring a new problem. In a list of all buttons, Tomas would hear "Reserve" six times. So each button now holds the book title as well, in a part that is hidden from the eye and not from the screen reader. The visible word stays at the start of the name: "Reserve Harbour Lights".',
          'Pictures need a **text alternative** in the `alt` attribute. Ask what it is for. A small badge that says the book is in large print carries information, so it gets `alt="Large print"`. The cover sits right next to the title, so it adds nothing. It gets `alt=""`, and the screen reader skips it. Leaving `alt` out is different: then the reader may read the file name aloud.'
        ]
      },
      {
        title: 'build a map with headings and landmarks',
        body: [
          'A sighted person looks at a page and sees at once where the results are. Tomas cannot glance. Instead his screen reader offers jumps: to the next heading, or to a landmark. In NVDA, for example, the H key jumps to the next heading and the D key to the next landmark.',
          { figure: 'map' },
          'These jumps work only if the HTML says what things are. Text that is merely big and bold is not a heading. Use `<h1>` for the subject of the page and `<h2>` for the parts below it. Choose the level by the **structure**, and set the size with CSS. Try not to skip levels, for example from `<h2>` to `<h4>`. The W3C gives this as advice to keep the outline clear.',
          'Landmarks come from elements: `<header>` (at the top level of the page) becomes banner, `<nav>` navigation, `<main>` main, and `<footer>` contentinfo. Use one `<main>`. Name a second `<nav>`, for example `aria-label="Account"`, so that the two can be told apart.',
          'Two more things finish the map. Every page needs a `<title>` that says what it is, such as "Results for harbour, City Library". And `<html lang="en">` tells the screen reader which language, and so which voice, to use.'
        ]
      },
      {
        title: 'make the keyboard enough',
        body: [
          'Put the mouse away and try the task. These are the keys: Tab moves forward, Shift and Tab move back, Enter follows a link or presses a button, Space presses a button or ticks a box, arrow keys move inside a group of radio buttons or a list, and Escape closes a dialog.',
          'The first thing Nadia lost was the **focus outline**. A style sheet contained `outline: none`, because somebody did not like the ring that appeared after a mouse click. Without it she could not tell where she was. Style `:focus-visible` instead. The browser applies it when the user needs to see the focus, typically with a keyboard and not after a mouse click on a button.',
          'Focus must also follow the **order of the page**. It follows the HTML. If CSS moves things around, the outline jumps. Use `tabindex="0"` only to add something to the order, `tabindex="-1"` to let script focus it, and no positive numbers, which take over the order for the whole page.',
          'The library header has 14 links. Nadia had to press Tab 18 times to reach the first Reserve button, on every search. A **skip link** as the first item of the page jumps over the header.',
          { figure: 'tabs' },
          'The skip link may stay out of sight until it has the focus. It helps sighted keyboard users in particular, since most browsers give them no key for landmarks. WCAG asks for some way past repeated blocks, and that a sticky header never hides the focused element completely.',
          'Reserving opens a small "are you sure?" window. A native `<dialog>`, opened with `showModal()`, handles the focus, Escape and the page behind it.',
          { stepper: 'reserve' }
        ]
      },
      {
        title: 'respect the eyes: contrast, colour and motion',
        body: [
          'The status "On loan until 8 January" was light grey, `#999999`, on white. On a phone in the sun it almost disappeared. WCAG measures this with the **contrast ratio**. At level AA, normal text needs at least **4.5:1**. Large text needs at least **3:1**. Large means from 18 point (24 CSS pixels), or from 14 point bold (about 18.7 pixels).',
          'The same 3:1 applies to what you need to see in order to use a control, such as the border that shows where a text field is, the tick in a checkbox, or your own focus outline. It is measured against the colour next to it. Controls that are switched off are exempt.',
          { figure: 'contrast' },
          'Do not round up: `#777777` on white gives 4.47:1, very close, and it does not pass 4.5:1. And never let **colour alone** carry a message. "Fields in red are wrong" is useless to somebody who cannot tell red from green. Add words or a symbol.',
          'Text must also survive being resized to 200% without losing content or functions.',
          'The result cards slid up when they appeared. Large movement makes some people dizzy or sick. Their operating system has a setting to reduce motion, and CSS can read it with `prefers-reduced-motion`. Separately, anything that starts moving by itself, lasts more than five seconds and sits next to other content needs a way to pause, stop or hide it.'
        ]
      },
      {
        title: 'say out loud what has changed',
        body: [
          'On the library page a script fetches the results without loading a new page. Nadia sees "6 books found". Tomas presses the search button and hears nothing at all. The number changed on the screen, but his screen reader was busy with the button and had no reason to look elsewhere.',
          'A **live region** solves this. Put an empty element with `role="status"` on the page from the beginning. When the results arrive, write the sentence into it. The screen reader reads it when it has a pause, and the focus stays where it is.',
          'The element must already exist before you change its text. A region that is created together with its message is often not announced. For something urgent, such as "Your session ends in one minute", there is `role="alert"`, which interrupts. Use it rarely.',
          'WCAG calls this a **status message** and asks at level AA that a screen reader can present it without moving the focus.'
        ]
      },
      {
        title: 'use ARIA with care',
        body: [
          'ARIA attributes change what goes into the accessibility tree. They change **nothing else**. `role="button"` on a `<div>` makes Tomas hear "button", but the element still cannot receive focus, and Enter still does nothing. You have made a promise and not kept it.',
          'The first rule of using ARIA is therefore: if a native element gives you what you need, use it. The W3C guide to ARIA patterns says it shortly: **"No ARIA is better than Bad ARIA."**',
          { table: { title: 'ARIA that helps and ARIA that harms', head: ['Attribute', 'Good use', 'Harmful use'], rows: [['`aria-label`', 'a name for a button with only an icon', 'on a plain `<div>`, where it is often ignored, or with other words than the visible ones'], ['`aria-expanded`', 'a button that opens and closes a filter panel', 'never updated, so it always says "collapsed"'], ['`aria-hidden="true"`', 'hiding a decorative icon', 'on something that can be focused: the focus lands on "nothing"'], ['`role="status"`', 'announcing "6 books found"', 'on large areas, which are then read out again and again']] } },
          'ARIA is the right tool when HTML has nothing for the job, such as saying that a filter panel is open or a button is pressed.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'How to test in a quarter of an hour' },
      { ordered: ['**Keyboard.** Do the whole task without a mouse. Can you reach everything, see where you are, and get out again?', '**Zoom.** Set the browser to 200%. Is anything cut off or covered?', '**Automatic tool.** Run Lighthouse in Chrome, or the axe browser extension. Fix what it finds.', '**Screen reader.** Close your eyes and search for a book. VoiceOver is on a Mac (Command and F5), NVDA is a free download for Windows.'] },
      'A tool can see that a picture has no `alt`, not whether `alt="image"` says anything. The W3C is direct: tools cannot check everything, and human judgement is required.',
      { callout: { kind: 'tip', paras: ['Testing on a Mac with Safari? By default Tab may skip links. Turn on "Press Tab to highlight each item on a webpage" in the advanced settings of Safari, so that you test the page.'] } }
    ],
    staffIntro: 'A stronger answer adds four points about how a team keeps a page accessible after the first repair.',
    staffPoints: [
      { title: 'Fix the shared parts, not the pages', body: [
        'The library has one button, one dialog and one search field, used on every page. If these are right, hundreds of screens are right. If each page builds its own, each page has its own mistakes.',
        'So put the effort there, and write down how each shared part behaves with a keyboard.'
      ] },
      { title: 'Let the machine guard what it can', body: [
        'A lint rule can reject a clickable `<div>`. An automatic check in the build can fail when a field has no label. These cost little and stop old mistakes from coming back.',
        { callout: { kind: 'staff', paras: ['Be clear with your team that a green check covers only part of the criteria. Keep a short keyboard walk of the most important tasks, such as search and reserve, in the release checklist.'] } }
      ] },
      { title: 'Put it at the start of the work', body: [
        'Contrast is cheap to fix in a colour list and expensive after 40 screens. Focus order and headings are design decisions too.',
        'Ask in the design review where the focus goes and what is announced.'
      ] },
      { title: 'Know the limits of the standard', body: [
        'Passing every rule does not promise that a task is pleasant. The best evidence is watching people who use these tools every day try to reserve a book.'
      ] }
    ],
    walks: [
      { label: 'result.html: a card that both readers can use', lang: 'html',
        code: `<!-- result.html: one book in the list of results -->
<li class="book">
  <img src="covers/harbour-lights.jpg" alt="">
  <h2><a href="/books/harbour-lights">Harbour Lights</a></h2>
  <img src="icons/large-print.svg" alt="Large print">
  <p class="status">On loan until 8 January</p>
  <button type="button" class="reserve" data-title="Harbour Lights">
    Reserve <span class="visually-hidden">Harbour Lights</span>
  </button>
</li>`,
        notes: [
          'The cover has `alt=""` because the title stands next to it. The badge has `alt="Large print"` because it says something that no other text says.',
          'The title is an `<h2>` that holds a link. Tomas can jump from book to book with one key.',
          'The button says "Reserve" to the eye and "Reserve Harbour Lights" to a screen reader. The class `visually-hidden` is defined in the next block. `display: none` would hide the words from both.'
        ] },
      { label: 'catalogue.css: focus, contrast, hidden text and motion', lang: 'css',
        code: `/* catalogue.css */
.visually-hidden {
  position: absolute; width: 1px; height: 1px;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap;
}
.status  { color: #595959; }               /* 7.00:1 on white */
#q       { border: 1px solid #767676; }    /* 4.54:1 on white */
:focus-visible { outline: 3px solid #1a5fb4; outline-offset: 2px; }

.skip       { position: absolute; top: -4rem; }
.skip:focus { top: 0.5rem; }

@media (prefers-reduced-motion: no-preference) {
  .book { animation: rise 300ms ease-out; }
}
@keyframes rise { from { transform: translateY(1rem); } }`,
        notes: [
          '`.visually-hidden` shrinks the text to a tiny clipped box. It is still in the accessibility tree.',
          'The outline colour has 6.28:1 against white, well above the 3:1 that a focus mark needs.',
          'The animation is written **inside** `no-preference`. People who asked for less motion simply never get it, and there is nothing to undo.'
        ] },
      { label: 'page.html: landmarks, skip link and search', lang: 'html',
        code: `<!-- page.html: the frame of the results page -->
<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Results for harbour, City Library</title></head>
<body>
  <a class="skip" href="#main">Skip to main content</a>
  <header><nav aria-label="Main"><!-- 13 links and the logo link --></nav></header>
  <main id="main" tabindex="-1">
    <form role="search" action="/search">
      <label for="q">Title or author</label>
      <input id="q" name="q" type="search">
      <button aria-label="Search"><svg aria-hidden="true"><!-- icon --></svg></button>
    </form>
    <h1>Results for "harbour"</h1>
    <p role="status" id="msg">6 books found</p>
    <ul><!-- six cards --></ul>
  </main>
  <footer>Opening hours and contact</footer>
</body>
</html>`,
        notes: [
          'The skip link is the first thing that can take focus. `tabindex="-1"` on `<main>` makes sure the focus really arrives there.',
          '`role="search"` turns the form into a search landmark. Without script the form loads a new page, whose title tells the reader what happened.',
          'The icon has `aria-hidden="true"` and the button carries the name. The `status` element is in the page from the start, ready for a script that writes into it.'
        ] },
      { label: 'reserve.js: a dialog and a message', lang: 'js',
        code: `// reserve.js: needs <dialog id="ask"> and <p role="status" id="msg">
// <dialog id="ask" aria-labelledby="ask-title">
//   <form method="dialog">
//     <h2 id="ask-title">Reserve this book?</h2>
//     <button value="no">Cancel</button> <button value="ok">Reserve</button>
//   </form>
// </dialog>
const dialog = document.querySelector('#ask');
const msg = document.querySelector('#msg');
let opener;

for (const button of document.querySelectorAll('.reserve')) {
  button.addEventListener('click', () => {
    if (button.dataset.reserved) return; // cancelling is not shown here
    opener = button;
    dialog.returnValue = '';
    dialog.showModal();
  });
}

dialog.addEventListener('close', () => {
  if (dialog.returnValue !== 'ok') return;
  const title = opener.dataset.title;
  opener.dataset.reserved = 'yes';
  opener.textContent = 'Cancel reservation ';
  const hidden = document.createElement('span');
  hidden.className = 'visually-hidden';
  hidden.textContent = title;
  opener.append(hidden);
  msg.textContent = title + ' reserved.';
});`,
        notes: [
          '`showModal()` moves the focus into the dialog, makes the rest of the page inert and lets Escape close it. When the dialog closes, the browser returns the focus.',
          '`returnValue` is emptied first. Closing with Escape does not set a value, so an old `ok` from the last time could otherwise count again.',
          'The button is renamed, not removed or disabled. If the focused element disappears, keyboard users lose their place.',
          'The message goes into the existing `status` element. Saving to the server is left out here; in a real page announce success only after the server has agreed.'
        ] }
    ],
    demos: [
      {
        title: 'Two versions of one result card',
        intro: 'Switch between the two versions. Then click the line "Click here" and press Tab a few times, as Nadia would.',
        markup: `<div class="demo-controls"><label>Version <select class="ax-kind"><option value="div">built from div elements</option><option value="native">built from real elements</option></select></label></div>
          <div class="demo-stage"><p class="ax-start" tabindex="0">Click here, then press Tab.</p><div class="ax-card"></div></div>
          <p class="demo-readout ax-read" aria-live="polite"></p><p class="ax-focus" aria-live="polite"></p>`,
        css: '.ax-card{border:1px dashed #8791a7;padding:10px;border-radius:8px}.ax-card .ax-fake{display:inline-block;border:1px solid #8791a7;border-radius:6px;padding:4px 12px;cursor:pointer}.ax-card a{color:#7c9cff}.ax-card :focus-visible,.ax-start:focus-visible{outline:3px solid #fbbf24;outline-offset:2px}:root[data-theme="light"] .ax-card a{color:#1a5fb4}:root[data-theme="light"] .ax-card :focus-visible,:root[data-theme="light"] .ax-start:focus-visible{outline-color:#a16207}',
        js(root, G) {
          const $ = s => root.querySelector(s), card = $('.ax-card');
          function draw() {
            const native = $('.ax-kind').value === 'native';
            const title = G.el('a', { href: '#', 'data-say': 'Harbour Lights, link', onclick: e => e.preventDefault() }, 'Harbour Lights');
            const press = () => G.put($('.ax-focus'), 'Reserve was pressed.');
            const btn = native
              ? G.el('button', { type: 'button', 'data-say': 'Reserve Harbour Lights, button', 'aria-label': 'Reserve Harbour Lights', onclick: press }, 'Reserve')
              : G.el('div', { class: 'ax-fake', onclick: press }, 'Reserve');
            G.put(card, G.el('p', {}, title), G.el('p', {}, 'On loan until 8 January'), btn);
            const stops = card.querySelectorAll('a[href], button, [tabindex]').length;
            G.put($('.ax-read'), native ? 'Tab stops in this card: ' + stops + ' (the title link and the Reserve button).' : 'Tab stops in this card: ' + stops + ' (only the title link). Reserve can be clicked, but not reached with the keyboard.');
            G.put($('.ax-focus'));
          }
          card.addEventListener('focusin', e => { const say = e.target.getAttribute('data-say'); if (say) G.put($('.ax-focus'), 'Focus moved. A screen reader would say roughly: "' + say + '".'); });
          $('.ax-kind').addEventListener('change', draw);
          draw();
        },
        read: 'In the first version Tab stops once, on the title, and then leaves the card. The mouse can still press Reserve, which is why the mistake is easy to miss. In the second version Tab stops twice, and Enter or Space presses the button. The exact words of a real screen reader differ from one product to another.'
      },
      {
        title: 'Measure the contrast',
        intro: 'The formula is the one from WCAG. Start with the pale status text, then try your own colours.',
        markup: `<div class="demo-controls"><label>Text colour <input type="color" class="ct-fg" value="#999999"></label><label>Background <input type="color" class="ct-bg" value="#ffffff"></label></div>
          <div class="demo-stage"><p class="ct-sample">On loan until 8 January</p></div><p class="demo-readout ct-read" aria-live="polite"></p>`,
        css: '.ct-sample{margin:0;padding:12px;border-radius:8px;font-size:16px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const lum = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
          function draw() {
            const fg = $('.ct-fg').value, bg = $('.ct-bg').value, a = lum(fg), b = lum(bg);
            const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
            $('.ct-sample').style.color = fg; $('.ct-sample').style.background = bg;
            const shown = (Math.floor(ratio * 100) / 100).toFixed(2);
            G.put($('.ct-read'), shown + ':1. Normal text (4.5:1): ' + (ratio >= 4.5 ? 'pass' : 'fail') + '. Large text and parts of controls (3:1): ' + (ratio >= 3 ? 'pass' : 'fail') + '.');
          }
          $('.ct-fg').addEventListener('input', draw); $('.ct-bg').addEventListener('input', draw);
          draw();
        },
        read: 'The start values give 2.84:1, which fails both limits. The number is cut after two places and never rounded up. Try `#767676`, which just passes 4.5:1, and `#777777`, which just misses it.'
      }
    ],
    mistakes: [
      { wrong: 'It is a `<div>` with `onClick`, and it works fine.', right: 'It works for a mouse. Use a `<button>`, which also works with the keyboard and announces itself.' },
      { wrong: 'I added `role="button"`, so it is accessible now.', right: 'ARIA changes only what is announced. Focus and key handling are still missing. The real element has them.' },
      { wrong: 'The focus ring is ugly, so I removed it with `outline: none`.', right: 'Keyboard users then cannot see where they are. Replace it with your own `:focus-visible` style that has at least 3:1.' },
      { wrong: 'Every image needs a description.', right: 'Meaningful images need one. Decorative images need `alt=""`, so that they are skipped.' },
      { wrong: 'The placeholder is the label.', right: 'It disappears on typing and is usually pale. Use a `<label>`.' },
      { wrong: 'The results are visible on screen, so everybody knows that they arrived.', right: 'A screen reader does not watch the screen. Write the news into a status element that already exists.' },
      { wrong: 'Lighthouse shows 100, so we are done.', right: 'A tool finds only part of the problems. Walk through the tasks with a keyboard and a screen reader.' }
    ],
    say: [
      'I start with native HTML, because a real button, link, label or dialog already has the role, the focus and the keys. ARIA comes only when HTML has no element for the job, and I remember that it changes what is announced and not how things behave.',
      'Then I check the things a mouse user never notices. Every control and meaningful image has a name. Headings and landmarks give a map. The whole task works with Tab, Enter, Space and Escape, the focus is always visible, a skip link jumps the header, and focus comes back after a dialog.',
      'For vision I want 4.5 to 1 for normal text and 3 to 1 for large text and parts of controls, never use colour as the only signal, and respect reduced motion. Changes that arrive later go into a live region.',
      'I test with the keyboard, zoom, an automatic tool and a screen reader, and I say openly that the tool finds only part of the problems.'
    ],
    follow: [
      ['Who benefits, apart from blind people?', 'People with low vision who zoom, people with a tremor or an injury who use a keyboard or their voice, deaf people who need captions, and anybody reading a phone in bright sun. Many needs are temporary, like a broken arm.'],
      ['What should happen to focus when a modal dialog opens and closes?', 'On opening, focus moves into the dialog, usually to the first control or the least destructive one. While it is open, the page behind cannot be reached. Escape closes it. On closing, focus returns to the control that opened it. `<dialog>` with `showModal()` does this. If the opener no longer exists, I move focus to a sensible nearby place myself.'],
      ['When would you use `aria-label`, and when not?', 'I use it for a control that has no visible text, such as an icon button. If there is visible text, I prefer that, or a `<label>`, because what is seen and what is heard then match, which voice users need. I avoid it on a plain `<div>` or `<span>`, where browsers and screen readers often ignore it.'],
      ['Results now load without a page reload. What changes?', 'Nothing tells the reader that something happened. I put "6 books found" into a status element that was already there. If the whole view changed, I move focus to the new heading and update the title.'],
      ['How much can automatic testing do?', 'It is good at clear yes or no questions, such as a missing `alt` or a field without a label. It cannot judge whether a text alternative is meaningful or the focus order makes sense. So I run it in the build and still test the main tasks by hand.']
    ],
    quiz: [
      ['A book cover sits next to the printed title. What `alt` do you write?', '`alt=""`, because the title already says it. Leaving the attribute out is not the same.'],
      ['Grey text has a contrast of 4.47:1 at 16 pixels. Does it pass AA?', 'No. It needs 4.5:1, and the value is not rounded up. At 24 pixels it would pass, because large text needs 3:1.'],
      ['`<div role="button" onclick="reserve()">`: name two things that are missing.', 'It cannot receive focus (no `tabindex`), and Enter and Space do nothing. A `<button>` gives both.'],
      ['You create `<p role="status">6 books found</p>` with script after the search. Tomas hears nothing. Why?', 'The live region was born together with its content. Put the empty element in the page first and change its text later.'],
      ['Nadia presses Tab on a page and the outline vanishes for several presses. Give one likely cause.', 'Focus is on items that are hidden off screen, such as links in a closed menu. They should not be focusable while closed, for example with `inert` or `hidden`.'],
      ['Does a slide-in animation on the results break WCAG AA if it lasts 300 milliseconds?', 'Not by itself. The rule about motion from interaction is level AAA, and the pause rule is for automatic movement over five seconds. It is still kind to respect `prefers-reduced-motion`.'],
      ['A tool reports no errors. What would you still try?', 'The task by keyboard only, zoom at 200%, and a screen reader.']
    ],
    takeaways: [
      'Use the native element first: `<button>`, `<a>`, `<label>`, `<dialog>`, headings.',
      'Every control needs a name, and every image needs `alt`, which may be empty.',
      'Headings and landmarks are the map for people who cannot glance at the page.',
      'Everything must work with the keyboard, and the focus must be visible.',
      'Contrast: 4.5:1 for normal text, 3:1 for large text and parts of controls.',
      'Announce changes through a live region that already exists.',
      'ARIA changes what is announced, not how an element behaves.',
      'Test by hand as well as with tools, because tools find only a part.'
    ],
    related: ['semantic-html-landmarks', 'keyboard-navigation-focus', 'accessible-modal-dialog-element', 'html-forms', 'css-basics'],
    staff: [
      'Make the shared button, field and dialog correct, so that every page inherits it.',
      'Guard the simple mistakes with lint rules and checks in the build.',
      'Decide focus order, headings and colours in design, not after release.',
      'State which level you aim for, and that passing checks is not the same as a usable task.'
    ],
    sources: [
      ['W3C: Web Content Accessibility Guidelines (WCAG) 2.2', 'https://www.w3.org/TR/WCAG22/'],
      ['W3C WAI: ARIA Authoring Practices, Read Me First', 'https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/'],
      ['W3C: Using ARIA', 'https://www.w3.org/TR/using-aria/'],
      ['W3C WAI: An alt Decision Tree', 'https://www.w3.org/WAI/tutorials/images/decision-tree/'],
      ['W3C WAI: Selecting Web Accessibility Evaluation Tools', 'https://www.w3.org/WAI/test-evaluate/tools/selecting/'],
      ['MDN: The dialog element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog'],
      ['MDN: ARIA live regions', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions']
    ],
    portal: {
      good: [
        'Start with native elements. A `<button>` brings focus, Enter, Space and a role, which a clickable `<div>` does not.',
        'Keyboard first, visible focus, names for everything, 4.5:1 contrast, a live region for changes, and manual testing on top of tools.'
      ],
      code: { lang: 'html', tags: ['accessibility', 'html', 'aria'], src: "<button type=\"button\">Reserve <span class=\"visually-hidden\">Harbour Lights</span></button>\n<p role=\"status\" id=\"msg\"></p>" }
    }
  });
})();
