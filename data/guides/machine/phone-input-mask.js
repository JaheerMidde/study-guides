(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('phone-input-mask', {
    schema: 3,
    id: 'phone-input-mask',
    track: 'machine',
    order: 40,
    level: 'Medium',
    title: 'Phone Number Input Mask',
    concepts: ['forms', 'input events', 'caret position', 'accessibility', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '30 min', needs: ['Typing 9876543210 shows 98765 43210 (or your chosen pattern)', 'Only digits are kept, and pasting works', 'Deleting in the middle does not jump the cursor to the end', 'The form sends the plain digits'], hints: ['Keep only digits as the real value, and format them for display.', 'Count how many digits are before the cursor, then put the cursor after that many digits in the new text.', 'Use type="tel" and inputmode="numeric", never type="number".'] },
    goal: 'After this guide you can build a phone number field that formats as you type, keeps the cursor in the right place, accepts paste, and sends clean digits to the server.',
    ask: ['Build an input that formats a phone number **as the user types**.', 'Store the **digits only**, but show them with spaces or brackets.', 'What happens to the **cursor** when the user deletes a digit in the middle?'],
    plain: 'My phone field adds spaces as you type. But when I fix a digit in the middle, the cursor jumps to the end. How do real forms avoid that?',
    start: {
      know: 'You know controlled inputs, the `input` event and string methods.',
      need: 'Every mask has two parts: **format the digits** (easy) and **put the cursor back** (the part interviewers watch). Count digits, not characters.'
    },
    words: [
      ['Raw value', 'Only the digits, such as `9876543210`. This is what you store and send.'],
      ['Display value', 'The digits with separators, such as `98765 43210` or `(987) 654-3210`.'],
      ['Pattern', 'A template where `#` stands for a digit, such as `##### #####`.'],
      ['Caret', 'The text cursor. `selectionStart` gives its position as a number of characters.'],
      ['inputmode', 'An attribute that tells phones which keyboard to show, such as `numeric` or `tel`.']
    ],
    big: [
      { figure: 'two' },
      { word: ['Display value', 'Format it from the raw digits every time. Never try to edit the display text in place, because the separators make every position shift.'] }
    ],
    lesson: [
      {
        title: 'Format the digits',
        body: [
          { word: ['Raw value', 'On each input, strip everything that is not a digit with `value.replace(/\\D/g, \'\')`, and cut it to the maximum length.'] },
          { word: ['Pattern', 'Walk the pattern. For each `#`, take the next digit. For any other character, copy it, but only while there are digits left.'] },
          { play: { id: 'format', title: 'Try it: a pattern formatter', task: 'Change the pattern to "(###) ###-####" and try the input "2125550147".', js: "function format(digits, pattern) {\n  let out = '', d = 0;\n  for (const ch of pattern) {\n    if (d >= digits.length) break;     // no trailing separators\n    out += ch === '#' ? digits[d++] : ch;\n  }\n  return out;\n}\n\nconst pattern = '##### #####';\nfor (const typed of ['98', '98765', '987654', '98765-43210', '+91 98765 43210']) {\n  const digits = typed.replace(/\\D/g, '').slice(-10);\n  console.log(JSON.stringify(typed), '->', JSON.stringify(format(digits, pattern)));\n}" } },
          { think: { q: 'Why stop the loop when the digits run out, instead of adding the next separator?', a: 'Otherwise "98765" would show "98765 " with a space the user cannot delete: Backspace removes the space, and your formatter adds it straight back.' } }
        ]
      },
      {
        title: 'Keep the cursor in place',
        body: [
          { word: ['Caret', 'When you set `input.value`, the browser moves the caret to the end. You must put it back with `setSelectionRange`.'] },
          'The rule: before formatting, count the digits to the left of the caret. After formatting, walk the new text and put the caret after the same number of digits.',
          { stepper: 'caret' },
          { code: { label: 'caret.js', lang: 'js', src: "function digitsBefore(text, pos) {\n  return text.slice(0, pos).replace(/\\D/g, '').length;\n}\n\nfunction caretAfterDigits(text, count) {\n  if (count === 0) return 0;\n  let seen = 0;\n  for (let i = 0; i < text.length; i++) {\n    if (/\\d/.test(text[i]) && ++seen === count) return i + 1;\n  }\n  return text.length;\n}", notes: ['Counting **digits** works because separators come and go, but the digits keep their order.', 'Call this on the **input** event, after the browser has applied the key.'] } },
          { think: { q: 'The text is "98765 43210" and the caret is after the 3. The user presses Backspace. Where should the caret be?', a: 'After the 4. Before the key there were 7 digits left of the caret, after it there are 6, and the new text is "98765 4210".' } }
        ]
      },
      {
        title: 'Wire it to the input',
        body: [
          { word: ['inputmode', 'Use `type="tel"` with `inputmode="numeric"` or `"tel"`. The phone shows a number pad, but the field still accepts spaces and plus signs from paste.'] },
          { play: { id: 'mask', run: true, height: 200, title: 'Try it: the whole mask', task: 'Type a number, then click in the middle and delete a digit. Then paste "+91-98765-43210".', html: "<label>Mobile number<br>\n  <input id=\"p\" type=\"tel\" inputmode=\"numeric\" autocomplete=\"tel-national\" placeholder=\"98765 43210\">\n</label>\n<p>Raw value: <code id=\"r\"></code></p>\n<script>\n  const PATTERN = '##### #####', MAX = 10;\n  const input = document.getElementById('p');\n  const format = d => { let o = '', i = 0; for (const c of PATTERN) { if (i >= d.length) break; o += c === '#' ? d[i++] : c; } return o; };\n  const before = (t, p) => t.slice(0, p).replace(/\\D/g, '').length;\n  const after = (t, n) => { if (!n) return 0; let s = 0; for (let i = 0; i < t.length; i++) if (/\\d/.test(t[i]) && ++s === n) return i + 1; return t.length; };\n\n  input.addEventListener('input', () => {\n    const n = before(input.value, input.selectionStart);\n    const digits = input.value.replace(/\\D/g, '').slice(-MAX);\n    input.value = format(digits);\n    const pos = after(input.value, Math.min(n, digits.length));\n    input.setSelectionRange(pos, pos);\n    document.getElementById('r').textContent = digits;\n  });\n</script>" } },
          '`.slice(-MAX)` keeps the **last** ten digits, so a pasted number with a country code such as 91 still fits. For a field with a separate country picker, that is usually what people mean.',
          { think: { q: 'Why not `type="number"`?', a: 'It drops leading zeros, shows spinner arrows, accepts "e" and changes on mouse wheel. A phone number is not a quantity.' } }
        ]
      },
      {
        title: 'The same in React',
        body: [
          'In React, a controlled input sets the value during render. Put the caret back after React has written the new value, in a layout effect.',
          { code: { label: 'PhoneInput.jsx', lang: 'jsx', src: "export function PhoneInput({ value, onChange }) {   // value = digits only\n  const ref = useRef(null);\n  const caret = useRef(null);\n\n  function handle(e) {\n    const el = e.target;\n    const n = digitsBefore(el.value, el.selectionStart);\n    const digits = el.value.replace(/\\D/g, '').slice(-10);\n    caret.current = n;\n    onChange(digits);\n  }\n\n  useLayoutEffect(() => {\n    if (caret.current == null || document.activeElement !== ref.current) return;\n    const pos = caretAfterDigits(ref.current.value, caret.current);\n    ref.current.setSelectionRange(pos, pos);\n  }, [value]);\n\n  return <input ref={ref} type=\"tel\" inputMode=\"numeric\" autoComplete=\"tel-national\"\n                value={format(value, '##### #####')} onChange={handle} />;\n}", notes: ['The **parent stores digits**. The input shows the formatted text.', '**`useLayoutEffect`** runs before the browser paints, so the caret never flickers at the end.', 'Only move the caret when the field has **focus**, or you could steal focus.'] } },
          { think: { q: 'Why does the parent get digits, not the formatted text?', a: 'Validation, storage and the API all want digits. The format is only how the field looks.' } }
        ]
      },
      {
        title: 'Labels, errors and the server',
        body: [
          { list: ['A **visible label**, not only a placeholder. Show the format as hint text: "10 digits, for example 98765 43210".', '**`autocomplete="tel-national"`** or `"tel"` lets the browser fill the number.', 'Check the length **on blur or submit**, not on every key, and link the error with `aria-describedby`.', 'The **server** checks again. For international numbers, store E.164, such as `+919876543210`, and use a library such as libphonenumber.'] },
          { think: { q: 'Should the field block an eleventh digit or allow it and show an error?', a: 'For a fixed national format, block it with the length limit. For international numbers lengths differ, so allow it and validate with a real rule.' } }
        ]
      }
    ],
    deeper: [
      { title: 'beforeinput', body: [
        'The `beforeinput` event tells you what is about to change, with `inputType` such as `deleteContentBackward`. Some masks use it to skip over a separator when Backspace hits one.'
      ] },
      { title: 'IME and Android keyboards', body: [
        'Some Android keyboards send whole words and change text in ways that are hard to predict. Test on a real phone, and keep the logic "digits in, digits out" so odd events still end in a valid value.'
      ] }
    ],
    walk: [
      'A checklist to say out loud while you build:',
      { lines: { title: 'Phone mask, step by step', lang: 'text', rows: [
        ['raw = value.replace(/\\D/g, "")', 'Keep only digits.'],
        ['raw = raw.slice(-10)', 'Limit the length, keeping the end for pasted country codes.'],
        ['n = digitsBefore(value, selectionStart)', 'Remember where the user was.'],
        ['display = format(raw, pattern)', 'Rebuild the text from the pattern.'],
        ['setSelectionRange(caretAfterDigits(display, n))', 'Put the caret back.'],
        ['send raw', 'The form and the server get digits only.']
      ] } }
    ],
    mistakes: [
      { wrong: '`type="number"` for a phone.', right: '`type="tel"` with `inputmode="numeric"`.' },
      { wrong: 'Editing the display string directly.', right: 'Format from the raw digits every time.' },
      { wrong: 'Letting the caret jump to the end.', right: 'Count digits before the caret, and restore with setSelectionRange.' },
      { wrong: 'Adding a separator after the last digit.', right: 'Stop formatting when the digits run out.' },
      { wrong: 'Sending the formatted text to the API.', right: 'Send the digits, or E.164 for international numbers.' }
    ],
    say: [
      'I keep the digits as the real value and format them from a pattern where hash means a digit, stopping when the digits run out so there is never a trailing separator.',
      'Setting the value moves the caret to the end, so before formatting I count how many digits are left of the caret, and afterwards I place it after the same number of digits with setSelectionRange. In React I do that in a layout effect.',
      'The input is type tel with inputmode numeric and an autocomplete value, it has a visible label and hint, I validate on blur, and the server gets digits or an E.164 string and checks again.'
    ],
    follow: [
      ['How do you support several countries?', 'A country picker sets the pattern and length, or use a library with real phone rules.'],
      ['What about the Delete key, not Backspace?', 'The digit-counting rule works for both, because it only looks at the result.'],
      ['How do you test it?', 'Unit test format and the caret helpers, then a browser test that types, deletes in the middle and pastes.'],
      ['Should you use a mask library?', 'For many formats, yes. In the interview, show you understand the caret problem first.']
    ],
    quiz: [
      ['What does the field store?', 'Only the digits.'],
      ['Which regex removes everything but digits?', '`/\\D/g`.'],
      ['Which attribute shows a number pad?', '`inputmode="numeric"`.'],
      ['What moves the caret back?', '`setSelectionRange(pos, pos)`.'],
      ['What do you count to restore the caret?', 'The digits before it.'],
      ['Why not `type="number"`?', 'It drops leading zeros and treats the value as a quantity.']
    ],
    takeaways: [
      'Digits are the value, the format is only display.',
      'Format from a pattern and stop when digits run out.',
      'Restore the caret by counting digits.',
      'type="tel", inputmode and autocomplete.',
      'Validate on blur, and again on the server.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 130', title: 'Raw and display',
        desc: 'The raw value 9876543210 goes through the pattern ##### ##### and becomes the display value 98765 43210.',
        caption: 'Store the left, show the right.',
        svg: `${B(10, 35, 130, 60, 'f-green', 'raw', '9876543210')}${A('M144 65 H216')}${T(180, 55, 'pattern', 'd-dim d-small d-mid')}${B(220, 35, 130, 60, 'f-blue', 'display', '98765 43210')}`
      }
    ],
    steppers: [
      {
        id: 'caret', viewBox: '0 0 360 120', title: 'Backspace in the middle',
        desc: 'The caret is after the seventh digit. Backspace removes the 3. The text is formatted again, and the caret goes after the sixth digit.',
        svg: frames([
          ['The text is 98765 43210. The caret is after 3, so 7 digits are to its left.', `${B(20, 35, 320, 50, 'f-grey', '98765 43|210', '7 digits before the caret')}`],
          ['Backspace removes the 3. The browser shows 98765 4210, and 6 digits are left of the caret.', `${B(20, 35, 320, 50, 'f-yellow', '98765 4|210', '6 digits before the caret')}`],
          ['We format the digits again. Setting the value moves the caret to the end.', `${B(20, 35, 320, 50, 'f-red', '98765 4210|', 'caret jumped')}`],
          ['We place it after the sixth digit with setSelectionRange. The user keeps typing in the same place.', `${B(20, 35, 320, 50, 'f-green', '98765 4|210', 'caret restored')}`]
        ])
      }
    ],
    demos: [],
    prereqs: [['contact-form', 'controlled inputs and labels'], ['regular-expressions', 'the \\D pattern']],
    related: ['otp-input', 'password-field', 'react-hook-form-zod', 'tags-chips-input'],
    staff: [
      'Choose one stored format, such as E.164, for the whole product.',
      'Test masks on real Android and iOS keyboards, not only desktop.',
      'Prefer one shared input component over a mask per form.'
    ],
    sources: [
      ['MDN: input type="tel"', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/tel'],
      ['MDN: inputmode', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode'],
      ['MDN: HTMLInputElement.setSelectionRange()', 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/setSelectionRange'],
      ['MDN: autocomplete attribute', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete']
    ],
    portal: {
      good: ['Store digits only (replace /\\D/g, slice to max), format from a # pattern and stop when digits run out.', 'Count digits before selectionStart, format, then setSelectionRange after the same digit count (useLayoutEffect in React); type="tel", inputmode="numeric", autocomplete, validate on blur, server stores E.164.'],
      code: { lang: 'js', tags: ['forms', 'machine coding'], src: "const n = el.value.slice(0, el.selectionStart).replace(/\\D/g, '').length;\nconst digits = el.value.replace(/\\D/g, '').slice(-10);\nel.value = format(digits);\nconst pos = caretAfterDigits(el.value, n);\nel.setSelectionRange(pos, pos);" }
    }
  });
})();
