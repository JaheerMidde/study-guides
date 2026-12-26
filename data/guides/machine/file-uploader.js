(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` +
    lines.map((l, i) => { const [s, k = 'd-text'] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono d-small', S = 'd-dim d-small', R = 'd-small';
  const look = { waiting: 'f-grey', sending: 'f-blue', done: 'f-green', failed: 'f-red', stopped: 'f-orange' };
  // Stepper frame: five files with their states, and the three places.
  const fr = (st, note, k = 'd-dim') => { const n = st.filter(s => s[0] === 'sending').length; return `${['turnip.jpg', 'straw.jpg', 'bucket.jpg', 'crow.jpg', 'broom.jpg'].map((f, i) => `${T(14, 34 + i * 34, f, M)}${B(116, 14 + i * 34, 220, 28, look[st[i][0]], [st[i][1] ?? st[i][0], R])}`).join('')}${T(530, 28, 'places in use', S + ' d-mid')}${[0, 1, 2].map(i => B(416 + i * 80, 40, 68, 44, i < n ? 'f-blue' : 'f-none', [i < n ? 'busy' : 'free', i < n ? 'd-bold d-small' : S])).join('')}${T(530, 134, note, k + ' d-small d-mid')}`; };

  registerGuide('file-uploader', {
    schema: 2,
    id: 'file-uploader', track: 'machine', order: 29, level: 'Hard',
    title: 'File Uploader (drop zone, validation, concurrent queue, progress, cancel/retry)',
    concepts: ['react', 'files', 'drag and drop', 'concurrency', 'XMLHttpRequest', 'accessibility', 'machine coding'],
    build: {
      time: '75 min',
      needs: [
        'Drop zone and file button',
        'Type and size checks with clear messages',
        'A few uploads at a time, with progress',
        'Cancel and retry for each file'
      ]
    },
    verified: '2026-12-25',
    goal: 'Upper Thistle holds a scarecrow contest, and everybody may send photos. Zelda drops five of them on the page. One lands beside the zone, and the browser opens the picture instead of the page. Another one stands at 100 % for a minute. By the end of this guide you will be able to build an uploader that takes files by button and by dropping, checks them, sends three at a time, shows honest progress, and lets each file be stopped and tried again.',
    question: ['Build a file uploader: drop zone and button, checks for type and size, at most three uploads at a time, progress for each file, stop and try again.'],
    ask: [
      'How do you make sure that **three** are always on their way, and never four?',
      'How do you get the **progress** of an upload, and what does 100 % mean?',
      'Why does the drop zone **flicker**, and what happens to a file that is dropped beside it?',
      'What does the browser check, and what must the **server** check again?'
    ],
    plain: 'People want to send files: some large, some wrong, on a bad connection. How do you keep them informed and lose nothing?',
    expects: [
      'That there is a normal **file button**. Dropping comes on top.',
      'That the queue lives **outside** of React and refills a free place at once.',
      'That you use `XMLHttpRequest` for the progress, and know why.',
      'That you name each file that was refused, with the **reason**.',
      'That you do not trust the browser\'s check for one moment on the server.'
    ],
    words: [
      ['Drop zone', 'An area on which files can be dropped.'],
      ['`File`', 'An object with name, size, type and content. The content is read only when it is needed.'],
      ['`accept`', 'A hint for the window in which files are chosen. Not a check.'],
      ['`dataTransfer`', 'What is being dragged. It is attached to the event.'],
      ['Queue', 'A list of things that wait for their turn.'],
      ['Limit', 'The number that may run at the same time.'],
      ['`XMLHttpRequest`', 'The older way to send requests. It reports progress while sending.'],
      ['`AbortController`', 'A switch to stop something that is running.'],
      ['State', 'Where a file stands: `waiting`, `sending`, `done`, `failed`, `stopped`.'],
      ['First bytes', 'Most kinds of files begin with the same few bytes. They betray what it really is.'],
      ['Idempotency key', 'A name for the attempt, so that the server recognises a second one.'],
      ['413', 'The answer of a server: too large.'],
      ['Signed address', 'An address that allows exactly one upload, for a few minutes.'],
      ['Resumable', 'After a break, it goes on where it stopped.']
    ],
    prereqs: [['concurrency-promise-pool', 'the same queue without a page'], ['cancellation-abort-backpressure', 'how to stop something properly'], ['choosing-state-management', 'a store outside of React']],
    analogy: {
      title: 'the desk at the village hall',
      paras: [
        'The scarecrows are handed in at the village hall. At the door stands Hollis and looks: is it a scarecrow at all, and does it fit through the door? Whoever has brought a garden gnome is told so **at once**, not after an hour of waiting. Inside, three helpers write down the entries. When one of them is finished, the next person goes to them. Nobody waits until all three are free.',
        'A helper who has written everything down still carries the sheet to the office. Only when the office nods is the entry valid. "I have written it down" and "it is accepted" are two things. That is the difference between 100 % and done.'
      ]
    },
    figures: [
      {
        id: 'states', viewBox: '0 0 720 214', title: 'The five states of a file',
        desc: 'After the check, a file is waiting. When a place is free, it is sending. From there it goes to done, to failed or to stopped. waiting can also become stopped. From failed and stopped, Try again leads back to waiting.',
        caption: 'One word for each file, instead of `isUploading`, `isError` and `isDone`. Two of them can **never** be true at once.',
        svg: `${B(14, 82, 100, 46, 'f-grey', ['check', R])}${A('M114 105 H156')}${B(160, 82, 120, 46, 'f-grey', ['waiting', 'd-mono d-bold'])}${A('M280 105 H352')}${T(316, 94, 'free', S + ' d-mid')}${B(356, 82, 120, 46, 'f-blue', ['sending', 'd-mono d-bold'])}${A('M476 92 L576 42', '-good')}${B(580, 16, 124, 42, 'f-green', ['done', 'd-mono d-bold'])}${A('M476 105 H576', '-bad')}${B(580, 84, 124, 42, 'f-red', ['failed', 'd-mono d-bold'])}${A('M476 118 L576 168')}${B(580, 150, 124, 42, 'f-orange', ['stopped', 'd-mono d-bold'])}${A('M580 180 H220 V132')}${T(390, 202, 'Try again, with the same key', S + ' d-mid')}${T(64, 152, 'refused:', S + ' d-mid')}${T(64, 170, 'say why', S + ' d-mid')}`
      },
      {
        id: 'pool', viewBox: '0 0 720 232', title: 'Groups of three, or three places',
        desc: 'Five files that need 8, 2, 2, 3 and 3 seconds. In groups of three, the second group only begins after the slowest of the first, at 8, and all is done at 11 seconds. With three places, crow and broom begin at 2, and all is done at 8.',
        caption: 'With `Promise.all` in groups, two places stand **empty** for six seconds because one photo is large.',
        svg: `${[['groups: 11 seconds', 24, [[0, 0, 8, 'turnip'], [1, 0, 2, 'straw'], [2, 0, 2, 'bucket'], [0, 8, 11, 'crow'], [1, 8, 11, 'broom']]], ['places: 8 seconds', 134, [[0, 0, 8, 'turnip'], [1, 0, 2, 'straw'], [2, 0, 2, 'bucket'], [1, 2, 5, 'crow'], [2, 2, 5, 'broom']]]].map(([n, y, bars]) => `${T(14, y + 40, n, 'd-bold d-small')}${bars.map(([r, a, b, t]) => B(180 + a * 48, y - 12 + r * 32, (b - a) * 48 - 4, 26, t === 'turnip' ? 'f-orange' : a ? 'f-green' : 'f-blue', [t, R])).join('')}`).join('')}${L('M180 116 H704', 'd-line d-dash')}`
      },
      {
        id: 'flicker', viewBox: '0 0 720 190', title: 'Why the zone flickers',
        desc: 'The pointer enters the zone: enter, counter 1. It moves onto the text in the zone: enter for the text, counter 2, then leave for the zone, counter 1. It moves back: enter, leave, 1. It leaves the zone: leave, 0. With true and false, the zone goes dark at the first leave.',
        caption: '"Left" also means: moved onto the **text** inside. So count how many elements the pointer is in.',
        svg: `${[['onto the zone', 'enter', '1', true], ['onto the text', 'enter, leave', '2, 1', false], ['back again', 'enter, leave', '2, 1', false], ['out', 'leave', '0', false]].map(([a, b, c, on], i) => { const x = 130 + i * 146; return `${T(x + 65, 24, a, 'd-bold d-small d-mid')}${T(x + 65, 48, b, M + ' d-mid')}${B(x, 62, 130, 36, i === 3 ? 'f-grey' : on ? 'f-green' : 'f-red', [on ? 'on' : 'off', R])}${B(x, 116, 130, 36, i === 3 ? 'f-grey' : 'f-green', [c, 'd-mono d-bold'])}`; }).join('')}${T(14, 85, 'true / false', R)}${T(14, 139, 'counter', R)}${T(420, 180, 'red: dark, although the pointer is inside', S + ' d-mid')}`
      },
      {
        id: 'hundred', viewBox: '0 0 720 172', title: 'What 100 % means',
        desc: 'The browser reports progress until all bytes are sent. Then the server checks the file, makes a small picture and stores it. Only then does the answer come: 200, or an error. In between, the bar shows Being checked, without a number.',
        caption: '100 % means: **sent**. Between that and the answer, the server is working, and it can still say no.',
        svg: `${B(14, 40, 380, 50, 'f-blue', ['sending, 0 to 99 %', 'd-bold d-small'])}${B(398, 40, 190, 50, 'f-yellow', ['being checked', 'd-bold d-small'], ['no number', S])}${B(592, 40, 114, 50, 'f-green', ['done', 'd-bold d-small'], ['answer 200', S])}${A('M396 126 V98')}${T(396, 146, 'upload.onprogress: 1', M + ' d-mid')}${A('M590 126 V98')}${T(620, 146, 'onload', M + ' d-mid')}${T(204, 24, 'the way there', S + ' d-mid')}${T(493, 24, 'in the server', S + ' d-mid')}`
      },
      {
        id: 'bytes', viewBox: '0 0 720 178', title: 'The name says one thing, the bytes another',
        desc: 'Three files. turnip.jpg with ff d8 ff is a JPEG. A program renamed to turnip.jpg begins with 4d 5a, but file.type says image/jpeg. A PDF without the right ending begins with 25 50 44 46.',
        caption: '`file.type` comes from the **ending** of the name. Whoever renames a program has an `image/jpeg`.',
        svg: `${['name', 'file.type', 'first bytes', 'really'].map((t, i) => T([90, 270, 440, 624][i], 22, t, 'd-bold d-small d-mid')).join('')}${[['turnip.jpg', 'image/jpeg', 'ff d8 ff', 'a JPEG', 'f-green'], ['turnip.jpg', 'image/jpeg', '4d 5a', 'a program', 'f-red'], ['entry', '(empty)', '25 50 44 46', 'a PDF', 'f-green']].map(([a, b, c, e, k], i) => { const y = 36 + i * 46; return `${B(14, y, 152, 36, 'f-grey', [a, M])}${B(180, y, 180, 36, 'f-grey', [b, M])}${B(374, y, 134, 36, 'f-blue', [c, M])}${A(`M508 ${y + 18} H538`)}${B(542, y, 164, 36, k, [e, 'd-bold d-small'])}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'five', viewBox: '0 0 720 190', title: 'Five photos of scarecrows',
      desc: 'Seven frames with the state of five files and three places. 1: three on their way, two waiting. 2: straw done, crow moves up. 3: bucket fails, broom moves up. 4: turnip at 100 percent, being checked. 5: crow stopped by the person. 6: bucket again. 7: four done, crow stopped.',
      svg: `<g class="step-frame" data-caption="Step 1: Zelda drops five photos. All pass the check. Three places are free, so three are on their way. Two wait.">${fr([['sending', '5 %'], ['sending', '20 %'], ['sending', '20 %'], ['waiting'], ['waiting']], 'three, and not one more')}</g>
        <g class="step-frame" data-caption="Step 2: straw.jpg is small and already done. Its place is free, and in the same moment crow.jpg moves up.">${fr([['sending', '25 %'], ['done'], ['sending', '80 %'], ['sending', '0 %'], ['waiting']], 'no place stays empty')}</g>
        <g class="step-frame" data-caption="Step 3: the connection of bucket.jpg breaks off. That also frees its place, and broom.jpg moves up. Whoever forgets this has a queue that gets stuck after three errors.">${fr([['sending', '60 %'], ['done'], ['failed', 'No connection.'], ['sending', '30 %'], ['sending', '0 %']], 'an error frees a place, too', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 4: turnip.jpg has been sent completely. The server still makes a small picture of it. The page says Being checked, and not 100 %.">${fr([['sending', 'being checked'], ['done'], ['failed', 'No connection.'], ['sending', '55 %'], ['sending', '40 %']], 'sent is not yet done')}</g>
        <g class="step-frame" data-caption="Step 5: Zelda sees that crow.jpg is blurred and presses Stop. The request is really broken off, not only hidden.">${fr([['done'], ['done'], ['failed', 'No connection.'], ['stopped'], ['sending', '75 %']], 'two places are free')}</g>
        <g class="step-frame" data-caption="Step 6: at bucket.jpg she presses Try again. It becomes waiting, and because a place is free, it starts at once, with the same key as before.">${fr([['done'], ['done'], ['sending', '10 %'], ['stopped'], ['sending', '95 %']], 'the server knows this key')}</g>
        <g class="step-frame" data-caption="Step 7: nothing is on its way any more. Now, and only now, a screen reader hears one sentence: 4 of 5 uploaded.">${fr([['done'], ['done'], ['done'], ['stopped'], ['done']], '4 of 5 uploaded.', 'd-good')}</g>`
    }],
    bigPicture: [
      'An uploader is three small programs that are often mixed into one. The first **takes** files, by button or by dropping, and refuses the wrong ones. The second is a **queue**: it knows the state of each file and makes sure that three are on their way. The third **draws** it all. Only the third needs React.',
      { figure: 'states' },
      'Why keep the queue outside? Because an upload is not a drawing. It runs for minutes, whatever is on the screen. If it is started by an effect or in a `setItems`, its life depends on when React draws. In a store, it is a plain function that one can test without a page.'
    ],
    stepsIntro: ['Zelda takes part in the scarecrow contest in Upper Thistle, and Hollis runs the page. Allowed are JPG, PNG and PDF up to 10 MB. A plan for 75 minutes: the queue with its tests (25), the sending with progress (10), button and list (15), dropping (10), checks and messages (10), focus and announcements (5). The tests ran in jsdom with React 19.3.1, and the sending against a small Node server on the same computer.'],
    steps: [
      {
        title: 'begin with the file button',
        body: [
          'An `<input type="file" multiple>` in a `<label>` can be used with a mouse, a finger, the keyboard and a screen reader. It is the way in that works for everybody. Dropping is a comfort on top of it, since nobody can drop with a keyboard, and hardly anybody on a phone.',
          'Do not hide the input with `display: none`, otherwise Tab no longer reaches it. Hide it visually, and show the focus on the label.',
          'After each choice comes `e.target.value = \'\'`. Otherwise nothing happens if somebody removes a photo and chooses the same one again: for the browser, nothing has changed. But make an array of the files **before**, because emptying the field empties its list as well.'
        ]
      },
      {
        title: 'check at once, and name each file',
        body: [
          'Type, size, empty, already in the list. Each refusal says the name, the reason and what is allowed: "straw.jpg has 12.5 MB. 10 MB are allowed." If four of five are fine, take the four.',
          '`accept` is only a hint. In the window for choosing, one can switch to "all files", and for dropping it does not apply at all. So your own check is needed in any case.',
          { figure: 'bytes' },
          'The type comes from the ending of the name. Anybody who wants to know better reads the first bytes, `file.slice(0, 8)`. This does not load the whole file. It protects against mistakes, not against attackers. They do not use your page.'
        ]
      },
      {
        title: 'build the queue with three places',
        body: [
          { figure: 'pool' },
          'The core is a function `next()`: as long as a place is free and somebody is waiting, start the next one. It is called when files are added, when somebody tries again, and in the `finally` of each upload. So it does not matter whether a file was finished, failed or was stopped: its place is free.',
          'Why a limit at all? With HTTP/1.1, browsers open only six connections to a server, and if six uploads use them all, the rest of the page has to wait. With HTTP/2 the connections are no problem, but forty uploads share one line, and none gets done. Then a break in the connection destroys forty half files instead of three.',
          { callout: { kind: 'warn', paras: ['Never start an upload inside of `setItems(list => ...)`. React calls such functions twice in Strict Mode, to find exactly these mistakes. In the test, three files became **six** uploads.'] } }
        ]
      },
      {
        title: 'send with progress',
        body: [
          { figure: 'hundred' },
          'Here the old `XMLHttpRequest` is still the right tool. Its `upload.onprogress` reports how many bytes have gone out. `fetch` has nothing like it. One can give it a stream and count what it takes out of it, but this only measures what the browser has **collected**, not what has been sent. And at the moment only Chrome can send streams.',
          'And 100 % is not the end. After it, the server checks and stores. So we show "Being checked", and a bar without a value, which moves without promising a number. Without this, large files seem to hang at 100 %.'
        ]
      },
      {
        title: 'stop, and try again',
        body: [
          'To stop means to break off the request: `controller.abort()`, and with it `xhr.abort()`. In the test with a file of 8 MB, our small server saw the connection break off after 3.9 MB. Only hiding the row would mean that 9 MB go on running through a mobile phone contract.',
          'A file that is still waiting has no request. It is easily forgotten: in many solutions, "Stop" does nothing there. And a late report of progress must not bring a stopped file back to life. So the queue looks at `signal.aborted` first.',
          'When trying again, the **same** key goes along. Perhaps the file had arrived, and only the answer was lost. Then the server answers "I have it already", and Zelda does not take part twice.',
          { stepper: 'five' }
        ]
      },
      {
        title: 'dropping, without flickering and without losing the page',
        body: [
          { figure: 'flicker' },
          'For a drop to be possible at all, `dragover` has to be prevented. This is strange, but it is the rule: without `preventDefault()` there is no `drop`.',
          'More important is the area **beside** the zone. If a file lands there, the browser does what it always does with files: it opens it. The page is gone, with everything that was typed or running. So `window` prevents `dragover` and `drop` as well, but only if files are being dragged. Text may still be dropped into a field.'
        ]
      },
      {
        title: 'say little, and keep the focus',
        body: [
          'A bar that moves from 1 to 100 in five files is five hundred changes. If the list were a live region, a screen reader would never stop talking. So only two things are announced: what was refused, and at the end "4 of 5 uploaded, 1 failed". Everything else can be read in the list.',
          'When "Stop" is pressed, this button disappears. The focus goes to the row. When a row is removed, the focus goes to the file button.',
          'And if somebody wants to leave the page while something is on its way, `beforeunload` asks. We set it only for as long as it is needed. A page that always asks is a nuisance.'
        ]
      }
    ],
    stepsAfter: [
      'What can be left out if the time gets short? The first bytes, the warning when leaving, the duplicates. What must not be missing is the queue with its limit, the button and the messages. Begin with the queue: it is the part that is asked about, and with a pretended `send` it can be tested in five minutes, long before there is a server.',
      'Small pictures of the photos are a nice addition: `URL.createObjectURL(file)` gives an address for an `<img>`. It keeps the whole file in memory until `URL.revokeObjectURL` is called. So call it when the row disappears.'
    ],
    staffIntro: 'A staff-level answer adds four points: where the bytes really go, very large files, what the server must not believe, and what one measures.',
    staffPoints: [
      { title: 'Past your own server', body: [
        'If every photo runs through your application server, it is busy with passing on bytes. The usual way: the page asks for a **signed address**, sends the file straight to the storage, and reports "done" afterwards. The signature fixes the size, the type and the place, and is valid for a few minutes.',
        'This changes the queue only in one place: `send` now has three steps. All else stays, because the queue does not know how something is sent. And remember the files that were sent but never reported. The storage needs a rule that clears them away.'
      ] },
      { title: 'Files of 2 GB', body: [
        'If a film breaks off at 95 %, nobody begins again. So it is cut into pieces, `file.slice(from, to)`, for example of 8 MB. Each piece is sent by itself and may be repeated by itself. After a break, one asks the server which pieces it has.',
        { callout: { kind: 'staff', paras: ['Do not invent this yourself. The open protocol tus does it, and so do the multipart uploads of the large storage services. Ask in an interview how large the files are. For photos, it would be too much, for films it is indispensable.'] } }
      ] },
      { title: 'The server believes nothing', body: [
        'Everything on this page can be avoided with one line in a terminal. So the server checks again: size while receiving, type by the content, and whether this person may do it at all. It gives the file a new name. `../../index.html` is a possible file name.',
        'It delivers files of other people from a **separate** domain, with `X-Content-Type-Options: nosniff`. An SVG is an image that can contain a script. That is why it is not on our list.'
      ] },
      { title: 'What you measure', body: [
        'How many uploads arrive, separately by size and by connection? How often does somebody press "Stop", and at which percentage? How many files are refused, and why? If a third of them are HEIC photos from phones, the right answer is not a better message, but to accept HEIC and convert it.'
      ] }
    ],
    walks: [
      { label: 'uploads.js: the queue', lang: 'js',
        code: `// uploads.js: a queue that never has more than \`limit\` files on their way
const MB = 1024 * 1024;
export const rules = { types: ['image/jpeg', 'image/png', 'application/pdf'], names: 'JPG, PNG or PDF', max: 10 * MB };

export function problem(file, items) {
  if (!rules.types.includes(file.type)) return \`\${file.name} is not a \${rules.names} file.\`;
  if (file.size > rules.max) return \`\${file.name} has \${(file.size / MB).toFixed(1)} MB. \${rules.max / MB} MB are allowed.\`;
  if (file.size === 0) return \`\${file.name} is empty.\`;
  if (items.some(i => i.file.name === file.name && i.file.size === file.size && i.file.lastModified === file.lastModified)) return \`\${file.name} is in the list already.\`;
  return null;
}

export function createUploads({ send, limit = 3 }) {
  let items = [];
  const running = new Map();                              // id -> AbortController
  const listeners = new Set();
  const publish = list => { items = list; listeners.forEach(tell => tell()); };
  const set = (id, part) => publish(items.map(i => (i.id === id ? { ...i, ...part } : i)));
  const find = id => items.find(i => i.id === id);

  function next() {
    while (running.size < limit) {
      const item = items.find(i => i.state === 'waiting');
      if (!item) return;
      run(item);
    }
  }

  async function run({ id, file }) {
    const control = new AbortController();
    running.set(id, control);
    set(id, { state: 'sending', percent: 0, why: null });
    const onProgress = part => { if (!control.signal.aborted) set(id, { percent: Math.floor(part * 100) }); };
    try {
      await send(file, { key: id, signal: control.signal, onProgress });
      set(id, { state: 'done', percent: 100 });
    } catch (error) {
      set(id, control.signal.aborted ? { state: 'stopped' } : { state: 'failed', why: error.message });
    } finally {
      running.delete(id);                                 // done, failed or stopped: the place is free
      next();
    }
  }

  return {
    add(files) {
      const refused = [];
      const added = [];
      for (const file of files) {
        const why = problem(file, [...items, ...added]);
        if (why) refused.push(why);
        else added.push({ id: crypto.randomUUID(), file, state: 'waiting', percent: 0, why: null });
      }
      publish([...items, ...added]);
      next();
      return refused;
    },
    stop(id) {
      if (running.has(id)) running.get(id).abort();
      else if (find(id)?.state === 'waiting') set(id, { state: 'stopped' });
    },
    again(id) { set(id, { state: 'waiting' }); next(); },
    remove(id) { running.get(id)?.abort(); publish(items.filter(i => i.id !== id)); },
    get: () => items,
    subscribe(tell) { listeners.add(tell); return () => listeners.delete(tell); }
  };
}`,
        notes: [
          '`running` has the number of places in use, and at the same time the switches to stop them.',
          '`next()` in the `finally` is the most important line. Without it, everything stops after the first three.',
          'If a file is removed while it is on its way, `set` simply finds nothing any more. Late answers do no harm.'
        ] },
      { label: 'xhrSend.js: one file with progress', lang: 'js',
        code: `// xhrSend.js: one file to the server, with progress and a way to stop
export const xhrSend = url => (file, { key, signal, onProgress }) => new Promise((resolve, reject) => {
  const xhr = new XMLHttpRequest();
  const body = new FormData();
  body.append('file', file);

  xhr.upload.onprogress = e => { if (e.lengthComputable) onProgress(e.loaded / e.total); };
  xhr.onload = () => {
    if (xhr.status >= 200 && xhr.status < 300) return resolve();
    reject(new Error(xhr.status === 413 ? 'The server says: too large.' : \`The server answered with \${xhr.status}.\`));
  };
  xhr.onerror = () => reject(new Error('No connection.'));
  xhr.ontimeout = () => reject(new Error('It took too long.'));
  xhr.onabort = () => reject(new Error('Stopped.'));
  signal.addEventListener('abort', () => xhr.abort());

  xhr.open('POST', url);
  xhr.timeout = 5 * 60_000;
  xhr.setRequestHeader('Idempotency-Key', key);
  xhr.send(body);
});`,
        notes: [
          'Do not set `Content-Type` yourself for `FormData`. The browser adds a boundary to it, and without that the server cannot read it.',
          'Against the small Node server: the key arrived, 413 became "The server says: too large.", and when stopping, the server saw a broken connection.'
        ] },
      { label: 'Uploader.jsx: zone, button, list', lang: 'jsx',
        code: `import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { rules } from './uploads';

const words = { waiting: 'Waiting', done: 'Uploaded', stopped: 'Stopped' };

function Row({ item, uploads, onRemoved }) {
  const { id, file, state, percent, why } = item;
  const busy = state === 'waiting' || state === 'sending';
  const row = useRef(null);
  return (
    <li ref={row} tabIndex={-1}>
      <span>{file.name}</span>{' '}
      <span>{state === 'sending' ? (percent < 100 ? \`\${percent} %\` : 'Being checked…') : state === 'failed' ? why : words[state]}</span>
      {state === 'sending' && <progress max={100} value={percent < 100 ? percent : undefined} aria-label={\`Progress of \${file.name}\`} />}
      {busy && <button type="button" aria-label={\`Stop \${file.name}\`} onClick={() => { row.current.focus(); uploads.stop(id); }}>Stop</button>}
      {(state === 'failed' || state === 'stopped') &&
        <button type="button" aria-label={\`Try \${file.name} again\`} onClick={() => { row.current.focus(); uploads.again(id); }}>Try again</button>}
      {!busy && <button type="button" aria-label={\`Remove \${file.name}\`} onClick={() => { onRemoved(); uploads.remove(id); }}>Remove</button>}
    </li>
  );
}

export function Uploader({ uploads }) {
  const items = useSyncExternalStore(uploads.subscribe, uploads.get, uploads.get);
  const [refused, setRefused] = useState([]);
  const [over, setOver] = useState(0);                         // how many elements the pointer is inside of
  const input = useRef(null);
  const count = state => items.filter(i => i.state === state).length;
  const open = count('waiting') + count('sending');

  useEffect(() => {                                            // a file dropped next to the zone would replace the page
    const keep = e => { if (e.dataTransfer.types.includes('Files')) e.preventDefault(); };
    window.addEventListener('dragover', keep);
    window.addEventListener('drop', keep);
    return () => { window.removeEventListener('dragover', keep); window.removeEventListener('drop', keep); };
  }, []);

  useEffect(() => {
    if (!open) return;
    const warn = e => e.preventDefault();                      // "Leave the page?"
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [open > 0]);

  const take = files => setRefused(uploads.add([...files]));

  return (
    <section aria-label="Upload files">
      <div className={over ? 'zone over' : 'zone'}
        onDragEnter={() => setOver(n => n + 1)}
        onDragLeave={() => setOver(n => n - 1)}
        onDrop={e => { e.preventDefault(); setOver(0); take(e.dataTransfer.files); }}>
        <p>Drop files here, or</p>
        <label>Choose files
          <input ref={input} type="file" multiple accept={rules.types.join(',')}
            onChange={e => { take(e.target.files); e.target.value = ''; }} />
        </label>
        <p>{rules.names}, up to 10 MB each</p>
      </div>
      <div role="alert">{refused.map((text, i) => <p key={i}>{text}</p>)}</div>
      <ul aria-label="Files">
        {items.map(item => <Row key={item.id} item={item} uploads={uploads} onRemoved={() => input.current.focus()} />)}
      </ul>
      <p role="status">{items.length > 0 && open === 0 && \`\${count('done')} of \${items.length} uploaded\${count('failed') ? \`, \${count('failed')} failed\` : ''}.\`}</p>
    </section>
  );
}`,
        notes: [
          'The component gets the queue handed to it. So the uploads go on running when somebody changes the page inside the app.',
          '`value={undefined}` makes the `<progress>` a bar without a number: "it is working, I do not know how long".'
        ] },
      { label: 'Uploader.test.jsx: seven tests', lang: 'jsx',
        code: `import { render, screen, cleanup, act, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test } from 'vitest';
import { createUploads, problem } from './uploads';
import { Uploader } from './Uploader';

afterEach(cleanup);

const MB = 1024 * 1024;
const file = (name, size = 100, type = 'image/jpeg') => Object.defineProperty(new File(['x'], name, { type, lastModified: 1 }), 'size', { value: size });
const five = ['turnip.jpg', 'straw.jpg', 'bucket.jpg', 'crow.jpg', 'broom.jpg'].map(n => file(n));
const settle = () => act(() => new Promise(r => setTimeout(r)));

// a server that we hold in our hands: it answers when we say so
function hand() {
  const calls = [];
  const send = (f, o) => new Promise((ok, fail) => {
    calls.push({ name: f.name, ok, fail: why => fail(new Error(why)), ...o });
    o.signal.addEventListener('abort', () => fail(new Error('Stopped.')));
  });
  return { calls, send, names: () => calls.map(c => c.name) };
}
const states = uploads => uploads.get().map(i => i.state).join(' ');

test('three at a time, and a free place is used at once, also after a failure', async () => {
  const server = hand();
  const uploads = createUploads(server);
  uploads.add(five);
  expect(states(uploads)).toBe('sending sending sending waiting waiting');
  server.calls[1].fail('No connection.');
  await settle();
  expect(states(uploads)).toBe('sending failed sending sending waiting');
  server.calls[0].ok();
  await settle();
  expect(server.names()).toEqual(['turnip.jpg', 'straw.jpg', 'bucket.jpg', 'crow.jpg', 'broom.jpg']);
});

test('refused before anything is sent, with a reason for each file', () => {
  expect(problem(file('a.mov', 5, 'video/quicktime'), [])).toMatch('a.mov is not a JPG, PNG or PDF file.');
  expect(problem(file('a.jpg', 10 * MB), [])).toBe(null);
  expect(problem(file('a.jpg', 12.5 * MB), [])).toBe('a.jpg has 12.5 MB. 10 MB are allowed.');
  expect(problem(file('a.jpg', 0), [])).toBe('a.jpg is empty.');
  expect(problem(five[0], [{ file: five[0] }])).toBe('turnip.jpg is in the list already.');
});

test('stopping: one on its way, one still waiting, and progress that comes too late', async () => {
  const server = hand();
  const uploads = createUploads(server);
  uploads.add(five);
  const [first, , , fourth] = uploads.get();
  uploads.stop(fourth.id);
  uploads.stop(first.id);
  server.calls[0].onProgress(0.9);
  await settle();
  expect(states(uploads)).toBe('stopped sending sending stopped sending');
  expect(uploads.get()[0].percent).toBe(0);
  uploads.remove(first.id);
  expect(uploads.get()).toHaveLength(4);
});

test('trying again sends the same key', async () => {
  const server = hand();
  const uploads = createUploads(server);
  uploads.add([five[0]]);
  server.calls[0].fail('No connection.');
  await settle();
  uploads.again(uploads.get()[0].id);
  expect(server.calls).toHaveLength(2);
  expect(server.calls[1].key).toBe(server.calls[0].key);
});

test('choosing with the button: percent, being checked, uploaded', async () => {
  const user = userEvent.setup();
  const server = hand();
  render(<Uploader uploads={createUploads(server)} />);
  await user.upload(screen.getByLabelText('Choose files'), [five[0]]);
  act(() => server.calls[0].onProgress(0.42));
  expect(screen.getByText('42 %')).toBeTruthy();
  expect(screen.getByRole('progressbar', { name: 'Progress of turnip.jpg' }).value).toBe(42);
  act(() => server.calls[0].onProgress(1));
  expect(screen.getByText('Being checked…')).toBeTruthy();
  expect(screen.getByRole('status').textContent).toBe('');
  server.calls[0].ok();
  await settle();
  expect(screen.getByRole('status').textContent).toBe('1 of 1 uploaded.');
});

test('dropping: the zone lights up without flickering, and wrong files are named', async () => {
  render(<Uploader uploads={createUploads(hand())} />);
  const inside = screen.getByText('Drop files here, or');
  const zone = inside.parentElement;
  fireEvent.dragEnter(zone);
  fireEvent.dragEnter(inside);                             // the pointer moves onto the text:
  fireEvent.dragLeave(zone);                               // the zone reports "left"
  expect(zone.className).toBe('zone over');
  fireEvent.drop(zone, { dataTransfer: { types: ['Files'], files: [five[0], file('film.mov', 96 * MB, 'video/quicktime')] } });
  expect(zone.className).toBe('zone');
  expect(screen.getByRole('alert').textContent).toBe('film.mov is not a JPG, PNG or PDF file.');
  expect(within(screen.getByRole('list', { name: 'Files' })).getAllByRole('listitem')).toHaveLength(1);
});

test('a drop next to the zone does not open the file, and the focus is never lost', async () => {
  const user = userEvent.setup();
  render(<Uploader uploads={createUploads(hand())} />);
  expect(fireEvent.drop(document.body, { dataTransfer: { types: ['Files'], files: [five[0]] } })).toBe(false);   // prevented
  expect(fireEvent.drop(document.body, { dataTransfer: { types: ['text/plain'], files: [] } })).toBe(true);      // text may be dropped
  await user.upload(screen.getByLabelText('Choose files'), [five[0]]);
  await user.click(screen.getByRole('button', { name: 'Stop turnip.jpg' }));
  await settle();
  expect(document.activeElement).toBe(screen.getByRole('listitem'));
  await user.click(screen.getByRole('button', { name: 'Remove turnip.jpg' }));
  expect(document.activeElement).toBe(screen.getByLabelText('Choose files'));
});`,
        notes: [
          '`hand()` is a server that only answers when the test says so. That makes "three at a time" a matter of counting and not of waiting.',
          'Eleven parts were broken on purpose, among them the limit, the freeing of the place, the counter of the zone, the drop beside it and the key. A test failed each time. Vitest and Testing Library were replaced by a small stand-in.'
        ] },
      { label: 'kind.js: what a file really is', lang: 'js',
        code: `const starts = { 'image/jpeg': 'ff d8 ff', 'image/png': '89 50 4e 47', 'application/pdf': '25 50 44 46' };

// read its first bytes, not its name
export async function realType(file) {
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const hex = [...bytes].map(b => b.toString(16).padStart(2, '0')).join(' ');
  return Object.keys(starts).find(type => hex.startsWith(starts[type])) ?? 'unknown';
}

await realType(new File(['MZ a program'], 'turnip.jpg', { type: 'image/jpeg' }));   // 'unknown'
await realType(new File(['%PDF-1.7'], 'entry'));                                    // 'application/pdf'`,
        notes: [
          '`slice` copies nothing. Only `arrayBuffer()` reads, and here it is 8 bytes, even for a film of 2 GB.'
        ] }
    ],
    demos: [
      {
        title: 'The queue at work',
        intro: 'Nothing is really sent here, a clock pretends to be the server. Add photos, change the number of places, stop, try again.',
        markup: `<div class="demo-controls"><button type="button" class="fu-add">Add five photos</button><button type="button" class="fu-film">Add a film</button><label>Places <select class="fu-limit"><option>1</option><option>2</option><option selected>3</option><option>6</option></select></label><label><input type="checkbox" class="fu-bad"> the connection breaks off</label></div>
          <div class="demo-stage"><ul class="fu-list" aria-label="Files" tabindex="-1"></ul></div><p class="demo-readout fu-read" aria-live="polite"></p>`,
        css: '.fu-list{list-style:none;margin:0;padding:0;min-height:120px}.fu-row{display:grid;grid-template-columns:7.5em 1fr auto;gap:10px;align-items:center;padding:6px 8px;border:1px solid var(--line);border-radius:8px;margin-bottom:6px}.fu-row:focus{outline:3px solid #7cc4ff}.fu-row progress{width:100%}.fu-row .fu-no{color:#ff9d9d}.fu-row .fu-yes{color:#7ee2a0}:root[data-theme="light"] .fu-row .fu-no{color:#a11d1d}:root[data-theme="light"] .fu-row .fu-yes{color:#116932}:root[data-theme="light"] .fu-row:focus{outline-color:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s), names = ['turnip', 'straw', 'bucket', 'crow', 'broom'], sizes = [40, 12, 14, 20, 18]; let items = [], n = 0, clock = null, most = 0; const rows = new Map();
          const say = t => G.put($('.fu-read'), t), sending = () => items.filter(i => i.state === 'sending').length;
          function next() { const limit = +$('.fu-limit').value; let i; while (sending() < limit && (i = items.find(x => x.state === 'waiting'))) { i.state = 'sending'; i.done = 0; paint(i); } most = Math.max(most, sending()); if (!clock && sending()) clock = setInterval(tick, 100); }
          function end(i, state) { i.state = state; paint(i); next(); if (!sending() && clock) { clearInterval(clock); clock = null; const c = s => items.filter(x => x.state === s).length; say(`${c('done')} of ${items.length} uploaded${c('failed') ? `, ${c('failed')} failed` : ''}. At most ${most} at a time.`); most = 0; } }
          function tick() { for (const i of items.filter(x => x.state === 'sending')) { i.done++; if ($('.fu-bad').checked && i.done === 6) end(i, 'failed'); else if (i.done >= i.size + 8) end(i, 'done'); else paint(i); } }
          function paint(i) {
            const r = rows.get(i.id), percent = Math.min(100, Math.floor(i.done / i.size * 100)), now = i.state === 'sending' ? (percent < 100 ? 'number' : 'check') : i.state; if (r.now !== now) {
              r.now = now; const act = (t, f, label) => { const b = G.el('button', { type: 'button', 'aria-label': label }, t); b.addEventListener('click', f); return b; }; const busy = i.state === 'waiting' || i.state === 'sending'; if (r.li.contains(document.activeElement)) r.li.focus();
              G.put(r.mid, now === 'number' ? r.bar = G.el('progress', { max: '100', 'aria-label': 'Progress of ' + i.name }) : now === 'check' ? 'Being checked...' : G.el('span', { class: i.state === 'failed' ? 'fu-no' : i.state === 'done' ? 'fu-yes' : '' }, { waiting: 'Waiting', done: 'Uploaded', failed: 'No connection.', stopped: 'Stopped' }[i.state]));
              G.put(r.end, [busy ? act('Stop', () => { end(i, 'stopped'); say(`${i.name} was stopped.`); }, 'Stop ' + i.name) : '', i.state === 'failed' || i.state === 'stopped' ? act('Try again', () => { i.state = 'waiting'; i.done = 0; paint(i); next(); }, `Try ${i.name} again`) : '', ' ', busy ? '' : act('Remove', () => { items = items.filter(x => x !== i); r.li.remove(); rows.delete(i.id); $('.fu-add').focus(); }, 'Remove ' + i.name)]);
            }
            if (now === 'number') r.bar.value = percent;
          }
          $('.fu-add').addEventListener('click', () => { const round = Math.floor(n / 5); names.forEach((name, k) => { const i = { id: ++n, name: name + (round ? '-' + (round + 1) : '') + '.jpg', size: sizes[k], done: 0, state: 'waiting' }, mid = G.el('div', {}), end = G.el('div', {}), li = G.el('li', { class: 'fu-row', tabindex: '-1' }, G.el('span', {}, i.name), mid, end); items.push(i); rows.set(i.id, { li, mid, end }); $('.fu-list').append(li); paint(i); }); next(); say(`Five photos added, ${sending()} on their way.`); });
          $('.fu-film').addEventListener('click', () => say('film.mov is not a JPG, PNG or PDF file.')); $('.fu-limit').addEventListener('change', next); say('The list is empty.');
        },
        read: 'Watch how a waiting file moves up when another one is done, fails or is stopped. The large photo keeps its place, and the others go past it.'
      },
      {
        title: 'What is this file really?',
        intro: 'Choose any file. It stays on your device: only its first eight bytes are read, here on the page. Or take the false photo.',
        markup: `<div class="demo-controls"><label>Choose a file <input type="file" class="kd-file"></label><button type="button" class="kd-false">Take the false photo</button></div>
          <div class="demo-stage"><dl class="kd-out"></dl></div><p class="demo-readout kd-read" aria-live="polite"></p>`,
        css: '.kd-out{display:grid;grid-template-columns:auto 1fr;gap:6px 16px;margin:0}.kd-out dd{margin:0;overflow-wrap:anywhere;font-family:ui-monospace,monospace}',
        js(root, G) {
          const $ = s => root.querySelector(s), starts = { 'image/jpeg': 'ff d8 ff', 'image/png': '89 50 4e 47', 'application/pdf': '25 50 44 46', 'image/gif': '47 49 46 38', 'application/zip': '50 4b 03 04' };
          async function show(file) {
            const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer()), hex = [...bytes].map(b => b.toString(16).padStart(2, '0')).join(' '), real = Object.keys(starts).find(t => hex.startsWith(starts[t])) || 'unknown';
            G.put($('.kd-out'), [['name', file.name], ['size', `${file.size.toLocaleString('en-GB')} bytes`], ['file.type', file.type || '(empty)'], ['first bytes', hex], ['really', real]].flatMap(([a, b]) => [G.el('dt', {}, a), G.el('dd', {}, b)]));
            G.put($('.kd-read'), real === 'unknown' ? (file.type in starts ? `The name says ${file.type}, but the bytes do not fit.` : 'These bytes are not in our small list.') : real === file.type ? 'Name and content fit together.' : `The browser says ${file.type || 'nothing'}, the content says ${real}.`);
          }
          $('.kd-file').addEventListener('change', e => { const f = e.target.files[0]; if (f) show(f); }); $('.kd-false').addEventListener('click', () => show(new File(['MZ I am a program'], 'turnip.jpg', { type: 'image/jpeg' }))); G.put($('.kd-read'), 'No file chosen yet.');
        },
        read: 'Rename a text file to `.png` and choose it: `file.type` believes the name. A Word file is a ZIP archive inside, so its bytes say `application/zip`.'
      }
    ],
    mistakes: [
      { wrong: 'Only a drop zone, no button.', right: 'Without a mouse, nobody can use it. The file button comes first.' },
      { wrong: 'Groups with `Promise.all`.', right: 'One large file holds up everybody. Fill each free place at once.' },
      { wrong: 'After an error, the place is not freed.', right: 'After three errors the queue stands still. Free it in the `finally`.' },
      { wrong: 'Starting uploads inside of `setItems`.', right: 'In Strict Mode, everything goes out twice.' },
      { wrong: 'At 100 % it says "Done".', right: 'It has been sent. It is done when the server has answered.' },
      { wrong: '`dragleave` switches the light off.', right: 'It also comes when moving onto the text. Count enter and leave.' },
      { wrong: '"Upload failed" for five files.', right: 'Name the file and the reason, for each one.' }
    ],
    say: [
      'I separate three things: taking and checking files, a queue, and drawing. The queue lives in a small store outside of React, because an upload should not depend on when something is drawn. Each file has one state: waiting, sending, done, failed or stopped.',
      'The queue has three places. A function called next starts waiting files as long as a place is free. I call it when something is added and in the finally of each upload, so that errors and stopping free the place as well. With groups and Promise.all, one large file would hold up the rest.',
      'For the progress I use XMLHttpRequest, because fetch does not report it. 100 % only means that everything was sent, so I show "being checked" until the answer comes. For stopping I break off the request, and when trying again I send the same key.',
      'A normal file button is the way in for everybody, dropping comes on top. I count enter and leave against the flicker, and I prevent the browser from opening files that are dropped beside the zone. The checks in the browser are a kindness. The server checks everything again.'
    ],
    follow: [
      ['Would you repeat failed uploads automatically?', 'For a lost connection and for 5xx yes, two or three times, with growing pauses and a little chance in them, so that not all browsers come back at the same moment. For 4xx no: a file that is too large does not get smaller. During this time, the row says "Trying again". Only after the last attempt does it become failed. And if `navigator.onLine` is false, I wait for the event `online`.'],
      ['How do you pause an upload?', 'With one request, not at all: one can only break it off and begin again. Real pausing needs pieces. Then "pause" means: finish the current piece or break it off, and send no further one. Afterwards one asks the server what it has, and goes on from there.'],
      ['Can the uploads go on when the tab is closed?', 'Not with this code. There is the Background Fetch API, but not in all browsers. For most products the honest way is better: `beforeunload` warns, and for large files, pieces make it possible to go on later. If the file was written to the browser\'s own storage before, not even the choosing has to be repeated.'],
      ['Can the browser make the photos smaller first?', 'Yes, and it is often the greatest gain. Load the picture with `createImageBitmap`, draw it on a canvas in the wanted size and write it out as JPEG or WebP. Best of all in a worker, so that the page does not freeze. A phone photo of 5 MB often becomes a few hundred KB. But mention that information like the place and the time in the photo is lost, which can be wanted or not.'],
      ['How do you handle a whole folder?', 'With the button by the attribute `webkitdirectory`, then the list contains all files with their paths. For dropping there is `webkitGetAsEntry()`, with which one walks through the folders. Then a thousand files can arrive at once, so I would show a summary instead of a thousand rows, and list only errors.']
    ],
    quiz: [
      ['Five files need 8, 2, 2, 3 and 3 seconds, with three places. How long does it take?', 'Eight seconds. In groups of three it would be eleven.'],
      ['Where is `next()` called?', 'When adding, when trying again, and in the `finally` of each upload.'],
      ['What does 100 % in `upload.onprogress` mean?', 'All bytes have been sent. The server has not answered yet.'],
      ['What happens if `dragover` is not prevented?', 'The browser allows no drop.'],
      ['Somebody removes a photo and chooses the same one again. Nothing happens. Why?', 'The value of the input has not changed. Empty it after each choice.'],
      ['Where does `file.type` come from?', 'From the ending of the name. The content was not looked at.'],
      ['Why send the same key when trying again?', 'If the first attempt had arrived after all, the server recognises it.']
    ],
    takeaways: [
      'The file button first, dropping on top.',
      'One state for each file.',
      'A queue outside of React, and every ending frees a place.',
      '`XMLHttpRequest` for progress, and 100 % is only "sent".',
      'Stopping breaks off the request.',
      'Prevent dropping beside the zone.',
      'Name each refused file, with the reason.',
      'The server checks everything again.'
    ],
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
      ['tus: resumable uploads', 'https://tus.io/protocols/resumable-upload']
    ],
    portal: {
      good: [
        'Queue in a store outside React with one state per file. `next()` fills free places up to the limit and runs in the `finally` of every upload, so done, failed and stopped all free a place. Never start uploads inside a state updater.',
        '`XMLHttpRequest.upload.onprogress` for progress; 100 % means sent, not accepted. Real file button first, drop zone on top: count enter/leave, prevent `dragover`/`drop` on `window`. Client checks are a kindness, the server repeats them.'
      ],
      code: { lang: 'js', tags: ['queue', 'concurrency', 'file upload', 'machine coding'], src: "function next() {\n  while (running.size < limit) {\n    const item = items.find(i => i.state === 'waiting');\n    if (!item) return;\n    run(item);\n  }\n}\nasync function run({ id, file }) {\n  const control = new AbortController();\n  running.set(id, control);\n  set(id, { state: 'sending' });\n  try { await send(file, { key: id, signal: control.signal }); set(id, { state: 'done' }); }\n  catch (e) { set(id, { state: control.signal.aborted ? 'stopped' : 'failed', why: e.message }); }\n  finally { running.delete(id); next(); }   // every ending frees a place\n}" }
    }
  });
})();
