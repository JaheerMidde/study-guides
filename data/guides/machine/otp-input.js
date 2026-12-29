(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('otp-input', {
    schema: 3,
    id: 'otp-input',
    track: 'machine',
    order: 16,
    level: 'Medium',
    title: 'OTP / Verification Code Input',
    concepts: ['react', 'forms', 'accessibility', 'focus management', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '40 min', needs: ['Moves forward and back between boxes', 'Pasting the whole code works', 'Phone autofill works', 'One clear label and error'], hints: ['Keep one array of digits in state.', 'Write one function that spreads a string over the boxes from a given index. Use it for typing and for pasting.', 'Backspace in an empty box moves the focus to the previous box and clears that one.'] },
    goal: 'After this guide you can build an input with six boxes for a code, in which typing, deleting, pasting and the suggestion of the phone work.',
    ask: ['Build an input for a **six-digit code**, one box for each digit.', 'What happens when somebody **pastes** the whole code?', 'How does **Backspace** behave in an empty box?', 'What does somebody hear who **cannot see** the boxes?'],
    plain: 'You get a code by text message and type it into six small boxes. What looks simple has many small traps.',
    start: {
      know: 'You know controlled inputs, refs and the focus.',
      need: 'The boxes should feel like **one** field. The trick is a single small function that spreads digits over the boxes. Typing, pasting and the phone all use it.'
    },
    words: [
      ['OTP', 'One-time password: a code that is valid only once.'], ['Autofill', 'The phone suggests the code from the message.'], ['inputMode', 'Decides which keyboard a phone shows.'], ['Clipboard', 'Where copied text is.'], ['Paste event', 'Happens when somebody pastes.'], ['fieldset', 'Groups fields that belong together.'], ['legend', 'The name of the group.'], ['Spread', 'Here: distribute the digits over the boxes.']
    ],
    big: [
      { stepper: 'spread' },
      { ordered: ['Six boxes, one array in the state.', 'One function that spreads digits.', 'After each digit, move the focus on.', 'Backspace goes back.', 'Full? Then report the code.', 'One name for all six.'] }
    ],
    lesson: [
      {
        title: 'First ask: one field or six?',
        body: [
          { word: ['OTP', 'Such a code is six digits long, sometimes with a zero at the beginning.'] },
          'The simplest solution is **one** normal field. Then pasting, deleting and the suggestion work by themselves:',
          { code: { label: 'often the best answer', lang: 'html', src: "<label for=\"code\">Code from the message</label>\n<input id=\"code\" inputmode=\"numeric\" autocomplete=\"one-time-code\" maxlength=\"6\">" } },
          { word: ['inputMode', '`numeric` shows the number keyboard on phones.'] },
          { word: ['Autofill', 'With `autocomplete="one-time-code"` the phone suggests the code from the message.'] },
          'Say this in the interview. If six boxes are required, you go on.',
          { think: { q: 'Why not `type="number"`?', a: 'A code is not a number. From 048213 you would get 48213. And you would get arrows for up and down.' } }
        ]
      },
      {
        title: 'The function that spreads digits',
        body: [
          'The state is an array: `[\'1\', \'2\', \'\', \'\', \'\', \'\']`.',
          { word: ['Spread', 'The function gets the boxes, a place and a text. It takes only the digits and puts them into the boxes from there on.'] },
          { play: { id: 'spread', title: 'Try it: spread', js: "function spread(boxes, at, text) {\n  const digits = text.replace(/\\D/g, '');          // only digits\n  const next = [...boxes];\n  let i = at;\n  for (const digit of digits) {\n    if (i >= next.length) break;\n    next[i++] = digit;\n  }\n  return { next, focus: Math.min(i, next.length - 1) };\n}\n\nconst empty = ['', '', '', '', '', ''];\nconsole.log(spread(empty, 0, '7'));\nconsole.log(spread(empty, 0, '123 456'));\nconsole.log(spread(['1', '2', '', '', '', ''], 2, '9x9'));\nconsole.log(spread(empty, 4, '12345'));", task: 'What does `Your code: 482913` give? Try it.' } },
          { figure: 'ways' },
          { lines: { title: 'The parts', lang: 'js', rows: [
            ['/\\D/g', 'Everything that is not a digit. It is removed.'],
            ['next[i++] = digit', 'Put it in, then one further.'],
            ['focus', 'Where the focus goes afterwards.']
          ] } },
          { think: { q: 'Why does the function return a new array?', a: 'So that React notices that something has changed. The old array remains untouched.' } }
        ]
      },
      {
        title: 'Type forwards',
        body: [
          'In each box, `onChange` calls the function. Then the focus moves on.',
          'A box that already contains a digit should be **replaced**, not extended. So we select the content as soon as the box gets the focus: `onFocus={e => e.target.select()}`.',
          '**Do not** set `maxLength={1}`. If the phone enters the whole code into the first box, `maxLength` would cut it to one digit.',
          { demo: 0 },
          { think: { q: 'Without `maxLength`, two digits can stand in a box for a moment. Is this a problem?', a: 'No. `onChange` sees "48", spreads both digits, and React then draws one in each box.' } }
        ]
      },
      {
        title: 'Backspace and arrow keys',
        body: [
          'In a **full** box, Backspace deletes the digit. The browser does that. In an **empty** one, nothing would happen. People expect that it goes back and deletes there:',
          { table: { title: 'The keys', head: ['Key', 'Box', 'What happens'], rows: [['Backspace', 'full', 'the digit is deleted, the focus stays'], ['Backspace', 'empty', 'one back, and delete the digit there'], ['arrow left, right', 'any', 'only move']] } },
          { code: { label: 'onKeyDown', lang: 'jsx', src: "if (event.key === 'Backspace' && boxes[index] === '' && index > 0) {\n  event.preventDefault();\n  change(index - 1, '');         // empty the previous one\n  refs.current[index - 1].focus();\n}" } },
          { think: { q: 'With this, how often do you have to press to delete six digits?', a: 'Six times if the last box is full: delete, then five times back and delete.' } }
        ]
      },
      {
        title: 'Paste the whole code',
        body: [
          { word: ['Clipboard', 'Many copy the code from a mail. Often with a space: "482 913".'] },
          { word: ['Paste event', 'We read the text ourselves and spread it, always from the first box on:'] },
          { code: { label: 'onPaste', lang: 'jsx', src: "function onPaste(event) {\n  event.preventDefault();\n  fill(0, event.clipboardData.getData('text'));\n}" } },
          'Never forbid pasting. It does not make anything safer, and it hurts people who cannot type well.',
          { think: { q: 'Why from box 0 on, even if the cursor is in box 3?', a: 'Whoever pastes has the whole code. From box 3 on, half of it would be lost.' } }
        ]
      },
      {
        title: 'How does the phone know the code?',
        body: [
          'You get a text message, and above the keyboard appears "482913 from Messages". One tap, and it is filled in. Where does this come from?',
          { list: ['**iPhone:** the system reads the message, finds the number, and offers it at a field with `autocomplete="one-time-code"`. You do not program anything.', '**Android with Chrome:** the page can ask for the message itself. This is called WebOTP. The person sees a question and has to agree.'] },
          'For the second way, the message must have a fixed form. The last line says for which website the code is:',
          { code: { label: 'the text message', lang: 'text', src: "Your code is 482913.\n\n@shop.example #482913", notes: ['The address after `@` protects people. A page with another address does not get the code, even if somebody was led there by a false link.'] } },
          { lines: { title: 'asking for the message', lang: 'js', rows: [
            ["if ('OTPCredential' in window) {", 'Does this browser know it? Safari and Firefox do not.'],
            ['  const ac = new AbortController();', 'With this we stop waiting later.'],
            ["  navigator.credentials.get({ otp: { transport: ['sms'] }, signal: ac.signal })", 'Wait for a message that fits this site.'],
            ['    .then(otp => fill(0, otp.code))', 'The person has agreed. Spread the digits.'],
            ['    .catch(() => {});', 'Refused or stopped. Then they simply type.'],
            ["  form.addEventListener('submit', () => ac.abort());", 'Typed by hand and sent: no longer wait.'],
            ['}', 'Without it the field works as always.']
          ] } },
          'In both cases the **whole** code arrives in one field at once. So this only works if your function spreads digits. This is the reason why we built it like that.',
          { think: { q: 'Is a code by text message very safe?', a: 'Better than only a password, but not perfect. Messages can be redirected, and a false page can ask for the code. An app or a passkey is safer. A passkey cannot be typed into a false page at all.' } }
        ]
      },
      {
        title: 'One name for six boxes',
        body: [
          'Without names, a screen reader says "edit, edit, edit …".',
          { word: ['fieldset', 'Groups the boxes.'] },
          { word: ['legend', 'Gives the group a name: "Code from the message". Each box additionally says which one it is: "Digit 1 of 6".'] },
          'When the last box is full, we report the code once. If it is **wrong**: empty the boxes, focus on the first one, and a message in `role="alert"`. If only the **connection** failed: leave the digits and offer to try again.',
          { demo: 1 },
          { think: { q: 'Where do you call `onComplete`? In an effect that watches the boxes?', a: 'Better not. In the function that has filled the last box. An effect could run several times.' } }
        ]
      },
      {
        title: 'Send by itself, or with a button?',
        body: [
          'The sixth digit is typed. Should the form be sent at once? Many apps do it, and it feels quick. But there are traps:',
          { table: { title: 'Sending by itself', head: ['Situation', 'What goes wrong', 'What to do'], rows: [
            ['the last digit is a typing mistake', 'an attempt is lost, and there are only five', 'allow a correction: do not send the same boxes while somebody is changing them'],
            ['somebody corrects digit 3 of a full code', 'it is sent after each change', 'send only when the boxes become **full**, not at each change'],
            ['the answer is slow', 'a second code is sent in the meantime', 'lock while checking'],
            ['a screen reader is reading', 'the page changes without a warning', 'announce "Checking the code"']
          ] } },
          'A good compromise: send automatically when the code was **pasted or filled in** as a whole. There are no typing mistakes in it. And also when the last empty box was typed. But always keep the button "Check" too.',
          { play: { id: 'full', title: 'Try it: when is it sent?', task: 'Type a wrong digit, correct it, and look at how often it is sent.', js: "let boxes = ['', '', '', ''];\nlet checking = false, sent = [];\n\nfunction change(i, digit) {\n  const wasFull = boxes.every(b => b !== '');\n  boxes = boxes.with(i, digit);\n  const isFull = boxes.every(b => b !== '');\n  if (isFull && !wasFull && !checking) { checking = true; sent.push(boxes.join('')); }   // only at the change to \"full\"\n}\n\nchange(0, '4'); change(1, '8'); change(2, '2');\nconsole.log('three digits, sent:', sent);\nchange(3, '9');\nconsole.log('four digits, sent: ', sent);\nchange(3, '1');                                  // a correction while it is being checked\nconsole.log('correction, sent:  ', sent);\nchecking = false;                                // the server said: wrong code. We empty the boxes.\nboxes = ['', '', '', ''];\n'4821'.split('').forEach((d, i) => change(i, d));\nconsole.log('second try, sent:  ', sent);" } },
          'In the component this check stands in the function that changes the boxes, not in an effect. An effect would also run for other reasons, for example when the page is drawn again.',
          'After sending: lock the boxes with `readOnly`, not with `disabled`. A disabled field loses the focus. When the answer is "wrong", unlock, empty, and put the cursor into the first box.',
          { think: { q: 'Why is the button still needed?', a: 'After an error in the connection the boxes are still full, so nothing changes to "full". Then people need something to press.' } }
        ]
      }
    ],
    deeper: [
      { title: 'One field that looks like six', body: [
        'A modern compromise: a single `<input>`, and CSS draws six frames behind it, with `letter-spacing` and a font of equal width. You get the look and all abilities of a normal field.'
      ] },
      { title: 'Letters in the code', body: [
        'Then allow `[a-z0-9]`, change everything to capital letters, and use `inputMode="text"`.'
      ] },
      { title: 'Safety', body: [
        'The number of attempts is limited by the **server**, for example five. In the browser you cannot prevent guessing.'
      ] },
      { title: 'Send a new code', body: [
        'A button that is locked for 30 seconds, with a countdown. After that, only the newest code is valid. Say this in the message.'
      ] }
    ],
    walk: [
      'The complete component:',
      { code: { label: 'CodeInput.jsx', lang: 'jsx', src: "function spread(boxes, at, text) {\n  const digits = text.replace(/\\D/g, '');\n  const next = [...boxes];\n  let i = at;\n  for (const digit of digits) {\n    if (i >= next.length) break;\n    next[i++] = digit;\n  }\n  return { next, focus: Math.min(i, next.length - 1) };\n}\n\nfunction CodeInput({ length = 6, label, error, onComplete }) {\n  const errorId = useId();\n  const refs = useRef([]);\n  const [boxes, setBoxes] = useState(() => Array(length).fill(''));\n\n  function fill(at, text) {\n    const { next, focus } = spread(boxes, at, text);\n    setBoxes(next);\n    refs.current[focus].focus();\n    if (next.every(box => box !== '')) onComplete(next.join(''));\n  }\n\n  function empty(index) {\n    setBoxes(boxes.map((box, i) => (i === index ? '' : box)));\n  }\n\n  function onChange(event, index) {\n    const text = event.target.value;\n    if (text === '') empty(index);\n    else fill(index, text);\n  }\n\n  function onKeyDown(event, index) {\n    const go = i => { event.preventDefault(); refs.current[i]?.focus(); };\n    if (event.key === 'ArrowLeft') go(index - 1);\n    else if (event.key === 'ArrowRight') go(index + 1);\n    else if (event.key === 'Backspace' && boxes[index] === '' && index > 0) {\n      empty(index - 1);\n      go(index - 1);\n    }\n  }\n\n  return (\n    <fieldset aria-describedby={error ? errorId : undefined}>\n      <legend>{label}</legend>\n      {boxes.map((box, index) => (\n        <input\n          key={index}\n          ref={element => { refs.current[index] = element; }}\n          aria-label={`Digit ${index + 1} of ${length}`}\n          aria-invalid={Boolean(error)}\n          inputMode=\"numeric\"\n          autoComplete={index === 0 ? 'one-time-code' : 'off'}\n          value={box}\n          onFocus={event => event.target.select()}\n          onChange={event => onChange(event, index)}\n          onKeyDown={event => onKeyDown(event, index)}\n          onPaste={event => { event.preventDefault(); fill(0, event.clipboardData.getData('text')); }}\n        />\n      ))}\n      <p id={errorId} role=\"alert\">{error}</p>\n    </fieldset>\n  );\n}", notes: [
        '**`fill`** is used by typing, pasting and autofill. So all three behave the same way.',
        '**`onComplete`** is called in the function that fills the last box, not in an effect.',
        '**`refs.current[i]?.focus()`:** at the edge there is no box, and the question mark prevents an error.',
        '**`autoComplete`** only on the first box. The phone enters the whole code there.'
      ] } },
      'And the page that checks the code. After a wrong code, a new `key` empties all boxes:',
      { code: { label: 'Login.jsx', lang: 'jsx', src: "function Login({ check }) {\n  const [round, setRound] = useState(0);\n  const [error, setError] = useState('');\n  const [done, setDone] = useState(false);\n\n  async function onComplete(code) {\n    setError('');\n    if (await check(code)) setDone(true);\n    else {\n      setError('This code is not right. Please type it again.');\n      setRound(round + 1);          // new key: empty boxes\n    }\n  }\n\n  if (done) return <p role=\"status\">You are logged in.</p>;\n  return <CodeInput key={round} label=\"Code from the message\" error={error} onComplete={onComplete} />;\n}" } }
    ],
    mistakes: [
      { wrong: '`maxLength={1}` in each box.', right: 'It cuts off the code that the phone enters.' },
      { wrong: '`type="number"`', right: 'Text with `inputMode="numeric"`. Zeros at the front must remain.' },
      { wrong: 'Pasting is forbidden, for safety.', right: 'It makes nothing safer and hurts many people.' },
      { wrong: 'Backspace in an empty box does nothing.', right: 'Go back and delete there.' },
      { wrong: 'Six fields without a name.', right: '`fieldset`, `legend` and "Digit 1 of 6".' },
      { wrong: 'Sending again after every change of a full code.', right: 'Send only at the moment when the boxes **become** full, and lock while the server is checking.' }
    ],
    say: [
      'First I say that a single field is often better: it can paste, delete and use the suggestion by itself. If six boxes are wanted, they should behave like one.',
      'The core is one function that takes only the digits and spreads them from a place on. Typing, pasting and autofill use it. So there is no maxLength.',
      'Backspace in an empty box goes back and deletes there. The group has a legend, each box a name, and the first one autocomplete one-time-code. When the last box is full, I report the code once.'
    ],
    follow: [
      ['How would you test it?', 'Type six digits, paste "482 913", Backspace over all boxes, and a wrong code. In each case also check where the focus is.'],
      ['Should the form be sent automatically?', 'For a code it is common, because nothing else is on the page. But the user must hear and see what is happening.'],
      ['Can a website read text messages?', 'On Android, Chrome can ask with the WebOTP API. On other devices only the suggestion of the keyboard works.'],
      ['Why `text.replace(/\\D/g, \'\')`?', 'People paste "Your code: 482 913". Only the digits interest us.'],
      ['Should the code be sent automatically?', 'Yes, when it becomes complete, especially after pasting or autofill. I lock it while checking, never send the same attempt twice, and keep a button for the case of a lost connection.']
    ],
    quiz: [
      ['What does `autocomplete="one-time-code"` do?', 'The phone suggests the code from the message.'],
      ['Why no `type="number"`?', 'Zeros at the front would be lost.'],
      ['What does the function `spread` do?', 'It puts the digits into the boxes, from one place on.'],
      ['Backspace in an empty box?', 'One back and delete there.'],
      ['Where does pasting begin?', 'Always in the first box.'],
      ['How do the six boxes get a common name?', 'With `fieldset` and `legend`.'],
      ['Why `readOnly` and not `disabled` while checking?', 'A disabled field loses the focus. With `readOnly` the cursor stays, and typing has no effect.']
    ],
    takeaways: [
      'First offer a single field.',
      'One function for typing, pasting and autofill.',
      'No `maxLength`, no `type="number"`.',
      'Backspace goes back.',
      'One name for the group.'
    ],
    figures: [
      {
        id: 'ways', viewBox: '0 0 360 170', title: 'Three ways, one function',
        desc: 'Typing, pasting and autofill all lead to spread. It fills the six boxes.',
        caption: 'If you repair something in spread, it is repaired for all three.',
        svg: `${B(8, 8, 96, 40, 'f-grey', 'type')}${B(132, 8, 96, 40, 'f-grey', 'paste')}${B(256, 8, 96, 40, 'f-grey', 'phone')}${A('M56 48 L140 74')}${A('M180 48 V72')}${A('M304 48 L220 74')}${B(120, 76, 120, 36, 'f-yellow', 'spread')}${A('M180 112 V126')}${['4', '8', '2', '9', '1', '3'].map((d, i) => B(66 + i * 39, 130, 33, 34, 'f-green', d)).join('')}`
      }
    ],
    steppers: [
      {
        id: 'spread', viewBox: '0 0 360 130', title: 'Paste 482 913',
        desc: 'The text 482 913 is cleaned to six digits, which are put into the boxes one after the other.',
        svg: frames([
          ['Somebody pastes "482 913". Everything that is not a digit is removed.', `${B(100, 8, 160, 40, 'f-yellow', '482 913')}${[0, 1, 2, 3, 4, 5].map(i => B(33 + i * 50, 76, 42, 42, 'f-grey', '')).join('')}`],
          ['The digits go into the boxes, one after the other.', `${B(100, 8, 160, 40, 'f-yellow', '482913')}${['4', '8', '2'].map((d, i) => B(33 + i * 50, 76, 42, 42, 'f-green', d)).join('')}${[3, 4, 5].map(i => B(33 + i * 50, 76, 42, 42, 'f-grey', '')).join('')}`],
          ['All six are full. The focus is on the last one, and onComplete gets "482913".', `${B(100, 8, 160, 40, 'f-green', 'onComplete')}${['4', '8', '2', '9', '1', '3'].map((d, i) => B(33 + i * 50, 76, 42, 42, 'f-green', d)).join('')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Try all ways',
        intro: 'Type, use Backspace and the arrow keys, and paste "482 913".',
        markup: `<div class="demo-stage"><fieldset class="ot-f"><legend>Code</legend>${[1, 2, 3, 4, 5, 6].map(i => `<input class="ot-i" type="text" inputmode="numeric" autocomplete="off" aria-label="Digit ${i} of 6">`).join('')}</fieldset></div><p class="demo-readout ot-r" aria-live="polite"></p>`,
        css: `.ot-f{border:1px solid var(--line);border-radius:8px}.ot-i{width:34px;height:40px;text-align:center;font-size:20px;margin:3px}`,
        js(root, G) {
          const b = [...root.querySelectorAll('.ot-i')], r = root.querySelector('.ot-r');
          const say = t => G.put(r, t); say('Empty.');
          function fill(at, text) { let i = at; for (const d of text.replace(/\D/g, '')) { if (i > 5) break; b[i++].value = d; } b[Math.min(i, 5)].focus(); const c = b.map(x => x.value).join(''); say(c.length === 6 ? 'Complete: ' + c : c.length + ' of 6 digits.'); }
          b.forEach((x, i) => { x.addEventListener('focus', () => x.select()); x.addEventListener('input', () => { const t = x.value; x.value = ''; fill(i, t); if (!/\d/.test(t)) x.focus(); }); x.addEventListener('paste', e => { e.preventDefault(); fill(0, e.clipboardData.getData('text')); });
            x.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); b[i - 1]?.focus(); } else if (e.key === 'ArrowRight') { e.preventDefault(); b[i + 1]?.focus(); } else if (e.key === 'Backspace' && !x.value && i) { e.preventDefault(); b[i - 1].value = ''; b[i - 1].focus(); say('One back, and deleted there.'); } }); });
        },
        read: 'Try letters as well: they are simply ignored.'
      },
      {
        title: 'What after an error?',
        intro: 'The code has been sent. What came back?',
        markup: `<div class="demo-controls"><label>Answer <select class="oe-s"><option value="0">the code is wrong</option><option value="1">no connection</option><option value="2">the code has expired</option></select></label></div><div class="demo-stage"><p>Boxes: <b class="oe-b"></b></p><p>Message: <b class="oe-m"></b></p></div><p class="demo-readout oe-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); const A = [['empty, focus on the first one', 'This code is not right. Please type it again.', 'The digits are useless now.'], ['keep the digits', 'No connection. Try again.', 'The code may be right. Nobody wants to type it twice.'], ['empty', 'This code has expired. We can send you a new one.', 'Typing again would not help. Offer the next step.']];
          function draw() { const a = A[$('.oe-s').value]; G.put($('.oe-b'), a[0]); G.put($('.oe-m'), a[1]); G.put($('.oe-r'), a[2]); }
          $('.oe-s').addEventListener('change', draw); draw();
        },
        read: 'A good message says what happened and what to do now.'
      }
    ],
    prereqs: [['html-forms', 'labels and fieldsets'], ['password-field', 'attributes that help the browser'], ['keyboard-navigation-focus', 'moving the focus']],
    related: ['html-forms', 'password-field', 'countdown-timer', 'controlled-vs-uncontrolled', 'autocomplete-build'],
    staff: [
      'Limit attempts, lifetime and sending on the server; the page cannot do it.',
      'Bind the code to your address in the last line of the message.',
      'Offer a passkey first, and the code as a second way.',
      'Keep the code out of logs, addresses and analytics.'
    ],
    sources: [
      ['MDN: autocomplete, one-time-code', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete'],
      ['W3C: Understanding WCAG 3.3.8, Accessible Authentication', 'https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html'],
      ['W3C: Understanding WCAG 3.2.2, On Input', 'https://www.w3.org/WAI/WCAG22/Understanding/on-input.html'],
      ['MDN: maxlength', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/maxlength'],
      ['MDN: inputmode', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode'],
      ['MDN: WebOTP API and the format of the message', 'https://developer.mozilla.org/en-US/docs/Web/API/WebOTP_API'],
      ['MDN: paste event', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/paste_event'],
      ['MDN: WebOTP API', 'https://developer.mozilla.org/en-US/docs/Web/API/WebOTP_API']
    ],
    portal: {
      good: ['One function spreads digits from a given box on; typing, pasting and the autofill of the phone all use it, so there is no `maxLength`.', 'Backspace in an empty box goes back and empties that one; `fieldset` and `legend`, "Digit 1 of 6", `one-time-code` on the first box; `onComplete` once, in the handler.'],
      code: { lang: 'js', tags: ['react', 'forms', 'focus management'], src: "function spread(boxes, at, text) {\n  const next = [...boxes];\n  let i = at;\n  for (const digit of text.replace(/\\D/g, '')) {   // \"482 913\" works too\n    if (i >= next.length) break;\n    next[i++] = digit;\n  }\n  return { next, focus: Math.min(i, next.length - 1) };\n}" }
    }
  });
})();
