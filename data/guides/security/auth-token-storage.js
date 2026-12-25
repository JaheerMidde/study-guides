(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small';
  // One stepper frame: browser, own server, API, and what a foreign script could take.
  const fr = (what, browser, bk, one, server, sk, two, api, ak, loot, lk, note) => `${T(12, 20, what, 'd-warn')}
    ${B(12, 34, 176, 52, bk, ['browser', S], [browser, 'd-small'])}${B(272, 34, 176, 52, sk, ['our server', S], [server, 'd-small'])}${B(532, 34, 176, 52, ak, ['the API', S], [api, 'd-small'])}
    ${one ? A('M190 60 H268') + T(229, 50, one, 'd-small d-mid') : ''}${two ? A('M450 60 H528') + T(489, 50, two, 'd-small d-mid') : ''}${T(12, 120, 'a foreign script could take away:', 'd-dim')}${B(272, 100, 436, 30, lk, [loot, 'd-small'])}${T(12, 162, note)}`;
  const no = 'f-none d-dash', gr = 'f-grey', ok = 'f-green', bad = 'f-red', ye = 'f-yellow', bl = 'f-blue';

  registerGuide('auth-token-storage', {
    schema: 2,
    id: 'auth-token-storage', track: 'security', order: 3, level: 'Medium',
    title: 'Where to store auth tokens: memory, cookies or localStorage',
    concepts: ['security', 'auth', 'cookies', 'storage'],
    verified: '2026-12-25',
    goal: 'Imre shows guests the towers and cellars of an old town, for a company called "Under and Over". Its page keeps the sign-in token in `localStorage`, because the example in the tutorial did. One day, a small script for collecting ratings, loaded from another company, is replaced by a bad one. It runs for eleven minutes. Three weeks later, somebody in another country still changes the times of the tours, as Imre. By the end of this guide you will be able to compare the places where a browser can keep a token, say what each one loses when foreign code gets into the page, and build the version where there is no token in the browser at all.',
    question: ['Where should a frontend store authentication tokens?'],
    ask: [
      'Compare `localStorage`, **memory** and an **`HttpOnly` cookie**. What can a foreign script do in each case?',
      'A cookie brings CSRF, a header does not. Why do people still **prefer the cookie**?',
      'What is a **backend for the frontend**, and what does the browser hold then?',
      'How do you **end** a session, now, on all devices?'
    ],
    plain: 'You sign in once and stay signed in, also after a reload and in a second tab. When you sign out, it is over at once, everywhere. And if something bad ever gets into the page, it cannot carry away a key that still works next month.',
    expects: [
      'That a script in the page can read **everything** that your own scripts can read.',
      'That there are two kinds of harm: a token that is **carried away**, and a page that is **misused while it is open**.',
      'That `HttpOnly` stops the first kind, and **not** the second.',
      'That memory with a refresh cookie is better than `localStorage`, but a script can still ask for a new token.',
      'That tokens on the server, with a random number in the cookie, is the usual advice for business apps today.'
    ],
    words: [
      ['Access token', 'A key for the API. Whoever has it, may come in. It should live for minutes.'],
      ['Refresh token', 'A key for getting new access tokens. It lives for days or months.'],
      ['JWT', 'A token with readable content and a signature. The API can check it without asking anybody.'],
      ['Bearer', '"Whoever carries it": the token works for everybody who has it.'],
      ['Session', 'What the server knows about somebody who is signed in.'],
      ['Session id', 'A long random number that means nothing by itself. It points to the session.'],
      ['`HttpOnly`', 'A part of a cookie: scripts cannot read it.'],
      ['XSS', 'Foreign code runs inside of your page.'],
      ['Exfiltration', 'To carry data away from the page to a foreign server.'],
      ['Backend for the frontend (BFF)', 'A small server of your own that holds the tokens and speaks to the API.'],
      ['Rotation', 'Each refresh token works once, and brings the next one.'],
      ['Family', 'All refresh tokens that began with the same sign-in.'],
      ['Revoke', 'To end a token or a session before its time.'],
      ['Third-party script', 'Code from another company in your page. It has all rights of your own code.']
    ],
    prereqs: [
      ['cookies-samesite-csrf', 'what a cookie line means, and the check against foreign pages'],
      ['xss', 'how foreign code gets into a page'],
      ['frontend-api-client', 'one place for all requests, and a shared renewal']
    ],
    analogy: {
      title: 'the key to the clock tower',
      paras: [
        'Imre needs the key to the clock tower for the tours. It could hang on a **hook in the hall** of the office. This is practical, and everybody who gets into the hall can take it, or have a copy made. That is `localStorage`. Imre could also carry it **in the hand** all day, and get a new one from the key office each morning. That is memory. It is better, but somebody who walks beside Imre can see the key, and can send a messenger to the key office in Imre\'s name.',
        'Then the town changes the rule. No guide gets a key any more. Each gets a **number**, and a **caretaker** with the real keys comes along and opens the door. If a stranger learns the number, one phone call is enough and it is worth nothing. A stranger who is **with** Imre can still slip through an open door. But nobody carries a key home. That is the backend for the frontend.'
      ]
    },
    figures: [
      {
        id: 'places', viewBox: '0 0 720 262', title: 'Four places, and what a foreign script gets',
        desc: 'A table. Rows: localStorage, sessionStorage, memory with a refresh cookie, tokens on the server. Columns: found by looking: yes, yes, no, no. Got in another way: yes, yes, yes by listening or asking, no. Survives a reload: yes, yes, with a renewal, yes. In all tabs: yes, no, each its own, yes.',
        caption: 'Only in the last row is there **nothing to take away**. Memory is better than a storage, and not a safe.',
        svg: `${['found by looking', 'got by a trick', 'survives a reload', 'in all tabs'].map((t, i) => T(286 + i * 120, 22, t, 'd-dim d-small d-mid')).join('')}${[['localStorage', ['yes', bad], ['yes', bad], ['yes', ok], ['yes', ok]], ['sessionStorage', ['yes', bad], ['yes', bad], ['yes', ok], ['no', ye]], ['memory + refresh cookie', ['no', ok], ['yes', bad], ['by renewing', ok], ['each its own', ok]], ['tokens on the server', ['no', ok], ['no', ok], ['yes', ok], ['yes', ok]]].map(([t, ...v], r) => `${T(12, 62 + r * 48, t, r === 3 ? 'd-bold' : 'd-text')}${v.map(([s, f], i) => B(230 + i * 120, 40 + r * 48, 112, 34, f, [s, 'd-small'])).join('')}`).join('')}${T(12, 250, 'In every row, a script can still send requests while the page is open.', 'd-dim')}`
      },
      {
        id: 'harm', viewBox: '0 0 720 196', title: 'Two kinds of harm',
        desc: 'A timeline of 21 days. The foreign script runs for eleven minutes on day 0. Row one, token carried away: red bar from day 0 to day 21, from any computer. Row two, page misused: a short red bar only while the page is open.',
        caption: 'Eleven minutes, or three weeks. **Where the token lives** decides which one it is.',
        svg: `${T(12, 50, 'token carried away', 'd-bold')}${B(200, 28, 508, 36, bad, ['somebody uses it, from any computer, for three weeks', 'd-small'])}${T(12, 104, 'page misused', 'd-bold')}${B(200, 82, 30, 36, bad)}${T(242, 104, 'only in this tab, only while it is open, and your server sees it', 'd-small')}<path class="d-line" d="M200 140 H708"/>${[0, 7, 14, 21].map(d => T(200 + d * 24, 160, d ? 'day ' + d : 'script runs', S + (d === 21 ? ' d-end' : ''))).join('')}${T(12, 186, 'The second one is bad too. But it ends.', 'd-dim')}`
      },
      {
        id: 'bff', viewBox: '0 0 720 214', title: 'The browser has a number, the server has the keys',
        desc: 'Browser on the left with a cookie __Host-id. Our server in the middle with a list: number a7f belongs to Imre, access token, refresh token. API on the right. Between browser and server goes the cookie, between server and API goes the header Authorization Bearer.',
        caption: 'The token **never crosses the left arrow**. For the API nothing changes.',
        svg: `${B(12, 40, 170, 96, bl, ['browser', 'd-bold'], ['__Host-id=a7f…', M], ['no token', S])}${A('M186 78 H262')}${T(224, 66, 'cookie', 'd-small d-mid')}${B(266, 20, 226, 136, ok, ['our server', 'd-bold'], ['a7f… is Imre', M], ['access: 5 minutes', M], ['refresh: 30 days', M], ['last seen: 9.41', M])}${A('M496 78 H566')}${T(531, 66, 'Bearer', 'd-small d-mid')}${B(570, 40, 138, 96, gr, ['the API', 'd-bold'], ['checks the token', S])}${T(12, 194, 'To end the session: delete one line in the middle box. It works from the next request on.', 'd-dim')}`
      },
      {
        id: 'family', viewBox: '0 0 720 216', title: 'A refresh token that works only once',
        desc: 'Token 1 brings token 2, token 2 brings token 3. A thief copied token 1. When the thief uses token 1 again after a minute, the server sees that it was used before, and ends the whole family: token 3 is no longer valid.',
        caption: 'The server cannot know **who** is the thief. So it ends both, and the real person signs in again.',
        svg: `${[1, 2, 3].map(n => B(12 + (n - 1) * 190, 40, 130, 40, n === 3 ? bl : gr, ['token ' + n, 'd-bold'])).join('')}${A('M144 60 H198')}${A('M334 60 H388')}${T(171, 50, 'used', S + ' d-mid')}${T(361, 50, 'used', S + ' d-mid')}${T(538, 65, 'valid', 'd-bold')}${T(12, 24, 'the page of Imre', 'd-dim')}
          ${B(12, 124, 130, 40, bad, ['token 1, copied', 'd-small'])}${A('M144 144 H198', '-bad')}${B(202, 124, 246, 40, ye, ['"token 1 was used a minute ago"', 'd-small'])}${A('M452 144 H506', '-bad')}${B(510, 118, 198, 52, bad, ['the family ends', 'd-bold'], ['token 3 as well', S])}${T(12, 200, 'Two uses within ten seconds are forgiven: a lost answer, or two tabs at once.', 'd-dim')}`
      },
      {
        id: 'end', viewBox: '0 0 720 186', title: 'How long does it still work after "sign out everywhere"?',
        desc: 'Three bars after the button is pressed at time 0. A JWT with seven days: up to seven days. A JWT with five minutes: up to five minutes. A session on the server: zero.',
        caption: 'A signed token cannot be taken back. It only **ends**, so let it end soon.',
        svg: `${[['JWT, 7 days', 'up to 7 days', 480, bad], ['JWT, 5 minutes', 'up to 5 minutes', 26, ye], ['session on the server', 'until the next request', 6, ok]].map(([t, s, w, f], i) => `${T(12, 46 + i * 46, t, 'd-bold')}${B(200, 26 + i * 46, w, 32, f)}${T(w > 200 ? 440 : 212 + w, 47 + i * 46, s, 'd-small' + (w > 200 ? ' d-mid' : ''))}`).join('')}<path class="d-line" d="M200 16 V160"/>${T(200, 178, 'button pressed', S)}`
      }
    ],
    steppers: [{
      id: 'day', viewBox: '0 0 720 172', title: 'One day with tokens on the server',
      desc: 'Seven frames with browser, own server and API, and what a foreign script could take away. Sign-in, a request, a silent renewal, a reload, a foreign script that can send but not take, the end of all sessions, and the number that is worth nothing.',
      svg: `<g class="step-frame" data-caption="Step 1: Imre signs in. Our server gets the tokens from the sign-in service, keeps them, and gives the browser a random number.">${fr('8.55: sign in', 'cookie: a7f…', ok, 'sign in', 'tokens of Imre', ok, '', 'waits', gr, 'nothing: the cookie is HttpOnly', ok, 'The answer to the sign-in has no body at all. There is no token in it.')}</g>
        <g class="step-frame" data-caption="Step 2: the page asks for the tours of today. The browser adds the cookie, and our server exchanges it for the token.">${fr('9.00: a request', 'GET /api/tours', bl, 'a7f…', 'looks up a7f…', bl, 'Bearer', '3 tours today', gr, 'nothing', ok, 'The code of the page does not know that there are tokens.')}</g>
        <g class="step-frame" data-caption="Step 3: after five minutes the access token is old. Our server gets a new one before it sends the request on.">${fr('9.06: renewed', 'GET /api/places', bl, 'a7f…', 'gets a new token', ye, 'Bearer', 'the places', gr, 'nothing', ok, 'Ten requests at the same time wait for one renewal.')}</g>
        <g class="step-frame" data-caption="Step 4: Imre reloads the page and opens a second tab. Both have the same cookie, so both are signed in at once.">${fr('9.20: reload', 'GET /me', bl, 'a7f…', 'answers: Imre', bl, '', 'waits', gr, 'nothing', ok, 'The page asks who is signed in. It gets a name, and never a token.')}</g>
        <g class="step-frame" data-caption="Step 5: the script of the other company turns bad. It cannot take a token, but it can send requests from this open page.">${fr('11.02: a foreign script', 'the script sends', bad, 'a7f…', 'sees 400 changes', ye, 'Bearer', 'changes times', ye, 'nothing that works tomorrow', ye, 'This is still bad. A limit and an alarm on our server end it in minutes.')}</g>
        <g class="step-frame" data-caption="Step 6: the alarm rings. The team deletes all sessions of the last hour with one command, and removes the script.">${fr('11.13: all sessions closed', 'still open', gr, 'a7f…', '401, please sign in', ok, '', 'gets nothing', gr, 'a number that means nothing', ok, 'Eleven minutes, and it is over.')}</g>
        <g class="step-frame" data-caption="Step 7: Imre signs in again and gets a new number. Nobody else has a key to anything.">${fr('11.20: a new start', 'cookie: c31…', ok, 'sign in', 'new tokens', ok, '', 'waits', gr, 'nothing', ok, 'With localStorage, the story would go on for three weeks.')}</g>`
    }],
    bigPicture: [
      'The question sounds like one about places. It is really a question about **what happens on a bad day**. On a good day, all places work. So imagine that foreign code runs in your page, for some minutes. It may come from a hole in your own code, from a package, or from a script of another company. What does it get?',
      { figure: 'harm' },
      'There are two kinds of harm. The script can **carry the token away** and use it later, from anywhere. Or it can **misuse the page** while it is open. No place for the token prevents the second kind. But the first kind is much worse, and it can be prevented completely.',
      'The cookie has a price: a foreign page can make the browser send it. That is CSRF, and the guide before this one solves it, with one word in the cookie and a few lines on the server. XSS cannot be solved with a few lines. So we take the problem that we can solve.'
    ],
    stepsIntro: [
      'We go through the places, from the worst to the best, and then build the best one.'
    ],
    steps: [
      {
        title: 'see why localStorage is the hook in the hall',
        body: [
          { figure: 'places' },
          '`localStorage` is made for sharing: every script of your origin can read it, at any time, with one line. It stays when the browser is closed. For a colour theme this is right. For a key, each of these advantages is a disadvantage.',
          '`sessionStorage` ends with the tab, and that is the whole difference. A script in the tab reads it just as easily. And a second tab is not signed in, so people complain.',
          '"But then an attacker can do everything anyway" is often said at this point. While the page is open: nearly. After that: no. A token in a foreign hand works for three weeks, at night, for thousands of accounts at once, and your page sees nothing of it.'
        ]
      },
      {
        title: 'understand what memory can do, and what not',
        body: [
          'The access token is only in a variable, inside of a closed module. After a reload it is gone. So there is also a **refresh token**, in an `HttpOnly` cookie. At the start, the page calls `/renew`, the cookie goes along, and a new access token comes back. This is much better than a storage: nothing lies around.',
          'But try it from the side of the attacker, as our test does. The script cannot find the variable. So it replaces `window.fetch` with its own function and waits for the next request: there is the token, in the header. Or it does not wait at all, and calls `/renew` **itself**. The cookie goes along, and the answer contains a fresh token.',
          'So with memory, the attacker still gets access tokens as long as the page is open. What they do **not** get is the long one. When the page is closed, the stolen token ends after five minutes. This is a real gain. Choose this version if you cannot have a server of your own, and keep the life of the token short.'
        ]
      },
      {
        title: 'take the token out of the browser',
        body: [
          { figure: 'bff' },
          'If the token is not in the browser, nobody can take it from there. So put a small server between the page and the API: the **backend for the frontend**. It signs in with the sign-in service, keeps both tokens, and gives the browser only a long random number in a cookie. For each request, it looks up the number and adds the token.',
          'Since August 2026 there is an official text about this, RFC 10017, "OAuth 2.0 for Browser-Based Applications". It compares three ways, and **strongly recommends** this one for business applications. A version in the middle, where the server hands the access token to the page, and one with everything in the browser are described too, with what they lose.',
          'It is less work than it sounds. If you use Next.js or something like it, this server is there already. And the page becomes simpler: no renewing, no header, no question where the token is.'
        ]
      },
      {
        title: 'make the number worth nothing by itself',
        body: [
          'The number must be **impossible to guess**: 32 random bytes from `crypto`, and not a counter or the hash of a mail address. Make a **new** one at each sign-in. Otherwise somebody can put a known number into a browser before the sign-in, and share the session afterwards.',
          'In the database, store only a **hash** of it. Then a stolen copy of the database opens no session. And give it two ends: after 30 minutes without a request, and after 12 hours in any case. For a page with photos of cats, take weeks instead.',
          'The cookie line is the one from the guide about cookies: `__Host-`, `Secure`, `HttpOnly`, `SameSite=Lax`, no `Domain`. And the check of `Sec-Fetch-Site` stands before all routes. Without it, you have only exchanged one problem for another.'
        ]
      },
      {
        title: 'pass on only what the page needs',
        body: [
          'A server that passes on **every** address to the API is a door for everything the token allows. The page of the guides needs tours and places. So there is a list with these two. If a script asks for `/api/admin`, the answer is 404, although the token might be good for it.',
          'Then renew at the right moment. If the token ends in less than 30 seconds, get a new one **before** the request goes out. If ten requests come at once, they share one renewal. The guide on the API client shows the same idea for the browser. Here it stands on the server, once for all tabs.',
          'And answers with personal data get `cache-control: no-store`, so no cache on the way keeps them for the next person.'
        ]
      },
      {
        title: 'let each refresh token work only once',
        body: [
          { figure: 'family' },
          'Wherever the refresh token lives, it should **change with each use**. The old one is remembered as used. If it appears again later, there are two owners, and one of them is a thief. The server cannot tell which one. So it ends the whole **family**, and both must sign in.',
          'The real world makes this harder. An answer gets lost in a tunnel, and the page tries again with the old token. Two tabs renew at the same moment. Without care, honest people are thrown out. So a second use within some seconds gets **the same** new token again. This opens a small window for a thief, and you should know it.',
          'RFC 10017 asks for this for apps that hold the refresh token in the browser: rotate it, or tie it to a key of the browser.'
        ]
      },
      {
        title: 'be able to end it',
        body: [
          { figure: 'end' },
          'A JWT is practical: the API checks the signature and asks nobody. This is also its weakness. "Sign out everywhere" cannot reach it. Nobody can take back a signed letter. So either it lives for minutes, or the API has to ask somebody after all.',
          'With a session on the server, ending is **deleting a line**. One session for "sign out", all sessions of a person for "I have lost my phone", all of the last hour for a bad day. Do it after a change of the password as well. And tell the other tabs, so that they do not go on showing the names of guests: a `BroadcastChannel` message is enough.',
          { stepper: 'day' },
          'Do not stop here. While the page is open, a foreign script can still send requests. Against this help other things: a strict Content Security Policy, few scripts from others, a limit for changes per minute, and the password or a passkey once more before the really important steps.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Which way for which app?' },
      { table: { title: 'Begin at the top, and go down only with a reason', head: ['App', 'In the browser', 'Why'], rows: [['has its own server, or can have one', 'a session id in an `HttpOnly` cookie', 'no token to steal, ends at once'], ['only static files, API of the same company', 'the API itself sets the session cookie', 'often forgotten, and the simplest of all'], ['only static files, foreign API with OAuth', 'access token in memory, for minutes, refresh token with rotation', 'no server that could keep it'], ['app on the phone', 'the key store of the system', 'cookies are not needed there'], ['a tool for five people in the office', 'still not `localStorage`', 'it takes the same time to do it right']] } },
      'The second line deserves a second look. If page and API belong to you and live on the same site, you need **no tokens at all** in the browser, and no extra server. A session cookie is thirty years old, and for this case nothing better has come.'
    ],
    staffIntro: 'A senior answer adds four things: how to get out of `localStorage` without signing everybody out, what the extra server costs, cookies that are tied to one computer, and an honest list of what is left.',
    staffPoints: [
      { title: 'Getting out of `localStorage`', body: [
        'Ship the new sign-in first. Then, for some weeks, the page looks at the start whether there is an old token. If so, it sends it once to a special address, gets a session cookie for it, and **deletes the old one** from the storage. The server ends the old refresh token in the same step. After the longest life of a token, remove this address. Do not forget the page of an old version in an open tab: it still writes into the storage. So the server refuses old tokens from a fixed day on.'
      ] },
      { title: 'What the extra server costs', body: [
        'All requests now go through it. That is a few milliseconds, some memory, and one more thing that can fail at night. Large files should not go this way: let it create a **signed link** that works for a minute, and load the file directly. The sessions need a store that all copies of the server share, for example Redis. If it is down, nobody is signed in, so it is as important as the database.',
        { callout: { kind: 'staff', paras: ['Keep this server thin. It holds sessions and passes requests on. When it begins to know prices and rules, you have a second backend, and nobody wanted one.'] } }
      ] },
      { title: 'Cookies that are tied to one computer', body: [
        'Bad programs on a computer, unlike scripts in a page, can copy the file with the cookies, `HttpOnly` or not. Against this, Chrome has **Device Bound Session Credentials** since version 146, first on Windows. The browser has a key in the security chip and must prove from time to time that it still has it. A copied cookie ends after minutes. When this was written, only Chrome had announced it, so use it as an addition where a stolen session is really expensive, and never as a condition.'
      ] },
      { title: 'What is left', body: [
        'Say it openly in the review. With tokens on the server, a script can still read what the page shows, and act as the person while the page is open. The attack has become **shorter and louder**: it goes through your server, where you can see it. This is the reason for limits, for a log per session, and for the list "your devices" with a button behind each line, where people notice a stranger themselves.'
      ] }
    ],
    walks: [
      { label: 'sessions.js: numbers and what they stand for', lang: 'js',
        code: `import { randomBytes, createHash } from 'node:crypto';

const hash = id => createHash('sha256').update(id).digest('hex');

// The tokens stay here. The browser gets a random number that means nothing by itself.
export function createSessions({ store = new Map(), now = Date.now, idle = 30 * 60e3, longest = 12 * 3600e3 } = {}) {
  return {
    open(user, tokens) {
      const id = randomBytes(32).toString('base64url');
      store.set(hash(id), { user, tokens, opened: now(), seen: now() });   // only the hash is stored
      return id;
    },
    find(id) {
      const key = hash(id ?? ''), session = store.get(key);
      if (!session) return null;
      if (now() - session.seen > idle || now() - session.opened > longest) { store.delete(key); return null; }
      session.seen = now();
      return session;
    },
    close(id) { store.delete(hash(id ?? '')); },
    closeAll(user) { for (const [key, s] of store) if (s.user === user) store.delete(key); },
  };
}`,
        notes: [
          'A plain SHA-256 is enough here, because the number has 256 random bits and nobody can guess it. For passwords it would be wrong.',
          'The `Map` is for the example. In a real app this is a store that all servers share, and the tokens in it are encrypted.'
        ] },
      { label: 'backend.js: the server between page and API', lang: 'js',
        code: `import { createServer } from 'node:http';

const FORWARD = ['/tours', '/places'];                       // only what the page needs
const cookieOf = req => /(?:^|; )__Host-id=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
const line = (id, age) => \`__Host-id=\${id}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=\${age}\`;

// signIn(body) gives { user, tokens }, renew(tokens) gives new tokens, api is the address of the real API
export function createBackend({ sessions, signIn, renew, api, guard, now = Date.now }) {
  async function fresh(session) {
    if (session.tokens.ends - now() > 30e3) return session.tokens.access;
    session.renewing ??= renew(session.tokens).then(t => { session.tokens = t; }).finally(() => { session.renewing = null; });
    await session.renewing;                                  // ten requests at once: one renewal
    return session.tokens.access;
  }

  return createServer(async (req, res) => {
    const say = (status, body = '', headers = {}) => { res.writeHead(status, { 'cache-control': 'no-store', ...headers }); res.end(body); };
    try {
      if (!guard(req).ok) return say(403);
      let body = ''; for await (const part of req) body += part;

      if (req.method === 'POST' && req.url === '/sign-in') {
        const { user, tokens } = await signIn(body);
        sessions.close(cookieOf(req));                       // a new number after each sign-in
        return say(204, '', { 'set-cookie': line(sessions.open(user, tokens), 12 * 3600) });
      }
      if (req.method === 'POST' && req.url === '/sign-out') {
        sessions.close(cookieOf(req));
        return say(204, '', { 'set-cookie': line('', 0), 'clear-site-data': '"cache", "storage"' });
      }

      const session = sessions.find(cookieOf(req));
      if (!session) return say(401);
      if (req.url === '/me') return say(200, JSON.stringify({ user: session.user }));     // a name, never a token

      const path = req.url.replace(/^\\/api/, '');
      if (!FORWARD.includes(path.split('?')[0])) return say(404);
      const answer = await fetch(api + path, { method: req.method, headers: { authorization: \`Bearer \${await fresh(session)}\` }, body: body || undefined });
      say(answer.status, await answer.text());
    } catch { say(502); }
  });
}`,
        notes: [
          '`guard` is the check against foreign pages from the guide about cookies.',
          '`/me` gives a name and nothing else. The page needs it to say hello.',
          '`Clear-Site-Data` also empties the storage of the page. Think of drafts that somebody wants to keep.',
          'Left out: the sign-in with OAuth itself, a limit for the size of a body, and types of content. Take a library for the first one.'
        ] },
      { label: 'family.js: refresh tokens that work once', lang: 'js',
        code: `import { randomBytes } from 'node:crypto';

// Refresh tokens that work once. Used twice: somebody has a copy, so the whole family ends.
export function createFamilies({ now = Date.now, grace = 10e3 } = {}) {
  const tokens = new Map(), dead = new Set();
  const issue = family => { const token = randomBytes(24).toString('base64url'); tokens.set(token, { family, usedAt: null, next: null }); return token; };
  return {
    start: () => issue(randomBytes(8).toString('hex')),
    use(token) {
      const entry = tokens.get(token);
      if (!entry || dead.has(entry.family)) return { ok: false, why: 'unknown' };
      if (entry.usedAt !== null) {
        if (now() - entry.usedAt <= grace) return { ok: true, token: entry.next };     // the answer was lost, or two tabs
        dead.add(entry.family);
        return { ok: false, why: 'used twice' };
      }
      entry.usedAt = now();
      return { ok: true, token: entry.next = issue(entry.family) };
    },
  };
}`,
        notes: [
          'Usually your sign-in service does this, and you only switch it on. The code shows what the switch does.',
          'A copy that is used within ten seconds is not noticed. Make this time as short as your networks allow.'
        ] },
      { label: 'thief.js: the view from the other side', lang: 'js',
        code: `// What can a foreign script in the page carry away? For tests on your own page only.
export async function look({ window, renewUrl }) {
  const found = [];
  const note = (where, value) => { if (/tok_/.test(String(value))) found.push(where); };
  note('localStorage', JSON.stringify({ ...window.localStorage }));
  note('sessionStorage', JSON.stringify({ ...window.sessionStorage }));
  note('document.cookie', window.document.cookie);

  const real = window.fetch;                                 // from now on, every request passes here
  window.fetch = (url, options = {}) => { note('a request of the page', new Headers(options.headers).get('authorization')); return real(url, options); };
  if (renewUrl) note('a renewal of its own', await (await real(renewUrl, { method: 'POST' })).text());
  return found;
}`,
        notes: [
          'It looks into the storages, listens to `fetch`, and tries a renewal of its own. It sends nothing anywhere and only tells what it found.',
          'Run something like this against your own test page. The list that comes out is a better argument than any article.'
        ] },
      { label: 'token.test.js: good days and bad days', lang: 'js',
        code: `// @vitest-environment node
import { afterEach, describe, expect, test, vi } from 'vitest';
import { createServer } from 'node:http';
import { CookieJar, JSDOM } from 'jsdom';
import { createSessions } from './sessions.js';
import { createBackend } from './backend.js';
import { createFamilies } from './family.js';
import { look } from './thief.js';
import { guard } from '../cookie/guard.js';

const open = [];
const listen = async server => { open.push(server); await new Promise(r => server.listen(0, r)); return \`http://localhost:\${server.address().port}\`; };
afterEach(() => { while (open.length) open.pop().close(); });

async function setup({ now = Date.now } = {}) {
  const seen = [];
  const api = await listen(createServer((req, res) => { seen.push(req.headers.authorization); res.end('["old town"]'); }));
  const sessions = createSessions({ now });
  let n = 0;
  const renew = vi.fn(async () => { await new Promise(r => setTimeout(r, 20)); return { access: \`tok_\${++n}\`, ends: now() + 300e3 }; });
  const page = await listen(createBackend({ sessions, renew, api, guard, now, signIn: async user => ({ user, tokens: { access: 'tok_0', ends: now() + 300e3 } }) }));
  const signed = await fetch(page + '/sign-in', { method: 'POST', body: 'imre' });
  const line = signed.headers.get('set-cookie'), cookie = line.split(';')[0];
  return { seen, sessions, renew, page, line, cookie, get: (path, c = cookie) => fetch(page + path, { headers: { cookie: c } }) };
}

test('the browser gets a number, the API gets the token', async () => {
  const s = await setup();
  expect(s.line).toMatch(/^__Host-id=[\\w-]{43}; Path=\\/; Secure; HttpOnly; SameSite=Lax; Max-Age=43200$/);
  expect(await (await s.get('/me')).json()).toEqual({ user: 'imre' });
  expect(await (await s.get('/api/tours')).text()).toBe('["old town"]');
  expect(s.seen).toEqual(['Bearer tok_0']);
  expect((await s.get('/api/admin')).status).toBe(404);
  expect((await s.get('/api/tours', '__Host-id=guessed')).status).toBe(401);
});

test('ten requests with an old token: one renewal', async () => {
  let time = 1e12; const s = await setup({ now: () => time });
  time += 290e3;
  await Promise.all(Array.from({ length: 10 }, () => s.get('/api/tours')));
  expect(s.renew).toHaveBeenCalledTimes(1);
  expect(new Set(s.seen)).toEqual(new Set(['Bearer tok_1']));
});

test('signing out ends it at once, and a copy of the cookie is worthless', async () => {
  const s = await setup();
  const out = await fetch(s.page + '/sign-out', { method: 'POST', headers: { cookie: s.cookie } });
  expect(out.headers.get('set-cookie')).toMatch(/Max-Age=0$/);
  expect((await s.get('/me')).status).toBe(401);
});

test('sessions end after 30 quiet minutes, or when all are closed', () => {
  let time = 0; const sessions = createSessions({ now: () => time });
  const a = sessions.open('imre', {}), b = sessions.open('imre', {});
  time = 29 * 60e3; expect(sessions.find(a).user).toBe('imre');
  time = 40 * 60e3; expect(sessions.find(b)).toBe(null); expect(sessions.find(a)).not.toBe(null);
  sessions.closeAll('imre'); expect(sessions.find(a)).toBe(null);
});

test('a refresh token that is used twice ends the family', () => {
  let time = 0; const f = createFamilies({ now: () => time });
  const first = f.start(), second = f.use(first).token;
  time = 5e3; expect(f.use(first)).toEqual({ ok: true, token: second });      // lost answer: the same one again
  time = 60e3; expect(f.use(first)).toEqual({ ok: false, why: 'used twice' }); // the thief comes with the old one
  expect(f.use(second).ok).toBe(false);                                         // and the real page must sign in again
});

describe('what a foreign script finds', () => {
  const page = cookieJar => { const { window } = new JSDOM('', { url: 'https://tours.example/', cookieJar }); window.fetch = vi.fn(async url => new Response(url === '/renew' ? '{"access":"tok_new"}' : '[]')); return window; };

  test('localStorage: at once', async () => {
    const window = page(); window.localStorage.setItem('auth', 'tok_1');
    expect(await look({ window })).toEqual(['localStorage']);
  });
  test('memory: not by looking, but by listening and by asking', async () => {
    const window = page(); const token = 'tok_1';
    const found = await look({ window, renewUrl: '/renew' });
    expect(found).toEqual(['a renewal of its own']);
    await window.fetch('/tours', { headers: { authorization: \`Bearer \${token}\` } });
    expect(found).toEqual(['a renewal of its own', 'a request of the page']);
  });
  test('tokens on the server: nothing to carry away', async () => {
    const jar = new CookieJar();
    jar.setCookieSync('__Host-id=tok_1; Path=/; Secure; HttpOnly; SameSite=Lax', 'https://tours.example/');
    jar.setCookieSync('theme=dark', 'https://tours.example/');
    const window = page(jar);
    expect(window.document.cookie).toBe('theme=dark');
    const found = await look({ window });
    await window.fetch('/api/tours');
    expect(found).toEqual([]);
  });
});`,
        notes: [
          'These 8 tests passed with Vitest 5.1.2 and jsdom 31.3.0 on Node 24, with two real servers on the same computer.',
          'Not tested here: a real sign-in service, several servers with one store, and real browsers.'
        ] }
    ],
    demos: [
      {
        title: 'What does the script take home?',
        intro: 'Choose where the token lives. Then let the foreign script run, and close the page.',
        markup: `<div class="demo-controls"><label>Token lives in <select class="tk-place"><option value="local">localStorage</option><option value="memory">memory, with a refresh cookie</option><option value="server">our server, session cookie</option></select></label><button type="button" class="tk-look">Script looks around</button><button type="button" class="tk-wait">Script stays and listens</button><button type="button" class="tk-close">Close the page</button><button type="button" class="tk-reset">Start again</button></div>
          <div class="demo-stage"><ul class="tk-log"></ul></div><p class="demo-readout tk-read" aria-live="polite"></p>`,
        css: '.tk-log{list-style:none;margin:0;padding:0;display:grid;gap:8px;min-height:120px;align-content:start}.tk-log li{border:1px solid #8791a7;border-radius:8px;padding:7px 11px}.tk-log li.tk-bad{border-color:#f87171;border-width:2px}.tk-log li.tk-good{border-color:#4ade80;border-width:2px}:root[data-theme="light"] .tk-log li.tk-bad{border-color:#b91c1c}:root[data-theme="light"] .tk-log li.tk-good{border-color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s); let log, loot, closed;
          const add = (text, kind = '') => log.push(G.el('li', { class: kind && 'tk-' + kind }, text));
          function draw(text) { G.put($('.tk-log'), ...log); $('.tk-look').disabled = $('.tk-wait').disabled = $('.tk-close').disabled = closed; G.put($('.tk-read'), text); }
          function reset() { log = []; loot = ''; closed = false; draw('The page is open. Nothing has happened yet.'); }
          $('.tk-look').addEventListener('click', () => {
            const p = $('.tk-place').value;
            if (p === 'local') { loot = 'long'; add('localStorage.getItem("auth"): there it is, with the refresh token.', 'bad'); draw('The script has both tokens, after one line.'); }
            else { add(p === 'memory' ? 'Storages: empty. Cookies: nothing to see. The variable cannot be reached.' : 'Storages: empty. Cookies: nothing to see. There is no variable.', 'good'); draw('Looking around finds nothing.'); }
          });
          $('.tk-wait').addEventListener('click', () => {
            const p = $('.tk-place').value;
            if (p === 'server') { add('It listens to fetch: no header with a token. It can send requests from this page.', 'bad'); draw('No token. But the script can act as Imre while the page is open.'); }
            else { if (loot !== 'long') loot = p === 'local' ? 'long' : 'short'; add(p === 'local' ? 'It hears each request, and reads the storage again after each renewal.' : 'It calls /renew itself. The cookie goes along, and a fresh access token comes back.', 'bad'); draw(p === 'local' ? 'The script always has the newest tokens.' : 'The script has an access token, for five minutes. It can repeat this while the page is open.'); }
          });
          $('.tk-close').addEventListener('click', () => {
            closed = true; add('The page is closed.');
            const text = loot === 'long' ? 'The refresh token goes on working, on a foreign computer, for weeks.' : loot === 'short' ? 'The stolen token works for up to five more minutes. Then it is over.' : 'Nothing is left in foreign hands.';
            add(text, loot ? 'bad' : 'good'); draw(text);
          });
          $('.tk-reset').addEventListener('click', reset); $('.tk-place').addEventListener('change', reset); reset();
        },
        read: 'Do all three steps for each place. Only the last line is really different.'
      },
      {
        title: 'The family of refresh tokens',
        intro: 'Imre\'s page and a thief both have token 1. See who gets what, and when the server becomes suspicious.',
        markup: `<div class="demo-controls"><button type="button" class="tf-page">Page renews</button><button type="button" class="tf-thief">Thief renews with the copy</button><button type="button" class="tf-later">One minute later</button><button type="button" class="tf-reset">New sign-in</button></div>
          <div class="demo-stage"><div class="tf-row"></div><p class="tf-hands"></p></div><p class="demo-readout tf-read" aria-live="polite"></p>`,
        css: '.tf-row{display:flex;flex-wrap:wrap;gap:8px}.tf-token{border:2px solid #60a5fa;border-radius:8px;padding:7px 12px}.tf-token.tf-used{border-color:#8791a7;border-style:dashed}.tf-token.tf-dead{border-color:#f87171;text-decoration:line-through}:root[data-theme="light"] .tf-token{border-color:#1d4ed8}:root[data-theme="light"] .tf-token.tf-used{border-color:#64748b}:root[data-theme="light"] .tf-token.tf-dead{border-color:#b91c1c}.tf-hands{margin:12px 0 0}',
        js(root, G) {
          const $ = s => root.querySelector(s); let used, time, dead, page, thief;
          function draw(text) {
            G.put($('.tf-row'), ...used.map((u, i) => G.el('span', { class: 'tf-token' + (dead ? ' tf-dead' : u !== null ? ' tf-used' : '') }, 'token ' + (i + 1) + (dead ? '' : u !== null ? ', used' : ', valid'))));
            G.put($('.tf-hands'), 'The page holds token ' + (page + 1) + ', the thief holds token ' + (thief + 1) + '. Time: ' + time + ' s.'); $('.tf-page').disabled = $('.tf-thief').disabled = $('.tf-later').disabled = dead; G.put($('.tf-read'), text);
          }
          function use(who, n) {
            if (used[n] === null) { used[n] = time; used.push(null); return [used.length - 1, who + ' gets token ' + used.length + '.']; }
            if (time - used[n] <= 10) return [n + 1, 'Token ' + (n + 1) + ' was used ' + (time - used[n]) + ' seconds ago. This may be a lost answer, so ' + who.toLowerCase() + ' gets token ' + (n + 2) + ' again.'];
            dead = true; return [n, 'Token ' + (n + 1) + ' was used long ago. There are two owners. The whole family ends, and both must sign in.'];
          }
          function reset() { used = [null]; time = 0; dead = false; page = thief = 0; draw('Signed in. The thief has made a copy of token 1.'); }
          $('.tf-page').addEventListener('click', () => { let t; time += 2; [page, t] = use('The page', page); draw(t); });
          $('.tf-thief').addEventListener('click', () => { let t; time += 2; [thief, t] = use('The thief', thief); draw(t); });
          $('.tf-later').addEventListener('click', () => { time += 60; draw('A minute has passed.'); }); $('.tf-reset').addEventListener('click', reset); reset();
        },
        read: 'Try: page, one minute, thief. Then the other way round: thief, one minute, page. In both cases the theft is noticed, and in both cases Imre has to sign in again.'
      }
    ],
    mistakes: [
      { wrong: 'The JWT is signed, so `localStorage` is fine.', right: 'The signature protects against changes, not against copies. Whoever has it, is Imre.' },
      { wrong: 'We encrypt the token before we store it.', right: 'The key for it is in your page too, and so in reach of the script.' },
      { wrong: 'Cookies are unsafe because of CSRF.', right: 'CSRF is solved with `SameSite` and a check on the server. A stolen token is not.' },
      { wrong: 'With `HttpOnly`, XSS cannot hurt us.', right: 'It cannot take the cookie away. It can still act in the open page.' },
      { wrong: 'The token is in memory, so no script can get it.', right: 'It can listen to `fetch`, or call the renewal itself. The token must be short-lived.' },
      { wrong: '"Sign out" deletes the token in the browser.', right: 'Copies go on working. End the session on the server, then delete the cookie.' },
      { wrong: 'Our server passes every path on to the API.', right: 'Pass on only what this page needs, from a written list.' }
    ],
    say: [
      'I compare the places by what happens when foreign code runs in the page. In `localStorage` it takes the token with one line, and the token works for weeks from anywhere.',
      'Memory with a refresh cookie is better, but the script can listen to requests or ask for a new token itself. It ends some minutes after the page is closed.',
      'My first choice is a small server of our own. It keeps the tokens, and the browser has only a random session id in a cookie with `__Host-`, `HttpOnly`, `Secure` and `SameSite=Lax`. RFC 10017 recommends this strongly for business apps.',
      'This needs a check against CSRF, and it does not stop a script from acting while the page is open. For that I have a strict CSP, limits, and a second question before important steps. And I can end each session at once.'
    ],
    follow: [
      ['Our page is on `app.example` and the API on `api.other.example`. Can the cookie still work?', 'Not well. The API is another site, so its cookie is one of a third party, and Safari and Firefox block or separate those. I would put both under one site, `api.app.example`, or let our own server pass `/api` on. With that, the browser sees only one origin. CORS is then not needed either.'],
      ['How does this work with a WebSocket or a stream?', 'The cookie goes along when the connection is opened, so our server knows who it is. It must compare the `Origin` there. If the socket goes to another host, the page asks our server for a **ticket**: a value that works once and for 30 seconds, and goes into the address or the first message. And when a session is ended, the open sockets of this session are closed too. This is often forgotten.'],
      ['Can a Web Worker keep the token safe?', 'Safer than a variable in the page. The worker holds the refresh token and makes the requests, and scripts in the page cannot look into it. RFC 10017 mentions this for the refresh token. But a script in the page can still ask the worker to send a request, and it can start a whole new sign-in in a hidden frame if the sign-in service allows it. So it closes one door of three. With a server of our own, I would not do it.'],
      ['How do you keep people signed in for 30 days without a big risk?', 'I separate "we know you" from "you may do everything". The session lives for 30 days on this device, and is enough to see the tours. For changes of money, the password or the mail address, I ask for a passkey if the last one is older than, say, ten minutes. The server stores the time of the last strong sign-in in the session. People feel this as fair, because it happens only at important steps.'],
      ['How do you render a page on the server when the token is not in the browser?', 'This is the easy case. The cookie comes with the request for the page, so the server knows the person and gets the data before it sends the HTML. With a token in `localStorage` it would be impossible, because the server never sees it, and the page flickers from "please sign in" to the real content. I only take care that such a page is never stored in a shared cache.']
    ],
    quiz: [
      ['A script runs in your page for five minutes. Which is worse: a token in `localStorage` or a session cookie with `HttpOnly`?', 'The token. It can be used later and from anywhere. The cookie can only be misused while the page is open.'],
      ['The access token is in a closed variable. Name two ways to get it.', 'Replace `fetch` and read the header of the next request, or call the renewal and read the answer.'],
      ['What stands in the session cookie of a backend for the frontend?', 'A long random number. No name, no rights, no token.'],
      ['Why is only a hash of the number stored?', 'So that a stolen copy of the store opens no session.'],
      ['A refresh token comes for the second time, a minute after the first. What does the server do?', 'It ends the whole family, because there are two owners.'],
      ['Why does "sign out everywhere" not work with a JWT that lives for seven days?', 'The API checks only the signature and the date. Nobody asks whether it was ended.'],
      ['Page and API are on the same site and belong to you. What do you need?', 'Only a session cookie from the API. No tokens in the browser, and no extra server.']
    ],
    takeaways: [
      'Ask what happens on a bad day, not on a good one.',
      'Carried away is much worse than misused while open.',
      '`localStorage` and `sessionStorage`: never for keys.',
      'Memory helps, if the token lives for minutes.',
      'Best: no token in the browser, a random number in a cookie.',
      'A cookie needs the check against CSRF.',
      'Refresh tokens work once. Twice means: end the family.',
      'You must be able to end each session, now.'
    ],
    related: ['cookies-samesite-csrf', 'oauth-pkce-sso-logout', 'security-headers-csp', 'xss', 'frontend-api-client'],
    staff: [
      'Exchange old tokens for sessions quietly, and set a last day.',
      'Keep the extra server thin, and its store as safe as the database.',
      'Show people their devices, with a button behind each one.',
      'Ask once more before steps that cost something.'
    ],
    sources: [
      ['RFC 10017: OAuth 2.0 for Browser-Based Applications', 'https://www.rfc-editor.org/rfc/rfc10017.html'],
      ['OWASP: Session Management Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html'],
      ['OWASP: HTML5 Security Cheat Sheet, local storage', 'https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html'],
      ['MDN: Secure cookie configuration', 'https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/Cookies'],
      ['RFC 9700: Best Current Practice for OAuth 2.0 Security', 'https://www.rfc-editor.org/rfc/rfc9700.html'],
      ['MDN: Clear-Site-Data', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Clear-Site-Data'],
      ['Google: Protecting cookies with Device Bound Session Credentials', 'https://blog.google/security/protecting-cookies-with-device-bound-session-credentials/?hl=en']
    ],
    portal: {
      good: [
        'Compare places by what XSS gets. `localStorage`: token and refresh token, usable for weeks anywhere. Memory + `HttpOnly` refresh cookie: script can hook `fetch` or call the renewal, but only while the page is open. `HttpOnly` stops theft, not misuse.',
        'Default: backend for the frontend (RFC 10017, Aug 2026, strongly recommended for business apps). Browser holds a random id in a `__Host-` `HttpOnly; Secure; SameSite=Lax` cookie, server holds tokens, renews once for all requests, forwards an allowlist, ends sessions at once. Needs a CSRF check.'
      ],
      code: { lang: 'js', tags: ['security', 'auth'], src: "// Tokens stay on the server. The browser gets a number that means nothing by itself.\nimport { randomBytes, createHash } from 'node:crypto';\nconst hash = id => createHash('sha256').update(id).digest('hex');\n\nfunction createSessions({ store = new Map(), now = Date.now, idle = 30 * 60e3, longest = 12 * 3600e3 } = {}) {\n  return {\n    open(user, tokens) {\n      const id = randomBytes(32).toString('base64url');            // new at each sign-in\n      store.set(hash(id), { user, tokens, opened: now(), seen: now() });\n      return id;                                                   // __Host-id=…; Secure; HttpOnly; SameSite=Lax; Path=/\n    },\n    find(id) {\n      const key = hash(id ?? ''), s = store.get(key);\n      if (!s) return null;\n      if (now() - s.seen > idle || now() - s.opened > longest) { store.delete(key); return null; }\n      s.seen = now(); return s;\n    },\n    close(id) { store.delete(hash(id ?? '')); },\n    closeAll(user) { for (const [k, s] of store) if (s.user === user) store.delete(k); },   // \"I lost my phone\"\n  };\n}" }
    }
  });
})();
