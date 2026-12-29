(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('security-basics', {
    schema: 3,
    id: 'security-basics',
    track: 'web',
    order: 18,
    level: 'Easy',
    title: 'Web security basics: HTTPS, XSS, CSRF and never trusting the client',
    concepts: ['security', 'https', 'xss', 'csrf'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain the most common attacks on a website, and you know what stops each of them.',
    ask: ['Why can a server **never trust** what the browser sends?', 'What does **HTTPS** protect, and what does it not protect?', 'How do **XSS** and **CSRF** differ, and how do you stop each?', 'What do the cookie settings `HttpOnly`, `Secure` and `SameSite` do, and what do they **not** do?'],
    plain: 'How do websites get attacked, and what must I do as a frontend developer?',
    start: {
      know: 'You know forms, the DOM and requests with `fetch`.',
      need: 'Try the things in this guide only here or on your own pages. Attacking other websites is forbidden, even for practice.'
    },
    words: [
      ['Client', 'The browser, and everything that runs in it.'], ['Validation', 'Checking whether the data is allowed.'], ['Authentication', 'Who are you?'], ['Authorisation', 'What are you allowed to do?'], ['HTTPS', 'An encrypted connection to the server.'], ['Origin', 'Protocol, domain and port of an address together.'], ['XSS', 'Untrusted code runs on your page.'], ['CSRF', 'Another website sends a request in the name of your user.'], ['Session cookie', 'The cookie by which the server recognises a logged-in user.'], ['Secret', 'A password or key that nobody else may know.'],
      ['Escaping', 'Changing special characters so that they are shown and not run.'],
      ['Sanitising', 'Removing the dangerous parts from HTML.'],
      ['Token', 'A long random text that proves something.'],
      ['CORS', 'The rules by which a server allows other origins to read its answers.'],
      ['Clickjacking', 'An evil page lays your page invisibly over its own buttons.'],
      ['SRI', 'A hash that the browser uses to check a file from another server.'],
      ['HSTS', 'A header by which the browser uses only HTTPS for your domain.']
    ],
    big: [
      'There is one sentence behind this whole topic: **the browser belongs to the user, not to you.** The user can read and change everything in it: the HTML, the JavaScript, the requests.',
      'So there is a border between the browser and your server. Everything that crosses this border must be checked on the server:',
      { figure: 'border' },
      'The second idea is just as simple. Most attacks mix up two things. Either **data** from a user is treated as **code**. Or a request from **another site** is treated as one from yours.'
    ],
    lesson: [
      {
        title: 'Never trust the browser',
        body: [
          { word: ['Client', 'Your frontend code runs there. But a user can also send requests without your page, with a small program.'] },
          'Suppose your shop sends this to the server:',
          { lines: { lang: 'js', rows: [
            ["{ product: 7, price: 900 }", 'The user can change it in the DevTools to `price: 1`.'],
            ['{ product: 7 }', '**Better.** The server looks up the price in its own database.']
          ] } },
          { word: ['Validation', 'In the browser it is a help for the user: the message appears at once. On the server it is the protection. You need both.'] },
          { demo: 0 },
          { think: { q: 'A button is hidden for normal users, and only admins see it. Is the function behind it protected?', a: 'No. A user can send the request without the button. The server must check the rights for each request.' } }
        ]
      },
      {
        title: 'Who are you, and may you do that?',
        body: [
          { word: ['Authentication', 'The user proves who they are, for example with a password.'] },
          { word: ['Authorisation', 'The server checks whether this user may see or change exactly this thing.'] },
          'The second check is often forgotten. You are logged in and see your order at `/orders/1001`. What happens if you type `/orders/1002`?',
          { lines: { title: 'On the server', lang: 'js', rows: [
            ['if (!session) return 401;', 'Not logged in. **401** means: I do not know who you are.'],
            ['const order = await orders.find(id);', 'Load the order.'],
            ['if (order?.userId !== session.userId) return 404;', 'Does it belong to this user? If not, act as if it did not exist.'],
            ['return order;', 'Only now send it.']
          ] } },
          { think: { q: 'Would it help to use long random ids in the address in place of 1001, 1002, 1003?', a: 'It makes guessing harder, but it is no replacement for the check. An address can be shared or appear in a log file.' } }
        ]
      },
      {
        title: 'HTTPS',
        body: [
          { word: ['HTTPS', 'The data is encrypted between the browser and the server.'] },
          { table: { title: 'What HTTPS does and does not do', head: ['It protects against', 'It does not protect against'], rows: [['Someone in the same Wi-Fi reads along', 'A wrong or evil website. It can have HTTPS too.'], ['Someone changes the page on the way', 'Mistakes in your own code'], ['Another server pretends to be yours', 'Stolen passwords']] } },
          'Today every website uses HTTPS, also those without a login. Many browser functions, such as the camera and the location, work only with HTTPS.',
          { think: { q: 'An address begins with `https://` and shows a lock. Can you trust the website?', a: 'You know that the connection is encrypted, and that you are talking to this domain. You do not know whether the people behind it are honest. Read the domain name.' } },
          '**The first request is the weak point.** The user types `example.com` without `https://`. The browser may first ask over HTTP, and your server then redirects it to HTTPS. In a public Wi-Fi, someone could change exactly this first answer.',
          { word: ['HSTS', 'HTTP Strict Transport Security. A header that tells the browser: for this domain, use only HTTPS from now on.'] },
          { code: { label: 'Sent by your server', lang: 'http', src: 'Strict-Transport-Security: max-age=31536000; includeSubDomains', notes: ['**`max-age`** is the time in seconds, here one year.', '**`includeSubDomains`** means that it also holds for `shop.example.com`. Every subdomain then needs HTTPS.'] } },
          'From the second visit on, the browser changes the address to `https://` by itself, before anything is sent. Begin with a short time, because you cannot easily take the rule back.'
        ]
      },
      {
        title: 'The same origin',
        body: [
          { word: ['Origin', 'For `https://example.com:443/about`, the origin is `https://example.com:443`. The path does not belong to it.'] },
          'You know the **port** from the first guide: the number behind the domain that says which program on the server is meant. For `https` it is 443, even if you do not write it.',
          'The browser has an important rule, the **same-origin policy**: a script from one origin cannot read the data of another origin. So an evil page cannot read your emails in another tab.',
          { table: { title: 'Same origin as https://example.com/a ?', head: ['Address', 'Same?', 'Why'], rows: [['`https://example.com/b`', 'Yes', 'Only the path is different'], ['`http://example.com/a`', 'No', 'Another protocol'], ['`https://shop.example.com/a`', 'No', 'Another domain'], ['`https://example.com:8080/a`', 'No', 'Another port']] } },
          'But remember: the rule forbids **reading**. **Sending** a request to another website is often allowed. This gap is used in step 7.',
          { think: { q: 'Your frontend is on `https://app.example.com`, and the API is on `https://api.example.com`. Same origin?', a: 'No, the domains are different. The API must allow the access. That is what CORS is for.' } }
        ]
      },
      {
        title: 'CORS: how a server allows more',
        body: [
          'Your page is on `https://app.example.com` and needs data from `https://api.example.com`. These are two origins. So the browser does not let your script read the answer, unless the server allows it.',
          { word: ['CORS', 'The letters stand for Cross-Origin Resource Sharing. With certain headers, a server says which other origins may read its answers.'] },
          '**A simple case, step by step:**',
          { ordered: ['Your page calls `fetch(\'https://api.example.com/news\')`.', 'The browser sends the request and adds the header `Origin: https://app.example.com`.', 'The server answers with the data and with `Access-Control-Allow-Origin: https://app.example.com`.', 'The browser compares the two. They fit, so your script gets the data.'] },
          'If the header is missing, the browser throws the answer away and shows "blocked by CORS policy" in the console. The important point: **the request was sent, and the server did its work.** Only the reading was forbidden.',
          '**With a preflight.** Some requests could do harm on the server. For them, the browser asks **before**. This happens for `PUT`, `PATCH` and `DELETE`, for your own headers, and for `Content-Type: application/json`:',
          { lines: { title: 'The question before the request', lang: 'http', rows: [
            ['OPTIONS /orders/5', 'The browser sends this by itself. `OPTIONS` is a method for asking what is allowed.'],
            ['Origin: https://app.example.com', 'Who wants to ask?'],
            ['Access-Control-Request-Method: DELETE', 'What does this page want to do?'],
            ['Access-Control-Allow-Origin: https://app.example.com', 'The answer of the server: this origin may.'],
            ['Access-Control-Allow-Methods: GET, POST, DELETE', 'And with these methods.']
          ] } },
          'Only if the answer fits does the browser send the real `DELETE`. In the Network panel you then see two lines for one request.',
          { table: { title: 'Three common mistakes', head: ['Mistake', 'Why it does not work'], rows: [['Trying to repair it in the frontend', 'The permission comes from the server. Only its headers count.'], ['`mode: \'no-cors\'` in `fetch`', 'The error disappears, but you may not read the answer. It is empty for you.'], ['`Allow-Origin: *` together with cookies', 'The browser refuses this combination. The server must name the origin exactly.']] } },
          { think: { q: 'The same request works in the terminal but not in the browser. Why?', a: 'CORS is a rule of the browser. It protects the user who is signed in somewhere. A program in the terminal has no such user and asks nobody.' } }
        ]
      },
      {
        title: 'XSS: data becomes code',
        body: [
          { word: ['XSS', 'The letters stand for cross-site scripting. An attacker gets their own JavaScript to run on your page.'] },
          'How does that work? A user writes a comment. But the comment is not a text, it is HTML with code in it. Your page shows it with `innerHTML`:',
          { play: { id: 'xss', title: 'Try it', run: true, height: 200, task: 'Run it. The code of the "attacker" ran. Then replace `innerHTML` with `textContent` and run it again.', html: "<h3>Comments</h3>\n<p id=\"comment\"></p>\n\n<script>\nconst comment = 'Nice! <img src=\"x\" onerror=\"console.log(\\'The attacker runs code here\\')\">';\n\ndocument.querySelector('#comment').innerHTML = comment;\n</script>", solution: "<h3>Comments</h3>\n<p id=\"comment\"></p>\n\n<script>\nconst comment = 'Nice! <img src=\"x\" onerror=\"console.log(\\'The attacker runs code here\\')\">';\n\ndocument.querySelector('#comment').textContent = comment;\n</script>" } },
          'This code runs for **everybody** who opens the page. It can read the page, send requests as this user, and show a false login form.',
          { ordered: ['**Show texts as texts:** `textContent`, or in React simply `{comment}`.', '**Avoid** `innerHTML` and, in React, `dangerouslySetInnerHTML`. If you really need HTML from users, clean it with a tested library.', '**Second wall:** a Content Security Policy. With this header you tell the browser which scripts may run.'] },
          { think: { q: 'In React you write `<p>{comment}</p>`. Is that safe?', a: 'Yes. React puts the value in as a text. But a link such as `<a href={url}>` needs a check, because `javascript:` addresses can hold code.' } },
          'Two words are often mixed up here. Both make untrusted text harmless, but in different ways:',
          { word: ['Escaping', 'Special characters are changed, so that the browser **shows** them: `<` becomes `&lt;`. The text stays complete. React and `textContent` do this for you.'] },
          { word: ['Sanitising', 'HTML stays HTML, but everything dangerous is **removed**: `<script>`, `onerror`, `javascript:` links. You need it only if users may write formatted text.'] },
          { table: { title: 'Which one do you need?', head: ['Situation', 'What you do'], rows: [['A name, a comment, a search word', 'Escaping: `textContent` or `{value}` in React'], ['A text with bold words and links from an editor', 'Sanitising, with a tested library such as DOMPurify'], ['A link address from a user', 'Check that it begins with `https:` or `http:`']] } },
          'Never write a sanitiser yourself. There are hundreds of tricks to hide code in HTML, and you would miss some of them.',
          'XSS comes in three forms. **Stored:** the code is in the database, for example in a comment, and reaches every visitor. **Reflected:** it is in a link, and the server puts it into the page. **DOM-based:** your own JavaScript takes it from the address and writes it into the page.'
        ]
      },
      {
        title: 'CSRF: a request from outside',
        body: [
          { word: ['Session cookie', 'After the login, the server gives the browser a cookie. The browser sends it along with **every** request to this server, by itself.'] },
          { word: ['CSRF', 'Cross-site request forgery. An evil page uses exactly this: it sends a request to your server, and the browser adds the cookie.'] },
          { figure: 'csrf' },
          'For the server, the request looks real. The user is logged in and never notices anything. These three things help:',
          { ordered: ['**`SameSite` in the cookie:** the browser does not send it with such cross-site requests.', '**A check on the server:** does the header `Origin` show your own address? Or does the request have a secret token that only your page knows?', '**Never change anything with GET.** A simple link or an image is enough to start a GET request.'] },
          { lines: { title: 'A good session cookie', lang: 'text', rows: [
            ['Set-Cookie: session=8f3a…;', 'The name and the value.'],
            ['HttpOnly;', 'JavaScript cannot read it. So XSS cannot steal it.'],
            ['Secure;', 'It is sent only over HTTPS.'],
            ['SameSite=Lax;', 'It is not sent with a POST from other websites.'],
            ['Path=/', 'It is valid for the whole website.']
          ] } },
          { demo: 1 },
          { think: { q: 'What is the difference between XSS and CSRF?', a: 'With XSS, untrusted code runs **on your page**. With CSRF, **another site** sends a request to your server, and uses the cookie of the user.' } }
        ]
      },
      {
        title: 'Clickjacking: a click on something else',
        body: [
          { word: ['Clickjacking', 'An evil page loads your page in an iframe, makes it invisible, and lays it over its own button.'] },
          'The user sees "Win a phone" and clicks on it. In truth the click lands on your page, on the button "Delete account". The user is signed in with you, so it works. Your code has no mistake at all.',
          'The protection is one header. With it you say who may show your page in an iframe:',
          { lines: { title: 'Sent by your server', lang: 'http', rows: [
            ["Content-Security-Policy: frame-ancestors 'none'", 'Nobody may put this page into an iframe.'],
            ["Content-Security-Policy: frame-ancestors 'self'", 'Only pages from your own origin.'],
            ['X-Frame-Options: DENY', 'The older header for the same thing. Many send both.']
          ] } },
          'For especially important steps, a second step helps too. If the user has to type a password again to delete an account, a single stolen click is not enough.',
          { think: { q: 'Does `SameSite=Lax` in the cookie help against clickjacking?', a: 'Partly. In an iframe on another website, the browser does not send this cookie. So the user does not appear signed in there. But you should set the header anyway, because it stops the attack itself.' } }
        ]
      },
      {
        title: 'Passwords, keys and untrusted code',
        body: [
          { word: ['Secret', 'In the frontend there are none. Everything that you send to the browser can be read by everybody.'] },
          { list: ['**API keys** with rights belong on the server. Your page asks your server, and your server asks the other service.', '**Passwords** are never stored as text. The server stores a hash, made with a slow method such as Argon2id. From it, nobody can calculate the password.', '**Packages** from npm run with the same rights as your own code. Install few, and update them.'] },
          { think: { q: 'You put a secret key into a `.env` file, and your React code uses it. Is it safe?', a: 'No. The build tool writes the value into the JavaScript file. Everybody can find it in the DevTools.' } },
          { word: ['Token', 'A long random text that proves something, for example that you are signed in. Anyone who has it counts as you.'] },
          '**Why a slow method for passwords?** You know hashes from the guide on Git. They are made to be fast. For passwords that is bad. If a database is stolen, an attacker could try billions of passwords per second. Argon2id is slow on purpose, so each attempt costs time.',
          '**Two steps are better than one.** A password can be guessed, reused or stolen. With a second step, the attacker also needs your phone or a key. Codes by text message are better than nothing, and codes from an app are better than that.',
          'The strongest way today is a **passkey**. Your device or your password manager keeps a secret key and proves that it has it. The website never gets the key, and it works only on the right domain. So a false website cannot steal it.',
          '**What makes a good rule for passwords?** Length helps the most. Allow long passwords and pasting, so that password managers work. Check whether a password is on a list of known stolen ones. Do not force people to change it every few months.',
          '**Files from other servers.** Suppose you load a library from a public CDN. If someone changes the file there, untrusted code runs on your page. A hash protects you:',
          { word: ['SRI', 'Subresource Integrity. You write the expected hash of the file into the tag. If the file is different, the browser does not run it.'] },
          { lines: { lang: 'html', rows: [
            ['<script src="https://cdn.example/lib.js"', 'A file from another server.'],
            ['  integrity="sha384-oqVuAfXRKap7f…"', 'The expected hash.'],
            ['  crossorigin="anonymous"></script>', 'Needed so that the browser may check the file.']
          ] } },
          'It works only for a file that never changes. The simplest protection is still to keep the file on your own server.'
        ]
      }
    ],
    deeper: [
      { title: 'Cookie or localStorage for the login?', body: [
        'Everything in `localStorage` can be read by every script on the page. After an XSS, the attacker takes the token away and can use it from anywhere. A cookie with `HttpOnly` cannot be read. The attack is then limited to the time while the page is open.'
      ] },
      { title: 'HttpOnly does not stop XSS', body: [
        'The attacker cannot read the cookie. But the untrusted code runs on your page, so it can send requests, and the browser adds the cookie. That is why you must prevent the XSS itself.'
      ] },
      { title: 'Does CORS protect against CSRF?', body: [
        'Not by itself. CORS decides who may **read** the answer. A simple form can still send a POST without asking. SameSite and a check of the origin stop it.'
      ] },
      { title: 'Site is not origin', body: [
        '`SameSite` looks at the **site**: `app.example.com` and `api.example.com` belong to the same site, although they are different origins. So `SameSite` does not protect you against an unsafe subdomain of your own.'
      ] }
    ],
    walk: [
      'This server function shows all checks in the right order. Go through them one by one:',
      { code: { label: 'server: change an address', lang: 'js', src: "async function changeAddress(request) {\n  if (request.headers.origin !== 'https://example.com') return 403;\n\n  const session = await getSession(request.cookies.session);\n  if (!session) return 401;\n\n  const { orderId, address } = request.body;\n  if (typeof address !== 'string' || address.length > 200) return 400;\n\n  const order = await orders.find(orderId);\n  if (order?.userId !== session.userId) return 404;\n\n  await orders.update(orderId, { address });\n  return 200;\n}", notes: [
        '**Where does it come from?** Only from our own page. This stops CSRF.',
        '**Who is it?** Without a valid session, the answer is 401.',
        '**Is the data allowed?** The type and the length are checked on the server.',
        '**Does the order belong to this user?** If not, the answer is 404.',
        '**Only then** something is changed.'
      ] } },
      { play: { id: 'own', title: 'Write it yourself', task: 'Write a function `canSee(user, order)`. It returns `true` only when there is a user, and the order belongs to this user or the user is an admin.', js: "function canSee(user, order) {\n  \n}\n\nconst order = { id: 1, userId: 5 };\n\nconsole.log(canSee({ id: 5 }, order));\nconsole.log(canSee({ id: 6 }, order));\nconsole.log(canSee({ id: 6, role: 'admin' }, order));\nconsole.log(canSee(null, order));", solution: "function canSee(user, order) {\n  if (!user) return false;\n  return order.userId === user.id || user.role === 'admin';\n}\n\nconst order = { id: 1, userId: 5 };\n\nconsole.log(canSee({ id: 5 }, order));\nconsole.log(canSee({ id: 6 }, order));\nconsole.log(canSee({ id: 6, role: 'admin' }, order));\nconsole.log(canSee(null, order));" } }
    ],
    mistakes: [
      { wrong: 'The form checks the input, so the server does not have to.', right: 'Requests can be sent without your form. The server must check everything.' },
      { wrong: 'We have HTTPS, so the website is safe.', right: 'HTTPS only protects the way. XSS and missing checks are still possible.' },
      { wrong: 'The user is logged in, so they may see the order.', right: 'Check whether **this** order belongs to **this** user.' },
      { wrong: 'Hiding a button for users without rights is enough.', right: 'It is only nicer to look at. The server decides.' },
      { wrong: 'A secret key in the frontend, because nobody looks there.', right: 'Everybody can open the DevTools. Keep keys on the server.' },
      { wrong: 'A CORS error means that my `fetch` is wrong.', right: 'The server does not allow your origin. Its headers have to change, not your code.' },
      { wrong: 'CORS protects my server.', right: 'It protects the user in the browser. The request arrives anyway, so the server must check every request itself.' },
      { wrong: 'Cleaning HTML with my own regular expression.', right: 'There are too many tricks. Use a tested library, or show the text as text.' }
    ],
    say: [
      'I never trust the client. Checks in the browser are a help for the user, and the server checks everything again: the data, who is asking, and whether the object belongs to that person.',
      'With XSS, untrusted code runs on my page, because user data was treated as HTML. I show texts as texts, avoid innerHTML, and add a Content Security Policy as a second wall.',
      'With CSRF, another website sends a request, and the browser adds the cookie of my user. I use SameSite cookies, check the Origin header or a token, and never change data with GET. The session cookie also gets HttpOnly and Secure.'
    ],
    follow: [
      ['Is validation in the browser useless?', 'No. The user gets the answer at once, and that is good. It is only not a protection.'],
      ['Where do you keep the login token?', 'In an `HttpOnly` cookie. In `localStorage`, every script on the page could read it.'],
      ['What would you check first on an old website?', 'Whether each request with an id checks the owner. Then all places with `innerHTML`, then the cookie settings and the packages.'],
      ['Why 404 and not 403 for an order of someone else?', 'With 403 you would confirm that this order exists. With 404 you tell nothing.'],
      ['Explain CORS in a few sentences.', 'By default, a script may not read answers from another origin. With the header `Access-Control-Allow-Origin`, a server allows it for certain origins. For requests that could change something, the browser asks first, with an `OPTIONS` request. This is the preflight.'],
      ['What is the difference between escaping and sanitising?', 'Escaping changes special characters, so that the text is shown and not run. Sanitising keeps the HTML but removes dangerous parts. I escape by default, and sanitise only when users may write formatted text.'],
      ['What is clickjacking, and how do you stop it?', 'Another site lays my page invisibly over its own buttons, so the user clicks on my page without knowing it. The header `Content-Security-Policy: frame-ancestors \'none\'` forbids putting my page into an iframe.'],
      ['Why are passkeys safer than passwords?', 'The website never gets the secret, and the key works only on the right domain. So it cannot be guessed, reused or typed into a false website.']
    ],
    quiz: [
      ['Can the server trust a price that the browser sends?', 'No. It must take the price from its own data.'],
      ['What does HTTPS protect?', 'The connection: nobody can read or change the data on the way.'],
      ['How do you show a comment from a user safely?', 'As a text, with `textContent` or with `{comment}` in React.'],
      ['Which cookie setting prevents JavaScript from reading the cookie?', '`HttpOnly`.'],
      ['Which attack uses the cookie that the browser sends by itself?', 'CSRF.'],
      ['What is the difference between 401 and 403?', '401: I do not know who you are. 403: I know you, but you may not do this.'],
      ['Which side has to change something when you see a CORS error?', 'The server. It has to send the right `Access-Control-Allow-Origin` header.'],
      ['When does the browser send a preflight?', 'Before requests that are not simple: for example with `PUT` or `DELETE`, with your own headers, or with `Content-Type: application/json`.'],
      ['Which header forbids others to show your page in an iframe?', '`Content-Security-Policy: frame-ancestors \'none\'`.'],
      ['What does `integrity="sha384-…"` do?', 'The browser compares the hash of the file with this value. If they differ, it does not run the file.']
    ],
    takeaways: [
      'The browser belongs to the user. The server checks everything.',
      'Check for each object whether it belongs to the user.',
      'HTTPS protects the way, not your code.',
      'Against XSS: show texts as texts.',
      'Against CSRF: `SameSite`, a check of the origin, and no changes with GET.',
      'There are no secrets in the frontend.',
      'CORS is a permission from the server. The browser checks it.',
      'Escape text by default. Sanitise only when HTML from users is really needed.',
      '`frame-ancestors` stops clickjacking.',
      'A second step at sign-in, or a passkey, helps when a password is stolen.'
    ],
    figures: [
      {
        id: 'border', viewBox: '0 0 360 170', title: 'The border between browser and server',
        desc: 'Left the browser, which the user can change. Right the server, which checks. Between them a line, the border. An arrow with a request crosses it.',
        caption: 'Everything that comes over the border can be false.',
        svg: `${B(8, 34, 140, 92, 'f-red', 'browser', 'can be changed')}${B(212, 34, 140, 92, 'f-green', 'server', 'checks everything')}<path class="d-line d-dash" d="M180 10 V150"/>${A('M152 80 H208')}${T(180, 166, 'border', 'd-dim d-small d-mid')}`
      },
      {
        id: 'csrf', viewBox: '0 0 360 220', title: 'How CSRF works',
        desc: 'The user is logged in at bank.example and opens the page evil.example. This page sends a POST to bank.example. The browser adds the cookie.',
        caption: 'The evil page does not know the cookie. It does not have to, because the browser adds it.',
        svg: `${B(90, 8, 180, 44, 'f-red', 'evil.example')}${A('M180 54 V84')}${T(192, 74, 'POST /send-money', 'd-text')}${B(90, 88, 180, 48, 'f-blue', 'browser')}${A('M180 138 V166')}${T(192, 157, 'POST + cookie', 'd-text')}${B(90, 170, 180, 44, 'f-yellow', 'bank.example')}`
      }
    ],
    demos: [
      {
        title: 'Change the request',
        intro: 'The product costs 900. You are the user, and you can change what the browser sends.',
        markup: `<div class="demo-controls"><label>price in the request <input type="number" class="pr-i" value="900"></label><label>The server <select class="pr-s"><option value="t">trusts the price</option><option value="c">looks up the price itself</option></select></label></div><div class="demo-stage"><p>You pay: <b class="pr-o"></b></p></div><p class="demo-readout pr-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const p = Number($('.pr-i').value), trust = $('.pr-s').value === 't', pay = trust ? p : 900;
            G.put($('.pr-o'), pay); G.put($('.pr-r'), !trust ? 'The price from the browser is ignored. The attack does nothing.' : p === 900 ? 'Looks fine. Now set the price to 1.' : 'The server took your price. The shop loses money.');
          }
          $('.pr-i').addEventListener('input', draw); $('.pr-s').addEventListener('change', draw); draw();
        },
        read: 'Ask for each value in a request: what happens if the user changes it?'
      },
      {
        title: 'Which protection helps?',
        intro: 'Choose an attack and see what stops it.',
        markup: `<div class="demo-controls"><label>Attack <select class="at-s"><option value="0">A comment with code in it</option><option value="1">Another site sends a form</option><option value="2">Reading along in the Wi-Fi</option><option value="3">Changing the id in the address</option></select></label></div><div class="demo-stage"><p>Name: <b class="at-n"></b></p><p>It is stopped by: <b class="at-p"></b></p></div><p class="demo-readout at-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const R = [['XSS', 'textContent, and a Content Security Policy', 'HTTPS and SameSite do nothing against it, because the code runs on your own page.'], ['CSRF', 'SameSite cookies, and a check of the Origin', 'textContent does nothing against it, because no code runs on your page.'], ['Listening in', 'HTTPS', 'Only the encryption of the connection helps here.'], ['Missing authorisation', 'A check of the owner on the server', 'The user is logged in for real. So HTTPS and cookies do not help.']];
          function draw() { const r = R[$('.at-s').value]; G.put($('.at-n'), r[0]); G.put($('.at-p'), r[1]); G.put($('.at-r'), r[2]); }
          $('.at-s').addEventListener('change', draw); draw();
        },
        read: 'Each attack needs its own protection. No single setting stops them all.'
      }
    ],
    prereqs: [['html-forms', 'how a form sends a request'], ['dom-events', '`innerHTML` and `textContent`'], ['async-js', 'requests and status codes']],
    related: ['html-forms', 'dom-events', 'same-origin-cors', 'rendering-model-output-safely', 'mfe-auth-bff-step-up'],
    staff: [
      'Make the safe way the easy way: one function that loads a booking for a user.',
      'Write down what is worth protecting and where untrusted data comes in.',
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
      ['web.dev: SameSite cookies explained', 'https://web.dev/articles/samesite-cookies-explained'],
      ['MDN: CORS', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS'],
      ['MDN: Clickjacking', 'https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/Clickjacking'],
      ['MDN: Subresource Integrity', 'https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Subresource_Integrity'],
      ['OWASP: Authentication Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html'],
      ['MDN: Strict-Transport-Security', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security']
    ],
    portal: {
      good: ['Never trust the client: validate on the server, take prices from your own data, and check on every request that the object belongs to the user.', 'Keep user text as text against XSS, with CSP as a second wall. Against CSRF use SameSite cookies plus an Origin or token check, and never change data on GET.'],
      code: { lang: 'js', tags: ['security', 'https', 'xss', 'csrf'], src: "if (request.headers.origin !== 'https://example.com') return 403;\nif (!session) return 401;\nif (orders.get(id)?.userId !== session.userId) return 404;\n\noutput.textContent = comment; // text stays text" }
    }
  });
})();
