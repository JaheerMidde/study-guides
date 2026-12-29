(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('analytics-client-batching-beacon', {
    schema: 3,
    id: 'analytics-client-batching-beacon',
    track: 'design',
    order: 20,
    level: 'Medium',
    title: 'Design a lightweight analytics client: batching, delivery on page exit, consent',
    concepts: ['architecture', 'performance', 'privacy', 'reliability'],
    verified: '2026-12-29',
    goal: 'After this guide you can design a small script that notes what people do on a page, without slowing it down, losing the end, or writing down too much.',
    ask: ['The page calls **`track(\'step\', { number: 3 })`**. What happens then, and when does something go over the network?', 'Someone closes the tab right after the **last step**. How does this note still arrive?', 'What do you do **before** the person has agreed, and after a no?', 'The answer of the server is lost, or the network is gone. What happens to the notes?'],
    plain: 'You want to know at which step people leave a form. The most interesting moment is when they close the page. How do you measure exactly this?',
    start: {
      know: 'You know `fetch`, arrays and `setTimeout`.',
      need: 'The first idea is one `fetch` for each click. That gives forty requests, and the last one is lost. We collect instead, and choose the right moment for sending.'
    },
    words: [
      ['Event', 'One note: a name, some details, a time.'], ['Batch', 'Several notes in one request.'], ['Allow list', 'A list of what may be written down. Everything else is thrown away.'], ['sendBeacon', 'Hands data to the browser, which sends it even after the page is closed.'], ['visibilitychange', 'The event when the page is hidden.'], ['Consent', 'The person has agreed.'], ['At least once', 'It arrives, but perhaps twice.'], ['Personal data', 'Everything that points to a person: name, address, email.'], ['Sampling', 'Measure only a part, for example 10 percent.']
    ],
    big: [
      { figure: 'bag' },
      { ordered: ['Decide what may be noted.', 'Collect in a list.', 'Send after 20 notes or 10 seconds.', 'Hand over the rest when the page is hidden.', 'Keep it until the server has confirmed.', 'And only after consent.'] }
    ],
    lesson: [
      {
        title: 'First the question, then the data',
        body: [
          'Do not collect "everything, just in case". Start with a question: **At which step do people give up?** For this you need one event with one number.',
          { word: ['Event', 'So a note is small: `{ name: \'step\', props: { number: 3 } }`.'] },
          { word: ['Allow list', 'Which events and details exist is written in one place. Everything else is not sent:'] },
          { play: { id: 'allow', title: 'Try it: the allow list', js: "const EVENTS = {\n  step: { number: 'number' },\n  search: { results: 'number' },\n};\n\nfunction clean(name, props) {\n  const allowed = EVENTS[name];\n  if (!allowed) return null;\n  const result = {};\n  for (const [key, type] of Object.entries(allowed)) {\n    if (typeof props[key] === type) result[key] = props[key];\n  }\n  return { name, props: result };\n}\n\nconsole.log(clean('step', { number: 3 }));\nconsole.log(clean('step', { number: 3, email: 'asha@example.com' }));\nconsole.log(clean('mouse moved', { x: 5 }));", task: 'Someone wants to know the search text. What could be in there?' } },
          { word: ['Personal data', 'The email address simply does not get through. This is safer than searching for addresses afterwards and deleting them.'] },
          { think: { q: 'Why is a list of what is **allowed** better than one of what is **forbidden**?', a: 'With a forbidden list, anything you did not think of gets through. With an allowed list nothing does.' } }
        ]
      },
      {
        title: 'Collect and send together',
        body: [
          { word: ['Batch', 'Forty requests disturb the page. So put notes into a list and send several at once: after **20 notes** or **10 seconds**.'] },
          { demo: 0 },
          { lines: { title: 'collect', lang: 'js', rows: [
            ['let notes = [], timer = null;', 'The notes that are waiting, and the timer that will send them.'],
            ['function track(name, props = {}) {', 'The page calls this for every event. `props` are the details, and `{}` is used if there are none.'],
            ['  const note = clean(name, props);', '`clean` checks the note and removes what must not be sent.'],
            ['  if (!note) return;', '`clean` gave nothing back, so this event is not allowed. Stop here.'],
            ['  notes.push({ id: crypto.randomUUID(), ...note, at: performance.now() });', 'Put the note into the list, with a random id and the time. The server uses the id to recognise duplicates.'],
            ['  if (notes.length >= 20) flush();', '20 notes are enough for a package: send at once.'],
            ['  else timer ??= setTimeout(flush, 10_000);', 'Otherwise wait ten seconds at most. `10_000` is the same number as `10000`, only easier to read.'],
            ['}', '']
          ] } },
          '`timer ??=` means: only start a timer if none is running yet. So the 10 seconds count from the **first** note.',
          { think: { q: 'Is a debounce suitable here, so that it is sent only after a pause?', a: 'No. With someone who clicks constantly there would never be a pause.' } }
        ]
      },
      {
        title: 'From the notes to an answer',
        body: [
          'You wanted to know: at which step do people give up? What becomes of the single notes? On the server they lie as a long list. The evaluation is called a **funnel**: many come in at the top, few come out at the bottom.',
          { play: { id: 'funnel', title: 'Try it: where do they leave?', task: 'Let c also do "address". Which step is the worst then?', js: "const notes = [\n  { visit: 'a', name: 'cart' }, { visit: 'a', name: 'address' }, { visit: 'a', name: 'pay' }, { visit: 'a', name: 'done' },\n  { visit: 'b', name: 'cart' }, { visit: 'b', name: 'address' }, { visit: 'b', name: 'pay' },\n  { visit: 'c', name: 'cart' }, { visit: 'd', name: 'cart' }, { visit: 'd', name: 'address' }, { visit: 'd', name: 'address' },\n];\nconst steps = ['cart', 'address', 'pay', 'done'];\nlet last = null;\nfor (const step of steps) {\n  const visits = new Set(notes.filter(n => n.name === step).map(n => n.visit)).size;   // count visits, not notes\n  console.log(step.padEnd(8), '#'.repeat(visits * 4).padEnd(18), visits, last ? `(${Math.round(visits / last * 100)} % go on)` : '');\n  last = visits;\n}" } },
          'Two details that are decisive here. One counts **visits** and not notes: `d` was on the address page twice. And each note needs the same number for the visit, otherwise they cannot be put together.',
          'Where does this number come from? A random id that exists only for this visit, in `sessionStorage`. It says nothing about the person. An id that stays for months would recognise people again. For that you need their consent.',
          { table: { title: 'What do you learn from it?', head: ['Picture', 'Possible reason', 'Look at it'], rows: [
            ['many leave at "address"', 'too many fields, an error message that nobody understands', 'which error message comes most often there?'],
            ['many leave at "pay", only on phones', 'a button is under the keyboard', 'try it out on a phone'],
            ['nobody comes to "done"', 'the note for it is missing!', 'first check your own measurement']
          ] } },
          'The last line is more frequent than you think. If a number looks unbelievable, first suspect the measurement and then the people.',
          { think: { q: 'The step "address" loses 40 percent. Do you rebuild it at once?', a: 'First ask why. The number only says **where**. Look at the error messages, watch five people doing it, and then change one thing.' } }
        ]
      },
      {
        title: 'The end of the visit',
        body: [
          'The most important note is often the last one. If the page is closed, a normal `fetch` is usually cancelled.',
          { word: ['sendBeacon', '`navigator.sendBeacon(url, data)` hands the data to the browser. It sends them even if the page is already gone. There is no answer for you.'] },
          { word: ['visibilitychange', 'And when? When the page is **hidden**. On phones this is often the last sign of life: people switch to another app, and the page never comes back.'] },
          { stepper: 'end' },
          { code: { label: 'the last chance', lang: 'js', src: "document.addEventListener('visibilitychange', () => {\n  if (document.visibilityState !== 'hidden' || notes.length === 0) return;\n  const accepted = navigator.sendBeacon('/notes', pack(notes));\n  if (accepted) notes = [];           // false: too large, about 64 KB at most\n});" } },
          { table: { title: 'Which event?', head: ['Event', 'Suitable?'], rows: [['`visibilitychange`', 'yes'], ['`pagehide`', 'as an addition'], ['`unload`, `beforeunload`', 'no: often missing on phones, and `unload` slows down the Back button']] } },
          { think: { q: 'The person comes back to the tab. Is that a problem?', a: 'No. The list is empty, and simply fills again.' } }
        ]
      },
      {
        title: 'When something goes wrong',
        body: [
          { word: ['At least once', 'Delete notes only when the server has confirmed them. If the answer is lost, you send them again. Then they arrive **twice**, but never not at all.'] },
          'So that nothing is counted twice, each note has an `id`. The server ignores those that it already knows.',
          { play: { id: 'once', title: 'Try it: twice sent, once counted', js: "const known = new Set();\nlet counted = 0, attempt = 0;\n\nasync function server(list) {\n  for (const note of list) if (!known.has(note.id)) { known.add(note.id); counted++; }\n  if (++attempt === 1) throw new Error('answer lost');\n}\n\nlet notes = [{ id: 'a' }, { id: 'b' }];\n\nasync function flush() {\n  const list = notes;\n  try {\n    await server(list);\n    notes = notes.filter(note => !list.includes(note));   // only the confirmed ones\n    console.log('confirmed, left:', notes.length);\n  } catch (error) {\n    console.log(error.message, '- kept:', notes.length);\n  }\n}\n\nasync function main() {\n  await flush();\n  notes.push({ id: 'c' });\n  await flush();\n  console.log('counted:', counted);\n}\nmain();", task: 'What would `counted` be without the `known` set?' } },
          'Without a network the list would grow and grow. So keep at most 300, throw away the oldest, and count how many were lost.',
          { think: { q: 'What may a mistake in `track` never do?', a: 'Break the page. So everything is inside `try`, and an error is swallowed. Nobody may fail to order because of a statistic.' } }
        ]
      },
      {
        title: 'Ask first',
        body: [
          { word: ['Consent', 'Before a yes, nothing leaves the device. After a no, the list is emptied and nothing more is collected.'] },
          { demo: 1 },
          { table: { title: 'Three states', head: ['State', 'What happens with `track`'], rows: [['not asked yet', 'collect in memory, but send nothing'], ['yes', 'send'], ['no', 'throw everything away']] } },
          'Which rules apply exactly depends on the country. A legal department decides that, not we. But the technology must be able to do all three.',
          { think: { q: 'May you collect in memory before the yes?', a: 'Often yes, as long as nothing is stored on the device or sent. If in doubt, the strict version: collect nothing at all.' } }
        ]
      },
      {
        title: 'Be a quiet guest',
        body: [
          { list: ['Load the script late, with `async`, so that it does not hold up the page.', 'Keep it small: a few KB.', 'Send with low priority: `fetch(url, { priority: \'low\' })`.', 'Nothing heavy in a click: only put it into the list.'] },
          { word: ['Sampling', 'With very many visitors, 10 percent of them are enough. Decide per **visit**, not per note, otherwise there are holes in every story.'] },
          'And one thing about the numbers: ad blockers and people who say no make holes. So this is suitable for "at which step do people leave", but not for accounts. Money is counted on the server.',
          { think: { q: 'The clock of a phone is wrong by two hours. What do you do?', a: 'Do not send the time, but the **age**: "17 seconds ago". The server subtracts it from its own clock.' } }
        ]
      }
    ],
    deeper: [
      { title: 'keepalive', body: [
        '`fetch(url, { keepalive: true })` also survives the closing of the page and is more flexible than `sendBeacon`, for example with headers of its own. The limit of 64 KB applies here too.'
      ] },
      { title: 'Pages in an app without reloading', body: [
        'In a single-page app there is no new page view. So note one with every change of the route, and only when the new page is really shown.'
      ] },
      { title: 'Finding lost notes', body: [
        'Number the notes of a visit: 1, 2, 3, 5. The server then sees that number 4 is missing, and can say how reliable the figures are.'
      ] },
      { title: 'Scripts from outside', body: [
        'Every script from another company can read everything on the page and slows it down. An own small client that passes data on from the server gives you control.'
      ] }
    ],
    walk: [
      'The complete client. The network, the timer and the clock are handed in, so it can be tested without a browser:',
      { play: { id: 'client', title: 'createTracker', wait: 200, js: "function createTracker({ events, send, beacon, now, newId, max = 20, pause = 10_000, limit = 300 }) {\n  let notes = [], timer = null, consent = 'unknown', sending = false;\n\n  const pack = list => JSON.stringify(list.map(({ at, ...note }) => ({ ...note, age: now() - at })));\n\n  function track(name, props = {}) {\n    try {\n      const allowed = events[name];\n      if (!allowed || consent === 'no') return;\n      const clean = Object.fromEntries(Object.keys(allowed)\n        .filter(key => typeof props[key] === allowed[key])\n        .map(key => [key, props[key]]));\n      notes = [...notes, { id: newId(), name, props: clean, at: now() }].slice(-limit);\n      plan();\n    } catch { /* never disturb the page */ }\n  }\n\n  function plan() {\n    if (consent !== 'yes' || notes.length === 0) return;\n    if (notes.length >= max) return flush();\n    timer ??= setTimeout(flush, pause);\n  }\n\n  async function flush() {\n    clearTimeout(timer); timer = null;\n    if (sending || consent !== 'yes' || notes.length === 0) return;\n    sending = true;\n    const list = notes;\n    try {\n      await send(pack(list));\n      notes = notes.filter(note => !list.includes(note));\n    } catch { /* they stay in the list */ }\n    sending = false;\n    if (notes.length > 0) timer ??= setTimeout(flush, pause);\n  }\n\n  return {\n    track, flush,\n    hidden() { if (consent === 'yes' && notes.length > 0 && beacon(pack(notes))) notes = []; },\n    setConsent(answer) { consent = answer; if (answer === 'no') notes = []; else plan(); },\n    get waiting() { return notes.length; },\n  };\n}\n\nlet time = 0, number = 0;\nconst t = createTracker({\n  events: { step: { number: 'number' } },\n  send: async text => console.log('sent:   ', text),\n  beacon: text => { console.log('handed over:', text); return true; },\n  now: () => time, newId: () => 'n' + ++number, max: 2, pause: 50,\n});\n\nasync function main() {\n  t.track('step', { number: 1, email: 'asha@example.com' });\n  console.log('before the yes, waiting:', t.waiting);\n  time = 500;\n  t.track('step', { number: 2 });\n  t.setConsent('yes');                       // two notes: goes out at once\n  await null; await null; await null;\n  t.track('step', { number: 3 });\n  t.hidden();                                // the page is closed\n  console.log('waiting:', t.waiting);\n}\nmain();", task: 'Say `setConsent(\'no\')` instead of `\'yes\'`. What do you see now?' } },
      { lines: { title: 'The decisions', lang: 'js', rows: [
        ['consent !== \'yes\'', 'Without a yes nothing leaves the device.'],
        ['.slice(-limit)', 'The list never grows without end.'],
        ['notes.filter(…)', 'Only what was confirmed is removed.'],
        ['age: now() - at', 'The age, not the clock of the visitor.']
      ] } },
      'In the browser, `send` is a `fetch` that throws an error if `response.ok` is false, `beacon` is `sendBeacon`, and `hidden` is called at `visibilitychange`.'
    ],
    mistakes: [
      { wrong: 'One `fetch` per event.', right: 'Collect: 20 notes or 10 seconds.' },
      { wrong: 'Sending the rest in `unload`.', right: 'In `visibilitychange`, with `sendBeacon`.' },
      { wrong: 'Ignoring the answer of `sendBeacon`.', right: '`false` means: not accepted. Then keep the notes or divide them.' },
      { wrong: 'Collecting everything and cleaning up afterwards.', right: 'An allow list. The rest is never sent.' },
      { wrong: 'Counting sales with it.', right: 'Ad blockers make holes. Money is counted on the server.' }
    ],
    say: [
      'First I ask which decision needs a number. All events and their details are listed in an allow list, everything else is thrown away.',
      'track only puts a note into a list. After 20 notes or 10 seconds the list is sent, and a note stays until the server has confirmed it. An id prevents counting twice.',
      'The last notes are the most important. When the page is hidden, I hand over the rest with sendBeacon. Before a yes nothing is sent, after a no everything is deleted, and a mistake never disturbs the page.'
    ],
    follow: [
      ['Would you use a finished product?', 'Mostly yes. But the same questions apply to it: size, consent, what is written down, and what happens at the end.'],
      ['How do you test the end of a visit?', 'The logic with a pretend beacon. And one test in a real browser that closes the page and looks at what the server received.'],
      ['Can people see what is noted about them?', 'They should. A page "What we count" can be created directly from the allow list, so it is never out of date.'],
      ['Does this belong in a web worker?', 'Hardly. Putting a note in a list costs nothing. A worker makes the end of the visit more complicated.'],
      ['How do you find out at which step people give up?', 'A funnel: for each step I count the visits that reached it, not the notes. The random id of the visit lives only as long as the tab.']
    ],
    quiz: [
      ['When is the list sent?', 'After 20 notes, after 10 seconds, or when the page is hidden.'],
      ['What can `sendBeacon` do that a normal `fetch` cannot?', 'It also arrives when the page is closed.'],
      ['Which event do you use for the end?', '`visibilitychange`'],
      ['Why does each note have an id?', 'So that the server does not count doubles.'],
      ['What happens after a no?', 'The list is emptied and nothing is collected.'],
      ['Why the age instead of the time?', 'The visitor\'s clock may be wrong.'],
      ['Why count visits and not notes?', 'One visit can cause the same note several times, for example by going back and forth.']
    ],
    takeaways: [
      'First the question, then the data.',
      'Collect, then send together.',
      'The end with `sendBeacon`.',
      'Confirmed, then deleted.',
      'Nothing without a yes.'
    ],
    figures: [
      {
        id: 'bag', viewBox: '0 0 360 180', title: 'The way of a note',
        desc: 'track checks the allow list, puts the note into the list. From there it goes to the server by fetch, or by sendBeacon at the end.',
        caption: 'Between the click and the network there is a list.',
        svg: `${B(8, 58, 84, 50, 'f-blue', 'track()', 'allowed?')}${A('M92 83 H122')}${B(126, 48, 96, 70, 'f-yellow', 'List', 'up to 300')}${A('M222 66 L254 44')}${B(258, 10, 94, 50, 'f-green', 'fetch', '20 or 10 s')}${A('M222 100 L254 122')}${B(258, 106, 94, 50, 'f-green', 'beacon', 'at the end')}${T(120, 158, 'only after a yes', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'end', viewBox: '0 0 360 160', title: 'The last note',
        desc: 'The person reaches step 4. The note is in the list. The person changes the app, the page is hidden, sendBeacon hands over. The page is gone, the note arrives.',
        svg: frames([['f-blue', 'visible', '3 notes', 'f-grey', 'nothing yet', 'The person is at step 4. Three notes are waiting in the list.'], ['f-yellow', 'hidden', '3 notes', 'f-grey', 'nothing yet', 'They switch to another app. The page receives visibilitychange.'], ['f-yellow', 'hidden', 'empty', 'f-yellow', 'has 3 notes', 'sendBeacon hands the notes over to the browser. That takes no time.'], ['f-red', 'closed', '', 'f-green', 'sends them', 'The page is gone. The browser still sends the notes.']].map(([c, p, l, bc, b, t]) => [t, `${B(16, 36, 140, 60, c, 'Page: ' + p, l)}${A('M156 66 H196')}${B(200, 36, 144, 60, bc, 'Browser', b)}`]))
      }
    ],
    demos: [
      {
        title: 'Collect or send at once',
        intro: 'Press the button quickly many times. Here 5 notes or 4 seconds are the limit.',
        markup: `<div class="demo-controls"><button type="button" class="ba-t">Do something</button><button type="button" class="ba-h">Close the page</button></div><div class="demo-stage"><p>In the list: <b class="ba-l">0</b></p><p>Requests with a list: <b class="ba-a">0</b></p><p>Requests one by one: <b class="ba-b">0</b></p></div><p class="demo-readout ba-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let l = 0, a = 0, b = 0, t = null;
          function draw(x) { $('.ba-l').textContent = l; $('.ba-a').textContent = a; $('.ba-b').textContent = b; G.put($('.ba-r'), x); }
          function send(x) { clearTimeout(t); t = null; if (!l) return draw('The list is empty.'); const n = l; l = 0; a++; draw(n + ' notes sent in one request: ' + x + '.'); }
          $('.ba-t').addEventListener('click', () => { l++; b++; if (l >= 5) return send('the list was full'); t ??= setTimeout(() => send('the time was up'), 4000); draw('In the list. No network yet.'); });
          $('.ba-h').addEventListener('click', () => send('the page was hidden')); draw('Go ahead.');
        },
        read: 'Compare the two numbers of requests after twenty clicks.'
      },
      {
        title: 'Yes or no',
        intro: 'Note something, and only then answer the question.',
        markup: `<div class="demo-controls"><button type="button" class="co-t">Note a step</button><button type="button" class="co-y">Agree</button><button type="button" class="co-n">Decline</button></div><div class="demo-stage"><p>On the device: <b class="co-d">0</b></p><p>On the server: <b class="co-s">0</b></p></div><p class="demo-readout co-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let c = '?', d = 0, s = 0;
          function draw(t) { $('.co-d').textContent = d; $('.co-s').textContent = s; G.put($('.co-r'), t); }
          $('.co-t').addEventListener('click', () => { if (c === 'n') return draw('Declined: nothing is noted.'); d++; if (c === 'y') { s += d; d = 0; return draw('Agreed: it may be sent.'); } draw('Not asked yet: it stays in memory.'); });
          $('.co-y').addEventListener('click', () => { c = 'y'; s += d; const n = d; d = 0; draw('Agreed. ' + n + ' waiting notes sent.'); });
          $('.co-n').addEventListener('click', () => { c = 'n'; d = 0; draw('Declined. The list is empty, and stays so.'); }); draw('Nobody has been asked yet.');
        },
        read: 'The number on the server grows only after a yes.'
      }
    ],
    prereqs: [['frontend-observability', 'measuring errors and speed'], ['frontend-api-client', 'answers that are lost'], ['form-autosave-drafts-conflicts', 'the moment when a page is hidden']],
    related: ['frontend-observability', 'frontend-api-client', 'form-autosave-drafts-conflicts', 'client-feature-flags-no-flicker', 'performance-basics'],
    staff: [
      'Give each event an owner and one sentence that says when it is sent.',
      'Take whole visits as a sample, and send the share along.',
      'Keep raw notes for weeks and sums for years.',
      'Put your own thin `track` in front of any bought system.'
    ],
    sources: [
      ['MDN: Navigator.sendBeacon()', 'https://developer.mozilla.org/en-US/docs/Web/API/Navigator/sendBeacon'],
      ['MDN: visibilitychange event', 'https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event'],
      ['MDN: fetch() options, keepalive', 'https://developer.mozilla.org/en-US/docs/Web/API/RequestInit#keepalive'],
      ['web.dev: Back/forward cache, never use unload', 'https://web.dev/articles/bfcache'],
      ['MDN: fetchLater()', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/fetchLater'],
      ['MDN: Performance.now()', 'https://developer.mozilla.org/en-US/docs/Web/API/Performance/now']
    ],
    portal: {
      good: ['`track` = allow list + push to a list; send at 20 notes or 10 s (keep until confirmed, at most 300); on hidden hand over with `sendBeacon` (64 KB, look at its return value). Never `unload`.', 'It is the end of visits that gets lost without this. Ids for "at least once, counted once", ages instead of clock times, nothing leaves before a yes, a no empties the list, never throws, low priority.'],
      code: { lang: 'js', tags: ['architecture', 'privacy', 'reliability'], src: "const EVENTS = { step: { number: 'number' } };            // the allow list\nlet notes = [], timer = null;\n\nfunction track(name, props = {}) {\n  try {\n    const allowed = EVENTS[name];\n    if (!allowed || !hasConsent()) return;\n    const clean = Object.fromEntries(Object.keys(allowed)\n      .filter(key => typeof props[key] === allowed[key]).map(key => [key, props[key]]));\n    notes = [...notes, { id: crypto.randomUUID(), name, props: clean, at: performance.now() }].slice(-300);\n    if (notes.length >= 20) flush(); else timer ??= setTimeout(flush, 10_000);\n  } catch { /* never disturb the page */ }\n}\nconst pack = list => JSON.stringify(list.map(({ at, ...note }) => ({ ...note, age: performance.now() - at })));\n\nasync function flush() {\n  clearTimeout(timer); timer = null;\n  const list = notes;\n  const response = await fetch('/notes', { method: 'POST', body: pack(list), priority: 'low' }).catch(() => null);\n  if (response?.ok) notes = notes.filter(note => !list.includes(note));      // otherwise they stay\n}\ndocument.addEventListener('visibilitychange', () => {      // the last notes are the important ones\n  if (document.visibilityState === 'hidden' && notes.length && navigator.sendBeacon('/notes', pack(notes))) notes = [];\n});" }
    }
  });
})();
