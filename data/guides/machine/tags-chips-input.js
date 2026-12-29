(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('tags-chips-input', {
    schema: 3,
    id: 'tags-chips-input',
    track: 'machine',
    order: 17,
    level: 'Medium',
    title: 'Tags / Chips Input (invite by email)',
    concepts: ['react', 'forms', 'validation', 'accessibility', 'machine coding'],
    verified: '2026-12-29',
    build: { time: '40 min', needs: ['Enter or comma adds a tag', 'Pasting a list adds several', 'Backspace removes the last one', 'Duplicates and wrong values are explained'], hints: ['Keep two states: the list of finished chips, and the text that is being typed.', 'Write one function `commit(text)` for Enter, comma, paste and blur.', 'Before you remove a chip, move the focus to its neighbour or to the field.'] },
    goal: 'After this guide you can build a field in which each email address becomes a small chip that can be removed again.',
    ask: ['Build a field in which each address becomes a **chip**.', 'Which **separators** do you accept, and what happens to a **pasted list**?', 'What do you do with a **wrong** or a **doubled** address?', 'How do you remove a chip with the **keyboard**, and where is the focus after that?'],
    plain: 'You know it from the "To" field of a mail program: type an address, press Enter, and it becomes a small box with a cross.',
    start: {
      know: 'You know lists in the state, controlled inputs and forms.',
      need: 'Two things are easily mixed up: what is **finished** (the chips), and what is being typed **just now** (the text). We store both separately. Then the rest is simple.'
    },
    words: [
      ['Chip', 'A small box with a text and a cross. Also called tag.'], ['Draft', 'The text that has not become a chip yet.'], ['Commit', 'Turn the draft into chips.'], ['Separator', 'The character between two entries, for example a comma.'], ['Regular expression', 'A pattern for text, for example `/[,;\\s]+/`.'], ['Validation', 'Check whether an entry is allowed.'], ['Duplicate', 'An entry that is there twice.'], ['Hidden field', '`<input type="hidden">`: is sent, but not seen.']
    ],
    big: [
      { figure: 'two' },
      { table: { title: 'When does the draft become chips?', head: ['What happens', 'Commit?'], rows: [['Enter', 'yes'], ['comma or semicolon typed', 'yes'], ['a list is pasted', 'yes, all at once'], ['the field is left', 'yes'], ['Backspace in the empty field', 'no, but the last chip is removed']] } }
    ],
    lesson: [
      {
        title: 'Two values in the state',
        body: [
          { word: ['Chip', 'The finished addresses are an array: `[\'asha@example.com\', \'ravi@example.com\']`.'] },
          { word: ['Draft', 'What is in the text field just now: `\'meena@exa\'`.'] },
          { code: { label: 'the state', lang: 'jsx', src: "const [chips, setChips] = useState([]);\nconst [draft, setDraft] = useState('');\nconst [message, setMessage] = useState('');" } },
          'Some store everything as one text with commas. Then every removal is work with text positions, and that goes wrong easily.',
          { think: { q: 'Would you store in the state which chips are wrong?', a: 'No. This can be calculated from the text of the chip at any time.' } }
        ]
      },
      {
        title: 'Take a text apart',
        body: [
          { word: ['Separator', 'People separate with commas, semicolons, spaces or new lines. We accept all of them.'] },
          { word: ['Regular expression', '`/[,;\\s]+/` means: one or more of comma, semicolon, or any kind of space.'] },
          { play: { id: 'read', title: 'Try it: read a list', js: "function read(text) {\n  return text\n    .split(/[,;\\s]+/)                          // take apart\n    .map(part => part.replace(/^<|>$/g, ''))    // remove < and >\n    .filter(part => part !== '')                // no empty parts\n    .map(part => part.toLowerCase());\n}\n\nconsole.log(read('asha@example.com, ravi@example.com'));\nconsole.log(read('asha@example.com;;  ravi@example.com;'));\nconsole.log(read('asha@example.com\\nravi@example.com\\nmeena@example.com'));\nconsole.log(read('<Asha@Example.com>'));", task: 'What happens with "Asha Rao <asha@example.com>"? How would you keep only the address?' } },
          { think: { q: 'Why the `filter`?', a: 'With a comma at the end, the last part is empty. Without the filter this would become an empty chip.' } }
        ]
      },
      {
        title: 'Reading a regular expression',
        body: [
          'In this guide you see `/[,;\\s]+/` and `/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/`. They look like a typing accident. Read them piece by piece:',
          { table: { title: 'The signs', head: ['Sign', 'Meaning', 'Example'], rows: [
            ['`[,;\\s]`', '**one** character out of this list. `\\s` is any space, tab or line break.', '`,` or `;` or a space'],
            ['`+`', 'the thing before it, once or more', '`[,;\\s]+` fits ", " as a whole'],
            ['`[^\\s@]`', 'one character that is **not** in the list', 'a letter, a digit, a dot'],
            ['`\\.`', 'a real dot. Without `\\` a dot means "any character".', '`.`'],
            ['`^` and `$`', 'the beginning and the end of the text', 'nothing may stand before or after it']
          ] } },
          'Now the second one, from left to right. After the beginning come some characters without space and without `@`. Then `@`, again such characters, a dot, again some, and the end.',
          { play: { id: 'regex', title: 'Try it: does it fit?', task: 'Remove `^` and `$`. What happens to the fourth line?', js: "const isEmail = text => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(text);\nfor (const text of ['asha@example.com', 'asha@example', 'asha example.com', 'to: asha@example.com', 'a@b@c.com', 'asha.rao+shop@mail.example.com'])\n  console.log(isEmail(text) ? 'fits    ' : 'does not', text);\n\nconsole.log('a, b;c\\n d'.split(/[,;\\s]+/));" } },
          'Do not try to write the perfect pattern for all addresses. The official rules are very long, and strict patterns refuse real people, for example with a `+` or a long ending. The pattern should only catch typing mistakes.',
          { think: { q: 'Is `x@y.z` a real address?', a: 'The pattern says yes, and nobody can say whether it exists. Only a mail with a link that somebody presses proves it.' } }
        ]
      },
      {
        title: 'Add: new, doubled, wrong',
        body: [
          { word: ['Commit', 'One function does it for all ways. It sorts each entry:'] },
          { word: ['Duplicate', 'Already there: do not add it a second time, but **say so**.'] },
          { word: ['Validation', 'Wrong, for example without `@`: do **not** throw it away silently. Show it as a red chip. Then the user can see and correct it.'] },
          { play: { id: 'add', title: 'Try it: add', js: "const isEmail = text => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(text);\n\nfunction add(chips, parts) {\n  const next = [...chips];\n  const doubled = [];\n  for (const part of parts) {\n    if (next.includes(part)) doubled.push(part);\n    else next.push(part);\n  }\n  return { next, doubled };\n}\n\nconst result = add(['asha@example.com'], ['ravi@example.com', 'asha@example.com', 'meena@']);\nconsole.log(result);\nconsole.log('wrong:', result.next.filter(chip => !isEmail(chip)));", task: 'Add a maximum of three chips. What do you tell the user about the rest?' } },
          'The pattern for the address is deliberately simple: something, `@`, something, a dot, something. Whether an address really exists only a mail can show.',
          { think: { q: 'Why do we compare within the loop with `next` and not with `chips`?', a: 'Because the same address can also stand twice in the pasted list.' } }
        ]
      },
      {
        title: 'Enter, comma, leaving',
        body: [
          'Enter normally **sends** the form. In our field it should make a chip instead. But only if there is a draft. With an empty field, Enter may send.',
          { code: { label: 'Enter', lang: 'jsx', src: "if (event.key === 'Enter' && draft.trim() !== '') {\n  event.preventDefault();       // do not send yet\n  commit(draft);\n}" } },
          'You do not recognise the comma in `onKeyDown`, but in the **new text**. Many phones do not say in the key event which character was typed.',
          { code: { label: 'comma', lang: 'jsx', src: "function onChange(event) {\n  const text = event.target.value;\n  if (/[,;\\s]/.test(text)) commit(text);\n  else setDraft(text);\n}" } },
          'And when leaving the field: also commit. Many type the last address and go on without Enter. Otherwise it would be missing.',
          { think: { q: 'Somebody types a Japanese or Chinese text and confirms with Enter. What must not happen?', a: 'A chip. So check `event.nativeEvent.isComposing` first.' } }
        ]
      },
      {
        title: 'Paste a whole list',
        body: [
          'A column out of a table has one address per line. But a one-line text field **removes line breaks** when pasting: "asha@example.comravi@example.com". So we have to read the clipboard ourselves:',
          { stepper: 'paste' },
          { code: { label: 'onPaste', lang: 'jsx', src: "function onPaste(event) {\n  const text = event.clipboardData.getData('text');\n  if (!/[,;\\s]/.test(text.trim())) return;    // a single address: normal pasting\n  event.preventDefault();\n  commit(draft + text);\n}" } },
          { demo: 0 },
          { think: { q: 'Why do we leave a single address to the browser?', a: 'Perhaps the person wants to change it afterwards, or paste it into the middle of a text.' } }
        ]
      },
      {
        title: 'Remove, without losing the focus',
        body: [
          'Each chip has a real button with a full name: "Remove asha@example.com". Not only a cross, otherwise a screen reader says "x, button" ten times.',
          'If you press it, the button disappears together with its chip. So first decide where the focus goes: to the next chip, or, if there is none, into the text field.',
          '**Backspace** in the empty field removes the last chip. But a held key repeats itself and would delete everything. `event.repeat` recognises this:',
          { code: { label: 'Backspace', lang: 'jsx', src: "if (event.key === 'Backspace' && draft === '' && !event.repeat && chips.length > 0) {\n  remove(chips.at(-1));\n}" } },
          { word: ['Hidden field', 'So that a normal form sends the list, put one hidden field per chip into the form: `<input type="hidden" name="email" value={chip} />`.'] },
          { demo: 1 },
          { think: { q: 'How does somebody who cannot see the chips learn that something has changed?', a: 'With a message in `role="status"`: "asha@example.com removed".' } }
        ]
      },
      {
        title: 'Change the order',
        body: [
          'In some fields the order counts: the first tag is shown on the product, or the first address is the main contact. Then people want to move chips.',
          'First think of the **result**: a list in which one entry stands in another place. This is a small pure function, and everything else only calls it:',
          { play: { id: 'reorder', title: 'Try it: move one entry', task: 'Move "a" to the end. Which number do you need for `to`?', js: "function moveItem(list, from, to) {\n  if (from === to || to < 0 || to >= list.length) return list;   // nothing to do\n  const next = list.toSpliced(from, 1);                          // a new list without the entry\n  return next.toSpliced(to, 0, list[from]);                      // put it in at the new place\n}\nconst chips = ['a', 'b', 'c', 'd'];\nconsole.log('c to the front:   ', moveItem(chips, 2, 0));\nconsole.log('b one to the right:', moveItem(chips, 1, 2));\nconsole.log('too far to the left:', moveItem(chips, 0, -1));\nconsole.log('the old list:     ', chips);" } },
          'Now three ways to call this function. Build them in this order:',
          { ordered: ["**Keyboard:** the chip's button has the focus. Alt+arrow left and Alt+arrow right move it. The focus stays on it.", '**Buttons:** in a small menu of the chip: "Move left", "Move right", "Move to the front". This helps people who cannot drag.', '**Dragging:** with pointer events, as in the guide on the Kanban board.'] },
          { lines: { title: 'with the keyboard', lang: 'jsx', rows: [
            ['function onChipKeyDown(event, index) {', 'At the button of each chip.'],
            ['  if (!event.altKey) return;', 'Without Alt, the arrow keys only go from chip to chip.'],
            ['  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];', 'One place to the left or right. For other keys `undefined`.'],
            ['  if (!step) return;', 'Another key: not for us.'],
            ['  event.preventDefault();', 'In some browsers Alt+arrow left means "one page back".'],
            ['  setChips(moveItem(chips, index, index + step));', 'Move it.'],
            ['  setMessage(`${chips[index]}, place ${index + step + 1} of ${chips.length}`);', 'A screen reader says the new place.'],
            ['}', 'The end.']
          ] } },
          'While dragging, how do you know where the chip would land? Chips stand in several lines, so left and right are not enough. The simplest way: find the chip under the pointer with `document.elementFromPoint(x, y)`. If the pointer is in its left half, insert before it, otherwise after it.',
          'For this the `key` of each chip must be its text and not the index. With the index, React would keep the elements in their places and only exchange the texts. The focus would stay at the old place.',
          { callout: { kind: 'warn', title: 'Say that the order counts', paras: ['If nobody knows that the first chip is special, sorting is useless. Write "Main tag" at the first one.'] } },
          { think: { q: 'Why must the function give back the same list when `to` is too large?', a: 'Then `setChips` gets the same object, and React draws nothing. Without the check, the chip would land in a strange place or an `undefined` would appear.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Suggestions', body: [
        'If contacts should be suggested, combine it with the autocomplete box: choosing calls the same `commit` function.'
      ] },
      { title: 'Edit a chip', body: [
        'A double click takes the text back into the field and removes the chip. For the keyboard, offer Enter on the chip. Often removing and typing again is enough.'
      ] },
      { title: 'Large lists', body: [
        'With 500 addresses, chips are not readable any more. Then show "497 more", or offer a file for uploading.'
      ] },
      { title: 'The server checks again', body: [
        'The check in the browser helps honest people. Whatever arrives at the server must be checked there once more, and the number of invitations limited.'
      ] }
    ],
    walk: [
      'The complete component:',
      { code: { label: 'ChipsInput.jsx', lang: 'jsx', src: "const isEmail = text => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(text);\n\nfunction read(text) {\n  return text\n    .split(/[,;\\s]+/)\n    .map(part => part.replace(/^<|>$/g, '').toLowerCase())\n    .filter(part => part !== '');\n}\n\nfunction ChipsInput({ label, name, chips, onChange }) {\n  const id = useId();\n  const [draft, setDraft] = useState('');\n  const [message, setMessage] = useState('');\n  const inputRef = useRef(null);\n  const listRef = useRef(null);\n\n  function commit(text) {\n    const next = [...chips];\n    const doubled = [];\n    for (const part of read(text)) {\n      if (next.includes(part)) doubled.push(part);\n      else next.push(part);\n    }\n    const wrong = next.slice(chips.length).filter(chip => !isEmail(chip));\n    onChange(next);\n    setDraft('');\n    setMessage([\n      next.length > chips.length && next.length - chips.length + ' added.',\n      doubled.length > 0 && 'Already there: ' + doubled.join(', ') + '.',\n      wrong.length > 0 && 'Please check: ' + wrong.join(', ') + '.',\n    ].filter(Boolean).join(' '));\n  }\n\n  function remove(chip) {\n    const index = chips.indexOf(chip);\n    const buttons = listRef.current.querySelectorAll('button');\n    (buttons[index + 1] ?? inputRef.current).focus();      // first the focus\n    onChange(chips.filter(c => c !== chip));\n    setMessage(chip + ' removed.');\n  }\n\n  function onKeyDown(event) {\n    if (event.nativeEvent.isComposing) return;\n    if (event.key === 'Enter' && draft.trim() !== '') {\n      event.preventDefault();\n      commit(draft);\n    } else if (event.key === 'Backspace' && draft === '' && !event.repeat && chips.length > 0) {\n      remove(chips.at(-1));\n    }\n  }\n\n  return (\n    <div className=\"chips\">\n      <label htmlFor={id}>{label}</label>\n      <ul ref={listRef}>\n        {chips.map(chip => (\n          <li key={chip} className={isEmail(chip) ? 'chip' : 'chip wrong'}>\n            {chip}\n            <button type=\"button\" aria-label={'Remove ' + chip} onClick={() => remove(chip)}>×</button>\n            <input type=\"hidden\" name={name} value={chip} />\n          </li>\n        ))}\n      </ul>\n      <input\n        id={id}\n        ref={inputRef}\n        inputMode=\"email\"\n        autoComplete=\"off\"\n        value={draft}\n        onChange={event => {\n          const text = event.target.value;\n          if (/[,;\\s]/.test(text)) commit(text);\n          else setDraft(text);\n        }}\n        onKeyDown={onKeyDown}\n        onBlur={() => { if (draft !== '') commit(draft); }}\n        onPaste={event => {\n          const text = event.clipboardData.getData('text');\n          if (!/[,;\\s]/.test(text.trim())) return;\n          event.preventDefault();\n          commit(draft + text);\n        }}\n      />\n      <p role=\"status\">{message}</p>\n    </div>\n  );\n}", notes: [
        '**The list belongs to the parent** (`chips`, `onChange`), the draft to the component. So the page can check and send the list.',
        '**`key={chip}`** is safe, because there are no duplicates.',
        '**`buttons[index + 1]`** is the button of the next chip. If there is none, the focus goes into the text field.',
        '**The message** tells what has happened: added, already there, wrong.'
      ] } },
      { code: { label: 'Invite.jsx', lang: 'jsx', src: "function Invite({ send }) {\n  const [chips, setChips] = useState([]);\n  const allRight = chips.length > 0 && chips.every(isEmail);\n\n  function onSubmit(event) {\n    event.preventDefault();\n    if (allRight) send(new FormData(event.currentTarget).getAll('email'));\n  }\n\n  return (\n    <form onSubmit={onSubmit}>\n      <ChipsInput label=\"Invite by email\" name=\"email\" chips={chips} onChange={setChips} />\n      <button>Send {chips.length} invitations</button>\n    </form>\n  );\n}", notes: ['**`getAll(\'email\')`** returns all values of the hidden fields as an array.'] } }
    ],
    mistakes: [
      { wrong: 'One text with commas as state.', right: 'A list for the chips, a text for the draft.' },
      { wrong: 'Recognising the comma in `onKeyDown`.', right: 'Look into the new text. On phones the key event does not help.' },
      { wrong: 'A wrong address disappears.', right: 'Show it in red and name it. Otherwise somebody is missing, and nobody knows why.' },
      { wrong: 'Enter always makes a chip.', right: 'With an empty field, Enter may send the form.' },
      { wrong: 'The cross is a `<span>`.', right: 'A button with the name "Remove asha@example.com".' },
      { wrong: 'Moving chips only by dragging.', right: 'Add Alt with the arrow keys, or a small menu "Move left, move right". Both call the same function.' }
    ],
    say: [
      'I separate the finished list, which belongs to the page, from the draft, which belongs to the field.',
      'One function commits. Enter, comma, pasting and leaving the field all use it. It separates at commas, semicolons, spaces and new lines. Doubled ones are named, wrong ones are shown as red chips.',
      'I read the clipboard myself, because a one-line field deletes line breaks. When removing, I first move the focus to the next chip. And hidden fields make the list part of the form.'
    ],
    follow: [
      ['What if at most eight are allowed?', 'Add until it is full. Leave the rest in the text field and say: "Only 8 are possible, 2 were not added."'],
      ['Is `Asha@example.com` the same as `asha@example.com`?', 'In practice yes. That is why we write everything in small letters before comparing.'],
      ['Why not check every address with a very exact pattern?', 'The real rules are complicated, and strict patterns reject right addresses. A simple check finds typing mistakes, a mail proves the rest.'],
      ['Controlled or uncontrolled?', 'The list is controlled by the parent. The draft interests nobody outside, so it stays inside.'],
      ['How do you let people sort the chips?', 'A pure function moves one entry in the list. Keyboard, buttons and dragging all call it. I announce the new place, and the key is the text and not the index.']
    ],
    quiz: [
      ['Which two values are in the state?', 'The list of chips and the draft.'],
      ['What does `/[,;\\s]+/` recognise?', 'Commas, semicolons and all kinds of spaces.'],
      ['Why do we read the clipboard ourselves?', 'A one-line field removes line breaks.'],
      ['What happens to a wrong address?', 'It is shown as a red chip and named.'],
      ['When does Enter send the form?', 'If the field is empty.'],
      ['Where does the focus go after removing?', 'To the next chip, otherwise into the text field.'],
      ['What does `[^@]` mean in a regular expression?', 'One character that is not `@`. The `^` at the beginning of the brackets means "not".']
    ],
    takeaways: [
      'Finished list and draft separately.',
      'One `commit` for all ways.',
      'Never throw anything away silently.',
      'First move the focus, then remove.',
      'Hidden fields for the form.'
    ],
    figures: [
      {
        id: 'two', viewBox: '0 0 360 150', title: 'Finished and in progress',
        desc: 'Two chips asha and ravi with a cross, next to them the text meena@exa. Below: chips belongs to the page, draft to the field.',
        caption: 'Left the list, right the text that is being typed.',
        svg: `${B(6, 10, 348, 60, 'f-grey', '')}${B(16, 22, 92, 36, 'f-green', 'asha  ×')}${B(116, 22, 92, 36, 'f-green', 'ravi  ×')}${T(222, 45, 'meena@exa', 'd-text')}${A('M112 104 V76')}${T(112, 122, 'chips: a list', 'd-bold d-mid')}${A('M266 104 V76')}${T(266, 122, 'draft: a text', 'd-bold d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'paste', viewBox: '0 0 360 170', title: 'A pasted list',
        desc: 'Three lines are taken apart, compared and sorted: asha is already there, ravi is new, meena@ is wrong.',
        svg: frames([
          ['The clipboard contains three lines. We read it before the field removes the line breaks.', `${B(90, 10, 180, 76, 'f-yellow', 'clipboard', 'asha, ravi, meena@')}`],
          ['Take apart: three entries.', `${B(8, 20, 104, 44, 'f-blue', 'asha')}${B(128, 20, 104, 44, 'f-blue', 'ravi')}${B(248, 20, 104, 44, 'f-blue', 'meena@')}`],
          ['Compare each one. asha is already in the list, meena@ is not a complete address.', `${B(8, 20, 104, 44, 'f-grey d-dash', 'asha', 'already there')}${B(128, 20, 104, 44, 'f-green', 'ravi', 'new')}${B(248, 20, 104, 44, 'f-red', 'meena@', 'wrong')}`],
          ['Result: two new chips, one of them red. And a message that names both problems.', `${B(8, 20, 104, 44, 'f-green', 'asha')}${B(128, 20, 104, 44, 'f-green', 'ravi')}${B(248, 20, 104, 44, 'f-red', 'meena@')}${T(8, 104, '2 added. Already there: asha.', 'd-text')}${T(8, 130, 'Please check: meena@', 'd-text')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Take a list apart',
        intro: 'Paste or type a list with any separators.',
        markup: `<div class="demo-controls"><label for="cr-t">List</label> <textarea id="cr-t" class="cr-t" rows="3" cols="32"></textarea></div><div class="demo-stage"><p class="cr-o"></p></div><p class="demo-readout cr-r" aria-live="polite"></p>`,
        css: `.cr-o{display:flex;flex-wrap:wrap;gap:6px}.cr-o span{border:1px solid var(--good);border-radius:999px;padding:2px 10px}.cr-o .bad{border-color:var(--bad)}.cr-t{max-width:100%}`,
        js(root, G) {
          const t = root.querySelector('.cr-t'), o = root.querySelector('.cr-o'); t.value = 'asha@example.com, ravi@example.com;\nmeena@ asha@example.com';
          function draw() { const p = t.value.split(/[,;\s]+/).map(x => x.replace(/^<|>$/g, '').toLowerCase()).filter(Boolean), u = [...new Set(p)], ok = x => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x); o.replaceChildren(...u.map(x => { const s = document.createElement('span'); s.textContent = x; if (!ok(x)) s.className = 'bad'; return s; })); G.put(root.querySelector('.cr-r'), p.length + ' entries, ' + (p.length - u.length) + ' doubled, ' + u.filter(x => !ok(x)).length + ' wrong.'); }
          t.addEventListener('input', draw); draw();
        },
        read: 'Red ones are not thrown away. The user should see them.'
      },
      {
        title: 'The finished field',
        intro: 'Type addresses, use Enter, comma, Backspace, and remove one with the keyboard.',
        markup: `<div class="demo-controls"><label for="cf-i">Invite</label> <input id="cf-i" class="cf-i" type="text" autocomplete="off"></div><div class="demo-stage"><p class="cf-l"></p></div><p class="demo-readout cf-r" aria-live="polite"></p>`,
        css: `.cf-l{display:flex;flex-wrap:wrap;gap:6px;min-height:34px}.cf-l span{border:1px solid var(--good);border-radius:999px;padding:2px 4px 2px 12px}.cf-l .bad{border-color:var(--bad)}.cf-l button{border:0;background:none;color:var(--text);padding:4px 8px}`,
        js(root, G) {
          const i = root.querySelector('.cf-i'), l = root.querySelector('.cf-l'), r = root.querySelector('.cf-r'); let c = [];
          const ok = x => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x);
          function draw() { l.replaceChildren(...c.map(x => { const s = document.createElement('span'), b = document.createElement('button'); s.textContent = x; if (!ok(x)) s.className = 'bad'; b.type = 'button'; b.textContent = '×'; b.setAttribute('aria-label', 'Remove ' + x); b.addEventListener('click', () => remove(x)); s.append(b); return s; })); }
          function commit(t) { let n = 0, d = []; for (const p of t.split(/[,;\s]+/).filter(Boolean).map(x => x.toLowerCase())) if (c.includes(p)) d.push(p); else { c.push(p); n++; } i.value = ''; draw(); G.put(r, n + ' added.' + (d.length ? ' Already there: ' + d.join(', ') : '')); }
          function remove(x) { const k = c.indexOf(x); c = c.filter(y => y !== x); draw(); (l.querySelectorAll('button')[k] || i).focus(); G.put(r, x + ' removed.'); }
          i.addEventListener('input', () => { if (/[,;\s]/.test(i.value)) commit(i.value); });
          i.addEventListener('paste', e => { const t = e.clipboardData.getData('text'); if (/[,;\s]/.test(t.trim())) { e.preventDefault(); commit(i.value + ' ' + t); } });
          i.addEventListener('keydown', e => { if (e.key === 'Enter' && i.value.trim()) { e.preventDefault(); commit(i.value); } else if (e.key === 'Backspace' && !i.value && !e.repeat && c.length) remove(c.at(-1)); });
          commit('asha@example.com ravi@example.com'); G.put(r, 'Two chips are already there.');
        },
        read: 'After removing with the keyboard, the focus is on the next chip.'
      }
    ],
    prereqs: [['todo-list', 'a list in the state'], ['html-forms', 'what a form sends'], ['controlled-vs-uncontrolled', 'who owns a value']],
    related: ['todo-list', 'autocomplete-build', 'html-forms', 'otp-input', 'controlled-vs-uncontrolled'],
    staff: [
      'Expect partly failed sending, and leave exactly the failed ones on the page.',
      'Limit sending on the server: this field writes to strangers.',
      'Pass splitting and checking as functions, and the same field serves tags and skills.',
      'Ask whether eighty values belong into chips before you build arrow keys for them.'
    ],
    sources: [
      ['HTML Standard: text state of input, value sanitisation', 'https://html.spec.whatwg.org/multipage/input.html#text-(type=text)-state-and-search-state-(type=search)'],
      ['MDN: paste event', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/paste_event'],
      ['MDN: KeyboardEvent.repeat', 'https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/repeat'],
      ['MDN: KeyboardEvent.isComposing', 'https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing'],
      ['MDN: FormData.getAll()', 'https://developer.mozilla.org/en-US/docs/Web/API/FormData/getAll'],
      ['MDN: input type="email", multiple', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/email'],
      ['React Docs: common components, clipboard and keyboard events', 'https://react.dev/reference/react-dom/components/common']
    ],
    portal: {
      good: ['The finished list belongs to the page, the draft to the field; one `commit` for Enter, comma, paste and blur; read the clipboard yourself, because a one-line field drops line breaks.', 'Wrong entries become marked chips, duplicates are named; on removal move the focus first; Backspace in the empty field removes the last one, but not while the key is held.'],
      code: { lang: 'js', tags: ['react', 'forms', 'validation'], src: "function add(chips, text) {\n  const next = [...chips];\n  const doubled = [];\n  for (const part of text.split(/[,;\\s]+/).filter(Boolean)) {\n    const value = part.toLowerCase();\n    if (next.includes(value)) doubled.push(value);   // also inside the pasted list\n    else next.push(value);\n  }\n  return { next, doubled };\n}" }
    }
  });
})();
