(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  // One stepper frame: the open page, the request, the cookie, the server's answer, the berth.
  const fr = (what, page, evil, request, cookie, ck, answer, ak, berth, note) => `${T(12, 20, what, 'd-warn')}
    ${T(12, 50, 'page', 'd-dim')}${B(80, 32, 250, 30, evil ? 'f-red' : 'f-blue', [page, M])}${T(350, 50, 'request', 'd-dim')}${B(426, 32, 282, 30, request ? 'f-grey' : 'f-none d-dash', [request || 'none', request ? M : S])}
    ${T(12, 94, 'cookie', 'd-dim')}${B(80, 76, 250, 30, ck, [cookie, 'd-small'])}${T(350, 94, 'server', 'd-dim')}${B(426, 76, 170, 30, ak, [answer, 'd-small'])}${B(606, 76, 102, 30, berth ? 'f-green' : 'f-red', [berth ? 'berth: Nora' : 'berth: free', 'd-small'])}${T(12, 144, note)}`;
  const no = 'f-none d-dash', ok = 'f-green', bad = 'f-red', ye = 'f-yellow';

  registerGuide('cookies-samesite-csrf', {
    schema: 2,
    id: 'cookies-samesite-csrf', track: 'security', order: 2, level: 'Medium',
    title: 'Cookies, SameSite and CSRF: how the browser decides what to send',
    concepts: ['security', 'cookies', 'http', 'browser'],
    verified: '2026-12-25',
    goal: 'Nora keeps a small boat in berth 14 of the "Quiet Quay" harbour. A place there is worth a lot, and the waiting list is nine years long. One evening Nora clicks on a page that promises a free anchor. In the morning berth 14 belongs to nobody, and the harbour\'s records say that Nora gave it up, signed in, at 9.12 pm. By the end of this guide you will be able to say when a browser adds a cookie to a request, what `SameSite` stops and what it does not, how a server sees that a request came from a foreign page, and which three layers belong into every app that signs people in with a cookie.',
    question: ['What is CSRF, and how do cookies, `SameSite` and server checks prevent it?'],
    ask: [
      'How could a **foreign page** give up Nora\'s berth, without knowing the password?',
      'What is the difference between **Strict**, **Lax** and **None**?',
      'What is the difference between **same site** and **same origin**, and why does it matter here?',
      'The cookie has `SameSite=Lax`. What does the **server** still have to check?'
    ],
    plain: 'Only what you do on the page of the harbour changes something at the harbour. Another website, a mail or an advertisement cannot press a button in your name. And you notice nothing of all this: links from mails still work, and you stay signed in.',
    expects: [
      'That the browser adds cookies **by itself**, by the address the request goes to, and not by who asked for it.',
      'That the attacker **cannot read** the answer, but does not need to.',
      'That `Lax` lets the cookie through when somebody follows a **link**, so a GET must never change anything.',
      'That a **sister domain** such as `blog.` counts as the same site, so `SameSite` does not stop it.',
      'That the server looks at `Sec-Fetch-Site` and `Origin`, and refuses in **one place** for all routes.'
    ],
    words: [
      ['CSRF', 'Cross-site request forgery: a foreign page makes your browser send a request in your name.'],
      ['Session cookie', 'The cookie that says who is signed in.'],
      ['`SameSite`', 'A part of the cookie: may it go along when the request starts on another site?'],
      ['Origin', 'Scheme, host and port together: `https://quay.example`.'],
      ['Site', 'Scheme and the shortest name that somebody can register: `https://quay.example`, with all names before it.'],
      ['Public suffix', 'An ending under which strangers register names: `com`, `co.uk`, `github.io`.'],
      ['Top-level navigation', 'The address in the address bar changes, for example after a click on a link.'],
      ['Safe method', 'GET, HEAD, OPTIONS: they only ask, and never change anything.'],
      ['`Sec-Fetch-Site`', 'A header from the browser: does the request come from the same origin, the same site or a foreign one?'],
      ['`Origin` header', 'The origin of the page that sent the request.'],
      ['CSRF token', 'A secret value in the page that a foreign page cannot know.'],
      ['`__Host-`', 'A beginning of a cookie name that makes the browser enforce strict rules.'],
      ['Preflight', 'A question of the browser before a foreign request: "Do you allow this?"'],
      ['Third-party cookie', 'A cookie of a site that is not the one in the address bar.']
    ],
    prereqs: [
      ['security-basics', 'what a session is, and the first idea of this attack'],
      ['same-origin-cors', 'which answers a foreign page may read'],
      ['xss', 'the other attack, with foreign code inside of your page']
    ],
    analogy: {
      title: 'the messenger with the wax seal',
      paras: [
        'In the old days, the harbour office knows its people by their **wax seal**. Nora has a messenger, a very helpful person, who puts Nora\'s seal on **every** letter that goes to the harbour office. Nora never has to think of it. One day a stranger in the street gives the messenger a letter: "I give up berth 14." The messenger sees the address, takes out the seal, and brings it to the office. The office sees a real seal on a letter that Nora never wrote.',
        'There are three ways out. The messenger may ask where a letter came from, and leave the seal off when it was a stranger. That is **`SameSite`**. The messenger may write on the envelope where the letter was picked up, and the office reads this first. That is **`Sec-Fetch-Site`** and `Origin`. And the office may accept only forms that it has handed out itself, each with a number. That is the **token**. A clever office wants at least two of them.'
      ]
    },
    figures: [
      {
        id: 'attack', viewBox: '0 0 720 222', title: 'What happened at 9.12 pm',
        desc: 'Three columns: the page free-anchors.test, Nora\'s browser, the harbour server. The page sends a hidden form to the address of the harbour. The browser finds a cookie for this address and adds it. The server sees a valid session and frees the berth. The answer goes back to the browser, and the foreign page cannot read it.',
        caption: 'The page never saw the cookie. It only knew the **address**, and the browser did the rest.',
        svg: `${B(12, 20, 170, 46, 'f-red', ['free-anchors.test', M], ['hidden form', S])}${B(275, 20, 170, 46, 'f-blue', ['Nora\'s browser', 'd-bold'], ['cookie for the harbour', S])}${B(538, 20, 170, 46, 'f-grey', ['quay.example', M], ['the server', S])}
          ${A('M97 96 H352', '-bad')}${T(112, 88, 'POST /berth/leave', M)}${A('M364 130 H616', '-bad')}${T(372, 122, 'the same, plus the cookie', 'd-small')}${T(622, 134, 'valid session', S)}${A('M616 164 H364')}${T(372, 156, '"the berth is free"', 'd-small')}${T(97, 168, 'cannot read it', S)}${T(12, 208, 'The attacker does not need the answer. The harm is already done.', 'd-dim')}`
      },
      {
        id: 'values', viewBox: '0 0 720 232', title: 'When does the cookie go along?',
        desc: 'A table. Rows: a click on a link, a form with POST, an image or frame, fetch. Columns for requests from a foreign site: Strict never, Lax only for the link, None always. A last column: from the same site always, for all three.',
        caption: 'The difference between Strict and Lax is **one field**: the link. This is why a GET must not change anything.',
        svg: `${['from a foreign site', 'Strict', 'Lax', 'None'].map((t, i) => T([12, 270, 390, 510][i], 24, t, 'd-dim' + (i ? ' d-mid' : ''))).join('')}${T(640, 24, 'from our own site', 'd-dim d-mid')}${['a click on a link', 'a form with POST', 'an image or a frame', 'fetch from a script'].map((t, r) => `${T(12, 60 + r * 42, t)}${['no', r ? 'no' : 'yes', 'yes'].map((v, i) => B(220 + i * 120, 40 + r * 42, 100, 32, v === 'yes' ? 'f-red' : 'f-green', [v, 'd-small'])).join('')}${B(590, 40 + r * 42, 100, 32, 'f-blue', ['yes', 'd-small'])}`).join('')}${T(12, 222, 'red: the cookie goes along, although the page is foreign', S)}`
      },
      {
        id: 'site', viewBox: '0 0 720 216', title: 'Origin is narrow, site is wide',
        desc: 'A large box, the site https quay.example. Inside, three smaller boxes, three origins: quay.example, blog.quay.example and old.quay.example on port 8443. Outside, http quay.example without encryption, and free-anchors.test. Beside it, anna.github.io and ben.github.io are two sites, because github.io is a public suffix.',
        caption: '`SameSite` protects the border of the **large** box. Inside of it, all are friends, and the old blog as well.',
        svg: `<rect class="f-none d-line" x="12" y="30" width="412" height="136" rx="12"/>${T(24, 52, 'site: https://quay.example', 'd-bold')}${B(20, 66, 176, 38, 'f-green', ['https://quay.example', M])}${B(204, 66, 212, 38, 'f-yellow', ['https://blog.quay.example', M])}${B(20, 114, 230, 38, 'f-yellow', ['https://old.quay.example:8443', M])}${T(262, 138, 'three origins', S)}
          ${B(436, 30, 272, 34, 'f-red', ['https://free-anchors.test', M])}${B(436, 72, 272, 34, 'f-red', ['http://quay.example', M])}${B(436, 122, 131, 34, 'f-grey', ['anna.github.io', M])}${B(577, 122, 131, 34, 'f-grey', ['ben.github.io', M])}${T(436, 176, 'two sites: github.io is on the public list', S)}${T(12, 204, 'The scheme counts in Chrome and Edge. Safari and Firefox do not compare it for cookies.', 'd-dim')}`
      },
      {
        id: 'layers', viewBox: '0 0 720 214', title: 'Three layers, and what each one stops',
        desc: 'Rows: foreign page with POST, foreign page with a link to a changing GET, sister domain, very old browser. Columns: SameSite Lax, server check, only POST changes. SameSite Lax stops the first. The rule about POST stops the second. The server check stops the first, the third, and mostly the fourth, if it sends the header Origin.',
        caption: 'No layer covers all rows. **Together** they do, and none of them costs the user anything.',
        svg: `${['SameSite=Lax', 'server check', 'GET changes nothing'].map((t, i) => T(330 + i * 150, 22, t, 'd-dim d-mid')).join('')}${[['foreign page, form', 1, 1, 0], ['foreign page, link', 0, 0, 1], ['sister domain (blog.)', 0, 1, 0], ['very old browser', 0, 2, 0]].map(([t, ...v], r) => `${T(12, 60 + r * 40, t)}${v.map((x, i) => B(265 + i * 150, 40 + r * 40, 130, 30, ['f-none d-dash', 'f-green', 'f-yellow'][x], [['does not help', 'stops it', 'mostly'][x], x ? 'd-small' : S])).join('')}`).join('')}`
      },
      {
        id: 'cookie', viewBox: '0 0 720 196', title: 'A session cookie, part by part',
        desc: 'The line Set-Cookie with __Host-session=a1; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age. Below each part one line: __Host- only this host may set it; Secure only with https; HttpOnly scripts cannot read it; SameSite=Lax not from foreign pages; Max-Age how long.',
        caption: 'One line for the whole app. Write each part down, also the ones that some browsers assume.',
        svg: `${[['__Host-session=a1', 'only this exact host', 'f-green', 170], ['Path=/', 'needed by __Host-', 'f-grey', 100], ['Secure', 'only over https', 'f-blue', 110], ['HttpOnly', 'no script reads it', 'f-blue', 130], ['SameSite=Lax', 'only from us, or a link', 'f-green', 186]].reduce(([out, x], [t, n, f, w], i) => [out + B(x, 34, w - 8, 36, f, [t, M]) + A(`M${x + 20} 74 V${92 + (i % 2) * 34}`) + T(x + 28, 98 + (i % 2) * 34, n, 'd-small'), x + w], ['', 12])[0]}${T(12, 22, 'Set-Cookie:', 'd-mono')}${T(12, 180, 'Not there on purpose: Domain. With it, all sister domains would get the cookie.', 'd-dim')}`
      }
    ],
    steppers: [{
      id: 'forged', viewBox: '0 0 720 156', title: 'The same attack, five times, with better and better defences',
      desc: 'Seven frames with open page, request, cookie, answer of the server and the berth. Nora gives up nothing on the own page, then a foreign page succeeds with an unprotected cookie, Lax stops the form, a link with a changing GET gets through, POST only stops it, a sister domain gets through Lax, the server check stops it.',
      svg: `<g class="step-frame" data-caption="Step 1: Nora signs in on the page of the harbour. The browser stores the cookie.">${fr('signed in', 'quay.example', false, 'POST /sign-in', 'new: SameSite=None', ye, 'welcome, Nora', ok, true, 'The cookie was made without much thought: it goes along everywhere.')}</g>
        <g class="step-frame" data-caption="Step 2: Nora opens the page with the free anchor. A hidden form is sent at once, and the cookie goes along.">${fr('the attack', 'free-anchors.test', true, 'POST /berth/leave', 'goes along', bad, '200, berth is free', bad, false, 'For the server, this request looks exactly like a real one.')}</g>
        <g class="step-frame" data-caption="Step 3: the same attack against a cookie with SameSite=Lax. The request arrives, but without the cookie.">${fr('with Lax', 'free-anchors.test', true, 'POST /berth/leave', 'stays at home: Lax', ok, '401, who are you?', ok, true, 'The request is sent all the same. Only the seal is missing.')}</g>
        <g class="step-frame" data-caption="Step 4: an old address in the app changes something with GET. The foreign page uses a link, and Lax lets the cookie through.">${fr('a link', 'free-anchors.test', true, 'GET /berth/14/leave', 'goes along: a link', bad, '200, berth is free', bad, false, 'Lax trusts links, because links only ask. This one does not only ask.')}</g>
        <g class="step-frame" data-caption="Step 5: the harbour removes this address. Changes happen only with POST, so the link does nothing.">${fr('GET only asks', 'free-anchors.test', true, 'GET /berth/14/leave', 'goes along: a link', ye, '404, no such page', ok, true, 'The cookie is there, but there is nothing to do any harm with.')}</g>
        <g class="step-frame" data-caption="Step 6: somebody breaks into the old blog of the harbour. It is a sister domain, so SameSite sees a friend.">${fr('the sister', 'blog.quay.example', true, 'POST /berth/leave', 'goes along: same site', bad, '200, berth is free', bad, false, 'Strict would not help either. For the browser, this is the same site.')}</g>
        <g class="step-frame" data-caption="Step 7: now the server reads the header Sec-Fetch-Site. It says same-site and not same-origin, so the answer is 403.">${fr('the server looks', 'blog.quay.example', true, 'POST /berth/leave', 'goes along: same site', ye, '403: same-site', ok, true, 'A page cannot write this header. The browser does.')}</g>`
    }],
    bigPicture: [
      'A cookie is added **by itself**. When the browser sends a request to `quay.example`, it looks into its box, finds the cookies for this address and puts them in. For a long time, it did not ask who had started the request. This is useful, because otherwise you would have to sign in after each click on a link. And it is the whole attack.',
      { figure: 'attack' },
      'Two things are often mixed up. With **XSS**, foreign code runs **inside** of your page and can do and read everything. With **CSRF**, the foreign page stays outside. It can only send, and cannot read the answer. So the defences are different too, and XSS is worse: if foreign code runs in your page, none of the checks in this guide help.',
      'The defence has three layers. The cookie says where it may go. The server looks where a request comes from. And the app changes nothing on a GET.'
    ],
    stepsIntro: [
      'The first four steps explain the browser. The last three are the work.'
    ],
    steps: [
      {
        title: 'know what a foreign page can send',
        body: [
          'More than most people think. A page may send a **form** to any address on the web, with GET or POST, and JavaScript can send it without a click. It may load images, scripts and frames from any address. It may call `fetch` with `credentials: "include"`.',
          'What it may **not** do without your permission: read the answer, add a header of its own such as `X-Requested-With`, use PUT or DELETE from a script, or send the type `application/json`. For these, the browser first asks your server with a preflight, and without the right answer nothing is sent. The guide on CORS explains this.',
          'So an API that accepts only JSON is already a bit safer. But check the type on the server, really. A form with `enctype="text/plain"` can send a body that **looks** like JSON, and many servers read whatever comes.'
        ]
      },
      {
        title: 'learn the three values by heart',
        body: [
          { figure: 'values' },
          '**Strict**: the cookie never goes along from a foreign site, not even for a link. If Nora clicks on a link in the web mail, the harbour does not know who it is, and shows the sign-in page. For most apps this is annoying.',
          '**Lax**: like Strict, but when somebody follows a link, the cookie goes along. So links from mails work. This is the right choice for the session of nearly all apps.',
          '**None**: always. You need it only if your page lives in a **frame on foreign pages**, such as a payment form or a chat box. It needs `Secure` as well.'
        ]
      },
      {
        title: 'do not trust the default',
        body: [
          'You often hear: "Lax is the default today." It is only half true. If a cookie has no `SameSite`, **Chrome and Edge** treat it as Lax, since 2020. **Firefox and Safari** do not: there, a cookie without the word goes along everywhere, apart from what their protection against tracking blocks.',
          'And in Chrome, the assumed Lax is weaker than the written one. During the first **two minutes** after the cookie was set, it also goes along with a foreign POST. This was done for old sign-in pages.',
          'So write `SameSite=Lax` into the line. It is a dozen letters, and all current browsers know them.'
        ]
      },
      {
        title: 'tell site and origin apart',
        body: [
          { figure: 'site' },
          'An **origin** is scheme, host and port. A **site** is wider: the scheme and the shortest name that somebody can register. `blog.quay.example` and `quay.example` are two origins, but one site.',
          'How does the browser know that `co.uk` is not a name but an ending? From a list, the Public Suffix List. `github.io` is on it as well, so two people with pages there are strangers to each other. If you give your customers names such as `anna.yourshop.example`, your domain should be on this list too.',
          'For us, this means: `SameSite` protects against strangers, and **not against sisters**. An old blog, a forgotten test server, a page of the marketing agency: all of them count as "same site". If one of them is broken into, even Strict sends the cookie.'
        ]
      },
      {
        title: 'write the cookie line once',
        body: [
          { figure: 'cookie' },
          '**`HttpOnly`**: scripts cannot read the cookie, so a foreign script in your page cannot carry it away. **`Secure`**: it goes only over https. **No `Domain`**: then the cookie belongs to this one host. With `Domain=quay.example`, the blog would get the session as well.',
          'And **`__Host-`**. A sister domain cannot read your cookie, but it may **set** one for the whole domain, with the same name. Then the server gets two, and perhaps takes the wrong one. If the name begins with `__Host-`, the browser accepts it only with `Secure`, with `Path=/` and **without** `Domain`. So the blog cannot set it any more. In our test, the cookie from the blog was refused with the prefix, and accepted without.'
        ]
      },
      {
        title: 'let the server look, in one place',
        body: [
          'The browser tells the server where a request comes from. **`Sec-Fetch-Site`** has four values: `same-origin`, `same-site`, `cross-site` and `none`, which means that a person typed the address or used a bookmark. No page can write or change this header. All current browsers send it since March 2023, to addresses with https.',
          'So the rule is short. Is the method GET, HEAD or OPTIONS? Go on. Otherwise accept only `same-origin` and `none`. If the header is missing, compare `Origin` with your own host. If **both** are missing, it was not a browser but a script or another server, and such a program has no cookie box that somebody could misuse.',
          'Put this before **all** routes, and not into each one. A list of routes that are protected is always one route short. If a partner may send to you, write down the whole origin of this partner, by hand. The standard library of Go has had exactly such a check since version 1.25. Our function follows it, and has a few lines.',
          { figure: 'layers' }
        ]
      },
      {
        title: 'decide whether you need a token too',
        body: [
          { stepper: 'forged' },
          'A **CSRF token** is the older way. The server puts a secret value into its page, and each change must bring it along. A foreign page cannot read your page, so it does not know the value. It works in every browser, and many frameworks do it for you. If yours does, leave it on.',
          'If you write a new app for current browsers, the check of the header is enough for most cases, and it is much simpler: no value to pass on, no cached page with an old token, no "Your form has expired". Take a token in addition if you must support **very old browsers**, or if a rule of your company asks for it.',
          'A token must belong to **one session**. If any valid token is accepted, the attacker signs in with an account of their own and uses theirs. In the lab, the token is a signature over the session, so the server stores nothing.',
          'And does your app send the session in a header, `Authorization: Bearer …`, and not in a cookie? Then this attack does not exist for you, because no browser adds this header by itself. But then you have another question: where does the token live? That is the next guide in this track.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Which defence for which app?' },
      { table: { title: 'Start with the first line', head: ['App', 'Cookie', 'Server'], rows: [['usual app with a session', '`__Host-`, Lax, HttpOnly, Secure', 'check of `Sec-Fetch-Site` and `Origin`'], ['must be embedded in foreign pages', '`None; Secure; Partitioned`', 'the same check, with a list of partners'], ['very sensitive actions', 'Lax, plus a second cookie with Strict', 'ask for the password again, or a passkey'], ['API for programs, with a token', 'none', 'no CSRF check needed, but no cookies either'], ['must work in browsers before 2020', 'the same', 'token in addition']] } },
      { callout: { kind: 'staff', paras: ['Do not forget the sign-in itself. If a foreign page can sign Nora in to the **attacker\'s** account, Nora may enter a card number there. So the check also stands before `/sign-in`, where there is no session yet.'] } }
    ],
    staffIntro: 'A senior answer adds four things: how to switch such a check on without breaking anything, the sisters, frames on foreign pages, and what this check can never do.',
    staffPoints: [
      { title: 'Switch it on in two steps', body: [
        'In an app that has lived for eight years, nobody knows who sends to it. A payment provider perhaps comes back with a POST from its own page. An old partner has a form. So let the check first only **write down** what it would refuse: route, `Sec-Fetch-Site`, `Origin`, number. After two weeks, you have a short list. Put the real partners on the list of trusted origins, and then refuse. The same goes for moving a cookie from None to Lax.'
      ] },
      { title: 'Look after the sisters', body: [
        'Every name below your domain is inside of the border. An old campaign page at `summer2022.` that points to a hosting account that nobody pays for any more can be taken over by a stranger. Then the stranger is "same site". Keep a list of all names, delete those that nobody needs, and put content from strangers, such as uploaded pages, on a **different domain**.'
      ] },
      { title: 'A page in a foreign frame', body: [
        'With None, the cookie goes along in theory. In practice, Safari blocks cookies of third parties, and Firefox gives each site a box of its own. `Partitioned` says this openly: one cookie box for each page around the frame. Chrome knows it since version 114, Firefox since 141 and Safari since 26.2. A person who is signed in on your site is then **not** signed in within the frame. So plan for a sign-in there, or give the frame a short-lived token from your partner\'s server.'
      ] },
      { title: 'What it cannot do', body: [
        'The check answers one question: did this request come from our own page? It does not say that Nora **wanted** it. A script in your page sends from the right origin. A foreign page that puts yours into an invisible frame and lets Nora click on it does so as well, and against this helps `frame-ancestors`. For giving up a berth, ask once more, and send a mail that allows Nora to take it back within a day.'
      ] }
    ],
    walks: [
      { label: 'site.js: origin and site', lang: 'js',
        code: `// Two questions about two addresses. "Origin" is narrow, "site" is wide.
import { getDomain } from 'tldts';

export const sameOrigin = (a, b) => new URL(a).origin === new URL(b).origin;

// site = scheme + the shortest name that somebody can register (public suffix + 1)
export function site(address) {
  const { protocol, hostname } = new URL(address);
  return protocol + '//' + (getDomain(hostname, { allowPrivateDomains: true }) ?? hostname);
}
export const sameSite = (a, b) => site(a) === site(b);`,
        notes: [
          'The library `tldts` contains the Public Suffix List. `allowPrivateDomains` switches on the part with names such as `github.io`.',
          'This compares the scheme, as Chrome and Edge do. The port never counts for a site.'
        ] },
      { label: 'sends.js: does the cookie go along?', lang: 'js',
        code: `import { sameSite } from './site.js';

const SAFE = ['GET', 'HEAD', 'OPTIONS'];

// Does the browser add the cookie?
// request: { from, to, method, navigation }   navigation: the address bar changes
// cookie:  { sameSite: 'Strict' | 'Lax' | 'None' }
export function sends(cookie, { from, to, method = 'GET', navigation = false }) {
  if (sameSite(from, to)) return true;              // a page of the same site: always
  if (cookie.sameSite === 'None') return true;      // from everywhere (needs Secure)
  if (cookie.sameSite === 'Strict') return false;   // never from outside
  return navigation && SAFE.includes(method);       // Lax: only when somebody follows a link
}`,
        notes: [
          'This is a model of the rules, for learning and for tests. In the app, the browser does it.',
          'Left out: path, `Domain`, lifetime, the two minutes of Chrome, and blocked cookies of third parties.'
        ] },
      { label: 'guard.js: the check on the server', lang: 'js',
        code: `const SAFE = ['GET', 'HEAD', 'OPTIONS'];

// May this request change something? headers: names in small letters, as Node gives them.
export function guard({ method, headers }, { trusted = [] } = {}) {
  if (SAFE.includes(method)) return { ok: true };                 // these must never change anything

  const from = headers['sec-fetch-site'], origin = headers.origin;
  if (origin && trusted.includes(origin)) return { ok: true };    // written down by hand, whole origins

  if (from) {                                                     // the browser itself says it
    if (from === 'same-origin' || from === 'none') return { ok: true };
    return { ok: false, why: \`comes from: \${from}\` };
  }
  if (origin) {                                                   // an old browser: compare the host
    let host = '';
    try { host = new URL(origin).host; } catch { /* "null" */ }
    return host && host === headers.host ? { ok: true } : { ok: false, why: \`comes from: \${origin}\` };
  }
  return { ok: true };                                            // no browser: a script, another server
}`,
        notes: [
          'It follows `CrossOriginProtection` in the standard library of Go. The order is the same: safe methods, then the browser\'s own word, then the `Origin`.',
          'A page in a frame with `sandbox` sends `Origin: null`. This is never your own page, so it is refused.',
          'If a proxy changes the `Host` header, compare with a fixed name from your settings instead.'
        ] },
      { label: 'token.js: a token that belongs to one session', lang: 'js',
        code: `import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

// A token that belongs to one session. Nothing has to be stored.
export function createTokens(secret) {
  const sign = (session, salt) => createHmac('sha256', secret).update(\`\${session.length}!\${session}!\${salt}\`).digest('base64url');
  return {
    make(session) { const salt = randomBytes(16).toString('base64url'); return \`\${salt}.\${sign(session, salt)}\`; },
    check(session, token) {
      const [salt, given = ''] = String(token ?? '').split('.');
      const a = Buffer.from(sign(session, salt)), b = Buffer.from(given);
      return a.length === b.length && timingSafeEqual(a, b);
    },
  };
}`,
        notes: [
          '`timingSafeEqual` needs the same time for a nearly right value as for a wrong one, so nobody can guess it letter by letter.',
          'Many frameworks have this already. Use theirs.'
        ] },
      { label: 'server.js: a small harbour', lang: 'js',
        code: `import { createServer } from 'node:http';
import { guard } from './guard.js';

export const cookie = (name, value, sameSite = 'Lax') =>
  \`__Host-\${name}=\${value}; Path=/; Secure; HttpOnly; SameSite=\${sameSite}; Max-Age=1209600\`;

const read = header => Object.fromEntries((header ?? '').split('; ').filter(Boolean).map(p => [p.slice(0, p.indexOf('=')), p.slice(p.indexOf('=') + 1)]));

// A small harbour: who is signed in, and which berths are taken.
export function harbour({ sessions, berths, check = guard }) {
  return createServer((req, res) => {
    const say = (status, text) => { res.writeHead(status, { 'content-type': 'text/plain' }); res.end(text); };
    const verdict = check(req);
    if (!verdict.ok) return say(403, verdict.why);

    const member = sessions[read(req.headers.cookie)['__Host-session']];
    if (!member) return say(401, 'please sign in');
    if (req.method === 'POST' && req.url === '/berth/leave') { delete berths[member]; return say(200, 'the berth is free'); }
    say(200, \`\${member}: berth \${berths[member] ?? 'none'}\`);
  });
}`,
        notes: ['The check stands **before** everything else, also before the question who is signed in. A new route is protected on the day when it is written.'] },
      { label: 'cookie.test.js: attack and defence', lang: 'js',
        code: `// @vitest-environment node
import { afterEach, expect, test } from 'vitest';
import { CookieJar } from 'tough-cookie';
import { site, sameOrigin, sameSite } from './site.js';
import { sends } from './sends.js';
import { guard } from './guard.js';
import { createTokens } from './token.js';
import { cookie, harbour } from './server.js';

const US = 'https://quay.example/', EVIL = 'https://free-anchors.test/';

test('origin is narrow, site is wide', () => {
  expect(sameOrigin('https://quay.example', 'https://blog.quay.example')).toBe(false);
  expect(sameSite('https://quay.example', 'https://blog.quay.example:8443')).toBe(true);
  expect(sameSite('https://quay.example', 'http://quay.example')).toBe(false);          // the scheme counts
  expect(site('https://a.b.quay.co.uk')).toBe('https://quay.co.uk');
  expect(sameSite('https://anna.github.io', 'https://ben.github.io')).toBe(false);      // public suffix list
});

test('the table of the three values', () => {
  const cases = { link: { navigation: true }, form: { navigation: true, method: 'POST' }, image: {}, fetch: { method: 'POST' } };
  const row = value => Object.values(cases).map(c => sends({ sameSite: value }, { from: EVIL, to: US, ...c }));
  expect(row('Strict')).toEqual([false, false, false, false]);
  expect(row('Lax')).toEqual([true, false, false, false]);
  expect(row('None')).toEqual([true, true, true, true]);
  for (const value of ['Strict', 'Lax', 'None']) expect(sends({ sameSite: value }, { from: 'https://blog.quay.example', to: US, method: 'POST' })).toBe(true);
});

test('gives the same answers as tough-cookie', async () => {
  const jar = new CookieJar();
  for (const v of ['Strict', 'Lax', 'None']) await jar.setCookie(\`\${v}=1; Secure; SameSite=\${v}\`, US);
  const context = r => sameSite(r.from, r.to) ? 'strict' : r.navigation && r.method !== 'POST' ? 'lax' : 'none';
  for (const from of [US, 'https://blog.quay.example/', EVIL]) for (const navigation of [true, false]) for (const method of ['GET', 'POST']) {
    const request = { from, to: US, navigation, method };
    const theirs = (await jar.getCookies(US, { sameSiteContext: context(request) })).map(c => c.key).sort();
    expect(['Lax', 'None', 'Strict'].filter(v => sends({ sameSite: v }, request))).toEqual(theirs);
  }
});

test('__Host- refuses a cookie for the whole domain', async () => {
  const jar = new CookieJar(undefined, { prefixSecurity: 'strict' });
  await jar.setCookie(cookie('session', 'a1'), US);
  await expect(jar.setCookie('__Host-session=evil; Domain=quay.example; Path=/; Secure', 'https://blog.quay.example/')).rejects.toThrow();
  await jar.setCookie('session=evil; Domain=quay.example; Path=/', 'https://blog.quay.example/');     // without the prefix it works
  expect(await jar.getCookieString(US)).toBe('__Host-session=a1; session=evil');
});

let server;
afterEach(() => server?.close());
const start = async options => {
  const berths = { nora: 14 }; server = harbour({ sessions: { a1: 'nora' }, berths, ...options });
  await new Promise(r => server.listen(0, r));
  const leave = headers => fetch(\`http://localhost:\${server.address().port}/berth/leave\`, { method: 'POST', headers: { cookie: '__Host-session=a1', ...headers } });
  return { berths, leave };
};

test('without a check, the forged form frees the berth', async () => {
  const { berths, leave } = await start({ check: () => ({ ok: true }) });
  expect((await leave({ origin: 'https://free-anchors.test' })).status).toBe(200);
  expect(berths).toEqual({});
});

test('with the check, only our own page may do it', async () => {
  const { berths, leave } = await start();
  const forged = await leave({ 'sec-fetch-site': 'cross-site', origin: 'https://free-anchors.test' });
  expect([forged.status, await forged.text()]).toEqual([403, 'comes from: cross-site']);
  expect((await leave({ 'sec-fetch-site': 'same-site', origin: 'https://blog.quay.example' })).status).toBe(403);
  expect((await leave({ origin: 'null' })).status).toBe(403);
  expect(berths).toEqual({ nora: 14 });
  expect((await leave({ 'sec-fetch-site': 'same-origin' })).status).toBe(200);
  expect(berths).toEqual({});
});

test('old browsers, trusted partners, scripts', () => {
  const post = (headers, options) => guard({ method: 'POST', headers: { host: 'quay.example', ...headers } }, options).ok;
  expect(post({ origin: 'https://quay.example' })).toBe(true);
  expect(post({ origin: 'https://quay.example.free-anchors.test' })).toBe(false);
  expect(post({ 'sec-fetch-site': 'cross-site', origin: 'https://pay.test' }, { trusted: ['https://pay.test'] })).toBe(true);
  expect(post({})).toBe(true);
  expect(guard({ method: 'GET', headers: { 'sec-fetch-site': 'cross-site' } }).ok).toBe(true);
});

test('a token belongs to one session', () => {
  const tokens = createTokens('a long secret'), t = tokens.make('a1');
  expect(tokens.check('a1', t)).toBe(true);
  expect(tokens.check('b2', t)).toBe(false);
  expect(tokens.check('a1', t.slice(0, -2))).toBe(false);
  expect(tokens.check('a1', undefined)).toBe(false);
  expect(tokens.make('a1')).not.toBe(t);
});`,
        notes: [
          'These 8 tests passed with Vitest 5.1.2 on Node 24. The rules are compared with the cookie box of tough-cookie 6.1.1, and the forged requests go to a real server on the same computer.',
          'In these tests, we write the headers ourselves. Real browsers were not tested here. Their rules come from MDN and its tables of support.'
        ] }
    ],
    demos: [
      {
        title: 'Can the stranger free the berth?',
        intro: 'You are the attacker. Choose a page and a kind of request, and then switch on the defences.',
        markup: `<div class="demo-controls"><label>Page <select class="cs-page"><option value="cross-site">free-anchors.test</option><option value="same-site">blog.quay.example (hacked)</option><option value="same-origin">quay.example (Nora)</option></select></label><label>Request <select class="cs-kind"><option value="form">hidden form, POST</option><option value="link">link to /leave, GET</option></select></label><label>SameSite <select class="cs-value"><option>None</option><option>Lax</option><option>Strict</option></select></label><label class="cs-check"><input type="checkbox" class="cs-get" checked> old app: GET /leave works</label><label class="cs-check"><input type="checkbox" class="cs-guard"> server checks the header</label></div>
          <div class="demo-stage"><ol class="cs-steps"></ol></div><p class="demo-readout cs-read" aria-live="polite"></p>`,
        css: '.cs-check{flex-direction:row!important;align-items:center;gap:6px!important}.cs-steps{margin:0;padding-left:22px;display:grid;gap:8px}.cs-steps li{padding:7px 11px;border:1px solid #8791a7;border-radius:8px}.cs-steps li.cs-stop{border-color:#4ade80;border-width:2px}.cs-steps li.cs-pass{border-color:#f87171;border-width:2px}:root[data-theme="light"] .cs-steps li.cs-stop{border-color:#15803d}:root[data-theme="light"] .cs-steps li.cs-pass{border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const page = $('.cs-page').value, link = $('.cs-kind').value === 'link', value = $('.cs-value').value, foreign = page === 'cross-site', own = page === 'same-origin';
            const cookie = !foreign || value === 'None' || (value === 'Lax' && link), steps = [];
            const add = (text, stop) => steps.push(G.el('li', { class: stop ? 'cs-stop' : own ? '' : 'cs-pass' }, text));
            add('The browser sends ' + (link ? 'GET' : 'POST') + ' to quay.example, ' + (cookie ? 'with the cookie.' : 'without the cookie.'), !cookie);
            let done = true, why = '';
            if ($('.cs-guard').checked) { const refuse = !link && !own; add('The server reads Sec-Fetch-Site: ' + page + '. ' + (refuse ? 'Refused with 403.' : link ? 'A GET is always allowed.' : 'Allowed.'), refuse); if (refuse) { done = false; why = 'the server refused it'; } }
            if (done && !cookie) { add('The server does not know who this is: 401.', true); done = false; why = 'the cookie stayed at home'; }
            if (done && link && !$('.cs-get').checked) { add('A GET changes nothing here: 404.', true); done = false; why = 'a GET changes nothing'; }
            if (done) add('The berth is free.');
            G.put($('.cs-steps'), ...steps); G.put($('.cs-read'), done ? (own ? 'Nora gave up the berth. This is allowed.' : 'The attack worked. Berth 14 is gone.') : (own ? 'Nothing happened: ' : 'The attack failed: ') + why + '.');
          }
          ['.cs-page', '.cs-kind', '.cs-value', '.cs-get', '.cs-guard'].forEach(s => $(s).addEventListener('change', draw)); draw();
        },
        read: 'Set Lax, and look for the two ways that still work: the link, and the hacked blog. For the link you need the app, for the blog the server.'
      },
      {
        title: 'Same origin, same site, or foreign?',
        intro: 'Write two hosts, with a port if you like. Both use https, unless you tick the box. The demo knows a few endings from the public list.',
        markup: `<div class="demo-controls"><label>Host of the page <input class="ct-a" value="blog.quay.example"></label><label>Request goes to <input class="ct-b" value="quay.example"></label><label class="cs-check"><input type="checkbox" class="ct-plain"> the page has only http</label></div>
          <div class="demo-controls ct-try"></div><div class="demo-stage"><div class="ct-out"></div></div><p class="demo-readout ct-read" aria-live="polite"></p>`,
        css: '.cs-check{flex-direction:row!important;align-items:center;gap:6px!important}.ct-out{display:grid;grid-template-columns:auto 1fr 1fr;gap:6px 16px;align-items:baseline;overflow-x:auto}.ct-out code{white-space:nowrap}.ct-no{font-weight:700}',
        js(root, G) {
          const $ = s => root.querySelector(s), ENDS = ['co.uk', 'com.au', 'github.io', 'vercel.app', 'web.app'];
          const read = (v, plain) => { const m = v.trim().toLowerCase().match(/^([a-z0-9-]+(?:\.[a-z0-9-]+)+)(?::(\d+))?$/); if (!m) return null; const p = m[1].split('.'), end = ENDS.find(e => m[1] === e || m[1].endsWith('.' + e)), n = (end ? end.split('.').length : 1) + 1; return { scheme: plain ? 'http' : 'https', host: m[1], port: m[2] || (plain ? '80' : '443'), site: p.slice(-n).join('.') }; };
          function draw() {
            const a = read($('.ct-a').value, $('.ct-plain').checked), b = read($('.ct-b').value, false);
            if (!a || !b) { G.put($('.ct-out')); G.put($('.ct-read'), 'Please write two whole names, such as quay.example.'); return; }
            const line = (t, k) => [G.el('span', {}, t), ...[a, b].map(x => G.el('code', { class: a[k] === b[k] ? '' : 'ct-no' }, x[k]))];
            G.put($('.ct-out'), ...line('scheme', 'scheme'), ...line('host', 'host'), ...line('port', 'port'), ...line('can be registered', 'site'));
            const origin = ['scheme', 'host', 'port'].every(k => a[k] === b[k]), site = a.scheme === b.scheme && a.site === b.site;
            G.put($('.ct-read'), origin ? 'Same origin. The cookie goes along, and the server check says yes.' : site ? 'Same site, but another origin. SameSite lets the cookie through. The server check refuses a change.' : 'Foreign sites. Strict and Lax keep the cookie back for a form.');
          }
          [['old blog', 'blog.quay.example', 'quay.example'], ['two people at github.io', 'anna.github.io', 'ben.github.io'], ['http and https', 'quay.example', 'quay.example', true], ['another port', 'quay.example:8443', 'quay.example']].forEach(([t, a, b, plain = false]) => $('.ct-try').append(G.el('button', { type: 'button', onclick: () => { $('.ct-a').value = a; $('.ct-b').value = b; $('.ct-plain').checked = plain; draw(); } }, t)));
          ['.ct-a', '.ct-b', '.ct-plain'].forEach(s => $(s).addEventListener('input', draw)); draw();
        },
        read: 'The bold parts are different. Another port is another origin, but the same site.'
      }
    ],
    mistakes: [
      { wrong: 'We are safe, because the attacker cannot read the answer.', right: 'The attacker does not need it. The change has happened.' },
      { wrong: 'Lax is the default everywhere.', right: 'Only in Chrome and Edge. In Firefox and Safari, a cookie without the word goes along. Write it down.' },
      { wrong: '`GET /berth/14/leave` is practical for the link in the mail.', right: 'Lax sends the cookie with links. Let the link open a page with a button, and the button sends a POST.' },
      { wrong: 'With Strict, nothing can happen.', right: 'Every sister domain is the same site. The server must check the origin as well.' },
      { wrong: 'We use POST, so nobody can forge it.', right: 'A hidden form sends a POST without any click.' },
      { wrong: 'We copy the `Origin` of the request into `Access-Control-Allow-Origin`, with credentials.', right: 'Then every page may read everything. Compare it with a fixed list.' },
      { wrong: 'Each route checks its token itself.', right: 'One route will be forgotten. Put the check in front of all of them.' }
    ],
    say: [
      'CSRF means that a foreign page makes my browser send a request, and the browser adds my cookie by itself. The page cannot read the answer, but the change has happened.',
      'The session cookie gets `SameSite=Lax`, so a foreign form or `fetch` comes without it, while links still work. I also set `HttpOnly`, `Secure` and the `__Host-` prefix, with no `Domain`.',
      'Lax leaves two holes: a GET that changes something, and sister domains, which count as the same site. So a GET only reads, and the server checks `Sec-Fetch-Site` and `Origin` for everything else, in one place.',
      'A token is a good addition for very old browsers. And none of this helps against XSS, because such code already runs in my own page.'
    ],
    follow: [
      ['Is a JSON API without any CSRF check safe?', 'Safer than a form, but I would not rely on it. A script from a foreign page needs a preflight for `application/json`, and my server says no. But if the server also reads JSON from `text/plain`, a form gets through without any question. And one day somebody makes the CORS settings wider. The check of the header costs a few lines, so I have both.'],
      ['What is the double submit cookie?', 'The server sets a random value as a cookie, the page reads it and sends the same value in a header, and the server compares the two. Nothing is stored. The weak point is a sister domain: it can set the cookie **and** send the header, with a value of its own. So the value should be signed together with the session, and the cookie should have the `__Host-` prefix. Then it is as good as a token.'],
      ['The payment provider sends the user back with a POST, and they are signed out. Why?', 'It is a foreign site and a POST, so Lax keeps the cookie at home. I do not change the cookie to None for this. The address for coming back only takes the data, checks the signature of the provider, and answers with a redirect or a small page that opens our own address with a GET. This request has the cookie again. Its origin goes on the trusted list for this one route.'],
      ['Does this also concern WebSockets?', 'Yes, and it is often forgotten. A foreign page may open a WebSocket to my server, and CORS does not apply to it. The cookie follows the same `SameSite` rules, but a sister domain gets in. So the server compares the `Origin` when the connection is opened. Without this, the foreign page can even read, not only send.'],
      ['How do you test this in the pipeline?', 'With requests to a running server, because the check is on the server. For each route that changes something I send three requests: without the headers of the browser, with `Sec-Fetch-Site: cross-site`, and with `same-site`. The list of the routes comes from the router itself, so a new one is tested by itself. One test in a real browser with two domains shows that the cookie has the right value.']
    ],
    quiz: [
      ['A foreign page sends a hidden POST form. The cookie has `SameSite=Lax`. What reaches the server?', 'The request, without the cookie.'],
      ['Why does Lax make a changing GET dangerous?', 'Because a click on a link from a foreign page brings the cookie along.'],
      ['Are `https://shop.quay.co.uk` and `https://quay.co.uk` the same site?', 'Yes. `co.uk` is a public ending, so `quay.co.uk` is the name that was registered.'],
      ['`Sec-Fetch-Site` says `same-site` for a POST. What does our server answer?', '403. It comes from another origin, for example from the blog.'],
      ['The request has neither `Sec-Fetch-Site` nor `Origin`. Why is it accepted?', 'All current browsers send at least one of them with a POST. So it is a program, and it has no cookies of a victim.'],
      ['What does `__Host-` forbid?', 'The word `Domain`, another path than `/`, and a cookie without `Secure`.'],
      ['Why must a CSRF token belong to one session?', 'Otherwise the attacker takes a valid token from an account of their own.']
    ],
    takeaways: [
      'The browser adds cookies by itself. This is the whole attack.',
      'Write `SameSite=Lax`. Only two browsers assume it.',
      'A GET never changes anything.',
      'Sister domains are the same site. Even Strict trusts them.',
      'The server checks `Sec-Fetch-Site`, then `Origin`, in one place.',
      '`__Host-`, `Secure`, `HttpOnly`, no `Domain`.',
      'A token is an addition, and belongs to one session.',
      'Nothing of this helps against code inside your own page.'
    ],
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
      ['MDN: Fetch metadata', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Fetch_metadata']
    ],
    portal: {
      good: [
        'Browser attaches cookies by destination, not by who asked. `SameSite=Lax` stops foreign forms, fetch and images, but lets link clicks through, so GET must never change state. Set it explicitly: only Chrome and Edge default to Lax.',
        'Same site is wider than same origin: a hacked `blog.` gets even Strict cookies. So check `Sec-Fetch-Site` (accept `same-origin`, `none`), fall back to `Origin` vs `Host`, once in front of all routes. `__Host-` + `Secure` + `HttpOnly`, no `Domain`.'
      ],
      code: { lang: 'js', tags: ['security', 'cookies'], src: "// In front of ALL routes. Follows CrossOriginProtection from Go's net/http.\nconst SAFE = ['GET', 'HEAD', 'OPTIONS'];\nfunction guard({ method, headers }, { trusted = [] } = {}) {\n  if (SAFE.includes(method)) return true;                       // these must never change anything\n  const from = headers['sec-fetch-site'], origin = headers.origin;\n  if (origin && trusted.includes(origin)) return true;          // whole origins, written by hand\n  if (from) return from === 'same-origin' || from === 'none';   // no page can forge this header\n  if (origin) { try { return new URL(origin).host === headers.host; } catch { return false; } }\n  return true;                                                  // no browser, so no stolen cookie\n}\n\nconst cookie = session =>\n  `__Host-session=${session}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=1209600`;" }
    }
  });
})();
