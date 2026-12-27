(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  // One frame of the recap: the phone and the server, what travels between them, and what the screen shows.
  const fr = (go, msg, screen, note) => `${B(10, 14, 100, 130, 'f-blue')}${T(60, 34, 'screen', 'd-dim d-small d-mid')}${screen.map((s, i) => T(60, 70 + i * 22, s, (i ? 'd-small d-text' : 'd-bold') + ' d-mid')).join('')}
    ${B(256, 44, 94, 70, 'f-green', go === 'dns' ? 'DNS' : 'server')}${go === 'none' ? '' : go === 'back' ? A('M250 80 H118') : A('M116 80 H248')}${T(183, 68, msg, 'd-small d-text d-mid')}${T(180, 176, note, 'd-dim d-small d-mid')}`;

  registerGuide('page-load', {
    schema: 3,
    id: 'page-load', track: 'web', order: 1, level: 'Easy',
    title: 'How does a browser load a page?',
    concepts: ['networking', 'rendering'],
    verified: '2026-12-27',
    goal: 'After this guide you can explain what happens between the moment you open a web address and the moment you see the page.',
    ask: ['What happens after you open a web address?', 'What are DNS, a request and a status code?', 'What does the browser wait for before it shows a page?', 'What does `defer` do?'],
    plain: 'I open a web address. What does the browser do until I see the page?',
    start: {
      know: 'You need to know nothing yet. We go through it in the order in which it happens.',
      need: 'Read one step, answer its question in your head, then go on to the next step.'
    },
    big: [
      'A web page is not stored in your browser. It is stored on another computer, called a **server**. So the browser has to fetch the page before it can show it.',
      { figure: 'ask' },
      'Loading a page always has these three parts:',
      { ordered: ['**Find the server.** The browser turns the web address into the number of a computer, and connects to it.', '**Get the files.** The browser asks for the page. The server sends it.', '**Show the page.** The browser reads the files and draws the page on the screen.'] },
      'Steps 1 to 3 below are about finding the server. Steps 4 and 5 are about getting the files. Steps 6 to 8 are about showing the page.'
    ],
    lesson: [
      {
        title: 'The URL',
        body: [
          { word: ['URL', 'The full address of a page. It is the text in the address bar of your browser.'] },
          'The browser needs the URL because it contains everything it must know. A URL has three parts:',
          { lines: { lang: 'http', rows: [
            ['https://', 'The **protocol**. It is the set of rules that browser and server use to talk. The `s` means that the connection is encrypted.'],
            ['example.com', 'The **domain**. It is the name of the website.'],
            ['/about', 'The **path**. It says which page of that website you want.']
          ] } },
          { think: { q: 'What is the domain in `https://example.com/contact`, and what is the path?', a: 'The domain is `example.com`. The path is `/contact`.' } }
        ]
      },
      {
        title: 'DNS: from the name to the number',
        body: [
          'Computers on the internet do not have names. They have numbers. So `example.com` is easy for you to remember, but the browser cannot connect to it yet.',
          { word: ['IP address', 'The number of a computer on the internet, such as `192.0.2.24`.'] },
          { word: ['DNS', 'A service that gives you the IP address for a domain. The letters stand for Domain Name System.'] },
          { figure: 'dns' },
          'The browser asks DNS: "What is the IP address of `example.com`?" DNS answers with the number. The browser keeps the answer for a while, so it does not have to ask for every page.',
          { think: { q: 'You type a domain that does not exist. What happens?', a: 'DNS has no IP address for it. The browser cannot connect to any server, so it shows an error such as "This site can\'t be reached".' } }
        ]
      },
      {
        title: 'The connection',
        body: [
          'Now the browser knows the number. Before it can ask for the page, two things happen:',
          { ordered: ['**The connection is opened.** Browser and server send each other short messages to check that both are ready. This is called **TCP**.', '**The connection is encrypted.** Both agree on a secret key, so that nobody in between can read the data. This is called **TLS**. It is the reason for the `s` in `https`.'] },
          'Each of these messages has to travel to the server and back. That takes time, and nothing is on the screen yet.',
          { word: ['Round trip', 'The way of one message to the server and of its answer back to you.'] },
          { think: { q: 'Why does a page from a server on another continent start more slowly?', a: 'Because each round trip is longer. The browser needs several of them before the first part of the page arrives.' } }
        ]
      },
      {
        title: 'Request and response',
        body: [
          { word: ['Request', 'The message in which the browser asks for a file.'] },
          { word: ['Response', 'The message in which the server answers.'] },
          'Both are mostly plain text. This is a request, slightly shortened:',
          { lines: { lang: 'http', rows: [
            ['GET /about', '`GET` means "I want to read this". `/about` is the path from the URL.'],
            ['Host: example.com', 'The domain. It is needed because one server can hold many websites.']
          ] } },
          'And this is the response:',
          { lines: { lang: 'http', rows: [
            ['200 OK', 'The **status code**. 200 means that it worked.'],
            ['Content-Type: text/html', 'The kind of file that follows. Here it is an HTML file.'],
            ['<h1>About us</h1>', 'The file itself.']
          ] } },
          { word: ['Status code', 'A number at the start of each response. It tells the browser whether the request worked.'] },
          { table: { title: 'The three status codes to know first', head: ['Code', 'Meaning', 'Whose problem is it?'], rows: [['**200**', 'It worked.', 'Nobody\'s'], ['**404**', 'There is no page at this path.', 'The address is wrong or old'], ['**500**', 'The program on the server failed.', 'The server\'s']] } },
          { think: { q: 'You see a 404. Did your request reach the server?', a: 'Yes. A status code always comes from the server. It received your request and answered that it has no such page.' } },
          { demo: 0 }
        ]
      },
      {
        title: 'One page, many files',
        body: [
          'The server first sends only one file: the HTML. The other files are not inside it. The HTML only contains their names.',
          { word: ['HTML', 'The file with the text of the page and its structure.'] },
          { word: ['CSS', 'The file with the design: colours, sizes and positions.'] },
          { word: ['JavaScript', 'The file with program code. It makes the page react, for example when you press a button.'] },
          { lines: { title: 'Three lines in the HTML, three more files', lang: 'html', rows: [
            ['<link rel="stylesheet" href="style.css">', 'The page needs the CSS file `style.css`.'],
            ['<script src="app.js" defer></script>', 'The page needs the JavaScript file `app.js`. Step 7 explains `defer`.'],
            ['<img src="photo.jpg" alt="Our office">', 'The page needs the image `photo.jpg`.']
          ] } },
          'The browser reads the HTML from top to bottom. For each file name it finds, it sends a new request.',
          { think: { q: 'How many requests does this page need in total?', a: 'Four. One for the HTML, and one each for `style.css`, `app.js` and `photo.jpg`.' } },
          { callout: { kind: 'tip', title: 'See it yourself on a computer', paras: ['Open any website and press **F12** (on a Mac: **Option + Command + I**). Choose the tab **Network** and reload the page. Each line is one request.'] } }
        ]
      },
      {
        title: 'CSS: the browser waits for it',
        body: [
          'The HTML is here, so the browser knows the text. But it does not show it yet. It waits until the CSS has arrived too.',
          '**Why?** Without the CSS, you would first see plain text without any design. A moment later everything would change. To avoid that, the browser waits.',
          '**It does not wait for images.** It shows the page and adds each image when it arrives.',
          'Move the time in this demo and watch the page. Then make the CSS slow, and after that the image.',
          { demo: 1 },
          { think: { q: 'The CSS file is small and slow. The image is big and slow. Which one keeps the page empty?', a: 'The CSS file. The size does not matter. What matters is that the browser waits for CSS and not for images.' } }
        ]
      },
      {
        title: 'JavaScript: why you write defer',
        body: [
          'A script can change the page. So when the browser finds a normal `<script>`, it **stops reading** the HTML. It fetches the script, runs it, and only then reads on. Everything below the script has to wait.',
          'The word `defer` changes this:',
          { lines: { lang: 'html', rows: [
            ['<script src="app.js"></script>', 'Stop reading. Fetch the script and run it. Then go on.'],
            ['<script src="app.js" defer></script>', 'Go on reading while the script is fetched. Run it when all the HTML has been read.']
          ] } },
          '**The rule:** write `defer` on your scripts. Turn it off in the demo above to see the difference.',
          { think: { q: 'When does a script with `defer` run?', a: 'After the browser has read the whole HTML.' } }
        ]
      },
      {
        title: 'From the files to the screen',
        body: [
          'Now the browser has the HTML and the CSS. It turns them into a picture in four steps:',
          { ordered: ['**Build the DOM.** It reads the HTML and builds a tree of all elements.', '**Add the styles.** It works out which CSS belongs to which element.', '**Layout.** It calculates the size and position of each element for your screen.', '**Paint.** It draws the elements. Now you see the page.'] },
          { word: ['DOM', 'The tree of all elements of the page, in the memory of the browser. The letters stand for Document Object Model.'] },
          { figure: 'tree' },
          'It is a tree because elements can be inside other elements. In this picture, the two items are inside the list, and the list is inside the page.',
          { think: { q: 'You make the browser window smaller. Which of the four steps must run again?', a: 'Layout and paint. The elements are the same, but their sizes and positions change. No new request to the server is needed for that.' } }
        ]
      }
    ],
    after: [
      'This is the complete process again in seven pictures. Say each step in your own words before you read the text below it.',
      { stepper: 'journey' }
    ],
    walk: [
      'This is a complete, small HTML file. Read it from top to bottom, the way the browser does.',
      { code: { label: 'about.html', lang: 'html', src: '<!doctype html>\n<html lang="en">\n<head>\n  <title>About us</title>\n  <link rel="stylesheet" href="style.css">\n  <script src="app.js" defer></script>\n</head>\n<body>\n  <h1>About us</h1>\n  <p>We build websites.</p>\n  <img src="photo.jpg" alt="Our office">\n</body>\n</html>', notes: [
        '**In the `<head>`** the browser finds two files. It requests the CSS and waits for it before it shows anything. It requests the script too, but goes on reading, because of `defer`.',
        '**In the `<body>`** it finds the heading and the text. Both are already in this file. It requests the image, and does not wait for it.'
      ] } },
      'Now put the steps in order without looking up.',
      { demo: 2 }
    ],
    mistakes: [
      { wrong: 'DNS sends the page.', right: 'DNS only gives the IP address. The page comes from the server.' },
      { wrong: 'The page arrives as one file.', right: 'The HTML comes first. The CSS, each script and each image need a request of their own.' },
      { wrong: '404 means that the server is down.', right: 'The server works and has answered. It only has no page at this path. If the server is down, you get no answer from it.' },
      { wrong: 'A big image keeps the page empty.', right: 'The browser does not wait for images. Look for slow CSS, or for a script without `defer`.' },
      { wrong: '`https` means that a website is honest.', right: 'It only means that the connection is encrypted. A fraud website can use `https` too.' }
    ],
    figures: [
      {
        id: 'ask', viewBox: '0 0 360 150', title: 'Asking and answering',
        desc: 'On the left your browser, on the right the server. An arrow to the right is the request. An arrow to the left is the response.',
        caption: 'The browser asks with a **request**. The server answers with a **response**. This is how every website works.',
        svg: `${B(8, 36, 96, 76, 'f-blue', 'browser', 'your device')}${B(256, 36, 96, 76, 'f-green', 'server', 'has the page')}${T(180, 46, 'request', 'd-small d-text d-mid')}${A('M110 60 H250')}${A('M250 92 H110')}${T(180, 112, 'response', 'd-small d-text d-mid')}`
      },
      {
        id: 'dns', viewBox: '0 0 360 190', title: 'First DNS, then the server',
        desc: 'Step one: the browser asks DNS, what is the IP address of example.com? DNS answers 192.0.2.24. Step two: the browser connects to the server with this number.',
        caption: 'DNS does not send you the page. It only tells you **where** to ask.',
        svg: `${B(8, 60, 90, 70, 'f-blue', 'browser')}${B(252, 8, 100, 58, 'f-yellow', 'DNS', 'gives the IP')}${B(252, 122, 100, 58, 'f-green', 'server', '192.0.2.24')}${A('M102 78 L246 36')}${A('M102 112 L246 150')}${T(8, 22, '1. IP of example.com?', 'd-small d-text')}${T(108, 158, '2. Connect to', 'd-small d-text')}${T(108, 174, '192.0.2.24', 'd-small d-text')}`
      },
      {
        id: 'tree', viewBox: '0 0 360 230', title: 'The DOM of a small page',
        desc: 'At the top the page. Below it a heading, an image and a list. Below the list two items, One and Two.',
        caption: 'The two items are the **children** of the list. The list is their **parent**.',
        svg: `${B(130, 8, 100, 40, 'f-purple', 'body')}${['M150 50 L70 82', 'M180 50 V82', 'M210 50 L290 82', 'M270 136 L220 168', 'M300 136 L310 168'].map(A).join('')}${B(12, 86, 104, 48, 'f-blue', 'h1', 'About us')}${B(128, 86, 104, 48, 'f-blue', 'img', 'photo.jpg')}${B(244, 86, 104, 48, 'f-blue', 'ul')}${B(154, 172, 94, 48, 'f-green', 'li', 'One')}${B(256, 172, 94, 48, 'f-green', 'li', 'Two')}`
      }
    ],
    steppers: [{
      id: 'journey', viewBox: '0 0 360 190', title: 'The complete process',
      desc: 'Seven pictures with the screen on the left. The browser asks DNS for the IP address, connects to the server, requests the page, gets the HTML, requests three more files, shows the text when the CSS is there, and shows the image at the end.',
      svg: `<g class="step-frame" data-caption="1. You open the URL. The browser asks DNS for the IP address of the domain.">${fr('dns', 'IP address?', ['(empty)'], 'From the name to the number.')}</g>
        <g class="step-frame" data-caption="2. The browser opens a connection to the server (TCP) and encrypts it (TLS).">${fr('ask', 'TCP, TLS', ['(empty)'], 'The connection is ready.')}</g>
        <g class="step-frame" data-caption="3. The browser sends the request for the page.">${fr('ask', 'GET /about', ['(empty)'], 'This is the request.')}</g>
        <g class="step-frame" data-caption="4. The server answers with the status code 200 and the HTML.">${fr('back', '200 + HTML', ['(empty)'], 'This is the response.')}</g>
        <g class="step-frame" data-caption="5. The HTML names three more files. The browser requests them.">${fr('ask', 'CSS, JS, image', ['(empty)'], 'The text is known, but the browser waits for the CSS.')}</g>
        <g class="step-frame" data-caption="6. The CSS has arrived. The browser does layout and paint. The image is still missing.">${fr('back', 'style.css', ['About us', '[ image? ]', 'some text'], 'Now you can read the page.')}</g>
        <g class="step-frame" data-caption="7. The image arrives and is added. The page is complete.">${fr('back', 'photo.jpg', ['About us', '[ image ]', 'some text'], 'Done.')}</g>`
    }],
    demos: [
      {
        title: 'What goes wrong at which step?',
        intro: 'Choose a problem and see how far the browser gets.',
        markup: `<div class="demo-controls"><label>Problem <select class="bk-s"><option value="ok">No problem</option><option value="net">No internet</option><option value="name">The domain does not exist</option><option value="page">The path does not exist</option><option value="crash">The program on the server crashes</option></select></label></div><div class="demo-stage"><ol class="bk-list"></ol></div><p class="demo-readout bk-read" aria-live="polite"></p>`,
        css: '.bk-list{margin:0;padding-inline-start:1.4em}.bk-list li{padding:4px 0}.bk-no{color:#f87171;font-weight:700}.bk-skip{opacity:.55}:root[data-theme="light"] .bk-no{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), STEPS = ['Ask DNS for the IP address', 'Connect to the server', 'Send the request', 'Get the response', 'Show the page'];
          const CASES = {
            ok: [9, '', 'The status code is 200, and you see the page.'],
            net: [0, 'no connection to the internet', 'The browser shows its own "no internet" page.'],
            name: [0, 'there is no IP address for this domain', 'The browser says that the site can\'t be reached.'],
            page: [3, 'the server answers 404', 'You see a "not found" page. The server itself works.'],
            crash: [3, 'the server answers 500', 'You see an error page. The problem is on the server, not in your browser.']
          };
          function draw() {
            const [stop, why, end] = CASES[$('.bk-s').value];
            G.put($('.bk-list'), STEPS.map((s, i) => G.el('li', { class: i === stop ? 'bk-no' : i > stop ? 'bk-skip' : null }, s + (i < stop ? ': done' : i === stop ? ': ' + why : stop === 3 ? ': only an error page' : ': does not happen'))));
            G.put($('.bk-read'), end);
          }
          $('.bk-s').addEventListener('change', draw); draw();
        },
        read: 'With a wrong **domain** the browser never reaches a server. With a wrong **path** it does, and the server answers 404.'
      },
      {
        title: 'When does the page appear?',
        intro: 'The HTML always arrives after 0.5 seconds. You choose what is slow.',
        markup: `<div class="demo-controls"><label>Time <input type="range" class="sl-t" min="0" max="30" value="0"></label><label><input type="checkbox" class="sl-c"> The CSS is slow</label><label><input type="checkbox" class="sl-p"> The image is slow</label><label><input type="checkbox" class="sl-d" checked> The script has defer</label></div><div class="demo-stage"><div class="sl-phone" aria-hidden="true"></div></div><p class="demo-readout sl-read" aria-live="polite"></p>`,
        css: '.sl-phone{width:150px;height:210px;margin:auto;border:3px solid #64748b;border-radius:18px;padding:14px;background:#fff;color:#111;display:flex;flex-direction:column;gap:10px}.sl-phone b{color:#1e3a8a;font-size:1.1rem}.sl-pic{height:80px;border-radius:8px;border:2px dashed #94a3b8;display:grid;place-items:center;font-size:.85rem}.sl-pic.is-in{background:#bfdbfe;border:0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const t = Number($('.sl-t').value) / 10, css = $('.sl-c').checked ? 2 : 0.8, photo = $('.sl-p').checked ? 2.8 : 1, defer = $('.sl-d').checked, script = 1.6;
            const text = Math.max(css, defer ? 0 : script), shown = t >= text;
            G.put($('.sl-phone'), shown ? [G.el('b', {}, 'About us'), G.el('div', { class: 'sl-pic' + (t >= photo ? ' is-in' : '') }, t >= photo ? 'image' : 'waiting'), G.el('span', {}, 'We build websites.')] : null);
            G.put($('.sl-read'), t.toFixed(1) + ' seconds: ' + (t < 0.5 ? 'nothing has arrived yet.' : !shown ? (t < css ? 'the text is here, but the browser waits for the CSS.' : 'the CSS is here, but the browser is stuck at the script.') : t < photo ? 'you can read the text. The image is still missing.' : 'everything is there.'));
          }
          for (const s of ['.sl-t', '.sl-c', '.sl-p', '.sl-d']) $(s).addEventListener('input', draw); draw();
        },
        read: 'Try all three. A slow image does not keep the page empty. Slow CSS does. So does a slow script without `defer`.'
      },
      {
        title: 'Put the steps in order',
        intro: 'Press the steps in the order in which they happen.',
        markup: `<div class="demo-controls od-left"></div><div class="demo-stage"><ol class="od-done"></ol></div><div class="demo-controls"><button type="button" class="od-again">Start again</button></div><p class="demo-readout od-read" aria-live="polite"></p>`,
        css: '.od-done{margin:0;padding-inline-start:1.4em;min-height:3em}',
        js(root, G) {
          const $ = s => root.querySelector(s), RIGHT = ['Ask DNS for the IP address', 'Connect to the server', 'Request the page', 'Get the HTML', 'Request the other files', 'Wait for the CSS', 'Show the text', 'Add the image'], MIX = [4, 0, 6, 2, 7, 1, 5, 3];
          let at = 0;
          function draw(text) {
            G.put($('.od-left'), MIX.filter(i => i >= at).map(i => G.el('button', { type: 'button', onclick() { if (i === at) { at++; draw(at === RIGHT.length ? 'Correct. That is the complete process.' : 'Right. What comes next?'); } else draw('Not yet. Something else has to happen before "' + RIGHT[i] + '".'); } }, RIGHT[i])));
            G.put($('.od-done'), RIGHT.slice(0, at).map(s => G.el('li', {}, s)));
            G.put($('.od-read'), text);
          }
          $('.od-again').addEventListener('click', () => { at = 0; draw('Which one is first?'); }); draw('Which one is first?');
        },
        read: 'If you got stuck, read that step again.'
      }
    ],
    takeaways: [
      'The browser asks with a request, and the server answers with a response.',
      'DNS turns the domain into the IP address of the server.',
      'The status code says whether it worked: 200 yes, 404 no such page, 500 the server failed.',
      'The HTML comes first. It names all the other files.',
      'The browser waits for the CSS before it shows the page. It does not wait for images.',
      'Write `defer` on your scripts, so that they do not stop the reading of the HTML.'
    ],
    words: [
      ['URL', 'The full address of a page.'], ['IP address', 'The number of a computer on the internet.'], ['DNS', 'The service that gives the IP address for a domain.'], ['Round trip', 'One message to the server and its answer back.'], ['Request', 'The browser asks for a file.'], ['Response', 'The server answers.'], ['Status code', 'The number that says whether a request worked.'], ['HTML', 'The text and structure of a page.'], ['CSS', 'The design of a page.'], ['JavaScript', 'The program code of a page.'], ['DOM', 'The tree of all elements in the memory of the browser.']
    ],
    quiz: [
      ['What is the difference between a browser and a server?', 'The browser asks for pages and shows them. The server stores the pages and sends them.'],
      ['Why does the browser need DNS?', 'Because it can only connect to an IP address. DNS gives the IP address for the domain.'],
      ['What does the status code 500 mean?', 'The request reached the server, but the program on the server failed.'],
      ['A page has one CSS file, one script and three images. How many requests is that?', 'Six: one for the HTML, one for the CSS, one for the script and three for the images.'],
      ['The text is visible, and an image appears later. Is that an error?', 'No. The browser does not wait for images.'],
      ['What does `defer` do?', 'The browser goes on reading the HTML while it fetches the script. It runs the script when all the HTML has been read.']
    ],
    deeper: [
      { title: 'Render-blocking and parser-blocking', body: [
        'These are the names for steps 6 and 7. CSS is **render-blocking**: the browser waits for it before it shows anything. A normal script is **parser-blocking**: the part of the browser that reads the HTML is called the parser, and the script stops it.',
        'The browser also has a **preload scanner**. It looks ahead in the HTML for file names. So files are requested early, even while the parser is stopped by a script.'
      ] },
      { title: 'defer, async and module', body: [
        { table: { title: 'Four ways to load a script', head: ['Written as', 'Does the reading stop?', 'When does it run?'], rows: [['`<script src>`', 'Yes', 'Immediately'], ['`defer`', 'No', 'After the whole HTML has been read, in order'], ['`async`', 'Only while it runs', 'As soon as it has arrived, in any order'], ['`type="module"`', 'No', 'Like `defer`']] } },
        'Use `async` only for scripts that do not depend on others. Two scripts that depend on each other need `defer`, because it keeps their order.'
      ] },
      { title: 'The second visit is faster', body: [
        'The browser keeps copies of files in its **cache**. On the next page it already has the CSS and the script, and the connection may still be open. So it only has to fetch the new HTML and new images.',
        'The server decides how long a copy may be used, with a line called `Cache-Control` in its response.'
      ] }
    ],
    say: [
      'The browser looks up the IP address of the host with DNS. Then it opens a connection to the server and sets up encryption. After that it sends an HTTP request, and the server answers with a status code and the HTML.',
      'While the HTML arrives, the browser builds the DOM from it and requests the other files that it mentions. CSS blocks rendering, so nothing is shown until it is there. A normal script blocks reading the HTML, and that is why I use defer.',
      'With the DOM and the styles, the browser calculates the layout and paints the page. Images come in later and do not block anything.'
    ],
    follow: [
      ['What are `DOMContentLoaded` and `load`?', 'Two signals that the browser sends to your JavaScript. `DOMContentLoaded` means that the HTML has been read and the deferred scripts have run. `load` means that everything is there, images included. For your own code, the first one is nearly always enough.'],
      ['The page is slow. Where do you look first?', 'In the Network panel. Is the first line slow? Then it is the server or the distance. Is the HTML there early, but the screen stays empty? Then I look for CSS and scripts that the browser waits for. Is only one image late? Then the image is probably too big.'],
      ['Why does a server far away make a page slow, even with fast internet?', 'Because of the round trips. DNS, connection, encryption and the request itself each need at least one. If one takes 200 milliseconds, that is almost a second before the first text arrives. A CDN helps, because it keeps copies of the files in many places near the users.'],
      ['What should you add to an `<img>` so that the page does not jump?', 'Its `width` and `height`. Then the browser keeps the right space free before the image has arrived.']
    ],
    prereqs: [],
    related: ['html-basics', 'css-basics', 'devtools', 'performance-basics'],
    staff: ['Count round trips before kilobytes.', 'Keep important files in the HTML, where the preload scanner sees them.', 'Look at real visitors, not only at your own laptop.'],
    sources: [
      ['MDN: How browsers load websites', 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_browsers_load_websites'],
      ['MDN: How browsers work', 'https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work'],
      ['MDN: HTTP response status codes', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status'],
      ['MDN: The script element', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script']
    ],
    portal: {
      good: [
        'Address, DNS (name to number), connection and encryption, request, response with a status code and the HTML. Then CSS, scripts and images, then layout and paint.',
        'The browser waits for the CSS before it shows anything, but not for images. A normal script stops the reading, so use `defer`.'
      ],
      code: { lang: 'html', tags: ['html', 'rendering', 'network'], src: '<link rel="stylesheet" href="style.css">     <!-- the browser waits for this one -->\n<script src="app.js" defer></script>         <!-- fetched now, run after the HTML has been read -->\n<h1>About us</h1>\n<img src="photo.jpg" alt="Our office" width="600" height="400">  <!-- the browser does not wait for this one -->' }
    }
  });
})();
