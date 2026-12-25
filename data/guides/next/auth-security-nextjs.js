(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  // Stepper frame: five stations of one request. n = station reached, k = result there.
  const names = ['proxy', 'page', 'who is it?', 'may they?', 'which fields?'];
  const fr = (n, ok, sub, note) => `${names.map((t, i) => `${B(12 + i * 142, 40, 126, 60, i < n - 1 ? 'f-green' : i === n - 1 ? ok ? 'f-green' : 'f-red' : 'f-grey', [t, 'd-bold d-small'], [i < n - 1 ? 'passed' : i === n - 1 ? sub : '-', S])}${i < 4 ? A(`M${138 + i * 142} 70 H${151 + i * 142}`, i < n - 1 ? '-good' : '') : ''}`).join('')}${T(75, 24, 'optional', 'd-dim d-small d-mid')}${T(501, 24, 'data access layer', 'd-dim d-small d-mid')}${T(360, 138, note, `${ok ? 'd-good' : 'd-bad'} d-mid`)}`;

  registerGuide('auth-security-nextjs', {
    schema: 2,
    id: 'auth-security-nextjs', track: 'next', order: 8, level: 'Hard',
    title: 'Authentication and security in Next.js: where to check, sessions, server-only code and secrets',
    concepts: ['nextjs', 'authentication', 'authorisation', 'sessions', 'security', 'server-only'],
    verified: '2026-12-25',
    goal: 'A violin workshop has a login, a proxy that sends strangers away, and a layout that says "please sign in". All three work. And still, one customer can read the workshop\'s private remarks about another customer\'s violin, and a stranger can cancel a repair. By the end of this guide you will be able to put the checks where nobody can walk around them, store a session safely, send only the fields that the screen needs, and prove with a few requests that it holds.',
    question: ['Authentication and security in Next.js: where to check, sessions, server-only code and secrets.'],
    ask: [
      'What is the difference between **authentication** and **authorisation**?',
      '**Where** do you check that a user may see or change something, and why not only in the proxy or in a layout?',
      'How do you store a **session** safely, and how do you end it?',
      'How do you make sure that **secrets** and private fields never reach the browser?'
    ],
    plain: 'Somebody asks your server for something. How do you know who it is? How do you know that they may have it? And how do you make sure that the answer contains nothing more than what they may have?',
    expects: [
      'That you keep the two questions apart: **who** is it, and **may** they do this with **this** item?',
      'That you check next to the data, and treat the proxy and the layout as comfort.',
      'That you call a **Server Action** what it is: a public address.',
      'That you know what ends up in the HTML when you pass an object to a Client Component.',
      'That you can end a session on the server, and test all this with **two accounts**.'
    ],
    words: [
      ['Authentication', 'Finding out who somebody is, for example with a password or a passkey.'],
      ['Authorisation', 'Deciding whether this person may do this with this thing.'],
      ['Session', 'The memory of the server that this browser has signed in.'],
      ['Token', 'A long random text that nobody can guess. The browser shows it with each request.'],
      ['`HttpOnly`', 'A cookie with this mark cannot be read by scripts in the page.'],
      ['`SameSite`', 'A mark that says whether the cookie is sent when the request comes from another website.'],
      ['`__Host-`', 'A start of a cookie name. The browser accepts it only with `Secure`, with the path `/` and without a domain.'],
      ['Data access layer', 'A few functions on the server through which all data passes. They check, and they select the fields.'],
      ['DTO', 'Data transfer object: a new small object with only the fields the screen needs.'],
      ['`server-only`', 'An import that stops the build if the file would end up in the browser.'],
      ['Server Action', 'A function on the server that a form or a button calls. Behind it is a POST request.'],
      ['Proxy', 'Code that runs before the page, in `proxy.ts`. Before version 16 it was called middleware.'],
      ['Payload', 'The data that React sends to the browser along with the HTML, among it all props of Client Components.'],
      ['IDOR', 'A classic hole: you change the number in the address and see the data of somebody else.']
    ],
    prereqs: [['server-actions-route-handlers', 'Server Actions and Route Handlers'], ['routing-and-proxy', 'what the proxy does'], ['cookies-samesite-csrf', 'cookies, SameSite and CSRF']],
    analogy: {
      title: 'the ticket at the violin workshop',
      paras: [
        'Whoever brings a violin to the Harebell workshop gets a ticket. A friendly student sits at the front door and sends away people without a ticket. That saves everybody time. But the student does not read what is on it, and there is a back door for deliveries.',
        'So the real check happens at the shelf. Odile takes the ticket, looks at the number, and looks at the name on the violin case. Only if both fit does she hand it over. And she hands over the violin, not the page of her notebook in which she wrote "customer is difficult". If the student is ill one day, no violin is lost.'
      ]
    },
    figures: [
      {
        id: 'doors', viewBox: '0 0 720 262', title: 'There are more doors than the page',
        desc: 'Four ways into the app: a page, a Server Action, a Route Handler, and a request that asks only for the payload of a page. The proxy covers only the paths in its matcher, the layout covers only what is seen. All four go through the data access layer, which stands directly before the database.',
        caption: 'Every way ends at the data. So this is the place where **one** check covers all of them.',
        svg: `${[['page', 'GET /jobs/101'], ['Server Action', 'POST to any page that has it'], ['Route Handler', 'GET /api/jobs/101'], ['only the payload', 'GET with a special header']].map(([a, b], i) => `${B(12, 14 + i * 60, 236, 48, 'f-blue', [a, 'd-bold d-small'], [b, S])}${A(`M248 ${38 + i * 60} C300 ${38 + i * 60} 310 ${98 + i * 22} 356 ${98 + i * 22}`)}`).join('')}
          ${B(360, 64, 190, 134, 'f-green', ['data access layer', 'd-bold d-small'], ['who is it?', R], ['may they?', R], ['which fields?', R])}${A('M550 131 H596', '-good')}${B(600, 101, 108, 60, 'f-grey', ['database', 'd-bold d-small'])}`
      },
      {
        id: 'session', viewBox: '0 0 720 226', title: 'What the browser has, and what the server has',
        desc: 'The browser holds a cookie named __Host-session with a random token, marked Secure, HttpOnly and SameSite Lax. The server holds a table with the hash of the token, the user and the end time. On sign-out the line in the table is deleted, and the cookie is worth nothing any more.',
        caption: 'The cookie contains **no information**, only a number that nobody can guess. If the line on the server is gone, the copy of a cookie is useless.',
        svg: `${T(130, 22, 'in the browser', 'd-dim d-small d-mid')}${B(12, 34, 262, 100, 'f-blue', ['__Host-session', 'd-mono d-small'], ['43 random characters', 'd-bold d-small'], ['Secure, HttpOnly, SameSite=Lax', S])}
          ${A('M274 84 H376')}${T(325, 72, 'hash it', 'd-dim d-small d-mid')}${T(544, 22, 'on the server', 'd-dim d-small d-mid')}
          ${B(380, 34, 328, 44, 'f-green', ['hash 5f1c...  ada  until 1 Jan', 'd-mono d-small'])}${B(380, 90, 328, 44, 'f-green', ['hash 9b07...  ben  until 1 Jan', 'd-mono d-small'])}
          ${B(12, 162, 262, 44, 'f-orange', ['Ada signs out', 'd-bold d-small'])}${A('M274 184 H376')}${B(380, 162, 328, 44, 'f-red', ['her line is deleted', 'd-bold d-small'], ['the old cookie leads to /login', S])}`
      },
      {
        id: 'layout', viewBox: '0 0 720 236', title: 'The layout says no, and the page is sent all the same',
        desc: 'Measured. A layout shows the sentence please sign in when there is no user. The page inside it runs anyway. The response contains the sentence that the visitor sees, and in the payload the text takings this week 4180.',
        caption: 'On the screen everything looks right. With **view source**, the secret number is there.',
        svg: `${B(12, 24, 190, 70, 'f-blue', ['layout', 'd-bold d-small'], ['no user: show a sentence', S])}${B(12, 134, 190, 70, 'f-orange', ['page', 'd-bold d-small'], ['runs anyway', S])}
          ${A('M202 59 H286')}${A('M202 169 H286', '-bad')}${B(290, 12, 418, 208, 'f-none', ['', R])}${T(310, 36, 'one response, status 200', S)}
          ${B(310, 48, 378, 50, 'f-green', ['visible: Please sign in', 'd-bold d-small'])}${B(310, 134, 378, 70, 'f-red', ['in the payload:', S], ['TAKINGS THIS WEEK 4180', 'd-mono d-small'])}`
      },
      {
        id: 'fields', viewBox: '0 0 720 236', title: 'What you pass on is what you send',
        desc: 'On the left the row from the database with violin, status, price, buyingPrice and note. The leaky version passes the whole row to a Client Component. The payload then contains buyingPrice 35 and the note crack near the bridge, though the screen shows neither. The safe version makes a new object with four fields.',
        caption: 'The component shows three fields. The browser receives **all** of them, unless you choose on the server.',
        svg: `${T(110, 22, 'row in the database', 'd-dim d-small d-mid')}${B(12, 34, 196, 178, 'f-grey', ['violin, status', R], ['price: 120', R], ['ownerId: ben', 'd-warn d-small'], ['buyingPrice: 35', 'd-warn d-small'], ['note: crack near', 'd-warn d-small'], ['the bridge', 'd-warn d-small'])}
          ${A('M208 70 H296', '-bad')}${T(252, 58, 'job', 'd-mono d-small d-mid')}${B(300, 34, 408, 74, 'f-red', ['all fields are in the page', 'd-bold d-small'], ['&quot;buyingPrice&quot;:35,&quot;note&quot;:&quot;crack near the bridge&quot;', M])}
          ${A('M208 176 H296', '-good')}${T(252, 164, 'getJob', 'd-mono d-small d-mid')}${B(300, 138, 408, 74, 'f-green', ['a new object with four fields', 'd-bold d-small'], ['id, violin, status, price', M])}`
      },
      {
        id: 'answers', viewBox: '0 0 720 262', title: 'Five requests for a repair, two versions',
        desc: 'Results from the test app. No cookie: the safe version sends to login. A made-up cookie: login, though the proxy let it pass. Ada asks for her own job 101: 200. Ada asks for Ben\'s job 102: the safe version answers 404, the leaky one 200 with the private note. Ada with the cookie from before her sign-out: login.',
        caption: 'The fourth line is the one that is missing in most test suites: a **signed-in** user, and somebody else\'s number.',
        svg: `${T(400, 22, 'check at the data', 'd-bold d-small d-mid')}${T(612, 22, 'only "is signed in"', 'd-bold d-small d-mid')}
          ${[['no cookie', 'to /login', 'to /login', 1], ['a cookie that somebody made up', 'to /login', 'to /login', 1], ['Ada asks for her own, 101', '200', '200', 1], ["Ada asks for Ben's, 102", '404', '200, with the note', 0], ['old cookie after signing out', 'to /login', 'to /login', 1]].map(([a, b, c, ok], i) => `${T(14, 58 + i * 46, a, ok ? R : 'd-bold d-small')}${B(310, 34 + i * 46, 180, 38, 'f-green', [b, R])}${B(510, 34 + i * 46, 200, 38, ok ? 'f-green' : 'f-red', [c, ok ? R : 'd-bold d-small'])}`).join('')}`
      }
    ],
    steppers: [{
      id: 'request', viewBox: '0 0 720 156', title: 'Seven requests, and where each one stops',
      desc: 'Seven frames with five stations: proxy, page, who is it, may they, which fields. 1: no cookie, stopped by the proxy. 2: made-up cookie, passes the proxy, stopped at who is it. 3: Ada wants job 102, stopped at may they. 4: Ada wants job 101, gets four fields. 5: a stranger posts the safe action from a page without proxy, stopped at who is it. 6: a stranger posts the leaky action, which has no data layer, and the job is cancelled. 7: a request from a foreign website is refused by Next.js before the action runs.',
      svg: `<g class="step-frame" data-caption="Step 1: somebody without a cookie opens the page of repair 101. The proxy sees that there is no cookie and sends them to the login. This is quick and friendly, and it saves the work behind it.">${fr(1, false, 'no cookie', '307 to /login')}</g>
        <g class="step-frame" data-caption="Step 2: somebody writes a cookie by hand, with the value abc. The proxy only looks whether a cookie is there, so it lets the request pass. The data layer finds no session for it. Now the request ends.">${fr(3, false, 'unknown', 'a cookie alone proves nothing')}</g>
        <g class="step-frame" data-caption="Step 3: Ada is really signed in, and changes the number in the address from 101 to 102. The first three stations are fine with that. The fourth one compares the owner of the job with Ada, and answers as if the job did not exist.">${fr(4, false, 'not hers', '404: she does not even learn that it exists')}</g>
        <g class="step-frame" data-caption="Step 4: Ada opens her own job. All checks pass, and the last station makes a new object with id, violin, status and price. The buying price and the note stay on the server.">${fr(5, true, 'four of seven', '200, and nothing too much in it')}</g>
        <g class="step-frame" data-caption="Step 5: a stranger sends the form of the safe action from the page with the offers. The proxy does not cover this page. The action calls the same data layer, and that sends the stranger to the login.">${fr(3, false, 'nobody', 'the action asks for itself')}</g>
        <g class="step-frame" data-caption="Step 6: the same with the leaky action. It writes to the database directly, because the button was only shown to signed-in people. The answer was 200, and the violin of Ben was cancelled by somebody without an account.">${names.map((t, i) => `${B(12 + i * 142, 40, 126, 60, i < 2 ? 'f-green' : 'f-none', [t, 'd-bold d-small'], [i < 2 ? 'passed' : 'missing', i < 2 ? S : 'd-bad d-small'])}${i < 4 ? A(`M${138 + i * 142} 70 H${151 + i * 142}`, '-bad') : ''}`).join('')}${T(75, 24, 'optional', 'd-dim d-small d-mid')}${T(501, 24, 'data access layer', 'd-dim d-small d-mid')}${T(360, 138, 'job 102: cancelled by a stranger', 'd-bad d-mid')}</g>
        <g class="step-frame" data-caption="Step 7: a form on a foreign website sends the same request. Next.js compares the origin of the request with its own host. They differ, so the action does not run at all. This protects against foreign pages, and not against somebody who writes requests by hand.">${fr(2, false, 'other origin', '500: Invalid Server Actions request')}</g>`
    }],
    bigPicture: [
      'Think of three questions, always in this order. **Who** is it? **May** they do this, with exactly this item? **What** do they get back? Nearly every hole in a web app is one of these questions that nobody asked at some door.',
      { figure: 'doors' },
      'A Next.js app has many doors. The page is only the most visible one. A Server Action can be called without your button, a Route Handler without your page, and the data of a page without its layout. You cannot guard every door by hand for years. But all doors lead to the same database. So put the three questions there, into a few functions that everybody has to use.'
    ],
    stepsIntro: ['The Harebell workshop repairs violins, and customers follow their repair at `harebell.example`. Odile is the master, Tomas writes the site. Ada has a viola in repair, number 101, and Ben a small violin, number 102. For this guide, a small local app was built with Next.js 16.5.3, React 19.3.1 and Node 24.24.0. It has each part twice, a safe one and a leaky one, and every result below comes from requests to it. The login itself was a stand-in without passwords: that part belongs to a library or a login service.'],
    steps: [
      {
        title: 'store the session so that a copy is worth little',
        body: [
          'After the login, the server makes a random token and puts it into a cookie. In its own table, it stores only a **hash** of the token, with the user and an end date. So somebody who reads the table cannot sign in with it.',
          { figure: 'session' },
          'The marks of the cookie each close one hole. `HttpOnly`: a script in the page cannot read it. `Secure`: it travels only over HTTPS. `SameSite=Lax`: foreign pages cannot send it along with a form. The name begins with `__Host-`, so that no other subdomain can plant a cookie with this name.',
          'The other way is a signed or encrypted cookie that contains the user. The server then needs no table. But it cannot take a session back before its time is over. For a workshop, both are fine. When an employee leaves or a phone is stolen, you want the table.'
        ]
      },
      {
        title: 'write the data access layer',
        body: [
          'It is not a framework. It is a folder with functions such as `getJob(id)` and `cancelJob(id)`. Each one asks the three questions and only then touches the database. The rest of the app may not import the database at all, and a lint rule can enforce that.',
          { stepper: 'request' },
          'The function that reads the session is wrapped in `cache` from React. The page of a repair asks for the user in its title and in its content. In the test, the session was looked up **once** for the page.',
          'If a job belongs to somebody else, the answer is the same as for a job that does not exist: 404. With 403, Ada would learn that number 102 exists.'
        ]
      },
      {
        title: 'do not trust the layout',
        body: [
          { figure: 'layout' },
          'This looks so natural that nearly everybody writes it once: the layout reads the user, and shows either the page or a sentence. In the test, a visitor without a cookie saw "Please sign in". But the page inside had been rendered all the same, and the takings of the week were in the response.',
          'The reason is how the App Router works. The router renders the parts of a route, and the layout only decides where the finished part is **shown**. There is a second problem: when somebody moves between two pages with the same layout, the layout is not rendered again. A session that has ended in the meantime is not noticed there.',
          'So the page asks for itself, by calling `requireUser()` or a function of the data layer. The layout may read the user to show the name.'
        ]
      },
      {
        title: 'use the proxy for comfort',
        body: [
          'The proxy sends people without a cookie to the login, before any page is rendered. That is good for the person and for the server. It should only look at the cookie and not ask the database, because it also runs for links that are loaded in advance.',
          'But it is not the lock. Its `matcher` is a list of paths, and somebody will forget a path. In the test, the page with the offers was not in the list, and the leaky action could be called from there.',
          { callout: { kind: 'warn', paras: ['It has also happened that the check itself could be skipped. In March 2025, a hole in Next.js became known, CVE-2025-29927: with a special header, a request passed the middleware without running it. It was fixed in 15.2.3 and 14.2.25. Apps with a check next to the data stayed safe also before the update.'] } }
        ]
      },
      {
        title: 'treat a Server Action as a public address',
        body: [
          'An action looks like a function that your button calls. In fact it is a POST request with an id, and the id is in the HTML. Whoever has seen the page once can send it as often as they like, with any values.',
          'So an action begins as a Route Handler does: check who it is, check the input, check the right to this item. It is best to leave this to the data layer. In the test, the action with the check answered a stranger with the way to the login, and Ada with 404 for Ben\'s violin. The action without the check cancelled the repair for a stranger.',
          'Next.js helps in three ways. The ids are hard to guess, actions that nobody uses are removed, and a request from a foreign origin is refused. All three are useful, and none of them asks whether this person may do this.'
        ]
      },
      {
        title: 'send only what is needed',
        body: [
          { figure: 'fields' },
          'Whatever you pass to a Client Component as a prop is written into the page, whether the component shows it or not. In the leaky version, "crack near the bridge" and the buying price were in the source of the page.',
          'So the data layer returns a new object in which each field is named. Do not remove fields from the row: if a column is added next year, it would be sent automatically.',
          'React has a second net, called taint. In the test, the rows of the database were marked, and the leaky page then failed with the error "a whole job must not go to the browser". It is switched on under `experimental`, so use it as an addition, and not as the plan.'
        ]
      },
      {
        title: 'keep the secrets on the server, and try to break in',
        body: [
          'Keys live in environment variables, and only the data layer reads them. A name that begins with `NEXT_PUBLIC_` is written into the files for the browser during the build. In the test, a search in these files found the public key once and the two others not at all.',
          'Put `import \'server-only\'` into the first line of each file with keys or data access. When a Client Component imported such a file in the test, the build stopped and named the file. Without this line, a mistake could go unnoticed.',
          { figure: 'answers' },
          'Then write the test that counts: two accounts, and each one asks for the things of the other, through the page, the handler and the action.',
          { table: { title: 'Where to check, and what it is worth', head: ['Place', 'Good for', 'Enough on its own?'], rows: [
            ['`proxy.ts`', 'a quick way to the login', 'no, it knows only the cookie and a list of paths'],
            ['layout', 'showing the name', 'no, the page runs anyway'],
            ['hiding a button', 'a tidy screen', 'no, the action stays reachable'],
            ['page, action or handler', 'reading the input, a good error message', 'only until somebody forgets one'],
            ['data access layer', 'who, may they, which fields', 'yes, if there is no other way to the data']
          ] } }
        ]
      }
    ],
    stepsAfter: ['Tomas wrote one sentence at the top of the folder: "If you import the database outside of this folder, you have built a new door." The lint rule says the same in a less friendly way.'],
    staffIntro: 'A staff-level answer adds four points: ending sessions, caching, limits, and how a team keeps this up for years.',
    staffPoints: [
      { title: 'Plan the end of a session, not only the start', body: [
        'When does access end? On sign-out, after a password change, when an employee leaves, after a time without use. In the test, Ada\'s old cookie was worth nothing after the sign-out, because the line on the server was gone. If the server had only deleted the cookie, a copy would still work.',
        'Make a new token at each login and when somebody gets more rights. And ask for the password or passkey again before dangerous steps, such as changing the bank account.'
      ] },
      { title: 'A check and a cache can work against each other', body: [
        'If you cache `getJob(id)` with `\'use cache\'`, the answer for Ada may be given to Ben. So the check stays outside of the cached function, and the cached part gets everything it depends on as an argument, the user included. Personal pages were sent with `private, no-store` in the test. Look at this header after each change of the hosting.'
      ] },
      { title: 'Checks that are not about the user', body: [
        'Limit how often somebody can try to log in and how often an expensive action may run. Check the shape of all input on the server, because types do not exist when the program runs. Give the same message for "unknown address" and "wrong password".',
        { callout: { kind: 'staff', paras: ['Write down what happened: who changed which item, and which requests were refused. One 404 for a foreign number is a typing error. Three hundred in a minute is somebody who counts upwards.'] } }
      ] },
      { title: 'Make the safe way the short way', body: [
        'People under pressure take the shortest way. If `getJob(id)` is shorter than a query of your own, everybody will use it. So offer ready functions, forbid the import of the database elsewhere, and let the test with two accounts run for each new route.',
        'Buy the login itself. Passwords, passkeys, two factors and reset mails are a product of their own. But no product knows who may see violin 102. That part always stays with you.'
      ] }
    ],
    walks: [
      { label: 'the session', lang: 'js',
        code: `// lib/session.js
import 'server-only';
import { randomBytes, createHash } from 'node:crypto';
import { cookies } from 'next/headers';
import { cache } from 'react';

const hash = token => createHash('sha256').update(token).digest('hex');

export async function startSession(userId) {
  const token = randomBytes(32).toString('base64url');            // 43 characters
  await db.sessions.add({ id: hash(token), userId, until: Date.now() + 7 * 864e5 });
  (await cookies()).set('__Host-session', token, {
    httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 7 * 86400
  });
}

export const getUser = cache(async () => {                         // once per request
  const token = (await cookies()).get('__Host-session')?.value;
  if (!token) return null;
  const s = await db.sessions.find(hash(token));
  return s && s.until > Date.now() ? { id: s.userId } : null;
});

export async function endSession() {
  const jar = await cookies();
  const token = jar.get('__Host-session')?.value;
  if (token) await db.sessions.remove(hash(token));                // first on the server
  jar.delete('__Host-session');
}

// the header that was sent:
// __Host-session=<43 characters>; Path=/; Expires=...; Max-Age=604800; Secure; HttpOnly; SameSite=lax`,
        notes: [
          'A simple hash is enough here, because the token is random and long. For passwords it would be wrong: they need a slow method such as Argon2.',
          'The user object holds only the id. Rights are read when they are needed, so that a change counts at once.'
        ] },
      { label: 'the data access layer, and who uses it', lang: 'jsx',
        code: `// lib/jobs.js
import 'server-only';

export async function requireUser() {
  return (await getUser()) ?? redirect('/login');
}

export async function getJob(id) {
  const user = await requireUser();                                // who is it?
  const job = await db.job(id);
  if (!job || job.ownerId !== user.id) notFound();                 // may they?
  return { id: job.id, violin: job.violin, status: job.status, price: job.price };   // which fields?
}

export async function cancelJob(id) {
  const job = await getJob(id);                                    // the same three questions
  if (job.status === 'ready') throw new Error('too late');         // and the rule of the workshop
  await db.cancel(job.id);
}

// app/jobs/[id]/page.js
export async function generateMetadata({ params }) {
  return { title: (await getJob((await params).id)).violin };
}
export default async function Page({ params }) {
  const job = await getJob((await params).id);
  return <><JobCard job={job} /><form action={cancel}>...</form></>;
}

// app/api/jobs/[id]/route.js
export async function GET(request, { params }) {
  return Response.json(await getJob((await params).id));
}

// one page view: the session was looked up 1 time
// Ada, page 102: 404      Ada, handler 102: 404      nobody, handler 101: 307 to /login`,
        notes: [
          'For a handler that programs call, a redirect to a login page is not a good answer. There, let the function throw an error of your own and turn it into 401.',
          'Between the check and the cancelling, the status could change. In a real database, both belong into one statement or one transaction.'
        ] },
      { label: 'the actions, attacked with plain requests', lang: 'jsx',
        code: `'use server';

// looks harmless: "the button is only shown to customers"
export async function cancelLeaky(form) {
  await db.cancel(Number(form.get('id')));
}

export async function cancelSafe(form) {
  const id = Number(form.get('id'));
  if (!Number.isInteger(id)) throw new Error('bad input');
  await cancelJob(id);
}

// the form in the HTML carries the address of the action:
//   <input type="hidden" name="$ACTION_ID_400930b..." />
//
// request (always job 102, Ben's violin)          answer              job 102 afterwards
// nobody, cancelSafe                              303 to /login       ready
// Ada, cancelSafe                                 404                 ready
// Ben, cancelSafe, but the violin is ready        500, "too late"     ready
// foreign origin, cancelLeaky                     500, refused        ready
// nobody, cancelLeaky                             200                 cancelled`,
        notes: [
          'The foreign origin was refused by Next.js with "Invalid Server Actions request". A script outside of a browser simply leaves this header out or writes the right one.',
          '"Too late" is an expected case. In the real app, return it as a value and show a sentence, instead of throwing an error.'
        ] },
      { label: 'three nets for mistakes', lang: 'jsx',
        code: `// 1. a Client Component imports a file with 'server-only'
//    next build:
//      ./lib/db.js:1:1
//      Error: You're importing a module that depends on "server-only"
//      into a React Client Component module.

// 2. a variable gets into the browser only with the prefix
//    SESSION_KEY=...            found in the files for the browser: 0
//    SUPPLIER_KEY=...           found: 0
//    NEXT_PUBLIC_MAP_KEY=...    found: 1

// 3. a whole row is passed on by mistake
import { experimental_taintObjectReference as taint } from 'react';
taint('a whole job must not go to the browser', row);
//    /jobs/leaky/101    500    Error: a whole job must not go to the browser
//    /jobs/safe/101     200

// and the page behind a layout that says "please sign in"
//    visible text:      Please sign in
//    in the response:   TAKINGS THIS WEEK 4180      true
//    the page function ran:                         true`,
        notes: [
          'Taint marks this one object. A copy made with `{ ...row }` is a new object and is not marked, so the net has large holes.',
          'If a secret has ever been in a public file or in the repository, removing it is not enough. Replace the key.'
        ] }
    ],
    demos: [
      {
        title: 'Break into the workshop',
        intro: 'Choose which checks exist, who asks, and by which door. The model follows the rules that were tested in the app. The target is always the violin of Ben, number 102.',
        markup: `<fieldset class="hb-set"><legend>Checks</legend><label><input type="checkbox" class="hb-proxy" checked> proxy: is there a cookie?</label><label><input type="checkbox" class="hb-layout" checked> layout: is there a user?</label><label><input type="checkbox" class="hb-dal"> data layer: does the job belong to this user?</label></fieldset>
          <div class="demo-controls"><label>Who asks? <select class="hb-who"><option value="none">nobody, no cookie</option><option value="fake">somebody with a made-up cookie</option><option value="ada">Ada, signed in</option><option value="ben">Ben, signed in</option></select></label><label>Which door? <select class="hb-door"><option value="page">the page in a browser</option><option value="source">the page, reading its source</option><option value="action">the action, sent from a page that the proxy does not cover</option></select></label></div>
          <div class="demo-stage"><p class="hb-out"></p></div><p class="demo-readout hb-read" aria-live="polite"></p>`,
        css: '.hb-set{border:1px solid currentColor;border-radius:8px;display:grid;gap:6px;margin:0 0 10px}.hb-out{font-weight:700}.hb-bad{color:#ff9d9d}.hb-good{color:#7fe0a8}:root[data-theme="light"] .hb-bad{color:#a11}:root[data-theme="light"] .hb-good{color:#0a6b3d}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function run() {
            const who = $('.hb-who').value, door = $('.hb-door').value, on = c => $('.hb-' + c).checked;
            let stop = '';
            if (on('proxy') && door !== 'action' && who === 'none') stop = 'the proxy: there is no cookie';
            else if (on('dal') && who !== 'ben') stop = 'the data layer: ' + (who === 'ada' ? 'it is not her violin' : 'there is no such session');
            else if (on('layout') && door === 'page' && (who === 'none' || who === 'fake')) stop = 'the layout: the sentence "please sign in" is shown';
            const own = who === 'ben', out = $('.hb-out');
            G.put(out, stop ? 'Stopped by ' + stop : own ? 'Ben gets his own data. This is right.' : door === 'action' ? 'The violin of Ben was cancelled.' : 'The private data of Ben was read.');
            out.className = 'hb-out ' + (stop || own ? 'hb-good' : 'hb-bad');
            G.put($('.hb-read'), stop && /layout/.test(stop) ? 'It looks safe. Now read the source of the same page.' : stop && /proxy/.test(stop) ? 'Quick, but try a made-up cookie or another door.' : stop ? 'This check holds at every door, because every door leads to the data.' : own ? 'A check that also stops the owner would be useless.' : who === 'ada' ? 'She is signed in. "Who is it?" was answered, "may they?" was never asked.' : 'No check stood in this way.');
          }
          for (const s of ['.hb-proxy', '.hb-layout', '.hb-dal', '.hb-who', '.hb-door']) $(s).addEventListener('change', run);
          run();
        },
        read: 'Leave the data layer off and find three ways in. Then switch everything off except the data layer, and try the same three.'
      },
      {
        title: 'What is in the page?',
        intro: 'Tick the fields that the data layer returns for Ben\'s violin. On the left is what the screen shows, on the right what the browser receives.',
        markup: `<fieldset class="pf-set"><legend>The data layer returns</legend></fieldset><div class="demo-controls"><button type="button" class="pf-all">return the whole row</button><button type="button" class="pf-min">return only what the screen shows</button></div>
          <div class="demo-stage pf-two"><div><p>The screen</p><p class="pf-screen"></p></div><div><p>The payload</p><p class="pf-load"></p></div></div><p class="demo-readout pf-read" aria-live="polite"></p>`,
        css: '.pf-set{border:1px solid currentColor;border-radius:8px;display:flex;flex-wrap:wrap;gap:10px;margin:0 0 10px}.pf-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px}.pf-load{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.85rem;overflow-wrap:anywhere}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const row = { id: 102, violin: 'Violin, 3/4', status: 'ready', price: 120, ownerId: 'ben', buyingPrice: 35, note: 'crack near the bridge' }, shown = ['violin', 'status', 'price'], secret = ['buyingPrice', 'note'];
          const boxes = Object.fromEntries(Object.keys(row).map(k => [k, G.el('input', { type: 'checkbox', checked: '', class: 'pf-' + k })]));
          for (const [k, box] of Object.entries(boxes)) { box.checked = true; box.addEventListener('change', run); $('.pf-set').append(G.el('label', {}, box, ' ' + k)); }
          function run() {
            const dto = Object.fromEntries(Object.keys(row).filter(k => boxes[k].checked).map(k => [k, row[k]]));
            G.put($('.pf-screen'), shown.map(k => dto[k] === undefined ? '?' : k === 'price' ? '£' + dto[k] : dto[k]).join(', ')); G.put($('.pf-load'), JSON.stringify(dto));
            const bad = secret.filter(k => k in dto), miss = shown.filter(k => !(k in dto)), extra = Object.keys(dto).filter(k => !shown.includes(k) && !secret.includes(k) && k !== 'id');
            G.put($('.pf-read'), bad.length ? `The screen looks fine, and the browser has received: ${bad.join(' and ')}.` : miss.length ? `Nothing leaks, but the screen needs: ${miss.join(', ')}.` : extra.length ? `Nothing private, but ${extra.join(', ')} is not needed either.` : 'The browser receives what the screen shows, and the id for the button.');
          }
          const set = f => { for (const k in boxes) boxes[k].checked = f(k); run(); };
          $('.pf-all').addEventListener('click', () => set(() => true)); $('.pf-min').addEventListener('click', () => set(k => k === 'id' || shown.includes(k)));
          run();
        },
        read: 'The screen does not change between the two buttons. Only the payload does. That is why nobody notices this in a normal test.'
      }
    ],
    mistakes: [
      { wrong: 'The layout checks the login, so the pages in it are safe.', right: 'The page runs anyway, and its data is in the response. The page or the data layer has to ask.' },
      { wrong: 'The proxy protects `/jobs`, that is enough.', right: 'It knows a list of paths and whether a cookie exists. An action on another page goes around it.' },
      { wrong: 'The button is hidden, so nobody can call the action.', right: 'An action is a public address. Check inside of it, or in the data layer.' },
      { wrong: 'I check that somebody is signed in.', right: 'Ada was signed in, too. Check that this item belongs to this person.' },
      { wrong: 'I pass the row, and the component shows only the name.', right: 'All props of a Client Component are in the page. Make a new object with named fields.' },
      { wrong: 'On sign-out, I delete the cookie.', right: 'Delete the session on the server as well. Otherwise a copied cookie goes on working.' },
      { wrong: 'The key needs `NEXT_PUBLIC_`, or the component cannot use it.', right: 'Then everybody can read it. Call the other service from the server, and send only the result.' }
    ],
    say: [
      'I keep three questions apart. Who is it, may they do this with this item, and which fields do they get? The first one is authentication. The second one is authorisation, and that is the one that is usually missing.',
      'In Next.js, there are many doors: pages, Server Actions, Route Handlers, and the payload of a page. So I check next to the data, in a small layer that all of them use. The proxy is good for a quick redirect to the login. In the layout I only show the name. I have tried a check in the layout: the visitor sees "please sign in", and the secret number is in the source.',
      'The session is a random token in a cookie with HttpOnly, Secure and SameSite Lax. The server keeps its hash and an end date. So I can end a session at any time, for example when a phone is stolen.',
      'To the browser I send a new object with the fields of the screen, never the row. Files with keys begin with server-only, so a wrong import stops the build. And I test with two accounts: each one asks for the things of the other, through the page, the handler and the action.'
    ],
    follow: [
      ['A signed token in the cookie, or a table with sessions?', 'With a token, the server needs no lookup, but it cannot take it back before it ends. With a table, it can end each session at once, and it costs one fast read per request. For a normal app I take the table. With tokens, I keep their life short and add a list of the ones that were called back.'],
      ['Do Server Actions need a CSRF token?', 'Usually not. They accept only POST, the cookie is not sent from foreign pages with SameSite Lax, and Next.js compares the origin with the host. I saw it refuse a foreign origin. A Route Handler that changes something does not get this comparison for free, so there I check the origin myself.'],
      ['Where do you keep roles?', 'In the database, and I read them when they are needed. A role in the cookie stays valid until the cookie ends, even if somebody was demoted an hour ago. For the screen it is fine to hide a button based on a role from the page data, as long as the server decides again.'],
      ['How do you do this if the data comes from another service?', 'The layer stays the same, but it calls the service with the identity of the user, and the service checks as well. I do not use one master key for all users without checks of my own, because then a mistake in my app opens everything.'],
      ['How would you review an existing app?', 'I look for all imports of the database client and all files with `use server`. That is the list of the doors. For each one I ask the three questions. Then I look for `NEXT_PUBLIC_` and for whole rows that go to Client Components. After that I write the test with two accounts.']
    ],
    quiz: [
      ['Ada is signed in and opens `/jobs/102`, which belongs to Ben. Which question must stop her?', '"May they?": the authorisation for this one item.'],
      ['Why 404 and not 403?', 'So that she does not learn that number 102 exists.'],
      ['What does a visitor get when only the layout checks?', 'A page that says "please sign in", with the protected data in the source.'],
      ['Which values in a cookie does the proxy believe in the example?', 'All of them. It only looks whether a cookie is there.'],
      ['A row with a private note is passed to a Client Component that does not show it. Is that safe?', 'No. The note is in the payload of the page.'],
      ['What does `server-only` do?', 'The build stops if the file would become part of the code for the browser.'],
      ['Which test finds most of these holes?', 'Two accounts, each asking for the items of the other, by every door.']
    ],
    takeaways: [
      'Who is it, may they, which fields: three questions, in this order.',
      'Check next to the data. All doors lead there.',
      'The proxy and the layout are for comfort.',
      'A Server Action is a public address.',
      'Random token in a `__Host-` cookie, hash on the server, and a real end.',
      'Send a new object with named fields, never the row.',
      '`server-only` in the first line, and no secret with `NEXT_PUBLIC_`.',
      'Test with two accounts and somebody else\'s number.'
    ],
    related: ['server-actions-route-handlers', 'routing-and-proxy', 'auth-token-storage', 'cookies-samesite-csrf', 'xss'],
    staff: [
      'Forbid the import of the database outside of the data layer with a lint rule.',
      'Plan how each session ends, and ask again before dangerous steps.',
      'Keep checks outside of cached functions, and put the user into the key.',
      'Limit attempts, record refusals, and buy the login itself.'
    ],
    sources: [
      ['Next.js: Data Security', 'https://nextjs.org/docs/app/guides/data-security'],
      ['Next.js: Authentication', 'https://nextjs.org/docs/app/guides/authentication'],
      ['Next.js: proxy.js', 'https://nextjs.org/docs/app/api-reference/file-conventions/proxy'],
      ['Next.js: taint', 'https://nextjs.org/docs/app/api-reference/config/next-config-js/taint'],
      ['Advisory for CVE-2025-29927', 'https://github.com/vercel/next.js/security/advisories/GHSA-f82v-jwr5-mffw'],
      ['OWASP: Session Management Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html'],
      ['MDN: Set-Cookie', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie']
    ],
    portal: {
      good: [
        'Check next to the data: one layer asks who is it, may they touch this item, which fields. Pages, Server Actions and Route Handlers all use it. Proxy and layout are comfort: a page under a guarding layout still runs and its data is in the response.',
        'Session: random token in a `__Host-` cookie (HttpOnly, Secure, SameSite=Lax), hash on the server, deleted on sign-out. Props of Client Components are public, so return a small new object; `server-only` stops wrong imports.'
      ],
      code: { lang: 'js', tags: ['nextjs', 'authorisation', 'sessions', 'server-only'], src: "import 'server-only';\nexport async function getJob(id) {\n  const user = await requireUser();                 // who?\n  const job = await db.job(id);\n  if (!job || job.ownerId !== user.id) notFound();  // may they?\n  return { id: job.id, violin: job.violin, status: job.status };  // which fields?\n}" }
    }
  });
})();
