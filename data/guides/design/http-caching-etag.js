(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('http-caching-etag', {
    schema: 3,
    id: 'http-caching-etag',
    track: 'design',
    order: 3,
    level: 'Easy',
    title: 'HTTP caching: Cache-Control, ETag and content-hashed assets',
    concepts: ['networking', 'caching', 'performance', 'http'],
    verified: '2026-12-29',
    goal: 'After this guide you can give each file of a website the right `Cache-Control` header, and explain why.',
    ask: ['What is the difference between **`no-cache`** and **`no-store`**?', 'What are **`ETag`**, **`If-None-Match`** and **`304`**?', 'Why may a file with a hash in its name be stored for a **year**, but the HTML not?', 'What happens to pages that are **still open** when you publish a new version?'],
    plain: 'The browser keeps files so that it does not have to load them again. How does it know whether its copy is still right?',
    start: {
      know: 'You know that a page consists of many files, and that each file is a request and an answer.',
      need: 'An answer has a body (the file) and **headers** (information about the file). In this guide we need nearly only one header: `Cache-Control`.'
    },
    words: [
      ['Cache', 'A place for copies, so that something does not have to be fetched again.'], ['Cache-Control', 'The header that says how long a copy may be used.'], ['Fresh', 'Young enough: may be used without asking.'], ['Stale', 'Too old: better ask first.'], ['Validation', 'Asking the server: is my copy still right?'], ['ETag', 'A label for exactly this version of a file.'], ['304 Not Modified', 'The answer "your copy is still right".'], ['Hash', 'Letters calculated from the content. Other content gives other letters.'], ['CDN', 'Servers all over the world that keep copies for all users.'],
      ['Strong ETag', 'Every byte is the same.'],
      ['Weak ETag', 'The content means the same, although some bytes may differ. It begins with `W/`.']
    ],
    big: [
      'When the browser needs a file, there are three cases:',
      { figure: 'three' },
      { ordered: ['The copy is **fresh**: use it. No request at all.', 'The copy is **stale**: ask the server. Often the answer is "still right" (304).', 'There is **no** copy: load the file (200).'] },
      'With `Cache-Control` you decide how often each case occurs.'
    ],
    lesson: [
      {
        title: 'max-age: how long is it fresh?',
        body: [
          { word: ['Cache', 'The browser has one. So does the CDN.'] },
          { word: ['Cache-Control', 'The server sends it together with the file.'] },
          { lines: { title: 'An answer from the server', lang: 'http', rows: [
            ['200 OK', 'All good, here is the file.'],
            ['Cache-Control: max-age=3600', 'You may use it for 3600 seconds (one hour) without asking.']
          ] } },
          { word: ['Fresh', 'During this hour: no request. The server does not even notice that someone is looking at the page.'] },
          { word: ['Stale', 'After the hour. The copy is not deleted, but the browser asks first.'] },
          'This is the most important consequence: **what you have once given away for an hour, you cannot call back.** If you correct the file after five minutes, some users see the old one for another 55 minutes.',
          { think: { q: 'You send no `Cache-Control` at all. Is nothing stored then?', a: 'It can still be stored. The browser then guesses how long. So always send the header yourself.' } }
        ]
      },
      {
        title: 'no-cache and no-store',
        body: [
          'The names are misleading. Learn them exactly, because this question comes nearly always:',
          { table: { title: 'The most important values', head: ['Value', 'Meaning'], rows: [['`max-age=60`', 'Fresh for 60 seconds'], ['`no-cache`', 'Store it, but **ask every time** before using it'], ['`no-store`', 'Do **not store** it at all'], ['`private`', 'Only the browser may store it, not the CDN'], ['`public`', 'Everybody may store it'], ['`immutable`', 'Will never change, so do not ask even at a reload']] } },
          'A sentence to remember: **`no-cache` = always ask. `no-store` = never keep.**',
          { word: ['CDN', 'It answers many users with the same copy. That is why `private` is so important for personal data.'] },
          { think: { q: 'The answer of `/api/account` contains the name and address of the user. Which header?', a: '`Cache-Control: private, no-store`. Without it, a CDN could give the data to the next user.' } }
        ]
      },
      {
        title: 'ETag: is my copy still right?',
        body: [
          { word: ['ETag', 'For example `"a1b2"`. If the file changes, the label changes.'] },
          { word: ['Validation', 'The browser sends the label back: "I have version a1b2. Is that still right?"'] },
          { stepper: 'etag' },
          { word: ['304 Not Modified', 'This answer has **no body**. It is only some hundred bytes long.'] },
          'What do you save? The **download**, but not the **trip**. The question still goes to the server and back. For a large file this is a great gain, for a tiny one hardly any.',
          { demo: 0 },
          { think: { q: 'What is faster: a fresh copy or a 304?', a: 'The fresh copy. It needs no request at all. A 304 costs one trip to the server and back.' } }
        ]
      },
      {
        title: 'Strong and weak labels',
        body: [
          'In the Network tab you will meet two spellings: `"a1b2"` and `W/"a1b2"`. The `W/` is not a mistake.',
          { word: ['Strong ETag', '`"a1b2"` promises: **every single byte** is the same.'] },
          { word: ['Weak ETag', '`W/"a1b2"` promises only: it **means** the same. A date in the footer or the compression may differ.'] },
          'Why do weak ones exist? A server often compresses the answer on the way, with gzip or Brotli. The bytes are then others, but the page is the same. nginx therefore turns a strong label into a weak one when it compresses.',
          { table: { title: 'Does the label fit?', head: ['The browser has', 'The server has now', '304 for a normal page?', 'Continue a broken download?'], rows: [
            ['`"a1b2"`', '`"a1b2"`', 'yes', 'yes'],
            ['`W/"a1b2"`', '`"a1b2"`', 'yes', '**no**'],
            ['`W/"a1b2"`', '`W/"a1b2"`', 'yes', '**no**'],
            ['`"a1b2"`', '`"c3d4"`', 'no', 'no']
          ] } },
          'The last column explains the difference. If a video breaks off in the middle, the browser asks for the rest with `Range`. The two halves fit together only if the bytes are really equal. A weak label does not promise this.',
          { play: { id: 'weak', title: 'Try it: compare like the server', task: 'Which comparison does your server need for HTML pages?', js: "const plain = tag => tag.replace(/^W\\//, '');\nconst isWeak = tag => tag.startsWith('W/');\n\nconst sameMeaning = (a, b) => plain(a) === plain(b);                    // enough for a 304\nconst sameBytes = (a, b) => a === b && !isWeak(a) && !isWeak(b);        // needed for Range\n\nfor (const [mine, theirs] of [['\"a1\"', '\"a1\"'], ['W/\"a1\"', '\"a1\"'], ['\"a1\"', '\"b2\"']]) {\n  console.log(mine.padEnd(7), theirs.padEnd(6), '304:', sameMeaning(mine, theirs), ' range:', sameBytes(mine, theirs));\n}" } },
          'If you compare the labels in your own server, take off the `W/` first. Otherwise a compressing server in between makes every check fail, and you never see a 304.',
          { think: { q: 'Two servers behind a load balancer make the label out of the time at which the file was saved. What goes wrong?', a: 'Each server has another time, so another label for the same file. The browser reaches sometimes one and sometimes the other, and loads everything again. Make the label out of the **content**.' } }
        ]
      },
      {
        title: 'The trick with the hash',
        body: [
          'We want two things that contradict each other: files should be stored for **a very long time**, but changes should arrive **at once**. The solution: **a new content gets a new name**.',
          { word: ['Hash', 'Vite does this during the build by itself: `app.js` becomes `app-3f9a2c.js`.'] },
          { play: { id: 'hash', title: 'Try it: a small hash', wait: 100, js: "function hash(text) {\n  let h = 0;\n  for (const c of text) h = (h * 31 + c.charCodeAt(0)) >>> 0;\n  return h.toString(16);\n}\n\nconst a = \"button { color: red }\";\nconst b = \"button { color: blue }\";\n\nconsole.log('styles-' + hash(a) + '.css');\nconsole.log('styles-' + hash(a) + '.css');\nconsole.log('styles-' + hash(b) + '.css');", task: 'Change one letter in `a`. What happens to the name?' } },
          'The content at the address `app-3f9a2c.js` never changes. So the browser may keep it for a year:',
          { code: { label: 'for files with a hash', lang: 'http', src: 'Cache-Control: public, max-age=31536000, immutable' } },
          'But who tells the browser the new name? The **HTML**. It contains `<script src="/app-3f9a2c.js">`. So the HTML must always be checked:',
          { code: { label: 'for the HTML', lang: 'http', src: 'Cache-Control: no-cache\nETag: "v42"' } },
          { figure: 'pair' },
          { think: { q: 'What happens if you store the HTML for a year too?', a: 'The user keeps the old HTML with the old names. Your new version never reaches them, and you cannot call it back.' } }
        ]
      },
      {
        title: 'Which header for which file?',
        body: [
          { table: { title: 'A normal website', head: ['File', 'Cache-Control'], rows: [['HTML', '`no-cache`'], ['`app-3f9a2c.js`, CSS, fonts', '`public, max-age=31536000, immutable`'], ['`logo.svg` without a hash', '`public, max-age=86400` (one day)'], ['Public data, `/api/products`', '`public, max-age=60`'], ['Personal data', '`private, no-store`']] } },
          { demo: 1 },
          'Two more values that are often asked about:',
          { table: { title: 'For experts', head: ['Value', 'Meaning'], rows: [['`s-maxage=600`', 'As `max-age`, but only for the CDN'], ['`stale-while-revalidate=60`', 'For 60 more seconds, show the old copy at once and fetch the new one behind it']] } },
          { think: { q: 'The prices change now and then, and a delay of one minute is fine. Which header for `/api/products`?', a: '`public, max-age=60`. A CDN can then answer most requests itself.' } },
          'There is one more, for things where an old copy would be **wrong** and not only old: `must-revalidate`. Without it, a cache may in an emergency use a stale copy, for example if the server cannot be reached.',
          'With `Cache-Control: max-age=60, must-revalidate` this is forbidden. After the 60 seconds, the copy may only be used after a check. If the server does not answer, the user gets an error (504) and no old number.',
          'That fits for an account balance or free seats. For a blog article it would be a bad choice: an old article is better than none.'
        ]
      },
      {
        title: 'After the release',
        body: [
          'You publish a new version. But Asha has had the page open since this morning. Her page knows only the **old** names.',
          { ordered: ['Asha clicks "Help". This part is only loaded now.', 'Her page asks for `help-11aa.js`.', 'On the server there is only `help-22bb.js`. Answer: 404.', 'The click does nothing, or the page shows an error.'] },
          'What helps:',
          { list: ['**Keep the old files** for some weeks. They cost hardly any space.', '**Upload the new files first**, then the HTML.', '**Catch the error:** if a part cannot be loaded, offer "There is a new version. Reload?"'] },
          { think: { q: 'Why must the new files be uploaded before the new HTML?', a: 'Otherwise there is a moment in which the HTML already names files that do not exist yet.' } }
        ]
      }
    ],
    deeper: [
      { title: 'What does a reload do?', body: [
        'With a normal reload, the browser checks the page again. With a **hard reload** (Ctrl + Shift + R) it ignores all copies. You can do that for a test, but you cannot ask your users to do it.'
      ] },
      { title: 'The Back button', body: [
        'It often shows the page from memory exactly as it was, without any request. If something must be up to date, check it in the event `pageshow`.'
      ] },
      { title: 'Last-Modified', body: [
        'The older way: instead of a label the server sends a date, and the browser asks with `If-Modified-Since`. An `ETag` is more exact.'
      ] },
      { title: 'Vary', body: [
        'If the same address gives different answers, for example by language, the server must say so: `Vary: Accept-Language`. Otherwise someone gets the page in the wrong language from the cache.'
      ] }
    ],
    walk: [
      'A small server in Node.js that does everything from this guide:',
      { code: { label: 'server.js', lang: 'js', src: "import { createServer } from 'node:http';\nimport { createHash } from 'node:crypto';\n\nconst html = '<h1>Products</h1><script src=\"/app-3f9a2c.js\"></script>';\nconst etag = '\"' + createHash('sha256').update(html).digest('hex').slice(0, 8) + '\"';\n\ncreateServer((req, res) => {\n  if (req.url === '/') {\n    res.setHeader('Cache-Control', 'no-cache');\n    res.setHeader('ETag', etag);\n\n    if (req.headers['if-none-match'] === etag) {\n      res.writeHead(304).end();\n      return;\n    }\n    res.setHeader('Content-Type', 'text/html; charset=utf-8');\n    res.end(html);\n    return;\n  }\n\n  if (req.url === '/app-3f9a2c.js') {\n    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');\n    res.setHeader('Content-Type', 'text/javascript');\n    res.end(\"console.log('hello')\");\n    return;\n  }\n\n  res.setHeader('Cache-Control', 'no-store');\n  res.writeHead(404).end('Not found');\n}).listen(3000);", notes: [
        '**`etag`** is calculated from the content. Other HTML gives another label.',
        '**`if-none-match`**: is the label the same? Then 304, without a body.',
        '**The file with the hash** may stay for a year.',
        '**The 404 is not stored.** Otherwise a file that is uploaded a minute later could stay "missing".'
      ] } },
      'Look at it in DevTools, tab **Network**. Load the page twice and look at the column "Size": you see `disk cache`, `memory cache` or a small number for a 304. "Disable cache" must be switched off, or you will test nothing.'
    ],
    mistakes: [
      { wrong: '`no-cache` means: do not store.', right: 'It means: ask before each use. "Do not store" is `no-store`.' },
      { wrong: 'A 304 costs nothing.', right: 'It saves the download, but it needs a trip to the server.' },
      { wrong: 'Storing the HTML for a long time.', right: '`no-cache`, because it contains the names of the current files.' },
      { wrong: 'A year for `app.js` without a hash.', right: 'Only if the name changes with the content.' },
      { wrong: 'Deleting old files immediately at a release.', right: 'Open pages still need them. Keep them for some weeks.' },
      { wrong: 'Comparing `If-None-Match` letter by letter with your own ETag.', right: 'Take off `W/` on both sides first. A server that compresses may have turned the label into a weak one.' }
    ],
    say: [
      'Cache-Control says how long a copy is fresh. During this time there is no request at all. After it, the copy is stale, and the browser revalidates it with the ETag, and the server answers 304 without a body if nothing has changed.',
      'No-cache means store, but ask every time. No-store means do not keep it. Personal answers get private, no-store, so that no CDN stores them.',
      'Files with a hash in the name may stay for a year, because new content gets a new name. The HTML names these files, so it is checked every time. I keep the old files for a while, for pages that are still open.'
    ],
    follow: [
      ['How do you remove a wrong file from the browsers of the users?', 'You cannot, as long as it is fresh. You can only give the file a new name and change the HTML. That is why the HTML must be checked every time.'],
      ['What is the difference between the browser cache and the CDN?', 'The browser cache belongs to one user. The CDN serves everybody. You can delete copies in the CDN yourself, in the browsers you cannot.'],
      ['Why does the user see old data although you use `no-store`?', 'Perhaps a copy in the memory of the app, for example in TanStack Query, or the Back button showed the page from memory. Neither of them looks at this header.'],
      ['What does `stale-while-revalidate` do?', 'For some more time, the old copy is shown at once, and the new one is fetched behind it. The next request gets the new one.'],
      ['What does `W/` before an ETag mean?', 'A weak label: the content means the same, but the bytes may differ. It is enough for a 304, but not for continuing a download with `Range`.'],
      ['What does `must-revalidate` add?', 'After the time limit, the copy may never be used without a check, not even if the server is down.']
    ],
    quiz: [
      ['What does `no-cache` mean?', 'Store it, but ask the server before each use.'],
      ['Which header does the browser send with the label?', '`If-None-Match`.'],
      ['What is in the body of a 304?', 'Nothing.'],
      ['Which `Cache-Control` for `app-3f9a2c.js`?', '`public, max-age=31536000, immutable`.'],
      ['And for the HTML?', '`no-cache`.'],
      ['Why keep old files after a release?', 'Open pages still ask for them.'],
      ['`no-cache` or `must-revalidate`: which one asks every time?', '`no-cache`. `must-revalidate` only forbids using the copy **after** its time without asking.']
    ],
    takeaways: [
      'Fresh: no request. Stale: ask. No copy: load.',
      '`no-cache` = always ask. `no-store` = never keep.',
      'ETag and 304 save the download, not the trip.',
      'New content, new name: then a year is fine.',
      'Always check the HTML, and keep the old files.'
    ],
    figures: [
      {
        id: 'three', viewBox: '0 0 360 200', title: 'The three cases',
        desc: 'Fresh: the browser uses its copy, no request. Stale: a question to the server, answer 304. No copy: the server sends the file with 200.',
        caption: 'The further up, the faster.',
        svg: `${T(6, 40, 'fresh', 'd-bold')}${B(76, 14, 110, 42, 'f-green', 'use the copy')}${T(200, 40, 'no request', 'd-dim d-small')}${T(6, 106, 'stale', 'd-bold')}${B(76, 80, 110, 42, 'f-yellow', 'ask')}${A('M190 94 H262')}${A('M262 110 H190')}${T(226, 88, '"a1b2?"', 'd-dim d-small d-mid')}${T(226, 126, '304', 'd-dim d-small d-mid')}${B(266, 80, 88, 42, 'f-blue', 'server')}${T(6, 172, 'no copy', 'd-bold')}${B(76, 146, 110, 42, 'f-red', 'load')}${A('M190 160 H262')}${A('M262 176 H190')}${T(226, 192, '200 + file', 'd-dim d-small d-mid')}${B(266, 146, 88, 42, 'f-blue', 'server')}`
      },
      {
        id: 'pair', viewBox: '0 0 360 190', title: 'HTML and files with a hash',
        desc: 'The HTML is always checked and points to app-3f9a.js, which is kept for a year. After the release it points to app-77c1.js.',
        caption: 'Only the small HTML has to be checked. Everything else follows from it.',
        svg: `${T(80, 18, 'always ask', 'd-dim d-small d-mid')}${T(270, 18, 'keep for a year', 'd-dim d-small d-mid')}${B(8, 28, 144, 54, 'f-yellow', 'index.html', 'today')}${A('M156 55 H186')}${B(190, 28, 162, 54, 'f-green', 'app-3f9a.js')}${B(8, 116, 144, 54, 'f-yellow', 'index.html', 'after the release')}${A('M156 143 H186')}${B(190, 116, 162, 54, 'f-blue', 'app-77c1.js', 'new name')}`
      }
    ],
    steppers: [
      {
        id: 'etag', viewBox: '0 0 360 140', title: 'The conversation with the label',
        desc: 'The browser loads the file with label a1b2. Later it asks with this label and gets 304. After a change it gets 200 with the new file and label c3d4.',
        svg: frames([
          ['First visit. The browser has nothing and asks for the page.', `${B(6, 36, 110, 64, 'f-grey', 'browser', 'no copy')}${A('M120 68 H240')}${T(180, 58, 'GET /', 'd-dim d-small d-mid')}${B(244, 36, 110, 64, 'f-blue', 'server', 'a1b2')}`],
          ['The server sends the file with the label a1b2.', `${B(6, 36, 110, 64, 'f-green', 'browser', 'copy a1b2')}${A('M240 68 H120')}${T(180, 58, '200 + file', 'd-dim d-small d-mid')}${B(244, 36, 110, 64, 'f-blue', 'server', 'a1b2')}`],
          ['Later: the copy is stale. The browser asks with its label.', `${B(6, 36, 110, 64, 'f-yellow', 'browser', 'copy a1b2')}${A('M120 68 H240')}${T(180, 58, 'If-None-Match', 'd-dim d-small d-mid')}${T(180, 88, '"a1b2"', 'd-dim d-small d-mid')}${B(244, 36, 110, 64, 'f-blue', 'server', 'a1b2')}`],
          ['The label is the same. The server answers 304, without the file.', `${B(6, 36, 110, 64, 'f-green', 'browser', 'copy a1b2')}${A('M240 68 H120')}${T(180, 58, '304', 'd-dim d-small d-mid')}${B(244, 36, 110, 64, 'f-blue', 'server', 'a1b2')}`],
          ['Now the page has been changed. The label does not fit any more, so the new file comes.', `${B(6, 36, 110, 64, 'f-green', 'browser', 'copy c3d4')}${A('M240 68 H120')}${T(180, 58, '200 + file', 'd-dim d-small d-mid')}${B(244, 36, 110, 64, 'f-purple', 'server', 'c3d4')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'What does the browser do?',
        intro: 'The file is 200 KB large. Choose a header, load it, move the clock, change the file.',
        markup: `<div class="demo-controls"><label>Cache-Control <select class="hc-c"><option value="max-age=60">max-age=60</option><option value="no-cache">no-cache</option><option value="no-store">no-store</option></select></label><button type="button" class="hc-l">Load the page</button><button type="button" class="hc-t">+ 40 seconds</button><button type="button" class="hc-e">Change the file</button></div><div class="demo-stage"><p>Clock: <b class="hc-k"></b> s. Server: version <b class="hc-v"></b>. Browser: <b class="hc-b"></b></p></div><p class="demo-readout hc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let t = 0, v = 1, copy = null;
          function draw(x) { $('.hc-k').textContent = t; $('.hc-v').textContent = v; $('.hc-b').textContent = copy ? 'copy of version ' + copy.v : 'no copy'; G.put($('.hc-r'), x); }
          $('.hc-l').addEventListener('click', () => {
            const c = $('.hc-c').value; let x;
            if (copy && copy.c === 'max-age=60' && t - copy.t <= 60) x = 'No request. You see version ' + copy.v + (copy.v !== v ? ', which is out of date. The browser does not know it.' : '.');
            else if (copy && copy.v === v) { x = 'A question to the server, answer 304, nearly 0 KB. You see version ' + v + '.'; copy = { v, t, c }; }
            else { x = 'Answer 200, 200 KB loaded. You see version ' + v + '.'; copy = c === 'no-store' ? null : { v, t, c }; }
            draw(x);
          });
          $('.hc-c').addEventListener('change', () => { copy = null; draw('New header. The browser starts without a copy.'); });
          $('.hc-t').addEventListener('click', () => { t += 40; draw('40 seconds later.'); });
          $('.hc-e').addEventListener('click', () => { v++; draw('The server now has version ' + v + '.'); }); draw('Load the page.');
        },
        read: 'With `max-age=60`, change the file directly after loading and load again: you see the old version. With `no-cache` this cannot happen.'
      },
      {
        title: 'Which header?',
        intro: 'Choose the right one for each file.',
        markup: `<div class="demo-stage"><b class="hq-q"></b></div><div class="demo-controls"><button type="button" data-a="0">max-age=31536000, immutable</button><button type="button" data-a="1">no-cache</button><button type="button" data-a="2">private, no-store</button><button type="button" data-a="3">public, max-age=60</button><button type="button" class="hq-n">Next</button></div><p class="demo-readout hq-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const H = ['max-age=31536000, immutable', 'no-cache', 'private, no-store', 'public, max-age=60'];
          const Q = [['index.html', 1, 'It names the current files.'], ['main-8fd01e.css', 0, 'The name changes with the content.'], ['/api/me with name and address', 2, 'Personal data must not be kept in between.'], ['/api/products, public, one minute late is fine', 3, 'The CDN can answer most requests.'], ['font-22b1c0.woff2', 0, 'Fonts with a hash never change at this address.']];
          let at = 0;
          function draw() { G.put($('.hq-q'), Q[at][0]); G.put($('.hq-r'), 'Question ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.hq-r'), (+b.dataset.a === a ? 'Right. ' : 'Better: ' + H[a] + '. ') + w); });
          $('.hq-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Ask yourself: does the name change with the content? Is it personal? How old may it be?'
      }
    ],
    prereqs: [['page-load', 'request and answer'], ['design-csr-ssr-ssg-isr', 'stored pages and CDNs'], ['npm-bundlers', 'what a build makes']],
    related: ['cdn-cache-key', 'design-csr-ssr-ssg-isr', 'service-worker-caching-strategies', 'react-lazy-code-splitting', 'page-load', 'caching-revalidation-next16'],
    staff: [
      'Set caching headers in one place and test them in the pipeline.',
      'A wrong long lifetime cannot be recalled: change the address.',
      'Keep old build files for weeks.'
    ],
    sources: [
      ['RFC 9111: HTTP Caching', 'https://www.rfc-editor.org/rfc/rfc9111.html'],
      ['RFC 9110: HTTP Semantics', 'https://www.rfc-editor.org/rfc/rfc9110.html'],
      ['RFC 5861: stale-while-revalidate and stale-if-error', 'https://www.rfc-editor.org/rfc/rfc5861.html'],
      ['RFC 8246: HTTP Immutable Responses', 'https://www.rfc-editor.org/rfc/rfc8246.html'],
      ['MDN: HTTP caching', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching'],
      ['MDN: Cache-Control', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control'],
      ['MDN: ETag', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag'],
      ['MDN: Vary', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Vary'],
      ['MDN: Clear-Site-Data', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Clear-Site-Data'],
      ['MDN: the Cache API of service workers', 'https://developer.mozilla.org/en-US/docs/Web/API/Cache'],
      ['web.dev: Back/forward cache', 'https://web.dev/articles/bfcache'],
      ['web.dev: the HTTP cache', 'https://web.dev/articles/http-cache'],
      ['MDN: ETag', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag']
    ],
    portal: { good: ['A lifetime uses a copy without asking; validation asks with `If-None-Match` and gets a `304`. `no-cache` stores and checks, `no-store` keeps nothing.', 'HTML: `no-cache`. Hashed files: one year and `immutable`. Personal: `private` or `no-store`. Keep old files after a release.'], code: { lang: 'text', tags: ['caching', 'http'], src: 'index.html  Cache-Control: no-cache\napp.3f9a.js Cache-Control: public, max-age=31536000, immutable\n/api/me     Cache-Control: private, no-cache' } },
  });
})();
