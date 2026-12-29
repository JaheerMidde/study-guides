(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('controlled-vs-uncontrolled', {
    schema: 3,
    id: 'controlled-vs-uncontrolled',
    track: 'react',
    order: 5,
    level: 'Easy',
    title: 'Controlled vs uncontrolled inputs, and the "changing an uncontrolled input" warning',
    concepts: ['react', 'forms', 'state', 'dom'],
    verified: '2026-12-29',
    goal: 'After this guide you can build form fields in React in both ways, and repair the best-known warning.',
    ask: ['What is the difference between a controlled and an uncontrolled input in React?', 'What causes the warning: *"A component is changing an uncontrolled input to be controlled"*?', 'Why does `<input value={name} />` (with no `onChange`) stop me from typing?', 'Why must `<input type="file">` always be uncontrolled?'],
    plain: 'Who remembers the text in an input field: React or the browser?',
    start: {
      know: 'You know `useState`, and you know that an event object has a `target`.',
      need: 'A normal HTML field remembers its text by itself. That is the reason why this question exists at all in React.'
    },
    words: [
      ['Controlled', 'React state decides what the field shows.'], ['Uncontrolled', 'The browser remembers the text itself.'], ['value', 'The prop that makes a field controlled.'], ['defaultValue', 'Only the first text. After that, the browser is in charge.'], ['onChange', 'Is called at every change of the text.'], ['FormData', 'An object with all values of a form.'], ['??', 'Takes the right side only if the left one is `null` or `undefined`.'],
      ['Touched', 'The user has already left this field once.']
    ],
    big: [
      'A field has a text, and somebody must remember it. There are two possibilities:',
      { figure: 'who' },
      { table: { title: 'Comparing', head: ['', 'Controlled', 'Uncontrolled'], rows: [['Who remembers the text?', 'React state', 'The browser'], ['You write', '`value` and `onChange`', '`defaultValue` or nothing'], ['Reading the text', 'It is always in the state', 'When sending, with `FormData`'], ['Renders', 'At every key press', 'None'], ['Good for', 'Live checks, search', 'Simple forms']] } }
    ],
    lesson: [
      {
        title: 'Controlled: React decides',
        body: [
          { word: ['Controlled', 'The field always shows exactly what is in the state.'] },
          { word: ['onChange', 'In React it runs at every key press, not only when you leave the field.'] },
          { lines: { lang: 'jsx', rows: [
            ["const [name, setName] = useState('');", 'The text lives here. It begins empty.'],
            ['<input', 'The field.'],
            ['  value={name}', 'It shows the state.'],
            ['  onChange={e => setName(e.target.value)}', 'At each key press: put the new text into the state.'],
            ['/>', 'The end.']
          ] } },
          'The way of one letter:',
          { stepper: 'letter' },
          'Because every change goes through your function, you can react at once: show the number of letters, show an error or allow only digits.',
          { think: { q: 'How do you empty the field after sending?', a: "`setName('')`. The field shows the state, so it is empty." } }
        ]
      },
      {
        title: 'Uncontrolled: the browser decides',
        body: [
          { word: ['Uncontrolled', 'You give the field no `value`. It works as in normal HTML.'] },
          { word: ['defaultValue', 'With it, you can put a first text into the field.'] },
          { word: ['FormData', 'You read all fields when the form is sent. Each field needs a `name`.'] },
          { lines: { lang: 'jsx', rows: [
            ['function save(event) {', 'Runs when the form is sent.'],
            ['  event.preventDefault();', 'Do not load a new page.'],
            ['  const data = new FormData(event.target);', 'All values of the form.'],
            ["  console.log(data.get('email'));", 'The value of the field with `name="email"`.'],
            ['}', 'The end.'],
            ['<form onSubmit={save}>', 'The form.'],
            ['  <input name="email" defaultValue="" />', 'No state is necessary.'],
            ['</form>', 'The end.']
          ] } },
          { play: { id: 'fd', title: 'Try it: reading a form', run: true, height: 160, task: 'This is plain HTML, without React. Fill in the fields and press "Send". Then add a field with the name `city`.', html: "<form>\n  <label>Name <input name=\"name\" value=\"Asha\"></label>\n  <label>Email <input name=\"email\"></label>\n  <button>Send</button>\n</form>\n\n<script>\ndocument.querySelector('form').addEventListener('submit', event => {\n  event.preventDefault();\n  const data = new FormData(event.target);\n  console.log(Object.fromEntries(data));\n});\n</script>" } },
          { think: { q: 'A login form with two fields. Which way is simpler?', a: 'Uncontrolled. Nothing on the page depends on the text while typing. You need it only when sending.' } }
        ]
      },
      {
        title: 'The field in which you cannot type',
        body: [
          { word: ['value', 'If you set it, you promise React: I take care of the text.'] },
          { lines: { lang: 'jsx', rows: [
            ['<input value={name} />', 'No `onChange`. The state never changes, so React sets the field back after each letter.'],
            ['<input value={name} onChange={…} />', 'Right: controlled.'],
            ['<input defaultValue={name} />', 'Right: uncontrolled, with a first text.'],
            ['<input value={name} readOnly />', 'Right: it should not be changed.']
          ] } },
          { demo: 0 },
          { think: { q: 'Why does React not simply accept the letter?', a: 'You have said that the field should show `name`. `name` is still the same. So React keeps to what you said.' } }
        ]
      },
      {
        title: 'The warning, and where it comes from',
        body: [
          '"A component is changing an uncontrolled input to be controlled." The rule behind it is short:',
          { figure: 'rule' },
          'So the field changes sides when `value` is first `undefined` and later a text. This nearly always happens in one of these cases:',
          { ordered: ['`useState()` without a start value.', 'The data is still loading: `value={user.name}`, and `user` is still `{}`.', 'A key is missing in an object with all form values: `values.phone`.'] },
          'The solution: always give a text from the beginning.',
          { lines: { lang: 'jsx', rows: [
            ["useState('')", 'An empty text is a real value. The field is controlled from the start.'],
            ["value={user.name ?? ''}", 'If there is no name yet, take the empty text.']
          ] } },
          { think: { q: 'And what if a controlled value later becomes `null`?', a: 'Then the warning comes the other way round: "changing a controlled input to be uncontrolled". And the old text stays in the field.' } }
        ]
      },
      {
        title: '?? and not ||',
        body: [
          { word: ['??', 'It reacts only to `null` and `undefined`.'] },
          '`||` reacts to every falsy value, so also to `0` and to the empty text. With a number, this is a mistake:',
          { play: { id: 'nullish', title: 'Try it', task: 'Guess the four lines first. Then try it with `null`.', js: "const amount = 0;\n\nconsole.log([amount || 10]);\nconsole.log([amount ?? 10]);\n\nconst name = undefined;\n\nconsole.log([name || '']);\nconsole.log([name ?? '']);" } },
          { think: { q: 'A user types 0 as the amount, and the field shows 10. What is in the code?', a: '`value={amount || 10}`. With `??`, the 0 stays.' } }
        ]
      },
      {
        title: 'Validation while typing',
        body: [
          'The best reason for a controlled field is a message that appears while somebody is typing. The check itself is easy. The difficult question is **when** to show it.',
          'Do not store the error in a state of its own. It follows from the text, so calculate it at each render. Then it can never be out of date:',
          { word: ['Touched', 'If "This is not a valid email" already appears at the first letter, it annoys: nobody has finished typing yet. So only show the message once the user has **left** the field. The event for this is `onBlur`.'] },
          { lines: { title: 'EmailField.jsx', lang: 'jsx', rows: [
            ['const check = text =>', 'A normal function outside of the component. So it is easy to test.'],
            ["  text === '' ? 'Please enter your email.'", 'First case: empty.'],
            ["  : !text.includes('@') ? 'An email contains an @.' : null;", 'Second case, and otherwise `null`: no error.'],
            ['function EmailField() {', 'The component.'],
            ["  const [email, setEmail] = useState('');", 'State 1: the text.'],
            ['  const [touched, setTouched] = useState(false);', 'State 2: has the field been left once?'],
            ['  const error = check(email);', '**Calculated**, not stored.'],
            ['  const visible = touched && error;', 'Show it only when it is polite.'],
            ['  return <label>Email', 'The frame.'],
            ['    <input value={email}', 'Controlled.'],
            ['      onChange={e => setEmail(e.target.value)}', 'Each letter.'],
            ['      onBlur={() => setTouched(true)}', 'Leaving the field.'],
            ["      aria-invalid={visible ? true : undefined} aria-describedby=\"email-error\" />", 'So that a screen reader connects field and message.'],
            ['    <span id="email-error">{visible}</span>', 'The message. `null` shows nothing.'],
            ['  </label>;', 'The end of the frame.'],
            ['}', 'The end.']
          ] } },
          'After that, it checks at every letter. So the message **disappears** at the moment when the mistake is repaired. "Complain late, praise early" is a good rule for forms.',
          { play: { id: 'when', title: 'Try it: when does the message appear?', task: 'Read the four moments. What would be different without `touched`?', js: "const check = t => t === '' ? 'empty' : !t.includes('@') ? 'no @' : null;\n\nlet email = '', touched = false;\nconst show = what => console.log(what.padEnd(22), '->', (touched && check(email)) || 'no message');\n\nemail = 'as'; show('types \"as\"');\ntouched = true; show('leaves the field');\nemail = 'asha@'; show('types on: \"asha@\"');\nemail = 'asha'; show('deletes the @');" } },
          'When the form is sent, treat all fields as touched, show all messages, and put the focus into the first wrong field. Do not simply lock the button: a grey button does not say **why** it is grey.',
          'And check again on the server. The page only helps the user. Anybody can send a request without your page.',
          { think: { q: 'The check "Is this name still free?" asks the server. Would you do this at each letter?', a: 'No. Wait until the user stops typing for a moment (debounce), and ignore old answers. Otherwise each letter costs a request, and the answers can overtake each other.' } }
        ]
      },
      {
        title: 'Checkboxes, selects and files',
        body: [
          { table: { title: 'Which props?', head: ['Field', 'Controlled', 'Uncontrolled'], rows: [['Text, `textarea`', '`value`', '`defaultValue`'], ['`select`', '`value` on the `<select>`', '`defaultValue`'], ['Checkbox, radio', '`checked`', '`defaultChecked`'], ['File', 'Not possible', 'Always']] } },
          'With a checkbox you read `e.target.checked` and not `e.target.value`.',
          'A file field cannot be controlled, because the browser does not allow a page to choose a file. Otherwise any website could upload your files secretly. You only read what the user has chosen: `e.target.files`.',
          { think: { q: 'How do you empty a file field then?', a: 'Give it another `key`, and React creates a new one. Setting it to the empty text through a ref also works: the browser allows only this one value.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Which one for a real project?', body: [
        'Ask: does anything on the page depend on the text **while typing**? If yes: controlled. If no: uncontrolled is less code. You can mix both in one form.'
      ] },
      { title: 'Large forms', body: [
        'With 50 controlled fields in one component, everything renders at each key press. Give each field its own component, or use a library such as React Hook Form. It leaves the text in the browser.'
      ] },
      { title: 'The cursor jumps to the end', body: [
        'This happens when your `onChange` stores a different text from the one that was typed, for example in capital letters or with spaces. React writes the new text into the field, and the browser puts the cursor at the end. Often it is better to change the format when the user leaves the field.'
      ] },
      { title: 'Numbers', body: [
        '`e.target.value` is always a text, also with `type="number"`. Keep the text in the state and convert it when you calculate. If you convert at once, the user can hardly type "1." or empty the field.'
      ] },
      { title: 'Forms in React 19', body: [
        'A form can have a function: `<form action={save}>`. React gives it the `FormData`, and empties the uncontrolled fields after success. So uncontrolled fields have become more common again.'
      ] }
    ],
    walk: [
      'One form with both kinds. The password is checked live, the rest is not:',
      { code: { label: 'SignUp.jsx', lang: 'jsx', src: "function SignUp({ onSave }) {\n  const [password, setPassword] = useState('');\n  const tooShort = password.length > 0 && password.length < 8;\n\n  function submit(event) {\n    event.preventDefault();\n    const data = new FormData(event.target);\n    onSave({ email: data.get('email'), password });\n  }\n\n  return (\n    <form onSubmit={submit}>\n      <label>\n        Email <input name=\"email\" type=\"email\" required />\n      </label>\n      <label>\n        Password{' '}\n        <input\n          type=\"password\"\n          value={password}\n          onChange={e => setPassword(e.target.value)}\n        />\n      </label>\n      {tooShort && <p role=\"alert\">At least 8 characters</p>}\n      <button disabled={password.length < 8}>Sign up</button>\n    </form>\n  );\n}", notes: [
        '**The email** is uncontrolled. The browser remembers it and checks it too.',
        '**The password** is controlled, because the message and the button depend on it.',
        '**`tooShort`** is calculated and not stored.',
        '**`submit`** takes one value from the form and the other from the state.'
      ] } }
    ],
    mistakes: [
      { wrong: '`value` without `onChange`.', right: 'You cannot type. Add `onChange`, or use `defaultValue`.' },
      { wrong: '`useState()` for a text field.', right: "Start with `useState('')`." },
      { wrong: '`value` and `defaultValue` on the same field.', right: 'Decide for one of them.' },
      { wrong: '`value={amount || \'\'}`', right: 'The 0 disappears. Use `??`.' },
      { wrong: 'Reading `e.target.value` from a checkbox.', right: 'Use `e.target.checked`.' },
      { wrong: 'A state of its own for the error message.', right: 'It follows from the text. Calculate it while rendering.' }
    ],
    say: [
      'With a controlled input, React state is the source: I pass value and onChange. With an uncontrolled one, the browser keeps the text, and I read it when the form is sent, with FormData or a ref.',
      'React goes by the value prop. If it is undefined or null, the field is uncontrolled. The warning comes when it changes from undefined to a text, usually because the start value is missing or data is still loading. I give an empty text from the beginning.',
      'I control a field when something on the page depends on it while typing. For a simple form, uncontrolled is less code. A file field is always uncontrolled, because a page must not choose files for the user.'
    ],
    follow: [
      ['When do you choose uncontrolled inputs?', 'When I need the values only at sending, for example at login or in a contact form.'],
      ['How do you reset a form?', 'Controlled: I set the state back. Uncontrolled: `form.reset()`. A new `key` works for both.'],
      ['Is a controlled input slow?', 'With a normal form you notice nothing. It gets slow when much else renders with it. Then I move the state down into the field.'],
      ['Which warning comes with `value={null}`?', 'React says that `value` should not be null, and that you should use an empty text, or `undefined` for an uncontrolled field.'],
      ['When do you show a validation error?', 'After the user has left the field for the first time, and from then on at every letter, so that it disappears at once when it is repaired. When sending, I show all.']
    ],
    quiz: [
      ['Which prop makes a text field controlled?', '`value`, when it is not `undefined` or `null`.'],
      ['Which prop gives only the first text?', '`defaultValue`.'],
      ['You cannot type into a field. What is probably missing?', '`onChange`, or it does not change the state.'],
      ['What does `0 ?? 5` give?', '0.'],
      ['How do you read a checkbox?', '`e.target.checked`.'],
      ['Why is a file field always uncontrolled?', 'For safety, a page is not allowed to set the file.'],
      ['Which event tells you that the user has left the field?', '`onBlur`.']
    ],
    takeaways: [
      'Controlled: `value` and `onChange`. React remembers.',
      'Uncontrolled: `defaultValue`. The browser remembers.',
      '`undefined` or `null` means uncontrolled. Start with the empty text.',
      'Use `??` for the fallback, so that 0 stays.',
      'Control only what the page needs while typing.'
    ],
    figures: [
      {
        id: 'who', viewBox: '0 0 360 190', title: 'Who remembers the text?',
        desc: 'Left, controlled: state and field are connected in both directions. Right, uncontrolled: the field keeps the text, and it is read once when the form is sent.',
        caption: 'Controlled: a circle at each letter. Uncontrolled: read once at the end.',
        svg: `${T(86, 18, 'controlled', 'd-bold d-mid')}${B(16, 30, 140, 44, 'f-yellow', 'state')}${B(16, 128, 140, 44, 'f-blue', 'field')}${A('M56 78 V124')}${A('M116 124 V78')}${T(34, 105, 'value', 'd-dim d-small d-mid')}${T(154, 105, 'onChange', 'd-dim d-small d-mid')}${T(274, 18, 'uncontrolled', 'd-bold d-mid')}${B(204, 30, 140, 44, 'f-yellow', 'field', 'keeps the text')}${A('M274 78 V124')}${T(316, 105, 'on send', 'd-dim d-small d-mid')}${B(204, 128, 140, 44, 'f-blue', 'your function')}`
      },
      {
        id: 'rule', viewBox: '0 0 360 150', title: 'The rule of React',
        desc: 'value is undefined or null: uncontrolled. value is a text, also an empty one: controlled. A change between them causes the warning.',
        caption: 'The empty text is on the controlled side.',
        svg: `${B(6, 10, 160, 60, 'f-grey', 'undefined, null')}${B(194, 10, 160, 60, 'f-green', "'' or 'Asha'")}${T(86, 90, 'uncontrolled', 'd-text d-mid')}${T(274, 90, 'controlled', 'd-text d-mid')}${A('M130 112 H230')}${T(180, 138, 'changing sides: warning', 'd-bold d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'letter', viewBox: '0 0 360 150', title: 'One letter in a controlled field',
        desc: 'Four steps: the user types, onChange runs, the state changes, the field shows the new state.',
        svg: frames([
          ['The state is "As". The user presses the key "h".', `${B(6, 40, 104, 60, 'f-blue', 'key: h')}${B(128, 40, 104, 60, 'f-grey', 'state', 'As')}${B(250, 40, 104, 60, 'f-grey', 'field', 'As')}`],
          ['`onChange` runs. `e.target.value` is "Ash".', `${B(6, 40, 104, 60, 'f-yellow', 'onChange', 'Ash')}${B(128, 40, 104, 60, 'f-grey', 'state', 'As')}${B(250, 40, 104, 60, 'f-grey', 'field', 'As')}${A('M112 70 H124')}`],
          ['`setName` changes the state, and React renders.', `${B(6, 40, 104, 60, 'f-grey', 'onChange', 'Ash')}${B(128, 40, 104, 60, 'f-yellow', 'state', 'Ash')}${B(250, 40, 104, 60, 'f-grey', 'field', 'As')}${A('M112 70 H124')}`],
          ['The field shows the new state: "Ash".', `${B(6, 40, 104, 60, 'f-grey', 'onChange', 'Ash')}${B(128, 40, 104, 60, 'f-grey', 'state', 'Ash')}${B(250, 40, 104, 60, 'f-green', 'field', 'Ash')}${A('M234 70 H246')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Three kinds of fields',
        intro: 'Choose a kind and type something into the field.',
        markup: `<div class="demo-controls"><label>Kind <select class="cu-k"><option value="c">value + onChange</option><option value="f">value without onChange</option><option value="u">defaultValue</option></select></label></div><div class="demo-stage"><label>Name <input class="cu-i"></label><p>State in React: <b class="cu-s"></b></p><p>Renders: <b class="cu-n"></b></p></div><p class="demo-readout cu-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let state, n;
          function draw(t) { G.put($('.cu-s'), $('.cu-k').value === 'u' ? 'does not know the text' : state); G.put($('.cu-n'), n); G.put($('.cu-r'), t); }
          function reset() { state = 'Asha'; n = 1; $('.cu-i').value = 'Asha'; draw('Type something.'); }
          $('.cu-i').addEventListener('input', e => {
            const k = $('.cu-k').value;
            if (k === 'c') { state = e.target.value; n++; draw('The state follows each letter, and the component renders.'); }
            else if (k === 'f') { e.target.value = state; draw('React set the field back to the state. You cannot type.'); }
            else draw('The browser keeps the text. React does nothing.');
          });
          $('.cu-k').addEventListener('change', reset); reset();
        },
        read: 'In the second case nothing is broken. React does exactly what the code says: always show the state.'
      }
    ],
    prereqs: [['react-basics', 'components and events'], ['props-vs-state', 'one owner for each value'], ['usestate-vs-useref', 'reading a real element']],
    related: ['refactor-form-usereducer', 'react19-forms-actions', 'html-forms', 'virtual-dom-reconciliation-keys', 'multi-step-form-wizard'],
    staff: [
      'Decide per field who owns the text: control the fields the page reacts to, and leave the rest to the browser.',
      'Format on blur, or restore the caret yourself, because changing the text during typing moves the caret to the end.',
      'Give a form `key={record.id}`, so that switching records creates fresh inputs with the right starting values.',
      'Simple forms can use named inputs, built-in checks and `FormData`; the server must still validate everything.'
    ],
    sources: [
      ['React Docs: <input>', 'https://react.dev/reference/react-dom/components/input'],
      ['React Docs: <form>', 'https://react.dev/reference/react-dom/components/form'],
      ['MDN: <input type="file">', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/file']
    ],
    portal: { good: ['Controlled: React state owns the text through `value` and `onChange`. Uncontrolled: the browser owns it and you read it on submit.', 'The warning means `value` went from `undefined` or `null` to text. Start with `""` and use `??`, because `||` hides a real 0.'], code: { lang: 'jsx', tags: ['react', 'forms', 'state'], src: '<input value={user?.name ?? \'\'} onChange={e => rename(e.target.value)} /> // controlled\n<input name="email" defaultValue={email} /> // uncontrolled, read with FormData' } },
  });
})();
