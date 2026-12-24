(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // A drawn switch: 52 by 28, thumb 20. `end` is true when the thumb is at the far side.
  const sw = (x, y, on, end = on) => `<rect class="${on ? 'f-blue' : 'f-grey'}" x="${x}" y="${y}" width="52" height="28" rx="14"/><circle class="${on ? 'f-blue' : 'f-grey'}" cx="${x + (end ? 38 : 14)}" cy="${y + 14}" r="10"/>`;
  // One stepper frame: the two settings on the phone, and what the server has stored.
  const row = (y, name, on, word) => `${T(30, y + 19, name, 'd-bold')}${sw(180, y, on)}${T(244, y + 19, word, S)}`;
  const fr = (n, l, a, server, note, k = 'd-dim') => `${T(30, 22, 'the phone', 'd-dim')}${T(560, 22, 'the server has stored', 'd-dim d-mid')}
    ${row(36, 'Night light', l[0], l[1])}${row(84, 'Sound alarm', a[0], a[1])}${B(470, 36, 180, 78, 'f-green', [`night light: ${server[0]}`, M], [`sound alarm: ${server[1]}`, M])}
    ${n}${B(30, 134, 620, 36, 'f-none d-dash', [note, k])}`;
  const send = (x1, x2, label, c = '') => `${A(`M${x1} 62 H${x2}`, c)}${T((x1 + x2) / 2, 54, label, S + ' d-mid')}`;

  registerGuide('toggle-switch', {
    schema: 2,
    id: 'toggle-switch', track: 'machine', order: 2, level: 'Easy',
    title: 'Toggle Switch',
    concepts: ['react', 'accessibility', 'forms', 'css', 'machine coding'],
    build: {
      time: '15 min',
      needs: [
        'Turns on and off by click, Space and Enter',
        'Uses role="switch" or a real checkbox',
        'Disabled state',
        'Visible focus and a label'
      ]
    },
    verified: '2026-12-24',
    goal: 'An app for a baby monitor has two settings: a night light in the child\'s room and a sound alarm that rings the phone. By the end of this guide you will be able to build the switch for them in React, choose between a button and a real checkbox, give it a name and a description, handle keys, disabled and saving to a server, and keep it visible for people with other settings.',
    question: ['Toggle Switch.'],
    ask: [
      'Build a switch that works with **click**, **Space** and **Enter**.',
      'Would you use a **button** with `role="switch"` or a real **checkbox**? Why?',
      'What should happen if **saving** the setting fails?',
      'When is a switch the **wrong** control?'
    ],
    plain: 'A little on and off control that looks like the one on a phone. It must say what it is for, say whether it is on, and really do it when pressed.',
    expects: [
      'That you start from an element that the browser already **knows**.',
      'That you say `aria-checked` or the checkbox state holds on and off, **not** the label.',
      'That the label and the focus ring are there, and `disabled` really stops the control.',
      'That you know what a **form** receives.',
      'That you handle a **slow or failing** save.'
    ],
    words: [
      ['Switch', 'A control with two states, on and off, whose effect starts at once.'],
      ['Checkbox', 'A control with two states, checked and not checked, usually sent later with a form.'],
      ['Role', 'What a screen reader calls an element, such as button, checkbox or switch.'],
      ['`role="switch"`', 'The ARIA role that says: this is an on and off control.'],
      ['`aria-checked`', 'The attribute that tells a screen reader whether a custom switch is on.'],
      ['Accessible name', 'The words that a screen reader uses for a control, here "Night light".'],
      ['Description', 'Extra text read after the name, joined with `aria-describedby`.'],
      ['Track and thumb', 'The long rounded background and the round knob that moves along it.'],
      ['Focus ring', 'The outline around the element that will receive the next key press.'],
      ['Forced colours', 'A system mode, such as Windows High Contrast, that replaces your colours with a few chosen ones.'],
      ['Reduced motion', 'A system setting by which people ask for less movement on screen.'],
      ['Right-to-left', 'Writing that runs from right to left, such as Arabic or Hebrew, where layouts are mirrored.'],
      ['Optimistic update', 'Showing the new state before the server has confirmed it.'],
      ['Implicit submission', 'Pressing Enter in a form field sends the whole form.']
    ],
    prereqs: [['react-basics', 'state, props and events in React'], ['html-forms', 'labels, checkboxes and what a form sends'], ['accessibility-basics', 'names, roles and keyboard use']],
    analogy: {
      title: 'the light switch and the order form',
      paras: [
        'A light switch on the wall does its job the moment you press it. You do not press a button called "Save" afterwards. The sticker above it says "Night light", and it does not change to "Light is on" when you press. The position of the switch tells you whether it is on.',
        'A paper order form is different. You tick boxes, look them over, and nothing happens until you hand the form in. A tick box is a **choice for later**. A switch is an **action now**. When you hesitate between them, ask whether pressing it should change something at once.'
      ]
    },
    figures: [
      {
        id: 'anatomy', viewBox: '0 0 720 230', title: 'The parts of the switch and what is read out',
        desc: 'A visible label "Night light" is joined to a button with role switch and aria-checked true. The button contains a track, a thumb and the word On, all hidden from screen readers. A description line is joined by aria-describedby. A screen reader gets the name Night light, the role switch, the state on, and the description.',
        caption: 'The **label** gives the name, **`aria-checked`** gives the state, and the drawing is only for the eyes.',
        svg: `${T(20, 40, 'Night light', 'd-title')}${sw(180, 24, true)}${T(244, 43, 'On', 'd-small d-text')}${L('M176 20 H276 V56 H176 Z')}
          ${T(20, 78, 'A soft light in the child’s room.', S)}
          ${[['&lt;label for&gt;', 'gives the name', 20], ['role="switch"', 'gives the role', 190], ['aria-checked="true"', 'gives the state', 360], ['aria-describedby', 'adds the hint', 530]].map(([a, b, x]) => B(x, 100, 170, 54, 'f-grey', [a, M + ' d-small'], [b, S])).join('')}
          ${A('M360 156 V172')}${B(110, 176, 500, 44, 'f-green', ['"Night light, switch, on. A soft light in the child’s room."', 'd-small d-text'])}`
      },
      {
        id: 'which', viewBox: '0 0 720 220', title: 'Switch or checkbox?',
        desc: 'On the left, a switch for the night light: pressing it turns on the light at once, with no save button. On the right, a checkbox "Send me the weekly report" in a form with a Save button: ticking it does nothing until Save is pressed.',
        caption: 'A **switch** acts at once. A **checkbox** waits for the form.',
        svg: `${T(160, 24, 'switch: acts now', 'd-title d-mid')}${T(540, 24, 'checkbox: waits', 'd-title d-mid')}${L('M356 10 V210')}
          ${T(30, 74, 'Night light', 'd-bold')}${sw(150, 55, true)}${A('M210 70 H256', '-good')}${B(262, 52, 84, 38, 'f-yellow', ['light on', 'd-small d-text'])}${T(175, 130, 'no Save button', 'd-good d-mid')}
          <rect class="f-blue" x="390" y="58" width="22" height="22" rx="4"/><path class="d-line" d="M395 70 l5 5 l8 -10"/>${T(424, 74, 'Send me the weekly report', 'd-bold')}${B(390, 110, 110, 38, 'f-blue', ['Save', 'd-bold'])}${A('M502 129 H556')}${B(562, 110, 140, 38, 'f-grey', ['now it counts', 'd-small d-text'])}${T(540, 182, 'ticking alone changes nothing', S + ' d-mid')}`
      },
      {
        id: 'name', viewBox: '0 0 720 210', title: 'The name stays, the state changes',
        desc: 'At the top a wrong design: the label changes from "Turn on night light" to "Turn off night light", so a screen reader reads contradictory words such as "Turn off night light, switch, on". At the bottom the right design: the label is always "Night light" and only the state changes between off and on.',
        caption: 'Never put the state or the action into the **label**. It is already in the state.',
        svg: `${T(12, 24, 'wrong: the label changes', 'd-bad')}${B(12, 34, 340, 40, 'f-red', ['"Turn on night light", switch, off', 'd-small d-text'])}${B(368, 34, 340, 40, 'f-red', ['"Turn off night light", switch, on', 'd-small d-text'])}${T(360, 96, 'on and off are said twice, and they seem to fight', 'd-dim d-mid')}
          ${T(12, 132, 'right: one name', 'd-good')}${B(12, 142, 340, 40, 'f-green', ['"Night light", switch, off', 'd-small d-text'])}${B(368, 142, 340, 40, 'f-green', ['"Night light", switch, on', 'd-small d-text'])}${A('M354 162 H366', '-good')}${T(360, 202, 'only the state changes', S + ' d-mid')}`
      },
      {
        id: 'saving', viewBox: '0 0 720 250', title: 'The life of one change',
        desc: 'A switch is saved as off. A press asks for on: the switch shows on at once and is busy. If the server says yes, it is saved as on. If the server fails, it goes back to off and a message says that it could not be saved. While busy, further presses are ignored.',
        caption: 'Show the wish **at once**, but keep the truth, and go back to it if the server says no.',
        svg: `${B(12, 90, 190, 66, 'f-grey', ['saved: off', 'd-bold'], ['shows off', S])}${A('M204 123 H262')}${T(233, 114, 'press', S + ' d-mid')}
          ${B(268, 90, 190, 66, 'f-yellow', ['wanted: on', 'd-bold'], ['shows on, busy', S])}${A('M462 108 L524 62', '-good')}${A('M462 138 L524 192', '-bad')}
          ${B(530, 28, 178, 66, 'f-green', ['saved: on', 'd-bold'], ['server said yes', S])}${B(530, 158, 178, 66, 'f-red', ['saved: off', 'd-bold'], ['"could not save"', S])}
          ${T(363, 186, 'more presses: ignored', S + ' d-mid')}`
      },
      {
        id: 'rtl', viewBox: '0 0 720 200', title: 'On in left-to-right and in right-to-left pages',
        desc: 'Two switches drawn twice. In a left-to-right page, off has the thumb on the left and on has it on the right. In a right-to-left page it is mirrored: off has the thumb on the right and on has it on the left. The thumb is placed with inset-inline-start, so the mirroring happens by itself.',
        caption: '`inset-inline-start` means "from the **start** side", so it flips when the writing direction flips.',
        svg: `${T(120, 28, 'dir="ltr"', 'd-title d-mid')}${T(520, 28, 'dir="rtl"', 'd-title d-mid')}${L('M320 10 V190')}
          ${T(30, 84, 'off', S)}${sw(90, 66, false)}${T(30, 140, 'on', S)}${sw(90, 122, true)}${T(164, 84, 'start', S)}${T(164, 140, 'end', S)}
          ${T(430, 84, 'off', S)}${sw(490, 66, false, true)}${T(430, 140, 'on', S)}${sw(490, 122, true, false)}${T(564, 84, 'start', S)}${T(564, 140, 'end', S)}
          ${T(120, 176, '2px from start, then 26px', S + ' d-mid')}${T(520, 176, 'the same CSS, mirrored', S + ' d-mid')}`
      }
    ],
    steppers: [{
      id: 'save', viewBox: '0 0 720 180', title: 'Two settings, one failure',
      desc: 'Seven frames with the two switches on the phone and the values on the server. The night light is turned on and saved. A second press while saving is ignored. Then the sound alarm is turned off, the server fails, and the switch goes back to on with a message.',
      svg: `<g class="step-frame" data-caption="Step 1: the page opens. The night light is off and the sound alarm is on, and the phone shows what the server has stored.">${fr('', [false, 'Off'], [true, 'On'], ['off', 'on'], 'nothing is waiting')}</g>
        <g class="step-frame" data-caption="Step 2: the parent presses Night light. The switch moves to On at once, and the request goes to the server. The server still says off.">${fr(send(300, 460, 'save: on'), [true, 'On (saving)'], [true, 'On'], ['off', 'on'], 'status: Night light: saving', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 3: they press it again before the answer arrives. The switch is busy, so this press does nothing. No second request is sent.">${fr('', [true, 'On (saving)'], [true, 'On'], ['off', 'on'], 'second press ignored', 'd-dim')}</g>
        <g class="step-frame" data-caption="Step 4: the server answers yes. The new value is stored, and the switch is no longer busy. The phone and the server agree.">${fr(A('M460 62 H300', '-good'), [true, 'On'], [true, 'On'], ['on', 'on'], 'saved', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 5: now they turn the Sound alarm off. The switch shows Off at once, but the server still has on.">${fr(A('M300 110 H460'), [true, 'On'], [false, 'Off (saving)'], ['on', 'on'], 'status: Sound alarm: saving', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: the server cannot be reached. The request fails, and the server keeps its old value.">${fr(`${A('M300 110 H400', '-bad')}${T(430, 116, '✕', 'd-bad d-mid')}`, [true, 'On'], [false, 'Off (saving)'], ['on', 'on'], 'the request failed', 'd-bad')}</g>
        <g class="step-frame" data-caption="Step 7: the switch goes back to On, the truth, and a message says: Could not save. Sound alarm is still on. The parent does not believe that the alarm is off.">${fr('', [true, 'On'], [true, 'On'], ['on', 'on'], 'alert: Could not save. Sound alarm is still on.', 'd-bad')}</g>`
    }],
    bigPicture: [
      'A switch is a small part with a big promise: what you see is what is true. If it shows "off" while the alarm is still on, or "on" while nothing was saved, a parent believes something false. So the drawing is the easy half. The other half is the role, the state, the name and the truth about saving.',
      { figure: 'anatomy' },
      'Start with an element that the browser already understands. A `<div>` with a click handler has no focus, no keys and no meaning. A `<button>` or a checkbox gives you focus and Space for free. Then you add the role `switch`, and you draw on top of it.'
    ],
    stepsIntro: ['The plan for fifteen minutes: the button with its role and state (3 minutes), label and description (2), the CSS with focus and disabled (4), the checkbox version (2), saving and failure (3), and one test (1). If time runs short, say which you leave out, and keep the name, the keys and the focus ring.'],
    steps: [
      {
        title: 'decide whether it is a switch at all',
        body: [
          { figure: 'which' },
          'Use a switch when the change takes effect **at once**: the night light starts to glow, the alarm stops ringing. Use a checkbox when it is one of several choices that are confirmed later with a button.',
          'Do not use a switch for something that cannot be undone, or that costs money. "Delete recordings" is a button, maybe with a question first. And do not use it for a choice between two named things, such as "Celsius or Fahrenheit". Use two radio buttons then, because "off" would have no clear meaning.'
        ]
      },
      {
        title: 'start with a button',
        body: [
          'Write `<button type="button" role="switch" aria-checked={checked}>`. The `type="button"` matters: without it, a button inside a form sends the form. Inside the button, draw the track and the thumb as empty spans, and write the words "On" and "Off" next to them. Mark the drawing and the words with `aria-hidden`, so the screen reader does not hear the state twice.',
          'The values come from the page, so the first thing to say is what the props are: `label`, `checked`, `onChange`, and `disabled` if the setting can be unavailable. There is no `defaultChecked` on the button version, because the page is the one that knows the truth.',
          'You may also meet the **toggle button**, a button with `aria-pressed`, such as the "Mute" button of a video player. The W3C says that switches, checkboxes and toggle buttons can often stand in for each other. Pick the one whose words match the picture: a pressed or not pressed button that looks like a button, or an on or off control that looks like a switch. Never give one element both `aria-pressed` and `role="switch"`.',
          'A button reacts to Enter and Space by itself and turns them into a click. So you need **no key handler at all**. You only handle `onClick`, and you call `onChange(!checked)`.',
          { table: { title: 'What each element gives you', head: ['Element', 'Focus', 'Space', 'Enter'], rows: [['`<button role="switch">`', 'Built in', 'Turns it', 'Turns it'], ['`<input type="checkbox" role="switch">`', 'Built in', 'Turns it', 'Does not turn it; in a form it sends the form'], ['`<div role="switch">`', 'Only with `tabIndex`', 'Only with your code', 'Only with your code']], note: 'Tried in headless Chrome 159. The W3C pattern requires Space and calls Enter optional.' } }
        ]
      },
      {
        title: 'give it a name and a description',
        body: [
          'A `<label htmlFor={id}>` joined to the button gives it the name "Night light", and pressing the words also presses the button. This was checked in the accessibility tree of Chrome. Keep the label visible. Somebody who uses voice control says the words they see, "click Night light", so a hidden name that differs from the visible words would not be found. If a design shows only a picture, add the name with `aria-label` and use the words a person would guess. Join a short explanation with `aria-describedby`, so it is read after the name. In a group of settings, wrap them in a `<fieldset>` with a `<legend>` such as "Baby monitor".',
          { figure: 'name' },
          'The W3C pattern says it plainly: the label must **not** change when the state changes. "Turn off night light" together with the state "on" is confusing. If the design asks for words such as "On" and "Off", show them as decoration, hidden from the screen reader, and keep the name the same.',
          { callout: { kind: 'warn', paras: ['The exact words a screen reader says for a switch differ between programs. They were not tested with a real screen reader for this guide, so the sentences above are a typical form, not a promise.'] } }
        ]
      },
      {
        title: 'draw it so that it survives other settings',
        body: [
          'The track is 52 by 28 pixels and the thumb 20. The button around them is at least 44 pixels high, so a finger can hit it. Colour is not the only sign of the state: the thumb moves, and the word says it. Keep the grey of the off track clearly different from the page.',
          { figure: 'rtl' },
          'Place the thumb with `inset-inline-start`, not with `left` or `translateX`. In a right-to-left page "start" is the right side, so the switch mirrors itself. `translateX` moves to the right in both directions, and then the thumb leaves the track.',
          { list: ['**Focus**: a 3px outline with `:focus-visible`, so keyboard users see it and mouse users are not bothered.', '**Disabled**: `:disabled` and `[aria-disabled="true"]` look dim.', '**Reduced motion**: put the `transition` inside `@media (prefers-reduced-motion: no-preference)`, so it is only added for people who did not ask for less movement.', '**Forced colours**: your background colours are replaced, so a thumb made only of background could vanish. Inside `@media (forced-colors: active)`, use system colours such as `ButtonText`, `Highlight` and `HighlightText`, which are kept.'] },
          'The forced colours rules follow the description by MDN. They were not tried on a real high contrast system.',
          'A disabled setting raises a question: **why** is it off limits? If the sound alarm cannot be used because the phone does not allow notifications, say so in the description, "Allow notifications in your phone settings first". A grey control without a reason looks like a broken one. A disabled control is left out of the Tab order, so a keyboard user will not find it by tabbing. When it matters that people find it, use `aria-disabled` and ignore the press, as for the busy state.'
        ]
      },
      {
        title: 'know the real checkbox version',
        body: [
          'A real checkbox with `role="switch"` is just as good an answer. The role changes only the words that are read. The checked state comes from the checkbox itself, so you do **not** add `aria-checked`. It works inside forms and even before JavaScript has loaded.',
          'Its `appearance: none` removes the default drawing, and the thumb is a `::before` element. This worked in the Chrome used for testing, and is common practice, but browsers are not required to draw pseudo-elements on form controls, so test the ones you support.',
          'One thing is missing: Enter does not turn a checkbox, and inside a form it sends the form. To meet the task "Space and Enter", add a `keydown` handler for Enter that prevents the default and clicks the box. Say that this is different from native behaviour, and ask whether the interviewer wants it.',
          { table: { title: 'What does a form receive?', head: ['Control', 'On', 'Off or disabled'], rows: [['Checkbox with `name`', '`nightLight=on`', 'Nothing at all'], ['Button with `role="switch"`', 'Nothing: buttons send no value here', 'Nothing'], ['Button plus hidden input', 'Your value', 'Your value, unless you disable the input too']], note: 'An unchecked checkbox is not sent, so the server must read "missing" as "off".' } },
          { callout: { kind: 'version', paras: ['Safari has an attribute of its own, `<input type="checkbox" switch>`, which draws a native switch. According to webstatus.dev it is available in Safari 17.4 and newer, and in no other engine, so it is not yet something to build on alone.'] } }
        ]
      },
      {
        title: 'keep it controlled and honest about saving',
        body: [
          { figure: 'saving' },
          'The switch gets `checked` and `onChange` from outside and keeps no state of its own. The page decides what is true. A small hook, `useSavedSetting`, holds two things: the value that the server has **saved**, and the value that is **wanted** while a request is on its way.',
          'A press shows the wish at once. This is an optimistic update. If the request fails, the switch returns to the saved value and a message says that it did not work. React 19 also offers `useOptimistic` for this, together with a transition.',
          'While the request is running, the switch is **busy**: it gets `aria-disabled` and ignores presses. We do not use `disabled`, because a focused button that becomes disabled loses the focus in Chrome, and the person who pressed it would be thrown off the switch.',
          { stepper: 'save' }
        ]
      },
      {
        title: 'say the result, and test it',
        body: [
          'The waiting text goes into an element with `role="status"`, and a failure into one with `role="alert"`, which is announced more urgently. Both elements stay in the page and only their text changes.',
          'The tests use the role and the name: `getByRole("switch", { name: "Night light" })`. They click, press Space and Enter, try a disabled switch, and let the save fail on purpose with a promise that the test rejects by hand. A test with a real keyboard in a browser is still worth a minute, because jsdom does not draw anything.',
          { ordered: ['Press Tab: is the focus ring clearly visible on both the off and the on state?', 'Press Space, then Enter: does each press change the state exactly once?', 'Zoom the page to 200%: does the label still sit next to its switch?', 'Set the text direction to right-to-left: does the thumb stay inside the track?', 'Turn on reduced motion in the system: does the thumb jump instead of slide?'] },
          'For the interview, say this list even if you only have time for the first two points. It shows that you know the switch is finished when it works for people with different settings, not when it slides nicely on your own screen.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What to say while you type' },
      { ordered: ['"It takes effect at once, so it is a switch and not a checkbox."', '"I use a button, so Space and Enter work by themselves."', '"The name stays the same, and `aria-checked` holds the state."', '"The switch is controlled; the page owns the saving."', '"While saving it is busy, not disabled, so focus stays."'] }
    ],
    staffIntro: 'A staff-level answer talks about what happens when the switch controls something real.',
    staffPoints: [
      { title: 'What the server says is the truth', body: [
        'Two parents may use the app on two phones. A switch that was right when the page opened can be wrong an hour later. Fetch the settings again when the page becomes visible, or let the server push changes. Send the wanted value ("on"), not "toggle": a toggle that arrives twice undoes itself.'
      ] },
      { title: 'Some settings must not be quiet', body: [
        'Turning off a sound alarm can have serious effects. Keep it a switch, but show a lasting message on the page while it is off, and think about a question before turning it off. Such a question belongs to the person who designs the product; say that you would raise it.'
      ] },
      { title: 'One component, several shapes', body: [
        'In a design system, offer the checkbox version for forms and the button version for actions, with the same props for label and description. Do not allow a switch without a name: make `label` required, and if a design hides it visually, keep it for screen readers with a visually hidden style.'
      ] },
      { title: 'Server rendering and the first press', body: [
        'With server rendering, a button switch does nothing until React has taken over the page, although it looks ready. A checkbox in a real form still reacts and can still be sent. If the page must work before the script arrives, use the checkbox inside a form.'
      ] }
    ],
    walks: [
      { label: 'switch.jsx: a button version and a checkbox version', lang: 'jsx', code: "import { useId } from 'react';\nimport './switch.css';\n\n// Version 1: a button that says it is a switch.\nexport function Switch({ label, description, checked, onChange,\n                         disabled = false, busy = false }) {\n  const id = useId();\n  const descriptionId = description ? `${id}-description` : undefined;\n\n  return (\n    <div className=\"setting\">\n      <label htmlFor={id}>{label}</label>\n      <button id={id} type=\"button\" role=\"switch\" className=\"switch\"\n        aria-checked={checked} aria-describedby={descriptionId}\n        disabled={disabled} aria-disabled={busy || undefined}\n        onClick={() => { if (!busy) onChange(!checked); }}>\n        <span className=\"switch-track\" aria-hidden=\"true\">\n          <span className=\"switch-thumb\" />\n        </span>\n        <span className=\"switch-word\" aria-hidden=\"true\">\n          {checked ? 'On' : 'Off'}\n        </span>\n      </button>\n      {description && <p id={descriptionId}>{description}</p>}\n    </div>\n  );\n}\n\n// Version 2: a real checkbox that says it is a switch. Good inside a form.\nexport function CheckboxSwitch({ label, description, ...inputProps }) {\n  const id = useId();\n  const descriptionId = description ? `${id}-description` : undefined;\n\n  return (\n    <div className=\"setting\">\n      <label htmlFor={id}>{label}</label>\n      <input {...inputProps} id={id} type=\"checkbox\" role=\"switch\"\n        className=\"switch-box\" aria-describedby={descriptionId}\n        onKeyDown={event => {\n          if (event.key !== 'Enter') return;\n          event.preventDefault(); // or Enter sends the form\n          event.currentTarget.click();\n        }} />\n      {description && <p id={descriptionId}>{description}</p>}\n    </div>\n  );\n}",
        notes: [
          'The button has no key handler. The browser turns Enter and Space into a click.',
          '`disabled` really stops the button. `aria-disabled` only says so, and the handler checks `busy` itself.',
          'The words "On" and "Off" are hidden from screen readers, because `aria-checked` already says it.',
          'The checkbox passes its other props on, so it can be controlled with `checked` and `onChange`, or uncontrolled with `defaultChecked`.',
          '`useId` keeps the ids different when there are many switches.'
        ] },
      { label: 'switch.css: track, thumb, focus and two media queries', lang: 'css', code: ".switch { display: inline-flex; align-items: center; gap: 8px;\n  min-height: 44px; border: 0; background: none; font: inherit; cursor: pointer; }\n.switch-track, .switch-box { position: relative; display: inline-block;\n  width: 52px; height: 28px; border: 2px solid #555; border-radius: 14px;\n  background: #fff; box-sizing: border-box; }\n.switch-box { appearance: none; margin: 0; cursor: pointer; }\n.switch-thumb, .switch-box::before { content: \"\"; position: absolute;\n  top: 2px; inset-inline-start: 2px; width: 20px; height: 20px;\n  border-radius: 50%; background: #555; }\n\n[aria-checked=\"true\"] .switch-track,\n.switch-box:checked { background: #1d4ed8; border-color: #1d4ed8; }\n[aria-checked=\"true\"] .switch-thumb,\n.switch-box:checked::before { inset-inline-start: 26px; background: #fff; }\n\n.switch:focus-visible, .switch-box:focus-visible {\n  outline: 3px solid #1d4ed8; outline-offset: 2px; }\n.switch:disabled, .switch[aria-disabled=\"true\"],\n.switch-box:disabled { opacity: 0.5; cursor: default; }\n\n@media (prefers-reduced-motion: no-preference) {\n  .switch-thumb, .switch-box::before { transition: inset-inline-start 0.15s; }\n}\n\n@media (forced-colors: active) {\n  .switch-track, .switch-box { border-color: ButtonText; }\n  .switch-thumb, .switch-box::before { background: ButtonText; }\n  [aria-checked=\"true\"] .switch-track, .switch-box:checked {\n    background: Highlight; border-color: Highlight; }\n  [aria-checked=\"true\"] .switch-thumb, .switch-box:checked::before {\n    background: HighlightText; }\n}",
        notes: [
          'The thumb position is 2px when off and 26px when on: 52 minus 20 minus two borders of 2 minus 2 of space.',
          'The state is styled from `aria-checked` and `:checked`, so the picture can never disagree with what is read.',
          'The animation is added only for people who did not ask for reduced motion.',
          'In forced colours, only system colour names survive.'
        ] },
      { label: 'settings-page.jsx: saving, waiting and failing', lang: 'jsx', code: "import { useState } from 'react';\nimport { Switch } from './switch';\n\nexport function useSavedSetting(initial, save) {\n  const [saved, setSaved] = useState(initial);\n  const [wanted, setWanted] = useState(null); // not null while saving\n  const [error, setError] = useState(false);\n\n  async function change(next) {\n    setWanted(next);\n    setError(false);\n    try {\n      await save(next);\n      setSaved(next);\n    } catch {\n      setError(true);\n    } finally {\n      setWanted(null);\n    }\n  }\n\n  const busy = wanted !== null;\n  return { checked: busy ? wanted : saved, busy, error, change };\n}\n\nfunction SavedSwitch({ label, description, initial, save }) {\n  const { checked, busy, error, change } = useSavedSetting(initial, save);\n  return (\n    <>\n      <Switch label={label} description={description}\n        checked={checked} busy={busy} onChange={change} />\n      <p role=\"status\">{busy ? `${label}: saving` : ''}</p>\n      <p role=\"alert\">\n        {error ? `Could not save. ${label} is still ${checked ? 'on' : 'off'}.` : ''}\n      </p>\n    </>\n  );\n}\n\n// save(name, value) returns a promise, for example a PUT request.\nexport function SettingsPage({ save }) {\n  return (\n    <fieldset>\n      <legend>Baby monitor</legend>\n      <SavedSwitch label=\"Night light\"\n        description=\"A soft light in the child's room.\"\n        initial={false} save={on => save('nightLight', on)} />\n      <SavedSwitch label=\"Sound alarm\"\n        description=\"Ring this phone when the monitor hears crying.\"\n        initial={true} save={on => save('soundAlarm', on)} />\n    </fieldset>\n  );\n}",
        notes: [
          '`wanted` is `null` when nothing is being saved. Note that `false` is not `null`, so "wanted: off" works.',
          '`setSaved` runs only after the server has answered. A failure leaves it untouched, so the switch falls back.',
          'The status and alert paragraphs are always there; only their text changes.',
          '`save` is passed in, so a test can replace the network.'
        ] },
      { label: 'switch.test.jsx: keys, disabled, forms and failure', lang: 'jsx', code: "// @vitest-environment jsdom\nimport { afterEach, expect, test, vi } from 'vitest';\nimport { act, cleanup, render, screen } from '@testing-library/react';\nimport userEvent from '@testing-library/user-event';\nimport { useState } from 'react';\nimport { CheckboxSwitch, Switch } from './switch';\nimport { SettingsPage } from './settings-page';\n\nafterEach(cleanup);\n\nfunction Light(props) {\n  const [on, setOn] = useState(false);\n  return <Switch label=\"Night light\" checked={on} onChange={setOn} {...props} />;\n}\nconst get = name => screen.getByRole('switch', { name });\nconst state = el => el.getAttribute('aria-checked');\n\ntest('click, Space and Enter turn it on and off; the name stays', async () => {\n  const user = userEvent.setup();\n  render(<Light description=\"A soft light.\" />);\n  const light = get('Night light');\n  await user.click(light);\n  expect(state(light)).toBe('true');\n  await user.keyboard(' ');\n  expect(state(light)).toBe('false');\n  await user.keyboard('{Enter}');\n  expect(state(light)).toBe('true');\n  expect(get('Night light')).toBe(light);\n  await user.click(screen.getByText('Night light')); // the label works too\n  expect(state(light)).toBe('false');\n});\n\ntest('a disabled switch cannot be turned', async () => {\n  const user = userEvent.setup();\n  render(<Light disabled />);\n  await user.click(get('Night light'));\n  expect(state(get('Night light'))).toBe('false');\n});\n\ntest('the checkbox version also reacts to Enter, and sends a value', async () => {\n  const user = userEvent.setup();\n  render(<form><CheckboxSwitch label=\"Night light\" name=\"nightLight\" /></form>);\n  const box = get('Night light');\n  const sent = () => [...new FormData(box.form)];\n  expect(sent()).toEqual([]); // off: nothing at all is sent\n  await user.tab();\n  await user.keyboard('{Enter}');\n  expect(box.checked).toBe(true);\n  expect(sent()).toEqual([['nightLight', 'on']]);\n  await user.keyboard(' ');\n  expect(box.checked).toBe(false);\n});\n\ntest('a failed save puts the switch back and says so', async () => {\n  const user = userEvent.setup();\n  let fail;\n  const save = vi.fn(() => new Promise((resolve, reject) => { fail = reject; }));\n  render(<SettingsPage save={save} />);\n  const light = get('Night light');\n\n  await user.click(light);\n  expect(state(light)).toBe('true'); // shown at once\n  expect(light.getAttribute('aria-disabled')).toBe('true');\n  await user.click(light); // ignored while saving\n  expect(save).toHaveBeenCalledExactlyOnceWith('nightLight', true);\n\n  await act(async () => fail(new Error('offline')));\n  expect(state(light)).toBe('false');\n  expect(screen.getByText('Could not save. Night light is still off.')).toBeTruthy();\n});",
        notes: [
          'These four tests pass with React 19.3.1, Vitest 5.1.2 and Testing Library in jsdom.',
          'The first test also checks that the name is the same after switching.',
          'The `FormData` check shows that an unchecked box sends nothing.',
          'The last test holds the promise, looks at the busy state, then fails it.'
        ] }
    ],
    demos: [
      {
        title: 'The baby monitor settings',
        intro: 'Two working switches in plain JavaScript. Choose what the server does, then use the mouse, or Tab to a switch and press Space or Enter.',
        markup: `<div class="demo-controls"><label>Server <select class="sm-server"><option value="ok">answers after 1 second</option><option value="fail">fails after 1 second</option></select></label></div><fieldset class="sm-set"><legend>Baby monitor</legend><div class="sm-row"><label for="sm-light">Night light</label><button type="button" role="switch" id="sm-light" class="sm-sw" aria-checked="false" aria-describedby="sm-light-d"><span class="sm-track" aria-hidden="true"><span class="sm-thumb"></span></span><span class="sm-word" aria-hidden="true">Off</span></button><p id="sm-light-d">A soft light in the child\u2019s room.</p></div><div class="sm-row"><label for="sm-sound">Sound alarm</label><button type="button" role="switch" id="sm-sound" class="sm-sw" aria-checked="true" aria-describedby="sm-sound-d"><span class="sm-track" aria-hidden="true"><span class="sm-thumb"></span></span><span class="sm-word" aria-hidden="true">On</span></button><p id="sm-sound-d">Ring this phone when the monitor hears crying.</p></div></fieldset><p class="demo-readout sm-read" aria-live="polite"></p>`,
        css: '.sm-row label{font-weight:700;margin-right:10px}.sm-set .sm-sw{display:inline-flex;align-items:center;gap:8px;min-height:44px;border:0;background:none;color:inherit;cursor:pointer;vertical-align:middle}.sm-track{position:relative;display:inline-block;width:52px;height:28px;box-sizing:border-box;border:2px solid #9ca3af;border-radius:14px}.sm-thumb{position:absolute;top:2px;inset-inline-start:2px;width:20px;height:20px;border-radius:50%;background:#9ca3af}.sm-sw[aria-checked="true"] .sm-track{background:#2563eb;border-color:#2563eb}.sm-sw[aria-checked="true"] .sm-thumb{inset-inline-start:26px;background:#fff}.sm-sw[aria-disabled="true"]{opacity:.55;cursor:default}.sm-sw:focus-visible{outline:3px solid #60a5fa;outline-offset:2px}:root[data-theme="light"] .sm-track{border-color:#4b5563}:root[data-theme="light"] .sm-thumb{background:#4b5563}:root[data-theme="light"] .sm-sw[aria-checked="true"] .sm-track{border-color:#1d4ed8;background:#1d4ed8}:root[data-theme="light"] .sm-sw[aria-checked="true"] .sm-thumb{background:#fff}:root[data-theme="light"] .sm-sw:focus-visible{outline-color:#1d4ed8}@media (prefers-reduced-motion:no-preference){.sm-thumb{transition:inset-inline-start .15s}}@media (forced-colors:active){.sm-track{border-color:ButtonText}.sm-thumb{background:ButtonText}.sm-sw[aria-checked="true"] .sm-track{background:Highlight;border-color:Highlight}.sm-sw[aria-checked="true"] .sm-thumb{background:HighlightText}}',
        js(root, G) {
          const $ = s => root.querySelector(s), server = { light: false, sound: true };
          const say = t => G.put($('.sm-read'), t);
          const show = (b, on) => { b.setAttribute('aria-checked', String(on)); G.put(b.querySelector('.sm-word'), on ? 'On' : 'Off'); };
          const state = () => 'Server has: night light ' + (server.light ? 'on' : 'off') + ', sound alarm ' + (server.sound ? 'on' : 'off') + '.';
          [['light', 'Night light', $('#sm-light')], ['sound', 'Sound alarm', $('#sm-sound')]].forEach(([key, name, button]) => {
            button.addEventListener('click', () => {
              if (button.getAttribute('aria-disabled') === 'true') return;
              const next = !server[key], fails = $('.sm-server').value === 'fail';
              show(button, next); button.setAttribute('aria-disabled', 'true'); say(name + ': saving. ' + state());
              setTimeout(() => {
                if (!fails) server[key] = next;
                show(button, server[key]); button.removeAttribute('aria-disabled');
                say(fails ? 'Could not save. ' + name + ' is still ' + (server[key] ? 'on' : 'off') + '. ' + state() : name + ' saved. ' + state());
              }, 1000);
            });
          });
          say(state());
        },
        read: 'A press moves the switch at once and marks it busy, so a second press does nothing. After one second it either stays where you put it, or goes back with a message. The line also shows what the pretend server holds.'
      },
      {
        title: 'What does the form send?',
        intro: 'The same night light setting inside a real form, once as a checkbox and once as a button with a hidden input. Change them, send the form, and try Enter on the checkbox.',
        markup: `<form class="fs-form"><div class="demo-controls"><label><input type="checkbox" role="switch" class="fs-box" name="nightLight"> Night light (checkbox)</label><button type="button" role="switch" class="fs-button" aria-checked="false">Night light (button)</button><input type="hidden" class="fs-hidden" name="nightLightButton" value="off" aria-label="value of the button switch"></div><div class="demo-controls"><label><input type="checkbox" class="fs-off"> disable both switches</label><label><input type="checkbox" class="fs-enter"> Enter turns the checkbox</label><button type="submit" class="fs-send">Send</button></div></form><p class="demo-readout fs-read" aria-live="polite"></p>`,
        css: '.fs-button{min-height:44px}.fs-button[aria-checked="true"]{outline:2px solid #60a5fa;font-weight:700}:root[data-theme="light"] .fs-button[aria-checked="true"]{outline-color:#1d4ed8}.fs-box:focus-visible,.fs-button:focus-visible{outline:3px solid #60a5fa}:root[data-theme="light"] .fs-box:focus-visible,:root[data-theme="light"] .fs-button:focus-visible{outline-color:#1d4ed8}',
        js(root, G) {
          const $ = s => root.querySelector(s), box = $('.fs-box'), button = $('.fs-button'), hidden = $('.fs-hidden');
          const say = t => G.put($('.fs-read'), t);
          button.addEventListener('click', () => { const on = button.getAttribute('aria-checked') !== 'true'; button.setAttribute('aria-checked', String(on)); hidden.value = on ? 'on' : 'off'; say('Button is now ' + (on ? 'on' : 'off') + '.'); });
          box.addEventListener('change', () => say('Checkbox is now ' + (box.checked ? 'on' : 'off') + '.'));
          $('.fs-off').addEventListener('change', e => { box.disabled = button.disabled = e.target.checked; say(e.target.checked ? 'Both switches are disabled. The hidden input is not.' : 'Both switches work again.'); });
          box.addEventListener('keydown', e => { if (e.key === 'Enter' && $('.fs-enter').checked) { e.preventDefault(); box.click(); } });
          $('.fs-form').addEventListener('submit', e => { e.preventDefault(); const data = [...new FormData(e.target)].map(([k, v]) => k + '=' + v).join('&'); say('Sent: ' + data); });
          say('Nothing sent yet.');
        },
        read: 'Sent data contains nightLight=on only when the checkbox is on and enabled. The hidden input always sends nightLightButton=on or off, even when the button is disabled. Press Enter on the checkbox with the Enter box unticked and the form is sent.'
      }
    ],
    mistakes: [
      { wrong: 'A `<div>` with `onClick` and a nice animation is a switch.', right: 'It cannot be focused or used with keys, and it has no role. Start from a button or a checkbox.' },
      { wrong: 'The label should say "Turn on night light" and then "Turn off night light".', right: 'Keep one name. The state is told by `aria-checked` or by the checkbox.' },
      { wrong: 'I add `aria-checked` to my checkbox with `role="switch"`.', right: 'The checkbox already has its state. A second copy can disagree with it.' },
      { wrong: 'Buttons inside forms need nothing special.', right: 'A button without `type="button"` sends the form when pressed.' },
      { wrong: 'I move the thumb with `translateX(24px)`.', right: 'In a right-to-left page it moves out of the track. Use `inset-inline-start`.' },
      { wrong: 'I update the switch only after the server answers.', right: 'It then feels broken. Show the wish at once, mark it busy, and go back if the save fails.' },
      { wrong: 'On and off are clear from the colour alone.', right: 'Some people cannot tell the colours apart, and forced colours replace them. Move the thumb and add a word.' }
    ],
    say: [
      'The night light changes at once, so I use a switch and not a checkbox. I start with a button with type button, role switch and aria-checked, so focus, Space and Enter come from the browser.',
      'The label is a real label joined by htmlFor and never changes; a short description is joined with aria-describedby. The drawn track, thumb and the words On and Off are hidden from screen readers.',
      'The component is controlled. The page keeps the saved value, shows the wanted value while saving, marks the switch busy with aria-disabled, and goes back with an alert if the request fails.',
      'For a form I would use a real checkbox with role switch, because it sends its value by itself, and I would add Enter if the task requires it.'
    ],
    follow: [
      ['Why not only a checkbox styled as a switch, without the role?', 'It works and is honest, but a screen reader then says "checkbox, checked", which does not match what the eyes see. The role changes those words to "switch, on". It costs one attribute.'],
      ['Why `aria-disabled` while saving, and `disabled` for a setting that is not available?', 'A temporary state that begins while the person is on the control should not throw the focus away. A setting that is not available from the start can be disabled, so it is skipped when tabbing. Explain in the description why it cannot be used.'],
      ['Could the hook be replaced by `useOptimistic`?', 'Yes. `useOptimistic` shows a temporary value while a transition runs and falls back to the real value when it ends. You still need the message for a failure, and a test. The plain hook shows the idea with less to explain.'],
      ['How do you handle very quick pressing?', 'Here extra presses are ignored while saving. Another choice is to accept them all, remember only the last wish and save it after the running request ends. Do not send a "toggle" request; send the value you want.'],
      ['What about a three-way choice, such as on, off and automatic?', 'A switch has two states only, and `aria-checked="mixed"` is not allowed for it. Use radio buttons or a select, so the three choices have names.']
    ],
    quiz: [
      ['Does a `<button role="switch">` need a key handler for Enter?', 'No. A button turns Enter and Space into a click by itself.'],
      ['What does Enter on a native checkbox inside a form do, without extra code?', 'It does not turn the box. It sends the form.'],
      ['The switch is off. What does the form send for a checkbox named nightLight?', 'Nothing at all. The server must read a missing value as off.'],
      ['Which part of "Night light, switch, on" must never change?', 'The name, "Night light".'],
      ['Why not `translateX` for the thumb?', 'It moves to the right in every direction, which breaks right-to-left pages.'],
      ['The save fails. What does the switch show?', 'The saved value from the server, with a message that the change was not stored.'],
      ['Should a switch be used for "Delete all recordings"?', 'No. It is an action that cannot be undone, so it is a button, probably with a confirmation.']
    ],
    takeaways: [
      'A switch acts at once; a checkbox waits for the form.',
      'Use a button or a checkbox, never a bare `<div>`.',
      'The state is `aria-checked` or `checked`; the label stays the same.',
      'A button has Space and Enter; a checkbox has only Space.',
      'An unchecked checkbox sends nothing.',
      'While saving: show the wish, mark busy, go back on failure.',
      'Move the thumb with `inset-inline-start`.',
      'Check forced colours, reduced motion and the focus ring.'
    ],
    related: ['counter-quantity-stepper', 'html-forms', 'accessibility-basics', 'react-basics', 'controlled-vs-uncontrolled'],
    staff: [
      'Send the wanted value to the server, not "toggle".',
      'Make the label required in the design system.',
      'Treat safety settings with a visible warning.',
      'Think about the time before the script has loaded.'
    ],
    sources: [
      ['W3C ARIA APG: Switch pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/switch/'],
      ['W3C ARIA APG: Switch using HTML checkbox', 'https://www.w3.org/WAI/ARIA/apg/patterns/switch/examples/switch-checkbox/'],
      ['MDN: ARIA switch role', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/switch_role'],
      ['MDN: the forced colours media feature', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors'],
      ['MDN: prefers-reduced-motion', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion'],
      ['MDN: input type="checkbox"', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/checkbox'],
      ['React Docs: useOptimistic', 'https://react.dev/reference/react/useOptimistic'],
      ['Web platform status: switch control', 'https://webstatus.dev/features/switch-control']
    ],
    portal: {
      good: [
        'A button with `role="switch"` and `aria-checked`, or a real checkbox with the role. A real label that never changes.',
        'Show the wish at once, mark busy while saving, go back on failure. Move the thumb with `inset-inline-start`.'
      ],
      code: { lang: 'jsx', tags: ['react', 'accessibility', 'machine coding'], src: "<button type=\"button\" role=\"switch\" id={id}\n  aria-checked={checked} onClick={() => onChange(!checked)}>\n  <span aria-hidden=\"true\">{checked ? 'On' : 'Off'}</span>\n</button>" }
    }
  });
})();
