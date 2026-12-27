(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  // One frame of the recap: the phone and the server, what travels between them, and what the screen shows.
  const fr = (go, msg, screen, note) => `${B(10, 14, 100, 130, 'f-blue')}${T(60, 34, 'your phone', 'd-dim d-small d-mid')}${screen.map((s, i) => T(60, 70 + i * 22, s, (i ? 'd-small d-text' : 'd-bold') + ' d-mid')).join('')}
    ${B(256, 44, 94, 70, 'f-green', go === 'dns' ? 'DNS' : 'server')}${go === 'none' ? '' : go === 'back' ? A('M250 80 H118') : A('M116 80 H248')}${T(183, 68, msg, 'd-small d-text d-mid')}${T(180, 176, note, 'd-dim d-small d-mid')}`;

  registerGuide('page-load', {
    schema: 3,
    id: 'page-load', track: 'web', order: 1, level: 'Easy',
    title: 'How does a browser load a page?',
    concepts: ['networking', 'rendering'],
    verified: '2026-12-27',
    goal: 'You tap a link, and a second later you see a page. By the end of this guide you can explain, in your own words, what happened in that second.',
    ask: ['What happens between the tap on a link and the finished page?', 'What are DNS, a request and a status code?', 'What does the browser wait for before it shows a page?', 'What does `defer` do?'],
    plain: 'I tap on a link. What does my phone do until I see the page?',
    start: {
      know: 'You need to know nothing yet. If you have ever opened a website, you are ready.',
      need: 'Just this page. Read it slowly, and try to answer the yellow questions before you open the answers. That is where most of the learning happens.'
    },
    analogy: {
      title: 'eating at a restaurant',
      paras: ['You tell the waiter what you want. The kitchen makes it, and it comes to your table. You never walk into the kitchen.', 'It is the same on the web. **You** tap a link. The **kitchen** is a computer far away, called a server. Your **table** is the screen.']
    },
    big: [
      'Here is the whole story in three sentences. You tap a link, and your browser asks another computer for the page. That computer sends it back. Your browser draws it on your screen.',
      { figure: 'ask' },
      { word: ['Browser', 'The app you use to open websites. Chrome, Safari, Edge and Firefox are browsers.'] },
      { word: ['Server', 'A computer that is always switched on and waits for others to ask it for something. Every website lives on one.'] },
      'The steps below only look closer at these three sentences. If you ever feel lost, come back up here.',
      { think: { q: 'You are on a train and your phone has no signal. You tap a link. Which part of the story fails?', a: 'The asking. Your browser cannot reach the server, so nothing comes back, and there is nothing to draw. The "no internet" page that you see was made by the browser itself.' } }
    ],
    lesson: [
      {
        title: 'Reading a web address',
        body: [
          'We will use one small website for the whole guide: a tea stall that shows its menu online. Its address looks like this:',
          { lines: { lang: 'http', rows: [
            ['https://', '**How** to talk. It means "use the normal language of the web, and keep the conversation private".'],
            ['teastall.example', '**Who** to talk to. This is the name of the website.'],
            ['/menu', '**What** you want from it. Here it is the page with the menu.']
          ] } },
          { word: ['URL', 'The proper name for a web address. It says how to talk, who to talk to, and what you want.'] },
          { think: { q: 'A friend sends you `https://teastall.example/photos`. Is that the same website? What is different?', a: 'It is the same website, because the name is the same. Only the last part has changed, so you are asking the same server for a different page.' } }
        ]
      },
      {
        title: 'Finding the right computer',
        body: [
          'Now there is a small problem. You know the **name** of the website. But computers on the internet do not find each other by name. They use numbers.',
          'You know this from your phone. You tap a friend\'s name in your contacts, and the phone dials the number. You do not have to remember it. The internet has a contacts list too.',
          { word: ['IP address', 'The number of a computer on the internet, for example `192.0.2.24`.'] },
          { word: ['DNS', 'The contacts list of the internet. You give it a name, and it gives you the number.'] },
          { figure: 'dns' },
          'The browser remembers the number for a while. So it does not have to ask again for every page you open.',
          { think: { q: 'You make a typing mistake and enter `teastal.example`. Nobody owns that name. What happens?', a: 'DNS has no number for it. So your browser does not know which computer to call, and it says something like "This site can\'t be reached". No server was ever asked.' } }
        ]
      },
      {
        title: 'Saying hello first',
        body: [
          'Your browser has the number. Before it can ask for the menu, it does two quick things.',
          { ordered: ['**It checks that the server is there.** "Hello, can you hear me?" "Yes, I can." Now there is a connection.', '**They agree on a secret code.** From now on, nobody in between can read what they say. This is what the "s" in `https` stands for.'] },
          'You see none of this on your screen. But it takes time, because each message has to travel to the server and back.',
          { word: ['Round trip', 'One message to the server, plus the answer on its way back. If the server is far away, each round trip takes longer.'] }
        ]
      },
      {
        title: 'Asking for the page',
        body: [
          'Now comes the real question. It is only a few lines of text, and you can almost read it out loud:',
          { lines: { title: 'What your browser sends (a little shortened)', lang: 'http', rows: [
            ['GET /menu', '"Please give me the menu page." `GET` means "I only want to read something".'],
            ['Host: teastall.example', '"I mean this website." One server can look after many websites.']
          ] } },
          { word: ['Request', 'The message in which your browser asks for something.'] },
          'And this is what comes back:',
          { lines: { title: 'What the server answers (also shortened)', lang: 'http', rows: [
            ['200 OK', '"Here you are." The number 200 means that everything worked.'],
            ['Content-Type: text/html', '"What I am sending you is a web page."'],
            ['<h1>Our menu</h1>', 'And then the page itself begins.']
          ] } },
          { word: ['Response', 'The answer of the server. It begins with a number, and then comes what you asked for.'] },
          { word: ['Status code', 'That number at the beginning. It says how it went.'] },
          { table: { title: 'Three status codes are enough for now', head: ['Number', 'What the server says', 'In a restaurant'], rows: [['**200**', 'Here you are.', 'Your tea arrives.'], ['**404**', 'I do not have this page.', '"Sorry, that is not on our menu."'], ['**500**', 'Something broke on my side.', '"Sorry, the stove is not working."']] } },
          { think: { q: 'You open a page and see "404". Is the server broken?', a: 'No. It is working fine, and it even answered you. It just has no page at this address. Maybe the page was deleted, or the link has a typing mistake.' } },
          { demo: 0 }
        ]
      },
      {
        title: 'One page is really many files',
        body: [
          'You might expect that everything arrives at once: text, colours, photos. It does not. First comes only one file with text. That text **mentions** the other files.',
          { lines: { title: 'A part of the file that arrived', lang: 'html', rows: [
            ['<link rel="stylesheet" href="style.css">', '"My colours and sizes are in another file, `style.css`."'],
            ['<script src="cart.js" defer></script>', '"This small program makes my buttons work." We will come back to the word `defer`.'],
            ['<h1>Our menu</h1>', 'A heading. This text is already here.'],
            ['<img src="tea.jpg" alt="A cup of tea">', '"Put the photo `tea.jpg` here." The photo itself is not in this file.']
          ] } },
          'You do not have to write any of this yet. That is the next guide. Just notice the three file names.',
          { word: ['HTML', 'The first file. It holds the text and says what each part is: a heading, a photo, a button.'] },
          { word: ['CSS', 'The file for the looks: colours, sizes, distances.'] },
          { word: ['JavaScript', 'The file with small programs, for things that react when you tap them.'] },
          { think: { q: 'How many times does your browser have to ask the server for this page?', a: 'Four times. Once for the HTML, and then once each for `style.css`, `cart.js` and `tea.jpg`.' } },
          { callout: { kind: 'tip', title: 'See it for yourself (on a computer)', paras: ['Open any website, press **F12** (on a Mac: **Option + Command + I**), choose the tab called **Network**, and reload the page. Each line is one file that your browser asked for. A big website easily has more than a hundred.'] } }
        ]
      },
      {
        title: 'Why the screen stays empty for a moment',
        body: [
          'The HTML has arrived. Your browser now knows every word of the menu. And still it shows you… nothing. Why?',
          '**It is waiting for the CSS.** Without it, you would first see plain black text, and a moment later everything would jump into its real design. That looks broken. So the browser waits on purpose.',
          'It does **not** wait for photos. It shows the text, leaves an empty space, and puts the photo in when it arrives. You have seen this many times.',
          'Try it. Move the time from left to right and watch the little phone. Then make one of the files slow and do it again.',
          { demo: 1 },
          { think: { q: 'The photo is huge, and the CSS file is tiny. Both are slow today. Which one keeps the menu text away from you?', a: 'The tiny CSS file. What matters is not how big a file is, but whether the browser waits for it. It waits for the CSS. It does not wait for the photo.' } }
        ]
      },
      {
        title: 'Why programmers write "defer"',
        body: [
          'A JavaScript file is a program, and a program can change the page. So the browser is careful. When it comes to a script, it **stops reading** the HTML, fetches the script, runs it, and only then reads on. Our script stands above the menu, so the menu has to wait.',
          'For you, that means a longer wait, maybe only for a shopping cart button. One small word solves this:',
          { lines: { lang: 'html', rows: [
            ['<script src="cart.js"></script>', '"Stop. Get this file and run it. Then you may read on."'],
            ['<script src="cart.js" defer></script>', '"Get this file while you keep reading. Run it when you have read everything."']
          ] } },
          'For now, one rule is enough: **write `defer`**. In the demo above, switch it off and see what happens to the text.'
        ]
      },
      {
        title: 'From text to a picture',
        body: [
          'The files are there. But a file is only text, and your screen needs coloured dots. The browser gets there in four steps:',
          { ordered: ['**Sort it.** It reads the HTML and notes which part is inside which.', '**Style it.** For each part, it looks up the colour and size in the CSS.', '**Place it.** It works out where everything goes on **your** screen. On a phone, that is different from a laptop.', '**Paint it.** It fills in the dots, and you see the page.'] },
          { figure: 'tree' },
          'Why a tree? Because parts sit inside other parts. The page contains a list, and the list contains two teas.',
          { word: ['DOM', 'This tree. It is the page as the browser keeps it in its memory. Later, your JavaScript will work with it.'] },
          { think: { q: 'You turn your phone sideways. Which of the four steps have to be done again?', a: 'Placing and painting, at least. The text and the family tree are the same, but the screen is wider now, so everything gets a new place. The browser does **not** ask the server again.' } }
        ]
      }
    ],
    after: [
      'Here is the whole journey once more, in seven pictures. Tap through it, and say each step out loud before you read it.',
      { stepper: 'journey' }
    ],
    walk: [
      'This is the whole file that the server of the tea stall sends. You have seen the important lines above. Read it from top to bottom, the way the browser does.',
      { code: { label: 'index.html', lang: 'html', src: '<!doctype html>\n<html lang="en">\n<head>\n  <title>Our menu</title>\n  <link rel="stylesheet" href="style.css">\n  <script src="cart.js" defer></script>\n</head>\n<body>\n  <h1>Our menu</h1>\n  <img src="tea.jpg" alt="A cup of tea">\n  <ul>\n    <li>Ginger tea</li>\n    <li>Lemon tea</li>\n  </ul>\n</body>\n</html>', notes: [
        '**The upper part, `<head>`,** is for the browser. Here it finds two files to fetch: the CSS, which it waits for, and the script, which it does not wait for.',
        '**The lower part, `<body>`,** is what you see. The heading and the list are already in this file. Only the photo has to be fetched.'
      ] } },
      'Now do it from memory. This is harder than reading, and that is the point.',
      { demo: 2 }
    ],
    mistakes: [
      { wrong: '"There is a padlock, so I can trust this shop."', right: 'The padlock only says that nobody can **listen in**. A fake shop can have one too. Check the name in the address.' },
      { wrong: '"DNS sends me the page."', right: 'DNS only gives you the **number** of the right computer. The page comes from the server.' },
      { wrong: '"The page arrives in one piece."', right: 'First comes the HTML. The CSS, each script and each photo need a request of their own.' },
      { wrong: '"The page stays empty because the photo is so big."', right: 'The browser does not wait for photos. Look for a slow CSS file, or for a script without `defer`.' },
      { wrong: '"404 means that the website is down."', right: 'The server is fine and has answered you. It only has no page at this address.' }
    ],
    figures: [
      {
        id: 'ask', viewBox: '0 0 360 150', title: 'Asking and answering',
        desc: 'On the left your browser, on the right the server. An arrow to the right says: please give me the page. An arrow to the left says: here it is.',
        caption: 'You ask, the server answers. Every website in the world works like this.',
        svg: `${B(8, 36, 96, 76, 'f-blue', 'browser', 'on your phone')}${B(256, 36, 96, 76, 'f-green', 'server', 'far away')}${T(180, 46, 'May I have the page?', 'd-small d-text d-mid')}${A('M110 60 H250')}${A('M250 92 H110')}${T(180, 112, 'Here it is.', 'd-small d-text d-mid')}`
      },
      {
        id: 'dns', viewBox: '0 0 360 190', title: 'First the number, then the call',
        desc: 'Step one: the browser asks DNS, who is teastall.example? DNS answers 192.0.2.24. Step two: the browser can now talk to the computer with this number, the server of the tea stall.',
        caption: 'DNS does not send you the page. It only tells you **where** to ask.',
        svg: `${B(8, 60, 90, 70, 'f-blue', 'browser')}${B(252, 8, 100, 58, 'f-yellow', 'DNS', 'contacts list')}${B(252, 122, 100, 58, 'f-green', 'server', '192.0.2.24')}${A('M102 78 L246 36')}${A('M102 112 L246 150')}${T(8, 22, '1. Who is teastall.example?', 'd-small d-text')}${T(108, 158, '2. Hello,', 'd-small d-text')}${T(108, 174, '192.0.2.24!', 'd-small d-text')}`
      },
      {
        id: 'tree', viewBox: '0 0 360 230', title: 'The tea menu as a tree',
        desc: 'At the top the page. Below it a heading, Our menu, a photo and a list. Below the list two items, Ginger tea and Lemon tea.',
        caption: 'Like a family tree. The two teas are the "children" of the list.',
        svg: `${B(130, 8, 100, 40, 'f-purple', 'page')}${['M150 50 L70 82', 'M180 50 V82', 'M210 50 L290 82', 'M270 136 L220 168', 'M300 136 L310 168'].map(A).join('')}${B(12, 86, 104, 48, 'f-blue', 'heading', 'Our menu')}${B(128, 86, 104, 48, 'f-blue', 'photo', 'tea.jpg')}${B(244, 86, 104, 48, 'f-blue', 'list')}${B(154, 172, 94, 48, 'f-green', 'item', 'Ginger tea')}${B(256, 172, 94, 48, 'f-green', 'item', 'Lemon tea')}`
      }
    ],
    steppers: [{
      id: 'journey', viewBox: '0 0 360 190', title: 'The whole journey',
      desc: 'Seven pictures with your phone on the left. It asks DNS for the number, says hello to the server, asks for the menu, gets the HTML, asks for three more files, shows the text when the CSS is there, and shows the photo at the end.',
      svg: `<g class="step-frame" data-caption="1. You tap the link. Your browser only knows a name, so it asks DNS for the number.">${fr('dns', 'who is it?', ['(empty)'], 'Name in, number out.')}</g>
        <g class="step-frame" data-caption="2. It calls that number, and both agree on a secret code. Now they can talk in private.">${fr('ask', 'hello!', ['(empty)'], 'Two short hellos. You see nothing yet.')}</g>
        <g class="step-frame" data-caption="3. It asks for the page.">${fr('ask', 'GET /menu', ['(empty)'], 'This is the request.')}</g>
        <g class="step-frame" data-caption="4. The server answers: 200, here you are. The HTML arrives.">${fr('back', '200 + HTML', ['(empty)'], 'This is the response.')}</g>
        <g class="step-frame" data-caption="5. The HTML mentions three more files, so the browser asks for them too.">${fr('ask', 'CSS, photo, JS', ['(empty)'], 'It knows the text, but waits for the CSS.')}</g>
        <g class="step-frame" data-caption="6. The CSS is there. The browser paints the page. The place for the photo is still empty.">${fr('back', 'style.css', ['Our menu', '[ photo? ]', 'Ginger tea'], 'Now you can read.')}</g>
        <g class="step-frame" data-caption="7. The photo arrives and goes into its place. The page is complete.">${fr('back', 'tea.jpg', ['Our menu', '[ photo ]', 'Ginger tea'], 'Done. All this often takes about a second.')}</g>`
    }],
    demos: [
      {
        title: 'Break it on purpose',
        intro: 'Choose what goes wrong, and see how far your browser gets.',
        markup: `<div class="demo-controls"><label>What happens today? <select class="bk-s"><option value="ok">Everything works</option><option value="net">My phone has no internet</option><option value="name">I typed the name wrong</option><option value="page">I ask for a page that does not exist</option><option value="stove">The program on the server crashes</option></select></label></div><div class="demo-stage"><ol class="bk-list"></ol></div><p class="demo-readout bk-read" aria-live="polite"></p>`,
        css: '.bk-list{margin:0;padding-inline-start:1.4em}.bk-list li{padding:4px 0}.bk-no{color:#f87171;font-weight:700}.bk-skip{opacity:.55}:root[data-theme="light"] .bk-no{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), STEPS = ['Ask DNS for the number', 'Say hello to the server', 'Ask for the page', 'Get the page', 'Draw it'];
          const CASES = {
            ok: [9, '', 'You see the menu. The status code was 200.'],
            net: [0, 'the question cannot leave your phone', 'Your browser shows its own "no internet" page.'],
            name: [0, 'nobody has this name', 'Your browser says that the site can\'t be reached.'],
            page: [3, 'the server answers 404: I do not have that', 'You see a page that says "not found". The server itself is fine.'],
            stove: [3, 'the server answers 500: something broke here', 'You see an error page. Trying again later may help. It is not your fault.']
          };
          function draw() {
            const [stop, why, end] = CASES[$('.bk-s').value];
            G.put($('.bk-list'), STEPS.map((s, i) => G.el('li', { class: i === stop ? 'bk-no' : i > stop ? 'bk-skip' : null }, s + (i < stop ? ': done' : i === stop ? ': ' + why : stop === 3 ? ': an error page, not the menu' : ': does not happen'))));
            G.put($('.bk-read'), end);
          }
          $('.bk-s').addEventListener('change', draw); draw();
        },
        read: 'Notice the difference: with a wrong **name** you never reach a server. With a wrong **page** you do, and it answers.'
      },
      {
        title: 'One second, in slow motion',
        intro: 'The HTML always arrives after half a second. You decide about the rest.',
        markup: `<div class="demo-controls"><label>Time <input type="range" class="sl-t" min="0" max="30" value="0"></label><label><input type="checkbox" class="sl-c"> The CSS is slow</label><label><input type="checkbox" class="sl-p"> The photo is slow</label><label><input type="checkbox" class="sl-d" checked> The script has defer</label></div><div class="demo-stage"><div class="sl-phone" aria-hidden="true"></div></div><p class="demo-readout sl-read" aria-live="polite"></p>`,
        css: '.sl-phone{width:150px;height:210px;margin:auto;border:3px solid #64748b;border-radius:18px;padding:14px;background:#fff;color:#111;display:flex;flex-direction:column;gap:10px}.sl-phone b{color:#9a3412;font-size:1.1rem}.sl-pic{height:80px;border-radius:8px;border:2px dashed #94a3b8;display:grid;place-items:center;font-size:.85rem}.sl-pic.is-in{background:#fdba74;border:0}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const t = Number($('.sl-t').value) / 10, css = $('.sl-c').checked ? 2 : 0.8, photo = $('.sl-p').checked ? 2.8 : 1, defer = $('.sl-d').checked, script = 1.6;
            const text = Math.max(css, defer ? 0 : script), shown = t >= text;
            G.put($('.sl-phone'), shown ? [G.el('b', {}, 'Our menu'), G.el('div', { class: 'sl-pic' + (t >= photo ? ' is-in' : '') }, t >= photo ? 'photo' : 'waiting'), G.el('span', {}, 'Ginger tea'), G.el('span', {}, 'Lemon tea')] : null);
            G.put($('.sl-read'), t.toFixed(1) + ' seconds: ' + (t < 0.5 ? 'nothing has arrived yet.' : !shown ? (t < css ? 'the text is here, but the browser waits for the CSS.' : 'the CSS is here, but the browser is stuck at the script.') : t < photo ? 'you can read the menu. The photo is still on its way.' : 'everything is there.'));
          }
          for (const s of ['.sl-t', '.sl-c', '.sl-p', '.sl-d']) $(s).addEventListener('input', draw); draw();
        },
        read: 'Try all three. A slow photo does not stop you from reading. Slow CSS does. So does a script without `defer`.'
      },
      {
        title: 'Put the journey in order',
        intro: 'Tap the steps in the order in which they happen.',
        markup: `<div class="demo-controls od-left"></div><div class="demo-stage"><ol class="od-done"></ol></div><div class="demo-controls"><button type="button" class="od-again">Start again</button></div><p class="demo-readout od-read" aria-live="polite"></p>`,
        css: '.od-done{margin:0;padding-inline-start:1.4em;min-height:3em}',
        js(root, G) {
          const $ = s => root.querySelector(s), RIGHT = ['Ask DNS for the number', 'Say hello to the server', 'Ask for the page', 'Get the HTML', 'Ask for the other files', 'Wait for the CSS', 'Paint the text', 'Put in the photo'], MIX = [4, 0, 6, 2, 7, 1, 5, 3];
          let at = 0;
          function draw(text) {
            G.put($('.od-left'), MIX.filter(i => i >= at).map(i => G.el('button', { type: 'button', onclick() { if (i === at) { at++; draw(at === RIGHT.length ? 'That is all of it. You can now explain how a page loads.' : 'Yes. What comes next?'); } else draw('Not yet. Something else has to happen before "' + RIGHT[i] + '".'); } }, RIGHT[i])));
            G.put($('.od-done'), RIGHT.slice(0, at).map(s => G.el('li', {}, s)));
            G.put($('.od-read'), text);
          }
          $('.od-again').addEventListener('click', () => { at = 0; draw('Which one is first?'); }); draw('Which one is first?');
        },
        read: 'If you got stuck, that shows you exactly which part to read again.'
      }
    ],
    takeaways: [
      'Your browser asks, a server answers, and your browser draws. That is the whole story.',
      'DNS turns the name of a website into the number of a computer.',
      'The status code says how it went: 200 worked, 404 no such page, 500 the server has a problem.',
      'The HTML comes first. It mentions all the other files.',
      'The browser waits for the CSS before it shows anything. It does not wait for photos.',
      'Write `defer` on your scripts, so that nobody has to wait for them.'
    ],
    words: [
      ['Browser', 'The app that opens websites.'], ['Server', 'The computer far away that sends you the page.'], ['URL', 'The full web address.'], ['IP address', 'The number of a computer on the internet.'], ['DNS', 'The contacts list of the internet. It turns names into numbers.'], ['Round trip', 'One message to the server and its answer back.'], ['Request', 'The message in which your browser asks for something.'], ['Response', 'The answer of the server.'], ['Status code', 'The number that says how it went.'], ['HTML', 'The file with the text of the page. It also says what each part is.'], ['CSS', 'The file for the looks: colours and sizes.'], ['JavaScript', 'Small programs that react when you tap something.'], ['DOM', 'The page as a tree in the memory of the browser.']
    ],
    quiz: [
      ['What is the difference between a browser and a server?', 'The browser is the app on your device that asks and draws. The server is the computer somewhere else that answers.'],
      ['Why does the browser need DNS?', 'Because computers find each other by number and not by name. DNS gives the number that belongs to the name.'],
      ['You see "404". Did your request reach the server?', 'Yes. The server answered that it has no such page.'],
      ['A page has one CSS file, one script and three photos. How many requests is that?', 'Six: one for the HTML, one for the CSS, one for the script and three for the photos.'],
      ['The text appears, and a photo pops in later. Is something broken?', 'No. The browser does not wait for photos, so that you can start reading.'],
      ['What does `defer` tell the browser?', 'Fetch this script while you keep reading, and run it when you have read the whole HTML.']
    ],
    deeper: [
      { title: 'The proper names for what you already know', body: [
        { table: { title: 'The same story, in the words of an interview', head: ['In this guide', 'In an interview'], rows: [['saying hello', 'opening a **TCP** connection'], ['agreeing on a secret code', 'the **TLS** handshake'], ['the time until the first bit of the page arrives', '**TTFB**, time to first byte'], ['the browser waits for the CSS', 'CSS is **render-blocking**'], ['a normal script stops the reading', 'it is **parser-blocking**'], ['the CSS, sorted by the browser', 'the **CSSOM**'], ['placing, then painting', '**layout**, then **paint**']] } },
        'There is also a quick helper, the **preload scanner**. It runs ahead through the HTML and looks only for file names. So the other files are requested early, even while the browser is stuck at a script.'
      ] },
      { title: 'defer, async and module', body: [
        { table: { title: 'Four ways to load a script', head: ['Written as', 'Does the reading stop?', 'When does it run?'], rows: [['`<script src>`', 'Yes', 'Immediately'], ['`defer`', 'No', 'After the whole HTML has been read, in order'], ['`async`', 'Only while it runs', 'As soon as it has arrived, in any order'], ['`type="module"`', 'No', 'Like `defer`']] } },
        'Use `async` only for scripts that need nothing else, such as a visitor counter. Two scripts that depend on each other need `defer`, because it keeps their order.'
      ] },
      { title: 'The second visit is faster', body: [
        'The browser keeps copies of files in its **cache**. On the next page it already has the CSS and the script, and the connection may still be open. So only the new HTML and new photos have to travel.',
        'The server decides how long a copy may be used, with a line called `Cache-Control` in its response.'
      ] }
    ],
    say: [
      'The browser looks up the IP address of the host with DNS. Then it opens a connection to the server and sets up encryption. After that it sends an HTTP request, and the server answers with a status code and the HTML.',
      'While the HTML arrives, the browser builds the DOM from it and requests the other files that it mentions. CSS blocks rendering, so nothing is shown until it is there. A normal script blocks reading the HTML, and that is why I use defer.',
      'With the DOM and the styles, the browser calculates the layout and paints the page. Images come in later and do not block anything.'
    ],
    follow: [
      ['What are `DOMContentLoaded` and `load`?', 'Two signals that the browser sends to your JavaScript. `DOMContentLoaded` means that the HTML has been read and the deferred scripts have run. `load` means that everything is there, photos included. For your own code, the first one is nearly always enough.'],
      ['The page is slow. Where do you look first?', 'In the Network panel. Is the first line slow? Then it is the server or the distance. Is the HTML there early, but the screen stays empty? Then I look for CSS and scripts that the browser waits for. Is only one photo late? Then the photo is too big.'],
      ['Why does a server far away make a page slow, even with fast internet?', 'Because of the round trips. DNS, connection, encryption and the request itself each need at least one. If one takes 200 milliseconds, that is almost a second before the first text arrives. A CDN helps, because it keeps copies of the files in many places near the users.'],
      ['What should you add to an `<img>` so that the page does not jump?', 'Its `width` and `height`. Then the browser keeps the right space free before the photo has arrived.']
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
        'Address, DNS (name to number), connection and encryption, request, response with a status code and the HTML. Then CSS, scripts and photos, then layout and paint.',
        'The browser waits for the CSS before it shows anything, but not for photos. A normal script stops the reading, so use `defer`.'
      ],
      code: { lang: 'html', tags: ['html', 'rendering', 'network'], src: '<link rel="stylesheet" href="style.css">     <!-- the browser waits for this one -->\n<script src="cart.js" defer></script>        <!-- fetched now, run after the HTML has been read -->\n<h1>Our menu</h1>\n<img src="tea.jpg" alt="A cup of tea" width="600" height="400">  <!-- nobody waits for this one -->' }
    }
  });
})();
