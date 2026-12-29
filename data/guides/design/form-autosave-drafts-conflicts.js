(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('form-autosave-drafts-conflicts', {
    schema: 3,
    id: 'form-autosave-drafts-conflicts',
    track: 'design',
    order: 16,
    level: 'Medium',
    title: 'Design autosave for a long form: drafts, conflicts and lost connections',
    concepts: ['architecture', 'reliability', 'storage', 'ux'],
    verified: '2026-12-29',
    goal: 'After this guide you can design a form that saves by itself, loses nothing without a network, and does not overwrite the work of others.',
    ask: ['A form has **forty fields**. When do you save, and what do you send?', 'A save is slow, and the person **types on**. How do you prevent the old text from winning?', 'The same form is open on **two devices**. What happens?', 'The **battery** is empty in the middle of a sentence. What is left?'],
    plain: 'Nobody presses "Save" any more. Texts, tables and notes save themselves. What must you think of so that nothing gets lost?',
    start: {
      know: 'You know forms in React, debounce, and `localStorage`.',
      need: 'We go from simple to difficult: first save on the device, then on the server, then with two people at the same time. Each step solves exactly one problem.'
    },
    words: [
      ['Autosave', 'Saving without a button.'], ['Draft', 'The version that is not finished yet.'], ['Debounce', 'Wait for a pause while typing.'], ['Version', 'A number that grows with every save.'], ['Conflict', 'Two people have changed the same thing.'], ['409', 'Status code "conflict": the server refuses.'], ['Base', 'The version with which both have begun.'], ['Three-way merge', 'Compare base, mine and theirs, field by field.'], ['visibilitychange', 'The event when the page is hidden.'],
      ['ETag', 'A label for the present version of something. The server sends it along.'],
      ['If-Match', '"Only do it if the label is still this one."'],
      ['412', 'Status code: the condition was not fulfilled.']
    ],
    big: [
      { figure: 'two' },
      { table: { title: 'Two places for saving', head: ['', 'Device', 'Server'], rows: [['When?', 'at every letter', 'after a pause of 1 to 2 seconds'], ['Protects against', 'closed tab, empty battery, no network', 'a lost or changed device'], ['Speed', 'at once', 'some hundred milliseconds']] } }
    ],
    lesson: [
      {
        title: 'On the device, at every letter',
        body: [
          { word: ['Autosave', 'The first protection costs almost nothing: write every change into the storage of the browser.'] },
          { word: ['Draft', 'When the page is opened again, look whether there is a draft, and show it.'] },
          { play: { id: 'local', title: 'Try it: save and find again', js: "// a pretend localStorage\nconst storage = new Map();\n\nfunction keep(id, draft) { storage.set('form-' + id, JSON.stringify(draft)); }\nfunction find(id) { return JSON.parse(storage.get('form-' + id) ?? 'null'); }\n\nkeep(7, { fields: { title: 'My lett' }, version: 3 });\n\n// the battery is empty ... the page is opened again\nconst draft = find(7);\nconsole.log(draft);\nconsole.log('another form:', find(8));", task: 'Why is the `version` stored as well? You will need it in step 4.' } },
          'For long texts and pictures take IndexedDB, because `localStorage` is small and blocks the page while writing. And nothing secret belongs there.',
          { think: { q: 'Is the draft on the device enough?', a: 'No. If the device is lost, or if you go on writing on another one, it is of no use.' } }
        ]
      },
      {
        title: 'On the server, after a pause',
        body: [
          { word: ['Debounce', 'A request per letter would be too many. We wait until nothing has been typed for 1.5 seconds.'] },
          'But someone who writes without a pause would never be saved. So additionally: **at the latest after 10 seconds**.',
          'And send only the **changed fields**, not all forty. This saves data, and it prevents you from overwriting fields of others with old values.',
          { demo: 0 },
          { think: { q: 'Should autosave complain about an empty required field?', a: 'No. A draft may be incomplete. Check strictly only when someone presses "Send" or "Publish".' } }
        ]
      },
      {
        title: 'One save at a time',
        body: [
          'A save takes two seconds, and in the meantime the person types on. If you simply send a second request, both are on their way, and the older one can arrive last.',
          { ordered: ['Only **one** save runs at a time.', 'Whatever is typed meanwhile goes along with the next one.', 'When the answer arrives: has something been typed in the meantime? Then save again.'] },
          'How do you recognise "something is still open"? Not with a switch `dirty = false`. It would forget the letters that arrived during the request. **Compare**:',
          { play: { id: 'open', title: 'Try it: what is still open?', js: "let draft = { title: 'My letter', text: 'Dear' };        // what is in the form\nlet confirmed = { title: 'My', text: '' };              // what the server has\n\nconst open = () => Object.fromEntries(\n  Object.entries(draft).filter(([name, value]) => value !== confirmed[name]),\n);\n\nconst sent = open();\nconsole.log('sending:', sent);\n\ndraft = { ...draft, text: 'Dear Asha' };                // typed during the request\n\nconfirmed = { ...confirmed, ...sent };                  // the answer: exactly this is saved\nconsole.log('still open:', open());", task: 'What would be lost with `confirmed = { ...draft }` in the last but one line?' } },
          { think: { q: 'When may "Saved" be shown?', a: 'Only when the server has confirmed it and nothing is open. Until then: "Saving…" or "Stored on this device".' } }
        ]
      },
      {
        title: 'Two devices: the version',
        body: [
          { word: ['Version', 'Each form has a number. When saving you say: "I am based on version 3." The server compares:'] },
          { stepper: 'version' },
          { word: ['409', 'Is it still version 3? Then save, and it becomes 4. Is it already 4? Then someone was faster: the server refuses with 409 and sends the present version along.'] },
          { code: { label: 'on the server (SQL)', lang: 'sql', src: "UPDATE forms\nSET title = 'New', version = version + 1\nWHERE id = 7 AND version = 3;\n-- 0 rows changed? Then the version was no longer 3: answer 409" } },
          'Without this check, whoever saves last wins, and the work of the other one is gone without a message.',
          { think: { q: 'Why must checking and writing be one single command?', a: 'Otherwise someone else could write in between. Then both would believe they were allowed.' } }
        ]
      },
      {
        title: 'The same with HTTP: `ETag` and `If-Match`',
        body: [
          'You have put the version into the data. HTTP already has something ready for this. You know the `ETag` from caching: a label for the present state. There it saves loading. Here it protects against overwriting.',
          { word: ['ETag', 'The server sends it with every answer: `ETag: "v3"`. It changes as soon as the content changes.'] },
          { word: ['If-Match', 'When saving, the page sends the label back: "Only save if you still have this version."'] },
          { word: ['412', '"Precondition Failed". The label no longer fits, so someone else has saved in between.'] },
          { lines: { title: 'the conversation', lang: 'http', rows: [
            ['GET /api/forms/7', 'The browser asks for form 7.'],
            ['200 OK', 'The server answers: everything is fine.'],
            ['ETag: "v3"', 'The answer carries a label for this version. This is the `ETag`.'],
            ['PATCH /api/forms/7', 'The user saves. `PATCH` changes a part of the form.'],
            ['If-Match: "v3"', '"Only do this if version `v3` is still the current one."'],
            ['{ "title": "New" }', 'The change itself.'],
            ['200 OK', 'It was still `v3`, so the server has saved it.'],
            ['ETag: "v4"', 'The form has a new label now.'],
            ['PATCH /api/forms/7        <- the second device, still with the old label', 'Then the second device saves. It does not know about the change.'],
            ['If-Match: "v3"', 'It still sends the old label.'],
            ['412 Precondition Failed', 'The server refuses, because the condition does not hold any more. Nothing is overwritten.']
          ] } },
          { play: { id: 'match', title: 'Try it: a server with labels', task: 'Leave out the label in the third call. What should a careful server answer?', js: "const form = { title: 'Old', version: 3 };\nfunction patch(changes, headers = {}) {\n  const now = `\"v${form.version}\"`;\n  if (!headers['If-Match']) return { status: 428, note: 'please send If-Match' };        // no label at all\n  if (headers['If-Match'] !== now) return { status: 412, etag: now, current: { ...form } };\n  Object.assign(form, changes); form.version++;\n  return { status: 200, etag: `\"v${form.version}\"` };\n}\nconsole.log('laptop:', patch({ title: 'From the laptop' }, { 'If-Match': '\"v3\"' }));\nconsole.log('phone: ', patch({ title: 'From the phone' }, { 'If-Match': '\"v3\"' }));\nconsole.log('the form:', form);" } },
          { table: { title: '409 or 412?', head: ['', 'Own version in the data', '`ETag` with `If-Match`'], rows: [
            ['where is the version?', 'in the body: `{ "version": 3, … }`', 'in the header'],
            ['answer if it is old', '409 Conflict', '412 Precondition Failed'],
            ['advantage', 'easy to see, easy to store in the draft', 'a standard. Many tools and servers know it.']
          ] } },
          'Both do the same. In the interview, name both and choose one. If the API of the company already uses `ETag`, take that.',
          'A trap: some servers send **weak** labels, `W/"v3"`. They mean "roughly the same" and are not allowed for `If-Match`. For saving you need a strong one.',
          { think: { q: 'What is the difference between `If-None-Match` and `If-Match`?', a: '`If-None-Match` is for reading: "Send it only if it has **changed**." `If-Match` is for writing: "Save only if it has **not** changed."' } }
        ]
      },
      {
        title: 'Merge field by field',
        body: [
          { word: ['Conflict', 'Many 409 answers are no real problem: Asha has changed the title, Ravi the text. Both can stay.'] },
          { word: ['Base', 'To see this, you need three versions: the one with which both began, mine, and theirs.'] },
          { word: ['Three-way merge', 'For each field: who has changed it? Only one? Take that one. Both, differently? Only then ask.'] },
          { play: { id: 'merge', title: 'Try it: merge', js: "function merge(base, mine, theirs) {\n  const fields = {}, conflicts = [];\n  for (const name of Object.keys(base)) {\n    const iChanged = mine[name] !== base[name];\n    const theyChanged = theirs[name] !== base[name];\n    fields[name] = iChanged ? mine[name] : theirs[name];\n    if (iChanged && theyChanged && mine[name] !== theirs[name]) conflicts.push(name);\n  }\n  return { fields, conflicts };\n}\n\nconst base   = { title: 'Letter', city: 'Pune',  text: 'Hello' };\nconst mine   = { title: 'My letter', city: 'Pune',  text: 'Hello Asha' };\nconst theirs = { title: 'Letter', city: 'Delhi', text: 'Dear Asha' };\n\nconsole.log(merge(base, mine, theirs));", task: 'What happens if both have written the same text? Try it.' } },
          { demo: 1 },
          { think: { q: 'How do you ask the user about a conflict?', a: 'Directly at the field: "Ravi has written \'Dear Asha\'. Keep yours or take theirs?" Never throw anything away silently.' } }
        ]
      },
      {
        title: 'Leaving the page',
        body: [
          { word: ['visibilitychange', 'On phones there is often no "closing". The page is simply hidden, and at some point it is gone. So save at the moment it is hidden:'] },
          { code: { label: 'the last chance', lang: 'js', src: "document.addEventListener('visibilitychange', () => {\n  if (document.visibilityState === 'hidden') saveNow();\n});\n\n// so that the request survives the end of the page:\nfetch(url, { method: 'PATCH', body, headers, keepalive: true });" } },
          'If even that does not arrive, there is still the copy on the device from step 1. That is why there are two places.',
          { think: { q: 'What about the question "Do you really want to leave the page?" (`beforeunload`)?', a: 'Only if something is really open and cannot be saved. It annoys, and on phones it often does not appear at all.' } }
        ]
      },
      {
        title: 'What the person sees of all this',
        body: [
          'All this work is invisible. The person only wants to know one thing: "Is my text safe?" A single line at a fixed place answers this. It must never lie:',
          { table: { title: 'The line', head: ['Situation', 'Text'], rows: [
            ['typed, not sent yet', '"Changes stored on this device"'],
            ['request is running', '"Saving …"'],
            ['everything confirmed', '"Saved at 14:05"'],
            ['no network', '"No connection. Your text is safe on this device."'],
            ['conflict', '"Also changed by Ravi. Please compare." with a button'],
            ['signed out', '"Please sign in again. Nothing is lost." with a button']
          ] } },
          { play: { id: 'line', title: 'Try it: one function for the line', task: 'In which order must the questions be asked? Exchange the first two.', js: "function statusLine({ conflict, signedOut, online, saving, open, savedAt }) {\n  if (conflict) return 'Also changed by someone else. Please compare.';      // the most urgent things first\n  if (signedOut) return 'Please sign in again. Nothing is lost.';\n  if (!online) return open ? 'No connection. Your text is safe on this device.' : 'No connection. Everything is saved.';\n  if (saving) return 'Saving …';\n  if (open) return 'Changes stored on this device';\n  return savedAt ? 'Saved at ' + savedAt : 'Nothing changed yet';\n}\nconst base = { online: true };\nconsole.log(statusLine({ ...base, open: true }));\nconsole.log(statusLine({ ...base, open: true, saving: true }));\nconsole.log(statusLine({ ...base, open: false, savedAt: '14:05' }));\nconsole.log(statusLine({ online: false, open: true }));" } },
          'Two details. "Saving …" should not flash at each letter: only show it if it takes longer than about half a second. And for screen readers use `role="status"`, but announce only the important changes: saved for the first time, no connection, conflict. Otherwise it speaks every two seconds.',
          { think: { q: 'Is "All changes saved" allowed as soon as the text is on the device?', a: 'No. The person reads: "I can go on at another computer." So say where it is.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Without a network', body: [
        'Show "Stored on this device". When the `online` event arrives, save again, with growing pauses if it fails.'
      ] },
      { title: 'A lost answer', body: [
        'The server has saved, but the answer was lost. When sending again you get a 409, with your **own** values. Because the merge compares the values, there is no conflict: mine and theirs are equal.'
      ] },
      { title: 'Really writing together', body: [
        'If several people write in the same sentence, merging by field is not enough. For this there are special methods (CRDT, for example with Yjs).'
      ] },
      { title: 'Undo', body: [
        'Autosave can save a mistake, too. So keep some older versions on the server, and offer "Restore".'
      ] }
    ],
    walk: [
      'The saver without React. It keeps all rules, and can be tested easily:',
      { play: { id: 'saver', title: 'createSaver', wait: 500, js: "function merge(base, mine, theirs) {\n  const fields = {}, conflicts = [];\n  for (const name of Object.keys(base)) {\n    const iChanged = mine[name] !== base[name], theyChanged = theirs[name] !== base[name];\n    fields[name] = iChanged ? mine[name] : theirs[name];\n    if (iChanged && theyChanged && mine[name] !== theirs[name]) conflicts.push(name);\n  }\n  return { fields, conflicts };\n}\n\nfunction createSaver({ start, version, send, onStatus, pause = 1500 }) {\n  let confirmed = start, draft = start, timer, running = false;\n  const open = () => Object.keys(draft).filter(n => draft[n] !== confirmed[n]);\n\n  async function save() {\n    clearTimeout(timer);\n    if (running || open().length === 0) return;\n    running = true;\n    onStatus('saving');\n    const sent = Object.fromEntries(open().map(n => [n, draft[n]]));\n    let failed = false;\n    try {\n      const answer = await send({ version, fields: sent });\n      if (answer.status === 409) {\n        const { fields, conflicts } = merge(confirmed, draft, answer.fields);\n        confirmed = answer.fields; draft = fields; version = answer.version;\n        if (conflicts.length) { running = false; return onStatus('conflict: ' + conflicts); }\n      } else {\n        confirmed = { ...confirmed, ...sent }; version = answer.version;\n      }\n    } catch { failed = true; }\n    running = false;\n    if (failed) return onStatus('only on this device');\n    if (open().length > 0) return save();          // typed or merged meanwhile\n    onStatus('saved');\n  }\n\n  return {\n    change(name, value) {\n      draft = { ...draft, [name]: value };\n      clearTimeout(timer);\n      timer = setTimeout(save, pause);\n    },\n    saveNow: save,\n    get draft() { return draft; },\n  };\n}\n\n// a pretend server\nconst server = { version: 1, fields: { title: 'Letter', city: 'Pune' } };\nasync function send({ version, fields }) {\n  await new Promise(resolve => setTimeout(resolve, 30));\n  if (version !== server.version) return { status: 409, version: server.version, fields: { ...server.fields } };\n  Object.assign(server.fields, fields); server.version++;\n  return { status: 200, version: server.version };\n}\n\nconst log = [];\nconst saver = createSaver({ start: { title: 'Letter', city: 'Pune' }, version: 1, send, onStatus: s => log.push(s), pause: 20 });\nsaver.change('title', 'My');\nsaver.change('title', 'My letter');\nsetTimeout(() => saver.change('title', 'My letter!'), 35);        // during the request\nsetTimeout(() => { server.fields.city = 'Delhi'; server.version++; saver.change('title', 'Hello'); }, 200);   // someone else\nsetTimeout(() => { console.log(log.join(' > ')); console.log(server.fields, saver.draft); }, 420);", task: 'Let the other person also change the title (in the line with 200). What does the log show at the end?' } },
      { lines: { title: 'The rules', lang: 'js', rows: [
        ['running', 'Only one save at a time.'],
        ['open()', 'Compared, not remembered with a switch.'],
        ['merge(confirmed, draft, answer.fields)', 'The base is what the server last confirmed to us.'],
        ['return save()', 'As long as something is open, save again.']
      ] } },
      'In React you put this into a hook, show the status in a line with `role="status"`, and call `saveNow` when the page is hidden.'
    ],
    mistakes: [
      { wrong: 'Sending the whole form with each save.', right: 'Only the changed fields, together with the version.' },
      { wrong: '`dirty = false` after the answer.', right: 'Compare the draft with what was confirmed.' },
      { wrong: 'Showing "Saved" as soon as the request was sent.', right: 'Only when the server has confirmed it.' },
      { wrong: 'With each 409 a window: "Someone has changed this form".', right: 'First merge by field. Ask only about real conflicts.' },
      { wrong: 'Saving in `beforeunload`.', right: 'On `visibilitychange`, and every letter on the device.' },
      { wrong: '`If-Match` with a weak label (`W/"…"`).', right: 'For writing the label must be strong. Otherwise the server refuses, or overwrites after all.' }
    ],
    say: [
      'I save at two places: every letter on the device, and the changed fields on the server after a pause of one and a half seconds, or after ten seconds at the latest.',
      'Only one save runs at a time. Whether something is open, I calculate by comparing the draft with the confirmed version. "Saved" appears only after confirmation.',
      'Each save says on which version it is based. If it is outdated, the server answers 409. Then I merge field by field with base, mine and theirs, and ask only if both have changed the same field.'
    ],
    follow: [
      ['How long should the pause be?', 'One to two seconds. Shorter gives many requests, longer feels unsafe.'],
      ['How do you test it?', 'With fake timers and a pretend server: typing during the save, a 409 with and without a conflict, no network, a lost answer.'],
      ['Would you lock the form for others?', 'Rather not. Forgotten locks annoy everybody. A line "Ravi is also editing" helps more.'],
      ['Where do you store the draft if several people use the computer?', 'Under the id of the user and the form, and delete it when logging out.'],
      ['How do you do this with plain HTTP?', 'The server sends an `ETag`. When saving I send it back in `If-Match`. If someone else was quicker, the answer is 412, and I merge.']
    ],
    quiz: [
      ['When do we save on the device?', 'At every letter.'],
      ['When on the server?', 'After a short pause, at the latest after some seconds.'],
      ['How many saves run at the same time?', 'One.'],
      ['What does the version prevent?', 'Overwriting someone else\'s work without noticing.'],
      ['Which three versions does merging need?', 'Base, mine and theirs.'],
      ['Which event is the last safe moment on a phone?', '`visibilitychange`'],
      ['Which status code comes if the label in `If-Match` is old?', '412, Precondition Failed.']
    ],
    takeaways: [
      'Two places: device and server.',
      'Pause, but not for ever.',
      'One save after the other.',
      'A version against overwriting.',
      'Merge first, then ask.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 170', title: 'Two copies',
        desc: 'The form writes every letter to the device and, after a pause, the changed fields to the server.',
        caption: 'The device protects at once, the server protects for good.',
        svg: `${B(8, 54, 100, 60, 'f-yellow', 'Form', 'the draft')}${A('M108 70 L196 38')}${T(150, 30, 'every letter', 'd-dim d-small d-mid')}${B(200, 10, 152, 52, 'f-blue', 'Device', 'draft + version')}${A('M108 98 L196 130')}${T(146, 142, 'after a pause', 'd-dim d-small d-mid')}${B(200, 106, 152, 52, 'f-green', 'Server', 'version 4')}`
      }
    ],
    steppers: [
      {
        id: 'version', viewBox: '0 0 360 180', title: 'Who was faster?',
        desc: 'Asha and Ravi open version 3. Asha saves based on 3: becomes 4. Ravi saves based on 3: refused with 409. He merges and saves based on 4: becomes 5.',
        svg: frames([['3', 'opens 3', 'opens 3', 'Asha and Ravi open the form. Both have version 3.', 'f-grey', 'f-grey', 'f-blue'], ['4', 'based on 3', 'still has 3', 'Asha saves, based on 3. It fits, so version 4 is created.', 'f-green', 'f-grey', 'f-green'], ['4', 'finished', 'based on 3', 'Ravi saves, also based on 3. But there is already 4: refused with 409.', 'f-grey', 'f-red', 'f-blue'], ['5', 'finished', 'based on 4', 'Ravi merges the changes and saves again, now based on 4. Version 5 contains the work of both.', 'f-grey', 'f-green', 'f-green']].map(([v, a, r, t, ca, cr, cs]) => [t, `${B(8, 14, 104, 56, ca, 'Asha', a)}${B(248, 14, 104, 56, cr, 'Ravi', r)}${A('M60 70 L130 112')}${A('M300 70 L230 112')}${B(110, 116, 140, 50, cs, 'Server', 'version ' + v)}`]))
      }
    ],
    demos: [
      {
        title: 'When is it saved?',
        intro: 'Type something and watch both copies. The "server" saves after 1.5 seconds of silence and needs 1 second.',
        markup: `<div class="demo-controls"><label>Text <input type="text" class="as-t" autocomplete="off"></label><label><input type="checkbox" class="as-o"> no network</label></div><div class="demo-stage"><p>On the device: <b class="as-d">(empty)</b></p><p>On the server: <b class="as-s">(empty)</b></p></div><p class="demo-readout as-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let draft = '', conf = '', t, run = false; const say = x => G.put($('.as-r'), x);
          function save() { if (run || draft === conf) return; if ($('.as-o').checked) return say('No network. Stored on this device.'); run = true; const sent = draft; say('Saving…'); setTimeout(() => { run = false; conf = sent; $('.as-s').textContent = conf || '(empty)'; if (draft !== conf) { say('Something was typed meanwhile, so save again.'); setTimeout(save, 300); } else say('Saved.'); }, 1000); }
          $('.as-t').addEventListener('input', e => { draft = e.target.value; $('.as-d').textContent = draft || '(empty)'; if (!run) say('Not saved yet.'); clearTimeout(t); t = setTimeout(save, 1500); });
          $('.as-o').addEventListener('change', e => { if (!e.target.checked) { say('The network is back.'); save(); } }); say('Type something.');
        },
        read: 'Go on typing while "Saving…" is shown. Nothing gets lost.'
      },
      {
        title: 'Merge',
        intro: 'Both began with "Pune". What do Asha and Ravi write?',
        markup: `<div class="demo-controls"><label>Asha (you) <select class="mg-a"><option>Pune</option><option>Delhi</option><option>Goa</option></select></label><label>Ravi <select class="mg-r"><option>Pune</option><option>Delhi</option><option>Goa</option></select></label></div><div class="demo-stage"><p>Result: <b class="mg-o"></b></p></div><p class="demo-readout mg-t" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const a = $('.mg-a').value, r = $('.mg-r').value, ia = a !== 'Pune', ir = r !== 'Pune'; const c = ia && ir && a !== r; G.put($('.mg-o'), c ? 'ask: ' + a + ' or ' + r + '?' : ia ? a : r); G.put($('.mg-t'), c ? 'Both changed the field, and differently. Only a person can decide this.' : ia && ir ? 'Both chose the same. No question needed.' : ia ? 'Only Asha changed it.' : ir ? 'Only Ravi changed it, so take theirs.' : 'Nobody changed anything.'); }
          root.addEventListener('change', draw); draw();
        },
        read: 'Without the base "Pune" you could not see who changed something.'
      }
    ],
    prereqs: [['multi-step-form-wizard', 'keeping answers on the device'], ['debounce', 'waiting for a pause'], ['frontend-api-client', 'what we know if no answer comes']],
    related: ['multi-step-form-wizard', 'frontend-api-client', 'debounce', 'design-offline-first-app', 'news-feed-client-data-layer'],
    staff: [
      'Let one tab write, with a lock, and let the other one take over.',
      'Keep old versions on the server. It makes every mistake in a merge harmless.',
      'Number the form as well, so that old drafts can be read.',
      'Measure how long changes are only on the device, and how often people are asked.'
    ],
    sources: [
      ['MDN: If-Match', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-Match'],
      ['RFC 9110: 409 Conflict', 'https://www.rfc-editor.org/rfc/rfc9110#name-409-conflict'],
      ['MDN: visibilitychange event', 'https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event'],
      ['MDN: fetch() options, keepalive', 'https://developer.mozilla.org/en-US/docs/Web/API/RequestInit#keepalive'],
      ['MDN: Window.localStorage', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage'],
      ['MDN: Web Locks API', 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API'],
      ['Yjs: shared editing', 'https://docs.yjs.dev/']
    ],
    portal: {
      good: ['Two copies: every letter with its version on the device, changed fields to the server after a pause of 1.5 s or 10 s at the latest. One save at a time; "open" means draft compared with the confirmed version.', 'Every save names its version; 409 returns the present one; three-way merge per field, ask only when both changed the same field. "Saved" only when confirmed; save on `visibilitychange` with `keepalive`.'],
      code: { lang: 'js', tags: ['reliability', 'storage', 'architecture'], src: "// base: what both began with\nfunction merge(base, mine, theirs) {\n  const fields = {}, conflicts = [];\n  for (const name of Object.keys(base)) {\n    const iChanged = mine[name] !== base[name];\n    const theyChanged = theirs[name] !== base[name];\n    fields[name] = iChanged ? mine[name] : theirs[name];\n    if (iChanged && theyChanged && mine[name] !== theirs[name]) conflicts.push(name);\n  }\n  return { fields, conflicts };\n}\n\n// Server: UPDATE forms SET ..., version = version + 1 WHERE id = ? AND version = ?\n// no row changed: 409 with the present version, then merge and send again" }
    }
  });
})();
