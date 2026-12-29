(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('mfe-auth-bff-step-up', {
    schema: 3,
    id: 'mfe-auth-bff-step-up',
    track: 'design',
    order: 29,
    level: 'Hard',
    title: 'Authentication across remotes: BFF, single-flight refresh, and step-up for sensitive actions',
    concepts: ['microfrontends', 'security', 'auth', 'architecture'],
    verified: '2026-12-29',
    goal: 'After this guide you can design signing in for a page of several parts, in which no script ever gets a token, and in which dangerous actions need one more confirmation.',
    ask: ['Are all parts on the same domain?', 'Who does the sign-in: ourselves, or a service?', 'What is really dangerous: payment, address, password?', 'How long may someone stay signed in?'],
    plain: 'Six parts from six teams sit on one page. All need to know who is signed in, and all send requests. The first idea: the shell puts the token into `localStorage`, and everybody takes it from there. It works. But **every** script on the page can read it too: also the one from the advertising, and one that an attacker has smuggled in. How do you do it better?',
    start: {
      know: 'You know cookies with `HttpOnly`, what XSS and CSRF are, and that access tokens expire after some minutes.',
      need: 'The browser gets **no token at all**. A small server of your own keeps them, and the browser only gets a cookie with a random number that no script can read. All parts simply send requests to this server.'
    },
    words: [
      ['BFF', 'Backend for frontend: a small server only for this page.'], ['Access token', 'The key for the services. Valid for minutes.'], ['Refresh token', 'With it one gets a new access token.'], ['Session', 'What the server remembers of a signed-in person.'], ['XSS', 'A third-party script runs in your page.'], ['CSRF', 'Another site sends requests in the name of the person.'], ['Rotation', 'Each refresh token may be used only once.'], ['Lock', 'Only one may do it, the others wait.'], ['Step-up', 'Prove once more who you are, for one dangerous action.'], ['Passkey', 'Signing in with fingerprint or face instead of a password.'],
      ['PKCE', 'A one-time proof at sign-in, so that a stolen code is worthless.']
    ],
    big: [
      { figure: 'bff' },
      { ordered: ['No part sees a token.', 'Only requests from our own page.', 'Renew once, not twelve times.', 'One reaction when it is over.', 'Ask again when it matters.', 'Signing out.'] }
    ],
    lesson: [
      {
        title: 'No part sees a token',
        body: [
          { word: ['Access token', 'After signing in one gets this key. Anyone who has it **is** the person for the services, from any computer in the world.'] },
          { word: ['XSS', 'If it is in `localStorage`, one line of a third-party script is enough to take it away.'] },
          { word: ['BFF', 'So a small server of your own does the signing in. It keeps the tokens. The parts send their requests to it, and it adds the token and passes them on.'] },
          { word: ['Session', 'The browser only gets a cookie with a long random number, under which the server finds the session:'] },
          { lines: { title: 'The cookie', lang: 'text', rows: [
            ['__Host-sid=8f3c…;', 'Only a number. `__Host-` binds it to exactly this domain.'],
            ['HttpOnly;', 'No script can read it.'],
            ['Secure;', 'Only over HTTPS.'],
            ['SameSite=Strict;', 'It is not sent with requests that begin on other sites.'],
            ['Path=/', 'For all parts.']
          ] } },
          { play: { id: 'steal', title: 'Try it: what can a third-party script get?', js: "const page = { localStorage: { token: 'eyJ-very-secret' }, cookies: [{ name: 'sid', value: '8f3c', httpOnly: true }, { name: 'lang', value: 'en' }] };\nconst readable = p => p.cookies.filter(c => !c.httpOnly).map(c => c.name + '=' + c.value).join('; ');\nconsole.log('from localStorage:', page.localStorage.token);\nconsole.log('from the cookies: ', readable(page));", task: 'What can the script **still** do, although it cannot read the cookie?' } },
          'Be honest about the limit: as long as the page is open, a third-party script can send requests, and the browser adds the cookie. It only cannot take the key **away** with it. Against this helps a strict Content Security Policy.',
          { think: { q: 'Would it be safer to give each part its own token with few rights?', a: 'No. All parts run on the same page, and there each script can get at everything. The border between them only exists on the organisation chart.' } }
        ]
      },
      {
        title: 'What happens when signing in?',
        body: [
          '"The BFF gets the tokens." How does it get them, without the browser ever seeing one? Go through it once, step by step:',
          { ordered: ['The browser opens `/login`. The BFF makes up two random texts, `state` and a **secret**. It keeps both on the server.', 'It sends the browser on to the sign-in service. In the address there is `state`, and only the **fingerprint** (hash) of the secret.', 'The person signs in there. Your page never sees the password.', 'The service sends the browser back to `/callback?code=…&state=…`. The code is worth nothing by itself.', 'The BFF compares `state`. Then it exchanges the code for the tokens, directly from server to server, and shows the secret for this.', 'It puts the tokens into its store and gives the browser only the cookie with the number.'] },
          { word: ['PKCE', '"Proof Key for Code Exchange", spoken "pixy". The service calculates the fingerprint of the secret and compares it with step 2. So anyone who steals the code cannot do anything with it.'] },
          { play: { id: 'pkce', title: 'Try it: the proof', task: 'An attacker has the code and the fingerprint. What are they still missing?', js: "const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };   // a toy. In reality SHA-256.\nconst random = () => Math.random().toString(36).slice(2, 12);                                                        // in reality crypto.getRandomValues\nconst service = { codes: new Map(),\n  authorise(challenge) { const code = random(); this.codes.set(code, challenge); return code; },\n  exchange(code, verifier) {\n    const challenge = this.codes.get(code);\n    this.codes.delete(code);                              // each code only once\n    return challenge && hash(verifier) === challenge ? 'tokens' : 'refused';\n  },\n};\nconst secret = random() + random();\nconsole.log('thief:', service.exchange(service.authorise(hash(secret)), 'guessed'));\nconst code = service.authorise(hash(secret));\nconsole.log('BFF:  ', service.exchange(code, secret));\nconsole.log('again:', service.exchange(code, secret));" } },
          'What is `state` for? Without it an attacker could send you a link with **their** code. You would be signed in as the attacker without noticing it, and would enter your address in their account.',
          { think: { q: 'Why may the code be in the address, but a token not?', a: 'Addresses end up in the history, in logs and in the header `Referer`. The code is valid once, for a short time, and only together with the secret. A token would be valid for everybody who reads it.' } }
        ]
      },
      {
        title: 'Only from our own page',
        body: [
          { word: ['CSRF', 'The browser sends cookies by itself. So another site could contain a form that sends an order to you, and the cookie would go along.'] },
          '`SameSite=Strict` prevents most of this. But other subdomains, such as `blog.example.com`, count as the "same site". So the server also looks from where the request comes:',
          { play: { id: 'origin', title: 'Try it: let it in or not', js: "function allowed({ method, site, origin }) {\n  if (method === 'GET') return true;                       // reading changes nothing\n  if (site) return site === 'same-origin';                 // header Sec-Fetch-Site, set by the browser\n  return origin === 'https://example.com';                 // older browsers\n}\nconst cases = [['our own page', { method: 'POST', site: 'same-origin' }], ['blog.example.com', { method: 'POST', site: 'same-site' }],\n  ['other site', { method: 'POST', site: 'cross-site' }], ['old browser', { method: 'POST', origin: 'https://example.com' }]];\nfor (const [name, r] of cases) console.log(name.padEnd(17), allowed(r));", task: 'Why must a GET request never change anything?' } },
          'No script can falsify the header `Sec-Fetch-Site`. The browser sets it itself.',
          { think: { q: 'An attacker with a program of their own can write any header. Is the check worthless?', a: 'No. They do not have the cookie. The check is against **other sites in the browser of the person**, and there the browser sets the header.' } }
        ]
      },
      {
        title: 'Renew once',
        body: [
          { word: ['Refresh token', 'The access token expires after, say, ten minutes. With the refresh token, the server gets a new one, and the person notices nothing.'] },
          { word: ['Rotation', 'For safety each refresh token may be used only **once**. One gets a new one with it. If someone uses an old one, the service believes that it was stolen, and ends the whole session.'] },
          'Now a page with six parts loads. Twelve requests arrive at the same moment, and all notice: expired.',
          { word: ['Lock', 'If each one renews, the second one uses an old token, and the person is thrown out. So only one may renew. The others wait and **look again** afterwards:'] },
          { stepper: 'lock' },
          { play: { id: 'once', title: 'Try it: twelve at once', wait: 700, js: "const sleep = ms => new Promise(ok => setTimeout(ok, ms));\nfunction world(useLock) {\n  const store = { access: 'old', expired: true, refresh: 'r1', locked: false };\n  let valid = 'r1', n = 1, renewals = 0, kicked = false;\n  async function renew(token) {\n    renewals++; await sleep(20);\n    if (token !== valid) { kicked = true; return null; }          // used twice: looks like theft\n    valid = 'r' + ++n; return { access: 'new', refresh: valid };\n  }\n  async function tokenFor() {\n    while (true) {\n      if (!store.expired) return store.access;\n      if (useLock && store.locked) { await sleep(5); continue; }    // wait, then look again\n      store.locked = true;\n      const next = await renew(store.refresh);\n      if (next) Object.assign(store, next, { expired: false });\n      store.locked = false;\n      if (!next) return null;\n    }\n  }\n  return Promise.all(Array.from({ length: 12 }, tokenFor)).then(() => (useLock ? 'with lock:   ' : 'without lock:') + ' ' + renewals + ' renewals, thrown out: ' + kicked);\n}\nworld(false).then(console.log);\nworld(true).then(console.log);", task: 'Why must the lock live in the shared store, for example Redis, and not in the memory of one server?' } },
          { think: { q: 'What if the server that holds the lock crashes?', a: 'The lock expires by itself after a few seconds. Never set a lock without an end.' } }
        ]
      },
      {
        title: 'A part in an iframe',
        body: [
          'One of the six parts comes from another company and runs in an `<iframe>` on its own domain. Your cookie does not get there, and that is right. But it needs to know who the customer is. What do you give it?',
          { table: { title: 'Four ideas', head: ['Idea', 'Judgement'], rows: [
            ['the access token of the person', '**never**. The other company could then do everything on their behalf.'],
            ['a third-party cookie', 'many browsers block them'],
            ['its own sign-in in the window', 'possible, but the person signs in twice'],
            ['a **small token of its own**, made for this part', 'yes']
          ] } },
          'The BFF writes this small token. It names the recipient, is valid for a few minutes and allows exactly one thing:',
          { play: { id: 'small', title: 'Try it: a token for one part', task: 'Let someone use it for `orders:write`. And after six minutes?', js: "const KEY = 'only the server knows this';\nconst sign = text => { let h = 5381; for (const c of KEY + text) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };   // a toy. In reality HMAC.\nfunction make(claims) { const body = btoa(JSON.stringify(claims)); return `${body}.${sign(body)}`; }\nfunction check(token, { aud, scope, now }) {\n  const [body, seal] = token.split('.');\n  if (sign(body) !== seal) return 'forged';\n  const c = JSON.parse(atob(body));\n  return c.aud !== aud ? 'for someone else' : c.exp < now ? 'expired' : !c.scope.includes(scope) ? 'may not do this' : 'ok for ' + c.sub;\n}\nconst token = make({ sub: 'customer-7f3', aud: 'reviews', scope: ['reviews:write'], exp: 300 });\nconsole.log(check(token, { aud: 'reviews', scope: 'reviews:write', now: 60 }));\nconsole.log(check(token, { aud: 'payment', scope: 'reviews:write', now: 60 }));\nconsole.log(check(token, { aud: 'reviews', scope: 'orders:write', now: 60 }));\nconsole.log(check(token, { aud: 'reviews', scope: 'reviews:write', now: 400 }));" } },
          'Look at `sub`: not the customer number, but a number of its own for this partner. Two partners can then not compare their lists.',
          'How does the token get in? Not through the address of the `<iframe>`, because that ends up in logs.',
          'The window says "I am ready", you check its origin and send the token with `postMessage` to exactly this origin. When it expires, the window asks again. The window keeps it only in memory, never in `localStorage`.',
          { think: { q: 'The partner says: "Simply give us the session cookie, that is easier." What do you answer?', a: 'With it they could do everything the customer can do, until the session ends. A small token can do one thing for five minutes, and I can switch it off for this partner alone.' } }
        ]
      },
      {
        title: 'One reaction',
        body: [
          'At some point the session is really over. Six parts get the answer 401. If each one reacts itself, six dialogs open, or the page jumps to the sign-in while someone is typing.',
          'So there is **one** function for all requests. It comes from the shell, and all parts use it:',
          { play: { id: 'one', title: 'Try it: six times 401, one dialog', wait: 300, js: "let dialogs = 0, signedIn = false, waiting = null;\nconst server = async () => ({ status: signedIn ? 200 : 401 });\nconst askToSignIn = async () => { dialogs++; await new Promise(ok => setTimeout(ok, 30)); signedIn = true; };\n\nasync function api(path) {\n  const answer = await server(path);\n  if (answer.status !== 401) return answer.status;\n  waiting ??= askToSignIn().finally(() => { waiting = null; });       // only the first one opens it\n  await waiting;\n  return (await server(path)).status;                                  // once more\n}\nPromise.all(['a', 'b', 'c', 'd', 'e', 'f'].map(api)).then(r => console.log(r.join(' '), '| dialogs:', dialogs));", task: 'What if the person closes the dialog? What should `api` do then?' } },
          'The dialog is above the page. What someone has just typed remains.',
          { think: { q: 'How do the parts learn who is signed in?', a: 'From the shell as a small value: name and initials, nothing secret. Whether someone **may** do something is decided by the server with each request.' } }
        ]
      },
      {
        title: 'Ask again when it matters',
        body: [
          { word: ['Step-up', 'Some actions are so dangerous that the session is not enough: change the delivery address, the email, or pay. Perhaps the laptop is simply lying open on a table. So the person has to prove once more who they are.'] },
          { word: ['Passkey', 'This is best done with fingerprint or face. It takes a second, and it cannot be given away on a false page.'] },
          'A frequent mistake: after the confirmation "everything is open for five minutes". A third-party script then only has to wait. So confirm **one** action, with its values:',
          { play: { id: 'step', title: 'Try it: bound to one action', js: "const pending = new Map();\nlet n = 0;\nfunction ask(action, values) { const id = 'c' + ++n; pending.set(id, { action, values }); return id; }     // the SERVER remembers it\nfunction confirm(id, passkeyOk) {\n  const p = pending.get(id);\n  pending.delete(id);                                          // valid only once\n  if (!p) return 'refused: unknown or used already';\n  if (!passkeyOk) return 'refused: not confirmed';\n  return 'done: ' + p.action + ' ' + JSON.stringify(p.values);   // exactly what was shown\n}\nconst id = ask('new address', { city: 'Pune' });\nconsole.log(confirm(id, true));\nconsole.log(confirm(id, true));\nconsole.log(confirm('c99', true));", task: 'Why does `confirm` take the values from its memory and not from the request?' } },
          'The dialog belongs to the **shell**, and it shows in plain words what will happen: "Send orders to Pune from now on?"',
          'The parts only call `api()` and wait a little longer.',
          { demo: 0 },
          { think: { q: 'What if someone has no passkey?', a: 'Password once more plus a code, or a link by email. Weaker, but bound to this one action in the same way.' } }
        ]
      },
      {
        title: 'Signing out',
        body: [
          'Signing out sounds simple: delete the cookie. But the session on the server would go on living. Anyone who has a copy of the number would still get in.',
          { ordered: ['Delete the session **on the server**, and give the refresh token back to the sign-in service.', 'Delete the cookie.', 'Tell the other tabs with a `BroadcastChannel`.', 'Empty what is stored in the browser: `Clear-Site-Data: "cache", "storage"`.'] },
          'The other way round, the server also has to be able to end sessions: after a new password, all others.',
          { play: { id: 'out', title: 'Try it: both ways of signing out', js: "const sessions = new Map([['s1', 'Asha, laptop'], ['s2', 'Asha, phone']]);\nconst enter = sid => sessions.get(sid) ?? '401';\nconst copy = 's1';                                         // someone has a copy of the number\nlet cookie = null;                                         // only the browser forgets it\nconsole.log('cookie deleted, copy still works:', enter(copy));\nsessions.delete('s1');\nconsole.log('session deleted:', enter(copy));\nfor (const [sid, who] of sessions) if (who.startsWith('Asha')) sessions.delete(sid);   // new password\nconsole.log('sessions left:', sessions.size);", task: 'With a signed token without a session on the server (JWT in the cookie): how would you end it?' } },
          { demo: 1 },
          { think: { q: 'How long may a session last?', a: 'Two limits: for example 30 minutes without activity, and 12 hours altogether. For a shop much longer, since dangerous things need a step-up anyway.' } }
        ]
      }
    ],
    deeper: [
      { title: 'How the signing in itself runs', body: [
        'OpenID Connect with code and PKCE. The browser is sent to the sign-in service and comes back with a one-time code. The BFF exchanges it for tokens. Use a finished library for this.'
      ] },
      { title: 'Content Security Policy', body: [
        'It says which scripts may run at all. With a nonce per page, a smuggled-in one does not start. With many parts this is work, but it is the most important protection against XSS.'
      ] },
      { title: 'A mobile app', body: [
        'It does not use the BFF, but the services directly with tokens. It keeps them in the safe storage of the phone. So the services must be able to check tokens in any case.'
      ] },
      { title: 'Rights', body: [
        'Hiding a button is a courtesy. Each service checks itself whether this order belongs to this person. This is where the most frequent and most expensive mistakes are.'
      ] }
    ],
    walk: [
      'The heart of the BFF. `store` is a common store with locks, such as Redis:',
      { code: { label: 'bff.js', lang: 'js', src: "const sleep = ms => new Promise(ok => setTimeout(ok, ms));\n\nexport function createBff({ store, renew, callService, checkPasskey, dangerous, now = Date.now }) {\n  async function tokenFor(sid) {\n    while (true) {\n      const s = await store.get('s:' + sid);\n      if (!s) return null;\n      if (s.expires - 30_000 > now()) return s.access;             // 30 seconds of reserve\n      const free = await store.lock('l:' + sid, 10_000);           // for all servers, ends by itself\n      if (!free) { await sleep(20); continue; }                    // wait, then look again\n      try {\n        const again = await store.get('s:' + sid);\n        if (!again) return null;\n        if (again.expires - 30_000 > now()) return again.access;   // someone was quicker\n        const next = await renew(again.refresh);\n        if (!next) { await store.del('s:' + sid); return null; }\n        await store.set('s:' + sid, { ...again, ...next });\n        return next.access;\n      } finally {\n        await store.unlock('l:' + sid);\n      }\n    }\n  }\n\n  return async function handle({ method, path, body, headers }) {\n    const sid = /__Host-sid=([\\w-]+)/.exec(headers.cookie ?? '')?.[1];\n    if (method !== 'GET' && headers['sec-fetch-site'] !== 'same-origin') return { status: 403 };\n\n    if (path === '/confirm') {                                     // the second half of a step-up\n      const wish = await store.take('w:' + body.id);               // read and delete in one\n      if (!wish || wish.sid !== sid) return { status: 409 };\n      if (!(await checkPasskey(sid, body.id, body.proof))) return { status: 403 };\n      const access = await tokenFor(sid);\n      return access ? callService({ ...wish.request, access }) : { status: 401 };     // what was remembered\n    }\n    const access = sid && (await tokenFor(sid));\n    if (!access) return { status: 401 };\n    if (dangerous(method, path)) {\n      const id = crypto.randomUUID();\n      await store.set('w:' + id, { sid, request: { method, path, body } }, 120_000);\n      return { status: 428, body: { confirm: id, show: { path, body } } };\n    }\n    return callService({ method, path, body, access });\n  };\n}" } },
      'And the one function that all parts use:',
      { code: { label: 'api.js (from the shell)', lang: 'js', src: "export function createApi({ send, signIn, confirm }) {\n  let signingIn = null;\n  return async function api(request) {\n    let answer = await send(request);\n    if (answer.status === 401) {\n      signingIn ??= signIn().finally(() => { signingIn = null; });      // one dialog for all\n      if (!(await signingIn)) return answer;                            // closed: the part gets its 401\n      answer = await send(request);\n    }\n    if (answer.status === 428) {                                        // dangerous: ask the person\n      const proof = await confirm(answer.body);\n      if (!proof) return { status: 'cancelled' };\n      answer = await send({ method: 'POST', path: '/confirm', body: { id: answer.body.confirm, proof } });\n    }\n    return answer;\n  };\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['const again = await store.get(…)', 'After getting the lock, look once more.'],
        ["store.take('w:' + id)", 'A confirmation is valid only once.'],
        ['callService({ ...wish.request })', 'It does what was shown, not what is sent now.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Tokens in `localStorage` or in messages between the parts.', right: 'They stay on the server.' },
      { wrong: '"`HttpOnly`, so XSS is no problem."', right: 'The script can still send requests while the page is open.' },
      { wrong: 'Relying only on `SameSite`.', right: 'Subdomains count as the same site. Check `Sec-Fetch-Site`.' },
      { wrong: 'After a confirmation everything is open for five minutes.', right: 'One action, with the values that the server has remembered.' },
      { wrong: 'Signing out deletes only the cookie.', right: 'First the session on the server.' },
      { wrong: 'Handing a window on another site the access token of the person.', right: 'Make a small token: one recipient, one permission, five minutes, handed over by `postMessage` to a checked origin.' }
    ],
    say: [
      'No part sees a token. A small server of our own does the signing in, keeps the tokens, and gives the browser a cookie with a random number, `HttpOnly`, `Secure` and `SameSite=Strict`. For changes it also checks that the request comes from our own origin.',
      'I say openly what this does not solve: a third-party script can still send requests while the page is open. Against this I take a strict CSP and an extra confirmation for dangerous things.',
      'Refresh tokens are valid once. So there is a lock per session in the common store. One renews, the others wait and look again.',
      'For a step-up the server remembers the action with its values, the person confirms with a passkey, and the server carries out what it has remembered, once. Dialog and `api()` belong to the shell.'
    ],
    follow: [
      ['Does the BFF not become a bottleneck?', 'It only passes on, so a little machine handles thousands per second, and several can run side by side since the state lives in the shared store. If it fails, everything comes to a halt. So run at least two.'],
      ['How does it work with server rendering?', 'The page is drawn on the server with the same session. In Next.js, the BFF is often simply part of the app: route handlers and server functions.'],
      ['What if someone opens the page in two tabs?', 'Nothing special. Both have the same cookie, and the lock is on the server. This is a great advantage over tokens in the browser.'],
      ['How do you test the renewal?', 'With a pretended sign-in service that ends the session when a token is used twice. Then twelve requests at once to three servers. There must be exactly one renewal.'],
      ['How does the sign-in work with a BFF?', 'The BFF sends the browser to the sign-in service with `state` and the fingerprint of a secret. It gets a code back and exchanges it on the server for tokens, with the secret. The browser only gets a session cookie.'],
      ['How does a part in an iframe get rights?', 'The BFF makes a token only for this partner, with few rights and a short life. It is handed over by `postMessage` after the origin has been checked.']
    ],
    quiz: [
      ['Where do the tokens lie?', 'On the server, in the session.'],
      ['What does the browser get?', 'A cookie with a random number that no script can read.'],
      ['What can a third-party script still do?', 'Send requests as long as the page is open.'],
      ['Why a lock when renewing?', 'A refresh token is valid only once. Used twice, it looks like theft.'],
      ['What is a step-up bound to?', 'To one action with its values.'],
      ['What comes first when signing out?', 'Deleting the session on the server.'],
      ['What does PKCE protect against?', 'A stolen code. Without the secret it cannot be exchanged for tokens.']
    ],
    takeaways: [
      'Anyone who has no token cannot lose it.',
      'The server looks from where.',
      'One renews, all look again.',
      'One dialog for all parts.',
      'Confirm one thing, not five minutes.'
    ],
    figures: [
      {
        id: 'bff', viewBox: '0 0 360 180', title: 'Who has what?',
        desc: 'Browser parts with cookie; BFF with tokens; services.',
        caption: 'The tokens never cross the line in the middle.',
        svg: `<rect class="f-grey" x="4" y="10" width="112" height="160" rx="8"/>${T(60, 30, 'browser', 'd-dim d-small d-mid')}${['search', 'basket', 'account'].map((t, i) => B(14, 40 + i * 42, 92, 34, 'f-blue', t)).join('')}${A('M118 90 H156')}${T(138, 78, 'cookie', 'd-dim d-small d-mid')}${B(160, 50, 86, 80, 'f-green', 'BFF', 'has tokens')}${A('M248 90 H278')}${B(282, 30, 74, 50, 'f-grey', 'orders')}${B(282, 100, 74, 50, 'f-grey', 'stock')}`
      }
    ],
    steppers: [
      {
        id: 'lock', viewBox: '0 0 360 140', title: 'Three requests, one renewal',
        desc: 'All expired; first gets lock; others wait; look again; all have new.',
        svg: frames([[['expired', 'expired', 'expired'], 'r1', 'Three requests notice at the same moment: expired.'], [['renews', 'waits', 'waits'], 'r1, locked', 'The first one gets the lock. The others wait.'], [['new', 'waits', 'waits'], 'r2', 'It has the new tokens and stores them. The lock is free.'], [['new', 'new', 'new'], 'r2', 'The others look again, and find the new one. Nobody else renews.']].map(([r, s, t]) => [t, `${r.map((x, i) => B(8, 6 + i * 45, 130, 38, x === 'new' ? 'f-green' : x === 'renews' ? 'f-yellow' : 'f-grey', x)).join('')}${B(216, 40, 138, 58, 'f-blue', 'store', s)}${A('M142 68 H212')}`]))
      }
    ],
    demos: [
      {
        title: 'A third-party script is on the page',
        intro: 'Choose how it is built, and what the script tries.',
        markup: `<div class="demo-controls"><label>Built with <select class="fs-b"><option value="0">token in localStorage</option><option value="1">BFF and cookie</option><option value="2">BFF, cookie and step-up</option></select></label><label>The script <select class="fs-w"><option value="0">sends the token to the attacker</option><option value="1">reads the orders</option><option value="2">changes the delivery address</option></select></label></div><p class="demo-readout fs-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const R = [['Succeeds. The attacker is now signed in as this person, from anywhere, even tomorrow.', 'Succeeds.', 'Succeeds.'], ['Fails. There is no token on the page.', 'Succeeds, as long as the page is open. Nobody can take this away completely. A strict CSP prevents the script from starting.', 'Succeeds, as long as the page is open.'], ['Fails. There is no token on the page.', 'Succeeds, as long as the page is open.', 'Fails. A dialog of the shell appears: "Send orders to … from now on?" The person did not ask for this and closes it.']];
          const draw = () => G.put($('.fs-r'), R[+$('.fs-b').value][+$('.fs-w').value]); root.addEventListener('change', draw); draw();
        },
        read: 'No way of building makes everything impossible. Each one takes something away from the attacker.'
      },
      {
        title: 'Does this need a step-up?',
        intro: 'Too often is annoying, and then people confirm without reading.',
        markup: `<div class="demo-stage"><b class="su-q"></b></div><div class="demo-controls"><button type="button" data-a="0">The session is enough</button><button type="button" data-a="1">Confirm once more</button><button type="button" class="su-n">Next</button></div><p class="demo-readout su-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['Put a pen into the basket', 0, 'Harmless, and easily taken back.'], ['Change the email address', 1, 'With it you can take over the whole account.'], ['Look at old orders', 0, 'Reading. Annoying if it leaks, but the session covers it.'], ['Send to a new delivery address', 1, 'The classic way to order at the cost of others.'], ['Write a review', 0, 'It can be deleted.'], ['Delete the account', 1, 'Cannot be taken back.']]; let at = 0;
          const draw = () => { G.put($('.su-q'), Q[at][0]); G.put($('.su-r'), 'Case ' + (at + 1) + ' of ' + Q.length); };
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.su-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'Better confirm. ' : 'Not necessary. ')) + w); });
          $('.su-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Ask: what could someone do with the open laptop that cannot be taken back?'
      }
    ],
    prereqs: [['auth-token-storage', 'where to keep a token'], ['cookies-samesite-csrf', 'cookies and other sites'], ['mfe-cross-communication', 'how parts talk to each other']],
    related: ['auth-token-storage', 'cookies-samesite-csrf', 'oauth-pkce-sso-logout', 'mfe-cross-communication', 'mfe-partner-remote-checkout-sandbox'],
    staff: [
      'Keep the server thin, and give it one owner.',
      'Other companies: iframe, another domain.',
      'Support sessions name both people.',
      'Count sessions that end by a double refresh.'
    ],
    sources: [
      ['RFC 10017: OAuth 2.0 for Browser-Based Applications', 'https://www.rfc-editor.org/rfc/rfc10017.html'],
      ['RFC 9470: OAuth 2.0 Step Up Authentication Challenge Protocol', 'https://www.rfc-editor.org/rfc/rfc9470.html'],
      ['MDN: Sec-Fetch-Site', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Sec-Fetch-Site'],
      ['MDN: Set-Cookie, prefixes and SameSite', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie'],
      ['MDN: Clear-Site-Data', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Clear-Site-Data'],
      ['MDN: Web Authentication API', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Authentication_API'],
      ['OWASP: Cross-Site Request Forgery Prevention', 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html']
    ],
    portal: {
      good: ['BFF: the tokens lie in the session on the server, the browser gets a `__Host-` cookie (`HttpOnly; Secure; SameSite=Strict`), and changes need `Sec-Fetch-Site: same-origin`. A third-party script can no longer take a token away, but can still act while the page is open. Renew behind a lock in the **common store**, and look again afterwards.', 'A step-up is bound to **one action**: the server remembers action and values, a passkey confirms, and the server carries out what it has remembered, once. One `api()` from the shell handles 401 with one dialog. Signing out begins on the server.'],
      code: { lang: 'js', tags: ['bff', 'refresh token', 'step-up', 'passkey'], src: "async function tokenFor(sid) {\n  while (true) {\n    const s = await store.get(sid);\n    if (!s) return null;\n    if (s.expires - 30_000 > Date.now()) return s.access;\n    if (!(await store.lock(sid, 10_000))) { await sleep(20); continue; }   // wait, look again\n    try {\n      const again = await store.get(sid);\n      if (again.expires - 30_000 > Date.now()) return again.access;        // someone was quicker\n      const next = await renew(again.refresh);                              // valid only once\n      if (!next) { await store.del(sid); return null; }\n      await store.set(sid, { ...again, ...next });\n      return next.access;\n    } finally { await store.unlock(sid); }\n  }\n}" }
    }
  });
})();
