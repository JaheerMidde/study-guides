(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  registerGuide('password-field', {
    schema: 3,
    id: 'password-field',
    track: 'machine',
    order: 6,
    level: 'Easy',
    title: 'Password Field (show/hide, rules, strength)',
    concepts: ['react', 'forms', 'accessibility', 'security', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '25 min', needs: ['Show and hide button', 'Live list of rules', 'Strength shown with text, not only colour', 'Focus stays in the field when toggling'], hints: ['You need two states: the text, and whether it is visible. Calculate the rules from the text.', 'The show button needs `type="button"`, or it submits the form.', 'Connect the rules to the field with `aria-describedby`, and allow pasting.'] },
    goal: 'After this guide you can build a password field with a show button and a live list of rules, and you know which rules make sense today.',
    ask: ['Build a password field with a **show and hide** button, a **live list of rules** and a **strength** shown in words.', 'Where does the **focus** go when somebody presses Show?', 'Which **rules** should a password really have today?', 'What must the **server** still do?'],
    plain: 'A field for a new password. The user should be able to see what they type, and which rules are already met. How do I build this?',
    start: {
      know: 'You know controlled inputs, and that you calculate values and do not store them.',
      need: 'Two topics come together here: a good form and security. The most important rule comes first: a password belongs in the field and in the request, and nowhere else.'
    },
    words: [
      ['type="password"', 'The browser shows dots in place of the letters.'], ['Password manager', 'A program that creates, stores and fills in passwords.'], ['autocomplete', 'Tells the browser what the field is for.'], ['Focus', 'Where the cursor is.'], ['aria-pressed', 'Says whether a button is pressed in.'], ['Blocklist', 'A list of passwords that everybody knows, such as "password123".'], ['Hash', 'A calculated value from which nobody can get back to the password.'],
      ['getModifierState', 'Asks a key event whether a key such as Caps Lock is switched on.']
    ],
    big: [
      'You need two pieces of state: the text, and whether it is visible. Everything else is calculated:',
      { figure: 'state' },
      'The show button only changes the `type` of the field, from `password` to `text`. That is the whole trick.'
    ],
    lesson: [
      {
        title: 'A field that password managers understand',
        body: [
          { word: ['type="password"', 'Dots in place of letters. It also prevents the browser from suggesting old entries.'] },
          { word: ['Password manager', 'The best thing that can happen: it creates a long random password. Do not get in its way.'] },
          { word: ['autocomplete', 'With `new-password`, the manager offers a new one. With `current-password` it fills in the old one.'] },
          { lines: { lang: 'jsx', rows: [
            ['<label htmlFor={id}>Password</label>', 'A visible name.'],
            ['<input', 'The field.'],
            ['  id={id}', 'Connects it with the label.'],
            ["  type={show ? 'text' : 'password'}", 'Visible or not.'],
            ['  name="password"', 'For the form.'],
            ['  autoComplete="new-password"', 'For sign-up. At login: `current-password`.'],
            ['  value={value} onChange={e => setValue(e.target.value)}', 'Controlled.'],
            ['/>', 'The end.']
          ] } },
          { callout: { kind: 'warn', title: 'Never forbid pasting', paras: ['Some pages block Ctrl+V in this field. This only hurts people with a password manager, and leads to shorter passwords.'] } },
          { think: { q: 'Why does the whole thing belong in a `<form>`?', a: 'Enter sends it, and password managers recognise by the form when they should offer to save.' } }
        ]
      },
      {
        title: 'The show button',
        body: [
          { word: ['aria-pressed', 'The button has a fixed name "Show password", and this attribute says whether it is on.'] },
          { lines: { lang: 'jsx', rows: [
            ['<button', 'A button of its own, next to the field.'],
            ['  type="button"', '**Important.** Without it, the click would send the form.'],
            ['  aria-pressed={show}', 'On or off.'],
            ['  onClick={() => setShow(!show)}', 'Switch over.'],
            ['>', 'The opening tag ends here. The text of the button follows.'],
            ['  Show password', 'Always the same text.'],
            ['</button>', 'The end.']
          ] } },
          { word: ['Focus', 'A click on the button takes the cursor out of the field. The user must click into the field again to go on typing.'] },
          'This is prevented by one line on the button: `onMouseDown={e => e.preventDefault()}`. The mouse then no longer takes the focus. With the Tab key you still reach the button normally.',
          { play: { id: 'show', title: 'Try it', run: true, height: 120, task: 'Type something, click on the button and type on. Then remove the comment signs in front of the `mousedown` line and try it again.', html: "<label for=\"p\">Password</label>\n<input id=\"p\" type=\"password\" autocomplete=\"off\">\n<button type=\"button\" aria-pressed=\"false\">Show password</button>\n\n<script>\nconst field = document.querySelector('#p');\nconst button = document.querySelector('button');\n\n// button.addEventListener('mousedown', e => e.preventDefault());\n\nbutton.addEventListener('click', () => {\n  const show = field.type === 'password';\n  field.type = show ? 'text' : 'password';\n  button.setAttribute('aria-pressed', show);\n});\n</script>", solution: "<label for=\"p\">Password</label>\n<input id=\"p\" type=\"password\" autocomplete=\"off\">\n<button type=\"button\" aria-pressed=\"false\">Show password</button>\n\n<script>\nconst field = document.querySelector('#p');\nconst button = document.querySelector('button');\n\nbutton.addEventListener('mousedown', e => e.preventDefault());\n\nbutton.addEventListener('click', () => {\n  const show = field.type === 'password';\n  field.type = show ? 'text' : 'password';\n  button.setAttribute('aria-pressed', show);\n});\n</script>" } },
          { think: { q: 'Why not two texts, "Show" and "Hide", **and** `aria-pressed`?', a: 'Then the user hears "Hide password, pressed". Is it now visible or not? Choose one of the two ways.' } }
        ]
      },
      {
        title: '"Caps Lock is on"',
        body: [
          'Somebody types the password, and it is wrong three times. The reason: **Caps Lock** is on, so everything is written in capitals. In a hidden field one cannot see it. A small hint saves a lot of trouble.',
          'You cannot ask the browser at any time whether Caps Lock is on. But each key event knows it:',
          { word: ['getModifierState', "A function of a keyboard event. `event.getModifierState('CapsLock')` gives `true` if Caps Lock is switched on at this moment."] },
          { lines: { title: 'the hint', lang: 'jsx', rows: [
            ['const [caps, setCaps] = useState(false);', 'Is it on? We learn it with the first key.'],
            ['function look(event) {', 'Runs for each key.'],
            ["  setCaps(event.getModifierState?.('CapsLock') ?? false);", '`?.` because a password manager can send events that do not have this function.'],
            ['}', 'The end.'],
            ['<input onKeyDown={look} onKeyUp={look} onBlur={() => setCaps(false)} />', 'Both events. After leaving the field the hint is not needed any more.'],
            ["<p role=\"status\">{caps ? 'Caps Lock is on' : ''}</p>", 'The area is always there. Only the text changes, so it is read out once.']
          ] } },
          'Why `keydown` **and** `keyup`? When somebody presses Caps Lock itself, some systems change the state only after the key is released. With both events the hint disappears at once.',
          { play: { id: 'caps', title: 'Try it: type with Caps Lock', task: 'Switch Caps Lock on and type. Then switch it off while the cursor is in the field.', html: "<label>Password <input type=\"password\" id=\"p\"></label>\n<p id=\"hint\" role=\"status\"></p>\n<script>\n  const hint = document.querySelector('#hint');\n  const look = event => {\n    const on = event.getModifierState && event.getModifierState('CapsLock');\n    hint.textContent = on ? 'Caps Lock is on' : '';\n  };\n  p.addEventListener('keydown', look);\n  p.addEventListener('keyup', look);\n  p.addEventListener('blur', () => { hint.textContent = ''; });\n</script>" } },
          'Three limits: before the first key you know nothing. On a phone there is no Caps Lock key, so the hint never appears, and that is right. And Safari on a Mac already shows a small arrow of its own in the field.',
          'It is a **hint** and not an error. Somebody may want capitals. So no red, and never block anything.',
          { think: { q: 'Why not compare the typed letter: if it is a capital and Shift is not pressed, Caps Lock is on?', a: 'People did this earlier. It fails for numbers and for writing systems without capitals, and on some keyboards. `getModifierState` asks directly.' } }
        ]
      },
      {
        title: 'The list of rules',
        body: [
          'Write the rules as data: a text and a check for each.',
          { lines: { lang: 'js', rows: [
            ['const RULES = [', 'All rules in one list.'],
            ["  { text: 'At least 12 characters', ok: p => p.length >= 12 },", 'A text, and a function that says yes or no.'],
            ["  { text: 'Not a well-known password', ok: p => !KNOWN.includes(p.toLowerCase()) }", '`KNOWN` is a list with the most frequent ones.'],
            ['];', 'The end.']
          ] } },
          { play: { id: 'rules', title: 'Try it', task: 'Check the three passwords. Then add a rule: it must not contain the word "shop".', js: "const KNOWN = ['password1234', '123456789012', 'qwertyuiop12'];\nconst RULES = [\n  { text: 'At least 12 characters', ok: p => p.length >= 12 },\n  { text: 'Not a well-known password', ok: p => !KNOWN.includes(p.toLowerCase()) }\n];\n\nfor (const p of ['hello', 'Password1234', 'three green chairs']) {\n  console.log(p);\n  for (const r of RULES) console.log(r.ok(p) ? '  yes' : '  no', r.text);\n}", solution: "const KNOWN = ['password1234', '123456789012', 'qwertyuiop12'];\nconst RULES = [\n  { text: 'At least 12 characters', ok: p => p.length >= 12 },\n  { text: 'Not a well-known password', ok: p => !KNOWN.includes(p.toLowerCase()) },\n  { text: 'Does not contain \"shop\"', ok: p => !p.toLowerCase().includes('shop') }\n];\n\nfor (const p of ['hello', 'Password1234', 'three green chairs']) {\n  console.log(p);\n  for (const r of RULES) console.log(r.ok(p) ? '  yes' : '  no', r.text);\n}" } },
          'Which rules are met is calculated at each render. You do not need a state for it. The number 12 is only our example. The next step says what experts recommend.',
          { think: { q: 'Why is a tick in green not enough?', a: 'Colour alone does not reach everybody. Also use a sign (✓ and ○) and, hidden for screen readers, the word "met" or "missing".' } }
        ]
      },
      {
        title: 'Which rules are good?',
        body: [
          'Many pages demand a capital letter, a number and a special character. Experts advise **against** this today. People then write "Password1!", which meets everything and is guessed at once.',
          { word: ['Blocklist', 'Much more useful: refuse passwords that are known from stolen lists.'] },
          { table: { title: 'What the American standards office NIST recommends', head: ['Yes', 'No'], rows: [['Length: at least 15 characters, or 8 together with a second factor', 'Rules for special characters and capitals'], ['Allow long ones, up to at least 64', 'A small maximum'], ['Allow spaces and all characters', 'Changing it every 90 days'], ['Compare with a blocklist', 'Hints such as "name of your pet"']] } },
          'Length helps the most. Three or four random words are long and easy to remember.',
          { think: { q: 'The customer insists on "one capital letter and one number". What do you do?', a: 'Say what the recommendation is and why. If the rule must stay, build it, and explain it to the user **before** they start typing.' } }
        ]
      },
      {
        title: 'Strength, honestly',
        body: [
          'A coloured bar "weak, medium, strong" looks good, but often promises too much. "Aaaaaaaaaaaa1!" gets many points and is bad.',
          'If a strength is asked for, keep it careful:',
          { lines: { lang: 'js', rows: [
            ['function strength(p) {', 'One word for a password.'],
            ["  if (!RULES.every(r => r.ok(p))) return 'Too weak';", 'Not all rules are met.'],
            ["  return p.length >= 16 ? 'Good' : 'OK';", 'Longer is better. We do not claim more.'],
            ['}', 'The end.']
          ] } },
          'For more, there is the library zxcvbn. It recognises names, dates and patterns on the keyboard, but it is large. Load it only when somebody comes to the field.',
          { demo: 0 },
          { think: { q: 'Is a password with "Good" really safe?', a: 'You do not know. If the user has it on another page too, and that one is broken into, it does not help at all. That is why a second factor is so valuable.' } }
        ]
      },
      {
        title: 'How long does guessing take?',
        body: [
          'Why does length help more than special characters? Calculate it. An attacker with a stolen list of hashes tries out passwords, billions per second. How many are possible?',
          'The formula is: number of possible characters, to the power of the length. With 26 small letters and length 8 this is `26 ** 8`.',
          { play: { id: 'guess', title: 'Try it: count the possibilities', task: 'Compare 8 characters of all kinds with 15 small letters. Then change the speed to 10,000 per second, as with a slow hash.', js: "const perSecond = 10_000_000_000;               // a strong computer and a fast hash\nconst cases = [\n  ['8 small letters       ', 26, 8],\n  ['8 of all characters   ', 94, 8],\n  ['12 small letters      ', 26, 12],\n  ['15 small letters      ', 26, 15],\n  ['4 words of 7776 words ', 7776, 4],\n];\nfor (const [name, signs, length] of cases) {\n  const seconds = signs ** length / perSecond / 2;           // on average, half of them\n  const days = seconds / 86400;\n  console.log(name, days < 1 ? (seconds / 60).toFixed(1) + ' minutes' : Math.round(days).toLocaleString('en') + ' days');\n}" } },
          'You see two things. Every further character **multiplies** the time. And special characters help only a little, because they make the base larger, not the power.',
          'But this calculation is only true for passwords that are really random. "Password1!" has 10 characters and is guessed in the first second, because it is on every list. That is why the blocklist is so important.',
          'And you see why the server uses a **slow** hash, such as Argon2 or bcrypt. If one attempt takes a tenth of a second and not a billionth, stealing the list is worth much less.',
          { think: { q: 'Why is it "on average, half of them"?', a: 'Sometimes the right one comes at the beginning, sometimes at the end. On average the attacker must try half of all possibilities.' } }
        ]
      },
      {
        title: 'Screen reader, sending and the server',
        body: [
          { ordered: ['Connect the list with the field: `aria-describedby`. Then the rules are read aloud **before** typing.', 'Do not announce every tick. Say only once, after a pause, how many rules are still missing.', 'Set `aria-invalid` only after the first attempt to send. Otherwise the field is "invalid" before anybody has typed.', 'At sending: if a rule is missing, put the focus into the field.'] },
          { figure: 'who' },
          'And then the most important part. **The page helps only the user. Safety is made by the server:**',
          { word: ['Hash', 'The server never stores the password itself, but a value that was calculated with a slow method such as Argon2id.'] },
          { list: ['It checks all rules again.', 'It limits the number of attempts.', 'It never writes the password into a log file.', 'Everything goes through HTTPS.'] },
          { think: { q: 'Should the page calculate the hash, so that the password does not travel over the network?', a: 'No. Then the hash is the password: whoever has it can log in. HTTPS protects the way, and the server makes the hash.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Two fields for the same password?', body: [
        '"Repeat the password" was useful when nobody could see what they typed. With a show button, one field is enough, and there is less to go wrong.'
      ] },
      { title: 'Hiding it before sending', body: [
        'If the field is `type="text"` when the form is sent, the browser may remember the text as a normal entry. Set it back to `password` before you send.'
      ] },
      { title: 'Checking against stolen lists', body: [
        'The service "Have I Been Pwned" can check whether a password is known without ever getting it. You send only the first five characters of a hash, get many results, and compare on your own side.'
      ] },
      { title: 'Passkeys', body: [
        'More and more pages offer login with a fingerprint or face, without any password. Name this as the next step: `navigator.credentials`.'
      ] }
    ],
    walk: [
      'The finished component:',
      { code: { label: 'NewPassword.jsx', lang: 'jsx', src: "const KNOWN = ['password1234', '123456789012', 'qwertyuiop12'];\nconst RULES = [\n  { text: 'At least 12 characters', ok: p => p.length >= 12 },\n  { text: 'Not a well-known password', ok: p => p !== '' && !KNOWN.includes(p.toLowerCase()) }\n];\n\nfunction NewPassword({ onSave }) {\n  const [value, setValue] = useState('');\n  const [show, setShow] = useState(false);\n  const [tried, setTried] = useState(false);\n  const field = useRef(null);\n  const id = useId();\n\n  const missing = RULES.filter(r => !r.ok(value)).length;\n\n  function submit(event) {\n    event.preventDefault();\n    setTried(true);\n    if (missing > 0) return field.current.focus();\n    setShow(false);\n    onSave(value);\n  }\n\n  return (\n    <form onSubmit={submit}>\n      <label htmlFor={id}>New password</label>\n      <input\n        id={id} ref={field} name=\"password\"\n        type={show ? 'text' : 'password'}\n        autoComplete=\"new-password\"\n        value={value} onChange={e => setValue(e.target.value)}\n        aria-describedby={id + '-rules'}\n        aria-invalid={tried && missing > 0}\n      />\n      <button type=\"button\" aria-pressed={show}\n        onMouseDown={e => e.preventDefault()}\n        onClick={() => setShow(!show)}>Show password</button>\n\n      <ul id={id + '-rules'}>\n        {RULES.map(r => (\n          <li key={r.text}>\n            <span aria-hidden=\"true\">{r.ok(value) ? '✓' : '○'}</span> {r.text}\n            <span className=\"hidden\">{r.ok(value) ? ', met' : ', missing'}</span>\n          </li>\n        ))}\n      </ul>\n      <button>Save</button>\n    </form>\n  );\n}", notes: [
        '**Three states**: text, visible, and whether somebody has already tried to send. The rules are calculated.',
        '**`aria-describedby`** points to the list. It is read aloud with the field.',
        '**`aria-invalid`** only after the first attempt.',
        '**`setShow(false)`** hides the password again before it is sent.'
      ] } }
    ],
    mistakes: [
      { wrong: 'A show button without `type="button"`.', right: 'It sends the form.' },
      { wrong: 'Forbidding to paste.', right: 'This hurts password managers. Allow it.' },
      { wrong: '"One capital, one number, one special character".', right: 'Length and a blocklist help more.' },
      { wrong: 'Writing the password into the console or into `localStorage` for testing.', right: 'Never. It belongs only in the field and in the request.' },
      { wrong: 'The page checks it, so the server does not have to.', right: 'Anybody can go past your page. The server checks everything again.' },
      { wrong: 'A red error "Caps Lock is on".', right: 'It is only a hint. Some people want capitals. Show it calmly, and never block.' }
    ],
    say: [
      'I keep the text and a show flag in the state. The button changes the type between password and text. It has type button, aria-pressed and a fixed name, and with preventDefault on mousedown the cursor stays in the field.',
      'The rules are a list with a text and a check. I calculate them at each render and show them with a sign and a word, not only with colour. They are connected to the field with aria-describedby.',
      'As rules I recommend length and a comparison with known passwords, no special characters. Pasting must work, and autocomplete is new-password. The server checks everything again and stores only a slow hash.'
    ],
    follow: [
      ['Why does the focus matter so much with the show button?', 'People click on it in the middle of typing. If the cursor is gone, the next letters go nowhere.'],
      ['Should the list turn red while typing?', 'No. Missing is not wrong at this moment. I show errors only after the first attempt to send.'],
      ['What is the difference at the login page?', '`autocomplete="current-password"`, no list of rules, and in case of an error only "Email or password is wrong", so that nobody finds out which accounts exist.'],
      ['How do you test it?', 'Find the field by its label, type, look at the rules, press Show and check the type, and that the form was not sent by it.'],
      ['How do you notice that Caps Lock is on?', "With `event.getModifierState('CapsLock')` at `keydown` and `keyup`. Before the first key I cannot know it."],
      ['Why is length better than special characters?', 'Each further character multiplies the number of possibilities. A larger set of characters only makes the base a little larger.']
    ],
    quiz: [
      ['What does the show button change?', 'The `type` of the field.'],
      ['Which `autocomplete` do you use for a new password?', '`new-password`.'],
      ['Why `type="button"` on the show button?', 'Otherwise it sends the form.'],
      ['Which rule helps the most?', 'Length.'],
      ['When do you set `aria-invalid`?', 'After the first attempt to send, if something is missing.'],
      ['How does the server store the password?', 'As a slow hash, for example with Argon2id.'],
      ['When does the page learn whether Caps Lock is on?', 'With the first key event in the field. It cannot ask before.']
    ],
    takeaways: [
      'Two states: text and visible. Calculate the rules.',
      'The show button: `type="button"`, a fixed name, the cursor stays.',
      'Help the password manager: `new-password`, and allow pasting.',
      'Length and a blocklist, no puzzles with special characters.',
      'The server checks again and stores only a hash.'
    ],
    figures: [
      {
        id: 'state', viewBox: '0 0 360 160', title: 'Two states and what follows from them',
        desc: 'The text decides about the rules and the strength. show decides about the type of the field.',
        caption: 'Only the yellow ones are stored.',
        svg: `${B(16, 8, 150, 48, 'f-yellow', 'value', 'the text')}${B(204, 8, 140, 48, 'f-yellow', 'show', 'true or false')}${A('M66 60 L52 96')}${A('M116 60 L130 96')}${A('M274 60 V96')}${B(6, 100, 88, 50, 'f-blue', 'rules')}${B(102, 100, 88, 50, 'f-blue', 'strength')}${B(204, 100, 140, 50, 'f-blue', 'type', 'text or password')}`
      },
      {
        id: 'who', viewBox: '0 0 360 120', title: 'Who does what?',
        desc: 'The page helps the user. HTTPS protects the way. The server checks and stores a hash.',
        caption: 'The page is only there to help. The server decides.',
        svg: `${B(6, 20, 104, 66, 'f-blue', 'page', 'helps')}${B(128, 20, 104, 66, 'f-grey', 'HTTPS', 'protects')}${B(250, 20, 104, 66, 'f-green', 'server', 'checks, hash')}${A('M112 53 H124')}${A('M234 53 H246')}`
      }
    ],
    demos: [
      {
        title: 'Rules, strength and the show button',
        intro: 'Please do **not** use a real password. Try "hello", "Password1234" and "three green chairs".',
        markup: `<div class="demo-controls"><label>Test text <input type="password" class="pw-i" autocomplete="off"></label><button type="button" class="pw-s" aria-pressed="false">Show</button></div><div class="demo-stage"><ul class="pw-l"></ul><p>Strength: <b class="pw-w"></b></p></div><p class="demo-readout pw-r" aria-live="polite"></p>`,
        css: '.pw-l{list-style:none;padding:0;margin:0}.pw-l .ok{color:var(--good)}',
        js(root, G) {
          const $ = s => root.querySelector(s), known = ['password1234', '123456789012', 'qwertyuiop12'];
          const R = [['At least 12 characters', p => p.length >= 12], ['Not a well-known password', p => p !== '' && !known.includes(p.toLowerCase())]]; let t;
          function draw() {
            const p = $('.pw-i').value, miss = R.filter(r => !r[1](p)).length;
            $('.pw-l').replaceChildren(...R.map(([x, f]) => { const li = document.createElement('li'); li.textContent = (f(p) ? '✓ ' : '○ ') + x; if (f(p)) li.className = 'ok'; return li; }));
            $('.pw-w').textContent = miss ? 'Too weak' : p.length >= 16 ? 'Good' : 'OK';
            clearTimeout(t); t = setTimeout(() => G.put($('.pw-r'), miss ? miss + (miss === 1 ? ' rule is' : ' rules are') + ' missing.' : 'All rules are met.'), 700);
          }
          $('.pw-i').addEventListener('input', draw); $('.pw-s').addEventListener('mousedown', e => e.preventDefault());
          $('.pw-s').addEventListener('click', () => { const on = $('.pw-i').type === 'password'; $('.pw-i').type = on ? 'text' : 'password'; $('.pw-s').setAttribute('aria-pressed', on); }); draw();
        },
        read: '"Password1234" has a capital letter and numbers, and is still one of the first ones that attackers try.'
      }
    ],
    prereqs: [['controlled-vs-uncontrolled', 'who holds the text of a field'], ['html-forms', 'labels, types and sending'], ['accessibility-basics', 'names, states and announcements']],
    related: ['html-forms', 'security-basics', 'accessibility-basics', 'state', 'textarea-character-counter', 'contact-form'],
    staff: [
      'Check leaked passwords on the server by sending only a hash prefix.',
      'Limit sign-in attempts without letting strangers lock members out.',
      'Offer passkeys, and plan for a lost device.',
      'Mask password fields in replay, analytics and error tools by default.'
    ],
    sources: [
      ['NIST SP 800-63B, revision 4: Authentication and Authenticator Management', 'https://pages.nist.gov/800-63-4/sp800-63b.html'],
      ['OWASP: Authentication Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html'],
      ['OWASP: Password Storage Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html'],
      ['OWASP: Logging Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html'],
      ['ARIA Authoring Practices: button pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/button/'],
      ['WCAG 2.2: Understanding Accessible Authentication', 'https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html'],
      ['MDN: the autocomplete attribute', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete'],
      ['MDN: spellcheck, security and privacy', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/spellcheck'],
      ['MDN: aria-invalid', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-invalid'],
      ['zxcvbn-ts: documentation', 'https://zxcvbn-ts.github.io/zxcvbn/'],
      ['MDN: KeyboardEvent.getModifierState()', 'https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/getModifierState']
    ],
    portal: { good: ['Input type follows a `show` flag; `type="button"` toggle with `aria-pressed`; rules derived from the value; `aria-describedby`, and `aria-invalid` only after a try; `new-password`.', 'Length and a blocklist instead of symbol rules, paste allowed, never logged, server checks again and hashes with Argon2id.'], code: { lang: 'jsx', tags: ['react', 'forms', 'security'], src: '<input type={show ? \'text\' : \'password\'} autoComplete="new-password"\n  aria-describedby={rulesId} aria-invalid={tried && !ok} />\n<button type="button" aria-pressed={show}\n  onMouseDown={e => e.preventDefault()} onClick={toggle}>Show password</button>' } },
  });
})();
