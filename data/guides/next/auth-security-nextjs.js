(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('auth-security-nextjs', {
    schema: 3,
    id: 'auth-security-nextjs',
    track: 'next',
    order: 8,
    level: 'Hard',
    title: 'Authentication and security in Next.js: where to check, sessions, server-only code and secrets',
    concepts: ['nextjs', 'authentication', 'authorisation', 'sessions', 'security', 'server-only'],
    verified: '2026-12-29',
    goal: 'After this guide you can say where in a Next.js app you check who may see what, and why the obvious places are not enough.',
    ask: ['How do people sign in: ourselves, or through a service?', 'Which roles are there, and what may each one see?', 'Can you person own things that others must not see?', 'Through which ways can you get at the data: pages, actions, API?'],
    plain: 'Asha is signed in and opens her order: `/orders/41`. Out of curiosity she types `/orders/42` in the address. She sees the order of Ravi, with address and phone number. She **was** signed in, so where is the mistake?',
    start: {
      know: 'You know cookies, and that server components and server actions run on the server.',
      need: 'There are **three** questions, and most apps ask only the first: **Who** are you? May **you** see **this thing**? And **which fields** of it? They must be asked where the data are fetched, because there every way passes.'
    },
    words: [
      ['Authentication', 'Who are you?'], ['Authorisation', 'May you do this?'], ['Session', 'The memory of the server that you are signed in.'], ['Token', 'A long random text as proof.'], ['HttpOnly', 'JavaScript cannot read this cookie.'], ['Data access layer', 'The only files that ask the database.'], ['DTO', 'A small object with only the fields that are shown.'], ['server-only', 'Prevents a file from getting into the browser.'], ['Proxy', 'Code that runs before the page.'], ['IDOR', 'Changing a number in the address and seeing other people\'s data.'],
      ['OAuth', 'A way to sign in through another service, without giving your page the password.'],
      ['Brute force', 'Trying very many passwords one after the other.']
    ],
    big: [
      { figure: 'doors' },
      { ordered: ['Three questions.', 'The session.', 'Check at the data.', 'Why not in the proxy or layout?', 'A server action is a public address.', 'Send only what is needed, and try it yourself.'] }
    ],
    lesson: [
      {
        title: 'Three questions',
        body: [
          { word: ['Authentication', '**Who** are you? Sign in with password, passkey or code.'] },
          { word: ['Authorisation', '**May** you do this? With this one order, this one role.'] },
          'And the third: **which fields** may you see? A colleague from the warehouse needs the address but not the payment data.',
          { word: ['IDOR', 'If the second question is missing, a changed number in the address is enough to see other people\'s data. The abbreviation stands for "insecure direct object reference". It is one of the most frequent holes there are.'] },
          { play: { id: 'idor', title: 'Try it: signed in is not enough', js: "const orders = [{ id: 41, owner: 'asha', city: 'Pune' }, { id: 42, owner: 'ravi', city: 'Delhi' }];\n\nfunction careless(user, id) {\n  if (!user) return 'please sign in';\n  return orders.find(o => o.id === id);\n}\nfunction careful(user, id) {\n  if (!user) return 'please sign in';\n  const order = orders.find(o => o.id === id);\n  if (!order || order.owner !== user) return 'not found';\n  return order;\n}\n\nfor (const get of [careless, careful]) console.log(get.name, get('asha', 41), get('asha', 42));", task: 'Why "not found" and not "forbidden"? Think of what the second answer reveals.' } },
          { think: { q: 'Would it help to use random ids such as `a8f3…` instead of 42?', a: 'It makes guessing harder but replaces no check. Ids appear in mails, links and logs.' } }
        ]
      },
      {
        title: 'The session',
        body: [
          { word: ['Session', 'After signing in, the server notes: this browser belongs to Asha, until Friday.'] },
          { word: ['Token', 'The browser receives a long random text as proof, in a cookie. It means nothing by itself, it is only a number for looking up.'] },
          { word: ['HttpOnly', 'The settings of the cookie decide how well it is protected:'] },
          { code: { label: 'after signing in', lang: 'js', src: "const token = crypto.randomBytes(32).toString('base64url');\nawait db.session.create({ hash: sha256(token), userId, ends: inDays(7) });     // only the fingerprint\n\n(await cookies()).set('__Host-session', token, {\n  httpOnly: true,        // JavaScript cannot read it\n  secure: true,          // only over HTTPS\n  sameSite: 'lax',       // other websites cannot send it with a form\n  path: '/',\n  maxAge: 7 * 24 * 3600,\n});" } },
          { lines: { title: 'Two details', lang: 'text', rows: [
            ['hash instead of token', 'Anyone who steals the table of sessions still cannot sign in with it.'],
            ['stored on the server', 'You can end it at once: when signing out, or if a phone is stolen.']
          ] } },
          { think: { q: 'Is it enough to delete the cookie when signing out?', a: 'No. If someone has copied it, it still works. Delete the entry on the server as well.' } }
        ]
      },
      {
        title: '"Sign in with …": how does OAuth work?',
        body: [
          'Many pages have a button "Sign in with Google". Your page never sees the password. What happens in between is a favourite question in interviews.',
          { word: ['OAuth', 'An agreement between three: the person, your page, and the sign-in service. The part that says **who** the person is, is called OpenID Connect.'] },
          { ordered: ['Your server sends the browser to the service, with a random value (`state`) and a fingerprint of a second secret.', 'The person signs in **there** and agrees.', 'The service sends the browser back to your address, with a short-lived **code**.', 'Your server exchanges the code for the data of the person, directly from server to server, with its secret key.', 'It creates its **own** session, exactly as in the last step.'] },
          'Why the detour with a code? The address in step 3 is in the history of the browser and in logs. A code alone is worthless: it works once, for a few minutes, and only together with the secret of your server.',
          { lines: { title: 'Coming back: app/api/callback/route.js', lang: 'js', rows: [
            ['const { searchParams } = new URL(request.url);', 'The address contains `code` and `state`.'],
            ["if (searchParams.get('state') !== savedState) return refuse();", 'Is it **our** attempt? Otherwise someone could slip their own account to the person.'],
            ["const tokens = await exchange(searchParams.get('code'), verifier);", 'Exchange the code. `verifier` is the second secret (this is called PKCE).'],
            ['const person = readIdToken(tokens.id_token);', 'Who is it? A checked, signed text.'],
            ['await createSession(person.sub);', '`sub` is the fixed number of the person at the service. **Not** the email, because it can change.']
          ] } },
          'Afterwards you usually no longer need the token of the service. Your own session counts.',
          { play: { id: 'state', title: 'Try it: whose attempt is it?', task: 'What happens without the comparison?', js: "let counter = 0;\nconst browser = { cookie: {} };\nconst begin = () => { const state = 'r' + ++counter + 'x9'; browser.cookie.state = state; return state; };\nconst comeBack = address => {\n  const { state, code } = address;\n  if (!state || state !== browser.cookie.state) return 'refused: not our attempt';\n  delete browser.cookie.state;                       // only once\n  return 'exchange the code ' + code;\n};\n\nconst mine = begin();\nconsole.log(comeBack({ state: mine, code: 'A1' }));\nconsole.log(comeBack({ state: 'from-a-foreign-link', code: 'B2' }));\nconsole.log(comeBack({ state: mine, code: 'A1' }));" } },
          { think: { q: 'Someone has an account with email and password, and now signs in with Google and the same email. Do you join both?', a: 'Only if the service says that the email is checked (`email_verified`) and your own one was confirmed as well. Otherwise someone could take over someone else\'s account with a made-up email. The safest way: let them join it while they are signed in.' } }
        ]
      },
      {
        title: 'Slow down people who try passwords',
        body: [
          'A sign-in form is public. A program can try a thousand passwords per minute. Often it uses lists of real passwords that were stolen elsewhere.',
          { word: ['Brute force', 'Trying until it fits. The remedy is a limit, and it must count **two** things: the attempts per account and the attempts per address.'] },
          { table: { title: 'Why two counters?', head: ['Only this one', 'How does the attacker get around it?'], rows: [
            ['per account', 'they try one common password with 10,000 accounts'],
            ['per IP address', 'they use thousands of computers']
          ] } },
          { play: { id: 'limit', title: 'Try it: a limit with a window', task: 'Set the clock forward by 15 minutes. May the person try again?', js: "const attempts = new Map();\nconst LIMIT = 5, WINDOW = 15 * 60;                   // five attempts in 15 minutes\n\nfunction allowed(key, now) {\n  const recent = (attempts.get(key) ?? []).filter(t => now - t < WINDOW);\n  if (recent.length >= LIMIT) return 'wait ' + Math.ceil((WINDOW - (now - recent[0])) / 60) + ' minutes';\n  attempts.set(key, [...recent, now]);\n  return 'try';\n}\nfor (let i = 1; i <= 6; i++) console.log('attempt', i, '->', allowed('asha@example.com', i * 10));" } },
          'In real life the counters live in a shared store such as Redis, not in the memory of one server. Otherwise ten servers would allow ten times as many attempts.',
          'Three details show that you have thought about it:',
          { list: ['**Do not lock an account completely.** Otherwise anybody can lock out Asha by typing wrong passwords for her. Slow down, and ask for a second factor.', '**Say the same for both errors:** "Email or password is wrong." With "This email does not exist" you give away who has an account.', '**Answer with 429** and `Retry-After`, so that your own page can show the time.'] },
          'Limit other expensive or sensitive actions too: "Forgot password", sending codes, orders.',
          { think: { q: 'The password check itself takes 200 ms on purpose. Why?', a: 'Slow procedures such as Argon2 or bcrypt make trying expensive, also for someone who has stolen the database. For one person signing in, 200 ms do not matter.' } }
        ]
      },
      {
        title: 'Check at the data',
        body: [
          { word: ['Data access layer', 'All queries to the database are in a few files. Each function asks the three questions **itself**. Nobody else speaks with the database.'] },
          { word: ['server-only', 'With this line the build stops if someone imports the file in the browser.'] },
          { word: ['DTO', 'And it does not return the row from the database but a new, small object:'] },
          { lines: { title: 'data/orders.js', lang: 'js', rows: [
            ['import \'server-only\';', 'With this import, the build fails if a client component ever imports this file.'],
            ['import { cache } from \'react\';', 'The helper from React that remembers a result during one request.'],
            ['export const currentUser = cache(async () => {', '`cache` makes sure that the question is asked only once per request, even if ten components need the user.'],
            ['  const token = (await cookies()).get(\'__Host-session\')?.value;', 'Read the session cookie. `?.` prevents an error if it is missing.'],
            ['  return token ? db.session.findUser(sha256(token)) : null;', 'The database contains only the hash of the token. So a stolen database does not contain usable sessions.'],
            ['});', ''],
            ['export async function getOrder(id) {', 'The only way to an order.'],
            ['  const user = await currentUser();', 'The first question: who is asking?'],
            ['  if (!user) redirect(\'/login\');', 'Nobody is signed in: go to the login.'],
            ['  const order = await db.order.find(id);', 'Fetch the order.'],
            ['  if (!order || order.userId !== user.id) notFound();', 'The second question: does it belong to this person? If not, answer as if it did not exist. So nobody learns that it does.'],
            ['  return { id: order.id, items: order.items, city: order.city };', 'The third question: which fields? Only these three leave the server.'],
            ['}', '']
          ] } },
          'Now it does not matter who calls: page, action or API. The check is always there. Nobody can forget it, because there is no other way.',
          { think: { q: 'A new colleague writes a page and calls `db.order.find` directly. How do you prevent this?', a: 'With a lint rule: only files in `data/` may import `db`. What a machine checks, no one has to remember.' } }
        ]
      },
      {
        title: 'Why not in the proxy or layout?',
        body: [
          { word: ['Proxy', '(formerly middleware) runs before the page. It seems ideal: one place for everything. But it only sees the **address** and whether a cookie is there. It does not know whom order 42 belongs to.'] },
          'Use it for comfort: send people without a cookie to the sign-in at once. But never as the only protection.',
          'The **layout** is even more treacherous. It looks like this:',
          { code: { label: 'dangerous!', lang: 'jsx', src: "export default async function Layout({ children }) {\n  const user = await currentUser();\n  if (!user) return <p>Please sign in.</p>;\n  return children;\n}" } },
          'On the screen it says "Please sign in". But Next.js draws the page and the layout **independently of each other**. The page has run, and its data can be in the answer. And when changing between two pages, the layout is not run again.',
          { stepper: 'layout' },
          { think: { q: 'So what may the layout do?', a: 'Show the name and hide menu items. That is decoration, not protection.' } }
        ]
      },
      {
        title: 'An action is a public address',
        body: [
          'A server action looks like a function that only your button calls. In truth it becomes an **address that anyone can call**, with any arguments, also without your page:',
          { play: { id: 'action', title: 'Try it: hide the button', js: "const orders = new Map([[42, { owner: 'ravi', state: 'open' }]]);\n\n// the button is only shown to the owner. Is this enough?\nconst showButton = (user, id) => orders.get(id).owner === user;\n\nfunction cancelCareless(user, id) { orders.get(id).state = 'cancelled'; return 'done'; }\nfunction cancel(user, id) {\n  if (typeof id !== 'number' || orders.get(id)?.owner !== user) return 'refused';\n  orders.get(id).state = 'cancelled';\n  return 'done';\n}\n\nconsole.log('Asha sees the button:', showButton('asha', 42));\nconsole.log('calls it directly:   ', cancelCareless('asha', 42), orders.get(42).state);\norders.get(42).state = 'open';\nconsole.log('with a check:        ', cancel('asha', 42), orders.get(42).state);", task: 'What does the hidden button do then? Is it superfluous?' } },
          'So in every action: who? this thing? and are the **inputs** all right? They come from outside, even if your own form sent them.',
          { demo: 0 },
          { think: { q: 'Next.js gives actions unguessable names. Is this not protection enough?', a: 'No. The name is in the page of everybody who can see the button. And Next.js itself recommends checking within each action.' } }
        ]
      },
      {
        title: 'Only what is needed, and try it',
        body: [
          'The third question once more. Everything you hand to a **client component** as a prop is in the source code of the page. That is so even if it is not shown. Therefore the small object from the data layer.',
          'The same goes for **secrets**: a variable with `NEXT_PUBLIC_` in front is written into the JavaScript and is public. API keys never get this prefix.',
          'And finally: try to break in yourself. The most important test needs **two accounts**:',
          { lines: { title: 'foreign.spec.js (Playwright)', lang: 'js', rows: [
            ['test(\'Asha cannot get at the order of Ravi\', async ({ browser }) => {', 'One user tries to open the order of another.'],
            ['  const asha = await browser.newContext({ storageState: \'asha.json\' });', 'A browser window in which Asha is already signed in.'],
            ['  const page = await asha.request.get(\'/orders/42\');', 'She asks for the order of Ravi through the page.'],
            ['  expect(page.status()).toBe(404);', 'The answer must be "not found".'],
            ['  expect(await page.text()).not.toContain(\'Delhi\');', 'And the city from the order must not be hidden in the HTML either.'],
            ['  const api = await asha.request.get(\'/api/orders/42\');', 'The same attempt through the API.'],
            ['  expect(api.status()).toBe(404);', 'Here, too, the answer must be "not found". Both doors need the check.'],
            ['});', '']
          ] } },
          { demo: 1 },
          { think: { q: 'Why does the test look into the source code and not at the screen?', a: 'Because the mistake with the layout looks right on the screen. An attacker reads the answer, not the picture.' } }
        ]
      },
      {
        title: 'A net below everything: the headers',
        body: [
          'All checks so far prevent access to other people\'s data. But what if untrusted **code** gets into your page, for example through a comment? Then it acts as Asha. For this case there are headers that limit the damage.',
          { code: { label: 'next.config.js: the easy ones', lang: 'js', src: "export default {\n  async headers() {\n    return [{\n      source: '/:path*',\n      headers: [\n        { key: 'X-Content-Type-Options', value: 'nosniff' },\n        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },\n        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },\n        { key: 'Strict-Transport-Security', value: 'max-age=31536000' }\n      ]\n    }];\n  }\n};", notes: ['Do not begin with a full year for the last one. Start with some minutes, as the guide about security headers explains.'] } },
          'The strongest one is the **CSP** (Content Security Policy). It tells the browser which scripts may run. For a strict one, each answer needs a new random number, the nonce. You create it in `proxy.ts`:',
          { lines: { title: 'proxy.ts: a nonce for each answer', lang: 'ts', rows: [
            ["const nonce = Buffer.from(crypto.randomUUID()).toString('base64');", 'New at **every** request.'],
            ["const csp = `script-src 'nonce-${nonce}' 'strict-dynamic'; object-src 'none'; base-uri 'none'`;", 'Only scripts with this number, and what they load.'],
            ['const headers = new Headers(request.headers);', 'A copy of the headers of the request.'],
            ["headers.set('content-security-policy', csp);", 'Next.js reads the number here and puts it on its own scripts.'],
            ['const response = NextResponse.next({ request: { headers } });', 'Go on to the page.'],
            ["response.headers.set('content-security-policy', csp);", 'And tell the browser.']
          ] } },
          'The price: a page with a nonce cannot be stored in advance, because the number changes. So use the strict version where it counts, for example in the account area, and a simpler one for the public pages.',
          { think: { q: 'Is a CSP a replacement for the checks at the data?', a: 'No. It limits untrusted code **in** the page. Someone who calls your addresses directly with their own program never sees the CSP.' } }
        ]
      }
    ],
    deeper: [
      { title: 'A signed token (JWT) instead of a table?', body: [
        'Then the server need not look anything up. The price: you cannot end it before its time is over. Many choose a short token plus a table for renewing.'
      ] },
      { title: 'CSRF with server actions', body: [
        'Next.js compares the origin of the request with its own address, and `SameSite=Lax` helps in addition. For your own route handlers that change something, you must check the origin yourself.'
      ] },
      { title: 'Write it yourself or take a library?', body: [
        'For signing in take something tested (Auth.js, Better Auth, or a service). The second question, "may this person do this?", remains your work in any case.'
      ] },
      { title: 'Files', body: [
        'An invoice as a PDF under a public address is open for everybody who has the link. Deliver it through a route that checks, or with an address that is valid for only a few minutes.'
      ] }
    ],
    walk: [
      'Page and action use the same layer:',
      { code: { label: 'app/orders/[id]/page.jsx', lang: 'jsx', src: "import { getOrder } from '@/data/orders';\n\nexport default async function Page({ params }) {\n  const { id } = await params;\n  const order = await getOrder(Number(id));          // checks everything itself\n  return (\n    <main>\n      <h1>Order {order.id}</h1>\n      <ul>{order.items.map(i => <li key={i.id}>{i.name}</li>)}</ul>\n      <CancelButton id={order.id} />\n    </main>\n  );\n}" } },
      { code: { label: 'actions.js', lang: 'js', src: "'use server';\nimport { z } from 'zod';\n\nexport async function cancelOrder(input) {\n  const id = z.number().int().positive().parse(input);      // from outside: check\n  const user = await currentUser();\n  if (!user) return { error: 'Please sign in.' };\n  const changed = await db.order.update({ id, userId: user.id, state: 'open' }, { state: 'cancelled' });\n  return changed === 1 ? { ok: true } : { error: 'Not possible.' };\n}" } },
      { lines: { title: 'What is clever about this line?', lang: 'js', rows: [
        ['{ id, userId: user.id, state: \'open\' }', 'The condition is part of the change itself. With a wrong order 0 rows are changed.'],
        ['changed === 1', 'Neither says whether the order exists nor whom it belongs to.']
      ] } },
      { play: { id: 'sessions', title: 'A session you can end', js: "const table = new Map();\nconst fingerprint = t => 'h:' + [...t].reverse().join('');          // stands for sha256\nlet now = 0;\n\nconst signIn = user => { const token = 'random-' + table.size; table.set(fingerprint(token), { user, ends: now + 7 }); return token; };\nconst who = token => { const s = table.get(fingerprint(token)); return s && s.ends > now ? s.user : null; };\nconst signOut = token => table.delete(fingerprint(token));\n\nconst phone = signIn('asha'), laptop = signIn('asha');\nconsole.log(who(phone), who(laptop));\nsignOut(phone);                                   // the phone was stolen\nconsole.log(who(phone), who(laptop));\nnow = 8;\nconsole.log('after 8 days:', who(laptop));\nconsole.log('invented:', who('random-9'));", task: 'Write `signOutEverywhere(user)`. When do you need it?' } }
    ],
    mistakes: [
      { wrong: '"She is signed in, so she may see it."', right: 'Ask whether **this** thing belongs to her.' },
      { wrong: 'Checking only in the layout.', right: 'The page runs anyway. Check at the data.' },
      { wrong: '"The proxy protects everything under /orders."', right: 'It does not know whom an order belongs to.' },
      { wrong: '"The button is hidden, so nobody calls the action."', right: 'An action is a public address.' },
      { wrong: 'Handing the whole row to a client component.', right: 'A new object with the shown fields.' },
      { wrong: 'Joining accounts by an email that nobody has checked.', right: 'Only with `email_verified`, or let the person join them while signed in.' },
      { wrong: 'Counting sign-in attempts only per IP address.', right: 'Count per account too, in a common store.' }
    ],
    say: [
      'I keep three questions apart. Authentication: who is it? Authorisation: may they do this with this record? And which fields do they get? The second one is the one most often missing.',
      'I check at the data, in a small layer that pages, actions and API share. Proxy and layout are only for comfort. A page runs even if the layout shows something else.',
      'The session is a random token in a cookie with HttpOnly, Secure and SameSite. The server keeps only its fingerprint, and I can end it at once.',
      'I test with two accounts: each one tries to get at the things of the other, in every way.'
    ],
    follow: [
      ['Where do roles belong?', 'In the database, and they are read again with each request. If they are in a token, a removed admin remains an admin until it runs out.'],
      ['How do you check an existing app?', 'I list all doors: pages, actions, route handlers, files. For each one I look for the second question. Then the test with two accounts.'],
      ['404 or 403 for other people\'s things?', '404. A 403 confirms that this order exists. For missing roles within a company, 403 is all right and more helpful.'],
      ['What about caching?', 'Personal answers must not get into a shared cache. A function with `use cache` therefore never reads the session.'],
      ['How does "Sign in with Google" work?', 'My server sends the browser there with a random `state`. The service sends it back with a code. My server exchanges the code directly with its secret, checks who it is, and creates its own session.'],
      ['How do you protect the sign-in against trying?', 'With limits per account and per address in a common store, the same message for all errors, slow password hashes, and a second factor.'],
      ['Where do you set a CSP in Next.js?', 'With a nonce in `proxy.ts`, new at each request. The simple headers go into `next.config.js`.']
    ],
    quiz: [
      ['What are the three questions?', 'Who? May they do this with this thing? Which fields?'],
      ['Where do you check?', 'At the data, in the data access layer.'],
      ['Why is the layout not enough?', 'The page is drawn independently of it.'],
      ['What is a server action, seen from outside?', 'A public address.'],
      ['Why store the hash and not the token?', 'A stolen table is then useless.'],
      ['Which test finds IDOR?', 'Two accounts, each one tries the things of the other.'],
      ['What is `state` for in OAuth?', 'To check that the answer belongs to an attempt that this browser has begun.']
    ],
    takeaways: [
      'Signed in does not mean allowed.',
      'Check at the data, not at the door.',
      'Every action asks for itself.',
      'Return small objects.',
      'Test with two accounts.'
    ],
    figures: [
      {
        id: 'doors', viewBox: '0 0 360 190', title: 'Many doors, one check',
        desc: 'Page, action, API handler all go to the data layer, which asks who, this one, which fields, then the database.',
        caption: 'Anyone who checks at the doors forgets one. Behind them there is only one way.',
        svg: `${B(4, 12, 92, 40, 'f-blue', 'page')}${B(4, 72, 92, 40, 'f-blue', 'action')}${B(4, 132, 92, 40, 'f-blue', 'API')}${A('M96 32 L126 74')}${A('M96 92 H124')}${A('M96 152 L126 110')}<rect class="f-green" x="130" y="40" width="124" height="104" rx="8"/>${T(192, 62, 'data layer', 'd-bold d-mid')}${T(192, 84, 'who?', 'd-dim d-small d-mid')}${T(192, 104, 'this thing?', 'd-dim d-small d-mid')}${T(192, 124, 'which fields?', 'd-dim d-small d-mid')}${A('M254 92 H268')}${B(272, 66, 86, 52, 'f-grey', 'database')}`
      }
    ],
    steppers: [
      {
        id: 'layout', viewBox: '0 0 360 160', title: 'The layout hides, but the page has run',
        desc: 'Layout says please sign in, page fetches order anyway, answer contains both, screen shows only the layout.',
        svg: frames([[1, 'A request without a session. Next.js draws layout and page at the same time.'], [2, 'The layout says "Please sign in". The page has fetched the order anyway.'], [3, 'Both can be in the answer. The screen shows only the sentence, the source code also the order.']].map(([n, t]) => [t, `${B(10, 20, 150, 46, 'f-blue', 'layout', n > 1 ? 'Please sign in' : 'is being drawn')}${B(10, 90, 150, 46, n > 1 ? 'f-red' : 'f-blue', 'page', n > 1 ? 'order 42, Delhi' : 'is being drawn')}${n > 2 ? A('M160 43 L206 66') + A('M160 113 L206 92') + B(210, 48, 140, 60, 'f-red', 'answer', 'both in it') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'Try to break in',
        intro: 'You are Asha. Order 42 belongs to Ravi. Where was the check put?',
        markup: `<div class="demo-controls"><label>Check in <select class="bi-c"><option value="0">the layout</option><option value="1">the proxy</option><option value="2">the page</option><option value="3">the data layer</option></select></label></div><div class="demo-controls"><button type="button" data-w="0">Open /orders/42</button><button type="button" data-w="1">Read the source code</button><button type="button" data-w="2">Call the action directly</button></div><div class="demo-stage"><b class="bi-o"></b></div><p class="demo-readout bi-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const IN = [[0, 1, 1], [1, 1, 1], [0, 0, 1], [0, 0, 0]];
          const WHY = [['The layout shows something else.', 'The page has run, and its data are in the answer.', 'The action knows nothing about the layout.'], ['The proxy sees a valid cookie and lets you through.', 'You see everything anyway.', 'The action is reached through any page.'], ['The page asks whom the order belongs to.', 'Nothing was fetched.', 'The page is not involved at all.'], ['The layer asks at each call.', 'Nothing was fetched.', 'The action goes through the same layer.']];
          for (const b of root.querySelectorAll('[data-w]')) b.addEventListener('click', () => { const c = +$('.bi-c').value, w = +b.dataset.w; G.put($('.bi-o'), IN[c][w] ? 'You are in' : 'Refused'); G.put($('.bi-r'), WHY[c][w]); });
          const reset = () => { G.put($('.bi-o'), 'Choose a way'); G.put($('.bi-r'), 'Three ways lead to the order.'); }; $('.bi-c').addEventListener('change', reset); reset();
        },
        read: 'Only the last place withstands all three ways.'
      },
      {
        title: 'What may go into the browser?',
        intro: 'Which of these may be handed to a client component?',
        markup: `<div class="demo-stage"><b class="mb-q"></b></div><div class="demo-controls"><button type="button" data-a="0">May go</button><button type="button" data-a="1">Must stay on the server</button><button type="button" class="mb-n">Next</button></div><p class="demo-readout mb-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const Q = [['The first name of the signed-in person', 0, 'It is their own name.'], ['The complete user row', 1, 'It contains the password hash and the role.'], ['The key of the payment service', 1, 'With it anybody could do anything there.'], ['The price of a product', 0, 'Everybody sees it anyway.'], ['An internal note: "customer complains often"', 1, 'Not shown does not mean not readable.'], ['The content of the session cookie', 1, 'It is HttpOnly precisely so that no JavaScript has it.']]; let at = 0;
          function draw() { G.put($('.mb-q'), Q[at][0]); G.put($('.mb-r'), 'Thing ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => { const [, a, w] = Q[at]; G.put($('.mb-r'), (+b.dataset.a === a ? 'Right. ' : (a ? 'Must stay. ' : 'May go. ')) + w); });
          $('.mb-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Test question: would I print it on a poster beside the page?'
      }
    ],
    prereqs: [['server-actions-route-handlers', 'server actions and route handlers'], ['routing-and-proxy', 'what the proxy does'], ['cookies-samesite-csrf', 'cookies, SameSite and CSRF']],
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
      ['MDN: Set-Cookie', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie'],
      ['Next.js Docs: Content Security Policy', 'https://nextjs.org/docs/app/guides/content-security-policy'],
      ['OWASP: Authentication', 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html']
    ],
    portal: {
      good: ['Three questions at the data: who, may they touch this thing, which fields. Pages, server actions and route handlers share one data layer (`server-only`). Proxy and layout are comfort: a page under a guarding layout still runs, and its data can be in the answer.', 'Session: a random token in a `__Host-` cookie (HttpOnly, Secure, SameSite=Lax), only its hash on the server, deleted when signing out. Every action is a public address: check user, thing and input there. Test with two accounts.'],
      code: { lang: 'js', tags: ['nextjs', 'authorisation', 'sessions', 'server-only'], src: "import 'server-only';\nexport async function getOrder(id) {\n  const user = await currentUser();\n  if (!user) redirect('/login');                               // who?\n  const order = await db.order.find(id);\n  if (!order || order.userId !== user.id) notFound();          // this thing?\n  return { id: order.id, items: order.items, city: order.city };   // which fields?\n}" }
    }
  });
})();
