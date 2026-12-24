(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the action on the left, the state object in the middle, the page on the right.
  const fr = (action, extra, rows, hot, page, k) => `${T(110, 24, 'action', 'd-dim d-mid')}${T(365, 24, 'state', 'd-dim d-mid')}${T(620, 24, 'the page', 'd-dim d-mid')}${B(12, 36, 196, 116, action === 'none' ? 'f-grey' : 'f-purple', [action, action === 'none' ? 'd-dim' : 'd-mono d-bold'], ...(extra ? [[extra, S]] : []))}${A('M208 94 H234')}${B(240, 36, 250, 116, 'f-blue')}${rows.map((r, i) => T(254, 62 + i * 26, r, 'd-mono' + (hot.includes(i) ? ' d-warn' : ''))).join('')}${A('M490 94 H526')}${B(532, 36, 176, 116, k, ...page)}`;

  registerGuide('refactor-form-usereducer', {
    schema: 2,
    id: 'refactor-form-usereducer', track: 'react', order: 15, level: 'Medium',
    title: 'Refactor a form with 9 useState calls into a useReducer',
    concepts: ['react', 'hooks', 'state', 'refactoring'],
    verified: '2026-12-24',
    goal: 'A ferry company has a booking form with nine `useState` calls. Now and then a traveller sees "Booking failed" and the spinner at the same time, and one customer has booked the same car twice. By the end of this guide you will know why nine separate states drift apart, how to describe the form as a list of events, how to write and test a reducer, why it must never change the old state, and when nine `useState` calls would have been perfectly fine.',
    question: ['Refactor a form with 9 useState calls into a useReducer.'],
    ask: [
      'When is `useReducer` clearly better than 9 separate `useState` calls?',
      'How do you design actions in `useReducer`: setter-style (`SET_NAME`) vs event-style (`FIELD_CHANGED` / `SUBMIT_START`)?',
      'Why is a reducer easier to unit test than 9 `useState` setters inside a component?',
      'What bonus performance benefit does `dispatch` have when passed to child fields or Context?'
    ],
    plain: 'A form remembers nine things in nine separate drawers, and every button has to open the right ones. Can you put it all into one folder, with one clerk who knows what happens to it after each event?',
    expects: [
      'That your reason is **states that change together**, and not simply the number nine.',
      'That your actions describe **what happened**, not which value to set.',
      'That the reducer is **pure**: no request, no clock, no change to the old state.',
      'That you replace several yes/no flags with **one status**.',
      'That you know when to **leave** `useState` alone.'
    ],
    words: [
      ['Reducer', 'A function that receives the current state and an action, and returns the next state.'],
      ['Action', 'A small object that says what happened, such as `{ type: "submit_started" }`.'],
      ['Dispatch', 'To hand an action to React. `dispatch(action)` makes React call your reducer.'],
      ['Transition', 'The step from one state to the next because of one action.'],
      ['Status', 'One word for the phase the form is in: `editing`, `submitting`, `failed` or `booked`.'],
      ['Flag', 'A yes/no value, such as `isSubmitting`.'],
      ['Impossible state', 'A combination of values that has no meaning, such as "still sending" and "already booked" together.'],
      ['Pure function', 'A function that only calculates. The same input always gives the same output, and nothing else is changed.'],
      ['Mutate', 'To change an existing object instead of making a new one.'],
      ['Spread', 'The syntax `{ ...state, status: "failed" }`: copy all fields, and then replace one.'],
      ['Initialiser', 'A function that builds the first state. It is the third argument of `useReducer`.'],
      ['StrictMode', 'A development tool of React. It calls a reducer twice, so that impure ones are noticed.'],
      ['Derived value', 'Something you work out from the state while rendering, such as `canSubmit`.'],
      ['Discriminated union', 'A TypeScript type with several shapes, told apart by one field such as `status`.']
    ],
    prereqs: [['controlled-vs-uncontrolled', 'how a field is tied to state'], ['usestate-vs-useref', 'what a state change does'], ['what-causes-rerender', 'when React skips a render']],
    analogy: {
      title: 'the nine sticky notes and the booking clerk',
      paras: [
        'At the harbour office, a booking used to live on nine sticky notes on a glass wall: name, car, "is being sent", "has failed", and so on. Whoever did something changed the notes they thought of. One day a clerk put up "failed" and forgot to take down "is being sent". Everybody who walked past read something different, and nobody could say who was right.',
        'Now there is one folder per booking and one person at the desk. You do not change the folder yourself. You report **what happened**: "The traveller pressed Book." "The server said no." The person at the desk knows for each event which lines of the folder have to change, writes a new sheet, and puts it on top. That person is the reducer. The report is the action. And there is only one place to look when something is wrong.'
      ]
    },
    figures: [
      {
        id: 'flags', viewBox: '0 0 720 292', title: 'Three flags allow eight combinations',
        desc: 'Left: a grid of eight combinations of the three flags isSubmitting, hasFailed and isBooked. Four are green or grey and make sense: none set, submitting, failed, booked. The other four, with two or three flags set, are red and have no meaning. Right: one status with exactly four values, editing, submitting, failed and booked, all green.',
        caption: 'Every extra flag **doubles** the number of combinations. One status has only the values that you wrote down.',
        svg: `${T(180, 24, 'three flags: 8 combinations', 'd-title d-mid')}${T(560, 24, 'one status: 4 values', 'd-title d-mid')}${L('M390 10 V280')}
          ${[['none', 1], ['submitting', 1], ['failed', 1], ['booked', 1], ['submitting + failed', 0], ['submitting + booked', 0], ['failed + booked', 0], ['all three', 0]].map(([n, ok], i) => B(12 + (i > 3 ? 184 : 0), 42 + (i % 4) * 58, 172, 46, ok ? 'f-green' : 'f-red', [n, ok ? 'd-text' : 'd-bad'])).join('')}
          ${['editing', 'submitting', 'failed', 'booked'].map((n, i) => B(450, 42 + i * 58, 220, 46, 'f-green', [n, M])).join('')}`
      },
      {
        id: 'machine', viewBox: '0 0 720 262', title: 'The phases of a booking',
        desc: 'Four boxes. Editing leads to submitting by the action submit_started. Submitting leads to booked by submit_succeeded, in green, or to failed by submit_failed, in red. Failed leads back to submitting by submit_started, and to editing by field_changed.',
        caption: 'Draw the phases first. **Each arrow is an action**, and an arrow you did not draw must not happen.',
        svg: `${B(12, 40, 150, 60, 'f-blue', ['editing', 'd-mono d-bold'])}${A('M162 70 H304')}${T(233, 58, 'submit_started', 'd-mono d-small d-mid')}${B(310, 40, 150, 60, 'f-yellow', ['submitting', 'd-mono d-bold'])}${A('M460 70 H552', '-good')}${T(506, 32, 'submit_succeeded', 'd-mono d-small d-mid')}${B(558, 40, 150, 60, 'f-green', ['booked', 'd-mono d-bold'])}
          ${A('M360 100 V182', '-bad')}${T(350, 146, 'submit_failed', 'd-mono d-small d-end')}${B(310, 188, 150, 60, 'f-red', ['failed', 'd-mono d-bold'])}${A('M410 188 V106')}${T(420, 146, 'submit_started', 'd-mono d-small')}${A('M310 218 H87 V106')}${T(200, 240, 'field_changed', 'd-mono d-small d-mid')}`
      },
      {
        id: 'who', viewBox: '0 0 720 286', title: 'Where the knowledge lives',
        desc: 'Left, with setters: three event handlers have arrows to five separate states. The arrow from server says no to isSubmitting is dashed, because it was forgotten. Right, with a reducer: the three handlers each send one action to the reducer, and the reducer alone writes the state.',
        caption: 'With setters each handler must know **all** the states. With a reducer it only reports what happened.',
        svg: `${T(175, 24, 'nine setters', 'd-title d-mid')}${T(545, 24, 'one reducer', 'd-title d-mid')}${L('M362 10 V274')}
          ${['change', 'submit', 'server says no'].map((n, i) => B(12, 48 + i * 74, 126, 48, 'f-blue', [n, 'd-text'])).join('')}${['values', 'errors', 'isSubmitting', 'hasFailed', 'isBooked'].map((n, i) => B(226, 40 + i * 44, 120, 34, 'f-yellow', [n, 'd-mono d-small'])).join('')}
          ${A('M138 66 L220 57')}${A('M138 78 L220 100')}${A('M138 138 L220 106')}${A('M138 146 L220 145')}${A('M138 216 L220 192')}${L('M138 226 L220 156', ' d-dash')}${T(12, 276, 'dashed: isSubmitting was forgotten', 'd-bad d-small')}
          ${['change', 'submit', 'server says no'].map((n, i) => B(378, 48 + i * 74, 112, 48, 'f-blue', [n, 'd-text d-small'])).join('')}${A('M490 72 L520 118')}${A('M490 146 H518')}${A('M490 220 L520 174')}${B(524, 110, 86, 72, 'f-purple', ['reducer', 'd-bold'])}${A('M610 146 H630', '-good')}${B(636, 74, 72, 144, 'f-green', ['one', 'd-text'], ['state', 'd-text'])}`
      },
      {
        id: 'copy', viewBox: '0 0 720 280', title: 'A new object, or a silent page',
        desc: 'Two rows. In the top row the reducer changes the email inside the old state and returns the same object. Object.is says true, React skips the render, and the page still shows the old text, in red. In the bottom row the reducer copies the state and the values, returns a new object, Object.is says false, and the page is drawn again, in green.',
        caption: 'React compares the **object**, not its contents. A changed old object looks unchanged.',
        svg: `${T(12, 26, 'state.values.email = "a@b.example"; return state;', M)}${B(12, 40, 156, 62, 'f-red', ['the old object', 'd-text'], ['changed inside', S])}${A('M168 71 H202')}${B(208, 40, 150, 62, 'f-grey', ['Object.is', M], ['true', 'd-mono d-bad'])}${A('M358 71 H392', '-bad')}${B(398, 40, 140, 62, 'f-grey', 'no render')}${A('M538 71 H562', '-bad')}${B(568, 40, 140, 62, 'f-red', 'old text stays')}
          ${L('M12 128 H708')}
          ${T(12, 158, 'return { ...state, values: { ...state.values, email } };', M)}${B(12, 172, 156, 62, 'f-green', ['a new object', 'd-text'], ['and new values', S])}${A('M168 203 H202')}${B(208, 172, 150, 62, 'f-grey', ['Object.is', M], ['false', 'd-mono d-good'])}${A('M358 203 H392', '-good')}${B(398, 172, 140, 62, 'f-grey', 'render')}${A('M538 203 H562', '-good')}${B(568, 172, 140, 62, 'f-green', 'new text')}${T(12, 264, 'every level on the way to the change is copied, the rest is reused', S)}`
      },
      {
        id: 'choose', viewBox: '0 0 720 262', title: 'One value, several, or a whole process?',
        desc: 'Three rows. One or two independent values lead to useState. Several values that change in the same event lead to useReducer. A form that only sends its fields to the server leads to an uncontrolled form with FormData and useActionState.',
        caption: 'Count the **connections** between the values, not the values.',
        svg: `${[['a menu is open, a search text', 'nothing depends on the others', 'useState', 'the default', 'f-green'], ['one event changes several values', 'submit clears errors and sets status', 'useReducer', 'one place for the rules', 'f-purple'], ['fields are only read on submit', 'no reaction while typing', 'FormData + useActionState', 'React 19, little state', 'f-blue']].map(([a, b, c, d, k], i) => `${B(12, 12 + i * 82, 312, 66, 'f-grey', a, [b, S])}${A(`M324 ${45 + i * 82} H424`)}${B(430, 12 + i * 82, 278, 66, k, [c, 'd-mono d-bold'], [d, S])}`).join('')}`
      }
    ],
    steppers: [{
      id: 'run', viewBox: '0 0 720 164', title: 'One booking, seven reports',
      desc: 'Eight frames showing the action, the state object and the page. The traveller types a wrong email, presses Book, corrects the email, presses Book again, the server refuses, the traveller presses Book once more, and the booking succeeds. In each frame the changed lines of the state are highlighted.',
      svg: `<g class="step-frame" data-caption="Step 1: the form is empty. The state is one object with the values, the errors, the status and the message from the server.">${fr('none', '', ['email: ""', 'errors: {}', 'status: "editing"', 'message: null'], [], ['an empty form', ['[ Book ]', M]], 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 2: the traveller types asha@ and stops. Each letter sends one field_changed action. The reducer replaces the value and removes the error of this field.">${fr('field_changed', 'email, asha@', ['email: "asha@"', 'errors: {}', 'status: "editing"', 'message: null'], [0], [['asha@', M], ['[ Book ]', M]], 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 3: the traveller presses Book. The handler checks the values and finds a mistake. It reports that the check failed and hands over the errors. The status stays editing.">${fr('check_failed', 'errors for email', ['email: "asha@"', 'errors: { email }', 'status: "editing"', 'message: null'], [1], [['asha@', M], ['not a full address', 'd-bad d-small']], 'f-red')}</g>
        <g class="step-frame" data-caption="Step 4: the traveller completes the address. The same action as before now changes two lines at once: the value and the errors. Nobody can forget the second one.">${fr('field_changed', 'email, asha@post…', ['email: "asha@post…"', 'errors: {}', 'status: "editing"', 'message: null'], [0, 1], [['asha@post…', M], ['[ Book ]', M]], 'f-grey')}</g>
        <g class="step-frame" data-caption="Step 5: Book again, and this time the check is passed. The status becomes submitting. The button is disabled because of the status, not because of a separate flag.">${fr('submit_started', '', ['email: "asha@post…"', 'errors: {}', 'status: "submitting"', 'message: null'], [2], ['sending…', ['Book is disabled', S]], 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 6: the ferry is full, and the server refuses. One action sets the status and the message together. The spinner cannot remain, because there is no flag for it.">${fr('submit_failed', 'the 9:15 is full', ['email: "asha@post…"', 'errors: {}', 'status: "failed"', 'message: "9:15 is full"'], [2, 3], [['The 9:15 is full', 'd-bad'], ['[ Book ]', M]], 'f-red')}</g>
        <g class="step-frame" data-caption="Step 7: the traveller tries again. submit_started also clears the old message. With separate setters, this is the line that is most often forgotten.">${fr('submit_started', '', ['email: "asha@post…"', 'errors: {}', 'status: "submitting"', 'message: null'], [2, 3], ['sending…', ['Book is disabled', S]], 'f-yellow')}</g>
        <g class="step-frame" data-caption="Step 8: a place has become free, and the booking succeeds. If you write these actions down, you can replay the whole story in a test, without a browser and without a server.">${fr('submit_succeeded', '', ['email: "asha@post…"', 'errors: {}', 'status: "booked"', 'message: null'], [2], [['Booked', 'd-bold d-good'], ['see you at 9:15', S]], 'f-green')}</g>`
    }],
    bigPicture: [
      'Each `useState` is a separate drawer, and that is good as long as the contents have nothing to do with each other. In a form they do. Pressing Book concerns the errors, the spinner, the message from last time and the button. With nine drawers, every handler must open the right four and must not forget one.',
      { figure: 'who' },
      'A reducer turns this around. The component says what **happened**, and one function decides what this **means** for the state. The rules of the form are then in one place, in plain JavaScript, and can be read from top to bottom.'
    ],
    stepsIntro: ['The form is on `ferry.example`: name, email, number of passengers, car registration and a note. Four more states follow it around: `errors`, `isSubmitting`, `submitError` and `isBooked`. That makes nine.'],
    steps: [
      {
        title: 'find the states that change together',
        body: [
          'Do not count the `useState` calls. Look at the handlers. In the old code, the submit handler calls `setErrors({})`, `setSubmitError(null)` and `setIsSubmitting(true)`. After the answer come `setIsSubmitting(false)` and either `setIsBooked(true)` or `setSubmitError(…)`.',
          'Setters that always appear in a group are a sign of **one** state that has been cut into pieces. And the bug from the introduction is easy to find now: the path for "the server says no" sets the error and forgets `setIsSubmitting(false)`.',
          { figure: 'flags' },
          'It is not about careless people. Three flags allow eight combinations, and only four make sense. Nothing in the code tells you which four.'
        ]
      },
      {
        title: 'replace the flags with one status',
        body: [
          'Before you write a reducer, draw the phases of the form on paper. A booking is being edited, it is being sent, it has failed, or it is booked. There is nothing in between.',
          { figure: 'machine' },
          'Now `status` replaces three flags. Everything that used to ask `isSubmitting` asks `status === "submitting"`. This step alone removes the bug, and it would be worth doing even if you kept `useState`.',
          'Look for missing arrows too. There is none from `submitting` back to `submitting`. So a second press on Book while the first is still being sent must do nothing. The drawing has answered the question about the car that was booked twice, at least on the side of the browser.'
        ]
      },
      {
        title: 'name the actions after events',
        body: [
          'The quick way is to turn each setter into an action: `set_email`, `set_errors`, `set_submitting`. Then you have nine actions instead of nine setters, the handler still sends four of them, and nothing is gained.',
          'Describe what **happened** instead: `field_changed`, `check_failed`, `submit_started`, `submit_failed`, `submit_succeeded`, `form_reset`. One event is one action, and the reducer works out which fields it touches.',
          { table: { title: 'Setters or events', head: ['', 'Setter style', 'Event style'], rows: [['Pressing Book', 'three or four actions', 'one: `submit_started`'], ['Who knows the rules', 'every handler', 'the reducer'], ['The log reads like', '"errors set, flag set"', '"traveller pressed Book"'], ['A new rule, such as "clear the message"', 'change every handler', 'change one case']] } },
          'A good test is to read the names aloud to somebody who does not program. "The submit failed" makes sense to them. "Set is submitting to false" does not.'
        ]
      },
      {
        title: 'write the reducer as a list of answers',
        body: [
          'The reducer is an ordinary function `(state, action) => nextState`, usually with a `switch`. Write it outside the component. It needs nothing from there, and outside it cannot use props by accident.',
          { stepper: 'run' },
          'Each case answers one question: "What does the form look like after this?" Copy the state with `...state`, and replace what changes. If a line is nested, such as one field in `values`, copy that level as well.',
          'Let the `default` case throw an error. A typing mistake in an action name would otherwise be silent, and you would look for the fault in the wrong place.'
        ]
      },
      {
        title: 'never change the old state',
        body: [
          'It is tempting to write `state.values.email = action.value; return state;`. It is shorter, and it does not work.',
          { figure: 'copy' },
          'React compares what you return with what it had. The same object means "nothing happened", so it does not draw the page. The text in the field jumps back, and the state contains a value that nobody sees.',
          'A half copy is worse, because it **seems** to work: `const next = { ...state }; next.log.push("x"); return next;`. The outer object is new, so the page is drawn. But the list is still the old one. In development StrictMode calls your reducer twice, and you see the entry twice. That is a warning, not a fault of React.',
          'If the copying becomes deep and ugly, first ask whether the state can be flatter. Otherwise Immer helps: you write as if you were changing the object, and it makes the copies.'
        ]
      },
      {
        title: 'keep requests out of the reducer',
        body: [
          'A reducer must be **pure**: no `fetch`, no `Date.now()`, no `localStorage`. React may call it twice, or call it again later, and expects the same result.',
          'So the request stays in the event handler: dispatch `submit_started`, wait for the server, and then dispatch `submit_succeeded` or `submit_failed`. The reducer never waits. It learns afterwards what happened.',
          'If you need the time or a new id, create it in the handler and put it in the action: `dispatch({ type: "submit_started", at: Date.now() })`. The action then contains everything the reducer needs, and a test can choose the time.',
          'Remember that `dispatch` does not change the variable `state` in the running handler. As with `useState`, you see the new state in the **next** render. If you need the next values at once, calculate them before you dispatch.'
        ]
      },
      {
        title: 'leave out what can be worked out',
        body: [
          'Old forms often have states such as `isValid`, `canSubmit` or `errorCount`. None of them belongs in the reducer. `const canSubmit = state.status !== "submitting"` is one line in the component and can never be out of date.',
          'The same goes for the total price. Store the number of passengers and work out the price. If you store both, one day somebody changes one and forgets the other, and you are back at the sticky notes.',
          { figure: 'choose' },
          'And be honest about the last row of the picture. If the form does nothing while the traveller types, you may not need this state at all. An uncontrolled form with `FormData` is even shorter.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'Refactoring in small, safe steps' },
      { ordered: ['Write a test for the visible behaviour: fill in, send, fail, send again, succeed.', 'Replace the flags with one `status`, still with `useState`. Run the test.', 'Move all states into one object and write the reducer with event actions.', 'Replace the setters handler by handler. Delete each `useState` when nobody uses it any more.', 'Remove everything that can be worked out.', 'Add tests for the reducer alone, above all for actions at the wrong moment.'] }
    ],
    staffIntro: 'A staff-level answer adds four points: guard the transitions, protect the booking on the server too, use the stable dispatch, and choose the right size of tool.',
    staffPoints: [
      { title: 'Let the reducer refuse', body: [
        'A reducer sees the current state **and** the action, so it can ignore actions that make no sense. If `submit_started` arrives while the status is already `submitting`, return the state as it is. If `submit_failed` arrives after the user pressed Reset, ignore it too.',
        { callout: { kind: 'staff', paras: ['That is a small state machine without a library. For a form with four phases a `switch` with guards is enough. If the drawing gets fifteen boxes, with timers and parallel parts, a library such as XState pays for itself, because it can draw and check the picture.'] } }
      ] },
      { title: 'The reducer cannot stop a double booking', body: [
        'Ignoring the second `submit_started` keeps the **state** right, but the handler might still send two requests. Two quick clicks can both run before React has drawn the disabled button. So check in the handler with a ref, or start the request only where you know that nothing is under way.',
        'And the browser can only do half the job. The connection may break after the server has saved the booking, and the traveller presses Book again. Send a unique key with each booking, so that the server recognises the repetition. In an interview, this sentence shows that you see the whole system.'
      ] },
      { title: 'dispatch never changes', body: [
        '`dispatch` is the same function for the whole life of the component. If you pass it to a field wrapped in `memo`, it is never the reason for a new render. With nine inline callbacks, each one is new every time.',
        { callout: { kind: 'staff', paras: ['Do not oversell it. The setters of `useState` are stable as well. The gain is that children need **one** stable function instead of many callbacks, and that you can put it into a context of its own. The guide on split contexts builds on this.'] } }
      ] },
      { title: 'Know the tools around it', body: [
        'For a large form with fifty fields, a form library such as React Hook Form saves renders and brings validation. For a form that is simply sent to the server, React 19 has `useActionState`: it takes a reducer-like function that **may** be async, and returns the state, a dispatcher and a pending flag.',
        'A hand-written reducer is at its best in between: a form with real rules, phases and dependencies, where you want to see and test each transition. Say which case you are in before you choose.'
      ] }
    ],
    walks: [
      { label: 'BookingForm.old.jsx: nine drawers', lang: 'jsx',
        code: `// BookingForm.old.jsx: can you find the missing line?
const [name, setName] = useState('');
const [email, setEmail] = useState('');
const [passengers, setPassengers] = useState(1);
const [car, setCar] = useState('');
const [note, setNote] = useState('');
const [errors, setErrors] = useState({});
const [isSubmitting, setIsSubmitting] = useState(false);
const [submitError, setSubmitError] = useState(null);
const [isBooked, setIsBooked] = useState(false);

async function handleSubmit(e) {
  e.preventDefault();
  setErrors({});
  setIsSubmitting(true);
  try {
    await api.book({ name, email, passengers, car, note });
    setIsSubmitting(false);
    setIsBooked(true);
  } catch (err) {
    setSubmitError(err.message);
  }
}`,
        notes: [
          'After an error `isSubmitting` stays `true`. The message and the spinner appear together, and the button can never be pressed again.',
          'There is a second gap: a new attempt does not clear `submitError`. While the second request is running, the page still says that the first one failed.',
          'Both could be repaired with two more lines. But the next handler, for Reset or for a second button, starts from the beginning. The **structure** invites the mistake.'
        ] },
      { label: 'booking-reducer.js: all the rules in one place', lang: 'js',
        code: `// booking-reducer.js: no React in here, only a function
export function createBooking(defaults) {
  return {
    values: { name: '', email: '', passengers: 1, car: '', note: '', ...defaults },
    errors: {},
    status: 'editing', // editing | submitting | failed | booked
    message: null
  };
}

export function bookingReducer(state, action) {
  switch (action.type) {
    case 'field_changed': {
      const { [action.field]: _gone, ...errors } = state.errors;
      return {
        ...state,
        values: { ...state.values, [action.field]: action.value },
        errors,
        status: state.status === 'failed' ? 'editing' : state.status,
        message: null
      };
    }
    case 'check_failed':
      return { ...state, errors: action.errors };
    case 'submit_started':
      return { ...state, errors: {}, status: 'submitting', message: null };
    case 'submit_failed':
      if (state.status !== 'submitting') return state;
      return { ...state, status: 'failed', message: action.message };
    case 'submit_succeeded':
      if (state.status !== 'submitting') return state;
      return { ...state, status: 'booked' };
    case 'form_reset':
      return createBooking(action.defaults);
    default:
      throw new Error('Unknown action: ' + action.type);
  }
}`,
        notes: [
          'One `field_changed` serves all five fields. The name of the field is in the action, and `[action.field]` picks the right place.',
          'The line with `_gone` takes one key out of the errors without changing the old object. All the others stay.',
          'The two guards make late answers harmless. If the traveller has pressed Reset in the meantime, `submit_failed` finds the status `editing` and changes nothing.',
          'Returning `state` itself is right here. It tells React that nothing has happened, and no render is needed.',
          '`createBooking` is used twice: for the first state and for Reset. So "empty" can never mean two different things.'
        ] },
      { label: 'BookingForm.jsx: the component reports', lang: 'jsx',
        code: `// BookingForm.jsx: handlers say what happened
export function BookingForm({ defaults }) {
  const [state, dispatch] = useReducer(bookingReducer, defaults, createBooking);
  const { values, errors, status, message } = state;
  const sending = useRef(false);

  const change = e =>
    dispatch({ type: 'field_changed', field: e.target.name, value: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (sending.current) return;
    const found = checkBooking(values);
    if (Object.keys(found).length) return dispatch({ type: 'check_failed', errors: found });

    sending.current = true;
    dispatch({ type: 'submit_started' });
    try {
      await api.book(values);
      dispatch({ type: 'submit_succeeded' });
    } catch (err) {
      dispatch({ type: 'submit_failed', message: err.message });
    } finally {
      sending.current = false;
    }
  }

  if (status === 'booked') return <p role="status">Booked. See you on board!</p>;
  return (
    <form onSubmit={submit} noValidate>
      <Field name="name" label="Name" value={values.name} error={errors.name} onChange={change} />
      <Field name="email" label="Email" value={values.email} error={errors.email} onChange={change} />
      {/* passengers, car and note in the same way */}
      {message && <p role="alert">{message}</p>}
      <button disabled={status === 'submitting'}>{status === 'submitting' ? 'Sending…' : 'Book'}</button>
    </form>
  );
}`,
        notes: [
          'The third argument of `useReducer` is the initialiser. React calls `createBooking(defaults)` when it creates the state. If you wrote `useReducer(bookingReducer, createBooking(defaults))`, the object would be built on every render and thrown away.',
          'There is one `change` for all fields. It reads `name` from the element, so the names must match the keys in `values`.',
          'The ref `sending` stops a second click that comes before React has disabled the button. It is not something the page shows, so it does not belong in the state.',
          'Each branch ends with exactly one action. You can read the handler like a report.'
        ] },
      { label: 'booking-reducer.test.js: a story without a browser', lang: 'js',
        code: `// booking-reducer.test.js: plain functions, plain tests
const after = (...actions) => actions.reduce(bookingReducer, createBooking());
const start = { type: 'submit_started' };
const fail = { type: 'submit_failed', message: '9:15 is full' };

test('a failed booking stops the spinner and shows the message', () => {
  expect(after(start, fail)).toMatchObject({ status: 'failed', message: '9:15 is full' });
});

test('a second attempt clears the old message', () => {
  expect(after(start, fail, start)).toMatchObject({ status: 'submitting', message: null });
});

test('an answer that comes after a reset changes nothing', () => {
  expect(after(start, { type: 'form_reset' }, fail).status).toBe('editing');
});

test('the old state is left alone', () => {
  const before = Object.freeze(createBooking());
  Object.freeze(before.values);
  bookingReducer(before, { type: 'field_changed', field: 'name', value: 'Asha' });
  expect(before.values.name).toBe('');
});`,
        notes: [
          '`after` uses the `reduce` method of arrays, which is where the name reducer comes from. A list of actions goes in, and the final state comes out.',
          'No rendering, no waiting and no fake server. The tests run in milliseconds, and each one reads like an event at the harbour.',
          'In a module, changing a frozen object throws an error. So the last test catches a reducer that writes into the old state.',
          'Keep one or two tests with the real component. They show that the fields are connected to the right names, which these tests cannot know.'
        ] }
    ],
    demos: [
      {
        title: 'Two forms, one traveller',
        intro: 'Both forms receive the same events. The left one uses separate states with the two forgotten lines from the old code. The right one uses the reducer from this guide.',
        markup: `<div class="demo-controls"><button type="button" class="rf-type">Type in a field</button><button type="button" class="rf-book">Press Book</button><button type="button" class="rf-no">Server: "9:15 is full"</button><button type="button" class="rf-yes">Server: booked</button><button type="button" class="rf-reset">Reset both</button></div>
          <div class="demo-stage"><table><thead><tr><th scope="col"></th><th scope="col">Separate states</th><th scope="col">Reducer</th></tr></thead><tbody class="rf-rows"></tbody></table></div><p class="demo-readout rf-read" aria-live="polite"></p>`,
        css: '.rf-rows td.is-odd{color:var(--bad);font-weight:600}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          let old, now, letters;
          const reducer = (s, a) => {
            if (a === 'type') return { status: s.status === 'failed' ? 'editing' : s.status, message: null };
            if (a === 'book') return s.status === 'submitting' || s.status === 'booked' ? s : { status: 'submitting', message: null };
            if (s.status !== 'submitting') return s;
            return a === 'no' ? { status: 'failed', message: '9:15 is full' } : { status: 'booked', message: null };
          };
          function setters(a) {
            if (a === 'book' && !old.isSubmitting && !old.isBooked) old.isSubmitting = true;
            if (a === 'no') old.submitError = '9:15 is full'; // forgets isSubmitting
            if (a === 'yes') { old.isSubmitting = false; old.isBooked = true; } // submitError was never cleared
          }
          function draw() {
            const odd = [old.isSubmitting, !!old.submitError, old.isBooked].filter(Boolean).length > 1;
            const row = (name, a, b, bad) => G.el('tr', {}, G.el('th', { scope: 'row' }, name), G.el('td', { class: bad ? 'is-odd' : null }, a), G.el('td', {}, b));
            const page = (busy, msg, done) => [busy ? 'spinner' : null, msg ? 'message "' + msg + '"' : null, done ? '"Booked"' : null].filter(Boolean).join(' and ') || 'the form';
            G.put($('.rf-rows'), row('State', 'isSubmitting: ' + old.isSubmitting + ', submitError: ' + (old.submitError || 'null') + ', isBooked: ' + old.isBooked, 'status: ' + now.status + ', message: ' + (now.message || 'null'), odd),
              row('The page shows', page(old.isSubmitting, old.submitError, old.isBooked), page(now.status === 'submitting', now.message, now.status === 'booked'), odd),
              row('Can Book be pressed?', old.isSubmitting || old.isBooked ? 'no' : 'yes', now.status === 'submitting' || now.status === 'booked' ? 'no' : 'yes', odd && old.isSubmitting));
            G.put($('.rf-read'), odd ? 'The left form is in an impossible state. The right one is ' + now.status + '.' : 'Both forms make sense.');
          }
          const send = a => { setters(a); now = reducer(now, a); const waiting = now.status === 'submitting'; $('.rf-no').disabled = $('.rf-yes').disabled = !waiting; draw(); };
          function reset() { old = { isSubmitting: false, submitError: null, isBooked: false }; now = { status: 'editing', message: null }; $('.rf-no').disabled = $('.rf-yes').disabled = true; draw(); }
          [['type'], ['book'], ['no'], ['yes']].forEach(([a]) => $('.rf-' + a).addEventListener('click', () => send(a)));
          $('.rf-reset').addEventListener('click', reset); reset();
        },
        read: 'Press Book, let the server refuse, and press Book again. The reducer needs no extra care for the second attempt, because "submit_started" describes the complete new situation.'
      },
      {
        title: 'Is this reducer pure?',
        intro: 'Four ways to add a note to a booking. Each runs for real, once as in production, or twice with the same input as StrictMode does. The page is drawn only if the returned object is a new one.',
        markup: `<div class="demo-controls"><label>Reducer <select class="rp-fn"><option value="mutate">state.notes.push(x); return state</option><option value="half">{ ...state }, then notes.push(x)</option><option value="copy">{ ...state, notes: [...state.notes, x] }</option><option value="clock">copy, and adds the time with a counter</option></select></label><label><span>StrictMode</span><input type="checkbox" class="rp-strict" checked></label><button type="button" class="rp-go">Dispatch "window seat"</button></div>
          <div class="demo-stage"><p>State: <strong class="rp-state"></strong></p><p>The page shows: <strong class="rp-page"></strong></p></div><p class="demo-readout rp-read" aria-live="polite"></p>`,
        js(root, G) {
          const $ = s => root.querySelector(s);
          let state, shown, ticks;
          const fns = {
            mutate: (s, x) => { s.notes.push(x); return s; },
            half: (s, x) => { const n = Object.assign({}, s); n.notes.push(x); return n; },
            copy: (s, x) => Object.assign({}, s, { notes: s.notes.concat(x) }),
            clock: (s, x) => Object.assign({}, s, { notes: s.notes.concat(x + ' #' + (++ticks)) })
          };
          const text = l => l.length ? l.join(', ') : 'no notes';
          function draw(note) { G.put($('.rp-state'), text(state.notes)); G.put($('.rp-page'), shown); G.put($('.rp-read'), note); }
          function reset() { state = { notes: [] }; ticks = 0; shown = 'no notes'; draw('Dispatch an action.'); }
          $('.rp-go').addEventListener('click', () => {
            const kind = $('.rp-fn').value, strict = $('.rp-strict').checked, before = state, count = state.notes.length;
            let next = fns[kind](before, 'window seat');
            const first = JSON.stringify(next);
            if (strict) next = fns[kind](before, 'window seat');
            const drawn = !Object.is(next, before); state = next; if (drawn) shown = text(state.notes);
            const added = state.notes.length - count;
            draw(!drawn ? 'Not pure. The state has changed, but it is the same object, so nothing is drawn.' : strict && first !== JSON.stringify(next) ? 'Not pure. Two calls with the same input gave ' + (added > 1 ? 'two notes.' : 'two different results.') : before.notes === state.notes ? 'It looks right, but the old state was changed as well. Switch StrictMode on to see it.' : kind === 'clock' ? 'It looks right, but the result depends on a counter outside. Switch StrictMode on to see it.' : 'Pure. ' + added + ' note added, and the old state is untouched.');
          });
          $('.rp-fn').addEventListener('change', reset); $('.rp-strict').addEventListener('change', reset); reset();
        },
        read: 'The second reducer is the dangerous one. Without StrictMode it seems to be fine, and the mistake waits for the day when somebody compares the old state with the new one.'
      }
    ],
    mistakes: [
      { wrong: 'More than three `useState` calls means it is time for a reducer.', right: 'The number says little. Five independent toggles are fine. Two values that must change together may already be better in one object.' },
      { wrong: 'I turned each setter into an action, so it is refactored now.', right: 'With `set_errors` and `set_submitting` the handlers still have to know the rules. Send one action per event.' },
      { wrong: '`state.values.email = value; return state` works, since the state has changed.', right: 'React sees the same object and does not draw the page. Return a new object, and copy each level down to the change.' },
      { wrong: 'The reducer is a good place for the request, because it knows the status.', right: 'It must be pure and cannot wait. Send the request in the handler, and report the result with an action.' },
      { wrong: 'After `dispatch`, I can read the new values from `state`.', right: '`state` belongs to this render. The new one arrives with the next render.' },
      { wrong: '`useReducer` makes the form faster.', right: 'It causes the same renders as `useState`. What it offers children is one stable function. Speed is not the reason for this change.' },
      { wrong: 'All old tests are green, so the refactoring is finished.', right: 'The old tests did not cover the bug. Add "fail, then try again" and "answer after reset", and watch in production whether double bookings stop.' }
    ],
    say: [
      'I would not change the form because of the number nine. I would change it because the states depend on each other. Submitting touches the errors, the spinner and the message, and one handler forgets a line. First I replace the flags with one status: editing, submitting, failed or booked. Then impossible combinations cannot be written down.',
      'Next I put everything into one object with a reducer. The actions describe events, such as field changed, submit started, submit failed. A setter-style action would only move the setters. The reducer is a pure function outside the component. It copies instead of changing, and the request stays in the event handler.',
      'That makes it easy to test. I pass in a list of actions and check the final state, without rendering anything. I would test the second attempt after a failure, and an answer that arrives after a reset.',
      'As a bonus, `dispatch` never changes, so I can pass it to memoised fields or into a context. For a form that only sends its fields, I would look at `useActionState` with FormData first, and for a simple toggle I would stay with `useState`.'
    ],
    follow: [
      ['Does every key press render the whole form now?', 'Yes, and it did before as well, because the state is in the form component in both versions. For five fields nobody notices. For a very large form I would wrap the fields in `memo` and pass `dispatch`, or use uncontrolled fields with a form library. I would measure first, since typing into a normal form is rarely slow.'],
      ['Where do you put the validation?', 'The rules are a pure function, `checkBooking(values)`, that the handler calls. The result goes into the action. I could also call it inside the reducer, since it is pure, and then errors can never be out of date. I prefer the handler when errors should appear only after the first attempt. The server checks everything again in any case.'],
      ['How would you type this in TypeScript?', 'The actions are a union of object types with different `type` fields, and the state can be a union by `status`, so that `message` exists only when it has failed. The compiler then finds missing cases if the default branch assigns the action to `never`. The stricter state type costs some extra writing when copying. For a small form I would type only the actions strictly.'],
      ['What is the difference between `useReducer(r, build(p))` and `useReducer(r, p, build)`?', 'In the first form `build(p)` runs on every render, and React ignores the result after the first one. In the second form React calls it only when the state is created. For a small object it hardly matters. For something large, such as a draft from storage, it does. In both cases later changes of `p` are ignored, so I would use a `key` to start again.'],
      ['When would you move this state to Redux?', 'Not because of its size. I would move it when other pages need the booking while it is being written, or when we want a history of actions across the app. The reducer is already in the right shape, so moving it is cheap. The price is that the state no longer disappears with the form, and somebody has to clear it.']
    ],
    quiz: [
      ['A component has `isMenuOpen`, `searchText` and `theme` in three `useState` calls. Refactor?', 'No. They change independently. A reducer would add a file and explain nothing.'],
      ['How many combinations do five yes/no flags allow, and how many values does a status with six phases have?', '32 and 6. The flags allow 26 combinations that nobody has thought about, if only six make sense.'],
      ['A reducer case is `state.items.push(action.item); return { ...state };`. Production looks right. What do you see in development?', 'The item appears twice, because StrictMode calls the reducer twice with the same input and both calls change the same list. Return `items: [...state.items, action.item]`.'],
      ['The handler runs `dispatch({ type: "field_changed", field: "car", value: "AB12" }); save(state.values)`. What is saved?', 'The old registration. `state` in this handler does not change. Build the new values first, and use them for both.'],
      ['The user presses Reset while a booking is being sent, and then the server answers "full". What should happen to the state?', 'Nothing. The status is `editing`, so the guard in `submit_failed` returns the same state. Without the guard, an empty form would show an error.'],
      ['An action is sent with the type `submit_startet`. What happens with `default: return state`, and what with `throw`?', 'With `return state` nothing happens, and you search for a long time. With `throw` you see the wrong name at once.'],
      ['The state contains `passengers`, `pricePerPerson` and `total`. What would you change?', 'Remove `total`. It follows from the other two, so calculate it while rendering.']
    ],
    takeaways: [
      'Use a reducer when one event changes several values, not when you have many values.',
      'One status with named phases replaces several flags and makes impossible states impossible.',
      'Actions describe what happened, and the reducer decides what it means.',
      'A reducer is pure: it never sends a request, reads the clock or changes the old state.',
      'Return a new object for each change, or React will not draw the page.',
      'Test a reducer by passing in a list of actions and checking the final state.',
      '`dispatch` is always the same function, so children need only one stable prop.',
      'Work out totals and "can submit" while rendering instead of storing them.'
    ],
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
      good: [
        'Use one object with a `status` and event actions such as `submit_started`, because one event changes several values.',
        'Keep the reducer pure and outside the component, test it with lists of actions, and pass the stable `dispatch` down.'
      ],
      code: { lang: 'jsx', tags: ['react', 'hooks', 'state'], src: "const [state, dispatch] = useReducer(bookingReducer, defaults, createBooking);\ndispatch({ type: 'submit_started' }); // sets the status, clears errors and message" }
    }
  });
})();
