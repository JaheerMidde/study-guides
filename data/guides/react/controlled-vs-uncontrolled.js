(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // Stepper pieces: the state in React on the left, the box in the browser on the right.
  const st = (c, v, note = '') => B(30, 40, 260, 80, c, ['state: name', 'd-bold'], [v, M], ...(note ? [[note, S]] : []));
  const box = (c, v, note = '') => B(430, 40, 260, 80, c, ['input on the page', 'd-bold'], [v, M], ...(note ? [[note, S]] : []));

  registerGuide('controlled-vs-uncontrolled', {
    schema: 2,
    id: 'controlled-vs-uncontrolled', track: 'react', order: 5, level: 'Easy',
    title: 'Controlled vs uncontrolled inputs, and the "changing an uncontrolled input" warning',
    concepts: ['react', 'forms', 'state', 'dom'],
    verified: '2026-12-24',
    goal: 'A settings page loads your profile, fills in your name, and prints a long warning about "changing an uncontrolled input to be controlled". On the same page a quantity of 0 shows as an empty box, and one field refuses to let you type. By the end of this guide you will know who holds the text in each kind of input, what the warning is really telling you, how to fix all three problems, and when it is better to let the browser keep the text.',
    question: ['Controlled vs uncontrolled inputs, and the "changing an uncontrolled input" warning.'],
    ask: [
      'What is the difference between a controlled and an uncontrolled input in React?',
      'What causes the warning: *"A component is changing an uncontrolled input to be controlled"*?',
      'Why does `<input value={name} />` (with no `onChange`) stop me from typing?',
      'Why must `<input type="file">` always be uncontrolled?'
    ],
    plain: 'Text in a form can be remembered by React or by the browser. What goes wrong when it is not clear which of them is in charge, and how do you choose?',
    expects: [
      'That you define the two by **who owns the current value**: React state, or the DOM.',
      'That you know the exact rule: an input is controlled when `value` is **anything except `undefined` or `null`**.',
      'That you explain the warning as a **change of owner** between two renders, usually when data arrives.',
      'That you use `??` and not `||` for the fallback, and can say what `||` does to **0**.',
      'That you can argue for **uncontrolled** inputs too, instead of calling them bad practice.'
    ],
    words: [
      ['Input', 'A form field such as a text box, a checkbox or a file picker.'],
      ['DOM', 'The browser\'s live tree of page elements. Every `<input>` element in it remembers its own text.'],
      ['Controlled input', 'An input whose text is decided by React. You pass `value`, and the box shows exactly that.'],
      ['Uncontrolled input', 'An input whose text is kept by the browser. React sets it up once and then leaves it alone.'],
      ['`value`', 'The prop that makes a text input controlled.'],
      ['`defaultValue`', 'The starting text of an uncontrolled input. React uses it when the input appears and ignores later changes.'],
      ['`onChange`', 'The function React calls each time the user changes the input. In React it runs on every keystroke.'],
      ['`checked`', 'The prop that controls a checkbox or a radio button. It does the job that `value` does for text.'],
      ['`undefined` and `null`', 'Two ways of saying "no value here". As a `value` prop, both mean "this input is not controlled".'],
      ['Nullish fallback `??`', '`a ?? b` gives `b` only when `a` is `null` or `undefined`.'],
      ['Falsy', 'A value that counts as false in a condition: `false`, `0`, `""`, `null`, `undefined` and `NaN`.'],
      ['`FormData`', 'A browser object that collects every named field in a form, so you can read them all at once.'],
      ['Caret', 'The blinking line that shows where the next letter will go.'],
      ['Validation', 'Checking what the user typed, either on each keystroke or when they submit.']
    ],
    prereqs: [['react-basics', 'components, props and events'], ['props-vs-state', 'one owner for each value'], ['usestate-vs-useref', 'reading a real element']],
    analogy: {
      title: 'the teleprompter and the whiteboard',
      paras: [
        'A newsreader with a teleprompter says exactly what is on the screen. If they want to say something else, they ask the control room, the text on the screen changes, and then they read it. The control room always knows the words. A teacher at a whiteboard works differently. They write whatever they like, and somebody who wants to know what it says has to walk over and look.',
        'Both ways work well. Trouble starts when the arrangement changes in the middle of the lesson. The teacher is writing freely, and suddenly a voice says, "From now on, read only what is on the screen." What happens to the words already on the board? That is the warning. A controlled input is the newsreader, and an uncontrolled one is the teacher. The fix is not to silence the voice. It is to decide at the start who is in charge.'
      ]
    },
    figures: [
      {
        id: 'owner', viewBox: '0 0 720 300', title: 'Who holds the text?',
        desc: 'Two halves. On the left, a controlled input: React state holds Asha, an arrow labelled value leads to the input, and an arrow labelled onChange leads back, so they form a loop. On the right, an uncontrolled input: React sends defaultValue once, the input itself holds Asha, and the code reads it only when the form is submitted.',
        caption: 'On the left React knows the text **after every keystroke**. On the right it finds out **when it asks**.',
        svg: `${T(170, 26, 'controlled', 'd-title d-mid')}${T(550, 26, 'uncontrolled', 'd-title d-mid')}${L('M360 12 V288')}
          ${B(50, 48, 240, 64, 'f-green', ['React state', 'd-bold'], ['name = "Asha"', M])}${B(50, 206, 240, 64, 'f-grey', ['input', 'd-bold'], ['shows "Asha"', M])}
          ${A('M110 112 V200', '-good')}${T(100, 160, 'value', 'd-mono d-end')}${A('M230 206 V118', '-good')}${T(240, 160, 'onChange', M)}
          ${B(430, 48, 240, 64, 'f-grey', ['React', 'd-bold'], ['does not know the text', S])}${B(430, 206, 240, 64, 'f-green', ['input', 'd-bold'], ['holds "Asha"', M])}
          ${A('M490 112 V200')}${T(480, 152, 'defaultValue', 'd-mono d-end')}${T(480, 170, 'once', S + ' d-end')}${A('M610 206 V118')}${T(620, 152, 'read on', S)}${T(620, 170, 'submit', S)}`
      },
      {
        id: 'flip', viewBox: '0 0 720 280', title: 'How the warning happens',
        desc: 'Two rows over time. In the top row the first render has value undefined, so the browser owns the text. Then the profile loads and value becomes Asha, so React owns it. The owner has changed, and React prints the warning, in red. In the bottom row the first value is an empty string, so React owns the text in both renders and there is no warning, in green.',
        caption: 'The warning is about **a change of owner**, not about the text. An empty string keeps React in charge from the start.',
        svg: `${T(230, 24, 'before the data arrives', 'd-dim d-mid')}${T(560, 24, 'after it arrives', 'd-dim d-mid')}
          ${T(12, 70, 'user?.name', M)}${B(120, 40, 220, 72, 'f-yellow', ['value = undefined', M], ['the browser is in charge', S])}${A('M340 76 H444', '-bad')}${T(392, 64, 'warning', 'd-bad d-small d-mid')}${B(450, 40, 220, 72, 'f-red', ['value = "Asha"', M], ['now React is in charge', 'd-bad d-small'])}
          ${L('M12 140 H708')}
          ${T(12, 194, 'user?.name', M)}${T(12, 212, '?? ""', 'd-mono d-good')}${B(120, 168, 220, 72, 'f-green', ['value = ""', M], ['React is in charge', S])}${A('M340 204 H444', '-good')}${T(392, 192, 'fine', 'd-good d-small d-mid')}${B(450, 168, 220, 72, 'f-green', ['value = "Asha"', M], ['React is in charge', S])}`
      },
      {
        id: 'frozen', viewBox: '0 0 720 230', title: 'A value without onChange',
        desc: 'Four boxes. The state says Asha. The user types an exclamation mark and the browser shows it for an instant. Nobody updates the state. React puts Asha back, because the value prop still says Asha. The box appears to be frozen.',
        caption: 'The field is not disabled. React **keeps its promise** that the box shows `value`, and nobody has changed `value`.',
        svg: `${[['1. value says', '"Asha"', 'f-grey'], ['2. the user types', '"Asha!"', 'f-blue'], ['3. no onChange', 'state is "Asha"', 'f-yellow'], ['4. React restores', '"Asha"', 'f-red']].map(([a, b, k], i) => `${B(12 + i * 178, 60, 160, 80, k, [a, 'd-bold'], [b, M])}${i < 3 ? A(`M${172 + i * 178} 100 H${184 + i * 178}`) : ''}`).join('')}${A('M626 140 V184 H92 V146', '-bad')}${T(360, 208, 'the same on every keystroke', 'd-bad d-mid d-small')}`
      },
      {
        id: 'fallback', viewBox: '0 0 720 320', title: 'What || and ?? do to real values',
        desc: 'A table with five values. For Asha, both give Asha. For the number 0, or gives an empty box, shown in red, and nullish gives 0, shown in green. For an empty string both give an empty string. For null and for undefined both give an empty string, which is what we want.',
        caption: '`||` replaces everything falsy, **including a real 0**. `??` replaces only a missing value.',
        svg: `${T(120, 26, 'the data', 'd-dim d-mid')}${T(350, 26, 'data || ""', 'd-mono d-mid')}${T(580, 26, 'data ?? ""', 'd-mono d-mid')}
          ${[['"Asha"', '"Asha"', '"Asha"', 0], ['0', '""', '0', 1], ['""', '""', '""', 0], ['null', '""', '""', 0], ['undefined', '""', '""', 0]].map(([a, b, c, bad], i) => { const y = 40 + i * 54; return B(20, y, 200, 42, 'f-blue', [a, M]) + B(250, y, 200, 42, bad ? 'f-red' : 'f-grey', [b + (bad ? '  the 0 is gone' : ''), 'd-mono' + (bad ? ' d-bad' : '')]) + B(480, y, 200, 42, bad ? 'f-green' : 'f-grey', [c, 'd-mono' + (bad ? ' d-good' : '')]); }).join('')}`
      },
      {
        id: 'choose', viewBox: '0 0 720 320', title: 'Which kind should this field be?',
        desc: 'Three questions from top to bottom. Is it a file input? Then it is uncontrolled, because the browser does not allow anything else. Does the page react while the user types? Then use a controlled input. Do you need the values only on submit? Then use an uncontrolled input and read them with FormData.',
        caption: 'Ask **when** you need the text. During typing means controlled. At submit time means the browser can keep it.',
        svg: `${[['Is it a file picker?', '', 'uncontrolled', 'the browser insists', 'f-grey'], ['Must the page react', 'while the user types?', 'controlled', 'value and onChange', 'f-green'], ['Are the values needed', 'only on submit?', 'uncontrolled', 'defaultValue and FormData', 'f-yellow']].map(([a, b, c, d, k], i) => `${b ? B(30, 16 + i * 102, 280, 66, 'f-blue', a, b) : B(30, 16 + i * 102, 280, 66, 'f-blue', a)}${A(`M310 ${49 + i * 102} H424`, '-good')}${T(366, 41 + i * 102, 'yes', 'd-good d-small d-mid')}${B(430, 16 + i * 102, 260, 66, k, [c, 'd-bold'], [d, S])}${i < 2 ? A(`M170 ${82 + i * 102} V${112 + i * 102}`) + T(182, 103 + i * 102, 'no', S) : ''}`).join('')}`
      }
    ],
    steppers: [{
      id: 'keystroke', viewBox: '0 0 720 205', title: 'One keystroke in a controlled input',
      desc: 'Six frames follow one letter. State and input both say Ash. The user types a, the browser shows Asha, React calls onChange, the handler sets the state to Asha, the component renders with the new value, and React finds that the box already shows it.',
      svg: `<g class="step-frame" data-caption="Step 1: state and input agree. Both say Ash. React put that text there, through the value prop.">${st('f-green', '"Ash"')}${box('f-green', '"Ash"')}${A('M290 80 H424', '-good')}${T(357, 68, 'value', 'd-mono d-mid')}</g>
        <g class="step-frame" data-caption="Step 2: the user types an a. The browser changes the box at once. For a moment the input is ahead of the state.">${st('f-grey', '"Ash"')}${box('f-blue', '"Asha"', 'one letter ahead')}${T(357, 180, 'the browser reacts first', S + ' d-mid')}</g>
        <g class="step-frame" data-caption="Step 3: React calls onChange. The event carries the new text in event.target.value. This is your only chance to accept the letter.">${st('f-grey', '"Ash"')}${box('f-blue', '"Asha"')}${A('M430 80 H296')}${T(361, 68, 'onChange', 'd-mono d-mid')}${T(357, 180, 'event.target.value is "Asha"', 'd-mono d-mid')}</g>
        <g class="step-frame" data-caption="Step 4: the handler calls setName with that text. React stores it and plans a render. You could also have changed the text here, for example to capital letters.">${st('f-yellow', 'setName("Asha")', 'render planned')}${box('f-blue', '"Asha"')}</g>
        <g class="step-frame" data-caption="Step 5: the component renders. This time name is Asha, so the input is described with the value Asha.">${st('f-green', '"Asha"')}${box('f-blue', '"Asha"')}${A('M290 80 H424', '-good')}${T(357, 68, 'value', 'd-mono d-mid')}</g>
        <g class="step-frame" data-caption="Step 6: React compares the box with the value. They are equal, so there is nothing to change, and the caret stays where it is. The loop took a few milliseconds and the user noticed nothing.">${st('f-green', '"Asha"')}${box('f-green', '"Asha"', 'nothing to change')}${T(357, 180, 'in step again', 'd-good d-mid')}</g>`
    }],
    bigPicture: [
      'An `<input>` is unusual among page elements, because it has a memory of its own. The browser stores what the user types whether React is there or not. So every field in a React form has two possible owners for its text, and somebody has to choose.',
      { figure: 'owner' },
      'You make the choice with one prop. If you pass `value`, React is in charge. If you do not, the browser is. Most form bugs in React come from a field that is unclear about this, or that changes its mind.'
    ],
    stepsIntro: ['The example is the settings page of `studio.example`. It has a display name, a number of seats, a newsletter checkbox and a profile photo. The saved values arrive from a server about half a second after the page opens.'],
    steps: [
      {
        title: 'controlled means that React decides what the box shows',
        body: [
          'A controlled input has two parts: `value={name}` and an `onChange` that updates `name`. The first says what to show. The second is how the user\'s typing gets into the state. Neither is enough alone.',
          { stepper: 'keystroke' },
          'Because your code sees every keystroke, it can react to each one. You can show "3 characters left", disable the Save button, turn letters into capitals, or keep two fields in step. If you call `setName("")`, the box is cleared, since it always shows the state.',
          'The price is a render on every keystroke. For an ordinary form nobody will notice. It matters when the state lives high up in a large page, and then the usual cure is to move it closer to the field.'
        ]
      },
      {
        title: 'uncontrolled means that the browser keeps the text',
        body: [
          'Leave out `value`, and the input works as it does in plain HTML. The user types, the browser remembers, and React is not involved. If you want a starting text, use `defaultValue`.',
          'When you need the text, you ask for it. The easiest moment is when the form is submitted: `new FormData(form)` collects every field that has a `name`. You can also read a single field through a ref.',
          'The word `default` is meant literally. React uses `defaultValue` when the input first appears. If the prop changes later, the box stays as it is, because the user may have typed something, and overwriting that would be rude.',
          'Uncontrolled inputs are not old-fashioned or wrong. A login form with two fields and a button needs nothing more.'
        ]
      },
      {
        title: 'the exact rule is about undefined and null',
        body: [
          'How does React know which kind you want? It looks at the `value` prop. If it is `undefined` or `null`, the input is uncontrolled. If it is anything else, including an empty string, the input is controlled.',
          'This is why `<input value={user?.name} />` is a trap. Before the profile has loaded, `user` is empty and the expression gives `undefined`. You meant to write a controlled input. React received an uncontrolled one.',
          { figure: 'flip' },
          'Half a second later the data arrives, and the same input has a real value. The owner changes from the browser to React in the middle of the input\'s life. React prints the warning because it cannot know what you want: if the user has already typed something, should that text win or the loaded name?',
          { callout: { kind: 'warn', paras: ['An input must be controlled for its whole life, or uncontrolled for its whole life. A controlled `value` must never be `undefined` or `null`.'] } }
        ]
      },
      {
        title: 'fix the warning at its source',
        body: [
          'The best fix is to start the state with a real value: `useState("")` and not `useState()`. The second form starts with `undefined`, which is the most common cause of the warning after late data.',
          'If the value comes from an object that may be missing, add a fallback: `value={user?.name ?? ""}`. While the data is loading, the box is empty **and** controlled.',
          'Think about what the user sees as well. An empty box that fills itself half a second later invites people to start typing too early. It is often better to show a placeholder until the data is there and only then render the form. In that case the starting value is right from the first moment.',
          'The warning also exists the other way round: "changing a controlled input to be uncontrolled". It has the same cause in reverse, such as clearing a form with `setName(undefined)`. Use `setName("")`.'
        ]
      },
      {
        title: 'use ?? for the fallback, because || deletes zeros',
        body: [
          'You will often see `value={seats || ""}`. It silences the warning and causes a quieter bug. `||` replaces every falsy value, and 0 is falsy. A customer with 0 seats sees an empty box and thinks that nothing was saved.',
          { figure: 'fallback' },
          '`??` replaces only `null` and `undefined`, which are the two values that make an input uncontrolled. The two rules match exactly, so `?? ""` is always the right tool here.',
          'One more detail about numbers: the browser always gives you text. Even with `type="number"`, `event.target.value` is `"12"` and not `12`. Keep the text in the state while the user is typing, and convert it when you save. Otherwise an empty box turns into 0 while somebody is deleting a digit.'
        ]
      },
      {
        title: 'a value without onChange freezes the field',
        body: [
          'The third problem on our page is a box that ignores the keyboard. The code is `<input value={name} />`, with no `onChange`.',
          { figure: 'frozen' },
          'React is doing what you asked. You said that the box shows `name`. The user pressed a key and `name` did not change, so React puts the old text back. In development it also prints a warning that names the three ways out.',
          'Choose by what you meant. If the user should edit the text, add `onChange`. If they should edit it but you do not need to follow along, use `defaultValue`. If they should not edit it at all, add `readOnly`, which says so to the user, to screen readers and to React.'
        ]
      },
      {
        title: 'checkboxes, selects and files have their own rules',
        body: [
          'A checkbox is controlled with `checked`, not with `value`. Its `value` is only the text that is sent with the form. In the handler, read `event.target.checked`.',
          'In React, `<select>` and `<textarea>` take a `value` prop like a text input. This differs from HTML, where the selected option carries a `selected` attribute and a textarea has its text between the tags.',
          { table: { title: 'The props for each kind of field', head: ['Field', 'Controlled', 'Uncontrolled', 'Read in the handler'], rows: [['Text, number, date', '`value`', '`defaultValue`', '`event.target.value`'], ['Textarea', '`value`', '`defaultValue`', '`event.target.value`'], ['Select', '`value` on `<select>`', '`defaultValue`', '`event.target.value`'], ['Checkbox, radio', '`checked`', '`defaultChecked`', '`event.target.checked`'], ['File', 'Not possible', 'Always', '`event.target.files`']], note: 'Each controlled prop needs an `onChange` beside it.' } },
          'A file picker is always uncontrolled, and the reason is security. If a page could set the value of a file input, it could choose a file from your disk and upload it without asking. Browsers therefore let scripts clear the field and nothing more. You can still keep the **chosen file** in state, in order to show a preview. You just cannot push it back into the input.',
          { figure: 'choose' }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'When a form field misbehaves' },
      { ordered: ['Does it warn about changing owner? Find where `value` can be `undefined` or `null`, and start with `""`.', 'Does it refuse to accept typing? Look for a `value` without a working `onChange`.', 'Does it show an empty box for a real 0? Replace `||` with `??`.', 'Does it ignore new data? Look for `defaultValue`, and give the form a key based on the record.', 'Does the caret jump to the end? Look for code that changes the text while the user types, or that updates the state later instead of straight away.'] },
      { callout: { kind: 'version', paras: ['In React 19 you can pass a function to `<form action={…}>`. React calls it with the `FormData` and resets the uncontrolled fields after it succeeds. In React 18, use `onSubmit` with `event.preventDefault()` and reset the form yourself (verify on your React version).'] } }
    ],
    staffIntro: 'A staff-level answer adds four points: the choice of owner is also a choice about speed, formatting while typing needs care with the caret, switching records needs a key, and simple forms can lean on the browser.',
    staffPoints: [
      { title: 'Choose the owner by who needs the text, and when', body: [
        'A common rule says "always use controlled inputs". It is easy to remember and makes some forms worse. A form with 60 fields in one state object renders 60 fields for every letter. Uncontrolled fields, or a form library that is built on them, avoid that work completely.',
        { callout: { kind: 'staff', paras: ['The two kinds can be mixed in one form. Control the country field, because the list of regions depends on it, and leave the address lines to the browser. Decide per field, and write down why for the next person.'] } }
      ] },
      { title: 'Formatting while typing can move the caret', body: [
        'Suppose you insert spaces into a card number as the user types. When the new value differs from what the browser has just shown, React writes the whole text into the box, and the browser puts the caret at the end. Correcting a digit in the middle becomes very annoying.',
        'The simplest cure is to format when the user leaves the field, not on each keystroke. If the design insists on live formatting, you have to save the caret position and restore it after the update, and test this with deletion and pasting. A well-tested library usually costs less than doing it yourself.',
        'A delayed update has a similar effect. The state of a controlled input must be updated inside the handler and not after an `await`, or React restores the old text in the meantime.'
      ] },
      { title: 'Give each record its own form', body: [
        'An admin page lets you pick a customer and edit the details. With `defaultValue`, choosing another customer changes the prop and not the boxes, so the first customer\'s text stays. With state that was started from props, the same thing happens.',
        'Put `key={customer.id}` on the form. A new customer is then a new form, with new inputs and new starting values. This works for both kinds of field and needs no reset code.'
      ] },
      { title: 'Let the platform do the work in simple forms', body: [
        'The browser already collects values, checks `required` and `type="email"`, and moves focus to the first invalid field. A form with named, uncontrolled inputs and `FormData` uses all of that, needs very little state, and can work before the JavaScript has loaded if the server handles the submit.',
        { callout: { kind: 'staff', paras: ['Whatever the form does in the browser, the server has to check again. Browser validation helps honest users to finish faster. It protects nothing, because anyone can send a request without your form.'] } }
      ] }
    ],
    walks: [
      { label: 'NameField.jsx: from the warning to the fix', lang: 'jsx',
        code: `// NameField.jsx: two ways to cause the warning, and one way out
// 1. No starting value: name is undefined in the first render
const [name, setName] = useState();
<input value={name} onChange={e => setName(e.target.value)} />

// 2. Late data: user is null until the request finishes
<input value={user?.name} onChange={rename} />

// Fixed: React is in charge from the first render to the last
const [name, setName] = useState('');
<input value={name} onChange={e => setName(e.target.value)} />
<input value={user?.name ?? ''} onChange={rename} />`,
        notes: [
          'In the first example the warning appears with the **first keystroke**. Until then the input is uncontrolled. The keystroke sets the state, `value` becomes text, and the owner changes.',
          'In the second it appears when the request finishes, without any action from the user. That is why it can look as if the network were to blame.',
          'Both fixes make sure that `value` is text in every render. Nothing about the handler had to change.'
        ] },
      { label: 'SettingsForm.jsx: controlled, with live feedback', lang: 'jsx',
        code: `// SettingsForm.jsx: the page reacts while you type
export function SettingsForm({ initial, onSave }) {
  const [name, setName] = useState(initial.name);
  const [seats, setSeats] = useState(String(initial.seats));
  const [news, setNews] = useState(initial.news);
  const tooLong = name.length > 30;

  return (
    <form onSubmit={e => {
      e.preventDefault();
      onSave({ name, seats: Number(seats), news });
    }}>
      <label>Name <input value={name} onChange={e => setName(e.target.value)} /></label>
      {tooLong && <p role="alert">Use 30 characters or fewer.</p>}
      <label>Seats <input type="number" min="0" value={seats}
        onChange={e => setSeats(e.target.value)} /></label>
      <label><input type="checkbox" checked={news}
        onChange={e => setNews(e.target.checked)} /> Send me news</label>
      <button disabled={tooLong}>Save</button>
    </form>
  );
}

<SettingsForm key={customer.id} initial={customer} onSave={save} />`,
        notes: [
          'The name is controlled because the page responds to it: the message and the disabled button both depend on its length. `tooLong` is calculated, so it needs no state.',
          '`seats` stays text while it is being edited. `String(0)` is `"0"`, so a zero is visible, and `Number(seats)` converts it once, when saving.',
          'The checkbox uses `checked` in both places. With `value={news}` it would look right at first and never change.',
          'The parent shows this form only when `customer` has loaded, and the key gives each customer a fresh one.'
        ] },
      { label: 'LoginForm.jsx: uncontrolled, read once', lang: 'jsx',
        code: `// LoginForm.jsx: the browser keeps the text until submit
export function LoginForm({ onLogin }) {
  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onLogin(data.get('email'), data.get('password'));
  }
  return (
    <form onSubmit={submit}>
      <label>Email <input name="email" type="email" required autoComplete="email" /></label>
      <label>Password <input name="password" type="password" required
        autoComplete="current-password" /></label>
      <button>Sign in</button>
    </form>
  );
}`,
        notes: [
          'There is no state at all, and typing causes no renders. The `name` attributes matter, because `FormData` uses them to label the values. A field without a name is left out.',
          'The browser checks `required` and `type="email"` before it fires the submit event, so `submit` runs only when both pass.',
          'If the design later asks for a password strength meter, control that one field. The email field can stay as it is.'
        ] },
      { label: 'PhotoPicker.jsx: the file input stays with the browser', lang: 'jsx',
        code: `// PhotoPicker.jsx: keep the chosen file in state, not the input's value
export function PhotoPicker({ onPick }) {
  const [file, setFile] = useState(null);
  const inputRef = useRef(null);

  function clear() {
    setFile(null);
    inputRef.current.value = ''; // the only value a script may set
  }
  return (
    <>
      <label>Photo <input ref={inputRef} type="file" accept="image/*"
        onChange={e => { const f = e.target.files[0] ?? null; setFile(f); onPick(f); }} /></label>
      {file && <p>{file.name} <button type="button" onClick={clear}>Remove</button></p>}
    </>
  );
}`,
        notes: [
          'The input has no `value` prop. The user chooses, the browser remembers, and `onChange` tells you what was chosen.',
          'The state holds a copy of the information that the page needs, which is the file. It does not try to control the input.',
          'Removing the file takes two steps, because there are two memories. Clearing the input also matters for a practical reason: choosing the same file again would otherwise not fire a change event.'
        ] }
    ],
    demos: [
      {
        title: 'Who is in charge of this box?',
        intro: 'Type into the real input below. Switch between four ways of writing it, and compare the text in the browser with the state in React.',
        markup: `<div class="demo-controls"><label>The code <select class="cu-mode"><option value="controlled">value and onChange</option><option value="frozen">value without onChange</option><option value="default">defaultValue</option><option value="upper">value, and onChange makes capitals</option></select></label><button type="button" class="cu-set">setName("Ben") from outside</button><button type="button" class="cu-reset">Reset</button></div>
          <div class="demo-stage"><label>Display name <input class="cu-input" type="text" autocomplete="off" spellcheck="false"></label><table><tbody><tr><th scope="row">Text in the browser</th><td class="cu-dom"></td></tr><tr><th scope="row">State in React</th><td class="cu-state"></td></tr><tr><th scope="row">Renders since reset</th><td class="cu-renders"></td></tr></tbody></table></div><p class="demo-readout cu-read" aria-live="polite"></p>`,
        css: '.cu-input{margin:0 0 10px 6px}',
        js(root, G) {
          const $ = s => root.querySelector(s), input = $('.cu-input'), mode = $('.cu-mode');
          let state, renders;
          const show = note => { G.put($('.cu-dom'), '"' + input.value + '"'); G.put($('.cu-state'), '"' + state + '"'); G.put($('.cu-renders'), renders); G.put($('.cu-read'), note); };
          input.addEventListener('input', () => {
            const typed = input.value;
            if (mode.value === 'default') { show('The browser kept the letter. React was not asked and did not render.'); return; }
            if (mode.value === 'frozen') { input.value = state; show('You typed "' + typed + '". The state did not change, so React put "' + state + '" back.'); return; }
            state = mode.value === 'upper' ? typed.toUpperCase() : typed; renders++;
            if (input.value !== state) { const at = input.selectionStart; input.value = state; if (document.activeElement === input) input.setSelectionRange(at, at); }
            show(mode.value === 'upper' ? 'The handler changed the text before storing it, and the box shows the stored version.' : 'The state followed the keystroke, so both say the same.');
          });
          $('.cu-set').addEventListener('click', () => { state = 'Ben'; renders++; if (mode.value !== 'default') input.value = state; show(mode.value === 'default' ? 'The state is "Ben", and the box ignores it. defaultValue is used only when the input first appears.' : 'The box shows the state, so it changed to "Ben".'); });
          function reset() { state = 'Asha'; renders = 0; input.value = 'Asha'; show(mode.value === 'frozen' ? 'Try to type. The box will not accept it.' : 'Type something, then set the name from outside.'); }
          mode.addEventListener('change', reset); $('.cu-reset').addEventListener('click', reset);
          reset();
        },
        read: 'In the second version the outside button still works. The box is not broken. It follows the state, and only the keyboard has no way to change the state.'
      },
      {
        title: 'Will it warn?',
        intro: 'Choose what the server returns and how the value is written. The expression is evaluated for the render before the data arrives and the one after.',
        markup: `<div class="demo-controls"><label>The server returns <select class="cw-data"><option value="name">"Asha"</option><option value="zero">0</option><option value="empty">an empty string</option><option value="null">null</option></select></label><label>You write value as <select class="cw-code"><option value="none">data</option><option value="or">data || ""</option><option value="nullish">data ?? ""</option></select></label></div>
          <div class="demo-stage"><table><thead><tr><th scope="col">Render</th><th scope="col">value</th><th scope="col">In charge</th><th scope="col">The user sees</th></tr></thead><tbody class="cw-rows"></tbody></table></div><p class="demo-readout cw-read" aria-live="polite"></p>`,
        js(root, G) {
          const $ = s => root.querySelector(s), data = { name: 'Asha', zero: 0, empty: '', null: null };
          const apply = { none: d => d, or: d => d || '', nullish: d => d ?? '' };
          const print = v => typeof v === 'string' ? '"' + v + '"' : String(v);
          function draw() {
            const loaded = data[$('.cw-data').value], f = apply[$('.cw-code').value], v = [f(undefined), f(loaded)];
            const controlled = v.map(x => x !== undefined && x !== null);
            G.put($('.cw-rows'), v.map((x, i) => G.el('tr', {}, G.el('th', { scope: 'row' }, i ? 'After loading' : 'Before loading'), G.el('td', {}, G.el('code', {}, print(x))), G.el('td', {}, controlled[i] ? 'React' : 'the browser'), G.el('td', {}, controlled[i] && x !== '' ? String(x) : 'an empty box'))));
            const lost = loaded === 0 && v[1] === '';
            G.put($('.cw-read'), controlled[0] !== controlled[1] ? 'Warning: a component is changing an uncontrolled input to be controlled.' : lost ? 'No warning, and a wrong display: the real value 0 has disappeared.' : controlled[0] ? 'No warning, and the value is shown correctly.' : 'No warning, because the browser is in charge both times. The field was meant to be controlled, so React will warn as soon as real text arrives.');
          }
          ['.cw-data', '.cw-code'].forEach(s => $(s).addEventListener('change', draw));
          draw();
        },
        read: 'Try 0 with each of the three expressions. The first warns, the second hides the number, and only the third is right.'
      }
    ],
    mistakes: [
      { wrong: 'Uncontrolled inputs are bad practice in React.', right: 'They suit forms whose values are needed only on submit, and file inputs cannot work any other way. Choose controlled when the page reacts during typing.' },
      { wrong: 'The warning means that I forgot `onChange`.', right: 'That is a different message. This one means that `value` went from `undefined` or `null` to real text. Start with an empty string.' },
      { wrong: '`value={seats || ""}` and `value={seats ?? ""}` do the same.', right: 'With 0 seats, the first shows an empty box and the second shows 0. Use `??`, which replaces only missing values.' },
      { wrong: 'I changed `defaultValue`, so the input will show the new text.', right: 'It is read only when the input appears. Give the form a new `key`, or make the input controlled.' },
      { wrong: 'My checkbox has `value={isOn}`, so it is controlled.', right: 'Use `checked={isOn}` and read `event.target.checked`. The `value` of a checkbox is only the text sent with the form.' },
      { wrong: 'I will put the chosen file back with `<input type="file" value={file} />`.', right: 'Browsers forbid that, because a page could otherwise pick files from your disk. Show the file name from state and leave the input uncontrolled.' },
      { wrong: 'The warning is gone, so the form is finished.', right: 'Test it with slow data, with 0, and by switching between two records. Make the test run fail on console warnings, so that the next one is noticed on the day it appears.' }
    ],
    say: [
      'The difference is who owns the text. In a controlled input I pass `value` from state and update the state in `onChange`, so React always knows the current text. In an uncontrolled input the browser keeps it, and I read it when I need it, usually with FormData on submit.',
      'React decides by looking at `value`. If it is undefined or null, the input is uncontrolled. The warning appears when that changes during the life of the input. The typical case is a profile that is undefined at first and arrives later. I start with an empty string, or write `user?.name ?? ""`. I avoid `||` there, because it would turn a real zero into an empty box.',
      'If there is a `value` and no `onChange`, the state never changes, and React puts the old text back after each key. That is why the field looks frozen. File inputs are always uncontrolled, because a page must not be able to choose a file for the user.',
      'I use controlled fields when the page reacts while the user types, such as live validation. For a simple login form I let the browser do the work. When a form switches to another record, I give it a key with the record id.'
    ],
    follow: [
      ['When would you choose uncontrolled inputs in a real project?', 'For forms where nothing depends on the text until submit, such as login, contact or a long settings form. They need less code, cause no renders while typing, and work well with form actions. The trade-off is that live feedback is harder. If one field needs it, I control that field only and leave the others alone.'],
      ['How do form libraries such as React Hook Form fit in?', 'React Hook Form registers inputs through refs and leaves the text in the DOM by default, so typing does not render the whole form. It adds validation, error state and submit handling. That is worth a dependency for large forms. For three fields it is more machinery than the form itself, so I would start without it.'],
      ['Why does the caret jump to the end when I format the text?', 'Your handler stored something different from what the browser had just shown, so React wrote a new text into the box, and that moves the caret. Formatting when the field loses focus avoids the problem. If it has to be live, save `selectionStart` and restore it after the update. That takes careful testing, especially with pasting and with deleting in the middle.'],
      ['How do you reset a form?', 'For controlled fields, set the state back to its starting values. For uncontrolled ones, call `form.reset()`, which returns each field to its `defaultValue`. A new `key` works for both, because it creates the form again, but it also drops focus. In React 19 a form with an action function resets its uncontrolled fields after success, which can be a surprise if you wanted to keep the text.'],
      ['Should number inputs store numbers in state?', 'I store the text and convert it at the edge. While somebody types, there are states that are not numbers yet, such as an empty box or a single minus sign. Converting at once turns those into 0 or NaN and disturbs the typing. The cost is one conversion and one check before saving, and that is also the right place to report an error.']
    ],
    quiz: [
      ['`const [city, setCity] = useState();` is used with `value={city}` and a correct `onChange`. When does the warning appear?', 'With the first keystroke. Until then `city` is `undefined` and the input is uncontrolled. Typing makes it a string, so the owner changes. Use `useState("")`.'],
      ['A product has `stock: 0`. The field uses `value={stock || ""}`. What does the user see, and what may happen on save?', 'An empty box. If the form then saves what it shows, the 0 may be overwritten with nothing. `stock ?? ""` shows 0.'],
      ['`<input defaultValue={user.name} />` shows "Asha". The parent switches to Ben. What is in the box?', 'Still "Asha". `defaultValue` counts only when the input appears. Add `key={user.id}` to create a new input for Ben.'],
      ['`<input value="FIXED" />` is meant to be read-only, and the console shows a warning. What is the clean solution?', 'Add `readOnly`. It tells React that there is no missing handler, and it tells assistive technology that the field cannot be edited.'],
      ['A handler does `await check(text); setName(text);`. Fast typists lose letters. Why?', 'The state changes too late. React restores the old value straight after the event, because `name` is still old. Call `setName` first and check afterwards.'],
      ['A form with 80 controlled fields in one parent state feels slow on a phone. Name two improvements.', 'Leave the fields that need no live feedback uncontrolled, or move each field\'s state into its own component. Both stop a single letter from rendering all 80.'],
      ['You call `setFile(null)`, but the file input still shows "photo.jpg". Is that a React bug?', 'No. The input is uncontrolled and has its own memory. Clear it as well, with `inputRef.current.value = ""`.']
    ],
    takeaways: [
      'In a controlled input React state owns the text, and in an uncontrolled input the browser owns it.',
      'An input is uncontrolled whenever its `value` prop is `undefined` or `null`, whatever you intended.',
      'The "uncontrolled to controlled" warning means that the owner changed between two renders, so start with an empty string.',
      'Use `?? ""` for missing values, because `|| ""` also replaces a real 0.',
      'A `value` without a working `onChange` looks frozen, since React keeps restoring the old text.',
      'Checkboxes use `checked`, file inputs are always uncontrolled, and `defaultValue` counts only when the input first appears.',
      'Choose controlled when the page reacts during typing, and uncontrolled with `FormData` when you need the values only on submit.'
    ],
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
    portal: {
      good: [
        'Controlled: React state owns the text through `value` and `onChange`. Uncontrolled: the browser owns it and you read it on submit.',
        'The warning means `value` went from `undefined` or `null` to text. Start with `""` and use `??`, because `||` hides a real 0.'
      ],
      code: { lang: 'jsx', tags: ['react', 'forms', 'state'], src: "<input value={user?.name ?? ''} onChange={e => rename(e.target.value)} /> // controlled\n<input name=\"email\" defaultValue={email} /> // uncontrolled, read with FormData" }
    }
  });
})();
