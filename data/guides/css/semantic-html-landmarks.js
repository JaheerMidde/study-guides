(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('semantic-html-landmarks', {
    schema: 3,
    id: 'semantic-html-landmarks',
    track: 'css',
    order: 1,
    level: 'Easy',
    title: 'Semantic HTML5 landmarks, and button vs clickable div',
    concepts: ['html', 'semantics', 'accessibility', 'landmarks', 'buttons'],
    verified: '2026-12-29',
    goal: 'After this guide you choose the right HTML element for each part of a page, and you can explain why a button is better than a div.',
    ask: ['What does **semantic** HTML mean, and which elements create which **landmarks**?', 'When is a `<header>`, `<section>` or `<form>` **not** a landmark?', 'What does a `<button>` give you that a `<div>` with a click does **not**?', 'How do you **check** what a screen reader will be told?'],
    plain: 'With div elements and CSS, I can build any page. Why should I use other elements?',
    start: {
      know: 'You know the most important HTML elements and a little CSS.',
      need: 'Keep this in mind while you read: some people do not **see** your page. A program reads it to them. This program does not know your class names. It knows only your elements.'
    },
    words: [
      ['Semantic', 'The element says what its content means.'], ['Role', 'What the browser tells other programs about an element, such as "button".'], ['Accessible name', 'The text by which an element is announced.'], ['Landmark', 'A large area of the page to which you can jump.'], ['Screen reader', 'A program that reads the page aloud.'], ['Accessibility tree', 'The view of the page that a screen reader gets.'], ['Focus', 'The element that reacts to the keyboard right now.'], ['Skip link', 'A link at the top that jumps over the menu.']
    ],
    big: [
      'These two pages can look exactly the same:',
      { figure: 'two' },
      'On the left, only you know what the parts mean. On the right, the browser knows it too, and passes it on: to screen readers, to search engines and to the keyboard. **You do not have to do more for it. You only choose another word.**'
    ],
    lesson: [
      {
        title: 'What semantic means',
        body: [
          { word: ['Semantic', '`<nav>` says: this is a menu. `<div>` says nothing.'] },
          { word: ['Role', 'The browser makes one from each element: `<nav>` becomes "navigation", `<button>` becomes "button".'] },
          { word: ['Screen reader', 'It reads the role aloud: "Save, button".'] },
          { lines: { lang: 'html', rows: [
            ['<div class="nav">', 'A note for you. The browser does not read class names.'],
            ['<nav>', 'A message for everybody: here is a menu.']
          ] } },
          'The rule: **first choose the element by its meaning, then change its look with CSS.** Never take a `<h3>` because the size is right, and never a `<div>` because a button is hard to style.',
          'A `<div>` is still right if you need a box **only for the layout**.',
          { think: { q: 'You want large, bold text that is not a heading. What do you take?', a: 'A `<p>` with a class. An `<h2>` would tell everybody that a new part of the page begins here.' } }
        ]
      },
      {
        title: 'Landmarks: the large areas',
        body: [
          { word: ['Landmark', 'A screen reader can show a list of them, and the user jumps directly to one.'] },
          { table: { title: 'Element and landmark', head: ['Element', 'Role', 'For'], rows: [['`<header>`', 'banner', 'The top of the page: logo, menu'], ['`<nav>`', 'navigation', 'A menu'], ['`<main>`', 'main', 'The real content, only once'], ['`<aside>`', 'complementary', 'Something beside it'], ['`<footer>`', 'contentinfo', 'The bottom of the page'], ['`<search>`', 'search', 'The search field'], ['`<section>` **with a name**', 'region', 'An important part'], ['`<form>` **with a name**', 'form', 'An important form']] } },
          { play: { id: 'page', title: 'Try it: a page with landmarks', height: 240, task: 'Replace the `<div>` elements with the right landmarks. The look stays the same.', html: "<style>\n  body > * { border: 1px solid gray; padding: 8px; margin: 6px 0; }\n</style>\n\n<div>My shop</div>\n<div><a href=\"#a\">Home</a> <a href=\"#b\">Products</a></div>\n<div>\n  <h1>Products</h1>\n  <p>Pen, Bag, Book</p>\n</div>\n<div>© My shop</div>", solution: "<style>\n  body > * { border: 1px solid gray; padding: 8px; margin: 6px 0; }\n</style>\n\n<header>My shop</header>\n<nav><a href=\"#a\">Home</a> <a href=\"#b\">Products</a></nav>\n<main>\n  <h1>Products</h1>\n  <p>Pen, Bag, Book</p>\n</main>\n<footer>© My shop</footer>" } },
          { think: { q: 'Should every part of the page be a landmark?', a: 'No. A list with 40 entries helps nobody. Take only the large areas.' } }
        ]
      },
      {
        title: 'When an element does not count',
        body: [
          'This is a popular follow-up question. Three elements depend on where they are, or on whether they have a name:',
          { table: { title: 'Landmark or not?', head: ['Element', 'Counts', 'Does not count'], rows: [['`<header>`, `<footer>`', 'Directly in the page', 'Inside `<article>`, `<section>`, `<main>`, `<nav>` or `<aside>`'], ['`<section>`', 'With a name', 'Without a name'], ['`<form>`', 'With a name', 'Without a name']] } },
          { word: ['Accessible name', 'You give it with `aria-labelledby` or `aria-label`.'] },
          { lines: { lang: 'html', rows: [
            ['<section aria-labelledby="times">', '"The heading with the id `times` is my name."'],
            ['  <h2 id="times">Opening times</h2>', 'The heading.'],
            ['</section>', 'Is announced as: "Opening times, region".'],
            ['<nav aria-label="Main">', 'With two menus, each needs a name of its own.'],
            ['<nav aria-label="Footer">', 'So the user knows which is which.']
          ] } },
          { think: { q: 'Why not `aria-label="Main navigation"`?', a: 'The screen reader says the role anyway. So the user would hear "Main navigation, navigation".' } }
        ]
      },
      {
        title: 'article, section or div?',
        body: [
          'Ask these questions in this order:',
          { ordered: ['Would it also make sense alone, for example on another website? Then `<article>`: a blog article, a product card, a comment.', 'Is it a part of the page with a heading of its own? Then `<section>`.', 'Do you only need a box for the layout? Then `<div>`.'] },
          'None of them changes the level of headings. An `<h1>` in a `<section>` stays an `<h1>`. You choose the levels yourself: one `<h1>` for the page, then `<h2>`, below it `<h3>`, without gaps.',
          'Headings are even more important than landmarks. Most screen reader users look for something on a long page by jumping **from heading to heading**.',
          { think: { q: 'What is a list with ten comments?', a: 'Each comment is an `<article>`. All together they are in a `<section>` with the heading "Comments".' } }
        ]
      },
      {
        title: 'More elements with a meaning',
        body: [
          'Besides the large areas there are small ones that beginners replace with `<div>`. Each of them brings something with it:',
          { table: { title: 'Small elements, large help', head: ['Element', 'For', 'What do you get for it?'], rows: [
            ['`<figure>` with `<figcaption>`', 'a picture, table or code with a caption', 'the caption belongs to the picture, also for screen readers'],
            ['`<time datetime="2026-12-29">`', 'a date or time', 'people read "tomorrow", machines read the exact date'],
            ['`<address>`', 'contact data of the author or the company', '**not** for every postal address'],
            ['`<blockquote>`, `<cite>`', 'a longer quotation, the title of a work', 'the reader hears where the quotation begins and ends'],
            ['`<mark>`, `<abbr title="…">`', 'a found word, an abbreviation', 'a meaning, and not only a colour']
          ] } },
          'Then there are two elements that even **do** something, without a line of JavaScript:',
          { play: { id: 'native', title: 'Try it: open and close without JavaScript', task: 'Open all three. Then give all `<details>` the same `name="faq"`. What changes?', html: "<style>\n  body { font-family: sans-serif; }\n  details { border: 1px solid grey; padding: 8px; margin-bottom: 4px; }\n</style>\n<details>\n  <summary>How long does it take?</summary>\n  Two to three days.\n</details>\n<details>\n  <summary>Can I return it?</summary>\n  Yes, within 30 days.\n</details>\n<dialog id=\"box\">\n  <p>I am a real dialog. Press Escape.</p>\n  <form method=\"dialog\"><button>Close</button></form>\n</dialog>\n<button onclick=\"box.showModal()\">Open the dialog</button>" } },
          '`<details>` is right for questions and answers, or for "Show more". Keyboard, screen reader and even the search in the page (Ctrl + F opens the right one in most browsers) work by themselves. `<dialog>` has a guide of its own.',
          { think: { q: 'You write `<time>next Tuesday</time>`. What is missing?', a: '`datetime`. Without it, no machine knows which day is meant: `<time datetime="2027-01-05">next Tuesday</time>`.' } }
        ]
      },
      {
        title: 'Link or button?',
        body: [
          'One sentence is enough: **a link goes somewhere, a button does something.**',
          { figure: 'choose' },
          { lines: { lang: 'html', rows: [
            ['<a href="/cart">To the cart</a>', 'Another page: a link. You can open it in a new tab.'],
            ['<button type="button">Show more</button>', 'Changes something here: a button.'],
            ['<button>Send</button>', 'In a form: sends it. `type="submit"` is the default.'],
            ['<a href="#" onclick="…">Delete</a>', '**Wrong.** It looks like a link and does something.']
          ] } },
          'Do not forget `type="button"` if the button is in a form but should not send it. Otherwise a click on "Show help" sends the whole form.',
          { think: { q: 'A designer wants a link that looks like a button. Is that all right?', a: 'Yes. The look is CSS. What counts is what it does: does it lead to another page? Then it stays an `<a>`.' } }
        ]
      },
      {
        title: 'What a real button gives you',
        body: [
          { word: ['Focus', 'With the Tab key you go from element to element. The focus ring shows where you are.'] },
          { play: { id: 'btn', title: 'Try it: use only the keyboard', run: true, height: 140, task: 'Click into the page once, and then use only Tab, Enter and the space bar. Which of the two can you reach?', html: "<style>\n  .b { display: inline-block; padding: 8px 14px; border: 1px solid gray;\n    border-radius: 6px; background: #eee; color: black; font: inherit; }\n</style>\n\n<button class=\"b\" id=\"real\">Real button</button>\n<div class=\"b\" id=\"fake\">Div</div>\n\n<script>\nfor (const id of ['real', 'fake']) {\n  document.getElementById(id).addEventListener('click', () => console.log(id));\n}\n</script>" } },
          { table: { title: 'Comparing', head: ['', '`<button>`', '`<div>` with a click'], rows: [['Reached with Tab', 'Yes', 'No'], ['Enter and space bar', 'Yes', 'No'], ['Screen reader says "button"', 'Yes', 'No'], ['`disabled` works', 'Yes', 'No'], ['Sends a form', 'Yes', 'No'], ['Click with the mouse', 'Yes', 'Yes']] } },
          'You could rebuild all this: `role="button"`, `tabindex="0"`, and functions for Enter and the space bar. That is many lines, and you always forget something. **`<button>` is one word.**',
          { think: { q: 'Is `<div role="button">` enough?', a: 'No. The role only changes what is announced. The keyboard still does not work. ARIA never adds behaviour.' } }
        ]
      },
      {
        title: 'Checking it',
        body: [
          { word: ['Accessibility tree', 'The browser builds it from your HTML. A screen reader reads this tree and not your HTML.'] },
          { ordered: ['**Keyboard:** put the mouse away. Can you reach and use everything with Tab, Enter and the space bar?', '**DevTools:** select an element, open the tab "Accessibility". There you see its role and name.', '**Automatic:** run Lighthouse or the extension axe. They find simple mistakes, but only a part of all.', '**Screen reader:** VoiceOver on the Mac, NVDA on Windows. Both are free.'] },
          { word: ['Skip link', 'The first element of the page: `<a href="#main">Skip to content</a>`. Then keyboard users do not have to go through the menu on each page.'] },
          { think: { q: 'The automatic test says 100 points. Is the page accessible?', a: 'Not necessarily. A test can see that a button has a name, but not whether the name makes sense.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Clickable cards', body: [
        'If a whole card should be clickable, do not put a click function on the `<div>`. Put a real link on the title, and make its clickable area larger with CSS: `a::after { content: ""; position: absolute; inset: 0; }`, with `position: relative` on the card.'
      ] },
      { title: 'The first rule of ARIA', body: [
        'If there is an HTML element for it, use the element and not ARIA. Wrong ARIA is worse than none, because it promises something that is not there.'
      ] },
      { title: 'search is new', body: [
        'The element `<search>` works in all large browsers since October 2023. In older code you see `<form role="search">` for it.'
      ] },
      { title: 'Do not remove the focus ring', body: [
        '`outline: none` makes a page unusable for keyboard users. If you do not like the ring, design your own with `:focus-visible`.'
      ] }
    ],
    walk: [
      'A complete page with all important areas:',
      { code: { label: 'index.html', lang: 'html', src: "<body>\n  <a class=\"skip\" href=\"#main\">Skip to content</a>\n\n  <header>\n    <a href=\"/\">My shop</a>\n    <nav aria-label=\"Main\">\n      <ul>\n        <li><a href=\"/products\" aria-current=\"page\">Products</a></li>\n        <li><a href=\"/about\">About us</a></li>\n      </ul>\n    </nav>\n  </header>\n\n  <main id=\"main\" tabindex=\"-1\">\n    <h1>Products</h1>\n    <article>\n      <h2>Pen</h2>\n      <p>10 INR</p>\n      <button type=\"button\">Add to cart<span class=\"hidden\">: Pen</span></button>\n    </article>\n  </main>\n\n  <footer>\n    <nav aria-label=\"Footer\"><a href=\"/privacy\">Privacy</a></nav>\n  </footer>\n</body>", notes: [
        '**Skip link** first, and `tabindex="-1"` so that `<main>` can take the focus.',
        '**`aria-current="page"`** says which link is the current page.',
        '**Two `<nav>`** with two names.',
        '**The hidden text** makes a difference if there are ten "Add to cart" buttons. The class hides it only from the eye, not from the screen reader.'
      ] } }
    ],
    mistakes: [
      { wrong: 'A `<div>` with a click function as a button.', right: 'Use `<button type="button">`. Then the keyboard and the screen reader work too.' },
      { wrong: 'Choosing a heading by its size.', right: 'The number is the level. You change the size with CSS.' },
      { wrong: 'Every `<section>` is a landmark.', right: 'Only with a name.' },
      { wrong: '`<a href="#">` for an action.', right: 'It does something, so it is a button.' },
      { wrong: '`role="button"` makes a button out of a div.', right: 'It only changes what is announced. The keyboard is still missing.' },
      { wrong: 'A `<div>` with a click function for "Show more".', right: '`<details>` and `<summary>`. The keyboard and the state "expanded" come for free.' }
    ],
    say: [
      'Semantic HTML means that I choose the element by its meaning. The browser turns this into roles, and screen readers, the keyboard and search engines can use them.',
      'Landmarks are the large areas: header, nav, main, aside, footer and search. Section and form count only with a name. Header and footer count only when they are not inside an article, a section or main.',
      'A button gives me focus, Enter, the space bar, disabled, the role and sending the form. A div with a click gives only the click. I check with the keyboard, the accessibility tab in DevTools and a screen reader.'
    ],
    follow: [
      ['Can a page have several `<main>` elements?', 'Only one that is visible.'],
      ['How do you make a whole card clickable?', 'With a real link in the title, whose area I make as large as the card with CSS.'],
      ['Does semantic HTML help with SEO?', 'It helps search engines to understand the structure, above all headings and links. It is no guarantee for a better place.'],
      ['When is `role="button"` right?', 'Hardly ever, for example if you cannot change the element in old code. Then you must also build focus and keyboard.'],
      ['Which elements open and close without JavaScript?', '`<details>` with `<summary>`. A `<dialog>` closes with Escape and with a form of `method="dialog"`. For opening it, one call of `showModal()` is needed, or a button with `command`.']
    ],
    quiz: [
      ['Which element is for the main content?', '`<main>`, once per page.'],
      ['When does a `<section>` become a landmark?', 'When it has a name, for example with `aria-labelledby`.'],
      ['"Open the menu": link or button?', 'Button. It does something on this page.'],
      ['Which keys activate a real button?', 'Enter and the space bar.'],
      ['Which `type` does a button in a form have if you write nothing?', '`submit`.'],
      ['Where do you see the role of an element?', 'In DevTools, in the tab "Accessibility".'],
      ['What is `<figcaption>` for?', 'The caption of a `<figure>`, for example under a picture.']
    ],
    takeaways: [
      'Choose the element by its meaning, and the look with CSS.',
      'Landmarks and headings are the map of a page.',
      '`<section>` and `<form>` need a name to be landmarks.',
      'A link goes somewhere, a button does something.',
      '`<button>` brings focus, keyboard and role along.',
      'Test with the keyboard first.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 240', title: 'The same page twice',
        desc: 'Left: four div elements. Right: header, nav, main and footer. Both look the same.',
        caption: 'For the eye there is no difference. For a program there is.',
        svg: `${T(86, 18, 'only div', 'd-bold d-mid')}${T(274, 18, 'semantic', 'd-bold d-mid')}${[['<div>', '<header>', 34], ['<div>', '<nav>', 34], ['<div>', '<main>', 70], ['<div>', '<footer>', 34]].reduce((a, [l, r, h]) => ({ y: a.y + h + 8, s: a.s + B(6, a.y, 160, h, 'f-grey', l.replace('<', '&lt;')) + B(194, a.y, 160, h, 'f-green', r.replace('<', '&lt;')) }), { y: 28, s: '' }).s}`
      },
      {
        id: 'choose', viewBox: '0 0 360 150', title: 'Link or button?',
        desc: 'Question: does the address change? Yes: a link. No, something happens here: a button.',
        caption: 'Decide by what happens, not by how it looks.',
        svg: `${B(70, 8, 220, 44, 'f-yellow', 'What happens at a click?')}${A('M130 56 L96 86')}${A('M230 56 L264 86')}${B(16, 90, 150, 52, 'f-blue', 'go somewhere', 'a')}${B(194, 90, 150, 52, 'f-green', 'do something', 'button')}`
      }
    ],
    demos: [
      {
        title: 'What does the screen reader say?',
        intro: 'Choose a line of HTML.',
        markup: `<div class="demo-controls"><label>HTML <select class="sr-h"></select></label></div><div class="demo-stage"><p>It says: <b class="sr-w"></b></p><p>Landmark: <b class="sr-l"></b></p></div><p class="demo-readout sr-t" aria-live="polite"></p>`,
        css: '.sr-h{max-width:100%}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const H = [['<div class="btn">Save</div>', '"Save"', 'no', 'Only the text. Nobody hears that you can press it.'], ['<button>Save</button>', '"Save, button"', 'no', 'The role comes from the element.'], ['<nav aria-label="Main">', '"Main, navigation"', 'yes', 'Name and role.'], ['<section>', 'nothing', 'no', 'Without a name it is like a div.'], ['<section aria-label="Prices">', '"Prices, region"', 'yes', 'The name makes a landmark out of it.'], ['<header> inside <article>', 'nothing', 'no', 'Here it is only the top of the article.'], ['<h2>Opening times</h2>', '"Opening times, heading level 2"', 'no', 'Not a landmark, but the most-used way to jump.']];
          H.forEach(([h], i) => { const o = document.createElement('option'); o.value = i; o.textContent = h; $('.sr-h').append(o); });
          function draw() { const h = H[$('.sr-h').value]; G.put($('.sr-w'), h[1]); G.put($('.sr-l'), h[2]); G.put($('.sr-t'), h[3]); }
          $('.sr-h').addEventListener('change', draw); $('.sr-h').value = '0'; draw();
        },
        read: 'The exact words are a little different in each screen reader. The name and the role are the same everywhere.'
      }
    ],
    prereqs: [['html-basics', 'elements, headings and links'], ['accessibility-basics', 'names, keyboard and testing'], ['css-basics', 'how a class changes the look']],
    related: ['accessibility-basics', 'keyboard-navigation-focus', 'accessible-modal-dialog-element', 'html-basics', 'dom-events'],
    staff: [
      'Build the team\'s Button and Link on the native elements and lint clickable divs.',
      'Count keys, disabled state, forms and forced colours before you rebuild a control.',
      'Check the accessibility tree, not only the tags.',
      'Decide the landmarks and the heading outline at design time.'
    ],
    sources: [
      ['W3C: HTML Accessibility API Mappings', 'https://www.w3.org/TR/html-aam-1.0/'],
      ['W3C: WAI-ARIA 1.2', 'https://www.w3.org/TR/wai-aria-1.2/'],
      ['W3C ARIA Authoring Practices: Landmark Regions', 'https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/'],
      ['W3C ARIA Authoring Practices: Button Pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/button/'],
      ['HTML Standard: implicit submission', 'https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#implicit-submission'],
      ['MDN: The Button element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button'],
      ['MDN: the forced-colours media query', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors'],
      ['Chrome DevTools: accessibility features', 'https://developer.chrome.com/docs/devtools/accessibility/reference'],
      ['WebAIM: Screen Reader User Survey 10', 'https://webaim.org/projects/screenreadersurvey10/'],
      ['NVDA User Guide', 'https://download.nvaccess.org/documentation/userGuide.html']
    ],
    portal: {
      good: ['Landmarks: header, nav, main, aside, footer, search, plus section and form with a name. Header and footer count only outside article, aside, main, nav and section.', 'A button gives focus, Enter (key down), Space (key up), role, disabled and form submit. A div with a click gives only the click.'],
      code: { lang: 'html', tags: ['html', 'accessibility', 'semantics'], src: '<nav aria-label="Main">…</nav>\n<button type="button">Show more</button>\n<a href="/cart">To the cart</a>' }
    }
  });
})();
