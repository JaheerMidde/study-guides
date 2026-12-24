(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // One stepper frame: what the field shows, the draft, the value the parent holds, and the price.
  const fr = (field, draft, value, price, note, k = 'd-dim', mark = '') => `${[['the field shows', field, 'f-blue'], ['draft', draft, draft === 'null' ? 'f-grey' : 'f-yellow'], ['value (parent)', value, 'f-green'], ['price', price, 'f-grey']].map(([name, v, c], i) => `${T(92 + i * 178, 22, name, 'd-bold d-mid')}${B(14 + i * 178, 34, 156, 60, c, [v, M])}`).join('')}${mark}${T(360, 130, 'status line', S + ' d-mid')}${B(60, 138, 600, 40, 'f-none d-dash', [note, k])}`;
  const range = (x0, step) => n => x0 + n * step;
  const X = range(40, 20);

  registerGuide('counter-quantity-stepper', {
    schema: 2,
    id: 'counter-quantity-stepper', track: 'machine', order: 1, level: 'Easy',
    title: 'Counter / Quantity Stepper (step, min, max)',
    concepts: ['react', 'state', 'forms', 'accessibility', 'machine coding'],
    build: {
      time: '20 min',
      needs: [
        'Plus and minus buttons that stop at min and max',
        'Typing a number, corrected when the field loses focus',
        'A parent can control the value',
        'Works with the keyboard and has labels'
      ]
    },
    verified: '2026-12-24',
    goal: 'A village bakery takes orders for bread rolls on its website. You order at least 6, at most 32, and extra rolls come in bags of 4. By the end of this guide you can build the control for that: a minus button, a number field and a plus button, in React. It will count its steps from the minimum, let people type freely, work with the keyboard, and let a parent hold the value.',
    question: ['Counter / Quantity Stepper (step, min, max).'],
    ask: [
      'Build a quantity stepper with **min**, **max** and **step**.',
      'What happens if somebody types **99** when the maximum is 32?',
      'How do you make it usable with a **keyboard** and a screen reader?',
      'How can a **parent** control the value?'
    ],
    plain: 'A small box with a minus, a number and a plus. It must never hold a number that the shop cannot sell, and it must not fight the person who is typing.',
    expects: [
      'That you ask for the **rules** first: where do the steps start, and what happens to a number that is not allowed?',
      'That typing is **not** corrected at every key.',
      'That all changes go through **one function**, so a rule lives in one place.',
      'That the control has **names**, keys and limits that a screen reader can find.',
      'That you can say which part **owns** the number.'
    ],
    words: [
      ['Stepper', 'A minus button, a number and a plus button, as in a shopping cart.'],
      ['Spinbutton', 'The name that the accessibility standard ARIA gives to a number field that can be stepped up and down.'],
      ['Min and max', 'The smallest and the largest number that the person may choose.'],
      ['Step', 'The distance between two allowed numbers. Here it is one bag of 4 rolls.'],
      ['Clamp', 'To push a number back into a range: too small becomes min, too large becomes max.'],
      ['Snap', 'To move a number to the nearest allowed one.'],
      ['Draft', 'The text in the field while somebody is still typing.'],
      ['Commit', 'To accept the draft: read it as a number, correct it and save it.'],
      ['Blur', 'The moment a field loses focus, for example when you press Tab.'],
      ['Focus', 'The element that receives the key presses at this moment.'],
      ['Controlled component', 'The parent holds the value and passes it down. The component only reports changes.'],
      ['Uncontrolled component', 'The component holds the value itself, starting from `defaultValue`.'],
      ['ARIA attribute', 'An `aria-…` word on an element that tells assistive technology what it is or what state it is in.'],
      ['Status message', 'A short text that a screen reader reads out without moving the focus, marked with `role="status"`.']
    ],
    prereqs: [['react-basics', 'state, props and events in React'], ['html-forms', 'how fields, labels and buttons work'], ['accessibility-basics', 'names, roles and focus']],
    analogy: {
      title: 'the egg boxes at the counter',
      paras: [
        'A village bakery sells rolls in a fixed way. The smallest order is a starter bag of **6**. Each extra bag holds **4**. The oven has room for **32** rolls for one customer. So you can order 6, 10, 14, 18, 22, 26 or 30. You cannot order 8 or 32, even though 32 is the limit.',
        'A good seller does not interrupt you while you are still speaking. If you say "twelve", she does not stop you after "one" and tell you that one is too little. She waits until you have finished, then she says: "Twelve is not possible, I will make it fourteen." Our control works the same way: it listens, then corrects, then tells you what it did.'
      ]
    },
    figures: [
      {
        id: 'grid', viewBox: '0 0 720 190', title: 'The numbers that can be ordered',
        desc: 'A number line from 0 to 32, drawn to scale. The allowed orders are 6, 10, 14, 18, 22, 26 and 30. They are 4 apart and start at the minimum, 6. The maximum, 32, is not one of them, so the highest order is 30.',
        caption: 'The rungs are counted from **min**, not from zero. The last rung that fits under 32 is **30**.',
        svg: `${T(360, 24, 'min 6, step 4, max 32', 'd-title d-mid')}${L(`M${X(0)} 92 H${X(32)}`)}${[0, 6, 10, 14, 18, 22, 26, 30, 32].map(n => L(`M${X(n)} 84 V100`)).join('')}
          ${[6, 10, 14, 18, 22, 26, 30].map(n => B(X(n) - 18, 48, 36, 30, n === 30 ? 'f-yellow' : 'f-green', [String(n), M])).join('')}
          ${T(X(0), 120, '0', S + ' d-mid')}${T(X(6), 120, 'min 6', 'd-good d-mid')}${T(X(30), 120, 'highest 30', 'd-warn d-mid')}${T(X(32), 38, 'max 32', 'd-bad d-end')}
          ${[10, 14, 18, 22, 26].map(n => T(X(n), 120, '+4', S + ' d-mid')).join('')}${T(360, 160, '(32 − 6) / 4 = 6.5, so only 6 whole steps fit: 6 + 6 × 4 = 30', 'd-dim d-mid')}`
      },
      {
        id: 'draft', viewBox: '0 0 720 228', title: 'Two pieces of information, one field',
        desc: 'The component keeps a draft, which is text or null, and reads the value, which is a number. The field shows the draft if there is one and the value if there is not. Typing changes only the draft. Leaving the field or pressing Enter turns the draft into an allowed number and sets the draft back to null.',
        caption: 'The field shows `draft ?? String(current)`. There is **nothing to synchronise**.',
        svg: `${B(14, 28, 190, 70, 'f-yellow', ['draft', 'd-bold'], ['"12" or null', M])}${B(14, 130, 190, 70, 'f-green', ['value', 'd-bold'], ['14', M])}${B(298, 80, 190, 70, 'f-blue', ['the field', 'd-bold'], ['draft ?? value', M])}${A('M204 63 L292 100')}${A('M204 165 L292 130')}
          ${B(536, 28, 170, 70, 'f-grey', ['typing', 'd-bold'], ['changes draft', S])}${B(536, 130, 170, 70, 'f-grey', ['blur or Enter', 'd-bold'], ['draft becomes value', S])}${A('M536 63 L492 100')}${A('M536 165 L492 130')}${T(360, 220, 'keys are never lost, because the text is kept exactly as typed', 'd-good d-mid')}`
      },
      {
        id: 'snap', viewBox: '0 0 720 224', title: 'What happens to a typed number',
        desc: 'Five typed texts and their results for min 6, step 4 and max 32. 2 becomes 6. 11 becomes 10. 12 becomes 14, because it is half way and half way goes up. 99 becomes 30. abc leaves the old value, 14.',
        caption: 'Correct first to the grid, then to the ends. **Half way goes up**, and text that is not a number changes nothing.',
        svg: `${T(120, 22, 'typed', 'd-bold d-mid')}${T(420, 22, 'rule', 'd-bold d-mid')}${T(636, 22, 'result', 'd-bold d-mid')}
          ${[['"2"', 'below the minimum', '6', 'f-green'], ['"11"', 'nearest rung: 10', '10', 'f-green'], ['"12"', 'half way: go up', '14', 'f-green'], ['"99"', 'above the last rung', '30', 'f-green'], ['"abc"', 'not a number: keep 14', '14', 'f-grey']].map(([a, b, c, k], i) => { const y = 34 + i * 37; return `${B(70, y, 100, 30, 'f-yellow', [a, M])}${A(`M172 ${y + 15} H252`)}${B(260, y, 320, 30, 'f-none', [b, S])}${A(`M582 ${y + 15} H592`)}${B(600, y, 72, 30, k, [c, M])}`; }).join('')}`
      },
      {
        id: 'keys', viewBox: '0 0 720 210', title: 'The keys of a spinbutton, starting at 14',
        desc: 'The current value is 14. Arrow Up gives 18 and Arrow Down gives 10. Page Up moves three steps to 26 and Page Down three steps to 6. Home goes to the minimum, 6, and End goes to the highest allowed number, 30.',
        caption: 'The arrows move **one bag**, Page Up and Down **three bags**, Home and End jump to the ends.',
        svg: `${B(300, 76, 120, 56, 'f-blue', ['now', S], ['14', 'd-bold d-mono'])}
          ${[['Arrow Up', '18', 440, 14, 'M420 90 L436 48'], ['Page Up', '26', 440, 86, 'M420 104 H436'], ['End', '30', 440, 158, 'M420 118 L436 166'], ['Arrow Down', '10', 110, 14, 'M300 90 L284 48'], ['Page Down', '6', 110, 86, 'M300 104 H284'], ['Home', '6', 110, 158, 'M300 118 L284 166']].map(([k, v, x, y, d]) => `${B(x, y, 170, 40, 'f-grey', [`${k}: ${v}`, 'd-bold'])}${A(d)}`).join('')}`
      },
      {
        id: 'owner', viewBox: '0 0 720 232', title: 'Who holds the number?',
        desc: 'Left, uncontrolled: the stepper keeps the number in its own state and the parent does not see it. Right, controlled: the parent keeps the number called rolls. It passes value down, and the stepper calls onChange with the wished new number. The parent decides whether to accept it.',
        caption: 'The presence of the `value` prop decides. Never keep a **second copy** of the number in the child.',
        svg: `${T(170, 24, 'uncontrolled', 'd-title d-mid')}${T(540, 24, 'controlled', 'd-title d-mid')}${L('M356 12 V220')}
          ${B(50, 100, 240, 80, 'f-blue', ['QuantityStepper', 'd-bold'], ['ownValue = 6', M])}${T(170, 206, 'the parent does not know it', S + ' d-mid')}
          ${B(420, 44, 240, 60, 'f-green', ['OrderPage', 'd-bold'], ['rolls = 14', M])}${B(420, 156, 240, 56, 'f-blue', ['QuantityStepper', 'd-bold'])}
          ${A('M470 104 V150', '-good')}${T(462, 132, 'value={14}', 'd-mono d-small d-end')}${A('M610 156 V110')}${T(618, 132, 'onChange(18)', 'd-mono d-small')}`
      }
    ],
    steppers: [{
      id: 'order', viewBox: '0 0 720 190', title: 'One order, key by key',
      desc: 'Seven frames. The page starts with 6 rolls. The person selects the field, types 1 and then 2, which stay only in the draft. On Tab the draft becomes 14. A plus press gives 18. The End key gives 30, the highest order, and the plus button is then switched off.',
      svg: `<g class="step-frame" data-caption="Step 1: the page opens. The parent holds 6 rolls. There is no draft, so the field shows the value. The minus button is already marked as disabled, because 6 is the minimum.">${fr('6', 'null', '6', '€3.00', 'empty', 'd-dim')}</g>
        <g class="step-frame" data-caption="Step 2: the person selects the text and types 1. Only the draft changes. The parent still holds 6 and the price does not move. The component does not say that 1 is too small.">${fr('1', '"1"', '6', '€3.00', 'empty', 'd-dim')}</g>
        <g class="step-frame" data-caption="Step 3: then they type 2. The field holds 12, exactly as typed. Twelve is not on the grid, but nobody corrects it yet.">${fr('12', '"12"', '6', '€3.00', 'empty', 'd-dim')}</g>
        <g class="step-frame" data-caption="Step 4: they press Tab. The field loses focus, so the draft is committed. 12 is read as a number and is half way between 10 and 14, so it snaps up to 14.">${fr('12', '"12"', '6', '€3.00', 'commit: 12 is not on the grid', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 5: the component calls onChange(14). The parent saves it, the price becomes €7.00, the draft goes back to null, and the status line says what was changed.">${fr('14', 'null', '14', '€7.00', '12 is not possible. Changed to 14 rolls.', 'd-warn')}</g>
        <g class="step-frame" data-caption="Step 6: they press the plus button once. The next rung above 14 is 18. The parent holds 18 and the status line reads it out.">${fr('18', 'null', '18', '€9.00', '18 rolls', 'd-good')}</g>
        <g class="step-frame" data-caption="Step 7: with the focus in the field they press End. The value jumps to 30, the last rung under 32. The plus button is now marked as disabled.">${fr('30', 'null', '30', '€15.00', 'empty (the field reads out the number)', 'd-dim')}</g>`
    }],
    bigPicture: [
      'A stepper looks like the smallest task in an interview, and that is the point. It is short enough to finish, and it has four traps: the numbers that are allowed, the text while somebody types, who owns the value, and the keyboard.',
      { figure: 'grid' },
      'Say the rules out loud before you write any code. "The smallest order is 6 and each step is 4, so the allowed numbers are 6, 10, 14 and so on up to 30. A typed number that is not allowed will be moved to the nearest allowed one, when the person leaves the field. Do you agree?" One sentence like this prevents a wrong design and shows that you think about the user.'
    ],
    stepsIntro: ['The plan for twenty minutes: the rules as plain functions (4 minutes), the field and the two buttons (5), typing with a draft (4), keys and ARIA (4), and a parent that controls the value (3). Say which of these you skip if time runs out, and in which order: the keys and the labels are part of the task, hold-to-repeat is not.'],
    steps: [
      {
        title: 'write the rules as small functions first',
        body: [
          'Do not put the arithmetic into the buttons. Write three pure functions outside the component: `snap` moves any number to the nearest allowed one, `stepFrom` gives the next allowed number above or below, and `parse` turns text into a number or `null`. A **pure** function only uses its inputs and returns a result, so you can test it without a page.',
          'The key idea is to count in **steps** and not in rolls. The number of steps above the minimum is `(n - min) / step`. For 12 this is 1.5. Round it to a whole number, keep it between 0 and the last step, and multiply back. The last step is the whole part of `(32 - 6) / 4`, which is 6.',
          { figure: 'snap' },
          'Why not only clamp? Clamping 99 gives 32, and 32 cannot be ordered. Why not count from zero? Then the allowed numbers would be 8, 12, 16 and so on, and the starter bag of 6 would not exist. The native `<input type="number">` also counts its steps from `min`, so you are in good company.'
        ]
      },
      {
        title: 'take care of decimals',
        body: [
          'The same bakery sells pizza dough by weight: from 0.2 kg to 2 kg in steps of 0.1. Computers store most decimals only roughly, so `0.2 + 0.1` gives `0.30000000000000004`. Without care this number appears on the page.',
          { table: { title: 'Two ways in which decimals bite', head: ['Expression', 'Result', 'What goes wrong'], rows: [['`0.2 + 0.1`', '`0.30000000000000004`', 'The page shows a long number'], ['`(0.3 - 0.2) / 0.1`', '`0.9999999999999998`', 'The whole part is 0, so 0.3 is lost'], ['`(0.5 - 0.2) / 0.1`', '`2.9999999999999996`', 'The last rung would be 0.4, not 0.5']], note: 'The fix has two parts. Round the step count to 6 places before you take the whole part, and round the final number to the decimals of `min` and `step`.' } },
          'In code the two parts are `toFixed(6)` inside `stepsFrom` and `toFixed(places)` at the end of `allowed`. The helper `decimals` reads the number of places from the text of the number. It does not work for very small numbers that print as `1e-7`, which is fine for rolls and dough. Say it, and move on. For money, store whole cents, as the order page does with 50 cents a roll.'
        ]
      },
      {
        title: 'keep the typed text apart from the number',
        body: [
          { figure: 'draft' },
          'Here is the mistake that most candidates make: they correct the number in `onChange`. Somebody wants 12 rolls, types "1", and the field jumps to 6. They type "2", the field now holds "62", and it jumps to 30. They never see 12.',
          'So keep a second state, `draft`, which holds the **text** while the person types and `null` at all other times. The field shows `draft ?? String(current)`. When the field loses focus or the person presses Enter, you commit: read the draft as a number, snap it, save it and set the draft back to `null`. You do not need an effect that copies the value into the draft, because there is no copy to update.',
          '`parse` must treat empty text as "no number". `Number("")` is 0, which would silently order the minimum. If the text is not a number, keep the old value and say so.',
          { stepper: 'order' }
        ]
      },
      {
        title: 'say what you changed',
        body: [
          'A silent correction is confusing, and for somebody who cannot see the screen it is invisible. So the component writes a short sentence in an element with `role="status"`: "12 is not possible. Changed to 14 rolls." A screen reader reads new text in such an element without moving the focus.',
          'The element must be in the page **before** the text changes, so render it always, even when it is empty. When the person uses the plus or minus button, the status says the new number, because the focus is not on the number. When they use the keys in the field, the field itself changes its value, and screen readers normally announce that, so the status stays empty to avoid saying it twice.',
          { callout: { kind: 'warn', paras: ['How a particular screen reader words these announcements, and whether it repeats the same message twice, differs between programs. It was not tested with a real screen reader for this guide.'] } }
        ]
      },
      {
        title: 'give the keys and names of a spinbutton',
        body: [
          'The W3C describes a pattern called **spinbutton**. The number field has `role="spinbutton"` with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`. The maximum you announce is 30, the highest number that can really be ordered. The arrows change the value, Home and End jump to the ends, and Page Up and Page Down may move by a bigger step.',
          { figure: 'keys' },
          'The two buttons have the names "Remove 4 rolls" and "Add 4 rolls", because "−" is not a useful name. They have `tabIndex={-1}`: a keyboard user already has the arrows, so the control is **one** Tab stop. The W3C quantity example does the same. A person using a touch screen reader or voice control can still activate the buttons. If your interviewer wants them in the Tab order, remove the `tabIndex`.',
          'Keys with Shift, Ctrl, Alt or Cmd are left alone, so selecting text with Shift and Home still works. Without Shift, Home and End change the value instead of moving the text cursor, as the pattern asks. All other keys are left to the browser.',
          { table: { title: 'A type="number" field or a role="spinbutton" text field?', head: ['Point', '`type="number"` (tried in Chrome 159)', '`type="text"` + `role="spinbutton"`'], rows: [['Role', 'Built in, spinbutton', 'You write the ARIA yourself'], ['Text while typing', '"1e" gives an empty value', 'You always get the text'], ['Letters', 'Chrome blocks most of them', 'Allowed, then rejected on commit'], ['Arrow Up from 12', 'Goes to 14, counted from min', 'Your code does this'], ['Home, Page Up', 'Value does not change', 'Your code handles them'], ['Mouse wheel', 'Changed 14 to 10 in the test', 'Nothing happens'], ['Announced maximum', '32', '30']], note: 'MDN notes that some browsers accept letters in a number field and others do not.' } },
          'Both are good answers. The native field is less code and is what MDN recommends when you do not need more. We choose the text field because we want to hold any text while typing, control the keys, and announce 30. The price is that every ARIA attribute is now your duty. The attribute `inputMode="numeric"` still brings up a number keyboard on a phone.'
        ]
      },
      {
        title: 'stop at the limits without losing focus',
        body: [
          'At 6 rolls the minus button must do nothing, and at 30 the plus button must do nothing. The HTML attribute `disabled` does this, but it has a side effect.',
          { table: { title: 'Tried in headless Chrome 159', head: ['Button', 'Focus after it becomes unusable', 'Tab reaches it'], rows: [['`disabled`', 'Moves to the page body', 'No'], ['`aria-disabled="true"`', 'Stays on the button', 'Yes, if it is in the Tab order']], note: 'Other browsers may differ. Check the ones you support.' } },
          'A person who has just pressed plus at 26 and lands on 30 would suddenly have no focused element at all, and a screen reader may lose its place. So we use `aria-disabled`, which only **says** that the button is off. Your click handler must then refuse to act, and your CSS must make it look off.',
          'Both buttons also cancel the `mousedown` default. This keeps the focus where it was, in the field, so a half-typed number is not committed by the click. The press then steps from the number you see: with "12" in the field, plus gives 14.'
        ]
      },
      {
        title: 'let a parent decide',
        body: [
          { figure: 'owner' },
          'A cart needs the number to work out the price. So the parent passes `value` and `onChange`, and the component calls `onChange` with the number that the person wants. If no `value` is passed, the component keeps its own, starting from `defaultValue`.',
          'The one rule is: in controlled mode never copy `value` into state. Read it from the props at each render. If the parent refuses the change, the field simply goes on showing the old number. If the parent passes a number that is not allowed, such as 8, the component shows it and sets `aria-invalid`, and leaves the parent data alone.',
          { list: ['Give the control a visible `<label>` joined to the field with `useId`, so two steppers never share an id.', 'Show the rules in a hint line and connect it with `aria-describedby`.', 'Make the buttons at least 44 by 44 pixels, so that they are easy to hit on a phone.', 'Style `[aria-disabled="true"]`, and check it in forced colours, where your own colours are replaced.'] }
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What to say while you type' },
      { ordered: ['"The rules are pure functions, so I can test them."', '"I count steps from the minimum, so 6, 10, 14."', '"While typing I keep the text and correct it on blur."', '"One function, `change`, saves every value."', '"The buttons are off with aria-disabled so focus stays."'] }
    ],
    staffIntro: 'A staff-level answer adds what happens around the control: the server, many clicks, holding a button, and other languages.',
    staffPoints: [
      { title: 'The server has the last word', body: [
        'Anybody can send a request with 1,000 rolls without using your page. The server must check the same rules again, and it should answer with the number it accepted. Share the rules as a small package or a shared file, so the client and the server cannot drift apart. The stock can also change while the page is open, so the answer may be lower than the wish.'
      ] },
      { title: 'Ten clicks should not be ten requests', body: [
        'If each change updates a cart on the server, wait for a short pause, for example 400 ms, and send the final number. Keep showing the new number at once. If the request fails, say so and go back to the last number that the server confirmed. Ignore answers that arrive out of date.'
      ] },
      { title: 'Holding a button is an extra, with real traps', body: [
        'Repeat on hold is nice for large ranges and is rarely needed for 7 choices. The traps are: a click that arrives after the hold and adds one more, a timer that keeps running after the finger slides away or the page changes, and a long press that opens a menu on a phone. The last walk handles these and keeps the keyboard press working. Offer it as an option only if you have time.'
      ] },
      { title: 'Numbers are written differently', body: [
        'Many languages write 0,5 with a comma. This guide reads only a point, so "0,5" counts as not a number. For a real product, read the text with a parser that knows the language of the page, and show numbers with `Intl.NumberFormat`. Also put the minus button on the side that the reading direction suggests, which a flex layout does by itself in right-to-left pages.'
      ] }
    ],
    walks: [
      { label: 'quantity-stepper.jsx: the whole component', lang: 'jsx', code: "import { useId, useState } from 'react';\n\nconst decimals = x => (String(x).split('.')[1] ?? '').length;\n// How many steps x is above min. toFixed cuts off the floating point tail.\nconst stepsFrom = (x, min, step) => Number(((x - min) / step).toFixed(6));\n\n// The allowed number with this index: 0 is min, 1 is min + step, and so on.\nfunction allowed(index, { min, max, step }) {\n  const last = Math.floor(stepsFrom(max, min, step));\n  const i = Math.min(last, Math.max(0, index));\n  return Number((min + i * step).toFixed(Math.max(decimals(min), decimals(step))));\n}\n\nexport const snap = (n, rules) =>\n  allowed(Math.round(stepsFrom(n, rules.min, rules.step)), rules);\n\nexport function stepFrom(n, count, rules) {\n  const at = stepsFrom(n, rules.min, rules.step);\n  return allowed((count > 0 ? Math.floor(at) : Math.ceil(at)) + count, rules);\n}\n\nexport function parse(text) {\n  const n = Number(text.trim());\n  return text.trim() === '' || !Number.isFinite(n) ? null : n;\n}\n\nexport function QuantityStepper({ label, unit, min, max, step = 1,\n                                  value, defaultValue = min, onChange }) {\n  const id = useId();\n  const rules = { min, max, step };\n  const [ownValue, setOwnValue] = useState(() => snap(defaultValue, rules));\n  const [draft, setDraft] = useState(null); // the text while typing, else null\n  const [note, setNote] = useState('');\n\n  const current = value === undefined ? ownValue : value;\n  const typed = draft === null ? null : parse(draft);\n  const seen = typed ?? current;            // the number the person can see\n  const highest = allowed(Infinity, rules); // 30, although max is 32\n\n  function change(next, message = '') {\n    if (value === undefined) setOwnValue(next);\n    if (next !== current) onChange?.(next);\n    setDraft(null);\n    setNote(message);\n  }\n\n  function commit() {\n    if (draft === null) return;\n    if (typed === null) return change(current, `Not a number. Still ${current} ${unit}.`);\n    const next = snap(typed, rules);\n    change(next, next === typed ? '' : `${typed} is not possible. Changed to ${next} ${unit}.`);\n  }\n\n  function press(count) {\n    const next = stepFrom(seen, count, rules);\n    change(next, `${next} ${unit}`);\n  }\n\n  function onKeyDown(event) {\n    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;\n    const count = { ArrowUp: 1, ArrowDown: -1, PageUp: 3, PageDown: -3 }[event.key];\n    if (count) change(stepFrom(seen, count, rules));\n    else if (event.key === 'Home') change(min);\n    else if (event.key === 'End') change(highest);\n    else {\n      if (event.key === 'Enter') commit();\n      if (event.key === 'Escape') { setDraft(null); setNote(''); }\n      return;\n    }\n    event.preventDefault(); // or the caret jumps too\n  }\n\n  const button = (count, sign, name, atLimit) => (\n    <button type=\"button\" tabIndex={-1} aria-controls={id}\n      aria-label={name} aria-disabled={atLimit}\n      onMouseDown={event => event.preventDefault()}\n      onClick={() => { if (!atLimit) press(count); }}>\n      {sign}\n    </button>\n  );\n\n  return (\n    <div className=\"stepper\">\n      <label htmlFor={id}>{label}</label>\n      <div className=\"stepper-row\">\n        {button(-1, '−', `Remove ${step} ${unit}`, seen <= min)}\n        <input id={id} type=\"text\" role=\"spinbutton\" autoComplete=\"off\"\n          inputMode={decimals(step) ? 'decimal' : 'numeric'}\n          aria-valuemin={min} aria-valuemax={highest} aria-valuenow={current}\n          aria-invalid={draft === null && snap(current, rules) !== current}\n          aria-describedby={`${id}-hint`}\n          value={draft ?? String(current)}\n          onChange={event => { setDraft(event.target.value); setNote(''); }}\n          onBlur={commit}\n          onKeyDown={onKeyDown} />\n        {button(1, '+', `Add ${step} ${unit}`, seen >= highest)}\n      </div>\n      <p id={`${id}-hint`}>{min} to {highest} {unit}, in steps of {step}</p>\n      <p role=\"status\">{note}</p>\n    </div>\n  );\n}",
        notes: [
          'The three functions at the top hold all the rules. `allowed` is the only place that does arithmetic.',
          '`current` is read from the props in controlled mode and from state otherwise. `typed` and `seen` are worked out at each render, so they are never stale.',
          '`change` is the only function that saves. It tells the parent, ends the draft and sets the message.',
          'Keys return early when nothing matches, so normal typing is untouched. `preventDefault` stops Home and End from also moving the cursor.',
          'Build order in the interview: functions, then markup, then `change` and buttons, then the draft, then the keys.'
        ] },
      { label: 'order-page.jsx: a parent that controls the value', lang: 'jsx', code: "import { useState } from 'react';\nimport { QuantityStepper } from './quantity-stepper';\n\nconst PRICE_IN_CENTS = 50; // one roll\n\nexport function OrderPage() {\n  const [rolls, setRolls] = useState(6);\n\n  return (\n    <form>\n      <QuantityStepper label=\"Bread rolls\" unit=\"rolls\"\n        min={6} max={32} step={4}\n        value={rolls} onChange={setRolls} />\n\n      <p>Price: €{((rolls * PRICE_IN_CENTS) / 100).toFixed(2)}</p>\n      <button type=\"button\" onClick={() => setRolls(6)}>Start again</button>\n\n      {/* Without value and onChange, the stepper keeps its own number. */}\n      <QuantityStepper label=\"Pizza dough\" unit=\"kg\"\n        min={0.2} max={2} step={0.1} />\n    </form>\n  );\n}",
        notes: [
          'The first stepper is controlled. The price is worked out from `rolls` during rendering, so it can never disagree.',
          'The price is counted in cents and divided at the end, to avoid decimal surprises.',
          '"Start again" only sets state in the parent. The field follows, without any effect.',
          'The dough stepper is uncontrolled: no `value`, no `onChange`.'
        ] },
      { label: 'quantity-stepper.test.jsx: what must stay true', lang: 'jsx', code: "// @vitest-environment jsdom\nimport { afterEach, expect, test, vi } from 'vitest';\nimport { cleanup, render, screen } from '@testing-library/react';\nimport userEvent from '@testing-library/user-event';\nimport { QuantityStepper, snap, stepFrom } from './quantity-stepper';\n\nafterEach(cleanup);\nconst rolls = { min: 6, max: 32, step: 4 };\n\nfunction setup(props) {\n  const onChange = vi.fn();\n  render(<QuantityStepper label=\"Bread rolls\" unit=\"rolls\" {...rolls}\n    onChange={onChange} {...props} />);\n  const field = screen.getByRole('spinbutton', { name: 'Bread rolls' });\n  return { user: userEvent.setup(), field, onChange };\n}\n\ntest('steps are counted from min, and the top is 30', () => {\n  expect([2, 11, 12, 31, 99].map(n => snap(n, rolls))).toEqual([6, 10, 14, 30, 30]);\n  expect(stepFrom(12, -1, rolls)).toBe(10);\n  expect(snap(9, { min: 0.2, max: 0.5, step: 0.1 })).toBe(0.5); // not 0.4\n});\n\ntest('the field may hold half a number until the person leaves', async () => {\n  const { user, field, onChange } = setup();\n  await user.clear(field);\n  await user.type(field, '12');\n  expect(field.value).toBe('12');\n  expect(onChange).not.toHaveBeenCalled();\n  await user.tab();\n  expect(field.value).toBe('14');\n  expect(onChange).toHaveBeenCalledExactlyOnceWith(14);\n  expect(screen.getByRole('status').textContent).toBe('12 is not possible. Changed to 14 rolls.');\n});\n\ntest('empty text goes back to the last number', async () => {\n  const { user, field } = setup({ defaultValue: 14 });\n  await user.clear(field);\n  await user.tab();\n  expect(field.value).toBe('14');\n});\n\ntest('keys follow the spinbutton pattern', async () => {\n  const { user, field } = setup();\n  await user.tab();\n  expect(document.activeElement).toBe(field); // one Tab stop, not three\n  for (const [key, result] of [['{ArrowUp}', '10'], ['{PageUp}', '22'], ['{End}', '30'],\n    ['{ArrowUp}', '30'], ['{PageDown}', '18'], ['{Home}', '6'], ['{ArrowDown}', '6']]) {\n    await user.keyboard(key);\n    expect(field.value).toBe(result);\n  }\n});\n\ntest('a button at its limit says so and does nothing', async () => {\n  const { user, onChange } = setup();\n  const minus = screen.getByRole('button', { name: 'Remove 4 rolls' });\n  expect(minus.getAttribute('aria-disabled')).toBe('true');\n  await user.click(minus);\n  expect(onChange).not.toHaveBeenCalled();\n});\n\ntest('a parent decides the value', async () => {\n  const { user, field, onChange } = setup({ value: 14 });\n  await user.click(screen.getByRole('button', { name: 'Add 4 rolls' }));\n  expect(onChange).toHaveBeenCalledWith(18);\n  expect(field.value).toBe('14'); // the parent did not pass 18 back\n});",
        notes: [
          'These six tests pass with React 19.3.1, Vitest 5.1.2 and Testing Library in jsdom, also with StrictMode switched on.',
          'The tests find things by role and name, as a screen reader would.',
          '`user.tab()` moves focus away, which is what triggers the commit.',
          'jsdom is not a real browser, so check the focus behaviour of the buttons in one.'
        ] },
      { label: 'use-hold.js: an extra, press and hold to repeat', lang: 'js', code: "import { useEffect, useRef } from 'react';\n\n// Returns props for a button: one press at once, more while it is held down.\nexport function useHold(action, { wait = 400, every = 100 } = {}) {\n  const latest = useRef(action);   // the newest action, with the newest value\n  const timer = useRef();\n  const repeated = useRef(false);\n  useEffect(() => { latest.current = action; });\n  useEffect(() => () => clearTimeout(timer.current), []);\n\n  const stop = () => clearTimeout(timer.current);\n\n  function start(event) {\n    if (event.button !== 0) return;  // main button or finger only\n    stop();\n    repeated.current = false;\n    const tick = () => {\n      repeated.current = true;\n      latest.current();\n      timer.current = setTimeout(tick, every);\n    };\n    timer.current = setTimeout(tick, wait);\n  }\n\n  return {\n    onPointerDown: start,\n    onPointerUp: stop,\n    onPointerLeave: stop,\n    onPointerCancel: stop,\n    onContextMenu: event => event.preventDefault(), // long press on a phone\n    onClick(event) {\n      // detail is 0 when the keyboard made the click\n      if (repeated.current && event.detail !== 0) repeated.current = false;\n      else latest.current();\n    }\n  };\n}",
        notes: [
          'A hook cannot be called inside the `button` helper, so wrap it in a small `StepButton` component that calls `useHold(() => { if (!atLimit) press(count); })` and spreads the result on the button.',
          '`latest` always holds the newest action. A timer that kept the old one would step from the same number for ever.',
          'After a hold the browser still sends a `click`. It is ignored, so you do not get one step too many.',
          'Releasing, leaving or cancelling the pointer stops the timer, and so does removing the component.'
        ] }
    ],
    demos: [
      {
        title: 'Order the rolls',
        intro: 'The finished control, rebuilt in plain JavaScript with the same roles, names, keys and rules. Try it with the mouse, then reach it with Tab and use the arrows, Page Up, Page Down, Home and End.',
        markup: `<div class="qs"><label class="qs-label" for="qs-rolls">Bread rolls</label><div class="qs-row"><button type="button" class="qs-minus" tabindex="-1" aria-controls="qs-rolls" aria-label="Remove 4 rolls">−</button><input id="qs-rolls" class="qs-field" type="text" role="spinbutton" inputmode="numeric" autocomplete="off" aria-valuemin="6" aria-valuemax="30" aria-describedby="qs-hint"><button type="button" class="qs-plus" tabindex="-1" aria-controls="qs-rolls" aria-label="Add 4 rolls">+</button></div><p id="qs-hint" class="qs-hint">6 to 30 rolls, in steps of 4</p><p class="qs-note" role="status"></p></div><p class="demo-readout qs-read" aria-live="polite"></p><div class="demo-controls"><button type="button" class="qs-reset">Start again</button></div>`,
        css: '.qs-row{display:flex;gap:6px}.qs-row button{width:44px;height:44px;font-size:1.3em;cursor:pointer}.qs-row button[aria-disabled="true"]{opacity:.4;cursor:default}.qs-field{width:5em;text-align:center;font-size:1.2em}.qs-label{display:block;font-weight:700}.qs-note{min-height:1.5em;color:#fbbf24}:root[data-theme="light"] .qs-note{color:#92400e}@media (forced-colors:active){.qs-row button[aria-disabled="true"]{color:GrayText;opacity:1}}',
        js(root, G) {
          const $ = s => root.querySelector(s), min = 6, max = 32, step = 4, field = $('.qs-field'), minus = $('.qs-minus'), plus = $('.qs-plus');
          const steps = x => Number(((x - min) / step).toFixed(6)), last = Math.floor(steps(max)), allowed = i => min + Math.min(last, Math.max(0, i)) * step;
          const parse = t => { const n = Number(t.trim()); return t.trim() === '' || !Number.isFinite(n) ? null : n; };
          let value = 6, draft = null, note = '';
          const seen = () => (draft === null ? null : parse(draft)) ?? value;
          function paint() {
            if (field.value !== (draft ?? String(value))) field.value = draft ?? String(value);
            field.setAttribute('aria-valuenow', value);
            minus.setAttribute('aria-disabled', String(seen() <= min)); plus.setAttribute('aria-disabled', String(seen() >= allowed(last)));
            G.put($('.qs-note'), note);
            G.put($('.qs-read'), 'The parent holds ' + value + '. Price €' + (value * 50 / 100).toFixed(2) + '. Draft: ' + (draft === null ? 'none' : '"' + draft + '"') + '.');
          }
          function change(next, message) { value = next; draft = null; note = message || ''; paint(); }
          const move = count => { const at = steps(seen()); return allowed((count > 0 ? Math.floor(at) : Math.ceil(at)) + count); };
          function commit() {
            if (draft === null) return;
            const typed = parse(draft);
            if (typed === null) return change(value, 'Not a number. Still ' + value + ' rolls.');
            const next = allowed(Math.round(steps(typed)));
            change(next, next === typed ? '' : typed + ' is not possible. Changed to ' + next + ' rolls.');
          }
          field.addEventListener('input', () => { draft = field.value; note = ''; paint(); });
          field.addEventListener('blur', commit);
          field.addEventListener('keydown', e => {
            if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
            const count = { ArrowUp: 1, ArrowDown: -1, PageUp: 3, PageDown: -3 }[e.key];
            if (count) change(move(count));
            else if (e.key === 'Home') change(min);
            else if (e.key === 'End') change(allowed(last));
            else { if (e.key === 'Enter') commit(); if (e.key === 'Escape') { draft = null; note = ''; paint(); } return; }
            e.preventDefault();
          });
          [[minus, -1], [plus, 1]].forEach(([button, count]) => {
            button.addEventListener('mousedown', e => e.preventDefault());
            button.addEventListener('click', () => { if (button.getAttribute('aria-disabled') === 'true') return; const next = move(count); change(next, next + ' rolls'); });
          });
          $('.qs-reset').addEventListener('click', () => change(6, ''));
          paint();
        },
        read: 'Type 12 and watch the line below: the draft holds your text and the parent still holds the old number until you press Tab or Enter. Escape drops the draft. The price is €0.50 for each roll.'
      },
      {
        title: 'When should the number be corrected?',
        intro: 'The same rules, with two choices for the moment of the correction. Type in the field yourself, or let the demo type "12" for you.',
        markup: `<div class="demo-controls"><label>Correct <select class="wc-mode"><option value="key">at every key</option><option value="leave">when you leave the field</option></select></label><button type="button" class="wc-type">Type 12 for me</button></div><p><label>Rolls <input class="wc-field" type="text" inputmode="numeric" autocomplete="off" value="6"></label></p><ol class="wc-log"></ol><p class="demo-readout wc-read" aria-live="polite"></p>`,
        css: '.wc-field{width:6em;font-size:1.1em}.wc-log{min-height:5em;margin:0;padding-left:1.4em}',
        js(root, G) {
          const $ = s => root.querySelector(s), field = $('.wc-field'), log = [];
          const snap = n => 6 + Math.min(6, Math.max(0, Math.round(Number(((n - 6) / 4).toFixed(6))))) * 4;
          const every = () => $('.wc-mode').value === 'key';
          const fix = () => { const t = field.value.trim(), n = Number(t); if (t !== '' && Number.isFinite(n)) field.value = snap(n); };
          function write(line) { log.push(line); G.put($('.wc-log'), log.slice(-5).map(l => G.el('li', {}, l))); }
          function typed() { const before = field.value; if (every()) fix(); write(every() && before !== field.value ? 'field held "' + before + '", changed to ' + field.value : 'field holds "' + before + '"'); G.put($('.wc-read'), every() ? 'Corrected at once: you see ' + (field.value || 'nothing') + '.' : 'Not corrected yet.'); }
          function leave() { if (every()) return; const before = field.value; fix(); write('left the field: "' + before + '" becomes "' + field.value + '"'); G.put($('.wc-read'), 'The field now holds ' + field.value + '.'); }
          field.addEventListener('input', typed); field.addEventListener('blur', leave);
          function clear(text) { log.length = 0; G.put($('.wc-log')); field.value = '6'; G.put($('.wc-read'), text); }
          $('.wc-mode').addEventListener('change', () => clear('New rule. The field is back to 6.'));
          $('.wc-type').addEventListener('click', () => { log.length = 0; field.value = ''; for (const c of '12') { field.value += c; typed(); } if (!every()) leave(); G.put($('.wc-read'), 'You wanted 12. You got ' + field.value + '.'); });
          clear('The field holds 6.');
        },
        read: 'With "at every key", typing 12 ends at 30, because the first 1 jumps to 6 and the next key makes 62. With the other choice the text stays 12 until you leave, and then becomes 14. In this demo, text that is not a number is left as it is.'
      }
    ],
    mistakes: [
      { wrong: 'I correct the number inside `onChange`, so it is always valid.', right: 'People type one character at a time. Keep the text as it is and correct it on blur or Enter.' },
      { wrong: 'A clamp between min and max is enough.', right: 'With steps the maximum may not be allowed. Snap to the grid first and stop at the last rung, here 30.' },
      { wrong: 'I sync the input text from the value with a `useEffect`.', right: 'Keep a draft that is `null` when nobody types, and show `draft ?? value`. No effect, no second copy.' },
      { wrong: '`Number(text)` is enough to read the field.', right: 'Empty text and spaces give 0. Check for empty first, and reject what is not finite.' },
      { wrong: 'I set `disabled` on the button at the limit.', right: 'A focused button that becomes disabled loses focus in Chrome. Use `aria-disabled` and ignore the click.' },
      { wrong: 'The plus and minus signs label themselves.', right: 'Give the buttons names such as "Add 4 rolls", and give the field a visible label.' },
      { wrong: 'In controlled mode I also keep the value in state to be safe.', right: 'Two copies can disagree. Read `value` from the props and report wishes with `onChange`.' }
    ],
    say: [
      'First I would fix the rules: at least 6, steps of 4 counted from 6, at most 32, so the last allowed number is 30. A typed number goes to the nearest allowed one, half way up, when the person leaves the field. I would ask whether a shop prefers always rounding up.',
      'I write snap, stepFrom and parse as pure functions, counting in steps, and I round the step count so decimals like 0.1 do not lose the last rung.',
      'In the component I keep a draft string only while somebody types, and show the draft or the value. One function saves every change, so controlled and uncontrolled modes differ in one line.',
      'For accessibility the field is a spinbutton with arrows, Home, End and Page keys, the buttons have names and use aria-disabled at the ends so focus stays, and a status line announces corrections.'
    ],
    follow: [
      ['Why not use `type="number"`?', 'It is a fair choice. It has the role and arrows built in and counts steps from min. But it gives an empty value while the text is not a number, some browsers let letters through and others do not, and in Chrome the mouse wheel changes a focused field. I picked the text field to control all of that, at the cost of writing the ARIA.'],
      ['How would you round up always, for a shop that never gives less than asked?', 'Change `Math.round` to `Math.ceil` in `snap`. 11 would then give 14 instead of 10. The limits still apply, so 31 gives 30, not 34. I would write this in the status message too, so the person sees it.'],
      ['What if `min` or `max` change while the page is open?', 'In controlled mode the parent decides: the component shows the old number and marks it `aria-invalid`. In uncontrolled mode the component does the same, until the next change snaps it. If the shop wants an automatic fix, I would do it in the parent with the same `snap` function, so one place owns the number.'],
      ['How do you send the number with a form?', 'Give the field a `name` if the form is sent by the browser, and remember that Enter in a field can submit the form. The draft may be uncommitted at that moment, so either validate again on the server or keep the committed number in a hidden field.'],
      ['Could you use a slider instead?', 'For an exact count of rolls no. A slider is good when the rough position matters, such as volume. A stepper is better for small exact numbers, and it needs no dragging.']
    ],
    quiz: [
      ['Min 6, step 4, max 32. What does typing 99 give?', '30, the last allowed number. 32 is the maximum but not on the grid.'],
      ['And typing 8?', '10. It is half way between 6 and 10, and half way goes up.'],
      ['Why is `Number("")` a trap?', 'It gives 0, not "nothing", so an empty field would snap to the minimum.'],
      ['What does the field show while the person types "1"?', 'The text "1". It is kept in the draft, and the value does not change.'],
      ['Why does `stepsFrom` use `toFixed(6)`?', 'Because `(0.5 - 0.2) / 0.1` is 2.9999999999999996, and the whole part would be 2 instead of 3.'],
      ['In controlled mode, where does the number live?', 'In the parent. The component reads `value` and calls `onChange`.'],
      ['Why are the buttons `tabIndex={-1}`?', 'The arrow keys in the field already do their job, so the control is one Tab stop. They can still be pressed by touch and voice.']
    ],
    takeaways: [
      'Say the rules first: where steps start and what happens to a disallowed number.',
      'Count in steps from the minimum, and keep the last rung under the maximum.',
      'Round the step count, so decimals do not lose the last rung.',
      'Keep a draft only while typing, and correct it on blur or Enter.',
      'Save every change in one function, controlled or not.',
      'Field: `role="spinbutton"` with arrows, Home and End.',
      'Buttons: clear names, `aria-disabled` at the ends.',
      'The server checks the rules again.'
    ],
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
    portal: {
      good: [
        'Count steps from min and stop at the last allowed number. Keep a text draft while typing and snap it on blur or Enter.',
        'Spinbutton role and keys, named buttons with `aria-disabled` at the ends, and `value` with `onChange` for a parent.'
      ],
      code: { lang: 'jsx', tags: ['react', 'machine coding', 'accessibility'], src: "const [draft, setDraft] = useState(null); // text while typing\n<input value={draft ?? String(current)}\n  onChange={e => setDraft(e.target.value)} onBlur={commit} />" }
    }
  });
})();
