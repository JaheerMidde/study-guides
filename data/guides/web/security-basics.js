(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', s0 = 'd-small d-text';
  // One stepper frame: the page that asks, what the browser sends, what the server answers.
  const fr = (from, fk, sent, sk, srv, vk, a1 = true, a2 = true) => `${T(106, 22, 'the page that asks', 'd-dim d-mid')}${T(360, 22, 'what the browser sends', 'd-dim d-mid')}${T(614, 22, 'the hall server', 'd-dim d-mid')}
    ${B(12, 36, 188, 108, fk, ...from)}${B(232, 36, 256, 108, sk, ...sent)}${B(520, 36, 188, 108, vk, ...srv)}${a1 ? A('M200 90 H226') : ''}${a2 ? A('M488 90 H514') : ''}`;

  registerGuide('security-basics', {
    schema: 2,
    id: 'security-basics', track: 'web', order: 18, level: 'Easy',
    title: 'Web security basics: HTTPS, XSS, CSRF and never trusting the client',
    concepts: ['security', 'https', 'xss', 'csrf'],
    verified: '2026-12-24',
    goal: 'A parish hall lets neighbours book a room on a web page. Under the calendar, everybody can leave a public comment. Joyce has booked Saturday from 14:00 to 17:00, which costs £36. By the end of this guide you will know how somebody could cheat this small site and how to stop it.',
    question: ['Web security basics: HTTPS, XSS, CSRF and never trusting the client.'],
    ask: [
      'Why can a server **never trust** what the browser sends?',
      'What does **HTTPS** protect, and what does it not protect?',
      'How do **XSS** and **CSRF** differ, and how do you stop each?',
      'What do the cookie settings `HttpOnly`, `Secure` and `SameSite` do, and what do they **not** do?'
    ],
    plain: 'My site takes bookings and shows comments from strangers. How do I make sure that nobody can change a price, read a password, or make something happen in another person\'s name?',
    expects: [
      'That you treat everything from the browser as **input that may be false**, and check it on the server.',
      'That you check not only **who** is asking but also whether the thing is **theirs**.',
      'That you show text from users as **text**, and know that a Content Security Policy is only a second wall.',
      'That you know how **CSRF** works and name two defences, not only one cookie setting.',
      'That you are **exact** about words: origin is not the same as site, and `HttpOnly` does not stop XSS.'
    ],
    words: [
      ['Client', 'The side that asks: the browser, or any other program. It runs on a computer that you do not control.'],
      ['Server', 'Your own computer that answers, and the only place where your rules really hold.'],
      ['Authentication', 'Finding out who is asking, for example with a password.'],
      ['Authorisation', 'Deciding whether this person may do this thing.'],
      ['HTTPS', 'HTTP inside an encrypted connection (TLS).'],
      ['Origin', 'Scheme, host and port together, such as `https://hall.example`.'],
      ['Site', 'Roughly the domain that somebody registered, such as `hall.example`, with all its subdomains.'],
      ['XSS', 'Cross-site scripting: somebody else\'s code runs inside your page.'],
      ['CSRF', 'Cross-site request forgery: another website makes your browser send a request that you did not want.'],
      ['Output encoding', 'Writing special characters such as `<` in a form that is shown and not obeyed.'],
      ['Sanitising', 'Removing the dangerous parts from a piece of HTML, and keeping the harmless parts.'],
      ['CSP', 'Content Security Policy: a header that tells the browser which code it may run.'],
      ['Session cookie', 'A small value that the browser sends back, so that the server knows you.'],
      ['Hash', 'A fixed-length fingerprint of a value. From the hash you cannot work back to the value directly.']
    ],
    prereqs: [['html-forms', 'how a form sends a request, GET and POST'], ['js-basics', 'variables, functions and conditions'], ['dom-events', 'reading and changing the page']],
    analogy: {
      title: 'the caretaker of the hall',
      paras: [
        'Before the website, people pushed a booking slip through the caretaker\'s door. The caretaker did not believe the slip. If it said "3 hours, £1", he looked at the price list. If somebody wanted to cancel a booking, he asked whose it was.',
        'On a website the slip is a **request**, and the caretaker is your **server**. The noticeboard is the comment list: a card must never give orders to its readers, and in **XSS** it does. A stranger who gets your signature under a slip that you never read is **CSRF**.'
      ]
    },
    figures: [
      {
        id: 'doors', viewBox: '0 0 720 262', title: 'Two ways to the server',
        desc: 'At the top, the booking page in a browser shows 3 hours for 36 pounds and sends hours 3. At the bottom, a changed page or a command line program sends hours 3 and price 1. Both arrive at the server. The server reads only the hours, multiplies 3 by its own price of 12 pounds, and stores 36 pounds.',
        caption: 'The server never reads `price`. It looks the price up and **calculates the total itself**: 3 hours × £12 = £36.',
        svg: `${B(12, 24, 230, 66, 'f-blue', ['the booking page', 'd-bold'], ['shows 3 h, £36', s0])}${B(12, 168, 230, 66, 'f-orange', ['a changed page, or curl', 'd-bold'], ['can send anything', s0])}
          ${A('M242 57 L420 108', '-good')}${A('M242 201 L420 152', '-bad')}${T(320, 52, 'hours=3', M)}${T(320, 214, 'hours=3&amp;price=1', M + ' d-bad')}
          ${B(426, 90, 160, 80, 'f-yellow', ['the server', 'd-bold'], ['price list: £12', s0], ['3 × 12 = 36', M])}${A('M586 130 H610', '-good')}${B(616, 96, 92, 68, 'f-green', ['booking', s0], ['41: £36', s0])}`
      },
      {
        id: 'https', viewBox: '0 0 720 250', title: 'What HTTPS covers',
        desc: 'On the left Joyce\'s phone, on the right the hall server, and between them an encrypted connection. Somebody on the same wifi can see that the phone talks to hall.example and how much data travels, but cannot read or change it. The two ends are not covered: on the phone a script in the page sees everything, and on the server a mistake in the code stays a mistake.',
        caption: 'HTTPS protects the **way** between the two ends. It says nothing about what happens at the ends.',
        svg: `${B(12, 40, 170, 90, 'f-red', ['Joyce\'s phone', 'd-bold'], ['not covered:', s0], ['code in the page', s0])}${B(538, 40, 170, 90, 'f-red', ['hall server', 'd-bold'], ['not covered:', s0], ['mistakes in code', s0])}
          ${B(218, 62, 284, 46, 'f-green', ['encrypted: cannot be read or changed', s0])}${A('M182 85 H212', '-good')}${A('M502 85 H532', '-good')}
          ${B(196, 168, 328, 64, 'f-grey', ['somebody on the same wifi sees:', 'd-bold'], ['"talks to hall.example", and how much', s0])}${L('M360 108 V168', ' d-dash')}`
      },
      {
        id: 'origin', viewBox: '0 0 720 266', title: 'Same origin, same site',
        desc: 'Four addresses compared with https://hall.example/calendar. https://hall.example/admin is the same origin and the same site. https://photos.hall.example is another origin but the same site. http://hall.example is another origin, and Chrome also counts it as another site. https://prizes.example is another origin and another site.',
        caption: '**Origin** is strict: scheme, host and port. **Site** is wide: all subdomains of `hall.example` belong to it.',
        svg: `${T(12, 24, 'compared with https://hall.example/calendar', 'd-title')}${T(410, 56, 'same origin?', 'd-dim d-mid')}${T(580, 56, 'same site?', 'd-dim d-mid')}${[
          ['https://hall.example/admin', 'yes', 'yes'], ['https://photos.hall.example', 'no', 'yes'], ['http://hall.example', 'no', 'no, in Chrome'], ['https://prizes.example', 'no', 'no']
        ].map(([u, a, b], i) => { const y = 68 + i * 48; return `${B(12, y, 318, 38, 'f-grey', [u, M])}${B(344, y, 132, 38, a === 'yes' ? 'f-green' : 'f-red', [a, s0])}${B(494, y, 172, 38, b === 'yes' ? 'f-green' : 'f-red', [b, s0])}`; }).join('')}`
      },
      {
        id: 'xss', viewBox: '0 0 720 300', title: 'Three ways a text becomes code',
        desc: 'Three rows. Stored: the text is saved as a comment in the database, and every visitor of the calendar receives it. Reflected: the text is inside a link to the search page, and the server writes it back into the answer for whoever clicks. DOM-based: the text is inside the address after the hash sign, and a script of the page itself reads it and writes it into the page. The server never sees it.',
        caption: 'The difference is **where the text waits** and **who puts it into the page**. The cure is the same: it must stay text.',
        svg: `${[
          ['stored', 'a comment form', 'the database', 'server builds the page', 'every visitor'],
          ['reflected', 'a link: ?q=…', 'nowhere', 'server builds the page', 'who clicks it'],
          ['DOM-based', 'a link: #…', 'nowhere', 'a script in the page', 'who clicks it']
        ].map(([n, from, wait, who, hit], i) => { const y = 56 + i * 80; return `${T(12, y + 30, n, 'd-bold')}${B(110, y, 138, 50, 'f-orange', [from, s0])}${A(`M248 ${y + 25} H270`, '-bad')}${B(276, y, 108, 50, i ? 'f-none' : 'f-yellow', [wait, s0])}${A(`M384 ${y + 25} H406`, '-bad')}${B(412, y, 172, 50, i === 2 ? 'f-purple' : 'f-blue', [who, s0])}${A(`M584 ${y + 25} H606`, '-bad')}${B(612, y, 96, 50, 'f-red', [hit, S])}`; }).join('')}
          ${T(179, 30, 'comes in', 'd-dim d-mid')}${T(330, 30, 'waits in', 'd-dim d-mid')}${T(498, 30, 'put into the page by', 'd-dim d-mid')}${T(660, 30, 'hits', 'd-dim d-mid')}`
      },
      {
        id: 'cookie', viewBox: '0 0 720 300', title: 'What each cookie setting does, and does not',
        desc: 'A table of four settings. HttpOnly: scripts cannot read the cookie, but injected code can still send requests with it. Secure: the cookie travels only over HTTPS, but scripts can still read it unless HttpOnly is set. SameSite=Lax: left out of most requests from other sites, but sent from subdomains of the same site. The __Host- prefix: only this host can set the cookie, without Domain and with Path=/, but it does not hide the cookie or limit cross-site requests.',
        caption: 'Each setting closes **one** door. Use all four together, and still check on the server.',
        svg: `${T(246, 24, 'it does', 'd-dim d-mid')}${T(548, 24, 'it does NOT', 'd-dim d-mid')}${[
          ['HttpOnly', 'hides it from scripts', 'stop a script from acting as you'],
          ['Secure', 'sends it over HTTPS only', 'hide it from scripts'],
          ['SameSite=Lax', 'holds it back from other sites', 'hold it back from subdomains'],
          ['__Host-', 'ties it to exactly this host', 'add HttpOnly or SameSite']
        ].map(([n, a, b], i) => { const y = 40 + i * 64; return `${T(12, y + 30, n, 'd-mono d-bold')}${B(132, y, 228, 50, 'f-green', [a, s0])}${B(372, y, 336, 50, 'f-red', [b, s0])}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'csrf', viewBox: '0 0 720 160', title: 'Who may cancel booking 41?',
      desc: 'Seven frames. Joyce signs in and receives a session cookie. She opens another website, prizes.example. That page sends a hidden form to the hall, but the browser leaves the cookie out because of SameSite=Lax. With a weaker cookie the request arrives with the cookie, and the server refuses it because of its origin. A page on a subdomain sends the cookie too and is refused for the same reason. Joyce cancels herself and all checks pass. A script that was injected into the hall page passes all checks as well.',
      svg: `<g class="step-frame" data-caption="Step 1: Joyce signs in on hall.example. The answer sets a session cookie, and the server remembers that this session belongs to Joyce.">${fr([['hall.example', 'd-bold'], ['Joyce signs in', s0]], 'f-blue', [['her email and password', s0], ['answer: Set-Cookie', M]], 'f-grey', [['new session', s0], ['user: joyce', M], ['token: f3a9', M]], 'f-green')}</g>
        <g class="step-frame" data-caption="Step 2: still signed in, she clicks a link to prizes.example in another tab. The cookie stays in the browser. Nothing has happened yet.">${fr([['prizes.example', 'd-bold'], ['"You have won!"', s0]], 'f-orange', [['nothing to the hall yet', s0]], 'f-none', [['booking 41', s0], ['Joyce, Saturday', s0]], 'f-green', false, false)}</g>
        <g class="step-frame" data-caption="Step 3: that page sends a hidden form to hall.example/cancel. It is a POST from another site, so with SameSite=Lax the browser leaves the cookie out. The server does not know who is asking: 401.">${fr([['prizes.example', 'd-bold'], ['hidden form:', s0], ['cancel 41', s0]], 'f-orange', [['no cookie (Lax)', 'd-bad'], ['Origin: https://prizes.example', M]], 'f-yellow', [['401', 'd-bold'], ['not signed in', s0]], 'f-green')}</g>
        <g class="step-frame" data-caption="Step 4: suppose the cookie had SameSite=None. Now it travels with the forged request. The server still refuses, because the Origin header names the wrong origin, and no page can fake this header in a visitor's browser.">${fr([['prizes.example', 'd-bold'], ['the same form', s0]], 'f-orange', [['cookie sent (None)', s0], ['Origin: https://prizes.example', M], ['no token', s0]], 'f-red', [['403', 'd-bold'], ['wrong origin', s0]], 'f-green')}</g>
        <g class="step-frame" data-caption="Step 5: an old photo gallery on photos.hall.example has been taken over. It is the same site, so even SameSite=Strict sends the cookie. The origin is different, so the server refuses.">${fr([['photos.hall.example', 'd-bold'], ['same site,', s0], ['other origin', s0]], 'f-orange', [['cookie sent (same site)', s0], ['Origin:', M], ['https://photos.hall.example', M], ['no token', s0]], 'f-red', [['403', 'd-bold'], ['wrong origin', s0]], 'f-green')}</g>
        <g class="step-frame" data-caption="Step 6: Joyce cancels booking 41 herself, on the hall page. Cookie, origin and token are right, and the booking is hers. The server cancels it.">${fr([['hall.example', 'd-bold'], ['Joyce presses', s0], ['"Cancel"', s0]], 'f-blue', [['cookie sent', s0], ['Origin: https://hall.example', M], ['token: f3a9', M]], 'f-green', [['200', 'd-bold'], ['41 is hers:', s0], ['cancelled', s0]], 'f-green')}</g>
        <g class="step-frame" data-caption="Step 7: now a comment has injected a script into the hall page itself (XSS). It runs on the right origin, can read the token, and the browser adds the cookie. Every CSRF check passes.">${fr([['hall.example', 'd-bold'], ['injected script', 'd-bad']], 'f-red', [['cookie sent', s0], ['Origin: https://hall.example', M], ['token: f3a9', M]], 'f-red', [['200', 'd-bold'], ['cancelled, and', s0], ['nobody wanted it', s0]], 'f-red')}</g>`
    }],
    bigPicture: [
      'Three questions lie behind this guide. **Is this true?** The server must not believe the browser. **Is this text, or is it code?** A comment must never be run. **Did this person really mean it?** A request may be sent by another website.',
      'The frames follow one request, "cancel booking 41". Read them for the idea.',
      { stepper: 'csrf' },
      'The last frame shows that one hole can open the others. So security uses **several walls**, one behind the other. This is called *defence in depth*.'
    ],
    stepsIntro: ['The site is `https://hall.example`. The hall costs £12 per hour. Joyce has booking 41, Saturday from 14:00 to 17:00, so 3 hours and £36. Her neighbour Dev has booking 42. Everybody can read the comments under the calendar. Signed-in users can write one, with their name and an optional link to their own website.'],
    steps: [
      {
        title: 'never trust what comes from the browser',
        body: [
          'You write the page, but it runs on **somebody else\'s computer**. The person there can open the developer tools, change the HTML, delete `required`, edit a hidden field, or switch off your script. They can also skip your page completely and send a request with a program such as `curl`.',
          'So everything that arrives at the server is only a **claim**: the text in a field, a hidden field, a cookie, a header, the number in the address. A disabled button or a hidden menu entry helps honest users and protects nothing.',
          { figure: 'doors' },
          'The booking form needs the number of hours. It does not need the price, because the server knows the price list. If the form sends `price` anyway and the server saves it, Dev can book the hall for £1.',
          'The same is true for every check. Is the number of hours a whole number from 1 to 8? Is the date in the future? Is the room free? Check it in the browser too, for a fast message. The check that **counts** runs on the server.'
        ]
      },
      {
        title: 'check who is asking, and whether it is theirs',
        body: [
          'Two different questions are often mixed up. **Authentication** asks: who are you? Joyce answers it with her email and password, and then her browser sends the session cookie. **Authorisation** asks: may *you* do *this*?',
          'Dev is signed in too. His page shows a button "Cancel" for booking 42, and the request behind it contains the number 42. Nothing stops him from changing it to 41. If the server only checks that somebody is signed in, Joyce loses her Saturday.',
          'So the server looks up booking 41 and compares its owner with the user of the session. It takes the user from the **session**, never from a field in the request. A field called `user=joyce` is again only a claim.',
          { table: { title: 'What the server asks before it cancels', head: ['Question', 'If the answer is no'], rows: [['Is somebody signed in?', '401, sign in first'], ['Did the request come from our own page?', '403, refused'], ['Is booking 41 owned by this user?', '404, there is no such booking for you']] } },
          'Why 404 in the last row? A 403 would tell Dev that booking 41 exists. Both are acceptable, as long as nothing happens. This common mistake is called *insecure direct object reference*: the server trusted a number.'
        ]
      },
      {
        title: 'use HTTPS everywhere, and know where it ends',
        body: [
          'With plain HTTP, everybody on the way, such as another guest on the same wifi, can read the request and change the answer. HTTPS puts HTTP inside an encrypted connection called TLS. It gives you three things. Nobody can **read** the content, nobody can **change** it without being noticed, and the certificate shows that you really talk to **the server of this name**.',
          { figure: 'https' },
          'It does not hide which server you connect to, and it does not make a site good. A fraudster can have a certificate for his own domain.',
          'Somebody may still type `hall.example` without `https`. The server redirects, but that first request travels unprotected. The header `Strict-Transport-Security`, called HSTS, tells the browser: for the next year, use only HTTPS for this host. From then on the browser changes the address by itself, before anything is sent. The very first visit is only covered if the domain is on the browser\'s built-in *preload* list.'
        ]
      },
      {
        title: 'know what an origin is, and what a site is',
        body: [
          'The browser keeps websites apart. The most important wall is the **same-origin policy**. An *origin* is scheme, host and port together. Two addresses have the same origin only if all three are equal.',
          { figure: 'origin' },
          'In short, a script from one origin may not **read** the pages and answers of another.',
          'But the rule does not stop everything. Another origin may still **send** things to you: a link, a submitted form, an image whose address is your server. The browser sends the request. It only keeps the answer away from the other page. For CSRF, sending is already enough. The headers called CORS let a server allow reading.',
          'A **site** is wider than an origin. `hall.example`, `photos.hall.example` and `calendar.hall.example` are one site, and the port does not count. Chrome also counts the scheme, so `http://hall.example` is another site. The word matters, because a cookie setting that you will meet soon speaks about sites, not origins.'
        ]
      },
      {
        title: 'keep other people\'s text as text',
        body: [
          'A comment comes from a stranger. Suppose somebody writes this: `<img src=x onerror="alert(1)">`. If your page puts it into `innerHTML`, the browser builds a picture element. The picture `x` does not exist, so the code in `onerror` runs. Here it only shows a box. A real attacker would send requests as the visitor, or change the page to ask for a password.',
          'This is **cross-site scripting**, XSS. You met the hole in the DOM guide, in a list for a seed swap. There are three kinds.',
          { figure: 'xss' },
          'In the browser, the cure is to use the tools that treat a string as text: `textContent` and `append`. Then `<img …>` appears on the screen exactly as it was typed, which is what a comment should do. On the server, use a template system that **encodes output**: it writes `<` as `&lt;`, so the browser shows the character instead of starting a tag. Good template systems do this by default. Do not switch it off.',
          'Encoding depends on the place where the text lands.',
          { table: { title: 'Where does the text land?', head: ['Place', 'What to do'], rows: [['Between two tags', 'Let the template encode it, or use `textContent`'], ['In an attribute', 'Encode it **and** put quotes around the value'], ['In `href` or `src`', 'Also allow only `http:` and `https:`, because `javascript:alert(1)` is a valid address that runs code'], ['Inside `<script>` or `onclick`', 'Do not put user text there at all']] } },
          'Sometimes people want bold words or lists in a comment. Then you must keep some HTML, and encoding is not possible. Use a maintained **sanitiser** such as DOMPurify, which removes scripts and handlers and keeps the harmless tags. Do not write one with regular expressions: HTML has too many special cases. Browsers are getting a built-in method, `setHTML()`, but Safari does not have it yet.',
          { h3: 'A second wall: Content Security Policy' },
          'One day somebody will forget `textContent` in one place. A **Content Security Policy** limits the damage. It is a response header. With `default-src \'self\'`, the browser runs only script files from your own origin. Code written inside the HTML, such as `onerror` or a `javascript:` link, is blocked.',
          'It is not the first wall. Injected HTML can still show a false message or a false form, and a policy with `\'unsafe-inline\'` blocks almost nothing. If a page needs an inline script, give it a **nonce**: a random value, new for every answer, that stands both in the header and on your own script tag. Try a new policy first as `Content-Security-Policy-Report-Only`.'
        ]
      },
      {
        title: 'stop other sites from using the login',
        body: [
          'The browser chooses cookies by the **destination** of a request, not by who asked for it. So without further rules, a form on `prizes.example` that points to the hall could be sent with Joyce\'s cookie, and the server would see her. This is **cross-site request forgery**, CSRF. The attacker cannot read the answer and does not need to. The booking is already cancelled.',
          'The first rule is easy: a **GET request must not change anything**. Otherwise a plain link or an image address is enough.',
          'Then the cookie attribute `SameSite`, which decides what happens when another **site** starts the request.',
          { table: { title: 'SameSite: when another site starts the request', head: ['Value', 'Link to your page', 'Form POST or script request'], rows: [['`Strict`', 'no cookie', 'no cookie'], ['`Lax`', 'cookie sent', 'no cookie'], ['`None` (needs `Secure`)', 'cookie sent', 'cookie sent']] } },
          '**Write the attribute yourself**, because the defaults differ. Chrome and Edge treat a cookie without it as `Lax`, although they still send it on a cross-site POST during the first two minutes. Firefox and Safari do not apply `Lax` by default.',
          '`SameSite` is not enough on its own, as frame 5 showed: a subdomain is the same site. So add a check of your own. Two are common. You can compare the **`Origin` header** with `https://hall.example`. The browser adds it to POST requests, and a web page cannot forge it. Refuse the request if it is missing or different. Or you can use a **CSRF token**: a random value that belongs to the session, which the server writes into its own forms as a hidden field. Another origin cannot read your page, so it cannot know the value.',
          { h3: 'The settings of the session cookie' },
          { figure: 'cookie' },
          'The `__Host-` prefix is part of the cookie\'s **name**. A browser accepts such a cookie only with `Secure`, with `Path=/` and without `Domain`. So the hacked gallery on `photos.hall.example` cannot plant a cookie of this name for the main site.',
          { callout: { kind: 'warn', paras: ['`HttpOnly` does not stop XSS. The injected script cannot copy the cookie, but it can send requests from the page, and the browser adds the cookie to them. And no CSRF defence survives XSS, as the last frame showed.'] } }
        ]
      },
      {
        title: 'look after passwords, secrets and other people\'s code',
        body: [
          '**Passwords** are never stored as they are, and they are not encrypted either, because what is encrypted can be decrypted. The server stores a **hash** made with a method that is *slow on purpose*, such as Argon2id, scrypt or bcrypt, with a random **salt** for each password. If somebody steals the database, every guess costs time and memory. Also limit how often somebody may try to sign in. With **passkeys** there is no password: your device proves who you are with a key that the site never sees.',
          '**Secrets** do not belong in the browser. The hall sends confirmation emails through a service with a secret key. If that key is in your JavaScript, every visitor can read it, however well it is hidden. Build tools do not protect you: a variable whose name starts with `VITE_` is copied into the bundle. Keep the key on the server and let the page ask your server to send the email. If a key was ever published, **replace it**. Deleting the line is not enough.',
          '**Dependencies** run with all your rights: the calendar library can read every field. Use few libraries. Commit the lockfile and install with `npm ci`, so that you get the same versions everywhere. Run `npm audit` and install updates. If a script comes from another server, add the `integrity` and `crossorigin` attributes, so that a changed file is not run.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Before the site goes live' },
      { ordered: ['Send `price=1` without the page. Is the price still £36?', 'Sign in as Dev and cancel 41. Is it refused?', 'Post the `alert(1)` picture. Do you see text?', 'Send the cancel form from another origin. Is it refused?', 'Search the built JavaScript for your keys.'] }
    ],
    staffIntro: 'A staff-level answer goes beyond single holes. It asks how the team avoids making them again.',
    staffPoints: [
      { title: 'Make the safe way the easy way', body: [
        'A rule that everybody must remember will be forgotten. So let the template encode by default, and add a lint rule that reports `innerHTML`.',
        { callout: { kind: 'staff', paras: ['I would rather have one function, `bookingFor(user, id)`, than twenty routes that each remember to compare the owner.'] } }
      ] },
      { title: 'Start from what could go wrong', body: [
        'Before building, ask: what is worth protecting, who could want it, and where does foreign data come in? For the hall: names, bookings and the email key.',
        'This is called *threat modelling*. One page is enough, and it often shows data that you need not keep at all.'
      ] },
      { title: 'Introduce headers in two steps', body: [
        'A strict policy can break a working site. Send it first in report-only mode, read the reports, repair the pages, and only then enforce it. With HSTS, start with a short time and raise it, because a browser remembers it and you cannot take it back quickly. Add `includeSubDomains` only when every subdomain really has HTTPS.',
        { callout: { kind: 'version', paras: ['`Trusted Types` is a browser feature that goes with CSP. It makes the browser refuse plain strings in dangerous places such as `innerHTML`, so a forgotten spot fails loudly in testing. Check current browser support before you rely on it.'] } }
      ] },
      { title: 'Expect that something will get through', body: [
        'Write down which key is replaced, how all sessions are ended and who informs users. Log sign-ins and refused requests, without passwords or cookie values.',
        'Limit the damage in advance: the email key can only send email, and a session ends after some time.'
      ] }
    ],
    walks: [
      { label: 'comments.js: show a comment as text', lang: 'js',
        code: `// comments.js: shows the public comments below the calendar
const list = document.querySelector('#comments');

function safeLink(raw) {
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null; // not a web address at all
  }
}

function showComment({ name, text, website }) {
  const item = document.createElement('li');
  const who = document.createElement('b');
  who.textContent = name;
  const words = document.createElement('p');
  words.textContent = text;
  item.append(who, words);

  const href = safeLink(website);
  if (href) {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = 'website';
    item.append(link);
  }
  list.append(item);
}

showComment({ name: 'Dev', text: '<img src=x onerror="alert(1)">', website: 'javascript:alert(1)' });`,
        notes: [
          'Name and text go through `textContent`, so no tag is ever built from them.',
          '`textContent` alone does not protect a link. An address needs its own check.',
          '`new URL` reads the address as the browser does, so odd capitals do not fool it. An **allowlist** of two protocols is safer than forbidden words.',
          'The last line is a test with two bad values. The result is a list entry that shows the tag as text, and no link. No box appears.'
        ] },
      { label: 'the answer: headers that protect', lang: 'http',
        code: `HTTP/2 200
content-type: text/html; charset=utf-8
strict-transport-security: max-age=31536000
content-security-policy: default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'
x-content-type-options: nosniff
set-cookie: __Host-session=k7Qm2xR9; Path=/; Secure; HttpOnly; SameSite=Lax`,
        notes: [
          'The answer after signing in. `max-age` is one year in seconds.',
          '`default-src \'self\'` is the basic rule. `form-action` says where forms may be sent, and `frame-ancestors \'none\'` forbids other pages to show yours inside a frame. These two are not covered by `default-src`.',
          '`nosniff` tells the browser to believe the `content-type` and not to guess, so that an uploaded text file is not run as a script.',
          'The real session value is long and random. It is shortened here.'
        ] },
      { label: 'rules.js: the server decides', lang: 'js',
        code: `// rules.js: runs on the server. The browser cannot change anything here
const PRICE_PER_HOUR = 12;
const bookings = new Map([
  [41, { owner: 'joyce', hours: 3 }],
  [42, { owner: 'dev', hours: 2 }]
]);

function quote(body) {
  const hours = Number(body.hours);
  if (!Number.isInteger(hours) || hours < 1 || hours > 8) return null;
  return hours * PRICE_PER_HOUR; // body.price is never read
}

function cancel(request, session) {
  if (!session) return 401;                                               // who are you?
  if (request.headers.origin !== 'https://hall.example') return 403;      // from our page?
  if (request.body.token !== session.token) return 403;                   // from our form?
  const id = Number(request.body.id);
  if (bookings.get(id)?.owner !== session.user) return 404;               // is it yours?
  bookings.delete(id);
  return 200;
}

console.log(quote({ hours: '3', price: '1' }));
const joyce = { user: 'joyce', token: 'f3a9' }, dev = { user: 'dev', token: '8c1d' };
const post = (origin, token, id) => ({ headers: { origin }, body: { token, id } });
console.log(cancel(post('https://hall.example', '8c1d', '41'), dev));
console.log(cancel(post('https://prizes.example', undefined, '41'), joyce));
console.log(cancel(post('https://hall.example', 'f3a9', '41'), joyce));
// 36, 404, 403, 200`,
        notes: [
          'Run it with `node rules.js`.',
          '`quote` returns 36 although the request says `price: 1`.',
          'The order matters: first who, then from where, then whose. Dev has a valid session, the right origin and his own token, and still gets 404.',
          '`session` comes from a lookup of the cookie value on the server, never from the request body.'
        ] },
      { label: 'password.js: store a hash, not the password', lang: 'js',
        code: `// password.js: runs on the server, with Node
const { scryptSync, randomBytes, timingSafeEqual } = require('node:crypto');
const cost = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };

function hashPassword(password) {
  const salt = randomBytes(16); // new for every password
  const hash = scryptSync(password, salt, 32, cost);
  return salt.toString('hex') + ':' + hash.toString('hex');
}

function checkPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const again = scryptSync(password, Buffer.from(salt, 'hex'), 32, cost);
  return timingSafeEqual(again, Buffer.from(hash, 'hex'));
}

const stored = hashPassword('blue kettle on the windowsill');
console.log(checkPassword('blue kettle on the windowsill', stored));
console.log(checkPassword('blue kettle', stored));
console.log(hashPassword('same') === hashPassword('same'));
// true, false, false`,
        notes: [
          'OWASP\'s minimum settings for scrypt: about 128 MiB of memory per hash. Argon2id is the first choice where you have it. A real server uses the asynchronous `scrypt`.',
          'The salt is not secret. It makes equal passwords look different, as the third line shows.',
          '`checkPassword` hashes the new attempt in the same way and compares. `timingSafeEqual` takes the same time wherever the two differ.',
        ] }
    ],
    demos: [
      {
        title: 'Text or code?',
        intro: 'Choose a comment or write your own. Nothing is run here: the demo only asks the browser what it **would** build.',
        markup: `<div class="demo-controls"><label>Example <select class="sx-pick"><option value="0">a friendly comment</option><option value="1">bold words</option><option value="2" selected>a picture with onerror</option><option value="3">a script tag</option><option value="4">a javascript: link</option></select></label></div>
          <p><label>Comment <textarea class="sx-in" rows="2"></textarea></label></p>
          <div class="demo-stage"><p><b>With textContent the visitor sees:</b></p><p class="sx-text"></p><p><b>With innerHTML the browser would build:</b></p><ul class="sx-list"></ul><p><b>An encoding template writes:</b> <code class="sx-enc"></code></p></div><p class="demo-readout sx-read" aria-live="polite"></p>`,
        css: '.sx-in{width:100%;box-sizing:border-box;font-family:monospace}.sx-text{border:1px dashed #64748b;border-radius:6px;padding:8px;white-space:pre-wrap;overflow-wrap:anywhere}.sx-enc{overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.sx-in');
          const examples = ['Thank you, the hall was warm and clean.', 'Please <b>bring your own cups</b>.', '<img src=x onerror="alert(1)">', '<script>alert(1)<\/script>', '<a href="javascript:alert(1)">my page</a>'];
          function draw() {
            const value = box.value;
            G.put($('.sx-text'), value);
            const doc = new DOMParser().parseFromString('<body>' + value, 'text/html');
            const found = [...doc.body.querySelectorAll('*')];
            let now = false, click = false, script = false;
            G.clear($('.sx-list'));
            for (const el of found) {
              const notes = [];
              for (const a of el.attributes) {
                if (a.name.startsWith('on')) { notes.push(a.name + ' holds code that the browser can run'); now = true; }
                if ((a.name === 'href' || a.name === 'src') && a.value.trim().toLowerCase().startsWith('javascript:')) { notes.push(a.name + ' holds code that runs when the link is used'); click = true; }
              }
              if (el.localName === 'script') { notes.push('innerHTML does not run a script added this way, but other ways of writing HTML do'); script = true; }
              $('.sx-list').append(G.el('li', {}, '<' + el.localName + '> element' + (notes.length ? ': ' + notes.join('; ') : '')));
            }
            if (!found.length) $('.sx-list').append(G.el('li', {}, 'only text, no element'));
            G.put($('.sx-enc'), value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
            G.put($('.sx-read'), now ? 'Dangerous with innerHTML: an event handler came in with the text.' : click ? 'Dangerous with innerHTML: a link that runs code.' : script ? 'A script tag. Do not rely on innerHTML ignoring it.' : found.length ? 'With innerHTML the comment changes how your page looks, though nothing here runs code.' : 'Plain words. All three ways show the same.');
          }
          $('.sx-pick').addEventListener('change', () => { box.value = examples[Number($('.sx-pick').value)]; draw(); });
          box.addEventListener('input', draw); box.value = examples[2]; draw();
        },
        read: 'The list comes from `DOMParser`, which reads HTML into a separate document where nothing runs and no picture is loaded. The readout only looks for `on…` attributes, `javascript:` addresses and script tags. It is **not** a sanitiser, and it can miss things.'
      },
      {
        title: 'Would the server cancel booking 41?',
        intro: 'Choose who sends the request, how the cookie is set and which checks the server makes. Joyce is signed in.',
        markup: `<div class="demo-controls"><label>Sent by <select class="cs-who"><option value="joyce">Joyce, on the hall page</option><option value="prizes" selected>a hidden form on prizes.example</option><option value="link">a link on prizes.example</option><option value="photos">a form on photos.hall.example</option><option value="xss">a script injected into the hall page</option><option value="dev">Dev, signed in as himself, by hand</option></select></label>
          <label>Session cookie <select class="cs-ss"><option value="strict">SameSite=Strict</option><option value="lax" selected>SameSite=Lax</option><option value="none">SameSite=None; Secure</option><option value="chrome">no SameSite, Chrome, older than 2 minutes</option><option value="other">no SameSite, Firefox or Safari</option></select></label></div>
          <div class="demo-controls"><label><input type="checkbox" class="cs-origin" checked> check Origin</label><label><input type="checkbox" class="cs-token" checked> check token</label><label><input type="checkbox" class="cs-owner" checked> check owner</label><label><input type="checkbox" class="cs-get"> GET cancels too (a mistake)</label></div>
          <div class="demo-stage"><p>Method: <b class="cs-method"></b></p><p>Cookie: <b class="cs-cookie"></b></p><p>Origin header: <b class="cs-from"></b></p><p>Server answer: <b class="cs-code"></b></p></div><p class="demo-readout cs-read" aria-live="polite"></p>`,
        css: '.cs-code{font-size:1.2em}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const who = $('.cs-who').value, ss = $('.cs-ss').value, link = who === 'link';
            const sameSite = who === 'joyce' || who === 'photos' || who === 'xss';
            const sent = who === 'dev' || sameSite || ss === 'none' || ss === 'other' || (link && ss !== 'strict');
            const origin = link ? 'none on a link' : who === 'prizes' ? 'prizes.example' : who === 'photos' ? 'photos.hall.example' : 'hall.example';
            const token = who === 'joyce' || who === 'xss' || who === 'dev';
            G.put($('.cs-method'), link ? 'GET' : 'POST');
            G.put($('.cs-cookie'), who === 'dev' ? 'sent, Dev\'s own' : sent ? 'sent, Joyce\'s' : 'left out by the browser');
            G.put($('.cs-from'), origin + (who === 'dev' ? ' (he can type anything)' : ''));
            let code, why;
            if (link && !$('.cs-get').checked) { code = '405'; why = 'This address only accepts POST, so a link changes nothing.'; }
            else if (!sent) { code = '401'; why = 'Without the cookie the server does not know who is asking.'; }
            else if (!link && $('.cs-origin').checked && origin !== 'hall.example') { code = '403'; why = 'The request did not come from our own origin.'; }
            else if (!link && $('.cs-token').checked && !token) { code = '403'; why = 'The token is missing. Another origin cannot read it.'; }
            else if ($('.cs-owner').checked && who === 'dev') { code = '404'; why = 'Booking 41 is not Dev\'s.'; }
            else { code = '200'; why = 'Booking 41 is cancelled. ' + (who === 'joyce' ? 'This is what Joyce wanted.' : who === 'xss' ? 'Nobody wanted it: injected code passes every CSRF check.' : link ? 'A mere link did it, and the checks for POST never ran.' : 'Nobody who owns it wanted this.'); }
            G.put($('.cs-code'), code); G.put($('.cs-read'), why);
          }
          root.addEventListener('change', draw); draw();
        },
        read: 'This is a model of the rules in `rules.js`, not a real network. The server checks in this order: cookie, Origin, token, owner. In the model, as in many real programs, the Origin and token checks are written for POST only. Try the link with `Lax` and the GET mistake: it succeeds. A fresh cookie without `SameSite` in Chrome would behave like the Firefox line for a POST.'
      }
    ],
    mistakes: [
      { wrong: 'The button is hidden for other users, so they cannot cancel.', right: 'Anybody can send the request without the button. The server must check the owner.' },
      { wrong: 'The user is signed in, so the request is fine.', right: 'Signing in says who they are, not that booking 41 is theirs.' },
      { wrong: 'We use HTTPS, so the site is secure.', right: 'HTTPS protects the way. Mistakes at the two ends remain.' },
      { wrong: 'I remove the word "script" from comments, and XSS is solved.', right: 'Code can come in many ways, such as `onerror`. Show text as text, or use a real sanitiser.' },
      { wrong: 'The cookie is `HttpOnly`, so XSS is no problem.', right: 'The script cannot read the cookie, but it can act with it from the page.' },
      { wrong: '`SameSite=Lax` is the default, so CSRF is handled.', right: 'Not in every browser, and subdomains count as the same site. Set the attribute and check the origin or a token.' },
      { wrong: 'The API key is in an environment variable, so it is secret.', right: 'If the build copies it into the browser bundle, everybody can read it. Keep it on the server.' }
    ],
    say: [
      'I start from the rule that the client is not trusted. Anybody can send any request, so the server validates every value, takes prices from its own data, and checks on every request both who the user is and whether the object belongs to them.',
      'HTTPS everywhere, with HSTS. It protects data on the way and proves the name of the server, but it does nothing against bugs in my own code.',
      'Against XSS I keep user text as text: textContent, and templates that encode. I check link protocols, sanitise if I really need HTML, and add a Content Security Policy as a second wall.',
      'Against CSRF I never change data on GET, I set SameSite on the session cookie, which is also HttpOnly and Secure, and I check the Origin header or a token. I also remember that XSS defeats all CSRF defences.'
    ],
    follow: [
      ['Should the session token be in a cookie or in `localStorage`?', 'I would use an `HttpOnly` cookie. Everything in `localStorage` can be read by any script on the origin, so one injected line can send the token away and use it later from anywhere. A cookie that scripts cannot read limits the attack to the time the page is open.'],
      ['Does CORS protect against CSRF?', 'Not by itself. CORS decides which other origins may **read** answers, and which unusual requests may be sent. A plain form POST is sent without asking. An API that accepts only JSON forces other origins to ask first, but only if it really rejects other types.'],
      ['Is client-side validation useless then?', 'No. It gives an answer in a moment and saves a round trip, which is good for honest users. It is simply not a security measure.'],
      ['What would you do first on an existing site that nobody has looked at?', 'Ownership on every route that takes an id, because it is easy to miss. Then HTML built from strings, cookie settings and a dependency audit.']
    ],
    quiz: [
      ['The form sends `hours=3` and `price=1`. What should the server store?', '£36. It takes the hours, checks them, and multiplies by its own price of £12. It ignores `price`.'],
      ['Dev changes 42 to 41 in the cancel request. He is signed in. What stops him?', 'Only the owner check on the server. His cookie, origin and token are all valid.'],
      ['A comment contains a `<script>` tag. You add it with `textContent`. What happens?', 'The tag is shown as text. No element is created.'],
      ['Is `https://photos.hall.example` the same origin as `https://hall.example`? The same site?', 'Not the same origin, because the host differs. It is the same site, so a `SameSite=Strict` cookie of the hall is sent from it to the hall.'],
      ['Your cancel link is `GET /cancel?id=41` and the cookie is `SameSite=Lax`. Can another site cancel?', 'Yes. A link is a top-level GET navigation, and `Lax` sends the cookie. Use POST and check it.'],
      ['An injected script cannot read the `HttpOnly` cookie. Can it still cancel booking 41 as Joyce?', 'Yes. It runs on the hall\'s own origin, so the browser adds the cookie and the script can read the token.'],
      ['A colleague puts the email service key into a `VITE_` variable. What is wrong?', 'The build copies it into the JavaScript that every visitor downloads. Move the call to the server and replace the key.']
    ],
    takeaways: [
      'The browser belongs to the user. Check and calculate on the server.',
      'On every request ask who it is, and whether this thing is theirs.',
      'HTTPS protects the way, not the two ends. Add HSTS.',
      'Origin means scheme, host and port. A site includes all subdomains.',
      'Show other people\'s text as text. A CSP is the second wall, not the first.',
      'No changes on GET. Use `SameSite` and also check the Origin or a token.',
      '`__Host-`, `Secure`, `HttpOnly` and `SameSite` each close one door only.',
      'Hash passwords slowly, keep secrets on the server, and watch your dependencies.'
    ],
    related: ['html-forms', 'dom-events', 'same-origin-cors', 'rendering-model-output-safely', 'mfe-auth-bff-step-up'],
    staff: [
      'Make the safe way the easy way: one function that loads a booking for a user.',
      'Write down what is worth protecting and where foreign data comes in.',
      'Roll out CSP in report-only mode first, and raise the HSTS time step by step.',
      'Plan for a failure: replace keys, end sessions, keep useful logs without secrets.'
    ],
    sources: [
      ['MDN: Cross-site scripting (XSS)', 'https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/XSS'],
      ['MDN: Cross-site request forgery (CSRF)', 'https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/CSRF'],
      ['MDN: Set-Cookie header', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie'],
      ['MDN: Same-origin policy', 'https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy'],
      ['OWASP: CSRF Prevention Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html'],
      ['OWASP: Password Storage Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html'],
      ['web.dev: SameSite cookies explained', 'https://web.dev/articles/samesite-cookies-explained']
    ],
    portal: {
      good: [
        'Never trust the client: validate on the server, take prices from your own data, and check on every request that the object belongs to the user.',
        'Keep user text as text against XSS, with CSP as a second wall. Against CSRF use SameSite cookies plus an Origin or token check, and never change data on GET.'
      ],
      code: { lang: 'js', tags: ['security', 'https', 'xss', 'csrf'], src: "if (!session) return 401;\nif (request.headers.origin !== 'https://hall.example') return 403;\nif (bookings.get(id)?.owner !== session.user) return 404;\n\nwords.textContent = comment; // text stays text" }
    }
  });
})();
