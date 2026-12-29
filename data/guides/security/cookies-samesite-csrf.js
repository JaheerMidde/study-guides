(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('cookies-samesite-csrf', {
    schema: 3,
    id: 'cookies-samesite-csrf',
    track: 'security',
    order: 2,
    level: 'Medium',
    title: 'Cookies, SameSite and CSRF: how the browser decides what to send',
    concepts: ['security', 'cookies', 'http', 'browser'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain when a browser sends a cookie, how another site can misuse this (CSRF), and how you protect your website.',
    ask: ['How could **another site** change your account without knowing the password?', 'What is the difference between **Strict**, **Lax** and **None**?', 'What is the difference between **same site** and **same origin**?', 'The cookie has `SameSite=Lax`. What does the **server** still have to check?'],
    plain: 'You are logged in to a website. In another tab you open a strange page. Can this page change something in your account? Without protection: yes. How, and how do you prevent it?',
    start: {
      know: 'You know HTML forms and `fetch`, and that a website remembers a login with a cookie.',
      need: 'The whole attack rests on one property of cookies: the browser sends them **by itself**. We look at this property first, then at the attack, and then build three protections.'
    },
    words: [
      ['Cookie', 'A small text that the server gives to the browser, and that the browser sends back with every request.'], ['Session cookie', 'The cookie that shows: this person is logged in.'], ['CSRF', 'Another site makes your browser send a request to a website where you are logged in.'], ['SameSite', 'A setting of the cookie: may it go along with requests from other sites?'], ['Origin', 'Protocol, host and port together: `https://shop.example.com`.'], ['Site', 'Only the main name: `example.com`, with all its subdomains.'], ['Sec-Fetch-Site', 'A header in which the browser says where a request comes from.'], ['CSRF token', 'A secret number in your own form that another site does not know.'], ['HttpOnly', 'JavaScript cannot read this cookie.'],
      ['Double-submit cookie', 'The same secret value in a cookie and in a header. The server compares both.'],
      ['Partitioned', 'A cookie of an embedded page is kept separately for each page around it.'],
      ['Session fixation', 'An attacker gives the victim a session id that they already know.']
    ],
    big: [
      { figure: 'attack' },
      { ordered: ['The cookie: `SameSite=Lax`, so that it does not go along with forms on other sites.', 'The rule: a `GET` never changes anything.', 'The server: look where the request comes from.'] }
    ],
    lesson: [
      {
        title: 'How does a cookie work?',
        body: [
          { word: ['Cookie', 'After the login the server answers with a line `Set-Cookie`. The browser stores it.'] },
          { code: { label: 'answer of the server', lang: 'http', src: "Set-Cookie: session=8f2a; Path=/; HttpOnly; Secure; SameSite=Lax" } },
          { word: ['Session cookie', 'With every further request to this website, the browser sends `Cookie: session=8f2a`. So the server recognises you.'] },
          'The important point: you do not write any code for this. The browser decides **by the target** of the request, not by who caused it.',
          { word: ['HttpOnly', 'With it, `document.cookie` does not show this cookie. This helps against stolen cookies, but not against the attack in this guide.'] },
          { think: { q: 'A page on `other.com` shows a picture from `example.com`. Would the cookie of `example.com` go along?', a: 'Without `SameSite`: yes. The target is `example.com`, so the browser would attach it.' } }
        ]
      },
      {
        title: 'The attack',
        body: [
          { word: ['CSRF', 'Short for "cross-site request forgery". Another site contains a hidden form that sends itself:'] },
          { code: { label: 'on the other site', lang: 'html', src: "<form action=\"https://example.com/account/email\" method=\"post\">\n  <input type=\"hidden\" name=\"email\" value=\"someone@else.example\">\n</form>\n<script>document.forms[0].submit();</script>" } },
          { stepper: 'attack' },
          'The other site **cannot read** the answer, because of the same-origin policy. But it does not need to. The change has already happened.',
          { think: { q: 'Does it help that the form uses `POST`?', a: 'No. A form on another site can also send `POST`, without a single click.' } }
        ]
      },
      {
        title: 'SameSite: the first protection',
        body: [
          { word: ['SameSite', 'With this setting you tell the browser when the cookie may go along:'] },
          { table: { title: 'The three values', head: ['Value', 'Form on another site, picture, fetch', 'Click on a link to you'], rows: [['`Strict`', 'no', 'no'], ['`Lax`', 'no', 'yes'], ['`None` (only with `Secure`)', 'yes', 'yes']] } },
          { demo: 0 },
          '`Lax` is right for most logins. With `Strict` a person who comes from a link in a mail would seem to be logged out.',
          'Always write the value down. Chrome takes `Lax` if it is missing, but Firefox and Safari do not.',
          { think: { q: 'When do you need `None`?', a: 'If your page is embedded in another site\'s page, for example a payment window in an iframe. Then you need other protection.' } }
        ]
      },
      {
        title: 'A GET never changes anything',
        body: [
          'With `Lax` the cookie goes along with **links**. So what happens with an address like this?',
          { code: { label: 'dangerous', lang: 'html', src: "<a href=\"https://example.com/account/delete?id=7\">Look at this nice picture</a>" } },
          'One click, and the account is gone. `Lax` does not help here. That is why the rule is: `GET` only reads. Everything that changes something uses `POST`, `PUT`, `PATCH` or `DELETE`.',
          { think: { q: 'A mail contains a link "Unsubscribe". How do you do it properly?', a: 'The link opens a page with a button. Only the button sends a `POST`.' } }
        ]
      },
      {
        title: 'Same site is not same origin',
        body: [
          { word: ['Origin', 'Protocol + host + port. `https://shop.example.com` and `https://blog.example.com` are **two** origins.'] },
          { word: ['Site', 'Only the main name. Both belong to the **same** site `example.com`.'] },
          { play: { id: 'site', title: 'Try it: origin and site', js: "const origin = url => new URL(url).origin;\n// simplified: the last two parts. Real browsers use a list (because of co.uk, github.io …)\nconst site = url => new URL(url).protocol + '//' + new URL(url).hostname.split('.').slice(-2).join('.');\n\nconst own = 'https://shop.example.com/cart';\nfor (const url of [\n  'https://shop.example.com/help',\n  'https://blog.example.com/',\n  'http://shop.example.com/',\n  'https://example.org/',\n]) {\n  console.log(url.padEnd(32), 'same origin:', origin(url) === origin(own), '| same site:', site(url) === site(own));\n}", task: 'Add `https://shop.example.com:8443/`. Is this the same origin? The same site?' } },
          '`SameSite` looks at the **site**. If someone can place code on `blog.example.com`, even a `Strict` cookie goes along from there. So the server has to look itself.',
          { think: { q: 'Your customers get pages at `asha.example.com`. What is the danger?', a: 'All customer pages count as the same site as your login. Better give them a completely different domain.' } }
        ]
      },
      {
        title: 'Cookies in a frame from another site: Partitioned',
        body: [
          'You offer a chat that others embed in an iframe. For the browser, your cookie is then a **third-party cookie**. In the past, advertising used such cookies to follow people from page to page. That is why Safari and Firefox block or separate them.',
          { word: ['Partitioned', 'With this word in `Set-Cookie`, the browser keeps a separate cookie for **each page around it**. The chat in shop A and the chat in shop B know nothing about each other.'] },
          { code: { label: 'a cookie for an embedded page', lang: 'http', src: 'Set-Cookie: __Host-chat=9k2; Path=/; Secure; HttpOnly; SameSite=None; Partitioned', notes: ['**`SameSite=None`** is necessary, because the page around it is on another site. **`Secure`** is required for both words.'] } },
          'The technique is also called **CHIPS**, short for "cookies having independent partitioned state". So the chat can keep its state while the visitor moves around in shop A. But nobody can be followed.',
          'With `SameSite=None` the first protection is missing. So here you need the check on the server or a token.',
          { think: { q: 'The visitor has logged in to your chat in shop A. Are they logged in in shop B too?', a: 'No. There it is another cookie. This is exactly what is wanted.' } }
        ]
      },
      {
        title: 'When the login begins and ends',
        body: [
          'Two mistakes have nothing to do with forms on other sites, but with the **life** of the session.',
          { word: ['Session fixation', "The attacker first gets a session id from your server, for example `s=77`. They plant this id in the victim's browser. The victim logs in. If the server keeps `77`, the attacker is logged in as well, because they know the id."] },
          'The remedy is one line: **a new id at each login**, and the old one becomes invalid. Do the same when someone gets more rights, for example as an admin.',
          { play: { id: 'fixation', title: 'Try it: plant an id', task: 'Take out the line that deletes the old id and the one that makes a new one.', js: "const sessions = new Map([['77', { user: null }]]);        // the attacker has fetched this one\nlet counter = 100;\n\nfunction login(oldId, user) {\n  sessions.delete(oldId);                                  // the old one is dead\n  const id = String(++counter);                            // in real life: random\n  sessions.set(id, { user });\n  return id;\n}\n\nconst victim = login('77', 'Asha');\nconsole.log('victim, id', victim, '->', sessions.get(victim)?.user);\nconsole.log('attacker, id 77 ->', sessions.get('77')?.user ?? 'nothing');" } },
          '**The logout.** Three things belong to it:',
          { ordered: ['End the session **on the server**. If only the cookie disappears, a copy keeps on working.', 'Delete the cookie: the same name, the same `Path`, and `Max-Age=0`. If the path is different, the old cookie stays.', 'Empty the storage of the page. The header `Clear-Site-Data: "cache", "storage"` does this in one step.'] },
          'And the logout is a change, so it needs `POST`. With a `GET`, another site could log out your visitors with a simple picture. This is not dangerous, but a nuisance.',
          'There is also the reverse, **login CSRF**: another site logs the victim in to the account of the **attacker**. The victim then types in their address there, and the attacker can read it. So protect the login form too.',
          { think: { q: 'After the logout, the user presses Back and sees the old account page. Why?', a: 'The browser showed the page from its memory, without a request. Send personal pages with `Cache-Control: no-store`, or check in the event `pageshow` whether the session still exists.' } }
        ]
      },
      {
        title: 'The server looks where it comes from',
        body: [
          { word: ['Sec-Fetch-Site', 'The browser adds this header to every request. A page cannot forge it. Values: `same-origin`, `same-site`, `cross-site`, and `none` (typed in by a person).'] },
          { play: { id: 'guard', title: 'Try it: one check for all addresses', js: "function allowed({ method, headers }) {\n  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) return true;       // only read\n\n  const from = headers['sec-fetch-site'];\n  if (from) return from === 'same-origin' || from === 'none';\n\n  const origin = headers.origin;                                      // older browsers\n  if (origin) return origin === 'https://' + headers.host;\n  return true;                                                        // not a browser\n}\n\nconst host = 'example.com';\nconsole.log('own form:    ', allowed({ method: 'POST', headers: { host, 'sec-fetch-site': 'same-origin' } }));\nconsole.log('form on another site:', allowed({ method: 'POST', headers: { host, 'sec-fetch-site': 'cross-site' } }));\nconsole.log('subdomain:   ', allowed({ method: 'POST', headers: { host, 'sec-fetch-site': 'same-site' } }));\nconsole.log('link:        ', allowed({ method: 'GET', headers: { host, 'sec-fetch-site': 'cross-site' } }));\nconsole.log('old browser: ', allowed({ method: 'POST', headers: { host, origin: 'https://evil.example' } }));", task: 'Why is the last `return true` no danger? Which cookie does a program without a browser have?' } },
          'This check sits **once** in front of all routes. If each route checks for itself, one will be forgotten.',
          { word: ['CSRF token', 'The older way: the server puts a secret number into each form and compares it. Another site does not know it. Many frameworks do this for you.'] },
          { demo: 1 },
          { think: { q: 'Do these protections help against XSS?', a: 'No. With XSS the untrusted code runs in **your** page. Then everything looks like a real request.' } }
        ]
      },
      {
        title: 'Two more protections that you will meet',
        body: [
          '**A header of your own.** A form on another site can only send three kinds of content, and it cannot set any headers. A `fetch` from another site with a header such as `X-Requested-With` first triggers the CORS question (the preflight). Your server does not allow it, so the real request never comes.',
          'So a simple rule is enough: "Every change needs the header `X-App: web`." Your own code always sends it. This only works as long as your CORS list is strict, and as long as **no** route forgets the check.',
          '**Two equal values.** Some servers do not want to remember a token for each session:',
          { word: ['Double-submit cookie', 'The server sets a random value in a cookie that JavaScript may read. Your page reads it and sends it **once more** as a header. The server only compares: are both the same?'] },
          'Why does this work? Another site can make the browser **send** your cookie. But it cannot **read** it, so it cannot write the value into the header.',
          { play: { id: 'double', title: 'Try it: compare cookie and header', task: 'The attacker may place a cookie from `blog.example.com`. Which request then gets through? Repair it with a signature.', js: "const cookieOf = text => Object.fromEntries(text.split('; ').map(p => p.split('=')));\n\nfunction allowed(headers) {\n  const inCookie = cookieOf(headers.cookie ?? '').csrf;\n  const inHeader = headers['x-csrf'];\n  return Boolean(inCookie) && inCookie === inHeader;\n}\n\nconsole.log('own page:      ', allowed({ cookie: 'session=8f; csrf=k71', 'x-csrf': 'k71' }));\nconsole.log('form on another site:  ', allowed({ cookie: 'session=8f; csrf=k71' }));\nconsole.log('planted cookie:', allowed({ cookie: 'session=8f; csrf=evil', 'x-csrf': 'evil' }));" } },
          'The last line shows the weak point. A subdomain can place a cookie for the whole site. So sign the value together with the session id. Then an attacker cannot make a matching one. This is called a **signed** double-submit cookie.',
          { think: { q: 'Which of all these protections would you take in a new project?', a: '`SameSite=Lax`, and one check of `Sec-Fetch-Site` and `Origin` in front of all routes. A token only if the framework brings it along, or if old browsers are important.' } }
        ]
      }
    ],
    deeper: [
      { title: 'The name __Host-', body: [
        'If a cookie is called `__Host-session`, the browser accepts it only with `Secure`, with `Path=/`, and without `Domain`. So no subdomain can overwrite it.'
      ] },
      { title: 'JSON is no protection by itself', body: [
        'A `fetch` from another site with `Content-Type: application/json` first triggers a CORS question. But if the server also accepts JSON with `text/plain`, this question does not come. So check the origin in any case.'
      ] },
      { title: 'WebSockets', body: [
        'Another site can open a WebSocket to you, and the cookie rules are the same. The server must compare the `Origin` header while connecting.'
      ] },
      { title: 'CORS set too generously', body: [
        'If the server copies any `Origin` into `Access-Control-Allow-Origin` and allows cookies, other sites can even **read**. Compare with a fixed list.'
      ] }
    ],
    walk: [
      'All three protections in a small server:',
      { code: { label: 'server.js', lang: 'js', src: "import { createServer } from 'node:http';\n\nconst cookie = id =>\n  `__Host-session=${id}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=1209600`;\n\nfunction allowed({ method, headers }) {\n  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) return true;\n  const from = headers['sec-fetch-site'];\n  if (from) return from === 'same-origin' || from === 'none';\n  if (headers.origin) return headers.origin === 'https://' + headers.host;\n  return true;\n}\n\ncreateServer((request, response) => {\n  if (!allowed(request)) {                       // in front of everything\n    response.writeHead(403).end('Refused');\n    return;\n  }\n  if (request.method === 'POST' && request.url === '/login') {\n    const id = createSession(request);           // checks the password\n    response.writeHead(204, { 'set-cookie': cookie(id) }).end();\n    return;\n  }\n  // … all other routes\n}).listen(3000);" } },
      { lines: { title: 'The cookie line, part by part', lang: 'http', rows: [
        ['__Host-session=8f2a', 'Name and value. The value is random and says nothing.'],
        ['Path=/', 'For the whole website.'],
        ['Secure', 'Only over HTTPS.'],
        ['HttpOnly', 'JavaScript cannot read it.'],
        ['SameSite=Lax', 'Not with forms on other sites, but with links.'],
        ['Max-Age=1209600', 'Valid for 14 days (in seconds).']
      ] } },
      'In the browser you see all this in the DevTools: "Application", then "Cookies". And under "Network" you see for each request which cookies went along.'
    ],
    mistakes: [
      { wrong: 'The attacker cannot read the answer, so we are safe.', right: 'They do not need it. The change has happened.' },
      { wrong: 'We use `POST`, so nobody can fake it.', right: 'A hidden form also sends `POST`.' },
      { wrong: '`Lax` is the standard everywhere.', right: 'Not in Firefox and Safari. Write it down.' },
      { wrong: 'With `Strict` nothing can happen.', right: 'Every subdomain is the same site. The server must check as well.' },
      { wrong: 'A link `/delete?id=7` is practical.', right: '`GET` only reads. `Lax` sends the cookie with links.' },
      { wrong: 'Keeping the session id of before the login.', right: 'Create a new one at each login, and delete the old one.' },
      { wrong: 'Only deleting the cookie at the logout.', right: 'End the session on the server, otherwise a copied cookie keeps working.' }
    ],
    say: [
      'With CSRF another site makes my browser send a request to a website where I am logged in. The browser attaches the cookie by itself. The page cannot read the answer, but the change has happened.',
      'The session cookie gets SameSite=Lax, HttpOnly and Secure. Then a form on another site comes without a cookie, while links still work. That is why a GET may never change anything.',
      'Because subdomains count as the same site, the server also checks Sec-Fetch-Site and Origin, once in front of all routes. A token is a good addition. None of it helps against XSS.'
    ],
    follow: [
      ['After paying, the provider sends people back with a `POST`, and they are logged out. Why?', 'A `POST` from another site comes without the `Lax` cookie. Answer with a redirect: the following `GET` is a normal navigation and has the cookie.'],
      ['Do you need CSRF protection if you send a token in the `Authorization` header?', 'Not for this attack, because the browser does not attach this header by itself. But then the token must be stored somewhere, which brings other risks.'],
      ['How do you test this?', 'An automatic test sends a `POST` with `Sec-Fetch-Site: cross-site` to every route and expects 403. And another one checks the cookie line.'],
      ['What is a third-party cookie?', 'A cookie of another site than the one in the address bar. Safari and Firefox block or separate many of them, so do not rely on `None`.'],
      ['How does a double-submit cookie work?', 'The same random value is in a cookie and in a header. Another site can make the browser send the cookie but cannot read it, so its header is missing. It should be signed with the session id.'],
      ['Why does a header of your own protect against CSRF?', 'A form cannot set it, and a `fetch` from another site with it needs a preflight. My server refuses this one.'],
      ['What is session fixation?', 'The attacker plants an id that they know. If the server keeps it at the login, they are in too. So there is a new id at each login.']
    ],
    quiz: [
      ['By what does the browser decide whether a cookie goes along?', 'By the target of the request, and by `SameSite`.'],
      ['When does a `Lax` cookie go along from another site?', 'When clicking a link, so with a `GET` navigation.'],
      ['Are `shop.example.com` and `blog.example.com` the same origin?', 'No. But the same site.'],
      ['Which header tells the server where a request comes from?', '`Sec-Fetch-Site`, and `Origin` in older browsers.'],
      ['What does `HttpOnly` do?', 'JavaScript cannot read the cookie.'],
      ['Which protection helps against XSS?', 'None of these. That needs its own.'],
      ['What does `Partitioned` do?', 'The cookie of an embedded page is kept separately for each surrounding page.']
    ],
    takeaways: [
      'The browser sends cookies by itself.',
      '`SameSite=Lax`, always written down.',
      '`GET` only reads.',
      'The server checks the origin, once for all.',
      'CSRF and XSS are two different attacks.'
    ],
    figures: [
      {
        id: 'attack', viewBox: '0 0 360 180', title: 'Who attaches the cookie?',
        desc: 'The other site sends a form to example.com through the browser. The browser attaches the cookie. The server believes the request is real.',
        caption: 'The other site never sees the cookie. The browser attaches it.',
        svg: `${B(8, 50, 100, 56, 'f-red', 'Other', 'site')}${A('M108 78 H138')}${B(142, 40, 96, 76, 'f-yellow', 'Browser', 'has the cookie')}${A('M238 78 H258')}${B(262, 50, 90, 56, 'f-blue', 'Server', 'logged in?')}${T(124, 32, 'form', 'd-dim d-small d-mid')}${T(250, 32, 'form + cookie', 'd-dim d-small d-mid')}${T(180, 152, 'For the server it looks real.', 'd-text d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'attack', viewBox: '0 0 360 160', title: 'The attack without protection',
        desc: 'You log in and get a cookie. You open the other site. Its form is sent with your cookie. The server changes the address.',
        svg: frames([['f-green', 'logged in', 'f-grey', 'not open', 'email: yours', 'You log in at example.com. The browser stores the cookie.'], ['f-green', 'logged in', 'f-red', 'open', 'email: yours', 'You open the other site in another tab.'], ['f-yellow', 'request + cookie', 'f-red', 'sends form', 'email: yours', 'Its form goes to example.com. The browser attaches your cookie.'], ['f-red', 'accepted', 'f-red', 'done', 'email: foreign', 'The server believes it is you, and changes the address.']].map(([c, a, fc, f, e, t]) => [t, `${B(16, 14, 150, 56, c, 'example.com', a)}${B(194, 14, 150, 56, fc, 'other site', f)}${B(105, 96, 150, 44, 'f-grey', e)}`]))
      }
    ],
    demos: [
      {
        title: 'Does the cookie go along?',
        intro: 'Choose the setting and what happens.',
        markup: `<div class="demo-controls"><label>SameSite <select class="sk-s"><option>Strict</option><option selected>Lax</option><option>None</option></select></label><label>Request <select class="sk-r"><option value="l">click on a link on another site</option><option value="p">hidden POST form on another site</option><option value="i">picture on another site</option><option value="b">form on your own subdomain blog.</option><option value="o">form on your own page</option></select></label></div><div class="demo-stage"><b class="sk-o"></b></div><p class="demo-readout sk-t" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const s = $('.sk-s').value, r = $('.sk-r').value, own = r === 'o' || r === 'b'; const y = own || s === 'None' || (s === 'Lax' && r === 'l'); G.put($('.sk-o'), y ? 'Cookie goes along' : 'No cookie'); G.put($('.sk-t'), r === 'b' ? 'A subdomain is the same site. SameSite does not protect here!' : r === 'o' ? 'As it should be.' : r === 'l' ? (y ? 'The person arrives logged in. So a GET must not change anything.' : 'The person seems to be logged out at first.') : y ? 'The attack would succeed.' : 'The server sees nobody who is logged in. The attack fails.'); }
          root.addEventListener('change', draw); draw();
        },
        read: 'Look at the subdomain: there all three values are the same.'
      },
      {
        title: 'Which protection stops what?',
        intro: 'Switch protections on and off.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="pr-l"> SameSite=Lax</label><label><input type="checkbox" class="pr-g"> GET only reads</label><label><input type="checkbox" class="pr-o"> server checks the origin</label></div><div class="demo-stage"><ul class="pr-u"></ul></div><p class="demo-readout pr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const l = $('.pr-l').checked, g = $('.pr-g').checked, o = $('.pr-o').checked; const A = [['POST form from another site', l || o], ['link that changes something', g], ['form on a subdomain', o], ['XSS in your own page', false]]; $('.pr-u').replaceChildren(...A.map(([n, x]) => { const e = document.createElement('li'); e.textContent = n + ': ' + (x ? 'stopped' : 'open'); return e; })); const c = A.filter(a => a[1]).length; G.put($('.pr-r'), c + ' of 4 stopped.' + (c === 3 ? ' XSS needs protection of its own.' : '')); }
          root.addEventListener('change', draw); draw();
        },
        read: 'Each protection closes another gap. That is why you need all three.'
      }
    ],
    prereqs: [['security-basics', 'what a session is'], ['same-origin-cors', 'which answers another site may read'], ['xss', 'the other attack, with untrusted code in your page']],
    related: ['auth-token-storage', 'same-origin-cors', 'security-basics', 'security-headers-csp', 'xss'],
    staff: [
      'Let the check write down first, and refuse after two weeks.',
      'Keep a list of all sister domains, and delete the dead ones.',
      'Protect the sign-in route as well.',
      'For actions that cannot be undone, ask once more.'
    ],
    sources: [
      ['MDN: Cross-site request forgery', 'https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/CSRF'],
      ['MDN: Set-Cookie', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie'],
      ['MDN: Sec-Fetch-Site', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Sec-Fetch-Site'],
      ['OWASP: Cross-Site Request Forgery Prevention Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html'],
      ['web.dev: "Same-site" and "same-origin"', 'https://web.dev/articles/same-site-same-origin'],
      ['Public Suffix List', 'https://publicsuffix.org/'],
      ['Go: net/http CrossOriginProtection', 'https://pkg.go.dev/net/http#CrossOriginProtection'],
      ['MDN: Fetch metadata', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Fetch_metadata'],
      ['OWASP: CSRF Prevention', 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html'],
      ['MDN: Cookies Having Independent Partitioned State (CHIPS)', 'https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/Privacy_sandbox/Partitioned_cookies']
    ],
    portal: {
      good: ['The browser attaches cookies by target, not by who asked. `SameSite=Lax` stops forms on other sites, fetch and pictures, but lets links through, so `GET` must never change anything. Write it down: only Chrome and Edge assume Lax.', 'Same site is wider than same origin: a subdomain gets even `Strict` cookies. So the server checks `Sec-Fetch-Site` (accept `same-origin`, `none`), otherwise `Origin`, once in front of all routes. `__Host-`, `Secure`, `HttpOnly`.'],
      code: { lang: 'js', tags: ['security', 'cookies'], src: "// once, in front of ALL routes\nfunction allowed({ method, headers }) {\n  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) return true;     // these only read\n  const from = headers['sec-fetch-site'];                             // no page can forge it\n  if (from) return from === 'same-origin' || from === 'none';\n  if (headers.origin) return headers.origin === 'https://' + headers.host;   // older browsers\n  return true;                                                        // no browser, no cookie from another site\n}\n\nconst cookie = id =>\n  `__Host-session=${id}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=1209600`;" }
    }
  });
})();
