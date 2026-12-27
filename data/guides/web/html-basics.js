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
    goal: 'In this guide you write a real web page yourself: a small site for a tea stall. You start with one line. At the end you have a title, a list, a link, a photo and a price table, and you know what every single line does.',
    ask: ['What does semantic HTML mean, and why does it matter?', 'When do you use a link, and when a button?', 'What belongs in the `alt` text of a picture?', 'When is a table the right choice?'],
    plain: 'I want to write a web page. How do I tell the browser what is a title, what is a list and what is a link?',
    start: {
      know: 'You need no programming for this. You only type text and put small marks around it.',
      need: 'Nothing to install. In this guide there are boxes with code that you can change. The result shows up right below them, on your phone too.'
    },
    analogy: {
      title: 'asking a friend to make a poster',
      paras: ['You hand a friend a sheet of paper and say: "Make this into a poster." Your friend asks: "Which line is the title? Which one is normal text?"', 'A browser has exactly the same question. It gets your text, but it cannot guess what is what. So you tell it, by putting small **labels** around the text. These labels are HTML.']
    },
    big: [
      'This is the page that you will build. On the left is what people see. On the right is the label that tells the browser what it is.',
      { figure: 'whole' },
      'You do not have to understand the labels yet. The steps below add them one by one.'
    ],
    lesson: [
      {
        title: 'Your first line',
        body: [
          'We start with two lines: the name of the stall and one sentence. Each one gets a label, so that the browser knows what it is.',
          { lines: { lang: 'html', rows: [
            ['<h1>Corner Tea Stall</h1>', '"This is the main title of the page."'],
            ['<p>Fresh tea, made all day.</p>', '"This is a paragraph." That means normal text.']
          ] } },
          { word: ['HTML', 'The language of these labels. With it, you tell the browser what each part of your page **is**.'] },
          'That is already a web page. Try it. Change the name of the stall to your own name and look below.',
          { play: { id: 'first', title: 'Your first web page', task: 'Change the text between the labels. You cannot break anything.', html: '<h1>Corner Tea Stall</h1>\n<p>Fresh tea, made all day.</p>' } },
          'Did you notice that the title is big and the paragraph is small? You never asked for that. The browser did it, because it now knows which one is the title.'
        ]
      },
      {
        title: 'How a label works',
        body: [
          'Look at one line slowly. It has three pieces:',
          { figure: 'tag' },
          { word: ['Tag', 'One of the labels in pointed brackets. `<p>` opens a paragraph, and `</p>` closes it. The only difference is the slash `/`.'] },
          { word: ['Element', 'The whole thing together: opening tag, text, closing tag.'] },
          'Think of a box with a lid. You open the box, put something in, and close it. If you forget to close it, the browser has to guess where the box ends.',
          { think: { q: 'What is wrong here? `<h1>Corner Tea Stall<h1>`', a: 'The slash is missing in the second tag. So the browser does not see "close the title". It sees "open another title". The correct line ends with `</h1>`.' } },
          'One more surprise. The browser does not care about your line breaks. Press Enter ten times in your code, and you still see only one space. If you want a new paragraph, you need a new `<p>`.',
          { think: { q: 'You write two sentences on two lines, inside one `<p>`. How does it look on the page?', a: 'They stand next to each other in one paragraph. The line break in your code counts as a space.' } }
        ]
      },
      {
        title: 'Titles, smaller titles and text',
        body: [
          'A longer page needs more than one title. Think of a book. It has one name on the cover, and each chapter has its own title. HTML has the same thing, with numbers.',
          { lines: { lang: 'html', rows: [
            ['<h1>Corner Tea Stall</h1>', 'The name on the cover. Use one per page.'],
            ['<h2>Our menu</h2>', 'A chapter.'],
            ['<h3>Cold drinks</h3>', 'A smaller part **inside** that chapter.'],
            ['<p>All our tea is <strong>fresh</strong>.</p>', 'A paragraph. The word inside `<strong>` is important, so it is shown bold.']
          ] } },
          { word: ['Heading', 'The proper name for a title in HTML. There are six levels, from `<h1>` to `<h6>`.'] },
          { think: { q: 'After the menu comes a part called "Opening hours". Is it an `<h2>` or an `<h3>`?', a: 'An `<h2>`. It is a chapter of its own and not a part of the menu.' } }
        ]
      },
      {
        title: 'Making a list',
        body: [
          'The menu has three drinks. That is a list, so tell the browser that it is a list:',
          { lines: { lang: 'html', rows: [
            ['<ul>', '"Here begins a list." The letters stand for **unordered list**: one with dots.'],
            ['  <li>Ginger tea</li>', '"One item of the list." The letters stand for **list item**.'],
            ['  <li>Lemon tea</li>', 'The second item.'],
            ['  <li>Milk tea</li>', 'The third item.'],
            ['</ul>', '"The list ends here."']
          ] } },
          'This is new: there are elements **inside** another element. It is like small boxes in a big box. You close the small ones first, and the big one at the end.',
          { word: ['Nesting', 'Putting one element inside another.'] },
          'The spaces at the start of the lines are only for you. They make it easy to see what is inside what.',
          { play: { id: 'list', title: 'Change the menu', task: 'First add a fourth drink. Then change `ul` to `ol` in both places and see what happens to the dots.', html: '<h2>Our menu</h2>\n<ul>\n  <li>Ginger tea</li>\n  <li>Lemon tea</li>\n  <li>Milk tea</li>\n</ul>', solution: '<h2>Our menu</h2>\n<ol>\n  <li>Ginger tea</li>\n  <li>Lemon tea</li>\n  <li>Milk tea</li>\n  <li>Mint tea</li>\n</ol>' } },
          'With `<ol>`, you get numbers. It stands for **ordered list**. Use it when the order matters, for example for the steps of a recipe.'
        ]
      },
      {
        title: 'Adding a link',
        body: [
          'A link needs two things: the words that people tap, and the address where it goes. The words stand between the tags, as always. But where do you put the address? **Inside** the opening tag:',
          { lines: { lang: 'html', rows: [
            ['<a href="/hours">Opening hours</a>', 'People see "Opening hours". A tap takes them to the page `/hours`.']
          ] } },
          { figure: 'link' },
          { word: ['Attribute', 'Extra information inside an opening tag. It always looks like this: a name, `=`, and a value in quotation marks.'] },
          'The `a` stands for **anchor**, and `href` holds the address. You do not have to like these names. You will have typed them so often after a week that you stop noticing them.',
          { think: { q: 'What is wrong with this link? `<a href="/hours"></a>`', a: 'There are no words between the tags, so there is nothing to see and nothing to tap.' } }
        ]
      },
      {
        title: 'Link or button?',
        body: [
          'There is another thing that people can tap: a button.',
          { lines: { lang: 'html', rows: [
            ['<a href="/hours">Opening hours</a>', 'Takes you **somewhere**. The address changes.'],
            ['<button type="button">Add to order</button>', '**Does** something. You stay on the page.']
          ] } },
          'A button does nothing by itself yet. You need a little JavaScript for that, and there is a guide for it later. For now, only learn to choose the right one.',
          'The question is always the same: does it **take me somewhere**, or does it **do something here**?',
          { demo: 0 }
        ]
      },
      {
        title: 'Adding a photo',
        body: [
          { lines: { lang: 'html', rows: [
            ['<img src="tea.jpg" alt="A glass of ginger tea">', '`src` says which file to show. `alt` says in words what is in the photo.']
          ] } },
          'Do you see what is missing? There is no `</img>`. A photo has no text inside it, so there is nothing to close.',
          'And why the words in `alt`? The photo may fail to load. And some people cannot see it, so a program reads the page to them. In both cases, these words take the place of the photo.',
          { word: ['Alt text', 'The words in `alt`. They stand in for a photo that somebody cannot see.'] },
          { play: { id: 'photo', title: 'A photo that does not arrive', task: 'There is no file `tea.jpg` here, on purpose. So you see what your visitors see when a photo fails. Change the `alt` text, then delete it.', html: '<h2>Tea of the day</h2>\n<img src="tea.jpg" alt="A glass of ginger tea">\n<p>Today with a little honey.</p>' } },
          { think: { q: 'Which alt text is better for the photo: "photo1", "image of tea", or "A glass of ginger tea with a slice of lemon"?', a: 'The last one. Imagine reading the page to a friend on the phone. You would say what is **in** the photo, and not the name of the file.' } },
          'Later you will also write the size, like this: `width="600" height="400"`. Then the browser keeps the right space free, and the page does not jump when the photo arrives.'
        ]
      },
      {
        title: 'Adding a price table',
        body: [
          'Now the prices. Each drink has a small and a large size. So every number belongs to **two** things: a drink and a size. That is when you need a table.',
          'You write a table row by row, from top to bottom, the way you would write it on paper.',
          { lines: { lang: 'html', rows: [
            ['<table>', '"Here begins a table."'],
            ['  <tr>', '"A new row." The letters stand for **table row**.'],
            ['    <th>Drink</th> <th>Small</th> <th>Large</th>', 'Three cells with **headings**. `th` stands for table heading.'],
            ['  </tr>', 'The first row is finished.'],
            ['  <tr>', 'The next row.'],
            ['    <th>Ginger tea</th> <td>10</td> <td>15</td>', 'The name of the row, then two normal cells. `td` stands for table data.'],
            ['  </tr>', 'The second row is finished.'],
            ['</table>', '"The table ends here."']
          ] } },
          { figure: 'table' },
          { play: { id: 'table', title: 'Add a drink', task: 'Add a third row for lemon tea: 12 for a small one, 18 for a large one. Tip: copy the last row and change it.', html: '<table>\n  <tr>\n    <th>Drink</th> <th>Small</th> <th>Large</th>\n  </tr>\n  <tr>\n    <th>Ginger tea</th> <td>10</td> <td>15</td>\n  </tr>\n</table>', solution: '<table>\n  <tr>\n    <th>Drink</th> <th>Small</th> <th>Large</th>\n  </tr>\n  <tr>\n    <th>Ginger tea</th> <td>10</td> <td>15</td>\n  </tr>\n  <tr>\n    <th>Lemon tea</th> <td>12</td> <td>18</td>\n  </tr>\n</table>' } },
          { think: { q: 'You want to show three drinks without any prices. Table or list?', a: 'A list. A table is for things that have a row **and** a column.' } }
        ]
      },
      {
        title: 'The frame around your page',
        body: [
          'So far you have written only the part that people see. A complete file also needs a frame around it. It is nearly the same on every website in the world, so you can copy it.',
          { lines: { title: 'index.html', lang: 'html', rows: [
            ['<!doctype html>', '"This is a modern web page." Always the first line.'],
            ['<html lang="en">', 'Everything else is inside this one. `lang` says which language you write in.'],
            ['<head>', 'Here begins the part that visitors do **not** see on the page.'],
            ['  <meta charset="utf-8">', '"My text may contain any letters and symbols, such as ₹, é or తెలుగు."'],
            ['  <meta name="viewport" content="width=device-width">', '"On a phone, use the width of the phone." Without it, everything is tiny.'],
            ['  <title>Corner Tea Stall</title>', 'The name on the browser tab.'],
            ['</head>', 'The invisible part ends here.'],
            ['<body>', 'Here begins what people **see**.'],
            ['  <h1>Corner Tea Stall</h1>', 'And this is your page, as before.'],
            ['</body>', 'The visible part ends here.'],
            ['</html>', 'The end of the file.']
          ] } },
          'You do not have to learn this by heart. Remember only this: **head** is for the browser, and **body** is for people.',
          { think: { q: 'Somebody writes `<title>Corner Tea Stall</title>` and wonders why no big title shows up on the page. Why?', a: '`<title>` is in the head. It is only the name on the tab. For a title **on** the page, you need an `<h1>` in the body.' } }
        ]
      },
      {
        title: 'Why the right label matters',
        body: [
          'You could cheat. You could make a normal paragraph big and bold, and it would look like a title. So why bother with `<h1>`?',
          'Because not everybody looks at your page. People who cannot see use a program that reads it aloud. It can jump from heading to heading, the way your eyes do. But it finds only **real** headings.',
          { word: ['Screen reader', 'A program that reads a page aloud, for people who cannot see it.'] },
          'Try it. Both pages look the same. See what the screen reader finds.',
          { demo: 1 },
          'The same idea works for the big areas of a page. There are labels for them too:',
          { figure: 'areas' },
          { word: ['Semantic HTML', 'Choosing each element by what it **means**, and not by how it looks. That is all this famous term says.'] }
        ]
      }
    ],
    walk: [
      'Here is the finished page of the tea stall. There is nothing new in it. Try to say for each line what it does. If you get stuck, go back to that step.',
      { code: { label: 'index.html, the whole page', lang: 'html', src: '<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width">\n  <title>Corner Tea Stall</title>\n</head>\n<body>\n  <h1>Corner Tea Stall</h1>\n  <p>Fresh tea, made all day.</p>\n  <img src="tea.jpg" alt="A glass of ginger tea">\n\n  <h2>Our menu</h2>\n  <ul>\n    <li>Ginger tea</li>\n    <li>Lemon tea</li>\n  </ul>\n\n  <h2>Prices</h2>\n  <table>\n    <tr>\n      <th>Drink</th> <th>Small</th> <th>Large</th>\n    </tr>\n    <tr>\n      <th>Ginger tea</th> <td>10</td> <td>15</td>\n    </tr>\n  </table>\n\n  <p>See our <a href="/hours">opening hours</a>.</p>\n</body>\n</html>', notes: [
        '**Lines 1 to 7** are the frame. They are for the browser.',
        '**From `<body>` on** you see the page as visitors see it: name, sentence, photo, menu, prices, link.'
      ] } },
      'Now write a page on your own. Do not copy. Look things up above when you need them, because everybody does that.',
      { play: { id: 'own', title: 'A page about you', task: 'Write a page with: your name as the main heading, one sentence about you, a smaller heading "Things I like", a list with three of them, and a link to your favourite website.', html: '<h1></h1>\n', solution: '<h1>Asha</h1>\n<p>I sell tea and I am learning to build websites.</p>\n\n<h2>Things I like</h2>\n<ul>\n  <li>Cricket</li>\n  <li>Old films</li>\n  <li>Ginger tea</li>\n</ul>\n\n<p>I read a lot on <a href="https://www.wikipedia.org">Wikipedia</a>.</p>' } },
      'Links do not open inside this little box, so do not worry if a tap does nothing.',
      { callout: { kind: 'tip', title: 'Make it a real file (on a computer)', paras: ['Open a text editor, paste the whole page from above, and save it as `index.html`. Then double-click the file. Your browser opens it, and that is your own web page.'] } }
    ],
    mistakes: [
      { wrong: 'Choosing `<h3>` because you like its size.', right: 'Choose the number by the **level**: is this a chapter, or a part of a chapter? The size is changed later with CSS.' },
      { wrong: '`To see our opening hours, click <a href="/hours">here</a>.`', right: '`See our <a href="/hours">opening hours</a>.` The link itself says where it goes, even if somebody reads only the links.' },
      { wrong: 'Forgetting the slash: `<p>Fresh tea<p>`', right: '`<p>Fresh tea</p>`. Without the slash, you open a second paragraph and do not close the first.' },
      { wrong: 'A photo without `alt`, because "everybody can see it".', right: 'Photos fail to load, and some people cannot see them. Write what is in the photo.' },
      { wrong: 'A link that does something, like `<a href="#">Add to order</a>`.', right: 'That is a job for a `<button>`. A link takes you somewhere.' },
      { wrong: 'Putting the big title of the page into `<title>`.', right: '`<title>` is only the name on the tab. People see the `<h1>`.' }
    ],
    figures: [
      {
        id: 'whole', viewBox: '0 0 360 262', title: 'The finished page and its labels',
        desc: 'A page with six parts from top to bottom, and the label of each on the right. Corner Tea Stall: h1. Fresh tea, made all day: p. A photo: img. A list of drinks: ul. The prices: table. Opening hours: a.',
        caption: 'Six parts, six labels. That is nearly everything you need for a simple page.',
        svg: `<rect class="f-none" x="6" y="6" width="232" height="250" rx="10"/>${[['Corner Tea Stall', 'h1', 'f-blue'], ['Fresh tea, made all day.', 'p', 'f-grey'], ['a photo', 'img', 'f-green'], ['a list of drinks', 'ul', 'f-yellow'], ['the prices', 'table', 'f-purple'], ['Opening hours', 'a', 'f-cyan']].map(([t, k, c], n) => `<rect class="${c}" x="14" y="${14 + n * 40}" width="216" height="34" rx="6"/>${T(122, 36 + n * 40, t, (n ? 'd-text' : 'd-bold') + ' d-mid')}${L(`M240 ${31 + n * 40} H272`)}${T(280, 36 + n * 40, `&lt;${k}&gt;`, 'd-mono d-bold')}`).join('')}`
      },
      {
        id: 'tag', viewBox: '0 0 360 120', title: 'The three pieces of an element',
        desc: 'The opening tag, p in pointed brackets. Then the text, Fresh tea. Then the closing tag, slash p in pointed brackets. All three together are one element.',
        caption: 'Open, text, close. All three together are one **element**.',
        svg: `${B(10, 14, 90, 48, 'f-blue', '&lt;p&gt;')}${B(108, 14, 136, 48, 'f-grey', 'Fresh tea')}${B(252, 14, 98, 48, 'f-blue', '&lt;/p&gt;')}${T(55, 84, 'open')}${T(176, 84, 'your text')}${T(301, 84, 'close')}${L('M10 96 V104 H350 V96')}`
      },
      {
        id: 'link', viewBox: '0 0 360 150', title: 'The pieces of a link',
        desc: 'The code a href equals /hours, then the words Opening hours, then the closing tag. Below: the address says where it goes, and the words are what people see.',
        caption: 'The address is hidden inside the tag. The words are what people see.',
        svg: `${B(8, 14, 152, 44, 'f-yellow', '&lt;a href="/hours"&gt;')}${B(166, 14, 124, 44, 'f-green', 'Opening hours')}${B(296, 14, 56, 44, 'f-grey', '&lt;/a&gt;')}${L('M84 60 V84')}${L('M228 60 V84')}${T(84, 104, 'where it goes', 'd-bold d-mid')}${T(84, 124, 'nobody sees this', 'd-dim d-small d-mid')}${T(228, 104, 'what people tap', 'd-bold d-mid')}${T(228, 124, 'blue and underlined', 'd-dim d-small d-mid')}`
      },
      {
        id: 'table', viewBox: '0 0 360 160', title: 'The same table as a picture',
        desc: 'Two rows and three columns. The first row holds the headings Drink, Small and Large. The second row holds the heading Ginger tea and the cells 10 and 15. At the left of each row stands tr, because a tr is one whole row.',
        caption: 'Blue cells are headings (`th`). Grey cells are normal ones (`td`). A `tr` is one whole row.',
        svg: `${T(20, 46, 'tr', 'd-mono d-bold d-mid')}${T(20, 112, 'tr', 'd-mono d-bold d-mid')}${B(44, 14, 120, 54, 'f-blue', 'Drink', 'th')}${B(172, 14, 86, 54, 'f-blue', 'Small', 'th')}${B(266, 14, 86, 54, 'f-blue', 'Large', 'th')}${B(44, 80, 120, 54, 'f-blue', 'Ginger tea', 'th')}${B(172, 80, 86, 54, 'f-grey', '10', 'td')}${B(266, 80, 86, 54, 'f-grey', '15', 'td')}`
      },
      {
        id: 'areas', viewBox: '0 0 360 230', title: 'The areas of a page',
        desc: 'From top to bottom: header with the name of the stall, nav with the links Menu, Hours and Contact, main with the real content of the page, and footer with the address.',
        caption: 'Four areas that nearly every page has. You write your own content inside `<main>`.',
        svg: `${B(20, 10, 320, 44, 'f-blue', '&lt;header&gt;', 'the name of the stall')}${B(20, 62, 320, 44, 'f-yellow', '&lt;nav&gt;', 'links: Menu, Hours, Contact')}${B(20, 114, 320, 56, 'f-green', '&lt;main&gt;', 'what this page is really about')}${B(20, 178, 320, 44, 'f-grey', '&lt;footer&gt;', 'address and phone number')}`
      }
    ],
    demos: [
      {
        title: 'Link or button?',
        intro: 'Read what it should do, then choose.',
        markup: `<div class="demo-stage"><p class="lb-q"></p></div><div class="demo-controls"><button type="button" class="lb-a">Link</button><button type="button" class="lb-b">Button</button><button type="button" class="lb-n">Next one</button></div><p class="demo-readout lb-read" aria-live="polite"></p>`,
        css: '.lb-q{font-size:1.1rem;font-weight:600;margin:0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const LIST = [
            ['Go to the page "Contact"', 'a', 'You end up on another page.'],
            ['Put one ginger tea into my order', 'b', 'Something happens, and you stay where you are.'],
            ['Open the menu of the stall next door', 'a', 'It takes you to a different website.'],
            ['Make the text bigger', 'b', 'The page changes, but you do not go anywhere.'],
            ['Send my order', 'b', 'It does something for you.']
          ];
          let at = 0;
          function show() { G.put($('.lb-q'), (at + 1) + ' of ' + LIST.length + ': ' + LIST[at][0]); G.put($('.lb-read'), 'What do you choose?'); }
          function pick(mine) { const [, right, why] = LIST[at]; G.put($('.lb-read'), (mine === right ? 'Right. ' : 'Not quite, this is a ' + (right === 'a' ? 'link. ' : 'button. ')) + why); }
          $('.lb-a').addEventListener('click', () => pick('a')); $('.lb-b').addEventListener('click', () => pick('b'));
          $('.lb-n').addEventListener('click', () => { at = (at + 1) % LIST.length; show(); }); show();
        },
        read: 'Go somewhere: link. Do something: button. That one question is enough for nearly every case.'
      },
      {
        title: 'What does the screen reader find?',
        intro: 'Switch between the two versions. Watch the page first, then the list of headings.',
        markup: `<div class="demo-controls"><button type="button" class="sr-a" aria-pressed="true">Big, bold paragraphs</button><button type="button" class="sr-b" aria-pressed="false">Real headings</button></div><div class="demo-stage"><div class="sr-page" aria-hidden="true"></div></div><p>The code behind it:</p><div class="sr-code"></div><p class="demo-readout sr-read" aria-live="polite"></p>`,
        css: '.sr-code{font:14px/1.6 ui-monospace,Menlo,monospace;white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0 12px}.sr-page{background:#fff;color:#111;border-radius:8px;padding:12px 16px}.sr-page b{display:block;font-size:1.5rem}.sr-page b+span+b{font-size:1.15rem;margin-top:8px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show(real) {
            $('.sr-a').setAttribute('aria-pressed', String(!real)); $('.sr-b').setAttribute('aria-pressed', String(real));
            G.put($('.sr-page'), G.el('b', {}, 'Corner Tea Stall'), G.el('span', {}, 'Fresh tea, made all day.'), G.el('b', {}, 'Our menu'), G.el('span', {}, 'Ginger, lemon and milk tea.'));
            G.put($('.sr-code'), real ? '<h1>Corner Tea Stall</h1>\n<h2>Our menu</h2>' : '<p class="big">Corner Tea Stall</p>\n<p class="medium">Our menu</p>');
            G.put($('.sr-read'), real ? 'The screen reader finds 2 headings: "Corner Tea Stall" and "Our menu". One key press jumps to the menu.' : 'The screen reader finds 0 headings. The only way to the menu is to listen to everything before it.');
          }
          $('.sr-a').addEventListener('click', () => show(false)); $('.sr-b').addEventListener('click', () => show(true)); show(false);
        },
        read: 'The picture never changed. The meaning did. Search engines and other programs read your page in the same way.'
      }
    ],
    takeaways: [
      'HTML is labels around text. They tell the browser what each part **is**.',
      'Open, text, close: `<p>Hello</p>`. Do not forget the slash.',
      'Choose a heading by its level and not by its size. One `<h1>` per page.',
      '`<ul>` makes a list with dots, `<ol>` one with numbers. Each item is an `<li>`.',
      'A link goes somewhere. A button does something.',
      'Every photo that tells people something needs an `alt` text.',
      'Use a table only for things with rows **and** columns.'
    ],
    words: [
      ['HTML', 'Labels that say what each part of a page is.'], ['Tag', 'One label, such as `<p>` or `</p>`.'], ['Element', 'Opening tag, text and closing tag together.'], ['Heading', 'A title, from `<h1>` to `<h6>`.'], ['Nesting', 'One element inside another.'], ['Attribute', 'Extra information in an opening tag, such as `href="/hours"`.'], ['Alt text', 'Words that stand in for a photo.'], ['Screen reader', 'A program that reads pages aloud.'], ['Semantic HTML', 'Choosing elements by what they mean.']
    ],
    quiz: [
      ['What does the slash in `</p>` mean?', '"The paragraph ends here."'],
      ['Which tags do you need for a list with dots and two items?', 'One `<ul>`, and inside it two `<li>`. Every one of them is closed again.'],
      ['Where does the address of a link go?', 'Into the attribute `href`, inside the opening tag: `<a href="/hours">`.'],
      ['Why does `<img>` have no closing tag?', 'Because there is no text inside it. Everything it needs is in its attributes.'],
      ['"Delete this message": link or button?', 'A button. It does something, and you stay on the page.'],
      ['What is the difference between `<title>` and `<h1>`?', '`<title>` is the name on the browser tab. `<h1>` is the main heading that you see on the page.'],
      ['Your text looks like a heading, but it is a bold `<p>`. Who notices?', 'People who use a screen reader. Their program finds no heading there and cannot jump to it.']
    ],
    deeper: [
      { title: 'When `alt` should be empty', body: [
        'Some pictures say nothing: a line between two parts, or a pattern in the background. For these, write `alt=""`. The screen reader then skips the picture.',
        'Do not simply leave `alt` out. Then the screen reader knows that there is a picture, but not what it is, and may read out the name of the file.'
      ] },
      { title: 'Tables that everybody can follow', body: [
        { lines: { lang: 'html', rows: [
          ['<caption>Prices in rupees</caption>', 'The title of the table. It stands directly after `<table>`.'],
          ['<th scope="col">Small</th>', '"I am the heading of this **column**."'],
          ['<th scope="row">Ginger tea</th>', '"I am the heading of this **row**."']
        ] } },
        'With `scope`, a screen reader can say "Ginger tea, Small, 10" and not only "10". For large tables, you also put the rows into `<thead>` and `<tbody>`.'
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
      ['Why write `type="button"` on a button?', 'Because inside a form, a button without `type` sends the form. That is surprising if it was only meant to add one tea.']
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
      code: { lang: 'html', tags: ['html', 'semantics', 'accessibility'], src: '<h1>Corner Tea Stall</h1>\n<p>Fresh tea, made all day.</p>\n\n<h2>Our menu</h2>\n<ul>\n  <li>Ginger tea</li>\n  <li>Lemon tea</li>\n</ul>\n\n<img src="tea.jpg" alt="A glass of ginger tea" width="600" height="400">\n<a href="/hours">Opening hours</a>' }
    }
  });
})();
