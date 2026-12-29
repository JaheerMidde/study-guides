(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('contact-form', {
    schema: 3,
    id: 'contact-form',
    track: 'machine',
    order: 31,
    verified: '2026-12-29',
    level: 'Easy',
    title: 'Build a contact form: checks, sending and messages',
    concepts: ['react', 'forms', 'validation', 'accessibility', 'machine coding'],
    build: { time: '30 min', needs: ['Name, email and message, each with a label', 'Useful error messages next to the fields', 'No double sending, and a message after success or failure', 'Everything works with the keyboard and a screen reader'], hints: ['Start with a real `<form>` and `onSubmit`. Then Enter works without extra code.', 'Write one function `check(values)` that returns an object of errors. An empty object means that everything is fine.', 'Keep one state for the request: idle, sending, done or failed. The text of the button and the messages follow from it.'] },
    goal: 'After this guide you can build a small form that handles wrong input, a slow server and a failed request, and that everybody can use.',
    ask: ['Which **state** does the form really need?', '**When** do you show an error: while typing, on blur or on submit?', 'How do you prevent **double sending**?', 'What does somebody hear who cannot **see** the messages?'],
    plain: 'Three fields and a button. The interviewer does not want to see whether you know `<input>`. They want to see what happens when the server is slow, the email is wrong, or somebody uses only the keyboard.',
    start: {
      know: 'You know `useState`, events in React, and labels in HTML forms.',
      need: 'Build it in this order: HTML first, then the check, then sending, then the messages. After each step you have something that works. This is the safest way in a timed round.'
    },
    words: [
      ['FormData', 'An object of the browser that collects all named fields of a form.'], ['Uncontrolled field', 'The browser keeps the text. React does not know it until you ask.'], ['Validation', 'Checking whether the input is acceptable.'], ['aria-invalid', 'Tells a screen reader that a field contains a mistake.'], ['aria-describedby', 'Connects a field with a text that explains it, by its id.'], ['Live region', 'A part of the page whose changes are read aloud, for example with `role="status"`.'], ['Status machine', 'One variable with a few named states, instead of several booleans that can contradict each other.']
    ],
    big: [
      { stepper: 'states' },
      'The form has two kinds of state: the **errors** and the **status** of the request. The text in the fields does not have to be React state. The browser keeps it already, and you read it on submit.'
    ],
    lesson: [
      { title: 'HTML first', body: [
        { lines: { title: 'One field', lang: 'jsx', rows: [
          ['<label htmlFor="email">Email</label>', 'A click on the text sets the cursor into the field. A screen reader reads the label.'],
          ['<input', 'The field itself.'],
          ['  id="email" name="email"', '`id` belongs to the label. `name` is the key under which the value is sent.'],
          ['  type="email"', 'Phones show a keyboard with an @.'],
          ['  autoComplete="email"', 'The browser offers the stored address.'],
          ['/>', 'The same pattern for each field. The message is a `<textarea>`.']
        ] } },
        { word: ['Uncontrolled field', 'There is no `value` and no `onChange`. For a form that is only read on submit, this is less code and no render per key press.'] },
        { think: { q: 'When do you need a controlled field?', a: 'If something on the page depends on the text **while typing**: a counter, a live search, a button that appears. Then the text must be state. In an interview, say which one you choose and why.' } }
      ] },
      { title: 'Reading the values', body: [
        { word: ['FormData', '`new FormData(form)` contains every field that has a `name`. `Object.fromEntries` makes a normal object out of it.'] },
        { play: { id: 'read', title: 'Try it: read a form', run: true, height: 330, task: 'Remove the `name` of the first field and send again. What is missing?', html: '<form>\n  <p><label>Name <input name="name" value="Asha"></label></p>\n  <p><label>Topic <select name="topic"><option>Order</option><option>Other</option></select></label></p>\n  <p><label><input type="checkbox" name="copy" checked> Send me a copy</label></p>\n  <button>Send</button>\n</form>\n<script>\ndocument.querySelector(\'form\').addEventListener(\'submit\', event => {\n  event.preventDefault();\n  console.log(Object.fromEntries(new FormData(event.target)));\n});\n</script>' } },
        { think: { q: 'Why `preventDefault()`?', a: 'Without it, the browser does what forms have always done: it sends the values to the address in `action` and loads a new page. Our JavaScript state would be lost. We want to send the request ourselves.' } }
      ] },
      { title: 'The check', body: [
        { word: ['Validation', 'It is a pure function: values in, errors out. So you can test it without a page.'] },
        { play: { id: 'check', title: 'Try it: check', task: 'Add a rule: the message may have 500 characters at most. The text should say how many are too many.', js: 'function check({ name, email, message }) {\n  const errors = {};\n  if (!name.trim()) errors.name = \'Enter your name.\';\n  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) errors.email = \'Enter an email address such as name@example.com.\';\n  if (message.trim().length < 10) errors.message = \'Write at least 10 characters.\';\n  return errors;\n}\nconsole.log(check({ name: \' \', email: \'asha@\', message: \'Hi\' }));\nconsole.log(check({ name: \'Asha\', email: \'asha@example.com\', message: \'Where is my order?\' }));' } },
        'The texts say **what to do**, not what is wrong: "Enter your name" instead of "Invalid input".',
        { think: { q: 'Why is the pattern for the email so simple?', a: 'The real rules for addresses are very long, and a strict pattern rejects valid ones. The pattern should only find typing mistakes. Whether the address exists, only an email to it can show.' } }
      ] },
      { title: 'Showing errors', body: [
        { word: ['aria-invalid', 'Set it only if there is an error. It also serves as a hook for the red border in CSS.'] },
        { word: ['aria-describedby', 'So the error is read aloud together with the label when the field gets the focus.'] },
        { ordered: ['On submit: show all errors, and move the focus to the first wrong field.', 'Afterwards, check a field again when it loses the focus, so that a repaired error disappears.', 'Never complain while somebody is typing for the first time.'] },
        { think: { q: 'Why not disable the button as long as there are errors?', a: 'Then nobody finds out why it does not work. A disabled button cannot get the focus and gives no explanation. Let people press it, and show them what is missing.' } }
      ] },
      { title: 'Sending', body: [
        { word: ['Status machine', '`status` is one of "idle", "sending", "done", "failed". With `isLoading`, `isError` and `isDone` there would be eight combinations, and most of them make no sense.'] },
        { lines: { title: 'The request', lang: 'jsx', rows: [
          ["if (status === 'sending') return;", 'A second click during the request does nothing.'],
          ["setStatus('sending');", 'The button now says "Sending…".'],
          ['try { await send(values);', '`send` is a prop. So the component does not know the address, and a test can pass its own function.'],
          ["  setStatus('done'); }", 'Only now is it really sent.'],
          ["catch { setStatus('failed'); }", 'The texts stay in the fields. Nobody has to type everything again.']
        ] } },
        { word: ['Live region', '`role="status"` is read aloud when its content changes, politely, after the current sentence. The element must be on the page **before** the text comes in.'] },
        { think: { q: 'The first request arrived, but the answer got lost. The person presses "Send" again. What happens?', a: 'The message arrives twice. To prevent it, create an id when the form is filled in, and send the same one with every attempt. The server ignores an id that it already knows. For a payment this is essential, for a contact form it is a good remark.' } }
      ] }
    ],
    deeper: [
      { title: 'With React 19 Actions', body: [
        '`<form action={submit}>` and `useActionState` replace `onSubmit`, `preventDefault` and the status: `const [state, action, pending] = useActionState(submit, {})`. React also clears uncontrolled fields after a successful action. Return the values together with the errors if you want to keep them.'
      ] },
      { title: 'Spam', body: [
        'A public form is found by bots within days. A simple help is a "honeypot": a field that people cannot see and bots fill in. The server drops such messages silently. In addition, it limits the number per address and minute.'
      ] },
      { title: 'The server checks again', body: [
        'Everybody can send a request without your page. So the check in the browser is only for comfort. If the server finds a mistake, it answers with 422 and the errors per field. Show them in the same places as your own.'
      ] },
      { title: 'A library or not?', body: [
        'For three fields, no. With many fields, dependent rules and several steps, React Hook Form saves work and renders less, and a schema such as Zod describes the rules once for browser and server. In an interview, write it by hand and mention the library.'
      ] }
    ],
    walk: [
      'The complete form:',
      { code: { label: 'ContactForm.jsx', lang: 'jsx', src: 'function check({ name, email, message }) {\n  const errors = {};\n  if (!name.trim()) errors.name = \'Enter your name.\';\n  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) errors.email = \'Enter an email address such as name@example.com.\';\n  if (message.trim().length < 10) errors.message = \'Write at least 10 characters.\';\n  return errors;\n}\n\nfunction Field({ as: Tag = \'input\', label, name, error, ...rest }) {\n  const id = useId();\n  return (\n    <p>\n      <label htmlFor={id}>{label}</label>\n      <Tag id={id} name={name} aria-invalid={error ? true : undefined} aria-describedby={error ? id + \'-error\' : undefined} {...rest} />\n      {error && <span id={id + \'-error\'} className="error">{error}</span>}\n    </p>\n  );\n}\n\nfunction ContactForm({ send }) {\n  const [errors, setErrors] = useState({});\n  const [status, setStatus] = useState(\'idle\');\n\n  async function submit(event) {\n    event.preventDefault();\n    if (status === \'sending\') return;\n    const form = event.currentTarget;\n    const values = Object.fromEntries(new FormData(form));\n    const found = check(values);\n    setErrors(found);\n    const first = Object.keys(found)[0];\n    if (first) { form.elements[first].focus(); return; }\n    setStatus(\'sending\');\n    try {\n      await send(values);\n      form.reset();\n      setStatus(\'done\');\n    } catch {\n      setStatus(\'failed\');\n    }\n  }\n\n  function recheck(event) {\n    const { name } = event.target;\n    if (!errors[name]) return;\n    const values = Object.fromEntries(new FormData(event.currentTarget));\n    setErrors({ ...errors, [name]: check(values)[name] });\n  }\n\n  return (\n    <form onSubmit={submit} onBlur={recheck} noValidate>\n      <Field label="Name" name="name" autoComplete="name" error={errors.name} />\n      <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />\n      <Field as="textarea" label="Message" name="message" rows={5} error={errors.message} />\n      <button aria-disabled={status === \'sending\'}>{status === \'sending\' ? \'Sending…\' : \'Send\'}</button>\n      <p role="status">\n        {status === \'done\' && \'Thank you. Your message was sent.\'}\n        {status === \'failed\' && \'That did not work. Your text is still here, please try again.\'}\n      </p>\n    </form>\n  );\n}', notes: ['**`noValidate`** switches off the bubbles of the browser. Our own messages are visible longer and connected with the fields.', '**`event.currentTarget`** must be read before the `await`. Afterwards, React has set it to `null`.', '**`onBlur` on the form:** in React, `blur` bubbles, so one handler is enough for all fields.', '**`aria-disabled`** instead of `disabled`: the button keeps the focus while sending. The check at the top of `submit` prevents a second request.', '**`form.elements[first]`** finds a field by its `name`.'] } }
    ],
    mistakes: [
      { wrong: 'A placeholder instead of a label.', right: 'A real `<label>`. The placeholder disappears as soon as somebody types.' },
      { wrong: 'A `<div>` with a click handler instead of a form.', right: '`<form onSubmit>`. Then Enter and the button of the phone keyboard work.' },
      { wrong: 'Three booleans for the request.', right: 'One status with four values.' },
      { wrong: 'Clearing the fields before the answer is there.', right: 'Only after success. After a failure, the text must stay.' },
      { wrong: '"Error" as the only message.', right: 'Say what to do, directly beside the field.' }
    ],
    say: [
      'I start with semantic HTML: a form, labels and names. The fields are uncontrolled, because nothing depends on the text while typing, and I read them with FormData on submit.',
      'Validation is a pure function that returns errors per field. On submit I show all errors and focus the first one. After that, a field is checked again on blur.',
      'The request is a small state machine: idle, sending, done and failed. That prevents double submits, and after a failure the input is kept.',
      'Errors are linked with aria-describedby, and the result is announced in a status region. The server validates everything again.'
    ],
    follow: [
      ['How would you test it?', 'With Testing Library: type into the fields by their label, click "Send", and check what the `send` function received. Then one test with wrong input, and one with a `send` that rejects.'],
      ['How do you handle errors from the server?', 'I agree on a shape such as `{ errors: { email: "…" } }` with status 422, and put it into the same `errors` state. Other failures lead to the general message.'],
      ['What if somebody closes the tab with a half-written message?', 'I would store the draft in `sessionStorage` on input, and remove it after success. A `beforeunload` warning is the more annoying alternative.'],
      ['Why not use `required` and the messages of the browser?', 'It is a good start and costs nothing. But you cannot style the messages, they disappear quickly, and only the first one is shown. For an internal tool I would take it.']
    ],
    quiz: [
      ['Which attribute decides whether a field appears in `FormData`?', '`name`.'],
      ['Which element makes Enter send the form?', 'A real `<form>` with a submit button.'],
      ['When is a repaired error removed?', 'When the field loses the focus, or at the next submit.'],
      ['What happens with the text after a failed request?', 'It stays in the fields.'],
      ['Why must the status region exist from the beginning?', 'Many screen readers announce only changes in a region that they already know.']
    ],
    takeaways: [
      'HTML, check, send, messages: in this order.',
      'Uncontrolled fields and `FormData` are enough.',
      'One status instead of three booleans.',
      'Focus the first error.',
      'Keep the text after a failure.'
    ],
    figures: [
      { id: 'field', viewBox: '0 0 360 150', title: 'How a field and its error belong together', desc: 'label points to input by id, input points to error by aria-describedby.', caption: 'A screen reader reads: "Email, edit, invalid entry, enter an email address…"',
        svg: `${B(10, 10, 100, 36, 'f-blue', 'label')}${A('M112 28 H196')}${T(154, 20, 'htmlFor', 'd-dim d-small d-mid')}${B(200, 10, 150, 36, 'f-green', 'input')}${A('M275 48 V92')}${T(200, 76, 'aria-describedby', 'd-dim d-small d-mid')}${B(120, 96, 230, 40, 'f-red', 'Enter an email address')}` }
    ],
    steppers: [
      { id: 'states', viewBox: '0 0 360 140', title: 'The four states of the request', desc: 'idle to sending on submit without errors; sending to done or failed; failed back to sending.',
        svg: frames([[0, 'idle: somebody fills in the form. A submit with errors stays here and shows them.'], [1, 'sending: no errors, the request is running. A second submit does nothing.'], [2, 'done: the server has accepted it. The fields are cleared, the message appears.'], [3, 'failed: the text stays, a message appears, and the button can be pressed again.']].map(([n, t]) => [t, `${[['idle', 4, 46], ['sending', 126, 46], ['done', 252, 8], ['failed', 252, 86]].map(([s, x, y], i) => B(x, y, 100, 44, i === n ? 'f-yellow' : 'f-grey', s)).join('')}${A('M106 68 H124')}${A('M228 60 L250 36')}${A('M228 76 L250 102')}`])) }
    ],
    after: [{ figure: 'field' }],
    demos: [],
    prereqs: [['html-forms', 'fields, labels and `name`'], ['react-basics', 'components and state'], ['controlled-vs-uncontrolled', 'who keeps the text'], ['password-field', 'a field with a message']],
    related: ['multi-step-form-wizard', 'password-field', 'react19-forms-actions', 'controlled-vs-uncontrolled', 'textarea-character-counter'],
    staff: ['Agree with the backend on one shape for errors.', 'Use the same schema on both sides if both speak TypeScript.', 'Measure how many people give up at which field.'],
    sources: [
      ['MDN: FormData', 'https://developer.mozilla.org/en-US/docs/Web/API/FormData'],
      ['W3C WAI: Forms tutorial, user notifications', 'https://www.w3.org/WAI/tutorials/forms/notifications/'],
      ['MDN: aria-describedby', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-describedby'],
      ['React: useActionState', 'https://react.dev/reference/react/useActionState']
    ],
    portal: { good: ['Real `<form>`, labels and uncontrolled fields read with `FormData`. A pure `check(values)` returns errors per field; on submit show all and focus the first.', 'One status (idle, sending, done, failed) prevents double sending. Keep the text after a failure, link errors with `aria-describedby`, announce the result in a `role="status"` region.'], code: { lang: 'jsx', tags: ['react', 'forms', 'machine coding'], src: 'async function submit(event) {\n  event.preventDefault();\n  if (status === \'sending\') return;\n  const form = event.currentTarget;\n  const values = Object.fromEntries(new FormData(form));\n  const errors = check(values);\n  setErrors(errors);\n  const first = Object.keys(errors)[0];\n  if (first) return form.elements[first].focus();\n  setStatus(\'sending\');\n  try { await send(values); form.reset(); setStatus(\'done\'); }\n  catch { setStatus(\'failed\'); }\n}' } }
  });
})();
