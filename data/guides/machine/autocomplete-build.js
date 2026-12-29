(() => {
  // Small drawing helpers for this file's pictures. They are drawn 360 wide, so they fit on a phone.
  const T = (x, y, s, c = 'd-text d-mid') => `<text class="${c}" x="${x}" y="${y}">${s}</text>`;
  const B = (x, y, w, h, c, ...lines) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    lines.map((l, i) => T(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 18, l, (i ? 'd-dim d-small' : 'd-bold') + ' d-mid')).join('');
  const A = d => `<path class="d-arrow" d="${d}"/>`;
  const L = d => `<path class="d-line" d="${d}"/>`;

  const frames = list => list.map(([caption, svg]) => `<g class="step-frame" data-caption="${caption.replace(/"/g, '&quot;')}">${svg}</g>`).join('');

  registerGuide('autocomplete-build', {
    schema: 3,
    id: 'autocomplete-build',
    track: 'machine',
    order: 11,
    level: 'Medium',
    title: 'Build an autocomplete box',
    concepts: ['react', 'async', 'debounce', 'abortcontroller', 'accessibility', 'combobox'],
    verified: '2026-12-29',
    build: { time: '50 min', needs: ['Debounced requests, old answers ignored', 'Arrow keys, Enter and Escape', 'Loading, empty and error states', 'Combobox roles and highlighted matches'], hints: ['Write down the states first: idle, loading, found, nothing found, failed.', 'Wait 250 ms after the last key before you send a request. In the cleanup of the effect, clear the timer and abort the request.', 'Keep the focus in the input. The arrow keys change an index, and `aria-activedescendant` names the active option.'] },
    goal: 'After this guide you can build a search box that shows suggestions while typing, with the right answers, all keys and good messages.',
    ask: ['Build a search box that suggests products **while you type**.', 'What happens if an **old answer** arrives after a new one?', 'How does somebody choose with the **keyboard only**?', 'Which **ARIA attributes** does it need?'],
    plain: 'You type "pe", and below it "Pen" and "Pencil" appear. What sounds small needs five things at the same time.',
    start: {
      know: 'You know controlled inputs, `useEffect` with cleanup, and debounce.',
      need: 'We do not build everything at once. First a fixed list, then the request, then the messages, then the keyboard. In an interview you do it in the same order.'
    },
    words: [
      ['Autocomplete', 'Suggestions while typing.'], ['Combobox', 'A text field with a list that belongs to it.'], ['Listbox', 'The list of choices.'], ['Debounce', 'Wait for a short pause before you ask.'], ['Race', 'Two requests are on their way, and the order of the answers is random.'], ['AbortController', 'Cancels a request.'], ['Active option', 'The row that is marked with the arrow keys.'], ['aria-activedescendant', 'Points to the active row, while the focus stays in the field.'], ['Live region', 'Text that a screen reader reads out when it changes.']
    ],
    big: [
      { figure: 'parts' },
      { ordered: ['Text field with a fixed list.', 'Ask the server after a pause.', 'Never show an old answer.', 'Messages: loading, nothing found, error.', 'Arrow keys, Enter, Escape.', 'Roles for screen readers.'] }
    ],
    lesson: [
      {
        title: 'Which states are there?',
        body: [
          { word: ['Autocomplete', 'Before you write code, list what can be seen:'] },
          { table: { title: 'Five situations', head: ['State', 'What is shown'], rows: [['nothing typed', 'only the field'], ['loading', '"Loading…"'], ['found', 'the list'], ['nothing found', '"No results for xyz"'], ['error', '"That did not work" and a way to try again']] } },
          'What do you have to remember? Only four things: the text, the answer, the active row, and whether the list is open.',
          { think: { q: 'Would you store "nothing found" as a state of its own?', a: 'No. It can be calculated: the answer is there, and its list is empty.' } }
        ]
      },
      {
        title: 'Ask after a pause',
        body: [
          { word: ['Debounce', 'Somebody types "pencil". Without a pause these are six requests, and five of them are useless. So we wait until 250 milliseconds have passed without a key.'] },
          { lines: { title: 'In the effect', lang: 'jsx', rows: [
            ['const timer = setTimeout(ask, 250);', 'Ask in 250 milliseconds.'],
            ['return () => clearTimeout(timer);', 'If the text changes before that, cancel.']
          ] } },
          'And do not ask for fewer than two letters. "p" finds half the shop.',
          { think: { q: 'Why not wait 1000 milliseconds?', a: 'Then it feels slow. 200 to 300 milliseconds are a good middle.' } }
        ]
      },
      {
        title: 'Never show an old answer',
        body: [
          { word: ['Race', 'You type "pe", pause, and then "pen". Two requests are on their way. If the answer for "pe" arrives **last**, it overwrites the right one.'] },
          { stepper: 'race' },
          { word: ['AbortController', 'As soon as the text changes, we cancel the old request. This happens in the cleanup of the effect.'] },
          'And we store the answer **together with its question**: `{ query: \'pen\', items: [...] }`. If the question does not match the current text, we do not show it.',
          { demo: 0 },
          { think: { q: 'Does debounce alone solve this?', a: 'No. It makes fewer requests, but two with a pause between them can still arrive in the wrong order.' } }
        ]
      },
      {
        title: 'Before typing: recent searches',
        body: [
          'Click into the empty field of a large shop. A list appears: your last searches. This is a common follow-up question, and it raises three points: where to store it, what belongs in it, and how to use it with the keyboard.',
          'Store it in `localStorage`, in the browser of this person. A short list is enough: the newest first, no duplicates, at most five.',
          { play: { id: 'recent', title: 'Try it: the list of recent searches', task: 'Search for "Pen " with a capital letter and a space. Should this be a new entry? Repair it.', js: "function remember(list, text, max = 5) {\n  const clean = text.trim();\n  if (clean === '') return list;                        // nothing was searched\n  const others = list.filter(t => t !== clean);         // remove the old entry with the same text\n  return [clean, ...others].slice(0, max);              // newest first, and not too many\n}\n\nlet list = [];\nfor (const text of ['pen', 'bag', 'pen', 'ink', '', 'paper', 'glue', 'tape']) {\n  list = remember(list, text);\n  console.log((text || '(empty)').padEnd(8), list);\n}" } },
          { table: { title: 'When do you store a search?', head: ['Moment', 'Store it?'], rows: [
            ['each letter that is typed', 'no. The list would be "p", "pe", "pen".'],
            ['a row was chosen', 'yes'],
            ['Enter was pressed', 'yes'],
            ['the request found nothing', 'better not. Nobody wants to repeat it.']
          ] } },
          'Reading and writing `localStorage` can fail: in a private window, if it is full, or if somebody has put something else there. So wrap both in `try` and `catch`, and go on without the list.',
          { lines: { title: 'reading carefully', lang: 'js', rows: [
            ['function load() {', 'Called once, at the first drawing.'],
            ['  try {', 'It may fail.'],
            ["    const list = JSON.parse(localStorage.getItem('recent') ?? '[]');", '`null` if nothing is stored. Then take an empty list.'],
            ["    return Array.isArray(list) ? list.filter(t => typeof t === 'string') : [];", 'Somebody may have stored something else. Trust nothing.'],
            ['  } catch { return []; }', 'Then there are simply no recent searches.'],
            ['}', 'The end.']
          ] } },
          'On the page it is the **same list** with the same arrow keys and roles. Only the rows come from another place: if the field is empty, show `recent`, otherwise the answer of the server. Write a heading above it: "Recent searches".',
          'And give people control: a button "Clear". Searches are private, and a computer is sometimes shared. When somebody logs out, delete the list.',
          { think: { q: 'Where do the little crosses for deleting a single entry go? A row has the role `option`.', a: 'A row of this kind may not contain a button, because the keyboard cannot reach it. Take one button "Clear" below the list, or let the Delete key remove the active row and say so in a hint.' } }
        ]
      },
      {
        title: 'The keyboard',
        body: [
          { word: ['Active option', 'The focus **stays in the text field**, so that you can go on typing. The arrow keys only move a mark.'] },
          { lines: { title: 'The keys', lang: 'jsx', rows: [
            ['ArrowDown', 'Next row. After the last one, back to the first.'],
            ['ArrowUp', 'The other way round.'],
            ['Enter', 'Take the active row.'],
            ['Escape', 'Close the list.']
          ] } },
          'For the arrow keys you need `event.preventDefault()`. Otherwise the cursor jumps to the beginning or the end of the text.',
          { code: { label: 'round and round', lang: 'js', src: "const next = (active + 1) % items.length;                    // down\nconst previous = (active - 1 + items.length) % items.length;  // up" } },
          { think: { q: 'The list changes while row 5 is active, and now it has only 2 rows. What must happen?', a: 'Set the active row back whenever the text changes. Otherwise it points to nothing.' } }
        ]
      },
      {
        title: 'One table for all keys and states',
        body: [
          'The most difficult thing about this component is not one function but the **mixture**: a key means something else depending on whether the list is open. Write it as a table before you write code:',
          { table: { title: 'Key and state', head: ['Key', 'List closed', 'List open, no row active', 'List open, a row active'], rows: [
            ['arrow down', 'open the list', 'first row', 'next row, after the last the first'],
            ['arrow up', 'open the list', 'last row', 'row before it'],
            ['Enter', 'send the form', 'search for the typed text', 'choose the row, **do not** send the form'],
            ['Escape', 'empty the field', 'close', 'close, the typed text stays'],
            ['Tab', 'go on', 'close, go on', 'close, go on']
          ] } },
          'Many solutions fail in one cell: Enter with an active row **and** the form is sent. So `preventDefault()` only if a row is active.',
          { play: { id: 'keys', title: 'Try it: the table as a function', task: 'Add `Home` and `End`. In a text field they normally move the cursor. Do you want to change this?', js: "// active: -1 means \"no row\". Returns the new state, and what should be done.\nfunction press(key, { open, active }, count) {\n  if (!open) return key.startsWith('Arrow') ? { open: true, active: -1 } : { open, active };\n  switch (key) {\n    case 'ArrowDown': return { open, active: (active + 1) % count };\n    case 'ArrowUp':   return { open, active: active <= 0 ? count - 1 : active - 1 };\n    case 'Escape':    return { open: false, active: -1 };\n    case 'Enter':     return { open: false, active: -1, choose: active };   // -1: search for the text\n    default:          return { open, active: -1 };                          // typing: no row is active\n  }\n}\n\nlet state = { open: false, active: -1 };\nfor (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp', 'Enter']) {\n  state = press(key, state, 3);\n  console.log(key.padEnd(10), JSON.stringify(state));\n}" } },
          'A function like this is easy to test: one line for each cell of the table. In the component you only call it and store the result.',
          { think: { q: 'Why does ArrowUp check `active <= 0` and not calculate with `%` like ArrowDown?', a: 'At the beginning `active` is -1. `(-1 - 1 + 3) % 3` would be 1, so the middle row. We want the last one.' } }
        ]
      },
      {
        title: 'Roles for screen readers',
        body: [
          { word: ['Combobox', 'Somebody who cannot see the list must hear that there is one. Attributes on the text field say this:'] },
          { word: ['Listbox', 'The list gets `role="listbox"`, each row `role="option"`.'] },
          { word: ['aria-activedescendant', 'Contains the `id` of the active row. The screen reader reads it out, although the focus is in the field.'] },
          { lines: { title: 'On the text field', lang: 'jsx', rows: [
            ['role="combobox"', 'I am a text field with a list.'],
            ['aria-expanded={true}', 'The list is open.'],
            ['aria-controls="list-id"', 'This is my list.'],
            ['aria-autocomplete="list"', 'I make suggestions.'],
            ['aria-activedescendant="row-2"', 'This row is marked.']
          ] } },
          { word: ['Live region', '"3 results" and "No results" are in an element with `role="status"`. It must already be there when the text changes.'] },
          { think: { q: 'Why does "No results" not belong in the list as a row?', a: 'A listbox contains things that can be chosen. A message cannot be chosen.' } }
        ]
      },
      {
        title: 'Choose with the mouse, and close',
        body: [
          'A small trap: when you press a row with the mouse, the text field loses the focus **first**. If you close the list on `blur`, it is gone before the click arrives.',
          { code: { label: 'the repair', lang: 'jsx', src: "<li role=\"option\" onMouseDown={event => event.preventDefault()} onClick={() => choose(item)}>" } },
          '`preventDefault` on `mousedown` keeps the focus in the field. So `blur` does not happen, and the click arrives.',
          'And after choosing: the text becomes "Pencil", and this would start a new request. So we only ask while the list is **open**.',
          { demo: 1 },
          { think: { q: 'Some people solve it with `setTimeout(close, 100)` on blur. What is bad about it?', a: 'It is a guess. If somebody presses for longer, the click is lost. And in tests you have to wait.' } }
        ]
      }
    ],
    deeper: [
      { title: 'Remember answers', body: [
        'If somebody deletes a letter, you have already asked for this text. Keep answers in a `Map`, or use TanStack Query, which does it for you.'
      ] },
      { title: 'Languages with several key presses', body: [
        'In Japanese or Chinese one character is made of several keys, and Enter confirms the character. So ignore Enter as long as `event.nativeEvent.isComposing` is `true`.'
      ] },
      { title: 'Highlight the match', body: [
        'Split the name into three parts and put the middle one into `<mark>`. Never build it with `innerHTML`: the typed text could contain HTML.'
      ] },
      { title: 'Is a datalist enough?', body: [
        '`<input list="…">` with `<datalist>` is done in two lines. But you can hardly design it. For simple forms it is a good choice.'
      ] }
    ],
    walk: [
      'The complete component. `search` is a function that asks the server and is handed over as a prop:',
      { code: { label: 'Autocomplete.jsx', lang: 'jsx', src: "function Autocomplete({ label, search, onChoose }) {\n  const id = useId();\n  const [text, setText] = useState('');\n  const [open, setOpen] = useState(false);\n  const [active, setActive] = useState(-1);\n  const [answer, setAnswer] = useState({ query: '', items: [], error: false });\n  const [attempt, setAttempt] = useState(0);\n  const input = useRef(null);\n\n  const query = open && text.trim().length >= 2 ? text.trim() : '';\n  const ready = query !== '' && answer.query === query;\n  const items = ready ? answer.items : [];\n\n  useEffect(() => {\n    if (query === '') return;\n    const controller = new AbortController();\n    const timer = setTimeout(async () => {\n      try {\n        const items = await search(query, controller.signal);\n        if (!controller.signal.aborted) setAnswer({ query, items, error: false });\n      } catch {\n        if (!controller.signal.aborted) setAnswer({ query, items: [], error: true });\n      }\n    }, 250);\n    return () => { clearTimeout(timer); controller.abort(); };\n  }, [query, search, attempt]);\n\n  function tryAgain() {\n    setAnswer({ query: '', items: [], error: false });\n    setAttempt(n => n + 1);\n    input.current.focus();\n  }\n\n  function choose(item) {\n    setText(item.name);\n    setOpen(false);\n    setActive(-1);\n    onChoose(item);\n  }\n\n  function onKeyDown(event) {\n    if (event.nativeEvent.isComposing) return;\n    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {\n      event.preventDefault();\n      setOpen(true);\n      if (items.length === 0) return;\n      const step = event.key === 'ArrowDown' ? 1 : -1;\n      const start = active === -1 && step === -1 ? 0 : active;\n      setActive((start + step + items.length) % items.length);\n    } else if (event.key === 'Enter' && items[active]) {\n      event.preventDefault();\n      choose(items[active]);\n    } else if (event.key === 'Escape') {\n      setOpen(false);\n      setActive(-1);\n    }\n  }\n\n  let message = '';\n  if (query !== '') {\n    if (!ready) message = 'Loading…';\n    else if (answer.error) message = 'That did not work.';\n    else if (items.length === 0) message = 'No results for ' + query;\n    else message = items.length + ' results';\n  }\n\n  return (\n    <div onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>\n      <label htmlFor={id}>{label}</label>\n      <input\n        ref={input}\n        id={id}\n        role=\"combobox\"\n        autoComplete=\"off\"\n        aria-autocomplete=\"list\"\n        aria-expanded={items.length > 0}\n        aria-controls={id + '-list'}\n        aria-activedescendant={items[active] ? id + '-' + active : undefined}\n        value={text}\n        onChange={event => { setText(event.target.value); setOpen(true); setActive(-1); }}\n        onKeyDown={onKeyDown}\n      />\n      <ul role=\"listbox\" id={id + '-list'} aria-label={label} hidden={items.length === 0}>\n        {items.map((item, index) => (\n          <li\n            key={item.id}\n            id={id + '-' + index}\n            role=\"option\"\n            aria-selected={index === active}\n            onMouseDown={event => event.preventDefault()}\n            onClick={() => choose(item)}\n          >\n            {item.name}\n          </li>\n        ))}\n      </ul>\n      <p role=\"status\">{message}</p>\n      {ready && answer.error && <button type=\"button\" onClick={tryAgain}>Try again</button>}\n    </div>\n  );\n}", notes: [
        '**`query`** is calculated: empty if the list is closed or the text is too short. So choosing starts no new request.',
        '**`ready`** compares the question of the answer with the current one. An old answer is never shown.',
        '**The cleanup** cancels both: the waiting timer and the running request.',
        '**`message`** is also calculated, out of what we already have.',
        '**`tryAgain`** forgets the failed answer and increases `attempt`. `attempt` is in the dependency list, so the effect runs again and sends the same question once more. The focus goes back to the input, because the button disappears.',
        '**`onBlur`** of the `<div>` also runs when the focus moves from the input to the button. `relatedTarget` is the element that gets the focus. If it lies inside the `<div>`, the list stays open.'
      ] } },
      'And this is how it is used:',
      { code: { label: 'App.jsx', lang: 'jsx', src: "async function searchProducts(query, signal) {\n  const response = await fetch('/api/products?q=' + encodeURIComponent(query), { signal });\n  if (!response.ok) throw new Error('Status ' + response.status);\n  return response.json();\n}\n\nfunction App() {\n  return <Autocomplete label=\"Product\" search={searchProducts} onChoose={item => console.log(item)} />;\n}", notes: ['**`searchProducts` stands outside of the component.** So it is always the same function, and the effect does not start again without need.', '**`encodeURIComponent`:** so that `&` or `#` in the text do not destroy the address.'] } }
    ],
    mistakes: [
      { wrong: 'Debounce prevents mixed-up answers.', right: 'It only makes fewer requests. You must also cancel and compare.' },
      { wrong: 'The arrow keys move the focus into the list.', right: 'Then you can no longer type. The focus stays in the field.' },
      { wrong: 'Closing on blur with a timer.', right: '`preventDefault` on `mousedown` keeps the focus.' },
      { wrong: 'Showing an error after every `catch`.', right: 'Cancelling also ends there. First check `signal.aborted`.' },
      { wrong: '"No results" as a row of the list.', right: 'It is a message: `role="status"`.' },
      { wrong: 'Storing each typed letter as a recent search.', right: 'Store it only when a row was chosen or Enter was pressed.' }
    ],
    say: [
      'I start with the states: nothing typed, loading, found, nothing found, error. Then I build the field with a fixed list, so that something works soon.',
      'I debounce by 250 milliseconds and start at two letters. The cleanup cancels timer and request, and I store the answer together with its question. So an old answer can never be shown.',
      'The focus stays in the field. The arrow keys move the active row, Enter takes it, Escape closes. For screen readers it is a combobox with a listbox, aria-activedescendant and a status line.'
    ],
    follow: [
      ['Should the first row be marked automatically?', 'Only if Enter should always take a suggestion. If free text is allowed, better not: somebody presses Enter and gets something else.'],
      ['How do you show thousands of suggestions?', 'Not at all. The server returns the best 10. Nobody reads more.'],
      ['What would you test?', 'Type and choose with the keyboard, an old answer that arrives late, an error, and "No results".'],
      ['How would TanStack Query change the code?', 'The effect disappears. It takes care of cancelling, storing and errors. Pause, keyboard and roles remain.'],
      ['How do you show recent searches?', 'If the field is empty and focused, the same list shows entries from `localStorage`: newest first, no duplicates, at most five, with a "Clear" button. Reading is in `try` and `catch`.']
    ],
    quiz: [
      ['Why do we wait 250 milliseconds?', 'So that not every key starts a request.'],
      ['How do we recognise an old answer?', 'Its question does not match the current text.'],
      ['Where is the focus while you use the arrow keys?', 'In the text field.'],
      ['What does `aria-activedescendant` contain?', 'The `id` of the active row.'],
      ['Why `preventDefault` on `mousedown`?', 'So that the field does not lose the focus before the click.'],
      ['What is `role="status"` for?', 'A screen reader reads out changes in it.'],
      ['Enter is pressed, and a row is active. What must not happen?', 'The form must not be sent. Choose the row and call `preventDefault()`.']
    ],
    takeaways: [
      'First list the states.',
      'Pause, cancel, compare.',
      'The focus stays in the field.',
      'Combobox, listbox, option, status.',
      'Calculate what can be calculated.'
    ],
    figures: [
      {
        id: 'parts', viewBox: '0 0 360 200', title: 'The parts of the component',
        desc: 'A text field with role combobox, below it a list with role listbox and three rows with role option, one of them active, and a status line.',
        caption: 'The arrow stands for aria-activedescendant: it points to the active row.',
        svg: `${B(8, 8, 200, 38, 'f-yellow', 'pen')}${T(272, 31, 'combobox', 'd-dim d-small d-mid')}${B(8, 54, 200, 104, 'f-grey', '')}${B(16, 60, 184, 28, 'f-blue', 'Pen')}${B(16, 92, 184, 28, 'f-green', 'Pencil')}${B(16, 124, 184, 28, 'f-blue', 'Pencil case')}${L('M208 27 H224 V106')}${A('M224 106 H204')}${T(272, 110, 'active option', 'd-dim d-small d-mid')}${T(272, 148, 'listbox', 'd-dim d-small d-mid')}${T(8, 184, '3 results', 'd-text')}${T(272, 184, 'status', 'd-dim d-small d-mid')}`
      }
    ],
    steppers: [
      {
        id: 'race', viewBox: '0 0 360 190', title: 'The old answer is slower',
        desc: 'Question pe, then pen. The answer for pen arrives first, then that for pe. Without a comparison pe overwrites it. With it, pe is thrown away.',
        svg: frames([
          ['You type "pe", pause, and then "pen". Two questions are on their way.', `${B(8, 10, 110, 44, 'f-yellow', 'pen', 'field')}${B(242, 10, 110, 44, 'f-grey', 'Server')}${A('M118 24 H238')}${A('M118 40 H238')}${B(8, 110, 344, 44, 'f-grey', 'Loading…')}`],
          ['The answer for "pen" arrives first. It matches. We show it.', `${B(8, 10, 110, 44, 'f-yellow', 'pen', 'field')}${B(242, 10, 110, 44, 'f-grey', 'Server')}${A('M242 32 H122')}${T(180, 24, 'pen', 'd-bold d-mid')}${B(8, 110, 344, 44, 'f-green', 'Pen, Pencil', 'answer for pen')}`],
          ['Now the slow answer for "pe" arrives. Without a check it would overwrite the right one.', `${B(8, 10, 110, 44, 'f-yellow', 'pen', 'field')}${B(242, 10, 110, 44, 'f-grey', 'Server')}${A('M242 32 H122')}${T(180, 24, 'pe', 'd-bold d-mid')}${B(8, 110, 344, 44, 'f-red', 'Pen, Paper, Pepper', 'answer for pe')}`],
          ['With cancelling and comparing: "pe" is not "pen", so it is thrown away.', `${B(8, 10, 110, 44, 'f-yellow', 'pen', 'field')}${B(242, 10, 110, 44, 'f-grey', 'Server')}${T(180, 36, 'cancelled', 'd-bold d-mid')}${B(8, 110, 344, 44, 'f-green', 'Pen, Pencil', 'answer for pen')}`]
        ])
      }
    ],
    demos: [
      {
        title: 'Count the requests',
        intro: 'Type something into both settings and compare.',
        markup: `<div class="demo-controls"><label>Search <input type="text" class="dc-t" autocomplete="off"></label><label>Pause <select class="dc-p"><option value="0">none</option><option value="250" selected>250 ms</option></select></label><button type="button" class="dc-x">Counter to 0</button></div><div class="demo-stage"><p>Keys: <b class="dc-k">0</b></p><p>Requests: <b class="dc-n">0</b></p></div><p class="demo-readout dc-r" aria-live="polite"></p>`,
        css: '',
        js(root, G) {
          const $ = s => root.querySelector(s); let k = 0, n = 0, t;
          $('.dc-t').addEventListener('input', () => { $('.dc-k').textContent = ++k; clearTimeout(t); const q = $('.dc-t').value.trim(); if (q.length < 2) { G.put($('.dc-r'), 'Fewer than two letters: no request.'); return; } const ask = () => { $('.dc-n').textContent = ++n; G.put($('.dc-r'), 'Request for "' + q + '".'); }; const p = +$('.dc-p').value; if (p) t = setTimeout(ask, p); else ask(); });
          $('.dc-x').addEventListener('click', () => { k = n = 0; $('.dc-k').textContent = $('.dc-n').textContent = 0; });
          G.put($('.dc-r'), 'Type "pencil" quickly.');
        },
        read: 'Without a pause, almost every key costs a request.'
      },
      {
        title: 'The finished box',
        intro: 'Use only the keyboard: type "pe", then arrow keys, Enter, Escape.',
        markup: `<div class="demo-controls"><label for="ac-i">Product</label> <input id="ac-i" class="ac-i" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="ac-l" autocomplete="off"></div><div class="demo-stage"><ul id="ac-l" class="ac-l" role="listbox" aria-label="Products" hidden></ul></div><p class="demo-readout ac-r" role="status" aria-live="polite">Type at least two letters.</p>`,
        css: `.ac-l{list-style:none;margin:0;padding:0;max-width:240px}.ac-l li{padding:6px 10px;border-radius:6px;cursor:pointer}.ac-l li[aria-selected=true]{background:var(--accent);color:var(--card)}`,
        js(root, G) {
          const i = root.querySelector('.ac-i'), l = root.querySelector('.ac-l'), r = root.querySelector('.ac-r'); const all = ['Pen', 'Pencil', 'Pencil case', 'Paper', 'Pepper', 'Bag', 'Book', 'Notebook']; let items = [], a = -1, t;
          function draw() { l.replaceChildren(...items.map((n, k) => { const li = document.createElement('li'); li.id = 'ac-o' + k; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', k === a); li.textContent = n; li.addEventListener('mousedown', e => e.preventDefault()); li.addEventListener('click', () => take(n)); return li; })); l.hidden = !items.length; i.setAttribute('aria-expanded', items.length > 0); if (items[a]) i.setAttribute('aria-activedescendant', 'ac-o' + a); else i.removeAttribute('aria-activedescendant'); }
          function take(n) { i.value = n; items = []; a = -1; draw(); G.put(r, 'Chosen: ' + n); }
          i.addEventListener('input', () => { clearTimeout(t); a = -1; const q = i.value.trim().toLowerCase(); if (q.length < 2) { items = []; draw(); G.put(r, 'Type at least two letters.'); return; } G.put(r, 'Loading…'); t = setTimeout(() => { items = all.filter(n => n.toLowerCase().includes(q)); draw(); G.put(r, items.length ? items.length + ' results' : 'No results for ' + q); }, 400); });
          i.addEventListener('keydown', e => { if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && items.length) { e.preventDefault(); const s = e.key === 'ArrowDown' ? 1 : -1; a = ((a === -1 && s === -1 ? 0 : a) + s + items.length) % items.length; draw(); } else if (e.key === 'Enter' && items[a]) { e.preventDefault(); take(items[a]); } else if (e.key === 'Escape') { items = []; a = -1; draw(); G.put(r, 'Closed.'); } });
          i.addEventListener('blur', () => { clearTimeout(t); items = []; a = -1; draw(); });
        },
        read: 'The cursor stays in the field the whole time. You can go on typing at any moment.'
      }
    ],
    prereqs: [['custom-hooks-debounce-fetch', 'pause and request as hooks'], ['fix-fetch-race', 'why an old answer can win'], ['keyboard-navigation-focus', 'focus and arrow keys']],
    related: ['custom-hooks-debounce-fetch', 'fix-fetch-race', 'debounce-throttle-full', 'tabs-widget', 'keyboard-navigation-focus', 'design-autocomplete-e2e'],
    staff: [
      'Put the answer under its question, so that a late one cannot be shown by mistake.',
      'Let a query library own the cache once a second component needs it.',
      'Agree with the server on matching, limits and what may be logged.',
      'Measure the time to the first row and the requests for each choice before you change the pause.'
    ],
    sources: [
      ['W3C ARIA APG: Combobox pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/'],
      ['W3C: WAI-ARIA, combobox role', 'https://w3c.github.io/aria/#combobox'],
      ['MDN: aria-activedescendant', 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-activedescendant'],
      ['MDN: AbortController.abort()', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController/abort'],
      ['MDN: KeyboardEvent.isComposing', 'https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing'],
      ['MDN: Element.scrollIntoView()', 'https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView'],
      ['React Docs: Synchronizing with Effects, fetching data', 'https://react.dev/learn/synchronizing-with-effects#fetching-data']
    ],
    portal: {
      good: ['States first (idle, loading, found, nothing found, failed); 250 ms pause and two letters at least; the answer stored with its question, abort in the cleanup.', 'Focus stays in the input: arrows move the active row, Enter chooses, Escape closes; combobox, listbox, option, `aria-activedescendant` and a status line.'],
      code: { lang: 'jsx', tags: ['react', 'async', 'combobox'], src: "const query = open && text.trim().length >= 2 ? text.trim() : '';\nconst items = answer.query === query ? answer.items : [];   // never an old answer\n\nuseEffect(() => {\n  if (query === '') return;\n  const controller = new AbortController();\n  const timer = setTimeout(async () => {\n    const items = await search(query, controller.signal);\n    if (!controller.signal.aborted) setAnswer({ query, items });\n  }, 250);\n  return () => { clearTimeout(timer); controller.abort(); };\n}, [query, search]);" }
    }
  });
})();
