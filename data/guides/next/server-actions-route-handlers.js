(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // The webhook: the station on the left, the server on the right, one message between them.
  const hook = (left, right, wire, note, k = 'd-dim') => `${T(116, 22, 'weather station', 'd-bold d-mid')}${T(604, 22, 'our server', 'd-bold d-mid')}${B(12, 34, 208, 132, ...left)}${B(500, 34, 208, 132, ...right)}${wire}${T(360, 200, note, k + ' d-mid')}`;
  const SEND = ['f-cyan', ['...&quot;celsius&quot;:19.0}', M], ['1798196400', M], ['11419925...', M]];
  const IDLE = ['f-none', ['waiting', S]];
  const wire = (t, k = '', back = '') => `${A(back ? 'M500 118 H228' : 'M220 82 H492', k)}${T(360, back ? 108 : 72, t, 'd-mono d-mid')}`;

  registerGuide('server-actions-route-handlers', {
    schema: 2,
    id: 'server-actions-route-handlers', track: 'next', order: 5, level: 'Medium',
    title: 'Server Actions and Route Handlers: mutations, forms, validation and when to use which',
    concepts: ['nextjs', 'server actions', 'route handlers', 'forms', 'validation', 'security'],
    verified: '2026-12-25',
    goal: 'A beekeepers\' association has a website. Members report a swarm of bees with a form, and a weather station sends the temperature every hour. By the end of this guide you will be able to say what a Server Action sends over the network, build a form that works with and without JavaScript, check every request on the server, refresh the right data after a change, receive a signed message in a Route Handler, and say which of the two tools fits.',
    question: ['Server Actions and Route Handlers: mutations, forms, validation and when to use which.'],
    ask: [
      'What **is** a Server Action when you look at the network?',
      'How do you show **errors** without losing what somebody has typed?',
      'Why must an action check the **login and the input** again, although the page has already done so?',
      'When do you write a **Route Handler** instead?'
    ],
    plain: 'Something on the server has to change. Who may ask for it, how do we check it, and what does the page show afterwards?',
    expects: [
      'That you call a Server Action what it is: a **public address** that accepts a POST.',
      'That you **return** expected errors and **throw** only the unexpected ones.',
      'That you check **who**, **what** and **may they** in every action.',
      'That you know what each **refresh call** does, and what it does not do.',
      'That both doors use **one function** for the rules.'
    ],
    words: [
      ['Mutation', 'A request that changes something on the server, such as saving a report.'],
      ['Server Action', 'A function with `\'use server\'` that a form or a client component can call. The browser sends a POST.'],
      ['Action id', 'The long number that tells the server which function is meant.'],
      ['Route Handler', 'A function named after a method, such as `POST`, in a file `route.ts`. It answers an address.'],
      ['Validation', 'The check whether the input has the right form and sensible values.'],
      ['Schema', 'A description of valid input. Here it is written with the library Zod.'],
      ['Bound argument', 'A value that you attach to an action with `bind`. It travels through the browser.'],
      ['Closure variable', 'A value from outside that a function uses. Next.js encrypts it for an inline action.'],
      ['Origin', 'Scheme, host and port of a page. The browser sends it along with a POST.'],
      ['Cache tag', 'A name for stored data, such as `swarms`. You can declare everything with this name old.'],
      ['Idempotent', 'Doing it twice has the same result as doing it once.'],
      ['Webhook', 'A request that a foreign system sends to your server when something has happened.'],
      ['Signature', 'A value that only somebody with the secret can calculate for a text.'],
      ['Digest', 'A short number for an error. It stands in the browser and in the server log.']
    ],
    prereqs: [['nextjs-from-zero', 'pages, layouts and a first form'], ['react19-forms-actions', '`useActionState` and the reset of a form'], ['cookies-samesite-csrf', 'why a foreign page may send your cookie along']],
    analogy: {
      title: 'the desk and the letter box',
      paras: [
        'The association has a small office. Members come to the **desk**, fill in a form, and hear at once "the height is missing". They get the same sheet back, with everything they wrote. That is a Server Action: made for the people in your own house.',
        'Outside hangs a **letter box** for everybody who never comes in, such as the weather station. The letters have a fixed format, and a seal shows who wrote them. That is a Route Handler. Behind both sits the same clerk with the **same rule book**. And the desk has no guard: anybody can walk up to it, so the clerk asks for the member card each time.'
      ]
    },
    figures: [
      {
        id: 'doors', viewBox: '0 0 720 236', title: 'Two kinds of doors, one set of rules',
        desc: 'On the left three callers: our own page, the phone app and the weather station. Our page calls the Server Action reportSwarm. The phone app calls the Route Handler POST api swarms. Both lead to the same file lib swarms.ts with the rules. The weather station calls POST api weather, which leads to lib signature.ts.',
        caption: 'Green is a Server Action, orange a Route Handler. The rules lie **behind** the doors, not in them.',
        svg: `${B(12, 14, 170, 56, 'f-blue', ['our own page', 'd-bold'], ['a form', S])}${B(12, 90, 170, 56, 'f-grey', ['phone app', 'd-bold'], ['JSON and a token', S])}${B(12, 166, 170, 56, 'f-grey', ['weather station', 'd-bold'], ['JSON, signed', S])}
          ${B(252, 14, 206, 56, 'f-green', ['reportSwarm()', M], ['Server Action', S])}${B(252, 90, 206, 56, 'f-orange', ['POST /api/swarms', M], ['Route Handler', S])}${B(252, 166, 206, 56, 'f-orange', ['POST /api/weather', M], ['Route Handler', S])}
          ${B(528, 30, 180, 100, 'f-purple', ['lib/swarms.ts', M], ['input, owner,', S], ['no double report', S])}${B(528, 166, 180, 56, 'f-purple', ['lib/signature.ts', M], ['who wrote it?', S])}
          ${A('M182 42 H244')}${A('M182 118 H244')}${A('M182 194 H244')}${A('M458 42 L520 62')}${A('M458 118 L520 98')}${A('M458 194 H520')}`
      },
      {
        id: 'post', viewBox: '0 0 720 262', title: 'The same form, sent in two ways',
        desc: 'Two columns. With JavaScript the browser sends POST swarms with a header next-action that holds the action id. A mistake is answered with 200 and text x-component, and success with the header x-action-redirect. Without JavaScript the browser also sends POST swarms, but the action id is in a hidden field. A mistake is answered with 200 and a whole HTML page, and success with 303 and a Location.',
        caption: 'Seen in Chrome 159 with a production build. The function runs in both cases. Only the **envelope** differs.',
        svg: `${T(276, 22, 'with JavaScript', 'd-bold d-mid')}${T(566, 22, 'without JavaScript', 'd-bold d-mid')}
          ${[['request', ['f-blue', ['POST /swarms', M]], ['f-blue', ['POST /swarms', M]]], ['action id', ['f-yellow', ['next-action: 602f85...', M], ['a header', S]], ['f-yellow', ['$ACTION_2:0', M], ['a hidden field', S]]], ['a mistake', ['f-orange', ['200 text/x-component', M], ['React updates the form', S]], ['f-orange', ['200 text/html', M], ['a whole new page', S]]], ['success', ['f-green', ['x-action-redirect', M], ['React changes the page', S]], ['f-green', ['303, Location', M], ['the browser follows', S]]]]
            .map(([t, a, b], i) => { const y = 36 + i * 56; return `${T(12, y + 28, t, 'd-dim')}${B(140, y, 272, 46, ...a)}${B(430, y, 272, 46, ...b)}`; }).join('')}`
      },
      {
        id: 'checks', viewBox: '0 0 720 224', title: 'The order inside an action',
        desc: 'Six boxes in two rows. Row one, the questions: one, who is asking, with getMember. Two, is the input good, with the schema. Three, may they do it, with where member equals. Row two, the work: four, write to the database. Five, refresh, with updateTag. Six, answer, with redirect or a return value.',
        caption: 'The yellow boxes can say **no**. Nothing is written before all of them have said yes.',
        svg: `${[['1 who is asking?', 'getMember()', 'f-yellow'], ['2 is the input good?', 'Report.safeParse()', 'f-yellow'], ['3 may they do it?', 'where member = ?', 'f-yellow'], ['4 write', 'insert, delete', 'f-green'], ['5 refresh', 'updateTag()', 'f-green'], ['6 answer', 'redirect(), return', 'f-green']]
          .map(([a, b, k], i) => { const x = 12 + (i % 3) * 242, y = 14 + Math.floor(i / 3) * 116; return `${B(x, y, 210, 68, k, [a, 'd-bold'], [b, M])}${i % 3 < 2 ? A(`M${x + 210} ${y + 34} H${x + 234}`) : ''}`; }).join('')}${A('M601 82 V106 H117 V122')}`
      },
      {
        id: 'travel', viewBox: '0 0 720 226', title: 'What the browser gets to see',
        desc: 'Two rows with three columns: in your code, in the HTML, and what a stranger can do if the action itself checks nothing. Row one: withdraw.bind with the number 2. The HTML contains the number 2 in square brackets, readable. A changed number was accepted. Row two: an inline action that uses a variable id. The HTML contains encrypted text. A changed text gave the status 500, but the unchanged form ran without a login.',
        caption: 'Encrypted means "nobody can read or change it". It does **not** mean "only the right person may send it".',
        svg: `${T(112, 22, 'in your code', 'd-dim d-mid')}${T(356, 22, 'in the HTML', 'd-dim d-mid')}${T(606, 22, 'if the action checks nothing', 'd-dim d-mid')}
          ${B(12, 36, 206, 80, 'f-blue', ['withdraw', M], ['.bind(null, 2)', M])}${A('M218 76 H252')}${B(260, 36, 200, 80, 'f-red', ['[2]', M], ['readable', S])}${A('M460 76 H494')}${B(502, 36, 206, 80, 'f-red', ['changed: accepted', 'd-bad'], ['unchanged: accepted', 'd-bad'])}
          ${B(12, 132, 206, 80, 'f-blue', ['inline action', 'd-bold'], ['uses the variable id', S])}${A('M218 172 H252')}${B(260, 132, 200, 80, 'f-green', ['encrypted text', 'd-bold'], ['not readable', S])}${A('M460 172 H494')}${B(502, 132, 206, 80, 'f-yellow', ['changed: 500', 'd-good'], ['unchanged: accepted', 'd-bad'])}`
      },
      {
        id: 'fresh', viewBox: '0 0 720 322', title: 'Saved. What does the page show?',
        desc: 'A table with five calls and three moments: after the action, after a reload, and after a second reload. Each cell shows the stored list and the counter. With no call: both old, then list old and counter new, and the same again. With refresh: list old and counter new at all three moments. With revalidateTag and max: both old, then list old and counter new, then both new. With updateTag and with revalidatePath: both new at once.',
        caption: 'The **list** comes from the cache, and the **counter** is read anew for each request. Measured with a production build of 16.5.3.',
        svg: `${['after the action', 'after a reload', 'second reload'].map((t, i) => T(290 + i * 172, 22, t, 'd-dim d-mid')).join('')}
          ${[['no call', '00', '01', '01'], ['refresh()', '01', '01', '01'], ["revalidateTag(t, 'max')", '00', '01', '11'], ['updateTag(t)', '11', '11', '11'], ['revalidatePath(p)', '11', '11', '11']].map(([t, ...c], r) => { const y = 34 + r * 57; return `${T(12, y + 28, t, 'd-mono d-small')}${c.map((v, i) => [...v].map((n, j) => B(212 + i * 172 + j * 79, y, 75, 46, n === '1' ? 'f-green' : 'f-red', [j ? 'counter' : 'list', S], [n === '1' ? 'new' : 'old', n === '1' ? 'd-good' : 'd-bad'])).join('')).join('')}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'sign', viewBox: '0 0 720 214', title: 'A letter with a seal',
      desc: 'Seven frames with the weather station on the left and our server on the right. The station writes a text with 19.0 degrees, signs the time and the text with a shared secret and sends it. The server calculates the signature again from the raw text, compares, and stores the value. A repeated message makes no second row. A changed message is refused with 401.',
      svg: `<g class="step-frame" data-caption="Step 1: The station has measured 19.0 degrees. It writes a JSON text with the id r-1. From now on, every character of this text counts.">${hook(['f-cyan', ['id r-1', M], ['...&quot;celsius&quot;:19.0}', M]], IDLE, '', 'the raw text')}</g>
        <g class="step-frame" data-caption="Step 2: The station takes the time, a dot and the raw text, and calculates a signature with the secret. The secret itself is never sent.">${hook(SEND, IDLE, '', 'text, time, signature: HMAC-SHA256 with the secret')}</g>
        <g class="step-frame" data-caption="Step 3: It sends the text as the body of a POST, and the time and the signature as two headers.">${hook(SEND, IDLE, wire('POST /api/weather'), 'anybody can send to this address')}</g>
        <g class="step-frame" data-caption="Step 4: The server reads the raw text with request.text() and calculates the signature again. It knows the same secret, so it must get the same value.">${hook(SEND, ['f-yellow', ['given 11419925...', M], ['own   11419925...', M]], '', 'compared with timingSafeEqual')}</g>
        <g class="step-frame" data-caption="Step 5: Both are equal, and the time is less than five minutes old. Now the server reads the JSON, checks the fields and stores the row r-1. It answers 204.">${hook(SEND, ['f-green', ['1 row', 'd-bold'], ['r-1: 19.0', M]], wire('204', '-good', 'back'), 'saved', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 6: The answer got lost, so the station sends the same message again. The id r-1 is already there. No second row appears, and the answer is 204 again.">${hook(SEND, ['f-green', ['still 1 row', 'd-bold'], ['r-1: 19.0', M]], wire('the same again') + wire('204', '-good', 'back'), 'a repeat does no harm', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: Somebody sends 39.0 with the old signature. The server gets another value for this text, 3482d9b9 at the beginning, and answers 401. Nothing is stored.">${hook(['f-red', ['...&quot;celsius&quot;:39.0}', M], ['1798196400', M], ['11419925...', M]], ['f-red', ['given 11419925...', M], ['own   3482d9b9...', M]], wire('changed', '-bad') + wire('401', '-bad', 'back'), 'the seal does not fit the letter', 'd-bad')}</g>`
    }],
    bigPicture: [
      'Next.js offers two ways to change something on the server. A **Server Action** is a function that your own form calls. A **Route Handler** is an address with methods and status codes, for everybody who is not your page.',
      { figure: 'doors' },
      'Our site belongs to the **Meadowbank Beekeepers**. Perrine and Eskil are members. Perrine has seen a swarm at "Mill Lane, old oak", and types 45 metres instead of 6.',
      'The site was built as a small app and run as a production build, with **Next.js 16.5.3** and `cacheComponents`, React 19.3.1, Node 26 and Chrome 159.'
    ],
    steps: [
      {
        title: 'look at the request',
        body: [
          'In the code, `<form action={reportSwarm}>` looks like a normal function call. But the function is on the server and the click is in the browser. So something has to travel.',
          { figure: 'post' },
          'It is a POST to the **address of the page**. The action id says which function is meant. When JavaScript has loaded, the id is in a header. Otherwise it is in a hidden field that Next.js has put into the form.',
          'Two things follow. The form already works **before JavaScript has loaded**: with JavaScript switched off, Perrine saw the same error text, and later the same page of thanks. And whoever knows the id can send this POST **without your page**.'
        ]
      },
      {
        title: 'return the errors that you expect',
        body: [
          '45 metres is not a breakdown. People mistype. So the action **returns** the error, together with the typed text. The hook `useActionState` hands both to the form. The guide "React 19 forms" explains the hook, and why the typed text must go back into `defaultValue`.',
          'The error text has to reach everybody. `aria-invalid` marks the field, `aria-describedby` connects it with its text, and an element with `role="alert"` says that nothing was sent. We also set `noValidate`, so that the texts come from **one** place, the server.',
          'A **thrown** error is for the unexpected, such as a broken database.',
          { table: { title: 'Returned or thrown?', head: ['', 'Returned', 'Thrown'], rows: [['Example', 'Height 45', 'The database is gone'], ['The browser gets', 'Your text', 'A general text and a **digest**, such as `2849877625`'], ['The page shows', 'The form with the typed text', '`error.tsx`, and the form is gone'], ['The real text is', 'on the page', 'only in the server log, beside the digest']], note: 'Production build. In development the browser shows the real text, so test this once with `next start`.' } }
        ]
      },
      {
        title: 'ask three questions at every door',
        body: [
          'You could show the form only to members. That alone protects **nothing**, because the action has its own entrance. In our test the same action even ran when the POST, with the id in its header, went to the address `/`. So a proxy that guards only `/swarms` would not have noticed it.',
          { figure: 'checks' },
          '**Who is asking?** Read the session in the action, from the cookie. Never take the member from a field. We sent an extra hidden field with Eskil\'s number, and the report was still saved for Perrine, because nobody reads that field.',
          '**Is the input good?** TypeScript does not check anything here. `FormData` may contain anything, or nothing. `safeParse` compares it with the schema and gives you a list of errors for each field.',
          '**May they do it?** Eskil is logged in, but may not withdraw Perrine\'s report. The question belongs into the database query: `where id = ? and member = ?`. Then there is no gap between checking and deleting.'
        ]
      },
      {
        title: 'know what travels through the browser',
        body: [
          'The list has a button "Withdraw" for each swarm. The action needs the number, so we write `withdraw.bind(null, s.id)`. A second way is an inline action that simply uses the variable `s.id`.',
          { figure: 'travel' },
          'Values in `bind` are **not** encrypted: in our test a phone number stood readable in the HTML. So put only the number of the report there. The variables of an inline action are encrypted, but a login check is still needed.',
          'The previous state of `useActionState` makes the same trip and comes back as plain text. So never decide anything important with `_before`.',
          'Next.js itself adds two guards. It compares the header `Origin` with the host: a POST from `evil.example` got a 500, and the action did not run. A request **without** this header passed, so the check stops foreign web pages, not programs. And the body may have 1 MB. With 1.1 MB the answer was a 500, and the log said "Body exceeded 1 MB limit."',
          { callout: { kind: 'version', paras: ['Both can be changed in `next.config.ts`, under `experimental.serverActions`: `allowedOrigins` for a proxy with another host, and `bodySizeLimit`. Send large photos straight to a file store instead.'] } }
        ]
      },
      {
        title: 'refresh what has changed',
        body: [
          'The swarm is saved, but the page may still show the old list. To see the differences, we put two things on one page: a **list** from the cache with the tag `swarms`, and a **counter** that is read for each request.',
          { figure: 'fresh' },
          'Somebody who has just saved wants to see it at once. That is `updateTag`. `revalidateTag` with `\'max\'` is for data that may be a little late: the next visitor still gets the old list, and the new one is made in the background. `refresh()` does not touch the cache at all.',
          'Two rules are easy to forget. `updateTag` and `refresh` work only in Server Actions. A Route Handler uses `revalidateTag(\'swarms\', { expire: 0 })`. And `revalidateTag` with one argument is deprecated.',
          { callout: { kind: 'warn', paras: ['`redirect()` works by **throwing**. Inside `try`, your `catch` catches it. In our test the form said "could not save", although the row was there. Call it after the `try` block, or begin the `catch` with `unstable_rethrow(error)`.'] } }
        ]
      },
      {
        title: 'expect the same click twice',
        body: [
          'The browser sends Server Actions **one after the other**. Three actions of 0.6 seconds each were ready after 0.6, 1.2 and 1.8 seconds. Three `fetch` calls to a Route Handler were all ready after 0.6 seconds. So do not load data with actions.',
          'The queue belongs to one tab. It does not protect you from a second tab, or from a phone that tries again. A grey button does not either. The rule must be in the **database**: `unique (member, place, day)`. The same member reports the same place only once a day.',
          'We sent the same report to the handler eight times at the same moment. All eight answers contained the same id, and there was one row. If your data has no such natural rule, give each form a random key, as "Optimistic add-to-cart with Server Actions" shows.'
        ]
      },
      {
        title: 'open a Route Handler for everybody else',
        body: [
          'The weather station has no page and no React. It needs a fixed address, a format and **status codes**. In `route.ts` you export a function for each method. For a method that is missing, Next.js answers 405.',
          { table: { title: 'What the two handlers answer', head: ['Status', 'When'], rows: [['201', 'Report saved, with its id'], ['204', 'Weather value stored, nothing more to say'], ['400', 'The body is not JSON'], ['401', 'No login, or a wrong signature'], ['422', 'JSON, but wrong fields']], note: 'All tried with `curl`.' } },
          'How does the server know that the station wrote the message? Both know a secret, and the station uses it to sign.',
          { stepper: 'sign' },
          'Read the body with `request.text()`, **before** you parse it. If you parse it and write it again, `19.0` becomes `19`, and the signature no longer fits. We got a 401 for exactly this.',
          'A Route Handler has no guard for the origin. A POST from `evil.example` with a member\'s cookie was saved in our first version. So the handler for the phone app reads a token from the header `Authorization`, which a browser never adds by itself.',
          { callout: { kind: 'warn', paras: ['With `cacheComponents`, a `GET` that uses nothing from the request may be calculated at **build time**. Ours answered "0 rows" for ever. The build marks it with `○`. `await connection()` makes it run for each request.'] } }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Which one do I take?' },
      { table: { title: 'Server Action or Route Handler?', head: ['Situation', 'Take', 'Because'], rows: [['A form or button on your own page', 'Server Action', 'Works without JavaScript, and answers with the fresh page'], ['Phone app, partner, webhook', 'Route Handler', 'Needs a fixed address and status codes'], ['Show data on a page', 'neither', 'A server component reads it directly'], ['Data while somebody types', 'Route Handler', 'Requests can run side by side and be cancelled'], ['A file or a stream', 'Route Handler', 'You decide on the headers and the body']] } },
      'Files and streams need little code: return a `Response` with a `Content-Disposition` header, or with a `ReadableStream` as its body. Both worked in our test, and the parts of the stream arrived 0.4 seconds apart.'
    ],
    staffIntro: 'A staff-level answer adds four points: one rule book, new versions, limits, and tests at the door.',
    staffPoints: [
      { title: 'Keep the doors thin', body: [
        'The action and the handler for the phone app do the same work: they find the member, call `saveReport`, and translate the result into their own language. The action returns a state, and the handler returns a status. If the limit of 30 metres changes, there is **one** line to change.',
        'The file with the rules begins with `import \'server-only\'`. It must not begin with `\'use server\'`. An async `saveReport` would then be an action itself. It takes the member as an argument, so the browser could say who the member is.'
      ] },
      { title: 'Plan for the old tab', body: [
        'A new build can bring new action ids, and Next.js keeps an id for 14 days at most. Perrine opens the form, you deploy, and Perrine sends it. The server no longer knows the id. In our test it answered 409, with the log line "Failed to find Server Action".',
        'So the form needs an `error.tsx` that offers a reload, and the number of these log lines is worth a graph. If you run several servers, give all of them the same `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`, or one cannot read the encrypted values of the other.',
        { callout: { kind: 'staff', paras: ['Route Handlers have the opposite problem. Their address stays, so an old phone app goes on sending **old fields**. Add new fields as optional, and do not rename the old ones.'] } }
      ] },
      { title: 'Limit what a door accepts', body: [
        'Next.js has a size limit for actions, but no limit for **how often** somebody calls. Add one, for each member and for each IP address, in front of slow or expensive work such as sending mail.',
        'And answer carefully. "This report does not exist" and "this is not your report" tell a stranger different things. Our `withdraw` says nothing in both cases.'
      ] },
      { title: 'Test the door, not only the rules', body: [
        'A Route Handler is a function from `Request` to `Response`. A test can call it directly, without a server. For the form, send one real POST without JavaScript, with the hidden fields from the HTML. This proves at the same time that it works before JavaScript.',
        'Write one test for each "no": no login, foreign report, wrong signature. A forgotten check produces no error message anywhere.'
      ] }
    ],
    walks: [
      { label: 'app/swarms/actions.ts: two Server Actions', lang: 'ts',
        code: `'use server'; // app/swarms/actions.ts: every export here is a public address
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { getMember } from '@/lib/session';
import { saveReport, withdrawReport, type Fields } from '@/lib/swarms';

export type FormState = { message?: string; fields?: Fields; values?: { place: string; height: string } };

export async function reportSwarm(_before: FormState, form: FormData): Promise<FormState> {
  const values = { place: String(form.get('place') ?? ''), height: String(form.get('height') ?? '') };
  const member = await getMember();
  if (!member) return { message: 'Please log in again. Your text is still here.', values };

  const result = saveReport(member, values);
  if (!result.ok) return { message: 'Not sent yet. Please check the marked fields.', fields: result.fields, values };

  updateTag('swarms');
  redirect(\`/swarms/thanks?id=\${result.id}\`);
}

export async function withdraw(id: number): Promise<void> {
  const member = await getMember();
  if (!member || !Number.isInteger(id)) return;
  if (withdrawReport(member, id)) updateTag('swarms');
}`,
        notes: [
          'The first line makes every exported function a possible public address. Export only async functions here. Types may be exported too, because they disappear in the build.',
          'Even without a login, the typed text goes back. So Perrine can open a second tab, log in there and send again.',
          '`redirect` stands outside of any `try`. The page of thanks has its own address, and a reload there sends nothing again.',
          '`withdraw` checks the number, because `bind` does not protect it. In our test Eskil could not delete Perrine\'s report, and neither could somebody without a login.'
        ] },
      { label: 'app/swarms/report-form.tsx: errors that everybody can find', lang: 'tsx',
        code: `'use client'; // app/swarms/report-form.tsx
import { useActionState } from 'react';
import { reportSwarm } from './actions';

export function ReportForm() {
  const [state, action, pending] = useActionState(reportSwarm, {});
  const { fields = {}, values } = state;
  return (
    <form action={action} noValidate>
      <p role="alert">{state.message}</p>
      <label htmlFor="place">Where is the swarm?</label>
      <input id="place" name="place" defaultValue={values?.place}
        aria-invalid={!!fields.place} aria-describedby="place-error" />
      <p id="place-error">{fields.place?.[0]}</p>
      <label htmlFor="height">How high, in metres?</label>
      <input id="height" name="height" inputMode="numeric" defaultValue={values?.height}
        aria-invalid={!!fields.height} aria-describedby="height-error" />
      <p id="height-error">{fields.height?.[0]}</p>
      <button aria-disabled={pending}>{pending ? 'Sending' : 'Report the swarm'}</button>
    </form>
  );
}`,
        notes: [
          'After the mistake with 45 metres, both fields still contained the typed text. Chrome reported the second one as invalid, with the description "Above 30 metres, call the fire brigade."',
          'The three elements for messages are there from the start, empty.',
          '`aria-disabled` keeps the focus on the button. It does not stop a second click. Here the database does that.'
        ] },
      { label: 'lib/swarms.ts and the door for the phone app', lang: 'ts',
        code: `// lib/swarms.ts: the rules, used by the action and by the route handler
import 'server-only';
import { z } from 'zod';
import { db } from './db';
import type { Member } from './session';

const Report = z.object({
  place: z.string('Say where the swarm is.').trim()
    .min(3, 'Say where the swarm is.').max(80, 'Use at most 80 characters.'),
  height: z.coerce.string().trim()
    .regex(/^\\d{1,2}$/, 'Give the height in whole metres.')
    .transform(Number).refine(m => m <= 30, 'Above 30 metres, call the fire brigade.')
});

export type Fields = { place?: string[]; height?: string[] };
type Result = { ok: true; id: number } | { ok: false; fields: Fields };

export function saveReport(member: Member, input: unknown): Result {
  const parsed = Report.safeParse(input);
  if (!parsed.success) return { ok: false, fields: z.flattenError(parsed.error).fieldErrors };

  const { place, height } = parsed.data;
  const day = new Date().toISOString().slice(0, 10);
  db.prepare(\`insert into swarms (member, place, height, day) values (?, ?, ?, ?)
              on conflict (member, place, day) do nothing\`).run(member.id, place, height, day);
  const row = db.prepare('select id from swarms where member = ? and place = ? and day = ?')
    .get(member.id, place, day);
  return { ok: true, id: Number(row!.id) };
}

export function withdrawReport(member: Member, id: number) {
  const result = db.prepare('delete from swarms where id = ? and member = ?').run(id, member.id);
  return result.changes === 1;
}

// app/api/swarms/route.ts: the same rules for the phone app
import { revalidateTag } from 'next/cache';
import { getMemberByToken } from '@/lib/session';
import { saveReport } from '@/lib/swarms';

export async function POST(request: Request) {
  const member = getMemberByToken(request);
  if (!member) return Response.json({ message: 'Please log in.' }, { status: 401 });

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return Response.json({ message: 'This is not JSON.' }, { status: 400 });
  }
  const result = saveReport(member, input);
  if (!result.ok) return Response.json({ fields: result.fields }, { status: 422 });

  revalidateTag('swarms', { expire: 0 });
  return Response.json({ id: result.id }, { status: 201 });
}`,
        notes: [
          'A form sends the text `"6"`, and the phone app may send the number `6`. `z.coerce.string()` accepts both.',
          'The pattern is strict on purpose. `Number("")` is 0, and `Number("1e1")` is 10. Neither is a height that somebody wanted to report.',
          '`on conflict ... do nothing` and the `select` after it give the same id for a repeated report.',
          'In Zod 4, `z.flattenError(error)` replaces the older `error.flatten()`.',
          'Not shown: `lib/session.ts` finds the member for a cookie or a token, and `lib/db.ts` opens the database.'
        ] },
      { label: 'lib/signature.ts and the door for the station', lang: 'ts',
        code: `// lib/signature.ts: did the station write this, and just now?
import { createHmac, timingSafeEqual } from 'node:crypto';

export function sign(secret: string, time: string, raw: string) {
  return createHmac('sha256', secret).update(\`\${time}.\${raw}\`).digest('hex');
}

export function isGenuine(secret: string, headers: Headers, raw: string, now = Date.now()) {
  const time = headers.get('x-station-time') ?? '';
  const age = Math.abs(now / 1000 - Number(time));
  if (!/^\\d+$/.test(time) || age > 300) return false;

  const expected = Buffer.from(sign(secret, time, raw));
  const given = Buffer.from(headers.get('x-station-signature') ?? '');
  return given.length === expected.length && timingSafeEqual(given, expected);
}

// app/api/weather/route.ts: called by the weather station, not by our pages
import { connection } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { isGenuine } from '@/lib/signature';

const Reading = z.object({
  id: z.string().min(1), at: z.iso.datetime(), celsius: z.number().min(-60).max(60)
});

export async function POST(request: Request) {
  const secret = process.env.STATION_SECRET;
  if (!secret) throw new Error('STATION_SECRET is missing');

  const raw = await request.text();
  if (!isGenuine(secret, request.headers, raw)) {
    return new Response('Wrong signature', { status: 401 });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return new Response('Not JSON', { status: 400 });
  }
  const reading = Reading.safeParse(body);
  if (!reading.success) return new Response('Wrong fields', { status: 422 });

  const { id, at, celsius } = reading.data;
  db.prepare('insert into weather values (?, ?, ?) on conflict (id) do nothing')
    .run(id, at, celsius);
  return new Response(null, { status: 204 });
}

export async function GET() {
  await connection();
  const last = db.prepare('select at, celsius from weather order by at desc limit 1').get();
  return Response.json(last ?? null);
}`,
        notes: [
          'A normal `===` may stop at the first difference, and the time could tell a stranger how much was right. `timingSafeEqual` always takes the whole length. It throws if the lengths differ, so we compare them first.',
          'The time is part of the signed text. Otherwise somebody could send an old message again with a new time.',
          'If the secret is missing, the handler throws. A forgotten setting must not become an open door.',
          'Many services sign in a similar way, but each has its own format. Use their library if there is one.'
        ] },
      { label: 'test/doors.test.ts: seven visits', lang: 'ts',
        code: `// test/doors.test.ts: npm run build && npm start first, for the last test
import { expect, test } from 'vitest';
import { POST } from '@/app/api/weather/route';
import { sign } from '@/lib/signature';

const raw = '{"id":"test-1","at":"2026-12-25T11:00:00Z","celsius":19.0}';
const now = () => String(Math.floor(Date.now() / 1000));

function station(body: string, { time = now(), signed = body } = {}) {
  const headers = {
    'x-station-time': time, 'x-station-signature': sign('hive', time, signed)
  };
  return POST(new Request('http://test/api/weather', { method: 'POST', headers, body }));
}

test.each([
  ['a genuine value', 204, () => station(raw)],
  ['the same value again', 204, () => station(raw)],
  ['a changed value', 401, () => station(raw.replace('19.0', '39.0'), { signed: raw })],
  ['the same JSON, written anew', 401,
    () => station(JSON.stringify(JSON.parse(raw)), { signed: raw })],
  ['a value from an hour ago', 401, () => station(raw, { time: String(Number(now()) - 3600) })],
  ['signed, but no JSON', 400, () => station('19 degrees')]
])('%s: %i', async (_name, status, send) => {
  expect((await send()).status).toBe(status);
});

test('the form works without JavaScript and keeps the text', async () => {
  const page = 'http://localhost:3110/swarms';
  const html = await (await fetch(page)).text();
  const form = new FormData();
  for (const [, name, value = ''] of html.split('</form>')[0]
    .matchAll(/<input type="hidden" name="([^"]*)"(?: value="([^"]*)")?/g)) {
    form.set(name, value.replaceAll('&quot;', '"'));
  }
  form.set('place', 'Old mill');
  form.set('height', '45');
  const headers = { cookie: 'session=s-81' };
  const answer = await (await fetch(page, { method: 'POST', body: form, headers })).text();
  expect(answer).toContain('Above 30 metres, call the fire brigade.');
  expect(answer).toContain('value="Old mill"');
});`,
        notes: [
          'The first six tests call `POST` directly. All seven pass with Vitest 5.1.2.',
          'The test "written anew" keeps somebody from replacing `request.text()` with `request.json()` one day.',
          'The last test plays a browser without JavaScript. It takes the hidden fields from the page, because the action id is new in another build. Port 3110 belongs to our test server.',
          'In `vitest.config.ts`, `server-only` points to an empty file. Outside of Next.js the package throws.'
        ] }
    ],
    demos: [
      {
        title: 'The desk without a guard',
        intro: 'You are the browser, and you may change everything, also the hidden field. Send the form to a server that trusts it, and then to one that checks.',
        markup: `<div class="demo-controls"><label>Place <input type="text" class="sw-place" value="Mill Lane, old oak"></label><label>Height in metres <input type="text" class="sw-height" value="45"></label><label>Hidden field "member" <select class="sw-member"><option value="Perrine">Perrine</option><option value="Eskil">Eskil</option></select></label><label>Session cookie <select class="sw-cookie"><option value="Perrine">Perrine</option><option value="">none</option></select></label><label>The server <select class="sw-server"><option value="trust">trusts the form</option><option value="check">checks everything</option></select></label></div>
          <div class="demo-controls"><button type="button" class="sw-send">Send</button><button type="button" class="sw-reset">Empty the database</button></div>
          <div class="demo-stage"><strong>Saved reports</strong><ul class="sw-rows"></ul></div><p class="demo-readout sw-read" aria-live="polite"></p>`,
        css: '.sw-rows{margin:8px 0 0;padding-left:20px;min-height:48px}.sw-rows .is-bad{color:#f87171}.sw-rows .is-ok{color:#4ade80}:root[data-theme="light"] .sw-rows .is-bad{color:#b91c1c}:root[data-theme="light"] .sw-rows .is-ok{color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s); let rows = [];
          const say = t => G.put($('.sw-read'), t);
          const draw = () => G.put($('.sw-rows'), rows.length ? rows.map(r => G.el('li', { class: r.good ? 'is-ok' : 'is-bad' }, r.member + ': ' + (r.place || '(no place)') + ', ' + (r.height || '(no height)') + ' m' + (r.good ? '' : ', not checked'))) : G.el('li', {}, 'none'));
          $('.sw-send').addEventListener('click', () => {
            const place = $('.sw-place').value.trim(), height = $('.sw-height').value.trim(), cookie = $('.sw-cookie').value;
            if ($('.sw-server').value === 'trust') {
              rows.push({ member: $('.sw-member').value, place, height, good: false }); draw();
              return say('Saved for ' + $('.sw-member').value + ', because the hidden field says so. Nobody asked for a login or looked at the values.');
            }
            if (!cookie) return say('Please log in again. Your text is still here.');
            const errors = [];
            if (place.length < 3) errors.push('Say where the swarm is.'); else if (place.length > 80) errors.push('Use at most 80 characters.');
            if (!/^\d{1,2}$/.test(height)) errors.push('Give the height in whole metres.'); else if (Number(height) > 30) errors.push('Above 30 metres, call the fire brigade.');
            if (errors.length) return say('Not sent yet. ' + errors.join(' '));
            if (rows.some(r => r.good && r.member === cookie && r.place === place)) return say('This report is already there. No second row.');
            rows.push({ member: cookie, place, height: String(Number(height)), good: true }); draw();
            say('Saved for ' + cookie + '. The name comes from the session, and the hidden field was not read.');
          });
          $('.sw-reset').addEventListener('click', () => { rows = []; draw(); say('The database is empty.'); });
          draw(); say('Nothing has been sent.');
        },
        read: 'The first server saves whatever it gets, under any name and as often as you click. The second one uses the rules of `lib/swarms.ts`: it takes the name from the session, answers with a text for each wrong field, and keeps a repeated report as one row.'
      },
      {
        title: 'Saved, and then?',
        intro: 'The page shows a list from the cache and a counter that is read for each request. Choose the call that the action makes after saving. Then report a swarm and reload.',
        markup: `<div class="demo-controls"><label>After saving <select class="rf-call"><option value="none">no call</option><option value="refresh">refresh()</option><option value="max">revalidateTag('swarms', 'max')</option><option value="update">updateTag('swarms')</option><option value="path">revalidatePath('/swarms')</option></select></label><button type="button" class="rf-add">Report a swarm</button><button type="button" class="rf-load">Reload</button></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Where</th><th scope="col">Swarms</th></tr></thead><tbody class="rf-rows"></tbody></table></div><p class="demo-readout rf-read" aria-live="polite"></p>`,
        css: '.rf-rows .is-bad{color:#f87171;font-weight:700}.rf-rows .is-ok{color:#4ade80}:root[data-theme="light"] .rf-rows .is-bad{color:#b91c1c}:root[data-theme="light"] .rf-rows .is-ok{color:#15803d}',
        js(root, G) {
          const $ = s => root.querySelector(s); let saved, cache, stale, list, count;
          // One rendering on the server: the list as it is stored, the counter from the database.
          const render = () => { list = cache; count = saved; if (stale) { cache = saved; stale = false; } };
          function draw(what) {
            const row = (name, n) => G.el('tr', {}, G.el('th', { scope: 'row' }, name), G.el('td', { class: n === saved ? 'is-ok' : 'is-bad' }, n + (n === saved ? '' : ', old')));
            G.put($('.rf-rows'), G.el('tr', {}, G.el('th', { scope: 'row' }, 'In the database'), G.el('td', {}, String(saved))), row('List on the page', list), row('Counter on the page', count));
            const both = list === saved && count === saved;
            G.put($('.rf-read'), what + (both ? 'The page is right.' : count === saved ? 'The counter is right, the list is old.' : 'The page has not changed.'));
          }
          function reset() { saved = cache = list = count = 2; stale = false; draw('Start with two swarms. '); }
          $('.rf-add').addEventListener('click', () => {
            const call = $('.rf-call').value; saved++;
            if (call === 'update' || call === 'path') { cache = saved; stale = false; }
            if (call === 'max') stale = true;
            if (call !== 'none' && call !== 'max') render();
            draw('Saved. ');
          });
          $('.rf-load').addEventListener('click', () => { render(); draw('Reloaded. '); });
          $('.rf-call').addEventListener('change', reset); reset();
        },
        read: '`updateTag` and `revalidatePath` are right at once. With `\'max\'` you need two reloads: the first one still gets the old list and starts the work. With `refresh()` or no call, the list stays old until its time in the cache is over, and the demo does not wait for that. The numbers follow the test in step 5.'
      }
    ],
    mistakes: [
      { wrong: 'The action is safe, because only members see the form.', right: 'The action is a public address. Check the session, the input and the permission inside it.' },
      { wrong: 'The hidden field contains the member\'s number.', right: 'Anybody can change a hidden field. Take the member from the session.' },
      { wrong: 'Next.js encrypts what I pass to an action.', right: 'Only the variables of an inline action. Values in `bind` stand readable in the HTML.' },
      { wrong: 'I throw an error with a friendly text for the user.', right: 'In production the browser gets only a general text and a digest. Return the error instead.' },
      { wrong: 'I call `redirect()` inside `try`, and the form reports an error.', right: '`redirect` throws. Call it after the block, or use `unstable_rethrow` first in `catch`.' },
      { wrong: 'I call `refresh()`, so the list is new.', right: '`refresh` leaves the cache alone. For stored data use `updateTag` with its tag.' },
      { wrong: 'I check the signature over `JSON.stringify(await request.json())`.', right: 'The text may have changed on this way. Use `request.text()` and sign exactly that.' }
    ],
    say: [
      'A Server Action is a POST to the page\'s address with an action id. That is why a form works before JavaScript has loaded, and why I treat every action as a public endpoint.',
      'In each action I ask who it is, whether the input is valid, and whether this member may do it. Then I write, refresh and answer. Expected errors are return values with the typed text. Thrown errors go to the error boundary and the log.',
      'After a change by the user I call updateTag, so that they see it at once. revalidateTag with max is for data that may be a bit late, and refresh does not touch the cache.',
      'I use Route Handlers for callers that are not my pages: a phone app, a webhook, a file or a stream. For a webhook I sign the raw body with the time, compare in constant time, and store by id, so a repeat does no harm. Both doors call the same function.'
    ],
    follow: [
      ['Do Server Actions protect against CSRF?', 'Partly. They accept only POST, and Next.js compares `Origin` with the host. A session cookie with `SameSite=Lax` helps as well. A Route Handler has no such check: there I use a token in a header, or I compare the origin myself.'],
      ['Why not write only Route Handlers and use `fetch`?', 'It works, and a team with a phone app may already have them. But then I write the pending state, the errors and the refresh by hand, and the form needs JavaScript. For my own forms an action is less code.'],
      ['Would you also check the form in the browser?', 'As a help, yes, for example with a message while somebody types. It saves a trip to the server. But it can be skipped, so the server check stays complete. Both can use the same schema, if it lies in a file without `server-only`.'],
      ['What do you answer if a webhook arrives twice?', 'The same as the first time, a 2xx. The sender only wants to know that I have it. With an error it would try again and again. The unique id in the database makes the second one harmless.'],
      ['What if the work after a webhook takes a minute?', 'I check the signature, store the message, answer at once and do the work in a queue. Many senders give up after some seconds and try again, which makes a slow server even slower.']
    ],
    quiz: [
      ['JavaScript is switched off. Where is the action id?', 'In a hidden field that Next.js puts into the form.'],
      ['`withdraw.bind(null, 2)`: can the visitor see and change the 2?', 'Yes, both. So the action checks whose report it is.'],
      ['Eskil sends the number of Perrine\'s report to `withdraw`. What happens?', 'The query looks for this number **and** Eskil as the member. It finds no row, and nothing is deleted.'],
      ['An action throws "Swarm is too high". What does the browser show in production?', 'The page `error.tsx`. The text itself is only in the server log.'],
      ['The list is stored under a tag, and the action calls only `refresh()`. What does the page show?', 'The old list. Values that are read for each request are new.'],
      ['Three actions of 0.6 seconds start together. When is the last one ready?', 'After about 1.8 seconds, because one tab sends them one after the other.'],
      ['A webhook with `19.0` is parsed and written again before the check. What is the result?', '401. The text now says `19`, and the signature belongs to `19.0`.']
    ],
    takeaways: [
      'A Server Action is a public POST address with an id.',
      'The form works without JavaScript, if the action does all the checking.',
      'Return expected errors with the typed text. Throw only the unexpected.',
      'Who, what, may they: three questions in every action.',
      '`bind` is readable. Encryption does not replace a permission.',
      '`updateTag` for your own change, `revalidateTag` with `\'max\'` for later, `refresh` for data outside the cache.',
      'A rule in the database makes a second click harmless.',
      'Route Handlers are for everybody who is not your page.'
    ],
    related: ['react19-forms-actions', 'optimistic-add-to-cart-server-actions', 'caching-revalidation-next16', 'auth-security-nextjs', 'routing-and-proxy'],
    staff: [
      'Put the rules into one server-only function, and let actions and handlers only translate.',
      'Watch "Failed to find Server Action" after each deployment, and offer a reload.',
      'Add a limit for how often a member or an IP address may call.',
      'Write one test for every way in which a door must say no.'
    ],
    sources: [
      ['Next.js Docs: Server Actions', 'https://nextjs.org/docs/app/guides/server-actions'],
      ['Next.js Docs: Data Security', 'https://nextjs.org/docs/app/guides/data-security'],
      ['Next.js Docs: route.js', 'https://nextjs.org/docs/app/api-reference/file-conventions/route'],
      ['Next.js Docs: updateTag', 'https://nextjs.org/docs/app/api-reference/functions/updateTag'],
      ['Next.js Docs: revalidateTag', 'https://nextjs.org/docs/app/api-reference/functions/revalidateTag'],
      ['Next.js Docs: serverActions', 'https://nextjs.org/docs/app/api-reference/config/next-config-js/serverActions'],
      ['React: \'use server\'', 'https://react.dev/reference/rsc/use-server'],
      ['MDN: aria-describedby', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-describedby'],
      ['Node.js: crypto.timingSafeEqual', 'https://nodejs.org/api/crypto.html#cryptotimingsafeequala-b']
    ],
    portal: {
      good: [
        'A Server Action is a public POST address: check session, input and permission inside it, return expected errors with the typed text, then `updateTag` and `redirect` outside of `try`.',
        'Route Handlers are for phone apps, webhooks, files and streams. Sign the raw body with the time, compare in constant time, store by id.'
      ],
      code: { lang: 'ts', tags: ['nextjs', 'server-actions', 'forms'], src: "'use server';\nexport async function withdraw(id: number) {\n  const member = await getMember(); // who?\n  if (!member || !Number.isInteger(id)) return; // what?\n  // may they? the owner is part of the query\n  if (withdrawReport(member, id)) updateTag('swarms');\n}" }
    }
  });
})();
