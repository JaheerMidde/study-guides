(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', s0 = 'd-small d-text';
  // One stepper frame: the page on the left, the browser in the middle, the API on the right.
  const fr = (page, br, api, note, k = 'd-dim', arrows = '') => `${T(110, 22, 'page: tickwell.example', 'd-bold d-mid')}${T(360, 22, 'the browser', 'd-bold d-mid')}${T(610, 22, 'api.tickwell.example', 'd-bold d-mid')}
    ${B(12, 36, 196, 96, page[0], ...page[1])}${B(262, 36, 196, 96, br[0], ...br[1])}${B(512, 36, 196, 96, api[0], ...api[1])}${arrows}${T(360, 176, note, k + ' d-mid')}`;

  registerGuide('same-origin-cors', {
    schema: 2,
    id: 'same-origin-cors', track: 'design', order: 5, level: 'Easy',
    title: 'Same-origin policy and CORS: why the request failed and how to fix it properly',
    concepts: ['security', 'networking', 'http', 'browser'],
    verified: '2026-12-24',
    goal: 'Marek has left his grandmother\'s mantel clock at a repair shop. The shop\'s web page should tell him whether it is ready. It asks a second address for the answer, and the browser shows a red error, although the server sent the answer. By the end of this guide you will know what the browser was protecting, when it asks the server for permission first, which headers give that permission, and how to find the cause of such an error instead of guessing.',
    question: ['Same-origin policy and CORS: why the request failed and how to fix it properly.'],
    ask: [
      'What are the **three parts** of an origin, and how is an origin different from a **site**?',
      'Why does the request work with **`curl`** and fail with a CORS error in the browser?',
      'When does the browser send a **preflight** `OPTIONS` request?',
      'How do you send **cookies** to another origin, and why is `*` not enough?',
      'How do you **fix** it properly, on the server or with a proxy?'
    ],
    plain: 'My page asks another address for data, and the browser will not hand it to me. Who decides this, what exactly do they want to see, and what should I change?',
    expects: [
      'That you can name **scheme, host and port** and compare two addresses quickly.',
      'That you know the rule is applied **by the browser**, and that the server has often done its work already.',
      'That you can say which requests are **preflighted** and why the others are not.',
      'That you fix it with an **exact allow list** and never by copying any origin back.',
      'That you do not mistake CORS for **login** or for protection against forged requests.'
    ],
    words: [
      ['Origin', 'The scheme, the host and the port of an address, for example `https`, `tickwell.example`, `443`.'],
      ['Site', 'The scheme and the registrable domain (the name somebody bought, such as `tickwell.example`). Subdomains and ports do not count.'],
      ['Same-origin policy', 'The browser rule that a script from one origin may not read data that belongs to another origin.'],
      ['CORS', 'Cross-Origin Resource Sharing: response headers with which a server relaxes that rule for chosen origins.'],
      ['Request header', 'A line of extra information that goes with a request, such as `Content-Type`.'],
      ['Response header', 'A line of extra information that comes back with the answer.'],
      ['Preflight', 'A question the browser sends first, with the method `OPTIONS`: may I send this kind of request?'],
      ['Allow list', 'A fixed list of the values you accept. Everything else is refused.'],
      ['Credentials', 'What says who you are: cookies, and the name and password of HTTP authentication.'],
      ['Opaque response', 'An answer the script may not look into at all: status 0, no headers, no body.'],
      ['Proxy', 'A server that receives a request and passes it on to another server.'],
      ['Cache', 'A place that keeps a copy of an answer so that it can be used again.'],
      ['CSRF', 'Cross-site request forgery: another site makes your browser send a request that carries your login.'],
      ['`curl`', 'A command line program that sends requests. It is not a browser and has no same-origin policy.']
    ],
    prereqs: [['security-basics', 'what an origin is and why another person\'s page is a danger'], ['http-caching-etag', 'how a cache decides to use a kept answer']],
    analogy: {
      title: 'the letter at the workshop counter',
      paras: [
        'Marek sends a neighbour to the repair shop. Anybody may walk in, drop a note on the counter and walk out. But the answer about the clock is in a sealed envelope, and a porter stands at the door. The porter gives the envelope to a messenger only if the workshop has written on it who may read it. Writing a note was never the problem. **Reading the answer** is what the porter controls.',
        'The porter is the browser, the messenger is the script in your page, and the writing on the envelope is a response header. For an unusual errand, such as changing something, the porter first phones the workshop and asks whether this kind of errand is welcome at all. That call is the preflight. And the porter works only for the browser: whoever walks in without it, with `curl`, is simply given the envelope. So the workshop needs its own check of the receipt as well.'
      ]
    },
    figures: [
      {
        id: 'origin', viewBox: '0 0 720 300', title: 'The shop\'s origin and four other addresses',
        desc: 'The address https://tickwell.example has the scheme https, the host tickwell.example and the port 443. Below it, four addresses are compared. The same address with another path is the same origin. api.tickwell.example is another origin but the same site. The same host with port 8443 is another origin but the same site. The http version is another origin and, for current Chrome, another site.',
        caption: 'One difference in **any** of the three parts makes another origin. A site is a much wider circle.',
        svg: `${B(150, 14, 110, 52, 'f-blue', ['https', 'd-mono'], ['scheme', S])}${B(266, 14, 220, 52, 'f-green', ['tickwell.example', 'd-mono'], ['host', S])}${B(492, 14, 90, 52, 'f-yellow', [':443', 'd-mono'], ['port', S])}
          ${T(24, 100, 'compared with https://tickwell.example', 'd-dim')}${T(520, 100, 'same origin?', 'd-dim d-mid')}${T(640, 100, 'same site?', 'd-dim d-mid')}
          ${[['https://tickwell.example/repairs', 'yes', 'yes'], ['https://api.tickwell.example', 'no', 'yes'], ['https://tickwell.example:8443', 'no', 'yes'], ['http://tickwell.example', 'no', 'no']].map(([u, o, s], i) => { const y = 114 + i * 46; return `${B(12, y, 440, 36, 'f-grey')}${T(28, y + 23, u, 'd-mono')}${B(474, y, 92, 36, o === 'yes' ? 'f-green' : 'f-red', [o, 'd-bold'])}${B(594, y, 92, 36, s === 'yes' ? 'f-green' : 'f-red', [s, 'd-bold'])}`; }).join('')}`
      },
      {
        id: 'blocks', viewBox: '0 0 720 250', title: 'What the policy stops and what it lets through',
        desc: 'Three rows for a page talking to another origin. Sending is allowed: a form or a simple fetch reaches the server, which may act on it. Embedding is allowed: images, scripts, style sheets and frames from another origin are shown or run. Reading is blocked: the script cannot see the body or most headers unless the server gives permission with CORS.',
        caption: 'The same-origin policy is mainly a rule about **reading**. A request can arrive and do its work all the same.',
        svg: `${[['send', 'a form, a simple fetch', 'allowed: the server receives it', 'f-yellow'], ['embed', 'img, script, stylesheet, iframe', 'allowed: shown or run', 'f-yellow'], ['read', 'the body, most headers, the frame\'s page', 'blocked, unless CORS permits', 'f-red']].map(([a, b, c, k], i) => { const y = 16 + i * 76; return `${B(12, y, 112, 60, 'f-blue', [a, 'd-bold'])}${B(140, y, 290, 60, 'f-grey', [b, s0])}${A(`M430 ${y + 30} H454`, k === 'f-red' ? '-bad' : '')}${B(460, y, 248, 60, k, [c, s0])}`; }).join('')}`
      },
      {
        id: 'preflight', viewBox: '0 0 720 300', title: 'Does this request need a preflight?',
        desc: 'Three questions in a column. Is the method GET, HEAD or POST? Are all headers set by the script on the short safe list with harmless values? If there is a Content-Type, is it form data, multipart or plain text? If all three answers are yes, the request is sent at once. One no is enough for the browser to send OPTIONS first.',
        caption: 'The safe requests are those an ordinary **HTML form** could already send before `fetch` existed, plus a few harmless headers.',
        svg: `${[['method is GET, HEAD or POST?', 'PUT, PATCH, DELETE: no'], ['only safelisted headers set by you?', 'X-Repair-Code, Authorization: no'], ['content type is a form type or text/plain?', 'application/json: no']].map(([q, n], i) => { const y = 14 + i * 76; return `${B(12, y, 386, 52, 'f-blue', [q, 'd-text'])}${A(`M398 ${y + 26} H438`, '-bad')}${B(444, y, 264, 52, 'f-red', [n, s0])}${i < 2 ? A(`M205 ${y + 52} V${y + 74}`, '-good') + T(218, y + 68, 'yes', 'd-good d-small') : ''}`; }).join('')}
          ${A('M205 218 V240', '-good')}${T(218, 234, 'yes', 'd-good d-small')}${B(12, 244, 386, 46, 'f-green', ['send the request at once', 'd-bold'])}${B(444, 244, 264, 46, 'f-orange', ['any no: OPTIONS first', 'd-bold'])}`
      },
      {
        id: 'vary', viewBox: '0 0 720 292', title: 'Why the answer needs Vary: Origin',
        desc: 'Without Vary: the cache stores the answer made for tickwell.example, with that origin in the Allow-Origin header. The partner page clockfair.example asks for the same address and receives the stored answer, which names the wrong origin, so the browser blocks it. With Vary: Origin the cache keeps one copy per origin and asks the server again for the partner.',
        caption: '`Vary: Origin` tells every cache that the answer **depends on who asked**.',
        svg: `${T(12, 24, 'without Vary', 'd-bad d-title')}${B(12, 36, 150, 56, 'f-grey', ['first: tickwell', s0])}${A('M162 64 H202')}${B(208, 36, 286, 56, 'f-yellow', ['cache keeps one answer', 'd-text'], ['Allow-Origin: tickwell', M])}${B(558, 36, 150, 56, 'f-grey', ['then: clockfair', s0])}${A('M558 74 H500', '-bad')}${T(360, 118, 'clockfair gets the copy made for tickwell: blocked', 'd-bad d-mid')}
          ${T(12, 160, 'with Vary: Origin', 'd-good d-title')}${B(12, 172, 150, 46, 'f-grey', ['first: tickwell', s0])}${B(12, 228, 150, 46, 'f-grey', ['then: clockfair', s0])}${A('M162 195 H202', '-good')}${A('M162 251 H202', '-good')}${B(208, 172, 286, 46, 'f-green', ['Allow-Origin: tickwell', M])}${B(208, 228, 286, 46, 'f-green', ['Allow-Origin: clockfair', M])}${T(540, 200, 'one copy', 'd-good')}${T(540, 222, 'for each origin', 'd-good')}`
      },
      {
        id: 'proxy', viewBox: '0 0 720 228', title: 'A proxy gives the browser one origin',
        desc: 'Above: the page at tickwell.example calls api.tickwell.example directly, two origins, so CORS headers are needed. Below: the page calls /api on its own origin. The shop\'s server passes the request on to the API, server to server, where no same-origin policy applies.',
        caption: 'The API still needs its own checks. Only the **browser\'s** view has changed.',
        svg: `${T(12, 22, 'direct: two origins', 'd-title')}${B(12, 34, 200, 56, 'f-blue', ['page', 'd-bold'], ['tickwell.example', M])}${A('M212 62 H502', '-bad')}${T(360, 52, 'cross-origin: CORS', 'd-bad d-mid d-small')}${B(508, 34, 200, 56, 'f-grey', ['API', 'd-bold'], ['api.tickwell.example', M])}
          ${T(12, 130, 'proxy: one origin', 'd-title')}${B(12, 142, 200, 56, 'f-blue', ['page', 'd-bold'], ['tickwell.example', M])}${A('M212 170 H256', '-good')}${T(233, 214, '/api/…', 'd-mono d-small d-mid')}${B(262, 142, 200, 56, 'f-green', ['shop server', 'd-bold'], ['same origin', S])}${A('M462 170 H502', '-good')}${B(508, 142, 200, 56, 'f-grey', ['API', 'd-bold'], ['server to server', S])}`
      }
    ],
    steppers: [{
      id: 'simple', viewBox: '0 0 720 200', title: 'One simple request, step by step',
      desc: 'Seven frames with the page on the left, the browser in the middle and the API on the right. The page calls fetch. The browser adds the Origin header and sends the request. The server does its work and answers. The answer carries Access-Control-Allow-Origin. The browser compares it with the page\'s origin. It hands the answer to the script. The last frame shows the same request when the header is missing: the server has done the same work, and the script gets only a TypeError.',
      svg: `<g class="step-frame" data-caption="Step 1: the page calls fetch for the status of repair R-17. The address has another host, so this is a cross-origin request.">${fr(['f-blue', [['fetch(R-17)', 'd-mono']]], ['f-grey', [['compares origins', 'd-text'], ['they differ', S]]], ['f-grey', [['waiting', S]]], 'tickwell.example is not api.tickwell.example', 'd-dim', A('M208 84 H254'))}</g>
        <g class="step-frame" data-caption="Step 2: a plain GET needs no permission to be sent. The browser adds the Origin header itself, and a script cannot change it.">${fr(['f-blue', [['waits', S]]], ['f-yellow', [['adds', 'd-text'], ['Origin: https://tickwell…', M]]], ['f-grey', [['not yet reached', S]]], 'GET /repairs/R-17', 'd-mono', A('M458 84 H504'))}</g>
        <g class="step-frame" data-caption="Step 3: the server receives the request and does the work: it looks up the repair. Nothing has been blocked so far.">${fr(['f-blue', [['waits', S]]], ['f-grey', [['waits', S]]], ['f-orange', [['reads R-17', 'd-text'], ['status: ready', S]]], 'the request has arrived and was handled', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: the answer travels back with the header Access-Control-Allow-Origin, which names the shop's page.">${fr(['f-blue', [['waits', S]]], ['f-yellow', [['holds the answer', 'd-text']]], ['f-grey', [['200 OK', 'd-text']]], 'Access-Control-Allow-Origin: https://tickwell.example', 'd-mono d-small d-good', A('M512 84 H466', '-good'))}</g>
        <g class="step-frame" data-caption="Step 5: the browser compares the header with the origin of the page, character by character. They are equal.">${fr(['f-blue', [['waits', S]]], ['f-green', [['header = origin', 'd-bold'], ['check passed', S]]], ['f-grey', [['finished', S]]], 'no trailing slash, no second value', 'd-dim')}</g>
        <g class="step-frame" data-caption="Step 6: the script receives the response and reads the body. Marek sees that the clock is ready.">${fr(['f-green', [['status: ready', 'd-bold'], ['£85', S]]], ['f-green', [['hands it over', 'd-text']]], ['f-grey', [['finished', S]]], 'the script may read the answer', 'd-good', A('M262 84 H216', '-good'))}</g>
        <g class="step-frame" data-caption="Step 7: the same request without the header. The server has done the same work, but the browser keeps the answer. The script gets a TypeError and the reason is only in the console.">${fr(['f-red', [['TypeError', 'd-bold'], ['Failed to fetch', S]]], ['f-red', [['no header', 'd-text'], ['keeps the answer', S]]], ['f-orange', [['200 OK', 'd-text'], ['work done', S]]], 'blocked means: not readable', 'd-bad', A('M512 84 H466', '-bad'))}</g>`
    }],
    bigPicture: [
      'A browser holds your logins for many sites at once. Without a rule, any page you open could ask your bank for your balance, the browser would attach your cookies, and the page could read the answer. The **same-origin policy** prevents this: a script may read only what comes from its own origin.',
      { figure: 'blocks' },
      'Sometimes another origin should be allowed, as the shop\'s page should be allowed to ask the shop\'s own API. **CORS** is how the server says so. It is not a wall around the server. It is a permission slip that the **browser** reads.'
    ],
    stepsIntro: ['The page of the shop is `https://tickwell.example`. The repair-status service is `https://api.tickwell.example`. Marek\'s clock has the repair number R-17, and the receipt carries the code 7Q4. The behaviour in this guide was tried out in Chrome 159, with two small Node servers on different ports.'],
    steps: [
      {
        title: 'compare the three parts',
        body: [
          'An **origin** is the scheme, the host and the port together. All three must be equal. If you leave out the port, the usual one is meant: 443 for `https`, 80 for `http`. The path does not count.',
          { figure: 'origin' },
          'A **site** is wider: the scheme and the registrable domain. `tickwell.example` and `api.tickwell.example` are one site and two origins. This matters, because cookies with `SameSite` ask about the site, while CORS asks about the origin. (On shared hosting such as `github.io`, each customer\'s subdomain counts as its own site, because the name is on a public list of suffixes.)',
          'On your laptop, `http://localhost:5100` and `http://localhost:5200` are two origins too, because the ports differ.'
        ]
      },
      {
        title: 'see what is blocked and what is not',
        body: [
          'The policy does not stop your page from talking to other servers. Forms post to other sites every day, and pages show pictures and run scripts from other hosts. What a script cannot do is **look inside** what comes back.',
          'So the request often arrives. When Marek\'s page is blocked, the server\'s log still shows the request, with a normal answer. That has an unpleasant consequence: a request that **changes** something can change it even though the page never sees the result.',
          'The rule also covers more than requests. A script cannot read the page inside a frame from another origin, and it gets a `SecurityError` if it tries.'
        ]
      },
      {
        title: 'follow a simple request',
        body: [
          { stepper: 'simple' },
          'The steps leave out the receipt code, to show the plainest case; the next step adds it. For a **simple request** the browser asks no question in advance. It sends the request with an `Origin` header and looks at the answer. If `Access-Control-Allow-Origin` is equal to that origin, or is `*`, the script gets the response. Otherwise `fetch` rejects.',
          'The browser hides the reason from the script on purpose. Your code learns only that something failed. The person at the keyboard can read the reason in the console.',
          { callout: { kind: 'warn', paras: ['`curl` and server programs are not browsers. They send no `Origin` unless you add it, and they read every answer. So "it works with `curl`" proves that the server is up, and says nothing about CORS.'] } }
        ]
      },
      {
        title: 'know when the browser asks first',
        body: [
          'Some requests could do harm just by arriving at a server that never expected them. For those, the browser first sends a preflight. The Fetch standard gives the exact conditions for a request without one.',
          { figure: 'preflight' },
          'The method is `GET`, `HEAD` or `POST`. The headers that your script sets are limited to `Accept`, `Accept-Language`, `Content-Language`, `Content-Type` and `Range`, and only with harmless values. Each value is at most 128 characters, and all of them together at most 1,024. A `Range` header must be one simple range such as `bytes=0-99`. A `Content-Type` must be `application/x-www-form-urlencoded`, `multipart/form-data` or `text/plain`.',
          'Two rarer things also cause a preflight: a request body that is a stream, and an `XMLHttpRequest` with a listener on its upload object. So a `POST` with `application/json` is preflighted, and a `POST` with plain text is not, even if the text happens to be JSON. A server that changes data must therefore check the content type, and not assume that a browser asked first.',
          'Marek\'s page sends the header `X-Repair-Code`. That one header turns a plain `GET` into a preflighted request.'
        ]
      },
      {
        title: 'answer the preflight',
        body: [
          'The preflight is an `OPTIONS` request to the same address. It carries `Origin`, `Access-Control-Request-Method: GET` and `Access-Control-Request-Headers: x-repair-code`. It carries **no cookies** and no receipt code. So a server that demands a login for every request will reject its own preflights.',
          { table: { title: 'What the answer to the preflight must say', head: ['Header', 'The shop sends', 'Meaning'], rows: [['`Access-Control-Allow-Origin`', 'the asking origin, if on the list', 'who may'], ['`Access-Control-Allow-Methods`', '`GET`', 'which methods'], ['`Access-Control-Allow-Headers`', '`X-Repair-Code`', 'which extra headers'], ['`Access-Control-Max-Age`', '`600`', 'keep this answer for 600 seconds']], note: 'The status must be in the 200 range. A redirect or a 404 fails the preflight, and the real request is never sent.' } },
          'Without `Access-Control-Max-Age` the permission is kept for 5 seconds. With it, the browser may keep it longer, but each browser sets a ceiling: Chrome 2 hours (7200 seconds), Firefox 24 hours, and the WebKit engine of Safari 10 minutes, as its source code shows. Each preflight costs one more round trip: with 80 ms to the server, about 160 ms instead of 80.',
          'A `*` in `Access-Control-Allow-Headers` does not cover `Authorization` according to the standard. Chrome 159 still let it through, with only a deprecation warning. Name that header.'
        ]
      },
      {
        title: 'add cookies with care',
        body: [
          'By default `fetch` sends cookies only to its **own** origin. For another origin you write `credentials: \'include\'`. Then three things must be true: `Access-Control-Allow-Origin` names the exact origin, `Access-Control-Allow-Credentials: true` is present, and this also holds for the preflight answer. A `*` is refused, in the allow-origin, allow-methods, allow-headers and expose-headers lines alike.',
          'CORS only decides about **reading**. Whether the browser attaches the cookie at all is a separate question. A cookie with `SameSite=Lax` or `Strict` goes to `api.tickwell.example` from `tickwell.example`, because they are one site. From a page of another site, such a cookie is not sent by `fetch`, whatever CORS says.',
          'On top of that come the rules for third-party cookies. Safari blocks them by default, Firefox keeps a separate jar for each site, and Chrome allows them unless the person turns them off. If your login depends on cookies between two sites, it is fragile. Keep both on one site.',
          { callout: { kind: 'warn', paras: ['Never copy whatever `Origin` arrives into `Access-Control-Allow-Origin` while also allowing credentials. Then **every** page on the web can read Marek\'s data with Marek\'s cookie.'] } }
        ]
      },
      {
        title: 'fix it at the server, or behind one origin',
        body: [
          'The fix belongs to the server that owns the data. Keep an **exact allow list** of origins, compare the whole string, and send the header only for a member of the list. Send `Vary: Origin`, so that a cache does not hand one origin\'s answer to another.',
          { figure: 'vary' },
          'Three mistakes look harmless. A check like `origin.endsWith(\'tickwell.example\')` also accepts `https://eviltickwell.example`. A pattern with an unescaped dot or without anchors has the same kind of hole. And the value `null` must not be on the list: a sandboxed frame on any page sends `Origin: null`.',
          'The alternative is a **same-origin proxy**: the page calls `/api/...` on its own origin, and the shop\'s server passes the request on. Then there is no CORS and no preflight at all.',
          { figure: 'proxy' }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Reading the console message' },
      { table: { title: 'Messages that Chrome 159 printed in the lab', head: ['The message says', 'Look here'], rows: [['No `Access-Control-Allow-Origin` header is present', 'the server, **or** a 500, a redirect or a proxy error page without the header'], ['must not be the wildcard `*` when the request\'s credentials mode is `include`', 'name the origin'], ['contains multiple values', 'two layers both add the header'], ['has a value `…` that is not equal to the supplied origin', 'the allow list, or a cache without `Vary`'], ['Response to preflight request ... does not have HTTP ok status', 'the `OPTIONS` route: login check, 404, 405'], ['Redirect is not allowed for a preflight request', 'call the final address'], ['Method PUT is not allowed / Request header field ... is not allowed', 'the allow lists of the preflight']] } },
      'Open the Network panel too. It shows the real status of the request. A crash on the server often produces an error page without any CORS header, and the console then reports CORS although the problem is a **500**. A login service that redirects does the same.'
    ],
    staffIntro: 'A staff-level answer adds four points: what CORS does not protect, which other headers govern cross-origin loading, what happens to local networks, and how to run this in a large system.',
    staffPoints: [
      { title: 'CORS is neither login nor CSRF protection', body: [
        'CORS tells a browser who may **read**. Anybody can still call your API with a program. So every request needs its own check of who is asking, as the shop checks the receipt code.',
        'It also does not stop **sending**. A hidden form on another page can post to the shop, and the browser attaches what `SameSite` allows. Against CSRF you use `SameSite` cookies together with a token or a check of the `Origin` or `Sec-Fetch-Site` header. A preflight helps only if the server refuses the simple forms of a request.'
      ] },
      { title: 'The neighbours of CORS', body: [
        '`Cross-Origin-Resource-Policy` (CORP) lets a resource refuse to be embedded: with `same-origin`, the browser blocks another origin even from showing your picture. `Cross-Origin-Embedder-Policy` (COEP) is set by a page and demands that everything it embeds has agreed, by CORP or CORS. Together with `Cross-Origin-Opener-Policy` it unlocks `SharedArrayBuffer`.',
        'These are different tools for a different direction. CORS **relaxes** the same-origin policy. CORP and COEP **tighten** what may be loaded.'
      ] },
      { title: 'Requests into the local network', body: [
        'A public page could try to reach your router or a program on your computer. Chrome now asks the person for permission before such a request, since version 142. The feature is called **Local Network Access**. Since version 145 it has two permissions, `local-network` and `loopback-network`. It replaced the earlier idea, Private Network Access, which used a special preflight and was put on hold.',
        { callout: { kind: 'version', paras: ['In December 2026, webstatus.dev lists Local Network Access for Chrome and Edge only. It applies on top of CORS. If your page talks to a device in the house or to `localhost`, test it and explain the prompt to the person.'] } }
      ] },
      { title: 'One place for the rules', body: [
        'In a large system the header is easily added twice, by the gateway and by the application, and the browser rejects two values. Decide on **one** layer. Test the answers in your pipeline: preflight, stranger, and error.',
        'Prefer one origin for your own front end and API. Keep CORS for real partners, and name each of them. If the data is public and needs no cookie, `*` is a sound and simple choice.'
      ] }
    ],
    walks: [
      { label: 'api.mjs: the repair-status service with an exact allow list', lang: 'js',
        code: `// api.mjs: the repair-status API of the clock shop
import http from 'node:http';

const ALLOWED = new Set([
  'https://tickwell.example',   // the shop's own page
  'https://clockfair.example',  // a partner that shows the status too
  'http://localhost:5100'       // the page on the developer's laptop
]);
const repairs = { 'R-17': { clock: 'mantel clock', status: 'ready', price: 85, code: '7Q4' } };

function answer(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

export const server = http.createServer((req, res) => {
  // 1. CORS headers first, so that errors carry them too
  const origin = req.headers.origin;
  res.setHeader('Vary', 'Origin');
  if (ALLOWED.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Expose-Headers', 'X-Queue-Position');
  }

  // 2. the preflight asks a question and changes nothing
  if (req.method === 'OPTIONS') {
    if (ALLOWED.has(origin)) {
      res.setHeader('Access-Control-Allow-Methods', 'GET');
      res.setHeader('Access-Control-Allow-Headers', 'X-Repair-Code');
      res.setHeader('Access-Control-Max-Age', '600');
    }
    res.writeHead(204).end();
    return;
  }

  // 3. CORS is not a lock: the server checks the receipt code itself
  try {
    const id = req.url.split('/')[2];
    const repair = Object.hasOwn(repairs, id) ? repairs[id] : null;
    if (!repair || req.headers['x-repair-code'] !== repair.code) {
      return answer(res, 404, { error: 'no such repair' });
    }
    res.setHeader('X-Queue-Position', '3');
    const { code, ...publicFields } = repair;
    answer(res, 200, publicFields);
  } catch {
    answer(res, 500, { error: 'something broke' });
  }
});

if (process.argv[1]?.endsWith('api.mjs')) server.listen(5200);`,
        notes: [
          'The list holds whole origins, and `ALLOWED.has` compares the whole string. No endings, no patterns.',
          'The CORS headers are set **before** anything can fail. A 404 or a 500 then still reaches the page as a readable status, not as a mystery.',
          'The preflight is answered with 204 and no login check. `Max-Age` of 600 seconds keeps the browser from asking before every call.',
          'The receipt code is checked in the server itself. A program without a browser gets nothing without it. `publicFields` leaves the code out of the answer. The `Allow-Credentials` line is missing on purpose: this route uses no cookie.'
        ] },
      { label: 'status.js: the page asks for the status', lang: 'js',
        code: `// status.js: runs in the page at https://tickwell.example
const API = 'https://api.tickwell.example';

export async function repairStatus(id, code, base = API) {
  let res;
  try {
    res = await fetch(\`\${base}/repairs/\${encodeURIComponent(id)}\`, {
      headers: { 'X-Repair-Code': code },
      signal: AbortSignal.timeout(8000)
    });
  } catch (error) {
    // no network, a timeout, or a blocked answer: the script cannot tell which
    throw new Error('The workshop could not be reached.', { cause: error });
  }
  if (!res.ok) throw new Error(\`The workshop answered \${res.status}.\`);
  return {
    ...(await res.json()),
    queue: res.headers.get('X-Queue-Position')
  };
}

// The variant with a login cookie: the server must then also send
// Access-Control-Allow-Credentials: true
export function myRepairs(base = API) {
  return fetch(\`\${base}/my-repairs\`, { credentials: 'include' });
}`,
        notes: [
          'Keep `fetch` inside `try`. A blocked answer, a lost connection and a timeout all end up there, and the script cannot tell the first two apart.',
          '`res.ok` is checked separately, because a 404 is a normal answer and does not make `fetch` reject.',
          '`X-Queue-Position` is readable only because the server listed it in `Access-Control-Expose-Headers`. By default a script sees only a few headers: `Cache-Control`, `Content-Language`, `Content-Length`, `Content-Type`, `Expires`, `Last-Modified` and `Pragma`.',
          '`myRepairs` shows the cookie variant. It needs two more things on the server: a route `/my-repairs` and `Access-Control-Allow-Credentials: true`.'
        ] },
      { label: 'cors.test.mjs: the rules as a test', lang: 'js',
        code: `// cors.test.mjs: run with node --test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { server } from './api.mjs';

let url;
before(() => new Promise(done => server.listen(0, () => {
  url = \`http://localhost:\${server.address().port}/repairs/R-17\`;
  done();
})));
after(() => server.close());

const ask = (origin, more = {}) =>
  fetch(url, { ...more, headers: { origin, ...more.headers } });
const allow = res => res.headers.get('access-control-allow-origin');

test('the preflight from the shop is answered', async () => {
  const res = await ask('https://tickwell.example', { method: 'OPTIONS' });
  assert.equal(res.status, 204);
  assert.equal(allow(res), 'https://tickwell.example');
  assert.equal(res.headers.get('access-control-allow-headers'), 'X-Repair-Code');
});

test('strangers and look-alikes get no permission', async () => {
  for (const origin of ['https://eviltickwell.example', 'http://tickwell.example',
    'https://tickwell.example.evil.example', 'null']) {
    const res = await ask(origin);
    assert.equal(allow(res), null, origin);
    assert.equal(res.headers.get('vary'), 'Origin');
  }
});

test('an error answer still carries the CORS headers', async () => {
  const res = await ask('https://tickwell.example', { headers: { 'x-repair-code': 'no' } });
  assert.equal(res.status, 404);
  assert.equal(allow(res), 'https://tickwell.example');
});`,
        notes: [
          'Node can set the `Origin` header by hand, which a page cannot. So the test plays any visitor.',
          'The most useful test is the second one: look-alike addresses, the `http` version and `null` get **no** header.',
          'The third checks that an error keeps its headers. All three tests passed when run with `node --test`.'
        ] },
      { label: 'proxy.mjs: one origin for page and API', lang: 'js',
        code: `// proxy.mjs: page and API behind one origin, http://localhost:5100
import http from 'node:http';

const PAGE = '<!doctype html><title>Tickwell</title><h1>Is my clock ready?</h1>';

export const proxy = http.createServer((req, res) => {
  if (!req.url.startsWith('/api/')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(PAGE);
  }
  const upstream = http.request({
    host: 'localhost',
    port: 5200,                      // fixed: never taken from the request
    method: req.method,
    path: req.url.slice('/api'.length),
    headers: { ...req.headers, host: 'localhost:5200' }
  }, answer => {
    res.writeHead(answer.statusCode, answer.headers);
    answer.pipe(res);
  });
  upstream.on('error', () => res.writeHead(502).end('API not reachable'));
  req.pipe(upstream);
});

if (process.argv[1]?.endsWith('proxy.mjs')) proxy.listen(5100);`,
        notes: [
          'The page then calls `/api/repairs/R-17`, and `repairStatus(id, code, \'/api\')` works with no CORS header needed.',
          'The target host and port are **written down**. A proxy that takes them from the request can be used to reach any server.',
          'The proxy also passes cookies on. That is comfortable, and it means the API must check for CSRF like any same-origin service.',
          'In a real project this is often a rule in the web server or the framework. When the API was not running, the proxy answered 502.'
        ] }
    ],
    demos: [
      {
        title: 'Will the page be able to read it?',
        intro: 'The API is `https://api.tickwell.example`. Choose the page, the request and the server\'s headers, and follow what the browser does.',
        markup: `<div class="demo-controls"><label>Page <select class="co-page"><option value="shop">tickwell.example (https)</option><option value="fair">clockfair.example (https)</option><option value="plain">tickwell.example (http)</option><option value="api">api.tickwell.example (https)</option><option value="evil">evil.example (https)</option></select></label><label>Method <select class="co-method"><option>GET</option><option>POST</option><option>PUT</option></select></label><label>Extra header <select class="co-head"><option value="none">none</option><option value="code">X-Repair-Code</option><option value="json">Content-Type: application/json</option><option value="text">Content-Type: text/plain</option></select></label><label><input type="checkbox" class="co-cred"> credentials: include</label></div>
          <div class="demo-controls"><label>Server sends Allow-Origin <select class="co-acao"><option value="list">from the allow list</option><option value="none">nothing</option><option value="star">*</option><option value="echo">whatever asks</option></select></label><label><input type="checkbox" class="co-acac"> Allow-Credentials: true</label><label><input type="checkbox" class="co-allow" checked> preflight allows PUT and both headers</label></div>
          <div class="demo-stage"><ol class="co-log"></ol></div><p class="demo-readout co-read" aria-live="polite"></p>`,
        css: '.co-log{margin:0;padding-left:1.4em}.co-log .is-bad{color:#f87171}.co-log .is-good{color:#4ade80}:root[data-theme="light"] .co-log .is-bad{color:#b91c1c}:root[data-theme="light"] .co-log .is-good{color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s), list = ['shop', 'fair'];
          function run() {
            const page = $('.co-page').value, method = $('.co-method').value, head = $('.co-head').value, cred = $('.co-cred').checked, mode = $('.co-acao').value, acac = $('.co-acac').checked, allow = $('.co-allow').checked;
            const steps = [], add = (t, k) => steps.push([t, k]);
            const done = text => { G.put($('.co-log'), steps.map(([t, k]) => G.el('li', { class: k || null }, t))); G.put($('.co-read'), text); };
            if (page === 'api') { add('Same origin: the CORS headers are not needed.'); add('The server runs the request.'); add('The script reads the answer.', 'is-good'); return done('Readable. This is the same origin.'); }
            const acao = mode === 'star' ? '*' : mode === 'echo' || (mode === 'list' && list.includes(page)) ? page : '';
            const check = () => !acao ? "No 'Access-Control-Allow-Origin' header is present on the requested resource." : cred && acao === '*' ? "'Access-Control-Allow-Origin' must not be the wildcard '*' when the credentials mode is 'include'." : cred && !acac ? "'Access-Control-Allow-Credentials' must be 'true' when the credentials mode is 'include'." : '';
            const pre = method === 'PUT' || head === 'code' || head === 'json';
            if (pre) {
              add('Preflight: OPTIONS is sent first, without cookies.');
              let why = check();
              if (!why && !allow && method === 'PUT') why = 'Method PUT is not allowed by Access-Control-Allow-Methods in preflight response.';
              if (!why && !allow && (head === 'code' || head === 'json')) why = 'Request header field ' + (head === 'code' ? 'x-repair-code' : 'content-type') + ' is not allowed by Access-Control-Allow-Headers in preflight response.';
              if (why) { add('Preflight failed: ' + why, 'is-bad'); add('The real request is never sent.'); return done('Blocked at the preflight. The server did nothing.'); }
              add('Preflight passed.', 'is-good');
            } else add('No preflight: this is a simple request.');
            add('The ' + method + ' reaches the server, which runs it.');
            const why = check();
            if (why) { add(why, 'is-bad'); return done('Blocked: the server did the work, but the script cannot read the answer.'); }
            add('The check passes and the script reads the answer.', 'is-good'); done('Readable.');
          }
          root.querySelectorAll('select, input').forEach(c => c.addEventListener('change', run)); run();
        },
        read: 'Choose the page evil.example and method POST with no extra header: the server still runs it. Then choose "whatever asks" with credentials and Allow-Credentials: the evil page reads the answer. The demo leaves out whether the browser sends a cookie, which `SameSite` and third-party rules decide.'
      },
      {
        title: 'How many preflights do five calls need?',
        intro: 'The page calls the same address five times with the same header. Set the server\'s `Max-Age`, the browser and the pause between the calls.',
        markup: `<div class="demo-controls"><label>Access-Control-Max-Age <select class="pf-age"><option value="0">not sent</option><option value="600">600</option><option value="86400">86400</option></select></label><label>Browser ceiling <select class="pf-cap"><option value="7200">Chrome: 7200 s</option><option value="86400">Firefox: 86400 s</option><option value="600">WebKit: 600 s</option></select></label><label>Pause between calls <select class="pf-gap"><option value="3">3 seconds</option><option value="60">60 seconds</option><option value="900">15 minutes</option><option value="10800">3 hours</option></select></label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Call</th><th scope="col">Time (s)</th><th scope="col">Sent</th></tr></thead><tbody class="pf-rows"></tbody></table></div><p class="demo-readout pf-read" aria-live="polite"></p>`,
        css: '.pf-rows td{font-variant-numeric:tabular-nums}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() {
            const age = Number($('.pf-age').value), cap = Number($('.pf-cap').value), gap = Number($('.pf-gap').value), kept = Math.min(age || 5, cap);
            let last = null, n = 0; const rows = [];
            for (let i = 0; i < 5; i++) { const t = i * gap, ask = last === null || t - last >= kept; if (ask) { last = t; n++; } rows.push(G.el('tr', {}, G.el('th', { scope: 'row' }, String(i + 1)), G.el('td', {}, String(t)), G.el('td', {}, ask ? 'OPTIONS, then GET' : 'GET only'))); }
            G.put($('.pf-rows'), rows);
            G.put($('.pf-read'), 'The permission is kept for ' + kept + ' s. Preflights: ' + n + ' of 5 calls, so ' + (5 + n) + ' requests in all.');
          }
          root.querySelectorAll('select').forEach(c => c.addEventListener('change', run)); run();
        },
        read: 'Without the header, a pause of 60 seconds means a preflight before every call. With a pause of 3 hours even the largest value does not help in Chrome. A browser may also drop a kept permission earlier, and it keeps one for each address, so ten addresses need ten preflights.'
      }
    ],
    mistakes: [
      { wrong: 'The server blocked my request.', right: 'Often the server answered normally, and the **browser** withheld the answer. Look at the server log and the Network panel.' },
      { wrong: 'It works with `curl`, so the server is fine and the browser is broken.', right: '`curl` has no same-origin policy. The browser needs the permission headers, which `curl` ignores.' },
      { wrong: 'I set `mode: \'no-cors\'` and the error is gone.', right: 'The answer is now opaque: status 0 and no body. It also drops headers such as `X-Repair-Code` without a word, and throws for `PUT`.' },
      { wrong: 'I add `Access-Control-Allow-Origin` in the `fetch` call of the page.', right: 'It is a **response** header. Only the server that sends the answer can give permission.' },
      { wrong: 'Echoing the request\'s origin back is the easiest allow list.', right: 'That list contains everybody. With credentials, any page can read the data of whoever visits it.' },
      { wrong: 'It says CORS, so I must change the CORS settings.', right: 'First check the status. A 500, a 502 or a login redirect without CORS headers looks exactly the same.' },
      { wrong: 'Our CORS is strict, so nobody else can post to our API.', right: 'Simple requests are sent anyway, and programs ignore CORS. Check login and CSRF in the server.' }
    ],
    say: [
      'An origin is scheme, host and port. The same-origin policy stops a script from reading answers from other origins, so that a page cannot use my logins to read my data. It does not stop sending or embedding.',
      'CORS is how a server relaxes this. For simple requests, meaning what a form could send, the browser sends the request and then checks Access-Control-Allow-Origin. For anything else, such as PUT, JSON or a custom header, it sends a preflight first, and Access-Control-Max-Age lets it remember the answer.',
      'With cookies I need credentials include, the exact origin, and Allow-Credentials true, never a star. Whether the cookie is sent at all depends on SameSite and third-party cookie rules.',
      'To fix an error I read the console message and the real status first, because a 500 or a redirect looks like CORS. Then I keep an exact allow list with Vary Origin, or I put the API behind the same origin with a proxy. And I never treat CORS as authentication or CSRF protection.'
    ],
    follow: [
      ['Is `localhost:3000` to `localhost:8080` cross-origin?', 'Yes, the ports differ. It is the same site, so `SameSite` cookies are still sent with `credentials: \'include\'`. During development, the dev server of most tools can act as a proxy, which also keeps the code the same as in production. If you use CORS instead, put the local origin only on the development list.'],
      ['Why does my preflight get a 401?', 'Because the server demands a login for every request, and a preflight never carries cookies. It does not carry the `Authorization` header either: it only announces its name. Let `OPTIONS` requests from allowed origins pass without a login and answer them with 204. The real request is then checked as usual.'],
      ['Can I fix CORS in the front end?', 'Not for a server that refuses. You can avoid a preflight by sending a simple request, if the API accepts it, and you can call through your own server, which is a proxy. Turning off web security in a browser, or using an extension, changes only your own computer.'],
      ['Do images and scripts need CORS?', 'To show a picture or run a classic script, no. To read it, yes: a canvas with a picture from another origin cannot be read unless the picture was requested with the `crossorigin` attribute and the server allowed it. Fonts and ES modules from another origin always need the header.'],
      ['What is the `null` origin?', 'Some contexts have no tuple of scheme, host and port that the browser is willing to name, for example a sandboxed frame without `allow-same-origin`. They send `Origin: null`. Since anybody can create such a frame, allowing `null` allows anybody.']
    ],
    quiz: [
      ['Is `https://shop.tickwell.example` the same origin as `https://tickwell.example`? The same site?', 'Not the same origin, because the host differs. The same site, because the scheme and the registrable domain are equal.'],
      ['The page sends `POST` with a `URLSearchParams` body and no extra header. Is there a preflight?', 'No. The content type is `application/x-www-form-urlencoded` and the method is `POST`. The server receives and runs it even if it sends no CORS header.'],
      ['The server answers `Access-Control-Allow-Origin: *` and the page uses `credentials: \'include\'`. What happens?', 'The script gets a `TypeError`. The wildcard is not accepted with credentials. The request was sent, with the cookies.'],
      ['`res.headers.get(\'X-Queue-Position\')` is `null`, but the Network panel shows the header. Why?', 'The server did not list it in `Access-Control-Expose-Headers`.'],
      ['The API works, but since a new CDN rule only one of the two allowed pages gets through, sometimes. What is missing?', '`Vary: Origin`. The cache hands the answer made for one origin to the other.'],
      ['`Max-Age` is 86400. How long does Chrome keep the permission at most?', '7200 seconds, which is 2 hours.'],
      ['The console says no `Access-Control-Allow-Origin`, and the Network panel shows status 500. What do you fix first?', 'The crash. The error page was sent without CORS headers. Then make sure that error answers carry them as well.']
    ],
    takeaways: [
      'An origin is scheme, host and port. A site is scheme and registrable domain.',
      'The policy limits reading; sending and embedding mostly go through.',
      'The browser applies it. `curl` and other servers do not.',
      'A preflight comes before methods, headers or content types that a form could not send.',
      'With cookies: exact origin, `Allow-Credentials: true`, no `*`.',
      'Keep an exact allow list and send `Vary: Origin`.',
      'Read the status before blaming CORS: a 500 or a redirect looks the same.',
      'CORS is not authentication and not CSRF protection.'
    ],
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
      ['webstatus.dev: Local network access', 'https://webstatus.dev/features/local-network-access']
    ],
    portal: {
      good: [
        'An origin is scheme, host and port. The browser lets a script read a cross-origin answer only if the server permits it; `curl` is not bound by this.',
        'Preflight for anything a form could not send. Exact allow list, `Vary: Origin`, never `*` with credentials, or a same-origin proxy.'
      ],
      code: { lang: 'js', tags: ['http', 'security'], src: "res.setHeader('Vary', 'Origin');\nif (ALLOWED.has(req.headers.origin)) {\n  res.setHeader('Access-Control-Allow-Origin', req.headers.origin);\n}" }
    }
  });
})();
