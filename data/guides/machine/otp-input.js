(() => {
  // Small drawing helpers for this file's diagrams. Text is already escaped.
  const T = (x, y, s, c = 'd-text') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => { const [s, k] = Array.isArray(l) ? l : [l, 'd-text']; return T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, s, k + ' d-mid'); }).join('');
  const A = (d, k = '') => `<path class="d-arrow${k}" d="${d}"/>`;
  const L = (d, k = '') => `<path class="d-line${k}" d="${d}"/>`;
  const M = 'd-mono', S = 'd-dim d-small';
  // Six boxes. '_' is an empty one. focus is the number of the box with the focus (0 to 5) or null.
  const boxes = (x, y, text, focus, c = 'f-grey') => [...text].map((d, i) => { const at = x + i * 52 + (i > 2 ? 10 : 0); return `${B(at, y, 44, 48, i === focus ? 'f-blue' : d === '_' ? 'f-none' : c, [d === '_' ? '' : d, 'd-title'])}${i === focus ? `<rect class="f-none d-line d-dash" x="${at - 4}" y="${y - 4}" width="52" height="56" rx="9"/>` : ''}`; }).join('');
  // One stepper frame: the key, the boxes, and what the code did.
  const fr = (key, text, focus, a, b) => `${T(12, 22, key, 'd-warn')}${boxes(16, 44, text, focus)}${T(372, 64, a, 'd-text')}${T(372, 88, b, 'd-dim')}`;

  registerGuide('otp-input', {
    schema: 2,
    id: 'otp-input', track: 'machine', order: 16, level: 'Medium',
    title: 'OTP / Verification Code Input',
    concepts: ['react', 'forms', 'accessibility', 'focus management', 'machine coding'],
    build: {
      time: '40 min',
      needs: [
        'Moves forward and back between boxes',
        'Pasting the whole code works',
        'Phone autofill works',
        'One clear label and error'
      ]
    },
    verified: '2026-12-25',
    goal: 'A tool library lends drills and ladders. In the evening nobody is there, and the door opens with a code that arrives by text message. Sanna stands in the rain, copies the code, and pastes it. One digit appears, five boxes stay empty. By the end of this guide you will be able to build a code input in 40 minutes that takes typing, pasting and the offer of the phone, forgives mistakes, explains a wrong code, and you will know when one simple field is the better answer.',
    question: ['OTP / verification code input.'],
    ask: [
      'Build an input for a code of **six digits**, with one box for each digit.',
      'What happens when somebody **pastes** the whole code, and what when the **phone** offers it?',
      'How does **Backspace** behave in a full box and in an empty one?',
      'What does somebody hear who cannot see the boxes, and what do they hear when the code is **wrong**?'
    ],
    plain: 'Six little boxes should feel like one field. You type and it goes on by itself, you correct something and it goes back, and a copied code lands in all of the boxes at once.',
    expects: [
      'That one function puts text into the boxes, for **typing, pasting and autofill** alike.',
      'That you never set **`maxLength={1}`**, and can say what it breaks.',
      'That the code is a **text** and not a number, because it can begin with 0.',
      'That a wrong code, an old code and a lost connection are **three different answers**.',
      'That you offer **one real field** as the simpler design, and compare honestly.'
    ],
    words: [
      ['OTP', 'One-time password: a short code that is valid once and for a short time.'],
      ['Second factor', 'A second proof, besides the password, that you are the right person.'],
      ['Segmented input', 'Several small fields that look and behave like one.'],
      ['Focus', 'The one element that receives the keys you press.'],
      ['Clipboard', 'The place where a copied text waits until you paste it.'],
      ['Autofill', 'The browser or the phone fills in a field for you.'],
      ['`autocomplete="one-time-code"`', 'Tells the browser that this field expects such a code.'],
      ['`inputmode="numeric"`', 'Asks a phone for the keyboard with digits. The field stays a text field.'],
      ['`fieldset` and `legend`', 'HTML elements for a group of fields and its name.'],
      ['`aria-describedby`', 'Points to a text that is read out in addition, for example an error.'],
      ['`role="alert"`', 'A place whose new text is read out at once.'],
      ['Regular expression', 'A pattern for text. `/\\D/g` finds everything that is not a digit.'],
      ['Pure function', 'A function whose result depends only on its arguments.'],
      ['Phishing', 'A false page that asks for your password or your code.']
    ],
    prereqs: [
      ['html-forms', 'labels, fieldsets and what a form sends'],
      ['password-field', 'the attributes that help password managers'],
      ['countdown-timer', 'the countdown beside "Send a new code"']
    ],
    analogy: {
      title: 'the egg box with six places',
      paras: [
        'Somebody hands you six eggs, and you have a box with six places. If the eggs come one at a time, you put each one into the next place. If you get all six in a bag, you do not put the whole bag into the first place and press. You take the eggs out and **spread** them. And if a feather is between them, you leave it out.',
        'Our function `fill` does this. It gets some text and the place where it arrived. It throws away everything that is no digit, and puts the rest into the boxes, one after the other. It does not care whether the text came from a finger, from the clipboard or from the phone. The bug at the door of the tool library was a box that took the bag and **kept only the first egg**.'
      ]
    },
    figures: [
      {
        id: 'three', viewBox: '0 0 720 224', title: 'Three ways in, one function',
        desc: 'On the left three sources: typing one digit, pasting the text 482 913, and the phone that writes 482913 into the first box. All three arrows lead to the function fill. From there one arrow leads to six boxes with the digits 4 8 2 9 1 3.',
        caption: 'Write the spreading **once**. Then pasting and autofill are not special cases any more.',
        svg: `${[['typing', '"4"', 'onChange'], ['pasting', '"482 913"', 'onPaste'], ['the phone', '"482913"', 'onChange']].map(([a, b, c], i) => `${B(12, 12 + i * 70, 190, 56, 'f-grey', [a + ': ' + b, 'd-text'], [c, 'd-mono d-small'])}${A(`M204 ${40 + i * 70} L254 ${i === 1 ? 110 : i ? 122 : 98}`)}`).join('')}${B(258, 78, 120, 64, 'f-yellow', ['fill()', 'd-mono d-bold'], ['digits only', S])}${A('M380 110 H396')}${boxes(402, 86, '482913', null, 'f-green')}`
      },
      {
        id: 'maxlength', viewBox: '0 0 720 210', title: 'What maxLength does with a pasted code',
        desc: 'Two cases. Six boxes with maxLength 1: the pasted text 482913 is cut to 4, one box is full and five are empty. One field with maxLength 6: the pasted text 482 913 with a space is cut to 482 91, and the last digit is lost.',
        caption: 'The browser cuts the text **before** your code sees it. So leave the attribute out, and clean the text yourself.',
        svg: `${T(12, 24, 'six boxes, maxLength={1}', 'd-bad')}${B(12, 40, 130, 48, 'f-grey', ['"482913"', M])}${A('M144 64 H184')}${boxes(192, 40, '4_____', null, 'f-red')}${T(530, 60, 'five digits', 'd-bad')}${T(530, 80, 'are gone', 'd-bad')}
          ${T(12, 130, 'one field, maxLength={6}', 'd-bad')}${B(12, 146, 130, 48, 'f-grey', ['"482 913"', M])}${A('M144 170 H184')}${B(192, 146, 318, 48, 'f-red', ['482 91', 'd-mono d-bold'])}${T(530, 166, 'the space took', 'd-bad')}${T(530, 186, 'a place', 'd-bad')}`
      },
      {
        id: 'back', viewBox: '0 0 720 216', title: 'Backspace means two things',
        desc: 'First row: the third box holds a 2 and has the focus. Backspace empties it, and the focus stays. Second row: the third box is empty and has the focus. Backspace goes to the second box and empties that one.',
        caption: 'Press it several times, and the digits disappear from right to left, as in **one** field.',
        svg: `${T(12, 24, 'the box is full: empty it', 'd-text')}${boxes(16, 40, '482___', 2)}${A('M346 64 H380')}${boxes(390, 40, '48____', 2)}
          ${T(12, 130, 'the box is empty: go back and empty that one', 'd-text')}${boxes(16, 146, '48____', 2)}${A('M346 170 H380')}${boxes(390, 146, '4_____', 1)}`
      },
      {
        id: 'answers', viewBox: '0 0 720 232', title: 'Three ways to fail',
        desc: 'The code is checked by the server. Wrong: the boxes are emptied, the focus goes to box 1, the text says look at the newest message. Expired: the same, but the text says ask for a new one. No connection: the code stays, the text says press Open to try again.',
        caption: 'Empty the boxes only if the code is **useless**. After a lost connection it may still be right.',
        svg: `${B(12, 84, 130, 60, 'f-blue', ['server', 'd-bold'], ['checks 482913', S])}${[['wrong', 'empty the boxes', 'Look at the newest message.', 'f-red'], ['too old', 'empty the boxes', 'Ask for a new one.', 'f-orange'], ['no connection', 'keep the code', 'Press Open to try again.', 'f-yellow']].map(([a, b, c, f], i) => `${A(`M144 ${i === 1 ? 114 : i ? 128 : 100} L196 ${44 + i * 72}`)}${B(200, 14 + i * 72, 130, 58, f, [a, 'd-bold'])}${A(`M332 ${43 + i * 72} H362`)}${B(366, 14 + i * 72, 342, 58, 'f-grey', [b, 'd-text'], ['"' + c + '"', 'd-dim'])}`).join('')}`
      },
      {
        id: 'onefield', viewBox: '0 0 720 196', title: 'Six fields or one?',
        desc: 'Left: six fields. They need code for moving, Backspace, pasting, autofill and replacing, and a screen reader meets six stops. Right: one field. Moving, Backspace, selecting and undo are done by the browser, and there is one stop. Both show the same code.',
        caption: 'The boxes are a matter of **looks**. One field gives you most of the behaviour for nothing.',
        svg: `${L('M360 10 V186')}${boxes(20, 24, '482913', null)}${B(392, 24, 312, 48, 'f-green', ['4 8 2 9 1 3', 'd-mono d-bold'])}${['you write: move, go back, spread, replace', 'six stops for a screen reader', 'no undo across the boxes'].map((s, i) => T(20, 108 + i * 26, s, 'd-bad')).join('')}${['the browser does: move, go back, select, undo', 'one stop with one name', 'you write: throw away the non-digits'].map((s, i) => T(380, 108 + i * 26, s, 'd-good')).join('')}`
      }
    ],
    steppers: [{
      id: 'walk', viewBox: '0 0 720 116', title: 'Sanna types with cold fingers',
      desc: 'Seven frames with six boxes. The digits 4, 8, 2, 9 go into the boxes and the focus moves on. Backspace in the empty fifth box empties the fourth. Then the arrow goes back to the third box, a 7 replaces the 2 by mistake and is corrected. At the end the whole code is pasted over everything and the check begins.',
      svg: `<g class="step-frame" data-caption="Step 1: the first digit. The box is full, so the focus goes on to box 2.">${fr('types 4', '4_____', 1, 'digits[0] = 4', 'focus: box 2')}</g>
        <g class="step-frame" data-caption="Step 2: three more digits. Each key press fills one box and moves one box on.">${fr('types 8, 2, 9', '4829__', 4, 'four boxes are full', 'focus: box 5')}</g>
        <g class="step-frame" data-caption="Step 3: Backspace. Box 5 is empty, so the focus goes back to box 4 and empties it. One press, one digit.">${fr('Backspace', '482___', 3, 'digits[3] = empty', 'focus: box 4')}</g>
        <g class="step-frame" data-caption="Step 4: the left arrow goes to box 3 and changes nothing. Its content is selected, so the next digit will replace it.">${fr('left arrow', '482___', 2, 'nothing has changed', 'focus: box 3, content selected')}</g>
        <g class="step-frame" data-caption="Step 5: a wrong key. The 7 replaces the 2, and the focus goes on.">${fr('types 7', '487___', 3, 'digits[2] = 7', 'focus: box 4')}</g>
        <g class="step-frame" data-caption="Step 6: Sanna gives up typing, copies the code from the message and pastes it into box 4. A whole code belongs into all the boxes, so the function begins at box 1.">${fr('pastes 482 913 into box 4', '482913', 5, 'six digits: start at box 1', 'focus: box 6')}</g>
        <g class="step-frame" data-caption="Step 7: all six boxes are full. The component reports the code once, and the page asks the server.">${fr('all boxes are full', '482913', 5, 'onComplete(482913)', 'called once')}</g>`
    }],
    bigPicture: [
      'The member types a phone number, the server sends "**Your code is 482 913**", and the page shows six boxes. This looks like the easiest task in the list. Then you notice how many ways there are to put six digits into six boxes, and that each of them must work with cold, wet fingers.',
      { figure: 'three' },
      'Most solutions start with a handler for typing, then add one for pasting, then one for the phone. Each has its own small loop and its own mistakes. We begin with the **function that spreads text over boxes**, and all the ways in become calls of it.',
      'There is also a rule behind this. WCAG asks that logging in must not depend on memory or on copying by hand. The explanation of the W3C names our case as a failure: six fields in which a pasted code fills only the first one.'
    ],
    stepsIntro: [
      'A plan for 40 minutes: the function and its table of cases (8), boxes and typing (8), Backspace and arrows (6), pasting and the phone (5), the answer of the server (8), one field as an alternative (5). Say early that you know the alternative.'
    ],
    steps: [
      {
        title: 'ask what the code looks like',
        body: [
          'Ask four questions. How many characters, and are they always digits? Is there a gap, as in "482 913"? What happens when the last digit is in: does the check start by itself? And how long is the code valid?',
          'Keep the code as **text**. `Number(\'048213\')` is 48213, and the 0 is gone. For the same reason `type="number"` is wrong. It also shows little arrows and accepts a minus sign and an "e". Use `type="text"` with `inputMode="numeric"`: a phone shows its digits, and the text stays a text.',
          'The state is an array of six short strings, for example `[\'4\', \'8\', \'\', \'\', \'\', \'\']`. One string "48" would not be enough, because box 3 may be empty while box 4 is full.'
        ]
      },
      {
        title: 'write the function that spreads digits',
        body: [
          '`fill(digits, at, text)` gets the boxes, the number of the box that was used, and the text that arrived there. It returns the new boxes and the box that should get the focus.',
          'Inside there are four short steps. Throw away everything that is no digit. If six digits arrived, start at the first box, no matter where the person pasted. If nothing is left, empty this one box. Otherwise put one digit into each box, and stop at the last one.',
          'The rule with the six digits is easy to forget. Sanna has typed two digits, is in box 3, and pastes the whole code. Without the rule the boxes hold "11" and the first four digits of the code. Nobody wants that.',
          'Because the function knows nothing about React, you can test it with a table. That takes three minutes and saves you from clicking through all cases by hand.'
        ]
      },
      {
        title: 'type forwards',
        body: [
          'Each box calls `fill` from its `onChange`, and then moves the focus to the box that the function names.',
          { stepper: 'walk' },
          '**Do not** write `maxLength={1}`. It looks right, and it is the reason why pasting and autofill fail: the browser cuts the text to one character before your code sees it.',
          { figure: 'maxlength' },
          'Without the limit there is a new case. Box 1 holds a 4, and somebody types a 7. The box now says "47" or "74", depending on where the cursor was. The small function `typed` takes the old digit out and keeps the new one. Usually this is not even needed, because `onFocus` selects the content, and typing replaces a selection. But a second click into the same box removes the selection.'
        ]
      },
      {
        title: 'go backwards',
        body: [
          'In one normal field, Backspace removes the character on the left. In our boxes that means two different things.',
          { figure: 'back' },
          'If the box is **full**, do nothing special: the browser empties it, and `onChange` reports an empty text. If the box is **empty**, there is no change, so there is no `onChange`. You must catch the key in `onKeyDown`, go one box back and empty that one.',
          'The left and right arrows move from box to box, Home goes to the first and End to the last. Prevent the default action, or the arrow also moves the cursor inside the box and removes the selection. And leave the keys alone when Shift, Ctrl or Command is held. People use them to select and to paste.'
        ]
      },
      {
        title: 'take the whole code at once',
        body: [
          'For **pasting**, read the text from the clipboard, prevent the default action and call `fill`. People do not copy cleanly. "482 913", "482-913" and even "Your code is 482 913." all work, because only the digits count.',
          'The **phone** needs one attribute: `autoComplete="one-time-code"` on the first box. The keyboard of the phone can then offer the code from the message. A tap on it writes the whole code into the first box, and this arrives as a normal `onChange` with six digits. We already have the function for it.',
          'The other boxes get `autoComplete="off"`, so that a browser does not offer old codes for them.',
          { callout: { kind: 'version', paras: ['We tested the case "six digits arrive in box 1" in a simulated browser. We could not test a real phone with a real message. Do this once on an iPhone and once on an Android phone before you ship; phones do not all fill split fields in the same way.'] } }
        ]
      },
      {
        title: 'report the full code, and listen to the answer',
        body: [
          'When a change makes the last box full, call `onComplete` with the code. Do this in the same handler that has filled the box, and not in an effect that watches the boxes. An effect would also fire when the page draws again with a full code.',
          'Starting the check by itself is a surprise for some people. WCAG allows it if you **say it before**. So the page says: "The door opens as soon as the sixth digit is in." There is also a normal button, because somebody may want to look once more, and because a check can fail.',
          { figure: 'answers' },
          'After a wrong or an old code, empty the boxes and go to box 1. In React the simplest way is a new `key`: the old component goes, a new one comes. After a lost connection, **keep** the code. It may be right, and nobody likes to look it up again.',
          'While a check is running, ignore a second one. Otherwise the sixth digit and an impatient Enter send the same code twice. Many servers count this as two attempts, or refuse the second because the code has been used.'
        ]
      },
      {
        title: 'give six boxes one name',
        body: [
          'Somebody who listens meets six fields. Put them into a `fieldset` with a `legend`: "Code from the text message". Each box has its own short name, "Digit 1 of 6". A screen reader can then say where you are and how many are left.',
          'The error belongs to the group. `aria-describedby` on the fieldset points to it, `role="alert"` has it read out at once, and `aria-invalid` marks the boxes. The text says what to **do**: "Look at the newest message", because people often type the code from the first of two messages.',
          'Keep the row from left to right with `dir="ltr"`, also on an Arabic or Hebrew page. Numbers are written from left to right there as well.',
          'And now the honest question: do you need six fields at all?',
          { figure: 'onefield' },
          'One field with wide spacing can look nearly the same, and the browser does the moving, the deleting, the selecting and the undo. I would build the six boxes when design asks for them, and offer the one field first.'
        ]
      }
    ],
    stepsAfter: [
      { h3: 'What arrives, and what the boxes show' },
      { table: { title: 'Cases for the test', head: ['Boxes before', 'What happens', 'Boxes after', 'Focus'], rows: [['empty', '"4" in box 1', '4', 'box 2'], ['empty', '"482 913" in box 1', '482913', 'box 6'], ['11', '"482913" in box 2', '482913', 'box 6'], ['48', '"29" in box 3', '4829', 'box 5'], ['482913', 'box 3 is emptied', '48, gap, 913', 'box 3'], ['empty', '"abc" in box 1', 'empty', 'box 1']], note: 'These rows are in the test at the end of the walkthrough.' } }
    ],
    staffIntro: 'A senior answer adds four things: what the server must do, how the message itself can help, which second factor is better, and what to watch after the release.',
    staffPoints: [
      { title: 'The safety is on the server', body: [
        'Six digits are only a million possibilities. A program tries them all if you let it. So the server limits the attempts for each code (five is common), lets a code expire after some minutes, accepts it once, and limits how often a new one can be sent.',
        'The page must know the difference between "wrong" and "too many attempts", but it should not say whether a phone number is known at all.',
        { callout: { kind: 'staff', paras: ['Never write the code into a log, an analytics event or an address. A code in `?code=482913` ends up in the history of the browser and in the logs of every server on the way.'] } }
      ] },
      { title: 'The message can carry the address', body: [
        'If the last line of the message is `@tools.example #482913`, the code is **bound** to this site. It is the format that the WebOTP API asks for. With this API a page can ask for the code itself, after the person has agreed. MDN marks it as experimental and not widely supported, so it can only be an extra.',
        'The bound address also helps against phishing: a page with another address does not get the offer.'
      ] },
      { title: 'A code by text message is the weakest second factor', body: [
        'Messages can be redirected, phone numbers are given to new people, and a person can read a code to a stranger on the phone. A passkey has none of these problems, and nobody has to type anything. If you design the login, offer a passkey first and the code as a way back in.',
        'Codes from an authenticator app are better than messages. They can be typed into the same component; only the sentence above the boxes changes.'
      ] },
      { title: 'Watch where people give up', body: [
        'Count how often a code is sent again, how often it is wrong, and how long it takes from the message to the open door. If many first attempts are wrong and the second ones are right, two messages have probably crossed. If many people never finish, the message probably comes too late.',
        'Next to the boxes stands "Send a new code", with a countdown before it can be pressed. Tell people that the old code stops working at this moment, if it does.'
      ] }
    ],
    walks: [
      { label: 'fill.js: from a text to the boxes', lang: 'js',
        code: `// fill.js: put new text into the boxes, starting at one of them
export const LENGTH = 6;
export const onlyDigits = text => text.replace(/\\D/g, '');

// digits: ['4', '8', '', '', '', '']. at: the box that was used. text: what arrived there.
export function fill(digits, at, text) {
  const fresh = onlyDigits(text);
  const next = [...digits];
  if (fresh.length >= LENGTH) at = 0;             // a whole code belongs into all the boxes
  if (fresh === '') next[at] = '';
  for (const digit of fresh.slice(0, LENGTH - at)) next[at++] = digit;
  return { digits: next, focus: Math.min(at, LENGTH - 1) };
}

// Somebody types a 7 into a box that holds a 4. The box now says 47 or 74.
export function typed(before, value) {
  return before && value.length === 2 ? value.replace(before, '') : value;
}`,
        notes: [
          '`/\\D/g` finds everything that is not a digit from 0 to 9. Digits of other scripts, such as Arabic-Indic ones, are thrown away, too. If your members use them, translate them first.',
          '`next[at++] = digit` writes and then goes one box on. After the loop, `at` is the first box behind the new digits, and that is where the focus belongs.',
          'In `typed`, `replace` removes only the first match. So "44" becomes "4", and a repeated digit is no problem.'
        ] },
      { label: 'CodeInput.jsx: six boxes, one field', lang: 'jsx',
        code: `// CodeInput.jsx: six boxes that behave like one field
import { useId, useRef, useState } from 'react';
import { fill, LENGTH, typed } from './fill';

const EMPTY = Array(LENGTH).fill('');

export function CodeInput({ label, name, error, autoFocus, onComplete }) {
  const [digits, setDigits] = useState(EMPTY);
  const boxes = useRef([]);
  const id = useId();

  function write(at, text) {
    const next = fill(digits, at, text);
    setDigits(next.digits);
    if (text) boxes.current[next.focus].focus();
    if (text && next.digits.every(Boolean)) onComplete?.(next.digits.join(''));
  }

  function onKeyDown(e, at) {
    if (e.key === 'Backspace' && digits[at] === '' && at > 0) {
      e.preventDefault();
      setDigits(digits.with(at - 1, ''));
      boxes.current[at - 1].focus();
      return;
    }
    const target = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: LENGTH - 1 }[e.key];
    if (target === undefined || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    boxes.current[target]?.focus();
  }

  return (
    <fieldset className="code" aria-describedby={error ? \`\${id}-error\` : undefined}>
      <legend>{label}</legend>
      <div dir="ltr">
        {digits.map((digit, i) => (
          <input
            key={i}
            ref={node => { boxes.current[i] = node; }}
            type="text"
            autoFocus={autoFocus && i === 0}
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={\`Digit \${i + 1} of \${LENGTH}\`}
            aria-invalid={error ? true : undefined}
            value={digit}
            onChange={e => write(i, typed(digit, e.target.value))}
            onPaste={e => {
              e.preventDefault();
              write(i, e.clipboardData.getData('text'));
            }}
            onKeyDown={e => onKeyDown(e, i)}
            onFocus={e => e.target.select()}
          />
        ))}
      </div>
      <input type="hidden" name={name} value={digits.join('')} />
      <p id={\`\${id}-error\`} role="alert">{error}</p>
    </fieldset>
  );
}`,
        notes: [
          '`digits.with(at - 1, \'\')` gives a copy of the array with one place changed. The old array stays as it was, as React needs it.',
          '`if (text)` before the focus: when a box is emptied, the focus stays where it is.',
          'The hidden field carries the whole code. So the component works in an ordinary form, and the six boxes have no name and are not sent.',
          '`boxes.current[target]?.focus()`: at the first and the last box there is no neighbour, and nothing happens.'
        ] },
      { label: 'Door.jsx: the answer of the server', lang: 'jsx',
        code: `// Door.jsx: the door of the tool library
import { useRef, useState } from 'react';
import { CodeInput } from './CodeInput';
import './code.css';

export function Door({ check }) {               // check(code) answers 'open', 'wrong' or 'expired'
  const [answer, setAnswer] = useState(null);
  const [round, setRound] = useState(0);        // a new number gives six new, empty boxes
  const busy = useRef(false);

  async function verify(code) {
    if (busy.current || code.length < 6) return;
    busy.current = true;
    try {
      const result = await check(code);
      setAnswer(result);
      if (result !== 'open') setRound(n => n + 1);
    } catch {
      setAnswer('offline');                     // the code stays: it may be right
    } finally {
      busy.current = false;
    }
  }

  if (answer === 'open') return <p role="status">The door is open. Take the drill from shelf 4.</p>;
  const error = {
    wrong: 'This code is not right. Look at the newest message.',
    expired: 'This code is too old. Ask for a new one.',
    offline: 'We could not check the code. Press Open to try again.'
  }[answer];
  return (
    <form
      onSubmit={e => {
        e.preventDefault();
        verify(new FormData(e.currentTarget).get('code'));
      }}
    >
      <p>The door opens as soon as the sixth digit is in.</p>
      <CodeInput
        key={round}
        label="Code from the text message"
        name="code"
        error={error}
        autoFocus={round > 0}                     // after a wrong code, start again at box 1
        onComplete={verify}
      />
      <button>Open</button>
    </form>
  );
}`,
        notes: [
          '`round` is the `key` of the boxes. A new number makes six new, empty boxes, and `autoFocus` puts the cursor into the first one.',
          '`busy` is a ref and not a state, because it must be true **at once**. A state would change only with the next render, and two quick events could both get through.',
          '`check` answers with a word for each expected case. Only the unexpected, such as no network, is an exception.'
        ] },
      { label: 'code.css: a gap after the third digit', lang: 'css',
        code: `/* code.css */
.code { border: 0; padding: 0; margin: 0; }
.code div { display: flex; gap: 8px; }
.code input { width: 44px; height: 52px; padding: 0; font: inherit; font-size: 1.6rem; text-align: center; }
.code div input:nth-child(3) { margin-inline-end: 12px; }   /* 482 913, as in the message */
.code [aria-invalid] { border: 2px solid #b91c1c; }`,
        notes: [
          'The gap is only drawn. It helps people to compare with "482 913" and does not change the value.',
          'Six boxes of 44 pixels, the gaps and the extra space are 316 pixels wide. That fits on a phone with 360.'
        ] },
      { label: 'OneField.jsx: the same task, the simple way', lang: 'jsx',
        code: `// OneField.jsx: the same task with one real field
import { useState } from 'react';
import { onlyDigits } from './fill';

export function OneField({ onComplete }) {
  const [code, setCode] = useState('');
  return (
    <label className="one-field">
      Code from the text message
      <input
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        value={code}
        onChange={e => {
          const next = onlyDigits(e.target.value).slice(0, 6);
          setCode(next);
          if (next.length === 6 && next !== code) onComplete(next);
        }}
      />
    </label>
  );
}`,
        notes: [
          'One label, one field, no focus code. Wide letters come from `letter-spacing` and a monospaced font.',
          'There is no `maxLength={6}` here either. In our test, pasting "482 913" into a field with this limit left "482 91", because the space took a place.'
        ] },
      { label: 'otp.test.jsx: type, correct, paste, fill, fail', lang: 'jsx',
        code: `// otp.test.jsx: type, correct, paste, fill, fail
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { CodeInput } from './CodeInput';
import { Door } from './Door';
import { fill, typed } from './fill';
import { OneField } from './OneField';

const box = n => screen.getByRole('textbox', { name: \`Digit \${n} of 6\` });
const shown = () => screen.getAllByRole('textbox').map(b => b.value || '_').join('');
const at = () => screen.getAllByRole('textbox').indexOf(document.activeElement) + 1;
const setup = onComplete => {
  render(<CodeInput label="Code" name="code" onComplete={onComplete} />);
  return userEvent.setup();
};

test.each([
  ['______', 0, '4', '4_____', 1],
  ['______', 0, '482 913', '482913', 5],
  ['11____', 1, '482913', '482913', 5],             // a whole code, dropped into box 2
  ['48____', 2, '29', '4829__', 4],
  ['4829__', 4, '1377', '482913', 5],
  ['482913', 2, '', '48_913', 2],
  ['______', 0, 'abc', '______', 0]
])('fill %s, box %i, "%s"', (before, i, text, after, focus) => {
  const result = fill([...before].map(c => (c === '_' ? '' : c)), i, text);
  expect(result.digits.map(d => d || '_').join('')).toBe(after);
  expect(result.focus).toBe(focus);
});

test('a digit beside the old one replaces it', () => {
  expect([typed('4', '47'), typed('4', '74'), typed('4', '44'), typed('', '4')]).toEqual(['7', '7', '4', '4']);
});

test('typing goes on by itself, Backspace goes back', async () => {
  const onComplete = vi.fn();
  const user = setup(onComplete);
  await user.click(box(1));
  await user.keyboard('4829');
  expect([shown(), at()]).toEqual(['4829__', 5]);
  await user.keyboard('{Backspace}{Backspace}');
  expect([shown(), at()]).toEqual(['48____', 3]);
  await user.keyboard('2913');
  expect(shown()).toBe('482913');
  expect(onComplete.mock.calls).toEqual([['482913']]);
});

test('a digit in the middle can be replaced', async () => {
  const user = setup();
  await user.click(box(1));
  await user.keyboard('482213{ArrowLeft}{ArrowLeft}9');
  expect([shown(), at()]).toEqual(['482913', 5]);
});

test('paste and autofill reach all boxes', async () => {
  const onComplete = vi.fn();
  const user = setup(onComplete);
  await user.click(box(3));
  await user.paste('Your code is 048 213.');
  expect(shown()).toBe('048213');
  expect(onComplete).toHaveBeenLastCalledWith('048213');
  fireEvent.change(box(1), { target: { value: '482913' } });    // this is how a phone fills it
  expect(onComplete).toHaveBeenLastCalledWith('482913');
});

test('a wrong code: new boxes, a reason, and the focus at the start', async () => {
  const check = vi.fn(async code => (code === '482913' ? 'open' : 'wrong'));
  render(<Door check={check} />);
  const user = userEvent.setup();
  await user.click(box(1));
  await user.keyboard('111111');
  expect((await screen.findByRole('alert')).textContent).toMatch(/not right/);
  await vi.waitFor(() => expect(at()).toBe(1));
  expect(shown()).toBe('______');
  await user.keyboard('482913');
  expect((await screen.findByRole('status')).textContent).toMatch(/open/);
  expect(check).toHaveBeenCalledTimes(2);
});

test('no network: the code stays, and the button asks again', async () => {
  const check = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue('open');
  render(<Door check={check} />);
  const user = userEvent.setup();
  await user.click(box(1));
  await user.paste('482913');
  await screen.findByText(/could not check/);
  expect(shown()).toBe('482913');
  await user.click(screen.getByRole('button', { name: 'Open' }));
  await screen.findByRole('status');
});

test('one field does the same', async () => {
  const onComplete = vi.fn();
  render(<OneField onComplete={onComplete} />);
  const user = userEvent.setup();
  await user.click(screen.getByRole('textbox'));
  await user.paste('482 913');
  expect(onComplete.mock.calls).toEqual([['482913']]);
});`,
        notes: [
          'These 14 tests passed with Vitest 5.1.2, React 19.3.1 and jsdom 31.3.0.',
          'The helper `shown` turns the boxes into a short text such as "48____". That makes each test easy to read.',
          'The test with a wrong code checks three things together: the reason, the empty boxes and the focus.'
        ] }
    ],
    demos: [
      {
        title: 'The door of the tool library',
        intro: 'The right code is 482 913. Type it, copy it from the message and paste it, or let the "phone" fill it in. Then try a wrong one.',
        markup: `<div class="demo-controls"><label class="ot-check"><input type="checkbox" class="ot-max"> with maxlength="1"</label><label class="ot-check"><input type="checkbox" class="ot-off"> no connection</label><button type="button" class="ot-phone">Let the phone fill it in</button></div>
          <div class="demo-stage"><p class="ot-sms">Message: Your code is <b>482 913</b>.</p><fieldset class="ot-set"><legend>Code from the text message</legend><div class="ot-row" dir="ltr"></div></fieldset><p><button type="button" class="ot-open">Open</button></p><p class="ot-msg" role="status"></p></div><p class="demo-readout ot-read" aria-live="off"></p>`,
        css: '.ot-check{flex-direction:row!important;align-items:center;gap:6px!important}.ot-sms{user-select:text}.ot-set{border:0;margin:0;padding:0}.ot-set legend{padding:0 0 6px;font-weight:600}.ot-row{display:flex;gap:8px}.ot-row input{width:44px;height:52px;padding:0;font:inherit;font-size:1.5rem;text-align:center}.ot-row input:nth-child(3){margin-right:12px}.ot-row .is-bad{border:2px solid #f87171}.ot-msg{min-height:1.6em}:root[data-theme="light"] .ot-row .is-bad{border-color:#b91c1c}',
        js(root, G) {
          const $ = s => root.querySelector(s), N = 6; let digits = Array(N).fill(''), busy = false, checks = 0, open = false;
          const only = t => t.replace(/\D/g, '');
          const boxes = digits.map((_, i) => G.el('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', 'aria-label': 'Digit ' + (i + 1) + ' of 6' }));
          G.put($('.ot-row'), boxes);
          const say = (t, bad) => { G.put($('.ot-msg'), t); boxes.forEach(b => b.classList.toggle('is-bad', !!bad)); };
          const draw = () => { boxes.forEach((b, i) => { b.value = digits[i]; }); G.put($('.ot-read'), 'digits: [' + digits.map(d => "'" + d + "'").join(', ') + '] · checks: ' + checks); };
          function write(at, text) {
            let fresh = only(text); const had = text !== '';
            if (fresh.length >= N) at = 0;
            if (fresh === '') digits[at] = '';
            for (const d of fresh.slice(0, N - at)) digits[at++] = d;
            draw();
            if (had) { const b = boxes[Math.min(at, N - 1)]; b.focus(); b.select(); if (digits.every(Boolean)) check(); }
          }
          function check() {
            if (busy) return; const code = digits.join('');
            if (code.length < N) { say('There are still empty boxes.'); return; }
            busy = true; checks++; say('Checking…'); draw();
            setTimeout(() => {
              busy = false;
              if ($('.ot-off').checked) { say('We could not check the code. Press Open to try again.', true); return; }
              if (code === '482913') { open = true; say('The door is open. Take the drill from shelf 4.'); return; }
              digits.fill(''); draw(); boxes[0].focus(); say('This code is not right. Look at the newest message.', true);
            }, 500);
          }
          boxes.forEach((b, i) => {
            b.addEventListener('input', () => { const old = digits[i]; let v = b.value; if (old && v.length === 2) v = v.replace(old, ''); write(i, v); });
            b.addEventListener('paste', e => { if ($('.ot-max').checked) return; e.preventDefault(); write(i, e.clipboardData.getData('text')); });
            b.addEventListener('focus', () => b.select());
            b.addEventListener('keydown', e => {
              if (e.key === 'Enter') { check(); return; }
              if (e.key === 'Backspace' && digits[i] === '' && i > 0) { e.preventDefault(); digits[i - 1] = ''; draw(); boxes[i - 1].focus(); return; }
              const to = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: N - 1 }[e.key];
              if (to === undefined || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
              e.preventDefault(); if (boxes[to]) boxes[to].focus();
            });
          });
          $('.ot-max').addEventListener('change', e => { boxes.forEach(b => { if (e.target.checked) b.maxLength = 1; else b.removeAttribute('maxlength'); }); digits.fill(''); say(''); draw(); });
          $('.ot-phone').addEventListener('click', () => { const text = '482913'; write(0, $('.ot-max').checked ? text.slice(0, 1) : text); });
          $('.ot-open').addEventListener('click', check);
          draw();
        },
        read: 'With `maxlength="1"` a pasted code fills one box, and the button that plays the phone does the same. With "no connection" the code stays in the boxes, and Open sends it again. Look at the number of checks: the sixth digit starts exactly one.'
      },
      {
        title: 'Which text survives?',
        intro: 'Choose what somebody has copied, and what the field does with it. This is a calculation, no clipboard is used.',
        markup: `<div class="demo-controls"><label>Copied text <select class="cp-text"><option>482913</option><option>482 913</option><option>048 213</option><option>Your code is 482 913.</option><option>482-913</option></select></label><label>The field <select class="cp-how"><option value="max">one field, maxlength="6"</option><option value="number">one field, turned into a number</option><option value="clean">one field, digits only</option><option value="one">six boxes, maxlength="1"</option></select></label></div>
          <div class="demo-stage"><p class="cp-out"></p></div><p class="demo-readout cp-read" aria-live="polite"></p>`,
        css: '.cp-out{margin:0;font:700 1.6rem ui-monospace,Menlo,Consolas,monospace;letter-spacing:.2em;min-height:2.2rem;white-space:pre}',
        js(root, G) {
          const $ = s => root.querySelector(s);
          function draw() {
            const text = $('.cp-text').value, how = $('.cp-how').value, digits = text.replace(/\D/g, '');
            const got = how === 'max' ? text.slice(0, 6) : how === 'clean' ? digits.slice(0, 6) : how === 'one' ? text.slice(0, 1).replace(/\D/g, '') : String(Number(digits));
            G.put($('.cp-out'), got || ' ');
            G.put($('.cp-read'), got === digits ? 'All six digits have arrived.' : 'Lost: the server expects ' + digits + ' and gets ' + (got.trim() ? '“' + got + '”' : 'nothing') + '.');
          }
          $('.cp-text').addEventListener('change', draw); $('.cp-how').addEventListener('change', draw); draw();
        },
        read: 'Only "digits only" is right for all five texts. The number is right until a code begins with 0, and one code in ten does.'
      }
    ],
    mistakes: [
      { wrong: 'Each box has `maxLength={1}`, that is what it is for.', right: 'It cuts a pasted or offered code to one digit before you see it. Leave it out and spread the text.' },
      { wrong: 'The code is a number, so I use `type="number"`.', right: '048213 is not 48213. Use text with `inputMode="numeric"`.' },
      { wrong: 'I block pasting, for more safety.', right: 'It makes nothing safer, it hurts people who cannot copy by hand, and it breaks WCAG 3.3.8.' },
      { wrong: 'Backspace works, the browser does it.', right: 'Only in a full box. In an empty one nothing happens unless you go back yourself.' },
      { wrong: 'An effect calls `onComplete` when all boxes are full.', right: 'It can run more than once. Call it in the handler that has filled the last box.' },
      { wrong: 'After every error I empty the boxes.', right: 'After a lost connection the code may be right. Keep it and offer to try again.' },
      { wrong: 'The six boxes explain themselves.', right: 'A screen reader finds six fields without a name. Use a `fieldset`, a `legend` and "Digit 1 of 6".' }
    ],
    say: [
      'First I say that one real field is the simpler design. It gets pasting, deleting and autofill from the browser. If the boxes are wanted, I build them so that they behave like one field.',
      'The heart is one function: it gets the boxes, the place and a text, keeps the digits and spreads them. Typing, pasting and the autofill of the phone all use it. That is why I set no maxLength.',
      'After each digit the focus moves on. Backspace empties a full box, and in an empty one it goes back and empties that. Arrows move, and focusing a box selects its digit.',
      'The first box has autocomplete one-time-code and all have the numeric keyboard. The boxes are in a fieldset with a legend. When the last one is full I call onComplete once. A wrong code empties the boxes and explains itself; a lost connection keeps them.'
    ],
    follow: [
      ['How do you change it to letters and digits?', 'I pass a pattern for the allowed characters and turn everything into capitals inside `fill`. `inputMode` becomes `text`. I would ask the server team to leave out characters that look alike, such as 0 and O or 1 and I. That saves more errors than anything I can do in the field.'],
      ['Why is the code in React state and not simply in the fields?', 'The function needs all six boxes to spread a code and to see when they are full. I could read them from the DOM through refs, and that works, too. With state, the drawing and the value can never disagree, and the tests are simpler. With six small boxes the extra renders do not matter.'],
      ['Should the check start by itself?', 'For a door in the rain, yes, and the page says so beforehand. For a payment I would wait for a button, because the last look at the amount matters more than one saved tap. In both cases the server decides, and a second press during the check is ignored.'],
      ['How does "Send a new code" work with your component?', 'The button is outside of it. After a press I start a countdown, say 30 seconds, change the key so that the boxes are empty, and move the focus to box 1. A status line says "We have sent a new code". Whether the old code still works is a decision of the server, and the sentence should tell the truth about it.'],
      ['How would you show one field as six boxes?', 'A monospaced font, `letter-spacing` of the width of a box, and a background that repeats a frame six times. The cursor then stands in the next box by itself. The weak points are the space after the last digit and very large text settings, so I test both.']
    ],
    quiz: [
      ['The boxes hold 48, the focus is in box 3, and somebody presses Backspace. What happens?', 'Box 3 is empty, so the focus goes to box 2, and the 8 disappears.'],
      ['Somebody has typed 11 and pastes 482913 into box 3. What do the boxes show?', '482913. A whole code starts at box 1, wherever it is pasted.'],
      ['Box 1 holds a 4. The box now reports the value "47". What does `typed` return?', '"7". The old digit is taken out and the new one stays.'],
      ['The code is 048213. Which kind of field loses a digit?', 'One that turns it into a number. The 0 at the beginning disappears.'],
      ['The sixth digit is typed, and at the same moment somebody presses Enter. How often is the code sent?', 'Once. `busy` is already true when the second event arrives.'],
      ['The network fails during the check. Are the boxes emptied?', 'No. The code may be right. The message asks to press Open again.'],
      ['A field has `maxLength={6}` and somebody pastes "482 913". What is in the field?', '"482 91". The space took one of the six places, and the 3 is lost.']
    ],
    takeaways: [
      'One function spreads digits over boxes; typing, pasting and autofill all call it.',
      'No `maxLength` on the boxes, and none on a single field.',
      'A code is text. It may begin with 0.',
      'Backspace empties a full box, and from an empty one it goes back.',
      '`autocomplete="one-time-code"` belongs on the first box.',
      'Report the full code once, in the handler, and ignore a second check while one is running.',
      'Wrong, too old and offline need three sentences, and only the first two empty the boxes.',
      'One real field is simpler. Offer it before you build six.'
    ],
    related: ['html-forms', 'password-field', 'countdown-timer', 'controlled-vs-uncontrolled', 'autocomplete-build'],
    staff: [
      'Limit attempts, lifetime and sending on the server; the page cannot do it.',
      'Bind the code to your address in the last line of the message.',
      'Offer a passkey first, and the code as a second way.',
      'Keep the code out of logs, addresses and analytics.'
    ],
    sources: [
      ['MDN: autocomplete, one-time-code', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete'],
      ['W3C: Understanding WCAG 3.3.8, Accessible Authentication', 'https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html'],
      ['W3C: Understanding WCAG 3.2.2, On Input', 'https://www.w3.org/WAI/WCAG22/Understanding/on-input.html'],
      ['MDN: maxlength', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/maxlength'],
      ['MDN: inputmode', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode'],
      ['MDN: WebOTP API and the format of the message', 'https://developer.mozilla.org/en-US/docs/Web/API/WebOTP_API'],
      ['MDN: paste event', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/paste_event']
    ],
    portal: {
      good: [
        'One pure function spreads digits over the boxes for typing, paste and autofill; no `maxLength`; code stays text; Backspace in an empty box goes back.',
        '`fieldset` and `legend`, `autocomplete="one-time-code"` on box 1, `inputMode="numeric"`, `onComplete` once; wrong or expired empties the boxes, offline keeps them; one field is the simpler design.'
      ],
      code: { lang: 'js', tags: ['react', 'forms', 'focus'], src: "export function fill(digits, at, text) {\n  const fresh = text.replace(/\\D/g, '');\n  const next = [...digits];\n  if (fresh.length >= 6) at = 0;          // a whole code fills all boxes\n  if (fresh === '') next[at] = '';\n  for (const digit of fresh.slice(0, 6 - at)) next[at++] = digit;\n  return { digits: next, focus: Math.min(at, 5) };\n}" }
    }
  });
})();
