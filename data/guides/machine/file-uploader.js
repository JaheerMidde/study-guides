(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('file-uploader', {
    schema: 3,
    id: 'file-uploader',
    track: 'machine',
    order: 29,
    level: 'Hard',
    title: 'File Uploader (drop zone, validation, concurrent queue, progress, cancel/retry)',
    concepts: ['react', 'files', 'drag and drop', 'concurrency', 'XMLHttpRequest', 'accessibility', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '75 min', needs: ['Drop zone and file button', 'Type and size checks with clear messages', 'A few uploads at a time, with progress', 'Cancel and retry for each file'], hints: ['Give each file its own record: id, name, status and progress.', 'Write a function `next()` that starts waiting files while fewer than three are running. Call it in the `finally` of each upload.', '`fetch` cannot report upload progress in every browser. `XMLHttpRequest` can, with `upload.onprogress`.'] },
    goal: 'After this guide you can build an upload with drop zone, checks, a queue of three, progress, cancelling and trying again.',
    ask: ['Which files, how large, how many?', 'How many at the same time?', 'Should failed ones be tried again automatically?', 'Does the server take them itself, or a storage service?'],
    plain: 'Someone drags twenty photos onto the page. If you send all at once, the line is blocked. If you send one after another, it takes for ever. One is too large, one breaks off at 80 %, one should be cancelled. And if someone misses the drop zone by a centimetre, the browser opens the photo and the page is gone. Where do you begin?',
    start: {
      know: 'You know promises, `AbortController`, and a store outside of React.',
      need: 'Separate three things: **taking** files (button or drop), a **queue** that decides who may go, and the **picture**. The queue is the heart. It has only one rule: "Whenever a place becomes free, the next one goes."'
    },
    words: [
      ['Drop zone', 'An area onto which files are dragged.'], ['File', 'Name, size, type and contents of a file.'], ['accept', 'Tells the file picker what fits. Only a hint.'], ['Queue', 'Those that wait, in order.'], ['Limit', 'How many may run at the same time.'], ['XMLHttpRequest', 'The older way of sending. It reports the progress.'], ['AbortController', 'Cancels a request.'], ['Idempotency key', 'The same number for each attempt of the same file.'], ['Signed address', 'A short-lived permission to upload directly into the storage.']
    ],
    big: [
      { figure: 'queue' },
      { ordered: ['A real file button.', 'Check at once.', 'The queue.', 'Send with progress.', 'Cancel and try again.', 'Dropping without surprises.'] }
    ],
    lesson: [
      {
        title: 'A real file button',
        body: [
          'Many begin with the drop zone. But nobody can drag with the keyboard or on a phone. So first the simplest thing that works for everybody:',
          { word: ['accept', 'The picker then shows only fitting files. But one can switch it off, so it replaces no check.'] },
          { lines: { title: 'The button', lang: 'jsx', rows: [
            ['<label htmlFor={id}>Choose photos</label>', 'A name for it.'],
            ['<input id={id} type="file" multiple accept="image/*"', 'Several, only pictures.'],
            ['  onChange={e => {', 'Runs as soon as someone has chosen files.'],
            ['    add([...e.target.files]);', 'Copy the list, because …'],
            ["    e.target.value = '';", '… this empties it. Otherwise choosing the **same** file twice gives no event.'],
            ['  }} />', 'The end of the function and of the tag.']
          ] } },
          { word: ['File', 'Each entry has `name`, `size` in bytes, and `type`, for example `image/png`.'] },
          { think: { q: 'After an error someone chooses the same photo once more, and nothing happens. Why?', a: 'The value of the field has not changed, so there is no `change`. Therefore empty it each time.' } }
        ]
      },
      {
        title: 'Check at once',
        body: [
          'Do not let anybody wait two minutes to hear "too large". Check before sending, and say for **each** file what is wrong:',
          { play: { id: 'check', title: 'Try it: sort out', js: "const MAX = 5_000_000, TYPES = ['image/png', 'image/jpeg'];\nfunction problem(file) {\n  if (!TYPES.includes(file.type)) return 'only PNG and JPG are possible';\n  if (file.size === 0) return 'is empty';\n  if (file.size > MAX) return 'has ' + (file.size / 1e6).toFixed(1) + ' MB, at most ' + MAX / 1e6 + ' are possible';\n  return null;\n}\nconst files = [\n  { name: 'pen.png', size: 200_000, type: 'image/png' },\n  { name: 'bag.jpg', size: 8_400_000, type: 'image/jpeg' },\n  { name: 'list.pdf', size: 90_000, type: 'application/pdf' },\n];\nfor (const f of files) console.log(f.name.padEnd(9), problem(f) ?? 'fine');", task: 'Add: at most ten files altogether. For which ones do you then write the message?' } },
          'The good ones go on, the bad ones stand in the list with their reason. Do not refuse all twenty because of one.',
          { think: { q: 'Is the server then allowed to trust these checks?', a: 'No. `type` comes only from the file ending, and anybody can send without your page. The server checks size, contents and rights again. Your check is a courtesy.' } }
        ]
      },
      {
        title: 'The queue',
        body: [
          { word: ['Limit', 'Three at a time is a good measure: quicker than one after another, without blocking the line.'] },
          { word: ['Queue', 'All others wait. The rule: as long as a place is free, start the next one. And after **each** end, look again:'] },
          { play: { id: 'queue', title: 'Try it: never more than two', wait: 900, js: "const LIMIT = 2;\nlet waiting = [], running = 0, most = 0;\nconst send = ms => new Promise((ok, no) => setTimeout(ms < 0 ? no : ok, Math.abs(ms)));\n\nfunction next() {\n  while (running < LIMIT && waiting.length) run(waiting.shift());\n}\nasync function run([name, ms]) {\n  running++; most = Math.max(most, running);\n  try { await send(ms); console.log(name, 'done'); }\n  catch { console.log(name, 'failed'); }\n  finally { running--; next(); }                  // free in every case!\n}\nwaiting = [['A', 300], ['B', -50], ['C', 80], ['D', 60]];\nnext();\nsetTimeout(() => console.log('most at the same time:', most), 600);", task: 'Move `running--; next()` from `finally` to the end of `try`. What happens after B?' } },
          { stepper: 'places' },
          { think: { q: 'Why not in groups of three with `Promise.all`?', a: 'Then the whole group waits for its slowest one. A single large photo holds up two free places.' } }
        ]
      },
      {
        title: 'Why three at once and not twenty?',
        body: [
          'If one upload is good, are twenty at once not better? Your line has a fixed speed. Twenty files **share** it. None is finished earlier, but all are half finished for a long time:',
          { play: { id: 'share', title: 'Try it: how long until something is there?', task: 'Set `limit` to 1. When is the first one finished? And what speaks against 1?', js: "const files = 12, sizeMB = 5, line = 2;                    // 12 files of 5 MB, the line sends 2 MB per second\nfunction finishTimes(limit) {\n  const times = [];\n  for (let done = 0; done < files; done += limit) {\n    const n = Math.min(limit, files - done);\n    const start = times.at(-1) ?? 0;\n    for (let i = 0; i < n; i++) times.push(start + n * sizeMB / line);   // n files share the line\n  }\n  return times;\n}\nfor (const limit of [1, 3, 12]) {\n  const t = finishTimes(limit);\n  console.log('limit', String(limit).padStart(2), '| first finished after', t[0], 's | all after', t.at(-1), 's');\n}" } },
          'The end is always at 30 seconds. But with a limit of 12, **nothing** is finished for 30 seconds. If the train goes into a tunnel after 20 seconds, everything is lost.',
          'Why not 1, then? Between two files the line is idle for a moment, because each request has to be sent and answered first. With small files this counts a lot. Three is a good middle.',
          'There is also a limit of the browser: with the older HTTP/1.1 at most six connections to one server at the same time. If six uploads run, your page cannot even load a picture any more.',
          { think: { q: 'With one very large file, does the queue help?', a: 'No. For that one cuts it into pieces. Then a break costs only the last piece.' } }
        ]
      },
      {
        title: 'Send with progress',
        body: [
          { word: ['XMLHttpRequest', '`fetch` does not say how much has already been sent. The older `XMLHttpRequest` does. So wrap it in a promise once:'] },
          { lines: { title: 'send.js', lang: 'jsx', rows: [
            ['export function sendFile(url, file, { key, signal, onProgress }) {', 'Sends one file. The third argument contains the key, the signal for cancelling, and a function for the progress.'],
            ['  return new Promise((done, fail) => {', '`XMLHttpRequest` works with events. We wrap it in a promise, so that `await` works.'],
            ['    const xhr = new XMLHttpRequest();', 'The older way to send requests. Unlike `fetch`, it reports the progress of an upload.'],
            ['    xhr.open(\'PUT\', url);', 'Prepare the request: method and address.'],
            ['    xhr.setRequestHeader(\'Idempotency-Key\', key);', 'The key lets the server recognise a repeated upload, so it does not store the file twice.'],
            ['    xhr.upload.onprogress = e => { if (e.lengthComputable) onProgress(e.loaded / e.total); };', '`loaded` is what has been sent, `total` the size. Divided, they give a number from 0 to 1.'],
            ['    xhr.onload = () => xhr.status < 300 ? done() : fail(new Error(\'The server answered \' + xhr.status));', 'An answer has arrived. Below 300 it is a success, otherwise an error with the number.'],
            ['    xhr.onerror = () => fail(new Error(\'No connection\'));', 'No answer at all, for example without a network.'],
            ['    xhr.onabort = () => fail(new DOMException(\'Cancelled\', \'AbortError\'));', 'Cancelled. We use the same error name as `fetch`, so the caller needs only one check.'],
            ['    signal.addEventListener(\'abort\', () => xhr.abort(), { once: true });', 'If the signal is triggered, stop the request.'],
            ['    xhr.send(file);', 'Now it really starts.'],
            ['  });', ''],
            ['}', '']
          ] } },
          'Beware: 100 % means **sent**, not **accepted**. The server still has to check and store. So show "Being checked …" until the answer comes.',
          { word: ['Signed address', 'Often the files do not go to your own server at all. It only gives the browser an address that is valid for a few minutes, and the file goes directly into the storage.'] },
          { think: { q: 'The progress reports come 50 times a second, for three files. What do you do so that React does not draw all the time?', a: 'Round to whole percent and only change the state if this number is another one. Then there are at most 100 drawings per file.' } }
        ]
      },
      {
        title: 'Cancel and try again',
        body: [
          { word: ['AbortController', 'One per file. "Cancel" calls `abort()`, the request ends, and the `finally` frees the place. So the queue goes on by itself.'] },
          'Distinguish: **cancelled** by the person is no error. No red message.',
          { word: ['Idempotency key', 'When trying again, send the same key along as before. Perhaps the file had arrived and only the answer was lost. Then the server recognises it and does not store it twice.'] },
          { play: { id: 'states', title: 'Try it: which buttons are there?', js: "const STATES = {\n  waiting:   { buttons: ['Cancel'] },\n  sending:   { buttons: ['Cancel'] },\n  done:      { buttons: ['Remove'] },\n  failed:    { buttons: ['Try again', 'Remove'] },\n  cancelled: { buttons: ['Try again', 'Remove'] },\n  refused:   { buttons: ['Remove'] },\n};\nfor (const [state, { buttons }] of Object.entries(STATES)) console.log(state.padEnd(10), buttons.join(', '));", task: 'Why does "refused" (wrong type) have no "Try again"?' } },
          { demo: 0 },
          { think: { q: 'Would you repeat failed ones automatically?', a: 'With a broken connection yes, two or three times with growing pauses. With "too large" or "not allowed" never, that will not change.' } }
        ]
      },
      {
        title: 'Dropping',
        body: [
          { word: ['Drop zone', 'Now the convenience on top. Four events: `dragenter`, `dragover`, `dragleave`, `drop`. And three traps:'] },
          { ordered: ['Without `preventDefault()` in `dragover`, dropping is not allowed at all.', '**Flickering:** if the mouse moves from the area onto the text **in** it, `dragleave` comes. So count: enter +1, leave -1, only at 0 is it outside.', '**Missed:** a file dropped beside it is opened by the browser, and the page is gone. So catch both events on the whole window.'] },
          { play: { id: 'count', title: 'Try it: why it flickers', js: "const events = ['enter zone', 'enter text', 'leave zone', 'enter zone', 'leave text', 'leave zone'];\nlet simple = false, depth = 0;\nfor (const e of events) {\n  if (e.startsWith('enter')) { simple = true; depth++; } else { simple = false; depth--; }\n  console.log(e.padEnd(11), '| simple:', simple ? 'on ' : 'OFF', '| counted:', depth > 0 ? 'on' : 'off');\n}", task: 'At which line is the simple version wrong, although the mouse is still over the zone?' } },
          { demo: 1 },
          { think: { q: 'What does a screen reader user get from the drop zone?', a: 'Nothing, and that is all right: the button beside it does the same. But the progress must be announced, briefly: "3 of 5 uploaded". Not every percent.' } }
        ]
      },
      {
        title: 'Paste a picture',
        body: [
          'You make a screenshot and press Ctrl+V. In a chat this is the most common way to send a picture. It costs only a few lines, because the clipboard has the same shape as dropping: a list of files.',
          { lines: { title: 'from the clipboard', lang: 'jsx', rows: [
            ['function onPaste(event) {', 'Runs at Ctrl+V, if the focus is inside the box.'],
            ['  const files = [...event.clipboardData.files];', 'Files or pictures in the clipboard. With normal text the list is empty.'],
            ['  if (files.length === 0) return;', 'Text: let the browser paste it as usual.'],
            ['  event.preventDefault();', "Otherwise the picture's name could be pasted as text too."],
            ['  add(files.map(nameIt));', 'The same function as for the button and for dropping.'],
            ['}', 'The end.']
          ] } },
          'Two small things. Every screenshot has the same name, `image.png`. Give it one with the time, otherwise five equal names stand in the list. And the check for size and kind runs here as well, because all three ways end in `add`.',
          { play: { id: 'name', title: 'Try it: give screenshots a name', task: 'What happens with two pictures in the same second? Repair it.', js: "const nameIt = (file, now = new Date('2026-12-29T14:05:09')) => {\n  if (file.name !== 'image.png') return file;                      // a real file keeps its name\n  const stamp = now.toISOString().slice(0, 19).replace(/[T:]/g, '-');\n  return { ...file, name: `screenshot-${stamp}.png` };             // in the browser: new File([file], name, { type: file.type })\n};\nconsole.log(nameIt({ name: 'image.png' }).name.replace(/\\d\\d-\\d\\d-\\d\\d\\.png/, '…'));\nconsole.log(nameIt({ name: 'invoice.pdf' }).name);" } },
          'Where do you listen? On the box of the uploader, if it can have the focus. Or on the whole document, if the page has only this one task. But then look whether someone is writing in a text field at the moment, and do not take the text away from them.',
          { think: { q: 'Someone copies a picture on a web page and pastes it. Is it a file?', a: 'Usually yes, the browser puts the picture itself into the clipboard. Some pages add HTML with the address too. Take the file, and ignore the address, because you do not know whether you may load it.' } }
        ]
      },
      {
        title: 'Choose a whole folder',
        body: [
          'Two ways lead to a folder: a button, and dropping.',
          '**The button** gets one attribute. The name begins with `webkit`, but since August 2025 the current versions of all large browsers know it:',
          { lines: { title: 'a folder', lang: 'jsx', rows: [
            ['<input type="file" webkitdirectory="" onChange={e => add([...e.target.files])} />', 'Now you can only choose folders. You get **all** files in it, also those in the folders below, as one flat list.'],
            ['file.webkitRelativePath', 'The way to the file: `photos/summer/sea.jpg`. With it you can build the folders again.']
          ] } },
          'So you need two buttons, "Choose files" and "Choose folder". One button cannot do both.',
          '**Dropping** is more difficult. If someone drops a folder, `dataTransfer.files` contains one strange entry without content. You have to open the folder yourself. The function for this has a long name, and it reads **at most 100** entries at once:',
          { play: { id: 'folder', title: 'Try it: walk through a folder', task: 'Add a third file to `summer`. Why does the loop go on until an empty list comes?', js: "// Small stand-ins for what the browser gives you with item.webkitGetAsEntry()\nconst file = (name, path) => ({ isFile: true, name, fullPath: path + name });\nconst folder = (name, path, inside) => ({ isDirectory: true, name, createReader() {\n  let left = [...inside];\n  return { readEntries: done => done(left.splice(0, 2)) };        // here 2 at once, in the browser 100\n} });\nconst root = folder('photos', '/', [\n  file('a.jpg', '/photos/'), file('b.jpg', '/photos/'), file('c.jpg', '/photos/'),\n  folder('summer', '/photos/', [file('sea.jpg', '/photos/summer/')]),\n]);\n\nasync function allFiles(entry) {\n  if (entry.isFile) return [entry];\n  const reader = entry.createReader(), found = [];\n  while (true) {\n    const part = await new Promise(done => reader.readEntries(done));\n    if (part.length === 0) break;                                  // only an empty list means: finished\n    for (const e of part) found.push(...await allFiles(e));        // a folder in the folder: the same again\n  }\n  return found;\n}\nallFiles(root).then(files => console.log(files.map(f => f.fullPath)));" } },
          { callout: { kind: 'warn', title: 'Ask before you send', paras: ['A folder can hold thousands of files, also hidden ones such as `.DS_Store`. Count first and ask: "Upload 1,240 files (3.2 GB)?" And throw away files whose name begins with a dot.'] } },
          'There is one trap with dropping. The list `dataTransfer.items` is only valid **during** the event. So call `webkitGetAsEntry()` for all items at once, before the first `await`. Afterwards the list is empty.',
          { table: { title: 'Three ways, one function', head: ['Way', 'Where do the files come from?'], rows: [
            ['button', '`event.target.files`'],
            ['dropping', '`event.dataTransfer.files`, or walk through the folders'],
            ['pasting', '`event.clipboardData.files`']
          ] } },
          { think: { q: 'Two folders contain a file `1.jpg`. What must you not do?', a: 'Recognise files by their name alone. Send the path with it, and use an id of your own as the key.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Directly into the storage', body: [
        'With a signed address the picture never touches your own server. After the upload the browser tells it: "File 7 is there", and the server checks it in the storage.'
      ] },
      { title: 'Very large files', body: [
        'In pieces of a few megabytes, with `file.slice(from, to)`. If it breaks off, only the last piece is lost. There is an open standard for it (tus).'
      ] },
      { title: 'Previews', body: [
        '`URL.createObjectURL(file)` gives an address for an `<img>`. Release it with `revokeObjectURL` when it is no longer needed, otherwise the file stays in memory.'
      ] },
      { title: 'Closing the tab', body: [
        'As long as something is running, set `beforeunload`, and only then. The browser then asks. Afterwards take it away again.'
      ] }
    ],
    walk: [
      'The queue as a store:',
      { code: { label: 'upload-store.js', lang: 'jsx', src: "export function createUploads(send, { limit = 3, problem = () => null } = {}) {\n  let items = [], count = 1;\n  const running = new Map(), listeners = new Set();\n  const set = list => { items = list; for (const tell of listeners) tell(); };\n  const patch = (id, values) => set(items.map(i => i.id === id ? { ...i, ...values } : i));\n\n  function next() {\n    while (running.size < limit) {\n      const item = items.find(i => i.state === 'waiting');\n      if (!item) return;\n      run(item);\n    }\n  }\n  async function run({ id, file, key }) {\n    const control = new AbortController();\n    running.set(id, control);\n    patch(id, { state: 'sending', percent: 0, why: null });\n    try {\n      await send(file, {\n        key, signal: control.signal,\n        onProgress(share) {\n          const percent = Math.floor(share * 100);\n          if (items.find(i => i.id === id)?.percent !== percent) patch(id, { percent });\n        },\n      });\n      patch(id, { state: 'done' });\n    } catch (error) {\n      patch(id, control.signal.aborted ? { state: 'cancelled' } : { state: 'failed', why: error.message });\n    } finally {\n      running.delete(id);\n      next();                                              // a place is free, however it ended\n    }\n  }\n\n  return {\n    add(files) {\n      set([...items, ...files.map(file => {\n        const why = problem(file);\n        return { id: count++, key: crypto.randomUUID(), file, percent: 0, why, state: why ? 'refused' : 'waiting' };\n      })]);\n      next();\n    },\n    cancel(id) { running.has(id) ? running.get(id).abort() : patch(id, { state: 'cancelled' }); },\n    retry(id) { patch(id, { state: 'waiting' }); next(); },            // the same key\n    remove(id) { running.get(id)?.abort(); set(items.filter(i => i.id !== id)); },\n    subscribe(f) { listeners.add(f); return () => listeners.delete(f); },\n    get: () => items,\n  };\n}" } },
      'And the picture:',
      { code: { label: 'Uploader.jsx', lang: 'jsx', src: "import { useEffect, useId, useState, useSyncExternalStore } from 'react';\n\nconst TEXT = { waiting: 'Waiting', done: 'Done', cancelled: 'Cancelled' };\n\nexport function Uploader({ uploads, accept }) {\n  const items = useSyncExternalStore(uploads.subscribe, uploads.get);\n  const [depth, setDepth] = useState(0);\n  const id = useId();\n\n  useEffect(() => {                                       // a missed file must not open\n    const stop = e => e.preventDefault();\n    window.addEventListener('dragover', stop);\n    window.addEventListener('drop', stop);\n    return () => { window.removeEventListener('dragover', stop); window.removeEventListener('drop', stop); };\n  }, []);\n\n  const done = items.filter(i => i.state === 'done').length;\n  return (\n    <section>\n      <div\n        className={depth > 0 ? 'zone over' : 'zone'}\n        onDragEnter={() => setDepth(d => d + 1)} onDragLeave={() => setDepth(d => d - 1)}\n        onDrop={e => { setDepth(0); uploads.add([...e.dataTransfer.files]); }}\n      >\n        <label htmlFor={id}>Choose files, or drop them here</label>{' '}\n        <input id={id} type=\"file\" multiple accept={accept}\n          onChange={e => { uploads.add([...e.target.files]); e.target.value = ''; }} />\n      </div>\n      <p role=\"status\">{items.length > 0 && `${done} of ${items.length} uploaded`}</p>\n      <ul>\n        {items.map(i => (\n          <li key={i.id}>\n            {i.file.name}{' '}\n            {i.state === 'sending' && <progress aria-label={i.file.name} max={100} value={i.percent} />}{' '}\n            {i.state === 'sending' ? (i.percent === 100 ? 'Being checked …' : i.percent + ' %') : TEXT[i.state] ?? i.why}{' '}\n            {['waiting', 'sending'].includes(i.state) && <button onClick={() => uploads.cancel(i.id)}>Cancel {i.file.name}</button>}\n            {['failed', 'cancelled'].includes(i.state) && <button onClick={() => uploads.retry(i.id)}>Try {i.file.name} again</button>}\n            {!['waiting', 'sending'].includes(i.state) && <button onClick={() => uploads.remove(i.id)}>Remove {i.file.name}</button>}\n          </li>\n        ))}\n      </ul>\n    </section>\n  );\n}" } },
      { lines: { title: 'The three most important places', lang: 'js', rows: [
        ['finally { running.delete(id); next(); }', 'Done, failed, cancelled: each end frees a place.'],
        ['key: crypto.randomUUID()', 'Comes into being once per file, not per attempt.'],
        ['if (… percent !== percent)', 'At most 100 drawings per file.']
      ] } }
    ],
    mistakes: [
      { wrong: 'Only a drop zone.', right: 'First a real file button.' },
      { wrong: 'Groups with `Promise.all`.', right: 'Fill each free place at once.' },
      { wrong: 'Freeing the place only after success.', right: 'In `finally`. Otherwise it stands still after three errors.' },
      { wrong: '100 % means finished.', right: 'It means sent. Finished is when the server has answered.' },
      { wrong: '"Upload failed" for five files.', right: 'Name and reason for each one.' },
      { wrong: 'Calling `webkitGetAsEntry()` after an `await`.', right: 'The list of dropped things is only valid during the event. Collect all entries first, then walk through them.' }
    ],
    say: [
      'I separate three things: taking and checking files, a queue, and drawing. The queue lives in a store outside of React, and each file has exactly one state.',
      'It has three places. `next` starts waiting ones as long as a place is free, and it is called in the `finally` of each upload. So errors and cancelling free the place, too.',
      'For the progress I use `XMLHttpRequest`, since `fetch` does not report it. When trying again I send the same key.',
      'A real file button is the way in for everybody, dropping comes on top. I count enter and leave against the flicker, and catch files that are dropped beside it. The server checks everything again.'
    ],
    follow: [
      ['How do you pause an upload?', 'With a single request not at all, only cancel and begin again. Real pausing needs pieces: finish the present one, send no further one, and later ask the server what it has.'],
      ['How do you test the queue?', 'With a `send` that I finish by hand. Then I check: never more than three, the next one starts after an error and after cancelling. No page is needed for it.'],
      ['Can the browser make photos smaller beforehand?', 'Yes, with `createImageBitmap` and an `OffscreenCanvas` in a worker. This often saves 90 percent. Ask first whether the original is needed.'],
      ['Does it go on when someone changes the page within the app?', 'Yes, because the store lives outside of the component. A small display in the corner should then show that something is running.'],
      ['How do you accept whole folders?', 'A second button with `webkitdirectory`, or for dropping `webkitGetAsEntry()` and a walk through the folders. `readEntries` gives at most 100 at once, so I read until an empty list comes.'],
      ['How does pasting work?', '`clipboardData.files` in the `paste` event, then the same `add` function. Without files I leave the event alone, so that text can be pasted.']
    ],
    quiz: [
      ['What comes before the drop zone?', 'A real `<input type="file">`.'],
      ['When does the queue start the next one?', 'As soon as a place becomes free, however the last one ended.'],
      ['Why `XMLHttpRequest`?', 'It reports the progress of sending.'],
      ['What does 100 % mean?', 'Everything sent, not yet accepted.'],
      ['Why the same key when trying again?', 'So that the server recognises the file.'],
      ['Why does a drop zone flicker?', '`dragleave` also comes when moving onto something inside it.'],
      ['How do you learn in which folder a file was?', 'From `file.webkitRelativePath`, for example `photos/summer/sea.jpg`.']
    ],
    takeaways: [
      'The button first, dropping on top.',
      'Check early, name each file.',
      'Every end frees a place.',
      'Sent is not accepted.',
      'The server checks again.'
    ],
    figures: [
      {
        id: 'queue', viewBox: '0 0 360 170', title: 'Three places',
        desc: 'Waiting files, three places, ends: done, failed, cancelled; each frees a place.',
        caption: 'Whatever the end is, the place becomes free, and the next one goes.',
        svg: `${T(44, 14, 'waiting', 'd-dim d-small d-mid')}${[0, 1, 2, 3].map(i => `<rect class="f-grey" x="10" y="${22 + i * 34}" width="68" height="28" rx="6"/>`).join('')}${A('M82 86 H108')}${T(166, 14, '3 places', 'd-dim d-small d-mid')}${[0, 1, 2].map(i => `<rect class="f-grey" x="112" y="${30 + i * 42}" width="108" height="32" rx="6"/><rect class="f-blue" x="112" y="${30 + i * 42}" width="${[80, 36, 60][i]}" height="32" rx="6"/>`).join('')}${A('M224 86 H252')}${B(256, 22, 98, 36, 'f-green', 'done')}${B(256, 66, 98, 36, 'f-red', 'failed')}${B(256, 110, 98, 36, 'f-grey', 'cancelled')}`
      }
    ],
    steppers: [
      {
        id: 'places', viewBox: '0 0 360 150', title: 'Two places, four files',
        desc: 'A B run, C D wait. B fails, C starts. C done, D starts.',
        svg: frames([[['A', 'B'], ['C', 'D'], '', 'Two places. A and B run, C and D wait.'], [['A', 'C'], ['D'], 'B failed', 'B fails. The place is free, and C starts at once.'], [['A', 'D'], [], 'C done', 'C is done. D takes the place. A is still running and has held up nobody.']].map(([r, w, e, t]) => [t, `${T(6, 40, 'places', 'd-dim d-small')}${r.map((n, i) => B(66 + i * 84, 14, 76, 44, 'f-blue', n)).join('')}${T(6, 104, 'waiting', 'd-dim d-small')}${w.map((n, i) => B(66 + i * 84, 78, 76, 44, 'f-grey', n)).join('')}${e ? T(296, 42, e, e.includes('failed') ? 'd-bold d-mid' : 'd-bold d-mid') : ''}`]))
      }
    ],
    demos: [
      {
        title: 'The queue at work',
        intro: 'Nothing is really sent. Add files and cancel some.',
        markup: `<div class="demo-controls"><button type="button" class="uq-a">Add 3 files</button><label>Places <input type="range" class="uq-n" min="1" max="4" value="2"></label><label><input type="checkbox" class="uq-f"> the line is bad</label></div><div class="demo-stage"><ul class="uq-l"></ul></div><p class="demo-readout uq-r" aria-live="polite"></p>`,
        css: `.uq-l{list-style:none;padding:0;margin:0;min-height:120px;display:grid;gap:4px;align-content:start}.uq-l li{display:flex;gap:8px;align-items:center}.uq-l span:first-child{width:60px}.uq-l progress{width:90px}`,
        js(root, G) {
          const $ = s => root.querySelector(s); let L = [], n = 0;
          function draw() { $('.uq-l').replaceChildren(...L.slice(-8).map(x => { const li = document.createElement('li'), a = document.createElement('span'), p = document.createElement('progress'), s = document.createElement('span'); a.textContent = x.n; p.max = 100; p.value = x.p; p.setAttribute('aria-label', x.n); s.textContent = x.s; li.append(a, p, s); if (['waiting', 'sending', 'failed', 'cancelled'].includes(x.s)) { const b = document.createElement('button'), re = x.s === 'failed' || x.s === 'cancelled'; b.type = 'button'; b.textContent = re ? 'Again' : 'Cancel'; b.setAttribute('aria-label', b.textContent + ' ' + x.n); b.addEventListener('click', () => { x.s = re ? 'waiting' : 'cancelled'; if (re) x.p = 0; draw(); }); li.append(b); } return li; })); const c = k => L.filter(x => x.s === k).length; G.put($('.uq-r'), c('sending') + ' running, ' + c('waiting') + ' waiting, ' + c('done') + ' done.'); }
          $('.uq-a').addEventListener('click', () => { for (let i = 0; i < 3; i++) L.push({ n: 'File ' + ++n, p: 0, v: 4 + Math.random() * 14, s: 'waiting' }); draw(); });
          const iv = setInterval(() => { if (!root.isConnected) return clearInterval(iv); let ch = false; for (const x of L) if (x.s === 'sending') { ch = true; x.p = Math.min(100, x.p + x.v); if (x.p >= 100) x.s = 'done'; else if ($('.uq-f').checked && Math.random() < .08) x.s = 'failed'; } while (L.filter(x => x.s === 'sending').length < +$('.uq-n').value) { const w = L.find(x => x.s === 'waiting'); if (!w) break; w.s = 'sending'; ch = true; } if (ch && !$('.uq-l').contains(document.activeElement)) draw(); else if (ch) { G.put($('.uq-r'), 'working …'); draw(); } }, 350); draw();
        },
        read: 'Tick "the line is bad", and watch: after each failure the next one starts immediately.'
      },
      {
        title: 'How many at the same time?',
        intro: 'Twelve files. Each takes 4 seconds alone. The line manages at most three at full speed.',
        markup: `<div class="demo-controls"><label>Places <input type="range" class="hm-n" min="1" max="12" value="1"></label></div><div class="demo-stage"><b class="hm-o"></b></div><p class="demo-readout hm-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const n = +$('.hm-n').value, each = 4 * Math.max(1, n / 3), total = Math.ceil(12 / n) * each; G.put($('.hm-o'), 'All finished after about ' + Math.round(total) + ' s'); G.put($('.hm-r'), n + (n > 1 ? ' places' : ' place') + ', each file ' + each.toFixed(0) + ' s. ' + (n < 3 ? 'The line is not used fully.' : n === 3 ? 'The line is full. More brings nothing.' : 'No quicker, but each one takes longer. If it breaks off, more is lost.')); }
          $('.hm-n').addEventListener('input', draw); draw();
        },
        read: 'From three on the total time hardly changes. Only the risk grows.'
      }
    ],
    prereqs: [['concurrency-promise-pool', 'the same queue without a page'], ['cancellation-abort-backpressure', 'how to stop something properly'], ['choosing-state-management', 'a store outside of React']],
    related: ['concurrency-promise-pool', 'cancellation-abort-backpressure', 'retry-backoff-jitter', 'choosing-state-management', 'security-headers-csp'],
    staff: [
      'A signed address: straight to the storage.',
      'Large files in pieces, with a finished protocol.',
      'New names, a separate domain, `nosniff`.',
      'Measure where people stop and what is refused.'
    ],
    sources: [
      ['MDN: File drag and drop', 'https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API/File_drag_and_drop'],
      ['MDN: input type="file"', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/file'],
      ['MDN: XMLHttpRequest.upload', 'https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest/upload'],
      ['Jake Archibald: Fetch streams are not for measuring progress', 'https://jakearchibald.com/2025/fetch-streams-not-for-progress/'],
      ['MDN: progress', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/progress'],
      ['OWASP: File Upload Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html'],
      ['tus: resumable uploads', 'https://tus.io/protocols/resumable-upload'],
      ['MDN: webkitdirectory', 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/webkitdirectory']
    ],
    portal: {
      good: ['A queue in a store outside of React, one state per file. `next()` fills free places up to the limit and runs in the `finally` of each upload, so done, failed and cancelled all free a place.', '`XMLHttpRequest.upload.onprogress` for the progress; 100 % means sent, not accepted. First a real file button, dropping on top: count enter and leave, and prevent `dragover` and `drop` on `window`. The same key for each attempt. The server checks everything again.'],
      code: { lang: 'js', tags: ['queue', 'concurrency', 'file upload', 'machine coding'], src: "function next() {\n  while (running.size < limit) {\n    const item = items.find(i => i.state === 'waiting');\n    if (!item) return;\n    run(item);\n  }\n}\nasync function run({ id, file, key }) {\n  const control = new AbortController();\n  running.set(id, control);\n  patch(id, { state: 'sending' });\n  try { await send(file, { key, signal: control.signal }); patch(id, { state: 'done' }); }\n  catch (e) { patch(id, control.signal.aborted ? { state: 'cancelled' } : { state: 'failed', why: e.message }); }\n  finally { running.delete(id); next(); }            // every end frees a place\n}" }
    }
  });
})();
