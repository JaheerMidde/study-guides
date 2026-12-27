(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('html-basics', {
    schema: 3,
    id: 'html-basics', track: 'web', order: 2, level: 'Easy',
    title: 'HTML basics: structure, text, links, images, lists and tables',
    concepts: ['html', 'semantics', 'accessibility'],
    verified: '2026-12-27',
    goal: 'After this guide you can write a complete HTML page with headings, text, lists, links, images and a table, and explain what each line does.',
    ask: ['What does semantic HTML mean, and why does it matter?', 'When do you use a link, and when a button?', 'What belongs in the `alt` text of an image?', 'When is a table the right choice?'],
    plain: 'What is HTML, and how do I write a page with it?',
    start: {
      know: 'You need no programming for this. HTML is not a programming language. You only mark up text.',
      need: 'You need nothing to install. Change the code in the boxes, and the result shows up below them.'
    },
    big: [
      'HTML tells the browser **what each part of a page is**: this is a heading, this is a paragraph, this is a link.',
      'The browser needs that, because plain text alone does not say what is what. HTML gives the meaning. The colours and sizes come later, from CSS.',
      'These are the elements that you learn in this guide:',
      { figure: 'whole' },
      'All of them are written in the same way. So step 1 explains that way, and the steps after it only add new elements.'
    ],
    lesson: [
      {
        title: 'Elements and tags',
        body: [
          { word: ['HTML', 'The language in which web pages are written. The letters stand for HyperText Markup Language.'] },
          'This is a paragraph in HTML:',
          { figure: 'tag' },
          { word: ['Tag', 'A name in angle brackets. `<p>` is the opening tag. `</p>` is the closing tag. It has a slash.'] },
          { word: ['Element', 'The opening tag, the content and the closing tag together.'] },
          'The letter `p` stands for paragraph. Other elements have other names, but the pattern stays the same: opening tag, content, closing tag.',
          { play: { id: 'first', title: 'Try it', task: 'Change the text between the tags. Then add a second paragraph below the first.', html: '<p>This is a paragraph.</p>', solution: '<p>This is a paragraph.</p>\n<p>This is the second paragraph.</p>' } },
          { think: { q: 'What is wrong here? `<p>Hello<p>`', a: 'The slash is missing in the second tag. The browser sees two opening tags, so it starts a second paragraph. Correct is `<p>Hello</p>`.' } }
        ]
      },
      {
        title: 'Headings and text',
        body: [
          { word: ['Heading', 'The title of a page or of a part of it. HTML has six levels, from `<h1>` to `<h6>`.'] },
          'The number is the **level**, not the size. `<h1>` is the title of the whole page. `<h2>` is the title of a part. `<h3>` is a part inside an `<h2>` part.',
          { lines: { lang: 'html', rows: [
            ['<h1>Learn HTML</h1>', 'The title of the page. Use only one.'],
            ['<h2>Text</h2>', 'The title of the first part.'],
            ['<p>Text goes into <strong>paragraphs</strong>.</p>', 'Normal text. `<strong>` marks an important word. The browser shows it bold.'],
            ['<h2>Links</h2>', 'The title of the next part.']
          ] } },
          'Line breaks in your code do not matter. The browser shows any number of spaces and line breaks as one space. For a new paragraph, you need a new `<p>`.',
          { think: { q: 'You want a small title for a main part of the page. Do you choose `<h2>` or `<h4>`?', a: '`<h2>`, because it is a main part. The level comes from the structure. You make it smaller later with CSS.' } }
        ]
      },
      {
        title: 'Lists',
        body: [
          'Use a list when you have several items of the same kind. There are two kinds:',
          { list: ['`<ul>` is an **unordered list**. It has bullet points.', '`<ol>` is an **ordered list**. It has numbers. Use it when the order matters.'] },
          'In both, each item is an `<li>`, which stands for list item.',
          { lines: { lang: 'html', rows: [
            ['<ul>', 'The list starts.'],
            ['  <li>HTML</li>', 'The first item.'],
            ['  <li>CSS</li>', 'The second item.'],
            ['</ul>', 'The list ends.']
          ] } },
          { word: ['Nesting', 'Writing one element inside another. Here the `<li>` elements are inside the `<ul>`.'] },
          'The inner element must be closed before the outer one. The spaces at the start of a line are only there to make the code easier to read.',
          { play: { id: 'list', title: 'Try it', task: 'Add a third item. Then change `ul` to `ol` in both tags and look at the result.', html: '<ul>\n  <li>HTML</li>\n  <li>CSS</li>\n</ul>', solution: '<ol>\n  <li>HTML</li>\n  <li>CSS</li>\n  <li>JavaScript</li>\n</ol>' } },
          { think: { q: 'Which list do you use for instructions that must be followed in order?', a: '`<ol>`, because the order matters.' } }
        ]
      },
      {
        title: 'Links and attributes',
        body: [
          'A link needs a text and an address. The text is the content, as always. The address goes **inside the opening tag**, in an attribute.',
          { word: ['Attribute', 'Extra information in the opening tag. It is written as `name="value"`.'] },
          { figure: 'link' },
          { lines: { lang: 'html', rows: [
            ['<a href="/about">About us</a>', 'A link to another page of the same website.'],
            ['<a href="https://example.com">Example</a>', 'A link to another website. Here you write the full URL.']
          ] } },
          '`a` stands for anchor, and `href` for hypertext reference. You only have to remember this: **`href` holds the address**.',
          { think: { q: 'What is missing in `<a>About us</a>`?', a: 'The attribute `href`. Without an address, it is not a link that you can use.' } }
        ]
      },
      {
        title: 'Link or button?',
        body: [
          'You can press both, but they have different jobs:',
          { list: ['A **link** `<a>` takes the user to another page or another place.', 'A **button** `<button>` does something on the page, such as saving or deleting.'] },
          { lines: { lang: 'html', rows: [
            ['<a href="/profile">Profile</a>', 'Goes to the profile page.'],
            ['<button type="button">Save</button>', 'Saves something. For that, you need JavaScript, which comes in a later guide.']
          ] } },
          { demo: 0 },
          { think: { q: '"Log out" and "Go to settings": which one is the button?', a: '"Log out" is the button, because it does something. "Go to settings" is a link, because it leads to another page.' } }
        ]
      },
      {
        title: 'Images',
        body: [
          { lines: { lang: 'html', rows: [
            ['<img src="cat.jpg" alt="A white cat on a chair">', '`src` is the image file. `alt` is a text that describes the image.']
          ] } },
          '`<img>` has no closing tag, because it has no content. Such an element is called a **void element**.',
          { word: ['Alt text', 'The text in `alt`. It is used when the image cannot be seen.'] },
          'That happens in two cases: the image does not load, or the user is blind and a program reads the page aloud. So write what is **in** the image.',
          { play: { id: 'photo', title: 'Try it', task: 'The file `cat.jpg` does not exist here, so the browser shows the alt text. Change the alt text. Then delete it and compare.', html: '<p>My cat:</p>\n<img src="cat.jpg" alt="A white cat on a chair">' } },
          'Add the size as well: `width="600" height="400"`. Then the browser keeps the space free, and the page does not jump when the image arrives.',
          { think: { q: 'Which alt text is better, "image1" or "A red bicycle in front of a house"?', a: 'The second one. It tells people what they would see. "image1" tells them nothing.' } }
        ]
      },
      {
        title: 'Tables',
        body: [
          'Use a table when each value belongs to a row **and** to a column. If you only have items one below the other, use a list.',
          'You write a table row by row:',
          { lines: { lang: 'html', rows: [
            ['<table>', 'The table starts.'],
            ['  <tr>', 'A row starts. `tr` stands for table row.'],
            ['    <th>Name</th> <th>Age</th>', 'Two heading cells. `th` stands for table heading.'],
            ['  </tr>', 'The row ends.'],
            ['  <tr>', 'The next row starts.'],
            ['    <td>Asha</td> <td>25</td>', 'Two normal cells. `td` stands for table data.'],
            ['  </tr>', 'The row ends.'],
            ['</table>', 'The table ends.']
          ] } },
          { figure: 'table' },
          { play: { id: 'table', title: 'Try it', task: 'Add one more row: Ravi, 31.', html: '<table>\n  <tr>\n    <th>Name</th> <th>Age</th>\n  </tr>\n  <tr>\n    <td>Asha</td> <td>25</td>\n  </tr>\n</table>', solution: '<table>\n  <tr>\n    <th>Name</th> <th>Age</th>\n  </tr>\n  <tr>\n    <td>Asha</td> <td>25</td>\n  </tr>\n  <tr>\n    <td>Ravi</td> <td>31</td>\n  </tr>\n</table>' } },
          { think: { q: 'You want to show five names and nothing else. Table or list?', a: 'A list. There are no columns.' } }
        ]
      },
      {
        title: 'The basic structure of an HTML file',
        body: [
          'Until now you wrote only the content. A complete file also needs these lines around it. They are nearly the same in every HTML file, so you can copy them.',
          { lines: { title: 'index.html', lang: 'html', rows: [
            ['<!doctype html>', 'Tells the browser that this is modern HTML. Always the first line.'],
            ['<html lang="en">', 'Contains the whole page. `lang` is the language of the text.'],
            ['<head>', 'Starts the part with information for the browser. It is not shown on the page.'],
            ['  <meta charset="utf-8">', 'Makes sure that all letters and symbols are shown correctly.'],
            ['  <meta name="viewport" content="width=device-width">', 'Makes the page fit the width of a phone.'],
            ['  <title>Learn HTML</title>', 'The text on the browser tab.'],
            ['</head>', 'Ends the head.'],
            ['<body>', 'Starts the part that the user sees.'],
            ['  <h1>Learn HTML</h1>', 'Your content goes here.'],
            ['</body>', 'Ends the body.'],
            ['</html>', 'Ends the page.']
          ] } },
          '**Remember:** the head is information for the browser. The body is what the user sees.',
          { think: { q: 'What is the difference between `<title>` and `<h1>`?', a: '`<title>` is in the head and shows up on the browser tab. `<h1>` is in the body and shows up on the page.' } }
        ]
      },
      {
        title: 'Semantic HTML',
        body: [
          { word: ['Semantic HTML', 'Choosing each element by its meaning, and not by how it looks.'] },
          'You could make a paragraph big and bold, and it would look like a heading. But it would still be a paragraph. The browser, search engines and screen readers would not know that it is a heading.',
          { word: ['Screen reader', 'A program that reads a page aloud, for people who cannot see it.'] },
          'A screen reader can list all headings of a page and jump to one of them. That only works with real headings:',
          { demo: 1 },
          'There are also semantic elements for the large areas of a page:',
          { figure: 'areas' },
          { think: { q: 'Two pages look exactly the same. Can one of them still be the better one?', a: 'Yes, the one with the right elements. Screen readers and search engines understand it, and links and buttons work with the keyboard.' } }
        ]
      }
    ],
    walk: [
      'This is a complete page with nearly everything from the steps. Go through it line by line, and say what each line does.',
      { code: { label: 'index.html', lang: 'html', src: '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width">\n  <title>Learn HTML</title>\n</head>\n<body>\n  <h1>Learn HTML</h1>\n  <p>HTML gives a page its <strong>structure</strong>.</p>\n\n  <h2>What to learn next</h2>\n  <ol>\n    <li>CSS</li>\n    <li>JavaScript</li>\n  </ol>\n\n  <h2>Students</h2>\n  <table>\n    <tr>\n      <th>Name</th> <th>Age</th>\n    </tr>\n    <tr>\n      <td>Asha</td> <td>25</td>\n    </tr>\n  </table>\n\n  <img src="cat.jpg" alt="A white cat on a chair">\n  <p><a href="/about">About us</a></p>\n</body>\n</html>', notes: [
        '**Lines 1 to 7** are the basic structure from step 8. They are for the browser.',
        '**From `<body>` on** comes the content: a heading and a paragraph, then two parts with an `<h2>` each, then an image and a link.'
      ] } },
      'Now write a page yourself. You may look at the steps above.',
      { play: { id: 'own', title: 'Your own page', task: 'Write: your name as `<h1>`, one paragraph about you, an `<h2>` "Skills", a list with three skills, and a link to any website.', html: '<h1></h1>\n', solution: '<h1>Asha</h1>\n<p>I am learning frontend development.</p>\n\n<h2>Skills</h2>\n<ul>\n  <li>HTML</li>\n  <li>CSS</li>\n  <li>JavaScript</li>\n</ul>\n\n<p><a href="https://developer.mozilla.org">MDN</a></p>' } },
      'Links do not open inside this box. That is normal.'
    ],
    mistakes: [
      { wrong: 'Forgetting the slash: `<p>Hello<p>`', right: '`<p>Hello</p>`' },
      { wrong: 'Choosing `<h3>` because its size looks right.', right: 'Choose the heading by its level. Change the size with CSS.' },
      { wrong: 'A link with the text "click here".', right: 'Write where the link goes, such as "About us". People who hear only the links must understand them too.' },
      { wrong: 'An image without `alt`.', right: 'Always write `alt`. Describe what is in the image.' },
      { wrong: 'A link for an action: `<a href="#">Save</a>`', right: 'Use `<button type="button">Save</button>`. A link is for going somewhere.' },
      { wrong: 'Writing the visible title of the page into `<title>`.', right: '`<title>` is only for the browser tab. The visible title is the `<h1>`.' }
    ],
    figures: [
      {
        id: 'whole', viewBox: '0 0 360 262', title: 'The most important elements',
        desc: 'Six elements with their names. Heading: h1 to h6. Paragraph: p. List: ul or ol. Link: a. Image: img. Table: table.',
        caption: 'Six kinds of content, and the element for each of them.',
        svg: `${[['Heading', 'h1', 'f-blue'], ['Paragraph', 'p', 'f-grey'], ['List', 'ul', 'f-yellow'], ['Link', 'a', 'f-cyan'], ['Image', 'img', 'f-green'], ['Table', 'table', 'f-purple']].map(([t, k, c], n) => `<rect class="${c}" x="24" y="${8 + n * 42}" width="170" height="34" rx="6"/>${T(109, 30 + n * 42, t, 'd-bold d-mid')}${L(`M204 ${25 + n * 42} H244`)}${T(256, 30 + n * 42, `&lt;${k}&gt;`, 'd-mono d-bold')}`).join('')}`
      },
      {
        id: 'tag', viewBox: '0 0 360 120', title: 'The three pieces of an element',
        desc: 'The opening tag, p in angle brackets. Then the content, Hello. Then the closing tag, slash p in angle brackets. All three together are one element.',
        caption: 'All three parts together are one **element**.',
        svg: `${B(10, 14, 90, 48, 'f-blue', '&lt;p&gt;')}${B(108, 14, 136, 48, 'f-grey', 'Hello')}${B(252, 14, 98, 48, 'f-blue', '&lt;/p&gt;')}${T(55, 84, 'opening tag')}${T(176, 84, 'content')}${T(301, 84, 'closing tag')}${L('M10 96 V104 H350 V96')}`
      },
      {
        id: 'link', viewBox: '0 0 360 150', title: 'The pieces of a link',
        desc: 'The opening tag a with the attribute href equals /about, then the content About us, then the closing tag. Below: the attribute holds the address, and the content is the text that people see.',
        caption: 'The attribute holds the address. The content is the text of the link.',
        svg: `${B(8, 14, 152, 44, 'f-yellow', '&lt;a href="/about"&gt;')}${B(166, 14, 124, 44, 'f-green', 'About us')}${B(296, 14, 56, 44, 'f-grey', '&lt;/a&gt;')}${L('M84 60 V84')}${L('M228 60 V84')}${T(84, 104, 'the address', 'd-bold d-mid')}${T(84, 124, 'not visible', 'd-dim d-small d-mid')}${T(228, 104, 'the link text', 'd-bold d-mid')}${T(228, 124, 'visible', 'd-dim d-small d-mid')}`
      },
      {
        id: 'table', viewBox: '0 0 360 160', title: 'The same table as a picture',
        desc: 'Two rows and two columns. The first row holds the headings Name and Age. The second row holds the cells Asha and 25. At the left of each row stands tr, because a tr is one whole row.',
        caption: 'Blue cells are `th`, grey cells are `td`. Each row is a `tr`.',
        svg: `${T(28, 46, 'tr', 'd-mono d-bold d-mid')}${T(28, 112, 'tr', 'd-mono d-bold d-mid')}${B(60, 14, 140, 54, 'f-blue', 'Name', 'th')}${B(208, 14, 140, 54, 'f-blue', 'Age', 'th')}${B(60, 80, 140, 54, 'f-grey', 'Asha', 'td')}${B(208, 80, 140, 54, 'f-grey', '25', 'td')}`
      },
      {
        id: 'areas', viewBox: '0 0 360 230', title: 'The areas of a page',
        desc: 'From top to bottom: header with the logo and name, nav with the menu, main with the content of the page, and footer with contact and legal links.',
        caption: 'The four areas of a typical page. The content goes into `<main>`.',
        svg: `${B(20, 10, 320, 44, 'f-blue', '&lt;header&gt;', 'logo and name')}${B(20, 62, 320, 44, 'f-yellow', '&lt;nav&gt;', 'the menu with links')}${B(20, 114, 320, 56, 'f-green', '&lt;main&gt;', 'the content of this page')}${B(20, 178, 320, 44, 'f-grey', '&lt;footer&gt;', 'contact and legal links')}`
      }
    ],
    demos: [
      {
        title: 'Link or button?',
        intro: 'Read the job, then choose the right element.',
        markup: `<div class="demo-stage"><p class="lb-q"></p></div><div class="demo-controls"><button type="button" class="lb-a">Link</button><button type="button" class="lb-b">Button</button><button type="button" class="lb-n">Next one</button></div><p class="demo-readout lb-read" aria-live="polite"></p>`,
        css: '.lb-q{font-size:1.1rem;font-weight:600;margin:0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const LIST = [
            ['Go to the contact page', 'a', 'It leads to another page.'],
            ['Delete a message', 'b', 'It does something, and you stay on the page.'],
            ['Open the website of a friend', 'a', 'It leads to another website.'],
            ['Switch to dark mode', 'b', 'It changes something on the page.'],
            ['Send a form', 'b', 'It does something with your input.']
          ];
          let at = 0;
          function show() { G.put($('.lb-q'), (at + 1) + ' of ' + LIST.length + ': ' + LIST[at][0]); G.put($('.lb-read'), 'What do you choose?'); }
          function pick(mine) { const [, right, why] = LIST[at]; G.put($('.lb-read'), (mine === right ? 'Right. ' : 'Not quite, this is a ' + (right === 'a' ? 'link. ' : 'button. ')) + why); }
          $('.lb-a').addEventListener('click', () => pick('a')); $('.lb-b').addEventListener('click', () => pick('b'));
          $('.lb-n').addEventListener('click', () => { at = (at + 1) % LIST.length; show(); }); show();
        },
        read: 'Going somewhere: link. Doing something: button.'
      },
      {
        title: 'What does the screen reader find?',
        intro: 'Switch between the two versions. The page looks the same, but the code is different.',
        markup: `<div class="demo-controls"><button type="button" class="sr-a" aria-pressed="true">Big, bold paragraphs</button><button type="button" class="sr-b" aria-pressed="false">Real headings</button></div><div class="demo-stage"><div class="sr-page" aria-hidden="true"></div></div><p>The code behind it:</p><div class="sr-code"></div><p class="demo-readout sr-read" aria-live="polite"></p>`,
        css: '.sr-code{font:14px/1.6 ui-monospace,Menlo,monospace;white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0 12px}.sr-page{background:#fff;color:#111;border-radius:8px;padding:12px 16px}.sr-page b{display:block;font-size:1.5rem}.sr-page b+span+b{font-size:1.15rem;margin-top:8px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show(real) {
            $('.sr-a').setAttribute('aria-pressed', String(!real)); $('.sr-b').setAttribute('aria-pressed', String(real));
            G.put($('.sr-page'), G.el('b', {}, 'Learn HTML'), G.el('span', {}, 'HTML gives a page its structure.'), G.el('b', {}, 'Links'), G.el('span', {}, 'A link leads to another page.'));
            G.put($('.sr-code'), real ? '<h1>Learn HTML</h1>\n<h2>Links</h2>' : '<p class="big">Learn HTML</p>\n<p class="medium">Links</p>');
            G.put($('.sr-read'), real ? 'The screen reader finds 2 headings: "Learn HTML" and "Links". The user can jump straight to "Links".' : 'The screen reader finds 0 headings. The user has to listen to the whole page to find "Links".');
          }
          $('.sr-a').addEventListener('click', () => show(false)); $('.sr-b').addEventListener('click', () => show(true)); show(false);
        },
        read: 'Only real headings can be found. Search engines use them too.'
      }
    ],
    takeaways: [
      'HTML tells the browser what each part of a page is.',
      'An element has an opening tag, content and a closing tag: `<p>Hello</p>`.',
      'Choose a heading by its level. Use one `<h1>` per page.',
      '`<ul>` is a list with bullet points, `<ol>` one with numbers. Each item is an `<li>`.',
      'A link goes somewhere. A button does something.',
      'Every image needs an `alt` attribute.',
      'Use a table only for data with rows **and** columns.'
    ],
    words: [
      ['HTML', 'The language in which web pages are written.'], ['Tag', 'A name in angle brackets, such as `<p>`.'], ['Element', 'Opening tag, content and closing tag together.'], ['Heading', 'A title, from `<h1>` to `<h6>`.'], ['Nesting', 'One element inside another.'], ['Attribute', 'Extra information in a tag, such as `href="/about"`.'], ['Alt text', 'A text that describes an image.'], ['Screen reader', 'A program that reads a page aloud.'], ['Semantic HTML', 'Choosing elements by their meaning.']
    ],
    quiz: [
      ['What is the difference between a tag and an element?', 'A tag is only `<p>` or `</p>`. The element is everything together: `<p>Hello</p>`.'],
      ['Which elements do you need for a list with bullet points and two items?', 'One `<ul>`, and inside it two `<li>`.'],
      ['Where does the address of a link go?', 'Into the attribute `href`: `<a href="/about">`.'],
      ['Why does `<img>` have no closing tag?', 'Because it has no content. It is a void element.'],
      ['"Delete": link or button?', 'A button, because it does something.'],
      ['What belongs in the `<head>`, and what in the `<body>`?', 'The head holds information for the browser, such as the title of the tab. The body holds what the user sees.'],
      ['Why is a bold paragraph not a heading?', 'It only looks like one. Screen readers and search engines still see a paragraph.']
    ],
    deeper: [
      { title: 'When `alt` should be empty', body: [
        'Some images are only decoration, such as a line between two parts. For these, write `alt=""`. The screen reader then skips the image.',
        'Do not leave `alt` out. Then some screen readers read out the name of the file.'
      ] },
      { title: 'Tables that everybody can follow', body: [
        { lines: { lang: 'html', rows: [
          ['<caption>Students</caption>', 'The title of the table. It stands directly after `<table>`.'],
          ['<th scope="col">Age</th>', 'The heading of a **column**.'],
          ['<th scope="row">Asha</th>', 'The heading of a **row**.']
        ] } },
        'With `scope`, a screen reader can say "Asha, Age, 25" and not only "25". For large tables, you also put the rows into `<thead>` and `<tbody>`.'
      ] },
      { title: 'div, span and ARIA', body: [
        '`<div>` and `<span>` are boxes without any meaning. Use them when you need a box only for the design. If there is an element with a meaning, take that one.',
        'ARIA is a set of extra attributes, such as `role="button"`. It changes what a screen reader **says**, but it adds no behaviour. So `<button>` is nearly always better than `<div role="button">`.'
      ] }
    ],
    say: [
      'Semantic HTML means that I choose elements by their meaning: headings for headings, a list for a list, a nav for the menu. It looks the same without it. But then screen readers and search engines cannot understand the structure.',
      'The right element also brings its behaviour with it. A real button can be reached with the Tab key and works with Enter and Space. A div with a click handler can do none of that until I build it myself.',
      'I use a link when the user goes somewhere, and a button when something happens on the page. Images get an alt text, or an empty one if they are only decoration.'
    ],
    follow: [
      ['Can a page have more than one `<h1>`?', 'The browser allows it. But one per page is the usual advice, because it is the name of the page. For parts of the page, use `<h2>` and below.'],
      ['What does the browser do if you forget a closing tag?', 'It does not stop with an error. It repairs your HTML by its own rules, and the result may not be what you meant. In the Elements panel you can see what it made of it.'],
      ['What is `<section>` for, compared to `<div>`?', '`<section>` is a part of the page with its own topic, and it normally starts with a heading. `<div>` is only a box for the design.'],
      ['Why write `type="button"` on a button?', 'Because inside a form, a button without `type` sends the form. That is surprising if it was only meant to open a menu.']
    ],
    prereqs: [['page-load', 'what the browser does with your HTML file']],
    related: ['html-forms', 'css-basics', 'accessibility-basics', 'semantic-html-landmarks'],
    staff: ['Build the right elements into shared components, so that nobody has to remember them.', 'Use ARIA only for what HTML does not have.', 'Check a page with the keyboard, and not only by looking at it.'],
    sources: [
      ['MDN: Basic HTML syntax', 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Basic_HTML_syntax'],
      ['MDN: The heading elements', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/Heading_Elements'],
      ['MDN: The img element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img'],
      ['MDN: The th element and scope', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/th'],
      ['MDN: The button element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button']
    ],
    portal: {
      good: [
        'Choose elements by meaning: one `<h1>`, headings by level, real lists, `<nav>` and `<main>` for the areas. The browser and screen readers then understand the page.',
        'A link goes somewhere, and a button does something. Pictures need `alt`, and tables are for things with rows and columns.'
      ],
      code: { lang: 'html', tags: ['html', 'semantics', 'accessibility'], src: '<h1>Learn HTML</h1>\n<p>HTML gives a page its structure.</p>\n\n<h2>What to learn next</h2>\n<ol>\n  <li>CSS</li>\n  <li>JavaScript</li>\n</ol>\n\n<img src="cat.jpg" alt="A white cat on a chair" width="600" height="400">\n<a href="/about">About us</a>' }
    }
  });
})();
