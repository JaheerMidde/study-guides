(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = 'd-line') => `<path class="${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: the form, what React holds, and the list on the screen.
  const fr = (form, held, list, note, nk = 'd-dim') => `${T(120, 24, 'the form', 'd-dim d-mid')}${B(12, 36, 216, 96, form[0], ...form[1])}
    ${T(360, 24, 'what React holds', 'd-dim d-mid')}${B(252, 36, 216, 96, held[0], ...held[1])}
    ${T(600, 24, '"Your cakes" on the screen', 'd-dim d-mid')}${B(492, 36, 216, 96, list[0], ...list[1])}${T(360, 166, note, nk + ' d-mid')}`;

  registerGuide('react19-forms-actions', {
    schema: 2,
    id: 'react19-forms-actions', track: 'modern-react', order: 4, level: 'Medium',
    title: 'React 19 forms: Actions, useActionState, useFormStatus and useOptimistic',
    concepts: ['react', 'forms', 'actions', 'useActionState', 'useFormStatus', 'useOptimistic'],
    verified: '2026-12-25',
    goal: 'A bakery takes orders for birthday cakes on its website. Rosalind fills in the form, the bakery says "Saturday is full", and all the fields are empty. By the end of this guide you will be able to explain what `<form action={fn}>` really does, keep what somebody has typed, say what `useActionState` does with **several submits at once**, use `useFormStatus` and `useOptimistic` in the right place, tell a screen reader about an error, and say what works before JavaScript has loaded.',
    question: ['React 19 forms: what do Actions, `useActionState`, `useFormStatus` and `useOptimistic` do, and how do they work together?'],
    ask: [
      'What does React do, step by step, when you pass a **function** to `<form action>`?',
      'Why does the action of `useActionState` receive the **previous state**, and what happens when the form is sent **three times** quickly?',
      'Why must `useFormStatus` be called in a **child** of the form?',
      'When does the value of `useOptimistic` **disappear**, and what do you show when the action has failed?'
    ],
    plain: 'A form needs the same things every time: collect the fields, show that something is going on, show the answer or the mistake, and tidy up. Which of these does React 19 take over, and where must you still take care yourself?',
    expects: [
      'That you know the **order**: browser check, `onSubmit`, `FormData`, action, reset.',
      'That you **return** expected refusals and throw only real faults.',
      'That you know about the **automatic reset** and can keep the typed text.',
      'That you can describe the **queue** of `useActionState` and its price.',
      'That you think about **focus and announcement**, and not only about red text.'
    ],
    words: [
      ['Action', 'A function that React runs inside a transition. It may be `async`.'],
      ['Transition', 'An update that may wait. React knows when it is still running.'],
      ['`FormData`', 'An object of the browser with all named fields of a form.'],
      ['Submitter', 'The button with which a form was sent.'],
      ['`useActionState`', 'A hook that calls your action and keeps what it returns.'],
      ['Previous state', 'What your action returned the last time. It is the first argument.'],
      ['`useFormStatus`', 'A hook from `react-dom`. It tells a component whether the form around it is being sent.'],
      ['`useOptimistic`', 'A hook that shows a guess on top of the real value while an action runs.'],
      ['Uncontrolled field', 'A field whose text is kept by the browser. It may have a `defaultValue`.'],
      ['Form reset', 'The browser puts each field back to its default value.'],
      ['Pending', 'Sent, but not answered yet.'],
      ['Error boundary', 'A component that shows something else when a part below it has thrown.'],
      ['Hydration', 'React in the browser takes over the HTML that came from the server.'],
      ['Server function', 'A function marked with `"use server"`. The browser can call it, and it runs on the server.']
    ],
    prereqs: [['controlled-vs-uncontrolled', 'who keeps the text of a field'], ['use-transition-deferred', 'what a transition is, also an async one'], ['html-forms', 'how a form works without React']],
    analogy: {
      title: 'the order slip at the counter',
      paras: [
        'At the counter of the bakery lies a pad of slips. Rosalind writes "Juno, 12 guests, Saturday", tears off the slip and hands it over. From this moment only **the slip** counts. A lamp says "please wait". On the board behind the counter somebody writes "Juno" in chalk, because it will probably work out.',
        'Then the baker, Emeka, calls: "Saturday is full!" The chalk is wiped away. So far everything is fine. But this counter has a habit: after each slip it lays out a **fresh, empty one**, also when the order was refused. Rosalind has to write everything again, unless somebody copies the old words onto the new slip. The slip is the `FormData`, the lamp is `useFormStatus`, the chalk is `useOptimistic`, the answer is `useActionState`. And the copying is your job.'
      ]
    },
    figures: [
      {
        id: 'path', viewBox: '0 0 720 226', title: 'What happens between the click and your function',
        desc: 'Five boxes from left to right. The click on Order. The browser checks required fields; if one is empty, no submit event follows. Your onSubmit runs; if it calls preventDefault, the action does not run. React stops the browser from sending, and copies the fields into FormData. Your action runs inside a transition. Below, a long box: when the action has ended, the new state, the reset and the end of pending come together.',
        caption: 'React takes over only at the **fourth** station. The first three are the platform and your own handler.',
        svg: `${[['click', 'on "Order"', 'f-blue'], ['browser', 'required, min, max', 'f-grey'], ['onSubmit', 'yours, if any', 'f-grey'], ['React', 'copies the fields', 'f-purple'], ['your action', 'in a transition', 'f-green']].map(([a, b, k], i) => `${B(8 + i * 144, 20, 128, 60, k, [a, 'd-bold'], [b, S])}${i < 4 ? A(`M${136 + i * 144} 50 H${146 + i * 144}`) : ''}`).join('')}
          ${A('M216 80 V104', '-bad')}${T(216, 122, 'a field is empty:', 'd-bad d-small d-mid')}${T(216, 138, 'no submit event', 'd-bad d-small d-mid')}${A('M360 80 V104', '-bad')}${T(360, 122, 'preventDefault():', 'd-bad d-small d-mid')}${T(360, 138, 'action does not run', 'd-bad d-small d-mid')}
          ${A('M648 80 V160', '-good')}${B(152, 164, 556, 48, 'f-green', ['together: new state, fields reset, pending is over', 'd-text'])}`
      },
      {
        id: 'reset', viewBox: '0 0 720 262', title: 'Rosalind is refused. What is left in the fields?',
        desc: 'A table with four rows and three columns: what was typed, what is there after the action when nothing was returned, and what is there when the typed values came back as new default values. Name: Juno, then empty, then Juno. Guests: 12, then empty, then 12. Pick-up day as a select: Saturday, then Friday, and still Friday with new defaults. The same select with a key: Saturday, then Friday, then Saturday.',
        caption: 'Text fields follow a new `defaultValue`. A `select` does not: it needs a **`key`** as well.',
        svg: `${T(230, 24, 'typed', 'd-dim d-mid')}${T(412, 24, 'nothing returned', 'd-dim d-mid')}${T(612, 24, 'returned as defaults', 'd-dim d-mid')}${[['Name', 'Juno', '(empty)', 'Juno', 'f-green'], ['Guests', '12', '(empty)', '12', 'f-green'], ['Day', 'Saturday', 'Friday', 'Friday', 'f-red'], ['Day with key', 'Saturday', 'Friday', 'Saturday', 'f-green']].map(([n, a, b, c, k], i) => { const y = 38 + i * 55; return `${T(12, y + 26, n, 'd-bold')}${B(150, y, 160, 42, 'f-blue', a)}${B(332, y, 160, 42, 'f-grey', b)}${B(514, y, 194, 42, k, c)}`; }).join('')}`
      },
      {
        id: 'queue', viewBox: '0 0 720 268', title: 'Three orders, sent within a fifth of a second',
        desc: 'A time axis from 0 to 3 seconds. The bakery receives Juno from 0 to 1 second, Wim from 1 to 2, and Tilly from 2 to 3. Wim is refused at 2 seconds, and the action returns an error. The page shows the guesses for all three from the beginning until 3 seconds. Only then does the real state appear: Juno and Tilly. The error for Wim has been overwritten by the answer for Tilly.',
        caption: 'One after another, and **one** picture at the end. The refusal of Wim was never on the screen.',
        svg: `${T(12, 60, 'the bakery', 'd-bold')}${T(12, 126, 'the list', 'd-bold')}${T(12, 192, 'the message', 'd-bold')}
          ${[['Juno: yes', 'f-green'], ['Wim: full', 'f-red'], ['Tilly: yes', 'f-green']].map(([s, k], i) => B(120 + i * 170, 34, 166, 44, k, s)).join('')}
          ${B(120, 100, 506, 44, 'f-yellow', 'guesses: Juno, Wim, Tilly')}${B(120, 166, 506, 44, 'f-grey', ['(empty the whole time)', 'd-dim'])}
          ${L('M630 26 V222', 'd-dash')}${T(674, 118, 'Juno', 'd-good d-mid')}${T(674, 136, 'Tilly', 'd-good d-mid')}${T(674, 193, '(empty)', 'd-bad d-mid')}
          ${L('M120 236 H630')}${[0, 1, 2, 3].map(n => `${L(`M${120 + n * 170} 231 V241`)}${T(120 + n * 170, 258, n + ' s', S + ' d-mid')}`).join('')}`
      },
      {
        id: 'tree', viewBox: '0 0 720 268', title: 'Who can see that the form is being sent?',
        desc: 'The component CakeForm renders a form. Inside the form is OrderButton. CakeForm itself calls useFormStatus and always gets pending false, because it stands above the form. OrderButton is inside and gets pending true, together with the data. A button outside of the form, tied to it with the form attribute, also gets pending false.',
        caption: 'The hook looks **upwards** in the component tree for a form. It does not look down, and not sideways.',
        svg: `${B(16, 20, 300, 56, 'f-red', ['CakeForm renders the form', 'd-text'], ['pending: always false', M])}${A('M166 76 V104')}
          <rect class="f-none d-dash" x="16" y="108" width="440" height="148" rx="10"/>${T(32, 132, '&lt;form action={action}&gt;', M)}
          ${B(36, 178, 196, 62, 'f-grey', ['fields', 'd-text'])}${B(250, 178, 190, 62, 'f-green', ['OrderButton', 'd-bold'], ['pending: true', M])}${A('M345 178 V142', '-good')}${T(335, 164, 'looks up', S + ' d-end')}
          ${B(490, 178, 214, 62, 'f-red', ['&lt;button form="…"&gt;', M], ['pending: always false', S])}${T(597, 160, 'outside of the form', 'd-dim d-mid')}${T(332, 53, 'above the form', 'd-dim')}`
      },
      {
        id: 'early', viewBox: '0 0 720 250', title: 'Rosalind presses Order before React has loaded',
        desc: 'Three rows. First: React on a server without a framework, with a function that lives in the browser. A small inline script keeps the FormData, and when React is ready after 1.5 seconds the action runs with it. Second: a framework with a server function. The browser sends the form as a normal POST, and the server answers with a new page. Third: a browser function and JavaScript switched off. Nothing happens.',
        caption: 'Late JavaScript is covered twice. **No** JavaScript is covered only by a server function.',
        svg: `${[['script is late,', 'browser function', 'inline script', 'keeps the fields', 'action runs at 1.5 s', 'when React is ready', 'f-green', '-good'], ['script is late or off,', 'server function', 'normal POST', 'by the browser', 'server answers', 'with a new page', 'f-green', '-good'], ['script is off,', 'browser function', 'nobody listens', '', 'nothing happens', 'the text stays', 'f-red', '-bad']].map(([a, b, c, d, e, f, k, w], i) => { const y = 14 + i * 78; return `${T(12, y + 26, a, 'd-text')}${T(12, y + 46, b, 'd-bold')}${B(214, y, 200, 62, 'f-grey', ...[[c, 'd-text'], [d, S]].filter(x => x[0]))}${A(`M414 ${y + 31} H466`, w)}${B(474, y, 234, 62, k, [e, 'd-bold'], [f, S])}`; }).join('')}`
      }
    ],
    steppers: [{
      id: 'order', viewBox: '0 0 720 180', title: 'One cake, two attempts',
      desc: 'Seven frames with three boxes: the form, what React holds, and the list on the screen. Rosalind orders a cake for Juno on Saturday. A guess appears in the list. The bakery refuses, the guess disappears, the text stays in the form and the focus moves to the day. Rosalind chooses Friday, a new guess appears, the bakery accepts, and the real order takes the place of the guess while the form is emptied. The last frame shows what happens if the action throws: the whole form is replaced.',
      svg: `<g class="step-frame" data-caption="Step 1: Rosalind has filled in the form. The text is kept by the browser, and React knows nothing about it yet. The state is the starting value.">${fr(['f-blue', ['Juno', '12 guests', 'Saturday']], ['f-grey', [['orders: none', M], ['errors: none', M], ['pending: false', M]]], ['f-grey', [['(empty)', 'd-dim']]], 'the browser keeps the text')}</g>
        <g class="step-frame" data-caption="Step 2: Rosalind presses Order. React copies the fields into a FormData, starts a transition and calls the action. In the same moment the action has added a guess, and pending is true.">${fr(['f-blue', ['Juno', '12 guests', 'Saturday']], ['f-yellow', [['orders: none', M], ['guess: Juno', M], ['pending: true', M]]], ['f-yellow', ['Juno, Saturday', ['not confirmed yet', S]]], 'the copy is on its way, the fields are unchanged', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: after one second the bakery says that Saturday is full. The action does not throw. It returns a new state with the error and with the typed values.">${fr(['f-blue', ['Juno', '12 guests', 'Saturday']], ['f-orange', [['returned:', 'd-dim'], ['errors.day', M], ['values: Juno, 12, Sat.', M]]], ['f-yellow', ['Juno, Saturday', ['not confirmed yet', S]]], 'return refuse({ day: "Saturday is full. …" })', 'd-mono d-warn')}</g>
        <g class="step-frame" data-caption="Step 4: the transition ends, and everything changes in one go. The guess is gone. The fields are reset, but to the new default values, so the text is still there. The focus moves to the day.">${fr(['f-red', ['Juno', '12 guests', ['Saturday (focus here)', 'd-bold']]], ['f-grey', [['orders: none', M], ['errors.day', M], ['pending: false', M]]], ['f-grey', [['(empty)', 'd-dim']]], 'the reset has happened, and nothing was lost', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: Rosalind chooses Friday and presses Order again. A new copy, a new guess. The action receives the state from step 4 as its first argument.">${fr(['f-blue', ['Juno', '12 guests', 'Friday']], ['f-yellow', [['orders: none', M], ['guess: Juno', M], ['pending: true', M]]], ['f-yellow', ['Juno, Friday', ['not confirmed yet', S]]], 'second attempt', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: the bakery accepts. The action returns the order and empty values. The real order takes the place of the guess in the same picture, and the form is empty for the next cake.">${fr(['f-grey', [['(empty)', 'd-dim'], ['(empty)', 'd-dim'], 'Friday']], ['f-green', [['orders: Juno', M], ['errors: none', M], ['pending: false', M]]], ['f-green', ['Juno, Friday', ['confirmed', S]]], 'the guess and the real order never stand side by side', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: the other way. If the action throws instead of returning, the error goes to the nearest error boundary. The form is taken off the page, and with it everything that was typed.">${fr(['f-red', [['the form is gone', 'd-bold'], ['its text too', S]]], ['f-red', [['thrown error', 'd-bold'], ['queue cancelled', S]]], ['f-red', [['gone, if it is inside', 'd-text'], ['the same boundary', S]]], 'throw new Error("full")', 'd-mono d-bad')}</g>`
    }],
    bigPicture: [
      'For years a React form was written by hand: `onSubmit`, `preventDefault`, a state for "sending", one for the error, and code to empty the fields. React 19 offers a second way. You give the form a **function**, and React organises what happens around it.',
      { figure: 'path' },
      'Four parts share the work. The **action** does it. `useActionState` keeps the **answer**. `useFormStatus` says **that something is going on**. `useOptimistic` shows a **guess**.'
    ],
    stepsIntro: ['The page belongs to `crumbs.example`. A cake needs a name with up to 12 letters, a number of guests from 4 to 40, and a pick-up day. The bakery answers after one second, and Saturday is full. Everything here was run with React 19.3.1 in Chrome 159, in development mode and as a production build.'],
    steps: [
      {
        title: 'know what the form does with your function',
        body: [
          'With `<form action={fn}>` the browser still does its part first. If a `required` field is empty, there is **no submit event**, and your function is not called. Then your own `onSubmit` runs, if you have one. If it calls `preventDefault()`, React does not run the action.',
          'Only then does React step in. It stops the browser from sending the form, collects the fields with `new FormData(form, submitter)`, and calls your function with it **inside a transition**. React knows how long the work takes, because it waits for the promise that you return.',
          '`FormData` is a **copy** made at this moment. A field without a `name` is missing in it, and every text field gives text: 12 guests arrive as `"12"`.'
        ]
      },
      {
        title: 'let useActionState keep the answer',
        body: [
          'A plain action has nowhere to put its result. `useActionState(orderCake, start)` gives you three things: the state, a function for the form, and `isPending`. Whatever your action **returns** becomes the new state.',
          'For this, your action gets a new first argument, the **previous state**. The `FormData` moves to second place. The refusal of a second cake must not delete the first one from the list, so our action starts its answer with `...previous`.',
          { stepper: 'order' },
          { table: { title: 'Return or throw?', head: ['What happened', 'What the action does', 'What Rosalind sees'], rows: [['The name is too long', 'returns `errors.name`', 'A text at the field'], ['Saturday is full', 'returns `errors.day`', 'A text at the field'], ['The bakery does not answer', 'catches, returns `errors.form`', 'A text at the button, the typed words are still there'], ['A mistake in the program', 'throws', 'The error boundary in place of the form']], note: 'The rule: what can happen on a normal day is returned.' } },
          'There is no function to reset the state. Either teach the action a signal, for example `null` for "start again", and send it with `startTransition(() => sendOrder(null))`. Or give the component a new `key`. Outside of a transition React complains in development: "An async function with useActionState was called outside of a transition."'
        ]
      },
      {
        title: 'plan for the reset, also after a refusal',
        body: [
          'When the action has ended without throwing, React **resets the form**. A *returned* error is no failure for React. So the fields are emptied exactly when somebody needs them.',
          'So return the typed values as well, and put them into `defaultValue`. React updates the defaults first and resets afterwards, and the text is still there.',
          { figure: 'reset' },
          'The third row is a trap. In React 19.3.1 a `select` does **not** take over a changed `defaultValue`. Rosalind had chosen Saturday, and the field said Friday again. With `key={day}` React builds a new `select` with the right default.',
          { callout: { kind: 'warn', paras: ['The documentation speaks of **uncontrolled** fields. But React calls the reset of the browser for the whole form. In the test, controlled text fields kept their text. A controlled `select`, a checkbox and radio buttons jumped back **on the screen**, while the state still had the old choice. The next submit then sent what was on the screen. For such forms use `onSubmit` with `startTransition`, which does not reset.'] } },
          'Whatever somebody types **while** the action runs is lost at the reset. With a slow server, make the text fields `readOnly` for this time.'
        ]
      },
      {
        title: 'ask for the status inside the form',
        body: [
          { figure: 'tree' },
          '`useFormStatus` returns the status of the form **above** the component that calls it. If you call it in the component that renders the form, there is no form above, and `pending` is `false` for ever. There is no error message. So the button becomes a component of its own, and works in every form.',
          'Besides `pending` you get `data`, the `FormData` that is being sent. You can also find out **which button** was pressed. For two buttons, "Order" and "Only ask for the price", write `name="wish" value="price"` on the button. The action reads `formData.get("wish")`, and the status finds the same in `data`.',
          'The other way is `formAction={askPrice}` on the second button, which replaces the action of the form. Do not combine it with a `name`: React needs the name itself and warns in development, and in the test the value did not arrive.'
        ]
      },
      {
        title: 'make a second click harmless',
        body: [
          'Without protection, a double click ran the action twice. With `disabled={pending}` it ran once, because React shows `pending` before the browser delivers the next click. But the button lost the **keyboard focus**.',
          'So we write `aria-disabled={pending}` and stop the click ourselves. The focus stays. It also covers the Enter key, because the browser answers it with a click on the submit button.',
          'This is no guarantee. Two calls of `form.requestSubmit()` in a row sent two orders with both versions. And nobody stops a second tab. Whether two orders are the same **wish** must be decided by the server. The guide "Optimistic add-to-cart with Server Actions" shows this with a key for each form.'
        ]
      },
      {
        title: 'make the answer audible',
        body: [
          'The page does not load anew, so a screen reader notices nothing by itself.',
          '**An error at a field:** `aria-invalid` marks the field, and `aria-describedby` connects it with the text. After the answer, an effect moves the focus to the first such field. Chrome then reported for the name field: invalid, focused, description "The icing has room for 12 letters." With `role="alert"` as well, it might be read twice.',
          '**An error of the whole form** has no field to go to. It stands in an element with `role="alert"` that is there **from the beginning**, empty. **A success** goes into `role="status"`, which waits politely.',
          'One trap: if the bakery does not answer twice in a row, the second text is the same as the first. Nothing changes in the page, so nothing is announced. So we empty the text while the form is pending.'
        ]
      },
      {
        title: 'add a guess where a refusal is rare',
        body: [
          '`useOptimistic(state.orders, reducer)` returns the real orders as long as nothing is running. If you call `addGuess(cake)` in the action, the list shows the guess at once, and the second argument of the hook, the **reducer**, decides how. It runs again whenever the real list changes in the meantime, so the guess always lies on the newest list.',
          'The guess disappears by itself when the transition ends, whether it went well or not. If the new real list comes at this moment, you see one change and no flicker. If not, the guess is simply gone. **React does not say why.** That is what the error text is for.',
          'Called outside of an action, the guess flashes for a moment, and React warns: "An optimistic state update occurred outside a transition or action." And check the input before you guess: a cake with an impossible name should not appear in the list.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What works before JavaScript?' },
      { figure: 'early' },
      'Pages from a server are visible before React is ready. For a function that lives in the browser, React puts a small script into the HTML. It keeps the `FormData` of an early press and gives it to the action **after** hydration. In the test the script of the page came 1.5 seconds late, and the press was not lost.',
      'If the action is a **server function**, a framework can do more: it writes hidden fields into the form, and the browser sends it as in the old days. With Next.js 16.5.3 and JavaScript switched off, the refusal, the kept text and the second attempt all worked. The guess, the waiting text and the moved focus always need JavaScript. The guide "Server Actions and Route Handlers" is about the server side.',
      { table: { title: 'Action, onSubmit or a library?', head: ['Your form', 'Take'], rows: [['Collect fields, send, show the answer', '`action` with `useActionState`'], ['Must work before or without JavaScript', '`action` with a server function'], ['Many controlled selects and checkboxes, or no reset wanted', '`onSubmit` and `startTransition`'], ['Search field that filters while typing', 'State and `onChange`, no submit at all'], ['Long form with lists of rows, checks while typing, "you have unsaved changes"', 'A form library']], note: 'Inside `onSubmit` with `preventDefault` and `startTransition`, `useFormStatus` works too.' } }
    ],
    staffIntro: 'A staff-level answer adds four points: what the queue costs, one shape for all answers, what a guess promises, and tests that cover the reset.',
    staffPoints: [
      { title: 'The queue can swallow an error', body: [
        '`useActionState` runs submits **one after the other**, because each one needs the result of the one before. This is safe, but it has a price.',
        { figure: 'queue' },
        'React shows the new state only when the **whole** queue is done. In the test, three orders of one second each appeared together after three seconds. The state after the second order, with the error for Wim, was never drawn. The third one overwrote it.',
        { callout: { kind: 'staff', paras: ['So either only one submit at a time is possible, as in our form, or the state collects the refusals in a **list**. And if one action throws, React cancels the rest of the queue: Tilly was never sent, and the page showed the boundary although the cake for Juno had been ordered.'] } }
      ] },
      { title: 'Agree on one shape for all answers', body: [
        'With one shape for the whole app, such as `{ errors, values, message }`, `Field` and `Answer` can be written once and tested once.',
        'Decide what may come back in `values`. Never a password, and not the content of a file field: a page cannot put a file back into its field anyway. With a server function, the state also travels to the browser and back, so it must consist of simple data.'
      ] },
      { title: 'Say what the guess promises', body: [
        'We write "not confirmed yet" next to the guess. That is honest, and it costs nothing. Without these words, Rosalind sees the cake in the list, closes the tab, and believes that it is ordered.',
        'If every second order is refused, I would leave the guess out: a list that takes back every second line looks broken. For a payment I would never guess.'
      ] },
      { title: 'Do not hide the old way', body: [
        '`onSubmit` is not outdated, and moving forty working forms for the sake of style is not worth it. I would start with new forms, and move old ones when they are changed anyway.',
        'Forms with controlled fields look the same after the move and pass a quick test. The reset only does harm at the **second** submit without loading the page anew. That is the case to test.'
      ] }
    ],
    walks: [
      { label: 'order.js: the rules and the action', lang: 'js',
        code: `// order.js: the rules and the action, without any React
import { askBakery } from './bakery.js';

export const start = { errors: {}, values: {}, orders: [], message: '' };

export function check({ name, guests }) {
  const errors = {};
  const length = name.trim().length;
  if (length === 0) errors.name = 'Write a name for the cake.';
  if (length > 12) errors.name = 'The icing has room for 12 letters.';
  const people = Number(guests);
  if (!Number.isInteger(people) || people < 4 || people > 40) {
    errors.guests = 'We bake for 4 to 40 guests.';
  }
  return errors;
}

export async function orderCake(previous, formData) {
  const values = Object.fromEntries(formData);
  const refuse = errors => ({ ...previous, errors, values, message: '' });

  const errors = check(values);
  if (Object.keys(errors).length > 0) return refuse(errors);

  try {
    const answer = await askBakery(values);
    if (answer.full) return refuse({ day: \`\${values.day} is full. Please choose another day.\` });
    return {
      errors: {}, values: {},
      orders: [...previous.orders, answer.order],
      message: \`Ordered: a cake for \${answer.order.name}.\`
    };
  } catch {
    return refuse({ form: 'The bakery does not answer. Your text is still here.' });
  }
}`,
        notes: [
          '`check` is a plain function. The page uses it before a guess, and the action before it asks the bakery. If the action runs on a server, the same check must run **there**, because anybody can send anything.',
          '`refuse` keeps the previous orders, and returns the errors together with the typed values. All refusals have the same shape.',
          'The `catch` makes no promise about the order. If the connection breaks, nobody here knows whether the bakery has received it.',
          'After a success, `values` is empty. So the reset really empties the fields.'
        ] },
      { label: 'CakeForm.jsx: fields, button and answer', lang: 'jsx',
        code: `// CakeForm.jsx: fields that keep their text, errors that are heard
import { useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';

function Field({ label, name, error, children }) {
  return (
    <p>
      <label htmlFor={name}>{label}</label>
      {children({ id: name, name, 'aria-invalid': !!error, 'aria-describedby': name + '-error' })}
      <span id={name + '-error'}>{error}</span>
    </p>
  );
}

function OrderButton() {
  const { pending } = useFormStatus();
  return (
    <button aria-disabled={pending} onClick={e => { if (pending) e.preventDefault(); }}>
      {pending ? 'Asking the bakery…' : 'Order the cake'}
    </button>
  );
}

function Answer({ error, message }) {
  const { pending } = useFormStatus();
  return (
    <>
      <p role="alert">{pending ? '' : error}</p>
      <p role="status">{pending ? '' : message}</p>
    </>
  );
}

export function CakeForm({ state, action }) {
  const { errors, values, message } = state;
  const form = useRef(null);
  const day = values.day ?? 'Friday';

  useEffect(() => {
    form.current.querySelector('[aria-invalid="true"]')?.focus();
  }, [state]);

  return (
    <form ref={form} action={action}>
      <Field label="Name on the cake" name="name" error={errors.name}>
        {props => <input {...props} defaultValue={values.name} />}
      </Field>
      <Field label="Guests" name="guests" error={errors.guests}>
        {props => <input {...props} inputMode="numeric" defaultValue={values.guests} />}
      </Field>
      <Field label="Pick-up day" name="day" error={errors.day}>
        {props => (
          <select {...props} key={day} defaultValue={day}>
            <option>Thursday</option><option>Friday</option><option>Saturday</option>
          </select>
        )}
      </Field>
      <OrderButton />
      <Answer error={errors.form} message={message} />
    </form>
  );
}`,
        notes: [
          '`OrderButton` and `Answer` are components of their own, because they call `useFormStatus` and must be **inside** the form.',
          '`key={day}` on the `select` belongs to its `defaultValue`. Without the key the day jumps back to Friday after a refusal.',
          'The effect depends on `state`. Each answer is a new object, so the focus moves again, even if the same mistake is made twice.',
          'If the bakery does not answer, no field is invalid, and the focus stays on the button.'
        ] },
      { label: 'CakePage.jsx: the answer and the guess', lang: 'jsx',
        code: `// CakePage.jsx: the result of the action, and a guess on top of it
import { useActionState, useOptimistic } from 'react';
import { CakeForm } from './CakeForm.jsx';
import { check, orderCake, start } from './order.js';

export function CakePage() {
  const [state, sendOrder] = useActionState(orderCake, start);
  const [cakes, addGuess] = useOptimistic(
    state.orders,
    (orders, cake) => [...orders, { ...cake, id: 'guess-' + orders.length, isGuess: true }]
  );

  function action(formData) {
    const cake = Object.fromEntries(formData);
    if (Object.keys(check(cake)).length === 0) addGuess(cake);
    sendOrder(formData);
  }

  return (
    <>
      <CakeForm state={state} action={action} />
      <h2>Your cakes</h2>
      <ul>
        {cakes.map(cake => (
          <li key={cake.id}>
            {cake.name}, {cake.guests} guests, {cake.day}
            {cake.isGuess && ' (not confirmed yet)'}
          </li>
        ))}
      </ul>
    </>
  );
}`,
        notes: [
          'The list shows `cakes`, not `state.orders`. At rest, both are the same.',
          'React calls `action` inside a transition. So `addGuess` and `sendOrder` are both allowed here, without `startTransition`.',
          '`isGuess` makes it possible to mark the line. The real orders do not have it.',
          'No line here removes the guess. It goes when the transition ends.'
        ] },
      { label: 'CakePage.test.jsx: the test decides when the bakery answers', lang: 'jsx',
        code: `// CakePage.test.jsx: the test decides when the bakery answers
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { askBakery } from './bakery.js';
import { CakePage } from './CakePage.jsx';

vi.mock('./bakery.js', () => ({ askBakery: vi.fn() }));
let answer;
beforeEach(() => {
  askBakery.mockReset().mockImplementation(() => new Promise(resolve => { answer = resolve; }));
});
afterEach(cleanup);

async function fillIn(day) {
  render(<CakePage />);
  await userEvent.type(screen.getByLabelText('Name on the cake'), 'Juno');
  await userEvent.type(screen.getByLabelText('Guests'), '12');
  await userEvent.selectOptions(screen.getByLabelText('Pick-up day'), day);
  await userEvent.dblClick(screen.getByRole('button'));
}

test('a refusal keeps the text and moves the focus', async () => {
  await fillIn('Saturday');
  expect(screen.getByRole('listitem').textContent).toContain('not confirmed');

  answer({ full: true });
  await screen.findByText(/Saturday is full/);
  expect(screen.queryByRole('listitem')).toBeNull();
  expect(screen.getByLabelText('Name on the cake').value).toBe('Juno');
  expect(screen.getByLabelText('Pick-up day').value).toBe('Saturday');
  expect(document.activeElement).toBe(screen.getByLabelText('Pick-up day'));
});

test('a double click orders one cake, and the form is empty again', async () => {
  await fillIn('Friday');
  answer({ order: { id: 1, name: 'Juno', guests: '12', day: 'Friday' } });
  await screen.findByText('Ordered: a cake for Juno.');
  expect(askBakery).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('listitem').textContent).not.toContain('not confirmed');
  expect(screen.getByLabelText('Name on the cake').value).toBe('');
});

test('no answer: the form says so and keeps the text', async () => {
  askBakery.mockRejectedValue(new Error('offline'));
  await fillIn('Friday');
  expect((await screen.findByText(/does not answer/)).getAttribute('role')).toBe('alert');
  expect(screen.getByLabelText('Name on the cake').value).toBe('Juno');
});`,
        notes: [
          '`answer` is held back by the test. So the state **between** the click and the answer can be checked without any waiting time.',
          'Every test uses a double click. If the protection is missing, all three fail.',
          'The first test finds a forgotten `key`, `defaultValue` or focus. Each was taken out once, and it failed each time.',
          'It ran with Vitest 5.1.2 and jsdom. What a screen reader really says cannot be seen here.'
        ] }
    ],
    demos: [
      {
        title: 'What is left after the refusal?',
        intro: 'A real form with the real reset of the browser. Saturday is full. Press Order, wait one second, and look at the fields. Then switch the two repairs off, one after the other.',
        markup: `<div class="demo-controls"><label class="rf-check"><input type="checkbox" class="rf-keep" checked> return the typed values as <code>defaultValue</code></label><label class="rf-check"><input type="checkbox" class="rf-key" checked> <code>key</code> on the select</label><button type="button" class="rf-fill">Fill in: Juno, 12, Saturday</button></div>
          <div class="demo-stage"><form class="rf-form"><label>Name on the cake <input class="rf-name" name="name" type="text" autocomplete="off" size="14"></label><label>Guests <input class="rf-guests" name="guests" type="text" inputmode="numeric" autocomplete="off" size="4"></label><label>Pick-up day <span class="rf-slot"></span></label><button class="rf-order">Order the cake</button></form></div><p class="demo-readout rf-read" aria-live="polite"></p>`,
        css: '.demo-controls .rf-check{display:flex;flex-direction:row;align-items:center;gap:.4em}.rf-form{display:flex;flex-wrap:wrap;gap:.8em;align-items:end}.rf-form label{display:grid;gap:.2em}.rf-form [aria-invalid="true"]{outline:2px solid #f87171;outline-offset:2px}:root[data-theme="light"] .rf-form [aria-invalid="true"]{outline-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), form = $('.rf-form'); let pending = false, keyNow = '';
          const text = () => 'Name: ' + ($('.rf-name').value || '(empty)') + ', guests: ' + ($('.rf-guests').value || '(empty)') + ', day: ' + $('.rf-day').value + '.';
          function build(day) { keyNow = day; const options = ['Thursday', 'Friday', 'Saturday'].map(d => { const o = G.el('option', {}, d); o.defaultSelected = d === day; return o; }); G.put($('.rf-slot'), G.el('select', { class: 'rf-day', name: 'day' }, options)); }
          function show(values) {
            const day = values.day ?? 'Friday';
            $('.rf-name').defaultValue = values.name ?? ''; $('.rf-guests').defaultValue = values.guests ?? '';
            if ($('.rf-key').checked && day !== keyNow) build(day);
            form.reset();
          }
          function setPending(on) { pending = on; $('.rf-order').setAttribute('aria-disabled', String(on)); G.put($('.rf-order'), on ? 'Asking the bakery…' : 'Order the cake'); }
          function fill() { $('.rf-name').value = 'Juno'; $('.rf-guests').value = '12'; $('.rf-day').value = 'Saturday'; $('.rf-day').removeAttribute('aria-invalid'); G.put($('.rf-read'), 'Filled in. Press Order.'); }
          form.addEventListener('submit', event => {
            event.preventDefault(); if (pending) return;
            const values = Object.fromEntries(new FormData(form)); setPending(true); G.put($('.rf-read'), 'Sent. The bakery needs one second.');
            setTimeout(() => {
              const full = values.day === 'Saturday'; setPending(false); show(full && $('.rf-keep').checked ? values : {});
              $('.rf-day').removeAttribute('aria-invalid'); if (full) { $('.rf-day').setAttribute('aria-invalid', 'true'); $('.rf-day').focus(); }
              G.put($('.rf-read'), (full ? 'Saturday is full. After the reset: ' : 'Ordered. After the reset: ') + text());
            }, 1000);
          });
          $('.rf-fill').addEventListener('click', fill); $('.rf-key').addEventListener('change', () => { build('Friday'); fill(); }); build('Friday'); fill();
        },
        read: 'The demo does what React does: it writes the new default values into the fields, builds a new select if the key has changed, and calls `form.reset()`. Without the key, name and guests survive and the day says Friday. Then a second press would order for a day that nobody has chosen.'
      },
      {
        title: 'Three orders in one queue',
        intro: 'A model of `useActionState` with a guess for each order. Here nothing blocks the second submit. Juno wants Friday, Wim wants Saturday (full), Tilly wants Thursday. Choose what the action does with a refusal.',
        markup: `<div class="demo-controls"><label>If the day is full, the action <select class="qu-how"><option value="return">returns { error }</option><option value="list">adds the name to a list</option><option value="throw">throws</option></select></label><button type="button" class="qu-all">Send all three</button><button type="button" class="qu-last">Send Wim last</button></div>
          <div class="demo-stage"><p>On the screen: <strong class="qu-list"></strong></p><p>Message: <strong class="qu-msg"></strong></p><ol class="qu-log"></ol></div><p class="demo-readout qu-read" aria-live="polite"></p>`,
        css: '.qu-log{margin:0;padding-left:1.4em;min-height:7.5em}.qu-msg.is-bad{color:#f87171}:root[data-theme="light"] .qu-msg.is-bad{color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), days = { Juno: 'Friday', Wim: 'Saturday', Tilly: 'Thursday' }; let run = 0;
          function screen(list, message) { G.put($('.qu-list'), list.length ? list.join(', ') : '(no cakes)'); G.put($('.qu-msg'), message || '(empty)'); $('.qu-msg').classList.toggle('is-bad', !!message); }
          const note = s => $('.qu-log').append(G.el('li', {}, s));
          function send(names) {
            const me = ++run, how = $('.qu-how').value; let state = { orders: [], error: '', refused: [] }; G.put($('.qu-log'));
            screen(names.map(n => n + ' (not confirmed)'), ''); G.put($('.qu-read'), 'All three are in the queue. The screen shows only guesses.');
            function next(i) {
              if (me !== run) return;
              if (i === names.length) { const message = state.error || (state.refused.length ? 'Refused: ' + state.refused.join(', ') : ''); screen(state.orders, message); G.put($('.qu-read'), message ? 'The refusal is on the screen.' : 'Wim is missing in the list, and nobody says why.'); return; }
              const name = names[i]; note('second ' + i + ': the bakery is asked about ' + name);
              setTimeout(() => {
                if (me !== run) return;
                if (days[name] !== 'Saturday') state = { ...state, orders: [...state.orders, name], error: '' };
                else if (how === 'return') { state = { ...state, error: days[name] + ' is full' }; note('second ' + (i + 1) + ': the state has an error' + (i + 1 < names.length ? ', but the queue is not empty' : '')); }
                else if (how === 'list') state = { ...state, error: '', refused: [...state.refused, name] };
                else { G.put($('.qu-list'), '(error boundary in place of the form)'); G.put($('.qu-msg'), 'Something went wrong'); $('.qu-msg').classList.add('is-bad'); const rest = names.slice(i + 1); G.put($('.qu-read'), 'Ordered at the bakery: ' + (state.orders.join(', ') || 'nothing') + '. Never sent: ' + (rest.join(', ') || 'nothing') + '. The page shows neither.'); return; }
                next(i + 1);
              }, 1000);
            }
            next(0);
          }
          function clear() { run++; G.put($('.qu-log')); screen([], ''); G.put($('.qu-read'), 'Send the orders.'); }
          $('.qu-all').addEventListener('click', () => send(['Juno', 'Wim', 'Tilly'])); $('.qu-last').addEventListener('click', () => send(['Juno', 'Tilly', 'Wim']));
          $('.qu-how').addEventListener('change', clear); clear();
        },
        read: 'With "returns { error }" the message depends on luck: if Wim is last, you see it, and if Tilly comes after Wim in the queue, you do not. The list shows it in both cases. The model was compared with React 19.3.1 for these cases, and the screens and times were the same.'
      }
    ],
    mistakes: [
      { wrong: 'The action returned an error, so the form keeps its text.', right: 'For React the action has ended normally, and the fields are reset. Return the values and put them into `defaultValue`.' },
      { wrong: 'I use controlled fields, so the reset does not concern me.', right: 'Controlled text fields keep their text. A controlled select, checkbox or radio button jumped back on the screen in React 19.3.1, while the state did not.' },
      { wrong: 'I call `useFormStatus` at the top of my form component.', right: 'There it is always `pending: false`. Call it in a component that is rendered inside the form.' },
      { wrong: 'For "Saturday is full" I throw an error.', right: 'Then the error boundary takes the place of the form, and the text is lost. Return what can happen on a normal day.' },
      { wrong: 'The button is `disabled`, so there can be no double order.', right: 'It stops a double click, and it loses the keyboard focus. The guarantee belongs on the server.' },
      { wrong: '`useOptimistic` takes care of failures.', right: 'It only takes the guess away. The reason must come from your state, and it must be announced.' },
      { wrong: 'The form works in my test, so we are done.', right: 'Test the refusal, then a second submit without loading the page, with the keyboard, and with late JavaScript. Then watch how often orders are refused or sent twice.' }
    ],
    say: [
      'With a function as `action`, React does what I used to write by hand. The browser checks the fields, `onSubmit` runs, then React copies the fields into a FormData and calls my function inside a transition. When it has ended, the uncontrolled fields are reset.',
      '`useActionState` keeps what the action returns. The action gets the previous state first and the FormData second. I return expected refusals, such as "Saturday is full", and throw only real faults, because a thrown error replaces the form with the error boundary. A returned error also resets the form, so I return the typed values and use them as `defaultValue`.',
      'Several submits are queued, and the screen changes only when the queue is empty. An error in the middle can be overwritten. So I block the second submit with `aria-disabled`, which keeps the focus, and leave the real protection against double orders to the server.',
      '`useFormStatus` must be called inside the form, so it lives in my button. `useOptimistic` shows a guess until the transition ends. React takes it away, but the explanation is my work: focus on the invalid field, or a text in an alert. And I test a refusal with a second submit after it.'
    ],
    follow: [
      ['How is `useActionState` different from `useReducer`?', 'Both take a function that gets the old state and returns the new one. The function of `useReducer` must be pure and immediate. The one of `useActionState` may talk to a server, and StrictMode does not call it twice. The price is the queue. For many rules while typing, a reducer is still the better tool, because nothing should wait there.'],
      ['Can you use `useActionState` without a form?', 'Yes. The function that you get back accepts any argument, so a button "One more cake" can call it. But then you must start the transition yourself: `startTransition(() => send(1))`. Otherwise `isPending` does not work, and React says so in development.'],
      ['`isPending` or `useFormStatus`: which one do you take?', 'In the component that has the hook, `isPending` is the shortest way. `useFormStatus` is for parts that know nothing about this form, such as a button from a design system. And `isPending` belongs to the action, `useFormStatus` to one form. If two forms use the same action, only the one that was sent reports `pending`.'],
      ['Do you still need validation in the browser?', 'Yes, for speed and friendliness. `required` and `max` cost nothing and also work without React. But their messages look different in each browser, so we show our own texts from `check`. The price is a check in two places. A shared function keeps them the same, and the server has the last word.'],
      ['Can you cancel an action that is running?', 'React has no button for this. You can create an `AbortController` and give its signal to your `fetch`. Then catch the abort in the action and **return** the previous state, or the rest of the queue is thrown away. The bakery may already have the order: to cancel a request is not to cancel a cake.']
    ],
    quiz: [
      ['The action returns `{ error: "Saturday is full" }`. Does React reset the text fields?', 'Yes. Returning is a normal end. Only a thrown error prevents the reset, and then the boundary takes the form away.'],
      ['A colleague writes `async function order(formData)` for `useActionState` and sees "formData.get is not a function". Why?', 'The first argument is the previous state. The `FormData` comes second: `order(previous, formData)`.'],
      ['Juno, Wim and Tilly are sent within 200 ms, one second each. When does the real list appear?', 'After three seconds, for all of them together. The queue runs one after the other, and React draws the result at the end.'],
      ['During the wait another cake is added to the real list. What happens to the guess with a reducer?', 'React runs the reducer again with the new list. You see the new cake and, on top, the guess.'],
      ['`pending` is always `false`, although the action takes a second. Where do you look first?', 'At the place of the call. If the component renders the form itself, or stands outside of it, the hook finds no form above.'],
      ['The bakery fails to answer twice, and the alert is read out only once. Why?', 'The text is the same, so nothing changes in the page. Empty it while the form is pending.'],
      ['JavaScript is switched off, and the action is a function in the browser. What does the button do?', 'Nothing. Only a server function together with a framework can receive the form then.']
    ],
    takeaways: [
      '`<form action={fn}>` gives your function a copy of the fields, inside a transition.',
      'After every action that does not throw, the form is reset, also after a returned error.',
      'Return the typed values, use them as `defaultValue`, and give a `select` a `key`.',
      'Return what can happen on a normal day, and throw only real faults.',
      '`useActionState` queues submits, and an error in the middle can be overwritten.',
      '`useFormStatus` sees only the form above the component that calls it.',
      'A guess lives as long as its transition, and the reason for a refusal is your work.',
      'Move the focus to the invalid field, and announce the rest in an alert that was there before.'
    ],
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
      ['MDN: the alert role', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/alert_role']
    ],
    portal: {
      good: [
        '`<form action={fn}>` calls your function with a FormData inside a transition and resets the fields afterwards, also after a returned error: return the typed values and use them as `defaultValue`.',
        '`useActionState` calls the action with (previous, formData) and queues submits; `useFormStatus` works only in a child of the form; `useOptimistic` shows a guess until the transition ends.'
      ],
      code: { lang: 'jsx', tags: ['react', 'forms', 'useActionState'], src: "const [state, sendOrder] = useActionState(orderCake, start);\n\n<form action={sendOrder}>\n  <input name=\"name\" defaultValue={state.values.name} />\n  <OrderButton /> {/* calls useFormStatus */}\n</form>" }
    }
  });
})();
