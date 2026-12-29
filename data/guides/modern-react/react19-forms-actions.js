(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('react19-forms-actions', {
    schema: 3,
    id: 'react19-forms-actions',
    track: 'modern-react',
    order: 4,
    level: 'Medium',
    title: 'React 19 forms: Actions, useActionState, useFormStatus and useOptimistic',
    concepts: ['react', 'forms', 'actions', 'useActionState', 'useFormStatus', 'useOptimistic'],
    verified: '2026-12-29',
    goal: 'After this guide you can build a React 19 form with `action`, show loading and errors, and know what the three new hooks are for.',
    ask: ['What does React do if you pass a **function** to `<form action>`?', 'What does `useActionState` give you, and why does the action get the **previous state** first?', 'Why must `useFormStatus` stand in a **child** of the form?', 'When does the value of `useOptimistic` **disappear**?'],
    plain: 'A form needs a state per field, a loading state, an error state and `preventDefault`. Is there less work today?',
    start: {
      know: 'You know a form with `onSubmit` and `useState`, and what `FormData` is.',
      need: 'We begin with the shortest form and add one thing after the other. Each hook solves exactly one problem.'
    },
    words: [
      ['Action', 'A function that React calls when a form is sent.'], ['FormData', 'An object with all fields of the form.'], ['Uncontrolled field', 'The browser keeps the text, not React.'], ['useActionState', 'Keeps the answer of the action, and tells you whether it is running.'], ['Previous state', 'The last answer. The action gets it as its first argument.'], ['useFormStatus', 'Tells a child whether its form is being sent.'], ['useOptimistic', 'Shows a guess until the real answer comes.'], ['Server function', 'A function on the server that the browser can call.'],
      ['Permalink', 'An address to which the form goes if no JavaScript is there yet.']
    ],
    big: [
      { figure: 'flow' },
      { table: { title: 'Three hooks, three problems', head: ['Hook', 'Question that it answers'], rows: [['`useActionState`', 'What did the action answer? Is it still running?'], ['`useFormStatus`', 'Is the form **around me** being sent?'], ['`useOptimistic`', 'What do I show until the answer comes?']] } }
    ],
    lesson: [
      {
        title: 'The shortest form',
        body: [
          { word: ['Action', 'Instead of an address you give `action` a function. No `preventDefault`, no `onSubmit`.'] },
          { word: ['FormData', 'It contains all fields that have a `name`. `formData.get(\'email\')` reads one.'] },
          { lines: { title: 'without a single useState', lang: 'jsx', rows: [
            ['function Newsletter({ subscribe }) {', 'The form gets a function that stores the address on the server.'],
            ['  async function send(formData) {', 'React calls this function on sending and passes all fields along in a `FormData` object.'],
            ['    await subscribe(formData.get(\'email\'));', '`get(\'email\')` reads the field with the `name` "email". `await` keeps the form in the "pending" state until it is done.'],
            ['  }', ''],
            ['  return (', ''],
            ['    <form action={send}>', 'Here `action` is a function and not an address. React prevents the page from loading again.'],
            ['      <label>Email <input name="email" type="email" required /></label>', 'The field needs a `name`, otherwise it is missing in the data. `required` makes the browser check it.'],
            ['      <button>Subscribe</button>', 'A button in a form sends it by default.'],
            ['    </form>', ''],
            ['  );', ''],
            ['}', '']
          ] } },
          { word: ['Uncontrolled field', 'There is no `value` and no `onChange`. The browser keeps the text itself.'] },
          { ordered: ['The browser checks `required` and `type`.', 'React collects the fields in a `FormData`.', 'React calls your function in a transition.', 'When it is finished, React **empties** the fields.'] },
          { think: { q: 'Why does the field need a `name`?', a: 'Without a name it does not get into the `FormData`. This is an old rule of HTML.' } }
        ]
      },
      {
        title: 'The answer: useActionState',
        body: [
          { word: ['useActionState', 'What your function **returns** becomes the state. So "email already known" is simply a return value.'] },
          { lines: { title: 'Read piece by piece', lang: 'jsx', rows: [
            ['const [state, send, isPending] =', 'The last answer, the new action for the form, and: is it running?'],
            ['  useActionState(subscribe, { message: \'\' });', 'Your function and the first state.'],
            ['<form action={send}>', 'Pass the **new** function, not your own.'],
            ['async function subscribe(previous, formData) {', '**Two** arguments: first the last state, then the fields.'],
            ['  return { message: \'Thank you!\' };', 'This becomes the new `state`.'],
            ['}', 'The end of the action.']
          ] } },
          { word: ['Previous state', 'The most frequent mistake: writing only `formData` as the parameter. Then you get the previous state and wonder why `.get` does not exist.'] },
          { think: { q: 'What could you need the previous state for?', a: 'For counting attempts, or for adding to a list: `return [...previous, newEntry]`. It works like a reducer.' } }
        ]
      },
      {
        title: 'What happens inside?',
        body: [
          'You can put `useActionState` together from things you already know. That helps when something behaves strangely:',
          { lines: { title: 'A simplified version', lang: 'jsx', rows: [
            ['function useMyActionState(action, first) {', 'Your function and the first state.'],
            ['  const [state, setState] = useState(first);', 'The last answer.'],
            ['  const [isPending, startTransition] = useTransition();', 'Is something running?'],
            ['  const send = input => startTransition(async () => {', 'Everything happens in a transition.'],
            ['    const next = await action(state, input);', 'Call your function: the previous state first.'],
            ['    startTransition(() => setState(next));', 'What it returns becomes the state.'],
            ['  });', 'The end of `send`.'],
            ['  return [state, send, isPending];', 'The three values you know.'],
            ['}', 'The end.']
          ] } },
          'One important thing is missing in this copy: the **queue**. If someone presses twice, the real one waits until the first call is finished. Then it hands its result to the second one as "previous". So the answers cannot get mixed up.',
          { play: { id: 'queue', title: 'Try it: one after the other', task: 'Let the second call be quicker than the first. Does the order change?', js: "function createActionState(action, state) {\n  let last = Promise.resolve();\n  return input => (last = last.then(async () => {\n    state = await action(state, input);\n    console.log('state:', JSON.stringify(state));\n  }));\n}\nconst pause = ms => new Promise(done => setTimeout(done, ms));\n\nconst send = createActionState(async (previous, item) => {\n  await pause(item === 'Pen' ? 30 : 5);          // the first one is slow\n  return [...previous, item];\n}, []);\n\nsend('Pen');\nsend('Bag');" } },
          'The other side: with five clicks, the user waits for five requests one after the other. So lock the button while `isPending` is true. And for a search field, `useActionState` is the wrong tool: there only the **newest** answer counts.',
          { think: { q: 'Your action throws an error. What happens to the calls that are still waiting?', a: 'React cancels them and shows the nearest error boundary. So return expected errors, and throw only when nothing can go on.' } }
        ]
      },
      {
        title: 'The third argument: a permalink',
        body: [
          '`useActionState` takes one more value that hardly anybody knows. It is about people who press "Send" **before** the JavaScript has arrived.',
          'In this case the browser sends the form as in the old days: it goes to an address and gets a new page.',
          'The state from the action, for example your error message, must appear on this new page. But on **which** one? The same form may stand on many pages, for example the newsletter in every footer.',
          { word: ['Permalink', 'A fixed address. You say: "If the form is sent without JavaScript, show the answer on this page."'] },
          { lines: { title: 'With all three arguments', lang: 'jsx', rows: [
            ['const [state, send, isPending] = useActionState(', 'As before.'],
            ['  subscribe,', 'The server function.'],
            ["  { message: '' },", 'The first state.'],
            ["  '/newsletter'", 'The permalink. On this page the same form must stand, with the same function.'],
            [');', 'As soon as the JavaScript is there, React ignores the permalink.']
          ] } },
          'You need this only with a server function in a framework such as Next.js. In a pure browser app nothing works without JavaScript anyway.',
          { play: { id: 'nojs', title: 'Try it: the same form, with and without JavaScript', task: 'Remove the permalink. Where does the answer appear then?', js: "function submit({ jsLoaded, page, permalink }) {\n  if (jsLoaded) return 'stays on ' + page + ', only the message changes';\n  return 'new page: ' + (permalink ?? page) + ', the message stands in its HTML';\n}\nconsole.log(submit({ jsLoaded: true, page: '/blog/42', permalink: '/newsletter' }));\nconsole.log(submit({ jsLoaded: false, page: '/blog/42', permalink: '/newsletter' }));" } },
          { think: { q: 'How do you test a form without JavaScript?', a: 'In the DevTools: Ctrl + Shift + P, then "Disable JavaScript". Load the page again and send the form. The error message must still appear.' } }
        ]
      },
      {
        title: 'Errors, and the emptied form',
        body: [
          'Distinguish two kinds:',
          { table: { title: 'Return or throw?', head: ['Case', 'What to do'], rows: [['expected: "email is already registered"', '**return** it and show it at the field'], ['unexpected: the server is broken', '**throw** it, the error boundary takes over']] } },
          'Now a surprise: after an action, React empties the fields, **also** if you return an error. From React\'s point of view, the action has ended normally. The user would have to type everything again.',
          'The solution: return the typed values too, and use them as the start value:',
          { code: { label: 'keep what was typed', lang: 'jsx', src: "return { error: 'This email is already registered.', email };\n\n<input name=\"email\" defaultValue={state.email} />" } },
          { stepper: 'refuse' },
          { think: { q: 'Would controlled fields with `useState` solve this too?', a: 'For text fields, yes. But then you have a state per field again. And selects and checkboxes can get out of step at the reset.' } }
        ]
      },
      {
        title: 'The button: useFormStatus',
        body: [
          { word: ['useFormStatus', 'You often want one button for all forms: `<SubmitButton>`. It should know by itself whether its form is being sent.'] },
          { code: { label: 'SubmitButton.jsx', lang: 'jsx', src: "import { useFormStatus } from 'react-dom';\n\nfunction SubmitButton({ children }) {\n  const { pending } = useFormStatus();\n  return <button disabled={pending}>{pending ? 'Sending…' : children}</button>;\n}" } },
          'It looks for the form **above itself**. So it must be a component that is rendered inside `<form>`.',
          { code: { label: 'does not work', lang: 'jsx', src: "function Newsletter() {\n  const { pending } = useFormStatus();   // always false!\n  return <form action={send}>…</form>;   // the form is below, not above\n}" } },
          { demo: 0 },
          { think: { q: 'Notice the import. What is different?', a: '`useFormStatus` comes from `react-dom`, not from `react`. The other two come from `react`.' } }
        ]
      },
      {
        title: 'Show a guess: useOptimistic',
        body: [
          { word: ['useOptimistic', 'At a "like", nobody wants to wait. So show the result at once, and correct it if it fails.'] },
          { code: { label: 'LikeButton.jsx (shortened)', lang: 'jsx', src: "const [likes, setLikes] = useState(10);\nconst [shown, addLike] = useOptimistic(likes, current => current + 1);\n\nasync function like() {\n  addLike();                       // the guess: 11, at once\n  const real = await sendLike();   // the server answers\n  startTransition(() => setLikes(real));\n}\n\n<form action={like}><button>{shown} likes</button></form>" } },
          { lines: { title: 'When does the guess disappear?', lang: 'text', rows: [
            ['while the action is running', '`shown` is 11.'],
            ['the action has ended well', '`likes` is 11 now. `shown` shows it.'],
            ['the action has failed', '`likes` is still 10. `shown` jumps back by itself.']
          ] } },
          'React takes the guess away, but it does **not** say why. A message for the user is your task.',
          { think: { q: 'For which action would you not use a guess?', a: 'For everything that is often refused or matters a lot: a payment, a booking. There an honest "Sending…" is better.' } }
        ]
      },
      {
        title: 'With the server',
        body: [
          { word: ['Server function', 'In Next.js you can write `\'use server\'` at the top of a file. Then its functions run on the server, and you pass them directly to `useActionState`.'] },
          'A nice extra: the form also works **before** the JavaScript has been loaded. The browser then sends it as in the old days.',
          'But remember: everybody can call this function, with any data. So check **on the server**: who is it, may they do it, is the data right? A disabled button protects nothing.',
          { demo: 1 },
          { think: { q: 'The user clicks twice quickly. What happens?', a: '`useActionState` runs them one after the other. So there could be two orders. `disabled` helps against the normal double click. The guarantee belongs on the server, for example with a unique order key.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Without a form', body: [
        'You can also call the function from `useActionState` with a button. Then wrap it in `startTransition(() => send(value))`, otherwise `isPending` does not work.'
      ] },
      { title: 'disabled and the focus', body: [
        'A disabled button loses the keyboard focus. An alternative is `aria-disabled` together with a check in the action. After an error, set the focus to the wrong field.'
      ] },
      { title: 'And React Hook Form?', body: [
        'For long forms with checking while typing, conditional fields and many error messages, a form library is still worth it. For login, contact and search, actions are enough.'
      ] },
      { title: 'After an await', body: [
        'If you call a normal setter in the action after an `await`, wrap it in `startTransition` again. Otherwise it no longer belongs to the action.'
      ] }
    ],
    walk: [
      'A complete form with a refusal, a kept email and a message:',
      { code: { label: 'Newsletter.jsx', lang: 'jsx', src: "function SubmitButton({ children }) {\n  const { pending } = useFormStatus();\n  return <button disabled={pending}>{pending ? 'Sending…' : children}</button>;\n}\n\nfunction Newsletter({ subscribe }) {\n  async function action(previous, formData) {\n    const email = formData.get('email').trim();\n    const result = await subscribe(email);\n    if (result === 'known') {\n      return { email, error: 'This email is already registered.' };\n    }\n    return { email: '', done: true };\n  }\n\n  const [state, send] = useActionState(action, { email: '' });\n  const id = useId();\n\n  return (\n    <form action={send}>\n      <label>\n        Email\n        <input\n          name=\"email\"\n          type=\"email\"\n          required\n          defaultValue={state.email}\n          aria-invalid={Boolean(state.error)}\n          aria-describedby={state.error ? id : undefined}\n        />\n      </label>\n      {state.error && <p id={id} role=\"alert\">{state.error}</p>}\n      {state.done && <p role=\"status\">Thank you! You are registered.</p>}\n      <SubmitButton>Subscribe</SubmitButton>\n    </form>\n  );\n}", notes: [
        '**No `useState`** at all. One state holds everything that the action answered.',
        '**`defaultValue={state.email}`** brings the email back after a refusal.',
        '**`role="alert"`** is read out at once, and `aria-describedby` connects the message with the field.'
      ] } },
      { code: { label: 'LikeButton.jsx', lang: 'jsx', src: "function LikeButton({ start, sendLike }) {\n  const [likes, setLikes] = useState(start);\n  const [failed, setFailed] = useState(false);\n  const [shown, addLike] = useOptimistic(likes, current => current + 1);\n\n  async function like() {\n    addLike();\n    try {\n      const real = await sendLike();\n      startTransition(() => { setLikes(real); setFailed(false); });\n    } catch {\n      startTransition(() => setFailed(true));\n    }\n  }\n\n  return (\n    <form action={like}>\n      <button>{shown} likes</button>\n      {failed && <p role=\"alert\">Your like could not be saved.</p>}\n    </form>\n  );\n}" } }
    ],
    mistakes: [
      { wrong: '`async function action(formData)` with `useActionState`.', right: 'The first argument is the previous state. The fields are the second.' },
      { wrong: 'After a returned error, the text is still there.', right: 'React empties the fields. Return the values and use `defaultValue`.' },
      { wrong: '`useFormStatus` in the component that contains the form.', right: 'It must be a child inside the form.' },
      { wrong: '`useOptimistic` takes care of errors.', right: 'It only takes the guess back. You show the message.' },
      { wrong: '`disabled` prevents double orders.', right: 'Only the server can guarantee this.' },
      { wrong: 'Using `useActionState` for a search while typing.', right: 'The calls run one after the other. For a search only the newest one counts, so cancel old ones.' }
    ],
    say: [
      'If I pass a function to action, React collects the fields in a FormData, calls it in a transition and empties the fields afterwards. I need neither preventDefault nor a state per field.',
      'useActionState keeps the answer. My action gets the previous state and then the FormData. I return expected errors together with the typed values, because the form is emptied then too. I throw only unexpected ones.',
      'useFormStatus belongs in a child, usually the button. useOptimistic shows a guess and takes it back by itself. The real checking and the protection against double sending are on the server.'
    ],
    follow: [
      ['`isPending` or `useFormStatus`?', 'In the component with the form: `isPending`. In a shared button that knows nothing about the form: `useFormStatus`.'],
      ['How do you check fields while typing?', 'With the attributes of the browser, or with `onBlur`. For more: a form library.'],
      ['How do you know which of two buttons was pressed?', 'Give the buttons a `name` and a `value`. The pressed one is in the `FormData`. Or use `formAction` on the button.'],
      ['How do you test it?', 'Type, click, wait for the message. Test a refusal, and then a second attempt without reloading.'],
      ['What is the third argument of `useActionState`?', 'A permalink. If the form is sent before the JavaScript has loaded, the browser goes to this page and shows the answer there.'],
      ['Two quick clicks: in which order do the actions run?', 'One after the other. The second one gets the result of the first as its previous state.']
    ],
    quiz: [
      ['What does an action in `<form action={fn}>` get?', 'The `FormData`.'],
      ['And with `useActionState`?', 'First the previous state, then the `FormData`.'],
      ['What happens to the fields after the action?', 'React empties them, also after a returned error.'],
      ['Where must `useFormStatus` be called?', 'In a component inside the form.'],
      ['When does an optimistic value disappear?', 'When the action has ended.'],
      ['Which errors do you return, which do you throw?', 'Return expected ones, throw unexpected ones.'],
      ['When does React ignore the permalink?', 'As soon as the JavaScript of the page is running.']
    ],
    takeaways: [
      '`action={fn}`: no `preventDefault`, no state per field.',
      '`useActionState(action, start)`: the action gets (previous, formData).',
      'Return the values so that nothing typed is lost.',
      '`useFormStatus` in a child, `useOptimistic` for quick guesses.',
      'The server checks everything again.'
    ],
    figures: [
      {
        id: 'flow', viewBox: '0 0 360 210', title: 'The way of a form',
        desc: 'Form is sent, React makes FormData, action runs, the returned value becomes state, the form shows it.',
        caption: 'The answer of the action comes back as state.',
        svg: `${B(8, 14, 104, 50, 'f-blue', 'form', 'Send')}${A('M112 39 H126')}${B(130, 14, 100, 50, 'f-grey', 'FormData', 'all fields')}${A('M230 39 H244')}${B(248, 14, 104, 50, 'f-yellow', 'action', 'pending')}${A('M300 64 V122')}${T(270, 98, 'return', 'd-dim d-small d-mid')}${B(210, 126, 142, 50, 'f-green', 'state', 'error or thank you')}${A('M210 151 H60 V68')}${T(128, 142, 'show it', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'refuse', viewBox: '0 0 360 170', title: 'A refusal without lost text',
        desc: 'The user sends an email, the action returns error and email, React empties the field, defaultValue fills it again.',
        svg: frames([
          ['The user sends asha@example.com.', `${B(8, 14, 200, 44, 'f-blue', 'asha@example.com', 'field')}${B(226, 14, 126, 44, 'f-yellow', 'action', 'running')}`],
          ['The action returns: error and email.', `${B(8, 14, 200, 44, 'f-blue', 'asha@example.com', 'field')}${B(226, 14, 126, 44, 'f-red', 'error + email', 'state')}`],
          ['React empties the form. Without help the text would be gone now.', `${B(8, 14, 200, 44, 'f-grey', '(empty)', 'field')}${B(226, 14, 126, 44, 'f-red', 'error + email', 'state')}`],
          ['defaultValue={state.email} puts it back. The user corrects only one letter.', `${B(8, 14, 200, 44, 'f-green', 'asha@example.com', 'field')}${A('M226 36 H212')}${B(226, 14, 126, 44, 'f-red', 'error + email', 'state')}${T(8, 96, 'All in one step. The user sees no gap.', 'd-text')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Which hook?',
        intro: 'What solves the problem?',
        markup: `<div class="demo-stage"><b class="hk-q"></b></div><div class="demo-controls"><button type="button" data-a="as">useActionState</button><button type="button" data-a="fs">useFormStatus</button><button type="button" data-a="op">useOptimistic</button><button type="button" class="hk-n">Next</button></div><p class="demo-readout hk-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s), N = { as: 'useActionState', fs: 'useFormStatus', op: 'useOptimistic' };
          const Q = [['Show "This name is taken" under the field', 'as', 'The returned value becomes the state.'], ['One button for all forms that shows "Sending…"', 'fs', 'It asks the form above itself.'], ['A chat message should appear at once, before the server answers', 'op', 'A guess until the answer comes.'], ['Count how often someone has tried', 'as', 'The previous state is the first argument.']]; let at = 0;
          function draw() { G.put($('.hk-q'), Q[at][0]); G.put($('.hk-r'), 'Case ' + (at + 1) + ' of ' + Q.length); }
          for (const b of root.querySelectorAll('[data-a]')) b.addEventListener('click', () => G.put($('.hk-r'), (b.dataset.a === Q[at][1] ? 'Right. ' : 'Better: ' + N[Q[at][1]] + '. ') + Q[at][2]));
          $('.hk-n').addEventListener('click', () => { at = (at + 1) % Q.length; draw(); }); draw();
        },
        read: 'Answer, form status or guess: that is the whole difference.'
      },
      {
        title: 'A like with a guess',
        intro: 'The server answers after one second. Let it fail once.',
        markup: `<div class="demo-controls"><button type="button" class="lk-b">♥ <span class="lk-n">10</span></button><label><input type="checkbox" class="lk-f"> The server refuses</label></div><div class="demo-stage"><p>On the server: <b class="lk-s">10</b></p></div><p class="demo-readout lk-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let real = 10, busy = false, t;
          $('.lk-b').addEventListener('click', () => { if (busy) return; busy = true; $('.lk-n').textContent = real + 1; G.put($('.lk-r'), 'The guess is shown at once. The server does not know it yet.'); t = setTimeout(() => { busy = false; if ($('.lk-f').checked) { $('.lk-n').textContent = real; G.put($('.lk-r'), 'Refused. The guess was taken back. This sentence you must write yourself.'); } else { real++; $('.lk-s').textContent = real; G.put($('.lk-r'), 'Confirmed. The guess has become the truth.'); } }, 1000); });
          G.put($('.lk-r'), 'Press the heart.');
          return () => clearTimeout(t);
        },
        read: 'Between click and answer the two numbers differ. That is the optimistic moment.'
      }
    ],
    prereqs: [['controlled-vs-uncontrolled', 'who keeps the text of a field'], ['html-forms', 'how a form works without React'], ['use-transition-deferred', 'what a transition is']],
    related: ['optimistic-add-to-cart-server-actions', 'use-transition-deferred', 'server-actions-route-handlers', 'refactor-form-usereducer', 'controlled-vs-uncontrolled'],
    staff: [
      'Collect refusals in a list, or allow only one submit at a time.',
      'Agree on one shape for the answers of all forms.',
      'Mark a guess as not confirmed, and do not guess where refusals are common.',
      'Move old forms when they are changed anyway, and test the second submit.'
    ],
    sources: [
      ['React Docs: the form component', 'https://react.dev/reference/react-dom/components/form'],
      ['React Docs: useActionState', 'https://react.dev/reference/react/useActionState'],
      ['React Docs: useFormStatus', 'https://react.dev/reference/react-dom/hooks/useFormStatus'],
      ['React Docs: useOptimistic', 'https://react.dev/reference/react/useOptimistic'],
      ['React Docs: requestFormReset', 'https://react.dev/reference/react-dom/requestFormReset'],
      ['MDN: the FormData constructor and its submitter', 'https://developer.mozilla.org/en-US/docs/Web/API/FormData/FormData'],
      ['MDN: the alert role', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/alert_role'],
      ['React Docs: useActionState', 'https://react.dev/reference/react/useActionState']
    ],
    portal: {
      good: ['`<form action={fn}>` calls your function with a FormData inside a transition and resets the fields afterwards, also after a returned error: return the typed values and use them as `defaultValue`.', '`useActionState` calls the action with (previous, formData) and queues submits; `useFormStatus` works only in a child of the form; `useOptimistic` shows a guess until the transition ends.'],
      code: { lang: 'jsx', tags: ['react', 'forms', 'useActionState'], src: "const [state, send] = useActionState(action, { email: '' });\n\n<form action={send}>\n  <input name=\"email\" defaultValue={state.email} />\n  <SubmitButton /> {/* calls useFormStatus */}\n</form>" }
    }
  });
})();
