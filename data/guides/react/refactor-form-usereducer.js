(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('refactor-form-usereducer', {
    schema: 3,
    id: 'refactor-form-usereducer',
    track: 'react',
    order: 15,
    level: 'Medium',
    title: 'Refactor a form with 9 useState calls into a useReducer',
    concepts: ['react', 'hooks', 'state', 'refactoring'],
    verified: '2026-12-29',
    goal: 'After this guide you can recognise when many `useState` calls get in each other\'s way, and turn them into one clear reducer.',
    ask: ['When is `useReducer` better than 9 separate `useState` calls?', 'How do you name actions: `SET_NAME` or `submit_started`?', 'Why is a reducer easier to test?', 'What advantage does `dispatch` have if you pass it on?'],
    plain: 'A form has nine states, and every handler must think of all of them. How do you tidy up?',
    start: {
      know: 'You can build a form with `useState`.',
      need: '`useReducer` is a second way of keeping state. The idea: the component only says **what happened**. One function in one place decides **what follows from it**.'
    },
    words: [
      ['Reducer', 'A function: old state and action in, new state out.'], ['Action', 'An object that says what happened: `{ type: \'submit_started\' }`.'], ['dispatch', 'The function with which you send an action.'], ['Status', 'One word for the phase: editing, sending, failed, done.'], ['Pure function', 'It only calculates. Same input, same output.'], ['Impossible state', 'A combination that must never exist, such as "sending" and "done".'], ['Derived value', 'Something that you calculate instead of storing it.']
    ],
    big: [
      { figure: 'loop' },
      { table: { title: 'When which one?', head: ['Situation', 'Take'], rows: [['a few values that have nothing to do with each other', '`useState`'], ['one event changes several values', '`useReducer`'], ['the next state depends on the current phase', '`useReducer`'], ['a form that is only sent', 'often no state at all: `FormData`']] } }
    ],
    lesson: [
      {
        title: 'What is the problem?',
        body: [
          { lines: { title: 'nine states', lang: 'jsx', rows: [
            ['const [name, setName] = useState(\'\');', 'The first of three fields.'],
            ['const [email, setEmail] = useState(\'\');', 'The second field.'],
            ['const [city, setCity] = useState(\'\');', 'The third.'],
            ['const [errors, setErrors] = useState({});', 'The messages for wrong fields.'],
            ['const [isSending, setIsSending] = useState(false);', 'Is the form being sent?'],
            ['const [isDone, setIsDone] = useState(false);', 'Has it been sent successfully?'],
            ['const [hasFailed, setHasFailed] = useState(false);', 'Has the sending failed?'],
            ['const [message, setMessage] = useState(\'\');', 'What the user should read.'],
            ['const [isValid, setIsValid] = useState(false);', 'Are all fields correct? This can be calculated from the others, so it should not be a state at all.']
          ] } },
          'The number is not the problem. The problem: **one** event must change **several** of them. Sending means: `isSending` on, `hasFailed` off, `errors` empty, `message` empty.',
          { word: ['Impossible state', 'If you forget one line, the page shows "Sending…" and "Failed" at the same time. With four yes/no values there are 16 combinations. Only four of them make sense.'] },
          { demo: 0 },
          { think: { q: 'Five independent switches on a settings page: a case for a reducer?', a: 'No. They have nothing to do with each other. `useState` remains simpler.' } }
        ]
      },
      {
        title: 'One status instead of many yes/no values',
        body: [
          { word: ['Status', 'A form is always in exactly **one** phase. So one word is enough: `\'editing\'`, `\'sending\'`, `\'failed\'` or `\'done\'`.'] },
          { stepper: 'phases' },
          'Now "sending and failed" can no longer be written down. The mistake is not repaired, it has become **impossible**.',
          { word: ['Derived value', 'And `isValid`? You can calculate it from the fields at any time. So do not store it. What is stored twice will one day not match.'] },
          { think: { q: 'How do you write "disable the button while sending" with a status?', a: '`<button disabled={status === \'sending\'}>`' } }
        ]
      },
      {
        title: 'The reducer',
        body: [
          { word: ['Reducer', 'All rules in one place. It gets the old state and an action, and returns the new state.'] },
          { word: ['Action', 'It has a `type`, and possibly data.'] },
          { play: { id: 'red', title: 'Try it: a reducer without React', wait: 100, js: "const start = { values: { name: '', email: '' }, status: 'editing', error: '' };\n\nfunction formReducer(state, action) {\n  switch (action.type) {\n    case 'field_changed':\n      return { ...state, values: { ...state.values, [action.name]: action.value } };\n    case 'submit_started':\n      return { ...state, status: 'sending', error: '' };\n    case 'submit_failed':\n      return { ...state, status: 'failed', error: action.error };\n    case 'submit_succeeded':\n      return { ...start, status: 'done' };\n    default:\n      throw new Error('Unknown action: ' + action.type);\n  }\n}\n\nconst actions = [\n  { type: 'field_changed', name: 'name', value: 'Asha' },\n  { type: 'submit_started' },\n  { type: 'submit_failed', error: 'no connection' },\n  { type: 'submit_started' }\n];\n\nlet state = start;\nfor (const action of actions) {\n  state = formReducer(state, action);\n  console.log(action.type, '->', state.status, state.error);\n}\nconsole.log('name is still', state.values.name);", task: 'Add the action `submit_succeeded` at the end. What happens to the name?' } },
          'You see: this is a normal function. You can test it without React, without clicking, just with a list of actions.',
          { think: { q: 'Why does `default` throw an error instead of returning `state`?', a: 'So that a typo in the `type` is noticed at once. Otherwise simply nothing would happen, and you would search for a long time.' } }
        ]
      },
      {
        title: 'Into the component',
        body: [
          { word: ['dispatch', '`useReducer` returns the state and `dispatch`. You send an action, React calls the reducer and renders again.'] },
          { lines: { title: 'From setters to events', lang: 'jsx', rows: [
            ['const [state, dispatch] = useReducer(formReducer, start);', 'One line instead of nine.'],
            ['dispatch({ type: \'field_changed\', name, value });', 'One handler for all fields.'],
            ['dispatch({ type: \'submit_started\' });', 'The reducer knows what belongs to it.']
          ] } },
          'Name actions after what **happened**, not after what should be set. Compare:',
          { code: { label: 'setters in disguise and real events', lang: 'jsx', src: "// only setters in disguise\ndispatch({ type: 'SET_SENDING', value: true });\ndispatch({ type: 'SET_ERROR', value: '' });\n\n// an event\ndispatch({ type: 'submit_started' });" } },
          'In the first version, the handler still has to know all the rules. Then you have gained nothing.',
          { think: { q: 'What do you read from `state` directly after `dispatch(…)`?', a: 'The old value. `state` belongs to this render. The new one comes with the next render, exactly as with `useState`.' } }
        ]
      },
      {
        title: 'How is useReducer built?',
        body: [
          'It looks like something new, but it is `useState` with one step in between. If you can build it, you will never confuse the order of the arguments again:',
          { play: { id: 'build', title: 'Try it: useReducer out of useState', wait: 50, task: 'Send `more` three times in one go. Why is the result right, although nothing renders in between?', js: "// a tiny useState, for one component\nlet stored, waiting = [];\nfunction useState(start) {\n  if (stored === undefined) stored = start;\n  const set = change => { waiting.push(change); };\n  return [stored, set];\n}\nfunction useReducer(reducer, start) {\n  const [state, setState] = useState(start);\n  const dispatch = action => setState(old => reducer(old, action));\n  return [state, dispatch];\n}\nfunction workOff() { for (const change of waiting) stored = change(stored); waiting = []; }\n\nconst counter = (n, action) => action.type === 'more' ? n + 1 : 0;\n\nlet [n, dispatch] = useReducer(counter, 0);\nconsole.log('first render:', n);\ndispatch({ type: 'more' });\ndispatch({ type: 'more' });\nworkOff();\n[n, dispatch] = useReducer(counter, 0);\nconsole.log('next render: ', n);" } },
          { lines: { title: 'The one decisive line', lang: 'js', rows: [
            ['const dispatch = action =>', '`dispatch` only takes the message.'],
            ['  setState(old =>', 'The updater function: React puts in the newest state.'],
            ['    reducer(old, action));', 'And your reducer calculates the next one from it.']
          ] } },
          'From this follows a quiet advantage. A reducer **always** gets the newest state, no matter how old the function is that calls `dispatch`. So a timer or a late answer cannot overwrite anything with an old value.',
          'And another thing becomes clear: `dispatch` gives nothing back and does not wait. It puts a message on a pile. React works off the pile at the next render.',
          { think: { q: 'Can you also build `useState` out of `useReducer`?', a: 'Yes: `useReducer((old, next) => typeof next === \'function\' ? next(old) : next, start)`. That is very close to what React does itself.' } }
        ]
      },
      {
        title: 'Two rules for the reducer',
        body: [
          { word: ['Pure function', 'It only calculates. No request, no timer, no `localStorage`. In StrictMode, React calls it twice, to uncover mistakes.'] },
          'So the request stays in the handler, and the reducer only learns the result:',
          { lines: { title: 'the request is in the handler', lang: 'jsx', rows: [
            ['async function handleSubmit(event) {', 'The handler does everything that reaches outside.'],
            ['  event.preventDefault();', 'Stop the browser from loading the page again.'],
            ['  dispatch({ type: \'submit_started\' });', 'Report that sending has begun. The reducer changes all the states that belong to it.'],
            ['  try {', 'Saving can fail.'],
            ['    await save(state.values);', 'The request. It must stand here and not in the reducer.'],
            ['    dispatch({ type: \'submit_succeeded\' });', 'Report success.'],
            ['  } catch (error) {', 'We get here if it did.'],
            ['    dispatch({ type: \'submit_failed\', error: error.message });', 'Report the failure, with its message.'],
            ['  }', ''],
            ['}', '']
          ] } },
          '**Second rule:** never change the old state. `state.values.name = …; return state;` returns the same object. React compares, sees no difference, and does not render.',
          { lines: { title: 'Copy every level on the way', lang: 'js', rows: [
            ['{ ...state,', 'A new outer object.'],
            ['  values: { ...state.values,', 'A new inner object.'],
            ['    [action.name]: action.value } }', 'And in it the one changed field.']
          ] } },
          { think: { q: 'What can you do if the copying gets too deep?', a: 'Make the state flatter. Or use Immer: `useImmerReducer` lets you write as if you were changing it, and makes the copy itself.' } }
        ]
      },
      {
        title: 'Protect the transitions',
        body: [
          'Because everything goes through one place, you can also forbid something. For example: an answer that arrives **after** the user has reset the form.',
          { code: { label: 'only from the right phase', lang: 'js', src: "case 'submit_failed':\n  if (state.status !== 'sending') return state;\n  return { ...state, status: 'failed', error: action.error };" } },
          '`return state` means: ignore it. React then does not render at all.',
          'And the advantage when passing it on: `dispatch` is the **same** function at every render. If you give it to a child with `memo`, or into a context, it does not cause a new render.',
          { demo: 1 },
          { think: { q: 'Does `useReducer` make the form faster?', a: 'Not by itself. It causes the same renders as `useState`. Only the stable `dispatch` helps children with `memo`. The real gain is order.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Start value with a function', body: [
        '`useReducer(reducer, product, createForm)`: the third argument is called only at the first render, with `product`. Practical if the start is expensive to calculate.'
      ] },
      { title: 'Types', body: [
        'In TypeScript you describe the actions as a union: `{ type: \'submit_started\' } | { type: \'submit_failed\'; error: string }`. Then the `switch` knows which data exists.'
      ] },
      { title: 'React 19 and forms', body: [
        'For a form that is only sent, look at `useActionState` and `FormData` first. The browser keeps the fields itself, and you need neither nine states nor a reducer.'
      ] },
      { title: 'And Redux?', body: [
        'The same pattern: actions, reducer, dispatch. But for the whole app. The state of one form belongs in its component.'
      ] }
    ],
    walk: [
      'The complete form:',
      { code: { label: 'formReducer.jsx', lang: 'jsx', src: "const start = { values: { name: '', email: '' }, status: 'editing', error: '' };\n\nfunction formReducer(state, action) {\n  switch (action.type) {\n    case 'field_changed':\n      return { ...state, status: 'editing', values: { ...state.values, [action.name]: action.value } };\n    case 'submit_started':\n      return { ...state, status: 'sending', error: '' };\n    case 'submit_failed':\n      if (state.status !== 'sending') return state;\n      return { ...state, status: 'failed', error: action.error };\n    case 'submit_succeeded':\n      return { ...start, status: 'done' };\n    default:\n      throw new Error('Unknown action: ' + action.type);\n  }\n}" } },
      { code: { label: 'ContactForm.jsx', lang: 'jsx', src: "function ContactForm({ save }) {\n  const [state, dispatch] = useReducer(formReducer, start);\n  const { values, status, error } = state;\n  const complete = values.name !== '' && values.email.includes('@');\n\n  const change = event =>\n    dispatch({ type: 'field_changed', name: event.target.name, value: event.target.value });\n\n  async function submit(event) {\n    event.preventDefault();\n    dispatch({ type: 'submit_started' });\n    try {\n      await save(values);\n      dispatch({ type: 'submit_succeeded' });\n    } catch (problem) {\n      dispatch({ type: 'submit_failed', error: problem.message });\n    }\n  }\n\n  return (\n    <form onSubmit={submit}>\n      <fieldset disabled={status === 'sending'}>\n        <label>Name <input name=\"name\" value={values.name} onChange={change} /></label>\n        <label>Email <input name=\"email\" type=\"email\" value={values.email} onChange={change} /></label>\n        <button disabled={!complete}>{status === 'sending' ? 'Sending…' : 'Send'}</button>\n      </fieldset>\n      {status === 'failed' && <p role=\"alert\">Not sent: {error}</p>}\n      {status === 'done' && <p role=\"status\">Thank you!</p>}\n    </form>\n  );\n}", notes: [
        '**`complete`** is calculated, not stored.',
        '**`change`** works for every field, because the field has a `name`.',
        '**`<fieldset disabled>`** locks all fields at once, so nobody sends twice.',
        '**After an error** the values are still there, and the next attempt clears the message by itself.'
      ] } }
    ],
    mistakes: [
      { wrong: 'From three `useState` calls on, you need a reducer.', right: 'The number does not matter. What matters is whether they depend on each other.' },
      { wrong: 'One action `SET_…` per value.', right: 'One action per **event**. Otherwise only the setters have moved.' },
      { wrong: '`state.values.name = x; return state;`', right: 'React sees the same object. Return a new one.' },
      { wrong: 'The request in the reducer.', right: 'A reducer only calculates. The request belongs in the handler.' },
      { wrong: 'Storing `isValid`.', right: 'Calculate it from the fields.' }
    ],
    say: [
      'I would not change the form because of the number nine, but because one event changes several values, and someone forgets a line.',
      'First I replace the boolean flags with one status, so that impossible combinations cannot be written down. Then I write a reducer whose actions describe events. The request stays in the handler.',
      'The reducer is a pure function. I test it with a list of actions, without rendering. And dispatch always stays the same function, which helps memoised children.'
    ],
    follow: [
      ['Does every key press render the whole form?', 'Yes, as with `useState` in the same component. With small forms this does not matter. For very large ones: uncontrolled fields or a form library.'],
      ['Where does the checking of the fields belong?', 'In a function of its own: `validate(values)`. The handler calls it and sends the errors with an action.'],
      ['Which tests do you write?', 'Fail and try again: is the old message gone? And an answer after a reset: is it ignored?'],
      ['`switch` or an object with functions?', 'A matter of taste. With `switch` and TypeScript, the check for forgotten cases is easy.']
    ],
    quiz: [
      ['What goes into a reducer, and what comes out?', 'Old state and action in, new state out.'],
      ['What is a good name for an action?', 'What happened, for example `submit_started`.'],
      ['Where does the request belong?', 'In the event handler.'],
      ['What happens if the reducer returns the same object?', 'React does not render.'],
      ['Why one status instead of four yes/no values?', 'Because then impossible combinations do not exist.'],
      ['Does `dispatch` change between renders?', 'No, it always stays the same.']
    ],
    takeaways: [
      'What changes together belongs together.',
      'One status replaces many yes/no values.',
      'Actions say what happened.',
      'The reducer is pure, the request is in the handler.',
      'Calculate what can be calculated.'
    ],
    figures: [
      {
        id: 'loop', viewBox: '0 0 360 190', title: 'One direction, one place for the rules',
        desc: 'The component dispatches an action to the reducer. The reducer returns a new state. The state renders the component.',
        caption: 'The component reports, the reducer decides.',
        svg: `${B(8, 60, 110, 56, 'f-blue', 'component', 'what you see')}${A('M118 78 H232')}${T(175, 70, 'dispatch(action)', 'd-small d-mid')}${B(236, 60, 116, 56, 'f-yellow', 'reducer', 'all the rules')}${A('M294 116 V136 H122')}${B(8, 134, 110, 46, 'f-green', 'new state')}${A('M63 134 V120')}${T(210, 158, 'returns', 'd-dim d-small d-mid')}${T(8, 30, 'what happened?', 'd-dim d-small d-text')}${T(294, 30, 'what follows from it?', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'phases', viewBox: '0 0 360 180', title: 'The four phases',
        desc: 'editing, submit started to sending, failed back to sending, succeeded to done.',
        svg: frames([
          ['At the beginning the user is editing.', `${B(8, 14, 110, 44, 'f-green', 'editing')}${A('M118 36 H232')}${B(236, 14, 110, 44, 'f-grey', 'sending')}${A('M260 58 V116')}${A('M300 116 V62')}${B(236, 120, 110, 44, 'f-grey', 'failed')}${A('M236 52 L122 124')}${B(8, 120, 110, 44, 'f-grey', 'done')}`],
          ['submit_started: the form is being sent. The message is emptied.', `${B(8, 14, 110, 44, 'f-grey', 'editing')}${A('M118 36 H232')}${B(236, 14, 110, 44, 'f-yellow', 'sending')}${A('M260 58 V116')}${A('M300 116 V62')}${B(236, 120, 110, 44, 'f-grey', 'failed')}${A('M236 52 L122 124')}${B(8, 120, 110, 44, 'f-grey', 'done')}`],
          ['submit_failed: an error. The fields keep their values.', `${B(8, 14, 110, 44, 'f-grey', 'editing')}${A('M118 36 H232')}${B(236, 14, 110, 44, 'f-grey', 'sending')}${A('M260 58 V116')}${A('M300 116 V62')}${B(236, 120, 110, 44, 'f-red', 'failed')}${A('M236 52 L122 124')}${B(8, 120, 110, 44, 'f-grey', 'done')}`],
          ['Send again: back to sending. This time submit_succeeded follows: done.', `${B(8, 14, 110, 44, 'f-grey', 'editing')}${A('M118 36 H232')}${B(236, 14, 110, 44, 'f-grey', 'sending')}${A('M260 58 V116')}${A('M300 116 V62')}${B(236, 120, 110, 44, 'f-grey', 'failed')}${A('M236 52 L122 124')}${B(8, 120, 110, 44, 'f-green', 'done')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Which combinations make sense?',
        intro: 'Switch the three yes/no values. How many combinations are nonsense?',
        markup: `<div class="demo-controls"><label><input type="checkbox" class="im-a"> isSending</label><label><input type="checkbox" class="im-b"> hasFailed</label><label><input type="checkbox" class="im-c"> isDone</label></div><p class="demo-readout im-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() { const a = $('.im-a').checked, b = $('.im-b').checked, c = $('.im-c').checked, n = a + b + c; G.put($('.im-r'), n === 0 ? 'Makes sense: the status would be "editing".' : n === 1 ? 'Makes sense: the status would be "' + (a ? 'sending' : b ? 'failed' : 'done') + '".' : 'Nonsense: ' + [a && 'sending', b && 'failed', c && 'done'].filter(Boolean).join(' and ') + ' at the same time. With one status you could not write this.'); }
          for (const c of ['.im-a', '.im-b', '.im-c']) $(c).addEventListener('change', draw); draw();
        },
        read: 'Three values give eight combinations. Four of them make sense, four do not.'
      },
      {
        title: 'Send actions',
        intro: 'You are the component. Send actions and watch the state.',
        markup: `<div class="demo-controls"><button type="button" data-t="field_changed">field_changed</button><button type="button" data-t="submit_started">submit_started</button><button type="button" data-t="submit_failed">submit_failed</button><button type="button" data-t="submit_succeeded">submit_succeeded</button></div><div class="demo-stage"><p class="sa-s" style="white-space:pre-wrap;font-family:ui-monospace,monospace"></p></div><p class="demo-readout sa-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let s = { name: '', status: 'editing', error: '' };
          const R = { field_changed: () => ({ ...s, status: 'editing', name: s.name ? s.name + '!' : 'Asha' }), submit_started: () => ({ ...s, status: 'sending', error: '' }), submit_failed: () => s.status !== 'sending' ? s : ({ ...s, status: 'failed', error: 'no connection' }), submit_succeeded: () => s.status !== 'sending' ? s : ({ name: '', status: 'done', error: '' }) };
          function draw(m) { G.put($('.sa-s'), JSON.stringify(s, null, 2)); G.put($('.sa-r'), m); }
          for (const b of root.querySelectorAll('[data-t]')) b.addEventListener('click', () => { const old = s; s = R[b.dataset.t](); draw(s === old ? 'Ignored: this does not fit the current phase.' : 'The reducer returned a new state.'); });
          draw('Try to send submit_failed at once.');
        },
        read: 'Produce an error, then send again. The message disappears by itself.'
      }
    ],
    prereqs: [['controlled-vs-uncontrolled', 'fields and state'], ['usestate-vs-useref', 'what a state change does'], ['what-causes-rerender', 'when React renders']],
    related: ['split-state-dispatch-context', 'controlled-vs-uncontrolled', 'react19-forms-actions', 'redux-flow', 'usestate-vs-useref'],
    staff: [
      'Let the reducer ignore actions that do not fit the current phase, such as a late answer after a reset.',
      'Prevent double bookings with a guard in the handler and a unique key that the server checks.',
      'Do the change in small steps: status first, then one object, then the reducer, with tests in between.',
      'Compare with `useActionState` and form libraries before you write a reducer for a simple or a very large form.'
    ],
    sources: [
      ['React Docs: Extracting State Logic into a Reducer', 'https://react.dev/learn/extracting-state-logic-into-a-reducer'],
      ['React Docs: useReducer', 'https://react.dev/reference/react/useReducer'],
      ['React Docs: useActionState', 'https://react.dev/reference/react/useActionState'],
      ['React Docs: Choosing the State Structure', 'https://react.dev/learn/choosing-the-state-structure']
    ],
    portal: {
      good: ['Use one object with a `status` and event actions such as `submit_started`, because one event changes several values.', 'Keep the reducer pure and outside the component, test it with lists of actions, and pass the stable `dispatch` down.'],
      code: { lang: 'jsx', tags: ['react', 'hooks', 'state'], src: "const [state, dispatch] = useReducer(formReducer, start);\ndispatch({ type: 'submit_started' }); // sets the status, clears the error" }
    }
  });
})();
