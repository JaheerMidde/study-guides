(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: browser, our server, sign-in service, each with what it holds; one arrow between two of them.
  const X = [14, 255, 496];
  const fr = (holds, from, to, msg, line, k = 'd-dim', ak = '') => { const a = X[from] + (to > from ? 210 : 0), b = X[to] + (to > from ? -4 : 214); return `${['browser', 'our server', 'sign-in service'].map((n, i) => B(X[i], 14, 210, 76, ['f-blue', 'f-green', 'f-yellow'][i], [n, 'd-bold d-small'], [holds[i], S])).join('')}${from === to ? '' : Math.abs(from - to) === 1 ? A(`M${a} 52 H${b}`, ak) : A(from < to ? 'M119 90 V122 H601 V94' : 'M601 90 V122 H119 V94', ak)}${T(360, 146, msg, M + ' d-mid')}${T(360, 180, line, k + ' d-small d-mid')}`; };

  registerGuide('oauth-pkce-sso-logout', {
    schema: 2,
    id: 'oauth-pkce-sso-logout', track: 'security', order: 5, level: 'Hard',
    title: 'OAuth 2.0 with PKCE, SSO and logout in a single-page app',
    concepts: ['security', 'auth', 'oauth', 'architecture'],
    verified: '2026-12-25',
    goal: 'The Merrowdown libraries have three apps: books, reading rooms and events. People sign in once and are in all three. On a computer in the reading room, Hyacinth clicks "Sign out" in the books app, sees "Goodbye" and leaves. Augustin sits down, clicks "Sign in", and is Hyacinth: without a password, with all borrowed books. By the end of this guide you will be able to explain each value that travels along when signing in, and which attack it stops. And you will be able to build a "Sign out" that really signs out.',
    question: ['Your app does not have passwords of its own but sends people to a central sign-in service. How does this work step by step, what can go wrong on the way, and what exactly has to happen on "Sign out"?'],
    ask: [
      'What do **`state`**, **`nonce`** and the **`code_verifier`** each protect against?',
      'Why does the service send a **code** and not the token straight away?',
      'Where do the **tokens** end up?',
      '"Sign out" was clicked. **Who** still thinks that you are signed in?'
    ],
    plain: 'Several apps share one sign-in. How does an app find out safely who somebody is, without ever seeing the password? And how does one end this again, on all sides?',
    expects: [
      'That you can tell the way **in order**, with who sends what to whom.',
      'That you know a **separate attack** for each of the three random values.',
      'That tokens stay on **your server** if you have one.',
      'That you check the **id token** properly, and not only decode it.',
      'That you know **three kinds** of signing out.'
    ],
    words: [
      ['OAuth 2.0', 'A set of rules for how an app gets permission from another service without seeing the password.'],
      ['OpenID Connect', 'An addition to OAuth that also says **who** has signed in.'],
      ['Sign-in service', 'The one place that knows passwords. Also called identity provider.'],
      ['Code', 'A short text that travels through the browser. It can be exchanged for tokens once.'],
      ['PKCE', 'Spoken "pixie". Proof that whoever exchanges the code is the one who started the sign-in.'],
      ['`state`', 'A random value by us. It comes back and shows that this browser started this sign-in.'],
      ['`nonce`', 'A random value that is written inside the signed id token.'],
      ['Id token', 'A signed note: who it is, for which app, until when.'],
      ['SSO', 'Single sign-on: signing in once, for several apps.'],
      ['BFF', 'Backend for frontend: our own small server, which holds the tokens in place of the browser.'],
      ['Back channel', 'From server to server, past the browser.']
    ],
    prereqs: [['auth-token-storage', 'where tokens may lie'], ['cookies-samesite-csrf', 'cookies and forged requests'], ['mfe-auth-bff-step-up', 'the small server in between']],
    analogy: {
      title: 'the cloakroom ticket',
      paras: [
        'You want to get your coat from the central cloakroom. You tear a note in two and give one half to the cloakroom attendant beforehand. The other half stays in your pocket. The attendant shouts a number across the hall: "Coat 47!" Everybody can hear this. But only whoever comes with the matching half gets the coat. The shouted number is the **code**, and the half in your pocket is the **verifier**.',
        'And when you leave? If you hand in your visitor\'s badge at the exit of the reading room, you are out of **this** room. At the main entrance they still know you. If somebody goes there in your name, they are simply given a new badge. So whoever really wants to go has to sign off at the main entrance, and the main entrance has to call the other rooms.'
      ]
    },
    figures: [
      {
        id: 'three', viewBox: '0 0 720 216', title: 'Three random values, three attacks',
        desc: 'state: Mallory sends a link with a code of Mallory\'s own, so that the victim is signed in as Mallory. verifier: somebody has read the code, for instance in a log. nonce: somebody slips in an old id token. Next to each who checks: our server, the service, our server.',
        caption: 'All three are random, long and used once. But each closes a different door, and a different side does the checking.',
        svg: `${[['state', 'a link signs you in as somebody else', 'our server, on return', 'f-blue'], ['code_verifier', 'somebody else has read the code', 'the service, on exchange', 'f-green'], ['nonce', 'an old id token is slipped in', 'our server, in the id token', 'f-yellow']].map(([a, b, c, f], i) => `${B(14, 38 + i * 58, 150, 46, f, [a, M])}${B(180, 38 + i * 58, 290, 46, 'f-red', [b, R])}${B(486, 38 + i * 58, 220, 46, 'f-grey', [c, R])}`).join('')}${T(89, 24, 'value', S + ' d-mid')}${T(325, 24, 'stops this', S + ' d-mid')}${T(596, 24, 'is checked by', S + ' d-mid')}`
      },
      {
        id: 'front', viewBox: '0 0 720 186', title: 'Two ways between the same two sides',
        desc: 'Above: through the browser, visible in the address bar, in the history and perhaps in logs. Only the code and state go here. Below: from server to server, with secret and verifier. Tokens go only here.',
        caption: 'This is why there is a code at all. The old way, in which the token itself was in the address, should not be used any more.',
        svg: `${B(14, 20, 130, 146, 'f-green', ['our', 'd-bold d-small'], ['server', 'd-bold d-small'])}${B(576, 20, 130, 146, 'f-yellow', ['sign-in', 'd-bold d-small'], ['service', 'd-bold d-small'])}${B(250, 20, 220, 56, 'f-red', ['browser: address bar,', R], ['history, logs', R])}${A('M576 48 H474')}${A('M250 48 H148')}${T(523, 38, 'code', M + ' d-mid')}${T(198, 38, 'code', M + ' d-mid')}${A('M144 124 H572')}${T(360, 114, 'code + verifier + secret', M + ' d-mid')}${A('M576 152 H148', '-good')}${T(360, 170, 'tokens', 'd-good d-small d-mid')}`
      },
      {
        id: 'sessions', viewBox: '0 0 720 206', title: 'After signing in, there are four sessions',
        desc: 'The sign-in service has a session with a cookie of its own. Below it the three apps books, rooms and events, each with a cookie of its own. Clicking sign out in books only deletes the one of books.',
        caption: 'With Hyacinth, the upper one was left. It is enough to get back into each app without a password.',
        svg: `${B(230, 14, 260, 60, 'f-yellow', ['sign-in service', 'd-bold d-small'], ['cookie: still signed in', S])}${[['books', 'f-grey', 'signed out'], ['rooms', 'f-green', 'still signed in'], ['events', 'f-green', 'still signed in']].map(([n, c, s], i) => `${A(`M${290 + i * 70} 74 L${119 + i * 241} 122`)}${B(14 + i * 241, 126, 210, 60, c, [n, 'd-bold d-small'], [s, S])}`).join('')}`
      },
      {
        id: 'note', viewBox: '0 0 720 210', title: 'What is checked in the id token',
        desc: 'Signature: with the public key of the service, always RS256. iss: from our service. aud: for our app and not for rooms. exp: not expired. nonce: from this sign-in. If one is wrong: no sign-in.',
        caption: 'Decoding is not checking. Anybody can write a note in which they are somebody else. Eleven forged ones were refused in the test.',
        svg: `${[['signature', 'made with the key of the service?', 'the method is fixed by us: RS256'], ['iss', 'from our sign-in service?', 'id.merrowdown.example'], ['aud', 'written for our app?', 'books, not rooms'], ['exp', 'still valid?', 'usually a few minutes'], ['nonce', 'from exactly this sign-in?', 'fits our cookie']].map(([a, b, c], i) => `${B(14, 12 + i * 38, 130, 32, 'f-blue', [a, M])}${T(162, 33 + i * 38, b, R)}${T(440, 33 + i * 38, c, S)}`).join('')}`
      },
      {
        id: 'out', viewBox: '0 0 720 206', title: 'Three kinds of signing out',
        desc: 'Only here: delete the session of books. Everywhere: in addition, send the browser to the end address of the service. The service then tells rooms and events from server to server, and they delete their sessions.',
        caption: 'On a shared computer, only the second is a real "Sign out". The third happens by itself, if the apps listen.',
        svg: `${B(14, 20, 210, 60, 'f-blue', ['1  only here', 'd-bold d-small'], ['books forgets you', R])}${A('M224 50 H251')}${B(255, 20, 210, 60, 'f-yellow', ['2  everywhere', 'd-bold d-small'], ['the service forgets you', R])}${A('M465 50 H492', '-good')}${B(496, 20, 210, 60, 'f-green', ['3  the others hear it', 'd-bold d-small'], ['server to server', R])}${A('M560 80 V122', '-good')}${A('M650 80 V122', '-good')}${B(496, 126, 98, 44, 'f-grey', ['rooms', R])}${B(608, 126, 98, 44, 'f-grey', ['events', R])}${T(119, 104, 'enough on your own phone', S + ' d-mid')}${T(360, 104, 'needed on a shared computer', S + ' d-mid')}${T(601, 192, 'sessions with this sid are gone', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'way', viewBox: '0 0 720 194', title: 'Hyacinth signs in to the books app',
      desc: 'Seven frames with browser, our server and sign-in service. 1: click sign in. 2: our server makes three values. 3: browser goes to the service. 4: sign in there, code comes back. 5: state checked. 6: exchange with verifier. 7: session cookie.',
      svg: `<g class="step-frame" data-caption="Step 1: Hyacinth clicks Sign in. The browser asks our own server. It was looking at page 2 of the shelf, and wants to return there afterwards.">${fr(['wants to sign in', 'nothing yet', 'nothing yet'], 0, 1, '/login?returnTo=/shelf?page=2', 'our own address, still no OAuth')}</g>
        <g class="step-frame" data-caption="Step 2: our server rolls three random values: state, nonce and verifier. They go into a short-lived cookie which scripts cannot read. It sends the browser on.">${fr(['cookie: attempt', 'made three values', 'nothing yet'], 1, 0, '303 to the sign-in service', 'the verifier itself never leaves cookie and server')}</g>
        <g class="step-frame" data-caption="Step 3: the browser goes to the sign-in service. In the address are state, nonce, and the HASH of the verifier. From a hash, nobody can calculate back.">${fr(['cookie: attempt', 'waits', 'remembers the hash'], 0, 2, 'state, nonce, code_challenge', 'whoever reads along here can do nothing with it')}</g>
        <g class="step-frame" data-caption="Step 4: Hyacinth types in the password at the service, or is already known there. We never see it. The service sends the browser back, to an address that was registered beforehand, letter for letter.">${fr(['has the code', 'waits', 'cookie: signed in'], 2, 0, '/callback?code=...&amp;state=...', 'only to exactly the registered address', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: the browser delivers code and state to us. Is this the state from the cookie? If not, somebody else began this sign-in, and we stop.">${fr(['delivers', 'state fits', 'waits'], 0, 1, 'code, state', 'this check stops links by strangers', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: from server to server we exchange the code, and show the verifier. The service calculates the hash and compares. The code is used up now. Back come the tokens.">${fr(['waits', 'gets the tokens', 'hash fits'], 1, 2, 'code + verifier + secret', 'a stolen code would end here', 'd-good', '-good')}</g>
        <g class="step-frame" data-caption="Step 7: we check the id token, with its nonce. Then the browser gets an ordinary session cookie and goes to page 2 of the shelf. No token was ever in the browser.">${fr(['cookie: session', 'keeps the tokens', 'cookie: signed in'], 1, 0, '303 to /shelf?page=2', 'finished, and the address is clean again', 'd-good', '-good')}</g>`
    }],
    bigPicture: [
      'Signing in like this looks complicated, because four things travel back and forth at once. It becomes easy if you ask about each value: **what would happen without it?** Then a list to learn by heart turns into a list of doors, each with its own lock.',
      { figure: 'three' },
      'And signing out is not simply signing in backwards. After signing in, several sides know about you, each on its own. Signing out means telling **all** those who should forget it.'
    ],
    stepsIntro: ['Eustace builds the books app for Merrowdown. The code in this guide runs on its small server. It has nine tests against a sign-in service which I wrote for them: with real RSA signatures, codes that are valid once and a real PKCE check. It was not tried with a real provider. For your app, take a tested library. The code is here so that you know what it does.'],
    steps: [
      {
        title: 'send people away with three values',
        body: [
          { stepper: 'way' },
          'Our server makes `state`, `nonce` and `verifier`, each from 32 random bytes. All three go into a cookie that is valid for ten minutes. If two tabs sign in at once, each needs a cookie of its own, with a part of the state in its name.',
          'Of the verifier, only the hash goes on the journey, with `code_challenge_method=S256`. There is also the method `plain`, in which the verifier itself is sent. Never use it: then everybody who can read the address has it.',
          'The address to return to has to be registered at the service, and the service compares it **exactly**. With a pattern such as "everything under merrowdown.example", one forgotten subdomain is enough for the codes to go somewhere else.'
        ]
      },
      {
        title: 'check on return: was it us?',
        body: [
          'The attack that `state` prevents is an unusual one. Mallory does not want to get into **your** account. Mallory wants **you** to be in the account of Mallory. So Mallory signs in, stops the browser just before the end, and sends you the link with the code. You click, and are signed in as Mallory without noticing. Then you save your address there, or your card.',
          'With `state`, this ends at once: your browser has no cookie that fits. If the service is known to support PKCE, PKCE protects against this too, according to the current recommendations, as the verifier is missing. I still check both. It costs one line.',
          'If the answer contains `iss`, compare this as well. It is important when an app knows more than one sign-in service, so that nobody can mix them up.'
        ]
      },
      {
        title: 'exchange the code, server to server',
        body: [
          { figure: 'front' },
          'The code travelled through the browser. So it was in the address bar, in the history, and perhaps in a log or in an extension. That is all right, since alone it is worth nothing. It is valid once, only briefly, and only together with the verifier. In the test, a thief with a stolen code gets "invalid_grant".',
          'For a long time there was a shorter way, called "implicit": the token itself came back in the address. The current recommendation of the IETF advises against it. If you come across `response_type=token` in an old project, this is the first thing to change.'
        ]
      },
      {
        title: 'check the id token, not just read it',
        body: [
          { figure: 'note' },
          'The id token consists of three parts with dots in between, and the middle one can be read by anybody. That tempts people to unpack it and take the name out. But only the signature shows that it comes from the service.',
          'Two classic mistakes are in the header, in the field `alg`. It says how the note was signed. If you believe it, somebody writes `none`, and no signature is needed any more. So **we** determine the method, and do not let the note tell us.',
          'And look at `aud`. A real, properly signed note for the app "rooms" is not valid for "books". Otherwise each app in the house could sign in to all others with its notes.'
        ]
      },
      {
        title: 'put the tokens away, and clean up the address',
        body: [
          'The tokens stay with our server. The browser receives an ordinary session cookie: `HttpOnly`, `Secure`, `SameSite=Lax`, with the prefix `__Host-`. A script that gets into the page through a gap can then still do nonsense while the page is open, but it cannot carry away any token.',
          'Then we send people back to where they came from. This `returnTo` comes from the address, so from anybody. My first version checked the origin and then sent only the path. For `/.//evil.example`, this gave the path `//evil.example`, and that is a different website for the browser! Now the whole address is sent.',
          { callout: { kind: 'version', paras: ['**And without a server of your own?** Then the app itself is the client: PKCE as here, but without a secret, because there are no secrets in a browser. Keep the access token in memory only. If you need a refresh token, then only with rotation: each one is valid once, and if an old one appears, the service ends the whole chain. It works, but everything in the page can reach it. If you can choose, take the small server.'] } }
        ]
      },
      {
        title: 'signed in once, in all apps',
        body: [
          { figure: 'sessions' },
          'When Hyacinth opens the app "rooms", it does exactly the same: three values, off to the service. But there, a cookie is already lying. The service asks nothing and sends a code straight back. This looks as if nothing had happened. That is all there is to SSO.',
          'An app can also ask silently: with `prompt=none` the service must not show anything. Either a code comes, or the error `login_required`. In the past this was done in a hidden iframe. As several browsers now block cookies of foreign sites in iframes, this often no longer works, even if the person is signed in. So do it with the whole page, at the first visit, and only once. Otherwise people without a sign-in go round in circles.'
        ]
      },
      {
        title: 'really sign out',
        body: [
          { figure: 'out' },
          'First we delete **our** session, on the server and not only the cookie. Whatever goes wrong after that, here it is over. The refresh token is revoked at the service as well.',
          'Then comes the question: only here, or everywhere? For "everywhere", we send the browser to the end address of the service, with the old id token as a hint as to who it is about. The service deletes its cookie, and sends the browser back to "Goodbye".',
          'The other apps learn of it via the back channel: the service sends each a signed logout note, server to server. We check it like an id token, and in addition: does it contain the logout event? Is there **no** `nonce` in it? Otherwise somebody could use an ordinary id token to sign people out. Then all sessions with this `sid` are deleted. In the test, the laptop is signed out and the phone, with a different sign-in, stays.',
          { table: { title: 'Which button for whom', head: ['Situation', 'What "Sign out" does'], rows: [
            ['Your own phone', 'Only here, the others go on'],
            ['Computer in the reading room', 'Everywhere, without asking'],
            ['Password was changed', 'Everywhere, on all devices'],
            ['Somebody leaves the company', 'The service ends it, the apps hear about it'],
            ['Open tabs of the same app', 'A message by BroadcastChannel, page empty']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'In an interview, first draw the three boxes: browser, our server, sign-in service. Then the way, in seven steps. Most people get this far. What sets you apart are the reasons: for each value the attack, and with `state` the unusual one, in which the victim gets into the attacker\'s account.',
      'And do not wait to be asked about signing out. "There are four sessions now, and the click has deleted one" is a sentence after which the conversation goes well.'
    ],
    staffIntro: 'A staff-level answer adds four things: how the keys are changed, how long everything is valid, what happens when the service is down, and what one does not build oneself.',
    staffPoints: [
      { title: 'Keys change, and nobody may notice', body: [
        'The service publishes its public keys at an address, each with a name, `kid`. From time to time a new one is added. So keep the list for a while, and fetch it again when an unknown `kid` turns up. But not for **every** unknown one: otherwise somebody sends you a thousand notes with invented names, and you attack your own sign-in service. Once a minute at most is enough.',
        { callout: { kind: 'staff', paras: ['Practise this. In many companies, the first change of keys for years is also the first test of this code, on a day when the old key had to be replaced in a hurry. Do it every three months, on a Tuesday morning.'] } }
      ] },
      { title: 'How long is what valid?', body: [
        'There are three clocks: our session, the tokens, the session at the service. If ours runs for 30 days but the service would like to have people out after one evening, then ours is the one that counts, and nobody understands why. So write the three times next to each other and have them decided by whoever is responsible for security. For the reading room: 15 minutes without a click, and not longer than the opening hours.'
      ] },
      { title: 'When the service is down', body: [
        'Then nobody can sign in, in any app. Whoever is already in should be able to go on, though. So do not ask the service with each click, but only when a token has expired, and then allow a short grace period for reading. And the back channel: if our server was down at the moment of the note, it is lost. That is why sessions also end by themselves, and why the refresh token is checked regularly. The note makes it fast. The clock makes it certain.'
      ] },
      { title: 'What one does not write oneself', body: [
        'The sign-in service: never. The client side: preferably not either. There are certified libraries for each language, and they know the cases that you will only meet in two years. Your work is the part around it: which address one returns to, how long the session lasts, what "Sign out" means on which device. And tests that try out the attacks from this guide against your finished app. These tests stay valid even if you change the library.'
      ] }
    ],
    walks: [
      { label: 'login.js: there and back', lang: 'js',
        code: `// Our server between the browser and the sign-in service. The browser never sees a token.
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { readIdToken } from './idtoken.js';

const random = () => randomBytes(32).toString('base64url');
const hash = text => createHash('sha256').update(text).digest('base64url');
const same = (a, b) => timingSafeEqual(createHash('sha256').update(String(a)).digest(), createHash('sha256').update(String(b)).digest());

export function safeReturn(to, home) {                    // home: 'https://books.merrowdown.example'
  try {
    const url = new URL(to, home);
    return url.origin === home ? url.href : \`\${home}/\`;     // whole address, not only the path
  } catch { return \`\${home}/\`; }
}

export function begin({ service, clientId, home }, returnTo = '/', extra = {}) {
  const attempt = { state: random(), nonce: random(), verifier: random(), returnTo: safeReturn(returnTo, home) };
  const to = new URL(service.authorize);
  to.search = new URLSearchParams({
    response_type: 'code', client_id: clientId, redirect_uri: \`\${home}/callback\`, scope: 'openid',
    state: attempt.state, nonce: attempt.nonce,
    code_challenge: hash(attempt.verifier), code_challenge_method: 'S256', ...extra,
  });
  return { location: to.href, attempt };                  // attempt: into a short-lived HttpOnly cookie
}

export async function finish({ service, clientId, secret, home, exchange, keys, now }, query, attempt) {
  if (!attempt || !query.state || !same(query.state, attempt.state)) return { status: 400, why: 'state' };
  if (query.iss && query.iss !== service.issuer) return { status: 400, why: 'other service' };
  if (query.error) return { status: 401, why: query.error };        // for example login_required

  const tokens = await exchange({
    grant_type: 'authorization_code', code: query.code, redirect_uri: \`\${home}/callback\`,
    client_id: clientId, client_secret: secret, code_verifier: attempt.verifier,
  });
  if (!tokens?.id_token) return { status: 401, why: 'code' };

  const who = await readIdToken(tokens.id_token, { issuer: service.issuer, clientId, keys, now });
  if (!who || who.nonce !== attempt.nonce) return { status: 401, why: 'id token' };
  return { status: 303, to: attempt.returnTo, session: { user: who.sub, sid: who.sid, tokens } };
}`,
        notes: [
          '`attempt` goes into a cookie with `HttpOnly`, `Secure`, `SameSite=Lax` and ten minutes. `Strict` would not work here, since the browser comes back from another site.',
          'After `finish`, the cookie with the attempt is deleted, even if it went wrong.',
          'The secret and the verifier do not replace each other. The secret says which app it is, the verifier which sign-in.'
        ] },
      { label: 'idtoken.js: is the note real?', lang: 'js',
        code: `// A signed note from the sign-in service: who it is, for whom, and until when.
import { createPublicKey, verify } from 'node:crypto';

export async function readIdToken(token, { issuer, clientId, keys, now = Date.now }) {
  try {
    const [head, body, mark, more] = token.split('.');
    const { alg, kid } = JSON.parse(Buffer.from(head, 'base64url'));
    if (alg !== 'RS256' || more !== undefined) return null;            // we decide how it is signed, not the note
    const jwk = (await keys()).find(k => k.kid === kid);
    if (!jwk) return null;
    const key = createPublicKey({ key: jwk, format: 'jwk' });
    if (!verify('sha256', Buffer.from(\`\${head}.\${body}\`), key, Buffer.from(mark, 'base64url'))) return null;

    const note = JSON.parse(Buffer.from(body, 'base64url')), t = now() / 1000;
    const forUs = [note.aud].flat();
    if (note.iss !== issuer || !forUs.includes(clientId)) return null;
    if (forUs.length > 1 && note.azp !== clientId) return null;
    if (!(note.exp > t) || !(note.iat <= t + 60)) return null;
    return note;
  } catch { return null; }
}`,
        notes: [
          '`verify` is always called with SHA-256 and an RSA key. So even without the line with `alg`, `none` would not get through. The line is the second wall.',
          'Times: 60 seconds of tolerance for clocks that are slightly fast.'
        ] },
      { label: 'logout.js: three kinds of signing out', lang: 'js',
        code: `// Signing out: here, at the service, and when it happens in another app.
import { readIdToken } from './idtoken.js';

const EVENT = 'http://schemas.openid.net/event/backchannel-logout';

export function makeSessions() {
  const all = new Map();                                   // id -> { user, sid, tokens }
  const endWhere = test => { for (const [id, s] of all) if (test(s)) all.delete(id); };
  return { all, endWhere };
}

// A POST from our own page. Answers with the address to go to next.
export function signOut({ service, clientId, home, sessions }, id, everywhere) {
  const session = sessions.all.get(id);
  sessions.all.delete(id);                                  // first here, whatever happens later
  if (!everywhere || !session) return \`\${home}/goodbye\`;
  const to = new URL(service.endSession);
  to.search = new URLSearchParams({
    id_token_hint: session.tokens.id_token, client_id: clientId,
    post_logout_redirect_uri: \`\${home}/goodbye\`,
  });
  return to.href;
}

// A POST from the service to our server: this person has signed out somewhere else.
export async function signedOutElsewhere({ service, clientId, keys, sessions, seen, now }, logoutToken) {
  const note = await readIdToken(logoutToken, { issuer: service.issuer, clientId, keys, now });
  if (!note || !note.events?.[EVENT] || 'nonce' in note) return 400;   // an ordinary id token is not enough
  if (!note.sid && !note.sub) return 400;
  if (!note.jti || seen.has(note.jti)) return 400;
  seen.add(note.jti);
  sessions.endWhere(s => note.sid ? s.sid === note.sid : s.user === note.sub);
  return 200;
}`,
        notes: [
          '`signOut` must be a POST with protection against forged requests. Otherwise a picture on a foreign page can sign people out.',
          'The list `seen` only has to remember notes for as long as they are valid. The specification leaves this check up to you.',
          'For real, the sessions are in a shared store, with an index by `sid` and by person.'
        ] }
    ],
    demos: [
      {
        title: 'Take one value out',
        intro: 'Choose an attack, and switch off individual checks.',
        markup: `<div class="demo-controls"><label>Attack <select class="oa-a"><option value="link">Mallory sends a link with a code of their own</option><option value="code">somebody has read your code in a log</option><option value="note">an old id token is slipped in</option><option value="rooms">a real id token for the app rooms</option><option value="none">an id token with alg none</option></select></label><label><input type="checkbox" value="state" checked> state</label><label><input type="checkbox" value="pkce" checked> PKCE</label><label><input type="checkbox" value="nonce" checked> nonce</label><label><input type="checkbox" value="token" checked> check signature and aud</label></div>
          <div class="demo-stage"><ol class="oa-list"></ol></div><p class="demo-readout oa-read" aria-live="polite"></p>`,
        css: '.oa-list{margin:0;padding-left:22px;font-size:14px;display:grid;gap:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s), on = v => root.querySelector(`input[value=${v}]`).checked;
          const cases = { link: [['You click on the link. Your browser delivers Mallory\'s code.'], [['state', 'There is no cookie with this state.'], ['pkce', 'Your browser has no verifier for this code.']], 'You are signed in as Mallory, and save your card there.'], code: [['The thief starts a sign-in and puts your code in.'], [['pkce', 'The verifier of the thief does not fit your code.']], 'The thief is in your account.'], note: [['The exchange returns an id token from last week.'], [['nonce', 'The nonce in it does not fit this sign-in.']], 'Somebody is signed in with an old note.'], rooms: [['The note is real and properly signed, but written for rooms.'], [['nonce', 'The nonce is not from us.'], ['token', 'aud says rooms, not books.']], 'Each app of the house can sign in to books as anybody.'], none: [['The note says: I am Hyacinth, and alg is none.'], [['nonce', 'The nonce was guessed wrongly.'], ['token', 'We only accept RS256, with a signature that fits.']], 'Anybody can be Hyacinth.'] };
          function show() { const [start, walls, bad] = cases[$('.oa-a').value], hit = walls.filter(([k]) => on(k)), rows = [...start, ...(hit.length ? hit.map(([k, t]) => `${k === 'token' ? 'Check' : k === 'pkce' ? 'PKCE' : k}: ${t}`) : ['Nobody objects.'])]; G.put($('.oa-list'), rows.map(t => G.el('li', {}, t))); G.put($('.oa-read'), hit.length ? `Stopped${hit.length > 1 ? ', by two walls' : ', by one wall'}.` : bad); }
          $('.oa-a').addEventListener('change', show); for (const i of root.querySelectorAll('input')) i.addEventListener('change', show); show();
        },
        read: 'For the first attack, take out only `state`, and then PKCE too. For the second there is only one single wall.'
      },
      {
        title: 'In the reading room',
        intro: 'Hyacinth is signed in to books and rooms. Then Hyacinth signs out in books, and Augustin sits down.',
        markup: `<div class="demo-controls"><label>Sign out <select class="so-k"><option value="cookie">delete only the cookie in the browser</option><option value="here">only here</option><option value="all">everywhere</option></select></label><label><input type="checkbox" class="so-b"> apps listen to the back channel</label></div>
          <div class="demo-stage"><ul class="so-list"></ul></div><p class="demo-readout so-read" aria-live="polite"></p>`,
        css: '.so-list{margin:0;padding-left:20px;font-size:14px;display:grid;gap:6px}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const k = $('.so-k').value, back = $('.so-b').checked, all = k === 'all'; G.put($('.so-list'), [`Session of books on the server: ${k === 'cookie' ? 'still there, for whoever has copied the cookie' : 'gone'}`, `Session at the sign-in service: ${all ? 'gone' : 'still there'}`, `Session of rooms: ${all && back ? 'gone, the service has told it' : 'still there'}`, `Augustin clicks "Sign in" in books: ${all ? 'the service asks for a password' : 'is Hyacinth, without a password'}`, `Augustin opens rooms: ${all && back ? 'has to sign in' : 'is Hyacinth'}`].map(t => G.el('li', {}, t)));
            G.put($('.so-read'), all && back ? 'Now Hyacinth can go home.' : all ? 'Better, but rooms has not heard of it.' : back ? 'The back channel stays silent, because nobody has told the service anything.' : 'This is what happened at Merrowdown.'); }
          $('.so-k').addEventListener('change', show); $('.so-b').addEventListener('change', show); show();
        },
        read: 'Only one combination makes all five lines right.'
      }
    ],
    mistakes: [
      { wrong: '`response_type=token`, the token in the address.', right: 'Code and PKCE. The token goes from server to server only.' },
      { wrong: 'Unpacking the id token and believing the name.', right: 'Check signature, `iss`, `aud`, `exp` and `nonce`. Only then read it.' },
      { wrong: 'Using the method that the note names in `alg`.', right: 'You determine the method. Otherwise somebody writes `none`.' },
      { wrong: 'A constant or predictable `state`.', right: 'Random each time, tied to this browser by a cookie, valid once.' },
      { wrong: 'Checking `returnTo` with `startsWith(\'/\')`.', right: '`//evil.example` begins with it too. Build the whole address and compare the origin.' },
      { wrong: 'Silent sign-in in a hidden iframe.', right: 'Several browsers block the cookie in there. With the whole page, once.' },
      { wrong: '"Sign out" deletes only the cookie of the app.', right: 'Delete the session on the server, and on shared devices the one at the service too.' }
    ],
    say: [
      'I use the authorization code with PKCE. Our server makes state, nonce and a verifier, puts them in a short-lived HttpOnly cookie and sends the browser to the sign-in service. Only the hash of the verifier goes along.',
      'On return, state shows that this browser started this sign-in. Without it, somebody could sign you in to their own account with a link. Then our server exchanges the code, together with the verifier, so that a stolen code is useless. In the id token we check signature, issuer, audience, expiry and nonce, with a method that we determine.',
      'The tokens stay on our server. The browser only gets a session cookie. SSO is the cookie at the sign-in service: each further app does the same round trip, and it goes through without a question.',
      'For signing out there are three levels. Our own session is always deleted, on the server. On shared devices we also send the browser to the end address of the service. The other apps get a signed logout note via the back channel and delete the sessions with this sid. And everything also expires by itself, in case a note gets lost.'
    ],
    follow: [
      ['Why PKCE, if our server has a secret anyway?', 'The secret proves which **app** is exchanging the code. It does not prove that this code belongs to this sign-in. If somebody manages to slip a stolen code into a sign-in of their own in **your** app, then your server helpfully adds the secret itself, and the exchange works. The verifier prevents this, because it is tied to the browser with which it began. That is why it is also recommended for apps with a server.'],
      ['What is the difference between the access token and the id token?', 'The id token is for **us**: it says who has signed in. We read it once, and then it has done its job. The access token is for an **interface**: we send it along and do not look into it. Some people send the id token to interfaces, as it contains the name. That is wrong, since it was not made out for them, and a careful interface refuses it because of `aud`. In the other direction, an access token does not prove who is sitting in front of the browser.'],
      ['How does one handle it when the session expires in the middle of writing?', 'First, do not lose anything: what has been written stays in the page. The request gets a 401, and the page shows "Please sign in again", with a button. This opens the sign-in in a small window or a second tab. When it is done, a message comes via `BroadcastChannel`, and the page sends the request again. Never simply redirect, or the text is gone. If the person is still signed in at the service, the window is open for less than a second.'],
      ['Can one test this without the real service?', 'Yes, and one should. For the tests in this guide I wrote a small service with real keys: it remembers the hash, gives out codes once, and signs. This took some 20 lines. With it, one can play through the attacks, which a real service would not allow. In addition there is one single test against the real test environment each night, which signs in and out. It finds out when somebody has changed a setting over there.'],
      ['Is a passkey a replacement for all this?', 'For the password, yes, but not for the rest. The passkey decides how the **service** recognises somebody. How the app then finds out about it is still code, PKCE and id token. A single app without SSO could use passkeys directly and would not need any OAuth. As soon as there are three apps, a mobile app and perhaps a partner, one wants a central place again. For signing out, passkeys change nothing at all: the session is there, no matter how one got in.']
    ],
    quiz: [
      ['Mallory sends you a link with a valid code from Mallory\'s own account. Which value stops this?', '`state`: your browser has no matching cookie. PKCE does as well.'],
      ['Somebody reads your code in a log. Why is this no use?', 'The verifier is missing, and the code is valid only once.'],
      ['Which part of the verifier travels through the browser\'s address bar?', 'Only its hash, as `code_challenge`.'],
      ['A properly signed id token has `aud: rooms`. Your app is called books. What do you do?', 'Refuse it. It was written for another app.'],
      ['Why is `returnTo=//evil.example` dangerous?', 'It begins with a slash, but for the browser it is another website.'],
      ['Somebody signs out in books, clicks "Sign in" and is in without a password. Why?', 'The session at the sign-in service is still there.'],
      ['How do you tell a logout note from an ordinary id token?', 'It contains the logout event, and no `nonce`.']
    ],
    takeaways: [
      'For each value, ask: what would happen without it?',
      '`state`: it was this browser.',
      'Verifier: whoever has the code is whoever began.',
      '`nonce`: the note is from this sign-in.',
      'Through the browser only the code, never a token.',
      'Check the id token, do not just read it.',
      'Several sessions: each has to be ended.',
      'Shared computer: sign out at the service too.'
    ],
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
      good: [
        'Code + PKCE: `state` = this browser started it (else a link signs you in as the attacker), **verifier** = a stolen code is useless (only its S256 hash travels), `nonce` = the id token is from this sign-in. Exact redirect address; exchange server to server; check signature with **our** algorithm, `iss`, `aud`, `exp`, `nonce`. Tokens stay on the BFF.',
        'Logout has three levels: own session on the server; the sign-in service (`end_session_endpoint` with `id_token_hint`), else \"Sign in\" lets the next person straight in; other apps by signed **back-channel** note (logout event, no `nonce`, delete by `sid`). `returnTo`: build the full URL and compare the origin.'
      ],
      code: { lang: 'js', tags: ['oauth', 'pkce', 'oidc', 'login'], src: "import { createHash, randomBytes } from 'node:crypto';\nconst random = () => randomBytes(32).toString('base64url');\n\nexport function begin({ authorize, clientId, home }) {\n  const attempt = { state: random(), nonce: random(), verifier: random() };\n  const to = new URL(authorize);\n  to.search = new URLSearchParams({\n    response_type: 'code', client_id: clientId, scope: 'openid',\n    redirect_uri: `${home}/callback`,                      // registered, exact match\n    state: attempt.state,                                   // it was this browser\n    nonce: attempt.nonce,                                   // comes back inside the id token\n    code_challenge: createHash('sha256').update(attempt.verifier).digest('base64url'),\n    code_challenge_method: 'S256',                          // only the hash travels\n  });\n  return { location: to.href, attempt };                    // attempt: HttpOnly cookie, 10 min\n}" }
    }
  });
})();
