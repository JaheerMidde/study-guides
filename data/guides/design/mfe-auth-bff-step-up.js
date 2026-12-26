(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: person, payout part, our server, and what happens between them.
  const fr = (who, part, srv, dir, line, k = 'd-dim') => `${B(14, 24, 200, 62, 'f-yellow', ['Everard', 'd-bold d-small'], [who, S])}${B(260, 24, 200, 62, 'f-blue', ['page', 'd-bold d-small'], [part, S])}${B(506, 24, 200, 62, 'f-green', ['our server', 'd-bold d-small'], [srv, S])}${dir.includes('a') ? A('M214 55 H256') : ''}${dir.includes('b') ? A('M460 44 H502') : ''}${dir.includes('c') ? A('M506 68 H464') : ''}${dir.includes('d') ? A('M260 68 H218') : ''}${T(360, 122, line, k + ' d-small d-mid')}`;

  registerGuide('mfe-auth-bff-step-up', {
    schema: 2,
    id: 'mfe-auth-bff-step-up', track: 'design', order: 29, level: 'Hard',
    title: 'Authentication across remotes: BFF, single-flight refresh, and step-up for sensitive actions',
    concepts: ['microfrontends', 'security', 'auth', 'architecture'],
    verified: '2026-12-25',
    goal: 'On the marketplace Loom & Kiln, people sell what they have made themselves. The page for sellers consists of six parts by six teams. Two things went wrong in one month: sellers were signed out again and again for no reason, and somebody nearly had a potter\'s earnings paid into a foreign account. By the end of this guide you will be able to build a sign-in that all parts share without any of them holding a key, that renews itself without tripping over itself, and that asks once more when it really matters.',
    question: ['Six teams release parts of one page. All of them need to know who is signed in, and all of them ask the server for data. How do you sign people in safely, how do you renew the sign-in, and how do you protect an action such as "pay out to another account"?'],
    ask: [
      'Where are the **tokens**, and who can read them?',
      'Twelve requests notice at the same moment that the token has **expired**. What happens?',
      'A script in the reviews part is malicious. What **can** it do in spite of everything?',
      'How do you make sure that the person confirms exactly **this** change?'
    ],
    plain: 'Several programs on one page share one sign-in. How do you keep it safe, how do you renew it, and how do you ask again before something important happens?',
    expects: [
      'That the tokens stay on **your server**, and the browser only has a cookie that no script can read.',
      'That you say honestly what this does **not** protect against.',
      'That renewing happens **once**, also with several servers.',
      'That a sensitive action is confirmed **by itself**, and not "for the next five minutes everything".',
      'That signing out works in **all** parts and tabs.'
    ],
    words: [
      ['BFF', 'Backend for frontend: a small server of your own between the page and the other services.'],
      ['Access token', 'A pass for the services behind it. Valid for a few minutes.'],
      ['Refresh token', 'With this one gets a new access token. Valid for much longer.'],
      ['Rotation', 'Each refresh token may be used once. With the answer comes the next one.'],
      ['Identity provider', 'The service that checks who somebody is and hands out the tokens.'],
      ['Session', 'What the server remembers about somebody who is signed in. The cookie only holds its number.'],
      ['XSS', 'Foreign script runs in your page, with all the rights of the page.'],
      ['CSRF', 'A foreign page has the browser send a request to yours, and the cookie comes along.'],
      ['Step-up', 'Asking for stronger proof for a certain action, although somebody is signed in.'],
      ['Passkey', 'A key in the phone or computer. It signs something after a fingerprint, a face or a PIN.'],
      ['Lock', 'An entry in the common store: "I am working on this". Whoever finds it waits.']
    ],
    prereqs: [['auth-token-storage', 'where to keep a token'], ['cookies-samesite-csrf', 'cookies and foreign pages'], ['mfe-cross-communication', 'how parts talk to each other']],
    analogy: {
      title: 'the cloakroom ticket',
      paras: [
        'In a theatre, you hand in your coat and get a ticket with a number. The ticket is worth nothing by itself. The coat hangs behind the counter, and only the person there can get at it. If you lose the ticket on the way home, nobody else gets into your flat, although the key is in the coat pocket. That is the cookie: a number. The keys, so the tokens, stay behind the counter.',
        'But whoever has the ticket **now**, here in the hall, can go to the counter and get the coat. That is why the cloakroom asks again with an expensive fur: "Could you tell me what is in the pocket?" It does not ask this each time. And it does not say "you have answered once, so for the next five minutes you get any coat you like".'
      ]
    },
    figures: [
      {
        id: 'where', viewBox: '0 0 720 218', title: 'Where the keys are',
        desc: 'Browser with six parts and a cookie that no script can read. In between our own server with the session: user, access token, refresh token. To the right the services: orders, payouts. The token is only used between our server and the services.',
        caption: 'A script can **send** the cookie with a request, but cannot read it. The tokens never get into the browser at all.',
        svg: `${B(14, 20, 200, 178, 'f-yellow', ['browser', 'd-bold d-small'], ['orders, payouts, messages,', S], ['shop window, reviews, help', S], ['', S], ['cookie: a number', R], ['no script can read it', S])}${A('M214 94 H266')}${T(240, 82, 'cookie', S + ' d-mid')}${A('M270 128 H218')}${T(240, 148, 'data', S + ' d-mid')}${B(270, 20, 206, 178, 'f-green', ['our server (BFF)', 'd-bold d-small'], ['session 7f3a:', M], ['who: Everard', R], ['access token', R], ['refresh token', R])}${A('M476 74 H534')}${T(505, 62, 'token', S + ' d-mid')}${B(538, 40, 168, 56, 'f-blue', ['orders', R], ['payouts', R])}${A('M476 158 H534')}${B(538, 130, 168, 56, 'f-grey', ['identity provider', R], ['renew the token', S])}`
      },
      {
        id: 'race', viewBox: '0 0 720 212', title: 'Twelve requests, one refresh token',
        desc: 'Above without a lock: request 1 uses r1 and gets r2. Request 2 also uses r1. The provider thinks it was stolen, and ends everything. Below with a lock: request 1 takes the lock, gets r2. Requests 2 to 12 wait, and read the new token.',
        caption: 'Measured: without a lock, the provider was asked 12 times, and then the session was **dead**. With a lock: once, and all twelve went through.',
        svg: `${T(14, 24, 'without a lock', 'd-bold d-small')}${B(14, 34, 150, 34, 'f-grey', ['request 1: r1', M])}${B(178, 34, 150, 34, 'f-grey', ['request 2: r1', M])}${A('M328 51 H372', '-bad')}${B(376, 34, 330, 34, 'f-red', ['used twice: was it stolen? All over', R])}${T(14, 112, 'with a lock in the common store', 'd-bold d-small')}${B(14, 122, 150, 34, 'f-green', ['request 1: lock, r1', M])}${A('M164 139 H208', '-good')}${B(212, 122, 160, 34, 'f-green', ['new token, r2', R])}${A('M372 139 H416', '-good')}${B(420, 122, 286, 34, 'f-green', ['2 to 12 read the new token', R])}${L('M89 160 V186 H560', 'd-line d-dash')}${A('M560 186 V160')}${T(320, 204, 'waited for a moment', S + ' d-mid')}`
      },
      {
        id: 'xss', viewBox: '0 0 720 200', title: 'What a foreign script in one part can do',
        desc: 'Three columns. Not possible: read tokens, take them along and use them later. Still possible: read orders and send requests as long as the page is open. Only with a confirmation of its own: change the payout account.',
        caption: 'All parts run on the same page and have the same rights. The weakest of the six decides, so the middle column is **real**.',
        svg: `${B(14, 14, 224, 172, 'f-green', ['not possible', 'd-bold d-small'], ['read the tokens', R], ['take them home', R], ['go on tomorrow', R])}${B(248, 14, 224, 172, 'f-red', ['still possible', 'd-bold d-small'], ['read the orders', R], ['send messages', R], ['as long as the page is open', S])}${B(482, 14, 224, 172, 'f-yellow', ['stops at the passkey', 'd-bold d-small'], ['another payout account', R], ['delete the shop', R], ['the person sees what it is', S])}`
      },
      {
        id: 'bound', viewBox: '0 0 720 200', title: 'A time window, or exactly this action',
        desc: 'Left: after a confirmation, everything is allowed for five minutes. The script waits for this and sends its own account. Right: the server remembers the action with its values. The passkey signs its number. Only this action runs, once.',
        caption: 'With the time window, the person confirms "it is me". With the action, they confirm "**this** is what I want".',
        svg: `${B(14, 14, 338, 172, 'f-red', ['five minutes open', 'd-bold d-small'], ['14:02 the person confirms GB22', R], ['14:03 the script sends EVIL', R], ['the server: confirmed a minute ago, fine', S])}${B(368, 14, 338, 172, 'f-green', ['bound to the action', 'd-bold d-small'], ['server remembers p-81: payout, GB22', R], ['the passkey signs p-81', R], ['p-81 runs, once, with GB22', R], ['EVIL would be p-82, and unsigned', S])}`
      },
      {
        id: 'out', viewBox: '0 0 720 168', title: 'Signing out reaches everybody',
        desc: 'The page asks the server to sign out. The server deletes the session, revokes the refresh token, deletes the cookie and tells the browser to clear cache and storage. The other tabs are told and load a new page. A forgotten tab gets a 401 with its next request.',
        caption: 'What counts is the left box. All others are only there so that nobody **sees** something old.',
        svg: `${B(14, 34, 214, 100, 'f-green', ['server', 'd-bold d-small'], ['session deleted', R], ['refresh token revoked', R], ['cookie gone', R])}${A('M228 84 H252')}${B(256, 34, 214, 100, 'f-blue', ['this browser', 'd-bold d-small'], ['Clear-Site-Data', M], ['cache and storage empty', S])}${A('M470 84 H494')}${B(498, 34, 208, 100, 'f-yellow', ['other tabs', 'd-bold d-small'], ['are told: load anew', R], ['or get a 401', S])}`
      }
    ],
    steppers: [{
      id: 'payout', viewBox: '0 0 720 134', title: 'Everard changes the payout account',
      desc: 'Seven frames with Everard, the page and the server. 1: Everard types the new account. 2: the part sends it to the server like any other request. 3: the server does not do it, it remembers it as p-81 and answers confirm. 4: the shell shows the dialog with the text of the server. 5: the passkey signs p-81. 6: the server checks, removes p-81 and runs the action. 7: a message goes to the old address.',
      svg: `<g class="step-frame" data-caption="Step 1: the form belongs to the payouts part. It knows nothing about passkeys. It has one button: save.">${fr('types GB22', 'payouts part', 'knows GB11', 'a', 'an ordinary form')}</g>
        <g class="step-frame" data-caption="Step 2: the part calls the api function of the shell, as for everything else.">${fr('waits', 'POST /api/payout', 'who is this? Everard', 'b', 'the cookie goes along by itself')}</g>
        <g class="step-frame" data-caption="Step 3: the server recognises a sensitive action. It does not carry it out. It writes it down with all values and gives it a number.">${fr('waits', '403, confirm, p-81', 'p-81: payout, GB22', 'c', 'remembered, not done', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: the api function in the shell sees the answer and opens the dialog. The text comes from the server. So Everard sees what will really happen, even if a script has changed the form.">${fr('reads: pay out to GB22', 'dialog of the shell', 'waits, 5 minutes at most', 'd', 'the text comes from the server')}</g>
        <g class="step-frame" data-caption="Step 5: finger on the sensor. The passkey signs the number p-81. No script can do that, and a signature for p-81 is of no use for anything else.">${fr('finger on the sensor', 'signature for p-81', 'checks it', 'ab', 'only the person can do this', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: the signature is right. The server takes p-81 off the list and carries it out with the values that it has remembered itself. If the same confirmation comes twice, the second one finds nothing.">${fr('sees: saved', 'form closes', 'GB22, p-81 is used up', 'cd', 'done, exactly once', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: afterwards a mail goes to Everard: your payout account was changed, if this was not you, click here. And the first payment to the new account waits for two days.">${fr('gets a mail', 'closed', 'waits 2 days', '', 'if something was wrong after all, there is time')}</g>`
    }],
    bigPicture: [
      'Six parts on one page share everything: the memory, the address, the cookies. There are no walls between them. If the team for the help part installs a package with malicious code in it, then this code can do whatever the payouts part can do. So the question is not only "how do I sign in", but "what is lost if **one** of the six has a bad day?".',
      { figure: 'where' },
      'The answer has three layers. The tokens do not get into the browser, so nobody can carry them away. Requests are only accepted from our own page. And for what really hurts, being signed in is not enough. That is how the August 2026 recommendation for sign-in in browser apps (RFC 10017) sees it too: it recommends a server of your own for sensitive data, and says clearly that this does not stop a malicious script while the page is open.'
    ],
    stepsIntro: ['Gwendolen looks after the shell and the server, Fitzwilliam after the payouts part. The code has fifteen tests. A small server really ran for this, and an imitated identity provider that recognises tokens that are used twice. The passkey itself was replaced by a simple check in the tests. No real provider and no real browser were involved.'],
    steps: [
      {
        title: 'no part ever sees a token',
        body: [
          'Signing in runs through our own server. It gets the tokens from the identity provider and puts them into the session. The browser gets a cookie with a random number: `HttpOnly`, so no script can read it, `Secure`, and with the prefix `__Host-`, so that no other subdomain can set it.',
          'The parts only learn two things. `api(path)` for requests, and from `/api/me` a name to display. Not "is an admin": a part may hide a button because of that, but permission is given by the server, with **each** request.',
          { figure: 'xss' },
          'The middle column is important, for it is often left out. A script in the page needs no token. It simply calls `api()`. Against this helps that it does not get in at all (a strict CSP, few foreign packages), and step 5.'
        ]
      },
      {
        title: 'only requests from our own page',
        body: [
          'The cookie goes along with each request to our domain, also if another page has set it off. `SameSite=Strict` prevents that for foreign websites, but not for `blog.loom.example`: that counts as the **same** site. If the blog has a hole, it would be enough.',
          'So the server looks at `Sec-Fetch-Site`. The browser writes this header itself, and a page cannot change it. Everything that changes something must say `same-origin`. Older browsers do not send it, then `Origin` has to match. If neither is there, the answer is no. In the test, a form on another subdomain was refused, although the cookie came along.',
          'And with `GET`, nothing may ever be changed. That is the rule on which all of this rests.'
        ]
      },
      {
        title: 'renew once, and not twelve times',
        body: [
          { figure: 'race' },
          'That was the riddle with the sellers who were signed out. Their access token was valid for five minutes. After lunch, the page sent twelve requests, and all of them found an expired token. All of them used the same refresh token. The provider only accepts each one once. When it sees one for the second time, it assumes a theft and ends everything.',
          'The first idea was a common promise in the memory of the server: whoever comes second waits for the first. It works, until there are **two** servers. In the test with two, the provider was asked twice, and the session was dead.',
          'So the lock belongs in the store that all servers share. And whoever has waited reads **again** before doing anything. Both together: twelve requests over three servers, one renewal.',
          { callout: { kind: 'staff', paras: ['Many guides coordinate the renewal in the browser, with one promise for all parts and with `navigator.locks` for the tabs. That is needed if the tokens are in the browser. With a server of your own, the browser does not even notice that something is renewed. It is one of the best reasons for it: six teams cannot do anything wrong here.'] } }
        ]
      },
      {
        title: 'the session has ended: one reaction, not six',
        body: [
          'If the session is over, each part gets a `401`. If each reacts by itself, six dialogs open. So the reaction is in the shell\'s `api` function: the first `401` calls `signedOut()`, all others remain quiet.',
          'The server answers with `401` and JSON, not with a redirect to the sign-in page. `fetch` would follow it and give the part an HTML page where it expects data.',
          'What if somebody has just typed a long description? Then do not simply load a new page. The shell shows a dialog, opens the sign-in in a second window, and when that is finished, the request is sent again. If it is **another** person who signs in, everything is loaded anew.'
        ]
      },
      {
        title: 'ask again when it matters',
        body: [
          'Now the potter\'s earnings. Someone had sat down at Everard\'s computer at a market, and typed another account. Everard was signed in, so everything was in order as far as the server was concerned.',
          { figure: 'bound' },
          'The usual solution is a time window: whoever has confirmed within the last five minutes may do it. It protects against the person at the computer. It does not protect against a script that waits until Everard has confirmed something harmless. So the confirmation has to be for **one** action.',
          { stepper: 'payout' },
          'For this, the server remembers the action with its values, and the passkey signs its number. Then the server carries out what **it** has written down, not what the page sends the second time. So nobody has to repeat the request, and the question "what if it arrives twice?" is answered too: the second one finds nothing.',
          'What needs this? Ask: could money, access or the whole shop be gone afterwards? Then yes. Reading, writing, selling: no. Whoever has to confirm ten times a day no longer reads what they confirm.'
        ]
      },
      {
        title: 'one dialog, in the shell',
        body: [
          'The payouts part knows nothing of all this. It calls `api(\'/api/payout\', ...)` and gets an answer, possibly a little later. The dialog belongs to the shell. So it looks the same everywhere, and people learn that a real question looks like this and not otherwise.',
          'The text in it comes from the server: "Pay out to GB22 from now on". If the form was tampered with, the wrong account is written there. Admittedly, a script could also change the dialog, for they are on the same page. For very large sums, one therefore shows the details in a place that the page cannot reach: in the app on the phone.',
          'If services other than your own have to understand that a stronger proof is needed, there is a standard for it, RFC 9470: the service answers with `insufficient_user_authentication` and says what it wants. Your server translates that for the page.'
        ]
      },
      {
        title: 'sign out, everywhere',
        body: [
          { figure: 'out' },
          'It begins on the server. As soon as the session is deleted there, no tab and no part can do anything any more, whatever is still on the screen. Everything after that is tidying up: `Clear-Site-Data` empties the cache and storage of the browser, and the other tabs are told and load the page anew. A list of all the caches in six parts is not needed, because with a new page they are all gone.',
          'One hole only showed in the tests. If somebody signs out while a renewal is under way, it wrote the session **back** at the end, with a fresh token. Now it only writes if the session is still there.',
          { table: { title: 'What was tried, and what happened', head: ['Situation', 'Result'], rows: [
            ['12 requests, no lock', '12 renewals, session dead'],
            ['A promise per server, 2 servers', '2 renewals, session dead'],
            ['Lock in the store, 3 servers', '1 renewal, 12 answers'],
            ['Script in another part wants EVIL', '403, account unchanged'],
            ['Confirmation arrives three times', 'Carried out once'],
            ['Form on blog.loom.example', '403, foreign'],
            ['6 parts after signing out', '6 times 401, one reaction']
          ] } }
        ]
      }
    ],
    stepsAfter: [
      'If you are asked this in an interview, begin with what is to be protected, and from whom. Then: tokens on the server, cookie with a number, requests only from our own page. After that, say of your own accord what this does **not** achieve. That is the point at which the conversation becomes interesting, and it leads to the confirmation for one action by itself.',
      'Do not build the sign-in itself. The way to the identity provider and back, checking tokens and passkeys: for these there are libraries that are tested by many. What you build is what this guide shows: the session, the lock, the order of the checks, and the question when something matters.'
    ],
    staffIntro: 'A staff-level answer adds four things: what the server of your own costs, a really foreign part, support that signs in as somebody else, and how one notices that something is wrong.',
    staffPoints: [
      { title: 'The price of the server', body: [
        'Now each request goes through a server of your own and needs the session from the store. If the store is down, nobody is signed in. So it belongs to the "needed" things, with a copy and an alarm, and its owner is a team, not "everybody". What one saves: six teams that each build something of their own for tokens.',
        { callout: { kind: 'staff', paras: ['Keep it thin. It signs in, checks where a request comes from, puts the token on and passes it on. As soon as the first business rule moves in there, it becomes the place on which all six teams have to wait.'] } }
      ] },
      { title: 'A part from another company', body: [
        'A partner delivers a part for insurance. It must never run on the same page as the payouts, or it has all their rights. It gets an iframe from another domain, sees no cookie of ours, and receives through `postMessage` exactly what it needs. If it has to fetch something, our server gives it a token that is only good for that, and only for minutes.'
      ] },
      { title: 'Support looks over the shoulder', body: [
        'Support wants to see what Everard sees. Then the session does not say "Everard", but "Fitzwilliam, on behalf of Everard", from the beginning to the last service, and in each log line. Sensitive actions are not possible in such a session at all, not even with a passkey: it would be the wrong person\'s.'
      ] },
      { title: 'What one watches', body: [
        'Four numbers: how often sessions end because a refresh token was used twice (should be nearly zero, otherwise there is a mistake in the lock or a theft). How often a confirmation is asked for and broken off. How many requests are refused as foreign. And how many payout accounts are changed per hour, compared with last week. The last one finds what no rule has foreseen.'
      ] }
    ],
    walks: [
      { label: 'tokens.js: renewed once, whatever happens', lang: 'js',
        code: `// On our server: a valid access token for this session, renewed at most once at a time.
export function makeTokens({ store, refresh, now = Date.now, wait = ms => new Promise(r => setTimeout(r, ms)) }) {
  return async function tokenFor(sid) {
    for (let tries = 0; tries < 50; tries++) {
      const session = await store.get(sid);
      if (!session) return null;                                   // signed out meanwhile
      if (session.expires - 30_000 > now()) return session.access;

      const ticket = await store.lock(\`refresh:\${sid}\`, 10_000);
      if (!ticket) {                                               // another request is on it
        await wait(50);
        continue;                                                  // then read again
      }
      try {
        const fresh = await store.get(sid);
        if (!fresh) return null;
        if (fresh.expires - 30_000 > now()) return fresh.access;   // it was faster than we were
        const next = await refresh(fresh.refresh);                 // the old one is used up now
        if (!next) { await store.delete(sid); return null; }
        const still = await store.replace(sid, { ...fresh, ...next });   // only if it is still there
        return still ? next.access : null;
      } finally {
        await store.unlock(\`refresh:\${sid}\`, ticket);
      }
    }
    throw new Error('refresh takes too long');
  };
}`,
        notes: [
          '`lock` gives out a ticket, and only this ticket opens it again. In Redis: `SET key ticket NX PX 10000`, and for opening a tiny script that compares.',
          '`replace` only writes if the entry is still there (`SET ... XX`). Before that, signing out during a renewal was undone. One of the tests checks it.',
          '30 seconds before the end it is renewed already, so that the token does not expire on the way.'
        ] },
      { label: 'guard.js: from our own page?', lang: 'js',
        code: `// Did this request come from our own page? Runs before everything that changes something.
export function fromOurPage(req, origin) {
  if (['GET', 'HEAD'].includes(req.method)) return true;           // these must never change anything
  const site = req.headers['sec-fetch-site'];
  if (site) return site === 'same-origin';                         // written by the browser, not by the page
  return req.headers.origin === origin;                            // older browsers; missing means no
}

export const sessionCookie = sid =>
  \`__Host-session=\${sid}; Path=/; Secure; HttpOnly; SameSite=Strict\`;

export const readSession = req =>
  /(?:^|;\\s*)__Host-session=([\\w-]+)/.exec(req.headers.cookie ?? '')?.[1];`,
        notes: [
          '`same-site` is refused on purpose: that would be another subdomain.',
          'With `SameSite=Strict`, the cookie is missing on the first click from a mail. Since the page itself contains nothing personal and fetches its data with `/api`, nobody notices.',
          'RFC 10017 names a header of your own as a protection. A foreign page cannot send one without asking first. Both together do no harm.'
        ] },
      { label: 'confirm.js: exactly this one action', lang: 'js',
        code: `// Sensitive actions wait on the server until the person has confirmed exactly this one.
import { randomUUID } from 'node:crypto';

export function makeConfirm({ store, verify, now = Date.now, ms = 5 * 60_000 }) {
  return {
    // instead of doing it: remember it, and say what is to be confirmed
    async ask(user, action, values, summary) {
      const id = randomUUID();
      await store.set(\`pending:\${id}\`, { user, action, values, until: now() + ms });
      return { status: 403, body: { code: 'confirm', id, summary } };
    },
    // the passkey has signed this id; run the remembered action, once
    async answer(user, id, proof, run) {
      const pending = await store.get(\`pending:\${id}\`);
      if (!pending || pending.user !== user || pending.until < now()) return { status: 410, body: { code: 'too-late' } };
      if (!await verify(user, id, proof)) return { status: 403, body: { code: 'not-confirmed' } };
      if (!await store.take(\`pending:\${id}\`)) return { status: 409, body: { code: 'already-done' } };
      return { status: 200, body: await run[pending.action](user, pending.values) };
    },
  };
}`,
        notes: [
          '`verify` checks the passkey. The `id` is the challenge that it signs. Take a library for this.',
          '`take` deletes and says whether something was there. Of three simultaneous confirmations, only one gets a yes.',
          'The values come from `pending`, never from the second request.'
        ] },
      { label: 'api.js: all that the parts get to see', lang: 'js',
        code: `// In the shell. All parts get this one function, and nothing else about signing in.
export function makeApi({ fetch, askPerson, signedOut }) {
  let over = false;

  const send = async (path, options) => {
    const res = await fetch(path, { ...options, credentials: 'same-origin' });
    if (res.status === 401 && !over) { over = true; signedOut(); }    // once, however many ask
    return res;
  };

  return async function api(path, { method = 'GET', body } = {}) {
    const res = await send(path, {
      method,
      headers: body && { 'content-type': 'application/json' },
      body: body && JSON.stringify(body),
    });
    if (res.status !== 403) return res;

    const answer = await res.clone().json().catch(() => ({}));
    if (answer.code !== 'confirm') return res;                       // really not allowed
    const proof = await askPerson(answer.summary, answer.id);         // the passkey dialog
    if (!proof) return res;                                           // the person said no
    return send('/auth/confirm', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: answer.id, proof }),
    });
  };
}`,
        notes: [
          'A part does not know whether a confirmation was in between. It just waits a little longer.',
          'If the person says no, the part gets the 403 and leaves the form as it was.'
        ] }
    ],
    demos: [
      {
        title: 'Twelve requests after lunch',
        intro: 'The access token has expired. Choose how many servers there are and how they coordinate, then send the requests.',
        markup: `<div class="demo-controls"><label>Requests <input type="range" class="rf-n" min="1" max="12" value="12"> <output class="rf-no">12</output></label><label>Servers <select class="rf-s"><option>1</option><option selected>2</option><option>3</option></select></label><label>Coordination <select class="rf-h"><option value="none">none</option><option value="mem">a promise per server</option><option value="lock">a lock in the store</option></select></label></div>
          <div class="demo-stage"><ol class="rf-list"></ol></div><p class="demo-readout rf-read" aria-live="polite"></p>`,
        css: '.rf-list{margin:0;padding-left:22px;font-size:14px;display:grid;gap:4px}.rf-list .rf-bad{color:#dc2626;font-weight:600}.rf-list .rf-good{color:#16a34a;font-weight:600}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function show() { const n = +$('.rf-n').value, s = +$('.rf-s').value, how = $('.rf-h').value; $('.rf-no').value = n; const asks = how === 'none' ? n : how === 'mem' ? Math.min(n, s) : 1, dead = asks > 1, li = (t, c) => G.el('li', { class: c || '' }, t);
            G.put($('.rf-list'), [li('Refresh token r1 is used. The provider gives out r2.', 'rf-good'), dead && li(`r1 comes again${asks > 2 ? `, ${asks - 1} more times` : ''}. The provider thinks of theft.`, 'rf-bad'), dead && li('r1, r2 and everything that belongs to them is blocked.', 'rf-bad'), !dead && n > 1 && li(`${n - 1} ${n === 2 ? 'request waits' : 'requests wait'} and ${n === 2 ? 'reads' : 'read'} the new token.`, 'rf-good')].filter(Boolean)); G.put($('.rf-read'), `The provider was asked ${asks} ${asks === 1 ? 'time' : 'times'}. ${dead ? 'The person is signed out and does not know why.' : how === 'mem' && n > 1 ? 'That went well, because there is only one server.' : 'The person notices nothing.'}`); }
          for (const c of ['.rf-n', '.rf-s', '.rf-h']) $(c).addEventListener('input', show); show();
        },
        read: 'Set one server and "a promise per server". It works. Then the marketplace grows, and a second server is added.'
      },
      {
        title: 'Which confirmation is worth something?',
        intro: 'Everard confirms something harmless. A script on the page is waiting. Go through the minutes with both ways.',
        markup: `<div class="demo-controls"><label>The confirmation is valid for <select class="cf-h"><option value="time">everything, for 5 minutes</option><option value="one">exactly one action</option></select></label><button type="button" class="cf-ev">Everard: change my shop name</button><button type="button" class="cf-js">Script: payout to EVIL</button><button type="button" class="cf-min">Six minutes pass</button></div>
          <div class="demo-stage"><p class="cf-acc"></p><ul class="cf-log"></ul></div><p class="demo-readout cf-read" aria-live="polite"></p>`,
        css: '.cf-acc{margin:0 0 8px;font-weight:700}.cf-log{margin:0;padding-left:20px;font-size:14px;display:grid;gap:4px}',
        js(root, G) {
          const $ = s => root.querySelector(s); let acc = 'GB11', t = 0, until = -1, n = 80, log = [];
          const time = () => `14:${String(t).padStart(2, '0')}`, say = (line, note) => { log.unshift(`${time()} ${line}`); show(note); };
          function show(note) { G.put($('.cf-acc'), `Money goes to: ${acc}`); G.put($('.cf-log'), log.slice(0, 6).map(l => G.el('li', {}, l))); G.put($('.cf-read'), note); }
          $('.cf-ev').addEventListener('click', () => { n++; t++; until = t + 5; say(`Everard confirms with the passkey: new shop name (p-${n}). Done.`, $('.cf-h').value === 'time' ? 'For five minutes, the server now lets everything through.' : `The signature was for p-${n}, and p-${n} is used up.`); });
          $('.cf-js').addEventListener('click', () => { n++; if ($('.cf-h').value === 'time' && t <= until) { acc = 'EVIL'; return say('The script sends a payout to EVIL. The server: confirmed not long ago, fine.', 'The person was asked, but not about this.'); } say(`The script sends a payout to EVIL. The server remembers p-${n} and asks for a signature.`, 'A dialog opens: "Pay out to EVIL from now on". The script cannot sign it, and Everard is warned.'); });
          $('.cf-min').addEventListener('click', () => { t += 6; say('Nothing happens.', 'A time window closes at some point. A script can wait for the next one.'); });
          $('.cf-h').addEventListener('change', () => { acc = 'GB11'; t = 0; until = -1; log = []; show('Started again. First Everard, then the script?'); }); show('Nothing has been confirmed yet.');
        },
        read: 'Order matters: first Everard, then the script. Then the same with "exactly one action".'
      }
    ],
    mistakes: [
      { wrong: 'Tokens in `localStorage` or in an event between the parts.', right: 'Every script on the page can read them and take them along. They stay on the server.' },
      { wrong: '"The cookie is `HttpOnly`, so XSS is no problem."', right: 'The script sends requests from the open page. It only cannot take the key along.' },
      { wrong: 'Relying on `SameSite` alone.', right: 'Your other subdomains count as the same site. Check `Sec-Fetch-Site` or `Origin`.' },
      { wrong: 'Coordinating the renewal with a promise in the memory.', right: 'It ends at the next server. The lock belongs in the common store.' },
      { wrong: 'After a confirmation, everything is open for five minutes.', right: 'Confirm one action, with the values that the server has remembered.' },
      { wrong: 'Each part reacts to 401 by itself.', right: 'Six dialogs. One function in the shell reacts, once.' },
      { wrong: 'Signing out only clears the browser.', right: 'First delete the session on the server. The browser is only tidied up.' }
    ],
    say: [
      'The parts never see a token. A backend of our own does the sign-in, keeps access and refresh token in the session, and gives the browser a cookie with a random number, `HttpOnly`, `Secure`, `SameSite=Strict`. For changes, the server also checks that the request comes from our own origin, because other subdomains count as the same site.',
      'I would say openly what this does not solve. All remotes run on one page, so a malicious script in any of them can send requests as long as the page is open. It cannot take the tokens along. Against the rest, a strict CSP helps, and an additional confirmation for what really hurts.',
      'With rotating refresh tokens, two renewals at once look like a theft, and the provider ends the session. So there is a lock per session in the common store, and whoever has waited reads again first. Since this is on the server, neither the parts nor the tabs have to coordinate.',
      'For a step-up, I bind the confirmation to the action. The server remembers it with its values, the passkey signs its number, and the server carries out what it has remembered, once. The dialog belongs to the shell. The remotes only call `api()` and wait a little longer.'
    ],
    follow: [
      ['Would it not be enough to give each part its own token with few rights?', 'It would be nice, but on a common page it does not hold. The scripts share the memory, so one can read the token of the other or call its functions. Separate rights need a real border: another domain in an iframe. If a part is really so foreign that you do not trust it, take the iframe. If you trust it, the separate token is only more work.'],
      ['What if somebody has no passkey?', 'Then a second factor such as a code from an app, plus the password. This is weaker, since a code can be typed into a false page, and it does not know which action it is for. So for these people I would add something: a link by mail that shows the action, and a longer waiting time before the first payout. And after a successful confirmation is a good moment to offer a passkey.'],
      ['How long is a session valid?', 'Two limits. If nothing happens, for instance two weeks, so that people do not have to sign in every day. And an absolute limit, for instance three months, or as long as the refresh token lives. This can be this generous **because** sensitive actions are confirmed separately. Without that, one has to keep the session short, annoys everybody, and still protects badly in the first ten minutes.'],
      ['How does this work with server rendering?', 'Well, the server that draws the page sees the same cookie and asks the same session. It must only take care that personal pages are not kept in a common cache: `Cache-Control: private, no-store`. And the renewal can also be set off while drawing. The tokens are in the session store, so no new cookie has to be written, and that is good, because once the first bytes of a page have been sent, headers can no longer be changed.'],
      ['What about a mobile app that uses the same services?', 'It does not need this server. It can keep its tokens in the safe place of the operating system and speak with the identity provider itself. The services behind it see the same kind of access token in both cases. Only the lock for renewing is needed there as well, if several requests run at once. The confirmation for one action is the same: the server remembers it, the phone signs it.']
    ],
    quiz: [
      ['Which part of the sign-in can a malicious script in the reviews part take along?', 'None. It cannot read the cookie, and the tokens are not in the browser.'],
      ['And what can it do all the same?', 'Send requests as the signed-in person, as long as the page is open.'],
      ['Why does a promise in memory not protect against a double renewal?', 'It is only valid in one server. With two, the token is used twice.'],
      ['`Sec-Fetch-Site: same-site` with a POST. Let it through?', 'No. That is another subdomain. Only `same-origin`.'],
      ['Where do the values come from that are carried out after the confirmation?', 'From what the server remembered at the first request.'],
      ['The same confirmation arrives twice. What happens?', 'The second one finds no entry any more.'],
      ['Somebody signs out while a token is being renewed. What must not happen?', 'That the renewal writes the session back.']
    ],
    takeaways: [
      'Tokens on the server, a number in the cookie.',
      'HttpOnly prevents taking along, not using.',
      'Changes only from our own origin.',
      'The lock for renewing is in the common store.',
      'After waiting: read again.',
      'Confirm an action, not a time window.',
      'The server carries out what it has remembered.',
      'Signing out begins on the server.'
    ],
    related: ['auth-token-storage', 'cookies-samesite-csrf', 'oauth-pkce-sso-logout', 'mfe-cross-communication', 'mfe-partner-remote-checkout-sandbox'],
    staff: [
      'Keep the server thin, and give it one owner.',
      'Foreign companies: iframe, another domain.',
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
      good: [
        'BFF: tokens in the server session, browser gets a `__Host-` cookie (`HttpOnly; Secure; SameSite=Strict`), changes only with `Sec-Fetch-Site: same-origin`. That stops token theft, not a script acting while the page is open. Refresh behind a lock in the **shared store**, then re-read: 12 requests on 3 servers gave 1 refresh; a promise per server killed the session.',
        'Step-up bound to **one action**: the server stores action and values, the passkey signs its id, the server runs what it stored, once. A five-minute window lets a script ride along. One `api()` in the shell handles 401 (once) and the confirm dialog; sign-out starts on the server.'
      ],
      code: { lang: 'js', tags: ['BFF', 'refresh token', 'step-up', 'passkey'], src: "async function tokenFor(sid) {\n  while (true) {\n    const s = await store.get(sid);\n    if (!s) return null;\n    if (s.expires - 30_000 > Date.now()) return s.access;\n    const ticket = await store.lock('refresh:' + sid, 10_000);   // shared by all servers\n    if (!ticket) { await sleep(50); continue; }                  // then read again\n    try {\n      const fresh = await store.get(sid);\n      if (!fresh) return null;\n      if (fresh.expires - 30_000 > Date.now()) return fresh.access;\n      const next = await refresh(fresh.refresh);                 // usable only once\n      if (!next) { await store.delete(sid); return null; }\n      return await store.replace(sid, { ...fresh, ...next }) ? next.access : null;\n    } finally { await store.unlock('refresh:' + sid, ticket); }\n  }\n}" }
    }
  });
})();
