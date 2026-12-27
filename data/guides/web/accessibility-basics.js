(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('accessibility-basics', {
    schema: 3,
    id: 'accessibility-basics',
    track: 'web',
    order: 4,
    level: 'Easy',
    title: 'Accessibility: pages everyone can use',
    concepts: ['accessibility', 'keyboard', 'dialog', 'aria'],
    verified: '2026-12-24',
    goal: 'After this guide you can say what an accessible page is, and build pages that work with a keyboard and with a screen reader.',
    ask: ['Who needs an accessible page?', 'How do you make a page work with the keyboard only?', 'What does a screen reader need?', 'When do you use ARIA, and how do you test?'],
    plain: 'How do I build a page that everybody can use, also without a mouse or without seeing it?',
    start: {
      know: 'You know HTML elements, and how a label belongs to a field.',
      need: 'If you are at a computer, put the mouse away for a minute and use the Tab key. That shows you the topic faster than any text.'
    },
    words: [
      ['Accessibility', 'Everybody can use the page, also people with a disability. The short form is a11y.'], ['Focus', 'The mark on the element that the keyboard controls right now.'], ['Accessible name', 'The text that a screen reader says for an element.'], ['Landmark', 'A large area of the page to which a screen reader can jump.'], ['Contrast', 'The difference in brightness between text and background.'], ['ARIA', 'Extra attributes that tell a screen reader more about an element.'], ['Live region', 'An area whose changes are read aloud.']
    ],
    big: [
      'People use the web in different ways. Some cannot see the screen and listen to a **screen reader**. Some cannot use a mouse and work with the **keyboard**. Some see badly and need **clear colours and large text**.',
      'An accessible page works for all of them. You need three things for that:',
      { figure: 'three' },
      'The good news: the right HTML elements already do most of this. Accessibility is mostly about **not breaking** what the browser gives you.'
    ],
    lesson: [
      {
        title: 'Use the right element',
        body: [
          { word: ['Accessibility', 'A page is accessible when people with a disability can use it as well.'] },
          'Compare a real button with a `<div>` that only looks like one:',
          { table: { title: 'What the browser gives you for free', head: ['', '`<button>`', '`<div>` with a click'], rows: [['Works with the mouse', 'Yes', 'Yes'], ['Can be reached with Tab', 'Yes', 'No'], ['Works with Enter and Space', 'Yes', 'No'], ['Screen reader says "button"', 'Yes', 'No']] } },
          'So the first rule is: **if HTML has an element for the job, use it.** That means `<button>` for actions, `<a href>` for links, `<label>` for fields and `<h1>` to `<h6>` for headings.',
          { think: { q: 'A designer wants a button that looks like plain text. Do you use a `<div>`?', a: 'No. Use a `<button>` and change its look with CSS. The behaviour stays, and only the design changes.' } }
        ]
      },
      {
        title: 'Keyboard and focus',
        body: [
          'Everything that works with a mouse must also work with the keyboard. These are the most important keys:',
          { table: { title: 'Keys that every page must support', head: ['Key', 'What it does'], rows: [['Tab', 'Goes to the next link, button or field'], ['Shift + Tab', 'Goes back'], ['Enter', 'Opens a link, presses a button'], ['Space', 'Presses a button, ticks a checkbox'], ['Escape', 'Closes a dialog or a menu']] } },
          { word: ['Focus', 'The element that reacts to the keyboard at the moment has the focus. The browser draws an outline around it.'] },
          'Without this outline, a keyboard user does not know where they are. So never remove it without a replacement:',
          { lines: { lang: 'css', rows: [
            ['button { outline: none; }', '**Bad.** The outline is gone, and nothing replaces it.'],
            ['button:focus-visible { outline: 3px solid blue; }', '**Good.** Your own clear outline. `:focus-visible` means: only when the user needs to see it, for example with the keyboard.']
          ] } },
          { demo: 0 },
          { think: { q: 'You press Tab on a page and see nothing move. What are two possible reasons?', a: 'The outline was removed with CSS. Or the page uses `<div>` elements that cannot get the focus.' } }
        ]
      },
      {
        title: 'Everything needs a name',
        body: [
          'A screen reader says two things for each control: its **name** and its **role**. For example: "Save, button".',
          { word: ['Accessible name', 'The text for the element. For a button it is the text inside, for a field it is the label, for an image it is the `alt`.'] },
          { figure: 'name' },
          'A problem appears when there is no text, for example in a button with only an icon:',
          { lines: { lang: 'html', rows: [
            ['<button>✕</button>', 'The screen reader reads the symbol, or only "button". Nobody knows what it does.'],
            ['<button aria-label="Close">✕</button>', 'The screen reader says "Close, button".'],
            ['<img src="chart.png" alt="Sales rose from 10 to 25">', 'The name of an image. It says what the image tells you.'],
            ['<img src="line.png" alt="">', 'An empty `alt` for pure decoration. The screen reader skips it.']
          ] } },
          { think: { q: 'A search button shows only a magnifying glass. What do you add?', a: '`aria-label="Search"`. Or you put the visible word "Search" next to the icon, which helps everybody.' } }
        ]
      },
      {
        title: 'Headings and landmarks',
        body: [
          'You can look over a page and find the part that you want. A screen reader user cannot do that. They jump from heading to heading, or from area to area.',
          { word: ['Landmark', 'An area with a meaning: `<header>`, `<nav>`, `<main>` and `<footer>`.'] },
          { lines: { lang: 'html', rows: [
            ['<header>…</header>', 'The top of the page.'],
            ['<nav>…</nav>', 'The navigation.'],
            ['<main>…</main>', 'The real content. There is only one.'],
            ['<footer>…</footer>', 'The bottom of the page.']
          ] } },
          'Do not skip heading levels. After an `<h2>` comes an `<h3>`, and not an `<h5>`. Otherwise it sounds as if a part were missing.',
          { think: { q: 'Your page consists only of `<div>` elements. What can a screen reader user jump to?', a: 'To nothing. There are no headings and no landmarks, so they have to listen to the page from the start.' } }
        ]
      },
      {
        title: 'Colours and text size',
        body: [
          { word: ['Contrast', 'It is given as a ratio. 1:1 means that you see no difference, and 21:1 is black on white.'] },
          'The common rule, called WCAG level AA, says: normal text needs at least **4.5:1**, and large text at least **3:1**.',
          { demo: 1 },
          '**Never use colour as the only sign.** If wrong fields only get a red border, some people do not notice it. Add a text or an icon.',
          'The user must also be able to make the text larger. So use `rem` for font sizes, and do not forbid zooming.',
          { think: { q: 'A chart shows "good" in green and "bad" in red, with nothing else. What is the problem?', a: 'Many people cannot tell red from green. Add words, symbols or different shapes.' } }
        ]
      },
      {
        title: 'Announcing changes',
        body: [
          'JavaScript often changes something without loading a new page, for example "3 results found". You see it at once. A screen reader user does not notice it, because they are at another place on the page.',
          { word: ['Live region', 'An element whose changes a screen reader reads aloud, wherever the user is.'] },
          { lines: { lang: 'html', rows: [
            ['<p role="status"></p>', 'An empty live region. It must be on the page **before** the text changes.'],
            ['<p role="status">3 results found</p>', 'JavaScript has put a text into it. The screen reader reads it.']
          ] } },
          { think: { q: 'When does the user need such a message, when they open a page or when something changes later?', a: 'When something changes later. A new page is announced by the screen reader itself.' } }
        ]
      },
      {
        title: 'ARIA: only when HTML is not enough',
        body: [
          { word: ['ARIA', 'Attributes such as `aria-label`, `aria-expanded` and `role`. They change what a screen reader **says**.'] },
          'ARIA does not change what an element **does**. This is the most common misunderstanding:',
          { lines: { lang: 'html', rows: [
            ['<div role="button">Save</div>', 'The screen reader says "button". But Tab, Enter and Space still do not work.'],
            ['<button>Save</button>', 'Everything works, without any ARIA.']
          ] } },
          'ARIA is useful for states that HTML does not have. A button that opens a menu can say whether the menu is open: `aria-expanded="true"` or `aria-expanded="false"`.',
          { think: { q: 'Is a page with a lot of ARIA more accessible than a page without it?', a: 'Not necessarily. Wrong ARIA makes a page worse, because the screen reader then says something false. Good HTML comes first.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Dialogs', body: [
        'When a dialog opens, the focus must move into it. When it closes, the focus must go back to the button that opened it. The element `<dialog>` does both when you open it with `showModal()`. It also closes with Escape.'
      ] },
      { title: 'The skip link', body: [
        'Many pages start with a long navigation. A keyboard user would have to press Tab many times on each page. A **skip link** is a link at the very beginning that jumps to the content: `<a href="#main">Skip to the content</a>`. It is often hidden until it gets the focus.'
      ] },
      { title: 'Less movement', body: [
        'Some people feel sick from large animations. They can switch on "reduce motion" in their system, and CSS can ask for it with `@media (prefers-reduced-motion: reduce)`. Switch off large movements there.'
      ] },
      { title: 'How to test', body: [
        { ordered: ['Use the page with the keyboard only.', 'Zoom to 200 percent.', 'Run an automatic check, such as Lighthouse in the Chrome developer tools.', 'Try the main task with a screen reader. Windows has Narrator, and the Mac has VoiceOver.'] },
        'An automatic check finds only a part of the problems. It sees that an `alt` is missing. It cannot see that an `alt` is nonsense.'
      ] }
    ],
    walk: [
      'This small page contains the rules from the steps. Find the element for each rule.',
      { code: { label: 'search.html', lang: 'html', src: '<body>\n  <a href="#main">Skip to the content</a>\n  <header>\n    <nav>\n      <a href="/">Home</a>\n      <a href="/help">Help</a>\n    </nav>\n  </header>\n  <main id="main">\n    <h1>Search</h1>\n    <form>\n      <label for="q">Search term</label>\n      <input id="q" name="q">\n      <button aria-label="Search">🔍</button>\n    </form>\n    <p role="status"></p>\n    <h2>Results</h2>\n  </main>\n</body>', notes: [
        '**Real elements:** links, a form, a label and a button. All of them work with the keyboard without extra code.',
        '**Names:** the field has a label, and the button with the symbol has an `aria-label`.',
        '**Structure:** landmarks, one `<h1>` and an `<h2>`. The empty `role="status"` waits for the message with the number of results.'
      ] } },
      { play: { id: 'fix', title: 'Repair this code', task: 'Three things are wrong: the button, the field and the image. Use the right button element, add a label and add an alt text.', height: 160, html: '<div class="button">Save</div>\n<input id="city" name="city">\n<img src="map.png">', solution: '<button type="button">Save</button>\n<label for="city">City</label>\n<input id="city" name="city">\n<img src="map.png" alt="Map of the city centre">' } }
    ],
    mistakes: [
      { wrong: 'A `<div>` with a click event as a button.', right: 'Use `<button>`. It works with the keyboard and tells the screen reader what it is.' },
      { wrong: '`outline: none`, because the outline looks ugly.', right: 'Replace it with your own clear `:focus-visible` style.' },
      { wrong: 'With `role="button"`, the `<div>` works like a button.', right: 'ARIA only changes what is announced. The keyboard still does not work.' },
      { wrong: 'Every image needs a long description.', right: 'Images with a meaning need a short alt text. Decoration gets `alt=""`.' },
      { wrong: 'Lighthouse shows 100, so the page is accessible.', right: 'Tools find only a part of the problems. Test with the keyboard and a screen reader too.' }
    ],
    say: [
      'I start with native HTML, because a real button, link or label already has the right role and works with the keyboard. I use ARIA only when HTML has nothing for the job.',
      'Then I check that everything works with Tab, Enter, Space and Escape, and that the focus is always visible. Every control has a name, images have alt texts, and headings and landmarks give the page a structure.',
      'Normal text has a contrast of at least 4.5 to 1, and colour is never the only sign. I test with the keyboard, with an automatic tool and with a screen reader.'
    ],
    follow: [
      ['Who benefits, apart from blind people?', 'People who see badly, people who cannot use a mouse, deaf people who need subtitles, and also everybody with a broken arm or a phone in bright sun.'],
      ['When do you use `aria-label`?', 'For a control without visible text, such as an icon button. If there is visible text, I use that text instead.'],
      ['What happens to the focus when a dialog opens and closes?', 'On opening, it moves into the dialog. On closing, it goes back to the element that opened the dialog. `<dialog>` with `showModal()` does this.'],
      ['What is WCAG?', 'The Web Content Accessibility Guidelines of the W3C. They have three levels: A, AA and AAA. Most companies and laws ask for AA.']
    ],
    quiz: [
      ['Name two things that a `<button>` can do and a `<div>` cannot.', 'It can get the focus with Tab, and it can be pressed with Enter and Space. The screen reader also says "button".'],
      ['Why must the focus be visible?', 'Otherwise keyboard users do not know which element they are on.'],
      ['What is the accessible name of `<button aria-label="Close">✕</button>`?', '"Close".'],
      ['What contrast does normal text need for level AA?', 'At least 4.5:1.'],
      ['Which `alt` does a decorative image get?', 'An empty one: `alt=""`.'],
      ['What does ARIA change, and what does it not change?', 'It changes what a screen reader says. It does not change how the element behaves.']
    ],
    takeaways: [
      'Use the native HTML element first.',
      'Everything must work with the keyboard, and the focus must be visible.',
      'Every control needs a name, and every image an `alt`.',
      'Headings and landmarks let screen reader users jump around.',
      'Contrast: 4.5:1 for normal text, 3:1 for large text.',
      'ARIA changes what is said, and not what happens.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 200', title: 'What an accessible page needs',
        desc: 'Three rows. Keyboard: everything can be reached and used. Screen reader: everything has a name and a structure. Eyes: clear contrast, not only colour.',
        caption: 'Three questions for every page that you build.',
        svg: `${B(8, 10, 120, 52, 'f-blue', 'Keyboard')}${B(8, 74, 120, 52, 'f-green', 'Screen reader')}${B(8, 138, 120, 52, 'f-yellow', 'Eyes')}${T(142, 32, 'Can I reach and use', 'd-text')}${T(142, 50, 'everything with Tab?', 'd-text')}${T(142, 96, 'Does everything have a', 'd-text')}${T(142, 114, 'name and a structure?', 'd-text')}${T(142, 160, 'Can I read everything?', 'd-text')}${T(142, 178, 'Is colour not the only sign?', 'd-text')}`
      },
      {
        id: 'name', viewBox: '0 0 360 120', title: 'What a screen reader says',
        desc: 'The code button, Save, slash button, becomes the spoken words Save, button. Save is the name, and button is the role.',
        caption: 'First the **name**, then the **role**. The exact words differ a little between screen readers.',
        svg: `${B(4, 30, 206, 56, 'f-blue', '&lt;button&gt;Save&lt;/button&gt;')}${A('M212 58 H230')}${B(234, 30, 122, 56, 'f-green', '"Save, button"')}${T(270, 108, 'name', 'd-dim d-small d-mid')}${T(322, 108, 'role', 'd-dim d-small d-mid')}`
      }
    ],
    demos: [
      {
        title: 'Real button or div?',
        intro: 'Both look the same. Try to reach and press both with the keyboard: Tab, then Enter. On a phone, read the result below.',
        markup: `<div class="demo-stage"><button type="button" class="kb-a kb-look">Real button</button> <div class="kb-b kb-look">Only a div</div></div><p class="demo-readout kb-read" aria-live="polite"></p>`,
        css: '.kb-look{display:inline-block;background:#1d4ed8;color:#fff;border:0;border-radius:8px;padding:8px 14px;font:600 14px system-ui;cursor:pointer}.kb-look:focus-visible{outline:3px solid #f59e0b;outline-offset:3px}',
        js(root, G) {
          const $ = s => root.querySelector(s), say = t => G.put($('.kb-read'), t);
          $('.kb-a').addEventListener('click', e => say(e.detail === 0 ? 'The real button was pressed with the keyboard.' : 'The real button was pressed. It also works with Tab and Enter.'));
          $('.kb-b').addEventListener('click', () => say('The div was pressed with a pointer. The keyboard cannot reach it.'));
          say('Nothing pressed yet.');
        },
        read: 'With Tab, you only ever land on the real button. The `<div>` is skipped.'
      },
      {
        title: 'Is the contrast high enough?',
        intro: 'Make the grey text lighter or darker on white.',
        markup: `<div class="demo-controls"><label>Brightness of the text <input type="range" class="co-g" min="0" max="220" value="150"></label></div><div class="demo-stage"><p class="co-text">This is normal text on a white page.</p></div><p class="demo-readout co-read" aria-live="polite"></p>`,
        css: '.co-text{background:#fff;margin:0;padding:14px;border-radius:8px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const g = Number($('.co-g').value), c = g / 255, lum = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4, ratio = Math.floor(1.05 / (lum + 0.05) * 100) / 100;
            $('.co-text').style.color = 'rgb(' + g + ',' + g + ',' + g + ')';
            G.put($('.co-read'), 'Contrast ' + ratio.toFixed(2) + ':1. ' + (ratio >= 4.5 ? 'Good enough for all text.' : ratio >= 3 ? 'Only good enough for large text.' : 'Too weak for any text.'));
          }
          $('.co-g').addEventListener('input', draw); draw();
        },
        read: 'Pale grey text looks elegant to some designers. Many people cannot read it.'
      }
    ],
    prereqs: [['html-basics', 'elements and headings'], ['html-forms', 'fields and labels']],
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
      code: { lang: 'html', tags: ['accessibility', 'html', 'aria'], src: '<button type="button" aria-label="Close">✕</button>\n<label for="q">Search term</label>\n<input id="q" name="q">\n<p role="status"></p>   <!-- messages that appear later -->' }
    }
  });
})();
