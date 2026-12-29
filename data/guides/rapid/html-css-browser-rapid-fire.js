(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('html-css-browser-rapid-fire', {
    schema: 3,
    id: 'html-css-browser-rapid-fire',
    track: 'rapid',
    order: 2,
    level: 'Easy',
    title: 'HTML, CSS and browser rapid-fire: 15 quick questions',
    concepts: ['html', 'css', 'browser', 'revision'],
    verified: '2026-12-29',
    goal: 'After this guide you can answer 15 short questions about HTML, CSS and the browser, each in about twenty seconds.',
    ask: ['What does the **doctype** do, what is **semantic**, what is `alt` for, and when is it a **button or a link**?', 'What is the **box model**, how do `display: none`, `visibility: hidden` and `opacity: 0` differ, and what does `position` measure from?', 'How does **specificity** work, why can `z-index: 9999` fail, and what are `px`, `em` and `rem`?', 'What do **`defer` and `async`** do, what are **reflow and repaint**, where do you **store** things, and what is the **same-origin policy**?'],
    plain: 'Many interviews begin with quick questions. How do you answer them briefly and still well?',
    start: {
      know: 'You have seen most of these topics in other guides. Here we repeat them.',
      need: 'Each answer has the same form: **the point, one reason, stop.** Anyone who goes on talking usually says something wrong at the end.'
    },
    words: [
      ['Semantic element', 'An element whose name says what it is: `button`, `nav`, `main`.'], ['Box model', 'Content, padding, border, margin.'], ['Specificity', 'The points that decide which CSS rule wins.'], ['Stacking context', 'A group inside which `z-index` is compared.'], ['Render-blocking', 'Nothing is shown until this file is there.'], ['Reflow', 'Calculating positions again.'], ['Origin', 'Protocol, host and port.'],
      ['Event loop', 'The order in which the browser does its work: one task after the other.'],
      ['Pseudo-class', 'A state of an element, for example `:hover`. One colon.'],
      ['Pseudo-element', 'A part of an element that is not in the HTML, for example `::before`. Two colons.'],
      ['Status code', 'The three digits with which a server says how it went.']
    ],
    big: [
      { figure: 'form' },
      { table: { title: 'The 15 questions', head: ['HTML', 'CSS', 'Browser'], rows: [['1. Doctype', '5. Box model', '11. `defer` and `async`'], ['2. Semantic', '6. Three ways to hide', '12. What blocks?'], ['3. `alt`', '7. `position`', '13. Reflow and repaint'], ['4. Button or link', '8. Specificity', '14. Storage'], ['', '9. `z-index`', '15. Same-origin policy'], ['', '10. `px`, `em`, `rem`', '']] } },
      'Read each question, answer aloud, and only then read on.'
    ],
    lesson: [
      {
        title: 'HTML: questions 1 to 4',
        body: [
          { word: ['Semantic element', 'The browser and the screen reader know what to do with it.'] },
          { table: { title: 'Short answers', head: ['Question', 'Answer'], rows: [
            ['**1.** What does `<!DOCTYPE html>` do?', 'It switches on the standard mode. Without it, the browser imitates very old mistakes, for example with sizes.'],
            ['**2.** What is semantic HTML?', 'Elements that say what they are. `<nav>` instead of `<div class="nav">`. Good for screen readers, search engines and the keyboard.'],
            ['**3.** What is `alt` for?', 'It replaces the picture if you cannot see it. If the picture is only decoration: `alt=""`.'],
            ['**4.** Button or link?', 'A link **goes** somewhere. A button **does** something.']
          ] } },
          { play: { id: 'alt', title: 'Try it: a picture that is missing', height: 90, task: 'The picture does not exist, so you see the text. What would a person hear with `alt="image1.jpg"`?', html: "<img src=\"missing.jpg\" alt=\"Two people carrying a table\">\n<p>Our service</p>" } },
          { think: { q: 'Someone builds a button from `<div onclick>`. Name two things that are missing.', a: 'You cannot reach it with the Tab key, and Enter and Space do not work. A screen reader does not say "button" either.' } }
        ]
      },
      {
        title: 'CSS: size and place, 5 to 7',
        body: [
          { word: ['Box model', 'Every element is a box made of these four layers.'] },
          { table: { title: 'Short answers', head: ['Question', 'Answer'], rows: [
            ['**5.** What does `box-sizing: border-box` do?', 'Then `width` includes padding and border. Otherwise they are added on top.'],
            ['**6.** `display: none`, `visibility: hidden`, `opacity: 0`?', 'See the next table.'],
            ['**7.** What does `position: absolute` measure from?', 'From the nearest ancestor that has a `position` of its own. If there is none, from the page.']
          ] } },
          { table: { title: 'Three ways to hide', head: ['', 'Keeps its place?', 'Clickable?', 'Is it read out?'], rows: [['`display: none`', 'No', 'No', 'No'], ['`visibility: hidden`', 'Yes', 'No', 'No'], ['`opacity: 0`', 'Yes', '**Yes**', '**Yes**']] } },
          { play: { id: 'hide', title: 'Try it: hide the middle one', height: 80, task: 'Try all three ways in `.x`. When do the others move together?', html: "<style>\n  span { background: lightblue; color: black; padding: 8px; }\n  .x { visibility: hidden; }\n</style>\n\n<span>One</span> <span class=\"x\">Two</span> <span>Three</span>" } },
          { think: { q: 'A box has `width: 200px`, `padding: 20px` and `border: 5px`. How wide is it without `border-box`?', a: '200 + 2 × 20 + 2 × 5 = 250 px.' } }
        ]
      },
      {
        title: 'CSS: who wins, 8 to 10',
        body: [
          { word: ['Specificity', 'You count three numbers: ids, classes, elements. The first difference decides.'] },
          { play: { id: 'spec', title: 'Try it: count and compare', wait: 100, js: "function stronger(a, b) {\n  for (let i = 0; i < 3; i++) {\n    if (a[i] !== b[i]) return a[i] > b[i] ? 'first' : 'second';\n  }\n  return 'the later one';\n}\n\n// ids, classes, elements\nconsole.log(stronger([1, 0, 0], [0, 9, 0]));   // #a  against nine classes\nconsole.log(stronger([0, 1, 0], [0, 1, 1]));   // .btn  against  a.btn\nconsole.log(stronger([0, 1, 0], [0, 1, 0]));   // .a  against  .b", task: 'Compare `nav a` with `.link`. Which numbers do they have?' } },
          { word: ['Stacking context', 'It arises, for example, through `position` with `z-index`, `opacity` below 1, or `transform`.'] },
          { figure: 'stack' },
          { table: { title: 'Short answers', head: ['Question', 'Answer'], rows: [
            ['**8.** What is specificity?', 'ids before classes before elements. If equal, the later rule wins.'],
            ['**9.** Why does `z-index: 9999` not help?', 'It counts only inside its stacking context. If the parent lies below, so does the child.'],
            ['**10.** `px`, `em`, `rem`?', '`px` is fixed. `rem` depends on the font size of the page, `em` on that of the element. `rem` for fonts, because it follows the setting of the user.']
          ] } },
          { think: { q: 'How do you solve the problem with `z-index` cleanly?', a: 'Do not use larger numbers. Look at the parents, or take a `<dialog>` with `showModal()`: it always lies on top.' } }
        ]
      },
      {
        title: 'CSS: five more that come often',
        body: [
          'You know the first 15. These five are asked just as often:',
          { word: ['Pseudo-class', 'Selects an element in a certain **state** or at a certain place: `:hover`, `:focus-visible`, `:first-child`, `:has(img)`.'] },
          { word: ['Pseudo-element', 'Styles a **part** that does not exist as an element: `::before`, `::placeholder`, `::selection`.'] },
          { table: { title: 'Short answers', head: ['Question', 'Answer'], rows: [
            ['**16.** Flex or grid?', 'Flex for **one** direction, the content decides about the sizes. Grid for rows **and** columns, the parent decides.'],
            ['**17.** `:hover` or `::before`?', 'One colon: a state. Two colons: a part that is not in the HTML.'],
            ['**18.** How do you centre something?', 'On the parent `display: grid; place-items: center;`'],
            ['**19.** Why do margins disappear?', 'The vertical margins of two blocks collapse, the larger one counts. Not in flex and grid.'],
            ['**20.** `%`, `vw`, `fr`?', '`%` of the parent, `vw` of the window, `fr` a share of the space that is left in the grid.']
          ] } },
          { play: { id: 'flexgrid', title: 'Try it: flex and grid side by side', task: 'Add a sixth box to both. Which one leaves a gap, and which one stretches?', html: "<style>\n  .f { display: flex; flex-wrap: wrap; gap: 6px; }\n  .f > * { flex: 1 1 90px; }\n  .g { display: grid; grid-template-columns: repeat(auto-fill, minmax(90px, 1fr)); gap: 6px; }\n  .f > *, .g > * { background: #8ecae6; color: #000; padding: 8px; }\n</style>\n<p>flex: the last row stretches</p>\n<div class=\"f\"><b>one</b><b>two</b><b>three</b><b>four</b><b>five</b></div>\n<p>grid: everything stays in its column</p>\n<div class=\"g\"><b>one</b><b>two</b><b>three</b><b>four</b><b>five</b></div>" } },
          'This picture is the best short answer to "flex or grid". In flex the last row fills itself up. In grid it stays under the columns. So for a gallery grid, for a row of buttons flex.',
          { think: { q: '`li:first-child` or `li::first-letter`: which one is the state?', a: '`:first-child` selects a whole element because of its place. `::first-letter` is a part of an element, so two colons.' } }
        ]
      },
      {
        title: 'Browser: loading, 11 to 13',
        body: [
          { word: ['Render-blocking', 'CSS in the head has this effect.'] },
          { word: ['Reflow', 'Also called layout.'] },
          { table: { title: 'Short answers', head: ['Question', 'Answer'], rows: [
            ['**11.** `defer` or `async`?', 'Both load on the side. `defer` runs after the parsing and in order, `async` as soon as it is there.'],
            ['**12.** What blocks?', 'CSS blocks the drawing. A normal script blocks the parsing.'],
            ['**13.** Reflow and repaint?', 'Reflow calculates positions, repaint draws. A colour needs only repaint, `transform` neither of them.']
          ] } },
          { demo: 0 },
          { think: { q: 'Which properties do you use for animations, and why?', a: '`transform` and `opacity`. They need neither reflow nor repaint, so they run smoothly.' } }
        ]
      },
      {
        title: 'Browser: the event loop and the network',
        body: [
          { word: ['Event loop', 'The browser takes one task, finishes it, then does all the small things that are waiting (promises), perhaps draws, and takes the next task.'] },
          { word: ['Status code', 'The first digit says the most important thing: 2 it worked, 3 look elsewhere, 4 **you** made a mistake, 5 the **server** made a mistake.'] },
          { table: { title: 'Short answers', head: ['Question', 'Answer'], rows: [
            ['**21.** Why does the page freeze?', 'One thread does everything: JavaScript, clicks, drawing. A task of 300 ms lets everybody wait.'],
            ['**22.** `setTimeout(f, 0)` or a promise first?', 'The promise. Small tasks (microtasks) all come before the next large one.'],
            ['**23.** 301 or 302?', '301 for ever, the browser remembers it. 302 only for now.'],
            ['**24.** 401 or 403?', '401: I do not know who you are. 403: I know, but you may not.'],
            ['**25.** 304?', '"Your copy is still right." There is no content with it.'],
            ['**26.** `no-cache` or `no-store`?', '`no-cache`: may be kept, but ask before each use. `no-store`: do not keep it at all.'],
            ['**27.** GET or POST?', 'GET only reads, may be repeated and cached. POST changes something.']
          ] } },
          { play: { id: 'loop', title: 'Try it: in which order?', task: 'Put a second `then` behind the promise. Where does it come?', js: "const out = [];\nout.push('1 now');\nsetTimeout(() => { out.push('4 next task'); console.log(out.join('\\n')); }, 0);\nPromise.resolve().then(() => out.push('3 microtask'));\nout.push('2 now');" } },
          { lines: { title: 'Caching in two headers', lang: 'http', rows: [
            ['Cache-Control: public, max-age=31536000, immutable', 'For files with a fingerprint in the name, such as `app.3f9a.js`. One year, and never ask.'],
            ['Cache-Control: no-cache', 'For the HTML page. It may be kept, but the browser asks each time. If nothing has changed, 304 comes back.']
          ] } },
          'These two lines answer nearly every question about caching. The page is always fresh, the files stay for ever, and a new version has a new name.',
          { think: { q: 'Someone enters a wrong password. 401 or 403?', a: '401. The server does not yet know who it is. 403 would be right if they are signed in but may not open this page.' } }
        ]
      },
      {
        title: 'Browser: storage and safety, 14 and 15',
        body: [
          { word: ['Origin', 'If one of the three is different, it is another origin.'] },
          { table: { title: 'Short answers', head: ['Question', 'Answer'], rows: [
            ['**14.** Cookie, `localStorage`, `sessionStorage`?', 'A cookie goes to the server with every request, about 4 KB. `localStorage` stays, about 5 MB. `sessionStorage` is only for this tab.'],
            ['**15.** What is the same-origin policy?', 'A script may not read answers from another origin. With CORS headers, the server can allow it.']
          ] } },
          'A frequent follow-up question: "Where do you put the login?" Answer: in a cookie with `HttpOnly`, so that no script can read it.',
          { think: { q: 'Does CORS protect your server from strangers?', a: 'No. It only tells the browser who may **read**. The server must check rights itself.' } }
        ]
      },
      {
        title: 'Practise with a clock',
        body: [
          'Twenty seconds for each answer. Do it aloud, because silently everything seems clear.',
          { demo: 1 },
          'And if you do not know something?',
          { list: ['"I do not know that exactly. I would look it up on MDN."', '"I know that it has to do with …, but I have not used it."', '"Sorry, I mixed that up: `defer` keeps the order."'] },
          'None of this costs points. A false answer said with certainty does.',
          { think: { q: 'You notice after your answer that the interviewer is waiting. Do you go on talking?', a: 'No. Ask: "Shall I go into more detail?" So they decide.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Cascade layers', body: [
        'Before the specificity is compared, the layer counts. Rules in a later `@layer` win against earlier ones, whatever the specificity. Rules without a layer win against all layers.'
      ] },
      { title: 'em inside em', body: [
        '`em` multiplies when elements are nested: 1.2 em in 1.2 em gives 1.44. `rem` does not do that. `em` is still good for padding that should grow with the text of a button.'
      ] },
      { title: 'fixed and sticky', body: [
        '`fixed` hangs on the window. `sticky` scrolls along until it reaches the edge, and then stays there, but only inside its parent.'
      ] },
      { title: 'Why the interviewer does this', body: [
        'They want to see whether you know the basics and can speak briefly. After five or six questions, they usually choose one and go deeper. So prepare one detail for each topic.'
      ] }
    ],
    walk: [
      'A small page that contains eight of the 15 topics. Find them before you read the notes:',
      { code: { label: 'index.html', lang: 'html', src: "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"utf-8\">\n  <title>Our service</title>\n  <link rel=\"stylesheet\" href=\"style.css\">\n  <script src=\"app.js\" defer></script>\n</head>\n<body>\n  <nav><a href=\"/about\">About us</a></nav>\n  <main>\n    <img src=\"team.jpg\" alt=\"Our team in the workshop\" width=\"600\" height=\"400\">\n    <button type=\"button\">Show prices</button>\n  </main>\n</body>\n</html>", notes: [
        '**1 Doctype** in the first line.',
        '**2 Semantic:** `nav` and `main`.',
        '**3 `alt`** describes the picture.',
        '**4 Link** leads to another page, **button** shows something.',
        '**11 `defer`**, and **12**: the stylesheet blocks the drawing.',
        '**13:** `width` and `height` prevent a reflow when the picture arrives.'
      ] } },
      { code: { label: 'style.css', lang: 'css', src: "*, *::before, *::after { box-sizing: border-box; }\nbody { font-size: 1rem; }\nbutton { padding: 0.5em 1em; }", notes: ['**5 `border-box`** for everything.', '**10 `rem`** for the font, `em` for the padding of the button.'] } }
    ],
    mistakes: [
      { wrong: 'Saying everything that you know.', right: 'The point, one reason, stop.' },
      { wrong: '`defer` and `async` are the same.', right: 'Only `defer` keeps the order and waits for the parsing.' },
      { wrong: 'A larger `z-index` always wins.', right: 'Only inside the same stacking context.' },
      { wrong: '`opacity: 0` removes the element.', right: 'It keeps its place, can be clicked and is read out.' },
      { wrong: 'CORS protects the server.', right: 'It controls who may read in the browser.' }
    ],
    say: [
      'The doctype switches on the standard mode. Semantic elements say what they are, which helps the keyboard and screen readers. A link goes somewhere, a button does something.',
      'With border-box, width includes padding and border. display none removes the box, visibility hidden keeps its place, and opacity 0 stays clickable. A z-index counts only in its stacking context.',
      'defer runs after the parsing and in order, async as soon as it is there. CSS blocks the drawing, a normal script the parsing. The login belongs in an HttpOnly cookie, and the same-origin policy forbids reading from other origins.'
    ],
    follow: [
      ['How long should an answer be?', 'Two or three sentences. If someone wants to know more, they ask.'],
      ['Should I write code?', 'One line at most, for example `alt=""`.'],
      ['Do I need exact numbers?', '"About 4 KB" and "about 5 MB" are enough.'],
      ['What if I have mixed something up?', 'Say so and correct it. That makes a better impression than hoping nobody noticed.'],
      ['Flex or grid?', 'Flex if one direction is enough and the content decides. Grid if rows and columns should fit together. Often both: grid for the page, flex inside.'],
      ['How do you cache a page?', 'HTML with `no-cache`, so the browser asks each time. Files with a fingerprint in the name for a year with `immutable`.']
    ],
    quiz: [
      ['A decorative picture: what is in `alt`?', 'Nothing: `alt=""`.'],
      ['Which way of hiding keeps the place and stays clickable?', '`opacity: 0`.'],
      ['`#a` against ten classes: who wins?', '`#a`.'],
      ['Which script attribute keeps the order?', '`defer`.'],
      ['Does a change of `width` cause a reflow?', 'Yes.'],
      ['Which storage is separate for each tab?', '`sessionStorage`.'],
      ['What does 403 mean?', 'The server knows who you are, but you may not do it. 401 means: not signed in.'],
      ['`Promise.then` or `setTimeout(…, 0)`: who comes first?', 'The promise. All microtasks run before the next task.']
    ],
    takeaways: [
      'The point, one reason, stop.',
      'Link goes, button does.',
      'Three ways to hide: place, click, reading out.',
      '`defer` in order, `async` at any time. CSS blocks the drawing.',
      'Login in an `HttpOnly` cookie. CORS is about reading.',
      'Flex for one direction, grid for two. One colon is a state, two colons are a part.',
      "First digit of the status code: 2 worked, 3 elsewhere, 4 your mistake, 5 the server's mistake."
    ],
    figures: [
      {
        id: 'form', viewBox: '0 0 360 110', title: 'The form of a quick answer',
        desc: 'Point, reason, stop, with arrows.',
        caption: 'Together about twenty seconds.',
        svg: `${B(6, 20, 100, 60, 'f-green', 'point', '1 sentence')}${A('M110 50 H126')}${B(130, 20, 100, 60, 'f-blue', 'reason', '1 sentence')}${A('M234 50 H250')}${B(254, 20, 100, 60, 'f-yellow', 'stop', 'and wait')}`
      },
      {
        id: 'stack', viewBox: '0 0 360 170', title: 'Why 9999 loses against 2',
        desc: 'Group A has z-index 1 and contains a child with 9999. Group B has z-index 2 and lies above everything in group A.',
        caption: 'First the groups are compared, 1 against 2. The 9999 counts only inside group A.',
        svg: `<rect class="f-blue" x="10" y="14" width="210" height="140" rx="10"/>${T(24, 38, 'group A: 1', 'd-bold')}${B(30, 60, 170, 70, 'f-green', 'child: 9999')}<rect class="f-yellow" x="176" y="50" width="174" height="110" rx="10"/>${T(263, 98, 'group B: 2', 'd-bold d-mid')}${T(263, 120, 'lies on top', 'd-small d-mid')}`
      }
    ],
    demos: [
      {
        title: 'Reflow, repaint or neither?',
        intro: 'Which work does this change cause?',
        markup: `<div class="demo-stage"><code class="rp-q"></code></div><div class="demo-controls"><button type="button" data-a="0">Reflow</button><button type="button" data-a="1">Only repaint</button><button type="button" data-a="2">Neither</button><button type="button" class="rp-n">Next</button></div><p class="demo-readout rp-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), K = ['Reflow', 'Only repaint', 'Neither'];
          const Q = [['width: 300px', 0, 'The neighbours may have to move.'], ['background: red', 1, 'The place stays the same.'], ['transform: translateX(20px)', 2, 'The graphics card moves the finished picture.'], ['font-size: 20px', 0, 'The text needs more space.'], ['opacity: 0.5', 2, 'Usually only the layers are put together again.'], ['display: none', 0, 'The box disappears, and the others move up.']];
          let at = 0;
          function draw() { G.put($('.rp-q'), Q[at][0]); G.put($('.rp-r'), 'Question ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.rp-r'), (+b.dataset.a === a ? 'Right. ' : 'No: ' + K[a] + '. ') + w); });
          $('.rp-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'After a reflow there is always a repaint as well.'
      },
      {
        title: 'The 15 cards',
        intro: 'Answer aloud, then turn the card over.',
        markup: `<div class="demo-stage"><p><b class="rc-q"></b></p><p class="rc-a"></p></div><div class="demo-controls"><button type="button" class="rc-t">Turn over</button><button type="button" class="rc-y">I knew it</button><button type="button" class="rc-x">Not yet</button></div><p class="demo-readout rc-r" aria-live="polite"></p>`,
        css: '.rc-a{min-height:3.2em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const C = [['What does the doctype do?', 'It switches on the standard mode.'], ['What is semantic HTML?', 'Elements that say what they are.'], ['What is alt for?', 'It replaces the picture. Empty for decoration.'], ['Button or link?', 'A link goes somewhere, a button does something.'], ['What does border-box do?', 'width includes padding and border.'], ['Three ways to hide?', 'none: gone. hidden: keeps the place. opacity 0: also clickable.'], ['What does absolute measure from?', 'From the nearest ancestor with a position of its own.'], ['What is specificity?', 'ids, classes, elements. If equal, the later rule.'], ['Why does z-index 9999 fail?', 'It counts only in its stacking context.'], ['px, em, rem?', 'Fixed, the element, the page.'], ['defer or async?', 'After parsing in order, or as soon as it is there.'], ['What blocks?', 'CSS the drawing, a normal script the parsing.'], ['Reflow and repaint?', 'Calculating positions, and drawing.'], ['Cookie, localStorage, sessionStorage?', 'To the server, stays, only this tab.'], ['Same-origin policy?', 'No reading from other origins without permission.']];
          let todo = C.map((_, i) => i), n = 0;
          function draw() { if (!todo.length) { $('.rc-q').textContent = 'All 15 are done.'; $('.rc-a').textContent = ''; G.put($('.rc-r'), 'You needed ' + n + ' cards.'); return; } $('.rc-q').textContent = C[todo[0]][0]; $('.rc-a').textContent = ''; G.put($('.rc-r'), todo.length + ' cards left.'); }
          $('.rc-t').addEventListener('click', () => { if (todo.length) G.put($('.rc-a'), C[todo[0]][1]); });
          $('.rc-y').addEventListener('click', () => { if (todo.length) { n++; todo.shift(); } draw(); });
          $('.rc-x').addEventListener('click', () => { if (todo.length) { n++; todo.push(todo.shift()); } draw(); }); draw();
        },
        read: 'Cards with "Not yet" come again at the end.'
      }
    ],
    prereqs: [['html-basics', 'elements and attributes'], ['css-basics', 'selectors and units'], ['page-load', 'how a page is loaded']],
    related: ['js-rapid-fire', 'page-load', 'specificity-calculation', 'z-index-stacking-contexts', 'browser-storage-options'],
    staff: [
      'Add one real effect to each fact, and stop there.',
      'Say "usually" where a rule has exceptions.',
      'Mark a guess as a guess.',
      'Use a rapid-fire round to choose where to go deeper, not to score memory.'
    ],
    sources: [
      ['MDN: Quirks mode and standards mode', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Quirks_mode_and_standards_mode'],
      ['MDN: The img element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img'],
      ['MDN: The button element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button'],
      ['MDN: Introduction to the box model', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Box_model/Introduction'],
      ['MDN: visibility', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/visibility'],
      ['MDN: position', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/position'],
      ['MDN: Specificity', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Specificity'],
      ['MDN: @layer', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@layer'],
      ['MDN: Stacking context', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Positioned_layout/Stacking_context'],
      ['MDN: The script element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script'],
      ['web.dev: Understanding the critical path', 'https://web.dev/learn/performance/understanding-the-critical-path'],
      ['web.dev: How to create high-performance CSS animations', 'https://web.dev/articles/animations-guide'],
      ['MDN: Set-Cookie', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie'],
      ['MDN: sessionStorage', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage'],
      ['MDN: Storage quotas and eviction criteria', 'https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria'],
      ['MDN: Same-origin policy', 'https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy']
    ],
    portal: {
      good: ['Give the point, one reason, then stop.', 'Know the pairs: none/hidden/opacity, defer/async, cookie/localStorage/sessionStorage, rem/em/px, link/button.'],
      code: { lang: 'html', tags: ['html', 'css', 'browser'], src: '<script src="app.js" defer></script>    <!-- after parsing, in order -->\n<script src="counter.js" async></script> <!-- as soon as it arrives -->' }
    }
  });
})();
