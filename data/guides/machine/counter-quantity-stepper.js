(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('counter-quantity-stepper', {
    schema: 3,
    id: 'counter-quantity-stepper',
    track: 'machine',
    order: 1,
    level: 'Easy',
    title: 'Counter / Quantity Stepper (step, min, max)',
    concepts: ['react', 'state', 'forms', 'accessibility', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '20 min', needs: ['Plus and minus buttons that stop at min and max', 'Typing a number, corrected when the field loses focus', 'A parent can control the value', 'Works with the keyboard and has labels'], hints: ['Write one function `clamp(value, min, max)`, and let every change go through it.', 'While somebody is typing, keep the text in a separate draft state. Correct it on blur and on Enter.', 'Give the buttons names such as "One less", and support the arrow keys in the field.'] },
    goal: 'After this guide you can build a quantity field with plus and minus that never contains a wrong number, and explain every decision.',
    ask: ['Build a quantity stepper with **min**, **max** and **step**.', 'What happens if somebody types **99** when the maximum is 10?', 'How do you make it usable with a **keyboard** and a screen reader?', 'How can a **parent** control the value?'],
    plain: 'You know it from every shopping cart: a minus, a number, a plus. How do I build this well?',
    start: {
      know: 'You know `useState`, props and events in React.',
      need: 'This looks like a five-minute task. That is why it is popular in interviews: the interviewer sees who thinks of the special cases. Read the steps in order, because each one adds one case.'
    },
    words: [
      ['Stepper', 'A number with a button for less and one for more.'], ['min and max', 'The smallest and the largest number allowed.'], ['step', 'By how much a click changes the number.'], ['Clamp', 'To push a number back into the allowed range.'], ['Draft', 'The text in the field while somebody is still typing.'], ['Commit', 'Taking over the draft as the real value.'], ['Blur', 'The moment when a field loses the focus.'], ['Controlled', 'The parent holds the value and passes it down.'],
      ['Updater function', 'A function that you give to `setValue`. React hands it the newest value.']
    ],
    big: [
      'Before you write code, ask the interviewer three questions. This already makes a good impression:',
      { ordered: ['What are the smallest and the largest number, and how large is a step?', 'May the user also type a number?', 'Who holds the value: the component itself or the parent?'] },
      'The idea of the whole solution fits into one picture:',
      { figure: 'one' },
      'All changes, whether by button, by key or by typing, go through **one function**. It corrects the number. So a wrong number can never get into the state.'
    ],
    lesson: [
      {
        title: 'The simplest version',
        body: [
          { word: ['Stepper', 'Begin with only two buttons and a number.'] },
          { lines: { lang: 'jsx', rows: [
            ['function Stepper() {', 'The component.'],
            ['  const [value, setValue] = useState(1);', 'The number is state.'],
            ['  return (', 'What is on the page:'],
            ['    <div>', 'The frame.'],
            ['      <button type="button" onClick={() => setValue(value - 1)}>−</button>', 'One less. `type="button"`, so that it does not send a form.'],
            ['      {value}', 'The number.'],
            ['      <button type="button" onClick={() => setValue(value + 1)}>+</button>', 'One more.'],
            ['    </div>', 'The end of the frame.'],
            ['  );', 'The end.'],
            ['}', 'The end of the component.']
          ] } },
          'It works, and you can show it. Now improve it step by step, and say each time what you do.',
          { think: { q: 'What is wrong with this version? Name two things.', a: 'You can go below 0 and above every limit. And a screen reader reads only "minus, button" without saying what it is for.' } }
        ]
      },
      {
        title: 'Two quick clicks',
        body: [
          'There is a small trap in the simplest version. Look at `setValue(value + 1)`. Which `value` is this? It is the value **from the last time the component was drawn**.',
          'React does not draw at once when you call `setValue`. It notes the wish, lets your function finish, and draws afterwards. If two changes happen before the next drawing, both begin with the same old number.',
          { word: ['Updater function', 'You give `setValue` a function and not a number: `setValue(v => v + 1)`. React calls it with the newest value, one after the other.'] },
          { play: { id: 'queue', title: 'Try it: what React does with two changes', task: 'Change the second list so that the result is 4. Then mix a number and a function.', js: "// This small function works like the queue inside React.\nfunction run(start, queue) {\n  let value = start;\n  for (const item of queue) {\n    value = typeof item === 'function' ? item(value) : item;   // call it, or take the number\n  }\n  return value;\n}\n\nconst value = 1;                                          // the value of the last drawing\nconsole.log('two numbers:  ', run(1, [value + 1, value + 1]));       // both say \"2\"\nconsole.log('two functions:', run(1, [v => v + 1, v => v + 1]));     // 1, then 2, then 3" } },
          { table: { title: 'Which form do you use?', head: ['Situation', 'Form'], rows: [
            ['The new value depends on the old one', '`setValue(v => v + 1)`'],
            ['The new value is known, for example from a text field', '`setValue(5)`'],
            ['The parent holds the value', '`onChange(value + 1)`. Here the parent draws again between two clicks, so it is right.']
          ] } },
          'With normal clicks you rarely notice the mistake, because React draws between two clicks. You notice it when one click calls the function twice, or when a timer changes the value.',
          { think: { q: 'A button should add 10 by calling `setValue(value + 1)` ten times in a loop. What comes out?', a: 'Only 1 more. All ten calls use the same `value` from the last drawing. With `v => v + 1` it would be 10 more.' } }
        ]
      },
      {
        title: 'Limits with one function',
        body: [
          { word: ['min and max', 'They come in as props, together with `step`.'] },
          { word: ['step', 'The default is 1.'] },
          { word: ['Clamp', 'If the number is too small, take `min`. If it is too large, take `max`.'] },
          { lines: { lang: 'js', rows: [
            ['function clamp(n, min, max) {', 'Three numbers go in.'],
            ['  return Math.min(max, Math.max(min, n));', 'First "at least min", then "at most max".'],
            ['}', 'The end.']
          ] } },
          { play: { id: 'clamp', title: 'Try it', task: 'Guess the four results. Then write `clamp` with two `if` in place of `Math.min` and `Math.max`.', js: "function clamp(n, min, max) {\n  return Math.min(max, Math.max(min, n));\n}\n\nconsole.log(clamp(5, 1, 10));\nconsole.log(clamp(0, 1, 10));\nconsole.log(clamp(99, 1, 10));\nconsole.log(clamp(-3, 1, 10));", solution: "function clamp(n, min, max) {\n  if (n < min) return min;\n  if (n > max) return max;\n  return n;\n}\n\nconsole.log(clamp(5, 1, 10));\nconsole.log(clamp(0, 1, 10));\nconsole.log(clamp(99, 1, 10));\nconsole.log(clamp(-3, 1, 10));" } },
          'In the component, there is now one function `change(next)`. It calls `clamp` and then `setValue`. Both buttons use it.',
          { think: { q: 'Why not simply check in the click function of the plus button?', a: 'Because there are several ways to change the number: two buttons, the keyboard and typing. With one function, the rule is in one place, and you cannot forget it anywhere.' } }
        ]
      },
      {
        title: 'Typing a number',
        body: [
          'Now the number becomes an `<input>`. And here comes the difficult part. If you correct at **every key press**, typing is impossible:',
          { stepper: 'typing' },
          { word: ['Draft', 'So we keep two things: the real `value`, and the text that somebody is typing.'] },
          { word: ['Commit', 'Only when the user is finished do we correct and take it over.'] },
          { word: ['Blur', 'This is one sign for "finished". Enter is the other one.'] },
          { lines: { lang: 'jsx', rows: [
            ['const [draft, setDraft] = useState(null);', '`null` means: nobody is typing.'],
            ['<input', 'The field.'],
            ['  value={draft ?? String(value)}', 'While typing: the draft. Otherwise: the real number.'],
            ['  onChange={e => setDraft(e.target.value)}', 'Take over every text, also a wrong one.'],
            ['  onBlur={commit}', 'Finished: correct it.'],
            ['/>', 'The end.']
          ] } },
          { lines: { title: 'Taking it over', lang: 'js', rows: [
            ['function commit() {', 'Runs at blur and Enter.'],
            ['  if (draft === null) return;', 'Nobody has typed: nothing to do.'],
            ['  const n = Number(draft);', 'Make a number out of the text.'],
            ["  if (draft.trim() !== '' && Number.isFinite(n)) change(n);", 'Only if it really is one. `change` corrects it.'],
            ['  setDraft(null);', 'Back to the real number. A nonsense text disappears.'],
            ['}', 'The end.']
          ] } },
          { think: { q: "Why the check `draft.trim() !== ''`?", a: "`Number('')` gives 0. So an empty field would become 0, or `min`. We want the old number to come back." } }
        ]
      },
      {
        title: 'Keyboard and screen reader',
        body: [
          'With a normal text field, a screen reader only says "edit, 3". Tell it more:',
          { lines: { lang: 'jsx', rows: [
            ['role="spinbutton"', '"This is a number that you can change step by step."'],
            ['aria-valuenow={value}', 'The current number.'],
            ['aria-valuemin={min} aria-valuemax={max}', 'The limits.'],
            ['aria-label="Quantity"', 'The name. A visible `<label>` is even better.'],
            ['inputMode="numeric"', 'The phone shows the keyboard with numbers.']
          ] } },
          'Users of a spinbutton expect these keys:',
          { table: { title: 'Keys', head: ['Key', 'What happens'], rows: [['Arrow up', 'One step more'], ['Arrow down', 'One step less'], ['Home, End', 'Smallest and largest number'], ['Enter', 'Take over the typed number']] } },
          'And the buttons need real names: `aria-label="One less"` and not only the sign "−".',
          { think: { q: 'Why `event.preventDefault()` at arrow up and down?', a: 'In a text field, these keys also move the cursor to the beginning or the end. We want only the number to change.' } }
        ]
      },
      {
        title: 'At the limit',
        body: [
          'At `min`, the minus should no longer work. But `disabled` has a small problem. You press the button with the keyboard until the limit is reached, and it becomes disabled **while it has the focus**. The focus is then lost, and keyboard users have to start again at the top.',
          'A better way: `aria-disabled`. The button looks grey and says "dimmed", but it keeps the focus. Our `change` does nothing there anyway.',
          { lines: { lang: 'jsx', rows: [
            ['<button', 'The plus button.'],
            ['  aria-disabled={value >= max}', 'Only a message. The button still reacts.'],
            ['  onClick={() => change(value + step)}', '`change` corrects the number to `max`. So nothing happens.'],
            ['>', 'The opening tag ends here. The text between the tags follows.'],
          ] } },
          { demo: 0 },
          { think: { q: 'Is `disabled` wrong then?', a: 'No, many teams use it, and it is one line. Say in the interview that you know the disadvantage. That is what counts.' } }
        ]
      },
      {
        title: 'The parent holds the value',
        body: [
          'In a shopping cart, the parent must know the number, because it calculates the sum. So the value moves up:',
          { word: ['Controlled', 'The component gets `value` and `onChange`, just like a normal input in React.'] },
          { lines: { lang: 'jsx', rows: [
            ['function Cart() {', 'The parent.'],
            ['  const [amount, setAmount] = useState(1);', 'It holds the number.'],
            ['  return (', 'It shows:'],
            ['    <>', 'The frame.'],
            ['      <Stepper value={amount} onChange={setAmount} min={1} max={10} />', 'Passes the number and a function.'],
            ['      <p>Total: {amount * 20} INR</p>', 'The sum is calculated. It always fits.'],
            ['    </>', 'The end of the frame.'],
            ['  );', 'The end.'],
            ['}', 'The end of the component.']
          ] } },
          'In the `Stepper`, `change` then calls `onChange(next)` in place of `setValue(next)`. Only the draft stays inside, because nobody outside needs it.',
          { think: { q: 'Why does the draft not go to the parent too?', a: 'The parent would then get half-typed texts, and the sum would jump. It should only hear about finished numbers.' } },
          'There is one more step in larger apps: some parents want to hold the value, others do not care. Then the component supports both:',
          { lines: { title: 'both ways', lang: 'jsx', rows: [
            ['const [own, setOwn] = useState(defaultValue ?? min);', 'A value of its own, used only if the parent gives none.'],
            ['const current = value ?? own;', '`??` means: take the left one, unless it is `undefined` or `null`.'],
            ['function change(next) {', 'The one function for all changes.'],
            ['  const fixed = clamp(next, min, max);', 'Correct it first.'],
            ['  if (value === undefined) setOwn(fixed);', 'Nobody outside holds it, so remember it here.'],
            ['  onChange?.(fixed);', 'Tell the parent, if it gave a function. `?.` does nothing if there is none.'],
            ['}', 'The end.']
          ] } },
          'This is how `<input>` works too: `value` for the first case, `defaultValue` for the second.'
        ]
      },
      {
        title: 'How do you test it?',
        body: [
          'At the end, interviewers like to ask: "How do you know that it works?" Do not click around without a plan. Write down the cases:',
          { table: { title: 'Cases for the stepper', head: ['What you do', 'What must come out'], rows: [
            ['plus at the maximum', 'the number stays, and the button says that it is off'],
            ['type 999, leave the field', 'the maximum'],
            ['type nothing, leave the field', 'the old number is back'],
            ['type `abc`, leave the field', 'the old number is back'],
            ['arrow up, arrow down', 'one step more, one step less, and the page does not scroll'],
            ['Home and End', 'smallest and largest number']
          ] } },
          'The first four are about `clamp` and the draft. You can check them as pure functions, without a page:',
          { play: { id: 'cases', title: 'Try it: a table of cases', task: "Add the case `'7.6'`. Which answer would you want, and what do you change?", js: "const clamp = (n, min, max) => Math.min(max, Math.max(min, n));\n\n// What the field does when it is left. Returns the new number.\nfunction commit(draft, old, min, max) {\n  const n = Number(draft);\n  if (draft.trim() === '' || !Number.isFinite(n)) return old;   // nothing usable was typed\n  return clamp(n, min, max);\n}\n\nconst cases = [['999', 10], ['-4', 1], ['', 3], ['  ', 3], ['abc', 3], ['5', 5]];\nfor (const [draft, wanted] of cases) {\n  const got = commit(draft, 3, 1, 10);\n  console.log(got === wanted ? 'ok   ' : 'WRONG', JSON.stringify(draft), '->', got);\n}" } },
          { think: { q: 'Why is it worth having `commit` as a function without React?', a: 'You can check all cases in a second, without a browser. The component then only draws and passes on events.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Steps from the minimum', body: [
        'With `min = 6` and `step = 4`, the allowed numbers are 6, 10, 14 and so on. If somebody types 11, go to the nearest one: `min + Math.round((n - min) / step) * step`. Ask whether this is wanted.'
      ] },
      { title: 'Why not type="number"?', body: [
        'It is a good answer too. The browser brings the role, the arrows and the limits along. The disadvantages: with a wrong text, `value` is empty, and in some browsers the mouse wheel changes the number. For a simple form it is enough.'
      ] },
      { title: 'Decimal numbers', body: [
        '`0.1 + 0.2` is `0.30000000000000004`. With steps such as 0.1, round after calculating: `Number(n.toFixed(1))`. Or calculate in the smallest unit, for example in paise.'
      ] },
      { title: 'Holding the button down', body: [
        'If the number should run while the button is held, start a timer at `pointerdown` and stop it at `pointerup`, `pointerleave` and when the component disappears. Mention it, but build it only if somebody asks for it.'
      ] }
    ],
    walk: [
      'The finished component. Read it from top to bottom. You know every part of it:',
      { code: { label: 'Stepper.jsx', lang: 'jsx', src: "const clamp = (n, min, max) => Math.min(max, Math.max(min, n));\n\nfunction Stepper({ value, onChange, min = 0, max = 99, step = 1, label = 'Quantity' }) {\n  const [draft, setDraft] = useState(null);\n\n  function change(next) {\n    setDraft(null);\n    const n = clamp(next, min, max);\n    if (n !== value) onChange(n);\n  }\n\n  function commit() {\n    if (draft === null) return;\n    const n = Number(draft);\n    if (draft.trim() !== '' && Number.isFinite(n)) change(Math.round(n));\n    else setDraft(null);\n  }\n\n  function onKeyDown(event) {\n    const next = {\n      ArrowUp: value + step,\n      ArrowDown: value - step,\n      Home: min,\n      End: max\n    }[event.key];\n    if (next !== undefined) {\n      event.preventDefault();\n      change(next);\n    }\n    if (event.key === 'Enter') commit();\n  }\n\n  return (\n    <div role=\"group\" aria-label={label}>\n      <button type=\"button\" aria-label=\"One less\"\n        aria-disabled={value <= min} onClick={() => change(value - step)}>−</button>\n      <input\n        role=\"spinbutton\" aria-label={label} inputMode=\"numeric\"\n        aria-valuenow={value} aria-valuemin={min} aria-valuemax={max}\n        value={draft ?? String(value)}\n        onChange={e => setDraft(e.target.value)}\n        onBlur={commit}\n        onKeyDown={onKeyDown}\n      />\n      <button type=\"button\" aria-label=\"One more\"\n        aria-disabled={value >= max} onClick={() => change(value + step)}>+</button>\n    </div>\n  );\n}", notes: [
        '**`change`** is the only place that calls `onChange`. It also clears the draft.',
        '**`if (n !== value)`**: the parent hears only about real changes.',
        '**`onKeyDown`** has a small table: which key means which number? All other keys work normally.',
        '**The order for the interview:** two buttons, then `clamp`, then the draft, then the keys, then the parent.'
      ] } },
      'Now write the main part yourself, here in plain JavaScript:',
      { play: { id: 'own', title: 'Write it yourself', run: true, height: 130, task: 'Complete `change` and the `blur` function: never below 1, never above 10, and a wrong text goes back to the old number.', html: "<button id=\"less\" aria-label=\"One less\">−</button>\n<input id=\"n\" aria-label=\"Quantity\" size=\"4\" value=\"1\">\n<button id=\"more\" aria-label=\"One more\">+</button>\n\n<script>\nconst field = document.querySelector('#n');\nlet value = 1;\n\nfunction change(next) {\n  value = next;\n  field.value = value;\n}\n\ndocument.querySelector('#less').addEventListener('click', () => change(value - 1));\ndocument.querySelector('#more').addEventListener('click', () => change(value + 1));\n\nfield.addEventListener('blur', () => {\n  // take over the typed number\n});\n</script>", solution: "<button id=\"less\" aria-label=\"One less\">−</button>\n<input id=\"n\" aria-label=\"Quantity\" size=\"4\" value=\"1\">\n<button id=\"more\" aria-label=\"One more\">+</button>\n\n<script>\nconst field = document.querySelector('#n');\nlet value = 1;\n\nfunction change(next) {\n  value = Math.min(10, Math.max(1, next));\n  field.value = value;\n}\n\ndocument.querySelector('#less').addEventListener('click', () => change(value - 1));\ndocument.querySelector('#more').addEventListener('click', () => change(value + 1));\n\nfield.addEventListener('blur', () => {\n  const n = Number(field.value);\n  change(field.value.trim() !== '' && Number.isFinite(n) ? Math.round(n) : value);\n});\n</script>" } }
    ],
    mistakes: [
      { wrong: 'Correcting the number at every key press.', right: 'Then nobody can type 25 if the minimum is 6. Correct it at blur and Enter.' },
      { wrong: 'Checking the limit only in the buttons.', right: 'Typing and the keyboard go past it. Use one function for everything.' },
      { wrong: 'Buttons with only "+" and "−".', right: 'Add an `aria-label`, such as "One more".' },
      { wrong: 'Storing the total in the state.', right: 'Calculate it from the number.' },
      { wrong: 'A button without `type` in a form.', right: 'It sends the form. Write `type="button"`.' }
    ],
    say: [
      'First I ask for min, max and step, whether typing is allowed and who holds the value. Then I build two buttons, and all changes go through one function that pushes the number into the allowed range.',
      'While somebody is typing, I keep the text separately as a draft. I correct it only at blur or Enter. If it is no number, the old one comes back.',
      'The field has the role spinbutton with the arrow keys, Home and End, and the buttons have names. The component is controlled: it gets value and onChange, so the parent can calculate a sum.'
    ],
    follow: [
      ['Why not `type="number"`?', 'It is a fair choice and less code. I took a text field to control the typing and the limits myself.'],
      ['How do you test it?', 'Click up to the limit and beyond, type 99, abc and an empty text, use the arrow keys, and check that `onChange` is called only for real changes.'],
      ['What if `max` gets smaller while the page is open?', 'The parent holds the value, so it should correct it too. I would do it where the new maximum arrives.'],
      ['How do you save each change to the server?', 'Not at every click. I wait until there is a short pause, with a debounce, and send the last number.'],
      ['When do you need the updater form of `setState`?', 'When the new value depends on the old one and several changes can happen before the next drawing. Then each function gets the newest value.']
    ],
    quiz: [
      ['What does `clamp(99, 1, 10)` give?', '10.'],
      ['When is a typed number corrected?', 'At blur and at Enter.'],
      ['Why is the draft `null` and not an empty text when nobody is typing?', 'An empty text is also something that a user can type. `null` clearly means "no draft".'],
      ['Which role does the field have?', '`spinbutton`.'],
      ['Why `aria-disabled` and not `disabled`?', 'The button keeps the focus when the limit is reached.'],
      ['Who holds the number in the finished version?', 'The parent.'],
      ['`setValue(value + 1)` is called twice in one click, `value` is 1. What is shown?', '2. Both calls calculate 1 + 1. With `v => v + 1` it would be 3.']
    ],
    takeaways: [
      'Ask first: limits, typing, who holds the value?',
      'One function for all changes, with `clamp` in it.',
      'While typing: a draft. Correct at blur and Enter.',
      'Names for the buttons, arrow keys for the field.',
      'Controlled: `value` and `onChange`, like every input.'
    ],
    figures: [
      {
        id: 'one', viewBox: '0 0 360 200', title: 'All ways lead through one function',
        desc: 'Buttons, keyboard and typing all go to change. It corrects the number and then sets the value.',
        caption: 'The rule is in one place. So a wrong number has no way in.',
        svg: `${B(6, 10, 104, 46, 'f-blue', 'buttons')}${B(6, 74, 104, 46, 'f-blue', 'arrow keys')}${B(6, 138, 104, 46, 'f-blue', 'typing')}${B(150, 66, 90, 62, 'f-yellow', 'change', 'clamp')}${B(276, 74, 78, 46, 'f-green', 'value')}${A('M114 33 L146 80')}${A('M114 97 H146')}${A('M114 161 L146 114')}${A('M244 97 H272')}`
      }
    ],
    steppers: [
      {
        id: 'typing', viewBox: '0 0 360 120', title: 'Typing 25 with a minimum of 6',
        desc: 'With correcting at each key: 2 becomes 6, then 65 becomes the maximum. With a draft: 2, 25, and at blur 25 is taken over.',
        svg: frames([
          ['The minimum is 6, the maximum is 32. The user wants to type 25 and presses 2. Correcting at once makes 6 out of it.', `${B(20, 30, 130, 60, 'f-blue', 'typed: 2')}${B(210, 30, 130, 60, 'f-red', 'field: 6')}${A('M154 60 H206')}`],
          ['Now they press 5. In the field there is 65, and this is corrected to 32. They wanted 25!', `${B(20, 30, 130, 60, 'f-blue', 'typed: 5')}${B(210, 30, 130, 60, 'f-red', 'field: 32')}${A('M154 60 H206')}`],
          ['With a draft: the field simply shows what was typed.', `${B(20, 30, 130, 60, 'f-blue', 'typed: 25')}${B(210, 30, 130, 60, 'f-yellow', 'draft: 25')}${A('M154 60 H206')}`],
          ['The user leaves the field. Only now is the number checked and taken over.', `${B(20, 30, 130, 60, 'f-yellow', 'draft: 25')}${B(210, 30, 130, 60, 'f-green', 'value: 25')}${A('M154 60 H206')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'The finished stepper',
        intro: 'From 1 to 10. Try the buttons, the arrow keys, Home and End. Type 99 and then abc, and press Enter.',
        markup: `<div class="demo-controls qs-x" role="group" aria-label="Quantity"><button type="button" class="qs-l" aria-label="One less">−</button><label>Quantity <input class="qs-i" size="4" inputmode="numeric" role="spinbutton" aria-valuemin="1" aria-valuemax="10"></label><button type="button" class="qs-m" aria-label="One more">+</button></div><div class="demo-stage"><p>value: <b class="qs-v"></b></p><p>draft: <b class="qs-d"></b></p><p>Total: <b class="qs-t"></b> INR</p></div><p class="demo-readout qs-r" aria-live="polite"></p>`,
        css: '.qs-x [aria-disabled=true]{opacity:.45}',
        js(root, G) {
          const $ = s => root.querySelector(s); let value = 1, draft = null; const f = $('.qs-i');
          function draw(t) { f.value = draft ?? value; f.setAttribute('aria-valuenow', value); $('.qs-l').setAttribute('aria-disabled', value <= 1); $('.qs-m').setAttribute('aria-disabled', value >= 10); G.put($('.qs-v'), value); G.put($('.qs-d'), draft === null ? 'null' : '"' + draft + '"'); G.put($('.qs-t'), value * 20); G.put($('.qs-r'), t); }
          function change(n) { const old = value; draft = null; value = Math.min(10, Math.max(1, n)); draw(value !== n ? n + ' was corrected to ' + value + '.' : value === old ? 'Nothing has changed.' : 'The value is now ' + value + '.'); }
          function commit() { if (draft === null) return; const n = Number(draft); if (draft.trim() !== '' && Number.isFinite(n)) change(Math.round(n)); else { draft = null; draw('That was no number. The old value is back.'); } }
          $('.qs-l').addEventListener('click', () => change(value - 1)); $('.qs-m').addEventListener('click', () => change(value + 1));
          f.addEventListener('input', () => { draft = f.value; draw('Somebody is typing. The value has not changed yet.'); }); f.addEventListener('blur', commit);
          f.addEventListener('keydown', e => { const n = { ArrowUp: value + 1, ArrowDown: value - 1, Home: 1, End: 10 }[e.key]; if (n !== undefined) { e.preventDefault(); change(n); } if (e.key === 'Enter') commit(); });
          draw('Try to break it.');
        },
        read: 'Watch the two lines `value` and `draft` while you type. The total uses only `value`, so it never shows nonsense.'
      }
    ],
    prereqs: [['react-basics', 'state, props and events'], ['controlled-vs-uncontrolled', 'who holds the value of a field'], ['accessibility-basics', 'names, roles and focus']],
    related: ['react-basics', 'html-forms', 'accessibility-basics', 'controlled-vs-uncontrolled', 'toggle-switch'],
    staff: [
      'Put the rules where the server can use them too.',
      'Batch quick clicks into one request and handle failure.',
      'Read and show numbers according to the language of the page.',
      'Treat hold-to-repeat as optional, and test how it stops.'
    ],
    sources: [
      ['W3C ARIA APG: Spinbutton pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/'],
      ['W3C ARIA APG: Quantity spin button example', 'https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/examples/quantity-spinbutton/'],
      ['MDN: input type="number"', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/number'],
      ['MDN: ARIA spinbutton role', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/spinbutton_role'],
      ['MDN: aria-disabled', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-disabled'],
      ['React Docs: input', 'https://react.dev/reference/react-dom/components/input'],
      ['React Docs: useId', 'https://react.dev/reference/react/useId']
    ],
    portal: { good: ['Count steps from min and stop at the last allowed number. Keep a text draft while typing and snap it on blur or Enter.', 'Spinbutton role and keys, named buttons with `aria-disabled` at the ends, and `value` with `onChange` for a parent.'], code: { lang: 'jsx', tags: ['react', 'machine coding', 'accessibility'], src: 'const [draft, setDraft] = useState(null); // text while typing\n<input value={draft ?? String(current)}\n  onChange={e => setDraft(e.target.value)} onBlur={commit} />' } },
  });
})();
