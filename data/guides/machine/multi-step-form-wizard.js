(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('multi-step-form-wizard', {
    schema: 3,
    id: 'multi-step-form-wizard',
    track: 'machine',
    order: 19,
    level: 'Medium',
    title: 'Multi-step Form Wizard',
    concepts: ['react', 'forms', 'validation', 'state management', 'accessibility', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '50 min', needs: ['Each step is checked before the next', 'Going back keeps the answers', 'Progress is visible', 'Errors move the focus'], hints: ['Keep all answers in one object above the steps.', 'Let Next be the submit button of the current step, and check only the fields of this step.', 'After an error, move the focus to the first wrong field. After Next, move it to the heading of the new step.'] },
    goal: 'After this guide you can build a form in several steps that checks each step, forgets nothing, and is sent only once.',
    ask: ['Build a form in **steps**: about you, address, check and send.', 'Where do the **answers** live?', 'What does **Next** check, and what does **Back** check?', 'What happens on a **reload**, and with a **double click** on "Send"?'],
    plain: 'A long form is divided into several pages, with "Back" and "Next". What can get lost on the way?',
    start: {
      know: 'You know controlled inputs, forms and `useReducer`.',
      need: 'The steps come and go, but the **answers** must stay. So they do not live in the steps, but above them. That is the most important decision.'
    },
    words: [
      ['Wizard', 'A form that leads you through several steps.'], ['Step', 'One page of the form.'], ['Validation', 'Checking the input.'], ['Error summary', 'A list of all mistakes at the top, with links.'], ['noValidate', 'Switches off the messages of the browser, so that we show our own.'], ['Draft', 'Answers that have not been sent yet.'], ['sessionStorage', 'Memory of the browser for this tab.'], ['Idempotency key', 'A number that shows the server: this is the same attempt again.']
    ],
    big: [
      { figure: 'above' },
      { table: { title: 'The rules', head: ['Button', 'What happens'], rows: [['Next', 'check **this** step. Mistake? Show it. Otherwise go on'], ['Back', 'only go back, check nothing'], ['Send', 'check **everything** once more, then send once']] } }
    ],
    lesson: [
      {
        title: 'Do you need steps at all?',
        body: [
          { word: ['Wizard', 'Good for long forms, or if later questions depend on earlier ones. For five fields one page is better: you see everything, and it is faster.'] },
          { word: ['Step', 'Each step should have **one** topic: about you, address, check.'] },
          'Describe the steps as data, not as code. Then the order can be changed easily:',
          { lines: { title: 'steps.js', lang: 'js', rows: [
            ['const steps = [', 'All steps in one list. The order in the list is the order on the screen.'],
            ['  { title: \'About you\', fields: [', 'The first step, with its title and its fields.'],
            ['    { name: \'name\', label: \'Name\' },', 'A field: its name in the data, and the text that people read.'],
            ['    { name: \'email\', label: \'Email\', type: \'email\' },', '`type: \'email\'` gives the right keyboard on a phone and a simple check.'],
            ['  ] },', ''],
            ['  { title: \'Address\', fields: [', 'The second step.'],
            ['    { name: \'city\', label: \'City\' },', 'It has only one field.'],
            ['  ] },', ''],
            ['];', '']
          ] } },
          { think: { q: 'What do you gain by the list?', a: 'A new question is a new line. And the progress "Step 2 of 3" can be calculated.' } }
        ]
      },
      {
        title: 'The answers live above the steps',
        body: [
          'If every step had its own `useState`, the answers would be gone when you go on. React removes the component, and with it the state.',
          'So there is **one** object above everything:',
          { code: { label: 'the state', lang: 'jsx', src: "const [data, setData] = useState({ name: '', email: '', city: '' });\nconst [step, setStep] = useState(0);\nconst [errors, setErrors] = useState({});" } },
          { play: { id: 'one', title: 'Try it: change one field', js: "let data = { name: 'Asha', email: '', city: '' };\n\nfunction change(name, value) {\n  data = { ...data, [name]: value };     // copy everything, replace one field\n}\n\nchange('email', 'asha@example.com');\nchange('city', 'Pune');\nconsole.log(data);", task: 'What do the square brackets in `[name]: value` mean? Leave them out and look at the result.' } },
          { think: { q: 'Would you store "is step 1 finished" as well?', a: 'No. It can be calculated: check step 1 with the present answers.' } }
        ]
      },
      {
        title: 'State, address or storage?',
        body: [
          'Where is what? In a wizard there are four places, and beginners mix them up:',
          { table: { title: 'Four places', head: ['Place', 'What belongs there', 'How long does it live?'], rows: [
            ['state of the wizard', 'answers, current step, errors', 'until the page is reloaded'],
            ['address (`?step=2`)', 'the current step', 'as long as the address exists. The back button works.'],
            ['`sessionStorage`', 'the draft', 'until the tab is closed'],
            ['server', 'the draft with an account, and the sent form', 'for ever']
          ] } },
          'The question "what if someone closes the tab and goes on tomorrow on the phone?" can only be answered with the server. For a short form this is too much. For an insurance application with 40 questions it is a must.',
          'If the step is in the address, someone can type `?step=3` directly. So check it: **the first step with an error decides** how far one may go.',
          { play: { id: 'reach', title: 'Try it: how far may someone go?', task: 'Empty the city. What happens to someone who opens step 3?', js: "const steps = [\n  { title: 'About you', check: d => d.name !== '' && d.email.includes('@') },\n  { title: 'Address',   check: d => d.city !== '' },\n  { title: 'Overview',  check: () => true },\n];\nfunction allowedStep(wanted, data) {\n  const firstBad = steps.findIndex(s => !s.check(data));       // -1 if everything is right\n  const furthest = firstBad === -1 ? steps.length - 1 : firstBad;\n  return Math.min(Math.max(wanted, 0), furthest);              // never further than allowed\n}\nconst empty = { name: '', email: '', city: '' };\nconst half = { name: 'Asha', email: 'asha@example.com', city: '' };\nconst full = { ...half, city: 'Pune' };\nfor (const [name, data] of [['empty', empty], ['half', half], ['full', full]])\n  console.log(name.padEnd(6), 'wants step 3, gets step', allowedStep(2, data) + 1);" } },
          'You see again: "how far" is **not stored**. It follows from the answers. So it can never contradict them.',
          { think: { q: 'Someone goes back to step 1 and deletes the email address. May they jump to step 3 afterwards?', a: 'No. The first step with an error is now step 1. With a stored `finished = [1, 2]` one would have had to remember to correct this.' } }
        ]
      },
      {
        title: 'Next checks, Back does not',
        body: [
          { word: ['Validation', 'One function gets the fields of the step and the answers. It returns an object with messages. Empty means: everything is right.'] },
          { play: { id: 'check', title: 'Try it: check a step', js: "const fields = [{ name: 'name', label: 'Name' }, { name: 'email', label: 'Email', type: 'email' }];\n\nfunction check(fields, data) {\n  const errors = {};\n  for (const field of fields) {\n    const value = data[field.name].trim();\n    if (value === '') errors[field.name] = 'Please fill in: ' + field.label;\n    else if (field.type === 'email' && !value.includes('@')) {\n      errors[field.name] = 'An email address contains an @, for example asha@example.com';\n    }\n  }\n  return errors;\n}\n\nconsole.log(check(fields, { name: '', email: 'asha' }));\nconsole.log(check(fields, { name: 'Asha', email: 'asha@example.com' }));", task: 'Add a rule: the name needs at least two letters.' } },
          '"Next" is the submit button of the form. Then Enter works as well. "Back" is `type="button"` and checks nothing: anyone who wants to look something up must not be locked in.',
          { demo: 0 },
          { think: { q: 'Why not lock the "Next" button until everything is right?', a: 'Then nobody learns what is missing. Better let people press, and answer them.' } }
        ]
      },
      {
        title: 'Which rule belongs where?',
        body: [
          'One and the same rule can be checked in three places. Each has another task:',
          { table: { title: 'Three places for checks', head: ['Place', 'When', 'Task'], rows: [
            ['in the field', 'when leaving it', 'help quickly: "There is no @ in it"'],
            ['at "Next"', 'for the whole step', 'do not go on with a mistake'],
            ['on the server', 'after sending', '**the only real check**']
          ] } },
          'When should a message appear at the field? If you check at every key press, "a" is already "not an email address". This is annoying. A good rule has two halves:',
          { ordered: ['**Before** the first error: check when leaving the field.', '**After** an error: check at each key press, so that the message disappears as soon as it is right.'] },
          { play: { id: 'when', title: 'Try it: when is it shown?', task: 'Follow the list. At which letter does the message disappear?', js: "let touched = false, shown = '';\nconst problem = v => v.includes('@') ? '' : 'There is no @ in it';\nfunction onChange(value) { if (touched) shown = problem(value); report('types ' + value); }\nfunction onBlur(value)   { touched = true; shown = problem(value); report('leaves the field'); }\nconst report = what => console.log(what.padEnd(20), shown === '' ? '-' : 'ERROR: ' + shown);\n\nonChange('a'); onChange('ash');      // still typing for the first time: leave them alone\nonBlur('ash');                       // now it is wrong\nonChange('asha'); onChange('asha@'); // typing again: it disappears at once" } },
          'To write a rule only once and use it in all three places, take a schema, for example with Zod. The browser and the server then import the same file.',
          { think: { q: 'Why check on the server if the page has already checked?', a: 'Nobody has to use your page. A request can be sent with one line in a terminal. The check in the page is only comfort.' } }
        ]
      },
      {
        title: 'Show mistakes so that everybody finds them',
        body: [
          { word: ['noValidate', 'On the `<form>`. The small bubbles of the browser disappear, and we show our own messages.'] },
          { word: ['Error summary', 'At the top a box with all mistakes. Each one is a link to its field. The box gets the **focus**, so a screen reader reads it at once.'] },
          { lines: { title: 'And at the field itself', lang: 'jsx', rows: [
            ['aria-invalid={Boolean(error)}', 'This field is wrong.'],
            ['aria-describedby={id + "-error"}', 'And here is the reason.'],
            ['<p id={id + "-error"}>{error}</p>', 'The message, directly at the field.']
          ] } },
          'After a successful "Next", the focus goes to the heading of the new step. Otherwise it stays on a button at the bottom, and nobody notices that the page has changed.',
          { think: { q: 'Is a red frame enough?', a: 'No. Some do not see the colour, and nobody knows from it what is wrong. A sentence is needed.' } }
        ]
      },
      {
        title: 'Survive a reload',
        body: [
          { word: ['Draft', 'Nobody wants to type everything twice.'] },
          { word: ['sessionStorage', 'Remembers texts as long as the tab is open. We save after each change and read at the start:'] },
          { code: { label: 'save and read', lang: 'jsx', src: "const [data, setData] = useState(() => {\n  const saved = sessionStorage.getItem('draft');\n  return saved ? { ...empty, ...JSON.parse(saved) } : empty;\n});\n\nuseEffect(() => {\n  sessionStorage.setItem('draft', JSON.stringify(data));\n}, [data]);" } },
          'After sending: `sessionStorage.removeItem(\'draft\')`. Never store passwords or card numbers in it.',
          { think: { q: 'And the "Back" button of the **browser**?', a: 'Many expect that it goes one step back. For this the step belongs in the address: `?step=2`. Without it, "Back" leaves the whole form.' } }
        ]
      },
      {
        title: 'Check, and send once',
        body: [
          'The last step shows all answers once more, each with a "Change" button. After that we check **all** steps again.',
          { stepper: 'send' },
          { word: ['Idempotency key', '`disabled` helps against the double click. But if the answer gets lost on the way, someone presses again, and there are two orders. So create a key once, and send it along with every attempt: `crypto.randomUUID()`. The server recognises it and does not create a second one.'] },
          { demo: 1 },
          { think: { q: 'The server says: this email address is already used. What do you do?', a: 'Go to the step with this field, and show the message there. The server checks everything again, and may refuse.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Questions that depend on others', body: [
        'If "delivery" is chosen, ask for the address. Give the step a condition: `when: data => data.way === \'delivery\'`. When sending, leave out the answers to questions that are not asked any more.'
      ] },
      { title: 'With a library', body: [
        'React Hook Form with a Zod schema per step saves much writing. The decisions remain the same: one state above, check per step.'
      ] },
      { title: 'Files', body: [
        'A file cannot be stored in `sessionStorage`. Upload it at once and keep only its number.'
      ] },
      { title: 'Show the progress honestly', body: [
        '"Step 2 of 3" as text, and a list with `aria-current="step"`. If steps can be added, do not show a percentage that goes backwards.'
      ] }
    ],
    walk: [
      'The complete form with three steps:',
      { code: { label: 'Wizard.jsx', lang: 'jsx', src: "const steps = [\n  { title: 'About you', fields: [\n    { name: 'name', label: 'Name' },\n    { name: 'email', label: 'Email', type: 'email' },\n  ] },\n  { title: 'Address', fields: [{ name: 'city', label: 'City' }] },\n];\nconst empty = { name: '', email: '', city: '' };\n\nfunction check(fields, data) {\n  const errors = {};\n  for (const field of fields) {\n    const value = data[field.name].trim();\n    if (value === '') errors[field.name] = 'Please fill in: ' + field.label;\n    else if (field.type === 'email' && !value.includes('@')) {\n      errors[field.name] = 'An email address contains an @, for example asha@example.com';\n    }\n  }\n  return errors;\n}\n\nfunction Wizard({ send }) {\n  const [data, setData] = useState(() => {\n    const saved = sessionStorage.getItem('draft');\n    return saved ? { ...empty, ...JSON.parse(saved) } : empty;\n  });\n  const [step, setStep] = useState(0);\n  const [errors, setErrors] = useState({});\n  const [status, setStatus] = useState('open');       // open, sending, failed, done\n  const [key] = useState(() => crypto.randomUUID());\n  const headingRef = useRef(null);\n  const summaryRef = useRef(null);\n\n  const isLast = step === steps.length;\n  const names = Object.keys(errors);\n\n  useEffect(() => { sessionStorage.setItem('draft', JSON.stringify(data)); }, [data]);\n  useEffect(() => { if (names.length > 0) summaryRef.current.focus(); }, [errors]);\n\n  function goTo(next) {\n    flushSync(() => { setErrors({}); setStep(next); });\n    headingRef.current.focus();\n  }\n\n  async function onSubmit(event) {\n    event.preventDefault();\n    if (!isLast) {\n      const found = check(steps[step].fields, data);\n      if (Object.keys(found).length > 0) setErrors(found);\n      else goTo(step + 1);\n      return;\n    }\n    const wrong = steps.findIndex(s => Object.keys(check(s.fields, data)).length > 0);\n    if (wrong !== -1) return goTo(wrong);\n\n    setStatus('sending');\n    try {\n      await send(data, key);\n      sessionStorage.removeItem('draft');\n      setStatus('done');\n    } catch {\n      setStatus('failed');\n    }\n  }\n\n  if (status === 'done') return <p role=\"status\">Thank you, everything has arrived.</p>;\n\n  return (\n    <form noValidate onSubmit={onSubmit}>\n      <p>Step {step + 1} of {steps.length + 1}</p>\n      <h2 ref={headingRef} tabIndex={-1}>{isLast ? 'Check and send' : steps[step].title}</h2>\n\n      {names.length > 0 && (\n        <div ref={summaryRef} tabIndex={-1} role=\"alert\">\n          <p>Please correct:</p>\n          <ul>{names.map(name => <li key={name}><a href={'#' + name}>{errors[name]}</a></li>)}</ul>\n        </div>\n      )}\n\n      {!isLast && steps[step].fields.map(field => (\n        <div key={field.name}>\n          <label htmlFor={field.name}>{field.label}</label>\n          <input\n            id={field.name}\n            type={field.type ?? 'text'}\n            value={data[field.name]}\n            aria-invalid={Boolean(errors[field.name])}\n            aria-describedby={errors[field.name] ? field.name + '-error' : undefined}\n            onChange={event => setData({ ...data, [field.name]: event.target.value })}\n          />\n          {errors[field.name] && <p id={field.name + '-error'}>{errors[field.name]}</p>}\n        </div>\n      ))}\n\n      {isLast && steps.map((s, i) => (\n        <section key={s.title} aria-label={s.title}>\n          {s.fields.map(field => <p key={field.name}>{field.label}: {data[field.name]}</p>)}\n          <button type=\"button\" onClick={() => goTo(i)}>Change: {s.title}</button>\n        </section>\n      ))}\n\n      {step > 0 && <button type=\"button\" onClick={() => goTo(step - 1)}>Back</button>}\n      <button disabled={status === 'sending'}>\n        {!isLast ? 'Next' : status === 'sending' ? 'Sending…' : 'Send'}\n      </button>\n      {status === 'failed' && <p role=\"alert\">That did not work. Nothing is lost, please try again.</p>}\n    </form>\n  );\n}", notes: [
        '**`data` stands above all steps.** So going back shows all answers.',
        '**`flushSync`** draws the new step at once. Only then does the heading have the new text, and we can focus on it.',
        '**`key`** is created once and stays the same with each attempt.',
        '**After an error** the draft remains, and the button can be pressed again.'
      ] } }
    ],
    mistakes: [
      { wrong: 'Each step has its own state.', right: 'One object above all steps. Otherwise going back shows empty fields.' },
      { wrong: 'Back checks the step first.', right: 'Going back is always allowed.' },
      { wrong: '"Next" is locked until everything is right.', right: 'Let people press, and tell them what is missing.' },
      { wrong: 'Only a red frame.', right: 'A sentence at the field, a summary, and the focus.' },
      { wrong: 'Only `disabled` against sending twice.', right: 'A key that stays the same, checked by the server.' }
    ],
    say: [
      'All answers live in one object above the steps. The steps are described as a list. So going back loses nothing, and a new question is one line.',
      'Next is the submit button and checks only this step. If there are mistakes, a summary gets the focus. Otherwise the next step appears, and its heading gets the focus. Back checks nothing.',
      'The draft is in sessionStorage. At the end I show everything once more, check all steps, and send with a key that stays the same for each attempt. The server checks everything again.'
    ],
    follow: [
      ['How do you make the "Back" button of the browser work?', 'Put the step into the address: `?step=2`. When reading it, allow at most the first unfinished step.'],
      ['Does the user have to press "Next" three times after a change at the end?', 'No. Remember that they come from the last step, and lead them back there directly.'],
      ['How would you test it?', 'Once completely through, once with a mistake in every step, going back, reloading, and sending with an error.'],
      ['Does it work without JavaScript?', 'If every step is a page of its own with a normal form, and the server keeps the answers. Next.js with Server Actions can do this.'],
      ['How do you stop someone who opens `?step=3` directly?', 'I calculate the first step with an error from the answers and never go further than that. Nothing about "finished steps" is stored.'],
      ['When do you show an error at a field?', 'First when the field is left. After that at each key press, so that it disappears as soon as it is right.']
    ],
    quiz: [
      ['Where do the answers live?', 'In one object above all steps.'],
      ['What does "Next" check?', 'Only the current step.'],
      ['What does "Back" check?', 'Nothing.'],
      ['Where does the focus go after "Next"?', 'To the heading of the new step.'],
      ['What is `sessionStorage` for here?', 'So that the answers survive a reload.'],
      ['What is an idempotency key?', 'It shows the server that this is the same attempt again.'],
      ['Where is the only real check?', 'On the server. Requests can be sent without your page.']
    ],
    takeaways: [
      'One state above all steps.',
      'Next checks, Back does not.',
      'Move the focus: to the mistakes or to the heading.',
      'Save the draft.',
      'Send with a key.'
    ],
    figures: [
      {
        id: 'above', viewBox: '0 0 360 180', title: 'The answers stand above',
        desc: 'Above, data with name, email and city. Below, the three steps. All of them read and write data.',
        caption: 'Steps may disappear. The answers remain.',
        svg: `${B(60, 8, 240, 48, 'f-yellow', 'data', 'name, email, city')}${A('M110 56 L66 92')}${A('M180 56 V92')}${A('M250 56 L294 92')}${B(6, 96, 112, 56, 'f-green', 'About you', 'visible')}${B(124, 96, 112, 56, 'f-grey d-dash', 'Address', 'not there yet')}${B(242, 96, 112, 56, 'f-grey d-dash', 'Check', 'not there yet')}`
      }
    ],
    steppers: [
      {
        id: 'send', viewBox: '0 0 360 170', title: 'Why a key is needed',
        desc: 'First attempt with key k1: order is created, but the answer is lost. Second attempt with k1: the server recognises it and creates nothing new.',
        svg: frames([
          ['"Send". The browser sends the answers with the key k1.', `${B(8, 30, 110, 60, 'f-yellow', 'Browser', 'key k1')}${A('M118 60 H228')}${T(173, 50, 'k1', 'd-bold d-mid')}${B(232, 30, 120, 60, 'f-grey', 'Server')}`],
          ['The server creates the order. But the answer is lost on the way.', `${B(8, 30, 110, 60, 'f-red', 'Browser', 'no answer')}${T(173, 66, 'lost', 'd-bold d-mid')}${B(232, 30, 120, 60, 'f-green', 'Server', '1 order')}`],
          ['The user presses again. The same key goes along.', `${B(8, 30, 110, 60, 'f-yellow', 'Browser', 'key k1')}${A('M118 60 H228')}${T(173, 50, 'k1', 'd-bold d-mid')}${B(232, 30, 120, 60, 'f-yellow', 'Server', 'k1 is known')}`],
          ['The server answers "done", and creates nothing new. There is still only one order.', `${B(8, 30, 110, 60, 'f-green', 'Browser', 'done')}${A('M232 60 H122')}${B(232, 30, 120, 60, 'f-green', 'Server', '1 order')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Next and Back',
        intro: 'Leave something empty and press the buttons.',
        markup: `<div class="demo-stage"><p class="wz-p"></p><div class="wz-f"></div></div><div class="demo-controls"><button type="button" class="wz-b">Back</button><button type="button" class="wz-n">Next</button></div><p class="demo-readout wz-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), S = [['name', 'Name'], ['city', 'City']], d = { name: '', city: '' }; let i = 0;
          function draw(t) { $('.wz-p').textContent = 'Step ' + (i + 1) + ' of 3'; const f = $('.wz-f'); f.replaceChildren(); if (i < 2) { const l = document.createElement('label'), x = document.createElement('input'); x.type = 'text'; x.value = d[S[i][0]]; x.addEventListener('input', () => { d[S[i][0]] = x.value; }); l.append(S[i][1] + ' ', x); f.append(l); } else { const p = document.createElement('p'); p.textContent = 'Name: ' + d.name + ', city: ' + d.city; f.append(p); } $('.wz-n').textContent = i < 2 ? 'Next' : 'Send'; $('.wz-b').disabled = i === 0; G.put($('.wz-r'), t); }
          $('.wz-n').addEventListener('click', () => { if (i < 2 && !d[S[i][0]].trim()) return G.put($('.wz-r'), 'Please fill in: ' + S[i][1]); if (i < 2) { i++; draw('Checked, on to the next step.'); } else draw('Sent: ' + JSON.stringify(d)); });
          $('.wz-b').addEventListener('click', () => { i--; draw('Back, without checking. Your answer is still there.'); }); draw('Press Next with an empty field.');
        },
        read: 'Go to the last step and then back: nothing is lost.'
      },
      {
        title: 'Send twice',
        intro: 'The first answer gets lost. Then you press again.',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="sk-c"> send a key along</label><button type="button" class="sk-b">Send</button><button type="button" class="sk-x">From the beginning</button></div><div class="demo-stage"><p>Attempts: <b class="sk-a">0</b></p><p>Orders on the server: <b class="sk-o">0</b></p></div><p class="demo-readout sk-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let a = 0, o = 0;
          function show(t) { $('.sk-a').textContent = a; $('.sk-o').textContent = o; G.put($('.sk-r'), t); }
          $('.sk-b').addEventListener('click', () => { a++; const k = $('.sk-c').checked; if (!k || a === 1) o++; show(a === 1 ? 'The order was created, but the answer got lost. Press again.' : k ? 'The server knows the key: still one order.' : 'The server sees a new order. Now there are ' + o + '.'); });
          $('.sk-x').addEventListener('click', () => { a = o = 0; show('Press Send.'); }); show('Press Send.');
        },
        read: 'Only the server can prevent this. The key helps it to do so.'
      }
    ],
    prereqs: [['html-forms', 'forms and the submit event'], ['refactor-form-usereducer', 'many fields in one object'], ['keyboard-navigation-focus', 'moving the focus']],
    related: ['refactor-form-usereducer', 'react19-forms-actions', 'form-autosave-drafts-conflicts', 'html-forms', 'browser-storage-options', 'form-builder'],
    staff: [
      'Share the rules with the server, and treat the gate as a help and not as a protection.',
      'Save long drafts on the server with a version number and a date of deletion.',
      'Measure the step where people leave, and delete questions first.',
      'Move to a state machine only when there are loops or parallel parts.'
    ],
    sources: [
      ['GOV.UK Design System: Error summary', 'https://design-system.service.gov.uk/components/error-summary/'],
      ['GOV.UK Design System: Question pages', 'https://design-system.service.gov.uk/patterns/question-pages/'],
      ['MDN: History.pushState()', 'https://developer.mozilla.org/en-US/docs/Web/API/History/pushState'],
      ['MDN: Window.sessionStorage', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage'],
      ['W3C: Understanding WCAG 3.3.7 Redundant Entry', 'https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html'],
      ['W3C: Understanding WCAG 3.3.4 Error Prevention', 'https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html'],
      ['React Docs: useSyncExternalStore', 'https://react.dev/reference/react/useSyncExternalStore']
    ],
    portal: {
      good: ['All answers in one object above the steps; the steps are data. Next is the submit button and checks this step only, Back checks nothing; the focus goes to the error summary or to the new heading.', 'Draft in `sessionStorage`; at the end check every step again and send once, with a key that stays the same for each try. The server checks everything again.'],
      code: { lang: 'jsx', tags: ['react', 'forms', 'validation'], src: "function onSubmit(event) {\n  event.preventDefault();\n  if (!isLast) {\n    const found = check(steps[step].fields, data);     // only this step\n    if (Object.keys(found).length > 0) setErrors(found);  // the summary gets the focus\n    else goTo(step + 1);                               // the heading gets the focus\n    return;\n  }\n  const wrong = steps.findIndex(s => Object.keys(check(s.fields, data)).length > 0);\n  if (wrong !== -1) goTo(wrong);\n  else send(data, key);                                // the same key for each try\n}" }
    }
  });
})();
