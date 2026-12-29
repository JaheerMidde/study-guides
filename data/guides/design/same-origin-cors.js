(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('same-origin-cors', {
    schema: 3,
    id: 'same-origin-cors',
    track: 'design',
    order: 5,
    level: 'Easy',
    title: 'Same-origin policy and CORS: why the request failed and how to fix it properly',
    concepts: ['security', 'networking', 'http', 'browser'],
    verified: '2026-12-29',
    goal: 'After this guide you understand the famous CORS error, and you know where to repair it: on the server, not in your code.',
    ask: ['What are the **three parts** of an origin, and how is an origin different from a **site**?', 'Why does a request work with **`curl`** and fail in the browser?', 'When does the browser send a **preflight** (`OPTIONS`)?', 'How do you send **cookies** to another origin, and why is `*` not enough?', 'How do you **repair** it properly?'],
    plain: '"Blocked by CORS policy." Nearly everybody has seen this red text. Who blocks what here, and why?',
    start: {
      know: 'You load data with `fetch`, and know that a request and an answer have headers.',
      need: 'Forget one wrong idea first: CORS is not the thing that blocks. CORS is the **permission**. What blocks is an older rule of the browser.'
    },
    words: [
      ['Origin', 'Protocol, host and port of an address.'], ['Site', 'The main domain, for example `example.com`, with all its subdomains.'], ['Same-origin policy', 'The rule: a script may not read answers from other origins.'], ['CORS', 'Cross-origin resource sharing: headers that let a server allow it all the same.'], ['Preflight', 'A question in advance: "may I send this request?"'], ['Credentials', 'Here: cookies that are sent along.'], ['Proxy', 'A server that passes requests on.'],
      ['postMessage', 'A function that lets two windows of different origins send each other messages.'],
      ['Cross-Origin headers (CORP, COEP, COOP)', 'Three headers that let a page separate itself more strongly from others.']
    ],
    big: [
      { figure: 'who' },
      'Look closely: the request **arrives**, and the server **answers**. Only then does the browser check a header, and does not give the answer to your script.',
      'So three sentences explain nearly everything:',
      { ordered: ['The **browser** blocks, not the server.', 'It blocks the **reading** of the answer.', 'The **server** can allow it with a header.'] }
    ],
    lesson: [
      {
        title: 'What is an origin?',
        body: [
          { word: ['Origin', 'All three parts must be the same. If one is different, it is another origin.'] },
          { table: { title: 'Compared with https://example.com', head: ['Address', 'Same origin?', 'Why?'], rows: [['`https://example.com/about`', 'Yes', 'The path does not count'], ['`http://example.com`', 'No', 'Other protocol'], ['`https://api.example.com`', 'No', 'Other host'], ['`https://example.com:8080`', 'No', 'Other port']] } },
          { play: { id: 'origin', title: 'Try it: read the origin', wait: 100, js: "const a = new URL('https://example.com/about?x=1');\nconst b = new URL('https://api.example.com/products');\n\nconsole.log(a.origin);\nconsole.log(b.origin);\nconsole.log('same origin:', a.origin === b.origin);", task: 'Add `:443` after `example.com` in the first line. Why does the origin not change?' } },
          { word: ['Site', '`example.com` and `api.example.com` are two origins, but **one** site. This is important for cookies.'] },
          { think: { q: 'Your page runs at `localhost:3000`, your server at `localhost:8080`. Same origin?', a: 'No, the ports are different. That is why CORS errors appear most often during development.' } }
        ]
      },
      {
        title: 'Why does the rule exist?',
        body: [
          { word: ['Same-origin policy', 'It protects the **user**, not your server.'] },
          'Imagine there were no such rule. Asha is logged in at her bank. In another tab she opens a harmful page. A script there runs `fetch(\'https://bank.example/account\')`, the browser sends her cookies along, and the script could read her balance.',
          'The rule prevents exactly this reading. But it does not forbid everything:',
          { table: { title: 'What is allowed to other origins?', head: ['Action', 'Allowed?'], rows: [['Show pictures, load scripts and CSS', 'Yes'], ['Send a form', 'Yes'], ['Send a simple request', 'Yes, it arrives'], ['**Read** the answer with a script', '**No**, only with permission']] } },
          { think: { q: 'Why does the same request work with `curl` or in Postman?', a: 'These are not browsers. They have no logged-in user whom someone could harm. The rule exists only in the browser.' } }
        ]
      },
      {
        title: 'The permission',
        body: [
          { word: ['CORS', 'The server writes a header into its answer.'] },
          { lines: { title: 'Request and answer', lang: 'http', rows: [
            ['GET /products', 'The script on `https://example.com` asks.'],
            ['Origin: https://example.com', 'The **browser** adds this line. A script cannot falsify it.'],
            ['200 OK', 'The answer of the server.'],
            ['Access-Control-Allow-Origin: https://example.com', 'The permission: "this page may read it".']
          ] } },
          'The browser compares both lines. If they fit, your script gets the answer. `Access-Control-Allow-Origin: *` means "everybody". That is fine for public data.',
          { think: { q: 'You add `Access-Control-Allow-Origin` to your `fetch` in the frontend. Does that help?', a: 'No. This header belongs in the **answer** of the server. In the request it even makes things worse, because it triggers a preflight.' } }
        ]
      },
      {
        title: 'The preflight',
        body: [
          { word: ['Preflight', 'The browser sends it by itself, with the method `OPTIONS`.'] },
          'When? The browser thinks: "Could an old HTML form also have sent this?" If yes, it sends the request directly. If no, it asks first.',
          { table: { title: 'Directly or with a question?', head: ['Request', 'Preflight?'], rows: [['`GET` without special headers', 'No'], ['`POST` as from a form', 'No'], ['`PUT`, `PATCH`, `DELETE`', 'Yes'], ['`Content-Type: application/json`', 'Yes'], ['`Authorization` or headers of your own', 'Yes']] } },
          { stepper: 'pre' },
          'So nearly every modern request with JSON has a preflight. With `Access-Control-Max-Age: 600`, the browser remembers the answer for ten minutes and does not ask every time.',
          { demo: 0 },
          { think: { q: 'The preflight gets the answer 401 (not logged in). Why does this happen so often?', a: 'The browser sends no cookies and no `Authorization` with the preflight. If your server checks the login first, it refuses the question. So answer `OPTIONS` before the login check.' } }
        ]
      },
      {
        title: 'With cookies',
        body: [
          { word: ['Credentials', 'To other origins, `fetch` sends no cookies by itself.'] },
          'Both sides have to agree:',
          { lines: { title: 'What is needed', lang: 'text', rows: [
            ["fetch(url, { credentials: 'include' })", 'Your code: "please send cookies along".'],
            ['Access-Control-Allow-Credentials: true', 'The server: "I allow that".'],
            ['Access-Control-Allow-Origin: https://example.com', 'The **exact** origin. With cookies, `*` is forbidden.']
          ] } },
          'Why is `*` forbidden? It would mean: every page in the world may read the data of the logged-in user.',
          'Therefore never simply send back every `Origin` that arrives. That has the same effect as `*`, only better hidden. Use a **fixed list**.',
          { think: { q: 'Several origins are allowed. Can you write two of them into the header, separated by a comma?', a: 'No, only one. The server looks into its list, and sends back the one that has asked. In addition it sends `Vary: Origin`, so that a cache does not mix up the answers.' } }
        ]
      },
      {
        title: 'When Origin says null',
        body: [
          'In the log of your server you sometimes find `Origin: null`. This is not an empty value but the **word** `null`. The browser uses it when it cannot or will not name the origin:',
          { list: ['a file opened from the disk (`file://…`)', 'a frame with the attribute `sandbox`, as in the "Try it" boxes of this site', 'some redirects from one origin to another'] },
          'Now the trap. You open your test page from the disk, it does not work, and someone advises: "Just allow `null`." That works, but it is a hole.',
          'Everybody can produce the origin `null`: an attacker puts their script into a frame with `sandbox`, and it sends exactly this word. With `Access-Control-Allow-Credentials: true` it could then read the data of the logged-in user.',
          { play: { id: 'nullorigin', title: 'Try it: check the origin', task: "Which line is the hole? Remove the entry `'null'`.", js: "const allowed = ['https://example.com', 'null'];\nconst check = origin => allowed.includes(origin) ? 'may read' : 'refused';\n\nconsole.log('own page:        ', check(new URL('https://example.com/cart').origin));\nconsole.log('file on the disk:', check(new URL('file:///home/asha/test.html').origin));\nconsole.log('evil, in a sandbox:', check('null'));" } },
          'So never put `null` into the list. For testing, start a small server on your computer, for example with `npx serve`. Then the page has a real origin such as `http://localhost:3000`.',
          { think: { q: 'Why does the sandbox of the "Try it" boxes get the origin `null` at all?', a: 'So that the code in it is a stranger to the page around it. It cannot read the cookies or the storage of this site, although it is on the same page.' } }
        ]
      },
      {
        title: 'Repairing it properly',
        body: [
          'There are only two good ways:',
          { figure: 'ways' },
          { word: ['Proxy', 'Your page asks its own server, and this one asks the other. Between servers there is no such rule.'] },
          'During development, Vite has a proxy built in:',
          { code: { label: 'vite.config.js', lang: 'js', src: "export default {\n  server: {\n    proxy: { '/api': 'http://localhost:8080' }\n  }\n};", notes: ['Your code calls `/api/products`. For the browser this is the same origin.'] } },
          'And these are **no** solutions:',
          { list: ['`mode: \'no-cors\'`: the error disappears, but you get an empty answer that you cannot read.', 'A browser extension that switches CORS off: helps only you, not your users.', 'Allowing every origin together with cookies: a security hole.'] },
          { think: { q: 'The third-party server does not belong to you and sends no CORS headers. What do you do?', a: 'Ask it from your own server, and let your page ask only your server. There you can also keep a secret key.' } }
        ]
      },
      {
        title: 'Talking between two windows: postMessage',
        body: [
          'CORS is about requests to a **server**. But what if two **windows** want to talk to each other? A payment form in a frame from `pay.example` has to tell your shop that it is finished. Because of the same-origin policy, neither may look into the other.',
          { word: ['postMessage', 'One side sends a message, and the other one listens for the event `message`. Both must take part, so nobody can be read without their will.'] },
          { lines: { title: 'Both sides', lang: 'js', rows: [
            ["parent.postMessage({ type: 'paid', id: 42 }, 'https://shop.example');", 'In the frame. The second argument names the **receiver**. Only this origin gets the message.'],
            ["window.addEventListener('message', event => {", 'In the shop: listen.'],
            ["  if (event.origin !== 'https://pay.example') return;", '**The most important line.** Everybody can send you messages.'],
            ["  if (event.data?.type !== 'paid') return;", 'Is it the kind of message that we expect?'],
            ['  showThanks(event.data.id);', 'Only now use it.'],
            ['});', 'The end.']
          ] } },
          "The two frequent mistakes are the two missing checks. With `'*'` as the receiver, every page that embeds the frame can read the message. And without a look at `event.origin`, any page can claim \"paid\".",
          'Therefore the shop should not believe the message alone. It asks **its own server** whether the payment has really arrived.',
          { think: { q: "Someone writes `if (event.origin.includes('pay.example'))`. Is that enough?", a: 'No. `https://pay.example.evil.com` also contains this text. Always compare the whole origin with `===`.' } }
        ]
      },
      {
        title: 'Three more headers: CORP, COEP, COOP',
        body: [
          'You will see these three in lists of security headers. They are not a replacement for CORS. They close side entrances.',
          { word: ['Cross-Origin headers (CORP, COEP, COOP)', 'Pictures and scripts from other origins may always be loaded, as you saw in the table above. With a clever attack on the processor, a page could guess something about what is in its memory. So these headers separate more strongly.'] },
          { table: { title: 'Who says what?', head: ['Header', 'Name in full', 'It says'], rows: [
            ['`CORP: same-origin`', 'Cross-Origin-Resource-Policy', 'about a **file**: "others may not embed me"'],
            ['`COOP: same-origin`', 'Cross-Origin-Opener-Policy', 'about a **window**: "I do not share a connection with windows of others that open me"'],
            ['`COEP: require-corp`', 'Cross-Origin-Embedder-Policy', 'about a **page**: "I only load files that expressly allow it"']
          ] } },
          'If a page sends COOP **and** COEP, it counts as isolated. You can read it: `crossOriginIsolated === true`. Only then does the browser allow a few special functions, for example `SharedArrayBuffer`, which video editors in the browser need.',
          'For most websites: `COOP: same-origin` is nearly free. It also prevents a page that you opened from changing the address of yours. COEP breaks images from other sites and frames, so switch it on only if you need it.',
          { think: { q: 'After switching on COOP, the login with a pop-up window no longer works. Why?', a: 'The pop-up from another origin can no longer reach your window. For this case there is `same-origin-allow-popups`.' } }
        ]
      }
    ],
    deeper: [
      { title: 'CORS does not protect your server', body: [
        'Everybody can send requests with other programs. So your server must check the login and the rights itself. And because simple requests arrive even without permission, you also need protection against CSRF.'
      ] },
      { title: 'An error without CORS headers', body: [
        'If your server crashes with 500, the CORS header is often missing in the error page. Then the browser shows a CORS error, although the real cause is the crash. So look at the status in the Network tab first.'
      ] },
      { title: 'Reading headers', body: [
        'A script sees only a few headers of the answer. The server must name the others: `Access-Control-Expose-Headers: X-Total-Count`.'
      ] },
      { title: 'Pictures and fonts', body: [
        'Pictures from other origins can be shown. But if you draw them on a canvas and want to read the pixels, permission is needed. Fonts always need it.'
      ] }
    ],
    walk: [
      'A server that does it right, without a library, so that you see every step:',
      { code: { label: 'server.js', lang: 'js', src: "import { createServer } from 'node:http';\n\nconst ALLOWED = new Set(['https://example.com', 'http://localhost:3000']);\n\ncreateServer((req, res) => {\n  const origin = req.headers.origin;\n\n  res.setHeader('Vary', 'Origin');\n  if (ALLOWED.has(origin)) {\n    res.setHeader('Access-Control-Allow-Origin', origin);\n    res.setHeader('Access-Control-Allow-Credentials', 'true');\n  }\n\n  if (req.method === 'OPTIONS') {\n    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');\n    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');\n    res.setHeader('Access-Control-Max-Age', '600');\n    res.writeHead(204).end();\n    return;\n  }\n\n  // from here on: check the login, then do the work\n  res.setHeader('Content-Type', 'application/json');\n  res.end(JSON.stringify([{ id: 1, name: 'Pen' }]));\n}).listen(8080);", notes: [
        '**The fixed list.** An unknown origin simply gets no permission.',
        '**`Vary: Origin`** always, also for unknown origins.',
        '**`OPTIONS`** is answered before the login is checked.',
        '**204** means: all right, without content.'
      ] } },
      { demo: 1 },
      'In practice you take the ready-made package `cors` for Express, or the settings of your framework. But now you know what it does.'
    ],
    mistakes: [
      { wrong: 'The server blocks my request.', right: 'The server has usually answered. The browser holds the answer back.' },
      { wrong: 'Repairing CORS in the frontend.', right: 'The header must come from the server. Or you use a proxy.' },
      { wrong: "`mode: 'no-cors'` as a solution.", right: 'Then you cannot read the answer at all.' },
      { wrong: 'Sending back every `Origin` that arrives.', right: 'A fixed list of allowed origins.' },
      { wrong: 'CORS protects my API.', right: 'It protects the user in the browser. Your server must check rights itself.' },
      { wrong: 'Putting `null` into the list of allowed origins, so that a local file works.', right: 'An attacker can produce `null` too. Start a small server on your computer.' },
      { wrong: 'A `message` listener without a look at `event.origin`.', right: 'Compare the whole origin with `===`. Any page can send messages.' }
    ],
    say: [
      'An origin is protocol, host and port. The same-origin policy forbids a script to read answers from other origins, so that another site cannot read my data with my login.',
      'CORS is the permission for this. The server names the allowed origin in Access-Control-Allow-Origin. For JSON, PUT or DELETE, the browser asks first with OPTIONS. This is the preflight.',
      'With cookies, the server needs the exact origin and Allow-Credentials, never a star. I repair it on the server with a fixed list, or with a proxy, so that everything has the same origin.'
    ],
    follow: [
      ['Is `localhost:3000` to `localhost:8080` cross-origin?', 'Yes, because of the port. But it is the same site, so `SameSite` cookies are sent with `credentials: \'include\'`.'],
      ['Has the server done something when a CORS error appears?', 'With a simple request yes: a `POST` can already have been carried out. After a failed preflight no, because the real request was never sent.'],
      ['What is the difference between CORS and CSRF?', 'CORS is about reading answers. CSRF is about another site **sending** something in your name. CORS alone does not prevent that.'],
      ['Why do I see each request twice in the Network tab?', 'The first one is the preflight with `OPTIONS`. `Access-Control-Max-Age` saves it for some time.'],
      ['How do two windows of different origins talk?', "With `postMessage`. The sender names the receiver's origin, and the receiver checks `event.origin` and the shape of the data."],
      ['What are COOP and COEP for?', 'They isolate the page from other windows and files from other sites. Together they give `crossOriginIsolated`, which `SharedArrayBuffer` needs.']
    ],
    quiz: [
      ['Which three parts make up an origin?', 'Protocol, host and port.'],
      ['Who blocks: the server or the browser?', 'The browser.'],
      ['Which method does a preflight have?', '`OPTIONS`.'],
      ['Does a `POST` with `application/json` trigger a preflight?', 'Yes.'],
      ['What is forbidden together with cookies?', '`Access-Control-Allow-Origin: *`.'],
      ['Which two good repairs are there?', 'The header on the server, or a proxy.'],
      ['Is `Origin: null` an empty value?', 'No, it is the word `null`. Frames with `sandbox` and local files send it. Never allow it.']
    ],
    takeaways: [
      'Origin = protocol + host + port.',
      'The browser blocks the reading. The server gives permission.',
      'JSON, PUT and DELETE: first a preflight.',
      'With cookies: exact origin, never `*`.',
      'Repair it on the server or with a proxy.'
    ],
    figures: [
      {
        id: 'who', viewBox: '0 0 360 220', title: 'Who blocks?',
        desc: 'The script asks through the browser, the server answers. The browser checks the header and only then gives the answer to the script.',
        caption: 'The red place is inside the browser, not at the server.',
        svg: `<rect class="d-line d-dash" fill="none" x="4" y="24" width="222" height="188" rx="10"/>${T(115, 18, 'the browser of the user', 'd-dim d-small d-mid')}${B(14, 40, 84, 56, 'f-grey', 'script')}${A('M102 68 H266')}${T(184, 58, '1. request', 'd-dim d-small d-mid')}${B(270, 40, 84, 124, 'f-blue', 'server')}${A('M266 140 H220')}${T(247, 186, '2. answer', 'd-dim d-small d-mid')}${B(116, 112, 100, 60, 'f-red', 'check', 'header there?')}${A('M112 142 H60 V100')}${T(60, 192, '3. only if yes', 'd-dim d-small d-mid')}`
      },
      {
        id: 'ways', viewBox: '0 0 360 200', title: 'Two good ways',
        desc: 'Way 1: the page asks the API directly, which sends the CORS header. Way 2: the page asks its own server, which passes the request on.',
        caption: 'On way 2 there is nothing from other sites for the browser.',
        svg: `${T(8, 20, '1. header', 'd-bold')}${B(8, 30, 110, 48, 'f-grey', 'page')}${A('M122 46 H238')}${A('M238 64 H122')}${T(180, 38, 'request', 'd-dim d-small d-mid')}${T(180, 82, 'answer + header', 'd-dim d-small d-mid')}${B(242, 30, 110, 48, 'f-green', 'API')}${T(8, 122, '2. proxy', 'd-bold')}${B(8, 134, 86, 48, 'f-grey', 'page')}${A('M98 158 H122')}${B(126, 134, 112, 48, 'f-green', 'own server')}${A('M242 158 H262')}${B(266, 134, 86, 48, 'f-blue', 'API')}`
      }
    ],
    steppers: [
      {
        id: 'pre', viewBox: '0 0 360 150', title: 'A DELETE with a preflight',
        desc: 'Browser asks with OPTIONS, server permits, browser sends DELETE, server answers.',
        svg: frames([
          ['Your script calls fetch with DELETE. The browser does not send it yet.', `${B(6, 40, 110, 70, 'f-yellow', 'browser', 'DELETE waits')}${B(244, 40, 110, 70, 'f-grey', 'server')}`],
          ['First the question: may this page send a DELETE?', `${B(6, 40, 110, 70, 'f-yellow', 'browser', 'DELETE waits')}${A('M120 75 H240')}${T(180, 64, 'OPTIONS', 'd-bold d-mid')}${T(180, 98, 'may I DELETE?', 'd-dim d-small d-mid')}${B(244, 40, 110, 70, 'f-grey', 'server')}`],
          ['The server answers: from this origin, yes.', `${B(6, 40, 110, 70, 'f-yellow', 'browser', 'DELETE waits')}${A('M240 75 H120')}${T(180, 64, '204, yes', 'd-bold d-mid')}${T(180, 98, 'Allow-Methods', 'd-dim d-small d-mid')}${B(244, 40, 110, 70, 'f-green', 'server')}`],
          ['Only now does the real request go out.', `${B(6, 40, 110, 70, 'f-green', 'browser')}${A('M120 75 H240')}${T(180, 64, 'DELETE', 'd-bold d-mid')}${B(244, 40, 110, 70, 'f-green', 'server')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Preflight or not?',
        intro: 'Put a request together. The page has another origin.',
        markup: `<div class="demo-controls"><label>Method <select class="pf-m"><option>GET</option><option>POST</option><option>PUT</option><option>DELETE</option></select></label><label>Content-Type <select class="pf-c"><option value="">none</option><option value="form">like a form</option><option value="json">application/json</option></select></label><label><input type="checkbox" class="pf-a"> Authorization header</label></div><p class="demo-readout pf-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const why = []; if (['PUT', 'DELETE'].includes($('.pf-m').value)) why.push('the method ' + $('.pf-m').value); if ($('.pf-c').value === 'json') why.push('the JSON content type'); if ($('.pf-a').checked) why.push('the Authorization header'); G.put($('.pf-r'), why.length ? 'Two requests: first OPTIONS, then the real one. Reason: ' + why.join(' and ') + '.' : 'One request, sent directly. A form could have sent it too.'); }
          for (const e of root.querySelectorAll('select,input')) e.addEventListener('change', draw); draw();
        },
        read: 'Change one thing at a time, and look at the reason.'
      },
      {
        title: 'Does the script get the answer?',
        intro: 'Set the headers of the server.',
        markup: `<div class="demo-controls"><label>Allow-Origin <select class="ca-o"><option value="">missing</option><option>*</option><option value="exact">exactly this page</option><option value="other">another page</option></select></label><label><input type="checkbox" class="ca-c"> Allow-Credentials: true</label><label><input type="checkbox" class="ca-i"> fetch sends cookies</label></div><p class="demo-readout ca-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const o = $('.ca-o').value, c = $('.ca-c').checked, i = $('.ca-i').checked; let t;
            if (!o) t = 'Blocked: the permission is missing.';
            else if (o === 'other') t = 'Blocked: the permission is for another page.';
            else if (i && o === '*') t = 'Blocked: with cookies, the star is not allowed.';
            else if (i && !c) t = 'Blocked: with cookies, Allow-Credentials is needed as well.';
            else t = 'The script gets the answer.' + (o === '*' ? ' Every page in the world would get it.' : '');
            G.put($('.ca-r'), t);
          }
          for (const e of root.querySelectorAll('select,input')) e.addEventListener('change', draw); draw();
        },
        read: 'Try to find the only setting that works with cookies.'
      }
    ],
    prereqs: [['security-basics', 'why other sites are a danger'], ['http-caching-etag', 'headers of an answer'], ['async-js', 'requests with fetch']],
    related: ['security-basics', 'cookies-samesite-csrf', 'http-caching-etag', 'auth-token-storage', 'frontend-api-client'],
    staff: [
      'Put CORS in one layer, and test preflight, stranger and error answers in the pipeline.',
      'Prefer one origin for your own page and API; keep CORS for named partners.',
      'Check authentication and CSRF in the server, whatever CORS says.',
      'Know which of your features reach into local networks, and test the permission prompt.'
    ],
    sources: [
      ['Fetch standard: the CORS protocol', 'https://fetch.spec.whatwg.org/#http-cors-protocol'],
      ['MDN: Cross-Origin Resource Sharing', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS'],
      ['MDN: Same-origin policy', 'https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy'],
      ['web.dev: Understanding "same-site" and "same-origin"', 'https://web.dev/articles/same-site-same-origin'],
      ['MDN: Access-Control-Max-Age', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Max-Age'],
      ['WebKit source: the preflight result cache', 'https://github.com/WebKit/WebKit/blob/main/Source/WebCore/loader/CrossOriginPreflightResultCache.cpp'],
      ['MDN: Third-party cookies', 'https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/Third-party_cookies'],
      ['MDN: Cross-Origin-Resource-Policy', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Resource-Policy'],
      ['Chrome for Developers: the Local Network Access prompt', 'https://developer.chrome.com/blog/local-network-access'],
      ['webstatus.dev: Local network access', 'https://webstatus.dev/features/local-network-access'],
      ['MDN: Window.postMessage()', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage'],
      ['MDN: Cross-Origin-Opener-Policy', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Opener-Policy']
    ],
    portal: { good: ['An origin is scheme, host and port. The browser lets a script read a cross-origin answer only if the server permits it; `curl` is not bound by this.', 'Preflight for anything a form could not send. Exact allow list, `Vary: Origin`, never `*` with credentials, or a same-origin proxy.'], code: { lang: 'js', tags: ['http', 'security'], src: 'res.setHeader(\'Vary\', \'Origin\');\nif (ALLOWED.has(req.headers.origin)) {\n  res.setHeader(\'Access-Control-Allow-Origin\', req.headers.origin);\n}' } },
  });
})();
