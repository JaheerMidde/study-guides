(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('critical-rendering-path', {
    schema: 3,
    id: 'critical-rendering-path',
    track: 'design',
    order: 1,
    level: 'Easy',
    title: 'Walk through the critical rendering path from URL to pixels',
    concepts: ['browser', 'performance', 'html', 'css'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain, step by step, how a file full of text becomes a picture on the screen, and what makes this slow.',
    ask: ['What happens between typing an address and seeing the **first pixels**?', 'Why does **CSS block rendering** while a classic **script blocks parsing**?', 'What do **`async`**, **`defer`** and **`type="module"`** change?', 'What do **style, layout, paint and compositing** do, and which changes trigger which?'],
    plain: 'The browser gets HTML, CSS and JavaScript as text. How does it make a picture from this, and what must it wait for?',
    start: {
      know: 'You know roughly how a page is loaded: address, request, answer.',
      need: 'Look for one word in each step: **waits**. The browser is fast. A page is slow because something has to wait for something else.'
    },
    words: [
      ['Critical rendering path', 'The way from the HTML text to the first picture.'], ['Parser', 'The part that reads the HTML and builds a tree from it.'], ['DOM', 'The tree of all elements.'], ['CSSOM', 'The tree of all CSS rules.'], ['Render tree', 'Both together: only what is visible, with its styles.'], ['Layout', 'Calculating the size and position of each box.'], ['Paint', 'Drawing the pixels.'], ['Compositing', 'Putting finished layers together.'], ['Render-blocking', 'Nothing is shown before this file is there.'],
      ['Parser-blocking', 'The browser stops reading the HTML until this file has run. A script without `defer` or `async` is parser-blocking.']
    ],
    big: [
      'The whole way in one picture:',
      { figure: 'path' },
      'Learn it by heart: **HTML becomes the DOM, CSS becomes the CSSOM. Both together become the render tree. Then come layout, paint and compositing.** This is the skeleton of your answer in the interview.'
    ],
    lesson: [
      {
        title: 'Until the first byte',
        body: [
          { word: ['Critical rendering path', '"Critical" means: what is necessary for the first picture.'] },
          'Before the browser has any HTML, it needs several trips to the server and back:',
          { ordered: ['**DNS:** find the numeric address behind the name.', '**Connection:** say hello, and agree on the encryption (TLS).', '**Request:** "please give me this page", and wait for the answer.'] },
          'On a phone, one such trip can take 150 milliseconds. So half a second is over before the first letter arrives. This is why the **number** of trips matters more than the size of the files.',
          { think: { q: 'The user types `http://example.com`, and the server redirects to `https://www.example.com`. What does this cost?', a: 'More trips: a request for nothing, and then a new connection. So link directly to the right address.' } }
        ]
      },
      {
        title: 'HTML becomes the DOM',
        body: [
          { word: ['Parser', 'It does not wait for the whole file. It begins with the first piece.'] },
          { word: ['DOM', 'You know it from JavaScript: `document` is the top of this tree.'] },
          'While the parser works, a second helper runs ahead: the **preload scanner**. It looks through the text for files, such as `<link>`, `<script>` and `<img>`, and orders them early.',
          { table: { title: 'What is found early?', head: ['How you write it', 'Early?'], rows: [['`<img src="…">` in the HTML', 'Yes'], ['`<link>`, `<script src>`', 'Yes'], ['`background-image` in the CSS', 'No, the CSS must be there first'], ['A picture that JavaScript inserts', 'No, the script must run first']] } },
          { think: { q: 'The large picture at the top is a `background-image`. Why does it appear late?', a: 'The browser finds it only when the CSS has been loaded and read. As an `<img>`, it would be ordered at once.' } }
        ]
      },
      {
        title: 'How does text become a tree?',
        body: [
          'What arrives over the network are only numbers, called bytes. Four steps lie between them and the tree:',
          { ordered: ['**Bytes become letters.** For this the browser must know the encoding. `<meta charset="utf-8">` tells it. Without this line, "é" can turn into two strange characters.', '**Letters become tokens.** A token is the smallest unit with a meaning: "start of `p`", "text Hello", "end of `p`".', '**Tokens become nodes.** Each start tag creates an object with its attributes.', '**Nodes become a tree.** The parser keeps a pile of the open elements. A new node becomes the child of the one on top.'] },
          { play: { id: 'parser', title: 'Try it: a tiny HTML parser', task: 'Leave out `</li>`. What happens to the second item? A real browser repairs this case.', js: "const html = '<ul><li>Pen</li><li>Bag</li></ul>';\n\nconst tokens = html.match(/<\\/?\\w+>|[^<]+/g);       // letters -> tokens\nconsole.log(tokens.join('  '));\n\nconst root = { name: 'document', children: [] };\nconst open = [root];                                  // the pile of open elements\nfor (const token of tokens) {\n  if (token.startsWith('</')) { open.pop(); continue; }        // end: take it from the pile\n  const node = { name: token, children: [] };\n  open.at(-1).children.push(node);                             // child of the top one\n  if (token.startsWith('<')) open.push(node);                  // start: put it on the pile\n}\n\nconst show = (n, depth) => { console.log('. '.repeat(depth) + n.name); n.children.forEach(c => show(c, depth + 1)); };\nshow(root, 0);" } },
          'The pile also explains why the parser never fails. If an end tag is missing, it closes the open element at a sensible moment. HTML has exact rules for this, and all browsers follow the same ones. Your page then works, but the tree may look different from what you meant.',
          'And because the parser goes from the front to the back, the browser can already show the **beginning** of a long page while the rest is still arriving. This only works if nothing blocks it.',
          { think: { q: 'You write a `<div>` inside a `<p>`. In the DevTools the `<p>` ends before the `<div>`. Why?', a: 'A `<p>` may contain only text and text-like elements. When the parser meets the `<div>`, it closes the `<p>` by itself. So your CSS for `p div` finds nothing.' } }
        ]
      },
      {
        title: 'CSS blocks the picture',
        body: [
          { word: ['CSSOM', 'It can only be used when the whole CSS file has been read, because a later rule can change an earlier one.'] },
          { word: ['Render-blocking', 'Until then the page stays white.'] },
          'This is on purpose. Otherwise you would first see the page without any design for a moment, and then it would jump.',
          { word: ['Render tree', 'DOM and CSSOM together. What has `display: none` is missing in it. What has `visibility: hidden` is in it, because it needs its place.'] },
          { play: { id: 'none', title: 'Try it: in the render tree or not?', height: 130, task: 'The second box is hidden but takes its place. Change `visibility: hidden` to `display: none`.', html: "<style>\n  p { background: lightblue; color: black; padding: 8px; margin: 4px 0; }\n  .x { visibility: hidden; }\n</style>\n\n<p>One</p>\n<p class=\"x\">Two</p>\n<p>Three</p>" } },
          'So keep the CSS small. And avoid `@import` in CSS files: the browser learns about the second file only when it has read the first one.',
          { think: { q: 'Does CSS also block the building of the DOM?', a: 'No, the parser goes on. Only the drawing waits. But there is a trap with scripts, which comes next.' } }
        ]
      },
      {
        title: 'Scripts stop the parser',
        body: [
          'A script can change the page. So the parser cannot know what comes after it. It **stops**, waits until the script is loaded, and until it has run.',
          { figure: 'scripts' },
          { table: { title: 'The ways to load a script', head: ['Tag', 'Does the parser wait?', 'When does it run?'], rows: [['`<script src>`', '**Yes**', 'At once'], ['`<script async src>`', 'Not for the loading', 'As soon as it is there, in any order'], ['`<script defer src>`', 'No', 'After the parsing, in the right order'], ['`<script type="module">`', 'No', 'Like `defer`']] } },
          'For your own code, `defer` is nearly always right. `async` fits for scripts that need nobody, for example a counter for visitors.',
          'And the trap: a script can ask for styles. So a normal script also waits for all **CSS** that stands before it. Slow CSS then stops the parser too.',
          { demo: 0 },
          { think: { q: 'Two scripts: `library.js` and `app.js`, which needs the library. Why is `async` dangerous here?', a: 'If `app.js` arrives first, it runs first, and the library is missing. `defer` keeps the order.' } }
        ]
      },
      {
        title: 'Layout, paint, compositing',
        body: [
          { word: ['Layout', 'How wide is this box? Where does the line break? It depends on the width of the window.'] },
          { word: ['Paint', 'Text, colours, borders, shadows become pixels.'] },
          { word: ['Compositing', 'Some parts lie on layers of their own. The graphics card puts them together.'] },
          'This is also interesting **later**, when you change something. Not every change goes through all steps:',
          { table: { title: 'What does a change cost?', head: ['You change', 'Layout', 'Paint', 'Compositing'], rows: [['`width`, `top`, the text', '**yes**', 'yes', 'yes'], ['`color`, `background`', 'no', '**yes**', 'yes'], ['`transform`, `opacity`', 'no', 'no', '**yes**']] } },
          'That is why animations should use only `transform` and `opacity`. They skip the two expensive steps.',
          { think: { q: 'A menu slides in from the left. `left` or `transform: translateX()`?', a: '`transform`. With `left`, the browser would calculate the layout again for every single picture, 60 times per second.' } }
        ]
      },
      {
        title: 'Making it faster',
        body: [
          'You now know what waits for what. So the repairs are logical:',
          { table: { title: 'Problem and repair', head: ['What waits?', 'What helps?'], rows: [['Everything for the server', 'A CDN near the user, a cache, no redirects'], ['The picture for the CSS', 'Small CSS. The rules for the first screen directly in the HTML.'], ['The parser for scripts', '`defer`'], ['The large image for its discovery', '`<img>` in the HTML, `fetchpriority="high"`'], ['Text for the font', '`font-display: swap`']] } },
          'How do you see what is slow? Open DevTools, tab **Performance**, and record a reload. Look at the row "Network": files that block the drawing have a red mark. "FCP" shows the first picture, "LCP" the largest content.',
          'Then go backwards: what was the largest element? When was it ordered? What was it waiting for?',
          { think: { q: 'The page has 1 MB of JavaScript, all with `defer`. Is everything fine now?', a: 'The first picture comes early. But afterwards the browser has to read and run 1 MB, and during this time clicks do not react. So less code helps in any case.' } }
        ]
      }
    ],
    after: [
      'In the interview, these things have names of their own:',
      { word: ['Parser-blocking', 'The browser stops reading the HTML until this file has run. A script without `defer` or `async` is parser-blocking.'] }
    ],
    deeper: [
      { title: 'Layout thrashing', body: [
        'If you change a width in a loop and read `offsetWidth` directly afterwards, the browser must calculate the layout at **every** round. First read everything, then change everything.'
      ] },
      { title: 'Early Hints', body: [
        'While the server is still working on the page, it can already send the answer 103: "you will need this CSS file". The browser uses the waiting time to load it.'
      ] },
      { title: 'HTTP/3', body: [
        'It combines connection and encryption, so it saves a whole trip. You usually switch it on at the CDN and do not have to change anything in the code.'
      ] },
      { title: 'content-visibility', body: [
        'With `content-visibility: auto`, the browser skips layout and paint for parts that are far below. For very long pages this helps a lot.'
      ] }
    ],
    walk: [
      'The head of a page that does nearly everything right. Read the reason for each line:',
      { code: { label: 'index.html', lang: 'html', src: "<head>\n  <meta charset=\"utf-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n  <title>Products</title>\n\n  <style>/* only the rules for the first screen */</style>\n  <link rel=\"stylesheet\" href=\"/styles.css\">\n  <script defer src=\"/app.js\"></script>\n</head>\n<body>\n  <h1>Products</h1>\n  <img src=\"/hero.avif\" width=\"1200\" height=\"600\" alt=\"\" fetchpriority=\"high\">\n  <img src=\"/more.avif\" width=\"400\" height=\"300\" alt=\"\" loading=\"lazy\">\n</body>", notes: [
        '**`defer`**: the script is loaded in the meantime and does not stop the parser.',
        '**The large picture** is an `<img>`, so it is found early, and it goes first.',
        '**`width` and `height`** give the layout the right place from the beginning.',
        '**`loading="lazy"`** only for the picture further down.',
        '**The stylesheet still blocks.** With the small `<style>` you could load it later. Do this only if measuring shows that it is worth it.'
      ] } },
      'And here you can see the way from text to picture yourself:',
      { play: { id: 'order', title: 'Try it: who runs when?', run: true, height: 90, task: 'Look at the order in the console. Why is the button not found by the first script?', html: "<script>\n  console.log('1: button is', document.querySelector('button'));\n</script>\n\n<button>Buy</button>\n\n<script>\n  console.log('2: button is there:', document.querySelector('button') !== null);\n  document.addEventListener('DOMContentLoaded', () => console.log('4: the DOM is finished'));\n  console.log('3: end of the second script');\n</script>" } }
    ],
    mistakes: [
      { wrong: 'CSS stops the parser.', right: 'CSS stops the drawing. A normal script stops the parser.' },
      { wrong: '`async` and `defer` are the same.', right: '`defer` keeps the order and waits for the DOM. `async` runs at any time.' },
      { wrong: '`display: none` and `visibility: hidden` are the same.', right: 'The first one is not in the render tree. The second one takes its place.' },
      { wrong: 'Animating `width`, `top` or `left`.', right: '`transform` and `opacity` need no layout and no paint.' },
      { wrong: 'Only the size of the files matters.', right: 'The number of trips one after the other often costs more.' }
    ],
    say: [
      'The browser finds the address, connects and gets the HTML. The parser builds the DOM from it. From the CSS it builds the CSSOM. Both together give the render tree, then come layout, paint and compositing.',
      'CSS is render-blocking, because half of the rules would give a wrong picture. A normal script is parser-blocking, because it could change the page. With defer it loads beside it and runs at the end, in order.',
      'If I change something later, width costs layout and paint, a colour only paint, and transform only compositing. To make a page faster, I look in the Performance tab for what is waiting for what.'
    ],
    follow: [
      ['Where do you put scripts: in the head or at the end of the body?', 'In the head with `defer`. Then the browser finds them early, and they still do not block.'],
      ['What is critical CSS?', 'The few rules for the first visible part, directly in the HTML. The rest is loaded later. It saves one trip.'],
      ['What is the difference between `DOMContentLoaded` and `load`?', '`DOMContentLoaded`: the DOM is finished. `load`: pictures and all other files are there too.'],
      ['What is the difference between reflow and repaint?', 'Reflow is another word for layout: positions are calculated again. Repaint draws again without a new layout.'],
      ['What happens to HTML with a missing end tag?', 'The parser repairs it by fixed rules: it closes the open element. So the page works, but the tree can be different from what I wrote.']
    ],
    quiz: [
      ['What becomes of the HTML?', 'The DOM.'],
      ['What does CSS block?', 'The drawing.'],
      ['What does a normal `<script src>` block?', 'The parser.'],
      ['Which attribute keeps the order of the scripts and does not block?', '`defer`.'],
      ['Which steps does a change of the background colour need?', 'Paint and compositing, no layout.'],
      ['Is an element with `display: none` in the render tree?', 'No.'],
      ['Into which steps can you divide the way from the bytes to the DOM?', 'Bytes, letters, tokens, nodes, tree.']
    ],
    takeaways: [
      'DOM and CSSOM become the render tree. Then layout, paint, compositing.',
      'CSS blocks the drawing, scripts block the parser.',
      '`defer` for your own code.',
      'Animate with `transform` and `opacity`.',
      'Look for what is waiting, then remove the reason.'
    ],
    figures: [
      {
        id: 'path', viewBox: '0 0 360 230', title: 'From text to picture',
        desc: 'HTML becomes the DOM, CSS becomes the CSSOM. Both go into the render tree. Then layout, paint and compositing.',
        caption: 'Two texts, two trees, one common tree, three steps.',
        svg: `${B(6, 8, 74, 42, 'f-grey', 'HTML')}${A('M84 29 H104')}${B(108, 8, 84, 42, 'f-blue', 'DOM')}${B(6, 72, 74, 42, 'f-grey', 'CSS')}${A('M84 93 H104')}${B(108, 72, 84, 42, 'f-purple', 'CSSOM')}${A('M196 29 L222 50')}${A('M196 93 L222 72')}${B(226, 34, 126, 54, 'f-yellow', 'render tree')}${A('M289 92 V146')}${B(246, 150, 108, 56, 'f-green', 'layout', 'where?')}${A('M242 178 H234')}${B(126, 150, 104, 56, 'f-green', 'paint', 'pixels')}${A('M122 178 H114')}${B(4, 150, 106, 56, 'f-green', 'composite', 'layers')}`
      },
      {
        id: 'scripts', viewBox: '0 0 360 200', title: 'What the parser does in the meantime',
        desc: 'Normal: parse, wait for loading and running, parse on. async: parse on while loading, a short stop for running. defer: parse to the end, then run.',
        caption: 'Yellow is the parser at work. Red is waiting.',
        svg: `${T(8, 34, 'normal', 'd-bold')}${B(80, 14, 60, 32, 'f-yellow', 'parse')}${B(144, 14, 120, 32, 'f-red', 'load + run')}${B(268, 14, 84, 32, 'f-yellow', 'parse')}${T(8, 94, 'async', 'd-bold')}${B(80, 74, 124, 32, 'f-yellow', 'parse')}${B(208, 74, 56, 32, 'f-red', 'run')}${B(268, 74, 84, 32, 'f-yellow', 'parse')}${T(8, 154, 'defer', 'd-bold')}${B(80, 134, 208, 32, 'f-yellow', 'parse')}${B(292, 134, 60, 32, 'f-green', 'run')}${T(216, 190, 'time', 'd-dim d-small d-mid')}${A('M240 186 H350')}`
      }
    ],
    demos: [
      {
        title: 'When does the first picture come?',
        intro: 'CSS needs 300 ms to load, the script 500 ms to load and 100 ms to run. Reading the HTML takes 100 ms. Change the page.',
        markup: `<div class="demo-controls"><label>Script <select class="cp-s"><option value="n">normal, in the head</option><option value="d">defer</option><option value="x">no script</option></select></label><label><input type="checkbox" class="cp-c"> critical CSS in the HTML</label></div><div class="demo-stage"><p>First picture after: <b class="cp-t"></b> ms</p><div class="cp-b"><div class="cp-f"></div></div></div><p class="demo-readout cp-r" aria-live="polite"></p>`,
        css: '.cp-b{height:14px;border-radius:7px;background:var(--line);overflow:hidden}.cp-f{height:100%;background:var(--accent);transform-origin:left}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const s = $('.cp-s').value, css = $('.cp-c').checked ? 0 : 300, parser = s === 'n' ? Math.max(500, css) + 100 : 0, t = Math.max(css, parser + 100);
            G.put($('.cp-t'), t); $('.cp-f').style.transform = 'scaleX(' + t / 700 + ')';
            G.put($('.cp-r'), s === 'n' ? 'The parser stands still until the script has been loaded and run. There is no body yet, so there is nothing to draw.' : css ? 'Now only the CSS blocks the picture.' : 'Nothing blocks any more. The first picture comes as soon as the HTML has been read.');
          }
          $('.cp-s').addEventListener('change', draw); $('.cp-c').addEventListener('change', draw); draw();
        },
        read: 'The critical CSS alone brings nothing here, as long as the script stops the parser. First remove the largest obstacle.'
      }
    ],
    prereqs: [['page-load', 'the stages of a page load'], ['performance-basics', 'what the speed numbers mean'], ['js-dom-events', 'the DOM as a tree']],
    related: ['core-web-vitals-lcp-inp-cls', 'lcp-38s-nextjs-pdp', 'http-caching-etag', 'lazy-loading-code-splitting', 'service-worker-caching-strategies'],
    staff: [
      'Fix the longest wait first, not the easiest one.',
      'Check lab gains against field data.',
      'Say what each trick costs.',
      'Cache files hard and keep a status page fresh.'
    ],
    sources: [
      ['web.dev: Understanding the critical path', 'https://web.dev/learn/performance/understanding-the-critical-path'],
      ['web.dev: Don\'t fight the browser preload scanner', 'https://web.dev/articles/preload-scanner'],
      ['web.dev: Fetch Priority', 'https://web.dev/articles/fetch-priority'],
      ['web.dev: Rendering performance', 'https://web.dev/articles/rendering-performance'],
      ['MDN: the script element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script'],
      ['MDN: 103 Early Hints', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/103'],
      ['Chrome for Developers: Early Hints', 'https://developer.chrome.com/docs/web-platform/early-hints'],
      ['Chrome for Developers: Performance panel reference', 'https://developer.chrome.com/docs/devtools/performance/reference'],
      ['MDN: font-display', 'https://developer.mozilla.org/en-US/docs/Web/CSS/@font-face/font-display'],
      ['RFC 8446: TLS 1.3', 'https://www.rfc-editor.org/rfc/rfc8446.html'],
      ['RFC 9000: QUIC', 'https://www.rfc-editor.org/rfc/rfc9000.html'],
      ['RFC 6928: initial window', 'https://www.rfc-editor.org/rfc/rfc6928.html']
    ],
    portal: {
      good: ['DNS, connection and request cost round trips; then DOM and CSSOM make the render tree, followed by layout, paint and compositing.', 'CSS blocks rendering, classic scripts block parsing and wait for CSS; `defer`, critical CSS and an early-found LCP image shorten the path, and a recording proves it.'],
      code: { lang: 'html', tags: ['browser', 'performance'], src: '<style>/* first-screen rules */</style>\n<link rel="stylesheet" href="/styles.css">\n<script defer src="/app.js"></script>\n<img src="/hero.avif" width="1200" height="600" alt="" fetchpriority="high">' }
    }
  });
})();
