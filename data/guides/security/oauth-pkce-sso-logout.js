(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('oauth-pkce-sso-logout', {
    schema: 3,
    id: 'oauth-pkce-sso-logout',
    track: 'security',
    order: 5,
    level: 'Hard',
    title: 'OAuth 2.0 with PKCE, SSO and logout in a single-page app',
    concepts: ['security', 'auth', 'oauth', 'architecture'],
    verified: '2026-12-29',
    goal: 'After this guide you can explain step by step how "Sign in with …" works, what the three random values are for, and why signing out is harder than signing in.',
    ask: ['Is there a small server belonging to the app?', 'Which other apps use the same sign-in?', 'Does anybody use the app on a shared computer?', 'What should "Sign out" mean: this app, or all of them?'],
    plain: 'Your company has five apps and does not want five passwords. So one **service** does the signing in: Google, Okta, or one of your own. Your app sends people there, they sign in, and come back. The app learns "this is Asha", but it never sees the password. It sounds simple. But everything goes through the **address bar**, and anybody can write addresses. That is why there are three random values, and each prevents a different trick.',
    start: {
      know: 'You know what a cookie with `HttpOnly` is, and that a server can store something for a visitor.',
      need: 'Follow the path once: away, back with a **code**, exchange the code on the server. The app never gets the result through the address bar, only a voucher for it. And for each random value ask one question: what could somebody do **without** it?'
    },
    words: [
      ['OAuth 2.0', 'Rules by which one app gets limited access through another service.'], ['OpenID Connect', 'An addition to it that says **who** somebody is.'], ['Sign-in service', 'Knows the passwords and confirms who somebody is.'], ['Code', 'A voucher in the address, valid once and briefly.'], ['PKCE', 'A secret that proves: the same one who began is redeeming the code.'], ['state', 'Connects the return with this browser.'], ['nonce', 'Connects the id token with this sign-in.'], ['Id token', 'A signed note: who, for which app, until when.'], ['SSO', 'Signed in once, valid in all apps.'], ['Back channel', 'Server speaks to server, without a browser.'],
      ['Implicit flow', 'The old way: the token came back directly in the address. No longer allowed.'],
      ['Refresh token', 'A long-lived key with which one gets new access tokens.'],
      ['Rotation', 'Each refresh token is valid only once. With each use comes a new one.'],
      ['SAML', 'An older standard for signing in to companies, with XML.']
    ],
    big: [
      { figure: 'path' },
      { ordered: ['Away and back.', 'PKCE: a stolen code is worthless.', '`state` and `nonce`.', 'Check the note.', 'Signed in once, everywhere.', 'Really sign out.'] }
    ],
    lesson: [
      {
        title: 'Away and back',
        body: [
          { word: ['Sign-in service', 'It alone sees the password. Your app sends the browser there, with an address in which it says who is asking and where to go back to.'] },
          { word: ['OAuth 2.0', 'This is the set of rules for how the two talk to each other.'] },
          { word: ['OpenID Connect', 'It builds on this and adds the answer to "who is it?". For signing in, you nearly always use both together.'] },
          { stepper: 'trip' },
          { word: ['Code', 'The service does not send the result back directly, only a voucher: `/callback?code=abc`. It is valid once and for about a minute. Your **server** exchanges it for the real thing.'] },
          { play: { id: 'away', title: 'Try it: build the address', js: "const to = new URL('https://login.example/authorize');\nto.search = new URLSearchParams({\n  response_type: 'code',                        // please a voucher, no token\n  client_id: 'shop',                            // who is asking\n  redirect_uri: 'https://shop.example/callback', // registered there beforehand\n  scope: 'openid email',                         // what we would like to know\n});\nconsole.log(to.href);\nconst back = new URL('https://shop.example/callback?code=abc123');\nconsole.log('back with:', back.searchParams.get('code'));", task: 'Where does an address remain everywhere? Think of the history, logs, and what you copy to a colleague.' } },
          { think: { q: 'Why not send the result itself in the address?', a: 'Because addresses are remembered in many places. A used voucher in the history does no harm. A valid token would.' } }
        ]
      },
      {
        title: 'A stolen code is worthless',
        body: [
          'And if somebody steals the code before it is redeemed? For example an app on the phone that catches the address.',
          { word: ['PKCE', 'Pronounced "pixy". Before sending away, the server thinks up a secret (the verifier). Only its **hash** goes along. When redeeming, the server shows the secret itself. The service calculates: does it fit the hash?'] },
          { play: { id: 'pkce', title: 'Try it: without the secret, nothing', js: "// a toy hash for looking at. The real one is SHA-256\nconst hash = t => { let h = 7; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619) ^ (h >>> 13); return (h >>> 0).toString(16); };\nconst service = { codes: new Map() };\nfunction authorize(challenge) { service.codes.set('abc', challenge); return 'abc'; }\nfunction redeem(code, verifier) {\n  const challenge = service.codes.get(code);\n  service.codes.delete(code);\n  return challenge && hash(verifier) === challenge ? 'token for Asha' : 'refused';\n}\nconst verifier = 'long-random-text-81723';\nlet code = authorize(hash(verifier));\nconsole.log('in the address stand:', { code, challenge: hash(verifier) });\nconsole.log('thief: ', redeem(code, 'guessed'));\ncode = authorize(hash(verifier));\nconsole.log('server:', redeem(code, verifier));", task: 'The thief also sees the hash. Why does this not help?' } },
          { think: { q: 'Your server already has a secret of its own with the service. Is PKCE still needed?', a: 'Yes. The secret says "I am the shop". PKCE says "I am the one who began **this** sign-in". Today it is recommended for all apps.' } }
        ]
      },
      {
        title: 'Why the old way was given up: implicit flow',
        body: [
          'In older articles and projects you find `response_type=token`. There the service did not send a code but the **access token itself**, in the address after the `#`:',
          { code: { label: 'the old way', lang: 'text', src: 'https://app.example/callback#access_token=eyJhbGci…&expires_in=3600' } },
          { word: ['Implicit flow', 'It comes from the year 2012. At that time a page in the browser could not talk to another domain, because CORS was hardly available. So it could not exchange a code. The token had to come directly.'] },
          'What is bad about it?',
          { table: { title: 'Three problems', head: ['Problem', 'With a code and PKCE'], rows: [
            ['the token stands in the address: in the history, and foreign scripts on the page can read it', 'only a code stands there. It is valid for one minute and once.'],
            ['nobody checks for whom it was meant. A token from another app could be slipped in.', 'the secret of PKCE belongs to exactly this sign-in'],
            ['there may be no refresh token, so a hidden iframe had to fetch new ones', 'normal renewing']
          ] } },
          'Today browsers can do CORS, and the reason has gone. The current rules, **OAuth 2.1** and RFC 9700, no longer contain the implicit flow. So if you find it in a project: change it to `response_type=code` with PKCE. Usually this is one setting in the library.',
          { think: { q: 'Somebody says: "What stands after the `#` is not sent to the server, so it is safe." Is this right?', a: 'The first half is. But it is still in the history, and each script on the page can read `location.hash`.' } }
        ]
      },
      {
        title: 'state and nonce',
        body: [
          'The other direction: a thief does not steal your code but gives you **theirs**. They begin a sign-in, stop before the end, and send you the link `/callback?code=…`. You click, and you are signed in to **their** account. If you enter your card there, it is with them.',
          { word: ['state', 'So a random value goes along and is also put into a cookie. The service sends it back unchanged. If it does not fit the cookie of **this** browser, this browser did not begin.'] },
          { play: { id: 'state', title: 'Try it: a foreign link', js: "const cookies = {};                                                      // of your browser\nfunction begin() { cookies.attempt = 's-' + Math.random().toString(36).slice(2, 8); return cookies.attempt; }\nfunction callback(address) {\n  const state = new URL(address).searchParams.get('state'), mine = cookies.attempt;\n  delete cookies.attempt;                                               // once\n  return mine && state === mine ? 'on we go' : 'stop: you did not begin this';\n}\nconst mine = begin();\nconsole.log('own return:  ', callback('https://shop.example/callback?code=abc&state=' + mine));\nconsole.log('foreign link:', callback('https://shop.example/callback?code=evil&state=s-other'));", task: 'What if the comparison did not check `mine` and both were empty?' } },
          { word: ['nonce', 'The third value goes along as well and comes back **inside** the signed id token. So nobody can slip in a genuine note from another sign-in.'] },
          { table: { title: 'Three values, three tricks', head: ['Value', 'Without it'], rows: [
            ['`state`', 'somebody signs you in as themselves'],
            ['PKCE', 'somebody redeems your stolen code'],
            ['`nonce`', 'somebody slips in an old note']
          ] } },
          { think: { q: 'Where do the three values lie between going away and coming back?', a: 'In a cookie: `HttpOnly`, `Secure`, `SameSite=Lax`, for ten minutes. `Strict` would not work here, since the return comes from another site.' } }
        ]
      },
      {
        title: 'Check the note',
        body: [
          { word: ['Id token', 'When exchanging, the server gets a signed note (a JWT). Everybody can **read** it. That does not mean that it is genuine. So check five things:'] },
          { play: { id: 'five', title: 'Try it: five questions', js: "function check(t, { nonce, now }) {\n  if (!t.signatureOk) return 'signature is wrong';\n  if (t.iss !== 'https://login.example') return 'from another service';\n  if (t.aud !== 'shop') return 'meant for another app: ' + t.aud;\n  if (t.exp <= now) return 'expired';\n  if (t.nonce !== nonce) return 'from another sign-in';\n  return 'signed in: ' + t.sub;\n}\nconst good = { signatureOk: true, iss: 'https://login.example', aud: 'shop', exp: 900, nonce: 'n1', sub: 'asha' };\nfor (const wrong of [{}, { aud: 'game' }, { exp: 100 }, { nonce: 'old' }, { signatureOk: false }]) console.log(check({ ...good, ...wrong }, { nonce: 'n1', now: 500 }));", task: 'A small game also uses this service. What could its maker do if you did not check `aud`?' } },
          'For the signature: **you** determine the method. The note itself names one in `alg`, but one does not ask the suspect. Otherwise somebody writes `none`. So take a well-known library for this, such as `jose`.',
          'Then: the tokens stay on the server. The browser only gets a session cookie. And finally the server sends it on to a clean address, so that no `?code=…` remains.',
          { think: { q: 'After signing in, one should get back to where one was: `?returnTo=/basket`. Which trap lies here?', a: '`returnTo=//evil.example` also begins with a slash, but leads to another site. So build the full address with `new URL(…)` and compare the origin.' } }
        ]
      },
      {
        title: 'Staying signed in: refresh tokens',
        body: [
          'The access token is only valid for a short time, often 5 to 60 minutes. If it is stolen, the damage is limited. But nobody wants to sign in anew every hour.',
          { word: ['Refresh token', 'A second, long-lived key. It opens no door at the API. One can only do one thing with it: get a new access token from the service.'] },
          'So it is the most valuable thing of all. Whoever has it stays signed in for weeks. Therefore it belongs on **your server** and never in `localStorage`.',
          'What if it is stolen nevertheless? For this there is a clever trick:',
          { word: ['Rotation', 'Each refresh token is valid **once**. Using it, one gets a new access token **and** a new refresh token. If the old one appears again, somebody has copied it.'] },
          { play: { id: 'rotate', title: 'Try it: the thief is noticed', task: 'Let the thief be quicker than Asha. Who notices it then, and what happens?', js: "let family = { valid: 'r1', used: new Set(), alive: true }, n = 1;\nfunction refresh(token) {\n  if (!family.alive) return 'refused: please sign in again';\n  if (family.used.has(token)) {                               // an old one comes a second time\n    family.alive = false;\n    return 'ALARM: used twice. All tokens of this sign-in are now invalid.';\n  }\n  if (token !== family.valid) return 'refused: unknown';\n  family.used.add(token);\n  family.valid = 'r' + ++n;\n  return 'new access token, new refresh token ' + family.valid;\n}\nconsole.log('Asha,  r1:', refresh('r1'));\nconsole.log('Asha,  r2:', refresh('r2'));\nconsole.log('thief, r1:', refresh('r1'));                     // had copied it earlier\nconsole.log('Asha,  r3:', refresh('r3'));" } },
          'Asha has to sign in once more. That is annoying, but the thief is out. Nobody knows which of the two is the real one, so both lose.',
          'A trap in practice: two requests of your server notice at the same time that the token has expired. Both use `r1`. The second one triggers the alarm. So renew only **once** per session at a time, with a lock, and let the others wait for the result.',
          { think: { q: 'Where is the refresh token when somebody signs out?', a: 'Tell the service that it is invalid (`revocation_endpoint`), and delete it with the session. Otherwise it goes on being valid somewhere.' } }
        ]
      },
      {
        title: 'Signed in once, everywhere',
        body: [
          { word: ['SSO', '"Single sign-on". You open the second app and are signed in without typing anything. How? Not because the apps know each other.'] },
          'The **service** has set its own cookie in your browser. The second app sends you there just as the first did. The service recognises you, does not ask, and sends you straight back. It takes less than a second.',
          { demo: 0 },
          'So there are now **several** sessions: one at the service, and one in each app. This is exactly why signing out becomes difficult.',
          { think: { q: 'Could the app do this trip in a hidden iframe, so that one sees nothing?', a: 'This used to be usual. But many browsers block the cookie of the service there, as it counts as a third party. So do it with the whole page.' } }
        ]
      },
      {
        title: 'And what is SAML?',
        body: [
          'In large companies you hear: "Our customers need SAML." This is the older brother of OpenID Connect, from the year 2005. The idea is the same: away to the sign-in service, back with a signed note.',
          { word: ['SAML', 'The note is an XML document, the **assertion**. The browser carries it back in a form that is sent by itself (`POST`).'] },
          { table: { title: 'Two standards for the same thing', head: ['', 'OpenID Connect', 'SAML'], rows: [
            ['note', 'JSON (JWT), short', 'XML, several kilobytes'],
            ['way back', 'an address with a code', 'a form with the whole note'],
            ['made for', 'web, phone apps, APIs', 'websites in companies'],
            ['who uses it?', 'nearly everything new', 'many companies and universities, for years to come'],
            ['names', 'client, provider', 'service provider (**SP**, that is you), identity provider (**IdP**)']
          ] } },
          'What does this mean for you as a frontend developer? Less than one fears. All of it happens on the server. You only have to know three things:',
          { ordered: ['The way back is a **POST** from another website. A session cookie with `SameSite=Lax` is not sent along with it. So everything that you need for checking must lie in a cookie with `SameSite=None; Secure`, or on the server.', 'One can begin at the **other** side: the person clicks on your app in the portal of the company. The note then arrives without you having asked for it. So there is no `state` of yours. Many products forbid this or answer it by starting a sign-in of their own.', 'Never check the signature yourself. XML signatures have many traps. Take a service that stands in between.'] },
          'Most products do it like this: your app only speaks OpenID Connect with a service such as Keycloak, Auth0 or WorkOS. This one translates to SAML for the customers who need it.',
          { think: { q: 'A new customer wants to sign in with SAML. Do you rebuild your sign-in?', a: 'No. I connect their service to the one in between. My app continues to speak OpenID Connect.' } }
        ]
      },
      {
        title: 'Really sign out',
        body: [
          'Asha clicks "Sign out" in the library and leaves. The next person clicks "Sign in" and is signed in as Asha, without a password. Why? The session of the app is gone, but that of the **service** is not.',
          { ordered: ['**This app**: delete the session on the server, and the cookie.', '**The service**: send the browser to its end address (`end_session_endpoint`).', '**The other apps**: they have to be told.'] },
          { word: ['Back channel', 'For the third, the service calls the server of each app directly: "the session with the number `sid` is over", signed. That works even if the browser has long been closed.'] },
          { play: { id: 'out', title: 'Try it: who still thinks you are there?', js: "const service = new Set(['sid1']);\nconst apps = { shop: new Map([['sess-a', 'sid1']]), mail: new Map([['sess-b', 'sid1']]) };\nconst who = () => 'service ' + (service.size ? 'yes' : 'no') + ', shop ' + (apps.shop.size ? 'yes' : 'no') + ', mail ' + (apps.mail.size ? 'yes' : 'no');\nconsole.log('before:               ', who());\napps.shop.delete('sess-a');\nconsole.log('only this app:        ', who());\nservice.delete('sid1');\nconsole.log('also the service:     ', who());\nfor (const app of Object.values(apps)) for (const [s, sid] of app) if (sid === 'sid1') app.delete(s);   // back channel\nconsole.log('the others were told: ', who());", task: 'Why must the session in each app remember the `sid` for this?' } },
          'And if the call does not arrive? Then the session must also expire by itself, for example after 30 minutes without activity.',
          { demo: 1 },
          { think: { q: 'Should "Sign out" always sign one out everywhere?', a: 'On shared computers yes. On one\'s own laptop it would be annoying to be thrown out of the mail as well. Ask: "Only here, or everywhere?"' } }
        ]
      }
    ],
    deeper: [
      { title: 'Without a server of your own', body: [
        'A pure browser app can do all this itself, too, with PKCE. But then the tokens lie in the browser, where every script can use them. A small server (BFF) in between is safer.'
      ] },
      { title: 'Id token or access token?', body: [
        'The id token says **who** it is, and is meant for your app. The access token opens a door at an **API**. Do not send the id token to APIs, and do not look into the access token.'
      ] },
      { title: 'If the session ends while writing', body: [
        'Never simply redirect: the text would be gone. Show "Please sign in again" in a small window, and then send the same request once more.'
      ] },
      { title: 'And passkeys?', body: [
        'They replace the password **at the service**. The way there and back remains exactly the same.'
      ] }
    ],
    walk: [
      'Beginning, on the server:',
      { code: { label: 'begin.js', lang: 'js', src: "import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';\n\nconst random = () => randomBytes(32).toString('base64url');\n\nexport function begin({ authorize, clientId, home }, returnTo) {\n  const attempt = { state: random(), nonce: random(), verifier: random(), returnTo: safeReturn(returnTo, home) };\n  const to = new URL(authorize);\n  to.search = new URLSearchParams({\n    response_type: 'code', client_id: clientId, scope: 'openid',\n    redirect_uri: `${home}/callback`,\n    state: attempt.state,\n    nonce: attempt.nonce,\n    code_challenge: createHash('sha256').update(attempt.verifier).digest('base64url'),   // only the hash\n    code_challenge_method: 'S256',\n  });\n  return { location: to.href, attempt };         // attempt: into a cookie, HttpOnly, SameSite=Lax, 10 minutes\n}\n\nexport function safeReturn(wish, home) {\n  try {\n    const url = new URL(wish ?? '/', home);\n    return url.origin === new URL(home).origin ? url.pathname + url.search : '/';\n  } catch { return '/'; }\n}" } },
      'Coming back, and the message for signing out:',
      { code: { label: 'callback.js', lang: 'js', src: "const same = (a, b) => {\n  const x = Buffer.from(String(a ?? '')), y = Buffer.from(String(b ?? ''));\n  return x.length > 0 && x.length === y.length && timingSafeEqual(x, y);\n};\n\n// exchange(code, verifier) asks the service; verify(jwt) checks signature, iss, aud and exp (library: jose)\nexport async function callback({ query, attempt }, { exchange, verify, sessions }) {\n  if (!attempt || !same(query.state, attempt.state)) return { status: 400, why: 'not begun here' };\n  if (query.error) return { status: 302, to: '/?signin=cancelled' };\n  const tokens = await exchange(query.code, attempt.verifier);\n  const who = await verify(tokens.id_token);\n  if (!same(who.nonce, attempt.nonce)) return { status: 400, why: 'another sign-in' };\n  const id = random();                                                     // a new session, always\n  await sessions.set(id, { user: who.sub, sid: who.sid, tokens });         // the tokens stay here\n  return { status: 302, to: attempt.returnTo, session: id };\n}\n\nconst LOGOUT = 'http://schemas.openid.net/event/backchannel-logout';\n\nexport async function onLogout(jwt, { verify, sessions }) {                // called by the service, no browser\n  const note = await verify(jwt);\n  if (!note.events?.[LOGOUT] || note.nonce !== undefined || !note.sid) return { status: 400 };\n  for (const [id, session] of await sessions.all()) if (session.sid === note.sid) await sessions.delete(id);\n  return { status: 200 };\n}" } },
      { lines: { title: 'What to notice', lang: 'js', rows: [
        ['x.length > 0', 'Two empty values must not count as equal.'],
        ['const id = random()', 'A new session number after signing in, never a taken-over one.'],
        ['note.nonce !== undefined', 'So nobody can pass off an id token as a sign-out message.']
      ] } }
    ],
    mistakes: [
      { wrong: '`response_type=token`: the token in the address.', right: 'Code with PKCE.' },
      { wrong: 'Unpacking the id token and believing it.', right: 'Check signature, issuer, app, expiry, nonce.' },
      { wrong: 'Leaving out `state`, "since we have PKCE".', right: 'Each of them prevents a different trick.' },
      { wrong: '`returnTo.startsWith("/")`', right: '`//evil.example` begins like this, too. Compare the origin.' },
      { wrong: '"Sign out" only deletes the cookie of the app.', right: 'Delete the session on the server, and on shared computers also at the service.' },
      { wrong: '`response_type=token` in a new project.', right: 'The implicit flow has been abolished. Take `code` with PKCE.' },
      { wrong: 'A refresh token in `localStorage`.', right: 'Every script on the page could copy it, and it is valid for weeks. Keep it on the server.' }
    ],
    say: [
      'I use the authorization code flow with PKCE. The server makes `state`, `nonce` and a verifier, puts them in a short-lived cookie, and sends the browser to the sign-in service. Only the hash of the verifier goes along.',
      'On return, `state` shows that this browser began. PKCE makes a stolen code worthless. In the id token I check signature, issuer, app, expiry and `nonce`, with a method that I determine.',
      'The tokens stay on the server, and the browser gets a session cookie. SSO works because the service has its own cookie and sends the next app straight back.',
      'Signing out has three levels: this app, the service, and the other apps, which are told by the back channel. And everything also expires by itself.'
    ],
    follow: [
      ['What if the person clicks "Cancel" at the service?', 'Then `?error=access_denied` comes back instead of a code. Show the start page and a friendly sentence, no error page.'],
      ['Two tabs begin a sign-in at the same time. Does that break?', 'If there is only one cookie, the second overwrites the first. So put the first characters of `state` into the name of the cookie. Then each has its own.'],
      ['How do you test it?', 'With a small fake service in the test that signs with its own key. Then try each trick: wrong state, wrong nonce, another app, expired, no signature.'],
      ['How long is a session valid?', 'Two limits: 30 minutes without activity, and for example 12 hours in total. For a bank less, for a news page more.'],
      ['What was the implicit flow, and why is it gone?', 'The token came back directly in the address. It was in the history and readable for scripts. Today browsers can exchange a code themselves, with PKCE.'],
      ['What is refresh token rotation?', 'Each refresh token is valid once. If an old one comes again, somebody has copied it, and the whole sign-in becomes invalid.'],
      ['What do you know about SAML?', 'An older standard with XML, common in companies. The note comes back as a form POST. I let a service in between translate it to OpenID Connect.']
    ],
    quiz: [
      ['What comes back in the address?', 'A code, a voucher valid once.'],
      ['What does PKCE protect against?', 'Somebody redeems a stolen code.'],
      ['What does `state` protect against?', 'Somebody signs you in to their account by a link.'],
      ['Which five things do you check in the id token?', 'Signature, issuer, app, expiry, nonce.'],
      ['Why does the second app not ask for a password?', 'The service recognises you by its own cookie.'],
      ['What are the three levels of signing out?', 'This app, the service, the other apps.'],
      ['Two requests use the same refresh token at the same time. What happens with rotation?', 'The second one looks like a theft, and the person is signed out. So renew only once per session at a time.']
    ],
    takeaways: [
      'A voucher in the address, never the token.',
      'Three values, three tricks.',
      'Reading is not checking.',
      'Tokens belong on the server.',
      'Signing out has three levels.'
    ],
    figures: [
      {
        id: 'path', viewBox: '0 0 360 190', title: 'Above through the browser, below from server to server',
        desc: 'Browser goes to service, back with code; server exchanges code for tokens.',
        caption: 'Only the voucher goes through the browser. The real thing never leaves the servers.',
        svg: `${B(4, 14, 96, 54, 'f-blue', 'browser')}${B(246, 14, 110, 54, 'f-yellow', 'sign-in', 'service')}${B(4, 126, 96, 54, 'f-green', 'our server')}${A('M102 32 H242')}${A('M244 54 H104')}${T(172, 24, 'sign in, please', 'd-dim d-small d-mid')}${T(172, 72, 'back with code', 'd-dim d-small d-mid')}${A('M52 70 V122')}${T(76, 102, 'code', 'd-dim d-small d-mid')}${A('M102 144 L270 72')}${A('M296 72 L104 164')}${T(262, 134, 'code for tokens', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'trip', viewBox: '0 0 360 130', title: 'The trip',
        desc: 'Click; at service; back with code; exchanged.',
        svg: frames([['shop.example', 'Sign in', 'f-blue', 'Asha clicks "Sign in" in your shop.'], ['login.example', 'password', 'f-yellow', 'Now Asha is on the page of the service. Look at the address: your app sees nothing here.'], ['shop.example/callback', '?code=abc', 'f-blue', 'Back at your place. In the address there is a voucher.'], ['shop.example/basket', 'Hello Asha', 'f-green', 'Your server has exchanged the voucher and sends the browser on to a clean address.']].map(([u, c, k, t]) => [t, `<rect class="f-grey" x="30" y="8" width="300" height="114" rx="10"/><rect class="f-yellow" x="44" y="18" width="272" height="24" rx="6"/>${T(180, 35, u, 'd-dim d-small d-mid')}${B(110, 56, 140, 50, k, c)}`]))
      }
    ],
    demos: [
      {
        title: 'Leave a check out',
        intro: 'A thief tries three tricks. Which one works if something is missing?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="oa" value="s" checked> check state</label><label><input type="checkbox" class="oa" value="p" checked> PKCE</label><label><input type="checkbox" class="oa" value="a" checked> check aud</label></div><div class="demo-stage"><ul class="oa-l"></ul></div><p class="demo-readout oa-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const h = new Set([...root.querySelectorAll('.oa:checked')].map(x => x.value)); const T = [['s', 'Sends you a link with their own code', 'you are in their account and enter your card there'], ['p', 'Steals your code on the way', 'they redeem it and are signed in as you'], ['a', 'Takes a genuine note from their own small game', 'they are signed in as you in this shop']]; const bad = T.filter(t => !h.has(t[0])); $('.oa-l').replaceChildren(...T.map(([k, what, result]) => { const li = document.createElement('li'); li.textContent = what + ': ' + (h.has(k) ? 'refused' : 'WORKS, ' + result); return li; })); G.put($('.oa-r'), bad.length ? bad.length + ' of 3 tricks work.' : 'All three are refused.'); }
          root.addEventListener('change', draw); draw();
        },
        read: 'Each check stops exactly one trick. No one of them replaces another.'
      },
      {
        title: 'In the library',
        intro: 'Asha has signed out and left. Now somebody else clicks "Sign in".',
        markup: `<div class="demo-controls"><label>"Sign out" has done <select class="lb-s"><option value="0">only deleted the cookie in the browser</option><option value="1">also the session on our server</option><option value="2">also the one at the service</option><option value="3">also told the other apps</option></select></label></div><div class="demo-stage"><ul class="lb-l"></ul></div><p class="demo-readout lb-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const n = +$('.lb-s').value; const p = [n < 1 && 'A copied cookie still works.', n < 2 && '"Sign in" lets the next person straight in as Asha.', n < 3 && 'The mail app in the other tab is still open.'].filter(Boolean); $('.lb-l').replaceChildren(...(p.length ? p : ['Nothing is open any more.']).map(x => { const li = document.createElement('li'); li.textContent = x; return li; })); G.put($('.lb-r'), p.length ? 'Still open: ' + p.length + '.' : 'Really signed out.'); }
          root.addEventListener('change', draw); draw();
        },
        read: 'Each level closes one more gap.'
      }
    ],
    prereqs: [['auth-token-storage', 'where tokens may lie'], ['cookies-samesite-csrf', 'cookies and forged requests']],
    related: ['auth-token-storage', 'cookies-samesite-csrf', 'mfe-auth-bff-step-up', 'mfe-cross-device-upgrade-flow', 'security-headers-csp'],
    staff: [
      'Fetch keys again for an unknown `kid`, but once a minute at most.',
      'Write the three clocks next to each other.',
      'The logout note makes it fast, the clock makes it certain.',
      'Take a certified library, and test the attacks yourself.'
    ],
    sources: [
      ['RFC 9700: Best Current Practice for OAuth 2.0 Security', 'https://www.rfc-editor.org/rfc/rfc9700'],
      ['RFC 7636: Proof Key for Code Exchange', 'https://www.rfc-editor.org/rfc/rfc7636'],
      ['RFC 9207: Issuer Identification in the Authorization Response', 'https://www.rfc-editor.org/rfc/rfc9207'],
      ['OpenID Connect Core 1.0', 'https://openid.net/specs/openid-connect-core-1_0.html'],
      ['OpenID Connect RP-Initiated Logout 1.0', 'https://openid.net/specs/openid-connect-rpinitiated-1_0.html'],
      ['OpenID Connect Back-Channel Logout 1.0', 'https://openid.net/specs/openid-connect-backchannel-1_0.html'],
      ['Microsoft: third-party cookies blocked in browsers', 'https://learn.microsoft.com/entra/identity-platform/reference-third-party-cookies-spas']
    ],
    portal: {
      good: ['Code with PKCE: `state` shows that this browser began (otherwise a link signs you in as the attacker), the **verifier** makes a stolen code worthless (only its hash travels), and `nonce` ties the id token to this sign-in. Exchange from server to server. Check signature with **our** method, `iss`, `aud`, `exp`, `nonce`. The tokens stay on the server.', 'SSO is the cookie of the service. So signing out has three levels: the own session on the server, the service (`end_session_endpoint`), and the other apps by a signed **back-channel** message with `sid`. For `returnTo`, build the full address and compare the origin.'],
      code: { lang: 'js', tags: ['oauth', 'pkce', 'oidc', 'sso'], src: "import { createHash, randomBytes } from 'node:crypto';\nconst random = () => randomBytes(32).toString('base64url');\n\nexport function begin({ authorize, clientId, home }) {\n  const attempt = { state: random(), nonce: random(), verifier: random() };\n  const to = new URL(authorize);\n  to.search = new URLSearchParams({\n    response_type: 'code', client_id: clientId, scope: 'openid',\n    redirect_uri: `${home}/callback`,                      // registered beforehand\n    state: attempt.state,                                   // it was this browser\n    nonce: attempt.nonce,                                   // comes back in the id token\n    code_challenge: createHash('sha256').update(attempt.verifier).digest('base64url'),\n    code_challenge_method: 'S256',                          // only the hash travels\n  });\n  return { location: to.href, attempt };                    // attempt: HttpOnly cookie, 10 minutes\n}" }
    }
  });
})();
