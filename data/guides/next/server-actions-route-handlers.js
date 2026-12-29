(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('server-actions-route-handlers', {
    schema: 3,
    id: 'server-actions-route-handlers',
    track: 'next',
    order: 5,
    level: 'Medium',
    title: 'Server Actions and Route Handlers: mutations, forms, validation and when to use which',
    concepts: ['nextjs', 'server actions', 'route handlers', 'forms', 'validation', 'security'],
    verified: '2026-12-29',
    goal: 'After this guide you can save data from a form with a Server Action, protect it, and say when you need a Route Handler instead.',
    ask: ['What **is** a Server Action when you look at the network?', 'How do you show **errors** without losing what someone has typed?', 'Why must an action check the **login and the input** again?', 'When do you write a **Route Handler** instead?'],
    plain: 'A form in the browser should change something in the database. How does the click get there, and who makes sure that nobody abuses it?',
    start: {
      know: 'You know forms with `useActionState`, and that server components run on the server.',
      need: 'There are two doors into your server: **Server Actions** for your own pages, and **Route Handlers** for everybody else. Both need the same check.'
    },
    words: [
      ['Mutation', 'A request that changes something: create, change, delete.'], ['Server Action', 'A function on the server that your form can call directly.'], ['Route Handler', 'A file `route.js` that answers requests with an address of its own.'], ['Validation', 'Checking whether the input is allowed.'], ['Authorisation', 'Checking whether this person **may** do it.'], ['Idempotent', 'Doing it twice has the same effect as once.'], ['Webhook', 'Another service calls **you** when something happens.'], ['Signature', 'A proof that a message really comes from the right sender.'],
      ['after()', 'Work that runs when the answer has already been sent.']
    ],
    big: [
      { figure: 'doors' },
      { table: { title: 'Which door?', head: ['Who is calling?', 'Take'], rows: [['a form or button on your own page', 'Server Action'], ['a phone app', 'Route Handler'], ['another service (webhook)', 'Route Handler'], ['a download or a stream', 'Route Handler'], ['only reading data for a page', 'neither: read it in the server component']] } }
    ],
    lesson: [
      {
        title: 'The simplest Server Action',
        body: [
          { word: ['Mutation', 'Someone adds a note. For this the browser must reach the server.'] },
          { word: ['Server Action', 'You write a function with `\'use server\'` and give it to the form. Next.js does the request.'] },
          { code: { label: 'app/notes/actions.js', lang: 'js', src: "'use server';\nimport { updateTag } from 'next/cache';\n\nexport async function addNote(formData) {\n  const text = formData.get('text');\n  await db.notes.create({ text });\n  updateTag('notes');            // the stored list is outdated now\n}" } },
          { code: { label: 'app/notes/page.jsx', lang: 'jsx', src: "<form action={addNote}>\n  <label>Note <input name=\"text\" required /></label>\n  <button>Add</button>\n</form>" } },
          'It looks like a normal function call. In the network it is a **POST request** to the address of the page, with an id for the function. Therefore the form also works before the JavaScript has been loaded.',
          { think: { q: 'Who can send this POST request?', a: 'Everybody, also without your page, for example with `curl`. A Server Action is a **public address**. This is the most important sentence of this guide.' } }
        ]
      },
      {
        title: 'Three questions at every door',
        body: [
          'The example above is dangerous: it checks nothing. Every action begins with the same three questions:',
          { stepper: 'three' },
          { word: ['Validation', 'Never trust the input. `required` in the HTML helps honest users, but it can be bypassed. Many use a library such as Zod.'] },
          { word: ['Authorisation', 'Logged in is not enough. Is it **their** note? The user comes from the session, never from a hidden field.'] },
          { lines: { title: 'with all three', lang: 'js', rows: [
            ['export async function deleteNote(formData) {', 'A server action. Anybody can call it from outside, so it has to check everything itself.'],
            ['  const user = await getUser();', 'The first question: who is asking?'],
            ['  if (!user) throw new Error(\'Not logged in\');', 'Nobody is signed in: stop.'],
            ['  const id = Number(formData.get(\'id\'));', 'The second question: what is wanted? Everything in a form is text, so turn it into a number.'],
            ['  if (!Number.isInteger(id)) throw new Error(\'Wrong id\');', 'If it is not a whole number, someone is playing with the form.'],
            ['  const count = await db.notes.deleteMany({ id, userId: user.id });', 'The third question: may they? The command deletes only a note that has this id **and** belongs to this user.'],
            ['  if (count === 0) throw new Error(\'Not found\');', 'Nothing was deleted: the note does not exist or belongs to someone else. The message does not say which.'],
            ['  updateTag(\'notes\');', 'Throw away the stored list, so that the page shows the new state.'],
            ['}', '']
          ] } },
          { think: { q: 'Why does `userId: user.id` stand directly in the database command?', a: 'Then it is impossible to delete someone else\'s note, even if you forget a check. And between checking and deleting nothing can change.' } }
        ]
      },
      {
        title: 'Expected errors are answers',
        body: [
          'Distinguish: "The text is too long" is **expected**. "The database is gone" is not.',
          { table: { title: 'Return or throw?', head: ['Case', 'What to do', 'What the user sees'], rows: [['expected', '`return { error, text }`', 'the message at the field, their text is still there'], ['unexpected', '`throw`', 'the page of `error.jsx`']] } },
          { lines: { title: 'with useActionState', lang: 'js', rows: [
            ['export async function addNote(previous, formData) {', 'With `useActionState`, the action gets its last answer as the first argument.'],
            ['  const user = await getUser();', 'Who is asking?'],
            ['  if (!user) return { error: \'Please log in.\', text: \'\' };', 'Not signed in is something we expect. So we give back a message and do not throw an error.'],
            ['  const text = String(formData.get(\'text\') ?? \'\').trim();', '`?? \'\'` helps if the field is missing, and `trim` removes spaces at both ends.'],
            ['  if (text === \'\') return { error: \'Please write something.\', text };', 'An empty note. We send the text back, so that the field can keep it.'],
            ['  if (text.length > 200) return { error: \'At most 200 characters.\', text };', 'Too long. The text goes back here too, because retyping 200 characters is annoying.'],
            ['  await db.notes.create({ text, userId: user.id });', 'Everything is in order: save it.'],
            ['  updateTag(\'notes\');', 'Throw away the stored list.'],
            ['  return { error: \'\', text: \'\' };', 'No error, and an empty field for the next note.'],
            ['}', '']
          ] } },
          'With `throw` the user would see only a general text in production. Next.js hides the message on purpose, because it could contain secrets.',
          { think: { q: 'Why do we return `text` as well?', a: 'React empties the form after the action. With `defaultValue={state.text}` the typed text comes back.' } }
        ]
      },
      {
        title: 'Afterwards: refresh and move on',
        body: [
          { table: { title: 'The three tools', head: ['Function', 'Effect'], rows: [['`updateTag(\'notes\')`', 'throw away the stored data at once. The user sees their change immediately'], ['`revalidateTag(\'notes\', \'max\')`', 'outdated, may be shown once more. For changes that are not urgent'], ['`redirect(\'/notes\')`', 'go to another page']] } },
          'A trap: `redirect` works by **throwing** an error of its own. If you put it into `try`, your `catch` catches it, and the user sees an error although everything worked.',
          { code: { label: 'redirect outside of try', lang: 'js', src: "let id;\ntry {\n  id = await db.notes.create(note);\n} catch {\n  return { error: 'Not saved. Please try again.', text };\n}\nredirect('/notes/' + id);       // outside!" } },
          { word: ['Idempotent', 'And the double click? Two requests, two notes. `disabled` helps, but does not guarantee anything. Send a unique key with the form and store it as unique in the database. Then the second request creates nothing.'] },
          { demo: 0 },
          { think: { q: 'Is deleting idempotent?', a: 'Yes: after the first time it is gone, and after the second time it is still gone. Creating is not.' } }
        ]
      },
      {
        title: 'Work that nobody should wait for: after()',
        body: [
          'After the order is saved, you also want to send a mail and write a line into the statistics. The mail takes 800 ms. Should the user look at "Sending…" for this time? No. But if you simply leave out the `await`, something bad can happen.',
          'On many platforms the server is **paused** as soon as the answer has been sent. Your unfinished mail is then paused as well, and perhaps never goes out. It works on your computer and fails now and then in production.',
          { word: ['after()', 'You hand over a function. Next.js sends the answer first, and keeps the server awake until the function is finished.'] },
          { lines: { title: 'In an action', lang: 'js', rows: [
            ["import { after } from 'next/server';", 'Built into Next.js since version 15.1.'],
            ['export async function order(formData) {', 'The Server Action.'],
            ['  const user = await getUser();', 'Who is it?'],
            ['  const id = await saveOrder(user, formData);', 'The user **must** wait for this.'],
            ['  after(async () => {', 'The user need not wait for this.'],
            ['    await sendMail(user.email, id);', 'Runs when the answer has gone out.'],
            ['  });', 'The end of the later part.'],
            ["  redirect('/orders/' + id);", 'Works in spite of it. `after` also runs after a redirect.'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'after', title: 'Try it: who waits for what?', task: 'Put the mail before the answer. How long does the user wait then?', js: "const pause = ms => new Promise(done => setTimeout(done, ms));\nconst start = performance.now();\nconst log = text => console.log(String(Math.round((performance.now() - start) / 10) * 10).padStart(4), 'ms', text);\n\nconst later = [];\nconst after = work => later.push(work);\n\nasync function order() {\n  await pause(30);\n  log('order saved');\n  after(async () => { await pause(80); log('mail sent'); });\n  return 'done';\n}\norder().then(async answer => {\n  log('answer reaches the user: ' + answer);\n  for (const work of later) await work();\n});" } },
          '`after` is no guarantee. If the mail service is down, nobody tries again. For everything that must not get lost, store a task in the database first and let a **queue** work it off, with retries.',
          { table: { title: 'Which tool?', head: ['Work', 'Tool'], rows: [
            ['statistics, writing a log, clearing up', '`after()`'],
            ['mail with an invoice, payment, export', 'a queue'],
            ['the user needs the result now', '`await`']
          ] } },
          { think: { q: 'The mail in `after()` fails. What does the user see?', a: 'The normal success page, because the answer has long been sent. So write the error into your log, and give them a button "Send again".' } }
        ]
      },
      {
        title: 'Route Handlers for all the others',
        body: [
          { word: ['Route Handler', 'A file `app/api/notes/route.js`. It exports one function per method, and works with the `Request` and `Response` of the web.'] },
          { code: { label: 'app/api/notes/route.js', lang: 'js', src: "export async function GET(request) {\n  const user = await getUser(request);\n  if (!user) return Response.json({ error: 'Not logged in' }, { status: 401 });\n  return Response.json(await db.notes.findMany({ userId: user.id }));\n}\n\nexport async function POST(request) {\n  const user = await getUser(request);\n  if (!user) return Response.json({ error: 'Not logged in' }, { status: 401 });\n  const result = await createNote(user, await request.json());\n  return Response.json(result, { status: result.error ? 400 : 201 });\n}" } },
          { lines: { title: 'The most important status codes', lang: 'text', rows: [
            ['201', 'created'],
            ['400', 'the input is wrong'],
            ['401', 'not logged in'],
            ['403', 'logged in, but not allowed'],
            ['404', 'does not exist']
          ] } },
          'Write the real work into **one** function, here `createNote(user, input)`. The action and the handler both call it. So the rules exist only once.',
          { think: { q: 'Would you call your own Route Handler with `fetch` from a server component?', a: 'No. You are already on the server. Call the function directly and save the detour.' } }
        ]
      },
      {
        title: 'A webhook: is it really them?',
        body: [
          { word: ['Webhook', 'The payment service calls your address: "Order 7 was paid." But anybody could claim this.'] },
          { word: ['Signature', 'So the service calculates a value out of the message and a **common secret**, and sends it along. You calculate the same. If they are equal, the message is genuine.'] },
          { play: { id: 'sign', title: 'Try it: check a signature', wait: 100, js: "// a toy calculation, only to show the idea\nfunction sign(text, secret) {\n  let sum = 7;\n  for (const char of text + secret) sum = (sum * 31 + char.charCodeAt(0)) % 1000003;\n  return sum;\n}\n\nconst secret = 'our-common-secret';\nconst body = '{\"order\":7,\"paid\":true}';\nconst signature = sign(body, secret);        // the service sends this along\n\nconsole.log('genuine?', sign(body, secret) === signature);\nconsole.log('changed?', sign('{\"order\":8,\"paid\":true}', secret) === signature);\nconsole.log('with a space?', sign('{\"order\": 7,\"paid\":true}', secret) === signature);", task: 'The third message has the same content. Why is it refused all the same?' } },
          'In real code, never invent your own calculation. Node has the right one:',
          { lines: { title: 'app/api/payments/route.js', lang: 'js', rows: [
            ['import { createHmac, timingSafeEqual } from \'node:crypto\';', 'Two functions for signatures from Node.'],
            ['export async function POST(request) {', 'The payment service calls this address.'],
            ['  const body = await request.text();', 'Read the text exactly as it was sent. The signature was calculated from it.'],
            ['  const sent = Buffer.from(request.headers.get(\'x-signature\') ?? \'\', \'hex\');', 'The signature that came along. It is written in hexadecimal, so turn it into bytes.'],
            ['  const own = createHmac(\'sha256\', process.env.PAY_SECRET).update(body).digest();', 'Calculate the signature ourselves, from the same text and the shared secret.'],
            ['  if (sent.length !== own.length || !timingSafeEqual(sent, own)) {', '`timingSafeEqual` always takes the same time, so nobody can guess the signature step by step. It needs equal lengths, so check this first.'],
            ['    return new Response(\'Wrong signature\', { status: 401 });', 'Not genuine: refuse.'],
            ['  }', ''],
            ['  await saveOnce(JSON.parse(body));', 'Only now turn the text into an object and save it. A message that arrives twice is saved once.'],
            ['  return new Response(\'ok\');', 'A quick "ok". Without it, the service would send the message again.'],
            ['}', '']
          ] } },
          { ordered: ['Read the body with `await request.text()`, **not** with `json()`. Every character counts.', 'Compare with `timingSafeEqual`, not with `===`.', 'Check the time in the message, so that nobody sends an old one again.', 'Store the id of the message. If it arrives twice, answer 200 and do nothing.'] },
          { demo: 1 },
          { think: { q: 'Why do you answer 200 if the message arrives a second time?', a: 'With an error the service would send it again and again. You have already dealt with it, so everything is fine.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Are Server Actions protected against CSRF?', body: [
        'Largely. Next.js accepts only POST and compares the `Origin` header with the host. Together with `SameSite` cookies this is a good protection. For Route Handlers you must take care of it yourself.'
      ] },
      { title: 'bind and hidden fields', body: [
        '`deleteNote.bind(null, id)` passes a value along. It stands readable in the HTML and can be changed. That is fine for an id, as long as you check on the server.'
      ] },
      { title: 'Not for loading', body: [
        'Server Actions run one after the other and are always POST. So they are not suitable for reading data. For this take server components, or a Route Handler with GET.'
      ] },
      { title: 'Work that takes long', body: [
        'A webhook should answer within seconds. So store the task, answer 200, and do the work afterwards with a queue.'
      ] }
    ],
    walk: [
      'Form and action together. The rules stand in a function of their own that both doors can use:',
      { code: { label: 'lib/notes.js', lang: 'js', src: "import 'server-only';\n\nexport async function createNote(user, input) {\n  const text = String(input?.text ?? '').trim();\n  if (text === '') return { error: 'Please write something.', text };\n  if (text.length > 200) return { error: 'At most 200 characters.', text };\n\n  await db.notes.upsert({ key: input.key, text, userId: user.id });\n  return { error: '', text: '' };\n}", notes: ['**`upsert` with `key`:** if the same key comes twice, only one note is created.'] } },
      { code: { label: 'app/notes/actions.js', lang: 'js', src: "'use server';\n\nexport async function addNote(previous, formData) {\n  const user = await getUser();\n  if (!user) return { error: 'Please log in.', text: '' };\n  const result = await createNote(user, Object.fromEntries(formData));\n  if (!result.error) updateTag('notes');\n  return result;\n}" } },
      { code: { label: 'NoteForm.jsx', lang: 'jsx', src: "function NoteForm({ addNote }) {\n  const [state, action, isPending] = useActionState(addNote, { error: '', text: '' });\n  const id = useId();\n\n  return (\n    <form action={action}>\n      <label>\n        Note\n        <input\n          name=\"text\"\n          defaultValue={state.text}\n          aria-invalid={state.error !== ''}\n          aria-describedby={id}\n        />\n      </label>\n      <p id={id} role=\"alert\">{state.error}</p>\n      <button disabled={isPending}>{isPending ? 'Saving…' : 'Add'}</button>\n    </form>\n  );\n}", notes: ['**`role="alert"`** stands there from the beginning, empty. When a text appears, a screen reader reads it out.'] } }
    ],
    mistakes: [
      { wrong: 'Only logged-in people see the form, so the action is safe.', right: 'It is a public address. Check inside it.' },
      { wrong: 'The user id comes from a hidden field.', right: 'Everybody can change it. Take it from the session.' },
      { wrong: 'Throwing "Text too long".', right: 'Return it. In production, thrown messages are hidden.' },
      { wrong: '`redirect()` inside `try`.', right: 'It works by throwing. Put it after the block.' },
      { wrong: 'Checking the signature after `request.json()`.', right: 'Every character counts. Read `request.text()`.' },
      { wrong: 'Leaving out `await` so that the user need not wait for the mail.', right: 'The server may be paused after the answer. Use `after()`, or a queue for important things.' }
    ],
    say: [
      'A Server Action is a POST to the address of the page with the id of a function. So I treat it as a public address, and ask three things: who is it, is the input valid, and may they do it.',
      'I return expected errors together with the typed text, and throw only unexpected ones. After the change I call updateTag, and redirect outside of try.',
      'Route Handlers are for everybody else: phone app, webhook, download. For a webhook I check the signature over the raw text, and store the id, so that a repetition does no harm. Both doors call the same function.'
    ],
    follow: [
      ['Would you check the form in the browser too?', 'Yes, for quick hints. But the check on the server is the one that counts.'],
      ['How do you test an action?', 'The rules in `createNote` as a normal function with examples. And the whole form once in a real browser.'],
      ['Why not only Route Handlers and `fetch`?', 'Possible. With actions you save the address, the request, and the form works without JavaScript.'],
      ['How do you limit too many attempts?', 'Count per user or IP address in a fast store, and answer with 429 or an error message.'],
      ['What is `after()` for?', 'For work after the answer, such as logs or statistics. The server stays awake for it. For things that must not get lost I take a queue with retries.']
    ],
    quiz: [
      ['What is a Server Action in the network?', 'A POST request to the address of the page.'],
      ['Which three questions does every action ask?', 'Who? What? May they?'],
      ['Where does the user id come from?', 'From the session.'],
      ['What does `updateTag` do?', 'It throws away the stored data of this name, so that the change is visible at once.'],
      ['Who needs a Route Handler?', 'Phone apps, webhooks, downloads.'],
      ['Why `request.text()` with a signature?', 'Because the raw text is signed, character by character.'],
      ['Does `after()` still run if the action ends with `redirect`?', 'Yes.']
    ],
    takeaways: [
      'An action is a public address.',
      'Who, what, may they: every time.',
      'Return expected errors, together with the text.',
      '`redirect` outside of `try`.',
      'Route Handlers for all callers that are not your page.'
    ],
    figures: [
      {
        id: 'doors', viewBox: '0 0 360 210', title: 'Two doors, one function',
        desc: 'Your page uses the Server Action. Phone app and payment service use the Route Handler. Both call createNote, which writes to the database.',
        caption: 'The rules stand only once, behind both doors.',
        svg: `${B(6, 14, 92, 44, 'f-grey', 'your page')}${B(6, 88, 92, 44, 'f-grey', 'phone app')}${B(6, 144, 92, 44, 'f-grey', 'webhook')}${A('M98 36 H120')}${A('M98 110 H120')}${A('M98 166 L122 138')}${B(124, 14, 86, 44, 'f-yellow', 'Action')}${B(124, 92, 86, 44, 'f-yellow', 'route.js')}${A('M210 36 L244 64')}${A('M210 114 L244 90')}${B(248, 54, 106, 46, 'f-green', 'createNote', 'the rules')}${A('M301 100 V126')}${B(248, 130, 106, 44, 'f-blue', 'database')}`
      }
    ],
    steppers: [
      {
        id: 'three', viewBox: '0 0 360 170', title: 'The three questions',
        desc: 'Who is it: session. What: valid input. May they: own note. Only then write.',
        svg: frames([
          ['A request arrives. Question 1: who is it? Look at the session.', `${B(8, 20, 100, 48, 'f-yellow', '1 who?', 'session')}${B(130, 20, 100, 48, 'f-grey', '2 what?')}${B(252, 20, 100, 48, 'f-grey', '3 allowed?')}${T(8, 112, 'No session: "Please log in."', 'd-text')}`],
          ['Question 2: what do they want? Is the input what we expect?', `${B(8, 20, 100, 48, 'f-green', '1 who?', 'Asha')}${A('M108 44 H126')}${B(130, 20, 100, 48, 'f-yellow', '2 what?', 'id is a number?')}${B(252, 20, 100, 48, 'f-grey', '3 allowed?')}${T(8, 112, 'Not valid: a message at the field.', 'd-text')}`],
          ['Question 3: may Asha do this with this note? Does it belong to her?', `${B(8, 20, 100, 48, 'f-green', '1 who?', 'Asha')}${A('M108 44 H126')}${B(130, 20, 100, 48, 'f-green', '2 what?', 'note 7')}${A('M230 44 H248')}${B(252, 20, 100, 48, 'f-yellow', '3 allowed?', 'her note?')}${T(8, 112, 'Not hers: "Not found."', 'd-text')}`],
          ['Three times yes. Only now write to the database.', `${B(8, 20, 100, 48, 'f-green', '1 who?', 'Asha')}${A('M108 44 H126')}${B(130, 20, 100, 48, 'f-green', '2 what?', 'note 7')}${A('M230 44 H248')}${B(252, 20, 100, 48, 'f-green', '3 allowed?', 'yes')}${A('M302 68 V96')}${B(230, 100, 122, 48, 'f-blue', 'database', 'write')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'The double click',
        intro: 'Press "Add" twice quickly. The key belongs to the opened form.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="ik-c"> Send a unique key along</label><button type="button" class="ik-b">Add</button><button type="button" class="ik-x">Open a new form</button></div><div class="demo-stage"><p>Notes in the database: <b class="ik-n">0</b></p></div><p class="demo-readout ik-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let n = 0, key = 1; const seen = new Set();
          $('.ik-b').addEventListener('click', () => { if ($('.ik-c').checked && seen.has(key)) { G.put($('.ik-r'), 'Key ' + key + ' is already known. No second note, answer: everything fine.'); return; } if ($('.ik-c').checked) seen.add(key); $('.ik-n').textContent = ++n; G.put($('.ik-r'), 'A note was created' + ($('.ik-c').checked ? ' with key ' + key + '.' : '. The server cannot recognise a repetition.')); });
          $('.ik-x').addEventListener('click', () => { key++; G.put($('.ik-r'), 'A new form with key ' + key + '.'); });
          G.put($('.ik-r'), 'First try it without the key.');
        },
        read: 'With the key, adding is idempotent: twice has the same effect as once.'
      },
      {
        title: 'Action or Route Handler?',
        intro: 'Who is calling?',
        markup: `<div class="demo-stage"><b class="ar-q"></b></div><div class="demo-controls"><button type="button" data-a="a">Server Action</button><button type="button" data-a="r">Route Handler</button><button type="button" data-a="n">Neither</button><button type="button" class="ar-n">Next</button></div><p class="demo-readout ar-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          const Q = [['A "Delete" button on your own page', 'a', 'Your page, a change.'], ['The payment service reports a payment', 'r', 'It needs a fixed address and status codes.'], ['Show the list of notes on a page', 'n', 'Read it directly in the server component.'], ['The Android app should load notes', 'r', 'It does not know your React components.'], ['Download an invoice as a PDF', 'r', 'It returns a file, not a page.']]; let at = 0;
          function draw() { G.put($('.ar-q'), Q[at][0]); G.put($('.ar-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.ar-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'No. ') + Q[at][2]));
          $('.ar-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Your own page and a change: action. Everybody else: handler.'
      }
    ],
    prereqs: [['nextjs-from-zero', 'pages and layouts'], ['react19-forms-actions', '`useActionState` and the emptied form'], ['server-vs-client-components', 'what runs on the server']],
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
      ['Node.js: crypto.timingSafeEqual', 'https://nodejs.org/api/crypto.html#cryptotimingsafeequala-b'],
      ['Next.js Docs: after', 'https://nextjs.org/docs/app/api-reference/functions/after']
    ],
    portal: {
      good: ['A Server Action is a public POST address: check session, input and permission inside it, return expected errors with the typed text, then `updateTag` and `redirect` outside of `try`.', 'Route Handlers are for phone apps, webhooks, files and streams. Sign the raw body with the time, compare in constant time, store by id.'],
      code: { lang: 'js', tags: ['nextjs', 'server-actions', 'forms'], src: "'use server';\nexport async function deleteNote(formData) {\n  const user = await getUser();                  // who?\n  const id = Number(formData.get('id'));         // what?\n  if (!user || !Number.isInteger(id)) return;\n  // may they? the owner is part of the query\n  await db.notes.deleteMany({ id, userId: user.id });\n  updateTag('notes');\n}" }
    }
  });
})();
